from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine
from app import models
from app.routers import recognize, history

# Crée les tables automatiquement au démarrage si elles n'existent pas
models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Echo Find API",
    description="API de reconnaissance audio propulsée par ACRCloud",
    version="1.0.0",
)

# Autorise les requêtes cross-origin depuis le frontend (React/Vite)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(recognize.router, prefix="/api/v1", tags=["recognition"])
app.include_router(history.router, prefix="/api/v1", tags=["history"])


@app.get("/")
def root():
    return {"message": "Echo Find API is running 🎵"}
