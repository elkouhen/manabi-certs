import { useState } from 'react'
import type { Checked, Topic, TopicDetail } from './api'
import { Check, current } from './Check'
import { plural, useLoad } from './hooks'
import { Retry } from './Retry'
import { locale, t } from './lang'

type Entry = Pick<Topic, 'id' | 'name'> & { faq: TopicDetail['faq'] }
type Text = { label: string; check: Checked }

/** En dessous de 8, aucune citation officielle gardée ne confirme le texte exact. */
const SOLID = 8
const FEW = 5
const decimal = new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })
const mean = (texts: Text[]) => texts.reduce((sum, { check }) => sum + current(check), 0) / texts.length

function texts({ faq }: Entry): Text[] {
  return [
    { label: t('Introduction', 'Introduction'), check: faq.check },
    ...faq.objects.map((o) => ({ label: o.name, check: o.check })),
    ...faq.items.map((i) => ({ label: i.q, check: i.check })),
    ...faq.services.map((s) => ({ label: `${s.name} : ${s.what}`, check: s.check })),
    ...faq.numbers.map((n) => ({ label: `${n.value} : ${n.what}`, check: n.check })),
    ...faq.architectures.map((a) => ({ label: a.name, check: a.check })),
  ]
}

/** Console : la note de certitude de chaque FAQ, de la moins sûre à la plus sûre. */
export function Scores() {
  const { data, error, reload } = useLoad<Entry[]>('faq')
  const [all, setAll] = useState(false)
  if (error) return <Retry message={error} retry={reload} />
  if (!data) return null
  const rows = data.map((entry) => {
    const list = texts(entry)
    return { ...entry, count: list.length, note: mean(list), weak: list.filter((x) => current(x.check) < SOLID).sort((a, b) => current(a.check) - current(b.check)) }
  }).sort((a, b) => a.note - b.note)
  const weak = rows.reduce((sum, r) => sum + r.weak.length, 0)
  return (
    <section className="scores">
      <h2 className="between"><span>{t('Notes des FAQ', 'FAQ scores')}</span><span>{decimal.format(mean(data.flatMap(texts)))}/10</span></h2>
      <p className="lead">{weak ? t(`${plural(weak, 'texte')} sous ${SOLID} à reprendre. Les FAQ les moins sûres d'abord.`, `${plural(weak, 'text')} below ${SOLID} to rework. Least certain FAQs first.`) : t(`Aucun texte sous ${SOLID}.`, `No text below ${SOLID}.`)}</p>
      <ul className="tile list">
        {(all ? rows : rows.slice(0, FEW)).map((r) => (
          <li key={r.id}>
            <details>
              <summary className="between">
                <span><strong>{r.name}</strong><span className="soft">{r.weak.length ? t(`${plural(r.weak.length, 'texte')} sous ${SOLID}, sur ${r.count}`, `${r.weak.length} of ${r.count} texts below ${SOLID}`) : t(`${r.count} textes, tous à ${SOLID} ou plus`, `${r.count} texts, all at ${SOLID} or above`)}</span></span>
                <b>{decimal.format(r.note)}</b>
              </summary>
              {r.weak.length > 0 && <ul>{r.weak.map((x) => <li key={x.label}>{x.label}<Check of={x.check} /></li>)}</ul>}
              <a className="mini" href={`#/faq/${r.id}`}>{t('Ouvrir la FAQ', 'Open the FAQ')}</a>
            </details>
          </li>
        ))}
      </ul>
      {rows.length > FEW && <button className="mini" aria-expanded={all} onClick={() => setAll(!all)}>{all ? t('Montrer moins', 'Show fewer') : t(`Montrer les ${rows.length} FAQ`, `Show all ${rows.length} FAQs`)}</button>}
    </section>
  )
}
