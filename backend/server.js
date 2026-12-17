/**
 * API Gateway & Server Utama UMKM POS
 * PIC: Bryan Terence (42430044) - WP 3.2.3 & 4.1.1
 */
const express = require('express');
const cors = require('cors');
const path = require('path');

const authRoutes = require('./services/auth/auth.routes');
const productRoutes = require('./services/products/product.routes');
const stockRoutes = require('./services/stock/stock.routes');
const transactionRoutes = require('./services/transactions/transaction.routes');
const expenseRoutes = require('./services/expenses/expense.routes');
const reportRoutes = require('./services/reports/report.routes');
const backupRoutes = require('./services/system/backup.routes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '5mb' }));

// Routing Microservices API
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/stock', stockRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/system', backupRoutes);

// Sajikan folder Frontend secara statis agar langsung bisa diakses di http://localhost:3000
app.use(express.static(path.join(__dirname, '../frontend')));

// Global Error Handler (WP 5.2.4)
app.use(function (err, req, res, next) {
  console.error('[SERVER ERROR]', err);
  res.status(500).json({ message: 'Terjadi kesalahan internal pada server.' });
});

app.listen(PORT, function () {
  console.log('====================================================');
  console.log(' UMKM POS Platform aktif di http://localhost:' + PORT);
  console.log(' Akun Admin : admin / admin123');
  console.log(' Akun Kasir : kasir / kasir123');
  console.log('====================================================');
});
