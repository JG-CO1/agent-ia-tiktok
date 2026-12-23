/** Lieu « bordeaux » — les autres décors : la salle de presse (chaise vide), le vestiaire (soir de bazar, puis la nuit), la rue de pierre blonde (1996), la cabine téléphonique. PUR. */
import { bx, cy, liste, pq, sp, tube, type ListeO } from "../../../atelier/dessin";
import { affiche, banc, lampadaire, maison, mur, nuance, repere } from "../../../atelier/decors";
import { memoLieu } from "../../../atelier/Scene";
import { texHalo, texHaloChaud } from "../../../atelier/toile";
import { PI, alea, tr, type M4, type V3 } from "../../../fleurs/poses";
import { stade, type Vue } from "./stade";
import { texCabine, texCraie, texHorloge } from "./toile";

const N = false as const;
export const halo = (L: ListeO, p: V3, cam: Vue, e: number, opac: number, chaud = true): void => { const d = Math.hypot(p[0] - cam.pos[0], p[1] - cam.pos[1], p[2] - cam.pos[2]); if (opac < 0.04 || d < e * 0.8) return; L.p.push({ m: tr(null, p, [0, Math.atan2(cam.pos[0] - p[0], cam.pos[2] - p[2]), 0], [e, e, 1]), tex: chaud ? texHaloChaud() : texHalo(), additif: true, alpha: true, opac: Math.round(opac * 20) / 20, brut: 0.9 }); };

