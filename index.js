const express = require('express');
const path = require('path');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';

app.use(cors());
app.use(express.json());

// Serve static client (one directory up)
app.use(express.static(path.resolve(__dirname, '..')));

function createToken(user){
  return jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
}

app.post('/api/register', async (req, res) => {
  try{
    const { username, email, password } = req.body;
    if(!username || !email || !password) return res.status(400).json({ error: 'Missing fields' });
    // check existing
    db.get('SELECT id FROM users WHERE email = ?', [email.toLowerCase()], (err, row) => {
      if(err) return res.status(500).json({ error: 'DB error' });
      if(row) return res.status(409).json({ error: 'Email already in use' });
      const hashed = bcrypt.hashSync(password, 10);
      const stmt = db.prepare('INSERT INTO users (username, email, password) VALUES (?, ?, ?)');
      stmt.run(username, email.toLowerCase(), hashed, function(err){
        if(err) return res.status(500).json({ error: 'DB insert error' });
        const user = { id: this.lastID, username, email: email.toLowerCase() };
        const token = createToken(user);
        res.json({ user, token });
      });
    });
  }catch(e){
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  if(!email || !password) return res.status(400).json({ error: 'Missing fields' });
  db.get('SELECT id, username, email, password FROM users WHERE email = ?', [email.toLowerCase()], (err, row) => {
    if(err) return res.status(500).json({ error: 'DB error' });
    if(!row) return res.status(401).json({ error: 'Invalid credentials' });
    const ok = bcrypt.compareSync(password, row.password);
    if(!ok) return res.status(401).json({ error: 'Invalid credentials' });
    const user = { id: row.id, username: row.username, email: row.email };
    const token = createToken(user);
    res.json({ user, token });
  });
});

function authMiddleware(req, res, next){
  const auth = req.headers.authorization;
  if(!auth) return res.status(401).json({ error: 'No auth' });
  const parts = auth.split(' ');
  if(parts.length !== 2) return res.status(401).json({ error: 'Invalid auth' });
  const token = parts[1];
  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if(err) return res.status(401).json({ error: 'Invalid token' });
    req.user = decoded;
    next();
  });
}

app.get('/api/profile', authMiddleware, (req, res) => {
  const id = req.user.id;
  db.get('SELECT id, username, email FROM users WHERE id = ?', [id], (err, row) => {
    if(err) return res.status(500).json({ error: 'DB error' });
    if(!row) return res.status(404).json({ error: 'Not found' });
    res.json({ user: row });
  });
});

app.listen(PORT, ()=>{
  console.log(`LearnLoop server running on http://localhost:${PORT}`);
});
