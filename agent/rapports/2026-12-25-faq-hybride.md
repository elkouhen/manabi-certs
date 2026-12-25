# Relecture du 2026-12-25

70 textes relus, 3 lots sur 3.

## Problèmes avec preuve retrouvée (6)

### faq/hybride/items/Comment préférer Direct Connect au VPN ?

- **Constat** (misleading) : Champ a : « À plage égale, AWS préfère Direct Connect » est faux sur un Transit Gateway avec un VPN statique : la route statique passe avant la route propagée par Direct Connect. La règle vaut pour une virtual private gateway, ou pour un VPN en BGP sur Transit Gateway.
- **Correction proposée** : Écrire : « À plage égale, AWS préfère Direct Connect pour répondre ; sur un Transit Gateway, il faut un VPN en BGP, car une route statique passerait devant. Règle aussi ton routeur, avec la préférence locale BGP. » Même ajout en anglais.
- **Preuve** : « When a static route and a propagated route have the same destination, the static route has the higher priority, so the propagated route is not included in the route table. » https://docs.aws.amazon.com/vpc/latest/tgw/how-transit-gateways-work.html
- **Preuve** : « If you prefer the Direct Connect gateway attachment to the VPN attachment, use a BGP VPN connection and propagate the routes in the transit gateway route table. » https://docs.aws.amazon.com/vpc/latest/tgw/how-transit-gateways-work.html
- **Preuve** : « This behavior can be achieved by configuring the office branch devices with higher BGP local preference pointing to the DX peer. » https://docs.aws.amazon.com/reference-architecture-diagrams/latest/hybrid-connectivity-transit-gateway/hybrid-dx-primary-vpn-backup.html
- **À contrôler aussi** (Direct Connect + VPN + plage égale) : faq/transit-gateway/objects/Propagation

### faq/hybride/numbers/Les routes annoncées par le site sur une private ou transit VIF, 1 000 sur demande.

- **Constat** (outdated) : Champ « what » : « 1 000 sur demande » est périmé. On règle soi-même l'allocation jusqu'à 1 000 préfixes par VIF (et par famille IPv4 ou IPv6) avec les prefix controls ; la demande au support ne sert qu'au-delà.
- **Correction proposée** : Remplacer « 1 000 sur demande » par « réglable jusqu'à 1 000 », et « 1,000 on request » par « adjustable up to 1,000 ».
- **Preuve** : « The default allocation is 100 prefixes per VIF for each address family (IPv4 and IPv6). » https://docs.aws.amazon.com/directconnect/latest/UserGuide/prefix-controls.html
- **Preuve** : « You can increase the allocation up to 1,000 prefixes per VIF for each address family. To request a higher limit, open a case with AWS Support. » https://docs.aws.amazon.com/directconnect/latest/UserGuide/prefix-controls.html
- **À contrôler aussi** (préfixes + 1 000 + demande) : rien

### faq/hybride/objects/Local Zone

- **Constat** (misleading) : more : « Tous les services n'y sont pas : garde les bases et le reste dans la Région » laisse croire qu'aucune base n'existe en Local Zone. AWS cite les bases de données parmi les services des Local Zones, et RDS est proposé dans certaines d'entre elles.
- **Correction proposée** : Écrire : « Tous les services n'y sont pas, et la liste change selon la zone (RDS dans quelques-unes) : garde le reste dans la Région. »
- **Preuve** : « AWS Local Zones places compute, storage, database, and other select AWS resources close to large population and industry centers. » https://docs.aws.amazon.com/local-zones/latest/ug/what-is-aws-local-zones.html
- **Preuve** : « A Local Zone is an extension of an AWS Region in geographic proximity to your users. » https://docs.aws.amazon.com/local-zones/latest/ug/how-local-zones-work.html
- **Preuve** : « To use a Local Zone, you must first enable it. Next, you create a subnet in the Local Zone. » https://docs.aws.amazon.com/local-zones/latest/ug/how-local-zones-work.html
- **Preuve** : « you can easily run highly-demanding applications that require single-digit millisecond latencies to your end-users » https://aws.amazon.com/about-aws/global-infrastructure/regions_az/
- **À contrôler aussi** (Local Zone + bases) : rien
- **Remarque** : Constat mineur : garder la base dans la Région reste un choix valable dans la plupart des zones.

### faq/hybride/objects/Outposts server

