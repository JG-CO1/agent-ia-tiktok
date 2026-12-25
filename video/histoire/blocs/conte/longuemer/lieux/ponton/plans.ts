/** Lieu « ponton » : 43 plans (chapitre 2 : 33, la nuit de la tempête : 10). Personnages entiers par défaut, caméra toujours en mouvement ; la mer est vers −z. */
import { PL, vise, type PlanLong } from "../../../atelier/longue";
import type { CtxGen } from "../../../../types";
import type { EtatA } from "../../../atelier/Scene";
import type { Cam } from "../../../../maths";
import { k01, lisse, mel, type V3 } from "../../../fleurs/poses";
import { FACE_MER, ou as corps } from "../../commun";
import type { Donnees } from "../../temps";
import { dans } from "./barque";
import { COUPE, type Seg } from "./coupe";
import { COFFRE, FEN, PLACE_J, PX, XE, YC, YD, ZB } from "./decor";
import { camBisou } from "./gestes";
import { BOUT_PAPA, BOUT_PETIT, P_BIS, P_LAMPE, P_LEVE, RANG, barqueA, jeu, qui } from "./jeu";
import { ECHARPE_OUBLIEE } from "./lieu";

const Y = YD, D = (c: CtxGen) => c.data as Donnees, T30 = (c: CtxGen) => Math.round(c.T * 30) / 30;
const m = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
type Cine = NonNullable<EtatA["cine"]>;
const PRES: Cine = { ouverture: 0.0006, flou: 0.006 }, MOYEN: Cine = { ouverture: 0.0003, flou: 0.004 }, NET: Cine = { ouverture: 0.00008, flou: 0.0014 };
/** Étalonnage : l'or du souvenir, le bleu d'avant le soleil, le rose, la nuit d'été, le dimanche, l'orage, le noir. */
const TON = {
  or: { cine: { bloom: 0.3, seuil: 1.3, chaud: 0.05, sat: 1.1, vignette: 0.24 } as Cine, brouillard: ["#F6D2A2", 60, 260] as EtatA["brouillard"] },
  avant: { cine: { bloom: 0.26, seuil: 1.3, chaud: 0.0, sat: 1.08, vignette: 0.28 } as Cine, brouillard: ["#A8AECE", 46, 230] as EtatA["brouillard"] },
  rose: { cine: { bloom: 0.28, seuil: 1.3, chaud: 0.04, sat: 1.1, vignette: 0.24 } as Cine, brouillard: ["#F4CDB8", 56, 250] as EtatA["brouillard"] },
  nuit: { cine: { bloom: 0.4, seuil: 1.15, chaud: 0.02, sat: 1.12, contraste: 1.05, vignette: 0.32, ombres: [0.92, 0.98, 1.12] } as Cine, brouillard: ["#4A5A94", 50, 230] as EtatA["brouillard"] },
  dim: { cine: { bloom: 0.24, seuil: 1.4, chaud: 0.03, sat: 1.1, vignette: 0.2 } as Cine, brouillard: ["#E8E6D2", 70, 280] as EtatA["brouillard"] },
  lourd: { cine: { bloom: 0.2, seuil: 1.35, chaud: -0.01, sat: 0.96, contraste: 1.05, vignette: 0.34 } as Cine, brouillard: ["#6E7278", 60, 340] as EtatA["brouillard"] },
  noir: { cine: { bloom: 0.36, seuil: 1.15, chaud: -0.02, sat: 1.0, contraste: 1.08, vignette: 0.38, ombres: [0.9, 0.98, 1.16] } as Cine, brouillard: ["#26324C", 34, 220] as EtatA["brouillard"] },
};
const ton = (s: Seg) => (s === "PAP-7" || s === "PAP-8" || s === "BIS-1" || s === "FIN-2" ? TON.avant : s === "PAP-9" || s === "PAP-10" || s === "BIS-2" ? TON.rose : s === "PAP-4" || s.startsWith("DIM") ? TON.dim : s.startsWith("SOI") || s.startsWith("LAM") ? TON.nuit : s === "TEM-1" || s === "TEM-2" ? TON.lourd : s.startsWith("TEM") ? TON.noir : TON.or);
type R = { cam: Cam; cine?: Cine; fx?: EtatA["fx"] };
const pl = (id: Seg, titre: string, f: (c: CtxGen, k: number) => R): PlanLong => {
  const [, s, w] = COUPE.find((x) => x[0] === id)!, q = ton(id);
  return PL("ponton", id, titre, s, w, (c) => { const r = f(c, lisse(c.p)); return { cam: r.cam, fx: r.fx, brouillard: q.brouillard, cine: { ...q.cine, ...r.cine } } as EtatA; });
};
/** De `p` vers `s` (placé en sx, sy de l'écran), mise au point sur `s` ou `net`. */
const vue = (p: V3, s: V3, fov: number, sx: number, sy: number, cine: Cine = MOYEN, net?: V3): R => ({ cam: vise(p, s, fov, sx, sy), cine: { ...cine, focus: dist(p, net ?? s) } });
const pied = (c: CtxGen, id: string): V3 => qui(jeu(D(c), T30(c)), id).p;
const tete = (c: CtxGen, id: string): V3 => corps(qui(jeu(D(c), T30(c)), id), "tete");
/** Point du bateau jaune, sans la houle (la caméra, elle, ne tangue pas). */
const B = (c: CtxGen, s: Seg, p: V3): V3 => { const q = dans(barqueA(D(c), T30(c), s)!.M, [p[0], 0, p[2]]); return [q[0], p[1], q[2]]; };
const bis = (id: Seg, titre: string): PlanLong => pl(id, titre, (_c, k) => { const q = camBisou(P_BIS, k, FACE_MER); return vue(q.pos, q.sujet, q.fov, 0.5, 0.5, MOYEN); });

