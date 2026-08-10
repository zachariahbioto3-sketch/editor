const THEME_KEY = 'nn_theme';
const ACCENT_KEY = 'nn_accent';

export const defaultAccent = '#adc6ff';
export const defaultTheme = 'dark';

export const darkVars = {
  '--bg-primary': '#131313',
  '--bg-surface': '#1a1a1a',
  '--bg-elevated': '#202020',
  '--border': '#2a2a2a',
  '--border-focus': '#3a3a3a',
  '--text-primary': '#e8e8e8',
  '--text-muted': '#888888',
  '--text-faint': '#444444',
};

export const lightVars = {
  '--bg-primary': '#f5f5f5',
  '--bg-surface': '#ffffff',
  '--bg-elevated': '#ebebeb',
  '--border': '#e0e0e0',
  '--border-focus': '#cccccc',
  '--text-primary': '#111111',
  '--text-muted': '#555555',
  '--text-faint': '#aaaaaa',
};

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const full = clean.length === 3
    ? clean.split('').map(c => c + c).join('')
    : clean;
  const num = parseInt(full, 16);
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

function accentMuted(hex, theme) {
  const { r, g, b } = hexToRgb(hex);
  const alpha = theme === 'dark' ? '0.12' : '0.15';
  return `rgba(${r},${g},${b},${alpha})`;
}

export function applyTheme(theme, accent) {
  const root = document.documentElement;
  const vars = theme === 'dark' ? darkVars : lightVars;
  Object.entries(vars).forEach(([k, v]) => root.style.setProperty(k, v));
  root.style.setProperty('--accent', accent);
  root.style.setProperty('--accent-hover', accent);
  root.style.setProperty('--accent-muted', accentMuted(accent, theme));
  root.setAttribute('data-theme', theme);
}

export function loadTheme() {
  return {
    theme: localStorage.getItem(THEME_KEY) || defaultTheme,
    accent: localStorage.getItem(ACCENT_KEY) || defaultAccent,
  };
}

export function saveTheme(theme, accent) {
  localStorage.setItem(THEME_KEY, theme);
  localStorage.setItem(ACCENT_KEY, accent);
}