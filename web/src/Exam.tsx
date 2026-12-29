import { useCallback, useEffect, useRef, useState } from 'react'
import { api, type Exam, type ExamSummary } from './api'
import { CertSwitch, useCert } from './cert'
import { active, domain, sheet } from './certs'
import { DomainName } from './Domain'
import { outOf, plural, useLoad } from './hooks'
import { Icon } from './Icon'
import { QuestionCard, shortcutBlocked } from './QuestionCard'
import { Retry } from './Retry'
import { Corrections, isRight } from './Session'
import { Sheet } from './Sheet'
import { locale, t } from './lang'
import { Head, LinkRow, Meter, Scale } from './ui'

const dateFormat = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric' })

export function ExamHome({ go }: { go: (to: string) => void }) {
  const { data, error, reload } = useLoad<ExamSummary[]>('exams')
  const next = useLoad<{ fresh: number; total: number; full: boolean; short: boolean }>('exams/next').data
  const [problem, setProblem] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [short, setShort] = useState(false)
  const [asking, setAsking] = useState(false)
  const ready = useRef<HTMLDialogElement>(null)
  const { full, short: brief } = sheet()
  const label = (s: boolean) => { const e = s ? brief : full; return t(`${e.questions} questions en ${e.time}`, `${e.questions} questions in ${e.time}`) }
  if (error) return <Retry message={error} retry={reload} />
  const open = data?.find((e) => !e.submitted_at)
  const past = data?.filter((e) => e.submitted_at) ?? []

  function start() {
    setBusy(true)
    setProblem(null)
    api<Exam>(`exams?short=${short}`, 'POST').then((e) => go(`examen/${e.id}`), (e: Error) => { setProblem(e.message); setBusy(false) })
  }
  return (
    <main className="page" aria-busy={!data}>
      <CertSwitch />
      <h1>{t('Examen blanc', 'Practice exam')}</h1>
      <p className="lead">{t(`Mêmes proportions qu'à l'examen ${sheet().name.split(' ').pop()}. Les corrections arrivent à la fin.`, `Same proportions as the ${sheet().name.split(' ').pop()} exam. Explanations come at the end.`)}</p>
      <LinkRow alone to="programme" title={t("Ce que l'examen attend", 'What the exam expects')} note={t('Programme, format et note', 'Syllabus, format and score')} />
      {data && (open
        ? <>
            <button className="tile session" onClick={() => go(`examen/${open.id}`)}>
              <span><span className="tile-title">{t("Reprendre l'examen", 'Resume the exam')}</span><span>{open.total} questions, {minutes(open)}</span></span>
              <span className="round"><Icon name="arrow" /></span>
            </button>
            <p className="hint">{outOf(open.answered, open.total, 'réponse', 'réponses', 'answered')}. {t("Le temps continue de s'écouler.", 'The clock keeps running.')}</p>
          </>
        : <>
            {next && !next.full && <p className="hint">{t(`L'examen complet arrive : ${next.total} questions sur ${full.questions} sont prêtes.`, `The full exam is coming: ${next.total} of ${full.questions} questions are ready.`)}</p>}
            {next?.full && <p className="hint">{next.fresh === next.total
              ? t(`Les ${next.total} questions de l'examen complet sont nouvelles pour toi : la note sera plus juste.`, `All ${next.total} questions of the full exam are new to you, so the score will be more accurate.`)
              : t(`Prochain examen complet : ${plural(next.fresh, 'question nouvelle', 'questions nouvelles')} sur ${next.total}. Tu connais déjà les autres, la note sera plus flatteuse.`, `Next full exam: ${next.fresh} of ${next.total} questions are new. You already know the others, so the score will look better than it should.`)}</p>}
            <div className="formats">{[false, true].filter((s) => !next || (s ? next.short : next.full)).map((s) => (
              <button key={String(s)} className={`tile session ${s ? 'quiet' : ''}`} onClick={() => { setShort(s); setProblem(null); setAsking(true) }}>
                <span><span className="tile-title">{s ? t('Format court', 'Short format') : t('Examen complet', 'Full exam')}</span>
                  <span>{(s ? brief : full).questions} questions<br />{(s ? brief : full).time}</span></span>
                <span className="round"><Icon name="arrow" /></span>
              </button>
            ))}</div>
            {asking && <Sheet box={ready} label={t('Avant de commencer', 'Before you start')} onClose={() => setAsking(false)}>
              <h2>{label(short)}</h2>
              <ul className="plain">
                <li>{t("Le chronomètre ne s'arrête pas, même si tu fermes l'app.", 'The timer does not stop, even if you close the app.')}</li>
                <li>{t('Tu peux marquer une question et y revenir.', 'You can flag a question and come back to it.')}</li>
                {short && <li>{t("Ce format reprend les questions de l'entraînement. L'examen complet garde les siennes.", 'This format uses the training questions. The full exam keeps its own.')}</li>}
                <li>{t('Une question sans réponse compte comme fausse.', 'A question with no answer counts as wrong.')}</li>
              </ul>
              {problem && <p className="error" role="alert">{problem}</p>}
              <button className="primary" disabled={busy} onClick={start}>{t('Lancer le chronomètre', 'Start the timer')}</button>
              <button className="link" onClick={() => ready.current?.close()}>{t('Pas maintenant', 'Not now')}</button>
            </Sheet>}
          </>)}
      {past.length > 0 && (
        <section>
          <h2>{t('Tes résultats', 'Your results')}</h2>
          <ul className="tile list">
            {past.map((e) => (
              <li key={e.id}>
                <button className="attempt" onClick={() => go(`examen/${e.id}`)}>
                  <span className="between"><strong>{e.score}, {e.passed ? t('réussi', 'passed') : t('sous le seuil', 'below the pass mark')}</strong><span className="soft">{dateFormat.format(new Date(e.started_at))}{e.total < full.questions && t(', court', ', short')}</span></span>
                  <Scale score={e.score ?? 100} passed={!!e.passed} />
                </button>
              </li>
            ))}
          </ul>
          <p className="hint">{official() ? t('Le trait marque le seuil de 750 sur 1000.', 'The line marks the pass mark, 750 out of 1000.') : t('Le trait marque 750 sur 1000, le seuil choisi ici : Google ne publie pas le sien.', 'The line marks 750 out of 1000, the pass mark used here: Google does not publish its own.')}</p>
        </section>
      )}
    </main>
  )
}

