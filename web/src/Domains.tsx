import { DOMAINS, type Dashboard } from './api'
import { useLoad } from './hooks'
import { Retry } from './Retry'
import { weather, WeatherIcon } from './Sky'
import { TrainingHead } from './Topics'
import { percent, t } from './lang'

export function Domains({ go }: { go: (to: string) => void }) {
  const { data, error, reload } = useLoad<Dashboard>('dashboard')
  if (error) return <Retry message={error} retry={reload} />
  return (
    <main className="page" aria-busy={!data}>
      <TrainingHead by="domains" />
      <p className="lead">{t('Choisis un domaine : dix questions, tes erreurs en priorité.', 'Pick a domain: ten questions, your mistakes first.')}</p>
      <div className="stack">
        {data?.domains.map((d) => (
          <button key={d.domain} className="tile domain" onClick={() => go(`session/${d.domain}/domaines`)}>
            <span className="domain-head">
              <WeatherIcon mastery={d.mastery} />
              <span><strong>{DOMAINS[d.domain]!.name}</strong>{weather(d.mastery)}</span>
              <b className="figure-small">{percent(d.mastery)}</b>
            </span>
            <span className="meter" aria-hidden="true"><i style={{ width: `${d.mastery}%` }} /></span>
            <span className="between soft"><span>{t(`${d.seen} sur ${d.total} vues`, `${d.seen} of ${d.total} seen`)}</span><span>{percent(d.weight)} {t("de l'examen", 'of the exam')}</span></span>
          </button>
        ))}
      </div>
    </main>
  )
}
