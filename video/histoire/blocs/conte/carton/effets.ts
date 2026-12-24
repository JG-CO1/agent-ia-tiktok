/** « Règle n°27 » (carton) — ce qui bouge : cartons qui tombent, ombres, poussière, ciel plein de cartons minuscules, basset, portes, tour qui se retient, lumière et bulles dorées. PUR. */
import { bx, cy, liste, pq, sp, tube, type ListeO } from "../atelier/dessin";
import { eclats, porte, poussiere, rai } from "../atelier/decors";
import { texHaloChaud } from "../atelier/toile";
import { t } from "../atelier/temps";
import { pt, tr } from "../fleurs/poses";
import { mainDe, parcouru, squelette, suit } from "../physique/mouvement";
import { ADO_P, SOL_TEL, angleNuit, jChien, jMia, maVoisin, poseLecon, premierA } from "./acteurs";
import { AMPOULES, VILLE, boite, plaqueArdoise } from "./lieux";
import { ARDOISE, BANC, CAFE, CARTON_T, E, EM, H, H_MARCHE, HM, MIA_L, PANNEAU, PI, RY_L, SOMMET, S_T, TOUR, ZC, ZP, alea, borne, fen, k01, lisse, mel, type Donnees, type V3 } from "./histoire";
import { N, TEINTES, VCH, basset, carton, chute, ecrase, ombre, pouf, rep, repereChien, tombe, visible, type EtatChien } from "./objets";
import { NB_BULLES, texBulle, texMia, texRegle } from "./toile";

type Cam = { pos: V3; look: V3; fov: number };
const CHAMBRE = ["wesh", "plafond", "ranges", "cabane", "pourquoi", "ben", "pasnon", "petite", "premier", "ouvert", "bulles", "paire", "genoux", "boucle", "commeca", "onze", "soirs"];
// ------------------------------------------------------------------ Le basset
/** Le chien : au sommet (triste), puis en promenade (tout fou). */
export function chienA(d: Donnees, T: number): { p: V3; ry: number; e: number; o: EtatChien } | null {
  const pl = H.seg(d, T), e = E(d);
  if (pl === "chien" || pl === "promenade" || pl === "voisin") {
    const k = Math.max(...e.prom.map((x) => (T < x ? 0 : Math.exp(-(T - x) / 0.22)))), c = e.c(pl), lv = pl === "promenade" ? fen(T, e.prom[1] + 0.35, e.prom[1] + 0.6, e.prom[2] + 0.02, e.prom[2] + 0.12) : pl === "voisin" ? 0.4 * k01(T, c + 0.2, c + 0.6) : 0;
    const reg = pl === "promenade" ? 0.5 * k01(T, e.prom[0] + 0.05, e.prom[0] + 0.25) * (1 - k01(T, e.prom[1] - 0.1, e.prom[1] + 0.1)) - 0.5 * fen(T, e.prom[1] + 0.05, e.prom[1] + 0.25, e.prom[2] - 0.35, e.prom[2] - 0.15) : pl === "voisin" ? 0.3 * Math.sin((T - c) * 1.2) : 0.14 * Math.sin(T * 1.1);
    return { p: [SOMMET[0], SOMMET[1], SOMMET[2] + 0.05], ry: 0.3, e: 1.12, o: { assis: 1, laisse: true, tete: [-0.12 - reg * -1, 0.08 + 0.05 * Math.sin(T * 1.3) - 0.36 * lv + 0.2 * k, 0.12 * Math.sin(T * 0.8)], queue: 0.25 * Math.sin(T * 1.4) } };
  }
  if (pl === "ville") { const j = jChien(d), m = suit(j, T, 1), s = parcouru(j, T); return { p: m.p, ry: m.ry, e: 1.12, o: { course: s * 2.6, joie: 1, queue: Math.sin(T * 26), tete: [0.12 * Math.sin(T * 5), -0.24 + 0.08 * Math.sin(s * 2.6), 0.1 * Math.sin(T * 7)], ouv: 1, oreilles: 0.5 + 0.5 * Math.sin(s * 2.6) } }; }
  return null;
}
export function boitesChien(d: Donnees, T: number): Array<{ c: V3; h: V3 }> { const q = chienA(d, T); if (!q) return []; const R = repereChien(q.p, q.ry, q.e, q.o), h = 0.36 * q.e; return [{ c: pt(R.tete, [0, 0.12, 0.15]), h: [h * 1.1, h, h * 1.1] }, { c: pt(R.corps, [0, 0.05, -0.3]), h: [0.5 * q.e, 0.34 * q.e, 0.5 * q.e] }, { c: [q.p[0], q.p[1] + 0.12, q.p[2] + 0.25], h: [0.5 * q.e, 0.12, 0.5] }]; }

