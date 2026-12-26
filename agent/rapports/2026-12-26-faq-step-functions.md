# Relecture du 2026-12-26

56 textes relus, 3 lots sur 3.

## Problèmes avec preuve retrouvée (3)

### faq/step-functions/objects/Run a job (.sync)

- **Constat** (wrong) : `more` : « Le rôle a besoin de droits EventBridge en plus de ceux du service » est trop général. Pour Glue, cité par la fiche, la politique .sync ne contient que des droits glue: (GetJobRun, etc.), car le suivi se fait par interrogation.
- **Correction proposée** : Écrire : « Le rôle a besoin de droits pour suivre et arrêter le job, et, pour ECS ou Batch, de droits EventBridge. »
- **Preuve** : « "glue:StartJobRun", "glue:GetJobRun", "glue:GetJobRuns", "glue:BatchStopJobRun" » https://docs.aws.amazon.com/step-functions/latest/dg/connect-glue.html
- **Preuve** : « One reason for using the polling method is because some service integrations do not support EventBridge events, and some services only send events on a best-effort basis. » https://docs.aws.amazon.com/step-functions/latest/dg/service-integration-iam-templates.html
- **Preuve** : « for AWS Glue the state machine requires allow permissions for glue:GetJobRun. » https://docs.aws.amazon.com/step-functions/latest/dg/service-integration-iam-templates.html
- **Preuve** : « Step Functions will make a best-effort attempt to cancel the task. » https://docs.aws.amazon.com/step-functions/latest/dg/connect-to-resource.html
- **Preuve** : « Express Workflows do not support Job-run (.sync) or Callback (.waitForTaskToken) service integration patterns. » https://docs.aws.amazon.com/step-functions/latest/dg/choosing-workflow-type.html
- **À contrôler aussi** (.sync + EventBridge) : rien

### faq/step-functions/objects/Task state

- **Constat** (misleading) : `more` : « Mets toujours un délai maximal, sinon une tâche bloquée peut attendre jusqu'à un an » est faux pour un appel simple (Request Response), qui a un délai par défaut ; cela vaut pour .sync, task token et activity. De plus, « plus de 200 services » est dépassé : AWS annonce plus de 400.
- **Correction proposée** : Écrire « plus de 400 services AWS » et « Avec .sync, un task token ou une activity, mets un délai maximal : sinon la tâche peut attendre jusqu'à un an. »
- **Preuve** : « If you don't set a timeout, Step Functions applies a default timeout, so a Request Response task doesn't wait indefinitely. » https://docs.aws.amazon.com/step-functions/latest/dg/connect-to-resource.html
- **Preuve** : « Activities, and the wait for a .sync job or a .waitForTaskToken callback, have no default timeout. » https://docs.aws.amazon.com/step-functions/latest/dg/state-task.html
- **Preuve** : « Using AWS SDK integrations, your state machines can call over 19,000 API actions for over 400 AWS services. » https://docs.aws.amazon.com/step-functions/latest/dg/integrate-services.html
- **À contrôler aussi** (200 services + Step Functions) : rien
- **Remarque** : La FAQ commerciale d'AWS affiche encore « over 200 services » ; le guide développeur, plus récent, l'emporte. Pour le délai, chercher aussi « jusqu'à un an ».

### faq/step-functions/objects/Version et alias

