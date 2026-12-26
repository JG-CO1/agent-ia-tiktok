/** Lieu « etages » : ce qui bouge sans être quelqu'un (mouche, rideau, miroir et son reflet, téléphone décroché, compteur d'appels, photo, billes qui montent). PUR, fonctions de T. */
import { cadre, poussiere, rai } from "../../../atelier/decors";
import { bx, cable, cy, liste, pq, sp, type ListeO } from "../../../atelier/dessin";
import { personnage } from "../../../atelier/persos";
import { PI, alea, borne, k01, lisse, mel, pt, tr, type M4, type V3 } from "../../../fleurs/poses";
import { billes, lueur, photo, type Cam3, type Donnees } from "../../commun";
import { H, K, deb, fin, sonneries, type Seg } from "./coupe";
import { FEN, VERRE, Z_G, Z_P } from "./decor";
import { coupRideau, coups40, combineA, decroche, LEVEE, PHOTO, jeu, lache, miroir, mouche, pietine40, reflet } from "./jeu";
import { v2 } from "../../temps";
import { enDuel4 } from "./duel40";
import { affaisse } from "./duel60";
import { RATIO_APPELS, texAppels, texEclatVitre, texReflet } from "./toile";

/** Bouffée de poussière pâle qui s'ouvre et fond. */
export function bouffee(L: ListeO, p: V3, u: number, o: { n?: number; r?: number; dir?: V3; duree?: number; g?: number; e?: number; c?: string } = {}): void {
  const D = o.duree ?? 0.9, k = u / D; if (k <= 0 || k >= 1) return; const R = o.r ?? 0.9, dir = o.dir ?? [0, 0, 0], x = 1 - (1 - k) ** 2.6;
  for (let i = 0; i < (o.n ?? 12); i++) { const g = (o.g ?? 0) + i, a = alea(g * 3) * 2 * PI, q = R * (0.35 + 0.65 * alea(g * 7)) * x, e = (o.e ?? 0.26) * (0.5 + 0.7 * alea(g * 5)) * lisse(k * 7) * (1 - k ** 2.2); if (e < 0.012) continue; sp(L, [p[0] + q * Math.cos(a) + dir[0] * x, p[1] + 0.1 + (0.1 + 0.5 * alea(g * 11)) * x * R * 0.6 + dir[1] * x, p[2] + q * Math.sin(a) + dir[2] * x], [e, e * 0.86, e], i % 3 ? o.c ?? "#E4E8EE" : "#CFD7E0", "neige", undefined, null); }
}
/** Traits de vent d'un coup dans le vide, dans la direction `ry`. */
function vent(L: ListeO, p: V3, ry: number, u: number, n = 9, l = 1.5): void {
  if (u <= 0 || u > 0.34) return; const k = u / 0.34, M = tr(null, p, [0, ry, 0]);
  for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI + 0.4, r = 0.28 + 0.2 * alea(i * 7); bx(L, [r * Math.cos(a), r * Math.sin(a), 0.2 + l * (1 - (1 - k) ** 2) * (0.6 + 0.4 * alea(i))], [0.028, 0.028, 0.55 * (1 - k) + 0.05], "#FFFFFF", "lum", undefined, M, 0.9 * (1 - k) + 0.1, false); }
}

