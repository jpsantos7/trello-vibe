"""
Tests for Pydantic models validation.
"""
import pytest
from pydantic import ValidationError
from models import (
    PhaseCreate,
    PhaseUpdate,
    Phase,
    CandidateCreate,
    CandidateUpdate,
    Candidate,
    PhaseReorderRequest,
    PhaseReorderItem,
)


class TestPhaseModels:
    """Test phase model validation."""

    def test_phase_create_valid(self):
        """Test creating a valid phase."""
        phase = PhaseCreate(name="Applied", order=0, is_initial=True)
        assert phase.name == "Applied"
        assert phase.order == 0
        assert phase.is_initial is True

    def test_phase_create_defaults(self):
        """Test phase creation with default values."""
        phase = PhaseCreate(name="Interview", order=1)
        assert phase.is_initial is False

    def test_phase_create_invalid_name_empty(self):
        """Test phase creation fails with empty name."""
        with pytest.raises(ValidationError) as exc_info:
            PhaseCreate(name="", order=0)
        assert "name" in str(exc_info.value)

    def test_phase_create_invalid_name_too_long(self):
        """Test phase creation fails with name too long."""
        with pytest.raises(ValidationError) as exc_info:
            PhaseCreate(name="x" * 101, order=0)
        assert "name" in str(exc_info.value)

    def test_phase_create_invalid_order_negative(self):
        """Test phase creation fails with negative order."""
        with pytest.raises(ValidationError) as exc_info:
            PhaseCreate(name="Applied", order=-1)
        assert "order" in str(exc_info.value)

    def test_phase_update_partial(self):
        """Test phase update with partial fields."""
        update = PhaseUpdate(name="New Name")
        assert update.name == "New Name"
        assert update.order is None
        assert update.is_initial is None

    def test_phase_update_all_fields(self):
        """Test phase update with all fields."""
        update = PhaseUpdate(name="Updated", order=5, is_initial=True)
        assert update.name == "Updated"
        assert update.order == 5
        assert update.is_initial is True

    def test_phase_model_with_id(self):
        """Test complete phase model with ID."""
        phase = Phase(id="test-id", name="Applied", order=0, is_initial=True)
        assert phase.id == "test-id"
        assert phase.name == "Applied"


class TestCandidateModels:
    """Test candidate model validation."""

    def test_candidate_create_valid(self):
        """Test creating a valid candidate."""
        candidate = CandidateCreate(
            name="John Doe",
            description="Python developer with 5 years experience",
            phase_id="phase-1"
        )
        assert candidate.name == "John Doe"
        assert candidate.description == "Python developer with 5 years experience"
        assert candidate.phase_id == "phase-1"

    def test_candidate_create_defaults(self):
        """Test candidate creation with default description."""
        candidate = CandidateCreate(name="Jane Smith", phase_id="phase-1")
        assert candidate.description == ""

    def test_candidate_create_invalid_name_empty(self):
        """Test candidate creation fails with empty name."""
        with pytest.raises(ValidationError) as exc_info:
            CandidateCreate(name="", phase_id="phase-1")
        assert "name" in str(exc_info.value)

    def test_candidate_create_invalid_name_too_long(self):
        """Test candidate creation fails with name too long."""
        with pytest.raises(ValidationError) as exc_info:
            CandidateCreate(name="x" * 201, phase_id="phase-1")
        assert "name" in str(exc_info.value)

    def test_candidate_create_invalid_description_too_long(self):
        """Test candidate creation fails with description too long."""
        with pytest.raises(ValidationError) as exc_info:
            CandidateCreate(
                name="John Doe",
                description="x" * 5001,
                phase_id="phase-1"
            )
        assert "description" in str(exc_info.value)

    def test_candidate_update_partial(self):
        """Test candidate update with partial fields."""
        update = CandidateUpdate(name="New Name")
        assert update.name == "New Name"
        assert update.description is None
        assert update.phase_id is None
        assert update.order is None

    def test_candidate_update_all_fields(self):
        """Test candidate update with all fields."""
        update = CandidateUpdate(
            name="Updated Name",
            description="Updated description",
            phase_id="phase-2",
            order=3
        )
        assert update.name == "Updated Name"
        assert update.description == "Updated description"
        assert update.phase_id == "phase-2"
        assert update.order == 3

    def test_candidate_update_invalid_order_negative(self):
        """Test candidate update fails with negative order."""
        with pytest.raises(ValidationError) as exc_info:
            CandidateUpdate(order=-1)
        assert "order" in str(exc_info.value)

    def test_candidate_model_with_id(self):
        """Test complete candidate model with ID."""
        candidate = Candidate(
            id="test-id",
            name="John Doe",
            description="Developer",
            phase_id="phase-1",
            order=0
        )
        assert candidate.id == "test-id"
        assert candidate.name == "John Doe"


class TestPhaseReorderModels:
    """Test phase reordering models."""

    def test_phase_reorder_item_valid(self):
        """Test creating a valid phase reorder item."""
        item = PhaseReorderItem(id="phase-1", order=0)
        assert item.id == "phase-1"
        assert item.order == 0

    def test_phase_reorder_item_invalid_order_negative(self):
        """Test phase reorder item fails with negative order."""
        with pytest.raises(ValidationError) as exc_info:
            PhaseReorderItem(id="phase-1", order=-1)
        assert "order" in str(exc_info.value)

    def test_phase_reorder_request_valid(self):
        """Test creating a valid phase reorder request."""
        request = PhaseReorderRequest(
            phases=[
                PhaseReorderItem(id="phase-1", order=0),
                PhaseReorderItem(id="phase-2", order=1),
                PhaseReorderItem(id="phase-3", order=2),
            ]
        )
        assert len(request.phases) == 3
        assert request.phases[0].id == "phase-1"
        assert request.phases[1].order == 1

    def test_phase_reorder_request_empty(self):
        """Test phase reorder request with empty list."""
        request = PhaseReorderRequest(phases=[])
        assert len(request.phases) == 0
