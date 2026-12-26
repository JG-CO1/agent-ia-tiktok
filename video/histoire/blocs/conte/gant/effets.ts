/** « Règle n°35 » (regle-gant) — LE gant quand il court tout seul, les autres gants, la neige, la vapeur, le manège et les lampions d'autrefois, la radio, la lampe. Tout est fonction de T. PUR. */
import * as THREE from "three";
import { CAISSE_H, G_DEDANS, P_DOIGT, acteurs, unDe } from "./acteurs";
import { DMAIN, E, EG, EP, H, HT, JOINT, J_CHAINE, J_G1, J_G2, J_G3, J_MOUFLE, MAN, MINI, PAN, PAN2, PI, POINTE, RACK, alea, arrache, borne, fen, k01, lieuDe, lisse, lumCuisine, lumFoire, mel, parcouru, t, tempsFoire, trajet, type Donnees, type P2, type Trajet, type V3 } from "./histoire";
import { CAISSE_F, FILS, POTEAU } from "./lieux";
import { B, OUVERT, REPOS, S, Y, bonnet, centre, gant, m3, manege, marcheGant, melM, melMain, panneau, poudre, radio, surPointe, traces, type M4, type Main } from "./objets";
import { bx, cable, eclats, gouttes, liste, poussiere, pq, repere, suspension, vapeur, type ListeO } from "./outils";
import { texEtiquette } from "./toile";
import { tr } from "../fleurs/poses";
import { BONNET_C } from "./couleurs";

type Cam = { pos: V3; look: V3; fov: number };
/** Une miniature se reconnaît à son ouverture en « ,07 ». */
export const miniature = (cam: Cam): boolean => Math.abs((cam.fov % 1) - 0.07) < 1e-6;
/** Position et cap sur un trajet, à la distance `s`. */
export function sur(j: Trajet, s: number): [number, number, number] { let i = 1; while (i < j.cum.length - 1 && j.cum[i] < s) i++; const k = borne((s - j.cum[i - 1]) / Math.max(1e-6, j.cum[i] - j.cum[i - 1])), a = j.pts[i - 1], b = j.pts[i], i2 = Math.min(j.pts.length - 1, i + 1), c = j.pts[i2], u = lisse((k - 0.5) * 2), A = Math.atan2(b[0] - a[0], b[1] - a[1]), C = i2 > i ? Math.atan2(c[0] - b[0], c[1] - b[1]) : A, D = Math.atan2(Math.sin(C - A), Math.cos(C - A)); return [mel(a[0], b[0], k), mel(a[1], b[1], k), A + D * 0.5 * u]; }
/** Repère d'un gant couché : doigts vers `dir` (cap au sol), dos en l'air. */
export function couche(p: V3, dir: number, e = EG): M4 { const y = new THREE.Vector3(-Math.sin(dir), 0, -Math.cos(dir)), z = new THREE.Vector3(0, 1, 0), x = new THREE.Vector3().crossVectors(y, z); return new THREE.Matrix4().makeBasis(x.multiplyScalar(e), y.multiplyScalar(e), z.multiplyScalar(e)).setPosition(p[0], p[1], p[2]); }

