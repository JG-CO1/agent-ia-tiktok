/** « Règle n°31 » (masque31) — décors : le vestiaire du gymnase (casiers turquoise, long miroir et sa pièce reflétée), la cour du collège, la rue des règles, le long mur des casiers. PUR. */
import { arbre, affiche, banc, lampadaire, maison, mur, nuance, pancarte, sol, touffes } from "../atelier/decors";
import { bx, cable, cy, liste, pq, sp, tube, type ListeO } from "../atelier/dessin";
import { memoLieu } from "../atelier/Scene";
import { tr, type M4 } from "../fleurs/poses";
import { BANC, BANCV, CAS, CJ, COL, HB, HBC, HC, LC, LM, PANNEAU, PC, PI, PX, PY, RAN, RB, VIDE, XM, YM0, YM1, ZM, ZMUR, alea, borne, caseMur, mel, type V3 } from "./histoire";
import { JAUNE, M_JADE, N, PRUNE, TURQ, masque, rep, sac, type Masque } from "./objets";
import { texAffiche, texEnseigne, texGlace, texMarelle, texTerrain, texNom, texRegle } from "./toile";

const T2 = "#27A296", T3 = "#45C6B8";
// ------------------------------------------------------------------ Le vestiaire
/** Un casier : caisson, porte à ouïes, poignée, étiquette. `k` = ouverture (rad) ; `g` = gonflement (battement). Le repère : bas du casier, face avant à z = 0. */
export function casier(L: ListeO, M: M4, l: number, h: number, p: number, o: { nom?: string; k?: number; c?: string; g?: number; solide?: boolean; dedans?: string; lum?: number; /** case ouverte, sans porte */ nue?: boolean } = {}): void {
  const g = 1 + (o.g ?? 0), c = o.c ?? TURQ, w = l * 0.965, S = (s: string) => (o.solide === false ? N : s);
  bx(L, [0, h / 2, -p + 0.03], [w, h, 0.06], nuance(c, 0.6), "tole", undefined, M, undefined, S("casier")); for (const x of [-1, 1]) bx(L, [x * (w / 2 - 0.02), h / 2, -p / 2 - 0.02], [0.045, h, p - 0.08], nuance(c, 0.78), "tole", undefined, M, undefined, S("casier"));
  bx(L, [0, 0.03, -p / 2], [w, 0.06, p - 0.04], nuance(c, 0.7), "tole", undefined, M, undefined, S("casier")); bx(L, [0, h - 0.03, -p / 2], [w, 0.06, p - 0.04], nuance(c, 0.9), "tole", undefined, M, undefined, S("casier")); bx(L, [0, h / 2, -p + 0.075], [w - 0.1, h - 0.14, 0.02], o.dedans ?? "#1E4A52", o.lum ? "lum" : "sans", undefined, M, o.lum, N);
  if (h > 2) for (const y of [0.36, 0.78]) bx(L, [0, h * y, -p / 2 - 0.02], [w - 0.1, 0.04, p - 0.14], nuance(c, 0.7), "tole", undefined, M, undefined, N);
  if (o.nue) return; const D = tr(M, [-w / 2 + 0.02, 0, 0.03], [0, -(o.k ?? 0), 0]), W = w - 0.04, z = 0.0;
  bx(L, [W / 2, h / 2, z], [W * g, (h - 0.06) * (1 + (g - 1) * 0.35), 0.06 + (g - 1) * 1.6], c, "tole", undefined, D, undefined, S("casier")); const zf = z + 0.04 + (g - 1) * 0.8;
  for (let i = 0; i < 4; i++) bx(L, [W / 2, h * (h > 2 ? 0.88 : 0.82) - i * 0.085, zf], [W * 0.5, 0.032, 0.02], nuance(c, 0.55), "sans", undefined, D, undefined, N);
  bx(L, [W * 0.86, h * 0.5, zf + 0.03], [0.07, h > 2 ? 0.34 : 0.2, 0.06], "#E8EDF2", "metal", undefined, D, undefined, N); if (o.nom) { bx(L, [W / 2, h * (h > 2 ? 0.69 : 0.42), zf], [0.58, 0.25, 0.02], "#FFFDF4", "papier", undefined, D, undefined, N); pq(L, [W / 2, h * (h > 2 ? 0.69 : 0.42), zf + 0.013], [0.56, 0.23], texNom(o.nom), { M: D }); }
}
export const NOMS = ["LÉO", "INÈS", "LINA", "TOM", "JADE", "AYA"];
/** La rangée du vestiaire : `ouv` = portes ouvertes, `g` = gonflement (peut différer d'un casier à l'autre). */
export function rangee(L: ListeO, ouv: (i: number) => number, g: (i: number) => number, z = ZM + PC): void { CAS.forEach((x, i) => casier(L, tr(null, [x, 0.16, z]), LC, HC, PC, { nom: NOMS[i], k: ouv(i), g: g(i), c: [TURQ, T2, T3, T2, TURQ, T3][i], dedans: i === CJ ? "#FFD98A" : undefined, lum: i === CJ ? 0.55 : undefined })); }
function vest(L: ListeO): void {
  // sol carrelé en grandes bandes, plus une bande de tapis de sport
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) sol(L, -4 + i * 2, -1.95 + j * 2, 2, 2, (i + j) % 2 ? "#E9E2D2" : "#DDD2BE", "carrelage");
  const m = { c: "#FFE9C6", soubassement: { h: 1.15, c: "#3FA79C", k: "carrelage" as const }, plinthe: "#2A7F78" };
  mur(L, [-4.8, ZM - 0.15], [4.8, ZM - 0.15], 7, { ...m, ouv: [{ d: 4.8 + XM - LM / 2, l: LM, h: YM1 - YM0, y: YM0 }], cadre: "#F6EFE0" });
  { const R = liste(); mur(R, [-4.75, 6], [-4.75, -2.95], 7, m); mur(R, [4.75, -2.95], [4.75, 6], 7, m); for (const b of R.b) L.b.push({ ...b, k: b.k === "platre" ? "sans" : b.k === "carrelage" ? "sans" : b.k }); }
  // socle des casiers, corniche, sac et ballon dessus
  bx(L, [(CAS[0] + CAS[5]) / 2, 0.08, ZM + PC / 2 + 0.02], [LC * 6, 0.16, PC - 0.06], "#24605E", "beton", undefined, null, undefined, "socle"); bx(L, [(CAS[0] + CAS[5]) / 2, HC + 0.2, ZM + PC / 2 + 0.02], [LC * 6 + 0.06, 0.08, PC + 0.04], "#1F7F78", "tole", undefined, null, undefined, N);
  sp(L, [-3.4, HC + 0.55, ZM + 0.38], [0.6, 0.6, 0.6], "#F0803A", "cuir"); for (const r of [0, PI / 2]) cy(L, [-3.4, HC + 0.55, ZM + 0.38], [0.605, 0.03, 0.605], "#4A2A1A", "mat", [PI / 2, 0, r], null, undefined, N); bx(L, [-1.0, HC + 0.44, ZM + 0.38], [0.9, 0.42, 0.5], "#E2506A", "tissu", [0, 0.2, 0], null, undefined, N);
  // enseignes : le lieu, la règle de la maison
  bx(L, [-1.8, 4.92, ZM + 0.05], [3.9, 0.8, 0.1], PRUNE, "bois", undefined, null, undefined, N); pq(L, [-1.8, 4.92, ZM + 0.11], [3.8, 0.71], texEnseigne("VESTIAIRE DU GYMNASE", PRUNE, "#FFF3DA", 1100, 206)); bx(L, [XM, 4.66, ZM + 0.05], [2.5, 0.58, 0.1], "#FFF6DC", "bois", undefined, null, undefined, N); pq(L, [XM, 4.66, ZM + 0.11], [2.42, 0.5], texEnseigne("À CHACUN SON MASQUE", "#FFF6DC", "#C42A55", 1100, 227));
  // la glace : cadre épais, ampoules éteintes, reflets
  const F = "#F6EFE0"; for (const s of [-1, 1]) bx(L, [XM + s * (LM / 2 + 0.07), (YM0 + YM1) / 2, ZM + 0.03], [0.16, YM1 - YM0 + 0.3, 0.16], F, "bois", undefined, null, undefined, "cadre"); for (const y of [YM0 - 0.07, YM1 + 0.07]) bx(L, [XM, y, ZM + 0.03], [LM + 0.3, 0.16, 0.16], F, "bois", undefined, null, undefined, "cadre");
  pq(L, [XM, (YM0 + YM1) / 2, ZM - 0.02], [LM, YM1 - YM0], texGlace(), { alpha: true, opac: 0.3, brut: 0.9 });
  // la pièce reflétée : même sol, casiers d'en face, plus pâles
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) sol(L, -0.4 + i * 2, ZM - 1.35 - j * 2, 2, 2, (i + j) % 2 ? "#DCD9CE" : "#CFC9BA", "carrelage", 0.002); bx(L, [XM, 5.5, ZM - 8.4], [11, 11, 0.2], "#F2DDBC", "sans", undefined, null, undefined, N); bx(L, [XM, 0.6, ZM - 8.25], [11, 1.2, 0.1], "#5FB8AE", "sans", undefined, null, undefined, N);
  for (let i = 0; i < 9; i++) { const x = XM - 4 + i; bx(L, [x, 1.9, ZM - 7.9], [0.92, 3.5, 0.6], ["#58BFB4", "#4CB0A6", "#6CCABF"][i % 3], "sans", undefined, null, undefined, N); bx(L, [x + 0.3, 1.9, ZM - 7.58], [0.07, 0.32, 0.05], "#E8EDF2", "sans", undefined, null, undefined, N); for (let k = 0; k < 3; k++) bx(L, [x, 3.2 - k * 0.1, ZM - 7.59], [0.5, 0.035, 0.02], "#3A8A82", "sans", undefined, null, undefined, N); }
  for (const x of [-4.7, 4.7]) { bx(L, [x, 5.5, ZM - 4.4], [0.2, 11, 8.0], "#F6E3C6", "sans", undefined, null, undefined, N); bx(L, [x * 0.975, 0.6, ZM - 4.4], [0.1, 1.2, 8.0], "#5FB8AE", "sans", undefined, null, undefined, N); }
  for (const x of [XM - 2.3, XM + 2.3]) bx(L, [x, 5.6, ZM - 8.2], [2.6, 1.3, 0.1], "#FFF2D0", "lum", undefined, null, 0.8, N);
  // banc de vestiaire, sac, serviette, patères
  { const M = rep(BANCV, PI / 2); for (let i = 0; i < 3; i++) bx(L, [0, HB - 0.04, -0.2 + i * 0.2], [2.7, 0.08, 0.18], "#E0A860", "bois", undefined, M, undefined, i ? N : "banc"); bx(L, [0, HB - 0.07, 0], [2.6, 0.06, 0.56], "#B07A3C", "bois", undefined, M, undefined, "banc"); for (const x of [-1.05, 1.05]) bx(L, [x, HB / 2 - 0.04, 0], [0.12, HB - 0.08, 0.5], "#2E5A66", "metal", undefined, M, undefined, "pied de banc"); }
  // fenêtres hautes à gauche : la lumière rasante entre par là
  for (const z of [-0.9, 1.7]) { bx(L, [-4.56, 4.5, z], [0.1, 1.5, 2.0], "#FFF0C4", "lum", undefined, null, 0.95, N); for (const q of [-1, 0, 1]) bx(L, [-4.5, 4.5, z + q], [0.1, 1.6, 0.1], "#F6EFE0", "sans", undefined, null, undefined, N); for (const y of [3.72, 4.5, 5.28]) bx(L, [-4.5, y, z], [0.1, 0.1, 2.1], "#F6EFE0", "sans", undefined, null, undefined, N); }
  affiche(L, [-4.57, 2.35, -0.4], PI / 2, [0.95, 1.2], texAffiche(["LUNDI :", "CONTRÔLE", "DE MATHS"], "#FFF6DC", "#1F4E8C", 1), 0.04); affiche(L, [4.57, 2.6, -0.6], -PI / 2, [1.1, 1.4], texAffiche(["RIEN", "NE DÉPASSE", "DES", "CASIERS !"], "#FFE9A8", PRUNE, 1), -0.03);
  bx(L, [4.5, 2.1, 1.6], [0.08, 0.14, 2.6], "#B07A3C", "bois", undefined, null, undefined, N); for (let i = 0; i < 4; i++) { cy(L, [4.4, 2.05, 0.6 + i * 0.66], [0.07, 0.2, 0.07], "#C8CCD4", "metal", [0, 0, 1.2], null, undefined, N); if (i !== 1) bx(L, [4.4, 1.5, 0.6 + i * 0.66], [0.14, 1.0, 0.5], ["#F0803A", "#2A6BDB", "#E2506A", "#FFC61E"][i], "tissu", [0, 0, 0.05], null, undefined, N); }
}