// ------------------------------------------------------------------ La salle de presse : tout est prêt, sauf lui
export const CHAISE: V3 = [0, 0, -3.4];
function presse(L: ListeO): void {
  bx(L, [0, -0.15, 0], [18, 0.3, 18], "#6A5A52", "parquet", undefined, null, undefined, "sol");
  mur(L, [-8, -5.4], [8, -5.4], 6, { c: "#CFC4AE", k: "platre", plinthe: "#8A7A64" }); mur(L, [-8, 8], [-8, -5.4], 6, { c: "#C4B89E", k: "platre" }); mur(L, [8, -5.4], [8, 8], 6, { c: "#C4B89E", k: "platre" }); mur(L, [8, 8], [-8, 8], 6, { c: "#B8AC94", k: "platre" });
  bx(L, [0, 2.6, -5.05], [6.6, 4.6, 0.12], "#1E2A52", "tissu", undefined, null, undefined, "fond"); for (const x of [-3.42, 3.42]) cy(L, [x, 2.6, -5.0], [0.12, 5.2, 0.12], "#8E98A6", "metal", undefined, null, undefined, N); bx(L, [0, 4.98, -5.0], [7.1, 0.12, 0.12], "#8E98A6", "metal", undefined, null, undefined, N);
  for (let i = 0; i < 7; i++) bx(L, [-3 + i, 2.6, -4.98], [0.05, 4.5, 0.05], "#2A3868", "tissu", undefined, null, undefined, N);
  // table nappée, verre d'eau, micros de toutes les couleurs, le carton de travers
  bx(L, [0, 0.62, -2.1], [4.6, 1.24, 1.1], "#F2EEE2", "tissu", undefined, null, undefined, "table"); bx(L, [0, 1.27, -2.1], [4.7, 0.07, 1.2], "#FBF8F0", "tissu", undefined, null, undefined, "table"); for (let i = 0; i < 9; i++) bx(L, [-2.1 + i * 0.525, 0.6, -1.54], [0.06, 1.16, 0.05], "#D8D2C2", "tissu", undefined, null, undefined, N);
  for (let i = 0; i < 6; i++) { const x = -0.95 + i * 0.38, c = ["#D8323A", "#F2C832", "#3E8A5A", "#2E6AC8", "#E87A3A", "#F2F0EA"][i], r = (x - 0) * -0.35; cy(L, [x, 1.33, -1.86], [0.24, 0.05, 0.24], "#22242C", "metal", undefined, null, undefined, N); tube(L, [x, 1.33, -1.86], [x * 0.7, 1.72, -2.28], 0.05, "#3A3C44", "metal"); bx(L, [x * 0.68, 1.76, -2.32], [0.18, 0.18, 0.2], c, "lisse", [0.7, r, 0], null, undefined, N); sp(L, [x * 0.64, 1.86, -2.43], [0.2, 0.2, 0.2], "#2A2C34", "laine"); }
  cy(L, [1.75, 1.44, -2.1], [0.2, 0.3, 0.2], "#D8ECF4", "verre", undefined, null, undefined, N); cy(L, [2.0, 1.55, -2.25], [0.17, 0.5, 0.17], "#8AC8E8", "verre", undefined, null, undefined, N);
  // la chaise vide
  const M = repere(CHAISE); bx(L, [0, 0.52, 0], [1.0, 0.12, 0.95], "#B8323A", "tissu", undefined, M, undefined, "chaise"); bx(L, [0, 1.45, -0.44], [1.0, 1.4, 0.12], "#B8323A", "tissu", [-0.08, 0, 0], M, undefined, "chaise"); for (const x of [-0.42, 0.42]) for (const z of [-0.38, 0.38]) cy(L, [x, 0.23, z], [0.08, 0.46, 0.08], "#D8B44A", "metal", undefined, M, undefined, N); for (const x of [-0.5, 0.5]) bx(L, [x, 1.55, -0.44], [0.08, 1.7, 0.14], "#D8B44A", "metal", [-0.08, 0, 0], M, undefined, N);
  // projecteurs, câbles au sol, valises de matériel, gobelets
  for (const s of [-1, 1]) { const x = s * 4.6, z = -1.0; for (let i = 0; i < 3; i++) { const a = (i * 2 * PI) / 3; tube(L, [x + 0.62 * Math.sin(a), 0.03, z + 0.62 * Math.cos(a)], [x, 1.2, z], 0.07, "#2A2C34", "metal"); } tube(L, [x, 1.1, z], [x, 3.9, z], 0.09, "#2A2C34", "metal"); bx(L, [x, 4.1, z], [1.0, 0.8, 0.5], "#22242C", "metal", [0.4, -s * 1.05, 0], null, undefined, N); bx(L, [x - s * 0.25, 4.0, z - 0.14], [0.8, 0.6, 0.06], "#FFF4DC", "lum", [0.4, -s * 1.05 + PI, 0], null, 2.2, N); }
  for (let i = 0; i < 4; i++) { const a: V3 = [-3 + i * 2, 0.04, 3.8], b: V3 = [-4 + i * 2.6, 0.04, -1.2], m: V3 = [a[0] + 0.7 * Math.sin(i * 2), 0.04, 1.2]; tube(L, a, m, 0.06, "#1E1E24"); tube(L, m, b, 0.06, "#1E1E24"); }
  for (const [x, z, c] of [[-5.6, 3.2, "#3A3E4A"], [5.8, 2.6, "#5A4A3A"], [6.1, 4.0, "#3A3E4A"]] as const) { bx(L, [x, 0.36, z], [1.3, 0.72, 0.8], c, "cuir", [0, 0.3 * x * 0.2, 0], null, undefined, "valise"); bx(L, [x, 0.78, z], [0.4, 0.1, 0.1], "#C8CCD4", "metal", undefined, null, undefined, N); }
  bx(L, [-7.72, 3.4, 0], [0.1, 2.2, 3], "#22304E", "lisse", undefined, null, undefined, N); for (const z of [-1.5, 0, 1.5]) bx(L, [-7.66, 3.4, z], [0.12, 2.3, 0.12], "#F2EEE2", "bois", undefined, null, undefined, N);
  pq(L, [5.6, 4.1, -5.2], [1.3, 1.3], texHorloge(), { alpha: true, rug: 0.5 }); bx(L, [5.6, 4.32, -5.16], [0.07, 0.42, 0.05], "#16161A", "mat", undefined, null, undefined, N); bx(L, [5.78, 4.1, -5.16], [0.36, 0.06, 0.05], "#16161A", "mat", undefined, null, undefined, N);
}
/** Caméra d'épaule sur trépied (sans marque) : `p` = pied au sol, vise −z ; hauteur de l'œil 2,25. */
export function camera(L: ListeO, p: V3, ry: number, c = "#2A2C34", solide = true): void {
  const M = repere(p, ry); for (let i = 0; i < 3; i++) { const a = (i * 2 * PI) / 3 + PI; const q = tr(M, [0.5 * Math.sin(a), 0, 0.5 * Math.cos(a)]).elements, h = tr(M, [0, 1.7, 0]).elements; tube(L, [q[12], q[13] + 0.03, q[14]], [h[12], h[13], h[14]], 0.07, "#8E98A6", "metal"); }
  bx(L, [0, 1.95, 0], [0.42, 0.5, 1.0], c, "lisse", undefined, M, undefined, solide ? "caméra" : N); bx(L, [0, 2.24, -0.1], [0.12, 0.14, 0.6], "#4A505C", "metal", undefined, M, undefined, N); cy(L, [0, 1.97, 0.68], [0.34, 0.42, 0.34], "#16161A", "lisse", [PI / 2, 0, 0], M, undefined, N); cy(L, [0, 1.97, 0.9], [0.44, 0.1, 0.44], "#2A2C34", "metal", [PI / 2, 0, 0], M, undefined, N); cy(L, [0, 1.97, 0.955], [0.32, 0.03, 0.32], "#4A7AA8", "lisse", [PI / 2, 0, 0], M, undefined, N);
  sp(L, [0.14, 2.24, 0.42], [0.09, 0.09, 0.09], "#FF3A2A", "lum", undefined, M, 2); bx(L, [-0.27, 2.1, -0.36], [0.14, 0.16, 0.3], "#16161A", "lisse", undefined, M, undefined, N);
}

