/** Humour-avis — ce qui bouge autour : les panneaux (tous), le grille-pain, le chien, la table, le rideau de fer, la bulle tiède, les croquettes, l'éternuement, et LE CIEL. PUR. */
import { sursaut, type M4 } from "../fleurs/poses";
import { bx, chaise, cy, eclats, fenetre, gouttes, liste, poussiere, pq, repere, sp, suspension, table, tasse, tube, vapeur, type Fam, type ListeO } from "./outils";
import { ASSIETTE0, CH9, COQUES, FA, FB, H_CH9, H_REP, MA9, MD, MG, RB, RY9, SF, SM, acteurs, assietteDe, goulot, placeEscargot, telephone, type Ctx } from "./acteurs";
import { EC, boitesChien, boitesGrille, cameraPied, chien, escargot, grillePain, podiumOr, tabouret, type EtatChien } from "./betes";
import { E, EG, H_POD, PI, PLAF, PO, TABS, alea, borne, fen, k01, lieuDe, lisse, mel, noteGrille, noteMaya, planDe, podium, pt, table0, tr, type Donnees, type Lieu, type Plan, type V3 } from "./histoire";
import { FENC, FRIGO, LUSTRE, PAT, VIT, coqueC, descendre } from "./lieux";
import { claque, crane, panneau, vraieEtoile, type Cam, type OP } from "./panneau";
import { CREME, OR } from "./styles";
import { texBulle, texCadran, texHalo, texHaloChaud, texJeu, texPatte, texSigne, texVideo } from "./toile";

const N = false as const;
const h = (T: number, w: number, g = 0) => Math.sin(T * w + g);
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const B0 = (L: ListeO, p: V3, s: V3, c: string, k: Fam, M: M4 | null = null, r?: V3, lum?: number) => bx(L, p, s, c, k, r, M, lum, N);
const ctx = (d: Donnees, T: number): Ctx => ({ d, T, p: planDe(d, T), e: E(d) });

// ------------------------------------------------------------------ Le chien, plan par plan
export const DOG1: V3 = [0.42, 0.95, -0.6], DOG2: V3 = [0.98, 0.52, 0.55], DOG3: V3 = [1.3, 0.85, 0.45], DOG4: V3 = [3.75, 0, -1.55], DOG11: V3 = [-0.32, 0.34, 1.85], GAM: V3 = [0.12, 0, 1.35], BOUTON: V3 = [0.02, 1.36, 0.0];
function chienDe(c: Ctx): { p: V3; ry: number; s: EtatChien } | null {
  const { T, e, p } = c, g = 0.5 + 0.5 * h(T, 2.2);
  if (p === "s5p1") { const so = fen(T, e.soupir, e.soupir + 0.45, e.soupir + 0.5, e.soupir + 0.95), se = fen(T, e.secoue - 0.05, e.secoue + 0.15, e.coupe - 0.35, e.coupe - 0.2), ap = fen(T, e.coupe - 0.28, e.coupe, e.coupe + 0.12, e.coupe + 0.5); return { p: DOG1, ry: 0.05, s: { gonfle: 0.2 * g + so, yeux: so > 0.4 ? "ferme" : "las", tete: [0.42 * se * h(T, 9.5) - 0.5 * ap, 0.16 * so * (T > e.soupir + 0.5 ? 1 : -1) + 0.62 * ap, 0.05 * h(T, 1.6)], queue: 0.3 } }; }
  if (p === "s5p2") { const q = k01(T, e.court + 0.75, e.court + 1.1); return { p: DOG2, ry: mel(-0.2, -0.55, q), s: { yeux: "las", gonfle: 0.3 * g, tete: [mel(0.7, -0.35, q), mel(0.05, -0.12, q), 0.04 * h(T, 2)], patte: 0.32 * Math.max(0, h(T, 13)) * (1 - q), queue: 0.2 } }; }
  if (p === "s5p3") return { p: DOG3, ry: -0.3, s: { yeux: "las", feutre: true, gonfle: 0.3 * g, tete: [-0.15 + 0.35 * k01(T, e.c("s5p3") + 1.2, e.c("s5p3") + 1.6), -0.08 + 0.05 * h(T, 2.4), 0.05 * h(T, 1.7)], queue: 0.5 * h(T, 1.2) } };
  if (p === "s5p4") return { p: DOG4, ry: -0.35, s: { yeux: "las", gonfle: 0.3 * g, tete: [0.1, -0.1 - 0.1 * k01(T, e.video + 0.5, e.video + 1), 0.06 * h(T, 1.7)], queue: h(T, 1.4) } };
  if (p === "s11p1" || p === "s11p2" || p === "s11p3") { const ap = p === "s11p3" ? fen(T, e.chien - 0.3, e.chien, e.chien + 0.1, e.chien + 0.4) : p === "s11p1" ? 0.25 + 0.25 * h(T, 2.4) : 0.4; return { p: DOG11, ry: 0, s: { yeux: "las", gonfle: 0.25 * g, tete: [0.03 * h(T, 1.5), 0.28 + 0.42 * ap - 0.3 * (p === "s11p3" ? k01(T, e.chien + 0.35, e.chien + 0.65) : 0), 0.03 * h(T, 2)], queue: 0.4 * h(T, 1.4) } }; }
  return null;
}
export function sujets(d: Donnees, T: number): Array<{ id: string; parle?: boolean; boites: Array<{ c: V3; h: V3 }> }> {
  const c = ctx(d, T), R: Array<{ id: string; parle?: boolean; boites: Array<{ c: V3; h: V3 }> }> = [], k = chienDe(c); if (k && c.p !== "s11p2") R.push({ id: "chien", boites: boitesChien(k.p) });
  if (c.p === "s9p3" || c.p === "s13p1" || c.p === "s9p2") { const q = podium(c.p); R.push({ id: "grille-pain", boites: boitesGrille([q[0], H_POD, q[2]]) }); } return R;
}

