/** Lieu « nom » (chapitre 4, 261,7 → 341,5 s) : objets, effets et lumières. Décors fixes : `decor1.ts`, `decor2.ts` ; jeu : `jeu.ts` ; plans : `plans.ts`. PUR. */
import { Vector3 } from "three";
import { impacts, neige, pluie, poussiere, rai, tasse, vapeur } from "../../../atelier/decors";
import { bx } from "../../../atelier/dessin";
import { ECLAIRAGES, type Eclairage } from "../../../atelier/Scene";
import type { LieuAtelier } from "../../../atelier/longue";
import type { Donnees } from "../../../atelier/temps";
import { GENS, cahier, chaudron, lampeRadium, medailleOr, pechblende, tubeRadium } from "../../commun";
import { texNom } from "../../toile";
import { H, K, LETTRE, decorDe, deb, ecrit, fin, surLettre, type Decor, type Seg } from "./coupe";
import { ENCRIER, PATERE, PLACES, TUBE, decor1 } from "./decor1";
import { CADRE, CADRE_L, CHAIRE, NOM_Z, PORTE_AMPHI, RANGS, decor2 } from "./decor2";
import { BERCEAU, CHAUD, CH_R, MANTEAU, NOIRE, PLACE_OR, balance, feuilleComite, glisseNom, jeu, plumeSavant } from "./jeu";
import { B, C, PI, aPlat, alea, base, brasSeul, chapeau, encrier, etiquette, feuille, fen, k01, lampePetrole, lisse, liste, livres, loc, m3, manteauPendu, mel, nuance, parapluie, plume, pq, pt, sp, spectateur, tabouretBois, tr, tube, voiture, type ListeO, type M4, type V3 } from "./outils";
import { texBillet, texBrevet, texComite, texEncre, texEnveloppe, texFeuille, texMethode, texMot, texNomOr, texTache, texTapisLumiere } from "./toile";

type Cam3 = { pos: V3; look: V3; fov: number };
type KK = ReturnType<typeof K>;
type Lampe = NonNullable<Eclairage["lampes"]>[number];

// ------------------------------------------------------------------ L'Académie
function salon(L: ListeO, d: Donnees, T0: number, s: Seg, k: KK, cam: Cam3): void {
  const fige = s === "ABS-2", T = fige ? k.attends - 0.02 : T0, a0 = deb(d, "LET-1");
  PLACES.forEach(([x, z, ry], i) => {
    const M = tr(null, loc([x, 1.212, z], ry, [-0.12, 0, 0.82]), [0, ry + PI + 0.04 * (i % 2), 0]); B(L, [0, 0, 0], [0.66, 0.012, 0.84], "#F4EAD2", "papier", undefined, M);
    const n = 3 + Math.floor((Math.min(T, k.attends) - a0) * 0.35); for (let q = 0; q < Math.min(6, n); q++) B(L, [0.02 * (q % 2), 0.008, 0.3 - q * 0.11], [0.48 - 0.07 * (q % 3), 0.004, 0.022], "#34406A", "mat", undefined, M);
  });
  for (let i = 0; i < 3; i++) B(L, [-1.9 + i * 1.9 + 0.3, 1.215 + 0.008 * i, 0.55], [0.5, 0.014, 0.66], ["#EADCBC", "#F2E6CC", "#E4D4B0"][i], "papier", [0, 0.3 * i - 0.2, 0]);
  if (fige) {
    // tout s'arrête : les feuilles, la goutte d'encre et les plumes restent suspendues en l'air
    for (let i = 0; i < 9; i++) { const p: V3 = [-2.9 + 0.75 * i, 2.75 + 0.75 * alea(i * 7) + 0.02 * Math.sin(T0 * 2 + i), 0.15 + 0.5 * alea(i * 3)]; feuille(L, tr(null, p, [-0.9 + 1.3 * alea(i * 5), alea(i) * 2 - 1, 0.7 * (alea(i * 11) - 0.5)]), [0.5, 0.66], null, i % 2 ? "#F6EEDA" : "#EADCBC"); }
    const m = plumeSavant(2, T); sp(L, [m[0] + 0.1, 1.62, m[2] + 0.18], [0.08, 0.13, 0.08], "#1A2450", "lisse"); sp(L, [m[0] + 0.1, 1.46, m[2] + 0.18], [0.045, 0.07, 0.045], "#1A2450", "lisse");
  }
  poussiere(L, T, { c: [-5, 3.4, 0.6], s: [6, 4, 8] }, 46, "#FFF0CC", 1.0);
  for (const z of [4.6, 0.5, -3.6]) rai(L, [-8.4, 4.4, z], [-4.6, 0.6, z + 0.6], 1.2, cam.pos, 0.15);
}

