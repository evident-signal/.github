#!/usr/bin/env python3
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]


def load_json(path: pathlib.Path):
    return json.loads(path.read_text(encoding="utf-8"))


def fail(msg: str):
    print(f"[validate_catalog] ERROR: {msg}")
    sys.exit(1)


def warn(msg: str):
    print(f"[validate_catalog] WARN: {msg}")


def validate_artist(data: dict):
    required = [
        "id",
        "primary_name",
        "full_stage_name",
        "entity_type",
        "status",
        "anonymity_mode",
        "public_bio",
        "story_focus",
        "truthful_anonymous_statement",
        "created_at",
    ]
    for key in required:
        if key not in data:
            fail(f"artist missing key: {key}")
    if not isinstance(data["story_focus"], list) or not data["story_focus"]:
        fail("artist story_focus must be a non-empty list")
    if not re.match(r"^\d{4}-\d{2}-\d{2}$", data["created_at"]):
        fail("artist created_at must be YYYY-MM-DD")
    
    if "external_profiles" in data and isinstance(data["external_profiles"], dict):
        for platform, profile in data["external_profiles"].items():
            if profile.get("enabled") and not profile.get("profile_url"):
                warn(f"platform {platform} is enabled but missing profile_url")


def validate_artist_private(data: dict):
    required = [
        "id",
        "reference_id",
        "confidential",
        "legal_name",
        "legal_entity",
        "rights_admin",
        "contact",
        "compliance",
        "created_at",
    ]
    for key in required:
        if key not in data:
            fail(f"private artist metadata missing key: {key}")
    if data.get("confidential") is not True:
        fail("private artist metadata must have confidential=true")


def validate_release(data: dict):
    required = [
        "release_id",
        "title",
        "artist",
        "label",
        "catalog_number",
        "upc",
        "genre",
        "language",
        "release_status",
        "copyright",
        "tracks",
    ]
    for key in required:
        if key not in data:
            fail(f"release missing key: {key}")

    if not re.match(r"^[0-9]{12}$", str(data["upc"])):
        fail(f"release {data.get('release_id')} upc must be 12 digits, got: {data['upc']}")

    tracks = data["tracks"]
    if not isinstance(tracks, list) or not tracks:
        fail(f"release {data.get('release_id')} tracks must be a non-empty list")

    expected_track_numbers = list(range(1, len(tracks) + 1))
    actual_track_numbers = [track.get("track_number") for track in tracks]
    if actual_track_numbers != expected_track_numbers:
        fail(f"release {data.get('release_id')} track_number values must be contiguous starting at 1")

    for track in tracks:
        for key in [
            "title",
            "genre",
            "primary_artist",
            "composition_type",
            "original_composers",
            "producer",
            "explicit_content",
            "preview_start",
            "language_of_lyrics",
            "lyricists",
        ]:
            if key not in track:
                fail(f"release {data.get('release_id')} track {track.get('track_number')} missing key: {key}")
        if not re.match(r"^[0-9]+:[0-5][0-9]$", str(track["preview_start"])):
            fail(f"release {data.get('release_id')} track {track.get('track_number')} preview_start must look like M:SS")


def validate_manifest(data: dict):
    required = [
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
    for key in required:
        if key not in data:
            fail(f"manifest missing key: {key}")

    if data.get("manifest_version") != 1:
        fail("manifest_version must be 1")

    if not re.match(r"^tx\.[a-z0-9-]+\.[a-z0-9-]+\.\d{4}$", str(data["transmission_id"])):
        fail(f"invalid transmission_id format: {data['transmission_id']}")

    if not re.match(r"^[A-Z]+/[A-Z]+/[A-Z]+$", str(data["atmospheric_classification"])):
        fail(f"invalid atmospheric_classification: {data['atmospheric_classification']}")

    if data["transmission_state"] not in {
        "TRANSMISSION_PENDING",
        "SIGNAL_ROUTING",
        "DISTRIBUTION_QUEUED",
        "ARCHIVE_LOCKED",
        "LIVE_DISTRIBUTION",
        "LIMITED_AVAILABILITY",
        "OFFLINE_ARCHIVE",
    }:
        fail(f"invalid transmission_state: {data['transmission_state']}")

    baseline = data["signal_integrity_baseline"]
    if not isinstance(baseline, (int, float)) or baseline < 0 or baseline > 100:
        fail("signal_integrity_baseline must be number between 0 and 100")

    endpoints = data["platform_endpoints"]
    if not isinstance(endpoints, dict) or not endpoints:
        fail("platform_endpoints must be a non-empty object")

    allowed_platform_states = {"live", "pending", "disabled", "degraded", "unavailable"}
    for platform, endpoint in endpoints.items():
        if endpoint.get("state") not in allowed_platform_states:
            fail(f"manifest platform {platform} has invalid state: {endpoint.get('state')}")


def main():
    artist_path = ROOT / "catalog" / "vigil" / "artist.public.json"
    artist_private_path = ROOT / "catalog" / "vigil" / "artist.private.json"

    if not artist_path.exists():
        fail(f"missing file: {artist_path}")

    validate_artist(load_json(artist_path))
    print("[validate_catalog] OK: artist metadata valid")

    if artist_private_path.exists():
        validate_artist_private(load_json(artist_private_path))
        print("[validate_catalog] OK: private artist metadata valid")

    release_dir = ROOT / "catalog" / "vigil"
    release_files = sorted(release_dir.glob("release.*.json"))
    
    if not release_files:
        fail("no release files found in catalog/vigil/")

    for release_file in release_files:
        if "template" in release_file.name:
            continue
        validate_release(load_json(release_file))
        print(f"[validate_catalog] OK: {release_file.name} valid")

    manifest_files = sorted(release_dir.glob("manifest.*.json"))
    for manifest_file in manifest_files:
        validate_manifest(load_json(manifest_file))
        print(f"[validate_catalog] OK: {manifest_file.name} valid")

    print(f"[validate_catalog] SUCCESS: {len(release_files)} release(s), {len(manifest_files)} manifest(s) validated")


if __name__ == "__main__":
    main()
