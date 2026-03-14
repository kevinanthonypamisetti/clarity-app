/* ── THOUGHTS MODULE ── */

const Thoughts = (() => {
  let _state  = null;   // reference to App state
  let _filter = 'all';

  function init(state) {
    _state = state;

    document.getElementById('thoughtInput').addEventListener('input', updateCharCount);
    document.getElementById('saveThoughtBtn').addEventListener('click', save);
    document.getElementById('tagProcrastin').addEventListener('click', () => saveWithTag('procrastination'));
    document.getElementById('tagIdea').addEventListener('click', () => saveWithTag('idea'));

    document.getElementById('voiceThought').addEventListener('click', () =>
      Voice.toggle('thoughtInput', 'voiceThought'));

    document.getElementById('thoughtsFilter').addEventListener('click', e => {
      const btn = e.target.closest('.filter-tag');
      if (!btn) return;
      _filter = btn.dataset.filter;
      document.querySelectorAll('.filter-tag').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      render();
    });
  }

  function updateCharCount() {
    const len = document.getElementById('thoughtInput').value.length;
    document.getElementById('charCount').textContent = len + ' char' + (len !== 1 ? 's' : '');
  }

  function detectTag(text) {
    if (/avoid|procrastin|later|putting off|delay|not doing|keep avoiding/i.test(text)) return 'procrastination';
    if (/anxious|worry|stress|afraid|fear|nervous|overwhelm/i.test(text))              return 'anxiety';
    if (/idea|what if|should i|could|maybe|try|what about/i.test(text))                return 'idea';
    return 'unclear';
  }

  function save() {
    const text = document.getElementById('thoughtInput').value.trim();
    if (!text) { UI.toast('Write something first.'); return; }
    saveWithTag(detectTag(text));
  }

  function saveWithTag(tag) {
    const text = document.getElementById('thoughtInput').value.trim();
    if (!text) { UI.toast('Write something first.'); return; }
    _state.thoughts.unshift({ id: Date.now(), text, tag, time: new Date() });
    document.getElementById('thoughtInput').value = '';
    updateCharCount();
    App.persist();
    render();
    App.updateRagCount();
    UI.toast('Thought captured & saved to your knowledge base ✓');
  }

  function deleteThought(id) {
    _state.thoughts = _state.thoughts.filter(t => t.id !== id);
    App.persist();
    render();
  }

  function convertToTask(id) {
    const t = _state.thoughts.find(t => t.id === id);
    if (!t) return;
    _state.tasks.unshift({
      id: Date.now(),
      text: t.text.substring(0, 70) + (t.text.length > 70 ? '…' : ''),
      priority: 'high',
      done: false,
    });
    App.persist();
    Tasks.render();
    Tasks.updateStats();
    UI.showPage('tasks');
    UI.toast('Moved to task list ✓');
  }

  function render() {
    const grid     = document.getElementById('thoughtsGrid');
    const filtered = _filter === 'all'
      ? _state.thoughts
      : _state.thoughts.filter(t => t.tag === _filter);

    if (!filtered.length) {
      grid.innerHTML = UI.emptyState('🌿', 'No thoughts here yet. Write something above.');
      return;
    }

    grid.innerHTML = filtered.map(t => `
      <div class="thought-card">
        <p class="thought-card-text">${UI.escHtml(t.text)}</p>
        <div class="thought-card-meta">
          <div style="display:flex;gap:0.4rem;align-items:center;flex-wrap:wrap">
            <span class="thought-tag tag-${t.tag}">${TAG_LABELS[t.tag] || t.tag}</span>
            ${t.tag === 'procrastination'
              ? `<button class="btn-secondary convert-btn" data-id="${t.id}">→ Task</button>`
              : ''}
          </div>
          <div class="thought-meta-right">
            <span class="thought-time">${UI.fmtTime(t.time)}</span>
            <button class="icon-btn" data-delete="${t.id}">✕</button>
          </div>
        </div>
      </div>
    `).join('');

    // Delegate clicks
    grid.querySelectorAll('[data-delete]').forEach(btn =>
      btn.addEventListener('click', () => deleteThought(+btn.dataset.delete)));
    grid.querySelectorAll('.convert-btn').forEach(btn =>
      btn.addEventListener('click', () => convertToTask(+btn.dataset.id)));
  }

  return { init, render, updateCharCount };
})();
