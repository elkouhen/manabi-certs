# Relecture du 2026-12-27

62 textes relus, 2 lots sur 2.

## Problèmes avec preuve retrouvée (3)

### d1-88

- **Constat** (outdated) : why.a (français et anglais) : « Une fonction Lambda s'arrête au bout de 15 minutes, et la conversion en prend 25. » La limite est passée à 30 minutes (1 800 s), y compris pour une file SQS : 25 minutes tiennent dans une fonction. La clé c reste la seule bonne, mais pour d'autres raisons.
- **Correction proposée** : FR : « Lambda ne donne pas de serveur où installer la bibliothèque, et la fonction sort du déploiement Beanstalk par versions. » EN : "Lambda gives you no server on which to install the library, and the function leaves the Beanstalk deployment process with application versions."
- **Preuve** : « up to a maximum value of 1,800 seconds (30 minutes) » https://docs.aws.amazon.com/lambda/latest/dg/configuration-timeout.html
- **Preuve** : « doubling the previous 15-minute limit for synchronous, asynchronous, and event source mapping (ESM) invocations » https://aws.amazon.com/blogs/compute/announcing-30-minute-timeout-for-on-demand-aws-lambda-event-functions/
- **Preuve** : « With Lambda, you can run code without provisioning or managing servers. » https://docs.aws.amazon.com/lambda/latest/dg/welcome.html
- **Preuve** : « running a daemon process on each instance that reads from the queue for you » https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/using-features-managing-env-tiers.html
- **Preuve** : « The default value is 180. You can specify 1 to 36000 seconds. » https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/using-features-managing-env-tiers.html
- **Preuve** : « AWS resources created for a worker tier environment include an Auto Scaling group » https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/concepts-worker.html
- **Preuve** : « run containers without having to manage servers or clusters of Amazon EC2 instances » https://docs.aws.amazon.com/AmazonECS/latest/developerguide/AWS_Fargate.html
- **À contrôler aussi** (Lambda + 15 minutes) : d1-03 ; d4-21 ; d5-08 ; d5-28 ; d5-42 ; e1-01 ; e1-20 ; e2-25
- **Remarque** : La clé tient grâce à la bibliothèque à installer sur le système d'un serveur et au déploiement par versions : garder ces deux contraintes dans l'énoncé. L'option c ne cite que le délai d'inactivité ; le délai de visibilité du worker doit aussi dépasser 25 minutes.
- **Réponse à l'aveugle** : c ; corrigé : c

### faq/beanstalk/objects/Custom AMI

- **Constat** (misleading) : more : « Tu dois ensuite la refaire à chaque nouvelle version de plateforme » est faux. Beanstalk garde la même AMI personnalisée quand la plateforme est mise à jour ; AWS recommande seulement d'en refaire une, pour recevoir les correctifs.
- **Correction proposée** : more | Tu dois ensuite la refaire à chaque nouvelle version de plateforme : EC2 Image Builder peut t'aider. | Une mise à jour de plateforme garde ton AMI telle quelle : refais-la pour recevoir les correctifs, avec EC2 Image Builder par exemple. | You then have to rebuild it for each new platform version: EC2 Image Builder can help. | A platform update keeps your AMI as it is: rebuild it to get the patches, with EC2 Image Builder for example.
- **Preuve** : « When using a custom AMI, Elastic Beanstalk will continue to use the same custom AMI in an environment when its platform version is updated, regardless of whether the update is applied manually or via managed platform updates. » https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/using-features.customenv.html
- **Preuve** : « We recommend that you create a new custom AMI based on the stock AMI of the new platform version. » https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/using-features.customenv.html
- **À contrôler aussi** (AMI + plateforme + refaire) : rien

### faq/beanstalk/objects/Saved configuration

- **Constat** (translation) : more : le français dit « type », l'anglais « tier ». Chez Beanstalk ce sont deux notions : le type est une instance ou load balancer, le tier est web ou worker. La documentation dit « tier ».
- **Correction proposée** : more | version de plateforme, type, options et étiquettes | version de plateforme, niveau (web ou worker), options et étiquettes | platform version, tier, options and tags | platform version, tier (web or worker), options and tags
- **Preuve** : « Saved configurations are YAML formatted templates that define an environment's platform version, tier, configuration option settings, and tags. » https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/environment-configuration-savedconfig.html
- **Preuve** : « You can change your environment type to a single-instance or load-balanced, scalable environment by editing your environment's configuration. » https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/using-features-managing-env-types.html
- **À contrôler aussi** (configuration enregistrée + type + tier) : rien

## À vérifier (0)


## Remarques sur des textes validés (8)

- d5-56 : Pendant un déploiement immutable, la nouvelle version sert aussi du trafic à côté de l'ancienne jusqu'à la fin des contrôles. L'énoncé n'interdit pas ce mélange, donc la clé tient ; ne pas écrire ailleurs qu'immutable évite toute coexistence de versions.
- d5-57 : why.e se déduit de la définition des branches de plateforme ; aucune page ne le dit mot pour mot. Après le découplage, il reste à régler le groupe de sécurité et la chaîne de connexion des deux environnements.
- faq/beanstalk/items/Et OpsWorks ? : Les passages datent d'avant la fermeture : ils annoncent la fin de vie au 26 mai 2024. Aucune page postérieure à la fermeture n'a été trouvée.
- faq/beanstalk/items/Où envoyer les journaux des instances ? : La page Beanstalk dit que les journaux sont stockés localement sur chaque instance ; leur perte au remplacement s'en déduit, sans phrase explicite.
- faq/beanstalk/items/Pourquoi le secret changé n'est-il pas vu par l'application ? : UpdateEnvironment ou RestartAppServer relit les secrets sans remplacer l'instance.
- faq/beanstalk/items/Quel déploiement pour garder les anciennes instances intactes ? : Traffic splitting laisse aussi les anciennes instances intactes pendant l'essai ; la réponse Immutable reste la bonne sans critère de part de trafic.
- faq/beanstalk/objects/Coupled database : « Sauvegardée » : avec Create Snapshot, la base est supprimée après l'instantané. L'anglais « saved in a snapshot » est plus clair.
- faq/beanstalk/objects/Traffic splitting : « Immutable ne laisse pas choisir la part » se déduit : seule la politique Traffic splitting documente ce réglage.
