/**
 * Logika Halaman Stok & Restock Admin
 * PIC: I Gede Nada Arsana (42430011) - WP 4.2.3
 */
(function () {
  if (!window.initPOSLayout({ activePage: 'stok', adminOnly: true })) return;

  const prodBody = document.getElementById('stok-tbody');
  const logBody = document.getElementById('log-tbody');
  const modal = document.getElementById('restock-modal');

  async function loadStock() {
    try {
      const res = await window.POSApi.request('/stock');
      document.getElementById('low-count').textContent = res.low_stock_count + ' Produk Menipis (<= 5)';

      prodBody.innerHTML = res.products.map(function (p) {
        const status = p.stock <= 5
          ? '<span class="badge badge-danger">Menipis (' + p.stock + ')</span>'
          : '<span class="badge badge-ok">Aman (' + p.stock + ')</span>';
        return (
          '<tr>' +
            '<td><code>' + p.sku + '</code></td>' +
            '<td><strong>' + p.name + '</strong><br><small style="color:#64748b;">' + p.category_name + '</small></td>' +
            '<td>' + status + '</td>' +
            '<td><button class="btn btn-primary btn-sm" data-restock="' + p.id + '" data-name="' + p.name + '">+ Restock</button></td>' +
          '</tr>'
        );
      }).join('');

      prodBody.querySelectorAll('[data-restock]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          document.getElementById('r-prod-id').value = btn.getAttribute('data-restock');
          document.getElementById('r-prod-name').textContent = btn.getAttribute('data-name');
          document.getElementById('r-qty').value = 10;
          document.getElementById('r-note').value = 'Restock harian';
          modal.classList.add('open');
        });
      });

      logBody.innerHTML = res.logs.map(function (l) {
        const badge = l.type === 'IN' ? '<span class="badge badge-ok">MASUK +' + l.qty + '</span>' : '<span class="badge badge-warn">KELUAR -' + l.qty + '</span>';
        return (
          '<tr>' +
            '<td><small>' + new Date(l.created_at).toLocaleString('id-ID') + '</small></td>' +
            '<td><strong>' + l.product_name + '</strong></td>' +
            '<td>' + badge + '</td>' +
            '<td>' + l.stock_before + ' → <strong>' + l.stock_after + '</strong></td>' +
            '<td><small>' + l.note + ' (' + l.user_name + ')</small></td>' +
          '</tr>'
        );
      }).join('');
    } catch (err) {
      window.POSApi.toast(err.message, 'error');
    }
  }

  document.getElementById('btn-close-restock').addEventListener('click', function () {
    modal.classList.remove('open');
  });

  document.getElementById('restock-form').addEventListener('submit', async function (e) {
    e.preventDefault();
    try {
      const res = await window.POSApi.request('/stock/restock', {
        method: 'POST',
        body: {
          product_id: Number(document.getElementById('r-prod-id').value),
          qty: Number(document.getElementById('r-qty').value),
          note: document.getElementById('r-note').value
        }
      });
      window.POSApi.toast(res.message, 'success');
      modal.classList.remove('open');
      loadStock();
    } catch (err) {
      window.POSApi.toast(err.message, 'error');
    }
  });

  loadStock();
})();