/** Bacs de fleurs : celui de droite recule, il ne passe jamais devant quelqu'un. */
const zPot = (s: number): number => BANC[2] - (s > 0 ? 6.0 : 0.5), xPot = (s: number): number => BANC[0] + (s > 0 ? 1.4 : -2.1);

// ------------------------------------------------------------------ La cour du collège
function cour(L: ListeO, soir = false): void {
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) sol(L, -12 + i * 6, -9 + j * 6, 6, 6, (i + j) % 2 ? "#E2C9A6" : "#DBBF98", "beton");
  // marelle et ligne de terrain peintes
  pq(L, [-1.6, 0.012, 5.0], [11, 6], texTerrain(), { r: [-PI / 2, 0, 0], alpha: true }); pq(L, [6.2, 0.014, 2.6], [1.5, 3.6], texMarelle(), { r: [-PI / 2, 0, -0.18], alpha: true }); for (const [x, z, l, p] of [[-6, -4.4, 2.96, 0.12], [-3, -4.4, 2.96, 0.12], [0, -4.4, 2.96, 0.12], [3, -4.4, 2.96, 0.12], [6, -4.4, 2.96, 0.12], [-6.4, -0.6, 0.12, 7.6]] as const) bx(L, [x, 0.008, z], [l, 0.016, p], "#FFFFFF", "beton", undefined, null, undefined, N);
  // le collège : façade à étages, grande porte, horloge
  bx(L, [0, 4.6, -12.6], [22, 9.2, 4], "#F2B887", "brique", undefined, null, undefined, "maison"); bx(L, [0, 0.5, -12.6], [22.2, 1.0, 4.2], "#B87A54", "pierre", undefined, null, undefined, N); bx(L, [0, 9.35, -12.6], [22.8, 0.4, 4.7], "#FFF3DA", "pierre", undefined, null, undefined, N); bx(L, [0, 4.75, -10.55], [22, 0.22, 0.2], "#FFF3DA", "pierre", undefined, null, undefined, N);
  for (let e = 0; e < 2; e++) for (let i = 0; i < 9; i++) { const x = -9.2 + i * 2.3, y = 2.9 + e * 4.0; if (e === 0 && i === 4) continue; bx(L, [x, y, -10.56], [1.5, 2.1, 0.1], soir && (i + e) % 3 === 0 ? "#FFD98A" : "#6FA8CC", soir && (i + e) % 3 === 0 ? "lum" : "lisse", undefined, null, 0.7, N); for (const q of [-0.75, 0, 0.75]) bx(L, [x + q, y, -10.48], [0.12, 2.2, 0.1], "#FFFDF4", "bois", undefined, null, undefined, N); for (const q of [-1.05, 0.2, 1.05]) bx(L, [x, y + q, -10.48], [1.6, 0.12, 0.1], "#FFFDF4", "bois", undefined, null, undefined, N); }
  bx(L, [0, 1.95, -10.5], [2.6, 3.9, 0.16], "#2E8A7A", "bois", undefined, null, undefined, N); bx(L, [0, 1.95, -10.4], [0.08, 3.8, 0.06], "#1F6A5E", "bois", undefined, null, undefined, N); for (const s of [-1, 1]) bx(L, [s * 1.5, 2.1, -10.4], [0.34, 4.2, 0.5], "#FFF3DA", "pierre", undefined, null, undefined, N);
  bx(L, [0, 5.35, -10.36], [6.4, 1.15, 0.16], PRUNE, "bois", undefined, null, undefined, N); pq(L, [0, 5.35, -10.27], [6.2, 1.0], texEnseigne("COLLÈGE", PRUNE, "#FFF3DA", 1100, 178)); cy(L, [0, 7.6, -10.45], [1.7, 0.2, 1.7], "#FFFDF4", "lisse", [PI / 2, 0, 0], null, undefined, N); cy(L, [0, 7.6, -10.42], [1.9, 0.12, 1.9], PRUNE, "bois", [PI / 2, 0, 0], null, undefined, N); for (const [a, l] of [[0.6, 0.6], [-1.3, 0.42]]) bx(L, [Math.sin(a) * l * 0.5, 7.6 + Math.cos(a) * l * 0.5, -10.32], [0.09, l, 0.03], PRUNE, "mat", [0, 0, -a], null, undefined, N);
  // la pancarte du collège, sur le côté
  pancarte(L, [3.7, 0, -5.4], -0.22, [2.5, 1.5], texAffiche2(), 2.5);
  // arbres dans leurs bacs, panier de basket, haies
  for (const [x, z, g] of [[-5.6, -2.4, 1], [6.2, -2.2, 3], [-7.6, -7.4, 5], [8.2, -7.2, 7]] as const) { arbre(L, [x, 0.3, z], 5.2, 0, { g, c: g % 4 === 1 ? "#7CB852" : "#68A84E" }); bx(L, [x, 0.22, z], [1.5, 0.44, 1.5], "#C87A4E", "brique", undefined, null, undefined, "bac"); bx(L, [x, 0.45, z], [1.3, 0.06, 1.3], "#6A4A32", "herbe", undefined, null, undefined, N); }
  cy(L, [-3.6, 2.0, -7.6], [0.18, 4.0, 0.18], "#4A5464", "metal", undefined, null, undefined, "poteau"); bx(L, [-3.6, 4.1, -7.45], [1.9, 1.3, 0.1], "#FFFFFF", "tole", undefined, null, undefined, N); bx(L, [-3.6, 3.95, -7.38], [0.7, 0.5, 0.04], "#E2506A", "tole", undefined, null, undefined, N); for (let i = 0; i < 10; i++) { const a = (i * PI) / 5; bx(L, [-3.6 + 0.32 * Math.cos(a), 3.6, -7.0 + 0.32 * Math.sin(a)], [0.22, 0.05, 0.05], "#F0603A", "metal", [0, -a + PI / 2, 0], null, undefined, N); }
  // LE banc : celui de la moquerie du sandwich, et celui de la fin
  banc(L, rep(BANC, RB), 2.9, "#C8783E", HBC); for (const s of [-1, 1]) { cy(L, [xPot(s), 0.32, zPot(s)], [0.66, 0.64, 0.66], "#D8683E", "mat", undefined, null, undefined, "pot"); for (let k = 0; k < 9; k++) sp(L, [xPot(s) + 0.26 * Math.sin(k * 2.2), 0.78 + 0.26 * alea(k + s), zPot(s) + 0.26 * Math.cos(k * 2.2)], [0.38, 0.36, 0.38], ["#5E9A4E", "#F06A8A", "#74B05C", "#FFC61E"][k % 4], "mat"); }
  touffes(L, 0, -10.0, 20, 0.7, 40, 0, "#6FA84E");
}
const texAffiche2 = () => texEnseigne("ICI, ON NE PRÊTE PAS SON MASQUE", "#FFF6DC", "#C42A55", 1000, 600);

