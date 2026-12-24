/** Humour-batterie — les lieux fixes : le salon du réveillon, le coin des multiprises, la rue sous la neige, le café, le palier, la chambre de Papi, le mur des portraits, le salon du lendemain. */
import { memoLieu } from "../atelier/Scene";
import { PI, alea, tr, type V3 } from "../fleurs/poses";
import { CANAPE, COMPTOIR, FAUTEUIL, FOND, HORLOGE, H_CAN, H_COMPTOIR, H_FAUT, H_TABLE9, LAMPE5, PILIER, PLAFOND, PORTE, POT, RF, SAPIN, TABLE9, TATA9 } from "./histoire";
import { bx, cable, cadre, canape, commode, cy, etagere, lampadaire, lampadaireSalon, liste, maison, mur, nuance, pileLivres, pq, prise, repere, sol, sp, tapis, tasse, tube, type ListeO } from "./outils";
import { texCadran, texDehors, texJour, texMenu, texPapier, texPorte, texRegle, texSemaine, texSigne, texTata } from "./toile";

export const GUIRL = ["#FF4A5A", "#FFD23A", "#3AD8E8", "#7CF06A", "#FF7AD0"];
const papier = (L: ListeO, p: V3, l: number, h: number, fond: string, motif: string, ry = 0): void => { const n = Math.max(1, Math.round(l / 3.2)), m = Math.max(1, Math.round(h / 3.2)), M = tr(null, p, [0, ry, 0]); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) pq(L, [-l / 2 + ((i + 0.5) * l) / n, -h / 2 + ((j + 0.5) * h) / m, 0], [l / n, h / m], texPapier(fond, motif), { M, rug: 0.95 }); };
/** Fenêtre avec la ville sous la neige : image, croisillons, rideaux. `p` = centre, sur un mur face +z. */
function vitre(L: ListeO, p: V3, l: number, h: number, jour: boolean, rid: string, ry = 0): void {
  const M = tr(null, p, [0, ry, 0]), B = (q: V3, s: V3, c: string, k: "bois" | "tissu" = "bois") => bx(L, q, s, c, k, undefined, M, undefined, false);
  pq(L, [0, 0, 0.03], [l, h], texDehors(jour), { M, brut: jour ? 0.92 : 0.95 }); for (const x of [-l / 2, 0, l / 2]) B([x, 0, 0.09], [0.12, h + 0.12, 0.12], "#F6EEDC"); for (const y of [-h / 2, 0.1 * h, h / 2]) B([0, y, 0.09], [l + 0.12, 0.12, 0.12], "#F6EEDC"); B([0, -h / 2 - 0.12, 0.2], [l + 0.5, 0.12, 0.4], "#F6EEDC");
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) B([s * (l / 2 + 0.42 - i * 0.2), -0.15, 0.24 + 0.06 * (i % 2)], [0.24, h + 0.9, 0.12], i % 2 ? nuance(rid, 0.86) : rid, "tissu"); B([0, h / 2 + 0.36, 0.34], [l + 1.5, 0.16, 0.2], "#C89A3A");
}
/** Horloge ronde : cadran (les aiguilles bougent dans `effets`). */
const horloge = (L: ListeO, p: V3, r: number): void => { cy(L, [p[0], p[1], p[2] - 0.1], [2 * r + 0.34, 0.24, 2 * r + 0.34], "#E8A92E", "metal", [PI / 2, 0, 0], null, undefined, false); pq(L, [p[0], p[1], p[2] + 0.035], [2 * r, 2 * r], texCadran(), { alpha: true, rug: 0.7 }); };
/** Banderole « BONNE ANNÉE » : fanions. */
function banderole(L: ListeO, y: number, z: number, pen = 0): void { const mots = "BONNE ANNÉE"; for (let i = 0; i < mots.length; i++) { const x = -3.0 + i * 0.6, q = pen ? -0.33 * i * pen : -0.32 * Math.sin((PI * i) / (mots.length - 1)); if (mots[i] === " ") continue; pq(L, [x, y + q, z], [0.56, 0.74], texSigne([mots[i]], ["#E8304A", "#F2B01E", "#1E8AC8", "#2EA85A"][i % 4], "#FFFFFF", 1.32), { r: [0, 0, 0.05 * (i % 2 ? 1 : -1) - 0.3 * pen], rug: 0.8 }); } for (let i = 0; i < 10; i++) { const q = (k: number) => (pen ? -0.33 * k * pen : -0.32 * Math.sin((PI * k) / 10)) + 0.4; tube(L, [-3.0 + i * 0.6, y + q(i), z - 0.02], [-2.4 + i * 0.6, y + q(i + 1), z - 0.02], 0.05, "#F6EEDC", "tissu"); } }
const ballons = (L: ListeO, p: V3, g: number): void => { for (let i = 0; i < 5; i++) { const a: V3 = [p[0] + 0.42 * (alea(i + g) - 0.5) * 2, p[1] + 0.3 * i - 0.5, p[2] + 0.3 * (alea(i * 3 + g) - 0.5)]; sp(L, a, [0.56, 0.68, 0.56], GUIRL[(i + g) % 5], "lisse"); tube(L, [a[0], a[1] - 0.34, a[2]], [p[0], p[1] - 1.5, p[2]], 0.05, "#F6EEDC", "tissu"); } };
const bouteille = (L: ListeO, p: V3, c: string): void => { cy(L, [p[0], p[1] + 0.24, p[2]], [0.18, 0.48, 0.18], c, "lisse", undefined, null, undefined, false); cy(L, [p[0], p[1] + 0.56, p[2]], [0.08, 0.2, 0.08], "#E8C04A", "metal", undefined, null, undefined, false); };
const gobelet = (L: ListeO, p: V3, c: string): void => cy(L, [p[0], p[1] + 0.11, p[2]], [0.15, 0.22, 0.15], c, "papier", undefined, null, undefined, false);

