# Relecture du 2026-12-26

58 textes relus, 3 lots sur 3.

## Problèmes avec preuve retrouvée (10)

### faq/systems-manager/items/Comment fonctionne Patch Manager ?

- **Constat** (misleading) : a : le patch group ne dit pas quelles machines corriger, il dit quelle baseline s'applique à une machine. Les machines sont désignées par les cibles de la tâche, et une machine sans patch group reçoit la baseline par défaut.
- **Correction proposée** : Une baseline dit quels correctifs, un patch group relie des machines à une baseline, une fenêtre de maintenance dit quand et sur quelles cibles. (EN : A baseline says which patches, a patch group links machines to a baseline, a maintenance window says when and on which targets.)
- **Preuve** : « You can use a patch group to associate managed nodes with a specific patch baseline in Patch Manager. » https://docs.aws.amazon.com/systems-manager/latest/userguide/patch-manager-patch-groups.html
- **Preuve** : « If a node isn't configured for a patch group, Patch Manager automatically notifies SSM Agent to use the currently configured default patch baseline. » https://docs.aws.amazon.com/systems-manager/latest/userguide/patch-manager-patch-groups.html
- **Preuve** : « you can target managed nodes using their ID or tags » https://docs.aws.amazon.com/systems-manager/latest/userguide/patch-manager-patch-groups.html
- **Preuve** : « Patch groups are not used in patching operations that are based on patch policies. » https://docs.aws.amazon.com/systems-manager/latest/userguide/patch-manager-patch-groups.html
- **À contrôler aussi** (patch group + quelles machines) : rien
- **Remarque** : Les patch policies de Quick Setup se passent de patch groups, et la console ne les propose plus aux couples compte-Région qui ne les utilisaient pas avant le 22 décembre 2022.

### faq/systems-manager/numbers/Le débit par défaut de Parameter Store ; 10 000 en débit élevé, payant.

- **Constat** (misleading) : what : 40 et 10 000 sont donnés comme le débit de tout Parameter Store. Les 40 sont partagés par les trois actions de lecture, et 10 000 ne vaut que pour GetParameter : GetParameters plafonne à 1 000, GetParametersByPath à 500, PutParameter à 3 puis 50.
- **Correction proposée** : Le débit de lecture par défaut de Parameter Store ; 10 000 pour GetParameter en débit élevé, payant. (EN : The default read throughput of Parameter Store; 10,000 for GetParameter with higher throughput, paid.)
- **Preuve** : « 40 TPS shared across all three API actions combined » https://docs.aws.amazon.com/systems-manager/latest/userguide/parameter-store-throughput.html
- **Preuve** : « This default maximum of 40 TPS is shared by all three API actions. » https://docs.aws.amazon.com/general/latest/gr/ssm.html
- **Preuve** : « Increasing the TPS quota incurs a charge on your AWS account. » https://docs.aws.amazon.com/general/latest/gr/ssm.html
- **À contrôler aussi** (Parameter Store + 10 000) : faq/systems-manager/objects/Parameter Store parameter
- **Remarque** : Valeurs lues dans le tableau de parameter-store-throughput.html (« GetParameter: 10,000 TPS », « GetParameters: 1,000 TPS », « GetParametersByPath: 500 TPS »), relevé en novembre 2026.

### faq/systems-manager/objects/Automation runbook

- **Constat** (misleading) : Champ more : « Il tourne avec son propre rôle » n'est vrai que si un rôle de service (assume role) est indiqué. Sans lui, Automation utilise les droits de l'utilisateur qui lance le runbook.
- **Correction proposée** : Écrire « Avec un rôle de service (assume role), l'opérateur n'a pas besoin de droits larges ; sans lui, le runbook tourne avec les droits de l'opérateur ».
- **Preuve** : « If you don't specify an assume role, Automation uses the context of the user who invoked the automation. » https://docs.aws.amazon.com/systems-manager/latest/userguide/automation-setup.html
- **Preuve** : « you can create a service role with elevated permissions and allow the user to run the automation » https://docs.aws.amazon.com/systems-manager/latest/userguide/automation-setup.html
- **À contrôler aussi** (runbook + propre rôle) : rien
- **Remarque** : Une alarme CloudWatch ne lance un runbook qu'indirectement, par EventBridge. L'étape aws:approve n'est pas prise en charge dans les automatisations multi-comptes et multi-Régions : la fiche cite les deux sans le dire.

