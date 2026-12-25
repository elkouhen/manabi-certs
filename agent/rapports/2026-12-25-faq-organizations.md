# Relecture du 2026-12-25

65 textes relus, 3 lots sur 3.

## Problèmes avec preuve retrouvée (12)

### faq/organizations/items/Organizations ou Control Tower ?

- **Constat** (misleading) : Champ a : la création de comptes est présentée comme un ajout de Control Tower, alors qu'Organizations crée déjà des comptes membres (CreateAccount). Control Tower ajoute la création standardisée avec Account Factory.
- **Correction proposée** : Remplacer « création de comptes » par « création de comptes préconfigurés (Account Factory) », et « account creation » par « preconfigured account creation (Account Factory) ».
- **Preuve** : « Using Organizations, you can create accounts and allocate resources, group accounts to organize your workflows » https://docs.aws.amazon.com/organizations/latest/userguide/orgs_introduction.html
- **Preuve** : « including central governance and management of accounts, account creation from AWS Organizations APIs » https://docs.aws.amazon.com/controltower/latest/userguide/what-is-control-tower.html
- **À contrôler aussi** (Control Tower + ajoute + création de comptes) : rien

### faq/organizations/items/Une SCP donne-t-elle des droits ?

- **Constat** (misleading) : Champ a : « Il faut toujours une politique IAM pour autoriser » est trop absolu. Une politique de ressource, par exemple une politique de compartiment S3, peut aussi accorder le droit, même seule dans un même compte.
- **Correction proposée** : Remplacer par : « Il faut encore une politique IAM ou une politique de ressource pour autoriser. » Même correction en anglais.
- **Preuve** : « To grant permissions, the administrator must attach policies to control access, such as identity-based policies that are attached to IAM users and IAM roles, and resource-based policies that are attached to the resources in your accounts. » https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps.html
- **Preuve** : « If either the identity-based policy or the resource-based policy within the same account allows the request and the other doesn't, the request is still allowed. » https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic_policy-eval-basics.html
- **À contrôler aussi** (SCP + toujours + politique IAM) : faq/organizations/objects/Service control policy (SCP)

### faq/organizations/objects/Audit account

- **Constat** (misleading) : `more` ne cite que des rôles de lecture et conclut que l'enquêteur « ne peut pas modifier les preuves ». AWS donne aussi à ce compte des rôles administrateur sur tous les comptes, et depuis la version 4.0 les journaux Config sont stockés ici même.
- **Correction proposée** : « Elle a des rôles de lecture et d'administration vers les autres comptes… Il est séparé du compte des journaux CloudTrail, pour séparer l'enquête et la garde des preuves. » Même correction en anglais.
- **Preuve** : « The Config aggregator account should be restricted to security and compliance teams with auditor (read-only) and administrator (full-access) cross-account roles to all accounts in the landing zone. » https://docs.aws.amazon.com/controltower/latest/userguide/special-accounts.html
- **Preuve** : « AWS Config stores its log files in a dedicated bucket in the Config aggregator account. » https://docs.aws.amazon.com/controltower/latest/userguide/special-accounts.html
- **Preuve** : « The Config aggregator account also receives notifications through the Amazon Simple Notification Service (Amazon SNS) service. » https://docs.aws.amazon.com/controltower/latest/userguide/special-accounts.html
- **À contrôler aussi** (audit + rôles de lecture + preuves) : rien

### faq/organizations/objects/Declarative policy