// ------------------------------------------------------------------ La lettre de très près
/** Repère dont l'axe y suit `Y` exactement. */
const axeY = (o: V3, Y: V3): M4 => { const y = new Vector3(...Y).normalize(), x = new Vector3().crossVectors(y, new Vector3(0, 0, 1)).normalize(); return base(o, [x.x, x.y, x.z], Y); };
/** Main et porte-plume géants : la pointe touche `p`. */
function mainPlume(L: ListeO, p: V3): void {
  const u: V3 = [0.34, 0.8, 0.5], n = Math.hypot(...u), q: V3 = [p[0] + (u[0] / n) * 0.86, p[1] + (u[1] / n) * 0.86, p[2] + (u[2] / n) * 0.86]; const M = axeY(p, u), e = 2.5;
  C(L, [0, 0.42 * e, 0], [0.042 * e, 0.66 * e, 0.042 * e], "#8A3A2E", "lisse", undefined, M); C(L, [0, 0.12 * e, 0], [0.05 * e, 0.08 * e, 0.05 * e], "#D8B44A", "metal", undefined, M); B(L, [0, 0.055 * e, 0], [0.032 * e, 0.06 * e, 0.016 * e], "#C8CCD4", "metal", undefined, M); B(L, [0, 0.014 * e, 0], [0.014 * e, 0.03 * e, 0.01 * e], "#22264A", "metal", undefined, M);
  brasSeul(L, [q[0] + 2.9, q[1] + 1.2, q[2] + 1.5], [q[0] + 0.14, q[1] - 0.1, q[2] + 0.12], { haut: "#2E3240", poignet: "#F4F0E6", peau: "#EBC09A" }, [-0.8, 0.5, -0.3], 1.35);
}
/** Trajet de la pointe sur la lettre (LET-4, ABS-1). */
export function pointe(d: Donnees, T: number): V3 {
  const k = K(d), P = (i: number, u: number): V3 => { const [x, z] = surLettre(LETTRE.x0 + LETTRE.w[i] * u, LETTRE.y[i]); return [x, 0.075, z]; };
  for (let i = 0; i < 3; i++) {
    const [a, b] = k.lignes[i];
    if (T < a) { const p1 = i ? P(i - 1, 1) : ([1.5, 1.1, -1.2] as V3), t0 = i ? k.lignes[i - 1][1] : a - 0.6, u = k01(T, t0, a), q = m3(p1, P(i, 0), u); return [q[0], q[1] + 0.34 * Math.sin(PI * u), q[2]]; }
    if (T <= b) { const u = (T - a) / (b - a), q = P(i, u); return [q[0], q[1] + 0.02 * Math.abs(Math.sin(u * 60)), q[2] + 0.085 * Math.sin(u * LETTRE.w[i] * 0.115)]; }
  }
  const [x, z] = surLettre(LETTRE.x0 + 30, LETTRE.y[3]), haut: V3 = [x, 0.44, z], u = k01(T, k.lignes[2][1], k.et + 0.45), v = k01(T, k.goutte + 0.55, k.goutte + 1.5), q = m3(m3(P(2, 1), haut, u), [3.9, 2.3, 2.6], v);
  return [q[0] + (v < 0.01 ? 0.012 * Math.sin(T * 5) : 0), q[1] + 0.28 * Math.sin(PI * u) * (1 - v) + (v < 0.01 && u > 0.99 ? 0.03 * Math.sin(T * 2.6) : 0), q[2]];
}
function macro(L: ListeO, d: Donnees, T: number, s: Seg, k: KK): void {
  if (s === "LET-3") {
    const pose = T >= k.tampon, M = tr(null, [0, 0.05, 0.1], [0, 0.05, 0]); B(L, [0, 0, 0], [3.44, 0.05, 2.18], "#E4D4B0", "papier", undefined, M); pq(L, [0, 0.03, 0], [3.4, 2.125], texEnveloppe(pose), { M, r: [-PI / 2, 0, 0], rug: 0.92 });
    // le cachet de la poste : une main, un tampon de bois
    const h = 0.12 + 1.9 * (1 - k01(T, k.tampon - 0.3, k.tampon)) + 2.4 * k01(T, k.tampon + 0.16, k.tampon + 0.7), x = 0.85 + 0.9 * k01(T, k.tampon + 0.2, k.tampon + 0.8), z = -0.42; const N = tr(null, [x, h, z], [0, 0.25, 0]);
    C(L, [0, 0.08, 0], [0.74, 0.16, 0.74], "#2A2A30", "metal", undefined, N); C(L, [0, 0.3, 0], [0.5, 0.3, 0.5], "#8A5A32", "bois", undefined, N); C(L, [0, 0.62, 0], [0.26, 0.44, 0.26], "#9A6A3E", "bois", undefined, N); sp(L, [0, 0.95, 0], [0.42, 0.42, 0.42], "#9A6A3E", "bois", undefined, N);
    brasSeul(L, [x + 2.5, h + 2.0, z + 1.6], [x + 0.12, h + 0.72, z + 0.1], { haut: "#2E4468", poignet: "#D8B44A", peau: "#EBC09A" }, [-0.6, 0.2, 0.7], 1.75);
    return;
  }
  const M = tr(null, [0, 0.03, 0]); B(L, [0, 0, 0], [LETTRE.l + 0.03, 0.03, LETTRE.h + 0.03], "#EADFC4", "papier", undefined, M); pq(L, [0, 0.019, 0], [LETTRE.l, LETTRE.h], texFeuille(), { M, r: [-PI / 2, 0, 0], rug: 0.92 });
  for (let i = 0; i < 3; i++) { const u = ecrit(d, T, i); if (u > 0.01) { const [, z] = surLettre(0, LETTRE.y[i]); pq(L, [0, 0.022 + 0.001 * i, z], [LETTRE.l, (190 / LETTRE.W) * LETTRE.l], texEncre(i, u), { M, r: [-PI / 2, 0, 0], rug: 0.8, alpha: true }); } }
  const p = pointe(d, T); if (s === "LET-4") mainPlume(L, p);
  const [gx, gz] = surLettre(880, LETTRE.y[3] + 40), chute = T - k.goutte; if (T > k.goutte - 0.24 && chute < 0.2) { const y = 1.7 - 9 * (chute + 0.24) * (chute + 0.24); if (y > 0.06) sp(L, [gx, y, gz], [0.05, 0.09, 0.05], "#18224C", "lisse"); }
  const e = Math.round(k01(chute, 0.17, 0.4) * 16) / 16; if (e > 0) pq(L, [gx, 0.03, gz], [0.24 * e, 0.24 * e], texTache(), { M, r: [-PI / 2, 0, 0], rug: 0.35, alpha: true });
}

