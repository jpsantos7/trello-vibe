"""
Tests for phase API endpoints.
"""
import pytest


class TestPhaseEndpoints:
    """Test phase CRUD endpoints."""

    def test_create_phase_success(self, test_client, sample_phases, auth_headers):
        """Test creating a new phase."""
        payload = {
            "name": "Technical Test",
            "order": 10,
            "is_initial": False
        }

        response = test_client.post("/phases", json=payload, headers=auth_headers)

        assert response.status_code == 201
        data = response.json()

        assert data["name"] == "Technical Test"
        assert data["order"] == 10
        assert data["is_initial"] is False
        assert "id" in data

    def test_create_phase_defaults(self, test_client, sample_phases, auth_headers):
        """Test creating a phase with default is_initial=False."""
        payload = {
            "name": "New Phase",
            "order": 5
        }

        response = test_client.post("/phases", json=payload, headers=auth_headers)

        assert response.status_code == 201
        data = response.json()

        assert data["is_initial"] is False

    def test_create_phase_invalid_data(self, test_client, auth_headers):
        """Test creating a phase with invalid data."""
        payload = {
            "name": "",  # Empty name should fail
            "order": 0
        }

        response = test_client.post("/phases", json=payload, headers=auth_headers)

        assert response.status_code == 422  # Validation error

    def test_create_phase_negative_order(self, test_client, auth_headers):
        """Test creating a phase with negative order."""
        payload = {
            "name": "Test Phase",
            "order": -1
        }

        response = test_client.post("/phases", json=payload, headers=auth_headers)

        assert response.status_code == 422

    def test_create_phase_unauthorized(self, test_client):
        """Test creating a phase without authentication."""
        payload = {
            "name": "Test Phase",
            "order": 0
        }

        response = test_client.post("/phases", json=payload)

        assert response.status_code == 403

    def test_update_phase_name(self, test_client, sample_phases, auth_headers):
        """Test updating a phase name."""
        payload = {"name": "Updated Interview"}

        response = test_client.patch("/phases/phase-2", json=payload, headers=auth_headers)

        assert response.status_code == 200
        data = response.json()

        assert data["name"] == "Updated Interview"
        assert data["order"] == 1  # Unchanged
        assert data["is_initial"] is False  # Unchanged

    def test_update_phase_order(self, test_client, sample_phases, auth_headers):
        """Test updating a phase order."""
        payload = {"order": 10}

        response = test_client.patch("/phases/phase-2", json=payload, headers=auth_headers)

        assert response.status_code == 200
        data = response.json()

        assert data["order"] == 10
        assert data["name"] == "Interview"  # Unchanged

    def test_update_phase_all_fields(self, test_client, sample_phases, auth_headers):
        """Test updating all phase fields."""
        payload = {
            "name": "Completely New",
            "order": 20,
            "is_initial": False
        }

        response = test_client.patch("/phases/phase-3", json=payload, headers=auth_headers)

        assert response.status_code == 200
        data = response.json()

        assert data["name"] == "Completely New"
        assert data["order"] == 20
        assert data["is_initial"] is False

    def test_update_phase_not_found(self, test_client, auth_headers):
        """Test updating a non-existent phase."""
        payload = {"name": "New Name"}

        response = test_client.patch("/phases/nonexistent", json=payload, headers=auth_headers)

        assert response.status_code == 404
        assert "Phase not found" in response.json()["detail"]

    def test_update_phase_unauthorized(self, test_client, sample_phases):
        """Test updating a phase without authentication."""
        payload = {"name": "New Name"}

        response = test_client.patch("/phases/phase-1", json=payload)

        assert response.status_code == 403

    def test_delete_phase_success(self, test_client, sample_phases, auth_headers):
        """Test deleting a phase (non-initial)."""
        response = test_client.delete("/phases/phase-2", headers=auth_headers)

        assert response.status_code == 204

        # Verify deletion
        board_response = test_client.get("/board", headers=auth_headers)
        phases = board_response.json()["phases"]

        phase_ids = [p["id"] for p in phases]
        assert "phase-2" not in phase_ids

    def test_delete_phase_moves_candidates(self, test_client, sample_candidates, auth_headers):
        """Test that deleting a phase moves its candidates to initial phase."""
        # phase-2 has candidate-3
        response = test_client.delete("/phases/phase-2", headers=auth_headers)

        assert response.status_code == 204

        # Check that candidate-3 moved to initial phase (phase-1)
        board_response = test_client.get("/board", headers=auth_headers)
        candidates = board_response.json()["candidates"]

        candidate_3 = next(c for c in candidates if c["id"] == "candidate-3")
        assert candidate_3["phase_id"] == "phase-1"  # Moved to initial phase

    def test_delete_initial_phase_forbidden(self, test_client, sample_phases, auth_headers):
        """Test that deleting the initial phase is not allowed."""
        response = test_client.delete("/phases/phase-1", headers=auth_headers)

        assert response.status_code == 400
        assert "Cannot delete the initial phase" in response.json()["detail"]

    def test_delete_phase_not_found(self, test_client, auth_headers):
        """Test deleting a non-existent phase."""
        response = test_client.delete("/phases/nonexistent", headers=auth_headers)

        assert response.status_code == 404
        assert "Phase not found" in response.json()["detail"]

    def test_delete_phase_unauthorized(self, test_client, sample_phases):
        """Test deleting a phase without authentication."""
        response = test_client.delete("/phases/phase-2")

        assert response.status_code == 403

    def test_reorder_phases_success(self, test_client, sample_phases, auth_headers):
        """Test bulk reordering of phases."""
        payload = {
            "phases": [
                {"id": "phase-3", "order": 0},
                {"id": "phase-2", "order": 1},
                {"id": "phase-1", "order": 2}
            ]
        }

        response = test_client.patch("/phases/reorder", json=payload, headers=auth_headers)

        assert response.status_code == 204

        # Verify reordering
        board_response = test_client.get("/board", headers=auth_headers)
        phases = board_response.json()["phases"]

        # Should be ordered by order field
        assert phases[0]["id"] == "phase-3"
        assert phases[0]["order"] == 0
        assert phases[1]["id"] == "phase-2"
        assert phases[1]["order"] == 1
        assert phases[2]["id"] == "phase-1"
        assert phases[2]["order"] == 2

    def test_reorder_phases_partial(self, test_client, sample_phases, auth_headers):
        """Test reordering only some phases."""
        payload = {
            "phases": [
                {"id": "phase-1", "order": 10},
                {"id": "phase-2", "order": 20}
            ]
        }

        response = test_client.patch("/phases/reorder", json=payload, headers=auth_headers)

        assert response.status_code == 204

        # Verify reordering
        board_response = test_client.get("/board", headers=auth_headers)
        phases = board_response.json()["phases"]

        phase_1 = next(p for p in phases if p["id"] == "phase-1")
        phase_2 = next(p for p in phases if p["id"] == "phase-2")

        assert phase_1["order"] == 10
        assert phase_2["order"] == 20

    def test_reorder_phases_empty(self, test_client, sample_phases, auth_headers):
        """Test reordering with empty list (no-op)."""
        payload = {"phases": []}

        response = test_client.patch("/phases/reorder", json=payload, headers=auth_headers)

        assert response.status_code == 204

    def test_reorder_phases_unauthorized(self, test_client, sample_phases):
        """Test reordering phases without authentication."""
        payload = {
            "phases": [
                {"id": "phase-1", "order": 1}
            ]
        }

        response = test_client.patch("/phases/reorder", json=payload)

        assert response.status_code == 403
