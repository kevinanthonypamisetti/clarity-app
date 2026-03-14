/* ── REFLECT MODULE ── */

const Reflect = (() => {
  function init() {
    _renderPrompts();
    document.getElementById('generateInsightBtn').addEventListener('click', generateInsight);
  }

  function _renderPrompts() {
    const container = document.getElementById('promptCards');

    container.innerHTML = REFLECT_PROMPTS.map((p, i) => `
      <div class="prompt-card">
        <div class="prompt-number">Prompt ${String(i + 1).padStart(2, '0')}</div>
        <p class="prompt-question">${p.q}</p>
        <div class="prompt-voice-row">
          <textarea
            class="prompt-answer"
            id="prompt-${i}"
            placeholder="Speak or write honestly…"
          ></textarea>
          <button
            class="voice-btn"
            id="voicePrompt-${i}"
            data-target="prompt-${i}"
            style="margin-top:0.3rem"
          >🎙️</button>
        </div>
        <div class="voice-hint" id="voiceHint-prompt-${i}" style="margin-top:0.3rem">
          <span class="voice-wave">
            <span></span><span></span><span></span><span></span><span></span>
          </span>
          Listening…
        </div>
      </div>
    `).join('');

    // Wire voice buttons
    REFLECT_PROMPTS.forEach((_, i) => {
      document.getElementById(`voicePrompt-${i}`).addEventListener('click', () =>
        Voice.toggle(`prompt-${i}`, `voicePrompt-${i}`));
    });
  }

  function generateInsight() {
    const answers = REFLECT_PROMPTS
      .map((_, i) => document.getElementById('prompt-' + i)?.value.trim())
      .filter(Boolean);

    if (answers.length < 2) {
      UI.toast('Answer at least 2 prompts first.');
      return;
    }

    const ins = INSIGHTS[Math.floor(Math.random() * INSIGHTS.length)];
    document.getElementById('insightText').textContent     = ins.text;
    document.getElementById('insightQuestion').textContent = '→ ' + ins.q;

    const box = document.getElementById('aiInsight');
    box.classList.remove('hidden');
    box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    UI.toast('Insight generated ✓');
  }

  return { init };
})();
