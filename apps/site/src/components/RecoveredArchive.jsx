import { useSignalEnvironment } from "./SignalEnvironment";

/**
 * RecoveredArchive — Persistent archive fragments that surface over time.
 *
 * These are NOT random content generators. They are institutional memory
 * fragments that appear based on visit count and session duration.
 * The archive should feel vast but partially inaccessible.
 *
 * Fragments surface slowly — roughly 1 per 2-3 visits.
 * They are restrained, procedural, and documentary.
 * No decorative language. No lore. Just institutional residue.
 */

const ARCHIVE_FRAGMENTS = [
  {
    id: 0,
    classification: "ATMOSPHERIC/LOG",
    timestamp: "2024.11.03/02:17:44Z",
    content: "Corridor ATL-2 signal degradation observed. Duration: 47 minutes. Recovery: automatic. No operator intervention required.",
  },
  {
    id: 1,
    classification: "TRANSMISSION/RECEIPT",
    timestamp: "2025.01.19/19:33:12Z",
    content: "Inbound transmission acknowledged. Source: coastal relay. Integrity: 94.2%. Archive timestamp applied.",
  },
  {
    id: 2,
    classification: "ENVIRONMENTAL/NOTE",
    timestamp: "2025.04.07/06:48:01Z",
    content: "Atmospheric pressure variance recorded during quiet hours. No operational impact. Logged for pattern analysis.",
  },
  {
    id: 3,
    classification: "ARCHIVE/SYNC",
    timestamp: "2025.06.22/14:05:33Z",
    content: "Archive synchronization completed. 847 records verified. 3 records flagged for reconstruction review.",
  },
  {
    id: 4,
    classification: "SIGNAL/ANOMALY",
    timestamp: "2025.08.14/11:22:07Z",
    content: "Interference pattern detected. Source: undetermined. Duration: 12 minutes. Pattern does not match known corridor signatures.",
  },
  {
    id: 5,
    classification: "PROCEDURAL/OBSERVATION",
    timestamp: "2025.09.30/03:41:58Z",
    content: "Witness protocol maintained through corridor transition. Documentation continuous. No gaps in archival record.",
  },
  {
    id: 6,
    classification: "ENVIRONMENTAL/LOG",
    timestamp: "2025.11.15/20:09:44Z",
    content: "Night cycle operational parameters confirmed. Signal integrity maintained above threshold. Archive integrity: 96.7%.",
  },
  {
    id: 7,
    classification: "TRANSMISSION/FRAGMENT",
    timestamp: "2026.01.08/08:55:21Z",
    content: "Partial transmission recovered from buffer. Content: atmospheric documentation fragment. Reconstruction confidence: high.",
  },
  {
    id: 8,
    classification: "CORRIDOR/STATUS",
    timestamp: "2026.02.27/16:30:09Z",
    content: "Corridor SHR-1 reporting intermittent signal. Maintenance window scheduled. No archival impact projected.",
  },
  {
    id: 9,
    classification: "ARCHIVE/NOTE",
    timestamp: "2026.03.12/13:17:55Z",
    content: "Reconstruction of degraded segment completed. Original timestamp preserved. Chain of custody: verified.",
  },
  {
    id: 10,
    classification: "ATMOSPHERIC/RECOVERY",
    timestamp: "2026.04.28/22:44:18Z",
    content: "Signal recovery following interference event. All corridors operational. Archive synchronization in progress.",
  },
  {
    id: 11,
    classification: "PROCEDURAL/VERIFICATION",
    timestamp: "2026.05.31/01:02:33Z",
    content: "Environmental witness protocol verification. All documentation channels operational. No procedural deviations recorded.",
  },
];

/**
 * ArchiveFragment — A single surfaced archive fragment.
 * Rendered as a small, restrained procedural note.
 */
function ArchiveFragment({ fragment }) {
  return (
    <div className="archive-fragment" role="article" aria-label={`Archive fragment: ${fragment.classification}`}>
      <div className="archive-fragment__header">
        <span className="archive-fragment__classification">{fragment.classification}</span>
        <span className="archive-fragment__timestamp">{fragment.timestamp}</span>
      </div>
      <p className="archive-fragment__content">{fragment.content}</p>
    </div>
  );
}

/**
 * RecoveredArchive — Displays surfaced archive fragments.
 *
 * Only shows fragments that have "surfaced" based on visit count.
 * Maximum 3 visible at once — the archive feels vast but partially inaccessible.
 */
export function RecoveredArchive() {
  const { surfacedFragments } = useSignalEnvironment();

  // Show at most 3 fragments, most recent first
  const visibleFragments = surfacedFragments
    .slice(-3)
    .map((id) => ARCHIVE_FRAGMENTS[id])
    .filter(Boolean)
    .reverse();

  if (visibleFragments.length === 0) return null;

  return (
    <div className="recovered-archive" aria-label="Recovered archive fragments">
      <div className="recovered-archive__header">
        <span className="diegetic-label">Recovered archive fragments</span>
        <span className="diegetic-classification">ARCHIVE/PARTIAL/RECOVERED</span>
      </div>
      {visibleFragments.map((fragment) => (
        <ArchiveFragment key={fragment.id} fragment={fragment} />
      ))}
      {surfacedFragments.length > 3 && (
        <div className="recovered-archive__more">
          <span className="type-signal">{surfacedFragments.length - 3} additional fragments in archive buffer</span>
        </div>
      )}
    </div>
  );
}