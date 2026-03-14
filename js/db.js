/**
 * db.js — Per-user localStorage database
 *
 * Each user's data is stored under a namespaced key:
 *   clarity_u_<username>_thoughts
 *   clarity_u_<username>_tasks
 *   clarity_u_<username>_chats
 *
 * Global:
 *   clarity_users  — list of all known usernames
 */

const DB = (() => {
  const PREFIX = 'clarity_u_';
  const USERS_KEY = 'clarity_users';

  // ── Helpers ──────────────────────────────────────
  function userKey(username, store) {
    const safe = username.toLowerCase().replace(/\s+/g, '_');
    return `${PREFIX}${safe}_${store}`;
  }

  function serialize(data) {
    return JSON.stringify(data);
  }

  function deserialize(raw, fallback = []) {
    try { return JSON.parse(raw) ?? fallback; }
    catch { return fallback; }
  }

  // ── User registry ─────────────────────────────────
  function getUsers() {
    return deserialize(localStorage.getItem(USERS_KEY), []);
  }

  function saveUsers(users) {
    localStorage.setItem(USERS_KEY, serialize(users));
  }

  function registerUser(username) {
    const users = getUsers();
    if (!users.includes(username)) {
      users.push(username);
      saveUsers(users);
    }
  }

  // ── Load all user data ────────────────────────────
  function loadUser(username) {
    const thoughts = deserialize(localStorage.getItem(userKey(username, 'thoughts')), [])
      .map(t => ({ ...t, time: new Date(t.time) }));

    const tasks = deserialize(localStorage.getItem(userKey(username, 'tasks')), []);

    const chats = deserialize(localStorage.getItem(userKey(username, 'chats')), [])
      .map(c => ({
        ...c,
        createdAt: new Date(c.createdAt),
        updatedAt: new Date(c.updatedAt),
        messages: (c.messages || []).map(m => ({ ...m, time: new Date(m.time) })),
      }));

    return { thoughts, tasks, chats };
  }

  // ── Save all user data ────────────────────────────
  function saveUser(username, { thoughts, tasks, chats }) {
    localStorage.setItem(userKey(username, 'thoughts'), serialize(thoughts));
    localStorage.setItem(userKey(username, 'tasks'),    serialize(tasks));
    localStorage.setItem(userKey(username, 'chats'),    serialize(chats));
  }

  // ── Atomic saves per store ────────────────────────
  function saveThoughts(username, thoughts) {
    localStorage.setItem(userKey(username, 'thoughts'), serialize(thoughts));
  }

  function saveTasks(username, tasks) {
    localStorage.setItem(userKey(username, 'tasks'), serialize(tasks));
  }

  function saveChats(username, chats) {
    localStorage.setItem(userKey(username, 'chats'), serialize(chats));
  }

  // ── Public API ────────────────────────────────────
  return {
    getUsers,
    registerUser,
    loadUser,
    saveUser,
    saveThoughts,
    saveTasks,
    saveChats,
  };
})();
