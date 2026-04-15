from sqlalchemy import Column, Integer, String, Float, DateTime
from sqlalchemy.sql import func
from app.database import Base


class SearchLog(Base):
    """Enregistre chaque résultat de reconnaissance audio."""
    __tablename__ = "search_logs"

    id = Column(Integer, primary_key=True, index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    audio_duration_sec = Column(Float, nullable=True)
    result_title = Column(String, nullable=True)
    result_artist = Column(String, nullable=True)
    result_type = Column(String, nullable=True)      # "music", "video", etc.
    confidence_score = Column(Float, nullable=True)
    platform_link = Column(String, nullable=True)
    raw_status = Column(String, nullable=True)       # statut retourné par ACRCloud
