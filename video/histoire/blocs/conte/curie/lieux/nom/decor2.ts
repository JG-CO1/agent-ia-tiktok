/** Décors fixes du lieu « nom », seconde partie : le monde de papier, la page géante du nom en or, la rue sous la pluie, le couloir et l'amphi de la Sorbonne. PUR. */
import { mur, repere, sol } from "../../../atelier/decors";
import { B, C, PI, alea, bx, cy, liste, livres, nuance, pq, sp, tr, tube, type ListeO, type M4, type V3 } from "./outils";
import { texAffiche, texCours, texPlaque, texSolLettre } from "./toile";

// ------------------------------------------------------------------ Le monde de papier (retours éclairs dans la lettre)
function papier(): ListeO {
  const L = liste(); bx(L, [0, -0.1, 0], [30, 0.2, 26], "#E8DCBE", "papier", undefined, null, undefined, "sol"); pq(L, [0, 0.012, 0], [26, 26], texSolLettre(false), { r: [-PI / 2, 0, 0], rug: 0.95 });
  // feuilles géantes dressées en éventail, collines de papier froissé
  for (let i = 0; i < 9; i++) { const x = -12 + i * 3, h = 6.4 + 2.6 * alea(i * 3), M = tr(null, [x, h / 2 - 0.4, -6.4 - 1.4 * alea(i)], [-0.05 + 0.1 * alea(i * 5), 0.36 * (alea(i * 7) - 0.5), 0.12 * (alea(i * 11) - 0.5)]); B(L, [0, 0, 0], [3.5, h, 0.05], i % 2 ? "#EFE4C8" : "#E2D4B2", "papier", undefined, M); for (let k = 0; k < 7; k++) B(L, [-0.15 + 0.2 * alea(k + i), h / 2 - 1.0 - k * 0.72, 0.035], [2.5 - 0.7 * alea(k * 3 + i), 0.07, 0.01], "#7C84A2", "papier", [0, 0, 0.02 * (alea(k) - 0.5)], M); }
  for (let i = 0; i < 46; i++) { const x = -11 + 22 * alea(i * 3), z = -4.7 - 1.6 * alea(i * 5), e = 0.6 + 1.1 * alea(i * 7); B(L, [x, e * 0.3, z], [e, e, e * 0.8], ["#F2E8CE", "#DDCFAC", "#E9DDBE"][i % 3], "papier", [alea(i) * 2, alea(i * 11) * 3, alea(i * 13) * 2]); }
  // nuages de papier au bout de leurs fils
  for (let i = 0; i < 5; i++) { const x = -6.4 + i * 3.2, y = 5.0 + 0.8 * alea(i * 9), z = -4.0 - 0.8 * alea(i); tube(L, [x, y, z], [x, 10, z], 0.02, "#B8AA88"); for (let k = 0; k < 3; k++) C(L, [x - 0.5 + k * 0.5, y + 0.12 * (k % 2), z + 0.02 * k], [0.9 + 0.3 * (k % 2), 0.05, 0.9 + 0.3 * (k % 2)], k % 2 ? "#FFFBEE" : "#EAF0F4", "papier", [PI / 2, 0, 0]); }
  return L;
}
/** Page géante de la lettre (30 × 30 u), posée sur un bureau de nuit. */
export const PAGE = 30, NOM_Z = 5.6;
function pageOr(): ListeO {
  const L = liste(); bx(L, [0, -0.25, 0], [110, 0.4, 110], "#2A2238", "bois", undefined, null, undefined, "sol"); B(L, [0, -0.03, 0], [PAGE + 0.5, 0.08, PAGE + 0.5], "#E4D6B0", "papier"); pq(L, [0, 0.02, 0], [PAGE, PAGE], texSolLettre(true), { r: [-PI / 2, 0, 0], rug: 0.95 });
  // l'encrier et les livres, comme des immeubles au bord de la page
  B(L, [-13, 3, -17.5], [6, 6, 6], "#A8C0D4", "verre"); B(L, [-13, 2.4, -17.5], [5.2, 4.4, 5.2], "#18224E", "lisse"); C(L, [-13, 6.6, -17.5], [3.6, 1.2, 3.6], "#B8883A", "metal"); [["#6A2A34", 9], ["#2E4468", 12], ["#7A5228", 8.5], ["#4A3058", 11]].forEach(([c, h], i) => B(L, [8.5 + i * 3.2, (h as number) / 2, -20], [2.9, h as number, 6], c as string, "cuir"));
  return L;
}