// ------------------------------------------------------------------ Le salon
function salon(ou: "salon" | "table" | "jour"): ListeO {
  const L = liste(), jour = ou === "jour";
  sol(L, 0, -1.4, 13, 16.5, "#A8613C", "parquet"); for (let i = 0; i < 13; i++) bx(L, [-6 + i, -0.018, -1.4], [0.05, 0.05, 16.4], "#7E4228", "parquet", undefined, null, undefined, false);
  tapis(L, [0, 0, 0.5], [4.6, 3.6], "#C8344E", "#F2C04A");
  mur(L, [-6.3, FOND], [6.3, FOND], PLAFOND, { c: "#1F7F8C", k: "platre", plinthe: "#F6EEDC", corniche: "#F6EEDC", soubassement: { h: 1.5, c: "#145E6E", k: "bois" } }); papier(L, [0, 4.95, FOND + 0.17], 12.4, 6.7, "#1F7F8C", "#2C95A0");
  for (const s of [-1, 1]) mur(L, s < 0 ? [-6.3, 6.6] : [6.3, FOND], s < 0 ? [-6.3, FOND] : [6.3, 6.6], PLAFOND, { c: "#1B7480", k: "platre", plinthe: "#F6EEDC", corniche: "#F6EEDC" });
  bx(L, [0, PLAFOND + 0.1, -1.4], [13, 0.2, 16.5], jour ? "#E4E0D8" : "#2A4A6E", "platre", undefined, null, undefined, false);
  vitre(L, [2.15, 4.05, FOND + 0.18], 2.3, 3.0, jour, "#E8B02E"); vitre(L, [-5.0, 3.6, FOND + 0.18], 1.5, 2.8, jour, "#E8B02E"); horloge(L, HORLOGE, 1.12); banderole(L, 7.55, FOND + 0.5, jour ? 0.55 : 0);
  ballons(L, [-4.15, 5.7, FOND + 0.9], 1); ballons(L, [4.35, 6.0, FOND + 0.9], 3);
  // boule à facettes
  tube(L, [1.75, PLAFOND, -4.4], [1.75, 7.1, -4.4], 0.05, "#C8D0D8", "metal");
  // guirlandes de papier tendues d'un mur à l'autre
  for (const [z, y] of [[-6.8, 7.2], [-3.6, 7.35]] as const) for (let i = 0; i < 16; i++) { const x = -6 + i * 0.8, q = 0.8 * Math.sin((PI * (i + 0.5)) / 16); bx(L, [x + 0.05, y - q, z], [0.42, 0.42, 0.05], GUIRL[(i + (z > -5 ? 2 : 0)) % 5], "papier", [0, 0, PI / 4], null, undefined, false); }
  // buffet, au fond à droite ; étagère à gauche
  bx(L, [4.75, 0.6, -5.2], [1.6, 1.2, 4.6], "#F6F0E6", "tissu", undefined, null, undefined, "buffet"); for (let i = 0; i < 6; i++) bouteille(L, [4.4 + 0.3 * (i % 2), 1.2, -7 + i * 0.62], ["#2E8A4A", "#B8283A", "#2E6AB8"][i % 3]); for (let i = 0; i < 8; i++) gobelet(L, [4.1, 1.2, -6.9 + i * 0.5], GUIRL[i % 5]);
  etagere(L, repere([-5.7, 0, -5.4], PI / 2), [2.4, 3.6, 0.7], 3, "#8A4E30");
  if (ou === "table") {
    // la petite table à laquelle elle s'accroche, et l'estrade de Tata (une caisse à lumières)
    const M = repere(TABLE9); cy(L, [0, H_TABLE9 - 0.05, 0], [1.06, 0.1, 1.06], "#F6F0E6", "bois", undefined, M, undefined, "table"); cy(L, [0, H_TABLE9 / 2, 0], [0.16, H_TABLE9 - 0.1, 0.16], "#C89A3A", "metal", undefined, M, undefined, "pied de table"); cy(L, [0, 0.04, 0], [0.7, 0.08, 0.7], "#C89A3A", "metal", undefined, M, undefined, false);
    bx(L, [TATA9[0], 0.29, TATA9[2]], [1.7, 0.58, 1.3], "#7A2A8E", "bois", undefined, null, undefined, "estrade"); bx(L, [TATA9[0], 0.6, TATA9[2]], [1.78, 0.06, 1.38], "#F2C04A", "bois", undefined, null, undefined, "estrade");
  }
  if (jour) {
    canape(L, repere(CANAPE), 3.0, "#E8772E", H_CAN, ["#F2C04A", "#2EA8A0"]);
    // la fête est finie : confettis, serpentins, gobelets renversés, ballon à plat, LA chaussure de Tata
    for (let i = 0; i < 260; i++) { const x = (alea(i) - 0.5) * 9, z = -7 + alea(i * 3) * 12; bx(L, [x, 0.022 + 0.004 * (i % 3), z], [0.1, 0.012, 0.07], GUIRL[i % 5], "papier", [0, alea(i * 7) * 3, 0], null, undefined, false); }
    for (let i = 0; i < 9; i++) { const x = (alea(i * 11 + 2) - 0.5) * 6.4, z = -5.4 + alea(i * 13) * 3.4; cy(L, [x, 0.09, z], [0.16, 0.24, 0.16], GUIRL[i % 5], "papier", [PI / 2, 0, alea(i) * 3], null, undefined, false); }
    for (let k = 0; k < 4; k++) for (let i = 0; i < 9; i++) { const a = i * 0.75 + k, x = -2.6 + k * 1.75 + 0.14 * Math.cos(a), z = -2.9 - (k % 2) + i * 0.12; bx(L, [x, 0.04, z], [0.16, 0.05, 0.1], GUIRL[(k + 1) % 5], "papier", [0, a, 0], null, undefined, false); }
    sp(L, [-2.35, 0.13, -2.2], [0.6, 0.24, 0.6], "#FF7AD0", "lisse"); soulier(L, tr(null, [1.75, 0.02, 1.0], [0, 0.7, 0], 1.15));
  }
  return L;
}
/** La chaussure de Tata : talon rouge et boucle dorée. */
function soulier(L: ListeO, M: ReturnType<typeof tr>): void { const B = (p: V3, s: V3, c: string, k: "cuir" | "metal" = "cuir", r?: V3) => bx(L, p, s, c, k, r, M, undefined, false); B([0, 0.09, 0.18], [0.3, 0.14, 0.38], "#D8283A"); B([0, 0.2, -0.08], [0.28, 0.12, 0.36], "#D8283A", "cuir", [0.5, 0, 0]); B([0, 0.17, -0.27], [0.12, 0.34, 0.12], "#A81A2A"); B([0, 0.18, 0.2], [0.16, 0.06, 0.12], "#F2C040", "metal"); }

