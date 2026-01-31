"""
Tests for candidate API endpoints.
"""
import pytest


class TestCandidateEndpoints:
    """Test candidate CRUD endpoints."""

    def test_create_candidate_success(self, test_client, sample_phases, auth_headers):
        """Test creating a new candidate."""
        payload = {
            "name": "New Candidate",
            "description": "Backend developer with Go experience",
            "phase_id": "phase-1"
        }

        response = test_client.post("/candidates", json=payload, headers=auth_headers)

        assert response.status_code == 201
        data = response.json()

        assert data["name"] == "New Candidate"
        assert data["description"] == "Backend developer with Go experience"
        assert data["phase_id"] == "phase-1"
        assert "id" in data
        assert data["order"] == 0  # First candidate in phase

    def test_create_candidate_default_description(self, test_client, sample_phases, auth_headers):
        """Test creating a candidate with default empty description."""
        payload = {
            "name": "Minimal Candidate",
            "phase_id": "phase-1"
        }

        response = test_client.post("/candidates", json=payload, headers=auth_headers)

        assert response.status_code == 201
        data = response.json()

        assert data["name"] == "Minimal Candidate"
        assert data["description"] == ""

    def test_create_candidate_invalid_phase(self, test_client, auth_headers):
        """Test creating a candidate with non-existent phase."""
        payload = {
            "name": "Test Candidate",
            "phase_id": "nonexistent-phase"
        }

        response = test_client.post("/candidates", json=payload, headers=auth_headers)

        assert response.status_code == 404
        assert "Phase not found" in response.json()["detail"]

    def test_create_candidate_invalid_data(self, test_client, sample_phases, auth_headers):
        """Test creating a candidate with invalid data."""
        payload = {
            "name": "",  # Empty name should fail validation
            "phase_id": "phase-1"
        }

        response = test_client.post("/candidates", json=payload, headers=auth_headers)

        assert response.status_code == 422  # Validation error

    def test_create_candidate_unauthorized(self, test_client, sample_phases):
        """Test creating a candidate without authentication."""
        payload = {
            "name": "Test Candidate",
            "phase_id": "phase-1"
        }

        response = test_client.post("/candidates", json=payload)

        assert response.status_code == 403

    def test_update_candidate_name(self, test_client, sample_candidates, auth_headers):
        """Test updating a candidate's name."""
        payload = {"name": "Updated Alice"}

        response = test_client.patch("/candidates/candidate-1", json=payload, headers=auth_headers)

        assert response.status_code == 200
        data = response.json()

        assert data["name"] == "Updated Alice"
        assert data["description"] == "Python developer"  # Unchanged
        assert data["phase_id"] == "phase-1"  # Unchanged

    def test_update_candidate_description(self, test_client, sample_candidates, auth_headers):
        """Test updating a candidate's description."""
        payload = {"description": "Senior Python developer with 10 years"}

        response = test_client.patch("/candidates/candidate-1", json=payload, headers=auth_headers)

        assert response.status_code == 200
        data = response.json()

        assert data["description"] == "Senior Python developer with 10 years"
        assert data["name"] == "Alice Smith"  # Unchanged

    def test_update_candidate_phase(self, test_client, sample_candidates, auth_headers):
        """Test moving a candidate to a different phase."""
        payload = {"phase_id": "phase-3"}

        response = test_client.patch("/candidates/candidate-1", json=payload, headers=auth_headers)

        assert response.status_code == 200
        data = response.json()

        assert data["phase_id"] == "phase-3"
        assert data["name"] == "Alice Smith"  # Unchanged

    def test_update_candidate_order(self, test_client, sample_candidates, auth_headers):
        """Test updating a candidate's order."""
        payload = {"order": 5}

        response = test_client.patch("/candidates/candidate-1", json=payload, headers=auth_headers)

        assert response.status_code == 200
        data = response.json()

        assert data["order"] == 5

    def test_update_candidate_all_fields(self, test_client, sample_candidates, auth_headers):
        """Test updating all candidate fields at once."""
        payload = {
            "name": "Completely New Name",
            "description": "New description",
            "phase_id": "phase-2",
            "order": 10
        }

        response = test_client.patch("/candidates/candidate-1", json=payload, headers=auth_headers)

        assert response.status_code == 200
        data = response.json()

        assert data["name"] == "Completely New Name"
        assert data["description"] == "New description"
        assert data["phase_id"] == "phase-2"
        assert data["order"] == 10

    def test_update_candidate_not_found(self, test_client, auth_headers):
        """Test updating a non-existent candidate."""
        payload = {"name": "New Name"}

        response = test_client.patch("/candidates/nonexistent", json=payload, headers=auth_headers)

        assert response.status_code == 404
        assert "Candidate not found" in response.json()["detail"]

    def test_update_candidate_invalid_phase(self, test_client, sample_candidates, auth_headers):
        """Test updating a candidate with invalid phase."""
        payload = {"phase_id": "nonexistent-phase"}

        response = test_client.patch("/candidates/candidate-1", json=payload, headers=auth_headers)

        assert response.status_code == 404
        assert "Phase not found" in response.json()["detail"]

    def test_update_candidate_unauthorized(self, test_client, sample_candidates):
        """Test updating a candidate without authentication."""
        payload = {"name": "New Name"}

        response = test_client.patch("/candidates/candidate-1", json=payload)

        assert response.status_code == 403

    def test_delete_candidate_success(self, test_client, sample_candidates, auth_headers):
        """Test deleting a candidate."""
        response = test_client.delete("/candidates/candidate-1", headers=auth_headers)

        assert response.status_code == 204

        # Verify deletion by trying to get the board
        board_response = test_client.get("/board", headers=auth_headers)
        candidates = board_response.json()["candidates"]

        candidate_ids = [c["id"] for c in candidates]
        assert "candidate-1" not in candidate_ids

    def test_delete_candidate_not_found(self, test_client, auth_headers):
        """Test deleting a non-existent candidate."""
        response = test_client.delete("/candidates/nonexistent", headers=auth_headers)

        assert response.status_code == 404
        assert "Candidate not found" in response.json()["detail"]

    def test_delete_candidate_unauthorized(self, test_client, sample_candidates):
        """Test deleting a candidate without authentication."""
        response = test_client.delete("/candidates/candidate-1")

        assert response.status_code == 403
