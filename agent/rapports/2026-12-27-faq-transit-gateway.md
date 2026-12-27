# Relecture du 2026-12-27

30 textes relus, 1 lots sur 1.

## Problèmes avec preuve retrouvée (4)

### faq/transit-gateway/objects/Client VPN attachment

- **Constat** (misleading) : « Deux conditions » est incomplet : le CIDR block et la propagation ne suffisent pas pour joindre « les VPC et les sites reliés au hub ». Il faut aussi des routes et des règles d'autorisation sur l'endpoint Client VPN, car l'accès est refusé par défaut, et une route de retour dans les VPC.
- **Correction proposée** : Remplacer « Deux conditions : … » par : « Côté hub, il faut un CIDR block et la propagation active pour cet attachment. Côté Client VPN, il faut une route et une règle d'autorisation vers chaque réseau ; chaque VPC a aussi besoin d'une route de retour. » Même correction en anglais.
- **Preuve** : « When you associate a Transit Gateway with a Client VPN endpoint, the connected VPN clients can access all the resources connected to the Transit Gateway if appropriate routes and authorization rules are configured in the Client VPN endpoint. » https://docs.aws.amazon.com/vpn/latest/clientvpn-admin/cvpn-tgw.html
- **Preuve** : « Return routes must be configured in VPC route tables to direct traffic destined for the client CIDR range to the Transit Gateway. » https://docs.aws.amazon.com/vpn/latest/clientvpn-admin/cvpn-tgw.html
- **Preuve** : « To allow access to a destination network, an authorization rule must be explicitly added. The default behavior is to deny access. » https://docs.aws.amazon.com/vpn/latest/clientvpn-admin/cvpn-working-rules.html
- **À contrôler aussi** (Client VPN + Deux conditions) : rien
- **Remarque** : Autres limites utiles : un même endpoint ne mélange pas associations de sous-réseaux VPC et Transit Gateway, et l'autorisation par security group n'est pas possible. La page Transit Gateway dit « IPv4 or IPv6 CIDR block », celle de Client VPN exige un bloc IPv4 : https://docs.aws.amazon.com/vpc/latest/tgw/tgw-client-vpn-attachments.html et https://docs.aws.amazon.com/vpn/latest/clientvpn-admin/cvpn-tgw.html

### faq/transit-gateway/objects/Encryption Support

- **Constat** (misleading) : « more » présente le chiffrement comme une simple option à activer et ne signale qu'un cas limite, le VPC sans mode enforce. Il tait que l'option est incompatible avec les attachments peering, Connect, network function (donc Network Firewall), VPN Concentrator et Client VPN, ainsi qu'avec le security group referencing et le multicast : à l'examen, on la choisirait à tort sur un hub qui les utilise.
- **Correction proposée** : Ajouter après « l'activer toi-même sur le hub » : « Piège : il est incompatible avec peering, Connect, network function, VPN Concentrator, Client VPN, security group referencing et multicast. » Même ajout en anglais.
- **Preuve** : « Connect attachments, Peering attachments, network function attachments, VPN Concentrator attachments, Client VPN attachments, security group references, and multicast features are not supported with Encryption Support. » https://docs.aws.amazon.com/vpc/latest/tgw/tgw-encryption-support.html
- **À contrôler aussi** (Encryption Support + enforce) : rien
- **Remarque** : Le reste du texte est prouvé. « sans changer les applications » n'est écrit nulle part ; la page dit seulement que la migration ne coupe pas le trafic, et le mode enforce exige des instances Nitro compatibles. L'activation se fait sur un hub existant, pas à sa création.

### faq/transit-gateway/objects/SSE connect attachment

- **Constat** (misleading) : « Network function attachment garde l'inspection chez toi » est faux en général : avec un Gateway Load Balancer, cet attachment sert aussi à un pare-feu vendu comme un service, donc géré par un fournisseur. La fiche « Network function attachment » du même lot le dit d'ailleurs. L'anglais a la même erreur (« keeps the inspection on your side »).
- **Correction proposée** : Remplacer la deuxième phrase de « what » par : « Network function attachment, lui, relie le hub à Network Firewall ou à un Gateway Load Balancer. » En anglais : « A network function attachment connects the hub to Network Firewall or a Gateway Load Balancer. »
- **Preuve** : « Use this attachment type for firewall appliances that you deploy or for a firewall-as-a-service (FWaaS) offering. » https://docs.aws.amazon.com/vpc/latest/tgw/tgw-nf-fw.html
- **À contrôler aussi** (Network function attachment + chez toi) : rien
- **Remarque** : « puis il propage la route par défaut » : cela suppose d'avoir associé l'attachment à une table et activé la propagation (« associate it with a transit gateway route table and enable route propagation »). À préciser en même temps.

### faq/transit-gateway/objects/VPN Concentrator attachment

