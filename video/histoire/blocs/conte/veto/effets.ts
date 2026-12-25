/** « Veto » — ce qui bouge : LE sablier, le chien, les autres clients, les portes, la valise, le coussin (mobile) ; halos, ondes, gants, cauchemar, étoiles, fenêtres (effets). PUR. */
import { PI, alea, borne, fen, k01, lisse, mel, pt, sursaut, tr, type V3 } from "../fleurs/poses";
import { bx, cy, liste, pq, sp, tube, type ListeO } from "../atelier/dessin";
import { ASSISE, nuance, porte, poussiere, repere } from "../atelier/decors";
import { dit, t, type Donnees } from "../atelier/temps";
import { trajet } from "../physique/mouvement";
import { ARMOIRE, BASSE, BASSE_H, CHATTE_P, COUSSIN, DESSERTE, DESS_H, E, FEN_C, FEN_J, FOND, H, IMM, ORDRE, PERCHOIR, PERCH_H, PORTE_A, PORTE_E, PORTE_N, REVEIL, SAB, SAB_H, SAB_R, TABLE, TORTUE_AV, TORTUE_MUR, VALISE_P, ZC, ZE, ZJ, chutes, lueur, niveau, pieceDe, wouf, woufs } from "./histoire";
import { biscotte, museau } from "./betes";
import { chien, collierD, medaille } from "./chien";
import { bocal, chatte, gamelle, perroquet, poisson, tortue } from "./animaux";
import { eclate, etoiles, monstre, teteMonstre, type Monstre } from "./cauchemar";
import { anneau, boiteGants, coussin, desserte, gant, halo, reveil, sablier, sablierNomme, valise, volGant } from "./objets";
import { levee, manivelle, poseCoussin } from "./acteurs";
import { FEN_F } from "./lieux";
import { texEtiquette, texSoleil } from "./toile";

type Cam = { pos: V3; look: V3; fov: number };
const S = (T: number, w: number, g = 0) => Math.sin(T * w + g), N = false as const;
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];

/** Le grand sablier « TORTUE » sur son bâti : il pivote autour d'un essieu, une manivelle à gauche. */
function grandSablier(L: ListeO, p: V3, ang: number, niv: number, lu: number, T: number, coule: boolean): void {
  const h = 2.05, r = 0.62, y = 1.5, [x, , z] = p; sablier(L, repere([x, y - h / 2, z], PI / 2), { h, r, niv, ang, lueur: lu, coule, T, sable: "#8AD07A", monture: "#B8743A" });
  for (const s of [-1, 1]) { bx(L, [x + s * 0.86, 0.82, z], [0.13, 1.64, 0.17], "#7A4A2A", "bois", undefined, null, undefined, "grand sablier"); bx(L, [x + s * 0.86, 0.07, z], [0.24, 0.14, 1.1], "#6A3E22", "bois", undefined, null, undefined, "grand sablier"); cy(L, [x + s * 0.79, y, z], [0.24, 0.2, 0.24], "#E8BE58", "metal", [0, 0, PI / 2], null, undefined, N); }
  bx(L, [x, 0.16, z + 0.2], [1.62, 0.2, 0.1], "#6A3E22", "bois", undefined, null, undefined, N); pq(L, [x, 0.2, z + 0.262], [1.1, 0.32], texEtiquette("TORTUE"), { rug: 0.5 }); bx(L, [x, 0.2, z + 0.25], [1.16, 0.38, 0.02], "#C8923A", "metal", undefined, null, undefined, N);
}
/** Manivelle du grand sablier (seulement quand il est devant). */
function poignee(L: ListeO, a: number): void { const q = manivelle(a), c: V3 = [q[0] + 0.04, 1.5, TORTUE_AV[2] + 0.12]; tube(L, [TORTUE_AV[0] - 0.8, 1.5, TORTUE_AV[2] + 0.02], c, 0.07, "#C8923A", "metal"); tube(L, c, q, 0.06, "#C8923A", "metal"); sp(L, q, [0.17, 0.17, 0.17], "#D8382E", "lisse"); }

