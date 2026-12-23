/** « Règle n°26 » (combine) — les fils (jaune surtout), l'EFFET (tous les fils de la ville sautent en tire-bouchons), et ce qui vit autour : soupe, douche, saisons, souvenirs. PUR. */
import { eclats, gouttes, neige, nuance, poussiere, rai, vapeur } from "../atelier/decors";
import { bx, cy, liste, pq, sp, tube, type ListeO } from "../atelier/dessin";
import { texHaloChaud } from "../atelier/toile";
import { PI, alea, borne, k01, lisse, mel, pt, tr, type V3 } from "../fleurs/poses";
import { BAS_FILS, CHIEN_P, CORDE, H_FIL, acteurs, chienA, doigt, phaseCorde, sqDe, telDe } from "./acteurs";
import { BOUL, FEMME, MARI, POTE, TEL } from "./gens";
import { COULS, CUIS, E, JAUNE, seg, type Donnees, type Plan } from "./histoire";
import { CHEZ_PAPA, FEN_D } from "./lieux";
import { add, combine, courbe, dist, fil, filBarbe, helice, mv, pend, sortie } from "./objets";
import { texDuo, texSaison } from "./toile";

type Cam = { pos: V3; look: V3; fov: number };
/** Sortie du fil : la fenêtre entrouverte de la cuisine, puis la ville. */
const FEN_S: V3 = [CUIS.fen[0] + 0.18, 2.12, CUIS.z - 0.05];
const DEHORS: V3[] = [[2.5, 2.9, -5], [4.6, 4.4, -9.5], [3.0, 3.6, -14]];

