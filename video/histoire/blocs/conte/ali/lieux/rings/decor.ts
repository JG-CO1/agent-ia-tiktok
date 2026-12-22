/**
 * Lieu « rings » : quatre salles qu'on reconnaît d'un coup d'œil.
 *   rome      : coupole blanche nervurée en losanges, verrière tout autour, plein jour, public en clair ;  rome-podium : la même, sans ring, avec le podium
 *   miami     : hangar noir, un seul projecteur, fumée, chapeaux
 *   atlanta   : petit théâtre rouge et or, deux balcons, scène et rideau
 *   newyork   : arène ronde géante, deux anneaux de projecteurs, tableau suspendu, nuit bleue
 */
import { chaise, repere, sol, table, mur } from "../../../atelier/decors";
import { bx, cy, liste, sp, tube, pq, type ListeO } from "../../../atelier/dessin";
import { memoLieu } from "../../../atelier/Scene";
import { PI, type V3 } from "../../../fleurs/poses";
import { ring, type SpecRing } from "../../commun";
import { cercle, droites, gradinsRonds, poutre, rondes, type Place } from "./salle";
import { texAffiche, texBanderole, texRound } from "./toile";

export const O: V3 = [0, 0, 0];
export const RINGS: Record<string, SpecRing> = {
  rome: { tapis: "#B4C4CE", tapis2: "#3E7AB8", jupe: "#3A7FBE", cordes: ["#EFEBE0", "#EFEBE0", "#EFEBE0"], coins: ["#C8323A", "#E8E4DA", "#2E5AA8", "#E8E4DA"] },
  miami: { tapis: "#A8A294", tapis2: "#7A2A2A", jupe: "#16221E", cordes: ["#D8D2C2", "#B02A30", "#D8D2C2"], coins: ["#2A2A2E", "#B8B2A2", "#8E1E22", "#B8B2A2"] },
  atlanta: { tapis: "#B8A888", tapis2: "#8E1E22", jupe: "#7A1620", cordes: ["#D8A83A", "#A8202A", "#D8A83A"], coins: ["#D8A83A", "#A8202A", "#D8A83A", "#A8202A"] },
  newyork: { tapis: "#A9B4C8", tapis2: "#23358A", jupe: "#1C2A74", cordes: ["#C8262E", "#E8E6E0", "#2B4AA0"], coins: ["#C8262E", "#E8E6E0", "#2B4AA0", "#E8E6E0"], nb: 4 },
};

// ------------------------------------------------------------------ Places du public
export const PLACES: Record<string, Place[]> = {
  rome: rondes({ r0: 8.8, rangs: 8, h: 0.55, nuit: 0.18, g: 5 }),
  "rome-podium": rondes({ r0: 8.8, rangs: 8, h: 0.55, nuit: 0.18, g: 5 }),
  miami: [
    ...droites({ c: [0, 0, -7.8], ry: 0, rangs: 9, parRang: 16, h: 0.3, nuit: 0.55, g: 1 }), ...droites({ c: [0, 0, 9.0], ry: PI, rangs: 7, parRang: 16, h: 0.3, nuit: 0.55, g: 900, allee: 3.3 }),
    ...droites({ c: [-7.6, 0, 0], ry: PI / 2, rangs: 9, parRang: 14, h: 0.3, nuit: 0.55, g: 1900 }), ...droites({ c: [7.6, 0, 0], ry: -PI / 2, rangs: 9, parRang: 14, h: 0.3, nuit: 0.55, g: 2900 }),
  ],
  atlanta: [
    ...droites({ c: [0, 0, 7.6], ry: PI, rangs: 5, parRang: 18, h: 0.12, nuit: 0.25, g: 1, allee: 0 }), ...droites({ c: [-6.4, 0, 0.6], ry: PI / 2, rangs: 3, parRang: 12, h: 0.12, nuit: 0.2, g: 500 }), ...droites({ c: [6.4, 0, 0.6], ry: -PI / 2, rangs: 3, parRang: 12, h: 0.12, nuit: 0.2, g: 800 }),
    ...[4.3, 7.7].flatMap((y, e) => [...droites({ c: [-9.0, y, 0.4], ry: PI / 2, rangs: 3, parRang: 14, h: 0.45, nuit: 0.35, g: 1100 + e * 300 }), ...droites({ c: [9.0, y, 0.4], ry: -PI / 2, rangs: 3, parRang: 14, h: 0.45, nuit: 0.35, g: 1900 + e * 300 }), ...droites({ c: [0, y, 10.6], ry: PI, rangs: 3, parRang: 18, h: 0.45, nuit: 0.35, g: 2700 + e * 300 })]),
  ],
  newyork: [...rondes({ r0: 7.7, rangs: 5, h: 0.02, nuit: 0.2, g: 3 }), ...rondes({ r0: 14.0, rangs: 9, h: 0.72, y0: 1.7, nuit: 0.35, g: 4000, pas: 1.02 }), ...rondes({ r0: 24.6, rangs: 7, h: 0.85, y0: 9.6, nuit: 0.4, g: 9000, pas: 1.08 })],
};