// ------------------------------------------------------------------ La galerie
/** Le rideau : vingt lés de toile pâle qui ondulent ; le vent de la fenêtre le gonfle, un poing l'enfonce. */
function rideau(L: ListeO, d: Donnees, T: number): void {
  const q = coupRideau(d, T), n = 17, h = FEN.y1 + 0.3, l = 2.15 / n, x0 = FEN.x0 - 0.1, Y = [h, 5.2, 2.7, 0.05];
  const X = (i: number) => x0 + l * (i + 0.5), Z = (i: number, y: number) => { const b = (h - y) / h; return Z_G + 0.42 + 0.1 * Math.sin(i * 1.9) + b * (0.24 + 0.2 * Math.sin(T * 1.1 + i * 0.22) + 0.09 * Math.sin(T * 2.3 + i * 0.5)) - q.k * 0.62 * Math.exp(-(((X(i) - q.p[0]) / 0.55) ** 2) - ((y - q.p[1]) / 0.9) ** 2) + 0.12 * q.k * b * Math.sin(i * 0.9 + T * 9); };
  for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const y1 = Y[j], y2 = Y[j + 1], a = Z(i, y1), b = Z(i, y2); bx(L, [X(i), (y1 + y2) / 2, (a + b) / 2], [l * 1.5, Math.hypot(y1 - y2, a - b) + 0.012, 0.07], i % 2 ? "#DCE6F2" : "#EDF3FA", "tissu", [Math.atan2(b - a, y2 - y1) + PI, 0, 0], null, undefined, false); }
  for (let i = 0; i < n; i += 3) cy(L, [X(i), FEN.y1 + 0.34, Z_G + 0.42], [0.17, 0.05, 0.17], "#5E6A80", "metal", [0, 0, PI / 2], null, undefined, false);
}
/** La mouche : trois points noirs, deux ailes floues, et sa trace en pointillé. */
function mouchePt(L: ListeO, d: Donnees, T: number): void {
  const p = mouche(d, T); if (!p) return; const s = H.seg(d, T) as Seg, a = enDuel4(d, T) ? 0 : deb(d, s), av = mouche(d, Math.max(a, T - 0.03)) ?? p, ry = Math.atan2(p[0] - av[0], p[2] - av[2]), M = tr(null, p, [0, ry, 0], s === "QUA-7" ? 1.1 : 1.35), f = s === "QUA-7" && T > K(d).attend + 1.0 ? 0.1 : 0.5 + 0.5 * Math.sin(T * 90);
  sp(L, [0, 0, 0], [0.13, 0.12, 0.19], "#23272F", "lisse", undefined, M); sp(L, [0, 0.01, 0.11], [0.1, 0.1, 0.09], "#3A2F38", "lisse", undefined, M); for (const q of [-1, 1]) bx(L, [q * 0.1, 0.07, -0.03], [0.17, 0.012, 0.09], "#EAF1FA", "verre", [0, q * 0.5, q * (0.2 + 0.9 * f)], M, undefined, false);
  if (s !== "QUA-7" || T < K(d).attend + 0.95) for (let i = 1; i < 12; i++) { const t = T - 0.045 * i; if (t < a) break; const z = mouche(d, t); if (z && i % 2 && Math.hypot(z[0] - p[0], z[1] - p[1], z[2] - p[2]) > 0.06) sp(L, z, [0.045, 0.045, 0.045], "#3C4656", "sans", undefined, null); }
}
/** Le miroir sur pied : un cadre de bois pâle, une vitre, deux jambes qui se déplient quand on le pose. */
function miroirBois(L: ListeO, d: Donnees, T: number): void {
  const m = miroir(d, T), M = tr(null, m.p, [0, m.ry, m.rz]), { l, y0, y1, b } = VERRE, h = y1 - y0, ym = (y0 + y1) / 2, c = "#C7CEDA", c2 = "#9AA6BC";
  for (const s of [-1, 1]) { bx(L, [s * (l + b / 2), ym, 0], [b, h + 2 * b, 0.16], c, "bois", undefined, M, undefined, "miroir"); bx(L, [s * (l + b / 2), y1 + 0.32, 0], [0.32, 0.18, 0.2], c2, "bois", undefined, M, undefined, "miroir"); bx(L, [s * (l + b / 2), y0 - 0.27, 0], [0.34, 0.1, 0.3], c2, "bois", undefined, M, undefined, "miroir"); }
  for (const y of [y0 - b / 2, y1 + b / 2]) bx(L, [0, y, 0], [2 * l, b, 0.16], c, "bois", undefined, M, undefined, "miroir"); bx(L, [0, y1 + 0.34, 0], [1.1, 0.2, 0.14], c2, "bois", undefined, M, undefined, "miroir");
  for (const s of [-1, 1]) bx(L, [s * (l + b / 2), 0.06, 0], [0.16, 0.1, 0.2 + 1.0 * m.pose], c2, "bois", undefined, M, undefined, "miroir"); // deux pieds en T, qui se déplient quand on le pose
}
/** Ce qu'on voit dans la vitre. De face : la salle, puis l'autre 40, vrai second acteur à sa vraie place symétrique ; de dos : une planche. */
function vitre(L: ListeO, d: Donnees, T: number, cam: Cam3): void {
  const m = miroir(d, T), M = tr(null, m.p, [0, m.ry, m.rz]), { l, y0, y1 } = VERRE, h = y1 - y0, I = M.clone().invert(), c = pt(I, cam.pos), R = reflet(d, T);
  if (!R || c[2] < 0.25) { bx(L, [0, (y0 + y1) / 2, -0.02], [2 * l + 0.04, h + 0.04, 0.05], "#A7866A", "bois", undefined, M, undefined, false); if (c[2] > 0) pq(L, [0, (y0 + y1) / 2, 0.02], [2 * l, h], texReflet(), { M, rug: 0.25 }); }
  else {
    const D = 2.2, k = (c[2] + D) / c[2], X = (x: number) => c[0] + (x - c[0]) * k, Y = (y: number) => c[1] + (y - c[1]) * k;
    pq(L, [X(0), Y((y0 + y1) / 2), -D], [2 * l * k, h * k], texReflet(), { M, brut: 0.95 });
    // l'autre 40 : on ne garde que ce que la vitre montre (vu de la caméra)
    const G = liste(); personnage(G, R, T); const dedans = (x: { m: M4 }, bord: number): boolean => { const e = x.m.elements, q = pt(I, [e[12], e[13], e[14]]); if (q[2] > -0.02) return false; const u = c[2] / (c[2] - q[2]), a = c[0] + (q[0] - c[0]) * u, b = c[1] + (q[1] - c[1]) * u, r = 0.42 * Math.max(Math.hypot(e[0], e[1], e[2]), Math.hypot(e[8], e[9], e[10])) * u, h2 = 0.42 * Math.hypot(e[4], e[5], e[6]) * u; return Math.abs(a) + r < l + bord && b - h2 > y0 - bord - 0.1 && b + h2 < y1 + bord; }; // une pièce qui dépasserait du cadre n'est pas dessinée
    for (const x of G.b) if (dedans(x, 0.24)) L.b.push({ ...x, nom: false }); for (const x of G.c) if (dedans(x, 0.24)) L.c.push({ ...x, nom: false }); for (const x of G.s) if (dedans(x, 0.24)) L.s.push({ ...x, nom: false }); for (const x of G.p) if (dedans(x, 0.02)) L.p.push(x);
  }
  if (c[2] > 0) pq(L, [0, (y0 + y1) / 2, 0.035], [2 * l, h], texEclatVitre(), { M, alpha: true, additif: true, opac: 0.1 });
}
/** Le petit rond de buée de sa main, et la lumière qui entre par la fenêtre. */
function vieGalerie(L: ListeO, d: Donnees, T: number, cam: Cam3): void {
  const s = H.seg(d, T) as Seg, j = jeu(d, T); poussiere(L, T, { c: [0, 3.4, -1.5], s: [18, 6, 7] }, 60, "#F6F8FF", 0.95); rai(L, [5.6, 6.6, Z_G], [2.6, 0.2, 0.6], 1.3, cam.pos, 0.16); mouchePt(L, d, T); vitre(L, d, T, cam);
  if (enDuel4(d, T)) return;
  if (j.g40) { const g = j.g40; if (s === "QUA-1" || s === "QUA-2") coups40(d).forEach((t, i) => { const b = pt(g.sq.torse, [i % 2 ? 0.5 : -0.5, 0.85, 1.3]); vent(L, b, g.ry, T - t, 9, 1.4); }); }
  if (s === "QUA-4") [0.35, 1.05, 1.75].forEach((t, i) => { if (j.g40) vent(L, pt(j.g40.sq.torse, [i % 2 ? 0.5 : -0.5, 0.85, 1.3]), j.g40.ry, T - deb(d, s) - t); });
  if (s === "QUA-2") for (const t of pietine40(d)) if (j.g40) bouffee(L, pt(tr(null, j.g40.p, [0, j.g40.ry, 0]), [-0.25, 0, 0.5]), T - t, { n: 11, r: 1.1, duree: 0.7, g: 40 });
  if (s === "QUA-4" || s === "QUA-5") { const t = K(d).devant, m = miroir(d, T); bouffee(L, [m.p[0], 0, m.p[2]], T - t, { n: 14, r: 1.7, duree: 0.8, g: 90, e: 0.3 }); }
}

