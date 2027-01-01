import { useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { isKnown, type Topic, type TopicDetail } from './api'
import { CertSwitch } from './cert'
import { Check } from './Check'
import { bySubject, sheet } from './certs'
import { outOf, plural, useLoad } from './hooks'
import { useDrag } from './gestures'
import { Icon, type IconName } from './Icon'
import { HiddenNote, KnowButton, KnownProvider, KnownSwitch, useKnown } from './Known'
import { returning } from './nav'
import { Retry } from './Retry'
import { plain, TopicHead } from './Topics'
import { useWanted, WantMore } from './Wanted'
import { t } from './lang'
import { LinkRow } from './ui'

type Entry = Pick<Topic, 'id' | 'name' | 'group' | 'keywords' | 'marked'> & { known: string[]; faq: TopicDetail['faq'] }

/** Une des six couleurs, dans l'ordre de la page. Après la sixième, on recommence. */
const tone = (i: number) => (i % 6) + 1

/** Les FAQ d'AWS et de Google Cloud suivent des services, celles de Claude des sujets. */

// Gardée quand on ouvre un service puis qu'on revient.
let lastSearch = ''

function FaqHead({ by }: { by: 'services' | 'architectures' }) {
  return (
    <>
      <CertSwitch />
      <h1>FAQ</h1>
      <nav className="segments" aria-label={t('Contenu de la FAQ', 'FAQ content')}>
        <a data-nav="swap" href="#/faq" aria-current={by === 'services' ? 'page' : undefined}>{bySubject() ? t('Par sujet', 'By topic') : t('Par service', 'By service')}</a>
        <a data-nav="swap" href="#/faq/architectures" aria-current={by === 'architectures' ? 'page' : undefined}>Architectures</a>
      </nav>
      <KnownSwitch />
    </>
  )
}

/** Toutes les architectures de référence, dans l'ordre du parcours : des bases vers l'avancé. */
export function Architectures() {
  const { data, error, reload } = useLoad<Entry[]>('faq')
  if (error) return <Retry message={error} retry={reload} />
  const services = data ?? []
  const chapters = [...new Set(services.map((e) => e.group))]
  return (
    <main className="page wide" aria-busy={!data}>
      <FaqHead by="architectures" />
      <p className="lead">{bySubject() ? t('Les assemblages à reconnaître dans un énoncé.', 'The combinations to recognize in a question.') : t("Les assemblages de services à reconnaître dans un énoncé, des bases vers l'avancé.", 'The combinations of services to recognize in a question, from basics to advanced.')}</p>
      {chapters.map((chapter, i) => (
        <section key={chapter} className="chapter" data-tone={tone(i)}>
          <h2>{i + 1}. {chapter}</h2>
          <div className="chapters">{services.filter((e) => e.group === chapter).map((e) => (
            <section key={e.id} className="family">
              <h3>{e.name}</h3>
              <KnownProvider known={e.known}><Assemblies entry={e} /></KnownProvider>
            </section>
          ))}</div>
        </section>
      ))}
    </main>
  )
}

/** Les architectures d'un service, repliées. */
function Assemblies({ entry: e }: { entry: Entry }) {
  const { masked } = useKnown()
  const list = e.faq.architectures.filter((a) => !masked(a))
  const hidden = e.faq.architectures.length - list.length
  return (
    <>
      {list.length > 0 && <div className="tile list">
        {list.map((a) => (
          <details key={a.id} data-id={a.id} className="faq">
            <summary><span><strong>{a.name}</strong><span className="soft">{a.flow.join(', ')}</span></span><KnownMark id={a.id} /><Icon name="plus" /></summary>
            <div className="flow"><Flow topic={e.id} architecture={a} /></div>
          </details>
        ))}
      </div>}
      <HiddenNote count={hidden} all={!list.length} />
    </>
  )
}

/** Les résultats d'une recherche dans un service. */
function Found({ id, ...all }: Pick<TopicDetail['faq'], 'architectures' | 'numbers' | 'objects' | 'items'> & { id: string }) {
  const { masked } = useKnown()
  const left = <E extends { id: string }>(list: E[]) => list.filter((e) => !masked(e))
  const [architectures, numbers, objects, items] = [left(all.architectures), left(all.numbers), left(all.objects), left(all.items)]
  const hidden = [...all.architectures, ...all.numbers, ...all.objects, ...all.items].filter(masked).length
  return (
    <>
      {architectures.length > 0 && <Flows topic={id} architectures={architectures} />}
      {numbers.length > 0 && <Numbers topic={id} numbers={numbers} />}
      {objects.length > 0 && <Objects topic={id} objects={objects} />}
      {items.length > 0 && <Items topic={id} items={items} />}
      <HiddenNote count={hidden} />
    </>
  )
}

/** Toutes les FAQ : par service, ou par recherche dans les questions et les réponses. */
export function Faq() {
  const { data, error, reload } = useLoad<Entry[]>('faq')
  const [search, setSearch] = useState(lastSearch)
  if (error) return <Retry message={error} retry={reload} />
  const words = plain(search).split(/\s+/).filter(Boolean)
  const has = (text: string) => words.every((w) => plain(text).includes(w))
  const services = (data ?? []).filter((e) => has(`${e.name} ${e.group} ${e.keywords} ${e.faq.intro}`))
  const answers = words.length === 0 ? [] : (data ?? [])
    .map((e) => ({ ...e, items: e.faq.items.filter((i) => has(`${i.q} ${i.a}`)), objects: e.faq.objects.filter((o) => has(`${o.name} ${o.what} ${o.more ?? ''}`)),
      numbers: e.faq.numbers.filter((n) => has(`${n.value} ${n.what}`)),
      architectures: e.faq.architectures.filter((a) => has(`${a.name} ${a.flow.join(' ')} ${a.what}`)) }))
    .filter((e) => e.items.length + e.objects.length + e.numbers.length + e.architectures.length)
  const total = answers.reduce((n, e) => n + e.items.length + e.objects.length + e.numbers.length + e.architectures.length, 0)
  const groups = [...new Set(services.map((e) => e.group))]
  const marked = words.length ? [] : services.filter((e) => e.marked)
  return (
    <main className="page wide" aria-busy={!data}>
      <FaqHead by="services" />
      <label className="search">
        <Icon name="search" />
        <input type="search" value={search} onChange={(e) => { lastSearch = e.target.value; setSearch(e.target.value) }}
          placeholder={bySubject() ? t('Notion, sujet, mot', 'Concept, topic, word') : t('Objet, service, mot', 'Resource, service, word')} aria-label={t('Chercher dans les FAQ', 'Search the FAQs')} />
      </label>
      {words.length > 0 && data && (
        <p className="lead" role="status">
          {total ? t(`${plural(total, 'résultat')} pour « ${search.trim()} »`, `${plural(total, 'result')} for “${search.trim()}”`) : services.length ? t(`Aucune réponse avec ces mots, mais ce ${bySubject() ? 'sujet' : 'service'} correspond.`, `No answer with these words, but this ${bySubject() ? 'topic' : 'service'} matches.`) : bySubject() ? t('Rien trouvé. Essaie un mot plus court, comme « agent » ou « hook ».', 'Nothing found. Try a shorter word, such as “agent” or “hook”.') : t('Rien trouvé. Essaie un mot plus court, comme « quota » ou « chiffrement ».', 'Nothing found. Try a shorter word, such as “quota” or “encryption”.')}
        </p>
      )}
      {words.length > 0 && services.length > 0 && (
        <section><h2>{bySubject() ? t('Sujets', 'Topics') : 'Services'}</h2><ul className="tile list">{services.map((e) => <ServiceRow key={e.id} entry={e} />)}</ul></section>
      )}
      {answers.map((e) => (
        <section key={e.id}><h2>{e.name}</h2><KnownProvider known={e.known}><Found {...e} /></KnownProvider></section>
      ))}
      {marked.length > 0 && (
        <section><h2>{t('À retravailler', 'To work on')}</h2><ul className="tile list">{marked.map((e) => <ServiceRow key={e.id} entry={e} />)}</ul></section>
      )}
      {words.length === 0 && <div className="chapters">{groups.map((group, i) => (
        <section key={group} data-tone={tone(i)}>
          <h2>{i + 1}. {group}</h2>
          <ul className="tile list">{services.filter((e) => e.group === group).map((e) => <ServiceRow key={e.id} entry={e} />)}</ul>
        </section>
      ))}</div>}
    </main>
  )
}

function ServiceRow({ entry: e }: { entry: Entry }) {
  const left = elements(e.faq).filter((x) => !isKnown(x.id, e.known)).length
  return (
    <li>
      <LinkRow to={`faq/${e.id}`} title={e.name} note={<>{opening(e.faq.intro)} <span className="left">{left ? t(`${left} à apprendre`, `${left} to learn`) : t('Tout est su', 'All known')}</span></>} />
    </li>
  )
}

type Turn = { topic: TopicDetail }

/** En haut : passer d'une FAQ à l'autre sans repasser par la liste. */
function FaqTurn({ topic: { previous, next } }: Turn) {
  return (
    <nav className="turn" aria-label={t('FAQ voisines', 'Nearby FAQs')}>
      {previous && <a data-nav="previous" href={`#/faq/${previous.id}`} aria-label={t(`FAQ précédente : ${previous.name}`, `Previous FAQ: ${previous.name}`)}><Icon name="back" /></a>}
      {next && <a data-nav="next" href={`#/faq/${next.id}`} aria-label={t(`FAQ suivante : ${next.name}`, `Next FAQ: ${next.name}`)}><Icon name="arrow" /></a>}
    </nav>
  )
}

/** En bas, une fois la lecture finie : les mêmes voisines, par leur nom. */
function FaqPager({ topic: { previous, next } }: Turn) {
  return (
    <nav className="pager" aria-label={t('Continuer la lecture', 'Keep reading')}>
      {previous && <a data-nav="previous" href={`#/faq/${previous.id}`}><Icon name="back" /><span><span className="soft">{t('FAQ précédente', 'Previous FAQ')}</span><strong>{previous.name}</strong></span></a>}
      {next && <a className="next" data-nav="next" href={`#/faq/${next.id}`}><span><span className="soft">{t('FAQ suivante', 'Next FAQ')}</span><strong>{next.name}</strong></span><Icon name="arrow" /></a>}
    </nav>
  )
}

export function FaqTopic({ id }: { id: string }) {
  const { data, error, reload } = useLoad<TopicDetail>(`topics/${encodeURIComponent(id)}`)
  if (error) return <Retry message={error} retry={reload} />
  if (!data) return <main className="page" aria-busy="true" />
  return (
    <main className="page">
      <TopicHead topic={data} back={{ to: 'faq', label: t('Toutes les FAQ', 'All FAQs') }} turn={<FaqTurn topic={data} />} />
      <FaqList topic={id} faq={data.faq} known={data.known} then={data.questions.length > 0 && <a className="primary" href={`#/sujets/${id}`}>{t('Voir les', 'See the')} {data.questions.length} questions<Icon name="arrow" /></a>} />
      <FaqPager topic={data} />
    </main>
  )
}

/** La première phrase d'une introduction. */
const opening = (intro: string) => `${intro.split('. ')[0]!.replace(/\.$/, '')}.`

const PARTS: Record<'comprendre' | 'choisir' | 'assembler' | 'retenir', { name: string; icon: IconName; tone: number; goal: string; questions: string | null }> = {
  comprendre: { name: t('Comprendre', 'Understand'), icon: 'book', tone: 1, goal: t('Le vocabulaire, une famille à la fois.', 'The vocabulary, one family at a time.'), questions: t('À quoi ça sert', 'What it is for') },
  choisir: { name: t('Choisir', 'Choose'), icon: 'fork', tone: 2, goal: t("Trancher entre deux solutions proches\u00a0: c'est le cœur de l'examen.", 'Deciding between two similar solutions: this is the heart of the exam.'), questions: null },
  assembler: { name: t('Assembler', 'Build'), icon: 'flow', tone: 3, goal: t('Relier les services entre eux.', 'Connecting services to each other.'), questions: t('Comment faire', 'How to do it') },
  retenir: { name: t('Retenir', 'Remember'), icon: 'bulb', tone: 6, goal: t("Les limites et les pièges. Cherche la réponse avant de l'ouvrir.", 'Limits and traps. Try to answer before you open it.'), questions: t('Limites et pièges', 'Limits and traps') },
}
type Part = keyof typeof PARTS
const ORDER = Object.keys(PARTS) as Part[]
// L'étape de lecture de chaque service, rendue quand on y revient.
const reached = new Map<string, Part>()

/** Tout ce qui se coche dans une FAQ. */
const elements = (faq: TopicDetail['faq']) => [...faq.objects, ...faq.items, ...faq.numbers, ...faq.architectures]

type ListProps = { topic: string; faq: TopicDetail['faq']; then?: React.ReactNode }

/** Un service en quatre temps : comprendre, choisir, assembler, retenir. `then` suit le dernier. */
export function FaqList({ known, ...props }: ListProps & { known: string[] }) {
  return <KnownProvider known={known}><Parts {...props} /></KnownProvider>
}

function Parts({ topic, faq: whole, then }: ListProps) {
  const [part, setPart] = useState<Part>(() => (returning() && reached.get(topic)) || 'comprendre')
  const admin = useWanted()
  const top = useRef<HTMLDivElement>(null)
  const { goal, questions } = PARTS[part]
  const { has, masked, settle } = useKnown()
  const visible = <E extends { id: string }>(list: E[]) => list.filter((e) => !masked(e))
  const faq = { ...whole, objects: visible(whole.objects), numbers: visible(whole.numbers), architectures: visible(whole.architectures) }
  const items = visible(whole.items).filter((i) => i.part === part)
  const own = { comprendre: whole.objects, choisir: [], assembler: whole.architectures, retenir: whole.numbers }[part]
  const here = [...own, ...whole.items.filter((i) => i.part === part)]
  const hidden = here.filter(masked).length
  const all = elements(whole)
  const sure = all.filter((e) => has(e.id)).length
  const next = ORDER[ORDER.indexOf(part) + 1]
  const start = useRef<HTMLParagraphElement>(null)
  const page = useRef<HTMLElement | null>(null)
  // La page prend la couleur de l'étape ; un service ou une famille y garde la sienne.
  useLayoutEffect(() => { page.current = top.current!.parentElement; page.current!.dataset.tone = String(PARTS[part].tone) }, [part])
  const names = faq.services.length ? chapters(whole).map((c) => c.name) : groupsOf(whole)
  /** La couleur d'un service ou d'une famille, la même dans toute la page. Rien pour un nom inconnu : celle de l'étape. */
  const toneOf = (name?: string) => (name && names.includes(name) ? tone(names.indexOf(name)) : undefined)
  function open(to: Part) {
    if (to === part) return
    reached.set(topic, to)
    page.current!.dataset.slide = ORDER.indexOf(to) > ORDER.indexOf(part) ? 'next' : 'previous'
    setPart(to)
    settle()
    // Plus bas dans la page, la nouvelle étape s'ouvre à son début.
    if (start.current!.getBoundingClientRect().top < top.current!.getBoundingClientRect().bottom) start.current!.scrollIntoView()
  }
  function follow(to: Part) {
    open(to)
    top.current?.focus({ preventScroll: true })
  }
  /** D'un service du haut de la page à ses concepts. */
  function show(service: string) {
    flushSync(() => open('comprendre'))
    const section = [...page.current!.querySelectorAll<HTMLElement>('.service')].find((f) => f.dataset.name === service)
    // Tout y est su et masqué : le message le dit.
    const target = section ?? page.current!.querySelector<HTMLElement>('.hidden-note')
    target?.focus({ preventScroll: true })
    target?.scrollIntoView({ block: section ? 'start' : 'center' })
  }
  // Glisser à gauche ou à droite passe d'une étape à l'autre, comme les boutons du haut.
  const pull = (x: number) => page.current!.style.setProperty('--drag', `${x}px`)
  useDrag(page, {
    axis: 'x',
    start: (target) => !target.closest('.stick, .head, .compact, .tabs') && target.closest('dialog, main') === page.current,
    move: (x) => { page.current!.dataset.drag = ''; pull(ORDER[ORDER.indexOf(part) - Math.sign(x)] ? x : x / 5) },
    end: (x, enough) => {
      delete page.current!.dataset.drag
      pull(0)
      const to = ORDER[ORDER.indexOf(part) - Math.sign(x)]
      if (enough && to) open(to)
    },
  })
  return (
    <>
      <p className="intro">{faq.services.length ? opening(faq.intro) : faq.intro}</p>
      {faq.services.length > 0 && (
        <ul className="tile list services">
          {faq.services.map((s) => <li key={s.name} data-tone={toneOf(s.name)}><button onClick={() => show(s.name)}><strong>{s.name}</strong><span>{s.what}</span></button></li>)}
        </ul>
      )}
      <Check of={faq.check} />
      <div className="known-bar">
        <p className="soft known-count">{outOf(sure, all.length, 'élément su', 'éléments sus', 'items known')}</p>
        <KnownSwitch />
      </div>
      <div className="stick" ref={top} tabIndex={-1}>
        <div className="segments parts" role="group" aria-label={t('Étapes de lecture', 'Reading steps')}>
          {ORDER.map((p) => <button key={p} data-tone={PARTS[p].tone} aria-pressed={p === part} onClick={() => open(p)}><Icon name={PARTS[p].icon} />{PARTS[p].name}</button>)}
        </div>
      </div>
      <p className="lead goal" ref={start}><Icon name={PARTS[part].icon} /><span>{part === 'comprendre' && faq.services.length ? t('Le vocabulaire, un service à la fois.', 'The vocabulary, one service at a time.') : part === 'assembler' && bySubject() ? t('Relier les éléments entre eux.', 'Connecting the pieces to each other.') : goal}{admin && t(' Le drapeau demande plus de détails.', ' The flag asks for more details.')}</span></p>
      {part === 'comprendre' && faq.objects.some((o) => o.customer_side) && (
        <p className="hint"><span className="side">{t('Côté client', 'Customer side')}</span> {t('Installé chez toi, pas dans le cloud.', 'Installed on your own site, not in the cloud.')}</p>
      )}
      {part === 'comprendre' && (faq.services.length ? chapters(whole).filter((c) => faq.objects.some((o) => c.groups.includes(o.group))).map(({ name, what, groups }) => (
        <section key={name} className="service" data-tone={toneOf(name)} data-name={name} tabIndex={-1}>
          <h2>{name}</h2>
          {what && <p>{what}</p>}
          {groups.filter((g) => faq.objects.some((o) => o.group === g)).map((g) => <Family key={g} topic={topic} name={groups.length > 1 && g} objects={faq.objects.filter((o) => o.group === g)} />)}
        </section>
      )) : groupsOf(faq).map((g) => <Family key={g} tone={toneOf(g)} topic={topic} name={g} objects={faq.objects.filter((o) => o.group === g)} />))}
      {part === 'assembler' && faq.architectures.length > 0 && <Flows topic={topic} architectures={faq.architectures} />}
      {part === 'retenir' && faq.numbers.length > 0 && <>
        <h2>{t('Chiffres à connaître', 'Figures to know')}</h2>
        {figures(faq).map(({ name, numbers }) => (
          <div key={name ?? ''} className="family" data-tone={toneOf(name)}>
            {name && <h3>{name}</h3>}
            <Numbers topic={topic} numbers={numbers} />
          </div>
        ))}
      </>}
      {items.length > 0 && <>{questions && <h2>{questions}</h2>}<Items topic={topic} items={items} /></>}
      <HiddenNote count={hidden} all={hidden === here.length} />
      {next ? <button className="secondary" onClick={() => follow(next)}>{t('Suite :', 'Next:')} {PARTS[next].name.toLowerCase()}</button> : then}
      <section className="sources">
        <h2>{t(`Sur le site ${sheet().vendor}`, `On the ${sheet().vendor} website`)}</h2>
        <ul>
          {faq.official_faqs.map((f) => <li key={f.url}><a href={f.url} target="_blank" rel="noreferrer">{t(`FAQ ${f.name}`, `${f.name} FAQs`)}</a></li>)}
          <li><a href={faq.doc} target="_blank" rel="noreferrer">Documentation</a></li>
        </ul>
      </section>
    </>
  )
}

type Architecture = TopicDetail['faq']['architectures'][number]

function Flows({ topic, architectures }: { topic: string; architectures: Architecture[] }) {
  return (
    <ul className="stack">
      {architectures.map((a) => (
        <li key={a.name} className="tile flow">
          <h3>{a.name}</h3>
          <Flow topic={topic} architecture={a} />
        </li>
      ))}
    </ul>
  )
}

/** Les services dans l'ordre du trajet, puis la raison de cet assemblage. */
function Flow({ topic, architecture: a }: { topic: string; architecture: Architecture }) {
  return (
    <>
      <ol>{a.flow.map((step, i) => <li key={i}>{step}</li>)}</ol>
      <p>{a.what}</p>
      <a href={a.doc} target="_blank" rel="noreferrer" aria-label={t(`Documentation ${sheet().vendor} : ${a.name}`, `${sheet().vendor} documentation: ${a.name}`)}>{t(`Documentation ${sheet().vendor}`, `${sheet().vendor} documentation`)}</a>
      <Check of={a.check} />
      <KnowButton id={a.id} label={a.name} />
      <WantMore topic={topic} label={a.name} text />
    </>
  )
}

function Numbers({ topic, numbers }: { topic: string; numbers: TopicDetail['faq']['numbers'] }) {
  return (
    <dl className="tile numbers">
      {numbers.map((n) => <div key={n.id}><dt>{n.value}</dt><dd>{n.what}<Check of={n.check} /><KnowButton id={n.id} label={n.what} /><WantMore topic={topic} label={n.what} /></dd></div>)}
    </dl>
  )
}

const groupsOf = (faq: TopicDetail['faq']) => [...new Set(faq.objects.map((o) => o.group))]

/** Un chapitre par service, avec ses seules familles. Une famille sans service a son propre chapitre. */
function chapters(faq: TopicDetail['faq']): { name: string; what?: string; groups: string[] }[] {
  return groupsOf(faq).flatMap((g) => {
    const service = faq.services.find((s) => s.groups.includes(g))
    if (!service) return [{ name: g, groups: [g] }]
    return service.groups[0] === g ? [service] : []
  })
}

/** Les chiffres service par service. Ceux qui valent pour plusieurs viennent après ; sans aucun service nommé, une seule liste. */
function figures({ services, numbers }: TopicDetail['faq']) {
  const of = (service?: string) => numbers.filter((n) => n.service === service)
  const named = services.map((s) => ({ name: s.name as string | undefined, numbers: of(s.name) }))
  const general = { name: numbers.some((n) => n.service) ? t('En général', 'In general') : undefined, numbers: of() }
  return [...named, general].filter((f) => f.numbers.length)
}

function Family({ topic, name, objects, tone }: { tone?: number; topic: string; name: string | false; objects: TopicDetail['faq']['objects'] }) {
  return (
    <div className="family" data-tone={tone}>
      {name && <h3>{name}</h3>}
      <Objects topic={topic} objects={objects} />
    </div>
  )
}

function Objects({ topic, objects }: { topic: string; objects: TopicDetail['faq']['objects'] }) {
  return (
    <dl className="tile objects">
      {objects.map((o) => <div key={o.name}><dt><span lang="en">{o.name}</span>{o.customer_side && <> <span className="side">{t('Côté client', 'Customer side')}</span></>}</dt><dd>{o.what}{o.more ? <More object={o} /> : <Check of={o.check} />}<KnowButton id={o.id} label={o.name} /><WantMore topic={topic} label={o.name} /></dd></div>)}
    </dl>
  )
}

/** Explication plus longue, ouverte à la demande. */
function More({ object: o }: { object: TopicDetail['faq']['objects'][number] }) {
  return (
    <details className="more" data-id={o.id}>
      <summary aria-label={t(`En savoir plus : ${o.name}`, `Learn more: ${o.name}`)}>{t('En savoir plus', 'Learn more')}</summary>
      <p>{o.more}</p>
      <a href={o.doc} target="_blank" rel="noreferrer" aria-label={t(`Documentation ${sheet().vendor} : ${o.name}`, `${sheet().vendor} documentation: ${o.name}`)}>{t(`Documentation ${sheet().vendor}`, `${sheet().vendor} documentation`)}</a>
      <Check of={o.check} />
    </details>
  )
}

/** Dans le titre d'un élément replié : il est su. */
function KnownMark({ id }: { id: string }) {
  return useKnown().has(id) ? <span className="known-mark"><Icon name="check" /></span> : null
}

function Items({ topic, items }: { topic: string; items: TopicDetail['faq']['items'] }) {
  return (
    <div className="tile list">
      {items.map((item) => (
        <details key={item.id} data-id={item.id} className="faq">
          <summary>{item.q}<KnownMark id={item.id} /><Icon name="plus" /></summary>
          <p>{item.a}</p>
          <Check of={item.check} />
          <KnowButton id={item.id} label={item.q} />
          <WantMore topic={topic} label={item.q} text />
        </details>
      ))}
    </div>
  )
}
