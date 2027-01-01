# Questions AWS : les 510 notées 5 ou 6

26 relecteurs, réponses à l'aveugle d'abord : 510 sur 510 conformes au corrigé. 460 questions justes, 50 corrigées, aucune clé fausse.
Les corrections ont été relues deux fois : 3 sur 50 ont été reprises.

## Première relecture

### Relecture du 2027-01-01

510 textes relus, 26 lots sur 26.

## Problèmes avec preuve retrouvée (50)

### d1-25

- **Constat** (wrong_explanation) : La clé est juste. L'explication de d dit qu'ECMP concerne les liens VPN/Connect : AWS le prend aussi en charge pour les attachements Direct Connect gateway. La vraie raison d'écarter d est qu'un attachement VPC ne prend pas en charge ECMP.
- **Correction proposée** : d | ECMP concerne les liens VPN/Connect et ne garantit pas la symétrie dans le VPC d'inspection. | Un attachement VPC ne prend pas en charge ECMP, et répartir les flux ne garantirait pas la symétrie dans le VPC d'inspection. | ECMP is about VPN/Connect links and does not guarantee symmetry in the inspection VPC. | A VPC attachment does not support ECMP, and spreading the flows would not guarantee symmetry in the inspection VPC.
- **Preuve** : « AWS Direct Connect Gateway attachments automatically support ECMP across multiple Direct Connect Gateway attachments when the network prefix, prefix length, and AS_PATH are exactly the same. » https://docs.aws.amazon.com/vpc/latest/tgw/how-transit-gateways-work.html
- **Preuve** : « VPC does not support ECMP since CIDR blocks cannot overlap. » https://docs.aws.amazon.com/vpc/latest/tgw/how-transit-gateways-work.html
- **Preuve** : « This ensures that the transit gateway uses the same Availability Zone for that VPC attachment for the lifetime of a flow of traffic between source and destination. » https://docs.aws.amazon.com/vpc/latest/tgw/how-transit-gateways-work.html
- **Preuve** : « If your VPC attachments span multiple Availability Zones and you require traffic between source and destination hosts to be routed through the same appliance for stateful inspection, enable appliance mode support for the VPC attachment in which the appliance is located. » https://docs.aws.amazon.com/vpc/latest/tgw/how-transit-gateways-work.html
- **Preuve** : « The appliance is a stateful appliance, therefore both the request and response traffic is inspected. » https://docs.aws.amazon.com/vpc/latest/tgw/how-transit-gateways-work.html
- **Preuve** : « network ACLs perform stateless filtering while security groups perform stateful filtering » https://aws.amazon.com/vpc/faqs/
- **Preuve** : « For the VPC attachment for VPC C, enable appliance mode support so that response traffic is routed to the same Availability Zone in VPC C as the source traffic. » https://docs.aws.amazon.com/vpc/latest/tgw/how-transit-gateways-work.html
- **À contrôler aussi** (ECMP + VPN/Connect) : rien
- **Réponse à l'aveugle** : a ; corrigé : a

### d1-37

- **Constat** (wrong_explanation) : La clé est juste. L'explication de d affirme que le partage Redshift donne accès aux enregistrements eux-mêmes : AWS permet de ne partager que des vues. Ce qui écarte d, c'est que croiser les clients demande de partager les lignes, pas seulement des comptages.
- **Correction proposée** : d | Le partage donne accès aux enregistrements eux-mêmes. | On peut ne partager que des vues, mais des comptages ne suffisent pas à croiser les clients : il faudrait partager les enregistrements. | Sharing gives access to the records themselves. | You can share views only, but counts are not enough to match the customers: you would have to share the records.
- **Preuve** : « These levels include databases, schemas, tables, views (including regular, late-binding, and materialized views), SQL user-defined functions (UDFs), and stored procedures. » https://docs.aws.amazon.com/redshift/latest/dg/datashare-overview.html
- **Preuve** : « On February 28, 2028, AWS will end support for AWS Data Exchange. » https://docs.aws.amazon.com/data-exchange/latest/userguide/what-is.html
- **Preuve** : « AWS Clean Rooms helps you and your partners analyze and collaborate on your collective datasets to gain new insights without revealing underlying data to one another. » https://docs.aws.amazon.com/clean-rooms/latest/userguide/what-is.html
- **Preuve** : « To be returned, a row must meet the specified minimum number of distinct values in each column specified in the aggregation constraint. » https://docs.aws.amazon.com/clean-rooms/latest/userguide/analysis-rules-aggregation.html
- **À contrôler aussi** (Redshift + partage + enregistrements) : rien
- **Remarque** : AWS Data Exchange n'accepte plus de nouveaux abonnés après le 15 janvier 2027 : l'option a pourra vieillir.
- **Réponse à l'aveugle** : b ; corrigé : b

### d1-46

- **Constat** (outdated) : Énoncé et idée à retenir : depuis septembre 2026, « Custom Event Bus » désigne aussi un nouveau type de bus, sans règles mais avec des abonnés. Une règle ne peut pas le viser dans une autre Région : EventBridge refuse. La clé b n'est juste que pour des bus Classic, ce que le texte ne dit pas.
- **Correction proposée** : stem | to a custom Amazon EventBridge event bus in eu-west-1 | to an Amazon EventBridge Custom Event Bus - Classic in eu-west-1
stem | The audit team manages its own rules and targets in its Region. | The audit team manages its own rules and targets on a Classic event bus in its Region.
takeaway | une règle dont la cible est un autre bus. | une règle dont la cible est un autre bus. Entre Régions, cette cible ne peut pas être un nouveau Custom Event Bus : il faut un bus Classic. | a rule whose target is another bus. | a rule whose target is another bus. Between Regions, this target cannot be a new Custom Event Bus: use a Classic bus.
- **Preuve** : « A Custom Event Bus - Classic rule can't target a Custom Event Bus in a different Region, and EventBridge rejects the request. » https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-custom-bus-target-bus.html
- **Preuve** : « To send events across Regions to a Custom Event Bus, set the rule's target to a Custom Event Bus - Classic in the destination Region » https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-custom-bus-target-bus.html
- **Preuve** : « EventBridge also offers the Custom Event Bus, which routes events to subscribers that consumers create themselves and retains events for replay. » https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-event-bus.html
- **Preuve** : « you can replay events only to the same event bus that emitted the events » https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-replay-archived-event.html
- **À contrôler aussi** (EventBridge + bus + Région) : faq/messagerie/objects/Target ; faq/messagerie/objects/EventBridge global endpoint
- **Remarque** : Avec des bus Classic, la clé b reste la seule bonne réponse. Les explications a, b, c et d sont justes.
- **Réponse à l'aveugle** : b ; corrigé : b

### d1-67

- **Constat** (outdated) : Explication d : « IPAM ne remplit pas les règles de security groups » est dépassé. IPAM peut maintenant remplir une prefix list tout seul, et les règles qui la citent suivent. La clé reste bonne : un pool IPAM ne se choisit pas comme source d'une règle.
- **Correction proposée** : d | IPAM distribue les adresses des VPC. Il ne remplit pas les règles de security groups. | Un pool IPAM ne se choisit pas comme source d'une règle : la règle doit citer une prefix list. | IPAM hands out VPC addresses. It does not fill in security group rules. | An IPAM pool cannot be selected as the source of a rule: the rule must reference a prefix list.
- **Preuve** : « IPAM solves this by letting you create rules that automatically populate prefix lists. » https://docs.aws.amazon.com/vpc/latest/ipam/automate-prefix-list-updates.html
- **Preuve** : « so when you add new production VPCs, they're automatically allowed in your security group rules » https://docs.aws.amazon.com/vpc/latest/ipam/automate-prefix-list-updates.html
- **Preuve** : « Consumers with whom a prefix list has been shared can view the prefix list and its entries, and they can reference the prefix list in their AWS resources. » https://docs.aws.amazon.com/vpc/latest/userguide/sharing-managed-prefix-lists.html
- **Preuve** : « You can reference a prefix list in your transit gateway route table. » https://docs.aws.amazon.com/vpc/latest/tgw/create-prefix-list-reference.html
- **À contrôler aussi** (IPAM + security groups) : rien
- **Remarque** : Le non-partage d'une network ACL par AWS RAM se déduit de son absence dans la liste officielle des ressources partageables (docs.aws.amazon.com/ram/latest/userguide/shareable.html) ; aucune phrase ne le dit.
- **Réponse à l'aveugle** : a ; corrigé : a

### d1-75

- **Constat** (wrong_answer) : Option a : une seule politique AWS WAF de Firewall Manager ne peut pas couvrir à la fois les load balancers et les distributions CloudFront. Il en faut une « Global » pour CloudFront et une par Région pour les load balancers. La correction met l'option au pluriel : la clé reste a.
- **Correction proposée** : texte_a | Create an AWS WAF policy for the organization | Create AWS WAF policies for the organization
a | y compris sur les futures ressources. | y compris sur les futures ressources. Il faut une politique pour CloudFront et une par Région pour les load balancers. | including to future resources. | including to future resources. You need one policy for CloudFront and one per Region for the load balancers.
- **Preuve** : « To protect Amazon CloudFront distributions, choose Global. » https://docs.aws.amazon.com/waf/latest/developerguide/create-policy.html
- **Preuve** : « To protect resources in multiple Regions (other than CloudFront distributions), you must create separate Firewall Manager policies for each Region. » https://docs.aws.amazon.com/waf/latest/developerguide/create-policy.html
- **Preuve** : « individual accounts can manage their own rules and rule groups, in addition to the rule groups that you define in the Firewall Manager policy » https://docs.aws.amazon.com/waf/latest/developerguide/waf-policies.html
- **À contrôler aussi** (Firewall Manager + CloudFront + policy) : rien
- **Réponse à l'aveugle** : a ; corrigé : a

### d1-82

- **Constat** (wrong_explanation) : Champ twist : Direct Connect ne garantit pas la latence. AWS parle seulement d'un réseau plus régulier, « dans beaucoup de cas », et son SLA ne porte que sur la disponibilité.
- **Correction proposée** : twist | Et si la latence devait être garantie et stable ? | Et s'il fallait éviter internet pour une latence plus stable ? | What if latency had to be guaranteed and steady? | What if you had to avoid the internet for steadier latency?
- **Preuve** : « In many circumstances, private network connections can reduce costs, increase bandwidth, and provide a more consistent network experience than internet-based connections. » https://aws.amazon.com/directconnect/faqs/
- **Preuve** : « AWS will use commercially reasonable efforts to make each Connection available with a Single Connection Uptime Percentage » https://aws.amazon.com/directconnect/sla/
- **Preuve** : « Acceleration is only supported for Site-to-Site VPN connections that are attached to a transit gateway. » https://docs.aws.amazon.com/vpn/latest/s2svpn/accelerated-vpn.html
- **Preuve** : « ECMP is not supported for Site-to-Site VPN connections on a virtual private gateway. » https://docs.aws.amazon.com/vpn/latest/s2svpn/vpn-route-priority.html
- **À contrôler aussi** (Direct Connect + latence + garantie) : rien
- **Réponse à l'aveugle** : d ; corrigé : d

### d2-08

- **Constat** (outdated) : Explication c : Client VPN « vérifie à la connexion et non à chaque requête » est périmé. Il sait maintenant contrôler l'état de l'appareil à la connexion, puis toutes les 5 minutes. La clé reste bonne : ce n'est pas à chaque requête.
- **Correction proposée** : c | C'est encore un VPN, qui vérifie à la connexion et non à chaque requête. | C'est encore un VPN. Même avec le contrôle de l'appareil, il vérifie à la connexion puis toutes les 5 minutes, pas à chaque requête. | It is still a VPN, which checks at sign-in and not on every request. | It is still a VPN. Even with device posture, it checks at connection and then every 5 minutes, not on every request.
- **Preuve** : « Client VPN evaluates the token against this policy each time a device connects, and again every 5 minutes for the life of the session. » https://docs.aws.amazon.com/vpn/latest/clientvpn-admin/device-posture.html
- **Preuve** : « Verified Access evaluates each application request and helps ensure that users can access each application only when they meet the specified security requirements. » https://docs.aws.amazon.com/verified-access/latest/ug/what-is-verified-access.html
- **À contrôler aussi** (Client VPN + connexion) : d2-50 ; faq/hybride/objects/Client VPN endpoint
- **Réponse à l'aveugle** : a ; corrigé : a

### d2-10

- **Constat** (wrong_explanation) : Explication c : « Sans autorisation dans la politique de clé, aucun compte externe ne peut utiliser la clé » est trop absolu. Un octroi (grant) KMS peut aussi autoriser un rôle d'un autre compte. La clé reste bonne.
- **Correction proposée** : c | Sans autorisation dans la politique de clé, aucun compte externe ne peut utiliser la clé. | La politique de clé du compte A doit autoriser le rôle du compte B : la politique IAM de B ne suffit pas seule. | Without permission in the key policy, no external account can use the key. | The key policy in account A must allow the role in account B: the IAM policy in B is not enough alone.
- **Preuve** : « The principals can be identities in your own AWS account or identities in a different account or organization. » https://docs.aws.amazon.com/kms/latest/developerguide/grants.html
- **Preuve** : « Neither the key policy nor the IAM policy alone is sufficient—you must change both. » https://docs.aws.amazon.com/kms/latest/developerguide/key-policy-modifying-external-accounts.html
- **À contrôler aussi** (politique de clé + aucun compte) : rien
- **Remarque** : Deux pages AWS divergent : https://docs.aws.amazon.com/kms/latest/developerguide/key-policy-modifying-external-accounts.html dit qu'il faut la politique de clé et la politique IAM, https://docs.aws.amazon.com/kms/latest/developerguide/grants.html permet aussi un grant vers un autre compte.
- **Réponse à l'aveugle** : c,d ; corrigé : c,d

