/** « Règle n°36 » (regle-laisse) — ce qui bouge : rideaux, boîte à outils, chaises, table, vélo, rideau du garage ; puis la poussière claire (qui s'en va, puis qui revient), les bulles, la vapeur, et la cuisine qui se recolore en cercle. PUR. */
import { CAISSE, MPUP, MV0, PRIS, acteurs, angleBouton, angleCuillere, BASSINE, BOL, bulleTombe, chuteRideau, objetPris, pate, roueChante, unDe, veloPasse, veloTable, XB, ZB } from "./acteurs";
import { melC, terne } from "./couleurs";
import { ARM, BANC, CHD, E, FEN, GAB, H, HC, HT, MAM, MINI, OUTILS, OUVZ, PAN, PI, alea, borne, efface, fen, k01, lisse, mel, planDe, rayon, solRue, type Donnees, type V3 } from "./histoire";
import { SOURCES, etabli, laCuisine } from "./lieux";
import { B, S, TU, Y, assiette, bol, boiteOutils, bouton, bulle, creux, cuillere, gateau, m3, marteau, pain, panneau, rouleau, tasse, tournevis, velo, type Sq } from "./objets";
import { banc, bx, chaise, eclats, liste, poussiere, repere, suspension, vapeur, type ListeO } from "./outils";
import { pt, tr } from "../fleurs/poses";

type Cam = { pos: V3; look: V3; fov: number };
/** Une miniature se reconnaît à son ouverture en « ,07 ». */
export const miniature = (cam: Cam): boolean => Math.abs((cam.fov % 1) - 0.07) < 1e-6;
export function sujets(_d: Donnees, _T: number): Array<{ id: string; boites: Array<{ c: V3; h: V3 }> }> { return []; }
const frac = (x: number): number => x - Math.floor(x);

// ------------------------------------------------------------------ La cuisine qui se recolore
const C0: V3 = [0, 1.4, -0.9];
type Prep = Array<{ q: ListeO["b"][number]; d: number; g: string }>;
let prep: { b: Prep; c: Prep; s: Prep } | null = null;
const dist = (e: ArrayLike<number>): number => Math.hypot(e[12] - C0[0], e[13] - C0[1], e[14] - C0[2]);
/** 1 = en couleurs à cette distance. */
const vif = (r: number, dd: number): number => lisse(borne((r - dd) / 0.8 + 0.5));
function vague(L: ListeO, r: number): void {
  if (!prep) { const X = laCuisine(), f = (l: ListeO["b"]): Prep => l.map((q) => ({ q, d: dist(q.m.elements), g: terne(q.c) })); prep = { b: f(X.b), c: f(X.c), s: f(X.s) }; }
  const g = (P: Prep, o: ListeO["b"]) => { for (const { q, d, g: t } of P) { const k = vif(r, d); o.push(q.k === "lum" ? { ...q, c: melC(t, q.c, k), lum: (q.lum ?? 1.6) * mel(0.62, 1, k) } : { ...q, c: melC(t, q.c, k) }); } }; g(prep.b, L.b); g(prep.c, L.c); g(prep.s, L.s);
}
/** Couleur d'un objet posé en `p` selon le lieu. */
const nuancier = (d: Donnees, T: number, ou: string) => { const r = ou === "vague" ? rayon(d, T) : 0; return (c: string, p: V3): string => (ou === "terne" ? terne(c) : ou === "vague" ? melC(terne(c), c, vif(r, Math.hypot(p[0] - C0[0], p[1] - C0[1], p[2] - C0[2]))) : c); };

