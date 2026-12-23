/** Lieu « monde » — décors 2 : la scène de Stockholm, la galerie des médailles, le labo de 1914, le train, le coffre de Bordeaux, la salle du chirurgien. PUR. */
import { ASSISE, chaise, etagere, fenetre, mur, porte, repere, sol, table } from "../../../atelier/decors";
import { medailleOr } from "../../commun";
import { B, C, colonne, lustre, panneau, papiers } from "./decor-a";
import { PI, alea, bx, encrier, etiquette, liste, livres, nuance, pq, sp, tabouretBois, tr, tube, type Fam, type ListeO, type M4, type V3 } from "./outils";
import { texAnnee, texCampagne, texEtiq, texPlaque, texTableau } from "./toile";
import { texNom } from "../../toile";

const OR = "#C8A050", BOISF = "#5A3822", BOIS = "#7A4C2C";

// ------------------------------------------------------------------ Stockholm : une scène, une seule chaise occupée… l'autre reste vide
export const STO = { y: 0.5, pupitre: [1.35, 0.5, 0.75] as V3, chaise: [-1.35, 0.5, -0.1] as V3, marie: [1.35, 0.5, -0.45] as V3, table: [16, 0, 0] as V3 };
function stockholm(): ListeO {
  const L = liste(), y = STO.y, bleu = "#24386E";
  sol(L, 0, 4, 26, 24, "#5A3A26", "parquet"); B(L, [0, y / 2, -1.6], [15, y, 7.4], "#7A5232", "parquet", undefined, "scene"); B(L, [0, y - 0.05, 2.12], [15.1, 0.12, 0.08], OR, "metal"); for (let i = 0; i < 10; i++) B(L, [-6.75 + i * 1.5, y / 2 - 0.03, 2.12], [1.3, 0.3, 0.05], "#8A5E3A", "bois");
  B(L, [0, y + 0.012, -0.6], [8, 0.02, 4.2], "#7A2430", "laine"); for (const s of [-1, 1]) B(L, [0, y + 0.02, -0.6 + s * 1.95], [8, 0.02, 0.1], OR, "laine");
  // grands rideaux bleus à plis, bordure dorée, arche
  for (let i = 0; i < 34; i++) { const x = -8.25 + i * 0.5; B(L, [x, 4.4, -5.0 + 0.09 * (i % 2)], [0.52, 8.4, 0.24], i % 2 ? bleu : nuance(bleu, 1.22), "tissu"); } B(L, [0, 4.4, -5.3], [18, 9, 0.2], nuance(bleu, 0.7), "sans", undefined, "fond"); for (let i = 0; i < 9; i++) { const x = -7.2 + i * 1.8; sp(L, [x, 7.5, -4.6], [2.0, 1.1, 0.5], i % 2 ? "#3A5290" : "#2E4480", "tissu"); sp(L, [x, 7.0, -4.45], [1.9, 0.16, 0.5], OR, "metal"); }
  for (const s of [-1, 1]) { colonne(L, [s * 6.9, y, -3.4], 7.4, 0.8, "#EADFC4"); for (let i = 0; i < 6; i++) B(L, [s * (4.9 + 0.2 * i), 3.9, -4.5 + 0.06 * (i % 2)], [0.22, 6.4, 0.2], i % 2 ? "#C8963A" : "#D8A84A", "tissu"); }
  // bouquets blancs et jaunes, torchères
  for (const [x, z, g] of [[-4.3, -2.7, 1], [4.3, -2.7, 7], [-5.4, 1.1, 13], [5.4, 1.1, 19]] as const) { C(L, [x, y + 0.42, z], [0.6, 0.84, 0.6], "#B0843A", "metal", undefined, null, undefined, "vase"); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.62 * Math.sqrt((i + 1) / 26); sp(L, [x + Math.cos(a) * r, y + 1.0 + 0.5 * (1 - r) + 0.12 * alea(i + g), z + Math.sin(a) * r], [0.24, 0.22, 0.24], ["#F4EEDC", "#F0C850", "#F6F2E4", "#5E8450"][i % 4], i % 4 === 3 ? "herbe" : "mat"); } }
  for (const s of [-1, 1]) { C(L, [s * 2.95, y + 1.4, -3.4], [0.12, 2.8, 0.12], OR, "metal", undefined, null, undefined, "torchere"); C(L, [s * 2.95, y + 0.05, -3.4], [0.7, 0.1, 0.7], OR, "metal"); for (let i = 0; i < 5; i++) { const a = (i * 2 * PI) / 5; tube(L, [s * 2.95, y + 2.6, -3.4], [s * 2.95 + Math.cos(a) * 0.42, y + 2.85, -3.4 + Math.sin(a) * 0.42], 0.05, OR, "metal"); sp(L, [s * 2.95 + Math.cos(a) * 0.42, y + 3.08, -3.4 + Math.sin(a) * 0.42], [0.22, 0.32, 0.22], "#FFE2A8", "lum", undefined, null, 1.15); } }
  // le pupitre
  const P = STO.pupitre; B(L, [P[0], P[1] + 0.6, P[2]], [1.0, 1.2, 0.5], BOISF, "bois", undefined, "pupitre"); for (const s of [-1, 1]) B(L, [P[0] + s * 0.4, P[1] + 0.6, P[2] + 0.27], [0.08, 1.05, 0.05], OR, "metal"); B(L, [P[0], P[1] + 0.62, P[2] + 0.27], [0.56, 0.7, 0.04], nuance(BOISF, 1.3), "bois"); B(L, [P[0], P[1] + 1.26, P[2] - 0.02], [1.14, 0.08, 0.7], BOIS, "bois", [0.22, 0, 0], "pupitre"); B(L, [P[0], P[1] + 1.32, P[2] - 0.04], [0.8, 0.03, 0.5], "#F4ECD6", "papier", [0.22, 0, 0]);
  // la chaise vide
  chaise(L, repere(STO.chaise, 0.18), ASSISE(), "#8A6030", "bois", "#8E3040");
  // la salle : murs, rangs de fauteuils, baignés d'ombre chaude
  mur(L, [-12, 15], [-12, -6], 9, { c: "#6E4A3A", soubassement: { h: 2.2, c: BOISF, k: "bois" } }); mur(L, [12, -6], [12, 15], 9, { c: "#6E4A3A", soubassement: { h: 2.2, c: BOISF, k: "bois" } }); for (const s of [-1, 1]) for (const z of [-2, 3, 8]) { panneau(L, [s * 11.8, 4.8, z], -s * PI / 2, 3.2, 4.2, "#7E5644"); sp(L, [s * 11.4, 4.8, z], [0.34, 0.44, 0.34], "#FFD898", "lum", undefined, null, 1.05); }
  // le public, vu de dos : épaules, têtes, chapeaux de cérémonie
  for (let r = 0; r < 3; r++) for (let i = 0; i < 13; i++) { const x = -9.3 + i * 1.55 + (r % 2 ? 0.75 : 0), z = 5.6 + r * 1.9, g = i * 7 + r * 31, dame = g % 3 === 0, hs = ["#2A2832", "#3A2E34", "#26303E", "#44384A", "#5A3A44"][g % 5], ps = ["#5E4630", "#2E2620", "#8E8478", "#B8B2A8", "#8A5A34"][(g * 3) % 5]; B(L, [x, 1.25, z], [1.24, 1.0, 0.5], hs, "tissu"); B(L, [x, 0.45, z + 0.1], [1.3, 0.9, 1.0], "#6E2A34", "tissu", undefined, "fauteuil"); B(L, [x, 1.0, z + 0.45], [1.36, 1.2, 0.14], "#7E3440", "tissu"); B(L, [x, 2.13 + 0.05 * alea(g), z], [0.76, 0.74, 0.76], "#E8C2A0", "peau"); B(L, [x, 2.32 + 0.05 * alea(g), z + 0.04], [0.84, 0.5, 0.84], ps, "mat"); if (dame) { sp(L, [x, 2.72, z + 0.2], [0.44, 0.4, 0.42], ps, "mat"); } }
  // la table des deux médailles, plus loin dans la même salle : velours, supports, étiquettes, tubes (dessinés dans `mobile`)
  const T = STO.table; for (let i = 0; i < 24; i++) B(L, [T[0] - 5.75 + i * 0.5, 3, T[2] - 3.4 + 0.09 * (i % 2)], [0.52, 7, 0.24], i % 2 ? "#3A2440" : "#452C4C", "tissu"); B(L, [T[0], 0.55, T[2]], [5.4, 1.1, 2.6], "#5A1E34", "tissu", undefined, "table"); B(L, [T[0], 1.11, T[2]], [5.5, 0.03, 2.7], "#6E2640", "tissu"); B(L, [T[0], 1.0, T[2] + 1.34], [5.5, 0.08, 0.05], OR, "metal"); B(L, [T[0], -0.15, T[2]], [13, 0.3, 9], "#4A3024", "parquet", undefined, "sol");
  for (const s of [-1, 1]) { const x = T[0] + s * 1.0; B(L, [x, 1.2, T[2] - 0.35], [1.3, 0.16, 0.66], "#26202E", "bois"); B(L, [x, 1.24, T[2] - 0.02], [1.2, 0.05, 0.05], OR, "metal"); pq(L, [x, 1.27, T[2] + 0.62], [0.92, 0.354], s < 0 ? texEtiq("PHYSIQUE", "1903") : texEtiq("CHIMIE", "1911"), { r: [-0.45, 0, 0], rug: 0.95 }); B(L, [x, 1.255, T[2] + 0.605], [0.95, 0.38, 0.02], "#D8C8A0", "papier", [-0.45, 0, 0]); B(L, [x - s * 0.02 + 0.66 * s, 1.17, T[2] - 0.1], [0.32, 0.12, 0.32], BOISF, "bois"); }
  return L;
}

