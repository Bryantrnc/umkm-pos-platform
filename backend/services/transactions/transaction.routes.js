/**
 * Transaction Service - Simpan Transaksi Unik & Potong Stok Otomatis Atomik
 * PIC: Bryan Terence (42430044) - WP 4.1.5 & 4.2.2 (REQ-F-04, F-05, F-06, NF-04)
 */
const express = require('express');
const { readDB, runAtomicTransaction, nextId } = require('../../config/db');
const { authenticate } = require('../../middleware/auth.middleware');

const router = express.Router();

function generateInvoiceNo(trxId) {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return 'TRX-' + y + m + day + '-' + String(trxId).padStart(4, '0');
}

router.post('/', authenticate, function (req, res) {
  const items = Array.isArray(req.body.items) ? req.body.items : [];
  const paid_amount = Number(req.body.paid_amount);
  const payment_method = String(req.body.payment_method || 'Tunai');

  if (items.length === 0) {
    return res.status(400).json({ message: 'Keranjang belanja masih kosong.' });
  }
  if (!Number.isFinite(paid_amount) || paid_amount < 0) {
    return res.status(400).json({ message: 'Nominal pembayaran tidak valid.' });
  }

  try {
    const output = runAtomicTransaction(function (db) {
      let total_amount = 0;
      const preparedItems = [];

      // FASE 1: Validasi seluruh item & stok sebelum melakukan mutasi apa pun (Atomik)
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const qty = Number(item.qty);
        if (!Number.isInteger(qty) || qty <= 0) {
          throw new Error('Jumlah beli setiap produk harus lebih dari 0.');
        }

        const product = db.products.find(function (p) { return p.id === Number(item.product_id); });
        if (!product) {
          throw new Error('Produk dengan ID ' + item.product_id + ' tidak ditemukan.');
        }
        if (product.stock < qty) {
          throw new Error('Stok "' + product.name + '" tidak mencukupi (sisa: ' + product.stock + ', diminta: ' + qty + '). Transaksi dibatalkan.');
        }

        const subtotal = product.price * qty;
        total_amount += subtotal;
        preparedItems.push({ product: product, qty: qty, subtotal: subtotal });
      }

      // FASE 2: Validasi pembayaran kurang (REQ-F-04)
      if (paid_amount < total_amount) {
        throw new Error('Pembayaran kurang! Total Rp' + total_amount.toLocaleString('id-ID') + ', dibayar Rp' + paid_amount.toLocaleString('id-ID') + '.');
      }

      // FASE 3: Simpan header, detail, dan potong stok dalam satu transaksi atomik
      const trxId = nextId(db.transactions);
      const invoiceNo = generateInvoiceNo(trxId);
      const nowISO = new Date().toISOString();

      const trxHeader = {
        id: trxId,
        invoice_no: invoiceNo,
        cashier_id: req.user.id,
        total_amount: total_amount,
        paid_amount: paid_amount,
        change_amount: paid_amount - total_amount,
        payment_method: payment_method,
        created_at: nowISO
      };
      db.transactions.push(trxHeader);

      const savedDetails = [];
      preparedItems.forEach(function (entry) {
        const before = entry.product.stock;
        entry.product.stock = before - entry.qty;

        const detail = {
          id: nextId(db.transaction_details),
          transaction_id: trxId,
          product_id: entry.product.id,
          product_name: entry.product.name,
          unit_price: entry.product.price,
          qty: entry.qty,
          subtotal: entry.subtotal
        };
        db.transaction_details.push(detail);
        savedDetails.push(detail);

        db.stock_logs.push({
          id: nextId(db.stock_logs),
          product_id: entry.product.id,
          type: 'OUT',
          qty: entry.qty,
          stock_before: before,
          stock_after: entry.product.stock,
          note: 'Penjualan ' + invoiceNo,
          user_id: req.user.id,
          created_at: nowISO
        });
      });

      return {
        transaction: Object.assign({}, trxHeader, { cashier_name: req.user.full_name }),
        details: savedDetails
      };
    });

    return res.status(201).json({
      message: 'Transaksi berhasil disimpan dan stok otomatis diperbarui.',
      transaction: output.transaction,
      details: output.details
    });
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

router.get('/:id', authenticate, function (req, res) {
  const id = Number(req.params.id);
  const db = readDB();
  const trx = db.transactions.find(function (t) { return t.id === id; });
  if (!trx) return res.status(404).json({ message: 'Transaksi tidak ditemukan.' });

  const cashier = db.users.find(function (u) { return u.id === trx.cashier_id; });
  const details = db.transaction_details.filter(function (d) { return d.transaction_id === id; });

  return res.json({
    transaction: Object.assign({}, trx, { cashier_name: cashier ? cashier.full_name : '-' }),
    details: details
  });
});

module.exports = router;
