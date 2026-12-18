import { useState, useCallback, useRef, useEffect } from "react";
import { TransmissionStateBadge } from "./TransmissionStateBadge";
import { TelemetryHeader } from "./TelemetryHeader";
import { ExpandTerminal } from "./ExpandTerminal";
import { getReleaseTransmissionConfig } from "../lib/releaseConfig";

/**
 * TransmissionCard — Expandable transmission node for release distribution.
 *
 * DEFAULT STATE: Compressed operational preview.
 * EXPANDED STATE: Full atmospheric release terminal.
 *
 * The interaction should feel like opening a recovered transmission record.
 * NOT like clicking a UI accordion.
 *
 * Architecture:
 *   - State-driven via releaseConfig data layer
 *   - Modular sub-components for each section
 *   - Smooth height interpolation with opacity staging
 *   - Staggered metadata reveal
 *   - Waveform continuity during transition
 *   - Subtle luminance shift
 *   - Environmental depth increase
 *   - Procedural terminal activation feel
 */
export function TransmissionCard({
  release,
  configOverride = null,
  className = "",
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const contentRef = useRef(null);
  const cardRef = useRef(null);

  const config = configOverride || getReleaseTransmissionConfig(release.release_id);

  const handleToggle = useCallback(() => {
    setIsExpanded((prev) => !prev);
  }, []);

  // Handle keyboard navigation
  const handleKeyDown = useCallback((e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setIsExpanded((prev) => !prev);
    }
  }, []);

  // Scroll into view when expanding on mobile
  useEffect(() => {
    if (isExpanded && cardRef.current) {
      const timer = setTimeout(() => {
        cardRef.current.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
        });
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [isExpanded]);

  return (
    <article
      ref={cardRef}
      className={`transmission-card ${isExpanded ? "transmission-card--expanded" : "transmission-card--collapsed"} ${className}`}
      role="region"
      aria-label={`Transmission card: ${release.title}`}
    >
      {/* Collapsed header state */}
      <TelemetryHeader
        title={release.title}
        classification={config.classification}
        statusLine={config.statusLine}
        transmissionState={config.transmissionState}
        signalIntegrity={config.signalIntegrity}
        isExpanded={isExpanded}
        onToggle={handleToggle}
      />

      {/* Expandable terminal content */}
      <div
        id="transmission-terminal"
        className={`transmission-card__terminal ${isExpanded ? "transmission-card__terminal--open" : ""}`}
        role="region"
        aria-hidden={!isExpanded}
      >
        <div ref={contentRef} className="transmission-card__terminal-inner">
          {isExpanded && (
            <ExpandTerminal
              release={release}
              config={config}
            />
          )}
        </div>
      </div>

      {/* Collapsed footer — state badge */}
      {!isExpanded && (
        <div className="transmission-card__collapsed-footer">
          <TransmissionStateBadge state={config.transmissionState} compact />
          <span className="transmission-card__hint">Expand to view distribution terminal</span>
        </div>
      )}
    </article>
  );
}

/**
 * TransmissionCardGrid — Container for multiple transmission cards.
 */
export function TransmissionCardGrid({ releases = [], className = "" }) {
  if (!releases || releases.length === 0) return null;

  return (
    <div className={`transmission-card-grid ${className}`} role="list" aria-label="Release transmission cards">
      {releases.map((release) => (
        <TransmissionCard key={release.release_id} release={release} />
      ))}
    </div>
  );
}