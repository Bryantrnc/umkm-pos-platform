/**
 * RBAC Sisi UI & Renderer Sidebar Konsisten
 * PIC: Bryan Terence (42430044) - WP 5.2.1
 */
window.initPOSLayout = function (config) {
  const user = window.POSApi.getUser();
  const token = window.POSApi.getToken();

  if (!user || !token) {
    window.location.href = '/login.html';
    return false;
  }

  const menus = [
    { id: 'dashboard', label: 'Dashboard', href: '/dashboard.html', roles: ['Admin', 'Kasir'] },
    { id: 'kasir', label: 'Kasir POS', href: '/kasir.html', roles: ['Admin', 'Kasir'] },
    { id: 'produk', label: 'Produk & Kategori', href: '/produk.html', roles: ['Admin'] },
    { id: 'stok', label: 'Stok & Restock', href: '/stok.html', roles: ['Admin'] },
    { id: 'pengeluaran', label: 'Pengeluaran Harian', href: '/pengeluaran.html', roles: ['Admin'] },
    { id: 'laporan', label: 'Laporan & Backup', href: '/laporan.html', roles: ['Admin'] }
  ];

  const sidebar = document.getElementById('sidebar-slot');
  if (sidebar) {
    let navHtml = '';
    menus.forEach(function (m) {
      if (m.roles.indexOf(user.role) !== -1) {
        const activeClass = config.activePage === m.id ? ' active' : '';
        navHtml += '<li><a class="nav-link' + activeClass + '" href="' + m.href + '">' + m.label + '</a></li>';
      }
    });

    // Tombol uji RBAC khusus akun Kasir agar mudah didemonstrasikan ke dosen (KPI Tabel 1.1)
    const testRbacBtn = user.role === 'Kasir'
      ? '<a href="/laporan.html" class="btn btn-outline btn-sm btn-block" style="margin-bottom:8px;">Uji Akses Admin (403)</a>'
      : '';

    sidebar.innerHTML =
      '<div class="brand">' +
        '<div class="brand-icon">P</div>' +
        '<div><h1>UMKM POS</h1><span>MVP Satu Outlet</span></div>' +
      '</div>' +
      '<ul class="nav-list">' + navHtml + '</ul>' +
      '<div class="user-box">' +
        '<div class="user-name">' + user.full_name + '</div>' +
        '<span class="user-role">' + user.role + '</span>' +
        testRbacBtn +
        '<button id="btn-logout" class="btn btn-outline btn-sm btn-block">Keluar</button>' +
      '</div>';

    document.getElementById('btn-logout').addEventListener('click', function () {
      window.POSApi.clearSession();
      window.location.href = '/login.html';
    });
  }

  // Blokir akses halaman khusus Admin jika user adalah Kasir (RBAC UI)
  if (config.adminOnly && user.role !== 'Admin') {
    const main = document.getElementById('main-slot');
    if (main) {
      main.innerHTML =
        '<div class="card forbidden-box">' +
          '<span class="badge badge-danger" style="margin-bottom:12px;">403 FORBIDDEN</span>' +
          '<h2 style="margin-bottom:8px;">Akses Halaman Ditolak</h2>' +
          '<p style="color:#64748b;margin-bottom:20px;">Akun Anda masuk sebagai <strong>Kasir</strong>. Halaman ini hanya dapat diakses oleh peran <strong>Admin</strong> sesuai aturan RBAC (REQ-F-01).</p>' +
          '<a href="/kasir.html" class="btn btn-primary">Kembali ke Halaman Kasir</a>' +
        '</div>';
    }
    return false;
  }

  return true;
};
