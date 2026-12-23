/** Décors fixes du lieu « paris », première partie : la cour de la Sorbonne, la mansarde sous les toits de zinc, la rue du soir. PUR. */
import { fenetre, lit, mur, repere, sol, table, chaise, tapis } from "../../../atelier/decors";
import { texEnseigne, texRegistre } from "./toile";
import { PI, alea, base, bx, cy, encrier, liste, livres, nuance, pq, pt, sp, tr, tube, type ListeO, type M4, type V3 } from "./outils";

const PIERRE = "#E2D2AE", ZINC = "#8597AB", ARDOISE = "#66788E";
/** Façade parisienne, plan z = 0 vers +z local : corniches, hautes fenêtres, balcon filant, toit de zinc, lucarnes, cheminées. */
export function facade(L: ListeO, M: M4, l: number, et: number, o: { c?: string; p?: number; lum?: (i: number) => number; arcades?: boolean; toit?: string; nom?: string | false; he?: number; vitre?: string; boutique?: string } = {}): void {
  const c = o.c ?? PIERRE, p = o.p ?? 3, he = o.he ?? 4, H = et * he + 0.4, n = Math.max(1, Math.round(l / 2.5)), q = l / n, B = (a: V3, s: V3, k: string, f: Parameters<typeof bx>[4] = "platre", r?: V3, nom: string | false = false, lum?: number) => bx(L, a, s, k, f, r, M, lum, nom);
  B([0, H / 2, -p / 2], [l, H, p], c, "pierre", undefined, o.nom ?? "facade");
  let id = 0;
  for (let e = 0; e < et; e++) {
    const y0 = 0.4 + e * he;
    B([0, y0 + he - 0.08, 0.1], [l + 0.1, 0.24, 0.4], nuance(c, 1.06)); B([0, y0 + he - 0.3, 0.04], [l, 0.14, 0.2], nuance(c, 0.88));
    for (let i = 0; i < n; i++) {
      const x = -l / 2 + q * (i + 0.5), f = o.lum?.(id++) ?? 0, vit = f > 0.05 ? "#FFD690" : o.vitre ?? "#5A6E84";
      if (e === 0 && o.arcades) {
        B([x, y0 + 1.3, 0.02], [1.5, 2.6, 0.1], "#4A4450", "mat"); cy(L, [x, y0 + 2.6, 0.02], [1.5, 0.1, 1.5], "#4A4450", "mat", [PI / 2, 0, 0], M, undefined, false);
        for (let k = 0; k < 9; k++) { const a = (PI * (k + 0.5)) / 9; B([x + Math.cos(a) * 0.88, y0 + 2.6 + Math.sin(a) * 0.88, 0.08], [0.27, 0.3, 0.2], k === 4 ? nuance(c, 1.1) : nuance(c, 0.95 + 0.06 * (k % 2)), "platre", [0, 0, a]); }
        for (const s of [-1, 1]) B([x + s * 0.88, y0 + 1.2, 0.08], [0.26, 2.8, 0.2], nuance(c, 1.03)); continue;
      }
      if (e === 0 && o.boutique) { B([x, y0 + 1.25, 0.05], [q - 0.4, 2.6, 0.14], o.boutique, "bois"); B([x, y0 + 1.45, 0.13], [q - 0.8, 1.9, 0.06], f > 0.05 ? "#FFCF86" : vit, f > 0.05 ? "lum" : "lisse", undefined, false, 0.75); B([x, y0 + 1.45, 0.17], [0.08, 1.9, 0.06], nuance(o.boutique, 0.8), "bois"); B([x, y0 + 2.95, 0.12], [q - 0.3, 0.5, 0.22], nuance(o.boutique, 1.15), "bois"); continue; }
      B([x, y0 + 1.75, 0.02], [1.1, 2.2, 0.1], vit, f > 0.05 ? "lum" : "lisse", undefined, false, 0.35 + 0.75 * f);
      for (const [dx, dy, a, b] of [[0, 0, 0.07, 2.2], [0, 0.45, 1.1, 0.07], [-0.6, 0, 0.14, 2.4], [0.6, 0, 0.14, 2.4]]) B([x + dx, y0 + 1.75 + dy, 0.08], [a, b, 0.09], "#F2EBDA", "bois");
      B([x, y0 + 3.0, 0.1], [1.5, 0.2, 0.3], nuance(c, 1.08)); B([x, y0 + 0.6, 0.12], [1.4, 0.12, 0.3], nuance(c, 1.04));
      if (e === 1) for (let k = 0; k < 7; k++) B([x - 0.6 + k * 0.2, y0 + 0.86, 0.36], [0.035, 0.6, 0.035], "#2E3036", "metal");
      if (e === 1) { B([x, y0 + 1.16, 0.36], [q, 0.05, 0.06], "#2E3036", "metal"); B([x, y0 + 0.54, 0.24], [q, 0.12, 0.5], nuance(c, 1.04)); }
    }
  }
  const t = o.toit ?? ZINC; B([0, H + 0.95, -0.55], [l, 2.1, 0.3], t, "tole", [-0.3, 0, 0]); B([0, H + 1.92, -p / 2 - 0.4], [l, 0.2, p - 0.6], nuance(t, 1.1), "tole"); for (let i = 0; i <= n * 2; i++) B([-l / 2 + (l * i) / (n * 2), H + 0.97, -0.38], [0.06, 2.1, 0.08], nuance(t, 0.86), "tole", [-0.3, 0, 0]);
  for (let i = 0; i < n; i += 2) { const x = -l / 2 + q * (i + 0.5), f = o.lum?.(id++) ?? 0; B([x, H + 0.95, -0.3], [1.2, 1.5, 0.9], nuance(c, 1.02), "platre"); B([x, H + 0.95, 0.17], [0.76, 1.1, 0.06], f > 0.05 ? "#FFD690" : o.vitre ?? "#5A6E84", f > 0.05 ? "lum" : "lisse", undefined, false, 0.35 + 0.75 * f); B([x, H + 1.78, -0.25], [1.45, 0.16, 1.1], nuance(t, 0.9), "tole"); }
  for (let i = 0; i < Math.max(1, Math.round(n / 3)); i++) { const x = -l / 2 + l * (0.2 + (0.62 * i) / Math.max(1, Math.round(n / 3) - 0.4)); B([x, H + 2.6, -p * 0.6], [1.3, 1.5, 0.6], "#B0705A", "brique"); for (let k = 0; k < 4; k++) cy(L, [x - 0.45 + k * 0.3, H + 3.55, -p * 0.6], [0.2, 0.5, 0.2], "#C8683E", "beton", undefined, M, undefined, false); }
}
/** Réverbère à gaz, lanterne à quatre vitres. Renvoie la flamme. */
export function reverbere(L: ListeO, p: V3, on = 1, h = 4.6): V3 {
  const V = "#2C3A3E"; cy(L, [p[0], p[1] + 0.2, p[2]], [0.5, 0.4, 0.5], V, "metal", undefined, null, undefined, "reverbere"); cy(L, [p[0], p[1] + 0.55, p[2]], [0.3, 0.4, 0.3], V, "metal", undefined, null, undefined, false); cy(L, [p[0], p[1] + h / 2, p[2]], [0.15, h, 0.15], V, "metal", undefined, null, undefined, "reverbere"); cy(L, [p[0], p[1] + h - 0.5, p[2]], [0.06, 1.0, 0.06], V, "metal", [0, 0, PI / 2], null, undefined, false);
  const y = p[1] + h; bx(L, [p[0], y + 0.04, p[2]], [0.42, 0.08, 0.42], V, "metal", undefined, null, undefined, false); bx(L, [p[0], y + 0.42, p[2]], [0.5, 0.68, 0.5], on > 0.05 ? "#FFE2A4" : "#C8D4D8", on > 0.05 ? "lum" : "verre", undefined, null, 0.95 * on, false);
  for (const a of [-1, 1]) for (const b of [-1, 1]) bx(L, [p[0] + a * 0.26, y + 0.42, p[2] + b * 0.26], [0.05, 0.74, 0.05], V, "metal", undefined, null, undefined, false); bx(L, [p[0], y + 0.82, p[2]], [0.64, 0.1, 0.64], V, "metal", undefined, null, undefined, false); bx(L, [p[0], y + 0.94, p[2]], [0.36, 0.18, 0.36], V, "metal", undefined, null, undefined, false); sp(L, [p[0], y + 1.08, p[2]], [0.12, 0.16, 0.12], V, "metal");
  return [p[0], y + 0.4, p[2]];
}

