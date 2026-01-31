"""
Shared test fixtures for backend tests.
"""
import os
import sqlite3
import pytest
from contextlib import contextmanager
from fastapi.testclient import TestClient
from unittest.mock import patch

# Import the database module to patch
import database as db


@contextmanager
def get_test_db():
    """Context manager for test database connections."""
    # check_same_thread=False allows the connection to be used across threads (required for TestClient)
    conn = sqlite3.connect(":memory:", check_same_thread=False)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


@pytest.fixture
def test_db():
    """Create an in-memory test database with schema initialized."""
    with get_test_db() as conn:
        cursor = conn.cursor()

        # Create phases table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS phases (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                "order" INTEGER NOT NULL,
                is_initial INTEGER NOT NULL DEFAULT 0,
                color TEXT NOT NULL DEFAULT 'default',
                UNIQUE(name)
            )
        """)

        # Create candidates table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS candidates (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                description TEXT DEFAULT '',
                phase_id TEXT NOT NULL,
                "order" INTEGER NOT NULL,
                FOREIGN KEY (phase_id) REFERENCES phases(id) ON DELETE CASCADE
            )
        """)

        # Create users table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                username TEXT NOT NULL UNIQUE,
                email TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
        """)

        conn.commit()
        yield conn


@pytest.fixture
def test_client(test_db):
    """Create a FastAPI test client with test database."""
    import database
    from contextlib import contextmanager

    # Save the original get_db function
    original_get_db = database.get_db
    original_database_file = database.DATABASE_FILE

    # Replace get_db with a context manager that returns our test database
    @contextmanager
    def mock_get_db():
        try:
            yield test_db
        except Exception:
            test_db.rollback()
            raise

    # Patch the database module
    database.get_db = mock_get_db
    database.DATABASE_FILE = ":memory:"

    try:
        # Import main after patching
        from main import app

        # Create test client
        client = TestClient(app)
        yield client
    finally:
        # Restore originals
        database.get_db = original_get_db
        database.DATABASE_FILE = original_database_file


@pytest.fixture
def sample_phases(test_db):
    """Create sample phases in the test database."""
    cursor = test_db.cursor()

    phases = [
        ("phase-1", "Applied", 0, 1, "default"),
        ("phase-2", "Interview", 1, 0, "default"),
        ("phase-3", "Hired", 2, 0, "success"),
    ]

    for phase_id, name, order, is_initial, color in phases:
        cursor.execute(
            'INSERT INTO phases (id, name, "order", is_initial, color) VALUES (?, ?, ?, ?, ?)',
            (phase_id, name, order, is_initial, color)
        )

    test_db.commit()
    return phases


@pytest.fixture
def sample_candidates(test_db, sample_phases):
    """Create sample candidates in the test database."""
    cursor = test_db.cursor()

    candidates = [
        ("candidate-1", "Alice Smith", "Python developer", "phase-1", 0),
        ("candidate-2", "Bob Jones", "Frontend specialist", "phase-1", 1),
        ("candidate-3", "Charlie Brown", "Full stack", "phase-2", 0),
    ]

    for candidate_id, name, description, phase_id, order in candidates:
        cursor.execute(
            'INSERT INTO candidates (id, name, description, phase_id, "order") VALUES (?, ?, ?, ?, ?)',
            (candidate_id, name, description, phase_id, order)
        )

    test_db.commit()
    return candidates


@pytest.fixture
def sample_user(test_db):
    """Create a sample user in the test database."""
    cursor = test_db.cursor()
    user_id = "test-user-1"
    username = "testuser"
    email = "test@example.com"
    # Use a pre-hashed password to avoid bcrypt initialization issues in tests
    password_hash = "$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5NU7TvW4ZO9R2"  # "testpassword123"
    created_at = "2024-01-01T00:00:00"

    cursor.execute(
        "INSERT INTO users (id, username, email, password_hash, created_at) VALUES (?, ?, ?, ?, ?)",
        (user_id, username, email, password_hash, created_at)
    )

    test_db.commit()
    return {
        "id": user_id,
        "username": username,
        "email": email,
        "password": "testpassword123"
    }


@pytest.fixture
def auth_token(sample_user):
    """Generate a valid JWT token for testing authenticated endpoints."""
    from auth import create_access_token

    token = create_access_token(data={"sub": sample_user["username"]})
    return token


@pytest.fixture
def auth_headers(auth_token):
    """Generate authorization headers for authenticated requests."""
    return {"Authorization": f"Bearer {auth_token}"}