// ------------------------------------------------------------------ La galerie : un socle, une médaille ; et un seul socle qui en porte deux
export const GAL = { pas: 2.5, h: 1.15, deux: [1.15, 0, 0] as V3 };
function socle(L: ListeO, x: number, z: number, d: number): void { B(L, [x, 0.1, z], [d + 0.24, 0.2, d + 0.24], "#4A4668", "pierre", undefined, "socle"); B(L, [x, GAL.h / 2, z], [d, GAL.h, d], "#5E5A80", "pierre", undefined, "socle"); B(L, [x, GAL.h, z], [d + 0.16, 0.1, d + 0.16], "#7A76A0", "pierre"); }
function galerie(): ListeO {
  const L = liste(); sol(L, 0, -14, 70, 60, "#2E2C46", "carrelage");
  for (let i = -9; i <= 9; i++) for (let k = 0; k < 13; k++) { const x = GAL.deux[0] + i * GAL.pas + (k % 2 ? GAL.pas / 2 : 0), z = -k * GAL.pas; if (k === 0 && Math.abs(i) < 1) continue; if (k === 0 && i === -1) continue; socle(L, x, z, 0.62); medailleOr(L, tr(null, [x, GAL.h + 0.36, z], [-0.12, 0.1 * (alea(i * 7 + k) - 0.5), 0]), 0.72); B(L, [x, GAL.h + 0.08, z - 0.05], [0.34, 0.1, 0.16], BOISF, "bois"); }
  const [x, , z] = GAL.deux; B(L, [x, 0.12, z], [2.0, 0.24, 1.2], "#C8A050", "metal", undefined, "socle"); B(L, [x, GAL.h / 2, z], [1.7, GAL.h, 0.8], "#7A6EA0", "pierre", undefined, "socle"); B(L, [x, GAL.h, z], [1.86, 0.1, 0.96], "#E0B858", "metal");
  for (let i = -5; i <= 5; i++) colonne(L, [i * 6, 0, -36], 14, 1.6, "#6A6690"); B(L, [0, 7, -38], [80, 16, 0.4], "#2A2A4E", "sans", undefined, "fond");
  return L;
}

