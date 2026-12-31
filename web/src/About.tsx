import { useRef } from 'react'
import { LEVELS, Maru, Ring } from './Ring'
import { Compact } from './ui'
import { percent, t } from './lang'

/** En texte, sans lien : la même adresse et la même présentation que sur le site Gokyo. */
const CONTACT = 'm-judo.elkouhen@proton.me'

const METHOD = [
  [t("Lis l'essentiel", 'Read the essentials'), t("Un service à la fois, des bases vers l'avancé.", 'One service at a time, from the basics up.')],
  [t('Entraîne-toi', 'Practice'), t('Chaque réponse est expliquée, la bonne comme les mauvaises.', 'Every answer is explained, right or wrong.')],
  [t('Revois au bon moment', 'Review at the right time'), t('Une erreur revient le lendemain. Une réussite revient de plus en plus tard.', 'A mistake comes back the next day. A right answer comes back later and later.')],
  [t('Passe un examen blanc', 'Take a practice exam'), t("Le format complet dure 3 heures pour AWS, 2 heures pour Google Cloud. Ses questions sont réservées : les trois premiers n'ont que des questions jamais vues. Pas encore d'examen blanc pour Claude.", 'The full format lasts 3 hours for AWS, 2 hours for Google Cloud. Its questions are set aside: your first three contain only questions you have never seen. No practice exam for Claude yet.')],
]

const LINKS = [
  [t("La certification AWS SAP-C03 sur le site d'AWS", 'The AWS SAP-C03 certification on the AWS website'), 'https://aws.amazon.com/certification/certified-solutions-architect-professional/'],
  [t('La documentation AWS', 'The AWS documentation'), 'https://docs.aws.amazon.com/'],
  [t('La certification PCA sur le site de Google Cloud', 'The PCA certification on the Google Cloud website'), 'https://cloud.google.com/learn/certification/cloud-architect'],
  [t('La documentation Google Cloud', 'The Google Cloud documentation'), 'https://docs.cloud.google.com/'],
  [t('La documentation de Claude', 'The Claude documentation'), 'https://platform.claude.com/docs/'],
]

