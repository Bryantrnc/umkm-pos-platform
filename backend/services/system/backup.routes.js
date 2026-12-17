/**
 * System Service - Backup & Restore Database JSON (WP 5.2.4)
 * PIC: I Gede Nada Arsana (42430011)
 */
const express = require('express');
const { readDB, writeDB } = require('../../config/db');
const { authenticate } = require('../../middleware/auth.middleware');
const { authorize } = require('../../middleware/rbac.middleware');

const router = express.Router();

router.get('/backup', authenticate, authorize('Admin'), function (req, res) {
  const db = readDB();
  const stamp = new Date().toISOString().slice(0, 10);
  res.setHeader('Content-Disposition', 'attachment; filename="backup-umkm-pos-' + stamp + '.json"');
  res.setHeader('Content-Type', 'application/json');
  return res.send(JSON.stringify(db, null, 2));
});

router.post('/restore', authenticate, authorize('Admin'), function (req, res) {
  const data = req.body;
  const requiredKeys = ['users', 'product_categories', 'products', 'transactions', 'transaction_details', 'expense_categories', 'expenses'];

  for (let i = 0; i < requiredKeys.length; i++) {
    if (!data || !Array.isArray(data[requiredKeys[i]])) {
      return res.status(400).json({ message: 'Format file backup tidak valid (kolom "' + requiredKeys[i] + '" hilang).' });
    }
  }

  writeDB(data);
  return res.json({ message: 'Restore database berhasil dilakukan.' });
});

module.exports = router;
