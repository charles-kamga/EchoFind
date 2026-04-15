from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import SearchLog

router = APIRouter()


@router.get("/history")
def get_history(limit: int = 20, db: Session = Depends(get_db)):
    """Retourne les dernières reconnaissances effectuées."""
    logs = (
        db.query(SearchLog)
        .order_by(SearchLog.created_at.desc())
        .limit(limit)
        .all()
    )
    return [
        {
            "id": log.id,
            "created_at": log.created_at,
            "title": log.result_title,
            "artist": log.result_artist,
            "type": log.result_type,
            "confidence": log.confidence_score,
            "platform_link": log.platform_link,
            "status": log.raw_status,
        }
        for log in logs
    ]
