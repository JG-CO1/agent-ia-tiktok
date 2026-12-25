/** « Niveau 99 » : le lointain et la lumière. PUR. `tourLoin` (la tour, au bout de TOUTES les rues) · `cielOublies` (les souvenirs donnés, petites lumières bleutées) · `nuagesBas` · `HEURE`. */
import { bx, cy, sp, type ListeO } from "../atelier/dessin";
import { ECLAIRAGES, type Eclairage } from "../atelier/Scene";
import { alea, borne, tr, type V3 } from "../fleurs/poses";
import { lueur, nombre } from "./objets";

export const HAUT_TOUR = 118;
/**
 * La tour, posée en `p`, tournée de `ry` (0 = ses fenêtres regardent +z). `a20`, `a40`, `a60` 0..1 : les trois étages s'allument (le nombre dans la fenêtre) ; `haut` 0..1 : la seule lumière du sommet.
 * `ech` : 1 = 118 u de haut (à 90–160 u de la rue). `cam` (position) ajoute les halos ; `T` fait vivre les nuages.
 */
export function tourLoin(L: ListeO, p: V3, o: { a20?: number; a40?: number; a60?: number; haut?: number; ech?: number; ry?: number; cam?: V3; T?: number; nuages?: boolean } = {}): void {
  const e = o.ech ?? 1, M = tr(null, p, [0, o.ry ?? 0, 0], e), P = "#8496B8", F = "#6F82A8", T = o.T ?? 0;
  const B = (q: V3, s: V3, c = P, k: "pierre" | "lum" | "sans" = "pierre", lum?: number, r?: V3) => bx(L, q, s, c, k, r, M, lum, false);
  const ET: Array<[number, number, number]> = [[0, 30, 22], [30, 28, 19], [58, 26, 16], [84, 22, 12.5]];
  for (const [y, h, l] of ET) { B([0, y + h / 2, 0], [l, h, l]); B([0, y + h - 0.6, 0], [l + 1.6, 1.4, l + 1.6], F); for (const x of [-1, 1]) for (const z of [-1, 1]) B([x * l * 0.46, y + h / 2, z * l * 0.46], [1.7, h, 1.7], F); }
  B([0, 109, 0], [9, 8, 9]); B([0, 113.4, 0], [10.4, 1.2, 10.4], F); for (const x of [-1, 1]) for (const z of [-1, 1]) B([x * 4.2, 115.4, z * 4.2], [1.2, 3, 1.2], F); // toit ouvert
  for (const [y, h, l, n0] of [[0, 30, 22, 3], [30, 28, 19, 3], [58, 26, 16, 2], [84, 22, 12.5, 2]] as Array<[number, number, number, number]>) for (let i = 0; i < n0; i++) for (const s of [-1, 1]) for (const c of [0, 1]) { if (Math.abs(y + (h * (i + 0.6)) / n0 - y - h * 0.55) < 5.2 && c === 0 && y < 80) continue; B([s * l * (c ? 0.34 : 0.17), y + (h * (i + 0.6)) / n0, l / 2 + 0.05], [1.3, 3.4, 0.3], alea(y + i * 7 + s + c * 3) > 0.62 ? "#B9CDEB" : "#3C4E78", alea(y + i * 7 + s + c * 3) > 0.62 ? "lum" : "sans", 0.55); }
  for (const [n, y, z, a] of [[20, 16.5, 11, o.a20 ?? 0], [40, 45.4, 9.5, o.a40 ?? 0], [60, 72.3, 8, o.a60 ?? 0]] as Array<[number, number, number, number]>) {
    const k = borne(a); B([0, y, z + 0.1], [10.4, 8.2, 0.5], k > 0.03 ? "#33539A" : "#2C3B60", "sans"); for (const s of [-1, 1]) { B([s * 5.5, y, z + 0.2], [0.8, 9.6, 0.9], F); B([0, y + s * 4.5, z + 0.2], [11.8, 0.8, 0.9], F); }
    nombre(L, tr(M, [0, y, z + 0.9], undefined, 5.6), n, k, false); if (k > 0.03 && o.cam) lueur(L, [p[0] + Math.sin(o.ry ?? 0) * (z + 2) * e, p[1] + y * e, p[2] + Math.cos(o.ry ?? 0) * (z + 2) * e], o.cam, 13 * e, 0.6 * k);
  }
  const h = borne(o.haut ?? 1), s: V3 = [p[0], p[1] + 109 * e, p[2]];
  B([0, 109, 4.55], [2.6, 4.4, 0.3], h > 0.03 ? "#FFE9C8" : "#3C4E78", h > 0.03 ? "lum" : "sans", 0.6 + 0.9 * h); if (o.cam) lueur(L, [s[0] + Math.sin(o.ry ?? 0) * 6 * e, s[1], s[2] + Math.cos(o.ry ?? 0) * 6 * e], o.cam, 11 * e, 0.75 * h, "#FFE0B4");
  if (o.nuages !== false) for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 13 + 9 * alea(i); sp(L, [r * Math.cos(a) + 2.2 * Math.sin(T * 0.12 + i), 96 + 7 * alea(i * 3) - 4, r * Math.sin(a) * 0.7 + 3], [13 + 8 * alea(i * 5), 5 + 2.4 * alea(i * 7), 11], i % 3 ? "#C9D6EE" : "#B4C4E4", "sans", undefined, M); }
}
/** Le ciel des oubliés : des centaines de petites lumières bleutées qui dérivent. `k` 0..1 = présence, `centre` = au-dessus de quoi, `n` = combien (220), `penche` 0..1 : toutes penchent vers `vers`. */
export function cielOublies(L: ListeO, T: number, o: { k?: number; centre?: V3; n?: number; rayon?: number; bas?: number; haut?: number; penche?: number; vers?: V3; t?: number } = {}): void {
  const k = borne(o.k ?? 1); if (k < 0.02) return;
  const C = o.centre ?? [0, 0, 0], n = o.n ?? 220, R = o.rayon ?? 120, y0 = o.bas ?? 26, y1 = o.haut ?? 96, q = borne(o.penche ?? 0), V = o.vers ?? C;
  for (let i = 0; i < n; i++) {
    if (alea(i * 11 + 3) > k) continue;
    const a = i * 2.39996 + 0.012 * T, r = R * (0.16 + 0.84 * Math.sqrt((i + 0.5) / n)), y = y0 + (y1 - y0) * alea(i * 7) + 1.1 * Math.sin(T * 0.3 + i);
    let p: V3 = [C[0] + r * Math.cos(a), C[1] + y, C[2] + r * Math.sin(a)]; if (q) p = [p[0] + (V[0] - p[0]) * 0.35 * q, p[1] + (V[1] - p[1]) * 0.35 * q, p[2] + (V[2] - p[2]) * 0.35 * q];
    const d = Math.hypot(p[0] - C[0], y, p[2] - C[2]), s = (o.t ?? 1) * d * 0.0062 * (0.7 + 0.6 * alea(i * 5)) * (0.88 + 0.12 * Math.sin(T * 1.1 + i * 1.7)), v = 0.75 + 0.4 * alea(i * 13);
    sp(L, p, [s, s, s], i % 5 ? "#CFE4FF" : "#FFFFFF", "lum", undefined, null, v * (0.5 + 0.6 * k));
  }
}
/** Mer de nuages vue d'en haut (tour, sommet). `y` = hauteur du dessus. */
export function nuagesBas(L: ListeO, T: number, o: { y?: number; rayon?: number; n?: number; trou?: number; c?: string; centre?: V3 } = {}): void {
  const C = o.centre ?? [0, 0, 0], n = o.n ?? 90, R = o.rayon ?? 130, t0 = o.trou ?? 16;
  for (let i = 0; i < n; i++) { const a = i * 2.39996, r = t0 + (R - t0) * Math.sqrt((i + 0.5) / n), g = 14 + 12 * alea(i * 3) + r * 0.08; sp(L, [C[0] + r * Math.cos(a) + 1.5 * Math.sin(T * 0.1 + i), C[1] + (o.y ?? -8) - 3 + 2.4 * alea(i * 5), C[2] + r * Math.sin(a)], [g, 6 + 3 * alea(i), g * 0.8], i % 3 ? o.c ?? "#E6EDF8" : "#D4DFF2", "sans"); }
}
void cy;

