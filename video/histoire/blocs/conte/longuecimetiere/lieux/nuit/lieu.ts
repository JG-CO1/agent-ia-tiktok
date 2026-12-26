/**
 * Lieu « nuit » : les chapitres 4 et 5 (la deuxième cloche, le douze mars), le cœur du film. Bleu profond, brume au ras des tombes, une seule source chaude à la fois.
 * Table des plans et partition des cloches : `coupe.ts` ; décors fixes : `decor.ts` ; qui joue : `jeu.ts` ; objets et effets : `objets.ts` ; caméras : `plans.ts` ; bruitages : `sons.ts`. PUR.
 */
import { rai, suspension, vapeur } from "../../../atelier/decors";
import { bx, liste, type ListeO } from "../../../atelier/dessin";
import type { Eclairage, Lampe } from "../../../atelier/Scene";
import type { Donnees } from "../../../atelier/temps";
import { PI, borne, k01, lisse, mel, pt, tr, type V3 } from "../../../fleurs/poses";
import { CITRON, FOSSES, HEURE, LANTERNES, PETITE, PORTE_DOS, brume, centreCloche, chat, clocheBronze, cloches, couronne, envol, faisceau, gateau, halo, lampeTorche, lanterne, lanternes, ou as lieuDe, partGateau, petiteCuillere, sonne, terre, vitraux, type ActeurM, type LieuLC } from "../../commun";
import { arceauDe, TOMBE } from "../../commun";
import { A_ENF, A_GAT, A_MAMAN, A_TROIS, CH_ENF, E_ASS, E_GAT, FOURNEAU, HAUT, H_TAB, TAB, ZF, archeDe, clochesCrete } from "../maison/decor";
import { H, K, av, crescendo, deb, duo, entreP, finDe, ouA, partition, type Seg } from "./coupe";
import { ARROSOIR, FLEURS, fixe } from "./decor";
import { L_ARM, L_DATE, P_ENT, P_VIDE, armandTient, jeu, torche, type Torche } from "./jeu";
import { bocal, escalier, mousse, ondesSol, retombe, rond, soucoupe, voile } from "./objets";
import { tDoigt } from "./jeu";