// ------------------------------------------------------------------ Les courses du gant (toutes passent par `marcheGant`)
const mj = new WeakMap<Donnees, Record<string, Trajet>>();
const J = (d: Donnees, nom: string, pts: P2[], t0: number, t1: number): Trajet => { let m = mj.get(d); if (!m) mj.set(d, (m = {})); return (m[nom] ??= trajet(pts, t0, 2, { arrivee: t1 })); };
/** Bout des doigts de papi, main posée ; et l'axe de sa main. */
const L_MAIN = 0.55 * EP, AXE: V3 = [Math.sin(DMAIN), 0, Math.cos(DMAIN)], BOUT: V3 = [JOINT[0] + AXE[0] * L_MAIN, JOINT[1], JOINT[2] + AXE[2] * L_MAIN];
const devantBout = (x: number, dy = 0): V3 => { const c = 0.092 * EP; return [BOUT[0] + AXE[0] * x - AXE[2] * c * -1, HT + 0.078 + dy, BOUT[2] + AXE[2] * x + AXE[0] * c * -1]; };
export type Leg = { M: M4; main: Main; trou: number; /** demi-largeur de la manchette (élargie quand il coiffe deux doigts) */ large?: number };
const J_CHERCHE = (d: Donnees): Trajet => J(d, "cherche", [[-0.62, 0.1], [-0.42, 0.42], [-0.02, 0.52], [0.12, 0.34]], E(d).c("cherche") - 0.1, t(d, 11, 9) + 0.05);
const FRISSON = (T: number, g = 0, k = 1): Main => ({ a: [0, 1, 2, 3].map((i) => 0.12 + 0.22 * k * Math.sin(T * (3.1 + i * 0.4) + i * 1.1 + g)), b: [0.2, 0.18, 0.22, 0.3], pouce: [0.2, 0.75 + 0.2 * k * Math.sin(T * 3.7 + g)], ec: 0.09 });
/** Où est LE gant quand il n'est pas dans une main. */
export function leGant(d: Donnees, T: number): Leg | null {
  if (T >= MINI) return null; const e = E(d), seg = H.seg(d, T), pl = seg === "foire" && T < e.bascule ? "trop" : seg /* la cuisine pas encore éteinte : même gant, même main */, c = e.c(pl), cou = (o: Parameters<typeof marcheGant>[3] = {}, j: Trajet, y: (x: number, z: number) => number = () => 0): Leg => { const s = parcouru(j, T), [x, z, a] = sur(j, s); return { ...marcheGant([x, y(x, z), z], a, s, { T, ...o }), trou: 0.3 }; };
  switch (pl) {
    case "dedans": { const g = G_DEDANS(T), w = Math.sin(T * 19), v = Math.sin(T * 19 + 2); return { M: tr(null, g, [0.56, 0.06 * w, 0.07 * v], EG, "YXZ"), main: { a: [0.5 * w, -0.5 * w, 0.45 * v, -0.4 * v], b: [0.3 + 0.3 * w, 0.3 - 0.3 * w, 0.3, 0.4], pouce: [0.1 + 0.2 * v, 0.95], cou: [0.1, 0.05 * w], ec: 0.09 }, trou: 1 }; }
    case "rouge": { const hop = fen(T, t(d, 2, 3) - 0.1, t(d, 2, 3) + 0.15, t(d, 2, 3) + 0.4, t(d, 2, 3) + 0.7); return { M: surPointe(POINTE, PI + 0.35, { r: 0.1 * Math.sin(T * 2.2) - 0.16 * hop, dy: 0.0 }), main: melMain(FRISSON(T), { ...OUVERT, a: [-0.1, -0.1, 0.6 + 0.5 * Math.sin(T * 13), 0.7 + 0.5 * Math.sin(T * 13)] }, hop), trou: 0.4 }; }
    case "grille": return { M: surPointe(POINTE, PI + 0.2, { r: 0.12 * Math.sin(T * 2.4) }), main: FRISSON(T, 1), trou: 0.4 };
    case "doigt": { if (T >= e.tire) return null; const k = k01(T, e.serre, e.serre + 0.13), r = k01(T, e.entre - 0.15, e.entre + 0.1); return { M: surPointe(POINTE, PI + 0.2, { r: 0.1 * Math.sin(T * 2.4) * (1 - r) + 0.1 * k, dy: 0.06 * r * (1 - k) }), main: melMain(melMain(FRISSON(T), OUVERT, r), { a: [1.1, 1.1, 1.1, 1.0], b: [1.1, 1.1, 1.1, 1.1], pouce: [0.9, 0.2], ec: 0 }, k), trou: 0.4 }; }
    case "ecole": { const j = J(d, "ecole", [[-2.5, 2.7], [-0.5, 1.2], [0.36, -1.62]], c - 0.45, e.toc1), n = T - e.toc1, toc = n > 0 ? Math.max(0, Math.sin(n * 20)) * (1 - k01(n, 0.5, 0.75)) : 0; return cou({ agite: 0.8, h: 0.1 * k01(T, e.toc1 - 0.1, e.toc1 + 0.05), rz: 0.28 * toc, flair: 0.25 * toc }, j, (_x, z) => 0.2 * k01(-z, 0.86, 1.02)); }
    case "pont": { const j = J(d, "pont", [[-3.1, -1.4], [2.1, -1.4]], c - 0.7, e.fc("pont") + 0.3), s = parcouru(j, T), x = sur(j, s)[0]; return cou({ agite: 1, saute: 0.62 * Math.exp(-((x / 0.42) ** 2)) }, j, () => 1.23); }
    case "foire0": {
      const j = J(d, "foire0", [[-3.0, 3.9], [-0.5, 1.5], [POTEAU[0] - 0.22, POTEAU[2] + 0.3]], c - 0.5, e.toc3), L = cou({ agite: 0.5, tremble: k01(T, e.tremble - 0.05, e.tremble + 0.2), flair: 0.5 * fen(T, e.toc3 - 0.1, e.toc3 + 0.1, e.tremble + 0.2, e.tremble + 0.5), h: 0.08 * k01(T, e.tremble + 0.4, e.tremble + 0.8) }, j, (x, z) => mel(0.09, CAISSE_F, k01(-Math.hypot(x - POTEAU[0] + 0.22, z - POTEAU[2] - 0.3), -0.8, -0.44))); if (T < j.t1) return L;
      const [x, z, a] = sur(j, j.l), ch = 0.95 * Math.sin((T - e.tremble) * 2.7) * k01(T, e.tremble + 0.35, e.tremble + 0.8), r = marcheGant([x, CAISSE_F, z], a + ch, j.l, { T, agite: 0.8, tremble: 1, flair: 0.35 + 0.3 * Math.sin((T - e.tremble) * 5.4), h: 0.05 }); return { ...r, trou: 0.3 };
    }
    case "table": { const j = J(d, "table", [[1.02, 0.5], [0.5, 0.3], [0.1, 0.48], [-0.3, 0.32]], e.monte - 0.1, e.arrive); return cou({ agite: 0.9, flair: 0.75 * fen(T, e.q("table", 0.42), e.q("table", 0.5), e.q("table", 0.66), e.q("table", 0.76)) }, j, () => HT); }
    case "glisse": case "trop": case "retrouve": {
      const D = 0.3 * EG / 0.82, deb = marcheGant([-0.3, HT, 0.32], -1.9, 1.45, { T, agite: 0.8 }), k = pl === "glisse" ? k01(T, e.essaie - 0.3, e.essaie + 0.05) : 1, x = pl === "glisse" ? D + mel(0.34, mel(0.05, -0.17, k01(T, e.coiffe - 0.22, e.coiffe + 0.08)), k01(T, e.essaie + 0.05, e.coiffe - 0.4)) + 0.05 * Math.sin((T - e.essaie) * 15) * fen(T, e.essaie + 0.2, e.essaie + 0.3, e.coiffe - 0.3, e.coiffe - 0.1) : D - 0.17, a = devantBout(x, 0.0), W = pl === "glisse" ? 1 : 0.35, w = 0.05 * Math.sin(T * 12) * W;
      const M = melM(deb.M, couche(a, DMAIN + w), k); if (k > 0 && k < 1) M.elements[13] += 0.22 * Math.sin(PI * k); return { M, main: melMain(deb.main, { a: [0.05 + 0.16 * W * Math.sin(T * 8), 0.05 + 0.16 * W * Math.sin(T * 8 + 1), 0.05 + 0.14 * W * Math.sin(T * 8 + 2), 0.08], b: [0.1, 0.1, 0.1, 0.15], pouce: [0.05, 0.7 + 0.15 * Math.sin(T * 5)], ec: 0.09 }, k), trou: 0.3, large: mel(0.155, 0.186, k) };
    }
    case "foire": case "seconde": {
      if (T < e.lache) return null; const a: V3 = [0.0, 1.46, 3.42], h = k01(T, e.lache, e.fige + 0.4), u = borne((T - e.tombe) / Math.max(0.2, e.pose - e.tombe)), y = mel(a[1], 0.075, u * u * (1.6 - 0.6 * u)), rot = lisse(borne(u * 1.1)); return { M: tr(null, [mel(0.23, a[0], h) + 0.1 * Math.sin(u * 5) * (1 - u), y - 0.46 * (1 - h), a[2] + 0.12 * u], [mel(0.1, -PI / 2, rot), mel(-0.25, 0.5, u) + 1.4 * Math.sin(PI * u) * 0.5, 0.35 * Math.sin(u * 7) * (1 - u) + 0.12], EG, "YXZ"), main: melMain({ a: [0.5, 0.5, 0.5, 0.5], b: [0.6, 0.6, 0.6, 0.6], pouce: [0.4, 0.5], ec: 0.03 }, { ...REPOS, ec: 0.1 }, h), trou: 0.5 };
    }
    case "personne": case "lache": { const f = 0.05 * Math.sin(T * 1.6) * (1 - k01(T, t(d, 10, 5), t(d, 10, 6))); return { M: couche([-0.62, HT + 0.066, 0.1], 0.9), main: { ...REPOS, a: REPOS.a.map((x) => x + f), ec: 0.07 }, trou: 0.3 }; }
    case "autre": { const k = k01(T, e.va - 0.35, e.va), deb = couche([-0.62, HT + 0.066, 0.1], 0.9), m = marcheGant([-0.62, HT, 0.1], 0.6, 0, { T, agite: 0.5, h: 0.04 }); return { M: melM(deb, m.M, k), main: melMain({ ...REPOS, ec: 0.07 }, m.main, k), trou: 0.3 }; }
    case "cherche": { const j = J_CHERCHE(d), s = parcouru(j, T), [x, z, a] = sur(j, s), v = k01(T, t(d, 11, 9) - 0.1, t(d, 11, 10) + 0.1), m = marcheGant([x, HT, z], mel(a, -2.2, v), s, { T, agite: 0.9, h: 0.03, flair: 0.7 * v * (0.8 + 0.2 * Math.sin(T * 9)) }); return { ...m, trou: 0.3 }; }
    case "lamain": { const k = k01(T, e.avance - 0.1, e.avance + 0.5), m = marcheGant([0.12, HT, 0.34], -2.2, J_CHERCHE(d).l, { T, agite: 0.7, flair: 0.4 }), M = melM(m.M, couche([0.2, HT + 0.066, 0.3], -2.0), k), f = 0.07 * Math.sin(T * 2.1); return { M, main: melMain(m.main, { ...REPOS, a: REPOS.a.map((x, i) => x + f * (i % 2 ? 1 : -1)), ec: 0.09 }, k), trou: 0.3 }; }
    default: return null;
  }
}
/** Boîtes de cadrage : ce que la caméra doit garder entier quand le gant est le sujet. */
export function sujets(d: Donnees, T: number): Array<{ id: string; boites: Array<{ c: V3; h: V3 }> }> { const g = leGant(d, T); if (!g) return []; const p = centre(g.M); return [{ id: "gant", boites: [{ c: [p[0], p[1] + 0.1, p[2]], h: [0.2, 0.2, 0.2] }, { c: [p[0], p[1] - 0.1, p[2]], h: [0.2, 0.2, 0.2] }] }]; }
/** Neige : comme celle de l'atelier, mais rien ne vient se coller à l'objectif. */
function neige(L: ListeO, T: number, z: { c: V3; s: V3 }, n: number, v: number, cam: V3): void { const b = (x: number) => x - Math.floor(x); for (let i = 0; i < n; i++) { const u = b(alea(i * 3) + (T * v * (0.7 + 0.6 * alea(i))) / z.s[1]), p: V3 = [z.c[0] + (alea(i * 5) - 0.5) * z.s[0] + 0.35 * Math.sin(T * 0.8 + i), z.c[1] + z.s[1] / 2 - u * z.s[1], z.c[2] + (alea(i * 7) - 0.5) * z.s[2]], k = k01(Math.hypot(p[0] - cam[0], p[1] - cam[1], p[2] - cam[2]), 2.6, 4.2), e = (0.035 + 0.04 * alea(i * 9)) * k; if (k > 0.05) S(L, p, [e, e, e], "#FFFFFF", "lum", null, [i, i, 0], 0.95); } }

