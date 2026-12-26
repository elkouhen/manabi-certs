# Relecture du 2026-12-26

61 textes relus, 3 lots sur 3.

## Problèmes avec preuve retrouvée (12)

### faq/bedrock/architectures/Assistant sur tes documents

- **Constat** (translation) : Champ flow anglais : « Modèle » (le modèle d'IA) est traduit par « Template », qui désigne un gabarit.
- **Correction proposée** : Remplacer « Template » par « Model » dans le flow anglais.
- **Preuve** : « Queries a knowledge base and generates responses based on the retrieved results and using the specified foundation model or inference profile. » https://docs.aws.amazon.com/bedrock/latest/APIReference/API_agent-runtime_RetrieveAndGenerate.html
- **À contrôler aussi** (Template + Modèle) : d2-28 ; d2-63 ; d5-02 ; d5-04 ; d5-05 ; d5-06 ; d5-34 ; d5-52 ; e1-29 ; e5-02 ; e5-19 ; e5-20 ; e5-22 ; faq/iam/objects/Permission set ; faq/organizations/items/Service Catalog ou CloudFormation ? ; et 38 autres
- **Remarque** : La base managée peut aussi se resynchroniser selon un calendrier.

### faq/bedrock/items/À quoi sert la Converse API ?

- **Constat** (wrong) : Champ a : « tous les modèles de conversation » est faux. Gemma 4 et Grok 4.3 ne sont servis que par bedrock-mantle, sans Converse.
- **Correction proposée** : Remplacer « tous les modèles de conversation » par « la plupart des modèles de conversation » (« most conversation models »).
- **Preuve** : « The Converse API is available on the bedrock-runtime endpoint only. » https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference.html
- **Preuve** : « Gemma 4 models are available only on the bedrock-mantle endpoint. » https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-google-gemma-4-31b.html
- **À contrôler aussi** (Converse + tous les modèles) : e1-29 ; faq/bedrock/objects/Converse API

### faq/bedrock/items/Batch ou temps réel ?

- **Constat** (misleading) : `a` : « résultat sous 24 heures » présente comme un délai de livraison ce qui est l'expiration par défaut du job. Un job peut expirer sans résultat, et le délai se règle jusqu'à 168 heures.
- **Correction proposée** : Remplacer « résultat sous 24 heures » par « résultat différé, sans délai garanti » (« deferred results, with no guaranteed time »).
- **Preuve** : « The default is 24 hours. Valid values are 24 to 168 hours. » https://docs.aws.amazon.com/bedrock/latest/userguide/batch-inference-create.html
- **Preuve** : « This job timed out because it was scheduled but didn't begin before the set timeout duration. » https://docs.aws.amazon.com/bedrock/latest/APIReference/API_GetModelInvocationJob.html
- **Preuve** : « for batch inference at a 50% lower price compared to on-demand inference pricing » https://aws.amazon.com/bedrock/pricing/
- **À contrôler aussi** (batch + sous 24 heures) : rien

### faq/bedrock/items/Que filtrent les Guardrails ?

- **Constat** (wrong) : `a` : « en entrée comme en sortie » s'applique aussi aux réponses non fondées sur les sources, or le contrôle d'ancrage n'agit que sur la sortie.
- **Correction proposée** : Écrire « Sujets interdits, contenus nuisibles, mots et données sensibles, en entrée comme en sortie. Réponses non fondées sur les sources, en sortie seulement. » et corriger l'anglais de même.
- **Preuve** : « the checks will only be performed on output and not on the prompt » https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-contextual-grounding-check.html
- **Preuve** : « The filter will help block them if detected in user queries or model responses. » https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails.html
- **À contrôler aussi** (Guardrails + ancrage + entrée) : d2-34

### faq/bedrock/numbers/La durée du prompt caching, selon le modèle.

- **Constat** (outdated) : `value` : la liste « 5 min ou 1 h » est incomplète. Le tableau AWS des modèles pris en charge indique 30 minutes pour les modèles OpenAI GPT-5.6 et GPT-6.
- **Correction proposée** : Écrire « 5 min, 30 min ou 1 h » (« 5 min, 30 min or 1 h »).
- **Preuve** : « Check the model card for your model to see the exact TTL conditions. » https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-caching.html
- **À contrôler aussi** (prompt caching + 5 min + 1 h) : rien
- **Remarque** : Les 30 minutes figurent dans la colonne « Supported TTL » du tableau (cellule trop courte pour une citation).

### faq/bedrock/objects/Application inference profile

- **Constat** (outdated) : Champ more : « C'est la réponse » pour refacturer par équipe n'est plus exact. AWS impute aussi les coûts Bedrock au rôle IAM appelant et à ses étiquettes, sans changer le code.
- **Correction proposée** : Écrire « C'est une réponse à… » et ajouter « l'autre est d'étiqueter les rôles IAM qui appellent Bedrock ».
- **Preuve** : « This gives you per-user and per-role cost visibility without code changes or additional resources. » https://docs.aws.amazon.com/bedrock/latest/userguide/cost-mgmt-iam-principal-tracking.html
- **Preuve** : « You can optionally attach tags to your principals for additional cost dimensions like team, department, or cost center. » https://docs.aws.amazon.com/bedrock/latest/userguide/cost-mgmt-iam-principal-tracking.html
- **À contrôler aussi** (Bedrock + refacturer) : d3-24

### faq/bedrock/objects/Converse API

- **Constat** (wrong) : Champ what : « pour tous les modèles » est faux. Les modèles d'embedding ou d'image n'ont pas Converse, et des modèles de conversation comme Gemma 4 ou Grok 4.3 non plus.
- **Correction proposée** : Écrire « Une même API de conversation pour les modèles compatibles » (« for compatible models »).
- **Preuve** : « The Converse API is available on the bedrock-runtime endpoint only. » https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference.html
- **Preuve** : « Gemma 4 models are available only on the bedrock-mantle endpoint. » https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-google-gemma-4-31b.html
- **Preuve** : « You can use the Converse API to implement tool use and guardrails in your applications. » https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference.html
- **À contrôler aussi** (Converse + tous les modèles) : e1-29 ; faq/bedrock/items/À quoi sert la Converse API ?

### faq/bedrock/objects/Data source

- **Constat** (outdated) : Champ more : depuis le 30 septembre 2026, on ne crée plus de connecteur Confluence, SharePoint, Salesforce ou web sur une base dont tu gères l'index. De plus, une base managée se synchronise seule selon un calendrier : EventBridge et Lambda ne sont plus la seule voie.
- **Correction proposée** : Préciser « Confluence, SharePoint, Salesforce ou un site web, avec une base managée » et « Planifie-la dans la base managée, ou déclenche-la par EventBridge et Lambda ».
- **Preuve** : « Starting September 30, 2026, the creation of new connectors for Confluence, Microsoft SharePoint, Salesforce, and Web Crawler will no longer be supported on customer-managed knowledge bases. » https://docs.aws.amazon.com/bedrock/latest/userguide/data-source-connectors.html
- **Preuve** : « you can set a sync schedule so that Amazon Bedrock automatically syncs a data source at a recurring frequency » https://docs.aws.amazon.com/bedrock/latest/userguide/kb-managed-sync.html
- **Preuve** : « Syncing is incremental, so Amazon Bedrock only processes added, modified, or deleted documents since the last sync. » https://docs.aws.amazon.com/bedrock/latest/userguide/kb-data-source-sync-ingest.html
- **À contrôler aussi** (Confluence + SharePoint) : rien

### faq/bedrock/objects/Knowledge base

- **Constat** (contradiction) : Champ more : « RetrieveAndGenerate exige une base dont tu gères l'index » est faux. L'opération marche aussi avec une base sur données structurées, sans index, comme le dit la question e1-09, qui a raison.
- **Correction proposée** : Écrire « RetrieveAndGenerate ne marche pas avec une base managée » (« does not work with a managed knowledge base »).
- **Preuve** : « generate responses from the retrieved data through the RetrieveAndGenerate operation » https://docs.aws.amazon.com/bedrock/latest/userguide/knowledge-base-build-structured.html
- **Preuve** : « This API cannot be used with managed knowledge bases. » https://docs.aws.amazon.com/bedrock/latest/APIReference/API_agent-runtime_RetrieveAndGenerate.html
- **À contrôler aussi** (RetrieveAndGenerate + index) : d1-13

### faq/bedrock/objects/Prompt caching

- **Constat** (outdated) : Champ more : « Il dure quelques minutes » est incomplet. La durée est de 5 minutes, ou de 1 heure au choix sur de nombreux modèles, et repart à chaque lecture.
- **Correction proposée** : Écrire « Il dure 5 minutes, ou 1 heure avec certains modèles, et chaque lecture relance le délai ».
- **Preuve** : « anthropic.claude-opus-5-6 Generally Available 512 4 5 minutes, 1 hour » https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-caching.html
- **Preuve** : « The cache has a Time To Live (TTL), which resets with each successful cache hit. » https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-caching.html
- **Preuve** : « Cache checkpoints have a minimum and maximum number of tokens, depending on the model. » https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-caching.html
- **À contrôler aussi** (cache + quelques minutes) : rien

### faq/bedrock/objects/S3 vector index

- **Constat** (outdated) : Champ more : « Il ne fait pas de recherche par mots » n'est plus vrai. S3 Vectors propose la recherche plein texte et hybride, sur un index en mode ENHANCED.
- **Correction proposée** : Remplacer par « Il fait aussi la recherche par mots et hybride, sur un index en mode ENHANCED » (« It also does keyword and hybrid search, on an ENHANCED index »).
- **Preuve** : « S3 Vectors also supports full-text search and hybrid search, so you can combine exact keyword matching with semantic similarity in a single query. » https://docs.aws.amazon.com/AmazonS3/latest/userguide/s3-vectors.html
- **Preuve** : « Full-text and hybrid search are supported on ENHANCED indexes only, not on CLASSIC indexes. » https://docs.aws.amazon.com/AmazonS3/latest/userguide/s3-vectors-hybrid-search.html
- **À contrôler aussi** (S3 Vectors + recherche par mots) : faq/bedrock/objects/Vector store
- **Remarque** : Dans Knowledge Bases, la page kb-test-config ne liste pas S3 Vectors pour la recherche hybride : la nouveauté concerne l'API S3 Vectors. La question d1-17 donne la recherche avancée à OpenSearch.

### faq/bedrock/objects/Tool use

- **Constat** (misleading) : Champ what : « ton code l'exécute » n'est plus toujours vrai. Avec l'API Responses, Bedrock peut exécuter l'outil lui-même (mode server-side).
- **Correction proposée** : Écrire « ton code l'exécute, en général » et ajouter « l'API Responses peut aussi le faire exécuter par Bedrock ».
- **Preuve** : « your application code (or Amazon Bedrock itself, in server-side mode) executes the tool and returns the result for the model to incorporate in its final response » https://docs.aws.amazon.com/bedrock/latest/userguide/tool-use.html
- **À contrôler aussi** (outil + ton code) : faq/rds/objects/Babelfish ; faq/agents/objects/AgentCore Runtime

## À vérifier (0)


## Remarques sur des textes validés (18)

- faq/bedrock/items/Comment améliorer un RAG qui répond mal ? : Regarder d'abord les passages retrouvés est un conseil de méthode, sans citation directe.
- faq/bedrock/items/Comment extraire des données de documents ou vidéos ? : La page bda-how-it-works exclut encore la vidéo de la sortie personnalisée, mais bda-idp et bda-limits décrivent des blueprints vidéo.
- faq/bedrock/items/Profil géographique ou global ? : Le débit supérieur est prouvé par un billet AWS ; le guide met surtout en avant environ 10 % d'économie.
- faq/bedrock/items/Quel stockage vectoriel choisir ? : S3 Vectors propose désormais lui aussi la recherche hybride : ce critère ne suffit plus, seul, à choisir OpenSearch.
- faq/bedrock/numbers/Un bon seuil de départ pour l'ancrage au contexte dans Guardrails (tier Standard). : AWS donne ce seuil pour les usages conversationnels et de raisonnement.
- faq/bedrock/objects/Chunking strategy : La stratégie d'une source ne se modifie pas : il faut recréer la source, donc tout réindexer.
- faq/bedrock/objects/Custom model : « Reste privé, dans ton compte » n'est prouvé qu'indirectement (la FAQ parle de personnalisation privée). Le reinforcement fine-tuning existe aussi et se passe d'exemples étiquetés.
- faq/bedrock/objects/Data Automation : La question d1-73 réserve le score de confiance aux documents ; la fiche ne le précise pas. Le coût moindre de Textract est une hypothèse (« peut »), non prouvée.
- faq/bedrock/objects/Foundation model : Certains modèles d'image ou de vidéo se paient autrement qu'aux jetons.
- faq/bedrock/objects/Imported custom model : Le premier appel peut échouer avec ModelNotReadyException, pas seulement ralentir.
- faq/bedrock/objects/Inference profile : Une SCP peut désormais prévoir une exception avec bedrock:InferenceProfileArn : le blocage ne vaut que sans cette exception.
- faq/bedrock/objects/Metadata filter : « Moins chères » n'est pas prouvé : le filtre améliore la pertinence, mais le nombre de passages renvoyés ne baisse pas forcément.
- faq/bedrock/objects/Model invocation logging : Le journal ne couvre que le point d'accès bedrock-runtime, pas bedrock-mantle (la question d2-30 le dit déjà).
- faq/bedrock/objects/Prompt router : AWS précise que le routeur n'est optimisé que pour les prompts en anglais : utile à ajouter.
- faq/bedrock/objects/Reranker : « Il ajoute un peu de latence » vaut pour l'étape de recherche ; AWS dit que la latence totale peut baisser, car le modèle lit moins de texte.
- faq/bedrock/objects/Sensitive information filter : Le filtre ne voit pas les arguments d'appel d'outil produits par le modèle. Macie détecte et Comprehend sait masquer : seul, Macie ne nettoie pas S3.
- faq/bedrock/objects/Service tier : AWS compte quatre niveaux : la fiche ne cite pas Reserved (capacité engagée), que la question d3-23 mentionne. À ajouter si la place le permet.
- faq/bedrock/objects/Vector store : La recherche par mots n'est pas propre à OpenSearch : Aurora l'a aussi dans Knowledge Bases, et S3 Vectors l'offre par sa propre API. « Le moins cher » est appuyé par l'orientation coût de S3 Vectors, sans comparatif de toutes les bases.
