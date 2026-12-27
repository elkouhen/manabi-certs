import { useEffect, useSyncExternalStore } from 'react'

export type Theme = 'auto' | 'light' | 'dark'

// La même clé est lue dans index.html, avant le premier affichage.
const KEY = 'eclaircie.theme'
const system = matchMedia('(prefers-color-scheme: dark)')
const bars = [...document.querySelectorAll<HTMLMetaElement>('meta[name=theme-color]')]
const watchers = new Set<() => void>()
const watch = (fn: () => void) => { watchers.add(fn); return () => void watchers.delete(fn) }
const parse = (value: string | null | undefined): Theme => (value === 'light' || value === 'dark' ? value : 'auto')
let theme = parse(document.documentElement.dataset.theme)


function apply() {
  const root = document.documentElement
  if (theme === 'auto') delete root.dataset.theme
  else root.dataset.theme = theme
  // La barre du navigateur prend la couleur du haut de la page, même contraire à celle de l'appareil.
  const color = getComputedStyle(document.querySelector('.wash') ?? document.body).backgroundColor
  for (const m of bars) m.content = color
  watchers.forEach((fn) => fn())
}
apply()
system.addEventListener('change', apply)
// Choisi dans un autre onglet.
addEventListener('storage', (e) => { if (e.key === KEY || e.key === null) { theme = parse(e.newValue); apply() } })

/** La teinte légère d'une certification. Lue aussi dans index.html, avant le premier affichage. */
export function tint(cert: string) {
  const root = document.documentElement
  if (root.dataset.cert === cert) return
  root.dataset.cert = cert
  apply()
}

export function setTheme(next: Theme) {
  theme = next
  try {
    if (next === 'auto') localStorage.removeItem(KEY)
    else localStorage.setItem(KEY, next)
  } catch { /* Sans stockage, le choix vaut pour cette visite. */ }
  apply()
}
export const useTheme = () => useSyncExternalStore(watch, () => theme)

/** Une page qui commence par une bande de couleur la prolonge dans la barre du navigateur. */
export const useWash = (ready = true) => useEffect(() => { apply(); return apply }, [ready])
