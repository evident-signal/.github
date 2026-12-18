import { useSignalEnvironment } from "./SignalEnvironment";

/**
 * TelemetryHeader — Collapsed card header showing release metadata.
 * Simplified for editorial clarity: title, label, catalog number.
 */
export function TelemetryHeader({
  title,
  classification,
  statusLine,
  transmissionState,
  signalIntegrity,
  isExpanded,
  onToggle,
  className = "",
}) {
  const { sessionId } = useSignalEnvironment();

  return (
    <button
      className={`telemetry-header ${isExpanded ? "telemetry-header--expanded" : ""} ${className}`}
      onClick={onToggle}
      aria-expanded={isExpanded}
      aria-controls="transmission-terminal"
      type="button"
    >
      <div className="telemetry-header__main">
        <h3 className="telemetry-header__title">{title}</h3>
        <span className="telemetry-header__status">{statusLine}</span>
      </div>

      <div className="telemetry-header__footer">
        <span className={`telemetry-header__expand ${isExpanded ? "telemetry-header__expand--active" : ""}`} aria-hidden="true">
          <span className="telemetry-header__expand-icon">▾</span>
        </span>
      </div>
    </button>
  );
}