// ------------------------------------------------------------------ Rome
function rome(podium: boolean): ListeO {
  const L = liste();
  sol(L, 0, 0, 60, 60, "#CDBE9E", "carrelage");
  gradinsRonds(L, { r0: 8.8, rangs: 8, h: 0.55, c: "#D9D2C2", c2: "#CFC8B8", n: 32 });
  const N = 32, R = 17.3, Y0 = 10.4, J = 6, B = 7.0;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * 2 * PI, m = a + PI / N, l = 2 * R * Math.sin(PI / N);
    bx(L, cercle(R, a, 5.2), [0.5, 10.4, 0.7], "#F4F1E8", "sans", [0, a, 0], null, undefined, false);
    bx(L, cercle(R + 0.5, m, 2.6), [l + 0.5, 5.4, 0.3], "#D8CFBA", "sans", [0, m, 0], null, undefined, false);
    bx(L, cercle(R + 0.45, m, 7.8), [l + 0.3, 5.2, 0.05], i % 2 ? "#BFE0F6" : "#CFE9F8", "lum", [0, m, 0], null, 1.02, false);
    for (const y of [6.4, 7.9, 9.3]) bx(L, cercle(R + 0.36, m, y), [l + 0.2, 0.09, 0.09], "#FFFFFF", "sans", [0, m, 0], null, undefined, false);
    bx(L, cercle(R + 0.36, m, 7.8), [0.09, 5.2, 0.09], "#FFFFFF", "sans", [0, m, 0], null, undefined, false);
    bx(L, cercle(R - 0.05, m, Y0 + 0.12), [l + 0.35, 0.6, 1.0], "#FBF9F2", "sans", [0, m, 0], null, undefined, false);
    if (i % 4 === 1) { const c = ["#E8A83A", "#4E9AC8", "#D8604A", "#5AA88A"][(i >> 2) % 4]; bx(L, cercle(R - 0.62, m, 8.3), [1.5, 3.5, 0.05], c, "tissu", [0, m, 0], null, undefined, false); bx(L, cercle(R - 0.62, m, 10.05), [1.7, 0.1, 0.1], "#8A6A3A", "sans", [0, m, 0], null, undefined, false); }
  }
  const TH = Math.acos(3.4 / R), nd = (i: number, j: number, dr = 0): V3 => { const t = (j / J) * TH; return cercle((R + dr) * Math.cos(t), ((i + j / 2) / N) * 2 * PI, Y0 + 0.3 + (B + dr) * Math.sin(t)); };
  for (let j = 0; j < J; j++) for (let i = 0; i < N; i++) {
    poutre(L, nd(i, j), nd(i, j + 1), 0.3, 0.5, "#FFFDF6"); poutre(L, nd(i, j), nd(i - 1, j + 1), 0.3, 0.5, "#FFFDF6");
    const t0 = (j / J) * TH, t1 = ((j + 1) / J) * TH, a = ((i + 0.5) / N) * 2 * PI, l = 2 * R * Math.cos(t0) * Math.sin(PI / N) + 0.15;
    poutre(L, cercle((R + 0.5) * Math.cos(t0), a, Y0 + 0.3 + (B + 0.5) * Math.sin(t0)), cercle((R + 0.5) * Math.cos(t1), a, Y0 + 0.3 + (B + 0.5) * Math.sin(t1)), l, 0.1, j % 2 ? "#D9E4EA" : "#E3EBEE");
  }
  cy(L, [0, Y0 + 0.3 + B * Math.sin(TH) + 0.3, 0], [7.4, 0.1, 7.4], "#EAF5FF", "lum", undefined, null, 1.15, false);
  for (let i = 0; i < 16; i++) { const a = (i / 16) * 2 * PI; poutre(L, cercle(3.4, a, Y0 + 0.2 + B * Math.sin(TH)), cercle(3.4, a + PI / 8, Y0 + 0.2 + B * Math.sin(TH)), 0.4, 0.55, "#FFFFFF"); }
  if (!podium) {
    ring(L, O, RINGS.rome);
    // tables des juges, sur trois côtés
    for (const [x, z, ry] of [[0, -6.4, 0], [-6.4, 0.4, PI / 2], [6.4, 0.4, -PI / 2]] as Array<[number, number, number]>) { table(L, repere([x, 0, z], ry), [2.6, 1.1, 0.8], "#F2EEE4", "tissu", "table des juges"); bx(L, [x, 1.12, z], [0.5, 0.02, 0.36], "#FFFFFF", "papier", [0, ry + 0.2, 0], null, undefined, false); }
  } else {
    cy(L, [0, 0.1, 0], [9.6, 0.2, 9.6], "#E8E2D2", "mat", undefined, null, undefined, "estrade"); cy(L, [0, 0.21, 0], [8.6, 0.02, 8.6], "#3A7FBE", "tissu", undefined, null, undefined, false);
    for (const [x, h, n] of [[0, 1.35, "1"], [-2.0, 0.95, "2"], [2.0, 0.65, "3"]] as Array<[number, number, string]>) {
      bx(L, [x, 0.2 + h / 2, 0], [1.96, h, 1.5], "#F6F2E6", "mat", undefined, null, undefined, "podium"); bx(L, [x, 0.2 + h - 0.05, 0.0], [2.0, 0.1, 1.54], "#D8B04A", "metal", undefined, null, undefined, false);
      pq(L, [x, 0.2 + h / 2 - 0.04, 0.762], [0.62, 0.68], texRound(n, "#F6F2E6", "#2E5AA8", ""), { rug: 0.7 });
    }
    for (let i = 0; i < 26; i++) { const a = -1.15 + (i / 25) * 2.3, p = cercle(4.55, a, 0.34); sp(L, p, [0.42, 0.36, 0.42], i % 2 ? "#4E8E3E" : "#5EA04A", "herbe"); sp(L, [p[0], p[1] + 0.2, p[2] + 0.04], [0.2, 0.18, 0.2], ["#F2C040", "#E8604A", "#FFFFFF"][i % 3], "mat"); }
  }
  return L;
}

