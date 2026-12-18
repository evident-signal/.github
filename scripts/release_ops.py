#!/usr/bin/env python3
"""
Institutional Release Operations Pipeline

Implements governed release ingestion and operational publishing infrastructure:

Phase 1: Manifest system
  - Canonical release manifest model
  - Manifest loading and normalization

Phase 2: Asset normalization pipeline
  - Deterministic poster/thumbnail metadata output (non-destructive)
  - Preview asset fallback generation
  - Waveform profile generation

Phase 3: Transmission activation workflow
  - State transitions with lifecycle validation
  - Platform node activation/degradation updates
  - Archive fragment generation

Phase 4: Telemetry synchronization
  - Release-driven telemetry profile output
  - Environmental state modulation payloads

Phase 5: Administrative ingestion surface
  - CLI commands for operators:
      ingest, transition, activate-platform, deactivate-platform,
      archive, telemetry, normalize-assets, preview-card

Phase 6: Performance governance
  - Lightweight static performance audit report generation

Design constraints:
  - Deterministic, replay-safe, auditable operations
  - JSON persistence only
  - No destructive mutation outside explicit command
"""

from __future__ import annotations

import argparse
import dataclasses
import datetime as dt
import hashlib
import json
import pathlib
import sys
from typing import Optional

ROOT = pathlib.Path(__file__).resolve().parents[1]
CATALOG_DIR = ROOT / "catalog" / "vigil"
BUILD_RELEASE_DIR = ROOT / "catalog" / "build" / "release_ops"

MANIFEST_SUFFIX = "manifest."

TRANSMISSION_STATES = {
    "TRANSMISSION_PENDING",
    "SIGNAL_ROUTING",
    "DISTRIBUTION_QUEUED",
    "ARCHIVE_LOCKED",
    "LIVE_DISTRIBUTION",
    "LIMITED_AVAILABILITY",
    "OFFLINE_ARCHIVE",
}

PLATFORM_STATES = {"live", "pending", "disabled", "degraded", "unavailable"}

VALID_TRANSITIONS = {
    "TRANSMISSION_PENDING": {"SIGNAL_ROUTING", "ARCHIVE_LOCKED", "OFFLINE_ARCHIVE"},
    "SIGNAL_ROUTING": {"DISTRIBUTION_QUEUED", "ARCHIVE_LOCKED", "OFFLINE_ARCHIVE"},
    "DISTRIBUTION_QUEUED": {"LIVE_DISTRIBUTION", "LIMITED_AVAILABILITY", "OFFLINE_ARCHIVE"},
    "LIVE_DISTRIBUTION": {"LIMITED_AVAILABILITY", "OFFLINE_ARCHIVE", "ARCHIVE_LOCKED"},
    "LIMITED_AVAILABILITY": {"LIVE_DISTRIBUTION", "OFFLINE_ARCHIVE", "ARCHIVE_LOCKED"},
    "ARCHIVE_LOCKED": {"OFFLINE_ARCHIVE", "LIVE_DISTRIBUTION"},
    "OFFLINE_ARCHIVE": {"LIVE_DISTRIBUTION", "ARCHIVE_LOCKED"},
}


def iso_utc_now() -> str:
    return dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def operational_ts_now() -> str:
    return dt.datetime.now(dt.timezone.utc).strftime("%Y.%m.%d/%H:%M:%SZ")


def load_json(path: pathlib.Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def write_json(path: pathlib.Path, data: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, indent=2, ensure_ascii=True) + "\n", encoding="utf-8")


def stable_hash(payload: dict) -> str:
    raw = json.dumps(payload, sort_keys=True, separators=(",", ":"), ensure_ascii=True)
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()[:16]


@dataclasses.dataclass
class ManifestContext:
    manifest_path: pathlib.Path
    manifest: dict
    release: dict


class ReleaseOpsError(Exception):
    pass


def locate_release_by_id(release_id: str) -> pathlib.Path:
    for candidate in CATALOG_DIR.glob("release.*.json"):
        if candidate.name == "release.template.json":
            continue
        try:
            payload = load_json(candidate)
        except Exception:
            continue
        if payload.get("release_id") == release_id:
            return candidate
    raise ReleaseOpsError(f"release not found for release_id={release_id}")