// ------------------------------------------------------------------ Les décors qui bougent (solides)
export function mobile(_d: Donnees, _T: number, _ou: string): ListeO { return VIDE; }
const VIDE = liste();

// ------------------------------------------------------------------ Les autres gants
const SOLO = -6.0, PAIRES: Array<[number, number]> = [[-8.4, 3], [-7.2, 2], [-5.2, 5], [-4.0, 7]], RANG: Array<[number, number]> = [[-1.2, 2], [0.4, 4], [3.2, 3], [4.8, 6], [6.4, 7], [8.4, 5], [9.6, 1], [12.4, 9], [13.6, 2], [-2.8, 8]];
function perdus(L: ListeO, d: Donnees, T: number, pl: string): void {
  const e = E(d); for (const [x, c] of PAIRES) for (const s of [-1, 1]) gant(L, surPointe([x + s * 0.2, HP0, 0], 0, { r: -s * (0.12 + 0.07 * Math.sin(T * 3 + x)), e: 0.8 }), { ...FRISSON(T, x + s, 0.7), pouce: [0.1, 0.9] }, { c, s: s > 0 ? -1 : 1 }); for (const [x, c] of RANG) { if (pl === "doigt" && x > 3 && x < 7) continue; gant(L, surPointe([x, HP0, 0], 0.2 * Math.sin(x), { r: 0.1 * Math.sin(T * 2.6 + x), e: 0.8 }), FRISSON(T, x), { c, moufle: c === 9 || c === 6, s: c % 2 ? 1 : -1 }); }
  // le petit bleu, tout seul : il s'étire, il appelle, puis il retombe
  const a = pl === "interdit" ? fen(T, t(d, 1, 9) - 0.1, t(d, 1, 10), t(d, 1, 12), t(d, 1, 13) + 0.1) : 0, b = pl === "interdit" ? k01(T, t(d, 1, 12) + 0.1, t(d, 1, 13) + 0.25) : 0; gant(L, surPointe([SOLO, HP0, 0], 0.15, { r: 0.34 * Math.sin(T * 9) * a + 0.32 * b, e: 0.86 }), melMain(melMain(FRISSON(T, 3, 0.5), OUVERT, a), { a: [1.15, 1.2, 1.2, 1.1], b: [0.9, 1.0, 1.0, 0.9], pouce: [0.8, 0.3], ec: 0 }, b), { c: 1 }); void e;
}
const HP0 = POINTE[1];
/** La guirlande de la foire : elle s'allume d'un seul mouvement. */
function lampions(L: ListeO, k: number, T: number): void { const C = ["#FFD070", "#FF8A5A", "#FFE9B0", "#7FD0E8", "#FF9AB0"]; FILS.forEach(([a, b], q) => cable(L, a, b, 0.7 + 0.03 * Math.sin(T * 1.3 + q), 0.035, "#2A3048", 9).forEach((p, i) => { if (i > 0 && i < 9) S(L, [p[0], p[1] - 0.2, p[2]], [0.33, 0.37, 0.33], C[(i + q * 2) % 5], "lum", null, undefined, 1.05 * k + 0.02); })); for (const [x, z] of [[-5.6, -4.6], [6.4, -4.8], [-7.4, 1.6], [7.8, 1.4]]) for (let i = 0; i < 5; i++) S(L, [x + (i - 2) * 0.55 * (Math.abs(x) > 7 ? 0.3 : 0.75), 2.6, z + (Math.abs(x) > 7 ? (i - 2) * 0.5 : 0.9 - Math.sign(x) * (i - 2) * -0.35)], [0.17, 0.2, 0.17], "#FFD98A", "lum", null, undefined, 1.05 * k + 0.02); }

