# Relecture du 2026-12-27

19 textes relus, 1 lots sur 1.

## Problèmes avec preuve retrouvée (3)

### faq/iam/objects/Amazon WorkSpaces

- **Constat** (outdated) : Champ more : WorkSpaces Pools est présenté comme un choix normal, alors qu'il est fermé aux nouveaux clients depuis le 31 juillet 2026 et s'arrête le 31 décembre 2027. AWS oriente vers WorkSpaces Applications.
- **Correction proposée** : more | WorkSpaces Pools donne un bureau neuf à chaque session. | WorkSpaces Pools, un bureau neuf à chaque session, est fermé aux nouveaux clients et s'arrête fin 2027 : prends WorkSpaces Applications. | WorkSpaces Pools gives a fresh desktop for each session. | WorkSpaces Pools, a fresh desktop for each session, is closed to new customers and ends in late 2027: use WorkSpaces Applications.
- **Preuve** : « After careful consideration, we decided to end support for Amazon WorkSpaces Pools, effective December 31, 2027. Amazon WorkSpaces Pools will no longer accept new customers beginning July 31, 2026. » https://docs.aws.amazon.com/workspaces/latest/adminguide/wsp-pools-end-of-support.html
- **Preuve** : « Using WorkSpaces Applications allows you to continue delivering non-persistent cloud desktops to your users. » https://docs.aws.amazon.com/workspaces/latest/adminguide/wsp-pools-end-of-support.html
- **Preuve** : « Because data is never stored on the end-user’s device, sensitive information is protected. » https://aws.amazon.com/workspaces/
- **Preuve** : « Amazon WorkSpaces enables you to provision virtual, cloud-based desktops known as WorkSpaces for your users. » https://docs.aws.amazon.com/workspaces/latest/adminguide/amazon-workspaces.html
- **Preuve** : « These desktops can run Microsoft Windows, Ubuntu Linux, Rocky Linux, or Red Hat Enterprise Linux. » https://docs.aws.amazon.com/workspaces/latest/adminguide/amazon-workspaces.html
- **Preuve** : « WorkSpaces Personal - Choose WorkSpaces Personal if you need persistent virtual desktops that are tailored for users who need a highly-personalized desktop provisioned for their exclusive use. » https://docs.aws.amazon.com/workspaces/latest/adminguide/amazon-workspaces.html
- **Preuve** : « WorkSpaces Pool - Choose WorkSpaces Pool for non-persistent virtual desktops that are tailored for users who need access to highly-curated desktop environments hosted on ephemeral infrastructure. » https://docs.aws.amazon.com/workspaces/latest/adminguide/amazon-workspaces.html
- **À contrôler aussi** (WorkSpaces Pools) : rien
- **Remarque** : WorkSpaces Personal n'est pas fermé ; seuls le protocole PCoIP, Pools et Thin Client figurent dans la liste officielle des arrêts.

### faq/iam/objects/WorkSpaces Applications

