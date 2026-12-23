/** « Planétarium » — objets mobiles (solides) et effets : trois mille ampoules qui respirent, étoiles, appliques, foule, bras de papi, et la liste des lueurs. PUR. */
import { alea, borne, fen, k01, mel, tr, type V3 } from "../fleurs/poses";
import { bx, cable, cy, liste, sp, tube, type ListeO } from "../atelier/dessin";
import type { Donnees } from "../atelier/temps";
import { LOGE, P_ALLUME, astre, lampeTel } from "./acteurs";
import { DEUX, E, H, PETITE, PI, PLANCHE, RANGEE, RH, allume, ambiance, luxDeux, luxPetite, maree, plafond, pol, type Ambiance } from "./histoire";
import { AMPOULES, COUL, caisse, culot, echafaudage, escabeau, etoile, travaux } from "./lieux";
import { foule, points } from "./public";

const N = false as const;
/** Étoile suspendue qui grille (« tzz »). */
export const GRILLE: V3 = [4.05, 8.9, -9.9];
const PUBLIC = ["samedi", "enHaut", "plusCiel", "entendue", "respire", "mayaOu", "morte", "allume", "point", "gamin", "effet", "regarde", "enBas", "tousLa"];
export const avecPublic = (d: Donnees, T: number): boolean => { const pl = H.seg(d, T); return PUBLIC.includes(pl) || (pl === "noir" && T < E(d).toujours); };
export const lieu = (d: Donnees, T: number): string => (ambiance(d, T) === "chambre" ? "chambre" : "salle");

export function mobile(d: Donnees, T: number, ou: string): ListeO {
  const L = liste(); if (ou === "chambre") return L;
  const pl = H.seg(d, T), e = E(d);
  if (["toucher", "sauf", "pasCelle", "photo"].includes(pl)) { echafaudage(L); const o = pl === "photo" ? 1 - k01(T, e.c("photo") + 0.2, e.ferme) : 1; caisse(L, tr(null, [1.86, PLANCHE.y, -15.0], [0, -0.42, 0], 1.3), o); }
  if (["devisse", "pop", "recule", "tourne", "trois", "grille", "age", "sandwich"].includes(pl)) { const p = pol(9.3, 181.5); travaux(L, [p[0], 0, p[2]], -0.1); const q = pol(8.7, 130.5); caisse(L, tr(null, q, [0, -1.0, 0]), 0); }
  if (pl === "lendemain") { bx(L, [-2.6, 0, 0], [0.01, 0.01, 0.01], COUL.bois, "bois", undefined, null, undefined, N); caisse(L, tr(null, [0.1, 0, -13.7], [0, 0.35, 0]), 0); }
  if (pl === "deuxieme") { escabeau(L); caisse(L, tr(null, [-0.75, 0, -14.1], [0, 0.4, 0]), 0); }
  if (pl === "papi") { bx(L, [0.78, 0.31, -14.18], [1.0, 0.62, 0.8], "#B4743E", "bois", [0, -0.3, 0], null, undefined, "caissette"); for (const y of [0.16, 0.46]) bx(L, [0.78, y, -14.18], [1.04, 0.06, 0.84], "#8A5230", "bois", [0, -0.3, 0], null, undefined, N); }
  return L;
}

const APPL: Record<Ambiance, number> = { jour: 1, samedi: 0.4, noir: 0, jadis: 0.9, habitude: 0, chambre: 0, lendemain: 1.1, soir: 0.4 };
/** Vague de lumière qui court sur le dôme (« trois mille ampoules »), et onde de l'étoile revissée (« hop »). */
function onde(d: Donnees, T: number, p: V3): number {
  const e = E(d), pl = H.seg(d, T); let k = 0;
  if (pl === "trois" && T > e.onde - 0.2) { const x = (p[2] + 17) / 34, f = (T - e.onde) / 1.0; k += 1.5 * Math.exp(-(((x - f) / 0.13) ** 2)); }
  if (pl === "tourne" && T > e.hop) { const r = Math.hypot(p[0] - LOGE[0], p[1] - LOGE[1], p[2] - LOGE[2]), f = (T - e.hop) * 26; k += 1.3 * Math.exp(-(((r - f) / 3) ** 2)); }
  return k;
}
/** Luminosité de l'étoile qui grille : deux creux lents, puis plus rien. */
export function luxGrille(d: Donnees, T: number): number { const e = E(d); return T > e.tzz + 0.42 ? 0 : 1 - 0.75 * fen(T, e.tzz - 0.42, e.tzz - 0.34, e.tzz - 0.24, e.tzz - 0.14) + 0.7 * fen(T, e.tzz + 0.02, e.tzz + 0.1, e.tzz + 0.16, e.tzz + 0.4) - k01(T, e.tzz + 0.16, e.tzz + 0.42); }
export const luxAstre = (d: Donnees, T: number): number => { const a = allume(d, T); return a * (1 + 0.05 * Math.sin(T * 1.9)); };

