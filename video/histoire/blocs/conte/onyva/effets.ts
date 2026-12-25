/** Humour-on-y-va — ce qui vit autour : vapeur, thermomètre, horloge, les quarante enfants, le mot BON, le manteau qui tombe, le ballon-bonnet, la lumière sous la porte, la vitre de trois millimètres. PUR. */
import { PI, alea, borne, fen, k01, lisse, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import { bx, cy, eclats, gouttes, liste, poussiere, pq, sp, tube, vapeur, type Fam, type ListeO } from "./outils";
import { ANC8, DEC3, acteurs, boutManiv, bonnet, doudoune, etapes3, trouve, MANIV } from "./acteurs";
import { COULOIRS, E, ES, L_PORTE, RAL, RV, SAL1, THERMO, VM, cuisson, planDe, t, vp, type Donnees, type Lieu, type NomC, type Plan } from "./histoire";
import { BUT_Z, CEINTURE, ETAL, HORL, TOIT, battant, cartable, chaussures, etapes } from "./lieux";
import { BONNET, BONNETS, CREME, ECHARPE, JAUNE, JAUNE_O, MANTEAUX, PEAUX } from "./styles";
import { texBon, texHalo, texHaloChaud, texHier, texSigne } from "./toile";

const N = false as const;
type Cam = { pos: V3; look: V3; fov: number };
const h = (T: number, w: number, g = 0) => Math.sin(T * w + g);
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const B0 = (L: ListeO, p: V3, s: V3, c: string, k: Fam, M: M4 | null = null, r?: V3, lum?: number) => bx(L, p, s, c, k, r, M, lum, N);
const face = (p: V3, cam: Cam, s: V3 | number = 1, pen = 0): M4 => tr(null, p, [0, Math.atan2(cam.pos[0] - p[0], cam.pos[2] - p[2]), pen], s);
/** Combien la lumière dorée passe sous la porte (0..1). */
export function lueur(d: Donnees, T: number): number { const e = E(d), p = planDe(d, T); return p === "s8p2" || p === "s8p3" || p === "s8p4" ? k01(T, e.lumiere, e.lumiere + 0.4) * (1 - k01(T, e.eteint, e.eteint + 0.32)) : p === "s13p1" ? k01(T, e.seule, e.seule + 0.6) : p === "s14p1" ? 1 : 0; }
/** Ouverture de la porte : seulement à la fin, toute seule. */
export const ouverte = (d: Donnees, T: number): number => { const e = E(d), p = planDe(d, T); return p === "s13p1" ? 1.15 * k01(T, e.seule, e.seule + 1.0) : p === "s14p1" ? 1.15 : 0; };

// ------------------------------------------------------------------ Objets solides
export function mobile(d: Donnees, T: number, ou: Lieu): ListeO {
  const L = liste(), p = planDe(d, T), C = COULOIRS[ou as NomC];
  if (C) battant(L, ou === "marche" ? { ...C, dx: 0.9 } : C, ouverte(d, T));
  const tab = (x: number, z: number, y: number, c: string) => { bx(L, [x, y - 0.05, z], [0.8, 0.1, 0.66], c, "bois", undefined, null, undefined, "tabouret"); for (const a of [-0.3, 0.3]) for (const b of [-0.23, 0.23]) B0(L, [x + a, (y - 0.1) / 2, z + b], [0.1, y - 0.1, 0.1], c, "bois"); };
  if (p === "s2p2") tab(0.42, 1.0, 0.62, "#F2A62A"); if (p.startsWith("s8")) tab(ANC8[0], ANC8[2], 0.42, "#E8443A"); if (p === "s3p2") etapes(L, [1.0, 0, 0.72], -0.14); void etapes3;
  if (p === "s6p2" || p === "s6p4") for (const x of [ETAL[0] - 0.1, ETAL[0] + 0.95]) tab(x, ETAL[2] - 0.85, x < -0.5 ? 0.55 : 0.5, "#8A5AC8");
  return L;
}

// ------------------------------------------------------------------ Les quarante
type Pl = { p: V3; ry: number; i: number; debout?: boolean; sol?: boolean };
/** Ceux qui attendent par terre, au milieu de l'avenue, face à la porte. */
const CENTRE: Pl[] = Array.from({ length: 18 }, (_, i) => ({ p: [(i % 2 ? 1 : -1) * 0.66 + 0.2 * (alea(i * 7) - 0.5), 0, 2.4 + i * 0.95] as V3, ry: PI + 0.3 * (alea(i * 3) - 0.5), i: 60 + i, sol: true }));
/** Places des deux côtés du couloir : deux par banquette, un debout devant sa porte. `sens` 1 = tournés vers nous (+z), −1 = vers la porte. */
function rangs(C: { x0: number; x1: number }, za: number, zb: number, sens: 1 | -1, max = 40): Pl[] { const r: Pl[] = []; let i = 0; for (let z = za; z > zb; z -= 4.4) for (const [x, dz, s, de] of [[C.x0 + 0.5, -0.65, 1, 0], [C.x1 - 0.5, -0.65, -1, 0], [C.x0 + 0.5, -1.55, 1, 0], [C.x1 - 0.5, -1.55, -1, 0], [C.x0 + 1.12, -3.75, 1, 1], [C.x1 - 1.12, -2.35, -1, 1]] as const) { r.push({ p: [x, 0, z + dz], ry: s * (sens > 0 ? 0.75 : PI - 0.75) + 0.24 * (alea(i * 3) - 0.5), i, debout: !!de }); i++; } if (sens < 0) r.reverse(); return r.slice(0, max); }
/** Un enfant en manteau, version légère. `k` 0 = assis sur la banquette, 1 = debout. */
function foule(L: ListeO, T: number, cam: Cam, P: Pl[], K: (q: Pl, n: number) => number, o: { tete?: (q: Pl) => number; joie?: (q: Pl) => number } = {}): void {
  P.forEach((q, n) => {
    const dz = Math.hypot(q.p[0] - cam.pos[0], q.p[2] - cam.pos[2]); if (dz < 1.7) return; const i = q.i, k = q.debout ? 1 : borne(K(q, n)), g = i * 1.7, ec = 0.62 + 0.16 * alea(i * 5), v = q.debout ? 1 - borne(K(q, n)) : 0, rb = 0.02 * h(T, 1.6, g), hip = mel((q.sol ? 0.08 : 0.47) / ec + 0.2, 0.93, k) - 0.05 * v, M = tr(null, [q.p[0] + Math.sin(q.ry) * 0.3 * (q.debout ? 0 : k), 0, q.p[2] + Math.cos(q.ry) * 0.3 * (q.debout ? 0 : k)], [0, q.ry, 0], ec), c = MANTEAUX[(i * 3 + (i >> 2)) % 10], b1 = BONNETS[(i * 5 + 1) % 8], b2 = BONNETS[(i * 3 + 4) % 8], e1 = BONNETS[(i * 7 + 3) % 8], pe = PEAUX[i % 6];
    const B = tr(M, [0, hip, 0], [mel(0.1, -0.02, k) + 0.12 * v + rb, 0, 0.03 * h(T, 0.9, g)]); B0(L, [0, 0.42, 0], [1.08, 1.06, 0.72], c, "tissu", B); if (dz < 26) { B0(L, [0, 0.42, 0.365], [0.07, 1.0, 0.03], CREME, "tissu", B); B0(L, [0, 0.62, 0], [1.1, 0.05, 0.74], "#00000022".slice(0, 7) === "#000000" ? c : c, "tissu", B); }
    const H = tr(B, [0, 1.02, 0], [mel(0.3, -0.12, k) + 0.3 * v + rb, (o.tete?.(q) ?? 0) + 0.18 * h(T, 0.7, g), 0.05 * h(T, 1.1, g)]); B0(L, [0, 0.4, 0], [0.8, 0.8, 0.78], pe, "peau", H); B0(L, [0, 0.93, -0.02], [0.92, 0.42, 0.92], b1, "laine", H); B0(L, [0, 0.76, -0.02], [0.98, 0.17, 0.98], b2, "laine", H); sp(L, [0, 1.3, -0.02], [0.48, 0.48, 0.48], b2, "laine", undefined, H); B0(L, [0, 0.02, 0.02], [1.02, 0.28, 0.98], e1, "laine", H);
    if (dz > 26) return;
    const jo = o.joie?.(q) ?? 0; for (const s of [-1, 1]) { B0(L, [s * 0.17, 0.43, 0.395], [0.11, jo > 0.4 ? 0.16 : 0.07, 0.02], "#1E1418", "mat", H); B0(L, [s * 0.27, 0.27, 0.395], [0.15, 0.08, 0.02], "#E8705A", "mat", H); const a = mel(-1.35, 0, k), J = tr(M, [s * 0.23, hip, 0.02], [a, 0, 0]); B0(L, [0, -0.24, 0], [0.36, 0.5, 0.38], "#3A4468", "tissu", J); const G = tr(J, [0, -0.475, 0], [-a, 0, 0]), lj = Math.max(0.12, hip - (k > 0.5 ? 0.475 : 0.1) - 0.08); B0(L, [0, -Math.min(0.42, lj) / 2, 0], [0.34, Math.min(0.42, lj), 0.36], "#3A4468", "tissu", G); B0(L, [0, -Math.min(0.42, lj) - 0.02, 0.08], [0.38, 0.14, 0.56], ["#E8443A", "#2E6AB8", "#F2B83A"][i % 3], "cuir", G); const A = tr(B, [s * 0.63, 0.82, 0], [mel(-0.75, -0.15 - 0.9 * jo, k), 0, s * 0.14]); B0(L, [0, -0.36, 0], [0.38, 0.84, 0.4], c, "tissu", A); B0(L, [0, -0.84, 0], [0.28, 0.18, 0.3], e1, "laine", A); }
    B0(L, [0, 0.2, 0.395], jo > 0.4 ? [0.16, 0.16, 0.02] : [0.2, 0.05, 0.02], "#7A1E2A", "mat", H); if (i % 3 === 0) B0(L, [0.3, 0.42, 0.42], [0.24, 0.6, 0.07], e1, "laine", B);
  });
}

// ------------------------------------------------------------------ Chaleur
/** Vapeur et gouttes autour d'une tête (`k` = cuisson). */
function chaud(L: ListeO, T: number, cam: Cam, tete: M4, k: number, ech: number, n = 5): void { if (k < 0.2) return; const q = pt(tete, [0, 1.25, -0.05]), c = pt(tete, [0, 0.05, -0.4]); vapeur(L, q, T, cam.pos, { n, h: (0.8 + 0.7 * k) * ech * 1.25, r: 0.62 * ech, force: 0.16 + 0.34 * k, vite: 0.5 }); for (const s of [-1, 1]) vapeur(L, [c[0] + s * 0.62 * ech, c[1] + 0.05, c[2]], T + s, cam.pos, { n: 3, h: 0.9 * k, r: 0.36 * ech, force: 0.3 * k, vite: 0.6 }); if (k > 0.55) for (let i = 0; i < 5; i++) { const u = (T * 1.1 + i / 5) % 1, a = pt(tete, [i % 2 ? 0.4 : -0.4, 0.55 - 0.1 * (i % 3), 0.36]); sp(L, [a[0] + (i % 2 ? 0.1 : -0.1) * u, a[1] - 1.5 * u * u, a[2] + 0.05], [0.06, 0.095, 0.06], "#A8E0FA", "lisse"); } }
/** Le thermomètre : le tube a éclaté, le liquide jaillit encore. */
function thermometre(L: ListeO, T: number, t0: number, cam: Cam, vivant: boolean): void {
  const [x, y, z] = THERMO, X = x - 0.27, zt = z + 0.12; cy(L, [X, y - 0.14, zt], [0.13, 0.96, 0.13], "#FF7A1E", "lisse", undefined, null, undefined, N); sp(L, [X, y - 0.66, zt], [0.3, 0.3, 0.3], "#FF7A1E", "lisse"); for (let i = 0; i < 5; i++) { const a = i * 1.26; B0(L, [X + 0.075 * Math.sin(a), y + 0.42, zt + 0.075 * Math.cos(a)], [0.05, 0.14 + 0.12 * alea(i), 0.03], "#E8F6FF", "lisse", null, [0, a, 0.2 * Math.sin(a)]); }
  if (vivant) { eclats(L, T, t0, [X, y + 0.5, zt], { n: 36, v: 3.4, dir: [1.05, 0.85, 0.25], c: ["#E8F8FF", "#FFFFFF", "#BFE6F6"], k: "lisse", e: 0.2, g: 5 }); gouttes(L, T, t0, [X, y + 0.5, zt], { n: 46, v: 4.6, dir: [0.1, 0.95, 0.35], c: "#FF8A2A", e: 0.15, duree: 0.55, g: 9 }); const k = 1 - k01(T, 0.3, 0.55); if (k > 0) { pq(L, [X, y + 0.55, zt + 0.12], [1.5 * (1 + T), 1.5 * (1 + T)], texHaloChaud(), { alpha: true, additif: true, opac: Math.round(k * 12) / 20, brut: 0.9 }); } }
  vapeur(L, [X, y + 0.5, zt + 0.05], T, cam.pos, { n: 5, h: 1.3, r: 0.55, force: 0.42, vite: 0.7 });
}
/** Les aiguilles : `H` = heure (décimale). */
function aiguilles(L: ListeO, H: number): void { const [x, y, z] = HORL; for (const [a, l, e, zz] of [[(H / 12) * 2 * PI, 0.24, 0.07, 0.075], [H * 2 * PI, 0.35, 0.05, 0.09]] as const) { const M = tr(null, [x, y, z + zz], [0, 0, -a]); B0(L, [0, l / 2, 0], [e, l, 0.02], "#1C2A50", "lisse", M); } cy(L, [x, y, z + 0.1], [0.09, 0.03, 0.09], "#D8372E", "lisse", [PI / 2, 0, 0], null, undefined, N); }
/** Elle fond : coulures jaunes sur le mur et flaque à ses pieds. */
function fonte(L: ListeO, T: number, k: number): void { const [x, , z] = SAL1; for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.17, l = (0.3 + 0.75 * alea(i * 3)) * k + 0.06, y0 = 1.95 - 0.12 * Math.abs(i - 4); B0(L, [x + a, y0 - l / 2 + 0.1, 0.03], [0.1 + 0.05 * alea(i), l, 0.05], i % 2 ? JAUNE : JAUNE_O, "lisse"); sp(L, [x + a, y0 - l + 0.1, 0.05], [0.17, 0.2, 0.09], i % 2 ? JAUNE : JAUNE_O, "lisse"); } const r = mel(0.5, 1.25, k); sp(L, [x, 0.02, z + 0.42], [1.9 * r, 0.07, 1.25 * r], JAUNE, "lisse"); sp(L, [x + 0.78 * r, 0.02, z + 0.75], [0.62 * r, 0.06, 0.5 * r], JAUNE, "lisse"); sp(L, [x - 0.7 * r, 0.02, z + 0.85], [0.5 * r, 0.06, 0.42 * r], JAUNE_O, "lisse"); void T; }

