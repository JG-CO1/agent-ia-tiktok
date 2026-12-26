/** « T'as mangé ? » (humour-tas-mange) — ce qui bouge : l'auvent, le frigo, la nappe, les plats qui tombent du ciel ; et ce qui ne pèse rien : l'onde du gong, les lettres, les ficelles, les ombres. */
import { ASS_L, ASS_M, CH_M, CUI, E, FACT, FEN, HAUT, LAMP, LARG, LS, MB, MINI1, PI, PORTE_X, POUB, TAB, alea, avant, borne, envol, k01, lisse, mel, planDe, tr, type Donnees, type Evts, type PlanM, type V3 } from "./histoire";
import { assiette, auvent, bx, chaise, cy, feuilles, ficelle, frigo, liste, pluieAssiettes, porte, poubelle, poussiere, pq, rai, reverbere, sp, suspension, touffes, tube, vapeur, type ListeO } from "./briques";
import { ARROSE, CONV, F5, F8, TM, VOISINS, YEUX_M1, flotte, posLeo, siegeDe } from "./acteurs";
import { CHEMINEES, COINS, DI, FOND_CHEM, pan } from "./lieux";
import { finFrot } from "./persos";
import { texHalo, texOmbreRonde, texOnde } from "./toile";

const arr = (T: number) => Math.round(T * 30) / 30;
type Cam = { pos: V3; look: V3; fov: number };
/** Le ballon oublié : trois rebonds, puis il roule jusqu'aux chaussons. */
export const rebonds = (e: Evts): number[] => { const a = e.c("vide") - 0.25; return [a + 0.2, a + 0.62, a + 0.94, a + 1.18]; };
function ballonPerdu(L: ListeO, T: number, e: Evts): void {
  const R = rebonds(e), a = R[0], u = T - a, z = -0.4 - 3.0 * borne(u / 2.6) * (2 - borne(u / 2.6)), x = 0.55 + 0.95 * borne(u / 2.6); let y = 0; for (let i = 0; i < 3; i++) if (T >= R[i] && T < R[i + 1]) { const q = (T - R[i]) / (R[i + 1] - R[i]); y = [0.55, 0.28, 0.12][i] * 4 * q * (1 - q); } if (T < a) y = 1.4 * (1 - (borne(1 - (a - T) / 0.5)) ** 2);
  sp(L, [x, 0.24 + y, z], [0.48, 0.48, 0.48], "#E8506A", "lisse", [-u * 3, 0, 0.4]); cy(L, [x, 0.24 + y, z], [0.49, 0.1, 0.49], "#FFFFFF", "lisse", [-u * 3, 0, 0.4], null, undefined, false);
}
const APRES_ENVOL = new Set<PlanM>(["ettoi", "arret", "yeux", "personne", "soupe", "plats", "decolle", "dehaut", "assvide"]);
export function mobile(d: Donnees, T: number, ou: string): ListeO {
  T = arr(T); const L = liste(), e = E(d), p = planDe(d, T);
  if (ou === "rue" || ou === "rueSoir") {
    const cr = p === "auvent" ? k01(T, e.creve - 0.03, e.creve + 0.1) : T > e.creve && T < MINI1 ? 1 : 0, bo = p === "auvent" ? k01(T, e.pop2 + 0.02, e.creve - 0.02) : 0; auvent(L, cr, bo, T, e.creve);
    const g3 = T - e.gong3, trem = g3 > 0 && g3 < 1 ? 0.035 * Math.sin(g3 * 46) * Math.exp(-g3 * 4) : p === "poteau" ? 0.004 * Math.sin(T * 31) : 0; if (T < MINI1) reverbere(L, LAMP, trem, ou === "rueSoir" ? 1 : 0);
    const cache = T >= e.fuit + 0.75 && T < e.c("porte") ? 1 : 0, u = T - e.c("vide"); if (ou === "rue" && !avant(p, "ciel") && p !== "ombre" && T < MINI1) poubelle(L, POUB, cache ? (p === "vide" || p === "chaussons" ? 0.55 + 0.25 * k01(u, 0.2, 0.5) : 0.6) : T >= e.fuit - 0.05 && T < e.c("vide") ? 0.9 : 0, borne(-0.8 + 0.2 * Math.sin(T * 2), -1, 1), u % 1.1 > 0.98 ? 1 : 0);
    if (p === "vide" || p === "chaussons" || p === "penche") ballonPerdu(L, T, e);
  } else if (ou === "cuisine" || ou === "dessous") {
    const o = p === "porte" ? 1.42 * k01(T, e.porteO, e.porteF) : ["frigo", "dedans", "dessous"].includes(p) ? 1.42 : 0; porte(L, [PORTE_X - 0.78, 0, CUI.z0], 0, o, { l: 1.56, h: 3.36, c: "#C8784A" });
    const of = p === "frigo" ? mel(0.25, 1.9, k01(T, e.c("frigo") + 0.05, e.sort7 + 0.1)) : p === "dedans" ? mel(0.9, 2.0, k01(T, e.c("dedans"), e.c("dedans") + 0.25)) : 0; frigo(L, of, p === "dedans");
    if (ou === "dessous") { // le pan du fond : il se soulève très lentement
      const k = p === "nappe" ? k01(T, e.leve8, e.c("envers") + 0.1) : p === "envers" ? 1 : 0; pan(L, [COINS.X1, COINS.Z0], [COINS.X0, COINS.Z0], (u) => k * Math.exp(-(((u - 0.5) / 0.24) ** 2)));
      if (p === "nappe") for (let i = 0; i < 4; i++) { const x = 0.32 + 0.075 * i, y = mel(TAB.bas, 0.36 + 0.86 * (TAB.h - TAB.bas) * 0.72, k); sp(L, [x - 0.15, y + 0.07, COINS.Z0 + 0.03 - 0.3 * k * 0.6], [0.075, 0.13, 0.09], "#F3C9A6", "peau"); }
    } else {
      if (APRES_ENVOL.has(p)) { chaise(L, tr(null, CH_M, [0, -PI / 2, 0]), 0.8, "#A8703E", "bois", "#E8A04A"); chaise(L, tr(null, [-2.45, 0, -0.35], [0, PI / 2, 0]), 0.62, "#A8703E", "bois", "#E8A04A"); }
      suspension(L, [TAB.p[0], 4.25, TAB.p[2]], CUI.h, "#E8A04A", APRES_ENVOL.has(p) ? 0.45 : 0, 0.03 * Math.sin(T * 1.4) * (APRES_ENVOL.has(p) ? 1 : 0.3));
      if (APRES_ENVOL.has(p)) { // deux assiettes : la sienne est vide
        assiette(L, tr(null, ASS_L), 0, 0.82); const s = p === "soupe" ? k01(T, e.verse + 0.35, e.verse + 1.0) : 0; assiette(L, tr(null, ASS_M), -1, 0.82); if (s > 0) { cy(L, [ASS_M[0], ASS_M[1] + 0.08 + 0.03 * s, ASS_M[2]], [0.66 * s, 0.03, 0.66 * s], "#E88A3A", "lisse", undefined, null, undefined, false); for (let i = 0; i < 5; i++) sp(L, [ASS_M[0] + 0.2 * s * Math.cos(i * 1.4), ASS_M[1] + 0.12, ASS_M[2] + 0.2 * s * Math.sin(i * 1.4)], [0.09, 0.03, 0.09], i % 2 ? "#5E9A3A" : "#F8C050", "lisse"); }
        const q = T - e.cuillere, tombe = q > 0; for (const [a, k] of [[ASS_L, 1], [ASS_M, -1]] as const) { for (const [dz, long] of [[0.56, 0], [-0.56, 1]] as const) { if (a === ASS_M && long && (tombe || p === "yeux" || p === "personne" || p === "soupe")) continue; bx(L, [a[0], a[1] - 0.02, a[2] + dz], [0.5, 0.02, 0.05], "#D8DCE4", "metal", undefined, null, undefined, false); if (long) sp(L, [a[0] + 0.28 * k, a[1] - 0.01, a[2] + dz], [0.2, 0.04, 0.14], "#D8DCE4", "metal"); else bx(L, [a[0] + 0.28 * k, a[1] - 0.02, a[2] + dz], [0.16, 0.02, 0.13], "#D8DCE4", "metal", undefined, null, undefined, false); } bx(L, [a[0], a[1] - 0.03, a[2] + 0.56], [0.62, 0.02, 0.26], "#FFFFFF", "tissu", undefined, null, undefined, false); cy(L, [a[0] - 0.42 * k, a[1] + 0.12, a[2] + 0.5], [0.2, 0.3, 0.2], "#CFE6EC", "verre", undefined, null, undefined, false); }
        cy(L, [0.08, TAB.h + 0.24, TAB.p[2] - 0.1], [0.62, 0.46, 0.62], "#D85A4A", "tole", undefined, null, undefined, false); cy(L, [0.08, TAB.h + 0.48, TAB.p[2] - 0.1], [0.66, 0.05, 0.66], "#B84436", "tole", undefined, null, undefined, false); for (const s of [-1, 1]) bx(L, [0.08 + s * 0.38, TAB.h + 0.36, TAB.p[2] - 0.1], [0.16, 0.06, 0.2], "#2A2A34", "mat", undefined, null, undefined, false);
        if (p === "arret") cuillereTombe(L, T, e);
      }
    }
  } else if (ou === "tablee") {
    CONV.forEach((q, i) => { const s = siegeDe(q), ry = (-q.s * PI) / 2, u = p === "fuite2" ? T - e.fuite14 - q.dt : -1, k = lisse(borne(u / 0.35)); chaise(L, tr(tr(null, [s[0] + q.s * 0.05, 0, s[2]], [0, ry, 0]), [0, 0, -0.4 * k], [-1.45 * k, 0, 0]), q.ech < 0.7 ? 0.86 : 0.62, "#A8703E", "bois", ["#E8A04A", "#5A8AA0", "#E0637E", "#6AA04A"][i % 4]); });
    chaise(L, tr(null, [TM[0], 0, TM[2] - 0.05]), 0.98, "#8A5A34", "bois", "#8A62B8");
    CONV.forEach((q, i) => { const s = siegeDe(q); assiette(L, tr(null, [q.s * 0.66, DI.th + 0.02, s[2]]), i % 7, 0.68); cy(L, [q.s * 0.36, DI.th + 0.16, s[2] + 0.42], [0.18, 0.28, 0.18], "#CFE6EC", "verre", undefined, null, undefined, false); });
    assiette(L, tr(null, [0, DI.th + 0.02, DI.tz - DI.tl / 2 + 0.46]), 6, 0.68); for (const [z, k] of [[2.0, 2], [0.4, 3], [-1.3, 1]] as const) assiette(L, tr(null, [0.02, DI.th + 0.02, z], [0, z, 0]), k, 0.95);
  }
  return L;
}
/** « Tout s'arrête. Une cuillère tombe. » */
export const CUILLERE: V3 = [2.12, 0.03, 0.42];
function cuillereTombe(L: ListeO, T: number, e: Evts): void { const u = T - e.cuillere, h = e.clinc - e.cuillere, w = T - e.clinc, y = u < 0 ? 1.62 : w < 0 ? 1.62 * (1 - (u / h) ** 2) : w < 0.26 ? 0.36 * 4 * (w / 0.26) * (1 - w / 0.26) : w < 0.4 ? 0.1 * 4 * ((w - 0.26) / 0.14) * (1 - (w - 0.26) / 0.14) : 0, r = u < 0 ? 0 : w < 0 ? u * 7 : h * 7 + Math.min(w, 0.4) * 9, M = tr(null, [CUILLERE[0], 0.05 + y, CUILLERE[2]], [w > 0.4 ? 0 : r, 0.5 + 0.8 * Math.min(1, u), 0]); bx(L, [0, 0, 0], [0.05, 0.03, 0.44], "#F4F6FA", "lisse", undefined, M, undefined, false); sp(L, [0, 0, 0.29], [0.16, 0.05, 0.24], "#F4F6FA", "lisse", undefined, M); }

