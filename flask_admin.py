import sqlite3
from flask import Blueprint, request, jsonify

admin_bp = Blueprint('admin', __name__)
DB_PATH = 'database.db'

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

@admin_bp.route('/stats', methods=['GET'])
def get_stats():
    try:
        conn = get_db()
        cursor = conn.cursor()
        
        # Get total settled revenue
        cursor.execute("SELECT SUM(amount) FROM payments WHERE status = 'Success'")
        revenue = cursor.fetchone()[0]
        revenue = float(revenue) if revenue is not None else 0.0
        
        # Count total media analysis uploads
        cursor.execute("SELECT COUNT(*) FROM analyzed_media")
        media_count = cursor.fetchone()[0] or 0
        
        # Count outstanding orders (not Delivered)
        cursor.execute("SELECT COUNT(*) FROM orders WHERE status != 'Delivered'")
        pending_orders = cursor.fetchone()[0] or 0
        
        conn.close()
        return jsonify({
            "success": True,
            "revenue": revenue,
            "mediaCount": media_count,
            "pendingOrders": pending_orders
        })
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

@admin_bp.route('/order/status', methods=['POST'])
def update_order_status():
    data = request.get_json() or {}
    order_id = data.get('orderId')
    status = data.get('status')
    
    if not order_id or not status:
        return jsonify({"success": False, "error": "Order ID and status are required"}), 400
        
    try:
        conn = get_db()
        cursor = conn.cursor()
        # Handle cases where client references ORD-XXXXX or numeric ID
        cursor.execute("UPDATE orders SET status = ? WHERE id = ? OR order_id = ?", (status, order_id, order_id))
        conn.commit()
        conn.close()
        return jsonify({"success": True})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

@admin_bp.route('/data', methods=['GET'])
def get_admin_data():
    try:
        conn = get_db()
        cursor = conn.cursor()
        
        # Retrieve active and legacy orders
        cursor.execute("SELECT * FROM orders ORDER BY id DESC")
        orders = [dict(row) for row in cursor.fetchall()]
        
        # Retrieve AI diagnostic files history
        cursor.execute("SELECT * FROM analyzed_media ORDER BY id DESC")
        media = [dict(row) for row in cursor.fetchall()]
        
        # Retrieve payments ledger
        cursor.execute("SELECT * FROM payments ORDER BY id DESC")
        payments = [dict(row) for row in cursor.fetchall()]
        
        # Retrieve registered farmers
        cursor.execute("SELECT id, name, email, farmer_id, role FROM users ORDER BY id DESC")
        users = [dict(row) for row in cursor.fetchall()]
        
        conn.close()
        return jsonify({
            "success": True,
            "orders": orders,
            "media": media,
            "payments": payments,
            "users": users
        })
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500