- **Constat** (misleading) : Champ more : « l'utilisateur ne voit que l'application » est faux comme règle. Le service peut aussi afficher un bureau complet non persistant, et c'est le remplaçant officiel de WorkSpaces Pools.
- **Correction proposée** : more | WorkSpaces donne un bureau entier ; ici, l'utilisateur ne voit que l'application. | WorkSpaces garde un bureau entier pour chacun ; ici, tu diffuses l'application seule, ou un bureau neuf à chaque session. | WorkSpaces gives a whole desktop; here, the user sees only the application. | WorkSpaces keeps a whole desktop for each person; here, you stream the application alone, or a fresh desktop for each session.
- **Preuve** : « When APP is specified, only the windows of applications opened by users display. When DESKTOP is specified, the standard desktop that is provided by the operating system displays. » https://docs.aws.amazon.com/appstream2/latest/APIReference/API_CreateFleet.html
- **Preuve** : « Amazon WorkSpaces applications (formerly AppStream 2.0) offers a fully managed solution » https://aws.amazon.com/workspaces/applications/
- **Preuve** : « WorkSpaces applications also delivers non-persistent virtual desktops, providing users with a fresh, secure environment at every sign-in » https://aws.amazon.com/workspaces/applications/
- **Preuve** : « Amazon WorkSpaces Applications is a fully managed application streaming service that provides users with instant access to their desktop applications from anywhere. » https://docs.aws.amazon.com/appstream2/latest/developerguide/what-is-appstream.html
- **Preuve** : « With WorkSpaces Applications, you can easily add your existing desktop applications to AWS and enable your users to instantly stream them. » https://docs.aws.amazon.com/appstream2/latest/developerguide/what-is-appstream.html
- **Preuve** : « Windows users can use either the WorkSpaces Applications client or an HTML5-capable web browser for application streaming. » https://docs.aws.amazon.com/appstream2/latest/developerguide/what-is-appstream.html
- **À contrôler aussi** (WorkSpaces Applications + ne voit que l'application) : rien

### faq/messagerie/objects/Amazon SES

- **Constat** (misleading) : Champ more : dans la sandbox, l'envoi n'est pas limité aux « adresses vérifiées » ; AWS permet aussi les domaines vérifiés (et le simulateur).
- **Correction proposée** : more | et seulement vers des adresses vérifiées, tant que | et seulement vers des adresses ou des domaines vérifiés, tant que | and only to verified addresses, until | and only to verified addresses or domains, until
- **Preuve** : « You can only send mail to verified email addresses and domains, or to the Amazon SES mailbox simulator. » https://docs.aws.amazon.com/ses/latest/dg/request-production-access.html
- **Preuve** : « The email delivery feature is intended to provide internal system alerts, not marketing messages. » https://docs.aws.amazon.com/sns/latest/dg/sns-email-notifications.html
- **Preuve** : « Amazon Simple Email Service (SES) is an email platform that provides an easy, cost-effective way for you to send and receive email using your own email addresses and domains. » https://docs.aws.amazon.com/ses/latest/dg/Welcome.html
- **Preuve** : « For example, you can send marketing emails such as special offers, transactional emails such as order confirmations, and other types of correspondence such as newsletters. » https://docs.aws.amazon.com/ses/latest/dg/Welcome.html
- **Preuve** : « We place all new accounts in the Amazon SES sandbox. » https://docs.aws.amazon.com/ses/latest/dg/request-production-access.html
- **Preuve** : « You can send a maximum of 200 messages per 24-hour period. » https://docs.aws.amazon.com/ses/latest/dg/request-production-access.html
- **À contrôler aussi** (SES + sandbox + adresses vérifiées) : rien
- **Remarque** : La sandbox vaut par région. Les 200 messages par 24 heures sont confirmés.

## À vérifier (0)


## Remarques sur des textes validés (12)

- faq/cicd/objects/AWS Device Farm : Device Farm sait aussi tester un site sur des navigateurs de bureau avec Selenium (https://docs.aws.amazon.com/devicefarm/latest/testgrid/what-is-testgrid.html) : « sans téléphone, CodeBuild suffit » vaut pour un test simple, pas pour comparer plusieurs navigateurs. Aucune annonce de fermeture.
- faq/conteneurs/objects/AWS App Runner : Les clients existants peuvent continuer à l'utiliser et à créer des services : l'imparfait « s'occupait » peut laisser croire à un arrêt. Le conseil Elastic Beanstalk vient de l'auteur, pas du guide de migration.
- faq/sagemaker/items/SageMaker ou un service prêt à l'emploi ? : Bedrock Agents Classic est fermé aux nouveaux clients ; pour un agent, AWS oriente vers Bedrock AgentCore (https://docs.aws.amazon.com/bedrock/latest/userguide/agents.html). « Bedrock » reste juste.
- faq/sagemaker/objects/Lex : Aucune annonce de fermeture pour Lex V2.
- faq/sagemaker/objects/Personalize : Aucune annonce de fermeture.
- faq/sagemaker/objects/Polly : Aucune annonce de fermeture.
- faq/sagemaker/objects/Rekognition : Annonce absente de la fiche, sans la contredire : l'analyse de vidéo en streaming et l'analyse d'images en lot sont fermées aux nouveaux clients depuis le 30 avril 2026 (https://docs.aws.amazon.com/rekognition/latest/dg/rekognition-availability-changes.html). Images à l'unité et vidéo enregistrée restent ouvertes.
- faq/sagemaker/objects/Textract : Aucune annonce de fermeture.
- faq/sagemaker/objects/Transcribe : Aucune annonce de fermeture.
- faq/sagemaker/objects/Translate : Aucune annonce de fermeture.
- faq/stockage/items/Peut-on encore commander un Snowball ? : Voir la réserve de la fiche Snowball Edge : deux pages AWS se contredisent sur les clients existants, pas sur les nouveaux.
- faq/stockage/objects/Snowball Edge : Deux pages officielles se contredisent sur les clients existants : https://docs.aws.amazon.com/general/latest/gr/full_shutdown_services.html range Snowball Edge en arrêt complet (12 novembre 2025), https://docs.aws.amazon.com/snowball/latest/developer-guide/snowball-edge-availability-change.html dit que les clients actuels ne sont pas touchés. La fiche ne parle que des nouveaux clients : elle reste juste.
