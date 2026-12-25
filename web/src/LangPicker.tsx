import { lang, setLang, t, type Lang } from './lang'

const NAMES: Record<Lang, string> = { fr: 'Français', en: 'English' }

export function LangPicker() {
  return (
    <div className="segments" role="group" aria-label={t('Langue', 'Language')}>
      {(Object.keys(NAMES) as Lang[]).map((l) => (
        <button key={l} lang={l} aria-pressed={l === lang} onClick={() => setLang(l)}>{NAMES[l]}</button>
      ))}
    </div>
  )
}