// ------------------------------------------------------------------ Le laboratoire de 1914
export const LAB = { y: 1.3, paill: [1.5, 0, 0.6] as V3, l: 5.0, p: 1.5, marie: [1.35, 0, -0.75] as V3, porte: [-6.5, 0, 3.6] as V3, cahier: [1.35, 1.32, 0.5] as V3, lampe: [2.75, 1.3, 0.35] as V3 };
/** Fiole de verre au liquide coloré (jamais vert). */
export function fiole(L: ListeO, p: V3, e = 1, c = "#C8803A", g = 0): void { if (g % 2) { C(L, [p[0], p[1] + 0.16 * e, p[2]], [0.3 * e, 0.32 * e, 0.3 * e], "#D8E8EE", "verre"); C(L, [p[0], p[1] + 0.09 * e, p[2]], [0.26 * e, 0.17 * e, 0.26 * e], c, "lisse"); C(L, [p[0], p[1] + 0.4 * e, p[2]], [0.12 * e, 0.2 * e, 0.12 * e], "#D8E8EE", "verre"); } else { sp(L, [p[0], p[1] + 0.17 * e, p[2]], [0.36 * e, 0.34 * e, 0.36 * e], "#D8E8EE", "verre"); sp(L, [p[0], p[1] + 0.12 * e, p[2]], [0.29 * e, 0.2 * e, 0.29 * e], c, "lisse"); C(L, [p[0], p[1] + 0.42 * e, p[2]], [0.1 * e, 0.28 * e, 0.1 * e], "#D8E8EE", "verre"); } C(L, [p[0], p[1] + 0.53 * e, p[2]], [0.12 * e, 0.07 * e, 0.12 * e], "#8A5E36", "bois"); }
/** Balance de précision dans sa cage de verre. */
export function balance(L: ListeO, p: V3, e = 1): void { const Q = (x: number, y: number, z = 0): V3 => [p[0] + x * e, p[1] + y * e, p[2] + z * e]; B(L, Q(0, 0.06), [1.2 * e, 0.12 * e, 0.5 * e], BOIS, "bois"); tube(L, Q(0, 0.1), Q(0, 0.86), 0.05 * e, OR, "metal"); tube(L, Q(-0.44, 0.84), Q(0.44, 0.84), 0.04 * e, OR, "metal"); for (const s of [-1, 1]) { tube(L, Q(s * 0.44, 0.84), Q(s * 0.44, 0.34), 0.012 * e, "#E0C888", "metal"); C(L, Q(s * 0.44, 0.32), [0.3 * e, 0.03 * e, 0.3 * e], OR, "metal"); } for (const x of [-0.58, 0.58]) for (const z of [-0.23, 0.23]) tube(L, Q(x, 0.1, z), Q(x, 1.05, z), 0.04 * e, BOIS, "bois"); B(L, Q(0, 1.07), [1.24 * e, 0.06 * e, 0.54 * e], BOIS, "bois"); B(L, Q(0, 0.58, 0.24), [1.12 * e, 0.92 * e, 0.01], "#DCEAF0", "verre"); }
function labo(): ListeO {
  const L = liste(), mu = "#C2B894", S = { h: 1.5, c: "#8A9A92", k: "carrelage" as Fam };
  sol(L, 0, 0, 14, 16, "#A8927A", "carrelage"); mur(L, [-7, -5], [7, -5], 6, { c: mu, soubassement: S, cadre: "#EDE4D0", ouv: [{ d: 1.3, l: 3.2, h: 3.5, y: 1.7 }, { d: 9.4, l: 3.2, h: 3.5, y: 1.7 }] }); mur(L, [-7, 8], [-7, -5], 6, { c: nuance(mu, 0.95), soubassement: S, cadre: "#6A4A32", ouv: [{ d: 8 - LAB.porte[2] - 0.95, l: 1.9, h: 3.6 }] }); mur(L, [7, -5], [7, 8], 6, { c: nuance(mu, 0.95), soubassement: S }); B(L, [0, 6.1, 1.5], [14, 0.2, 13], "#CFC6AA", "sans"); for (const z of [-2.5, 1.5]) B(L, [0, 5.85, z], [14, 0.3, 0.3], "#B8AE90", "sans");
  for (const x of [-4.1, 4.0]) { B(L, [x, 3.4, -5.9], [4.6, 5, 0.02], "#D8D0C0", "lum", undefined, false, 0.75); for (const k of [-1, 0, 1]) B(L, [x + k * 0.8, 3.45, -5], [0.08, 3.5, 0.1], "#EDE4D0", "bois"); for (const y of [2.6, 3.8]) B(L, [x, y, -5], [3.2, 0.08, 0.1], "#EDE4D0", "bois"); }
  sol(L, -9, 4, 4, 6, "#B8A484", "carrelage"); B(L, [-10.6, 2.6, 3.6], [0.1, 5.4, 6], "#EADCB8", "lum", undefined, false, 0.8); porte(L, [-7, 0, LAB.porte[2] + 0.92], PI / 2, 1.35, { l: 1.84, h: 3.55, c: "#6A4A32", vitre: true });
  // la paillasse de devant (la sienne)
  const [px, , pz] = LAB.paill; B(L, [px, LAB.y - 0.06, pz], [LAB.l, 0.12, LAB.p], "#5E4634", "bois", undefined, "paillasse"); for (const x of [-1.75, 1.75]) B(L, [px + x, 0.6, pz], [1.3, 1.18, 1.3], "#8A9A92", "bois", undefined, "paillasse"); for (const x of [-1.75, 1.75]) for (let k = 0; k < 3; k++) { B(L, [px + x, 0.28 + k * 0.36, pz + 0.67], [1.14, 0.3, 0.05], "#9AAAA2", "bois"); sp(L, [px + x, 0.28 + k * 0.36, pz + 0.72], [0.09, 0.09, 0.09], OR, "metal"); }
  fiole(L, [px - 2.15, LAB.y, pz + 0.3], 1.1, "#C8803A", 0); fiole(L, [px - 1.75, LAB.y, pz - 0.25], 1.0, "#8A3A4A", 1); fiole(L, [px + 2.1, LAB.y, pz + 0.35], 1.0, "#D8B04A", 1); livres(L, [px + 1.95, LAB.y, pz - 0.35], 4, 3);
  // la paillasse du fond, balance, montages, étagère de flacons, tableau, calendrier
  B(L, [-1.2, LAB.y - 0.06, -3.7], [8.6, 0.12, 1.3], "#5E4634", "bois", undefined, "paillasse"); for (const x of [-4.6, -1.2, 2.2]) B(L, [x, 0.6, -3.7], [1.6, 1.18, 1.1], "#8A9A92", "bois", undefined, "paillasse"); balance(L, [-3.7, LAB.y, -3.7], 1.2); for (let i = 0; i < 9; i++) fiole(L, [-2.4 + i * 0.52, LAB.y, -3.9 + 0.4 * (i % 2)], 0.8 + 0.4 * alea(i), ["#C8803A", "#8A3A4A", "#D8B04A", "#5A6A9A"][i % 4], i); for (const x of [-0.3]) { tube(L, [x, LAB.y, -4.1], [x, LAB.y + 1.6, -4.1], 0.06, "#4A4E56", "metal"); tube(L, [x, LAB.y + 1.3, -4.1], [x + 0.7, LAB.y + 1.3, -3.7], 0.04, "#4A4E56", "metal"); sp(L, [x + 0.7, LAB.y + 1.05, -3.7], [0.42, 0.42, 0.42], "#D8E8EE", "verre"); }
  B(L, [0, 3.6, -4.8], [1.7, 0.08, 0.36], BOIS, "bois"); B(L, [0, 2.9, -4.8], [1.7, 0.08, 0.36], BOIS, "bois"); for (let i = 0; i < 6; i++) { fiole(L, [-0.66 + i * 0.27, 3.64, -4.78], 0.62, ["#C8803A", "#8A3A4A", "#D8B04A", "#5A6A9A"][(i + 1) % 4], i + 1); fiole(L, [-0.66 + i * 0.27, 2.94, -4.78], 0.62, ["#D8B04A", "#5A6A9A", "#C8803A", "#8A3A4A"][i % 4], i); }
  pq(L, [6.82, 3.5, 1.4], [3.6, 1.8], texTableau(1), { r: [0, -PI / 2, 0], rug: 0.95 }); B(L, [6.86, 3.5, 1.4], [0.08, 2.0, 3.8], BOISF, "bois"); pq(L, [-6.82, 3.6, 0.55], [1.3, 1.44], texAnnee("1914"), { r: [0, PI / 2, 0], rug: 0.95 });
  tabouretBois(L, [-1.9, 0, -1.6], 0.5); tabouretBois(L, [3.6, 0, -1.9], 0.5); B(L, [5.6, 1.5, -4.2], [2.0, 3.0, 1.0], "#7A8A82", "tole", undefined, "armoire"); for (const s of [-1, 1]) { B(L, [5.6 + s * 0.49, 1.55, -3.68], [0.94, 2.8, 0.05], "#8A9A92", "tole"); }
  return L;
}