### faq/systems-manager/objects/Change Calendar

- **Constat** (misleading) : Champ more : « pour cela, il faut une SCP » est une fausse exclusivité. Une politique IAM avec une condition de date (aws:CurrentTime) limite aussi les actions faites dans la console, même sans Organizations.
- **Correction proposée** : Écrire « pour cela, il faut une SCP ou une politique IAM ».
- **Preuve** : « This example shows how you might create an identity-based policy that allows access to actions based on date and time. » https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_examples_aws-dates.html
- **Preuve** : « SCPs are available only in an organization that has all features enabled. » https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps.html
- **Preuve** : « Supported providers include Google Calendar, Microsoft Outlook, and iCloud Calendar. » https://docs.aws.amazon.com/systems-manager/latest/userguide/systems-manager-change-calendar.html
- **Preuve** : « You can share a calendar in Change Calendar with other AWS accounts » https://docs.aws.amazon.com/systems-manager/latest/userguide/change-calendar-share.html
- **À contrôler aussi** (Change Calendar + SCP) : e5-45

### faq/systems-manager/objects/Explorer

- **Constat** (outdated) : Champs what et more : le tableau de bord Explorer quitte la console Systems Manager le 31 décembre 2026. Les données restent visibles dans la console de chaque service ou outil, et par l'API GetOpsSummary.
- **Correction proposée** : Ajouter « Le tableau de bord disparaît de la console le 31 décembre 2026 ; les données restent accessibles par GetOpsSummary et dans les outils d'origine », ou retirer la fiche.
- **Preuve** : « Starting December 31, 2026, the Explorer dashboard is no longer part of the Systems Manager console. » https://docs.aws.amazon.com/systems-manager/latest/userguide/changes-to-explorer.html
- **Preuve** : « Your resource data syncs continue to aggregate OpsData across your AWS accounts and AWS Regions » https://docs.aws.amazon.com/systems-manager/latest/userguide/changes-to-explorer.html
- **À contrôler aussi** (Explorer + tableau de bord) : rien
- **Remarque** : Le reste décrit bien l'outil avant cette date. L'examen peut encore le citer.

### faq/systems-manager/objects/Hybrid activation

- **Constat** (outdated) : Champ more : « Session Manager vers eux demande le niveau Advanced, payant » est périmé. Ce niveau a été supprimé le 30 juin 2026 ; Session Manager et Run Command se paient maintenant à l'usage sur les machines hybrides.
- **Correction proposée** : Remplacer par « Session Manager et Run Command vers eux sont payés à l'usage ; l'inscription est gratuite et sans limite de nombre ».
- **Preuve** : « On June 30, 2026 we removed the Advanced Instances Tier » https://aws.amazon.com/systems-manager/pricing/
- **Preuve** : « you no longer need to enable a paid tier to use Session Manager on non-EC2 machines » https://docs.aws.amazon.com/systems-manager/latest/userguide/systems-manager-release-history.html
- **Preuve** : « you receive an activation code and ID in the command response » https://docs.aws.amazon.com/systems-manager/latest/userguide/activations.html
- **À contrôler aussi** (Session Manager + Advanced) : rien
- **Remarque** : La page console Hybrid Activations disparaît aussi le 31 décembre 2026, au profit de la console unifiée ; les activations restent.

### faq/systems-manager/objects/Managed node

