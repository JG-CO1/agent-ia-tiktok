/**
 * Recadre tout seul les plans d'un récit pour que les personnages soient ENTIERS dans l'image (correction de Gabriel du 23 décembre 2026).
 *   npx tsx scripts/recadrer.ts <id> [--plans s1p1,s2p3] [--sans-gros] [--efface]
 * Pour chaque plan fautif (voir controle-cadrage.ts), cherche une place de caméra : recul, petit décalage et élévation autour de la caméra écrite, sans traverser un mur ni un objet,
 * sans rien devant le visage, puis vise et ouvre le champ juste ce qu'il faut. Le mouvement écrit dans le plan est gardé. Un gros plan trop long devient « entier, puis gros plan de 1,4 s ».
 * Écrit video/histoire/blocs/cadrages/<id>.json (réglages par plan) ; un réglage avec "main": true n'est plus touché. Ensuite : controle-cadrage.ts, controle-physique.ts et croquis.ts.
 */
import { prendrePlace } from "./place";

await prendrePlace();
await import("./recadrer-corps");
export {};
