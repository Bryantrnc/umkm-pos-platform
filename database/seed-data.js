/**
 * Data Uji Realistis UMKM (>= 20 Produk + Akun Ter-Hash + Sample Transaksi)
 * PIC: I Gede Nada Arsana (42430011) - WP 7.2.1
 */
const bcrypt = require('../backend/node_modules/bcryptjs');

function getDaysAgoISO(daysAgo, hour) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour || 10, 15, 0, 0);
  return d.toISOString();
}

function getDateOnly(daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return y + '-' + m + '-' + day;
}

function createInitialData() {
  const adminHash = bcrypt.hashSync('admin123', 10);
  const kasirHash = bcrypt.hashSync('kasir123', 10);

  return {
    meta: {
      app_name: 'UMKM POS MVP',
      version: '1.0.0',
      last_seeded: new Date().toISOString()
    },
    users: [
      {
        id: 1,
        username: 'admin',
        full_name: 'I Gede Nada Arsana',
        password_hash: adminHash,
        role: 'Admin',
        created_at: getDaysAgoISO(10, 8)
      },
      {
        id: 2,
        username: 'kasir',
        full_name: 'Bryan Terence',
        password_hash: kasirHash,
        role: 'Kasir',
        created_at: getDaysAgoISO(10, 8)
      }
    ],
    product_categories: [
      { id: 1, name: 'Kopi' },
      { id: 2, name: 'Non-Kopi' },
      { id: 3, name: 'Makanan Berat' },
      { id: 4, name: 'Camilan' }
    ],
    products: [
      { id: 1, sku: 'KOP-001', category_id: 1, name: 'Es Kopi Susu Gula Aren', price: 18000, stock: 42 },
      { id: 2, sku: 'KOP-002', category_id: 1, name: 'Iced Americano', price: 15000, stock: 35 },
      { id: 3, sku: 'KOP-003', category_id: 1, name: 'Cappuccino Panas', price: 20000, stock: 28 },
      { id: 4, sku: 'KOP-004', category_id: 1, name: 'Caramel Macchiato', price: 24000, stock: 19 },
      { id: 5, sku: 'KOP-005', category_id: 1, name: 'Kopi Tubruk Bali', price: 12000, stock: 50 },
      { id: 6, sku: 'KOP-006', category_id: 1, name: 'Hazelnut Latte', price: 22000, stock: 4 },
      { id: 7, sku: 'NON-001', category_id: 2, name: 'Matcha Latte', price: 22000, stock: 25 },
      { id: 8, sku: 'NON-002', category_id: 2, name: 'Thai Tea Original', price: 15000, stock: 30 },
      { id: 9, sku: 'NON-003', category_id: 2, name: 'Es Lemon Tea', price: 12000, stock: 45 },
      { id: 10, sku: 'NON-004', category_id: 2, name: 'Red Velvet Latte', price: 23000, stock: 18 },
      { id: 11, sku: 'NON-005', category_id: 2, name: 'Es Jeruk Peras', price: 10000, stock: 40 },
      { id: 12, sku: 'NON-006', category_id: 2, name: 'Air Mineral 600ml', price: 5000, stock: 60 },
      { id: 13, sku: 'MKN-001', category_id: 3, name: 'Nasi Goreng Kampung', price: 25000, stock: 20 },
      { id: 14, sku: 'MKN-002', category_id: 3, name: 'Ayam Geprek Sambal Matah', price: 24000, stock: 16 },
      { id: 15, sku: 'MKN-003', category_id: 3, name: 'Rice Bowl Ayam Teriyaki', price: 28000, stock: 14 },
      { id: 16, sku: 'MKN-004', category_id: 3, name: 'Mie Goreng Jawa Spesial', price: 22000, stock: 22 },
      { id: 17, sku: 'MKN-005', category_id: 3, name: 'Nasi Soto Ayam Lamongan', price: 23000, stock: 5 },
      { id: 18, sku: 'CML-001', category_id: 4, name: 'Kentang Goreng Crispy', price: 15000, stock: 32 },
      { id: 19, sku: 'CML-002', category_id: 4, name: 'Roti Bakar Cokelat Keju', price: 18000, stock: 24 },
      { id: 20, sku: 'CML-003', category_id: 4, name: 'Pisang Goreng Keju Susu', price: 16000, stock: 3 },
      { id: 21, sku: 'CML-004', category_id: 4, name: 'Dimsum Ayam (4 pcs)', price: 20000, stock: 26 },
      { id: 22, sku: 'CML-005', category_id: 4, name: 'Croissant Butter', price: 19000, stock: 12 }
    ],
    stock_logs: [
      { id: 1, product_id: 1, type: 'IN', qty: 50, stock_before: 0, stock_after: 50, note: 'Stok awal pembukaan', user_id: 1, created_at: getDaysAgoISO(3, 8) },
      { id: 2, product_id: 13, type: 'IN', qty: 25, stock_before: 0, stock_after: 25, note: 'Stok awal bahan dapur', user_id: 1, created_at: getDaysAgoISO(3, 8) }
    ],
    transactions: [
      { id: 1, invoice_no: 'TRX-20261215-0001', cashier_id: 2, total_amount: 61000, paid_amount: 100000, change_amount: 39000, payment_method: 'Tunai', created_at: getDaysAgoISO(2, 11) },
      { id: 2, invoice_no: 'TRX-20261216-0002', cashier_id: 2, total_amount: 72000, paid_amount: 75000, change_amount: 3000, payment_method: 'Tunai', created_at: getDaysAgoISO(1, 14) },
      { id: 3, invoice_no: 'TRX-20261217-0003', cashier_id: 2, total_amount: 58000, paid_amount: 60000, change_amount: 2000, payment_method: 'QRIS', created_at: getDaysAgoISO(0, 10) }
    ],
    transaction_details: [
      { id: 1, transaction_id: 1, product_id: 1, product_name: 'Es Kopi Susu Gula Aren', unit_price: 18000, qty: 2, subtotal: 36000 },
      { id: 2, transaction_id: 1, product_id: 13, product_name: 'Nasi Goreng Kampung', unit_price: 25000, qty: 1, subtotal: 25000 },
      { id: 3, transaction_id: 2, product_id: 14, product_name: 'Ayam Geprek Sambal Matah', unit_price: 24000, qty: 2, subtotal: 48000 },
      { id: 4, transaction_id: 2, product_id: 9, product_name: 'Es Lemon Tea', unit_price: 12000, qty: 2, subtotal: 24000 },
      { id: 5, transaction_id: 3, product_id: 7, product_name: 'Matcha Latte', unit_price: 22000, qty: 1, subtotal: 22000 },
      { id: 6, transaction_id: 3, product_id: 1, product_name: 'Es Kopi Susu Gula Aren', unit_price: 18000, qty: 2, subtotal: 36000 }
    ],
    expense_categories: [
      { id: 1, name: 'Bahan Baku' },
      { id: 2, name: 'Operasional' },
      { id: 3, name: 'Listrik & Air' },
      { id: 4, name: 'Kemasan & Cup' }
    ],
    expenses: [
      { id: 1, category_id: 1, description: 'Belanja biji kopi arabika 1kg & susu UHT', amount: 185000, expense_date: getDateOnly(2), recorded_by: 1, created_at: getDaysAgoISO(2, 9) },
      { id: 2, category_id: 4, description: 'Beli cup plastik 16oz & sedotan 2 pack', amount: 65000, expense_date: getDateOnly(1), recorded_by: 1, created_at: getDaysAgoISO(1, 9) },
      { id: 3, category_id: 1, description: 'Beli es batu kristal & bahan sambal matah', amount: 45000, expense_date: getDateOnly(0), recorded_by: 1, created_at: getDaysAgoISO(0, 8) }
    ]
  };
}

module.exports = { createInitialData };