// ------------------------------------------------------------------ Les fils de la rue
type Cable = { a: V3; b: V3; creux: number; c: string; g: number };
export const CABLES: Cable[] = Array.from({ length: 24 }, (_, i) => { const s = i % 2 ? 1 : -1, z = 4.2 - i * 1.75, dz = 5.5 * (alea(i * 7) - 0.5); return { a: [s * 5.5, 4.5 + 1.7 * alea(i * 3), z], b: [-s * 5.5, 4.4 + 1.9 * alea(i * 5 + 1), z + dz], creux: 0.5 + 0.55 * alea(i * 11), c: COULS[(i * 3) % 8], g: i }; });
/** Le fil jaune : de chez papa jusqu'au bout de la rue, de lampadaire en lampadaire. */
export const JAUNE_RUE: V3[] = courbe([[5.4, 3.2, CHEZ_PAPA[2] + 1.6], [3.75, 4.7, -1.5], [-0.6, 4.1, -4.6], [-3.75, 4.9, -9.4], [0.4, 4.2, -13], [3.75, 4.9, -17], [-0.6, 4.3, -21], [-3.75, 4.9, -25], [0.4, 4.4, -29], [3.75, 4.9, -33], [1.0, 5.4, -40], [-1.5, 7.5, -52]], 8);
/** L'effet : le fil se détache, se rétracte, bondit, et tourne en grand tire-bouchon au ralenti. `u` = secondes depuis qu'il a sauté. */
function saute(L: ListeO, P: V3[], c: string, u: number, g: number, r0 = 0.09): void {
  const a = P[0], b = P[P.length - 1], m = P[Math.floor(P.length / 2)], k = lisse(borne(u / 0.24)), l0 = dist(a, b), l = mel(l0, 3.3 + 1.2 * alea(g * 3), k) * (1 + 0.22 * Math.sin(u * 13) * Math.exp(-u / 0.3)), w = g * 2.4 + u * 0.5;
  const haut = 5.6 * (1 - Math.exp(-u / 0.5)) - 0.36 * u * u, lat = 1.5 * (1 - Math.exp(-u / 0.7)), C: V3 = [m[0] * mel(1, 0.75, k) + Math.cos(w) * lat, m[1] + haut * (0.75 + 0.5 * alea(g * 5)), m[2] + Math.sin(w) * lat];
  const t = 0.45 + 0.55 * Math.sin(g * 1.9 + u * 0.8), D: V3 = [Math.sin(t) * Math.cos(w), Math.cos(t), Math.sin(t) * Math.sin(w)], A = mv(a, [C[0] - D[0] * l / 2, C[1] - D[1] * l / 2, C[2] - D[2] * l / 2], k), Z = mv(b, [C[0] + D[0] * l / 2, C[1] + D[1] * l / 2, C[2] + D[2] * l / 2], k);
  const flex = 0.5 * Math.sin(u * 2.2 + g), M: V3 = [mel(m[0], C[0], k) + flex * k, mel(m[1], C[1], k), mel(m[2], C[2], k)]; helice(L, courbe([A, M, Z], 6), mel(5, 7, alea(g * 7)), mel(r0, 0.42 + 0.14 * alea(g), k) * (1 + 0.2 * Math.sin(u * 11) * Math.exp(-u / 0.35)), mel(0.07, 0.115, k), c, g + u * 4.2, 11);
}
/** Instant où saute le fil `g` (la vague part des deux frères et descend la rue). */
const depart = (d: Donnees, z: number, g: number) => E(d).trois + 0.42 + 0.018 * Math.abs(z - 0.5) + 0.05 * alea(g * 13);
const DEVANT_VIDE: Partial<Record<Plan, [number, number]>> = { regle: [-4.6, 9], raccroche: [-14.4, -1], oublie: [-14.4, -1], nez: [-13.5, -2.5], bonjour: [-13.5, -2.5], bon: [1.4, 9], ensemble: [1.4, 9], trois: [1.4, 9], calin: [1.4, 9] };
function filsRue(L: ListeO, d: Donnees, T: number, nuit = false): void {
  const s = seg(d, T), v = DEVANT_VIDE[s];
  for (const q of CABLES) { if (s === "allo" && q.g % 3) continue; if (v && q.a[2] > v[0] && q.a[2] < v[1] && !(s === "calin")) continue; const P = pend(q.a, q.b, q.creux, 9, T, 0.12, q.g), u = T - depart(d, q.a[2], q.g); if (u > 0) saute(L, P, q.c, u, q.g); else fil(L, P, { r: 0.085, pas: 0.17, c: nuit ? nuance(q.c, 0.62) : q.c }); }
  const uj = T - depart(d, -1, 77); if (uj > 0) for (let i = 0; i < 4; i++) saute(L, JAUNE_RUE.slice(i * 20, i * 20 + 14), JAUNE, uj - 0.08 * i > 0 ? uj - 0.08 * i : 0, 40 + i, 0.1); else if (s === "regle") fil(L, JAUNE_RUE.slice(20), { r: 0.1, pas: 0.18 }); // jamais devant le panneau
  else if (!(s === "raccroche" || s === "oublie")) fil(L, JAUNE_RUE, { r: 0.1, pas: 0.18 });
  else fil(L, JAUNE_RUE.slice(40), { r: 0.1, pas: 0.18 });
}
/** Fils qui traînent par terre, au premier plan : « Y'a des fils partout ». Ils sautent avec les autres. */
const AU_SOL: Partial<Record<Plan, V3[][]>> = (() => {
  const large = (z: number, g: number): V3[] => [-5.3, -3, -1, 1.1, 3.1, 5.3].map((x, i) => [x, 0.09, z + 0.42 * Math.sin(i * 1.7 + g)] as V3), long = (x: number, g: number): V3[] => [-14, -11.4, -9.2, -7, -4.8, -2].map((z, i) => [x + 0.34 * Math.sin(i * 1.9 + g), 0.09, z] as V3);
  const A = [large(-9.7, 1), large(-8.4, 3), large(-7.3, 5)], B = [long(0.9, 1), long(-0.3, 4), long(-1.4, 2)], C = [large(2.9, 2), large(4.1, 5), large(5.3, 3)]; return { raccroche: A, oublie: A, nez: B, bonjour: B, bon: C, ensemble: C, trois: C, temps: C, calin: C };
})();
function filsSol(L: ListeO, d: Donnees, T: number): void {
  (AU_SOL[seg(d, T)] ?? []).forEach((Q, i) => { const c = COULS[(i * 3 + 2) % 8], P = courbe(Q, 6), u = T - depart(d, Q[2][2], 90 + i); if (u <= 0) return fil(L, P, { r: 0.075, pas: 0.13, c });
    // au premier plan, ils se cassent en petits ressorts qui rebondissent au ras du sol, bien plus bas que les visages
    for (let j = 0; j < 3; j++) { const g = i * 3 + j, k = lisse(borne(u / 0.2)), q = P[Math.round((0.33 + 0.17 * j) * (P.length - 1))], w = 0.9 + 0.25 * alea(g * 3), y = 0.2 + 0.62 * Math.abs(Math.sin(PI * (u / w + 0.02))) * Math.exp(-u / 1.8), a = g * 1.3 + u * (0.7 + 0.4 * alea(g)), l = mel(1.5, 0.62, k), X = q[0] + (q[0] > 0 ? 0.3 : -0.3) * (1 - Math.exp(-u / 0.6)); helice(L, [[X - l * Math.cos(a), y, q[2] - l * 0.5 * Math.sin(a)], [X, y + 0.12 * Math.sin(u * 5 + g), q[2]], [X + l * Math.cos(a), y, q[2] + l * 0.5 * Math.sin(a)]], 4.5, mel(0.09, 0.17, k), 0.07, c, g + u * 3, 11); }
  });
}
/** Du combiné de chaque habitant jusqu'aux fils d'en haut. */
function filsGens(L: ListeO, d: Donnees, T: number): void {
  for (const a of acteurs(d, T)) { const t = TEL.get(a); if (!t || ["papa", "tonton", "bilal", "femme", "mari", "boulanger", "pote"].includes(a.id)) continue; const o = sortie(t.M), g = Number(a.id.replace(/\D/g, "") || 9), h: V3 = [a.p[0] + (a.p[0] > 0 ? 1.7 : -1.7), 4.7, a.p[2] - 0.5], P = courbe([o, [mel(o[0], a.p[0] + Math.sign(a.p[0] || 1) * 0.75, 0.7), 1.05 + 0.05 * Math.sin(T * 2 + g), a.p[2] + 0.25], h], 7), u = T - depart(d, a.p[2], g + 50); if (u > 0) saute(L, P, t.c, u, g + 50); else fil(L, P, { r: 0.06, pas: 0.095, c: t.c }); }
}