def iter_manifest_paths() -> list[pathlib.Path]:
    return sorted(CATALOG_DIR.glob("manifest.*.json"))


def load_manifest(manifest_file: pathlib.Path) -> ManifestContext:
    if not manifest_file.exists():
        raise ReleaseOpsError(f"manifest file not found: {manifest_file}")
    manifest = load_json(manifest_file)
    release_id = manifest.get("release_id")
    if not release_id:
        raise ReleaseOpsError("manifest missing release_id")
    release_path = locate_release_by_id(release_id)
    release = load_json(release_path)
    return ManifestContext(manifest_path=manifest_file, manifest=manifest, release=release)


def validate_manifest_structure(manifest: dict) -> None:
    required_keys = [
        "manifest_version",
        "transmission_id",
        "release_id",
        "release_title",
        "atmospheric_classification",
        "release_chronology",
        "signal_integrity_baseline",
        "corridor_assignment",
        "transmission_state",
        "platform_endpoints",
        "preview",
        "telemetry_defaults",
        "archive_metadata",
    ]
    for key in required_keys:
        if key not in manifest:
            raise ReleaseOpsError(f"manifest missing key: {key}")

    state = manifest["transmission_state"]
    if state not in TRANSMISSION_STATES:
        raise ReleaseOpsError(f"invalid transmission_state: {state}")

    platforms = manifest["platform_endpoints"]
    if not isinstance(platforms, dict) or not platforms:
        raise ReleaseOpsError("platform_endpoints must be a non-empty object")

    for platform, payload in platforms.items():
        if payload.get("state") not in PLATFORM_STATES:
            raise ReleaseOpsError(f"platform {platform} has invalid state: {payload.get('state')}")


def normalize_manifest(ctx: ManifestContext) -> dict:
    manifest = dict(ctx.manifest)
    release = ctx.release

    manifest.setdefault("manifest_version", 1)
    manifest.setdefault("release_title", release.get("title", "UNKNOWN"))
    manifest.setdefault("transmission_id", f"tx.vigil.{release.get('release_id', 'unknown').split('.')[-2]}.2026")
    manifest.setdefault("atmospheric_classification", "ATMOSPHERIC/WITNESS/PRIMARY")
    manifest.setdefault("release_chronology", "Atlantic Corridor / Era-01 / Pending Release")
    manifest.setdefault("signal_integrity_baseline", 95.0)
    manifest.setdefault("corridor_assignment", "ATL-1")
    manifest.setdefault("transmission_state", "TRANSMISSION_PENDING")

    manifest.setdefault("preview", {"type": "waveform_poster", "asset": None, "poster_url": None})
    manifest.setdefault("telemetry_defaults", {"signal_strength": 0.82, "interference_modifier": 0, "pressure_modifier": 0})

    archive_meta = manifest.setdefault("archive_metadata", {})
    archive_meta.setdefault("created_at", release.get("created_at", dt.date.today().isoformat()))
    archive_meta.setdefault("last_modified", dt.date.today().isoformat())
    archive_meta.setdefault("ingestion_source", "pipeline")
    archive_meta.setdefault("provenance", "Evident Signal Archive")
    archive_meta.setdefault("notes", "")

    manifest.setdefault("state_history", [])
    if not manifest["state_history"]:
        manifest["state_history"].append(
            {
                "from_state": manifest["transmission_state"],
                "to_state": manifest["transmission_state"],
                "timestamp": operational_ts_now(),
                "operator": "system.ingest",
                "notes": "Manifest normalized",
            }
        )

    validate_manifest_structure(manifest)
    return manifest


