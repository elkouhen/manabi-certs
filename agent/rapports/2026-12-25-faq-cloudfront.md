# Relecture du 2026-12-25

68 textes relus, 3 lots sur 3.

## Problèmes avec preuve retrouvée (6)

### faq/cloudfront/items/Comment publier une nouvelle version d'un fichier ?

- **Constat** (wrong) : Champ `a` : changer le nom n'est pas « gratuit ». AWS précise que l'on paie toujours le transfert des nouvelles versions vers les edge locations ; seuls les frais d'invalidation sont évités.
- **Correction proposée** : Remplacer « c'est immédiat et gratuit » par « c'est immédiat et sans frais d'invalidation » (en anglais : « it is immediate, with no invalidation fee »).
- **Preuve** : « With versioning, you don't have to wait for an object to expire before CloudFront begins » https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/UpdatingExistingObjects.html
- **Preuve** : « You still have to pay for CloudFront to transfer new versions of your files to edge locations, but you don't have to pay for invalidating files. » https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Invalidation.html
- **Preuve** : « you pay for each invalidation path over 1,000 in a month » https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/PayingForInvalidation.html
- **À contrôler aussi** (nom + gratuit + invalidation) : faq/cloudfront/objects/Invalidation

### faq/cloudfront/objects/CloudFront Function

- **Constat** (outdated) : Champs what (« sans appel réseau ») et more (« Elle ne peut pas appeler le réseau ») : depuis le 18 novembre 2026, une CloudFront Function peut faire un appel réseau par exécution, vers une origine de la même distribution. Seule l'interdiction de lire le corps de la requête reste vraie.
- **Correction proposée** : what : « Du code très court à chaque requête. » more : « Elle ne peut pas lire le corps de la requête, et ne fait qu'un appel réseau, vers une origine de la même distribution. » Même correction en anglais.
- **Preuve** : « Your function can make one network call per invocation. The destination must be an origin that is configured on the same distribution as your function. » https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/cloudfront-function-restrictions.html
- **Preuve** : « Today, we are introducing network calls in CloudFront Functions. » https://aws.amazon.com/blogs/networking-and-content-delivery/introducing-network-calls-in-amazon-cloudfront-functions/
- **Preuve** : « CloudFront Functions can't access the body of the viewer's HTTP request. » https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/cloudfront-function-restrictions.html
- **Preuve** : « At a fraction of the price of AWS Lambda@Edge, customers can scale instantly and affordably to support millions of requests per second. » https://aws.amazon.com/cloudfront/faqs/
- **À contrôler aussi** (CloudFront Function + réseau) : d1-09 ; faq/cloudfront/items/CloudFront Functions ou Lambda@Edge ? ; faq/cloudfront/objects/Lambda@Edge
- **Remarque** : L'examen peut encore suivre l'ancienne règle, la nouveauté étant très récente.

### faq/cloudfront/objects/CloudFront KeyValueStore

- **Constat** (wrong) : Champ more, « Il ne sert qu'aux CloudFront Functions » : un KeyValueStore s'associe aussi à une Connection Function, un autre type de fonction exécuté pendant la poignée de main TLS (révocation de certificats mTLS). L'exclusion de Lambda@Edge reste juste.
- **Correction proposée** : « Il ne sert pas à Lambda@Edge. » (it does not serve Lambda@Edge), sans « ne… que ».
- **Preuve** : « a KeyValue store can be associated to the Connection Function to implement revocation control » https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/connection-functions.html
- **Preuve** : « KeyValueStore has a 5 MB size limit and supports up to 10 million key-value pairs. » https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/advanced-revocation-scenarios.html
- **Preuve** : « changes are propagated to all CloudFront edge locations in a few seconds » https://aws.amazon.com/blogs/aws/introducing-amazon-cloudfront-keyvaluestore-a-low-latency-datastore-for-cloudfront-functions/
- **Preuve** : « makes it easy to update data without the need to deploy code changes » https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/kvs-with-functions.html
- **À contrôler aussi** (KeyValueStore + ne sert qu) : rien
- **Remarque** : Erreur secondaire : le choix entre CloudFront Functions et Lambda@Edge reste correct.

