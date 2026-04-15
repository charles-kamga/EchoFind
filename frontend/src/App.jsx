import { useState } from "react";
import Recorder from "./components/Recorder";
import Uploader from "./components/Uploader";
import ResultCard from "./components/ResultCard";
import History from "./components/History";
import { recognize } from "./services/api";
import "./App.css";

export default function App() {
  const [mode, setMode] = useState("recorder"); // "recorder" | "uploader"
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [historyTrigger, setHistoryTrigger] = useState(0);

  const handleAudio = async (blob, filename) => {
    setResult(null);
    setError(null);
    setLoading(true);
    try {
      const data = await recognize(blob, filename);
      setResult(data);
      setHistoryTrigger((n) => n + 1);
    } catch (err) {
      setError(err.message || "Erreur lors de la reconnaissance.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      {/* ── Header ── */}
      <header className="app-header">
        <div className="logo">
          <span className="logo-icon">〜</span>
          <span className="logo-text">Echo<span className="logo-accent">Find</span></span>
        </div>
        <p className="app-tagline">Identifiez n'importe quelle musique en quelques secondes</p>
      </header>

      {/* ── Main card ── */}
      <main className="app-main">
        <div className="glass-card">
          {/* Mode tabs */}
          <div className="mode-tabs" role="tablist">
            <button
              role="tab"
              aria-selected={mode === "recorder"}
              className={`tab-btn ${mode === "recorder" ? "active" : ""}`}
              onClick={() => { setMode("recorder"); setResult(null); setError(null); }}
              id="tab-recorder"
            >
              🎙️ Microphone
            </button>
            <button
              role="tab"
              aria-selected={mode === "uploader"}
              className={`tab-btn ${mode === "uploader" ? "active" : ""}`}
              onClick={() => { setMode("uploader"); setResult(null); setError(null); }}
              id="tab-uploader"
            >
              📁 Fichier
            </button>
          </div>

          {/* Input area */}
          <div className="input-area">
            {mode === "recorder" ? (
              <Recorder onRecorded={handleAudio} loading={loading} />
            ) : (
              <>
                <Uploader onFileSelected={handleAudio} loading={loading} />
                {!loading && (
                  <p className="upload-hint">
                    Sélectionnez un fichier puis cliquez sur Identifier
                  </p>
                )}
                {mode === "uploader" && !loading && (
                  <button
                    className="identify-btn"
                    disabled={loading}
                    style={{ display: "none" }}
                    id="identify-btn"
                  >
                    Identifier
                  </button>
                )}
              </>
            )}
          </div>

          {/* Result */}
          <ResultCard result={result} loading={loading} error={error} />
        </div>

        {/* History */}
        <History refreshTrigger={historyTrigger} />
      </main>

      {/* ── Footer ── */}
      <footer className="app-footer">
        <p>Echo Find &copy; {new Date().getFullYear()} — Propulsé par ACRCloud</p>
      </footer>
    </div>
  );
}
