from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import SearchLog
from app.services.acrcloud import recognize_audio

router = APIRouter()


@router.post("/recognize")
async def recognize(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    """
    Reçoit un fichier audio (multipart), l'envoie à ACRCloud,
    sauvegarde le résultat en base de données et le retourne au client.
    """
    # Validation basique de la taille (max 10 MB)
    audio_bytes = await file.read()
    if len(audio_bytes) > 10 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Fichier trop volumineux (max 10 MB).")

    if len(audio_bytes) == 0:
        raise HTTPException(status_code=400, detail="Fichier audio vide.")

    result = await recognize_audio(audio_bytes, file.filename or "upload.mp3")

    # Persistance en base
    log = SearchLog(
        audio_duration_sec=result.get("duration"),
        result_title=result.get("title"),
        result_artist=result.get("artist"),
        result_type=result.get("type"),
        confidence_score=result.get("confidence"),
        platform_link=result.get("platform_link"),
        raw_status=result.get("status"),
    )
    db.add(log)
    db.commit()
    db.refresh(log)

    return {
        "id": log.id,
        "status": result.get("status"),
        "title": result.get("title"),
        "artist": result.get("artist"),
        "type": result.get("type"),
        "confidence": result.get("confidence"),
        "platform_link": result.get("platform_link"),
        "duration": result.get("duration"),
        "created_at": log.created_at,
    }
