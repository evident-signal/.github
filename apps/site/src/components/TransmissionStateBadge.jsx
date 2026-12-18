import { TRANSMISSION_STATE_CONFIG } from "../lib/releaseConfig";

/**
 * TransmissionStateBadge — Institutional release-state indicator.
 *
 * Renders a compact, high-contrast state badge that communicates
 * the current transmission state of a release. Uses signal routing
 * terminology, NOT social media status labels.
 *
 * States pulse at different speeds to convey operational urgency:
 *   PENDING  — slow, measured pulse
 *   ROUTING  — moderate, active pulse
 *   LIVE     — steady, confirmed pulse
 *   LOCKED   — very slow, dormant pulse
 */
export function TransmissionStateBadge({
  state,
  className = "",
  compact = false,
}) {
  const config = TRANSMISSION_STATE_CONFIG[state];
  if (!config) return null;

  const label = compact ? config.shortLabel : config.label;

  return (
    <span
      className={`transmission-state-badge ${compact ? "transmission-state-badge--compact" : ""} ${className}`}
      style={{
        "--badge-color": config.color,
        "--badge-glow": config.glowColor,
        "--pulse-speed": config.pulseSpeed,
      }}
      title={config.description}
      aria-label={`Transmission state: ${config.description}`}
    >
      <span className="transmission-state-badge__dot" aria-hidden="true" />
      <span className="transmission-state-badge__label">{label}</span>
    </span>
  );
}