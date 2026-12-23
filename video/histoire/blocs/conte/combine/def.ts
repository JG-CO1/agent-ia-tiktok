/** « Règle n°26 » (combine) — le MONDE : quel lieu, qui, quels objets solides, quelle lumière (hiver clair, cuisine tiède, nuit bleue et lampes). PUR. */
import { chaise, repere, table, tasse } from "../atelier/decors";
import { bx, cy, liste, pq, sp, type ListeO } from "../atelier/dessin";
import { ECLAIRAGES, type DefMonde, type Eclairage, type Lampe } from "../atelier/Scene";
import { PI, alea, k01, mel, pt, sursaut, tr, type M4, type V3 } from "../fleurs/poses";
import { BORNE_M, CAISSE, CHIEN_P, DORT, DORT2, PLACES, SIEGE_B, SIEGE_D, SIEGE_P, TABLE, TROIS_P, T_H, VALISE, acteurs, assiette, borneM, caisseM, calendrierM, chienA, photoCal, socleD, socleM, sqDe, teteDe } from "./acteurs";
import { OEIL, OREILLER, bol, effets, photoCouple } from "./effets";
import { E, REGLE_P, seg, type Donnees, type Plan } from "./histoire";
import { FEN_D, LOIN, PORTE_E, chambre, cuisine, deux, douche, entree, enseigne, loin, maternite, panneauRegle, repas, rue } from "./lieux";
import { chien, combine, socle, valise } from "./objets";
import { texCalendrier, texFreres } from "./toile";

const F = false as const;
export const LIEU: Record<Plan, string> = { debout: "cuisine", oreille: "cuisine", douche: "douche", mange: "repas", dort: "chambre", ne: "maternite", regle: "rue", raccroche: "rue", oublie: "rue", nez: "rue", bonjour: "rue", coup: "rue", pieds: "rue", jamais: "cuisine", qui: "cuisine", nuit: "cuisine-nuit", allo: "rue-nuit", coupe: "loin", frere: "cuisine-nuit", savais: "cuisine-nuit", gueule: "deux", aucun: "deux", truc: "cuisine-nuit", pates: "loin", sonne: "entree", la: "entree", bon: "rue", ensemble: "rue", trois: "rue", temps: "rue", calin: "rue", abonne: "cuisine", question: "cuisine" };
const FAB: Record<string, () => ListeO> = { cuisine: () => cuisine(false), "cuisine-nuit": () => cuisine(true), douche, repas, chambre, maternite, rue: () => rue(false), "rue-nuit": () => rue(true), entree, deux, loin }, FIXE = new Map<string, ListeO>();
const fixe = (ou: string): ListeO => FIXE.get(ou) ?? (FIXE.set(ou, FAB[ou]()), FIXE.get(ou)!);

