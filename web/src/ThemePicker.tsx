import { t } from './lang'
import { setTheme, useTheme, type Theme } from './theme'

const NAMES: Record<Theme, string> = { auto: 'Auto', light: t('Clair', 'Light'), dark: t('Sombre', 'Dark') }

export function ThemePicker() {
  const theme = useTheme()
  return (
    <div className="segments" role="group" aria-label={t('Thème', 'Theme')}>
      {(Object.keys(NAMES) as Theme[]).map((x) => (
        <button key={x} aria-pressed={x === theme} onClick={() => setTheme(x)}>{NAMES[x]}</button>
      ))}
    </div>
  )
}
