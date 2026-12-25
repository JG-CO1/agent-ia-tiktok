/** Lieu « rochers » : 43 plans. Personnages entiers par défaut ; caméra toujours en mouvement ; « elle se retourne » est un seul plan (`retournement` dans jeu.ts mène le corps ET la caméra). */
import { PL, vise, type PlanLong } from "../../../atelier/longue";
import type { EtatA } from "../../../atelier/Scene";
import type { CtxGen } from "../../../../types";
import type { Cam } from "../../../../maths";
import { k01, lisse, mel, type V3 } from "../../../fleurs/poses";
import { CABANE, Y_PROM, ou as corps, ySable } from "../../commun";
import type { Donnees } from "../../temps";
import { COUPE, K, deb, type Seg } from "./coupe";
import { M_ASSISE, M_DEBOUT, PLACE_ELLE, PLACE_LUI, Y_PL } from "./decor";
import { BORD_G, CAISSE_A, CASSE, H_A, P_HAUT, P_RIVE, chuteTasse, jeu, qui, retournement } from "./jeu";
import { brumeSoir } from "./lieu";
import { RAME, entreMains } from "./objets";

const D = (c: CtxGen) => c.data as Donnees;
const im = (c: CtxGen): number => Math.round(c.T * 30) / 30;
const m = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const tete = (c: CtxGen, id: string): V3 => corps(qui(jeu(D(c), im(c)), id), "tete");
type Cine = NonNullable<EtatA["cine"]>;
const PRES: Cine = { ouverture: 0.0007, flou: 0.0065 }, MOYEN: Cine = { ouverture: 0.00035, flou: 0.0045 }, NET: Cine = { ouverture: 0.00008, flou: 0.0014 };
/** Étalonnage par passage. */
const TON = {
  plat: { cine: { bloom: 0.16, seuil: 1.5, chaud: -0.02, sat: 0.9, vignette: 0.22 } as Cine, brouillard: ["#D8DCDC", 40, 230] as EtatA["brouillard"] },
  dedans: { cine: { bloom: 0.22, seuil: 1.4, chaud: 0.02, sat: 0.96, vignette: 0.26 } as Cine, brouillard: ["#D8DCDC", 40, 230] as EtatA["brouillard"] },
  soir: { cine: { bloom: 0.26, seuil: 1.35, chaud: 0, sat: 1.04, vignette: 0.24 } as Cine, brouillard: ["#D8DCDC", 60, 280] as EtatA["brouillard"] },
  hiver: { cine: { bloom: 0.2, seuil: 1.5, chaud: -0.03, sat: 0.96, vignette: 0.22 } as Cine, brouillard: ["#D2D8E2", 20, 120] as EtatA["brouillard"] },
  nuit: { cine: { bloom: 0.42, seuil: 1.15, chaud: 0.03, sat: 1.12, contraste: 1.05, vignette: 0.28 } as Cine, brouillard: ["#6E72A8", 60, 260] as EtatA["brouillard"] },
  aube: { cine: { bloom: 0.36, seuil: 1.2, chaud: 0.05, sat: 1.12, contraste: 1.04, vignette: 0.24 } as Cine, brouillard: ["#A890BC", 60, 260] as EtatA["brouillard"] },
};
const AUBE: Seg[] = ["RET-1", "RET-2", "ECH-3", "ECH-4", "BIS-1", "PAS-4", "PAS-3"];
const ton = (id: Seg) => { const p = id.slice(0, 3), s = COUPE.find((x) => x[0] === id)![1]; return id === "ECH-1" ? TON.dedans : p === "SOI" || p === "THE" ? TON.soir : p === "NEI" || p === "MAI" ? TON.hiver : s === 6 ? (AUBE.includes(id) ? TON.aube : TON.nuit) : TON.plat; };
type R = { cam: Cam; cine?: Cine; fx?: EtatA["fx"]; brouillard?: EtatA["brouillard"] };
const pl = (id: Seg, titre: string, f: (c: CtxGen, k: number) => R): PlanLong => {
  const [, s, w] = COUPE.find((x) => x[0] === id)!, q = ton(id);
  return PL("rochers", id, titre, s, w, (c) => { const r = f(c, lisse(c.p)); return { cam: r.cam, fx: r.fx, brouillard: r.brouillard ?? q.brouillard, cine: { ...q.cine, ...r.cine } } as EtatA; });
};
/** De `p` vers `s` (placé en sx, sy de l'écran), mise au point sur `s` ou `net`. */
const vue = (p: V3, s: V3, fov: number, sx: number, sy: number, cine: Cine = MOYEN, net?: V3): R => ({ cam: vise(p, s, fov, sx, sy), cine: { ...cine, focus: dist(p, net ?? s) } });
/** Milieu du corps de maman : assise, debout. */
const MA: V3 = [M_ASSISE[0], 3.1, M_ASSISE[2] - 0.2], MD: V3 = [M_DEBOUT[0], Y_PL + 1.42, M_DEBOUT[2]];
/** Caméra autour de maman debout : azimut `a` (0 = côté mer, 90° = est), rayon, hauteur. */
const autour = (a: number, r: number, y: number): V3 => [M_DEBOUT[0] + r * Math.sin(a), y, M_DEBOUT[2] - r * Math.cos(a)];
const DEG = Math.PI / 180, ph = P_HAUT, rv = P_RIVE;

