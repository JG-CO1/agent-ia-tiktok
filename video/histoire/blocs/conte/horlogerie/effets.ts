/** « J'ai vendu mon dimanche » (horlogerie-heures) — ce qui bouge sans être un personnage : lumières des bocaux, balancier, pièces, mains de Tom, pluie, or. PUR. */
import { PI, alea, borne, fen, k01, lisse, mel, pt, tr, type V3 } from "../fleurs/poses";
import { bx, cy, liste, pq, sp, type ListeO } from "../atelier/dessin";
import { personnage } from "../atelier/persos";
import type { Donnees } from "../atelier/temps";
import { BO, JR, coeur, dernier, fantomes, acteurs, PAUME } from "./acteurs";
import { poussiere, vapeur } from "./outils";
import { CX0, E, FEN, H, HC, LB, LIT, MURZ, RAYON_X, RAYON_Y, RAYON_Z, XB, YP, ZB, balance, effetK, lieuDe, or, soir, type Plan } from "./histoire";
import { CADRAN_P, lumDe } from "./lieux";
import { OR, billet, bocal, centimes, console_, couvercle, echelle, montre, morceaux, piece, voiture } from "./objets";
import { texCadran, texEtiquette, texToits } from "./toile";

const N = false as const;
type CamE = { pos: V3; look: V3; fov: number };
/** Miniature : champ en « ,07 » (T est arrondi à l'image entière, il ne peut pas servir de repère). */
export const mini = (fov: number): boolean => Math.abs((fov % 1) - 0.07) < 1e-6;
const BM: V3 = [-0.02, HC, 0.0];