// ------------------------------------------------------------------ Le retour dans la lettre, puis le nom en or
function papier(L: ListeO, d: Donnees, T: number, s: Seg, k: KK, cam: Cam3): void {
  if (s === "ABS-3") { const q = chaudron(L, CHAUD, T, CH_R, 1); vapeur(L, [q[0] - 0.3, q[1], q[2] - 0.2], T, cam.pos, { n: 5, h: 1.6, r: 0.5, force: 0.2 }); for (let i = 0; i < 3; i++) pechblende(L, [-2.6 + 0.55 * i, 0, -0.5 + 0.2 * (i % 2)], 0.5, i * 4); }
  if (s === "ABS-4") {
    const M = tr(null, [-0.55, 2.55, -0.92], [0, 0, 0]); B(L, [0, 0, -0.04], [6.3, 2.3, 0.1], "#7A5030", "bois", undefined, M); pq(L, [0, 0, 0.02], [6, 2], texMot(Math.min(13, 9 + Math.floor(4.4 * k01(T, k.mot + 0.02, k.mot + 1.0)))), { M, rug: 0.92 }); B(L, [0, -1.16, 0.08], [6.2, 0.08, 0.26], "#8A5E38", "bois", undefined, M);
    for (const x of [-3.2, 2.1]) tube(L, [x, 0, -0.7], [x, 3.6, -1.06], 0.13, "#7A5030", "bois"); tube(L, [-0.55, 0, -2.4], [-0.55, 3.4, -1.06], 0.12, "#6A4426", "bois");
  }
  for (let i = 0; i < 12; i++) { const u = (alea(i) + T * 0.05) % 1, p: V3 = [-6 + 12 * alea(i * 3), 5.4 - 5 * u, -3.2 + 1.4 * alea(i * 7)]; feuille(L, tr(null, p, [Math.sin(T * 1.2 + i), T * 0.6 + i, Math.cos(T + i) * 0.6]), [0.3, 0.4], null, i % 2 ? "#FFFBEE" : "#E4D8B8"); }
}
const N_OR = 32, PAS_OR = 0.5;
export const MEDAILLE: V3 = [0, 5.7, -6.4], R_MED = 4.5;
function nomOr(L: ListeO, d: Donnees, T: number, k: KK): void {
  const u = k01(T, k.nom0, k.nom0) || Math.min(1, Math.max(0, (T - k.nom0) / (k.nom1 - 0.12 - k.nom0))), fond = k01(T, k.vague + 0.25, k.vague + 1.1); void d;
  if (u > 0.01 && fond < 0.98) pq(L, [0, 0.03, NOM_Z], [18, 4.5], texNomOr(u), { r: [-PI / 2, 0, 0], rug: 0.3, metal: 0.55, alpha: true });
  // la plume géante
  const out = k01(T, k.nom1 + 0.02, k.nom1 + 0.55), x = -9 + ((180 + 1690 * u) / 2048) * 18, z = NOM_Z + 0.75 * Math.sin(u * 42) * (u < 1 ? 1 : 0), p: V3 = [x + 9 * out, 0.05 + (u <= 0 ? 0.6 : 0) + 7 * out, z]; const M = axeY(p, [0.42, 0.8, 0.3]), e = 8.5;
  if (out < 0.99) { C(L, [0, 0.46 * e, 0], [0.05 * e, 0.66 * e, 0.05 * e], "#7A2A34", "lisse", undefined, M); C(L, [0, 0.14 * e, 0], [0.06 * e, 0.1 * e, 0.06 * e], "#E8BC4E", "metal", undefined, M); B(L, [0, 0.07 * e, 0], [0.045 * e, 0.07 * e, 0.02 * e], "#D8DCE4", "metal", undefined, M); B(L, [0, 0.02 * e, 0], [0.018 * e, 0.045 * e, 0.012 * e], "#FFD060", "lum", undefined, M, 1.2); }
  for (let i = 0; i < 16; i++) { const v = (T * 1.4 + alea(i)) % 1, a = i * 2.4; if (u > 0 && u < 1) sp(L, [x + Math.cos(a) * v * 1.2, 0.1 + 1.6 * v * (1 - v) * 2, z + Math.sin(a) * v * 1.2], [0.09 * (1 - v), 0.09 * (1 - v), 0.09 * (1 - v)], "#FFD060", "lum", undefined, null, 1.7); }
  // l'encre se répand : une vague de cubes d'or part du nom, enfle, se dresse, et devient la médaille
  if (T < k.vague) return;
  const t = T - k.vague, monte = (q: number) => k01(T, k.medaille - 1.35 + 0.45 * q, k.medaille - 0.35 + 0.35 * q), fini = k01(T, k.medaille - 0.12, k.medaille + 0.12);
  for (let i = 0; i < N_OR; i++) for (let j = 0; j < N_OR; j++) {
    const g = i * N_OR + j, X = (i - (N_OR - 1) / 2) * PAS_OR * 1.12, Z = NOM_Z + (j - (N_OR - 1) / 2) * PAS_OR, r = Math.hypot(X * 0.55, (Z - NOM_Z) * 1.2), f = lisse((t * 9 - r) / 1.4); if (f < 0.02) continue;
    const w = 0.5 + 0.5 * Math.sin(X * 0.75 - t * 5.5 + Z * 0.5), pres = Math.hypot(X - PLACE_OR[0], Z - PLACE_OR[2]) < 1.1 ? 0 : 1, h = pres * f * (0.12 + 0.62 * w * lisse(t / 0.8)) * (1 + 3.2 * k01(-Z, 0.1, 2.0) * lisse((t - 0.6) / 0.8)), m = monte(alea(g * 3)); const a = alea(g * 7) * 2 * PI, R = R_MED * Math.sqrt(alea(g * 11)), but: V3 = [MEDAILLE[0] + Math.cos(a) * R, MEDAILLE[1] + Math.sin(a) * R, MEDAILLE[2] - 0.1 + 0.25 * alea(g)];
    if (m > 0.985 && fini > 0.9) continue; const p0: V3 = [X, h / 2, Z], q = m3(p0, but, m), arc = Math.sin(PI * m); const e2 = mel(PAS_OR * 1.0, 0.36, m);
    B(L, [q[0] + arc * 1.6 * Math.cos(a), q[1] + arc * (1.2 + 1.6 * alea(g * 5)), q[2] + arc * 1.4 * Math.sin(a)], [e2, mel(Math.max(0.04, h), 0.36, m), mel(PAS_OR, 0.36, m)], w > 0.72 ? "#FFE489" : g % 3 ? "#FFCB3E" : "#F2AE24", "lisse", [m * 3 * alea(g), m * 4 * alea(g * 2), 0]);
  }
  if (fini > 0) medailleOr(L, tr(null, MEDAILLE, [0.04 * Math.sin(T), 0.22 * Math.sin((T - k.medaille) * 1.2), 0]), (R_MED * 2.5) * (0.7 + 0.3 * fini) * (1 + 0.05 * Math.exp(-Math.max(0, T - k.medaille) * 5)));
  if (fini > 0.5) for (let i = 0; i < 26; i++) { const a = i * 2.4, v = (T * 0.5 + alea(i)) % 1; sp(L, [MEDAILLE[0] + Math.cos(a) * (4.8 + 2.6 * v), MEDAILLE[1] + Math.sin(a) * (4.8 + 2.6 * v), MEDAILLE[2] + 0.4], [0.12 * (1 - v), 0.12 * (1 - v), 0.12 * (1 - v)], "#FFDF90", "lum", undefined, null, 1.5); }
}