export const PLANS: PlanLong[] = [
  // ================================================================= Chapitre 2 : papa
  pl("PAP-1", "Avant, je l'aimais, la mer : le petit court sur le ponton doré, les bras en ailes", (c, k) => { const p = pied(c, "petit"); return vue([mel(-24.95, -25.2, k), mel(2.75, 2.35, k), p[2] - mel(6.6, 5.9, k)], [p[0], Y + 0.95, p[2]], 40, 0.56, 0.6, MOYEN); }),
  pl("PAP-2", "La mer, c'était papa : il le soulève, le petit fait la mouette", (_c, k) => vue(m([-23.2, 2.1, ZB - 6.6], [-24.0, 1.9, ZB - 6.2], k), [P_LEVE[0], Y + 1.95, P_LEVE[2]], 40, 0.5, 0.52, MOYEN)),
  pl("PAP-3", "Papa était pêcheur : le filet sort de l'eau, plein d'argent", (_c, k) => vue(m([-31.2, 2.4, ZB - 6.3], [-30.6, 2.6, ZB - 5.8], k), [PX - 0.3, Y + 1.0, ZB + 0.1], 40, 0.5, 0.5, MOYEN)),
  pl("PAP-4", "Un bateau tout petit, tout jaune, entre deux grands", (_c, k) => vue(m([-17.4, 5.6, -28.6], [-19.0, 3.1, -27.6], k), [PLACE_J[0], 1.35, PLACE_J[1]], mel(44, 40, k), 0.5, 0.54, MOYEN)),
  pl("PAP-5", "C'est moi qui avais peint l'œil : la langue tirée, papa accroupi, du jaune sur le nez", (_c, k) => vue(m([-14.9, 2.3, 3.7], [-15.5, 2.15, 4.2], k), [-19.35, 1.4, 8.8], 37, 0.52, 0.5, MOYEN)),
  pl("PAP-6", "Un œil plus gros que l'autre : le bateau nous regarde", (_c, k) => vue(m([-20.2, 2.3, 17.0], [-20.4, 2.2, 16.3], k), [-20.5, 1.5, 9.4], 36, 0.5, 0.53, MOYEN, [-20.5, 1.4, 8.4])),
  pl("PAP-7", "Le matin, il partait avant le soleil", (c, k) => { const p = B(c, "PAP-7", [0, 1.4, 0]); return vue(m([-16.6, 2.5, -23.6], [-17.0, 2.9, -25.6], k), p, 42, mel(0.58, 0.5, k), 0.6, NET); }),
  pl("PAP-8", "Maman court sur les planches, l'écharpe au vent", (c, k) => { const p = pied(c, "mere"); return vue([mel(-27.0, -26.7, k), mel(2.0, 2.2, k), p[2] - mel(6.4, 6.0, k)], [p[0] + 0.2, Y + 1.45, p[2]], 40, 0.48, 0.53, MOYEN); }),
  pl("PAP-9", "« T'as oublié ton écharpe ! » : il fait semblant de n'y avoir pas pensé", (_c, k) => vue(m([-26.6, 2.6, -38.2], [-26.3, 2.5, -37.7], k), [-24.6, 1.95, -27.6], 34, 0.52, 0.53, MOYEN, [-23.5, 2, -30.6])),
  pl("PAP-10", "Il l'oubliait tous les jours : il revient à toute vitesse, ravi", (c, k) => { const p = B(c, "PAP-10", [0, 1.45, 0]); return vue([p[0] + mel(3.2, 2.7, k), 2.2, p[2] - mel(6.8, 6.4, k)], [p[0] - 0.5, 1.75, p[2] + 1.6], 40, 0.5, 0.52, MOYEN, p); }),
  bis("BIS-1", "Exprès : premier matin, l'écharpe, le bisou"),
  bis("BIS-2", "Un bisou de plus : deuxième matin, le même geste"),
  bis("BIS-3", "Quand elle la lui mettait : troisième matin, encore"),
  pl("SOI-1", "Et le soir : la maison, sa fenêtre qui s'ouvre à l'étage", (_c, k) => vue(m([-25.6, 4.8, 20.0], [-26.6, 6.9, 22.8], k), m([FEN.x, 6.4, 30], [FEN.x, 7.45, 30], k), mel(46, 40, k), 0.5, 0.52, MOYEN)),
  pl("SOI-2", "Son bateau passe les rochers noirs, la nuit d'été", (c, k) => { const p = B(c, "SOI-2", [0, 1.2, 0]); return vue(m([-31.5, 3.4, -35.4], [-32.4, 3.0, -34.8], k), p, 34, mel(0.4, 0.5, k), 0.56, NET); }),
  pl("SOI-3", "Il allume sa lampe : un coup, deux coups, trois coups", (c, k) => { const p = B(c, "SOI-3", [0, 1.75, 0]); return vue([p[0] - mel(1.2, 0.4, k), mel(2.0, 2.3, k), p[2] - mel(8.6, 7.0, k)], p, 40, 0.5, 0.52, MOYEN); }),
  pl("SOI-4", "Je rentre : le bateau jaune aux deux yeux vient vers la maison", (c, k) => { const p = B(c, "SOI-4", [0, 1.35, 0.8]); return vue(m([-27.6, 3.2, -22.6], [-27.0, 2.9, -23.0], k), p, mel(30, 34, k), 0.52, 0.55, MOYEN); }),
  pl("SOI-5", "Moi, j'étais à ma fenêtre, avec ma lampe de poche", (_c, k) => vue(m([-25.05, YC + 2.25, 33.5], [-25.3, YC + 2.05, 33.0], k), [-27.5, YC + 1.2, 30.8], 44, 0.5, 0.53, MOYEN)),
  pl("SOI-6", "Les deux lampes dans le même plan : la fenêtre, le bateau, trois coups chacun", (_c, k) => vue(m([-8.5, 6.6, -47.5], [-10.2, 6.2, -46.0], k), m([-34.8, 5.0, -6], [-35.0, 5.0, -6], k), 36, 0.5, 0.5, NET)),
  pl("LAM-1", "« Tant que tu vois ma lampe, moussaillon… » : la lampe posée entre eux", (_c, k) => vue(m([-25.2, 2.5, ZB - 6.0], [-25.6, 2.4, ZB - 5.5], k), [P_LAMPE[0] - 0.05, Y + 1.02, P_LAMPE[2] + 0.2], 34, 0.5, 0.53, MOYEN)),
  pl("LAM-2", "« … c'est que je suis pas loin » : la main sur l'épaule, la lumière sur les joues", (_c, k) => vue(m([-28.7, 2.7, ZB - 3.6], [-28.4, 2.7, ZB - 3.2], k), [P_LAMPE[0] - 0.1, Y + 1.38, P_LAMPE[2] + 0.3], 40, 0.5, 0.48, MOYEN)),
  pl("DIM-1", "Le dimanche : le petit saute dans le bateau, tous les trois", (_c, k) => vue(m([-18.6, 4.2, -28.4], [-19.4, 3.7, -27.6], k), [PLACE_J[0] - 0.35, 1.55, PLACE_J[1] + 0.1], 40, 0.5, 0.53, MOYEN)),
  pl("DIM-2", "Maman chantait faux : elle chante de tout son cœur, il se bouche les oreilles", (c, k) => vue(B(c, "DIM-2", [mel(-2.3, -1.7, k), 2.6, mel(8.2, 7.7, k)]), B(c, "DIM-2", [0, 1.55, 0]), 40, 0.5, 0.54, MOYEN)),
  pl("DIM-3", "Les mouettes s'en vont l'une après l'autre ; la dernière met une aile sur sa tête", (c, k) => vue(B(c, "DIM-3", [mel(-6.6, -5.6, k), 2.35, mel(4.6, 5.4, k)]), B(c, "DIM-3", [mel(-0.2, 0, k), mel(1.75, 1.6, k), mel(0.7, 1.5, k)]), mel(40, 36, k), 0.5, 0.55, MOYEN)),
  pl("DIM-4", "Papa ne quitte jamais les vagues des yeux", (c, k) => vue(B(c, "DIM-4", [mel(6.4, 5.6, k), 2.5, mel(2.6, 3.4, k)]), B(c, "DIM-4", [0, 1.75, -0.55]), 40, 0.5, 0.5, MOYEN)),
  pl("DIM-5", "Un marin qui tourne le dos à la mer, ça n'existe pas : on lui remet la tête droite", (_c, k) => vue(m([-20.6, 2.1, -4.6], [-18.2, 2.0, -3.6], k), [RANG[2][0], 1.62, RANG[2][2]], 45, 0.5, 0.52, MOYEN)),
  pl("DEM-1", "Une fois, je lui ai demandé : assis au bout du ponton, les cannes dans l'eau", (_c, k) => vue(m([-22.6, 1.3, ZB - 6.4], [-23.4, 1.4, ZB - 6.0], k), [PX - 0.05, Y + 0.45, ZB], 38, 0.5, 0.52, MOYEN)),
  pl("DEM-2", "Regarder derrière : leurs deux dos, le soleil devant, son pouce qui montre la ville", (_c, k) => vue(m([-25.2, 3.4, ZB + 8.2], [-25.6, 3.1, ZB + 7.4], k), [PX + 0.05, Y + 0.95, ZB], 36, 0.5, 0.56, MOYEN)),
  pl("DEM-3", "Il a souri (gros plan)", (c, k) => { const t = tete(c, "pere"); return vue(m([-28.2, 2.75, ZB - 2.4], [-28.0, 2.72, ZB - 2.35], k), [t[0] + 0.05, t[1] - 0.05, t[2]], 34, 0.47, 0.44, PRES); }),
  pl("DEM-4", "« Si un jour je me retourne… » : il parle à la mer", (_c, k) => vue(m([-28.0, 1.55, ZB - 6.4], [-27.4, 1.5, ZB - 6.3], k), [PX, Y + 0.62, ZB], 38, 0.5, 0.52, MOYEN)),
  pl("DEM-5", "« … quelque chose de plus important que la mer » : son regard glisse vers son fils, une seconde", (_c, k) => vue(m([-24.6, 2.3, ZB - 6.3], [-25.0, 2.35, ZB - 5.7], k), [PX - 0.02, Y + 0.78, ZB], 38, 0.5, 0.5, MOYEN)),
  pl("FIN-1", "J'avais cinq ans : cinq doigts, face à la mer", (_c, k) => vue(m([-22.0, 1.75, ZB - 4.6], [-22.7, 1.7, ZB - 4.6], k), [BOUT_PETIT[0] - 0.55, Y + 0.66, ZB], 38, 0.5, 0.5, MOYEN)),
  pl("FIN-2", "J'ai pas compris : l'écharpe est restée sur la planche, le bateau s'en va", (_c, k) => vue(m([-26.1, 3.0, ZB + 5.4], [-25.9, 2.75, ZB + 4.7], k), [ECHARPE_OUBLIEE[0] - 0.4, Y + 0.55, ECHARPE_OUBLIEE[2]], 40, 0.5, 0.62, MOYEN, ECHARPE_OUBLIEE)),

  // ================================================================= Chapitre 3 : la nuit de la tempête
  pl("TEM-1", "Et puis y'a eu la nuit de la tempête : le vent, l'écharpe, les mouettes qui rentrent", (_c, k) => vue(m([-23.3, 2.0, ZB - 5.6], [-24.0, 2.0, ZB - 5.0], k), [PX, Y + 1.35, ZB + 1.4], 40, 0.54, 0.54, MOYEN)),
  pl("TEM-2", "Le ciel se ferme comme un couvercle ; il ne reste qu'une fente de jour", (_c, k) => vue(m([-25.4, 3.3, ZB + 12.5], [-25.6, 3.0, ZB + 11.4], k), [PX, 6.4, -60], 54, 0.5, 0.45, NET)),
  pl("TEM-3", "Les bateaux rentrent, un par un, dans la houle", (_c, k) => vue(m([-25.8, 4.0, -19.6], [-26.0, 4.2, -20.4], k), [-26.8, 1.6, -38], 50, 0.5, 0.56, NET)),
  pl("TEM-4", "Moi, je les comptais : cinq petits bateaux dessinés dans la buée", (_c, k) => vue(m([-28.3, 7.75, 25.5], [-28.0, 7.65, 26.1], k), [FEN.x + 0.02, FEN.y0 + 0.92, 30.2], 34, 0.5, 0.5, MOYEN)),
  pl("TEM-5", "Il manquait plus que le jaune : sa place vide, sa bouée, la planche « PAPA »", (_c, k) => vue(m([-17.6, 3.7, -12.4], [-18.4, 3.3, -13.2], k), [XE + 0.75, 1.0, -19.5], 44, 0.5, 0.5, NET)),
  pl("TEM-6", "J'ai pris ma lampe", (_c, k) => vue(m([-24.95, YC + 1.7, 31.7], [-25.3, YC + 1.62, 31.6], k), [-27.45, YC + 1.12, 30.85], 44, 0.52, 0.53, MOYEN)),
  pl("TEM-7", "Trois coups. Rien : un éclair montre la mer, immense", (_c, k) => vue(m([-26.6, YC + 2.3, 33.9], [-26.75, YC + 2.2, 33.2], k), [-27.25, YC + 1.5, 30.4], 50, 0.5, 0.52, NET, [-27.6, 7, 30.8])),
  pl("TEM-8", "Trois coups. Rien : une toute petite fenêtre dans le noir", (_c, k) => vue(m([-14.5, 4.6, -2.5], [-16.0, 5.0, 0.5], k), [FEN.x + 0.6, 5.7, 26], mel(46, 42, k), 0.56, 0.44, NET)),
  pl("TEM-9", "Toute la nuit : elle passe sur son visage", (_c, k) => vue(m([-28.9, 7.5, 26.6], [-28.2, 7.5, 26.9], k), [FEN.x - 0.12, FEN.y0 + 0.82, 30.3], 32, 0.5, 0.5, MOYEN)),
  pl("TEM-10", "La lampe faiblit, tremble, et s'éteint dans sa main", (_c, k) => vue(m([-26.0, YC + 1.62, 30.75], [-26.25, YC + 1.45, 30.85], k), [COFFRE[0] + 0.02, YC + 0.72, COFFRE[2] - 0.12], 48, 0.5, 0.52, MOYEN)),
];
void k01; void BOUT_PAPA; void XE;
