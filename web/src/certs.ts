import type { IconName } from './Icon'
import { t } from './lang'
import { tint } from './theme'

export type Cert = 'sap' | 'pca' | 'cca'
type Exam = { questions: number; time: string }
type Sheet = {
  name: string
  /** Nom officiel, pour celui qui choisit. */
  title: string
  /** Pour « documentation AWS ». */
  vendor: string
  full: Exam
  short: Exam
  domains: { short: string; name: string; icon: IconName }[]
  /** Ni examen blanc, ni date. La base ne la connaît pas : le choix reste sur l'appareil. */
  noExam?: true
}

export const CERTS: Record<Cert, Sheet> = {
  sap: {
    name: 'AWS SAP-C03',
    title: 'Solutions Architect Professional',
    vendor: 'AWS',
    full: { questions: 75, time: t('3 heures', '3 hours') },
    short: { questions: 25, time: t('1 heure', '1 hour') },
    domains: [
      { short: 'Architecture', name: t('Architecture conçue pour le cloud', 'Architecture designed for the cloud'), icon: 'layers' },
      { short: t('Sécurité', 'Security'), name: t('Sécurité, conformité et gouvernance', 'Security, compliance and governance'), icon: 'shield' },
      { short: t('Coûts', 'Cost'), name: t('Optimisation des coûts', 'Cost optimization'), icon: 'coins' },
      { short: t('Résilience', 'Resilience'), name: t('Résilience, migration et continuité', 'Resilience, migration and continuity'), icon: 'renew' },
      { short: t('Opérations', 'Operations'), name: t('Excellence opérationnelle et automatisation', 'Operational excellence and automation'), icon: 'sliders' },
    ],
  },
  pca: {
    name: 'Google Cloud PCA',
    title: 'Professional Cloud Architect',
    vendor: 'Google Cloud',
    full: { questions: 60, time: t('2 heures', '2 hours') },
    short: { questions: 20, time: '40 minutes' },
    domains: [
      { short: 'Architecture', name: t("Concevoir et planifier l'architecture", 'Designing and planning the architecture'), icon: 'layers' },
      { short: 'Infrastructure', name: t("Gérer et provisionner l'infrastructure", 'Managing and provisioning the infrastructure'), icon: 'server' },
      { short: t('Sécurité', 'Security'), name: t('Sécurité et conformité', 'Security and compliance'), icon: 'shield' },
      { short: t('Processus', 'Processes'), name: t('Analyser et optimiser les processus', 'Analyzing and optimizing processes'), icon: 'flow' },
      { short: t('Mise en œuvre', 'Delivery'), name: t('Gérer la mise en œuvre', 'Managing implementation'), icon: 'rocket' },
      { short: t('Exploitation', 'Operations'), name: t("Excellence de la solution et de l'exploitation", 'Solution and operations excellence'), icon: 'pulse' },
    ],
  },
  cca: {
    name: 'Claude CCAR-F',
    title: 'Claude Certified Architect – Foundations',
    vendor: 'Anthropic',
    full: { questions: 60, time: t('2 heures', '2 hours') },
    short: { questions: 20, time: '40 minutes' },
    domains: [
      { short: 'Agents', name: t('Architecture agentique et orchestration', 'Agentic architecture and orchestration'), icon: 'flow' },
      { short: t('Outils', 'Tools'), name: t('Conception des outils et MCP', 'Tool design and MCP integration'), icon: 'server' },
      { short: 'Claude Code', name: t('Configuration et pratiques de Claude Code', 'Claude Code configuration and workflows'), icon: 'sliders' },
      { short: 'Prompts', name: t('Prompts et sorties structurées', 'Prompt engineering and structured output'), icon: 'layers' },
      { short: t('Fiabilité', 'Reliability'), name: t('Gestion du contexte et fiabilité', 'Context management and reliability'), icon: 'shield' },
    ],
    noExam: true,
  },
}

// La certification à l'écran. Les pages sont remplacées à chaque changement : elles peuvent la lire directement.
let shown: Cert = 'sap'
export const active = () => shown
export const activate = (cert: Cert) => { shown = cert; tint(cert) }
export const sheet = () => CERTS[shown]
/** Google Cloud et AWS se rangent par service, Claude par sujet. */
export const bySubject = () => shown === 'cca'
export const domain = (n: number) => sheet().domains[n - 1]!

/** À quelle certification appartient une adresse, quand elle nomme un service ou une question. */
export function certOf(route: string): Cert | null {
  const [page, a, b] = route.split('/')
  const topic = page === 'session' && (a === 'sujet' || a === 'parcours') ? b
    : ['sujets', 'faq', 'parcours', 'cartes'].includes(page ?? '') && a !== 'jour' && a !== 'architectures' ? a : undefined
  if (topic) return topic.startsWith('gcp-') ? 'pca' : topic.startsWith('cca-') ? 'cca' : 'sap'
  if (page === 'session' && (a === 'question' || a === 'refaire') && b) return b.startsWith('p') ? 'pca' : b.startsWith('cca-') ? 'cca' : 'sap'
  return null
}