- **Constat** (wrong) : `more` : « CodeDeploy ou CloudFormation peut faire la bascule ». CodeDeploy ne gère que trois plateformes (EC2/sur site, Lambda, ECS), pas Step Functions.
- **Correction proposée** : Remplacer par : « CloudFormation peut faire la bascule progressive, et revenir en arrière sur alarme. » (corriger aussi l'anglais)
- **Preuve** : « CodeDeploy is a deployment service that automates application deployments to Amazon EC2 instances, on-premises instances, serverless Lambda functions, or Amazon ECS services. » https://docs.aws.amazon.com/codedeploy/latest/userguide/welcome.html
- **Preuve** : « If the specified Amazon CloudWatch Alarm is triggered, the alias automatically rolls back to the previous state machine version. » https://aws.amazon.com/blogs/compute/deploying-state-machines-incrementally-with-versions-and-aliases-in-aws-step-functions/
- **Preuve** : « An alias is a pointer for up to two versions of a state machine. » https://docs.aws.amazon.com/step-functions/latest/dg/concepts-cd-aliasing-versioning.html
- **Preuve** : « To do this, update the alias again to assign 100 percent of execution traffic to the new version. » https://docs.aws.amazon.com/step-functions/latest/dg/example-alias-version-deployment.html
- **À contrôler aussi** (CodeDeploy + Step Functions) : rien
- **Remarque** : Le 10 % est un exemple : la part est configurable.

## À vérifier (1)

### faq/step-functions/objects/Distributed Map

- **Constat** (misleading) : `more` : « À choisir quand chaque élément prend moins de 30 minutes ; sinon, AWS Batch ». Aucune page AWS trouvée ne donne ce seuil ; une exécution enfant Standard peut durer jusqu'à un an et lancer elle-même un job Batch.
- **Correction proposée** : Supprimer la phrase (dans les deux langues).
- **Preuve** : « In this mode, the Map state runs each iteration as a child workflow execution, which enables high concurrency of up to 10,000 parallel child workflow executions. » https://docs.aws.amazon.com/step-functions/latest/dg/state-map.html
- **Preuve** : « This value lets you specify the maximum number of, or percentage of, failed items as a failure threshold for a Map Run. » https://docs.aws.amazon.com/step-functions/latest/dg/state-map-distributed.html
- **Preuve** : « To help optimize the performance and cost of your processing job, select a batch size that balances the number of items against the items processing time. » https://docs.aws.amazon.com/step-functions/latest/dg/input-output-itembatcher.html
- **Preuve** : « Specifies the execution type for the Map workflow as either STANDARD or EXPRESS. » https://docs.aws.amazon.com/step-functions/latest/dg/state-map-distributed.html
- **Preuve** : « If an execution runs for more than the 1-year maximum, it will fail with a States.Timeout error » https://docs.aws.amazon.com/step-functions/latest/dg/service-quotas.html
- **Preuve** : « Specifies the type of Amazon S3 data source, such as a text delimited file (CSV), object, JSON file, JSON Lines, Parquet file, Athena manifest, or an Amazon S3 inventory list. » https://docs.aws.amazon.com/step-functions/latest/dg/input-output-itemreader.html
- **À contrôler aussi** (Distributed Map + 30 minutes) : rien
- **Remarque** : Le reste de la fiche est prouvé ; seul le seuil de 30 minutes est sans source.

## Remarques sur des textes validés (19)

- faq/step-functions/architectures/Attendre une validation humaine : Dans le tutoriel AWS, des fonctions Lambda font le lien entre Step Functions, SNS et API Gateway ; le flux de la fiche les omet.
- faq/step-functions/items/À quoi sert le redrive ? : Cas limite : un état Parallel en échec States.DataLimitExceeded rejoue aussi ses branches réussies.
- faq/step-functions/items/Comment attendre une réponse humaine ? : La gratuité de l'attente est prouvée par un billet AWS sur Standard, pas par une page propre au task token.
- faq/step-functions/items/Comment traiter des millions d'éléments ? : Le Map distribué accepte aussi un tableau JSON issu de l'étape précédente ; la fiche ne l'exclut pas.
- faq/step-functions/items/Où sont gardées les données d'une exécution ? : Pour des exécutions enfants Express d'un Distributed Map, Step Functions conserve la réponse et le statut, mais pas l'historique.
- faq/step-functions/items/Retry ou Catch ? : Catch fonctionne aussi seul, sans Retry.
- faq/step-functions/items/Standard ou Express ? : « Une seule fois » vaut sauf Retry configuré, réserve que la question d1-03 précise. Express synchrone est « au plus une fois », asynchrone « au moins une fois ».
- faq/step-functions/numbers/La conservation de l'historique après la fin d'une exécution Standard. : Réductible à 30 jours sur demande de quota ; 90 jours reste la valeur par défaut.
- faq/step-functions/objects/Activity : « En permanence » est une bonne pratique plus qu'une obligation : le workflow attend qu'un worker interroge, et AWS admet même une fonction Lambda comme worker. « Plus récent » et « souvent plus simple » n'ont pas de citation AWS.
- faq/step-functions/objects/Choice state : Le montant de 1 000 est un exemple.
- faq/step-functions/objects/Execution : Une fois l'exécution terminée, l'appel répond par l'erreur ExecutionAlreadyExists ; le nom redevient utilisable 90 jours après la fin.
- faq/step-functions/objects/Execution history : Pour un audit strict : AWS précise que CloudWatch Logs reçoit les événements au mieux, sans garantie de complétude. La durée de 90 jours peut être réduite à 30 sur demande.
- faq/step-functions/objects/Express Workflow : Le prix comprend aussi le nombre d'exécutions, que la fiche ne cite pas (la question d3-04 le cite).
- faq/step-functions/objects/Heartbeat timeout : Six heures et cinq minutes sont des exemples. AWS admet aussi le battement, en option, avec le mode .sync.
- faq/step-functions/objects/Parallel state : Les fonctions Lambda déjà lancées continuent malgré l'arrêt de la branche.
- faq/step-functions/objects/Redrive : La reprise compte elle-même comme une transition d'état.
- faq/step-functions/objects/Request response : Avec Lambda, le résultat arrive pour un appel synchrone, qui est le mode par défaut.
- faq/step-functions/objects/Standard Workflow : Express « bien moins cher » à fort débit : cohérent avec les deux grilles tarifaires, sans phrase AWS chiffrée citée.
- faq/step-functions/objects/Succeed et Fail state : Dans une branche Parallel ou une itération Map, Succeed ne termine que la branche ou l'itération.
