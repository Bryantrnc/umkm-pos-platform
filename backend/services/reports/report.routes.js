/**
 * Report Service - Agregasi Penjualan Periodik, Laba Sederhana & Dashboard
 * PIC: Bryan Terence (42430044) - WP 5.1.1 & 5.1.3 (REQ-F-07 & REQ-F-09)
 */
const express = require('express');
const { readDB } = require('../../config/db');
const { authenticate } = require('../../middleware/auth.middleware');
const { authorize } = require('../../middleware/rbac.middleware');

const router = express.Router();

function formatLocalDate(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return y + '-' + m + '-' + d;
}

function getDateFromISO(isoStr) {
  return formatLocalDate(new Date(isoStr));
}

// Dashboard Ringkas Hari Ini (Admin & Kasir)
router.get('/dashboard', authenticate, function (req, res) {
  const db = readDB();
  const today = formatLocalDate(new Date());

  const todayTrx = db.transactions.filter(function (t) { return getDateFromISO(t.created_at) === today; });
  const todayExp = db.expenses.filter(function (e) { return e.expense_date === today; });

  const todayRevenue = todayTrx.reduce(function (s, t) { return s + t.total_amount; }, 0);
  const todayExpense = todayExp.reduce(function (s, e) { return s + e.amount; }, 0);
  const lowStock = db.products.filter(function (p) { return p.stock <= 5; }).sort(function (a, b) { return a.stock - b.stock; });

  // Grafik 7 hari terakhir
  const chart = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = formatLocalDate(d);
    const rev = db.transactions
      .filter(function (t) { return getDateFromISO(t.created_at) === key; })
      .reduce(function (s, t) { return s + t.total_amount; }, 0);
    chart.push({
      date: key,
      label: key.slice(5),
      revenue: rev
    });
  }

  return res.json({
    today: today,
    today_revenue: todayRevenue,
    today_transactions: todayTrx.length,
    today_expense: todayExpense,
    today_profit: todayRevenue - todayExpense,
    total_products: db.products.length,
    low_stock_products: lowStock,
    chart_7_days: chart
  });
});

// Laporan Lengkap Periodik & Penghasilan vs Pengeluaran (Khusus Admin)
router.get('/summary', authenticate, authorize('Admin'), function (req, res) {
  const db = readDB();
  const period = req.query.period || 'daily'; // daily | weekly | monthly
  const refDateStr = req.query.date || formatLocalDate(new Date());
  const refDate = new Date(refDateStr + 'T12:00:00');

  let startStr = refDateStr;
  let endStr = refDateStr;

  if (period === 'weekly') {
    const startD = new Date(refDate);
    startD.setDate(startD.getDate() - 6);
    startStr = formatLocalDate(startD);
    endStr = formatLocalDate(refDate);
  } else if (period === 'monthly') {
    const y = refDate.getFullYear();
    const m = String(refDate.getMonth() + 1).padStart(2, '0');
    startStr = y + '-' + m + '-01';
    const lastDay = new Date(y, refDate.getMonth() + 1, 0).getDate();
    endStr = y + '-' + m + '-' + String(lastDay).padStart(2, '0');
  }

  const userMap = {};
  const expCatMap = {};
  db.users.forEach(function (u) { userMap[u.id] = u.full_name; });
  db.expense_categories.forEach(function (c) { expCatMap[c.id] = c.name; });

  const filteredTrx = db.transactions
    .filter(function (t) {
      const d = getDateFromISO(t.created_at);
      return d >= startStr && d <= endStr;
    })
    .map(function (t) {
      const itemsCount = db.transaction_details
        .filter(function (d) { return d.transaction_id === t.id; })
        .reduce(function (s, d) { return s + d.qty; }, 0);
      return Object.assign({}, t, {
        cashier_name: userMap[t.cashier_id] || '-',
        items_count: itemsCount
      });
    })
    .sort(function (a, b) { return b.id - a.id; });

  const filteredExp = db.expenses
    .filter(function (e) { return e.expense_date >= startStr && e.expense_date <= endStr; })
    .map(function (e) {
      return Object.assign({}, e, {
        category_name: expCatMap[e.category_id] || 'Lainnya',
        recorder_name: userMap[e.recorded_by] || 'Admin'
      });
    });

  const totalRevenue = filteredTrx.reduce(function (s, t) { return s + t.total_amount; }, 0);
  const totalExpense = filteredExp.reduce(function (s, e) { return s + e.amount; }, 0);

  return res.json({
    period: period,
    range: { start: startStr, end: endStr },
    total_revenue: totalRevenue,
    total_expense: totalExpense,
    net_profit: totalRevenue - totalExpense,
    transaction_count: filteredTrx.length,
    transactions: filteredTrx,
    expenses: filteredExp
  });
});

module.exports = router;