// ------------------------------------------------------------------ Le coin des multiprises : un « sapin » de prises, plein à craquer
export const fichesSapin: Array<{ p: V3; c: string }> = [];
function multi(): ListeO {
  const L = liste(); fichesSapin.length = 0;
  sol(L, 0, -2.4, 12, 15, "#A8613C", "parquet"); for (let i = 0; i < 12; i++) bx(L, [-5.5 + i, -0.018, -2.4], [0.05, 0.05, 15], "#7E4228", "parquet", undefined, null, undefined, false);
  mur(L, [-5.5, -2.5], [5.5, -2.5], 7, { c: "#1F7F8C", k: "platre", plinthe: "#F6EEDC", soubassement: { h: 1.5, c: "#145E6E", k: "bois" }, cadre: "#F6EEDC", ouv: [{ d: 2.4, l: 2.9, h: 4.6 }] }); papier(L, [2.75, 4.2, -2.33], 5.2, 5.2, "#1F7F8C", "#2C95A0");
  mur(L, [-6, -9], [6, -9], 8, { c: "#8A2E6E", k: "platre", plinthe: null });
  cadre(L, [2.45, 4.1, -2.28], 0, [1.1, 1.4], texTata("1972", 0), "#C89A3A");
  const [X, , Z] = SAPIN, blanc = "#F4F2EC"; cy(L, [X, 0.16, Z], [1.1, 0.32, 1.1], "#C8344E", "tissu", undefined, null, undefined, "pied du sapin"); cy(L, [X, 1.6, Z], [0.2, 3.0, 0.2], "#8A5A34", "bois", undefined, null, undefined, "sapin");
  for (let e = 0; e < 7; e++) { const y = 0.52 + e * 0.4, l = 1.62 - e * 0.2; bx(L, [X, y, Z + 0.16], [l, 0.22, 0.24], e % 2 ? "#2E9A5A" : "#38B06A", "lisse", [0, 0, 0.05 * (e % 2 ? 1 : -1)], null, undefined, "multiprise"); const n = Math.max(2, Math.round(l / 0.29)); for (let i = 0; i < n; i++) { const x = X - l / 2 + 0.15 + (i * (l - 0.3)) / Math.max(1, n - 1), c = [...GUIRL, "#F6F0E6", "#FF8A2A"][(i * 3 + e) % 7]; cy(L, [x, y, Z + 0.29], [0.18, 0.05, 0.18], blanc, "lisse", [PI / 2, 0, 0], null, undefined, false); bx(L, [x, y, Z + 0.4], [0.15, 0.15, 0.2], c, "lisse", undefined, null, undefined, false); fichesSapin.push({ p: [x, y, Z + 0.5], c }); const s = i % 2 ? 1 : -1; cable(L, [x, y, Z + 0.5], [X + s * (0.95 + 0.25 * alea(i + e * 7)), 0.05, Z + 0.1 + 0.5 * alea(e * 5 + i)], 0.02, 0.055, c, 5); } }
  // les câbles filent dans tous les sens au ras du sol
  for (let i = 0; i < 9; i++) cable(L, [X + (i % 2 ? 1 : -1) * 0.9, 0.05, Z], [-3.8 + i * 0.95, 0.05, -3.6 - (i % 3)], 0.0, 0.06, GUIRL[i % 5], 5);
  for (const r of [0, PI / 5, (2 * PI) / 5]) bx(L, [X, 3.42, Z + 0.16], [0.5, 0.17, 0.12], "#FFD23A", "lum", [0, 0, r * 1.7], null, 0.9, false);
  return L;
}