### faq/cloudfront/objects/Continuous deployment policy

- **Constat** (wrong) : Champ `more` : le déploiement continu ne sert pas à essayer un changement de WAF. AWS ne met pas WAF dans la liste des réglages modifiables, et interdit d'associer une nouvelle web ACL ou d'en retirer une tant que la politique existe.
- **Correction proposée** : Écrire « un changement de cache ou d'origine » au lieu de « un changement de cache ou de WAF », et corriger l'anglais de même. Pour tester une règle WAF, c'est le mode Count.
- **Preuve** : « You can't associate an AWS WAF web access control list (ACL) to the distribution if it's the first time that ACL has been associated with the distribution. » https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/continuous-deployment-quotas-considerations.html
- **Preuve** : « You can't disassociate an AWS WAF web ACL from the distribution. » https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/continuous-deployment-quotas-considerations.html
- **Preuve** : « Maximum percentage of traffic you can send to a staging distribution in a weight-based configuration: 15% » https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/continuous-deployment-quotas-considerations.html
- **Preuve** : « A header-based configuration routes requests to the staging distribution when the viewer request contains a specific HTTP header » https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/understanding-continuous-deployment.html
- **À contrôler aussi** (staging + WAF) : rien
- **Remarque** : Le déploiement continu est aussi impossible avec HTTP/3, et l'en-tête doit commencer par aws-cf-cd-.

### faq/cloudfront/objects/Lambda@Edge

- **Constat** (outdated) : Champ more, « À choisir pour un appel réseau […]. Sinon, CloudFront Function est moins chère » : un seul appel réseau vers une origine de la distribution ne justifie plus Lambda@Edge, CloudFront Functions le fait depuis novembre 2026. AWS réserve Lambda@Edge à plus d'un appel par exécution ou à une destination quelconque.
- **Correction proposée** : « À choisir pour plusieurs appels réseau ou une destination hors de la distribution, un SDK, ou une image à redimensionner. » Même correction en anglais.
- **Preuve** : « Functions that need more than one network call per invocation » https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/edge-functions-choosing.html
- **Preuve** : « Your function can make one network call per invocation. » https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/cloudfront-function-restrictions.html
- **Preuve** : « Functions that depend on third-party libraries (including the AWS SDK, for integration with other AWS services) » https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/edge-functions-choosing.html
- **Preuve** : « You can author Node.js or Python functions in the Lambda console in one AWS Region, US East (N. Virginia). » https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/lambda-at-the-edge.html
- **Preuve** : « When you create a trigger, Lambda creates replicas of the function at AWS locations around the world. » https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/lambda-edge-how-it-works.html
- **Preuve** : « When the requested object is in the CloudFront cache, the function doesn't execute. » https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/lambda-cloudfront-trigger-events.html
- **À contrôler aussi** (Lambda@Edge + appel réseau) : faq/cloudfront/objects/CloudFront Function

### faq/cloudfront/objects/Response headers policy

- **Constat** (wrong) : Champ `more` : « Avant elle, il fallait une fonction Lambda@Edge » est faux. AWS cite trois moyens d'avant : configurer l'origine, Lambda@Edge ou CloudFront Functions.
- **Correction proposée** : Écrire « Avant elle, il fallait régler l'origine ou écrire une fonction (Lambda@Edge ou CloudFront Functions) », et corriger l'anglais de même.
- **Preuve** : « You no longer need to configure your origins or use custom Lambda@Edge or CloudFront functions to insert these headers. » https://aws.amazon.com/about-aws/whats-new/2021/11/amazon-cloudfront-supports-cors-security-custom-http-response-headers/
- **Preuve** : « Making these changes doesn't require writing code or changing the origin. » https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/modifying-response-headers.html
- **Preuve** : « CloudFront can remove headers that it received from the origin, or add headers to the response, before sending the response to viewers. » https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/modifying-response-headers.html
- **À contrôler aussi** (Avant elle + Lambda@Edge) : rien

## À vérifier (0)


## Remarques sur des textes validés (20)

