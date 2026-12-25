import { STATES, WeatherIcon } from './Sky'
import { percent, t } from './lang'

/** En texte, sans lien : la même adresse et la même présentation que sur le site Gokyo. */
const CONTACT = 'm-judo.elkouhen@proton.me'

const METHOD = [
  [t("Lis l'essentiel", 'Read the essentials'), t("Un service à la fois, des bases vers l'avancé.", 'One service at a time, from the basics up.')],
  [t('Entraîne-toi', 'Practice'), t('Chaque réponse est expliquée, la bonne comme les mauvaises.', 'Every answer is explained, right or wrong.')],
  [t('Revois au bon moment', 'Review at the right time'), t('Une erreur revient le lendemain. Une réussite revient de plus en plus tard.', 'A mistake comes back the next day. A right answer comes back later and later.')],
  [t('Passe un examen blanc', 'Take a practice exam'), t("Le format complet dure 3 heures. Ses questions sont réservées : les trois premiers n'ont que des questions jamais vues.", 'The full format lasts 3 hours. Its questions are set aside: your first three contain only questions you have never seen.')],
]

const LINKS = [
  [t("La certification sur le site d'AWS", 'The certification on the AWS website'), 'https://aws.amazon.com/certification/certified-solutions-architect-professional/'],
  [t('La documentation AWS', 'The AWS documentation'), 'https://docs.aws.amazon.com/'],
]

/** Accessible sans compte : on peut la lire avant de s'inscrire. */
export function About({ signedIn }: { signedIn: boolean }) {
  return (
    <main className="page">
      <a className="back" href={signedIn ? '#/profil' : '#/'}>{signedIn ? t('Profil', 'Profile') : t('Se connecter', 'Sign in')}</a>
      <h1>{t("À propos d'Éclaircie", 'About Éclaircie')}</h1>
      <p className="intro">{t("Éclaircie prépare à la certification AWS Solutions Architect Professional (SAP-C03), par petites sessions, sur téléphone ou sur ordinateur. C'est gratuit.", 'Éclaircie prepares you for the AWS Solutions Architect Professional certification (SAP-C03), in short sessions, on your phone or computer. It is free.')}</p>
      <section>
        <h2>{t('Comment ça marche', 'How it works')}</h2>
        <ol className="tile list method">
          {METHOD.map(([name, what]) => <li key={name}><strong>{name}</strong><span className="soft">{what}</span></li>)}
        </ol>
      </section>
      <section>
        <h2>{t('Lire le ciel', 'Reading the sky')}</h2>
        <p className="soft">{t("Le ciel se dégage quand tu progresses. Il montre ce que tu maîtrises dans l'application, pas tes chances de réussir l'examen.", 'The sky clears as you progress. It shows what you have mastered in the app, not your chances of passing the exam.')}</p>
        <ul className="tile list">
          {STATES.map(({ from, name }, i) => (
            <li key={from} className="row-line"><strong className="reading"><WeatherIcon mastery={from} />{name}</strong><span>{t(`${from} à ${percent(i ? STATES[i - 1]!.from - 1 : 100)}`, `${from} to ${percent(i ? STATES[i - 1]!.from - 1 : 100)}`)}</span></li>
          ))}
        </ul>
      </section>
      <section>
        <h2>{t('Le contenu', 'The content')}</h2>
        <div className="tile">
          <p>{t("Plus de 500 questions originales, au format de l'examen, et une FAQ pour 31 sujets. Les questions restent en anglais, comme le jour J.", 'More than 500 original questions in the exam format, and an FAQ for 31 topics.')}</p>
          <p>{t("Le contenu est écrit avec l'aide d'une IA, à partir du guide de l'examen et de la documentation AWS. Il n'a pas encore été relu par une personne certifiée. En cas de doute, la documentation AWS fait foi.", 'The content is written with the help of AI, from the exam guide and the AWS documentation. It has not yet been reviewed by a certified person. If in doubt, trust the AWS documentation.')}</p>
          <p>{t('Tu repères une erreur ? Signale-la sous la correction de la question.', 'Spotted a mistake? Report it below the explanation of the question.')}</p>
        </div>
      </section>
      <section>
        <h2>{t('Tes données', 'Your data')}</h2>
        <div className="tile">
          <p>{t("L'app garde ton adresse Google, ta date d'examen, tes réponses, tes cartes et tes signalements, pour suivre ta progression. Tu peux supprimer ton compte et toutes ces données depuis ton profil.", 'The app keeps your Google address, your exam date, your answers, your cards and your reports, to track your progress. You can delete your account and all of this data from your profile.')}</p>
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
      <p className="hint">{t("Éclaircie est un projet indépendant, sans lien avec Amazon Web Services. AWS est une marque d'Amazon.", 'Éclaircie is an independent project, not affiliated with Amazon Web Services. AWS is a trademark of Amazon.')}</p>
    </main>
  )
}