function petite(L: ListeO, p: V3, lux: number, rz = 0): void {
  const M = tr(null, p, [0, 0, rz]);
  if (lux > 0.06) etoile(L, M, 0.24, 0.1, "#FFB61C", "#FFF3B8", 0.35 + 0.95 * lux); else etoile(L, M, 0.24, 0.1, "#B99548", "#D8BC78", 1, "lisse");
  cy(L, [0, -0.0, -0.1], [0.12, 0.12, 0.12], COUL.laiton, "metal", [PI / 2, 0, 0], M, undefined, N);
}
/** Le bras de papi, venu d'un escabeau hors du cadre. */
function brasPapi(L: ListeO, d: Donnees, T: number): void {
  const e = E(d), tour = 0.5 * Math.sin((T - e.c("papi")) * 6.2) * (1 - k01(T, e.eclaire - 0.1, e.eclaire + 0.1)), re = k01(T, e.eclaire + 0.15, e.eclaire + 0.7);
  const M = tr(null, [PETITE[0] - 0.3 - 0.5 * re, PETITE[1] - 0.04 + 0.12 * re, PETITE[2] + 0.12 + 0.1 * re], [0, 0.3, 0.16 + 0.1 * re]), R = tr(M, [0, 0, 0], [tour, 0, 0]);
  bx(L, [0, 0, 0], [0.38, 0.36, 0.36], "#C99470", "peau", undefined, R, undefined, N); for (let i = 0; i < 4; i++) bx(L, [0.24, 0.13 - i * 0.086, 0.02], [0.2, 0.078, 0.1], "#D3A07C", "peau", [0, 0.2, 0], R, undefined, N); bx(L, [0.17, 0.1, 0.19], [0.22, 0.09, 0.1], "#D3A07C", "peau", [0, 0.3, 0.3], R, undefined, N);
  bx(L, [-0.27, 0, 0], [0.2, 0.42, 0.42], "#F3E6C8", "tissu", undefined, M, undefined, N); bx(L, [-1.05, 0.02, 0], [1.42, 0.48, 0.48], "#7A5A3A", "laine", undefined, M, undefined, N); bx(L, [-2.2, 0.05, 0], [1.1, 0.52, 0.52], "#6E5034", "laine", undefined, M, undefined, N);
}