- **Constat** (misleading) : « more » donne « 100 sites au plus par Concentrator, à 100 Mbit/s au plus chacun », ce qui laisse croire à 10 Gbit/s au total. AWS plafonne le débit cumulé d'un Concentrator à 5 Gbit/s : les deux maximums ne se cumulent pas.
- **Correction proposée** : Écrire : « 100 sites au plus par Concentrator, à 100 Mbit/s au plus chacun et 5 Gbit/s au total. » Même ajout en anglais (« and 5 Gbps in total »).
- **Preuve** : « Currently, Site-to-Site VPN Concentrators support 5 Gbps aggregate bandwidth. » https://docs.aws.amazon.com/vpn/latest/s2svpn/vpn-concentrator.html
- **À contrôler aussi** (VPN Concentrator + 100 Mbit/s) : rien
- **Remarque** : Les chiffres 25, 100 et 100 Mbit/s sont exacts pris un à un. Le Concentrator ne marche qu'avec Transit Gateway (ni Cloud WAN, ni virtual private gateway), ni en VPN privé sur Direct Connect. « Un VPN attachment classique ne porte qu'une connexion » n'a qu'une preuve indirecte : « You can create a Site-to-Site VPN connection as an attachment on a transit gateway ».

## À vérifier (0)


## Remarques sur des textes validés (8)

- faq/transit-gateway/items/Que faire si deux VPC ont les mêmes adresses ? : Réponse confirmée sur la page. Non dit : chaque VPC doit router la plage de remplacement de l'autre vers le hub, et 1:1 NAT ne traite que l'IPv4.
- faq/transit-gateway/objects/1:1 NAT : Texte exact, mais il tait trois limites : IPv4 seulement ; impossible sur un VPC attachment en appliance mode ; non pris en charge pour Client VPN, network function et le peering Cloud WAN. Ajout conseillé : « IPv4 seulement, et pas sur un attachment en appliance mode. »
- faq/transit-gateway/objects/Direct Connect gateway attachment : L'interdiction de la private VIF se déduit de l'usage réservé à chaque type de VIF ; aucune phrase ne l'énonce telle quelle.
- faq/transit-gateway/objects/Flexible cost allocation : Page vérifiée, texte exact. Non dit : le multicast est aussi exclu, et chaque hub relié par peering applique sa propre policy.
- faq/transit-gateway/objects/Global network : « Il ne transporte aucun trafic » se déduit de son rôle de conteneur ; aucune phrase ne l'énonce.
- faq/transit-gateway/objects/Peering attachment : Le passage 7 parle du peering entre Cloud WAN et un hub, pas du routage entre Régions : il ne prouve qu'en partie la dernière phrase.
- faq/transit-gateway/objects/Route Analyzer : Reachability Analyzer exige que la source et la destination soient dans la même Région : il ne remplace pas Route Analyzer entre deux Régions.
- faq/transit-gateway/objects/Security group referencing : Non dit : le référencement ne marche pas à travers un VPC d'inspection (Gateway Load Balancer ou Network Firewall).

## Seconde relecture, après correction


6 textes relus, 1 lots sur 1.

## Problèmes avec preuve retrouvée (1)

### faq/transit-gateway/objects/Flexible cost allocation

- **Constat** (misleading) : « ni la facture horaire des attachments, ni celle du multicast » : « celle » reprend « facture horaire », donc le texte annonce une facture horaire du multicast. AWS exclut les données traitées en multicast, pas un coût horaire. L'anglais a la même erreur (« nor that of multicast »).
- **Correction proposée** : Écrire : « Piège : elle ne s'applique ni aux heures d'attachment, ni aux données traitées en multicast. » En anglais : « Trap: it applies neither to attachment hours nor to data processed by multicast. »
- **Preuve** : « Flexible cost allocation does not apply to attachments hourly usage and multicast data processing usage. » https://docs.aws.amazon.com/vpc/latest/tgw/metering-policy.html
- **À contrôler aussi** (facture horaire + multicast) : rien

## À vérifier (0)


## Remarques sur des textes validés (4)

- faq/transit-gateway/objects/1:1 NAT : Les deux limites ajoutées sont exactes, mais aucun passage joint ne les prouvait : preuves ajoutées. La liste n'est pas complète : Client VPN, network function et le peering Cloud WAN ne sont pas pris en charge non plus.
- faq/transit-gateway/objects/Client VPN attachment : Anglais ambigu : dans « Each VPC also needs a return route. Another account can create it », « it » peut désigner la route. Préférer « Another account can create the attachment ».
- faq/transit-gateway/objects/Encryption Support : Les sept incompatibilités sont prouvées par le passage 7. « sans changer les applications » ne vaut qu'avec des instances Nitro compatibles : les anciennes instances doivent être changées ou chiffrer elles-mêmes en TLS. Preuve ajoutée, absente des passages joints.
- faq/transit-gateway/objects/VPN Concentrator attachment : « Ne porte qu'une connexion » n'a qu'une preuve indirecte. Les 5 Gbit/s sont la valeur actuelle ; AWS invite à contacter le support pour davantage.
