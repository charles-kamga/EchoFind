import { useEffect, useState } from "react";
import { getHistory } from "../services/api";

/**
 * History — Affiche les dernières reconnaissances effectuées.
 */
export default function History({ refreshTrigger }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    getHistory(20)
      .then(setLogs)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [open, refreshTrigger]);

  const formatDate = (iso) => {
    if (!iso) return "";
    return new Date(iso).toLocaleString("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="history-section">
      <button
        className="history-toggle"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <span>🕑 Historique</span>
        <span className="chevron">{open ? "▲" : "▼"}</span>
      </button>

      {open && (
        <div className="history-panel">
          {loading ? (
            <div className="history-loading">
              <div className="spinner small" />
            </div>
          ) : logs.length === 0 ? (
            <p className="history-empty">Aucune recherche effectuée.</p>
          ) : (
            <ul className="history-list">
              {logs.map((log) => (
                <li key={log.id} className="history-item">
                  <div className="history-item-main">
                    <span className="history-title">
                      {log.title || "Inconnu"}
                    </span>
                    {log.artist && (
                      <span className="history-artist"> — {log.artist}</span>
                    )}
                  </div>
                  <div className="history-item-meta">
                    {log.status === "Success" && log.confidence && (
                      <span className="badge badge-confidence">
                        {Math.round(log.confidence)}%
                      </span>
                    )}
                    {log.status !== "Success" && (
                      <span className="badge badge-notfound">Non trouvé</span>
                    )}
                    <span className="history-date">{formatDate(log.created_at)}</span>
                    {log.platform_link && (
                      <a
                        href={log.platform_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="history-link"
                      >
                        ↗
                      </a>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
