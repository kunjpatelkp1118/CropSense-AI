import sqlite3
import random
from flask import Blueprint, request, jsonify

auth_bp = Blueprint('auth', __name__)
DB_PATH = 'database.db'

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json() or {}
    name = data.get('name')
    email = data.get('email')
    password = data.get('password')
    
    if not name or not email or not password:
        return jsonify({"success": False, "error": "Name, email, and password are required"}), 400
        
    farmer_id = 'CS-' + str(random.randint(10000, 99999))
    role = 'user'
    
    # Standard Admin credentials auto-map role
    if email.lower() == 'admin@cropsense.ai':
        role = 'admin'
        farmer_id = 'CS-ADMIN'
        
    try:
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO users (name, email, farmer_id, password, role) VALUES (?, ?, ?, ?, ?)",
            (name, email, farmer_id, password, role)
        )
        conn.commit()
        conn.close()
        return jsonify({"success": True, "farmerId": farmer_id})
    except sqlite3.IntegrityError:
        return jsonify({"success": False, "error": "Email address already registered"}), 409
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json() or {}
    identifier = data.get('identifier')
    password = data.get('password')
    
    if not identifier or not password:
        return jsonify({"success": False, "error": "Credentials are required"}), 400
        
    # Hidden Admin login route
    if (identifier.lower() == 'admin@cropsense.ai' or identifier.upper() == 'CS-ADMIN') and password == 'admin123':
        return jsonify({
            "success": True,
            "user": {
                "name": "Admin Account",
                "email": "admin@cropsense.ai",
                "farmerId": "CS-ADMIN",
                "role": "admin"
            }
        })
        
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT * FROM users WHERE (email = ? OR farmer_id = ?) AND password = ?",
        (identifier, identifier.upper(), password)
    )
    user = cursor.fetchone()
    conn.close()
    
    if user:
        return jsonify({
            "success": True,
            "user": {
                "name": user['name'],
                "email": user['email'],
                "farmerId": user['farmer_id'],
                "role": user['role']
            }
        })
    else:
        return jsonify({"success": False, "error": "Invalid Farmer ID / Email or Password"}), 401
