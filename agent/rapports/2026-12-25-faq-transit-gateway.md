# Relecture du 2026-12-25

67 textes relus, 3 lots sur 3.

## Problèmes avec preuve retrouvée (7)

### faq/transit-gateway/architectures/Inspection centrale

- **Constat** (outdated) : `what` dit qu'un pare-feu tiers exige un VPC d'inspection et l'appliance mode. Un pare-feu tiers derrière un Gateway Load Balancer se rattache désormais directement au Transit Gateway par un network function attachment, et l'appliance mode s'y active tout seul.
- **Correction proposée** : Remplacer la seconde phrase par : « Un pare-feu tiers se rattache aussi, derrière un Gateway Load Balancer. Si tu passes par ton propre VPC d'inspection, active l'appliance mode. » Corriger aussi l'anglais.
- **Preuve** : « You can create a network function attachment to connect your transit gateway directly to AWS Network Firewall. » https://docs.aws.amazon.com/vpc/latest/tgw/tgw-nf-fw.html
- **Preuve** : « Use this attachment type for firewall appliances that you deploy or for a firewall-as-a-service (FWaaS) offering. » https://docs.aws.amazon.com/vpc/latest/tgw/tgw-nf-fw.html
- **Preuve** : « Compared to an inspection VPC you build yourself, there are no endpoint subnets, endpoint route tables, or inspection VPC attachment to build and maintain. » https://aws.amazon.com/blogs/networking-and-content-delivery/introducing-resource-context-for-firewall-policies-with-aws-transit-gateway/
- **À contrôler aussi** (pare-feu tiers + VPC d'inspection) : rien

### faq/transit-gateway/items/Quels types d'attachments existent ?

- **Constat** (outdated) : Champ `a` : la liste répond à « quels types existent » mais omet deux types que la page AWS énumère, le Client VPN et le VPN Concentrator.
- **Correction proposée** : Remplacer « VPN » par « VPN Site-to-Site, VPN Concentrator, Client VPN » en français, et de même en anglais.
- **Preuve** : « A Client VPN endpoint to a transit gateway » https://docs.aws.amazon.com/vpc/latest/tgw/what-is-transit-gateway.html
- **Preuve** : « A VPN Concentrator to a transit gateway » https://docs.aws.amazon.com/vpc/latest/tgw/what-is-transit-gateway.html
- **Preuve** : « When you associate a Client VPN endpoint with a transit gateway, a Client VPN attachment is automatically created » https://docs.aws.amazon.com/vpc/latest/tgw/tgw-client-vpn-attachments.html
- **À contrôler aussi** (attachments + Connect + fonction réseau) : rien

### faq/transit-gateway/objects/Network function attachment

- **Constat** (misleading) : more : « le pare-feu s'attache au hub sans VPC à gérer » ne vaut que pour Network Firewall. Avec un Gateway Load Balancer, tu gardes le VPC des appliances ; seuls disparaissent les endpoints et l'attachment du VPC d'inspection.
- **Correction proposée** : Écrire « Avec Network Firewall, il n'y a plus de VPC à gérer ; avec un Gateway Load Balancer, tu gardes celui des appliances. » Même correction en anglais.
- **Preuve** : « you must have a Gateway Load Balancer with healthy appliance targets and a VPC endpoint service that fronts the security appliance deployment. » https://docs.aws.amazon.com/vpc/latest/tgw/manage-nf-attachment-gwlb.html
- **Preuve** : « The inspection VPC is created in the firewall account and owned by the security team that manages and configures firewall policies. » https://aws.amazon.com/blogs/networking-and-content-delivery/introducing-resource-context-for-firewall-policies-with-aws-transit-gateway/
- **Preuve** : « With Network Firewall integration, you no longer need to create and manage inspection VPCs for your Network Firewall deployments. » https://docs.aws.amazon.com/vpc/latest/tgw/how-transit-gateways-work.html
- **Preuve** : « Transit Gateway appliance mode is automatically activated on the native attachment, which provides symmetric routing for stateful inspection without requiring manual configuration. » https://aws.amazon.com/blogs/networking-and-content-delivery/deployment-models-for-aws-network-firewall-transit-gateway-attachment-and-multiple-vpc-endpoints/
- **À contrôler aussi** (Gateway Load Balancer + sans VPC) : rien

### faq/transit-gateway/objects/Peering attachment

- **Constat** (wrong) : more : « Il n'est pas transitif entre trois hubs » contredit le routage décrit par AWS : un paquet venu d'un attachment repart vers tout autre attachment, peering compris, si une route statique existe. AWS conseille même un hub central entre plusieurs Transit Gateways.
- **Correction proposée** : Remplacer par « Pour traverser un hub intermédiaire, écris les routes statiques sur chaque hub. » Même correction en anglais.
- **Preuve** : « When a packet comes from one attachment, it is routed to another attachment using the route that matches the destination IP address. » https://docs.aws.amazon.com/vpc/latest/tgw/how-transit-gateways-work.html
- **Preuve** : « The target of these routes could be any transit gateway attachment. » https://docs.aws.amazon.com/vpc/latest/tgw/what-is-transit-gateway.html
- **Preuve** : « The hub approach allows you to control traffic between AWS Regions and potentially between different divisions from a single connectivity hub in each AWS Region. » https://aws.amazon.com/blogs/networking-and-content-delivery/aws-transit-gateway-now-supports-intra-region-peering/
- **Preuve** : « For transit gateway peering attachments, only static routes are supported. » https://docs.aws.amazon.com/vpc/latest/tgw/how-transit-gateways-work.html
- **Preuve** : « Therefore traffic is encrypted using AES-256 encryption at the virtual network layer as it travels between Regions. » https://docs.aws.amazon.com/vpc/latest/tgw/tgw-peering.html
- **À contrôler aussi** (peering + transitif + hubs) : rien
- **Remarque** : Constat déduit de deux règles générales et du conseil de hub central ; aucune page trouvée ne dit explicitement « transitif » ni « non transitif » pour trois hubs.

### faq/transit-gateway/objects/Transit Gateway CIDR block

- **Constat** (outdated) : more : « Sans ces usages, tu n'en as pas besoin » ne cite que Connect et le VPN privé sur Direct Connect. Un attachment Client VPN exige aussi un bloc CIDR sur le hub.
- **Correction proposée** : Ajouter Client VPN aux usages : « Elles servent aux tunnels GRE de Connect, au VPN privé sur Direct Connect et aux attachments Client VPN. » Même ajout en anglais.
- **Preuve** : « Transit gateway CIDR blocks are used if you are configuring Connect (GRE) attachments, PrivateIP VPNs, or Client VPN attachments. » https://docs.aws.amazon.com/vpc/latest/tgw/create-tgw.html
- **Preuve** : « Your transit gateway must have an assigned IPv4 or IPv6 CIDR block before you can create a Client VPN attachment. » https://docs.aws.amazon.com/vpc/latest/tgw/tgw-client-vpn-attachments.html
- **Preuve** : « You can specify a size /24 CIDR block or larger (for example, /23 or /22) for IPv4 » https://docs.aws.amazon.com/vpc/latest/tgw/create-tgw.html
- **À contrôler aussi** (CIDR + Connect + VPN privé) : rien

### faq/transit-gateway/objects/Transit Gateway policy table

- **Constat** (outdated) : `what` et `more` limitent la policy table au peering avec Cloud WAN. Elle sert désormais au policy-based routing (PBR) sur les attachments du hub : tes règles choisissent la table de routage selon les IP source et destination, les ports et le protocole.
- **Correction proposée** : `what` : « Choisit la table de routage selon des règles : IP source et destination, ports, protocole. » `more` : présenter le peering Cloud WAN comme un second usage, où AWS gère lui-même les règles par segment. Corriger aussi l'anglais.
- **Preuve** : « With PBR, forwarding decisions can be based on a combination of packet attributes including source and destination IP addresses, source and destination ports, and protocol rather than destination IP address alone. » https://docs.aws.amazon.com/vpc/latest/tgw/tgw-policy-tables.html
- **Preuve** : « You can add customer entries to the same policy table for use with other attachment types. » https://docs.aws.amazon.com/vpc/latest/tgw/tgw-policy-tables-limitations.html
- **À contrôler aussi** (policy table + Cloud WAN) : rien

### faq/transit-gateway/objects/VPN ECMP support

- **Constat** (misleading) : more : « une seule connexion reste limitée au débit d'un tunnel » est faux pour une connexion VPN, qui a deux tunnels et atteint environ 2,5 Gbit/s avec ECMP. C'est un flux qui reste limité à un tunnel.
- **Correction proposée** : Écrire « un seul flux reste limité au débit d'un tunnel », et « a single flow » en anglais.
- **Preuve** : « with just a single Amazon VPN that has two tunnels, customer can push up to approximately 2.5 Gbps of total bandwidth. » https://aws.amazon.com/blogs/networking-and-content-delivery/aws-site-to-site-vpn-choosing-the-right-options-to-optimize-performance/
- **Preuve** : « Single flow is mapped to single tunnel, so it cannot get more than 1.25Gbps throughput. » https://aws.amazon.com/blogs/networking-and-content-delivery/scaling-vpn-throughput-using-aws-transit-gateway/
- **Preuve** : « A single VPN tunnel still has a maximum throughput of 1.25 Gbps. » https://aws.amazon.com/blogs/networking-and-content-delivery/scaling-vpn-throughput-using-aws-transit-gateway/
- **Preuve** : « Note that ECMP isn’t supported on VPN connections to Virtual Private Gateways (VGWs). » https://aws.amazon.com/blogs/networking-and-content-delivery/aws-site-to-site-vpn-choosing-the-right-options-to-optimize-performance/
- **À contrôler aussi** (seule connexion + tunnel) : faq/transit-gateway/objects/VPN attachment

## À vérifier (0)


## Remarques sur des textes validés (21)

- faq/transit-gateway/items/Comment faire inspecter tout le trafic ? : Le schéma reste valable, mais un network function attachment (Network Firewall ou Gateway Load Balancer) évite aujourd'hui de gérer un VPC d'inspection et active le mode appliance tout seul.
- faq/transit-gateway/items/Comment le partager entre comptes ? : « Chaque compte crée son attachment » vaut pour les VPC : un VPN attachment Site-to-Site se crée dans le compte propriétaire du Transit Gateway.
- faq/transit-gateway/items/Peut-on faire du multicast dans AWS ? : Aucune page trouvée ne dit mot pour mot qu'un VPC seul ne transmet pas le multicast ; la preuve est indirecte (AWS passe par un Transit Gateway même pour un seul VPC).
- faq/transit-gateway/items/Que paie-t-on ? : Exception : les données qui arrivent par un peering attachment ne sont pas facturées en traitement par le Transit Gateway qui les reçoit.
- faq/transit-gateway/items/Transit Gateway ou peering ? : « Deux ou trois VPC » est un ordre de grandeur : le livre blanc AWS conseille le peering en dessous de 10 VPC.
- faq/transit-gateway/numbers/Le débit maximal d'un attachement VPC, par AZ et par sens. : AWS présente ce débit comme une valeur par défaut, qui peut être dépassée avec l'aide du SA ou du TAM.
- faq/transit-gateway/numbers/Le quota annoncé par un Transit Gateway vers le site, sur une transit VIF. : Les 200 préfixes additionnent IPv4 et IPv6.
- faq/transit-gateway/numbers/Le total de toutes les tables de routage d'un Transit Gateway. : Valeur par défaut : une hausse se demande au SA ou au TAM.
- faq/transit-gateway/objects/Appliance mode : L'appliance mode s'active désormais tout seul sur les network function attachments (Network Firewall et Gateway Load Balancer) ; le réglage manuel ne concerne que l'attachment d'un VPC d'inspection.
- faq/transit-gateway/objects/Blackhole route : L'usage « couper vite un réseau compromis » est une déduction du fonctionnement, sans citation AWS.
- faq/transit-gateway/objects/Core network Cloud WAN : AWS parle de « quelques Régions » (a few), sans fixer de seuil à une ou deux.
- faq/transit-gateway/objects/Direct Connect gateway attachment : L'exclusion de la private VIF est prouvée indirectement : AWS réserve la transit VIF à l'accès aux Transit Gateways.
- faq/transit-gateway/objects/Global network : « Il ne transporte aucun trafic » se déduit de la définition de conteneur ; AWS ne l'écrit pas ainsi.
- faq/transit-gateway/objects/Multicast domain : AWS avertit que ce multicast peut ne pas convenir au trading à haute fréquence : l'exemple « données de marché » reste juste, mais pas pour ce cas.
- faq/transit-gateway/objects/Network function group : Le groupe accepte aussi d'autres attachments que ceux des VPC d'inspection, comme SSE connect.
- faq/transit-gateway/objects/Prefix list reference : La règle du nombre maximal d'entrées vient de la page générale des prefix lists ; la page des quotas Transit Gateway ne la répète pas.
- faq/transit-gateway/objects/Route Analyzer : Limites non dites : Route Analyzer ne marche pas avec un peering dans la même Région, et Reachability Analyzer exige une source et une destination dans la même Région.
- faq/transit-gateway/objects/Segment : L'étiquette lue par la politique est celle de l'attachment, pas celle du VPC lui-même : « attachments are tagged ».
- faq/transit-gateway/objects/Static route : Non prouvé : « si l'attachment disparaît, elle devient un trou noir ». L'API connaît l'état blackhole d'une route, mais aucune page AWS trouvée ne le relie à la suppression de l'attachment. Autre nuance : le peering avec Cloud WAN fait exception, il n'accepte que des routes dynamiques (cloudwan-peerings.html) ; la règle vaut entre deux Transit Gateways.
- faq/transit-gateway/objects/Transit Gateway ASN : AWS formule l'ASN unique comme une recommandation. Pour le changer, il faut supprimer les attachments VPN, Direct Connect et Connect, ce qui va plus loin que couper les sessions BGP.
- faq/transit-gateway/objects/Transit Gateway Flow Logs : Entrée et sortie : champs tgw-attachment-id et tgw-pair-attachment-id de la page Flow Logs.
