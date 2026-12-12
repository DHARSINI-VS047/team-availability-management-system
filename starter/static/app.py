"""Team Availability Tracker - VirtualWorks Task 5.

Run:
    python -m venv .venv
    .venv\Scripts\python -m pip install -r requirements.txt   (Windows)
    .venv\Scripts\python app.py
"""
import json
import os
import sqlite3
from contextlib import closing
from pathlib import Path

from flask import Flask, jsonify, request

HERE = Path(__file__).parent
DB_PATH = HERE / "team.db"
FAIL_PATCH = os.environ.get("FAIL_PATCH") == "1"

app = Flask(__name__)


def get_db():
    """Open a SQLite connection with rows accessible by column name."""
    conn = sqlite3.connect(DB_PATH, timeout=10)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    """Create the members table and seed it once from members.json."""
    with closing(get_db()) as conn, conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS members (
                id INTEGER PRIMARY KEY,
                name TEXT NOT NULL,
                role TEXT NOT NULL,
                available INTEGER NOT NULL DEFAULT 0
                    CHECK (available IN (0, 1))
            )
            """
        )
        count = conn.execute("SELECT COUNT(*) FROM members").fetchone()[0]
        if count == 0:
            members_file = HERE / "members.json"
            members = json.loads(members_file.read_text(encoding="utf-8"))
            conn.executemany(
                """
                INSERT INTO members (id, name, role, available)
                VALUES (?, ?, ?, ?)
                """,
                [
                    (m["id"], m["name"], m["role"], int(m["available"]))
                    for m in members
                ],
            )


def to_json(row):
    """Convert SQLite's integer availability to a real JSON boolean."""
    return {
        "id": row["id"],
        "name": row["name"],
        "role": row["role"],
        "available": bool(row["available"]),
    }


@app.get("/")
def home():
    return app.send_static_file("index.html")


@app.get("/members")
def list_members():
    """Return every member ordered alphabetically by name."""
    with closing(get_db()) as conn:
        rows = conn.execute(
            "SELECT id, name, role, available FROM members ORDER BY name"
        ).fetchall()
    return jsonify([to_json(row) for row in rows]), 200


@app.patch("/members/<int:member_id>")
def update_member(member_id):
    """Validate and save one member's availability."""
    if FAIL_PATCH:
        return jsonify({"error": "Saving failed (FAIL_PATCH=1 test mode)."}), 500

    data = request.get_json(silent=True)
    if not isinstance(data, dict) or not isinstance(data.get("available"), bool):
        return jsonify(
            {"error": 'Send {"available": true} or false.'}
        ), 400

    with closing(get_db()) as conn, conn:
        cursor = conn.execute(
            "UPDATE members SET available = ? WHERE id = ?",
            (int(data["available"]), member_id),
        )
        if cursor.rowcount == 0:
            return jsonify({"error": f"No member with id {member_id}."}), 404

        row = conn.execute(
            "SELECT id, name, role, available FROM members WHERE id = ?",
            (member_id,),
        ).fetchone()

    return jsonify(to_json(row)), 200


init_db()

if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        debug=True,
        port=int(os.environ.get("PORT", "5000")),
    )