// ------------------------------------------------------------------ Objets mobiles
/** Un pan de rideau à plis, tombé de `k` (0..1) depuis la tringle. */
function rideau(L: ListeO, x0: number, x1: number, k: number, T: number, c: (c: string, p: V3) => string): void {
  const n = 6, w = (x1 - x0) / n, haut = FEN[1] + 1.36, l = 2.95 * k, z = FEN[2] + 0.34; for (let i = 0; i < n; i++) { const x = x0 + (i + 0.5) * w, q = i % 2 ? 0.05 : -0.02, b = 0.02 * Math.sin(T * 1.6 + i * 0.9) * k, p: V3 = [x, haut - l / 2, z + q]; B(L, p, [Math.abs(w) + 0.02, l, 0.09], c(i % 2 ? "#F0603E" : "#D94A30", p), "tissu", null, [b, 0, 0]); for (let j = 0; j < 4; j++) { const y = haut - 0.35 - j * 0.68; if (y < haut - l + 0.12) break; S(L, [x, y, z + q + 0.05], [0.13, 0.13, 0.02], c("#FFE9A8", p), "sans"); } B(L, [x, haut - l + 0.04, z + q + 0.012], [Math.abs(w) + 0.022, 0.09, 0.1], c("#FFE0A0", p), "tissu"); Y(L, [x, haut + 0.06, z - 0.03], [0.14, 0.05, 0.14], "#F2C24A", "metal", null, [0, 0, PI / 2]); }
  if (k < 0.5) Y(L, [(x0 + x1) / 2, haut - l - 0.02, z], [0.3 * (1 - k), Math.abs(x1 - x0), 0.3 * (1 - k)], c("#D94A30", [x0, haut, z]), "tissu", null, [0, 0, PI / 2]);
}
const COUSSIN = "#2F8C98";
/** Où sont les deux chaises de la cuisine (0 = mamie, 1 = Gabin) selon le plan. */
function chaises(L: ListeO, pl: string, c: (c: string, p: V3) => string): void {
  const pose = (p: V3, ry: number) => chaise(L, repere(p, ry), HC, c("#A8703E", p), "bois", c(COUSSIN, p)), assise = ["tasse", "cuillere", "compte", "ans80", "gentil", "voisin", "dimanche", "rien", "pardon", "merci", "velo", "jypas", "montres", "undoigt", "cambouis", "deux", "dix", "mini2"], gab = ["tasse", "cuillere", "compte", "dimanche", "rien", "pardon", "merci"];
  if (pl === "mini1") { pose([0.42, 0, -1.2], -0.14); return; }
  if (assise.includes(pl)) pose(MAM.p, 0); else if (pl === "aidait" || pl === "effacait") pose(CHD, 0); else pose([-3.4, 0, -2.9], 0.7); if (gab.includes(pl)) pose(GAB.p, GAB.ry); else if (pl !== "ans80" && pl !== "voisin") pose([3.55, 0, -2.9], -0.7);
}
/** Ce qui est posé sur la table, plan par plan. */
function surTable(L: ListeO, d: Donnees, T: number, pl: string, c: (c: string, p: V3) => string): void {
  const e = T >= MINI ? null : E(d), at = (x: number, z: number, ry = 0, s = 1) => tr(null, [x, HT + 0.02, z], [0, ry, 0], s), fleurs = (x: number, z: number) => { Y(L, [x, HT + 0.2, z], [0.24, 0.38, 0.24], c("#5A8AE0", [x, 1.2, z]), "lisse"); for (let i = 0; i < 9; i++) { const a = i * 0.7, r = 0.05 + 0.13 * (i % 3) / 2, h = HT + 0.56 + 0.08 * (i % 3); TU(L, null, [x, HT + 0.36, z], [x + r * Math.sin(a), h, z + r * Math.cos(a)], 0.025, c("#4E9A46", [x, 1.2, z]), "mat"); S(L, [x + r * Math.sin(a), h + 0.03, z + r * Math.cos(a)], [0.13, 0.11, 0.13], c(["#F2C24A", "#F6F2E4", "#E8407A"][i % 3], [x, 1.2, z]), "mat"); } };
  switch (pl) {
    case "tasse": case "cuillere": case "compte": case "mini1": case "mini2": {
      if (pl !== "mini2") { const p = pl === "mini1" ? ([-0.9, HT, 0.25] as V3) : BOL, a = angleCuillere(T); bol(L, p, "#3F8FE0", "#8A5230", 0.26); cuillere(L, tr(null, [p[0] + 0.07 * Math.sin(a), p[1] + 0.17, p[2] + 0.07 * Math.cos(a)], [0.2 * Math.cos(a), 0, -0.2 * Math.sin(a)], 0.95)); }
      assiette(L, at(1.02, 0.12)); pain(L, at(1.0, 0.12, 0.3, 0.72)); fleurs(-1.08, 0.22); if (pl !== "mini1" && pl !== "mini2") { Y(L, [0.42, HT + 0.14, 0.36], [0.24, 0.25, 0.24], "#C2304A", "lisse"); Y(L, [0.42, HT + 0.29, 0.36], [0.26, 0.07, 0.26], "#FFF1D2", "tissu"); } return; }
    case "savait": case "tante": { const plat = pl === "tante" ? 1 : 0; S(L, [-0.05, HT + 0.05 + 0.05 * (1 - plat), -0.1], [0.75 + 0.35 * plat, 0.13 + 0.12 * (1 - plat), 0.5 + 0.1 * plat], "#F8E8C4", "papier"); for (let i = 0; i < 14; i++) B(L, [-0.7 + 1.4 * alea(i), HT + 0.021, -0.35 + 0.7 * alea(i * 3)], [0.16 * alea(i * 5) + 0.05, 0.008, 0.1], "#FFFFFF", "papier", null, [0, i, 0]); bol(L, [-1.05, HT, 0.25], "#F2A92A", "#FFFFFF", 0.24); fleurs(-1.16, -0.35 + 0.0 * plat); return; }
    case "pain": { const q = pate(d, T), sq = q.sq; S(L, [0, HT + 0.13 + q.y, -0.5 + 0.16], [0.86 + 0.26 * sq, 0.3 - 0.11 * sq + 0.06 * (q.y > 0.05 ? 1 : 0), 0.6 + 0.16 * sq], "#F8E8C4", "papier"); for (let i = 0; i < 22; i++) B(L, [-0.8 + 1.6 * alea(i), HT + 0.022, -0.62 + 1.1 * alea(i * 3)], [0.2 * alea(i * 5) + 0.06, 0.01, 0.13], "#FFFFFF", "papier", null, [0, i, 0]); bol(L, [-1.08, HT, 0.05], "#F2A92A", "#FFFFFF", 0.24); pain(L, at(1.02, 0.0, 0.3)); pain(L, at(0.98, 0.42, -0.2, 0.9)); return; }
    case "ans80": { gateau(L, [0, HT + 0.02, -0.02], T, 1 - k01(T, e!.souffle, e!.souffle + 0.22)); assiette(L, at(-1.08, 0.36)); assiette(L, at(1.08, 0.36)); return; }
    case "gentil": { PRIS.forEach(([nom], i) => { const o = objetPris(d, T, i), vit = 0.02 * Math.sin(T * 9 + i) * (1 - o.k), M = tr(null, [o.p[0] + vit, o.p[1], o.p[2]], [0, 0.2 * i, 0.2 * o.k]); if (Math.abs(o.p[0]) > 4) return; if (nom === "rouleau") rouleau(L, M); else if (nom === "pain") pain(L, M, 0.95); else if (nom === "marteau") marteau(L, tr(M, [0, 0, 0], [0, 0, 1.45])); else { Y(L, [0, 0.02, 0], [0.56, 0.05, 0.56], "#D8A264", "bois", M, [0.35, 0, 0]); Y(L, [0, 0.035, 0.005], [0.48, 0.05, 0.48], "#FFFDF4", "tissu", M, [0.35, 0, 0]); for (let k = 0; k < 5; k++) S(L, [0.13 * Math.sin(k * 1.26), 0.07 - 0.045 * Math.cos(k * 1.26), 0.02 + 0.12 * Math.cos(k * 1.26)], [0.1, 0.03, 0.1], "#E8407A", "tissu", M); } }); return; }
    case "voisin": { B(L, [-0.42, HT + 0.12, -0.32], [0.5, 0.2, 0.32], "#7A4AB0", "lisse"); for (let i = 0; i < 4; i++) Y(L, [-0.57 + i * 0.1, HT + 0.23, -0.32], [0.06, 0.03, 0.06], "#F2C24A", "metal"); fleurs(-1.12, 0.35); return; }
    case "vaisselle": { const [x, y, z] = BASSINE; Y(L, [x, y + 0.13, z], [0.98, 0.24, 0.72], c("#4E9ED0", BASSINE), "tole"); Y(L, [x, y + 0.245, z], [1.04, 0.05, 0.78], c("#FFFDF4", BASSINE), "tole"); for (let i = 0; i < 26; i++) S(L, [x + 0.42 * (alea(i) * 2 - 1) * 0.9, y + 0.27 + 0.06 * alea(i * 3) + 0.01 * Math.sin(T * 5 + i), z + 0.3 * (alea(i * 7) * 2 - 1) * 0.85], [0.13 + 0.09 * alea(i * 9), 0.11, 0.13 + 0.09 * alea(i * 2)], "#F4FCFF", "lisse"); for (let i = 0; i < 3; i++) assiette(L, tr(null, [1.05, HT + 0.03 + 0.06 * i, 0.15], undefined, 1)); return; }
    case "dimanche": case "rien": case "pardon": case "merci": { fleurs(-1.05, 0.28); assiette(L, at(-0.55, 0.12), c("#FFFDF4", [0, 1, 0])); assiette(L, at(0.42, 0.34), c("#FFFDF4", [0, 1, 0])); S(L, [0.42, HT + 0.13, 0.34], [0.3, 0.14, 0.24], c("#C9803A", [0, 1, 0]), "papier"); return; }
    case "velo": case "jypas": case "montres": case "undoigt": case "cambouis": case "deux": case "dix": case "tiens": case "non": {
      // poussée d'un revers de bras, la vaisselle reste entassée au bout de la table
      const k = pl === "velo" ? k01(T, e!.pousse, e!.pousse + 0.5) : 1, x = (a: number, b: number) => mel(a, b, k), y = 0.02 * Math.sin(T * 24) * fen(T, e!.pousse, e!.pousse + 0.1, e!.pousse + 0.5, e!.pousse + 0.8), w = (p: V3) => (q: string) => c(q, p); const A: V3 = [x(-0.55, -1.16), HT + 0.02, x(0.12, 0.08)], F: V3 = [x(0.42, -1.12), HT + 0.02 + 0.08 * k, x(0.34, 0.02)]; assiette(L, tr(null, A, [0, 0, y]), w(A)("#FFFDF4")); assiette(L, tr(null, F, [0, 0, -y + 0.05 * k]), w(F)("#FFFDF4")); fleurs(x(-1.05, -1.2), x(0.28, 0.5)); return; }
    default: return;
  }
}
/** Le rideau de fer du garage, levé de `k`. */
function tole(L: ListeO, k: number): void { const bas = 4.45 * k; for (let i = 0; i < 20; i++) { const y = bas + 0.115 + i * 0.23; if (y > 4.62) break; B(L, [0, y, OUVZ - 0.1 + (i % 2 ? 0.012 : 0)], [6.1, 0.215, 0.07], i % 2 ? "#4F8FB8" : "#3F7FA8", "tole"); } if (k < 0.99) { B(L, [0, bas + 0.05, OUVZ - 0.06], [6.1, 0.12, 0.12], "#F2C24A", "tole"); for (const x of [-0.5, 0.5]) B(L, [x, bas + 0.16, OUVZ], [0.3, 0.08, 0.1], "#2A3A48", "metal"); } }
const memoM = new Map<string, ListeO>();
export function mobile(d: Donnees, T: number, ou: string): ListeO {
  const pl = planDe(d, T) as string, L = liste(), e = E(d), c = nuancier(d, T, ou); void memoM;
  if (ou === "cuisine" || ou === "terne" || ou === "vague") {
    if (ou === "vague") vague(L, rayon(d, T));
    chaises(L, pl, c); const k = chuteRideau(d, T); rideau(L, FEN[0] - 1.42, FEN[0] - 0.62, k, T, c); rideau(L, FEN[0] + 1.42, FEN[0] + 0.62, k, T + 2, c);
    // la boîte à outils : au pied de l'armoire du temps où elle réparait tout, en haut depuis que le voisin l'a rangée
    const rouge = (M: ReturnType<typeof tr>, o: number) => { const X = liste(); boiteOutils(X, M, o); const p: V3 = [M.elements[12], M.elements[13], M.elements[14]]; for (const q of ["b", "c", "s"] as const) for (const u of X[q]) L[q].push({ ...u, c: c(u.c, p) }); };
    if (["savait", "pain", "rideaux", "ans80", "gentil", "tante"].includes(pl)) rouge(tr(null, [ARM[0] - 0.1, 0, ARM[2] + 0.85], [0, 0.15, 0]), 0); else if (pl !== "voisin") { const o = pl === "dix" ? (T < e.boite ? 0 : 1 - Math.exp(-(T - e.boite) / 0.07) * Math.cos((T - e.boite) * 20)) : pl === "tiens" || pl === "non" ? 1 : 0, sec = pl === "dix" ? 0.05 * Math.sin((T - e.boite) * 40) * Math.exp(-Math.max(0, T - e.boite) / 0.16) * (T > e.boite ? 1 : 0) : 0; rouge(tr(null, [OUTILS[0], OUTILS[1] + Math.abs(sec), OUTILS[2]], [0, 0.1, sec]), o); }
    surTable(L, d, T, pl, c); suspension(L, [0.1, 4.35, -0.3], 11, c("#F2A92A", [0, 4.3, 0]), 1, 0.012 * Math.sin(T * 1.2));
    const M = veloTable(d, T); if (M) { const u = Math.max(0, T - e.levee), a = 15 * (1 - Math.exp(-u / 3.2)) + u * 0.35; velo(L, M, { av: -a, ar: -a * 0.35, ped: 0.8, guidon: 0.28, chaine: 1, pend: [0.0, -0.75, 0.1] }); }
    return L;
  }
  if (ou === "rue") {
    if (pl === "panneau" || pl === "demain") panneau(L, PAN, pl === "demain" ? PI * (1 - k01(T, e.tournePan, e.tournePan + 0.55)) + PI + 0.08 * Math.sin(T * 3) * k01(T, e.tournePan + 0.5, e.tournePan + 0.7) * (1 - k01(T, e.tournePan + 0.7, e.tournePan + 2)) : 0.03 * Math.sin(T * 1.7), { demain: 1 }); else if (["laisse1", "laisse2", "tesmains"].includes(pl)) panneau(L, [-2.9, solRue(0, -4.6), -4.6], 0.3);
    if (pl === "rue") { bx(L, [CAISSE[0], 0.21, CAISSE[2]], [0.66, 0.42, 0.5], "#D8A264", "bois", undefined, null, undefined, "caisse"); for (const y of [0.12, 0.3]) B(L, [CAISSE[0], y, CAISSE[2] + 0.255], [0.6, 0.07, 0.02], "#A8703E", "bois"); }
    return L;
  }
  // le garage
  if (pl === "lendemain") { tole(L, k01(T, e.leve, e.q("lendemain", 0.6))); for (const [x, q] of [[-2.32, 1], [-2.4, -1]]) for (let i = 0; i < 22; i++) { const y = 0.7 + frac(i / 22 + q * T * 0.35) * 4.0; S(L, [x, y, OUVZ + 2.1], [0.07, 0.12, 0.05], "#D8DEE8", "metal"); } } else tole(L, 0.995);
  if (pl === "abonne") { etabli(L, [0, 0, 0.55], 3.2); bouton(L, MPUP, angleBouton(d, T), k01(T, e.visse, e.visse + 0.42)); }
  if (pl === "velo0") { bx(L, [0.25, 0.21, -0.15], [0.72, 0.42, 0.6], "#D8703E", "bois", undefined, null, undefined, "tabouret"); velo(L, MV0, { av: roueChante(d, T), ar: 0.4, ped: 0.6, chaine: 0 }); }
  if (pl === "question") { banc(L, repere(BANC, 0), 2.7, "#C8894A", HC); const V = veloPasse(d, T); velo(L, V.M, { av: V.roue, ar: V.roue, ped: V.ped, chaine: 0 }); }
  if (pl === "lendemain" || pl === "question") boiteOutils(L, tr(null, pl === "question" ? [1.95, 0, 1.0] : [2.2, 0, 0.6], [0, -0.3, 0]), 1);
  return L;
}