// ------------------------------------------------------------------ Vêtements qui tombent
/** La doudoune vide : `k` 0 = encore à hauteur du corps, 1 = en tas par terre. */
function manteauVide(L: ListeO, p: V3, ry: number, k: number): void { const y = p[1] + mel(0.78, 0.1, k), T0 = tr(null, [p[0], y, p[2]], [0.1 * k, ry, 0.06 * k], [ES * mel(1, 1.12, k), ES * mel(1, 0.46, k), ES * mel(1, 1.12, k)]), a = mel(0.25, 1.15, k), G = tr(T0, [0.68, 0.9, 0], [0, 0, a]), D = tr(T0, [-0.68, 0.9, 0], [0, 0, -a]); doudoune(L, { torse: T0, bassin: tr(T0, [0, 0, 0]), brasG: G, coudeG: tr(G, [0, -0.4, 0], [-0.3, 0, 0]), brasD: D, coudeD: tr(D, [0, -0.4, 0], [-0.3, 0, 0]) }, 1); }
/** Le tas : tout ce qu'elle portait, plus haut qu'elle. */
function tas(L: ListeO, p: V3, k: number): void { manteauVide(L, p, 0.3, 1); const C = ["#3A86E0", "#E8443A", "#F2EAD8", "#8A5AC8", "#2EA86A", "#F2862A", "#E0508E", "#2FB3A6", "#F2C22A", "#5A6AD0", "#C8D0DC"]; const n = Math.floor(11 * k + 0.001); for (let i = 0; i < n; i++) { const y = 0.52 + i * 0.185, r = 1.2 - 0.05 * i; sp(L, [p[0] + 0.14 * h(i, 2.3), y, p[2] + 0.1 * h(i, 1.7)], [r, 0.27, r * 0.8], C[i], "laine", [0.06 * h(i, 3), i, 0.08 * h(i, 5)]); if (i % 3 === 1) B0(L, [p[0] + 0.55 * r, y - 0.16, p[2] + 0.12], [0.2, 0.42, 0.14], C[i], "laine", null, [0, 0, 0.2]); } if (k >= 1) bonnet(L, tr(null, [p[0] + 0.05, 1.98, p[2]], [0, 0.3, 0.14], 0.8), BONNET, CREME); }

