# Relecture du 2026-12-26

61 textes relus, 3 lots sur 3.

## Problèmes avec preuve retrouvée (7)

### faq/cloudformation/items/StackSet : self-managed ou service-managed ?

- **Constat** (wrong) : Champ a : « Organizations s'en charge » est inexact. Selon AWS, c'est StackSets qui crée les rôles IAM à ta place ; Organizations fournit seulement les comptes et l'accès approuvé.
- **Correction proposée** : Écrire « Service-managed : StackSets les crée pour toi via Organizations, avec déploiement automatique possible dans les nouveaux comptes », et en anglais « StackSets creates them for you through Organizations, with optional automatic deployment to new accounts ».
- **Preuve** : « With self-managed permissions, you create the IAM roles required by StackSets to deploy across accounts and Regions. » https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/stacksets-concepts.html
- **Preuve** : « you don't have to create the necessary IAM roles; StackSets creates the IAM roles on your behalf » https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/stacksets-concepts.html
- **Preuve** : « With this model, you can also turn on automatic deployments to accounts that you add to your organization in the future. » https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/stacksets-concepts.html
- **À contrôler aussi** (Service-managed + Organizations + rôles) : d5-01 ; e2-12

### faq/cloudformation/objects/Aspect CDK

- **Constat** (outdated) : more : « L'outil cdk-nag s'en sert » est périmé. Depuis la version 3, cdk-nag passe par le mécanisme Validations du CDK et non plus par les Aspects.
- **Correction proposée** : Écrire « L'outil cdk-nag fournit des règles toutes faites ; depuis sa version 3, il passe par les Validations du CDK ».
- **Preuve** : « Version 3.x of cdk-nag integrates with the standardized Validations mechanism in CDK. » https://docs.aws.amazon.com/cdk/v2/guide/policy-validation-synthesis.html
- **Preuve** : « such as making sure that all buckets are encrypted » https://docs.aws.amazon.com/cdk/v2/guide/aspects.html
- **Preuve** : « This results in the synth operation failing and prevents deploying the resulting cloud assembly. » https://docs.aws.amazon.com/cdk/v2/guide/aspects.html
- **À contrôler aussi** (cdk-nag + Aspect) : d5-04
- **Remarque** : Le README de cdk-nag (GitHub) confirme l'usage de Validations.of(app).addPlugins en v3. La question d5-04 porte la même erreur (« aussi utilisés par cdk-nag ») ; elle dit aussi « avant la synthèse », alors que la fiche a raison : pendant la synthèse.

### faq/cloudformation/objects/Construct CDK

- **Constat** (misleading) : more : publier ses constructs dans CodeArtifact ne suffit pas « pour imposer ses règles ». AWS dit de ne pas compter sur eux seuls et renvoie aux SCP et aux permissions boundaries.
- **Correction proposée** : Écrire « pour partager ses bons réglages ; pour les imposer, il faut une SCP ou une permissions boundary ».
- **Preuve** : « This pattern is useful for surfacing security guidance early in the software development lifecycle, but don't rely on it as the sole means of enforcement. » https://docs.aws.amazon.com/cdk/v2/guide/best-practices.html
- **Preuve** : « Each L1 construct maps directly to a single AWS CloudFormation resource. » https://docs.aws.amazon.com/cdk/v2/guide/constructs.html
- **Preuve** : « L3 constructs are used to create entire AWS architectures for particular use cases in your application. » https://docs.aws.amazon.com/cdk/v2/guide/constructs.html
- **À contrôler aussi** (construct + imposer) : rien

### faq/cloudformation/objects/DeletionPolicy

- **Constat** (outdated) : more : « Trois choix » est périmé. Il existe une quatrième valeur, RetainExceptOnCreate, qui garde la ressource sauf si sa création est annulée.
- **Correction proposée** : Écrire « Quatre choix : Delete, Retain, RetainExceptOnCreate (comme Retain, sauf si la création est annulée), ou Snapshot pour RDS, EBS ou Redshift ».
- **Preuve** : « RetainExceptOnCreate behaves like Retain for stack operations, except for the stack operation that initially created the resource. » https://docs.aws.amazon.com/AWSCloudFormation/latest/TemplateReference/aws-attribute-deletionpolicy.html
- **Preuve** : « For Amazon S3 buckets, you must delete all objects in the bucket for deletion to succeed. » https://docs.aws.amazon.com/AWSCloudFormation/latest/TemplateReference/aws-attribute-deletionpolicy.html
- **Preuve** : « This capability doesn't apply to resources whose physical instance is replaced during stack update operations. » https://docs.aws.amazon.com/AWSCloudFormation/latest/TemplateReference/aws-attribute-deletionpolicy.html
- **À contrôler aussi** (DeletionPolicy + Trois choix) : rien

### faq/cloudformation/objects/Drift detection

- **Constat** (misleading) : more : « montre chaque propriété changée » est faux. Seules les propriétés écrites dans le modèle ou fixées par un paramètre sont comparées, et certains types de ressources ne sont pas contrôlés.
- **Correction proposée** : Écrire « montre les propriétés du modèle qui ont changé ; une valeur par défaut non écrite n'est pas suivie ».
- **Preuve** : « CloudFormation only determines drift for property values that are explicitly set, either through the stack template or by specifying template parameters. » https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/using-cfn-stack-drift.html
- **Preuve** : « Resources that don't support drift detection are assigned a drift status of NOT_CHECKED. » https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/using-cfn-stack-drift.html
- **À contrôler aussi** (drift + chaque propriété) : rien
- **Remarque** : Nouveau : un change set « drift-aware » (REVERT_DRIFT) montre l'écart et remet la ressource à la valeur du modèle. La détection elle-même ne corrige toujours rien.