// ------------------------------------------------------------------ La rue des règles
function rue(L: ListeO, fin = false): void {
  for (let i = 0; i < 5; i++) { const z = 5 - i * 7; sol(L, 0, z - 0.5, 5.0, 7, i % 2 ? "#B0A2B4" : "#B8AABC", "pave", 0, 0.3); for (const s of [-1, 1]) { sol(L, s * 4.5, z - 0.5, 4.0, 7, i % 2 ? "#E6D8C0" : "#EADEC8", "beton", 0.005, 0.3); bx(L, [s * 2.52, 0.02, z - 0.5], [0.14, 0.07, 6.98], "#FFF6E4", "pierre", undefined, null, undefined, N); } }
  const G: Array<[number, number, number, number, string, string, string]> = [[-1, 4.0, 6.2, 5.8, "#F0A8B8", "#7A4A8A", "#FFF3DA"], [-1, -2.5, 6.3, 6.6, "#FFD28A", "#C8583E", "#2E8A7A"], [-1, -9.2, 6.5, 6.0, "#9AD0E0", "#5E4A86", "#FFF3DA"], [-1, -16.2, 7.0, 7.2, "#F2B49A", "#4E5E9A", "#C8447A"], [1, 1.2, 6.4, 6.4, "#B8DCA8", "#C8583E", "#FFF3DA"], [1, -5.4, 6.4, 6.2, "#E8C0F0", "#5E4A86", "#FFF3DA"], [1, -12.3, 7.0, 6.8, "#FFDCA0", "#C8583E", "#2A8A9A"], [1, -19.6, 7.0, 5.8, "#F0B0C0", "#4E5E9A", "#FFF3DA"]];
  G.forEach(([s, z, l, h, c, t, v], i) => maison(L, rep([s * 4.7, 0, z], (-s * PI) / 2), { l, h, p: 4.4, c, toit: t, volets: v, porte: ["#2E8A7A", PRUNE, "#B8503A"][i % 3], lum: (k) => ((k + i) % 3 === 0 ? 0.35 : 0), etages: 2 }));
  // la mairie au bout
  { const M = rep([0, 0, -27]); bx(L, [0, 4.2, -2], [11, 8.4, 4], "#FFE6C0", "pierre", undefined, M, undefined, "maison"); bx(L, [0, 8.6, -2], [11.6, 0.5, 4.6], "#D8A878", "pierre", undefined, M, undefined, N); bx(L, [0, 10.6, -1.6], [4.2, 4.6, 3.4], "#FFE6C0", "pierre", undefined, M, undefined, N); for (let i = 0; i < 4; i++) bx(L, [0, 13.2 + i * 0.75, -1.6], [4.4 - i * 1.05, 0.8, 3.6 - i * 0.85], "#7A4A8A", "beton", undefined, M, undefined, N); for (const x of [-3.9, -1.9, 1.9, 3.9]) for (const y of [2.6, 6]) bx(L, [x, y, 0.03], [1.0, 1.9, 0.1], "#5E86AC", "lisse", undefined, M, undefined, N); bx(L, [0, 1.8, 0.05], [2.0, 3.6, 0.16], PRUNE, "bois", undefined, M, undefined, N); masque(L, tr(M, [0, 10.4, 0.3], undefined, 4.2), { ...M_JADE, motif: "soleil", bord: "#C42A55" }); }
  if (!fin) pancarte(L, PANNEAU, 0.12, [1.92, 2.25], texRegle("31"), 2.62);
  // la boutique de masques, à droite : store, vitrine, enseigne ; la plaque de la rue
  { const M = rep([4.7, 0, -5.4], -PI / 2); bx(L, [-0.1, 3.55, 0.16], [4.4, 0.86, 0.14], "#C42A55", "bois", undefined, M, undefined, N); pq(L, [-0.1, 3.55, 0.24], [4.25, 0.76], texEnseigne("MASQUES SUR MESURE", "#C42A55", "#FFF3DA", 1100, 196), { M }); for (let i = 0; i < 8; i++) bx(L, [-2.05 + i * 0.555, 2.98, 0.55], [0.55, 0.07, 1.0], i % 2 ? "#FFFDF4" : "#E2506A", "tissu", [0.45, 0, 0], M, undefined, N); const S: Masque[] = [M_JADE, { forme: "rond", motif: "fleur", bord: "#F0803A" }, { forme: "long", motif: "lune", bord: "#7A8AE8" }]; S.forEach((q, i) => masque(L, tr(M, [-1.7 + i * 1.6, 1.75, 0.32], undefined, 1.15), i ? q : { ...q, motif: "coeur", bord: "#F0508A" })); }
  { const M = rep([-2.75, 3.6, -7.6], 0.16); bx(L, [0, 0, 0], [2.5, 0.72, 0.09], "#1F4E8C", "tole", undefined, M, undefined, N); pq(L, [0, 0, 0.055], [2.42, 0.64], texEnseigne("RUE DES VISAGES", "#1F4E8C", "#FFFFFF", 1024, 270), { M }); cy(L, [-0.9, -1.6, -0.08], [0.12, 4.0, 0.12], "#6A6E76", "metal", undefined, M, undefined, "poteau"); }
  lampadaire(L, [-2.85, 0, -11.4], 1.2, 0, 5.4); lampadaire(L, [2.85, 0, -15], -1.2, 0, 5.4); for (const [x, z, g] of [[-3.6, -13.6, 1], [3.7, -9.6, 2], [3.7, 2.4, 3], [-3.6, 2.2, 4]] as const) arbre(L, [x, 0, z], 4.6, 0, { g, c: ["#6AA84E", "#7CB852"][g % 2] });
  for (const [z, y] of [[-9, 5.4], [-15, 5.8]] as const) { const P = cable(L, [-4.6, y, z], [4.7, y + 0.2, z], 0.8, 0.04, "#4A4A5A", 9); P.forEach((q, i) => bx(L, [q[0], q[1] - 0.24, q[2]], [0.44, 0.42, 0.03], ["#E2506A", JAUNE, TURQ, "#7A8AE8"][i % 4], "tissu", [0, 0, PI / 4], null, undefined, N)); }
  sac(L, [3.3, 0, -1.2], -0.5, "#2A6BDB");
}

