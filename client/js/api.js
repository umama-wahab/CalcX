/* api.js – CalcX HTTP client. Fails fast (3s timeout) when backend unavailable. */
const API = (() => {
  const BASE = 'http://localhost:5000/api';

  async function req(method, path, body) {
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 3000); // 3s timeout
      const r = await fetch(BASE + path, {
        method,
        signal: ctrl.signal,
        headers: { 'Content-Type': 'application/json' },
        ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
      });
      clearTimeout(timer);
      const d = await r.json();
      if (!r.ok) throw new Error(d.message || `HTTP ${r.status}`);
      return { ok: true, data: d };
    } catch (e) {
      return { ok: false, error: e.message };
    }
  }

  return {
    save:       (expr, res) => req('POST',   '/calculate',    { expression: expr, result: res }),
    getHistory: ()          => req('GET',    '/history'),
    deleteOne:  (id)        => req('DELETE', `/history/${id}`),
    clearAll:   ()          => req('DELETE', '/history'),
  };
})();