function dessineChien(L: ListeO, d: Donnees, T: number): void { const b = biscotte(d, T); if (!b) return; chien(L, b.p, b.ry, b.e, b.pose, { ...b.v, T }, b.bebe); if (b.v.sansSablier && !b.bebe) medaille(L, b.p, b.ry, b.e, b.pose); }

// ------------------------------------------------------------------ Le mobilier vivant
const YC = 0.58;
function animauxAttente(L: ListeO, d: Donnees, T: number, p: string): void {
  const e = E(d), te = fen(T, e.gamelle, e.gamelle + 0.28, t(d, 2, 3) + 0.5, t(d, 2, 3) + 0.9), insiste = 0.12 * Math.max(0, S(T - e.gamelle, 9)) * fen(T, t(d, 2, 2), t(d, 2, 2) + 0.1, t(d, 2, 3) + 0.4, t(d, 2, 3) + 0.7);
  chatte(L, [CHATTE_P[0] - 0.02, YC, CHATTE_P[2]], PI / 2 - 0.62, 0.86, { T, tend: p === "s3p1" ? 0.25 + 0.75 * te + insiste : 0, paup: p === "s3p1" ? 0.34 : 0.62, tourne: p === "s3p1" ? 0 : 0.1, parle: p === "s3p1" ? dit(d, T, 2, 0, 3) : 0, gamelle: true });
  // le poisson : il ouvre la bouche, réfléchit, repart faire un tour
  bocal(L, [BASSE[0] - 0.3, BASSE_H, BASSE[2] - 0.02], 0.56, T); sablierNomme(L, [BASSE[0] + 0.42, BASSE_H, BASSE[2] - 0.32], 0.1, 0.2, 0.055, "POISSON", { niv: 0, lueur: 0.5, simple: true, nom: N });
  { const a = t(d, 2, 4), o = fen(T, a + 0.35, a + 0.6, e.oublie + 0.5, e.oublie + 0.7) * (0.75 + 0.25 * S(T, 8)), k = lisse(borne((T - e.repart) / 0.9)), w = 2 * PI * k, c: V3 = [BASSE[0] - 0.3, BASSE_H + 0.56 + 0.03 * S(T, 2), BASSE[2] - 0.02];
    poisson(L, [c[0] + 0.24 * Math.sin(w), c[1], c[2] + 0.16 * Math.cos(w)], 0.18 * S(T, 1.1) * (1 - k) + (k > 0 && k < 1 ? w + PI / 2 * fen(k, 0, 0.12, 0.88, 1) : 0), 0.66, T, p === "s3p2" ? Math.max(0, o) : 0.1, fen(T, e.oublie - 0.3, e.oublie, e.repart - 0.1, e.repart + 0.1)); for (let i = 0; i < 4; i++) { const u = (T * 0.6 + i / 4) % 1; sp(L, [c[0] + 0.12 + 0.03 * S(T, 5, i), c[1] - 0.1 + 0.42 * u, c[2] + 0.2], [0.035, 0.035, 0.035], "#E8FAFF", "verre"); } }
  { const u = p === "s3p3" ? k01(T, e.aile, e.aile + 0.22) * (1 - 0.75 * k01(T, e.cava + 0.35, e.cava + 0.75)) : 0, non = p === "s3p3" ? fen(T, e.aile - 0.05, e.aile + 0.05, e.aile + 0.7, e.aile + 0.9) * 0.45 * S(T - e.aile, 15) : 0; perroquet(L, [PERCHOIR[0], PERCH_H + 0.03, PERCHOIR[2]], -0.18, 0.9, { T, aile: u, lacet: (p === "s3p3" ? 0.55 * (1 - k01(T, e.cava, e.cava + 0.3)) : 0.1) + non, tang: 0.05 * S(T, 2.2), paup: p === "s3p3" ? mel(0.1, 0.5, k01(T, e.cava, e.cava + 0.2)) : 0.3, bec: p === "s3p3" ? 0.6 * Math.abs(S(T, 13)) * dit(d, T, 2, 18, 22) * 0.5 : 0 }); }
}
/** Le chat à la fenêtre, à la fin : elle a gardé sa gamelle. */
function chatteFenetre(L: ListeO, d: Donnees, T: number): void { const k = k01(T, t(d, 13, 2), t(d, 13, 3) + 0.2); chatte(L, [FEN_C.x + 0.1, FEN_C.y - FEN_C.h / 2 + 0.08, ZC + 0.2], -0.24, 0.8, { T, tend: mel(0.35, 0.85, k) + 0.06 * S(T, 6) * k, paup: 0.36, tourne: 0.04 * S(T, 1.3) }); }