// ------------------------------------------------------------------ Le palier
/** Le compteur : un chiffre de plus à chaque sonnerie que personne ne prend. */
export const appels = (d: Donnees, T: number): number => 2907 + sonneries(d).filter((t) => T > t + 0.95).length;
/** La 60 a-t-elle le combiné en main : sa place, son inclinaison, son cordon qui pend. */
function combine(L: ListeO, d: Donnees, T: number): void {
  const s = H.seg(d, T) as Seg, g = jeu(d, T).g60; if (!g || !decroche(d, T)) return; const k = K(d), c = combineA(d, T, s, g.sq), leve = s === "SOI-9" ? k01(T, k.leve + 0.6, k.leve + 1.2) : 1, coeur = s === "SOI-12" ? k01(T, k.tete - 0.05, k.oublie + 0.4) : s.startsWith("QUI") ? 1 : 0;
  const O = tr(g.sq.torse, [0, 0, 0]), A = O.clone(); A.setPosition(...pt(g.sq.torse, [0, 0, 0]).map((x, n) => c[n] + (pt(g.sq.torse, [-0.17, 0, 0.12])[n] - x) * leve * (1 - coeur)) as V3); const M = tr(A, [0, 0, 0], [mel(0, 0.1, leve), mel(0, 0.25, leve) * (1 - coeur), mel(mel(0, 1.42, leve), 0.5, coeur)]), i = "#E9E2CE";
  bx(L, [0, 0.03, 0], [0.62, 0.1, 0.12], i, "lisse", undefined, M, undefined, false); for (const q of [-1, 1]) bx(L, [q * 0.25, -0.05, 0.02], [0.15, 0.12, 0.17], i, "lisse", undefined, M, undefined, false);
  const a = pt(g.sq.torse, [0.24, 0.32, 0.46]), b = pt(M, [-0.3, 0, 0]); cable(L, a, b, 0.22 + 0.16 * leve * (1 - coeur) + 0.03 * Math.sin(T * 2.1), 0.035, "#D8D0BC", 10);
}
function viePalier(L: ListeO, d: Donnees, T: number, cam: Cam3): void {
  const s = H.seg(d, T) as Seg, k = K(d), g = jeu(d, T).g60, n = jeu(d, T).nino; poussiere(L, T, { c: [0, 3, -1], s: [15, 6, 7] }, 50, "#FFF1E2", 0.9); const dy = affaisse(d, T); for (const x of [2.05, -4.35]) lueur(L, [x, 4.95 + dy, Z_P + 0.6], cam.pos, 1.7, 0.42 + 0.03 * Math.sin(T * 3 + x), "#FFD9B8");
  lueur(L, [11.0, 6.0 + dy, Z_P + 0.5], cam.pos, 4.4, 0.4 + 0.05 * Math.sin(T * 1.2), "#E4DCFF"); if (!g) return; combine(L, d, T);
  // la sonnerie : des arcs qui s'ouvrent de part et d'autre du téléphone
  const tel = pt(g.sq.torse, v2(d) ? [-0.47, -0.16, 0.56] : [0, 0.46, 0.5]); for (const t of sonneries(d)) { const u = T - t; if (u < 0 || u > 1.1 || decroche(d, T)) continue; for (const w of [0, 0.5]) { const v = (u - w) / 0.5; if (v <= 0 || v >= 1) continue; for (const q of [-1, 1]) for (let i = 0; i < 3; i++) { const R = 0.5 + 0.24 * i + 0.18 * v, M = tr(null, tel, [0, Math.atan2(cam.pos[0] - tel[0], cam.pos[2] - tel[2]), 0]); for (let z = -2; z <= 2; z++) { const a = z * 0.17; bx(L, [q * R * Math.cos(a), R * Math.sin(a), 0.1], [0.05, R * 0.17, 0.02], "#FFF4DC", "lum", [0, 0, q * a], M, 0.2 + 1.0 * Math.sin(PI * v), false); } } } }
  // la petite voix : une lueur pêche qui bat au bout du fil
  if (decroche(d, T)) { const c = combineA(d, T, s, g.sq), v = s === "SOI-9" ? k01(T, k.maman - 0.5, k.maman) : s === "SOI-10" || s === "SOI-11" ? 1 : s === "SOI-12" ? 0.8 : 0.35; lueur(L, [c[0], c[1], c[2] + 0.05], cam.pos, 0.95 + 0.2 * Math.abs(Math.sin(T * 5.2)), v * (0.45 + 0.35 * Math.abs(Math.sin(T * 5.2) * Math.sin(T * 2.3))), "#FFC9A8"); }
  // Nino qui part en glissade, et ses genoux à elle sur le tapis
  if (!v2(d) && (s === "SOI-1" || s === "SOI-2" || s === "SOI-3")) { const t0 = [k.q60 + 0.12, k.par + 0.24, k.trois + 0.26][s === "SOI-1" ? 0 : s === "SOI-2" ? 1 : 2]; for (let i = 0; i < 4; i++) bouffee(L, [n.p[0] + (n.p[0] > 0 ? -1 : 1) * (0.2 + 0.3 * i), 0, n.p[2] + 0.1], T - t0 - 0.42 + 0.03 * i, { n: 9, r: 0.8, duree: 0.8, g: i * 31, e: 0.26 }); vent(L, pt(g.sq.torse, [s === "SOI-2" ? 0.6 : -0.6, 0.18, 0.9]), n.p[0] > 0 ? 1.2 : -1.2, T - t0, 6, 1.0); }
  if (s === "SOI-11") bouffee(L, [0, 0, -0.6], T - k.genoux - 0.06, { n: 16, r: 1.4, duree: 0.9, g: 300, e: 0.28 });
}

