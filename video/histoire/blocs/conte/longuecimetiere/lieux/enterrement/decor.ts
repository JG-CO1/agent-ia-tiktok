/** Lieu « enterrement » : les décors fixes : la maison de maman quand elle tombe malade, le cimetière du grand jour, le soir, l'aube. PUR. */
import { bx, cy, fondre, liste, type ListeO } from "../../../atelier/dessin";
import { PI, tr, type V3 } from "../../../fleurs/poses";
import { BOIS, CHEVALET, TRETEAUX, Y_CERCUEIL, cercueil, chevalet, cimetiere, pelleObjet, treteaux } from "../../commun";
import type { Ou } from "./coupe";

/** La pelle plantée derrière Armand : la même place que dans l'ouverture. */
export const PELLE: V3 = [10.0, 1.9, -1.5], R_PELLE: V3 = [0.06, 0.7, 0.12];
/** Le soir, le cercueil est posé bas, sur deux chevrons, là où étaient les tréteaux : dessus à 1,35, comme le bord d'un lit. */
export const BAS: V3 = [TRETEAUX[0], 0.79, TRETEAUX[2]];
export function cercueilBas(L: ListeO): void { for (const z of [-1.15, 1.15]) bx(L, [BAS[0], 0.13, BAS[2] + z], [2.0, 0.26, 0.3], BOIS, "bois", undefined, null, undefined, "chevron"); cercueil(L, tr(null, BAS)); }
/** Le fil à linge devant la maison : deux poteaux ; la robe et le tablier (qui bougent) sont dans `objets.ts`. */
export const FIL: [V3, V3] = [[12.7, 2.75, 45.6], [16.9, 2.75, 47.7]];
const memo = new Map<Ou, ListeO>();
export function fixe(ou: string): ListeO { const o = ou as Ou; let L = memo.get(o); if (!L) memo.set(o, (L = construire(o))); return L; }
function construire(o: Ou): ListeO {
  const L = liste();
  if (o === "malade") {
    fondre(L, cimetiere({ saison: "automne", maman: false }));
    for (const p of FIL) { cy(L, [p[0], 1.45, p[2]], [0.14, 2.9, 0.14], BOIS, "bois", undefined, null, undefined, "poteau"); bx(L, [p[0], 2.78, p[2]], [0.1, 0.1, 0.9], BOIS, "bois", [0, Math.atan2(FIL[1][0] - FIL[0][0], FIL[1][2] - FIL[0][2]) + PI / 2, 0], null, undefined, false); }
    bx(L, [16.95, 1.9, 39.83], [0.06, 1.28, 1.02], "#FFC36A", "lum", undefined, null, 1.5, false); // la seule fenêtre allumée
    return L;
  }
  fondre(L, cimetiere({ saison: "automne", fosses: ["maman"] })); chevalet(L, CHEVALET, -0.2);
  if (o === "jour" || o === "refus") treteaux(L, TRETEAUX);
  if (o === "refus") cercueil(L, tr(null, [TRETEAUX[0], Y_CERCUEIL, TRETEAUX[2]]));
  if (o === "soir") { cercueilBas(L); pelleObjet(L, tr(null, PELLE, R_PELLE)); }
  return L;
}
