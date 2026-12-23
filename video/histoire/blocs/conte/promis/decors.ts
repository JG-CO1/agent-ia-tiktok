/**
 * « Règle n°21 » (promis) — LES LIEUX : la rue en pente de la ville des règles en hiver (jour, or, gris, nuit, printemps, automne), le salon de coiffure,
 * l'entrée de la maison, la chambre de Lina. Aucun objet rouge : le seul rouge du film, c'est le fil. PUR.
 */
import { ASSISE, chaise, commode, etagere, fenetre, lampadaire, lit, mur, nuance, pancarte, pileLivres, plante as plantePot, porte, prise, radiateur, repere, sol, tapis, tasse } from "../atelier/decors";
import { bx, cy, liste, pq, sp, tube, type Fam, type ListeO } from "../atelier/dessin";
import { PI, alea, lisse, borne, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import { texPanneau } from "../atelier/toile";
import { memo } from "./outils";
import { texCalendrier, texEnfant, texTarif } from "./toile";

const F = false as const;
/** La rue descend vers nous : 0,08 u par unité. */
export const PENTE = 0.08;
export const solRue = (_x: number, z: number) => -PENTE * z;
/** Le col, sur la montagne : là où le vieux fil disparaît. */
export const COL: V3 = [-7, 27, -150];
export const FACADE = 4.3;
export type Ambiance = "jour" | "gris" | "or" | "nuit" | "fete" | "printemps" | "automne";
const NEIGE = "#F1F6FF", NEIGE2 = "#D9E5F4";

// ------------------------------------------------------------------ Maisons
type SpecM = { l: number; h: number; p: number; c: string; toit: string; volets: string; porte: string; k?: Fam; pignon?: boolean; g: number; ouverte?: boolean; sansPorte?: boolean; /** pas de fenêtre au rez-de-chaussée du côté +x : la sonnette y est */ murNu?: boolean };
/** Maison serrée de la rue, façade vers +z local, neige épaisse sur le toit, stalactites, fenêtres éclairées la nuit. `ouverte` : vraie embrasure profonde. */
function maison(L: ListeO, M: M4, s: SpecM, amb: Ambiance): void {
  const B = (p: V3, t: V3, c: string, k: Fam, nom: string | false = F, r?: V3, lum?: number) => bx(L, p, t, c, k, r, M, lum, nom);
  const { l, h, p, g } = s, k = s.k ?? "platre", nuit = amb === "nuit" || amb === "fete", hiver = amb !== "printemps" && amb !== "automne";
  const DL = 1.7, DH = 3.45;
  if (s.ouverte) {
    const w = (l - DL) / 2;
    for (const q of [-1, 1]) B([q * (DL / 2 + w / 2), h / 2, -p / 2], [w, h, p], s.c, k, "maison");
    B([0, (h + DH) / 2, -p / 2], [DL, h - DH, p], s.c, k, "maison");
    B([0, DH / 2, -2.6], [DL, DH, 0.2], "#E8C58A", "platre", "mur");
    B([0, 0.01, -1.3], [DL, 0.12, 2.7], "#A9743F", "parquet", "sol");
    B([0, 2.35, -2.47], [0.8, 0.9, 0.04], "#FFE0A0", "lum", F, undefined, 1.1);
  } else B([0, h / 2, -p / 2], [l, h, p], s.c, k, "maison");
  B([0, -0.35, -p / 2], [l + 0.12, 1.5, p + 0.12], nuance(s.c, 0.62), "pierre", s.ouverte ? F : "socle");
  // colombages
  for (const x of [-l / 2 + 0.12, l / 2 - 0.12]) B([x, h / 2, 0.03], [0.2, h, 0.1], nuance(s.c, 0.55), "bois");
  B([0, h * 0.53, 0.03], [l, 0.18, 0.12], nuance(s.c, 0.55), "bois");
  // toit, neige du toit
  const pe = s.pignon ? 0.82 : 0.7;
  if (s.pignon) {
    const lp = (l / 2 + 0.45) / Math.cos(pe);
    for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9, y = (l / 2) * Math.tan(pe) * u; B([0, h + y, -p / 2], [l * (1 - u), ((l / 2) * Math.tan(pe)) / 9 + 0.02, p - 0.1], s.c, k); }
    for (const q of [-1, 1]) {
      const cx = (q * (l / 2 + 0.45)) / 2, cy0 = h + (l / 4) * Math.tan(pe) - 0.16;
      B([cx, cy0 + 0.1, -p / 2], [lp, 0.16, p + 0.9], s.toit, "bois", F, [0, 0, -q * pe]);
      if (hiver) { B([cx * 0.97, cy0 + 0.36, -p / 2], [lp - 0.05, 0.36, p + 1.0], NEIGE, "neige", F, [0, 0, -q * pe]); for (let i = 0; i < 4; i++) sp(L, [q * (l / 2 + 0.36 - i * 0.62), h - 0.08 + i * 0.62 * Math.tan(pe) + 0.18, 0.42], [0.6, 0.42, 0.34], NEIGE, "neige", undefined, M); }
    }
    B([0, h + 0.55, 0.05], [0.9, 0.9, 0.08], nuit ? "#FFCF80" : "#3E4E62", nuit ? "lum" : "lisse", F, undefined, 1.25);
    for (const [a, b] of [[0.98, 0.08], [0.08, 0.98]]) B([0, h + 0.55, 0.1], [a, b, 0.08], "#F2EBDB", "bois");
  } else {
    const lp = (p / 2 + 0.55) / Math.cos(pe), y0 = h + (p / 4) * Math.tan(pe) - 0.1;
    for (const q of [-1, 1]) {
      B([0, y0 + 0.1, -p / 2 + (q * (p / 2 + 0.55)) / 2], [l + 0.3, 0.16, lp], s.toit, "bois", F, [q * pe, 0, 0]);
      if (hiver) B([0, y0 + 0.36, -p / 2 + (q * (p / 2 + 0.6)) / 2], [l + 0.34, 0.4, lp], NEIGE, "neige", F, [q * pe, 0, 0]);
    }
    if (hiver) for (let i = 0; i < 6; i++) sp(L, [-l / 2 + 0.3 + (i * (l - 0.6)) / 5, h - 0.12, 0.62], [l / 4.4, 0.42 + 0.14 * alea(g + i), 0.4], NEIGE, "neige", undefined, M);
    for (let i = 0; i < 5; i++) { const u = (i + 0.5) / 5, y = (p / 2) * Math.tan(pe) * u; for (const x of [-1, 1]) B([x * (l / 2 - 0.1), h + y, -p / 2], [0.2, ((p / 2) * Math.tan(pe)) / 5 + 0.02, p * (1 - u)], s.c, k); }
  }
  const hc = h + (s.pignon ? l * 0.42 : p * 0.36);
  B([l * 0.27, hc, -p * 0.55], [0.62, 2.0, 0.62], "#8A7468", "brique");
  if (hiver) B([l * 0.27, hc + 1.08, -p * 0.55], [0.78, 0.22, 0.78], NEIGE, "neige");
  if (hiver) for (let i = 0; i < 9; i++) { const e = 0.16 + 0.42 * alea(g * 3 + i); cy(L, [-l / 2 + 0.25 + (i * (l - 0.5)) / 8, h - 0.22 - e / 2, s.pignon ? 0.1 : 0.6], [0.05, e, 0.05], "#DDF0FF", "lisse", undefined, M, undefined, F); }
  // porte
  const X = s.sansPorte ? 99 : 0;
  if (!s.sansPorte) {
    if (!s.ouverte) { B([0, DH / 2, 0.02], [DL - 0.1, DH, 0.12], s.porte, "bois"); for (const [y, q] of [[0.92, 1.2], [2.35, 1.3]]) B([0, y, 0.09], [1.1, q, 0.05], nuance(s.porte, 1.16), "bois"); sp(L, [0.6, 1.55, 0.14], [0.14, 0.14, 0.14], "#D8B44A", "metal", undefined, M); couronne(L, tr(M, [0, 2.45, 0.16]), 0.36); }
    for (const x of [-DL / 2, DL / 2]) B([x, DH / 2, 0.06], [0.16, DH + 0.1, 0.24], "#EDE4D0", "bois");
    B([0, DH + 0.06, 0.08], [DL + 0.36, 0.18, 0.34], "#EDE4D0", "bois");
    if (hiver) B([0, DH + 0.24, 0.12], [DL + 0.44, 0.2, 0.42], NEIGE, "neige");
    // lanterne
    B([DL / 2 + 0.42, 2.5, 0.2], [0.24, 0.36, 0.24], nuit ? "#FFC468" : "#D8C8A0", "lum", F, undefined, nuit ? 2.0 : 0.8);
    B([DL / 2 + 0.42, 2.74, 0.2], [0.32, 0.08, 0.32], "#2A2E36", "metal"); B([DL / 2 + 0.42, 2.28, 0.2], [0.28, 0.06, 0.28], "#2A2E36", "metal");
  }
  // fenêtres
  const n = Math.max(2, Math.round(l / 2.1)), et = h > 5.6 ? 2 : 1;
  for (let e = 0; e < et; e++) for (let i = 0; i < n; i++) {
    const x = -l / 2 + (l * (i + 0.5)) / n, y = e ? h * 0.76 : 1.95;
    if (!e && (Math.abs(x - (X === 99 ? 50 : 0)) < 1.55 || (s.murNu && x > 0))) continue;
    const on = nuit && alea(g * 5 + e * 7 + i * 3) > 0.16;
    B([x, y, 0.02], [0.95, 1.2, 0.08], on ? ["#FFC868", "#FFD890", "#FFB858"][Math.floor(alea(g + i + e * 5) * 3)] : nuit ? "#22304E" : "#4A5E78", on ? "lum" : "lisse", F, undefined, 1.35);
    if (on && alea(g + i * 11 + e) > 0.45) for (let q = 0; q < 3; q++) B([x + 0.12, y - 0.42 + q * 0.2, 0.07], [0.42 - q * 0.12, 0.2, 0.02], "#7A4A1C", "lum", F, undefined, 0.6); // sapin en ombre chinoise
    for (const [dx, dy, a, b] of [[0, 0, 0.06, 1.2], [0, 0.1, 0.95, 0.06], [-0.5, 0, 0.09, 1.3], [0.5, 0, 0.09, 1.3], [0, 0.64, 1.1, 0.09]]) B([x + dx, y + dy, 0.08], [a, b, 0.08], "#F2EBDB", "bois");
    B([x, y - 0.68, 0.16], [1.24, 0.1, 0.3], "#D8CDB8", "bois");
    if (hiver) B([x, y - 0.58, 0.18], [1.16, 0.12, 0.26], NEIGE, "neige");
    else for (let q = 0; q < 4; q++) sp(L, [x - 0.4 + q * 0.27, y - 0.52, 0.2], [0.24, 0.24, 0.24], amb === "printemps" ? ["#F2A0C0", "#F6D860", "#FFFFFF"][q % 3] : "#C8883A", "herbe", undefined, M);
    for (const q of [-1, 1]) { B([x + q * 0.8, y, 0.09], [0.48, 1.26, 0.07], s.volets, "bois"); for (let j = 0; j < 4; j++) B([x + q * 0.8, y - 0.42 + j * 0.28, 0.14], [0.38, 0.05, 0.03], nuance(s.volets, 0.8), "bois"); }
  }
}
/** Couronne de l'avent : boules de sapin, nœud doré. */
export function couronne(L: ListeO, M: M4, r: number): void {
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI; sp(L, [Math.cos(a) * r, Math.sin(a) * r, 0], [0.22, 0.22, 0.17], i % 3 ? "#2E6A44" : "#3E8456", "herbe", undefined, M); if (i % 4 === 1) sp(L, [Math.cos(a) * r, Math.sin(a) * r, 0.09], [0.08, 0.08, 0.08], "#F2C850", "metal", undefined, M); }
  for (const q of [-1, 1]) bx(L, [q * 0.12, -r, 0.09], [0.2, 0.12, 0.06], "#F2C850", "lisse", [0, 0, q * 0.5], M, undefined, F);
}
/** Sapin (repère au sol). */
export function sapin(L: ListeO, p: V3, h: number, o: { neige?: boolean; g?: number; c?: string } = {}): void {
  const g = o.g ?? 0, c = o.c ?? "#2F6B4A";
  bx(L, [p[0], p[1] + h * 0.09, p[2]], [h * 0.09, h * 0.2, h * 0.09], "#5E4230", "bois", undefined, null, undefined, "tronc");
  for (let i = 0; i < 5; i++) {
    const u = i / 5, w = h * 0.5 * (1 - u * 0.86), y = p[1] + h * (0.2 + 0.76 * u);
    bx(L, [p[0], y, p[2]], [w, h * 0.13, w], nuance(c, 0.85 + 0.3 * alea(g + i)), "herbe", [0, g + i * 0.75, 0], null, undefined, i ? F : "~sapin");
    if (o.neige !== false) bx(L, [p[0], y + h * 0.07, p[2]], [w * 0.86, h * 0.045, w * 0.86], NEIGE, "neige", [0, g + i * 0.75, 0], null, undefined, F);
  }
}
/** Montagne en blocs : trois sommets, neige en haut, roche bleutée. */
function montagne(L: ListeO, amb: Ambiance): void {
  const roche = amb === "or" ? "#B48A9A" : amb === "gris" ? "#9AA8BC" : amb === "nuit" || amb === "fete" ? "#46588E" : "#92ACD0", blanc = amb === "or" ? "#FFE4CC" : amb === "gris" ? "#D4DEEA" : amb === "nuit" || amb === "fete" ? "#8EA4DC" : "#EEF5FF";
  const pic = (x: number, z: number, H: number, W: number, n: number, g: number, neige: number) => {
    for (let i = 0; i < n; i++) {
      const u = i / n, w = W * (1 - u) ** 0.9 * (0.94 + 0.12 * alea(g + i)), y = -4 + H * u, a = (alea(g + i * 3) - 0.5) * 0.7;
      const dx = (alea(g + i * 5) - 0.5) * W * 0.05 * (1 + 2 * u);
      bx(L, [x + dx, y + H / n / 2, z], [w, (H / n) * 1.04, w * 0.72], u > neige ? blanc : u > neige - 0.22 && i % 2 ? blanc : roche, u > neige ? "neige" : "pierre", [0, a, 0], null, undefined, F);
      if (u > 0.12 && u < 0.86) for (let q = 0; q < 3; q++) { const s = w * (0.16 + 0.14 * alea(g + i * 7 + q)); bx(L, [x + dx + (q - 1) * w * 0.33, y + (H / n) * (0.7 + 0.8 * alea(i + q)), z + w * 0.33], [s, (H / n) * 1.6, s], (q + i) % 2 || u > neige ? blanc : roche, "neige", [0, a + q, 0], null, undefined, F); }
    }
  };
  pic(-16, -196, 66, 120, 20, 3, 0.4); pic(54, -210, 50, 100, 16, 31, 0.46); pic(-84, -214, 54, 110, 16, 57, 0.44); pic(16, -178, 30, 74, 10, 77, 0.42);
  // le col : une épaule de neige où le fil se perd, avec sa toute petite lumière (dessinée dans les effets)
  pic(COL[0] - 1, COL[2] - 9, 29, 34, 9, 91, 0.3);
  const vert = amb === "printemps" ? "#86B868" : amb === "automne" ? "#B89A58" : amb === "or" ? "#F6D8C4" : amb === "nuit" || amb === "fete" ? "#7E94CC" : "#E6EFFB";
  for (let i = 0; i < 9; i++) sp(L, [-80 + i * 20 + 8 * alea(i), -1, -92 - 16 * alea(i * 3)], [46, 16 + 9 * alea(i * 5), 34], vert, amb === "printemps" || amb === "automne" ? "herbe" : "neige");
  for (let i = 0; i < 26; i++) { const x = (i % 2 ? 1 : -1) * (7 + 34 * alea(i * 3)), z = -70 - 24 * alea(i * 7); sapin(L, [x, 5 + 2.4 * alea(i), z], 5 + 3.5 * alea(i * 11), { g: i, neige: amb !== "printemps" && amb !== "automne", c: amb === "nuit" || amb === "fete" ? "#1E3E4A" : "#3A6A58" }); }
}
const C_M = ["#E6C98E", "#B9CBB8", "#C6D3E2", "#EADFC6", "#A9B7C6", "#D9B27A", "#C9BFD6", "#DDE2D2", "#D8C2A4", "#B6C8D4", "#E8D6A8", "#C4CDB2"];
const C_V = ["#3A6A78", "#6A5A86", "#3E7A5E", "#4A5E8A", "#7A6A3E", "#2E5E6A"], C_P = ["#2E6A72", "#4A4A7A", "#3E6E4A", "#C89A3A", "#5A4636", "#3A5A86"];
export const C_TOIT = ["#5A4A46", "#4E5666", "#5E5048"];
/** Maison de Lina : à gauche, porte en z = −2, marche où elle s'assoit. Maison de la copine : à droite, porte en z = 3,2, vraiment ouverte. */
export const LINA_Z = -2, COPINE_Z = 3.2, SONNETTE_Z = 5.0;
export const MARCHE: V3 = [-3.62, 0, LINA_Z];
function rue(amb: Ambiance): ListeO {
  const L = liste(), a = Math.atan(PENTE), hiver = amb !== "printemps" && amb !== "automne";
  const terre = amb === "printemps" ? "#8CBE66" : amb === "automne" ? "#B79A5E" : NEIGE;
  const G = (x: number, l: number, ht: number, c: string, k: Fam, nom: string | false, z = -20, p = 100) => bx(L, [x, -PENTE * z - (0.4 / 2) * Math.cos(a) + ht, z], [l, 0.4, p], c, k, [a, 0, 0], null, undefined, nom);
  G(0, 120, 0, terre, hiver ? "neige" : "herbe", "sol", -20, 110);
  G(0, 4.6, 0.006, hiver ? NEIGE2 : "#B8AC9A", hiver ? "neige" : "pave", F);
  if (hiver) for (const x of [-1.05, -0.35, 0.95, 1.6]) G(x, 0.2, 0.012, "#C2D2E8", "neige", F);
  // bourrelets de neige, empreintes
  if (hiver) for (let i = 0; i < 60; i++) { const s = i % 2 ? 1 : -1, z = 24 - i * 1.35, e = 0.7 + 0.7 * alea(i * 3); if (s < 0 && Math.abs(z - LINA_Z) < 1.8) continue; if (s > 0 && z > 1.6 && z < 9.4) continue; bx(L, [s * (3.35 + 0.5 * alea(i)), solRue(0, z) + 0.1, z], [e * 1.2, 0.34 + 0.4 * alea(i * 7), e * 1.7], NEIGE, "neige", [0.05, i, 0.06], null, undefined, F); }
  if (hiver) for (let i = 0; i < 70; i++) { const z = 14 - i * 0.62, x = -1.7 + 0.5 * Math.sin(z * 0.4) + (i % 2 ? 0.17 : -0.17); bx(L, [x, solRue(0, z) + 0.012, z], [0.2, 0.02, 0.42], "#B4C6E2", "neige", [a, 0.1 * Math.sin(i), 0], null, undefined, F); }
  if (!hiver) for (let i = 0; i < 120; i++) { const s = i % 2 ? 1 : -1, z = 12 - 46 * alea(i * 3), x = s * (2.7 + 1.3 * alea(i * 7)); if (s < 0 && Math.abs(z - LINA_Z) < 1.4) continue; amb === "printemps" ? sp(L, [x, solRue(0, z) + 0.2, z], [0.16, 0.16, 0.16], ["#F6D860", "#F2A0C0", "#FFFFFF", "#B89AE0"][i % 4], "mat") : bx(L, [x * 0.8, solRue(0, z) + 0.03, z], [0.3, 0.02, 0.22], ["#D8893A", "#B8642E", "#E8B84A"][i % 3], "mat", [0, i, 0.1], null, undefined, F); }
  // les maisons, serrées des deux côtés
  for (const s of [-1, 1]) {
    let z = s < 0 ? 22.6 : 23.4;
    for (let i = 0; i < 13; i++) {
      const g = i * 2 + (s > 0 ? 1 : 0) + 3;
      let l = 5.4 + 1.6 * alea(g * 3), h = 5.0 + 2.2 * alea(g * 7);
      if (i < 3) l = s < 0 ? 7.2 : 17.2 / 3; // les quatre premières sont calées pour que les deux portes tombent juste
      if (i === 3) l = 6;
      const zc = z - l / 2, lina = s < 0 && Math.abs(zc - LINA_Z) < 0.01, cop = s > 0 && Math.abs(zc - COPINE_Z) < 0.01;
      if (lina || cop) h = lina ? 6.0 : 6.2;
      const y = cop || lina ? solRue(0, zc) : solRue(0, z) - 0.05;
      maison(L, tr(null, [s * (FACADE + (lina || cop ? 0 : 0.35 * alea(g))), y, zc], [0, -s * (PI / 2), 0]), { l: l - 0.12, h, p: 6.2, c: lina ? "#EFD9A2" : cop ? "#A9CDD0" : C_M[(g * 5) % 12], toit: C_TOIT[g % 3], volets: lina ? "#2F7A62" : cop ? "#E0A83A" : C_V[g % 6], porte: lina ? "#2F7A62" : cop ? "#E0A83A" : C_P[(g * 3) % 6], pignon: lina ? true : cop ? false : g % 3 === 0, k: g % 4 === 1 ? "bois" : g % 5 === 2 ? "brique" : "platre", g, ouverte: cop, murNu: cop }, amb);
      z -= l;
    }
  }
  // marche de Lina (on s'y assoit), paillasson, luge contre le mur ; perron de la copine
  const y1 = solRue(0, LINA_Z);
  bx(L, [MARCHE[0] - 0.2, y1 + 0.19, LINA_Z], [1.0, 0.4, 2.1], "#B8B2A8", "pierre", undefined, null, undefined, "marche");
  if (hiver) for (const q of [-1, 1]) bx(L, [MARCHE[0] - 0.24, y1 + 0.44, LINA_Z + q * 0.86], [0.86, 0.14, 0.34], NEIGE, "neige", undefined, null, undefined, F);
  bx(L, [FACADE - 0.3, solRue(0, COPINE_Z) - 0.02, COPINE_Z], [0.9, 0.16, 2.0], "#B8B2A8", "pierre", undefined, null, undefined, F);
  // lampadaires, sapins de rue, bonhomme de neige
  for (const [x, z, r] of [[2.75, -4.6, -PI / 2], [-2.85, 5.6, PI / 2], [2.75, 11.4, -PI / 2], [-2.85, -13, PI / 2], [2.75, -21, -PI / 2], [-2.85, -31, PI / 2]] as Array<[number, number, number]>) {
    lampadaire(L, [x, solRue(0, z), z], r, amb === "nuit" || amb === "fete" ? 1 : 0, 4.7);
    if (hiver) { sp(L, [x, solRue(0, z) + 4.8, z], [0.4, 0.24, 0.4], NEIGE, "neige"); bx(L, [x + Math.sin(r) * 1.05, solRue(0, z) + 4.76, z], [0.6, 0.14, 0.44], NEIGE, "neige", undefined, null, undefined, F); }
  }
  for (const [x, z, h] of [[-3.3, 9.4, 3.2], [3.3, -9.2, 3.4], [-3.3, -8.6, 2.9], [3.2, -15.5, 3.3], [-3.3, -20.5, 3.4], [3.3, 16.5, 3.2]] as V3[]) sapin(L, [x, solRue(0, z), z], h, { g: x + z, neige: hiver });
  if (hiver) bonhomme(L, [3.05, solRue(0, -0.9), -0.9], -0.9);
  // guirlandes de fanions en papier (beau temps) : rien ; en hiver, les câbles des guirlandes (ampoules dans les effets)
  if (hiver) for (const G2 of GUIRLANDES.filter((_, i) => tendue(amb, i))) for (let i = 0; i < 12; i++) tube(L, pointG(G2, i / 12), pointG(G2, (i + 1) / 12), 0.035, "#2A3A34", "mat");
  montagne(L, amb);
  return L;
}
/** Guirlandes tendues d'une façade à l'autre : [z gauche, z droite, hauteur au-dessus de la rue]. */
export const GUIRLANDES: V3[] = [[13.5, 12.4, 5.0], [7.6, 8.6, 4.9], [1.2, 0.4, 5.1], [-5.2, -6.4, 5.0], [-11.4, -10.2, 5.1], [-17, -18.2, 5.0], [-24, -23, 5.1], [-31, -32, 5.0]];
/** Le soir de la fête, celle qui passerait devant le panneau du lendemain n'est pas tendue. */
export const tendue = (amb: string, i: number): boolean => amb !== "fete" || i !== 2;
export const pointG = (g: V3, u: number): V3 => { const z = mel(g[0], g[1], u); return [mel(-FACADE, FACADE, u), solRue(0, z) + g[2] - 1.05 * 4 * u * (1 - u) * 0.8, z]; };
function bonhomme(L: ListeO, p: V3, ry: number): void {
  const M = repere(p, ry);
  sp(L, [0, 0.55, 0], [1.3, 1.2, 1.3], NEIGE, "neige", undefined, M); sp(L, [0, 1.4, 0], [0.95, 0.9, 0.95], NEIGE, "neige", undefined, M); sp(L, [0, 2.05, 0], [0.7, 0.66, 0.7], NEIGE, "neige", undefined, M);
  bx(L, [0, 1.3, 0], [0.5, 1.6, 0.5], NEIGE, "neige", undefined, M, undefined, "bonhomme de neige");
  for (const x of [-0.12, 0.12]) sp(L, [x, 2.14, 0.32], [0.08, 0.08, 0.06], "#1E1A1E", "lisse", undefined, M);
  bx(L, [0, 2.02, 0.48], [0.08, 0.08, 0.34], "#F08A2E", "mat", undefined, M, undefined, F);
  for (let i = 0; i < 3; i++) sp(L, [0, 1.62 - i * 0.24, 0.47 + 0.01 * i], [0.09, 0.09, 0.06], "#1E1A1E", "lisse", undefined, M);
  cy(L, [0, 2.42, 0], [0.62, 0.05, 0.62], "#2E3A5A", "tissu", undefined, M, undefined, F); cy(L, [0, 2.6, 0], [0.42, 0.36, 0.42], "#2E3A5A", "tissu", undefined, M, undefined, F);
  for (const s of [-1, 1]) tube(L, pt(M, [s * 0.4, 1.5, 0]), pt(M, [s * 0.95, 1.95, 0.1]), 0.05, "#5E4230", "bois");
}
/** Le panneau de la règle, planté à gauche de la rue. */
export const PANNEAU: V3 = [-2.35, solRue(0, -3.6), -3.6];
export const PAN_RY = 0.3;
export function panneau21(L: ListeO): void { grandPanneau(L, PANNEAU, PAN_RY, texPanneau({ titre: "RÈGLE N°21", lignes: ["UNE PROMESSE,", "ÇA S'ATTACHE."], fond: "#FFF6E0", encre: "#23303E", bord: "#1F5A4C", ratio: 0.74, neuf: true })); }
export function grandPanneau(L: ListeO, p: V3, ry: number, tex: ReturnType<typeof texPanneau>, h = 4.1): void {
  pancarte(L, p, ry, [2.5, 1.85], tex, h);
  const M = repere(p, ry);
  bx(L, [0, h + 1.04, -0.02], [2.8, 0.26, 0.4], NEIGE, "neige", undefined, M, undefined, F);
  for (let i = 0; i < 5; i++) sp(L, [-1.1 + i * 0.55, h + 0.96, 0.1], [0.5, 0.26, 0.3], NEIGE, "neige", undefined, M);
}