export function effets(d: Donnees, T: number, cam: { pos: V3; look: V3; fov: number }, ou: string): ListeO {
  const L = liste(), pl = H.seg(d, T), e = E(d), amb = ambiance(d, T), A = allume(d, T), mr = maree(d, T); if (ou === "chambre") return L;
  // le ciel : une seule liste d'instances, chacune à son rythme (jamais de clignotement franc)
  const dessus = pl === "enBas"; // la caméra passe au-dessus du dôme : ce qui serait entre elle et la salle ne se dessine pas
  for (const a of AMPOULES) {
    if (dessus && a.p[1] > 10) continue;
    const dx = a.p[0] - cam.pos[0], dy = a.p[1] - cam.pos[1], dz = a.p[2] - cam.pos[2]; if (dx * dx + dy * dy + dz * dz < (a.g === 2 ? 26 : a.g === 1 ? 14 : 8) || Math.hypot(a.p[0] - LOGE[0], a.p[2] - LOGE[2]) < 1.15) continue;
    const vie = 0.86 + 0.14 * Math.sin(T * a.v + a.ph);
    if (A > 0.02) L.b.push({ m: a.m, c: a.c, k: "lum", lum: a.lum * vie * (0.2 + 0.8 * Math.min(1, A)) * (1 + onde(d, T, a.p)) * (A > 1 ? 1.15 : 1), nom: N });
    else L.b.push({ m: a.m, c: "#7F96D6", k: "lum", lum: (a.g === 2 ? 0.32 : 0.18) + mr * (a.g === 2 ? 0.3 : 0.12) * vie, nom: N });
  }
  // l'étoile énorme, son culot et sa douille
  const S = astre(d, T, luxAstre(d, T)); if (S.vis && !dessus) {
    const M = tr(null, S.p, [0, S.ry, S.rz], 1, "YXZ"); if (S.lum > 0.12) etoile(L, M, S.R, 0.36, "#FFC02E", "#FFEFB0", Math.max(0.42, S.lum)); else etoile(L, M, S.R, 0.36, "#D9C894", "#EFE3BC", 1, "lisse");
    culot(L, tr(M, [0, S.R * 1.02 + 0.08, 0]), 0.32, 0.34);
  }
  if (!dessus) { const y = plafond(LOGE[0], LOGE[2]); cy(L, [LOGE[0], y - 0.02, LOGE[2]], [0.66, 0.2, 0.66], COUL.laiton, "metal", undefined, null, undefined, N); cy(L, [LOGE[0], y - 0.14, LOGE[2]], [0.44, 0.12, 0.44], "#3A3E50", "metal", undefined, null, undefined, N); }
  // la petite, au-dessus de la porte, la seconde, et les ampoules basses que Maya caresse
  petite(L, PETITE, luxPetite(d, T), pl === "papi" ? 0.5 * Math.sin((T - e.c("papi")) * 6.2) * (1 - k01(T, e.eclaire - 0.1, e.eclaire + 0.1)) : 0);
  if (pl === "deuxieme" || pl === "question") { const v = pl === "question" ? 1 : k01(T, e.c("deuxieme") - 0.2, e.visse2); petite(L, [DEUX[0], DEUX[1] - 0.3 * (1 - v), DEUX[2] + 0.22 * (1 - v)], luxDeux(d, T), pl === "deuxieme" ? (T - e.allume2) * 5 * (T < e.allume2 ? 1 : 0) : 0); tube(L, [DEUX[0], 3.36, -16.18], [DEUX[0], 3.56, DEUX[2] - 0.14], 0.05, COUL.laiton, "metal"); tube(L, [DEUX[0], 3.56, DEUX[2] - 0.14], [DEUX[0], DEUX[1] - 0.08, DEUX[2] - 0.05], 0.05, COUL.laiton, "metal"); }
  RANGEE.forEach((p, i) => { const k = pl === "toucher" ? k01(T, e.touche[i] - 0.03, e.touche[i] + 0.1) * mel(1, 0.45, k01(T, e.touche[i] + 0.2, e.touche[i] + 0.9)) : 0, a = Math.min(1, A); if (a > 0.1) sp(L, p, [0.23 + 0.05 * k, 0.25 + 0.05 * k, 0.23 + 0.05 * k], ["#FFF0CC", "#CFE2FF", "#FFDC92"][i], "lum", undefined, null, 0.95 * a + 1.4 * k); else sp(L, p, [0.23, 0.25, 0.23], "#8C9CC8", "lisse"); });
  // appliques
  const ap = APPL[amb]; for (let k = 2; k < 48; k += 4) { const p = pol(RH - 0.27, k * 7.5, 2.2); if (ap > 0.05) sp(L, p, [0.3, 0.42, 0.3], "#FFD28A", "lum", undefined, null, 0.5 + 1.1 * ap); else sp(L, p, [0.3, 0.42, 0.3], "#6E6A78", "lisse"); }
  if (pl === "grille") {
    const l = luxGrille(d, T), M = tr(null, GRILLE, [0, 0.35 + PI, 0.05 * Math.sin(T * 1.6)]); if (l > 0.1) etoile(L, M, 0.52, 0.2, "#FFC02E", "#FFEFB0", 0.4 + 0.75 * l); else etoile(L, M, 0.52, 0.2, "#6E5A3E", "#8A7450", 1, "lisse");
    culot(L, tr(M, [0, 0.6, 0]), 0.2, 0.2); cable(L, [GRILLE[0], GRILLE[1] + 0.7, GRILLE[2]], [GRILLE[0], plafond(GRILLE[0], GRILLE[2]), GRILLE[2]], 0, 0.045, COUL.laitonF, 3);
    const u = T - e.tzz - 0.05; if (u > 0) for (let i = 0; i < 12; i++) { const v = u * (0.8 + alea(i)); if (v < 0.62) sp(L, [GRILLE[0] + (alea(i * 3) - 0.5) * 3.2 * v, GRILLE[1] + (0.6 + 1.2 * alea(i * 5)) * v - 4.4 * v * v, GRILLE[2] + (alea(i * 7) - 0.5) * 2.4 * v], [0.05, 0.05, 0.05], "#FFB23C", "lum", undefined, null, 3 * (1 - v / 0.62)); if (i < 6 && u > 0.12) { const w = borne((u - 0.12 - i * 0.08) / 1.5); if (w > 0 && w < 1) sp(L, [GRILLE[0] + 0.1 * Math.sin(i * 2 + w * 4), GRILLE[1] + 0.35 + 1.1 * w, GRILLE[2]], [0.16 + 0.3 * w, 0.16 + 0.3 * w, 0.16 + 0.3 * w], "#C8D2EA", "verre"); } }
  }
  if (pl === "papi") { brasPapi(L, d, T); for (let i = 0; i < 26; i++) { const w = (alea(i) + T * 0.09 * (0.6 + alea(i * 3))) % 1; sp(L, [-2.2 + 4.6 * alea(i * 5) + 0.2 * Math.sin(T + i), 4.6 * w, -14.4 + 2.6 * alea(i * 7)], [0.035, 0.035, 0.035], "#FFD89A", "lum", undefined, null, 1.3 * Math.sin(PI * w)); } }
  if (avecPublic(d, T)) foule(L, d, T);
  return L;
}

