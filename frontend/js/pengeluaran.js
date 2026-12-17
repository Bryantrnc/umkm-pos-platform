/**
 * Logika Halaman Master Kategori & Pengeluaran Harian
 * PIC: I Gede Nada Arsana (42430011) - WP 4.3.1 & 4.3.2
 */
(function () {
  if (!window.initPOSLayout({ activePage: 'pengeluaran', adminOnly: true })) return;

  const today = new Date().toISOString().slice(0, 10);
  document.getElementById('exp-date').value = today;

  async function loadCategories() {
    const res = await window.POSApi.request('/expenses/categories');
    document.getElementById('exp-cat').innerHTML = res.categories.map(function (c) {
      return '<option value="' + c.id + '">' + c.name + '</option>';
    }).join('');

    document.getElementById('cat-list').innerHTML = res.categories.map(function (c) {
      return (
        '<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid #e2e8f0;">' +
          '<span><strong>' + c.name + '</strong> <small style="color:#64748b;">(' + c.usage_count + ' data)</small></span>' +
          '<button class="btn btn-danger btn-sm" data-del-cat="' + c.id + '">Hapus</button>' +
        '</div>'
      );
    }).join('');

    document.querySelectorAll('[data-del-cat]').forEach(function (btn) {
      btn.addEventListener('click', async function () {
        try {
          await window.POSApi.request('/expenses/categories/' + btn.getAttribute('data-del-cat'), { method: 'DELETE' });
          window.POSApi.toast('Kategori pengeluaran dihapus.', 'success');
          loadCategories();
        } catch (err) {
          window.POSApi.toast(err.message, 'error');
        }
      });
    });
  }

  async function loadExpenses() {
    const start = document.getElementById('f-start').value;
    const end = document.getElementById('f-end').value;
    const qs = '?start=' + encodeURIComponent(start) + '&end=' + encodeURIComponent(end);
    const res = await window.POSApi.request('/expenses' + qs);

    document.getElementById('exp-total').textContent = window.POSApi.rupiah(res.total);
    const tbody = document.getElementById('exp-tbody');
    if (res.expenses.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:#64748b;">Belum ada pengeluaran pada filter ini.</td></tr>';
      return;
    }

    tbody.innerHTML = res.expenses.map(function (e) {
      return (
        '<tr>' +
          '<td>' + e.expense_date + '</td>' +
          '<td><span class="badge badge-info">' + e.category_name + '</span></td>' +
          '<td>' + e.description + '</td>' +
          '<td><strong>' + window.POSApi.rupiah(e.amount) + '</strong></td>' +
          '<td><small>' + e.recorder_name + '</small></td>' +
          '<td><button class="btn btn-danger btn-sm" data-del-exp="' + e.id + '">Hapus</button></td>' +
        '</tr>'
      );
    }).join('');

    tbody.querySelectorAll('[data-del-exp]').forEach(function (btn) {
      btn.addEventListener('click', async function () {
        if (!confirm('Hapus catatan pengeluaran ini?')) return;
        try {
          await window.POSApi.request('/expenses/' + btn.getAttribute('data-del-exp'), { method: 'DELETE' });
          window.POSApi.toast('Pengeluaran dihapus.', 'success');
          loadCategories();
          loadExpenses();
        } catch (err) {
          window.POSApi.toast(err.message, 'error');
        }
      });
    });
  }

  document.getElementById('exp-form').addEventListener('submit', async function (e) {
    e.preventDefault();
    try {
      await window.POSApi.request('/expenses', {
        method: 'POST',
        body: {
          category_id: Number(document.getElementById('exp-cat').value),
          description: document.getElementById('exp-desc').value,
          amount: Number(document.getElementById('exp-amount').value),
          expense_date: document.getElementById('exp-date').value
        }
      });
      window.POSApi.toast('Pengeluaran berhasil dicatat.', 'success');
      document.getElementById('exp-desc').value = '';
      document.getElementById('exp-amount').value = '';
      loadCategories();
      loadExpenses();
    } catch (err) {
      window.POSApi.toast(err.message, 'error');
    }
  });

  document.getElementById('cat-form').addEventListener('submit', async function (e) {
    e.preventDefault();
    const input = document.getElementById('new-cat-name');
    try {
      await window.POSApi.request('/expenses/categories', { method: 'POST', body: { name: input.value } });
      window.POSApi.toast('Kategori baru ditambahkan.', 'success');
      input.value = '';
      loadCategories();
    } catch (err) {
      window.POSApi.toast(err.message, 'error');
    }
  });

  document.getElementById('btn-filter-exp').addEventListener('click', loadExpenses);

  loadCategories();
  loadExpenses();
})();
