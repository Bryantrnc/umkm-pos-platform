/**
 * Auth Service - Login, Verifikasi Bcrypt Hash & Profil Sesi
 * PIC: Bryan Terence (42430044) - WP 4.1.2
 */
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { readDB } = require('../../config/db');
const { authenticate, JWT_SECRET } = require('../../middleware/auth.middleware');

const router = express.Router();

router.post('/login', function (req, res) {
  const username = String(req.body.username || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (!username || !password) {
    return res.status(400).json({ message: 'Username dan kata sandi wajib diisi.' });
  }

  const db = readDB();
  const user = db.users.find(function (u) { return u.username.toLowerCase() === username; });

  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ message: 'Username atau kata sandi salah.' });
  }

  const payload = {
    id: user.id,
    username: user.username,
    full_name: user.full_name,
    role: user.role
  };

  const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '12h' });

  return res.json({
    message: 'Login berhasil.',
    token: token,
    user: payload
  });
});

router.get('/me', authenticate, function (req, res) {
  return res.json({ user: req.user });
});

module.exports = router;
