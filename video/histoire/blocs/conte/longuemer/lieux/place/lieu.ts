/**
 * Lieu « place » : le petit port, sa fontaine, le facteur qui y tombe, madame Perle et son écharpe (chapitres 1, 4 et 6).
 * Table des plans : `coupe.ts` ; décors fixes : `decor.ts` ; qui joue : `jeu.ts` ; objets : `objets.ts` ; textures : `toile.ts` ; caméras : `plans.ts` ; bruitages : `sons.ts`. PUR.
 */
import { eclats, feuilles, gouttes, neige, poussiere } from "../../../atelier/decors";
import { bx, liste, pq, sp, type ListeO } from "../../../atelier/dessin";
import type { Eclairage, Lampe } from "../../../atelier/Scene";
import type { Donnees } from "../../../atelier/temps";
import { PI, alea, borne, k01, lisse, mel, pt, tr, type V3 } from "../../../fleurs/poses";
import { HEURE, LAMPE, eau, halo, passants, troisCoups, type LieuLM } from "../../commun";
import { H, K, deb, ouDe, type Ou, type Seg } from "./coupe";
import { A_COMPT, ARRIERE, CHARIOT, FON, H_EAU, H_REV, OEILS, REV, R_EXT, X0, Y, Z_DOS, fixe, surMargelle } from "./decor";
import { CORNET, chuteBoules, foule, jeu, ouvre, qui, specPlouf } from "./jeu";
import { BATEAUX, GENOUX, X_PERLE, bandeTournante, bateau, boule, canard, dessineBande, eauPort, filets, flaques, gerbe, lettres, mouette, panier, tourDuPort } from "./objets";
import { RATIO_COMPTEUR, texCompteur, texReflet } from "./toile";
import { texHorizon } from "./toile";

// ------------------------------------------------------------------ Éclairages
const la = (p: V3, c: string, i: number, dd = 12): Lampe => ({ p, c, i, dd });
const JOUR: Eclairage = { ...HEURE.laiteux };
const AUTOMNE: Eclairage = { ...HEURE.laiteux, ciel: { ...HEURE.laiteux.ciel, zen: "#8AA8C8", mil: "#E8CFA8", hor: "#FBE6C0", solC: "#FFDCA0" }, hemi: ["#F4DEC0", "#C89A6A", 0.86], soleil: { dir: [-0.62, 0.55, -0.42], c: "#FFD49A", i: 2.1, ombre: 0.62 }, appoint: ["#FFE8CC", 0.24] };
const HIVER: Eclairage = { ...HEURE.laiteux, ciel: { ...HEURE.laiteux.ciel, zen: "#A8BACC", mil: "#CFDAE4", hor: "#EEF2F6", nuages: 0.95 }, hemi: ["#DCE8F6", "#C8CEDC", 0.98], soleil: { dir: [-0.3, 0.8, -0.45], c: "#EAF0FF", i: 1.35, ombre: 0.45 }, appoint: ["#F0F4FF", 0.24] };
const NEUF: Eclairage = { ...HEURE.laiteux, ciel: { ...HEURE.laiteux.ciel, zen: "#4E9CDC", mil: "#9CD0F0", hor: "#EAF4F6", nuages: 0.4 }, envI: 0.46, hemi: ["#D8ECFF", "#E0C8A0", 0.95], soleil: { dir: [-0.42, 0.75, -0.42], c: "#FFF4DC", i: 2.3, ombre: 0.62 } };
const DOS: Eclairage = { ...NEUF, soleil: { dir: [-0.45, 0.62, 0.6], c: "#FFF0D0", i: 2.4, ombre: 0.62 } };
const rev = (i: number, k: number, dd = 13): Lampe => la([REV[i][0], Y + H_REV + 0.1, REV[i][2] - 0.6], "#FFC878", k, dd);
/** Heure bleue : les réverbères s'allument, un par zone. */
const bleu = (s: Seg): Eclairage => ({ ...HEURE.bleue, envI: 0.36, hemi: ["#8FAAE0", "#5A5A78", 0.78], lampes: s === "QUE-2" || s === "QUE-3" ? [la([CHARIOT[0] + 1.2, Y + 3.1, CHARIOT[2] - 1.6], "#FFCF90", 7, 9), rev(1, 7), rev(3, 6)] : s.startsWith("DEU") ? [la([X_PERLE + 1.6, Y + 4.0, 12.6], "#FFC47A", 7.5, 10), rev(0, 7), rev(2, 6)] : [la([X0 + 2.5, Y + 4.4, 13.4], "#FFC880", 7, 12), rev(2, 8), rev(3, 8), rev(1, 5)] });
/** La fin de la nuit : le ciel rosit, et une lumière chaude arrive de derrière la ville (+z), sur les visages qui se retournent. */
const NUIT: Eclairage = { ...HEURE.bleue, ciel: { ...HEURE.bleue.ciel, zen: "#34488C", mil: "#A890C0", hor: "#F6BFB4", sol: [0.2, 0.1, 0.96], solC: "#FFB890", nuit: 0.5, halo: 0.2 }, envI: 0.34, hemi: ["#A8A8E0", "#5A4E6A", 0.7], soleil: { dir: [0.24, 0.42, 0.8], c: "#FFC890", i: 2.0, ombre: 0.55 }, appoint: ["#E8DCFF", 0.18], lampes: [rev(0, 4), la([X0 + 3, Y + 5, 24], "#FFD08A", 5, 16)] };
function eclairage(d: Donnees, T: number): Eclairage {
  const s = H.seg(d, T);
  switch (ouDe(s)) { case "automne": return AUTOMNE; case "hiver": return HIVER; case "bleu": return bleu(s); case "nuit": return NUIT; case "neuf": return NEUF; case "dos": return DOS; default: return JOUR; }
}

