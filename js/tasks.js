/* ── TASKS MODULE ── */

const Tasks = (() => {
  let _state = null;

  function init(state) {
    _state = state;

    document.getElementById('addTaskBtn').addEventListener('click', add);
    document.getElementById('taskInput').addEventListener('keydown', e => {
      if (e.key === 'Enter') add();
    });
    document.getElementById('voiceTask').addEventListener('click', () =>
      Voice.toggle('taskInput', 'voiceTask'));
  }

  function add() {
    const input = document.getElementById('taskInput');
    const text  = input.value.trim();
    if (!text) { UI.toast('Enter a task first.'); return; }

    const priority = document.getElementById('taskPriority').value;
    _state.tasks.unshift({ id: Date.now(), text, priority, done: false });
    input.value = '';
    App.persist();
    render();
    updateStats();
    UI.toast('Task added ✓');
  }

  function toggle(id) {
    const t = _state.tasks.find(t => t.id === id);
    if (t) { t.done = !t.done; App.persist(); render(); updateStats(); }
  }

  function remove(id) {
    _state.tasks = _state.tasks.filter(t => t.id !== id);
    App.persist();
    render();
    updateStats();
  }

  function render() {
    const list = document.getElementById('taskList');
    const foc  = document.getElementById('focusPicks');

    if (!_state.tasks.length) {
      list.innerHTML = UI.emptyState('✨', 'A clear slate. What matters most today?');
      foc.innerHTML  = '<p style="font-size:0.75rem;color:var(--warm-gray);font-style:italic">Add high-priority tasks to see them here.</p>';
      return;
    }

    const dotClass = { high: 'p-high', med: 'p-med', low: 'p-low' };

    list.innerHTML = _state.tasks.map(t => `
      <div class="task-item ${t.done ? 'done' : ''}" data-id="${t.id}">
        <div class="task-check">${t.done ? '✓' : ''}</div>
        <span class="task-text">${UI.escHtml(t.text)}</span>
        <div class="task-priority-dot ${dotClass[t.priority]}"></div>
        <button class="task-delete" data-delete="${t.id}">✕</button>
      </div>
    `).join('');

    // Delegate events
    list.querySelectorAll('.task-item').forEach(el => {
      el.addEventListener('click', () => toggle(+el.dataset.id));
    });
    list.querySelectorAll('.task-delete').forEach(btn => {
      btn.addEventListener('click', e => { e.stopPropagation(); remove(+btn.dataset.delete); });
    });

    // Focus picks
    const hi = _state.tasks.filter(t => t.priority === 'high' && !t.done).slice(0, 3);
    if (hi.length) {
      foc.innerHTML = hi.map(t => `
        <div class="focus-item" data-id="${t.id}">
          <span>🔴</span><span>${UI.escHtml(t.text)}</span>
        </div>
      `).join('');
      foc.querySelectorAll('.focus-item').forEach(el =>
        el.addEventListener('click', () => toggle(+el.dataset.id)));
    } else {
      foc.innerHTML = '<p style="font-size:0.75rem;color:var(--sage);font-style:italic">All high-priority tasks done! 🎉</p>';
    }
  }

  function updateStats() {
    const done  = _state.tasks.filter(t => t.done).length;
    const total = _state.tasks.length;
    const pct   = total ? Math.round((done / total) * 100) : 0;

    document.getElementById('statDone').textContent    = done;
    document.getElementById('statLeft').textContent    = total - done;
    document.getElementById('progressPct').textContent = pct + '%';
    document.getElementById('progressBar').style.width = pct + '%';
  }

  return { init, render, updateStats };
})();
