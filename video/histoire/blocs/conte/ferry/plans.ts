/**
 * « Dans ce ferry de nuit, personne n'a le droit de toucher le chien noir » (ferry, lot 30 A) — découpage. Chaque plan démarre sur un MOT
 * de la voix ([scène, mot]) : aucun temps fixe. Unités du monde = unités du rendu.
 * Règle de cadrage : on DÉZOOME. Surtout des plans LARGES (le quai, le ferry en mer, le pont arrière) et MOYENS (personnages EN PIED) ;
 * gros plans (moins d'un plan sur six) : l'aboiement, la médaille (S6, `flou: 0`), le visage de Lina (« C'est mon écriture »), la tête
 * du chien sur « Pilote ».
 * Zones de l'écran (1080 × 1920) : visages entre y ≈ 450 et 1150 ; sous-titres à y = 1344 ; pieds à 65 % de la hauteur au plus.
 * La médaille n'est LISIBLE qu'à partir de son gros plan (S6) : avant, son étiquette est un gribouillis.
 */
import type { ReglageCine } from "../../cinema";
import type { CtxGen } from "../../types";
import { P, lisse, mel3, viser, type Cam, type V3 } from "../cam";
import type { EtatConte, FxConte } from "../lib";
import { C_, acteur, acteurChien, lieu, petiteDansEau, projecteur, type Lieu } from "./histoire";
import { EAU, PANNEAU, PASS_BAS, PASS_HAUT, PHARE, PLACE_CHIEN, PLAGE, PROJ } from "./monde";
import { centreTete, medailleChien, teteChien } from "./poses";