- faq/cloudfront/architectures/Origine de secours : La bascule joue aussi quand l'origine principale est injoignable ou trop lente.
- faq/cloudfront/items/CloudFront Functions ou Lambda@Edge ? : CloudFront Functions a aussi un accès réseau limité (un appel par exécution, vers une origine de la même distribution) : le réseau n'est donc pas exclusif à Lambda@Edge, ce que la fiche n'affirme pas.
- faq/cloudfront/items/CloudFront ou Global Accelerator ? : « Sans cache » est déduit du rôle de proxy de paquets ; aucune phrase AWS trouvée ne le dit mot pour mot.
- faq/cloudfront/items/Comment tester une nouvelle configuration CloudFront ? : Le déploiement continu ne fonctionne pas avec une distribution qui accepte HTTP/3.
- faq/cloudfront/items/Où associer une web ACL ? : « Une API » vaut pour une REST API d'API Gateway : la page AWS ne cite pas les HTTP API. Préciser « API REST » éviterait un doute. La liste n'est pas complète.
- faq/cloudfront/items/Quand payer pour Shield Advanced ? : Seules les fonctions WAF standard sont incluses : Bot Control, CAPTCHA et plus de 1 500 WCU restent payants. L'équipe SRT exige aussi un support Business ou Enterprise.
- faq/cloudfront/numbers/La capacité maximale d'une web ACL WAF. 1 500 sont incluses dans le prix de base. : Exact aujourd'hui (25 décembre 2026), mais périmé dès le 1er février 2027 : le nouveau tarif WAF inclut 2 500 WCU par web ACL et le dépassement n'augmente plus le prix par requête. 1 500 ne restera valable que pour les abonnés Shield Advanced. Source : https://aws.amazon.com/blogs/security/introducing-aws-waf-simplified-pricing/ . Prévoir la mise à jour de la fiche.
- faq/cloudfront/numbers/Les adresses IP fixes données par Global Accelerator. : Vrai en IPv4, le cas par défaut. Un accélérateur dual-stack reçoit quatre adresses : 2 IPv4 et 2 IPv6.
- faq/cloudfront/objects/Account takeover prevention (ATP) : Pour une adresse IP, AWS compte les requêtes et les échecs de connexion ; le parcours de plusieurs comptes est suivi par session.
- faq/cloudfront/objects/Bot Control : À revoir le 1er février 2027 : la nouvelle tarification WAF (https://aws.amazon.com/waf/pricing/) inclut le niveau Common dans le prix des requêtes. « Facturé en plus » ne vaudra alors que pour Targeted, hors clients Shield Advanced.
- faq/cloudfront/objects/Distribution : La règle us-east-1 vise le certificat entre le visiteur et CloudFront, pas celui d'un ALB d'origine.
- faq/cloudfront/objects/IP set : La valeur 10 000 est dans la cellule voisine du tableau des quotas, hors de la phrase citée.
- faq/cloudfront/objects/Key group : Avant de retirer l'ancienne clé, il faut attendre l'expiration des URL et cookies déjà signés.
- faq/cloudfront/objects/Managed rule group : Les vendeurs du Marketplace écrivent aussi des groupes gérés.
- faq/cloudfront/objects/Origin group : La bascule sur échec de connexion suppose que le code 503 est choisi, et 504 pour une réponse trop lente.
- faq/cloudfront/objects/Rate-based rule : Par adresse, la règle n'arrête que les adresses qui dépassent chacune le seuil. Une attaque très dispersée à faible débit demande une autre clé ou Bot Control.
- faq/cloudfront/objects/Shield Advanced protection : S'ajoutent des frais de données sortantes. Le SRT exige le support Business ou Enterprise, et le crédit ne s'utilise que sur Shield Advanced.
- faq/cloudfront/objects/Signed cookie : Des sous-domaines d'un même domaine suffisent, grâce à l'attribut Domain.
- faq/cloudfront/objects/Signed URL : Date de début et adresse IP demandent une custom policy. Avec des caractères génériques, cette politique peut couvrir plusieurs fichiers.
- faq/cloudfront/objects/Web ACL : La liste des ressources n'est pas complète (Amplify, Verified Access, CloudWatch, AgentCore Gateway, ELB for Envoy). L'exclusion du NLB est prouvée par son absence de la liste AWS. La console dit maintenant « protection pack (web ACL) ».
