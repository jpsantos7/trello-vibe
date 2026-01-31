"""
SQLite database initialization and CRUD operations.
"""
import sqlite3
import uuid
from typing import Optional
from contextlib import contextmanager
from datetime import datetime

DATABASE_FILE = "recruitment.db"

# Default phases for initial setup (name, order, is_initial, color)
DEFAULT_PHASES = [
    ("Applied", 0, True, "default"),
    ("Contacted / Waiting for exercise", 1, False, "default"),
    ("Responded", 2, False, "default"),
    ("Schedule first interview", 3, False, "default"),
    ("Interview 1", 4, False, "default"),
    ("Cultural Interview", 5, False, "default"),
    ("Experimental Day", 6, False, "default"),
    ("Hired", 7, False, "success"),
    ("Failed", 8, False, "failed"),
]


@contextmanager
def get_db():
    """Context manager for database connections."""
    conn = sqlite3.connect(DATABASE_FILE)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def init_db():
    """Initialize database schema and default data."""
    with get_db() as conn:
        cursor = conn.cursor()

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

        # Add color column to existing phases table if it doesn't exist
        try:
            cursor.execute("SELECT color FROM phases LIMIT 1")
        except sqlite3.OperationalError:
            cursor.execute("ALTER TABLE phases ADD COLUMN color TEXT NOT NULL DEFAULT 'default'")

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

        # Check if phases already exist
        cursor.execute("SELECT COUNT(*) FROM phases")
        count = cursor.fetchone()[0]

        # Insert default phases if none exist
        if count == 0:
            for name, order, is_initial, color in DEFAULT_PHASES:
                phase_id = str(uuid.uuid4())
                cursor.execute(
                    "INSERT INTO phases (id, name, \"order\", is_initial, color) VALUES (?, ?, ?, ?, ?)",
                    (phase_id, name, order, 1 if is_initial else 0, color)
                )


# Phase CRUD operations
def get_all_phases():
    """Get all phases ordered by order field."""
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute('SELECT * FROM phases ORDER BY "order"')
        return cursor.fetchall()


def get_phase_by_id(phase_id: str):
    """Get a single phase by ID."""
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM phases WHERE id = ?", (phase_id,))
        return cursor.fetchone()


def get_initial_phase():
    """Get the initial phase (is_initial=1)."""
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM phases WHERE is_initial = 1 LIMIT 1")
        return cursor.fetchone()


def create_phase(name: str, order: int, is_initial: bool = False, color: str = "default"):
    """Create a new phase."""
    phase_id = str(uuid.uuid4())
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute(
            'INSERT INTO phases (id, name, "order", is_initial, color) VALUES (?, ?, ?, ?, ?)',
            (phase_id, name, order, 1 if is_initial else 0, color)
        )
    return phase_id


def update_phase(phase_id: str, name: Optional[str] = None, order: Optional[int] = None, is_initial: Optional[bool] = None, color: Optional[str] = None):
    """Update a phase's fields."""
    with get_db() as conn:
        cursor = conn.cursor()

        updates = []
        params = []

        if name is not None:
            updates.append("name = ?")
            params.append(name)
        if order is not None:
            updates.append('"order" = ?')
            params.append(order)
        if is_initial is not None:
            updates.append("is_initial = ?")
            params.append(1 if is_initial else 0)
        if color is not None:
            updates.append("color = ?")
            params.append(color)

        if updates:
            params.append(phase_id)
            query = f"UPDATE phases SET {', '.join(updates)} WHERE id = ?"
            cursor.execute(query, params)
            return cursor.rowcount > 0

        return False


