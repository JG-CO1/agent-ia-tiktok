/**
 * « Règle n°23 » (pull) — le MONDE : quel lieu, quels acteurs, LE PULL et les cadeaux qui marchent, portes, effets, lumière selon l'émotion :
 * crépuscule doré (il revient), jour d'hiver (la règle), chambre claire, cabine secouée, entrée la nuit, or (l'effet, le souvenir), chambre douce, fête. PUR.
 */
import { pancarte, table } from "../atelier/decors";
import { bx, cy, liste, pq, sp, tube, type ListeO } from "../atelier/dessin";
import { ECLAIRAGES, type DefMonde, type Eclairage, type Lampe } from "../atelier/Scene";
import { fen, k01, mel, pt, tr, type V3 } from "../fleurs/poses";
import { TEL_C, gens, porteDe, pullDe, sqDe } from "./acteurs";
import { B_FOND, B_H, E_MUR, HUBLOT, LAMPES, REVEIL, fixe, grandPanneau, porteEntree, porteRue, sapin, surRoute } from "./decors";
import { GP_F, effets } from "./effets";
import { CALIN_CH, E, GP_J, PELUCHE, PORTE_X, magie, seg, souvenir, trotte, type Donnees, type Plan } from "./histoire";
import { add } from "./outils";
import { bout, dessinePull, geo, porte as pullPorte, ptM } from "./pull";
import { colis, grillePain, peluche, reveil, reveilMarche, telephone, ticket, trottinette } from "./objets";
import { texPassage, texRegle23, texRegle24, texRepris } from "./toile";

const LIEU: Record<Plan, string> = {
  retour: "rue-soir", pied: "rue-soir", panneau: "rue-jour", cadeau: "rue-jour", grillepain: "rue-jour", boude: "rue-jour", veux: "chambre-jour", miroir: "chambre-miroir", traine: "chambre-jour",
  bateau: "cabine", mesure: "cabine", vend: "chambre-jour", carte: "carte", bon: "chambre-jour", toc1: "rue-soir", toc2: "entree", toc3: "rue-soir",
  trempe: "entree-large", trou: "entree", ticket: "entree", pourquoi: "entree", taille: "entree-large", leve: "entree-large", autour: "entree-large", tour: "entree-large", comprend: "entree-large", papa: "entree-large",
  visio: "chambre-soir", huit: "chambre-soir", serre: "chambre-soir", abonne: "rue-nuit", question: "rue-nuit",
};
const lieu = (d: Donnees, T: number): string => { const s = seg(d, T); return s === "papa" && souvenir(d, T) ? "entree-matin" : LIEU[s]; };
/** La trottinette vexée suit le grille-pain, le réveil suit la trottinette. */
const DEC = [0, 0.95, 1.65];