def build_transmission_config(manifest: dict) -> dict:
    """Convert manifest to frontend transmission config payload."""
    platform_nodes = {}
    for platform, payload in manifest["platform_endpoints"].items():
        platform_nodes[platform] = {
            "state": payload.get("state", "pending"),
            "url": payload.get("url", ""),
        }

    config = {
        "releaseId": manifest["release_id"],
        "transmissionId": manifest["transmission_id"],
        "transmissionState": manifest["transmission_state"],
        "classification": manifest["atmospheric_classification"],
        "statusLine": f"Corridor {manifest['corridor_assignment']} / {manifest['transmission_state'].replace('_', ' ')}",
        "chronologyPosition": manifest["release_chronology"],
        "signalIntegrity": round(float(manifest["signal_integrity_baseline"]), 1),
        "previewType": manifest["preview"].get("type", "waveform_poster"),
        "previewAsset": manifest["preview"].get("asset"),
        "productionNotes": manifest.get("production_notes", []),
        "transmissionLogs": manifest.get("transmission_logs", []),
        "platformNodes": platform_nodes,
        "telemetryDefaults": manifest.get("telemetry_defaults", {}),
        "archiveMetadata": manifest.get("archive_metadata", {}),
    }
    return config


def run_asset_normalization(manifest: dict) -> dict:
    """
    Deterministic asset normalization output.

    This implementation is metadata-driven and non-destructive. It emits
    an operation plan and deterministic fallback artifacts for frontend use.
    """
    release_slug = manifest["release_id"].replace("release.", "").replace(".", "-")
    out_dir = BUILD_RELEASE_DIR / release_slug / "assets"
    out_dir.mkdir(parents=True, exist_ok=True)

    now = iso_utc_now()

    source_artwork = manifest.get("artwork", {})
    cover_url = source_artwork.get("cover_url")

    generated = {
        "generated_at": now,
        "release_id": manifest["release_id"],
        "deterministic_key": stable_hash(
            {
                "release_id": manifest["release_id"],
                "preview": manifest.get("preview", {}),
                "artwork": manifest.get("artwork", {}),
            }
        ),
        "operations": {
            "artwork_resize": {
                "requested": bool(cover_url),
                "targets": [
                    {"name": "cover_1024", "width": 1024, "height": 1024},
                    {"name": "poster_1920x1080", "width": 1920, "height": 1080},
                    {"name": "thumbnail_512", "width": 512, "height": 512},
                ],
                "status": "planned" if cover_url else "fallback",
            },
            "preview_clip_extraction": {
                "source": manifest.get("preview", {}).get("asset"),
                "target_duration_seconds": 12,
                "status": "planned" if manifest.get("preview", {}).get("asset") else "fallback",
            },
            "waveform_render": {
                "profile": manifest.get("preview", {}).get("waveform_config", {}),
                "status": "planned",
            },
            "compression_governance": {
                "image_quality": 85,
                "video_crf": 24,
                "audio_bitrate_kbps": 160,
                "status": "planned",
            },
            "metadata_embedding": {
                "copyright": manifest.get("archive_metadata", {}).get("provenance", "Evident Signal Archive"),
                "transmission_id": manifest["transmission_id"],
                "status": "planned",
            },
        },
        "fallback_assets": {
            "poster": f"/assets/generated/{release_slug}/poster-fallback.json",
            "thumbnail": f"/assets/generated/{release_slug}/thumbnail-fallback.json",
            "waveform": f"/assets/generated/{release_slug}/waveform-profile.json",
        },
    }

    write_json(out_dir / "normalization-plan.json", generated)

    write_json(
        out_dir / "waveform-profile.json",
        {
            "release_id": manifest["release_id"],
            "lines": manifest.get("preview", {}).get("waveform_config", {}).get("lines", 3),
            "speed": manifest.get("preview", {}).get("waveform_config", {}).get("speed", 0.6),
            "color": manifest.get("preview", {}).get("waveform_config", {}).get("color", "150, 184, 255"),
            "generated_at": now,
        },
    )

    return generated


