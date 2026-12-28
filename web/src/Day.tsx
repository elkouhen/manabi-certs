import type { Today } from './api'
import { plural } from './hooks'
import { locale, t } from './lang'
import { Ring } from './Ring'

/** Dix questions ferment le cercle du jour : un but qu'on atteint en un quart d'heure, chaque jour. */
const GOAL = 10
export const dayPart = (answers: number) => Math.min(100, (100 * answers) / GOAL)

export function dayTitle(answers: number) {
  if (answers >= GOAL) return t('Cercle du jour fermé', "Today's circle is closed")
  if (answers) return t(`Encore ${plural(GOAL - answers, 'question')}`, `${plural(GOAL - answers, 'question')} to go`)
  return t("Dix questions aujourd'hui", 'Ten questions today')
}

const short = new Intl.DateTimeFormat(locale, { weekday: 'short' })
const long = new Intl.DateTimeFormat(locale, { weekday: 'long' })

/** Les sept derniers jours, aujourd'hui compris. `from` : les questions déjà faites aujourd'hui avant cette série. */
export function Week({ days, from }: { days: number[]; from?: number }) {
  return (
    <ol className="days">
      {days.map((n, i) => {
        const day = new Date()
        day.setDate(day.getDate() - (days.length - 1 - i))
        const last = i === days.length - 1
        return (
          <li key={i} className={last ? 'now' : ''}>
            <span role="img" aria-label={`${last ? t("Aujourd'hui", 'Today') : long.format(day)}${t(' : ', ': ')}${plural(n, 'question')}`}>
              <Ring value={dayPart(n)} from={last && from !== undefined ? dayPart(from) : undefined} />
              {last ? t('auj.', 'today') : short.format(day).replace('.', '')}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

/** Au bilan : ce que la série vient d'apporter à la journée. `done` : ses questions. */
export function DayTile({ today, done }: { today: Today; done: number }) {
  const answers = today.week.at(-1)!
  return (
    <section className="tile day">
      <h2>{dayTitle(answers)}</h2>
      <p>{today.streak > 1 ? t(`${plural(today.streak, 'jour')} d'affilée.`, `${today.streak} days in a row.`) + ' ' : ''}{answers >= GOAL
        ? t("Tu peux t'arrêter là, ou continuer sur ta lancée.", 'You can stop here, or keep going.')
        : t('Elles fermeront ton cercle du jour.', "They will close today's circle.")}</p>
      <Week days={today.week} from={Math.max(0, answers - done)} />
    </section>
  )
}