// ------------------------------------------------------------------ Le salon de coiffure
export const S_X = 3.3, S_FOND = -3.4, S_AVANT = 5.5, S_H = 4.9;
export const FAUTEUIL: V3 = [-1.2, 0, 0.35];
/** Fauteuil de coiffeur : pied chromé, assise haute de 0,62. */
export function fauteuil(L: ListeO, p: V3, ry: number, h = 0.62, c = "#2F7A78"): void {
  const M = repere(p, ry);
  cy(L, [0, 0.05, 0], [0.95, 0.1, 0.95], "#C8CED6", "metal", undefined, M, undefined, F); cy(L, [0, h / 2, 0], [0.18, h, 0.18], "#C8CED6", "metal", undefined, M, undefined, F);
  bx(L, [0, h - 0.1, 0.02], [1.02, 0.2, 0.95], c, "cuir", undefined, M, undefined, "~fauteuil");
  bx(L, [0, h + 0.62, -0.52], [1.0, 1.3, 0.18], c, "cuir", [-0.08, 0, 0], M, undefined, "~dossier");
  for (const s of [-1, 1]) { bx(L, [s * 0.72, h + 0.36, 0.02], [0.14, 0.12, 0.8], nuance(c, 0.8), "cuir", undefined, M, undefined, F); bx(L, [s * 0.72, h + 0.13, -0.2], [0.07, 0.4, 0.07], "#C8CED6", "metal", undefined, M, undefined, F); }
  bx(L, [0, 0.2, 0.62], [0.7, 0.07, 0.34], "#C8CED6", "metal", [0.2, 0, 0], M, undefined, F);
}
const salon = memo(() => {
  const L = liste();
  sol(L, 0, 1, 2 * S_X, 9.4, "#E9E4DA", "carrelage");
  for (let i = 0; i < 11; i++) for (let k = 0; k < 15; k++) if ((i + k) % 2) bx(L, [-3 + i * 0.6, 0.004, -3.3 + k * 0.6], [0.6, 0.012, 0.6], "#7FA9A6", "carrelage", undefined, null, undefined, F);
  mur(L, [-S_X, S_FOND], [S_X, S_FOND], S_H, { c: "#F2E3C4", soubassement: { h: 1.35, c: "#4F8F8C", k: "carrelage" } });
  mur(L, [-S_X, S_AVANT], [-S_X, S_FOND], S_H, { c: "#EBD9B6", soubassement: { h: 1.35, c: "#4F8F8C", k: "carrelage" }, ouv: [{ d: 4.4, l: 2.6, h: 2.3, y: 1.5 }] });
  mur(L, [S_X, S_FOND], [S_X, S_AVANT], S_H, { c: "#EBD9B6", soubassement: { h: 1.35, c: "#4F8F8C", k: "carrelage" } });
  bx(L, [0, S_H + 0.1, 1], [2 * S_X, 0.2, 9.4], "#F6EEDC", "platre", undefined, null, undefined, "plafond");
  fenetre(L, [-S_X, 2.65, -0.2], PI / 2, 2.6, 2.3, { dehors: "#D4E8FA", lum: 1.25, rideau: "#E8B54A" });
  // miroirs à ampoules, tablettes, flacons
  for (const x of [-1.75, 0.35, 2.35]) {
    bx(L, [x, 2.65, S_FOND + 0.19], [1.5, 2.1, 0.08], "#C89A4A", "bois", undefined, null, undefined, F);
    bx(L, [x, 2.65, S_FOND + 0.24], [1.24, 1.84, 0.03], "#CFE2EA", "metal", undefined, null, undefined, F);
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) sp(L, [x + s * 0.69, 1.85 + i * 0.33, S_FOND + 0.27], [0.12, 0.12, 0.12], "#FFE6B0", "lum", undefined, null, 1.7);
    bx(L, [x, 1.42, S_FOND + 0.42], [1.7, 0.1, 0.55], "#8A5E36", "bois", undefined, null, undefined, "tablette");
    for (let i = 0; i < 6; i++) { const c = ["#5AB0A8", "#F2C23C", "#E88FB0", "#7A8AD0", "#F4EFE2", "#8AC06A"][(i + Math.round(x)) % 6 < 0 ? 0 : (i + 6 + Math.round(x)) % 6], h = 0.2 + 0.2 * alea(i + x * 3); cy(L, [x - 0.65 + i * 0.25, 1.47 + h / 2, S_FOND + 0.42], [0.13, h, 0.13], c, "lisse", undefined, null, undefined, F); cy(L, [x - 0.65 + i * 0.25, 1.5 + h, S_FOND + 0.42], [0.06, 0.08, 0.06], "#F4EFE2", "mat", undefined, null, undefined, F); }
  }
  fauteuil(L, FAUTEUIL, 0.25);
  // enseigne en spirale (bleu, blanc, or), tarif, plante, ballon de cheveux au sol
  cy(L, [S_X - 0.5, 2.7, S_FOND + 0.45], [0.36, 1.5, 0.36], "#F4F6FA", "lum", undefined, null, 0.95, F);
  for (let i = 0; i < 9; i++) bx(L, [S_X - 0.5, 2.05 + i * 0.16, S_FOND + 0.45], [0.375, 0.06, 0.375], i % 2 ? "#3A6AB8" : "#E8B54A", "lisse", [0, i * 0.7, 0.35], null, undefined, F);
  for (const y of [1.9, 3.5]) cy(L, [S_X - 0.5, y, S_FOND + 0.45], [0.46, 0.14, 0.46], "#C8CED6", "metal", undefined, null, undefined, F);
  pq(L, [-S_X + 0.19, 3.0, 3.2], [1.1, 1.5], texTarif(), { r: [0, PI / 2, 0], rug: 0.8 });
  plantePot(L, [2.7, 0, 2.6], 2.0, 0, "#E0A83A", 4);
  for (let i = 0; i < 26; i++) bx(L, [FAUTEUIL[0] + (alea(i * 3) - 0.5) * 1.9, 0.03, 0.75 + (alea(i * 7) - 0.5) * 1.7], [0.24, 0.03, 0.05], i % 2 ? "#6A4426" : "#8A5A32", "mat", [0, i, 0.1], null, undefined, F);
  chaise(L, repere([2.35, 0, -1.7], -0.6), ASSISE(), "#8A5E36", "bois", "#E8B54A");
  bx(L, [2.55, 0.22, 0.2], [0.7, 0.44, 0.7], "#C8A878", "bois", undefined, null, undefined, "table basse"); pileLivres(L, [2.55, 0.44, 0.2], 3, 2);
  for (let i = 0; i < 10; i++) for (let k = 0; k < 2; k++) sp(L, [-3 + i * 0.66, 4.62 - 0.16 * Math.sin((i % 5) * 0.8), S_FOND + 0.3 + k * 0], [0.12, 0.14, 0.12], ["#FFD24A", "#5AD0C0", "#FF9ACB", "#8AB4FF"][i % 4], "lum", undefined, null, 1.5);
  return L;
});

