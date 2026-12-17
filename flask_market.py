import sqlite3
import random
from flask import Blueprint, request, jsonify

market_bp = Blueprint('market', __name__)
DB_PATH = 'database.db'

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

@market_bp.route('/products', methods=['GET'])
def get_products():
    try:
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM products WHERE category = 'Seeds'")
        products = [dict(row) for row in cursor.fetchall()]
        
        # Populate catalog seeds if empty
        if not products:
            default_products = [
                ("Premium Wheat Seeds", "Seeds", 45.00, 4.8, "/images/products/1.jpg", "Bestseller"),
                ("Organic Corn Seeds", "Seeds", 38.50, 4.6, "/images/products/2.jpg", None),
                ("Tomato (Hybrid) Seeds", "Seeds", 12.00, 4.9, "/images/products/3.jpg", "New"),
                ("Sunflower Seeds", "Seeds", 15.00, 4.4, "/images/products/5.jpg", None)
            ]
            for p in default_products:
                cursor.execute(
                    "INSERT INTO products (name, category, price, rating, image, tag) VALUES (?, ?, ?, ?, ?, ?)",
                    p
                )
            conn.commit()
            cursor.execute("SELECT * FROM products")
            products = [dict(row) for row in cursor.fetchall()]
            
        conn.close()
        return jsonify(products)
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

@market_bp.route('/order', methods=['POST'])
def create_order():
    data = request.get_json() or {}
    user_id = data.get('userId') or 'CS-GUEST'
    cart = data.get('cart') or []
    total = data.get('total') or 0.0
    payment_method = data.get('paymentMethod') or 'Card'
    
    if not cart:
        return jsonify({"success": False, "error": "Cart is empty"}), 400
        
    try:
        conn = get_db()
        cursor = conn.cursor()
        
        # Insert new order
        order_id_str = 'ORD-' + str(random.randint(100000, 999999))
        # Find product names
        items_summary = ", ".join([p.get('name', 'Product') for p in cart])
        
        cursor.execute(
            "INSERT INTO orders (order_id, customer, item, amount, status, date) VALUES (?, ?, ?, ?, ?, date('now'))",
            (order_id_str, user_id, items_summary[:100], total, 'Placed')
        )
        
        # Insert payment details
        txn_id = 'TXN-' + str(random.randint(1000000, 9999999))
        status = 'Success' if payment_method in ['Card', 'UPI'] else 'Pending'
        
        cursor.execute(
            "INSERT INTO payments (txn_id, order_id, amount, method, status, date) VALUES (?, ?, ?, ?, ?, date('now'))",
            (txn_id, order_id_str, total, payment_method, status)
        )
        
        conn.commit()
        conn.close()
        
        return jsonify({
            "success": True, 
            "orderId": order_id_str, 
            "transactionId": txn_id
        })
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500
