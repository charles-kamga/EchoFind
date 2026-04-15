# Echo Find 🎵

Reconnaissance audio en temps réel — identifie n'importe quelle musique en quelques secondes.

**Stack :** Python 3.11 / FastAPI · React 18 / Vite · PostgreSQL 15 · ACRCloud API

---

## Démarrage rapide

### 1. Variables d'environnement

```bash
cp .env.example .env
# Renseignez vos clés ACRCloud dans .env
```

### 2. Avec Docker Compose (recommandé)

```bash
docker-compose up --build
# Frontend : http://localhost:5173
# API docs : http://localhost:8000/docs
```

### 3. Sans Docker (développement)

**Backend :**
```bash
cd backend
pip install -r requirements.txt
# .env à la racine du projet doit être renseigné
uvicorn app.main:app --reload --port 8000
```

**Frontend :**
```bash
cd frontend
npm install
npm run dev
# http://localhost:5173
```

---

## API

| Méthode | Route | Description |
|---------|-------|-------------|
| POST | `/api/v1/recognize` | Reconnaissance audio (multipart `file`) |
| GET  | `/api/v1/history`   | Dernières 20 reconnaissances |
| GET  | `/docs`             | Documentation interactive Swagger |

---

## Structure du projet

```
SoundMatch/
├── backend/
│   ├── app/
│   │   ├── main.py           # FastAPI entry point
│   │   ├── database.py       # SQLAlchemy
│   │   ├── models.py         # Modèle SearchLog
│   │   ├── routers/
│   │   │   ├── recognize.py  # POST /recognize
│   │   │   └── history.py    # GET /history
│   │   └── services/
│   │       └── acrcloud.py   # ACRCloud API
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/       # Recorder, Uploader, ResultCard, History
│   │   ├── services/api.js
│   │   ├── App.jsx
│   │   └── App.css
│   ├── Dockerfile
│   └── nginx.conf
├── docker-compose.yml
└── .env.example
```

---

## Roadmap

- **v1.1** — Espace utilisateur + interface admin
- **v2.0** — Base de fingerprints locale (musique camerounaise)
- **v3.0** — Applications mobiles natives
# EchoFind