def transition_manifest_state(manifest: dict, target_state: str, operator: str, notes: str = "") -> dict:
    current = manifest["transmission_state"]
    if target_state not in TRANSMISSION_STATES:
        raise ReleaseOpsError(f"invalid target state: {target_state}")
    if target_state == current:
        return manifest
    allowed = VALID_TRANSITIONS.get(current, set())
    if target_state not in allowed:
        raise ReleaseOpsError(f"invalid transition {current} -> {target_state}")

    manifest["transmission_state"] = target_state
    manifest.setdefault("state_history", []).append(
        {
            "from_state": current,
            "to_state": target_state,
            "timestamp": operational_ts_now(),
            "operator": operator,
            "notes": notes,
        }
    )

    manifest.setdefault("transmission_logs", []).append(
        {
            "timestamp": operational_ts_now(),
            "event": f"State transition {current} -> {target_state}",
            "source": operator,
        }
    )

    manifest.setdefault("archive_metadata", {})["last_modified"] = dt.date.today().isoformat()
    return manifest


def set_platform_state(manifest: dict, platform: str, state: str, operator: str, url: Optional[str] = None, notes: str = "") -> dict:
    endpoints = manifest.get("platform_endpoints", {})
    if platform not in endpoints:
        raise ReleaseOpsError(f"unknown platform endpoint: {platform}")
    if state not in PLATFORM_STATES:
        raise ReleaseOpsError(f"invalid platform state: {state}")

    entry = endpoints[platform]
    prev_state = entry.get("state", "pending")
    entry["state"] = state

    if url is not None:
        entry["url"] = url

    if state == "live":
        entry["activated_at"] = iso_utc_now()

    if notes:
        entry["notes"] = notes

    manifest.setdefault("transmission_logs", []).append(
        {
            "timestamp": operational_ts_now(),
            "event": f"Platform {platform} {prev_state} -> {state}",
            "source": operator,
        }
    )

    manifest.setdefault("archive_metadata", {})["last_modified"] = dt.date.today().isoformat()
    return manifest


def build_telemetry_sync_payload(manifest: dict) -> dict:
    state = manifest["transmission_state"]
    baseline = float(manifest.get("signal_integrity_baseline", 95.0))
    defaults = manifest.get("telemetry_defaults", {})

    state_modifiers = {
        "TRANSMISSION_PENDING": {"signal_delta": -0.04, "luminance_shift": -0.03, "sequence_boost": 1},
        "SIGNAL_ROUTING": {"signal_delta": -0.01, "luminance_shift": 0.02, "sequence_boost": 2},
        "DISTRIBUTION_QUEUED": {"signal_delta": 0.00, "luminance_shift": 0.03, "sequence_boost": 3},
        "LIVE_DISTRIBUTION": {"signal_delta": 0.03, "luminance_shift": 0.05, "sequence_boost": 5},
        "LIMITED_AVAILABILITY": {"signal_delta": -0.02, "luminance_shift": -0.01, "sequence_boost": 2},
        "ARCHIVE_LOCKED": {"signal_delta": -0.03, "luminance_shift": -0.04, "sequence_boost": 1},
        "OFFLINE_ARCHIVE": {"signal_delta": -0.06, "luminance_shift": -0.06, "sequence_boost": 0},
    }

    mod = state_modifiers[state]

    payload = {
        "release_id": manifest["release_id"],
        "transmission_id": manifest["transmission_id"],
        "state": state,
        "corridor_assignment": manifest.get("corridor_assignment", "ATL-1"),
        "telemetry": {
            "signal_strength": round(max(0.0, min(1.0, defaults.get("signal_strength", 0.82) + mod["signal_delta"])), 3),
            "signal_integrity": round(max(0.0, min(100.0, baseline + mod["signal_delta"] * 100)), 1),
            "interference_modifier": defaults.get("interference_modifier", 0),
            "pressure_modifier": defaults.get("pressure_modifier", 0),
        },
        "environmental_response": {
            "waveform_profile": manifest.get("preview", {}).get("waveform_config", {}),
            "luminance_shift": mod["luminance_shift"],
            "archive_continuity": "stable" if state in {"LIVE_DISTRIBUTION", "DISTRIBUTION_QUEUED"} else "degraded",
            "sequence_progression_boost": mod["sequence_boost"],
        },
        "generated_at": iso_utc_now(),
    }
    return payload


