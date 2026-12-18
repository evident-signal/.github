/**
 * SignalMetadataRow — Procedural metadata display for expanded terminals.
 *
 * Renders key-value pairs in institutional telemetry format.
 * Each row feels like reading a recovered transmission record.
 */
export function SignalMetadataRow({ label, value, accent = false, className = "" }) {
  if (!value && value !== 0) return null;

  return (
    <div className={`signal-metadata-row ${accent ? "signal-metadata-row--accent" : ""} ${className}`}>
      <dt className="signal-metadata-row__label">{label}</dt>
      <dd className="signal-metadata-row__value">{value}</dd>
    </div>
  );
}

/**
 * SignalMetadataGrid — Container for metadata rows in a grid layout.
 */
export function SignalMetadataGrid({ children, className = "" }) {
  return (
    <dl className={`signal-metadata-grid ${className}`}>
      {children}
    </dl>
  );
}