// ------------------------------------------------------------------ Le balancier géant
function balancier(L: ListeO, T: number, a = balance(T)): void {
  const M = tr(null, [XB, YP, ZB], [0, 0, a]); cy(L, [0, -LB / 2, 0], [0.09, LB, 0.05], "#C99A3E", "metal", undefined, M, undefined, N);
  cy(L, [0, -LB, 0], [1.36, 0.12, 1.36], "#D9A544", "metal", [PI / 2, 0, 0], M, undefined, N); cy(L, [0, -LB, 0.05], [1.14, 0.08, 1.14], "#F0C468", "metal", [PI / 2, 0, 0], M, undefined, N); cy(L, [0, -LB, 0.085], [0.3, 0.06, 0.3], "#B87F28", "metal", [PI / 2, 0, 0], M, undefined, N); cy(L, [0, -LB - 0.78, 0], [0.12, 0.24, 0.08], "#C99A3E", "metal", undefined, M, undefined, N);
}
// ------------------------------------------------------------------ Dix pièces qui roulent en sens inverse, vers le garçon
function pieces(L: ListeO, T: number, m = false): void {
  for (let i = 0; i < 10; i++) {
    const v = 3.1, x0 = -0.5 + i * 0.3, x = x0 - v * T, bord = CX0 - 0.02, z = 0.36 + 0.05 * Math.sin(i * 2.3), r = 0.13;
    if (m && x > bord - 0.4 && x < 0.1) continue; // miniature : rien devant la montre
    if (x > bord) { if (x < 2.3) piece(L, [x, HC + r + 0.005, z], { roule: x / r, r }); continue; }
    const t = (bord - x) / v, c = borne(t / 0.16), a = i * 2.4, q = 0.05 * Math.sqrt(i); piece(L, [mel(bord, PAUME[0] + Math.sin(a) * q, c), mel(HC + r, PAUME[1] + 0.12 + 0.02 * i, c * c) , mel(z, PAUME[2] + 0.03 + Math.cos(a) * q, c)], c < 1 ? { roule: x / r, r } : { r: 0.11, ry: i, pen: 0.2 * Math.sin(i * 3 + T * 9) });
  }
}
// ------------------------------------------------------------------ Deux petites mains, sur le comptoir (vues de l'horloger : elles viennent de derrière, coupées par le bord)
type Main = { p: V3; tient: "voiture" | "piece" | null };
const XM = -0.02;
/** La place de chaque centime : deux colonnes, du plus loin de lui au plus près. */
const caseP = (i: number): V3 => [XM - 0.05 + 0.14 * (i % 2) + 0.02 * Math.sin(i * 5), HC + 0.026, -0.18 + 0.17 * Math.floor(i / 2) + 0.03 * (i % 2)];
export function mainsTom(d: Donnees, T: number): { g: Main; d: Main; auto: V3 | null; pieces: Array<{ p: V3; k: number }> } {
  const e = E(d), monte = (a: number) => lisse(borne((T - a + 0.16) / 0.22)), bas = (k: number, x: number): V3 => [x, mel(HC - 0.62, HC + 0.075, k), mel(0.86, 0.38, k)];
  const g: Main = { p: bas(monte(e.main1), XM + 0.32), tient: null };
  // la droite se pose, repart chercher la voiture, la pousse, puis dépose les centimes un par un
  const part = Math.max(e.main2 + 0.3, e.auto - 0.3), re = lisse(borne((T - part) / 0.14)) * (1 - lisse(borne((T - e.auto + 0.08) / 0.18))), av = k01(T, e.auto, e.auto + 0.3); let D: Main = { p: bas(monte(e.main2) * (1 - re), XM - 0.26), tient: null }; const V: V3 = [XM - 0.24, HC, mel(0.36, -0.04, av)];
  let auto: V3 | null = null;
  if (T > part + 0.14) { const q = 1 - re; auto = [V[0], HC + (q < 0.98 ? 0.02 - 0.5 * re : 0), q < 0.98 ? mel(0.86, 0.36, q) : V[2]]; if (T < e.auto + 0.36) D = { p: [V[0], auto[1] + 0.2, auto[2] + 0.1], tient: "voiture" }; }
  // la voix est brève : la main ne repart pas entre deux centimes, elle glisse de l'un à l'autre au-dessus du comptoir, puis se repose ; aucun geste ne commence juste avant la coupe
  const P: Array<{ p: V3; k: number }> = [], pas = 0.27, t0 = Math.max(e.sous, e.auto + 0.62), nb = Math.max(1, Math.min(6, 1 + Math.floor((e.fin("mains") - 0.22 - t0) / pas)));
  for (let i = 0; i < nb; i++) { const a = t0 + i * pas; if (T >= a) P.push({ p: caseP(i), k: borne((T - a) / 0.08) }); }
  if (T > e.auto + 0.36) {
    const but = (i: number): V3 => { const k = caseP(i); return [k[0], HC + 0.14, k[2] + 0.2]; }, i = Math.max(0, Math.min(nb, Math.floor((T - t0 - 0.05) / pas) + 1)); // i : le centime que la main va poser ; nb : tout est posé
    const de: V3 = i === 0 ? [V[0], HC + 0.2, V[2] + 0.1] : but(i - 1), der = i === nb, a0 = i === 0 ? e.auto + 0.36 : t0 + (i - 1) * pas + 0.05, a1 = der ? a0 + 0.26 : t0 + i * pas - 0.02, s = lisse(borne((T - a0) / Math.max(0.05, a1 - a0)));
    const vers: V3 = der ? [de[0] - 0.02, HC + 0.085, 0.32] : but(i); D = { p: [mel(de[0], vers[0], s), mel(de[1], vers[1], s) + (der ? 0.03 : 0.09) * Math.sin(PI * s), mel(de[2], vers[2], s)], tient: !der && s > 0.45 ? "piece" : null };
  }
  return { g, d: D, auto, pieces: P };
}
/** Manche rouge, poignet jaune, main d'enfant : l'avant-bras passe par-dessus le bord et descend derrière. */
function mainEnfant(L: ListeO, m: Main, c: 1 | -1): void {
  const p = m.p, bas: V3 = [p[0] + c * 0.05, Math.min(p[1] - 0.14, HC + 0.03) - 0.34, Math.max(0.74, p[2] + 0.36)], dx = bas[0] - p[0], dy = bas[1] - p[1], dz = bas[2] - p[2], l = Math.hypot(dx, dy, dz), M = tr(null, p, [Math.atan2(dz, -dy) * -1, 0, 0]);
  bx(L, [0, 0.0, -0.03], [0.21, 0.1, 0.2], "#E4AE88", "peau", undefined, tr(null, p), undefined, N); for (let i = 0; i < 4; i++) bx(L, [-0.078 + 0.052 * i, -0.012, -0.155], [0.045, 0.062, 0.11], "#E4AE88", "peau", [0.14, 0, 0], tr(null, p), undefined, N); bx(L, [-c * 0.118, -0.005, -0.05], [0.05, 0.06, 0.13], "#E4AE88", "peau", [0, c * 0.5, 0], tr(null, p), undefined, N);
  void M; const n = tr(null, [(p[0] + bas[0]) / 2, (p[1] + bas[1]) / 2, (p[2] + bas[2]) / 2], [Math.atan2(-dz, dy) + PI, 0, 0]); bx(L, [0, 0, 0.02], [0.27, l, 0.27], "#DF352C", "lisse", undefined, n, undefined, N); const v = 0.12 / l, w: V3 = [p[0] + dx * v, p[1] + dy * v, p[2] + dz * v]; bx(L, [0, 0, 0.01], [0.285, 0.07, 0.285], "#F7D24C", "lisse", undefined, tr(null, w, [Math.atan2(-dz, dy) + PI, 0, 0]), undefined, N);
  if (m.tient === "piece") piece(L, [p[0], p[1] - 0.05, p[2] - 0.22], { r: 0.085, cuivre: true, pen: 0.5 });
}