// ------------------------------------------------------------------ Meubles et objets SOLIDES qui dépendent du plan
const soirK = (p: Plan): boolean => /^s1[0-3]/.test(p);
/** Fenêtre de la cuisine et lampes : elles vivent avec l'heure. */
function murale(p: Plan, on: number): { mur: ListeO; haut: ListeO } { const a = liste(), b = liste(); fenetre(a, FENC, 0, 2.1, 2.2, { dehors: p === "s10p1" ? "#1C2A6A" : soirK(p) ? "#F2905A" : "#A8DCF8", lum: p === "s10p1" ? 0.6 : 1.05, rideau: "#FF7F1E" }); for (const [x, y, z, c] of [[-2.6, 5.5, -0.9, "#FF7F1E"], [2.6, 5.7, -0.4, "#E8508E"], [0.1, 6.6, 2.4, "#FFC23A"]] as const) { suspension(b, [x, y, z], PLAF, c, on); cy(b, [x, PLAF - 0.04, z], [0.34, 0.08, 0.34], CREME, "metal", undefined, null, undefined, N); } return { mur: a, haut: b }; }
/** Le grille-pain : hauteur des tartines, colère, chauffe. */
function etatGrille(c: Ctx): { k: number; f: number; r: number; dy: number } {
  const { T, e, p } = c, saut = (t0: number, H: number): number => { const u = T - t0, D = 2 * Math.sqrt((2 * H) / 9); return u < 0 ? 0 : u < D ? Math.max(u > D * 0.55 ? 0.42 : 0, (4 * H * (u / D) * (1 - u / D))) : 0.42; };
  if (p === "s9p3") return { k: T < e.ejecte ? 0 : saut(e.ejecte, 1.15), f: 0, r: 1 - k01(T, e.ejecte, e.ejecte + 0.2), dy: 0.05 * Math.max(0, sursaut(T, e.ejecte, 22, 0.1)) }; if (p === "s13p1") { const f = k01(T, e.colere - 0.15, e.colere + 0.2); return { k: T < e.colere + 0.35 ? 0 : saut(e.colere + 0.35, 1.5), f, r: f * (1 - k01(T, e.colere + 0.4, e.colere + 0.8)), dy: 0.03 * f * Math.abs(h(T, 31)) + 0.07 * Math.max(0, sursaut(T, e.colere + 0.35, 22, 0.1)) }; }
  if (p === "m2") return { k: 0.42, f: 0, r: 0, dy: 0 }; return { k: 0.2, f: 0, r: 0, dy: 0 };
}
export function mobile(d: Donnees, T: number, ou: Lieu): ListeO {
  const L = liste(), c = ctx(d, T), { p, e } = c;
  if (ou === "cuisine" || ou === "ciel") {
    if (ou === "cuisine") { const m = murale(p, p === "s10p1" ? 1 - k01(T, e.noir, e.noir + 0.28) : 1); descendre(m.mur, 0, L); descendre(m.haut, 0, L); }
    const q = podium(p), g = etatGrille(c); podiumOr(L, q, H_POD); grillePain(L, repere([q[0], H_POD + g.dy, q[2]], 0, 1), g.k, g.f, g.r); const t = table0(p); if (t) { const Q = repere(t.p, t.ry); table(L, Q, TABS, "#C8643A", "bois"); if (!/^s1[1-3]/.test(p)) { tasse(L, pt(Q, [0.4, TABS[1], 0.1]), "#E8508E"); B0(L, [-0.3, TABS[1] + 0.03, 0.1], [0.6, 0.05, 0.42], "#FFF4DE", "lisse", Q); } }
    const ch = (M: M4, H: number, k = "#2E8A8E", co = "#FFD23E") => chaise(L, M, H, k, "bois", co);
    if (p.startsWith("s11")) { ch(repere(MD, -RB), H_REP.pere); ch(repere(FB, -0.05), H_REP.maya); if (p !== "s11p3") { ch(repere(MG, RB), H_REP.mere); ch(repere(FA, 0.15), H_REP.mamie); } } if (p.startsWith("s12") || p === "s13p1") { const r = p === "s13p1" ? 0.42 : RB; ch(repere(MG, r), H_REP.maya); ch(repere(MD, -r), H_REP.frere, "#C8242E", "#FFD23E"); }
    if (soirK(p) && p !== "s10p1") { // par terre, ce que la soirée a laissé : la gamelle, des frites perdues, une balle
      cy(L, [-1.35, 0.1, 2.75], [0.66, 0.2, 0.66], "#2C6FCE", "lisse", undefined, null, undefined, "gamelle"); cy(L, [-1.35, 0.205, 2.75], [0.52, 0.02, 0.52], "#1C4A8E", "lisse", undefined, null, undefined, N); for (let i = 0; i < 6; i++) sp(L, [-1.35 + 0.15 * Math.sin(i * 1.2), 0.24, 2.75 + 0.15 * Math.cos(i * 1.2)], [0.12, 0.09, 0.12], "#C8844A", "mat");
      for (const [x, z, a] of [[0.55, 2.2, 0.4], [0.85, 2.7, 1.5], [0.15, 3.1, 2.3], [1.15, 3.3, 0.9]] as const) B0(L, [x, 0.045, z], [0.09, 0.075, 0.46], "#FFC93E", "mat", null, [0, a, 0]); sp(L, [1.72, 0.2, 2.9], [0.4, 0.4, 0.4], "#E5302E", "lisse", undefined, null); sp(L, [1.72, 0.2, 2.9], [0.41, 0.13, 0.41], "#FFF4DE", "lisse", [0.4, 0, 0.3]);
    }
    if (p === "s9p1") ch(repere([CH9[0], 0, CH9[2]], 0.05), H_CH9); if (p === "s9p2" || p === "s9p3") ch(repere(MA9, RY9), 0.42, "#8E4E2C", "#E8508E");
    if (p === "s5p4") { const F = repere(FRIGO); B0(L, [-0.02, 2.2, 0.72], [1.42, 1.1, 0.1], "#1E1428", "lisse", F); pq(L, [-0.02, 2.2, 0.775], [1.3, 0.98], texVideo(Math.floor((T - e.video) * 6 + 40) % 4), { M: F, brut: 0.96 }); }
  }
  if (ou === "salon") {
    if (p === "s5p1") { // le studio : fond tendu, tabouret, caméra, bouton rouge
      for (const x of [-0.6, 1.75]) cy(L, [x, 1.75, -1.6], [0.1, 3.5, 0.1], "#D8DEE8", "metal", undefined, null, undefined, "pied"); tube(L, [-0.7, 3.45, -1.6], [1.85, 3.45, -1.6], 0.09, "#D8DEE8", "metal"); for (let i = 0; i < 8; i++) B0(L, [-0.52 + i * 0.31, 1.78, -1.58 + 0.03 * (i % 2)], [0.33, 3.3, 0.06], i % 2 ? "#2F78B8" : "#3A8AD0", "tissu"); B0(L, [0.66, 2.95, -1.5], [2.1, 0.58, 0.06], "#FFF4DE", "papier"); pq(L, [0.66, 2.95, -1.465], [2.04, 0.51], texSigne(["LE CHIEN DIT TOUT"], "#FFF4DE", "#C8242E", 0.25), { brut: 0.85 });
      tabouret(L, [DOG1[0], 0, DOG1[2]], DOG1[1]); cameraPied(L, [1.2, 0, 0.95], PI + 0.45, 1.2, T < e.coupe); cy(L, [BOUTON[0], (BOUTON[1] - 0.1) / 2, BOUTON[2]], [0.12, BOUTON[1] - 0.1, 0.12], "#3A3450", "metal", undefined, null, undefined, "bouton"); cy(L, [BOUTON[0], 0.04, BOUTON[2]], [0.6, 0.08, 0.6], "#3A3450", "metal", undefined, null, undefined, "bouton"); cy(L, [BOUTON[0], BOUTON[1] - 0.09, BOUTON[2]], [0.4, 0.12, 0.4], "#F2F0EA", "lisse", undefined, null, undefined, N); cy(L, [BOUTON[0], BOUTON[1] - 0.02 - 0.05 * fen(T, e.coupe - 0.03, e.coupe + 0.02, e.coupe + 0.15, e.coupe + 0.25), BOUTON[2]], [0.3, 0.12, 0.3], "#E5302E", "lisse", undefined, null, undefined, N);
    }
    if (p === "s5p2") { const r = 0.05 * h(T, 47) * (1 - k01(T, e.court + 0.6, e.court + 0.7)), M = tr(null, [2.02, 0.62, -0.3], [0, -0.45, r]); cy(L, [0, 0, 0], [1.05, 0.34, 1.05], "#E5302E", "lisse", [PI / 2, 0, 0], M, undefined, N); pq(L, [0, 0, 0.176], [0.9, 0.9], texCadran(), { M, alpha: true, rug: 0.6 }); for (const [a, l, w] of [[0.55, 0.36, 0.05], [2.2 + (T - e.court) * 0.6, 0.24, 0.07]] as const) B0(L, [Math.sin(a) * l * 0.5, Math.cos(a) * l * 0.5, 0.2], [w, l, 0.025], "#3A2A3E", "mat", M, [0, 0, -a]); for (const s of [-1, 1]) { sp(L, [s * 0.32, 0.58, 0], [0.42, 0.34, 0.36], OR, "metal", [0, 0, -s * 0.5], M); tube(L, pt(M, [s * 0.3, -0.42, 0]), pt(M, [s * 0.4, -0.62, 0.05]), 0.09, OR, "metal"); } B0(L, [0.12 * h(T, 47), 0.66, 0], [0.09, 0.24, 0.09], "#8E6A2A", "metal", M); }
    if (p === "s5p2") { bx(L, [DOG2[0], 0.26, DOG2[2] - 0.02], [1.3, 0.48, 1.25], "#7A4AB8", "tissu", undefined, null, undefined, "coussin"); sp(L, [DOG2[0], 0.44, DOG2[2] - 0.02], [1.34, 0.18, 1.28], "#8E5ECC", "tissu"); for (const x of [-1, 1]) sp(L, [DOG2[0] + x * 0.66, 0.44, DOG2[2] + 0.6], [0.18, 0.26, 0.18], OR, "tissu"); cy(L, [GAM[0], 0.11, GAM[2]], [0.84, 0.22, 0.84], "#2C6FCE", "lisse", undefined, null, undefined, "gamelle"); cy(L, [GAM[0], 0.225, GAM[2]], [0.68, 0.02, 0.68], "#1C4A8E", "lisse", undefined, null, undefined, N); const g = goulot(c), k = k01(T, g.t + 0.15, g.t + 1.0); if (k > 0.02) for (let i = 0; i < 16; i++) sp(L, [GAM[0] + 0.24 * Math.sin(i * 2.4) * (0.4 + 0.6 * alea(i)), 0.2 + 0.1 * k + 0.05 * (i % 3), GAM[2] + 0.24 * Math.cos(i * 2.4) * (0.4 + 0.6 * alea(i))], [0.13 * k, 0.09 * k, 0.13 * k], "#C8844A", "mat"); }
    if (p === "s5p3") { const M = tr(null, [0.16, 0, 0.15], [0, 0.0, 0]); for (const s of [-1, 1]) tube(L, pt(M, [s * 0.5, 0, 0.16]), pt(M, [s * 0.36, 2.75, -0.2]), 0.075, "#8E4E2C", "bois"); tube(L, pt(M, [0, 0, -0.5]), pt(M, [0, 2.6, -0.22]), 0.075, "#8E4E2C", "bois"); tabouret(L, [DOG3[0], 0, DOG3[2]], DOG3[1]); bx(L, [0, 2.05, 0.06], [1.36, 1.16, 0.07], "#8E4E2C", "bois", [-0.13, 0, 0], M, undefined, N); pq(L, [0, 2.055, 0.107], [1.24, 1.026], texPatte(), { M, r: [-0.13, 0, 0], brut: 0.85 }); B0(L, [0, 1.44, 0.2], [1.4, 0.07, 0.16], "#8E4E2C", "bois", M); }
    if (p === "s10p2" || p === "s10p3") { const M = tr(null, [1.95, 0, 0.35], [0, -0.82, 0]); for (const [q, c1, c2] of [[SM, "#7A4AB8", "#8E5ECC"], [SF, "#FFC23A", "#FFD36A"]] as const) { cy(L, [q[0], 0.2, q[2]], [1.5, 0.4, 1.4], c1, "tissu", undefined, null, undefined, "coussin"); sp(L, [q[0], 0.34, q[2]], [1.52, 0.14, 1.42], c2, "tissu"); } cy(L, [-0.42, 0.17, 1.95], [0.66, 0.34, 0.66], "#E5302E", "lisse", undefined, null, undefined, "bol"); for (let i = 0; i < 15; i++) sp(L, [-0.42 + 0.24 * Math.sin(i * 2.4) * Math.sqrt(alea(i)), 0.36 + 0.08 * alea(i * 3), 1.95 + 0.24 * Math.cos(i * 2.4) * Math.sqrt(alea(i))], [0.15, 0.13, 0.15], i % 3 ? "#FFF6DC" : "#FFE08A", "mat"); bx(L, [0, 0.45, 0], [1.9, 0.9, 0.6], "#8E4E2C", "bois", undefined, M, undefined, "meuble"); bx(L, [0, 1.62, 0], [1.86, 1.28, 0.16], "#1E1428", "lisse", undefined, M, undefined, "télé"); B0(L, [0, 0.95, 0], [0.5, 0.1, 0.4], "#1E1428", "lisse", M); pq(L, [0, 1.63, 0.092], [1.72, 1.13], texJeu(Math.floor(T * 7) % 4), { M, brut: 1.0 }); }
  }
  if (ou === "porche" || ou === "porcheNuit") { const x = PO.x1 + 0.09, z = PO.z + 0.98; bx(L, [x, PO.h / 2, z], [0.12, PO.h - 0.06, 1.9], "#2E8A8E", "bois", undefined, null, undefined, "porte"); for (const y of [1.0, 2.6]) for (const s of [-1, 1]) B0(L, [x + s * 0.065, y, z], [0.04, y > 2 ? 1.5 : 1.3, 1.4], y > 2 ? "#BFE6FA" : "#3FA6AA", y > 2 ? "lisse" : "bois"); const on = ou === "porche" ? 1 : 0; tube(L, [0.9, 4.5, PO.z - 1.9], [0.9, 3.8, PO.z - 1.9], 0.04, "#3A3450", "metal"); sp(L, [0.9, 3.65, PO.z - 1.9], [0.46, 0.46, 0.46], on ? "#FFF0B8" : "#6A6478", on ? "lum" : "lisse", undefined, null, on ? 1.5 : undefined); }
  if (ou === "rue") { const k = p === "s3p2" ? chute(T, E(d).rideau) : 0; rideauFer(L, k); }
  return L;
}
/** Un rideau de fer qui tombe, tape, rebondit un peu. */
const chute = (T: number, t0: number): number => { const u = (T - t0) / 0.3; return u < 0 ? 0 : u < 1 ? u * u : 1 - 0.07 * Math.abs(Math.sin((u - 1) * 7)) * Math.exp(-(u - 1) * 2.6); };
function rideauFer(L: ListeO, k: number): void {
  const M = repere(PAT), H = VIT.y1 - VIT.y0, l = VIT.x1 - VIT.x0, cx = (VIT.x0 + VIT.x1) / 2, bas = VIT.y1 - k * H; cy(L, [cx, VIT.y1 + 0.13, 0.06], [0.24, l + 0.1, 0.24], "#8E98A8", "tole", [0, 0, PI / 2], M, undefined, N); const n = 15, e = H / n;
  for (let i = 0; i < n; i++) { const y = bas + (i + 0.5) * e; if (y > VIT.y1) break; B0(L, [cx, y, 0.1 + 0.014 * (i % 2)], [l - 0.04, e - 0.012, 0.05], i % 2 ? "#C2CAD6" : "#AEB8C6", "tole", M); } if (k > 0.02) B0(L, [cx, bas + 0.03, 0.13], [l - 0.02, 0.1, 0.1], "#5A6474", "metal", M);
  if (bas + 1.72 < VIT.y1) pq(L, [cx + 0.68, bas + 1.22, 0.15], [1.36, 0.95], texSigne(["PAS DE", "DESSERT"], "#E5302E", "#FFFFFF", 0.7, "#FFFFFF"), { M, brut: 0.85 });
}