const CM = centreCloche("maman"), CP = centreCloche("petite"), AM = arceauDe(TOMBE("maman"));
// ------------------------------------------------------------------ Éclairages
const la = (p: V3, c: string, i: number, dd = 12): Lampe => ({ p, c, i, dd });
/** Minuit : le bleu du Short, un peu plus de ciel pour lire les visages. */
const NUIT: Eclairage = { ...HEURE.nuit, envI: 0.34, hemi: ["#7F9BEA", "#3E4C7C", 0.8], soleil: { ...HEURE.nuit.soleil, c: "#A4BCFA", i: 1.2 }, appoint: ["#CAD8FF", 0.3] };
/** La lune vient du fond (le nord-ouest) : contre-jour bleu sur les épaules quand la caméra est au sud. */
const CONTRE: Eclairage = { ...NUIT, soleil: { ...NUIT.soleil, dir: [-0.55, 0.72, -0.45], i: 1.25 } };
const LANT = "#FFB860", TORCHE = "#FFDDA2";
const BEAU = HEURE.beau.ciel, CITRON_E: Eclairage = { ...HEURE.citron, ciel: BEAU, envI: 0.34, hemi: ["#FFF6DC", "#D8A860", 0.82], soleil: { dir: [-0.5, 0.75, 0.75], c: "#FFECC0", i: 1.5, ombre: 0.5 }, appoint: ["#FFF6E4", 0.22], lampes: [la([1.2, 3.9, 0.9], "#FFE0A0", 8, 11), la([1.5, 3.1, -4.0], "#E8F4FF", 6, 8), la([-3.4, 3.4, -1.6], "#FFE2A8", 5, 9)] };
const PRINT: Eclairage = { ...HEURE.beau, soleil: { ...HEURE.beau.soleil, dir: [0.6, 0.7, 0.5] } }, ETE: Eclairage = { ...HEURE.beau, soleil: { dir: [-0.35, 0.85, 0.35], c: "#FFF2D0", i: 2.7, ombre: 0.7 } }, AUTO: Eclairage = { ...HEURE.or, soleil: { ...HEURE.or.soleil, dir: [0.7, 0.5, 0.5] } };
/** Ce que la torche éclaire : une lampe placée un peu en avant de la cible, jamais collée à ce qu'elle montre (sinon tout brûle). */
function eclat(s: Seg, to: Torche): Lampe {
  if (s === "OBJ-7" || s === "SOU-2") return la([to.p[0] + 0.3, 1.75, to.p[2] + 0.5], TORCHE, 3.4, 8); if (to.p === L_DATE) return la([5.0, 1.55, -29.9], TORCHE, 10, 11); if (entreP(s, "TOM-2", "OBJ-3")) return la([5.5, 2.0, -29.7], TORCHE, 11, 11);
  const c = to.cible, p = to.p, dx = p[0] - c[0], dz = p[2] - c[2], n = Math.max(0.2, Math.hypot(dx, dz)), r = Math.min(1.7, 0.8 * n); return la([c[0] + dx / n * r, Math.max(1.05, c[1] + 0.95), c[2] + dz / n * r], TORCHE, s.startsWith("MAR") ? 7 : 6, 10);
}
const devant = (a: ActeurM | undefined, x: number, y: number, z: number): V3 | null => { if (!a) return null; const t = lieuDe(a, "tete"); return [t[0] + z * Math.sin(a.ry) + x * Math.cos(a.ry), t[1] + y, t[2] + z * Math.cos(a.ry) - x * Math.sin(a.ry)]; };
export function eclairage(d: Donnees, T: number, o: string): Eclairage {
  if (o === "cuisine") return CITRON_E; if (o === "printemps") return PRINT; if (o === "ete") return ETE; if (o === "automne") return AUTO; if (o === "hiver") return HEURE.hiver;
  const s = H.seg(d, T), A = jeu(d, T), moi = A.find((a) => a.id === "moi"), arm = A.find((a) => a.id === "armand"), to = torche(d, T, s, moi), L: Lampe[] = [], k = K(d);
  // la lampe torche : là où elle éclaire ; et ce qu'elle renvoie vers lui
  if (to) L.push(eclat(s, to));
  const duoA = s === "CLO-4" || entreP(s, "ENT-1", "TUE-2");
  if (entreP(s, "PAS-1", "SOU-5") || s.startsWith("LUI") || entreP(s, "CLO-1", "CLO-3")) { const q = arm ? armandTient(d, T, s, arm) : null, p: V3 = q ?? L_ARM; L.push(la([p[0], Math.max(0.5, p[1] - 0.5), p[2]], LANT, 9, 11)); }
  if (duoA) { // l'or des deux cloches, de chaque côté de lui ; tout s'éteint doucement après le mot
    const c = crescendo(d, T), f = T < k.frere ? c * (0.8 + 0.2 * Math.cos((T - k.duo) * PI / 0.4)) : mel(1, 0.42, lisse(borne((T - k.frere) / 3))), P = P_ENT; L.push(la([P[0] + 1.5, 2.6, P[2] + 2.0], "#FFCB78", 7 * f, 11), la([P[0] - 0.4, 2.4, P[2] - 2.5], "#FFCB78", 6 * f, 11));
  }
  const v = duoA ? devant(moi, 0.95, -0.35, 1.7) : devant(moi, 0.35, 0.05, 1.55); if (v) L.push(la(v, duoA ? "#FFE0B0" : "#FFE2BC", duoA ? 2.3 : 1.7, 4.5)); const w = devant(arm, 0.35, 0.0, 1.6); if (w) L.push(la(w, "#FFD9A6", 1.7, 4.5));
  if (s === "MAR-3") L.push(la([-16.6, 2.0, 20.6], TORCHE, 8, 9));
  if (s === "MOI-1" || s === "MOI-2") L.push(la([P_VIDE[0] + 0.2, 2.6, P_VIDE[2] + 0.4], "#E8ECFF", 6, 6));
  const base = entreP(s, "ARM-2", "ARM-2") || s === "FRE-2" || s === "MOI-1" || s === "MOI-2" || s === "MIN-1" ? CONTRE : NUIT; return { ...base, ...(s === "TUE-1" ? { appoint: ["#CAD8FF", 0.05] as [string, number] } : {}), lampes: L.slice(0, 6) };
}

