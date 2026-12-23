import type { Dashboard } from './api'
import { daysUntil, plural, useLoad } from './hooks'
import { Retry } from './Retry'
import { forecast, Sky } from './Sky'

export function Home({ go }: { go: (to: string) => void }) {
  const { data, error, reload } = useLoad<Dashboard>('dashboard')
  if (error) return <Retry message={error} retry={reload} />
  if (!data) return <main className="hero hero-loading" aria-busy="true" />

  const left = data.exam_date ? daysUntil(data.exam_date) : null
  const done = data.today.answers
  return (
    <main>
      <header className="hero">
        <Sky domains={data.domains} readiness={data.readiness} onPick={(d) => go(`session/${d}`)} />
        <div className="hero-text">
          <h1>{forecast(data.readiness)}</h1>
          <p>{data.readiness} % du programme maîtrisé</p>
        </div>
      </header>
      <div className="page">
        <button className="primary big" onClick={() => go('session')}>
          {done >= 10 ? 'Faire dix questions de plus' : 'Commencer la session du jour'}
        </button>
        <p className="hint">
          {data.due > 0
            ? `10 questions, dont des révisions : ${plural(data.due, 'question')} à revoir`
            : '10 nouvelles questions, environ 15 minutes'}
        </p>
        <dl className="facts">
          <div>
            <dt>Régularité</dt>
            <dd>{data.streak ? `${plural(data.streak, 'jour')} d'affilée` : 'Commence une série'}</dd>
          </div>
          <div>
            <dt>Aujourd'hui</dt>
            <dd>{done ? `${data.today.correct} sur ${done} justes` : 'Rien pour le moment'}</dd>
          </div>
          <div>
            <dt>Examen</dt>
            <dd>
              {left === null || left < 0 ? <a href="#/profil">Choisir une date</a>
                : left === 0 ? "C'est aujourd'hui" : `Dans ${plural(left, 'jour')}`}
            </dd>
          </div>
        </dl>
        <p className="note">Touche un nuage pour t'entraîner sur son domaine et le faire disparaître.</p>
      </div>
    </main>
  )
}