// ------------------------------------------------------------------ La rue de Paris, avril 1906, sous la pluie
export const TROTTOIR = 4.7;
const PIERRES = ["#CDBFA6", "#C2B296", "#D6CAB2", "#B8AA92"], STORES = ["#A8443A", "#3E5E86", "#C8963A", "#7A4A6A", "#8A5A3A"];
/** Façade parisienne : `M` = pied du mur, face vers +z ; boutique au rez-de-chaussée, quatre étages, balcons, toit de zinc. */
function facade(L: ListeO, M: M4, l: number, i: number, detail: boolean): void {
  const c = PIERRES[i % 4], h = 13; bx(L, [0, h / 2, -3], [l, h, 6], c, "pierre", undefined, M, undefined, "façade"); B(L, [0, h + 1.1, -2.8], [l, 2.4, 5], "#6E7C8C", "tole", [-0.16, 0, 0], M); B(L, [0, h, 0.12], [l + 0.05, 0.36, 0.5], nuance(c, 1.08), "pierre", undefined, M); B(L, [0, 3.7, 0.12], [l + 0.05, 0.28, 0.44], nuance(c, 1.08), "pierre", undefined, M);
  // boutique : devanture, vitrine éclairée, store
  const s = STORES[i % 5]; B(L, [0, 1.75, 0.06], [l - 0.5, 3.3, 0.14], nuance(s, 0.62), "bois", undefined, M); for (const q of [-1, 1]) B(L, [q * l * 0.25, 1.75, 0.14], [l * 0.32, 2.1, 0.06], i % 3 ? "#FFD694" : "#6E7E8E", i % 3 ? "lum" : "lisse", undefined, M, 0.62); B(L, [0, 1.45, 0.15], [l * 0.13, 2.8, 0.08], nuance(s, 0.9), "bois", undefined, M); B(L, [0, 3.15, 0.18], [l - 0.8, 0.42, 0.1], nuance(s, 0.8), "bois", undefined, M);
  for (let k = 0; k < 8; k++) B(L, [-l / 2 + 0.55 + ((l - 1.1) * (k + 0.5)) / 8, 2.86, 0.72], [(l - 1.1) / 8, 0.07, 1.25], k % 2 ? s : "#E8DEC8", "tissu", [0.42, 0, 0], M);
  const n = Math.max(2, Math.round(l / 2.2));
  for (let e = 0; e < 4; e++) for (let k = 0; k < n; k++) { const x = -l / 2 + (l * (k + 0.5)) / n, y = 5.1 + e * 2.15, on = alea(i * 31 + e * 7 + k * 3) > 0.72; B(L, [x, y, 0.03], [0.86, 1.5, 0.08], on ? "#FFD28A" : "#566474", on ? "lum" : "lisse", undefined, M, 0.62); if (!detail) continue; B(L, [x, y, 0.09], [0.06, 1.5, 0.05], "#EDE6D6", "bois", undefined, M); B(L, [x, y + 0.86, 0.12], [1.16, 0.18, 0.24], nuance(c, 1.1), "pierre", undefined, M); for (const q of [-1, 1]) B(L, [x + q * 0.62, y, 0.08], [0.32, 1.5, 0.08], "#8E9AA2", "bois", undefined, M); B(L, [x, y - 0.55, 0.26], [1.2, 0.05, 0.05], "#22262C", "metal", undefined, M); for (let b = 0; b < 5; b++) B(L, [x - 0.48 + b * 0.24, y - 0.74, 0.26], [0.035, 0.36, 0.035], "#22262C", "metal", undefined, M); }
  if (detail) for (let k = 0; k < Math.round(l / 2.6); k++) { const x = -l / 2 + 1.3 + k * 2.6; B(L, [x, h + 0.9, 0.0], [0.9, 1.3, 0.4], nuance(c, 1.05), "pierre", undefined, M); B(L, [x, h + 0.85, 0.22], [0.56, 0.9, 0.06], "#566474", "lisse", undefined, M); }
}
export const LAMPES_RUE: V3[] = [[-5.02, 0, -3.4], [5.02, 0, -9.5], [-5.02, 0, -16], [5.02, 0, -23]];
function lanterne(L: ListeO, p: V3): void {
  const M = tr(null, p), N = "#22282E"; cy(L, [0, 0.4, 0], [0.5, 0.6, 0.5], N, "metal", undefined, M, undefined, "réverbère"); cy(L, [0, 2.4, 0], [0.16, 3.7, 0.16], N, "metal", undefined, M, undefined, "réverbère"); C(L, [0, 1.3, 0], [0.26, 0.1, 0.26], N, "metal", undefined, M); C(L, [0, 3.75, 0], [0.06, 0.9, 0.06], N, "metal", [0, 0, PI / 2], M);
  B(L, [0, 4.56, 0], [0.4, 0.62, 0.4], "#FFD890", "lum", undefined, M, 1.0); for (const x of [-1, 1]) for (const z of [-1, 1]) B(L, [x * 0.21, 4.56, z * 0.21], [0.05, 0.68, 0.05], N, "metal", undefined, M); B(L, [0, 4.95, 0], [0.58, 0.1, 0.58], N, "metal", undefined, M); B(L, [0, 5.08, 0], [0.32, 0.18, 0.32], N, "metal", undefined, M);
}
function rue(): ListeO {
  const L = liste(); bx(L, [0, -0.15, -16], [2 * TROTTOIR, 0.3, 70], "#7C828E", "pave", undefined, null, undefined, "sol"); for (const s of [-1, 1]) { bx(L, [s * (TROTTOIR + 1.35), -0.08, -16], [2.7, 0.36, 70], "#A8A6A2", "pierre", undefined, null, undefined, "trottoir"); // bordure et caniveau en tronçons courts : une boîte très longue et très fine qui traverse le plan de la caméra noircit des pixels
    for (let i = 0; i < 12; i++) { const z = 19 - (i + 0.5) * (70 / 12); B(L, [s * (TROTTOIR + 0.06), 0.0, z], [0.24, 0.24, 5.86], "#C2BEB6", "pierre"); B(L, [s * (TROTTOIR - 0.22), -0.018, z], [0.36, 0.06, 5.88], "#56657A", "lisse"); } }
  // flaques et pavés luisants
  for (let i = 0; i < 24; i++) { const x = (alea(i * 3) - 0.5) * 7.8, z = 7 - i * 1.7 + alea(i * 5), e = 0.6 + 1.3 * alea(i * 7); C(L, [x, 0.004, z], [e * 1.5, 0.01, e * 0.7], "#5E6E84", "lisse", [0, alea(i) * 3, 0]); C(L, [x + e * 0.4, 0.005, z + 0.2], [e * 0.8, 0.01, e * 0.5], "#6C7C92", "lisse", [0, alea(i) * 2, 0]); }
  for (let i = 0; i < 90; i++) { const x = (alea(i * 13) - 0.5) * 8.4, z = 8 - 26 * alea(i * 17); B(L, [x, 0.012, z], [0.34, 0.03, 0.34], ["#8E95A2", "#6E7480", "#9AA2AE"][i % 3], "lisse", [0, 0.1 * alea(i), 0]); }
  for (let i = 0; i < 7; i++) { const l = 6.6 + (i % 2) * 0.8, z = 8 - i * 7.6; facade(L, tr(null, [-7.4, 0, z], [0, PI / 2, 0]), 7.5, i, i < 4); facade(L, tr(null, [7.4, 0, z], [0, -PI / 2, 0]), 7.5, i + 2, i < 4); void l; }
  for (const p of LAMPES_RUE) lanterne(L, p);
  // au bout de la rue : un pont, un dôme dans la pluie
  for (let i = 0; i < 9; i++) B(L, [-14 + i * 3.5, 4.5 + alea(i), -56], [3.4, 9 + 3 * alea(i * 3), 3], ["#A6AEB8", "#98A2AE", "#B0B8C0"][i % 3], "platre"); B(L, [2.4, 8, -54], [6, 16, 4], "#9AA4B0", "platre"); sp(L, [2.4, 16.4, -54], [6.4, 7.4, 6.4], "#8894A4", "platre"); C(L, [2.4, 21, -54], [0.8, 3, 0.8], "#8894A4", "platre");
  // colonne à affiches, étal, tonneau, seau
  cy(L, [6.0, 1.9, -1.4], [1.3, 3.6, 1.3], "#4A5E56", "metal", undefined, null, undefined, "colonne"); sp(L, [6.0, 3.9, -1.4], [1.5, 0.9, 1.5], "#3E5048", "metal"); C(L, [6.0, 3.65, -1.4], [1.6, 0.16, 1.6], "#3E5048", "metal"); [["CIRQUE", "#E8C46A", "#8A2A24", -1.75], ["BAL", "#C8D8E2", "#2E4668", -0.75]].forEach(([t, f, e, a], i) => pq(L, [6.0 + Math.sin(a as number) * 0.67, 1.95, -1.4 + Math.cos(a as number) * 0.67], [0.86, 1.26], texAffiche(t as string, f as string, e as string, i), { r: [0, a as number, 0], rug: 0.8 }));
  for (const z of [-6.2, -5.1]) { bx(L, [-7.06, 0.5, z], [0.66, 0.8, 0.9], "#8A6238", "bois", undefined, null, undefined, "caisse"); for (let i = 0; i < 9; i++) sp(L, [-7.28 + 0.22 * (i % 3), 0.96, z - 0.26 + 0.26 * Math.floor(i / 3)], [0.24, 0.24, 0.24], z < -6 ? "#D88A2E" : "#B8402E", "lisse"); }
  return L;
}