// ------------------------------------------------------------------ Les bocaux d'Elias
export const BOC = RAYON_Y.flatMap((y, r) => RAYON_X.map((x, i) => ({ p: [x, y, RAYON_Z + 0.04] as V3, i: r * 4 + i })));
const HEURES = ["10 H", "11 H", "14 H", "15 H", "16 H", "17 H"];
/** Ronds propres dans la poussière : la place des bocaux. */
function ronds(L: ListeO): void { for (const y of RAYON_Y) bx(L, [(RAYON_X[0] + RAYON_X[3]) / 2, y + 0.006, RAYON_Z], [2.06, 0.012, 0.6], "#B9A998", "papier", undefined, null, undefined, N); for (const b of BOC) cy(L, [b.p[0], b.p[1] + 0.012, b.p[2]], [0.4, 0.014, 0.4], "#5A331D", "bois", undefined, null, undefined, N); }
export const SOUS: V3[] = [0, 1, 2].flatMap((r) => [0, 1, 2, 3].map((i) => [0.62 + i * 0.47 + 0.1 * (r % 2), 0.0, -1.06 - r * 0.45] as V3));

// ------------------------------------------------------------------ Objets solides qui bougent
export function mobile(d: Donnees, T: number, ou: string): ListeO {
  const L = liste(), e = E(d), p = H.seg(d, T);
  if (ou === "envers") { const a = p === "mains" ? 1.15 : 1.15 * lisse(borne((T - e.ouvre) / 0.5)) + 0.05 * Math.sin(6 * (T - e.ouvre)) * Math.exp(-2.4 * Math.max(0, T - e.ouvre - 0.4)) * (T > e.ouvre + 0.4 ? 1 : 0); porteV(L, a, T, e.ouvre); }
  return L;
}
/** La porte de la boutique, vue du comptoir : elle s'ouvre vers nous, la clochette saute. */
function porteV(L: ListeO, a: number, T: number, t0: number): void {
  const M = tr(null, [-0.94, 0, 5.1], [0, a, 0]), l = 1.8, ht = 3.32, B = (q: V3, s: V3, c: string, k: "bois" | "verre" | "metal" = "bois", nom: string | false = N) => bx(L, q, s, c, k, undefined, M, undefined, nom);
  B([l / 2, 0.55, 0], [l, 1.1, 0.12], "#7A3A26", "bois", "porte"); B([l / 2, 3.18, 0], [l, 0.28, 0.12], "#7A3A26", "bois", "porte"); for (const x of [0.14, l - 0.14]) B([x, ht / 2, 0], [0.28, ht, 0.12], "#7A3A26", "bois", "porte"); B([l / 2, 2.08, 0], [l - 0.5, 1.98, 0.03], "#BFE0EA", "verre"); B([l / 2, 2.08, 0], [0.06, 1.98, 0.08], "#7A3A26"); B([l / 2, 0.56, -0.07], [l - 0.62, 0.66, 0.03], "#94492F"); sp(L, [l - 0.16, 1.52, -0.13], [0.15, 0.15, 0.15], "#E4B85A", "metal", undefined, M);
  const s = 0.5 * Math.sin((T - t0) * 19) * Math.exp(-1.7 * Math.max(0, T - t0)) * (T > t0 ? 1 : 0), Q = tr(null, [0.0, 3.62, 4.86], [0, 0, s]); bx(L, [0, 0.02, 0.1], [0.05, 0.05, 0.36], "#C99A3E", "metal", undefined, tr(null, [0, 3.62, 4.86]), undefined, N); cy(L, [0, -0.12, 0], [0.12, 0.14, 0.12], "#E4B85A", "metal", undefined, Q, undefined, N); cy(L, [0, -0.22, 0], [0.24, 0.09, 0.24], "#E4B85A", "metal", undefined, Q, undefined, N); sp(L, [0, -0.29, 0], [0.07, 0.07, 0.07], "#8A5A20", "metal", undefined, Q);
}

