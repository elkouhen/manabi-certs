# Relecture du 2026-12-27

30 textes relus, 1 lots sur 1.

## Problèmes avec preuve retrouvée (3)

### faq/cloudfront/objects/Flat-rate pricing plan

- **Constat** (misleading) : « Une attaque ou un pic ne fait pas grimper la facture » est trop large : les appels Lambda@Edge restent facturés à l'usage. Le texte cache aussi les exclusions les plus utiles (multi-tenant, Shield Advanced, déploiement continu) et parle de « volumes » là où AWS parle de pics.
- **Correction proposée** : FR : « Une attaque ou un pic ne fait pas grimper le prix du forfait. » ; « Sont exclus : les distributions multi-tenant, Shield Advanced, le déploiement continu et les logs en temps réel. Les appels Lambda@Edge restent facturés à l'usage. Le paiement à l'usage reste meilleur pour une configuration sur mesure ou de gros pics prévisibles. » EN : « An attack or a spike does not raise the plan price. » ; « Not supported: multi-tenant distributions, Shield Advanced, continuous deployment and real-time logs. Lambda@Edge invocations are still billed by usage. Pay-as-you-go remains better for a custom configuration or large predictable spikes. »
- **Preuve** : « unlike CloudFront Functions, Lambda@Edge invocations are billed on a pay-as-you-go basis. » https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/flat-rate-pricing-plan.html
- **Preuve** : « Your distribution has enabled AWS Shield Advanced » https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/flat-rate-pricing-plan.html
- **Preuve** : « or if you expect to handle large, predictable traffic spikes. » https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/flat-rate-pricing-plan.html
- **À contrôler aussi** (Flat-rate + facture) : rien
- **Remarque** : Autres limites : une web ACL WAF est obligatoire, un seul domaine apex par forfait, 3 forfaits Free par compte ; Targeted Bot Control, ATP, ACFP et les rule groups sont exclus.

### faq/cloudfront/objects/Origin Shield

- **Constat** (misleading) : texte : « l'origine reçoit une seule demande » est absolu ; AWS écrit « as few as one », donc une seule au mieux.
- **Correction proposée** : Remplacer « et l'origine reçoit une seule demande. » par « et l'origine reçoit bien moins de demandes, parfois une seule par fichier. » EN : remplacer « and the origin receives one request. » par « and the origin receives far fewer requests, sometimes only one per file. »
- **Preuve** : « resulting in as few as one request going to your origin. » https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/origin-shield.html
- **À contrôler aussi** (Origin Shield + une seule demande) : rien

### faq/cloudfront/objects/Shield Advanced protection

- **Constat** (misleading) : texte : l'équipe SRT est présentée comme comprise dans les 3 000 dollars ; AWS exige en plus un plan Support Business ou Enterprise.
- **Correction proposée** : Remplacer « équipe SRT, » par « équipe SRT si tu as aussi un plan Support Business ou Enterprise, ». EN : remplacer « the SRT team, » par « the SRT team if you also have a Business or Enterprise Support plan, ».
- **Preuve** : « To use the services of the Shield Response Team (SRT), you must be subscribed to the Business Support plan or the Enterprise Support plan. » https://docs.aws.amazon.com/waf/latest/developerguide/ddos-srt-support.html
- **À contrôler aussi** (Shield Advanced + SRT) : rien
- **Remarque** : Business Support s'arrête le 1er janvier 2027 au profit de Business Support+ (https://docs.aws.amazon.com/awssupport/latest/user/aws-support-plans.html) ; la page Shield n'est pas encore à jour. Les 3 000 dollars s'ajoutent à des frais de données sortantes ; WAF inclus jusqu'à 1 500 WCU, sans Bot Control.

## À vérifier (0)


## Remarques sur des textes validés (7)

- faq/cloudfront/items/Où publier un site web ? : « Conteneurs et ALB » et « le plus rapide » n'ont pas de passage direct ; aucune page lue ne les contredit.
- faq/cloudfront/numbers/La capacité maximale d'une web ACL WAF. Incluses dans le prix : 1 500, puis 2 500 dès février 2027. : Dès février 2027, le prix ne varie plus avec les WCU : au-delà de 2 500, on demande une hausse de quota, sans supplément. « Incluses dans le prix » laisse croire à un supplément. Les clients Shield Advanced restent à 1 500 WCU inclus.
- faq/cloudfront/objects/Amplify Hosting : Amplify Hosting a son propre guide (https://docs.aws.amazon.com/amplify/hosting/userguide/welcome.html), qui recommande désormais « the latest AWS Amplify » (Gen 3) pour les nouveaux déploiements. Le champ doc de la fiche pointe vers le guide Gen 3, qui ne cite que Git et la CLI comme sources. Le guide S3 recommande toujours Amplify Hosting. La publication depuis S3 ne vaut que pour un site statique.
- faq/cloudfront/objects/Multi-tenant distribution : Limites absentes du texte : pas de déploiement continu, de price class, de stratégie Firewall Manager ni de forfait flat-rate avec une distribution multi-tenant.
- faq/cloudfront/objects/Price class : Contrôlé sur la page : la price class n'existe pas pour une distribution multi-tenant.
- faq/cloudfront/objects/Rate-based rule : Le groupe géré Anti-DDoS (AWSManagedRulesAntiDDoSRuleSet) répond désormais aussi aux attaques HTTP : la rate-based rule n'est plus la seule réponse d'AWS WAF.
- faq/cloudfront/objects/Rule group : « Tes propres règles » puis « Il peut être le tien, celui d'AWS ou d'un vendeur » se gênent. Un forfait flat-rate exclut les rule groups. Dès février 2027, la capacité WCU n'est plus facturée.

## Seconde relecture, après correction


5 textes relus, 1 lots sur 1.

## Problèmes avec preuve retrouvée (0)


## À vérifier (0)


## Remarques sur des textes validés (2)

- faq/cloudfront/objects/Amplify Hosting : Le guide Amplify Hosting recommande désormais le dernier AWS Amplify (Gen 3) pour les nouveaux déploiements ; la fiche reste exacte pour Amplify Hosting.
- faq/cloudfront/objects/Shield Advanced protection : Business Support s'arrête le 1er janvier 2027 au profit de Business Support+ ; la page Shield cite encore l'ancien nom. À revoir quand elle changera.