// ------------------------------------------------------------------ Stockholm
function stockholm(L: ListeO, T: number, k: KK, cam: Cam3): void {
  neige(L, T, { c: [-1.4, 3.4, -9], s: [12, 8, 7] }, 150, 1.0); lampePetrole(L, [1.18, 1.18, -0.42], T, 1, "#3E7A5E", 1.05); tasse(L, [1.5, 1.18, 0.05]); vapeur(L, [1.5, 1.4, 0.05], T, cam.pos, { n: 3, h: 0.6, r: 0.18, force: 0.18 });
  // la réponse qu'il écrit pour prévenir Pierre
  B(L, [-0.32, 1.197, -0.42], [0.7, 0.012, 0.86], "#F0F4F6", "papier"); const u = k01(T, k.ecritM, k.previent + 1.2); for (let i = 0; i < 4; i++) { const v = Math.min(1, Math.max(0, u * 4 - i)); if (v > 0) B(L, [-0.32 - 0.25 + 0.25 * v, 1.206, -0.7 + i * 0.13], [0.5 * v, 0.004, 0.024], "#34406A", "mat"); }
  const PL2 = tr(null, [-1.3, 1.5, 0.12], [-0.12, 0.04, 0]); B(L, [0, 0, -0.05], [1.42, 0.42, 0.06], "#6A4426", "bois", undefined, PL2); etiquette(L, PL2, 1.3, texNom("Gösta Mittag-Leffler", 1)); for (const x of [-0.5, 0.5]) B(L, [-1.3 + x, 1.25, 0.08], [0.1, 0.2, 0.22], "#6A4426", "bois");
}

// ------------------------------------------------------------------ Chez les Curie
function maison(L: ListeO, d: Donnees, T: number, s: Seg, k: KK, cam: Cam3): void {
  const g = s.slice(0, 3);
  if (g === "COM") {
    lampePetrole(L, [-1.66, 1.18, 0.0], T, 0.22, "#E8D8B0", 0.9); encrier(L, [-0.1, 1.18, 0.15]);
    if (s === "COM-1") { cahier(L, tr(null, [0.62, 1.18, -0.42]), 1, 0.86); tasse(L, [1.5, 1.18, 0.1]); vapeur(L, [1.5, 1.4, 0.1], T, cam.pos, { n: 3, h: 0.6, r: 0.16, force: 0.16 }); }
    else { const p = feuilleComite(d, T); feuille(L, aPlat(p, s === "COM-3" ? 0.0 : 0.06), [0.72, 0.96], texComite(s === "COM-2" ? k01(T, k.ecritP, fin(d, "COM-2") - 0.15) : 1)); cahier(L, tr(null, [1.3, 1.18, 0.32], [0, 0.3, 0]), 0, 0.86); B(L, [-1.28, 1.19, -0.42], [0.6, 0.012, 0.8], "#D4E0EA", "papier", [0, 0.24, 0]); }
    poussiere(L, T, { c: [-2.4, 2.4, -1.6], s: [3, 2.4, 2.6] }, 24);
  }
  if (g === "BRE") {
    if (s === "BRE-1") { B(L, [0, 6.6, 6.1], [14, 3.8, 0.2], "#C89F6C", "platre"); for (const q of [-6, 6]) B(L, [q, 6.6, 1], [0.2, 3.8, 11], "#C89F6C", "platre"); B(L, [TUBE[0], 1.24, TUBE[2]], [0.5, 0.1, 0.34], "#8A5E38", "bois"); C(L, [TUBE[0], 1.36, TUBE[2]], [0.2, 0.16, 0.2], "#8A5E38", "bois"); tubeRadium(L, tr(null, TUBE), T, 1, 1.25); cahier(L, tr(null, [-1.2, 1.18, 0]), 0, 0.86); return; }
    const x0 = -1.42, n = Math.round(mel(2, 14, s === "BRE-2" ? k01(T, k.billets, k.argent + 0.1) : 1)), prend = s === "BRE-4" ? 1 : 0;
    if (s === "BRE-2" || s === "BRE-3") for (let p = 0; p < 3; p++) { const h = p === 1 ? n : Math.round(n * (p ? 0.62 : 0.78)), P: V3 = [x0 + 0.12 + p * 0.36, 1.18, 0.12 + 0.34 * (p % 2)]; for (let i = 0; i < h; i++) { const saut = s === "BRE-2" && i > h - 3 ? 0.12 * (1 - k01(T, k.argent, k.argent + 0.1)) : 0, M = tr(null, [P[0] + 0.02 * (alea(i * 3 + p) - 0.5), P[1] + 0.02 + i * 0.043 + saut, P[2]], [0, 0.12 * (alea(i * 5 + p) - 0.5), 0]); B(L, [0, 0, 0], [0.62, 0.036, 0.33], i % 2 ? "#C8D4E4" : "#B4C4DA", "papier", undefined, M); if (i % 6 === 5) B(L, [0, 0, 0], [0.09, 0.04, 0.34], "#B8443A", "papier", undefined, M); if (i === h - 1) pq(L, [0, 0.02, 0], [0.62, 0.33], texBillet(), { M, r: [-PI / 2, 0, 0], rug: 0.9 }); } }
    if (s === "BRE-2") { feuille(L, tr(null, [0.86, 1.5, 0.12], [-0.72, 0, 0]), [0.72, 0.99], texBrevet()); B(L, [0.86, 1.34, -0.12], [0.5, 0.3, 0.1], "#7A5030", "bois", [-0.72, 0, 0]); }
    if (s === "BRE-3") { const v = k01(T, k.methode - 0.1, k.methode + 0.3); feuille(L, tr(null, [mel(0.78, 0.62, v), mel(1.36, 1.5, v), mel(0.14, 0.24, v)], [-0.9 + 0.2 * v, 0, 0]), [0.68, 0.93], texMethode(0)); }
    if (s === "BRE-4") mains(L, d, T, k);
    if (s === "BRE-5") {
      for (let i = 0; i < 7; i++) pechblende(L, [0.5 + 0.34 * (i % 3) - 0.1 * (i > 5 ? 2 : 0), 1.18 + (i > 5 ? 0.24 : 0), 0.05 + 0.32 * Math.floor((i % 6) / 3)], 0.42, i * 7);
      for (let i = 0; i < 5; i++) { const t = T - k.peine + 0.1 - i * 0.09; if (t < 0) continue; const p1: V3 = [-0.52 + 0.24 * (i - 2) + 0.08, 1.2, 0.02 + 0.2 * (i % 2)], tc = 0.36, u = Math.min(1, t / tc), y = t < tc ? mel(1.6, 1.2, u * u) : 1.2 + 0.1 * Math.abs(Math.sin((t - tc) * 14)) * Math.exp(-(t - tc) * 7); C(L, [mel(-0.42, p1[0], u), y, mel(-0.3, p1[2], u)], [0.2, 0.03, 0.2], i % 2 ? "#D8DCE4" : "#C88A4A", "metal", [t < 1 ? 3 * Math.exp(-t * 5) : 0, i, 0]); }
    }
    void prend; poussiere(L, T, { c: [-2.4, 2.4, -1.6], s: [3, 2.4, 2.6] }, 20);
  }
  if (g === "SEU") {
    manteauPendu(L, tr(null, [PATERE[0], PATERE[1], -3.62]), T, MANTEAU, 0.96); cahier(L, tr(null, [-1.16, 1.18, -0.4]), 0, 0.86); etiquette(L, tr(null, [-0.88, 1.27, -0.36], [-PI / 2, 0, 0]), 0.52, texNom("Pierre Curie", 1)); tasse(L, [-0.42, 1.18, -0.1], "#E8E4DA", "#E8E4DA"); if (s !== "SEU-1") { cahier(L, tr(null, [0.56, 1.18, -0.36]), 0, 0.86, "#3A3440"); if (s === "SEU-2") lampePetrole(L, [1.68, 1.18, -0.2], T, 0.45, "#E8D8B0", 0.85); }
    poussiere(L, T * 0.6, { c: [-2.2, 2.4, -1.4], s: [3.4, 2.6, 3] }, 26, "#E4ECF6", 0.8); rai(L, [-3.2, 3.6, -3.8], [-1.4, 0.4, -0.6], 1.1, cam.pos, 0.15);
  }
}
/** Des mains de partout prennent la méthode. */
function mains(L: ListeO, d: Donnees, T: number, k: KK): void {
  const A = deb(d, "BRE-4"), M: Array<[number, number, number, string]> = [[-2.5, 1.0, 0.0, "#4A5268"], [-1.5, 2.3, 0.18, "#7A4A44"], [-0.4, 2.7, 0.34, "#3E5E4A"], [0.7, 2.6, 0.1, "#6A5244"], [1.7, 2.2, 0.26, "#5E5468"], [2.6, 0.8, 0.06, "#3E4A5E"], [-2.6, -0.1, 0.42, "#8A6A3A"], [2.7, -0.2, 0.5, "#7A3E4A"]]; void k;
  M.forEach(([x, z, r, c], i) => {
    const t = T - A - r * 0.9, va = lisse(t / 0.42), part = lisse((t - 0.55) / 0.7), l = Math.hypot(x, z), D: V3 = [x / l, 0, z / l], but: V3 = [D[0] * 1.0 + 0.1 * Math.sin(i), 1.36, 0.12 + D[2] * 0.42], loin: V3 = [x * 1.55, 1.75, z * 1.3 + 0.3], m = m3(m3(loin, but, va), loin, part * 0.62), f: V3 = [m[0] - D[0] * 0.3, m[1] - 0.08, m[2] - D[2] * 0.3];
    const bras = brasSeul(L, [m[0] + D[0] * 1.2, m[1] + 0.5, m[2] + D[2] * 1.2], m, { haut: c, poignet: "#F0E8DA", peau: ["#F2D2B4", "#E2B08A", "#EBC09A", "#D8A07A"][i % 4] }, [D[2], 0.4, -D[0]], 0.92);
    const plus = Math.abs(D[0]) > 0.7 ? 3 : 1.3; bx(L, [0, 1.7 + plus / 2, 0], [0.37, plus, 0.38], c, "tissu", undefined, bras, undefined, false); // la manche continue hors du cadre : jamais un bras coupé net
    feuille(L, tr(null, va < 0.98 ? [but[0] - D[0] * 0.3, 1.2 + 0.012 * i, but[2] - D[2] * 0.3] : f, [-PI / 2 + 0.3 * part, 0.4 * (alea(i * 3) - 0.5), 0], 1, "YXZ"), [0.56, 0.77], texMethode(i % 3));
  });
  for (let i = 0; i < 5; i++) feuille(L, aPlat([-0.5 + 0.25 * i, 1.195 + 0.004 * i, 0.05 + 0.06 * (i % 2)], 0.3 * (alea(i * 9) - 0.5)), [0.56, 0.77], texMethode(i % 3));
}

