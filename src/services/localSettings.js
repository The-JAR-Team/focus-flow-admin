// What this browser remembers by itself.
// All FocusFlow apps are on the same site, so the name needs the app in it.
const NAME = 'focusflow-admin:settings';
const listeners = new Set();

export const getSettings = () => {
  try {
    return JSON.parse(localStorage.getItem(NAME)) || {};
  } catch {
    return {};
  }
};

export const saveSettings = (changes) => {
  try {
    localStorage.setItem(NAME, JSON.stringify({ ...getSettings(), ...changes }));
  } catch (error) {
    console.warn('Not remembered:', error.message); // storage is full or blocked
  }
  listeners.forEach((listener) => listener());
};

export const subscribeToSettings = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
