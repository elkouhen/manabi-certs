import { type Dashboard } from './api'
import { advised, DomainBlock } from './Domain'
import { useLoad } from './hooks'
import { Retry } from './Retry'
import { TrainingHead } from './Topics'
import { t } from './lang'

export function Domains({ go }: { go: (to: string) => void }) {
  const { data, error, reload } = useLoad<Dashboard>('dashboard')
  if (error) return <Retry message={error} retry={reload} />
  const best = data ? advised(data.domains) : null
  return (
    <main className="page" aria-busy={!data}>
      <TrainingHead by="domains" />
      <p className="lead">{t('Choisis un domaine : dix questions, tes erreurs en priorité.', 'Pick a domain: ten questions, your mistakes first.')}</p>
      <div className="stack">
        {data?.domains.map((d) => (
          <DomainBlock key={d.domain} full d={d} first={d.domain === best} onClick={() => go(`session/${d.domain}/domaines`)} />
        ))}
      </div>
    </main>
  )
}
