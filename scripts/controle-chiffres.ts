/**
 * NIVEAU 99 : les niveaux au-dessus des têtes sont-ils ENTIERS dans l'image, assez grands, jamais cachés ? (`controle-cadrage.ts` ne voit que les corps.)
 *   npx tsx scripts/controle-chiffres.ts <id> [--lieu maison] [--tout]
 * Un chiffre dont le centre est dans le cadre doit y être entier (marge 2 %) et mesurer au moins 3 % de la hauteur ; Short : au-dessus de y = 1230 et sous les 8 % du haut ; film : au-dessus de 80 %.
 */
import { prendrePlace } from "./place";
await prendrePlace();
await import("./controle-chiffres-corps");
export {};