- **Constat** (outdated) : more : « À choisir pour un magasin ou une clinique » est périmé. AWS a arrêté la vente des Outposts servers 1U et 2U et n'accepte plus de nouveaux clients ; « seulement le disque local » est faux aussi, car des volumes de baies tierces peuvent s'attacher.
- **Correction proposée** : Remplacer le conseil par : « AWS ne le vend plus et oriente vers les racks ; il reste possible à l'examen pour un petit site. » Écrire « pas d'EBS : disque local ou baie de stockage tierce ».
- **Preuve** : « AWS has discontinued sales for both 1U Outposts server and the 2U Outposts server. » https://docs.aws.amazon.com/outposts/latest/server-userguide/what-is-outposts.html
- **Preuve** : « we are no longer accepting new customers for the original Outposts server offering and are supporting impacted customers to migrate to Outposts racks » https://docs.aws.amazon.com/outposts/latest/server-userguide/what-is-outposts.html
- **Preuve** : « You can now attach block data volumes backed by compatible third-party block storage systems during the instance-launch process on Outpost. » https://docs.aws.amazon.com/outposts/latest/server-userguide/doc-history.html
- **À contrôler aussi** (Outposts server) : rien

### faq/hybride/objects/Virtual private gateway

- **Constat** (misleading) : more : « Dès que plusieurs VPC doivent joindre le site, prends un Transit Gateway » est trop absolu. Avec Direct Connect, une Direct Connect gateway associée à la virtual private gateway de chaque VPC relie plusieurs VPC sans Transit Gateway.
- **Correction proposée** : Écrire : « Pour plusieurs VPC en VPN, prends un Transit Gateway ; en Direct Connect, une Direct Connect gateway peut aussi relier plusieurs virtual private gateways. »
- **Preuve** : « You can associate a virtual private gateway with a Direct Connect gateway to enable connectivity between your Direct Connect connection and VPCs across different accounts and Regions. » https://docs.aws.amazon.com/directconnect/latest/UserGuide/virtualgateways.html
- **Preuve** : « You can attach one virtual private gateway to a VPC at a time. » https://docs.aws.amazon.com/vpn/latest/s2svpn/vpn-limits.html
- **Preuve** : « does not support Equal Cost Multi Path (ECMP) for egress data path in the case of multiple AWS Site to Site VPN tunnels terminating on the same VGW » https://aws.amazon.com/directconnect/resiliency-recommendation/
- **Preuve** : « If you have configured a backup IPsec VPN connection instead, all VPC traffic will failover to the VPN connection automatically. » https://aws.amazon.com/directconnect/faqs/
- **À contrôler aussi** (plusieurs VPC + Transit Gateway) : rien

### faq/hybride/objects/Wavelength Zone

- **Constat** (wrong) : more : « Il n'aide que les abonnés de cet opérateur » est trop absolu. Certains opérateurs partenaires, comme Orange, acceptent aussi le trafic entrant venu de l'extérieur de leur réseau.
- **Correction proposée** : Écrire : « Il aide surtout les abonnés de cet opérateur : l'accès depuis internet est fermé chez la plupart des partenaires. »
- **Preuve** : « There is generally no inbound connection configuration from the internet to a Wavelength Zone through the carrier gateway with the exception of select partners. » https://docs.aws.amazon.com/wavelength/latest/developerguide/carrier-gateways.html
- **Preuve** : « The following CSP partners that offer AWS Wavelength Zones have expanded the available ingress traffic flows: » https://docs.aws.amazon.com/wavelength/latest/developerguide/multi-access.html
- **Preuve** : « application traffic from 5G devices can reach application servers running in Wavelength Zones without leaving the telecommunications network » https://docs.aws.amazon.com/whitepapers/latest/aws-overview/compute-services.html
- **Preuve** : « It allows inbound traffic from a carrier network in a specific location, and allows outbound traffic to the carrier network and internet. » https://docs.aws.amazon.com/wavelength/latest/developerguide/what-is-wavelength.html
- **À contrôler aussi** (Wavelength + abonnés) : rien
- **Remarque** : Constat mineur : la règle « 5G = Wavelength » reste juste à l'examen.

## À vérifier (0)


## Remarques sur des textes validés (27)

