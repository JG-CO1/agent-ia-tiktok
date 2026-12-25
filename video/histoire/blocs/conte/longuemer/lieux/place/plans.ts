/** Lieu « place » : 26 plans. Personnages entiers par défaut ; la fontaine garde la même taille et la même place à l'écran à chaque plongeon ; caméra toujours en mouvement. */
import { PL, vise, type PlanLong } from "../../../atelier/longue";
import type { EtatA } from "../../../atelier/Scene";
import type { Donnees } from "../../../atelier/temps";
import type { CtxGen } from "../../../../types";
import type { Cam } from "../../../../maths";
import { borne, k01, lisse, mel, type V3 } from "../../../fleurs/poses";
import { ou as corps } from "../../commun";
import { COUPE, K, type Seg } from "./coupe";
import { ARRIERE, CHARIOT, FON, X0, Y } from "./decor";
import { jeu, qui } from "./jeu";
import { X_PERLE, Z_PERLE } from "./objets";

const D = (c: CtxGen) => c.data as Donnees;
const m = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const tete = (c: CtxGen, id: string): V3 => corps(qui(jeu(D(c), Math.round(c.T * 30) / 30), id), "tete");
type Cine = NonNullable<EtatA["cine"]>;
const PRES: Cine = { ouverture: 0.0007, flou: 0.0065 }, MOYEN: Cine = { ouverture: 0.00035, flou: 0.0045 }, NET: Cine = { ouverture: 0.00008, flou: 0.0014 };
/** Étalonnage par passage. */
const TON = {
  lait: { cine: { bloom: 0.2, seuil: 1.45, chaud: 0.02, sat: 1.08, vignette: 0.18 } as Cine, brouillard: ["#E8E8E4", 60, 260] as EtatA["brouillard"] },
  automne: { cine: { bloom: 0.24, seuil: 1.4, chaud: 0.05, sat: 1.12, vignette: 0.22 } as Cine, brouillard: ["#F2DCC0", 56, 250] as EtatA["brouillard"] },
  hiver: { cine: { bloom: 0.22, seuil: 1.45, chaud: -0.02, sat: 1.02, vignette: 0.2 } as Cine, brouillard: ["#E4EAF0", 40, 190] as EtatA["brouillard"] },
  bleu: { cine: { bloom: 0.38, seuil: 1.2, chaud: 0.0, sat: 1.12, contraste: 1.05, vignette: 0.32, ombres: [0.9, 0.97, 1.14] } as Cine, brouillard: ["#5A74A8", 46, 210] as EtatA["brouillard"] },
  nuit: { cine: { bloom: 0.38, seuil: 1.2, chaud: 0.05, sat: 1.12, contraste: 1.05, vignette: 0.3 } as Cine, brouillard: ["#8A84B4", 46, 220] as EtatA["brouillard"] },
  neuf: { cine: { bloom: 0.24, seuil: 1.4, chaud: 0.03, sat: 1.14, vignette: 0.16 } as Cine, brouillard: ["#DCEEF6", 70, 280] as EtatA["brouillard"] },
};
const ton = (id: Seg) => { const p = id.slice(0, 3); return id === "FAC-2" ? TON.automne : id === "FAC-3" || id === "FAC-4" ? TON.hiver : p === "QUE" || p === "DEU" ? TON.bleu : p === "VIL" ? TON.nuit : p === "FEN" ? TON.neuf : TON.lait; };
type R = { cam: Cam; cine?: Cine; fx?: EtatA["fx"] };
const pl = (id: Seg, titre: string, f: (c: CtxGen, k: number) => R): PlanLong => {
  const [, s, w] = COUPE.find((x) => x[0] === id)!, q = ton(id);
  return PL("place", id, titre, s, w, (c) => { const r = f(c, lisse(c.p)); return { cam: r.cam, fx: r.fx, brouillard: q.brouillard, cine: { ...q.cine, ...r.cine } } as EtatA; });
};
/** De `p` vers `s` (placé en sx, sy de l'écran), mise au point sur `s` ou `net`. */
const vue = (p: V3, s: V3, fov: number, sx: number, sy: number, cine: Cine = MOYEN, net?: V3): R => ({ cam: vise(p, s, fov, sx, sy), cine: { ...cine, focus: dist(p, net ?? s) } });
/** LE cadre du plongeon : même distance, même place à l'écran ; seul l'angle change (0 = plein sur la fontaine depuis la mer). */
const F0: V3 = [FON[0], Y + 1.05, FON[2] - 1.6];
const plongeonCam = (a: number, a1: number, k: number, r = 10.4, h = 1.75, sx = 0.5): R => { const q = mel(a, a1, k), p: V3 = [F0[0] + r * Math.sin(q), Y + h, F0[2] - r * Math.cos(q)]; return vue(p, F0, 40, sx, 0.56, MOYEN); };
/** Courbe de caméra par points de passage. */
const parPoints = (P: Array<[number, V3, V3, number]>, t: number): { p: V3; v: V3; f: number } => {
  let i = 0; while (i < P.length - 2 && t > P[i + 1][0]) i++;
  const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], u = borne((t - b[0]) / (c[0] - b[0])), h = c[0] - b[0];
  const herm = (g: (x: [number, V3, V3, number]) => number) => { const ma = i ? (g(c) - g(a)) / (c[0] - a[0]) : 0, mb = i + 2 < P.length ? (g(d) - g(b)) / (d[0] - b[0]) : 0, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * g(b) + (u3 - 2 * u2 + u) * h * ma + (-2 * u3 + 3 * u2) * g(c) + (u3 - u2) * h * mb; };
  return { p: [0, 1, 2].map((n) => herm((x) => x[1][n])) as V3, v: [0, 1, 2].map((n) => herm((x) => x[2][n])) as V3, f: herm((x) => x[3]) };
};
/** Milieu de madame Perle assise, et du duo sur le banc. */
const PE: V3 = [X_PERLE, Y + 1.12, Z_PERLE - 0.3], DUO: V3 = [X_PERLE - 0.55, Y + 1.12, Z_PERLE - 0.3];

