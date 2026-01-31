# Recruitment Kanban Backend

FastAPI REST API for managing recruitment candidates across phases.

## Tech Stack

- **Python 3.11+**
- **FastAPI** — Modern async web framework
- **SQLite** — File-based database (`recruitment.db`)
- **Pydantic** — Data validation and serialization
- **Uvicorn** — ASGI server

## Architecture Decisions

### Why SQLite?
- Simple, file-based, zero-config
- Perfect for small-to-medium recruitment teams
- Easy to backup (single file)
- Can migrate to PostgreSQL later if needed

### Why FastAPI?
- Fast, modern Python framework
- Automatic OpenAPI/Swagger docs
- Built-in data validation (Pydantic)
- Async support for scalability

### Data Models

```python
Phase:
  - id: str (UUID)
  - name: str
  - order: int (for column ordering)
  - is_initial: bool (where candidates go when phase deleted)

Candidate:
  - id: str (UUID)
  - name: str
  - description: str (multiline: CV, notes, etc.)
  - phase_id: str (foreign key)
  - order: int (for manual reordering within phase)
```

### Key Business Logic

1. **Phase deletion**: Candidates automatically move to the initial phase (marked with `is_initial=True`)
2. **Candidate ordering**: Each candidate has an `order` field within its phase for manual drag-and-drop sorting
3. **Default phases**: 9 phases initialized on first run (Applied → Hired/Failed)

## Setup

### 1. Install Dependencies

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 2. Run the Server

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Server runs at: **http://localhost:8000**

### 3. View API Docs

- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## API Endpoints

### Board

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/board` | Get all phases + candidates |

**Response:**
```json
{
  "phases": [
    {
      "id": "uuid",
      "name": "Applied",
      "order": 0,
      "is_initial": true
    }
  ],
  "candidates": [
    {
      "id": "uuid",
      "name": "Ana Silva",
      "description": "Full-stack developer...",
      "phase_id": "uuid",
      "order": 0
    }
  ]
}
```

### Phases

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/phases` | Create new phase |
| PATCH | `/phases/{id}` | Update phase (name, order, is_initial) |
| DELETE | `/phases/{id}` | Delete phase → moves candidates to initial |
| PATCH | `/phases/reorder` | Bulk reorder phases |

**POST /phases** (Create):
```json
{
  "name": "Technical Test",
  "order": 2,
  "is_initial": false
}
```

**PATCH /phases/reorder** (Bulk reorder):
```json
{
  "phases": [
    { "id": "uuid-1", "order": 0 },
    { "id": "uuid-2", "order": 1 }
  ]
}
```

### Candidates

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/candidates` | Create new candidate |
| PATCH | `/candidates/{id}` | Update candidate (name, description, phase_id, order) |
| DELETE | `/candidates/{id}` | Delete candidate |

**POST /candidates** (Create):
```json
{
  "name": "Elena Rodriguez",
  "description": "UX/UI Designer with product mindset. 8 years in B2B SaaS...",
  "phase_id": "uuid"
}
```

**PATCH /candidates/{id}** (Move to another phase):
```json
{
  "phase_id": "new-phase-uuid",
  "order": 0
}
```

## Database Schema

```sql
CREATE TABLE phases (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    "order" INTEGER NOT NULL,
    is_initial INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE candidates (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT DEFAULT '',
    phase_id TEXT NOT NULL,
    "order" INTEGER NOT NULL,
    FOREIGN KEY (phase_id) REFERENCES phases(id) ON DELETE CASCADE
);
```

## CORS Configuration

CORS is enabled for frontend dev server:
- `http://localhost:5173` (Vite default)
- `http://127.0.0.1:5173`

Update `main.py` for production:

```python
allow_origins=["https://your-frontend-domain.com"]
```

## Error Handling

All endpoints return standard HTTP status codes:

- **200 OK** — Success (GET, PATCH)
- **201 Created** — Resource created (POST)
- **204 No Content** — Success with no body (DELETE)
- **400 Bad Request** — Validation error
- **404 Not Found** — Resource doesn't exist
- **500 Internal Server Error** — Server error

Example error response:
```json
{
  "detail": "Phase not found"
}
```

## Testing

### Manual Testing (curl)

```bash
# Get board
curl http://localhost:8000/board

# Create candidate
curl -X POST http://localhost:8000/candidates \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","description":"Test description","phase_id":"<phase-id>"}'

# Update candidate (move to another phase)
curl -X PATCH http://localhost:8000/candidates/<candidate-id> \
  -H "Content-Type: application/json" \
  -d '{"phase_id":"<new-phase-id>","order":0}'
```

### Interactive Testing

Use Swagger UI: http://localhost:8000/docs

## Production Deployment

### Environment Variables

For production, use environment variables:

```python
import os
DATABASE_FILE = os.getenv("DATABASE_PATH", "recruitment.db")
```

### Gunicorn (Production Server)

```bash
pip install gunicorn
gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
```

### Database Backups

```bash
# Backup
cp recruitment.db recruitment_backup_$(date +%Y%m%d).db

# Restore
cp recruitment_backup_20260129.db recruitment.db
```

## Future Enhancements

- [ ] Authentication/authorization (JWT)
- [ ] Candidate attachments (CV files)
- [ ] Audit log (track phase changes)
- [ ] Email notifications
- [ ] PostgreSQL migration
- [ ] Full-text search on candidates
- [ ] Webhooks for integrations

## License

MIT
