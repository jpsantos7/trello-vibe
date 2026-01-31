"""
Tests for database CRUD operations.
"""
import pytest
import sqlite3
from unittest.mock import patch
import database as db


class TestPhaseOperations:
    """Test phase CRUD operations."""

    def test_get_all_phases(self, test_db, sample_phases):
        """Test retrieving all phases ordered correctly."""
        with patch('database.get_db') as mock_get_db:
            mock_get_db.return_value.__enter__ = lambda self: test_db
            mock_get_db.return_value.__exit__ = lambda self, *args: None

            phases = db.get_all_phases()

            assert len(phases) == 3
            assert phases[0]["name"] == "Applied"
            assert phases[1]["name"] == "Interview"
            assert phases[2]["name"] == "Hired"
            assert phases[0]["order"] == 0
            assert phases[1]["order"] == 1

    def test_get_phase_by_id(self, test_db, sample_phases):
        """Test retrieving a phase by ID."""
        with patch('database.get_db') as mock_get_db:
            mock_get_db.return_value.__enter__ = lambda self: test_db
            mock_get_db.return_value.__exit__ = lambda self, *args: None

            phase = db.get_phase_by_id("phase-1")

            assert phase is not None
            assert phase["id"] == "phase-1"
            assert phase["name"] == "Applied"
            assert phase["is_initial"] == 1

    def test_get_phase_by_id_not_found(self, test_db):
        """Test retrieving a non-existent phase."""
        with patch('database.get_db') as mock_get_db:
            mock_get_db.return_value.__enter__ = lambda self: test_db
            mock_get_db.return_value.__exit__ = lambda self, *args: None

            phase = db.get_phase_by_id("nonexistent")

            assert phase is None

    def test_get_initial_phase(self, test_db, sample_phases):
        """Test retrieving the initial phase."""
        with patch('database.get_db') as mock_get_db:
            mock_get_db.return_value.__enter__ = lambda self: test_db
            mock_get_db.return_value.__exit__ = lambda self, *args: None

            phase = db.get_initial_phase()

            assert phase is not None
            assert phase["name"] == "Applied"
            assert phase["is_initial"] == 1

    def test_create_phase(self, test_db):
        """Test creating a new phase."""
        with patch('database.get_db') as mock_get_db:
            mock_get_db.return_value.__enter__ = lambda self: test_db
            mock_get_db.return_value.__exit__ = lambda self, *args: None

            phase_id = db.create_phase("New Phase", 10, False)

            assert phase_id is not None

            # Verify it was created
            created_phase = db.get_phase_by_id(phase_id)
            assert created_phase["name"] == "New Phase"
            assert created_phase["order"] == 10
            assert created_phase["is_initial"] == 0

    def test_update_phase_name(self, test_db, sample_phases):
        """Test updating a phase name."""
        with patch('database.get_db') as mock_get_db:
            mock_get_db.return_value.__enter__ = lambda self: test_db
            mock_get_db.return_value.__exit__ = lambda self, *args: None

            result = db.update_phase("phase-2", name="Updated Interview")

            assert result is True

            # Verify update
            phase = db.get_phase_by_id("phase-2")
            assert phase["name"] == "Updated Interview"
            assert phase["order"] == 1  # Unchanged

    def test_update_phase_order(self, test_db, sample_phases):
        """Test updating a phase order."""
        with patch('database.get_db') as mock_get_db:
            mock_get_db.return_value.__enter__ = lambda self: test_db
            mock_get_db.return_value.__exit__ = lambda self, *args: None

            result = db.update_phase("phase-2", order=5)

            assert result is True

            # Verify update
            phase = db.get_phase_by_id("phase-2")
            assert phase["order"] == 5
            assert phase["name"] == "Interview"  # Unchanged

    def test_update_phase_all_fields(self, test_db, sample_phases):
        """Test updating all phase fields."""
        with patch('database.get_db') as mock_get_db:
            mock_get_db.return_value.__enter__ = lambda self: test_db
            mock_get_db.return_value.__exit__ = lambda self, *args: None

            result = db.update_phase("phase-3", name="Onboarded", order=10, is_initial=False)

            assert result is True

            # Verify update
            phase = db.get_phase_by_id("phase-3")
            assert phase["name"] == "Onboarded"
            assert phase["order"] == 10
            assert phase["is_initial"] == 0

    def test_delete_phase_moves_candidates(self, test_db, sample_phases, sample_candidates):
        """Test deleting a phase moves its candidates to initial phase."""
        with patch('database.get_db') as mock_get_db:
            mock_get_db.return_value.__enter__ = lambda self: test_db
            mock_get_db.return_value.__exit__ = lambda self, *args: None

            # Delete phase-2 which has candidate-3
            result = db.delete_phase("phase-2")

            assert result is True

            # Verify phase is deleted
            phase = db.get_phase_by_id("phase-2")
            assert phase is None

            # Verify candidate moved to initial phase
            candidate = db.get_candidate_by_id("candidate-3")
            assert candidate["phase_id"] == "phase-1"  # Moved to initial phase

    def test_reorder_phases(self, test_db, sample_phases):
        """Test bulk reordering of phases."""
        with patch('database.get_db') as mock_get_db:
            mock_get_db.return_value.__enter__ = lambda self: test_db
            mock_get_db.return_value.__exit__ = lambda self, *args: None

            # Reverse the order
            phase_orders = [
                ("phase-3", 0),
                ("phase-2", 1),
                ("phase-1", 2),
            ]

            db.reorder_phases(phase_orders)

            # Verify reordering
            phases = db.get_all_phases()
            assert phases[0]["id"] == "phase-3"
            assert phases[1]["id"] == "phase-2"
            assert phases[2]["id"] == "phase-1"


