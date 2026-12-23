/** Lieu « bordeaux » — les plans du chapitre 3 (160,0 → 235,4 s). */
import { PL, vise, type PlanLong } from "../../../atelier/longue";
import type { CtxGen } from "../../../../types";
import { recadrer } from "../../../../cadrage";
import type { Donnees } from "../../../atelier/temps";
import { k01, lisse, mel, type V3 } from "../../../fleurs/poses";
import { point } from "../../commun";
import { ASSIS94, FA, FB, LOB, LP, SACRE, balleLob, cles, gensBx } from "./jeu";
import { CADRES } from "./cadres";
import { CABINE } from "./decor";
import { TAB } from "./stade";
import { CHR } from "./lieu";
import { courbe, flou, mel3, secoue } from "./outils";

const L = "bordeaux";
const D = (c: CtxGen) => c.data as Donnees;
const Q = (c: CtxGen) => cles(D(c));
const de = (c: CtxGen, id = "zidane", T = c.T) => gensBx(D(c), T).find((a) => a.id === id)!;
const tete = (c: CtxGen, id = "zidane", T = c.T): V3 => point(de(c, id, T), "tete");
/** Avancée 0..1 du dernier plan, dont la fin est le chapitre suivant. */
const jusqua = (c: CtxGen, fin: number) => Math.min(1, Math.max(0, c.t / Math.max(0.1, fin - (c.T - c.t))));
/** Même cadre, mais visée courte : la lumière d'appoint grandit avec la distance de visée et brûle ce qui est près de l'objectif (un filet, par exemple). */
const court = <C extends { pos: V3; look: V3 }>(cam: C, d: number): C => { const l = Math.hypot(...cam.look.map((v, i) => v - cam.pos[i])) || 1; return { ...cam, look: mel3(cam.pos, cam.look, d / l) }; };
/** Le tableau d'affichage : même axe, trois valeurs de cadre. */
const tableau = (c: CtxGen, x: number, z: number, fov: number, t0: number) => { const cam = secoue(vise([x, TAB.y + 2.3 + 0.2 * c.p, TAB.z + z - 0.7 * c.p], [x * 0.12, TAB.y + 2.35, TAB.z - 0.6], fov, 0.5, 0.45), c.T, [t0], 0.05); return { cam, cine: { focus: z - 0.6, ouverture: 0.0004 } }; };