// ------------------------------------------------------------------ La vis
/** La photo entre ses deux mains : les prénoms sont partis, le grand s'efface en gris. */
export function photoTenue(L: ListeO, d: Donnees, T: number): void {
  const s = H.seg(d, T) as Seg; if (s !== "GRA-1" && s !== "GRA-2") return; const k = K(d), n = jeu(d, T).nino, so = s === "GRA-1" ? k01(T, deb(d, s) + 0.1, deb(d, s) + 0.75) : 1, gris = s === "GRA-1" ? 1 : 1 - k01(T, k.ygrand - 0.4, k.ygrand + 0.15);
  const M = s === "GRA-2" ? tr(n.sq.torse, LEVEE, [0.08, PI - 0.12, 0.04 + 0.01 * Math.sin(T * 1.7)]) : tr(n.sq.torse, PHOTO(so), [mel(0.6, 0.98, so) + PI, 0, PI]); photo(L, [0, 0, 0], 0, { noms: 0, grand: gris, s: 0.92, M });
}
/** Les souvenirs qu'il donne en montant : des billes bleutées quittent sa main et filent vers le haut du puits. */
export const lachers = (d: Donnees): number[] => { const a = deb(d, "GRA-3"), b = fin(d, "GRA-3"); return Array.from({ length: 16 }, (_, i) => mel(a - 0.55, b - 0.15, i / 15)); };
function vieVis(L: ListeO, d: Donnees, T: number, cam: Cam3): void {
  const s = H.seg(d, T) as Seg; poussiere(L, T, { c: [0, 6, -1], s: [8, 9, 7] }, 60, "#E6E8FF", 0.9);
  // des souvenirs déjà donnés montent sans bruit dans le puits
  billes(L, Array.from({ length: 22 }, (_, i) => { const y = ((alea(i * 3) * 22 + T * (0.45 + 0.35 * alea(i * 5))) % 22) - 3, a = i * 2.4 + T * 0.1; return { p: [1.9 * Math.sqrt(alea(i * 7)) * Math.cos(a), y, 1.0 * Math.sin(a) - 0.6] as V3, t: 0.09 + 0.09 * alea(i * 11), k: 0.5 + 0.2 * Math.sin(T * 1.7 + i) }; }), T, cam);
  if (s === "GRA-3") { const P: Array<{ p: V3; t: number; k: number }> = []; for (const [i, t] of lachers(d).entries()) { const u = T - t; if (u < 0 || u > 2.4) continue; const m = lache(d, t, i), w = k01(u, 0, 1.6), a = i * 1.9; P.push({ p: [mel(m[0], m[0] * 0.75 + 0.4 * Math.sin(a), w), m[1] + 0.25 * u + 1.35 * u * u, mel(m[2], m[2] * 0.75 + 0.3 * Math.cos(a), w)], t: 0.12 + 0.12 * lisse(u * 3), k: 0.62 * borne(u * 5) }); } billes(L, P, T, cam); }
  photoTenue(L, d, T);
}
/** Le ciel par les fenêtres : quelques lumières pâles, très loin. */
export function dehors(L: ListeO, T: number, ou: string): void { if (ou === "galerie") return; for (let i = 0; i < 40; i++) { const a = alea(i) * 2 * PI; sp(L, [70 * Math.sin(a), 4 + 40 * alea(i * 3) + Math.sin(T * 0.2 + i), -60 - 20 * alea(i * 5)], [0.4, 0.4, 0.4], "#DCE6FF", "lum", undefined, null, 0.8); } }

export function mobile(d: Donnees, T: number, ou: string): ListeO {
  const L = liste(); if (ou === "galerie") { rideau(L, d, T); miroirBois(L, d, T); }
  if (ou === "palier") cadre(L, [-6.2, 5.3 + affaisse(d, T), Z_P + 0.08], 0, [1.9, 1.9 * RATIO_APPELS], texAppels(appels(d, T)), "#6A5546", 0);
  return L;
}
export function vie(L: ListeO, d: Donnees, T: number, cam: Cam3, ou: string): void { dehors(L, T, ou); if (ou === "galerie") vieGalerie(L, d, T, cam); else if (ou === "palier") viePalier(L, d, T, cam); else vieVis(L, d, T, cam); }