// ------------------------------------------------------------------ Le couloir : la porte de l'amphi et son étiquette
/** Cadre de laiton de l'étiquette (centre), à droite de la porte. */
export const CADRE: V3 = [2.55, 2.28, 0.24], CADRE_L = 1.72;
function couloir(): ListeO {
  const L = liste(); sol(L, 0, 4, 22, 12, "#C8B898", "carrelage"); for (let i = 0; i < 11; i++) for (let k = 0; k < 4; k++) if ((i + k) % 2) B(L, [-6.6 + i * 1.2, 0.004, 0.9 + k * 1.2], [1.18, 0.01, 1.18], "#6E5A4A", "carrelage");
  mur(L, [-11, 0], [11, 0], 6.4, { c: "#D8CCB0", k: "pierre", ep: 0.3, soubassement: { h: 1.3, c: "#8A6240", k: "bois" }, ouv: [{ d: 9.4, l: 3.2, h: 4.4 }], cadre: "#7A5234", corniche: "#E8DEC6" });
  // double porte entrouverte sur une lumière chaude
  B(L, [0, 2.2, -0.35], [3.2, 4.4, 0.05], "#FFE0A6", "lum", undefined, null, 0.7); for (const s of [-1, 1]) { const M = tr(null, [s * 1.52, 0, -0.02], [0, s * 0.3, 0]); bx(L, [-s * 0.72, 2.16, 0], [1.44, 4.3, 0.13], "#7E4E2E", "bois", undefined, M, undefined, "porte"); for (const [y, h] of [[0.95, 1.3], [2.1, 0.5]]) B(L, [-s * 0.72, y, 0.08], [1.0, h, 0.04], "#935F3A", "bois", undefined, M); B(L, [-s * 0.72, 3.3, 0.08], [1.0, 1.5, 0.03], "#FFE2AE", "lum", undefined, M, 0.62); for (const y of [2.9, 3.4]) B(L, [-s * 0.72, y, 0.1], [1.0, 0.06, 0.03], "#7E4E2E", "bois", undefined, M); B(L, [-s * 0.72, 3.3, 0.1], [0.06, 1.5, 0.03], "#7E4E2E", "bois", undefined, M); sp(L, [-s * 1.28, 1.95, 0.16], [0.16, 0.16, 0.16], "#E0B450", "metal", undefined, M); }
  pq(L, [0, 5.0, 0.22], [4.2, 0.924], texPlaque("AMPHITHÉÂTRE"), { rug: 0.8 }); B(L, [0, 5.0, 0.18], [4.4, 1.1, 0.07], "#A88A52", "metal");
  const [x, y] = CADRE; B(L, [x, y + 0.02, 0.17], [CADRE_L + 0.3, 1.36, 0.06], "#6A4426", "bois"); pq(L, [x, y + 0.45, 0.205], [CADRE_L, 0.3], texPlaque("PROFESSEUR", "#C89A46", "#2A1E14", 0.175), { rug: 0.4, metal: 0.5 }); for (const s of [-1, 1]) { B(L, [x, y - 0.04 + s * 0.26, 0.26], [CADRE_L + 0.12, 0.06, 0.12], "#D8AC50", "metal"); } B(L, [x - CADRE_L / 2 - 0.05, y - 0.04, 0.26], [0.06, 0.56, 0.12], "#D8AC50", "metal");
  // arcades, bancs, lampes à gaz
  for (const q of [-7.6, -4.4, 6.0, 9.2]) { bx(L, [q, 2.6, 0.35], [0.7, 5.2, 0.5], "#E2D8C0", "pierre", undefined, null, undefined, "pilier"); B(L, [q, 5.3, 0.4], [1.0, 0.3, 0.7], "#EFE6D2", "pierre"); B(L, [q, 0.25, 0.4], [0.9, 0.5, 0.66], "#CFC4AA", "pierre"); } bx(L, [-6.0, 0.42, 0.75], [2.4, 0.12, 0.7], "#8A5E38", "bois", undefined, null, undefined, "banc"); for (const s of [-1, 1]) B(L, [-6.0 + s, 0.2, 0.75], [0.12, 0.4, 0.6], "#7A5030", "bois");
  for (const q of [-2.7, 4.6]) { tube(L, [q, 3.5, 0.2], [q, 3.6, 0.62], 0.06, "#B08A3E", "metal"); sp(L, [q, 3.86, 0.62], [0.36, 0.42, 0.36], "#FFE6B4", "lum", undefined, null, 0.95); C(L, [q, 3.64, 0.62], [0.24, 0.08, 0.24], "#B08A3E", "metal"); }
  for (let i = 0; i < 3; i++) B(L, [-8.5 + 8.5 * i, 3.4, 9.9], [3.0, 4.6, 0.1], "#DCE8F2", "lum", undefined, null, 0.8); mur(L, [11, 10], [-11, 10], 6.4, { c: "#CFC2A6", k: "pierre" });
  return L;
}

