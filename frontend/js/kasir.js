/**
 * Logika Halaman Kasir POS (Split-Screen, Hitung Total, Kembalian & Struk)
 * PIC: I Gede Nada Arsana (42430011) - WP 4.1.3 & 4.1.4
 */
(function () {
  if (!window.initPOSLayout({ activePage: 'kasir', adminOnly: false })) return;

  let allProducts = [];
  let categories = [];
  let selectedCat = 'all';
  let cart = [];

  const catalogEl = document.getElementById('catalog-grid');
  const pillEl = document.getElementById('cat-pills');
  const searchEl = document.getElementById('search-input');
  const cartEl = document.getElementById('cart-list');
  const totalEl = document.getElementById('cart-total');
  const paidEl = document.getElementById('paid-input');
  const changeEl = document.getElementById('change-display');
  const methodEl = document.getElementById('pay-method');

  async function loadCatalog() {
    try {
      const res = await window.POSApi.request('/products');
      allProducts = res.products;
      categories = res.categories;
      renderPills();
      renderCatalog();
    } catch (err) {
      window.POSApi.toast(err.message, 'error');
    }
  }

  function renderPills() {
    let html = '<button class="pill' + (selectedCat === 'all' ? ' active' : '') + '" data-cat="all">Semua</button>';
    categories.forEach(function (c) {
      html += '<button class="pill' + (String(selectedCat) === String(c.id) ? ' active' : '') + '" data-cat="' + c.id + '">' + c.name + '</button>';
    });
    pillEl.innerHTML = html;
    pillEl.querySelectorAll('.pill').forEach(function (btn) {
      btn.addEventListener('click', function () {
        selectedCat = btn.getAttribute('data-cat');
        renderPills();
        renderCatalog();
      });
    });
  }

  function renderCatalog() {
    const q = searchEl.value.trim().toLowerCase();
    const filtered = allProducts.filter(function (p) {
      const matchCat = selectedCat === 'all' || String(p.category_id) === String(selectedCat);
      const matchQ = !q || p.name.toLowerCase().indexOf(q) !== -1 || p.sku.toLowerCase().indexOf(q) !== -1;
      return matchCat && matchQ;
    });

    if (filtered.length === 0) {
      catalogEl.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:30px;color:#64748b;">Produk tidak ditemukan.</div>';
      return;
    }

    catalogEl.innerHTML = filtered.map(function (p) {
      const badgeClass = p.stock <= 0 ? 'badge-danger' : (p.stock <= 5 ? 'badge-warn' : 'badge-ok');
      const oos = p.stock <= 0 ? ' out-of-stock' : '';
      return (
        '<div class="product-tile' + oos + '" data-id="' + p.id + '">' +
          '<div>' +
            '<div class="p-cat">' + p.category_name + ' • ' + p.sku + '</div>' +
            '<div class="p-name">' + p.name + '</div>' +
          '</div>' +
          '<div class="p-foot">' +
            '<span class="p-price">' + window.POSApi.rupiah(p.price) + '</span>' +
            '<span class="badge ' + badgeClass + '">Stok ' + p.stock + '</span>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    catalogEl.querySelectorAll('.product-tile').forEach(function (tile) {
      tile.addEventListener('click', function () {
        addToCart(Number(tile.getAttribute('data-id')));
      });
    });
  }

  function addToCart(productId) {
    const prod = allProducts.find(function (p) { return p.id === productId; });
    if (!prod || prod.stock <= 0) {
      window.POSApi.toast('Stok produk habis.', 'error');
      return;
    }
    const existing = cart.find(function (c) { return c.product_id === productId; });
    if (existing) {
      if (existing.qty >= prod.stock) {
        window.POSApi.toast('Jumlah melebihi stok tersedia (' + prod.stock + ').', 'error');
        return;
      }
      existing.qty += 1;
    } else {
      cart.push({ product_id: prod.id, name: prod.name, price: prod.price, stock: prod.stock, qty: 1 });
    }
    renderCart();
  }

  function getTotal() {
    return cart.reduce(function (sum, item) { return sum + (item.price * item.qty); }, 0);
  }

  function updateChangeDisplay() {
    const total = getTotal();
    const paid = Number(paidEl.value || 0);
    if (total === 0) {
      changeEl.textContent = 'Rp0';
      changeEl.style.color = '#64748b';
      return;
    }
    const diff = paid - total;
    if (diff < 0) {
      changeEl.textContent = 'Kurang ' + window.POSApi.rupiah(Math.abs(diff));
      changeEl.style.color = '#dc2626';
    } else {
      changeEl.textContent = window.POSApi.rupiah(diff);
      changeEl.style.color = '#059669';
    }
  }

  function renderCart() {
    if (cart.length === 0) {
      cartEl.innerHTML = '<p style="text-align:center;color:#64748b;padding:24px 0;font-size:13px;">Klik produk di sebelah kiri untuk menambahkan ke pesanan.</p>';
    } else {
      cartEl.innerHTML = cart.map(function (item, idx) {
        return (
          '<div class="cart-row">' +
            '<div style="flex:1;">' +
              '<div style="font-size:13px;font-weight:600;">' + item.name + '</div>' +
              '<div style="font-size:12px;color:#64748b;">' + window.POSApi.rupiah(item.price) + ' × ' + item.qty + ' = <strong>' + window.POSApi.rupiah(item.price * item.qty) + '</strong></div>' +
            '</div>' +
            '<div class="qty-ctrl">' +
              '<button class="qty-btn" data-act="dec" data-idx="' + idx + '">-</button>' +
              '<span style="font-size:13px;font-weight:600;min-width:18px;text-align:center;">' + item.qty + '</span>' +
              '<button class="qty-btn" data-act="inc" data-idx="' + idx + '">+</button>' +
            '</div>' +
          '</div>'
        );
      }).join('');

      cartEl.querySelectorAll('.qty-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const idx = Number(btn.getAttribute('data-idx'));
          const act = btn.getAttribute('data-act');
          if (act === 'dec') {
            cart[idx].qty -= 1;
            if (cart[idx].qty <= 0) cart.splice(idx, 1);
          } else {
            if (cart[idx].qty >= cart[idx].stock) {
              window.POSApi.toast('Maksimal sesuai stok tersedia.', 'error');
              return;
            }
            cart[idx].qty += 1;
          }
          renderCart();
        });
      });
    }

    totalEl.textContent = window.POSApi.rupiah(getTotal());
    updateChangeDisplay();
  }

  searchEl.addEventListener('input', renderCatalog);
  paidEl.addEventListener('input', updateChangeDisplay);

  document.querySelectorAll('[data-cash]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const val = btn.getAttribute('data-cash');
      paidEl.value = val === 'exact' ? getTotal() : Number(val);
      updateChangeDisplay();
    });
  });

  document.getElementById('btn-clear-cart').addEventListener('click', function () {
    cart = [];
    paidEl.value = '';
    renderCart();
  });

  document.getElementById('btn-checkout').addEventListener('click', async function () {
    const total = getTotal();
    const paid = Number(paidEl.value || 0);
    if (cart.length === 0) return window.POSApi.toast('Keranjang masih kosong.', 'error');
    if (paid < total) return window.POSApi.toast('Pembayaran kurang dari total belanja!', 'error');

    try {
      const res = await window.POSApi.request('/transactions', {
        method: 'POST',
        body: {
          items: cart.map(function (c) { return { product_id: c.product_id, qty: c.qty }; }),
          paid_amount: paid,
          payment_method: methodEl.value
        }
      });

      window.POSApi.toast('Transaksi ' + res.transaction.invoice_no + ' berhasil!', 'success');
      showReceipt(res.transaction, res.details);
      cart = [];
      paidEl.value = '';
      renderCart();
      await loadCatalog();
    } catch (err) {
      window.POSApi.toast(err.message, 'error');
    }
  });

  function showReceipt(trx, details) {
    const body = document.getElementById('receipt-body');
    const rows = details.map(function (d) {
      return '<div style="display:flex;justify-content:space-between;font-size:13px;margin:4px 0;"><span>' + d.product_name + ' × ' + d.qty + '</span><span>' + window.POSApi.rupiah(d.subtotal) + '</span></div>';
    }).join('');

    body.innerHTML =
      '<div style="text-align:center;border-bottom:1px dashed #cbd5e1;padding-bottom:12px;margin-bottom:12px;">' +
        '<h3>UMKM POS — Struk Pembayaran</h3>' +
        '<p style="font-size:12px;color:#64748b;">' + trx.invoice_no + ' • ' + new Date(trx.created_at).toLocaleString('id-ID') + '</p>' +
        '<p style="font-size:12px;color:#64748b;">Kasir: ' + trx.cashier_name + ' (' + trx.payment_method + ')</p>' +
      '</div>' +
      rows +
      '<div style="border-top:1px dashed #cbd5e1;margin-top:12px;padding-top:10px;font-size:13.5px;">' +
        '<div style="display:flex;justify-content:space-between;font-weight:700;"><span>Total</span><span>' + window.POSApi.rupiah(trx.total_amount) + '</span></div>' +
        '<div style="display:flex;justify-content:space-between;"><span>Bayar</span><span>' + window.POSApi.rupiah(trx.paid_amount) + '</span></div>' +
        '<div style="display:flex;justify-content:space-between;color:#059669;font-weight:700;"><span>Kembalian</span><span>' + window.POSApi.rupiah(trx.change_amount) + '</span></div>' +
      '</div>';

    document.getElementById('receipt-modal').classList.add('open');
  }

  document.getElementById('btn-close-receipt').addEventListener('click', function () {
    document.getElementById('receipt-modal').classList.remove('open');
  });

  loadCatalog();
})();
