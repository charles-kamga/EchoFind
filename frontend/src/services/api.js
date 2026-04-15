/**
 * api.js — Communication avec le backend Echo Find (FastAPI)
 */

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

/**
 * Envoie un fichier audio au backend pour reconnaissance.
 * @param {Blob|File} audioBlob - Le fichier audio à identifier
 * @param {string} filename - Nom du fichier
 * @returns {Promise<Object>} Résultat de la reconnaissance
 */
export async function recognize(audioBlob, filename = "recording.webm") {
  const formData = new FormData();
  formData.append("file", audioBlob, filename);

  const response = await fetch(`${API_URL}/api/v1/recognize`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.detail || `Erreur serveur: ${response.status}`);
  }

  return response.json();
}

/**
 * Récupère l'historique des dernières reconnaissances.
 * @param {number} limit - Nombre d'entrées à retourner
 * @returns {Promise<Array>} Liste des reconnaissances
 */
export async function getHistory(limit = 20) {
  const response = await fetch(`${API_URL}/api/v1/history?limit=${limit}`);
  if (!response.ok) throw new Error("Impossible de charger l'historique.");
  return response.json();
}
