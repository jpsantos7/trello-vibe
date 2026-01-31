"""
Pydantic models for the recruitment Kanban API.
"""
from pydantic import BaseModel, Field
from typing import Optional


class PhaseBase(BaseModel):
    """Base phase model for create/update operations."""
    name: str = Field(..., min_length=1, max_length=100)
    order: int = Field(..., ge=0)
    is_initial: bool = False
    color: str = Field(default="default", pattern="^(default|success|failed|info)$")


class PhaseCreate(PhaseBase):
    """Model for creating a new phase."""
    pass


class PhaseUpdate(BaseModel):
    """Model for updating a phase (all fields optional)."""
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    order: Optional[int] = Field(None, ge=0)
    is_initial: Optional[bool] = None
    color: Optional[str] = Field(None, pattern="^(default|success|failed|info)$")


class Phase(PhaseBase):
    """Complete phase model with ID."""
    id: str

    class Config:
        from_attributes = True


class CandidateBase(BaseModel):
    """Base candidate model for create/update operations."""
    name: str = Field(..., min_length=1, max_length=200)
    description: str = Field(default="", max_length=5000)
    phase_id: str
    order: int = Field(..., ge=0)


class CandidateCreate(BaseModel):
    """Model for creating a new candidate."""
    name: str = Field(..., min_length=1, max_length=200)
    description: str = Field(default="", max_length=5000)
    phase_id: str


class CandidateUpdate(BaseModel):
    """Model for updating a candidate (all fields optional)."""
    name: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = Field(None, max_length=5000)
    phase_id: Optional[str] = None
    order: Optional[int] = Field(None, ge=0)


class Candidate(CandidateBase):
    """Complete candidate model with ID."""
    id: str

    class Config:
        from_attributes = True


class BoardData(BaseModel):
    """Complete board state with phases and candidates."""
    phases: list[Phase]
    candidates: list[Candidate]


class PhaseReorderItem(BaseModel):
    """Model for bulk phase reordering."""
    id: str
    order: int = Field(..., ge=0)


class PhaseReorderRequest(BaseModel):
    """Request body for phase reordering."""
    phases: list[PhaseReorderItem]
