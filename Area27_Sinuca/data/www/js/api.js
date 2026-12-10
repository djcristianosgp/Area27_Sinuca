// Centralised API client for Área27 Sinuca (ESP8266)
(function (global) {
  const TOKEN_KEY = 'area27_auth_token';
  const USER_KEY = 'area27_current_user';
  const ADMIN_KEY = 'area27_is_admin';

  function getToken() {
    try { return localStorage.getItem(TOKEN_KEY) || ''; } catch (_) { return ''; }
  }

  function isAdmin() {
    try { return localStorage.getItem(ADMIN_KEY) === '1' && !!getToken(); } catch (_) { return false; }
  }

  function getCurrentUser() {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) { return null; }
  }

  function setSession(token, admin, user) {
    try {
      if (token) localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(ADMIN_KEY, admin ? '1' : '0');
      if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
      else if (admin) localStorage.removeItem(USER_KEY);
    } catch (_) {}
  }

  function clearAuth() {
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(ADMIN_KEY);
      localStorage.removeItem(USER_KEY);
    } catch (_) {}
  }

  function setOnlineState(online) {
    const bar = document.getElementById('offline-banner');
    if (bar) bar.classList.toggle('hidden', online);
  }

  async function request(url, opts) {
    const options = Object.assign({ method: 'GET', timeout: 8000 }, opts || {});
    const headers = Object.assign({}, options.headers || {});
    const token = getToken();
    if (token) headers['Authorization'] = 'Bearer ' + token;

    let body = options.body;
    if (body && typeof body === 'object' && !(body instanceof URLSearchParams) && !(body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
      body = JSON.stringify(body);
    }

    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), options.timeout) : null;

    try {
      const res = await fetch(url, {
        method: options.method,
        headers: headers,
        body: body,
        signal: ctrl ? ctrl.signal : undefined
      });
      if (timer) clearTimeout(timer);
      setOnlineState(true);

      const text = await res.text();
      let data = null;
      if (text) {
        try { data = JSON.parse(text); } catch (_) { data = { raw: text }; }
      }

      if (res.status === 401) {
        clearAuth();
        window.dispatchEvent(new CustomEvent('area27:unauthorized'));
        const errMsg = (data && data.error) ? data.error : 'Sessão expirada ou não autorizada.';
        throw Object.assign(new Error(errMsg), { status: 401, data: data });
      }

      if (!res.ok) {
        const errMsg = (data && data.error) ? data.error : ('Erro HTTP ' + res.status);
        throw Object.assign(new Error(errMsg), { status: res.status, data: data });
      }

      return data;
    } catch (err) {
      if (timer) clearTimeout(timer);
      if (err && err.name === 'AbortError') {
        setOnlineState(false);
        throw new Error('Tempo limite esgotado ao comunicar com o ESP8266.');
      }
      if (err && !err.status) {
        setOnlineState(false);
      }
      throw err;
    }
  }

  global.Api = {
    getToken: getToken,
    isAdmin: isAdmin,
    getCurrentUser: getCurrentUser,
    setSession: setSession,
    clearAuth: clearAuth,
    get: function (url, timeout) { return request(url, { method: 'GET', timeout: timeout || 8000 }); },
    post: function (url, body, timeout) { return request(url, { method: 'POST', body: body || {}, timeout: timeout || 8000 }); },
    postForm: function (url, paramsObj, timeout) {
      const sp = new URLSearchParams();
      Object.keys(paramsObj || {}).forEach(function (k) { sp.append(k, paramsObj[k]); });
      return request(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: sp,
        timeout: timeout || 10000
      });
    }
  };
})(window);