def run_performance_audit(manifest: dict, transmission_config: dict) -> dict:
    """
    Static governance report based on current release payload characteristics.
    """
    platform_count = len(manifest.get("platform_endpoints", {}))
    logs_count = len(manifest.get("transmission_logs", []))
    notes_count = len(manifest.get("production_notes", []))

    estimated_card_payload_bytes = len(json.dumps(transmission_config, ensure_ascii=True).encode("utf-8"))
    estimated_waveform_cost = 3 if transmission_config.get("previewType") == "waveform_poster" else 5
    estimated_gpu_pressure = "low" if estimated_waveform_cost <= 3 else "medium"

    report = {
        "release_id": manifest["release_id"],
        "generated_at": iso_utc_now(),
        "audit": {
            "card_expansion_cost": {
                "estimated_payload_bytes": estimated_card_payload_bytes,
                "risk": "low" if estimated_card_payload_bytes < 20000 else "medium",
            },
            "telemetry_rerenders": {
                "expected_per_minute": 6,
                "risk": "low",
            },
            "animation_compositing": {
                "waveform_mode": transmission_config.get("previewType"),
                "estimated_gpu_pressure": estimated_gpu_pressure,
                "risk": "low" if estimated_gpu_pressure == "low" else "medium",
            },
            "preview_memory_pressure": {
                "preview_type": transmission_config.get("previewType"),
                "risk": "low" if transmission_config.get("previewType") == "waveform_poster" else "medium",
            },
            "mobile_gpu_load": {
                "platform_nodes": platform_count,
                "risk": "low" if platform_count <= 10 else "medium",
            },
            "waveform_rendering_cost": {
                "estimated_waveform_lines": manifest.get("preview", {}).get("waveform_config", {}).get("lines", 3),
                "risk": "low",
            },
            "local_storage_overhead": {
                "state_history_entries": len(manifest.get("state_history", [])),
                "transmission_log_entries": logs_count,
                "risk": "low" if logs_count < 200 else "medium",
            },
        },
        "recommendations": [
            "Cap transmission_logs to last 120 entries before writing to runtime payload",
            "Preserve waveform_poster fallback for low-memory devices",
            "Avoid simultaneous expansion of multiple transmission cards on mobile",
            "Persist telemetry updates at coarse cadence (>= 6s) for stable rerender profile",
        ],
    }
    return report


def evaluate_manifest(manifest_path: pathlib.Path) -> dict:
    """Run full deterministic pipeline evaluation for a manifest."""
    ctx = load_manifest(manifest_path)
    manifest = normalize_manifest(ctx)
    transmission_config = build_transmission_config(manifest)
    telemetry_payload = build_telemetry_sync_payload(manifest)
    audit = run_performance_audit(manifest, transmission_config)
    bundle_path = write_runtime_bundle(manifest, transmission_config, telemetry_payload, audit)

    platform_states = [endpoint.get("state", "pending") for endpoint in manifest.get("platform_endpoints", {}).values()]
    live_count = sum(1 for s in platform_states if s == "live")
    degraded_count = sum(1 for s in platform_states if s == "degraded")

    return {
        "manifest_path": str(manifest_path),
        "release_id": manifest["release_id"],
        "transmission_id": manifest["transmission_id"],
        "transmission_state": manifest["transmission_state"],
        "platform_count": len(platform_states),
        "live_platform_count": live_count,
        "degraded_platform_count": degraded_count,
        "runtime_bundle": str(bundle_path),
        "signal_integrity": manifest.get("signal_integrity_baseline", 0),
        "corridor_assignment": manifest.get("corridor_assignment", "UNKNOWN"),
        "sequence_boost": telemetry_payload.get("environmental_response", {}).get("sequence_progression_boost", 0),
    }