export function mobile(d: Donnees, T: number, ou: string): ListeO {
  const L = liste(), e = E(d), p = H.seg(d, T);
  if (ou === "cabinet") {
    const av = p === "s2p1" || p === "s2p2";
    if (av) { // la démonstration : la tortue ouvre la bouche… trop tard
      const ou2 = p === "s2p2" ? TORTUE_AV : TORTUE_MUR, a = p === "s2p2" ? PI * lisse(borne((T - e.tourne) / 0.7)) : 0, n = p === "s2p2" ? 1 - borne((T - e.tourne - 0.62) / Math.max(0.3, e.eteint - e.tourne - 0.62)) : 0, so = p === "s2p2" ? k01(T, e.tourne - 0.6, e.eteint + 0.4) : 0;
      grandSablier(L, ou2, a, n, p === "s2p2" ? k01(T, e.tourne + 0.4, e.tourne + 0.7) * (1 - k01(T, e.eteint - 0.12, e.eteint + 0.18)) : 0, T, n > 0 && n < 1); if (p === "s2p2") poignee(L, 2 * PI * lisse(borne((T - e.tourne) / 0.7)));
      tortue(L, [0.92, TABLE.h, 0.16], -PI / 2 + 0.92, 0.92, { T, sort: mel(0.18, 1, so), paup: mel(0.8, 0.22, so), bouche: p === "s2p2" ? k01(T, e.eteint - 0.1, e.eteint + 0.35) * 0.9 : 0, leve: so });
    } else {
      grandSablier(L, TORTUE_MUR, 0, 0, 0.1, T, false);
      const dg = p !== "s1p1" && p !== "s1p2" && p !== "s1p3", an = dg && p === "s6p1" ? PI * lisse(borne((T - e.retourne) / (e.pose6 - e.retourne - 0.1))) : PI, q = p === "s6p1" ? levee(d, T) : [SAB[0], SAB[1] + SAB_H / 2, SAB[2]] as V3;
      sablier(L, repere([q[0], q[1] - SAB_H / 2, q[2]]), { h: SAB_H, r: SAB_R, niv: niveau(d, T), ang: an, lueur: (p === "s1p1" ? 0.08 : 0.25) + (p === "s1p1" ? 0.15 : 0.55) * lueur(d, T), coule: an >= PI && T < e.dix, T, grains: T >= e.dix ? chutes(d, T) : undefined, nom: "sablier" });
    }
    const DS: V3 = av ? [-3.75, 0, 0.55] : DESSERTE; // pendant le tour du sablier, la desserte est rangée plus loin
    desserte(L, DS, DESS_H, 0.12);
    if (av) boiteGants(L, repere([DS[0] + 0.02, DESS_H, DS[2] + 0.02], 0.2)); else { const q = volBoite(p === "s1p1" || p === "s1p2" || p === "s1p3" ? T - e.gants : 9); boiteGants(L, tr(null, q.p, q.r)); }
    dessineChien(L, d, T);
  }
  if (ou === "attente") { animauxAttente(L, d, T, p); dessineChien(L, d, T); if (p === "s3p3" || p === "s4p1") porte(L, [PORTE_A.x0, 0, -3.0], 0, 1.75, { l: PORTE_A.l, h: 3.5, c: "#1E5A48" }); else porte(L, [PORTE_A.x0, 0, -3.0], 0, 0, { l: PORTE_A.l, h: 3.5, c: "#1E5A48" }); }
  if (ou === "couloir") {
    const a5 = mel(0.95, 1.8, k01(T, e.porte13 - 0.25, e.porte13 + 0.35)); porte(L, [PORTE_N.x0, 0, ZC], 0, p === "s13p5" ? a5 : p === "s14p1" ? 1.8 : 0, { l: PORTE_N.l, h: PORTE_N.h, c: "#F0E6D4" });
    if (p === "s13p4" || p === "s13p5" || p === "s14p1") { const q = poseCoussin(d, T); coussin(L, q, [2.2, 1.2], 0, "#3E7CB8", p === "s13p4" ? k01(T, e.monte + 0.6, e.monte + 0.9) * 0.4 : 0.5); valise(L, repere([2.62, 0, -0.95], -0.5), 1); }
    if (p === "s14p1") chatteFenetre(L, d, T);
    dessineChien(L, d, T);
  }
  if (ou === "chambre") { const c = p === "s13p1" ? e.clac13 : e.clac; reveil(L, tr(null, [REVEIL[0], REVEIL[1] + 0.035 * Math.max(0, sursaut(T, c, 22, 0.2)), REVEIL[2]], [0, -0.1, 0.05 * sursaut(T, c, 30, 0.25)], 1.12), T < c ? "2:59" : "3:00", T > c && T < c + 0.9 ? 1 : 0); }
  if (ou === "entree") {
    const a = p === "s11p1" ? 1.95 * (1 - lisse(borne((T - e.ferme + 0.42) / 0.5))) : p === "s11p2" ? 1.95 * lisse(borne((T - e.ouvre2) / 0.42)) : 0; porte(L, [PORTE_E.x0, 0, ZE], 0, -a, { l: PORTE_E.l, h: PORTE_E.h, c: "#3E8A6A", vitre: true });
    if (p === "s5p2") valise(L, repere(VALISE_P, -0.24)); dessineChien(L, d, T);
  }
  if (ou === "immeuble") dessineChien(L, d, T);
  if (ou === "jadis") {
    const u = lisse(borne((T - e.armoire) / 0.5)) * (p === "s8p1" ? 1 : 1); for (const s of [-1, 1]) { const M = tr(null, [ARMOIRE[0] + s * 1.0, 0, ARMOIRE[2] + 0.62], [0, s * 1.95 * u, 0]); bx(L, [-s * 0.5, 2.15, 0], [0.98, 4.1, 0.09], "#C88A4E", "bois", undefined, M, undefined, N); for (const y of [1.2, 3.1]) bx(L, [-s * 0.5, y, 0.05], [0.7, 1.5, 0.04], nuance("#C88A4E", 1.14), "bois", undefined, M, undefined, N); sp(L, [-s * 0.86, 2.0, 0.1], [0.13, 0.13, 0.13], "#F0B43C", "metal", undefined, M); }
    dessineChien(L, d, T);
  }
  return L;
}
/** La boîte de gants fauchée : elle quitte la desserte, roule, finit couchée par terre. */
function volBoite(u: number): { p: V3; r: V3 } {
  const p0: V3 = [DESSERTE[0] + 0.12, DESS_H, DESSERTE[2] + 0.1]; if (u <= 0) return { p: [p0[0], p0[1], p0[2]], r: [0, 0.2, 0.0] };
  const vy = 1.8, G = 11, tc = (vy + Math.sqrt(vy * vy + 2 * G * (DESS_H - 0.2))) / G, q = Math.min(u, tc), x = p0[0] - 0.05 + 0.32 * q, z = p0[2] + 1.35 * q, re = u > tc ? 0.12 * Math.abs(Math.sin((u - tc) * 11)) * Math.exp(-(u - tc) * 6) : 0, k = borne(u / tc);
  return { p: [x, Math.max(0.18, p0[1] + vy * q - (G / 2) * q * q) + re, z + 0.25 * lisse(borne((u - tc) / 0.4))], r: [lisse(k) * (PI / 2) * 1.0 + 0, 0.2 + 0.9 * k, 0] };
}

