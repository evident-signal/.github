/**
 * Signal Persistence Layer — Cross-Session Environmental Continuity
 *
 * This module provides the institutional memory that makes the environment
 * feel like it has existed before the visitor arrived. It persists:
 *
 *   - Session lineage (how many visits, first visit timestamp)
 *   - Corridor state history (which corridors have been observed)
 *   - Signal degradation accumulation (slow drift over days)
 *   - Operational uptime continuity (cumulative time across sessions)
 *   - Archive integrity drift (slow degradation/recovery cycles)
 *   - Transmission sequence evolution (cumulative sequence count)
 *   - Recovery state persistence (remembers degradation)
 *   - Atmospheric variance patterns (time-of-day behavioral profiles)
 *
 * All persistence uses localStorage with a single namespaced key.
 * Data is written sparingly — only on meaningful state changes.
 * Reads are cached in-memory for the session duration.
 *
 * IMPORTANT: This is NOT gamification. This is institutional continuity.
 * Values drift slowly, quietly, and believably. No progress bars.
 * No achievements. No notifications. Just persistent environmental reality.
 */

const STORAGE_KEY = "es_signal_env";
const STORAGE_VERSION = 1;

// ── Defaults for first-ever visit ──────────────────────────────────────────
function createInitialState() {
  return {
    v: STORAGE_VERSION,
    // When this environment was first activated
    firstActivation: Date.now(),
    // Total cumulative operational time across all sessions (seconds)
    cumulativeUptime: 0,
    // Last session end timestamp (for calculating offline drift)
    lastSessionEnd: Date.now(),
    // Total number of visits/sessions
    sessionCount: 0,
    // Cumulative transmission sequence count (never resets)
    cumulativeSequence: Math.floor(Math.random() * 40) + 10, // Start with history
    // Corridor assignment history (weighted toward most recent)
    corridorHistory: [],
    // Current corridor (persisted so it feels stable)
    currentCorridor: null,
    // Signal degradation accumulation (0.0 to 1.0, higher = more degraded)
    degradationBaseline: 0.15 + Math.random() * 0.2,
    // Archive integrity long-term trend (slow drift)
    archiveIntegrityBaseline: 95 + Math.random() * 4,
    // Recovery state at last session end
    lastRecoveryState: null,
    // Atmospheric variance seed (changes daily)
    atmosphericSeed: Math.floor(Math.random() * 100000),
    // Last date the atmospheric seed was rotated
    lastSeedRotation: new Date().toISOString().split("T")[0],
    // Rare event history (timestamps of signal events)
    eventHistory: [],
    // Recovered archive fragments (indices of fragments that have "surfaced")
    surfacedFragments: [],
    // Whether the environment has been visited before
    hasPriorVisit: false,
  };
}

// ── Storage Operations ────────────────────────────────────────────────────
// All storage operations are wrapped in try/catch for private browsing
// and storage quota scenarios. The environment MUST degrade gracefully
// to a stateless mode if persistence is unavailable.

function readStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    // Version migration — if version doesn't match, reset
    if (parsed.v !== STORAGE_VERSION) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeStorage(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage unavailable — degrade gracefully
  }
}

// ── Public API ─────────────────────────────────────────────────────────────

/**
 * Initialize or restore environmental state.
 * Called once at app mount. Returns the full persistent state,
 * with any offline drift calculations applied.
 */
export function initializeEnvironment() {
  let state = readStorage();

  if (!state) {
    // First-ever visit — create initial state with institutional history
    state = createInitialState();
  }

  // ── Apply offline drift ───────────────────────────────────────────────
  // Time that has passed since the last session end
  const now = Date.now();
  const offlineSeconds = Math.min(
    Math.floor((now - (state.lastSessionEnd || now)) / 1000),
    86400 * 30 // Cap at 30 days to prevent absurd drift
  );
  const offlineDays = offlineSeconds / 86400;

  // Signal degradation increases slowly during offline periods
  // ~0.005 per day — barely perceptible, accumulates over weeks
  state.degradationBaseline = Math.min(
    0.85,
    state.degradationBaseline + offlineDays * 0.005
  );

  // Archive integrity drifts during offline periods
  // Slow downward trend with occasional recovery
  const integrityDrift = offlineDays * (0.02 + Math.random() * 0.03);
  const integrityRecovery = offlineDays > 3 ? Math.random() * 0.01 * offlineDays : 0;
  state.archiveIntegrityBaseline = Math.max(
    88,
    Math.min(99.5, state.archiveIntegrityBaseline - integrityDrift + integrityRecovery)
  );

  // Cumulative sequence grows during offline time
  // ~1 sequence per 8-12 seconds of operation, but offline growth is much slower
  // ~50 sequences per day offline (representing background institutional activity)
  state.cumulativeSequence += Math.floor(offlineDays * 50);

  // ── Rotate atmospheric seed daily ──────────────────────────────────────
  const today = new Date().toISOString().split("T")[0];
  if (state.lastSeedRotation !== today) {
    state.atmosphericSeed = Math.floor(Math.random() * 100000);
    state.lastSeedRotation = today;
  }

  // ── Session bookkeeping ─────────────────────────────────────────────────
  state.sessionCount += 1;
  state.hasPriorVisit = true;

  // ── Corridor assignment ────────────────────────────────────────────────
  // 70% chance to keep previous corridor (institutional stability)
  // 30% chance to reassign (corridor handoff)
  if (!state.currentCorridor || Math.random() < 0.3) {
    const sectors = ["ATL-1", "ATL-2", "ATL-3", "SHR-1", "BAY-1", "CTL-1"];
    const newCorridor = sectors[Math.floor(Math.random() * sectors.length)];
    if (state.currentCorridor) {
      state.corridorHistory = [
        ...state.corridorHistory.slice(-4), // Keep last 5 corridors
        { corridor: state.currentCorridor, endedAt: now },
      ];
    }
    state.currentCorridor = newCorridor;
  }

  // ── Recovery state evolution ────────────────────────────────────────────
  // Recovery state is influenced by degradation baseline
  if (!state.lastRecoveryState) {
    state.lastRecoveryState = deriveRecoveryState(state.degradationBaseline);
  } else {
    // Small chance of state change between sessions
    if (Math.random() < 0.15) {
      state.lastRecoveryState = deriveRecoveryState(state.degradationBaseline);
    }
  }

  // ── Surface archive fragments based on visit count ──────────────────────
  // Fragments surface slowly — roughly 1 new fragment every 2-3 visits
  const expectedFragments = Math.floor(state.sessionCount / 2.5);
  if (state.surfacedFragments.length < expectedFragments && Math.random() < 0.4) {
    const maxFragmentIndex = 11; // Total available fragments
    const available = [];
    for (let i = 0; i < maxFragmentIndex; i++) {
      if (!state.surfacedFragments.includes(i)) available.push(i);
    }
    if (available.length > 0) {
      state.surfacedFragments = [
        ...state.surfacedFragments,
        available[Math.floor(Math.random() * available.length)],
      ];
    }
  }

  // Persist the initialized state
  writeStorage(state);

  return state;
}

