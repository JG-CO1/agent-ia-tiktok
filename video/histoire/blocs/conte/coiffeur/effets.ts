/** « Mon grand-père va chez le coiffeur tous les jours » (coiffeur-papi) — ce qui bouge sans être solide (mouche, buée, feuilles, éclats) et LES HISTOIRES : les mèches de lumière qui tombent d'un crâne chauve. */
import * as THREE from "three";
import { PI, alea, borne, fen, k01, lisse, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import { bx, chaise, cy, feuilles as feuillesMortes, fondre, gouttes, impacts, liste, pluie, porte, poussiere, pq, rai, repere, sp, suspension, tube, vapeur, type ListeO } from "./outils";
import { CASQUE_TABLE, CHAISES_V, DANSEUR, JEUNE_P, chaisePortee, crane, teteDe } from "./acteurs";
import { CHAISE, E, FAUT, FAUT_F, H, H_CH, LAMPE, NOUR_VITRE, PATERE, PORTE_X, VITRE_Z, mouche as volM, type Donnees } from "./histoire";
import { CAL, ETAGE, M_NOUR, M_PAPI, RUE_Z, chat, cuisineCote, cuisineFond, cuisineMeubles, siege } from "./lieux";
import { ORANGE, casque, eclat, mouche } from "./objets";
import { texBuee, texHaloChaud, texJour, texPetit, texSouvenir } from "./toile";

type Cam = { pos: V3; look: V3; fov: number };
const h = (T: number, f: number, g = 0) => Math.sin(T * f + g);
const face = (p: V3, cam: Cam): number => Math.atan2(cam.pos[0] - p[0], cam.pos[2] - p[2]);
const deplace = (src: ListeO, M: M4): ListeO => { const m = (x: { m: M4 }) => ({ ...x, m: M.clone().multiply(x.m) }); return { b: src.b.map(m), c: src.c.map(m), s: src.s.map(m), p: src.p.map(m) } as ListeO; };
let MUR: { f: ListeO; g: ListeO; d: ListeO; m: ListeO } | undefined;

// ------------------------------------------------------------------ Objets solides qui bougent
export function mobile(d: Donnees, T: number, ou: string): ListeO {
  const L = liste(), e = E(d), p = H.seg(d, T);
  if (ou === "salon" || ou === "pluie") { const a = ou === "pluie" ? 1.75 : 1.85 * lisse((T - e.porte) / 0.22) * (1 + 0.05 * Math.exp(-(T - e.porte - 0.2) * 5) * h(T, 26)); porte(L, [PORTE_X + 0.73, 0, VITRE_Z], PI, T < e.porte && ou === "salon" ? 0 : a, { l: 1.44, h: 3.2, c: "#B81E3C", vitre: true }); }
  if (ou === "cuisine") { if (p === "s9p1") { const c = chaisePortee(d, T), r = T > e.pose ? 0.03 * Math.exp(-(T - e.pose) * 12) * h(T, 40) : 0; siege(L, undefined, undefined, false); chaise(L, tr(null, c.p, [r, mel(0.5, 0, c.k), 0]), H_CH, "#C8803E", "bois", "#D8263C"); } else if (p === "s12p1") { chaise(L, repere(VIDE, -0.28), H_CH, "#C8803E", "bois", "#D8263C"); bx(L, [0.24, 0.12, -0.14], [0.86, 0.24, 0.74], "#3AA8A0", "bois", undefined, null, undefined, "marchepied"); } else siege(L); }
  if (ou === "voisins") { siege(L); for (const q of CHAISES_V) chaise(L, repere(q.p, q.ry), 0.44, q.c, "bois", "#F2C04A"); }
  if (ou === "envol") {
    // les murs s'en vont : la cuisine s'ouvre comme une boîte
    MUR ??= { f: cuisineFond(), g: cuisineCote(-1), d: cuisineCote(1), m: cuisineMeubles() }; const k = borne((T - e.deborde - 0.12) / 0.95) ** 2.2; siege(L); if (k < 0.99) { fondre(L, sans(deplace(MUR.f, tr(null, [0, 1.5 * k, -13 * k], [-0.5 * k, 0, 0.12 * k])))); fondre(L, sans(deplace(MUR.g, tr(null, [-9 * k, 1.2 * k, -2 * k], [0, 0, 0.5 * k])))); fondre(L, sans(deplace(MUR.d, tr(null, [9 * k, 1.2 * k, -2 * k], [0, 0, -0.5 * k])))); fondre(L, sans(deplace(MUR.m, tr(null, [8 * k, 0.6 * k, -5 * k], [0, 1.2 * k, 0])))); }
    for (let i = 0; i < 9; i++) for (let j = 0; j < 10; j++) { const r = Math.hypot(i - 4, j - 4) / 6, q = borne((T - e.deborde - 0.1 - 0.5 * (1 - r)) / 0.45); if (q < 1) bx(L, [-3.11 + i * 0.78, 0.02 - 0.9 * q * q, -2.2 + j * 0.78], [0.78 * (1 - q), 0.02, 0.78 * (1 - q)], (i + j) % 2 ? "#C9683E" : "#F0DDAE", "carrelage", undefined, null, undefined, false); }
  }
  return L;
}
/** Pièces qui s'envolent : plus rien n'est solide. */
const sans = (L: ListeO): ListeO => ({ ...L, b: L.b.map((x) => ({ ...x, nom: false as const })), c: L.c.map((x) => ({ ...x, nom: false as const })) });
export const VIDE: V3 = [1.06, 0, 0.95];

// ------------------------------------------------------------------ Les mèches de lumière
const OR1 = "#FFD25A", OR2 = "#FFE9A0";
/** Une mèche : `P` = les points du haut vers le bas ; trois brins qui s'affinent. */
function brins(L: ListeO, P: V3[], ep: number, lum = 1.35): void { for (let b = -1; b <= 1; b++) for (let i = 0; i < P.length - 1; i++) { const u = i / (P.length - 1), o = 0.055 * b * (1 - 0.5 * u); tube(L, [P[i][0] + o, P[i][1], P[i][2] + 0.04 * b], [P[i + 1][0] + o * 0.9, P[i + 1][1], P[i + 1][2] + 0.04 * b], ep * (1 - 0.55 * u), b ? OR1 : OR2, "lum", lum); } }
const souvenir = (L: ListeO, p: V3, cam: Cam, n: number, e: number, rot: number, op = 1): void => { const M = tr(null, p, [0, face(p, cam) + 0.25 * Math.sin(rot * 2), 0.14 * Math.sin(rot)]); L.p.push({ m: tr(M, [0, 0, -0.03], undefined, [e * 1.9, e * 1.9, 1]), tex: texHaloChaud(), alpha: true, additif: true, opac: Math.round(0.5 * op * 20) / 20, brut: 0.9 }); pq(L, [0, 0, 0], [e, e], texSouvenir(n), { M, brut: 1, alpha: op < 1, opac: op < 1 ? Math.round(op * 20) / 20 : undefined }); };
/** Les trois premières : elles naissent AU sommet du crâne, passent par-dessus l'épaule et tombent comme une plume. */
const DEST: Array<[number, number, number]> = [[-1.12, 1.15, 0], [1.12, 1.05, 1], [-1.02, 0.35, 2], [1.05, 0.2, 3]];
function premieres(L: ListeO, d: Donnees, T: number, cam: Cam): void {
  const e = E(d), C = crane(d, Math.min(T, e.deborde + 0.4));
  e.meches.forEach((t0, i) => { const u = T - t0; if (u < 0) return; const [x, z, n] = DEST[i], s = lisse(u / 0.55), tombe = Math.max(0, u - 0.28), y = Math.max(0.62, C[1] + 0.1 * Math.sin(PI * borne(u / 0.5)) - 1.15 * tombe), X0 = C[0] + 0.46 * Math.sign(x), X = mel(X0, x, s) + 0.12 * h(T, 2.6, i) * s, Z = mel(C[2], z, s), P: V3[] = [], lg = 0.4 + 1.0 * lisse(u / 0.5); for (let k = 0; k <= 8; k++) { const v = k / 8; P.push([X + 0.2 * Math.sin(v * 5 + T * 3 + i) * v * s, y + 0.1 + 0.52 * s - v * lg, Z + 0.1 * Math.cos(v * 4 + T * 2)]); } brins(L, P, 0.075); const loin = lisse((Math.abs(mel(X0, x, s)) - 0.74) / 0.26); if (loin > 0.05) souvenir(L, [X, y - 0.05, Z + 0.1], cam, n, 0.9 * loin, T * 1.7 + i); });
}
/** La pluie de mèches, puis le tas d'or jusqu'aux genoux. `large` = la scène. */
function deborde(L: ListeO, d: Donnees, T: number, cam: Cam, large: boolean): void {
  const e = E(d), k = borne((T - e.deborde) / 1.0), n = large ? 30 : Math.round(26 * k);
  for (let i = 0; i < n; i++) { const Z = large ? -6.5 + 6.2 * alea(i * 7) : -1.9 + 3.6 * alea(i * 7), dev = Z > -0.9 && !large, X = dev ? (i % 2 ? 1 : -1) * (0.95 + 1.6 * alea(i * 3)) : (alea(i * 3) - 0.5) * (large ? 12 : 6), v = 1.25 + 0.6 * alea(i * 5), y = 7.2 - ((T * v + 8 * alea(i * 11)) % 7.4), P: V3[] = []; for (let q = 0; q <= 6; q++) { const u = q / 6; P.push([X + 0.24 * Math.sin(u * 4.5 + T * 2 + i) * (0.3 + u), y + 0.8 - u * 1.5, Z + 0.1 * Math.cos(u * 4 + i)]); } brins(L, P, 0.07, 1.25); if (i % (large ? 3 : 4) === 0) souvenir(L, [X, y, Z + 0.1], cam, i, large ? 1.35 : 0.8, T * 1.3 + i); }
  // le tas
  const H0 = large ? 0.42 : 0.62 * lisse(k * 1.1); if (H0 > 0.02) for (let i = 0; i < (large ? 60 : 64); i++) { const r = large ? 3.4 + 4.6 * alea(i * 3) : 0.75 + 2.5 * alea(i * 3), a = i * 2.4, x = r * Math.sin(a), z = (large ? -1.6 : 0.1) + r * Math.cos(a) * (large ? 0.75 : 0.7); if (large && z > -0.9) continue; if (!large && z > 2.2) continue; sp(L, [x, -0.12 + H0 * 0.55, z], [1.05 + 0.4 * alea(i), H0 * (1.0 + 0.5 * alea(i * 5)), 0.9], i % 3 ? "#F2B83A" : "#FFD76A", "laine", [0, a, 0.1]); const P: V3[] = []; for (let q = 0; q <= 4; q++) P.push([x - 0.4 + q * 0.2, H0 * 0.98 + 0.07 * Math.sin(q * 1.8 + i), z + 0.35 + 0.08 * Math.cos(q * 2 + i)]); if (i % 2) for (let q = 0; q < 4; q++) tube(L, P[q], P[q + 1], 0.05, i % 4 ? OR1 : OR2, "lum", 1.15); }
  for (let i = 0; i < 40; i++) { const u = (alea(i) + T * 0.16 * (0.6 + alea(i * 3))) % 1, a = 5.6 * alea(i * 5) - 2.8, z = large ? -3 + 3 * alea(i * 7) : -1.6 + 1.2 * alea(i * 7); sp(L, [a * (large ? 1.6 : 1) + 0.2 * h(T, 1.4, i), 0.3 + 5 * u, z], [0.055, 0.055, 0.055], OR2, "lum", undefined, null, 1.6 * Math.sin(PI * u)); }
}
/** Éclat sur les lames à chaque coup. */
function clics(L: ListeO, d: Donnees, T: number, C: V3, cam: Cam): void { for (const t0 of E(d).clics) { const u = T - t0; if (u >= 0 && u < 0.14) eclat(L, [C[0] - 0.06, C[1] + 0.16, C[2] + 0.34], cam.pos, 0.42 * Math.sin((PI * u) / 0.14), 0.4 + t0, 0.8); } }
const lampeCuisine = (L: ListeO, T: number, on = 1, bal = 0.05): V3 => suspension(L, LAMPE, 7.4, "#D8263C", on, bal * h(T, 1.7));
const casquePose = (L: ListeO): void => casque(L, CASQUE_TABLE);

export function effets(d: Donnees, T: number, cam: Cam, ou: string): ListeO {
  const L = liste(), e = E(d), p = H.seg(d, T);
  if (ou === "salon" || ou === "pluie") {
    chat(L, [-0.42, 0.62, VITRE_Z + 0.36], T, 0.1);
    // clochette de la porte
    const b = T > e.porte && p !== "s4p2" ? 0.75 * Math.exp(-(T - e.porte) * 1.6) * h(T, 24) : 0, K = tr(null, [PORTE_X, 3.72, VITRE_Z + 0.3], [0, 0, b]); bx(L, [0, 0.12, -0.08], [0.06, 0.06, 0.3], "#8A5A2E", "bois", undefined, tr(null, [PORTE_X, 3.72, VITRE_Z + 0.3]), undefined, false); cy(L, [0, -0.12, 0], [0.26, 0.26, 0.26], "#F0B830", "metal", undefined, K, undefined, false); cy(L, [0, -0.26, 0], [0.34, 0.05, 0.34], "#F0B830", "metal", undefined, K, undefined, false); sp(L, [0, -0.32, 0], [0.09, 0.09, 0.09], "#8A5A2E", "metal", undefined, K); if (Math.abs(b) > 0.12) for (const s of [-1, 1]) for (let i = 0; i < 2; i++) bx(L, [s * (0.36 + 0.16 * i), 0.02, 0.05], [0.04, 0.24 + 0.1 * i, 0.02], "#FFF0B0", "lum", [0, 0, -s * 0.25], tr(null, [PORTE_X, 3.6, VITRE_Z + 0.3]), 1.2, false);
    if (ou === "salon") { feuillesMortes(L, T, { c: [-1, 1.9, VITRE_Z - 4], s: [9, 4.4, 3] }, 14); if (p !== "s4p2") poussiere(L, T, { c: [-1.2, 2, -1.6], s: [4, 3, 2.6] }, 26); if (p.startsWith("s1") || p.startsWith("s5")) clics(L, d, T, crane(d, T), cam); }
    if (p === "s1p3") { const M = volM(T, e.c("s1p3") - 0.1, e.mouche, e.glisse, crane(d, T)); if (M) mouche(L, M.p, T, !M.sol, 1.25); if (T > e.glisse && T < e.glisse + 0.4) { const C = crane(d, T); for (let i = 0; i < 3; i++) bx(L, [C[0] + 0.12 + i * 0.12, C[1] + 0.05 - 0.02 * i * i, C[2] + 0.14], [0.09, 0.016, 0.016], "#FFFFFF", "lum", [0, 0, -0.12 * i], null, 0.9, false); } }
    // la miniature se reconnaît à son angle de caméra (décimale ,07, comme dans def.ts : ici T est toujours arrondi à l'image) : elle est sans buée
    if (p === "s4p2" && Math.abs((cam.fov % 1) - 0.07) > 1e-6) { const k = k01(T, e.colle + 0.2, e.colle + 0.6), r = 0.62 + 0.1 * h(T, 3.6); if (k > 0) L.p.push({ m: tr(null, [NOUR_VITRE[0] + 0.02, 1.38, VITRE_Z + 0.05], undefined, [r * k * 1.15, r * k * 0.85, 1]), tex: texBuee(), alpha: true, opac: Math.round((0.48 + 0.12 * h(T, 3.6)) * k * 20) / 20, brut: 0.95 }); }
    if (p === "s5p4") { const u = T - e.souffle - 0.08, m = teteDe(d, T, "mireille"); if (u > 0 && u < 0.6) for (let i = 0; i < 6; i++) { const v = u - i * 0.03; if (v > 0) L.p.push({ m: tr(null, [m[0] - 0.05 * i * v, m[1] - 0.34 - 0.4 * v, m[2] + 0.55 + 1.0 * v], [0, face(m, cam), i], [0.2 + 0.7 * v, 0.2 + 0.7 * v, 1]), tex: texBuee(), alpha: true, opac: Math.round(0.5 * (1 - u / 0.6) * 20) / 20, brut: 1 }); } }
    if (ou === "pluie") { pluie(L, T, { c: [0, 2.4, VITRE_Z - 2.6], s: [11, 5, 3.6] }, 170); impacts(L, T, { c: [0.6, 0.02, VITRE_Z - 1.3], s: [5, 0, 1.8] }, 24); const P = p === "s7p3" ? [0.72, -1.35] : [1.62, -2.75]; cy(L, [P[0], 0.022, P[1] + 0.1], [1.35, 0.012, 1.0], "#9CC4D8", "verre", undefined, null, undefined, false); for (let i = 0; i < 9; i++) { const u = (T * 1.5 + alea(i)) % 1, x = P[0] + (alea(i * 3) - 0.5) * 0.9, z = P[1] + 0.1 + (alea(i * 5) - 0.5) * 0.6; sp(L, [x, (0.9 + 0.7 * alea(i * 7)) * (1 - u * u), z], [0.045, 0.09, 0.045], "#CFE8FF", "lisse"); } }
  }
  if (ou === "miroirs" && p === "s2p1") { const b = h(T, 7.4), z = T - e.c("s2p1") - 1.15; vapeur(L, [0.98 + 0.34 * b, 0.02, 1.55], T, cam.pos, { n: 4, h: 0.35, r: 0.4, force: 0.35, vite: 1.2 }); if (z > 0 && z < 0.8) for (let i = 0; i < 3; i++) eclat(L, [0.6 + 0.5 * i, 0.25 + 0.14 * i, 1.5], cam.pos, 0.4 * Math.sin((PI * borne(z - 0.08 * i)) / 0.8), z * 2, 0.9); }
  if (ou === "facade") { feuillesMortes(L, T, { c: [0, 2.2, 2.4], s: [7, 5, 2.4] }, 12); clics(L, d, T, crane(d, T), cam); const k = k01(T, e.c("s5p1"), e.c("s5p1") + 0.1); L.p.push({ m: tr(null, [-1.15, 1.62, 0.05], undefined, [0.7, 0.56, 1]), tex: texBuee(), alpha: true, opac: Math.round(0.6 * k * 20) / 20, brut: 0.95 }); }
  if (ou === "feuilles") { const J = ["SAMEDI", "VENDREDI", "JEUDI", "MERCREDI", "MARDI"]; J.forEach((j, i) => { const t0 = e.feuille + (4 - i) * 0.125, u = i ? T - t0 : 0; if (u <= 0) { pq(L, [CAL[0], CAL[1], CAL[2] + 0.02 + i * 0.012], [1.3, 1.46], texJour(j), { rug: 0.9 }); return; } if (u < 1.4) pq(L, [0, 0, 0], [1.3, 1.46], texJour(j), { M: tr(null, [CAL[0] - 0.5 * u - 0.5 * u * u * (i % 2 ? 1 : 0.3), CAL[1] + 1.3 * u - 2.6 * u * u, CAL[2] + 0.1 + 1.5 * u], [-0.7 * u * 2, 0.5 * u, 0.9 * u * (i % 2 ? 1 : -1)]), rug: 0.9 }); }); for (const x of [-0.36, 0.36]) tube(L, [CAL[0] + x, CAL[1] + 0.68, CAL[2]], [CAL[0] + x, CAL[1] + 0.68, CAL[2] + 0.14], 0.07, "#C8D0D8", "metal"); }
  if (ou === "rue") { feuillesMortes(L, T, { c: [0, 2.4, -3], s: [5, 5, 7] }, 22); if (p === "s11p3") { const C = crane(d, T), k = fen(T, e.etoile, e.etoile + 0.14, e.etoile + 0.5, e.etoile + 0.85); eclat(L, [C[0] + 0.14, C[1] + 0.08, C[2] + 0.3], cam.pos, 1.15 * k, 0.5 * (T - e.etoile), 1); } }
  if (ou === "ecole") { feuillesMortes(L, T, { c: [0, 2.4, -2.5], s: [7, 5, 4] }, 16); if (p !== "s3p3") for (let i = 0; i < 6; i++) { const q = teteDe(d, T, `eleve${i % 3}`), u = (T * 2.2 + i * 0.37) % 1; sp(L, [q[0] + (i % 2 ? 1 : -1) * (0.34 + 0.3 * u), q[1] + 0.12 + 0.35 * u - 0.7 * u * u, q[2] + 0.2], [0.06, 0.08, 0.06], "#9AD8F4", "lisse"); } }
  if (ou === "entree") { const N_ = teteDe(d, T, "papi"); for (const [t0, s] of [[e.parfum1, -1], [e.parfum2, 1]] as const) { gouttes(L, T, t0, [N_[0] + s * 0.42, N_[1] - 0.3, N_[2] + 0.36], { n: 12, v: 1.3, dir: [s * 0.5, 0.7, 0.4], c: "#E0B8FF", e: 0.055, duree: 0.05 }); if (T > t0) vapeur(L, [N_[0] + s * 0.6, N_[1] - 0.35, N_[2] + 0.3], T, cam.pos, { n: 3, h: 0.5, r: 0.3, force: 0.3 * Math.exp(-(T - t0) * 2) }); } const C = crane(d, T), ok = T - e.coiffe - 0.95; if (ok > 0 && ok < 0.4) eclat(L, [C[0] + 0.12, C[1] + 0.05, C[2] + 0.3], cam.pos, 0.5 * Math.sin((PI * ok) / 0.4), ok, 0.8); }
  if (ou === "palier") for (let i = 0; i < 10; i++) { const u = borne((T - e.sort - 0.2 - 0.05 * i) / 0.6); if (u > 0 && u < 1) eclat(L, [(i % 2 ? 1 : -1) * (0.72 + 0.4 * alea(i * 5) + 0.3 * u), 0.4 + 2.2 * alea(i * 3), 0.55 + 0.6 * Math.cos(i * 2.4)], cam.pos, 0.24 * Math.sin(PI * u), i, 0.8); }
  if (ou === "sofa") {
    // la musique reste dans le casque ; le mot reste dans la bouche
    const q = teteDe(d, T, "nour"); for (let i = 0; i < 4; i++) { const u = (T * 0.55 + i * 0.25) % 1, x = q[0] - 0.62 - 0.35 * u, y = q[1] + 0.2 + 1.1 * u, s = 0.8 * Math.sin(PI * u); if (s < 0.1) continue; const M = tr(null, [x + 0.1 * h(T, 3, i), y, q[2] + 0.1], [0, face(q, cam), 0.2 * h(T, 4, i)], s); sp(L, [0, 0, 0], [0.17, 0.13, 0.05], ORANGE, "lisse", undefined, M); bx(L, [0.07, 0.17, 0], [0.03, 0.34, 0.03], ORANGE, "lisse", undefined, M, undefined, false); bx(L, [0.14, 0.31, 0], [0.16, 0.06, 0.03], ORANGE, "lisse", [0, 0, -0.4], M, undefined, false); }
    const o = fen(T, e.ouvre + 0.05, e.ouvre + 0.25, e.referme + 0.05, e.referme + 0.4); if (o > 0.03) { const g = teteDe(d, T, "papi"), M = tr(null, [g[0] - 0.1, g[1] + 0.98, g[2] + 0.2], [0, face(g, cam), 0], o); bx(L, [0, 0, 0], [1.0, 0.5, 0.05], "#FFFDF4", "mat", undefined, M, undefined, false); bx(L, [0.1, -0.29, 0], [0.18, 0.18, 0.05], "#FFFDF4", "mat", [0, 0, PI / 4], M, undefined, false); for (let i = 0; i < 3; i++) sp(L, [-0.26 + i * 0.26, 0.05 * Math.abs(h(T, 8, i * 0.8)), 0.04], [0.14, 0.14, 0.05], "#2468D8", "mat", undefined, M); }
  }
  if (ou === "maquette") {
    // une lumière chez elle, une lumière chez lui ; trois rues, allumées l'une après l'autre ; rien ne bouge
    for (const [q, s] of [[M_NOUR, 0], [M_PAPI, 1]] as Array<[V3, number]>) { for (const x of [-0.32, 0.32]) bx(L, [q[0] + x, 0.5, q[2] + 0.51], [0.3, 0.42, 0.04], "#FFD070", "lum", undefined, null, 1.6, false); L.p.push({ m: tr(null, [q[0], 0.06, q[2] + 0.95], [-PI / 2, 0, 0], [2.6, 1.5, 1]), tex: texHaloChaud(), alpha: true, additif: true, opac: 0.65, brut: 0.9 }); pq(L, [q[0], 1.75, q[2] + 0.1], [s ? 1.5 : 1.3, 0.52], texPetit([s ? "PAPI" : "MOI"], s ? "#D8263C" : "#2EA55C", "#FFFFFF", s ? 0.35 : 0.4), { r: [-0.75, 0, 0], brut: 1 }); bx(L, [q[0], 1.28, q[2]], [0.06, 0.6, 0.06], "#F6EEDC", "mat", undefined, null, undefined, false); }
    RUE_Z.forEach((z, i) => { const k = k01(T, e.rues[i] - 0.04, e.rues[i] + 0.16); if (k < 0.02) return; bx(L, [0, 0.055, z], [14 * k, 0.02, 0.86], "#FFC24A", "lum", undefined, null, 0.62, false); const M = tr(null, [0.05, 0.62 + 0.2 * Math.sin(PI * k), z + 0.05], [-0.8, 0, 0], k); pq(L, [0, 0, 0], [0.92, 0.92], texPetit([String(i + 1)], "#FFF6DE", "#B81E3C", 1), { M, brut: 1 }); for (let q = 0; q < 6; q++) sp(L, [-4 + q * 1.6, 0.34, z - 0.5], [0.12, 0.12, 0.12], "#FFE9A8", "lum", undefined, null, 1.6 * k); });
  }
  if (ou === "cuisine" || ou === "voisins") {
    lampeCuisine(L, T, 1, p === "s9p1" ? 0.09 : 0.04); poussiere(L, T, { c: [0, 2.6, 0.2], s: [3.6, 3.2, 2.4] }, 24, "#FFE0A0"); const fin = p === "s12p1"; if (!fin && p !== "s9p1" && p !== "s9p2") casquePose(L); if (ou === "cuisine") vapeur(L, [2.55, 1.4, -1.6], T, cam.pos, { n: 4, h: 0.7, r: 0.26, force: 0.3 });
    if (p === "s9p2" && T > e.table) for (let i = 0; i < 5; i++) { const u = (T - e.table) / 0.3, a = 0.3 + i * 0.62; if (u < 1) bx(L, [1.78 + 0.62 * Math.cos(a) * (1 + 0.4 * u), 1.35 + 0.55 * Math.sin(a) * (1 + 0.4 * u), -0.6], [0.2 * (1 - u), 0.035, 0.03], "#FFE27A", "lum", [0, 0, a], null, 1.1, false); }
    if (p === "s9p3") { const u = T - e.ciseaux - 0.02; if (u > 0 && u < 0.45) eclat(L, [-0.5, 3.75, -0.1], cam.pos, 0.95 * Math.sin((PI * u) / 0.45), u * 2, 1); }
    if (["s9p4", "s10p1", "s10p2", "s10p3", "s11p2"].includes(p)) clics(L, d, T, crane(d, T), cam); if (p === "s10p3") premieres(L, d, T, cam);
    if (p === "s10p5") { const u = T - e.retour; for (let i = 0; i < 26; i++) { const y = 2.9 * alea(i * 3) + 0.4 - 0.9 * u; sp(L, [-2.2 + 4.4 * alea(i * 5), Math.max(0.03, y), -1.6 + 1.6 * alea(i * 7)], [0.06, 0.06, 0.06], OR2, "lum", undefined, null, 1.4 * (1 - 0.6 * borne(u))); } }
    if (p === "s11p2") { const M = volM(T, e.mouche2 - 0.75, e.mouche2, e.glisse2, crane(d, T), 1); if (M) mouche(L, M.p, T, !M.sol, 1.35); }
    if (fin) { casque(L, tr(null, [PATERE[0] - 0.3, PATERE[1] - 0.78, PATERE[2] + 0.22], [0, 0, 0.03 * h(T, 1.6)], 0.86)); veste(L, [PATERE[0] + 0.55, PATERE[1] + 0.12, PATERE[2] + 0.14], T); for (let i = 0; i < 14; i++) { const u = (alea(i) + T * 0.1) % 1; sp(L, [-1.6 + 3.2 * alea(i * 5), 0.4 + 3.6 * u, -1.4 + 0.8 * alea(i * 7)], [0.05, 0.05, 0.05], OR2, "lum", undefined, null, 1.4 * Math.sin(PI * u)); } }
  }
  if (ou === "envol") { lampeCuisine(L, T, 1 - k01(T, e.deborde + 0.4, e.deborde + 0.8)); clics(L, d, T, crane(d, T), cam); premieres(L, d, T, cam); deborde(L, d, T, cam, false); }
  if (ou === "scene") { deborde(L, d, T, cam, true); for (const [q, s] of [[DANSEUR, -1], [JEUNE_P, 1]] as Array<[V3, number]>) { rai(L, [q[0] + s * 1.6, 8.6, q[2] - 5.2], [q[0], 0.4, q[2] - 0.7], 1.5, cam.pos, 0.28); L.p.push({ m: tr(null, [q[0], 0.03, q[2]], [-PI / 2, 0, 0], [2.7, 1.9, 1]), tex: texHaloChaud(), alpha: true, additif: true, opac: 0.7, brut: 1 }); } }
  if (ou === "soirs") for (let i = 0; i < 3; i++) { const y = ETAGE(i), on = k01(T, e.soirs[i] - 0.03, e.soirs[i] + 0.05); suspension(L, [1.3, y + 3.3, 0.35], y + 3.7, ["#D8263C", "#3AA8A0", "#F2B830"][i], on, 0.06 * h(T, 1.8, i)); pq(L, [2.35, y + 3.16, -1.7], [1.35, 0.46], texPetit([["LUNDI", "MARDI", "MERCREDI"][i]], "#FFF6DE", "#B81E3C", 0.34), { rug: 0.7 }); clics(L, d, T, [0, y + 2.3, 0.2], cam); }
  return L;
}
/** La veste de Papi, pendue. */
function veste(L: ListeO, p: V3, T: number): void { const M = tr(null, p, [0, 0, 0.02 * h(T, 1.4)]), c = "#D9A04E"; bx(L, [0, -0.62, 0], [0.86, 1.15, 0.2], c, "tissu", undefined, M, undefined, false); for (const s of [-1, 1]) { bx(L, [s * 0.47, -0.66, 0.02], [0.24, 1.1, 0.22], "#C68E40", "tissu", [0, 0, s * 0.07], M, undefined, false); bx(L, [s * 0.15, -0.36, 0.115], [0.14, 0.6, 0.03], "#EAB666", "tissu", [0, 0, -s * 0.2], M, undefined, false); } bx(L, [0, -0.6, 0.108], [0.03, 1.1, 0.02], "#A8742E", "tissu", undefined, M, undefined, false); bx(L, [0.27, -0.5, 0.12], [0.16, 0.08, 0.03], "#FFFFFF", "tissu", undefined, M, undefined, false); }
void THREE; void pt; void FAUT; void FAUT_F; void CHAISE;