// ------------------------------------------------------------------ La rue
export const LAMP_R: V3 = [-1.72, 0, -1.3];
function rue(): ListeO {
  const L = liste();
  sol(L, 0, -5, 5.0, 30, "#E9EFF8", "neige", 0, 0.3); sol(L, -6.4, -5, 7.8, 30, "#5A6482", "pave", -0.14, 0.2); sol(L, 6.0, -5, 7.2, 30, "#E4ECF8", "neige", 0.05, 0.3); bx(L, [-2.55, -0.04, -5], [0.16, 0.16, 30], "#C8D2E4", "pierre", undefined, null, undefined, false);
  const C: Array<[string, string, string, string]> = [["#E8705A", "#F4F8FF", "#2E8A8A", "#F2B832"], ["#F2B24A", "#F4F8FF", "#B8384A", "#2E6AB8"], ["#5AB0A8", "#F4F8FF", "#F6EEDC", "#E8483A"], ["#C878B8", "#F4F8FF", "#F2D85A", "#2E8A5A"]];
  C.forEach(([c, t0, v, p], i) => { maison(L, tr(null, [4.7, 0, 0.4 - i * 5.6], [0, -PI / 2, 0]), { l: 4.8, h: 4.8 + 0.5 * (i % 2), p: 3.2, c, toit: t0, volets: v, porte: p, lum: (k) => (k % 3 === 2 ? 0 : 0.9), cheminee: true }); const [c2, t2, v2, p2] = C[(i + 2) % 4]; maison(L, tr(null, [-10.2, -0.1, -1 - i * 5.6], [0, PI / 2, 0]), { l: 4.8, h: 5.2 - 0.4 * (i % 2), p: 3.2, c: c2, toit: t2, volets: v2, porte: p2, lum: (k) => (k % 2 ? 0 : 0.9), cheminee: true }); });
  maison(L, tr(null, [-0.2, 0, -20], [0, 0, 0]), { l: 8, h: 6.4, p: 4, c: "#E8A05A", toit: "#F4F8FF", volets: "#2E6AB8", porte: "#B8384A", lum: () => 0.9 });
  lampadaire(L, LAMP_R, 0, 1, 5.2); lampadaire(L, [2.15, 0, -7.5], PI, 1, 5.2); portique(L);
  for (const [x, z] of [[2.35, -6.5], [-2.35, -6.5], [-1.72, -1.3]] as const) sp(L, [x, 0.03, z], [0.9, 0.3, 0.8], "#FFFFFF", "neige"); return L;
}