### d2-13

- **Constat** (wrong_explanation) : Explication a : « Processus manuel » est faux. L'option décrit une fonction de rotation, que Secrets Manager lance automatiquement selon un calendrier. Le vrai défaut est le code à écrire et maintenir, et l'absence d'intégration avec ALB et CloudFront.
- **Correction proposée** : a | Processus manuel, et les ALB | Il faut écrire et maintenir du code, et les ALB | A manual process, and ALB | You have to write and maintain code, and ALB
- **Preuve** : « To rotate a secret, Secrets Manager calls a Lambda function according to the rotation schedule you set up. » https://docs.aws.amazon.com/secretsmanager/latest/userguide/rotate-secrets_lambda.html
- **Preuve** : « ACM automatically renews your certificate as long as the certificate is in use and your CNAME record remains in place. » https://docs.aws.amazon.com/acm/latest/userguide/dns-validation.html
- **Preuve** : « Throughout 2027, AWS Certificate Manager will deprecate email validation for new public certificates and renewals. » https://docs.aws.amazon.com/acm/latest/userguide/email-validation.html
- **À contrôler aussi** (Secrets Manager + Processus manuel) : rien
- **Réponse à l'aveugle** : c ; corrigé : c

### d2-32

- **Constat** (wrong_explanation) : Explication c : l'abonnement à Shield Advanced ne suffit pas pour joindre l'équipe de réponse (SRT). Il faut aussi un plan de support Business ou Enterprise. La clé reste bonne.
- **Correction proposée** : c | Il donne accès à l'équipe de réponse d'AWS et à une protection des coûts liés à une attaque. | Il donne accès à l'équipe de réponse d'AWS, avec un plan de support Business ou Enterprise, et à une protection des coûts liés à une attaque. | It gives access to the AWS response team and to protection against attack-related costs. | It gives access to the AWS response team, with a Business or Enterprise support plan, and to protection against attack-related costs.
- **Preuve** : « To use the services of the Shield Response Team (SRT), you must be subscribed to the Business Support plan or the Enterprise Support plan. » https://docs.aws.amazon.com/waf/latest/developerguide/ddos-srt-support.html
- **Preuve** : « instances that were created by an auto-scaling policy in response to the attack » https://docs.aws.amazon.com/waf/latest/developerguide/ddos-request-service-credit.html
- **Preuve** : « AWS strongly recommends protecting against HTTP request floods by using rate-based rules in AWS WAF » https://docs.aws.amazon.com/whitepapers/latest/aws-best-practices-ddos-resiliency/aws-waf-rate-based-rules.html
- **À contrôler aussi** (Shield Advanced + équipe) : faq/cloudfront/items/Quand payer pour Shield Advanced ? ; faq/cloudfront/objects/Shield Advanced protection
- **Réponse à l'aveugle** : c,d ; corrigé : c,d

### d2-34

- **Constat** (wrong_explanation) : Explication a : les trois politiques ne s'appliquent pas toutes en entrée et en sortie. Le contrôle d'ancrage contextuel note seulement la réponse du modèle. La clé reste bonne.
- **Correction proposée** : a | Les trois besoins correspondent à trois politiques des Guardrails, appliquées en entrée et en sortie. | Les trois besoins correspondent à trois politiques des Guardrails. Sujets interdits et données sensibles sont contrôlés en entrée et en sortie, l'ancrage sur la réponse seulement. | The three needs match three Guardrails policies, applied on input and output. | The three needs match three Guardrails policies. Denied topics and sensitive data are checked on input and output, grounding on the response only.
- **Preuve** : « Contextual grounding checks generate a grounding score and a relevance score for each model response, based on the grounding source and user query that you provide. » https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-contextual-grounding-check.html
- **Preuve** : « Sensitive information filter policies can anonymize or redact information from model requests or responses. » https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-sensitive-filters.html
- **Preuve** : « A banking application to help block user queries or model responses associated with seeking or providing illegal investment advice. » https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails.html
- **À contrôler aussi** (Guardrails + ancrage + entrée) : rien
- **Remarque** : Pour un chatbot, le niveau Standard de l'ancrage contextuel est nécessaire : la page guardrails-contextual-grounding-check.html dit que le niveau Classic ne prend pas en charge les usages conversationnels. L'énoncé ne précise pas le niveau ; la clé reste la meilleure.
- **Réponse à l'aveugle** : a ; corrigé : a

### d2-38

- **Constat** (wrong_answer) : Option a : elle refuse seulement les envois qui précisent une autre clé KMS. Un envoi avec l'en-tête SSE-S3 (AES256) ne précise aucune clé KMS : pris au mot, ce refus le laisse passer et l'objet n'est pas chiffré avec la clé exigée. L'option est corrigée pour que la clé (a, d) respecte « all objects ».
- **Correction proposée** : texte_a | that denies uploads that specify a different KMS key. | that denies uploads that specify a different KMS key or another encryption type.
a | le refus bloque ceux qui demandent une autre clé. | le refus bloque ceux qui demandent une autre clé ou un autre chiffrement. | the deny blocks those that ask for another key. | the deny blocks those that ask for another key or another encryption type.
takeaway | chiffrement par défaut + refus des autres clés. | chiffrement par défaut + refus des autres clés et des autres chiffrements. | default encryption + deny other keys. | default encryption + deny other keys and other encryption types.
- **Preuve** : « If your PUT request headers include encryption information, Amazon S3 uses the encryption information from the PUT request to encrypt objects before storing them in Amazon S3. » https://docs.aws.amazon.com/AmazonS3/latest/userguide/default-bucket-encryption.html
- **Preuve** : « If your PUT request headers don't include encryption information, Amazon S3 uses the bucket’s default encryption settings to encrypt the objects. » https://docs.aws.amazon.com/AmazonS3/latest/userguide/default-bucket-encryption.html
- **À contrôler aussi** (chiffrement par défaut + autre clé) : rien
- **Remarque** : La clé reste a et d. En pratique, un refus écrit avec StringNotEquals sur l'identifiant de clé peut aussi bloquer SSE-S3, mais l'option ne le dit pas.
- **Réponse à l'aveugle** : a,d ; corrigé : a,d

### d2-46

- **Constat** (wrong_explanation) : Explication b : elle dit que l'option ne couvre ni les images ni les fonctions, alors que l'option ajoute les scanners à leurs pipelines. Le vrai défaut est qu'une image ou une fonction déjà déployée n'est plus analysée quand une nouvelle faille est publiée.
- **Correction proposée** : b | À maintenir soi-même, sans couvrir images et fonctions. | À maintenir soi-même, et une image ou une fonction déjà livrée n'est plus analysée à la publication d'une faille. | You maintain it yourself, and it covers neither images nor functions. | You maintain it yourself, and an image or function already released is not scanned again when a vulnerability is published.
- **Preuve** : « If you configure your repository for on push scanning, images are only scanned when you push them. » https://docs.aws.amazon.com/inspector/latest/user/scanning-ecr.html
- **Preuve** : « Whenever Amazon Inspector adds a new common vulnerabilities and exposures (CVE) item to its database, and that CVE is relevant to your function. » https://docs.aws.amazon.com/inspector/latest/user/scanning-lambda.html
- **Preuve** : « Amazon Inspector discovers and scans Amazon EC2 instances, container images in Amazon ECR, and Lambda functions. » https://docs.aws.amazon.com/inspector/latest/user/what-is-inspector.html
- **Preuve** : « The Automatically activate Inspector for new member accounts setting activates Amazon Inspector for all future members of your organization. » https://docs.aws.amazon.com/inspector/latest/user/adding-member-accounts.html
- **À contrôler aussi** (scanners + pipelines) : rien
- **Remarque** : La clé (c) est juste.
- **Réponse à l'aveugle** : c ; corrigé : c

### d2-60

- **Constat** (wrong_explanation) : Explication d : « Une autorisation KMS vise un principal IAM » est trop étroit. Le bénéficiaire peut aussi être un service AWS (GranteeServicePrincipal). Un bucket reste impossible, la clé b est juste.
- **Correction proposée** : d | Une autorisation KMS vise un principal IAM, pas un bucket. | Une autorisation KMS vise une identité IAM ou un service AWS, pas un bucket. | A KMS grant is for an IAM principal, not for a bucket. | A KMS grant is for an IAM identity or an AWS service, not for a bucket.
- **Preuve** : « Each grant has one grantee, which can be either a grantee principal (an AWS IAM identity) or a grantee service principal (an AWS service principal). » https://docs.aws.amazon.com/kms/latest/developerguide/grants.html
- **Preuve** : « It contains an additional AWS KMS condition key (kms:ViaService) to further limit the permissions by only allowing requests that come through Amazon EBS. » https://docs.aws.amazon.com/kms/latest/developerguide/conditions-kms.html
- **Preuve** : « This is because the source VPC endpoint of the initial request is not preserved. » https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_condition-keys.html
- **À contrôler aussi** (grant + principal IAM) : rien
- **Réponse à l'aveugle** : b ; corrigé : b

### d2-72

- **Constat** (wrong_explanation) : Explication d : « ne s'applique pas » est faux. La politique du bucket ne peut pas donner accès aux objets d'un autre propriétaire, mais elle peut refuser l'accès à tous les objets. La clé c est juste.
- **Correction proposée** : d | Une politique de bucket ne s'applique pas aux objets d'un autre propriétaire quand les ACL sont actives. | Une politique de bucket ne peut pas donner accès aux objets d'un autre propriétaire quand les ACL sont actives. | A bucket policy does not apply to objects of another owner while ACLs are active. | A bucket policy cannot give access to objects of another owner while ACLs are active.
- **Preuve** : « The bucket owner can deny access to any objects, or delete any objects in the bucket, regardless of who owns them. » https://docs.aws.amazon.com/AmazonS3/latest/userguide/access-policy-language-overview.html
- **Preuve** : « Objects owned by other accounts use ACLs for permissions, so you can't use policies to grant permissions to these objects. » https://docs.aws.amazon.com/AmazonS3/latest/userguide/about-object-ownership.html
- **Preuve** : « ACLs are disabled, and the bucket owner automatically owns and has full control over every object in the bucket. » https://docs.aws.amazon.com/AmazonS3/latest/userguide/about-object-ownership.html
- **À contrôler aussi** (politique de bucket + autre propriétaire) : rien
- **Réponse à l'aveugle** : c ; corrigé : c

### d3-11

- **Constat** (ambiguous) : Énoncé : il demande seulement de « lower » les frais de traitement. Or PrivateLink (option c) les baisse aussi, à 0,01 $ par Go contre 0,02 $ pour Transit Gateway, sans toucher aux autres VPC. Demander de supprimer ces frais rend le peering (a) seul juste.
- **Correction proposée** : stem | wants to lower the data processing charges for this flow | wants to stop paying data processing charges for this flow
- **Preuve** : « The Transit Gateway Data Processing will result in a charge of $0.02. » https://aws.amazon.com/transit-gateway/pricing/
- **Preuve** : « You are billed for 5 GB data processed through the endpoint at $0.01 per GB. » https://aws.amazon.com/privatelink/pricing/
- **Preuve** : « Charges apply for data transfer over VPC peering connections that cross Availability Zones and Regions. » https://docs.aws.amazon.com/vpc/latest/peering/what-is-vpc-peering.html
- **Preuve** : « Charges apply for data transfer over VPC peering connections that cross Availability Zones and Regions. » https://docs.aws.amazon.com/vpc/latest/peering/what-is-vpc-peering.html
- **Preuve** : « You are also billed per GB of data processed. » https://docs.aws.amazon.com/vpc/latest/privatelink/privatelink-access-aws-services.html
- **À contrôler aussi** (Transit Gateway + PrivateLink + lower) : rien
- **Remarque** : Le reste des explications est juste. Les prix cités sont ceux des exemples en Régions américaines.
- **Réponse à l'aveugle** : a ; corrigé : a

### d3-13

- **Constat** (wrong_explanation) : Explication c : elle affirme qu'il y aurait un engagement. Provisioned Throughput existe aussi sans engagement de durée, pour certains modèles. Ce qui élimine c, c'est la capacité à acheter et le routage à construire. La clé reste juste.
- **Correction proposée** : c | Il y aurait un engagement et un routage à construire. | Il faudrait acheter de la capacité dédiée et construire le routage. | There would be a commitment and routing to build. | You would have to buy dedicated capacity and build the routing.
- **Preuve** : « No commitment – You can delete the Provisioned Throughput at any time. » https://docs.aws.amazon.com/bedrock/latest/userguide/prov-throughput.html
- **Preuve** : « To see the base models for which you can purchase Provisioned Throughput without commitment, see the supported models documentation. » https://docs.aws.amazon.com/bedrock/latest/userguide/prov-thru-purchase.html
- **Preuve** : « You save approximately 10% on both input and output token pricing compared to geographic cross-Region inference. » https://docs.aws.amazon.com/bedrock/latest/userguide/global-cross-region-inference.html
- **Preuve** : « Choose Geographic cross-Region inference when you have data residency requirements and need to ensure data processing remains within specific geographic boundaries. » https://docs.aws.amazon.com/bedrock/latest/userguide/cross-region-inference.html
- **Preuve** : « There's no additional routing cost for using cross-Region inference. » https://docs.aws.amazon.com/bedrock/latest/userguide/cross-region-inference.html
- **Preuve** : « The price is calculated based on the Region from which you call an inference profile. » https://docs.aws.amazon.com/bedrock/latest/userguide/cross-region-inference.html
- **À contrôler aussi** (Provisioned Throughput + engagement) : faq/bedrock/objects/Provisioned Throughput
- **Réponse à l'aveugle** : a ; corrigé : a