def delete_phase(phase_id: str):
    """Delete a phase and move its candidates to the initial phase."""
    with get_db() as conn:
        cursor = conn.cursor()

        # Get initial phase
        initial_phase = get_initial_phase()
        if not initial_phase:
            raise ValueError("No initial phase found")

        initial_phase_id = initial_phase["id"]

        # Move all candidates from deleted phase to initial phase
        # Reassign order based on existing candidates in initial phase
        cursor.execute(
            'SELECT MAX("order") FROM candidates WHERE phase_id = ?',
            (initial_phase_id,)
        )
        max_order = cursor.fetchone()[0]
        next_order = (max_order + 1) if max_order is not None else 0

        # Get candidates to move
        cursor.execute(
            'SELECT id FROM candidates WHERE phase_id = ? ORDER BY "order"',
            (phase_id,)
        )
        candidates_to_move = cursor.fetchall()

        # Move each candidate
        for i, candidate in enumerate(candidates_to_move):
            cursor.execute(
                'UPDATE candidates SET phase_id = ?, "order" = ? WHERE id = ?',
                (initial_phase_id, next_order + i, candidate["id"])
            )

        # Delete the phase
        cursor.execute("DELETE FROM phases WHERE id = ?", (phase_id,))
        return cursor.rowcount > 0


def reorder_phases(phase_orders: list[tuple[str, int]]):
    """Bulk update phase orders."""
    with get_db() as conn:
        cursor = conn.cursor()
        for phase_id, order in phase_orders:
            cursor.execute('UPDATE phases SET "order" = ? WHERE id = ?', (order, phase_id))


# Candidate CRUD operations
def get_all_candidates():
    """Get all candidates ordered by phase and order."""
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute('SELECT * FROM candidates ORDER BY phase_id, "order"')
        return cursor.fetchall()


def get_candidate_by_id(candidate_id: str):
    """Get a single candidate by ID."""
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM candidates WHERE id = ?", (candidate_id,))
        return cursor.fetchone()


def create_candidate(name: str, description: str, phase_id: str):
    """Create a new candidate at the end of the specified phase."""
    candidate_id = str(uuid.uuid4())

    with get_db() as conn:
        cursor = conn.cursor()

        # Get the max order in the target phase
        cursor.execute(
            'SELECT MAX("order") FROM candidates WHERE phase_id = ?',
            (phase_id,)
        )
        max_order = cursor.fetchone()[0]
        next_order = (max_order + 1) if max_order is not None else 0

        cursor.execute(
            'INSERT INTO candidates (id, name, description, phase_id, "order") VALUES (?, ?, ?, ?, ?)',
            (candidate_id, name, description, phase_id, next_order)
        )

    return candidate_id


def update_candidate(
    candidate_id: str,
    name: Optional[str] = None,
    description: Optional[str] = None,
    phase_id: Optional[str] = None,
    order: Optional[int] = None
):
    """Update a candidate's fields."""
    with get_db() as conn:
        cursor = conn.cursor()

        updates = []
        params = []

        if name is not None:
            updates.append("name = ?")
            params.append(name)
        if description is not None:
            updates.append("description = ?")
            params.append(description)
        if phase_id is not None:
            updates.append("phase_id = ?")
            params.append(phase_id)
        if order is not None:
            updates.append('"order" = ?')
            params.append(order)

        if updates:
            params.append(candidate_id)
            query = f"UPDATE candidates SET {', '.join(updates)} WHERE id = ?"
            cursor.execute(query, params)
            return cursor.rowcount > 0

        return False


def delete_candidate(candidate_id: str):
    """Delete a candidate."""
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("DELETE FROM candidates WHERE id = ?", (candidate_id,))
        return cursor.rowcount > 0


# User CRUD operations
def get_user_by_username(username: str):
    """Get a user by username."""
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM users WHERE username = ?", (username,))
        return cursor.fetchone()


def get_user_by_email(email: str):
    """Get a user by email."""
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM users WHERE email = ?", (email,))
        return cursor.fetchone()


def get_user_by_id(user_id: str):
    """Get a user by ID."""
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM users WHERE id = ?", (user_id,))
        return cursor.fetchone()


def create_user(username: str, email: str, password_hash: str):
    """Create a new user."""
    user_id = str(uuid.uuid4())
    created_at = datetime.utcnow().isoformat()

    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO users (id, username, email, password_hash, created_at) VALUES (?, ?, ?, ?, ?)",
            (user_id, username, email, password_hash, created_at)
        )

    return user_id