const minutes = (e: ExamSummary) => (e.total < sheet().full.questions ? sheet().short : sheet().full).time
/** Le seuil de 750 est celui d'AWS. */
const official = () => active() === 'sap'

export function ExamView({ id, go }: { id: string; go: (to: string) => void }) {
  const { data, error, reload } = useLoad<Exam>(`exams/${id}`)
  const [done, setDone] = useState<Exam | null>(null)
  // Une adresse gardée d'avant un changement : l'examen dit lui-même de quelle certification il est.
  const { cert, choose } = useCert()
  const other = data && data.cert !== cert ? data.cert : null
  useEffect(() => { if (other) choose(other) })
  if (error) return <Retry message={error} retry={reload} />
  if (!data || other) return <main className="page" aria-busy="true"><p className="lead">{t("Chargement de l'examen…", 'Loading the exam…')}</p></main>
  const finished = done ?? (data.submitted_at ? data : null)
  return finished ? <Result exam={finished} go={go} /> : <Runner exam={data} go={go} onDone={setDone} />
}

function Runner({ exam, go, onDone }: { exam: Exam; go: (to: string) => void; onDone: (e: Exam) => void }) {
  const [answers, setAnswers] = useState(exam.answers)
  const [flagged, setFlagged] = useState(exam.flagged)
  const [index, setIndex] = useState(() => {
    const first = exam.questions.findIndex((q) => !exam.answers[q.id])
    return first < 0 ? 0 : first
  })
  const [end] = useState(() => Date.now() + exam.seconds_left * 1000)
  const [left, setLeft] = useState(exam.seconds_left)
  const [saved, setSaved] = useState(true)
  const [problem, setProblem] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const [listing, setListing] = useState(false)
  const grid = useRef<HTMLDialogElement>(null)
  const latest = useRef({ answers, flagged })
  const dirty = useRef(false)
  const queue = useRef<Promise<unknown>>(Promise.resolve())

  // Les sauvegardes partent l'une après l'autre : une ancienne n'écrase jamais une récente.
  const save = useCallback(() => {
    queue.current = queue.current.then(async () => {
      if (!dirty.current) return
      dirty.current = false
      try {
        await api(`exams/${exam.id}`, 'PUT', latest.current)
        if (!dirty.current) setSaved(true)
      } catch {
        dirty.current = true
      }
    })
    return queue.current
  }, [exam.id])

  function change(a: Exam['answers'], f: string[]) {
    latest.current = { answers: a, flagged: f }
    dirty.current = true
    setSaved(false)
    setAnswers(a)
    setFlagged(f)
  }
  useEffect(() => {
    if (saved) return
    const once = setTimeout(save, 600)
    const again = setInterval(save, 5000)
    return () => { clearTimeout(once); clearInterval(again) }
  }, [answers, flagged, saved, save])
  useEffect(() => {
    const hide = () => { if (document.visibilityState === 'hidden') void save() }
    document.addEventListener('visibilitychange', hide)
    return () => document.removeEventListener('visibilitychange', hide)
  }, [save])

  const submit = useCallback(async (timeUp: boolean) => {
    setBusy(true)
    setProblem(null)
    await save()
    if (dirty.current && !timeUp) {
      setProblem(t('Tes dernières réponses ne sont pas enregistrées. Vérifie ton réseau, puis réessaie.', 'Your latest answers are not saved. Check your network, then try again.'))
      return setBusy(false)
    }
    api<Exam>(`exams/${exam.id}/submit`, 'POST').then(
      (e) => { scrollTo(0, 0); onDone(e) },
      (e: Error) => { setProblem(e.message); setBusy(false) },
    )
  }, [exam.id, onDone, save])

  const over = left <= 0
  useEffect(() => {
    if (over) return
    const tick = setInterval(() => setLeft(Math.max(0, Math.ceil((end - Date.now()) / 1000))), 1000)
    return () => clearInterval(tick)
  }, [end, over])
  useEffect(() => {
    if (over) void submit(true)
  }, [over, submit])
  useEffect(() => { scrollTo(0, 0) }, [index])

  // Entrée passe à la question suivante. Rendre l'examen demande toujours un geste explicite.
  const last = index + 1 === exam.questions.length
  useEffect(() => {
    const down = (e: KeyboardEvent) => { if (e.key === 'Enter' && !last && !shortcutBlocked(e)) setIndex((i) => i + 1) }
    addEventListener('keydown', down)
    return () => removeEventListener('keydown', down)
  }, [last])

  if (over) return (
    <main className="page center">
      <h1>{t('Temps écoulé', "Time's up")}</h1>
      <p role="status">{problem ?? t('Correction de ton examen…', 'Marking your exam…')}</p>
      {problem && <button className="primary" disabled={busy} onClick={() => submit(true)}>{t('Voir le résultat', 'See the result')}</button>}
    </main>
  )
  const q = exam.questions[index]!
  const count = Object.keys(answers).length
  const isFlagged = flagged.includes(q.id)
  const clock = `${Math.floor(left / 3600)}:${String(Math.floor(left / 60) % 60).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`
  return (
    <main className="page player">
      <div className="player-top">
        <button className="close" onClick={() => { void save(); go('examen') }} aria-label={t('Quitter, le temps continue', 'Leave, the clock keeps running')}>
          <Icon name="close" />
        </button>
        <button className="counter" onClick={() => setListing(true)}>Question {index + 1} {t('sur', 'of')} {exam.questions.length}</button>
        <span className={`clock ${left < 600 ? 'bad' : ''}`} role="timer">{clock}</span>
      </div>
      <button className="flag" aria-pressed={isFlagged}
        onClick={() => change(answers, isFlagged ? flagged.filter((f) => f !== q.id) : [...flagged, q.id])}>
        <Icon name="flag" />{isFlagged ? t('Marquée à revoir, retirer', 'Flagged for review, remove') : t('Marquer à revoir', 'Flag for review')}
      </button>
      <QuestionCard key={q.id} question={q} selected={answers[q.id] ?? []} revealed={false} onSelect={(ids) => {
        const { [q.id]: _, ...rest } = answers
        change(ids.length ? { ...rest, [q.id]: ids } : rest, flagged)
      }} />
      <div className="dock dock-pair">
        <button className="secondary" disabled={index === 0} onClick={() => setIndex(index - 1)}>{t('Précédente', 'Previous')}</button>
        {!last
          ? <button className="primary" onClick={() => setIndex(index + 1)}>{t('Suivante', 'Next')}</button>
          : <button className="primary" onClick={() => setListing(true)}>{t('Terminer', 'Finish')}</button>}
      </div>
      {listing && <Sheet box={grid} label={confirm ? t("Rendre l'examen", 'Submit the exam') : t('Toutes les questions', 'All questions')} onClose={() => { setListing(false); setConfirm(false) }}>
        {confirm ? <>
          <h2>{t("Rendre l'examen ?", 'Submit the exam?')}</h2>
          <ul className="plain">
            <li>{count === exam.questions.length ? t('Toutes les questions ont une réponse.', 'Every question has an answer.') : `${plural(exam.questions.length - count, t('question sans réponse, comptée fausse', 'question with no answer, counted as wrong'), t('questions sans réponse, comptées fausses', 'questions with no answer, counted as wrong'))}.`}</li>
            {flagged.length > 0 && <li>{plural(flagged.length, t('question marquée à revoir', 'question flagged for review'), t('questions marquées à revoir', 'questions flagged for review'))}.</li>}
            <li>{t('Il te reste', 'You have')} {left >= 3600 && `${Math.floor(left / 3600)} h `}{Math.floor(left / 60) % 60} min{t('. Tu ne pourras plus changer tes réponses.', ' left. You will not be able to change your answers.')}</li>
          </ul>
          {problem && <p className="error" role="alert">{problem}</p>}
          <button className="primary" onClick={() => setConfirm(false)}>{t('Revoir mes réponses', 'Review my answers')}</button>
          <button className="secondary" disabled={busy} onClick={() => submit(false)}>{t("Rendre l'examen", 'Submit the exam')}</button>
        </> : <>
        <h2>{outOf(count, exam.questions.length, 'réponse', 'réponses', 'answered')}</h2>
        <p className="hint">{saved ? t('Tout est enregistré.', 'Everything is saved.') : t('Enregistrement en cours…', 'Saving…')}{flagged.length > 0 && t(` À revoir : ${flagged.length}.`, ` Flagged: ${flagged.length}.`)}</p>
        <div className="grid">
          {exam.questions.map((item, i) => (
            <button key={item.id} aria-current={i === index ? 'step' : undefined}
              className={`${answers[item.id] ? 'filled' : ''} ${flagged.includes(item.id) ? 'marked' : ''}`}
              aria-label={`Question ${i + 1}${answers[item.id] ? t(', répondue', ', answered') : ''}${flagged.includes(item.id) ? t(', à revoir', ', flagged') : ''}`}
              onClick={() => { setIndex(i); grid.current?.close() }}>{i + 1}</button>
          ))}
        </div>
        <button className="primary" onClick={() => grid.current?.close()}>{t("Continuer l'examen", 'Continue the exam')}</button>
        <button className="link" onClick={() => setConfirm(true)}>{t("Rendre l'examen", 'Submit the exam')}</button>
        </>}
      </Sheet>}
    </main>
  )
}

