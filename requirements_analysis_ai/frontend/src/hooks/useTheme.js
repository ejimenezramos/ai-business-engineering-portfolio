import { useEffect, useState } from 'react'

const KEY = 'requirements-analyzer-theme'

function stored() {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}

/** Light by default; the choice is remembered in this browser. */
export function useTheme() {
  const [theme, setTheme] = useState(() => (stored() === 'dark' ? 'dark' : 'light'))
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem(KEY, theme)
    } catch {
      // Storage can be blocked: the theme still works for this visit.
    }
  }, [theme])
  return [theme, () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))]
}
