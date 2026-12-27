import type { Checked } from './api'
import { locale, t } from './lang'

const day = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
const PERIOD = 90 * 864e5

/** La note baisse d'un point tous les 90 jours : les documentations changent. */
export const current = ([date, score]: Checked, now = Date.now()) =>
  date ? Math.max(0, score - Math.max(0, Math.floor((now - Date.parse(date)) / PERIOD))) : score

/** Quand ce texte a été contrôlé pour la dernière fois, et à quel point s'y fier. */
export function Check({ of }: { of?: Checked }) {
  if (!of) return null
  const [date, , state] = of
  const on = date ? day.format(new Date(date)) : ''
  const said = {
    ok: t(`Vérifié le ${on}`, `Checked on ${on}`),
    modifie: t(`Vérifié le ${on}, texte modifié depuis`, `Checked on ${on}, text changed since`),
    corrige: t(`Corrigé après vérification le ${on}`, `Corrected after a check on ${on}`),
    ecrit: t(`Écrit d'après la documentation le ${on}, pas encore relu`, `Written from the documentation on ${on}, not reviewed yet`),
    doute: t(`À confirmer, vérifié le ${on}`, `To be confirmed, checked on ${on}`),
    jamais: t('Pas de vérification enregistrée', 'No check on record'),
  }[state]
  return <small className="check">{said}. {t('Certitude', 'Confidence')}{'\u00a0'}{current(of)}/10</small>
}
