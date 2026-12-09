/**
 * Plans du lieu « quartier » (scène 1, mots 0 à 75, module SANS React) — 8 plans :
 * Brooklyn : descente en grue vers la banderole « Brooklyn, New York — 17 février 1963 » (s02p1), recul vers la skyline (s02p2) ;
 * Wilmington : la rue calme et son panneau (s02p3), le jardin et les sports (s02p4), le baseball avec le père (s02p5), Larry qu'il admire (s02p6),
 * les parties de un contre un (s02p7), le terrain de basket du jardin (s02p8).
 */
import type { CtxGen } from "../../../../types";
import type { EtatConte } from "../../../lib";
import { PL, fondu, type PlanLongue } from "../../../longue/contrat";
import { lisse, mel, mel3, orbite, trav, viser, type Cam, type V3 } from "../../../cam";
import { bro } from "./monde";

const T = (decor: string, persos: string, action: string, camera: string, lumiere: string, effets: string, son: string) =>
  `Décor : ${decor} | Personnages : ${persos} | Action/expressions : ${action} | Caméra : ${camera} | Lumière : ${lumiere} | Effets : ${effets} | Son : ${son}`;

type Opt = { vignette?: number; entree?: number; sortie?: number; wilm?: boolean; brume?: [number, number] };
function E(c: CtxGen, cam: Cam, o: Opt = {}): EtatConte {
  const noir = fondu(c, o.entree ?? 0, o.sortie ?? 0);
  const fx: NonNullable<EtatConte["fx"]> = { vignette: o.vignette ?? 0.3, teinte: o.wilm ? ["#FFC070", 0.08] : ["#FF9A7A", 0.1] };
  if (noir > 0.001) fx.noir = noir;
  return { cam, brouillard: o.wilm ? ["#F4E4C2", o.brume?.[0] ?? 150, o.brume?.[1] ?? 380] : ["#EBB9A6", o.brume?.[0] ?? 120, o.brume?.[1] ?? 400], ciel: o.wilm ? "#A8CBEA" : "#E5A3B4", ambiance: o.wilm ? "wilm" : "brooklyn", fx };
}