export function effets(d: Donnees, T: number, cam: Cam, ou: string): ListeO {
  const L = liste(), pl = T >= MINI ? "mini" : H.seg(d, T), e = E(d), c = T >= MINI ? 0 : e.c(pl as never), min = miniature(cam), dehors = !["cuisine", "piscine", "photo"].includes(ou), Q = pl === "foire" || pl === "seconde" ? tempsFoire(d, T) : T;
  const vis: V3 = [mel(cam.pos[0], cam.look[0], 0.55), 0, mel(cam.pos[2], cam.look[2], 0.55)]; if (dehors) { const g = pl === "ville" ? 26 : pl === "guide" || pl === "chaine" ? 15 : 11; neige(L, Q, { c: [Math.round(vis[0] / 4) * 4, g * 0.34, Math.round(vis[2] / 4) * 4], s: [g, g * 0.72, g] }, pl === "ville" ? 220 : 170, pl === "ville" ? 2.0 : 1.05, cam.pos); }
  const G = leGant(d, T); if (G) gant(L, G.M, G.main, { trou: G.trou, large: G.large });
  if (ou === "parc" && pl !== "mini") { perdus(L, d, T, pl); panneau(L, PAN, 0, 4.0, 0); }
  if (min && ou === "parc") { panneauFond(L); }
  if (ou === "cuisine") {
    const k = lumCuisine(d, T), bal = 0.02 * Math.sin(T * 1.3); suspension(L, [-0.1, 3.85, -0.35], 11, "#D8683A", k, bal); radio(L, repere([2.3, 1.56, -4.0], -0.15), T >= MINI ? 0 : pl === "cuisine" ? 1 - k01(T, e.radio, e.radio + 0.15) : 0);
    for (let i = 0; i < 40; i++) { const u = (alea(i * 3) + T * 0.16 * (0.7 + 0.6 * alea(i))) % 1, x = -2.75 + 2.0 * alea(i * 5) + 0.05 * Math.sin(T + i), y = 4.55 - u * 2.4; if (Math.abs(x + 1.75) > 0.98) continue; B(L, [x, y, -4.555], [0.045, 0.045, 0.01], "#FFFFFF", "lum", null, undefined, 0.9 * k + 0.02); }
    vapeur(L, [3.45, 2.1, -0.6], T, cam.pos, { n: 5, h: 1.1, r: 0.34, force: 0.28 * k }); poussiere(L, T, { c: [0.1, 2.9, -2.6], s: [5.0, 2.6, 1.5] }, 26, "#FFE8C0", 0.8 * k);
    if (pl === "glisse" || pl === "trop" || (pl === "foire" && T < e.bascule)) { /* la peluche de laine qui vole */ for (let i = 0; i < 5; i++) { const u = ((T - e.coiffe) * 0.5 + i * 0.2) % 1; if (T > e.coiffe) S(L, [-0.6 + 0.25 * Math.sin(i * 2 + u * 3), HT + 0.2 + 0.4 * u, 0.0 + 0.2 * Math.cos(i * 2)], [0.022, 0.022, 0.022], "#F06A74", "sans"); } }
  }
  switch (pl) {
    case "saut": { const ou2 = (q: number): V3 => [-3.3 + 1.1 * q + arrache(q, e.arrache, 6.4) + 0.35, 0, 1.5]; poudre(L, T, e.arrache, e.fc("saut"), ou2, -1.4, 34, 1.25);
      if (T > e.bonnet) { const a = unDe(d, "ines", e.bonnet)!, p0 = centre(tr(a.sq.tete as M4, [0, 0.79, -0.02])), u = T - e.bonnet; bonnet(L, tr(null, [p0[0] + 3.1 * u, p0[1] + 2.9 * u - 3.4 * u * u, p0[2] + 0.5 * u], [-2.6 * u, 1.3 + 3 * u, 1.9 * u], 0.78), BONNET_C[0], BONNET_C[1]); } break; }
    case "tire": { const a = unDe(d, "ines", T)!; poudre(L, T, c - 0.6, e.fc("tire"), (q) => { const x = unDe(d, "ines", q)!; return x ? [x.p[0], 0, x.p[2]] : a.p; }, a.ry + PI, 22, 1.2); const kb = e.q("tire", 0.42); if (T < kb) { const h = centre(tr(a.sq.tete as M4, [0, 0.79, -0.02])), u = kb - T; bonnet(L, tr(null, [h[0] - Math.sin(a.ry) * 1.6 * u, h[1] + 2.4 * u, h[2] - Math.cos(a.ry) * 1.6 * u], [2.2 * u, a.ry, 1.6 * u], 0.78), BONNET_C[0], BONNET_C[1]); } break; }
    case "panneau": { const a = unDe(d, "ines", T)!; poudre(L, T, c - 0.4, e.fc("panneau"), () => [a.p[0] - 0.1, 0, a.p[2] + 0.35], -1.2, 10, 0.6); break; }
    case "guide": { for (const [j, i] of [[J_G1(d), 0], [J_G2(d), 1], [J_G3(d), 2]] as Array<[Trajet, number]>) poudre(L, T + i, c - 0.6 + i, e.fc("guide") + i, (q) => { const [x, z] = sur(j, parcouru(j, q - i)); return [x, 0, z]; }, [-1.5, 1.5, PI][i], 13, 0.9); break; }
    case "doigt": if (T > e.tire) poudre(L, T, e.tire, e.fc("doigt"), (q) => [P_DOIGT[0] + arrache(q, e.tire, 4.9) + 0.3, 0, P_DOIGT[2] + 0.5], -1.4, 26, 1.1); break;
    case "poche": {
      const j = J_MOUFLE(d), s = parcouru(j, T), [x, z, a] = sur(j, s), m = marcheGant([x, 0, z], a, s, { T, agite: 0.8, e: 0.9, flair: 0.6 * fen(T, e.q("poche", 0.3), e.q("poche", 0.36), e.q("poche", 0.46), e.q("poche", 0.52)) }), k = k01(T, e.plonge - 0.18, e.plonge + 0.12), ry = -0.12, w: V3 = [0.62 - 0.29 * Math.cos(ry) + 0.315 * Math.sin(ry), 1.13, 0.45 + 0.29 * Math.sin(ry) * 1 + 0.315 * Math.cos(ry)], P = tr(null, w, [0, ry, 0.05 * Math.sin(T * 6) * k], 0.86, "YXZ"), M = melM(m.M, P, k); if (k > 0 && k < 1) M.elements[13] += 0.75 * Math.sin(PI * k); gant(L, M, melMain(m.main, { a: [0, 0, 0, 0], b: [0, 0, 0, 0], pouce: [0.1, 0.35 + 0.25 * Math.sin(T * 8)], cou: [0, 0.12 * Math.sin(T * 7)], ec: 0 }, k), { c: 1 });
      traces(L, (q) => sur(j, q), 0, Math.min(s, j.l), 0.9); poudre(L, T, c - 0.6, e.fc("poche"), (q) => { const y = unDe(d, "ines", q); return y ? [y.p[0], 0, y.p[2]] : [0, 0, -2.4]; }, -1.5, 12, 0.9); break;
    }
    case "manteau": {
      const [x, , z] = RACK, bal = 0.05 * Math.sin(T * 3) + 0.12 * Math.sin((T - e.enfile) * 12) * Math.exp(-Math.max(0, T - e.enfile) * 4) * (T > e.enfile ? 1 : 0), K = tr(null, [x, 2.6, z + 0.12], [0, 0.35, bal]); B(L, [0, -0.62, 0], [0.86, 1.3, 0.36], "#8A56C0", "laine", K); B(L, [0, -0.02, 0.02], [0.6, 0.16, 0.42], "#F6E4FF", "laine", K); for (let i = 0; i < 4; i++) S(L, [0, -0.25 - i * 0.27, 0.2], [0.09, 0.09, 0.05], "#F2C84A", "lisse", K); B(L, [0, -1.24, 0], [0.92, 0.1, 0.4], "#7446A6", "laine", K);
      const bras = (s: number, l: number): M4 => tr(K, [s * 0.5, -0.12, 0.02], [-0.25 * l, 0, s * mel(0.16, 0.75, l)]), sal = k01(T, e.enfile + 0.12, e.enfile + 0.35) * (0.6 + 0.4 * Math.sin(T * 14)), Bg = bras(1, sal), Bd = bras(-1, 0.1 + 0.25 * sal); for (const M of [Bg, Bd]) { B(L, [0, -0.44, 0], [0.3, 0.92, 0.32], "#8A56C0", "laine", M); B(L, [0, -0.88, 0], [0.33, 0.09, 0.35], "#F6E4FF", "laine", M); }
      const prise = (M: M4): M4 => tr(M, [0, -1.12, 0], [0, 0, 0], 0.9), j = J(d, "manteau", [[x + 2.3, z + 0.9], [x + 0.95, z + 0.42]], c - 0.3, e.enfile - 0.24), s = parcouru(j, T), [gx, gz, a] = sur(j, s), m = marcheGant([gx, 0, gz], a, s, { T, agite: 0.9, e: 0.9 }), k = k01(T, e.enfile - 0.22, e.enfile + 0.06), M = melM(m.M, prise(Bg), k); if (k > 0 && k < 1) M.elements[13] += 0.5 * Math.sin(PI * k); gant(L, M, melMain(m.main, { ...REPOS, a: [0.3 * Math.sin(T * 13), 0.3 * Math.sin(T * 13 + 1), 0.1, 0.1] }, k), { c: 4 }); gant(L, prise(Bd), FRISSON(T, 2), { c: 4, s: -1 }); break;
    }
    case "ville": { const a = unDe(d, "ines", T)!; for (let i = 0; i < 16; i++) { const [x, z] = [a.p[0] - 0.9 - i * 0.42, a.p[2]]; S(L, [x, 0.03, z + (i % 2 ? 0.16 : -0.16)], [0.34, 0.03, 0.2], "#8FA6CC", "sans"); } for (const [x, y, z, g] of [[-7.5, 5.6, -5, 1], [9.6, 5.8, -4.6, 2], [-1.6, 5.2, -15.4, 3], [-12, 5.4, 6.4, 4], [6.6, 5, 6.6, 5]]) vapeur(L, [x, y, z], T + g, cam.pos, { n: 5, h: 2.6, r: 1.1, force: 0.4, vite: 0.22 }); break; }
    case "ecole": case "foire0": { const nom = pl, j = pl === "ecole" ? J(d, nom, [[-2.5, 2.7], [-0.5, 1.2], [0.36, -1.62]], c - 0.45, e.toc1) : J(d, nom, [[-3.0, 3.9], [-0.5, 1.5], [POTEAU[0] - 0.22, POTEAU[2] + 0.3]], c - 0.5, e.toc3), s = parcouru(j, T); traces(L, (q) => sur(j, q), 0, Math.min(s, pl === "ecole" ? j.l - 0.8 : j.l - 0.2)); if (pl === "ecole" && T > e.toc1) for (let i = 0; i < 9; i++) { const u = T - e.toc1 - i * 0.02; if (u > 0) B(L, [0.36 + (i - 4) * 0.09, 0.95 - 4 * u * u - 0.03 * i + 0.4 * u, -1.86 + 0.5 * u], [0.05, 0.05, 0.05], "#FFFFFF", "neige"); } break; }
    case "repart": { const a = unDe(d, "ines", T)!; poudre(L, T, e.repart, e.fc("repart"), (q) => { const x = unDe(d, "ines", q)!; return [x.p[0], 0, x.p[2]]; }, a.ry + PI, 24, 1.2); break; }
    case "portail": { const a = unDe(d, "ines", T)!; poudre(L, T, c - 0.6, e.freine + 0.3, (q) => { const x = unDe(d, "ines", q)!; return [x.p[0] + 0.25, 0, x.p[2]]; }, 1.2, 24, 1.1); vapeur(L, [3.05, 8.6, -8.9], T, cam.pos, { n: 6, h: 2.6, r: 1.0, force: 0.42, vite: 0.25 }); void a; break; }
    case "piscine": { bx(L, [0, -0.36, 7.1], [20, 0.05, 13.9], "#5CCBE8", "verre", undefined, null, undefined, false); for (let i = 0; i < 46; i++) { const x = -5 + 10 * alea(i * 3), z = 0.5 + 6 * alea(i * 7), w = 0.4 + 0.6 * alea(i); B(L, [x + 0.12 * Math.sin(T * 1.6 + i), -0.325, z + 0.06 * Math.sin(T * 2 + i)], [w, 0.012, 0.045], "#E8FBFF", "lum", null, [0, 0.5 * Math.sin(T * 0.8 + i), 0], 0.8 + 0.2 * Math.sin(T * 3 + i)); } for (let i = 0; i < 26; i++) { const a = (i / 26) * 2 * PI, r = 0.62 + 0.25 * ((T * 0.9) % 1); B(L, [-0.82 + Math.sin(a) * r, -0.32, 1.7 + Math.cos(a) * r], [0.17, 0.014, 0.04], "#FFFFFF", "lum", null, [0, a, 0], 0.9 * (1 - ((T * 0.9) % 1))); } gouttes(L, T, e.baton + 0.1, [-0.6, -0.2, 1.5], { n: 16, v: 2.2, sol: -0.34, c: "#C8F0FF" }); break; }
    case "foire": case "seconde": if (ou === "foire") {
      const k = lumFoire(d, T); manege(L, MAN, Q * 0.9, false, k); lampions(L, k, Q); vapeur(L, [-5.2, 1.7, -4.2], Q, cam.pos, { n: 5, h: 1.6, r: 0.6, force: 0.35 * k });
      for (let i = 0; i < 5; i++) { const x = -5.9 + 0.35 * Math.sin(i * 2), y = 4.4 + 0.5 * alea(i * 3) + 0.08 * Math.sin(Q * 2 + i); S(L, [x, y, 1.0 + 0.5 * Math.cos(i * 2)], [0.55, 0.66, 0.55], ["#E8384A", "#3F9AE0", "#F2C02E", "#4EB060", "#E070B0"][i], "lisse"); }
      if (T > e.pose - 0.04) for (let i = 0; i < 18; i++) { const u = T - e.pose + 0.04, a = i * 0.7, v = 0.5 + 0.7 * alea(i), y = 0.04 + (0.7 + 0.8 * alea(i * 3)) * u - 3 * u * u; if (y > 0) S(L, [0.0 + Math.sin(a) * v * u, y, 3.55 + Math.cos(a) * v * u], [0.06, 0.06, 0.06], "#FFFFFF", "neige"); }
    } break;
    case "heures": case "moinon": { lampionsStand(L, T); vapeur(L, [1.3, 3.4, -1.6], T, cam.pos, { n: 5, h: 1.4, r: 0.55, force: 0.35 }); if (pl === "heures") for (let i = 0; i < 14; i++) { const u = (T * 0.8 + alea(i)) % 1; S(L, [0.42 + 0.4 * (alea(i * 3) - 0.5), 1.35 - 0.9 * u, 0.5 + 0.2 * alea(i * 5)], [0.035, 0.035, 0.035], "#FFFFFF", "neige"); } if (pl === "moinon") gant(L, couche([-1.35, 0.075, 1.9], 2.2), { ...REPOS, ec: 0.08 }, { c: 0 }); break; }
    case "chaine": { const j = J_CHAINE(d), s = parcouru(j, T), z = sur(j, s)[1]; for (let i = 0; i < 6; i++) { const m = marcheGant([-1.62 - 0.12 * (i % 2), 0, z + 1.5 - i * 0.62], 0.04 * Math.sin(T * 3 + i), s + i * 0.3, { T: T + i, agite: 0.7, e: 0.95 }); gant(L, m.M, m.main, { c: [0, 1, 4, 3, 2, 7][i] }); } break; }
    case "abonne": { moufleBouton(L, T, e.salut); const p = unDe(d, "ines", T)!.p, K = tr(null, [p[0], 0, p[2] + 0.02], [0, 0.1, 0]); for (let i = 0; i < 4; i++) B(L, [0, 0.12 + i * (CAISSE_H / 4), 0], [1.0, CAISSE_H / 4 - 0.03, 0.86], i % 2 ? "#B87A44" : "#C88A50", "bois", K); for (const x of [-0.44, 0.44]) B(L, [x, CAISSE_H / 2, 0.02], [0.1, CAISSE_H - 0.02, 0.88], "#8E5A30", "bois", K); break; }
    case "demain": panneau(L, PAN2, 0, 4.72, k01(T, e.tournePan, e.tournePan + 0.42)); break;
    default: break;
  }
  if (T >= MINI && T < 201.5) for (const [x, c2] of [[-1.6, 1], [1.6, 3], [2.4, 4], [-2.6, 2]] as Array<[number, number]>) gant(L, surPointe([x - (((x % 0.4) + 0.4) % 0.4), HP0, 0], 0), FRISSON(1, x), { c: c2 });
  void acteurs; void Y; void eclats; void m3; void lieuDe; return L;
}
function panneauFond(_L: ListeO): void { /* fond simple : rien devant ni derrière la tête */ }
function lampionsStand(L: ListeO, T: number): void { const C = ["#FFD070", "#FF8A5A", "#FFE9B0", "#7FD0E8", "#FF9AB0"]; for (const [q, [a, b]] of ([[[-3.0, 5.2, -0.4], [3.1, 5.2, -0.4]], [[-3.0, 5.2, -0.4], [-6, 5.8, -6]], [[3.1, 5.2, -0.4], [6, 5.8, -6]]] as Array<[V3, V3]>).entries()) cable(L, a, b, 0.55 + 0.03 * Math.sin(T * 1.4 + q), 0.035, "#2A3048", 8).forEach((p, i) => { if (i > 0 && i < 8) S(L, [p[0], p[1] - 0.2, p[2]], [0.31, 0.35, 0.31], C[(i + q) % 5], "lum", null, undefined, 1.05); }); }
/** L'étiquette cousue sur une grande moufle qui fait signe : c'est le bouton. */
function moufleBouton(L: ListeO, T: number, t0: number): void {
  const k = k01(T, t0 - 0.3, t0 + 0.2), w = 0.26 * Math.sin((T - t0) * 8.5) * k, x = MOUFLE[0], y = MOUFLE[1] - 0.8, z = MOUFLE[2]; B(L, [x, y / 2, z], [0.24, y, 0.24], "#7A4A2C", "bois"); S(L, [x, y, z], [0.5, 0.26, 0.5], "#FFFFFF", "neige"); const M = tr(tr(null, [x, y, z], [0, -0.05, w]), [0, mel(0.35, 0.8, k), 0], [0, 0, PI], 2.2); gant(L, M, { a: [0, 0.12 + 0.25 * Math.sin(T * 8.5), 0, 0], b: [0, 0.15, 0, 0], pouce: [0, 0.7 + 0.2 * Math.sin(T * 8.5)], cou: [0, -w * 0.4], ec: 0 }, { c: 6, moufle: true, motif: false }); pq(L, [0, 0.0, 0.088], [0.36, 0.168], texEtiquette(), { M, r: [0, 0, PI], rug: 0.8, alpha: true });
}
/** Centre de la grande moufle qui fait signe, au-dessus et derrière eux. */
export const MOUFLE: V3 = [0.42, 4.5, 0.9];
