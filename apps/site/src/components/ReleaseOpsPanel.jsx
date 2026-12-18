import { useMemo, useState } from "react";
import {
  TRANSMISSION_STATES,
  PLATFORM_NODE_STATES,
} from "../lib/releaseConfig";

/**
 * ReleaseOpsPanel — Minimal operator-facing ingestion surface.
 *
 * Capabilities:
 *   - assign transmission state
 *   - set corridor
 *   - activate/deactivate platform nodes
 *   - schedule activation (metadata only)
 *   - archive release
 *
 * This surface is intentionally restrained and operational.
 */
export function ReleaseOpsPanel({
  releaseConfig,
  onUpdate,
  className = "",
}) {
  const [operator, setOperator] = useState("operator.web");
  const [corridor, setCorridor] = useState(releaseConfig?.corridorAssignment || "ATL-1");
  const [targetState, setTargetState] = useState(releaseConfig?.transmissionState || TRANSMISSION_STATES.TRANSMISSION_PENDING);
  const [scheduleAt, setScheduleAt] = useState("");

  const platforms = useMemo(
    () => Object.entries(releaseConfig?.platformNodes || {}),
    [releaseConfig?.platformNodes]
  );

  if (!releaseConfig) return null;

  function handleApplyState() {
    onUpdate?.({
      type: "state_transition",
      operator,
      toState: targetState,
      corridor,
      scheduledAt: scheduleAt || null,
    });
  }

  function handleArchive() {
    onUpdate?.({
      type: "archive",
      operator,
      corridor,
      scheduledAt: scheduleAt || null,
    });
  }

  function handlePlatformUpdate(platform, state) {
    onUpdate?.({
      type: "platform_update",
      operator,
      platform,
      state,
      corridor,
      scheduledAt: scheduleAt || null,
    });
  }

  return (
    <section className={`release-ops-panel ${className}`} aria-label="Release operator controls">
      <div className="release-ops-panel__header">
        <span className="stamp">Operator ingestion surface</span>
        <span className="diegetic-label">Institutional release activation controls</span>
      </div>

      <div className="release-ops-panel__grid">
        <label className="release-ops-panel__field">
          <span>Operator</span>
          <input
            value={operator}
            onChange={(e) => setOperator(e.target.value)}
            type="text"
            placeholder="operator.web"
          />
        </label>

        <label className="release-ops-panel__field">
          <span>Corridor</span>
          <select value={corridor} onChange={(e) => setCorridor(e.target.value)}>
            <option value="ATL-1">ATL-1</option>
            <option value="ATL-2">ATL-2</option>
            <option value="ATL-3">ATL-3</option>
            <option value="SHR-1">SHR-1</option>
            <option value="BAY-1">BAY-1</option>
            <option value="CTL-1">CTL-1</option>
          </select>
        </label>

        <label className="release-ops-panel__field">
          <span>Transmission state</span>
          <select value={targetState} onChange={(e) => setTargetState(e.target.value)}>
            {Object.values(TRANSMISSION_STATES).map((state) => (
              <option key={state} value={state}>{state}</option>
            ))}
          </select>
        </label>

        <label className="release-ops-panel__field">
          <span>Schedule activation</span>
          <input
            value={scheduleAt}
            onChange={(e) => setScheduleAt(e.target.value)}
            type="datetime-local"
          />
        </label>
      </div>

      <div className="release-ops-panel__actions">
        <button type="button" onClick={handleApplyState}>Apply State</button>
        <button type="button" onClick={handleArchive}>Archive Release</button>
      </div>

      <div className="release-ops-panel__platforms">
        <span className="diegetic-label">Platform endpoint controls</span>
        <div className="release-ops-panel__platform-list">
          {platforms.map(([platform, payload]) => (
            <div key={platform} className="release-ops-panel__platform-row">
              <span className="release-ops-panel__platform-name">{platform.replaceAll("_", " ")}</span>
              <span className="release-ops-panel__platform-state">{payload.state}</span>
              <div className="release-ops-panel__platform-actions">
                <button type="button" onClick={() => handlePlatformUpdate(platform, PLATFORM_NODE_STATES.LIVE)}>Live</button>
                <button type="button" onClick={() => handlePlatformUpdate(platform, PLATFORM_NODE_STATES.PENDING)}>Pending</button>
                <button type="button" onClick={() => handlePlatformUpdate(platform, PLATFORM_NODE_STATES.DEGRADED)}>Degraded</button>
                <button type="button" onClick={() => handlePlatformUpdate(platform, PLATFORM_NODE_STATES.UNAVAILABLE)}>Unavailable</button>
                <button type="button" onClick={() => handlePlatformUpdate(platform, PLATFORM_NODE_STATES.DISABLED)}>Disabled</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