// ------------------------------------------------------------------ Solides mobiles
/** La tour : quand on lui retire son premier carton, elle balance, tombe d'un étage et se retient. */
export function tourA(d: Donnees, T: number): { dy: number; pen: number } { const e = E(d), u = T - (e.boum - 0.235); return { dy: u < 0 ? 0 : -Math.min(0.72, 13 * u * u) + (T > e.boum ? 0.05 * Math.exp(-(T - e.boum) / 0.12) * Math.abs(Math.sin((T - e.boum) * 20)) : 0), pen: 0.012 * k01(T, e.tire0, e.sort) * Math.sin((T - e.tire0) * 9) + (T > e.sort ? 0.055 * Math.exp(-(T - e.sort) / 1.0) * Math.sin((T - e.sort) * 4.6) : 0) }; }
export function mobile(d: Donnees, T: number, ou: string): ListeO {
  const L = liste(), e = E(d), pl = H.seg(d, T);
  if (ou === "couloir") { const z = suit(jMia(d), T, EM).p[2], a = 1.32 * k01(-z, 5.0, 6.6); const M = porte(L, [-0.75, 0, ZP], 0, a, { c: "#E8508A" }); pq(L, [0.75, 2.45, 0.1], [0.86, 0.56], texMia(), { M }); }
  if (ou === "couloirNuit") { const M = porte(L, [-0.75, 0, ZP], 0, angleNuit(d, T), { c: "#C8407A" }); pq(L, [0.75, 2.45, 0.1], [0.86, 0.56], texMia(), { M }); }
  if (ou.startsWith("chambre")) {
    if (ou === "chambreP") porte(L, [0.75, 0, ZC], PI, -2.1, { c: "#E8508A" });
    const q = tourA(d, T), v = ou === "chambreV" ? fen(T, e.ouvre + 0.05, e.bulles, e.ferme - 0.5, e.ferme) : 0;
    for (const b of VILLE) {
      const g = v > 0 ? v * 0.035 : 0, s = (k: number) => Math.sin(T * (38 + 9 * alea(b.i + k)) + b.i * 1.9 + k * 2);
      if (b.tour) { const y = b.p[1] + q.dy; carton(L, tr(null, [b.p[0] + q.pen * y * 1.1 + g * 0.6 * s(1), y + g * 0.4 * Math.abs(s(2)), b.p[2] + 0.4 * q.pen * y + g * 0.6 * s(3)], [0, b.ry + g * s(4), -q.pen * 0.8]), b.s, { txt: b.txt ?? undefined, muet: !b.txt, c: b.c, nom: "tour" }); }
      else if (ou === "chambreV") boite(L, b, tr(null, [b.p[0] + g * s(1), b.p[1] + g * 0.5 * Math.abs(s(2)), b.p[2] + g * s(3)], [0, b.ry + g * 0.8 * s(4), 0]), b.haut ? v * 0.8 : 0, b.haut ? 1.5 * v : 0);
    }
    // le tout premier carton
    const k = premierA(d, T), o = k01(T, e.ouvre - 0.02, e.ouvre + 0.4), pr = pl === "premier" || pl === "ouvert" || pl === "bulles" || T > e.c("paire"); const M = rep(pr ? k.p : [TOUR[0], 0, TOUR[2]], k.ry);
    if (pl !== "onze" && pl !== "soirs") carton(L, M, S_T, { txt: "LACETS", date: "SEPTEMBRE", c: "#A06A3A", ouvert: o, lum: mel(2.1, 0.9, k01(T, e.retombe, e.ferme)), nom: "premier", le: 0.98 });
    if (pl === "paire" || pl === "genoux" || pl === "boucle" || pl === "commeca") carton(L, rep(MIA_L, RY_L), [0.86, H_MARCHE, 0.62], { c: TEINTES[2], nom: "tabouret" });
    if (pl === "onze") carton(L, rep([ARDOISE[0] + 1.28, 0, ARDOISE[2] + 0.46], -0.62), [0.92, 0.4, 0.8], { c: TEINTES[4], nom: "sol" });
    if (pl === "soirs") carton(L, rep([-1.42, 0, 0.12], 0.5), [0.86, 0.58, 0.72], { txt: "HISTOIRE DU SOIR", c: TEINTES[1], ouvert: 1, lum: 1.6, nom: "histoire", le: 0.98 });
  }
  if (ou === "rueFin") { // le panneau tourne sur lui-même : la règle de demain
    const a = 0.16 + (H.seg(d, T) === "ville" ? 0 : PI * lisse(borne((T - e.soulevePan) / 0.7))) + (T > e.soulevePan + 0.7 ? 0.12 * Math.exp(-(T - e.soulevePan - 0.7) / 0.25) * Math.sin((T - e.soulevePan - 0.7) * 14) : 0), M = rep([PANNEAU[0], 0, PANNEAU[2]], a);
    cy(L, [PANNEAU[0], 1.95, PANNEAU[2]], [0.15, 3.9, 0.15], "#6A6E76", "metal", undefined, null, undefined, "poteau"); bx(L, [0, 2.62, 0.0], [2.04, 2.37, 0.18], "#E8E4DA", "tole", undefined, M, undefined, "panneau"); pq(L, [0, 2.62, 0.095], [1.92, 2.25], texRegle("27"), { M, rug: 0.5 }); pq(L, [0, 2.62, -0.095], [1.92, 2.25], texRegle("28", true), { r: [0, PI, 0], M, rug: 0.5 });
  }
  return L;
}

