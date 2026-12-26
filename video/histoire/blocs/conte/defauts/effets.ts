/** « Le marché aux défauts » (marche-defauts) — ce qui vit et ce qui casse : la maladresse, ses amis de l'étal, les pièces, l'eau, la porte, les tessons suspendus, les fanions. PUR. */
import { repereEcran } from "../atelier/dessin";
import type { Sq } from "../fleurs/poses";
import { suit } from "../physique/mouvement";
import { gens } from "./acteurs";
import { bete, huitieme } from "./bete";
import { E, EM, ETAL, H_TAB, MINI, PANIER, PI, PORTE, RANG, SOL_P, TABLE, alea, borne, chutePiece, fen, k01, lieuDe, lisse, mel, planDe, pt, tr, trajets, type Donnees, type Lieu, type M4, type V3 } from "./histoire";
import { RAYON, T_NETTE, Z_PORTE } from "./lieux";
import { B, S, Y, assiette, ballon, bestiole, colere, etiquette, etiree, fanions, maladresse, panier, piece, retard, tesson, timidite, verre } from "./objets";
import { devant, feuilles, gouttes, liste, nuance, porte, poussiere, pq, vapeur, type ListeO } from "./outils";
import { texCone, texLueur, texPhoto, texRaiSol } from "./toile";