/** Le portique à l'entrée de la rue : « ICI, DORMIR = CHARGER ». */
function portique(L: ListeO): void { for (const s of [-1, 1]) { bx(L, [s * 2.35, 3.0, -6.5], [0.24, 6.0, 0.24], "#B8384A", "bois", undefined, null, undefined, "portique"); sp(L, [s * 2.35, 6.1, -6.5], [0.4, 0.3, 0.4], "#FFFFFF", "neige"); } bx(L, [0, 5.35, -6.56], [4.9, 0.16, 0.16], "#B8384A", "bois", undefined, null, undefined, false); bx(L, [0, 5.3, -6.48], [2.86, 1.98, 0.1], "#F4F8FF", "tole", undefined, null, undefined, false); pq(L, [0, 5.3, -6.42], [2.72, 1.87], texRegle(), { rug: 0.5 }); bx(L, [0, 6.34, -6.48], [3.0, 0.16, 0.34], "#FFFFFF", "neige", undefined, null, undefined, false); }

// ------------------------------------------------------------------ Le café d'en bas
export const PRISE3: V3 = [PILIER[0], 0.84, PILIER[2] + 0.3], TIROIR: V3 = [1.35, H_COMPTOIR, 0.08];
function cafe(): ListeO {
  const L = liste();
  sol(L, 0, -2.8, 12, 17, "#F0DDB4", "carrelage"); for (let i = 0; i < 12; i++) for (let j = 0; j < 17; j++) if ((i + j) % 2) bx(L, [-5.5 + i, 0.006, -10.8 + j], [1, 0.012, 1], "#A83A48", "carrelage", undefined, null, undefined, false);
  // la grande salle : murs de brique et d'ocre, fenêtres sur la neige, plafond bas ; le meuble du bar derrière le comptoir
  mur(L, [-3.4, 6], [-3.4, -9.6], 6.4, { c: "#C8503E", k: "brique", plinthe: "#7A2E3E" }); mur(L, [-3.4, -9.6], [6, -9.6], 6.4, { c: "#E8A83A", k: "platre", plinthe: "#7A2E3E", soubassement: { h: 1.6, c: "#7A2E3E", k: "bois" } }); mur(L, [5.2, -9.6], [5.2, 6], 6.4, { c: "#D8983A", k: "platre", plinthe: "#7A2E3E" }); bx(L, [0.9, 6.5, -2.5], [9.2, 0.2, 15], "#8A3A3E", "bois", undefined, null, undefined, false); for (let i = 0; i < 7; i++) bx(L, [0.9, 6.32, -9 + i * 1.9], [9.2, 0.24, 0.26], "#6A2A32", "bois", undefined, null, undefined, false);
  vitre(L, [-1.3, 3.7, -9.42], 2.0, 2.5, false, "#2E8A8A"); vitre(L, [2.6, 3.7, -9.42], 2.0, 2.5, false, "#2E8A8A");
  bx(L, [3.6, 1.75, -2.62], [2.8, 3.5, 0.14], "#7A2E3E", "bois", undefined, null, undefined, "meuble"); pq(L, [2.12, 4.75, -1.7], [1.26, 1.06], texMenu(), { r: [0.05, -0.12, 0], rug: 0.9 }); bx(L, [2.12, 4.75, -1.77], [1.36, 1.16, 0.08], "#5A2A22", "bois", [0.05, -0.12, 0], null, undefined, false); for (const x of [1.65, 2.6]) tube(L, [x, 6.4, -1.75], [x, 5.35, -1.75], 0.05, "#2A2024", "metal");
  for (const y of [2.35, 2.95]) { bx(L, [3.6, y, -2.4], [2.7, 0.08, 0.42], "#7A4A2A", "bois", undefined, null, undefined, false); for (let i = 0; i < 7; i++) tasse(L, [2.5 + i * 0.34, y + 0.05, -2.36], ["#F6F0E6", "#E8483A", "#2EA8A0"][i % 3], "#F6F0E6"); }
  // comptoir et machine à café (sans marque)
  const [cx, , cz] = COMPTOIR; bx(L, [cx, H_COMPTOIR / 2 - 0.05, cz], [2.7, H_COMPTOIR - 0.1, 0.86], "#7A2E3E", "bois", undefined, null, undefined, "comptoir"); bx(L, [cx, H_COMPTOIR - 0.05, cz], [2.86, 0.1, 1.02], "#F2E4C4", "pierre", undefined, null, undefined, "comptoir"); for (let i = 0; i < 4; i++) bx(L, [cx - 1.0 + i * 0.67, 0.6, cz + 0.45], [0.54, 0.86, 0.05], "#983E50", "bois", undefined, null, undefined, false); bx(L, [cx, 0.16, cz + 0.52], [2.6, 0.07, 0.07], "#E8C04A", "metal", undefined, null, undefined, false);
  bx(L, [2.95, 1.7, -2.1], [1.3, 0.96, 0.6], "#C8D0D8", "metal", undefined, null, undefined, false); bx(L, [2.95, 1.75, -1.78], [1.1, 0.34, 0.06], "#2A2E38", "lisse", undefined, null, undefined, false); for (const x of [2.65, 3.2]) cy(L, [x, 1.48, -1.68], [0.14, 0.12, 0.14], "#2A2E38", "metal", undefined, null, undefined, false); bx(L, [2.95, 0.6, -2.1], [1.5, 1.2, 0.8], "#7A2E3E", "bois", undefined, null, undefined, "meuble");
  // la borne et LA prise
  const [px, , pz] = PILIER; bx(L, [px, 0.58, pz], [0.66, 1.16, 0.44], "#2E8A8A", "bois", undefined, null, undefined, "borne"); bx(L, [px, 1.2, pz], [0.76, 0.1, 0.54], "#F2E4C4", "pierre", undefined, null, undefined, false); bx(L, [px, 0.06, pz + 0.01], [0.74, 0.12, 0.52], "#1E5A5A", "bois", undefined, null, undefined, false); bx(L, [px, 0.84, pz + 0.225], [0.44, 0.44, 0.03], "#FFE03A", "lum", undefined, null, 0.7, false); bx(L, [px, 0.84, pz + 0.245], [0.32, 0.32, 0.03], "#F4F2EA", "lisse", undefined, null, undefined, false); prise(L, [px, 0.84, pz + 0.255], 0);
  pancarte2(L);
  for (const [x, z] of [[-0.6, -6.2], [1.7, 0.6], [1.9, -5.2]] as const) { tube(L, [x, 6.4, z], [x, 5.3, z], 0.05, "#2A2024", "metal"); cy(L, [x, 5.12, z], [0.76, 0.36, 0.76], "#E8483A", "tole", undefined, null, undefined, false); sp(L, [x, 4.92, z], [0.34, 0.24, 0.34], "#FFE8B0", "lum", undefined, null, 1.1); }
  return L;
}
function pancarte2(L: ListeO): void { const z = -4.5, x0 = -0.35, y = 5.3; for (const x of [-1, 1]) tube(L, [x0 + x * 1.1, 6.4, z], [x0 + x * 1.1, y + 0.4, z], 0.05, "#2A2024", "metal"); bx(L, [x0, y, z - 0.05], [2.8, 1.02, 0.08], "#7A2E3E", "bois", undefined, null, undefined, false); pq(L, [x0, y, z], [2.66, 0.89], texSigne(["UNE SEULE PRISE"], "#FFE03A", "#2A1A1E", 0.336), { rug: 0.8 }); }

