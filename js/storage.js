/* ── PER-USER STORAGE ── */

const Storage = (() => {
  function _key(user, k) {
    return STORAGE_PREFIX + user.toLowerCase().replace(/\s+/g, '_') + '_' + k;
  }

  function save(user, data) {
    localStorage.setItem(_key(user, 'thoughts'), JSON.stringify(data.thoughts));
    localStorage.setItem(_key(user, 'tasks'),    JSON.stringify(data.tasks));
    localStorage.setItem(_key(user, 'chats'),    JSON.stringify(data.chats));
  }

  function load(user) {
    const thoughts = JSON.parse(localStorage.getItem(_key(user, 'thoughts')) || '[]')
      .map(t => ({ ...t, time: new Date(t.time) }));

    const tasks = JSON.parse(localStorage.getItem(_key(user, 'tasks')) || '[]');

    const chats = JSON.parse(localStorage.getItem(_key(user, 'chats')) || '[]')
      .map(c => ({
        ...c,
        createdAt: new Date(c.createdAt),
        updatedAt: new Date(c.updatedAt),
        messages: c.messages.map(m => ({ ...m, time: new Date(m.time) })),
      }));

    return { thoughts, tasks, chats };
  }

  function getUsers() {
    return JSON.parse(localStorage.getItem(STORAGE_KEY_USERS) || '[]');
  }

  function saveUsers(users) {
    localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(users));
  }

  return { save, load, getUsers, saveUsers };
})();