- faq/hybride/items/À quoi sert une Direct Connect gateway ? : AWS documente une exception : si le site annonce un supernet couvrant les VPC sur la même VIF, ils peuvent communiquer via l'équipement Direct Connect.
- faq/hybride/items/Combien de temps pour obtenir Direct Connect ? : Preuve du délai tirée d'un billet AWS (6 à 8 semaines). Le guide AWS PrivateLink pour SaaS parle de quelques jours si tous les prérequis sont réunis, davantage sinon.
- faq/hybride/items/Comment dépasser le débit d'un tunnel VPN ? : ECMP exige un routage dynamique (BGP).
- faq/hybride/items/Dedicated ou hosted connection ? : MACsec demande un port de 10 Gbit/s ou plus : le port de 1 Gbit/s est exclu.
- faq/hybride/items/Direct Connect ou VPN ? : AWS écrit « plus constant qu'internet », sans garantir un débit ou une latence constants.
- faq/hybride/items/MACsec ou VPN sur Direct Connect ? : « Sur tout type de connexion » se déduit : le VPN en IP privées passe par une transit VIF, admise sur toute connexion dédiée ou hébergée.
- faq/hybride/items/Outposts marche-t-il sans la Région ? : La garantie écrite de fonctionnement hors ligne (jusqu'à 30 jours) vise les racks de deuxième génération avec LocalBoot.
- faq/hybride/items/Outposts, Local Zones ou EKS Anywhere ? : Les pages produit AWS annoncent l'arrêt des ventes des Outposts servers et la fin des commandes de racks Gen1 après le 31 décembre 2026 ; la fiche, générale, reste juste.
- faq/hybride/items/Quel débit pour un tunnel VPN ? : Les tunnels à 5 Gbit/s exigent un Transit Gateway ou Cloud WAN, pas une virtual private gateway.
- faq/hybride/items/Quel type de Storage Gateway choisir ? : FSx File Gateway, absent de la fiche, est fermé aux nouveaux clients : l'omission est justifiée.
- faq/hybride/items/Virtual private gateway ou Transit Gateway ? : L'absence de surcoût d'attachment se déduit des deux pages de tarification ; aucune page trouvée ne l'écrit telle quelle.
- faq/hybride/numbers/Le maximum de virtual private gateways par Direct Connect gateway. : La page des quotas Direct Connect (limits.html) donne aussi 20 et précise que cette limite ne peut pas être relevée.
- faq/hybride/objects/Accelerated VPN : Pour Direct Connect, AWS n'écrit l'interdiction que pour la public VIF.
- faq/hybride/objects/Authorization rule : 10.20.0.0/16 est une plage d’exemple : la preuve porte sur le mécanisme, pas sur la plage.
- faq/hybride/objects/BGP session : Nouveauté à connaître : la limite de 100 est un défaut, relevable jusqu'à 1 000 routes par famille d'adresses. « Résume tes plages » n'est donc plus la seule solution.
- faq/hybride/objects/Client VPN endpoint : Un endpoint peut aussi s'associer directement à un Transit Gateway : la facturation se fait alors par AZ associée.
- faq/hybride/objects/Connexion Direct Connect : Preuve du délai tirée d'un billet AWS (6 à 8 semaines). Le guide AWS PrivateLink pour SaaS parle de quelques jours si tous les prérequis sont réunis, davantage sinon.
- faq/hybride/objects/Customer gateway device : ESP (protocole IP 50) figure dans les tableaux de FirewallRules.html, mais pas dans une phrase citable.
- faq/hybride/objects/Direct Connect gateway : Exception documentée depuis novembre 2021 : si un supernet est annoncé vers des VPC dont les VGW partagent la même Direct Connect gateway et la même VIF, ils peuvent communiquer. AWS déconseille d'annoncer ce supernet, et la règle générale de la fiche est celle de la documentation.
- faq/hybride/objects/Jumbo frames : La coupure n'a lieu que si la connexion physique n'acceptait pas encore les jumbo frames.
- faq/hybride/objects/MACsec : MACsec existe aussi sur les interconnexions des partenaires, mais pas sur les hosted connections.
- faq/hybride/objects/Outposts rack : « Fixe » veut dire finie, sans élasticité : on peut commander de la capacité en plus. AWS ne prend plus de commandes de racks Gen1 après le 31 décembre 2026 ; la Gen2 reste en vente. EKS et S3 figurent dans la liste des ressources de la page, sans phrase citable.
- faq/hybride/objects/Private VIF : Exception documentée depuis novembre 2021 : si un supernet est annoncé vers des VPC dont les VGW partagent la même Direct Connect gateway et la même VIF, ils peuvent communiquer. AWS déconseille d'annoncer ce supernet, et la règle générale de la fiche est celle de la documentation.
- faq/hybride/objects/Public VIF : À défaut d'adresses à soi, on peut demander un /31 public au support AWS.
- faq/hybride/objects/Storage Gateway : FSx File Gateway est fermé aux nouveaux clients ; la fiche ne le cite pas. En mode stored, Volume Gateway garde toutes les données sur site, pas seulement un cache.
- faq/hybride/objects/Transit VIF : La transit VIF sert aussi à joindre un réseau Cloud WAN, ce que la fiche ne dit pas.
- faq/hybride/objects/VPN Concentrator : Les débits peuvent être relevés en contactant AWS Support.