// ------------------------------------------------------------------ Le train bondé
export const TRA = { h: 0.5, z: -1.15, x: [-3.1, -1.5, 0.25, 1.95, 3.5], fen: 2.75 };
function train(): ListeO {
  const L = liste(), b = "#8A5C36";
  sol(L, 0, 0.6, 12, 7, "#5E4634", "parquet"); const zf = -1.95;
  for (const [y, h] of [[0.9, 1.9], [4.45, 1.3]] as const) B(L, [0, y, zf], [11, h, 0.16], b, "bois", undefined, "paroi"); for (let i = 0; i < 5; i++) B(L, [-4.6 + i * 2.3, 2.8, zf], [0.5, 2.1, 0.18], b, "bois", undefined, "paroi"); for (let i = 0; i < 4; i++) { const x = -3.45 + i * 2.3; for (const s of [-1, 1]) B(L, [x + s * 0.86, 2.82, zf + 0.1], [0.1, 1.9, 0.06], OR, "metal"); for (const y of [1.88, 3.78]) B(L, [x, y, zf + 0.1], [1.8, 0.1, 0.06], OR, "metal"); B(L, [x, 3.5, zf + 0.12], [1.7, 0.4, 0.05], "#8A3A34", "tissu"); }
  for (let i = 0; i < 22; i++) B(L, [-5.25 + i * 0.5, 1.0, zf + 0.09], [0.44, 1.6, 0.04], i % 2 ? nuance(b, 1.1) : b, "bois");
  B(L, [0, TRA.h - 0.05, TRA.z], [10.6, 0.1, 1.1], "#7A2E34", "cuir", undefined, "banquette"); B(L, [0, 0.22, TRA.z + 0.1], [10.6, 0.42, 0.8], nuance(b, 0.8), "bois", undefined, "banquette"); B(L, [0, 1.25, -1.72], [10.6, 1.4, 0.2], "#8A343A", "cuir", [-0.08, 0, 0], "~dossier"); for (let i = 0; i < 12; i++) sp(L, [-5 + i * 0.9, 1.35, -1.6], [0.07, 0.07, 0.05], OR, "metal");
  // filet à bagages : valises, paniers, balluchon
  for (let i = 0; i < 6; i++) tube(L, [-5 + i * 2, 3.95, zf + 0.1], [-5 + i * 2, 3.85, zf + 1.0], 0.06, OR, "metal"); tube(L, [-5.3, 3.86, zf + 1.0], [5.3, 3.86, zf + 1.0], 0.06, OR, "metal"); for (let i = 0; i < 5; i++) tube(L, [-5.3, 3.88, zf + 0.2 + i * 0.18], [5.3, 3.88, zf + 0.2 + i * 0.18], 0.025, "#D8C8A0", "metal");
  for (const [i, x] of [-4.3, -2.8, -1.1, 0.7, 2.1, 3.9].entries()) { const l = 1.0 + 0.4 * alea(i), h = 0.42 + 0.2 * alea(i * 3), c = ["#6A4228", "#A87A4A", "#4A5A6A", "#8A5A34", "#5A3A3A", "#B08A5A"][i]; if (i === 4) { sp(L, [x, 4.2, zf + 0.55], [1.0, 0.7, 0.7], "#C8B89A", "tissu"); sp(L, [x, 4.6, zf + 0.55], [0.3, 0.24, 0.3], "#B8A888", "tissu"); continue; } B(L, [x, 3.92 + h / 2, zf + 0.55], [l, h, 0.66], c, "cuir"); for (const s of [-1, 1]) B(L, [x + s * l * 0.3, 3.92 + h / 2, zf + 0.56], [0.08, h + 0.02, 0.68], nuance(c, 0.7), "cuir"); B(L, [x, 3.92 + h / 2, zf + 0.9], [0.2, 0.08, 0.04], OR, "metal"); }
  B(L, [0, 5.2, 0.8], [12, 0.2, 7], "#D8CAA4", "sans"); for (const x of [-2.4, 2.4]) { C(L, [x, 4.98, 0.2], [0.5, 0.14, 0.5], OR, "metal"); sp(L, [x, 4.84, 0.2], [0.4, 0.34, 0.4], "#FFE0A4", "lum", undefined, null, 1.05); }
  for (const s of [-1, 1]) { B(L, [s * 5.4, 2.6, 0.6], [0.2, 5.2, 7], nuance(b, 0.9), "bois", undefined, "cloison"); }
  // bagages au sol
  B(L, [-3.9, 0.35, 0.35], [1.1, 0.7, 0.5], "#6A4228", "cuir", [0, 0.2, 0], "valise"); B(L, [-3.9, 0.35, 0.36], [0.1, 0.72, 0.52], "#4A2E1C", "cuir", [0, 0.2, 0]);
  return L;
}
export const paysage = (L: ListeO, T: number): void => { const l = 26, u = ((T * 9) % l) / l; for (const k of [-1, 0, 1]) pq(L, [(k + u) * l, 3.0, -5.2], [l, l / 4], texCampagne(), { brut: 0.95, rug: 1 }); for (let i = 0; i < 3; i++) { const x = ((T * 26 + i * 11) % 33) - 16; B(L, [x, 3, -3.6], [0.16, 5, 0.16], "#5A4A3A", "bois"); B(L, [x, 4.6, -3.6], [0.9, 0.1, 0.1], "#5A4A3A", "bois"); } };

