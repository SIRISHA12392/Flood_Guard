import sqlite3
import os
import bcrypt

DB_PATH = os.path.join(os.path.dirname(__file__), 'db.sqlite')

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
    """Insert a new tracking result into location_logs"""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        'INSERT INTO location_logs (latitude, longitude, risk_level, prediction) VALUES (?, ?, ?, ?)',
        (latitude, longitude, risk_level, prediction)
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
