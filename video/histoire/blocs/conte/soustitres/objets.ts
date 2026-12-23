/**
 * « Sous-titres » — les objets : LA BARRE de vérité (noire, brillante, coins ronds, texte jaune, deux ressorts au menton), l'écharpe et sa spirale, la barre géante,
 * les enseignes et leur sous-titre, le pull, la voiture, l'abribus, le trône du chat, les vêtements. PUR (listes de pièces).
 */
import * as THREE from "three";
import { PI, alea, borne, k01, lisse, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import { nuance } from "../atelier/decors";
import { bx, cy, pq, sp, tube, type Fam, type ListeO } from "../atelier/dessin";
import type { squelette } from "../physique/mouvement";
import type { Ecrit } from "./histoire";
import { JAUNE, NOIR, largeurLigne, texBarre, texDevant, texEnseigne, texPull } from "./toile";

export type SqP = ReturnType<typeof squelette>;
export type Cam = { pos: V3; look: V3; fov: number };
export const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
/** sphère traversable (décor, jamais un obstacle) */
export const so = (L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", r?: V3, M: M4 | null = null, lum?: number): void => void L.s.push({ m: tr(M, p, r, s), c, k, lum, nom: false });
/** boîte traversable */
export const bn = (L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", r?: V3, M: M4 | null = null, lum?: number): void => bx(L, p, s, c, k, r, M, lum, false);
const cn = (L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", r?: V3, M: M4 | null = null, lum?: number): void => cy(L, p, s, c, k, r, M, lum, false);

// ------------------------------------------------------------------ La barre
/** Taille d'une barre ouverte : [largeur, hauteur]. */
export const tailleBarre = (w: Ecrit): [number, number] => { const c = w.cap ?? 0.17; return [Math.max(...w.l.map(largeurLigne)) * c + 1.3 * c, w.l.length * c * 1.42 + 0.62 * c]; };
const FERMEE: [number, number] = [0.46, 0.2];
/** Bloc noir à coins ronds (repère `M` au centre, face +z). */
function pave(L: ListeO, M: M4, w: number, h: number, d: number, r0: number, c = NOIR): void {
  const r = Math.min(r0, h * 0.36, w * 0.36);
  bn(L, [0, 0, 0], [w - 2 * r, h, d], c, "lisse", undefined, M); bn(L, [0, 0, 0], [w, h - 2 * r, d], c, "lisse", undefined, M);
  for (const x of [-1, 1]) for (const y of [-1, 1]) cn(L, [x * (w / 2 - r), y * (h / 2 - r), 0], [2 * r, d, 2 * r], c, "lisse", [PI / 2, 0, 0], M);
}
/** La barre entière : `k` = ouverture (0 = trois points, 1 = texte, un peu plus quand elle claque). Renvoie sa taille du moment. */
export function barre(L: ListeO, M: M4, w: Ecrit | null, k: number, o: { T?: number; ech?: number; ep?: number } = {}): [number, number] {
  const e = o.ech ?? 1, [wf, hf] = w ? tailleBarre(w) : FERMEE, a = Math.max(0, k), W = mel(FERMEE[0], wf, a) * e, Hh = mel(FERMEE[1], hf, a) * e, d = (o.ep ?? 0.1) * e, r = 0.085 * e;
  pave(L, M, W, Hh, d, r); bn(L, [0, Hh / 2 - 0.022 * e, d / 2], [Math.max(0.05, W - 2.6 * r), 0.012 * e, 0.008 * e], "#8A8AA0", "lum", undefined, M, 0.55);
  if (w && a > 0.5) pq(L, [0, 0, d / 2 + 0.004 * e], [(wf - 0.07) * Math.min(1.13, a) * e, (hf - 0.07) * Math.min(1.13, a) * e], texBarre(w.l, wf - 0.07, hf - 0.07, w.cap ?? 0.17), { M, brut: 1.02 });
  else for (let i = 0; i < 3; i++) { const b = 0.5 + 0.5 * Math.sin((o.T ?? 0) * 6 - i * 1.1); so(L, [(i - 1) * 0.115 * e, (0.012 + 0.02 * b) * e, d / 2], [0.062 * e, 0.062 * e, 0.03 * e], JAUNE, "lum", undefined, M, 0.95); }
  return [W, Hh];
}
/** Ressort : hélice le long d'un chemin (points), rayon `r`, `n` spires. */
export function ressort(L: ListeO, P: V3[], r: number, n: number, ep = 0.022, c = "#D8DEE8", seg = 6): void {
  const N = Math.max(4, Math.round(n * seg)), at = (u: number): V3 => { const x = borne(u) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(x)); if (P.length === 3) { const a = m3(P[0], P[1], u), b = m3(P[1], P[2], u); return m3(a, b, u); } return m3(P[i], P[i + 1], x - i); };
  const A = new THREE.Vector3(), B = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3(); let q0: V3 | null = null;
  for (let i = 0; i <= N; i++) {
    const u = i / N, p = at(u), a = at(Math.max(0, u - 0.02)), b = at(Math.min(1, u + 0.02)); A.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); B.set(0.31, 0.12, 0.94); X.crossVectors(A, B).normalize(); Y.crossVectors(A, X);
    const an = 2 * PI * n * u, rr = r * Math.min(1, u * 8, (1 - u) * 8), q: V3 = [p[0] + rr * (Math.cos(an) * X.x + Math.sin(an) * Y.x), p[1] + rr * (Math.cos(an) * X.y + Math.sin(an) * Y.y), p[2] + rr * (Math.cos(an) * X.z + Math.sin(an) * Y.z)];
    if (q0) tube(L, q0, q, ep, c, "metal"); q0 = q;
  }
}
const angle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
/** Repère d'une barre pendue sous un menton : tournée en partie vers la caméra (on la lit), toujours devant le buste. `haut` = décalage vertical (u). */
export function repereBarre(tete: M4, ech: number, cam: Cam, h: number, o: { haut?: number; avant?: number; roulis?: number; vers?: number; lacet?: number; cote?: number } = {}): { M: M4; c: V3; ry: number } {
  const e = tete.elements, c = pt(tete, [0, 0.0, 0.4]), hy = Math.atan2(e[8], e[10]), cyaw = Math.atan2(cam.pos[0] - c[0], cam.pos[2] - c[2]), ry = o.lacet ?? hy + borne(angle(cyaw - hy), -0.62, 0.62) * (o.vers ?? 0.8), av = (o.avant ?? 0.2) * ech;
  const k = o.cote ?? 0, q: V3 = [c[0] + Math.sin(ry) * av + Math.cos(ry) * k, c[1] - 0.1 * ech - h / 2 + (o.haut ?? 0), c[2] + Math.cos(ry) * av - Math.sin(ry) * k];
  return { M: tr(null, q, [0, ry, o.roulis ?? 0], 1, "YXZ"), c, ry };
}
/** La barre d'un personnage, ses deux ressorts compris. */
export function sousTitre(L: ListeO, tete: M4, ech: number, w: Ecrit | null, k: number, T: number, cam: Cam, o: { haut?: number; avant?: number; roulis?: number; vers?: number; g?: number; lacet?: number; cote?: number } = {}): M4 {
  const hh = mel(FERMEE[1], w ? tailleBarre(w)[1] : FERMEE[1], Math.max(0, k)), tb = w?.tremble ?? 0, g = o.g ?? 0;
  const u = w ? T - w.t0 : 9, bal = (u > 0 && u < 3 ? 0.07 * Math.exp(-u / 0.35) * Math.sin(u * 17) : 0) + 0.012 * Math.sin(T * 1.9 + g) + tb * 0.016 * Math.sin(T * 39 + g);
  const { M } = repereBarre(tete, ech, cam, hh, { ...o, roulis: (o.roulis ?? 0) + bal, haut: (o.haut ?? 0) + tb * 0.006 * Math.sin(T * 47 + g) + 0.008 * Math.sin(T * 2.7 + g) });
  const [W, Hh] = barre(L, M, w, k, { T });
  for (const s of [-1, 1]) ressort(L, [pt(tete, [s * 0.19, 0.03, 0.39]), pt(M, [s * Math.min(0.3, W * 0.34), Hh / 2 - 0.01, 0])], 0.045 * ech, 4, 0.02);
  return M;
}
/** Enseigne et son sous-titre de vérité, pendu par deux ressorts. `M` au centre de l'enseigne. */
export function enseigne(L: ListeO, M: M4, texte: string, s: [number, number], fond: string, encre: string, vrai: string[] | null, capV: number, T = 0, g = 0): void {
  bn(L, [0, 0, -0.05], [s[0] + 0.1, s[1] + 0.1, 0.1], nuance(fond, 0.8), "bois", undefined, M); pq(L, [0, 0, 0.004], s, texEnseigne(texte, fond, encre, s[1] / s[0]), { M, rug: 0.6 });
  if (!vrai) return; const w: Ecrit = { l: vrai, t0: -9, cap: capV }, [, h] = tailleBarre(w), y = -s[1] / 2 - 0.2 - h / 2, B = tr(M, [0, y, 0.05], [0, 0, 0.018 * Math.sin(T * 1.7 + g)]); const [W] = barre(L, B, w, 1);
  for (const q of [-1, 1]) ressort(L, [pt(M, [q * Math.min(s[0] * 0.4, W * 0.36), -s[1] / 2 - 0.02, 0.04]), pt(B, [q * Math.min(s[0] * 0.4, W * 0.36), h / 2, 0])], 0.05, 3, 0.024);
}

// ------------------------------------------------------------------ La barre géante
export const GEANTE = { p: [0.0, 6.0, -2.7] as V3, cap: 0.88, l1: ["ELLE M'A", "PARLÉ !!!"], l2: ["C'EST PAS", "UNE PUB"] };
export const TAILLE_G: [number, number] = [Math.max(...[...GEANTE.l1, ...GEANTE.l2].map(largeurLigne)) * GEANTE.cap + 1.0, 2 * GEANTE.cap * 1.42 + 0.78];
/** `k` 0 = au menton, 1 = au-dessus de la rue ; `flip` 0..1 = elle se retourne ; `mou` = dégonflée 0..1. */
export function barreGeante(L: ListeO, sq: SqP, k: number, flip: number, T: number, mou = 0): void {
  const [w, h] = TAILLE_G, c = pt(sq.tete, [0, -0.25, 0.62]), u = Math.min(1, k), e = mel(0.12, 1, k) * (1 - 0.05 * mou), arc = Math.sin(PI * u), p: V3 = [mel(c[0], GEANTE.p[0], u), mel(c[1], GEANTE.p[1], u) + 0.8 * arc, mel(c[2], GEANTE.p[2], u) + 1.2 * arc * (1 - u)];
  const M = tr(null, [p[0], p[1] + 0.07 * Math.sin(T * 2.6), p[2]], [0.1 * u + flip * PI, 0.03 * Math.sin(T * 1.3), 0.02 * Math.sin(T * 2.1) + mou * 0.12 * Math.sin(T * 31)], e, "YXZ");
  pave(L, M, w, h, 0.5, 0.42, "#101018"); pave(L, M, w + 0.22, h + 0.22, 0.34, 0.5, "#E8A81E");
  const t: [number, number] = [w - 0.36, h - 0.36];
  pq(L, [0, 0, 0.256], t, texBarre(GEANTE.l1, t[0], t[1], GEANTE.cap, true), { M, brut: 1.12 }); pq(L, [0, 0, -0.256], t, texBarre(GEANTE.l2, t[0], t[1], GEANTE.cap, true), { M, brut: 1.12, r: [PI, 0, 0] });
  // ampoules de marquise, qui courent autour (deux tours de couleur par seconde)
  const nx = 15, ny = 6, B: V3[] = []; for (let i = 0; i < nx; i++) for (const s of [-1, 1]) B.push([(i / (nx - 1) - 0.5) * (w - 0.5), s * (h / 2 + 0.03), 0]); for (let i = 0; i < ny; i++) for (const s of [-1, 1]) B.push([s * (w / 2 + 0.03), ((i + 0.5) / ny - 0.5) * (h - 0.4), 0]);
  B.forEach((q, i) => { const on = Math.sin(T * 9 - i * 0.7) > 0; for (const z of [-1, 1]) so(L, [q[0], q[1], z * 0.2], [0.23, 0.23, 0.2], on ? "#FFF2B0" : "#FF9A3A", "lum", undefined, M, on ? 1.5 : 0.85); });
  // les deux ressorts : du menton, de part et d'autre de la tête, jusqu'au bas de la barre
  for (const s of [-1, 1]) { const a = pt(sq.tete, [s * 0.22, 0.02, 0.38]), b = pt(M, [s * w * 0.2, -(flip > 0.5 ? -1 : 1) * (h / 2 + 0.05), 0]); ressort(L, [a, [mel(a[0], b[0], 0.35) + s * 0.95 * u, mel(a[1], b[1], 0.35), mel(a[2], b[2], 0.3) + 0.25 * u], b], mel(0.045, 0.15, u), 13, mel(0.022, 0.05, u), "#D8DEE8", 8); }
}

// ------------------------------------------------------------------ L'écharpe
const BLEU = "#2546D8", ECRU = "#FFF1D6";
const NB = 14, TOURS = 5;
const bande = (i: number) => (Math.floor(i / 3) % 2 ? ECRU : BLEU);
/** Autour du cou (repère de la tête) : `tours` enroulés (0..5), `g` = elle glisse 0..1, `b` = la barre pousse dessous 0..1. */
export function echarpe(L: ListeO, sq: SqP, T: number, o: { tours?: number; g?: number; b?: number; pans?: boolean } = {}): V3 | null {
  const H = sq.tete, n = (o.tours ?? TOURS) * NB, g = o.g ?? 0, b = o.b ?? 0; let bout: V3 | null = null;
  for (let i = 0; i < Math.min(n, NB * TOURS); i++) {
    const r = Math.floor(i / NB), a = (2 * PI * i) / NB + 0.2, y = -0.33 + r * 0.12 + (i % NB) * 0.0085 - g * (0.05 + 0.085 * r), R = 0.55 + 0.018 * (r % 2) + g * 0.05 * r, f = Math.max(0, Math.cos(a)), x = Math.sin(a), pousse = b * (r < 4 ? 1 : 0.35) * 0.2 * (f > 0.35 && Math.abs(x) < 0.86 ? 1 : 0);
    const p: V3 = [x * (R + 0.05), y + 0.012 * b * Math.sin(T * 34 + i), Math.cos(a) * R + 0.02 + pousse]; bn(L, p, [2 * PI * R / NB + 0.05, 0.155, 0.15], bande(i + r * 2), "laine", [0.05, a, 0.03], H); if (i % 3 === 1) bn(L, [p[0] * 1.015, p[1], p[2] * 1.015 + 0.01], [2 * PI * R / NB + 0.03, 0.02, 0.155], nuance(bande(i + r * 2), 0.82), "laine", [0.05, a, 0.03], H); bout = pt(H, p);
  }
  if (o.pans !== false && n >= NB * TOURS - 1) pans(L, sq, T, g);
  // la barre, prisonnière : ses deux bouts noirs dépassent quand elle pousse
  if (b > 0.03) { const M = tr(H, [0, -0.02 + 0.03 * Math.sin(T * 9), 0.6 + 0.16 * b], [0, 0, 0.05 * Math.sin(T * 23) * b]); const W = 1.0 + 0.62 * b; pave(L, M, W, 0.3, 0.1, 0.08); [["EL", -1], ["!!!", 1]].forEach(([l, s]) => pq(L, [(s as number) * (W / 2 - 0.19), 0, 0.054], [0.3, 0.24], texBarre([l as string], 0.3, 0.24, 0.17), { M, brut: 1.02 })); }
  return bout;
}
/** Deux pans qui pendent, avec leurs franges. */
function pans(L: ListeO, sq: SqP, T: number, g: number): void {
  for (const [x, l, k] of [[0.26, 6, 0], [-0.3, 4, 1]] as Array<[number, number, number]>) for (let i = 0; i < l; i++) { const y = 0.72 - i * 0.135 - g * 0.05, w = 0.02 * Math.sin(T * 2.2 + i * 0.7 + k * 2) * i; bn(L, [x + w, y, 0.37 + 0.012 * i], [0.27, 0.15, 0.08], (i + k) % 2 ? ECRU : BLEU, "laine", [0.04, 0, w], sq.torse); if (i === l - 1) for (let q = 0; q < 5; q++) bn(L, [x + w - 0.1 + q * 0.05, y - 0.12, 0.38 + 0.012 * i], [0.025, 0.12, 0.03], ECRU, "laine", undefined, sq.torse); }
}
/** L'écharpe se déroule en grande spirale : `u` 0 = serrée, 1 = à terre autour de ses pieds. `c` = pieds, `h` = hauteur du cou. */
export function spirale(L: ListeO, c: V3, h: number, ech: number, u: number, T: number): void {
  const N = 104; let q0: V3 | null = null, v0 = 0;
  for (let i = 0; i <= N; i++) {
    const s = i / N, v = lisse(borne(u * 1.75 - 0.75 * s)), a = 2 * PI * TOURS * s + 0.2 + 2.4 * v + 0.9 * u, R = (0.55 + (0.98 - 0.5 * s) * v) * ech, ond = 0.09 * Math.sin(5 * a + T * 5) * Math.sin(PI * v);
    const y = mel(c[1] + h + (-0.31 + s * 0.34) * ech, c[1] + 0.05 + 0.02 * (i % 3), v ** 1.55) + ond, p: V3 = [c[0] + Math.sin(a) * R, y, c[2] + Math.cos(a) * R];
    if (q0) { const x = p[0] - q0[0], yy = p[1] - q0[1], z = p[2] - q0[2], l = Math.hypot(x, yy, z), k = lisse(borne(((v + v0) / 2 - 0.86) / 0.14)); bn(L, m3(q0, p, 0.5), [l * 1.18, mel(0.27, 0.05, k), mel(0.06, 0.27, k)], Math.floor(i / 4) % 2 ? ECRU : BLEU, "laine", [0, Math.atan2(-z, x), Math.asin(borne(yy / Math.max(1e-4, l), -1, 1))]); }
    q0 = p; v0 = v;
  }
}

// ------------------------------------------------------------------ Vêtements et accessoires des gens
/** Le pull : motif devant et derrière, bandes sur les manches, pompons au bas. */
export function pull(L: ListeO, sq: SqP): void {
  for (const s of [1, -1]) pq(L, [0, 0.5, s * 0.281], [0.93, 0.9], texPull(), { M: sq.torse, rug: 0.95, r: [0, s > 0 ? 0 : PI, 0] });
  for (const [b, k] of [[sq.brasG, sq.coudeG], [sq.brasD, sq.coudeD]]) { bn(L, [0, -0.02, 0], [0.435, 0.07, 0.455], "#F2B824", "laine", undefined, b); bn(L, [0, -0.14, 0], [0.435, 0.08, 0.455], "#1E8A86", "laine", undefined, b); bn(L, [0, -0.26, 0], [0.435, 0.07, 0.455], "#F6EAD0", "laine", undefined, b); bn(L, [0, -0.06, 0], [0.415, 0.07, 0.425], "#5A2A6E", "laine", undefined, k); bn(L, [0, -0.19, 0], [0.415, 0.06, 0.425], "#F07A2E", "laine", undefined, k); }
  for (let i = 0; i < 6; i++) so(L, [-0.4 + i * 0.16, -0.05, 0.3], [0.11, 0.11, 0.09], ["#F2B824", "#1E8A86", "#F6EAD0"][i % 3], "laine", undefined, sq.torse);
}
/** Pantalon à l'envers : les poches de derrière sont devant, l'étiquette « DOS » sur le ventre. */
export function envers(L: ListeO, sq: SqP): void {
  for (const j of [sq.jambeG, sq.jambeD]) { bn(L, [0, -0.13, 0.222], [0.3, 0.27, 0.03], "#C8821A", "tissu", undefined, j); bn(L, [0, -0.02, 0.235], [0.31, 0.07, 0.03], "#A8660E", "tissu", undefined, j); so(L, [0, -0.045, 0.256], [0.05, 0.05, 0.02], "#F6EAD0", "metal", undefined, j); }
  pq(L, [0, -0.0, 0.33], [0.36, 0.18], texDevant(), { M: sq.bassin, rug: 0.9, r: [0.12, 0, 0] }); bn(L, [0, 0, 0.318], [0.4, 0.21, 0.012], "#C8283A", "tissu", [0.12, 0, 0], sq.bassin);
}
/** Bagues et bracelets de tata. */
export function bijoux(L: ListeO, sq: SqP): void { for (const [k, s] of [[sq.coudeG, 1], [sq.coudeD, -1]] as Array<[M4, number]>) { for (let i = 0; i < 3; i++) so(L, [-0.1 + i * 0.1, -0.47, 0.185], [0.075, 0.075, 0.06], ["#E8283A", "#2EC8A0", "#F2C84A"][(i + (s > 0 ? 1 : 0)) % 3], "metal", undefined, k); for (let i = 0; i < 2; i++) cn(L, [0, -0.3 + i * 0.06, 0], [0.5, 0.035, 0.5], "#F2C84A", "metal", undefined, k); } for (let i = 0; i < 7; i++) { const a = -1.05 + i * 0.35; so(L, [0.34 * Math.sin(a), 0.93 - 0.17 * Math.cos(a), 0.27 + 0.03 * Math.cos(a)], [0.085, 0.085, 0.085], "#FFF4E4", "lisse", undefined, sq.torse); } }
/** Mètre ruban autour du cou de la vendeuse. */
export function ruban(L: ListeO, sq: SqP): void { for (const s of [-1, 1]) { bn(L, [s * 0.22, 0.62, 0.287], [0.09, 0.66, 0.018], "#FFD42A", "mat", [0, 0, s * 0.03], sq.torse); for (let i = 0; i < 6; i++) bn(L, [s * 0.22 + 0.02, 0.36 + i * 0.1, 0.298], [0.045, 0.014, 0.006], "#3A2A1E", "mat", undefined, sq.torse); } bn(L, [0, 1.0, -0.1], [0.52, 0.07, 0.36], "#FFD42A", "mat", undefined, sq.torse); }
/** Doigts repliés d'une main au repos. */
export function doigts(L: ListeO, C: M4, peau: string): void { for (let i = 0; i < 4; i++) bn(L, [-0.123 + i * 0.082, -0.525, 0.03], [0.07, 0.09, 0.27], peau, "peau", undefined, C); }
/** Main ouverte : paume, quatre doigts écartés vers le haut (+y), pouce du côté `s`. */
export function mainOuverte(L: ListeO, M: M4, peau: string, s: 1 | -1 = 1): void { bn(L, [0, 0, 0], [0.36, 0.3, 0.15], peau, "peau", undefined, M); for (let i = 0; i < 4; i++) bn(L, [(i - 1.5) * 0.1, 0.27 - 0.03 * Math.abs(i - 1.4), 0], [0.082, 0.28, 0.1], peau, "peau", [0, 0, -(i - 1.5) * 0.12], M); bn(L, [s * 0.23, 0.03, 0.02], [0.2, 0.1, 0.1], peau, "peau", [0, 0, s * 0.6], M); }
/** Main qui montre : index au bord du poing, tendu vers +z de `M`. */
export function indexPointe(L: ListeO, M: M4, peau: string): void { bn(L, [0, 0, 0], [0.33, 0.37, 0.34], peau, "peau", undefined, M); bn(L, [0, 0.125, 0.31], [0.11, 0.105, 0.36], peau, "peau", undefined, M); for (let i = 0; i < 3; i++) bn(L, [0, 0.015 - i * 0.088, 0.185], [0.35, 0.074, 0.13], peau, "peau", undefined, M); bn(L, [0.17, 0.09, 0.08], [0.08, 0.1, 0.24], peau, "peau", [0.35, 0, 0], M); }

// ------------------------------------------------------------------ Décor : trône, voiture, abribus, portant
/** Couronne d'or (repère : centre du dessous). */
export function couronne(L: ListeO, M: M4): void { cn(L, [0, 0.07, 0], [0.42, 0.14, 0.42], "#F2C030", "metal", undefined, M); for (let i = 0; i < 6; i++) { const a = (i * PI) / 3; bn(L, [0.185 * Math.sin(a), 0.19, 0.185 * Math.cos(a)], [0.11, 0.16, 0.03], "#F2C030", "metal", [0, a, 0], M); so(L, [0.19 * Math.sin(a), 0.29, 0.19 * Math.cos(a)], [0.08, 0.08, 0.08], i % 2 ? "#E8283A" : "#2EC8E8", "lisse", undefined, M); } cn(L, [0, 0.02, 0], [0.45, 0.05, 0.45], "#FFFFFF", "laine", undefined, M); }
/** Trône : socle doré, coussin de velours, pompons. Le dessus est à `h`. */
export function trone(L: ListeO, p: V3, h: number): void {
  const M = tr(null, p); bx(L, [0, 0.09, 0], [1.6, 0.18, 1.5], "#C8902A", "bois", undefined, M, undefined, "trone"); bx(L, [0, (h - 0.24) / 2, 0], [1.3, h - 0.24, 1.2], "#7A1E3A", "bois", undefined, M, undefined, "trone"); for (const x of [-1, 1]) for (const z of [-1, 1]) cn(L, [x * 0.63, (h - 0.2) / 2, z * 0.58], [0.15, h - 0.2, 0.15], "#F2C030", "metal", undefined, M);
  bn(L, [0, h - 0.27, 0], [1.42, 0.08, 1.32], "#F2C030", "metal", undefined, M); bx(L, [0, h - 0.13, 0], [1.44, 0.26, 1.34], "#E0204A", "tissu", undefined, M, undefined, "~coussin"); bn(L, [0, h - 0.13, 0], [1.5, 0.05, 1.4], "#F2C030", "tissu", undefined, M);
  for (const x of [-1, 1]) for (const z of [-1, 1]) { so(L, [x * 0.74, h - 0.15, z * 0.69], [0.16, 0.16, 0.16], "#F2C030", "laine", undefined, M); for (let i = 0; i < 3; i++) bn(L, [x * 0.74 + (i - 1) * 0.03, h - 0.3, z * 0.69], [0.025, 0.2, 0.025], "#F2C030", "laine", undefined, M); }
  pq(L, [0, h * 0.42, 0.605], [0.95, 0.44], texEnseigne("LE CHAT", "#F2C030", "#7A1E3A", 0.46), { M, rug: 0.5 });
}
/** Décapotable (origine au sol, avant vers +z). `tour` = angle des roues, `pique` = nez qui plonge au freinage. */
export const SIEGE_V: [V3, V3] = [[0.5, 0.22, -0.12], [-0.5, 0.22, -0.12]];
export function voiture(L: ListeO, M0: M4, c: string, tour: number, pique = 0, phares = 0): void {
  const M = tr(M0, [0, 0, 0], [pique, 0, 0]);
  for (const x of [-1, 1]) for (const z of [-1.32, 1.3]) { cn(L, [x * 0.92, 0.38, z], [0.76, 0.28, 0.76], "#1E1E26", "mat", [0, 0, PI / 2], M0); cn(L, [x * 1.065, 0.38, z], [0.44, 0.02, 0.44], "#E8ECF2", "metal", [0, 0, PI / 2], M0); for (let k = 0; k < 3; k++) bn(L, [x * 1.08, 0.38, z], [0.02, 0.4, 0.07], "#A8B0BC", "metal", [tour + (k * PI) / 3, 0, 0], M0); }
  bn(L, [0, 0.5, 0], [1.72, 0.36, 4.1], nuance(c, 0.9), "lisse", undefined, M); bn(L, [0, 0.84, 1.42], [1.84, 0.4, 1.28], c, "lisse", undefined, M); bn(L, [0, 0.84, -1.6], [1.84, 0.42, 0.95], c, "lisse", undefined, M);
  for (const s of [-1, 1]) { bn(L, [s * 0.88, 0.82, -0.2], [0.12, 0.42, 2.0], c, "lisse", undefined, M); bn(L, [s * 0.95, 0.9, 0], [0.02, 0.07, 3.9], "#FFF4E0", "lisse", undefined, M); }
  bn(L, [0, 1.36, 0.74], [1.64, 0.66, 0.04], "#D8F0FA", "verre", [-0.35, 0, 0], M); bn(L, [0, 1.68, 0.62], [1.76, 0.07, 0.08], "#E8ECF2", "metal", undefined, M); for (const s of [-1, 1]) bn(L, [s * 0.85, 1.36, 0.74], [0.07, 0.7, 0.07], "#E8ECF2", "metal", [-0.35, 0, 0], M);
  bn(L, [0, 0.94, -0.72], [1.6, 0.9, 0.24], "#FFF0D8", "cuir", [-0.12, 0, 0], M); bn(L, [0, 0.66, -0.2], [1.6, 0.08, 0.9], "#FFF0D8", "cuir", undefined, M);
  cn(L, [0.46, 1.12, 0.42], [0.46, 0.05, 0.46], "#2A2A32", "lisse", [1.1, 0, 0], M);
  for (const s of [-1, 1]) { so(L, [s * 0.62, 0.86, 2.06], [0.36, 0.34, 0.14], phares > 0 ? "#FFF6D0" : "#F2F6FA", phares > 0 ? "lum" : "lisse", undefined, M, 1.1); bn(L, [s * 0.66, 0.84, -2.08], [0.3, 0.16, 0.04], "#E8283A", phares > 0 ? "lum" : "lisse", undefined, M, 1.3); } bn(L, [0, 0.5, 2.1], [1.8, 0.18, 0.16], "#E8ECF2", "metal", undefined, M); bn(L, [0, 0.74, 2.07], [0.72, 0.12, 0.04], "#2A2A32", "mat", undefined, M);
}
/** Abribus (repère : milieu du dessous, ouvert vers +z). */
export function abribus(L: ListeO, M: M4): void {
  for (const x of [-1.7, 1.7]) { cy(L, [x, 1.7, -0.75], [0.12, 3.4, 0.12], "#2E5A78", "metal", undefined, M, undefined, "poteau"); cy(L, [x, 1.7, 0.55], [0.1, 3.4, 0.1], "#2E5A78", "metal", undefined, M, undefined, "poteau"); }
  bx(L, [0, 3.46, -0.1], [3.8, 0.14, 1.9], "#FF7A2E", "tole", undefined, M, undefined, false); bn(L, [0, 3.36, 0.82], [3.8, 0.2, 0.06], "#FFF4DC", "tole", undefined, M);
  bx(L, [0, 1.95, -0.8], [3.3, 2.3, 0.05], "#CDEBF6", "verre", undefined, M, undefined, "vitre"); for (const y of [0.78, 3.1]) bn(L, [0, y, -0.8], [3.4, 0.08, 0.09], "#2E5A78", "metal", undefined, M);
  bx(L, [0, 0.5, -0.5], [2.5, 0.09, 0.42], "#C8854A", "bois", undefined, M, undefined, "banc"); for (const x of [-1, 1]) bn(L, [x * 0.95, 0.24, -0.5], [0.1, 0.46, 0.34], "#2E5A78", "metal", undefined, M);
}
/** Portant de vêtements, `l` de long. */
export function portant(L: ListeO, M: M4, l: number, g: number, T = 0): void {
  for (const x of [-1, 1]) { cy(L, [x * (l / 2), 1.05, 0], [0.08, 2.1, 0.08], "#E8ECF2", "metal", undefined, M, undefined, "portant"); bn(L, [x * (l / 2), 0.05, 0], [0.1, 0.08, 0.8], "#E8ECF2", "metal", undefined, M); } bn(L, [0, 2.1, 0], [l + 0.1, 0.07, 0.07], "#E8ECF2", "metal", undefined, M);
  const n = Math.round(l / 0.24), C = ["#FF5E92", "#12B098", "#FFC81E", "#2E7AE8", "#FFFFFF", "#F07A2E", "#7A3ABE"]; for (let i = 0; i < n; i++) { const x = -l / 2 + 0.16 + (i * (l - 0.32)) / Math.max(1, n - 1), c = C[Math.floor(alea(g + i * 3) * 7)], h = 0.8 + 0.4 * alea(g + i), a = 0.05 * Math.sin(T * 1.6 + i); bn(L, [x, 1.95 - h / 2, 0], [0.13, h, 0.78], c, "tissu", [a, 0.12 * (alea(i) - 0.5), 0], M); bn(L, [x, 1.95 - h * 0.25, 0], [0.135, 0.09, 0.8], nuance(c, 0.8), "tissu", [a, 0, 0], M); bn(L, [x, 2.02, 0], [0.03, 0.14, 0.03], "#C8CCD4", "metal", undefined, M); }
}
/** Nuage de poussière d'un départ en trombe. */
export function poussiereCourse(L: ListeO, T: number, t0: number, p: V3, dir: V3): void { const u = T - t0; if (u < 0 || u > 1.6) return; for (let i = 0; i < 26; i++) { const g = i * 1.7, v = u - 0.012 * i; if (v < 0) continue; const k = Math.exp(-v / 0.55), r = (0.16 + 0.5 * k01(v, 0, 0.5)) * (0.5 + 0.6 * alea(g)) * k; if (r < 0.03) continue; so(L, [p[0] + dir[0] * (0.25 * i * 0.2) + (alea(g * 3) - 0.5) * 1.1 * (0.4 + v), p[1] + 0.12 + 0.75 * v * alea(g * 5), p[2] + dir[2] * (0.25 * i * 0.2) + (alea(g * 7) - 0.5) * 0.9], [r, r * 0.85, r], i % 3 ? "#F4E8D4" : "#E0CFB4", "laine"); } }