function mobile(d: Donnees, T: number, ou: string): ListeO {
  const L = liste(), s = seg(d, T), e = E(d), pl = pullDe(d, T);
  if (pl && ou !== "entree-matin") dessinePull(L, pl);
  if (ou === "entree" || ou === "entree-large") porteEntree(L, s === "toc2" ? 0 : mel(0.8, 0.98, k01(T, e.ouvre - 0.12, e.ouvre + 0.42)), s === "toc2" ? 0.03 * Math.sin((T - e.toc[1]) * 70) * Math.exp(-Math.max(0, T - e.toc[1]) * 14) * (T > e.toc[1] ? 1 : 0) : 0);
  if (ou === "entree-matin") porteEntree(L, 0.98);
  if (ou.startsWith("rue")) {
    const j = s === "toc1" ? 0 : 2, tr0 = s === "toc1" || s === "toc3" ? 0.03 * Math.sin((T - e.toc[j]) * 70) * Math.exp(-Math.max(0, T - e.toc[j]) * 14) * (T > e.toc[j] ? 1 : 0) : 0;
    porteRue(L, s === "retour" || s === "pied" ? 0.72 + 0.12 * k01(T, 0, 1.2) : 0, tr0);
  }
  switch (s) {
    case "panneau": grandPanneau(L, [-1.95, 0, -1.1], 0.16, texRegle23(), [2.5, 2.1], 2.95); break;
    case "cadeau": {
      enseigne(L, T, e.peluche);
      const j = PELUCHE(d), q = trotte(j, T), a = k01(T, e.peluche - 0.05, e.peluche + 0.3);
      peluche(L, q.p, mel(q.ry, 0.32, a), { s: q.s, v: q.v, croise: k01(T, e.sent + 0.3, e.sent + 0.65), neige: 0.8, penche: 0.12 * fen(T, e.peluche - 0.05, e.peluche + 0.05, e.peluche + 0.08, e.peluche + 0.3), regard: [0.6, 0.2, 0] });
      break;
    }
    case "grillepain": case "boude": {
      pancarte(L, [-2.75, 0, -11.2], 0.22, [1.5, 1.78], texPassage(), 3.3);
      const j = GP_J(d), q = DEC.map((x) => trotte(j, T - x)), g = fen(T, e.pouf - 0.35, e.pouf, e.pouf + 0.06, e.pouf + 0.3), b = s === "boude" ? k01(T, e.c.boude + 0.1, e.c.boude + 0.5) : 0.6;
      const stop = s === "boude" ? k01(T, e.pouf - 0.5, e.pouf - 0.15) : 0; void stop;
      grillePain(L, q[0].p, q[0].ry, { s: q[0].s, v: q[0].v, toast: 0.42 + 0.14 * k01(T, e.pouf, e.pouf + 0.1), boude: 0.55 + 0.45 * b, gonfle: g, neige: 0.9, regard: s === "boude" ? [mel(0, -0.9, k01(T, e.pouf - 0.1, e.pouf + 0.15)), mel(0, 0.5, k01(T, e.pouf - 0.1, e.pouf + 0.15)), 0] : [0.5, -0.4, 0], T });
      const cote = (i: number, x: number): V3 => [q[i].p[0] + Math.cos(q[i].ry) * x, 0, q[i].p[2] - Math.sin(q[i].ry) * x];
      trottinette(L, cote(1, -0.72), q[1].ry, q[1].s, 0.8, T); reveilMarche(L, cote(2, 0.95), q[2].ry, q[2].s, T);
      break;
    }
    case "miroir": for (const id of ["lou", "reflet"]) { const sq = sqDe(d, T, id); if (sq) dessinePull(L, porteDe(d, T, sq)); } break;
    case "traine": { const sq = sqDe(d, T, "lou"); if (sq) dessinePull(L, porteDe(d, T, sq)); break; }
    case "bateau": case "mesure": lanterne(L, T); break;
    case "vend": {
      table(L, tr(null, [0.05, 0, 1.0]), [2.1, 0.86, 1.05], "#B0793F");
      colis(L, tr(null, [0.05, 0.86, 0.98]), [0.98, 0.56, 0.72], k01(T, e.scotch - 0.38, e.scotch - 0.1), k01(T, e.scotch - 0.1, e.scotch + 0.12));
      cy(L, [-0.78, 0.94, 1.2], [0.34, 0.14, 0.34], "#EAD9A8", "lisse", undefined, null, undefined, false); cy(L, [-0.78, 0.95, 1.2], [0.22, 0.15, 0.22], "#8A6A3E", "papier", undefined, null, undefined, false);
      break;
    }
    case "carte": {
      const u = k01((T - e.roule) / (e.livre - e.roule), 0, 1), q = surRoute(0.03 + 0.93 * u), h = 0.07 * Math.abs(Math.sin(T * 13)), M = tr(null, [q.p[0], q.p[1] + 0.1 + h, q.p[2]], [0, q.ry, 0.05 * Math.sin(T * 13)], 0.62, "YXZ");
      if (T < e.livre) { colis(L, M, [0.98, 0.62, 0.78], 1, 1, false); for (const x of [-0.52, 0.52]) for (const z of [-0.26, 0.26]) cy(L, [x, 0.02, z], [0.24, 0.09, 0.24], "#2A2E36", "lisse", [T * 14, 0, Math.PI / 2], M, undefined, false); bx(L, [0, 0.66, 0], [0.2, 0.05, 0.9], "#EE5E9C", "tissu", undefined, M, undefined, false); }
      else { const sq = sqDe(d, T, "dame"); if (sq) { const a = pt(sq.coudeG, [0, -0.5, 0]), b = pt(sq.coudeD, [0, -0.5, 0]); colis(L, tr(null, [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 0.25, (a[2] + b[2]) / 2 + 0.12], [0, 0.12, 0], 0.55), [0.98, 0.62, 0.78], 1, 1, false); } }
      break;
    }
    case "ticket": if (pl) { const M = bout(pl, "d"), k = k01(T, e.tic - 0.55, e.tic); ticket(L, tr(null, add(ptM(M), [-0.0, 0.03 + 0.15 * k, 0.1 + 0.05 * k]), [-0.22, 0.04, 0.05 + 0.02 * Math.sin(T * 23)], 0.98)); } break;
    case "pourquoi": case "taille": if (pl) { const M = ptM(bout(pl, "d")), l = k01(T, e.baisse - 0.1, e.baisse + 0.5); if (s === "pourquoi" || l < 0.4) ticket(L, tr(null, add(M, [0, 0.16, 0.12]), [-0.22, 0.3, 0.05], 0.8)); else ticket(L, tr(null, [0.05, 0.035, 0.42], [-Math.PI / 2, 0, 0.5], 0.8)); } break;
    case "leve": case "autour": case "tour": case "comprend": ticket(L, tr(null, [0.62, 0.035, 0.3], [-Math.PI / 2, 0, 0.5], 0.8)); break;
    case "papa": if (souvenir(d, T)) { sac(L, tr(null, [-1.25, 0, -1.25], [0, 0.5, 0])); } break;
    case "visio": telephone(L, tr(null, TEL_C, [0, 0, 0]), T); reveil(L, REVEIL, 0.18, 0, T); break;
    case "huit": case "serre": reveil(L, REVEIL, 0.18, s === "huit" ? k01(T, e.huit - 0.12, e.huit + 0.12) : 1, T); break;
    case "bon": reveil(L, REVEIL, 0.18, 0, T); break;
    case "abonne": case "question": {
      if (s === "abonne") grandPanneau(L, [0.32, 0, 0.55], -0.03, texRegle24(), [2.35, 1.6], 3.5);
      // tonneau, grille-pain réconcilié, trottinette, peluche
      const t0 = e.toast, j = s === "question" ? k01(T, t0 - 0.05, t0 + 0.05) : 0, h = 0.98; cy(L, [GP_F[0], h / 2, GP_F[2]], [0.95, h, 0.95], "#9A6A3E", "bois", undefined, null, undefined, "tonneau"); for (const y of [0.2, 0.76]) cy(L, [GP_F[0], y, GP_F[2]], [1.0, 0.08, 1.0], "#5E6470", "metal", undefined, null, undefined, false); sp(L, [GP_F[0], h, GP_F[2]], [1.0, 0.16, 1.0], "#F4F8FF", "neige");
      grillePain(L, [GP_F[0], h + 0.05, GP_F[2]], 0.1, { toast: s === "question" ? mel(0.1, 0.55 + 0.9 * Math.max(0, Math.sin(Math.min(1, (T - t0) / 0.5) * Math.PI)), j) : 0.35, saut: 0.12 * fen(T, t0, t0 + 0.08, t0 + 0.1, t0 + 0.26), joie: s === "question" ? k01(T, t0 - 0.2, t0) : 0.8, boude: 0.3, regard: [0.1, 0, 0], neige: 0.5, T, fil: [[GP_F[0] - 0.2, h + 0.35, GP_F[2] - 0.35], [GP_F[0] - 0.52, h + 0.1, GP_F[2] - 0.3], [GP_F[0] - 0.56, 0.4, GP_F[2] - 0.2], [GP_F[0] - 0.6, 0.06, GP_F[2] - 0.1]] });
      peluche(L, [-2.55, 0, -1.2], 0.45, { joie: 1, neige: 0.6 }); trottinette(L, [-1.75, 0, -0.9], 0.6, 0, 0.1, T);
      sapin(L, [-3.2, 0, -5.8], 4.6, 5);
      break;
    }
    default: break;
  }
  void CALIN_CH; void pullPorte; void geo; void gens;
  return L;
}
/** L'enseigne du vendeur, pendue à une potence au coin de la maison ; elle sursaute quand la peluche se plante là. */
function enseigne(L: ListeO, T: number, t0: number): void {
  const a = 0.03 * Math.sin(T * 1.6) + (T > t0 ? 0.13 * Math.sin((T - t0) * 11) * Math.exp(-(T - t0) * 2.4) : 0), M = tr(null, [-0.92, 3.72, -0.16], [a, 0.05, a * 0.4]);
  tube(L, [0.2, 3.74, -0.16], [-1.66, 3.74, -0.16], 0.07, "#2E3238", "metal"); tube(L, [0.18, 3.2, -0.16], [-0.35, 3.72, -0.16], 0.05, "#2E3238", "metal");
  for (const x of [-0.5, 0.5]) tube(L, pt(M, [x, 0, 0]), pt(M, [x, -0.2, 0]), 0.035, "#2E3238", "metal");
  bx(L, [0, -0.63, 0], [1.42, 0.92, 0.08], "#7A2E22", "bois", undefined, M, undefined, false); pq(L, [0, -0.63, 0.046], [1.34, 0.846], texRepris(), { M, rug: 0.6 }); bx(L, [0, -0.13, 0], [1.5, 0.12, 0.2], "#F4F8FF", "neige", undefined, M, undefined, false);
}
function lanterne(L: ListeO, T: number): void {
  const M = tr(null, [0.55, B_H - 0.2, -1.3], [0.06 * Math.sin(T * 1.7), 0, 0.24 * Math.sin(T * 1.7)]);
  tube(L, pt(M, [0, 0, 0]), pt(M, [0, -0.55, 0]), 0.03, "#2A2A2A"); cy(L, [0, -0.62, 0], [0.36, 0.1, 0.36], "#D8A840", "metal", undefined, M, undefined, false); sp(L, [0, -0.86, 0], [0.28, 0.36, 0.28], "#FFD98A", "lum", undefined, M, 2.0); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; cy(L, [Math.cos(a) * 0.17, -0.86, Math.sin(a) * 0.17], [0.03, 0.42, 0.03], "#D8A840", "metal", undefined, M, undefined, false); } cy(L, [0, -1.1, 0], [0.38, 0.09, 0.38], "#D8A840", "metal", undefined, M, undefined, false);
}
export const LANT = (T: number): V3 => [0.55 + 0.2 * Math.sin(T * 1.7), B_H - 1.05, -1.25];
/** Le sac de marin de papa. */
function sac(L: ListeO, M: ReturnType<typeof tr>): void { cy(L, [0, 0.62, 0], [0.74, 1.2, 0.74], "#3E5A7E", "tissu", undefined, M, undefined, "sac"); sp(L, [0, 1.22, 0], [0.7, 0.4, 0.7], "#3E5A7E", "tissu", undefined, M); cy(L, [0, 1.42, 0], [0.24, 0.24, 0.24], "#36507A", "tissu", undefined, M, undefined, false); cy(L, [0, 1.36, 0], [0.32, 0.06, 0.32], "#F2EEE4", "tissu", undefined, M, undefined, false); for (const y of [0.3, 0.9]) cy(L, [0, y, 0], [0.765, 0.05, 0.765], "#F2EEE4", "tissu", undefined, M, undefined, false); }

