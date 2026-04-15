import os
import time
import hmac
import hashlib
import base64
import httpx
from dotenv import load_dotenv

load_dotenv()

ACRCLOUD_HOST = os.getenv("ACRCLOUD_HOST", "")
ACRCLOUD_ACCESS_KEY = os.getenv("ACRCLOUD_ACCESS_KEY", "")
ACRCLOUD_ACCESS_SECRET = os.getenv("ACRCLOUD_ACCESS_SECRET", "")


def _build_signature(timestamp: str) -> str:
    """Génère la signature HMAC-SHA1 requise par l'API ACRCloud."""
    string_to_sign = f"POST\n/v1/identify\n{ACRCLOUD_ACCESS_KEY}\naudio\n1\n{timestamp}"
    hmac_obj = hmac.new(
        ACRCLOUD_ACCESS_SECRET.encode("utf-8"),
        string_to_sign.encode("utf-8"),
        hashlib.sha1,
    )
    return base64.b64encode(hmac_obj.digest()).decode("utf-8")


async def recognize_audio(audio_bytes: bytes, filename: str) -> dict:
    """
    Envoie l'audio à l'API ACRCloud et retourne le résultat parsé.
    Retourne un dict avec les clés : title, artist, type, confidence, platform_link, status, duration.
    """
    timestamp = str(int(time.time()))
    signature = _build_signature(timestamp)

    url = f"https://{ACRCLOUD_HOST}/v1/identify"

    data = {
        "access_key": ACRCLOUD_ACCESS_KEY,
        "sample_bytes": str(len(audio_bytes)),
        "timestamp": timestamp,
        "signature": signature,
        "data_type": "audio",
        "signature_version": "1",
    }

    files = {"sample": (filename, audio_bytes, "audio/mpeg")}

    async with httpx.AsyncClient(timeout=30.0) as client:
        response = await client.post(url, data=data, files=files)
        response.raise_for_status()
        result = response.json()

    return _parse_response(result)


def _parse_response(result: dict) -> dict:
    """Transforme la réponse brute d'ACRCloud en un format simplifié."""
    status = result.get("status", {})
    status_msg = status.get("msg", "Unknown")

    if status.get("code") != 0:
        return {
            "status": status_msg,
            "title": None,
            "artist": None,
            "type": None,
            "confidence": None,
            "platform_link": None,
            "duration": None,
        }

    metadata = result.get("metadata", {})

    # Musique
    music_list = metadata.get("music", [])
    if music_list:
        track = music_list[0]
        artists = track.get("artists", [])
        artist_name = artists[0].get("name") if artists else None

        # Lien plateforme (YouTube, Spotify, Deezer…)
        external_metadata = track.get("external_metadata", {})
        platform_link = None
        if "youtube" in external_metadata:
            vid_id = external_metadata["youtube"].get("vid")
            if vid_id:
                platform_link = f"https://www.youtube.com/watch?v={vid_id}"
        elif "spotify" in external_metadata:
            track_id = external_metadata["spotify"].get("track", {}).get("id")
            if track_id:
                platform_link = f"https://open.spotify.com/track/{track_id}"

        return {
            "status": "Success",
            "title": track.get("title"),
            "artist": artist_name,
            "type": "music",
            "confidence": track.get("score"),
            "platform_link": platform_link,
            "duration": track.get("duration_ms", 0) / 1000,
        }

    # Vidéo / autre contenu
    video_list = metadata.get("custom_files", []) or metadata.get("videos", [])
    if video_list:
        item = video_list[0]
        return {
            "status": "Success",
            "title": item.get("title"),
            "artist": None,
            "type": "video",
            "confidence": item.get("score"),
            "platform_link": None,
            "duration": None,
        }

    return {
        "status": "No result",
        "title": None,
        "artist": None,
        "type": None,
        "confidence": None,
        "platform_link": None,
        "duration": None,
    }
