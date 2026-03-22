# Inbox Agent

An intelligent email management agent that automatically processes your Gmail inbox — drafting replies, summarizing important emails, and filtering out noise.

## What it does

- **Smart drafts** — Detects emails that need a reply and writes a draft automatically. You review and hit send.
- **Auto summaries** — Summarizes important emails and saves them to a Google Doc and your dashboard.
- **Noise filtering** — Marks promotions, newsletters, and automated emails as read automatically.
- **Continuous monitoring** — Runs every 5 minutes in the background without any manual trigger.

## Tech stack

- **Frontend** — React + Vite
- **Backend** — FastAPI (Python)
- **AI** — LangGraph (ReAct agent), Groq (Llama 3.1)
- **Database** — MongoDB Atlas
- **Integrations** — Gmail API, Google Docs API
- **Auth** — Google OAuth 2.0 with PKCE
- **Deployment** — Render

## Getting started

### Prerequisites

- Python 3.10+
- Node.js 18+
- MongoDB Atlas account
- Google Cloud Console project with Gmail API and Google Docs API enabled
- Groq API key

### Backend setup

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

Create a `.env` file in `backend/` with:

```
MONGODB_URI=your_mongodb_connection_string
GROQ_API_KEY=your_groq_api_key
FRONTEND_URL=http://localhost:5173
BACKEND_URL=http://localhost:8000
```

Add your `credentials_web.json` from Google Cloud Console to the `backend/` folder.

```bash
uvicorn main:app --reload
```

### Frontend setup

```bash
cd frontend
npm install
```

Create a `.env.development` file in `frontend/` with:

```
VITE_API_URL=http://localhost:8000
```

```bash
npm run dev
```

Visit `http://localhost:5173` and connect your Gmail account.

## Project structure

```
inbox_agent/
├── backend/
│   ├── agent.py        # LangGraph agent — classification, drafting, summarization
│   ├── auth.py         # Google OAuth 2.0 flow
│   ├── cloud.py        # Gmail and Google Docs API functions
│   ├── database.py     # MongoDB connection and collections
│   ├── main.py         # FastAPI app entry point
│   ├── routes.py       # API routes for the dashboard
│   └── worker.py       # Background worker — processes emails per user
└── frontend/
    └── src/
        ├── App.jsx
        └── pages/
            ├── Landing.jsx
            └── Dashboard.jsx
```

## Deployment

Backend and frontend are deployed separately on Render. See environment variables section for production configuration.

## License

MIT
