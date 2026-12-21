/**
 * « Dans cette forêt, il est interdit de parler à voix haute » (foret, lot 31 A) — découpage. Chaque plan démarre sur un MOT de la voix
 * ([scène, mot]) : aucun temps fixe. Unités du monde = unités du rendu (un adulte ≈ 2,9 u ; Margot ≈ 2,4 u).
 * Règle de cadrage : on DÉZOOME. Surtout des plans LARGES (la forêt, la clairière, le hameau) et MOYENS (personnages EN PIED) ; gros plans
 * (moins d'un sur six) : Margot (« Vous êtes la nouvelle voisine ? »), Margot au STING (« Elle s'appelle Margot »), la grand-mère
 * (« Margot. »). La forêt est dans presque tous les plans.
 * Zones de l'écran (1080 × 1920) : visages entre y ≈ 450 et 1150 ; sous-titres à y = 1344 ; pieds à 65 % de la hauteur au plus.
 */
import type { ReglageCine } from "../../cinema";
import type { CtxGen } from "../../types";
import { P, PI, lisse, mel, mel3, viser, type Cam, type V3 } from "../cam";
import type { EtatConte, FxConte } from "../lib";
import { C_, acteur, ambiance, type Amb } from "./histoire";
import { BASCULE, CROIX, HETRE, MAMIE_FENETRE, OREILLE_CHENE, OREILLE_LISIERE, PANNEAU, RANDO, px, solY } from "./monde";
import { centreTete } from "./poses";

