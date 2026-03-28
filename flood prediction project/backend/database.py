import sqlite3
import os
import bcrypt
from datetime import datetime, timedelta

# ── Existing auth DB (db.sqlite) ──────────────────────────────────────────────
DB_PATH = os.path.join(os.path.dirname(__file__), 'db.sqlite')

# ── New real-time tracking DB (database.db) ───────────────────────────────────
TRACKING_DB_PATH = os.path.join(os.path.dirname(__file__), 'database.db')

def get_db_connection():
    """Create and return a database connection"""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    """Initialize the database with users table"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Create users table only if it does not exist (preserve existing data)
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Create location_logs table for real-time tracking results
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS location_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            latitude REAL NOT NULL,
            longitude REAL NOT NULL,
            risk_level TEXT NOT NULL,
            prediction TEXT NOT NULL,
            timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')

    conn.commit()
    conn.close()


def hash_password(password):
    """Hash a password using bcrypt"""
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password, hashed_password):
    """Verify a password against its hash"""
    return bcrypt.checkpw(password.encode('utf-8'), hashed_password.encode('utf-8'))

def create_user(username, password):
    """Create a new user in the database"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        
        hashed_password = hash_password(password)
        cursor.execute(
            'INSERT INTO users (username, password) VALUES (?, ?)',
            (username, hashed_password)
        )
        
        conn.commit()
        conn.close()
        return True
    except sqlite3.IntegrityError:
        return False  # Username already exists

def get_user_by_username(username):
    """Get user from database by username"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute('SELECT * FROM users WHERE username = ?', (username,))
    user = cursor.fetchone()
    
    conn.close()
    return user

def authenticate_user(username, password):
    """Authenticate user and return user data if valid"""
    user = get_user_by_username(username)
    
    if user and verify_password(password, user['password']):
        return {'id': user['id'], 'username': user['username']}
    
    return None

# Create demo users on first run
def create_demo_users():
    """Create demo users for testing"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Check if users already exist
    cursor.execute('SELECT COUNT(*) FROM users')
    count = cursor.fetchone()[0]
    
    if count == 0:
        # Create demo users
        demo_users = [
            ('demo', 'demo123'),
            ('user1', 'password1'),
        ]
        
        for username, password in demo_users:
            hashed_password = hash_password(password)
            try:
                cursor.execute(
                    'INSERT INTO users (username, password) VALUES (?, ?)',
                    (username, hashed_password)
                )
            except sqlite3.IntegrityError:
                pass
        
        conn.commit()
    
    conn.close()


# ── Location Logs helpers ──────────────────────────────────────────────────────

def insert_location_log(latitude, longitude, risk_level, prediction):
    """Insert a new tracking result into location_logs with IST timestamp"""
    conn = get_db_connection()
    cursor = conn.cursor()
    ist_time = (datetime.utcnow() + timedelta(hours=5, minutes=30)).strftime('%d-%m-%Y %I:%M:%S %p')
    cursor.execute(
        'INSERT INTO location_logs (latitude, longitude, risk_level, prediction, timestamp) VALUES (?, ?, ?, ?, ?)',
        (latitude, longitude, risk_level, prediction, ist_time)
    )
    conn.commit()
    conn.close()


def get_recent_logs(hours=1):
    """Return logs from the last `hours` hours, newest first"""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        '''
        SELECT id, latitude, longitude, risk_level, prediction, timestamp
        FROM location_logs
        WHERE timestamp >= datetime('now', ? || ' hours')
        ORDER BY timestamp DESC
        ''',
        (f'-{hours}',)
    )
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]


def delete_old_logs(hours=1):
    """Delete logs older than `hours` hours (used by scheduler)"""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        "DELETE FROM location_logs WHERE timestamp < datetime('now', ? || ' hours')",
        (f'-{hours}',)
    )
    conn.commit()
    deleted = cursor.rowcount
    conn.close()
    return deleted