// ------------------------------------------------------------------ La cour de la Sorbonne
/** Table des inscriptions : bureau vert sombre, plateau dans l'axe z ; Marie du côté −x, l'employé du côté +x. */
export const TABLE_I: V3 = [7.0, 0, 2.0];
export const LIGNE: V3 = [6.78, 1.268, 2.02];
export const MARCHE = 0.22;
function cour(L: ListeO): void {
  sol(L, 0, 2, 46, 48, "#CDBF9F", "pave"); for (const x of [-6.4, 6.4]) bx(L, [x * 0.62, 0.006, 1], [0.5, 0.02, 20], "#E8DCC0", "pierre", undefined, null, undefined, false); bx(L, [0, 0.008, 0], [13, 0.02, 0.5], "#E8DCC0", "pierre", undefined, null, undefined, false);
  // la chapelle : marches, colonnes, fronton, coupole
  for (let i = 0; i < 5; i++) bx(L, [0, (MARCHE * (i + 1)) / 2, -10.0 - i * 0.55 - 1.5], [13.4 - i * 0.3, MARCHE * (i + 1), 3.0], "#EADDBF", "pierre", undefined, null, undefined, "marche");
  const y0 = 1.1; bx(L, [0, 5.2, -15], [14, 10.4, 2], PIERRE, "pierre", undefined, null, undefined, "chapelle"); bx(L, [0, y0 + 2.4, -13.95], [2.5, 4.8, 0.2], "#6A4428", "bois", undefined, null, undefined, false); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) bx(L, [s * 0.6, y0 + 0.9 + k * 1.45, -13.82], [0.9, 1.15, 0.08], "#7E5432", "bois", undefined, null, undefined, false); bx(L, [0, y0 + 4.95, -13.85], [3.1, 0.3, 0.4], "#F0E6CC", "platre", undefined, null, undefined, false);
  for (const x of [-5.6, -3.5, -1.9, 1.9, 3.5, 5.6]) { cy(L, [x, y0 + 0.14, -12.9], [1.0, 0.28, 1.0], "#EFE4C8", "platre", undefined, null, undefined, "colonne"); cy(L, [x, y0 + 3.2, -12.9], [0.74, 6.0, 0.74], "#F0E6CC", "platre", undefined, null, undefined, "colonne"); for (let k = 0; k < 8; k++) { const a = (k * PI) / 4; bx(L, [x + Math.cos(a) * 0.365, y0 + 3.2, -12.9 + Math.sin(a) * 0.365], [0.07, 5.8, 0.07], "#DCCDA8", "platre", [0, -a, 0], null, undefined, false); } bx(L, [x, y0 + 6.3, -12.9], [1.05, 0.34, 1.05], "#EFE4C8", "platre", undefined, null, undefined, false); }
  for (const x of [-4.5, 4.5]) { bx(L, [x, y0 + 2.6, -13.93], [1.1, 2.6, 0.12], "#5A6E84", "lisse", undefined, null, undefined, false); cy(L, [x, y0 + 3.9, -13.93], [1.1, 0.12, 1.1], "#5A6E84", "lisse", [PI / 2, 0, 0], null, undefined, false); }
  bx(L, [0, 7.95, -13.3], [13.6, 1.0, 2.6], "#EADDBF", "platre", undefined, null, undefined, false); pq(L, [0, 7.95, -11.98], [6.2, 0.86], texEnseigne("SORBONNE", "#EADDBF", "#6A5230", 0.139, false), { rug: 0.9 }); bx(L, [0, 8.55, -13.2], [14.2, 0.22, 3.0], "#F2E8D0", "platre", undefined, null, undefined, false);
  for (let i = 0; i < 9; i++) bx(L, [0, 8.8 + i * 0.27, -13.3], [13.0 * (1 - i / 9), 0.28, 2.2], i % 2 ? "#E6D8B6" : "#EADDBF", "platre", undefined, null, undefined, false); for (const s of [-1, 1]) bx(L, [s * 3.45, 9.95, -13.1], [7.5, 0.24, 2.9], "#F2E8D0", "platre", [0, 0, -s * 0.355], null, undefined, false);
  cy(L, [0, 11.7, -17.5], [7.4, 3.0, 7.4], PIERRE, "platre", undefined, null, undefined, false); for (let i = 0; i < 14; i++) { const a = (i * PI) / 7; cy(L, [Math.cos(a) * 3.75, 11.7, -17.5 + Math.sin(a) * 3.75], [0.36, 2.9, 0.36], "#F0E6CC", "platre", undefined, null, undefined, false); const b = a + PI / 14; bx(L, [Math.cos(b) * 3.68, 11.7, -17.5 + Math.sin(b) * 3.68], [0.08, 1.8, 0.8], "#5A6E84", "lisse", [0, -b, 0], null, undefined, false); }
  cy(L, [0, 13.3, -17.5], [8.2, 0.3, 8.2], "#F2E8D0", "platre", undefined, null, undefined, false); sp(L, [0, 13.4, -17.5], [7.2, 7.6, 7.2], ARDOISE, "tole"); for (let i = 0; i < 12; i++) { const a = (i * PI) / 6; for (let k = 0; k < 6; k++) { const u = (k + 0.5) * (PI / 13); bx(L, [Math.cos(a) * 3.6 * Math.cos(u), 13.4 + 3.82 * Math.sin(u), -17.5 + Math.sin(a) * 3.6 * Math.cos(u)], [0.1, 1.0, 0.16], "#C8A85A", "metal", [0, -a, u], null, undefined, false); } } cy(L, [0, 17.7, -17.5], [1.3, 1.4, 1.3], "#F0E6CC", "platre", undefined, null, undefined, false); sp(L, [0, 18.4, -17.5], [1.4, 1.2, 1.4], ARDOISE, "tole"); tube(L, [0, 18.9, -17.5], [0, 20, -17.5], 0.09, "#D8B44A", "metal");
  // les ailes, la grille et l'horloge
  facade(L, repere([-13, 0, -1], PI / 2), 25, 2, { arcades: true, p: 3 }); facade(L, repere([13, 0, -1], -PI / 2), 25, 2, { arcades: true, p: 3 }); for (const s of [-1, 1]) facade(L, repere([s * 10, 0, -14.2], 0), 6, 2, { p: 2 });
  for (const [x, z] of [[-8.6, -6.2], [8.6, -6.2], [-8.6, 5.4]] as Array<[number, number]>) reverbere(L, [x, 0, z], 0);
  for (const [x, z] of [[-9.6, 0.4], [-9.6, -3.4], [9.8, -3.4]] as Array<[number, number]>) { bx(L, [x, 0.42, z], [1.2, 0.84, 1.2], "#8A6A44", "bois", undefined, null, undefined, "caisse"); for (let i = 0; i < 4; i++) bx(L, [x + (i % 2 ? 0.55 : -0.55), 0.45, z + (i > 1 ? 0.55 : -0.55)], [0.16, 0.96, 0.16], "#A8845A", "bois", undefined, null, undefined, false); cy(L, [x, 1.3, z], [0.18, 1.2, 0.18], "#6A4A32", "bois", undefined, null, undefined, "tronc"); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.42; bx(L, [x + Math.cos(a) * r, 2.2 + 0.7 * alea(i * 3), z + Math.sin(a) * r], [0.8, 0.7, 0.8], nuance("#5E8E3E", 0.85 + 0.3 * alea(i)), "herbe", [alea(i), a, 0], null, undefined, "~feuillage"); } for (let i = 0; i < 6; i++) sp(L, [x + 0.7 * Math.cos(i * 1.3), 2.1 + 0.5 * alea(i), z + 0.72 * Math.sin(i * 1.3)], [0.18, 0.18, 0.18], "#F0923A", "lisse"); }
  // le bureau des inscriptions
  const T = repere(TABLE_I, PI / 2); table(L, T, [2.5, 1.18, 1.2], "#7A4E2E"); bx(L, [0, 1.185, 0], [2.54, 0.02, 1.26], "#8E2F34", "tissu", undefined, T, undefined, false); for (const s of [-1, 1]) bx(L, [0, 0.93, s * 0.625], [2.52, 0.5, 0.03], "#8E2F34", "tissu", undefined, T, undefined, false);
  bx(L, [6.88, 1.22, 2.0], [1.16, 0.06, 1.72], "#4A2E1E", "cuir", undefined, null, undefined, false); for (const s of [-1, 1]) { bx(L, [6.88, 1.247, 2 + s * 0.415], [1.06, 0.03, 0.8], "#F6ECD2", "papier", undefined, null, undefined, false); pq(L, [6.88, 1.264, 2 + s * 0.415], [0.8, 1.06], texRegistre(s + 2), { M: base([0, 0, 0], [1, 0, 0], [0, 1, 0]), r: [-PI / 2, 0, -PI / 2], rug: 0.9 }); }
  encrier(L, [7.24, 1.195, 1.02]); livres(L, [7.3, 1.195, 2.98], 5, 4); chaise(L, repere([8.45, 0, 2.0], -PI / 2), 0.46, "#7A4E2E");
  const P = tr(null, [9.7, 0, -0.35], [0, -0.28, 0]); for (const s of [-1, 1]) cy(L, [s * 0.95, 1.6, -0.06], [0.09, 3.2, 0.09], "#5A3A22", "bois", [0, 0, s * 0.03], P, undefined, "panneau"); bx(L, [0, 2.55, 0], [2.5, 0.82, 0.08], "#5A3A22", "bois", undefined, P, undefined, "panneau"); pq(L, [0, 2.55, 0.05], [2.36, 0.7], texEnseigne("INSCRIPTIONS", "#F4EAD0", "#5A2A22", 0.297), { M: P, rug: 0.8 });
}

