import { useSignalEnvironment, useOperationalTime, useUptime } from "./SignalEnvironment";

/**
 * TelemetryBar — persistent institutional status bar.
 *
 * Performance note: This is the ONLY component that subscribes to
 * useOperationalTime and useUptime (1s updates). All other components
 * use useSignalEnvironment which only updates on telemetry changes (6-14s).
 */
export function TelemetryBar() {
  const {
    sessionId,
    corridor,
    recoveryState,
    formattedSignalStrength,
    telemetry,
    sequenceCount,
    cumulativeUptime,
    sessionMeta,
    formatUptime,
  } = useSignalEnvironment();

  // Separate subscriptions for 1s updates (only this component)
  const operationalTime = useOperationalTime();
  const uptime = useUptime();

  const formattedUptime = formatUptime(uptime);
  const formattedCumulativeUptime = formatUptime(cumulativeUptime);

  const stateClass = recoveryState === "NOMINAL"
    ? ""
    : recoveryState === "DEGRADED" || recoveryState === "RECOVERING"
      ? " telemetry-bar__value--degraded"
      : " telemetry-bar__value--unstable";

  const dotClass = recoveryState === "NOMINAL"
    ? "telemetry-bar__dot"
    : recoveryState === "DEGRADED" || recoveryState === "RECOVERING"
      ? "telemetry-bar__dot telemetry-bar__dot--degraded"
      : "telemetry-bar__dot telemetry-bar__dot--unstable";

  return (
    <div className="telemetry-bar" role="status" aria-label="Signal environment status">
      <div className="telemetry-bar__item">
        <span className={dotClass} />
        <span className="telemetry-bar__label">Session</span>
        <span className="telemetry-bar__value telemetry-bar__value--accent">{sessionId}</span>
      </div>

      <div className="telemetry-bar__separator" />

      <div className="telemetry-bar__item">
        <span className="telemetry-bar__label">Corridor</span>
        <span className="telemetry-bar__value">{corridor}</span>
      </div>

      <div className="telemetry-bar__separator" />

      <div className="telemetry-bar__item">
        <span className="telemetry-bar__label">Operational</span>
        <span className="telemetry-bar__value">{operationalTime}</span>
      </div>

      <div className="telemetry-bar__separator" />

      <div className="telemetry-bar__item">
        <span className="telemetry-bar__label">Uptime</span>
        <span className="telemetry-bar__value">{formattedUptime}</span>
        {sessionMeta.hasPriorVisit && (
          <span className="telemetry-bar__cumulative" title={`Cumulative: ${formattedCumulativeUptime}`}>
            Σ{formattedCumulativeUptime}
          </span>
        )}
      </div>

      <div className="telemetry-bar__separator" />

      <div className="telemetry-bar__item">
        <span className="telemetry-bar__label">Signal</span>
        <span className="telemetry-bar__value telemetry-bar__value--accent">{formattedSignalStrength}</span>
      </div>

      <div className="telemetry-bar__separator" />

      <div className="telemetry-bar__item">
        <span className="telemetry-bar__label">State</span>
        <span className={`telemetry-bar__value${stateClass}`}>{recoveryState}</span>
      </div>

      <div className="telemetry-bar__separator" />

      <div className="telemetry-bar__item">
        <span className="telemetry-bar__label">Seq</span>
        <span className="telemetry-bar__value">{String(sequenceCount).padStart(4, "0")}</span>
      </div>

      <div className="telemetry-bar__separator" />

      <div className="telemetry-bar__item">
        <span className="telemetry-bar__label">Archive</span>
        <span className="telemetry-bar__value telemetry-bar__value--stamp">{telemetry.archiveIntegrity}%</span>
      </div>

      {sessionMeta.hasPriorVisit && (
        <>
          <div className="telemetry-bar__separator" />
          <div className="telemetry-bar__item">
            <span className="telemetry-bar__label">Visits</span>
            <span className="telemetry-bar__value">{sessionMeta.visitCount}</span>
          </div>
        </>
      )}
    </div>
  );
}