// ------------------------------------------------------------------ Miami
export const CLOCHE: V3 = [4.24, 1.15, -0.9];
export const AFFICHE: V3 = [8.6, 3.0, -8.6];
function miami(): ListeO {
  const L = liste();
  sol(L, 0, 0, 60, 60, "#262830", "beton");
  ring(L, O, RINGS.miami);
  for (const [a, b] of [[[-20, -19], [20, -19]], [[20, 19], [-20, 19]], [[-20, 19], [-20, -19]], [[20, -19], [20, 19]]] as Array<[[number, number], [number, number]]>) poutre(L, [a[0], 5.5, a[1]], [b[0], 5.5, b[1]], 0.3, 11, "#1B2430");
  // charpente en treillis, basse et noire
  for (let i = -3; i <= 3; i++) {
    const z = i * 5.4;
    for (const y of [10.4, 11.8]) poutre(L, [-20, y, z], [20, y, z], 0.22, 0.22, "#2A323E");
    for (let x = -20; x < 20; x += 2.5) poutre(L, [x, (x / 2.5) % 2 ? 11.8 : 10.4, z], [x + 2.5, (x / 2.5) % 2 ? 10.4 : 11.8, z], 0.12, 0.12, "#2A323E");
  }
  bx(L, [0, 12.2, 0], [40, 0.1, 40], "#10151E", "sans", undefined, null, undefined, false);
  // le projecteur unique
  tube(L, [0, 11.8, 0], [0, 10.2, 0], 0.16, "#2A2C34", "metal"); cy(L, [0, 9.75, 0], [2.3, 0.95, 2.3], "#23262E", "sans", undefined, null, undefined, false); cy(L, [0, 9.25, 0], [2.6, 0.1, 2.6], "#3A3E48", "sans", undefined, null, undefined, false); cy(L, [0, 9.2, 0], [2.2, 0.06, 2.2], "#FFF0CC", "lum", undefined, null, 3.2, false);
  // table de presse : machines à écrire, téléphones, lampes de bureau
  for (const s of [-1, 1]) table(L, repere([s * 2.5, 0, -6.0]), [4.4, 1.1, 0.9], "#3E3024", "bois", "table de presse");
  for (let i = 0; i < 6; i++) {
    const x = -4.1 + i * 1.64;
    bx(L, [x, 1.2, -6.0], [0.6, 0.2, 0.46], ["#2E4038", "#3A3A44", "#5A3A32"][i % 3], "tole", undefined, null, undefined, false); cy(L, [x, 1.36, -6.14], [0.12, 0.74, 0.12], "#1E1E24", "mat", [0, 0, PI / 2], null, undefined, false); bx(L, [x, 1.56, -6.18], [0.42, 0.4, 0.02], "#F2ECDC", "papier", [-0.15, 0, 0], null, undefined, false);
    if (i % 2) { bx(L, [x + 0.7, 1.18, -5.9], [0.3, 0.14, 0.26], "#141418", "lisse", undefined, null, undefined, false); bx(L, [x + 0.7, 1.3, -5.9], [0.42, 0.09, 0.12], "#141418", "lisse", [0, 0.3, 0], null, undefined, false); }
  }
  // pilier et affiche éclairée, dans l'allée
  bx(L, [AFFICHE[0] + 0.62, 5.5, AFFICHE[2] - 0.62], [1.5, 11, 1.5], "#3A2E2A", "brique", [0, -PI / 4, 0], null, undefined, "pilier");
  pq(L, [AFFICHE[0] + 0.07, AFFICHE[1], AFFICHE[2] - 0.07], [2.0, 2.72], texAffiche(), { r: [0, -PI / 4, 0], rug: 0.75 });
  for (const s of [-1, 1]) for (const y of [-1.42, 1.42]) bx(L, [AFFICHE[0] + 0.05 + s * 0.71, AFFICHE[1] + y, AFFICHE[2] - 0.05 + s * 0.71], [0.24, 0.1, 0.02], "#D8CFA8", "papier", [0, -PI / 4, s * y > 0 ? 0.6 : -0.6], null, undefined, false);
  poutre(L, [AFFICHE[0] - 0.1, 5.0, AFFICHE[2] + 0.1], [AFFICHE[0] - 0.7, 5.15, AFFICHE[2] + 0.7], 0.07, 0.07, "#B8863A", "metal"); cy(L, [AFFICHE[0] - 0.72, 5.0, AFFICHE[2] + 0.72], [0.62, 0.3, 0.62], "#2E5A48", "tole", undefined, null, undefined, false); sp(L, [AFFICHE[0] - 0.72, 4.84, AFFICHE[2] + 0.72], [0.24, 0.2, 0.24], "#FFE2A0", "lum", undefined, null, 2.4);
  // chaises du premier rang, côté caméra ; porte du fond, palmiers en pot de l'entrée
  for (const x of [-2.85, -0.95, 0.95, 2.85]) chaise(L, repere([x, 0, 7.3], PI), 0.46, "#4A3626");
  bx(L, [-12, 1.9, -18.7], [2.6, 3.8, 0.1], "#3A2E22", "sans", undefined, null, undefined, false); bx(L, [-12, 4.2, -18.7], [1.6, 0.5, 0.1], "#7FE0A0", "lum", undefined, null, 0.8, false);
  return L;
}

