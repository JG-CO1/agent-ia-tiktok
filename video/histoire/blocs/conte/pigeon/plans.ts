/** « Pigeon » — les 32 plans : un plan toutes les 1,5 à 3,6 s, coupes sur les mots, un gros plan sur trois (fond flou), grandes échelles pour la foule et le géant. */
import type { CtxGen, PlanGen } from "../../types";
import { P, melCam, secousse, viser, type Cam } from "../cam";
import { N } from "../atelier/temps";
import type { EtatA } from "../atelier/Scene";
import { fen, k01, lisse, mel, pt, type V3 } from "../fleurs/poses";
import { suit } from "../physique/mouvement";
import { PT, acteurs } from "./acteurs";
import { BANC6, BOUL, CAISSE, E, ECH_G, ENZO2, ENZO3, ENZO4, ENZO5, ENZO6, H, INES1, INES5, INES7, MAMAN, MARCHE10, MARCHE7, PATRON, VEND, VEND10, VIREUR, t, tLent } from "./histoire";

type O = { flou?: number; texte?: number; fx?: EtatA["fx"]; focus?: number; vig?: number };
/** État complet : `flou` 0 = tout net (foule), 1 = gros plan sur fond doux. */
function vue(cam: Cam, sujet: V3, o: O = {}): EtatA {
  const f = o.flou ?? 0.3, d = o.focus ?? Math.hypot(cam.pos[0] - sujet[0], cam.pos[1] - sujet[1], cam.pos[2] - sujet[2]);
  return { cam, texte: o.texte, fx: o.fx, cine: { focus: d, ouverture: mel(0.0002, 0.0016, f), flou: mel(0.003, 0.0105, f), chaud: 0.05, sat: 1.24, contraste: 1.1, bloom: 0.12, seuil: 2.0, vignette: o.vig ?? 0.13, ao: 1.0 } };
}
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const v = (pos: V3, s: V3, fov: number, sx = 0.5, sy = 0.42, o: O = {}): EtatA => vue(viser(pos, s, fov, sx, sy), s, o);
/** temps depuis le début du plan */
const u = (c: CtxGen, p: Parameters<typeof H.bornes>[1]) => c.T - H.bornes(N(c), p)[0];
const plusV = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** milieu de la tête d'un acteur */
export function teteA(c: { data: unknown; T: number }, id: string): V3 { const a = acteurs(N(c), c.T).find((x) => x.id === id); return a ? pt(a.sq.tete, [0, 0.4, 0]) : [0, 2.4, 0]; }

