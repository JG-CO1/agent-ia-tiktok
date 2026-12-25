/** Lieu « flaque » : 34 plans. Personnages entiers par défaut, caméra toujours en mouvement ; le plus souvent côté mer, là où l'on voit les visages ET ce que la flaque reflète derrière eux. */
import { PL, vise, type PlanLong } from "../../../atelier/longue";
import type { CtxGen } from "../../../../types";
import type { EtatA } from "../../../atelier/Scene";
import type { Cam } from "../../../../maths";
import { borne, k01, lisse, mel, type V3 } from "../../../fleurs/poses";
import type { Donnees } from "../../temps";
import { COUPE, K, type Ou, type Seg } from "./coupe";
import { FLAQUES } from "./formes";
import { defile, jeu, pG, qui, vagueA } from "./jeu";
import { axeDoigt } from "./objets";

const D = (c: CtxGen) => c.data as Donnees, T30 = (c: CtxGen) => Math.round(c.T * 30) / 30;
const m = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
type Cine = NonNullable<EtatA["cine"]>;
const PRES: Cine = { ouverture: 0.0006, flou: 0.006 }, MOYEN: Cine = { ouverture: 0.0003, flou: 0.004 }, NET: Cine = { ouverture: 0.00008, flou: 0.0014 };
/** L'heure bleue du chapitre 4, la même que sur la place. */
const TON = { cine: { bloom: 0.38, seuil: 1.2, chaud: 0, sat: 1.12, contraste: 1.05, vignette: 0.32, ombres: [0.9, 0.97, 1.14] } as Cine, brouillard: ["#5A74A8", 46, 210] as EtatA["brouillard"] };
type R = { cam: Cam; cine?: Cine; fx?: EtatA["fx"] };
const pl = (id: Seg, titre: string, f: (c: CtxGen, k: number) => R): PlanLong => {
  const [, s, w] = COUPE.find((x) => x[0] === id)!;
  return PL("flaque", id, titre, s, w, (c) => { const r = f(c, lisse(c.p)); return { cam: r.cam, fx: r.fx, brouillard: TON.brouillard, cine: { ...TON.cine, ...r.cine } } as EtatA; });
};
/** De `p` vers `s` (placé en sx, sy de l'écran), mise au point sur `s` ou `net`. */
const vue = (p: V3, s: V3, fov: number, sx: number, sy: number, cine: Cine = MOYEN, net?: V3): R => ({ cam: vise(p, s, fov, sx, sy), cine: { ...cine, focus: dist(p, net ?? s) } });
/** Point relatif au centre d'une flaque : dx, hauteur, dz. */
const r = (ou: Ou, x: number, y: number, z: number): V3 => [FLAQUES[ou].c[0] + x, y, FLAQUES[ou].c[1] + z];
/** Caméra qui va de `a` à `b` autour d'une flaque, et vise `s`. */
const va = (ou: Ou, a: V3, b: V3, s: V3, s2: V3, fov: number, sx = 0.5, sy = 0.52, cine: Cine = MOYEN) => (_c: CtxGen, k: number): R => vue(m(r(ou, ...a), r(ou, ...b), k), m(r(ou, ...s), r(ou, ...s2), k), fov, sx, sy, cine);
/** Le regard dans le rétroviseur : la caméra est À LA PLACE du miroir et regarde derrière lui (hauteur du regard selon l'avancée du bras). */
const miroir = (c: CtxGen): R => {
  const q = defile(D(c), T30(c)), G = pG("miroir"), P: Array<[number, number, number]> = [[0, -0.42, 0.32], [0.22, -0.34, 0.16], [0.4, -0.14, 0.02], [0.8, 0.12, -0.12], [0.94, 0.19, -0.06], [1, 0.17, 0.0]]; let i = 0; while (i < P.length - 2 && q > P[i + 1][0]) i++;
  const u = lisse(borne((q - P[i][0]) / (P[i + 1][0] - P[i][0]))), e = mel(P[i][1], P[i + 1][1], u), y = mel(P[i][2], P[i + 1][2], u), p: V3 = [G[0] - mel(0.15, 1.25, lisse(borne(q * 2))), mel(1.3, 1.95, q), G[2] - mel(2.0, 1.2, q)];
  return { cam: { pos: p, look: [p[0] + 9 * Math.sin(y) * Math.cos(e), p[1] + 9 * Math.sin(e), p[2] + 9 * Math.cos(y) * Math.cos(e)], fov: mel(48, 29, lisse(borne((q - 0.8) / 0.2))) } as Cam, cine: { ...NET, focus: mel(2, 24, lisse(q * 1.6)), vignette: 0.24 } };
};