// ------------------------------------------------------------------ Le ciel
/** Des cartons minuscules, tout là-haut, comme des nuages carrés. */
function cielCartons(L: ListeO, T: number, x0 = 0, z0 = 0): void {
  for (let i = 0; i < 150; i++) {
    const g = Math.floor(i / 6), a = alea(g * 7), X = x0 + ((a * 84 + T * 0.55 + 200) % 84) - 42 + (alea(i * 3) - 0.5) * 7, Y = 21 + 34 * alea(g * 5) + (alea(i * 11) - 0.5) * 3.4 + 0.4 * Math.sin(T * 0.7 + i), Z = z0 - 12 - 62 * alea(g * 3) + (alea(i * 13) - 0.5) * 6, s = 0.9 + 1.2 * alea(i * 17), M = tr(null, [X, Y, Z], [0.2 * Math.sin(T * 0.5 + i), i + T * 0.1, 0.2 * Math.cos(T * 0.4 + i)]);
    bx(L, [0, 0, 0], [s, s * 0.74, s * 0.86], ["#D8A468", "#C8925A", "#E2B47C"][i % 3], "sans", undefined, M, undefined, N); bx(L, [0, 0, 0], [s * 0.17, s * 0.755, s * 0.875], "#D13A30", "sans", undefined, M, undefined, N);
  }
}
/** Particules du froid : paillettes qui volent lentement. */
const givre = (L: ListeO, T: number, c: V3): void => poussiere(L, T, { c, s: [7, 5, 7] }, 26, "#FFFFFF", 1.0);

