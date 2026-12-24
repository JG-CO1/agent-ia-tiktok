/** « La radio » (radio) — TOUTES les bandes de papier d'un instant : celle qui sort de la radio, celles des cheminées, le nuage des 312, les deux « tu m'manques » qui s'emboîtent. PUR. */
import { E, EA, HP, H, MICRO, H_TETE_MIC, PI, PYL, HPYL, SH, alea, borne, courbe, elan, fen, k01, lisse, mel, mv, plus, type Courbe, type Donnees, type V3 } from "./histoire";
import { bande, type Ruban } from "./objets";
import { RANG, longueur } from "./toile";
import { MAISONS, cheminee, solRoute } from "./lieux";
import { acteurs, autoV, boiteA, cheminV, mainP, porteI, zVelo } from "./acteurs";
import { pt } from "../fleurs/poses";
import type { ActeurM } from "../atelier/persos";
import { BOITE, CAISSE, S_BOITE } from "./histoire";

const GRIB = [RANG.g1, RANG.g2, RANG.g3];
// ------------------------------------------------------------------ La cuisine : du haut-parleur jusque sous le nez d'Ilyes
const C_NEZ = courbe([HP, plus(HP, [0.02, 0.03, 0.42]), [-1.2, 1.56, -0.42], [-0.92, 1.47, 0.06], [-0.4, 1.43, 0.3], [0.35, 1.43, 0.32], [0.95, 1.46, 0.22], [1.2, 1.5, 0.05]], 12);
export const H_NEZ = 0.32;
/** Gros plan du cadran : la bande tourne au ras du meuble, son texte entier tient dans le cadre. */
const C_CAD = courbe([HP, plus(HP, [0.02, -0.02, 0.3]), [-1.3, 1.33, -0.95], [-1.02, 1.27, -0.8], [-0.6, 1.26, -0.8], [-0.2, 1.3, -0.95]], 12);
function nez(d: Donnees, T: number, s: string): Ruban[] {
  const e = E(d); let tete: number, vg = 0.02;
  if (s === "cadran") return [bande(C_CAD, 0, C_CAD.l * (0.96 + 0.03 * Math.sin(T * 7)), RANG.manque, 0.15, { T, vague: 0.012, n: 36, lum: 1.12, marge: 0.05 })];
  if (s === "jaillit" || s === "cadran" || s === "efface0") { const k = 1 - Math.exp(-(T + 0.13) / 0.13); tete = C_NEZ.l * (k + 0.05 * Math.exp(-T * 3) * Math.sin(T * 16)); vg = 0.03 + 0.05 * Math.exp(-T * 2.2); }
  else if (T < e.sort) { const k = k01(T, e.c("annonce") + 0.05, e.sort); if (k <= 0) return []; tete = 0.12 + 0.55 * k + 0.03 * Math.sin(T * 9); }
  else tete = 0.67 + (C_NEZ.l - 0.67) * elan(T, e.sort, 0.17);
  return [bande(C_NEZ, 0, Math.min(tete, C_NEZ.l * 1.02), RANG.manque, H_NEZ, { T, vague: vg, n: 36, lum: 1.2, marge: 0.14 })];
}
// ------------------------------------------------------------------ Dehors
const C_FEN = courbe([[2.4, 2.45, 0.7], [1.75, 3.05, 1.0], [1.05, 3.42, 1.2], [0.2, 3.55, 1.25], [-0.65, 3.6, 1.2], [-1.6, 4.3, 1.7], [-3.2, 6.8, 3.2]], 12);
const HAUT: V3 = [PYL[0], PYL[1] + HPYL * 0.94, PYL[2]];
const C_VILLE: Courbe[] = MAISONS.map((m, i) => { const a = cheminee(m), q = mv(a, HAUT, 0.45); const o = q[0] - PYL[0], w = Math.max(0, 3.4 - Math.abs(o)) * (o < 0 || (o === 0 && i % 2) ? -1 : 1); q[0] += w; return courbe([a, [a[0], a[1] + 1.6, a[2]], [mel(a[0], q[0], 0.4) + 2 * (alea(i) - 0.5), a[1] + 4.5 + 2 * alea(i * 3), mel(a[2], q[2], 0.4)], [q[0] + 2.5 * (alea(i * 5) - 0.5), Math.max(q[1], 11) + 3 * alea(i * 7), q[2]], [mel(q[0], HAUT[0], 0.25), HAUT[1] + 0.4, mel(q[2], HAUT[2], 0.7)], HAUT], 8); });
const versPylone = (T: number): Ruban[] => C_VILLE.flatMap((C, i) => [0, 1, 2].map((k) => { const l = 3.0 + alea(i + k), u = ((T * (3.6 + alea(i * 3)) + (k * C.l) / 3 + alea(i) * 9) % (C.l + l)) - 0; return bande(C, Math.max(0, u - l), Math.min(C.l, u), GRIB[(i + k) % 3], 0.5 * k01(C.l - u + l, 0, 3), { T, n: 10, vague: 0.22, g: i, up: [0, 0.8, 0.6], lum: 1.35, txt: "milieu" }); })).filter((r) => r.h > 0.03 && r.S[r.S.length - 1] > 0.2);
/** Le long message d'Ilyes, qui part du pylône et court vers la vallée. */
const C_ONDE = courbe([HAUT, [5.5, 21.5, -20], [0, 20.4, -13], [-5, 17.6, -7], [-7, 14.2, -1], [-3, 11.6, 4], [4, 9.5, 9], [14, 8, 16]], 12);
const C_ROUTE: Courbe[] = Array.from({ length: 7 }, (_, i) => { const x = -4.2 + 1.5 * i, y = 3.5 + 1.3 * alea(i * 3); return courbe([[x * 4, -15, -46], [x * 2.8, -7 + 2 * alea(i), -26], [x * 1.6, 0.2 + y * 0.5, -11], [x, y + 0.6, -2], [x * 0.9, y + 2.4, 5], [x, y + 5, 12]], 9); });
/** Au-dessus de la vallée, dans l'axe de la caméra : (loin, à droite, plus haut que l'objectif). */
const valC = (xs: number): Courbe => courbe(([[48, 22, 16.5], [46, 12, 16], [43, 3, 14.4], [40, -4, 12.8], [32, -4.6, 8.4], [21, -2.6, 4.0], [13, -0.2, 1.0]] as V3[]).map(([a, b, y]): V3 => [xs + 7.3 - 0.585 * a + 0.81 * b, 3 + y, 11.5 - 0.81 * a - 0.585 * b]), 12);
// ------------------------------------------------------------------ La salle : les messages descendent de la verrière et trouvent leur boîte
const C_SALLE: Courbe[] = Array.from({ length: 18 }, (_, i) => { const cote = i % 3, y = 2.4 + 9.5 * alea(i * 7), a: V3 = [3.4 * (alea(i) - 0.5), SH + 1.5, -0.6 + 2.4 * (alea(i * 3) - 0.5)], b: V3 = cote === 0 ? [8 * (alea(i * 5) - 0.5), y, -5.0] : [cote === 1 ? -4.1 : 4.1, y, -4 + 5.5 * alea(i * 5)], w = i * 1.7; return courbe([a, [a[0] * 0.8 + Math.sin(w), SH - 2.5, a[2] - 0.6], [mel(a[0], b[0], 0.35) + 1.2 * Math.cos(w), mel(SH, y, 0.55), mel(a[2], b[2], 0.45)], [mel(a[0], b[0], 0.8), y + 0.7, mel(a[2], b[2], 0.8)], b], 9); });
const ranger = (T: number, v = 1.7): Ruban[] => C_SALLE.map((C, i) => { const l = 1.35, u = (T * v * (0.8 + 0.4 * alea(i * 11)) + alea(i * 13) * 20) % (C.l + l); return bande(C, Math.max(0, u - l), Math.min(C.l, u), GRIB[i % 3], 0.2, { T, n: 9, vague: 0.09, g: i, up: [0.2, 1, 0.5], lum: 1.3, txt: "milieu" }); }).filter((r) => r.S[r.S.length - 1] > 0.12);
const trouve = (A: ActeurM[], id: string) => A.find((a) => a.id === id)!;
// ------------------------------------------------------------------ Le nuage des 312
export const NB_BANDES = 312;
/** 1 = la bande ne croise pas le visage vu de la caméra, 0 = elle passerait devant : elle s'amincit jusqu'à disparaître. */
function degage(cam: V3, tete: V3, P: V3[]): number {
  const f: V3 = [tete[0] - cam[0], tete[1] - cam[1], tete[2] - cam[2]], D = Math.hypot(...f), lh = Math.hypot(f[0], f[2]) || 1, dr: V3 = [f[2] / lh, 0, -f[0] / lh]; let m = 9;
  for (const p of P) { const q: V3 = [p[0] - cam[0], p[1] - cam[1], p[2] - cam[2]], z = (q[0] * f[0] + q[1] * f[1] + q[2] * f[2]) / D; if (z < 0.2 || z > D - 0.1) continue; const k = D / z, x = Math.abs((q[0] * dr[0] + q[2] * dr[2]) * k), y = Math.abs(q[1] * k - f[1]); m = Math.min(m, Math.max(x - 0.55, y - 0.85)); }
  return k01(m, 0.04, 0.34);
}
/** Toutes jaillissent de la boîte puis tournent lentement, comme un vol d'oiseaux ; aucune ne passe devant son visage. */
export function nuage(d: Donnees, T: number, cam: V3, n = NB_BANDES, t0 = E(d).ouvre + 0.04, y0 = porteI(d, T), dur = 1.5, libre = false): Ruban[] {
  const R: Ruban[] = [], c: V3 = [CAISSE[0], 0, 0.15], yf = y0 + 2.0, ca = Math.atan2(cam[0] - c[0], cam[2] - c[2]);
  for (let i = 0; i < n; i++) {
    const a1 = alea(i * 3 + 1), a2 = alea(i * 7 + 2), a3 = alea(i * 11 + 3), u = T - t0 - dur * (i / n) ** 0.85; if (u <= 0) continue;
    const g = 1 - Math.exp(-u / 0.62), h0 = 0.14 + 0.065 * a3, h = h0 * k01(u, 0, 0.12), rang = i % 5 === 0 ? RANG.manque : i % 11 === 3 ? RANG.anniv : i % 7 === 2 ? RANG.ose : GRIB[i % 3], l = longueur(rang, h0) + 0.12;
    const r0 = 0.32 + (1.15 + 2.45 * a1) * g, om = (0.5 + 0.4 * a2) / (0.7 + 0.16 * r0), th = i * 2.39996 + om * u + 1.1 * (1 - Math.exp(-u / 0.35)), yi = 0.55 + 8.6 * a2 ** 1.25 + y0 * 0.35, yc = 0.72 + (yi - 0.72) * (1 - Math.exp(-u / 0.95)) + 0.14 * Math.sin(T * 1.3 + i);
    // devant lui : elle passe au-dessus de ses cheveux ou sous ses pieds ; sinon elle s'efface
    const devant = lisse(borne((Math.cos(th - ca) - 0.15) / 0.5)), r = mel(r0, Math.min(r0, 2.0 + 0.4 * a1), devant), monte = yi > 2.1, but = monte ? Math.max(yc, yf + 0.95 + 0.9 * a3) : Math.min(yc, y0 - 0.12 - 0.5 * a3), cache = libre ? 1 - devant : monte ? 1 : 1 - devant * (1 - k01(y0, 0.9, 1.5)), pousse = devant * (but - yc) * g;
    const dx = c[0] + Math.sin(th) * r - cam[0], dz = c[2] + Math.cos(th) * r - cam[2], pr = k01(Math.hypot(dx, yc - cam[1], dz), 1.6, 3.8) * cache * (1 - devant * (1 - k01(Math.max(y0 - 0.05 - yc - pousse, yc + pousse - yf - 0.55), 0, 0.3))); if (pr * h < 0.02) continue;
    const m = 7, P: V3[] = []; for (let j = 0; j <= m; j++) { const q = th - ((1 - j / m) * l) / Math.max(0.55, r); P.push([c[0] + Math.sin(q) * r, yc + pousse + 0.06 * Math.sin(q * 5 + i + T * 1.7) + 0.1 * (a3 - 0.5) * (j - m / 2), c[2] + Math.cos(q) * r]); }
    const vis = degage(cam, [CAISSE[0], y0 + 2.25, CAISSE[2] + 0.12], P); if (vis * pr * h < 0.02) continue;
    if (P.some((p) => p[1] < 0.12)) for (const p of P) p[1] = Math.max(p[1], 0.14 + 0.04 * alea(i));
    R.push(bande(courbeDe(P), 0, 1e9, rang, h * pr * vis, { n: m, T, vague: 0.02, g: i, up: [0.35 * (a1 - 0.5), 1, 0.35 * (a3 - 0.5)], lum: 1.04 + 0.16 * a2, txt: "milieu" }));
  }
  return R;
}
/** Courbe donnée directement par ses points (sans lissage). */
const courbeDe = (P: V3[]): Courbe => { const s = [0]; for (let i = 1; i < P.length; i++) s.push(s[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2])); return { P, s, l: s[s.length - 1] }; };
/** Bandes lointaines qui dérivent derrière les petites scènes de lumière. */
const derive = (T: number, n: number, yb = 0): Ruban[] => Array.from({ length: n }, (_, i) => { const a = PI + 2.3 * (alea(i) - 0.5) * 1.5, r = 5.4 + 5 * alea(i * 3), y = yb - 1.5 + 9 * alea(i * 5) + 0.3 * Math.sin(T * 0.8 + i), th = a + 0.09 * T * (0.6 + alea(i * 7)), l = 1.7; return bande(courbeDe(Array.from({ length: 7 }, (_, j): V3 => { const q = th + ((j / 6 - 0.5) * l) / r; return [Math.sin(q) * r, y + 0.12 * Math.sin(q * 9 + T), Math.cos(q) * r]; })), 0, 1e9, GRIB[i % 3], 0.24, { n: 6, T, g: i, up: [0.3 * (alea(i * 9) - 0.5), 1, 0], lum: 1.05, txt: "milieu" }); });
/** Banderole au-dessus d'une petite scène : elle arrive par la droite et se pose. */
const banderole = (T: number, t0: number, rang: number, c: V3, h: number, ry = 0): Ruban[] => { const l = longueur(rang, h) + 0.36, k = elan(T, t0, 0.2); if (k < 0.02) return []; const P: V3[] = Array.from({ length: 19 }, (_, j) => { const x = (j / 18 - 0.5) * l + (1 - k) * 4.5, y = 0.16 * Math.cos((x / l) * PI) + 0.03 * Math.sin(T * 2 + x * 2), z = 0.1 * Math.sin(x * 2.2 + T * 2.4) + 0.25 * (x / l) * (x / l); return [c[0] + x * Math.cos(ry) + z * Math.sin(ry), c[1] + y, c[2] - x * Math.sin(ry) + z * Math.cos(ry)]; }); return [bande(courbeDe(P), 0, 1e9, rang, h, { n: 18, T, vague: 0, txt: "milieu", lum: 1.14 })]; };
/** Bandes qui débordent de la boîte fermée. */
function debord(d: Donnees, T: number, p: V3): Ruban[] {
  const [w, h, z] = S_BOITE; return Array.from({ length: 11 }, (_, i) => { const a = -1.35 + 2.7 * (i / 10) + 0.1 * Math.sin(T * 2.2 + i), x = p[0] + Math.sin(a) * w * 0.5, zz = p[2] + Math.cos(a) * z * 0.5, y = p[1] + h + 0.0, o = 0.16 + 0.14 * alea(i * 3), up = 0.1 + 0.2 * alea(i * 5) + 0.03 * Math.sin(T * 3 + i), dx = Math.sin(a), dz = Math.cos(a); return bande(courbe([[x - dx * 0.12, y - 0.03, zz - dz * 0.12], [x + dx * 0.05, y + 0.02, zz + dz * 0.05], [x + dx * o, y + up, zz + dz * o], [x + dx * (o + 0.16), y + up * 0.55, zz + dz * (o + 0.16)]], 5), 0, 1e9, RANG.vide, 0.13, { n: 9, T, g: i, up: [Math.cos(a), 0.1, -Math.sin(a)], lum: 1.25 }); });
}