export const PLANS_PIGEON: PlanGen[] = [
  // 1. TOUT LE MONDE A UN PIGEON SUR LA TÊTE
  P("s1p1", "la foule et tous les pigeons se tournent vers Enzo", 0, 0, (c) => {
    const k = lisse(c.p), q: V3 = [0.02, 2.4, 0];
    return v(m3([0.35, 2.95, 6.3], [0.2, 2.85, 5.6], k), q, 52, 0.55, 0.44, { flou: 0.32, texte: 1 - k01(c.T, 1.28, 1.48) });
  }),
  P("s1p2", "Inès le regarde de haut en bas, Jean-Claude aussi", 0, 11, (c) => v(m3([-0.85, 2.85, -1.95], [-0.65, 2.85, -1.6], lisse(c.p)), [INES1[0], 2.85, INES1[2]], 47, 0.46, 0.32, { flou: 0.75 })),
  // 2. LA VIE AVEC UN PIGEON
  P("s2p1", "le bébé et son poussin, puis toute la rue", 1, 0, (c) => {
    const d = N(c), a = H.bornes(d, "s2p1")[0], z = suit(MAMAN(d), a, 0.98).p[2] + 1.62, zb = suit(MAMAN(d), c.T, 0.98).p[2] + 1.62, k = k01(c.T, a + 0.6, a + 2.5);
    const s = m3([0.1, 2.14, zb], [0.1, 2.35, zb - 1.2], k);
    return v(m3([0.62, 2.35, z + 2.75], [1.0, 3.3, z + 9.8], k), s, mel(40, 50, k), 0.5, mel(0.405, 0.43, k), { flou: mel(0.95, 0.12, k) });
  }),
  P("s2p2", "son pigeon tourne la tête : il change de trottoir", 1, 12, (c) => {
    const m = suit(VIREUR(N(c)), c.T, 1), s: V3 = [m.p[0], 2.85, m.p[2]];
    return v(m3([1.9, 2.55, 4.7], [2.2, 2.6, 4.3], c.p), s, 47, 0.5, 0.42, { flou: 0.4 });
  }),
  P("s2p3", "Enzo touche ses cheveux, courant d'air", 1, 19, (c) => v(m3([0.42, 2.55, 5.1], [0.15, 2.6, 4.5], lisse(c.p)), [ENZO2[0] - 0.08, 2.5, ENZO2[2]], 43, 0.5, 0.42, { flou: 0.85 })),
  // 3. LA BOULANGERIE
  P("s3p1", "« Une baguette ! »", 2, 0, (c) => v(m3([-1.15, 3.05, -3.75], [-1.1, 2.95, -3.4], c.p), [ENZO3[0], 2.45, ENZO3[2]], 46, 0.6, 0.44, { flou: 0.6 })),
  P("s3p2", "messe basse, puis « Il dit non. »", 2, 5, (c) => {
    const e = E(N(c)), k = k01(c.T, e.non - 0.28, e.non - 0.02);
    const A = viser(m3([1.4, 2.85, 2.6], [1.25, 2.85, 2.3], c.p), [0.1, 2.85, BOUL[2]], 44, 0.48, 0.38), B = viser([0.7, 3.3, 1.15], [0, 3.42, BOUL[2] + 0.2], 40, 0.5, 0.46);
    return vue(melCam(A, B, k), m3([0.05, 2.8, BOUL[2]], [0, 3.5, BOUL[2] + 0.2], k), { flou: mel(0.6, 0.95, k) });
  }),
  P("s3p3", "« Ton pigeon, il dit NON ?! »", 2, 12, (c) => v(m3([1.2, 2.6, -0.95], [1.0, 2.55, -0.8], lisse(c.p)), [ENZO3[0] + 0.1, 2.35, ENZO3[2] - 0.4], 48, 0.5, 0.42, { flou: 0.9 })),
  P("s3p4", "les biscottes", 2, 18, (c) => v(m3([4.5, 2.75, 2.0], [4.1, 2.7, 1.8], lisse(c.p)), [-0.15, 2.4, 0.05], 52, 0.5, 0.45, { flou: 0.35 })),
  // 4. L'ENTRETIEN
  P("s4p1", "« Ton CV, il est lourd. »", 3, 0, (c) => v(m3([1.3, 2.75, 4.7], [1.2, 2.65, 4.2], lisse(c.p)), [0, 2.25, PATRON[2]], 44, 0.5, 0.43, { flou: 0.5 })),
  P("s4p2", "« Par contre… ton pigeon ? »", 3, 6, (c) => {
    const e = E(N(c)), k = k01(c.T, e.etAlors - 0.22, e.etAlors + 0.02);
    const A = viser(m3([-1.5, 2.8, 1.75], [-1.3, 2.75, 1.55], c.p), [0.02, 2.55, PATRON[2]], 50, 0.5, 0.37), B = viser([0.5, 3.45, 0.95], [0, 3.5, PATRON[2] + 0.2], 40, 0.5, 0.42);
    return vue(melCam(A, B, k), m3([0, 2.4, PATRON[2]], [0, 3.4, PATRON[2] + 0.2], k), { flou: mel(0.65, 0.95, k) });
  }),
  P("s4p3", "« J'ai pas d'pigeon. » Silence.", 3, 15, (c) => v(m3([0.5, 2.3, -0.95], [0.3, 2.25, -0.6], c.p), [ENZO4[0], 2.15, ENZO4[2]], 45, 0.5, 0.38, { flou: 0.95 })),
  P("s4p4", "le tampon", 3, 18, (c) => {
    const e = E(N(c)), s = secousse(c.T, 0.035 * fen(c.T, e.tampon - 0.01, e.tampon, e.tampon + 0.08, e.tampon + 0.24));
    const k = k01(c.T, e.tampon + 0.3, e.tampon + 0.62), A = viser(plusV(m3([-0.92, 2.95, 2.2], [-0.8, 2.88, 2.0], c.p), s), [0.02, 2.0, -0.12], 56, 0.52, 0.37), B = viser([-0.62, 2.75, 1.15], [0.0, 1.3, -0.15], 50, 0.46, 0.46);
    return vue(melCam(A, B, k), [mel(0.1, 0, k), mel(2.1, 1.2, k), -0.15], { flou: 0.6 });
  }),
  // 5. LE DÎNER
  P("s5p1", "« Tous les trois. »", 4, 0, (c) => v(m3([0.35, 2.6, 7.3], [0, 2.45, 5.9], lisse(c.p)), [0, 1.95, -0.2], 47, 0.5, 0.45, { flou: 0.3 })),
  P("s5p2", "Inès, puis Jean-Claude qui vole une frite", 4, 9, (c) => {
    const e = E(N(c)), k = k01(c.T, e.pan, e.pan + 0.34), z = k01(c.T, e.avale - 0.2, e.avale + 0.5);
    const A = viser([-2.35, 2.55, 0.85], [INES5[0], 2.05, 0], 36, 0.52, 0.42), B = viser(m3([-0.95, 2.75, 1.75], [-0.8, 2.55, 1.15], z), m3([-0.12, 1.75, -0.75], [-0.02, 1.95, -0.9], z), 42, 0.5, 0.45);
    return vue(melCam(A, B, k), m3([INES5[0], 2.05, 0], [0, 1.9, -0.9], k), { flou: 0.85 });
  }),
  P("s5p3", "« C'est QUI, Jean-Claude ? »", 4, 18, (c) => v(m3([1.66, 2.4, -1.36], [1.45, 2.34, -1.27], c.p), [ENZO5[0], 2.1, ENZO5[2]], 37, 0.36, 0.41, { flou: 0.8 })),
  // 6. LE MEC DERRIÈRE LE MARCHÉ
  P("s6p1", "même le pigeon du banc dit non", 5, 0, (c) => v(m3([0.4, 2.15, 1.6], [-0.3, 2.05, 1.8], lisse(c.p)), [BANC6[0] + 0.3, 1.72, 2.5], 38, 0.5, 0.44, { flou: 0.5 })),
  P("s6p2", "la ruelle", 5, 5, (c) => v(m3([-0.45, 2.5, 5.6], [-0.55, 2.35, 4.9], lisse(c.p)), [-0.5, 1.95, -2.5], 46, 0.44, 0.45, { flou: 0.25 })),
  P("s6p3", "le manteau s'ouvre", 5, 13, (c) => v(m3([0.55, 2.6, -3.7], [0.5, 2.45, -3.2], lisse(c.p)), [VEND[0], 1.95, VEND[2]], 46, 0.5, 0.46, { flou: 0.45 })),
  P("s6p4", "« Première classe. » Un bec orange…", 5, 16, (c) => {
    const e = E(N(c)), k = k01(c.T, e.prix - 0.34, e.prix - 0.04);
    const A = viser(m3([0.45, 2.35, -3.35], [0.6, 2.25, -2.95], c.p), [CAISSE[0] - 0.1, 1.9, CAISSE[2] - 0.12], 42, 0.5, 0.365), B = viser([-0.45, 2.5, -1.55], [VEND[0], 2.42, VEND[2]], 42, 0.5, 0.38);
    return vue(melCam(A, B, k), m3([CAISSE[0], 1.75, CAISSE[2] - 0.2], [VEND[0], 2.4, VEND[2]], k), { flou: 0.75 });
  }),
  P("s6p5", "« Trois CENTS ?! … Vas-y, donne. »", 5, 23, (c) => {
    const e = E(N(c)), k = k01(c.T, e.donne - 0.75, e.donne - 0.2);
    return v(m3([-0.75, 2.5, 1.5], [-1.22, 2.6, 2.8], k), m3([ENZO6[0] + 0.05, 2.35, ENZO6[2] + 0.2], [-0.38, 2.2, ENZO6[2] + 0.3], k), mel(44, 48, k), 0.5, 0.4, { flou: mel(0.85, 0.35, k) });
  }),
  // 7. LE ROI DE LA RUE
  P("s7p1", "la marche triomphale au ralenti", 6, 0, (c) => {
    const d = N(c), z = suit(MARCHE7(d), tLent(d, c.T), 1).p[2], k = lisse(c.p);
    return v([mel(0.75, 0.35, k), mel(1.35, 1.75, k), z + mel(5.7, 4.5, k)], [0, 2.7, z], 46, 0.5, 0.46, { flou: 0.35 });
  }),
  P("s7p2", "Inès sourit… COIN !", 6, 10, (c) => {
    const d = N(c), e = E(d), q = PT(d), k = k01(c.T, e.fouet, e.fouet + 0.2), s = secousse(c.T, 0.05 * fen(c.T, e.coin, e.coin + 0.03, e.coin + 0.2, e.coin + 0.45));
    const A = viser([1.42, 2.9, 4.4], [INES7[0], 3.05, INES7[2]], 46, 0.5, 0.33), B = viser(plusV(m3([0.5, 3.75, q[2] + 3.1], [0.35, 3.8, q[2] + 2.55], k01(c.T, e.coin, e.coin + 0.08)), s), [q[0], 4.2, q[2] + 0.25], 43, 0.5, 0.5);
    return vue(melCam(A, B, k), m3([INES7[0], 2.6, INES7[2]], [q[0], 4.2, q[2] + 0.3], k), { flou: 0.9 });
  }),
  P("s7p3", "« Pourquoi il a fait COIN ? »", 6, 13, (c) => { const q = PT(N(c)); return v([q[0] - 0.6 + 0.2 * c.p, 2.6, q[2] + 4.5 - 0.4 * c.p], [q[0], 2.95, q[2]], 44, 0.5, 0.38, { flou: 0.7 }); }),
  // 8. PANIQUE
  P("s8p1", "« Gros… c'est un canard. »", 7, 0, (c) => { const q = PT(N(c)); return v(m3([0.6, 2.75, q[2] - 1.9], [0.3, 2.75, q[2] - 1.6], lisse(c.p)), [INES7[0], 2.85, INES7[2]], 44, 0.5, 0.36, { flou: 0.85 }); }),
  P("s8p2", "« Un QUOI ?! »", 7, 4, (c) => {
    const d = N(c), q = PT(d), a = t(d, 7, 5), k = k01(c.T, a - 0.12, a + 0.08);
    return v([q[0] + 0.12, 2.85, q[2] + mel(6.6, 3.9, k)], [q[0], mel(2.75, 2.95, k), q[2]], 43, 0.5, mel(0.45, 0.34, k), { flou: mel(0.3, 0.75, k) });
  }),
  P("s8p3", "« UN CANARD !! » Envol général", 7, 7, (c) => {
    const d = N(c), e = E(d), q = PT(d), k = k01(c.T, e.panique - 0.05, e.panique + 1.6), s = secousse(c.T, 0.07 * fen(c.T, e.panique, e.panique + 0.05, e.panique + 0.5, e.panique + 1.3));
    return v(plusV(m3([-0.5, 3.6, q[2] + 7.4], [0.5, 5.0, q[2] + 10.6], k), s), [q[0], mel(2.6, 3.3, k), q[2] - 0.5], mel(48, 54, k), 0.5, 0.48, { flou: 0.18 });
  }),
  // 9. SEUL SUR LA PLACE
  P("s9p1", "il compte sur ses doigts", 8, 0, (c) => { const q = PT(N(c)); return v([q[0] - 0.75 + 0.2 * c.p, 2.7, q[2] + 5.7 - 0.5 * lisse(c.p)], [q[0], 2.6, q[2]], 45, 0.38, 0.46, { flou: 0.22 }); }),
  P("s9p2", "« …c'est moi. »", 8, 7, (c) => { const q = PT(N(c)), k = k01(c.T, E(N(c)).moi - 0.62, E(N(c)).moi + 0.06); return v(m3([q[0] + 0.4 - 0.1 * c.p, 2.7, q[2] + 5.3], [q[0] + 0.05, 2.5, q[2] + 2.75 - 0.25 * c.p], k), [q[0], mel(3.05, 2.5, k), q[2]], 43, 0.5, mel(0.34, 0.37, k), { flou: 0.85 }); }),
  // 10. UN ÉTAGE AU-DESSUS
  P("s10p1", "« Il est beau, hein ? » La caméra monte…", 9, 0, (c) => {
    const e = E(N(c)), [, b] = H.bornes(N(c), "s10p1"), k = lisse(k01(c.T, e.grue, b - 0.12));
    const h = 2.93 * ECH_G, s = m3([VEND10[0] - 0.1, 2.35, VEND10[2]], [0, h + 0.4, -4.6], k);
    return v([mel(0.3, 1.9, k), mel(2.0, h + 0.2, Math.pow(k, 0.85)), mel(5.6, 4.6, k) + 3.2 * Math.sin(Math.PI * k)], s, mel(46, 50, k), mel(0.54, 0.5, k), 0.45, { flou: 0.22 });
  }),
  P("s10p2", "« Rou… rou. »", 9, 8, (c) => {
    const d = N(c), z = suit(MARCHE10(d), c.T, ECH_G).p[2], h = 2.93 * ECH_G;
    return v([mel(1.5, 1.0, c.p), h + 1.5, z + mel(6.4, 5.7, c.p)], [-0.08, h + 1.3, z + 0.9], 42, 0.5, 0.42, { flou: 0.6 });
  }),
  P("s11p1", "un canard sur SA tête : regard caméra", 10, 0, (c) => {
    const d = N(c), e = E(d), z = suit(MARCHE10(d), c.T, ECH_G).p[2], h = 2.93 * ECH_G, k = k01(c.T, e.recule, e.recule + 1.9), a = u(c, "s11p1");
    return v(m3([-0.7 + 0.1 * a, h + 1.9, z + 7.2], [3.4, h - 0.2, z + 17.5], k), [mel(0.1, 0, k), mel(h + 1.9, h - 0.6, k), z + mel(0.6, 0.2, k)], mel(42, 50, k), 0.5, mel(0.42, 0.4, k), { flou: mel(0.6, 0.12, k) });
  }),
];
