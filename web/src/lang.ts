export type Lang = 'fr' | 'en'

const KEY = 'eclaircie.lang'
function stored(): string | null {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}
const kept = stored()

/** Langue de l'interface : celle choisie, sinon celle de l'appareil. */
export const lang: Lang = kept === 'fr' || kept === 'en' ? kept : navigator.language.startsWith('fr') ? 'fr' : 'en'
document.documentElement.lang = lang

/** Le texte dans la langue choisie : `t('français', 'English')`. */
export const t = <T>(fr: T, en: T): T => (lang === 'en' ? en : fr)

/** Change de langue. La page se recharge : tous les textes, même ceux du serveur, sont repris. */
export function setLang(next: Lang) {
  if (next === lang) return
  localStorage.setItem(KEY, next)
  location.reload()
}

export const locale = t('fr-FR', 'en-US')
const figure = new Intl.NumberFormat(locale)
export const percent = (n: number) => t(`${figure.format(n)} %`, `${figure.format(n)}%`)