type Cam = { pos: V3; look: V3; fov: number };
export const COUL = ["#E0607A", "#5AB0A8", "#B884D8", "#7FB84E", "#F28A4A", "#5A8AD8", "#E8A0C0", "#C8703A", "#8ACAD8", "#D8584A"];
// ------------------------------------------------------------------ Mobile : ce qui est solide et bouge
/** Angle de la porte de la cuisine : vue du dedans elle s'ouvre en grand, vue du couloir elle bâille. */
export function mobile(d: Donnees, T: number, ou: Lieu): ListeO {
  const L = liste(), e = E(d);
  if (ou === "seuil") porte(L, [PORTE.l / 2 - 0.02, 0, PORTE.z - 0.06], PI, 1.72 * k01(T, e.ouvre, e.ouvre + 0.5), { l: PORTE.l - 0.06, h: PORTE.h - 0.08, c: "#A8582E" });
  if (ou === "porte") { const a = 0.2 + 0.1 * k01(T, e.roule9 - 0.1, e.roule9 + 0.15); porte(L, [-PORTE.l / 2 + 0.03, 0, Z_PORTE - 0.1], 0, a, { l: PORTE.l - 0.06, h: PORTE.h - 0.08, c: "#A8582E" }); }
  return L;
}
// ------------------------------------------------------------------ L'assiette qui roule, tourne sur sa tranche et se couche : « cling »
export function assietteFolle(d: Donnees, T: number): { p: V3; M: M4 } | null {
  const e = E(d), u = (T - e.roule9) / (e.tourne - e.roule9); if (u <= 0) return null; const R = 0.36, k = borne(u), de: V3 = [0.42, 0, Z_PORTE - 0.6], fin: V3 = [-0.62, 0, 0.62], l = lisse(k), p: V3 = [mel(de[0], fin[0], l), 0, mel(de[2], fin[2], l)];
  if (u < 1) { const cap = Math.atan2(fin[0] - de[0], fin[2] - de[2]), s = l * 2.3; return { p, M: tr(tr(tr(null, [p[0], R, p[2]], [0, cap, 0.1 * Math.sin(k * 7)]), [0, 0, 0], [s / R, 0, 0]), [0, 0, 0], [0, 0, PI / 2]) }; }
  // elle tourne de plus en plus vite et de plus en plus bas : elle se pose au mot « cling », puis frissonne
  const v = borne((T - e.tourne) / (e.cling - e.tourne)), t0 = T - e.tourne, inc = mel(PI / 2 - 0.12, 0.0, 1 - Math.sqrt(1 - Math.min(1, v * v))) * (v < 1 ? 1 : 0) + (v >= 1 ? 0.12 * Math.exp(-(T - e.cling) / 0.14) : 0), ph = 6 * t0 + 9 * t0 * t0; return { p, M: tr(tr(tr(null, [p[0], R * Math.sin(inc) + 0.005, p[2]], [0, ph, 0]), [0, 0, 0], [inc, 0, 0]), [0, 0, 0], [0, -ph * 0.7, 0]) };
}
// ------------------------------------------------------------------ L'effet : sept assiettes en tessons, la huitième en l'air
/** Un tesson part du sol, monte, s'arrête presque dans la lumière, retombe et rebondit une fois. Aucun ne passe devant un visage. */
export function oeTessons(d: Donnees, T: number, vol: boolean): M4[] {
  const h = huitieme(d, T), n = 74, R: M4[] = []; for (let i = 0; i < n; i++) {
    const a = i * 2.399, c = 1.0 + 1.5 * alea(i * 3), dx = Math.sin(a), dz = Math.cos(a), devantV = (dz > 0.2 && Math.abs(dx) < 0.6) || i === 71; const fin: V3 = [SOL_P[0] + dx * c * (devantV ? 1.1 : 1), 0.03, SOL_P[2] + 0.1 + dz * c * 0.72 + (devantV ? 0.35 : 0)], r0: V3 = [0.12 * alea(i), a, 0.12 * alea(i * 5)]; const M0: V3 = fin, saute = vol && i % 5 !== 4;
    if (!saute) { R.push(tr(null, M0, r0)); continue; }
    const duree = 0.62 + 0.4 * alea(i * 7), u = borne(h.tau / duree), haut = (devantV ? 0.55 : 0.95 + 1.75 * alea(i * 11)), y = 4 * haut * u * (1 - u) + 0.16 * fen(u, 0.999, 1, 1, 1), q: V3 = [mel(fin[0] - dx * c * 0.42, fin[0], u), 0.03 + y, mel(fin[2] - dz * c * 0.3, fin[2], u)]; const s = (1 - u) * (3 + 4 * alea(i)); R.push(tr(null, q, [r0[0] + s * 1.3, r0[1] + s, r0[2] + s * 0.8]));
  }
  return R;
}
const tessons = (L: ListeO, d: Donnees, T: number, vol: boolean): void => oeTessons(d, T, vol).forEach((M, i) => tesson(L, M, i, 1.1 + 0.4 * alea(i * 9)));
// ------------------------------------------------------------------ Fêtes du décor
const BAL = ["#FF4F6E", "#FFC52E", "#38B6FF", "#7ED957", "#FF8A3D", "#B57BFF"];
function fete(L: ListeO, T: number, ou: Lieu): void {
  if (ou === "etal") { fanions(L, [-5.4, 5.4, -2.6], [5.4, 5.6, -2.8], 0.5, T, 1); fanions(L, [-5.6, 6.7, -4.2], [5.6, 6.5, -4.2], 0.6, T, 4); for (let i = 0; i < 4; i++) { const s = i < 2 ? -1 : 1; ballon(L, [s * (2.72 + 0.44 * (i % 2)), 4.35 + 0.5 * (i % 2), -1.4 + 0.25 * i], 0.86, BAL[i], T, i * 2, [s * 2.4, 3.2, -1.1]); } }
  if (ou === "allee") { for (let i = 0; i < 4; i++) fanions(L, [-3.7, 4.3 + 0.12 * (i % 2), -0.2 - i * 3.4], [3.7, 4.35 - 0.1 * (i % 2), -0.8 - i * 3.4], 0.42, T, i * 2); for (let i = 0; i < 10; i++) { const s = i % 2 ? 1 : -1; ballon(L, [s * (3.35 + 0.3 * alea(i)), 4.55 + 0.7 * alea(i * 3), 0.2 - Math.floor(i / 2) * 2.9], 0.84, BAL[i % 6], T, i * 1.7, [s * 3.76, 3.1, 0.0 - Math.floor(i / 2) * 2.9]); } }
  if (ou === "rang") { for (let i = 0; i < 4; i++) fanions(L, [RANG.x[i] - 2.3, 4.7, -1.4], [RANG.x[i] + 2.3, 4.7, -1.4], 0.4, T, i * 2 + 1); for (let i = 0; i < 6; i++) ballon(L, [-2.35 + 4.6 * Math.floor(i / 2) + 0.36 * (i % 2 ? 1 : -1), 4.25 + 0.42 * (i % 2), -0.9], 0.8, BAL[(i * 2 + 1) % 6], T, i * 2.2, [-2.35 + 4.6 * Math.floor(i / 2), 2.9, -0.95]); }
}
/** Ce qu'il y a sur les étals : des défauts, chacun sa bouille. */
function etalage(L: ListeO, T: number, ou: Lieu, calme = false): void {
  if (ou === "etal") { const n = ["BAVARDAGE", "", "GOURMANDISE", "", "CURIOSITÉ", "", ""]; for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) bestiole(L, tr(null, [ETAL.x - 2.05 + i * 0.82 + (r ? 0.1 : 0), RAYON.y[r], RAYON.z + 0.05]), COUL[(i + r * 6) % 10], i + r * 7, calme ? 0.4 : T, 1.12, r ? undefined : undefined); for (const [i, x] of [[1, 1.02], [4, -1.02]] as const) bestiole(L, tr(null, [ETAL.x + x, ETAL.h, ETAL.z - 0.18]), COUL[(i * 3) % 10], i * 5, calme ? 0.4 : T + 2, 0.92, n[i === 1 ? 2 : 0]); }
}
function visiteurs(L: ListeO, d: Donnees, T: number, cam: V3): void {
  const e = E(d), h = RANG.h, z = RANG.z;
  { const x = RANG.x[0]; ["GOURMANDISE", "BAVARDAGE", "PARESSE"].forEach((s, i) => bestiole(L, tr(null, [x - 1.05 + i * 1.05, h, z + 0.22]), [COUL[4], COUL[1], COUL[2]][i], [4, 9, 2][i], i === 2 ? T * 0.25 : T * 1.4, 1.25, s)); for (let i = 0; i < 4; i++) bestiole(L, tr(null, [x - 1.2 + i * 0.8, h, z - 0.28]), COUL[(i * 3 + 5) % 10], i * 3 + 20, T, 0.95); }
  { // la colère secoue ses casseroles ; une caresse, et elle ronronne
    const x = RANG.x[1], r = 1 - k01(T, e.caresse - 0.02, e.caresse + 0.32), M = tr(null, [x - 0.12, h, z + 0.22], [0, 0.12, 0]); colere(L, M, T, r, 1.1); etiquette(L, tr(M, [-0.3, 0.1, 0.52], [-0.1, 0, -0.06]), "COLÈRE", 0.8); const b = pt(M, [0.86, 0.86, 0]); if (r > 0.3) for (let i = 0; i < 2; i++) vapeur(L, [b[0] + 0.05, b[1] + 0.05, b[2]], T * 1.6 + i * 0.4, cam, { n: 7, h: 1.2, r: 0.42, force: 0.55 * r, vite: 2 });
    ["#C8703A", "#8A929C", "#D8A03A", "#B85A3A"].forEach((c, i) => { const a = 0.38 * r * Math.sin(T * 21 + i * 2) + (1 - r) * 0.04 * Math.sin(T * 2 + i), P = tr(null, [x - 1.12 + i * 0.75, 3.3, -1.18], [0, 0, a]); B(L, [0, -0.17, 0], [0.05, 0.34, 0.05], c, "metal", P); Y(L, [0, -0.52, 0], [0.5 - 0.05 * (i % 2), 0.17, 0.5 - 0.05 * (i % 2)], c, "metal", P, [PI / 2, 0, 0]); Y(L, [0, -0.52, 0.07], [0.4, 0.06, 0.4], nuance(c, 0.7), "metal", P, [PI / 2, 0, 0]); }); bestiole(L, tr(null, [x - 1.3, h, z - 0.05]), COUL[8], 31, T, 0.9); }
  { // le retard arrive après son étiquette
    const x = RANG.x[2], ch = k01(T, e.etiqR - 0.05, e.etiqR + 0.12), av = 1.62 * lisse(borne((T - e.escargot) / 0.72)); const E0: V3 = [x + 0.62, h, z + 0.3]; B(L, [E0[0], E0[1] + 0.32, E0[2] - 0.09], [0.07, 0.72, 0.05], "#8A5A30", "bois", null, [-0.16, 0, 0]); etiquette(L, tr(null, [E0[0] + 0.02, E0[1] + 0.68 + 0.7 * (1 - ch), E0[2]], [-0.08, 0, 0.16 * Math.exp(-Math.max(0, T - e.etiqR - 0.12) / 0.2) * Math.sin((T - e.etiqR) * 22)]), "RETARD", 0.98); retard(L, tr(null, [x - 2.3 + av, h, z + 0.12]), T, av, 1.0, k01(T, e.escargot + 0.6, e.escargot + 0.75)); bestiole(L, tr(null, [x + 1.32, h, z - 0.1]), COUL[6], 33, T, 0.95); }
  { const x = RANG.x[3], b = fen(T, e.baisse, e.baisse + 0.3, e.remonte, e.remonte + 0.16); timidite(L, tr(null, [x - 0.02, h, z + 0.12]), T, b, 1.14); for (const s of [-1, 1]) bestiole(L, tr(null, [x + s * 1.14, h, z - 0.08]), COUL[s > 0 ? 0 : 7], 40 + s, T, 0.95); }
}
/** Premier plan : ce qui dépasse en bas du cadre (jamais plus haut que les genoux), une histoire de plus par lieu. */
function devantNous(L: ListeO, T: number, ou: Lieu, zc: number): void {
  const z = zc - 4.55, cageot = (x: number, ry: number, c: string, n: number, e: number, s?: string): void => { const M = tr(null, [x, 0, z], [0, ry, 0], e); for (const y of [0.1, 0.3]) { B(L, [0, y, 0.34], [1.1, 0.15, 0.05], c, "bois", M); B(L, [0, y, -0.34], [1.1, 0.15, 0.05], nuance(c, 0.8), "bois", M); for (const q of [-1, 1]) B(L, [q * 0.53, y, 0], [0.05, 0.15, 0.66], nuance(c, 0.9), "bois", M); } B(L, [0, 0.08, 0], [1.02, 0.06, 0.62], nuance(c, 0.6), "bois", M); for (let i = 0; i < n; i++) bestiole(L, tr(M, [-0.3 + i * 0.6 / Math.max(1, n - 1), 0.12, 0]), COUL[(i * 3 + Math.round(x * 7) + 40) % 10], 50 + i + Math.round(x), T, 0.92); if (s) etiquette(L, tr(M, [0, 0.4, 0.38], [-0.05, 0, 0.04]), s, 0.72); };
  const seau = (x: number, dz: number, c: string, f: string[], e = 1): void => { const M = tr(null, [x, 0, z + dz], [0, x, 0], e); Y(L, [0, 0.22, 0], [0.46, 0.44, 0.46], c, "metal", M); Y(L, [0, 0.44, 0], [0.5, 0.05, 0.5], nuance(c, 1.2), "metal", M); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.17 * Math.sqrt((i + 0.5) / 9) * 1.5, h = 0.66 + 0.2 * alea(i * 3 + x) + 0.015 * Math.sin(T * 1.7 + i); B(L, [Math.sin(a) * r * 0.6, 0.5, Math.cos(a) * r * 0.6], [0.035, 0.4, 0.035], "#4C9A4A", "herbe", M, [0.2 * Math.cos(a), 0, -0.2 * Math.sin(a)]); S(L, [Math.sin(a) * r, h, Math.cos(a) * r], [0.2, 0.16, 0.2], f[i % f.length], "tissu", M); S(L, [Math.sin(a) * r, h + 0.05, Math.cos(a) * r + 0.03], [0.08, 0.08, 0.08], "#FFD04A", "tissu", M); } };
  switch (ou) {
    case "etal": cageot(-0.56, 0.16, "#C8843E", 2, 0.8, "2 POUR 1"); seau(1.12, 0.05, "#3E9AB8", ["#FF7A9A", "#FFFFFF", "#FFC24A"], 0.92); break;
    case "allee": seau(-0.88, 0.1, "#D8604A", ["#FFFFFF", "#8AC8FF", "#FFD24A"], 0.9); seau(0.95, 0, "#4F9A6A", ["#FF7A9A", "#FFC24A"], 0.86); break;
    case "etalSoir": cageot(-0.6, 0.2, "#A8683A", 0, 0.85); break;
    case "chemin0": case "chemin1": case "chemin2": { const s = Number(ou[6]), f = [["#FFB4CC", "#FFFFFF"], ["#FFD24A", "#FF7A5A", "#FFFFFF"], ["#E8883A", "#F2C23E"]][s]; for (let i = 0; i < 26; i++) { const x = (i / 25 - 0.5) * 3.4, h = (0.28 + 0.34 * alea(i * 3)) * (0.55 + 0.9 * Math.min(1, Math.abs(x))), a = 0.1 * Math.sin(T * 1.6 + i); for (let k = 0; k < 3; k++) B(L, [x + 0.05 * k, h / 2, z + 0.3 * alea(i * 7)], [0.05, h, 0.035], nuance(["#7FC24E", "#5EAA3E", "#C8A03A"][s], 0.85 + 0.35 * alea(i + k)), "herbe", null, [a, i, 0.24 * (k - 1)]); if (i % 3 === 0) S(L, [x, h + 0.04, z + 0.3 * alea(i * 7)], [0.16, 0.14, 0.16], f[i % f.length], "tissu"); } break; }
    case "cuisine": case "cuisineSoir": { // le panier à linge, et ses bottes de quand elle était petite
      const M = tr(null, [-1.14, 0, z], [0, 0.3, 0], 0.9); for (let i = 0; i < 3; i++) Y(L, [0, 0.1 + 0.16 * i, 0], [0.82 + 0.05 * i, 0.15, 0.62 + 0.05 * i], i % 2 ? "#C8904A" : "#E0B06A", "laine", M); for (const [x, y, c, r] of [[-0.14, 0.55, "#5AA0D8", 0.2], [0.16, 0.57, "#FFF6E0", -0.25], [0.0, 0.66, "#E8604A", 0.05]] as const) { B(L, [x, y, 0], [0.5, 0.12, 0.42], c, "tissu", M, [0.05, r, r * 0.5]); B(L, [x, y - 0.02, 0.2], [0.5, 0.06, 0.06], nuance(c, 0.85), "tissu", M, [0, r, r * 0.5]); }
      for (const [x, r, a] of [[1.0, 0.35, 0], [1.34, 0.1, 0.12]] as const) { const K = tr(null, [x, 0, z + 0.1], [0, r, a], 0.82); B(L, [0, 0.34, -0.06], [0.26, 0.5, 0.28], "#F2C230", "lisse", K); B(L, [0, 0.09, 0.08], [0.27, 0.17, 0.5], "#F2C230", "lisse", K); B(L, [0, 0.02, 0.08], [0.3, 0.05, 0.54], "#C22A20", "lisse", K); B(L, [0, 0.57, -0.06], [0.29, 0.06, 0.31], "#C22A20", "lisse", K); } break; }
    case "ecole": { for (const [x, c, d] of [[-0.75, "#3E8AC8", "#FFFFFF"], [0.75, "#E8604A", "#FFD24A"]] as const) { const M = tr(null, [x + 0.4, 0, z - 1.5 + 0.3 * Math.abs(x)], [-0.12, x * 0.4, 0]); B(L, [0, 0.32, 0], [0.62, 0.62, 0.3], c, "tissu", M); B(L, [0, 0.42, 0.17], [0.58, 0.36, 0.06], nuance(c, 1.18), "tissu", M); B(L, [0, 0.16, 0.18], [0.44, 0.2, 0.07], nuance(c, 0.85), "tissu", M); for (const q of [-1, 1]) B(L, [q * 0.18, 0.28, 0.21], [0.08, 0.1, 0.03], d, "metal", M); B(L, [0, 0.68, 0], [0.2, 0.07, 0.06], nuance(c, 0.7), "tissu", M); } break; }
  }
}
/** Où se tient la caméra (z) dans les plans où quelque chose dépasse devant nous. */
const ZC = { tire: 10.6, pieces: 8.8, sure: 10.5, ni: 10.3, part: 10.7, marche: 12.2, question: 10.5, suivait: 11, verre: 10, soir: 10, pas: 11.2, rattrape: 11.2, effet: 10, petite: 9.6, huit: 9.6, douze: 9.6, cas: 9.6, panier: 10.4, monsieur: 10.3, montre: 9.7, photo: 14.6 } as const;
const lac = (L: ListeO, p: V3, l: number, k: number): void => { if (k > 0.02) { Y(L, p, [l * k, 0.014, l * 0.7 * k], "#58B4E8", "lisse"); Y(L, [p[0] + l * 0.32 * k, p[1], p[2] + 0.12], [l * 0.5 * k, 0.013, l * 0.4 * k], "#6CC0F0", "lisse"); } };

