/** Lieu « stade98 » — les autres décors : la côte de terre et le centre d'entraînement de Turin, la placette la nuit, la rue de l'été 98 (jour et soir), le tunnel, la scène du Ballon d'or. PUR. */
import { bx, cy, liste, pq, sp, tube, type ListeO } from "../../../atelier/dessin";
import { affiche, arbre, banc, chaise, impacts, lampadaire, maison, mur, nuance, pluie, poussiere, repere, table, touffes } from "../../../atelier/decors";
import { memoLieu } from "../../../atelier/Scene";
import { texHalo, texHaloChaud } from "../../../atelier/toile";
import { PI, alea, tr, type M4, type V3 } from "../../../fleurs/poses";
import { but, pelouse } from "../../commun";
import { cuvette, type Vue, tronconne } from "./stade";
import { HABITS, PEAUX, texAffiche, texArdoise, texEnseigne, texFaisceau, texHorloge, texPublic, texTele } from "./toile";

const N = false as const;
const q5 = (x: number) => Math.round(x * 20) / 20;
const loinDe = (p: V3, cam: Vue): number => Math.hypot(p[0] - cam.pos[0], p[1] - cam.pos[1], p[2] - cam.pos[2]);
export const halo = (L: ListeO, p: V3, cam: Vue, e: number, opac: number, chaud = true): void => { if (opac < 0.04 || loinDe(p, cam) < e * 0.8) return; L.p.push({ m: tr(null, p, [0, Math.atan2(cam.pos[0] - p[0], cam.pos[2] - p[2]), 0], [e, e, 1]), tex: chaud ? texHaloChaud() : texHalo(), additif: true, alpha: true, opac: q5(opac), brut: 0.9 }); };
/** Cône de projecteur, tourné vers la caméra. `p` = lampe. */
export const cone = (L: ListeO, p: V3, l: number, h: number, cam: Vue, opac = 0.5): void => { L.p.push({ m: tr(null, [p[0], p[1] - h / 2, p[2]], [0, Math.atan2(cam.pos[0] - p[0], cam.pos[2] - p[2]), 0], [l, h, 1]), tex: texFaisceau(), additif: true, alpha: true, opac: q5(opac), brut: 0.9 }); };
/** Bande plate découpée en tronçons courts (jamais une boîte de 70 u × 1 cm). */
const bande = (L: ListeO, x0: number, x1: number, z: number, p: number, c: string, y = 0): void => { const n = Math.ceil((x1 - x0) / 6), l = (x1 - x0) / n; for (let i = 0; i < n; i++) bx(L, [x0 + (i + 0.5) * l, y - 0.02, z], [l + 0.01, 0.06, p], c, "herbe", undefined, null, undefined, N); };
/** Bonhomme simple (loin, aux fenêtres) : `k` = joie 0..1. */
export function buste(L: ListeO, p: V3, ry: number, g: number, T: number, k: number, lum = 1, e = 1, coul = HABITS.france): void {
  const s = Math.max(0, Math.sin(T * (6 + 2 * alea(g)) + g)), M = tr(null, [p[0], p[1] + 0.3 * k * s * e, p[2]], [0.05 * k * Math.sin(T * 3 + g), ry, 0.05 * Math.sin(T * 2 + g)], e), h = nuance(coul[Math.floor(alea(g * 5) * 0.999 * coul.length)], lum), pe = nuance(PEAUX[Math.floor(alea(g * 7) * 0.999 * PEAUX.length)], lum);
  bx(L, [0, 0.6, 0], [0.72, 0.95, 0.42], h, "sans", undefined, M, undefined, N); bx(L, [0, 1.4, 0], [0.56, 0.56, 0.54], pe, "sans", undefined, M, undefined, N); bx(L, [0, 1.7, -0.03], [0.6, 0.18, 0.6], nuance("#2A1E18", lum), "sans", undefined, M, undefined, N);
  for (const m of [-1, 1]) { bx(L, [m * 0.13, 1.46, 0.28], [0.08, 0.1, 0.02], "#120C0C", "sans", undefined, M, undefined, N); const A = tr(M, [m * 0.45, 0.98, 0], [-0.2 - 2.7 * k, 0, m * (0.08 + 0.2 * k)]); bx(L, [0, -0.32, 0], [0.19, 0.74, 0.2], k > 0.5 ? pe : h, "sans", undefined, A, undefined, N); }
  if (k > 0.4) bx(L, [0, 1.25, 0.28], [0.22, 0.1 + 0.08 * s, 0.02], "#5A1A1E", "sans", undefined, M, undefined, N);
}