### d4-03

- **Constat** (wrong_explanation) : Explication `e` : « une partie reste toujours à la main » est trop absolu. AWS présente le travail manuel comme un cas possible (« si » le schéma ne peut pas être converti), que l'IA générative réduit encore. La clé est juste.
- **Correction proposée** : e | et une partie reste toujours à la main. | et une partie reste souvent à faire à la main. | and part of it always stays manual. | and part of it often stays manual.
- **Preuve** : « If schema from your source database can't be converted automatically, AWS SCT provides guidance on how you can create equivalent schema in your target Amazon RDS database. » https://docs.aws.amazon.com/SchemaConversionTool/latest/userguide/CHAP_Welcome.html
- **Preuve** : « When the rules can't fully convert an object, DMS Schema Conversion can use generative AI to convert more of it, so you have less to finish manually. » https://docs.aws.amazon.com/dms/latest/userguide/CHAP_SchemaConversion.html
- **Preuve** : « The task migrates existing data and then updates the target database based on changes to the source database. » https://docs.aws.amazon.com/dms/latest/userguide/CHAP_Task.CDC.html
- **À contrôler aussi** (convert + toujours + main) : d2-68 ; e1-06 ; e1-17 ; e1-54 ; e4-04
- **Remarque** : Erreur légère : un mot absolu, pas une erreur de fond.
- **Réponse à l'aveugle** : b,e ; corrigé : b,e

### d4-13

- **Constat** (wrong_explanation) : Explication c : elle dit que les vérifications Trusted Advisor sont « sans lien » avec les objectifs par application. Or la catégorie tolérance aux pannes contient une vérification qui signale les applications hors de leurs RTO et RPO, mais seulement si Resilience Hub les évalue déjà. La clé reste bonne.
- **Correction proposée** : c | Des vérifications utiles, mais sans lien avec tes objectifs par application. | Des vérifications utiles, mais elles ne connaissent tes objectifs par application que si Resilience Hub les évalue déjà. | Useful checks, but unrelated to your objectives per application. | Useful checks, but they know your objectives per application only if Resilience Hub already assesses them.
- **Preuve** : « Checks Resilience Hub for applications that don't meet the recovery time objective (RTO) and recovery point objective (RPO) that the policy defines. » https://docs.aws.amazon.com/awssupport/latest/user/fault-tolerance-checks.html
- **Preuve** : « AWS Resilience Hub allows you to setup scheduled assessments and drift notification for assessing your application daily and getting notified when a drift is detected. » https://docs.aws.amazon.com/resilience-hub/latest/userguide/scheduled-assessment.html
- **Preuve** : « The assessment evaluates your application configuration against the resiliency policy and reports if your RTO and RPO targets can be met. » https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/rel_backing_up_data_periodic_recovery_testing_data.html
- **Preuve** : « When you create a resiliency policy, you define the target objectives: recovery time objective (RTO) and recovery point objective (RPO). » https://docs.aws.amazon.com/resilience-hub/latest/userguide/resiliency-policies.html
- **Preuve** : « Amazon Inspector scans instances for package vulnerabilities and network reachability issues to produce findings. » https://docs.aws.amazon.com/inspector/latest/user/scanning-ec2.html
- **À contrôler aussi** (Trusted Advisor + RTO) : e2-12
- **Réponse à l'aveugle** : a ; corrigé : a

### d4-18

- **Constat** (wrong_answer) : Énoncé : l'application utilise « Amazon RDS Multi-AZ », et l'expérience doit toucher toutes les ressources de la zone. Or l'action RDS du scénario FIS ne vise que des clusters, pas une instance Multi-AZ, et le cluster RDS à deux secours lisibles n'est pas pris en charge. Avec Aurora, la clé respecte toutes les contraintes.
- **Correction proposée** : stem | Amazon RDS Multi-AZ | Amazon Aurora
- **Preuve** : « This action targets RDS clusters. By default, it targets clusters with a tag named AzImpairmentPower with a value of DisruptRds. » https://docs.aws.amazon.com/fis/latest/userguide/az-availability-scenario.html
- **Preuve** : « Amazon RDS Multi-AZ with two readable standby DB instances is not supported. » https://docs.aws.amazon.com/fis/latest/userguide/az-availability-scenario.html
- **Preuve** : « AZ Availability: Power Interruption includes aws:ec2:stop-instances to stop all instances in the affected AZ for the interruption duration. » https://docs.aws.amazon.com/fis/latest/userguide/az-availability-scenario.html
- **Preuve** : « AWS FIS provides templates that generate disruptions, and the controls and guardrails that you need to run experiments in production, such as automatically rolling back or stopping the experiment if specific conditions are met. » https://docs.aws.amazon.com/fis/latest/userguide/what-is.html
- **Preuve** : « A stop condition is a mechanism to stop an experiment if it reaches a threshold that you define as an Amazon CloudWatch alarm. » https://docs.aws.amazon.com/fis/latest/userguide/what-is.html
- **À contrôler aussi** (Power Interruption + RDS Multi-AZ) : rien
- **Remarque** : La coupure réseau de 2 minutes du scénario peut aussi provoquer la bascule d'une instance Multi-AZ, mais la page FIS ne le promet pas.
- **Réponse à l'aveugle** : a ; corrigé : a

### d4-36

- **Constat** (wrong_explanation) : Clé juste. `twist` dit en français « restaurer un clone » et en anglais « restore a copy » : un clone part des données actuelles, donc déjà abîmées. `takeaway` propose aussi le clone pour réparer une erreur, avec le même défaut.
- **Correction proposée** : twist | restaurer un clone et recopier la table | restaurer une copie d'avant l'erreur et recopier la table | restore a copy and copy the table back | restore a copy from before the error and copy the table back
takeaway | Ailleurs : restauration ou clone. | Ailleurs : restauration vers un nouveau cluster ou une nouvelle instance. | Elsewhere: restore or clone. | Elsewhere: restore to a new cluster or instance.
- **Preuve** : « By using Aurora cloning, you can create a new cluster that initially shares the same data pages as the original, but is a separate and independent volume. » https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/Aurora.Managing.Clone.html
- **Preuve** : « Restoring a DB cluster to a point in time launches a new DB cluster and restores it from backup data or a DB cluster snapshot, which can take hours. » https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/AuroraMySQL.Managing.Backtrack.html
- **Preuve** : « Backtracking a DB cluster doesn't require a new DB cluster and rewinds the DB cluster in minutes. » https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/AuroraMySQL.Managing.Backtrack.html
- **Preuve** : « The limit for a backtrack window is 72 hours. » https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/AuroraMySQL.Managing.Backtrack.html
- **Preuve** : « Aurora replicates data to the secondary AWS Regions using dedicated infrastructure, with latency typically under a second. » https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-global-database.html
- **À contrôler aussi** (Aurora + clone + erreur) : rien
- **Réponse à l'aveugle** : a ; corrigé : a

### d4-42

- **Constat** (wrong_explanation) : Clé juste. L'explication c dit que les copies protégées disparaîtraient sans versioning. Or le versioning ne peut qu'être suspendu, et les versions déjà présentes ne changent pas.
- **Correction proposée** : c | et les copies protégées disparaîtraient | et un bucket versionné peut seulement le suspendre | and the protected copies would disappear | and a versioned bucket can only suspend it
- **Preuve** : « When you suspend versioning, existing objects in your bucket do not change. » https://docs.aws.amazon.com/AmazonS3/latest/userguide/Versioning.html
- **Preuve** : « After you version-enable a bucket, it can never return to an unversioned state. » https://docs.aws.amazon.com/AmazonS3/latest/userguide/Versioning.html
- **Preuve** : « Both source and destination buckets must have versioning enabled. » https://docs.aws.amazon.com/AmazonS3/latest/userguide/replication-requirements.html
- **Preuve** : « In other words, it doesn't delete the same object version from the destination buckets. » https://docs.aws.amazon.com/AmazonS3/latest/userguide/replication-what-is-isnot-replicated.html
- **Preuve** : « Delete marker replication isn't supported for tag-based replication rules, including rules that exclude objects by tag. » https://docs.aws.amazon.com/AmazonS3/latest/userguide/delete-marker-replication.html
- **À contrôler aussi** (versioning + disparaîtraient) : rien
- **Réponse à l'aveugle** : b ; corrigé : b

### d5-02

- **Constat** (outdated) : Clé juste. L'explication e dit que le Hook ne voit que CloudFormation. Les Hooks contrôlent aussi les ressources créées par Cloud Control API.
- **Correction proposée** : e | Le Hook ne voit que CloudFormation. | Le Hook ne voit que CloudFormation et Cloud Control API. | The Hook only sees CloudFormation. | The Hook only sees CloudFormation and Cloud Control API.
- **Preuve** : « Additionally, Hooks can be invoked immediately before the Cloud Control API creates, update, or deletes specific resources. » https://docs.aws.amazon.com/cloudformation-cli/latest/hooks-userguide/hooks-concepts.html
- **Preuve** : « A Hook contains code that is invoked immediately before CloudFormation creates, updates, or deletes stacks or specific resources. » https://docs.aws.amazon.com/cloudformation-cli/latest/hooks-userguide/hooks-concepts.html
- **Preuve** : « You can restrict the ability of users from creating unencrypted RDS instances through the use of conditionals in SCPs. » https://aws.amazon.com/blogs/mt/identity-guide-preventive-controls-with-aws-identity-scps/
- **À contrôler aussi** (Hook + que CloudFormation) : faq/organizations/objects/Proactive control ; faq/cloudformation/objects/CloudFormation Hook
- **Réponse à l'aveugle** : b,e ; corrigé : b,e

### d5-10

- **Constat** (wrong_explanation) : Champ b : l'analyse de base ne se limite pas à l'envoi suivant. On peut aussi la lancer à la main sur une image déjà envoyée. La clé reste bonne.
- **Correction proposée** : b | et ne revoit l'image qu'à l'envoi suivant. | et ne revoit pas l'image d'elle-même après l'envoi : il faut la renvoyer ou lancer l'analyse à la main. | and only looks at the image again at the next push. | and does not look at the image again by itself after the push: you must push it again or start the scan by hand.
takeaway | Basic = OS, à l'envoi. | Basic = OS, à l'envoi ou à la main. | Basic = OS, on push. | Basic = OS, on push or by hand.
- **Preuve** : « With basic scanning, you configure your repositories to scan on push or you can perform manual scans and Amazon ECR provides a list of scan findings. » https://docs.aws.amazon.com/AmazonECR/latest/userguide/image-scanning.html
- **Preuve** : « The 24 hours includes the initial scan on push, if configured, and any manual scans. » https://docs.aws.amazon.com/AmazonECR/latest/userguide/image-scanning-basic.html
- **Preuve** : « Whenever Amazon Inspector adds a new common vulnerabilities and exposures (CVE) item to its database, and that CVE is relevant to that container image (continuous scanning only). » https://docs.aws.amazon.com/inspector/latest/user/scanning-ecr.html
- **Preuve** : « Your container images are scanned for both operating systems and programming language package vulnerabilities. » https://docs.aws.amazon.com/AmazonECR/latest/userguide/image-scanning-enhanced.html
- **À contrôler aussi** (ECR + analyse de base) : rien
- **Réponse à l'aveugle** : a,d ; corrigé : a,d

### d5-14

- **Constat** (wrong_explanation) : Champ e : « on ne modifie jamais une instance en marche » est faux. L'instance refresh a aussi une stratégie qui change seulement le volume racine, sans terminer l'instance. La clé reste bonne.
- **Correction proposée** : e | L'instance refresh remplace les instances par vagues avec la nouvelle AMI : on ne modifie jamais une instance en marche. | Par défaut, l'instance refresh remplace les instances par vagues avec la nouvelle AMI, au lieu de modifier celles qui tournent. | Instance refresh replaces the instances in waves with the new AMI: a running instance is never modified. | By default, instance refresh replaces the instances in waves with the new AMI, instead of modifying the running ones.
- **Preuve** : « Updates instances by replacing only the root volume without terminating the instance. » https://docs.aws.amazon.com/autoscaling/ec2/userguide/instance-refresh-overview.html
- **Preuve** : « Terminates instances and launches new ones in batches according to your preferences. » https://docs.aws.amazon.com/autoscaling/ec2/userguide/instance-refresh-overview.html
- **Preuve** : « EC2 Image Builder has two runtime stages: build and test. » https://docs.aws.amazon.com/imagebuilder/latest/userguide/what-is-image-builder.html
- **Preuve** : « An AMI is a pre-configured virtual machine image that contains the operating system (OS) and preinstalled software to deploy EC2 instances. » https://docs.aws.amazon.com/imagebuilder/latest/userguide/what-is-image-builder.html
- **À contrôler aussi** (instance refresh + jamais) : rien
- **Réponse à l'aveugle** : b,e ; corrigé : b,e

### d5-26

