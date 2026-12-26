import { DOMAINS as AWS_DOMAINS } from './api'
import { CertSwitch } from './cert'
import { Sky } from './Sky'
import { locale, t } from './lang'

type Programme = { domains: { weight: number; name: string }[]; share: string; format: string[]; guide: { url: string; label: string } }

// Guide officiel et page de l'examen, lus le 26 décembre 2026. Les poids sont approximatifs, comme dans le guide.
const PCA: Programme = {
  domains: [
    { weight: 25, name: t("Concevoir et planifier l'architecture", 'Designing and planning the architecture') },
    { weight: 17.5, name: t("Gérer et provisionner l'infrastructure", 'Managing and provisioning the infrastructure') },
    { weight: 17.5, name: t('Sécurité et conformité', 'Security and compliance') },
    { weight: 15, name: t('Analyser et optimiser les processus', 'Analyzing and optimizing processes') },
    { weight: 12.5, name: t('Gérer la mise en œuvre', 'Managing implementation') },
    { weight: 12.5, name: t("Excellence de la solution et de l'exploitation", 'Solution and operations excellence') },
  ],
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
  domains: [25, 25, 15, 15, 20].map((weight, i) => ({ weight, name: AWS_DOMAINS[i + 1]!.name })),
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
const about = new Intl.NumberFormat(locale)

const PAGES = {
  '': null,
  sujets: { title: 'Questions', text: t('Les questions Google Cloud arriveront ici, classées par service et par domaine.', 'Google Cloud questions will appear here, by service and by domain.') },
  faq: { title: 'FAQ', text: t('Les FAQ des services Google Cloud arriveront ici, dans le même ordre de lecture que pour AWS.', 'FAQs for Google Cloud services will appear here, in the same reading order as for AWS.') },
  examen: { title: t('Examen blanc', 'Practice exam'), text: t("L'examen blanc suivra le format officiel, études de cas comprises.", 'The practice exam will follow the official format, case studies included.') },
}
export type PcaTab = keyof typeof PAGES
export const isPcaTab = (page: string): page is PcaTab => page in PAGES

/** Google Cloud PCA en attendant son contenu : seulement ce que Google publie sur l'examen. */
export function Pca({ tab }: { tab: PcaTab }) {
  const page = PAGES[tab]
  if (page) {
    return (
      <main className="page">
        <CertSwitch />
        <h1>{page.title}</h1>
        <p className="lead">{page.text}</p>
        {tab === 'examen' ? <Format of={PCA} /> : <Syllabus of={PCA} />}
      </main>
    )
  }
  return (
    <main className="home soon">
      <Sky clear={0} />
      <header>
        <CertSwitch />
        <h1>Professional Cloud Architect</h1>
        <p>{t("Le contenu est en préparation. En attendant, voici ce que Google attend à l'examen.", 'The content is being prepared. Meanwhile, here is what Google expects in the exam.')}</p>
      </header>
      <div className="cols">
        <div className="home-col"><Syllabus of={PCA} /></div>
        <div className="home-col"><Format of={PCA} /></div>
      </div>
    </main>
  )
}

/** Ce que l'examen AWS attend. */
export function SapProgramme() {
  return (
    <main className="home soon">
      <Sky clear={0} />
      <header>
        <a className="back" href="#/examen">{t('Examen', 'Exam')}</a>
        <h1>AWS Solutions Architect Professional</h1>
        <p>{t("Ce qu'AWS attend à l'examen SAP-C03 : concevoir des solutions complexes, et choisir la meilleure parmi plusieurs qui marchent.", 'What AWS expects in the SAP-C03 exam: design complex solutions, and pick the best among several that work.')}</p>
      </header>
      <div className="cols">
        <div className="home-col"><Syllabus of={SAP} /></div>
        <div className="home-col"><Format of={SAP} /></div>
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
          <li key={d.name} className="between"><span>{d.name}</span><b>{t(`${about.format(d.weight)} %`, `${d.weight}%`)}</b></li>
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
