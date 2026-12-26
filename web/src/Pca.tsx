import { CertSwitch } from './cert'
import { Sky } from './Sky'
import { locale, t } from './lang'

// Guide officiel et page de l'examen, lus le 26 décembre 2026. Les poids sont approximatifs, comme dans le guide.
const GUIDE = 'https://services.google.com/fh/files/misc/professional_cloud_architect_exam_guide_english.pdf'
const DOMAINS = [
  { weight: 25, name: t("Concevoir et planifier l'architecture", 'Designing and planning the architecture') },
  { weight: 17.5, name: t("Gérer et provisionner l'infrastructure", 'Managing and provisioning the infrastructure') },
  { weight: 17.5, name: t('Sécurité et conformité', 'Security and compliance') },
  { weight: 15, name: t('Analyser et optimiser les processus', 'Analyzing and optimizing processes') },
  { weight: 12.5, name: t('Gérer la mise en œuvre', 'Managing implementation') },
  { weight: 12.5, name: t("Excellence de la solution et de l'exploitation", 'Solution and operations excellence') },
]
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
        {tab === 'examen' ? <Format /> : <Syllabus />}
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
        <div className="home-col"><Syllabus /></div>
        <div className="home-col"><Format /></div>
      </div>
    </main>
  )
}

function Syllabus() {
  return (
    <section className="tile glass">
      <h2>{t('Au programme', 'What it covers')}</h2>
      <ol className="syllabus">
        {DOMAINS.map((d) => (
          <li key={d.name} className="between"><span>{d.name}</span><b>{t(`${about.format(d.weight)} %`, `${d.weight}%`)}</b></li>
        ))}
      </ol>
      <p className="soft">{t("Part approximative de chaque domaine dans l'examen.", 'Approximate share of each domain in the exam.')}</p>
    </section>
  )
}

function Format() {
  return (
    <section className="tile glass">
      <h2>{t("Le format de l'examen", 'Exam format')}</h2>
      <ul className="plain">
        <li>{t('50 à 60 questions en 2 heures', '50 to 60 questions in 2 hours')}</li>
        <li>{t('2 études de cas, soit 20 à 30 % des questions', '2 case studies, 20 to 30% of the questions')}</li>
        <li>{t('En anglais ou en japonais', 'In English or Japanese')}</li>
        <li>{t('Certification valable 2 ans', 'Certification valid for 2 years')}</li>
      </ul>
      <a className="guide" href={GUIDE} target="_blank" rel="noreferrer">{t('Guide officiel de Google (PDF, en anglais)', 'Official Google guide (PDF)')}</a>
    </section>
  )
}
