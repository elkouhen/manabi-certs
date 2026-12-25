# Relecture du 2026-12-25

66 textes relus, 3 lots sur 3.

## Problèmes avec preuve retrouvée (10)

### faq/messagerie/items/Pourquoi placer SQS derrière SNS ?

- **Constat** (misleading) : a : « SNS seul ne stocke pas le message pour plus tard » est trop absolu. Un topic FIFO peut archiver ses messages jusqu'à 365 jours et les rejouer.
- **Correction proposée** : Écrire « Un topic standard seul ne stocke pas le message pour plus tard ».
- **Preuve** : « To prevent message loss when subscribers are offline, integrating Amazon SNS with Amazon SQS queue messages ensures consistent delivery. » https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html
- **Preuve** : « Messages can be archived for a minimum of one day to a maximum of 365 days. » https://docs.aws.amazon.com/sns/latest/dg/message-archiving-and-replay-topic-owner.html
- **À contrôler aussi** (SNS + ne stocke pas) : rien

### faq/messagerie/numbers/Les nouvelles tentatives par défaut d'EventBridge vers une cible.

- **Constat** (outdated) : Champ what : 24 h et 185 essais ne sont plus le défaut de tout EventBridge. Ils valent pour les cibles de règles (Custom Event Bus - Classic) ; le nouveau Custom Event Bus, conseillé pour les nouvelles applications, s'arrête par défaut à 300 secondes ou 5 essais.
- **Correction proposée** : what : « Les nouvelles tentatives par défaut d'une règle EventBridge vers une cible. Sur le nouveau Custom Event Bus : 5 minutes, 5 essais. » Même correction en anglais.
- **Preuve** : « A Custom Event Bus - Classic target retries for 24 hours and 185 attempts. » https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-custom-bus-migrate.html
- **Preuve** : « A subscriber retries a failed delivery for 300 seconds and 5 attempts by default. » https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-custom-bus-migrate.html
- **Preuve** : « For new applications, start with the Custom Event Bus. » https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-what-is.html
- **À contrôler aussi** (EventBridge + 185) : rien

### faq/messagerie/objects/Broker Amazon MQ

- **Constat** (wrong) : more : « Il vit dans ton VPC » est faux pour un broker RabbitMQ public, qui n’utilise ni tes sous-réseaux ni tes groupes de sécurité : son réseau est dans le compte du service.
- **Correction proposée** : « Un broker privé n’est joignable que depuis ton VPC ; un broker RabbitMQ public n’utilise ni tes sous-réseaux ni tes groupes de sécurité. Tu choisis la taille d’instance et la fenêtre de maintenance. » Même correction en anglais.
- **Preuve** : « Public RabbitMQ brokers do not use subnets or security groups. » https://docs.aws.amazon.com/amazon-mq/latest/developer-guide/configuring-private-broker.html
- **Preuve** : « When you deploy a publicly accessible broker, Amazon MQ provisions all networking components in the service account. » https://aws.amazon.com/blogs/compute/networking-of-amazon-mq-for-rabbitmq-event-source-mapping-for-aws-lambda/
- **Preuve** : « migrate existing message brokers to Amazon MQ without rewriting messaging code » https://docs.aws.amazon.com/amazon-mq/latest/developer-guide/welcome.html
- **Preuve** : « If you are building brand new applications in the cloud, we recommend you consider Amazon SQS and Amazon SNS. » https://aws.amazon.com/sqs/faqs/
- **Preuve** : « ActiveMQ also supports wire-level protocols including AMQP, STOMP, OpenWire, WebSocket, and MQTT. » https://aws.amazon.com/amazon-mq/features/
- **À contrôler aussi** (MQ + VPC) : rien

### faq/messagerie/objects/Dead-letter queue

