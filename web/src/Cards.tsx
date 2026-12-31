import { useEffect, useRef, useState } from 'react'
import { recordLearning, type Card, type Today } from './api'
import { DayTile } from './Day'
import { useDrag } from './gestures'
import { outOf, plural, useLoad } from './hooks'
import { bySubject } from './certs'
import { Icon } from './Icon'
import { NextUp, UpToDate } from './Next'
import { Retry } from './Retry'
import { t } from './lang'
import { Head } from './ui'

const ASK = { question: t('Réponds de tête', 'Answer in your head'), number: t('Quel chiffre ?', 'Which figure?'), architecture: t('Quels services, dans quel ordre ?', 'Which services, in what order?') }
const ask = (kind: keyof typeof ASK) => (kind === 'architecture' && bySubject() ? t('Quels éléments, dans quel ordre ?', 'Which parts, in what order?') : ASK[kind])

type Props = { topic?: string; go: (to: string) => void }

/** Une série de cartes : celles d'un sujet, ou celles à revoir aujourd'hui. */
export function Cards(props: Props) {
  const [round, setRound] = useState(0)
  return <Loader key={round} {...props} again={() => setRound(round + 1)} />
}

function Loader(props: Props & { again: () => void }) {
  const { topic, go, again } = props
  const { data, error, reload } = useLoad<{ cards: Card[] }>(topic ? `cards?topic=${encodeURIComponent(topic)}` : 'cards')
  // La série chargée ne change plus : une réponse ne doit pas remplacer les cartes en cours.
  if (error) return <Retry message={error} retry={reload} />
  if (!data) return <main className="page" aria-busy="true" />
  if (!data.cards.length) return <UpToDate note={t('Tes cartes sont à jour.', 'Your cards are up to date.')} go={go} again={again} />
  return <Round {...props} cards={data.cards} />
}

function Round({ cards, topic, go, again }: Props & { again: () => void; cards: Card[] }) {
  const [answers, setAnswers] = useState<boolean[]>([])
  const [shown, setShown] = useState(false)
  const top = useRef<HTMLDivElement>(null)
  const back = useRef<HTMLDivElement>(null)
  const index = answers.length
  const card = cards[index]
  useEffect(() => { scrollTo(0, 0); top.current?.focus({ preventScroll: true }) }, [index])
  useEffect(() => { if (shown) back.current?.focus({ preventScroll: true }) }, [shown])
  // Une fois la réponse vue : à droite « je savais », à gauche « à revoir ». Les deux boutons font la même chose.
  const paper = useRef<HTMLElement>(null)
  const table = useRef<HTMLElement>(null)
  const pull = (x: number) => {
    const el = paper.current!
    el.style.setProperty('--drag', `${x}px`)
    el.style.setProperty('--turn', `${x / 30}deg`)
    el.style.setProperty('--sure', `${Math.min(1, Math.abs(x) / 90)}`)
    el.dataset.side = x > 0 ? 'known' : 'missed'
  }
  useDrag(table, {
    axis: 'x',
    start: (target) => !!target.closest('.card'),
    move: (x) => { paper.current!.dataset.drag = ''; pull(x) },
    end: (x, enough) => {
      delete paper.current!.dataset.drag
      if (!enough) return pull(0)
      pull(Math.sign(x) * innerWidth * 1.2)
      setTimeout(() => answer(x > 0), 180)
    },
  }, shown && !!card)
  if (!card) return <Done cards={cards} answers={answers} go={go} again={again} />

  function answer(known: boolean) {
    void recordLearning(card!.id, known)
    setShown(false)
    setAnswers([...answers, known])
  }
  return (
    <main className="page player" ref={table}>
      <div className="player-top" ref={top} tabIndex={-1} aria-label={t(`Carte ${index + 1} sur ${cards.length}`, `Card ${index + 1} of ${cards.length}`)}>
        <button className="close" onClick={() => go(topic ? 'parcours' : '')} aria-label={t('Quitter les cartes', 'Leave the cards')}><Icon name="close" /></button>
        <div className="dots" aria-hidden="true">
          {cards.map((c, i) => <i key={c.id} className={i < index ? (answers[i] ? 'right' : 'wrong') : i === index ? 'now' : ''} />)}
        </div>
        <span className="position" aria-hidden="true">{index + 1} {t('sur', 'of')} {cards.length}</span>
      </div>
      <article className={`card ${shown ? 'turned' : ''}`} key={card.id} ref={paper}>
        {shown && <>
          <span className="stamp known" aria-hidden="true"><Icon name="check" />{t('Je savais', 'I knew it')}</span>
          <span className="stamp missed" aria-hidden="true"><Icon name="close" />{t('À revoir', 'Review again')}</span>
        </>}
        <p className="soft">{card.name}</p>
        <h1>{card.front}</h1>
        {shown
          ? <div className={`card-back ${card.kind}`} ref={back} tabIndex={-1}>
              {card.kind === 'architecture' ? <div className="flow"><ol>{card.back.map((step, i) => <li key={i}>{step}</li>)}</ol></div> : <p>{card.back[0]}</p>}
            </div>
          : <p className="soft">{ask(card.kind)}</p>}
        {shown && index === 0 && <p className="hint swipe">{t('Tu peux aussi faire glisser la carte : à droite si tu savais, à gauche sinon.', 'You can also swipe the card: right if you knew it, left if not.')}</p>}
      </article>
      <div className={`dock ${shown ? 'dock-pair' : ''}`}>
        {shown ? <>
          <button className="secondary" onClick={() => answer(false)}>{t('À revoir', 'Review again')}</button>
          <button className="primary" onClick={() => answer(true)}>{t('Je savais', 'I knew it')}</button>
        </> : <button className="primary" onClick={() => setShown(true)}>{t('Voir la réponse', 'Show the answer')}</button>}
      </div>
    </main>
  )
}

function Done({ cards, answers, go, again }: { cards: Card[]; answers: boolean[]; go: (to: string) => void; again: () => void }) {
  const { data: today } = useLoad<Today>('today')
  const missed = cards.filter((_, i) => !answers[i])
  const known = cards.length - missed.length
  return (
    <main className="page">
      <Head from={0} value={(100 * known) / cards.length} title={outOf(known, cards.length, 'carte sue', 'cartes sues', 'cards known')} />
      <p className="lead">{missed.length ? t(`${plural(missed.length, 'carte reviendra', 'cartes reviendront')} demain. Relis-les une fois maintenant.`, `${plural(missed.length, 'card')} will come back tomorrow. Read them once more now.`) : t('Tout est su. Ces cartes reviendront plus tard, de moins en moins souvent.', 'You knew them all. These cards will come back later, less and less often.')}</p>
      {today && <DayTile today={today} done={0} />}
      {missed.length > 0 && (
        <section>
          <h2>{t('À relire', 'Read again')}</h2>
          <dl className="tile objects">
            {missed.map((c) => <div key={c.id}><dt>{c.front}</dt><dd>{c.back.join(t(', puis ', ', then '))}</dd></div>)}
          </dl>
        </section>
      )}
      <NextUp plan={today} go={go} again={again} />
    </main>
  )
}