// ------------------------------------------------------------------ Les bulles dorées
export type Bulle = { p: V3; t: number; k: number; o: number };
export const NBB = 200;
const CENTRE: V3 = [0.4, 2.2, -0.6];
/** Deux cents bulles sortent des cartons, remplissent la chambre, puis redescendent chacune dans son carton. */
export function bullesA(d: Donnees, T: number): Bulle[] {
  const pl = H.seg(d, T), e = E(d), R: Bulle[] = [];
  if (pl === "soirs") { const c = e.c("soirs"); for (let i = 0; i < 7; i++) { const u = ((T - c) * 0.32 + i / 7) % 1; R.push({ p: [-1.42 + 0.35 * Math.sin(i * 2.4 + T * 0.8) * u + 0.25 * u, 0.62 + 2.3 * u, 0.12 + 0.3 * Math.cos(i * 1.9) * u - 0.3 * u], t: 0.42 * Math.sin(PI * borne(u * 1.05 + 0.06)) ** 0.6, k: [2, 7, 2, 5, 2, 7, 0][i], o: 1 }); } return R; }
  if (T < e.bulles || T > e.ferme + 0.6 || !CHAMBRE.includes(pl)) return R;
  for (let i = 0; i < NBB; i++) {
    const src: V3 = i < 14 ? [CARTON_T[0], S_T[1], CARTON_T[2]] : (() => { const b = VILLE[(i * 37) % VILLE.length]; return [b.p[0] * 0.86, b.p[1] + b.s[1] * 0.6 + (b.tour ? -0.72 : 0), b.p[2] * 0.9 + 0.15] as V3; })();
    const t0 = e.bulles + (i < 14 ? 0.03 * i : 0.12 + 0.75 * alea(i * 3)), u = T - t0; if (u < 0) continue;
    const a = i * 2.39996, r = 0.75 + 2.35 * Math.sqrt(alea(i * 5)), h = 0.35 + 6.4 * alea(i * 7) ** 1.25;
    let but: V3 = [CENTRE[0] + r * Math.sin(a), h, CENTRE[2] + r * Math.cos(a) * 1.05]; if (h < 3.1 && but[2] > -0.9 && Math.abs(but[0] - 0.55) < 1.3) but = [but[0] < 0.55 ? but[0] - 1.35 : but[0] + 1.35, h, but[2]];
    const k = 1 - Math.exp(-u * 3.1), f = 0.12, ret = k01(T, e.retombe + 0.7 * alea(i * 11), e.ferme - 0.35 + 0.7 * alea(i * 11)), P: V3 = [mel(src[0], but[0], k) + f * Math.sin(T * 1.3 + i), mel(src[1], but[1], k) + f * Math.sin(T * 1.7 + i * 2), mel(src[2], but[2], k) + f * Math.cos(T * 1.1 + i)];
    const p: V3 = [mel(P[0], src[0], ret), mel(P[1], src[1], ret) + 0.5 * Math.sin(PI * ret), mel(P[2], src[2], ret)], tt = (0.34 + 0.34 * alea(i * 13)) * borne(u / 0.3) * (1 - ret ** 3);
    if (tt > 0.02) R.push({ p, t: tt, k: i % NB_BULLES, o: 1 });
  }
  return R;
}
/** Version à plaques (croquis, contrôles) ; le vrai rendu les dessine en une passe par motif (Decor.tsx). */
export function bullesEnPlaques(L: ListeO, d: Donnees, T: number, cam: V3): void { for (const b of bullesA(d, T)) pq(L, b.p, [b.t, b.t], texBulle(b.k), { r: [0, Math.atan2(cam[0] - b.p[0], cam[2] - b.p[2]), 0], alpha: true, brut: 1.0 }); }
const halo = (L: ListeO, p: V3, cam: V3, s: number, o: number): void => { if (o > 0.04) pq(L, p, [s, s], texHaloChaud(), { r: [0, Math.atan2(cam[0] - p[0], cam[2] - p[2]), 0], alpha: true, additif: true, opac: Math.round(o * 20) / 20, brut: 0.9 }); };
const guirlande = (L: ListeO, T: number, f = 1): void => AMPOULES.forEach((p, i) => { sp(L, p, [0.13, 0.15, 0.13], ["#FFE0A0", "#FFC36A", "#FFD0D8"][i % 3], "lum", undefined, null, f * (1.5 + 0.5 * Math.sin(T * 2.4 + i * 1.7))); if (i) tube(L, AMPOULES[i - 1], p, 0.025, "#3A3050"); });
function etoiles(L: ListeO, T: number): void { for (let i = 0; i < 90; i++) { const a = alea(i * 3) * 2 * PI, r = 9 + 22 * alea(i * 5), s = 0.1 + 0.16 * alea(i * 7); sp(L, [r * Math.sin(a), 17 + 12 * alea(i * 11), r * Math.cos(a) - 6], [s, s, s], i % 4 ? "#FFF6DC" : "#BFD4FF", "lum", undefined, null, 1.1 + 0.7 * Math.sin(T * (1.5 + alea(i)) + i)); } }

