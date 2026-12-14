/**
 * « Dans ce cimetière, les morts peuvent refuser leur enterrement » (cimetiere) — découpage. Chaque plan démarre sur un MOT de la voix
 * ([scène, mot], indices des mots du récit) : aucun temps fixe (le minutage est provisoire).
 * Règle de cadrage : on DÉZOOME. Surtout des plans LARGES (le cimetière, la chapelle, la vallée) et MOYENS (personnages EN PIED) ; deux gros plans
 * (la pierre « 12 MARS », le visage de « j'ai un frère »), soit moins d'un plan sur six.
 * Zones de l'écran (1080 × 1920) : visages entre y ≈ 450 et 1150 ; sous-titres à y = 1344 ; pieds à 65 % de la hauteur au plus.
 */
import type { ReglageCine } from "../../cinema";
import type { CtxGen } from "../../types";
import { P, lisse, mel, mel3, viser, type Cam, type V3 } from "../cam";
import type { EtatConte } from "../lib";
import { C_, acteur, aube, periode, soir, type Periode } from "./histoire";
import { K } from "./monde";

const PI = Math.PI;
const BASES: Record<Periode, ReglageCine> = {
  jour: { chaud: 0.12, sat: 0.96, contraste: 1.06, bloom: 0.28, seuil: 1.5, vignette: 0.32, ao: 1.0, grain: 0.02, ombres: [0.95, 0.97, 1.04], lumieres: [1.04, 1.0, 0.94] },
  soir: { chaud: 0.22, sat: 0.95, contraste: 1.08, bloom: 0.36, seuil: 1.3, vignette: 0.4, ao: 1.0, grain: 0.025, ombres: [0.92, 0.92, 1.08], lumieres: [1.08, 0.98, 0.9] },
  nuit: { chaud: -0.12, sat: 0.95, contraste: 1.1, bloom: 0.5, seuil: 1.15, vignette: 0.45, ao: 1.0, expo: 1.28, grain: 0.028, ombres: [0.86, 0.94, 1.16] },
  aube: { chaud: 0.2, sat: 1.0, contraste: 1.04, bloom: 0.42, seuil: 1.25, vignette: 0.32, ao: 1.0, grain: 0.02, ombres: [0.98, 0.94, 1.04], lumieres: [1.08, 1.0, 0.94] },
};
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const melC = (a: [number, number, number], b: [number, number, number], k: number) => {
  const h = (x: number) => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, "0");
  return "#" + h(mel(a[0], b[0], k)) + h(mel(a[1], b[1], k)) + h(mel(a[2], b[2], k));
};

/** Brouillard de la période (couleur, début, fin). */
function brume(c: CtxGen): [string, number, number] {
  const d = C_(c);
  const per = periode(d, c.T);
  if (per === "nuit") return ["#1C2438", 30 * K, 210 * K];
  if (per === "aube") return [melC([0x9A, 0x8A, 0xA8], [0xE6, 0xC4, 0xB0], aube(d, c.T)), 45 * K, 330 * K];
  const s = soir(d, c.T);
  return [melC([0xB8, 0xB4, 0xAC], [0x5A, 0x4A, 0x62], s), mel(70, 45, s) * K, mel(460, 300, s) * K];
}
/** État d'un plan : étalonnage de la période, brouillard. Les plans sont écrits en unités du monde ; la caméra est rendue ×K (voir monde.ts). */
function S(c: CtxGen, cam0: Cam, cine: ReglageCine = {}): EtatConte {
  const per = periode(C_(c), c.T);
  const b = brume(c);
  const cam: Cam = { pos: xK(cam0.pos as V3), look: xK(cam0.look as V3), fov: cam0.fov };
  return {
    cam,
    ciel: b[0],
    brouillard: b,
    cine: { focus: dist(cam.pos as V3, cam.look as V3), ouverture: 0.00028, flou: 0.0036, ...BASES[per], ...cine, ...(cine.focus !== undefined ? { focus: cine.focus * K } : {}) },
  };
}
const xK = (v: V3): V3 => [v[0] * K, v[1] * K, v[2] * K];
/** Plan fixe ou travelling lent entre deux positions (et deux visées). */
function L(c: CtxGen, a: V3, b: V3, ca: V3, cb: V3, fov: number, sy = 0.45, cine: ReglageCine = {}, k = lisse(c.p)): EtatConte {
  return S(c, viser(mel3(a, b, k), mel3(ca, cb, k), fov, 0.5, sy), cine);
}
/** Position (pieds) d'un acteur à l'instant du plan. */
function pa(c: CtxGen, id: string, repli: V3 = [0, 0, 0]): V3 {
  const a = acteur(C_(c), c.T, id);
  return a ? a.p : repli;
}
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** Cadre « en pied » : caméra en `pos` (fixe ou glissant de a à b), le point `sol` posé à y = `pieds` de l'écran (≤ 0,65 : au-dessus des sous-titres). */
function pied(c: CtxGen, a: V3, b: V3, sol: V3, fov: number, pieds = 0.62, sx = 0.5, cine: ReglageCine = {}): EtatConte {
  const pos = mel3(a, b, lisse(c.p));
  return S(c, viser(pos, sol, fov, sx, pieds), { focus: dist(pos, [sol[0], sol[1] + 1.6, sol[2]]), ...cine });
}
/** Caméra qui accompagne un acteur (décalage monde), ses pieds à y = `pieds`. */
function suitPied(c: CtxGen, id: string, off0: V3, off1: V3, fov: number, pieds = 0.62, sx = 0.5, cine: ReglageCine = {}): EtatConte {
  const p = pa(c, id);
  return pied(c, add(p, off0), add(p, off1), p, fov, pieds, sx, cine);
}
const sol = (c: CtxGen, id: string, repli?: V3) => pa(c, id, repli);
/** Milieu (au sol) de deux acteurs. */
const entre2 = (c: CtxGen, a: string, b: string): V3 => {
  const p = pa(c, a);
  const q = pa(c, b, p);
  return [(p[0] + q[0]) / 2, 0, (p[2] + q[2]) / 2];
};

