import { createContext, useContext, useState, useEffect, useRef, useCallback, useMemo } from "react";
import {
  initializeEnvironment,
  persistSessionState,
  recordEvent,
  surfaceFragment as surfaceFragmentPersist,
  getAtmosphericProfile,
} from "../lib/signalPersistence";

/**
 * SignalEnvironment — Persistent Institutional Signal State Provider
 *
 * Performance governance:
 *   - Operational time and uptime update at 1s but use SEPARATE contexts
 *     to avoid re-rendering the entire component tree every second.
 *   - Only TelemetryBar subscribes to 1s updates via useOperationalTime/useUptime.
 *   - Telemetry drifts every 6-14s (atmospheric-dependent cadence).
 *   - Recovery state changes every 2-5 minutes (30% chance per interval).
 *   - Signal events fire every 30s but only 0.5% chance of action.
 *   - Archive fragments surface every 2 minutes (15% chance).
 *   - Context value only recalculates when telemetry or recovery state changes.
 *   - localStorage writes only on beforeunload, not on every state change.
 *
 * Exports:
 *   SignalEnvironmentProvider — wraps the app
 *   useSignalEnvironment() — hook for consuming environment state
 *   useOperationalTime() — hook for 1s time updates (TelemetryBar only)
 *   useUptime() — hook for 1s uptime updates (TelemetryBar only)
 */

// ── Session ID Generation ──────────────────────────────────────────────────
function generateSessionId() {
  const ts = Date.now().toString(36).toUpperCase();
  const seg = () => Math.random().toString(36).substring(2, 6).toUpperCase();
  return `ES-${ts.slice(-4)}-${seg()}-${seg()}`;
}

// ── Contexts ────────────────────────────────────────────────────────────────
// Main context: only changes on telemetry/recovery/sequence (6-14s cadence)
const SignalEnvContext = createContext(null);
// Separate contexts for 1s updates — only TelemetryBar subscribes to these
const OperationalTimeContext = createContext("");
const UptimeContext = createContext(0);