/** Assiette de pâtes tire-bouchon ; `n` = combien. */
function pates(L: ListeO, p: V3, r: number, n: number, g = 0, tas = 0.62): void {
  cy(L, [p[0], p[1] + 0.03, p[2]], [r * 2, 0.05, r * 2], "#FFFDF4", "lisse", undefined, null, undefined, F); cy(L, [p[0], p[1] + 0.06, p[2]], [r * 2.16, 0.03, r * 2.16], "#4AA0C8", "lisse", undefined, null, undefined, F);
  for (let i = 0; i < n; i++) { const a = i * 2.4 + g, q = r * 0.82 * Math.sqrt((i + 0.5) / n), h = r * tas * (1 - (q / r) ** 2) * (0.75 + 0.4 * alea(g + i)), M = tr(null, [p[0] + q * Math.cos(a), p[1] + 0.08 + h, p[2] + q * Math.sin(a)], [0.5 * (alea(i) - 0.5), a * 1.7, PI / 2 + 0.6 * (alea(i * 3) - 0.5)]); for (let k = 0; k < 5; k++) cy(L, [0, -0.13 + k * 0.065, 0], [0.12, 0.034, 0.12], k % 2 ? "#FFD24A" : "#F0B02A", "lisse", [0.45, 0, 0], M, undefined, F); }
  for (let i = 0; i < Math.ceil(n / 9); i++) { const a = i * 2.1 + g; bx(L, [p[0] + r * 0.45 * Math.cos(a), p[1] + 0.13 + r * (tas - 0.07), p[2] + r * 0.45 * Math.sin(a)], [0.14, 0.02, 0.08], "#3E9A40", "mat", [0.3, a, 0.2], null, undefined, F); }
}
function couvert(L: ListeO, x: number, z: number, c: string): void { cy(L, [x, T_H + 0.14, z], [0.15, 0.28, 0.15], "#CFEFFA", "verre", undefined, null, undefined, F); cy(L, [x, T_H + 0.1, z], [0.13, 0.18, 0.13], c, "lisse", undefined, null, undefined, F); }
/** Petit oreiller rayé et ses deux combinés. */
function repos(L: ListeO, p: V3): void {
  const M = tr(null, p, [0, 0.3, 0]); bx(L, [0, 0.09, 0], [1.05, 0.17, 0.72], "#FFF6E8", "tissu", undefined, M, undefined, F); for (let i = 0; i < 4; i++) bx(L, [-0.36 + 0.24 * i, 0.1, 0], [0.06, 0.172, 0.73], "#F06A6A", "tissu", undefined, M, undefined, F); for (const x of [-1, 1]) for (const z of [-1, 1]) sp(L, [x * 0.52, 0.09, z * 0.35], [0.14, 0.12, 0.14], "#F06A6A", "laine", undefined, M);
  for (const z of [-0.17, 0.17]) combine(L, tr(M, [0, 0.27, z], [PI / 2, 0, PI / 2], 0.9));
}
function mobile(d: Donnees, T: number, ou: string): ListeO {
  const L = liste(), s = seg(d, T), e = E(d);
  if (ou.startsWith("cuisine")) {
    // sur le mur de gauche : le calendrier, et dessous la photo qu'il cachait
    const M = calendrierM(d, T); pq(L, [0, -0.52, 0.02], [0.86, 1.0], texCalendrier("11"), { M, rug: 0.8 }); bx(L, [0, -0.52, 0], [0.88, 1.02, 0.025], "#E8E0CC", "papier", undefined, M, undefined, F); if (s === "savais" || s === "truc" || s === "frere") { const C: V3 = [photoCal[0], photoCal[1] - 0.48, photoCal[2]], Q = tr(null, C, [0, PI / 2, 0]); bx(L, [0, 0, -0.01], [1.06, 0.9, 0.04], "#D8A83A", "bois", undefined, Q, undefined, F); pq(L, [0, 0, 0.018], [0.96, 0.78], texFreres(), { M: Q, brut: 0.92 }); }
  }
  switch (s) {
    case "debout": case "oreille": cy(L, [1.05, 0.02, 0.5], [0.62, 0.03, 0.44], "#C8D8E8", "verre", undefined, null, undefined, F); break;
    case "mange": { const b = bol(d), v = T > e.trempe ? 0.03 * sursaut(T, e.trempe, 18, 0.2) : 0; cy(L, [b[0], b[1] + 0.13 + v, b[2]], [0.78, 0.26, 0.78], "#F4F0E6", "lisse", undefined, null, undefined, F); cy(L, [b[0], b[1] + 0.24 + v, b[2]], [0.7, 0.05, 0.7], "#E88A2A", "lisse", undefined, null, undefined, F); cy(L, [b[0], b[1] + 0.2 + v, b[2]], [0.82, 0.05, 0.82], "#D8443A", "lisse", undefined, null, undefined, F); for (let i = 0; i < 4; i++) sp(L, [b[0] - 0.2 + 0.12 * i, b[1] + 0.27 + v, b[2] + 0.12 * Math.sin(i * 2)], [0.11, 0.07, 0.11], i % 2 ? "#5EA83E" : "#F4C060", "mat"); couvert(L, -0.75, 0.55, "#D8F0FA"); bx(L, [-0.62, T_H + 0.08, 0.2], [0.5, 0.16, 0.26], "#D8923E", "tissu", [0, 0.4, 0], null, undefined, F); break; }
    case "dort": {
      const b: V3 = [0.0, 1.0, 1.05]; bx(L, [b[0], 1.02, 1.15], [1.86, 0.3, 2.3], "#3F8E86", "tissu", undefined, null, undefined, "~couette"); bx(L, [-0.12, 1.27, 0.98], [1.26, 0.42, 1.96], "#4AA69C", "tissu", undefined, null, undefined, "~couette"); bx(L, [-0.12, 1.42, 0.08], [1.34, 0.16, 0.3], "#F2ECE0", "tissu", undefined, null, undefined, "~drap"); for (let i = 0; i < 6; i++) bx(L, [-0.52 + 0.4 * (i % 3), 1.485, 0.55 + 0.8 * Math.floor(i / 3)], [0.2, 0.02, 0.2], i % 2 ? "#FFC21A" : "#F2ECE0", "tissu", [0, 0.78, 0], null, undefined, F);
      // le petit oreiller du combiné, et sa petite couverture
      bx(L, [0.64, 1.14, -0.82], [0.56, 0.18, 0.96], "#FFE0E6", "tissu", undefined, null, undefined, F); bx(L, [0.64, 1.14, -0.82], [0.58, 0.05, 0.98], "#F06A8A", "tissu", undefined, null, undefined, F); break; }
    case "regle": panneauRegle(L, REGLE_P, -0.1, 0.012 * Math.sin(T * 1.7)); break;
    case "raccroche": case "oublie": { photoCouple(L, d, T); const [x, , z] = BORNE_M; cy(L, [x, 0.62, z], [0.2, 1.24, 0.2], "#2E4E9A", "metal", undefined, null, undefined, "borne"); cy(L, [x, 0.06, z], [0.56, 0.12, 0.56], "#27357A", "metal", undefined, null, undefined, "borne"); bx(L, [x, 1.27, z], [0.86, 0.1, 0.66], "#27357A", "metal", undefined, null, undefined, "borne"); socle(L, borneM(), "#E8413A"); break; }
    case "nez": { const [x, , z] = CAISSE; bx(L, [x, 0.55, z], [0.8, 1.1, 0.95], "#B8804A", "bois", undefined, null, undefined, "caisse"); for (const y of [0.2, 0.55, 0.9]) bx(L, [x, y, z], [0.84, 0.22, 0.99], "#C8925A", "bois", undefined, null, undefined, F); const v = T > e.nez ? 0.05 * sursaut(T, e.nez, 24, 0.14) : 0; socle(L, tr(null, [0, Math.max(0, v), 0], undefined).multiply(caisseM()), "#37B45A"); break; }
    case "coup": case "pieds": {
      if (s === "coup") { const M = tr(null, [2.95, 0, 1.6], [0, -0.35, 0]); for (const x of [-0.5, 0.5]) bx(L, [x, 0.75, -0.06], [0.12, 1.5, 0.1], "#6A4A30", "bois", undefined, M, undefined, "poteau"); enseigne(L, tr(M, [0, 1.75, 0.04]), ["LÈVE", "LES PIEDS"], 1.7, 1.0, "#FFE27A", "#23264A"); bx(L, [0, 2.36, 0], [1.9, 0.16, 0.3], "#FFFFFF", "neige", undefined, M, undefined, F); }
      else { const c = chienA(T, e.c.pieds); chien(L, tr(null, c.p, [0, c.ry + PI, 0]), T, 1); cy(L, [CHIEN_P[0], 1.7, CHIEN_P[2]], [0.18, 3.4, 0.18], "#2E3440", "metal", undefined, null, undefined, F); enseigne(L, tr(null, [CHIEN_P[0], 3.75, CHIEN_P[2] + 0.1], [0, 0.1, 0]), ["LÈVE", "LES PIEDS"], 1.5, 0.9, "#FFE27A", "#23264A"); } break; }
    case "jamais": case "qui": { table(L, repere(TABLE), [2.9, T_H, 1.0], "#C8864A"); chaise(L, repere(PLACES.papa, -0.05), SIEGE_P, "#8A5630"); chaise(L, repere(PLACES.bilal, 0.12), SIEGE_B, "#8A5630", "bois", "#F0C040"); const a = assiette(d, T); pates(L, s === "qui" ? [a[0] - 0.52, T_H, a[2]] : [-0.1, T_H, 0.9], 0.36, 16, 2); if (s === "jamais") pates(L, [0.72, T_H, 0.95], 0.36, 16, 5); couvert(L, 1.22, 0.8, "#E85A5A"); couvert(L, -1.16, 0.85, "#FFD070"); break; }
    case "nuit": chaise(L, repere(DORT, 0.05), SIEGE_P, "#8A5630"); break;
    case "truc": chaise(L, repere(DORT2, 0.35), SIEGE_P, "#8A5630"); break;
    case "gueule": case "aucun": if (s === "aucun") for (const c of [-1, 1] as const) { const M = socleD(c), p = pt(M, [0, 0, 0]); cy(L, [p[0], p[1] - 0.05, p[2]], [0.86, 0.1, 0.86], "#B8804A", "bois", undefined, null, undefined, "tabouret"); for (let i = 0; i < 3; i++) cy(L, [p[0] + 0.28 * Math.cos(i * 2.1), 0.44, p[2] + 0.28 * Math.sin(i * 2.1)], [0.08, 0.86, 0.08], "#8A5630", "bois", undefined, null, undefined, F); socle(L, M); }
      { const n = s === "aucun" ? 11 : Math.max(1, Math.min(11, 1 + Math.floor(((T - e.c.gueule) / (e.c.aucun - e.c.gueule)) * 10.8))); for (const c of [-1, 1]) { bx(L, [c * 0.7, 3.78, FEN_D[2] - 0.02], [0.84, 1.0, 0.04], "#8A5630", "bois", undefined, null, undefined, F); pq(L, [c * 0.7, 3.78, FEN_D[2] + 0.03], [0.76, 0.9], texCalendrier(n, n > 1 ? "ANS" : "AN"), { brut: 0.95 }); } } break;
    case "sonne": case "la": { const o = s === "la" ? k01(T, e.ouvre, e.ouvre + 0.42) : 0, M = tr(null, PORTE_E, [0, -1.65 * o, 0]), l = 1.72, h = 3.4; bx(L, [l / 2, h / 2, 0], [l - 0.03, h - 0.04, 0.13], "#2F8E8A", "bois", undefined, M, undefined, "porte"); for (const q of [-1, 1]) for (const [y, a] of [[h * 0.27, h * 0.38], [h * 0.73, h * 0.38]]) bx(L, [l / 2, y, q * 0.075], [l * 0.68, a, 0.04], "#3AA6A0", "bois", undefined, M, undefined, F); for (const q of [-1, 1]) sp(L, [l - 0.18, 1.5, q * 0.15], [0.15, 0.15, 0.15], "#D8B44A", "metal", undefined, M); if (s === "la") valise(L, tr(null, [1.05, 0, -3.35], [0, -0.15, 0])); break; }
    case "bon": case "ensemble": case "trois": { const M = tr(null, VALISE); valise(L, M); const v = T > e.trois ? 0.04 * sursaut(T, e.trois, 26, 0.12) : 0; for (const c of [-1, 1] as const) socle(L, tr(null, [0, Math.max(0, v), 0]).multiply(socleM(c))); break; }
    case "temps": case "calin": { valise(L, tr(null, [1.75, 0, 1.35], [0, -0.35, 0])); for (const c of [-1, 1] as const) { const M = tr(null, [1.75 + c * 0.33, 0.9, 1.35 - c * 0.12], [0, -0.35, 0], 0.84); socle(L, M); combine(L, tr(M, [0, 0.47, -0.09], [PI / 2, 0, PI / 2])); } break; }
    case "abonne": case "question": {
      table(L, repere(TABLE), [3.9, T_H, 1.35], "#C8864A"); bx(L, [0, T_H + 0.012, TABLE[2]], [3.94, 0.02, 1.39], "#F8F4EA", "tissu", undefined, null, undefined, F); for (let i = 0; i < 9; i++) bx(L, [-1.76 + i * 0.44, T_H + 0.02, TABLE[2]], [0.09, 0.02, 1.4], "#E85A4A", "tissu", undefined, null, undefined, F); bx(L, [0, T_H - 0.16, TABLE[2] + 0.7], [3.94, 0.34, 0.03], "#F8F4EA", "tissu", undefined, null, undefined, F); for (let i = 0; i < 9; i++) bx(L, [-1.76 + i * 0.44, T_H - 0.16, TABLE[2] + 0.717], [0.09, 0.34, 0.01], "#E85A4A", "tissu", undefined, null, undefined, F);
      chaise(L, repere(TROIS_P.papa, -0.22), SIEGE_P, "#8A5630"); chaise(L, repere(TROIS_P.tonton, 0.22), SIEGE_P, "#8A5630"); chaise(L, repere(TROIS_P.bilal), SIEGE_D, "#8A5630", "bois", "#F0C040"); pates(L, [0.1, T_H + 0.02, 1.16], 0.6, 58, 1, 0.42); for (const [x, g] of [[1.16, 3], [-1.2, 7]] as Array<[number, number]>) pates(L, [x === 1.16 ? 1.08 : -1.2, T_H + 0.02, x === 1.16 ? 0.72 : 0.7], 0.28, 9, g); repos(L, [OREILLER[0] + 0.0, T_H + 0.02, OREILLER[2] - 0.08]); couvert(L, 1.62, 1.0, "#E85A5A"); couvert(L, -1.72, 0.9, "#E85A5A"); couvert(L, 0.62, 0.62, "#FFD070"); tasse(L, [1.35, T_H + 0.02, 1.35], "#2F7FE0"); break; }
  }
  return L;
}

