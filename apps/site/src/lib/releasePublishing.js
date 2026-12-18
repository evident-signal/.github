import {
  buildManifestRegistry,
  DEFAULT_MANIFESTS,
  buildTelemetrySyncFromManifest,
  normalizeManifest,
} from "./manifestRuntime";
import {
  TRANSMISSION_STATES,
  PLATFORM_NODE_STATES,
} from "./releaseConfig";

/**
 * In-memory publishing infrastructure for runtime operator workflows.
 *
 * This module acts as a governed state-transition engine for manifests and
 * generated transmission config in the browser runtime.
 */

const VALID_TRANSITIONS = {
  [TRANSMISSION_STATES.TRANSMISSION_PENDING]: new Set([
    TRANSMISSION_STATES.SIGNAL_ROUTING,
    TRANSMISSION_STATES.ARCHIVE_LOCKED,
    TRANSMISSION_STATES.OFFLINE_ARCHIVE,
  ]),
  [TRANSMISSION_STATES.SIGNAL_ROUTING]: new Set([
    TRANSMISSION_STATES.DISTRIBUTION_QUEUED,
    TRANSMISSION_STATES.ARCHIVE_LOCKED,
    TRANSMISSION_STATES.OFFLINE_ARCHIVE,
  ]),
  [TRANSMISSION_STATES.DISTRIBUTION_QUEUED]: new Set([
    TRANSMISSION_STATES.LIVE_DISTRIBUTION,
    TRANSMISSION_STATES.LIMITED_AVAILABILITY,
    TRANSMISSION_STATES.OFFLINE_ARCHIVE,
  ]),
  [TRANSMISSION_STATES.LIVE_DISTRIBUTION]: new Set([
    TRANSMISSION_STATES.LIMITED_AVAILABILITY,
    TRANSMISSION_STATES.OFFLINE_ARCHIVE,
    TRANSMISSION_STATES.ARCHIVE_LOCKED,
  ]),
  [TRANSMISSION_STATES.LIMITED_AVAILABILITY]: new Set([
    TRANSMISSION_STATES.LIVE_DISTRIBUTION,
    TRANSMISSION_STATES.OFFLINE_ARCHIVE,
    TRANSMISSION_STATES.ARCHIVE_LOCKED,
  ]),
  [TRANSMISSION_STATES.ARCHIVE_LOCKED]: new Set([
    TRANSMISSION_STATES.OFFLINE_ARCHIVE,
    TRANSMISSION_STATES.LIVE_DISTRIBUTION,
  ]),
  [TRANSMISSION_STATES.OFFLINE_ARCHIVE]: new Set([
    TRANSMISSION_STATES.LIVE_DISTRIBUTION,
    TRANSMISSION_STATES.ARCHIVE_LOCKED,
  ]),
};

function nowIso() {
  return new Date().toISOString();
}

function nowOperational() {
  return new Date().toISOString().replace("T", "/").replace(/\.\d{3}Z$/, "Z").replace(/-/g, ".");
}

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

export function createPublishingStore(initialManifests = DEFAULT_MANIFESTS) {
  const manifestsByReleaseId = {};

  initialManifests.forEach((manifest) => {
    const normalized = normalizeManifest(manifest);
    manifestsByReleaseId[normalized.release_id] = normalized;
  });

  return {
    manifestsByReleaseId,
  };
}

export function getPublishingManifest(store, releaseId) {
  return store?.manifestsByReleaseId?.[releaseId] || null;
}

export function projectTransmissionRegistry(store) {
  const registry = {};
  Object.values(store.manifestsByReleaseId).forEach((manifest) => {
    registry[manifest.release_id] = {
      releaseId: manifest.release_id,
      transmissionId: manifest.transmission_id,
      transmissionState: manifest.transmission_state,
      classification: manifest.atmospheric_classification,
      statusLine: `Corridor ${manifest.corridor_assignment} / ${manifest.transmission_state.replaceAll("_", " ")}`,
      chronologyPosition: manifest.release_chronology,
      signalIntegrity: Number(manifest.signal_integrity_baseline.toFixed(1)),
      previewType: manifest.preview?.type || "waveform_poster",
      previewAsset: manifest.preview?.asset || null,
      productionNotes: manifest.production_notes || [],
      transmissionLogs: manifest.transmission_logs || [],
      platformNodes: Object.entries(manifest.platform_endpoints || {}).reduce((acc, [platform, payload]) => {
        acc[platform] = {
          state: payload?.state || PLATFORM_NODE_STATES.PENDING,
          url: payload?.url || "",
        };
        return acc;
      }, {}),
      telemetryDefaults: manifest.telemetry_defaults || {},
      archiveMetadata: manifest.archive_metadata || {},
      corridorAssignment: manifest.corridor_assignment,
    };
  });
  return registry;
}