// ── Provider ────────────────────────────────────────────────────────────────
export function SignalEnvironmentProvider({ children }) {
  // ── Initialize persistent state ────────────────────────────────────────
  const envRef = useRef(null);
  if (!envRef.current) {
    envRef.current = initializeEnvironment();
  }
  const env = envRef.current;

  // ── Session identifiers ────────────────────────────────────────────────
  const sessionIdRef = useRef(generateSessionId());

  // ── Atmospheric profile (derived from time of day + seed) ───────────────
  const atmosphericRef = useRef(getAtmosphericProfile(env.atmosphericSeed));

  // ── Reactive state ──────────────────────────────────────────────────────
  const [operationalTime, setOperationalTime] = useState("");
  const [uptime, setUptime] = useState(0);
  const [sequenceCount, setSequenceCount] = useState(env.cumulativeSequence);
  const [recoveryState, setRecoveryState] = useState(env.lastRecoveryState || "DEGRADED");
  const [corridor, setCorridor] = useState(env.currentCorridor);
  const [releaseTelemetryProfile, setReleaseTelemetryProfile] = useState(null);

  // Telemetry initialized from persistent baselines + atmospheric modifiers
  const [telemetry, setTelemetry] = useState(() => {
    const atm = atmosphericRef.current;
    return {
      signalStrength: Math.max(0.6, Math.min(1.0,
        env.degradationBaseline < 0.2 ? 0.88 : 0.82 - env.degradationBaseline * 0.2 + atm.signalModifier
      )),
      atmosphericPressure: 1013 + Math.floor(Math.random() * 8) + atm.pressureModifier,
      interferenceLevel: Math.floor(Math.random() * 12) + atm.interferenceModifier,
      archiveIntegrity: parseFloat(env.archiveIntegrityBaseline.toFixed(1)),
    };
  });

  // ── Persistent state refs (for save-on-unload) ──────────────────────────
  const startTimeRef = useRef(Date.now());
  const cumulativeUptimeRef = useRef(env.cumulativeUptime);
  const degradationRef = useRef(env.degradationBaseline);
  const archiveIntegrityRef = useRef(env.archiveIntegrityBaseline);
  const sequenceRef = useRef(env.cumulativeSequence);

  // ── Surfaced archive fragments ──────────────────────────────────────────
  const [surfacedFragments, setSurfacedFragments] = useState(env.surfacedFragments || []);

  const surfaceFragment = useCallback((fragmentIndex) => {
    surfaceFragmentPersist(fragmentIndex);
  }, []);

  const applyReleaseTelemetryProfile = useCallback((profile) => {
    if (!profile) return;

    setReleaseTelemetryProfile(profile);

    if (profile.corridorAssignment) {
      setCorridor(profile.corridorAssignment);
      env.currentCorridor = profile.corridorAssignment;
    }

    if (profile.telemetry) {
      setTelemetry((prev) => {
        const nextSignal = Number.isFinite(profile.telemetry.signalStrength)
          ? Math.max(0, Math.min(1, profile.telemetry.signalStrength))
          : prev.signalStrength;

        const nextIntegrity = Number.isFinite(profile.telemetry.signalIntegrity)
          ? Math.max(0, Math.min(100, profile.telemetry.signalIntegrity))
          : parseFloat(prev.archiveIntegrity);

        const nextInterference = Number.isFinite(profile.telemetry.interferenceModifier)
          ? Math.max(0, Math.min(20, prev.interferenceLevel + profile.telemetry.interferenceModifier))
          : prev.interferenceLevel;

        const nextPressure = Number.isFinite(profile.telemetry.pressureModifier)
          ? prev.atmosphericPressure + profile.telemetry.pressureModifier
          : prev.atmosphericPressure;

        return {
          signalStrength: nextSignal,
          atmosphericPressure: nextPressure,
          interferenceLevel: nextInterference,
          archiveIntegrity: nextIntegrity.toFixed(1),
        };
      });
    }

    const boost = profile.environmentalResponse?.sequenceProgressionBoost;
    if (Number.isFinite(boost) && boost > 0) {
      setSequenceCount((c) => {
        const next = c + boost;
        sequenceRef.current = next;
        return next;
      });
    }

    if (profile.state) {
      recordEvent(`RELEASE_SYNC_${profile.state}`);
    }
  }, [env]);

  // ── Session metadata (exposed but not reactive) ────────────────────────
  const sessionMeta = useMemo(() => ({
    visitCount: env.sessionCount,
    firstActivation: env.firstActivation,
    hasPriorVisit: env.hasPriorVisit,
    corridorHistory: env.corridorHistory || [],
  }), [env.sessionCount, env.firstActivation, env.hasPriorVisit, env.corridorHistory]);

  // ── Rolling timestamp ──────────────────────────────────────────────────
  useEffect(() => {
    function update() {
      const now = new Date();
      const y = now.getUTCFullYear();
      const mo = String(now.getUTCMonth() + 1).padStart(2, "0");
      const d = String(now.getUTCDate()).padStart(2, "0");
      const h = String(now.getUTCHours()).padStart(2, "0");
      const mi = String(now.getUTCMinutes()).padStart(2, "0");
      const s = String(now.getUTCSeconds()).padStart(2, "0");
      setOperationalTime(`${y}.${mo}.${d}/${h}:${mi}:${s}Z`);
    }
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  // ── Uptime counter (cumulative across sessions) ────────────────────────
  useEffect(() => {
    const id = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
      setUptime(elapsed);
      cumulativeUptimeRef.current = env.cumulativeUptime + elapsed;
    }, 1000);
    return () => clearInterval(id);
  }, [env.cumulativeUptime]);

  // ── Transmission sequence (continues from cumulative) ──────────────────
  useEffect(() => {
    const atm = atmosphericRef.current;
    const baseInterval = atm.sequenceCadence;

    function increment() {
      setSequenceCount((c) => {
        const next = c + 1;
        sequenceRef.current = next;
        return next;
      });
    }

    increment();
    const id = setInterval(increment, baseInterval + Math.random() * 4000);
    return () => clearInterval(id);
  }, []);

  // ── Telemetry drift (cadence varies by atmospheric profile) ──────────────
  useEffect(() => {
    const atm = atmosphericRef.current;
    const baseInterval = atm.telemetryCadence;

    const id = setInterval(() => {
      setTelemetry((prev) => {
        const newSignal = Math.max(0.55, Math.min(1.0,
          prev.signalStrength + (Math.random() - 0.52) * 0.015
        ));
        const newIntegrity = Math.max(88, Math.min(99.9,
          parseFloat(prev.archiveIntegrity) + (Math.random() - 0.51) * 0.2
        ));

        // Slowly evolve degradation baseline
        degradationRef.current = Math.max(0.05, Math.min(0.85,
          degradationRef.current + (Math.random() - 0.52) * 0.001
        ));
        archiveIntegrityRef.current = newIntegrity;

        return {
          signalStrength: newSignal,
          atmosphericPressure: prev.atmosphericPressure + Math.floor((Math.random() - 0.5) * 2),
          interferenceLevel: Math.max(0, Math.min(20,
            prev.interferenceLevel + Math.floor((Math.random() - 0.5) * 2)
          )),
          archiveIntegrity: newIntegrity.toFixed(1),
        };
      });
    }, baseInterval + Math.random() * 4000);
    return () => clearInterval(id);
  }, []);

  // ── Recovery state evolution (rare transitions) ────────────────────────
  useEffect(() => {
    const id = setInterval(() => {
      if (Math.random() < 0.3) {
        const states = ["NOMINAL", "DEGRADED", "PARTIAL", "RECOVERING", "UNSTABLE"];
        const deg = degradationRef.current;
        let newState;
        if (deg < 0.2) newState = states[Math.random() < 0.7 ? 0 : 1];
        else if (deg < 0.4) newState = states[Math.random() < 0.5 ? 1 : Math.random() < 0.5 ? 0 : 2];
        else if (deg < 0.55) newState = states[Math.random() < 0.4 ? 2 : Math.random() < 0.5 ? 1 : 3];
        else if (deg < 0.7) newState = states[Math.random() < 0.4 ? 3 : Math.random() < 0.5 ? 2 : 4];
        else newState = states[Math.random() < 0.5 ? 4 : 3];

        setRecoveryState(newState);
      }
    }, 120000 + Math.random() * 180000);
    return () => clearInterval(id);
  }, []);

  // ── Rare signal events ──────────────────────────────────────────────────
  useEffect(() => {
    const id = setInterval(() => {
      if (Math.random() < 0.005) {
        const eventTypes = [
          "CORRIDOR_DEGRADATION",
          "ARCHIVE_SYNC",
          "SIGNAL_LOCK_FAILURE",
          "TIMESTAMP_DESYNC",
          "ATMOSPHERIC_RECOVERY",
        ];
        const eventType = eventTypes[Math.floor(Math.random() * eventTypes.length)];
        recordEvent(eventType);

        if (eventType === "SIGNAL_LOCK_FAILURE") {
          setTelemetry((prev) => ({
            ...prev,
            signalStrength: Math.max(0.55, prev.signalStrength - 0.08),
            interferenceLevel: Math.min(20, prev.interferenceLevel + 4),
          }));
        } else if (eventType === "ATMOSPHERIC_RECOVERY") {
          setTelemetry((prev) => ({
            ...prev,
            signalStrength: Math.min(1.0, prev.signalStrength + 0.04),
            interferenceLevel: Math.max(0, prev.interferenceLevel - 2),
          }));
        } else if (eventType === "ARCHIVE_SYNC") {
          setTelemetry((prev) => ({
            ...prev,
            archiveIntegrity: Math.min(99.9, parseFloat(prev.archiveIntegrity) + 0.5).toFixed(1),
          }));
        }
      }
    }, 30000);
    return () => clearInterval(id);
  }, []);

  // ── Surface archive fragments slowly ────────────────────────────────────
  useEffect(() => {
    const id = setInterval(() => {
      if (Math.random() < 0.15) {
        const maxFragmentIndex = 11;
        setSurfacedFragments((current) => {
          const available = [];
          for (let i = 0; i < maxFragmentIndex; i++) {
            if (!current.includes(i)) available.push(i);
          }
          if (available.length > 0) {
            const newFragment = available[Math.floor(Math.random() * available.length)];
            surfaceFragment(newFragment);
            return [...current, newFragment];
          }
          return current;
        });
      }
    }, 120000);
    return () => clearInterval(id);
  }, []);

  // ── Persist state on unload (NOT on every state change) ──────────────────
  const recoveryStateRef = useRef(recoveryState);
  recoveryStateRef.current = recoveryState;

  useEffect(() => {
    function handleUnload() {
      persistSessionState({
        cumulativeUptime: cumulativeUptimeRef.current,
        cumulativeSequence: sequenceRef.current,
        degradationBaseline: degradationRef.current,
        archiveIntegrityBaseline: archiveIntegrityRef.current,
        lastRecoveryState: recoveryStateRef.current,
      });
    }

    window.addEventListener("beforeunload", handleUnload);
    return () => {
      window.removeEventListener("beforeunload", handleUnload);
      handleUnload();
    };
  }, []);

  // ── Format helpers ─────────────────────────────────────────────────────
  const formatUptime = useCallback((seconds) => {
    const total = seconds;
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }, []);

  const formatSignalStrength = useCallback((v) => {
    return `${(v * 100).toFixed(0)}%`;
  }, []);

  // ── Context value (only changes on telemetry/recovery/sequence) ────────
  const value = useMemo(() => ({
    sessionId: sessionIdRef.current,
    corridor,
    recoveryState,

    // Telemetry (changes every 6-14s)
    telemetry,
    formattedSignalStrength: formatSignalStrength(telemetry.signalStrength),

    // Atmospheric profile (stable for session)
    atmospheric: atmosphericRef.current,

    // Session metadata (stable)
    sessionMeta,

    // Archive fragments (changes every ~2min at 15% chance)
    surfacedFragments,

    // Sequence count (changes every 8-14s)
    sequenceCount,

    // Cumulative uptime (ref, stable)
    cumulativeUptime: cumulativeUptimeRef.current,

    releaseTelemetryProfile,
    applyReleaseTelemetryProfile,

    // Format helpers (stable)
    formatUptime,
    formatSignalStrength,
  }), [
    telemetry,
    recoveryState,
    corridor,
    sessionMeta,
    surfacedFragments,
    sequenceCount,
    releaseTelemetryProfile,
    applyReleaseTelemetryProfile,
    formatUptime,
    formatSignalStrength,
  ]);

  return (
    <SignalEnvContext.Provider value={value}>
      <OperationalTimeContext.Provider value={operationalTime}>
        <UptimeContext.Provider value={uptime}>
          {children}
        </UptimeContext.Provider>
      </OperationalTimeContext.Provider>
    </SignalEnvContext.Provider>
  );
}

// ── Hooks ────────────────────────────────────────────────────────────────────

/**
 * Primary hook for consuming environment state.
 * Only triggers re-renders when telemetry, recovery state, or sequence count changes.
 * Does NOT re-render on every-second time updates.
 */
export function useSignalEnvironment() {
  const ctx = useContext(SignalEnvContext);
  if (!ctx) {
    throw new Error("useSignalEnvironment must be used within SignalEnvironmentProvider");
  }
  return ctx;
}

/**
 * Hook for operational time display (updates every second).
 * Only use in components that actually display the time (TelemetryBar).
 */
export function useOperationalTime() {
  return useContext(OperationalTimeContext);
}

/**
 * Hook for uptime display (updates every second).
 * Only use in components that actually display uptime (TelemetryBar).
 */
export function useUptime() {
  return useContext(UptimeContext);
}