- **Constat** (ambiguous) : Option b et son explication : par défaut, Run Command vise au plus 50 serveurs à la fois et s'arrête après la première erreur. Les 400 ne sont donc pas touchés ensemble, et l'option b se défend. On précise la simultanéité dans l'option pour que c soit la seule bonne réponse. Champ twist : avec des cibles, chaque serveur a sa propre automatisation, donc l'approbation se fait par serveur et non par lot.
- **Correction proposée** : texte_b | with Systems Manager Run Command, and increase | with Systems Manager Run Command and a maximum concurrency of 100%, and increase
b | Les 400 serveurs seraient touchés en même temps. | Avec une simultanéité de 100 %, les 400 serveurs pourraient redémarrer en même temps. | All 400 servers would be hit at the same time. | With a concurrency of 100%, all 400 servers could restart at the same time.
twist | avant chaque lot ? | avant le redémarrage de chaque serveur ? | before each batch? | before each server restarts?
- **Preuve** : « You can specify a number such as 10 or a percentage such as 10%. The default value is 50. » https://docs.aws.amazon.com/systems-manager/latest/APIReference/API_SendCommand.html
- **Preuve** : « You can specify a number like 10 or a percentage like 10%. The default value is 0. » https://docs.aws.amazon.com/systems-manager/latest/APIReference/API_SendCommand.html
- **Preuve** : « When you run an automation that uses a target, AWS Systems Manager creates a child automation for each target. » https://docs.aws.amazon.com/systems-manager/latest/userguide/running-automations-map-targets.html
- **Preuve** : « Temporarily pauses an automation until designated principals either approve or reject the action. » https://docs.aws.amazon.com/systems-manager/latest/userguide/automation-action-approve.html
- **Preuve** : « You can specify either an absolute number of managed nodes, for example 10, or a percentage of the target set, for example 10%. » https://docs.aws.amazon.com/systems-manager/latest/userguide/send-commands-multiple.html
- **Preuve** : « Automation includes features, like rate controls, that allow you to control the deployment of an automation across your fleet by specifying a concurrency value and an error threshold. » https://docs.aws.amazon.com/systems-manager/latest/userguide/systems-manager-automation.html
- **Preuve** : « Use an error threshold to specify how many automations are allowed to fail before AWS Systems Manager stops sending the automation to other resources. » https://docs.aws.amazon.com/systems-manager/latest/userguide/running-automations-scale-controls.html
- **À contrôler aussi** (Run Command + en même temps) : rien
- **Réponse à l'aveugle** : c ; corrigé : c

### d5-29

- **Constat** (wrong_explanation) : L'explication b dit que le runbook « coupe le réseau ». AWS précise qu'un changement de groupe de sécurité ne coupe pas les connexions suivies déjà ouvertes : il bloque seulement le trafic futur. La clé reste bonne.
- **Correction proposée** : b | coupe le réseau | bloque les nouvelles connexions | cuts the network | blocks new connections
- **Preuve** : « The existing tracked connections won't be terminated as a result of changing security groups - only future traffic will be effectively blocked by the new security group. » https://docs.aws.amazon.com/guardduty/latest/ug/compromised-ec2.html
- **Preuve** : « When you change a security group rule, its tracked connections are not immediately interrupted. » https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/security-group-connection-tracking.html
- **Preuve** : « GuardDuty sends these notifications in near real-time when it generates a finding with a unique finding ID. » https://docs.aws.amazon.com/guardduty/latest/ug/guardduty_findings_eventbridge.html
- **Preuve** : « If possible, use the following steps to isolate the potentially compromised instance: » https://docs.aws.amazon.com/guardduty/latest/ug/compromised-ec2.html
- **Preuve** : « enables EventBridge to send events for all findings that GuardDuty generates to an AWS Lambda » https://docs.aws.amazon.com/guardduty/latest/ug/guardduty_findings_eventbridge.html
- **À contrôler aussi** (groupe de sécurité + isol) : d2-04
- **Remarque** : La clé suit la procédure d'AWS, qui appelle elle-même ce geste « isoler ». Pour couper aussi les connexions ouvertes, AWS cite une ACL réseau.
- **Réponse à l'aveugle** : b ; corrigé : b

### d5-38

- **Constat** (ambiguous) : L'énoncé charge les données sur « the local disk ». Lu comme un instance store, ce disque est effacé à l'arrêt de l'instance, et la clé d (instances arrêtées qui ont déjà chargé les données) ne marche plus. Nommer un volume EBS rend la clé seule bonne.
- **Correction proposée** : stem | into the local disk after launch | onto its Amazon EBS volume after launch
- **Preuve** : « However, the data does not persist if the instance is stopped, hibernated, or terminated. » https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/instance-store-lifetime.html
- **Preuve** : « This storage is provided by disks that are physically attached to the host computer. » https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/InstanceStorage.html
- **Preuve** : « With stopped instances, you pay only for the volumes that you use and the Elastic IP addresses attached to the instances. » https://docs.aws.amazon.com/autoscaling/ec2/userguide/ec2-auto-scaling-warm-pools.html
- **Preuve** : « Whenever your application needs to scale out, the Auto Scaling group can draw on the warm pool to meet its new desired capacity. » https://docs.aws.amazon.com/autoscaling/ec2/userguide/ec2-auto-scaling-warm-pools.html
- **Preuve** : « This lets you reuse instances that are already configured to serve application traffic. » https://docs.aws.amazon.com/autoscaling/ec2/userguide/ec2-auto-scaling-warm-pools.html
- **À contrôler aussi** (local disk + warm pool) : d5-37
- **Réponse à l'aveugle** : d ; corrigé : d

### d5-52

- **Constat** (wrong_explanation) : La clé est bonne, mais l'énoncé est impossible : une « launch configuration » ne peut ni lister plusieurs types ni mélanger Spot et On-Demand, il faut un modèle de lancement et une politique mixte. De plus, l'explication c dit que le groupe utilise « tous » les types correspondants, alors que la protection de prix, active par défaut, en écarte certains.
- **Correction proposée** : stem | The launch configuration lists six instance types | The mixed instances policy of the group lists six instance types
c | Le groupe utilise tous les types qui correspondent aux critères | Le groupe choisit parmi les types qui correspondent aux critères | The group uses all of the types that match the criteria | The group chooses among the types that match the criteria
- **Preuve** : « you cannot create an Auto Scaling group that launches both Spot and On-Demand Instances or that specifies multiple instance types. You must use a launch template to configure these features. » https://docs.aws.amazon.com/autoscaling/ec2/userguide/launch-templates.html
- **Preuve** : « Price protection is a feature that prevents your Auto Scaling group from using instance types that you would consider too expensive even if they happen to fit the attributes that you specified. » https://docs.aws.amazon.com/autoscaling/ec2/userguide/create-mixed-instances-group-attribute-based-instance-type-selection.html
- **Preuve** : « Newer generation instance types are automatically used when they match your requirements and align with the allocation strategies you choose for your Auto Scaling group. » https://docs.aws.amazon.com/autoscaling/ec2/userguide/create-mixed-instances-group-attribute-based-instance-type-selection.html
- **Preuve** : « Instead of manually choosing instance types for your mixed instances group, you can specify a set of instance attributes that describe your compute requirements. » https://docs.aws.amazon.com/autoscaling/ec2/userguide/create-mixed-instances-group-attribute-based-instance-type-selection.html
- **À contrôler aussi** (launch configuration + instance types) : rien
- **Réponse à l'aveugle** : c ; corrigé : c

### e1-30

- **Constat** (outdated) : Explication d : « Lambda n'a pas de GPU » est périmé. Les fonctions Lambda Managed Instances acceptent des instances GPU. La clé c reste la bonne.
- **Correction proposée** : d | Lambda n'a pas de GPU et ne convient pas à un grand modèle de langage. | La concurrence provisionnée se paie même sans requête, et l'équipe devrait gérer elle-même l'image et le service du modèle. | Lambda has no GPU and does not suit a large language model. | Provisioned concurrency is paid for even without requests, and the team would have to manage the image and the model serving itself.
- **Preuve** : « With AWS Lambda Managed Instances, you can run Event Functions on GPU-based Amazon EC2 instances. » https://docs.aws.amazon.com/lambda/latest/dg/lambda-managed-instances-gpu.html
- **Preuve** : « Lambda bills you for initialization even if the environment instance never processes a request. » https://docs.aws.amazon.com/lambda/latest/dg/provisioned-concurrency.html
- **Preuve** : « you can access your imported custom models in a serverless, on-demand fashion, eliminating the need to manage instances » https://aws.amazon.com/bedrock/custom-model-import/
- **Preuve** : « You need to supply the model files in the Hugging Face weights format. » https://docs.aws.amazon.com/bedrock/latest/userguide/model-customization-import-model.html
- **Preuve** : « You can use a model that you import with on demand throughput. » https://docs.aws.amazon.com/bedrock/latest/userguide/model-customization-import-model.html
- **À contrôler aussi** (Lambda + GPU) : e3-18
- **Remarque** : L'API Converse n'est pas acceptée pour certaines architectures importées (Qwen2.5, GPT-OSS). InvokeModel l'est toujours : la clé tient.
- **Réponse à l'aveugle** : c ; corrigé : c

### e1-50

- **Constat** (outdated) : Explication c : elle dit que le redimensionnement classique bloque les écritures et prend des heures. AWS dit maintenant que le cluster redémarre, reste indisponible quelques minutes, puis accepte lectures et écritures. La clé d reste juste.
- **Correction proposée** : c | Ce redimensionnement coupe les écritures, voire le service, et prend des heures. | Ce redimensionnement redémarre le cluster, qui est indisponible quelques minutes à chaque fois. | This resize blocks writes or the service, and it takes hours. | This resize restarts the cluster, which is unavailable for a few minutes each time.
- **Preuve** : « When the resize begins, the source cluster restarts and is unavailable for a few minutes. » https://docs.aws.amazon.com/redshift/latest/mgmt/resizing-cluster.html
- **Preuve** : « After that, the cluster is available for read and write operations while the resize continues in the background. » https://docs.aws.amazon.com/redshift/latest/mgmt/resizing-cluster.html
- **Preuve** : « When you turn on concurrency scaling, eligible queries are sent to the concurrency-scaling cluster instead of waiting in a queue. » https://docs.aws.amazon.com/redshift/latest/dg/concurrency-scaling.html
- **Preuve** : « When you turn on concurrency scaling for a WLM queue, it works for read operations, such as dashboard queries. » https://docs.aws.amazon.com/redshift/latest/dg/concurrency-scaling.html
- **Preuve** : « The time that the refresh process takes depends on the number of objects cached on the gateway and the number of objects that were added to or removed from the S3 bucket. » https://docs.aws.amazon.com/filegateway/latest/files3/refresh-cache.html
- **À contrôler aussi** (classic resize) : rien
- **Réponse à l'aveugle** : d ; corrigé : d

### e1-51

- **Constat** (wrong_explanation) : Explication a : « sans lire le catalogue » est faux. Athena lit la table et ses propriétés de projection dans le catalogue ; il évite seulement d'y demander la liste des partitions. La clé a reste juste.
- **Correction proposée** : a | Athena calcule les partitions d'après le modèle de noms, sans lire le catalogue. | Athena calcule les partitions d'après le modèle de noms, sans demander leur liste au catalogue. | Athena calculates the partitions from the naming pattern, without reading the catalog. | Athena calculates the partitions from the naming pattern, without requesting their list from the catalog.
- **Preuve** : « you specify the ranges of partition values and projection types for each partition column in the table properties in the AWS Glue Data Catalog » https://docs.aws.amazon.com/athena/latest/ug/partition-projection.html
- **Preuve** : « Partition projection allows Athena to avoid calling GetPartitions because the partition projection configuration gives Athena all of the necessary information to build the partitions itself. » https://docs.aws.amazon.com/athena/latest/ug/partition-projection.html
- **Preuve** : « Partition projection is usable only when the table is queried through Athena. » https://docs.aws.amazon.com/athena/latest/ug/partition-projection.html
- **Preuve** : « To use partition projection, you specify the ranges of partition values and projection types for each partition column in the table properties in the AWS Glue Data Catalog or in your external Hive metastore. » https://docs.aws.amazon.com/athena/latest/ug/partition-projection.html
- **Preuve** : « Partition projection is most easily configured when your partitions follow a predictable pattern such as, but not limited to, the following: » https://docs.aws.amazon.com/athena/latest/ug/partition-projection.html
- **À contrôler aussi** (projection + sans lire le catalogue) : rien
- **Réponse à l'aveugle** : a ; corrigé : a

### e2-07

- **Constat** (outdated) : L'explication b dit que RAM ne partage pas les clés KMS. C'est périmé : RAM partage maintenant les clés gérées par le client, mais pas les clés gérées par AWS. La bonne réponse ne change pas.
- **Correction proposée** : b | Une clé gérée par AWS ne se partage pas, et RAM ne partage pas les clés KMS. | Une clé gérée par AWS ne se partage pas : RAM ne partage que les clés KMS gérées par le client. | An AWS managed key cannot be shared, and RAM does not share KMS keys. | An AWS managed key cannot be shared: RAM shares only customer managed KMS keys.
- **Preuve** : « You can share customer managed keys through AWS RAM. You can't share AWS managed keys. » https://docs.aws.amazon.com/kms/latest/developerguide/key-sharing-ram.html
- **Preuve** : « Share AWS KMS customer managed keys with other AWS accounts, your organization, or IAM roles and users, so they can use the keys in cryptographic operations. » https://docs.aws.amazon.com/ram/latest/userguide/shareable.html
- **Preuve** : « Then, from the account that you want to create the Auto Scaling group in, create a grant that delegates the relevant permissions to the appropriate service-linked role. » https://docs.aws.amazon.com/autoscaling/ec2/userguide/key-policy-requirements-EBS-encryption.html
- **Preuve** : « If you create a customer managed key in a different account than the Auto Scaling group, you must use a grant in combination with the key policy to allow cross-account access to the key. » https://docs.aws.amazon.com/autoscaling/ec2/userguide/key-policy-requirements-EBS-encryption.html
- **À contrôler aussi** (RAM + KMS) : d2-14 ; d5-05 ; d5-43 ; e2-26 ; e2-35 ; e5-03 ; faq/systems-manager/objects/SecureString ; faq/gcp-sec/objects/Rotation de secret
- **Réponse à l'aveugle** : a,d ; corrigé : a,d

### e2-15