/** L'onde du gong : trois anneaux qui partent de sa bouche, plus fort à chaque fois. */
function onde(L: ListeO, T: number, t0: number, p: V3, cam: Cam, f: number): void { for (let i = 0; i < 3; i++) { const u = (T - t0 - i * 0.085) / 0.62; if (u <= 0 || u >= 1) continue; const s = 0.25 + f * (1 - (1 - u) ** 2) * (1 - 0.14 * i), dx = cam.pos[0] - p[0], dz = cam.pos[2] - p[2], q = Math.hypot(dx, dz) || 1; pq(L, [p[0] + (dx / q) * 0.3, p[1], p[2] + (dz / q) * 0.3], [s * 2, s * 2], texOnde(), { r: [0, Math.atan2(dx, dz), 0], alpha: true, additif: true, opac: Math.round(20 * 0.62 * (1 - u) ** 1.3 * (1 - 0.22 * i)) / 20, brut: 0.8, dessus: true }); } }
/** Des lettres et des cartes postales qui retombent en tournoyant. */
function lettres(L: ListeO, T: number, t0: number, c: V3, n: number, h: number, sol = 0): void { for (let i = 0; i < n; i++) { const u = T - t0 - 0.04 * i; if (u < 0) continue; const a = alea(i * 3) * 6.28, r = 0.4 + 1.1 * alea(i * 5) * (1 - Math.exp(-u * 1.6)), y = Math.max(sol + 0.03 + 0.012 * i, c[1] + h * (1 - Math.exp(-u * 3)) - 1.5 * u - 0.5 * alea(i) * u), au = y <= sol + 0.04 + 0.012 * i; bx(L, [c[0] + r * Math.cos(a) + (au ? 0 : 0.2 * Math.sin(u * 4 + i)), y, c[2] + r * Math.sin(a)], [0.46, 0.02, 0.32], ["#FFFDF4", "#FBE8C8", "#E8F0F8"][i % 3], "papier", au ? [0, a, 0] : [Math.sin(u * 5 + i) * 0.8, a + u, Math.cos(u * 4 + i) * 0.7], null, undefined, false); if (i % 2) bx(L, [c[0] + r * Math.cos(a) + (au ? 0 : 0.2 * Math.sin(u * 4 + i)), y + 0.014, c[2] + r * Math.sin(a)], [0.12, 0.02, 0.12], "#E8506A", "papier", au ? [0, a, 0] : [Math.sin(u * 5 + i) * 0.8, a + u, Math.cos(u * 4 + i) * 0.7], null, undefined, false); } }
/** « Pop » : une couronne de petits nuages au sol. */
function pop(L: ListeO, T: number, t0: number, p: V3, f = 1): void { const u = (T - t0) / 0.5; if (u <= 0 || u >= 1) return; for (let i = 0; i < 12; i++) { const a = (i * PI) / 6 + 0.2, r = f * (0.5 + 1.3 * (1 - (1 - u) ** 2)); sp(L, [p[0] + r * Math.cos(a), p[1] + 0.14 + 0.2 * u, p[2] + r * Math.sin(a)], [0.42 * f * (1 - u), 0.34 * f * (1 - u), 0.42 * f * (1 - u)], "#FFF6E6", "mat"); } }
/** À qui ce ballon est-il attaché ? La cheminée la plus proche, avec un peu de désordre. */
const attache = (p: V3, i: number): V3 => { const c = [...CHEMINEES, FOND_CHEM].map((q) => ({ q, s: Math.hypot(q[0] - p[0], q[2] - p[2]) + 1.4 * alea(i + q[2]) })).sort((a, b) => a.s - b.s)[0].q; return [c[0] + 0.2 * (alea(i) - 0.5), c[1], c[2] + 0.2 * (alea(i * 3) - 0.5)]; };
const ATT = VOISINS.map((v) => attache(v.p, v.i));