def cmd_scale_check(args: argparse.Namespace) -> int:
    manifest_paths = iter_manifest_paths()
    if not manifest_paths:
        raise ReleaseOpsError("no manifest files found in catalog/vigil")

    evaluated = [evaluate_manifest(path) for path in manifest_paths]

    release_ids = [r["release_id"] for r in evaluated]
    if len(release_ids) != len(set(release_ids)):
        raise ReleaseOpsError("duplicate release_id detected across manifests")

    transmission_ids = [r["transmission_id"] for r in evaluated]
    if len(transmission_ids) != len(set(transmission_ids)):
        raise ReleaseOpsError("duplicate transmission_id detected across manifests")

    per_corridor: dict[str, int] = {}
    for entry in evaluated:
        per_corridor[entry["corridor_assignment"]] = per_corridor.get(entry["corridor_assignment"], 0) + 1

    report = {
        "generated_at": iso_utc_now(),
        "manifest_count": len(evaluated),
        "corridor_distribution": per_corridor,
        "entries": evaluated,
    }

    out_path = BUILD_RELEASE_DIR / "multi-release-scale-check.json"
    write_json(out_path, report)

    print(f"[release_ops] scale check ok manifests={len(evaluated)}")
    print(f"[release_ops] scale report={out_path}")
    return 0


def cmd_ci_gate(args: argparse.Namespace) -> int:
    """
    CI governance gate:
      manifest -> validation -> ingestion -> runtime projection -> telemetry sync
      -> performance audit -> multi-release consistency checks.
    """
    manifest_paths = iter_manifest_paths()
    if not manifest_paths:
        raise ReleaseOpsError("no manifest files found in catalog/vigil")

    evaluated = [evaluate_manifest(path) for path in manifest_paths]

    release_ids = [r["release_id"] for r in evaluated]
    if len(release_ids) != len(set(release_ids)):
        raise ReleaseOpsError("duplicate release_id detected during CI gate")

    transmission_ids = [r["transmission_id"] for r in evaluated]
    if len(transmission_ids) != len(set(transmission_ids)):
        raise ReleaseOpsError("duplicate transmission_id detected during CI gate")

    for entry in evaluated:
        if entry["platform_count"] == 0:
            raise ReleaseOpsError(f"manifest {entry['manifest_path']} has no platform endpoints")

    summary = {
        "generated_at": iso_utc_now(),
        "status": "ok",
        "manifest_count": len(evaluated),
        "entries": evaluated,
    }

    out_path = BUILD_RELEASE_DIR / "ci-governance-summary.json"
    write_json(out_path, summary)

    print(f"[release_ops] ci gate ok manifests={len(evaluated)}")
    print(f"[release_ops] summary={out_path}")
    return 0


def write_runtime_bundle(manifest: dict, transmission_config: dict, telemetry_payload: dict, audit: dict) -> pathlib.Path:
    release_slug = manifest["release_id"].replace("release.", "").replace(".", "-")
    out_dir = BUILD_RELEASE_DIR / release_slug
    out_dir.mkdir(parents=True, exist_ok=True)

    bundle = {
        "manifest": manifest,
        "transmission_config": transmission_config,
        "telemetry_sync": telemetry_payload,
        "performance_audit": audit,
        "generated_at": iso_utc_now(),
    }

    bundle_path = out_dir / "runtime-bundle.json"
    write_json(bundle_path, bundle)
    return bundle_path


def cmd_ingest(args: argparse.Namespace) -> int:
    manifest_path = pathlib.Path(args.manifest).resolve()
    ctx = load_manifest(manifest_path)

    manifest = normalize_manifest(ctx)
    transmission_config = build_transmission_config(manifest)
    telemetry_payload = build_telemetry_sync_payload(manifest)
    audit = run_performance_audit(manifest, transmission_config)
    bundle_path = write_runtime_bundle(manifest, transmission_config, telemetry_payload, audit)

    if args.write_back:
        write_json(manifest_path, manifest)

    print("[release_ops] ingest ok")
    print(f"[release_ops] release_id={manifest['release_id']}")
    print(f"[release_ops] transmission_id={manifest['transmission_id']}")
    print(f"[release_ops] runtime_bundle={bundle_path}")
    return 0


def cmd_transition(args: argparse.Namespace) -> int:
    manifest_path = pathlib.Path(args.manifest).resolve()
    ctx = load_manifest(manifest_path)
    manifest = normalize_manifest(ctx)

    transition_manifest_state(
        manifest,
        target_state=args.to_state,
        operator=args.operator,
        notes=args.notes or "",
    )

    transmission_config = build_transmission_config(manifest)
    telemetry_payload = build_telemetry_sync_payload(manifest)
    audit = run_performance_audit(manifest, transmission_config)
    bundle_path = write_runtime_bundle(manifest, transmission_config, telemetry_payload, audit)

    write_json(manifest_path, manifest)

    print(f"[release_ops] transition ok {args.to_state}")
    print(f"[release_ops] runtime_bundle={bundle_path}")
    return 0