export const PLANS: PlanLong[] = [
  // ================================================================= Chapitre 1 : le facteur, trois saisons, la même fontaine
  pl("FAC-1", "Forcément, y'a des accidents : printemps, le facteur recule vers la fontaine, plouf", (_c, k) => plongeonCam(-0.36, -0.28, k)),
  pl("FAC-2", "Le facteur est tombé onze fois : automne, autre angle, plouf ; il se relève en saluant", (_c, k) => plongeonCam(0.42, 0.34, k, 10.2, 1.9)),
  pl("FAC-3", "Dans la fontaine : hiver, plouf ; la voisine avait ouvert son parapluie", (_c, k) => plongeonCam(-0.1, -0.02, k, 10.6, 1.6)),
  pl("FAC-4", "Toujours la même fontaine : il se relève, le canard sur la casquette, il salue ; le compteur dit 11", (_c, k) => vue(m([X0 + 3.1, Y + 1.7, 11.9], [X0 + 2.5, Y + 1.75, 12.5], k), [X0 + 0.55, Y + 1.2, 18.4], 40, 0.5, 0.52, MOYEN)),
  // ================================================================= Madame Perle
  pl("PER-1", "Et quand le petit demande « pourquoi ? » : il tire la main de maman, on part le long du quai", (c) => { const k = k01(c.T, K(D(c)).emmene - 0.25, K(D(c)).emmene + 1.2), q = lisse(c.p); return vue([mel(X0 - 3.0, X0 - 1.6, q) + 1.2 * k, Y + mel(1.9, 1.7, q), mel(8.2, 8.8, q)], [mel(X0 - 1.95, X0 - 1.7, q) + 1.3 * k, Y + 1.25, 15.2], 38, 0.5, 0.52, MOYEN); }),
  pl("PER-2", "Madame Perle, la plus vieille de la ville : sur son banc, face à la mer, elle tricote", (_c, k) => vue(m([X_PERLE + 1.8, Y + 2.0, 7.6], [X_PERLE - 0.2, Y + 1.75, 8.4], k), [X_PERLE - 1.3, Y + 1.2, 15.2], 40, 0.5, 0.52, MOYEN)),
  pl("ECH-1", "Elle tricote, et son écharpe a déjà fait le tour du port : un seul mouvement, des aiguilles au banc, au réverbère, au bateau, à tout le port, et retour à ses pieds", (c) => {
    const x = X_PERLE, P: Array<[number, V3, V3, number]> = [
      [0, [x - 1.2, Y + 1.7, 9.6], [x - 0.3, Y + 1.1, 15.4], 38], [0.2, [x + 0.8, Y + 2.0, 9.2], [x + 0.9, Y + 0.9, 15.3], 40], [0.38, [x + 3.4, Y + 3.4, 7.6], [x + 4.4, Y + 1.6, 13.6], 44],
      [0.56, [x + 2.6, Y + 9.0, -6.5], [x - 2.0, Y + 1.0, 5.5], 52], [0.74, [x - 7.0, Y + 10.0, -9.5], [X0 + 0.6, Y - 0.4, 5.4], 56], [0.89, [x - 5.6, Y + 5.0, 1.0], [x - 2.6, Y + 0.4, 13.6], 46], [1, [x - 1.6, Y + 2.1, 8.4], [x - 0.2, Y + 0.85, 14.9], 40]];
    const q = parPoints(P, c.p); return vue(q.p, q.v, q.f, 0.5, 0.52, NET);
  }),
  pl("PER-4", "Et à tout le monde : chacun se penche et demande ; elle répond la même chose sans lever les yeux", (_c, k) => vue(m([X_PERLE - 1.8, Y + 1.8, 7.4], [X_PERLE - 0.4, Y + 2.0, 8.2], k), [X_PERLE, Y + 1.45, 16.2], 40, 0.5, 0.51, MOYEN)),
  pl("PER-5", "« La mer oublie ceux qui lui… » : elle parle, le petit la regarde", (_c, k) => vue(m([X_PERLE + 1.5, Y + 1.7, 9.6], [X_PERLE + 0.9, Y + 1.6, 10.4], k), DUO, 36, 0.52, 0.52, MOYEN)),
  pl("PER-6", "« …tournent le dos » : les aiguilles s'arrêtent sur le dernier mot", (_c, k) => vue(m([X_PERLE - 2.1, Y + 1.8, 11.3], [X_PERLE - 1.8, Y + 1.75, 11.8], k), [X_PERLE - 0.42, Y + 1.12, 15.35], 40, 0.52, 0.52, PRES)),
  // ================================================================= Chapitre 4 : les questions
  pl("QUE-1", "Derrière nous, personne n'en parle : une rangée de gens qui regardent ailleurs, et lui au milieu", (_c, k) => vue(m([X0 - 2.2, Y + 1.8, 6.6], [X0 + 0.8, Y + 1.75, 7.2], k), [X0 + 0.2, Y + 1.3, 15.1], 40, 0.5, 0.52, MOYEN)),
  pl("QUE-2", "J'ai demandé au marchand de glaces : côte à côte, face à la mer", (_c, k) => vue(m([CHARIOT[0] + 6.0, Y + 2.3, 8.2], [CHARIOT[0] + 4.8, Y + 2.1, 8.9], k), [CHARIOT[0] + 1.2, Y + 1.45, 16.6], 38, 0.5, 0.53, MOYEN)),
  pl("QUE-3", "Il a fait tomber trois boules d'un coup : au ralenti, splash", (_c, k) => vue(m([CHARIOT[0] + 0.9, Y + 1.2, 9.6], [CHARIOT[0] + 1.6, Y + 1.0, 10.3], k), [CHARIOT[0] + 1.85, Y + 1.25, 16.5], 38, 0.5, 0.52, MOYEN)),
  pl("QUE-4", "J'ai demandé au facteur : le même grand cadre, on le voit venir", (_c, k) => plongeonCam(-0.36, -0.28, k)),
  pl("QUE-5", "Dans la fontaine : les jambes en l'air, il salue ; la margelle passe à 12", (_c, k) => vue(m([X0 + 2.0, Y + 1.9, 8.4], [X0 + 1.2, Y + 1.8, 9.2], k), [X0 + 0.35, Y + 1.15, 18.0], 40, 0.5, 0.54, MOYEN)),
  // ================================================================= Chapitre 4 : madame Perle
  pl("DEU-1", "Deuxième idée, madame Perle : le banc à l'heure bleue, les réverbères, l'écharpe", (_c, k) => vue(m([X_PERLE - 5.4, Y + 2.4, 5.6], [X_PERLE - 3.6, Y + 2.1, 6.8], k), [X_PERLE - 0.9, Y + 1.25, 15.4], 40, 0.52, 0.53, MOYEN)),
  pl("DEU-2", "Elle a pas répondu tout de suite : les aiguilles ralentissent, elle regarde le large", (_c, k) => vue(m([X_PERLE + 1.7, Y + 1.7, 9.8], [X_PERLE + 1.1, Y + 1.65, 10.4], k), DUO, 36, 0.52, 0.52, MOYEN)),
  pl("DEU-3", "Mais ses mains tremblaient : une maille saute et file", (_c, k) => vue(m([X_PERLE + 1.3, Y + 1.75, 11.3], [X_PERLE + 0.8, Y + 1.7, 11.9], k), [X_PERLE - 0.6, Y + 1.12, 15.2], 40, 0.5, 0.52, PRES)),
  pl("DEU-4", "« Il y a des choses, derrière nous… » : elle parle au large, lui l'écoute", (_c, k) => vue(m([X_PERLE - 3.4, Y + 1.7, 9.4], [X_PERLE - 2.7, Y + 1.65, 10.0], k), DUO, 38, 0.5, 0.52, MOYEN)),
  pl("DEU-5", "« …qui attendent » : dans ses lunettes, un reflet jaune", (_c, k) => vue(m([X_PERLE + 2.6, Y + 1.9, 9.0], [X_PERLE + 1.9, Y + 1.8, 9.8], k), [X_PERLE - 0.4, Y + 1.25, 15.3], 38, 0.52, 0.52, MOYEN)),
  pl("DEU-6", "« …depuis très longtemps » : tout près, le reflet bat encore, puis s'éteint", (c, k) => { const s = tete(c, "perle"); return vue(m([X_PERLE - 0.7, Y + 1.95, 12.7], [X_PERLE - 0.45, Y + 1.95, 13.05], k), [s[0], s[1] - 0.06, s[2]], 34, 0.52, 0.45, PRES); }),
  // ================================================================= Chapitre 6 : elle se retourne la première
  pl("VIL-1", "Alors madame Perle s'est… : ses aiguilles s'arrêtent, elle lève les yeux", (_c, k) => vue(m([X_PERLE - 2.2, Y + 1.8, 8.4], [X_PERLE - 1.4, Y + 1.7, 9.3], k), [X_PERLE - 0.1, Y + 1.25, 15.4], 38, 0.5, 0.52, MOYEN)),
  pl("VIL-2", "…levée, et s'est retournée : la première de toute la ville ; l'écharpe tourne avec elle comme une vague", (_c, k) => vue(m([X_PERLE + 7.2, Y + 1.9, 18.3], [X_PERLE + 5.4, Y + 1.8, 17.8], k), [X_PERLE - 0.5, Y + 1.25, 14.9], 38, 0.5, 0.52, MOYEN)),
  pl("VIL-3", "Puis le facteur : il se retourne, et découvre la fontaine", (_c, k) => vue(m([X0 - 0.4, Y + 2.5, 27.2], [X0 - 1.3, Y + 2.4, 26.4], k), [X0 - 1.7, Y + 1.3, 17.2], 36, 0.5, 0.5, MOYEN, [X0 - 2.3, Y + 1.6, 16.4])),
  pl("VIL-4", "Puis toute la ville, un par un : la place entière tourne comme un champ de fleurs", (_c, k) => vue(m([X0 + 3.4, Y + 9.2, 29.0], [X0 + 0.2, Y + 7.6, 28.6], k), [X0 + 0.8, Y + 0.9, 16.0], 56, 0.5, 0.56, NET)),
  // ================================================================= Aujourd'hui
  pl("FEN-1", "Aujourd'hui, les… : derrière la maison, le mur aveugle s'ouvre, un visage éclate de rire", (_c, k) => vue(m([X0 - 2.6, Y + 2.6, 49.6], [X0 - 1.2, Y + 2.8, 48.4], k), [X0 + ARRIERE[0].x, Y + 3.9, 38], 44, 0.5, 0.5, MOYEN)),
  pl("FEN-2", "…maisons ont des fenêtres des deux côtés : les murs deviennent des visages, l'un après l'autre", (_c, k) => vue(m([X0 - 9.0, Y + 3.0, 56.5], [X0 + 2.0, Y + 4.2, 57.5], k), m([X0 - 3.6, Y + 3.7, 38], [X0 + 1.0, Y + 3.9, 38], k), 46, 0.5, 0.52, NET)),
  pl("FEN-3", "Le marchand de glaces te regarde dans les yeux : il sert en face, étonné", (_c, k) => vue(m([CHARIOT[0] - 7.4, Y + 1.9, 17.3], [CHARIOT[0] - 6.3, Y + 1.8, 17.9], k), [CHARIOT[0] + 0.5, Y + 1.35, 18.7], 38, 0.5, 0.52, MOYEN)),
  pl("FEN-4", "Le facteur tombe encore dans la fontaine : cette fois il marche en avant, fier, le nez en l'air", (_c, k) => plongeonCam(0.02, 0.1, k, 10.6, 1.8)),
  pl("FEN-5", "…mais ça, c'est lui : le canard sur la tête, il salue, tout le monde rit ; 13", (_c, k) => vue(m([X0 + 3.6, Y + 1.9, 10.4], [X0 + 2.8, Y + 1.8, 11.2], k), [X0 - 0.4, Y + 1.25, 19.6], 40, 0.5, 0.52, MOYEN)),
];
void PE;