function Result({ exam, go }: { exam: Exam; go: (to: string) => void }) {
  const [onlyMissed, setOnlyMissed] = useState(true)
  const all = exam.questions.map((q, i) => {
    const selected = exam.answers[q.id] ?? []
    const ok = isRight(q, selected)
    return { q, selected, ok, label: `${i + 1}. ${q.topic}`, note: ok ? t('Juste', 'Right') : selected.length ? t('Faux', 'Wrong') : t('Vide', 'Blank') }
  })
  const missed = all.filter((item) => !item.ok)
  // Domaine où il reste le plus de points à gagner.
  const weak = [...(exam.by_domain ?? [])].sort((a, b) => b.total - b.correct - (a.total - a.correct))[0]
  return (
    <main className="page">
      <Head from={0} value={((exam.score ?? 100) - 100) / 9} back={{ to: 'examen', label: t('Examens', 'Exams') }} title={exam.passed ? t('Au-dessus du seuil', 'Above the pass mark') : t('Pas encore au seuil', 'Not at the pass mark yet')}>
        <p><b className="figure">{exam.score}</b> {official() ? t('sur 1000, pour 750 requis', 'out of 1000, with 750 required') : t('sur 1000, pour 750 visés', 'out of 1000, with 750 as the target')}</p>
      </Head>
      <p className="hint">{official() ? t("C'est une estimation : AWS ne publie pas son barème exact.", 'This is an estimate: AWS does not publish its exact scoring.') : t("C'est une estimation : Google ne publie ni son barème ni son seuil.", 'This is an estimate: Google publishes neither its scoring nor its pass mark.')}</p>
      {weak && weak.correct < weak.total && (
        <section>
          <h2>{t('Et maintenant ?', 'What now?')}</h2>
          <p className="lead">{t(
            `${domain(weak.domain).name} : ${plural(weak.total - weak.correct, 'erreur')} sur ${missed.length}. C'est là que tu as le plus à gagner.`,
            `${domain(weak.domain).name}: ${weak.total - weak.correct} of your ${plural(missed.length, 'mistake')}. This is where you have the most to gain.`,
          )}</p>
          <button className="primary" onClick={() => go(`session/${weak.domain}/examen/${exam.id}`)}>{t('Travailler ce domaine', 'Work on this domain')}<Icon name="arrow" /></button>
          <button className="secondary" onClick={() => go(`session/refaire/${missed.slice(0, 10).map((m) => m.q.id).join(',')}/examen/${exam.id}`)}>{t('Refaire', 'Redo')} {missed.length > 10 ? t('10 erreurs', '10 mistakes') : plural(missed.length, t('erreur', 'mistake'))}</button>
        </section>
      )}
      <section>
        <h2>{t('Par domaine', 'By domain')}</h2>
        <ul className="tile list">
          {exam.by_domain?.map((d) => (
            <li key={d.domain} className="attempt" data-domain={d.domain}>
              <span className="between"><DomainName n={d.domain} /><span className="soft">{d.correct} {t('sur', 'of')} {d.total}</span></span>
              <Meter value={(100 * d.correct) / d.total} />
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2>{t('Corrections', 'Explanations')}</h2>
        <label className="switch">
          <input type="checkbox" checked={onlyMissed} onChange={(e) => setOnlyMissed(e.target.checked)} />
          {t('Seulement les erreurs et les questions sans réponse', 'Only mistakes and questions with no answer')}
        </label>
        <Corrections items={onlyMissed ? missed : all} />
      </section>
      <button className="primary" onClick={() => go('')}>{t("Revenir à l'accueil", 'Back to home')}</button>
    </main>
  )
}