/**
 * Save current session state before unload.
 * Called on beforeunload / visibilitychange.
 */
export function persistSessionState(partial) {
  const state = readStorage();
  if (!state) return;

  if (partial.cumulativeUptime !== undefined) state.cumulativeUptime = partial.cumulativeUptime;
  if (partial.cumulativeSequence !== undefined) state.cumulativeSequence = partial.cumulativeSequence;
  if (partial.degradationBaseline !== undefined) state.degradationBaseline = partial.degradationBaseline;
  if (partial.archiveIntegrityBaseline !== undefined) state.archiveIntegrityBaseline = partial.archiveIntegrityBaseline;
  if (partial.lastRecoveryState !== undefined) state.lastRecoveryState = partial.lastRecoveryState;

  state.lastSessionEnd = Date.now();

  writeStorage(state);
}

/**
 * Record a signal event in the event history.
 * Events are rare and restrained — this is NOT a notification system.
 */
export function recordEvent(eventType) {
  const state = readStorage();
  if (!state) return;

  state.eventHistory = [
    ...state.eventHistory.slice(-9), // Keep last 10 events
    { type: eventType, at: Date.now() },
  ];

  writeStorage(state);
}

/**
 * Add a surfaced archive fragment.
 */
export function surfaceFragment(fragmentIndex) {
  const state = readStorage();
  if (!state) return;

  if (!state.surfacedFragments.includes(fragmentIndex)) {
    state.surfacedFragments = [...state.surfacedFragments, fragmentIndex];
    writeStorage(state);
  }
}

// ── Helpers ────────────────────────────────────────────────────────────────

function deriveRecoveryState(degradation) {
  if (degradation < 0.2) return "NOMINAL";
  if (degradation < 0.4) return "DEGRADED";
  if (degradation < 0.55) return "PARTIAL";
  if (degradation < 0.7) return "RECOVERING";
  return "UNSTABLE";
}

/**
 * Get the current atmospheric profile based on time of day.
 * Returns an object with behavioral modifiers that affect the environment.
 * This is NOT a weather system — it's institutional operational cadence.
 */
export function getAtmosphericProfile(seed) {
  const hour = new Date().getUTCHours();
  const s = seed || 0;

  // Nighttime: slower, quieter, more degraded
  // Daytime: more active, higher signal integrity
  // Dawn/dusk: transitional instability
  const isNight = hour >= 22 || hour < 5;
  const isDawn = hour >= 5 && hour < 7;
  const isDusk = hour >= 19 && hour < 22;
  const isTransitional = isDawn || isDusk;

  return {
    // Signal strength modifier: nighttime is weaker
    signalModifier: isNight ? -0.08 : isTransitional ? -0.03 : 0.02,
    // Interference modifier: transitional periods have more
    interferenceModifier: isTransitional ? 3 : isNight ? 1 : 0,
    // Atmospheric pressure modifier: slight nighttime dip
    pressureModifier: isNight ? -2 : 0,
    // Telemetry update cadence (ms): slower at night
    telemetryCadence: isNight ? 10000 : isTransitional ? 7000 : 6000,
    // Sequence increment cadence (ms): slower at night
    sequenceCadence: isNight ? 14000 : isTransitional ? 10000 : 8000,
    // Whether the environment is in a "quiet period"
    isQuietPeriod: isNight,
    // Whether the environment is in a "transitional instability" window
    isTransitionalWindow: isTransitional,
    // Pseudo-random modifier derived from seed
    variance: ((Math.sin(s * 9301 + 49297) % 233280) / 233280),
  };
}