class TestCandidateOperations:
    """Test candidate CRUD operations."""

    def test_get_all_candidates(self, test_db, sample_candidates):
        """Test retrieving all candidates."""
        with patch('database.get_db') as mock_get_db:
            mock_get_db.return_value.__enter__ = lambda self: test_db
            mock_get_db.return_value.__exit__ = lambda self, *args: None

            candidates = db.get_all_candidates()

            assert len(candidates) == 3
            assert candidates[0]["name"] == "Alice Smith"
            assert candidates[1]["name"] == "Bob Jones"
            assert candidates[2]["name"] == "Charlie Brown"

    def test_get_candidate_by_id(self, test_db, sample_candidates):
        """Test retrieving a candidate by ID."""
        with patch('database.get_db') as mock_get_db:
            mock_get_db.return_value.__enter__ = lambda self: test_db
            mock_get_db.return_value.__exit__ = lambda self, *args: None

            candidate = db.get_candidate_by_id("candidate-1")

            assert candidate is not None
            assert candidate["name"] == "Alice Smith"
            assert candidate["phase_id"] == "phase-1"

    def test_get_candidate_by_id_not_found(self, test_db):
        """Test retrieving a non-existent candidate."""
        with patch('database.get_db') as mock_get_db:
            mock_get_db.return_value.__enter__ = lambda self: test_db
            mock_get_db.return_value.__exit__ = lambda self, *args: None

            candidate = db.get_candidate_by_id("nonexistent")

            assert candidate is None

    def test_create_candidate(self, test_db, sample_phases):
        """Test creating a new candidate."""
        with patch('database.get_db') as mock_get_db:
            mock_get_db.return_value.__enter__ = lambda self: test_db
            mock_get_db.return_value.__exit__ = lambda self, *args: None

            candidate_id = db.create_candidate(
                "New Candidate",
                "Software Engineer",
                "phase-1"
            )

            assert candidate_id is not None

            # Verify it was created
            candidate = db.get_candidate_by_id(candidate_id)
            assert candidate["name"] == "New Candidate"
            assert candidate["description"] == "Software Engineer"
            assert candidate["phase_id"] == "phase-1"
            assert candidate["order"] == 0  # First candidate in phase

    def test_create_candidate_auto_order(self, test_db, sample_candidates):
        """Test that new candidates get auto-incremented order."""
        with patch('database.get_db') as mock_get_db:
            mock_get_db.return_value.__enter__ = lambda self: test_db
            mock_get_db.return_value.__exit__ = lambda self, *args: None

            # Create candidate in phase-1 which already has 2 candidates (order 0 and 1)
            candidate_id = db.create_candidate(
                "Third Candidate",
                "Description",
                "phase-1"
            )

            candidate = db.get_candidate_by_id(candidate_id)
            assert candidate["order"] == 2  # Should be next after 0 and 1

    def test_update_candidate_name(self, test_db, sample_candidates):
        """Test updating a candidate name."""
        with patch('database.get_db') as mock_get_db:
            mock_get_db.return_value.__enter__ = lambda self: test_db
            mock_get_db.return_value.__exit__ = lambda self, *args: None

            result = db.update_candidate("candidate-1", name="Updated Name")

            assert result is True

            # Verify update
            candidate = db.get_candidate_by_id("candidate-1")
            assert candidate["name"] == "Updated Name"
            assert candidate["description"] == "Python developer"  # Unchanged

    def test_update_candidate_phase(self, test_db, sample_candidates):
        """Test moving a candidate to a different phase."""
        with patch('database.get_db') as mock_get_db:
            mock_get_db.return_value.__enter__ = lambda self: test_db
            mock_get_db.return_value.__exit__ = lambda self, *args: None

            result = db.update_candidate("candidate-1", phase_id="phase-3")

            assert result is True

            # Verify update
            candidate = db.get_candidate_by_id("candidate-1")
            assert candidate["phase_id"] == "phase-3"

    def test_update_candidate_all_fields(self, test_db, sample_candidates):
        """Test updating all candidate fields."""
        with patch('database.get_db') as mock_get_db:
            mock_get_db.return_value.__enter__ = lambda self: test_db
            mock_get_db.return_value.__exit__ = lambda self, *args: None

            result = db.update_candidate(
                "candidate-1",
                name="New Name",
                description="New description",
                phase_id="phase-2",
                order=5
            )

            assert result is True

            # Verify update
            candidate = db.get_candidate_by_id("candidate-1")
            assert candidate["name"] == "New Name"
            assert candidate["description"] == "New description"
            assert candidate["phase_id"] == "phase-2"
            assert candidate["order"] == 5

    def test_delete_candidate(self, test_db, sample_candidates):
        """Test deleting a candidate."""
        with patch('database.get_db') as mock_get_db:
            mock_get_db.return_value.__enter__ = lambda self: test_db
            mock_get_db.return_value.__exit__ = lambda self, *args: None

            result = db.delete_candidate("candidate-1")

            assert result is True

            # Verify deletion
            candidate = db.get_candidate_by_id("candidate-1")
            assert candidate is None

    def test_delete_candidate_not_found(self, test_db):
        """Test deleting a non-existent candidate returns False."""
        with patch('database.get_db') as mock_get_db:
            mock_get_db.return_value.__enter__ = lambda self: test_db
            mock_get_db.return_value.__exit__ = lambda self, *args: None

            result = db.delete_candidate("nonexistent")

            assert result is False