// ------------------------------------------------------------------ Ce qui bouge et qui est solide
const mobile = (d: Donnees, T: number, o: string): ListeO => {
  const L = liste(); if (o === "nuit") { terre(L, "maman", 1, T, 0, { bosse: 0.34 }); return L; }
  if (o === "cuisine") for (let i = 0; i < 2; i++) bx(L, [CH_ENF[0] + 0.02 * i, 0.46 + 0.18 * (i + 0.5) / 2, CH_ENF[2]], [0.62, 0.082, 0.7 - 0.03 * i], ["#B84A3A", "#3A6A9A"][i], "papier", [0, 0.1 * i, 0], null, undefined, i ? false : "chaise");
  void d; return L;
};

// ------------------------------------------------------------------ Les cloches
/** Les deux cloches : les mêmes instants que `sons.ts`. */
function sonnent(L: ListeO, d: Donnees, T: number, s: Seg, cam: V3): void {
  const k = K(d), P = partition(d), D = duo(d), fin = entreP(s, "CLO-1", "TUE-2");
  if (fin) {
    const c = crescendo(d, Math.min(T, k.frere)), posees = T >= k.frere; sonne(L, "maman", T, D.t0, D.t1, cam, { net: true, amp: 0.45 + 0.35 * c, force: 0.5 + 0.5 * c, r: 4 + 3.5 * c, pose: posees }); sonne(L, "petite", T, D.t0p, D.t1, cam, { net: true, amp: 0.45 + 0.35 * c, force: 0.5 + 0.5 * c, r: 3 + 3.2 * c, pose: posees });
    ondesSol(L, CM, T, D.maman, D.t1, 0.4 + 0.55 * c, { fin: 4.6 }); ondesSol(L, CP, T, D.petite, D.t1, 0.4 + 0.55 * c, { fin: 4.6 });
    if (posees) { retombe(L, [P_ENT[0], 0, P_ENT[2]], T, D.t1, 8.5, 120, 7); }
    return;
  }
  const pres = P.maman.filter((n) => n.t < T + 0.3 && n.t > T - 4).map((n) => n.t), presP = P.petite.filter((n) => n.t < T + 0.3 && n.t > T - 4).map((n) => n.t), doux = entreP(s, "MIN-1", "FON-4");
  if (doux) sonne(L, "maman", T, 0, 0, cam, { coups: pres, force: s === "NOT-1" || s === "BER" ? 0.5 : s === "REP" ? 0.95 : 0.8, r: s === "REP" ? 9 : 4.4, pose: false }); else clocheBronze(L, [AM[0], 2.23, AM[2]], 0, 0.02 * Math.sin(T * 1.2), 1, [AM[0] - 0.72, 0.95, AM[2] - 0.02]);
  const gros = s === "REP" ? 1 : entreP(s, "TOM-3", "OBJ-6") || entreP(s, "MOU-1", "MOU-4") ? 0.62 : 0.85; sonne(L, "petite", T, 0, 0, cam, { coups: presP, force: gros, r: s === "REP" ? 6 : s === "SOU-3" ? 2.0 : 2.8, pose: false });
  if (s === "NOT-1") escalier(L, [CM[0], CM[1] + 0.15, CM[2]], T, k.A1, cam, 1, 0.8); if (s === "BER") escalier(L, [CM[0], CM[1] + 0.05, CM[2]], T, k.BERC, cam, 1, 0.8);
  if (s === "REP") { ondesSol(L, CM, T, k.BERC.slice(-1).concat(k.R1[0] - 0.9), 1e6, 0.85, { rmax: 15 }); ondesSol(L, CP, T, k.R1, 1e6, 0.75, { rmax: 8 }); }
  if (s === "FON-4") escalier(L, [CP[0], CP[1] + 2.2, CP[2]], T, k.R2, cam, -1, 2.4); if (s === "SOU-3") escalier(L, [CP[0], CP[1] + 0.05, CP[2]], T, k.R6, cam, -1, 0.5); if (s === "MOU-5") escalier(L, [CP[0], CP[1] + 0.1, CP[2]], T, k.R5, cam, -1, 0.9);
}