export function rubans(d: Donnees, T: number, cam: V3): Ruban[] {
  if (T >= 210) return [...nuage(d, 211, cam, 70, 209.4, 0.35, 0.9), ...debord(d, 0.6, BOITE)];
  if (T >= 200) return [bande(C_NEZ, 0, C_NEZ.l, RANG.manque, 0.36, { T: 0.4, n: 36, lum: 1.12, marge: 0.05 })];
  const e = E(d), s = H.seg(d, T);
  switch (s) {
    case "jaillit": case "cadran": case "efface0": case "annonce": case "sort": return nez(d, T, s);
    case "lahaut": { const l = 2.25, u = 3.4 * (1 - Math.exp(-(T - e.dehors + 0.22) / 0.13)) + 0.2 * (T - e.dehors) + 9 * Math.max(0, T - H.bornes(d, "lahaut")[1] + 0.3) ** 1.5; return [bande(C_FEN, Math.max(0, u - l), Math.min(u, C_FEN.l), RANG.manque, 0.34, { T, n: 26, vague: 0.04, lum: 1.15, txt: "milieu" })]; }
    case "station": return versPylone(T);
    case "onde": { const u = 13 * (T - e.onde); return [...versPylone(T).filter((_, i) => i % 3 === 0), ...(u > 0.4 ? [bande(C_ONDE, Math.max(0, u - 26), Math.min(u, C_ONDE.l), RANG.manque, 0.95, { T, n: 40, vague: 0.25, txt: "rep", up: [0, 1, 0.25], lum: 1.4 })] : [])]; }
    case "velo": { const z = zVelo(d, T), y = solRoute(z); return C_ROUTE.map((C, i) => { const D: Courbe = { ...C, P: C.P.map((p): V3 => [p[0], p[1] + y, p[2] + z]) }, l = 3.4, u = (T * (6 + 2 * alea(i * 3)) + i * 11.3) % (C.l + l); return bande(D, Math.max(0, u - l), Math.min(C.l, u), GRIB[i % 3], 0.34, { T, n: 16, vague: 0.1, g: i, lum: 1.3, txt: "milieu", up: [0, 1, 0.3] }); }).filter((r) => r.S[r.S.length - 1] > 0.3); }
    case "boites": case "dame": return ranger(T);
    case "ecrivent": { // une bande descend de la verrière jusque dans sa main
      const m = mainP(trouve(acteurs(d, T), "animatrice").sq as never, "g"), C = courbe([[0.4, 13, -0.4], [2.2, 8.5, -1.2], [2.9, 5.4, 0.4], [m[0] + 0.45, m[1] + 1.5, m[2] + 0.2], [m[0], m[1] + 0.35, m[2]], m], 12), u = C.l - (C.l - 0) * (1 - lisse(borne((T - e.c("ecrivent") + 0.4) / (e.prend - e.c("ecrivent") + 0.4)))), l = 1.75;
      return [...ranger(T), bande(C, Math.max(0, u - l), u, RANG.g1, 0.26, { T, n: 22, vague: 0.05, up: [1, 0.2, 0.3], txt: "milieu", lum: 1.2 })];
    }
    case "lise": {
      const A = trouve(acteurs(d, T), "animatrice"), g = mainP(A.sq as never, "g"), q = mainP(A.sq as never, "d"), k = k01(T, e.lit - 0.1, e.lit + 0.5), r = lisse(borne((T - e.range - 0.05) / 0.6)), bo: V3 = [3.3, 1.12, 0.95];
      if (r <= 0) { const u = fen(T, e.sourit + 0.05, e.sourit + 0.3, e.range - 0.1, e.range + 0.1), b = mv(q, [g[0] - 0.75, g[1] - 0.45, g[2] + 0.05], u); return [...ranger(T), bande(courbe([mv(b, [b[0] - 0.42, b[1] - 0.5, b[2] + 0.1], k), mv(b, [b[0] - 0.2, b[1] + 0.02, b[2] + 0.1], k), [(b[0] + g[0]) / 2, (b[1] + g[1]) / 2 + 0.06, Math.max(b[2], g[2]) + 0.12], [g[0] + 0.2, g[1] + 0.02, g[2] + 0.1], mv(g, [g[0] + 0.42, g[1] - 0.45, g[2] + 0.1], k)], 8), 0, 1e9, RANG.g2, 0.26, { T, n: 26, vague: 0.02, txt: "milieu", lum: 1.2 })]; }
      const C = courbe([[g[0] - 1.2, g[1] - 0.35, g[2] + 0.1], [g[0] - 0.4, g[1] + 0.05, g[2] + 0.12], g, [mel(g[0], bo[0], 0.5), Math.max(g[1], bo[1]) + 0.35, mel(g[2], bo[2], 0.5)], [bo[0], bo[1] + 0.25, bo[2]], [bo[0], bo[1] - 0.25, bo[2]]], 10), a = mel(0, C.l, r); return [...ranger(T), ...(r < 0.98 ? [bande(C, a, Math.min(C.l, a + 1.5), RANG.g2, 0.26, { T, n: 20, vague: 0.03, txt: "milieu", lum: 1.2 })] : [])];
    }
    case "jamais": case "sur": return ranger(T, 1.1);
    case "pose": return [...ranger(T, 1.1), ...debord(d, T, boiteA(d, T))];
    case "prenom": return [...ranger(T, 1.1), ...debord(d, T, BOITE)];
    case "ouvre": case "nuage": return nuage(d, T, cam);
    case "anniv": return [...derive(T, 26), ...banderole(T, e.c("anniv") + 0.02, RANG.anniv, [0, 3.12, 0.5], 0.29)];
    case "devant": return banderole(T, e.front - 0.2, RANG.ose, [0.52, 3.75, 8.6], 0.4, -0.12);
    case "pouce": return [...derive(T, 26), ...banderole(T, e.c("pouce") + 0.02, RANG.manque, [-0.06, 3.12, 0.6], 0.29)];
    case "memes": { // la sienne à gauche, celle de Karim à droite : elles se rejoignent, et les lettres tombent pile l'une sur l'autre
      const k = lisse(borne((T - e.colle + 0.5) / 0.55)), ar = elan(T, e.c("memes") - 0.25, 0.35), y = 1.4, l = longueur(RANG.manque, 0.27) + 0.2, L = (sg: number): Ruban => { const dx = sg * mel(mel(3.6, 0.0, ar), 0, k), dy = sg * mel(0.26, 0.0, k), f = (1 - k) * 0.05; return bande(courbeDe(Array.from({ length: 15 }, (_, j): V3 => { const x = (j / 14 - 0.5) * l; return [-0.05 + x + dx, y + dy + 0.03 * Math.cos(x * 1.4) + f * Math.sin(T * 2.4 + x * 2 + sg), 2.5 + (sg > 0 ? 0.012 : 0) + 0.12 * (x * x) * -0.35 + f * Math.sin(x * 3 + T * 3)]; })), 0, 1e9, RANG.manque, 0.27, { n: 14, T, vague: 0, txt: "milieu", lum: 1.12 + 0.35 * fen(T, e.colle, e.colle + 0.08, e.colle + 0.2, e.colle + 0.7) }); };
      return [...nuage(d, T, cam, 110, e.ouvre, 0.2, 1.5, true).map((r) => ({ ...r, lum: 1.05 })), ...(k < 0.999 ? [L(-1)] : []), L(1)];
    }
    case "micro": return ranger(T, 1.1);
    case "parle": { const u = 9 * (T - e.rouge), m: V3 = [MICRO[0], H_TETE_MIC + 0.7, MICRO[2] + 0.1], C = courbe([[m[0] + 0.2, m[1] - 0.3, m[2]], [m[0] + 0.52, m[1] - 0.15, m[2] + 0.2], [m[0] + 0.7, m[1] + 0.6, m[2] + 0.2], [m[0] + 0.62, m[1] + 1.7, m[2]], [m[0] + 0.9, m[1] + 3.2, m[2] - 0.2], [0, 9.5, -0.6], [0, SH + 2, -0.6]], 12); return [...ranger(T, 1.1), ...(u > 0.2 ? [bande(C, 0, Math.min(u, C.l), RANG.manque, 0.32, { T, n: 40, vague: 0.05, txt: "rep", up: [0.7, 1, 0], lum: 1.3 })] : [])]; }
    case "vallee": { const C = valC(autoV(d, T).p[0]), u = 13 + 17 * (T - e.c("vallee")); return u > C.l + 9 ? [] : [bande(C, Math.max(0, u - 9.5), Math.min(u, C.l), RANG.manque, mel(1.9, 0.6, k01(u, C.l * 0.45, C.l)), { T, n: 40, vague: 0.1, txt: "milieu", up: [0, 1, 0.1], lum: 1.35 })]; }
    case "autoradio": { const A = autoV(d, T), k = elan(T, e.radioK + 0.1, 0.13), C = courbe(([[0, 1.56, 0.98], [0.0, 1.82, 1.2], [-0.42, 1.78, 1.5], [-0.95, 1.7, 1.66]] as V3[]).map((v) => pt(A.M, v)), 10), D = courbe(([[-1.18, 1.66, 1.75], [-0.6, 1.64, 1.86], [0.1, 1.63, 1.9], [0.8, 1.65, 1.84], [1.18, 1.7, 1.72]] as V3[]).map((v) => pt(A.M, v)), 10); void C; return k > 0.03 ? [bande(D, D.l * (1 - k) * 0.5, D.l * (0.5 + 0.5 * k), RANG.manque, 0.32 * k01(k, 0, 0.5), { T, n: 24, vague: 0.02, txt: "milieu", lum: 1.14 })] : []; }
    case "demitour": { // le message flotte par la vitre et dessine le demi-tour
      const S = autoV(d, T).S, l = 4.4 * k01(T, e.c("demitour") - 0.3, e.c("demitour") + 0.5), P: V3[] = Array.from({ length: 41 }, (_, i) => { const q = 1 - i / 40, w = cheminV(d, S + 0.3 - 1.6 * k01(q, 0, 0.15) - q * l), z = q * (1 - 0.2 * q); return [w[0], 2.15 + 0.9 * z + 0.2 * Math.sin(q * 11 + T * 7) * z, w[2] + 0.25 * Math.sin(q * 7 + T * 4) * z]; }), C = courbeDe(P);
      return l > 0.5 ? [bande(C, 0, C.l, RANG.manque, 0.5, { T, n: 40, vague: 0.02, txt: "milieu", lum: 1.3 })] : [];
    }
    default: return [];
  }
}
void EA;