def cmd_activate_platform(args: argparse.Namespace) -> int:
    manifest_path = pathlib.Path(args.manifest).resolve()
    ctx = load_manifest(manifest_path)
    manifest = normalize_manifest(ctx)

    set_platform_state(
        manifest,
        platform=args.platform,
        state="live" if not args.degraded else "degraded",
        operator=args.operator,
        url=args.url,
        notes=args.notes or "",
    )

    transmission_config = build_transmission_config(manifest)
    telemetry_payload = build_telemetry_sync_payload(manifest)
    audit = run_performance_audit(manifest, transmission_config)
    bundle_path = write_runtime_bundle(manifest, transmission_config, telemetry_payload, audit)

    write_json(manifest_path, manifest)

    print(f"[release_ops] platform activation ok platform={args.platform}")
    print(f"[release_ops] runtime_bundle={bundle_path}")
    return 0


def cmd_deactivate_platform(args: argparse.Namespace) -> int:
    manifest_path = pathlib.Path(args.manifest).resolve()
    ctx = load_manifest(manifest_path)
    manifest = normalize_manifest(ctx)

    set_platform_state(
        manifest,
        platform=args.platform,
        state=args.state,
        operator=args.operator,
        url=args.url,
        notes=args.notes or "",
    )

    transmission_config = build_transmission_config(manifest)
    telemetry_payload = build_telemetry_sync_payload(manifest)
    audit = run_performance_audit(manifest, transmission_config)
    bundle_path = write_runtime_bundle(manifest, transmission_config, telemetry_payload, audit)

    write_json(manifest_path, manifest)

    print(f"[release_ops] platform update ok platform={args.platform} state={args.state}")
    print(f"[release_ops] runtime_bundle={bundle_path}")
    return 0


def cmd_archive(args: argparse.Namespace) -> int:
    manifest_path = pathlib.Path(args.manifest).resolve()
    ctx = load_manifest(manifest_path)
    manifest = normalize_manifest(ctx)

    transition_manifest_state(
        manifest,
        target_state="ARCHIVE_LOCKED",
        operator=args.operator,
        notes=args.notes or "Archived by operator",
    )

    # Set non-core social endpoints disabled for archival posture
    for platform in ["instagram", "tiktok"]:
        if platform in manifest.get("platform_endpoints", {}):
            set_platform_state(
                manifest,
                platform=platform,
                state="disabled",
                operator=args.operator,
                notes="Disabled during archival lock",
            )

    transmission_config = build_transmission_config(manifest)
    telemetry_payload = build_telemetry_sync_payload(manifest)
    audit = run_performance_audit(manifest, transmission_config)
    bundle_path = write_runtime_bundle(manifest, transmission_config, telemetry_payload, audit)

    write_json(manifest_path, manifest)

    print("[release_ops] archive ok")
    print(f"[release_ops] runtime_bundle={bundle_path}")
    return 0


def cmd_telemetry(args: argparse.Namespace) -> int:
    manifest_path = pathlib.Path(args.manifest).resolve()
    ctx = load_manifest(manifest_path)
    manifest = normalize_manifest(ctx)

    payload = build_telemetry_sync_payload(manifest)
    release_slug = manifest["release_id"].replace("release.", "").replace(".", "-")
    out_path = BUILD_RELEASE_DIR / release_slug / "telemetry-sync.json"
    write_json(out_path, payload)

    print(f"[release_ops] telemetry sync payload generated {out_path}")
    return 0


def cmd_normalize_assets(args: argparse.Namespace) -> int:
    manifest_path = pathlib.Path(args.manifest).resolve()
    ctx = load_manifest(manifest_path)
    manifest = normalize_manifest(ctx)

    output = run_asset_normalization(manifest)
    print(f"[release_ops] asset normalization planned for {manifest['release_id']}")
    print(f"[release_ops] deterministic_key={output['deterministic_key']}")
    return 0