// ------------------------------------------------------------------ Le coffre de Bordeaux, vu de l'intérieur
export const COF = { l: 3.0, h: 3.9, niche: [0.45, 1.3, 1.15] as V3, z: -1.7 };
function coffre(): ListeO {
  const L = liste(), a = "#7A8492";
  sol(L, 0, 0, 12, 14, "#8A8478", "carrelage"); // la banque au-delà de la porte
  mur(L, [-5.5, -6.2], [5.5, -6.2], 5.6, { c: "#C8B48A", soubassement: { h: 1.8, c: "#6A3E2A", k: "bois" } }); mur(L, [-5.5, COF.z], [-5.5, -6.2], 5.6, { c: "#BEAA80", soubassement: { h: 1.8, c: "#6A3E2A", k: "bois" } }); mur(L, [5.5, -6.2], [5.5, COF.z], 5.6, { c: "#BEAA80", soubassement: { h: 1.8, c: "#6A3E2A", k: "bois" } }); B(L, [0, 5.7, -3.5], [11, 0.2, 6], "#D8CAA4", "sans");
  B(L, [-1.35, 4.25, -5.98], [2.2, 1.1, 0.1], "#5A3822", "bois"); pq(L, [-1.35, 4.25, -5.9], [2.0, 0.94], texPlaque([["BANQUE", 1], ["BORDEAUX", 1.1]], 0.47), { rug: 0.5 }); fenetre(L, [2.3, 3.2, -6.0], 0, 1.5, 2.2, { c: "#EDE4D0", dehors: "#E8E0CC", lum: 0.9 }); for (const x of [-4.4, 4.4]) { sp(L, [x, 3.8, -5.8], [0.34, 0.44, 0.34], "#FFE2B0", "lum", undefined, null, 1.1); B(L, [x, 3.4, -5.9], [0.18, 0.6, 0.18], OR, "metal"); }
  // la paroi d'acier, percée
  for (const s of [-1, 1]) B(L, [s * (COF.l / 2 + 1.4), 2.8, COF.z], [2.8, 5.6, 0.5], a, "metal", undefined, "acier"); B(L, [0, COF.h + 0.9, COF.z], [COF.l, 1.8, 0.5], a, "metal", undefined, "acier"); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) sp(L, [s * (COF.l / 2 + 0.2), 0.5 + i * 0.66, COF.z + 0.28], [0.13, 0.13, 0.08], "#C8D0DA", "metal"); B(L, [0, COF.h + 0.06, COF.z + 0.02], [COF.l + 0.3, 0.16, 0.56], OR, "metal"); for (const s of [-1, 1]) B(L, [s * (COF.l / 2 + 0.06), COF.h / 2, COF.z + 0.02], [0.14, COF.h, 0.56], OR, "metal");
  // l'intérieur : casiers numérotés de chaque côté, étagère de devant
  for (const s of [-1, 1]) { B(L, [s * 3.1, 2.6, 1.6], [0.3, 5.2, 6], nuance(a, 0.75), "metal", undefined, "casiers"); for (let i = 0; i < 6; i++) for (let k = 0; k < 7; k++) { B(L, [s * 2.92, 0.5 + k * 0.68, -0.9 + i * 0.72], [0.06, 0.6, 0.64], (i + k) % 3 ? "#8E98A6" : "#9AA4B2", "metal"); sp(L, [s * 2.87, 0.5 + k * 0.68, -0.9 + i * 0.72], [0.05, 0.1, 0.1], OR, "metal"); } } B(L, [0, 5.3, 1.4], [6.4, 0.2, 6.4], nuance(a, 0.6), "metal");
  const [nx, ny, nz] = COF.niche; B(L, [nx, ny - 0.05, nz], [3.4, 0.1, 1.1], "#9AA4B2", "metal", undefined, "tablette"); for (const x of [-1.5, 1.5]) B(L, [nx + x, (ny - 0.1) / 2, nz], [0.1, ny - 0.1, 0.9], "#7A8492", "metal", undefined, "tablette"); for (const [i, x] of [-1.25, 1.3].entries()) { B(L, [nx + x, ny + 0.2, nz + 0.1], [0.6, 0.4, 0.5], i ? "#5A4A3A" : "#6A5A44", "tole"); B(L, [nx + x, ny + 0.24, nz + 0.37], [0.14, 0.1, 0.03], OR, "metal"); }
  return L;
}
/** Porte blindée ronde aux coins, épaisse ; `a` = angle d'ouverture (vers la banque). */
export function porteCoffre(L: ListeO, a: number, T: number, roue: number): void {
  const M = tr(null, [COF.l / 2, 0, COF.z - 0.3], [0, PI + a, 0]), l = COF.l, h = COF.h; bx(L, [l / 2, h / 2, 0], [l - 0.06, h - 0.06, 0.44], "#6E7886", "metal", undefined, M, undefined, "porte blindee"); bx(L, [l / 2, h / 2, -0.26], [l - 0.5, h - 0.5, 0.12], "#8A94A2", "metal", undefined, M, undefined, false); bx(L, [l / 2, h / 2, 0.26], [l - 0.5, h - 0.5, 0.12], "#8A94A2", "metal", undefined, M, undefined, false);
  for (const z of [-0.4]) { const N = tr(M, [l / 2, h / 2, z], [0, 0, roue]); for (let i = 0; i < 14; i++) { const q = (i * 2 * PI) / 14; bx(L, [Math.cos(q) * 0.5, Math.sin(q) * 0.5, 0], [0.09, 0.25, 0.1], OR, "metal", [0, 0, q], N, undefined, false); } for (let i = 0; i < 3; i++) bx(L, [0, 0, 0], [1.0, 0.07, 0.07], OR, "metal", [0, 0, (i * PI) / 3], N, undefined, false); sp(L, [0, 0, -0.05], [0.26, 0.26, 0.16], "#E0B858", "metal", undefined, N); }
  for (let i = 0; i < 5; i++) { bx(L, [l - 0.02, 0.6 + i * 0.68, 0], [0.24, 0.2, 0.2], "#D8DEE6", "metal", undefined, M, undefined, false); bx(L, [l / 2, 0.6 + i * 0.68, -0.34], [l - 0.7, 0.07, 0.05], "#C8D0DA", "metal", undefined, M, undefined, false); } void T;
}