const BASES: Record<Amb, ReglageCine> = {
  matin: { chaud: 0.14, sat: 1.14, contraste: 1.06, bloom: 0.75, seuil: 0.85, vignette: 0.36, ao: 1.0, expo: 1.12, grain: 0.03 },
  jour: { chaud: 0.06, sat: 1.12, contraste: 1.05, bloom: 0.55, seuil: 0.95, vignette: 0.3, ao: 1.0, expo: 1.06, grain: 0.03 },
  soir: { chaud: 0.24, sat: 1.12, contraste: 1.06, bloom: 0.75, seuil: 0.85, vignette: 0.42, ao: 1.0, expo: 1.12, grain: 0.03 },
  gris: { chaud: -0.12, sat: 0.74, contraste: 1.02, bloom: 0.35, seuil: 1.0, vignette: 0.45, ao: 1.0, expo: 1.12, grain: 0.05 },
  nuit: { chaud: -0.15, sat: 1.15, contraste: 1.1, bloom: 1.0, seuil: 0.75, vignette: 0.42, ao: 1.0, expo: 1.6, grain: 0.04, ombres: [0.84, 0.95, 1.16] },
  passe: { chaud: 0.3, sat: 0.86, contraste: 1.02, bloom: 0.85, seuil: 0.8, vignette: 0.55, ao: 1.0, expo: 1.15, grain: 0.07 },
  aube: { chaud: 0.12, sat: 1.06, contraste: 1.04, bloom: 0.75, seuil: 0.85, vignette: 0.4, ao: 1.0, expo: 1.12, grain: 0.03 },
};
const BRUME: Record<Amb, [string, number, number]> = {
  matin: ["#C8C4A0", 26, 170],
  jour: ["#A8BCA8", 30, 190],
  soir: ["#C8987A", 26, 170],
  gris: ["#8A949A", 14, 115],
  nuit: ["#0A1426", 12, 95],
  passe: ["#C8A070", 18, 135],
  aube: ["#D2B0A8", 22, 150],
};
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** État d'un plan : étalonnage de l'ambiance, brouillard, voile doré pour le passé. */
function S(c: CtxGen, cam: Cam, cine: ReglageCine = {}): EtatConte {
  const d = C_(c);
  const a = ambiance(d, c.T);
  const b = BRUME[a];
  let fx: FxConte | undefined;
  if (a === "passe") fx = { teinte: ["#C8964A", 0.2], vignette: 0.4 };
  return {
    cam,
    ciel: b[0],
    brouillard: b,
    fx,
    cine: { focus: dist(cam.pos as V3, cam.look as V3), ouverture: 0.00026, flou: 0.0032, ...BASES[a], ...cine },
  };
}
/** Travelling (ou plan fixe) de a à b, visée de ca à cb. */
function L(c: CtxGen, a: V3, b: V3, ca: V3, cb: V3, fov: number, sy = 0.45, cine: ReglageCine = {}, k = lisse(c.p)): EtatConte {
  const pos = mel3(a, b, k);
  const cib = mel3(ca, cb, k);
  return S(c, viser(pos, cib, fov, 0.5, sy), { focus: dist(pos, cib), ...cine });
}
/** Caméra (fixe ou glissante) qui place `sujet` en (sx, sy) de l'écran. */
function suit(c: CtxGen, a: V3, b: V3, sujet: V3, fov: number, sy = 0.5, sx = 0.5, cine: ReglageCine = {}): EtatConte {
  const pos = mel3(a, b, lisse(c.p));
  return S(c, viser(pos, sujet, fov, sx, sy), { focus: dist(pos, sujet), ...cine });
}
/** Cadre « en pied » : le point au sol `sol` posé à y = `pieds` de l'écran (≤ 0,65). */
function pied(c: CtxGen, a: V3, b: V3, sol: V3, fov: number, pieds = 0.62, sx = 0.5, cine: ReglageCine = {}): EtatConte {
  const pos = mel3(a, b, lisse(c.p));
  return S(c, viser(pos, sol, fov, sx, pieds), { focus: dist(pos, [sol[0], sol[1] + 1.2, sol[2]]), ...cine });
}
/** Position (pieds) d'un acteur à l'instant du plan. */
function pa(c: CtxGen, id: string, repli: V3): V3 {
  const a = acteur(C_(c), c.T, id);
  return a ? a.p : repli;
}
/** Centre de la tête d'un acteur. */
function tt(c: CtxGen, id: string, repli: V3): V3 {
  const a = acteur(C_(c), c.T, id);
  return a ? centreTete(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0) : repli;
}
const MIL = (a: V3, b: V3, k = 0.5): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const Sp = (z: number, dx = 0, y = 0): V3 => [px(z) + dx, y, z];
const TETE_CHENE: V3 = [OREILLE_CHENE[0] + 0.1, 2.05, OREILLE_CHENE[2] + 0.05];
/** Jamais sous le sol (bosses du sous-bois). */
const auDessus = (p: V3): V3 => [p[0], Math.max(p[1], solY(p[0], p[2]) + 1.0), p[2]];
const val = (x: number | [number, number], k: number) => (typeof x === "number" ? x : mel(x[0], x[1], k));
type Cadre = { H?: number; fov?: number; y?: number; pieds?: number; haut?: number; sx?: number; rec?: number | [number, number]; cine?: ReglageCine };
/**
 * Plan EN PIED : le sujet (pieds en `sol`, hauteur `H`) vu depuis l'azimut `az` (radians : 0 = caméra au sud (+z) du sujet, PI/2 = à
 * l'est, PI = au nord, -PI/2 = à l'ouest), pieds à `pieds` de l'écran, haut de la tête vers `haut` ; `rec` > 1 : plus large (recul).
 */
function cadre(c: CtxGen, sol: V3, az: number | [number, number], o: Cadre = {}): EtatConte {
  const k = lisse(c.p);
  const a = val(az, k);
  const fov = o.fov ?? 44;
  const pieds = o.pieds ?? 0.62;
  const FH = (o.H ?? 2.6) / (pieds - (o.haut ?? 0.22));
  const D = (FH / (2 * Math.tan((fov * Math.PI) / 360))) * val(o.rec ?? 1, k);
  const pos = auDessus([sol[0] + Math.sin(a) * D, sol[1] + (o.y ?? 1.7), sol[2] + Math.cos(a) * D]);
  return S(c, viser(pos, sol, fov, o.sx ?? 0.5, pieds), { focus: dist(pos, [sol[0], sol[1] + 1.2, sol[2]]), ...o.cine });
}
/** Plan RAPPROCHÉ / GROS PLAN : la tête `h` vue depuis l'azimut `az` à la distance `D` (glisse de D[0] à D[1]). */
function proche(c: CtxGen, h: V3, az: number | [number, number], D: number | [number, number], fov = 36, sy = 0.4, dy = 0.05, sx = 0.5, cine: ReglageCine = {}): EtatConte {
  const k = lisse(c.p);
  const a = val(az, k);
  const d = val(D, k);
  const pos = auDessus([h[0] + Math.sin(a) * d, h[1] + dy, h[2] + Math.cos(a) * d]);
  return S(c, viser(pos, h, fov, sx, sy), { focus: dist(pos, h), ...cine });
}