/** Accessible sans compte : on peut la lire avant de s'inscrire. */
export function About({ signedIn }: { signedIn: boolean }) {
  const heading = useRef<HTMLHeadingElement>(null)
  const back = signedIn ? { to: 'profil', label: t('Profil', 'Profile') } : { to: '', label: t('Se connecter', 'Sign in') }
  return (
    <main className="page">
      <Compact title={t("À propos de Manabi", 'About Manabi')} back={back} under={heading} />
      <a className="back" data-nav="up" href={`#/${back.to}`}>{back.label}</a>
      <h1 ref={heading}>{t("À propos de Manabi", 'About Manabi')}</h1>
      <p className="intro">{t("Manabi prépare à deux certifications, AWS Solutions Architect Professional (SAP-C03) et Google Cloud Professional Cloud Architect (PCA), par petites sessions, sur téléphone ou sur ordinateur. Une troisième est en préparation, Claude Certified Architect – Foundations (CCAR-F) : ses FAQ se lisent déjà. C'est gratuit.", 'Manabi prepares you for two certifications, AWS Solutions Architect Professional (SAP-C03) and Google Cloud Professional Cloud Architect (PCA), in short sessions, on your phone or computer. A third one is in preparation, Claude Certified Architect – Foundations (CCAR-F): its FAQs are already available. It is free.')}</p>
      <section>
        <h2>{t('Pourquoi « Manabi » ?', 'Why “Manabi”?')}</h2>
        <div className="tile naming">
          <Maru brush value={100}><span lang="ja" aria-hidden="true">学び</span></Maru>
          <div>
            <p>{t('En japonais, manabi veut dire « apprentissage ». Le mot vient du verbe manabu, apprendre.', 'In Japanese, manabi means “learning”. The word comes from the verb manabu, to learn.')}</p>
            <p>{t("Le rond vient aussi du Japon : à l'école, le professeur entoure d'un cercle une bonne réponse. Ici, tes cercles se ferment à mesure que tu apprends.", 'The circle also comes from Japan: at school, teachers circle a right answer. Here, your circles close as you learn.')}</p>
            <p>{t('Chaque jour, dix questions suffisent pour fermer celui de l’accueil.', 'Each day, ten questions are enough to close the one on the home page.')}</p>
          </div>
        </div>
      </section>
      <section>
        <h2>{t('Comment ça marche', 'How it works')}</h2>
        <ol className="tile list method">
          {METHOD.map(([name, what]) => <li key={name}><strong>{name}</strong><span className="soft">{what}</span></li>)}
        </ol>
      </section>
      <section>
        <h2>{t('Lire le cercle', 'Reading the circle')}</h2>
        <p className="soft">{t("Le cercle se ferme quand tu progresses. Il montre ce que tu maîtrises dans l'application, pas tes chances de réussir l'examen.", 'The circle closes as you progress. It shows what you have mastered in the app, not your chances of passing the exam.')}</p>
        <ul className="tile list">
          {LEVELS.map(({ from, name }, i) => (
            <li key={from} className="row-line"><strong className="reading"><Ring value={i ? from : 100} />{t('Niveau', 'Level')} {LEVELS.length - i} · {name}</strong><span>{t(`${from} à ${percent(i ? LEVELS[i - 1]!.from - 1 : 100)}`, `${from} to ${percent(i ? LEVELS[i - 1]!.from - 1 : 100)}`)}</span></li>
          ))}
        </ul>
      </section>
      <section>
        <h2>{t('Le contenu', 'The content')}</h2>
        <div className="tile">
          <p>{t("Plus de 500 questions originales pour AWS, 300 pour Google Cloud et 30 pour Claude, au format de l'examen, et une FAQ pour chaque sujet. Les questions restent en anglais, comme le jour J.", 'More than 500 original questions for AWS, 300 for Google Cloud and 30 for Claude, in the exam format, and an FAQ for each topic.')}</p>
          <p>{t("Le contenu est écrit avec l'aide d'une IA, à partir des guides d'examen et des documentations AWS, Google Cloud et Anthropic. Il n'a pas encore été relu par une personne certifiée. En cas de doute, la documentation officielle fait foi.", 'The content is written with the help of AI, from the exam guides and the AWS, Google Cloud and Anthropic documentation. It has not yet been reviewed by a certified person. If in doubt, trust the official documentation.')}</p>
          <p>{t("Chaque texte porte la date de sa dernière vérification et une note de certitude sur 10. À 8 ou 9, des citations de la documentation officielle confirment le texte exact. À 7, il est écrit à partir de ces citations, mais pas encore relu. À 5 ou 6, il a été modifié ou corrigé depuis, ou vérifié sans citation gardée. En dessous, il reste à confirmer. Le 10 est réservé à une relecture par une personne certifiée.", 'Every text shows the date of its last check and a confidence score out of 10. At 8 or 9, quotes from the official documentation support the exact text. At 7, it is written from such quotes but not reviewed yet. At 5 or 6, it was changed or corrected since, or checked without keeping a quote. Below that, it still needs confirming. A 10 is reserved for a review by a certified person.')}</p>
          <p>{t('La note baisse d’un point tous les 90 jours sans nouvelle vérification.', 'The score drops by one point every 90 days without a new check.')}</p>
          <p>{t('Tu repères une erreur ? Signale-la sous la correction de la question.', 'Spotted a mistake? Report it below the explanation of the question.')}</p>
        </div>
      </section>
      <section>
        <h2>{t('Tes données', 'Your data')}</h2>
        <div className="tile">
          <p>{t("L'app garde ton adresse Google, tes dates d'examen, tes réponses, tes cartes et tes signalements, pour suivre ta progression. Tu peux supprimer ton compte et toutes ces données depuis ton profil.", 'The app keeps your Google address, your exam dates, your answers, your cards and your reports, to track your progress. You can delete your account and all of this data from your profile.')}</p>
        </div>
      </section>
      <section>
        <h2>Contact</h2>
        <div className="tile">
          <p>{t('Une question, une idée ou un problème ? Écris à cette adresse :', 'A question, an idea or a problem? Write to this address:')}</p>
          <p className="contact">{CONTACT}</p>
        </div>
      </section>
      <section className="sources">
        <h2>{t('Pour aller plus loin', 'Go further')}</h2>
        <ul>{LINKS.map(([name, url]) => <li key={url}><a href={url} target="_blank" rel="noreferrer">{name}</a></li>)}</ul>
      </section>
      <p className="hint">{t("Manabi est un projet indépendant, sans lien avec Amazon Web Services, Google ni Anthropic. AWS est une marque d'Amazon, Google Cloud une marque de Google, Claude une marque d'Anthropic.", 'Manabi is an independent project, not affiliated with Amazon Web Services, Google or Anthropic. AWS is a trademark of Amazon, Google Cloud is a trademark of Google, and Claude is a trademark of Anthropic.')}</p>
    </main>
  )
}