// ------------------------------------------------------------------ Les heures du film (jamais trop sombres : une télé, le soir)
const E = ECLAIRAGES;
/** À étaler : `lumiere: () => ({ ...HEURE.soir, lampes: [...] })`. Ni rouge ni or dans les ciels : pêche, lilas, bleus. */
export const HEURE: Record<"soir" | "nuit" | "pluie" | "matin" | "jour" | "sommet" | "aube", Eclairage> = {
  /** intérieur ou rue, le soir : bleu dehors, lampe chaude dedans */ soir: { ...E.nuit, ciel: { ...E.nuit.ciel, zen: "#24407E", mil: "#4F74B8", hor: "#B9A8CC", sol: [-0.4, 0.1, -0.9], solC: "#F2C2B0", nuages: 0.45, nuit: 0.45, halo: 0.25 }, envI: 0.42, hemi: ["#BCC4F0", "#7A6A78", 0.95], soleil: { dir: [-0.45, 0.8, 0.5], c: "#C6D0FF", i: 1.25, ombre: 0.5 }, appoint: ["#FFE6D0", 0.24] },
  /** nuit bleue, bien lisible */ nuit: { ...E.nuit, ciel: { ...E.nuit.ciel, zen: "#122454", mil: "#2C4A8C", hor: "#5C78B8", sol: [0.3, 0.5, -0.5], solC: "#C8D6FF", nuages: 0.35, nuit: 0.9 }, envI: 0.36, hemi: ["#9DB2F2", "#4C5478", 0.92], soleil: { dir: [0.42, 0.8, 0.45], c: "#B4C6FF", i: 1.5, ombre: 0.5 }, appoint: ["#DCE6FF", 0.24] },
  /** jour de pluie, dans la bille : gris bleu doux */ pluie: { ...E.gris, ciel: { ...E.gris.ciel, zen: "#6E86A6", mil: "#9DB2C8", hor: "#CFDAE4", nuages: 0.95 }, envI: 0.48, hemi: ["#CEDCEE", "#8A94A0", 1.1], soleil: { dir: [-0.3, 0.9, 0.35], c: "#E6EEF8", i: 1.2, ombre: 0.4 }, appoint: ["#F2F4FF", 0.24] },
  matin: { ...E.jour, ciel: { ...E.jour.ciel, zen: "#6FA8E0", mil: "#B4D6F0", hor: "#F6E6DA", sol: [0.55, 0.32, -0.6], solC: "#FFE6CC", nuages: 0.5, halo: 0.3 }, envI: 0.46, hemi: ["#DCEAFA", "#C6B4A4", 0.95], soleil: { dir: [0.6, 0.6, 0.45], c: "#FFE6C8", i: 2.2, ombre: 0.6 }, appoint: ["#FFF4E8", 0.2] },
  jour: { ...E.jour, ciel: { ...E.jour.ciel, zen: "#4A90DC", mil: "#94C8F2", hor: "#E2F0FA", nuages: 0.45 }, envI: 0.48, hemi: ["#D4E8FF", "#C4B8A4", 0.92], soleil: { dir: [0.5, 0.85, 0.5], c: "#FFF2DC", i: 2.4, ombre: 0.65 }, appoint: ["#FFF6EC", 0.18] },
  /** au-dessus des nuages, la nuit finit : lilas clair */ sommet: { ...E.nuit, ciel: { ...E.nuit.ciel, zen: "#28407E", mil: "#6A82C4", hor: "#C6BEE0", sol: [-0.3, 0.12, -0.9], solC: "#E8D2E4", nuages: 0.4, nuit: 0.55, halo: 0.2 }, envI: 0.44, hemi: ["#C6CEF6", "#7A7494", 1.0], soleil: { dir: [-0.4, 0.8, 0.45], c: "#D4DAFF", i: 1.4, ombre: 0.5 }, appoint: ["#F0ECFF", 0.24] },
  aube: { ...E.soir, ciel: { ...E.soir.ciel, zen: "#6C92D4", mil: "#F0C4CC", hor: "#FFE2D0", sol: [0.25, 0.14, -0.95], solC: "#FFD2BC", nuages: 0.5, halo: 0.5, disque: 1 }, envI: 0.48, hemi: ["#FFE2DC", "#A896A4", 1.0], soleil: { dir: [0.35, 0.5, 0.6], c: "#FFD6C0", i: 2.0, ombre: 0.55 }, appoint: ["#FFF0E8", 0.24] },
};