export function effets(d: Donnees, T: number, cam: Cam, ou: string): ListeO {
  T = arr(T); const L = liste(), e = E(d), p = planDe(d, T), mini = p === "mini1" || p === "mini2";
  if (ou === "rue") {
    if (!mini) { feuilles(L, T, { c: [0, 3, -2], s: [8, 6, 16] }, 9, ["#F2B43A", "#E88A3A", "#F6D68A"], 0.55); poussiere(L, T, { c: [0, 2.4, -1], s: [8, 5, 16] }, 34, "#FFE6B0", 0.8); }
    if (p === "question") onde(L, T, e.gong1, [YEUX_M1[0], 1.36, YEUX_M1[2] + 0.4], cam, 1.5);
    if (p === "queca") onde(L, T, e.gong2, [MB[0] + 0.3, 1.36, MB[2]], cam, 1.7);
    if (["assiettes", "non", "gonfle", "envole"].includes(p)) { pluieAssiettes(L, T, e.ass1, FACT, 14, { r: 1.36 }); if (T > e.pop1) { lettres(L, T, e.pop1, [FACT[0], 1.7, FACT[2]], 11, 1.7); pop(L, T, e.pop1, FACT); } }
    if (p === "boulanger" || p === "mange") lettres(L, T, e.c("boulanger") - 0.9, [2.1, 4.4, -2.0], 7, 0.4);
    if (p === "auvent") { pluieAssiettes(L, T, e.gonfle2 - 0.35, [3.3, 0, -1.6], 10, { r: 1.25, e: 0.03, ouvre: -PI }); pop(L, T, e.pop2, [3.3, 0, -1.6]); const u = T - e.creve; if (u > 0) for (let i = 0; i < 22; i++) { const a = alea(i) * 6.28, v = 1.4 + 2 * alea(i * 3); bx(L, [2.9 + v * u * Math.cos(a), 3.9 + 3.4 * u * alea(i * 7) - 3.4 * u * u, -1.6 + v * u * Math.sin(a)], [0.16, 0.03, 0.12], i % 2 ? "#FFF6E4" : "#E0664A", "tissu", [u * 9, a, u * 6], null, undefined, false); } }
    if (p === "ciel" || p === "arrosoir" || mini) VOISINS.forEach((v, i) => { if (p === "arrosoir" && v.i % 2) return; const q = flotte(v, mini ? 1 : T); ficelle(L, [q[0], q[1] + 0.55, q[2]], ATT[i], 0.7, T, i); });
    if (p === "arrosoir") { ficelle(L, [ARROSE.p[0], ARROSE.p[1] + 0.5, ARROSE.p[2]], CHEMINEES[2], 0.4, T, 3); }
    if (p === "vide" || p === "chaussons") for (let i = 0; i < 2; i++) { const u = (T * 0.5 + i * 0.5) % 1; bx(L, [mel(3, -3, u) * (i ? 1 : -1), 0.06 + 0.2 * Math.abs(Math.sin(u * 13)), 3.4 - 5 * i], [0.4, 0.02, 0.28], "#FFFDF4", "papier", [u * 9, u * 5, u * 7], null, undefined, false); }
    if (p === "ombre") { // on ne voit que le réverbère, et une ombre ronde qui monte
      const q = envol(T, e.gonfle3, e.pop3, 1.0), z = LAMP[2] + 0.75, s = mel(0.9, 1.5, borne(q.k)); if (T > e.gong3 - 0.3) pq(L, [-LARG + 0.3, 1.65 + q.y, z], [2.1 * s * mel(0.62, 1, borne(q.k)), 2.5 * s], texOmbreRonde(), { r: [0, PI / 2, 0.14 * Math.sin(T * 5) * borne(q.k)], alpha: true, opac: 0.7, brut: 1 });
      onde(L, T, e.gong3, [1.2, 1.5, -0.6], cam, 5.2); pluieAssiettes(L, T, e.gong3 + 0.02, [LAMP[0], 0, LAMP[2]], 9, { r: 1.05, e: 0.045 }); pop(L, T, e.pop3, [LAMP[0], 0, LAMP[2] - 0.5], 0.9);
      const w = T - e.pop3 - 0.55, y = w < 0 ? 5.2 : Math.max(0.12, 5.2 - 12 * w * w); if (T > e.pop3 + 0.3) { bx(L, [LAMP[0] + 0.62, y, LAMP[2] + 0.5], [0.34, 0.16, 0.62], "#F2F0EA", "cuir", [y > 0.2 ? w * 8 : 0, 0.6, 0], null, undefined, false); bx(L, [LAMP[0] + 0.62, y - 0.08, LAMP[2] + 0.5], [0.38, 0.06, 0.68], "#F25C46", "mat", [y > 0.2 ? w * 8 : 0, 0.6, 0], null, undefined, false); }
    }
    touffes(L, -3.55, 3, 0.2, 14, 14, T, "#8FA850", 0, 9);
  } else if (ou === "rueSoir") poussiere(L, T, { c: [0, 2.4, -1], s: [8, 5, 14] }, 26, "#FFE6C0", 0.7);
  else if (ou === "cuisine") {
    if (p === "porte") { const k = k01(T, e.porteO, e.porteF); rai(L, [PORTE_X, 3.2, CUI.z0 + 0.2], [PORTE_X + 1.1, 0.1, CUI.z0 + 3.4], 0.8, cam.pos, 0.3 * k); }
    if (p === "plats" || p === "decolle") { pluieAssiettes(L, T, e.ass4, [-0.25, 0, 2.05], 12, { r: 1.42, e: 0.045, ouvre: 0.6 }); pop(L, T, e.pop4, [-0.25, 0, 2.05]); }
    if (APRES_ENVOL.has(p)) { vapeur(L, [ASS_L[0], ASS_L[1] + 0.3, ASS_L[2]], p === "arret" ? e.c("arret") : T, cam.pos, { n: 5, h: 0.9, r: 0.3, force: 0.28 }); vapeur(L, [0.08, TAB.h + 0.55, TAB.p[2] - 0.1], T, cam.pos, { n: 5, h: 0.9, r: 0.34, force: 0.24 }); poussiere(L, T, { c: [0.2, 2.8, 0], s: [4.6, 3, 4] }, 22, "#FFD890", 0.8); }
    if (p === "soupe") { const s = k01(T, e.verse + 0.3, e.verse + 0.45) * (1 - k01(T, e.verse + 0.95, e.verse + 1.1)); if (s > 0) tube(L, [ASS_M[0], ASS_M[1] + 0.3, ASS_M[2] + 0.02], [ASS_M[0], ASS_M[1] + 0.08, ASS_M[2]], 0.12 * s, "#E88A3A", "lisse"); if (T > e.verse + 0.6) vapeur(L, [ASS_M[0], ASS_M[1] + 0.2, ASS_M[2]], T, cam.pos, { n: 6, h: 1.0, r: 0.34, force: 0.36 }); }
    if (p === "yeux" || p === "personne") { /* deux petites étoiles dans les yeux : dessinées par le visage (larmes) */ }
    if (["porte", "frigo", "dedans"].includes(p)) pq(L, [FEN.x + 0.8, 5.4, -15.5], [2.1, 2.1], texHalo(), { alpha: true, additif: true, opac: 0.9, brut: 1 });
    void posLeo; void HAUT;
  } else if (ou === "dessous") {
    if (p === "envers") onde(L, T, e.gong4, [0.12, 0.74, -1.3], cam, 1.3);
    if (p === "demitour") { const q = finFrot(F8(e)); poussiere(L, T, { c: [q[0], 0.3, q[2]], s: [2, 0.5, 1] }, 10, "#CFE0FF", 0.7); } void LS;
  } else if (ou === "tablee") {
    rai(L, [-DI.x, 3.6, 2.2], [-1.2, 0.8, 1.0], 0.9, cam.pos, 0.2); rai(L, [-DI.x, 3.6, -1.9], [-1.0, 0.9, -2.6], 0.9, cam.pos, 0.2); poussiere(L, T, { c: [0, 2.6, 0], s: [7, 4, 10] }, 34, "#FFE6B0", 0.8);
    if (p !== "fuite2") for (const z of [2.0, 0.4, -1.3]) vapeur(L, [0.02, DI.th + 0.3, z], p === "fige" ? e.c("fige") : T, cam.pos, { n: 4, h: 0.8, r: 0.3, force: 0.22 });
    if (p === "amours") onde(L, T, e.gong5, [0, 1.92, TM[2] + 0.55], cam, 1.7);
    if (p === "fige") { const u = T - e.c("fige") - 0.35; if (u > -0.2) { const y = Math.max(DI.th + 0.06, DI.th + 0.95 - 4 * Math.max(0, u) ** 2); sp(L, [-0.3, y, 1.7], [0.09, 0.09, 0.09], "#6AB04A", "lisse"); } }
    if (p === "fuite2") { const u = T - e.fuite14; CONV.forEach((q, i) => { const s = siegeDe(q), t = u - q.dt - 0.1; if (t < 0) return; const y = Math.max(DI.th + 0.06, 2.2 + 3.2 * t - 7 * t * t); cy(L, [q.s * 0.9 - q.s * 0.5 * t, y, s[2] + 0.4 * Math.sin(i * 2) * t], [0.045, 0.6, 0.045], "#D8DCE4", "metal", [t * 14, i, 0.4], null, undefined, false); bx(L, [q.s * 1.1, Math.max(0.05, 1.9 + 2.2 * t - 4 * t * t), s[2] - 0.4 * t], [0.5, 0.02, 0.5], i % 2 ? "#FFFFFF" : "#F6C8D0", "tissu", [t * 5, i, t * 4], null, undefined, false); }); for (let i = 0; i < 10; i++) { const a = alea(i * 3) * 6.28, t = Math.max(0, u - 0.3); sp(L, [DI.foyer[0] + 0.9 * t * Math.cos(a), 0.4 + 1.2 * t * alea(i), DI.foyer[2] + 0.7 + t * alea(i * 5)], [0.5 * Math.min(1, t * 3), 0.4 * Math.min(1, t * 3), 0.5 * Math.min(1, t * 3)], "#6A625E", "mat"); } }
  }
  return L;
}