### faq/cloudformation/objects/Dynamic reference

- **Constat** (misleading) : more : « la valeur n'apparaît ni dans Git ni dans la console » est trop absolu. AWS avertit que le secret peut s'afficher dans le service qui utilise la ressource.
- **Correction proposée** : Écrire « n'apparaît ni dans Git ni dans CloudFormation, mais peut s'afficher dans le service qui la reçoit ».
- **Preuve** : « However, the secret value may show up in the service whose resource it's being used in. » https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/dynamic-references-secretsmanager.html
- **Preuve** : « Updating only the secret value in Secrets Manager doesn't automatically cause CloudFormation to retrieve the new value. » https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/dynamic-references-secretsmanager.html
- **À contrôler aussi** (secretsmanager + ni dans la console) : rien

### faq/cloudformation/objects/StackSet

- **Constat** (misleading) : more : « un nouveau compte reçoit la stack tout seul, et la perd s'il quitte l'OU » n'est pas automatique. Il faut activer le déploiement automatique, et on choisit de supprimer ou de garder la stack au départ du compte.
- **Correction proposée** : Écrire « Avec Organizations et le déploiement automatique, un nouveau compte de l'OU reçoit la stack tout seul ; s'il part, tu choisis de la supprimer ou de la garder ».
- **Preuve** : « You can enable automatic deployments and choose whether to delete or retain stacks and their associated resources when accounts are removed from target OUs. » https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/stacksets-orgs-manage-auto-deployment.html
- **Preuve** : « allowing you to create, update, or delete stacks across multiple accounts and AWS Regions with a single operation » https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/what-is-cfnstacksets.html
- **À contrôler aussi** (StackSet + quitte l'OU) : rien

## À vérifier (0)


## Remarques sur des textes validés (16)

- faq/cloudformation/items/Hook, Guard ou AWS Config ? : AWS Config a aussi une évaluation proactive avant déploiement, mais elle ne bloque rien ; la fiche décrit le mode détectif.
- faq/cloudformation/items/Piles imbriquées ou exports ? : Texte exact. Fn::GetStackOutput lit désormais une sortie sans export, y compris entre comptes ou Régions.
- faq/cloudformation/items/Pourquoi ne puis-je pas supprimer un export ? : Le couplage lâche via Parameter Store n'est prouvé que par un billet de blog AWS. Fn::GetStackOutput lit désormais une sortie sans export, y compris entre comptes ou Régions.
- faq/cloudformation/items/Que se passe-t-il si une mise à jour échoue ? : Vrai en mode standard, le mode par défaut. En mode express (récent, à activer), CloudFormation désactive le rollback par défaut.
- faq/cloudformation/objects/Change set : Nouveau : le change set contrôle maintenant certains quotas et le signale en simple avertissement. L'exemple du quota reste possible, mais celui du droit manquant est plus sûr.
- faq/cloudformation/objects/CloudFormation Hook : Un Hook peut aussi viser un change set, et on peut écrire un Hook sur mesure avec la CLI CloudFormation. L'échappatoire de la console se déduit des cibles listées.
- faq/cloudformation/objects/Condition : Une condition peut aussi s'appuyer sur un pseudo-paramètre, un mapping ou une autre condition.
- faq/cloudformation/objects/CreationPolicy et cfn-signal : Le cas « sans lui » se déduit de la première citation.
- faq/cloudformation/objects/Custom resource : ServiceTimeout permet de raccourcir l'attente (1 à 3600 secondes).
- faq/cloudformation/objects/IaC generator : Le scan porte sur une Région, pas sur tout le compte (« This scan is region-wide »). « Des valeurs sont figées » se déduit du modèle bâti sur l'état actuel ; les propriétés write-only deviennent des paramètres.
- faq/cloudformation/objects/Module : La nouvelle version doit être la version par défaut, et l'option « use previous template » garde l'ancienne.
- faq/cloudformation/objects/Nested stack : Seules les nested stacks dont le modèle a changé sont réellement mises à jour.
- faq/cloudformation/objects/Output et export : Nouveau : Fn::GetStackOutput lit l'output d'une autre stack sans export, même dans un autre compte ou une autre Région, par un lien faible. Parameter Store n'est donc plus la seule voie souple (aussi pour d5-41) ; l'ajout serait utile.
- faq/cloudformation/objects/Rollback trigger : « Il ne ramène pas les données modifiées » : pas de phrase AWS explicite trouvée, mais rien ne la contredit.
- faq/cloudformation/objects/SAM template : « Dix lignes » est un ordre de grandeur, et « CDK est plus à l'aise » un avis : AWS ne les chiffre pas et ne les contredit pas.
- faq/cloudformation/objects/Template : La valeur 500 est dans le tableau des quotas (« 500 resources »), sur la même ligne que la citation. AWS propose aussi depuis peu CloudFormation Validate, à côté de cfn-lint et Guard.