// ------------------------------------------------------------------ Turin : la côte de terre, sous la pluie
export const PENTE = 0.22;
/** Hauteur du sol sur la côte (z < 0 : elle descend ; z ≥ 0 : le plateau d'herbe). */
export const solCote = (_x: number, z: number): number => (z < 0 ? PENTE * Math.max(-26, z) : 0);
function cote(L: ListeO): void {
  const a = Math.atan(PENTE), l = 26 / Math.cos(a), b = -26 * PENTE;
  bx(L, [0, PENTE * -13 - 0.15 / Math.cos(a), -13], [9, 0.3, l], "#8A6242", "sans", [-a, 0, 0], null, undefined, "sol");
  for (const s of [-1, 1]) bx(L, [s * 17, PENTE * -13 - 0.11 / Math.cos(a), -13], [25, 0.3, l], "#4E7E3E", "herbe", [-a, 0, 0], null, undefined, "sol");
  bx(L, [0, -0.15, 9], [60, 0.3, 18], "#558A42", "herbe", undefined, null, undefined, "sol"); bx(L, [0, b - 0.16, -60], [160, 0.3, 69], "#4A7440", "herbe", undefined, null, undefined, "sol");
  bx(L, [0, -0.02, 2.4], [8.4, 0.06, 4.8], "#7E6A40", "sans", undefined, null, undefined, N);
  for (let i = 0; i < 170; i++) { const z = -25 * alea(i * 3), x = (alea(i * 5) - 0.5) * 8.8, e = 0.1 + 0.22 * alea(i * 7); bx(L, [x, solCote(x, z) + 0.01, z], [e * 1.5, 0.06, e], ["#6E4A30", "#9A7250", "#5E4028"][i % 3], "sans", [-a, i, 0], null, undefined, N); }
  for (let i = 0; i < 8; i++) { const z = -2.4 - i * 3.1, x = (alea(i * 9) - 0.5) * 5; bx(L, [x, solCote(x, z) - 0.012, z], [1.2 + alea(i), 0.06, 0.7], "#A8BCCC", "metal", [-a, 0.2 * i, 0], null, undefined, N); }
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const z = 1.5 - i * 3.2, y = solCote(0, z); cy(L, [s * 4.9, y + 0.55, z], [0.14, 1.2, 0.14], "#D8D2C0", "bois", undefined, null, undefined, "piquet"); if (i) tube(L, [s * 4.9, y + 1.0, z], [s * 4.9, solCote(0, z + 3.2) + 1.0, z + 3.2], 0.05, "#D8323A", "tissu"); }
  touffes(L, 0, 6, 18, 5, 90, 0, "#6AA84E", 0, 9);
  for (let i = 0; i < 26; i++) { const x = (i % 2 ? 1 : -1) * (9 + 22 * alea(i * 3)), z = -6 - 40 * alea(i * 5), h = 5 + 4 * alea(i * 7), y = z > -26 ? solCote(x, z) : b; if (i % 3) arbre(L, [x, y, z], h * 0.8, 0, { g: i, c: i % 2 ? "#3E7A46" : "#4E8A4A" }); else for (let k = 0; k < 5; k++) cy(L, [x, y + 0.8 + k * 1.3, z], [1.5 - 0.26 * k, 1.4, 1.5 - 0.26 * k], k % 2 ? "#2E5E3E" : "#346A44", "sans", undefined, null, undefined, k ? N : "cyprès"); }
  for (let i = 0; i < 26; i++) { const x = -62 + i * 5, h = 4 + 5 * alea(i * 3), z = -66 - 8 * alea(i); bx(L, [x, b + h / 2, z], [4.4, h, 5], ["#C88A5A", "#D8A878", "#B8704A", "#E0C098"][i % 4], "sans", undefined, null, undefined, N); bx(L, [x, b + h + 0.4, z], [4.8, 0.9, 5.4], "#A84A32", "sans", undefined, null, undefined, N); if (i === 14) { bx(L, [x, b + 9, z + 1], [2.6, 18, 2.6], "#B8704A", "sans", undefined, null, undefined, N); cy(L, [x, b + 19, z + 1], [1.8, 3, 1.8], "#8AA0A8", "sans", undefined, null, undefined, N); } }
  for (let i = 0; i < 9; i++) sp(L, [-80 + i * 20, b - 4, -98], [34, 22 + 14 * alea(i * 3), 20], i % 2 ? "#7A92A4" : "#6E869A", "sans");
}
// ------------------------------------------------------------------ Turin : le centre d'entraînement (mur de briques, deux affiches, terrain)
export const AFF = { g: [-2.75, 3.05, -5.62] as V3, d: [2.75, 3.05, -5.62] as V3 };
function centre(L: ListeO): void {
  bx(L, [0, -0.15, 16], [90, 0.3, 74], "#549642", "herbe", undefined, null, undefined, "sol"); for (let i = 0; i < 9; i++) bande(L, -40, 40, 2 + i * 6, 3, "#5EA24A", 0.004);
  bande(L, -20, 20, -3.4, 4.4, "#C8B088", 0.012);
  bx(L, [0, 4, -7], [44, 8, 2.4], "#B8623E", "brique", undefined, null, undefined, "bâtiment"); bx(L, [0, 0.5, -5.75], [44, 1, 0.14], "#D8C8A8", "pierre", undefined, null, undefined, N); bx(L, [0, 6.1, -5.72], [44, 0.24, 0.2], "#E0D0B0", "pierre", undefined, null, undefined, N); bx(L, [0, 8.15, -6.9], [44.6, 0.4, 3], "#A84A32", "beton", undefined, null, undefined, N);
  for (let i = -5; i <= 5; i++) { if (Math.abs(i) < 2) continue; const x = i * 4; bx(L, [x, 3, -5.76], [1.9, 3, 0.1], "#6E8CA4", "lisse", undefined, null, undefined, N); for (const q of [-0.95, 0, 0.95]) bx(L, [x + q, 3, -5.7], [0.1, 3, 0.1], "#F0E8D8", "bois", undefined, null, undefined, N); for (const y of [1.5, 3, 4.5]) bx(L, [x, y, -5.7], [2.1, 0.12, 0.12], "#F0E8D8", "bois", undefined, null, undefined, N); }
  for (const [p, t] of [[AFF.g, texAffiche("PLATINI", "HIER", "#E8C04A", "#3A2A20")], [AFF.d, texAffiche("ZIDANE", "AUJOURD'HUI", "#7AB0D8", "#2A1E18")]] as const) { bx(L, [p[0], p[1], p[2] - 0.07], [2.75, 3.62, 0.12], "#8A5A34", "bois", undefined, null, undefined, N); affiche(L, p, 0, [2.55, 3.4], t, 0); }
  bx(L, [0, 2.85, -5.6], [0.62, 0.16, 0.06], "#F6F4EE", "lum", undefined, null, 0.8, N); bx(L, [0, 3.15, -5.6], [0.62, 0.16, 0.06], "#F6F4EE", "lum", undefined, null, 0.8, N);
  banc(L, repere([7.4, 0, -4.6]), 3); banc(L, repere([-8.2, 0, -4.6]), 3);
  for (let i = 0; i < 12; i++) arbre(L, [-30 + i * 5.6, 0, -12 - 5 * alea(i)], 9 + 3 * alea(i * 3), 0, { g: i, c: i % 2 ? "#4E8A4A" : "#5E9A4E" });
  for (const x of [-13, 21]) { for (const k of [-1, 1]) cy(L, [x + k * 2.6, 1.3, 5], [0.14, 2.6, 0.14], "#FBFBF8", "lisse", undefined, null, undefined, "poteau"); tube(L, [x - 2.6, 2.6, 5], [x + 2.6, 2.6, 5], 0.14, "#FBFBF8", "lisse"); for (let i = 0; i <= 10; i++) tube(L, [x - 2.6 + i * 0.52, 2.6, 5], [x - 2.6 + i * 0.52, 0, 3.8], 0.03, "#E8ECF0"); for (let i = 1; i < 6; i++) tube(L, [x - 2.6, 2.6 - i * 0.45, 5 - i * 0.2], [x + 2.6, 2.6 - i * 0.45, 5 - i * 0.2], 0.03, "#E8ECF0"); }
  for (let i = 0; i < 7; i++) { cy(L, [3 + i * 1.7, 0.2, 6 + (i % 2) * 0.5], [0.42, 0.4, 0.42], "#F28A2A", "lisse", undefined, null, undefined, N); cy(L, [3 + i * 1.7, 0.44, 6 + (i % 2) * 0.5], [0.2, 0.2, 0.2], "#F6F4EE", "lisse", undefined, null, undefined, N); }
}
// ------------------------------------------------------------------ La placette, la nuit
export const RUELLE = { lampe: [1.0, 0, -5.4] as V3, porte: [-4.95, 0, -7] as V3, horloge: [-2.15, 5.7, -6.55] as V3 };
const LAMPES_R: V3[] = [[1.0, 5.25, -4.35], [9.35, 5.25, 5.4]];
function ruelle(L: ListeO): void {
  bx(L, [0, -0.15, 3], [44, 0.3, 40], "#8A8076", "pave", undefined, null, undefined, "sol");
  for (let i = 0; i < 260; i++) bx(L, [(alea(i * 3) - 0.5) * 30, -0.02, -6 + 24 * alea(i * 5)], [0.62, 0.06, 0.42], ["#7A7068", "#988E82", "#6E665E"][i % 3], "sans", undefined, null, undefined, N);
  // la façade du restaurant
  mur(L, [-10, -7], [-1.2, -7], 7.4, { c: "#C87A4E", k: "platre", ouv: [{ d: 1.0, l: 2.4, h: 2.2, y: 0.9 }, { d: 4.2, l: 1.7, h: 3.35 }, { d: 6.3, l: 1.9, h: 2.2, y: 0.9 }], cadre: "#5A3A22", corniche: "#E8D0A8" });
  bx(L, [-5.6, 3.7, -9.6], [8.8, 7.4, 0.2], "#8A4A2E", "platre", undefined, null, undefined, "mur"); bx(L, [-5.6, -0.01, -8.2], [8.6, 0.06, 2.3], "#A8743E", "parquet", undefined, null, undefined, N);
  bx(L, [-5.6, 2, -9.45], [8.4, 3.6, 0.06], "#FFC878", "lum", undefined, null, 0.85, N);
  for (const x of [-8.0, -2.7]) { bx(L, [x, 1.0, -8.7], [1.1, 0.1, 0.9], "#F6F0E4", "tissu", undefined, null, undefined, N); bx(L, [x, 0.5, -8.7], [0.2, 0.9, 0.2], "#6A4A2A", "bois", undefined, null, undefined, N); cy(L, [x - 0.2, 1.2, -8.7], [0.12, 0.3, 0.12], "#3E7A4A", "verre", undefined, null, undefined, N); for (const s of [-1, 1]) buste(L, [x + s * 0.85, 0.4, -8.8], -s * 1.1, 40 + x * 3 + s, 0, 0, 0.85, 0.9, ["#5A6A8A", "#A85A4A", "#E8DCC0"]); }
  for (let i = 0; i < 9; i++) { bx(L, [-9.4 + i * 0.96, 3.95, -6.25], [0.98, 0.07, 1.6], i % 2 ? "#F4EEDC" : "#B8323A", "tissu", [0.42, 0, 0], null, undefined, N); bx(L, [-9.4 + i * 0.96, 3.52, -5.53], [0.98, 0.3, 0.06], i % 2 ? "#F4EEDC" : "#B8323A", "tissu", undefined, null, undefined, N); }
  pq(L, [-6.3, 5.4, -6.82], [5.4, 1.16], texEnseigne("RISTORANTE", "#3A2018", "#FFE0A0"), { brut: 1.1 });
  bx(L, [-2.6, 0.75, -5.6], [0.9, 1.4, 0.1], "#6A4A2A", "bois", [-0.16, 0.3, 0], null, undefined, "ardoise"); pq(L, [-2.585, 0.8, -5.53], [0.76, 1.1], texArdoise(), { r: [-0.16, 0.3, 0] });
  table(L, repere([-9.0, 0, -4.6]), [1.3, 1.1, 1.0], "#E8DCC0"); chaise(L, repere([-9.0, 0, -3.4], PI), 0.5, "#7A4A2A"); cy(L, [-9.2, 1.24, -4.6], [0.1, 0.26, 0.1], "#8A1E2A", "verre", undefined, null, undefined, N);
  // l'immeuble d'à côté, les deux maisons de profil, la rue au fond
  maison(L, repere([5.4, 0, -7]), { l: 9.6, h: 9.4, p: 7, c: "#D8A86A", toit: "#8A4A32", volets: "#3E6A5A", etages: 3, lum: (i) => [0, 0, 0, 0.8, 0, 0.5, 0, 0, 0, 0.7, 0][i] ?? 0 });
  maison(L, repere([-14.2, 0, 2], PI / 2), { l: 12, h: 8.6, p: 6, c: "#B86A4A", toit: "#8A4A32", volets: "#5A4A3A", etages: 2, lum: (i) => (i % 4 === 1 ? 0.7 : 0) });
  maison(L, repere([15, 0, 2], -PI / 2), { l: 13, h: 9, p: 6, c: "#C8A078", toit: "#8A4A32", volets: "#3E5A7A", etages: 2, lum: (i) => (i % 3 === 1 ? 0.7 : 0) });
  for (let i = 0; i < 8; i++) { const x = -30 + i * 9; bx(L, [x, 6 + 2 * alea(i), -22], [8, 12 + 4 * alea(i), 6], ["#4A3A4E", "#5A4450", "#3E3A56"][i % 3], "sans", undefined, null, undefined, N); for (let k = 0; k < 5; k++) if (alea(i * 9 + k) > 0.4) bx(L, [x - 2.6 + k * 1.3, 9 + 1.8 * (k % 2), -18.96], [0.6, 0.9, 0.06], "#FFD080", "lum", undefined, null, 0.8, N); }
  lampadaire(L, RUELLE.lampe, 0, 1, 5.6); lampadaire(L, [10.4, 0, 5.4], -PI / 2, 1, 5.6);
  // l'horloge sur sa potence
  bx(L, [RUELLE.horloge[0], RUELLE.horloge[1] + 0.95, -6.7], [0.14, 0.14, 0.7], "#2E3440", "metal", undefined, null, undefined, N); cy(L, [RUELLE.horloge[0], RUELLE.horloge[1], -6.6], [1.74, 0.26, 1.74], "#2E3440", "metal", [PI / 2, 0, 0], null, undefined, N); pq(L, [RUELLE.horloge[0], RUELLE.horloge[1], -6.455], [1.6, 1.6], texHorloge(11, 0), { alpha: true, brut: 1.15 });
  // fil à linge, scooter, poubelles qui servent de but, pots de fleurs
  const a: V3 = [1.6, 6.6, -6.6], b: V3 = [11.6, 6.9, 1.5]; tube(L, a, b, 0.05, "#E8E4DA"); for (let i = 0; i < 6; i++) { const u = (i + 1) / 7.4; bx(L, [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - 0.5, a[2] + (b[2] - a[2]) * u], [0.86, 0.9 - 0.2 * (i % 3), 0.05], ["#F4F0E6", "#7AA0C8", "#E8B04A", "#D86A5A", "#F4F0E6", "#6AA07A"][i], "tissu", [0, -Math.atan2(b[2] - a[2], b[0] - a[0]), 0], null, undefined, N); }
  for (const z of [-0.6, 3.4]) { cy(L, [11.0, 0.55, z], [0.85, 1.1, 0.85], "#4E6A5E", "tole", undefined, null, undefined, "poubelle"); cy(L, [11.0, 1.15, z], [0.95, 0.12, 0.95], "#3A5248", "tole", undefined, null, undefined, N); }
  const S = repere([-10.2, 0, 3.4], 1.2); for (const z of [-0.75, 0.75]) cy(L, [0, 0.32, z], [0.62, 0.2, 0.62], "#22242C", "lisse", [0, 0, PI / 2], S, undefined, "scooter"); bx(L, [0, 0.66, -0.4], [0.46, 0.6, 1.1], "#5AA0A8", "tole", undefined, S, undefined, "scooter"); bx(L, [0, 1.02, -0.42], [0.4, 0.14, 0.9], "#3A2A20", "cuir", undefined, S, undefined, N); bx(L, [0, 0.8, 0.62], [0.5, 1.0, 0.12], "#5AA0A8", "tole", [-0.2, 0, 0], S, undefined, N); bx(L, [0, 1.36, 0.6], [0.8, 0.07, 0.07], "#C8CCD4", "metal", undefined, S, undefined, N);
  for (const [x, z] of [[3.2, -6.2], [8.8, -6.2], [-1.2, -6.2]]) { cy(L, [x, 0.3, z], [0.6, 0.6, 0.6], "#B8623E", "beton", undefined, null, undefined, "pot"); for (let i = 0; i < 7; i++) sp(L, [x + 0.22 * Math.sin(i * 2.2), 0.75 + 0.1 * (i % 3), z + 0.22 * Math.cos(i * 2.2)], [0.26, 0.26, 0.26], i % 3 ? "#3E7A46" : "#E85A6A", "sans"); }
}
// ------------------------------------------------------------------ La rue de l'été 98
export const TELE: V3 = [-1.9, 1.5, -7.2];
const FACADES: Array<[number, number, string, string]> = [[-7.5, 8, "#E8C89A", "#5A7AA8"], [-7.5, -1.6, "#D89A7A", "#4E7A5A"], [-7.5, -11.4, "#F0DCB8", "#A84A3E"], [7.5, 6.4, "#C8B0A0", "#3E5A7A"], [7.5, -3.6, "#E8D0A0", "#8A4A3A"], [7.5, -13.4, "#D8B090", "#4A6A8A"]];
const TISSUS = ["#2448B0", "#F6F4EE", "#D8323A"];
function rue(L: ListeO, soir: boolean): void {
  bx(L, [0, -0.15, -4], [60, 0.3, 70], "#8E8C8A", "sans", undefined, null, undefined, "sol"); for (const s of [-1, 1]) for (let i = 0; i < 9; i++) bx(L, [s * 6.1, 0.05, 18 - i * 5.6], [2.8, 0.14, 5.56], i % 2 ? "#C8C0B2" : "#C0B8AA", "sans", undefined, null, undefined, "trottoir");
  FACADES.forEach(([x, z, c, v], i) => {
    maison(L, repere([x, 0, z], x < 0 ? PI / 2 : -PI / 2), { l: 9.4, h: 8.4, p: 6, c, toit: i % 2 ? "#8A5A4A" : "#6A7480", volets: v, etages: 2, lum: soir ? (k) => (k % 2 ? 0.75 : 0.35) : undefined });
    const s = x < 0 ? 1 : -1; for (let k = 0; k < 3; k++) { const Z = z - 3 + k * 3, X = x + s * 0.55; bx(L, [X, 5.05, Z], [0.9, 0.1, 2.4], "#D8CEBC", "pierre", undefined, null, undefined, N); for (let b = 0; b < 6; b++) bx(L, [X + s * 0.42, 5.45, Z - 1.1 + b * 0.44], [0.06, 0.8, 0.06], "#2E3440", "sans", undefined, null, undefined, N); bx(L, [X + s * 0.42, 5.86, Z], [0.08, 0.07, 2.4], "#2E3440", "sans", undefined, null, undefined, N); }
  });
  bx(L, [0, 5, -26], [30, 10, 5], "#D8B48A", "sans", undefined, null, undefined, N); for (let i = 0; i < 12; i++) bx(L, [-10 + (i % 6) * 4, 3 + 3.6 * Math.floor(i / 6), -23.4], [1.3, 1.8, 0.1], soir ? "#FFD080" : "#4A5A6E", soir ? "lum" : "sans", undefined, null, 0.7, N);
  for (let i = 0; i < 6; i++) arbre(L, [(i % 2 ? 1 : -1) * 5.6, 0.1, 12.4 - i * 7.4], 5.4, 0, { g: i, c: "#5E9A4E" });
  // la télé sortie sur une table, les bancs du café
  table(L, repere([TELE[0], 0, TELE[2]]), [1.7, 0.96, 1.2], "#A8743E"); const M = repere([TELE[0], 0.96, TELE[2]], PI);
  bx(L, [0, 0.62, 0], [1.64, 1.2, 1.0], "#3A3A42", "lisse", undefined, M, undefined, "télé"); bx(L, [0, 0.56, -0.62], [1.1, 0.8, 0.34], "#2E2E36", "lisse", undefined, M, undefined, N); for (const s of [-1, 1]) tube(L, [TELE[0], 2.18, TELE[2]], [TELE[0] + s * 0.6, 3.0, TELE[2]], 0.05, "#C8CCD4", "metal");
  for (const [x, z] of [[-1.9, -10.6], [0.9, -11.2]] as const) { bx(L, [x, 0.42, z], [2.5, 0.12, 0.7], "#9A6A3E", "bois", undefined, null, undefined, "banc"); for (const s of [-1, 1]) bx(L, [x + s, 0.18, z], [0.14, 0.36, 0.6], "#5A3A22", "bois", undefined, null, undefined, "pied de banc"); }
  lampadaire(L, [5.0, 0.1, -9], -PI / 2, soir ? 1 : 0, 5.4); lampadaire(L, [-5.0, 0.1, 3], PI / 2, soir ? 1 : 0, 5.4);
  pq(L, [7.42, 3.72, -3.6], [3.6, 0.8], texEnseigne("CAFÉ", "#1E3A6E", "#FFFFFF"), { r: [0, -PI / 2, 0], brut: soir ? 1.1 : undefined });
}
// ------------------------------------------------------------------ Le tunnel des joueurs (l'herbe est en z > 0)
function tunnel(L: ListeO): void {
  bx(L, [0, -0.15, -9], [6, 0.3, 18], "#6A7280", "sans", undefined, null, undefined, "sol"); bx(L, [0, -0.15, 34], [150, 0.3, 68], "#4E9A46", "herbe", undefined, null, undefined, "sol"); for (let i = 0; i < 8; i++) bande(L, -60, 60, 4 + i * 8, 4, "#58A64E", 0.004); bande(L, -60, 60, 3.4, 0.18, "#F4F6F0", 0.014);
  for (const s of [-1, 1]) { bx(L, [s * 2.9, 2, -9], [0.4, 4, 18], "#5E6E92", "sans", undefined, null, undefined, "mur"); for (let i = 0; i < 4; i++) { bx(L, [s * 2.68, 0.9, -15.75 + i * 4.5], [0.06, 0.5, 4.46], "#2448B0", "sans", undefined, null, undefined, N); bx(L, [s * 2.68, 1.24, -15.75 + i * 4.5], [0.06, 0.1, 4.46], "#F6F4EE", "sans", undefined, null, undefined, N); } for (let i = 0; i < 5; i++) bx(L, [s * 2.66, 3.1, -16 + i * 3.6], [0.06, 0.16, 1.7], "#E8F2FF", "lum", undefined, null, 1.5, N); bx(L, [s * 14, 2.4, -0.4], [22.4, 4.8, 0.8], "#7A86A4", "sans", undefined, null, undefined, "muret"); for (let i = 0; i < 4; i++) bx(L, [s * (5.75 + i * 5.5), 1.1, 0.04], [5.46, 1.1, 0.08], TISSUS[(i + (s > 0 ? 1 : 0)) % 3], "lum", undefined, null, 0.5, N); }
  bx(L, [0, 4.1, -9], [6.2, 0.3, 18], "#4E5C7C", "sans", undefined, null, undefined, "plafond"); bx(L, [0, 4.55, -0.35], [6.4, 0.8, 0.9], "#8A96B4", "sans", undefined, null, undefined, "linteau"); for (let i = 0; i < 5; i++) bx(L, [0, 3.93, -16 + i * 3.6], [1.5, 0.06, 0.4], "#F4F8FF", "lum", undefined, null, 1.6, N);
  for (let e = 0; e < 3; e++) for (let i = -4; i <= 4; i++) { pq(L, [i * 9.6, 7.4 + e * 6, -3 - e * 5.6], [9.7, 8], texPublic("france", 14, 8, i % 2 ? 1 : 0, (i + e + 9) % 3), { r: [-0.72, 0, 0], brut: q5(0.85 - 0.1 * e) }); pq(L, [i * 12, 6 + e * 7.4, 62 + e * 6], [12.1, 9.4], texPublic(i > 1 ? "bresil" : "france", 18, 10, (i + e) % 2 ? 1 : 0, (i + e + 9) % 3), { r: [0.72, PI, 0], brut: q5(0.95 - 0.1 * e) }); }
  bx(L, [0, 1.4, 58], [120, 2.8, 0.6], "#5A6A92", "sans", undefined, null, undefined, N); bx(L, [0, 27, 74], [130, 0.8, 26], "#E8ECF2", "sans", [0.1, 0, 0], null, undefined, N);
}
// ------------------------------------------------------------------ La scène du Ballon d'or
export const SCENE_Y = 0.9;
function scene(L: ListeO): void {
  bx(L, [0, 0.45, -3], [22, 0.9, 12], "#6A3A24", "parquet", undefined, null, undefined, "scène"); bx(L, [0, 0.45, 3.04], [22, 0.86, 0.08], "#2A1A3A", "sans", undefined, null, undefined, N); for (let i = 0; i < 5; i++) bx(L, [-8.8 + i * 4.4, 0.86, 3.08], [4.3, 0.08, 0.1], "#FFD88A", "lum", undefined, null, 1.1, N); bx(L, [0, -0.15, 9], [40, 0.3, 14], "#2A1E2E", "sans", undefined, null, undefined, "sol");
  for (let i = 0; i < 44; i++) bx(L, [-10.8 + i * 0.5, 5.6, -7.4 + 0.14 * (i % 2)], [0.52, 9.6, 0.4], i % 2 ? "#26408E" : "#1E3478", "tissu", undefined, null, undefined, i ? N : "rideau");
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) bx(L, [s * (8.6 + i * 0.3), 5.4, -2.6 - 0.1 * (i % 2)], [0.34, 9.2, 0.6], i % 2 ? "#A8242E" : "#8A1A26", "tissu", undefined, null, undefined, N);
  bx(L, [0, 10, -2.4], [24, 1.5, 0.6], "#8A1A26", "tissu", undefined, null, undefined, N); for (let i = 0; i < 24; i++) bx(L, [-11.5 + i, 9.2, -2.2], [0.94, 0.5 + 0.2 * (i % 2), 0.3], "#A8242E", "tissu", undefined, null, undefined, N);
  for (let i = 0; i < 90; i++) sp(L, [(alea(i * 3) - 0.5) * 16, 3.4 + 6 * alea(i * 5), -7.0], [0.1, 0.1, 0.05], "#FFE8A8", "lum", undefined, null, 1 + 1.4 * alea(i * 7));
  for (const s of [-1, 1]) { cy(L, [s * 5.4, SCENE_Y + 0.8, -4.6], [1.0, 1.6, 1.0], "#E8E0D0", "pierre", undefined, null, undefined, "colonne"); for (let i = 0; i < 11; i++) sp(L, [s * 5.4 + 0.42 * Math.sin(i * 2.4), SCENE_Y + 1.8 + 0.12 * (i % 4), -4.6 + 0.42 * Math.cos(i * 2.4)], [0.42, 0.42, 0.42], ["#F6F4EE", "#E8B84A", "#4E8A4A"][i % 3], "sans"); }
  bx(L, [2.6, SCENE_Y + 0.6, -1.6], [0.9, 1.2, 0.7], "#3A2A5A", "bois", undefined, null, undefined, "pupitre"); bx(L, [2.6, SCENE_Y + 1.22, -1.56], [1.05, 0.08, 0.8], "#E8C878", "metal", [0.2, 0, 0], null, undefined, N); tube(L, [2.6, SCENE_Y + 1.2, -1.8], [2.6, SCENE_Y + 1.72, -1.62], 0.05, "#22242C"); sp(L, [2.6, SCENE_Y + 1.78, -1.6], [0.13, 0.17, 0.13], "#22242C", "lisse");
}