// ------------------------------------------------------------------ Les panneaux
const FIXES: Record<string, number> = { mere: 4.6, pere: 4.4, mamie: 5.0, frere: 4.9, g0: 4.6, g1: 4.2, g2: 4.2, g3: 4.9, gourmand: 2.9 };
type Reg = { cache?: string[]; k?: number; kAutres?: number; av?: Record<string, { l: string[]; t: number; c?: [string, string] }>; dy?: Record<string, number>; dx?: Record<string, number> };
const VERT: [string, string] = ["#F2FFE8", "#1E8A46"], BLEU: [string, string] = ["#EAF6FF", "#1F6AA8"];
const reglage = (c: Ctx): Reg => { const { p, e } = c, a = p.startsWith("m") ? 0 : e.c(p as Exclude<Plan, "m1" | "m2">); switch (p) {
  case "s1p1": case "s1p2": return { cache: ["mere"] }; case "s1p3": return { av: { maya: { l: ["PEUT MIEUX", "FAIRE"], t: e.publie } }, kAutres: 0.8 };
  case "s2p1": return { kAutres: 0.8 }; case "s2p2": return { av: { maya: { l: ["CHAMBRE", "NON CONFORME"], t: a - 1 } }, kAutres: 0.8 };
  case "s3p1": return { kAutres: 0.95 }; case "s3p2": return { kAutres: 1 };
  case "s4p1": return { kAutres: 0.8, cache: ["pere"] }; case "s4p2": return { av: { maya: { l: ["BONJOUR", "TIÈDE"], t: a - 1, c: BLEU } }, kAutres: 0.8 };
  case "s5p2": return {}; case "s5p3": return { av: { maya: { l: ["CROQUETTES", "EN RETARD"], t: a - 1 } } }; case "s5p4": return { cache: ["mere"] };
  case "s6p1": return { kAutres: 0.85 }; case "s6p2": return { av: { maya: { l: ["VAISSELLE", "+ 0,3"], t: e.c("s6p2") + 0.3, c: VERT } } }; case "s6p3": return { av: { maya: { l: ["SOURIRE", "+ 0,2"], t: a + 0.3, c: VERT } }, cache: ["mere"] }; case "s6p4": return { av: { maya: { l: ["PORTE", "+ 0,2"], t: e.porte, c: VERT } } };
  case "s8p1": case "s8p2": return { k: 1.12, cache: ["frere", "pere"] }; case "s8p3": return { k: 1.12, cache: ["frere", "pere"], av: { maya: { l: ["A ÉTERNUÉ"], t: e.atchoum + 0.6 } } }; case "s8p4": return { av: { maya: { l: ["A ÉTERNUÉ"], t: a - 1 } }, kAutres: 0.85 };
  case "s9p1": return { cache: ["mere", "pere"] }; case "s9p2": case "s9p3": return { kAutres: 0.95 };
  case "s10p1": return { cache: ["frere"] }; case "s10p2": case "s10p3": return { cache: ["frere"] };
  case "s11p1": return { cache: ["mere", "pere", "mamie"], k: 1.1 }; case "s11p2": return { cache: ["mere", "pere", "mamie"], av: { maya: { l: ["AVIS MODIFIÉ"], t: e.mere + 0.1, c: VERT } } }; case "s11p3": return { cache: ["pere"], dy: { maya: 0.42 } };
  case "s12p1": return { cache: ["frere"] }; case "s12p2": return { cache: ["frere"], av: { maya: { l: ["SPONSORISÉ"], t: e.sponso + 0.15, c: ["#FFE24A", "#3B1D52"] } } }; case "s12p3": return { cache: ["frere"], av: { maya: { l: ["SPONSORISÉ"], t: 0, c: ["#FFE24A", "#3B1D52"] } } }; case "s12p4": return { cache: ["frere"], av: { maya: { l: ["SPONSORISÉ", "PAR SES FRITES"], t: e.frites + 0.4, c: ["#FFE24A", "#3B1D52"] } } };
  case "s13p1": return { kAutres: 0.75, k: 0.9 }; case "m1": return { cache: ["mere"], k: 1.1 }; default: return {}; } };