// ------------------------------------------------------------------ Le vestiaire
export const PORTE_V = { x: 8, z: 1.5 };
export const BANC_H = 0.5;
function vestiaire(L: ListeO, nuit: boolean): void {
  bx(L, [0, -0.15, 0], [17, 0.3, 16], "#C8BEA8", "carrelage", undefined, null, undefined, "sol"); for (let k = -1; k <= 1; k++) { for (let i = -8; i <= 8; i++) bx(L, [i, -0.018, k * 5], [0.05, 0.05, 5], "#A89E8A", "sans", undefined, null, undefined, N); for (let j = -7; j <= 7; j++) bx(L, [k * 5.4, -0.018, j], [5.4, 0.05, 0.05], "#A89E8A", "sans", undefined, null, undefined, N); }
  const so = { h: 2.1, c: "#2E4E7E", k: "carrelage" as const }, m = { c: "#EDE4CE", k: "platre" as const, soubassement: so };
  mur(L, [-8, -7], [8, -7], 5.8, m); mur(L, [-8, 7.4], [-8, -7], 5.8, { ...m, ouv: [{ d: 8.6, l: 3.4, h: 1.5, y: 3.5 }] }); mur(L, [8, -7], [8, 7.4], 5.8, { ...m, ouv: [{ d: 7.6, l: 1.9, h: 3.8 }] }); mur(L, [8, 7.4], [-8, 7.4], 5.8, m);
  bx(L, [0, 5.9, 0], [16.4, 0.2, 15], "#D8D0BC", "platre", undefined, null, undefined, N);
  // le couloir derrière la porte, la porte ouverte
  bx(L, [10.2, -0.15, 1.5], [4.4, 0.3, 5], "#9A9080", "beton", undefined, null, undefined, "sol"); bx(L, [12.0, 2.5, 1.5], [0.2, 5, 6], "#D8C8A0", "platre", undefined, null, undefined, "mur"); bx(L, [8.95, 1.9, 0.42], [1.7, 3.7, 0.12], "#3E6A8A", "bois", undefined, null, undefined, "porte"); bx(L, [10.4, 4.4, 1.5], [0.4, 0.1, 1.6], "#FFF4DC", "lum", undefined, null, nuit ? 0.5 : 1.6, N);
  // bancs, patères, casiers
  for (const [p, ry, l] of [[[-3.6, 0, -6.1], 0, 6.4], [[4.0, 0, -6.1], 0, 6.0]] as Array<[V3, number, number]>) { const M = repere(p, ry); bx(L, [0, BANC_H - 0.06, 0], [l, 0.12, 0.95], "#B8804A", "bois", undefined, M, undefined, "banc"); for (const x of [-l / 2 + 0.4, 0, l / 2 - 0.4]) bx(L, [x, BANC_H / 2 - 0.06, 0], [0.14, BANC_H - 0.12, 0.7], "#4A505C", "metal", undefined, M, undefined, "pied de banc"); bx(L, [0, 3.0, -0.72], [l, 0.3, 0.12], "#8A5A34", "bois", undefined, M, undefined, N); for (let i = 0; i < 6; i++) { const x = -l / 2 + (i + 0.5) * (l / 6); bx(L, [x, 2.94, -0.58], [0.08, 0.08, 0.26], "#C8CCD4", "metal", undefined, M, undefined, N); if (i % 5 !== 3) { const c = ["#1E2A52", "#F2EEE2", "#8A5A44", "#1E2A52", "#3E6A5A"][(i + Math.round(p[0])) % 5 < 0 ? 0 : (i + 8) % 5]; bx(L, [x, 2.3, -0.56], [0.78, 1.15, 0.16], c, "tissu", [0, 0, 0.05 * Math.sin(i * 3)], M, undefined, N); for (const s of [-1, 1]) bx(L, [x + s * 0.44, 2.6, -0.54], [0.22, 0.5, 0.15], c, "tissu", [0, 0, s * 0.35], M, undefined, N); } } }
  for (const [p, ry, l] of [[[-7.25, 0, 2.2], PI / 2, 5.4], [[7.25, 0, 4.9], -PI / 2, 3.4], [[7.25, 0, -3.2], -PI / 2, 5.0]] as Array<[V3, number, number]>) { const M = repere(p, ry); bx(L, [0, BANC_H - 0.06, 0], [l, 0.12, 0.95], "#B8804A", "bois", undefined, M, undefined, "banc"); for (const x of [-l / 2 + 0.4, l / 2 - 0.4]) bx(L, [x, BANC_H / 2 - 0.06, 0], [0.14, BANC_H - 0.12, 0.7], "#4A505C", "metal", undefined, M, undefined, "pied de banc"); }
  for (let i = 0; i < 4; i++) { bx(L, [-7.7, 1.7, -5.9 + i * 1.05], [0.5, 3.4, 1.0], i % 2 ? "#3E6A8A" : "#4A7A9A", "tole", undefined, null, undefined, "casier"); for (let k = 0; k < 3; k++) bx(L, [-7.43, 2.9 - k * 0.12, -5.9 + i * 1.05], [0.05, 0.05, 0.6], "#26445A", "sans", undefined, null, undefined, N); }
  // la fenêtre haute (à gauche), l'horloge et le tableau à la craie (au fond)
  bx(L, [-8.05, 4.25, -2.9], [0.06, 1.5, 0.1], "#F2EEE2", "bois", undefined, null, undefined, N);
  bx(L, [0, 4.55, -6.86], [1.7, 1.7, 0.14], "#2E3440", "metal", [0, 0, PI / 4], null, undefined, N); cy(L, [0, 4.55, -6.8], [1.86, 0.16, 1.86], "#2E3440", "metal", [PI / 2, 0, 0], null, undefined, N); pq(L, [0, 4.55, -6.71], [1.7, 1.7], texHorloge(), { alpha: true, rug: 0.5 });
  bx(L, [-4.2, 4.2, -6.86], [2.5, 1.7, 0.1], "#8A5A34", "bois", undefined, null, undefined, N); pq(L, [-4.2, 4.2, -6.8], [2.3, 1.52], texCraie());
  // désordre : chaussures, protège-tibias, bouteilles, serviettes au sol, flaques, sacs ouverts
  for (let i = 0; i < 22; i++) { const a = alea(i * 3 + 2) * 2 * PI, r = 4.5 + 1.9 * alea(i * 5), x = Math.sin(a) * r * 1.15, z = Math.cos(a) * r, c = ["#16161A", "#F2EEE2", "#7AC0E8", "#E8B83A"][i % 4], ry = alea(i * 7) * 6; if (x > 5.4 && Math.abs(z - 1.5) < 1.6) continue; if (i % 4 === 2) cy(L, [x, 0.09, z], [0.16, 0.5, 0.16], c, "verre", [PI / 2, ry, 0], null, undefined, N); else { bx(L, [x, 0.12, z], [0.26, 0.2, 0.62], c, "cuir", [0, ry, i % 3 ? 0 : 1.4], null, undefined, N); bx(L, [x, 0.24, z], [0.18, 0.08, 0.2], "#F2EEE2", "tissu", [0, ry, 0], null, undefined, N); } }
  for (let i = 0; i < 8; i++) { const a = i * 0.79 + 0.4, x = Math.sin(a) * 5.0, z = Math.cos(a) * 4.8; if (x > 4 && z > 0 && z < 3) continue; for (let k = 0; k < 3; k++) bx(L, [x + 0.2 * k, 0.05 + 0.05 * k, z + 0.16 * Math.sin(k * 2)], [0.8, 0.08, 0.6], ["#F6F4EE", "#7AA0C8", "#E8D8B0"][i % 3], "laine", [0.1 * k, a + k * 0.6, 0.1], null, undefined, N); }
  for (const [x, z, e] of [[-2.6, 2.8, 1.5], [2.4, -2.4, 1.1], [-1.4, -3.0, 0.9]]) cy(L, [x, 0.008, z], [e, 0.05, e * 0.7], "#A8C4D4", "lisse", undefined, null, undefined, N);
  for (const [x, z, c] of [[-6.2, 5.6, "#1E2A52"], [5.9, 6.4, "#8A3E3A"], [6.1, -5.9, "#1E2A52"]] as const) { bx(L, [x, 0.36, z], [1.5, 0.7, 0.8], c, "tissu", [0, 0.4, 0], null, undefined, "sac"); bx(L, [x, 0.74, z], [1.2, 0.08, 0.3], "#16161A", "sans", [0, 0.4, 0], null, undefined, N); }
  // la radio, sur le banc du fond (aucune marque)
  bx(L, [6.4, BANC_H + 0.36, -6.0], [1.5, 0.72, 0.4], "#3A3E4A", "lisse", undefined, null, undefined, N); for (const s of [-1, 1]) cy(L, [6.4 + s * 0.45, BANC_H + 0.34, -5.78], [0.5, 0.06, 0.5], "#8E98A6", "metal", [PI / 2, 0, 0], null, undefined, N); bx(L, [6.4, BANC_H + 0.5, -5.78], [0.3, 0.2, 0.04], "#FFB050", "lum", undefined, null, 1.2, N); tube(L, [7.0, BANC_H + 0.72, -6.1], [7.5, BANC_H + 1.6, -6.1], 0.05, "#C8CCD4", "metal");
  // les tubes du plafond (le soir seulement)
  for (const x of [-3.6, 3.6]) for (const z of [-3, 2.6]) { bx(L, [x, 5.7, z], [2.6, 0.12, 0.5], "#8E98A6", "metal", undefined, null, undefined, N); bx(L, [x, 5.62, z], [2.4, 0.08, 0.3], nuit ? "#5A6478" : "#FFF8E8", nuit ? "sans" : "lum", undefined, null, nuit ? undefined : 2, N); }
}
/** Fenêtre haute du vestiaire : le ciel qui tourne (`k` 0 = soir, 1 = petit matin). */
export const FEN_V: V3 = [-8.12, 4.25, -2.9];

