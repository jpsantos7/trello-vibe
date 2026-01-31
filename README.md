# Recruitment Kanban Board

Full-stack recruitment management application with a Trello-style interface.

**Candidates are cards. Phases are columns. Drag, manage, and hire.**

## 🎯 Features

- ✅ **Kanban Board** — Drag-and-drop candidates between phases
- ✅ **Phase Management** — Add, rename, reorder, delete phases
- ✅ **Candidate CRUD** — Create, edit, delete candidates
- ✅ **Search** — Filter candidates by name or description
- ✅ **Accessibility** — WCAG AA compliant, keyboard navigation, screen reader support
- ✅ **Progressive Enhancement** — Works without JS (content readable)
- ✅ **Responsive** — Desktop and mobile friendly

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────┐
│  Frontend (React + TypeScript + CUBE CSS)      │
│  - Board view with drag-and-drop (@dnd-kit)    │
│  - Admin panel for phase management            │
│  - Accessible modals and forms                  │
└──────────────────┬──────────────────────────────┘
                   │ REST API
┌──────────────────▼──────────────────────────────┐
│  Backend (Python + FastAPI)                     │
│  - CRUD endpoints for phases & candidates       │
│  - Business logic (phase deletion → move)       │
└──────────────────┬──────────────────────────────┘
                   │
┌──────────────────▼──────────────────────────────┐
│  Database (SQLite)                              │
│  - phases table                                 │
│  - candidates table                             │
└─────────────────────────────────────────────────┘
```

## 🚀 Quick Start

### Prerequisites

- **Python 3.11+**
- **Node.js 18+**
- **npm 9+**

### 1. Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

Backend runs at: **http://localhost:8000**
API docs: **http://localhost:8000/docs**

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: **http://localhost:5173**

### 3. Open the App

Navigate to **http://localhost:5173** in your browser.

## 📁 Project Structure

```
vibe-coding-backend/
├── backend/
│   ├── main.py              # FastAPI app + routes
│   ├── models.py            # Pydantic schemas
│   ├── database.py          # SQLite CRUD operations
│   ├── requirements.txt
│   └── README.md
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── styles/          # CUBE CSS
│   │   ├── api/             # API client
│   │   ├── types/           # TypeScript types
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   ├── vite.config.ts
│   └── README.md
└── README.md (this file)
```

## 🎨 Design Principles

### CUBE CSS Methodology

- **C**omposition — Layout primitives (`.stack`, `.cluster`)
- **U**tilities — Single-purpose (`.u-mt-md`, `.u-text-bold`)
- **B**locks — Component styles (`.card`, `.modal`)
- **E**xceptions — Context overrides (`[data-active]`)

### Accessibility (a11y)

- ✅ Semantic HTML (`<main>`, `<section>`, `<article>`)
- ✅ ARIA labels and live regions
- ✅ Keyboard navigation (Tab, Enter, Escape)
- ✅ Focus management and visible focus rings
- ✅ Screen reader announcements
- ✅ Color contrast WCAG AA (4.5:1)
- ✅ `prefers-reduced-motion` support

### Progressive Enhancement

1. **HTML Layer** — Semantic content, readable without CSS/JS
2. **CSS Layer** — Visual polish with CUBE CSS
3. **JS Layer** — Drag-and-drop, modals, API interactions

## 📋 API Endpoints

### Board

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/board` | Get all phases + candidates |

### Phases

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/phases` | Create new phase |
| PATCH | `/phases/{id}` | Update phase |
| DELETE | `/phases/{id}` | Delete phase (moves candidates to initial) |
| PATCH | `/phases/reorder` | Bulk reorder phases |

### Candidates

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/candidates` | Create candidate |
| PATCH | `/candidates/{id}` | Update candidate |
| DELETE | `/candidates/{id}` | Delete candidate |

## 🧪 Testing

### Manual Testing

**Backend:**
```bash
# Test API
curl http://localhost:8000/board

# Interactive testing
open http://localhost:8000/docs
```

**Frontend:**
1. Create a candidate → verify it appears in the column
2. Drag candidate between phases → verify API updates
3. Edit candidate → verify changes persist
4. Delete candidate → verify removal
5. Go to Admin → add/edit/delete phases
6. Test keyboard navigation (Tab, Enter, Escape)
7. Test with screen reader (NVDA/JAWS)
8. Test on mobile (responsive)

## 🎯 Vercel Agent Skills

This project follows best practices from:

- **[react-best-practices](https://github.com/vercel-labs/agent-skills)** — 40+ perf rules
- **[web-design-guidelines](https://github.com/vercel-labs/agent-skills)** — 100+ UI/a11y rules
- **[composition-patterns](https://github.com/vercel-labs/agent-skills)** — Component architecture

Install skills:
```bash
npx skills add vercel-labs/agent-skills
```

## 🚢 Deployment

### Backend (FastAPI)

**Option 1: Render / Railway**
```bash
# Procfile or railway.toml
web: uvicorn main:app --host 0.0.0.0 --port $PORT
```

**Option 2: Docker**
```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### Frontend (React)

**Option 1: Vercel**
```bash
cd frontend
npm run build
vercel --prod
```

**Option 2: Netlify**
```bash
cd frontend
npm run build
netlify deploy --prod --dir=dist
```

Update frontend `vite.config.ts` with production API URL:
```typescript
export default defineConfig({
  server: {
    proxy: {
      '/api': {
        target: 'https://your-backend-api.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
});
```

## 🛠️ Tech Stack

### Frontend
- React 18
- TypeScript
- Vite
- @dnd-kit (drag-and-drop)
- React Router
- CUBE CSS

### Backend
- Python 3.11+
- FastAPI
- Pydantic
- SQLite
- Uvicorn

## 📝 Default Phases

1. Applied (Initial)
2. Contacted / Waiting for exercise
3. Responded
4. Schedule first interview
5. Interview 1
6. Cultural Interview
7. Experimental Day
8. Hired
9. Failed

## 🔒 Security Notes

- **No authentication** (currently open admin panel)
- **CORS enabled** for development
- For production: add JWT auth, rate limiting, input sanitization

## 🤝 Contributing

1. Fork the repo
2. Create a feature branch
3. Make changes following:
   - CUBE CSS for styles
   - TypeScript strict mode
   - Accessibility guidelines
   - Agent skills best practices
4. Test thoroughly
5. Submit PR

## 📄 License

MIT

---

**Built with ❤️ following Vercel Agent Skills best practices**