export const PLANS: PlanLongue[] = [
  PL("quartier", "s02p1", T("rue de Brooklyn à l'aube : immeubles de briques, perrons, escaliers de secours, lampadaires encore allumés, banderole tendue en travers de la rue", "quelques passants sur les trottoirs", "Michael Jordan naît le 17 février 1963 à Brooklyn : une fenêtre s'allume, la banderole apparaît (« BROOKLYN, NEW YORK — 17 FÉVRIER 1963 »)", "grande grue qui descend au-dessus de la rue et avance vers la banderole", "aube rose et or, fenêtres chaudes", "poussière dorée, halo de la fenêtre", "rumeur de ville au réveil, klaxon lointain"), 1, 0, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3(bro(0, 28, 72), bro(0, 12, 28), k), mel3(bro(0, 14, -30), bro(0, 16, -22), k), mel(48, 42, k), 0.5, 0.45), { entree: 0.4, vignette: 0.34 });
  }),
  PL("quartier", "s02p2", T("même rue de Brooklyn, grande avenue d'immeubles jusqu'à la skyline de New York au loin", "passants minuscules", "dans l'État de New York : la ville s'étend à l'infini", "recul et montée au-dessus de la rue, la banderole s'éloigne", "aube rose, brume dorée", "brume", "rumeur de ville qui grandit"), 1, 7, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3(bro(1, 12, 14), bro(0, 54, 78), k), mel3(bro(0, 17, -22), bro(0, 36, -150), k), mel(44, 60, k), 0.5, 0.46), { vignette: 0.32 });
  }),
  PL("quartier", "s02p3", T("rue calme de Wilmington, maisons basses à pignon, vérandas, grands chênes, panneau en bois « Wilmington, Caroline du Nord »", "maison jaune de la famille au fond à gauche", "Michael grandit principalement à Wilmington, en Caroline du Nord", "travelling latéral qui avance dans la rue vers le panneau", "matin doré, ciel bleu", "poussière dorée", "oiseaux du matin, vent dans les arbres"), 1, 14, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-34, 4.4, -1.0], [-9, 4.2, -1.0], k), mel3([8.6, 4.4, 8.0], [10, 4.4, 8.0], k), mel(44, 34, k), 0.5, 0.44), { wilm: true, vignette: 0.28 });
  }),
  PL("quartier", "s02p4", T("jardin de la famille derrière une clôture de piquets blancs, pelouse, dalle de basket", "garçon (t-shirt jaune) qui dribble, voisin qui court, ballons", "il fréquente la Laney High School et pratique plusieurs sports", "travelling latéral derrière la clôture", "matin doré, ombres douces", "poussière dorée", "ballon qui rebondit, pas de course, oiseaux"), 1, 23, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([1, 3.8, -8.5], [21, 3.6, -9.5], k), mel3([24, 2.4, -19], [27.5, 2.4, -20], k), mel(48, 42, k), 0.5, 0.45), { wilm: true, vignette: 0.28 });
  }),
  PL("quartier", "s02p5", T("pelouse du jardin, plaque de baseball, clôture et maison jaune au fond", "père (casquette, chemise verte) qui lance, garçon avec une batte", "son père lui fait aimer le baseball : lancer, élan, balle frappée", "plan latéral bas qui avance, vue de trois quarts", "soleil du matin sur la pelouse", "poussière dorée", "balle dans le gant, batte, oiseaux"), 1, 33, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([5.5, 3.2, -10.4], [12.5, 3.0, -11.6], k), mel3([3.2, 2.2, -25], [4.2, 2.2, -25], k), mel(44, 40, k), 0.5, 0.45), { wilm: true, vignette: 0.3 });
  }),
  PL("quartier", "s02p6", T("dalle de basket du jardin, panier au fond", "Larry (t-shirt vert d'eau, plus grand) qui dribble, le garçon qui le regarde avec admiration", "c'est son frère aîné, Larry, qu'il admire avant tout", "contre-plongée qui s'élève du garçon vers Larry", "matin doré", "poussière dorée", "ballon qui rebondit, souffle"), 1, 40, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([12.5, 1.5, -18.0], [15.0, 1.9, -19.2], k), mel3([19.8, 2.2, -24.0], [20.6, 2.8, -24.6], k), mel(50, 44, k), 0.5, 0.45), { wilm: true, vignette: 0.3 });
  }),
  PL("quartier", "s02p7", T("dalle de basket, panier à droite, clôture de bois", "Larry attaque, le garçon défend, ballon, tir en suspension, filet", "avec lui, il joue de longues parties de un contre un", "orbite autour des deux joueurs", "matin doré", "poussière dorée", "baskets qui crissent, ballon, filet"), 1, 50, (c) => {
    const k = lisse(c.p);
    return E(c, viser(orbite([24.5, 0, -25], mel(15, 11, k), mel(0.15, 1.0, k), mel(3.2, 4.4, k)), [25, 2.6, -25], mel(44, 40, k), 0.5, 0.45), { wilm: true, vignette: 0.3 });
  }),
  PL("quartier", "s02p8", T("jardin de la famille vu de haut puis dalle de basket et son panier", "le garçon qui tire seul", "dans le jardin de la famille, il y a même un terrain de basketball", "grue qui descend du ciel vers le panier", "matin doré, lueur chaude", "poussière dorée", "ballon dans le filet, oiseaux"), 1, 62, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([6, 15, -5], [20, 6.0, -13], k), mel3([22, 1.5, -25], [28.5, 5.0, -25], k), mel(54, 40, k), 0.5, 0.45), { wilm: true, vignette: 0.3, sortie: 0.0 });
  }),
];
void trav;
