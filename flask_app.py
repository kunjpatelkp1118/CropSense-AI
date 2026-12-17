import os
import sqlite3
from flask import Flask, jsonify
from flask_cors import CORS

from flask_auth import auth_bp
from flask_admin import admin_bp
from flask_market import market_bp
from flask_ai_routes import ai_bp

app = Flask(__name__)
# Enable CORS so Vite frontend at port 5173 can connect
CORS(app)

DB_PATH = 'database.db'

def init_db():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # Users Table (Supports Dual-Auth, admin roles mapping)
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            farmer_id TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            role TEXT DEFAULT 'user'
        )
    ''')
    
    # Products Catalog
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            category TEXT NOT NULL,
            price REAL NOT NULL,
            rating REAL NOT NULL,
            image TEXT NOT NULL,
            tag TEXT
        )
    ''')
    
    # Customer Orders
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            order_id TEXT UNIQUE NOT NULL,
            customer TEXT NOT NULL,
            item TEXT NOT NULL,
            amount REAL NOT NULL,
            status TEXT NOT NULL,
            date TEXT NOT NULL
        )
    ''')
    
    # Payments Ledger
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS payments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            txn_id TEXT UNIQUE NOT NULL,
            order_id TEXT NOT NULL,
            amount REAL NOT NULL,
            method TEXT NOT NULL,
            status TEXT NOT NULL,
            date TEXT NOT NULL
        )
    ''')
    
    # AI Diagnostics History
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS analyzed_media (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            crop TEXT NOT NULL,
            disease TEXT NOT NULL,
            confidence REAL NOT NULL,
            media_type TEXT NOT NULL,
            date TEXT NOT NULL
        )
    ''')
    
    # Create default Admin Account if not already registered
    try:
        cursor.execute(
            "INSERT OR IGNORE INTO users (name, email, farmer_id, password, role) VALUES (?, ?, ?, ?, ?)",
            ("Admin Account", "admin@cropsense.ai", "CS-ADMIN", "admin123", "admin")
        )
    except sqlite3.IntegrityError:
        pass
        
    conn.commit()
    conn.close()
    print("CropSense AI SQLite database and default tables initialized.")

init_db()

# Register Blueprints
app.register_blueprint(auth_bp, url_prefix='/api/auth')
app.register_blueprint(admin_bp, url_prefix='/api/admin')
app.register_blueprint(market_bp, url_prefix='/api/market')
app.register_blueprint(ai_bp, url_prefix='/api/ai')

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({
        "status": "healthy", 
        "project": "CropSense AI Stack", 
        "database": "SQLite Initialized"
    })

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