// ------------------------------------------------------------------ L'entrée de la maison de Lina
export const E_X = 2.75, E_MUR = -2.4, E_H = 4.7, E_LARG = 1.75, E_HAUT = 3.75;
/** Charnière de la porte d'entrée : elle s'ouvre vers l'intérieur, contre le mur de gauche. */
export const CHARN: V3 = [-E_LARG / 2, 0.09, E_MUR + 0.08];
function entree(jour: boolean): ListeO {
  const L = liste();
  sol(L, 0, 2.3, 2 * E_X, 9.4, "#A9743F", "parquet");
  mur(L, [-E_X, E_MUR], [E_X, E_MUR], E_H, { c: jour ? "#E9D6A8" : "#C8B48E", soubassement: { h: 1.25, c: "#5E8A78", k: "bois" }, ouv: [{ d: E_X - E_LARG / 2, l: E_LARG, h: E_HAUT }], cadre: "#F0E8D6" });
  mur(L, [-E_X, 7], [-E_X, E_MUR], E_H, { c: jour ? "#E3CE9E" : "#C2AE88", soubassement: { h: 1.25, c: "#5E8A78", k: "bois" } });
  mur(L, [E_X, E_MUR], [E_X, 7], E_H, { c: jour ? "#E3CE9E" : "#C2AE88", soubassement: { h: 1.25, c: "#5E8A78", k: "bois" } });
  bx(L, [0, E_H + 0.1, 2.3], [2 * E_X, 0.2, 9.4], "#EDE2C8", "platre", undefined, null, undefined, "plafond");
  tapis(L, [0, 0, -1.35], [1.7, 0.95], "#8A6A3E", "#C8A060");
  // patères : le vieux manteau et l'écharpe de papa attendent depuis trois ans ; ses pantoufles ; un cadeau couvert de poussière
  bx(L, [E_X - 0.24, 2.95, -0.7], [0.1, 0.24, 2.2], "#7A5232", "bois", undefined, null, undefined, F);
  for (let i = 0; i < 4; i++) sp(L, [E_X - 0.34, 2.93, -1.5 + i * 0.54], [0.12, 0.12, 0.12], "#D8B44A", "metal");
  bx(L, [E_X - 0.4, 2.05, -1.42], [0.34, 1.6, 0.72], "#4E5E7E", "tissu", undefined, null, undefined, "~manteau"); bx(L, [E_X - 0.44, 2.66, -1.42], [0.36, 0.3, 0.86], "#445470", "tissu", undefined, null, undefined, F);
  for (const z of [-1.92, -0.92]) bx(L, [E_X - 0.4, 2.12, z], [0.28, 1.1, 0.26], "#46567A", "tissu", [0.05, 0, 0], null, undefined, F);
  bx(L, [E_X - 0.36, 2.2, -0.36], [0.14, 1.5, 0.26], "#E0A83A", "laine", undefined, null, undefined, F); bx(L, [E_X - 0.38, 2.3, 0.2], [0.24, 1.1, 0.5], "#F2C23C", "tissu", undefined, null, undefined, "~blouson");
  for (const z of [-1.75, -1.4]) { bx(L, [E_X - 0.55, 0.06, z], [0.62, 0.1, 0.27], "#6A5236", "laine", undefined, null, undefined, F); bx(L, [E_X - 0.7, 0.15, z], [0.32, 0.12, 0.27], "#7E6242", "laine", undefined, null, undefined, F); }
  // meuble bas, petit sapin éteint, cadeau, cadre
  commode(L, repere([-E_X + 0.5, 0, 0.1], PI / 2), [1.8, 1.15, 0.7], "#8A6238", 2);
  sapin(L, [-E_X + 0.52, 1.18, 0.35], 1.5, { neige: false, g: 2, c: "#2F6B4A" });
  bx(L, [-E_X + 0.6, 1.38, -0.42], [0.5, 0.4, 0.46], "#3A6AB8", "papier", [0, 0.2, 0], null, undefined, F); bx(L, [-E_X + 0.6, 1.38, -0.42], [0.1, 0.41, 0.47], "#F2D070", "lisse", [0, 0.2, 0], null, undefined, F); bx(L, [-E_X + 0.6, 1.38, -0.42], [0.51, 0.41, 0.1], "#F2D070", "lisse", [0, 0.2, 0], null, undefined, F);
  pq(L, [-E_X + 0.18, 2.95, -0.55], [0.75, 0.95], texCalendrier(), { r: [0, PI / 2, 0], rug: 0.8 });
  bx(L, [-E_X + 0.17, 3.0, 0.95], [0.05, 1.0, 0.8], "#6A4A2E", "bois", undefined, null, undefined, F); pq(L, [-E_X + 0.21, 3.0, 0.95], [0.66, 0.86], texEnfant(), { r: [0, PI / 2, 0], rug: 0.5 });
  // interrupteur (« j'ai même pas allumé »), porte-parapluie, plafonnier
  bx(L, [E_LARG / 2 + 0.42, 1.95, E_MUR + 0.18], [0.24, 0.34, 0.05], "#F6F4EC", "lisse", undefined, null, undefined, F); bx(L, [E_LARG / 2 + 0.42, 1.97, E_MUR + 0.215], [0.1, 0.16, 0.05], "#E4E0D2", "lisse", [0.3, 0, 0], null, undefined, F);
  cy(L, [E_LARG / 2 + 0.62, 0.42, E_MUR + 0.5], [0.42, 0.84, 0.42], "#4A7A8A", "tole", undefined, null, undefined, "porte-parapluie"); for (let i = 0; i < 2; i++) tube(L, [E_LARG / 2 + 0.6 + i * 0.06, 0.5, E_MUR + 0.5], [E_LARG / 2 + 0.5 + i * 0.3, 1.5, E_MUR + 0.42], 0.07, i ? "#3A5A86" : "#E0A83A", "tissu");
  tube(L, [0, E_H, 1.4], [0, 4.1, 1.4], 0.04, "#2A2A2A"); sp(L, [0, 3.95, 1.4], [0.6, 0.42, 0.6], jour ? "#FFF2D0" : "#C8C0A8", jour ? "lum" : "lisse", undefined, null, 0.95);
  // derrière la caméra : le mur du salon, sa fenêtre, un vieux fauteuil, des cadres
  mur(L, [E_X, 6.9], [-E_X, 6.9], E_H, { c: jour ? "#E9D6A8" : "#B8A684", soubassement: { h: 1.25, c: "#5E8A78", k: "bois" } });
  fenetre(L, [-0.9, 2.75, 6.72], PI, 1.7, 1.9, { dehors: jour ? "#D8E8F8" : "#2C4288", lum: jour ? 1.2 : 0.9, rideau: "#B88A4A" });
  for (const [x, y, w, h] of [[1.0, 3.0, 0.7, 0.9], [1.8, 2.7, 0.5, 0.6]]) { bx(L, [x, y, 6.72], [w, h, 0.06], "#6A4A2E", "bois", undefined, null, undefined, F); bx(L, [x, y, 6.68], [w - 0.12, h - 0.12, 0.03], "#C8D4E0", "papier", undefined, null, undefined, F); }
  bx(L, [1.5, 0.42, 6.0], [1.2, 0.5, 1.0], "#7A5A8A", "tissu", undefined, null, undefined, "fauteuil"); bx(L, [1.5, 1.0, 6.42], [1.2, 1.1, 0.24], "#7A5A8A", "tissu", undefined, null, undefined, "fauteuil");
  // escalier au fond (vers nous, à gauche)
  for (let i = 0; i < 6; i++) bx(L, [-E_X + 0.62, 0.17 + i * 0.34, 3.0 + i * 0.44], [1.2, 0.34 + 0.0 * i, 0.46], "#9A6A3A", "bois", undefined, null, undefined, "marche");
  // dehors : le perron, la rue, les fenêtres d'en face
  bx(L, [0, -0.09, E_MUR - 1.5], [6, 0.18, 2.8], NEIGE, "neige", undefined, null, undefined, "perron");
  bx(L, [0, -0.35, E_MUR - 9], [40, 0.4, 14], NEIGE, "neige", undefined, null, undefined, "sol");
  const amb: Ambiance = jour ? "jour" : "nuit";
  for (let i = 0; i < 5; i++) maison(L, tr(null, [-13 + i * 6.4, -0.2, E_MUR - 11.5 - (i % 2)], [0, 0, 0]), { l: 5.8, h: 5.2 + (i % 3) * 0.6, p: 5, c: C_M[(i * 5 + 2) % 12], toit: C_TOIT[i % 3], volets: C_V[(i + 1) % 6], porte: C_P[i], pignon: i % 2 === 0, g: 40 + i }, amb);
  lampadaire(L, [2.1, -0.15, E_MUR - 4.6], PI, jour ? 0 : 1, 4.9);
  sapin(L, [-2.6, -0.15, E_MUR - 5.6], 3.6, { g: 3 });
  for (const s of [-1, 1]) bx(L, [s * 2.1, 0.08, E_MUR - 2.3], [1.6, 0.6, 1.7], NEIGE, "neige", [0, 0.3 * s, 0], null, undefined, F);
  return L;
}
/** Battant de la porte d'entrée (`a` = ouverture 0..1), avec poignée, œil de verre, loquet qui tourne. */
export function porteEntree(L: ListeO, a: number, loquet = 0): M4 {
  const M = porte(L, CHARN, 0, -a * 1.75, { l: E_LARG, h: E_HAUT - 0.12, c: "#2F7A62" });
  bx(L, [E_LARG - 0.3, 1.66, 0.16], [0.3, 0.06, 0.07], "#D8B44A", "metal", [0, 0, 0.75 * loquet], M, undefined, F);
  return M;
}