// ------------------------------------------------------------------ Lueurs (halos additifs, une seule géométrie : voir Decor.tsx)
export type Lueur = { p: V3; t: number; c: string; k: number; /** branches en croix 0..1 */ b?: number };
export function lueurs(d: Donnees, T: number, cam: V3): Lueur[] {
  const R: Lueur[] = [], pl = H.seg(d, T), A = allume(d, T), amb = ambiance(d, T); if (amb === "chambre") return R;
  const pres = (p: V3) => borne((Math.hypot(p[0] - cam[0], p[1] - cam[1], p[2] - cam[2]) - 1.2) / 2.2);
  if (A > 0.02) for (const a of AMPOULES) if (a.g > 0) R.push({ p: a.p, t: a.g === 2 ? 1.15 : 0.55, c: a.c, k: (a.g === 2 ? 0.42 : 0.3) * Math.min(1, A) * (0.8 + 0.2 * Math.sin(T * a.v + a.ph)) * (1 + 0.8 * onde(d, T, a.p)) * pres(a.p), b: a.g === 2 ? 1 : 0 });
  const S = astre(d, T, luxAstre(d, T)); if (S.vis && S.lum > 0.2) R.push({ p: S.p, t: 5.2, c: "#FFC865", k: 0.3 * S.lum * pres(S.p), b: 0.4 });
  const lp = luxPetite(d, T); if (lp > 0.05) R.push({ p: [PETITE[0], PETITE[1], PETITE[2] + 0.14], t: 1.5, c: "#FFB83C", k: 0.5 * lp * pres(PETITE), b: 0.6 });
  const l2 = luxDeux(d, T); if (l2 > 0.05) R.push({ p: [DEUX[0], DEUX[1], DEUX[2] + 0.14], t: 1.5, c: "#FFB83C", k: 0.5 * l2 * pres(DEUX), b: 0.6 });
  if (pl === "grille") { const l = luxGrille(d, T); if (l > 0.05) R.push({ p: GRILLE, t: 2.6, c: "#FFC865", k: 0.35 * l, b: 0.5 }); }
  const ap = APPL[amb]; if (ap > 0.05) for (let k = 2; k < 48; k += 4) { const p = pol(RH - 0.45, k * 7.5, 2.25); R.push({ p, t: 3.0, c: "#FFB870", k: 0.26 * ap * pres(p) }); }
  if (avecPublic(d, T)) { const e = E(d); const loin = pl === "effet" || pl === "enBas" ? 1 : 0; points(d, T).forEach((q, i) => R.push({ p: [q.p[0], q.p[1] + 0.12, q.p[2]], t: 1.7 + 0.25 * loin, c: ["#D2E5FF", "#FFE7B8", "#BCD6FF"][i % 3], k: (0.55 + 0.45 * loin) * q.k * pres(q.p), b: 1 })); if (T > e.ecran && H.index(d, T) >= H.index(d, e.c("allume") + 0.01)) { const p: V3 = lampeTel(d, T); R.push({ p, t: 1.7, c: "#E4F0FF", k: 0.55 * k01(T, e.ecran, e.ecran + 0.15) * pres(p), b: 1 }); } }
  return R;
}
/** D'où vient la lumière du téléphone de Maya (repère pour la lampe de `def.ts`, pas pour le halo). */
export function pointMaya(d: Donnees, T: number): V3 { const e = E(d), k = k01(T, e.leve, e.leve + 0.4), p = P_ALLUME; return [p[0] + mel(0.0, -0.44, k), mel(1.35, 2.62, k), p[2] + mel(0.55, -0.3, k)]; }