- **Constat** (wrong_answer) : L'énoncé demande une preuve pour chaque jour de l'année passée, mais la réponse a active la validation maintenant. CloudTrail ne crée pas d'empreintes pour les fichiers livrés pendant que la validation était désactivée. Il faut corriger l'énoncé pour que la clé reste la seule bonne réponse.
- **Correction proposée** : stem | The exchange needs mathematical evidence that a third party can verify for any day in the past year. | For all of the log files delivered from now on, the exchange needs mathematical evidence that a third party can verify.
- **Preuve** : « CloudTrail does not create digest files for log files that were delivered during a period in which log file integrity validation was disabled. » https://docs.aws.amazon.com/awscloudtrail/latest/APIReference/API_UpdateTrail.html
- **Preuve** : « CloudTrail starts delivering digest files in about an hour. » https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-log-file-validation-enabling.html
- **Preuve** : « The CloudTrail log file integrity validation process also lets you know if a log file has been deleted or changed, or assert positively that no log files were delivered to your account during a given period of time. » https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-log-file-validation-intro.html
- **Preuve** : « Every hour, CloudTrail also creates and delivers a file that references the log files for the last hour and contains a hash of each. » https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-log-file-validation-intro.html
- **Preuve** : « To validate the integrity of CloudTrail log files, you can use the AWS CLI or create your own solution. » https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-log-file-validation-intro.html
- **À contrôler aussi** (integrity validation + past year) : rien
- **Réponse à l'aveugle** : a ; corrigé : a

### e2-16

- **Constat** (wrong_explanation) : L'explication de la bonne réponse dit que la table ne contient que du texte chiffré. C'est faux : seuls les deux champs choisis sont chiffrés, et une clé primaire ne peut être que signée. La signature ne couvre aussi que les champs désignés, alors que l'énoncé demande de détecter tout changement dans la table. La clé reste d ; l'énoncé est précisé pour viser ces deux champs.
- **Correction proposée** : d | La table ne contient que du texte chiffré, et la signature révèle toute modification. | Dans la table, ces deux champs sont chiffrés, et la signature révèle leur modification. | The table only contains ciphertext, and the signature reveals any change. | In the table, these two fields are encrypted, and the signature reveals any change to them.
stem | any change made directly in the table must be detected | any change made to them directly in the table must be detected
- **Preuve** : « For primary key values (for example, a partition key and sort key in a DynamoDB table), use Sign only or Sign and include in encryption context. » https://docs.aws.amazon.com/database-encryption-sdk/latest/devguide/concepts.html
- **Preuve** : « You specify which fields are encrypted and which fields are included in the signatures that ensure the authenticity of your data. » https://docs.aws.amazon.com/database-encryption-sdk/latest/devguide/what-is-database-encryption-sdk.html
- **Preuve** : « The kms:ViaService condition key allows the permissions only when the request comes from DynamoDB on behalf of the principals listed in the policy statement. » https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/encryption.usagenotes.html
- **À contrôler aussi** (que du texte chiffré + table) : rien
- **Réponse à l'aveugle** : d ; corrigé : d

### e2-26

- **Constat** (outdated) : L'explication de b dit qu'un réplica change de Région, pas de compte. C'est périmé : Secrets Manager sait maintenant répliquer un secret vers un autre compte, dans la même Région. La clé reste c et e : l'option b parle de la réplication entre Régions, qui garde le même compte, et l'entreprise refuse une copie. La question bonus a aussi une faute : « la même compte ».
- **Correction proposée** : b | Un réplica change de Région, pas de compte. | Répliquer vers une autre Région garde le même compte. La réplication entre comptes existe, mais elle copie le secret, ce que l'entreprise refuse. | A replica changes the Region, not the account. | Replicating to another Region keeps the same account. Cross-account replication exists, but it copies the secret, which the company does not want.
twist | dans la même compte | dans le même compte | in the same account | in the same account
- **Preuve** : « Cross-account replication lets you replicate secret values from a primary secret into one or more new replica secrets in different AWS accounts. » https://docs.aws.amazon.com/secretsmanager/latest/userguide/cross-account-replicate-secrets.html
- **Preuve** : « The primary secret and all of its replica secrets must be in the same AWS Region. » https://docs.aws.amazon.com/secretsmanager/latest/userguide/cross-account-replicate-secrets.html
- **Preuve** : « Secrets Manager is copying the secret value from the primary to the replica. » https://docs.aws.amazon.com/secretsmanager/latest/userguide/cross-account-replicate-secrets.html
- **Preuve** : « This is because you can't use the AWS managed key (aws/secretsmanager) for cross-account access. » https://docs.aws.amazon.com/secretsmanager/latest/userguide/auth-and-access_examples_cross.html
- **À contrôler aussi** (réplica + compte + secret) : faq/conteneurs/objects/Pull through cache rule
- **Remarque** : Le nombre de réplicas entre comptes diffère selon les pages : 50 par secret dans https://docs.aws.amazon.com/secretsmanager/latest/userguide/cross-account-replicate-secrets.html, un seul dans https://docs.aws.amazon.com/secretsmanager/latest/apireference/API_AssociateCrossAccountReplica.html. Ne pas citer ce nombre. RAM : aucun secret dans la liste des ressources partageables.
- **Réponse à l'aveugle** : c,e ; corrigé : c,e

### e2-38

- **Constat** (wrong_explanation) : L'énoncé et l'explication b disent qu'un refus par aws:SourceIp bloque CloudFormation, qui appellerait depuis ses propres adresses. AWS dit que l'adresse du demandeur est conservée : la pile ne serait pas refusée. Le cas est vrai avec aws:SourceVpc, qui n'est pas conservé ; l'énoncé passe à cette clé et b reste la seule bonne réponse.
- **Correction proposée** : stem | when the aws:SourceIp condition key does not match the network of the company | when the aws:SourceVpc condition key does not match the VPC of the company
stem | Direct calls from the console and the AWS CLI work as expected. | Direct calls from the AWS CLI go through VPC endpoints and work as expected.
stem | stack from the network of the company | stack from this VPC
texte_a | Replace aws:SourceIp with aws:SourceVpc in the Deny statement, and enter the ID of the VPC in which CloudFormation runs its calls. | Replace aws:SourceVpc with aws:SourceVpce in the Deny statement, and enter the ID of the VPC endpoint through which CloudFormation runs its calls.
texte_d | Add the public address ranges of AWS from the ip-ranges.json file to the list of the allowed addresses, and update the policy after each change of the file. | Replace aws:SourceVpc with aws:SourceIp, allow the public address ranges of AWS from the ip-ranges.json file, and update the policy after each change of the file.
b | CloudFormation appelle les services depuis ses propres adresses : la condition exempte ces appels. | Les appels que CloudFormation fait pour l'administrateur ne gardent pas le VPC d'origine : la condition les exempte. | CloudFormation calls the services from its own addresses, and the condition exempts these calls. | The calls that CloudFormation makes for the administrator do not keep the source VPC, and the condition exempts them.
takeaway | Refus par adresse IP : prévoir | Refus par VPC d'origine : prévoir | Deny by IP address: add | Deny by source VPC: add
twist | Et pour les appels qui passent par un endpoint de VPC ? L'adresse est privée : utiliser aws:SourceVpc ou aws:VpcSourceIp. | Et pour limiter l'exception à certains services ? La clé aws:CalledVia, avec le nom du service. | What about calls through a VPC endpoint? The address is private, so use aws:SourceVpc or aws:VpcSourceIp. | What about limiting the exception to some services? The aws:CalledVia key, with the name of the service.
- **Preuve** : « The policy does not deny requests made by AWS services using Forward access sessions as the original requester’s IP address is preserved. » https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_examples_aws_deny-ip.html
- **Preuve** : « Unlike with aws:SourceIp, you must use aws:ViaAWSService or aws:CalledVia to allow FAS requests, because the source VPC of the initial request is not preserved. » https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_condition-keys.html
- **Preuve** : « To allow only specific AWS services to make FAS requests, use aws:CalledVia. » https://docs.aws.amazon.com/IAM/latest/UserGuide/access_forward_access_sessions.html
- **Preuve** : « When CloudFormation and DynamoDB make downstream FAS requests on the behalf of the role, the values for these condition keys are populated. » https://docs.aws.amazon.com/IAM/latest/UserGuide/access_forward_access_sessions.html
- **À contrôler aussi** (aws:SourceIp + aws:ViaAWSService) : rien
- **Remarque** : Les pages d'AWS se contredisent. https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_examples_aws_deny-ip.html et https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_condition-keys.html disent que l'adresse IP est conservée ; https://docs.aws.amazon.com/IAM/latest/UserGuide/access_forward_access_sessions.html demande encore une exception pour un refus par adresse IP source. Les deux s'accordent sur aws:SourceVpc.
- **Réponse à l'aveugle** : b ; corrigé : b

### e2-47

- **Constat** (wrong_explanation) : L'explication b dit que la requête des agents échouerait. Dans une table Redshift, un SELECT * n'échoue pas : il rend les colonnes permises. La vraie raison est que les agents ne verraient pas les quatre derniers chiffres.
- **Correction proposée** : b | la requête des agents échouerait. | les agents ne verraient pas les derniers chiffres. | so the query of the agents would fail. | so the agents would not see the last digits.
- **Preuve** : « If you don't have the SELECT privilege on all columns in a table, performing a SELECT * operation returns only those columns that you have access to. » https://docs.aws.amazon.com/redshift/latest/dg/r_GRANT-usage-notes.html
- **Preuve** : « You can apply multiple masking policies with varying levels of obfuscation to the same column in a table and assign them to different roles. » https://docs.aws.amazon.com/redshift/latest/dg/t_ddm.html
- **À contrôler aussi** (Redshift + colonne + échouerait) : rien
- **Remarque** : Une requête qui nomme la colonne interdite échoue bien : l'erreur est de le dire de toute requête.
- **Réponse à l'aveugle** : a ; corrigé : a

### e2-52

- **Constat** (wrong_explanation) : L'énoncé dit que le filtre bloque des demandes normales parce que les consignes et le message sont dans le même texte. Avec les balises d'entrée (InvokeModel), un texte sans balise n'est pas examiné par le filtre d'attaque de prompt. La cause doit être que tout est placé dans les mêmes balises ; la clé b reste la seule bonne réponse.
- **Correction proposée** : stem | because the assistant sends its own instructions and the message of the user in the same text | because the assistant puts its own instructions and the message of the user inside the same input tags
- **Preuve** : « If there are no tags, prompt attacks for those use cases will not be filtered. » https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-prompt-attack.html
- **Preuve** : « The only exception is Detect prompt attacks with Amazon Bedrock Guardrails filters, which require input tags to be present. » https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-tagging.html
- **Preuve** : « the prompt attack filter will detect malicious intents in user inputs, while ensuring that the developer provided system prompts remain unaffected » https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-prompt-attack.html
- **À contrôler aussi** (prompt attack + tags) : rien
- **Remarque** : Avec l'API Converse, le champ équivalent est guardContent, et un message sans ce champ est examiné en entier : l'énoncé d'origine n'est faux que pour InvokeModel, la seule API qui utilise les balises de la clé.
- **Réponse à l'aveugle** : b ; corrigé : b

### e3-08

- **Constat** (wrong_answer) : Énoncé : il exige un email le lendemain. AWS annonce jusqu'à 48 heures pour calculer l'utilisation et la couverture des Savings Plans : la bonne réponse D ne garantit donc pas ce délai. La clé reste D si l'énoncé accepte quelques jours.
- **Correction proposée** : stem | wants to receive an email the day after the used share of the commitment falls below 90%. | wants to receive an email within a few days when the used share of the commitment for one day falls below 90%.
- **Preuve** : « It can take up to 48 hours for Savings Plans utilization and coverage metrics to generate, which is longer than the time frame for cost and usage data. » https://docs.aws.amazon.com/cost-management/latest/userguide/create-savingsplans-budget.html
- **Preuve** : « Setting a daily utilization or coverage budget to track your RI or Savings Plans. » https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html
- **Preuve** : « Savings Plans coverage budgets: Define a coverage threshold and get alerted when the percentage of your eligible usage covered by Savings Plans falls below this level, helping you track how much of your usage is covered by Savings Plans. » https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html
- **À contrôler aussi** (Savings Plans + the day after) : rien
- **Réponse à l'aveugle** : d ; corrigé : d

### e3-10

- **Constat** (wrong_answer) : Énoncé : la première connexion ne doit pas dépasser 30 secondes, mais les horaires sont imprévisibles et une pause peut dépasser 24 heures. AWS dit qu'alors la reprise prend 30 secondes ou plus : la bonne réponse C ne garantit pas la limite. La clé reste C si l'énoncé accepte une ou deux minutes.
- **Correction proposée** : stem | The first connection after a pause may take up to 30 seconds. | The first connection after a long pause may take one or two minutes.
- **Preuve** : « In that case, the resume time can be 30 seconds or longer, roughly equivalent to doing a reboot of the instance. » https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-serverless-v2-auto-pause.html
- **Preuve** : « Because the typical time to resume might be approximately 15 seconds, we recommend that you adjust any client timeout settings to be longer than 15 seconds. » https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-serverless-v2-auto-pause.html
- **Preuve** : « If your Aurora cluster has an associated RDS Proxy, the proxy maintains an open connection to each DB instance in the cluster. » https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-serverless-v2-auto-pause.html
- **Preuve** : « If the minimum capacity value for your DB cluster is higher than zero ACUs, the Aurora serverless instances in the cluster don't automatically pause. » https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-serverless-v2-auto-pause.html
- **Preuve** : « While an Aurora cluster is stopped, any paused Aurora serverless instances don't automatically resume based on attempts to connect. » https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-serverless-v2-auto-pause.html
- **À contrôler aussi** (Aurora + pause + 30 seconds) : faq/rds/objects/Aurora serverless
- **Réponse à l'aveugle** : c ; corrigé : c

