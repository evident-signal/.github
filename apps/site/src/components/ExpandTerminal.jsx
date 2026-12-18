import { useState, useCallback, useRef, useEffect } from "react";
import { TransmissionStateBadge } from "./TransmissionStateBadge";
import { PlatformNodeGrid } from "./PlatformNode";
import { ReleasePreview } from "./ReleasePreview";
import { SignalMetadataRow, SignalMetadataGrid } from "./SignalMetadataRow";

/**
 * ExpandTerminal — Expanded terminal state for a TransmissionCard.
 * Editorial metadata presentation, no fake signal noise.
 */
export function ExpandTerminal({
  release,
  config,
  className = "",
}) {
  const contentRef = useRef(null);

  const normalizedGenre = [release.genre, release.subgenre].filter(Boolean).join(" / ");

  return (
    <div className={`expand-terminal ${className}`} ref={contentRef}>
      {/* Environmental preview */}
      <div className="expand-terminal__preview">
        <ReleasePreview
          previewType={config.previewType}
          previewAsset={config.previewAsset}
          title={release.title}
        />
      </div>

      {/* Release metadata */}
      <div className="expand-terminal__section">
        <span className="stamp">Release dossier</span>
        <h4 className="expand-terminal__title">{release.title}</h4>

        <SignalMetadataGrid>
          <SignalMetadataRow label="Primary artist" value={release.artist} />
          <SignalMetadataRow label="Label" value={release.label} />
          <SignalMetadataRow label="Catalog" value={release.catalog_number} accent />
          <SignalMetadataRow label="Genre profile" value={normalizedGenre} />
          <SignalMetadataRow label="Chronology position" value={config.chronologyPosition} accent />
          <SignalMetadataRow label="Classification" value={config.classification} />
        </SignalMetadataGrid>
      </div>

      {/* Platform distribution nodes */}
      <div className="expand-terminal__section">
        <span className="stamp">Distribution routing</span>
        <PlatformNodeGrid platformNodes={config.platformNodes} />
      </div>

      {/* Production notes */}
      {config.productionNotes && config.productionNotes.length > 0 && (
        <div className="expand-terminal__section">
          <span className="stamp">Production notes</span>
          <ul className="expand-terminal__notes">
            {config.productionNotes.map((note, i) => (
              <li key={i}>{note}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Transmission logs */}
      {config.transmissionLogs && config.transmissionLogs.length > 0 && (
        <div className="expand-terminal__section">
          <span className="stamp">Transmission log</span>
          <div className="expand-terminal__logs">
            {config.transmissionLogs.map((log, i) => (
              <div key={i} className="expand-terminal__log-entry">
                <span className="expand-terminal__log-event">{log.event}</span>
                <span className="expand-terminal__log-source">{log.source}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Terminal footer */}
      <div className="expand-terminal__footer">
        <TransmissionStateBadge state={config.transmissionState} compact />
      </div>
    </div>
  );
}