// ------------------------------------------------------------------ Lumière
const J = ECLAIRAGES.jour, S = ECLAIRAGES.soir, Nu = ECLAIRAGES.nuit;
const JOUR: Eclairage = { ...J, ciel: { ...J.ciel, zen: "#2F78CE", mil: "#7CB9EE", hor: "#D6EAF8", nuages: 0.62, sol: [-0.45, 0.3, 0.8] }, hemi: ["#C8DCFF", "#AEBEDA", 0.54], envI: 0.36, soleil: { dir: [-0.42, 0.48, 0.82], c: "#FFDDA8", i: 2.6, ombre: 0.86 }, appoint: ["#FFF2E2", 0.1] };
const SOIR: Eclairage = { ...S, ciel: { ...S.ciel, zen: "#3A4A9A", mil: "#C87E9A", hor: "#FFC08A", nuages: 0.62, sol: [-0.35, 0.12, -0.9] }, hemi: ["#A8A4E0", "#6E6E9E", 0.6], envI: 0.34, soleil: { dir: [-0.65, 0.5, 0.42], c: "#FFB98A", i: 1.35, ombre: 0.7 }, appoint: ["#FFE4D0", 0.15] };
const NUIT: Eclairage = { ...Nu, ciel: { ...Nu.ciel, zen: "#0B1236", mil: "#22347A", hor: "#4A5EA6", nuages: 0.38 }, hemi: ["#7088D0", "#46507E", 0.62], envI: 0.26, soleil: { dir: [-0.4, 0.7, 0.6], c: "#A8BCFF", i: 0.85, ombre: 0.62 }, appoint: ["#FFE0C4", 0.13] };
const LP = (i: number, k = 9): Lampe => ({ p: [LAMPES[i][0] + (LAMPES[i][0] < -1 ? 0.5 : -0.5), 4.2, LAMPES[i][1]], c: "#FFC47A", i: k, dd: 11 });
function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const e = E(d), s = seg(d, T), sq = (id: string) => sqDe(d, T, id);
  if (ou === "rue-jour") return JOUR;
  if (ou === "rue-soir") return { ...SOIR, lampes: s === "toc1" || s === "toc3" ? [{ p: [2.6, 2.7, 0.9], c: "#FFC47A", i: 5, dd: 7 }, { p: [0.2, 2.6, 2.6], c: "#C8D0FF", i: 3.6, dd: 7 }, LP(0, 7)] : [{ p: [PORTE_X + 0.1, 2.6, -0.9], c: "#FFC070", i: 8, dd: 8 }, { p: [PORTE_X + 0.2, 2.3, 1.3], c: "#FFC47A", i: 3.4, dd: 6 }, { p: [-0.9, 2.2, 3.4], c: "#FFE0C8", i: 4.2, dd: 7 }, ...(s === "pied" ? [{ p: [1.3, 2.3, 5.5] as V3, c: "#FFDCB4", i: 4.2, dd: 6 }] : []), LP(0, 7), LP(1, 9)] };
  if (ou === "rue-nuit") return { ...NUIT, lampes: [{ p: [-1.1, 2.9, 4.4], c: "#FFD6A8", i: 7.5, dd: 9 }, { p: [2.7, 2.7, 1.0], c: "#FFC47A", i: 4.5, dd: 7 }, { p: [0.4, 4.6, 3.0], c: "#FFE4C0", i: 5, dd: 8 }, LP(0, 9), LP(1, 9), { p: [-1.8, 2.4, -3.4], c: "#FF9AC0", i: 5, dd: 8 }] };
  if (ou === "chambre-jour" || ou === "chambre-miroir") return { ...ECLAIRAGES.interieur, hemi: ["#FFF4E4", "#A8947E", 0.74], envI: 0.32, soleil: { dir: [0.35, 0.72, 0.72], c: "#FFEFD2", i: 1.55, ombre: 0.62 }, appoint: ["#FFF2E4", 0.15], lampes: [{ p: [0.4, 4.1, 2.4], c: "#FFE6C0", i: 9, dd: 11 }, { p: [1.3, 3.0, -2.3], c: "#DCEBFF", i: 3.2, dd: 6 }, ...(ou === "chambre-miroir" ? [{ p: [-4.4, 3.8, 1.4] as V3, c: "#FFE6C0", i: 7, dd: 8 }] : [])] };
  if (ou === "cabine") { const f = fen(T, e.eclair, e.eclair + 0.04, e.eclair + 0.08, e.eclair + 0.4) + 0.7 * fen(T, e.eclair + 0.16, e.eclair + 0.19, e.eclair + 0.22, e.eclair + 0.5); return { ...ECLAIRAGES.interieurNuit, ciel: { ...NUIT.ciel, zen: "#16264A", mil: "#2E4A78", hor: "#5A7EA8", eclair: f }, hemi: ["#B8A890", "#4E4238", 0.62], envI: 0.26, soleil: { dir: [-0.4, 0.7, 0.75], c: "#C8D4F0", i: 0.5 + 1.2 * f, ombre: 0.6 }, appoint: ["#FFE0BC", 0.14], lampes: [{ p: LANT(T), c: "#FFC070", i: 8.5 + 0.5 * Math.sin(T * 9), dd: 9 }, { p: [HUBLOT[0], HUBLOT[1], B_FOND + 0.8], c: "#A8CCF4", i: 2.2 + 12 * f, dd: 6 }, { p: [1.7, 2.4, 2.6], c: "#FFD6A8", i: 8.5, dd: 9 }, { p: [-1.6, 1.8, 2.4], c: "#A8C0F0", i: 2.6, dd: 7 }] }; }
  if (ou === "carte") return { ...J, hemi: ["#E6F2FF", "#A8B8C0", 0.66], envI: 0.4, soleil: { dir: [-0.55, 0.75, 0.4], c: "#FFF0D0", i: 2.4, ombre: 0.7 }, appoint: ["#FFF6EA", 0.1] };
  if (ou === "entree-matin") return { ...ECLAIRAGES.soir, ciel: { ...JOUR.ciel, mil: "#FFD8A0", hor: "#FFE9C4" }, hemi: ["#FFE6C0", "#B08A60", 0.72], envI: 0.34, soleil: { dir: [0.5, 0.62, -0.62], c: "#FFCF8A", i: 2.6, ombre: 0.55 }, appoint: ["#FFE4C0", 0.2], lampes: [{ p: [0.3, 2.9, E_MUR - 0.4], c: "#FFD08A", i: 15, dd: 11 }, { p: [-1.6, 2.3, 1.6], c: "#FFDDB0", i: 6.5, dd: 8 }, { p: [1.5, 2.1, 1.2], c: "#FFC48A", i: 4, dd: 7 }] };
  if (ou === "entree" || ou === "entree-large") {
    const o = s === "toc2" ? 0 : k01(T, e.ouvre - 0.1, e.ouvre + 0.35), m = magie(d, T), hug = s === "autour" || s === "tour" || s === "comprend" || s === "papa" ? 1 : 0, Lp: Lampe[] = [];
    Lp.push({ p: [0, 3.5, 0.9], c: "#FFDCA8", i: mel(7.5, 3.6, m), dd: 9 }, { p: [0.4, 3.1, E_MUR - 1.2], c: "#B4C8FF", i: 7 * o, dd: 9 }, { p: [-1.7, 1.9, 0.7], c: "#FFCC90", i: mel(2.8, 2, m), dd: 6 });
    Lp.push({ p: [0.12, mel(1.6, 3.3, hug), mel(-0.2, -0.95, hug)], c: "#FFBE58", i: (hug ? 3.6 : 6) * m + (T > e.pile ? 1.4 : 0), dd: 7 });
    if (s === "trempe" || s === "trou" || s === "ticket") Lp.push({ p: [1.7, 1.75, 0.35], c: "#FFD6A4", i: 8.5, dd: 7 });
    else if (hug) Lp.push(s === "comprend" || s === "papa" ? { p: [1.9, 2.5, 0.3], c: "#FFD8AC", i: 5.5, dd: 6 } : { p: [2.6, 2.9, -1.3], c: "#FFD8AC", i: 6, dd: 7 }); else Lp.push({ p: [0.5, 2.2, -1.0], c: "#FFDCB8", i: 3, dd: 5 }, ...(s === "toc2" ? [{ p: [1.5, 2.3, 2.9] as V3, c: "#FFE0BC", i: 4.2, dd: 6 }] : [{ p: [1.8, 1.7, 0.1] as V3, c: "#FFCF98", i: mel(8.5, 4, m), dd: 6 }]));
    return { ...ECLAIRAGES.interieurNuit, ciel: NUIT.ciel, hemi: ["#C0A894", "#54463E", mel(0.62, 0.5, m)], envI: 0.24, soleil: { dir: [0.5, 0.75, 0.62], c: "#D8D4F0", i: 0.6, ombre: 0.6 }, appoint: ["#FFE2C4", 0.14], lampes: Lp };
  }
  // la chambre, le soir : lampe de chevet, guirlande, écran du téléphone
  const Lp: Lampe[] = [{ p: [-1.52, 1.75, -2.2], c: "#FFC480", i: 2.6, dd: 7 }, { p: [0.6, 3.5, -1.0], c: "#FFB8A4", i: 2.8, dd: 7 }, { p: [1.7, 2.6, 1.6], c: "#FFDDB4", i: 7, dd: 9 }, { p: [-1.6, 2.4, 1.0], c: "#FFD0A0", i: 3.6, dd: 7 }];
  if (s === "visio") Lp.push({ p: [TEL_C[0], TEL_C[1] + 0.05, TEL_C[2] - 0.04], c: "#FFE6C4", i: 0.12, dd: 1.2 }, { p: [TEL_C[0] + 0.5, TEL_C[1] + 0.4, TEL_C[2] + 0.9], c: "#DCE8FF", i: 1.1, dd: 3 });
  if (s === "serre") Lp.push({ p: [-2.1, 2.7, 0.5], c: "#FFDCB8", i: 6 * k01(T, e.contact, e.ferme + 0.2), dd: 7 }); // son visage, contre le pull
  void sq;
  return { ...ECLAIRAGES.interieurNuit, ciel: NUIT.ciel, hemi: ["#A8A0C8", "#54464A", 0.62], envI: 0.24, soleil: { dir: [0.4, 0.72, 0.7], c: "#C8CCF4", i: 0.6, ombre: 0.6 }, appoint: ["#FFE0C0", 0.15], lampes: Lp };
}

