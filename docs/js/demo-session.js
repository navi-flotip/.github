(function () {
  'use strict';
  const M = window.FlotipModel;
  const key = 'flotip-integrated-demo-v2';
  let warning = '';
  const listeners = [];

  function load(raw) {
    if (!raw) return null;
    const state = JSON.parse(raw);
    if (state.version !== 2 || !Array.isArray(state.trips) || !state.trips.length) return null;
    return M.migrate(state);
  }

  function loadStored() {
    try { return load(localStorage.getItem(key)); }
    catch {
      warning = 'El navegador no pudo leer los datos guardados de la demo.';
      return null;
    }
  }

  let state = loadStored() || M.initial();
  let saved = true;
  function notify() {
    listeners.forEach(listener => listener(state));
  }

  function persist() {
    try {
      localStorage.setItem(key, JSON.stringify(state));
      saved = true;
      warning = '';
    } catch {
      saved = false;
      warning = 'No fue posible conservar los cambios fuera de esta sesión.';
    }
    notify();
  }

  window.FlotipDemo = {
    get state() { return state; },
    get warning() { return warning; },
    dispatch(action, payload, context) {
      const previous = saved ? loadStored() || state : state;
      const next = M.reduce(previous, action, payload, context);
      state = next.state;
      persist();
      return next.result;
    },
    reset() { state = M.initial(); persist(); },
    subscribe(listener) { listeners.push(listener); }
  };

  window.addEventListener('storage', event => {
    if (event.key !== key || !saved) return;
    const next = loadStored();
    if (!next) return;
    state = next;
    notify();
  });
})();


(function () {
  'use strict';
  const roles = Object.freeze({
    admin: 'overview',
    supervisor: 'inventory',
    driver: 'driver',
    auditor: 'audit',
    accountant: 'overview'
  });
  const roleKey = 'flotip-demo-role';
  const themeKey = 'flotip-demo-theme';
  const get = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const set = (key, value) => { try { localStorage.setItem(key, value); } catch {} };
  const validRole = role => Object.hasOwn(roles, role);
  window.FlotipDemo.profile = {
    roles,
    choose(requested, fallback) {
      const saved = get(roleKey);
      const role = [requested, fallback, saved].find(validRole) || 'admin';
      set(roleKey, role);
      return role;
    }
  };
  const root = document.documentElement;
  if (!root) return;
  const applyTheme = theme => {
    root.dataset.theme = theme;
    document.querySelectorAll('[data-theme-toggle]').forEach(button => {
      button.setAttribute('aria-pressed', String(theme === 'day'));
      button.textContent = theme === 'day' ? 'Modo noche' : 'Modo día';
    });
  };
  applyTheme(get(themeKey) === 'day' ? 'day' : 'night');
  document.addEventListener('click', event => {
    if (!event.target.closest('[data-theme-toggle]')) return;
    const theme = root.dataset.theme === 'day' ? 'night' : 'day';
    set(themeKey, theme);
    applyTheme(theme);
  });
  window.addEventListener('storage', event => {
    if (event.key === themeKey) applyTheme(event.newValue === 'day' ? 'day' : 'night');
  });
})();