// ------------------------------------------------------------------ Le berceau d'Ève
function chambre(L: ListeO, T: number): void {
  const [x, , z] = BERCEAU, M = tr(null, [x, 0, z], [0, 0, balance(T)]), W = "#C8965A", W2 = "#E0B884";
  for (const s of [-1, 1]) { B(L, [s * 0.5, 0.72, 0], [0.07, 0.5, 1.5], W, "bois", [0, 0, -s * 0.12], M); for (let i = 0; i < 5; i++) B(L, [s * 0.545, 0.72, -0.6 + i * 0.3], [0.05, 0.42, 0.08], W2, "bois", [0, 0, -s * 0.12], M); B(L, [s * 0.535, 0.99, 0], [0.1, 0.07, 1.56], W2, "bois", undefined, M); }
  B(L, [0, 0.46, 0], [0.92, 0.08, 1.46], W, "bois", undefined, M); B(L, [0, 0.66, 0.75], [1.04, 0.5, 0.07], W, "bois", undefined, M); B(L, [0, 0.93, 0.75], [1.12, 0.08, 0.1], W2, "bois", undefined, M); B(L, [0, 1.12, -0.76], [1.08, 1.4, 0.08], W, "bois", undefined, M); B(L, [0, 1.84, -0.76], [1.16, 0.09, 0.12], W2, "bois", undefined, M); 
  for (const q of [-0.56, 0.56]) for (let i = 0; i < 7; i++) { const a = -0.72 + i * 0.24; B(L, [Math.sin(a) * 0.86, 1.02 - Math.cos(a) * 0.96, q], [0.22, 0.09, 0.1], "#A87440", "bois", [0, 0, a], M); }
  B(L, [0, 0.58, -0.05], [0.84, 0.18, 1.34], "#F6F0E4", "tissu", undefined, M); B(L, [0, 0.76, -0.52], [0.72, 0.2, 0.36], "#FFFFFF", "tissu", [0.35, 0, 0], M); B(L, [0, 0.82, 0.36], [0.86, 0.2, 0.72], "#E8A89A", "laine", [0.06, 0, 0], M); B(L, [0, 0.94, 0.03], [0.88, 0.1, 0.16], "#FBF4E8", "laine", undefined, M); for (let i = 0; i < 3; i++) B(L, [-0.27 + i * 0.27, 0.93, 0.4], [0.12, 0.02, 0.12], "#F6D8C8", "laine", [0.06, 0.78, 0], M);
  etiquette(L, tr(M, [0, 1.66, -0.7]), 0.84, texNom("Ève", 1)); lampePetrole(L, [-4.9, 1.0, -1.0], T, 1, "#F2DCC0", 1.1); poussiere(L, T, { c: [-2.2, 2.4, -1.4], s: [3, 2.4, 3] }, 26);
  for (let i = 0; i < 5; i++) { const a = T * 0.5 + (i * 2 * PI) / 5, p: V3 = [x + Math.cos(a) * 0.42, 3.05 + 0.04 * Math.sin(T * 1.4 + i), z - 0.7 + Math.sin(a) * 0.42]; tube(L, [p[0], 3.42, p[2]], p, 0.014, "#8A7A5A"); B(L, p, [0.17, 0.17, 0.04], ["#E8B040", "#D8604A", "#5A86B8", "#7AA86A", "#E8D8B0"][i], "bois", [0, -a, 0.78]); } C(L, [x, 3.44, z - 0.7], [0.95, 0.04, 0.95], "#C8965A", "bois"); tube(L, [x, 3.44, z - 0.7], [x, 6, z - 0.7], 0.02, "#8A7A5A");
}

