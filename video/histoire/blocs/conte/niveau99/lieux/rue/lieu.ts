/** Lieu « rue » : assemblage (décor, qui joue, effets, lumière). Géographie : `geo.ts` ; décors : `decor.ts` ; couleur : `couleur.ts` ; jeu : `jeu.ts` ; caméras : `plans.ts`. PUR. */
import { vapeur } from "../../../atelier/decors";
import { fondre, liste, type ListeO } from "../../../atelier/dessin";
import type { Eclairage } from "../../../atelier/Scene";
import { pt, type V3 } from "../../../fleurs/poses";
import { HEURE, NIVEAU, NIVEAUX, chiffre, cielOublies, film, passage, tourLoin, type ActeurM, type Cam3, type Donnees, type LieuAtelier, type SqP } from "../../commun";
import { K_JOUR } from "./couleur";
import { facadesFixes, lessive, rue } from "./decor";
import { TOUR } from "./geo";
import { DY, FOULE_V, boulanger, videShort } from "./jeu";

export function jeu(d: Donnees, T: number): ActeurM[] {
  switch (passage(d, T)) {
    case "boulanger": return boulanger(d, T);
    default: return videShort(d, T);
  }
}
const memo = new Map<string, ListeO>();
const garder = (cle: string, f: (L: ListeO) => void): ListeO => { let L = memo.get(cle); if (!L) { L = liste(); f(L); memo.set(cle, L); } return L; };
const JOUR: Eclairage = { ...HEURE.jour, ciel: { ...HEURE.jour.ciel, zen: "#5C92D0", mil: "#A6C8E8", hor: "#E8EEF2" } };
/** Le chiffre d'un personnage nommé ou d'un habitant. */
export const niveauDe = (a: ActeurM): number => (/^h\d+$/.test(a.id) ? NIVEAUX[Number(a.id.slice(1)) % 12] : (NIVEAU as Record<string, number>)[a.id] ?? 0);
export function fumee(L: ListeO, b: ActeurM, T: number, cam: V3): void { const c = pt((b.sq as SqP).torse, [0.36, 2.1, -0.86]); vapeur(L, c, T, cam, { n: 9, h: 2.4, r: 0.8, force: 0.62, vite: 0.42 }); }
function effets(d: Donnees, T: number, cam: Cam3): ListeO {
  const L = liste(), A = jeu(d, T), s = passage(d, T);
  tourLoin(L, TOUR, { cam: cam.pos, T }); cielOublies(L, T, { centre: [0, 4, -50] }); lessive(L, T, -19.6, 7.4, K_JOUR);
  for (const a of A) chiffre(L, a, niveauDe(a), T, cam, { taille: s === "vide" && a.id === "nino" ? 1.0 : undefined, dy: /^h/.test(a.id) ? (DY[Number(a.id.slice(1))] ?? 0) + (s === "vide" && !film(d) ? FOULE_V.find((h) => `h${h.i}` === a.id)?.dy ?? 0 : 0) : 0 });
  const b = A.find((x) => x.id === "boulanger"); if (b) fumee(L, b, T, cam.pos);
  return L;
}
export const LIEU: LieuAtelier = {
  id: "rue",
  ou: () => "jour",
  acteurs: jeu,
  fixe: (ou) => garder(ou, (L) => { fondre(L, rue(false)); fondre(L, facadesFixes(K_JOUR, false)); }),
  effets: (d, T, cam) => effets(d, T, cam),
  lumiere: () => JOUR,
};