const NUIT: ReglageCine = { chaud: -0.12, sat: 1.14, contraste: 1.1, bloom: 0.9, seuil: 0.8, vignette: 0.45, ao: 1.0, expo: 1.3, grain: 0.03, ombres: [0.84, 0.95, 1.16] };
const BASES: Record<Lieu, ReglageCine> = {
  quai: { ...NUIT, chaud: 0.0, expo: 1.3 },
  mer: NUIT,
  veille: { ...NUIT, sat: 0.9, vignette: 0.55 },
  passe: { chaud: -0.3, sat: 0.55, contraste: 1.02, bloom: 0.55, seuil: 0.95, vignette: 0.55, ao: 1.0, expo: 1.2, grain: 0.06, ombres: [0.9, 0.96, 1.1] },
  ile: { chaud: -0.05, sat: 0.7, contraste: 1.02, bloom: 0.5, seuil: 1.1, vignette: 0.5, ao: 1.0, expo: 1.05, grain: 0.05 },
};
const BRUME: Record<Lieu, [string, number, number]> = {
  quai: ["#101C38", 70, 700],
  mer: ["#12224A", 90, 900],
  veille: ["#12224A", 80, 800],
  passe: ["#222C38", 35, 320],
  ile: ["#8E9AA8", 70, 600],
};
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** État d'un plan : étalonnage du lieu, brouillard, voile froid pour le flash-back. */
function S(c: CtxGen, cam: Cam, cine: ReglageCine = {}): EtatConte {
  const d = C_(c);
  const l = lieu(d, c.T);
  const b = BRUME[l];
  let fx: FxConte | undefined;
  if (l === "passe") fx = { teinte: ["#4A6A8A", 0.26], vignette: 0.35 };
  else if (l === "ile") fx = { teinte: ["#6A84A0", 0.18], vignette: 0.3 };
  return {
    cam,
    ciel: b[0],
    brouillard: b,
    fx,
    cine: { focus: dist(cam.pos as V3, cam.look as V3), ouverture: 0.00026, flou: 0.0032, ...BASES[l], ...cine },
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
/** Le chien : pieds, tête, médaille. */
function pc(c: CtxGen, repli: V3): V3 {
  const k = acteurChien(C_(c), c.T);
  return k ? k.p : repli;
}
function tc(c: CtxGen, repli: V3): V3 {
  const k = acteurChien(C_(c), c.T);
  return k ? teteChien(k.p, k.ry, k.pose, k.ech ?? 1, k.rx ?? 0) : repli;
}
function mc(c: CtxGen, repli: V3): V3 {
  const k = acteurChien(C_(c), c.T);
  return k ? medailleChien(k.p, k.ry, k.pose, k.ech ?? 1, k.rx ?? 0) : repli;
}
const MIL = (a: V3, b: V3, k = 0.5): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const L6: V3 = [-8.8, 0, -37.4];
const D6: V3 = [-8.8, 0, -39.75];
const L9: V3 = [0.75, 0, -39.25];
const POSTE: V3 = [0.9, 5.6, 17.3];

export const PLANS_FERRY = [
  // ================================================================ S1 — Le quai la nuit : le chien noir monte seul
  P("s1p1", "ACCROCHE : le quai de nuit, le ferry illuminé ; le chien noir, seul, marche vers la passerelle d'embarquement", 0, 0, (c) => {
    const k = pc(c, [-28, -2.5, -19.4]);
    return suit(c, [-38.5, 0.9, -31.5], [-37.0, 0.9, -30.6], [mel(k[0], -22, 0.45), -1.2, -19], 46, 0.56, 0.5);
  }),
  P("s1p2", "Le panneau du quai « FERRY DE NUIT — NE PAS TOUCHER LE CHIEN » au premier plan ; derrière, le chien monte seul la passerelle ; corne de brume", 0, 8, (c) =>
    suit(c, [PANNEAU[0] - 12.6, 0.4, PANNEAU[2] - 0.6], [PANNEAU[0] - 12.0, 0.4, PANNEAU[2] - 0.3], [PANNEAU[0], 0.0, PANNEAU[2]], 44, 0.42, 0.63, { flou: 0 }),
  ),
  P("s1p3", "À bord, sur la coursive bâbord : un passager se plaque contre la paroi pour laisser passer le chien", 0, 14, (c) => {
    const k = pc(c, [-9.8, 0, -22]);
    return pied(c, [-9.8, 2.9, -38.4], [-9.8, 2.8, -37.4], [-9.4, 0, mel(k[2], -24.5, 0.5)], 46, 0.62, 0.5);
  }),
  // ================================================================ S2 — En mer : il s'assoit à l'arrière, face à la mer
  P("s2p1", "Le ferry de nuit en pleine mer, plan large extérieur : sillage d'écume, lune derrière, salon éclairé", 1, 0, (c) =>
    L(c, [-48, 19, -112], [-44, 18, -104], [0, -1, -8], [0, -1, -6], 46, 0.5),
  ),
  P("s2p2", "Le chien traverse le pont arrière et s'assoit à sa place, face au sillage ; la caméra passe derrière lui : contre-jour sur le chemin de lune", 1, 5, (c) =>
    L(c, [8.6, 2.4, -34.4], [4.6, 2.6, -33.0], [PLACE_CHIEN[0] - 0.5, 0.9, PLACE_CHIEN[2] + 0.3], [PLACE_CHIEN[0] - 0.3, 0.9, PLACE_CHIEN[2]], 46, 0.58),
  ),
  // ================================================================ S3 — Lina monte à bord ; elle a peur de la mer
  P("s3p1", "La porte étanche s'ouvre : Lina (ciré jaune, bonnet bleu, tresses, sac rouge) sort, traverse le pont et s'agrippe à la rambarde", 2, 0, (c) => {
    const p = pa(c, "lina", [-4.5, 0, -23.5]);
    return pied(c, [3.4, 2.6, -37.5], [1.6, 2.6, -37.8], [mel(p[0], -6.5, 0.15), 0, mel(p[2], -26.5, 0.15)], 46, 0.62, 0.5);
  }),
  P("s3p2", "Plongée au-dessus de la rambarde : l'eau noire qui file contre la coque, l'écume", 2, 10, (c) =>
    L(c, [-15.2, 4.6, -22.6], [-15.3, 4.4, -23.4], [-10.5, -1.0, -29.4], [-10.8, -1.6, -29.6], 48, 0.5),
  ),
  P("s3p3", "« Je n'en garde aucun souvenir » : elle recule, les mains sur la bouche ; au fond, le chien se retourne", 2, 19, (c) =>
    L(c, [-9.9, 2.6, -20.6], [-9.9, 2.5, -21.2], [-5.6, 0.9, -33.5], [-5.4, 0.9, -33.5], 46, 0.5),
  ),
  // ================================================================ S4 — Il la regarde ; il la suit ; « Ne le touche pas, petite ! »
  P("s4p1", "Le chien s'est levé et se tourne vers Lina, pas vers la mer", 3, 0, (c) =>
    L(c, [3.6, 3.6, -44.6], [3.3, 3.5, -44.2], [-2.6, 0.6, -33.5], [-2.8, 0.6, -33.5], 46, 0.5),
  ),
  P("s4p2", "Il la regarde, elle : le vieux chien noir au museau gris, de face, en pied", 3, 9, (c) =>
    pied(c, [-2.4, 1.9, -33.0], [-2.2, 1.8, -33.6], PLACE_CHIEN, 44, 0.62, 0.5),
  ),
  P("s4p3", "Il la suit partout sur le pont ; elle se retourne : il est là", 3, 13, (c) => {
    const p = pa(c, "lina", [2, 0, -30]);
    return pied(c, [2.0, 3.6, -46.5], [2.6, 3.6, -46.2], [mel(p[0], 2.5, 0.4), 0, -31.5], 46, 0.62, 0.5);
  }),
  P("s4p4", "La matelote (vareuse rayée, gilet orange, bonnet rouge) arrive, bras tendu : « Ne le touche pas, petite ! Il ne se laisse toucher par personne. »", 3, 17, (c) =>
    pied(c, [-3.6, 2.6, -38.8], [-1.4, 2.5, -37.6], [5.6, 0, -30.0], 46, 0.6, 0.5),
  ),
  // ================================================================ S5 — Minuit : le ferry s'arrête ; l'aboiement ; le projecteur
  P("s5p1", "À la passerelle, l'horloge passe à 00:00 ; le capitaine (barbe blanche, casquette) ramène la manette des moteurs", 4, 0, (c) =>
    L(c, [1.9, 8.25, 25.5], [1.6, 8.25, 24.6], [0.7, 8.4, 15.0], [0.7, 8.4, 15.0], 44, 0.48),
  ),
  P("s5p2", "Le chien court à la rambarde arrière et aboie UNE fois vers la mer noire (la caméra s'approche)", 4, 8, (c) => {
    const h = tc(c, [0.3, 1.4, -41.2]);
    const k = lisse(Math.min(1, c.p * 1.25));
    // fin en profil : la tête tendue vers la mer, la gueule ouverte sur l'aboiement
    // la caméra longe sa course côté tribord (jamais sur son trajet), puis le cadre en profil à la rambarde
    const dp = pc(c, [2.0, 0, -34.0]);
    const pos = mel3([6.4, 2.4, -41.0], [4.6, 1.9, -41.3], k);
    const sujet = mel3([dp[0], 0.9, dp[2]], [h[0], 1.2, h[2] + 0.45], k);
    return S(c, viser(pos, sujet, 44, 0.5, mel(0.55, 0.5, k)), { focus: dist(pos, sujet) });
  }),
  P("s5p3", "« Projecteur ! Éclairez l'eau ! » : le capitaine au micro, dans la lueur verte et ambre de la passerelle", 4, 18, (c) =>
    suit(c, [-2.6, 8.4, 23.6], [-2.2, 8.4, 23.2], [POSTE[0], 7.7, POSTE[2]], 44, 0.5, 0.5),
  ),
  P("s5p4", "Le grand projecteur s'allume : son faisceau blanc-bleu balaie les vagues", 4, 23, (c) =>
    // depuis la mer, à côté de la zone balayée : le faisceau vient vers nous, de profil, de la passerelle jusqu'aux vagues
    L(c, [-104, -2.0, -112], [-100, -1.7, -108], MIL(PROJ, [-70, EAU, -50], 0.55), MIL(PROJ, [-70, EAU, -50], 0.6), 46, 0.5),
  ),
  P("s5p5", "Les passagers à la rambarde, silencieux : ils cherchent quelque chose", 4, 28, (c) =>
    L(c, [2.6, 4.2, -52.5], [2.6, 4.0, -51.8], [2.5, 1.2, -38.8], [2.5, 1.2, -38.8], 48, 0.5),
  ),
  // ================================================================ S6 — La vague ; la manche ; la médaille
  P("s6p1", "Une vague frappe la coque bâbord : gerbe d'eau par-dessus la rambarde", 5, 0, (c) =>
    L(c, [-31, 2.2, -52], [-30, 2.0, -51], [-11, 0.8, -37], [-11, 0.8, -37], 46, 0.5),
  ),
  P("s6p2", "Lina glisse sur le pont mouillé vers la rambarde ; le chien se jette sur elle", 5, 5, (c) =>
    // on suit Lina qui glisse vers bâbord ; le chien entre dans le cadre par la droite en bondissant
    pied(c, [-2.0, 3.2, -30.0], [-4.5, 3.0, -30.6], (() => { const l = pa(c, "lina", [-6, 0, -38.4]); return [mel(l[0], -8.4, 0.25), 0, mel(l[2], -38.2, 0.25)] as V3; })(), 46, 0.62, 0.5),
  ),
  P("s6p3", "Il attrape sa manche dans sa gueule et la retient ; elle pose la main sur sa tête : elle le touche", 5, 14, (c) =>
    pied(c, [-4.4, 1.9, -34.0], [-5.2, 1.7, -35.0], [-8.6, 0, -38.6], 44, 0.6, 0.5),
  ),
  P("s6p4", "Le vieux collier rouge ; ses doigts trouvent une médaille dorée", 5, 20, (c) => {
    const m = mc(c, [-8.8, 1.3, -39.4]);
    return L(c, [-6.6, 1.6, -37.0], [-7.3, 1.45, -37.9], m, m, 44, 0.5, { flou: 0.002 });
  }),
  P("s6p5", "GROS PLAN : la médaille, au feutre d'une écriture d'enfant : « SI TU ME TROUVES, RAMÈNE-MOI À LINA »", 5, 29, (c) => {
    const m = mc(c, [-8.8, 1.3, -39.4]);
    const k = lisse(c.p);
    const pos = add(m, [0.22 - 0.04 * k, 0.1, 0.86 - 0.08 * k]);
    return S(c, viser(pos, m, 40, 0.5, 0.34), { focus: dist(pos, m), flou: 0 });
  }),
  P("s6p6", "« C'est mon écriture. » GROS PLAN sur le visage de Lina, choc, les yeux qui s'embuent (STING) ; la matelote commence à raconter", 5, 38, (c) => {
    const h = tt(c, "lina", [-8.8, 1.7, -37.4]);
    return suit(c, [h[0] + 1.5, h[1] + 0.05, h[2] - 2.1], [h[0] + 1.35, h[1] + 0.05, h[2] - 1.85], h, 42, 0.46, 0.5, { sat: 1.26, contraste: 1.18 });
  }),
  // ================================================================ S7 — La matelote raconte ; le flash-back ; le montage
  P("s7p1", "FLASH-BACK, il y a six ans : la petite Lina en ciré jaune, penchée sur la rambarde, tombe à l'eau", 6, 5, (c) =>
    suit(c, [-21.5, 1.6, -44.6], [-21.0, 0.6, -43.9], MIL(tt(c, "petite", [-10.4, 1.7, -36.2]), [-11.4, -1.2, -36.4], 0.3), 46, 0.45, 0.5),
  ),
  P("s7p2", "Pilote, jeune et tout noir, saute par-dessus la rambarde ; dans l'eau noire, il la tient par la capuche", 6, 11, (c) => {
    const g = petiteDansEau(C_(c), c.T);
    return L(c, [-23.5, -1.2, -29.5], [-23.0, -2.4, -30.5], [-12.6, -2.4, -37.0], [g[0], EAU + 0.2, g[2] - 0.6], 46, 0.5);
  }),
  P("s7p3", "Le faisceau du projecteur les trouve sur l'eau ; puis le courant emporte le chien, une bouée orange tombe près de la petite", 6, 21, (c) => {
    // entre la petite et le chien : quand le courant l'emporte, la caméra glisse avec lui
    const g = petiteDansEau(C_(c), c.T);
    const dg = pc(c, g);
    const ecart = Math.hypot(dg[0] - g[0], dg[2] - g[2]);
    const m = MIL(g, [dg[0], EAU, dg[2]], Math.min(0.9, 0.42 + Math.max(0, ecart - 1.2) * 0.08));
    // quand l'écart grandit, la caméra recule pour garder le chien dans le cadre
    const r = 1 + Math.max(0, ecart - 1.2) * 0.12;
    return L(c, [m[0] - 5.2 * r, EAU + 2.8 * r, m[2] + 3.2 * r], [m[0] - 4.8 * r, EAU + 2.4 * r, m[2] + 2.4 * r], [m[0], EAU + 0.4, m[2]], [m[0], EAU + 0.4, m[2]], 46, 0.55);
  }),
  P("s7p4", "À l'aube, sur la petite plage de l'île au phare, le jeune chien couché, trempé, épuisé", 6, 27, (c) =>
    L(c, [PLAGE[0] + 4.4, PLAGE[1] + 1.7, PLAGE[2] - 5.2], [PLAGE[0] + 4.0, PLAGE[1] + 1.55, PLAGE[2] - 4.7], [PLAGE[0] - 0.4, PLAGE[1] + 0.5, PLAGE[2] - 0.3], [PLAGE[0] - 0.4, PLAGE[1] + 0.5, PLAGE[2] - 0.3], 44, 0.56),
  ),
  P("s7p5", "Une autre nuit : le chien noir monte seul la passerelle du ferry, le quai désert", 6, 32, (c) => {
    const k = pc(c, [-25, -2.5, -19]);
    return suit(c, [-35.0, 1.2, -32.0], [-33.5, 1.2, -31.2], [mel(k[0], (PASS_BAS[0] + PASS_HAUT[0]) / 2, 0.5), -1.4, -18.6], 46, 0.56, 0.5);
  }),
  P("s7p6", "Chaque nuit, seul à la rambarde arrière, pendant que le faisceau balaie la mer", 6, 38, (c) =>
    L(c, [7.0, 7.2, -24.8], [6.6, 7.0, -25.4], [-6, 0.5, -50], [-6, 0.5, -50], 48, 0.55),
  ),
  P("s7p7", "« Il te cherche encore. » Lina serre le chien dans ses bras, en larmes", 6, 43, (c) =>
    L(c, [-4.0, 4.0, -44.8], [-4.4, 3.8, -44.3], [-8.4, 1.0, -38.2], [-8.4, 1.0, -38.2], 44, 0.5),
  ),
  // ================================================================ S8 — « Pilote. » ; la queue ; le projecteur s'éteint
  P("s8p1", "« On m'avait dit qu'il vivait dans une ferme. » La matelote se relève ; Lina, le chien contre elle", 7, 0, (c) =>
    L(c, [-3.2, 3.4, -29.0], [-3.4, 3.3, -29.6], [-8.0, 0.6, -38.6], [-7.6, 0.6, -38.4], 46, 0.5),
  ),
  P("s8p2", "« Je murmure : Pilote. » Elle se penche vers lui, de profil ; il lève la tête, oreilles dressées", 7, 8, (c) =>
    suit(c, [-2.0, 1.5, -38.45], [-2.3, 1.5, -38.42], [-8.8, 1.55, -38.45], 44, 0.5, 0.5),
  ),
  P("s8p3", "Il remue la queue, qui tapote le pont", 7, 12, (c) =>
    L(c, [-3.4, 1.5, -40.6], [-3.6, 1.45, -40.5], [-8.8, 1.0, -39.9], [-8.8, 1.0, -39.9], 44, 0.5),
  ),
  P("s8p4", "Il pose la tête contre elle ; il n'aboie pas ; les passagers sourient", 7, 16, (c) =>
    L(c, [-3.0, 4.4, -28.0], [-3.3, 4.2, -29.0], [-7.0, 0.4, -38.2], [-7.0, 0.4, -38.2], 48, 0.5),
  ),
  P("s8p5", "« Éteignez le projecteur. » Le faisceau s'éteint au-dessus de la mer", 7, 26, (c) =>
    L(c, [-30, 14, -6], [-29, 13.6, -8], [-2, 2, -48], [-2, 2, -48], 48, 0.5),
  ),
  P("s8p6", "« Il a fini son service. » Le capitaine sourit dans la passerelle", 7, 29, (c) =>
    suit(c, [3.4, 8.3, 23.4], [3.0, 8.3, 23.0], [POSTE[0], 7.7, POSTE[2]], 44, 0.5, 0.5),
  ),
  // ================================================================ S9 — On repart ensemble, vers l'île au phare
  P("s9p1", "Le ferry repart dans la nuit vers l'île au phare, le projecteur éteint, la lune", 8, 0, (c) =>
    L(c, [-16, 11, -78], [-15, 11.4, -74], [8, 2, 60], [8, 2, 60], 46, 0.55),
  ),
  P("s9p2", "À l'arrière, Lina assise à la place du chien, le bras autour de lui, face au sillage", 8, 4, (c) =>
    suit(c, [1.6, 3.6, -46.0], [1.2, 3.5, -45.6], [L9[0] - 0.7, 1.1, L9[2]], 46, 0.52, 0.5),
  ),
  P("s9p3", "« Et toi… » La caméra s'élève derrière eux : le pont, le salon éclairé, la mer", 8, 11, (c) =>
    L(c, [0.6, 2.4, -31.5], [0.6, 7.0, -27.0], [0, 0.8, -40], [0, 0.4, -46], 46, 0.6),
  ),
  P("s9p4", "Plan large final : le ferry et son sillage dans la nuit, l'île au phare au loin", 8, 17, (c) =>
    L(c, [24, 16, -96], [26, 20, -104], [-2, 0, -10], [-2, 0, -8], 46, 0.5),
  ),
];
function mel(a: number, b: number, k: number): number {
  return a + (b - a) * k;
}
void PHARE;
void MIL;
void D6;
void L6;