// ------------------------------------------------------------------ Le canard
/** Repère du canard : il flotte, saute avec la vague, et retombe parfois sur la casquette du facteur. */
function placeCanard(d: Donnees, T: number, s: Seg): ReturnType<typeof tr> {
  const sp0 = specPlouf(d, s), base: V3 = [X0 - 1.45, Y + H_EAU - 0.06 + 0.025 * Math.sin(T * 2.3), FON[2] - 1.3], ry = PI + 0.5 + 0.25 * Math.sin(T * 0.8);
  if (!sp0) return tr(null, base, [0.05 * Math.sin(T * 2.1), ry, 0.05 * Math.sin(T * 1.7)], 1, "YXZ");
  const u = T - sp0.plouf, tete = s === "FAC-3" || s === "FAC-4" || s === "FEN-4" || s === "FEN-5", t0 = 0.03, t1 = tete ? 1.12 : 0.72, k = borne((u - t0) / (t1 - t0));
  if (u <= t0) return tr(null, base, [0.05 * Math.sin(T * 2.1), ry, 0.05 * Math.sin(T * 1.7)], 1, "YXZ");
  const arr: V3 = tete ? (() => { const sq = qui(jeu(d, sp0.plouf + Math.max(u, t1)), "facteur").sq; return pt(sq.tete, [0, 1.05, -0.02]); })() : [base[0] - 0.35, base[1], base[2] + 0.5], h = (tete ? 1.5 : 1.7) * 4 * k * (1 - k);
  const p: V3 = [mel(base[0], arr[0], k), mel(base[1], arr[1], k) + h, mel(base[2], arr[2], k)], fin = u > t1 ? 1 : 0;
  return tr(null, p, [fin ? 0.05 * Math.sin(T * 2.1) : -2 * PI * lisse(k), ry + (tete ? (PI - ry) * k : 0), fin ? 0.06 * Math.exp(-(u - t1) * 3) * Math.sin((u - t1) * 16) : 0], 1, "YXZ");
}
/** Fontaine, compteur, canard, et tout ce qui vole au moment du plouf. */
function bassin(L: ListeO, d: Donnees, T: number, s: Seg): void {
  const q = specPlouf(d, s), u = q ? T - q.plouf : -1, n = q?.n ?? (s.startsWith("PER") || s.startsWith("ECH") || s.startsWith("QUE") ? 11 : 12);
  filets(L, T, q ? k01(u, 0, 0.1) * Math.exp(-Math.max(0, u) * 1.4) : 0); canard(L, placeCanard(d, T, s));
  pq(L, surMargelle(A_COMPT, R_EXT + 0.145, 0.33), [1.6, 1.6 * RATIO_COMPTEUR], q ? texCompteur(n - 1, n, k01(u, 0.3, 0.85)) : texCompteur(n - 1, n, 1), { r: [0, PI - A_COMPT, 0], rug: 0.8 });
  if (!q) return;
  const p: V3 = q.avant ? [X0 + 0.7, Y + H_EAU, FON[2] - 1.5] : [X0, Y + H_EAU, FON[2] - R_EXT + 1.2];
  gerbe(L, T, q.plouf, p, q.avant ? 1.15 : 1); flaques(L, T, q.plouf); if (!q.avant) lettres(L, T, q.plouf - 0.05, [p[0], Y + 0.6, p[2]]);
  if (u > 0.3 && u < 2.4) { const a = qui(jeu(d, T), "facteur"); for (let i = 0; i < 9; i++) { const v = (T * 1.7 + i / 9) % 1, m = pt(a.sq.torse, [(alea(i) - 0.5) * 1.5, 0.1 + 0.7 * alea(i * 3), 0.28]); sp(L, [m[0], Math.max(Y + H_EAU, m[1] - 1.1 * v * v), m[2]], [0.045, 0.085, 0.045], "#CFF2F6", "lisse"); } }
}