// ------------------------------------------------------------------ Atlanta
export const SCENE = { y: 1.15, z: -6.6, rideau: -8.4 };
function atlanta(): ListeO {
  const L = liste();
  sol(L, 0, 2, 26, 32, "#6A4630", "parquet");
  ring(L, O, RINGS.atlanta);
  const OR = "#C8983A", MURC = "#8A3A34";
  mur(L, [-12, 14.5], [-12, -7.4], 11.4, { c: MURC, k: "sans", soubassement: { h: 1.6, c: "#4A2A1E", k: "sans" }, corniche: OR }); mur(L, [12, -7.4], [12, 14.5], 11.4, { c: MURC, k: "sans", soubassement: { h: 1.6, c: "#4A2A1E", k: "sans" }, corniche: OR }); mur(L, [12, 14.5], [-12, 14.5], 11.4, { c: MURC, k: "sans", corniche: OR });
  bx(L, [0, 11.5, 3], [25, 0.2, 24], "#D8BC8A", "sans", undefined, null, undefined, false);
  for (let i = -2; i <= 2; i++) { bx(L, [i * 5, 11.3, 3], [0.4, 0.25, 24], OR, "sans", undefined, null, undefined, false); bx(L, [0, 11.3, 3 + i * 5], [25, 0.25, 0.4], OR, "sans", undefined, null, undefined, false); }
  // deux étages de balcons : planchers, balustrades dorées, guirlandes d'ampoules, colonnes
  for (const y of [4.3, 7.7]) {
    for (const s of [-1, 1]) {
      bx(L, [s * 10.2, y - 0.2, 0.4], [3.4, 0.36, 15], "#5A2E22", "sans", undefined, null, undefined, false); bx(L, [s * 8.5, y + 0.02, 0.4], [0.16, 0.5, 15], "#F0DDB0", "sans", undefined, null, undefined, false);
      for (const q of [-0.26, 0.3]) bx(L, [s * 8.46, y + q, 0.4], [0.26, 0.09, 15], OR, "metal", undefined, null, undefined, false);
      for (let i = 0; i < 16; i++) { sp(L, [s * 8.36, y - 0.36, -6.7 + i * 0.94], [0.13, 0.13, 0.13], "#FFD890", "lum", undefined, null, 1.7); if (i % 2) bx(L, [s * 8.4, y + 0.03, -6.7 + i * 0.94], [0.05, 0.3, 0.3], OR, "metal", [0.78, 0, 0], null, undefined, false); }
      for (const z of [-5.4, 0.4, 6.2]) cy(L, [s * 8.7, y - 2.0, z], [0.34, 3.2, 0.34], "#F0DDB0", "sans", undefined, null, undefined, false);
    }
    bx(L, [0, y - 0.2, 12.2], [24, 0.36, 4.2], "#5A2E22", "sans", undefined, null, undefined, false); bx(L, [0, y + 0.02, 10.1], [17, 0.5, 0.16], "#F0DDB0", "sans", undefined, null, undefined, false); bx(L, [0, y + 0.3, 10.06], [17, 0.09, 0.26], OR, "metal", undefined, null, undefined, false);
    for (let i = 0; i < 18; i++) sp(L, [-8 + i * 0.94, y - 0.36, 9.98], [0.13, 0.13, 0.13], "#FFD890", "lum", undefined, null, 1.7);
  }
  // la scène : plancher, cadre doré, lambrequin ; les pans du rideau sont mobiles
  bx(L, [0, SCENE.y / 2, -10.6], [15.6, SCENE.y, 8.0], "#7A5236", "parquet", undefined, null, undefined, "scene"); bx(L, [0, SCENE.y / 2, SCENE.z + 0.02], [15.6, SCENE.y, 0.1], "#4A2018", "bois", undefined, null, undefined, false); bx(L, [0, SCENE.y - 0.04, SCENE.z + 0.06], [15.6, 0.12, 0.16], OR, "metal", undefined, null, undefined, false);
  for (let i = 0; i < 9; i++) { cy(L, [-4.8 + i * 1.2, SCENE.y + 0.1, SCENE.z - 0.3], [0.34, 0.22, 0.34], "#2A2622", "sans", [0.5, 0, 0], null, undefined, false); sp(L, [-4.8 + i * 1.2, SCENE.y + 0.16, SCENE.z - 0.42], [0.2, 0.16, 0.12], "#FFE2A0", "lum", undefined, null, 2); }
  for (const s of [-1, 1]) { bx(L, [s * 9.7, 5.7, -7.6], [6.6, 11.4, 0.7], MURC, "sans", undefined, null, undefined, "mur"); bx(L, [s * 6.3, 5.0, -7.5], [0.6, 7.8, 0.9], OR, "metal", undefined, null, undefined, "cadre de scene"); }
  bx(L, [0, 9.0, -7.5], [13.2, 0.7, 0.9], OR, "metal", undefined, null, undefined, false); bx(L, [0, 10.4, -7.6], [13, 2.2, 0.7], MURC, "sans", undefined, null, undefined, false);
  for (let i = 0; i < 11; i++) bx(L, [-5.5 + i * 1.1, 8.2 - 0.18 * Math.abs(Math.sin(i * 1.57)), -7.95], [1.12, 1.0, 0.2], i % 2 ? "#A81E28" : "#8E1620", "tissu", undefined, null, undefined, false);
  pq(L, [0, 10.35, -7.22], [8.4, 1.5], texBanderole("26 OCTOBRE 1970", "#F6EBD2", "#8E1E22", 0.18, "ATLANTA"), { rug: 0.85 });
  bx(L, [0, 5, -14.4], [15.6, 11, 0.3], "#2A1E22", "sans", undefined, null, undefined, false);
  // deux lustres
  for (const z of [-3.2, 6.6]) { tube(L, [0, 11.4, z], [0, 9.9, z], 0.07, OR, "metal"); cy(L, [0, 9.8, z], [2.2, 0.12, 2.2], OR, "metal", undefined, null, undefined, false); cy(L, [0, 10.15, z], [1.1, 0.1, 1.1], OR, "metal", undefined, null, undefined, false); for (let i = 0; i < 10; i++) sp(L, [Math.sin(i * 0.628) * 1.05, 10.0, z + Math.cos(i * 0.628) * 1.05], [0.17, 0.24, 0.17], "#FFE0A0", "lum", undefined, null, 2.1); }
  return L;
}