export const PLANS: PlanLong[] = [
  // ================================================================= Chapitre 3 : le matin d'après
  pl("MAT-1", "Au matin, la mer toute plate : le petit, seul au bord, sa lampe éteinte à la main", (_c, k) => vue(m([-10.6, 2.0, 9.6], [-11.9, 1.75, 8.7], k), [-13.4, 1.15, 2.55], 40, 0.36, 0.6, MOYEN)),
  pl("MAT-2", "Toute calme, comme si elle avait rien fait : une vaguelette vient lui lécher les pieds", (_c, k) => vue(m([-10.7, 1.05, -2.6], [-11.7, 0.95, -2.2], k), [-13.4, 0.95, 2.5], 36, 0.55, 0.52, MOYEN)),
  pl("MAT-3", "Sur le sable, une rame. Une seule : les traces, le crabe, et le petit qui s'arrête devant", (_c, k) => vue(m([-7.6, 1.9, -2.1], [-8.5, 1.65, -1.5], k), [RAME[0] - 0.1, 0.8, 3.7], 40, 0.5, 0.54, MOYEN)),
  pl("VIL-1", "Toute la ville est descendue ; personne ne parle : tous alignés au bord de l'eau, la caméra glisse", (_c, k) => vue(m([-17.4, 1.85, -3.7], [-10.4, 1.7, -3.2], k), m([-15.9, 1.55, 5.6], [-8.6, 1.5, 5.6], k), 40, 0.5, 0.56, MOYEN)),
  pl("VIL-2", "Madame Perle, assise sur sa caisse, pose ses aiguilles", (_c, k) => vue(m([-3.6, 1.9, -0.6], [-4.5, 1.7, 0.1], k), [-5.5, 1.3, 6.0], 36, 0.5, 0.53, MOYEN)),
  pl("VIL-3", "La première fois de sa vie : les aiguilles couchées sur le bois ; les voisins glissent un regard", (_c, k) => vue(m([-7.9, 1.3, 2.5], [-7.55, 1.35, 2.8], k), [CAISSE_A[0] + 0.45, CAISSE_A[1] + H_A + 0.45, CAISSE_A[2]], 40, 0.5, 0.53, PRES, [CAISSE_A[0], CAISSE_A[1] + H_A, CAISSE_A[2]])),
  pl("ECH-1", "Maman prend l'écharpe de papa au portemanteau, à côté de son ciré ; le petit la regarde", (_c, k) => vue(m([5.9, 1.85, -0.95], [5.45, 1.75, -1.1], k), [-0.6, 1.45, -1.05], 36, 0.5, 0.52, MOYEN)),
  pl("ECH-2", "Elle monte sur les rochers noirs, l'écharpe à la main ; le petit reste en bas", (_c, k) => vue(m([-36.2, 2.0, 1.2], [-36.6, 2.6, 0.2], k), m([-42.9, 1.75, 4.3], [-43.3, 2.35, 2.2], k), 40, 0.5, 0.54, MOYEN)),
  pl("SOIR-1", "Ce soir-là, et le lendemain, et tous les soirs d'après : un seul cadre, douze lumières ; elle ne bouge pas, lui grandit, sept marques sur le rocher", (c, k) => ({ ...vue(m([-35.9, 3.35, -2.5], [-36.7, 3.3, -2.45], k), [-44.4, 2.95, -2.35], 36, 0.5, 0.52, MOYEN), brouillard: brumeSoir(D(c), im(c)) })),
  pl("THE-1", "Sept ans : elle sort du panier un thermos, et deux tasses", (_c, k) => vue(m([-40.3, 3.5, -8.9], [-40.9, 3.45, -8.4], k), [MA[0], 3.05, MA[2]], 36, 0.5, 0.53, MOYEN)),
  pl("THE-2", "Une pour elle, une pour lui, elle verse les deux, et elle regarde la deuxième refroidir : la vapeur s'éteint toute seule", (_c, k) => vue(m([-38.9, 3.95, -6.0], [-39.5, 3.55, -5.5], k), m([-43.55, 3.15, -3.3], [-43.35, 3.05, -3.25], k), 37, 0.5, 0.52, { ouverture: 0.0004, flou: 0.0045 }, PLACE_LUI)),
  pl("NEI-1", "L'hiver, elle avait de la neige sur les épaules", (_c, k) => vue(m([-47.0, 3.3, -9.3], [-46.2, 3.4, -8.8], k), MA, 34, 0.52, 0.53, MOYEN)),
  pl("NEI-2", "« Viens, maman, on rentre » : le garçon, derrière elle, lui met son propre bonnet", (_c, k) => vue(m([-37.9, 4.1, -5.4], [-38.3, 4.0, -5.2], k), [-43.8, 3.25, -2.85], 37, 0.5, 0.52, MOYEN)),
  pl("NEI-3", "Et elle répondait toujours pareil : elle fait non, tout doucement", (_c, k) => vue(m([-43.2, 3.5, -10.2], [-42.8, 3.45, -9.7], k), [-43.65, 3.2, -3.0], 35, 0.5, 0.52, MOYEN)),
  pl("NEI-4", "« Si je me retourne… » : son visage, le bonnet trop petit, la neige", (c, k) => vue(m([-42.1, 4.1, -5.95], [-42.25, 4.08, -5.75], k), tete(c, "mere"), 40, 0.5, 0.45, PRES)),
  pl("NEI-5", "« …la mer va l'oublier » : de dos, deux petites silhouettes devant une mer immense", (_c, k) => vue(m([-45.35, 3.9, 4.2], [-45.3, 4.2, 5.2], k), [-43.6, 3.1, -2.6], 40, 0.46, 0.56, MOYEN)),
  pl("MAI-1", "Alors elle se retournait pas : il tend la main derrière elle", (_c, k) => vue(m([-37.7, 3.6, -5.9], [-38.2, 3.55, -5.6], k), [-43.7, 3.2, -2.8], 37, 0.5, 0.52, MOYEN)),
  pl("MAI-2", "Jamais. Même pas pour moi : sa main recule et serre la sienne", (_c, k) => vue(m([-38.9, 3.95, -4.3], [-39.4, 3.9, -4.1], k), [-43.52, 3.25, -2.8], 39, 0.5, 0.52, MOYEN)),
  pl("DET-1", "C'est là que j'ai commencé à la détester, la mer : il lui jette un caillou", (_c, k) => vue(m([-42.1, 1.6, 4.6], [-41.5, 1.75, 4.2], k), [BORD_G[0] - 0.6, 1.25, BORD_G[2] - 1.2], 40, 0.56, 0.55, MOYEN)),
  pl("DET-2", "Elle avait pris papa : la place vide, son écharpe pliée, sa tasse froide", (_c, k) => vue(m([-42.95, 3.5, -0.6], [-42.8, 3.35, -0.8], k), [PLACE_LUI[0] + 0.12, 2.5, PLACE_LUI[2] + 0.25], 34, 0.5, 0.54, PRES)),
  pl("DET-3", "Et tout doucement, elle était en train de prendre maman : l'eau monte sans bruit autour du rocher, le garçon est resté sur le sable", (_c, k) => vue(m([-36.6, 4.6, -9.4], [-33.4, 9.2, -11.6], k), m([-42.8, 2.4, 0.4], [-41.8, 1.4, 4.0], k), 42, 0.5, 0.52, NET)),

  // ================================================================= Chapitre 6 : retourne-toi
  pl("BAS-1", "Et en bas, y'avait encore quelqu'un qui savait pas : papa et le garçon de dos, toute la baie arrêtée, et un rocher minuscule", (_c, k) => vue(m([6.8, ph[1] + 3.95, 64.6], [6.5, ph[1] + 3.7, 63.9], k), [-44, 3.4, -4.7], 47, 0.5, 0.33, NET)),
  pl("BAS-2", "Maman. Toute seule sur ses rochers, comme sur une île dans un tableau", (_c, k) => vue(m([-34.6, 5.6, -13.8], [-36.4, 4.9, -12.6], k), [MD[0], MD[1] - 0.2, MD[2]], 40, 0.46, 0.5, NET)),
  pl("BAS-3", "Devant une mer arrêtée : derrière elle, les vagues debout, les gouttes en l'air", (_c, k) => vue(m([-41.4, 4.4, 3.6], [-42.0, 4.3, 2.9], k), [MD[0] - 1.6, MD[1] + 0.5, MD[2]], 42, 0.46, 0.52, NET)),
  pl("CRI-1", "J'ai crié de toutes mes forces : le garçon, mains en porte-voix ; papa, la lampe à la main", (_c, k) => vue(m([-1.6, ph[1] - 0.6, 52.2], [-0.7, ph[1] - 0.4, 53.4], k), [2.0, ph[1] + 1.35, 60.2], 38, 0.5, 0.55, MOYEN)),
  pl("CRI-2", "« Maman, retourne-toi ! » : elle face à nous ; derrière elle, la ville, la dune, et une lampe minuscule", (_c, k) => vue(m([-49.6, 3.5, -12.4], [-49.0, 3.55, -11.7], k), [MD[0] + 1.4, MD[1] + 0.55, MD[2]], 38, 0.5, 0.5, NET)),
  pl("CRI-3", "Elle a secoué la tête, les yeux fermés", (_c, k) => vue(m([-40.4, 3.75, -9.2], [-40.7, 3.7, -8.9], k), MD, 38, 0.5, 0.52, MOYEN)),
  pl("CRI-4", "« Si je me retourne, la mer va l'oublier ! » : elle parle à la mer, la grande vague suspendue au-dessus d'elle", (_c, k) => vue(m([-37.4, 3.1, -4.4], [-38.2, 3.2, -4.9], k), [MD[0] - 0.4, MD[1] + 0.25, MD[2] - 0.6], 40, 0.42, 0.52, MOYEN)),
  pl("PAP-1", "Alors papa a crié, lui aussi : de profil, au-dessus de la ville, la baie arrêtée devant lui", (_c, k) => vue(m([-5.9, ph[1] + 1.0, 58.0], [-5.3, ph[1] + 1.1, 57.5], k), [1.7, ph[1] + 1.4, 60.2], 38, 0.54, 0.54, NET)),
  pl("PAP-2", "Une seule phrase. « J'ai oublié mon… » : il prend tout son souffle", (_c, k) => vue(m([-2.6, ph[1] + 0.2, 55.0], [-2.0, ph[1] + 0.35, 55.8], k), [1.75, ph[1] + 1.35, 60.2], 40, 0.5, 0.53, MOYEN)),
  pl("PAP-3", "« …écharpe ! » : ses yeux s'ouvrent", (_c, k) => vue(m([-41.6, 3.75, -9.9], [-42.4, 3.8, -8.9], k), [MD[0], MD[1] + 0.22, MD[2]], 38, 0.5, 0.5, MOYEN)),
  pl("TAS-1", "Sa tasse est tombée : au ralenti ; elle casse, et une goutte de thé reste en l'air avec les vagues", (c, k) => { const d = D(c), T = im(c), mains = entreMains(qui(jeu(d, T), "mere").sq as never), q = chuteTasse(d, T, [M_DEBOUT[0], M_DEBOUT[1] + 1.2, M_DEBOUT[2] - 0.6]), b = k01(T, K(d).tombe + 0.1, K(d).casse + 0.15), y = mel(3.1, 2.35, b); void mains; void q; return vue(m([-39.5, 3.15, -7.3], [-40.4, 2.75, -7.5], k), [mel(-43.95, CASSE[0] - 0.1, b), y, -5.3], 34, 0.5, 0.52, PRES, CASSE); }),
  pl("TOURNE", "LE plan : elle se retourne. La caméra tourne avec elle ; la mer sort du cadre ; la ville, la dune, puis la lampe entrent une par une", (c) => {
    const d = D(c), T = im(c), q = retournement(d, T), a0 = deb(d, "TOURNE"), av = k01(T, a0 + 0.4, K(d).et), p = autour(q.cam, mel(5.5, 5.9, Math.sin(Math.PI * av)), mel(4.0, 3.75, av)), D0 = mel(0, 1, k01(T, K(d).dos - 0.5, K(d).et + 0.1));
    return vue(p, [MD[0], MD[1] + 0.32, MD[2]], mel(41, 42, D0), mel(0.5, 0.36, D0), mel(0.49, 0.56, D0), mixCine(D0));
  }),
  pl("VU", "Et elle l'a vu", (c, k) => { const h = tete(c, "mere"), a = 147 * DEG; return vue([h[0] + mel(3.35, 3.0, k) * Math.sin(a - 0.42), h[1] + 0.12, h[2] - mel(3.35, 3.0, k) * Math.cos(a - 0.42)], h, 36, 0.46, 0.43, PRES); }),
  pl("PAS-1", "Papa a fait un pas vers elle", (_c, k) => vue(m([0.9, ph[1] + 0.1, 52.6], [1.5, ph[1] - 0.05, 53.0], k), [2.1, ph[1] + 1.15, 60.0], 38, 0.5, 0.54, MOYEN)),
  pl("PAS-2", "Un seul : le pied dans le sable de la dune", (c, k) => { const q = qui(jeu(D(c), im(c)), "pere7").p; return vue(m([q[0] - 2.5, q[1] + 0.35, q[2] - 2.2], [q[0] - 2.35, q[1] + 0.3, q[2] - 2.35], k), [q[0] + 0.05, q[1] + 0.62, q[2] - 0.1], 36, 0.5, 0.55, PRES); }),
  pl("PAS-3", "Tout le monde regardait les vagues", (_c, k) => vue(m([-7.9, 3.9, 18.3], [-6.8, 3.9, 18.7], k), m([1.0, Y_PROM + 2.4, 22.3], [2.0, Y_PROM + 2.5, 22.3], k), 48, 0.5, 0.58, NET)),
  pl("PAS-4", "Deux pas. Trois pas", (c, k) => { const q = qui(jeu(D(c), im(c)), "pere7").p; return vue(m([8.4, ph[1] + 3.9, 62.6], [8.0, ph[1] + 3.6, 61.6], k), [mel(q[0], 3.3, 0.4), ph[1] + 1.0, mel(q[2], 59.7, 0.4)], 40, 0.46, 0.6, NET); }),
  pl("RET-1", "Et les vagues sont retombées. Toutes douces", (_c, k) => vue(m([-32.5, 7.4, 1.5], [-30.5, 5.6, 4.0], k), m([-6, 5.6, 15.5], [-6, 3.9, 17.5], k), 44, 0.5, 0.52, NET)),
  pl("RET-2", "Elles sont venues lui toucher les pieds, et elles sont reparties ; maman arrive par le bord de l'eau", (_c, k) => vue(m([-31.6, 1.35, -5.0], [-30.9, 1.5, -4.4], k), [rv[0] + 0.4, 1.3, rv[2]], 40, 0.5, 0.56, MOYEN)),
  pl("ECH-3", "Maman a sorti l'écharpe", (_c, k) => vue(m([-30.2, 1.9, -4.4], [-30.5, 1.85, -4.0], k), [rv[0] - 0.3, 1.5, rv[2] + 0.2], 38, 0.5, 0.54, MOYEN)),
  pl("ECH-4", "Elle la lui a mise", (_c, k) => vue([rv[0] + mel(2.6, 2.35, k), rv[1] + 1.5, rv[2] - mel(7.2, 6.7, k)], [rv[0] - 0.1, rv[1] + 1.5, rv[2]], 36, 0.5, 0.53, MOYEN)),
  pl("BIS-1", "Et il a eu son bisou de plus ; le garçon se glisse entre eux", (_c, k) => vue([rv[0] + mel(2.35, 0.9, k), rv[1] + mel(1.5, 3.1, k), rv[2] - mel(6.7, 8.3, k)], [rv[0] + mel(0.2, 0.3, k), rv[1] + mel(1.5, 1.4, k), rv[2]], 34, 0.5, 0.53, MOYEN)),
];
function mixCine(k: number): Cine { return { ouverture: mel(0.0003, 0.00006, k), flou: mel(0.004, 0.0012, k) }; }
void PLACE_ELLE; void ySable;
