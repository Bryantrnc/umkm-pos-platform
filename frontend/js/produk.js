/**
 * Logika Halaman Manajemen Produk & Kategori (CRUD Admin)
 * PIC: I Gede Nada Arsana (42430011) - WP 4.2.1
 */
(function () {
  if (!window.initPOSLayout({ activePage: 'produk', adminOnly: true })) return;

  let products = [];
  let categories = [];

  const tbody = document.getElementById('produk-tbody');
  const modal = document.getElementById('produk-modal');
  const form = document.getElementById('produk-form');
  const catSelect = document.getElementById('p-cat');

  async function loadData() {
    try {
      const res = await window.POSApi.request('/products');
      products = res.products;
      categories = res.categories;
      catSelect.innerHTML = categories.map(function (c) {
        return '<option value="' + c.id + '">' + c.name + '</option>';
      }).join('');
      renderTable();
    } catch (err) {
      window.POSApi.toast(err.message, 'error');
    }
  }

  function renderTable() {
    tbody.innerHTML = products.map(function (p) {
      const badge = p.stock <= 5 ? 'badge-danger' : 'badge-ok';
      return (
        '<tr>' +
          '<td><code>' + p.sku + '</code></td>' +
          '<td><strong>' + p.name + '</strong></td>' +
          '<td>' + p.category_name + '</td>' +
          '<td>' + window.POSApi.rupiah(p.price) + '</td>' +
          '<td><span class="badge ' + badge + '">' + p.stock + '</span></td>' +
          '<td style="display:flex;gap:6px;">' +
            '<button class="btn btn-outline btn-sm" data-edit="' + p.id + '">Edit</button>' +
            '<button class="btn btn-danger btn-sm" data-del="' + p.id + '">Hapus</button>' +
          '</td>' +
        '</tr>'
      );
    }).join('');

    tbody.querySelectorAll('[data-edit]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const p = products.find(function (x) { return x.id === Number(btn.getAttribute('data-edit')); });
        if (!p) return;
        document.getElementById('modal-title').textContent = 'Edit Produk';
        document.getElementById('p-id').value = p.id;
        document.getElementById('p-sku').value = p.sku;
        document.getElementById('p-name').value = p.name;
        document.getElementById('p-cat').value = p.category_id;
        document.getElementById('p-price').value = p.price;
        document.getElementById('p-stock').value = p.stock;
        modal.classList.add('open');
      });
    });

    tbody.querySelectorAll('[data-del]').forEach(function (btn) {
      btn.addEventListener('click', async function () {
        if (!confirm('Yakin ingin menghapus produk ini?')) return;
        try {
          await window.POSApi.request('/products/' + btn.getAttribute('data-del'), { method: 'DELETE' });
          window.POSApi.toast('Produk dihapus.', 'success');
          loadData();
        } catch (err) {
          window.POSApi.toast(err.message, 'error');
        }
      });
    });
  }

  document.getElementById('btn-add-produk').addEventListener('click', function () {
    form.reset();
    document.getElementById('p-id').value = '';
    document.getElementById('modal-title').textContent = 'Tambah Produk Baru';
    modal.classList.add('open');
  });

  document.getElementById('btn-close-modal').addEventListener('click', function () {
    modal.classList.remove('open');
  });

  document.getElementById('btn-add-cat').addEventListener('click', async function () {
    const name = prompt('Masukkan nama kategori produk baru:');
    if (!name || !name.trim()) return;
    try {
      await window.POSApi.request('/products/categories', { method: 'POST', body: { name: name.trim() } });
      window.POSApi.toast('Kategori berhasil ditambahkan.', 'success');
      loadData();
    } catch (err) {
      window.POSApi.toast(err.message, 'error');
    }
  });

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    const id = document.getElementById('p-id').value;
    const payload = {
      sku: document.getElementById('p-sku').value,
      name: document.getElementById('p-name').value,
      category_id: Number(document.getElementById('p-cat').value),
      price: Number(document.getElementById('p-price').value),
      stock: Number(document.getElementById('p-stock').value)
    };

    try {
      if (id) {
        await window.POSApi.request('/products/' + id, { method: 'PUT', body: payload });
        window.POSApi.toast('Produk diperbarui.', 'success');
      } else {
        await window.POSApi.request('/products', { method: 'POST', body: payload });
        window.POSApi.toast('Produk ditambahkan.', 'success');
      }
      modal.classList.remove('open');
      loadData();
    } catch (err) {
      window.POSApi.toast(err.message, 'error');
    }
  });

  loadData();
})();