// ------------------------------------------------------------------ La rue, le 19 avril 1906
/** Voiture : abscisse, et position z au temps T (5 u/s ; ne s'arrête qu'après). */
export const X_VOIT = -0.4, V_VOIT = 5.4;
export const zVoit = (k: KK, T: number): number => -8.5 - (k.glisse - T) * V_VOIT;
/** Roue du plan RUE-4 : z du moyeu arrière. */
export const zRoue = (k: KK, D: number, T: number): number => (T - D) * 3.4 - 1.5;
/** Le chapeau : [position, angle, penchant]. */
export function etatChapeau(T: number, D: number): [V3, number, number] { const t = Math.max(0, T - D + 0.35), v = 1 - Math.exp(-t * 1.5), pen = 0.5 * Math.exp(-t * 1.9); return [[0.35 + 0.5 * v, 0.02 + 0.62 * Math.sin(pen), 0.75 + 0.35 * v], 10.5 * v + 0.1 * t * Math.exp(-t), pen]; }
function rue(L: ListeO, d: Donnees, T: number, s: Seg, k: KK, cam: Cam3): void {
  const D = deb(d, s), lent = s === "RUE-5" ? D + (T - D) * 0.72 : s === "RUE-4" ? D + (T - D) * 0.7 : T, lx = cam.look[0] - cam.pos[0], lz = cam.look[2] - cam.pos[2], n = Math.hypot(lx, lz) || 1, haut = s === "RUE-1";
  const c: V3 = [cam.pos[0] + (lx / n) * 7.8, 4.4, cam.pos[2] + (lz / n) * 7.8]; pluie(L, lent, { c, s: haut ? [16, 13, 18] : [10, 9, 9.5] }, haut ? 260 : 190, "#C8D8EC", 0.12, 13); impacts(L, lent, { c: [cam.pos[0] + (lx / n) * 4.5, 0.02, cam.pos[2] + (lz / n) * 4.5], s: [9, 0, 8] }, 34, "#D8E6F6");
  if (haut || s === "RUE-2") { const z = zVoit(k, T); voiture(L, tr(null, [X_VOIT, 0, z]), z); voiture(L, tr(null, [2.7, 0, 1 - (T - deb(d, "RUE-1")) * 3.6 - 14], [0, PI, 0]), T * 3.6, true); }
  if (s === "RUE-3") for (let i = 0; i < 14; i++) { const t = T - k.glisse - 0.02 * i * alea(i); if (t < 0 || t > 0.6) continue; const a = i * 2.4; sp(L, [-0.2 + Math.cos(a) * t * 1.7, 0.03 + 1.9 * t - 5 * t * t, 0.5 + Math.sin(a) * t * 1.2 + 0.5 * t], [0.04, 0.055, 0.04], "#8FA8C2", "lisse"); }
  if (s === "RUE-4") { const z = zRoue(k, D, T); voiture(L, tr(null, [0, 0, z + 1.15]), z * 1.0, false, 0); for (let i = 0; i < 26; i++) { const t = ((T - D) * 1.7 + alea(i)) % 1, a = 0.4 + 1.5 * alea(i * 3); sp(L, [1.02 + 0.5 * (alea(i * 5) - 0.4) * t, 0.05 + 1.3 * t * Math.sin(a) - 1.2 * t * t, z - 0.25 - 1.7 * t * Math.cos(a * 0.6)], [0.035, 0.05, 0.035], "#8FA8C2", "lisse"); } }
  if (s === "RUE-5") {
    const [p, a, pen] = etatChapeau(T, D); chapeau(L, tr(null, p, [pen, a, pen * 0.4], 1.0, "YXZ"), GENS.pierre.c3 ? "#4A3A2C" : "#4A3A2C", "#D8C6A6");
    // le parapluie ouvert roule en arc autour de sa poignée, puis s'arrête
    const u = 1 - Math.exp(-Math.max(0, T - D + 0.3) * 0.95), r = mel(2.7, 1.05, u); parapluie(L, tr(null, [-2.75, 0.07, -0.9], [PI / 2 - 0.71, r, 0], 1, "YXZ"), "#23252F", 1); for (const f of [-1, 1]) void f;
  }
  vapeur(L, [-5.9, 0.2, -11], T, cam.pos, { n: 4, h: 2.4, r: 0.9, force: 0.12 });
}

