/* ── POMODORO TIMER ── */

const Timer = (() => {
  let seconds  = 25 * 60;
  let interval = null;
  let running  = false;

  function init() {
    document.getElementById('timerStart').addEventListener('click', start);
    document.getElementById('timerPause').addEventListener('click', pause);
    document.getElementById('timerReset').addEventListener('click', reset);
  }

  function start() {
    if (running) return;
    running  = true;
    interval = setInterval(() => {
      if (seconds <= 0) {
        clearInterval(interval);
        running = false;
        UI.toast('Focus session complete! Take a break ☕');
        return;
      }
      seconds--;
      _render();
    }, 1000);
  }

  function pause() {
    clearInterval(interval);
    running = false;
  }

  function reset() {
    pause();
    seconds = 25 * 60;
    _render();
  }

  function _render() {
    const m = String(Math.floor(seconds / 60)).padStart(2, '0');
    const s = String(seconds % 60).padStart(2, '0');
    document.getElementById('timerDisplay').textContent = `${m}:${s}`;
  }

  return { init };
})();
