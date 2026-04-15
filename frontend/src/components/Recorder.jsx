import { useState, useRef, useEffect } from "react";

/**
 * Recorder — Enregistrement audio via le microphone du navigateur.
 * Durée max : 15 secondes. Retourne un Blob audio via onRecorded.
 */
export default function Recorder({ onRecorded, loading }) {
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);

  const MAX_SECONDS = 15;

  useEffect(() => {
    return () => clearInterval(timerRef.current);
  }, []);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        onRecorded(blob, "recording.webm");
        stream.getTracks().forEach((t) => t.stop());
      };

      mediaRecorder.start();
      setRecording(true);
      setSeconds(0);

      timerRef.current = setInterval(() => {
        setSeconds((s) => {
          if (s + 1 >= MAX_SECONDS) {
            stopRecording();
            return s + 1;
          }
          return s + 1;
        });
      }, 1000);
    } catch {
      setPermissionDenied(true);
    }
  };

  const stopRecording = () => {
    clearInterval(timerRef.current);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    setRecording(false);
  };

  const progress = Math.min((seconds / MAX_SECONDS) * 100, 100);

  return (
    <div className="recorder">
      {permissionDenied && (
        <p className="error-text">
          ⚠️ Accès au microphone refusé. Veuillez l'activer dans les paramètres.
        </p>
      )}

      <button
        className={`record-btn ${recording ? "recording" : ""}`}
        onClick={recording ? stopRecording : startRecording}
        disabled={loading}
        aria-label={recording ? "Arrêter l'enregistrement" : "Démarrer l'enregistrement"}
      >
        <span className="record-icon">{recording ? "■" : "🎙️"}</span>
        <span>{recording ? "Arrêter" : "Enregistrer"}</span>
      </button>

      {recording && (
        <div className="timer-bar-wrap">
          <div className="timer-label">{seconds}s / {MAX_SECONDS}s</div>
          <div className="timer-bar">
            <div
              className="timer-fill"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="pulse-ring" />
        </div>
      )}
    </div>
  );
}