// ------------------------------------------------------------------ La Sorbonne
function amphi(L: ListeO, d: Donnees, T: number, s: Seg, cam: Cam3): void {
  const de = s === "AMP-2" ? 1 : 0; RANGS.forEach((q, i) => { if ((de || s === "AMP-5") && Math.hypot(q.x - cam.pos[0], q.z - cam.pos[2]) < 2.2) return; if (s === "AMP-5" && Math.abs(q.x) < 1.7) return; spectateur(L, tr(null, [q.x, q.y + 0.45, q.z + 0.16], [0, PI + 0.12 * Math.sign(q.x) * Math.min(1, Math.abs(q.x) / 5) + (de ? 0.35 * k01(q.z, 12, 3) : 0), 0]), i, T, { femme: i % 9 === 4, chapeau: false, n: 1.12 }); });
  // le couloir de lumière, de la porte jusqu'à la chaire
  pq(L, [-4.0, 0.02, -2.4], [2.5, 9.4], texTapisLumiere(), { r: [-PI / 2, 0, PI / 2], alpha: true, brut: 0.5, additif: true });
  poussiere(L, T, { c: [0, 3.2, 0.6], s: [12, 4.4, 5] }, 56, "#FFEFC8", 1.0); rai(L, [8.2, 6.8, -0.1], [2.6, 1.2, -1.2], 1.6, cam.pos, 0.12); void PORTE_AMPHI; void CHAIRE;
}
function couloir(L: ListeO, d: Donnees, T: number, k: KK): void {
  const [x, y] = CADRE, g = glisseNom(d, T), h = CADRE_L; etiquette(L, tr(null, [x, y - 0.04, 0.236]), h, texNom("Pierre Curie", 1)); if (T > k.poste + 0.1) etiquette(L, tr(null, [x + g, y - 0.04, 0.29]), h, texNom("Marie Curie", 1)); poussiere(L, T, { c: [0, 2.8, 1.6], s: [8, 3.6, 3] }, 34, "#FFEFC8", 1.0);
}

const effets = (d: Donnees, T: number, cam: Cam3, ou: string): ListeO => {
  const L = liste(), s = H.seg(d, T), k = K(d);
  switch (ou as Decor) {
    case "salon": salon(L, d, T, s, k, cam); break; case "macro": macro(L, d, T, s, k); break; case "papier": papier(L, d, T, s, k, cam); break; case "or": nomOr(L, d, T, k); break; case "stockholm": stockholm(L, T, k, cam); break;
    case "maison": maison(L, d, T, s, k, cam); break; case "chambre": chambre(L, T); break; case "rue": rue(L, d, T, s, k, cam); break; case "couloir": couloir(L, d, T, k); break; case "amphi": amphi(L, d, T, s, cam); break;
  }
  return L;
};
/** Sièges de la pièce des Curie : vrais appuis pour le détecteur. */
const mobile = (d: Donnees, T: number, ou: string): ListeO => { const L = liste(), s = H.seg(d, T); if (ou === "maison" && s.startsWith("COM")) tabouretBois(L, [1.02, 0, -1.42], 0.46, 0.2); if (ou === "maison" && s.startsWith("SEU")) for (const x of [-0.92, 0.92]) tabouretBois(L, [x, 0, -1.42], 0.46, x); return L; };