// ------------------------------------------------------------------ La chambre : pluie, fenêtre, horloge murale, or
function pluieVitre(L: ListeO, T: number, k: number, s: number): void {
  const z = MURZ - 0.55; pq(L, [FEN[0], FEN[1] + 0.05, MURZ - 1.3], [4.6, 4.6], texToits(0), { brut: 0.72 }); if (k > 0.02) pq(L, [FEN[0], FEN[1] + 0.05, MURZ - 1.28], [4.6, 4.6], texToits(1), { brut: 0.92, alpha: true, opac: Math.round(k * (1 - s) * 20) / 20 }); if (s > 0.02) pq(L, [FEN[0], FEN[1] + 0.05, MURZ - 1.26], [4.6, 4.6], texToits(2), { brut: 0.9, alpha: true, opac: Math.round(s * 20) / 20 });
  const c = s > 0.6 ? "#9FB4F0" : k > 0.5 ? "#FFE6A8" : "#E4ECF6"; for (let i = 0; i < 80; i++) { const u = (alea(i * 3) + (T * 6.2 * (0.8 + 0.4 * alea(i))) / 2.4) % 1; bx(L, [FEN[0] - 1.05 + 2.1 * alea(i * 5) + 0.12 * (0.5 - u), FEN[1] + 1.15 - 2.3 * u, z + 0.35 * alea(i * 7)], [0.014, 0.28, 0.014], c, "lum", [0, 0, 0.08], null, 0.62, N); }
  // gouttes qui coulent sur la vitre : la même pluie, soudain belle
  for (let i = 0; i < 34; i++) { const v = 0.1 + 0.16 * alea(i * 11), u = (alea(i * 13) + T * v) % 1, x = FEN[0] - 0.92 + 1.84 * alea(i * 17), y = FEN[1] + 0.95 - 1.9 * u; sp(L, [x + 0.02 * Math.sin(u * 20 + i), y, MURZ - 0.04], [0.035, 0.055, 0.02], c, "lum", undefined, null, mel(0.6, 0.95, k)); bx(L, [x + 0.02 * Math.sin(u * 20 + i), y + 0.13, MURZ - 0.045], [0.012, 0.22, 0.008], c, "lum", undefined, null, mel(0.36, 0.62, k), N); }
}
/** Particules d'or qui montent du bocal et emplissent la pièce. */
function braises(L: ListeO, T: number, p: V3, k: number, n: number, large = 1): void { if (k < 0.03) return; for (let i = 0; i < n; i++) { const u = (alea(i * 3) + T * (0.16 + 0.2 * alea(i))) % 1, a = i * 2.4 + T * 0.7, r = large * (0.12 + 1.5 * u) * (0.4 + 0.6 * alea(i * 5)), e = (0.022 + 0.032 * alea(i * 7)) * Math.sqrt(Math.max(0, k * Math.sin(PI * u))); if (e > 0.004) bx(L, [p[0] + Math.sin(a) * r, p[1] + 0.35 + 2.7 * u, mel(p[2], -0.55, lisse(borne(u / 0.3))) + Math.cos(a) * r * 0.3], [e, e, e], i % 3 ? "#FFCB5A" : "#FFF0B8", "lum", [i, i * 2, 0], null, 1.05, N); } }
function murale(L: ListeO, d: Donnees, T: number): void {
  const p = H.seg(d, T), e = E(d), P = CADRAN_P, tour = p === "temps" ? 2 * k01(T, e.nuit0, e.nuit1) : p === "question" ? 2 : 0, a = tour * 2 * PI, b = 2.6 + (tour * 2 * PI) / 12; cy(L, P, [1.06, 0.1, 1.06], "#E8604C", "lisse", [PI / 2, 0, 0], null, undefined, N); pq(L, [P[0], P[1], P[2] + 0.062], [0.92, 0.92], texCadran(), { alpha: true, rug: 0.6 });
  for (const [r, l, w] of [[a, 0.36, 0.035], [b, 0.24, 0.055]]) bx(L, [P[0] + Math.sin(r) * l * 0.45, P[1] + Math.cos(r) * l * 0.45, P[2] + 0.075 + w * 0.4], [w, l, 0.012], "#2A1A10", "mat", [0, 0, -r], null, undefined, N);
}