// ------------------------------------------------------------------ Le long mur des casiers (question)
function murCasiers(L: ListeO): void {
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) sol(L, -5 + i * 2, -1.0 + j * 2, 2, 2, (i + j) % 2 ? "#E9E2D2" : "#DDD2BE", "carrelage"); const w = PX * COL + 4.2;
  bx(L, [0, 3.6, ZMUR - 0.95], [w + 2, 7.2, 0.2], "#FFE9C6", "platre", undefined, null, undefined, "mur"); bx(L, [0, 0.3, ZMUR - 0.42], [w, 0.36, 0.78], "#24605E", "beton", undefined, null, undefined, "socle"); bx(L, [0, 0.72 - 0.56 + RAN * PY + 0.36, ZMUR - 0.42], [w, 0.12, 0.82], "#1F7F78", "tole", undefined, null, undefined, N);
  bx(L, [0, 5.42, ZMUR - 0.8], [4.0, 0.66, 0.1], PRUNE, "bois", undefined, null, undefined, N); pq(L, [0, 5.42, ZMUR - 0.74], [3.86, 0.52], texEnseigne("À CHACUN SON MASQUE", PRUNE, "#FFF3DA", 1100, 146));
  for (const [i, j] of cases()) if (!(i === VIDE[0] && j === VIDE[1])) { const p = caseMur(i, j); casier(L, tr(null, [p[0], p[1] - PY / 2 + 0.03, p[2]]), PX, PY, 0.8, { nue: true, c: [TURQ, T2, T3][(i + 2 * j) % 3], solide: j === 0 }); } void borne; void mel;
}
/** Toutes les cases, avec deux colonnes de plus de chaque côté (hors champ, le mur continue). */
export const cases = (): Array<[number, number]> => { const P: Array<[number, number]> = []; for (let i = -2; i < COL + 2; i++) for (let j = 0; j < RAN; j++) P.push([i, j]); return P; };
export const fixe = memoLieu((ou) => { const L = liste(); if (ou === "vest") vest(L); else if (ou.startsWith("cour")) cour(L, ou === "courSoir"); else if (ou === "mur") murCasiers(L); else rue(L, ou === "rueFin"); void tube; return L; });
export type { V3 };