// ------------------------------------------------------------------ Lumières
const LP = (p: V3, c: string, i: number, dd = 9): Lampe => ({ p, c, i, dd });
const E = ECLAIRAGES, IN = E.interieur, NU = E.interieurNuit;
function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const s = H.seg(d, T), k = K(d);
  switch (ou as Decor) {
    case "salon": { const f = s === "ABS-2" ? 1 : 0; return { ...IN, hemi: [f ? "#C8D4F0" : "#FFF0DA", "#A88868", f ? 0.75 : 0.85], soleil: { dir: [-0.75, 0.62, 0.6], c: f ? "#D8E2FF" : "#FFE8C2", i: 1.75, ombre: 0.5 }, appoint: [f ? "#E4EAFF" : "#FFEEDA", 0.36], lampes: [LP([0, 4.6, 1.4], f ? "#C8D4FF" : "#FFD48E", 5, 11), LP([-6.6, 3, 1.6], "#E4EEFF", 3.5, 9), LP([0, 1.2, -3.5], "#FF9A4A", 2, 5)] }; }
    case "macro": { const v = s === "ABS-1" ? k01(T, k.goutte + 0.6, k.goutte + 1.6) : 0; return { ...IN, hemi: ["#FFEAD0", "#7A5444", mel(0.62, 0.42, v)], soleil: { dir: [-0.7, 0.85, -0.25], c: "#FFE0B0", i: mel(1.35, 0.95, v), ombre: 0.6, zone: 9 }, appoint: ["#FFE8D0", 0.12], lampes: [LP([-1.7, 2.7, -3.5], "#FFB45A", 3.2, 9), LP([3.4, 3.4, 2.6], "#C8D8FF", 1.4, 8)] }; }
    case "papier": return { ...E.jour, ciel: { ...E.jour.ciel, zen: "#B8A47A", mil: "#DCCBA2", hor: "#F2E6C6" }, envI: 0.35, hemi: ["#FFF6E2", "#C8AE84", 0.85], soleil: { dir: [0.55, 0.8, 0.7], c: "#FFEFD2", i: 1.6, ombre: 0.6 }, appoint: ["#FFF2E0", 0.28], lampes: s === "ABS-3" ? [LP([CHAUD[0], 0.5, CHAUD[2] + 0.8], "#FF9A4A", 2.6, 5)] : [] };
    case "or": { const u = k01(T, k.nom0, k.nom1), v = k01(T, k.vague, k.vague + 0.8), m = k01(T, k.medaille - 0.4, k.medaille + 0.1); return { ...NU, ciel: { ...NU.ciel, zen: "#1A1638", mil: "#3A2E54", hor: "#7A5A5A" }, envI: 0.42, hemi: ["#C8B8D8", "#8A6A48", 0.7], soleil: { dir: [-0.35, 0.85, 0.7], c: "#FFEBC8", i: 1.35, ombre: 0.55, zone: 20 }, appoint: ["#FFE6C0", 0.34], lampes: [LP([1.0, 1.5, 3.6], "#FFC04A", 1.2 + 2.2 * u + 2.4 * v, 9), LP([-3.2, 2.2, 4.4], "#FFB53C", 2.4 * v, 9), LP([MEDAILLE[0], MEDAILLE[1], MEDAILLE[2] + 4], "#FFD070", 7 * m, 16)] }; }
    case "stockholm": return { ...IN, ciel: { ...E.gris.ciel, zen: "#7C98C0", mil: "#B4C8E0", hor: "#E4ECF4" }, envI: 0.45, hemi: ["#DCE8FA", "#B49A78", 0.9], soleil: { dir: [-0.5, 0.75, 0.7], c: "#F2F2FF", i: 1.25, ombre: 0.45 }, appoint: ["#FFEEDC", 0.4], lampes: [LP([1.18, 2.1, -0.1], "#FFC47A", 2.4, 6), LP([-1.5, 3.2, -3.2], "#D4E4FF", 2.8, 7), LP([3.7, 1.0, -1.9], "#FF9A4A", 2, 5)] };
    case "maison": {
      const g = s.slice(0, 3);
      if (s === "BRE-1") return { ...NU, hemi: ["#A8C4D0", "#5A4A48", 0.72], soleil: { dir: [0.2, 0.7, -0.75], c: "#C8D8F0", i: 0.75, ombre: 0.45 }, appoint: ["#FFE0C0", 0.5], lampes: [lampeRadium([TUBE[0], TUBE[1] - 0.05, TUBE[2] + 0.2], T, 1.5), LP([0, 3.6, 0.6], "#FFD0A0", 2.4, 8), LP([-3.4, 2.4, 0.4], "#A8BCF0", 1.8, 7)] };
      if (g === "SEU") return { ...IN, ciel: { ...E.gris.ciel }, envI: 0.4, hemi: ["#D0DCEC", "#8A7C74", 0.82], soleil: { dir: [-0.6, 0.72, 0.6], c: "#E4ECFA", i: 1.15, ombre: 0.5 }, appoint: ["#F4EEEA", 0.36], lampes: [LP([-3.0, 2.9, -2.8], "#C8DAF6", 3, 7), ...(s === "SEU-1" ? [LP([1.9, 2.7, -1.6], "#FFE2C4", 1.4, 4.5)] : [LP(s === "SEU-2" ? [1.68, 2.2, 0.1] : [2.3, 2.7, 0.9], "#FFD0A0", s === "SEU-2" ? 1.3 : 1.1, 5)])] };
      return { ...IN, hemi: ["#FFECD2", "#A8805A", 0.85], soleil: { dir: [-0.6, 0.75, 0.68], c: "#FFE4BC", i: 1.6, ombre: 0.5 }, appoint: ["#FFECD8", 0.36], lampes: [LP([-3.0, 2.9, -2.8], "#DCE8FF", 2.8, 7), LP(g === "COM" ? [-0.8, 3.3, 1.4] : [1.6, 3.4, 0.6], "#FFC47E", 2.2, 7)] };
    }
    case "chambre": return { ...IN, hemi: ["#FFEAD6", "#B08A70", 0.88], soleil: { dir: [-0.55, 0.75, 0.7], c: "#FFE2B8", i: 1.55, ombre: 0.45 }, appoint: ["#FFECD8", 0.34], lampes: [LP([-3.0, 2.7, -2.6], "#FFE4B4", 2.8, 7), LP([2.6, 3.3, 1.4], "#FFD2A4", 1.8, 7)] };
    case "rue": return { ...E.gris, ciel: { ...E.gris.ciel, zen: "#5A6C84", mil: "#8E9EB2", hor: "#C4CCD4" }, envI: 0.62, hemi: ["#C4D4EA", "#7A7E8C", 1.0], soleil: { dir: [0.35, 0.8, 0.6], c: "#DCE6F6", i: 0.95, ombre: 0.4, zone: s === "RUE-1" ? 22 : 11 }, appoint: ["#F2ECE8", s === "RUE-2" ? 0.42 : 0.24], lampes: s === "RUE-1" || s === "RUE-2" ? [LP([-5.0, 4.4, -3.2], "#FFC878", 5, 10), LP([5.0, 4.4, -9.3], "#FFC878", 5, 10), LP([-5.6, 2.4, -1.0], "#FFC078", 2, 7), LP([5.2, 2.4, -4.6], "#FFC078", 2, 7)] : s === "RUE-5" ? [LP([-5.0, 4.4, -3.2], "#FFC878", 5, 11), LP([4.6, 2.6, 0.4], "#FFC078", 1.6, 8)] : [LP([-5.0, 4.4, -3.2], "#FFC878", 4, 11)] };
    case "couloir": return { ...IN, hemi: ["#FFF2E0", "#A89070", 0.9], soleil: { dir: [-0.35, 0.72, 0.8], c: "#FFEBCC", i: 1.45, ombre: 0.45 }, appoint: ["#FFF0E0", 0.36], lampes: [LP([0, 2.6, 1.0], "#FFD89A", 3, 7), LP([4.6, 3.8, 1.2], "#FFE0AC", 2, 6)] };
    default: { const seul = s === "AMP-2" ? 0.62 : 0.72; return { ...IN, hemi: ["#FFEED8", "#9A7C60", seul], soleil: { dir: [0.8, 0.72, 0.5], c: "#FFEAC4", i: 1.5, ombre: 0.55, zone: 13 }, appoint: ["#FFEEDC", s === "AMP-5" ? 0.035 : 0.36], lampes: [...(s === "AMP-5" ? [LP([0, 3.7, 2.4], "#FFEEDC", 4.5, 6)] : []), LP([0.4, 4.6, 0.4], "#FFE4B4", s === "AMP-5" ? 5 : 4, 8), LP([-7.2, 2.4, -2.3], "#FFDCA0", 4, 7), LP([-4, 6.4, 4.4], "#FFDCA8", s === "AMP-5" ? 1.6 : 3.4, 11), LP([4, 6.4, 4.4], "#FFDCA8", s === "AMP-5" ? 1.6 : 3.4, 11)] }; }
  }
}
const memo = new Map<string, ListeO>();
const fixe = (ou: string): ListeO => memo.get(ou) ?? (memo.set(ou, ["salon", "macro", "stockholm", "maison", "chambre"].includes(ou) ? decor1(ou) : decor2(ou)), memo.get(ou)!);
void ENCRIER; void fen; void livres; void nuance; void plume; void pt; void NOIRE;
export const LIEU: LieuAtelier = { id: "nom", ou: (d, T) => decorDe(H.seg(d, T)), acteurs: jeu, fixe, mobile, effets, lumiere };