/** Pour le cadrage : les héros qui ne sont pas des acteurs (LE PULL, la peluche, le grille-pain) doivent eux aussi rester ENTIERS dans l'image. */
type Sujet = { id: string; boites: Array<{ c: V3; h: V3 }> };
const MANCHES: Partial<Record<Plan, number[]>> = { pied: [0.4], trempe: [0.4, 0.75], taille: [0.4, 0.75], trou: [0.5], ticket: [0.5, 1], leve: [0.5, 1], autour: [0.5], tour: [0.6], huit: [0.5, 1], abonne: [0.5, 1], question: [0.5, 1] };
const SANS_PULL = new Set<Plan>(["vend", "bateau", "mesure", "miroir", "traine", "toc2", "pourquoi"]);
function sujets(d: Donnees, T: number): Sujet[] {
  const s = seg(d, T), S: Sujet[] = [], pl = SANS_PULL.has(s) || (s === "papa" && souvenir(d, T)) ? null : pullDe(d, T);
  if (pl) {
    const f = geo(pl), c = ptM(f.col), bouts = (MANCHES[s] ?? []).flatMap((u) => (["g", "d"] as const).map((q) => ({ c: ptM(bout(pl, q, u)), h: [0.15, 0.13, 0.15] as V3 })));
    S.push({ id: "pull", boites: [{ c: [c[0], c[1] + 0.1, c[2]], h: [0.27, 0.2, 0.27] }, { c: f.axe(0.5).p, h: [0.46, 0.42, 0.34] }, { c: f.axe(0.06).p, h: [0.5, 0.1, 0.36] }, ...bouts] });
  }
  const pose = (p: V3, b: Array<[number, V3]>): Sujet["boites"] => b.map(([y, h]) => ({ c: [p[0], p[1] + y, p[2]], h }));
  if (s === "cadeau") S.push({ id: "peluche", boites: pose(trotte(PELUCHE(d), T).p, [[1.75, [0.5, 0.45, 0.4]], [0.85, [0.58, 0.55, 0.46]], [0.15, [0.5, 0.15, 0.4]]]) });
  if (s === "grillepain" || s === "boude") S.push({ id: "grille-pain", boites: pose(trotte(GP_J(d), T).p, [[1.2, [0.34, 0.24, 0.2]], [0.62, [0.6, 0.4, 0.36]], [0.1, [0.4, 0.1, 0.24]]]) });
  return S;
}

export const DEF: DefMonde<Donnees> = {
  lieu, fixe: (ou) => fixe(ou), acteurs: gens, sujets, mobile, effets, lumiere,
  accroche: ["IL EST REVENU", "À PIED"], jaune: [1], yAccroche: 0.12,
};