// ------------------------------------------------------------------ Tout ce qui ne compte pas pour la physique
export function effets(d: Donnees, T: number, cam: Cam, ou0: string): ListeO {
  const L = liste(), e = E(d), ou = ou0 as Lieu, pl = planDe(d, T), b = bete(d, T), miniT = T >= MINI;
  if (ou === "etal" || ou === "allee" || ou === "rang") fete(L, miniT ? 1.3 : T, ou); if (ou === "etal") etalage(L, T, ou, miniT);
  if (!miniT && (ou !== "etal" || cam.pos[2] > 7)) devantNous(L, T, ou, ZC[pl as keyof typeof ZC] ?? 10);
  // la maladresse
  if (b) { if (b.tendue) etiree(L, b.tendue.a, b.tendue.b, miniT ? 0.02 : T, b.tendue.k, b.e); else maladresse(L, b.M, miniT ? 0.5 : T, b.e, b.o); }
  if (ou === "etal") { const m = pl === "tire" ? Math.exp(-Math.max(0, T - e.plop) / 0.1) * (T > e.plop ? 1 : 0) : 0; panier(L, tr(null, PANIER), 0, T, 1.02, m); if (miniT && Math.round(T) === 202) { etiquette(L, tr(null, [PANIER[0] + 0.02, PANIER[1] + 0.44, PANIER[2] + 0.62], [-0.1, 0, 0.03]), "MALADRESSE", 0.96); } }
  if (ou === "etalSoir") panier(L, tr(null, PANIER), 0.2 + Math.max(0, T - e.vendu) * 4, T, 1.02);
  switch (pl) {
    case "tire": { // l'élastique lâche : trois brins de laine, un éclat, la poussière du panier
      const u = T - e.clac; if (u > 0 && u < 0.5) for (let i = 0; i < 9; i++) { const a = i * 0.7, r = 0.3 + 2.4 * lisse(u / 0.5); B(L, [0.15 + Math.sin(a) * r, 1.05 + Math.cos(a) * r * 0.8, 1.05], [0.05, 0.26 * (1 - u * 1.9), 0.05], i % 2 ? "#FFE08A" : "#F2B21E", "laine", null, [0, 0, -a]); }
      const q = T - e.plop; if (q > 0 && q < 0.5) for (let i = 0; i < 12; i++) { const a = i * 0.52, r = 0.5 + 0.9 * lisse(q / 0.5); S(L, [PANIER[0] + Math.sin(a) * r, PANIER[1] + 0.5 + 0.35 * Math.sin(PI * q * 2) + 0.1 * alea(i), PANIER[2] + Math.cos(a) * r * 0.6], [0.12 * (1 - q * 1.8), 0.12 * (1 - q * 1.8), 0.12 * (1 - q * 1.8)], "#F2D28A", "laine"); } break; }
    case "pieces": {
      const mg = gens(d, T).find((a) => a.id === "margot"); if (mg) { const m = pt((mg.sq as Sq).coudeD, [0, -0.5, 0]); for (let i = 0; i < 4; i++) { const f = e.piece[i]; if (i < 3 ? T >= f : T >= f) continue; if (T < f - 0.26) continue; piece(L, tr(null, [m[0] + 0.03 * (i - 1) + 1.25 * chutePiece(T, f, 0.46), m[1] + 0.2 + 0.055 * i + chutePiece(T, f, 0.46), m[2]], [0.5 * Math.sin(T * 24 + i), 0.3, 0.6 * Math.cos(T * 21)])); }
        // la quatrième rebondit sur les autres, tombe et roule vers nous
        const u = T - e.roule; if (u > 0) { const h0 = 1.24, tb = 0.42, r = 0.17, xv = 0.75 * Math.min(u, tb) + 1.35 * (1 - Math.exp(-Math.max(0, u - tb) / 0.55)) * 0.55, zv = 0.9 * Math.min(u, tb) + 1.5 * (1 - Math.exp(-Math.max(0, u - tb) / 0.55)) * 0.55; const y = u < tb ? mel(h0, r, (u / tb) ** 2) + 0.5 * u * (1 - u / tb) : r + 0.2 * Math.abs(Math.sin((u - tb) * 11)) * Math.exp(-(u - tb) / 0.16); piece(L, tr(tr(null, [0.02 + xv, y, 1.02 + zv], [0, 0.7, 0]), [0, 0, 0], [0, 0, PI / 2]), 0.36); } } break; }
    case "marche": case "question": if (ou === "allee") feuilles(L, T, { c: [0, 3.2, 0.5], s: [7, 6, 9] }, 12, ["#A8C84E", "#8AB83E", "#E8D05A"], 0.6); break;
    case "etals": case "colere": case "retard": case "timidite": visiteurs(L, d, T, cam.pos); break;
    case "suivait": case "petite": case "huit": case "douze": case "cas": { const s = Number(ou[6]); feuilles(L, T, { c: [0, 3, 0.6], s: [8, 6, 5] }, s === 1 ? 8 : 22, [["#FFD0DE", "#FFE6EE", "#FFB4CC"], ["#F6F0C8", "#FFFFFF", "#F2E2A0"], ["#E8883A", "#C8502E", "#F2B23E"]][s], 0.55); break; }
    case "verre": { const u = T - e.verre, V0: V3 = [1.62, H_TAB, 0.62], k = borne(u / 0.24), a = u > 0 ? lisse(k) * (PI / 2) : 0, gl = u > 0.2 ? 0.34 * (1 - Math.exp(-(u - 0.2) / 0.25)) : 0; verre(L, tr(null, [V0[0] + 0.34 * lisse(k) + gl, V0[1] + 0.15 * Math.sin(a), V0[2] + 0.04], [0.0, 0, -a]), u > 0.05 ? 0 : 0.75, 1.15); if (u > 0) { gouttes(L, T, e.verre + 0.02, [V0[0] + 0.3, V0[1] + 0.35, V0[2]], { n: 46, v: 3.4, dir: [0.9, 0.75, 0.55], e: 0.1, sol: 0.02, duree: 0.2, c: "#6CC4F4" }); lac(L, [V0[0] + 0.75, H_TAB + 0.02, V0[2] - 0.1], 0.85, lisse(u / 0.4)); for (let i = 0; i < 9; i++) { const q = (T * 1.9 + alea(i)) % 1; if (u > 0.3 + 0.05 * i) S(L, [V0[0] + 0.5 + 0.09 * i, H_TAB - q * q * H_TAB, TABLE[2] + 0.74], [0.05, 0.12, 0.05], "#6CC4F4", "lisse"); } } assiette(L, tr(null, [2.5, H_TAB + 0.01, 0.0]), 0.68); assiette(L, tr(null, [1.62, H_TAB + 0.01, -0.22]), 0.62); break; }
    case "photo": { // l'éclair du photographe, puis la photo elle-même, avec son bord blanc
      const u = T - e.flash; if (u > -0.001 && u < 0.4) L.p.push({ m: repereEcran(cam, 1.2, 0.5, 0.5, 1.3, 1 / 1.9), tex: texLueur("blanc"), brut: 1.5, alpha: true, opac: Math.exp(-u / 0.09), dessus: true, additif: true }); const p = k01(T, e.flash + 0.06, e.flash + 0.26); if (p > 0.01) L.p.push({ m: repereEcran(cam, 1.3, 0.5, 0.5, mel(1.24, 1.0, p), 576 / 1024), tex: texPhoto(), brut: 1.0, alpha: true, opac: p, dessus: true }); break; }
    case "zverre": case "ztache": { const c = T_NETTE; for (const s of [-1, 1]) { assiette(L, tr(null, [s * 0.72, H_TAB + 0.014, c[2]]), 0.66); B(L, [s * 0.72 - 0.44, H_TAB + 0.024, c[2]], [0.05, 0.02, 0.5], "#D8E0E6", "metal"); B(L, [s * 0.72 + 0.44, H_TAB + 0.024, c[2]], [0.05, 0.02, 0.5], "#D8E0E6", "metal"); }
      const g = gens(d, T)[0], y = pl === "zverre" ? Math.max(H_TAB + 0.012, pt((g.sq as Sq).coudeD, [0, -0.5, 0])[1] - 0.26 + 0.0) : H_TAB + 0.012; verre(L, tr(null, [0, T > e.pose || pl === "ztache" ? H_TAB + 0.012 : y, -0.06]), 0.7, 1.1);
      if (pl === "ztache") { const a = pt((g.sq as Sq).coudeD, [0, -0.5, 0]); const C = tr(null, [a[0] + 0.06, a[1] + 0.02, a[2] + 0.06], [0, 0, -0.6 * (1 - k01(T, e.attrape, e.attrape + 0.2))]); Y(L, [0, 0.12, 0], [0.4, 0.44, 0.4], "#F6FAFB", "lisse", C); Y(L, [0, 0.36, 0], [0.3, 0.1, 0.3], "#8AAEC0", "lisse", C); S(L, [0.22, 0.3, 0], [0.16, 0.1, 0.14], "#F6FAFB", "lisse", C); const u = (T - e.goutte) / (e.attrape - e.goutte), bx0 = a[0] + 0.44; if (u > 0 && u < 1) S(L, [bx0 + 0.05, mel(a[1] + 0.14, H_TAB + 0.24, u * u), a[2] + 0.1], [0.11, 0.17, 0.11], "#C2281E", "lisse"); const t = pt((g.sq as Sq).coudeG, [0, -0.5, 0]); B(L, [t[0] - 0.04, t[1] + 0.09, t[2] + 0.05], [0.4, 0.06, 0.34], "#FFFFFF", "tissu", null, [0, 0.2, 0]); if (u >= 1) S(L, [t[0] - 0.08, t[1] + 0.125, t[2] + 0.08], [0.13, 0.02, 0.13], "#C2281E", "mat"); } break; }
    case "soir": case "poche": { assiette(L, tr(null, [2.45, H_TAB + 0.01, 0.1]), 0.66); if (pl === "poche" || T > e.avance + 0.85) assiette(L, tr(null, [1.36, H_TAB + 0.012, 0.48]), 0.66); cone(L); break; }
    case "filet": case "cling": {
      const a = assietteFolle(d, T); if (a) assiette(L, tr(a.M, [0, -0.02, 0]), 0.74); const o = 0.55 + 0.25 * k01(T, e.roule9 - 0.1, e.roule9 + 0.15); pq(L, [0.55, 0.05, 1.1], [3.6, 4.4], texRaiSol(), { r: [-PI / 2, 0, 0], alpha: true, additif: true, opac: o, brut: 1.0 }); pq(L, [0.78, 1.7, Z_PORTE + 0.14], [0.7, 3.5], texLueur("or"), { alpha: true, additif: true, opac: 0.6 });
      const u = T - e.cling; if (u > 0 && u < 0.45 && a) for (let i = 0; i < 3; i++) { const r = 0.45 + 2.0 * lisse(u / 0.45) + 0.16 * i; for (let k = 0; k < 14; k++) { const q = (k / 14) * 2 * PI; B(L, [a.p[0] + Math.sin(q) * r, 0.03, a.p[2] + Math.cos(q) * r], [0.2, 0.012, 0.03], "#FFE6A8", "lum", null, [0, q, 0], 1.0 * (1 - u / 0.45)); } } break; }
    case "ouvre": case "effet": case "gens": case "tienne": case "reprise": case "pas": case "rattrape": {
      const vol = pl === "effet"; if (pl === "ouvre") { for (let i = 0; i < 30; i++) { const x = (alea(i * 3) - 0.5) * 3.6, z = 0.9 + 1.9 * alea(i * 7); if (Math.abs(x) < 0.6 && z < 1.0) continue; tesson(L, tr(null, [x, 0.03, z], [0.1, i, 0]), i, 1.2); } } else tessons(L, d, T, vol);
      if (vol) { const h = huitieme(d, T), g = gens(d, T)[0], m = pt((g.sq as Sq).coudeG, [0, -0.5, 0]), pr = k01(T, e.retombe - 0.05, e.retombe + 0.04); const P: V3 = [mel(h.p[0], m[0], pr), mel(h.p[1], m[1] + 0.12, pr), mel(h.p[2], m[2] + 0.02, pr)]; assiette(L, tr(null, P, [mel(h.r[0], 0.18, pr), h.r[1], mel(h.r[2], 0, pr)]), 0.8); }
      else if (pl !== "ouvre") assiette(L, tr(null, [SOL_P[0] + 1.35, 0.012, SOL_P[2] + 0.95]), 0.74); if (pl !== "ouvre") cone(L); poussiere(L, T, { c: [0, 2.2, 0.8], s: [3.4, 3.6, 2.4] }, 34, "#FFE2A8", 1.2); break; }
    case "court": { const m = suit(trajets(d).court, T, EM).p; for (let i = 0; i < 8; i++) { const x = -3 + i * 0.8 + 0.5 * Math.sin(T * 2 + i); B(L, [x, 0.05 + 0.25 * Math.abs(Math.sin(T * 2.3 + i * 1.7)), m[2] - 1.5 + 2 * alea(i)], [0.24, 0.012, 0.17], ["#F2E8D0", "#E8C25A", "#E8A0A0"][i % 3], "papier", null, [T * 3 + i, i, T * 2]); } break; }
  }
  return L;
}
/** Le cône de lumière de la suspension du soir. */
function cone(L: ListeO): void { pq(L, [0.1, 2.35, -0.5], [5.2, 4.6], texCone(), { alpha: true, additif: true, opac: 0.6 }); pq(L, [0.1, 4.42, 0.24], [1.5, 1.5], texLueur("or"), { alpha: true, additif: true, opac: 0.28 }); }