class TestUserOperations:
    """Test user CRUD operations."""

    def test_create_user(self, test_db):
        """Test creating a new user."""
        with patch('database.get_db') as mock_get_db:
            mock_get_db.return_value.__enter__ = lambda self: test_db
            mock_get_db.return_value.__exit__ = lambda self, *args: None

            user_id = db.create_user("testuser", "test@example.com", "hashedpassword")

            assert user_id is not None

            # Verify it was created
            user = db.get_user_by_id(user_id)
            assert user["username"] == "testuser"
            assert user["email"] == "test@example.com"
            assert user["password_hash"] == "hashedpassword"

    def test_get_user_by_username(self, test_db, sample_user):
        """Test retrieving a user by username."""
        with patch('database.get_db') as mock_get_db:
            mock_get_db.return_value.__enter__ = lambda self: test_db
            mock_get_db.return_value.__exit__ = lambda self, *args: None

            user = db.get_user_by_username("testuser")

            assert user is not None
            assert user["username"] == "testuser"
            assert user["email"] == "test@example.com"

    def test_get_user_by_email(self, test_db, sample_user):
        """Test retrieving a user by email."""
        with patch('database.get_db') as mock_get_db:
            mock_get_db.return_value.__enter__ = lambda self: test_db
            mock_get_db.return_value.__exit__ = lambda self, *args: None

            user = db.get_user_by_email("test@example.com")

            assert user is not None
            assert user["username"] == "testuser"

    def test_get_user_by_id(self, test_db, sample_user):
        """Test retrieving a user by ID."""
        with patch('database.get_db') as mock_get_db:
            mock_get_db.return_value.__enter__ = lambda self: test_db
            mock_get_db.return_value.__exit__ = lambda self, *args: None

            user = db.get_user_by_id(sample_user["id"])

            assert user is not None
            assert user["username"] == "testuser"