function panneaux(L: ListeO, c: Ctx, cam: Cam): void {
  const { d, T, p, e } = c, R = reglage(c);
  acteurs(d, T).forEach((a, i) => {
    const moi = a.id === "maya"; if (R.cache?.includes(a.id) || (!moi && !(a.id in FIXES))) return; const v = R.av?.[a.id], tete = crane(a.sq.tete as M4), n = moi ? noteMaya(d, T) : FIXES[a.id], o: OP = { k: (moi ? R.k ?? 1 : R.kAutres ?? 0.85) * 0.92, avis: v?.l, ca: v?.c, ouv: v ? k01(T, v.t, v.t + 0.26) : 0, dx: R.dx?.[a.id], dy: R.dy?.[a.id] };
    if (moi) {
      if (p === "s1p1") { const u = T / e.accroche; if (u < 1) { o.dy = 3.3 * (1 - u * u); o.pen = 0.16 * (1 - u) * h(T, 20); } else { o.ressort = -0.17 * sursaut(T, e.accroche, 19, 0.16); o.pen = 0.1 * sursaut(T, e.accroche + 0.03, 15, 0.22); } for (const q of e.clacs) o.pen = (o.pen ?? 0) + 0.06 * sursaut(T, q, 24, 0.09); }
      if (p === "s1p3") o.pen = 0.05 * sursaut(T, e.publie + 0.2, 17, 0.2); if (p === "s8p2") { o.pen = 0.035 * h(T, 23); o.ressort = 0.03 * h(T, 31); } if (p === "s8p3") { const x = T - e.atchoum; o.pen = x > 0 ? 0.5 * Math.exp(-x * 2.4) * h(x, 15) : 0.03 * h(T, 25); o.ressort = x > 0 ? 0.2 * Math.exp(-x * 3) * h(x, 19) : 0; } if (p === "s9p1") { o.pen = 0.09 * h(T, 17); o.ressort = 0.07 * h(T, 23); }
      if (p === "s10p1") { o.vide = T >= e.murs - 0.12 ? 1 : 0; o.halo = 0.35 * k01(T, e.allume, e.murs) * (1 - k01(T, e.murs, e.murs + 0.3)); } if (p === "s10p2" || p === "s10p3") o.halo = 0.2; if (p === "s11p2" || p === "s11p3") o.ressort = 0.08 * sursaut(T, p === "s11p2" ? e.mere : e.pere, 17, 0.18);
    }
    const M = panneau(L, tete, cam, n, T, i * 1.7, o); if (moi && p === "s1p1") e.clacs.forEach((q, j) => claque(L, M, 4 - j, T - q)); if (moi && p === "s8p3") for (let j = 0; j < 2; j++) claque(L, M, 2 + j, T - e.atchoum - 0.12 - 0.12 * j);
  });
  // les autres héros
  if (p === "s6p4" || p === "s7p1") { const q = placeEscargot(c); const top = escargot(L, q.p, q.ry, T, 1.15, q.v); cy(L, [top[0], top[1] + 0.36, top[2]], [0.05, 0.72, 0.05], OR, "metal", undefined, null, undefined, N); panneau(L, [top[0], top[1] + 0.68, top[2]], cam, 4.9, T, 3, { k: 0.58 }); }
  if (["s9p2", "s9p3", "s13p1", "m2", "s9p1"].includes(p)) { const q = podium(p), n = noteGrille(d, T), g = etatGrille(c), tk = p === "s9p3" ? k01(T, e.ejecte + 0.1, e.ejecte + 0.5) : 0; panneau(L, [q[0], H_POD + 0.62 + g.dy + (g.k > 0.25 && p !== "m2" ? 0 : 0), q[2] - 0.35], cam, n, T, 5, { k: p === "s13p1" ? 0.85 : p === "s9p1" ? 0.8 : 1, dy: p === "s9p1" ? 0.1 : 0.78, pen: p === "s13p1" ? 0.05 * h(T, 29) * g.f : 0, halo: 0.45 * tk, avis: p === "s13p1" && T > e.colere + 0.4 ? ["VEXÉ"] : undefined, ouv: p === "s13p1" ? k01(T, e.colere + 0.4, e.colere + 0.65) : 0 }); tige(L, [q[0], H_POD + 0.02, q[2] - 0.35], p === "s9p1" ? 0.98 : 1.66); }
  if (p === "s11p3") { const k = k01(T, e.chien + 0.06, e.chien + 0.36); if (k > 0.03) panneau(L, [DOG11[0], DOG11[1] + 1.48 * EC + 0.05, DOG11[2]], cam, 1.5, T, 7, { k: 0.66 * k }); }
}
const tige = (L: ListeO, p: V3, l: number): void => { cy(L, [p[0], p[1] + l / 2, p[2]], [0.08, l, 0.08], OR, "metal", undefined, null, undefined, N); };