// ------------------------------------------------------------------ Les héros qui ne sont pas des acteurs (contrôle de cadrage)
export function sujets(d: Donnees, T: number): Array<{ id: string; parle?: boolean; boites: Array<{ c: V3; h: V3 }> }> {
  const pl = planDe(d, T), b = bete(d, T);
  if ((pl === "coucou" || pl === "gauches") && b) { const c = pt(b.M, [0, 0.46 * b.e, 0]); return [{ id: "maladresse", boites: [{ c: [c[0], c[1] + 0.08, c[2]], h: [0.32, 0.2, 0.3] }, { c, h: [0.34, 0.3, 0.3] }, { c: [c[0], c[1] - 0.34, c[2]], h: [0.3, 0.1, 0.3] }] }]; }
  const h = RANG.h, z = RANG.z, q = (id: string, x: number, l: number, H: number): Array<{ id: string; boites: Array<{ c: V3; h: V3 }> }> => [{ id, boites: [{ c: [x, h + H * 0.72, z + 0.15], h: [l * 0.6, H * 0.28, 0.3] }, { c: [x, h + H * 0.3, z + 0.15], h: [l, H * 0.3, 0.35] }] }];
  if (pl === "colere") return q("colere", RANG.x[1] - 0.12, 0.6, 1.0); if (pl === "retard" && T > E(d).escargot + 0.6) return q("retard", RANG.x[2] - 0.65, 0.75, 1.2); if (pl === "timidite") return q("timidite", RANG.x[3], 0.6, 1.1);
  return [];
}
void devant; void lieuDe;