// ------------------------------------------------------------------ La salle du chirurgien : un écran, un os, une petite tache
export const HOP = { ecran: [-1.15, 2.35, -0.95] as V3, ry: 0.36, l: 2.1, h: 2.62, chir: [1.3, 0, -0.75] as V3 };
export const ecranHop = (): M4 => tr(null, HOP.ecran, [0, HOP.ry, 0]);
function hopital(): ListeO {
  const L = liste(), mu = "#AEB6B4", S = { h: 1.9, c: "#8FA0A6", k: "carrelage" as Fam };
  sol(L, 0, 0, 13, 11, "#8A9094", "carrelage"); mur(L, [-6.5, -4], [6.5, -4], 5.4, { c: mu, soubassement: S, cadre: "#EDEBE2", ouv: [{ d: 8.6, l: 2.4, h: 2.9, y: 1.7 }] }); mur(L, [-6.5, 5], [-6.5, -4], 5.4, { c: nuance(mu, 0.95), soubassement: S }); mur(L, [6.5, -4], [6.5, 5], 5.4, { c: nuance(mu, 0.95), soubassement: S }); B(L, [0, 5.5, 0], [13, 0.2, 11], "#C8CCC6", "sans");
  B(L, [3.3, 3.2, -4.9], [3.6, 4, 0.02], "#3E527E", "lum", undefined, false, 0.7); for (const k of [-1, 0, 1]) B(L, [3.3 + k * 0.6, 3.15, -4], [0.07, 2.9, 0.1], "#EDEBE2", "bois"); B(L, [3.3, 3.4, -4], [2.4, 0.07, 0.1], "#EDEBE2", "bois"); for (let i = 0; i < 5; i++) sp(L, [2.4 + i * 0.44, 2.6 + 1.4 * alea(i), -4.8], [0.05, 0.05, 0.02], "#DCE6FF", "lum", undefined, null, 1.2);
  // l'écran sur son pied (l'image est dessinée dans `mobile`)
  const M = ecranHop(); bx(L, [0, 0, -0.05], [HOP.l + 0.22, HOP.h + 0.22, 0.12], "#4A3424", "bois", undefined, M, undefined, "ecran"); for (const s of [-1, 1]) for (const t of [-1, 1]) bx(L, [s * (HOP.l / 2 + 0.03), t * (HOP.h / 2 + 0.03), 0.03], [0.2, 0.2, 0.05], OR, "metal", undefined, M, undefined, false); for (const s of [-1, 1]) { bx(L, [s * 0.8, -1.35, -0.12], [0.1, 2.0, 0.1], "#5E6672", "metal", undefined, M, undefined, false); bx(L, [s * 0.8, -2.3, -0.1], [0.14, 0.1, 1.1], "#5E6672", "metal", undefined, M, undefined, false); }
  // table roulante : bassine émaillée, bandes roulées, flacons ; lavabo, armoire vitrée, lampe, patère
  table(L, repere([3.7, 0, -2.6], 0), [2.2, 1.15, 0.9], "#D8DCD8", "tole"); C(L, [3.2, 1.28, -2.6], [0.8, 0.2, 0.8], "#F0F0EA", "lisse"); C(L, [3.2, 1.34, -2.6], [0.68, 0.12, 0.68], "#A8C4D4", "lisse"); for (let i = 0; i < 4; i++) C(L, [3.9 + (i % 2) * 0.3, 1.25 + 0.2 * Math.floor(i / 2), -2.6], [0.2, 0.26, 0.2], "#EFEBDD", "tissu", [0, 0, PI / 2]); fiole(L, [4.5, 1.15, -2.7], 1, "#8A4A2A", 1);
  B(L, [-4.6, 1.8, -3.5], [2.0, 3.6, 0.8], "#D0D6D4", "tole", undefined, "armoire"); for (let k = 0; k < 4; k++) { B(L, [-4.6, 0.7 + k * 0.8, -3.08], [1.8, 0.05, 0.1], "#A8B0B0", "tole"); for (let i = 0; i < 5; i++) fiole(L, [-5.3 + i * 0.34, 0.72 + k * 0.8, -3.05], 0.72, ["#8A4A2A", "#D8B04A", "#5A6A9A", "#C8D4D8"][(i + k) % 4], i + k); }
  tube(L, [0.6, 5.4, 0.2], [0.6, 4.5, 0.2], 0.05, "#3A3E46", "metal"); C(L, [0.6, 4.42, 0.2], [1.0, 0.16, 1.0], "#E8ECEA", "tole"); sp(L, [0.6, 4.3, 0.2], [0.36, 0.26, 0.36], "#FFF0D0", "lum", undefined, null, 1.2);
  return L;
}
export const DECOR_B = { stockholm, galerie, labo, train, coffre, hopital };
void papiers; void lustre; void etagere; void encrier; void bx;
