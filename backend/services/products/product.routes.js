/**
 * Product Service - CRUD Produk & Kategori (REQ-F-02)
 * PIC: I Gede Nada Arsana (42430011) - WP 4.2.1
 */
const express = require('express');
const { readDB, runAtomicTransaction, nextId } = require('../../config/db');
const { authenticate } = require('../../middleware/auth.middleware');
const { authorize } = require('../../middleware/rbac.middleware');

const router = express.Router();

// Admin & Kasir boleh melihat daftar produk (untuk katalog Kasir)
router.get('/', authenticate, function (req, res) {
  const db = readDB();
  const catMap = {};
  db.product_categories.forEach(function (c) { catMap[c.id] = c.name; });

  const products = db.products.map(function (p) {
    return Object.assign({}, p, { category_name: catMap[p.category_id] || 'Umum' });
  });

  return res.json({
    categories: db.product_categories,
    products: products
  });
});

// Tambah Kategori (Admin)
router.post('/categories', authenticate, authorize('Admin'), function (req, res) {
  const name = String(req.body.name || '').trim();
  if (!name) return res.status(400).json({ message: 'Nama kategori wajib diisi.' });

  try {
    const created = runAtomicTransaction(function (db) {
      const exists = db.product_categories.some(function (c) {
        return c.name.toLowerCase() === name.toLowerCase();
      });
      if (exists) throw new Error('Kategori sudah terdaftar.');

      const cat = { id: nextId(db.product_categories), name: name };
      db.product_categories.push(cat);
      return cat;
    });
    return res.status(201).json({ message: 'Kategori berhasil ditambahkan.', category: created });
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

// Tambah Produk (Admin)
router.post('/', authenticate, authorize('Admin'), function (req, res) {
  const name = String(req.body.name || '').trim();
  const sku = String(req.body.sku || '').trim().toUpperCase();
  const category_id = Number(req.body.category_id);
  const price = Number(req.body.price);
  const stock = Number(req.body.stock);

  if (!name) return res.status(400).json({ message: 'Nama produk wajib diisi.' });
  if (!Number.isFinite(price) || price < 0) return res.status(400).json({ message: 'Harga jual tidak boleh negatif.' });
  if (!Number.isInteger(stock) || stock < 0) return res.status(400).json({ message: 'Stok awal harus bilangan bulat >= 0.' });

  try {
    const created = runAtomicTransaction(function (db) {
      const cat = db.product_categories.find(function (c) { return c.id === category_id; });
      if (!cat) throw new Error('Kategori produk tidak valid.');

      const newId = nextId(db.products);
      const finalSku = sku || ('PRD-' + String(newId).padStart(3, '0'));
      const product = {
        id: newId,
        sku: finalSku,
        category_id: category_id,
        name: name,
        price: price,
        stock: stock
      };
      db.products.push(product);

      if (stock > 0) {
        db.stock_logs.push({
          id: nextId(db.stock_logs),
          product_id: newId,
          type: 'IN',
          qty: stock,
          stock_before: 0,
          stock_after: stock,
          note: 'Stok awal produk baru',
          user_id: req.user.id,
          created_at: new Date().toISOString()
        });
      }
      return product;
    });
    return res.status(201).json({ message: 'Produk berhasil ditambahkan.', product: created });
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

// Edit Produk (Admin)
router.put('/:id', authenticate, authorize('Admin'), function (req, res) {
  const id = Number(req.params.id);
  const name = String(req.body.name || '').trim();
  const sku = String(req.body.sku || '').trim().toUpperCase();
  const category_id = Number(req.body.category_id);
  const price = Number(req.body.price);
  const stock = Number(req.body.stock);

  if (!name) return res.status(400).json({ message: 'Nama produk wajib diisi.' });
  if (!Number.isFinite(price) || price < 0) return res.status(400).json({ message: 'Harga tidak boleh negatif.' });
  if (!Number.isInteger(stock) || stock < 0) return res.status(400).json({ message: 'Stok tidak boleh negatif.' });

  try {
    const updated = runAtomicTransaction(function (db) {
      const idx = db.products.findIndex(function (p) { return p.id === id; });
      if (idx === -1) throw new Error('Produk tidak ditemukan.');

      db.products[idx] = Object.assign({}, db.products[idx], {
        sku: sku || db.products[idx].sku,
        name: name,
        category_id: category_id,
        price: price,
        stock: stock
      });
      return db.products[idx];
    });
    return res.json({ message: 'Produk berhasil diperbarui.', product: updated });
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

// Hapus Produk (Admin)
router.delete('/:id', authenticate, authorize('Admin'), function (req, res) {
  const id = Number(req.params.id);
  try {
    runAtomicTransaction(function (db) {
      const idx = db.products.findIndex(function (p) { return p.id === id; });
      if (idx === -1) throw new Error('Produk tidak ditemukan.');
      db.products.splice(idx, 1);
    });
    return res.json({ message: 'Produk berhasil dihapus.' });
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

module.exports = router;