// ------------------------------------------------------------------ Les fenêtres qu'on perce
/** Fenêtre `n`, percée à `t0` : les briques tombent, l'ouverture grandit (on voit la mer à travers la maison), les volets neufs s'ouvrent, les fleurs poussent. */
function percee(L: ListeO, n: number, T: number, t0: number): void {
  const q = OEILS[n], u = T - t0; if (u < 0) return; const k = k01(T, t0, t0 + 0.26), v = k01(T, t0 + 0.2, t0 + 0.55), [x, y, z] = q.p, w = q.l * mel(0.35, 1, k), h = q.h * mel(0.35, 1, k);
  pq(L, [x, y, z + 0.035], [w, h], texHorizon(), { brut: 0.95 });
  for (const [dx, dy, a, b] of [[-0.5, 0, 0.14, 1], [0.5, 0, 0.14, 1], [0, 0.5, 1, 0.14], [0, -0.5, 1, 0.14]] as const) bx(L, [x + dx * w, y + dy * h, z + 0.09], [dx ? a : w + 0.16, dy ? b : h + 0.16, 0.2], "#FFFDF4", "bois", undefined, null, undefined, false);
  if (v > 0.01) for (const s of [-1, 1]) { const M = tr(null, [x + s * (w / 2 + 0.07), y, z + 0.16], [0, s * (0.15 + (PI - 0.35) * v) + (s > 0 ? PI : 0), 0]), lv = w / 2; bx(L, [lv / 2, 0, 0], [lv, h, 0.08], q.v, "bois", undefined, M, undefined, false); for (let i = 0; i < 5; i++) bx(L, [lv / 2, -h * 0.36 + i * h * 0.18, 0], [lv * 0.78, 0.06, 0.13], "#FFF6E0", "bois", undefined, M, undefined, false); }
  eclats(L, T, t0, [x, y, z + 0.25], { n: 26, v: 3.4, dir: [0, 0.35, 0.8], c: ["#B4583A", "#C87A5A", ARRIERE[q.i].c], k: "brique", e: 0.34, sol: Y + 0.02, g: n * 50, plat: false }); // les briques retombent au pied du mur
  const f = k01(T, t0 + 0.35, t0 + 0.75); if (f > 0.02) for (let i = 0; i < 9; i++) sp(L, [x - w * 0.46 + (i * w * 0.92) / 8, y - h / 2 - 0.02 + 0.06 * alea(i + n), z + 0.36], [0.24 * f, 0.22 * f, 0.24 * f], ["#E0506A", "#F2C21E", "#FFFFFF"][(i + n) % 3], "tissu");
  if (f > 0.02) bx(L, [x, y - h / 2 - 0.16, z + 0.32], [w * 1.0, 0.24 * f, 0.3], "#8A5A36", "bois", undefined, null, undefined, false);
}
/** Le sourire de chaque maison : une guirlande de fleurs sous les deux yeux, qui pousse de gauche à droite. */
function sourire(L: ListeO, i: number, k: number): void { const m = ARRIERE[i], n = 15; for (let j = 0; j < n * k; j++) { const u = (j / (n - 1)) * 2 - 1, x = X0 + m.x + u * m.l * 0.27, y = Y + m.h * 0.26 + 0.85 * u * u, e = Math.min(1, n * k - j); sp(L, [x, y, Z_DOS + 0.12], [0.36 * e, 0.34 * e, 0.24 * e], j % 2 ? "#E0506A" : "#F2708A", "tissu"); if (j % 2) sp(L, [x + 0.12, y - 0.17, Z_DOS + 0.1], [0.2 * e, 0.14 * e, 0.14 * e], "#5EA84A", "herbe"); } }

