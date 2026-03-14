/* ── AUTH MODULE ── */

const Auth = (() => {
  let _allUsers = [];

  function init() {
    _allUsers = Storage.getUsers();
    _renderUserPills();

    document.getElementById('loginBtn').addEventListener('click', _doLogin);
    document.getElementById('loginName').addEventListener('keydown', e => {
      if (e.key === 'Enter') _doLogin();
    });
    document.getElementById('userBadge').addEventListener('click', logout);
  }

  function _doLogin() {
    const name = document.getElementById('loginName').value.trim();
    if (!name) { UI.toast('Please enter your name.'); return; }
    loginAs(name);
  }

  function loginAs(name) {
    if (!_allUsers.includes(name)) {
      _allUsers.push(name);
      Storage.saveUsers(_allUsers);
    }
    App.startSession(name);

    // Animate out login screen
    const ls = document.getElementById('loginScreen');
    ls.style.opacity    = '0';
    ls.style.transition = 'opacity 0.3s';
    setTimeout(() => { ls.style.display = 'none'; }, 300);

    document.getElementById('navAvatar').textContent = name.charAt(0).toUpperCase();
    document.getElementById('navName').textContent   = name;

    document.getElementById('app').classList.remove('app-hidden');
    document.getElementById('app').classList.add('app-visible');

    UI.toast('Welcome back, ' + name + ' 👋');
  }

  function logout() {
    App.endSession();

    const ls = document.getElementById('loginScreen');
    ls.style.display    = 'flex';
    ls.style.opacity    = '1';
    ls.style.transition = '';

    document.getElementById('app').classList.add('app-hidden');
    document.getElementById('app').classList.remove('app-visible');
    document.getElementById('loginName').value = '';

    _allUsers = Storage.getUsers();
    _renderUserPills();
  }

  function _renderUserPills() {
    const sec   = document.getElementById('loginUsersSection');
    const pills = document.getElementById('userPills');

    if (!_allUsers.length) { sec.classList.add('hidden'); return; }

    sec.classList.remove('hidden');
    pills.innerHTML = _allUsers.map(u =>
      `<span class="user-pill" data-name="${UI.escHtml(u)}">${UI.escHtml(u)}</span>`
    ).join('');

    pills.querySelectorAll('.user-pill').forEach(pill =>
      pill.addEventListener('click', () => loginAs(pill.dataset.name)));
  }

  return { init };
})();
