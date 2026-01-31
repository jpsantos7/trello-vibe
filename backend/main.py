"""
FastAPI application for recruitment Kanban board.
"""
from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

import database as db
from models import (
    BoardData,
    Phase,
    PhaseCreate,
    PhaseUpdate,
    PhaseReorderRequest,
    Candidate,
    CandidateCreate,
    CandidateUpdate,
)
from auth_models import UserCreate, UserLogin, Token, UserResponse, TokenData
from auth import (
    verify_password,
    get_password_hash,
    create_access_token,
    get_current_user,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialize database on startup."""
    db.init_db()
    yield


app = FastAPI(
    title="Recruitment Kanban API",
    description="REST API for managing recruitment candidates across phases",
    version="1.0.0",
    lifespan=lifespan,
)

# Configure CORS for frontend development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],  # Vite default port
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Board endpoint
@app.get("/board", response_model=BoardData)
async def get_board(current_user: TokenData = Depends(get_current_user)):
    """Get the complete board state with all phases and candidates."""
    phases_rows = db.get_all_phases()
    candidates_rows = db.get_all_candidates()

    phases = [
        Phase(
            id=row["id"],
            name=row["name"],
            order=row["order"],
            is_initial=bool(row["is_initial"]),
            color=row["color"]
        )
        for row in phases_rows
    ]

    candidates = [
        Candidate(
            id=row["id"],
            name=row["name"],
            description=row["description"],
            phase_id=row["phase_id"],
            order=row["order"]
        )
        for row in candidates_rows
    ]

    return BoardData(phases=phases, candidates=candidates)


# Phase endpoints
@app.post("/phases", response_model=Phase, status_code=201)
async def create_phase(phase: PhaseCreate, current_user: TokenData = Depends(get_current_user)):
    """Create a new phase."""
    try:
        phase_id = db.create_phase(phase.name, phase.order, phase.is_initial, phase.color)
        phase_row = db.get_phase_by_id(phase_id)

        return Phase(
            id=phase_row["id"],
            name=phase_row["name"],
            order=phase_row["order"],
            is_initial=bool(phase_row["is_initial"]),
            color=phase_row["color"]
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.patch("/phases/reorder", status_code=204)
async def reorder_phases(request: PhaseReorderRequest, current_user: TokenData = Depends(get_current_user)):
    """Bulk update phase orders."""
    try:
        phase_orders = [(item.id, item.order) for item in request.phases]
        db.reorder_phases(phase_orders)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.patch("/phases/{phase_id}", response_model=Phase)
async def update_phase(phase_id: str, phase_update: PhaseUpdate, current_user: TokenData = Depends(get_current_user)):
    """Update a phase's properties."""
    phase_row = db.get_phase_by_id(phase_id)
    if not phase_row:
        raise HTTPException(status_code=404, detail="Phase not found")

    try:
        db.update_phase(
            phase_id,
            name=phase_update.name,
            order=phase_update.order,
            is_initial=phase_update.is_initial,
            color=phase_update.color
        )

        updated_row = db.get_phase_by_id(phase_id)
        return Phase(
            id=updated_row["id"],
            name=updated_row["name"],
            order=updated_row["order"],
            is_initial=bool(updated_row["is_initial"]),
            color=updated_row["color"]
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.delete("/phases/{phase_id}", status_code=204)
async def delete_phase(phase_id: str, current_user: TokenData = Depends(get_current_user)):
    """Delete a phase and move its candidates to the initial phase."""
    phase_row = db.get_phase_by_id(phase_id)
    if not phase_row:
        raise HTTPException(status_code=404, detail="Phase not found")

    # Don't allow deleting the initial phase
    if phase_row["is_initial"]:
        raise HTTPException(
            status_code=400,
            detail="Cannot delete the initial phase"
        )

    try:
        db.delete_phase(phase_id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# Candidate endpoints
@app.post("/candidates", response_model=Candidate, status_code=201)
async def create_candidate(candidate: CandidateCreate, current_user: TokenData = Depends(get_current_user)):
    """Create a new candidate."""
    # Verify phase exists
    phase = db.get_phase_by_id(candidate.phase_id)
    if not phase:
        raise HTTPException(status_code=404, detail="Phase not found")

    try:
        candidate_id = db.create_candidate(
            candidate.name,
            candidate.description,
            candidate.phase_id
        )
        candidate_row = db.get_candidate_by_id(candidate_id)

        return Candidate(
            id=candidate_row["id"],
            name=candidate_row["name"],
            description=candidate_row["description"],
            phase_id=candidate_row["phase_id"],
            order=candidate_row["order"]
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.patch("/candidates/{candidate_id}", response_model=Candidate)
async def update_candidate(candidate_id: str, candidate_update: CandidateUpdate, current_user: TokenData = Depends(get_current_user)):
    """Update a candidate's properties."""
    candidate_row = db.get_candidate_by_id(candidate_id)
    if not candidate_row:
        raise HTTPException(status_code=404, detail="Candidate not found")

    # If updating phase_id, verify it exists
    if candidate_update.phase_id:
        phase = db.get_phase_by_id(candidate_update.phase_id)
        if not phase:
            raise HTTPException(status_code=404, detail="Phase not found")

    try:
        db.update_candidate(
            candidate_id,
            name=candidate_update.name,
            description=candidate_update.description,
            phase_id=candidate_update.phase_id,
            order=candidate_update.order
        )

        updated_row = db.get_candidate_by_id(candidate_id)
        return Candidate(
            id=updated_row["id"],
            name=updated_row["name"],
            description=updated_row["description"],
            phase_id=updated_row["phase_id"],
            order=updated_row["order"]
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.delete("/candidates/{candidate_id}", status_code=204)
async def delete_candidate(candidate_id: str, current_user: TokenData = Depends(get_current_user)):
    """Delete a candidate."""
    candidate_row = db.get_candidate_by_id(candidate_id)
    if not candidate_row:
        raise HTTPException(status_code=404, detail="Candidate not found")

    try:
        db.delete_candidate(candidate_id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# Authentication endpoints
@app.post("/auth/register", response_model=Token, status_code=201)
async def register(user: UserCreate):
    """Register a new user account."""
    # Check if username already exists
    existing_user = db.get_user_by_username(user.username)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already exists"
        )

    # Check if email already exists
    existing_email = db.get_user_by_email(user.email)
    if existing_email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already exists"
        )

    # Create user
    try:
        password_hash = get_password_hash(user.password)
        user_id = db.create_user(user.username, user.email, password_hash)

        # Create access token
        access_token = create_access_token(data={"sub": user.username})
        return Token(access_token=access_token)
    except ValueError as e:
        # Handle password hashing errors (e.g., password too long for bcrypt)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password does not meet requirements"
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create user"
        )


@app.post("/auth/login", response_model=Token)
async def login(credentials: UserLogin):
    """Authenticate user and return JWT token."""
    # Get user by username
    user = db.get_user_by_username(credentials.username)

    if not user or not verify_password(credentials.password, user["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Create access token
    access_token = create_access_token(data={"sub": user["username"]})
    return Token(access_token=access_token)


@app.get("/auth/me", response_model=UserResponse)
async def get_current_user_info(token_data: TokenData = Depends(get_current_user)):
    """Get current authenticated user information."""
    user = db.get_user_by_username(token_data.username)

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    return UserResponse(
        id=user["id"],
        username=user["username"],
        email=user["email"],
        created_at=user["created_at"]
    )


# Health check
@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "ok"}