// ------------------------------------------------------------------ Ce qui bouge
const VOL: Array<[number, number, number, number]> = [[-10, 11, 6, 0], [7, 12.5, -2, 2.1], [18, 10.5, 8, 4.2], [-22, 13, -6, 1.2]];
function effets(d: Donnees, T: number, cam: { pos: V3; look: V3; fov: number }, ou: string): ListeO {
  const L = liste(), s = H.seg(d, T) as Seg, k = K(d), a0 = deb(d, s), v = ou as Ou, p = s.slice(0, 3);
  VOL.slice(0, s === "ECH-1" || v === "neuf" || v === "dos" ? 4 : 2).forEach(([x, y, z, g]) => mouette(L, [X0 + x + 6 * Math.sin(T * 0.35 + g), Y + y - 2 + 0.7 * Math.sin(T * 0.8 + g), z + 5 * Math.cos(T * 0.35 + g)], T * 0.35 + g + PI / 2, T, 0.9, g));
  if (v === "dos") {
    OEILS.forEach((_, n) => { if (s === "FEN-2" || n < 2) percee(L, n, T, ouvre(d, n)); }); ARRIERE.forEach((_, i) => sourire(L, i, i === 0 ? (s === "FEN-1" ? k01(T, a0 + 0.35, a0 + 1.05) : 1) : s === "FEN-2" ? k01(T, ouvre(d, 2 * i + 1) + 0.2, ouvre(d, 2 * i + 1) + 0.7) : 0));
    poussiere(L, T, { c: [X0, Y + 4, 41], s: [20, 6, 4] }, 30, "#FFE8C0"); return L;
  }
  bassin(L, d, T, s);
  if (s === "FEN-4") { const u = T - a0; mouette(L, [X0 + 5.2 - 3.6 * u, Y + 3.9 + 0.25 * Math.sin(u * 4), 18.2 + 0.4 * u], -PI / 2, T, 0.8, 1); } // l'oiseau qu'il regarde
  // l'écharpe : toujours là, d'un seul tenant
  if (s === "VIL-2") { const a = qui(jeu(d, T), "perle"), m = pt(a.sq.coudeG, [0, -0.5, 0.06]); dessineBande(L, bandeTournante(T, m, a.p, a.ry - 0.5 - 0.9 * k01(T, k.retournee - 0.1, k.retournee + 0.2) + 0.9 * k01(T, k.retournee + 0.25, k.retournee + 0.75), k.retournee - 0.12)); }
  else if (s === "VIL-3" || s === "VIL-4") { const a = s === "VIL-4" ? qui(jeu(d, T), "perle") : null, m: V3 = a ? pt(a.sq.coudeG, [0, -0.5, 0.06]) : GENOUX; dessineBande(L, a ? bandeTournante(T, m, a.p, a.ry - 0.5, -99) : tourDuPort(T, GENOUX)); }
  else dessineBande(L, tourDuPort(T, GENOUX));
  panier(L, [X_PERLE + 1.8, Y + 0.03, 14.6]);
  // la saison
  if (v === "jour") feuilles(L, T, { c: [X0, Y + 3.5, 21], s: [26, 7, 14] }, 46, ["#FBE0EA", "#F4B8CC", "#FFFFFF"], 0.6);
  if (v === "automne") feuilles(L, T, { c: [X0, Y + 3.5, 21], s: [26, 7, 14] }, 70, undefined, 1.1);
  if (v === "hiver") neige(L, T, { c: [X0, Y + 4, 19], s: [30, 8, 20] }, 260);
  if (v === "bleu" || v === "nuit") { REV.forEach((q) => halo(L, [q[0], Y + H_REV + 0.4, q[2]], cam.pos, 1.3, v === "bleu" ? 0.5 : 0.35)); BATEAUX.forEach((b) => halo(L, [b.p[0], 2.0, b.p[2]], cam.pos, 0.9, 0.2)); }
  if (s === "QUE-3") { // trois boules d'un coup, au ralenti
    const { t0, t1 } = chuteBoules(d), g = Y + 0.02; if (T >= t0) for (let i = 0; i < 3; i++) { const a = t0 + 0.05 * i, b = t1 + 0.03 * i, u = borne((T - a) / (b - a)), y0 = CORNET[1] + 0.5 + i * 0.27, z = CORNET[2] - 0.1 - 0.16 * i * u, x = CORNET[0] + 0.12 + (0.34 + 0.3 * i) * u, pl = k01(T, b - 0.02, b + 0.12); boule(L, [x, Math.max(g + 0.14 * (1 - 0.6 * pl) + 0.02, mel(y0, g + 0.16, u * u)), z], i, pl); if (T > b) gouttes(L, T, b, [x, g + 0.1, z], { n: 16, v: 2.9, dir: [0, 0.9, 0], c: ["#F29AB4", "#F6E8C0", "#8A5A3A"][i], e: 0.13, sol: g, g: i * 60, duree: 0.05 }); }
  }
  if (s === "DEU-5" || s === "DEU-6") { // le reflet jaune, dans ses lunettes : trois coups
    const c = 0.16 + 0.84 * troisCoups(T, k.attendent + 0.16), sq = qui(jeu(d, T), "perle").sq; for (const x of [-0.18, 0.18]) { pq(L, [x + 0.03, 0.47, 0.425], [0.24, 0.24], texReflet(), { M: sq.tete, alpha: true, additif: true, brut: Math.round(20 * c * (s === "DEU-5" ? 0.7 : 1)) / 20 }); if (s === "DEU-5") halo(L, pt(sq.tete, [x, 0.46, 0.46]), cam.pos, 0.34, 0.12 * c); }
  }
  if (p === "VIL") {
    passants(L, foule(d, T, s === "VIL-4" ? undefined : s === "VIL-3" ? [X0 - 1.7, 17, 6.4] : s === "VIL-2" ? [X_PERLE + 2, 16, 9.4] : [X_PERLE, 15, 7.6]), T, { visage: true, lampion: 0.9 });
    if (s === "VIL-2") poussiere(L, T, { c: [X_PERLE, Y + 2, 16], s: [6, 3, 3] }, 26, LAMPE);
  }
  if (v === "neuf") feuilles(L, T, { c: [X0, Y + 4, 19], s: [24, 7, 12] }, 30, ["#E0506A", "#F2C21E", "#4AB8C8", "#FFFFFF"], 0.9);
  return L;
}
export const LIEU: LieuLM = {
  id: "place",
  ou: (d, T) => ouDe(H.seg(d, T)),
  acteurs: jeu,
  fixe,
  mobile: (_d, T, ou) => { const L = liste(); if (ou !== "dos") BATEAUX.forEach((b) => bateau(L, b, T, ou === "bleu" || ou === "nuit" ? 1 : 0)); return L; },
  effets,
  lumiere: (d, T) => eclairage(d, T),
  eaux: (_d, T, ou) => (ou === "dos" ? [] : [eau("port", eauPort(T), ou === "nuit" ? { ech: 0.38 } : {})]),
  champs: () => ({}),
};