// ------------------------------------------------------------------ La rue de pierre blonde (1996)
export const SEUIL: V3 = [0, 0, 0];
function rue(L: ListeO, nuit: boolean): void {
  bx(L, [0, -0.15, 6], [70, 0.3, 34], nuit ? "#7A7268" : "#C0B49A", "pave", undefined, null, undefined, "sol"); bx(L, [0, 0.03, -0.6], [60, 0.12, 2.6], nuit ? "#8A8070" : "#D8CCB0", "pierre", undefined, null, undefined, "trottoir");
  const P = nuit ? ["#A8946E", "#988462", "#B09C76"] : ["#EAD8AE", "#DCC896", "#F0E0BC"], vol = ["#5A7A8A", "#7A8A6A", "#8A5A4A"];
  for (let i = -3; i <= 3; i++) maison(L, repere([i * 8.4 + (i === 0 ? 0 : 0), 0, -1.9]), { l: 8.2, h: 9 + 1.4 * alea(i * 3 + 9), p: 8, c: P[(i + 6) % 3], toit: nuit ? "#7A4632" : "#B8623E", volets: vol[(i + 6) % 3], porte: i === 0 ? "#2E5A4A" : "#6A3A2A", etages: 2, k: "pierre", lum: nuit ? (k) => ((i * 7 + k * 5 + 40) % 6 === 1 ? 0.7 : 0) : undefined });
  for (let i = -3; i <= 3; i++) maison(L, repere([i * 9.4, 0, 20], PI), { l: 9.2, h: 8.6 + 1.4 * alea(i * 5 + 3), p: 8, c: P[(i + 7) % 3], toit: nuit ? "#7A4632" : "#A8563A", volets: vol[(i + 7) % 3], etages: 2, k: "pierre", lum: nuit ? (k) => ((i * 5 + k * 3 + 40) % 7 === 1 ? 0.7 : 0) : undefined });
  for (const x of [-7.4, 8.8]) lampadaire(L, [x, 0, 0.4], 0, nuit ? 1 : 0, 5.6);
  if (!nuit) { // balcon fleuri, vélo, chat au soleil, marchand de journaux sans titre
    for (const x of [-5.6, 5.6]) { cy(L, [x, 0.42, -1.0], [0.7, 0.7, 0.7], "#B8623E", "beton", undefined, null, undefined, "pot"); for (let i = 0; i < 9; i++) sp(L, [x + 0.28 * Math.sin(i * 2.2), 0.95 + 0.12 * (i % 3), -1.0 + 0.28 * Math.cos(i * 2.2)], [0.3, 0.3, 0.3], i % 3 ? "#4E8A46" : "#E85A6A", "sans"); }
    const V = repere([-3.4, 0.09, -1.25], 0.0); for (const x of [-0.75, 0.75]) { for (let i = 0; i < 14; i++) { const a = (i / 14) * 2 * PI, b = ((i + 1) / 14) * 2 * PI, q = (t: number): V3 => { const e = tr(V, [x + 0.46 * Math.sin(t), 0.5 + 0.46 * Math.cos(t), 0]).elements; return [e[12], e[13], e[14]]; }; tube(L, q(a), q(b), 0.06, "#22242C"); } }
    for (const [a, b] of [[[-0.75, 0.5], [-0.1, 0.55]], [[-0.1, 0.55], [0.5, 1.2]], [[-0.4, 1.25], [0.5, 1.2]], [[-0.4, 1.25], [-0.1, 0.55]], [[0.5, 1.4], [0.75, 0.5]], [[-0.75, 0.5], [-0.4, 1.25]]] as Array<[[number, number], [number, number]]>) tube(L, [-3.4 + a[0], 0.09 + a[1], -1.25], [-3.4 + b[0], 0.09 + b[1], -1.25], 0.07, "#C8323A", "metal"); bx(L, [-3.82, 1.42, -1.25], [0.34, 0.1, 0.18], "#3A2A20", "cuir", undefined, null, undefined, N); bx(L, [-2.88, 1.56, -1.25], [0.08, 0.08, 0.6], "#C8CCD4", "metal", undefined, null, undefined, N);
    const C = repere([2.5, 0.09, -0.8], 0.6); bx(L, [0, 0.2, 0], [0.34, 0.34, 0.6], "#E8A050", "laine", undefined, C, undefined, N); bx(L, [0, 0.48, 0.3], [0.34, 0.3, 0.3], "#E8A050", "laine", undefined, C, undefined, N); for (const s of [-1, 1]) bx(L, [s * 0.11, 0.68, 0.3], [0.1, 0.14, 0.06], "#C87A34", "laine", undefined, C, undefined, N); tube(L, [2.3, 0.2, -1.1], [2.1, 0.6, -1.3], 0.1, "#E8A050", "laine");
  }
}

