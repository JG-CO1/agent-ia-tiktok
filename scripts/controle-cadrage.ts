/**
 * Contrôle de cadrage (correction de Gabriel du 23 décembre : personnages ENTIERS dans l'image) : projette le corps de chaque personnage dans l'image, dix fois par seconde.
 *   npx tsx scripts/controle-cadrage.ts <id> [--debut s] [--fin s] [--tout] [--json fichier]
 * Règles : au moins 2 plans sur 3 où ceux qui parlent ou agissent sont vus de la tête aux pieds ; gros plan ≤ 1 plan sur 4, 1,5 s au plus, jamais seul dans une scène ;
 * GRAVE : le visage de quelqu'un qui parle est coupé plus de 0,5 s ; moyen : personnage coupé par le bord plus de 0,5 s hors gros plan ; léger : hors de la zone sûre (3 % sur les côtés, 12 % en haut, 20 % en bas pour un Short).
 * Pour chaque plan fautif, l'outil propose un réglage : `fov` et `look` qui font entrer tout le monde (« tous ») ou le personnage principal (« principal »), sans déplacer la caméra
 * (donc sans la faire entrer dans un mur) ; au-delà de 62° il dit de reculer. Écrit histoires/sorties/<id>/cadrage.json ; code de sortie 1 s'il reste une alerte grave.
 */
import { prendrePlace } from "./place";

await prendrePlace(); // trois outils à la fois au plus ; le vrai programme est dans controle-cadrage-corps.ts
await import("./controle-cadrage-corps");
export {};