// ------------------------------------------------------------------ La poussière claire
const CLAIR = ["#FFF6DE", "#FFEEC4", "#FFFFFF"];
const grain = (L: ListeO, p: V3, e: number, i: number, lum = 1.0): void => { if (e > 0.006) B(L, p, [e, e, e], CLAIR[i % 3], "lum", null, [i, i * 2.1, 0], lum); };
/** Un souffle : la poussière quitte la main, monte, s'éparpille et disparaît. */
/** Vers l'extérieur du corps : jamais devant le visage. */
const DEHORS = (s: "g" | "d"): V3 => [s === "g" ? 0.62 : -0.62, 0.34, 0.3];
function souffle(L: ListeO, p: V3, T: number, t0: number, o: { n?: number; g?: number; dir?: V3; duree?: number; e?: number } = {}): void {
  const D = o.duree ?? 1.1, u0 = (T - t0) / D; if (u0 <= 0 || u0 >= 1.25) return; const v = o.dir ?? [0.35, 0.6, 0.15];
  for (let i = 0; i < (o.n ?? 34); i++) { const g = (o.g ?? 0) + i, u = u0 - 0.25 * alea(g * 9); if (u <= 0 || u >= 1) continue; const a = alea(g * 3) * 2 * PI, r = (0.1 + 0.5 * alea(g * 5)) * (1 - (1 - u) ** 2); grain(L, [p[0] + v[0] * u + r * Math.cos(a) + 0.05 * Math.sin(T * 4 + g), p[1] + v[1] * u + 0.55 * r * Math.sin(a) + 0.12 * u, p[2] + v[2] * u + r * 0.6 * Math.sin(a + 1)], (o.e ?? 0.055) * (0.5 + 0.8 * alea(g * 7)) * Math.min(1, u * 8) * (1 - u) ** 0.7, g); }
}
/** Un filet continu qui part des doigts (`k` 0..1). */
function filet(L: ListeO, sq: Sq, cote: "g" | "d", T: number, k: number, n = 12, g = 0): void { if (k < 0.03) return; const K = cote === "g" ? sq.coudeG : sq.coudeD; for (let i = 0; i < n; i++) { const u = frac(T * 0.55 + alea(g + i * 3)), a = alea(g + i * 7), b = pt(K, [(a - 0.5) * 0.3, -0.6 - 0.14 * alea(g + i * 5), 0.06]); grain(L, [b[0] + (cote === "g" ? 1 : -1) * (0.16 + 0.3 * a) * u + 0.05 * Math.sin(T * 2.4 + i * 2 + u * 4), b[1] + 0.4 * u, b[2] + 0.1 * u * Math.cos(i * 2)], 0.034 * k * (0.6 + 0.8 * a) * Math.min(1, u * 7) * (1 - u), g + i); } }
/** Tout revient : du four, de la machine à coudre, des rideaux, de la fenêtre. */
function retour(L: ListeO, d: Donnees, T: number, sq: Sq): void {
  const e = E(d), a = e.c("undoigt") - 0.1, b = e.dix + 0.12, N0 = 130, G = creux(sq, "g", [0, 0, 0.0]), R = creux(sq, "d", [0, 0, 0.0]);
  for (let s = 0; s < SOURCES.length; s++) for (let i = 0; i < N0; i++) {
    const g = s * 400 + i, v = (i + alea(g)) / N0, dur = 0.72 + 0.35 * alea(g * 3), t0 = a + (b - a) * v ** 0.8, u = (T - t0) / dur; if (u <= 0 || u >= 1) continue;
    const S0 = SOURCES[s], but = T > e.dix - 0.2 && i % 2 ? G : R, q = lisse(u), h = Math.sin(PI * u), an = alea(g * 5) * 2 * PI, sp = (1 - q) * 0.32 + 0.05; const p = m3([S0[0] + 0.6 * (alea(g * 7) - 0.5), S0[1] + 0.35 * (alea(g * 9) - 0.5), S0[2]], but, q);
    grain(L, [p[0] + sp * Math.cos(an + u * 5) + 0.3 * h * Math.sin(s * 2 + 1), p[1] + 0.55 * h + sp * 0.7 * Math.sin(an + u * 5), p[2] + sp * 0.5 * Math.sin(an)], (0.03 + 0.032 * alea(g * 11)) * Math.min(1, u * 6) * Math.min(1, (1 - u) * 5), g, 1.05);
  }
  // l'anneau de grains qui pousse les couleurs devant lui
  const r = rayon(d, T); if (T > e.dix && r < 11) for (let i = 0; i < 150; i++) { const an = alea(i * 3) * 2 * PI, y = 0.08 + 3.6 * alea(i * 5), rr = Math.sqrt(Math.max(0, r * r - (y - C0[1]) ** 2)) + 0.5 * (alea(i * 7) - 0.5), x = C0[0] + rr * Math.sin(an), z = C0[2] + rr * Math.cos(an); if (Math.abs(x) > 5 || z < -4.7 || z > 2.6) continue; grain(L, [x, y, z], 0.05 * (0.5 + alea(i)) * (1 - r / 11), i, 1.05); }
}
const versCam = (p: V3, cam: Cam): number => Math.atan2(cam.pos[0] - p[0], cam.pos[2] - p[2]);
/** Une bulle « LAISSE… » au-dessus de celui qui la dit. */
function dite(L: ListeO, sq: Sq, T: number, t0: number, fin: number, cam: Cam, texte = "LAISSE…", l = 1.25, dx = 0, dy = 0.42): void { const k = k01(T, t0 - 0.06, t0 + 0.14) * (1 - k01(T, fin - 0.2, fin)); if (k < 0.03) return; const h = pt(sq.tete, [0, 1.0, 0]), p: V3 = [h[0] + dx, h[1] + dy, h[2] + 0.1]; bulle(L, tr(null, p, [0, versCam(p, cam) * 0.8, 0.04 * Math.sin(T * 5)], 0.4 + 0.6 * k), texte, l); }