export const PLANS_FORET = [
  // ================================================================ S1 — L'entrée de la forêt, matin doré : le randonneur se tait
  P("s1p1", "ACCROCHE : au milieu du sentier, un randonneur crie « Ohé ! » ; autour de lui, les arbres se penchent", 0, 0, (c) =>
    cadre(c, pa(c, "rando", RANDO), [0.3, 0.22], { H: 2.9, fov: 46, y: 1.3, pieds: 0.64, haut: 0.3, rec: [1.15, 1.0] }),
  ),
  P("s1p2", "Il se tait d'un coup, la main sur la bouche, et lève les yeux : les branches au-dessus de lui", 0, 5, (c) =>
    proche(c, tt(c, "rando", [RANDO[0], 2.6, RANDO[2]]), [-0.55, -0.45], [4.8, 4.5], 50, 0.5, -1.3),
  ),
  P("s1p3", "Le panneau sculpté « FORÊT DU MURMURE — ICI, ON CHUCHOTE » ; derrière, le randonneur s'éloigne sur la pointe des pieds", 0, 11, (c) =>
    suit(c, [5.6, 1.9, 45.8], [5.4, 1.9, 45.2], [PANNEAU[0] - 0.1, 2.0, PANNEAU[2]], 40, 0.42, 0.56, { flou: 0 }),
  ),
  // ================================================================ S2 — Le hameau, la lisière : on chuchote ; l'oreille contre l'écorce
  P("s2p1", "Margot (imperméable vert, bonnet orange, valise rouge) arrive au hameau ; la maison de sa grand-mère, la forêt immense derrière", 1, 0, (c) =>
    cadre(c, pa(c, "margot", [0.3, 0, 64]), [-0.62, -0.55], { H: 2.4, fov: 46, y: 2.0, rec: 1.55, sx: 0.42 }),
  ),
  P("s2p2", "Deux villageois chuchotent à la lisière ; Margot passe, intriguée", 1, 6, (c) =>
    cadre(c, MIL([-2.1, 0, 43.9], pa(c, "margot", [0.6, 0, 46]), 0.4), [0.1, 0.02], { H: 2.9, fov: 44, rec: 1.25 }),
  ),
  P("s2p3", "Une villageoise pose l'oreille contre l'écorce d'un hêtre : des ondes dorées ; Margot regarde, derrière", 1, 10, (c) =>
    cadre(c, OREILLE_LISIERE, [PI - 0.42, PI - 0.36], { H: 2.9, fov: 44, rec: 1.1, sx: 0.55 }),
  ),
  P("s2p4", "Margot, les yeux grands ouverts, regarde la forêt", 1, 17, (c) => proche(c, tt(c, "margot", [-2.4, 2.0, 39.6]), [-1.75, -1.85], [4.7, 4.4], 38, 0.4)),
  // ================================================================ S3 — La forêt : le bouleau, le sapin, le vieux hêtre ; les voix d'autrefois
  P("s3p1", "Margot entre seule dans la forêt : rais de lumière, poussières dorées", 2, 0, (c) =>
    cadre(c, pa(c, "margot", Sp(22)), PI - 0.18, { H: 2.4, fov: 46, y: 2.1, rec: 1.6 }),
  ),
  P("s3p2", "Elle pose l'oreille contre le bouleau : un chasseur doré, translucide, éternue", 2, 2, (c) =>
    cadre(c, [5.8, 0, 16.8], [-0.5, -0.4], { H: 2.9, fov: 46, rec: 1.25 }),
  ),
  P("s3p3", "Le sapin : un enfant doré compte, le front contre le tronc ; Margot écoute de l'autre côté", 2, 9, (c) =>
    cadre(c, [-5.45, 0, 4.05], [PI + 0.28, PI + 0.18], { H: 2.4, fov: 44, rec: 1.25 }),
  ),
  P("s3p4", "Le vieux hêtre, immense ; Margot s'en approche en levant les yeux", 2, 17, (c) =>
    L(c, [0.3, 0.9, 1.5], [0.6, 1.1, 0.0], [HETRE[0], 5.2, HETRE[2]], [HETRE[0], 5.8, HETRE[2]], 50, 0.5),
  ),
  P("s3p5", "L'oreille contre le hêtre : un jeune homme doré à genoux, un écrin ; la jeune Juliette porte la main à sa bouche", 2, 21, (c) =>
    cadre(c, [5.2, 0, -10.6], [-0.55, -0.45], { H: 2.9, fov: 46, rec: 1.3 }),
  ),
  P("s3p6", "Juliette âgée (manteau bleu, canne) arrive par le sentier ; Margot recule pour lui laisser la place", 2, 25, (c) =>
    cadre(c, MIL(pa(c, "juliette", [3, 0, -8]), pa(c, "margot", [3.2, 0, -8.6]), 0.5), [PI + 0.3, PI + 0.2], { H: 2.9, fov: 46, rec: 1.35 }),
  ),
  P("s3p7", "Juliette écoute le hêtre, les yeux fermés, elle sourit ; Margot, la main sur le cœur", 2, 29, (c) =>
    cadre(c, [4.4, 0, -9.7], [PI / 2 - 0.25, PI / 2 - 0.35], { H: 2.9, fov: 44, rec: 1.15 }),
  ),
  // ================================================================ S4 — La grand-mère : « Bonjour, mademoiselle »
  P("s4p1", "La maison de la grand-mère au bord de la forêt ; elle se balance sur la terrasse ; Margot arrive par le portillon", 3, 0, (c) =>
    cadre(c, [1.9, 0, 58.3], [-0.8, -0.7], { H: 2.7, fov: 46, y: 2.6, rec: 1.9 }),
  ),
  P("s4p2", "La grand-mère (cardigan violet, chignon blanc, lunettes) dans sa chaise à bascule ; Margot devant elle", 3, 7, (c) =>
    cadre(c, MIL(BASCULE, [1.75, 0, 58.0], 0.5), [-1.3, -1.2], { H: 2.4, fov: 44, rec: 1.25 }),
  ),
  P("s4p3", "« Bonjour, mademoiselle. » La grand-mère, polie, lève la main", 3, 14, (c) => proche(c, tt(c, "mamie", [3.0, 1.9, 59.4]), [-1.3, -1.22], [4.6, 4.3], 38, 0.4)),
  P("s4p4", "GROS PLAN : Margot, les yeux tristes, une larme", 3, 16, (c) => proche(c, tt(c, "margot", [1.75, 2.0, 58.0]), [0.25, 0.3], [3.7, 3.4], 30, 0.4)),
  P("s4p5", "Chaque matin, à la porte, Margot se présente ; la grand-mère lui serre la main, comme à une inconnue", 3, 22, (c) =>
    cadre(c, [3.0, 0, 56.75], [PI + 0.32, PI + 0.26], { H: 2.9, fov: 42, y: 2.1, rec: 1.15 }),
  ),
  P("s4p6", "Le soir orangé : Margot repart vers le portillon, se retourne ; la grand-mère se balance", 3, 27, (c) =>
    cadre(c, [1.9, 0, 58.6], [-1.0, -0.9], { H: 2.7, fov: 46, y: 2.4, rec: 1.9 }),
  ),
  // ================================================================ S5 — La clairière grise : la croix rouge ; « Demain, on l'abat »
  P("s5p1", "La clairière grise, le grand chêne ; le camion, les bûcherons ; Margot au bord", 4, 0, (c) =>
    L(c, [-2.0, 1.7, -41.3], [-1.8, 1.75, -41.9], [0.4, 3.4, -60], [0.4, 3.5, -60], 48, 0.55),
  ),
  P("s5p2", "Le bûcheron (chemise à carreaux, casque orange) peint une croix rouge sur le tronc", 4, 7, (c) =>
    suit(c, [-3.4, 2.5, -55.0], [-3.0, 2.6, -55.4], [CROIX[0], 2.6, CROIX[2]], 40, 0.42, 0.45, { flou: 0 }),
  ),
  P("s5p3", "En plongée : le grand chêne au cœur de la forêt, la croix, les rubans de chantier", 4, 13, (c) =>
    L(c, [12.0, 6.8, -46.0], [11.0, 7.0, -47.5], [0.3, 2.6, -60], [0.3, 3.0, -60.3], 46, 0.5),
  ),
  P("s5p4", "« Il est creux. » Le bûcheron toque contre le tronc", 4, 18, (c) =>
    cadre(c, pa(c, "chef", [1.25, 0, -59.05]), [PI / 2 - 0.55, PI / 2 - 0.5], { H: 2.9, fov: 42, rec: 1.05, sx: 0.45 }),
  ),
  P("s5p5", "« Demain, on l'abat. » Margot, au bord de la clairière, le cœur serré", 4, 21, (c) => proche(c, tt(c, "margot", [-1.8, 2.0, -48.6]), [PI + 0.3, PI + 0.25], [4.7, 4.4], 36, 0.4)),
  P("s5p6", "À la fenêtre qui donne sur la forêt, la grand-mère pleure sans savoir pourquoi", 4, 24, (c) => {
    const h = tt(c, "mamie", [MAMIE_FENETRE[0], 2.4, MAMIE_FENETRE[2]]);
    return suit(c, [8.0, 2.2, 46.4], [8.1, 2.2, 47.0], h, 42, 0.42, 0.5);
  }),
  P("s5p7", "La maison sous la bruine, la fenêtre éclairée, la forêt sombre", 4, 30, (c) =>
    L(c, [1.6, 3.4, 37.2], [1.8, 3.2, 38.4], [8.4, 2.2, 52], [8.4, 2.2, 52], 46, 0.5),
  ),
  // ================================================================ S6 — La nuit : la course ; l'oreille contre le chêne ; le passé
  P("s6p1", "La nuit : Margot court dans la forêt, la lampe torche à la main ; les lucioles", 5, 0, (c) =>
    cadre(c, pa(c, "margot", Sp(-37)), PI + 0.15, { H: 2.4, fov: 46, y: 1.5, rec: 1.3 }),
  ),
  P("s6p2", "La clairière au clair de lune ; le grand chêne et sa croix ; Margot court jusqu'au tronc", 5, 4, (c) =>
    L(c, [-5.0, 3.4, -45.0], [-4.4, 3.2, -46.4], [0.6, 3.4, -60], [0.6, 3.2, -60], 48, 0.55),
  ),
  P("s6p3", "Margot pose l'oreille contre l'écorce : les ondes dorées", 5, 6, (c) =>
    cadre(c, OREILLE_CHENE, [PI / 2 + 0.05, PI / 2 + 0.15], { H: 2.4, fov: 44, y: 1.6, rec: [1.2, 1.05] }),
  ),
  P("s6p4", "LE PASSÉ (automne doré) : la grand-mère, sur le banc, la main sur l'écorce, parle au chêne", 5, 11, (c) =>
    cadre(c, [-0.4, 0, -59.1], [PI / 2 + 0.15, PI / 2 + 0.25], { H: 2.3, fov: 42, rec: 1.25 }),
  ),
  P("s6p5", "« Garde-la pour moi. » Le banc, le chêne, les feuilles d'automne qui tombent", 5, 16, (c) =>
    L(c, [-3.6, 1.6, -54.2], [-3.2, 3.0, -54.0], [-0.3, 2.0, -59.5], [-0.3, 3.0, -60], 46, 0.5),
  ),
  P("s6p6", "GROS PLAN : Margot s'écarte d'un coup, la main sur la bouche (STING)", 5, 19, (c) => proche(c, tt(c, "margot", TETE_CHENE), [2.1, 2.15], [3.6, 3.3], 30, 0.4, 0.05, 0.5, { bloom: 0.35, seuil: 0.95 })),
  P("s6p7", "LE PASSÉ : la grand-mère sourit en parlant au chêne", 5, 22, (c) => proche(c, tt(c, "mamie", [-0.3, 1.7, -59.1]), [1.7, 1.75], [4.0, 3.7], 36, 0.4)),
  P("s6p8", "Margot, de nouveau l'oreille contre l'écorce, pleure et sourit", 5, 27, (c) => proche(c, tt(c, "margot", TETE_CHENE), [1.72, 1.66], [4.6, 4.2], 36, 0.4, 0.05, 0.5, { flou: 0, chaud: -0.3 })),
  P("s6p9", "« Sa voix, il y a trois ans. » Margot se laisse glisser au pied du tronc ; la lampe posée dans l'herbe", 5, 32, (c) =>
    cadre(c, [1.1, 0, -59.4], [0.5, 0.42], { H: 2.4, fov: 44, rec: 1.2 }),
  ),
  P("s6p10", "LE PASSÉ : chaque semaine, la grand-mère vient par le sentier avec sa canne", 5, 39, (c) =>
    cadre(c, pa(c, "mamie", Sp(-41)), PI + 0.22, { H: 2.7, fov: 44, rec: 1.3 }),
  ),
  P("s6p11", "La nuit : Margot assise contre le chêne, la main sur l'écorce ; la caméra s'élève, lucioles, lune", 5, 49, (c) =>
    L(c, [3.6, 1.6, -53.2], [4.8, 5.0, -49.6], [0.8, 1.4, -59.2], [0.2, 4.6, -61], 44, 0.5),
  ),
  // ================================================================ S7 — L'aube : « Margot. »
  P("s7p1", "L'aube : Margot emmène sa grand-mère par la main sur le sentier, vers la clairière", 6, 0, (c) => {
    const p = pa(c, "mamie", Sp(-47));
    return cadre(c, [p[0] - 0.45, 0, p[2]], PI - 0.25, { H: 2.7, fov: 46, rec: 1.35 });
  }),
  P("s7p2", "Devant les bûcherons (tronçonneuses à la main), elles arrivent au chêne", 6, 5, (c) =>
    L(c, [8.6, 2.4, -51.2], [8.0, 2.4, -51.8], [1.0, 1.4, -56.8], [0.9, 1.4, -57.6], 46, 0.52),
  ),
  P("s7p3", "La grand-mère pose l'oreille contre l'écorce : les ondes dorées", 6, 10, (c) => proche(c, TETE_CHENE, [1.78, 1.72], [4.6, 4.3], 38, 0.42)),
  P("s7p4", "Puis elle se tourne vers Margot", 6, 14, (c) => cadre(c, [1.7, 0, -59.2], [0.2, 0.12], { H: 2.7, fov: 42, rec: 1.15 })),
  P("s7p5", "GROS PLAN : « Margot. » La grand-mère pose la main sur sa joue", 6, 20, (c) => proche(c, tt(c, "mamie", TETE_CHENE), [0.45, 0.42], [3.6, 3.3], 30, 0.4)),
  P("s7p6", "Le chef efface la croix au chiffon ; juste à côté, les deux femmes s'enlacent", 6, 21, (c) =>
    L(c, [5.0, 2.6, -51.6], [4.6, 2.7, -52.2], [0.1, 2.7, -60.0], [0.1, 2.75, -60.0], 40, 0.5),
  ),
  P("s7p7", "Le chêne est toujours là, la croix effacée ; les deux femmes à son pied, le chef qui s'en va", 6, 27, (c) =>
    L(c, [1.1, 2.1, -50.6], [0.9, 2.2, -51.1], [1.0, 2.05, -59.3], [1.0, 2.1, -59.3], 48, 0.4),
  ),
  P("s7p8", "Maintenant, Margot, assise au pied du chêne, lui raconte ; sa grand-mère sur le banc, sourit", 6, 32, (c) =>
    cadre(c, [0.9, 0, -60.0], [0.28, 0.2], { H: 2.7, fov: 44, y: 1.9, rec: 1.6 }),
  ),
  P("s7p9", "Margot parle à l'arbre, la main sur l'écorce", 6, 40, (c) => proche(c, tt(c, "margot", [2.3, 1.4, -61.2]), [-0.25, -0.35], [4.6, 4.3], 38, 0.42)),
  P("s7p10", "La grand-mère, sur le banc, sourit en l'écoutant", 6, 45, (c) => proche(c, tt(c, "mamie", [-0.55, 1.6, -59.1]), [0.35, 0.28], [4.5, 4.2], 38, 0.42)),
  P("s7p11", "La caméra s'élève : le grand chêne à l'aube, les deux silhouettes à son pied, la forêt tout autour", 6, 50, (c) =>
    // grue verticale qui RESTE dans la clairière (rayon 15) et sous y = 7 : en reculant hors de la clairière, le filtre de la forêt
    // (gene) faisait apparaître et disparaître des houppiers proches devant l'objectif
    L(c, [2.0, 2.0, -50.5], [2.6, 6.4, -50.8], [0.4, 2.6, -60], [0.3, 3.2, -60.5], 46, 0.5),
  ),
];
void pied;
void add;
