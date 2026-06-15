# RewardQA - Q&A Platform with Reward Points

## Points System
- **+5 pts** — for posting an answer
- **+5 pts bonus** — when your answer reaches 5 upvotes (awarded once)
- **-1 pt** — per downvote received
- **Points lost** — when you delete your own answer

## Transfer Rules
- Users can transfer points to other users
- **Minimum 10+ points required** to transfer
- Search user by username, enter amount, click transfer

## Setup

### Backend
```
cd rewardqa
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### Frontend
```
cd rewardqa/frontend
npm install
npm run dev
```

Or just run `start.bat` to launch both.

## URLs
- Frontend: http://localhost:5173
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

## Tech Stack
- Backend: FastAPI + MongoDB (Motor) + bcrypt JWT
- Frontend: React + Vite + React Router + Axios