# ══════════════════════════════════════════════════════════════════════════════
#  REAL-TIME TRACKING DB  (database.db)
#  Separate SQLite file so logs are clearly visible in DB Browser for SQLite
# ══════════════════════════════════════════════════════════════════════════════

def get_tracking_db_connection():
    """Return a connection to the real-time tracking database (database.db)."""
    conn = sqlite3.connect(TRACKING_DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_tracking_db():
    """
    Create location_logs table (with user_id + location_name + risk_status) and
    indexes inside database.db if they do not already exist.
    Also migrates older databases that are missing the location_name column.
    """
    conn = get_tracking_db_connection()
    cursor = conn.cursor()

    # Main tracking table — includes location_name for human-readable city/place
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS location_logs (
            id            INTEGER  PRIMARY KEY AUTOINCREMENT,
            user_id       TEXT     NOT NULL,
            latitude      REAL     NOT NULL,
            longitude     REAL     NOT NULL,
            location_name TEXT,
            risk_status   TEXT,
            risk_level    TEXT,
            timestamp     DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ''')

    # Migration: add location_name column if this is an existing database that
    # was created before the column was introduced.
    existing_cols = [row[1] for row in cursor.execute('PRAGMA table_info(location_logs)').fetchall()]
    if 'location_name' not in existing_cols:
        cursor.execute('ALTER TABLE location_logs ADD COLUMN location_name TEXT')

    # Indexes for fast lookups in DB Browser / analytics tools
    cursor.execute('''
        CREATE INDEX IF NOT EXISTS idx_user_id
        ON location_logs(user_id)
    ''')
    cursor.execute('''
        CREATE INDEX IF NOT EXISTS idx_timestamp
        ON location_logs(timestamp)
    ''')

    conn.commit()
    conn.close()


def check_tracking_rate_limit(user_id):
    """
    Check if the user has logged a location in the last 4.5 minutes (270 seconds).
    Prevents duplicates or rapid entries.
    """
    conn = get_tracking_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT timestamp FROM location_logs WHERE user_id = ? ORDER BY id DESC LIMIT 1",
        (user_id,)
    )
    row = cursor.fetchone()
    conn.close()
    
    if not row:
        return True # Allowed
        
    last_ts_str = row['timestamp']
    if not last_ts_str:
        return True
        
    try:
        try:
            last_time = datetime.strptime(last_ts_str, '%d-%m-%Y %I:%M:%S %p')
        except ValueError:
            # Fallback for old ISO formats
            last_time = datetime.strptime(last_ts_str, '%Y-%m-%d %H:%M:%S')
            
        ist_now = datetime.utcnow() + timedelta(hours=5, minutes=30)
        # 300 seconds equals exactly 5 minutes
        if (ist_now - last_time).total_seconds() < 295: # Use 295s to allow minor JS scheduling variances
            return False
        return True
    except Exception as e:
        print(f"Rate limiting parse error for ts '{last_ts_str}': {e}")
        return True

def insert_tracking_log(user_id, latitude, longitude, location_name, risk_status, risk_level):
    """
    Insert one real-time tracking record into database.db › location_logs.
    Called on every /track-location request. Uses IST time.
    """
    conn = get_tracking_db_connection()
    cursor = conn.cursor()
    ist_time = (datetime.utcnow() + timedelta(hours=5, minutes=30)).strftime('%d-%m-%Y %I:%M:%S %p')
    cursor.execute(
        '''
        INSERT INTO location_logs (user_id, latitude, longitude, location_name, risk_status, risk_level, timestamp)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ''',
        (user_id, latitude, longitude, location_name, risk_status, risk_level, ist_time)
    )
    conn.commit()
    conn.close()
    return ist_time


def delete_old_tracking_logs(hours=24):
    """
    Delete tracking logs older than `hours` hours from database.db.
    Default retention = 24 hours.
    Returns the number of rows deleted.
    """
    conn = get_tracking_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        "DELETE FROM location_logs WHERE timestamp < datetime('now', ? || ' hours')",
        (f'-{hours}',)
    )
    conn.commit()
    deleted = cursor.rowcount
    conn.close()
    return deleted