// ------------------------------------------------------------------ Effets
/** Le voile de brume qui raccorde les bouts de la marche. */
export const voileA = (d: Donnees, T: number): number => { let k = 0; for (const s of ["MAR-2", "MAR-3", "MAR-4", "MAR-5"] as Seg[]) { const u = Math.abs(T + 1 / 60 - deb(d, s)); k = Math.max(k, 1 - lisse(borne((u - 0.04) / 0.3))); } return 0.92 * k; };
function effets(d: Donnees, T: number, cam: { pos: V3; look: V3; fov: number }, o: string): ListeO {
  const L = liste(), s = H.seg(d, T), k = K(d), c = cam.pos, x = cam.look;
  if (o === "cuisine") { cuisine(L, T, c, s); return L; }
  if (o !== "nuit") { // les dimanches
    cloches(L, T, { maman: false, vent: 0.4 }); vitraux(L, 0.4, c); envol(L, T, [mel(c[0], x[0], 0.6), 0, mel(c[2], x[2], 0.6)], o as "ete", o === "hiver" ? 60 : o === "ete" ? 26 : 40, 0.6);
    const M = tr(null, FLEURS); void M; if (s !== "DIM-1") bocal(L, T); if (s === "DIM-4") { halo(L, [CP[0], CP[1], CP[2]], c, 0.7, 0.2, true); } return L;
  }
  const moi = jeu(d, T).find((a) => a.id === "moi"), arm = jeu(d, T).find((a) => a.id === "armand"), tombe = entreP(s, "TOM-1", "CLO-3");
  cloches(L, T, { sauf: ["maman", "petite"], vent: 0.22 }); sonnent(L, d, T, s, c); vitraux(L, 1.9, c); lanternes(L, T, 0.42, c); couronne(L, tr(null, [17.9, 1.36, -4.55]), 0.5);
  // la brume : elle s'écarte devant la petite tombe
  const ouvre = s === "MAR-5" ? k01(T, k.jamais - 1.1, k.vu + 0.2) : entreP(s, "TOM-1", "CLO-3") ? 1 : 0, epais = s === "MIN-2" ? 0.52 : s === "FON-2" ? 0.6 : s === "MAR-2" ? 0.62 : s.startsWith("MAR") ? 0.54 : tombe ? 0.4 : entreP(s, "ENT-1", "TUE-2") ? 0.42 : 0.36;
  const lu = moi && (s === "MAR-2" || s === "MAR-4") ? torche(d, T, s, moi) : null; brume(L, T, x, epais, ouvre > 0.02 ? [4.6, -31, 7.5 * ouvre] : lu ? [lu.cible[0], lu.cible[2], 2.5] : undefined); if (s === "FON-2") halo(L, [CP[0], CP[1] + 0.2, CP[2]], c, 2.6, 0.34 + 0.16 * Math.sin((T - deb(d, s)) * 5), true);
  envol(L, T, [mel(c[0], x[0], 0.5), Math.min(c[1], 2) - 1.5, mel(c[2], x[2], 0.5)], "automne", 14, T > k.frere && s !== "MIN-1" && entreP(s, "FRERE", "TUE-2") ? 1.4 : 0.5);
  // la porte du dos : une lueur chaude très faible, jusqu'à ce qu'Armand en sorte
  halo(L, [PORTE_DOS[0], 1.9, PORTE_DOS[2] - 0.35], c, 1.7, 0.22, true);
  // ---- la lampe torche
  const to = torche(d, T, s, moi);
  if (to) { lampeTorche(L, to.M, to.on); const n = pt(to.M, [0, 0, 0.5]), q = to.cible; faisceau(L, n, q, c, s.startsWith("MAR") || entreP(s, "MIN-1", "FON-4") ? 1 : to.p === L_DATE || s === "OBJ-7" || s === "SOU-2" ? 0.28 : 0.5, Math.min(1.5, 0.28 * Math.hypot(q[0] - n[0], q[1] - n[1], q[2] - n[2]))); halo(L, n, c, s === "MAR-3" ? 0.22 : 0.4, s === "MAR-3" ? 0.4 : 0.6); if (q[1] < 0.3) rond(L, [q[0], 0.035, q[2]], 1.55, 0.55); }
  // ---- le petit carré, ce qu'on y a posé, la mousse sur la date
  if (!entreP(s, "MIN-1", "FON-1")) { bocal(L, T); soucoupe(L); mousse(L, T, entreP(s, "MOU-1", "MOU-5") ? tDoigt(d) : !entreP(s, "MIN-1", "OBJ-7") ? (u) => finDe(d, "MOU-3") - 9 + u : null); }
  if (s === "MIN-2" || s === "MIN-1") chat(L, [7.7, 0, -0.5], s === "MIN-2" ? -1.0 : 1.9, T, { assis: true, e: 1, regard: 0.4 * Math.sin(T * 0.9) }); if (s === "MAR-3") chat(L, [-16.55, 0, 21.2], -1.1, T, { assis: true, e: 0.95, ferme: true }); if (entreP(s, "PAS-1", "PAS-5") || entreP(s, "ARM-1", "MOI-2") || s.startsWith("LUI")) chat(L, [0.5, 0, -29.9], 0.9, T, { assis: true, e: 0.95, regard: 0.3 * Math.sin(T * 0.7) });
  // ---- la lanterne d'Armand (tenue : dans `jeu.ts`), posée
  if (entreP(s, "PAS-1", "CLO-3")) { const q = arm ? armandTient(d, T, s, arm) : null, p = q ?? L_ARM; if (!q) lanterne(L, tr(null, L_ARM), 1); halo(L, [p[0], p[1] - 0.55, p[2]], c, 1.5 + 0.05 * Math.sin(T * 9), 0.34, true); }
  // ---- la même place, vide, et la lumière qui y tombe
  if (s === "MOI-1" || s === "MOI-2") { const u = s === "MOI-1" ? k01(T, deb(d, "MOI-1") + 0.1, k.moitie + 0.3) : 1; rond(L, [P_VIDE[0], 0.05, P_VIDE[2] + 0.1], 1.9, 0.95 * u); rond(L, [P_VIDE[0], 0.06, P_VIDE[2] + 0.1], 1.15, 0.8 * u); rai(L, [P_VIDE[0] + 1.3, 8.5, P_VIDE[2] - 0.9], [P_VIDE[0] + 0.1, 0.05, P_VIDE[2] + 0.1], 0.95, c, 0.5 * u); for (let i = 0; i < 9; i++) { const v = (T * 0.11 + i * 0.113) % 1; halo(L, [P_VIDE[0] + 0.9 * Math.sin(i * 2.4 + T * 0.3), 0.2 + 2.6 * (1 - v), P_VIDE[2] + 0.7 * Math.cos(i * 3.1)], c, 0.07, 0.8 * u * Math.sin(PI * v), true); } }
  // ---- son souffle, dans le froid
  if (moi && (s === "ENT-2" || s === "ENT-3" || s === "FRERE" || s === "DEM")) { const t = lieuDe(moi, "tete"), f = s === "DEM" ? 0.2 : 0.3; vapeur(L, [t[0] + 0.62 * Math.sin(moi.ry), t[1] - 0.05, t[2] + 0.62 * Math.cos(moi.ry)], T, c, { n: 4, h: 0.6, r: 0.22, force: f, vite: 0.8 }); }
  const v = voileA(d, T); if (v > 0.03) voile(L, cam, T, v); void av; void ARROSOIR; void LANTERNES; void PETITE; void FOSSES;
  return L;
}
/** La table d'anniversaire, celle du chapitre 2 : trois parts pour deux. */
function cuisine(L: ListeO, T: number, c: V3, s: Seg): void {
  clochesCrete(L, T, archeDe("cuisine")); suspension(L, [TAB[0], 4.5, TAB[2]], HAUT, "#F2C22E", 0.5, 0.02 * Math.sin(T * 1.1));
  gateau(L, tr(null, A_GAT, [0, -0.35, 0], E_GAT), { parts: 3 }); partGateau(L, tr(null, A_MAMAN, [0, 2.0, 0], E_ASS)); partGateau(L, tr(null, A_ENF, [0, -1.3, 0], E_ASS)); partGateau(L, tr(null, A_TROIS, [0, 0.5, 0], E_ASS)); petiteCuillere(L, tr(null, [A_TROIS[0] + 0.5, H_TAB + 0.01, A_TROIS[2] + 0.05], [0, 0.35, 0]));
  for (const x of [FOURNEAU[0] - 0.36, FOURNEAU[0] + 0.4]) vapeur(L, [x, 1.85, ZF + 0.42], T + x, c, { n: 5, h: 1.3, r: 0.34, force: 0.34 }); if (s === "SOU-1") halo(L, [A_TROIS[0], A_TROIS[1] + 0.2, A_TROIS[2]], c, 0.9, 0.28, true); void CITRON;
}
export const LIEU: LieuLC = { id: "nuit", ou: ouA, acteurs: jeu, fixe, mobile, effets, lumiere: (d, T, o) => eclairage(d, T, o) };