const ECRITS: PlanLong[] = [
  // ================================================================ 1992 : BORDEAUX
  PL(L, "BDX-01", "Sur les toits de Bordeaux, vers lui", 3, 0, (c) => { const k = lisse(Math.min(1, c.p * 1.04)), h = tete(c); return { cam: vise(courbe([[34, 37, 112], [24, 27, 72], [7.5, 11, 26], [h[0] + 1.6, 1.75, h[2] + 4.4]], k), courbe([[2, 6, 20], [0, 1, 0], [h[0], 1.5, h[2]], [h[0] - 0.1, h[1] - 0.45, h[2]]], k), mel(54, 46, k), 0.5, mel(0.5, 0.45, k)), cine: { focus: mel(90, 4.6, k), ouverture: 0.00014 } }; }),
  PL(L, "BDX-02", "Les gens commencent à comprendre", 3, 5, (c) => { const k = lisse(c.p); return { cam: vise([mel(20.4, 22.2, k), mel(1.9, 2.3, k), mel(-0.1, 0.45, k)], [31.6, mel(1.75, 2.7, lisse(k01(c.p, 0.35, 1))), 0.42], mel(36, 26, lisse(k01(c.p, 0.3, 1))), 0.5, 0.46), cine: { focus: mel(11.2, 9.4, k), ouverture: 0.0003 } }; }),
  PL(L, "BDX-03", "La roulette, vue du ciel", 3, 12, (c) => { const k = lisse(c.p); return { cam: vise([mel(1.9, 0.5, k), mel(7.6, 7.0, k), mel(14.0, 14.6, k)], [-0.05, 0.75, mel(8.7, 9.9, k)], 40, 0.5, 0.48), cine: { focus: 8.4, ouverture: 0.0002 } }; }),
  PL(L, "BDX-04", "Le coup franc, au millimètre", 3, 14, (c) => { const q = Q(c), k = lisse(k01(c.T, q.cf + 0.04, q.cfN + 0.12)); return { cam: secoue(vise(mel3([6.1, 1.0, 14.9 + 0.5 * c.t], [6.7 - 2.5 * k ** 4, 3.7, 33.9 + 0.4 * c.p], k), mel3([3.0, 1.6, 30], [2.9, 2.1, 40.5], k), mel(46, 50, k), 0.5, 0.48), c.T, [q.cfN], 0.08), cine: { focus: mel(5, 7, k), ouverture: 0.0003 } }; }),
  PL(L, "BDX-06", "Les buts", 3, 19, (c) => { const q = Q(c), k = lisse(c.p); return { cam: secoue(court(vise([mel(-2.6, -2.2, k), 1.7, mel(45.2, 44.6, k)], [mel(-0.5, 0.3, k), 1.9, 32], mel(42, 37, k), 0.5, 0.46), 3), c.T, [q.voN], 0.05), cine: { focus: 7, ouverture: 0.00006 } }; }),

  // ================================================================ LE TALON
  PL(L, "TAL-01", "Devant les caméras : personne", 3, 21, (c) => { const k = lisse(c.p); return { cam: vise([mel(2.7, 2.1, k), mel(4.3, 3.5, k), mel(7.6, 7.3, k)], [mel(-0.2, 0.1, k), mel(1.0, 1.2, k), mel(-0.6, -1.4, k)], mel(54, 50, k), 0.5, 0.47), cine: { focus: mel(9.0, 9.4, k), ouverture: 0.0002 } }; }),
  PL(L, "TAL-02", "Ils attendent toujours", 3, 28, (c) => { const k = lisse(c.p); return { cam: vise([mel(0.1, 0.45, k), 2.4, -3.7], [mel(0.22, 0.36, k), 1.8, 2.4], 48, 0.5, 0.47), cine: { focus: 6.2, ouverture: 0.0003 } }; }),
  PL(L, "TAL-03", "Un soir, dans le vestiaire", 3, 31, (c) => { const k = lisse(c.p); return { cam: vise([mel(6.2, 5.0, k), mel(1.55, 1.75, k), mel(6.7, 5.9, k)], [mel(-1.6, -1.0, k), mel(2.0, 1.8, k), -1.5], mel(58, 54, k), 0.5, 0.48), cine: { focus: 7, ouverture: 0.0003 } }; }),
  PL(L, "TAL-04", "Tout le monde se bouscule", 3, 36, (c) => { const a = mel(-0.62, -0.18, c.p); return { cam: secoue(vise([Math.sin(a) * 8.6 + 0.4, mel(4.4, 3.9, c.p), Math.cos(a) * 6.9], [0, 1.35, -1.2], 56, 0.5, 0.48), c.T, [c.T - c.t + 0.6, c.T - c.t + 1.3], 0.05), cine: { focus: 8, ouverture: 0.0002 } }; }),
  PL(L, "TAL-05", "Et lui, en plein milieu, il jongle", 3, 44, (c) => {
    // on traverse la bousculade, puis on se pose à l'intérieur de la ronde, de trois quarts : lui entier, et le ballon qui monte dans son dos
    const { w } = Q(c), h = tete(c), k = lisse(k01(c.T, c.T - c.t, w(48) + 0.1)), a = lisse(k01(c.T, w(48) - 0.1, w(50) + 0.2)), z = k01(c.T, w(50), w(52)), sol = mel3(courbe([[5.6, 2.5, 6.4], [2.2, 2.6, 6.0], [-1.7, 3.0, 4.3]], k), [mel(-2.85, -2.72, z), mel(1.5, 1.42, z), mel(1.65, 1.48, z)], a), pos: V3 = [sol[0], sol[1] + 1.9 * Math.sin(Math.PI * a * a), sol[2]], cam = vise(pos, mel3(mel3([0, 1.7, 0], [0, 1.72, -0.2], k), [-0.08, 1.52, -0.08], a), mel(48, 59, a), 0.5, 0.47);
    return { cam, cine: flou(cam, h, { ouverture: mel(0.0005, 0.0006, a) }) };
  }),
  PL(L, "TAL-06", "Juste avec le talon", 3, 52, (c) => { const k = lisse(c.p), s: V3 = [-0.2, 1.26, -0.6], cam = vise([mel(-2.25, -2.0, k), mel(0.45, 0.55, k), mel(-1.6, -1.35, k)], s, 56, 0.47, 0.47); return { cam, cine: flou(cam, s, { ouverture: 0.001 }) }; }),
  PL(L, "TAL-07", "Rolland Courbis", 3, 56, (c) => { const h = tete(c, "courbis"), k = lisse(c.p), cam = vise([h[0] - mel(3.1, 2.5, k), h[1] - 0.12, h[2] + mel(-0.9, -0.55, k)], [h[0], h[1] - 0.22, h[2]], 40, 0.5, 0.45); return { cam, cine: flou(cam, h) }; }),
  PL(L, "TAL-08", "Passer la nuit", 3, 60, (c) => { const k = lisse(c.p); return { cam: vise([mel(-5.6, -5.1, k), mel(2.3, 2.0, k), mel(0.1, 0.6, k)], [mel(1.9, 2.1, k), 1.45, mel(0.9, 1.0, k)], 44, 0.5, 0.48), cine: { focus: 6.4, ouverture: 0.0002 } }; }),
  PL(L, "TAL-09", "À le regarder", 3, 66, (c) => { const h = tete(c, "courbis"), k = lisse(c.p), cam = vise([h[0] - mel(2.6, 2.2, k), h[1] + 0.1, h[2] - mel(0.55, 0.35, k)], [h[0], h[1] - 0.1, h[2]], 38, 0.42, 0.46); return { cam, cine: flou(cam, h) }; }),

  // ================================================================ 1994
  PL(L, "BLE-01", "Et arrive 1994", 3, 70, (c) => { const k = lisse(k01(c.p, 0.08, 0.98)); return { cam: vise(mel3([-24.0, 1.55, 13.0], [-25.4, 1.45, 8.0], k), mel3([-30.6, 1.3, 14.0], [-28.6, 1.35, 6.2], k), mel(46, 42, k), 0.5, 0.47), cine: { focus: mel(6.6, 3.7, k), ouverture: 0.0004 } }; }),
  PL(L, "BLE-02", "Son tout premier match avec les Bleus", 3, 73, (c) => { const h = tete(c), k = lisse(c.p), cam = vise([h[0] + mel(2.7, 2.2, k), h[1] - 0.08, h[2] + mel(1.15, 0.8, k)], [h[0], h[1] - 0.16, h[2]], 40, 0.5, 0.45); return { cam, cine: flou(cam, h) }; }),
  PL(L, "BLE-03", "À Bordeaux, chez lui", 3, 80, (c) => { const k = lisse(c.p); return { cam: vise([mel(-22.6, -17.0, k), mel(1.7, 5.4, k), mel(4.2, 3.0, k)], [-30, mel(1.6, 2.9, k), mel(5.9, 5.4, k)], mel(43, 50, k), 0.5, 0.48), cine: { focus: mel(5.6, 12, k), ouverture: 0.0002 } }; }),
  PL(L, "BLE-04", "Deux à zéro pour les autres", 3, 88, (c) => tableau(c, 1.3, 9.4, 42, Q(c).deux)),
  PL(L, "BLE-05", "C'est chaud : le sélectionneur longe la touche", 3, 97, (c) => { const h = tete(c, "jacquet"), k = lisse(k01(c.p, 0, 0.9)), cam = vise([mel(-24.2, -24.7, k), mel(1.45, 1.6, k), mel(12.1, 11.8, k)], [(h[0] - 28.68) / 2, 1.45, (h[2] + 6.1) / 2], 42, 0.5, 0.48); return { cam, cine: flou(cam, h, { ouverture: 0.0004 }) }; }),
  PL(L, "BLE-05B", "Aimé Jacquet", 3, 102, (c) => { const h = tete(c, "jacquet"), k = lisse(c.p), cam = vise([mel(-28.0, -28.2, k), 2.1, mel(7.7, 7.4, k)], [h[0], h[1] - 0.2, h[2]], mel(41, 38, k), 0.5, 0.45); return { cam, cine: flou(cam, h, { ouverture: 0.0007 }) }; }),
  PL(L, "BLE-06", "Il fait rentrer le petit nouveau", 3, 104, (c) => { const h = tete(c), k = lisse(c.p), cam = vise([mel(-25.7, -25.9, k), mel(1.5, 1.7, k), mel(8.6, 8.35, k)], [h[0] + 0.45, mel(1.75, 2.1, k), h[2]], 42, 0.5, 0.46); return { cam, cine: flou(cam, h, { ouverture: 0.0006 }) }; }),
  PL(L, "BLE-07", "Le mec entre sur le terrain", 3, 109, (c) => { const h = tete(c); return { cam: vise([h[0] + mel(4.0, 3.2, c.p), 1.25, h[2] + mel(1.6, 1.1, c.p)], [h[0] - 0.4, h[1] - 0.45, h[2]], 46, 0.5, 0.45), cine: { focus: 4.0, ouverture: 0.0004 } }; }),
  PL(L, "BLE-08", "En deux minutes", 3, 116, (c) => { const cam = vise([CHR[0] + mel(0.25, 0.1, c.p), CHR[1] + 0.05, CHR[2] + mel(3.5, 3.0, c.p)], CHR, 42, 0.5, 0.44); return { cam, cine: flou(cam, CHR) }; }),
  PL(L, "BLE-09", "Deux partout. Et devine comment…", 3, 120, (c) => { const { c: m, egal } = Q(c), k = lisse(k01(c.T, m(123) - 0.05, m(123) + 0.75)), y = TAB.y; return { cam: secoue(vise(mel3([-1.3, y + 2.5, TAB.z + 8.8 - 0.5 * c.t], [-0.35, y + 2.45, TAB.z + 4.1], k), mel3([-0.15, y + 2.35, TAB.z - 0.6], [-0.5, y + 2.25, TAB.z + 0.1], k), 42, 0.5, 0.45), c.T, [egal], 0.05), cine: { focus: mel(8.4, 3.9, k), ouverture: 0.0004 } }; }),
  PL(L, "BLE-10", "Un coup de tête", 3, 126, (c) => { const h = tete(c), cam = secoue(vise([h[0] + mel(-1.5, -1.2, c.p), h[1] + 0.15, h[2] + 3.1], [h[0] + 0.15, h[1] - 0.1, h[2] + 0.2], 42, 0.5, 0.46), c.T, [Q(c).tete], 0.07); return { cam, cine: flou(cam, h, { ouverture: 0.0008 }) }; }),
  PL(L, "BLE-11", "Une frappe du pied gauche", 3, 130, (c) => { const cam = secoue(vise([mel(5.4, 5.1, c.p), mel(0.6, 0.7, c.p), mel(25.0, 24.9, c.p)], [3.1, 1.45, 21.9], 48, 0.5, 0.48), c.T, [Q(c).gauche], 0.07); return { cam, cine: { focus: 3.6, ouverture: 0.0005 } }; }),
  PL(L, "BLE-12", "Ses deux points faibles", 3, 136, (c) => { const p = ASSIS94, k = lisse(c.p); return { cam: vise([p[0] + mel(-0.7, -0.45, k), mel(0.95, 0.85, k), p[2] + mel(4.6, 4.1, k)], [p[0] + 0.2, 0.98, p[2] + 0.3], 38, 0.5, 0.46), cine: { focus: 4.0, ouverture: 0.0003 } }; }),
  PL(L, "BLE-13", "Et c'est pas fini", 3, 141, (c) => ({ cam: vise([mel(26, 27.5, c.p), mel(24, 25.5, c.p), mel(33, 35, c.p)], [mel(42.2, 42.8, c.p), 31.8, 58.2], 33, 0.5, 0.47), cine: { focus: 30, ouverture: 0.0001 } })),

  // ================================================================ LE LOB
  PL(L, "LOB-01", "Coupe d'Europe, avec Bordeaux", 3, 145, (c) => { const h = tete(c), k = lisse(c.p); return { cam: vise([h[0] + mel(2.1, 1.2, k), mel(0.6, 1.1, k), h[2] + mel(4.5, 3.9, k)], [h[0] + 0.1, h[1] - 0.6, h[2]], 46, 0.5, 0.46), cine: { focus: 4.4, ouverture: 0.0004 } }; }),
  PL(L, "LOB-02", "Le Betis Séville", 3, 149, (c) => { const x = mel(-1.7, 0.7, lisse(c.p)), m = de(c, "be1").p; return { cam: vise([x + 0.9, 1.75, m[2] - 4.4], [x - 0.2, 2.15, m[2]], 46, 0.5, 0.46), cine: { focus: 4.6, ouverture: 0.0004 } }; }),
  PL(L, "LOB-03", "À quarante mètres du but", 3, 153, (c) => { const { w } = Q(c), h = tete(c), k = lisse(k01(c.T, c.T - c.t + 0.15, w(158) + 0.15)), a = k01(c.T, w(158), w(164)); return { cam: vise(courbe([[h[0] + 0.9, h[1] - 0.05, h[2] + 2.7], [h[0] + 3.6, h[1] + 1.2, h[2] - 0.4], [h[0] + 1.5, h[1] + mel(3.3, 2.7, a), h[2] - mel(7.4, 5.9, a)]], k), courbe([[h[0], h[1] - 0.15, h[2]], [h[0], 1.8, h[2] + 3], [0.6, 0.9, h[2] + 20]], k), mel(42, mel(50, 45, a), k), 0.5, mel(0.45, 0.42, k)), cine: { focus: mel(2.8, 12, k), ouverture: 0.0004 } }; }),
  PL(L, "LOB-04", "Le lob", 3, 164, (c) => {
    const { tir, filet } = Q(c), u = c.T - tir, V = filet - tir, b = balleLob(D(c), c.T).p, s = LP;
    // au ras du sol, derrière lui, entier ; puis on part AVEC le ballon ; puis on le double et on se retourne, dans le but, derrière le gardien
    const sol: V3 = [s[0] + 2.3, 0.45, s[2] - 4.3], solL: V3 = [s[0] - 0.1, 1.5, s[2] + 0.9], d = Math.min(1, Math.max(0, u / V)), v = k01(u, 0.0, 0.62), tour = lisse(k01(u, 1.35, 2.3)), a = Math.PI * (1 - tour) - 0.35 * Math.sin(Math.PI * tour), r = mel(3.1, 4.2, Math.sin(Math.PI * d));
    const suite: V3 = [b[0] - Math.sin(a) * r * 1.0, b[1] + mel(0.95, 0.5, tour), b[2] + Math.cos(a) * r], but: V3 = [LOB.x + 2.1, 1.9, 45.6], butL: V3 = [LOB.x - 0.3, 2.25, 37.5], f = lisse(k01(u, 1.75, 2.42));
    const arc = Math.sin(Math.PI * v), pas = mel3(sol, suite, v), pos = mel3([pas[0] + 1.5 * arc, pas[1] + 0.7 * arc, pas[2]], but, f), av = 5 * (1 - tour), vol: V3 = [b[0], b[1] - 1.1 * v * (1 - tour), b[2] + av], look = mel3(mel3(solL, vol, k01(u, -0.05, 0.4)), butL, k01(u, 1.95, 2.6));
    return { cam: secoue(vise(pos, look, mel(mel(46, 60, v), 50, f), 0.5, 0.46), c.T, [tir, filet], 0.09, 0.2), cine: { focus: mel(mel(4.9, 9, v), 7, f), ouverture: 0.0002 } };
  }),

  // ================================================================ MILAN, MUNICH
  PL(L, "MIL-01", "Le grand Milan", 3, 176, (c) => { const m = de(c, "mi1").p; return { cam: vise([mel(0.5, -0.4, c.p), 0.75, m[2] - mel(5.2, 4.9, c.p)], [0, 1.95, m[2]], 50, 0.5, 0.48), cine: { focus: 5, ouverture: 0.0004 } }; }),
  PL(L, "MIL-02", "Deux-zéro", 3, 181, (c) => tableau(c, 1.0, 8.9, 42, Q(c).milan2)),
  PL(L, "MIL-03", "Au retour : un, deux, trois", 3, 186, (c) => { const q = Q(c), k = lisse(k01(c.T, q.trois[2] + 0.08, q.trois[2] + 0.85)); return { cam: secoue(court(vise([mel(1.7, 1.3, c.p), mel(1.9, 2.2, c.p), mel(45.7, 45.2, c.p)], mel3([0.2, 1.85, 34], [1.6, 1.95, 28], k), mel(54, 36, k), 0.5, 0.47), 6), c.T, q.trois, 0.06), cine: { focus: mel(12, 17, k), ouverture: 0.0002 } }; }),
  PL(L, "MUN-01", "La coupe passe devant lui", 3, 192, (c) => { const z = mel(1.15, -0.9, lisse(c.p)); return { cam: vise([24.7, 2.42, z], [FA[0], 2.2, mel(0.35, -0.25, lisse(c.p))], 42, 0.5, 0.46), cine: { focus: 4.7, ouverture: 0.0004 } }; }),
  PL(L, "MUN-02", "Contre Munich", 3, 197, (c) => { const k = lisse(c.p); return { cam: vise([FB[0] + mel(1.5, 1.15, k), mel(2.5, 2.35, k), FB[2] + mel(3.7, 3.3, k)], [mel(SACRE[0] + 0.1, SACRE[0], k), 2.35, SACRE[2]], 42, 0.5, 0.46), cine: { focus: 9.8, ouverture: 0.0003 } }; }),
  PL(L, "MUN-03", "Tout le monde a vu", 3, 201, (c) => { const h = tete(c), k = lisse(c.p); return { cam: vise([h[0] - mel(2.1, 2.9, k), h[1] - mel(0.45, 0.2, k), h[2] + mel(2.3, 3.5, k)], [h[0] + mel(0.5, 1.15, k), h[1] - 0.12, h[2]], mel(42, 45, k), 0.5, 0.46), cine: { focus: mel(3.1, 4.6, k), ouverture: 0.0004 } }; }),

  // ================================================================ 1996 : TURIN
  PL(L, "TUR-A", "Une voiture s'arrête", 3, 211, (c) => { const k = lisse(c.p); return { cam: vise([mel(3.4, 2.0, k), mel(1.35, 1.8, k), mel(8.3, 7.4, k)], [mel(-1.0, -0.7, k), 1.75, 0], mel(44, 36, k), 0.5, 0.47), cine: { focus: 8.2, ouverture: 0.0002 } }; }),
  PL(L, "TUR-B", "La Juventus de Turin vient le chercher", 3, 214, (c) => { const k = lisse(c.p); return { cam: vise([mel(0.6, 0.15, k), mel(2.5, 2.45, k), mel(6.0, 4.75, k)], [0, mel(1.85, 2.05, k), 0.3], 42, 0.5, 0.45), cine: { focus: mel(5.6, 4.6, k), ouverture: 0.0004 } }; }),
  PL(L, "TUR-C", "Qui a soufflé son nom là-bas ?", 3, 221, (c) => { const k = lisse(c.p), p = CABINE; return { cam: vise(mel3([p[0] + 5.6, 3.6, p[2] + 6.6], [p[0] + 3.1, 2.3, p[2] + 4.1], k), mel3([p[0] - 0.6, 2.3, p[2]], [p[0], 2.35, p[2]], k), mel(46, 40, k), 0.5, 0.47), cine: { focus: mel(8.8, 5.2, k), ouverture: 0.0005 } }; }),
  PL(L, "TUR-D", "Michel Platini", 3, 229, (c) => { const h = tete(c, "platini"), k = lisse(jusqua(c, Q(c).fin)), cam = vise([CABINE[0] + mel(1.1, 0.75, k), 2.5, CABINE[2] + mel(3.3, 2.75, k)], [h[0], h[1] - 0.14, h[2]], 40, 0.5, 0.45); return { cam, cine: flou(cam, h) }; }),
];
/** Plans livrés : caméra recadrée (cadres.ts). */
export const PLANS = recadrer(ECRITS, CADRES) as PlanLong[];