// ------------------------------------------------------------------ Le palier de Papi
function palier(): ListeO {
  const L = liste();
  sol(L, 0, 1.6, 10, 8, "#8A5236", "parquet"); for (let i = 0; i < 8; i++) bx(L, [-4 + i * 1.1, -0.018, 1.6], [0.05, 0.05, 8], "#663826", "parquet", undefined, null, undefined, false);
  mur(L, [-4.6, PORTE[2]], [4.6, PORTE[2]], 6.6, { c: "#4E9A62", k: "platre", plinthe: "#F6EEDC", cadre: "#F6EEDC", soubassement: { h: 1.4, c: "#2E6A48", k: "bois" }, ouv: [{ d: 4.6 + PORTE[0] - 0.85, l: 1.7, h: 3.5 }] });
  // derrière la porte : le noir bleuté de la chambre
  sol(L, PORTE[0], -3.2, 5, 5, "#5A4636", "parquet"); mur(L, [-3.2, -5.4], [2.6, -5.4], 5, { c: "#3A5A8A", k: "platre", plinthe: null }); 
  tapis(L, [0.2, 0, 1.0], [2.8, 1.5], "#D8483A", "#F2D08A"); bx(L, [2.35, 0.72, -0.12], [1.5, 0.1, 0.55], "#8A4E30", "bois", undefined, null, undefined, "console"); for (const x of [1.75, 2.95]) bx(L, [x, 0.35, -0.12], [0.1, 0.7, 0.45], "#7A4228", "bois", undefined, null, undefined, "console"); pileLivres(L, [2.05, 0.77, -0.12], 4, 1); cadre(L, [2.35, 2.95, PORTE[2] + 0.17], 0, [1.1, 1.0], texJour("16 h", "DODO", "#2E6AB8"), "#C89A3A"); cadre(L, [-2.35, 3.0, PORTE[2] + 0.17], 0, [1.0, 1.35], texTata("1994", 1), "#C89A3A");
  for (const x of [-1.75, 1.15]) { bx(L, [x, 3.95, PORTE[2] + 0.22], [0.12, 0.3, 0.16], "#C89A3A", "metal", undefined, null, undefined, false); sp(L, [x, 4.24, PORTE[2] + 0.32], [0.36, 0.42, 0.36], "#FFE2A0", "lum", undefined, null, 1.0); }
  return L;
}
export const affichePorte = (): ReturnType<typeof texPorte> => texPorte();