// ------------------------------------------------------------------ Le fil jaune, lieu par lieu
function filCuisine(L: ListeO, d: Donnees, T: number): void {
  const s = seg(d, T), qui = s === "frere" ? "tonton" : s === "savais" || s === "truc" ? "bilal" : "papa", t = telDe(d, T, qui), sq = sqDe(d, T, qui); if (!t || !sq) return; const bal = 0.04 * Math.sin(T * 2.4);
  if (qui === "papa" && s !== "nuit") { const P = filBarbe(sq.tete, t.M), z = P[P.length - 1]; fil(L, P, { r: 0.05, pas: 0.068 }); const bas: V3[] = s === "debout" || s === "oreille" ? [z, add(z, [0.42, -0.5 + bal, 0.12]), [1.5, 0.95 + bal, -0.95], [1.95, 1.62, -1.75], FEN_S] : [z, add(z, [0.3, -0.12, 0.05]), [1.75, 1.0 + bal, 0.1], [2.2, 1.35, -1.55], FEN_S]; fil(L, courbe([...bas, ...DEHORS], 7), { r: 0.06, pas: 0.09 }); return; }
  if (s === "truc") { const q = acteurs(d, T).find((a) => a.id === "bilal")!, D = add(doigt(T, q.p, q.ry), [0.0, 0.1, 0.1]), o = sortie(t.M); fil(L, courbe([o, [mel(o[0], D[0], 0.5) + 0.22, 1.05, mel(o[2], D[2], 0.6)], add(D, [0.2, -0.12, 0])], 7), { r: 0.055, pas: 0.08 }); helice(L, [add(D, [0.14, -0.06, 0]), add(D, [-0.12, 0.06, 0.02])], 4, 0.115, 0.06, JAUNE, T * 1.5, 10); fil(L, courbe([add(D, [-0.12, 0.02, 0]), [0.2, 0.75 + bal, 1.0], [1.2, 0.5, -0.1], [1.95, 1.62, -1.75], FEN_S, ...DEHORS], 7), { r: 0.06, pas: 0.09 }); return; }
  const o = sortie(t.M), P: V3[] = s === "savais" ? [o, add(o, [0.35, -0.8, 0.1]), [-0.9, 0.35 + bal, 0.2], [0.8, 0.3, -0.9], [1.9, 1.55, -1.75], FEN_S] : s === "nuit" ? [o, add(o, [0.3, -0.75, 0.1]), [1.2, 0.5 + bal, -0.7], [1.95, 1.62, -1.75], FEN_S] : [o, add(o, [-0.24, -0.75, 0.15]), [-0.1, 0.62 + bal, 0.35], [1.0, 0.42, -0.4], [1.95, 1.62, -1.75], FEN_S]; fil(L, courbe([...P, ...DEHORS], 7), { r: 0.06, pas: 0.09 });
}

// ------------------------------------------------------------------ Petites scènes
/** Bol de soupe : là où le micro du combiné vient tremper. */
export function bol(d: Donnees): V3 { const e = E(d), t = telDe(d, e.trempe + 0.02, "papa"); if (!t) return [0.4, 1.18, 0.5]; const p = pt(t.M, [0, -0.42, 0.02]); return [p[0] - 0.06, 1.18, Math.max(0.3, p[2] + 0.12)]; }
/** Ce que voit la fenêtre des deux frères : les saisons passent, en fondu. */
function saisons(L: ListeO, d: Donnees, T: number): void {
  const e = E(d), x = (T - e.c.gueule) * 1.28, i = Math.floor(x), u = lisse(borne((x - i - 0.45) / 0.55)); for (const s of [-1, 1]) { const p: V3 = [s * FEN_D[0], FEN_D[1], FEN_D[2]]; pq(L, p, [1.25, 1.35], texSaison((((i % 4) + 4) % 4) as 0 | 1 | 2 | 3), { brut: 0.86 }); if (u > 0.02) pq(L, add(p, [0, 0, 0.006]), [1.25, 1.35], texSaison(((i + 1) % 4) as 0 | 1 | 2 | 3), { brut: 0.86, alpha: true, opac: Math.round(u * 12) / 12 });
    for (const q of [-0.66, 0, 0.66]) bx(L, [p[0] + q, p[1], p[2] + 0.05], [0.08, 1.5, 0.1], "#FFF8EA", "bois", undefined, null, undefined, false); for (const q of [-0.72, 0.12, 0.72]) bx(L, [p[0], p[1] + q, p[2] + 0.05], [1.42, 0.08, 0.1], "#FFF8EA", "bois", undefined, null, undefined, false); bx(L, [p[0], p[1] - 0.8, p[2] + 0.14], [1.6, 0.08, 0.32], "#FFF8EA", "bois", undefined, null, undefined, false); }
  // dehors, au-dessus du toit : pétales, feuilles ou flocons selon la saison
  const C = [["#FFB6D0", "#FFD8E6"], ["#FFE680", "#FFF6C0"], ["#F08A2A", "#D85A22"], ["#FFFFFF", "#EAF2FF"]][((i % 4) + 4) % 4]; for (let k = 0; k < 46; k++) { const v = 0.8 + 0.7 * alea(k), y = 9.5 - ((T * v * 1.6 + 9.5 * alea(k * 3)) % 9.5), X = -5 + 10 * alea(k * 7) + 0.4 * Math.sin(T * 1.6 + k); if (Math.abs(X) < 3.1 && y < 6.6) continue; bx(L, [X, y, -2.2 + 3.6 * alea(k * 11)], [0.14, 0.14, 0.03], C[k % 2], "mat", [T * 1.5 + k, k, T + k], null, undefined, false); }
}
/** Bulle de souvenir au-dessus du pote : lui et le boulanger ; le boulanger s'efface, puis la bulle se vide. */
function souvenir(L: ListeO, d: Donnees, T: number, cam: Cam): void {
  const e = E(d), h = sqDe(d, T, "pote"); if (!h) return; const t = pt(h.tete, [0, 0.95, 0]), a = k01(T, e.nez + 0.12, e.nez + 0.42), k = k01(T, e.vide - 0.45, e.vide + 0.45), f = 1 - k01(T, e.vide + 0.75, e.vide + 1.0); if (a * f < 0.02) return; const ry = Math.atan2(cam.pos[0] - t[0], cam.pos[2] - t[2]), q = a * f * (1 + 0.03 * Math.sin(T * 5)), C: V3 = [t[0] - 0.15, t[1] + 1.05, t[2] - 0.42], M = tr(null, C, [0, ry, 0.02 * Math.sin(T * 2)], q * 0.94);
  sp(L, [0, 0, -0.12], [2.1, 1.75, 0.16], "#FFFFFF", "sans", undefined, M); for (const [x, y, r] of [[-0.86, 0.3, 0.7], [0.86, 0.3, 0.7], [-0.7, -0.44, 0.66], [0.72, -0.42, 0.66], [0, 0.66, 0.8], [0, -0.62, 0.72]] as Array<[number, number, number]>) sp(L, [x, y, -0.12], [r, r, 0.14], "#FFFFFF", "sans", undefined, M);
  pq(L, [0, 0, 0.0], [1.42, 1.2], texDuo("boul", { peau: BOUL.peau, poil: BOUL.poil, haut: "#FFFFFF", toque: true }, { peau: POTE.peau, poil: POTE.poil, haut: POTE.haut }, "#FFE0B0", k), { M, brut: 1 }); for (const [i, r] of [[0, 0.24], [1, 0.15]] as Array<[number, number]>) sp(L, mv(add(t, [0, 0.02, 0]), C, 0.24 - 0.13 * i), [r * q, r * q, r * q], "#FFFFFF", "sans");
}
export const PHOTO: V3 = [0, 4.35, -13.7];
/** La grande photo du couple : lui pâlit quand elle l'oublie. */
export function photoCouple(L: ListeO, d: Donnees, T: number): void {
  const e = E(d), k = k01(T, e.oublie, e.oublie + 1.0), [x, y, z] = PHOTO; for (const s of [-1, 1]) bx(L, [x + s * 0.95, y / 2 + 0.3, z - 0.1], [0.16, y + 1.2, 0.14], "#6A4A30", "bois", undefined, null, undefined, "poteau"); bx(L, [x, y, z - 0.04], [2.5, 2.16, 0.12], "#D8A83A", "bois", undefined, null, undefined, false); bx(L, [x, y, z + 0.01], [2.3, 1.98, 0.06], "#FFF8EA", "papier", undefined, null, undefined, false);
  pq(L, [x, y, z + 0.05], [2.16, 1.85], texDuo("couple", { peau: MARI.peau, poil: MARI.poil, haut: MARI.haut }, { peau: FEMME.peau, poil: FEMME.poil, haut: FEMME.haut, long: true }, "#BFE4F6", k, "NOUS DEUX"), { brut: 0.95 }); bx(L, [x, y + 1.2, z], [2.7, 0.24, 0.5], "#FFFFFF", "neige", undefined, null, undefined, false);
}
function halo(L: ListeO, p: V3, r: number, cam: Cam, o: number): void { L.p.push({ m: tr(null, p, [0, Math.atan2(cam.pos[0] - p[0], cam.pos[2] - p[2]), 0], [r, r, 1]), tex: texHaloChaud(), alpha: true, additif: true, opac: Math.round(o * 20) / 20, brut: 1 }); }

