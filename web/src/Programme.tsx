import { useRef } from 'react'
import { CERTS, type Cert } from './certs'
import { Sky } from './Sky'
import { Compact } from './ui'
import { percent, t } from './lang'

type Programme = { domains: { weight: number; name: string }[]; share: string; format: string[]; guide: { url: string; label: string } }

const weighted = (cert: Cert, weights: number[]) => weights.map((weight, i) => ({ weight, name: CERTS[cert].domains[i]!.name }))

// Guide officiel et page de l'examen, lus le 26 décembre 2026. Les poids sont approximatifs, comme dans le guide.
const PCA: Programme = {
  domains: weighted('pca', [25, 17.5, 17.5, 15, 12.5, 12.5]),
  share: t("Part approximative de chaque domaine dans l'examen.", 'Approximate share of each domain in the exam.'),
  format: [
    t('50 à 60 questions en 2 heures', '50 to 60 questions in 2 hours'),
    t('2 études de cas, soit 20 à 30 % des questions', '2 case studies, 20 to 30% of the questions'),
    t('En anglais ou en japonais', 'In English or Japanese'),
    t('Certification valable 2 ans', 'Certification valid for 2 years'),
  ],
  guide: { url: 'https://services.google.com/fh/files/misc/professional_cloud_architect_exam_guide_english.pdf', label: t('Guide officiel de Google (PDF, en anglais)', 'Official Google guide (PDF)') },
}

// Guide officiel SAP-C03 et page de la certification, lus le 26 décembre 2026.
const SAP: Programme = {
  domains: weighted('sap', [25, 25, 15, 15, 20]),
  share: t('Part de chaque domaine dans les questions notées.', 'Share of each domain in the scored questions.'),
  format: [
    t('75 questions en 3 heures', '75 questions in 3 hours'),
    t('10 questions ne comptent pas dans la note, sans être signalées', '10 questions do not count toward the score, and are not identified'),
    t('750 sur 1000 pour réussir, sans minimum par domaine', '750 out of 1000 to pass, with no minimum per domain'),
    t('Une ou plusieurs bonnes réponses : il les faut toutes', 'One or more right answers: you need all of them'),
    t('Pas de pénalité pour une erreur : réponds à tout', 'No penalty for a wrong answer: answer everything'),
    t("En anglais, japonais, coréen, portugais, chinois ou espagnol, mais pas en français", 'In English, Japanese, Korean, Portuguese, Chinese or Spanish'),
    t('300 dollars, certification valable 3 ans', '300 US dollars, certification valid for 3 years'),
  ],
  guide: { url: 'https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-professional-03/solutions-architect-professional-03.html', label: t("Guide officiel d'AWS (en anglais)", 'Official AWS guide') },
}

/** Ce que l'examen attend. */
export function ExamProgramme({ cert }: { cert: Cert }) {
  const of = cert === 'pca' ? PCA : SAP
  const heading = useRef<HTMLHeadingElement>(null)
  return (
    <main className="home soon">
      <Sky clear={0} />
      <header>
        <a className="back" data-nav="up" href="#/examen">{t('Examen', 'Exam')}</a>
        <h1 ref={heading}>{cert === 'pca' ? 'Professional Cloud Architect' : 'AWS Solutions Architect Professional'}</h1>
        <p>{cert === 'pca' ? t("Ce que Google attend à l'examen : traduire les besoins d'une entreprise en une architecture sûre, fiable et tenable dans la durée.", 'What Google expects in the exam: turn the needs of a business into an architecture that is secure, reliable and sustainable over time.') : t("Ce qu'AWS attend à l'examen SAP-C03 : concevoir des solutions complexes, et choisir la meilleure parmi plusieurs qui marchent.", 'What AWS expects in the SAP-C03 exam: design complex solutions, and pick the best among several that work.')}</p>
      </header>
      <Compact title={t("Ce que l'examen attend", 'What the exam expects')} back={{ to: 'examen', label: t('Examen', 'Exam') }} under={heading} />
      <div className="cols">
        <div className="home-col"><Syllabus of={of} /></div>
        <div className="home-col"><Format of={of} /></div>
      </div>
    </main>
  )
}

function Syllabus({ of }: { of: Programme }) {
  return (
    <section className="tile glass">
      <h2>{t('Au programme', 'What it covers')}</h2>
      <ol className="syllabus">
        {of.domains.map((d) => (
          <li key={d.name} className="between"><span>{d.name}</span><b>{percent(d.weight)}</b></li>
        ))}
      </ol>
      <p className="soft">{of.share}</p>
    </section>
  )
}

function Format({ of }: { of: Programme }) {
  return (
    <section className="tile glass">
      <h2>{t("Le format de l'examen", 'Exam format')}</h2>
      <ul className="plain">
        {of.format.map((line) => <li key={line}>{line}</li>)}
      </ul>
      <a className="guide" href={of.guide.url} target="_blank" rel="noreferrer">{of.guide.label}</a>
    </section>
  )
}