// ------------------------------------------------------------------ La chambre de Papi
function chambre(affiche = true): ListeO {
  const L = liste();
  sol(L, 0, 0.6, 10, 9, "#9A5E3A", "parquet"); for (let i = 0; i < 9; i++) bx(L, [-4.4 + i * 1.1, -0.018, 0.6], [0.05, 0.05, 9], "#73402A", "parquet", undefined, null, undefined, false); tapis(L, [0.2, 0, 0.35], [3.8, 2.6], "#2E6A8A", "#F2D08A");
  mur(L, [-4, -2.6], [4, -2.6], 6.6, { c: "#C98A3E", k: "platre", plinthe: "#7A4228", soubassement: { h: 1.4, c: "#8A4E30", k: "bois" } }); papier(L, [0, 4.1, -2.43], 8, 5.2, "#D09A4A", "#C0843A"); for (const s of [-1, 1]) mur(L, s < 0 ? [-3.6, 6] : [3.6, -2.6], s < 0 ? [-3.6, -2.6] : [3.6, 6], 6.6, { c: "#B87A38", k: "platre", plinthe: "#7A4228" });
  vitre(L, [1.55, 3.95, -2.42], 1.5, 2.0, false, "#B8384A"); if (affiche) cadre(L, [-1.15, 4.75, -2.4], 0, [1.6, 1.9], texSemaine(), "#5A3A22"); bx(L, [0, 6.66, 1.6], [7.4, 0.16, 8.4], "#A8743A", "platre", undefined, null, undefined, false);
  // fauteuil à oreilles
  const M = repere(FAUTEUIL, RF), c = "#8A2E3E", B = (p: V3, s: V3, k: string, r?: V3, nom: string | false = false) => bx(L, p, s, k, "tissu", r, M, undefined, nom);
  B([0, H_FAUT / 2 - 0.03, -0.12], [1.12, H_FAUT - 0.12, 0.8], nuance(c, 0.86), undefined, "fauteuil"); B([0, H_FAUT - 0.05, -0.06], [1.1, 0.16, 0.84], c, undefined, "~assise"); B([0, 1.45, -0.62], [1.42, 2.3, 0.26], nuance(c, 1.06), [-0.06, 0, 0], "~dossier"); for (const s of [-1, 1]) { B([s * 0.76, 0.52, 0.04], [0.26, 1.0, 1.24], nuance(c, 0.94), undefined, "accoudoir"); B([s * 0.76, 1.06, 0.06], [0.32, 0.14, 1.3], nuance(c, 1.15), undefined, false); B([s * 0.74, 2.05, -0.42], [0.16, 0.9, 0.44], c, [0, 0, 0], false); }
  lampadaireSalon(L, LAMPE5, 0.8); commode(L, repere([-2.75, 0, -1.95], 0), [1.4, 1.3, 0.7], "#7A4228"); pileLivres(L, [-2.95, 1.32, -1.95], 5, 4); tasse(L, [-2.4, 1.32, -1.8], "#E8483A");
  // poste de radio, chaussons, tasse de tisane froide sur un guéridon
  bx(L, [-2.62, 1.96, -2.0], [0.7, 0.44, 0.3], "#B86A3A", "bois", undefined, null, undefined, false); for (const s of [-1, 1]) cy(L, [-2.62 + s * 0.2, 1.96, -1.84], [0.24, 0.04, 0.24], "#F2E4C4", "tissu", [PI / 2, 0, 0], null, undefined, false);
  return L;
}

