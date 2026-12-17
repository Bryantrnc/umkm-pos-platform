/**
 * Logika Halaman Laporan Penjualan, Laba Sederhana & Backup/Restore DB
 * PIC: I Gede Nada Arsana (42430011) - WP 5.1.2 & 5.2.4
 */
(function () {
  if (!window.initPOSLayout({ activePage: 'laporan', adminOnly: true })) return;

  const periodEl = document.getElementById('rep-period');
  const dateEl = document.getElementById('rep-date');
  dateEl.value = new Date().toISOString().slice(0, 10);

  async function loadReport() {
    try {
      const qs = '?period=' + periodEl.value + '&date=' + dateEl.value;
      const res = await window.POSApi.request('/reports/summary' + qs);

      document.getElementById('rep-range').textContent = 'Periode: ' + res.range.start + ' s/d ' + res.range.end;
      document.getElementById('rep-rev').textContent = window.POSApi.rupiah(res.total_revenue);
      document.getElementById('rep-exp').textContent = window.POSApi.rupiah(res.total_expense);
      document.getElementById('rep-trx').textContent = res.transaction_count + ' Transaksi';

      const profitEl = document.getElementById('rep-profit');
      profitEl.textContent = window.POSApi.rupiah(res.net_profit);
      profitEl.className = 'kpi-value ' + (res.net_profit >= 0 ? 'positive' : 'negative');

      const tbody = document.getElementById('rep-tbody');
      if (res.transactions.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:#64748b;">Tidak ada transaksi pada periode ini.</td></tr>';
        return;
      }

      tbody.innerHTML = res.transactions.map(function (t) {
        return (
          '<tr>' +
            '<td><code>' + t.invoice_no + '</code></td>' +
            '<td>' + new Date(t.created_at).toLocaleString('id-ID') + '</td>' +
            '<td>' + t.cashier_name + '</td>' +
            '<td>' + t.items_count + ' item (' + t.payment_method + ')</td>' +
            '<td><strong>' + window.POSApi.rupiah(t.total_amount) + '</strong></td>' +
            '<td><button class="btn btn-outline btn-sm" data-detail="' + t.id + '">Detail</button></td>' +
          '</tr>'
        );
      }).join('');

      tbody.querySelectorAll('[data-detail]').forEach(function (btn) {
        btn.addEventListener('click', async function () {
          const dRes = await window.POSApi.request('/transactions/' + btn.getAttribute('data-detail'));
          const itemsHtml = dRes.details.map(function (d) {
            return '<tr><td>' + d.product_name + '</td><td>' + d.qty + '</td><td>' + window.POSApi.rupiah(d.unit_price) + '</td><td><strong>' + window.POSApi.rupiah(d.subtotal) + '</strong></td></tr>';
          }).join('');

          document.getElementById('detail-body').innerHTML =
            '<p style="font-size:13px;color:#64748b;margin-bottom:10px;">Invoice: <strong>' + dRes.transaction.invoice_no + '</strong> • Kasir: ' + dRes.transaction.cashier_name + '</p>' +
            '<table><thead><tr><th>Produk</th><th>Qty</th><th>Harga</th><th>Subtotal</th></tr></thead><tbody>' + itemsHtml + '</tbody></table>' +
            '<div style="margin-top:12px;text-align:right;font-size:14px;">Total: <strong>' + window.POSApi.rupiah(dRes.transaction.total_amount) + '</strong> | Bayar: ' + window.POSApi.rupiah(dRes.transaction.paid_amount) + ' | Kembali: ' + window.POSApi.rupiah(dRes.transaction.change_amount) + '</div>';
          document.getElementById('detail-modal').classList.add('open');
        });
      });
    } catch (err) {
      window.POSApi.toast(err.message, 'error');
    }
  }

  document.getElementById('btn-load-rep').addEventListener('click', loadReport);
  document.getElementById('btn-close-detail').addEventListener('click', function () {
    document.getElementById('detail-modal').classList.remove('open');
  });

  // Backup DB (.json)
  document.getElementById('btn-backup').addEventListener('click', async function () {
    try {
      const resp = await fetch('/api/system/backup', {
        headers: { Authorization: 'Bearer ' + window.POSApi.getToken() }
      });
      if (!resp.ok) throw new Error('Gagal mengunduh backup.');
      const blob = await resp.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'backup-umkm-pos-' + new Date().toISOString().slice(0, 10) + '.json';
      a.click();
      URL.revokeObjectURL(url);
      window.POSApi.toast('Backup database berhasil diunduh.', 'success');
    } catch (err) {
      window.POSApi.toast(err.message, 'error');
    }
  });

  // Restore DB (.json)
  document.getElementById('restore-file').addEventListener('change', function (e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async function () {
      try {
        const parsed = JSON.parse(reader.result);
        await window.POSApi.request('/system/restore', { method: 'POST', body: parsed });
        window.POSApi.toast('Database berhasil di-restore!', 'success');
        loadReport();
      } catch (err) {
        window.POSApi.toast('Restore gagal: ' + err.message, 'error');
      }
    };
    reader.readAsText(file);
  });

  loadReport();
})();
