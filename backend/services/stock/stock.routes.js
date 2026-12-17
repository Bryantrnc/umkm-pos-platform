/**
 * Stock Service - Monitoring Persediaan & Restock Admin (REQ-F-05)
 * PIC: I Gede Nada Arsana (42430011) - WP 4.2.3
 */
const express = require('express');
const { readDB, runAtomicTransaction, nextId } = require('../../config/db');
const { authenticate } = require('../../middleware/auth.middleware');
const { authorize } = require('../../middleware/rbac.middleware');

const router = express.Router();

router.get('/', authenticate, authorize('Admin'), function (req, res) {
  const db = readDB();
  const catMap = {};
  const prodMap = {};
  const userMap = {};

  db.product_categories.forEach(function (c) { catMap[c.id] = c.name; });
  db.products.forEach(function (p) { prodMap[p.id] = p.name; });
  db.users.forEach(function (u) { userMap[u.id] = u.full_name; });

  const products = db.products.map(function (p) {
    return Object.assign({}, p, {
      category_name: catMap[p.category_id] || 'Umum',
      is_low: p.stock <= 5
    });
  }).sort(function (a, b) { return a.stock - b.stock; });

  const logs = db.stock_logs.slice().reverse().slice(0, 50).map(function (l) {
    return Object.assign({}, l, {
      product_name: prodMap[l.product_id] || ('Produk #' + l.product_id),
      user_name: userMap[l.user_id] || 'Sistem'
    });
  });

  return res.json({
    products: products,
    logs: logs,
    low_stock_count: products.filter(function (p) { return p.is_low; }).length
  });
});

router.post('/restock', authenticate, authorize('Admin'), function (req, res) {
  const product_id = Number(req.body.product_id);
  const qty = Number(req.body.qty);
  const note = String(req.body.note || 'Restock berkala Admin').trim();

  if (!Number.isInteger(qty) || qty <= 0) {
    return res.status(400).json({ message: 'Jumlah restock harus bilangan bulat lebih dari 0.' });
  }

  try {
    const result = runAtomicTransaction(function (db) {
      const product = db.products.find(function (p) { return p.id === product_id; });
      if (!product) throw new Error('Produk tidak ditemukan.');

      const before = product.stock;
      product.stock = before + qty;

      const log = {
        id: nextId(db.stock_logs),
        product_id: product.id,
        type: 'IN',
        qty: qty,
        stock_before: before,
        stock_after: product.stock,
        note: note,
        user_id: req.user.id,
        created_at: new Date().toISOString()
      };
      db.stock_logs.push(log);
      return { product: product, log: log };
    });

    return res.json({
      message: 'Restock berhasil. Stok ' + result.product.name + ' sekarang ' + result.product.stock + '.',
      data: result
    });
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

module.exports = router;
