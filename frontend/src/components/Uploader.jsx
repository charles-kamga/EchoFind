import { useRef, useState } from "react";

/**
 * Uploader — Zone de drag-and-drop pour uploader un fichier audio/vidéo (max 10MB).
 */
export default function Uploader({ onFileSelected, loading }) {
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState(null);
  const [fileName, setFileName] = useState(null);

  const MAX_SIZE = 10 * 1024 * 1024; // 10 MB
  const ACCEPTED = ["audio/", "video/"];

  const handleFile = (file) => {
    setError(null);
    if (!file) return;

    const isAccepted = ACCEPTED.some((t) => file.type.startsWith(t));
    if (!isAccepted) {
      setError("Format non supporté. Utilisez un fichier audio ou vidéo.");
      return;
    }
    if (file.size > MAX_SIZE) {
      setError("Fichier trop volumineux (max 10 MB).");
      return;
    }
    setFileName(file.name);
    onFileSelected(file, file.name);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    handleFile(file);
  };

  return (
    <div
      className={`uploader ${dragOver ? "drag-over" : ""}`}
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={onDrop}
      onClick={() => !loading && inputRef.current?.click()}
      role="button"
      aria-label="Zone d'upload de fichier audio"
    >
      <input
        ref={inputRef}
        type="file"
        accept="audio/*,video/*"
        style={{ display: "none" }}
        onChange={(e) => handleFile(e.target.files[0])}
        disabled={loading}
      />

      <div className="uploader-icon">🎵</div>

      {fileName ? (
        <p className="uploader-filename">📁 {fileName}</p>
      ) : (
        <>
          <p className="uploader-label">Glissez un fichier ici</p>
          <p className="uploader-sublabel">ou cliquez pour parcourir</p>
          <p className="uploader-hint">Audio / Vidéo — max 10 MB</p>
        </>
      )}

      {error && <p className="error-text">{error}</p>}
    </div>
  );
}
