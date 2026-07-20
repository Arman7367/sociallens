# SocialLens — Multi-Platform Social Media Analytics

A unified analytics dashboard with AI-powered insights for Instagram and YouTube, built with Next.js 14 + FastAPI + Gemini AI.

## Project Structure

```
sociallens/
├── frontend/        # Next.js 14 + TypeScript + Tailwind
├── backend/         # FastAPI (Python) + MongoDB
└── docker-compose.yml
```

## Quick Start

### 1. Prerequisites
- Node.js 18+
- Python 3.11+
- MongoDB (local or Atlas free tier)
- Gemini API key (free at aistudio.google.com)
- Instagram Graph API credentials (Meta Developer Console)
- YouTube Data API v3 key (Google Cloud Console)

### 2. Backend setup
```bash
cd backend
python -m venv venv
source venv/bin/activate       # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env           # fill in your keys
uvicorn app.main:app --reload --port 8000
```

### 3. Frontend setup
```bash
cd frontend
npm install
cp .env.example .env.local     # fill in your keys
npm run dev
```

Open http://localhost:3000

### 4. Docker (optional)
```bash
docker-compose up --build
```

## API Docs
FastAPI auto-generates docs at http://localhost:8000/docs

## Key Features
- Instagram & YouTube analytics in one dashboard
- AI chat panel powered by Gemini (ask questions about your data)
- Follower growth & engagement charts
- Cross-platform KPI comparison
- Exportable reports

## Environment Variables
See `backend/.env.example` and `frontend/.env.example` for all required keys.