// ------------------------------------------------------------------ Par plan
/** Rais dorés sous et autour de la porte du seuil. */
function lumierePorte(L: ListeO, k: number, cam: Cam, T: number, a: number): void {
  if (k < 0.02) return; const C = COULOIRS.seuil, x = C.dx + L_PORTE / 2, z = C.zp, q = (v: number) => Math.round(v * k * 20) / 20;
  B0(L, [x, 0.035, z + 0.13], [L_PORTE - 0.1, 0.07, 0.05], "#FFE49A", "lum", null, undefined, 2.2 * k); pq(L, [x, 0.07, z + 1.15], [3.4, 3.4], texHaloChaud(), { r: [-PI / 2, 0, 0], alpha: true, additif: true, opac: q(0.85), brut: 0.9 }); pq(L, [x, 0.5, z + 0.36], [3.0, 1.8], texHaloChaud(), { alpha: true, additif: true, opac: q(0.6), brut: 0.9 });
  const g: V3 = [C.dx + 0.36, 1.52, z + 0.5]; pq(L, g, [1.7, 1.7], texHaloChaud(), { M: null, alpha: true, additif: true, opac: q(0.55), brut: 0.9 }); if (a > 0.05) { pq(L, [x, 1.9, z + 0.45], [5.4, 6.4], texHaloChaud(), { alpha: true, additif: true, opac: q(0.7), brut: 0.9 }); }
  poussiere(L, T, { c: [x - 0.2, 1.6, z + 1.8], s: [3.2, 3.2, 3.0] }, Math.round(46 * k), "#FFE49A", 1.4); void cam;
}
function voitureVie(L: ListeO, d: Donnees, T: number, p: Plan, cam: Cam): void {
  const e = E(d), M = VM, baisse = p === "s9p5" ? k01(T, e.baisse + 0.05, e.baisse + 0.5) : p === "s9p6" || p === "s10p1" ? 1 : 0, dy = 0.075 * baisse, yh = TOIT - 0.12, hv = yh - CEINTURE - 0.02;
  // la vitre du passager, et la manivelle
  B0(L, [-1.6, CEINTURE + 0.02 + hv / 2 - dy, 0.18], [0.035, hv, 1.2], "#BFE4F2", "verre", M); B0(L, [-1.6, yh - dy, 0.18], [0.05, 0.03, 1.2], "#E8FBFF", "lum", M, undefined, 0.9); for (const s of [0.12, 0.34]) B0(L, [-1.625, CEINTURE + 0.6 - dy, s], [0.012, 0.8, 0.05], "#FFFFFF", "verre", M, [0.35, 0, 0]);
  const a = p === "s9p5" ? 0.9 * baisse + 0.12 * h(T, 21) * fen(T, e.baisse - 0.15, e.baisse, e.baisse + 0.9, e.baisse + 1.2) : baisse * 0.9, m = vp(MANIV), b = vp(boutManiv(a)); cy(L, m, [0.17, 0.08, 0.17], "#E8ECF2", "metal", [0, RV, PI / 2], null, undefined, N); tube(L, m, b, 0.09, "#E8ECF2", "metal"); sp(L, b, [0.19, 0.19, 0.19], "#E8443A", "lisse");
  // le moteur : pots d'échappement et phares
  if (T > e.moteur) for (const s of [0]) { const q = vp([-1.9 + s, 0.4, -2.7]); vapeur(L, q, T, cam.pos, { n: 6, h: 1.3, r: 0.8, force: 0.4, vite: 0.7 }); } if (T > e.moteur) { const k = k01(T, e.moteur, e.moteur + 0.3); for (const s of [-1, 1]) pq(L, vp([s * 1.18, 0.84, 3.32]), [1.5, 1.5], texHaloChaud(), { alpha: true, additif: true, opac: Math.round(9 * k) / 20, brut: 0.9, r: [0, RV, 0] }); }
  if (p === "s9p3") for (const t0 of [e.tape + 0.4, e.tape + 0.96]) { const u = (T - t0) / 0.3, q = vp([-1.9, 2.0, 0.44]); if (u > 0 && u < 1) for (let i = 0; i < 6; i++) { const an = i * 1.05; B0(L, [q[0] + 0.05 + (0.24 + 0.3 * u) * Math.cos(an), q[1] + (0.24 + 0.3 * u) * Math.sin(an), q[2] + 0.2], [0.22 * (1 - u), 0.05, 0.03], "#FFF6D0", "lum", null, [0, 0, an], 1.2); } }
  if (p === "s9p5" && baisse > 0.3 || p === "s9p6") { const k = p === "s9p6" ? 1 : k01(baisse, 0.3, 0.9), q = vp([-1.72, 3.42, 0.42]), H = tr(null, q, [0, 0.12, -0.04], 0.6 + 0.4 * k); if (k > 0.05) { B0(L, [0, 0, -0.04], [1.36, 0.6, 0.06], "#FFFFFF", "bois", H); pq(L, [0, 0, 0], [1.28, 0.52], texSigne(["3 MM"], "#E8283A", "#FFFFFF", 0.405), { M: H, brut: 0.9 }); const c = vp([-1.62, yh + 0.02, 0.3]); tube(L, [q[0] + 0.05, q[1] - 0.3, q[2]], [c[0], c[1] + 0.1, c[2] + 0.05], 0.06, "#E8283A", "lisse"); } }
  if (p === "s9p2" || p === "s9p3") { const a2 = trouve(d, T, "tonton"); if (a2 && T < e.tape - 0.3) for (let i = 0; i < 6; i++) { const u = (T * 1.6 + i / 6) % 1, q: V3 = [a2.p[0] + 0.3 * h(i, 5), 0.08 + 0.3 * u, a2.p[2] - 0.3 - 0.9 * u]; pq(L, [0, 0, 0], [0.5 * (0.4 + u), 0.4 * (0.4 + u)], texHalo(), { M: face(q, cam), alpha: true, opac: Math.round(7 * (1 - u)) / 20, brut: 0.7 }); } }
  if (p === "s10p1") { const a0 = e.c("s10p1"), k = k01(T, a0 + 0.12, a0 + 0.42), s = 1 + 0.12 * fen(T, e.hier - 0.02, e.hier + 0.1, e.hier + 0.18, e.hier + 0.42), q = vp([0.98, mel(2.8, 4.5, k), -0.35]); if (k > 0.03) { const H = tr(null, q, [0, 0.05, 0.05], s * mel(0.4, 1, k)); B0(L, [0, 0, -0.05], [1.62, 1.78, 0.08], "#B8242A", "bois", H); pq(L, [0, 0, 0], [1.54, 1.69], texHier(), { M: H, brut: 0.7 }); tube(L, [q[0], 2.9, q[2] - 0.12], [q[0], q[1] - 0.8, q[2] - 0.1], 0.08, "#8E5A2E", "bois"); } }
}

