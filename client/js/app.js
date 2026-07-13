/* app.js – CalcX main orchestrator */
(async () => {
  /* Init */
  UI.init();
  await Hist.init();

  /* ── Helpers ── */
  function refreshDisplay(prev='', isErr=false) {
    const e = Calc.expr;
    const pre = !isErr && e.length > 1 ? Calc.preview() : null;
    UI.setDisplay(e, prev, pre ? `= ${pre}` : '', isErr);
    UI.setMem(Calc.memVal);
  }

  function refreshHistory() {
    UI.renderHistory(
      Hist.list(),
      entry => { Calc.append(entry.result); refreshDisplay(); },
      id => { Hist.remove(id); refreshHistory(); refreshStats(); }
    );
    refreshStats();
  }

  function refreshStats() {
    UI.setStats(Hist.total(), Hist.today(), Calc.topFn());
  }

  /* ── Button action ── */
  async function act(val, btn) {
    if (!val) return;
    let snd = 'default', prev = '', err = false;

    /* Memory */
    if (['MC','MR','MS','M+','M-'].includes(val)) {
      Calc.memOp(val); UI.beep('default'); refreshDisplay(); return;
    }

    switch (val) {
      case 'AC':      Calc.clear(); snd = 'del'; break;
      case 'DEL':     Calc.del();   snd = 'del'; break;
      case 'sign':    Calc.sign();  break;
      case 'PERCENT': Calc.percent(); break;
      case '=': {
        const r = Calc.evaluate();
        if (r.error) {
          UI.setDisplay(Calc.expr || '0', '', r.error, true);
          UI.beep('err'); UI.toast(r.error, 'error'); return;
        }
        prev = `${r.expression} =`;
        snd  = 'eq';
        Hist.add(r.expression, r.result); // instant — API saves in background
        refreshHistory();
        break;
      }
      case 'pi': Calc.append('π'); break;
      case 'e':  Calc.append('e'); break;
      default:   Calc.append(val); snd = /^[+\-*/^]$/.test(val) ? 'op' : 'default';
    }

    refreshDisplay(prev, err);
    UI.beep(snd);
  }

  /* ── Wire buttons ── */
  document.querySelectorAll('.b, .s, .mem-btn').forEach(btn => {
    const val = btn.dataset.val || btn.dataset.mem;
    btn.addEventListener('click', e => { UI.ripple(btn, e); act(val, btn); });
  });

  /* ── Keyboard ── */
  const keyMap = {
    'Enter':'=','Backspace':'DEL','Delete':'AC','Escape':'AC',
    '+':'+','-':'-','*':'*','/':'/','%':'PERCENT','.':'.',
    '(':'(',')':')',
    '0':'0','1':'1','2':'2','3':'3','4':'4','5':'5','6':'6','7':'7','8':'8','9':'9',
  };
  document.addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT') return;
    const v = keyMap[e.key];
    if (!v) return;
    e.preventDefault();
    // Flash button
    const btn = document.querySelector(`.b[data-val="${v}"]`);
    if (btn) { btn.style.transform='scale(0.91)'; setTimeout(()=>btn.style.transform='',120); }
    act(v);
  });

  /* ── Copy button ── */
  document.getElementById('btnCopy').addEventListener('click', () => {
    const val = Calc.expr || '0';
    navigator.clipboard.writeText(val)
      .then(() => UI.toast('Copied!', 'success'))
      .catch(() => UI.toast('Copy failed', 'error'));
    UI.beep('eq');
  });

  /* ── Sound toggle ── */
  document.getElementById('btnSound').addEventListener('click', UI.toggleSound);

  /* ── Theme toggle ── */
  document.getElementById('btnTheme').addEventListener('click', UI.toggleTheme);

  /* ── Scientific toggle ── */
  const sciToggle = document.getElementById('sciToggle');
  const sciGrid   = document.getElementById('sciGrid');
  sciToggle.addEventListener('click', () => {
    const open = sciToggle.getAttribute('aria-expanded') === 'true';
    sciToggle.setAttribute('aria-expanded', !open);
    sciGrid.classList.toggle('collapsed', open);
  });

  /* ── History search ── */
  document.getElementById('historySearch').addEventListener('input', e => {
    Hist.setQ(e.target.value);
    refreshHistory();
  });

  /* ── Export / clear history ── */
  document.getElementById('btnExportCSV').addEventListener('click', () => {
    if (!Hist.total()) { UI.toast('No history', 'error'); return; }
    Hist.exportCSV(); UI.toast('CSV exported', 'success');
  });
  document.getElementById('btnExportPDF').addEventListener('click', () => {
    if (!Hist.total()) { UI.toast('No history', 'error'); return; }
    Hist.exportPDF(); UI.toast('PDF exported', 'success');
  });
  document.getElementById('btnClearHistory').addEventListener('click', async () => {
    if (!Hist.total()) { UI.toast('History empty', 'error'); return; }
    if (!confirm('Clear all history?')) return;
    Hist.clear(); refreshHistory(); UI.toast('Cleared', 'success');
  });

  /* ── Mobile history drawer ── */
  const histPanel  = document.getElementById('historyPanel');
  const mobBtn     = document.getElementById('mobHistBtn');
  let overlay = null;
  function toggleDrawer(open) {
    histPanel.classList.toggle('open', open);
    if (open) {
      if (!overlay) {
        overlay = document.createElement('div');
        overlay.className = 'mob-overlay';
        overlay.onclick = () => toggleDrawer(false);
        document.body.appendChild(overlay);
      }
      overlay.classList.add('show');
    } else if (overlay) {
      overlay.classList.remove('show');
    }
  }
  mobBtn.addEventListener('click', () => toggleDrawer(!histPanel.classList.contains('open')));

  /* ── Initial render ── */
  refreshDisplay();
  refreshHistory();
})();
