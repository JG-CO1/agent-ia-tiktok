/** « La radio » (radio) — les objets : LA radio crème à cadran orange, les BANDES de papier lumineuses, le téléphone, les pantoufles, les lunettes demi-lune, le micro géant, la boîte ILYES, le vélo, la voiture, le pylône. PUR. */
import { bx, cy, pq, sp, tube, type Fam, type ListeO } from "../atelier/dessin";
import { nuance } from "../atelier/decors";
import { mainDe, squelette } from "../physique/mouvement";
import { pt, tr, type M4 } from "../fleurs/poses";
import { PI, alea, borne, k01, mel, sur, type Courbe, type V3 } from "./histoire";
import { longueur, texBande, texCadran, texEtiquette, texHaloChaud } from "./toile";

export const N = false as const;
export type Sq = ReturnType<typeof squelette>;
export const rep = (p: V3, ry = 0, e = 1): M4 => tr(null, p, [0, ry, 0], e);
const q = (L: ListeO, M: M4 | null) => (p: V3, s: V3, c: string, k: Fam = "mat", r?: V3, lum?: number) => bx(L, p, s, c, k, r, M, lum, N);

// ------------------------------------------------------------------ Les bandes de papier
/** Une bande : ligne du milieu `P`, abscisses `S`, sens de la hauteur `W` ; le texte occupe [t0, t0 + lt]. Dessinée par Decor.tsx (un seul maillage pour toutes). */
export type Ruban = { P: V3[]; S: number[]; W: V3[]; h: number; rang: number; t0: number; lt: number; lum: number; /** le texte se répète tout du long */ rep?: boolean };
export type OptB = { up?: V3; n?: number; T?: number; vague?: number; /** place du texte : au bout (tête), au milieu, ou répété */ txt?: "tete" | "milieu" | "rep"; lum?: number; marge?: number; /** torsion en radians le long de la bande */ tord?: number; g?: number };
/** Morceau de papier posé sur la courbe `C`, de l'abscisse `a` à `b` (la tête). */
export function bande(C: Courbe, a: number, b: number, rang: number, h: number, o: OptB = {}): Ruban {
  b = Math.min(b, b > 1e8 ? C.l : b); const l = Math.max(0.02, b - a), n = o.n ?? Math.max(4, Math.min(40, Math.round(l / 0.12))), P: V3[] = [], S: number[] = [], W: V3[] = [], up = o.up ?? [0, 1, 0], v = o.vague ?? 0.02, T = o.T ?? 0, g = o.g ?? 0;
  for (let i = 0; i <= n; i++) { P.push(sur(C, a + (l * i) / n)); S.push((l * i) / n); }
  let av: V3 = up;
  for (let i = 0; i <= n; i++) {
    const p = P[Math.max(0, i - 1)], r = P[Math.min(n, i + 1)], d: V3 = [r[0] - p[0], r[1] - p[1], r[2] - p[2]], m = Math.hypot(...d) || 1, t: V3 = [d[0] / m, d[1] / m, d[2] / m], c = up[0] * t[0] + up[1] * t[1] + up[2] * t[2];
    let w: V3 = [up[0] - c * t[0], up[1] - c * t[1], up[2] - c * t[2]]; const k = Math.hypot(...w); w = k < 0.12 ? av : [w[0] / k, w[1] / k, w[2] / k];
    if (o.tord) { const z = o.tord * (i / n - 0.5), x: V3 = [t[1] * w[2] - t[2] * w[1], t[2] * w[0] - t[0] * w[2], t[0] * w[1] - t[1] * w[0]]; w = [w[0] * Math.cos(z) + x[0] * Math.sin(z), w[1] * Math.cos(z) + x[1] * Math.sin(z), w[2] * Math.cos(z) + x[2] * Math.sin(z)]; }
    W.push(w); av = w;
  }
  // elle ondule dans son épaisseur
  const Q = P.map((p, i): V3 => { const w = W[i], a1 = P[Math.max(0, i - 1)], b1 = P[Math.min(n, i + 1)], t: V3 = [b1[0] - a1[0], b1[1] - a1[1], b1[2] - a1[2]], m = Math.hypot(...t) || 1, x: V3 = [(t[1] * w[2] - t[2] * w[1]) / m, (t[2] * w[0] - t[0] * w[2]) / m, (t[0] * w[1] - t[1] * w[0]) / m], u = v * Math.sin((a + S[i]) * 3.1 - T * 4.2 + g); return [p[0] + x[0] * u, p[1] + x[1] * u, p[2] + x[2] * u]; });
  const lt = longueur(rang, h);
  return { P: Q, S, W, h, rang, lt, t0: o.txt === "rep" ? 0 : o.txt === "milieu" ? (l - lt) / 2 : l - lt - (o.marge ?? 0.06), lum: o.lum ?? 1.12, rep: o.txt === "rep" };
}
/** Version « croquis » d'une bande : planchettes claires, plus la plaque du texte. */
export function plaqueRuban(L: ListeO, R: Ruban): void {
  const n = R.P.length - 1;
  for (let i = 0; i < n; i++) {
    const a = R.P[i], b = R.P[i + 1], w = R.W[i], d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1e-4, x: V3 = [(d[1] * w[2] - d[2] * w[1]) / l, (d[2] * w[0] - d[0] * w[2]) / l, (d[0] * w[1] - d[1] * w[0]) / l], m = tr(null, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
    m.elements.splice(0, 12, d[0] * 1.02, d[1] * 1.02, d[2] * 1.02, 0, w[0] * R.h, w[1] * R.h, w[2] * R.h, 0, x[0] * 0.012, x[1] * 0.012, x[2] * 0.012, 0);
    const u = ((R.S[i] + R.S[i + 1]) / 2 - R.t0) / R.lt, dans = R.rep || (u > 0 && u < 1), lettre = dans && Math.floor((R.rep ? u - Math.floor(u) : u) * 24) % 2 === 0 && R.rang !== 7;
    L.b.push({ m, c: "#FFE2A0", k: "lum", lum: R.lum * 0.9, nom: N });
    if (lettre) { const k = m.clone(); k.elements[4] *= 0.5; k.elements[5] *= 0.5; k.elements[6] *= 0.5; k.elements[8] *= 1.8; k.elements[9] *= 1.8; k.elements[10] *= 1.8; L.b.push({ m: k, c: "#5A2A1A", k: "lum", lum: 0.6, nom: N }); }
  }
}
void texBande;
/** Lueur ronde tournée vers la caméra. */
export function lueur(L: ListeO, p: V3, d: number, cam: V3, force = 0.4): void {
  const v: V3 = [cam[0] - p[0], cam[1] - p[1], cam[2] - p[2]], ry = Math.atan2(v[0], v[2]), rx = -Math.atan2(v[1], Math.hypot(v[0], v[2])), o = Math.round(borne(force) * 20) / 20;
  if (o > 0.03) L.p.push({ m: tr(null, p, [rx, ry, 0], [d, d, 1], "YXZ"), tex: texHaloChaud(), additif: true, alpha: true, brut: 1, opac: o });
}

// ------------------------------------------------------------------ La vieille radio (repère : milieu du dessous, face vers +z)
export type OptRadio = { /** 0 éteinte, 1 allumée */ on?: number; /** aiguille 0..1 */ aig?: number; T?: number; /** les trois petits points du cadran, 0..1 chacun */ points?: [number, number, number]; tremble?: number; nom?: string | false };
export function radio(L: ListeO, M0: M4, o: OptRadio = {}): void {
  const on = o.on ?? 1, T = o.T ?? 0, w = (o.tremble ?? 0) * 0.012, M = tr(M0, [w * Math.sin(T * 61), Math.abs(w * Math.sin(T * 47)), 0], [0, 0, w * 1.4 * Math.sin(T * 53)]), B = q(L, M), CR = "#F4E6C6", BO = "#8A5630";
  bx(L, [0, 0.35, 0], [0.98, 0.58, 0.42], CR, "lisse", undefined, M, undefined, o.nom ?? "~radio");
  B([0, 0.655, 0], [0.88, 0.06, 0.36], nuance(CR, 1.04), "lisse"); B([0, 0.05, 0], [1.0, 0.05, 0.44], BO, "bois");
  for (const s of [-1, 1]) { B([s * 0.5, 0.35, 0], [0.06, 0.6, 0.44], BO, "bois"); for (const z of [-1, 1]) cy(L, [s * 0.4, 0.015, z * 0.15], [0.07, 0.04, 0.07], "#2A2420", "mat", undefined, M, undefined, N); }
  // poignée et antenne
  for (const s of [-1, 1]) B([s * 0.3, 0.71, 0], [0.05, 0.1, 0.06], "#C8A04A", "metal"); B([0, 0.765, 0], [0.64, 0.045, 0.09], "#7A4424", "cuir");
  tube(L, pt(M, [0.42, 0.66, -0.12]), pt(M, [0.62, 1.26, -0.16]), 0.022, "#D8DCE2", "metal"); sp(L, [0.62, 1.27, -0.16], [0.05, 0.05, 0.05], "#D8DCE2", "metal", undefined, M);
  // haut-parleur : toile brune, anneau doré, lattes, fente d'où sort le papier
  cy(L, [-0.25, 0.35, 0.212], [0.47, 0.03, 0.47], "#C8983C", "metal", [PI / 2, 0, 0], M, undefined, N); cy(L, [-0.25, 0.35, 0.222], [0.41, 0.03, 0.41], "#6A3E22", "tissu", [PI / 2, 0, 0], M, undefined, N);
  for (const [y, l] of [[0.13, 0.24], [0.075, 0.33], [-0.095, 0.33], [-0.15, 0.22]] as Array<[number, number]>) B([-0.25, 0.35 + y, 0.246], [l, 0.026, 0.024], CR, "lisse");
  B([-0.25, 0.34, 0.244], [0.37, 0.07, 0.02], on > 0.05 ? "#FFC46A" : "#1A0E08", on > 0.05 ? "lum" : "mat", undefined, 0.5 + 0.9 * on);
  // le cadran orange
  B([0.24, 0.43, 0.215], [0.45, 0.27, 0.02], "#C8983C", "metal");
  pq(L, [0.24, 0.43, 0.2275], [0.4, 0.22], texCadran(), { M, brut: 0.16 + 1.05 * on });
  const a = o.aig ?? 0.3; B([0.24 - 0.17 + 0.34 * a, 0.43, 0.236], [0.012, 0.2, 0.012], "#D8201A", on > 0.05 ? "lum" : "mat", undefined, 1.1);
  if (o.points) o.points.forEach((k, i) => sp(L, [0.24 + (i - 1) * 0.11, 0.385, 0.238], [0.062, 0.062, 0.03], k > 0.4 ? "#FFFBE8" : "#7A2E0C", "lum", undefined, M, 0.5 + 2.0 * k));
  for (const x of [0.12, 0.24, 0.36]) { cy(L, [x, 0.18, 0.23], [0.085, 0.06, 0.085], x === 0.24 ? "#C8983C" : "#7A4424", "lisse", [PI / 2, 0, 0], M, undefined, N); B([x, 0.205, 0.264], [0.012, 0.03, 0.006], CR); }
}

// ------------------------------------------------------------------ Accessoires des personnages
/** Pantoufles jaunes : semelle en feutre, gros pompon. À ajouter aux pieds (style.pied = jaune). */
export function pompons(L: ListeO, sq: Sq): void { for (const M of [sq.piedG, sq.piedD]) { sp(L, [0, 0.055, 0.25], [0.2, 0.18, 0.2], "#FFF4D0", "laine", undefined, M); bx(L, [0, 0.03, -0.06], [0.45, 0.07, 0.4], "#FFDF6A", "laine", undefined, M, undefined, N); } }
/** Téléphone tenu : `k` = éclat de l'écran. */
export function telephone(L: ListeO, sq: Sq, cote: "g" | "d", k = 1, r: V3 = [0, 0, 0], d: V3 = [0, 0, 0]): void {
  const M = tr(mainDe(sq, cote), [d[0], d[1] - 0.02, 0.2 + d[2]], r), B = q(L, M);
  B([0, 0, 0], [0.3, 0.56, 0.05], "#20222C", "lisse"); B([0, 0, 0.03], [0.26, 0.5, 0.012], "#7A9CFF", "lum", undefined, 0.35 + 0.85 * k); B([0, 0.16, 0.038], [0.2, 0.05, 0.006], "#FFFFFF", "lum", undefined, 0.4 + 0.6 * k);
}
/** Lunettes demi-lune, posées bas sur le nez (`y` 0) ou remontées (1). */
export function demiLune(L: ListeO, sq: Sq, y: number): void {
  const M = tr(sq.tete, [0, mel(0.335, 0.41, y), 0.445], [mel(0.12, 0, y), 0, 0]), B = q(L, M), c = "#C8983C";
  for (const s of [-1, 1]) { B([s * 0.19, 0.05, 0], [0.27, 0.025, 0.03], c, "metal"); B([s * 0.19, -0.075, 0], [0.17, 0.025, 0.03], c, "metal"); for (const e of [-1, 1]) B([s * 0.19 + e * 0.115, -0.012, 0], [0.025, 0.135, 0.03], c, "metal", [0, 0, e * 0.38]); tube(L, pt(M, [s * 0.32, 0.05, 0]), pt(sq.tete, [s * 0.43, 0.44, 0.05]), 0.022, c, "metal"); }
  B([0, 0.04, 0.005], [0.12, 0.025, 0.03], c, "metal");
}
/** Longue tresse blanche ramenée sur l'épaule gauche. */
export function tresse(L: ListeO, sq: Sq, T: number): void {
  const A: V3[] = [[0.3, 0.2, -0.42], [0.46, 0.0, -0.24], [0.5, -0.16, 0.06]], M = sq.tete;
  A.forEach((p, i) => sp(L, p, [0.27 - 0.01 * i, 0.26, 0.27 - 0.01 * i], i % 2 ? "#E4E0D8" : "#F6F3EC", "laine", undefined, M));
  for (let i = 0; i < 6; i++) sp(L, [0.36 - 0.015 * i + 0.008 * Math.sin(T * 1.8 + i), 0.86 - i * 0.135, 0.33 + 0.01 * i], [0.23 - 0.012 * i, 0.19, 0.18], i % 2 ? "#E4E0D8" : "#F6F3EC", "laine", undefined, sq.torse);
  cy(L, [0.28, 0.1, 0.38], [0.15, 0.07, 0.15], "#C8463A", "tissu", undefined, sq.torse, undefined, N); sp(L, [0.27, 0.02, 0.38], [0.17, 0.16, 0.15], "#F6F3EC", "laine", undefined, sq.torse);
}

// ------------------------------------------------------------------ La station
/** Boîte en carton : `M` = milieu du dessous, étiquette sur +z ; `k` = couvercle ouvert 0..1 ; `lum` = lumière dedans. */
export function boite(L: ListeO, M: M4, s: V3, o: { txt?: string; c?: string; k?: number; lum?: number; nom?: string | false } = {}): void {
  const [w, h, p] = s, c = o.c ?? "#C68F54", k = o.k ?? 0, nom = o.nom ?? "boite", B = q(L, M);
  bx(L, [0, 0.04, 0], [w, 0.08, p], nuance(c, 0.8), "papier", undefined, M, undefined, nom);
  for (const x of [-1, 1]) { bx(L, [x * (w / 2 - 0.035), h / 2, 0], [0.07, h, p], c, "papier", undefined, M, undefined, nom); bx(L, [0, h / 2, x * (p / 2 - 0.035)], [w - 0.15, h, 0.07], c, "papier", undefined, M, undefined, nom); }
  if (o.lum) B([0, h * 0.7, 0], [w - 0.18, 0.06, p - 0.18], "#FFD084", "lum", undefined, o.lum);
  // le couvercle bascule vers l'arrière
  const A = tr(M, [0, h + 0.03, -p / 2], [-k * 1.95, 0, 0]); bx(L, [0, 0, p / 2], [w + 0.08, 0.07, p + 0.08], nuance(c, 1.1), "papier", undefined, A, undefined, k > 0.02 ? N : nom); bx(L, [0, -0.09, p + 0.02], [w + 0.08, 0.2, 0.05], nuance(c, 1.06), "papier", undefined, A, undefined, N);
  if (o.txt) { B([0, h * 0.44, p / 2 + 0.012], [w * 0.74, w * 0.37, 0.024], "#B8402E", "papier"); pq(L, [0, h * 0.44, p / 2 + 0.032], [w * 0.7, w * 0.35], texEtiquette(o.txt), { M, rug: 0.8 }); }
}
/** Micro énorme sur pied (repère au sol) : grille chromée, bague, bras. Tête à `H` de haut. */
export function micro(L: ListeO, M: M4, H = 2.45, rouge = 0): void {
  cy(L, [0, 0.05, 0], [0.86, 0.1, 0.86], "#2A2A32", "metal", undefined, M, undefined, "pied de micro"); cy(L, [0, H / 2 - 0.2, 0], [0.09, H - 0.6, 0.09], "#C8CCD4", "metal", undefined, M, undefined, "pied de micro"); cy(L, [0, H * 0.45, 0], [0.15, 0.16, 0.15], "#2A2A32", "lisse", undefined, M, undefined, N);
  const A = tr(M, [0, H, 0], [0.16, 0, 0]);
  cy(L, [0, -0.36, 0], [0.4, 0.3, 0.4], "#2E3038", "lisse", undefined, A, undefined, N); cy(L, [0, -0.18, 0], [0.62, 0.1, 0.62], "#D8B04A", "metal", undefined, A, undefined, N);
  cy(L, [0, 0.14, 0], [0.58, 0.56, 0.58], "#B8BEC8", "metal", undefined, A, undefined, "~micro"); sp(L, [0, 0.42, 0], [0.58, 0.5, 0.58], "#B8BEC8", "metal", undefined, A);
  for (let i = 0; i < 6; i++) cy(L, [0, -0.08 + i * 0.1, 0], [0.61, 0.028, 0.61], "#6A707C", "metal", undefined, A, undefined, N); for (let i = 0; i < 12; i++) { const a = (i * PI) / 6; tube(L, pt(A, [Math.sin(a) * 0.298, -0.1, Math.cos(a) * 0.298]), pt(A, [Math.sin(a) * 0.298, 0.44, Math.cos(a) * 0.298]), 0.022, "#6A707C", "metal"); }
  if (rouge > 0.02) sp(L, [0, -0.36, 0.2], [0.12, 0.12, 0.06], "#FF3A2A", "lum", undefined, A, 0.4 + 2 * rouge);
}
/** Grand pylône en treillis (origine au pied) : trois lumières rouges alignées qui respirent, anneau doré quand il émet. */
export function pylone(L: ListeO, p: V3, H: number, T: number, o: { emet?: number; e?: number } = {}): V3 {
  const e = o.e ?? 1, a = H * 0.13, K = [[-1, -1], [1, -1], [1, 1], [-1, 1]], n = 7, P = (i: number, k: number): V3 => { const u = i / n, r = a * (1 - 0.86 * u); return [p[0] + K[k % 4][0] * r, p[1] + H * 0.86 * u, p[2] + K[k % 4][1] * r]; };
  for (let k = 0; k < 4; k++) for (let i = 0; i < n; i++) { const c = i % 2 ? "#E8E4DC" : "#D8483A"; tube(L, P(i, k), P(i + 1, k), 0.13 * e, c, "metal"); tube(L, P(i, k), P(i + 1, k + 1), 0.06 * e, "#AEB4C0", "metal"); tube(L, P(i, k), P(i, k + 1), 0.06 * e, "#AEB4C0", "metal"); }
  const s: V3 = [p[0], p[1] + H, p[2]]; tube(L, [p[0], p[1] + H * 0.84, p[2]], s, 0.12 * e, "#E8E4DC", "metal");
  for (let i = 0; i < 3; i++) { const k = 0.5 + 0.5 * Math.sin(T * 2.2 - i * 0.9), y = p[1] + H * (1 - i * 0.21); sp(L, [p[0], y, p[2]], [0.42 * e, 0.42 * e, 0.42 * e], "#FF3A2A", "lum", undefined, null, 0.8 + 2.2 * k); }
  if (o.emet) cy(L, [p[0], p[1] + H * 0.94, p[2]], [1.4 * e, 0.12 * e, 1.4 * e], "#FFD084", "lum", undefined, null, 1 + 1.4 * o.emet, N);
  return s;
}

// ------------------------------------------------------------------ Le vélo (origine au sol entre les roues, avant vers +z)
export const VELO = { R: 0.44, zAr: -0.66, zAv: 0.74, selle: [0, 0.75, -0.24] as V3, ped: [0, 0.4, 0.02] as V3, maniv: 0.17 };
export const prisesVelo = (M: M4, ped: number): { gG: V3; gD: V3; pG: V3; pD: V3 } => { const [, y, z] = VELO.ped, r = VELO.maniv; return { gG: pt(M, [0.4, 1.22, 0.16]), gD: pt(M, [-0.4, 1.22, 0.16]), pG: pt(M, [0.2, y + r * Math.cos(ped) + 0.03, z + r * Math.sin(ped)]), pD: pt(M, [-0.2, y - r * Math.cos(ped) + 0.03, z - r * Math.sin(ped)]) }; };
export function velo(L: ListeO, M: M4, o: { roue?: number; ped?: number; phare?: number } = {}): void {
  const t = (a: V3, b: V3, e: number, c = "#2E9A8A", k: Fam = "lisse") => tube(L, pt(M, a), pt(M, b), e, c, k), B = q(L, M), R = VELO.R, a = o.ped ?? 0.6, CH = "#D4D8DE";
  for (const z of [VELO.zAr, VELO.zAv]) {
    const P = (r: number, u: number): V3 => [0, R + Math.sin(u) * r, z + Math.cos(u) * r], n = 20, w = o.roue ?? 0;
    for (let i = 0; i < n; i++) { const u = w + (i * 2 * PI) / n, v = w + ((i + 1.1) * 2 * PI) / n; t(P(R - 0.045, u), P(R - 0.045, v), 0.1, "#26262C", "cuir"); if (i % 2) t(P(0.05, u), P(R - 0.09, u), 0.014, "#E8EBF0", "metal"); }
    cy(L, [0, R, z], [0.1, 0.16, 0.1], CH, "metal", [0, 0, PI / 2], M, undefined, N); for (let i = 0; i < 6; i++) { const u = 0.7 + i * 0.36; B([0, R + Math.sin(u) * (R + 0.05), z + Math.cos(u) * (R + 0.05)], [0.14, 0.028, 0.2], "#2E9A8A", "lisse", [PI / 2 - u, 0, 0]); }
  }
  const S = VELO.selle, Pd = VELO.ped; t(Pd, [0, 0.72, -0.24], 0.07); t([0, 0.66, -0.2], [0, 0.92, 0.42], 0.07); t(Pd, [0, 0.8, 0.46], 0.07); for (const s of [-1, 1]) { t([s * 0.05, 0.4, 0.02], [s * 0.09, R, VELO.zAr], 0.045); t([s * 0.05, 0.66, -0.22], [s * 0.09, R, VELO.zAr], 0.04); t([s * 0.08, 0.92, 0.44], [s * 0.09, R, VELO.zAv], 0.05); }
  t([0, 0.9, 0.42], [0, 1.16, 0.36], 0.05, CH, "metal"); for (const s of [-1, 1]) { t([0, 1.16, 0.36], [s * 0.34, 1.22, 0.3], 0.045, CH, "metal"); t([s * 0.34, 1.22, 0.32], [s * 0.44, 1.21, 0.1], 0.07, "#7A4424", "cuir"); }
  B([0, S[1], S[2] - 0.05], [0.28, 0.08, 0.22], "#7A4424", "cuir"); B([0, S[1], S[2] + 0.12], [0.13, 0.07, 0.2], "#7A4424", "cuir"); cy(L, [-0.09, 0.4, 0.02], [0.26, 0.02, 0.26], CH, "metal", [0, 0, PI / 2], M, undefined, N);
  for (const s of [1, -1]) { const y = Pd[1] + s * VELO.maniv * Math.cos(a), z = Pd[2] + s * VELO.maniv * Math.sin(a); t([s * 0.12, Pd[1], Pd[2]], [s * 0.12, y, z], 0.035, CH, "metal"); B([s * 0.2, y, z], [0.15, 0.035, 0.12], "#26262C"); }
  // panier en osier et phare
  for (const y of [0.98, 1.1, 1.22]) { for (const s of [-1, 1]) { t([s * 0.2, y, 0.52], [s * 0.22, y, 0.86], 0.03, "#C89A5A", "bois"); } t([-0.22, y, 0.86], [0.22, y, 0.86], 0.03, "#C89A5A", "bois"); t([-0.2, y, 0.52], [0.2, y, 0.52], 0.03, "#C89A5A", "bois"); } B([0, 0.95, 0.69], [0.4, 0.03, 0.34], "#A87A42", "bois");
  sp(L, [0, 0.86, 0.6], [0.17, 0.17, 0.16], CH, "metal", undefined, M); if (o.phare !== 0) sp(L, [0, 0.86, 0.67], [0.14, 0.14, 0.06], "#FFF2C0", "lum", undefined, M, 2.2);
}

// ------------------------------------------------------------------ La petite voiture de Karim (origine au sol, avant vers +z)
export const SIEGE_K: V3 = [0.56, 0.3, -0.42], VOLANT: V3 = [0.56, 1.36, 0.62], BORD: V3 = [0, 1.42, 0.98];
export function voiture(L: ListeO, M: M4, o: { roue?: number; phares?: number; stop?: number; radio?: number; braque?: number; c?: string } = {}): void {
  const c = o.c ?? "#D8603A", d = nuance(c, 0.78), CH = "#D8DCE2", B = q(L, M), S = (p: V3, s: V3, k = c, r?: V3) => bx(L, p, s, k, "lisse", r, M, undefined, "voiture");
  for (const x of [-1, 1]) for (const z of [-1.62, 1.62]) { const W = tr(M, [x * 1.1, 0.46, z], [0, z > 0 ? o.braque ?? 0 : 0, 0]); cy(L, [0, 0, 0], [0.92, 0.32, 0.92], "#202026", "mat", [0, 0, PI / 2], W, undefined, N); cy(L, [x * 0.165, 0, 0], [0.52, 0.02, 0.52], CH, "metal", [0, 0, PI / 2], W, undefined, N); for (let k = 0; k < 3; k++) bx(L, [x * 0.18, 0, 0], [0.02, 0.46, 0.08], "#8A92A0", "metal", [(o.roue ?? 0) + (k * PI) / 3, 0, 0], W, undefined, N); }
  S([0, 0.62, 0], [2.2, 0.36, 5.2], d); S([0, 1.05, 1.95], [2.34, 0.6, 1.36]); S([0, 1.05, -2.1], [2.34, 0.6, 1.06]); for (const x of [-1, 1]) { S([x * 1.13, 1.05, -0.15], [0.14, 0.62, 2.9]); B([x * 1.215, 1.12, -0.12], [0.02, 0.05, 2.5], nuance(c, 1.25), "metal"); B([x * 1.22, 1.22, 0.1], [0.03, 0.05, 0.24], CH, "metal"); }
  // pare-brise, montants, toit
  for (const x of [-1, 1]) { tube(L, pt(M, [x * 1.08, 1.34, 1.24]), pt(M, [x * 1.0, 2.86, 0.72]), 0.12, c, "lisse"); tube(L, pt(M, [x * 1.08, 1.34, -0.95]), pt(M, [x * 1.0, 2.86, -0.95]), 0.12, c, "lisse"); tube(L, pt(M, [x * 1.08, 1.34, -2.3]), pt(M, [x * 1.0, 2.86, -1.85]), 0.14, c, "lisse"); }
  S([0, 2.94, -0.58], [2.2, 0.16, 2.8]); B([0, 3.05, -0.58], [1.9, 0.08, 2.4], nuance(c, 1.1), "lisse"); B([0, 1.36, 1.27], [2.1, 0.06, 0.1], CH, "metal");
  // l'intérieur : sièges crème, tableau de bord, volant, autoradio
  for (const x of [-1, 1]) { B([x * 0.56, 0.86, -0.42], [0.86, 0.12, 0.9], "#F0E2C4", "cuir"); B([x * 0.56, 1.5, -0.98], [0.86, 1.2, 0.18], "#F0E2C4", "cuir", [-0.12, 0, 0]); } B([0, 1.26, 1.02], [2.0, 0.26, 0.4], "#3A2E2A", "cuir");
  const V = tr(M, VOLANT, [-0.9, 0, 0]); for (let i = 0; i < 12; i++) { const u = (i * PI) / 6, v = ((i + 1.1) * PI) / 6; tube(L, pt(V, [Math.sin(u) * 0.3, Math.cos(u) * 0.3, 0]), pt(V, [Math.sin(v) * 0.3, Math.cos(v) * 0.3, 0]), 0.06, "#26262C", "cuir"); } tube(L, pt(V, [-0.28, 0, 0]), pt(V, [0.28, 0, 0]), 0.05, "#26262C"); tube(L, pt(M, VOLANT), pt(M, [0.56, 1.2, 0.95]), 0.08, "#26262C");
  const r = o.radio ?? 0; B([0, 1.44, 0.98], [0.62, 0.22, 0.2], "#2A2420", "lisse"); B([0, 1.565, 0.98], [0.52, 0.03, 0.14], r > 0.05 ? "#FFA83A" : "#4A3A30", r > 0.05 ? "lum" : "mat", undefined, 0.5 + 1.8 * r); B([0, 1.45, 0.872], [0.5, 0.14, 0.02], r > 0.05 ? "#FFA83A" : "#4A3A30", r > 0.05 ? "lum" : "mat", undefined, 0.5 + 1.6 * r);
  // phares, feux, pare-chocs, plaque sans chiffres
  const ph = o.phares ?? 1, st = o.stop ?? 0;
  for (const x of [-1, 1]) { cy(L, [x * 0.8, 1.06, 2.64], [0.44, 0.06, 0.44], CH, "metal", [PI / 2, 0, 0], M, undefined, N); cy(L, [x * 0.8, 1.06, 2.665], [0.36, 0.06, 0.36], ph ? "#FFF4D0" : "#C8D0D8", ph ? "lum" : "lisse", [PI / 2, 0, 0], M, 1.7, N); B([x * 0.92, 1.1, -2.64], [0.34, 0.26, 0.05], "#E02A24", "lum", undefined, 0.45 + 2.4 * st); }
  B([0, 0.62, 2.66], [2.3, 0.2, 0.16], CH, "metal"); B([0, 0.62, -2.66], [2.3, 0.2, 0.16], CH, "metal"); B([0, 1.0, 2.645], [0.9, 0.2, 0.04], "#2A2A32"); for (let i = 0; i < 5; i++) B([-0.36 + i * 0.18, 1.0, 2.67], [0.03, 0.18, 0.02], CH, "metal");
}
/** Éclats de papier et de lumière qui montent. */
export function etincelles(L: ListeO, T: number, t0: number, p: V3, n = 24, h = 3, c = "#FFD890", /** visage à laisser libre : x, bas, haut, demi-largeur */ libre?: [number, number, number, number]): void { for (let i = 0; i < n; i++) { const u = (T - t0) * (0.5 + 0.5 * alea(i * 3)) - 0.03 * i * 0.4; if (u < 0 || u > 1.4) continue; const a = i * 2.4 + T * 0.8, r = 0.15 + 0.9 * u * (0.4 + 0.8 * alea(i * 7)), e = 0.05 * (1 - u / 1.4) + 0.012; const x = p[0] + Math.sin(a) * r, y = p[1] + h * u * (1 - 0.35 * u); if (libre && Math.abs(x - libre[0]) < libre[3] && y > libre[1] && y < libre[2]) continue; sp(L, [x, y, p[2] + Math.cos(a) * r], [e, e, e], c, "lum", undefined, null, 1.9); } }
/** Gâteau à une bougie (repère : dessous). */
export function gateau(L: ListeO, M: M4, T: number, flamme = 1): void { cy(L, [0, 0.03, 0], [0.92, 0.05, 0.92], "#F2EEE6", "lisse", undefined, M, undefined, N); cy(L, [0, 0.19, 0], [0.7, 0.28, 0.7], "#8A4E2E", "mat", undefined, M, undefined, N); cy(L, [0, 0.35, 0], [0.73, 0.08, 0.73], "#FFF0D8", "lisse", undefined, M, undefined, N); for (let i = 0; i < 9; i++) { const a = (i * 2 * PI) / 9; sp(L, [Math.sin(a) * 0.3, 0.42, Math.cos(a) * 0.3], [0.11, 0.11, 0.11], "#E0384A", "lisse", undefined, M); } cy(L, [0, 0.52, 0], [0.055, 0.3, 0.055], "#6AB0E8", "lisse", undefined, M, undefined, N); if (flamme > 0.02) { const w = 0.012 * Math.sin(T * 13); sp(L, [w, 0.75, 0], [0.09, 0.17 * flamme, 0.09], "#FFC85A", "lum", undefined, M, 2.4); } }
void k01;