// ------------------------------------------------------------------ LE CIEL
/** Où vont les cinq étoiles. */
export const ARC = (i: number): V3 => { const x = i - 2; return [x * 1.34, 6.3 - 0.31 * x * x, -0.6]; };
function leCiel(L: ListeO, c: Ctx, cam: Cam): void {
  const { d, T, e } = c, m = acteurs(d, T).find((a) => a.id === "maya"); if (!m) return; const u0 = e.murs - 0.12, u = T - u0, s = k01(T, e.murs + 0.1, e.murs + 1.1);
  if (T >= e.murs) { const x = borne((T - e.murs) / 0.95), dy = -21 * x * x * (1.5 - 0.5 * x); if (x < 1) { descendre(coqueC(), dy, L); const w = murale("s10p1", 0); descendre(w.mur, dy, L); } const w = murale("s10p1", 0); if (x < 1) descendre(w.haut, 9 * x * x, L); }
  // les cinq, l'une après l'autre
  if (u >= 0) { const P = crane(m.sq.tete as M4), M = tr(null, P); for (let i = 0; i < 5; i++) { const k = borne((u - i * 0.07) / 1.15), q = 1 - (1 - k) ** 2.6, A: V3 = [P[0] + (-0.54 + i * 0.27) * 0.92, P[1] + 0.86, P[2] + 0.12], Z = ARC(i), f = 0.09 * h(T, 1.4 + 0.1 * i, i); void M; const p: V3 = [mel(A[0], Z[0], q) + 0.12 * Math.sin(q * PI) * (i - 2), mel(A[1], Z[1], lisse(q) * 0.4 + q * 0.6) + f * q, mel(A[2], Z[2], q)]; vraieEtoile(L, p, cam, mel(0.27, i === 2 ? 1.62 : 1.3, q), [0.12 * h(T, 1.1, i), (1 - q) * 5 + 0.28 * h(T, 0.9, i * 1.3), 0.1 * h(T, 1.2, i * 2)], { halo: 0.35 * q, lum: 1.05 }); if (q > 0.04 && q < 0.96) for (let j = 1; j < 9; j++) { const v = 0.07 * (0.4 + q); sp(L, [p[0] + 0.16 * (alea(i * 11 + j) - 0.5) - 0.1 * j * (i - 2) * 0.12, p[1] - 0.13 * j - 0.1, p[2]], [v, v, v], j % 2 ? "#FFE27A" : "#FFFFFF", "lum", undefined, null, 1.4 * (1 - j / 10)); } } }
  if (s > 0.01) { // les petites étoiles, une voie de lumière, les nuages sous l'île, une étoile filante
    for (let i = 0; i < 150; i++) { const a = -1.15 + 2.3 * alea(i * 3), r = 11 + 13 * alea(i * 5), y = -4 + 22 * alea(i * 7), v = (0.05 + 0.13 * alea(i * 11) ** 3) * k01(T, e.murs + 0.1 + 0.7 * alea(i * 13), e.murs + 0.5 + 0.8 * alea(i * 13)) * (0.86 + 0.14 * h(T, 1.8 + 1.4 * alea(i), i)); if (v > 0.01) sp(L, [Math.sin(a) * r, y, -Math.cos(a) * r + 2], [v, v, v], i % 5 === 0 ? "#FFE9A8" : i % 7 === 0 ? "#FFB8D8" : "#EAF2FF", "lum", undefined, null, 1.5); }
    for (let i = 0; i < 9; i++) { const x = -8 + i * 2, y = 2.2 + i * 1.15; pq(L, [x, y, -13.5 - 0.05 * i], [8.5, 6.5], texHalo(), { alpha: true, additif: true, opac: Math.round(20 * 0.17 * s) / 20, brut: 0.55, r: [0, 0, 0.5] }); }
    for (let i = 0; i < 96; i++) { const a = (i / 96) * 2 * PI * 3 + 0.03 * h(T, 0.5, i), r = 5.6 + 1.5 * Math.floor(i / 32) + 1.3 * alea(i * 3), k = 0.75 + 1.15 * alea(i * 5); sp(L, [Math.sin(a) * r, -1.15 - 0.55 * Math.floor(i / 32) - 0.5 * alea(i * 7) - 3.5 * (1 - s) + 0.07 * h(T, 0.9, i), Math.cos(a) * r * 0.92 - 0.3], [k * 1.35, k * 0.95, k * 1.1], ["#E9D4FF", "#C9BEFF", "#FFD6F0", "#A9B2FF"][i % 4], "sans"); }
    const fu = (T - e.spectacle) / 0.75; if (fu > 0 && fu < 1) for (let j = 0; j < 14; j++) { const v = 0.13 * (1 - j / 14) * Math.sin(PI * borne(fu * 1.2)); if (v > 0.01) sp(L, [4.6 - 7.2 * (fu - j * 0.022), 11.2 - 3.0 * (fu - j * 0.022), -8], [v, v, v], "#FFFFFF", "lum", undefined, null, 1.7); }
  }
}

