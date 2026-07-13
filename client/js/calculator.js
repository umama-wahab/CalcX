/* calculator.js – CalcX math engine using math.js */
const Calc = (() => {
  let expr = '';
  let lastResult = null;
  let afterEq = false;
  let mem = 0;           // renamed from 'memory' to avoid collision
  const fnCounts = {};

  function san(e) {
    return e
      .replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-')
      .replace(/π/g, 'pi')
      .replace(/\bln\(/g, 'log(')
      .replace(/\blog\(/g, 'log10(')
      .trim();
  }

  function fmt(v) {
    if (typeof v !== 'number') return String(v);
    if (!isFinite(v)) return 'Error';
    const abs = Math.abs(v);
    if (abs !== 0 && (abs >= 1e14 || abs < 1e-8)) {
      return v.toExponential(6).replace(/\.?0+e/, 'e');
    }
    return String(parseFloat(v.toFixed(10)));
  }

  return {
    get expr()   { return expr; },
    get memVal() { return mem; },   // renamed getter → memVal

    append(token) {
      if (afterEq) {
        const isDigitOrDot = /^[\d.]$/.test(token);
        const isOp = /^[+\-*/^%]$/.test(token);
        expr = isDigitOrDot ? '' : (isOp ? (lastResult ?? '') : '');
        afterEq = false;
      }
      expr += token;
    },

    del() {
      if (afterEq) { this.clear(); return; }
      const multi = ['asin(','acos(','atan(','sqrt(','log10(','log(','abs(','sin(','cos(','tan('];
      for (const m of multi) {
        if (expr.endsWith(m)) { expr = expr.slice(0, -m.length); return; }
      }
      expr = expr.slice(0, -1);
    },

    clear() { expr = ''; lastResult = null; afterEq = false; },

    sign() {
      if (!expr) return;
      expr = expr.startsWith('-') ? expr.slice(1) : '-' + expr;
    },

    percent() {
      try {
        const num = parseFloat(expr);
        if (!isNaN(num)) { expr = String(num / 100); return; }
      } catch {}
      expr += '%';
    },

    preview() {
      if (!expr || expr.length < 2) return null;
      try {
        const v = math.evaluate(san(expr));
        if (typeof v === 'number' && !isFinite(v)) return null;
        const f = fmt(v);
        return f === expr ? null : f;
      } catch { return null; }
    },

    evaluate() {
      if (!expr.trim()) return { error: 'Empty expression' };
      const raw = expr;
      try {
        const s = san(raw);
        if (/\/\s*0(?!\.)/.test(s)) return { error: 'Division by zero' };
        const v = math.evaluate(s);
        if (typeof v === 'number' && !isFinite(v)) return { error: 'Overflow' };
        const result = fmt(v);
        ['sin','cos','tan','asin','acos','atan','sqrt','log','ln','abs'].forEach(fn => {
          if (raw.includes(fn)) fnCounts[fn] = (fnCounts[fn] || 0) + 1;
        });
        lastResult = result;
        afterEq = true;
        expr = result;
        return { result, expression: raw };
      } catch (e) {
        const msg = e.message || 'Invalid expression';
        return { error: msg.length > 45 ? 'Invalid expression' : msg };
      }
    },

    // Renamed method: memOp (no collision with getter)
    memOp(op) {
      const val = parseFloat(expr) || parseFloat(lastResult) || 0;
      if      (op === 'MC') { mem = 0; }
      else if (op === 'MR') { afterEq = false; expr += String(mem); }
      else if (op === 'MS') { mem = val; }
      else if (op === 'M+') { mem += val; }
      else if (op === 'M-') { mem -= val; }
    },

    topFn() {
      const e = Object.entries(fnCounts).sort((a, b) => b[1] - a[1]);
      return e.length ? e[0][0] : '—';
    },
  };
})();