- **Constat** (misleading) : Champ more : « son nom commence par mi- » est faux, c'est l'identifiant du nœud qui porte ce préfixe. De plus, Default Host Management Configuration ne couvre que la Région où on l'active, pas « toutes les instances d'un compte ».
- **Correction proposée** : Écrire « son identifiant commence par mi- » (EN « its ID starts with ») et « à toutes les instances d'un compte dans une Région ».
- **Preuve** : « they're assigned a managed node ID and listed in the Systems Manager console with an ID that is prefixed with "mi-" » https://docs.aws.amazon.com/systems-manager/latest/userguide/hybrid-activation-managed-nodes.html
- **Preuve** : « has permissions to manage all instances in the AWS account and AWS Region where it's activated » https://docs.aws.amazon.com/systems-manager/latest/userguide/fleet-manager-default-host-management-configuration.html
- **À contrôler aussi** (mi- + nom) : rien

### faq/systems-manager/objects/Patch baseline

- **Constat** (misleading) : Champ more : « Il y en a une par système d'exploitation » ne vaut que pour les baselines prédéfinies et la baseline par défaut. On peut en créer plusieurs pour un même système, par exemple une par environnement ; la question d2-24 et la fiche Patch group ont raison.
- **Correction proposée** : Écrire « Chacune vise un seul système d'exploitation ; tu peux en créer plusieurs, par exemple une par environnement ».
- **Preuve** : « Patch Manager provides one predefined patch baseline for each supported operating system. » https://docs.aws.amazon.com/systems-manager/latest/userguide/patch-manager-predefined-and-custom-patch-baselines.html
- **Preuve** : « you can create patch groups for different environments (such as Development, Test, and Production) and register each patch group to an appropriate patch baseline » https://docs.aws.amazon.com/systems-manager/latest/userguide/patch-manager-patch-groups.html
- **À contrôler aussi** (baseline + par système d'exploitation) : rien

### faq/systems-manager/objects/Patch policy

- **Constat** (misleading) : Champ more : « Avant, il fallait une maintenance window dans chaque compte » est une fausse exclusivité. AWS cite aussi l'association State Manager et « Patch now », et la limite porte sur chaque couple compte-Région.
- **Correction proposée** : Écrire « Avant, il fallait répéter le réglage (maintenance window ou association State Manager) dans chaque compte et chaque Région ».
- **Preuve** : « Using a maintenance window, a State Manager association, or the Patch now feature in Patch Manager, you're limited to targeting managed nodes in a single AWS account-AWS Region pair. » https://docs.aws.amazon.com/systems-manager/latest/userguide/patch-manager-policies.html
- **Preuve** : « When new AWS accounts are added to the AWS Organization and to a targeted Organization Unit (OU), Quick Setup will automatically deploy the configuration into the account and Regions specified. » https://aws.amazon.com/blogs/mt/deploy-aws-systems-manager-quick-setup-programmatically-across-your-aws-organization/
- **À contrôler aussi** (maintenance window + chaque compte) : rien
- **Remarque** : Constat mineur : le reste de la fiche est exact.

### faq/systems-manager/objects/Resource data sync

- **Constat** (wrong) : Champ more : « Une seule synchronisation envoie l'inventaire […] de toute l'organisation » est faux. AWS impose de créer la synchronisation d'inventaire dans chaque compte et chaque Région ; seul le bucket est commun.
- **Correction proposée** : Écrire « Une synchronisation créée dans chaque compte et chaque Région envoie l'inventaire, et l'état des correctifs, vers un même bucket central » ; corriger aussi « A single sync ».
- **Preuve** : « you must create the organization-based resource data sync for each AWS Region and AWS account defined in AWS Organizations » https://docs.aws.amazon.com/systems-manager/latest/userguide/inventory-create-resource-data-sync.html
- **Preuve** : « To synchronize inventory data from multiple AWS Regions, you must create a resource data sync in each Region. » https://docs.aws.amazon.com/systems-manager/latest/userguide/inventory-create-resource-data-sync.html
- **À contrôler aussi** (seule synchronisation + inventaire) : rien

## À vérifier (0)


## Remarques sur des textes validés (20)

- faq/systems-manager/architectures/Accès serveur sans bastion : Les sessions par redirection de port ou SSH ne sont pas journalisées.
- faq/systems-manager/architectures/Correctifs planifiés : Pour une organisation entière, AWS recommande aujourd'hui les patch policies.
- faq/systems-manager/items/Comment gérer des instances sans accès internet ? : Vrai pour les instances. Le security group de l'endpoint, lui, doit accepter le port 443 en entrée depuis le sous-réseau des instances ; c'est un piège d'examen possible.
- faq/systems-manager/items/Parameter Store : standard ou avancé ? : La gratuité du niveau standard vient du tableau de la page (« No additional charge ») ; le débit élevé reste facturé, même pour un paramètre standard.
- faq/systems-manager/items/Parameter Store garde-t-il l'historique ? : L'historique est limité à 100 versions.
- faq/systems-manager/items/Peut-on demander une approbation ? : La pause n'est pas illimitée : 7 jours par défaut, 30 au plus.
- faq/systems-manager/items/Peut-on gérer des serveurs hors AWS ? : Exact, mais ce n'est plus la seule voie : pour des VM Azure, un Cloud Connector installe l'agent et enregistre les machines (systems-manager-hybrid-multicloud.html). La fiche n'affirme pas d'exclusivité.
- faq/systems-manager/items/Session Manager ou EC2 Instance Connect ? : L'historique des sessions est toujours enregistré, mais le contenu des commandes ne part vers S3 ou CloudWatch Logs que si on le configure, et jamais pour une session SSH ou une redirection de port.
- faq/systems-manager/objects/Compliance : L'intégration documentée vers Security Hub (nom actuel : Security Hub CSPM) porte sur les correctifs ; la page ne la cite pas pour les associations. La resource data sync est à créer dans chaque compte et chaque Région.
- faq/systems-manager/objects/Inventory : « Java 8 » n'est qu'un exemple de logiciel.
- faq/systems-manager/objects/OpsCenter OpsItem : Le lien vers ServiceNow ou Jira reste possible par API, mais le connecteur tout prêt (AWS Service Management Connector) est fermé aux nouveaux clients depuis le 31 mars 2026 et s'arrête le 31 mars 2027. Mieux vaut écrire « par API ».
- faq/systems-manager/objects/Parameter hierarchy : GetParametersByPath pagine ses résultats (NextToken) : « un appel » vaut pour un petit groupe. Et un droit sur /a avec Recursive rend aussi /a/b, même si /a/b est refusé.
- faq/systems-manager/objects/Parameter Store parameter : Le quota de 10 000 vaut par compte et par Région. Le débit supérieur est payant même en Standard.
- faq/systems-manager/objects/Patch group : À savoir : la console ne propose plus les patch groups aux couples compte-Région qui ne les utilisaient pas avant le 22 décembre 2022.
- faq/systems-manager/objects/Rate control : Les exécutions déjà en cours se terminent quand le seuil d'erreurs est atteint. « Dix serveurs, pas mille » est un exemple. Pour les maintenance windows, la limite se règle par MaxConcurrency et MaxErrors.
- faq/systems-manager/objects/Run Command : CloudWatch Logs reçoit aussi la sortie. La preuve de la troncature vient de l'API, pas de la console.
- faq/systems-manager/objects/SecureString : Avec la clé par défaut aws/ssm, tous les principaux IAM du compte ont déjà Decrypt : le second droit ne filtre vraiment qu'avec une customer managed key.
- faq/systems-manager/objects/Session Manager : Les sessions par redirection de port ou par SSH ne sont pas journalisées (« Logging isn't available for Session Manager sessions that connect through port forwarding or SSH ») : à préciser utilement. « Presque toujours la bonne réponse » est un conseil, non vérifiable.
- faq/systems-manager/objects/SSM document : « Des centaines » : AWS écrit seulement « more than 100 », la preuve est faible.
- faq/systems-manager/objects/State Manager association : L'application immédiate aux nouvelles machines vaut pour les documents Command et Policy ; avec un runbook Automation, elle est soumise à des conditions.