// ------------------------------------------------------------------ Le reste
export function effets(d: Donnees, T: number, cam: Cam, ou: Lieu): ListeO {
  const L = liste(), c = ctx(d, T), { p, e } = c; panneaux(L, c, cam);
  const k = chienDe(c); if (k) { if (p.startsWith("s11")) { tabouret(L, [DOG11[0], 0, DOG11[2]], DOG11[1], "#7A4AB8"); for (const b of L.c) if (b.nom === "tabouret") b.nom = false; const M = tr(null, [0, 0.62, DOG11[2] + 0.72], [-0.95, 0, 0]); telephone(L, tr(M, [0, 0.05, 0.03]), COQUES.frere, null, 0.95); cy(L, [0, 0.27, DOG11[2] + 0.72], [0.1, 0.55, 0.1], "#3A3450", "metal", undefined, null, undefined, N); cy(L, [0, 0.03, DOG11[2] + 0.72], [0.5, 0.06, 0.5], "#3A3450", "metal", undefined, null, undefined, N); } chien(L, repere(k.p, k.ry, EC), k.s); }
  if (ou === "ciel" || p === "s10p1") leCiel(L, c, cam);
  if (p === "s1p1" || p === "s1p3") poussiere(L, T, { c: [0, 2.6, 0], s: [6, 4, 4] }, 24);
  if (p === "s2p2") { // le pull qui tombe du lustre
    const u = T - e.pull, y0 = LUSTRE[1] + 0.05, y = Math.max(0.14, y0 - 6.2 * Math.max(0, u) ** 2), pose = y <= 0.15, q: V3 = [0.14 + 0.05 * h(T, 6) * (pose ? 0 : 1), y, 0.95], a = pose ? 0 : 0.25 * h(T, 9), M = tr(null, m3([LUSTRE[0] - 0.55, y, LUSTRE[2] + 0.5], [0.14, y, 1.0], borne((y0 - y) / 4.6)), pose ? [-PI / 2 + 0.12, 0, 0.35] : [0.15 + a, 0.2, 0.3 * h(T, 7)]); void q; const s = pose ? 1 - 0.0 : 1; B0(L, [0, 0, 0], [0.86 * s, 0.84, 0.2], "#E5302E", "laine", M); B0(L, [0, 0.0, 0.0], [0.87, 0.13, 0.21], "#FFF4DE", "laine", M); for (const w of [-1, 1]) B0(L, [w * 0.56, 0.12, 0], [0.3, 0.72, 0.19], "#E5302E", "laine", M, [0, 0, w * (0.5 + (pose ? 0.3 : 0.5 * Math.abs(h(T, 8))))]); B0(L, [0, 0.42, 0], [0.4, 0.12, 0.22], "#C81E2A", "laine", M); }
  if (p === "s4p1" || p === "s4p2") bulle(L, c, cam);
  if (p === "s5p2") { const g = goulot(c); for (let i = 0; i < 34; i++) { const t0 = g.t + i * 0.024, u = (T - t0) / 0.34; if (u < 0 || u > 1) continue; const q: V3 = [mel(g.p[0], GAM[0] + 0.4 * (alea(i) - 0.5), u), mel(g.p[1], 0.24, u * u) + 0.12 * Math.sin(PI * u), mel(g.p[2], GAM[2] + 0.4 * (alea(i * 3) - 0.5), u)]; sp(L, q, [0.13, 0.1, 0.13], i % 2 ? "#C8844A" : "#A8602E", "mat"); } }
  if (p === "s5p4") { const F = repere(FRIGO); pq(L, [-0.02, 2.2, 0.9], [2.6, 2.1], texHalo(), { M: F, alpha: true, additif: true, opac: 0.15, brut: 0.5 }); }
  if (p === "s6p2") for (let i = 0; i < 5; i++) { const u = ((T - e.c("s6p2")) * 1.7 + i * 0.37) % 1, s = i % 2 ? 1 : -1, v = 0.42 * Math.sin(PI * u); if (T > e.c("s6p2") + 0.1) eclat(L, [s * (1.12 + 0.1 * (i % 3)), 1.62 + 0.22 * i * 0.8, 1.15], cam, v); }
  if (p === "s9p3") { const u = T - e.ejecte; for (let i = 0; i < 6; i++) { const v = 0.5 * Math.max(0, Math.sin(PI * borne((u - 0.12 * i) / 0.55))), q = podium(p); eclat(L, [q[0] + [-0.75, 0.8, -0.5, 0.62, 0.1, -0.85][i], H_POD + [0.5, 1.1, 1.75, 1.85, 2.5, 1.2][i], q[2] + 0.35], cam, v); } if (u > 0) { const q = podium(p); vapeur(L, [q[0], H_POD + 0.8, q[2]], T, cam.pos, { n: 4, h: 0.8, r: 0.35, force: 0.25 }); eclats(L, T, e.ejecte, [q[0], H_POD + 0.7, q[2]], { n: 16, v: 2.0, dir: [0, 1.1, 0.2], c: ["#C47E3A", "#F2C47A"], e: 0.07, k: "mat", sol: 0 }); } }
  if (p === "s13p1") { const u = T - e.colere - 0.35, q = podium(p); if (u > 0) eclats(L, T, e.colere + 0.35, [q[0], H_POD + 0.7, q[2]], { n: 24, v: 2.4, dir: [0, 1.2, 0.2], c: ["#C47E3A", "#F2C47A", "#6A3A1E"], e: 0.08, k: "mat", sol: 0 }); if (T > e.colere) vapeur(L, [q[0], H_POD + 0.8, q[2]], T, cam.pos, { n: 5, h: 1.1, r: 0.45, force: 0.4, vite: 0.8 }); }
  if (p === "s8p2" || (p === "s8p3" && T < e.atchoum + 0.2)) pluche(L, c);
  if (p === "s8p3") { const m = acteurs(d, T).find((a) => a.id === "maya"); if (m && T > e.atchoum) { const q = pt(m.sq.tete as M4, [0, 0.2, 0.5]); gouttes(L, T, e.atchoum, q, { n: 34, v: 4.6, dir: [0, 0.25, 0.9], c: "#CFEFFF", e: 0.1, sol: 0, g: 9, duree: 0.9 }); const u = T - e.atchoum; if (u < 0.55) for (let i = 0; i < 5; i++) { const r = 0.5 + 4.2 * u + 0.25 * i; pq(L, [q[0], q[1] - 0.1, q[2] + 0.3 + 2.2 * u - 0.05 * i], [r, r * 0.8], texHalo(), { alpha: true, additif: true, opac: Math.round(10 * 0.3 * (1 - u / 0.55)) / 10, brut: 0.7 }); } } }
  if (p === "s9p1") for (let i = 0; i < 3; i++) { const u = ((T - e.crie) * 1.9 + i / 3) % 1; if (T < e.crie || T > e.crie + 2.1) continue; const m = acteurs(d, T)[0], q = pt(m.sq.tete as M4, [0, 0.2, 0.45]); for (let j = 0; j < 14; j++) { const a = (j / 14) * 2 * PI, r = 0.35 + 1.5 * u; const w = 0.09 * (1 - u); if (w > 0.01) B0(L, [q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r * 0.8, q[2] + 0.25 + 0.5 * u], [w * 2.6, w, w], j % 2 ? "#FFFFFF" : "#FFE27A", "lum", null, [0, 0, a], 1.0); } }
  if (p.startsWith("s12") || p === "s13p1") assiette(L, assietteDe(c), T, p === "s13p1" ? 9 : 14);
  if (p === "s11p1" || p === "s11p2" || p === "s11p3") for (let i = 0; i < (p === "s11p1" ? 3 : 2); i++) { const q: V3 = p === "s11p2" ? [-0.9, 1.7, 0.9] : p === "s11p3" ? [0.95, 1.75, 0.9] : [-0.9 + i * 0.9, 1.9, 0.6], t1 = p === "s11p2" ? e.mere : p === "s11p3" ? e.pere : 0, u = p === "s11p1" ? ((T * 0.8 + i * 0.33) % 1) : borne((T - t1 + 0.55 - i * 0.12) / 0.6), m = acteurs(d, T).find((a) => a.id === "maya"), z = m ? crane(m.sq.tete as M4, 1.6) : ([0.6, 3.4, -1] as V3); if (p === "s11p1" || u <= 0 || u >= 1) continue; const w = m3(q, z, u); vraieEtoile(L, [w[0], w[1] + 0.7 * Math.sin(PI * u), w[2]], cam, 0.34, [0, u * 6, 0], { halo: 0.3 }); }
  if (p === "s4p1") vapeur(L, [1.05, 1.95, 1.05], T, cam.pos, { n: 3, h: 0.6, r: 0.22, force: 0.2 });
  void ASSIETTE0; void EG; void lieuDe; void texHaloChaud; return L;
}
/** Petit éclat de lumière en croix. */
function eclat(L: ListeO, p: V3, cam: Cam, v: number): void { if (v < 0.03) return; const ry = Math.atan2(cam.pos[0] - p[0], cam.pos[2] - p[2]); for (const r of [0, PI / 2]) B0(L, p, [v * 1.5, v * 0.1, 0.02], "#FFFFFF", "lum", null, [0, ry, r], 1.6); for (const r of [PI / 4, -PI / 4]) B0(L, p, [v * 0.8, v * 0.08, 0.02], "#FFF2B0", "lum", null, [0, ry, r], 1.4); }
/** La bulle « BONJOUR » : elle sort de la bouche, on la mesure, elle retombe. */
function bulle(L: ListeO, c: Ctx, cam: Cam): void {
  const { T, e, p } = c, a = e.c("s4p1"), k = p === "s4p1" ? k01(T, a - 0.05, a + 0.28) : 1, froid = p === "s4p2" ? 1 : k01(T, e.tiede, e.tiede + 0.3), u = p === "s4p2" ? T - e.c("s4p2") - 0.1 : 0, y = u > 0 ? Math.max(0.36, 2.36 - 5.5 * u * u) : 2.36 + 0.03 * h(T, 2.2), pos: V3 = p === "s4p2" ? [0.22, y, 1.3] : [mel(-0.45, 0.08, k), mel(2.0, y, k), 1.0], e0 = p === "s4p2" && y < 0.4 ? 0.14 * Math.exp(-(u - 0.6) * 6) : 0, M = tr(null, pos, [0, 0.5 * Math.atan2(cam.pos[0] - pos[0], cam.pos[2] - pos[2]), p === "s4p2" ? 0.12 * borne(u * 2) : 0.03 * h(T, 1.7)], [0.84 * k * (1 + e0), 0.84 * k * (1 - e0), k]), w = "#FFFFFF", b = froid > 0.5 ? "#CFE8FA" : w;
  B0(L, [0, 0, 0], [1.36, 0.6, 0.18], b, "lisse", M); B0(L, [0, 0, 0], [1.16, 0.74, 0.18], b, "lisse", M); for (const s of [-1, 1]) for (const q of [-1, 1]) cy(L, [s * 0.58, q * 0.27, 0], [0.22, 0.18, 0.22], b, "lisse", [PI / 2, 0, 0], M, undefined, N); if (p === "s4p1") for (let i = 0; i < 3; i++) B0(L, [-0.52 - 0.09 * i, -0.4 - 0.07 * i, 0], [0.2 - 0.05 * i, 0.12, 0.16], b, "lisse", M, [0, 0, 0.6]);
  pq(L, [0, 0, 0.0955], [1.28, 0.57], texBulle("BONJOUR", froid > 0.5 ? 1 : 0), { M, alpha: true, brut: 0.95 });
}
/** Un brin de laine de mamie, qui descend droit sur le nez. */
function pluche(L: ListeO, c: Ctx): void { const { d, T, e } = c, m = acteurs(d, T).find((a) => a.id === "maya"); if (!m) return; const nez = pt(m.sq.tete as M4, [0, 0.36, 0.56]), t0 = e.c("s8p2"), k = k01(T, t0, e.pluche + 0.35), x = T - e.atchoum, q: V3 = x > 0 ? [nez[0], nez[1] + 4 * x, nez[2] + 9 * x] : [mel(0.85, nez[0], k) + 0.16 * (1 - k) * h(T, 5), mel(3.55, nez[1], k), mel(1.75, nez[2], k)]; for (let i = 0; i < 7; i++) sp(L, [q[0] + 0.06 * Math.sin(i * 1.9), q[1] + 0.055 * Math.cos(i * 2.3), q[2] + 0.05 * Math.sin(i * 3.1)], [0.11, 0.1, 0.1], i % 2 ? "#FF9AC8" : "#FFC2DE", "laine"); for (let i = 0; i < 4; i++) B0(L, [q[0] + 0.12 * Math.cos(i * 1.6 + T * 2), q[1] + 0.12 * Math.sin(i * 1.6 + T * 2), q[2]], [0.16, 0.014, 0.014], "#FF9AC8", "laine", null, [0, 0, i * 1.6 + T * 2]); }
/** L'assiette de frites. */
function assiette(L: ListeO, p: V3, T: number, n: number): void { cy(L, [p[0], p[1] + 0.035, p[2]], [0.72, 0.05, 0.72], "#FFFFFF", "lisse", undefined, null, undefined, N); cy(L, [p[0], p[1] + 0.065, p[2]], [0.56, 0.02, 0.56], "#D8E8F4", "lisse", undefined, null, undefined, N); for (let i = 0; i < n; i++) { const a = i * 2.4, r = 0.17 * Math.sqrt(alea(i * 3)); B0(L, [p[0] + Math.sin(a) * r, p[1] + 0.16 + 0.05 * (i % 4), p[2] + Math.cos(a) * r], [0.07, 0.42, 0.07], i % 3 ? "#FFC93E" : "#F2B02E", "mat", null, [0.9 * Math.cos(a), a, 0.9 * Math.sin(a) + 0.3]); } sp(L, [p[0] + 0.2, p[1] + 0.09, p[2] + 0.14], [0.17, 0.07, 0.15], "#D8242E", "lisse"); void T; }
