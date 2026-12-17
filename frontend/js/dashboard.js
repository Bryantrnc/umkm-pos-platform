/**
 * Logika Halaman Dashboard Hari Ini
 * PIC: I Gede Nada Arsana (42430011) - WP 5.2.2
 */
(async function () {
  if (!window.initPOSLayout({ activePage: 'dashboard', adminOnly: false })) return;

  try {
    const data = await window.POSApi.request('/reports/dashboard');
    document.getElementById('dash-date').textContent = 'Ringkasan operasional tanggal ' + data.today;
    document.getElementById('kpi-rev').textContent = window.POSApi.rupiah(data.today_revenue);
    document.getElementById('kpi-trx').textContent = data.today_transactions + ' Transaksi';
    document.getElementById('kpi-exp').textContent = window.POSApi.rupiah(data.today_expense);

    const profitEl = document.getElementById('kpi-profit');
    profitEl.textContent = window.POSApi.rupiah(data.today_profit);
    profitEl.className = 'kpi-value ' + (data.today_profit >= 0 ? 'positive' : 'negative');

    // Render grafik 7 hari
    const chartEl = document.getElementById('chart-7days');
    const maxRev = Math.max.apply(null, data.chart_7_days.map(function (c) { return c.revenue; }).concat([1]));
    chartEl.innerHTML = data.chart_7_days.map(function (c) {
      const pct = Math.max(4, Math.round((c.revenue / maxRev) * 100));
      return (
        '<div class="bar-col">' +
          '<div class="bar-val">' + (c.revenue > 0 ? Math.round(c.revenue / 1000) + 'k' : '0') + '</div>' +
          '<div class="bar-fill" style="height:' + pct + '%;"></div>' +
          '<div class="bar-lbl">' + c.label + '</div>' +
        '</div>'
      );
    }).join('');

    // Render peringatan stok menipis
    const lowEl = document.getElementById('low-stock-body');
    if (data.low_stock_products.length === 0) {
      lowEl.innerHTML = '<tr><td colspan="3" style="text-align:center;color:#64748b;">Semua stok produk aman.</td></tr>';
    } else {
      lowEl.innerHTML = data.low_stock_products.map(function (p) {
        return '<tr><td><strong>' + p.name + '</strong></td><td>' + p.sku + '</td><td><span class="badge badge-danger">Sisa ' + p.stock + '</span></td></tr>';
      }).join('');
    }
  } catch (err) {
    window.POSApi.toast(err.message, 'error');
  }
})();
