/* ── APP BOOTSTRAP ── */

const App = (() => {
  let _user  = null;
  let _state = { thoughts: [], tasks: [], chats: [] };

  function currentUser() { return _user; }

  function persist() {
    if (_user) Storage.save(_user, _state);
  }

  function updateRagCount() {
    const count = RAG.buildKnowledgeBase(_state).length;
    document.getElementById('ragContextCount').textContent = count;
  }

  function startSession(name) {
    _user  = name;
    _state = Storage.load(name);

    // Init all modules with shared state
    Thoughts.init(_state);
    Tasks.init(_state);
    Timer.init();
    Reflect.init();
    Chat.init(_state);

    // Wire nav tabs
    document.querySelectorAll('.nav-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        UI.showPage(tab.dataset.page);
        if (tab.dataset.page === 'chat') updateRagCount();
      });
    });

    // Initial renders
    Thoughts.render();
    Tasks.render();
    Tasks.updateStats();
    Chat.renderList();
    updateRagCount();

    // Quote strip
    document.getElementById('quoteStrip').textContent =
      QUOTES[Math.floor(Math.random() * QUOTES.length)];
  }

  function endSession() {
    persist();
    _user  = null;
    _state = { thoughts: [], tasks: [], chats: [] };
  }

  // Bootstrap on DOM ready
  document.addEventListener('DOMContentLoaded', () => {
    Auth.init();
  });

  return { currentUser, persist, updateRagCount, startSession, endSession };
})();
