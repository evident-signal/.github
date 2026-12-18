function normalizedValue(value) {
  if (!value) return "Unavailable";
  return value;
}

export default function TrackDossierGrid({ tracks, releaseSubtitle }) {
  return (
    <div className="track-grid" role="list" aria-label="Track dossier entries">
      {tracks.map((track) => (
        <article key={track.track_number} className="track-card noise-layer" role="listitem">
          <div className="track-topline">
            <span>File {String(track.track_number).padStart(2, "0")}</span>
            <span>Preview {track.preview_start}</span>
          </div>
          <h3>{track.title}</h3>
          <p>{releaseSubtitle(track)}</p>

          <dl className="track-meta">
            <div>
              <dt>Producer</dt>
              <dd>{normalizedValue(track.producer)}</dd>
            </div>
            <div>
              <dt>Primary artist</dt>
              <dd>{normalizedValue(track.primary_artist)}</dd>
            </div>
            <div>
              <dt>Explicit</dt>
              <dd>{track.explicit_content ? "Yes" : "No"}</dd>
            </div>
            <div>
              <dt>ISRC</dt>
              <dd>{normalizedValue(track.isrc)}</dd>
            </div>
          </dl>
          {track.stream_url && (
            <a
              href={track.stream_url}
              target="_blank"
              rel="noopener noreferrer"
              className="track-stream-cta"
            >
              Stream transmission →
            </a>
          )}
        </article>
      ))}
    </div>
  );
}