// ------------------------------------------------------------------ La mansarde
/** Table sous la lucarne, siège de Marie derrière (dos à la fenêtre), bougie, pile de livres, mur aux diplômes (x = +4). */
export const MANS = { table: [0.9, 0, -0.95] as V3, siege: [0.9, 0, -2.02] as V3, bougie: [0.06, 1.18, -0.72] as V3, pile: [1.72, 1.18, -0.84] as V3, poele: [3.25, 0, -1.35] as V3, lit: [-2.8, 0, -1.35] as V3, mur: 3.84 };
const penteY = (z: number) => 1.3 + ((z + 3.7) * 3.4) / 3.8;
function mansarde(L: ListeO): void {
  const MUR = "#B8AC94", c = "#A89C86";
  sol(L, 0, -0.2, 8.4, 7.4, "#8E6A48", "parquet"); for (const s of [-1, 1]) { mur(L, [s * 4, s > 0 ? -3.9 : 3.4], [s * 4, s > 0 ? 3.4 : -3.9], 4.7, { c: MUR, plinthe: "#6A4E38", corniche: null }); }
  for (const s of [-1, 1]) for (let i = 0; i < 12; i++) bx(L, [s * 3.84, 2.4, -3.5 + i * 0.58], [0.012, 4.5, 0.16], "#C6BA9E", "platre", undefined, null, undefined, false);
  bx(L, [0, 0.65, -3.85], [8.3, 1.3, 0.3], MUR, "platre", undefined, null, undefined, "mur"); bx(L, [0, 4.8, 1.8], [8.3, 0.2, 3.6], c, "platre", undefined, null, undefined, "plafond");
  // le toit en pente, percé d'une lucarne
  const pan = (x0: number, x1: number, z0: number, z1: number) => { const y = (penteY(z0) + penteY(z1)) / 2, l = Math.hypot(z1 - z0, penteY(z1) - penteY(z0)); bx(L, [(x0 + x1) / 2, y + 0.09, (z0 + z1) / 2 - 0.08], [x1 - x0, 0.2, l + 0.1], c, "platre", [-0.73, 0, 0], null, undefined, "toit"); };
  pan(-4.1, -0.6, -3.75, 0.15); pan(2.4, 4.1, -3.75, 0.15); pan(-0.6, 2.4, -1.15, 0.15);
  for (const x of [-2.4, -0.6, 2.4, 3.6]) bx(L, [x, penteY(-1.8) - 0.06, -1.8], [0.2, 0.2, 5.1], "#6A4A30", "bois", [-0.73, 0, 0], null, undefined, false); bx(L, [0, 4.6, 0.1], [8.1, 0.24, 0.24], "#6A4A30", "bois", undefined, null, undefined, false);
  for (const x of [-0.6, 2.4]) for (let i = 0; i < 6; i++) { const z = -3.7 + (i + 0.5) * 0.43, b = penteY(z) - 0.1; bx(L, [x, (b + 3.62) / 2, z], [0.14, Math.max(0.1, 3.62 - b), 0.45], MUR, "platre", undefined, null, undefined, "joue de lucarne"); } bx(L, [0.9, 3.66, -2.45], [3.1, 0.14, 2.7], MUR, "platre", undefined, null, undefined, "plafond de lucarne");
  fenetre(L, [0.9, 2.44, -3.72], 0, 2.7, 2.2, { c: "#D8D0BC" }); bx(L, [0.9, 1.32, -3.6], [3.0, 0.1, 0.5], "#C8BC9E", "bois", undefined, null, undefined, "appui");
  // table, chaise, lit de fer, poêle
  table(L, repere(MANS.table), [2.3, 1.18, 1.15], "#8A5E3A"); chaise(L, repere([MANS.siege[0], 0, MANS.siege[2] - 0.08]), 0.46, "#7A4E30");
  lit(L, repere(MANS.lit), [1.8, 3.5], "#4A4E58", "#EFE8DA", "#6A7488", 0.42); for (const x of [-3.62, -1.98]) tube(L, [x, 0, 0.36], [x, 1.0, 0.36], 0.09, "#3A3E48", "metal"); tube(L, [-3.62, 0.96, 0.36], [-1.98, 0.96, 0.36], 0.07, "#3A3E48", "metal"); for (let i = 1; i < 5; i++) tube(L, [-3.62 + i * 0.328, 0.4, 0.36], [-3.62 + i * 0.328, 0.96, 0.36], 0.04, "#3A3E48", "metal");
  const [px, , pz] = MANS.poele; cy(L, [px, 0.72, pz], [0.82, 1.0, 0.82], "#33343A", "metal", undefined, null, undefined, "poele"); cy(L, [px, 1.24, pz], [0.92, 0.08, 0.92], "#26272C", "metal", undefined, null, undefined, "poele"); for (let i = 0; i < 3; i++) { const a = i * 2.1; tube(L, [px + Math.cos(a) * 0.3, 0.26, pz + Math.sin(a) * 0.3], [px + Math.cos(a) * 0.38, 0, pz + Math.sin(a) * 0.38], 0.08, "#26272C", "metal"); } bx(L, [px - 0.36, 0.72, pz + 0.16], [0.1, 0.36, 0.4], "#1E1E22", "metal", [0, 0.4, 0], null, undefined, false); tube(L, [px + 0.18, 1.2, pz - 0.18], [px + 0.18, penteY(pz) + 0.4, pz - 0.18], 0.24, "#33343A", "metal");
  // vie : étagère de livres, manteau au crochet, broc et cuvette, valise, tapis usé, seau, cordelette et bas qui sèchent
  bx(L, [-3.66, 2.35, -0.7], [0.5, 0.07, 1.7], "#7A5232", "bois", undefined, null, undefined, "etagere"); for (let i = 0; i < 9; i++) bx(L, [-3.66, 2.6 + 0.05 * alea(i), -1.4 + i * 0.13], [0.34, 0.46 + 0.1 * alea(i * 3), 0.1], ["#7A3A2E", "#2E4A6A", "#B8863A", "#5A3A5E", "#D8C8A0"][i % 5], "cuir", [i === 8 ? 0.2 : 0, 0, 0], null, undefined, false);
  for (const z of [-0.45]) { bx(L, [3.8, 2.75, z], [0.08, 0.14, 0.9], "#5A3A22", "bois", undefined, null, undefined, false); bx(L, [3.7, 1.95, z], [0.24, 1.5, 0.78], "#7A5638", "tissu", [0, 0, 0.03], null, undefined, false); bx(L, [3.62, 2.55, z], [0.26, 0.3, 0.6], "#D8C6A6", "tissu", undefined, null, undefined, false); for (const s of [-1, 1]) bx(L, [3.66, 2.05, z + s * 0.44], [0.22, 1.0, 0.2], "#6E4C30", "tissu", [s * 0.08, 0, 0], null, undefined, false); }
  bx(L, [-3.35, 0.55, 1.75], [0.95, 1.1, 1.2], "#7A5232", "bois", undefined, null, undefined, "meuble"); cy(L, [-3.35, 1.2, 1.9], [0.7, 0.16, 0.7], "#EDEAE0", "lisse", undefined, null, undefined, false); cy(L, [-3.4, 1.34, 1.35], [0.32, 0.46, 0.32], "#EDEAE0", "lisse", undefined, null, undefined, false); cy(L, [-3.4, 1.62, 1.35], [0.22, 0.14, 0.22], "#EDEAE0", "lisse", undefined, null, undefined, false);
  bx(L, [-1.35, 0.28, 1.0], [1.1, 0.56, 0.36], "#8A5A34", "cuir", [0, 0.5, 0], null, undefined, "valise"); for (const s of [-0.3, 0.3]) bx(L, [-1.35 + s * 0.88, 0.28, 1.0 - s * 0.48], [0.07, 0.58, 0.39], "#5A3820", "cuir", [0, 0.5, 0], null, undefined, false); tapis(L, [0.7, 0, 1.0], [2.6, 1.5], "#8A4A44", "#C8A878", 0.06);
  // dehors : les toits de zinc, les cheminées
  for (let i = 0; i < 9; i++) { const x = -13 + i * 3.4, z = -9 - 5 * alea(i * 3), h = 0.6 + 1.6 * alea(i * 7); bx(L, [x, h - 1.2, z], [3.3, 2.4, 3.2], i % 2 ? "#8C9EB2" : "#7E90A6", "tole", [-0.42, 0, 0], null, undefined, false); bx(L, [x, h - 2.6, z + 1.4], [3.3, 2.6, 0.3], "#D8CBAA", "platre", undefined, null, undefined, false); bx(L, [x + 0.9, h + 0.9, z - 0.8], [0.9, 1.7, 0.6], "#B0705A", "brique", undefined, null, undefined, false); for (let k = 0; k < 3; k++) cy(L, [x + 0.62 + k * 0.28, h + 1.95, z - 0.8], [0.18, 0.5, 0.18], "#C8683E", "beton", undefined, null, undefined, false); bx(L, [x - 0.7, h - 0.5, z + 0.9], [0.8, 0.9, 0.7], "#D8CBAA", "platre", undefined, null, undefined, false); }
  sp(L, [8.5, 1.4, -26], [6, 6.6, 6], ARDOISE, "tole"); cy(L, [8.5, 0, -26], [6.4, 3.4, 6.4], "#D8CBAA", "platre", undefined, null, undefined, false); cy(L, [8.5, 5.2, -26], [0.9, 1.4, 0.9], "#D8CBAA", "platre", undefined, null, undefined, false);
}
/** Vitres des toits d'en face, allumées la nuit (dessinées à part : elles changent avec l'heure). */
export function fenetresToits(L: ListeO, nuit: number): void { for (let i = 0; i < 9; i++) { const x = -13 + i * 3.4, z = -9 - 5 * alea(i * 3), h = 0.6 + 1.6 * alea(i * 7); bx(L, [x - 0.7, h - 0.46, z + 1.27], [0.44, 0.56, 0.04], alea(i * 13) < nuit * 0.75 ? "#FFD080" : "#4A5E76", alea(i * 13) < nuit * 0.75 ? "lum" : "lisse", undefined, null, 1.3, false); } }

