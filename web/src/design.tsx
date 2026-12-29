// Page vivante du design system : `npm run dev`, puis /design.html. Absente du site publié.
import '@fontsource-variable/onest'
import './styles/tokens.css'
import './styles/base.css'
import './styles/components.css'
import './styles/screens.css'
import { useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import tokens from './styles/tokens.css?raw'
import type { Question } from './api'
import { Week } from './Day'
import { DomainBlock } from './Domain'
import { Icon } from './Icon'
import { QuestionCard } from './QuestionCard'
import { Ring } from './Ring'
import { Head, LinkRow, Meter, Scale } from './ui'

const names = [...new Set(tokens.match(/--[\w-]+(?=:)/g))]
const colors = names.filter((n) => new RegExp(`${n}: (light-dark|#|rgb)`).test(tokens))
const sizes = names.filter((n) => n.startsWith('--t-'))
const spaces = names.filter((n) => /^--s\d/.test(n))
const radii = names.filter((n) => n.startsWith('--r-'))

const QUESTION: Question = {
  id: 'demo', domain: 1, pick: 1,
  stem: 'A company runs a nightly job that lasts 20 minutes and can restart at any time. Which option costs the LEAST?',
  options: [
    { id: 'a', text: 'Run the job on Spot Instances.', ok: true, why: 'Le travail supporte une interruption.' },
    { id: 'b', text: 'Run the job on Dedicated Hosts.', ok: false, why: 'Un hôte dédié se paie en continu.' },
  ],
  clues: ['can restart at any time'], takeaway: 'Travail interruptible : Spot.', twist: 'Et sans interruption possible ? À la demande.', doc: 'https://docs.aws.amazon.com/', topics: [], case: null,
}

function Part({ title, rule, children }: { title: string; rule: string; children: ReactNode }) {
  return <section><h2>{title}</h2><p className="soft">{rule}</p>{children}</section>
}

function Design() {
  const [part, setPart] = useState(60)
  const [theme, setTheme] = useState('light dark')
  const [selected, onSelect] = useState<string[]>([])
  document.documentElement.style.colorScheme = theme
  return (
    <main className="page">
      <Head value={part} title="Cercle"><p>{part} % acquis</p></Head>
      <label className="field">Part acquise<input type="range" value={part} onChange={(e) => setPart(+e.target.value)} /></label>
      <div className="segments">
        {[['light dark', 'Système'], ['light', 'Clair'], ['dark', 'Sombre']].map(([value, name]) => <button key={value} aria-pressed={theme === value} onClick={() => setTheme(value!)}>{name}</button>)}
      </div>
      <Part title="Couleurs" rule="L'accent de la certification : une action, un acquis. Vert et rouge : juste et faux.">
        <ul className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(8.5rem, 1fr))', gap: 'var(--s3)' }}>
          {colors.map((n) => <li key={n}><div style={{ height: 'var(--control)', borderRadius: 'var(--r-s)', background: `var(${n})`, border: '1px solid var(--line)' }} /><small>{n}</small></li>)}
        </ul>
      </Part>
      <Part title="Texte" rule="Une famille, Onest. Dix tailles.">
        <div className="tile">{sizes.map((n) => <div key={n} className="between"><span style={{ fontSize: `var(${n})`, lineHeight: 1.1 }}>Manabi</span><small>{n}</small></div>)}</div>
      </Part>
      <Part title="Espacements et rayons" rule="Le contenu a des coins, les commandes sont des pilules.">
        <div className="tile">
          {spaces.map((n) => <div key={n} className="between"><i style={{ width: `var(${n})`, height: 'var(--s4)', background: 'var(--action)' }} /><small>{n}</small></div>)}
          {radii.map((n) => <div key={n} className="between"><i style={{ width: '6rem', height: 'var(--control)', borderRadius: `var(${n})`, background: 'var(--sunken)' }} /><small>{n}</small></div>)}
        </div>
      </Part>
      <Part title="Jauges" rule="Pour un compte dans une liste. Le chiffre est toujours écrit à côté.">
        <div className="tile">{[0, 30, 75, 100].map((v) => <div key={v}><Meter value={v} /><small>{v} %</small></div>)}<div><Scale score={640} passed={false} /><small>640, sous le seuil</small></div><div><Scale score={820} passed /><small>820, réussi</small></div></div>
      </Part>
      <Part title="Commandes" rule="Un seul bouton principal par écran.">
        <button className="primary">Commencer<Icon name="arrow" /></button>
        <button className="primary" disabled>Valider</button>
        <button className="secondary">Refaire les erreurs</button>
        <button className="mini" style={{ justifySelf: 'start' }}>Marquer comme traité</button>
        <button className="link">Plus tard</button>
        <label className="field">Date de ton examen<input type="date" /></label>
      </Part>
      <Part title="Listes" rule="Des lignes dans une surface. Une surface par ligne seulement si la ligne est seule.">
        <div className="tile list"><LinkRow to="" title="Lambda" note="12 réussies sur 15"><Meter value={80} /></LinkRow><LinkRow to="" title="S3" note="Le stockage objet." /></div>
        <LinkRow alone to="" title="Session mélangée" note="10 questions de tous les sujets" />
      </Part>
      <Part title="Petit cercle" rule="Un service, un domaine, une étape.">
        <div className="tile"><div className="between">{[0, 25, 50, 70, 95].map((v) => <span key={v}><Ring value={v} /><br /><small>{v} %</small></span>)}</div></div>
      </Part>
      <Part title="Domaines" rule="Une couleur, une icône et un niveau par domaine. Un trait clair entoure celui qui a le plus à rapporter.">
        {[1, 2, 3, 4, 5].map((n) => <DomainBlock key={n} d={{ domain: n, weight: 20, mastery: 20 * n, seen: 3 * n, total: 30 }} first={n === 1} onClick={() => {}} />)}
      </Part>
      <Part title="Sept jours" rule="Dix questions ferment un jour. Aujourd'hui est le dernier.">
        <div className="tile"><Week days={[10, 4, 0, 12, 10, 0, 6]} /></div>
      </Part>
      <Part title="Question" rule="Rond : une réponse. Carré : plusieurs. Jamais la couleur seule.">
        <QuestionCard question={QUESTION} selected={selected} onSelect={onSelect} revealed={false} />
        <QuestionCard question={{ ...QUESTION, id: 'demo2' }} selected={['b']} onSelect={() => {}} revealed />
      </Part>
    </main>
  )
}

createRoot(document.getElementById('root')!).render(<Design />)