- **Constat** (outdated) : Champs `name`, `what` et `more` : la fiche réduit la politique déclarative à EC2, VPC et EBS. AWS appelle maintenant ce type « EC2 policy » ; « declarative policies » est la famille qui réunit aussi les politiques de sauvegarde, d'étiquettes, d'opt-out IA et Bedrock.
- **Correction proposée** : Renommer la fiche « EC2 policy (declarative) », ou ajouter : « Celle d'EC2 s'appelle EC2 policy ; les politiques d'étiquettes, de sauvegarde ou Bedrock sont aussi déclaratives. »
- **Preuve** : « EC2 policies allow you to centrally declare and enforce desired configurations for Amazon EC2, Amazon VPC, and Amazon EBS at scale across an organization. » https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_ec2.html
- **Preuve** : « How those policies affect the OUs and accounts that inherit them depends on the type of declarative policy you apply in AWS Organizations. » https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_declarative.html
- **Preuve** : « For more information on what's required to use tag policies, see Prerequisites and permissions for declarative policies for AWS Organizations. » https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_tag-policies.html
- **À contrôler aussi** (declarative + EC2) : d2-55 ; e2-09

### faq/organizations/objects/Detective control

- **Constat** (outdated) : `more` conseille d'ajouter une remédiation Config au contrôle. Depuis juin 2025, Control Tower déploie ces contrôles en règles Config liées au service, qui n'acceptent plus de remédiation.
- **Correction proposée** : Remplacer la phrase par : « Pour corriger seul, crée ta propre règle Config avec remédiation : la règle posée par Control Tower n'en accepte pas. » Même correction en anglais.
- **Preuve** : « The AWS Config APIs do not support adding remediation configurations for service-linked AWS Config rules. » https://docs.aws.amazon.com/controltower/latest/controlreference/config-controls.html
- **Preuve** : « External remediation configurations added to these Config rules are treated as drift. » https://docs.aws.amazon.com/controltower/latest/controlreference/config-controls.html
- **Preuve** : « Detective controls are implemented using AWS Config rules. » https://docs.aws.amazon.com/controltower/latest/controlreference/detective-controls.html
- **À contrôler aussi** (remédiation + Config + détection) : rien

### faq/organizations/objects/Landing zone

- **Constat** (wrong) : Champ `more` : « Control Tower l'installe et le met à jour » est faux pour la mise à jour. AWS en laisse la responsabilité aux administrateurs, qui la lancent quand la console la signale.
- **Correction proposée** : Écrire : « Control Tower l'installe ; tu lances les mises à jour quand la console les propose. »
- **Preuve** : « It is the responsibility of the members of your central cloud administrators' team to keep your landing zone updated. » https://docs.aws.amazon.com/controltower/latest/userguide/configuration-updates.html
- **Preuve** : « A landing zone is a well-architected, multi-account environment that's based on security and compliance best practices. » https://docs.aws.amazon.com/controltower/latest/userguide/what-is-control-tower.html
- **Preuve** : « to build a landing zone in less than an hour » https://docs.aws.amazon.com/controltower/latest/userguide/what-is-control-tower.html
- **Preuve** : « AWS Control Tower creates or enrolls accounts for any enabled service integrations (such as AWS Config, AWS CloudTrail, or AWS Backup) » https://docs.aws.amazon.com/controltower/latest/userguide/how-control-tower-works.html
- **Preuve** : « Creates a cloud-native directory in IAM Identity Center, with preconfigured groups and single sign-on access » https://docs.aws.amazon.com/controltower/latest/userguide/how-control-tower-works.html
- **Preuve** : « occurs when OUs, SCPs, and member accounts are changed or updated » https://docs.aws.amazon.com/controltower/latest/userguide/governance-drift.html
- **À contrôler aussi** (Control Tower + met à jour) : rien
- **Remarque** : Depuis la version 4.0 (novembre 2025), les intégrations comme CloudTrail, Config ou Backup et l'OU Security sont facultatives : la liste de la fiche décrit une installation complète.

### faq/organizations/objects/Log archive account