export function effets(d: Donnees, T: number, cam: Cam, ou: Lieu): ListeO {
  const L = liste(), p = planDe(d, T), e = E(d), S = RAL(d, T), s = trouve(d, T, "salome"), k = cuisson(d, T);
  if (s && s.style.tenue === "pull") chaud(L, T, cam, s.sq.tete as M4, k, ES, p === "m1" ? 8 : 5); else if (s && p === "s7p1") { const u = T - e.tombe; if (u < 1.4) vapeur(L, [s.p[0], 1.0, s.p[2] - 0.55], T, cam.pos, { n: 9, h: 2.6, r: 1.5, force: 0.42 * (1 - u / 1.4), vite: 0.8 }); }
  if (ou === "entree") {
    thermometre(L, T, e.eclate, cam, T < 3); aiguilles(L, p === "s1p1" || p === "s1p2" ? 8 + T / 60 : p === "s1p3" ? 8 + 3 * k01(T, e.c("s1p3") + 0.05, e.c("s1p3") + 1.05) : 11 + (T / 60) % 1);
    if (p.startsWith("s1p")) fonte(L, T, p === "s1p1" ? 0.25 + 0.75 * k01(T, 0, 1.0) : 1); if (p === "s1p1" || p === "s1p3") { const c = p === "s1p3" ? 0.5 : 1; for (let i = 0; i < 6; i++) { const u = (T * 1.4 * c + i / 6) % 1; sp(L, [SAL1[0] + 0.75 * h(i, 9), mel(1.1, 0.05, u * u), SAL1[2] + 0.42 + 0.1 * h(i, 5)], [0.1, 0.16, 0.1], i % 2 ? JAUNE : JAUNE_O, "lisse"); } }
    if (p === "s2p2") { // l'écharpe s'ouvre : la vapeur sort d'un coup ; le petit voisin grille son chamallow
      const u = (T - e.echarpe) / 0.9; if (u > 0 && u < 1 && s) for (let i = 0; i < 9; i++) { const a = i * 0.7 - 2.4, q = pt(s.sq.tete as M4, [Math.sin(a) * (0.5 + 1.0 * u), 0.05 + 0.5 * u * Math.cos(a * 0.6), 0.55 + 0.5 * u]), z = 0.4 + 0.9 * u; pq(L, [0, 0, 0], [z, z], texHalo(), { M: face(q, cam), alpha: true, opac: Math.round(10 * (1 - u)) / 20, brut: 0.8 }); }
      const a = trouve(d, T, "e0"); if (a && s) { const m = pt(a.sq.coudeD, [0, -0.52, 0.05]), b = pt(s.sq.tete as M4, [0.05, 2.0, 0.1]), w: V3 = [m[0] + (m[0] - b[0]) * 0.18, m[1] + (m[1] - b[1]) * 0.18, m[2] + (m[2] - b[2]) * 0.18], g = k01(T, e.echarpe, e.fc("s2p2")); tube(L, w, b, 0.045, "#8E5A2E", "bois"); const c = ["#FFFDF6", "#FFF0D0", "#F2D09A", "#D89A5A"][Math.min(3, Math.floor(g * 4))], z = 0.26 + 0.1 * g; cy(L, b, [z, z * 1.05, z], c, "tissu", [0, 0, 1.2], null, undefined, N); vapeur(L, [b[0], b[1] + 0.1, b[2]], T, cam.pos, { n: 3, h: 0.7, r: 0.3, force: 0.3, vite: 0.7 }); } }
    if (p === "s12p1" || p === "s12p3") { for (const id of p === "s12p3" ? ["papa", "tonton"] : []) { const a = trouve(d, T, id); if (a) chaud(L, T, cam, a.sq.tete as M4, 0.75, 1, 5); } balle(L, d, T); }
  }
  if (p === "s3p3" || p === "s3p4" || p === "s3p5") { const n = p === "s3p3" ? 0 : p === "s3p4" ? 1 : 2, t0 = [e.bon1, e.bon2, e.bon3][n], u = T - t0, D: V3 = n === 2 ? DEC3 : [0, 0, 0], g = u < 0.14 ? mel(0.45, 1.16, lisse((u + 0.034) / 0.17)) : mel(1.16, 1, k01(u, 0.14, 0.3)), o = 1 - k01(T, t0 + 0.95, t0 + 1.2), q: V3 = [D[0] - 0.44, 4.05 + 0.05 * h(T, 3), D[2] + 0.35]; if (o > 0.03) pq(L, [0, 0, 0], [2.7, 1.48], texBon(), { M: face(q, cam, g * mel(0.7, 1, o), -0.06 + 0.02 * h(T, 4)), alpha: true, brut: 0.95, opac: Math.round(o * 10) / 10 }); if (u < 0.35) for (let i = 0; i < 8; i++) { const a = i * 0.785, r = 0.35 + 1.5 * u; for (const c of [-1, 1]) B0(L, [D[0] + c * 0.42 + r * 0.5 * Math.cos(a), 0.95 + r * 0.5 * Math.sin(a), D[2] + 0.75], [0.16 * (1 - u / 0.35), 0.04, 0.03], "#FFF6D0", "lum", null, [0, 0, a], 1.2); } if (n === 2) B0(L, [0, 0, -9], [0.01, 0.01, 0.01], CREME, "mat"); }
  if (ou === "long") foule(L, T, cam, rangs(COULOIRS.long, 8, -52, 1, 80), () => 0, { tete: (q) => -0.3 * Math.sign(q.p[0]) * 0 });
  if (ou === "ancien" || ou === "ecole" || ou === "marche") { const C = COULOIRS[ou as NomC]; foule(L, T, cam, rangs({ x0: 0.55, x1: C.x1 }, -4, -24, 1, 24), () => 0); chaussures(L, [2.3, 0, 1.0], -0.4, 1, 3); if (ou === "ancien") vapeur(L, [2.0, 3.0, 2.4], T, cam.pos, { n: 0 }); }
  if (ou === "ecole") poussiere(L, T, { c: [-0.9, 1.9, -0.4], s: [3, 1.6, 1.4] }, 20, "#FFFFFF", 0.7);
  if (ou === "foot") { foule(L, T, cam, rangs(COULOIRS.foot, -5.2, -25, 1, 28), (q) => 0.9 * k01(T, e.but + 0.03 * (q.i % 5), e.but + 0.3 + 0.03 * (q.i % 5)), { joie: () => k01(T, e.but, e.but + 0.2) });
    // le ballon : un bonnet roulé en boule
    const K: V3 = [-0.8, 0.22, -0.95], G: V3 = [-0.02, 1.15, BUT_Z + 1.02], u = borne((T - e.tir) / (e.but - e.tir)), v = Math.max(0, T - e.but), q: V3 = T < e.tir ? K : T < e.but ? [mel(K[0], G[0], u), mel(K[1], G[1], u) + 0.7 * Math.sin(PI * u), mel(K[2], G[2], u)] : [G[0] + 3.8 * v, G[1] + 0.9 * v - 5.5 * v * v, G[2] + 3.4 * v]; if (q[1] > 0.1) { const M = tr(null, q, [T * 9 * (T > e.tir ? 1 : 0), 0, 0.4]); sp(L, [0, 0, 0], [0.46, 0.44, 0.46], "#E8443A", "laine", undefined, M); sp(L, [0, 0.24, 0], [0.22, 0.22, 0.22], "#FFFFFF", "laine", undefined, M); B0(L, [0, 0, 0], [0.48, 0.09, 0.48], "#FFFFFF", "laine", M); } }
  if (ou === "marche") { for (const [x, z] of [[-2.35, 2.2]] as const) cartable(L, [x, 0, z], 0.4, "#E0508E"); }
  if (ou === "ville") {
    foule(L, T, cam, rangs(COULOIRS.ville, -1.0, -29, 1, 40), () => 0, { tete: (q) => (p === "s7p2" ? 0.2 : 0) * Math.sign(q.p[0]) }); const P: V3 = p === "s7p3" ? [-0.3, 0, 1.25] : p === "s7p2" ? [-1.45, 0, 1.35] : [0, 0, 1.1];
    if (p === "s7p1" && T >= e.tombe) manteauVide(L, P, 0, ((T - e.tombe) / (e.sol - e.tombe)) ** 2 < 1 ? ((T - e.tombe) / (e.sol - e.tombe)) ** 2 : 1); if (p === "s7p2") manteauVide(L, P, 0.2, 1); if (p === "s7p3" && T < e.remet + 0.31) manteauVide(L, m3(P, [-0.3, 0, 1.0], k01(T, e.remet, e.remet + 0.3)), 0.05, 1 - k01(T, e.remet - 0.02, e.remet + 0.34));
  }
  if (ou === "seuil") {
    const fin = p.startsWith("s1"), av = p === "s8p2" || p === "s8p4", R = fin ? rangs(COULOIRS.seuil, 30, -3, -1, 40).filter((q) => q.p[2] < 1.4 && !(p === "s14p1" && q.p[0] > 0 && q.p[2] > -1.4) && !(p === "s13p1" && q.p[0] < 0 && q.p[2] > -1.4)) : av ? rangs(COULOIRS.seuil, 30, -3, -1, 8).filter((q) => !q.debout && q.p[2] < -2.4) : [...rangs(COULOIRS.seuil, 30, -3, -1, 26).filter((q) => q.p[2] > (p === "s8p6" ? 2.2 : 0.9)), ...CENTRE], lk = lueur(d, T), nl = (z: number) => 0.004 * Math.max(0, z);
    foule(L, S, cam, fin ? R.map((q) => ({ ...q, ry: Math.sign(q.ry) * (PI - Math.abs(q.ry)) })) : R, (q) => p === "s8p1" || p === "s8p2" ? 0 : p === "s8p3" ? k01(T, e.leve + nl(q.p[2]), e.leve + nl(q.p[2]) + 0.52) : p === "s8p4" ? 1 : p === "s8p5" ? 1 - k01(T, e.retombe + 0.012 * Math.max(0, q.p[2] + 2), e.retombe + 0.012 * Math.max(0, q.p[2] + 2) + 0.3) : 0, { tete: (q) => (p === "s8p1" ? Math.sign(q.p[0]) * -0.5 * (1 - k01(T, e.c("s8p1") + 0.15, e.c("s8p1") + 0.5)) : fin ? 0 : 0.35 * Math.sign(q.p[0])), joie: () => (p === "s8p3" ? k01(T, e.leve, e.leve + 0.3) : p === "s8p4" ? 1 : p === "s13p1" ? k01(T, e.seule, e.seule + 0.4) : p === "s14p1" ? 1 : 0) });
    lumierePorte(L, lk, cam, T, ouverte(d, T)); if (p === "s8p3") poussiere(L, S, { c: [0, 2.2, 1.5], s: [4.6, 3.6, 8] }, 70, "#FFE49A", 1.5);
    if (p === "s8p3" || p === "s8p5") { const a = trouve(d, T, "ancien"); if (a) for (let i = 0; i < 4; i++) { const u = (S * 0.9 + i / 4) % 1, q = pt(a.sq.tete as M4, [i % 2 ? 0.2 : -0.2, 0.34 - 0.55 * u, 0.5 + 0.06 * u]); sp(L, q, [0.07, 0.11, 0.05], "#8AD8FA", "lisse"); } }
    if (p === "s11p1" && T >= e.enleve) { const u = Math.min(1, ((T - e.enleve) / 0.4) ** 2); manteauVide(L, [0, 0, 1.1], 0, u); if (T > e.enleve + 0.32) { const q = Math.min(1, ((T - e.enleve - 0.32) / 0.42) ** 2); bonnet(L, tr(null, [mel(0, 0.62, q), mel(1.62, 0.02, q), mel(1.0, 1.75, q)], [0.2 * q, 0, -0.5 * q], ES), BONNET, CREME); for (let i = 0; i < 6; i++) B0(L, [mel(0, -0.7, q) + 0.16 * (i - 2.5), mel(1.7, 0.08 + 0.03 * (i % 2), q), mel(1.45, 1.75, q)], [0.2, 0.09, 0.3], i % 2 ? ECHARPE : "#289C92", "laine", null, [0, 0.4 * i, 0]); } }
    if (p === "s11p2" || p === "s12p2" || p === "s13p1") tas(L, p === "s11p2" ? [-0.72, 0, 1.15] : p === "s13p1" ? [-2.0, 0, -2.3] : [-1.6, 0, 0.2], p === "s11p2" ? k01(T, e.pile - 0.2, e.pile + 0.55) : 1); if (p === "s12p2") balle(L, d, T); if (p === "s14p1") tas(L, [-1.75, 0, 0.2], 1);
    if (p === "s13p1" && T >= e.seule) { const u = Math.min(1, ((T - e.seule) / 0.42) ** 2), q: V3 = [-1.5, mel(1.35, 0.14, u), 0.75], M = tr(null, q, [0.2 * u, 0.2, 0], [1.04, mel(1, 0.35, u), 1.04]); B0(L, [0, 0, 0], [1.06, 0.6, 0.64], "#D8372E", "laine", M); for (const c of [-1, 1]) B0(L, [c * 0.7, 0.02, 0], [0.5, 0.46, 0.5], "#D8372E", "laine", M, [0, 0, c * 0.5]); B0(L, [0, -0.28, 0], [1.08, 0.07, 0.66], "#A8241E", "laine", M); if (u >= 1) cartable(L, [-2.35, 0, 0.7], 0.4, "#2E6AB8"); }
  }
  if (ou === "salon" && p === "s7p4") { const a = trouve(d, T, "papa"); if (a) { const q = pt(a.sq.coudeD, [0, -0.7, 0.2]); vapeur(L, q, T, cam.pos, { n: 4, h: 0.7, r: 0.3, force: 0.3 }); } }
  if (ou === "allee") voitureVie(L, d, T, p, cam);
  if (ou === "rue") { const q: V3 = [0, 0.02, 2.5]; vapeur(L, q, T, cam.pos, { n: 0 }); }
  if (p === "s5p1" || p === "s5p2" || p === "s5p3") { const a = trouve(d, T, "ancien"); void a; /* le café est froid depuis le CE1 : aucune vapeur */ }
  return L;
}
/** La balle qu'elle fait rebondir sur sa raquette. */
function balle(L: ListeO, d: Donnees, T: number): void { const a = trouve(d, T, "salome"); if (!a) return; const m = pt(a.sq.coudeD, [0, -0.6, 0.85]), u = (T * 5.2) / (2 * PI) + 0.25, k = u - Math.floor(u); sp(L, [m[0], Math.max(m[1], 1.3) + 0.25 + 1.35 * 4 * k * (1 - k), m[2] + 0.1], [0.24, 0.24, 0.24], "#FFFFFF", "lisse"); }
void [acteurs, t];