### e3-14

- **Constat** (wrong_explanation) : Champ twist : le planificateur ne réarrête pas toujours une base RDS que AWS a redémarrée après sept jours. Hors d'une période de marche, il n'arrête une instance démarrée en dehors de lui que si le champ « enforced » est activé.
- **Correction proposée** : twist | AWS la redémarre après sept jours : le planificateur l'arrête de nouveau. | AWS la redémarre après sept jours : le planificateur l'arrête de nouveau si l'option « enforced » est activée. | AWS restarts it after seven days, and the scheduler stops it again. | AWS restarts it after seven days, and the scheduler stops it again if the "enforced" option is on.
- **Preuve** : « If this field is set to true and a user manually starts an instance outside of a running period, the solution will stop the instance. » https://docs.aws.amazon.com/solutions/latest/instance-scheduler-on-aws/schedule-reference.html
- **Preuve** : « If you don't manually start your DB instance after it is stopped for seven consecutive days, RDS automatically starts your DB instance for you. » https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_StopInstance.html
- **Preuve** : « After you deploy the solution, you can configure it to apply the appropriate start or stop actions to tagged EC2 and RDS DB instances in any Region(s) of your account. » https://docs.aws.amazon.com/solutions/latest/instance-scheduler-on-aws/solution-overview.html
- **Preuve** : « Instance Scheduler on AWS leverages Amazon Web Services (AWS) resource tags and AWS Lambda to automatically stop and restart instances across multiple AWS Regions and accounts on a customer-defined schedule. » https://docs.aws.amazon.com/solutions/latest/instance-scheduler-on-aws/solution-overview.html
- **À contrôler aussi** (Instance Scheduler + RDS + sept jours) : rien
- **Remarque** : La page parle d'un démarrage manuel. Le code public de la solution (scheduling_decision.py) confirme le cas général : sans enforced et sans changement de période, aucune action.
- **Réponse à l'aveugle** : d ; corrigé : d

### e3-22

- **Constat** (outdated) : Explication de c : un endpoint ECR ne vise plus forcément le registre local, car ECR accepte maintenant les endpoints d'interface vers une autre Région. L'option reste mauvaise parce que les images traverseraient toujours les Régions.
- **Correction proposée** : c | L'endpoint vise le registre local : l'image devrait déjà s'y trouver. | Même par un endpoint privé, chaque image viendrait encore d'eu-west-1 : le transfert entre Régions reste. | The endpoint targets the local registry, so the image would already have to be there. | Even through a private endpoint, each image would still come from eu-west-1, so the transfer between Regions remains.
- **Preuve** : « You can create an interface endpoint to connect to these services in another AWS Region, privately, as if they were running in your own VPC. » https://docs.aws.amazon.com/vpc/latest/privatelink/aws-services-cross-region-privatelink-support.html
- **Preuve** : « A replication action only occurs once per image push or image restore. » https://docs.aws.amazon.com/AmazonECR/latest/userguide/replication.html
- **Preuve** : « The replication configuration supports filtering which repositories in a private registry are replicated by specifying a repository prefix. » https://docs.aws.amazon.com/AmazonECR/latest/userguide/replication.html
- **Preuve** : « Each rule may contain up to 100 filters. » https://docs.aws.amazon.com/AmazonECR/latest/userguide/replication.html
- **À contrôler aussi** (ECR + endpoint + registre local) : rien
- **Remarque** : La liste des services de cette page contient com.amazonaws.region.ecr.api et com.amazonaws.region.ecr.dkr.
- **Réponse à l'aveugle** : d,e ; corrigé : d,e

### e3-29

- **Constat** (wrong_explanation) : Option d : elle dit que les clés peu utilisées partent sur le SSD. AWS précise que les clés restent toujours en mémoire : seules les valeurs se déplacent. La réponse d reste la bonne.
- **Correction proposée** : texte_d | which keeps the most used keys in memory and moves the others to local SSD storage | which keeps the most used values in memory and moves the others to local SSD storage
- **Preuve** : « Note that when using data tiering, keys themselves always remain in memory, while the LRU governs the placement of values on memory vs. disk. » https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/data-tiering.html
- **Preuve** : « Data tiering is ideal for workloads that access up to 20 percent of their overall dataset regularly, and for applications that can tolerate additional latency when accessing data on SSD. » https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/data-tiering.html
- **Preuve** : « ElastiCache for Valkey or Redis OSS clusters that comprise a replication group and use a node type from the r6gd, r7gd, or r8gd families have their data tiered between memory and local SSD (solid state drives) storage. » https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/data-tiering.html
- **Preuve** : « For example, assuming 500-byte String values, you can expect an additional 300 microseconds of latency on average for requests to data stored on SSD compared to requests to data in memory. » https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/data-tiering.html
- **À contrôler aussi** (data tiering + keys + SSD) : rien
- **Remarque** : Les 300 microsecondes sont une moyenne donnée par AWS pour des valeurs de 500 octets.
- **Réponse à l'aveugle** : d ; corrigé : d

### e4-06

- **Constat** (wrong_explanation) : Explication b : « on ne paie que le stockage » est faux. AWS Backup facture aussi les données copiées vers une autre Région et les données restaurées. La clé reste bonne.
- **Correction proposée** : b | on ne paie que le stockage. | on paie le stockage et la copie entre Régions, mais aucun serveur en attente. | you only pay for storage. | you pay for storage and the cross-Region copy, but for no waiting server.
- **Preuve** : « With AWS Backup, pay only for the backup storage you use, backup data transferred between AWS Regions, backup data you restore, and backup evaluations. » https://aws.amazon.com/backup/pricing/
- **Preuve** : « Backup and restore (RPO in hours, RTO in 24 hours or less) » https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/rel_planning_for_recovery_disaster_recovery.html
- **À contrôler aussi** (que le stockage + sauvegarde) : rien
- **Réponse à l'aveugle** : b ; corrigé : b

### e4-19

- **Constat** (outdated) : Champ twist : il conseille RDS Custom pour une base Oracle avec accès au système. AWS arrête RDS Custom for Oracle le 31 mars 2027 et recommande Oracle sur EC2. La clé reste bonne.
- **Correction proposée** : twist | ou RDS Custom si l'accès au système est nécessaire. | ou Oracle sur EC2 si l'accès au système est nécessaire. | or RDS Custom if operating system access is needed. | or Oracle on EC2 if operating system access is needed.
- **Preuve** : « On March 31, 2027, AWS will end support for Amazon RDS Custom for Oracle. » https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/RDS-Custom-for-Oracle-end-of-support.html
- **Preuve** : « We recommend that you migrate from RDS Custom for Oracle to running Oracle on EC2. » https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/RDS-Custom-for-Oracle-end-of-support.html
- **Preuve** : « You can purchase Oracle Database@AWS offerings from AWS Marketplace. » https://docs.aws.amazon.com/odb/latest/UserGuide/what-is-odb.html
- **Preuve** : « No, RAC is not currently supported » https://aws.amazon.com/rds/oracle/faqs/
- **À contrôler aussi** (RDS Custom + Oracle) : rien
- **Réponse à l'aveugle** : b ; corrigé : b

### e5-09

- **Constat** (wrong_explanation) : L'énoncé exige que les ingénieurs ne voient plus ces données, déjà présentes dans les journaux, et l'explication a les dit masquées « partout ». Or les événements reçus avant la création de la politique ne sont pas masqués. La clé reste la meilleure si l'énoncé vise les nouveaux journaux.
- **Correction proposée** : stem | engineers who read the logs must not see this data | engineers who read the new log events must not see this data
a | Les données reconnues sont masquées partout en sortie | Les données reconnues dans les nouveaux journaux sont masquées partout en sortie | Recognized data is masked at every exit | Recognized data in new log events is masked at every exit
- **Preuve** : « When you set a data protection policy, log events ingested to the log group before that time are not masked. » https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/mask-sensitive-log-data.html
- **Preuve** : « it applies to both existing log groups and log groups that are created in the future » https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/mask-sensitive-log-data.html
- **À contrôler aussi** (Unmask + masqu) : faq/cloudwatch/objects/Data protection policy
- **Réponse à l'aveugle** : a ; corrigé : a

### e5-39

- **Constat** (wrong_explanation) : L'énoncé (« all of the types of replacement ») et l'explication c (« pour tout type de remplacement ») sont trop larges : une instance arrêtée de façon imprévue est toujours remplacée après coup, malgré la politique. L'énoncé est limité aux cas couverts, la clé reste c.
- **Correction proposée** : stem | The rule must apply to all of the types of replacement. | The rule must apply to failed health checks, instance refreshes, and the maximum instance lifetime.
c | Le groupe lance d'abord le remplaçant, puis arrête l'ancien, pour tout type de remplacement. | Le groupe lance d'abord le remplaçant, puis arrête l'ancien, dans les cas demandés. Une instance arrêtée brusquement reste une exception. | The group launches the replacement first, then terminates the old one, for every type of replacement. | The group launches the replacement first, then terminates the old one, in the required cases. An instance that stops suddenly is still an exception.
- **Preuve** : « Amazon EC2 Auto Scaling will continue to default to terminate and launch in the following situations. » https://docs.aws.amazon.com/autoscaling/ec2/userguide/instance-maintenance-policy-overview-and-considerations.html
- **Preuve** : « When an instance terminates unexpectedly, for example, because of human action. Amazon EC2 Auto Scaling immediately replaces instances that are no longer running. » https://docs.aws.amazon.com/autoscaling/ec2/userguide/instance-maintenance-policy-overview-and-considerations.html
- **Preuve** : « With an instance maintenance policy, you can make sure that Amazon EC2 Auto Scaling first launches a new instance and then waits for it to be fully ready before terminating the unhealthy instance. » https://docs.aws.amazon.com/autoscaling/ec2/userguide/ec2-auto-scaling-instance-maintenance-policy.html
- **À contrôler aussi** (politique de maintenance + tout type) : rien
- **Réponse à l'aveugle** : c ; corrigé : c

### e5-40

- **Constat** (wrong_explanation) : Explication a : limiter le nombre de réparations simultanées est un réglage facultatif, pas le comportement d'office. Ce qu'EKS fait par défaut, c'est cesser les réparations quand trop de nœuds du groupe sont malades.
- **Correction proposée** : a | EKS remplace ou redémarre le nœud signalé, en limitant le nombre de réparations simultanées. | EKS remplace ou redémarre le nœud signalé, et suspend les réparations si trop de nœuds sont malades. | EKS replaces or restarts the reported node, and limits the number of repairs at the same time. | EKS replaces or restarts the reported node, and pauses the repairs if too many nodes are unhealthy.
- **Preuve** : « To control how many nodes repair at the same time, you can configure repair parallelism. » https://docs.aws.amazon.com/eks/latest/userguide/node-repair.html
- **Preuve** : « By default, EKS automatic node repair stops taking new repair actions when more than 20 percent of the nodes in a group are unhealthy, which limits the impact of a widespread problem on cluster capacity. » https://docs.aws.amazon.com/eks/latest/userguide/node-repair.html
- **Preuve** : « When EKS automatic node repair is enabled with the EKS node monitoring agent installed, EKS automatic node repair reacts to additional node conditions: AcceleratedHardwareReady, ContainerRuntimeReady, KernelReady, NetworkingReady, and StorageReady. » https://docs.aws.amazon.com/eks/latest/userguide/node-health.html
- **À contrôler aussi** (EKS + réparations simultanées) : rien
- **Réponse à l'aveugle** : a,e ; corrigé : a,e

### e5-41

- **Constat** (wrong_explanation) : Énoncé : par défaut, CloudFront sert déjà la page expirée quand l'origine échoue ; les lecteurs ne verraient donc pas d'erreurs. Avec stale-if-error=0 dans l'en-tête actuel, l'énoncé devient exact et a reste la seule bonne réponse. Explication d : un minimum de zéro n'annule pas max-age, la page reste 60 secondes en cache.
- **Correction proposée** : stem | The pages change every minute, so their cache duration is 60 seconds. | The pages change every minute, so the origin sends the header Cache-Control: max-age=60, stale-if-error=0.
texte_a | Keep the short max-age, and add the stale-while-revalidate and stale-if-error directives to the Cache-Control header. | Keep the short max-age, add the stale-while-revalidate directive, and set stale-if-error to several hours in the Cache-Control header.
d | Chaque panne de l'origine serait visible aussitôt. | CloudFront suivrait toujours max-age=60 : les pages expireraient comme avant, avec les mêmes erreurs. | Each failure of the origin would be visible at once. | CloudFront would still follow max-age=60, so the pages would expire as before, with the same errors.
- **Preuve** : « If your origin returns a 5xx error code, CloudFront serves the object even though it has expired. » https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/HTTPStatusCodes.html
- **Preuve** : « This causes CloudFront to return an error in response to future requests if the origin is unreachable, rather than returning the object that it got from the origin previously. » https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Expiration.html
- **Preuve** : « If minimum TTL < max-age < maximum TTL, then CloudFront caches the object for the value of the Cache-Control: max-age directive. » https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Expiration.html
- **Preuve** : « Both stale-while-revalidate and stale-if-error are independent cache control directives that you can use together to reduce latency and to add a buffer for your origin to respond or recover. » https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Expiration.html
- **À contrôler aussi** (CloudFront + stale-if-error) : rien
- **Réponse à l'aveugle** : a ; corrigé : a

## À vérifier (0)


## Remarques sur des textes validés (100)

