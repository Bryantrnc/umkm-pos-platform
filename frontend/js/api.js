/**
 * API Client Terpusat & Utilitas Format Rupiah / Toast
 * PIC: Bryan Terence (42430044) - WP 5.2.3
 */
window.POSApi = (function () {
  const BASE_URL = '/api';

  function getToken() {
    return localStorage.getItem('pos_token');
  }

  function getUser() {
    try {
      return JSON.parse(localStorage.getItem('pos_user') || 'null');
    } catch (e) {
      return null;
    }
  }

  function setSession(token, user) {
    localStorage.setItem('pos_token', token);
    localStorage.setItem('pos_user', JSON.stringify(user));
  }

  function clearSession() {
    localStorage.removeItem('pos_token');
    localStorage.removeItem('pos_user');
  }

  function rupiah(num) {
    return 'Rp' + Number(num || 0).toLocaleString('id-ID');
  }

  function toast(msg, type) {
    let el = document.getElementById('pos-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'pos-toast';
      el.className = 'toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.className = 'toast show ' + (type || '');
    clearTimeout(el._timer);
    el._timer = setTimeout(function () { el.className = 'toast'; }, 3200);
  }

  async function request(endpoint, options) {
    const opts = options || {};
    const headers = Object.assign({ 'Content-Type': 'application/json' }, opts.headers || {});
    const token = getToken();
    if (token) headers.Authorization = 'Bearer ' + token;

    const response = await fetch(BASE_URL + endpoint, {
      method: opts.method || 'GET',
      headers: headers,
      body: opts.body ? JSON.stringify(opts.body) : undefined
    });

    const data = await response.json().catch(function () { return {}; });
    if (response.status === 401 && endpoint !== '/auth/login') {
      clearSession();
      window.location.href = '/login.html';
      throw new Error('Sesi berakhir, silakan login ulang.');
    }
    if (!response.ok) {
      const err = new Error(data.message || 'Permintaan gagal (' + response.status + ')');
      err.status = response.status;
      throw err;
    }
    return data;
  }

  return {
    getToken: getToken,
    getUser: getUser,
    setSession: setSession,
    clearSession: clearSession,
    rupiah: rupiah,
    toast: toast,
    request: request
  };
})();