// ------------------------------------------------------------------ Lumière
const J = ECLAIRAGES.jour, I = ECLAIRAGES.interieur, IN = ECLAIRAGES.interieurNuit, Nu = ECLAIRAGES.nuit;
const HIVER: Eclairage = { ...J, ciel: { ...J.ciel, zen: "#3E8CDC", mil: "#8CC8F2", hor: "#E4F0F8", nuages: 0.55 }, hemi: ["#D4E6FF", "#C8C4C4", 0.86], envI: 0.44, soleil: { dir: [-0.42, 0.72, 0.62], c: "#FFEBC8", i: 2.35, ombre: 0.62 }, appoint: ["#FFF2E4", 0.14] };
const NUIT: Eclairage = { ...Nu, ciel: { ...Nu.ciel, zen: "#0B1444", mil: "#22399A", hor: "#4F6CC4", nuages: 0.4, halo: 0.4, disque: 1 }, hemi: ["#7E96E8", "#46548E", 0.8], envI: 0.3, soleil: { dir: [-0.4, 0.7, 0.5], c: "#C4D4FF", i: 1.5, ombre: 0.5, zone: 30 }, appoint: ["#FFE2C8", 0.12] };
const CUI: Eclairage = { ...I, ciel: { ...HIVER.ciel }, hemi: ["#FFF2E0", "#B89478", 0.74], envI: 0.34, soleil: { dir: [0.5, 0.8, 0.72], c: "#FFE4BC", i: 1.65, ombre: 0.62, zone: 12 }, appoint: ["#FFF0E0", 0.16] };
const CUI_N: Eclairage = { ...IN, ciel: { ...NUIT.ciel }, hemi: ["#8AA0E4", "#5A5068", 0.66], envI: 0.26, soleil: { dir: [0.3, 0.85, 0.8], c: "#B0C2FA", i: 0.75, ombre: 0.45, zone: 12 }, appoint: ["#FFE0C4", 0.12] };
const CHAUD = "#FFC98A";
function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const s = seg(d, T), e = E(d), face = (id: string, o: V3, i: number, c = "#FFE0C0", dd = 6): Lampe | undefined => { if (!sqDe(d, T, id)) return; const h = teteDe(d, T, id); return { p: [h[0] + o[0], h[1] + o[1], h[2] + o[2]], c, i, dd }; }, G = (...x: Array<Lampe | undefined>): Lampe[] => x.filter((q): q is Lampe => !!q).slice(0, 6);
  switch (ou) {
    case "cuisine": return { ...CUI, lampes: G({ p: [0.1, 3.4, 1.0], c: "#FFD9A0", i: 4, dd: 7 }, { p: [1.55, 2.8, -1.7], c: "#DCEEFF", i: 5, dd: 6 }, face("papa", [0.4, 0.5, 2.0], 3.4), face("bilal", [-0.3, 0.5, 2.2], 3)) };
    case "cuisine-nuit": return { ...CUI_N, lampes: G({ p: [1.55, 2.7, -1.6], c: "#8FB0FF", i: 9, dd: 8 }, { p: [-2.2, 2.4, 1.2], c: CHAUD, i: 3.2, dd: 7 }, face("bilal", [0.3, 0.3, 1.9], 5), face(s === "frere" ? "tonton" : "papa", [0.3, 0.3, 2.0], s === "truc" ? 2 : s === "frere" ? 7 : 4.5)) };
    case "douche": case "repas": case "maternite": return { ...CUI, lampes: G({ p: [-1.6, 3.6, 1.4], c: "#FFF0DC", i: 6, dd: 8 }, face("papa", [0.5, 0.4, 2.1], 3.4)) };
    case "chambre": return { ...CUI_N, hemi: ["#93A6E8", "#6A5868", 0.78], lampes: G({ p: [-2.0, 2.1, -0.9], c: CHAUD, i: 9, dd: 8 }, { p: [0.8, 3.2, 1.2], c: "#A8BCFF", i: 6, dd: 7 }) };
    case "entree": { const o = s === "la" ? k01(T, e.ouvre, e.ouvre + 0.45) : 0; return { ...HIVER, hemi: ["#FFF2E0", "#C0A080", 0.8], soleil: { dir: [0.3, 0.8, 0.75], c: "#FFEBC8", i: 1.9, ombre: 0.55, zone: 14 }, lampes: G({ p: [0, 3.6, 1.6], c: "#FFD9A0", i: 5, dd: 7 }, { p: [0, 2.6, -1.0], c: "#EAF4FF", i: mel(0.2, 7, o), dd: 7 }, face("bilal", [0.2, 0.4, 2.0], 3), face("papa", [0.6, 0.4, 1.8], 3), face("tonton", [0.2, 0.4, 1.9], 3.2)) }; }
    case "deux": return { ...HIVER, hemi: ["#FFF0E0", "#B8A088", 0.8], soleil: { dir: [0.05, 0.7, 0.95], c: "#FFE9CC", i: 1.55, ombre: 0.45, zone: 10 }, lampes: G({ p: [-1.5, 3.9, 0.9], c: "#FFD9A0", i: 5, dd: 6 }, { p: [1.5, 3.9, 0.9], c: "#FFD9A0", i: 5, dd: 6 }, face("papa", [-0.6, 0.1, 1.7], 3), face("tonton", [0.6, 0.1, 1.7], 3)) };
    case "loin": { const p = s === "coupe" ? "bilal" : "tonton", l = s === "coupe" ? "tonton" : "bilal"; return { ...NUIT, soleil: { ...NUIT.soleil, dir: [-0.3, 0.7, 0.65], i: 1.0, zone: 22 }, lampes: G(face(p, [0.7, 0.4, 1.9], 6), { p: [-2.4, 3.6, 0.2], c: CHAUD, i: 6, dd: 7 }, { p: [LOIN[0], 3.5, LOIN[2] + 0.6], c: "#FFD29A", i: 11, dd: 8 }, face(l, [-0.3, 0.3, 1.9], 8, "#FFE0B8"), { p: [LOIN[0], 1.0, LOIN[2] + 3.4], c: "#FFC98A", i: 5, dd: 6 }) }; }
    case "rue-nuit": return { ...NUIT, lampes: [{ p: [OEIL[0] - 1.6, OEIL[1] + 1.4, OEIL[2] + 3.4], c: "#FFE0B0", i: 26, dd: 9 }, { p: [OEIL[0] + 2.6, OEIL[1] - 1.4, OEIL[2] + 2.0], c: "#6A8CFF", i: 14, dd: 8 }] }; // (le plateau de la miniature 2)
  }
  const b = s === "bon" || s === "ensemble" || s === "trois" || s === "temps" || s === "calin"; return { ...HIVER, soleil: { ...HIVER.soleil, dir: s === "nez" || s === "bonjour" ? [-0.75, 0.72, 0.2] : b ? [-0.15, 0.75, 0.7] : HIVER.soleil.dir } };
}
/** Le combiné et le panneau, héros sans squelette. */
const sujets = (d: Donnees, T: number) => seg(d, T) === "regle" ? [{ id: "panneau", boites: [{ c: [REGLE_P[0], 4.4, REGLE_P[2]] as V3, h: [1.25, 0.5, 0.1] as V3 }, { c: [REGLE_P[0], 3.0, REGLE_P[2]] as V3, h: [1.25, 0.8, 0.1] as V3 }] }] : [];
export const DEF: DefMonde<Donnees> = { sujets, acteurs, lieu: (d, T) => LIEU[seg(d, T)], fixe, mobile, effets, lumiere, accroche: ["AU TÉLÉPHONE", "DEPUIS 11 ANS"], jaune: [1], yAccroche: 0.14 };
export type { M4 };