- **Constat** (outdated) : `more` dit que ce compte garde les journaux CloudTrail et Config. Depuis la version 4.0, que la fiche cite elle-même, son bucket ne garde que CloudTrail ; les journaux Config vont dans le compte Config aggregator.
- **Correction proposée** : « Il garde dans S3 les journaux CloudTrail de tous les comptes. Avant la version 4.0, il gardait aussi ceux de Config, désormais dans le compte d'audit. » Même correction en anglais.
- **Preuve** : « In landing zone version 4.0 and later, this bucket stores only AWS CloudTrail log files. » https://docs.aws.amazon.com/controltower/latest/userguide/special-accounts.html
- **Preuve** : « AWS Config stores its log files in a dedicated bucket in the Config aggregator account. » https://docs.aws.amazon.com/controltower/latest/userguide/special-accounts.html
- **Preuve** : « This account contains a central Amazon S3 bucket that stores log files for all other accounts in your landing zone. » https://docs.aws.amazon.com/controltower/latest/userguide/special-accounts.html
- **À contrôler aussi** (journaux + Config + Log archive) : faq/organizations/items/Quels comptes crée Control Tower ?

### faq/organizations/objects/Preventive control

- **Constat** (outdated) : `what` limite le contrôle préventif à « une SCP ou une RCP ». Depuis décembre 2024, Control Tower l'implémente aussi avec des politiques déclaratives.
- **Correction proposée** : `what` : « Bloque une action interdite, avec une SCP, une RCP ou une politique déclarative. » Même ajout en anglais (« or a declarative policy »).
- **Preuve** : « The preventive controls are implemented using Service Control Policies (SCPs), Resource Control Policies (RCPs), and declarative policies, which are part of AWS Organizations. » https://docs.aws.amazon.com/controltower/latest/controlreference/control-behavior.html
- **Preuve** : « The status of a preventive control is either enforced or not enabled. » https://docs.aws.amazon.com/controltower/latest/controlreference/preventive-controls.html
- **Preuve** : « This control prevents configuration changes to CloudTrail in your landing zone. » https://docs.aws.amazon.com/controltower/latest/controlreference/mandatory-controls.html
- **À contrôler aussi** (SCP + RCP + préventif) : faq/organizations/items/Control préventif, détectif ou proactif ?

### faq/organizations/objects/Resource control policy (RCP)

- **Constat** (misleading) : Champ `more` : « la RCP limite tes ressources, quel que soit l'appelant » et « aucun bucket de l'organisation » sont trop absolus. AWS exclut les appels des service-linked roles et toutes les ressources du compte de gestion.
- **Correction proposée** : Écrire « les ressources des comptes membres, même face à un appelant extérieur » et « aucun bucket des comptes membres », puis ajouter : « Elle épargne le compte de gestion et les service-linked roles. »
- **Preuve** : « The exception is when principals are service-linked roles because RCPs do not apply to calls made by service-linked roles. » https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_rcps.html
- **Preuve** : « RCPs don't affect resources in the management account. » https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_rcps.html
- **À contrôler aussi** (RCP + quel que soit) : faq/organizations/objects/Preventive control

### faq/organizations/objects/Service Catalog product

- **Constat** (misleading) : `more` présente CloudFormation et Terraform, puis applique à tout produit les contraintes de valeurs et de StackSets. AWS exclut les contraintes de modèle pour Terraform, et les contraintes StackSets pour Terraform Open Source.
- **Correction proposée** : Ajouter après la liste : « Les contraintes de valeurs et de StackSets sont pour CloudFormation, pas pour Terraform. » Même ajout en anglais.
- **Preuve** : « AWS Service Catalog does not support template constraints for Terraform Open Source or Terraform Cloud products. » https://docs.aws.amazon.com/servicecatalog/latest/adminguide/catalogs_constraints_template-constraints.html
- **Preuve** : « AWS Service Catalog does not support stack set constraints for Terraform Open Source products. » https://docs.aws.amazon.com/servicecatalog/latest/adminguide/constraints-stackset.html
- **Preuve** : « AWS Service Catalog supports CloudFormation, Terraform Cloud, and External (supports Terraform Community Edition) product types. » https://docs.aws.amazon.com/servicecatalog/latest/adminguide/productmgmt-cloudresource.html
- **À contrôler aussi** (Service Catalog + contraintes + Terraform) : rien

