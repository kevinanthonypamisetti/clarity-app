/* ── UI HELPERS ── */

const UI = (() => {
  let toastTimer = null;

  function toast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
  }

  function escHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function fmtTime(d) {
    if (!d) return '';
    return new Date(d).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  }

  function fmtDateShort(d) {
    if (!d) return '';
    const dt    = new Date(d);
    const today = new Date();
    return dt.toDateString() === today.toDateString()
      ? 'Today ' + fmtTime(dt)
      : dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  function autoResize(el) {
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 120) + 'px';
  }

  function showPage(name) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
    document.getElementById('page-' + name).classList.add('active');
    const tab = document.querySelector(`.nav-tab[data-page="${name}"]`);
    if (tab) tab.classList.add('active');
  }

  function emptyState(icon, text) {
    return `<div class="empty-state"><div class="empty-icon">${icon}</div><p class="empty-text">${text}</p></div>`;
  }

  return { toast, escHtml, fmtTime, fmtDateShort, autoResize, showPage, emptyState };
})();