- **Constat** (wrong) : more : « reviendrait sans fin » est faux. Sans dead-letter queue, le message revient jusqu'à la fin de sa rétention, 14 jours au plus, puis il est supprimé.
- **Correction proposée** : Remplacer « reviendrait sans fin » par « reviendrait jusqu'à la fin de sa rétention, puis serait perdu ».
- **Preuve** : « You can configure a queue to retain messages for up to 14 days. » https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-configure-queue-parameters.html
- **Preuve** : « By default, dead-letter queue redrive moves messages from a dead-letter queue to a source queue. » https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-configure-dead-letter-queue-redrive.html
- **Preuve** : « The dead-letter queue of a FIFO queue must also be a FIFO queue. » https://docs.aws.amazon.com/AWSSimpleQueueService/latest/APIReference/API_SetQueueAttributes.html
- **Preuve** : « it is a best practice to always set the retention period of a dead-letter queue to be longer than the retention period of the original queue » https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html
- **À contrôler aussi** (sans fin + message) : rien

### faq/messagerie/objects/Event bus

- **Constat** (outdated) : more : « Les événements passent une seule fois : ajoute une archive » n’est vrai que du bus par défaut et des bus Custom - Classic. Le nouveau Custom Event Bus, conseillé par AWS pour les applications neuves, conserve les événements 1 à 365 jours et les rejoue sans archive.
- **Correction proposée** : « Sur le bus par défaut ou un bus Classic, les événements passent une seule fois : ajoute une archive pour les rejouer. Le nouveau Custom Event Bus les conserve lui-même, de 1 à 365 jours. » Même correction en anglais.
- **Preuve** : « The bus also retains the event for the number of days that you configure. » https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-custom-bus-what-is.html
- **Preuve** : « a subscriber reads retained events from its starting position, so anything still inside the retention period can be delivered again » https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-custom-bus-replay.html
- **Preuve** : « For new applications, start with the Custom Event Bus. » https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-event-bus.html
- **Preuve** : « the EventBridge default event bus, which automatically receives events from AWS services » https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-event-bus.html
- **Preuve** : « In the policy, you can grant permissions to other AWS accounts using the account ID, or to an AWS organization using the organization ID. » https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-cross-account.html
- **À contrôler aussi** (bus + archive + rejouer) : d1-46 ; d5-39 ; d5-53
- **Remarque** : Produit lancé en septembre 2026 : l’examen SAP-C03 peut encore viser le bus Classic, d’où la correction qui nomme les deux.

### faq/messagerie/objects/EventBridge Scheduler