// ------------------------------------------------------------------ L'amphi de la Sorbonne
export const CHAIRE: V3 = [0, 0, -0.9], HAUT_CHAIRE = 1.3, PORTE_AMPHI: V3 = [-8.2, 0, -2.3];
/** Places des étudiants (rang, x, y, z) : allée libre au milieu. */
export const RANGS: Array<{ x: number; y: number; z: number; r: number }> = [];
for (let r = 0; r < 7; r++) for (let i = 0; i < 12; i++) { const x = -7.15 + i * 1.3; RANGS.push({ x: x + (r % 2 ? 0.12 : -0.12) + (x > 0 ? 0.2 : -0.2), y: 0.4 + r * 0.66, z: 3.9 + r * 1.55, r }); }
function amphi(): ListeO {
  const L = liste(), BOIS = "#9A6638"; sol(L, 0, -0.6, 17.4, 8.0, "#A87848"); mur(L, [-8.4, -4.4], [8.4, -4.4], 9.4, { c: "#D6C4A0", soubassement: { h: 1.6, c: "#8A5A34", k: "bois" }, corniche: "#E8D8B4" });
  mur(L, [-8.4, 15.4], [-8.4, -4.4], 9.4, { c: "#D6C4A0", soubassement: { h: 1.6, c: "#8A5A34", k: "bois" }, ouv: [{ d: 16.9, l: 1.9, h: 3.9 }], cadre: "#6A4226", corniche: "#E8D8B4" }); mur(L, [8.4, -4.4], [8.4, 15.4], 9.4, { c: "#D6C4A0", soubassement: { h: 1.6, c: "#8A5A34", k: "bois" }, ouv: [{ d: 3.0, l: 2.6, h: 4.6, y: 3.0 }, { d: 8.0, l: 2.6, h: 4.6, y: 3.0 }, { d: 13.0, l: 2.6, h: 4.6, y: 3.0 }], cadre: "#F0E4C8", corniche: "#E8D8B4" }); mur(L, [8.4, 15.4], [-8.4, 15.4], 9.4, { c: "#C8B690" });
  for (const z of [-0.1, 4.9, 9.9]) { B(L, [8.62, 5.3, z], [0.06, 4.6, 2.6], "#F6EFD8", "lum", undefined, null, 0.95); for (const y of [3.9, 5.3, 6.7]) B(L, [8.5, y, z], [0.12, 0.09, 2.6], "#E8DCC0", "bois"); B(L, [8.5, 5.3, z], [0.12, 4.6, 0.1], "#E8DCC0", "bois"); }
  B(L, [-9.1, 2.0, -2.45], [0.1, 4.2, 2.4], "#FFE6B8", "lum", undefined, null, 0.85); { const M = tr(null, [-8.4, 0, -3.36], [0, 0.62, 0]); B(L, [0, 1.92, 0.9], [0.12, 3.8, 1.8], "#7A4A2A", "bois", undefined, M); B(L, [0.08, 2.7, 0.9], [0.03, 1.5, 1.2], "#8E5A36", "bois", undefined, M); B(L, [0.08, 0.95, 0.9], [0.03, 1.3, 1.2], "#8E5A36", "bois", undefined, M); }
  // grand tableau noir, cadre, plaque, colonnes, bustes
  B(L, [0, 3.75, -4.2], [8.0, 3.5, 0.12], "#6A4226", "bois"); pq(L, [0, 3.75, -4.12], [7.6, 3.17], texCours(), { rug: 0.92 }); B(L, [0, 1.98, -4.0], [8.0, 0.1, 0.32], "#7A4E2C", "bois"); for (let i = 0; i < 5; i++) B(L, [-1.4 + i * 0.5, 2.06, -3.96], [0.22, 0.05, 0.05], i % 3 ? "#F6F2E8" : "#FFE7A0", "mat"); B(L, [0, 7.0, -4.2], [3.4, 0.86, 0.1], "#A88A52", "metal"); pq(L, [0, 7.0, -4.13], [3.2, 0.704], texPlaque("SORBONNE"), { rug: 0.8 });
  for (const x of [-6.4, 6.4]) { cy(L, [x, 4.6, -3.95], [0.8, 8.4, 0.8], "#E6DAC0", "pierre", undefined, null, undefined, "colonne"); B(L, [x, 0.4, -3.9], [1.2, 0.8, 1.0], "#CFC2A4", "pierre"); B(L, [x, 8.7, -3.9], [1.2, 0.4, 1.0], "#F0E6CE", "pierre"); }
  // la chaire : un grand bureau de bois, une trace plus claire là où un autre cahier est resté longtemps
  const [cx, , cz] = CHAIRE; bx(L, [cx, HAUT_CHAIRE - 0.06, cz], [4.2, 0.12, 1.3], "#A86E3C", "bois", undefined, null, undefined, "chaire"); bx(L, [cx, 0.6, cz + 0.45], [4.0, 1.2, 0.12], BOIS, "bois", undefined, null, undefined, "chaire"); for (const s of [-1, 1]) bx(L, [cx + s * 1.94, 0.6, cz], [0.12, 1.2, 1.1], BOIS, "bois", undefined, null, undefined, "chaire"); for (const x of [-1.3, 0, 1.3]) B(L, [cx + x, 0.62, cz + 0.53], [1.1, 0.86, 0.05], "#B27A48", "bois");
  B(L, [0.0, HAUT_CHAIRE + 0.003, cz - 0.1], [1.5, 0.006, 1.02], "#D8A46A", "bois"); C(L, [1.55, HAUT_CHAIRE + 0.22, cz], [0.3, 0.44, 0.3], "#CFE2EA", "verre"); C(L, [1.55, HAUT_CHAIRE + 0.12, cz], [0.26, 0.22, 0.26], "#BCD4E0", "lisse"); livres(L, [-1.6, HAUT_CHAIRE, cz], 4, 6); B(L, [1.05, HAUT_CHAIRE + 0.03, cz + 0.2], [0.24, 0.06, 0.06], "#F6F2E8", "mat", [0, 0.5, 0]);
  // gradins : marches pleines, pupitres et bancs, coupés par l'allée
  for (let r = 0; r < 7; r++) { const y = 0.4 + r * 0.66, z = 3.9 + r * 1.55; for (const s of [-1, 1]) { bx(L, [s * 4.6, y / 2 - 0.02, z + 0.1], [7.5, y, 1.56], nuance("#8E5E36", 0.92 + 0.03 * r), "bois", undefined, null, undefined, "gradin"); B(L, [s * 4.6, y + 0.78, z - 0.62], [7.3, 0.1, 0.5], "#B27E4C", "bois"); B(L, [s * 4.6, y + 0.38, z - 0.84], [7.3, 0.8, 0.08], "#94602F", "bois"); B(L, [s * 4.6, y + 0.4, z + 0.18], [7.3, 0.1, 0.52], "#8A5A30", "bois"); } bx(L, [0, y / 2 - 0.02, z + 0.1], [1.7, y, 1.56], "#7E5230", "bois", undefined, null, undefined, "allée"); }
  bx(L, [0, 2.4, 14.8], [16.8, 5.2, 1.2], "#7E5230", "bois", undefined, null, undefined, "gradin");
  for (const x of [-4, 4]) { C(L, [x, 8.2, 3.5], [0.05, 2.4, 0.05], "#8A6A30", "metal"); for (let i = 0; i < 6; i++) { const a = (i * PI) / 3; sp(L, [x + Math.sin(a) * 0.7, 6.95, 3.5 + Math.cos(a) * 0.7], [0.26, 0.32, 0.26], "#FFE8B8", "lum", undefined, null, 1.0); tube(L, [x, 7.1, 3.5], [x + Math.sin(a) * 0.7, 6.8, 3.5 + Math.cos(a) * 0.7], 0.05, "#B08A3E", "metal"); } }
  return L;
}
export const decor2 = (ou: string): ListeO => (ou === "papier" ? papier() : ou === "or" ? pageOr() : ou === "rue" ? rue() : ou === "couloir" ? couloir() : amphi());
export { repere };
