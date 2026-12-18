import manifestTruthCantBeDrowned from "@catalog/vigil/manifest.truth-cant-be-drowned.json";

/**
 * Runtime manifest normalization and publication helpers.
 *
 * This is the frontend-side projection of the institutional release manifest.
 * It converts canonical manifest data into transmission card config and
 * telemetry modulation payloads.
 */

export const MANIFEST_VERSION = 1;

export const DEFAULT_MANIFESTS = [manifestTruthCantBeDrowned];

export function normalizeManifest(manifest) {
  if (!manifest) return null;

  const normalized = {
    manifest_version: manifest.manifest_version ?? MANIFEST_VERSION,
    transmission_id: manifest.transmission_id,
    release_id: manifest.release_id,
    release_title: manifest.release_title,
    atmospheric_classification: manifest.atmospheric_classification ?? "UNCLASSIFIED",
    release_chronology: manifest.release_chronology ?? "Unknown chronology",
    signal_integrity_baseline: Number.isFinite(manifest.signal_integrity_baseline)
      ? manifest.signal_integrity_baseline
      : 95,
    corridor_assignment: manifest.corridor_assignment ?? "ATL-1",
    transmission_state: manifest.transmission_state ?? "TRANSMISSION_PENDING",
    platform_endpoints: manifest.platform_endpoints ?? {},
    preview: manifest.preview ?? { type: "waveform_poster", asset: null, poster_url: null },
    artwork: manifest.artwork ?? {},
    production_notes: Array.isArray(manifest.production_notes) ? manifest.production_notes : [],
    transmission_logs: Array.isArray(manifest.transmission_logs) ? manifest.transmission_logs : [],
    telemetry_defaults: manifest.telemetry_defaults ?? {
      signal_strength: 0.82,
      interference_modifier: 0,
      pressure_modifier: 0,
    },
    archive_metadata: manifest.archive_metadata ?? {
      created_at: null,
      last_modified: null,
      ingestion_source: "unknown",
      provenance: "Evident Signal Archive",
      notes: "",
    },
    state_history: Array.isArray(manifest.state_history) ? manifest.state_history : [],
  };

  return normalized;
}

export function buildTransmissionConfigFromManifest(manifest) {
  const normalized = normalizeManifest(manifest);
  if (!normalized) return null;

  const platformNodes = Object.entries(normalized.platform_endpoints).reduce((acc, [platform, payload]) => {
    acc[platform] = {
      state: payload?.state ?? "pending",
      url: payload?.url ?? "",
    };
    return acc;
  }, {});

  return {
    releaseId: normalized.release_id,
    transmissionId: normalized.transmission_id,
    transmissionState: normalized.transmission_state,
    classification: normalized.atmospheric_classification,
    statusLine: `Corridor ${normalized.corridor_assignment} / ${normalized.transmission_state.replaceAll("_", " ")}`,
    chronologyPosition: normalized.release_chronology,
    signalIntegrity: Number(normalized.signal_integrity_baseline.toFixed(1)),
    previewType: normalized.preview?.type ?? "waveform_poster",
    previewAsset: normalized.preview?.asset ?? null,
    productionNotes: normalized.production_notes,
    transmissionLogs: normalized.transmission_logs,
    platformNodes,
    telemetryDefaults: normalized.telemetry_defaults,
    archiveMetadata: normalized.archive_metadata,
    stateHistory: normalized.state_history,
  };
}

export function buildManifestRegistry(manifests = DEFAULT_MANIFESTS) {
  const registry = {};
  manifests.forEach((manifest) => {
    const config = buildTransmissionConfigFromManifest(manifest);
    if (!config || !config.releaseId) return;
    registry[config.releaseId] = config;
  });
  return registry;
}

export function buildTelemetrySyncFromManifest(manifest) {
  const normalized = normalizeManifest(manifest);
  if (!normalized) return null;

  const state = normalized.transmission_state;
  const baselineSignal = normalized.telemetry_defaults?.signal_strength ?? 0.82;
  const integrityBaseline = normalized.signal_integrity_baseline ?? 95;

  const stateModifiers = {
    TRANSMISSION_PENDING: { signalDelta: -0.04, luminanceShift: -0.03, sequenceBoost: 1 },
    SIGNAL_ROUTING: { signalDelta: -0.01, luminanceShift: 0.02, sequenceBoost: 2 },
    DISTRIBUTION_QUEUED: { signalDelta: 0.0, luminanceShift: 0.03, sequenceBoost: 3 },
    LIVE_DISTRIBUTION: { signalDelta: 0.03, luminanceShift: 0.05, sequenceBoost: 5 },
    LIMITED_AVAILABILITY: { signalDelta: -0.02, luminanceShift: -0.01, sequenceBoost: 2 },
    ARCHIVE_LOCKED: { signalDelta: -0.03, luminanceShift: -0.04, sequenceBoost: 1 },
    OFFLINE_ARCHIVE: { signalDelta: -0.06, luminanceShift: -0.06, sequenceBoost: 0 },
  };

  const mod = stateModifiers[state] ?? stateModifiers.TRANSMISSION_PENDING;

  return {
    releaseId: normalized.release_id,
    transmissionId: normalized.transmission_id,
    state,
    corridorAssignment: normalized.corridor_assignment,
    telemetry: {
      signalStrength: Math.max(0, Math.min(1, baselineSignal + mod.signalDelta)),
      signalIntegrity: Math.max(0, Math.min(100, integrityBaseline + mod.signalDelta * 100)),
      interferenceModifier: normalized.telemetry_defaults?.interference_modifier ?? 0,
      pressureModifier: normalized.telemetry_defaults?.pressure_modifier ?? 0,
    },
    environmentalResponse: {
      waveformProfile: normalized.preview?.waveform_config ?? {},
      luminanceShift: mod.luminanceShift,
      archiveContinuity:
        state === "LIVE_DISTRIBUTION" || state === "DISTRIBUTION_QUEUED"
          ? "stable"
          : "degraded",
      sequenceProgressionBoost: mod.sequenceBoost,
    },
  };
}

export function getManifestForRelease(releaseId, manifests = DEFAULT_MANIFESTS) {
  const found = manifests.find((manifest) => manifest?.release_id === releaseId);
  return found ? normalizeManifest(found) : null;
}