export function transitionReleaseState(store, {
  releaseId,
  toState,
  operator = "operator.web",
  notes = "",
  corridor = null,
  scheduledAt = null,
}) {
  const manifest = getPublishingManifest(store, releaseId);
  if (!manifest) {
    throw new Error(`No manifest found for releaseId=${releaseId}`);
  }

  const fromState = manifest.transmission_state;
  if (toState !== fromState) {
    const allowed = VALID_TRANSITIONS[fromState] || new Set();
    if (!allowed.has(toState)) {
      throw new Error(`Invalid transition ${fromState} -> ${toState}`);
    }
  }

  manifest.transmission_state = toState;
  if (corridor) manifest.corridor_assignment = corridor;

  manifest.state_history = manifest.state_history || [];
  manifest.state_history.push({
    from_state: fromState,
    to_state: toState,
    timestamp: nowOperational(),
    operator,
    notes: notes || (scheduledAt ? `Scheduled for ${scheduledAt}` : ""),
  });

  manifest.transmission_logs = manifest.transmission_logs || [];
  manifest.transmission_logs.push({
    timestamp: nowOperational(),
    event: `State transition ${fromState} -> ${toState}`,
    source: operator,
  });

  manifest.archive_metadata = manifest.archive_metadata || {};
  manifest.archive_metadata.last_modified = nowIso().slice(0, 10);

  return clone(manifest);
}

export function updatePlatformNode(store, {
  releaseId,
  platform,
  state,
  operator = "operator.web",
  notes = "",
  scheduledAt = null,
}) {
  const manifest = getPublishingManifest(store, releaseId);
  if (!manifest) {
    throw new Error(`No manifest found for releaseId=${releaseId}`);
  }

  if (!manifest.platform_endpoints?.[platform]) {
    throw new Error(`Unknown platform endpoint: ${platform}`);
  }

  const entry = manifest.platform_endpoints[platform];
  const fromState = entry.state || PLATFORM_NODE_STATES.PENDING;

  entry.state = state;
  if (state === PLATFORM_NODE_STATES.LIVE && !entry.activated_at) {
    entry.activated_at = nowIso();
  }

  if (notes) {
    entry.notes = notes;
  }

  manifest.transmission_logs = manifest.transmission_logs || [];
  manifest.transmission_logs.push({
    timestamp: nowOperational(),
    event: `Platform ${platform} ${fromState} -> ${state}`,
    source: operator,
  });

  if (scheduledAt) {
    manifest.transmission_logs.push({
      timestamp: nowOperational(),
      event: `Platform ${platform} scheduled activation ${scheduledAt}`,
      source: operator,
    });
  }

  manifest.archive_metadata = manifest.archive_metadata || {};
  manifest.archive_metadata.last_modified = nowIso().slice(0, 10);

  return clone(manifest);
}

export function archiveRelease(store, {
  releaseId,
  operator = "operator.web",
  notes = "",
}) {
  transitionReleaseState(store, {
    releaseId,
    toState: TRANSMISSION_STATES.ARCHIVE_LOCKED,
    operator,
    notes: notes || "Release archived by operator",
  });

  const manifest = getPublishingManifest(store, releaseId);
  ["instagram", "tiktok"].forEach((platform) => {
    if (manifest.platform_endpoints?.[platform]) {
      manifest.platform_endpoints[platform].state = PLATFORM_NODE_STATES.DISABLED;
      manifest.platform_endpoints[platform].notes = "Disabled during archival lock";
    }
  });

  manifest.transmission_logs = manifest.transmission_logs || [];
  manifest.transmission_logs.push({
    timestamp: nowOperational(),
    event: "Archive lock platform enforcement applied",
    source: operator,
  });

  return clone(manifest);
}

export function buildTelemetryPayloadForRelease(store, releaseId) {
  const manifest = getPublishingManifest(store, releaseId);
  if (!manifest) return null;
  return buildTelemetrySyncFromManifest(manifest);
}

export function ingestRelease(store, {
  manifest,
  operator = "operator.web",
}) {
  const normalized = normalizeManifest(manifest);
  store.manifestsByReleaseId[normalized.release_id] = normalized;

  normalized.transmission_logs = normalized.transmission_logs || [];
  normalized.transmission_logs.push({
    timestamp: nowOperational(),
    event: "Manifest ingested into runtime publishing store",
    source: operator,
  });

  normalized.archive_metadata = normalized.archive_metadata || {};
  normalized.archive_metadata.last_modified = nowIso().slice(0, 10);

  return clone(normalized);
}
