import sqlite3

DB_PATH = "chat.db"


def get_conn() -> sqlite3.Connection:
    return sqlite3.connect(DB_PATH, check_same_thread=False)


def _ensure_traits_column(cur: sqlite3.Cursor) -> None:
    cur.execute("PRAGMA table_info(partners)")
    columns = [row[1] for row in cur.fetchall()]
    if "traits" not in columns:
        cur.execute("ALTER TABLE partners ADD COLUMN traits TEXT")


def init_db() -> None:
    conn = get_conn()
    cur = conn.cursor()

    cur.execute("""
    CREATE TABLE IF NOT EXISTS partners (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        instructions TEXT
    )
    """)

    _ensure_traits_column(cur)

    cur.execute("""
    CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        p_id INTEGER,
        role TEXT,
        message TEXT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    )
    """)

    conn.commit()
    conn.close()


def clear_db() -> None:
    """Delete all rows from partners and messages. Tables and schema remain."""
    conn = get_conn()
    cur = conn.cursor()
    cur.execute("DELETE FROM messages")
    cur.execute("DELETE FROM partners")
    conn.commit()
    conn.close()
