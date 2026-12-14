const STORAGE_KEY = 'roi-calculator-theme'

export function getInitialTheme() {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved === 'dark' || saved === 'light') return saved
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function applyTheme(theme) {
  document.documentElement.dataset.theme = theme
}

export function saveTheme(theme) {
  localStorage.setItem(STORAGE_KEY, theme)
}

export const chartColors = {
  dark: { grid: '#2e2e50', axis: '#9ba3c0', tooltipBg: '#0d0d1a', tooltipText: '#f4f6fb' },
  light: { grid: '#d5dbea', axis: '#566080', tooltipBg: '#ffffff', tooltipText: '#14152b' },
}