// ------------------------------------------------------------------ Le salon, côté plante ; et le mur des portraits
function coin(ou: "plante" | "photos"): ListeO {
  const L = liste(), z0 = ou === "plante" ? -5.6 : -1.9;
  sol(L, 0, -1, 12, 14, "#A8613C", "parquet"); for (let i = 0; i < 12; i++) bx(L, [-5.5 + i, -0.018, -1], [0.05, 0.05, 14], "#7E4228", "parquet", undefined, null, undefined, false);
  mur(L, [-5.5, z0], [5.5, z0], 7.4, { c: "#1F7F8C", k: "platre", plinthe: "#F6EEDC", corniche: "#F6EEDC", soubassement: { h: 1.5, c: "#145E6E", k: "bois" } }); papier(L, [0, 4.4, z0 + 0.17], 10.8, 5.8, "#1F7F8C", "#2C95A0");
  if (ou === "plante") {
    vitre(L, [-1.55, 4.0, z0 + 0.18], 2.0, 2.7, false, "#E8B02E"); cadre(L, [1.5, 4.3, z0 + 0.2], 0, [1.2, 1.55], texTata("2010", 2), "#C89A3A"); tapis(L, [-0.2, 0, 0.4], [4.4, 2.8], "#C8344E", "#F2C04A");
    // la table basse sous laquelle passe le câble
    bx(L, [-0.35, 0.62, -1.45], [1.24, 0.09, 0.8], "#8A4E30", "bois", undefined, null, undefined, "table basse"); for (const x of [-0.9, 0.2]) for (const z of [-1.77, -1.13]) bx(L, [x, 0.3, z], [0.1, 0.6, 0.1], "#73402A", "bois", undefined, null, undefined, "table basse"); gobelet(L, [-0.75, 0.67, -1.4], "#FF4A5A"); gobelet(L, [-0.5, 0.67, -1.6], "#3AD8E8"); cy(L, [-0.05, 0.74, -1.45], [0.44, 0.14, 0.44], "#F6F0E6", "lisse", undefined, null, undefined, false); for (let i = 0; i < 7; i++) sp(L, [-0.05 + 0.13 * Math.cos(i * 0.9), 0.82 + 0.03 * (i % 2), -1.45 + 0.13 * Math.sin(i * 0.9)], [0.13, 0.1, 0.13], "#F2B84A", "mat");
    cy(L, [POT[0], 0.32, POT[2]], [0.86, 0.64, 0.86], "#F2C04A", "lisse", undefined, null, undefined, "pot"); cy(L, [POT[0], 0.62, POT[2]], [0.94, 0.1, 0.94], "#E8A92E", "lisse", undefined, null, undefined, false);
  } else {
    ([["1972", -1.05, 0], ["1994", 0.35, 1], ["2010", 1.75, 2]] as const).forEach(([an, x, k]) => { cadre(L, [x, 4.15 + 0.12 * (k % 2), z0 + 0.2], 0, [1.16, 1.56], texTata(an, k), ["#C89A3A", "#D8D8E0", "#C89A3A"][k], 0.02 * (k - 1)); bx(L, [x, 5.31 + 0.12 * (k % 2), z0 + 0.42], [0.6, 0.09, 0.14], "#C89A3A", "metal", undefined, null, undefined, false); });
    tapis(L, [0, 0, 0.6], [4.6, 2.4], "#C8344E", "#F2C04A"); 
  }
  return L;
}
export const fixe = memoLieu((ou) => (ou === "multi" ? multi() : ou === "rue" ? rue() : ou === "cafe" ? cafe() : ou === "porte" ? palier() : ou === "papi" ? chambre() : ou === "papimini" ? chambre(false) : ou === "plante" || ou === "photos" ? coin(ou) : ou === "noir" ? liste() : salon(ou as "salon")));