// ------------------------------------------------------------------ Tout ce qui vit
export function vie(d: Donnees, T: number, cam: Cam, ou: string): ListeO {
  const L = liste(), e = E(d), pl = H.seg(d, T), c = e.c(pl);
  if (ou === "rue" || ou === "rueFin" || ou === "jardin") cielCartons(L, T, 0, ou === "jardin" ? 2 : 0);
  const Q = chienA(d, T);
  if (Q) { const D = basset(L, Q.p, Q.ry, Q.e, T, Q.o); if (pl === "ville") { const m = maVoisin(d, T), s = squelette(m.p, m.ry, m.pose, 0.98), a = pt(mainDe(s, "d"), [0, 0, 0.1]); let q = D.collier; for (let i = 1; i <= 6; i++) { const u = i / 6, b: V3 = [mel(D.collier[0], a[0], u), mel(D.collier[1], a[1], u) - 0.1 * Math.sin(PI * u) + 0.03 * Math.sin(T * 30 + i), mel(D.collier[2], a[2], u)]; tube(L, q, b, 0.05, "#2E8FD0", "cuir"); q = b; } } }
  switch (pl) {
    case "pouf": case "souleve": case "dehaut": {
      pouf(L, T, -0.16, [0.42, 0.0, 0.95], 1.0, 1.35); pouf(L, T, -0.1, [0.42, 1.35, 0.95], 0.75, 0.9);
      ombre(L, [0.42, 0, 0.95], 1.35, 0.5 * (1 - k01(T, 0, 0.5)));
      tombe(L, T, e.second, [1.5, 0, -0.75], [0.98, 0.7, 0.8], -0.42, { txt: "GÂTEAU", c: TEINTES[2], reb: 0.2, pouf: 0.95 });
      if (pl === "dehaut") tombe(L, T, e.dehaut, [-0.2, 0, 1.95], [0.92, 0.64, 0.76], 0.35, { txt: "REGARDER", c: TEINTES[4], reb: 0.2, pouf: 0.9 });
      givre(L, T, [0, 2.4, 0]); break;
    }
    case "regle": carton(L, rep([1.5, 0, -2.9], -0.5), [0.98, 0.7, 0.8], { txt: "GÂTEAU", c: TEINTES[2], nom: N }); tombe(L, T, c + 1.55, [1.55, 0, -6.2], [0.9, 0.64, 0.76], -0.2, { muet: true, c: TEINTES[3] }); givre(L, T, [0, 2.4, -2]); break;
    case "couple": {
      const yT = 1.12, hop = T > e.parle ? 0.34 * Math.max(0, Math.sin(Math.min(PI, (T - e.parle) * 9))) : 0; tombe(L, T, e.parle, [CAFE[0], yT, CAFE[2] + 0.02], [0.92, 0.72, 0.66], 0.06, { txt: "ON EN PARLE", c: TEINTES[0], reb: 0.08, pouf: 0.8, ombre: 1.0, le: 0.98 });
      for (const s of [-1, 1]) { const p: V3 = [CAFE[0] + s * (0.4 + 0.12 * k01(T, e.parle, e.parle + 0.2)), yT + hop + 0.1, CAFE[2] + 0.36]; cy(L, p, [0.2, 0.2, 0.2], "#FFF6E4", "lisse", [0, 0, s * hop * 1.6], null, undefined, N); cy(L, [p[0], p[1] - 0.1 + 0.0, p[2]], [0.34, 0.03, 0.34], "#FFF6E4", "lisse", [0, 0, s * hop], null, undefined, N); if (T > e.parle) for (let i = 0; i < 5; i++) { const u = T - e.parle, y = p[1] + 0.1 + (1.8 + 0.5 * i * 0.3) * u - 6 * u * u; if (y > yT) sp(L, [p[0] + 0.1 * Math.sin(i * 2.4) * (1 + 6 * u), y, p[2] + 0.1 * Math.cos(i * 2.4) * (1 + 6 * u)], [0.06, 0.08, 0.06], "#5A3420", "lisse"); } }
      givre(L, T, [3, 2.4, -7]); break;
    }
    case "duciel": { const P: Array<[V3, V3, number]> = [[[-1.62, 0, -0.9], [1.0, 0.74, 0.84], 0.4], [[1.72, 0, -1.3], [0.94, 0.7, 0.8], -0.45], [[0.25, 0, -2.6], [1.1, 0.8, 0.9], 0.12]]; P.forEach(([p, s, r], i) => tombe(L, T, e.pluie[i], p, s, r, { txt: (["ON EN PARLE", "PROMENADE", "HISTOIRE DU SOIR"] as const)[i], c: TEINTES[i * 2], reb: 0.22 })); for (let i = 0; i < 7; i++) tombe(L, T, c + 0.25 + i * 0.24, [[-3.4, 3.3, -2.9, 3.5, -1.2, 1.6, -3.3][i], 0, [-9, -7.5, -14, -12, -16, -18, -5.6][i]], [0.95, 0.7, 0.8], i, { muet: true, c: TEINTES[i % 6], pouf: 0.9 }); givre(L, T, [0, 2.6, -1]); break; }
    case "autre": {
      // l'ombre hésite au-dessus du petit-fils, puis glisse jusqu'à papi
      const a = ADO_P, b: V3 = [BANC[0] + 0.2, 0, BANC[2] + 0.55], g = k01(T, e.glisse, e.papi - 0.18), z = 0.16 * fen(T, e.ombre + 0.5, e.ombre + 0.7, e.glisse - 0.1, e.glisse); ombre(L, [mel(a[0], b[0], g) + z * Math.sin(T * 11), 0, mel(a[2] + 0.15, b[2], g)], 2.3, k01(T, e.ombre, e.ombre + 0.7) * (1 - k01(T, e.papi, e.papi + 0.15)));
      pouf(L, T, e.papi, [BANC[0] + 0.15, 1.6, BANC[2] + 0.2], 0.85); givre(L, T, [-2, 2.4, -6]); break;
    }
    case "chien": givre(L, T, [0, 3.5, 2]); break;
    case "promenade": case "voisin": {
      const S: V3 = [1.02, HM - 0.02, 0.9], y = SOMMET[1] - HM, z = SOMMET[2] + 0.02; [[-1.32, 0.16], [1.34, -0.14]].forEach(([x, r], i) => tombe(L, T, e.prom[i], [x, y, z], S, r, { txt: "PROMENADE", c: TEINTES[i * 2], reb: 0.14, pouf: 0.9, ombre: 1.3 }));
      if (Q) { const R = repereChien(Q.p, Q.ry, Q.e, Q.o), pose = (t0: number, dy: number, s: V3, r: number, cc: string): void => { if (!visible(T, t0)) return; const M = tr(R.tete, [0, 0.38 + dy, -0.02], [-0.1, r, 0.06]), [q1, q2] = ecrase(T, t0); if (T < t0) { const m = M.elements; carton(L, tr(null, [m[12], m[13] + (t0 - T) * VCH, m[14]], [0.1, 0.3 + r, 0.1], 1.12), s, { txt: "PROMENADE", c: cc, nom: N }); } else carton(L, tr(M, [0, 0, 0], [0, 0, 0], [q1, q2, q1]), s, { txt: "PROMENADE", c: cc, nom: N }); }; pose(e.prom[2], 0, [0.98, 0.6, 0.74], 0.0, TEINTES[2]); pose(e.jette, 0.6, [0.84, 0.52, 0.66], 0.24, TEINTES[4]); pouf(L, T, e.prom[2], pt(R.tete, [0, 0.4, 0]), 0.75); pouf(L, T, e.jette, pt(R.tete, [0, 0.95, 0]), 0.7); }
      givre(L, T, [0, 5.5, 2]); break;
    }
    case "truc": case "joues": pouf(L, T, e.joue, [0.36, 1.35, -0.3], 0.8); ombre(L, [0.36, 0.01, -0.3], 1.4, k01(T, e.joue - 0.6, e.joue - 0.04) * (1 - k01(T, e.joue + 0.2, e.joue + 0.6))); if (T > e.joue) { const u = T - e.joue, k = Math.min(u, 0.9); L.s.push({ m: tr(null, [0.62 + 1.15 * k, 0.21 + 0.75 * Math.abs(Math.cos(Math.min(u * 6, 4.7))) * Math.exp(-u * 2.2), 0.35 + 0.65 * k], [T * 5 * Math.exp(-u), 0, 0.4], 0.42), c: "#E8453A", k: "lisse" }); } poussiere(L, T, { c: [0.4, 2.6, -0.3], s: [2.2, 3.6, 2.2] }, 34, "#FFF0CC", 1.1); rai(L, [0.36, 5.0, -0.3], [0.2, 0.2, 0.2], 0.95, cam.pos, 0.2); break;
    case "regardes": pouf(L, T, e.regarde, [0.78, 1.35, 0.1], 0.8); ombre(L, [0.78, 0.01, 0.1], 1.4, k01(T, e.regarde - 0.6, e.regarde - 0.04) * (1 - k01(T, e.regarde + 0.2, e.regarde + 0.6))); poussiere(L, T, { c: [0.8, 2.6, 0], s: [2.2, 3.6, 2.2] }, 34, "#FFF0CC", 1.1); rai(L, [0.78, 5.0, 0.1], [0.6, 0.2, 0.5], 0.95, cam.pos, 0.2); for (let i = 0; i < 4; i++) halo(L, [-0.2 + 0.1 * Math.sin(T + i), 1.9 + 0.3 * i, -2.0], cam.pos, 0.4, 0.05); break;
    case "lacets": case "rale": case "senva": case "jetait":
      if (pl === "lacets") { pouf(L, T, e.lacet, [0.45, 1.35, -2.6], 0.8); ombre(L, [0.45, 0.03, -2.6], 1.4, k01(T, e.lacet - 0.6, e.lacet - 0.04) * (1 - k01(T, e.lacet + 0.2, e.lacet + 0.6))); }
      poussiere(L, T, { c: [0.3, 2.4, -3], s: [2.6, 3.6, 7] }, 44, "#FFF0CC", 1.1); rai(L, [0.45, 5.0, -2.6], [0.3, 0.2, -2.3], 0.95, cam.pos, 0.2);
      bx(L, [0, 1.9, ZP - 1.9], [3.4, 4.4, 0.1], "#FFC460", "lum", undefined, null, 1.15, N); if (pl === "jetait") { halo(L, [0, 1.8, ZP - 0.4], cam.pos, 5.2, 0.55 * k01(T, c + 0.1, c + 0.9)); for (let i = 0; i < 6; i++) carton(L, rep([(i % 2 ? 1 : -1) * (0.55 + 0.1 * alea(i)), Math.floor(i / 2) * 0.72, ZP - 1.4], 0.1 * i), [0.86, 0.7, 0.7], { muet: true, nom: N, c: TEINTES[i] }); } break;
    case "porte": { const a = k01(T, e.pousse, e.pousse + 1.6); bx(L, [0, 1.9, ZP - 2.2], [3.4, 4.4, 0.1], "#FFB850", "lum", undefined, null, 0.5 + 0.75 * a, N); for (let i = 0; i < 9; i++) carton(L, rep([[-0.95, 0.95, -0.3][i % 3] + 0.06 * alea(i), Math.floor(i / 3) * 0.76, ZP - 1.75 + 0.1 * (i % 3)], 0.1 * i), [0.92, 0.75, 0.7], { muet: true, nom: N, c: TEINTES[i % 6] }); halo(L, [0.1, 1.8, ZP + 0.25], cam.pos, 4.6, 0.12 + 0.55 * a); rai(L, [0.4, 2.9, ZP], [0.5, 0.2, -5.6], 0.8, cam.pos, 0.3 * a); poussiere(L, T, { c: [0.1, 1.8, -6.8], s: [2.4, 3, 2.6] }, 40, "#FFE0A0", 1.3); break; }
    default: break;
  }
  if (ou.startsWith("chambre")) {
    const lu = k01(T, e.ouvre, e.bulles + 0.1) * mel(1, 0.45, k01(T, e.retombe, e.ferme)); guirlande(L, T, 1); etoiles(L, T);
    plaqueArdoise(L, T < e.efface + 0.35 || T >= 200 ? "212" : T < e.ecrit + 0.18 ? "21" : "211");
    poussiere(L, T, { c: [0, 3.0, -0.6], s: [6, 5.6, 5.5] }, 80, "#FFDFA0", 1.35);
    if (T >= e.posee && T < e.c("onze")) { bx(L, [SOL_TEL[0], 0.055, SOL_TEL[2]], [0.28, 0.05, 0.52], "#22304E", "lisse", [0, 0.4, 0], null, undefined, N); bx(L, [SOL_TEL[0] + 0.05, 0.085, SOL_TEL[2] - 0.14], [0.09, 0.012, 0.09], "#4A5A7E", "lisse", [0, 0.4, 0], null, undefined, N); }
    if (lu > 0.02 && pl !== "onze" && pl !== "soirs") { const p: V3 = [CARTON_T[0], S_T[1], CARTON_T[2]]; halo(L, [p[0], p[1] + 0.35, p[2]], cam.pos, 2.6, 0.6 * lu); rai(L, [p[0], p[1] + 3.2, p[2]], [p[0], p[1], p[2]], 0.8, cam.pos, 0.45 * lu); }
    if (pl === "soirs") halo(L, [-1.42, 0.95, 0.12], cam.pos, 1.7, 0.5);
    if (pl === "premier" || pl === "ouvert") { pouf(L, T, e.boum, [TOUR[0], 0, TOUR[2]], 1.05, 1.3); eclats(L, T, e.boum, [TOUR[0], 5.2, TOUR[2]], { n: 14, v: 1.4, c: ["#D8B07A", "#F4EAD6"], k: "papier", e: 0.1 }); }
    if (pl === "onze") { const M = rep(ARDOISE, 0.42); for (let i = 0; i < 16; i++) { const u = T - e.efface - 0.05 * i; if (u < 0 || u > 1.1) continue; const p = pt(M, [0.35 + 0.35 * (alea(i) - 0.5), 1.4 + 0.3 * alea(i * 3) - 0.9 * u * u, 0.1 + 0.25 * u * alea(i * 5)]); sp(L, p, [0.045, 0.045, 0.045], "#FFFFFF", "mat"); } }
    if (["paire", "genoux", "boucle", "commeca"].includes(pl)) { const s = squelette(MIA_L, RY_L, poseLecon(T), EM), p = pt(s.piedG, [0, 0.3, 0.2]); if (pl === "commeca" && T > e.bravo) for (let i = 0; i < 14; i++) { const u = T - e.bravo, a = i * 2.4, q = pt(s.piedD, [0, 0.25, 0.2]); if (u < 0.9) sp(L, [q[0] + Math.sin(a) * 1.4 * u, q[1] + (1.6 + alea(i)) * u - 2.2 * u * u, q[2] + Math.cos(a) * 1.4 * u], [0.07 * (1 - u), 0.07 * (1 - u), 0.07 * (1 - u)], "#FFE08A", "lum", undefined, null, 1.8); } void p; }
  }
  if (pl === "ville") { const j = jChien(d), s = parcouru(j, T); for (let i = 0; i < 9; i++) { const q = suit(j, T - 0.09 * i, 1).p, u = i / 9; if (s > 1) sp(L, [q[0] + 0.2 * Math.sin(i * 3), 0.08 + 0.3 * u, q[2] + 0.2 * Math.cos(i * 5)], [0.22 * (1 - u), 0.18 * (1 - u), 0.22 * (1 - u)], "#EFE6D4", "mat"); } givre(L, T, [0, 2.4, -2]); }
  if (pl === "demain") givre(L, T, [0, 2.4, -2]);
  if (pl === "question" && T < 200) {
    const p: V3 = [-0.16, 0, 0.55], a = t(d, 12, 9); ombre(L, p, 2.6, k01(T, a, e.final - 0.1) * (1 - k01(T, e.final, e.final + 0.2))); pouf(L, T, e.final, [p[0], 1.95, p[2]], 0.85); pouf(L, T, e.final + 0.02, p, 1.0, 1.2); givre(L, T, [0, 2.4, 0]);
    carton(L, rep([1.75, 0, -2.6], -0.4), [0.98, 0.7, 0.8], { txt: "CABANE", c: TEINTES[2], nom: N, ouvert: 0.9 });
  }
  void chute; return L;
}