// ------------------------------------------------------------------ Le cauchemar
export const FEN: V3 = [FEN_J.x, FEN_J.y, ZJ];
export function monstreDe(d: Donnees, T: number): Monstre {
  const e = E(d), a = e.c("s8p1"), z = e.z("s8p1"), so = lisse(borne((T - a - 0.12) / Math.max(0.5, (z - a) * 0.8))), pen = lisse(borne((T - e.penche + 0.1) / 0.75)), w = wouf(T, e.wouf8);
  return { p: m3(m3([1.95, 0, -2.3], [1.42, 0, -1.55], so), [1.18, 0, -1.2], pen), ry: mel(-0.3, -0.52, pen), e: 1.12, pen: 0.12 + 0.88 * pen - 0.9 * k01(T, e.wouf8 + 0.04, e.eclate + 0.05), T, sort: T >= z ? 1 : so, regard: [mel(-0.4, -0.75, pen), mel(0.2, 0.95, pen)], surpris: Math.max(k01(T, e.wouf8 - 0.05, e.wouf8 + 0.12), 0.35 * w), bras: 0.4 + 0.6 * pen };
}
/** Le tout petit cauchemar de la dernière nuit : il pointe son nez, voit qui garde la porte… et fait demi-tour. */
export function petitCauchemar(d: Donnees, T: number): Monstre {
  const e = E(d), a = e.c("s13p5"), j = trajet([[-7.4, -0.1], [-5.5, -0.1]], a - 0.2, 2.0), v = borne((T - j.t0) / Math.max(0.2, e.demi - 0.15 - j.t0)), dt = lisse(borne((T - e.demi) / 0.32)), fu = Math.max(0, T - e.demi - 0.25), x = mel(-7.4, -5.5, lisse(v)) - 2.6 * fu * fu - 0.5 * fu;
  return { p: [Math.max(FOND + 0.6, x), 0, -0.1], ry: PI / 2 - 0.1 + PI * dt, e: 0.36, pen: 0.1 - 0.2 * fen(T, e.demi - 0.2, e.demi - 0.05, e.demi + 0.1, e.demi + 0.3), T, petit: true, regard: [0.2, 0.1], surpris: k01(T, e.demi - 0.3, e.demi - 0.12), saut: 0.1 * Math.abs(S(T, 11)) * (v < 1 || fu > 0 ? 1 : 0) + 0.22 * sursaut(T, e.demi - 0.12, 12, 0.12) * (T > e.demi - 0.12 ? 1 : 0), bras: 0.3 };
}

