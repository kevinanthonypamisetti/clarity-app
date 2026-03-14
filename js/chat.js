/* ── CHAT MODULE ── */

const Chat = (() => {
  let _state      = null;
  let _activeId   = null;

  function init(state) {
    _state = state;

    document.getElementById('newChatBtn').addEventListener('click', newChat);
    document.getElementById('chatSendBtn').addEventListener('click', send);
    document.getElementById('voiceChat').addEventListener('click', () =>
      Voice.toggle('chatInput', 'voiceChat'));

    const textarea = document.getElementById('chatInput');
    textarea.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
    });
    textarea.addEventListener('input', () => UI.autoResize(textarea));

    // Suggestion chips
    document.getElementById('chatSuggestions').addEventListener('click', e => {
      const chip = e.target.closest('.chat-suggestion');
      if (!chip) return;
      document.getElementById('chatInput').value = chip.dataset.text;
      _hideSuggestions();
      send();
    });
  }

  /* ── CONVERSATIONS ── */

  function newChat() {
    const id   = Date.now().toString();
    const chat = { id, title: 'New Conversation', messages: [], createdAt: new Date(), updatedAt: new Date() };
    _state.chats.unshift(chat);
    _activeId = id;
    App.persist();
    renderList();
    _renderMessages();
    _showSuggestions();
    document.getElementById('chatTitle').textContent = 'New Conversation';
  }

  function selectChat(id) {
    _activeId = id;
    renderList();
    _renderMessages();
    _hideSuggestions();
    const c = _state.chats.find(c => c.id === id);
    if (c) document.getElementById('chatTitle').textContent = c.title;
  }

  function deleteChat(id) {
    _state.chats = _state.chats.filter(c => c.id !== id);
    if (_activeId === id) {
      _activeId = null;
      _resetWindow();
    }
    App.persist();
    renderList();
  }

  function renderList() {
    const list = document.getElementById('chatList');

    if (!_state.chats.length) {
      list.innerHTML = UI.emptyState('💬', 'No conversations yet.');
      return;
    }

    list.innerHTML = _state.chats.map(c => {
      const last    = c.messages[c.messages.length - 1];
      const snippet = last
        ? last.content.substring(0, 52) + (last.content.length > 52 ? '…' : '')
        : 'Start a conversation';
      const hasRag  = c.messages.some(m => m.ragCtx && m.ragCtx.length > 0);

      return `
        <div class="chat-preview-item ${c.id === _activeId ? 'active' : ''}" data-id="${c.id}">
          <button class="chat-preview-delete" data-delete="${c.id}">✕</button>
          <div class="chat-preview-title">${UI.escHtml(c.title)}</div>
          <div class="chat-preview-snippet">${UI.escHtml(snippet)}</div>
          <div class="chat-preview-time">
            ${UI.fmtDateShort(c.updatedAt)}
            ${hasRag ? '<span class="rag-chip">🧠 RAG</span>' : ''}
          </div>
        </div>
      `;
    }).join('');

    list.querySelectorAll('.chat-preview-item').forEach(el => {
      el.addEventListener('click', () => selectChat(el.dataset.id));
    });
    list.querySelectorAll('.chat-preview-delete').forEach(btn => {
      btn.addEventListener('click', e => { e.stopPropagation(); deleteChat(btn.dataset.delete); });
    });
  }

  /* ── SEND ── */

  async function send() {
    const input = document.getElementById('chatInput');
    const text  = input.value.trim();
    if (!text) return;

    input.value = '';
    UI.autoResize(input);
    _hideSuggestions();

    if (!_activeId) newChat();
    const chat = _state.chats.find(c => c.id === _activeId);
    if (!chat) return;

    // Add user message
    chat.messages.push({ role: 'user', content: text, time: new Date() });
    if (chat.messages.length === 1) {
      chat.title = text.substring(0, 40) + (text.length > 40 ? '…' : '');
      document.getElementById('chatTitle').textContent = chat.title;
    }
    chat.updatedAt = new Date();
    _renderMessages();
    renderList();

    // RAG retrieval
    const ragEl = document.getElementById('ragSearching');
    ragEl.classList.remove('hidden');
    const ctx = RAG.retrieve(text, _state, 6);
    await new Promise(r => setTimeout(r, 700));
    ragEl.classList.add('hidden');

    // Typing indicator
    const msgBox = document.getElementById('chatMessages');
    const typingEl = document.createElement('div');
    typingEl.className = 'msg ai';
    typingEl.id = 'typingIndicator';
    typingEl.innerHTML = '<div class="typing-indicator"><span></span><span></span><span></span></div>';
    msgBox.appendChild(typingEl);
    msgBox.scrollTop = msgBox.scrollHeight;

    // Build API history
    const history = chat.messages.slice(0, -1).map(m => ({
      role:    m.role === 'user' ? 'user' : 'assistant',
      content: m.content,
    }));
    history.push({ role: 'user', content: text + RAG.formatContext(ctx) });

    const systemPrompt = `You are Clarity, a personal focus and mental clarity companion for ${App.currentUser()}. You help them understand procrastination patterns, organise thoughts, prioritise tasks, and build self-awareness.

You have access to this user's personal thoughts, tasks, and reflections via a RAG system. When context is injected between the RAG markers, use it naturally — never say "according to your data" or "your context says". Just respond as if you genuinely know them.

Tone: warm, direct, insightful. Ask good follow-up questions. Turn overwhelm into clarity. Keep responses to 2–4 paragraphs unless more detail is requested.`;

    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model:      'claude-sonnet-4-20250514',
          max_tokens: 1000,
          system:     systemPrompt,
          messages:   history,
        }),
      });

      const data    = await res.json();
      const aiText  = data.content?.[0]?.text || 'I had trouble responding. Please try again.';

      document.getElementById('typingIndicator')?.remove();
      chat.messages.push({ role: 'ai', content: aiText, time: new Date(), ragCtx: ctx });
      chat.updatedAt = new Date();
      App.persist();
      _renderMessages();
      renderList();

    } catch (err) {
      document.getElementById('typingIndicator')?.remove();
      chat.messages.push({ role: 'ai', content: 'Connection error. Please try again.', time: new Date(), ragCtx: [] });
      _renderMessages();
      UI.toast('Connection error — please try again.');
    }
  }

  /* ── RENDER ── */

  function _renderMessages() {
    const box  = document.getElementById('chatMessages');
    const chat = _state.chats.find(c => c.id === _activeId);

    if (!chat || !chat.messages.length) {
      _resetWindow();
      return;
    }

    box.innerHTML = chat.messages.map(m => `
      <div class="msg ${m.role}">
        <div class="msg-bubble">${UI.escHtml(m.content)}</div>
        ${m.ragCtx && m.ragCtx.length
          ? `<div class="msg-rag-ctx">🔍 ${m.ragCtx.length} memor${m.ragCtx.length === 1 ? 'y' : 'ies'} retrieved</div>`
          : ''}
        <div class="msg-time">${UI.fmtTime(m.time)}</div>
      </div>
    `).join('');

    box.scrollTop = box.scrollHeight;
  }

  function _resetWindow() {
    document.getElementById('chatMessages').innerHTML = `
      <div class="welcome-chat" id="welcomeChat">
        <div class="welcome-chat-icon">🌿</div>
        <div class="welcome-chat-title">Your clarity companion</div>
        <p class="welcome-chat-sub">I know your thoughts, tasks, and reflections. Ask me anything — I'll draw on your personal context to help you think clearly.</p>
      </div>`;
    document.getElementById('chatTitle').textContent = 'New Conversation';
    _showSuggestions();
  }

  function _showSuggestions() { document.getElementById('chatSuggestions').style.display = 'flex'; }
  function _hideSuggestions() { document.getElementById('chatSuggestions').style.display = 'none'; }

  return { init, renderList };
})();