// ------------------------------------------------------------------ La rue du soir
function rue(L: ListeO): void {
  sol(L, 0, -14, 9, 60, "#8A8692", "pave"); for (const s of [-1, 1]) { bx(L, [s * 6.3, -0.04, -14], [3.8, 0.26, 60], "#B8AFA6", "pierre", undefined, null, undefined, "trottoir"); bx(L, [s * 4.42, -0.02, -14], [0.24, 0.32, 60], "#CFC6BA", "pierre", undefined, null, undefined, false); }
  const lum = (g: number) => (i: number) => (alea(g + i * 3) < 0.5 ? 0.55 + 0.45 * alea(g + i) : 0), C = ["#D8C4A6", "#E0CEB0", "#CDBAA0", "#DCC8AC"], B = ["#6A3030", "#2E4A62", "#7A5A2E", "#4A3A5A"];
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) facade(L, repere([s * 8.2, 0, 5 - i * 8.2], -s * (PI / 2)), 8, 3, { c: C[(i + (s > 0 ? 1 : 0)) % 4], lum: lum(i * 17 + (s > 0 ? 7 : 0)), boutique: B[(i + (s > 0 ? 2 : 0)) % 4], vitre: "#46506E", toit: "#6E7C98", he: 3.7 });
  facade(L, repere([0, 0, -43], 0), 20, 3, { c: "#D8C4A6", lum: lum(91), vitre: "#46506E", toit: "#6E7C98" });
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) reverbere(L, [s * 4.9, 0.09, 0.8 - i * 7.5 - (s > 0 ? 3.4 : 0)], 1, 4.3);
  // devantures : tables rondes, tonneaux, affiche sans texte
  for (const [x, z] of [[6.6, 1.6], [6.9, -1.4]] as Array<[number, number]>) { cy(L, [x, 1.1, z], [1.0, 0.07, 1.0], "#E8E0D0", "lisse", undefined, null, undefined, "gueridon"); cy(L, [x, 0.6, z], [0.1, 1.0, 0.1], "#2E3036", "metal", undefined, null, undefined, "gueridon"); cy(L, [x, 0.13, z], [0.6, 0.08, 0.6], "#2E3036", "metal", undefined, null, undefined, false); }
}
/** Fiacre et son cheval, vus de face ; il avance au pas. `p` = sol sous la caisse, l'avant vers +z. */
export function fiacre(L: ListeO, p: V3, T: number, roule: number): V3[] {
  const M = tr(null, p), B = (a: V3, s: V3, c: string, k: Parameters<typeof bx>[4] = "lisse", r?: V3) => bx(L, a, s, c, k, r, M, undefined, false);
  B([0, 1.75, 0], [1.7, 1.7, 2.0], "#22242E"); B([0, 2.7, 0], [1.9, 0.14, 2.3], "#16171E"); B([0, 1.9, 1.02], [1.2, 0.9, 0.05], "#FFCF86", "mat"); B([0, 1.5, 1.55], [1.5, 0.12, 0.7], "#5A3A2A", "cuir"); B([0, 1.1, 1.7], [1.5, 0.7, 0.1], "#22242E");
  for (const s of [-1, 1]) for (const [z, r] of [[-0.7, 1.5], [1.5, 1.1]]) { cy(L, [s * 0.98, r / 2, z], [r, 0.09, r], "#2A2420", "bois", [0, 0, PI / 2], M, undefined, false); cy(L, [s * 0.98, r / 2, z], [r * 0.82, 0.1, r * 0.82], "#B8862E", "bois", [0, 0, PI / 2], M, undefined, false); for (let i = 0; i < 4; i++) B([s * 1.0, r / 2, z], [0.12, r * 0.84, 0.07], "#2A2420", "bois", [roule / (r / 2) + (i * PI) / 4, 0, 0]); }
  // cocher
  B([0, 2.3, 1.45], [0.9, 1.0, 0.5], "#3A2E44", "tissu"); B([0, 3.1, 1.45], [0.6, 0.6, 0.6], "#EBC09A", "peau"); B([0, 3.6, 1.45], [0.6, 0.55, 0.6], "#16171E", "tissu"); B([0, 3.36, 1.45], [0.95, 0.07, 0.95], "#16171E", "tissu");
  // cheval
  const c = "#7A4A2E", h = 0.05 * Math.sin(T * 7); B([0, 1.75 + h, 3.6], [0.85, 0.95, 2.0], c, "tissu"); B([0, 2.45 + h, 4.65], [0.5, 1.4, 0.6], c, "tissu", [0.5, 0, 0]); B([0, 3.05 + h, 5.15], [0.46, 0.5, 1.0], c, "tissu", [0.35, 0, 0]); B([0, 2.75 + h, 4.4], [0.16, 1.4, 0.3], "#2A1C16", "laine", [0.5, 0, 0]); B([0, 3.02 + h, 5.6], [0.42, 0.36, 0.3], "#4A2E20", "tissu", [0.35, 0, 0]); for (const s of [-1, 1]) { B([s * 0.16, 3.4 + h, 4.85], [0.13, 0.28, 0.1], c, "tissu"); for (const z of [2.85, 4.3]) { const a = 0.45 * Math.sin(T * 7 + (z > 4 ? 0 : PI) + (s > 0 ? PI : 0)); B([s * 0.26, 0.85, z + 0.4 * Math.sin(a) * -0.6], [0.24, 1.5, 0.28], c, "tissu", [a, 0, 0]); B([s * 0.26, 0.14, z - 0.75 * Math.sin(a)], [0.28, 0.2, 0.34], "#1E1612", "tissu"); } tube(L, pt(M, [s * 0.52, 1.5, 1.8]), pt(M, [s * 0.5, 1.8 + h, 4.4]), 0.07, "#3A2A20", "bois"); }
  for (const s of [-1, 1]) sp(L, pt(M, [s * 1.0, 2.05, 1.1]), [0.26, 0.34, 0.26], "#FFD890", "lum", undefined, null, 1.7);
  return [pt(M, [-1, 2.05, 1.3]), pt(M, [1, 2.05, 1.3])];
}
export const decor1 = (ou: string): ListeO | null => { const L = liste(); if (ou === "cour") cour(L); else if (ou === "mansarde") mansarde(L); else if (ou === "rue") rue(L); else return null; return L; };