export const PLANS: PlanLong[] = [
  // ================================================================= La lueur : trois soirs, trois flaques
  pl("FLA-1", "Alors le soir, pendant que maman regardait l'horizon : la plage à marée basse, lui au bord d'une flaque, elle minuscule sur ses rochers", (c, k) => { const p = qui(jeu(D(c), T30(c)), "garcon").p; return vue(m(r("s1", 8.6, 2.5, -1.4), r("s1", 7.8, 2.1, -0.9), k), [p[0], 1.35, mel(p[2], 6.1, 0.5)], 40, mel(0.3, 0.36, k), 0.55, NET, p); }),
  pl("FLA-2", "Moi, je regardais l'eau. Juste là, à mes pieds : la caméra descend de son visage à son reflet", va("s1", [-0.9, 2.7, -5.3], [-0.5, 1.6, -4.7], [0.35, 1.15, 1.9], [0.2, 0.7, 1.2], 35, 0.5, 0.5)),
  pl("FLA-3", "Et un soir, dans une flaque, j'ai vu une lumière : un point s'allume entre le nuage et ses genoux", va("s1", [-1.5, 2.9, -5.6], [-1.0, 2.55, -4.2], [0.05, 0.85, 1.2], [-0.1, 0.65, 0.8], 36, 0.5, 0.5)),
  pl("FLA-4", "Toute petite. Toute jaune : le crabe passe dessus, elle ne bouge pas", va("s1", [2.5, 3.5, -3.7], [2.1, 3.2, -3.2], [0.2, 0.75, 1.0], [0.1, 0.7, 0.9], 36, 0.5, 0.5)),
  pl("FLA-5", "Elle était pas devant nous : la mer, vide", va("s1", [2.7, 2.9, 7.6], [2.3, 2.6, 7.2], [0.1, 1.1, 1.6], [0.1, 1.1, 1.6], 40, 0.5, 0.58, NET)),
  pl("FLA-6", "C'était un reflet : son doigt touche l'eau, la lueur se casse et se recolle", va("s1", [1.0, 2.55, -3.9], [0.8, 2.25, -3.4], [0.2, 0.72, 1.15], [0.2, 0.72, 1.1], 37, 0.5, 0.5)),
  pl("FLA-7", "Elle était derrière : sa tête commence à tourner, et s'arrête net ; une lueur frôle un toit", va("s1", [1.7, 1.55, -5.2], [1.4, 1.5, -4.7], [0.45, 1.0, 1.9], [0.45, 1.0, 1.9], 46, 0.47, 0.555)),
  pl("FLA-8", "Le lendemain, elle est revenue, à la même heure : autre flaque, autre ciel, le réveil à côté de lui", va("s2", [2.6, 2.6, -4.9], [2.0, 2.35, -4.2], [0.5, 0.8, 1.4], [0.35, 0.7, 1.15], 37, 0.5, 0.51)),
  pl("FLA-9", "Et le jour d'après aussi : troisième soir, troisième coquillage, la même lumière", va("s3", [-1.0, 3.0, -5.5], [-0.6, 2.7, -4.7], [0.2, 0.75, 1.3], [0.2, 0.7, 1.2], 36, 0.5, 0.51)),
  // ================================================================= Lou
  pl("RET-1", "La seule qui a pas eu peur, c'est Lou : elle traverse la plage à reculons, comme on danse", va("lou", [2.9, 2.7, -6.4], [1.9, 2.4, -5.7], [-0.9, 1.0, 1.4], [-0.3, 0.95, 1.7], 42, 0.52, 0.52)),
  pl("RET-2", "Ma meilleure amie : assis côte à côte, le goûter passe d'une main à l'autre", va("lou", [-1.0, 1.9, -2.9], [-0.7, 1.8, -2.6], [0.0, 0.9, 2.0], [0.0, 0.9, 2.0], 38, 0.5, 0.5)),
  pl("RET-3", "« Et si c'était quelqu'un ? » : elle le dit à l'eau, il s'arrête de mâcher", va("lou", [0.5, 2.45, -4.7], [0.25, 2.25, -4.0], [0.0, 0.8, 1.3], [0.0, 0.78, 1.25], 37, 0.5, 0.5)),
  pl("RET-4", "Alors on a enquêté : la loupe, le carnet", va("lou", [-1.2, 4.0, -3.7], [-0.8, 3.7, -3.2], [0.0, 0.75, 1.2], [0.0, 0.7, 1.1], 37, 0.5, 0.5)),
  pl("RET-5", "Première idée : le rétroviseur ; elle le montre du doigt, à son poignet", va("lou", [0.9, 2.0, -5.3], [0.5, 1.9, -4.5], [0.0, 1.2, 2.1], [0.05, 1.25, 2.1], 36, 0.5, 0.5)),
  pl("RET-6", "J'ai levé mon poignet", va("lou", [-3.3, 2.0, -2.6], [-2.9, 1.95, -2.3], [0.15, 1.25, 2.05], [0.15, 1.3, 2.05], 38, 0.5, 0.5)),
  pl("RET-7", "Un peu plus haut que mes pieds : dans le miroir, ses pieds, puis le sable", miroir),
  pl("RET-8", "Encore un peu : le poignet monte, dans leur dos", va("lou", [-0.75, 3.2, 7.5], [-0.7, 3.0, 6.9], [0.1, 1.4, 1.6], [0.1, 1.42, 1.6], 37, 0.5, 0.52)),
  pl("RET-9", "J'ai vu les toits. J'ai vu le début d'une dune : dans le miroir, au bout de la rue", miroir),
  pl("RET-10", "Et là, la mer a grogné. Pour de vrai : tout le sable tremble, l'eau noire se soulève", (c, k) => { const q = k01(c.T, K(D(c)).mer, K(D(c)).grogne + 0.2), t0 = 0.012 * q * Math.sin(c.T * 41); return vue(m(r("lou", -5.6, 2.4, 6.7), r("lou", -5.0, 2.15, 6.1), k), [FLAQUES.lou.c[0] + 0.1, 1.2 + t0, 5.2], 40, 0.46, 0.53, NET); }),
  pl("RET-11", "Une vague a traversé toute la plage : fine comme un doigt, elle se faufile entre les flaques", (c, k) => { const d = D(c), o = vagueA(d, T30(c)), q = o ? axeDoigt(o, 1) : ([0, 0, 0] as V3), w = 0.4 + 0.3 * k; return vue(m(r("lou", -6.4, 2.6, -11.2), r("lou", 4.6, 2.2, -6.0), k), [mel(q[0], 0.3, w), 0.75, mel(q[2], 5.6, w)], mel(46, 42, k), 0.5, 0.54, NET); }),
  pl("RET-12", "Et elle est venue casser le miroir, sur mon poignet : au ralenti, sans toucher un cheveu", (c, k) => vue(m(r("lou", 1.1, 1.95, -4.9), r("lou", 0.8, 1.8, -4.1), k), r("lou", mel(0.1, 0.25, k), 1.2, 1.9), 37, 0.5, 0.5, MOYEN, pG("lou"))),
  pl("RET-13", "Juste le miroir : la coque vide, la manche sèche", va("lou", [-1.5, 1.8, -3.5], [-1.0, 1.7, -3.0], [0.2, 1.2, 2.0], [0.25, 1.2, 2.0], 36, 0.5, 0.5)),
  pl("RET-14", "Comme un avertissement : le silence, une trace mouillée qui s'arrête à ses chaussures", va("lou", [-5.6, 3.5, -6.6], [-6.2, 3.9, -7.2], [0.3, 0.9, 1.0], [0.3, 0.9, 1.0], 42, 0.5, 0.5, NET)),
  // ================================================================= « Compte ! »
  pl("CPT-1", "Et la troisième idée, c'est Lou qui l'a eue : trois doigts en l'air, elle file devant", (c, k) => { const A = jeu(D(c), T30(c)), a = qui(A, "lou").p, b = qui(A, "garcon").p; return vue(m(r("compte", 3.6, 2.4, -5.2), r("compte", 3.0, 2.2, -4.4), k), [(a[0] + b[0]) / 2, 1.2, Math.min(8.6, (a[2] + b[2]) / 2)], 40, 0.5, 0.51, MOYEN); }),
  pl("CPT-2", "Accroupie devant la flaque : elle montre l'eau, il s'accroupit à côté d'elle", va("compte", [-2.6, 2.2, -4.0], [-2.1, 2.1, -3.7], [0.0, 0.95, 1.7], [0.0, 0.8, 1.6], 37, 0.5, 0.51)),
  pl("CPT-3", "« Elle s'allume pas n'importe comment. » : la lueur bat, son doigt bat avec elle", va("compte", [0.95, 2.75, -4.9], [0.65, 2.5, -4.3], [0.0, 0.8, 1.3], [0.0, 0.75, 1.2], 37, 0.5, 0.5)),
  pl("CPT-4", "« Regarde. Compte ! » : à plat ventre, le menton au ras de l'eau", va("compte", [-4.1, 1.5, -2.8], [-3.7, 1.35, -2.5], [-0.5, 0.75, 1.9], [-0.55, 0.75, 1.9], 40, 0.5, 0.51)),
  pl("CPT-5", "Alors j'ai compté : il se penche au-dessus de l'eau", va("compte", [2.7, 2.1, -3.7], [2.3, 1.95, -3.2], [-0.1, 0.8, 1.7], [0.0, 0.8, 1.6], 38, 0.5, 0.51)),
  pl("CPT-6", "Un coup. Deux coups. Trois coups : l'eau s'allume, les doigts comptent", va("compte", [-0.2, 3.1, -4.9], [0.0, 2.75, -4.1], [0.0, 0.62, 1.1], [0.0, 0.6, 1.0], 37, 0.5, 0.5)),
  pl("CPT-7", "Et plus rien : la nuit bleue, le bruit de la mer", va("compte", [5.3, 1.75, -1.4], [4.9, 1.65, -1.2], [0.0, 0.8, 1.7], [0.0, 0.8, 1.7], 38, 0.5, 0.52, NET)),
  pl("CPT-8", "Un coup. Deux coups. Trois coups : la même chose, encore ; il compte sur ses doigts", va("compte", [-1.0, 2.3, -4.6], [-0.65, 2.1, -4.0], [-0.1, 0.78, 1.4], [-0.05, 0.75, 1.35], 38, 0.5, 0.5)),
  pl("CPT-9", "J'ai arrêté de respirer : l'eau devient lisse", va("compte", [0.5, 1.75, -3.5], [0.4, 1.65, -3.1], [0.1, 0.8, 1.6], [0.1, 0.8, 1.6], 38, 0.5, 0.5)),
  pl("CPT-10", "Parce que ce signal-là… : la vieille lampe sort de sa poche", va("compte", [3.0, 1.9, -2.9], [2.6, 1.8, -2.4], [0.1, 0.9, 1.9], [0.25, 0.88, 1.9], 38, 0.5, 0.51)),
  pl("CPT-11", "Je le connaissais : la flaque, lisse comme un miroir, et trois coups de lampe", va("compte", [0.2, 2.8, -4.0], [0.4, 4.0, -7.2], [0.0, 0.65, 1.1], [0.0, 0.75, 1.2], 38, 0.5, 0.5, NET)),
];
