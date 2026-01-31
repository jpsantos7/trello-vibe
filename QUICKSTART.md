# 🚀 Quick Start Guide

Get the Recruitment Kanban Board running in 5 minutes.

## Step 1: Clone & Navigate

```bash
cd vibe-coding-backend
```

## Step 2: Start Backend (Terminal 1)

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

✅ Backend running at **http://localhost:8000**

## Step 3: Start Frontend (Terminal 2)

```bash
cd frontend
npm install
npm run dev
```

✅ Frontend running at **http://localhost:5173**

## Step 4: Open & Test

1. Open **http://localhost:5173** in your browser
2. You'll see 9 default phases with no candidates
3. Click **"Add Candidate"** in any column
4. Fill in name and description, click **"Create Candidate"**
5. Drag the card between columns
6. Click **"Manage Phases"** to add/edit/delete phases

## ✅ Verify Installation

### Backend Health Check
```bash
curl http://localhost:8000/health
# Should return: {"status":"ok"}
```

### Frontend Build
```bash
cd frontend
npm run build
# Should create dist/ folder
```

## 🎨 What You'll See

```
┌────────────────────────────────────────────────────────────┐
│  Recruitment Board                          10 candidates  │
│  [Search...]                       [⚙️ Manage Phases]      │
├────────────────────────────────────────────────────────────┤
│                                                            │
│  Applied (2)    Contacted (1)    Responded (1)  ...       │
│  ┌──────────┐   ┌──────────┐     ┌──────────┐            │
│  │ ⋮⋮ 👤   │   │ ⋮⋮ 👤   │     │ ⋮⋮ 👤   │            │
│  │ Ana Silva│   │ Elena R. │     │ James C. │            │
│  │ Full-st..│   │ UX/UI...│     │ DevOps...│            │
│  └──────────┘   └──────────┘     └──────────┘            │
│  + Add         + Add            + Add                     │
└────────────────────────────────────────────────────────────┘
```

## 📚 Next Steps

- Read [Backend README](backend/README.md) for API docs
- Read [Frontend README](frontend/README.md) for component architecture
- Check [Main README](README.md) for full documentation

## 🐛 Troubleshooting

### Backend won't start
- Check Python version: `python --version` (need 3.11+)
- Try: `pip install --upgrade pip`
- Make sure port 8000 is free

### Frontend won't start
- Check Node version: `node --version` (need 18+)
- Clear cache: `rm -rf node_modules package-lock.json && npm install`
- Make sure port 5173 is free

### API not connecting
- Verify backend is running at http://localhost:8000
- Check Vite proxy config in `frontend/vite.config.ts`
- Open browser DevTools → Network tab for errors

### CORS errors
- Backend should auto-enable CORS for localhost:5173
- Check `main.py` CORS configuration

## 🎯 Sample Data

Want some test data? Open the backend terminal and run:

```bash
python
```

```python
from database import get_db, create_candidate, get_all_phases

with get_db() as conn:
    cursor = conn.cursor()
    cursor.execute("SELECT id FROM phases WHERE is_initial=1")
    phase_id = cursor.fetchone()[0]

# Create sample candidates
create_candidate("Ana Silva", "Full-stack developer with 5 years experience...", phase_id)
create_candidate("Marcus Johnson", "Senior backend engineer. Expertise in distributed systems...", phase_id)
create_candidate("Elena Rodriguez", "UX/UI Designer with product mindset...", phase_id)

print("Sample data created!")
```

Refresh the browser to see the candidates.

## 🏁 You're Ready!

Enjoy your recruitment Kanban board! 🎉
