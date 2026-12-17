/**
 * Expense Service - Master Kategori & Pencatatan Pengeluaran Harian (REQ-F-08)
 * PIC: I Gede Nada Arsana (42430011) - WP 4.3.1 & 4.3.2
 */
const express = require('express');
const { readDB, runAtomicTransaction, nextId } = require('../../config/db');
const { authenticate } = require('../../middleware/auth.middleware');
const { authorize } = require('../../middleware/rbac.middleware');

const router = express.Router();

router.get('/categories', authenticate, authorize('Admin'), function (req, res) {
  const db = readDB();
  const categories = db.expense_categories.map(function (c) {
    const count = db.expenses.filter(function (e) { return e.category_id === c.id; }).length;
    return Object.assign({}, c, { usage_count: count });
  });
  return res.json({ categories: categories });
});

router.post('/categories', authenticate, authorize('Admin'), function (req, res) {
  const name = String(req.body.name || '').trim();
  if (!name) return res.status(400).json({ message: 'Nama kategori pengeluaran wajib diisi.' });

  try {
    const created = runAtomicTransaction(function (db) {
      const exists = db.expense_categories.some(function (c) {
        return c.name.toLowerCase() === name.toLowerCase();
      });
      if (exists) throw new Error('Kategori pengeluaran sudah ada.');

      const cat = { id: nextId(db.expense_categories), name: name };
      db.expense_categories.push(cat);
      return cat;
    });
    return res.status(201).json({ message: 'Kategori berhasil ditambahkan.', category: created });
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

// Kategori terpakai tidak boleh dihapus (Kriteria Penerimaan WP 4.3.1)
router.delete('/categories/:id', authenticate, authorize('Admin'), function (req, res) {
  const id = Number(req.params.id);
  try {
    runAtomicTransaction(function (db) {
      const used = db.expenses.some(function (e) { return e.category_id === id; });
      if (used) throw new Error('Kategori tidak dapat dihapus karena sudah dipakai pada catatan pengeluaran.');

      const idx = db.expense_categories.findIndex(function (c) { return c.id === id; });
      if (idx === -1) throw new Error('Kategori tidak ditemukan.');
      db.expense_categories.splice(idx, 1);
    });
    return res.json({ message: 'Kategori berhasil dihapus.' });
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

router.get('/', authenticate, authorize('Admin'), function (req, res) {
  const db = readDB();
  const start = req.query.start || '';
  const end = req.query.end || '';
  const catMap = {};
  const userMap = {};

  db.expense_categories.forEach(function (c) { catMap[c.id] = c.name; });
  db.users.forEach(function (u) { userMap[u.id] = u.full_name; });

  let list = db.expenses.map(function (e) {
    return Object.assign({}, e, {
      category_name: catMap[e.category_id] || 'Lainnya',
      recorder_name: userMap[e.recorded_by] || 'Admin'
    });
  });

  if (start) list = list.filter(function (e) { return e.expense_date >= start; });
  if (end) list = list.filter(function (e) { return e.expense_date <= end; });

  list.sort(function (a, b) { return b.expense_date.localeCompare(a.expense_date) || b.id - a.id; });
  const total = list.reduce(function (sum, e) { return sum + e.amount; }, 0);

  return res.json({ expenses: list, total: total });
});

router.post('/', authenticate, authorize('Admin'), function (req, res) {
  const category_id = Number(req.body.category_id);
  const description = String(req.body.description || '').trim();
  const amount = Number(req.body.amount);
  const expense_date = String(req.body.expense_date || '').trim();

  if (!description) return res.status(400).json({ message: 'Deskripsi pengeluaran wajib diisi.' });
  if (!Number.isFinite(amount) || amount <= 0) return res.status(400).json({ message: 'Nominal pengeluaran harus lebih dari 0.' });
  if (!expense_date) return res.status(400).json({ message: 'Tanggal pengeluaran wajib diisi.' });

  try {
    const created = runAtomicTransaction(function (db) {
      const cat = db.expense_categories.find(function (c) { return c.id === category_id; });
      if (!cat) throw new Error('Kategori pengeluaran tidak valid.');

      const item = {
        id: nextId(db.expenses),
        category_id: category_id,
        description: description,
        amount: amount,
        expense_date: expense_date,
        recorded_by: req.user.id,
        created_at: new Date().toISOString()
      };
      db.expenses.push(item);
      return item;
    });
    return res.status(201).json({ message: 'Pengeluaran harian tercatat.', expense: created });
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

router.delete('/:id', authenticate, authorize('Admin'), function (req, res) {
  const id = Number(req.params.id);
  try {
    runAtomicTransaction(function (db) {
      const idx = db.expenses.findIndex(function (e) { return e.id === id; });
      if (idx === -1) throw new Error('Data pengeluaran tidak ditemukan.');
      db.expenses.splice(idx, 1);
    });
    return res.json({ message: 'Catatan pengeluaran dihapus.' });
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

module.exports = router;