// ------------------------------------------------------------------ La chambre
export const C_X = 3.2, C_FOND = -2.6, C_H = 4.8;
/** Lit le long du mur du fond, tête à gauche. */
export const LIT: V3 = [-0.35, 0, -1.55];
export const LIT_H = 0.8;
/** Le fil passe par la fenêtre entrouverte, en haut. */
export const PASSE: V3 = [0.62, 3.72, C_FOND + 0.02];
const chambre = memo(() => {
  const L = liste();
  sol(L, 0, 1.4, 2 * C_X, 8.4, "#A07040", "parquet");
  mur(L, [-C_X, C_FOND], [C_X, C_FOND], C_H, { c: "#8FA3C8", ouv: [{ d: C_X - 1.05, l: 2.7, h: 2.3, y: 1.75 }], cadre: "#F0E8D6" });
  mur(L, [-C_X, 5.6], [-C_X, C_FOND], C_H, { c: "#869AC2" }); mur(L, [C_X, C_FOND], [C_X, 5.6], C_H, { c: "#869AC2" });
  bx(L, [0, C_H + 0.1, 1.4], [2 * C_X, 0.2, 8.4], "#C8CDE0", "platre", undefined, null, undefined, F);
  for (let i = 0; i < 22; i++) { const M = tr(null, [-C_X + 0.4 + 6 * alea(i * 3), 0.6 + 3.9 * alea(i * 7), C_FOND + 0.165], [0, 0, i]); if (M.elements[12] > -1.3 && M.elements[12] < 1.9 && M.elements[13] > 1.5) continue; bx(L, [0, 0, 0], [0.13, 0.13, 0.012], "#C8D4F0", "mat", undefined, M, undefined, F); }
  // croisée : le battant de droite est entrouvert, le fil y passe
  const cx = 0.3, cyF = 2.9;
  for (const x of [-1.3, 0.0]) bx(L, [cx + x + 0.02, cyF, C_FOND], [0.09, 2.2, 0.1], "#F0E8D6", "bois", undefined, null, undefined, F);
  bx(L, [cx - 0.65, cyF + 0.1, C_FOND], [1.3, 0.07, 0.08], "#F0E8D6", "bois", undefined, null, undefined, F);
  const V = tr(null, [cx + 1.32, cyF, C_FOND + 0.05], [0, 0.55, 0]);
  for (const [x, y, w, h] of [[-0.62, 1.05, 1.24, 0.08], [-0.62, -1.05, 1.24, 0.08], [-0.62, 0.1, 1.24, 0.06], [-1.22, 0, 0.08, 2.18], [-0.02, 0, 0.08, 2.18]]) bx(L, [x, y, 0], [w, h, 0.08], "#F0E8D6", "bois", undefined, V, undefined, F);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) bx(L, [cx + s * (1.62 - i * 0.13), 2.85, C_FOND + 0.3 + 0.05 * (i % 2)], [0.17, 2.75, 0.09], i % 2 ? "#D8B860" : "#E8C870", "tissu", undefined, null, undefined, F);
  tube(L, [cx - 1.9, 4.28, C_FOND + 0.3], [cx + 1.9, 4.28, C_FOND + 0.3], 0.07, "#8A6A3A", "metal");
  lit(L, repere([LIT[0], 0, LIT[2]], PI / 2), [1.75, 3.6], "#8A5E36", "#F2ECE0", "#3E8A78", LIT_H);
  bx(L, [LIT[0] - 1.38, LIT_H + 0.2, LIT[2]], [0.8, 0.3, 1.3], "#FFFFFF", "tissu", [0, 0, -0.12], null, undefined, "~oreiller");
  // chevet : réveil, dessins ; tapis, bureau, peluche, chaussettes orphelines
  commode(L, repere([-C_X + 0.55, 0, 0.35], PI / 2), [1.0, 0.95, 0.75], "#8A5E36", 2);
  bx(L, [-C_X + 0.6, 1.14, 0.3], [0.2, 0.28, 0.4], "#2A3040", "lisse", undefined, null, undefined, F); bx(L, [-C_X + 0.705, 1.14, 0.3], [0.01, 0.18, 0.3], "#7AF0C0", "lum", undefined, null, 1.2, F);
  tasse(L, [-C_X + 0.62, 0.99, 0.72], "#F2C23C");
  tapis(L, [0.4, 0, 1.3], [3.4, 2.2], "#C8A84A", "#F0E4C4");
  etagere(L, repere([C_X - 0.42, 0, 0.6], -PI / 2), [2.2, 2.9, 0.55], 7, "#8A5E36", 3);
  for (let i = 0; i < 3; i++) { bx(L, [-0.4 + i * 0.7, 0.06, 1.1 + 0.4 * (i % 2)], [0.5, 0.07, 0.2], ["#F2C23C", "#3AB0B8", "#E88FB0"][i], "laine", [0, i * 1.3, 0], null, undefined, F); }
  pq(L, [-C_X + 0.17, 3.0, 0.4], [1.2, 0.9], texEnfant(), { r: [0, PI / 2, 0], rug: 0.8 });
  radiateur(L, repere([2.35, 0, C_FOND + 0.36]), 1.3, 0.9); prise(L, [-C_X + 0.17, 0.5, 1.4], PI / 2, [-2.2, 0.02, 1.9]);
  // dehors : les toits blancs, puis la même montagne
  for (let i = 0; i < 7; i++) maison(L, tr(null, [-16 + i * 5.6, -7.5 - (i % 2) * 0.6, -15 - (i % 3) * 4], [0, 0.1 * (i - 3), 0]), { l: 5.2, h: 5.0, p: 5, c: C_M[(i * 7) % 12], toit: C_TOIT[i % 3], volets: C_V[i % 6], porte: C_P[i % 6], pignon: i % 2 === 0, g: 60 + i }, "nuit");
  montagne(L, "nuit");
  return L;
});

const LIEUX: Record<string, () => ListeO> = {
  jour: memo(() => rue("jour")), gris: memo(() => rue("gris")), or: memo(() => rue("or")), nuit: memo(() => rue("nuit")), fete: memo(() => rue("fete")), printemps: memo(() => rue("printemps")), automne: memo(() => rue("automne")),
  salon, "entree-jour": memo(() => entree(true)), "entree-nuit": memo(() => entree(false)), chambre,
};
export const fixe = (ou: string): ListeO => LIEUX[ou]();
export { borne, lisse };