- d1-03 : Les workflows Express synchrones sont « au plus une fois » ; la page de choix résume pourtant Express par « at-least-once », comme l'explication. Le « longtemps 15 » pour Lambda est historique, non prouvé par la page actuelle. Les fonctions Managed Instances vont à 90 minutes en asynchrone, d'où le mot « classique ».
- d1-04 : La réplication ElastiCache est asynchrone : une bascule peut perdre les toutes dernières écritures. Cela ne change pas la bonne réponse.
- d1-17 : DynamoDB a maintenant des index vectoriels natifs, distincts des index secondaires. L'option d ne les utilise pas, donc elle reste fausse, mais l'explication pourrait le signaler.
- d1-21 : La limite de débit se modifie pendant l'exécution (UpdateTaskExecution), mais la page ne décrit pas de calendrier de débit intégré : un petit appel planifié reste à prévoir pour les heures de bureau. La clé reste la meilleure.
- d1-23 : La vente des serveurs Outposts (1U et 2U) est arrêtée, pas celle des racks : l'option b parle bien d'un rack.
- d1-29 : Un ALB public utilise des Elastic IP gérées par le service, mais on ne peut pas lui attribuer les siennes : l'explication de a reste juste dans ce sens.
- d1-34 : Deux pages officielles diffèrent sur le RPO : 1 seconde sur https://aws.amazon.com/rds/aurora/global-database/, « typically measured in seconds » sur https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-global-database-disaster-recovery.html. L'énoncé dit « about 1 second », ce qui reste défendable.
- d1-38 : Le partitionnement dynamique a un quota par défaut de 500 partitions actives par flux. L'énoncé ne donne pas le nombre de clients : au-delà, il faudrait demander une hausse.
- d1-50 : Le mode durable d'ElastiCache n'évite toute perte qu'avec les écritures synchrones : le mode asynchrone peut perdre jusqu'à 10 secondes d'écritures.
- d1-53 : « visible at once » suppose que l'application ferme ou synchronise le fichier : EFS garantit une cohérence close-to-open.
- d1-60 : La page du transit gateway liste « Direct Connect gateway-propagated routes » avant « Site-to-Site VPN-propagated routes » : la citation ne montre que l'introduction de cette liste.
- d1-79 : Le non-partage d'une connexion Direct Connect par AWS RAM se déduit de son absence dans la liste officielle des ressources partageables ; aucune phrase ne le dit.
- d1-86 : L'énoncé ne dit pas où la fonction lit son mot de passe. Pour une rotation sans déploiement, elle doit le lire dans Secrets Manager ou se connecter au proxy avec IAM ; le proxy seul ne change pas un mot de passe écrit dans la fonction.
- d1-88 : Le délai de visibilité de la file doit aussi dépasser la durée de conversion.
- d2-06 : En pratique, il faut aussi autoriser les buckets d'AWS dont les instances ont besoin, comme les dépôts de paquets.
- d2-12 : « HSM mutualisés » pour KMS se déduit de l'opposition avec les HSM dédiés de CloudHSM ; je n'ai pas trouvé de page AWS actuelle qui emploie ce mot.
- d2-30 : Insights surveille aussi les taux d'erreur, pas seulement le volume d'appels : l'explication d simplifie. La conclusion (aucun prompt enregistré) ne change pas.
- d2-36 : La limite de 30 minutes vaut pour les fonctions à la demande ; les Lambda Managed Instances vont jusqu'à 90 minutes en asynchrone.
- d2-39 : Le guardrail doit aussi être partagé avec l'organisation par une politique de ressource, sinon la politique Bedrock est invalide ; l'option ne le mentionne pas.
- d2-41 : La documentation décrit le mécanisme de filtre ; l'usage comme contrôle d'accès par service repose sur le raisonnement de la question.
- d2-43 : Lien coupé, les employés qui viennent du domaine local ne peuvent plus se connecter ; l'énoncé n'exige la continuité que pour les serveurs et les comptes de service.
- d2-54 : « Même compte : une des deux suffit » vaut pour S3 ; une clé KMS ou l'approbation d'un rôle exige toujours sa propre politique.
- d2-55 : La limite d'un saut ne protège pas des conteneurs en mode host ; l'explication précise bien « en réseau pont ».
- d2-64 : L'absence de mode audit des SCP n'est écrite nulle part : la page officielle sur les tests d'une SCP ne cite que l'OU de test, les dernières utilisations et CloudTrail.
- d2-69 : Object Lock propose aussi désormais une rétention variable (« event hold ») pour une durée inconnue. Aucune option ne la cite et la clé reste la seule bonne ; l'idée à retenir pourrait la mentionner un jour.
- d3-10 : Le guide EKS présente Topology Aware Routing comme encore en bêta et décrit Traffic Distribution (PreferSameZone) comme une solution plus simple et plus prévisible. La clé reste la seule bonne option.
- d3-14 : L'explication d (Trusted Advisor n'ajoute pas d'étiquette) est une absence de fonction : aucune phrase officielle ne la dit directement.
- d3-19 : Le type gp3a, facturé au stockage utilisé, existe désormais. Il n'est dans aucune option et ne change pas la clé.
- d3-21 : Pour les instances NVMe, le changement impose un redémarrage bref du moteur, ce que l'énoncé tolère (« longer outage »).
- d3-22 : Le chiffre de 50 % vient du billet de lancement (2023) : la page des prix charge ses montants à part et n'a pas pu être lue.
- d3-24 : Deux pages se contredisent en apparence : https://docs.aws.amazon.com/bedrock/latest/userguide/cost-mgmt-application-inference-profiles.html dit que les étiquettes ne sont pas rétroactives, https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/cost-allocation-backfill.html décrit le rattrapage. Le texte suit la seconde, plus précise.
- d3-29 : L'action d'arrêt vise une liste d'instances précises : une instance lancée après la configuration n'y est pas d'office. Cela ne change pas la clé, aucune autre option n'agit.
- d3-37 : AWS déconseille Spot pour des travaux d'une heure ou plus sans points de reprise. L'énoncé permet de recommencer, donc la clé tient. Avec Lambda Managed Instances, l'asynchrone va jusqu'à 90 minutes, toujours moins que 3 heures.
- d3-38 : Pas de phrase citée pour le payeur de la réplication (option A).
- d3-41 : L'activation se fait depuis le compte de gestion et peut demander jusqu'à 48 heures : le résultat n'est pas immédiat.
- d3-44 : Les Database Savings Plans ne couvrent que les dernières générations d'instances : le « twist » pourrait le préciser.
- d4-01 : AWS annonce aussi la fin d'Application Discovery Service le 31 mars 2027 (https://docs.aws.amazon.com/migrationhub/latest/ug/migrationhub-availability-change.html) : texte à revoir à cette date.
- d4-04 : L'énoncé ne dit pas que l'archive a le support Enterprise, requis pour Data Transfer Terminal. L'idée à retenir le précise, et les autres options ratent l'échéance.
- d4-12 : Que S3 ne soit pas une cible d'ALB se déduit de la liste des types de cibles (instance, ip, lambda) ; aucune phrase AWS ne le dit directement.
- d4-14 : EKS permet maintenant de revenir à la version mineure précédente dans les 7 jours (https://docs.aws.amazon.com/eks/latest/userguide/rollback-cluster.html). L'explication b reste vraie, car elle parle d'une sauvegarde, et un retour de version ne protège ni de la coupure ni de la perte d'une Région. L'idée à retenir pourrait le mentionner.
- d4-30 : Le SLA de RTC ne s'applique plus au-delà du quota par défaut de 1 Gbit/s (passage 7) ; l'énoncé ne donne pas le débit, et le quota peut être augmenté.
- d4-34 : Le calcul donne 48 000 secondes, soit plus de 13 heures sur un lien de 10 Gbit/s.
- d4-35 : L'explication b vaut pour une AMI basée sur EBS, celle que nomme l'option.
- d5-17 : L'écart de prix entre CloudWatch Logs et S3 (explication a) n'a pas été vérifié sur les pages de prix.
- d5-23 : Explication b : SNS filtre sur les attributs par défaut, mais aussi sur le corps du message si on le choisit. La phrase reste juste, elle est seulement incomplète.
- d5-31 : AgentCore Evaluations est en disponibilité générale d'après les notes de version d'AgentCore ; seule l'évaluation sur jeu de données gérée y est en préversion, et l'évaluation en ligne n'est pas concernée.
- d5-35 : En TCP à travers une table de routage de transit gateway, seul le trafic aller est analysé : il faut une seconde analyse pour le retour.
- d5-36 : Pour que les 5 % soient des utilisateurs stables et non des appels, il faut l'AppConfig Agent et son déploiement par entité.
- d5-41 : Autre lien souple désormais documenté, absent des options : Fn::GetStackOutput, qui lit une sortie sans export.
- d5-43 : GetParametersByPath rend 10 paramètres au plus par appel : il faut paginer, mais cela reste bien moins d'appels.
- d5-48 : « X-Ray ne supprime pas de traces à la demande » : preuve par absence, la liste des opérations de l'API (https://docs.aws.amazon.com/xray/latest/api/API_Operations.html) n'a aucune suppression de trace. Le SDK X-Ray est par ailleurs sur une trajectoire de fin de prise en charge (https://docs.aws.amazon.com/xray/latest/devguide/xray-sdk-daemon-timeline.html).
- d5-51 : Un événement reste indexé 30 jours après son ingestion : au-delà, et pour les 20 To déjà stockés, l'index n'aide pas.
- e1-01 : La coupure du lot ne consomme pas le quota d'essais.
- e1-03 : La preuve du retard par instance vient de la page EC2 Auto Scaling ; le calcul est le même par tâche ECS.
- e1-04 : L'absence de WAF sur un NLB se déduit de la liste des ressources protégées (https://docs.aws.amazon.com/waf/latest/developerguide/how-aws-waf-works-resources.html), où il n'apparaît pas.
- e1-08 : L'option c, fausse, cite Model Monitor, qui n'est plus ouvert aux nouveaux clients (https://docs.aws.amazon.com/sagemaker/latest/dg/model-monitor-availability-change.html). Cela ne change pas la clé.
- e1-11 : Les destinations des notifications S3 sont listées sur https://docs.aws.amazon.com/AmazonS3/latest/userguide/EventNotifications.html : aucune passerelle.
- e1-18 : Un clone Aurora partage d'abord les pages de la source (copy-on-write) : ce n'est pas une copie complète. L'option d reste exclue, car c'est un second cluster à recréer chaque heure.
- e1-21 : Pour SNS et Step Functions, la preuve est indirecte : Step Functions est absent de la liste des destinations.
- e1-31 : L'isolement des systèmes internes suppose le mode réseau Sandbox et un rôle d'exécution limité. L'option ne le précise pas.
- e1-34 : Le quota vaut 1 dans le tableau de la page citée. AWS précise que la synchronisation ne retraite que les documents modifiés ; « examine toute la source » reprend l'énoncé et reste compatible.
- e1-38 : La page RAM des ressources partageables ne cite pas les zones privées : c'est une preuve par absence.
- e1-43 : Si l'origine ne répond pas, la bascule peut prendre jusqu'à 30 secondes par défaut (passage 5) ; ce délai se règle et l'option reste la meilleure.
- e1-45 : La copie compte dans la bande passante de l'instance, mais elle est abandonnée en premier en cas de saturation.
- e1-46 : Il faut aussi autoriser l'IPv6 dans le groupe de sécurité du répartiteur, ce que les options ne disent pas.
- e1-55 : AWS propose maintenant aussi io2a, compatible avec Multi-Attach. La clé io2 reste juste.
- e2-06 : Un volume EBS déjà attaché continue de fonctionner après la suppression du matériel, tant que la clé KMS n'est pas appelée de nouveau. La clé elle-même est bien inutilisable tout de suite.
- e2-09 : La liste des services couverts par les RCP s'allonge. Amazon EC2 (préfixe ec2) n'y figure pas à ce jour, mais EBS et EC2 Auto Scaling y sont : à revoir de temps en temps.
- e2-13 : Aucune phrase officielle ne dit « sans charge sur l'instance » pour Inspector. Cela se déduit de la lecture dans des instantanés EBS. Le mode hybride est aujourd'hui celui par défaut à l'activation : l'énoncé suppose un compte resté en mode avec agent.
- e2-19 : Le contrôle ne bloque rien lui-même (mode détection seulement) : c'est l'application qui utilise ses constats, ce que l'option c dit bien.
- e2-20 : La phrase citée sur les groupes vise les groupes IAM ; la même page impose, pour IAM Identity Center, le compte AWS comme principal.
- e2-23 : Si les 40 serveurs sont des instances EC2, AWS ne dit pas en combien de temps l'instance reçoit de nouveaux identifiants après une révocation : la « courte interruption » de l'énoncé n'est pas chiffrée par la documentation.
- e2-31 : Pour le refus, l'application doit demander DSSE-KMS dans l'en-tête de chaque envoi : c'est un réglage du SDK, pas du code de chiffrement.
- e2-36 : Avec une clé gérée par le client, Auto Scaling a aussi besoin d'un droit sur la clé : l'énoncé et l'explication ne le disent pas.
- e2-41 : AWS dit qui gère les autorisations AWS, sans écrire mot pour mot qu'elles ne se modifient pas.
- e2-42 : Certains modèles de Bedrock exigent une conservation limitée des contenus contre les abus : ce n'est pas de l'entraînement, mais le rebond n'en parle pas.
- e2-45 : GuardDuty ne couvre pas EKS sur Fargate. L'énoncé (« EKS and ECS with AWS Fargate ») doit se lire comme Fargate pour ECS seulement, ce que confirme l'option d.
- e2-53 : Dans un texte libre, le mot-clé doit précéder le numéro. L'énoncé dit seulement « close to ».
- e2-54 : Agents Classic est fermé aux nouveaux clients ; l'énoncé utilise déjà ce nom et décrit un assistant existant.
- e2-57 : L'auteur de l'accord vient du champ LastModifiedBy de l'API ModelPackage, que la page citée liste sans phrase détaillée.
- e3-15 : Les 80 % de la variante sont une hypothèse, pas un chiffre AWS.
- e3-24 : AWS appelle maintenant ce réglage « legacy auto scaling » et recommande le profil de mise à l'échelle géré à partir de Glue 6.0. La réponse couvre les deux.
- e3-25 : L'étiquette ne couvre qu'une liste de services et d'événements ; l'explication le dit avec « prises en charge ».
- e3-33 : On peut maintenant quitter le support étendu avec le paramètre EngineLifecycleSupport, sans dossier de support, mais RDS met alors la version majeure à niveau tout seul. L'option c reste fausse. La preuve sur les réservations est indirecte : frais décrits comme ajoutés à l'instance.
- e4-02 : L'explication de b décrit l'option telle qu'écrite (nouvelles adresses). MGN sait aussi copier l'adresse privée (« Copy Private IP »), ce que l'option n'utilise pas.
- e4-03 : AWS Snowball Edge (option d) n'est plus proposé aux nouveaux clients ; c'est une mauvaise option, donc sans effet sur la clé.
- e4-09 : Deux pages AWS diffèrent sur une exception. https://docs.aws.amazon.com/AWSEC2/latest/APIReference/API_LockSnapshot.html dit que l'instantané ne se supprime qu'après la durée du verrou. https://docs.aws.amazon.com/ebs/latest/userguide/snapshot-lock-concepts.html ajoute que fermer le compte AWS le supprime aussi. Aucune autre option ne résiste mieux.
- e4-13 : La liste des sources de DMS (https://docs.aws.amazon.com/dms/latest/userguide/CHAP_Introduction.Sources.html) ne cite ni Redis ni Valkey : c'est une absence, pas une phrase d'interdiction.
- e4-18 : La liste des sources zero-ETL de Redshift (https://docs.aws.amazon.com/redshift/latest/mgmt/zero-etl-using.html) ne cite pas Teradata : preuve par absence.
- e4-21 : « Route 53 suit l'alarme » est une simplification : il surveille le flux de données de l'alarme, pas son état.
- e4-27 : Twist : ElastiCache propose maintenant aussi un journal durable Multi-AZ avec écritures synchrones (https://aws.amazon.com/elasticache/global-datastore/). MemoryDB reste une réponse juste, mais n'est plus la seule.
- e4-29 : AWS Backup n'écrase pas un objet déjà présent : pour retrouver des objets écrasés, il faut restaurer vers un autre bucket (ou un bucket vidé). Le texte ne le dit pas, mais la clé reste la seule bonne réponse. Un préfixe se restaure comme élément, 5 au plus par tâche. Page : https://docs.aws.amazon.com/aws-backup/latest/devguide/restoring-s3.html
- e5-01 : Le stack refactoring ne prend pas en charge certains types courants (AutoScalingGroup, LaunchTemplate, RecordSet, certificat ACM, Classic Load Balancer). L'instance RDS et l'ALB ne sont pas dans cette liste ; les autres pourraient devoir rester dans la pile d'origine. Page : https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/stack-refactoring.html
- e5-11 : Les 500 ms de l'idée en plus sont un exemple, pas une limite AWS.
- e5-12 : L'explication a est juste pour l'option telle qu'écrite (tout recréer en métriques CloudWatch). Mais Container Insights, dans sa version OpenTelemetry, accepte maintenant PromQL : l'option reste fausse à cause de l'agent dans les clusters. Page : https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/container-insights-eks-otel.html
- e5-17 : La documentation décrit les macros pour la création et la mise à jour seulement ; elle ne dit pas en toutes lettres qu'elles ne s'exécutent pas à la suppression.
- e5-19 : Deux pages officielles se contredisent : https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/stacksets-concepts.html dit qu'une mise à jour du modèle touche toujours toutes les piles, alors que https://docs.aws.amazon.com/AWSCloudFormation/latest/APIReference/API_UpdateStackSet.html permet de viser des OU, les autres instances passant à l'état OUTDATED. La référence de l'API, plus précise, soutient la clé.
- e5-35 : Mon doute à l'aveugle est levé : la page des métriques dit que les refus pour quota comptent dans InvocationClientErrors, pas dans InvocationThrottles.
- e5-44 : Les insights ne couvrent ni les versions de CRD ni les modules installés hors EKS ; l'énoncé n'en parle pas.
- e5-45 : CodePipeline n'a pas de contrôle intégré montré par ces preuves : le pipeline appelle GetCalendarState, par exemple avec une fonction Lambda, comme le dit l'option (« check its state at the start »).

## Relecture des 50 corrections

### Relecture du 2027-01-01

50 textes relus, 3 lots sur 3.

## Problèmes avec preuve retrouvée (3)

### d2-46

- **Constat** (wrong_explanation) : La clé est juste. Mais le « twist » et l'idée à retenir disent que Patch Manager corrige ce qu'Inspector trouve, alors que la question porte aussi sur des images ECR et des fonctions Lambda. Patch Manager ne corrige que des nœuds gérés, comme les instances.
- **Correction proposée** : takeaway | Inspector trouve, Patch Manager corrige. | Inspector trouve, Patch Manager corrige les instances. | Inspector finds, Patch Manager fixes. | Inspector finds, Patch Manager fixes the instances.
twist | Et s'il fallait aussi installer les correctifs ? | Et s'il fallait aussi installer les correctifs sur les instances ? | What if you also had to install the patches? | What if you also had to install the patches on the instances?
- **Preuve** : « Patch Manager automates the process of patching managed nodes with both security-related updates and other types of updates. » https://docs.aws.amazon.com/systems-manager/latest/userguide/patch-manager.html
- **Preuve** : « Amazon Inspector discovers and scans Amazon EC2 instances, container images in Amazon ECR, and Lambda functions. » https://docs.aws.amazon.com/inspector/latest/user/what-is-inspector.html
- **Preuve** : « The Automatically activate Inspector for new member accounts setting activates Amazon Inspector for all future members of your organization. » https://docs.aws.amazon.com/inspector/latest/user/adding-member-accounts.html
- **À contrôler aussi** (Inspector + Patch Manager) : d2-24 ; e2-13 ; faq/detection/items/Inspector corrige-t-il les failles ? ; faq/detection/objects/Scan Inspector
- **Réponse à l'aveugle** : c ; corrigé : c

### d5-26

- **Constat** (wrong_explanation) : Explication D : elle dit « sans traçabilité », alors que l'option D dit que le script écrit le résultat dans un fichier. L'explication contredit son option ; la clé reste bonne.
- **Correction proposée** : d | Manuel, sans traçabilité ni critère d'arrêt. | Manuel, avec pour seule trace un fichier, et sans critère d'arrêt. | Manual, with no traceability or stop criterion. | Manual, with only a file as a trace, and no stop criterion.
- **Preuve** : « Use an error threshold to specify how many automations are allowed to fail before AWS Systems Manager stops sending the automation to other resources. » https://docs.aws.amazon.com/systems-manager/latest/userguide/running-automations-scale-controls.html
- **Preuve** : « Automation includes features, like rate controls, that allow you to control the deployment of an automation across your fleet by specifying a concurrency value and an error threshold. » https://docs.aws.amazon.com/systems-manager/latest/userguide/systems-manager-automation.html
- **Preuve** : « Use an error threshold to specify how many automations are allowed to fail before AWS Systems Manager stops sending the automation to other resources. » https://docs.aws.amazon.com/systems-manager/latest/userguide/running-automations-scale-controls.html
- **À contrôler aussi** (SSH + traçabilité) : rien
- **Remarque** : Contradiction interne entre l'option et son explication : aucune page AWS n'est en cause.
- **Réponse à l'aveugle** : c ; corrigé : c

### d5-29

- **Constat** (wrong_explanation) : Explication D : une SCP qui refuse les actions EC2 bloque les appels d'API des utilisateurs et des rôles, pas les instances déjà en marche ni les rôles liés aux services. « Toutes les charges du compte seraient paralysées » est donc faux ; la clé reste bonne.
- **Correction proposée** : d | Toutes les charges du compte seraient paralysées, sans isoler l'instance. | La gestion d'EC2 serait bloquée dans tout le compte, et l'instance resterait en marche sans être isolée. | Every workload in the account would be paralyzed, without isolating the instance. | EC2 management would be blocked in the whole account, and the instance would keep running without being isolated.
- **Preuve** : « Instead, SCPs are access controls that specify the maximum available permissions for the IAM users and IAM roles in your organization. » https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps.html
- **Preuve** : « SCPs do not affect any service-linked role. » https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps.html
- **Preuve** : « A list of details about the current state of all steps that comprise an execution. » https://docs.aws.amazon.com/systems-manager/latest/APIReference/API_AutomationExecution.html
- **Preuve** : « The existing tracked connections won't be terminated as a result of changing security groups - only future traffic will be effectively blocked by the new security group. » https://docs.aws.amazon.com/guardduty/latest/ug/compromised-ec2.html
- **Preuve** : « GuardDuty sends these notifications in near real-time when it generates a finding with a unique finding ID. » https://docs.aws.amazon.com/guardduty/latest/ug/guardduty_findings_eventbridge.html
- **Preuve** : « If possible, use the following steps to isolate the potentially compromised instance: » https://docs.aws.amazon.com/guardduty/latest/ug/compromised-ec2.html
- **À contrôler aussi** (SCP + paralys) : rien
- **Réponse à l'aveugle** : b ; corrigé : b

## À vérifier (0)


## Remarques sur des textes validés (13)

- d1-67 : Que la network ACL ne se partage pas se déduit de son absence dans la liste des ressources partageables de RAM (https://docs.aws.amazon.com/ram/latest/userguide/shareable.html).
- d1-75 : Que la web ACL ne se partage pas par RAM se déduit de l'absence de WAF dans la liste des ressources partageables (https://docs.aws.amazon.com/ram/latest/userguide/shareable.html).
- d2-32 : Deux pages AWS ne sont plus alignées. https://docs.aws.amazon.com/waf/latest/developerguide/ddos-srt-support.html demande toujours un plan Business ou Enterprise, comme le texte. Mais https://docs.aws.amazon.com/awssupport/latest/user/aws-support-plans.html annonce l'arrêt de Business Support au 1er janvier 2027, remplacé par Business Support+. Le texte suit la page de Shield : à revoir quand elle sera mise à jour.
- d2-34 : La clé reste juste, mais pour un chatbot l'ancrage contextuel demande le niveau Standard des Guardrails : la même page dit que le niveau Classic ne prend pas en charge la conversation. L'explication pourrait le préciser.
- d4-13 : La nouvelle génération de Resilience Hub parle de « service » et de politiques modulaires au lieu d'« application » et d'une paire RTO/RPO (https://docs.aws.amazon.com/resilience-hub/latest/userguide/next-gen-what-changes.html). Le vocabulaire de l'option A est celui de la première version, toujours documentée.
- e1-30 : Un endpoint SageMaker AI peut descendre à zéro instance s'il héberge des inference components (https://docs.aws.amazon.com/sagemaker/latest/dg/endpoint-auto-scaling-zero-instances.html). L'option A n'en parle pas, et il faudrait toujours choisir et faire évoluer les instances GPU : la clé reste seule bonne.
- e2-26 : Option a : la page des ressources partageables de RAM (https://docs.aws.amazon.com/ram/latest/userguide/shareable.html) ne cite pas Secrets Manager ; c'est une preuve par absence.
- e2-38 : La page des sessions FAS (https://docs.aws.amazon.com/IAM/latest/UserGuide/access_forward_access_sessions.html) dit que aws:ViaAWSService est absente d'un appel direct à CloudFormation, alors que les exemples de https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_condition-keys.html la comparent à false, parfois avec BoolIfExists. L'option b reste juste.
- e2-52 : Variante : baliser le contenu d'un document marche si ce texte est placé dans le prompt. S'il revient par un outil (toolResult), la même page dit que le filtre ne l'évalue pas. Le texte ne précise pas ce cas.
- e3-08 : Le délai de 48 heures des métriques reste compatible avec « a few days ».
- e3-14 : La documentation décrit « enforced » pour un démarrage manuel. Son effet sur le redémarrage automatique de RDS après sept jours s'en déduit, aucune page ouverte ne le dit mot pour mot.
- e5-40 : « With respect for the availability » s'appuie sur la pause au-delà de 20 % de nœuds malades. La page node-repair parle d'une action forcée et dit que les Pod disruption budgets sont ignorés sur Auto Mode ; elle ne promet rien de net pour les groupes gérés.
- e5-41 : La copie ancienne n'est gardée que jusqu'au TTL maximum de la politique de cache ; le texte ne le dit pas.

## Relecture des 3 dernières retouches

### Relecture du 2027-01-01

3 textes relus, 1 lots sur 1.

## Problèmes avec preuve retrouvée (0)


## À vérifier (0)


## Remarques sur des textes validés (3)

- d2-46 : Pour les images ECR, l'analyse continue ne dure que pendant la durée de réanalyse configurée (poussées ou utilisées récemment) ; simplification sans effet sur la clé.
- d5-26 : Les exécutions déjà en cours au moment où le seuil est atteint se terminent ; la réponse reste juste.
- d5-29 : Le groupe de sécurité d'isolation ne coupe pas les connexions suivies déjà ouvertes : l'explication b le dit justement (« nouvelles connexions »). L'effacement de la mémoire figure dans le tableau de la page ec2-instance-lifecycle (« The RAM is erased »), trop court pour une citation.