// ------------------------------------------------------------------ Lumières, ondes, gants, étoiles
export function effets(d: Donnees, T: number, cam: Cam, ou: string): ListeO {
  const L = liste(), e = E(d), p = H.seg(d, T), b = biscotte(d, T);
  if (ou === "cabinet") {
    poussiere(L, T, { c: [0, 2.6, 0.2], s: [6, 4, 4] }, 36);
    if (b) { // la voix du chien : le sablier du collier s'allume à chaque mot, une petite onde en sort
      const mini = Math.abs((cam.fov % 1) - 0.07) < 1e-6, k = mini ? 1 : lueur(d, T), q = collierD(b.p, b.ry, b.e, b.pose), v: V3 = [cam.pos[0] - q[0], cam.pos[1] - q[1], cam.pos[2] - q[2]], l = Math.hypot(...v), o: V3 = [q[0] + (v[0] / l) * 0.2, q[1] + (v[1] / l) * 0.2, q[2] + (v[2] / l) * 0.2]; halo(L, o, cam.pos, 1.05 + 0.25 * k, (mini ? 0.95 : 0.55) * k); if (mini) for (const u of [0.3, 0.62]) anneau(L, o, cam.pos, u, 1.7, 0.85); // miniature : la voix du collier se voit
      for (const [a] of e.parle) { const u = (T - a) / 0.62; if (u > 0 && u < 1) anneau(L, o, cam.pos, u, p === "s1p1" ? 2.4 : 1.35, p === "s1p1" ? 0.95 : 0.7); }
    }
    if (p === "s1p1" || p === "s1p2" || p === "s1p3") { const o = volBoite(borne(T - e.gants, 0, 0.28)).p; for (let i = 0; i < 16; i++) { const t0 = e.gants + 0.012 * i; if (T < t0) continue; const g = volGant(i, (T - t0) * 0.92, [o[0] + 0.1, DESS_H + 0.3, DESSERTE[2] + 0.2]); gant(L, tr(null, g.p, g.r, 1.05), 0.5 + 0.3 * S(i, 3)); } }
    else if (p !== "s2p1" && p !== "s2p2") for (let i = 0; i < 9; i++) { const g = volGant(i, 9, [DESSERTE[0] + 0.1, DESS_H + 0.3, DESSERTE[2] + 0.2]); gant(L, tr(null, g.p, g.r, 1.05), 0.5); } // ils sont restés par terre
    if (p === "s2p1" && T > e.prend + 0.9) halo(L, [0.76, 2.1, -1.1], cam.pos, 1.0, 0.45 * k01(T, e.prend + 0.9, e.prend + 1.15));
    if (p === "s2p2") halo(L, [TORTUE_AV[0], 1.5, TORTUE_AV[2] + 0.7], cam.pos, 2.4, 0.4 * k01(T, e.tourne + 0.4, e.tourne + 0.7) * (1 - k01(T, e.eteint - 0.12, e.eteint + 0.18)));
  }
  if (ou === "attente") poussiere(L, T, { c: [0, 2.4, 0], s: [6, 4, 4] }, 26);
  if (ou === "couloir") {
    if (b && (p === "s4p2" || p === "s13p2")) { const m = museau(b); for (const x of p === "s4p2" ? e.wouf4 : e.wouf13) anneau(L, [m[0] - 0.12, m[1], m[2] + 0.1], cam.pos, (T - x - 0.05) / 0.45, 2.0, 0.42, true); }
    if (p === "s13p5") monstre(L, petitCauchemar(d, T));
    poussiere(L, T, { c: [0, 2, 0], s: [5, 3, 3] }, 18, "#C8D4FF", 0.9);
  }
  if (ou === "chambre" && p === "s4p3") for (const x of [e.sursaut, e.sursaut + 0.62]) anneau(L, [1.85, 1.4, -2.6], cam.pos, (T - x) / 0.5, 2.6, 0.32, true); // l'aboiement traverse la porte
  if (ou === "immeuble") {
    ORDRE.forEach((n, i) => { const q = pieceDe(n), k = n === 4 ? 1 : lisse(borne((T - e.allume[i]) / 0.1)); if (k < 0.02) return; const c = ["#FFD890", "#FFE4A8", "#FFCC78"][n % 3]; bx(L, [q.x, q.y + IMM.h / 2, -IMM.p + 0.135], [IMM.l - 0.3, IMM.h - 0.24, 0.02], c, "lum", undefined, null, 0.62 * k, N); sp(L, [q.x + 0.35, q.y + IMM.h - 0.42, -IMM.p + 1.0], [0.34, 0.26, 0.34], "#FFF0C8", "lum", undefined, null, 1.3 * k); bx(L, [q.x + 0.35, q.y + IMM.h - 0.2, -IMM.p + 1.0], [0.04, 0.3, 0.04], "#4A3A2A", "metal", undefined, null, undefined, N); });
    if (b) { const m = museau(b); for (let i = 0; i < 9; i++) { const x = e.c("s4p4") + i * 0.42; anneau(L, [m[0], m[1], 0.4], cam.pos, (T - x) / 0.5, 5.4, 0.45, true); } }
    for (let i = 0; i < 60; i++) { const s = 0.05 + 0.07 * alea(i * 3); bx(L, [(alea(i * 5) - 0.5) * 34, 12 + 12 * alea(i * 7), -14], [s, s, s], "#FFF2D0", "lum", [i, i, 0], null, 1.1, N); }
  }
  if (ou === "facade") rideau(L, d, T);
  if (ou === "entree" && p === "s11p2") { // la journée passe : la tache de soleil traverse le tapis
    const a = e.c(p), u = borne((T - a) / Math.max(0.4, e.ouvre2 - a)), x = mel(-1.75, 1.35, lisse(u)), k = Math.min(1, 4 * u) * (1 - 0.35 * u); pq(L, [x, 0.062, -0.35], [1.25, 1.9], texSoleil(), { r: [-PI / 2, 0, mel(0.6, -0.6, u)], alpha: true, additif: true, opac: Math.round(0.75 * k * 20) / 20, brut: 0.9 });
    poussiere(L, T * 4, { c: [0, 1.2, 0], s: [4, 2, 2.5] }, 30, "#FFE8B8", 1.0);
  }
  if (ou === "jadis") {
    const m = monstreDe(d, T);
    if (p === "s8p1" || p === "s8p2" || (p === "s8p3" && T < e.eclate)) monstre(L, m, [ARMOIRE[0], 2.0, ARMOIRE[2] + 0.3]);
    else if (p === "s8p3" && b) { const mu = museau(b); eclate(L, { ...monstreDe(d, e.eclate), T: e.eclate }, T - e.eclate, FEN, [mu[0], mu[1], mu[2]], borne((e.z("s8p3") - e.eclate - 0.05) / 1.72, 0.35, 1.2)); }
    if (p === "s8p3" && b) { const mu = museau(b), o: V3 = [mu[0] + 0.05, mu[1], mu[2] + 0.05]; anneau(L, o, cam.pos, (T - e.wouf8 - 0.06) / 0.85, 9.5, 0.95, true); anneau(L, o, cam.pos, (T - e.wouf8 - 0.2) / 0.8, 6.5, 0.6, true); }
    if (p === "s8p4" || p === "s8p5") etoiles(L, T, FEN);
    for (let i = 0; i < 40; i++) { const s = 0.05 + 0.05 * alea(i * 3); bx(L, [(alea(i * 5) - 0.5) * 16, 1 + 9 * alea(i * 7), -19], [s, s, s], "#DCE4FF", "lum", [i, i, 0], null, 1.0, N); }
    poussiere(L, T, { c: [0, 2.4, 0.4], s: [6, 4, 4] }, 24, "#C8D0FF", 0.9); void teteMonstre;
  }
  return L;
}
/** « Personne n'a râlé » : toutes les fenêtres restent noires ; un bras en pyjama, sorti du bord de la fenêtre, tire doucement le rideau. */
function rideau(L: ListeO, d: Donnees, T: number): void {
  const e = E(d), F = FEN_F, k = lisse(borne((T - e.rideau) / Math.max(0.8, e.z("s13p3") - e.rideau - 0.25))), g = F.l / 2, bord = mel(g - 0.3, -g + 0.5, k), z = -0.34, pas = 0.15, n = Math.max(2, Math.ceil((g + 0.12 - bord) / pas)), c = "#E8B45A";
  for (let i = 0; i < n; i++) { const x = mel(bord, g + 0.12, (i + 0.5) / n), w = 0.05 * S(i, 1.9, T * 1.5); bx(L, [x, F.y, z + w], [(g + 0.12 - bord) / n + 0.03, F.h + 0.1, 0.08], i % 2 ? c : nuance(c, 0.86), "tissu", undefined, null, undefined, N); }
  tube(L, [-g - 0.1, F.y + F.h / 2 - 0.05, z], [g + 0.1, F.y + F.h / 2 - 0.05, z], 0.07, "#C8923A", "metal"); for (const s of [0]) bx(L, [-g + 0.09 + s, F.y, z], [0.24, F.h + 0.1, 0.1], nuance(c, 0.8), "tissu", undefined, null, undefined, N);
  // le bras vient de derrière le montant gauche, la main tient l'ourlet
  const y = F.y - 0.12 + 0.05 * S(T, 2), m: V3 = [bord + 0.02, y, z + 0.13], ep: V3 = [-g - 0.75, y - 0.55, z - 0.2], co: V3 = [mel(ep[0], m[0], 0.5), y - 0.42 - 0.2 * k, z - 0.05];
  tube(L, ep, co, 0.36, "#8AB4E8", "tissu"); sp(L, co, [0.37, 0.37, 0.37], "#8AB4E8", "tissu"); const av = m3(co, m, 0.72); tube(L, co, av, 0.33, "#8AB4E8", "tissu"); tube(L, m3(co, m, 0.68), m3(co, m, 0.76), 0.36, "#FFFFFF", "tissu"); tube(L, av, m, 0.24, "#E8B48A", "peau"); bx(L, [m[0] + 0.06, m[1], m[2]], [0.28, 0.27, 0.24], "#E8B48A", "peau", undefined, null, undefined, N); for (let i = 0; i < 4; i++) bx(L, [m[0] + 0.2, m[1] + 0.1 - i * 0.066, m[2] + 0.02], [0.13, 0.058, 0.2], nuance("#E8B48A", 1.03), "peau", undefined, null, undefined, N);
  { const M: V3 = [F.dx * -1 - 0.2, F.y + F.dy + F.h / 2 - 0.2, 0]; void M; }
}
export { ASSISE, chutes, gamelle, pt, woufs, COUSSIN };