/** Petit plateau de la miniature 2, loin sous la ville (aucun plan ne le voit) : dans le noir, un combiné énorme, et quelqu'un dans l'écouteur. */
export const OEIL: V3 = [0, -60, 0];
function oeil(L: ListeO, T: number): void {
  const [x, y, z] = OEIL, k = 5, M = tr(null, [x + 0.95, y - 1.55, z], [0, -0.06, 0.55], k), F = false as const; bx(L, [x, y, z - 5], [40, 40, 0.4], "#060918", "sans", undefined, null, undefined, F); combine(L, M, JAUNE);
  const C = tr(M, [0, 0.36, 0.1], [0, 0, -0.55]); cy(L, [0, 0, 0.012], [0.25, 0.02, 0.25], "#120A08", "mat", [PI / 2, 0, 0], C, undefined, F); sp(L, [0, 0.0, 0.01], [0.2, 0.18, 0.09], "#FFFDF6", "lisse", undefined, C); sp(L, [0.0, -0.004, 0.047], [0.094, 0.1, 0.03], "#7A4422", "lisse", undefined, C); sp(L, [0.0, -0.004, 0.058], [0.056, 0.062, 0.02], "#140C0A", "lisse", undefined, C); sp(L, [-0.018, 0.02, 0.067], [0.02, 0.02, 0.01], "#FFFFFF", "sans", undefined, C);
  for (const s of [1]) { bx(L, [0, s * 0.092, 0.034], [0.22, 0.05, 0.07], "#C89068", "peau", [0.35, 0, 0.12], C, undefined, F); bx(L, [0, 0.122, 0.06], [0.17, 0.028, 0.03], "#2A1A14", "laine", [0, 0, 0.2], C, undefined, F); }
  // quatre doigts qui s'accrochent au bord de l'écouteur
  for (let i = 0; i < 4; i++) { const q = tr(C, [-0.072 + 0.048 * i, -0.118 - 0.012 * Math.abs(i - 1.5), 0.03]); bx(L, [0, 0.012, 0.012], [0.042, 0.075, 0.045], "#D8A078", "peau", [-0.3, 0, 0], q, undefined, F); bx(L, [0, -0.042, 0.018], [0.041, 0.055, 0.042], "#D09870", "peau", [0.35, 0, 0], q, undefined, F); }
  const o = pt(M, [0, -0.45, -0.04]); fil(L, courbe([o, [o[0] - 0.5, o[1] - 0.7, z + 0.5], [x - 0.2, y - 3.0, z + 0.9], [x - 1.6, y - 2.1, z + 0.2], [x - 3.2, y - 2.6, z - 0.4]], 8), { r: 0.26, pas: 0.36 }); void T;
}
export function effets(d: Donnees, T: number, cam: Cam, ou: string): ListeO {
  const L = liste(), e = E(d), s = seg(d, T), u = T - e.c[s], P = (id: string) => sqDe(d, T, id);
  if (ou.startsWith("cuisine")) {
    if (!["abonne", "question"].includes(s)) filCuisine(L, d, T); else { fil(L, courbe([...FILS_REPOS, FEN_S, ...DEHORS], 6), { r: 0.06, pas: 0.09 }); }
    for (let i = 0; i < 5; i++) fil(L, pend([-8, 4.0 + 0.7 * i, -8.5 - i * 0.7], [9, 3.2 + 0.9 * alea(i * 3) + 0.5 * i, -9 - i * 0.4], 0.6, 8, T, 0.1, i), { r: 0.085, pas: 0.16, c: ou === "cuisine-nuit" ? nuance(COULS[(i * 3) % 8], 0.5) : COULS[(i * 3) % 8] });
    if (ou === "cuisine") poussiere(L, T, { c: [0.6, 2.2, -0.6], s: [4, 3, 2.6] }, 26); else { rai(L, [1.55, 3.0, -2.4], [0.6, 0.05, 0.6], 1.5, cam.pos, 0.1); }
  }
  switch (s) {
    case "debout": case "oreille": { const h = P("papa"); if (h) { const g = (T * 0.72 + 0.35) % 1, r = 0.12 + 0.3 * Math.sin(PI * borne(g * 1.02)); const b = pt(h.tete, [-0.13, 0.27 - r * 0.2, 0.47 + r * 0.42]); sp(L, b, [r, r, r], "#CFF0FF", "verre"); sp(L, add(b, [-r * 0.2, r * 0.22, r * 0.36]), [r * 0.16, r * 0.16, r * 0.1], "#FFFFFF", "sans"); } return L; }
    case "douche": {
      for (let i = 0; i < 64; i++) { const v = (T * 2.6 + alea(i * 3)) % 1, x = 0.1 + 0.5 * (alea(i * 7) - 0.5) * (1 + v * 1.5), z = -0.7 + 0.5 * (alea(i * 11) - 0.5) * (1 + v); bx(L, [x, 4.32 - 3.3 * v, z], [0.022, 0.3, 0.022], "#E4F6FF", "sans", undefined, null, undefined, false); } const h = P("papa"); if (h) for (let i = 0; i < 10; i++) { const a = i * 0.63, w = (T * 3 + alea(i)) % 1; sp(L, pt(h.tete, [Math.cos(a) * (0.4 + 0.4 * w), 1.0 + 0.4 * w - 0.7 * w * w, Math.sin(a) * (0.4 + 0.4 * w)]), [0.07, 0.07, 0.07], "#E4F6FF", "sans"); }
      vapeur(L, [0, 1.1, -0.2], T, cam.pos, { n: 9, h: 2.6, r: 0.9, force: 0.3 }); for (let i = 0; i < 9; i++) { const v = (T * 0.3 + alea(i * 5)) % 1; sp(L, [-1.3 + 2.6 * alea(i * 3) + 0.1 * Math.sin(T * 2 + i), 1.0 + 2.4 * v, 0.1 + 0.4 * alea(i)], [0.16, 0.16, 0.16], "#D8F2FF", "verre"); }
      const t = telDe(d, T, "papa"); if (t) { sp(L, [0, -0.02, -0.02], [0.52, 1.16, 0.52], "#E8F8FF", "verre", undefined, t.M); for (let i = 0; i < 4; i++) bx(L, [0.1 * Math.cos(i * 1.6), 0.6, 0.1 * Math.sin(i * 1.6)], [0.1, 0.2, 0.03], "#D8F0FA", "verre", [0.4 * Math.sin(i), i, 0], t.M, undefined, false); cy(L, [0, 0.52, 0], [0.13, 0.05, 0.13], "#D8322A", "mat", undefined, t.M, undefined, false); const o = sortie(t.M); fil(L, courbe([o, add(o, [0.35, -0.5, 0.35]), [1.35, 1.35 + 0.03 * Math.sin(T * 3), 0.25], [2.1, 2.8, 0.3], [2.9, 4.6, 0.6]], 7), { r: 0.06, pas: 0.09 }); } return L;
    }
    case "mange": {
      const t = telDe(d, T, "papa"), b = bol(d), z = k01(T, e.trempe - 0.05, e.trempe + 0.1); vapeur(L, [b[0], 1.5, b[2]], T, cam.pos, { n: 7, h: 1.6, r: 0.5, force: 0.32 }); gouttes(L, T, e.trempe, [b[0], 1.42, b[2]], { n: 26, v: 2.6, c: "#F08A2A", e: 0.12, sol: 1.2, g: 9, duree: 0.9 }); eclats(L, T, e.trempe, [b[0], 1.42, b[2]], { n: 10, v: 2.2, c: ["#F0A03A", "#E8762A"], e: 0.09, sol: 1.2 }); if (z > 0) for (let i = 0; i < 2; i++) { const w = borne((T - e.trempe) * 1.6 - i * 0.3); if (w > 0 && w < 1) cy(L, [b[0], 1.445 + 0.002 * i, b[2]], [0.3 + 0.5 * w, 0.01, 0.3 + 0.5 * w], "#FFC06A", "lisse", undefined, null, undefined, false); }
      if (t) { const o = sortie(t.M); fil(L, courbe([o, add(o, [0.5, -0.02, 0.05]), [1.5, 1.25, 0.2], [2.0, 2.0, -0.8], [2.95, 3.6, -0.9]], 7), { r: 0.06, pas: 0.09 }); } return L;
    }
    case "dort": { const t = telDe(d, T, "papa"); if (t) { const o = sortie(t.M); fil(L, courbe([o, add(o, [0.35, 0.04, 0.35]), [1.05, 1.15, 0.5], [1.5, 0.3, 0.2], [2.3, 1.6, -1.2], [2.1, 2.5, -1.8]], 7), { r: 0.06, pas: 0.09 }); } for (let i = 0; i < 3; i++) { const v = (T * 0.55 + i / 3) % 1, z: V3 = [-0.75 - 0.4 * v, 2.0 + 1.6 * v, -0.9], q = 0.2 + 0.22 * v, c = "#FFF6D0"; for (const [x, y, l, r] of [[0, 0.5, 1, 0], [0, 0, 1.28, 0.78], [0, -0.5, 1, 0]] as Array<[number, number, number, number]>) bx(L, [z[0] + x * q, z[1] + y * q, z[2]], [l * q, 0.05, 0.05], c, "sans", [0, 0, r], null, undefined, false); } return L; }
    case "ne": { const t = telDe(d, T, "papa"), h = P("papa"); if (t && h) { const o = sortie(t.M); fil(L, courbe([o, add(o, [0.12, -0.5, 0.2]), [0.62, 0.7 + 0.04 * Math.sin(T * 3), 0.35], [1.4, 0.4, 0.1], [2.5, 1.6, -1.3], [2.75, 3.0, -1.75]], 7), { r: 0.06, pas: 0.09 }); } poussiere(L, T, { c: [0, 2.4, 0], s: [4, 3, 2] }, 22, "#FFF6E0"); return L; }
    case "sonne": case "la": {
      const b: V3 = [0, 4.18, -1.2], v = Math.max(T > e.sonne ? Math.exp(-(T - e.sonne) / 0.35) : 0, T > e.sonne2 ? Math.exp(-(T - e.sonne2) / 0.35) : 0) * (s === "sonne" ? 1 : 0), a = 0.5 * v * Math.sin(T * 60), M = tr(null, b, [0, 0, a]); cy(L, [0, 0, 0], [0.5, 0.34, 0.5], "#F2C040", "metal", undefined, M, undefined, false); sp(L, [0, 0.17, 0], [0.5, 0.34, 0.5], "#F2C040", "metal", undefined, M); cy(L, [0, -0.17, 0], [0.62, 0.06, 0.62], "#D8A020", "metal", undefined, M, undefined, false); sp(L, [0.2 * Math.sin(T * 60) * v, -0.24, 0], [0.13, 0.13, 0.13], "#8A5A1A", "metal", undefined, M); bx(L, [b[0], b[1] + 0.42, b[2] - 0.08], [0.1, 0.3, 0.2], "#6A4228", "bois", undefined, null, undefined, false); tube(L, b, [0, 3.95, -1.3], 0.02, "#6A4228"); if (v > 0.12) for (const q of [-1, 1]) for (let i = 0; i < 3; i++) bx(L, [q * (0.55 + 0.13 * i + 0.2 * (1 - v)), 4.2 + 0.0 * i, -1.1], [0.05, 0.22 + 0.14 * i, 0.03], "#FFF2C0", "sans", [0, 0, -q * 0.15], null, undefined, false);
      const t = telDe(d, T, "papa"), h = P("papa"); if (t && h) { const B = filBarbe(h.tete, t.M), z = B[B.length - 1]; fil(L, B, { r: 0.05, pas: 0.068 }); fil(L, courbe([z, add(z, [-0.1, -0.7, 0.3]), [-2.0, 0.12, 1.9], [-3.2, 0.1, 2.6]], 7), { r: 0.06, pas: 0.09 }); }
      const o = telDe(d, T, "tonton"); if (o) { const q = sortie(o.M), f = 0.03 * Math.sin(T * 2.4); fil(L, courbe([q, add(q, [-0.35, -0.9, 0.1]), [-0.75, 0.1, -3.6], [1.4, 0.1 + f, -5.0], [-2.2, 0.12, -6.6], [2.8, 0.12, -8.4], [-1.6, 0.6, -9.8], [-3.0, 3.6, -11.2], [2.6, 4.9 + f, -11.0], [6.5, 5.4, -11.4]], 8), { r: 0.085, pas: 0.13 }); }
      if (s === "la") neige(L, T, { c: [0, 2.6, -5], s: [7, 5.4, 5.5] }, 70, 0.8); for (let i = 0; i < 4; i++) fil(L, pend([-12, 4.6 + 0.6 * i, -10 - 0.4 * i], [12, 4.2 + 0.8 * i, -9.6 - 0.5 * i], 0.5, 9, T, 0.1, i), { r: 0.085, pas: 0.17, c: COULS[(i * 3 + 1) % 8] }); return L;
    }
    case "coupe": case "pates": {
      const a = telDe(d, T, s === "coupe" ? "bilal" : "tonton"), b = telDe(d, T, s === "coupe" ? "tonton" : "bilal"); if (!a || !b) return L; const p = sortie(a.M), q = sortie(b.M), f = 0.05 * Math.sin(T * 1.8), C = courbe([p, add(p, [0.3, -0.75, 0.2]), [-0.35, 0.55 + f, 2.4], [0.34, 0.95, 3.32], [0.95, 1.3 + f, 1.4], [1.2, 1.0 + f, -1.6], [1.5, 0.5 + f, -5.0], add(q, [-0.45, -1.0, 1.0]), q], 9); fil(L, C, { r: 0.065, pas: 0.095 });
      const t0 = s === "coupe" ? [e.sursaut + 0.25, e.c.coupe + 1.4, e.toi] : [e.dimanche, e.dimanche + 0.8, e.pates], inv = s === "coupe" ? [1, 0, 0] : [1, 1, 1]; t0.forEach((x, i) => { const w = (T - x) / 0.6; if (w > 0 && w < 1) { const c = C[Math.min(C.length - 1, Math.floor((inv[i] ? 1 - w : w) * C.length))]; sp(L, c, [0.17, 0.17, 0.17], "#FFF2B0", "lum", undefined, null, 1.6); halo(L, c, 0.9, cam, 0.6); } }); neige(L, T, { c: [3, 4, -6], s: [8, 8, 8] }, 60, 0.6); return L;
    }
    case "gueule": case "aucun": { saisons(L, d, T); const a = telDe(d, T, "papa"), b = telDe(d, T, "tonton"); if (a && b) { const p = sortie(a.M), q = sortie(b.M), f = 0.03 * Math.sin(T * 1.6); fil(L, courbe([p, add(p, [0.05, -0.9, 0.3]), [-0.42, 0.42 + f, 1.4], [0, 0.72 + f, 2.34], [0.42, 0.42 + f, 1.4], add(q, [-0.05, -0.9, 0.3]), q], 9), { r: 0.055, pas: 0.082 }); } return L; }
  }
  if (ou.startsWith("rue")) {
    const nuit = ou === "rue-nuit"; filsRue(L, d, T, nuit); filsSol(L, d, T); filsGens(L, d, T);
    if (s === "allo") { const v = lisse(borne((T - e.file + 0.1) / (e.c.coupe - e.file + 0.1))); for (let i = 0; i < 9; i++) { const j = Math.floor(borne(v * 1.02 - i * 0.012) * (JAUNE_RUE.length - 1) * 1), p = JAUNE_RUE[j], r = 0.34 - 0.03 * i; sp(L, p, [r, r, r], "#FFF0B0", "lum", undefined, null, 1.7); if (i < 3) halo(L, p, 2.4 - 0.5 * i, cam, 0.7); } if (cam.pos[1] > -20) neige(L, T, { c: [cam.pos[0], cam.pos[1], cam.pos[2] - 6], s: [9, 7, 9] }, 70, 0.7); oeil(L, T); }
    if (s === "nez" || s === "bonjour") { const a = telDe(d, T, "boulanger"), b = telDe(d, T, "pote"); if (a && b && s === "nez") { const p = sortie(a.M), q = sortie(b.M); fil(L, courbe([p, [3.0, 0.9, -9.2], [2.75, 0.32 + 0.04 * Math.sin(T * 3), -7.9], [2.9, 0.8, -7.0], q], 9), { r: 0.06, pas: 0.09, c: "#37B45A" }); souvenir(L, d, T, cam); } if (s === "nez") for (let i = 0; i < 4; i++) { const w = (T - e.nez) / 0.4; if (w > 0 && w < 1) bx(L, [CAISSE_P[0], 1.65 + 0.3 * w, CAISSE_P[2] + (i - 1.5) * 0.22 * (1 + w)], [0.05, 0.24 * (1 - w), 0.05], "#FFF2C0", "sans", [0.4 * (i - 1.5), 0, 0], null, undefined, false); } }
    if (s === "raccroche" || s === "oublie") { const a = telDe(d, T, "mari"), b = telDe(d, T, "femme"); if (a && b) { const p = sortie(a.M), q = sortie(b.M), f = 0.03 * Math.sin(T * 2.2); fil(L, courbe([p, [1.3, 0.75, -11.5], [0.6, 0.22 + f, -11.1], [-0.8, 0.2 + f, -11.1], [-1.45, 0.8, -11.6], q], 9), { r: 0.058, pas: 0.085, c: "#E8413A" }); } }
    if (s === "pieds") {
      BAS_FILS.forEach(([z, c], i) => fil(L, pend([-5.2, 1.0, z - 0.3], [5.2, 0.9, z + 0.2], 0.0, 2).length ? courbe([[-5.3, 1.6, z - 0.4], [-3.4, H_FIL, z], [0, H_FIL - 0.02, z], [3.4, H_FIL, z], [5.3, 1.5, z + 0.4]], 7) : [], { r: 0.075, pas: 0.12, c }));
      const p = CORDE.p, a = phaseCorde(T) * PI * 2 - PI / 2, C: V3[] = []; for (let i = 0; i <= 14; i++) { const v = i / 14, q = Math.sin(PI * v); C.push([p[0] - 1.05 + 2.1 * v, 1.55 + 1.62 * q * Math.sin(a) + (1 - q) * 0.0 - (Math.sin(a) < 0 ? 0 : 0), p[2] + 1.35 * q * Math.cos(a)]); } fil(L, C.map((q) => [q[0], Math.max(0.09, q[1]), q[2]] as V3), { r: 0.06, pas: 0.09, c: "#FF8A2A" });
      const c = chienA(T, e.c.pieds), h: V3 = [CHIEN_P[0], 0.75, CHIEN_P[2]]; helice(L, [[h[0], 0.45, h[2]], [h[0], 1.25, h[2]]], 3 + Math.min(4, u * 1.2), 0.17, 0.09, "#24B8B0", -(T - e.c.pieds) * 3.6, 12); fil(L, [[h[0], 0.8, h[2]], [c.p[0], 0.85, c.p[2]]], { r: 0.06, pas: 0.09, c: "#24B8B0" }); fil(L, courbe([[h[0], 1.2, h[2]], [-3.4, 3.2, h[2] - 0.4], [-5.4, 4.4, h[2] - 0.8]], 6), { r: 0.06, pas: 0.09, c: "#24B8B0" });
    }
    if (["bon", "ensemble", "trois"].includes(s)) {
      const f = 0.03 * Math.sin(T * 1.9); for (const [id, c] of [["papa", 1], ["tonton", -1]] as Array<[string, number]>) { const t = telDe(d, T, id), h = P(id); if (!t || !h) continue; const saut = T - e.trois - 0.42; let A: V3[]; if (s === "bon" && id === "papa") { A = filBarbe(h.tete, t.M); fil(L, A, { r: 0.05, pas: 0.068 }); A = [A[A.length - 1]]; } else A = [sortie(t.M)]; const o = A[0], Q = courbe(c > 0 ? [o, add(o, [0.3, -0.75, 0.2]), [1.9, 0.15 + f, 0.9], [2.7, 0.12, -0.2], [4.4, 0.6, -0.3], [5.4, 2.4, -0.2]] : [o, add(o, [-0.3, -0.75, 0.2]), [-1.9, 0.15 + f, 0.9], [-2.6, 0.12, -1.2], [-1.2, 0.12, -3.0], [-3.75, 1.6, -4.8], [-3.75, 4.8, -9.4]], 8); if (saut > 0) saute(L, Q.slice(Math.floor(Q.length * 0.5)), JAUNE, saut, 60 + c, 0.09); // il s'envole sur le côté, jamais devant un visage
      else fil(L, Q, { r: 0.065, pas: 0.095 }); }
    }
    if (T > e.trois && ["trois", "temps", "calin"].includes(s)) {
      // la vague : un souffle d'air, puis des éclats de couleur qui retombent au ralenti
      const w = (T - e.trois - 0.3) / 0.7; if (w > 0 && w < 1) for (let i = 0; i < 54; i++) { const a = (i / 54) * PI * 2 + 0.3 * alea(i), r = (0.6 + 7 * w) * (0.82 + 0.3 * alea(i * 3)), q = (0.1 + 0.16 * alea(i * 7)) * (1 - w); sp(L, [r * Math.cos(a), 0.08 + 0.9 * alea(i * 5) * w * (1 - w), 0.8 + r * Math.sin(a)], [q, q * 0.7, q], "#FFFFFF", "neige"); }
      for (let i = 0; i < 110; i++) { const u0 = T - e.trois - 0.5 - 0.4 * alea(i * 3); if (u0 < 0) continue; const x = -5 + 10 * alea(i * 5), z = 3.5 - 17 * alea(i * 7), y = 4.6 + 3.8 * (1 - Math.exp(-u0 / 0.5)) - 0.75 * u0 - 0.16 * u0 * u0 + 1.4 * alea(i); if (y < 0.05) continue; bx(L, [x + 0.3 * Math.sin(T * 1.7 + i), y, z], [0.13, 0.13, 0.03], COULS[i % 8], "mat", [T * 2.2 + i, i, T * 1.7], null, undefined, false); }
    }
    if (["regle", "coup", "temps", "calin", "bon"].includes(s)) neige(L, T, { c: [cam.look[0], 3.2, cam.look[2] + 1], s: [9, 6.5, 11] }, 46, 0.7);
  }
  if (s === "abonne" || s === "question") vapeur(L, [0, 1.75, 0.95], T, cam.pos, { n: 8, h: 1.5, r: 0.6, force: 0.26 });
  if (s === "question") { const t = telDe(d, T, "bilal"); if (t) { const o = sortie(t.M); fil(L, courbe([o, add(o, [-0.25, -0.3, 0.05]), [-0.2, 0.75 + 0.03 * Math.sin(T * 2.3), 3.3], [0.75, 0.3, 3.7], [1.6, 0.1, 4.6]], 8), { r: 0.06, pas: 0.088, c: "#E8413A" }); } }
  if (s === "jamais") { const t = telDe(d, T, "papa"), k = k01(T, e.ecoute, e.ecoute + 0.3); if (t && k > 0.02) for (let i = 0; i < 3; i++) { const w = (T * 0.75 + i / 3) % 1, r = 0.16 + 0.34 * w; for (let j = 0; j < 5; j++) { const a = -0.75 + 0.375 * j; sp(L, pt(t.M, [0.0, 0.42 + r * Math.cos(a), -0.05 + r * Math.sin(a)]), [0.05 * (1 - w) * k, 0.05 * (1 - w) * k, 0.05 * (1 - w) * k], "#FFFFFF", "sans"); } } }
  return L;
}
export const CAISSE_P: V3 = [2.95, 0, -9.85];
/** Les deux combinés, raccrochés l'un à côté de l'autre sur leur petit oreiller. */
export const OREILLER: V3 = [-1.05, 1.18, 1.38];
const FILS_REPOS: V3[] = [[-1.3, 1.24, 1.2], [-1.85, 1.1, 0.95], [-2.3, 0.3, 0.2], [-1.6, 0.1, -1.0], [0.9, 0.12, -1.25], [2.0, 1.3, -1.6]];
