/**
 * LE CIMETIÈRE ENTIER et la colline, les mêmes pour les cinq lieux. PUR. Mode d'emploi en tête de `commun.ts`.
 *   cimetiere({ saison, fosses, … })          décor FIXE, gardé en mémoire (un objet par réglage) : à renvoyer (ou à `fondre`) dans `fixe(ou)`.
 *   cloches(L, T, { sauf, vent })             les cent cloches, muettes, qui bougent un peu dans le vent : dans `effets` ou `mobile`. `sauf` = celles qui sonnent.
 *   sonne(L, "maman", T, t0, t1, cam)         UNE cloche qui sonne de t0 à t1 : balancement, onde dorée, puis l'onde qui se pose au sol. La même partout.
 *   terre(L, "maman", k, T, remue)            la terre d'une fosse : k = 0 ouverte, 1 refermée ; une seule fonction. `remue` 0..1 = elle bouillonne, les mottes sautent.
 */
import { arbre, banc, maison, nuance, repere } from "../atelier/decors";
import { bx, cy, liste, pq, sp, tube, type Fam, type ListeO } from "../atelier/dessin";
import { PI, alea, borne, k01, lisse, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import { ALLEES, ARBRES, ARCHE, BANC, CABANE, CHAP, CYPRES, ENC, E_TOMBE, FOSSES, LANTERNES, MAISON_MAMAN, PANNEAU, PANNEAU_MAIN, RY_BANC, RY_MAISON, TOMBES, TOMBE, VITRAIL, VITRAIL_DOS, Y_VILLAGE, Z_BAS, Z_PENTE, Z_RAIDE, arceauDe, centreCloche, hCloche, tasDe, xChemin, ySol, type IdFosse, type Tombe } from "./monde";
import { RATIO_ARCHE, RATIO_MAIN, RATIO_PETITE, RATIO_REGLE, texArche, texBrume, texHalo, texHaloOr, texLierre, texMain, texOnde, texPetite, texPierre, texPoussiere, texRegle, texVitrail } from "./toile";

export type Saison = "automne" | "hiver" | "printemps" | "ete";
/** Couleurs du film. */
export const FER = "#2A2624", BRONZE = "#C08A3C", TERRE = "#5A3E28", TERRE2 = "#4A3220", PIERRE = "#A29A8C", PIERRE2 = "#857D70", GRAVIER = "#C2B699", BOIS = "#7A5636", OR = "#FFD27A";
const PIERRES = ["#B4AEA2", "#9C968C", "#C4BEB0", "#8E8A82", "#AAA498", "#B2AA9A"];
const PAL: Record<Saison, { h: [string, string]; pre: string; f: string[]; k: Fam; haies: string }> = {
  automne: { h: ["#8A9148", "#959748"], pre: "#8E954C", f: ["#CF7A30", "#DE9A3E", "#B0502C"], k: "herbe", haies: "#5E6E36" },
  hiver: { h: ["#EEF3F8", "#E6EDF4"], pre: "#EDF2F8", f: ["#EDF2F8"], k: "neige", haies: "#D8E2EA" },
  printemps: { h: ["#86B850", "#90C058"], pre: "#8ABC54", f: ["#F6C2D0", "#F2AABE", "#FBDCE4"], k: "herbe", haies: "#5E9A42" },
  ete: { h: ["#A3AF4C", "#ACB450"], pre: "#B4B456", f: ["#4E8E3E", "#5C9A44", "#437E38"], k: "herbe", haies: "#4E8238" },
};
const bouts = (a: number, b: number, pas: number): Array<[number, number]> => { const n = Math.max(1, Math.round((b - a) / pas)); return Array.from({ length: n }, (_, i) => [mel(a, b, i / n), mel(a, b, (i + 1) / n)]); };

// ------------------------------------------------------------------ Sol découpé autour des fosses et des allées
/** [x0, x1, z0, z1] */
export type Rect = [number, number, number, number];
type R = Rect;
const dansR = (t: Tombe, z?: Rect[]): boolean => !!z?.some(([a, b, c, d]) => t.x > a && t.x < b && t.z > c && t.z < d);
function decoupe(r: R, trous: R[]): R[] {
  for (let i = 0; i < trous.length; i++) {
    const t = trous[i], x0 = Math.max(r[0], t[0]), x1 = Math.min(r[1], t[1]), z0 = Math.max(r[2], t[2]), z1 = Math.min(r[3], t[3]);
    if (x1 - x0 < 1e-6 || z1 - z0 < 1e-6) continue;
    return ([[r[0], x0, r[2], r[3]], [x1, r[1], r[2], r[3]], [x0, x1, r[2], z0], [x0, x1, z1, r[3]]] as R[]).filter((m) => m[1] - m[0] > 1e-6 && m[3] - m[2] > 1e-6).flatMap((m) => decoupe(m, trous.slice(i + 1)));
  }
  return [r];
}
const dalle = (L: ListeO, r: R, y0: number, y1: number, c: string, k: Fam, nom: string | false = "sol") => bx(L, [(r[0] + r[1]) / 2, (y0 + y1) / 2, (r[2] + r[3]) / 2], [r[1] - r[0], y1 - y0, r[3] - r[2]], c, k, undefined, null, undefined, nom);
const rectF = (id: IdFosse): R => { const f = FOSSES[id]; return [f.x - f.l / 2, f.x + f.l / 2, f.z - f.L / 2, f.z + f.L / 2]; };

// ------------------------------------------------------------------ Les tombes
function arceau(L: ListeO, t: Tombe, neige: boolean): void {
  const M = tr(null, arceauDe(t), [0, t.ry, 0]), p = t.id === "petite", h = hCloche(t), e = p ? 0.24 : 0.46, n = p ? 0.05 : 0.085;
  for (const s of [-1, 1]) { bx(L, [s * e, (h + 0.2) / 2, 0], [n, h + 0.2, n], FER, "metal", undefined, M, undefined, "arceau"); bx(L, [s * e * 0.62, h + 0.3, 0], [n * 0.8, p ? 0.16 : 0.3, n * 0.8], FER, "metal", [0, 0, s * 0.75], M, undefined, false); sp(L, [s * e, h + 0.24, 0], [n * 1.7, n * 1.7, n * 1.7], FER, "metal", undefined, M); }
  bx(L, [0, h + 0.16, 0], [2 * e + 0.14, n, n], FER, "metal", undefined, M, undefined, false); bx(L, [0, 0.05, 0], [2 * e + 0.3, 0.1, p ? 0.24 : 0.4], neige ? "#EEF3F8" : PIERRE2, neige ? "neige" : "beton", undefined, M, undefined, false);
  if (neige) bx(L, [0, h + 0.22, 0], [2 * e + 0.18, 0.07, n + 0.05], "#F2F6FA", "neige", undefined, M, undefined, false);
}
/** Point d'attache de la chaînette sur la pierre. */
const ancre = (t: Tombe): V3 => { const a = arceauDe(t), d = t.id === "petite" ? 0.42 : 0.72; return [a[0] - d * Math.cos(t.ry), t.id === "petite" ? 0.5 : 0.95, a[2] - 0.02]; };
function pierre(L: ListeO, t: Tombe, s: Saison, dalleOuiNon: boolean): void {
  const M = tr(null, [t.x, 0, t.z], [0, t.ry, 0], E_TOMBE), c = PIERRES[t.v % PIERRES.length], n = s === "hiver", q = 1 / E_TOMBE;
  const B = (p: V3, d: V3, col: string, k: Fam = "beton", r?: V3, nom: string | false = "tombe") => bx(L, p, d, col, k, r, M, undefined, nom);
  const neige = (p: V3, d: V3, r?: V3) => { if (n) bx(L, p, d, "#F2F6FA", "neige", r, M, undefined, false); };
  if (t.id === "petite") {
    B([0, 0.08, 0], [0.92, 0.16, 0.5], PIERRE2); B([0, 0.46, 0], [0.68, 0.64, 0.2], "#B8B0A2"); cy(L, [0, 0.78, 0], [0.68, 0.2, 0.68], "#B8B0A2", "beton", [PI / 2, 0, 0], M, undefined, "tombe");
    pq(L, [0, 0.52, 0.108], [0.58, 0.58 / RATIO_PETITE], texPetite(), { M, rug: 0.75 });
    // le petit carré d'herbe bien coupée, bordé de galets blancs
    B([0, 0.03, 0.85], [1.5, 0.06, 1.3], n ? "#E8EFF4" : "#6FA04A", n ? "neige" : "herbe", undefined, false);
    for (let i = 0; i < 22; i++) { const u = i / 22, w = u * 4, k = w % 1, e = Math.floor(w), P: V3 = e === 0 ? [-0.75 + 1.5 * k, 0.05, 1.5] : e === 1 ? [0.75, 0.05, 1.5 - 1.3 * k] : e === 2 ? [0.75 - 1.5 * k, 0.05, 0.2] : [-0.75, 0.05, 0.2 + 1.3 * k]; sp(L, P, [0.13, 0.1, 0.13], i % 3 ? "#F2EEE4" : "#DAD4C6", "beton", undefined, M); }
    neige([0, 1.1, 0], [0.5, 0.08, 0.24]); return;
  }
  const lit = () => { if (dalleOuiNon) { B([0, 0.14, 1.25], [1.0, 0.28, 2.0], c); B([0, 0.05, 1.25], [1.2, 0.1, 2.2], nuance(c, 0.8)); neige([0, 0.31, 1.25], [0.96, 0.08, 1.95]); } };
  if (t.forme === "chapelle") {
    B([0, 0.12, 0.2], [2.0, 0.24, 2.2], PIERRE2); B([0, 1.0, 0], [1.7, 1.8, 1.5], c, "pierre"); B([0, 1.95, 0], [1.2, 1.2, 1.7], c, "beton", [0, 0, PI / 4], false);
    for (const k of [-1, 1]) { B([k * 0.5, 2.42, 0], [1.3, 0.12, 1.95], "#5A5E66", "tole", [0, 0, -k * PI / 4], false); neige([k * 0.5, 2.51, 0], [1.3, 0.09, 1.9], [0, 0, -k * PI / 4]); }
    B([0, 0.78, 0.76], [0.8, 1.3, 0.05], "#33302E", "metal", undefined, false); B([0, 3.1, 0], [0.07, 0.5, 0.07], FER, "metal", undefined, false); B([0, 3.18, 0], [0.3, 0.07, 0.07], FER, "metal", undefined, false); return;
  }
  if (t.forme === "croix") { B([0, 0.12, 0], [0.9, 0.24, 0.5], PIERRE2); B([0, 0.92, 0], [0.2, 1.45, 0.2], c); B([0, 1.2, 0], [0.82, 0.2, 0.2], c); neige([0, 1.34, 0], [0.82, 0.08, 0.22]); neige([0, 1.68, 0], [0.24, 0.07, 0.24]); lit(); }
  else if (t.forme === "obelisque") { B([0, 0.2, 0], [0.9, 0.4, 0.9], PIERRE2); B([0, 1.0, 0], [0.55, 1.2, 0.55], c); B([0, 1.72, 0], [0.42, 0.3, 0.42], c); B([0, 1.94, 0], [0.26, 0.26, 0.26], c, "beton", [0, PI / 4, PI / 4], false); neige([0, 1.9, 0], [0.44, 0.07, 0.44]); lit(); }
  else if (t.forme === "plate") { B([0, 0.2, 1.05], [1.1, 0.4, 2.3], c); B([0, 0.55, -0.02], [0.9, 0.7, 0.2], c); pq(L, [0, 0.56, 0.085], [0.8, 0.6], texPierre(t.v, c), { M, rug: 0.8 }); neige([0, 0.42, 1.08], [1.06, 0.08, 2.2]); neige([0, 0.92, -0.02], [0.92, 0.08, 0.24]); }
  else { B([0, 0.12, 0], [1.1, 0.24, 0.48], PIERRE2); B([0, 0.76, 0], [0.92, 1.05, 0.22], c); cy(L, [0, 1.28, 0], [0.92, 0.22, 0.92], c, "beton", [PI / 2, 0, 0], M, undefined, "tombe"); pq(L, [0, 0.92, 0.116], [0.78, 0.98], texPierre(t.v, c), { M, rug: 0.8 }); neige([0, 1.72, 0], [0.6, 0.09, 0.26]); neige([0, 0.27, 0.1], [1.0, 0.06, 0.3]); lit(); }
  // la vie : vase de fleurs, lumignon, pot
  const r = alea(t.v * 13 + 1);
  if (t.id.length < 4 && r < 0.62 && dalleOuiNon) {
    const V = tr(M, [0.3 - 0.6 * (t.v % 2), 0.28, 0.62 + 0.3 * alea(t.v)], [0, t.v, 0], q);
    cy(L, [0, 0.17, 0], [0.26, 0.34, 0.26], t.v % 3 ? "#5F7F8E" : "#A8643E", "lisse", undefined, V, undefined, false);
    if (!n) for (let i = 0; i < 6; i++) { const a = i * 1.05, fc = ["#D8504A", "#F0C840", "#F6F0E4", "#C868B4", "#F09A44"][(t.v + (i % 2)) % 5]; tube(L, pt(V, [0, 0.3, 0]), pt(V, [0.13 * Math.sin(a), 0.52 + 0.06 * (i % 3), 0.13 * Math.cos(a)]), 0.03, "#5E8E3E", "herbe"); sp(L, [0.13 * Math.sin(a), 0.56 + 0.06 * (i % 3), 0.13 * Math.cos(a)], [0.17, 0.14, 0.17], fc, "tissu", undefined, V); }
  } else if (r > 0.88 && dalleOuiNon) { cy(L, [0.25, 0.42, 1.7], [0.2, 0.28, 0.2], "#C2452F", "lisse", undefined, M, undefined, false); cy(L, [0.25, 0.58, 1.7], [0.22, 0.05, 0.22], "#D8B44A", "metal", undefined, M, undefined, false); }
}

// ------------------------------------------------------------------ Le décor fixe
export type SpecCimetiere = {
  saison?: Saison; /** fosses CREUSÉES dans le sol (à remplir avec `terre`) ; les autres sont fermées */ fosses?: IdFosse[];
  /** false = la tombe de maman n'existe pas encore (chapitres 1 et 2) */ maman?: boolean;
  /** true = la colline et le village en bas (à garder dès qu'on voit au-delà du mur sud) */ village?: boolean;
  /** clairières en plus : aucune tombe dans ces rectangles (les mêmes dans `cloches`) */ sans?: Rect[]; /** tombes en plus (d'autres morts du récit) */ plus?: Tombe[];
  /** version allégée ou modifiée : une clé et un filtre sur le centre des pièces */ cle?: string; garde?: (p: V3) => boolean;
};
const memo = new Map<string, ListeO>();
/** Le cimetière et sa colline. Gardé en mémoire par réglage. */
export function cimetiere(o: SpecCimetiere = {}): ListeO {
  const s = o.saison ?? "automne", cle = [s, (o.fosses ?? []).join(), o.maman ?? true, o.village ?? true, JSON.stringify(o.sans ?? 0), (o.plus ?? []).map((t) => t.id).join(), o.cle ?? ""].join("|");
  let L = memo.get(cle);
  if (L) return L;
  L = construire(s, o);
  if (o.garde) { const g = o.garde; for (const k of ["b", "c", "s", "p"] as const) (L as unknown as Record<string, Array<{ m: M4; nom?: string | false }>>)[k] = (L[k] as Array<{ m: M4; nom?: string | false }>).filter((x) => x.nom === "sol" || g([x.m.elements[12], x.m.elements[13], x.m.elements[14]])); }
  memo.set(cle, L);
  return L;
}
function construire(s: Saison, o: SpecCimetiere): ListeO {
  const L = liste(), P = PAL[s], n = s === "hiver", trous = (o.fosses ?? []).map(rectF), maman = o.maman ?? true;
  const NEI = "#F2F6FA", grav = n ? "#D6DBE0" : GRAVIER;
  // ---- le sol : herbe en grands carrés, allées de gravier, terre dessous, fond des fosses
  for (const [x0, x1] of bouts(-36, 36, 12)) for (const [z0, z1] of bouts(-36, 30, 11)) for (const r of decoupe([x0, x1, z0, z1], [...trous, ...ALLEES])) dalle(L, r, -0.3, 0, P.h[(Math.round(x0 / 12) + Math.round(z0 / 11) + 20) % 2], P.k);
  for (const r of decoupe([-36, 36, -36, 30], [...trous, ...ALLEES])) dalle(L, r, -0.28, -0.03, P.h[0], P.k, false); // sous les joints : aucune rainure sombre entre deux carrés d'herbe
  for (const a of ALLEES) for (const r of a[0] < -20 ? decoupe(a, [ALLEES[0]]) : [a]) { dalle(L, r, -0.3, a[0] < -20 ? 0.001 : 0.002, grav, n ? "neige" : "platre"); }
  for (const r of decoupe([-36, 36, -36, 30], trous)) dalle(L, r, -3.4, -0.3, TERRE2, "platre");
  for (const id of o.fosses ?? []) dalle(L, rectF(id), -3.4, -FOSSES[id].D, "#3A2618", "platre");
  // ---- dehors : plateau, pentes, chemin, vallée
  for (const r of [[-66, 66, -66, -36], [-66, -36, -36, 30], [36, 66, -36, 30], [-66, 66, 30, Z_PENTE]] as R[]) dalle(L, r, -3.4, 0, P.pre, P.k);
  const pente = (z0: number, z1: number, x0: number, x1: number, dy: number, c: string, k: Fam, nom: string | false = "sol", yaw = 0) => {
    const a = Math.atan((ySol(0, z0 + 1e-3) - ySol(0, z1 - 1e-3)) / (z1 - z0)), l = (z1 - z0) / Math.cos(a), m = (z0 + z1) / 2, y = (ySol(0, z0 + 1e-3) + ySol(0, z1 - 1e-3)) / 2 + dy, e = nom ? 2 : 0.2;
    bx(L, [(x0 + x1) / 2, y - (e / 2) * Math.cos(a), m - (e / 2) * Math.sin(a)], [x1 - x0, e, l], c, k, [a, yaw, 0], null, undefined, nom);
  };
  pente(Z_PENTE, Z_RAIDE, -66, 66, 0, P.pre, P.k); for (const [a, b] of bouts(Z_RAIDE, Z_BAS, 27)) pente(a, b, -110, 110, 0, nuance(P.pre, 0.94), P.k);
  for (const q of [-1, 1]) { bx(L, [q * 92, -14.4, -6], [60, 2, 150], nuance(P.pre, 0.9), P.k, [0, 0, -q * 0.5], null, undefined, false); }
  bx(L, [0, -14.4, -92], [250, 2, 60], nuance(P.pre, 0.86), P.k, [-0.5, 0, 0], null, undefined, false);
  // le chemin qui serpente (dalles posées sur la pente)
  for (const [a, b] of bouts(30, Z_BAS + 8, 2)) { const xa = xChemin(a), xb = xChemin(b), z = (a + b) / 2, w = z < 40 ? 4.6 : 4.2; if (z < Z_PENTE) bx(L, [(xa + xb) / 2, 0.012 - 0.1, z], [w, 0.2, Math.hypot(b - a, xb - xa) + 0.7], grav, n ? "neige" : "platre", [0, Math.atan2(xb - xa, b - a), 0], null, undefined, false); else { const pa = Math.atan((ySol(0, a) - ySol(0, b)) / (b - a)); bx(L, [(xa + xb) / 2, (ySol(0, a) + ySol(0, b)) / 2 + 0.02, z], [w, 0.1, Math.hypot((b - a) / Math.cos(pa), xb - xa) + 0.6], grav, n ? "neige" : "platre", [pa, Math.atan2(xb - xa, (b - a) / Math.cos(pa)), 0], null, undefined, false); } }
  if (o.village ?? true) {
    bx(L, [0, Y_VILLAGE - 1, 260], [900, 2, 290], nuance(P.pre, 0.92), P.k, undefined, null, undefined, "sol");
    village(L, s); campagne(L, s, P);
  }
  // ---- l'enceinte, l'arche, les grilles ouvertes
  const mur = (x0: number, x1: number, z0: number, z1: number, h: number) => { const lx = Math.max(ENC.ep, x1 - x0), lz = Math.max(ENC.ep, z1 - z0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; bx(L, [cx, h / 2, cz], [lx, h, lz], PIERRE2, "pierre", undefined, null, undefined, "mur"); bx(L, [cx, h + 0.1, cz], [lx + 0.24, 0.2, lz + 0.24], n ? NEI : PIERRE, n ? "neige" : "beton", undefined, null, undefined, "mur"); };
  for (const [a, b] of bouts(ENC.x0, -5.1, 10)) mur(a, b, ENC.z1, ENC.z1, ENC.h); for (const [a, b] of bouts(5.1, ENC.x1, 10)) mur(a, b, ENC.z1, ENC.z1, ENC.h);
  for (const [a, b] of bouts(ENC.z0, ENC.z1, 11)) { mur(ENC.x0, ENC.x0, a, b, ENC.h); mur(ENC.x1, ENC.x1, a, b, ENC.h); }
  for (const [a, b] of bouts(ENC.x0, ENC.x1, 12)) mur(a, b, ENC.z0, ENC.z0, 4.4);
  arche(L, n);
  { // les deux panneaux
    const M = tr(null, PANNEAU, [0, 0.22, 0]); for (const x of [-2.1, 2.1]) bx(L, [x, 1.7, -0.32], [0.22, 3.4, 0.22], "#5A3E28", "bois", undefined, M, undefined, "panneau"); bx(L, [0, 2.7, -0.12], [5.0, 2.4, 0.14], "#46301E", "bois", undefined, M, undefined, "panneau"); pq(L, [0, 2.7, -0.03], [4.8, 4.8 / RATIO_REGLE], texRegle(), { M, rug: 0.7 }); bx(L, [0, 4.0, -0.1], [5.3, 0.16, 0.46], n ? NEI : "#3A2618", n ? "neige" : "bois", undefined, M, undefined, false);
    const Q = tr(null, PANNEAU_MAIN, [0, 0.18, 0]); for (const x of [-1.35, 1.35]) bx(L, [x, 1.35, -0.27], [0.18, 2.7, 0.18], "#5A3E28", "bois", undefined, Q, undefined, "panneau"); bx(L, [0, 2.1, -0.1], [3.5, 1.96, 0.12], "#46301E", "bois", undefined, Q, undefined, "panneau"); pq(L, [0, 2.1, -0.03], [3.36, 3.36 * RATIO_MAIN], texMain(), { M: Q, rug: 0.7 }); bx(L, [0, 3.16, -0.08], [3.7, 0.13, 0.4], n ? NEI : "#3A2618", n ? "neige" : "bois", undefined, Q, undefined, false);
  }
  // ---- les cent tombes et leurs arceaux (les cloches sont dessinées à part, elles bougent)
  for (const t of [...TOMBES.filter((q) => !dansR(q, o.sans)), ...(o.plus ?? [])]) { if (t.id === "maman" && !maman) continue; const f = t.id in FOSSES; pierre(L, t, s, !f || (t.id !== "maman" && !(o.fosses ?? []).includes(t.id as IdFosse))); arceau(L, t, n); }
  chapelle(L, s);
  // ---- le mur de lierre, au nord
  for (const [a, b] of bouts(-35, 35, 11.6)) pq(L, [(a + b) / 2, 2.15, ENC.z0 + 0.56 + 0.02 * (Math.round(a) & 1)], [b - a + 0.6, 4.4], texLierre(), { alpha: true, rug: 0.9 });
  for (let i = 0; i < 150; i++) { const x = -35 + 70 * alea(i * 3), y = 0.3 + 4.3 * alea(i * 5 + 1); bx(L, [x, y, ENC.z0 + 0.6 + 0.1 * alea(i)], [0.3 + 0.35 * alea(i * 7), 0.24 + 0.2 * alea(i), 0.14], n && y > 3.6 ? NEI : ["#355A2E", "#2C4C28", "#467038"][i % 3], n && y > 3.6 ? "neige" : "herbe", [0.3, 0.4 * (alea(i * 9) - 0.5), alea(i * 2)], null, undefined, false); }
  // ---- arbres, cyprès, bancs
  CYPRES.forEach((p, i) => { const h = 11 + 3.4 * alea(i * 3); cy(L, [p[0], 0.8, p[2]], [0.5, 1.6, 0.5], "#5A4230", "bois", undefined, null, undefined, "tronc"); for (let k = 0; k < 8; k++) { const u = k / 8, d = (u < 0.15 ? 1.9 : mel(2.5, 0.5, u)) * (h / 13); cy(L, [p[0], 1.4 + (h - 1.4) * (u + 0.07), p[2]], [d, (h - 1.4) / 8 + 0.35, d], k % 2 ? "#33502C" : "#3A5A32", "herbe", [0, k * 0.7, 0], null, undefined, "~cyprès"); if (n) cy(L, [p[0] + 0.1 * Math.sin(k * 2), 1.4 + (h - 1.4) * (u + 0.07) + (h - 1.4) / 16 + 0.17, p[2] + 0.12], [d * 0.96, 0.1, d * 0.96], "#F2F6FA", "neige", [0.05, k * 0.7, 0], null, undefined, false); } });
  ARBRES.forEach((p, i) => arbreS(L, p, 9 + 1.6 * alea(i * 3 + 1), s, i));
  for (const [x, z, ry] of [[-10.4, 9.5, PI], [10.4, 9.5, PI], [24, 9.5, PI], [-26, 2.7, 0]] as Array<[number, number, number]>) { banc(L, repere([x, 0, z], ry), 2.9, "#8A6240"); if (n) bx(L, [x, 0.52, z], [2.8, 0.12, 0.7], NEI, "neige", undefined, null, undefined, false); }
  banc(L, repere(BANC, RY_BANC), 3.1, "#8A6240");
  coin(L, n);
  // ---- lanternes de fer éteintes (la flamme : `lanternes(L, …)` la nuit)
  for (const p of LANTERNES) lanterneFixe(L, p);
  // ---- la vie au ras du sol : feuilles, touffes, fleurs des champs, selon la saison
  const cols = s === "automne" ? ["#C8642A", "#E09A3A", "#A0442A", "#D07A30"] : s === "printemps" ? ["#F6F2EA", "#F2D03E", "#E88AB0", "#FFFFFF"] : ["#E0483A", "#F2D03E", "#F6F2EA", "#6A8AD8"];
  if (!n) for (let i = 0; i < 1000; i++) {
    const x = -35 + 70 * alea(i * 3 + 1), z = -35 + 64 * alea(i * 7 + 2);
    if ((o.fosses ?? []).some((id) => { const r = rectF(id); return x > r[0] - 0.3 && x < r[1] + 0.3 && z > r[2] - 0.3 && z < r[3] + 0.3; }) || (Math.abs(x) < 5.8 && z < -7.6 && z > -22.4)) continue;
    const all = ALLEES.some(([a, b, c, d]) => x > a && x < b && z > c && z < d);
    if (s === "automne" ? i % 5 < 3 : i % 5 < 1) { if (s !== "automne" && all) continue; if (s === "automne") bx(L, [x, 0.025, z], [0.3, 0.03, 0.2], cols[i % 4], "papier", [0.1, alea(i * 11) * 6, 0.12], null, undefined, false); else { bx(L, [x, 0.14, z], [0.035, 0.28, 0.035], "#5E8E3E", "herbe", undefined, null, undefined, false); sp(L, [x, 0.3, z], [0.17, 0.11, 0.17], cols[i % 4], "tissu"); } }
    else if (!all) { const h = 0.16 + 0.26 * alea(i * 5); for (let k = 0; k < 2; k++) bx(L, [x + 0.07 * k, h / 2, z], [0.05, h, 0.035], nuance(P.h[0], 0.72 + 0.4 * alea(i + k)), "herbe", [0, i, 0.3 * (k ? 1 : -1)], null, undefined, false); }
  }
  return L;
}
/** Arbre du cimetière selon la saison. */
function arbreS(L: ListeO, p: V3, h: number, s: Saison, g: number): void {
  const f = PAL[s].f; arbre(L, p, h, 0, { c: f[g % f.length], g: g * 1.7, nu: s === "hiver", tronc: "#5E4632" });
  if (s === "hiver") for (let i = 0; i < 8; i++) { const a = g + i * 0.8, y = h * (0.44 + 0.045 * i); bx(L, [p[0] + Math.sin(a) * 1.0, p[1] + y + 0.55, p[2] + Math.cos(a) * 1.0], [0.24, 0.1, 1.3], "#F2F6FA", "neige", [0.72, a, 0], null, undefined, false); }
  else if (s === "automne") for (let i = 0; i < 26; i++) { const a = alea(g * 7 + i) * 6.28, r = 0.6 + 3.4 * alea(i * 3 + g); bx(L, [p[0] + Math.sin(a) * r, p[1] + 0.035, p[2] + Math.cos(a) * r], [0.34, 0.03, 0.24], f[i % 3], "papier", [0.1, a * 3, 0.1], null, undefined, false); }
}
function arche(L: ListeO, n: boolean): void {
  const z = ARCHE[2];
  for (const s of [-1, 1]) {
    bx(L, [s * 4.3, 3.2, z], [1.7, 6.4, 1.7], "#B2AA9A", "pierre", undefined, null, undefined, "pilier"); bx(L, [s * 4.3, 6.52, z], [2.1, 0.3, 2.1], n ? "#F2F6FA" : PIERRE2, n ? "neige" : "beton", undefined, null, undefined, "pilier"); bx(L, [s * 4.3, 0.3, z], [2.0, 0.6, 2.0], PIERRE2, "beton", undefined, null, undefined, "pilier");
    cy(L, [s * 4.3, 6.95, z], [0.95, 0.6, 0.95], "#B2AA9A", "beton"); sp(L, [s * 4.3, 7.45, z], [0.8, 0.8, 0.8], n ? "#F2F6FA" : "#B2AA9A", n ? "neige" : "beton");
    const V = tr(null, [s * 3.4, 0, z], [0, s * 1.3, 0]);
    for (let i = 0; i < 11; i++) { const x = -s * (0.16 + i * 0.29); bx(L, [x, 2.0, 0], [0.07, 4.0, 0.07], FER, "metal", undefined, V, undefined, i % 5 ? false : "grille"); bx(L, [x, 4.12, 0], [0.12, 0.24, 0.12], FER, "metal", [0, PI / 4, 0], V, undefined, false); }
    for (const y of [0.35, 2.0, 3.7]) bx(L, [-s * 1.62, y, 0], [3.3, 0.09, 0.08], FER, "metal", undefined, V, undefined, "grille");
  }
  bx(L, [0, 7.0, z], [6.9, 0.14, 0.14], FER, "metal");
  for (let i = 0; i < 9; i++) { const a = PI * (0.08 + (0.84 * i) / 8); bx(L, [-3.3 * Math.cos(a), 7.0 + 2.0 * Math.sin(a), z], [1.24, 0.12, 0.12], FER, "metal", [0, 0, PI / 2 - a], null, undefined, false); }
  bx(L, [0, 7.75, z], [6.1, 1.16, 0.14], "#1F1C1A", "tole"); for (const [d, r] of [[0.08, 0], [-0.08, PI]]) pq(L, [0, 7.75, z + d], [5.9, 5.9 / RATIO_ARCHE], texArche(), { rug: 0.5, r: [0, r, 0] });
  if (n) bx(L, [0, 8.37, z], [6.1, 0.12, 0.24], "#F2F6FA", "neige", undefined, null, undefined, false);
}
function chapelle(L: ListeO, s: Saison): void {
  const { x0, x1, z0, z1, h } = CHAP, C = "#C2B8A4", D = z1 - z0, W = x1 - x0, zc = (z0 + z1) / 2, n = s === "hiver", nom = "chapelle";
  const B = (p: V3, d: V3, c: string, k: Fam, r?: V3, q: string | false = nom) => bx(L, p, d, c, k, r, null, undefined, q);
  B([0, h / 2, z1 - 0.45], [W, h, 0.9], C, "pierre"); for (const x of [x0 + 0.45, x1 - 0.45]) B([x, h / 2, zc], [0.9, h, D], C, "pierre");
  B([(x0 + 1.4) / 2, h / 2, z0 + 0.45], [1.4 - x0, h, 0.9], C, "pierre"); B([(3.4 + x1) / 2, h / 2, z0 + 0.45], [x1 - 3.4, h, 0.9], C, "pierre"); B([2.4, (3.7 + h) / 2, z0 + 0.45], [2.0, h - 3.7, 0.9], C, "pierre");
  B([0, h / 2, zc], [W - 1.9, h - 0.2, D - 1.9], "#1C1814", "mat", undefined, false);
  for (const x of [x0, x1]) for (const z of [z0, zc, z1]) { B([x, h / 2 - 0.1, z], [1.1, h - 0.2, 1.1], "#A89E8A", "pierre"); B([x, h - 0.1, z], [1.3, 0.2, 1.3], n ? "#F2F6FA" : "#8E8676", n ? "neige" : "beton", undefined, false); }
  B([0, 0.34, zc], [W + 0.6, 0.68, D + 0.6], "#948A78", "beton");
  const a = PI / 4, lp = W / 2 / Math.cos(a) + 0.9;
  for (let i = 0; i < 6; i++) { const y = (i + 0.5) * (W / 12); for (const z of [z0 + 0.45, z1 - 0.45]) B([0, h + y, z], [W * (1 - (i + 0.5) / 6), W / 12 + 0.02, 0.88], C, "pierre", undefined, false); }
  for (const k of [-1, 1]) { B([k * (W / 4 + 0.16), h + W / 4 + 0.1, zc], [lp, 0.3, D + 1.1], "#4E5562", "tole", [0, 0, -k * a], false); for (let i = 0; i < 5; i++) B([k * (W / 2 - 0.2 - i * 1.05), h + 0.42 + i * 1.05, zc], [0.12, 0.12, D + 1.14], "#3E4450", "tole", undefined, false); if (n) B([k * (W / 4 + 0.3), h + W / 4 + 0.26, zc], [lp - 0.3, 0.2, D + 1.0], "#F2F6FA", "neige", [0, 0, -k * a], false); }
  B([0, h + W / 2 + 0.3, zc], [0.44, 0.44, D + 1.1], n ? "#F2F6FA" : "#3E4450", n ? "neige" : "tole", undefined, false);
  // la grande porte, son arc, les marches
  B([0, 1.95, z1 + 0.06], [2.7, 3.9, 0.2], "#6A4228", "bois", undefined, false); for (let i = 0; i < 5; i++) B([-1.08 + i * 0.54, 1.95, z1 + 0.17], [0.05, 3.7, 0.03], "#4A2C18", "bois", undefined, false); for (const y of [0.9, 2.9]) B([0, y, z1 + 0.19], [2.5, 0.14, 0.05], FER, "metal", undefined, false); sp(L, [0.35, 1.8, z1 + 0.24], [0.16, 0.16, 0.16], "#C8A050", "metal");
  for (const k of [-1, 1]) B([k * 1.55, 2.0, z1 + 0.1], [0.42, 4.0, 0.36], "#A89E8A", "pierre"); B([0, 4.12, z1 + 0.1], [3.6, 0.42, 0.4], "#A89E8A", "pierre", undefined, false);
  for (let i = 0; i < 2; i++) B([0, 0.11 + i * 0.12, z1 + 0.95 - i * 0.4], [4.0 - i * 0.6, 0.22 + 0.24 * i, 0.9], n ? "#E8EEF4" : "#A89E8A", n ? "neige" : "beton", undefined, "marche");
  cy(L, [VITRAIL[0], VITRAIL[1], z1 + 0.02], [3.0, 0.24, 3.0], "#A89E8A", "beton", [PI / 2, 0, 0]); cy(L, [VITRAIL_DOS[0], VITRAIL_DOS[1], z0 - 0.02], [2.1, 0.24, 2.1], "#A89E8A", "beton", [PI / 2, 0, 0]);
  // vitraux étroits sur les côtés
  for (const k of [-1, 1]) for (const z of [zc - 3.4, zc + 3.4]) { B([k * (W / 2 + 0.02), 4.1, z], [0.12, 3.2, 1.2], "#8E8676", "beton", undefined, false); B([k * (W / 2 + 0.09), 4.1, z], [0.06, 2.8, 0.86], "#3E5A8A", "lisse", undefined, false); for (let i = 0; i < 4; i++) B([k * (W / 2 + 0.13), 3.0 + i * 0.7, z], [0.03, 0.5, 0.7], ["#C84A3E", "#E8B83E", "#4A8A5E", "#6A4AA8"][(i + (z > zc ? 1 : 0)) % 4], "lisse", undefined, false); }
  // le clocher
  const zt = z1 - 2.1; B([0, h + 5.0, zt], [2.3, 3.6, 2.3], C, "pierre", undefined, false); for (const [dx, dz, r] of [[0, 1.17, 0], [1.17, 0, PI / 2], [-1.17, 0, PI / 2]] as V3[]) B([dx, h + 5.3, zt + dz], [1.0, 1.6, 0.06], "#1C1814", "mat", [0, r, 0], false);
  cy(L, [0, h + 5.2, zt + 1.0], [0.62, 0.62, 0.62], BRONZE, "metal"); for (let i = 0; i < 5; i++) B([0, h + 7.0 + i * 0.62, zt], [2.6 - i * 0.5, 0.64, 2.6 - i * 0.5], n && i % 2 ? "#F2F6FA" : "#4E5562", n && i % 2 ? "neige" : "tole", [0, PI / 4, 0], false); B([0, h + 10.5, zt], [0.12, 1.1, 0.12], FER, "metal", undefined, false); B([0, h + 10.7, zt], [0.6, 0.12, 0.12], FER, "metal", undefined, false);
  pq(L, [x1 + 0.06, 2.4, z0 + 2.6], [4.4, 4.6], texLierre(), { r: [0, PI / 2, 0], alpha: true, rug: 0.9 }); pq(L, [x0 - 0.06, 2.2, z0 + 2.2], [4.0, 4.2], texLierre(), { r: [0, -PI / 2, 0], alpha: true, rug: 0.9 });
}
/** Le coin d'Armand : cabane, pelles, planches, arrosoirs, robinet, tas de feuilles et râteau, corde à linge. */
function coin(L: ListeO, n: boolean): void {
  const M = tr(null, CABANE, [0, 0.5, 0]), B = (p: V3, d: V3, c: string, k: Fam = "bois", r?: V3, nom: string | false = false) => bx(L, p, d, c, k, r, M, undefined, nom);
  B([0, 2.0, 0], [5.0, 4.0, 4.2], "#7A5638", "bois", undefined, "cabane"); for (let i = 0; i < 9; i++) B([-2.2 + i * 0.55, 2.0, 2.12], [0.06, 4.0, 0.05], "#5A3E26"); B([0.7, 1.6, 2.16], [1.5, 3.2, 0.08], "#4E3420"); B([-1.35, 2.3, 2.16], [1.1, 1.0, 0.08], "#FFCE80", "lum"); B([-1.35, 2.3, 2.22], [0.08, 1.0, 0.05], "#4E3420"); B([-1.35, 2.3, 2.22], [1.1, 0.08, 0.05], "#4E3420");
  for (const k of [-1, 1]) B([k * 1.45, 4.55, 0.1], [3.3, 0.18, 5.2], n ? "#F2F6FA" : "#565C64", n ? "neige" : "tole", [0, 0, -k * 0.42]); B([1.9, 5.2, -0.8], [0.4, 1.5, 0.4], "#5A5650", "tole");
  for (const [x, r] of [[3.0, 0.12], [3.4, -0.08], [3.8, 0.16]]) { B([x, 1.5, 1.7], [0.1, 3.0, 0.1], "#A07A50", "bois", [0.16, 0, r]); B([x, 0.35, 1.95], [0.5, 0.6, 0.06], "#9AA0A8", "metal", [0.16, 0, r]); }
  for (let i = 0; i < 5; i++) B([4.4, 0.09 + i * 0.13, -1], [0.6, 0.12, 3.8], "#B08E62", "bois", [0, 0.05 * i, 0]);
  cy(L, [6.2, 0.35, 0.2], [0.9, 0.7, 0.9], "#7A8890", "tole", undefined, M, undefined, "bidon"); arrosoir(L, tr(M, [6.4, 0, 1.5], [0, 0.7, 0])); arrosoir(L, tr(M, [5.5, 0, 1.9], [0, 2.4, 0]), "#C2452F");
  // le robinet, au bord de l'allée en travers
  const Q = tr(null, [12.6, 0, 9.4]); bx(L, [0, 0.8, 0], [0.4, 1.6, 0.4], PIERRE2, "pierre", undefined, Q, undefined, "borne"); bx(L, [0, 1.25, 0.3], [0.1, 0.1, 0.3], "#C89444", "metal", undefined, Q, undefined, false); bx(L, [0, 0.12, 0.6], [0.9, 0.24, 0.9], PIERRE2, "beton", undefined, Q, undefined, "borne"); arrosoir(L, tr(Q, [1.0, 0, 0.5], [0, 1, 0]), "#5E8E9A");
}
/** Arrosoir de tôle posé (repère au sol). */
export function arrosoir(L: ListeO, M: M4, c = "#7E96A2"): void {
  cy(L, [0, 0.3, 0], [0.46, 0.56, 0.46], c, "tole", undefined, M, undefined, false); bx(L, [0, 0.42, 0.42], [0.09, 0.09, 0.56], c, "tole", [-0.62, 0, 0], M, undefined, false); cy(L, [0, 0.62, 0.66], [0.22, 0.07, 0.22], c, "tole", [0.95, 0, 0], M, undefined, false);
  for (const [y, z, h, l] of [[0.72, -0.1, 0.05, 0.42], [0.62, -0.3, 0.24, 0.05]]) bx(L, [0, y, z], [0.07, h, l], c, "tole", undefined, M, undefined, false);
}
function lanterneFixe(L: ListeO, p: V3): void { for (const [y, s, h] of [[-0.36, 0.46, 0.09], [0.36, 0.48, 0.1]]) bx(L, [p[0], p[1] + y, p[2]], [s, h, s], FER, "metal", undefined, null, undefined, false); for (const x of [-0.18, 0.18]) for (const z of [-0.18, 0.18]) bx(L, [p[0] + x, p[1], p[2] + z], [0.05, 0.7, 0.05], FER, "metal", undefined, null, undefined, false); sp(L, [p[0], p[1] + 0.47, p[2]], [0.16, 0.14, 0.16], FER, "metal"); }

// ------------------------------------------------------------------ Le village et la campagne
/** Fenêtres du village (centres) : allumées par `fenetres(L, k)`. */
const FENETRES: Array<{ m: M4; g: number }> = [];
function village(L: ListeO, s: Saison): void {
  const n = s === "hiver"; FENETRES.length = 0;
  for (let i = 0; i < 44; i++) {
    const ran = i % 4, x = -78 + 15.5 * Math.floor(i / 4) + 4 * (alea(i * 3) - 0.5), z = 132 + ran * 17 + 5 * (alea(i * 7) - 0.5); if (Math.abs(x - xChemin(130)) < 8 && ran === 0) continue;
    const l = 7 + 3 * alea(i * 11), h = 4.4 + 2.6 * alea(i * 13), p = 7, M = tr(null, [x, Y_VILLAGE, z], [0, PI + 0.5 * (alea(i * 17) - 0.5), 0]), c = ["#EFE2C6", "#E8CFA6", "#F2E8D6", "#E2C8B0", "#D8D2C2"][i % 5], t = n ? "#F2F6FA" : ["#A8543A", "#B4603E", "#96483A"][i % 3];
    const B = (q: V3, d: V3, col: string, k: Fam, r?: V3) => bx(L, q, d, col, k, r, M, undefined, false);
    B([0, h / 2, 0], [l, h, p], c, "platre"); B([0, 0.4, 0], [l + 0.1, 0.8, p + 0.1], "#9A8E7C", "pierre");
    for (const k of [-1, 1]) B([0, h + p * 0.19, k * p * 0.27], [l + 0.7, 0.3, p * 0.68], t, n ? "neige" : "beton", [k * 0.66, 0, 0]); for (let k = 0; k < 4; k++) B([0, h + 0.3 + k * 0.66, 0], [l - 0.1, 0.68, p * (0.86 - 0.22 * k)], c, "platre");
    B([l * 0.28, h + p * 0.42, 0.6], [0.8, 2.4, 0.8], "#A8624A", "brique"); B([0, 1.4, p / 2 + 0.03], [1.5, 2.8, 0.1], ["#6A3A2A", "#3E6A5A", "#4A5A8A"][i % 3], "bois");
    for (const [wx, wy] of [[-l * 0.31, 1.9], [l * 0.31, 1.9], ...(h > 5.4 ? [[-l * 0.31, h - 1.3], [l * 0.31, h - 1.3]] : [])]) { B([wx, wy, p / 2 + 0.03], [1.1, 1.3, 0.08], "#42505E", "lisse"); for (const k of [-1, 1]) B([wx + k * 0.85, wy, p / 2 + 0.06], [0.5, 1.4, 0.08], ["#4E7A6A", "#5A7AA0", "#8A4A3A"][i % 3], "bois"); FENETRES.push({ m: tr(M, [wx, wy, p / 2 + 0.09], undefined, [1.1, 1.3, 0.04]), g: i * 4 + Math.round(wx + wy) }); }
  }
  // l'église du village, la place
  const E: V3 = [26, Y_VILLAGE, 172]; bx(L, [E[0], E[1] + 6, E[2]], [9, 12, 16], "#D8CCB4", "pierre", undefined, null, undefined, false); bx(L, [E[0], E[1] + 11, E[2] - 10], [5.4, 22, 5.4], "#D8CCB4", "pierre", undefined, null, undefined, false); for (let i = 0; i < 5; i++) bx(L, [E[0], E[1] + 23 + i * 1.9, E[2] - 10], [5.6 - i * 1.1, 1.95, 5.6 - i * 1.1], n ? "#F2F6FA" : "#565C6A", n ? "neige" : "tole", [0, PI / 4, 0], null, undefined, false);
}
function campagne(L: ListeO, s: Saison, P: (typeof PAL)[Saison]): void {
  const n = s === "hiver";
  // haies et murets le long du chemin, arbres des prés, moutons, collines au loin
  for (const [a, b] of bouts(52, 118, 6)) for (const k of [-1, 1]) { const z = (a + b) / 2, x = xChemin(z) + k * 4.6, pa = Math.atan((ySol(0, a) - ySol(0, b)) / (b - a)), ya = Math.atan2(xChemin(b) - xChemin(a), b - a); bx(L, [x, ySol(0, z) + 0.45, z], [0.8, 1.1, (b - a) / Math.cos(pa) * 0.82], (Math.round(z) + k) % 3 ? P.haies : PIERRE2, (Math.round(z) + k) % 3 ? (n ? "neige" : "herbe") : "pierre", [pa, ya * Math.cos(pa), 0], null, undefined, "~haie"); }
  for (let i = 0; i < 26; i++) { const z = 54 + 62 * alea(i * 5 + 2), c = i % 2 ? 1 : -1, x = c * (15 + 38 * alea(i * 7)); arbreS(L, [x, ySol(0, z) - 0.2, z], 7 + 3 * alea(i), s, i); }
  for (let i = 0; i < 16; i++) { const z = 56 + 26 * alea(i * 3), x = -34 + 20 * alea(i * 11), y = ySol(0, z) + 0.62, a = alea(i) * 6.28; sp(L, [x, y + 0.1, z], [0.9, 0.8, 1.3], "#F4F0E6", "laine", [0, a, 0]); bx(L, [x + 0.72 * Math.sin(a), y + 0.24, z + 0.72 * Math.cos(a)], [0.36, 0.4, 0.42], "#3A3230", "laine", [0, a, 0], null, undefined, false); for (const q of [-0.26, 0.26]) for (const w of [-0.4, 0.4]) bx(L, [x + q * Math.cos(a) + w * Math.sin(a), y - 0.42, z - q * Math.sin(a) + w * Math.cos(a)], [0.12, 0.5, 0.12], "#3A3230", "mat", undefined, null, undefined, false); }
  for (let i = 0; i < 13; i++) { const x = -190 + 32 * i; bx(L, [x, Y_VILLAGE + 0.1, 250 + 20 * (i % 3)], [30, 0.4, 24], n ? "#E6EDF4" : ["#D0C060", "#A8B050", "#C89A48", "#8EA04A"][i % 4], n ? "neige" : "herbe", [0, 0.4 * (alea(i) - 0.5), 0], null, undefined, false); }
  for (let i = 0; i < 18; i++) { const a = (i / 18) * PI * 2 + 0.2, r = 330 + 90 * alea(i * 5), w = 150 + 90 * alea(i), q = n ? ["#D8E2EE", "#C8D6E6"][i % 2] : s === "automne" ? ["#8A8A5E", "#7A8464"][i % 2] : ["#7E9A62", "#6E8E60"][i % 2]; sp(L, [Math.sin(a) * r, -44, 20 + Math.cos(a) * r], [w, 70 + 46 * alea(i * 3), w * 0.8], q, "sans"); }
  // la maison de maman, juste sous le mur : façade crème, volets jaunes, toit rouge
  const M = repere(MAISON_MAMAN, RY_MAISON); maison(L, M, { l: 9.4, h: 4.2, p: 7, c: "#F6ECD4", toit: n ? "#F2F6FA" : "#B4583A", volets: "#E8C13A", porte: "#5A8A6A" });
  for (const x of [-3.1, 3.1]) { bx(L, [x, 1.0, 0.3], [1.5, 0.34, 0.4], "#8A5A36", "bois", undefined, M, undefined, false); for (let k = 0; k < 8; k++) sp(L, [x - 0.6 + k * 0.17, 1.3 + 0.08 * (k % 2), 0.32], [0.2, 0.18, 0.2], n ? "#F2F6FA" : k % 3 ? "#F7DC4A" : "#F4A83A", "tissu", undefined, M); }
}

// ------------------------------------------------------------------ Ce qui vit : cloches, onde, terre
/** Une cloche de bronze, pendue au pivot `piv`, balancée de l'angle `a` (rad) ; `e` = taille (1 = cloche ordinaire, 0,55 = la petite). `att` = attache de la chaînette. */
export function clocheBronze(L: ListeO, piv: V3, ry: number, a: number, e = 1, att?: V3): void {
  const B = tr(null, piv, [0, ry, a], e, "YXZ"), C = (y: number, d: number, h: number, c = BRONZE) => cy(L, [0, y, 0], [d, h, d], c, "metal", undefined, B, undefined, false);
  bx(L, [0, 0.0, 0], [0.09, 0.2, 0.09], FER, "metal", undefined, B, undefined, false); C(-0.14, 0.26, 0.12); C(-0.3, 0.4, 0.24); C(-0.5, 0.5, 0.2); C(-0.62, 0.62, 0.1, "#D0A04C"); C(-0.685, 0.68, 0.05, "#DDB05A");
  sp(L, [-Math.sin(a * 1.4) * 0.12, -0.72, 0], [0.16, 0.16, 0.16], FER, "metal", undefined, B); if (att) tube(L, pt(B, [0, -0.68, 0]), att, 0.035, "#4A4540", "metal");
}
const pivotDe = (t: Tombe): V3 => { const a = arceauDe(t); return [a[0], hCloche(t) + 0.08, a[2]]; };
const tailleDe = (t: Tombe): number => (t.id === "petite" ? 0.55 : 1);
/** Toutes les cloches muettes. `vent` 0..1 = petit balancement. `sauf` = celles que `sonne` dessine. `maman: false` tant que sa tombe n'existe pas. */
export function cloches(L: ListeO, T: number, o: { sauf?: string[]; vent?: number; maman?: boolean; sans?: Rect[]; plus?: Tombe[] } = {}): void {
  const v = o.vent ?? 0.4; for (const t of o.plus ? [...TOMBES, ...o.plus] : TOMBES) { if (o.sauf?.includes(t.id) || (t.id === "maman" && o.maman === false) || (!o.plus?.includes(t) && dansR(t, o.sans))) continue; clocheBronze(L, pivotDe(t), t.ry, 0.12 * v * Math.sin(T * 1.5 + 0.22 * t.x + 0.13 * t.z) + 0.03 * v * Math.sin(T * 3.7 + t.v), tailleDe(t), ancre(t)); }
}
/** Secondes entre deux frappes. */
export const P_CLOCHE = 0.8;
/** Instants des frappes d'une cloche qui sonne de t0 à t1 : les mêmes à l'image et au son. */
export const frappes = (t0: number, t1: number, p = P_CLOCHE): number[] => Array.from({ length: Math.max(0, Math.ceil((t1 - t0 - 1e-3) / p)) }, (_, i) => t0 + i * p);
/** Angle d'une cloche : elle frémit avant t0, frappe à chaque extrême, s'amortit après t1 (`net` : s'arrête au milieu d'un balancement, en 0,12 s). `coups` = instants libres (berceuse). */
export type Sonnerie = { p?: number; amp?: number; net?: boolean; coups?: number[] };
export function angle(T: number, t0: number, t1: number, o: Sonnerie = {}): number {
  const p = o.p ?? P_CLOCHE, A = o.amp ?? 0.62;
  if (o.coups) { let a = 0; o.coups.forEach((t, i) => { const u = T - t + 0.16; if (u > 0) a += (i % 2 ? -1 : 1) * A * 0.72 * lisse(u / 0.16) * Math.exp(-Math.max(0, u - 0.16) / 0.42) * Math.cos(Math.max(0, u - 0.16) * 5.4); }); return borne(a, -0.8, 0.8); }
  const env = k01(T, t0 - 0.42, t0 + 0.02) * Math.exp(-Math.max(0, T - t1) / (o.net ? 0.045 : 0.55)); return A * env * Math.cos((PI * (T - t0)) / p);
}
/** Plaque ronde tournée vers la caméra. */
const face = (L: ListeO, p: V3, d: number, cam: V3, tex: ReturnType<typeof texOnde>, brut: number): void => { const b = Math.round(brut * 25) / 25; if (b <= 0.01) return; L.p.push({ m: tr(null, p, [-Math.atan2(cam[1] - p[1], Math.hypot(cam[0] - p[0], cam[2] - p[2])), Math.atan2(cam[0] - p[0], cam[2] - p[2]), 0], [d, d, 1], "YXZ"), tex, brut: b, additif: true, alpha: true }); };
/** Durée de vie d'une onde ; diamètre atteint. */
export const D_ONDE = 1.5;
/** Une onde partie du point `p` à l'instant `t0` : anneau très fin qui s'ouvre vers la caméra. `r` = diamètre final, `force` 0..1. */
export function onde(L: ListeO, p: V3, T: number, t0: number, cam: V3, r = 5, force = 1): void { const u = (T - t0) / D_ONDE; if (u < 0 || u > 1) return; face(L, p, 0.7 + (r - 0.7) * (1 - (1 - u) ** 1.7), cam, texOnde(), 0.95 * force * (1 - u) ** 1.2); }
/** Quand la cloche se tait (`t1`), sa dernière onde descend, se couche et se pose au sol comme de la neige : paillettes d'or qui tombent, puis cercle qui s'éteint. 3 s. */
export function ondePosee(L: ListeO, p: V3, T: number, t1: number, r = 5, sol = 0, force = 1): void {
  const u = (T - t1) / 3; if (u < 0 || u > 1) return;
  const d = lisse(borne(u / 0.42)), y = mel(p[1], sol + 0.05, d * d); L.p.push({ m: tr(null, [p[0], y, p[2]], [-PI / 2 * lisse(borne(u / 0.18)), 0, 0], [r * mel(0.55, 1, d), r * mel(0.55, 1, d), 1]), tex: texOnde(), brut: Math.round(25 * 0.8 * force * (1 - lisse(borne((u - 0.4) / 0.6)))) / 25, additif: true, alpha: true });
  for (let i = 0; i < 46; i++) { const a = alea(i * 3) * 6.283, q = Math.sqrt(alea(i * 7)) * r * 0.5, v = borne(u * 3 / (1.1 + 1.3 * alea(i * 5))), k = (1 - lisse(borne((u - 0.6) / 0.4))) * force; if (k < 0.04) continue; sp(L, [p[0] + Math.sin(a) * q + 0.16 * Math.sin(T * 2 + i) * (1 - v), mel(p[1] + 0.5 * alea(i), sol + 0.03, v), p[2] + Math.cos(a) * q], [0.05 * k, 0.05 * k, 0.05 * k], OR, "lum", undefined, null, 1.6); }
}
/** Une cloche qui sonne, complète : balancement, une onde par frappe, lueur, puis l'onde qui se pose. `force` = éclat (nuit 1, plein jour 0,8). */
export function sonne(L: ListeO, id: string | Tombe, T: number, t0: number, t1: number, cam: V3, o: Sonnerie & { r?: number; force?: number; /** false : l'onde ne se pose pas (coupée par un changement de plan) */ pose?: boolean } = {}): void {
  const t = typeof id === "string" ? TOMBE(id) : id, c = centreCloche(t), f = o.force ?? 0.85, r = o.r ?? (t.id === "petite" ? 3.2 : 5); clocheBronze(L, pivotDe(t), t.ry, angle(T, t0, t1, o), tailleDe(t), ancre(t));
  const F = o.coups ?? frappes(t0, t1, o.p); let vif = 0;
  for (const q of F) { onde(L, c, T, q, cam, r, f); onde(L, c, T, q + 0.17, cam, r * 0.72, f * 0.45); if (T >= q) vif = Math.max(vif, Math.exp(-(T - q) / 0.5)); }
  if (vif > 0.02) face(L, c, t.id === "petite" ? 1.2 : 1.9, cam, texHaloOr(), 0.5 * f * vif);
  if (o.pose !== false && F.length) ondePosee(L, c, T, o.coups ? F[F.length - 1] + 0.7 : t1, r, 0, f);
}

/**
 * La terre d'une fosse, pour toute la vidéo : `k` 0 = fosse ouverte et tas à côté ; 1 = refermée, bombée. Entre les deux elle MONTE comme une pâte. `remue` 0..1 : elle bouillonne, les mottes
 * sautent du tas vers la fosse, la poussière fume (`cam` pour la voir). À mettre dans `mobile`, avec `fosses: ["maman"]` dans `cimetiere`. `bosse` = hauteur du bombé final (0,34 ; 0,12 = comme une couverture).
 */
export function terre(L: ListeO, id: IdFosse, k: number, T: number, remue = 0, o: { cam?: V3; bosse?: number; herbe?: number } = {}): void {
  const f = FOSSES[id], h = o.bosse ?? 0.34, NX = 5, NZ = 9, q = borne(k);
  if (q > 0.004) for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) {
    const u = (i + 0.5) / NX * 2 - 1, v = (j + 0.5) / NZ * 2 - 1, dome = (1 - 0.75 * u * u) * (1 - 0.7 * v * v), g = i * 9 + j;
    const pate = mel(0.55, 1, lisse(q)) * dome * (h + 0.9 * q * (1 - q)), y = -f.D + q * f.D + pate - 0.04 + remue * 0.2 * Math.sin(T * 8 + g * 1.9 + 2 * u) * (0.4 + 0.6 * dome);
    bx(L, [f.x + u * f.l / 2 * 1.02, (y - f.D) / 2, f.z + v * f.L / 2 * 1.01], [f.l / NX + 0.07, Math.max(0.02, y + f.D), f.L / NZ + 0.07], (o.herbe ?? 0) > alea(g * 3) ? "#8A9148" : [TERRE, TERRE2, "#66482E"][g % 3], (o.herbe ?? 0) > alea(g * 3) ? "herbe" : "platre", [0.05 * (alea(g) - 0.5), 0.12 * (alea(g * 5) - 0.5), 0.05 * (alea(g * 7) - 0.5)], null, undefined, false);
  }
  if (q > 0.93) dalle(L, [f.x - f.l / 2, f.x + f.l / 2, f.z - f.L / 2, f.z + f.L / 2], -0.4, 0.02, TERRE, "platre", "sol");
  // le tas de terre, à côté, qui fond à mesure
  const tas = tasDe(f), m = Math.sqrt(borne(1 - q * 1.03));
  if (m > 0.06) for (let i = 0; i < 26; i++) { const a = alea(i * 5) * 6.283, r = Math.sqrt(alea(i * 7)), y = (1 - r) * 1.15 * m; bx(L, [tas[0] + Math.cos(a) * r * 0.95 * m, y * 0.8 + 0.06, tas[2] + Math.sin(a) * r * 1.7 * m], [0.62 * m + 0.1, 0.5 * m + 0.05, 0.66 * m + 0.1], [TERRE, TERRE2, "#66482E"][i % 3], "platre", [alea(i) * 1.2, a, alea(i * 3)], null, undefined, i < 2 ? "~tas" : false); }
  if (remue > 0.03) {
    for (let i = 0; i < 22; i++) { const p = 0.55 + 0.4 * alea(i * 3), u = (T / p + alea(i * 11)) % 1, s = (0.13 + 0.17 * alea(i * 5)) * remue, ici = i % 3 === 0; const x0 = ici ? f.x + (alea(i) - 0.5) * f.l : tas[0], z0 = ici ? f.z + (alea(i * 2) - 0.5) * f.L : tas[2] + (alea(i * 9) - 0.5) * 2, x1 = f.x + (alea(i * 7) - 0.5) * f.l, z1 = f.z + (alea(i * 13) - 0.5) * f.L; bx(L, [mel(x0, x1, u), 0.35 + 4 * (0.7 + 0.8 * alea(i * 17)) * remue * u * (1 - u), mel(z0, z1, u)], [s, s * 0.8, s], i % 2 ? TERRE : TERRE2, "platre", [T * 5 + i, T * 4 + i, 0], null, undefined, false); }
    if (o.cam) for (let i = 0; i < 8; i++) { const u = (T * 0.7 + i / 8) % 1, p: V3 = [f.x + (alea(i * 3) - 0.5) * 3, 0.3 + 1.3 * u, f.z + (alea(i * 5) - 0.5) * 4.4], c = o.cam; pq(L, p, [1.5 + 1.6 * u, 1.5 + 1.6 * u], texPoussiere(), { r: [0, Math.atan2(c[0] - p[0], c[2] - p[2]), 0], alpha: true, opac: Math.round(14 * remue * Math.sin(PI * u)) / 20 }); }
  }
}

// ------------------------------------------------------------------ Lumières et air
/** Les vitraux de la chapelle : `lum` 0,35 le jour, 0,8 le soir, 1,9 la nuit. Dans `effets`. */
export function vitraux(L: ListeO, lum: number, cam?: V3): void {
  const l = Math.round(lum * 10) / 10; pq(L, VITRAIL, [2.75, 2.75], texVitrail(), { lum: l, alpha: true }); pq(L, VITRAIL_DOS, [1.9, 1.9], texVitrail(), { lum: l, alpha: true, r: [0, PI, 0] });
  if (cam && lum > 1) { face(L, [VITRAIL[0], VITRAIL[1], VITRAIL[2] + 0.7], 5.5, cam, texHaloOr(), 0.25 * lum / 1.9); face(L, [VITRAIL_DOS[0], VITRAIL_DOS[1], VITRAIL_DOS[2] - 0.7], 4, cam, texHaloOr(), 0.22 * lum / 1.9); }
}
/** Les six lanternes posées, allumées (`k` 0..1). Renvoie leurs lumières. */
export function lanternes(L: ListeO, T: number, k: number, cam: V3): void { if (k > 0.02) LANTERNES.forEach((p, i) => { const v = k * (1 + 0.1 * Math.sin(T * 9 + i * 2)); bx(L, p, [0.28, 0.5, 0.28], "#FFC870", "lum", undefined, null, 1.8 * v, false); face(L, p, 1.9, cam, texHaloOr(), 0.4 * v); }); }
/** Fenêtres du village allumées (`k` 0..1) : dans `effets`, si `village` est dans le décor. */
export function fenetres(L: ListeO, k: number): void { if (k > 0.03) for (const f of FENETRES) if (alea(f.g * 7) < 0.7) L.b.push({ m: f.m, c: "#FFC870", k: "lum", lum: Math.round(18 * k) / 10, nom: false }); }
/** Brume basse au ras des tombes, autour du point regardé (`k` 0..1). `trou` = [x, z, rayon] : elle s'écarte. */
export function brume(L: ListeO, T: number, c: V3, k: number, trou?: V3): void {
  const x0 = Math.round(c[0] / 9) * 9, z0 = Math.round(c[2] / 9) * 9; if (k < 0.03) return;
  for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const x = x0 + i * 9 + 2.5 * Math.sin(T * 0.11 + j * 2), z = z0 + j * 9 + 2 * Math.sin(T * 0.09 + i), d = trou ? lisse(borne((Math.hypot(x - trou[0], z - trou[1]) - trou[2]) / 5)) : 1; for (const [y, o] of [[0.45, 1], [1.05, 0.6]]) { const op = Math.round(20 * k * o * d * 0.5) / 20; if (op > 0.02) pq(L, [x, y + 0.1 * ((i + j + 8) % 3), z], [15, 15], texBrume(), { r: [-PI / 2, 0, (i * 0.7 + j) % 3], alpha: true, brut: 0.5, opac: op }); } }
}
/** Feuilles, pétales ou flocons qui volent autour du point `c` (zone 26 × 9 × 26). */
export function envol(L: ListeO, T: number, c: V3, s: Saison, n = 50, vent = 1): void {
  const C = s === "automne" ? ["#C8642A", "#E09A3A", "#A0442A"] : s === "printemps" ? ["#F6C2D0", "#FBDCE4", "#FFFFFF"] : s === "ete" ? ["#F6F2D8", "#FFFFFF", "#F2E8B0"] : ["#FFFFFF", "#F4F8FC", "#EAF1F8"], h = s === "hiver";
  for (let i = 0; i < n * (h ? 3 : 1); i++) { const p = (h ? 5 : 4.4) + 3 * alea(i * 3), u = (T / p + alea(i * 5)) % 1, x = c[0] + 26 * (alea(i * 7) - 0.5) + vent * (3.4 * u + 0.6 * Math.sin(T * 1.1 + i)), z = c[2] + 26 * (alea(i * 11) - 0.5), y = c[1] + 9 * (1 - u); if (h) sp(L, [x, y, z], [0.1, 0.1, 0.1], "#FFFFFF", "sans"); else bx(L, [x, y, z], s === "ete" ? [0.07, 0.07, 0.07] : [0.24, 0.02, 0.16], C[i % 3], "papier", [T * 2 + i, T * 1.3 + i, T * 1.7], null, undefined, false); }
}
/** Fumée de cheminée (maison de maman, village) à partir de `p`. */
export function fumee(L: ListeO, p: V3, T: number, cam: V3, k = 1): void { for (let i = 0; i < 7; i++) { const u = (T * 0.16 + i / 7) % 1, q: V3 = [p[0] + 3.4 * u * u, p[1] + 5 * u, p[2]]; pq(L, q, [0.9 + 2.4 * u, 0.9 + 2.4 * u], texHalo(), { r: [0, Math.atan2(cam[0] - q[0], cam[2] - q[2]), 0], alpha: true, opac: Math.round(20 * 0.45 * k * Math.sin(PI * Math.min(1, u * 1.1 + 0.05))) / 20 }); } }
/** Haut de la cheminée de la maison de maman. */
export const CHEMINEE: V3 = [21.2, 7.9, 43.6];
