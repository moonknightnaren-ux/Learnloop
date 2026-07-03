import os
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
import jwt
import datetime
from pathlib import Path
from db import get_db, init_db

APP_ROOT = Path(__file__).resolve().parent.parent

app = Flask(__name__, static_folder=str(APP_ROOT), static_url_path='')
CORS(app)

JWT_SECRET = os.environ.get('JWT_SECRET', 'dev-secret-change-me')

init_db()

def create_token(user_id, email):
    payload = {
        'id': user_id,
        'email': email,
        'exp': datetime.datetime.utcnow() + datetime.timedelta(days=7)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm='HS256')

def decode_token(token):
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=['HS256'])
    except Exception:
        return None

@app.route('/api/register', methods=['POST'])
def register():
    data = request.json or {}
    username = data.get('username')
    email = (data.get('email') or '').lower()
    password = data.get('password')
    phone = data.get('phone') or ''
    role = data.get('role') or 'student'
    if not username or not email or not password:
        return jsonify({'error': 'Missing fields'}), 400
    conn = get_db()
    cur = conn.cursor()
    cur.execute('SELECT id FROM users WHERE email=?', (email,))
    if cur.fetchone():
        return jsonify({'error': 'Email already in use'}), 409
    hashed = generate_password_hash(password)
    cur.execute('INSERT INTO users (username, email, password, phone, role) VALUES (?, ?, ?, ?, ?)', (username, email, hashed, phone, role))
    conn.commit()
    user_id = cur.lastrowid
    token = create_token(user_id, email)
    return jsonify({'user': {'id': user_id, 'username': username, 'email': email, 'phone': phone, 'role': role}, 'token': token})

@app.route('/api/login', methods=['POST'])
def login():
    data = request.json or {}
    email = (data.get('email') or '').lower()
    password = data.get('password')
    if not email or not password:
        return jsonify({'error': 'Missing fields'}), 400
    conn = get_db()
    cur = conn.cursor()
    cur.execute('SELECT id, username, email, password, phone, role FROM users WHERE email=?', (email,))
    row = cur.fetchone()
    if not row:
        return jsonify({'error': 'Invalid credentials'}), 401
    if not check_password_hash(row['password'], password):
        return jsonify({'error': 'Invalid credentials'}), 401
    token = create_token(row['id'], row['email'])
    return jsonify({'user': {'id': row['id'], 'username': row['username'], 'email': row['email'], 'phone': row.get('phone'), 'role': row.get('role')}, 'token': token})

@app.route('/api/profile', methods=['GET'])
def profile():
    auth = request.headers.get('Authorization', '')
    if not auth.startswith('Bearer '):
        return jsonify({'error': 'No token'}), 401
    token = auth.split(' ', 1)[1]
    decoded = decode_token(token)
    if not decoded:
        return jsonify({'error': 'Invalid token'}), 401
    user_id = decoded.get('id')
    conn = get_db()
    cur = conn.cursor()
    cur.execute('SELECT id, username, email, phone, role FROM users WHERE id=?', (user_id,))
    row = cur.fetchone()
    if not row:
        return jsonify({'error': 'Not found'}), 404
    return jsonify({'user': {'id': row['id'], 'username': row['username'], 'email': row['email'], 'phone': row.get('phone'), 'role': row.get('role')}})

@app.route('/')
def index():
    return app.send_static_file('index.html')

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    print('Starting Flask server on port', port)
    app.run(host='0.0.0.0', port=port)
