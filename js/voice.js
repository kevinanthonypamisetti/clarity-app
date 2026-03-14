/* ── VOICE INPUT ── */

const Voice = (() => {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let activeRec = null;
  let activeBtnId = null;

  function toggle(targetId, btnId) {
    if (!SR) { UI.toast('Voice requires Chrome or Edge.'); return; }

    const btn    = document.getElementById(btnId);
    const hint   = document.getElementById('voiceHint-' + targetId);
    const target = document.getElementById(targetId);

    // If already listening on this button — stop
    if (activeBtnId === btnId && activeRec) {
      activeRec.stop();
      return;
    }

    // Stop any other active session
    if (activeRec) activeRec.stop();

    const rec = new SR();
    rec.continuous      = true;
    rec.interimResults  = true;
    rec.lang            = 'en-US';

    activeRec   = rec;
    activeBtnId = btnId;

    let finalText = target.value || '';

    rec.onstart = () => {
      btn.classList.add('listening');
      btn.textContent = '⏹';
      if (hint) hint.classList.add('visible');
      UI.toast('Listening… 🎙️');
    };

    rec.onresult = (e) => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i].transcript;
        if (e.results[i].isFinal) {
          finalText += (finalText && !finalText.endsWith(' ') ? ' ' : '') + t.trim();
        } else {
          interim = t;
        }
      }
      target.value = finalText + (interim ? ' ' + interim : '');

      // Side-effects
      if (targetId === 'thoughtInput') Thoughts.updateCharCount();
      if (target.tagName === 'TEXTAREA') {
        UI.autoResize(target);
        target.scrollTop = target.scrollHeight;
      }
    };

    rec.onerror = (e) => {
      if (e.error === 'not-allowed') UI.toast('Microphone access denied.');
      else if (e.error !== 'no-speech') UI.toast('Voice error: ' + e.error);
      _stopUI(btn, hint);
    };

    rec.onend = () => {
      _stopUI(btn, hint);
      activeRec   = null;
      activeBtnId = null;
      if (targetId === 'thoughtInput') Thoughts.updateCharCount();
    };

    rec.start();
  }

  function _stopUI(btn, hint) {
    if (btn)  { btn.classList.remove('listening'); btn.textContent = '🎙️'; }
    if (hint) hint.classList.remove('visible');
  }

  return { toggle };
})();
