/**
 * ResultCard — Affiche le résultat d'une reconnaissance audio.
 * Gère les états : loading, no result, success.
 */
export default function ResultCard({ result, loading, error }) {
  if (loading) {
    return (
      <div className="result-card result-loading">
        <div className="spinner" />
        <p>Identification en cours…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="result-card result-error">
        <span className="result-icon">⚠️</span>
        <p>{error}</p>
      </div>
    );
  }

  if (!result) return null;

  const isSuccess = result.status === "Success";
  const confidence = result.confidence ? Math.round(result.confidence) : null;

  return (
    <div className={`result-card ${isSuccess ? "result-success" : "result-notfound"}`}>
      {isSuccess ? (
        <>
          <div className="result-header">
            <span className="result-icon">🎵</span>
            <div>
              <h2 className="result-title">{result.title || "—"}</h2>
              <p className="result-artist">{result.artist || "Artiste inconnu"}</p>
            </div>
          </div>

          <div className="result-meta">
            {result.type && (
              <span className="badge badge-type">{result.type}</span>
            )}
            {confidence !== null && (
              <span className="badge badge-confidence">
                {confidence}% confiance
              </span>
            )}
            {result.duration && (
              <span className="badge badge-duration">
                {Math.round(result.duration)}s
              </span>
            )}
          </div>

          {result.platform_link && (
            <a
              href={result.platform_link}
              target="_blank"
              rel="noopener noreferrer"
              className="platform-link"
            >
              Écouter ↗
            </a>
          )}
        </>
      ) : (
        <div className="result-notfound-inner">
          <span className="result-icon">🔍</span>
          <p>Aucun résultat trouvé.</p>
          <p className="result-sublabel">Essayez un extrait de 10 à 15 secondes.</p>
        </div>
      )}
    </div>
  );
}
