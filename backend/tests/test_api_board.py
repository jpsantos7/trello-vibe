"""
Tests for board API endpoint.
"""
import pytest


class TestBoardEndpoint:
    """Test GET /board endpoint."""

    def test_get_board_success(self, test_client, sample_candidates, auth_headers):
        """Test getting the full board state."""
        response = test_client.get("/board", headers=auth_headers)

        assert response.status_code == 200
        data = response.json()

        # Check structure
        assert "phases" in data
        assert "candidates" in data

        # Check phases
        assert len(data["phases"]) == 3
        assert data["phases"][0]["name"] == "Applied"
        assert data["phases"][0]["is_initial"] is True
        assert data["phases"][1]["name"] == "Interview"
        assert data["phases"][2]["name"] == "Hired"

        # Check candidates
        assert len(data["candidates"]) == 3
        candidate_names = [c["name"] for c in data["candidates"]]
        assert "Alice Smith" in candidate_names
        assert "Bob Jones" in candidate_names
        assert "Charlie Brown" in candidate_names

    def test_get_board_empty(self, test_client, sample_phases, auth_headers):
        """Test getting board with no candidates."""
        response = test_client.get("/board", headers=auth_headers)

        assert response.status_code == 200
        data = response.json()

        assert len(data["phases"]) == 3
        assert len(data["candidates"]) == 0

    def test_get_board_unauthorized(self, test_client, sample_candidates):
        """Test getting board without authentication."""
        response = test_client.get("/board")

        assert response.status_code == 403  # Forbidden

    def test_get_board_invalid_token(self, test_client, sample_candidates):
        """Test getting board with invalid token."""
        headers = {"Authorization": "Bearer invalid_token_here"}
        response = test_client.get("/board", headers=headers)

        assert response.status_code == 401  # Unauthorized