const FIXES = memoLieu((ou) => {
  const L = liste();
  if (ou === "turin") cote(L); else if (ou === "centre") centre(L); else if (ou === "ruelle") ruelle(L); else if (ou === "rue98" || ou === "rue98nuit") rue(L, ou === "rue98nuit"); else if (ou === "tunnel") tunnel(L); else if (ou === "scene") scene(L);
  else {
    pelouse(L); but(L, 0, -40, -1);
    cuvette(L, ou === "vide" ? { sieges: "#2E4E92", bandes: ["#5A6A8E", "#7A8AAE"], lumBande: 0.2, beton: "#9AA4BC" } : ou === "jour" ? { bandes: ["#16161A", "#F2F0EA"], lumBande: 0.6, beton: "#A8A8AA" } : ou === "euro" ? { bandes: ["#E87A2A", "#2E6AC8", "#F2F0EA"], beton: "#8E96AA" } : { exterieur: true });
  }
  return tronconne(L);
});
export const fixe = (ou: string): ListeO => FIXES(ou);

// ------------------------------------------------------------------ Vie des décors (hors stade)
export function vie(L: ListeO, T: number, cam: Vue, ou: string): void {
  if (ou === "turin") {
    pluie(L, T, { c: [cam.look[0], 3, cam.look[2] - 2], s: [16, 9, 12] }, 260, "#DCE8F4", 0.16, 14); impacts(L, T, { c: [0, 0.02, 3.2], s: [9, 0, 6] }, 34);
    for (let i = 0; i < 6; i++) L.p.push({ m: tr(null, [-30 + i * 12, -2 + alea(i), -40], [0, 0, 0], [26, 8, 1]), tex: texHalo(), alpha: true, opac: 0.3, brut: 0.8 });
  } else if (ou === "centre") poussiere(L, T, { c: [cam.look[0], 2.4, cam.look[2]], s: [10, 4, 6] }, 30);
  else if (ou === "ruelle") {
    for (const q of LAMPES_R) { halo(L, q, cam, 3.2, 0.55); cone(L, q, 4.6, 5.0, cam, 0.35); for (let i = 0; i < 9; i++) { const a = T * (2 + alea(i) * 2) + i * 2, p: V3 = [q[0] + Math.sin(a) * (0.3 + 0.4 * alea(i * 3)), q[1] - 0.15 + 0.3 * Math.sin(a * 1.7 + i), q[2] + Math.cos(a * 1.2) * 0.45]; if (loinDe(p, cam) > 1.6) bx(L, p, [0.05, 0.05, 0.05], "#FFF0C8", "lum", [a, a, 0], null, 1.2, N); } }
    halo(L, [-5.6, 2.2, -6.2], cam, 6, 0.28); halo(L, RUELLE.horloge, cam, 2.8, 0.3);
    // le chat, assis, bat de la queue
    const M: M4 = tr(null, [-0.6, 0, -4.9], [0, 0.4, 0]); bx(L, [0, 0.26, 0], [0.3, 0.46, 0.4], "#2A2A30", "sans", [-0.2, 0, 0], M, undefined, N); bx(L, [0, 0.62, 0.12], [0.3, 0.27, 0.27], "#2A2A30", "sans", [0, 0.4 * Math.sin(T * 0.9), 0], M, undefined, N); for (const s of [-1, 1]) { bx(L, [s * 0.1, 0.79, 0.1], [0.08, 0.1, 0.05], "#2A2A30", "sans", undefined, M, undefined, N); bx(L, [s * 0.07, 0.64, 0.27], [0.05, 0.05, 0.02], "#FFE08A", "lum", undefined, M, 1.2, N); } bx(L, [0.22, 0.1, -0.2], [0.09, 0.09, 0.5], "#2A2A30", "sans", [0, 0.9 + 0.4 * Math.sin(T * 2.4), 0], M, undefined, N);
  } else if (ou === "rue98" || ou === "rue98nuit") {
    const soir = ou === "rue98nuit";
    // tissus unis pendus aux balcons, guirlandes de fanions d'une façade à l'autre
    FACADES.forEach(([x, z], i) => { const s = x < 0 ? 1 : -1; for (let k = 0; k < 3; k++) { const w = 0.1 * Math.sin(T * 2.1 + i * 2 + k); bx(L, [x + s * 1.08 + s * 0.05 * Math.abs(w), 4.75, z - 3 + k * 3], [0.05, 1.7, 1.5], TISSUS[(i + k) % 3], "sans", [0.06 * w, 0, s * (0.05 + w)], null, undefined, N); } });
    for (let g = 0; g < 5; g++) { const z = 9 - g * 6; for (let i = 0; i < 20; i++) { const u = (i + 0.5) / 20, x = -6.6 + 13.2 * u, y = 7.0 - 5.2 * u * (1 - u); bx(L, [x, y - 0.24 + 0.05 * Math.sin(T * 2 + i + g), z], [0.42, 0.46, 0.05], TISSUS[(i + g) % 3], "sans", [0.3 * Math.sin(T * 2.6 + i), 0, 0], null, undefined, N); if (i) { const v = (i - 0.5) / 20; tube(L, [-6.6 + 13.2 * v, 7.0 - 5.2 * v * (1 - v), z], [x, y, z], 0.05, "#F4EEDC"); } } }
    pq(L, [TELE[0], 0.96 + 0.66, TELE[2] - 0.51], [1.36, 0.98], texTele(Math.floor(T * 4) % 8), { r: [0, PI, 0], brut: soir ? 1.5 : 1.3 });
    if (soir) FACADES.forEach(([x, z], f) => { for (let k = 0; k < 3; k++) { const s = x < 0 ? 1 : -1, g = f * 3 + k, fl = 0.7 + 0.3 * Math.sin(T * 9 + g * 4) * Math.sin(T * 5.3 + g); bx(L, [x + s * 0.12, 6.1, z - 3 + k * 3], [0.06, 2.0, 1.7], "#8AB8FF", "lum", undefined, null, 1.2 * fl, N); buste(L, [x + s * 0.62, 5.1, z - 3.4 + k * 3], (s * PI) / 2 - s * 0.5, g * 7, T, k ? 1 : 0.85, 1.0, 0.8); if (g % 2) buste(L, [x + s * 0.6, 5.1, z - 2.6 + k * 3], (s * PI) / 2 - s * 0.7, g * 11, T, 0.9, 1.0, 0.74); } });
  } else if (ou === "scene") {
    for (const x of [-4.2, 0, 4.2]) { cone(L, [x * 0.9, 10.4, -1.4], 5.6, 9.8, cam, x ? 0.28 : 0.5); halo(L, [x * 0.9, 10.2, -1.4], cam, 3, 0.4, false); }
    poussiere(L, T, { c: [0, 4, -1], s: [8, 5, 4] }, 60, "#FFE8B8", 1.2);
    for (let i = 0; i < 40; i++) { const r = Math.floor(i / 14), x = -13 + (i % 14) * 2 + (r % 2), s = Math.max(0, Math.sin(T * 9 + i * 1.7)), M = tr(null, [x, -0.5, 7.4 + r * 1.6], [0, PI, 0]); bx(L, [0, 0.7, 0], [0.86, 1.2, 0.5], ["#1E2436", "#2A2030", "#22242C"][i % 3], "sans", undefined, M, undefined, N); bx(L, [0, 1.6, 0], [0.56, 0.58, 0.54], "#4A3830", "sans", undefined, M, undefined, N); for (const m of [-1, 1]) bx(L, [m * (0.12 + 0.2 * s), 1.75, 0.45], [0.16, 0.36, 0.12], "#8A6450", "sans", [0, 0, m * 0.2], M, undefined, N); }
  } else if (ou === "tunnel") for (let i = 0; i < 5; i++) halo(L, [0, 3.7, -16 + i * 3.6], cam, 1.8, 0.25, false);
}