// ------------------------------------------------------------------ La cabine téléphonique
export const CABINE: V3 = [2.0, 0, 5.2];
function cabine(L: ListeO): void {
  const [x, , z] = CABINE, c = "#B8323A", h = 4.0, d = 0.98;
  bx(L, [x, 0.05, z], [2.2, 0.1, 2.2], "#8A8070", "pierre", undefined, null, undefined, "socle"); bx(L, [x, h + 0.14, z], [2.2, 0.3, 2.2], c, "lisse", undefined, null, undefined, N); bx(L, [x, h + 0.36, z], [1.7, 0.2, 1.7], nuance(c, 0.85), "lisse", undefined, null, undefined, N);
  for (const a of [-1, 1]) for (const b of [-1, 1]) bx(L, [x + a * d, h / 2 + 0.05, z + b * d], [0.14, h, 0.14], c, "lisse", undefined, null, undefined, "cabine");
  // côtés x et fond : petits-bois ; l'avant (+z) : porte pliée, ouverte
  for (const a of [-1, 1]) { for (const y of [0.22, 1.35, 2.6]) bx(L, [x + a * d, y, z], [0.09, y < 1 ? 0.3 : 0.08, 1.84], c, "lisse", undefined, null, undefined, N); bx(L, [x + a * d, 2.05, z], [0.05, 3.7, 0.05], c, "lisse", undefined, null, undefined, N); }
  for (const y of [0.22, 1.35, 2.6]) bx(L, [x, y, z - d], [1.84, y < 1 ? 0.3 : 0.08, 0.09], c, "lisse", undefined, null, undefined, N);
  for (const s of [-1, 1]) { pq(L, [x, h - 0.18, z + s * 1.12], [2.0, 0.34], texCabine(), { r: [0, s > 0 ? 0 : PI, 0], brut: 1.15 }); pq(L, [x + s * 1.12, h - 0.18, z], [2.0, 0.34], texCabine(), { r: [0, (s * PI) / 2, 0], brut: 1.15 }); bx(L, [x + s * 1.09, h - 0.18, z], [0.04, 0.42, 2.1], c, "lisse", undefined, null, undefined, N); bx(L, [x, h - 0.18, z + s * 1.09], [2.1, 0.42, 0.04], c, "lisse", undefined, null, undefined, N); }
  bx(L, [x, h - 0.1, z], [0.9, 0.08, 0.9], "#FFF0D0", "lum", undefined, null, 1.8, N);
  // l'appareil, sur la paroi du fond à gauche ; fentes, cadran à touches, annuaire pendu
  bx(L, [x + 0.05, 2.05, z - 0.82], [0.78, 1.1, 0.26], "#4A5262", "metal", undefined, null, undefined, "téléphone"); bx(L, [x + 0.14, 2.32, z - 0.68], [0.42, 0.18, 0.03], "#B8E0A8", "lum", undefined, null, 0.7, N); for (let i = 0; i < 12; i++) bx(L, [x + 0.02 + (i % 3) * 0.12, 2.1 - Math.floor(i / 3) * 0.12, z - 0.67], [0.08, 0.08, 0.05], "#E8E4DA", "lisse", undefined, null, undefined, N); bx(L, [x - 0.24, 2.05, z - 0.66], [0.12, 0.6, 0.06], "#22242C", "lisse", undefined, null, undefined, N);
  bx(L, [x, 1.3, z - 0.72], [1.7, 0.08, 0.4], "#8E98A6", "metal", undefined, null, undefined, N); bx(L, [x + 0.6, 1.42, z - 0.7], [0.5, 0.16, 0.36], "#F2D84A", "papier", [0, 0.2, 0], null, undefined, N);
}
/** Combiné à l'oreille : `M` = repère de la main qui le tient ; le fil part vers l'appareil. */
export function combine(L: ListeO, M: M4): V3 { bx(L, [0, 0, 0], [0.13, 0.62, 0.15], "#22242C", "lisse", undefined, M, undefined, N); for (const s of [-1, 1]) cy(L, [0, s * 0.3, 0.07], [0.24, 0.13, 0.24], "#22242C", "lisse", [PI / 2, 0, 0], M, undefined, N); const e = tr(M, [0, -0.34, 0]).elements; return [e[12], e[13], e[14]]; }
/** Voiture sombre de 1996, avant vers +z local. */
export function auto(L: ListeO, M: M4, roue: number, c = "#1E2430"): void {
  bx(L, [0, 0.72, 0], [2.0, 0.62, 4.7], c, "lisse", undefined, M, undefined, "voiture"); bx(L, [0, 1.3, -0.3], [1.74, 0.62, 2.5], c, "lisse", undefined, M, undefined, "voiture"); bx(L, [0, 1.63, -0.3], [1.6, 0.06, 2.2], nuance(c, 1.3), "lisse", undefined, M, undefined, N);
  bx(L, [0, 1.3, 0.98], [1.6, 0.52, 0.06], "#6E8CA4", "lisse", [-0.3, 0, 0], M, undefined, N); bx(L, [0, 1.3, -1.58], [1.6, 0.5, 0.06], "#4E6478", "lisse", undefined, M, undefined, N); for (const s of [-1, 1]) for (const z of [0.3, -0.95]) bx(L, [s * 0.885, 1.33, z], [0.03, 0.42, 1.08], "#6E8CA4", "lisse", undefined, M, undefined, N);
  for (const s of [-1, 1]) { bx(L, [s * 0.68, 0.8, 2.37], [0.44, 0.24, 0.06], "#FFF6D0", "lum", undefined, M, 1.1, N); bx(L, [s * 0.68, 0.8, -2.37], [0.44, 0.22, 0.06], "#D0142A", "lisse", undefined, M, undefined, N); bx(L, [s * 1.02, 0.66, 0], [0.04, 0.1, 4.2], "#8E98A6", "metal", undefined, M, undefined, N); for (const z of [-1.5, 1.5]) { const R = tr(M, [s * 0.94, 0.42, z], [roue, 0, 0]); cy(L, [0, 0, 0], [0.84, 0.3, 0.84], "#16161A", "mat", [0, 0, PI / 2], R, undefined, N); cy(L, [s * 0.05, 0, 0], [0.5, 0.24, 0.5], "#C8CCD4", "metal", [0, 0, PI / 2], R, undefined, N); for (let i = 0; i < 5; i++) bx(L, [s * 0.18, 0.15 * Math.cos(i * 1.2566), 0.15 * Math.sin(i * 1.2566)], [0.03, 0.12, 0.05], "#3A3E4A", "sans", [i * 1.2566, 0, 0], R, undefined, N); } }
  bx(L, [0, 0.62, 2.37], [0.9, 0.2, 0.05], "#4A505C", "metal", undefined, M, undefined, N); bx(L, [0, 0.4, 2.36], [1.96, 0.2, 0.14], "#2A303C", "lisse", undefined, M, undefined, N);
}

void banc; void affiche;
export const fixe = memoLieu((ou) => { const L = liste(); if (ou === "presse") presse(L); else if (ou === "vestiaire" || ou === "vestnuit") vestiaire(L, ou === "vestnuit"); else if (ou === "rue") rue(L, false); else if (ou === "cabine") { rue(L, true); cabine(L); } else stade(L, ou); return L; });
