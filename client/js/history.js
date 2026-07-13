/* history.js – CalcX history manager with localStorage fallback */
const Hist = (() => {
  const LS = 'calcx_hist';
  let entries = [];
  let q = '';

  function saveLocal() {
    try { localStorage.setItem(LS, JSON.stringify(entries)); } catch {}
  }

  function loadLocal() {
    try { return JSON.parse(localStorage.getItem(LS) || '[]'); } catch { return []; }
  }

  return {
    // Init: load from localStorage immediately (instant), sync from API in background
    async init() {
      entries = loadLocal(); // instant — no await
      API.getHistory().then(r => {
        if (r.ok && Array.isArray(r.data) && r.data.length) {
          entries = r.data;
          saveLocal();
        }
      }).catch(() => {}); // silently ignore if backend down
    },

    // Add: update local state immediately, fire API in background
    add(expression, result) {
      const e = {
        _id: Date.now().toString(),
        expression,
        result,
        timestamp: new Date().toISOString(),
      };
      entries.unshift(e);
      saveLocal();
      // Fire-and-forget to backend
      API.save(expression, result).then(r => {
        if (r.ok && r.data._id) e._id = r.data._id;
      }).catch(() => {});
      return e; // synchronous return — no await needed
    },

    async remove(id) {
      entries = entries.filter(e => e._id !== id);
      saveLocal();
      API.deleteOne(id).catch(() => {}); // background
    },

    async clear() {
      entries = [];
      saveLocal();
      API.clearAll().catch(() => {}); // background
    },

    setQ(v) { q = v.toLowerCase().trim(); },

    list() {
      if (!q) return entries;
      return entries.filter(e =>
        e.expression.toLowerCase().includes(q) ||
        String(e.result).toLowerCase().includes(q)
      );
    },

    total() { return entries.length; },
    today() {
      const d = new Date().toDateString();
      return entries.filter(e => new Date(e.timestamp).toDateString() === d).length;
    },

    exportCSV() {
      const csv = ['Expression,Result,Time',
        ...entries.map(e => `"${e.expression}","${e.result}","${new Date(e.timestamp).toLocaleString()}"`)
      ].join('\n');
      const a = Object.assign(document.createElement('a'), {
        href: URL.createObjectURL(new Blob([csv], { type: 'text/csv' })),
        download: 'calcx-history.csv',
      });
      document.body.append(a); a.click(); a.remove();
    },

    exportPDF() {
      const { jsPDF } = window.jspdf;
      if (!jsPDF) { alert('jsPDF not available'); return; }
      const doc = new jsPDF();
      doc.setFont('helvetica', 'bold'); doc.setFontSize(16);
      doc.text('CalcX – History', 14, 18);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(9);
      doc.text(new Date().toLocaleString(), 14, 25);
      let y = 33;
      entries.forEach((e, i) => {
        if (y > 275) { doc.addPage(); y = 20; }
        doc.setFont('helvetica', 'bold');
        doc.text(`${i + 1}. ${e.expression} = ${e.result}`, 14, y);
        doc.setFont('helvetica', 'normal'); doc.setTextColor(130);
        doc.text(new Date(e.timestamp).toLocaleString(), 14, y + 5);
        doc.setTextColor(0); y += 12;
      });
      doc.save('calcx-history.pdf');
    },
  };
})();
