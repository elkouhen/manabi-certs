import { useSyncExternalStore } from 'react'

export type Theme = 'auto' | 'light' | 'dark'

// La même clé est lue dans index.html, avant le premier affichage.
const KEY = 'eclaircie.theme'
const system = matchMedia('(prefers-color-scheme: dark)')
const bars = [...document.querySelectorAll<HTMLMetaElement>('meta[name=theme-color]')]
const [day, night] = bars.map((m) => m.content)
const watchers = new Set<() => void>()
const watch = (fn: () => void) => { watchers.add(fn); return () => void watchers.delete(fn) }
const parse = (value: string | null | undefined): Theme => (value === 'light' || value === 'dark' ? value : 'auto')
let theme = parse(document.documentElement.dataset.theme)

export const isDark = () => (theme === 'auto' ? system.matches : theme === 'dark')

function apply() {
  const root = document.documentElement
  if (theme === 'auto') delete root.dataset.theme
  else root.dataset.theme = theme
  // La barre du navigateur suit le choix, même contraire à celui de l'appareil.
  bars.forEach((m, i) => (m.content = (theme === 'auto' ? i === 1 : theme === 'dark') ? night! : day!))
  watchers.forEach((fn) => fn())
}
apply()
system.addEventListener('change', apply)
// Choisi dans un autre onglet.
addEventListener('storage', (e) => { if (e.key === KEY || e.key === null) { theme = parse(e.newValue); apply() } })

export function setTheme(next: Theme) {
  theme = next
  try {
    if (next === 'auto') localStorage.removeItem(KEY)
    else localStorage.setItem(KEY, next)
  } catch { /* Sans stockage, le choix vaut pour cette visite. */ }
  apply()
}
export const onTheme = watch
export const useTheme = () => useSyncExternalStore(watch, () => theme)
