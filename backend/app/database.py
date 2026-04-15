import os
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from dotenv import load_dotenv

load_dotenv()

# Fallback sur SQLite pour le dev local si Postgres n'est pas dispo
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./echo_find.db")

# Ajustement pour SQLite (check_same_thread=False est requis pour FastAPI/SQLite)
connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}

engine = create_engine(DATABASE_URL, connect_args=connect_args)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    """Fournit une session de base de données pour chaque requête."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