export function effets(d: Donnees, T: number, cam: Cam, ou: string): ListeO {
  const L = liste(), pl = planDe(d, T) as string, e = E(d), dedans = ou !== "rue" && ou !== "garage", mam = unDe(d, "mamie", T), fin = T >= MINI ? 0 : e.fc(pl as never);
  if (dedans) { poussiere(L, T, { c: [-1.2, 2.6, -2.2], s: [5.0, 3.0, 2.6] }, 26, "#FFE8C0", ou === "terne" ? 0.55 : 0.85); if (T < MINI && ["tasse", "cuillere", "compte"].includes(pl)) vapeur(L, [BOL[0], HT + 0.26, BOL[2]], T, cam.pos, { n: 4, h: 0.55, r: 0.2, force: 0.22 }); }
  // la vapeur de la tasse
  if (mam && (pl === "tasse" || pl === "cuillere" || pl === "compte")) { const h = creux(mam.sq, "g", [0, 0, 0.1]); vapeur(L, [h[0] - 0.1, h[1] + 0.24, h[2] + 0.02], T, cam.pos, { n: 5, h: 0.62, r: 0.22, force: 0.36 }); }
  // les mains de mamie s'en vont : filet continu, et un souffle à chaque chose qu'on lui prend
  if (mam && T < MINI && !["savait", "pain", "rideaux", "velo0", "ans80", "undoigt", "cambouis", "deux", "dix", "tiens", "non", "lendemain", "abonne", "question"].includes(pl)) {
    const kg = efface(d, T, "g"), kd = efface(d, T, "d"), f = (k: number) => (k > 0.02 ? 0.35 + 0.65 * Math.sin(PI * Math.min(1, k)) : 0); filet(L, mam.sq, "g", T, f(kg), 12, 0); filet(L, mam.sq, "d", T, f(kd), 12, 60);
    for (const [i, t0] of [...e.v, e.prendT, e.prendV, e.prendC, e.prendA, e.bouton].entries()) if (T > t0 && T < t0 + 1.4 && t0 >= e.c(pl as never) - 0.05) for (const s of ["g", "d"] as const) souffle(L, creux(mam.sq, s), T, t0 + 0.05, { n: pl === "gentil" ? 26 : pl === "vaisselle" ? 22 : 34, g: i * 90 + (s === "g" ? 0 : 40), duree: pl === "gentil" ? 0.6 : 1.15, dir: pl === "vaisselle" ? [s === "g" ? 0.8 : -0.8, -0.12, 0.6] : DEHORS(s) });
    if (pl === "tasse") souffle(L, creux(mam.sq, "g"), T, -0.35, { n: 30, g: 700, duree: 1.3 });
  }
  switch (pl) {
    case "laisse1": case "laisse2": { const D: Array<[string, string, number, number]> = pl === "laisse1" ? [["dame", "jeune", e.l1, 0]] : [["va", "vb", e.l2, 0], ["wa", "wb", e.l3, 200]]; for (const [a, b, t0, g] of D) { const A = unDe(d, a, T), Bq = unDe(d, b, T); if (A) souffle(L, creux(A.sq, "g"), T, t0 + 0.12, { n: 46, g, e: 0.062, duree: 1.2, dir: [0.1, 0.35, 0.6] }); if (Bq) dite(L, Bq.sq, T, t0, fin + 1, cam, "LAISSE…", pl === "laisse1" ? 1.35 : 1.15); } return L; }
    case "tesmains": { const A = unDe(d, "dame", T); if (A) for (const s of ["g", "d"] as const) { filet(L, A.sq, s, T, 1, 22, s === "g" ? 0 : 50); souffle(L, creux(A.sq, s), T, e.regardeMains, { n: 44, g: s === "g" ? 300 : 360, duree: 1.3, dir: DEHORS(s) }); } return L; }
    case "savait": case "pain": case "rideaux": case "velo0": { poussiere(L, T, { c: [0, 2.4, -0.4], s: [5, 3.6, 3.4] }, 40, "#FFD890", 1.0); if (pl === "pain") { const n = T - e.claque; if (n > 0) for (let i = 0; i < 90; i++) { const a = alea(i * 3) * 2 * PI, v = 0.7 + 1.5 * alea(i * 7), u = n / (0.5 + 0.5 * alea(i * 5)); if (u >= 1) continue; const r = 0.45 + v * (1 - Math.exp(-n * 4)) * 0.6; B(L, [r * Math.cos(a), HT + 0.08 + (0.9 * v * n - 1.6 * n * n) * 0.7 + 0.03, -0.34 + r * 0.6 * Math.sin(a)], [0.07 * (1 - u), 0.07 * (1 - u), 0.07 * (1 - u)], "#FFFDF4", "papier", null, [i, i, 0]); } } if (pl === "rideaux") { const n = T - e.tombe - 0.2; if (n > 0) for (let i = 0; i < 40; i++) { const u = n / (0.5 + 0.6 * alea(i * 5)); if (u < 1) grain(L, [FEN[0] + 2.8 * (alea(i) - 0.5), 1.7 + 0.5 * alea(i * 3) + 0.5 * u, FEN[2] + 0.6 + 0.7 * u * alea(i * 9)], 0.05 * (1 - u), i, 0.95); } } return L; }
    case "ans80": { const u = T - e.souffle; if (u > 0) for (let i = 0; i < 6; i++) vapeur(L, [-0.3 + 0.12 * i, HT + 0.66, 0.05 * (i % 2)], T + i, cam.pos, { n: 2, h: 0.5, r: 0.1, force: 0.2 * k01(u, 0, 0.2) * (1 - k01(u, 0.7, 1.4)) }); if (u > 0) eclats(L, T, e.souffle + 0.28, [0, 3.0, -1.5], { n: 46, v: 2.6, dir: [0, 0.9, 0.3], c: ["#F2C24A", "#E8407A", "#3F8FE0", "#6AB04A", "#FFFFFF"], k: "papier", e: 0.1, sol: 0, g: 20 }); return L; }
    case "tante": { const A = unDe(d, "tante", T); if (A) dite(L, A.sq, T, e.prendT - 0.38, fin + 1, cam, "LAISSE…", 1.25, 0.1); return L; }
    case "voisin": { const A = unDe(d, "voisin", T); if (A) dite(L, A.sq, T, e.prendV - 0.2, e.tourneV + 0.2, cam, "LAISSE…", 1.25, 0.2); return L; }
    case "rien": { const G = unDe(d, "gabin", T); if (G) souffle(L, creux(G.sq, "d"), T, e.vide + 0.12, { n: 26, g: 500, duree: 1.4, dir: [-0.1, 0.4, 0.05], e: 0.03 }); return L; }
    case "pardon": case "merci": { const a = bulleTombe(T, e.pardon, e.pose1, XB[0], -1); if (a) bulle(L, a.M, "PARDON", 1.05); if (pl === "merci") { const b = bulleTombe(T, e.merci, e.pose2, XB[1], 1); if (b) bulle(L, b.M, "MERCI", 1.0, "#FFF1D2"); } for (const [t0, x] of [[e.pose1, XB[0]], [e.pose2, XB[1]]]) { const u = (T - t0) / 0.5; if (u > 0 && u < 1) for (let i = 0; i < 16; i++) { const an = i * 0.39; grain(L, [x + (0.6 + 0.5 * u) * Math.cos(an), 0.05 + 0.12 * u, ZB + (0.35 + 0.35 * u) * Math.sin(an)], 0.05 * (1 - u), i, 0.7); } } return L; }
    case "undoigt": case "cambouis": case "deux": case "dix": { if (mam) retour(L, d, T, mam.sq); return L; }
    case "mini1": { const M = tr(null, [-0.33, 1.84, 0.6], [0.1, 0.35, -0.12], 1.2); tasse(L, M, "#E2503A", { s: 1 }); vapeur(L, [-0.35, 2.32, 0.58], 201, cam.pos, { n: 6, h: 0.8, r: 0.3, force: 0.4 }); for (let i = 0; i < 60; i++) { const a = 1.2 + alea(i * 3) * 4.4, r = 0.28 + 0.4 * alea(i * 5); grain(L, [-0.4 + r * Math.cos(a), 1.86 + r * 0.8 * Math.sin(a), 0.5 + 0.2 * alea(i)], 0.035 * (0.5 + alea(i * 7)), i); } return L; }
    case "mini2": { if (mam) for (const s of ["g", "d"] as const) { for (let q = 0; q < 3; q++) filet(L, mam.sq, s, T + q * 0.31, 1, 26, (s === "g" ? 0 : 200) + q * 60); souffle(L, creux(mam.sq, s), T, T - 0.5, { n: 60, g: s === "g" ? 900 : 1000, e: 0.05, dir: [s === "g" ? 0.6 : -0.6, 0.6, 0] }); } return L; }
    default: return L;
  }
}
void acteurs; void GAB; void H; void tournevis;