export const PLANS_CIMETIERE = [
  // ================================================================ S1 — La règle
  P("s1p1", "Le panneau de la règle, le portail ; au fond, une cloche sonne et la terre se referme", 0, 0, (c) => L(c, [9.0, 2.4, 31.0], [5.4, 2.1, 25.8], [5.6, 1.9, 22.0], [-5.6, 0.3, 12.0], 46, 0.46, { flou: 0 }, mel(0, 1, lisse((c.p - 0.3) / 0.6)))),
  P("s1p2", "La cloche de la tombe sonne, le fossoyeur lève la tête", 0, 9, (c) => pied(c, [-3.6, 2.5, 4.4], [-4.0, 2.4, 3.9], sol(c, "fos"), 44, 0.62, 0.42)),
  P("s1p3", "La terre se referme toute seule", 0, 18, (c) => pied(c, [-13.6, 4.2, 7.0], [-13.2, 4.1, 6.6], [-10.2, 0, -2.2], 46, 0.6, 0.5)),
  // ================================================================ S2 — Chaque tombe a sa cloche
  P("s2p1", "Le cimetière, les cloches sur toutes les tombes", 1, 0, (c) => L(c, [2.6, 5.4, 17.2], [1.6, 4.8, 15.0], [1.0, 0.6, 3.0], [0.0, 0.6, 2.5], 48, 0.5)),
  P("s2p2", "Le vieux fossoyeur parle en marchant", 1, 7, (c) => {
    const m = entre2(c, "fos", "nar");
    return pied(c, add(m, [-7.0, 2.0, 0.3]), add(m, [-6.4, 2.0, 0.3]), m, 44, 0.62, 0.5);
  }),
  P("s2p3", "Quand il lui reste quelque chose à dire", 1, 14, (c) => {
    const m = entre2(c, "fos", "nar");
    return pied(c, [-4.6, 4.4, 13.2], [-5.4, 4.2, 12.6], m, 46, 0.6, 0.5);
  }),
  P("s2p4", "La veuve sur son banc, les bougies, le calendrier ; sa cloche oscille", 1, 22, (c) => pied(c, [-4.2, 5.8, 17.6], [-4.6, 5.6, 17.2], [-10.4, 0, 12.0], 46, 0.6, 0.5)),
  // ================================================================ S3 — L'enterrement
  P("s3p1", "L'enterrement : l'assemblée autour de la fosse", 2, 0, (c) => L(c, [14.6, 7.0, 12.6], [14.0, 6.6, 11.8], [9.6, 0.4, -2.0], [9.6, 0.4, -2.2], 46, 0.52)),
  P("s3p2", "Le cercueil descend", 2, 5, (c) => L(c, [6.6, 4.8, -10.2], [6.8, 4.6, -9.8], [9.6, 0.0, -1.6], [9.6, 0.0, -1.6], 46, 0.5)),
  P("s3p3", "Sa cloche sonne", 2, 9, (c) => L(c, [14.4, 2.8, -8.4], [14.2, 2.8, -8.2], [10.0, 0.9, -3.0], [10.0, 0.9, -3.0], 46, 0.48)),
  P("s3p4", "La terre remonte d'un coup", 2, 13, (c) => L(c, [13.4, 6.4, 10.2], [13.8, 6.8, 10.8], [9.4, 0.5, -2.4], [9.4, 0.6, -2.4], 46, 0.52)),
  P("s3p5", "Elle recrache les fleurs", 2, 20, (c) => L(c, [3.6, 1.3, -3.4], [3.4, 1.2, -3.6], [9.6, 2.6, -2.4], [9.6, 2.9, -2.4], 48, 0.5)),
  // ================================================================ S4 — Trois fois ; la nuit, la deuxième cloche
  P("s4p1", "Il creuse (le jour baisse)", 3, 0, (c) => pied(c, [4.4, 2.6, 4.6], [4.6, 2.6, 4.4], sol(c, "fos"), 44, 0.6, 0.5)),
  P("s4p2", "Il creuse encore", 3, 3, (c) => pied(c, [12.6, 3.2, -6.8], [12.4, 3.2, -6.6], sol(c, "fos"), 44, 0.6, 0.5)),
  P("s4p3", "La terre se referme", 3, 6, (c) => L(c, [16.6, 4.6, -7.4], [16.4, 4.6, -7.2], [9.4, 0.3, -2.0], [9.4, 0.3, -2.0], 46, 0.52)),
  P("s4p4", "Et se referme encore", 3, 9, (c) => L(c, [4.6, 4.8, -8.4], [4.8, 4.8, -8.2], [9.4, 0.3, -1.6], [9.4, 0.3, -1.6], 46, 0.52)),
  P("s4p5", "La nuit, seul devant le cercueil, la lampe torche", 3, 12, (c) => pied(c, [16.6, 2.8, 5.6], [16.1, 2.7, 5.1], [11.3, 0, -0.6], 46, 0.62, 0.45)),
  P("s4p6", "Une deuxième cloche : il tourne la tête", 3, 17, (c) => pied(c, [8.2, 2.5, 6.6], [8.0, 2.5, 6.3], sol(c, "nar"), 44, 0.6, 0.5)),
  P("s4p7", "Il suit le son dans la brume, la lampe devant lui", 3, 24, (c) => suitPied(c, "nar", [-3.2, 2.2, 5.0], [-3.6, 2.2, 4.4], 46, 0.62, 0.5)),
  P("s4p8", "Tout au fond, contre le mur couvert de lierre", 3, 32, (c) => L(c, [-4.2, 3.6, -15.6], [-3.6, 3.4, -16.4], [3.4, 0.8, -21.2], [3.4, 0.8, -21.2], 46, 0.5)),
  // ================================================================ S5 — La tombe minuscule
  P("s5p1", "Il suit le son avec sa lampe, le long de la chapelle", 4, 0, (c) => suitPied(c, "nar", [2.4, 2.4, 4.6], [2.2, 2.4, 4.2], 46, 0.62, 0.5)),
  P("s5p2", "Derrière la chapelle, la lampe trouve une tombe minuscule", 4, 6, (c) => pied(c, [8.2, 2.3, -13.4], [7.8, 2.2, -14.0], [3.4, 0, -20.4], 44, 0.6, 0.45)),
  P("s5p3", "Une tombe minuscule, sans nom", 4, 14, (c) => pied(c, [1.0, 1.9, -17.0], [1.2, 1.9, -17.3], [3.4, 0, -20.6], 44, 0.6, 0.55)),
  P("s5p4", "Les deux cloches sonnent ensemble, de part et d'autre de la chapelle", 4, 17, (c) => L(c, [11.4, 4.6, 3.0], [11.2, 4.8, 2.6], [4.0, 0.6, -19.6], [4.0, 0.6, -19.6], 44, 0.5)),
  P("s5p5", "La petite porte de la chapelle s'ouvre : le fossoyeur et sa lanterne", 4, 28, (c) => pied(c, [-2.2, 2.2, -20.0], [-2.0, 2.2, -19.6], [2.6, 0, -15.2], 44, 0.62, 0.5)),
  // ================================================================ S6 — Le douze mars
  P("s6p1", "À genoux devant la pierre, la lampe sur la date", 5, 0, (c) => pied(c, [7.8, 2.4, -15.8], [7.6, 2.4, -16.1], [3.6, 0, -20.0], 44, 0.6, 0.5)),
  P("s6p2", "GROS : « 12 MARS »", 5, 6, (c) => L(c, [3.2, 0.78, -19.55], [3.2, 0.76, -19.7], [3.2, 0.52, -21.45], [3.2, 0.52, -21.45], 40, 0.42, { flou: 0, ouverture: 0.0002 })),
  P("s6p3", "Le jour de ma naissance", 5, 9, (c) => pied(c, [0.4, 2.0, -22.9], [0.5, 2.0, -22.7], sol(c, "nar"), 46, 0.6, 0.45)),
  P("s6p4", "Le fossoyeur baisse les yeux, casquette à la main", 5, 14, (c) => pied(c, [8.6, 2.8, -23.0], [8.5, 2.8, -22.8], sol(c, "fos"), 46, 0.6, 0.45)),
  P("s6p5", "Ce jour-là, ta mère a eu deux enfants", 5, 20, (c) => pied(c, [-2.8, 2.6, -15.9], [-2.6, 2.6, -16.1], entre2(c, "fos", "nar"), 48, 0.6, 0.5)),
  P("s6p6", "Un seul a respiré", 5, 28, (c) => L(c, [10.4, 4.6, -12.6], [10.8, 5.0, -12.2], [3.8, 0.4, -19.2], [3.8, 0.4, -19.2], 46, 0.5)),
  // ================================================================ S7 — J'ai un frère
  P("s7p1", "La petite cloche, toutes ces nuits", 6, 0, (c) => L(c, [1.2, 1.6, -19.0], [1.4, 1.6, -19.3], [3.9, 0.8, -21.4], [3.9, 0.8, -21.4], 44, 0.45)),
  P("s7p2", "Devant les deux tombes", 6, 6, (c) => pied(c, [9.8, 3.2, -22.4], [9.6, 3.2, -22.2], [4.4, 0, -18.2], 46, 0.6, 0.5)),
  P("s7p3", "GROS : « j'ai un frère »", 6, 17, (c) => {
    const a = acteur(C_(c), c.T, "nar");
    const p = a?.p ?? [4.5, 0, -18.6];
    const ry = (a?.ry ?? PI) + 0.35;
    const k = lisse(c.p);
    const r = mel(4.2, 3.9, k);
    return S(c, viser([p[0] + Math.sin(ry) * r, 1.68, p[2] + Math.cos(ry) * r], [p[0], 1.55, p[2]], 40, 0.5, 0.4), { ouverture: 0.0005 });
  }),
  P("s7p4", "Les deux cloches se taisent en même temps", 6, 20, (c) => L(c, [10.6, 4.0, -22.6], [10.4, 4.4, -22.4], [3.6, 0.6, -17.4], [3.6, 0.6, -17.4], 46, 0.5)),
  // ================================================================ S8 — L'aube
  P("s8p1", "À l'aube, la terre se referme doucement sur le cercueil", 7, 0, (c) => L(c, [16.4, 3.6, 6.8], [15.8, 3.4, 6.2], [9.6, 0.4, -2.2], [9.6, 0.4, -2.2], 46, 0.5)),
  P("s8p2", "Une fleur sur la tombe de la mère", 7, 8, (c) => pied(c, [13.2, 2.4, 2.8], [13.0, 2.4, 2.6], sol(c, "nar"), 44, 0.6, 0.45)),
  P("s8p3", "Une fleur sur la tombe minuscule", 7, 14, (c) => pied(c, [6.8, 2.4, -16.2], [6.6, 2.4, -16.5], [3.4, 0, -20.4], 44, 0.6, 0.5)),
  P("s8p4", "Final : son visage à l'aube, puis la grue s'élève au-dessus du cimetière, la vallée au soleil levant", 7, 22, (c) => {
    const k = lisse(c.p);
    // la grue monte d'abord (au-dessus du toit de la chapelle), puis glisse vers l'est, à côté de la chapelle ; la visée reste haute à mi-course
    const ky = lisse(Math.min(1, c.p * 1.7));
    const cam: V3 = [mel(3.4, 9.0, k), mel(2.0, 15.0, ky), mel(-23.0, -24.0, k)];
    const vis = mel3([4.35, 1.0, -18.55], [1.0, -3.0, 24.0], k);
    vis[1] += 6 * Math.sin(PI * k);
    return S(c, viser(cam, vis, mel(46, 50, k), 0.5, mel(0.55, 0.5, k)));
  }),
];