// ------------------------------------------------------------------ Tout ce qui vit
/** Croquis seulement : le frère de lumière y est dessiné en verre (dans la vidéo, Decor.tsx lui donne sa matière). */
const CROQUIS = (): boolean => typeof process !== "undefined" && !!process.env?.FANTOME;
export function effets(d: Donnees, T: number, cam: CamE, ou: string): ListeO {
  const L = liste(), e = E(d), p: Plan = H.seg(d, T);
  for (const q of lumDe(ou)) { const y = 0.03 * Math.sin(T * 1.3 + q.g * 2.1), x = 0.028 * Math.sin(T * 0.9 + q.g), v = 0.78 + 0.14 * Math.sin(T * 1.1 + q.g * 1.7); sp(L, [q.p[0] + x, q.p[1] + y, q.p[2]], [0.16, 0.16, 0.16], q.c, "lum", undefined, null, 1.3 * v); }
  if (ou === "horlo") {
    balancier(L, T, p === "contre" ? mel(-0.12, 0.385, lisse(borne((T - e.c("contre")) / 0.55))) : // « mon frère » : le temps s'arrête
      p === "cache" ? 0.2 * Math.sin(PI * (T - e.c("cache")) * 1.0 + PI) * 1.05 : balance(T)); poussiere(L, T, { c: [-0.6, 2.6, 0.6], s: [3.6, 4, 4] }, 34, "#FFD890", 0.7);
    const kx = p === "mur" ? k01(T, e.c("mur"), e.c("mur") + 1.8) : 1; echelle(L, mel(0.72, 1.72, kx), -3.25, 6.95, -3.98, kx * 9);
    if (p !== "ouvre" && p !== "claque" && p !== "bonjour" && p !== "ramene" && p !== "rend" && p !== "anniv") voiture(L, tr(null, [1.05, HC, 0.3], [0, -0.75, 0]), undefined, 0, 1.0);
    if (p === "ouvre") pieces(L, T, mini(cam.fov));
    if (p === "claque" || p === "range") bocalStar(L, d, T, p);
    if (p === "sort" || p === "brille" || p === "ennui") bocal(L, tr(null, [p === "ennui" ? -0.32 : 0.2, HC, p === "ennui" ? 0.12 : -0.05], [0, 0.1, 0]), T, { c: "#8FA9D8", lum: p === "ennui" ? 1 : 0, etq: p === "ennui" ? ["ENNUI"] : undefined, sansCouvercle: p !== "ennui", g: 3 });
    if (p === "alors") for (let i = 0; i < 4; i++) bocal(L, tr(null, [0.02 + 0.46 * i, HC, 0.12 - 0.12 * (i % 2)], [0, 0.1, 0]), T, { c: ["#8FA9D8", "#CFE0F0", OR, "#8FA9D8"][i], etq: [["DEVOIRS"], ["PLUIE"], ["DIMANCHE", "10 H"], ["CANTINE"]][i] as [string, string?], g: i });
    if (p === "bonjour") { const a = k01(T, e.c("bonjour"), e.c("bonjour") + 0.1); voiture(L, tr(null, [-0.24, HC, 0.22], [0, 0.9, 0]), undefined, 0, 1.05); for (let i = 0; i < 7; i++) piece(L, [0.02 + 0.13 * i - 0.05 * (i % 2), HC + 0.026, 0.3 - 0.13 * (i % 3)], { r: 0.075, cuivre: true, ry: i }); void a; }
    if (p === "ramene" || p === "rend" || p === "anniv") { if (p !== "ramene" || T >= e.poseC) console_(L, tr(null, [0.12, HC + 0.05, 0.12], [-PI / 2 + 0.06, 0, 0.3]), 0, 0.9); if (p !== "ramene" || T >= e.poseB) for (let i = 0; i < 9; i++) billet(L, tr(null, [-0.36 + 0.09 * (i % 3), HC + 0.012 + 0.008 * i, 0.38 - 0.05 * (i % 4)], [-PI / 2, 0, 0.5 * alea(i * 3) - 0.1]), 0.8); }
  }
  if (ou === "envers") {
    if (p === "mains" && mini(cam.fov)) { // la miniature : deux petites mains autour de l'heure d'or
      mainEnfant(L, { p: [XM + 0.4, HC + 0.075, 0.26], tient: null }, 1); mainEnfant(L, { p: [XM - 0.4, HC + 0.075, 0.26], tient: null }, -1); bocal(L, tr(null, BM, [0, PI, 0], 1.25), T, { lum: 0, etq: ["DIMANCHE", "15 H"], g: 2 }); montre(L, [BM[0], BM[1] + 0.665, BM[2] - 0.02], PI, T, 0.44);
    } else if (p === "mains") { const m = mainsTom(d, T); mainEnfant(L, m.g, 1); mainEnfant(L, m.d, -1); if (m.auto) voiture(L, tr(null, m.auto, [0, PI, 0]), undefined, m.auto[2] * 24, 1.15); for (const q of m.pieces) piece(L, [q.p[0], q.p[1] + 0.065 * (1 - q.k * q.k), q.p[2]], { r: 0.085, cuivre: true, ry: q.p[0] * 9 * q.k, pen: 0.5 * (1 - q.k) }); }
    const bo = (x: number, z: number, c: string, g: number, e_: [string, string?]) => bocal(L, tr(null, [x, HC, z], [0, PI + 0.2 * (g % 2 ? 1 : -1), 0]), T, { c, g, etq: e_ }); if (p === "porte") { bo(0.85, 0.05, OR, 4, ["DIMANCHE", "9 H"]); bo(1.4, 0.0, "#CFE0F0", 5, ["PLUIE"]); }
    poussiere(L, T, { c: [0, 2.4, 3], s: [3, 3.4, 3.4] }, 26, "#CFE0FF", 0.6);
  }
  if (ou === "rayon") {
    if (p === "dimanches") for (const b of BOC) { const t0 = e.c("dimanches") + 0.12 + b.i * Math.min(0.1, 0.055 * (e.fin("dimanches") - e.c("dimanches"))), k = borne((T - t0) / 0.16); if (k <= 0) continue; const s = 1 + 0.22 * Math.sin(PI * k) * (1 - k); bocal(L, tr(null, [b.p[0], b.p[1] + 0.34 * (1 - k) * (1 - k), b.p[2]], [0, 0.12 * Math.sin(b.i * 5), 0], [s, 2 - s, s]), T, { c: OR, g: b.i, etq: ["DIMANCHE", HEURES[b.i % 6]] }); }
    else ronds(L);
    poussiere(L, T, { c: [0.4, 2, 0.4], s: [3.4, 3, 1.8] }, p === "dimanches" ? 20 : 40, "#FFE2B0", 0.75);
  }
  if (ou === "cantine") for (let i = 0; i < 3; i++) vapeur(L, [-1.6 + i * 1.2, 1.5, -1.2], T + i, cam.pos, { n: 3, h: 1.0, r: 0.4, force: 0.16 });
  if (ou === "chambre") {
    const g = or(d, T), s = soir(d, T), f = effetK(d, T); pluieVitre(L, T, g, s); murale(L, d, T);
    if (p === "tirelire" && T >= e.casse) { const q: V3 = [-0.35, 0.05, 1.12]; morceaux(L, q, T - e.casse); centimes(L, q, T - e.casse, 16, 40); }
    if (p === "sousLit") { SOUS.forEach((q, i) => { bocal(L, tr(null, q, [0, 0.3 * Math.sin(i * 3), 0]), T, { lum: 0, sansCouvercle: true, etq: ["DIMANCHE", HEURES[i % 6]], g: i }); }); for (let i = 0; i < 4; i++) couvercle(L, tr(null, [0.5 + i * 0.52, 0.035, -0.66 + 0.1 * (i % 2)], [0, 0, 0])); const l = k01(T, e.souleve - 0.3, e.souleve + 0.1), M = tr(null, [LIT.x + 0.1, LIT.bas + 0.06, LIT.z + LIT.p / 2 + 0.03], [-1.35 * l - 0.03, 0, 0]); for (let i = 0; i < 8; i++) bx(L, [-1.0 + i * 0.3, -0.4, 0.02 * (i % 2)], [0.31, 0.84, 0.05], i % 2 ? "#D8453C" : "#C63B33", "tissu", undefined, M, undefined, N); }
    if (p === "effet") { const o = k01(T, e.c("effet"), e.pop); bocal(L, tr(null, BO, [0, 0.1, 0]), T, { c: OR, lum: 0.35 + 0.65 * f - 0.35 * k01(T, e.palit, e.seul), etq: ["DIMANCHE", "15 H"], ouvert: 0, sansCouvercle: true }); couvercle(L, tr(null, T < e.pop + 0.15 ? [BO[0] + 0.1 * o, 0.6 + 0.24 * o, BO[2]] : [BO[0] - 0.42, 0.085, BO[2] + 0.18], [0, 0, -0.5 * o * (T < e.pop + 0.15 ? 1 : 0)])); braises(L, T, BO, f, 46, 0.8); voiture(L, tr(null, [-0.42 + 0.06 * Math.sin(T * 5.2) * f, 0.05, 1.36], [0, 1.2, 0]), "#3F7FE0", T * 10 * f, 1.05); }
    if (p === "ouverte") { const o = k01(T, e.ouverte - 0.05, e.ouverte + 0.35); bocal(L, tr(null, BO, [0, 0.1, 0]), T, { c: OR, lum: 1.1, etq: ["DIMANCHE", "15 H"], sansCouvercle: true, ruban: "#D8352E" }); couvercle(L, tr(null, [BO[0] - 0.12 * o, mel(0.6, 0.92, o), BO[2] + 0.02], [0.2 * o, 0, 0.35 * o])); braises(L, T, BO, o, 80, 1.1); }
    if (p === "pluie" || p === "joue" || p === "temps") { braises(L, T, BO, 0.9 * (1 - 0.5 * s), 70, 1.5); bocal(L, tr(null, p === "temps" ? [-1.3, 0.05, 1.15] : [0.98, 0.05, 1.32], [0, p === "temps" ? 0.4 : -0.3, 0]), T, { c: OR, lum: 0.9 - 0.5 * s, etq: ["DIMANCHE", "15 H"], sansCouvercle: true, ruban: "#D8352E" }); }
    if (p === "pluie") { const Q: Array<[number, string]> = [[0, "#E8453C"], [0.12, "#F2B23C"], [0.24, "#8A5AD0"], [0.36, "#6CC4A8"]]; for (const [r, c] of Q) { const u = (T * 0.24 + r) % 1, a = u * 2 * PI; voiture(L, tr(null, [-0.35 + 1.28 * Math.sin(a), 0.05, 0.85 + 0.82 * Math.cos(a)], [0, a + PI / 2, 0]), c, T * 14, 0.95); } }
    if (p === "question") { const r = k01(T, e.toi - 0.1, e.toi + 1.1); bocal(L, tr(null, [-1.08, 0.05, 1.22], [0, 0.35, 0]), T, { lum: 0.0, etq: ["DIMANCHE", "15 H"], sansCouvercle: true, ruban: "#D8352E" }); couvercle(L, tr(null, [-0.72, 0.085, 1.5])); voiture(L, tr(null, [mel(0.16, 0.06, r), 0.05, mel(1.22, 2.3, r)], [0, mel(-0.3, -0.12, r), 0]), undefined, r * 40, 1.15); braises(L, T, [-0.2, 0, 0.8], 0.55, 40, 1.6); }
    if (CROQUIS()) for (const q of fantomes(d, T)) { const G = liste(); personnage(G, { ...q.a, style: OR_STYLE(q.a.style) }, T); for (const k of ["b", "c", "s"] as const) for (const x of G[k]) L[k].push({ ...x, k: "lum", c: "#FFC85A", lum: 0.55 + 0.35 * q.k }); for (const x of G.p) L.p.push(x); }
  }
  return L;
}
const OR_STYLE = <S,>(s: S): S => s;
/** Le bocal vedette : l'heure y descend, le couvercle claque, l'étiquette se plaque. */
function bocalStar(L: ListeO, d: Donnees, T: number, p: Plan): void {
  const e = E(d);
  if (p === "claque") {
    const j: V3 = [0.2, HC, 0.22], s = 1.3, f = k01(T, e.c("claque") - 0.12, e.clac), choc = Math.exp(-14 * Math.max(0, T - e.clac)) * (T > e.clac ? 1 : 0), M = tr(null, j, [0, 0, 0], [s * (1 + 0.05 * choc), s * (1 - 0.06 * choc), s]); bocal(L, M, T, { c: OR, sansCouvercle: true, lum: 0 }); montre(L, [j[0], HC + 0.68, j[2] - 0.02], 0.1, T, 0.46, 1, 0.05 * Math.sin(T * 5)); couvercle(L, tr(null, [j[0], HC + 0.55 * s + 0.34 * (1 - f * f), j[2]], [0, 0, 0.3 * (1 - f)], s));
    const k = lisse(borne((T - e.etiq + 0.12) / 0.12)); if (k > 0.02) pq(L, [j[0], HC + 0.3 + 0.12 * (1 - k), j[2] + 0.295 + 0.7 * (1 - k)], [0.6, 0.4125], texEtiquette("DIMANCHE", "15 H"), { rug: 0.85, r: [0, 0, 0.5 * (1 - k) + 0.05 * Math.exp(-12 * Math.max(0, T - e.etiq)) * Math.sin(60 * T)] });
    // « dix euros » : dix pièces s'empilent à côté du bocal, une par une
    for (let i = 0; i < 10; i++) { const a = borne((T - e.pieces - i * 0.045) / 0.1); if (a > 0) piece(L, [0.92 + 0.02 * Math.sin(i * 2.7), HC + 0.025 + 0.047 * i + 0.4 * (1 - a * a), 0.3 + 0.02 * Math.cos(i * 1.9)], { r: 0.15, ry: i, pen: 0.5 * (1 - a) }); }
    return;
  }
  const j = JR, desc = k01(T, e.entre - 0.15, e.bocal), fin = k01(T, e.bocal - 0.05, e.bocal + 0.22), b: V3 = [j[0] + 0.02, mel(HC + 0.78, HC + 0.54, desc), j[2]];
  if (desc < 0.97) montre(L, [b[0], b[1] + 0.02, b[2] + 0.02], 0.05, T, 0.8 * mel(1, 0.34, k01(desc, 0.25, 0.9)), 1, 0.06 * Math.sin(T * 6)); bocal(L, tr(null, j, [0, 0.05, 0]), T, { c: OR, lum: desc, sansCouvercle: true }); couvercle(L, tr(null, [mel(0.34, j[0], fin), HC + mel(0.035, 0.55, fin) + 0.22 * Math.sin(PI * fin), mel(0.3, j[2], fin)]));
}
/** Points très lumineux du plan, pour les halos (Decor.tsx) : [centre, taille, couleur, force]. */
export type Lueur = { p: V3; t: number; c: string; k: number; b?: number };
export function lueurs(d: Donnees, T: number, cam: V3, fov = 0): Lueur[] {
  const R: Lueur[] = [], ou = lieuDe(d, T), p = H.seg(d, T), e = E(d); for (const q of lumDe(ou)) { const v: V3 = [cam[0] - q.p[0], cam[1] - q.p[1], cam[2] - q.p[2]], l = 0.24 / (Math.hypot(...v) || 1); R.push({ p: [q.p[0] + v[0] * l, q.p[1] + v[1] * l, q.p[2] + v[2] * l], t: 0.86, c: q.c, k: 0.46 + 0.1 * Math.sin(T * 1.1 + q.g * 1.7) }); }
  if (["ouvre", "sort", "brille", "alors"].includes(p)) { const A = acteurs(d, T), el = A.find((a) => a.id === "elias"), ho = A.find((a) => a.id === "horloger"); if (el && ho) { const c = coeur(el.sq as never), M = pt(ho.sq.coudeG, [0, -0.55, 0.12]); R.push({ p: c, t: 0.9, c: "#FFC860", k: 0.42 }, { p: [M[0], M[1] - 0.32, M[2] + 0.05], t: 1.9, c: "#FFB84A", k: 0.34, b: 0.5 }); } }
  if (p === "ennui") R.push({ p: [-0.32, HC + 0.35, 0.36], t: 1.0, c: "#86B4FF", k: 0.55 }); if (p === "alors") for (let i = 0; i < 4; i++) R.push({ p: [0.02 + 0.46 * i, HC + 0.35, 0.36 - 0.12 * (i % 2)], t: 1.0, c: ["#86B4FF", "#B8E2FF", OR, "#86B4FF"][i], k: 0.5 });
  if (p === "mains" && mini(fov)) R.push({ p: [BM[0], BM[1] + 0.5, BM[2] - 0.32], t: 1.25, c: "#FFAE2E", k: 0.62, b: 0.5 }); if (p === "claque") R.push({ p: [0.2, HC + 0.46, 0.56], t: 1.5, c: OR, k: 0.55, b: 0.4 }); if (p === "range") R.push({ p: [JR[0], HC + 0.3, JR[2]], t: 1.3, c: OR, k: 0.34 }); if (p === "dimanches") for (const b of BOC) if (T > e.c("dimanches") + 0.2 + b.i * 0.1) R.push({ p: [b.p[0], b.p[1] + 0.27, b.p[2]], t: 0.8, c: OR, k: 0.3 });
  if (p === "rend" || p === "anniv") { const j = dernier(d, T); R.push({ p: [j.p[0], j.p[1] + 0.27, j.p[2]], t: 1.7, c: OR, k: 0.42 * j.k }); }
  const f = effetK(d, T), g = or(d, T); if (f > 0.02) R.push({ p: [BO[0], 0.4, BO[2]], t: 2.0, c: OR, k: 0.4 * f }); if (g > 0.02 && p !== "question") R.push({ p: p === "temps" ? [-1.3, 0.36, 1.15] : p === "ouverte" ? [BO[0], 0.4, BO[2]] : [0.98, 0.36, 1.32], t: 1.9, c: OR, k: 0.36 * g * (1 - 0.5 * soir(d, T)) }); void fen; return R;
}