- **Constat** (misleading) : more : « presque toute l’API d’AWS » est exagéré. Scheduler couvre plus de 6 000 opérations, mais refuse toutes les actions de lecture (Get, List, Describe...).
- **Correction proposée** : « Il peut appeler plus de 6 000 actions d’API d’AWS sans Lambda, sauf les lectures. » Même correction en anglais.
- **Preuve** : « EventBridge Scheduler does not support read-only API actions, such as common GET operations » https://docs.aws.amazon.com/scheduler/latest/UserGuide/managing-targets-universal.html
- **Preuve** : « EventBridge Scheduler allows you to schedule millions of tasks that can invoke more than 270 AWS services and over 6,000 API operations. » https://docs.aws.amazon.com/scheduler/latest/UserGuide/what-is-scheduler.html
- **Preuve** : « EventBridge Scheduler automatically adjusts your schedule for daylight saving time. » https://docs.aws.amazon.com/scheduler/latest/UserGuide/schedule-types.html
- **Preuve** : « allowing you to disperse your schedules and improve the reliability of your triggers » https://docs.aws.amazon.com/scheduler/latest/UserGuide/what-is-scheduler.html
- **Preuve** : « Amazon EventBridge Scheduler supports dead-letter queues (DLQ) using Amazon Simple Queue Service. » https://docs.aws.amazon.com/scheduler/latest/UserGuide/configuring-schedule-dlq.html
- **Preuve** : « Scheduled rules are a legacy feature of EventBridge. » https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-rules.html
- **À contrôler aussi** (Scheduler + toute l'API) : rien
- **Remarque** : Constat mineur, sans effet probable à l’examen.

### faq/messagerie/objects/Input transformer

- **Constat** (misleading) : more : « Pour un vrai calcul ou une recherche dans une base, Lambda reste nécessaire » est une exclusivité fausse. Une machine Step Functions, cible directe d’une règle, lit DynamoDB sans Lambda, et un abonné du nouveau Custom Event Bus calcule en JSONata.
- **Correction proposée** : « Il ne sait ni calculer ni lire une base : pour cela, vise Lambda ou Step Functions. » Même correction en anglais.
- **Preuve** : « In addition to the standard JSONata library, six functions are available. » https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-custom-bus-transform.html
- **Preuve** : « You can integrate Step Functions with DynamoDB to perform CRUD operations on a DynamoDB table. » https://docs.aws.amazon.com/step-functions/latest/dg/connect-ddb.html
- **Preuve** : « You can customize the text from an event before EventBridge passes the information to the target of a rule. » https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-transform-target-input.html
- **À contrôler aussi** (Lambda + nécessaire + calcul) : rien

### faq/messagerie/objects/Message retention period

- **Constat** (misleading) : more : juste après la métrique ApproximateAgeOfOldestMessage, « l'âge continue depuis l'arrivée dans la première file » se lit comme la valeur de cette métrique. Dans une dead-letter queue standard, elle part de l'arrivée dans la DLQ ; seule l'expiration se compte depuis la première file.
- **Correction proposée** : Écrire « Dans une dead-letter queue standard, la durée de garde se compte depuis l'arrivée dans la première file ».
- **Preuve** : « The range is 1 minute to 14 days. The default value is 4 days. » https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-configure-queue-parameters.html
- **Preuve** : « The ApproximateAgeOfOldestMessage metric indicates when the message moved to the dead-letter queue, not when the message was originally sent. » https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html
- **Preuve** : « For standard queues, the expiration of a message is always based on its original enqueue timestamp. » https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html
- **À contrôler aussi** (dead-letter queue + âge) : rien

### faq/messagerie/objects/Subscription

- **Constat** (misleading) : more : la phrase attribue le cas de la clé KMS à la politique de la file. Avec une file chiffrée par une clé KMS gérée par le client, c'est la politique de la clé qui doit autoriser SNS, en plus de celle de la file.
- **Correction proposée** : Écrire « c'est l'oubli classique, surtout entre comptes. Si la file est chiffrée avec une clé KMS, la politique de la clé doit aussi autoriser SNS ».
- **Preuve** : « HTTP(S) endpoints, email addresses, and AWS resources in other AWS accounts require confirmation of the subscription before they can receive messages. » https://docs.aws.amazon.com/sns/latest/dg/sns-create-subscribe-endpoint-to-topic.html
- **Preuve** : « you must set a policy on the queue that allows the Amazon SNS topic to perform the sqs:SendMessage action » https://docs.aws.amazon.com/sns/latest/dg/subscribe-sqs-queue-to-sns-topic.html
- **Preuve** : « the customer managed key associated with the Amazon SQS queue must have a policy statement that grants Amazon SNS service-principal access » https://docs.aws.amazon.com/sns/latest/dg/sns-enable-encryption-for-topic-sqs-queue-subscriptions.html
- **Preuve** : « When the delivery policy is exhausted, Amazon SNS stops retrying the delivery and discards the message—unless a dead-letter queue is attached to the subscription. » https://docs.aws.amazon.com/sns/latest/dg/sns-message-delivery-retries.html
- **À contrôler aussi** (KMS + politique de la file) : rien

### faq/messagerie/objects/Topic SNS

- **Constat** (wrong) : more : « SNS a un débit plus élevé » n'est pas vrai en général : à Francfort, le quota par défaut est de 1 500 messages par seconde pour un topic standard, contre 2 400 requêtes PutEvents pour EventBridge. « SNS ne garde pas les messages » oublie aussi les topics FIFO, qui archivent jusqu'à 365 jours.
- **Correction proposée** : Supprimer « SNS a un débit plus élevé » et écrire « Un topic standard ne garde pas les messages ».
- **Preuve** : « Europe (Frankfurt) Region 1,500 messages per second » https://docs.aws.amazon.com/general/latest/gr/sns.html
- **Preuve** : « eu-central-1: 2,400 per second eu-north-1: 600 per second » https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-quota.html
- **Preuve** : « Messages can be archived for a minimum of one day to a maximum of 365 days. » https://docs.aws.amazon.com/sns/latest/dg/message-archiving-and-replay-topic-owner.html
- **À contrôler aussi** (SNS + débit plus élevé) : rien

## À vérifier (0)


## Remarques sur des textes validés (17)

- faq/messagerie/architectures/Bus d'événements entre comptes : Le nouveau Custom Event Bus se partage aussi par AWS RAM, sans second bus.
- faq/messagerie/items/À quoi servent archive et replay ? : Vrai pour les bus à règles (Classic). Le nouveau Custom Event Bus garde lui-même les événements de 1 à 365 jours, sans archive.
- faq/messagerie/items/Comment garder l'ordre avec FIFO ? : Le choix du client ou du compte est un conseil déduit : AWS donne l'exemple de groupes par utilisateur.
- faq/messagerie/items/Comment recevoir des événements d'un SaaS ? : Le webhook vers une API reste possible, mais le nouveau Custom Event Bus d'EventBridge offre une source webhook native, avec une URL HTTPS gérée : l'API n'est plus nécessaire. La citation prouve ce webhook, pas l'étape API.
- faq/messagerie/items/SQS, SNS ou EventBridge ? : Le routage par règles vaut pour le bus par défaut et le Custom Event Bus - Classic. Le nouveau Custom Event Bus, conseillé par AWS pour les nouvelles applications, route vers des abonnés (subscribers) sans règles. « par filtrage » couvrirait les deux.
- faq/messagerie/numbers/La taille d'un message SNS par défaut. Elle peut être relevée. : Le plafond actuel est de 1 Mio, avec l'attribut MaximumMessageSize du topic. Au-delà de 256 Kio, le topic accepte au plus 100 abonnements.
- faq/messagerie/numbers/Le maximum par règle EventBridge. : Vrai pour le bus par défaut et le Custom Event Bus - Classic. Le nouveau Custom Event Bus n'a pas de règles : chaque abonné (subscriber) livre à une seule cible.
- faq/messagerie/objects/API destination : L’API peut aussi être privée (VPC ou sur site), via la connexion.
- faq/messagerie/objects/Archive EventBridge : Preuves faibles : l’exclusion des événements antérieurs se déduit de « incoming events », et « pas une base à interroger » de l’absence d’API de requête. Le nouveau Custom Event Bus garde les événements sans archive.
- faq/messagerie/objects/Delay queue : Un état Wait dépasse 15 minutes seulement dans un workflow Standard : Express est limité à cinq minutes.
- faq/messagerie/objects/Event pattern : « ni facturé à la cible » se déduit de la non-livraison, sans citation directe ; un événement personnalisé publié reste, lui, facturé à EventBridge même si aucune règle ne correspond.
- faq/messagerie/objects/EventBridge Pipes : Le bus visé doit être le bus par défaut ou un bus Classic : un pipe refuse le nouveau Custom Event Bus. Les sources citées figurent dans la liste de eb-pipes-event-source.html.
- faq/messagerie/objects/Message group ID : Un consommateur peut recevoir jusqu'à 10 messages du même groupe dans un seul lot ; la documentation dit pourtant « one at a time ».
- faq/messagerie/objects/Partner event source : Datadog, Auth0 et Shopify figurent dans la liste des partenaires de la page eb-saas. Nouveauté : le Custom Event Bus reçoit aussi des webhooks sans point d’accès à gérer (webhook event source).
- faq/messagerie/objects/Rule EventBridge : Vrai pour les règles (bus par défaut et Classic). Les abonnés du nouveau Custom Event Bus ont une seule cible et réessaient 300 secondes par défaut.
- faq/messagerie/objects/Schema registry : L’absence de refus est prouvée indirectement : AWS renvoie la validation à des bibliothèques tierces.
- faq/messagerie/objects/Target : Avec une DLQ, les échecs comptent dans DeadLetterInvocations et non dans FailedInvocations. Un nouveau Custom Event Bus ne peut pas être cible depuis une autre Région, et ses abonnés appellent une API AWS sans Lambda (universal targets).
