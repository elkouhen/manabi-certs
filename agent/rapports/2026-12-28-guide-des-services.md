# Relecture du 2026-12-28

130 textes relus, 2 lots sur 2.

## Problèmes avec preuve retrouvée (1)

### faq/audit/services/Audit Manager

- **Constat** (outdated) : what : AWS Audit Manager est fermé aux nouveaux clients, et la ligne le présente comme un choix ouvert à tous.
- **Correction proposée** : CHAMP what | Rassemble les preuves pour un auditeur. | Rassemble les preuves pour un auditeur. Fermé aux nouveaux clients. | Gathers the evidence for an auditor. | Gathers the evidence for an auditor. Closed to new customers.
- **Preuve** : « AWS Audit Manager is no longer open to new customers. Existing customers can continue to use the service as normal. » https://docs.aws.amazon.com/audit-manager/latest/userguide/what-is.html
- **À contrôler aussi** (Audit Manager) : d2-28 ; d4-27 ; e4-10 ; faq/detection/objects/Security standard ; faq/reprise/items/Comment prouver la conformité des sauvegardes ? ; faq/reprise/objects/Resource assignment ; faq/reprise/objects/Backup Audit Manager framework

## À vérifier (0)


## Remarques sur des textes validés (5)

- faq/dns/services/Global Accelerator : Deux adresses en IPv4 ; un accélérateur dual-stack en a quatre.
- faq/gcp-hyb/services/Cloud VPN : Exception : HA VPN sur Cloud Interconnect ne passe pas par Internet.
- faq/iam/services/IAM Identity Center : « tous les comptes » : l'employé n'entre que dans les comptes et applications qu'on lui attribue.
- faq/kms/services/Secrets Manager : « les change tout seul » : hors rotation gérée, la rotation automatique est à configurer (« you can set up automatic rotation »). Le choix du service reste juste.
- faq/stockage/services/Storage Gateway : Cas des volumes stockés (question e1-40) : les données restent sur site et AWS n'en garde que les copies.