def cmd_preview_card(args: argparse.Namespace) -> int:
    manifest_path = pathlib.Path(args.manifest).resolve()
    ctx = load_manifest(manifest_path)
    manifest = normalize_manifest(ctx)

    transmission_config = build_transmission_config(manifest)

    release_slug = manifest["release_id"].replace("release.", "").replace(".", "-")
    out_path = BUILD_RELEASE_DIR / release_slug / "card-preview.json"
    write_json(
        out_path,
        {
            "release_id": manifest["release_id"],
            "release_title": manifest["release_title"],
            "transmission_config": transmission_config,
            "preview_generated_at": iso_utc_now(),
        },
    )

    print(f"[release_ops] card preview payload generated {out_path}")
    return 0


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="Institutional release operations pipeline")
    sub = parser.add_subparsers(dest="command", required=True)

    ingest = sub.add_parser("ingest", help="Ingest and normalize release manifest")
    ingest.add_argument("--manifest", required=True, help="Path to release manifest JSON")
    ingest.add_argument("--write-back", action="store_true", help="Write normalized manifest back to source file")
    ingest.set_defaults(func=cmd_ingest)

    transition = sub.add_parser("transition", help="Transition release transmission state")
    transition.add_argument("--manifest", required=True)
    transition.add_argument("--to-state", required=True, choices=sorted(TRANSMISSION_STATES))
    transition.add_argument("--operator", default="operator.cli")
    transition.add_argument("--notes", default="")
    transition.set_defaults(func=cmd_transition)

    activate = sub.add_parser("activate-platform", help="Activate a platform endpoint")
    activate.add_argument("--manifest", required=True)
    activate.add_argument("--platform", required=True)
    activate.add_argument("--url", required=True)
    activate.add_argument("--operator", default="operator.cli")
    activate.add_argument("--notes", default="")
    activate.add_argument("--degraded", action="store_true", help="Activate in degraded state")
    activate.set_defaults(func=cmd_activate_platform)

    deactivate = sub.add_parser("deactivate-platform", help="Deactivate/update a platform endpoint state")
    deactivate.add_argument("--manifest", required=True)
    deactivate.add_argument("--platform", required=True)
    deactivate.add_argument("--state", required=True, choices=sorted(PLATFORM_STATES))
    deactivate.add_argument("--url", default=None)
    deactivate.add_argument("--operator", default="operator.cli")
    deactivate.add_argument("--notes", default="")
    deactivate.set_defaults(func=cmd_deactivate_platform)

    archive = sub.add_parser("archive", help="Archive release")
    archive.add_argument("--manifest", required=True)
    archive.add_argument("--operator", default="operator.cli")
    archive.add_argument("--notes", default="")
    archive.set_defaults(func=cmd_archive)

    telemetry = sub.add_parser("telemetry", help="Generate telemetry sync payload")
    telemetry.add_argument("--manifest", required=True)
    telemetry.set_defaults(func=cmd_telemetry)

    normalize_assets = sub.add_parser("normalize-assets", help="Run deterministic asset normalization planning")
    normalize_assets.add_argument("--manifest", required=True)
    normalize_assets.set_defaults(func=cmd_normalize_assets)

    preview = sub.add_parser("preview-card", help="Generate transmission card preview payload")
    preview.add_argument("--manifest", required=True)
    preview.set_defaults(func=cmd_preview_card)

    scale_check = sub.add_parser("scale-check", help="Validate multi-release scaling and continuity constraints")
    scale_check.set_defaults(func=cmd_scale_check)

    ci_gate = sub.add_parser("ci-gate", help="Run full CI governance gate for all manifests")
    ci_gate.set_defaults(func=cmd_ci_gate)

    return parser


def main() -> int:
    parser = build_parser()
    args = parser.parse_args()
    try:
        return args.func(args)
    except ReleaseOpsError as exc:
        print(f"[release_ops] ERROR: {exc}")
        return 1


if __name__ == "__main__":
    sys.exit(main())