// ------------------------------------------------------------------ New York
export const TABLEAU = { y: 9.6, l: 4.4, h: 2.3 };
export const ANNEAUX: Array<[number, number, number]> = [[5.2, 12.4, 24], [9.6, 14.6, 40]];
function newyork(): ListeO {
  const L = liste();
  sol(L, 0, 0, 90, 90, "#2A2C44", "beton");
  ring(L, O, RINGS.newyork);
  gradinsRonds(L, { r0: 14.0, rangs: 9, h: 0.72, y0: 1.7, c: "#2E3052", c2: "#292B4A", n: 40, k: "sans" });
  gradinsRonds(L, { r0: 24.6, rangs: 1, h: 0.85, y0: 9.6, c: "#1C1D38", n: 40, k: "sans", nom: false });
  const N = 40;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * 2 * PI, m = a + PI / N, l = 2 * 13.6 * Math.tan(PI / N) + 0.05, l2 = 2 * 24.2 * Math.tan(PI / N) + 0.05;
    bx(L, cercle(13.5, a, 0.85), [l, 1.7, 0.2], i % 2 ? "#C8393A" : "#E8E2D6", "sans", [0, a, 0], null, undefined, "muret");
    bx(L, cercle(24.1, a, 9.3), [l2, 0.7, 0.25], "#D8604A", "sans", [0, a, 0], null, undefined, false); bx(L, cercle(24.0, a, 8.86), [l2, 0.12, 0.12], "#FFC878", "lum", [0, a, 0], null, 1.3, false);
    bx(L, cercle(32.2, a, 14), [2 * 32.2 * Math.tan(PI / N) + 0.1, 12, 0.3], "#15162E", "sans", [0, a, 0], null, undefined, false);
    // plafond de câbles, en creux
    poutre(L, cercle(32, a, 20), cercle(4, a, 16.4), 0.24, 0.3, "#3A3C66"); poutre(L, cercle(32, m, 20.4), cercle(4, m, 16.8), 4.9, 0.1, i % 2 ? "#1A1B38" : "#202244");
  }
  for (const [r, y, n] of ANNEAUX) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 2 * PI, b = ((i + 1) / n) * 2 * PI;
      poutre(L, cercle(r, a, y), cercle(r, b, y), 0.5, 0.16, "#4A4C6A"); poutre(L, cercle(r + 0.5, a, y + 0.5), cercle(r + 0.5, b, y + 0.5), 0.1, 0.1, "#6A6C8A");
      const p = cercle(r, a, y - 0.3); cy(L, p, [0.52, 0.44, 0.52], "#20222E", "sans", undefined, null, undefined, false); cy(L, [p[0], p[1] - 0.24, p[2]], [0.44, 0.04, 0.44], i % 2 ? "#FFF4DC" : "#E4EEFF", "lum", undefined, null, 2.6, false);
      if (i % 4 === 0) tube(L, [p[0], y, p[2]], cercle(r, a, 17), 0.05, "#5A5C7A");
    }
  }
  // cadre du tableau suspendu (les faces changent : voir `effets`)
  const { y, l, h } = TABLEAU;
  bx(L, [0, y, 0], [l, h, l], "#14162A", "sans", undefined, null, undefined, false); for (const q of [-1, 1]) bx(L, [0, y + q * (h / 2 + 0.08), 0], [l + 0.3, 0.18, l + 0.3], "#C8A04A", "sans", undefined, null, undefined, false);
  for (const a of [-1, 1]) for (const b of [-1, 1]) { tube(L, [a * l * 0.42, y + h / 2, b * l * 0.42], [a * 2.6, 16.6, b * 2.6], 0.07, "#6A6C8A"); bx(L, [a * (l / 2 + 0.04), y, b * (l / 2 + 0.04)], [0.2, h, 0.2], "#C8A04A", "sans", undefined, null, undefined, false); }
  // table des juges et de la presse
  table(L, repere([0, 0, 5.7]), [5.4, 1.1, 0.9], "#23264A", "tissu", "table des juges");
  for (const x of [-1.8, 0, 1.8]) chaise(L, repere([x, 0, 6.75], PI), 0.46, "#4A4C5A", "metal");
  table(L, repere([0, 0, -5.9]), [6.4, 1.1, 0.8], "#23264A", "tissu", "table de presse");
  for (let i = 0; i < 5; i++) { bx(L, [-2.5 + i * 1.25, 1.22, -5.9], [0.5, 0.22, 0.42], "#5A5E6A", "tole", undefined, null, undefined, false); bx(L, [-2.5 + i * 1.25, 1.5, -6.05], [0.36, 0.34, 0.02], "#F2ECDC", "papier", [-0.15, 0, 0], null, undefined, false); }
  return L;
}
export const decor = memoLieu((ou) => (ou === "rome" ? rome(false) : ou === "rome-podium" ? rome(true) : ou === "miami" ? miami() : ou === "atlanta" ? atlanta() : newyork()));