### faq/organizations/objects/Service Quotas request template

- **Constat** (misleading) : `more` affirme que les quotas sont propres à chaque Région. C'est faux pour les quotas globaux, comme le nombre de rôles IAM, qui valent pour tout le compte.
- **Correction proposée** : « Les quotas sont propres à chaque compte, et le plus souvent à chaque Région (pas ceux d'IAM, globaux) ». Même correction en anglais.
- **Preuve** : « The number of AWS Identity and Access Management (IAM) roles per account is an example of an account-based quota. » https://docs.aws.amazon.com/servicequotas/latest/userguide/intro.html
- **Preuve** : « Global quotas are available in all AWS Regions. » https://docs.aws.amazon.com/servicequotas/latest/userguide/intro.html
- **Preuve** : « You add up to 10 quotas to your request template. » https://docs.aws.amazon.com/servicequotas/latest/userguide/organization-templates.html
- **Preuve** : « Updating a request template doesn't update quota values for existing accounts. » https://docs.aws.amazon.com/servicequotas/latest/userguide/organization-templates.html
- **À contrôler aussi** (quotas + chaque Région) : rien

### faq/organizations/objects/Tag policy

- **Constat** (outdated) : Champ `more` : « elle n'oblige pas à mettre une étiquette » n'est plus vrai sans réserve. Avec « Required tag key », une tag policy peut bloquer un déploiement CloudFormation, Terraform ou Pulumi sans étiquette ; la question d3-14 mentionne d'ailleurs cette exception.
- **Correction proposée** : Écrire : « Piège : elle n'oblige pas à mettre une étiquette, sauf dans l'infrastructure as code avec Required tag key. Pour tout appel, utilise une SCP avec aws:RequestTag. »
- **Preuve** : « When a deployment is missing required tags, you can configure your IaC settings to either warn your development teams or prevent the deployment entirely. » https://docs.aws.amazon.com/organizations/latest/userguide/enforce-required-tag-keys-iac.html
- **Preuve** : « Use reporting mode in "Required tag keys" to enforce required tag keys for resources created by IaC tools such as CloudFormation, Terraform, and Pulumi. » https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_tag-policies-enforcement.html
- **À contrôler aussi** (tag policy + n'oblige pas) : rien

## À vérifier (0)


## Remarques sur des textes validés (29)

- faq/organizations/architectures/Journaux centralisés : Exception : un compte membre désigné administrateur délégué CloudTrail peut modifier ou supprimer le trail. La phrase de la fiche reprend celle d'AWS.
- faq/organizations/architectures/Nouveaux comptes prêts à l'emploi : Depuis la version 4.0, les intégrations (CloudTrail, Config, IAM Identity Center) sont facultatives : journaux et accès supposent qu'elles soient activées.
- faq/organizations/architectures/Réseau partagé : Les équipes gèrent encore leurs groupes de sécurité. La baisse de coût des liaisons se déduit du nombre de VPC à relier.
- faq/organizations/items/Comment augmenter les quotas des nouveaux comptes ? : Limites non dites : 10 quotas par modèle, association à activer, comptes créés (pas invités).
- faq/organizations/items/Comment déplacer un compte vers une autre organisation ? : Preuve non citée pour les partages RAM. Un compte créé dans l'organisation doit avoir au moins quatre jours.
- faq/organizations/items/Comment imposer des étiquettes ? : Une tag policy peut aussi, depuis peu, exiger des clés dans les déploiements d'infrastructure as code (Required tag key).
- faq/organizations/items/Control préventif, détectif ou proactif ? : La liste des moyens préventifs est incomplète : AWS cite aussi les politiques déclaratives. À ajouter si la place le permet.
- faq/organizations/items/Liste d'autorisation ou de refus pour les SCP ? : La maintenance plus lourde de la liste d'autorisation vient d'un billet de blog AWS.
- faq/organizations/items/Que partage la facturation consolidée ? : La preuve de la restriction porte sur les instances réservées et les Savings Plans ; rien trouvé pour les remises sur volume, que « ce partage » semble inclure.
- faq/organizations/items/Que peut-on partager avec AWS RAM ? : Pour Aurora, le partage RAM sert au clonage du cluster entre comptes.
- faq/organizations/items/Quels comptes crée Control Tower ? : Depuis la zone d'accueil 4.0, chaque compte n'est mis en place que si l'intégration CloudTrail ou Config est activée.
- faq/organizations/items/SCP ou RCP ? : Les RCP ne couvrent qu'une liste de services, ce que la fiche ne dit pas.
- faq/organizations/numbers/Le maximum de SCP attachées à une racine, une OU ou un compte. Le minimum est 1. : Limite dure, comptée hors politiques héritées.
- faq/organizations/numbers/Le quota par défaut d'une organisation. AWS peut le relever jusqu'à 50 000. : Un compte ou une organisation très récents peuvent avoir un quota inférieur à 10.
- faq/organizations/objects/Account Factory : Un modèle Account Factory Customization s'applique aussi à un compte existant, et il peut être écrit en Terraform.
- faq/organizations/objects/Account Factory for Terraform (AFT) : Nouveauté : avec `account_vending_method = organizations`, AFT crée le compte par l'API Organizations, puis Control Tower l'inscrit. Par défaut, il passe toujours par Account Factory.
- faq/organizations/objects/AI services opt-out policy : L'exclusion de Bedrock se déduit de son absence dans la liste d'AWS ; aucune phrase ne la dit. Bedrock peut garder des contenus pour détecter les abus, pas pour l'entraînement.
- faq/organizations/objects/AWS RAM resource share : Transit Gateway et pools IPAM figurent dans la liste des ressources partageables (ec2:TransitGateway, ec2:IpamPool), sans phrase citée ici. Pour certains types, on peut aussi viser un rôle ou un utilisateur IAM.
- faq/organizations/objects/Backup policy : Le nouveau compte hérite du plan tout de suite, mais n'est sauvegardé que si le coffre et le rôle y existent, comme le dit le piège.
- faq/organizations/objects/Bedrock policy : « Chaque appel » est le réglage par défaut : la politique peut exclure des modèles. Il faut un guardrail par Région.
- faq/organizations/objects/Control : Question liée e2-37 : « préventif = SCP » est incomplet, AWS utilise aussi les RCP et les politiques déclaratives.
- faq/organizations/objects/Delegated administrator : La console de GuardDuty et Security Hub CSPM activent le trusted access d'elles-mêmes lors de la désignation. « Le compte » : certains services en acceptent plusieurs.
- faq/organizations/objects/License Manager configuration : AWS a renommé l'objet « self-managed license » (« formerly known as license configurations ») : ce nom mérite d'être cité. On peut aussi compter en instances.
- faq/organizations/objects/Management account : « Le compte racine » peut se confondre avec la racine de l'organisation ou l'utilisateur root.
- faq/organizations/objects/Member account : « Factures séparées » s'entend comme coûts séparés par compte : l'organisation reçoit une seule facture. Les comptes créés comme « projets » n'ont pas non plus le rôle.
- faq/organizations/objects/Organization root : Une politique déclarative posée à la racine touche aussi le compte de gestion ; la fiche ne le dit pas.
- faq/organizations/objects/Organizational unit (OU) : AWS confirme le changement de politiques au déplacement, sans preuve trouvée du mot « aussitôt ».
- faq/organizations/objects/Proactive control : Le contrôle vérifie aussi les mises à jour de pile. AWS écrit « may not affect » : les Hooks CloudFormation en général savent aussi viser Cloud Control API, mais la page des contrôles proactifs ne cite que les opérations de pile.
- faq/organizations/objects/Trusted access : Trail d'organisation : preuve non citée. GuardDuty fait exception au conseil, son trusted access ne se coupe qu'avec les outils d'Organizations.
