/**
 * Engine Penyimpanan Relasional JSON dengan Transaksi Atomik & Backup/Restore
 * PIC: Bryan Terence (42430044) - WP 4.1.1 & 4.2.2
 */
const fs = require('fs');
const path = require('path');
const { createInitialData } = require('../../database/seed-data');

const DB_FILE = path.join(__dirname, '../../database/umkm_pos_data.json');

function ensureDB() {
  if (!fs.existsSync(DB_FILE)) {
    const initial = createInitialData();
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf8');
  }
}

function readDB() {
  ensureDB();
  const raw = fs.readFileSync(DB_FILE, 'utf8');
  return JSON.parse(raw);
}

function writeDB(data) {
  const tempFile = DB_FILE + '.tmp';
  fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tempFile, DB_FILE);
}

function nextId(collection) {
  if (!collection || collection.length === 0) return 1;
  return Math.max.apply(null, collection.map(function (item) { return item.id || 0; })) + 1;
}

/**
 * Menjalankan operasi mutasi secara atomik (REQ-NF-04):
 * Jika terjadi error di tengah proses, seluruh perubahan di-rollback (tidak disimpan).
 */
function runAtomicTransaction(callback) {
  const snapshot = readDB();
  const draft = JSON.parse(JSON.stringify(snapshot));
  const result = callback(draft);
  writeDB(draft);
  return result;
}

module.exports = {
  readDB,
  writeDB,
  nextId,
  runAtomicTransaction
};
