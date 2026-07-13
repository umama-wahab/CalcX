/* ui.js – CalcX UI manager */
const UI = (() => {
  const g = id => document.getElementById(id);
  const dispExpr    = g('dispExpr');
  const dispPrev    = g('dispPrev');
  const dispPreview = g('dispPreview');
  const hList       = g('historyList');
  const hEmpty      = g('historyEmpty');
  const memValEl    = g('memVal');
  const toasts      = g('toasts');
  const statTotal   = g('statTotal');
  const statToday   = g('statToday');
  const statFn      = g('statFn');

  /* ── Sound ── */
  let soundOn = localStorage.getItem('calcx_snd') !== 'false';
  let actx = null;
  function beep(type) {
    if (!soundOn) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(), g2 = actx.createGain();
      o.connect(g2); g2.connect(actx.destination);
      o.frequency.value = { eq:1000, op:750, del:380, err:220 }[type] || 580;
      o.type = 'sine';
      g2.gain.setValueAtTime(0.07, actx.currentTime);
      g2.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + 0.07);
      o.start(); o.stop(actx.currentTime + 0.08);
    } catch {}
  }

  /* ── Theme ── */
  let theme = localStorage.getItem('calcx_theme') || 'dark';
  function applyTheme(t) {
    document.body.setAttribute('data-theme', t);
    document.documentElement.setAttribute('data-theme', t);
    // Also set on #app for specificity
    document.getElementById('app').setAttribute('data-theme', t);
    g('btnTheme').textContent = t === 'dark' ? '🌙' : '☀️';
    localStorage.setItem('calcx_theme', t);
    theme = t;
  }

  /* ── Display ── */
  function setDisplay(expr, prev, preview, isErr) {
    const len = (expr || '').length;
    dispExpr.textContent = expr || '0';
    dispExpr.classList.toggle('error', !!isErr);
    dispExpr.classList.toggle('long',  !isErr && len > 18);
    dispExpr.classList.toggle('vlong', !isErr && len > 26);
    dispPrev.textContent    = prev    || '';
    dispPreview.textContent = preview || '';
  }

  function setMem(val) {
    memValEl.textContent = (val !== 0 && val !== undefined) ? `M:${val}` : '';
  }

  function setStats(total, today, fn) {
    statTotal.textContent = total;
    statToday.textContent = today;
    statFn.textContent    = fn || '—';
  }

  /* ── History list ── */
  function renderHistory(entries, onReuse, onDelete) {
    hList.innerHTML = '';
    const empty = entries.length === 0;
    hEmpty.hidden = !empty;
    entries.forEach(e => {
      const li = document.createElement('li');
      li.className = 'hitem';
      const time = e.timestamp
        ? new Date(e.timestamp).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' })
        : '';
      li.innerHTML = `
        <div class="hitem-body">
          <div class="hitem-expr">${esc(e.expression)}</div>
          <div class="hitem-result">= ${esc(String(e.result))}</div>
        </div>
        <button class="hitem-del" aria-label="Delete" title="Delete">✕</button>`;
      li.querySelector('.hitem-body').onclick = () => { onReuse(e); beep('default'); };
      li.querySelector('.hitem-del').onclick = ev => {
        ev.stopPropagation();
        li.style.cssText = 'opacity:0;transform:translateX(-12px);transition:all 0.2s';
        setTimeout(() => onDelete(e._id), 210);
        beep('del');
      };
      hList.appendChild(li);
    });
  }

  /* ── Ripple ── */
  function ripple(btn, ev) {
    const r = document.createElement('span');
    r.className = 'ripple';
    const rect = btn.getBoundingClientRect();
    const s = Math.max(btn.clientWidth, btn.clientHeight);
    r.style.cssText = `width:${s}px;height:${s}px;left:${ev.clientX-rect.left-s/2}px;top:${ev.clientY-rect.top-s/2}px`;
    btn.appendChild(r);
    r.addEventListener('animationend', () => r.remove());
  }

  /* ── Toast ── */
  function toast(msg, type='', ms=2400) {
    const t = document.createElement('div');
    t.className = `toast ${type === 'success' ? 'ok' : type === 'error' ? 'err' : ''}`;
    t.textContent = msg;
    toasts.appendChild(t);
    setTimeout(() => { t.classList.add('out'); t.addEventListener('animationend', () => t.remove()); }, ms);
  }

  /* ── Escape HTML ── */
  function esc(s) {
    return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  return {
    applyTheme, beep, setDisplay, setMem, setStats, renderHistory, ripple, toast,
    get theme() { return theme; },
    get soundOn() { return soundOn; },
    toggleSound() {
      soundOn = !soundOn;
      g('btnSound').textContent = soundOn ? '🔊' : '🔇';
      localStorage.setItem('calcx_snd', soundOn);
    },
    toggleTheme() { applyTheme(theme === 'dark' ? 'light' : 'dark'); },
    init() {
      applyTheme(theme);
      g('btnSound').textContent = soundOn ? '🔊' : '🔇';
    },
  };
})();
