/** Ce qui bouge dans le lieu « cannes » : objets solides mobiles (`mobile`), puis eau, boue, mousse, météo, foule, ballon (`effets`), et la lumière. PUR. */
import { ECLAIRAGES, type Eclairage, type Lampe } from "../../../atelier/Scene";
import { eclats, gouttes, impacts, neige, pluie, poussiere, rai, touffes, vapeur, feuilles } from "../../../atelier/decors";
import { PIGEONS, oiseau, vie } from "../../../atelier/oiseaux";
import type { Donnees } from "../../../atelier/temps";
import { foule, gradins, photos } from "../../../ali/commun";
import { ballon, but, seau, tribunes, TERRAIN } from "../../commun";
import { texFoule } from "../../toile";
import { BANC, CUIS, HB, PALMIERS, PALMT, TEL, V, cadran, palmes, touche, tronconne } from "./decor";
import { H, K, deb, type Ou, type Seg } from "./coupe";
import { SEAU, TIR, VITRE4, XM, annees, balle1, balle2, balle5, balleB, balleBut, cases, caseF, epongeM, eponge2, eponge3, eponge4, eponge6, friteTenue, jongleur, long, platP, poseF, rang, seauBanc } from "./trajets";
import { croque } from "./jeu";
import { B, PI, alea, borne, bx, cy, k01, liste, m3, mel, pq, sp, tr, tube, type ListeO, type M4, type V3 } from "./outils";
import { texBande, texCalendrier } from "./toile";
import * as THREE from "three";

const BX = BANC[0];
// ------------------------------------------------------------------ Objets solides
export function mobile(d: Donnees, T: number, ou: string): ListeO {
  const L = liste(), s = H.seg(d, T);
  if (ou === "terrain") { const [a, b] = long(d, T); touche(L, a, b); if (s === "LAC-7") seau(L, seauBanc(d, T), T, 0.9); }
  if ((ou === "vestiaire" || ou === "miroir") && SEAU[s]) seau(L, SEAU[s], T, 0.95);
  if (ou === "salon") { const k = K(d), r = T < k.decroche ? 0.02 * Math.sin(T * 60) : 0; cadran(L, TEL, 0.1 + r, 0); }
  if (ou === "stade") { const k = K(d); but(L, T, TERRAIN.p, 1, s === "NAN-2" ? { t: k.filet, x: 2.55, y: 2.55, force: 1.25 } : undefined); }
  return L;
}

// ------------------------------------------------------------------ Frites, tartine
const bois2 = (L: ListeO, M: M4, r: number): void => { cy(L, [0, 0.03, 0], [2 * r, 0.08, 2 * r * 0.86], "#F6F2E8", "lisse", undefined, M, undefined, false); cy(L, [0, 0.075, 0], [2 * r + 0.06, 0.05, (2 * r + 0.06) * 0.86], "#3E7AB0", "lisse", undefined, M, undefined, false); cy(L, [0, 0.085, 0], [2 * r - 0.08, 0.05, (2 * r - 0.08) * 0.86], "#FBF8F0", "lisse", undefined, M, undefined, false); };
const OR = ["#F4C24A", "#ECB23A", "#F8D06A", "#E0A030"];
const frite = (L: ListeO, p: V3, r: V3, l: number, i: number, M: M4 | null = null): void => { B(L, p, [0.085, 0.085, l], OR[i % 4], "lisse", M, r); };
/** Montagne de frites sur son plat. */
function montagne(L: ListeO, p: V3): void {
  const M = tr(null, p, [0, 0.2, 0]); bois2(L, M, 0.76);
  for (let i = 0; i < 230; i++) { const u = alea(i * 3), h = 0.62 * (1 - Math.sqrt(1 - u)) * (0.75 + 0.35 * alea(i * 19)), r = 0.62 * (1 - h / 0.72) * Math.sqrt(0.15 + 0.85 * alea(i * 7)), a = alea(i * 5) * 6.28; frite(L, [r * Math.cos(a), 0.13 + h, 0.86 * r * Math.sin(a)], [(alea(i * 11) - 0.5) * 1.3, alea(i * 13) * 6.28, 0], 0.34 + 0.24 * alea(i * 17), i, M); }
}
const TR = ["#C8883E", "#FBEBC4"];
/** Tranche de pain de campagne : croûte et mie. */
const tranche = (L: ListeO, M: M4): void => { B(L, [0, 0, 0], [1.02, 0.13, 0.64], TR[0], "papier", M); B(L, [0, 0.012, 0], [0.92, 0.13, 0.54], TR[1], "papier", M); for (let i = 0; i < 9; i++) sp(L, [(alea(i) - 0.5) * 0.8, 0.078, (alea(i * 3) - 0.5) * 0.42], [0.06, 0.012, 0.05], "#E4CC98", "mat", undefined, M); };
function sandwich(L: ListeO, M: M4, mordu: number): void { tranche(L, tr(M, [0, -0.13, 0])); for (let i = 0; i < 9; i++) if (!(mordu && Math.abs(i - 4) < 2)) frite(L, [-0.38 + i * 0.095, 0, 0.03], [0, 0.04 * (i % 3), 0], 0.62, i, M); else frite(L, [-0.38 + i * 0.095, 0, 0.12], [0, 0.04 * (i % 3), 0], 0.4, i, M); tranche(L, tr(M, [0, 0.13, 0])); if (mordu) for (let i = 0; i < 5; i++) { sp(L, [-0.24 + i * 0.12, 0.14, -0.3], [0.17, 0.2, 0.2], "#FFF8E4", "mat", undefined, M); } }

// ------------------------------------------------------------------ Boue, mousse, eau
const TERRE = ["#5E4428", "#6E5032", "#4E3820", "#7A5A38"];
/** Flaques de boue du sol du vestiaire ; `garde(x, z)` 0..1 : ce qu'il en reste. */
function boue(L: ListeO, garde: (x: number, z: number) => number, n = 95): void {
  for (let i = 0; i < n; i++) { const x = (alea(i * 3) - 0.5) * 11.2, z = (alea(i * 5) - 0.5) * 8, k = garde(x, z); if (k < 0.12) continue; const e = (0.25 + 0.95 * alea(i * 7) ** 2) * k; cy(L, [x, 0.008 + 0.004 * (i % 4), z], [e, 0.03, e * (0.55 + 0.4 * alea(i * 9))], TERRE[i % 4], "lisse", [0, i, 0], null, undefined, false); if (i % 3 === 0) sp(L, [x + 0.2, 0.03, z], [0.24 * k, 0.1 * k, 0.2 * k], TERRE[(i + 1) % 4], "mat"); }
}
/** Empreinte de crampons. */
function trace(L: ListeO, x: number, z: number, ry: number, k = 1): void { const M = tr(null, [x, 0.014, z], [0, ry, 0], k); B(L, [0, 0, 0.1], [0.32, 0.025, 0.36], "#5E4428", "lisse", M); B(L, [0, 0, -0.24], [0.27, 0.025, 0.2], "#5E4428", "lisse", M); for (let i = 0; i < 6; i++) cy(L, [(i % 2 ? 0.09 : -0.09), 0.012, 0.22 - Math.floor(i / 2) * 0.22], [0.08, 0.02, 0.08], "#3E2C18", "lisse", undefined, M, undefined, false); }
/** Éclaboussures sur les murs carrelés et le banc. */
function murs(L: ListeO, k: number): void { for (let i = 0; i < 60 * k; i++) { const a = alea(i * 3), y = 0.15 + 1.5 * alea(i * 5) ** 1.6, e = 0.08 + 0.3 * alea(i * 7) ** 2; sp(L, i % 3 ? [(a - 0.5) * 11.6, y, -V.z + 0.04] : [V.x - 0.04, y, -4 + 4 * a], i % 3 ? [e, e * 1.2, 0.03] : [0.03, e * 1.2, e], TERRE[i % 4], "lisse"); if (i % 4 === 1) B(L, [(a - 0.5) * 11.6, y - 0.22, -V.z + 0.035], [0.035, 0.4, 0.02], TERRE[i % 4], "lisse"); } }
/** Mousse sous l'éponge : bulles qui restent en rond, et flocons qui volent au ralenti. */
function mousse(L: ListeO, T: number, p: V3, t0: number, o: { n?: number; r?: number; vole?: number } = {}): void {
  const n = o.n ?? 34, r = o.r ?? 0.62; for (let i = 0; i < n; i++) { const a = i * 2.4, q = r * Math.sqrt(alea(i * 3)), e = (0.07 + 0.15 * alea(i * 7)) * borne((T - t0) * 3 - alea(i)); if (e > 0.02) sp(L, [p[0] + q * Math.cos(a), 0.03 + e * 0.25, p[2] + 0.7 * q * Math.sin(a)], [e, e * 0.8, e], i % 5 ? "#FBFDFF" : "#DCEFFA", "lisse"); }
  for (let i = 0; i < (o.vole ?? 26); i++) { const per = 1.3 + alea(i * 5), u = ((T - t0) / per + alea(i * 11)) % 1; if (T < t0) continue; const a = i * 2.7, v = 0.55 + 0.9 * alea(i * 13), e = 0.025 + 0.05 * alea(i * 17); sp(L, [p[0] + v * u * Math.cos(a), 0.1 + 2.0 * u * (1 - u) * (0.4 + 0.8 * alea(i * 3)), p[2] + v * u * Math.sin(a)], [e, e, e], "#FFFFFF", "lum", undefined, null, 0.85 * Math.min(1, 6 * u * (1 - u))); }
}
/** Éclats de propre : petites étoiles à quatre branches sur le carrelage. */
function brille(L: ListeO, T: number, n: number, z: { x: number; z: number; l: number }): void { for (let i = 0; i < n; i++) { const u = (T * 0.8 + alea(i)) % 1, g = Math.floor(T * 0.8 + alea(i)) * 17 + i, k = Math.sin(PI * u) ** 3 * (0.12 + 0.2 * alea(i * 3)), p: V3 = [z.x + (alea(g) - 0.5) * z.l, 0.12, z.z + (alea(g * 3) - 0.5) * z.l]; if (k > 0.03) { B(L, p, [0.025, k * 1.8, 0.025], "#FFFFFF", "lum", null, undefined, 2.2); B(L, p, [k * 1.8, 0.025, 0.025], "#FFFFFF", "lum", null, undefined, 2.2); } } }
const mouette = (L: ListeO, T: number, i: number, c: V3, r: number): void => { const a = T * 0.5 + i * 2.1, M = tr(null, [c[0] + r * Math.cos(a), c[1] + 0.5 * Math.sin(T * 0.9 + i), c[2] + 0.6 * r * Math.sin(a)], [0, -a, 0]), b = 0.5 * Math.sin(T * 7 + i * 2); B(L, [0, 0, 0], [0.16, 0.15, 0.5], "#FFFFFF", "mat", M); for (const s of [-1, 1]) B(L, [s * 0.38, 0.14 * b + 0.05, 0], [0.66, 0.05, 0.24], "#F0F4F8", "mat", M, [0, 0, s * b]); B(L, [0, 0.02, 0.3], [0.07, 0.06, 0.13], "#F2A02E", "mat", M); };

// ------------------------------------------------------------------ Par plan
const FX: Record<Ou, (L: ListeO, d: Donnees, T: number, s: Seg, cam: { pos: V3; look: V3; fov: number }) => void> = {
  bord: (L, _d, T) => {
    PALMIERS.forEach(([x, z, h, g]) => palmes(L, cime(x, z, h, g), T, g, 0.12, 1.25));
    for (let i = 0; i < 4; i++) mouette(L, T, i, [-10 - i * 3, 5.4 + i * 0.9, -12 - i * 2], 5 + i);
    for (let i = 0; i < 46; i++) { const u = (T * 0.11 + alea(i)) % 1, k = Math.sin(PI * u); B(L, [-60 + 90 * alea(i * 3), -0.46, -16 - 40 * alea(i * 5) ** 2 + 1.4 * u], [(1 + 3 * alea(i * 7)) * k, 0.05, 0.12], "#FFFFFF", "mat"); }
    for (let i = 0; i < 14; i++) B(L, [-50 + i * 5.2, -0.5, -15.6 + 0.6 * Math.sin(T * 0.9 + i * 0.7)], [5.1, 0.06, 0.4], "#FFFFFF", "mat");
    const V0 = tr(null, [-26 + T % 100 * 0.02, -0.4, -34], [0, 0.6, 0.05 * Math.sin(T)]); B(L, [0, 0.3, 0], [1.2, 0.7, 4.2], "#FBF8F0", "lisse", V0); B(L, [0, 0.66, 0], [1.24, 0.12, 4.3], "#C8323A", "lisse", V0); tube(L, [-26, 0.2, -34], [-26, 7, -34], 0.12, "#8A6A48"); for (let i = 0; i < 8; i++) B(L, [0, 1.6 + i * 0.6, 0.1 + 0.5 * (8 - i) * 0.24], [0.06, 0.58, (8 - i) * 0.42], "#FFFFFF", "tissu", V0);
    feuilles(L, T, { c: [-3, 2, 0.4], s: [12, 4, 6] }, 7, ["#C8B46A", "#9AB05A"], 0.5);
  },
  chambre: (L, _d, T) => { poussiere(L, T, { c: [-0.6, 1.9, -0.6], s: [4, 2.6, 3.4] }, 60, "#FFF0D0", 1.2); rai(L, [-1.15, 2.7, -2.7], [-0.4, 0.2, 0.6], 0.9, [0, 2, 4], 0.22); },
  cuisine: (L, d, T, s, cam) => {
    const k = K(d), p = platP(d, T); montagne(L, p); vapeur(L, [p[0], p[1] + 0.75, p[2]], T, cam.pos, { n: 6, h: 1.1, r: 0.42, force: 0.28 }); vapeur(L, [2.55, 1.95, -2.8], T, cam.pos, { n: 5, h: 1.4, r: 0.5, force: 0.3 });
    if (T > k.plat && T < k.plat + 1.2) for (let i = 0; i < 6; i++) { const u = borne((T - k.plat) / 0.5), a = i * 1.1; frite(L, [p[0] + (0.7 + 0.35 * u) * Math.cos(a), p[1] + 0.05 + 1.3 * u * (1 - u), p[2] + 0.55 * Math.sin(a) + 0.2 * u], [0, a + 4 * u, 0], 0.4, i); }
    const S = CUIS.pain;
    if (s === "FRI-5") { const q = croque(d, T); sandwich(L, tr(null, q, [0.12, 0, 0]), T > k.jure - 0.1 ? 1 : 0); if (T > k.jure - 0.12) eclats(L, T, k.jure - 0.1, [q[0], 1.62, q[2] + 0.1], { n: 26, v: 1.5, dir: [0, 0.4, 0.8], c: [TR[0], TR[1], OR[0]], k: "mat", e: 0.07, sol: CUIS.h, plat: false }); }
    else {
      tranche(L, tr(null, [S[0], CUIS.h + 0.07, S[2]]));
      const fr = friteTenue(d, T); if (s === "FRI-4") for (let i = 0; i < 9; i++) if (T >= poseF(d, i)) frite(L, caseF(i), [0, 0.03 * ((i % 3) - 1), 0], 0.6, i); if (s === "FRI-4" && fr.i >= 0) frite(L, fr.p, [0, 0, 0], 0.6, fr.i);
      const f = s === "FRI-4" ? k01(T, k.pain - 0.34, k.pain - 0.04) : 0, g = s === "FRI-4" ? k01(T, k.pain - 0.62, k.pain - 0.36) : 0; const pose: V3 = m3(m3([S[0] - 1.0, CUIS.h + 0.07, S[2] + 0.5], [S[0] - 0.5, CUIS.h + 0.36, S[2] + 0.12], g), [S[0], CUIS.h + 0.3, S[2]], f); tranche(L, tr(null, pose, [0, 0, 0]));
    }
    if (s !== "FRI-2" || T > k.plat) pq(L, [2.9, 2.75, -3.23], [0.92, 1.1], texCalendrier("MERCREDI", "#C8323A", false), { r: [0, 0, 0.02], rug: 0.8 }); else pq(L, [2.9, 2.75, -3.23], [0.92, 1.1], texCalendrier("MERCREDI", "#C8323A", false), { rug: 0.8 });
    poussiere(L, T, { c: [0, 2.2, -1.5], s: [5, 2.6, 3] }, 40, "#FFF0D0", 1.1);
  },
  salon: (L, _d, T) => { poussiere(L, T, { c: [1, 2.2, -0.6], s: [9, 3, 2.8] }, 90, "#FFE8B8", 1.4); rai(L, [6, 3.0, 0.2], [2.6, 0.4, -1.2], 1.0, [2, 2, 4], 0.2); },
  terrain: (L, d, T, s, cam) => {
    const ven = s === "SUS-6" ? 1.1 : s === "SUS-5" ? 0.6 : 0.15; PALMT.forEach(([x, z, h, g]) => palmes(L, cime(x, z, h, g), T, g, ven, 1.25));
    const pub = { c: [31.5, 0.75, 0] as V3, ry: -PI / 2, rangs: 4, parRang: 30, energie: s.startsWith("SUS-") && s < "SUS-4" ? 0.4 : 0.15, nuit: 0.1, marche: 0.5, g: 5 }; if (s[0] === "S" ? s < "SUS-4" : s === "LAC-2") foule(L, T, pub);
    if (s === "SUS-1") { const b = balle1(d, T); ballon(L, b.p, b.rot); herbe(L, T, b.p, 0.5); }
    if (s === "SUS-2") { const b = balle2(d, T), t0 = K(d).choc; ballon(L, b.p, b.rot); eclats(L, T, t0 - 0.02, [0.45, 0.12, b.p[2] > 0 ? 3.2 : 3.0], { n: 46, v: 3.2, dir: [-0.5, 0.7, 0.4], c: ["#4E8A3E", "#5CA850", "#6E5032"], k: "mat", e: 0.13, plat: false }); }
    if (s === "SUS-3") eclats(L, T, K(d).rend + 0.02, [0.5, 0.05, 3.2], { n: 26, v: 2.4, dir: [-0.5, 0.7, 0.6], c: ["#4E8A3E", "#6E5032"], k: "mat", e: 0.1, plat: false });
    if (s === "SUS-3B") { const t0 = K(d).sifflet; for (let i = 0; i < 9; i++) { const u = (T - t0) * 3.2 - i * 0.12; if (u > 0 && u < 1 && Math.abs(i - 4) > 1) { const a = (i - 4) * 0.42; B(L, [0.1 + Math.sin(a) * (0.35 + 0.8 * u), 2.12 + 0.55 * Math.sin(i * 1.7) * u, 0.75 + 0.3 * u], [0.04, 0.04, 0.22 * (1 - u)], "#FFFFFF", "lum", null, [0, a, 0], 1.4); } } }
    if (s.startsWith("SUS-") && s >= "SUS-4") meteo(L, T, s, cam.pos);
    if (s === "LAC-1" || s === "LAC-4") { if (s === "LAC-1") pigeon(L, T, BX + 0.05, -0.05, 0.4); };
    if (s === "LAC-2") { const u = T - deb(d, "LAC-2"), z = -9 + 6.5 * u; ballon(L, [-2 + 2 * u, 0.3 + 1.6 * Math.abs(Math.sin(u * 1.9)), z], [u * 9, 0, 0]); }
    if (s === "LAC-3" || s === "LAC-4") { const [a] = long(d, T); for (let i = 1; i < 14; i++) { const z = -3.2 - i * 5.4; if (-z < a - 2) oiseau(L, tr(null, [BX + 0.05, HB, z], [0, 1.2 + 0.6 * Math.sin(i * 2), 0], 0.72), PIGEONS[i % 6], vie(T, i)); } touffes(L, BX + 1.8, -30, 1.2, 70, 60, T, "#5E9A46"); }
    if (s === "LAC-5") { const b = balle5(d, T); ballon(L, b.p, b.rot); }
  },
  vestiaire: (L, d, T, s, cam) => vest(L, d, T, s, cam.pos),
  miroir: (L, d, T, _s, cam) => { vest(L, d, T, "SEA-5", cam.pos); miroir(L, d, T); },
  tunnel: (L, d, T) => { const u = k01(T, deb(d, "DEB-2") + 0.4, deb(d, "DEB-2") + 2.3); poussiere(L, T, { c: [0, 1.9, -2], s: [4, 3.2, 12] }, 110, "#FFF2D8", 1.3 + u); for (let i = 0; i < 5; i++) { const x = -1.6 + i * 0.8; rai(L, [x, 3.4, 5], [x * 0.8, 0.2, -5], 0.5, [0, 2, 6], 0.035 + 0.045 * u); } },
  stade: (L, d, T, s) => {
    const T0 = ["#C8323A", "#F2F0EA", "#C8323A", "#F2C832", "#3E8A5A", "#4A4A54", "#2E4FA8"], gros = s === "DEB-3";
    tribunes(L, T, { teintes: T0, energie: s === "NAN-2" || s === "NAN-3" ? 0.95 : 0.5, nuit: 0.15, cotes: gros ? ["fond", "gauche", "dos"] : s === "NAN-2" ? ["dos", "gauche", "droite"] : s === "NAN-1" ? ["fond"] : ["dos", "gauche"], rangs: gros ? 4 : 5 });
    if (s === "NAN-1") { const b = balleB(d, T); ballon(L, b.p, b.rot); herbe(L, T, b.p, 0.6); }
    if (s === "NAN-2") { const b = balleBut(d, T), k = K(d); ballon(L, b.p, b.rot); eclats(L, T, k.tir, [TIR[0], 0.08, TIR[2] + 0.7], { n: 28, v: 3, dir: [0, 0.6, 0.6], c: ["#4E8A3E", "#6E5032"], k: "mat", e: 0.1, plat: false }); gouttes(L, T, k.filet, [2.55, 2.6, 41.8], { n: 40, v: 3, c: "#F4FAFF", e: 0.06, dir: [0, 0.3, 0.6] }); }
    if (s === "NAN-3") { ballon(L, [1.7, 0.3, 40.9], [0.3, 0.4, 0]); eclats(L, T, deb(d, "NAN-3") - 0.8, [-3, 9, 30], { n: 130, v: 5, c: ["#C8262E", "#F6F4EE", "#E8464E"], k: "papier", e: 0.24, temps: 0.35 }); }
    if (gros) { const L0 = { c: [0, 9, -46] as V3, s: [60, 9, 4] as V3 }; photos(L, T, L0, 5); }
  },
};
const cimes = new Map<string, V3>();
/** Sommet du palmier (même calcul que `tronc`). */
function cime(x: number, z: number, h: number, g: number): V3 { const c = `${x}|${z}`, o = cimes.get(c); if (o) return o; const a = alea(g) * 6.28, r = 0.35 + 0.5 * alea(g * 3), q: V3 = [x + Math.cos(a) * r, h, z + Math.sin(a) * r]; cimes.set(c, q); return q; }
/** Brins d'herbe et gouttes soulevés par le ballon. */
function herbe(L: ListeO, T: number, p: V3, k: number): void { for (let i = 0; i < 12; i++) { const u = (T * 3 + alea(i)) % 1; B(L, [p[0] + (alea(i * 3) - 0.5) * 0.7, 0.05 + k * 2 * u * (1 - u), p[2] - 0.3 - 0.9 * u], [0.04, 0.09, 0.03], i % 2 ? "#6EBE5A" : "#4E8A3E", "mat", null, [i + T * 6, i, 0]); } }
function pigeon(L: ListeO, T: number, x: number, z: number, g: number, ry = 1.4): void { oiseau(L, tr(null, [x, HB, z], [0, ry, 0], 0.62), PIGEONS[0], vie(T, g * 10)); }
/** Les trois météos du banc. */
function meteo(L: ListeO, T: number, s: Seg, cam: V3): void {
  const loin = Math.max(3, cam[0] - BX - 2.6), m: V3 = [BX - 5 + (loin + 5) / 2, 3.2, 0], l: V3 = [loin + 5, 8, 16];
  if (s === "SUS-4") { pigeon(L, T, BX + 0.05, -1.25, 1); poussiere(L, T, { c: [BX + 2, 1.8, 0], s: [6, 3, 6] }, 40, "#FFF4D8", 1); }
  if (s === "SUS-5") { pluie(L, T, { c: m, s: l }, 420, "#DCEAFF", 0.16, 14); impacts(L, T, { c: [m[0], 0.02, m[2]], s: [l[0], 0, 12] }, 60); impacts(L, T, { c: [BX, HB, 0], s: [0.7, 0, 3.4] }, 14); for (let i = 0; i < 7; i++) cy(L, [BX + 1.5 + 3 * alea(i), 0.02, -3 + 6 * alea(i * 3)], [1.4 * alea(i * 5) + 0.5, 0.02, 0.8 * alea(i * 7) + 0.4], "#9AB4CC", "lisse", undefined, null, undefined, false); pigeon(L, T, BX + 0.05, -0.95, 2); }
  if (s === "SUS-6") { neige(L, T * 2.2, { c: m, s: [l[0], 9, 22] }, 700, 1.7); B(L, [BX + 8.6, 0.02, 0], [22, 0.05, 26], "#EEF4FC", "neige"); for (let i = 0; i < 60; i++) { const x = BX - 3 + 22 * alea(i * 3), z = -11 + 22 * alea(i * 5); cy(L, [x, 0.015, z], [1.2 + 2.2 * alea(i), 0.05, 0.8 + 1.8 * alea(i * 7)], "#F6FAFF", "neige", undefined, null, undefined, false); } for (let i = 0; i < 6; i++) B(L, [BX + 0.04, HB + 0.03, -1.6 + i * 0.32 + (i > 2 ? 1.6 : 0)], [0.7, 0.07, 0.34], "#FFFFFF", "neige"); pigeon(L, T, BX + 0.05, -0.78, 3); sp(L, [BX + 0.05, HB + 0.72, -0.78], [0.3, 0.1, 0.3], "#FFFFFF", "neige"); }
}
/** Le vestiaire : boue, traces, mousse, vapeur, étiquette, calendrier. */
function vest(L: ListeO, d: Donnees, T: number, s: Seg, cam: V3): void {
  const k = K(d); pq(L, [0.5, 2.03, -V.z + 0.06], [1.02, 0.34], texBande("YAZID"), { rug: 0.9, r: [0, 0, -0.03] }); B(L, [0.5, 2.03, -V.z + 0.02], [1.08, 0.4, 0.03], "#B07A46", "bois");
  if (s === "ARR-2") { poussiere(L, T, { c: [0, 2, -2], s: [8, 3, 4] }, 60, "#FFF0D0", 1.1); boue(L, () => 0.6, 26); return; }
  if (s !== "DEB-1") { poussiere(L, T, { c: [2.4, 1.8, 0.4], s: [7, 3.2, 6] }, 90, "#FFD8A0", 1.5); vapeur(L, [-4.6, 0.6, -3], T, cam, { n: 5, h: 2.4, r: 1.0, force: 0.16 }); }
  if (s === "SEA-1") { boue(L, () => 1, 150); murs(L, 1); for (let i = 0; i < 22; i++) trace(L, 4.6 - i * 0.44 + 0.3 * alea(i), 1.9 * Math.sin(i * 1.9), -1.2 + 0.8 * alea(i * 3)); linge(L); }
  if (s === "SEA-2") { const e = eponge2(d, T), f = k01(T, k.frotte, k.frotte + 0.7); boue(L, (x, z) => 1 - (0.9 + 0.1 * f) * k01(1.35 - Math.hypot(x - 0.1, (z - 1.1) * 1.15), 0, 0.4) * (0.35 + 0.65 * f), 150); murs(L, 1); if (T > k.frotte - 0.05) mousse(L, T, [0.12, 0, 1.05], k.frotte, { n: 46, r: 0.78, vole: 40 }); gouttes(L, T, k.eponge, [e[0], Math.max(0.5, e[1]), e[2]], { n: 26, v: 1.6, dir: [0, 0.8, 0.1], e: 0.06, duree: 0.7 }); if (T > k.eponge && T < k.frotte + 0.1) for (let i = 0; i < 5; i++) { const u = (T * 4 + i * 0.2) % 1; sp(L, [e[0] + 0.04 * Math.sin(i * 3), e[1] - 0.1 - 0.5 * u * u, e[2]], [0.05, 0.1, 0.05], "#A8D8F0", "lisse"); } linge(L); }
  if (s === "SEA-3") { const e = eponge3(d, T), a = deb(d, "SEA-3"); boue(L, (x, z) => (Math.hypot(x, z - 0.6) < 2.6 ? 0 : 0.7), 80); mousse(L, T, [-0.05, 0, 0.5], a - 1, { n: 34, r: 0.6, vole: 12 }); void e; for (let i = 0; i < 9; i++) { const x = -0.9 + i * 0.72, t0 = a - 0.45 + (x + 1.6) / 3.3; if (T > t0) trace(L, x, 2.05 + (i % 2 ? 0.13 : -0.13), PI / 2, Math.min(1, 0.6 + (T - t0) * 5)); } brille(L, T, 5, { x: 0, z: 0.4, l: 3 }); }
  if (s === "SEA-4") annee(L, d, T);
  if (s === "SEA-5") { boue(L, () => 0.9, 90); murs(L, 0.6); }
  if (s === "SEA-6") { boue(L, (x, z) => (Math.hypot(x, z) > 3 ? 0.5 : 0), 60); mousse(L, T, [-0.08, 0, 0.98], deb(d, "SEA-6") - 1.5, { n: 60, r: 0.85, vole: 34 }); const e = eponge6(T); void e; brille(L, T, 7, { x: 0, z: -1.6, l: 5 }); }
  if (s === "DEB-1") { const j = jongleur(T); ballon(L, j.b, j.rot); sp(L, [j.b[0], 0.012, j.b[2]], [0.44, 0.012, 0.44], "#8AA0A4", "mat"); brille(L, T, 16, { x: 0, z: 0.4, l: 6 }); poussiere(L, T, { c: [0, 1.8, 0], s: [9, 3, 6] }, 60, "#FFFFFF", 1.4); }
}
/** Serviettes et chaussettes par terre. */
function linge(L: ListeO): void { for (let i = 0; i < 9; i++) { const x = -4 + 8.4 * alea(i * 3), z = -2.9 + 1.2 * alea(i * 5), M = tr(null, [x, 0.07, z], [0, i, 0]); B(L, [0, 0, 0], [0.7, 0.12, 0.4], ["#C8262E", "#F2EEE4", "#8E9298"][i % 3], "laine", M, [0.1, 0, 0.12]); B(L, [0.18, 0.08, 0.06], [0.36, 0.12, 0.3], ["#A81E26", "#DAD4C6", "#767A80"][i % 3], "laine", M, [0.2, 0.7, 0]); } }
const MOIS = ["SEPTEMBRE", "OCTOBRE", "NOVEMBRE", "JANVIER", "MARS", "AVRIL", "MAI", "AOÛT"];
/** SEA-4 : les pages du calendrier s'envolent, l'éponge balaie l'objectif. */
function annee(L: ListeO, d: Donnees, T: number): void {
  const a = deb(d, "SEA-4"), u = T - a, per = 0.22, n = Math.floor(u / per), C: V3 = [-1.62, 2.55, -1.5];
  tube(L, [C[0], 0, C[2] - 0.08], [C[0], 3.6, C[2] - 0.08], 0.09, "#8A9298", "metal"); B(L, [C[0], C[1], C[2] - 0.05], [1.62, 1.94, 0.06], "#7A5232", "bois"); pq(L, C, [1.5, 1.8], texCalendrier(MOIS[(n + 1) % 8]), { rug: 0.8 });
  for (let i = Math.max(0, n - 5); i <= n; i++) { const v = u - i * per; if (v < 0) continue; const q: V3 = [C[0] + 1.1 * v + 0.3 * Math.sin(v * 5 + i), C[1] + 1.7 * v - 1.9 * v * v, C[2] + 0.04 + 2.6 * v]; if (q[2] < 1.9 && q[1] > 0.1) pq(L, q, [1.5, 1.8], texCalendrier(MOIS[i % 8]), { r: [-1.6 * v, 0.9 * v * (i % 2 ? 1 : -1), 0.8 * v], rug: 0.8 }); }
  const e = eponge4(d, T); for (const t of annees(d)) { const w = (T - t) / 0.15; if (Math.abs(w) < 1.35) for (let i = 0; i < 90; i++) { const x = 1.9 * w * 1.1 + (alea(i * 3) - 0.5) * 0.95, y = 1.95 + (alea(i * 5) - 0.5) * 1.9, r = 0.12 + 0.3 * alea(i * 7); sp(L, [x, y, VITRE4 + 0.02], [r, r, 0.08], i % 6 ? "#FBFDFF" : "#DCEFFA", "lisse"); } }
  for (let i = 0; i < 26; i++) { const r = 0.06 + 0.13 * alea(i * 7); sp(L, [e[0] + (alea(i * 3) - 0.5) * 0.75, e[1] - 0.1 + (alea(i * 5) - 0.5) * 0.5, VITRE4 + 0.02], [r, r, 0.06], "#FBFDFF", "lisse"); }
  for (let i = 0; i < 10; i++) { const v = (T * 0.7 + alea(i)) % 1; sp(L, [-0.9 + 1.5 * alea(i * 3), 1.5 - 1.1 * v, VITRE4 + 0.02], [0.05, 0.13, 0.04], "#CFE8F6", "lisse"); }
  boue(L, () => 0.3 - 0.1 * rang(d, T), 40); brille(L, T, 5, { x: 0, z: -1.5, l: 5 });
}
/** SPECTACULAIRE : la boue du miroir se détache, et derrière, l'avenir. */
function miroir(L: ListeO, d: Donnees, T: number): void {
  const a = deb(d, "SEA-5"), u = T - a, C = cases();
  for (const c of C) { const v = u - c.t; if (v < 0) { const e = 0.135 + 0.03 * alea(c.g), g = v > -0.1 ? 1 : 0; B(L, [XM + 0.012 * alea(c.g * 3), c.y, c.z], [0.035 + 0.03 * alea(c.g * 5), e, e], g ? "#8A6A44" : TERRE[Math.floor(alea(c.g * 7) * 4)], "lisse"); } else if (v < 0.75 && c.g % 2 === 0) { const y = c.y - 5.2 * v * v - 0.25 * v; if (y > 0.03) B(L, [XM + 0.05 + 0.5 * v * alea(c.g), y, c.z + 0.12 * v * (alea(c.g * 3) - 0.5)], [0.05, 0.11 * (1 - 0.6 * v), 0.1 * (1 - 0.6 * v)], TERRE[c.g % 4], "lisse", null, [v * 6, 0, 0]); } }
  // mousse au ras de la trace, coulures, flocons au ralenti
  for (let i = 0; i < 46; i++) { const t0 = i * 0.034, w = u - t0; if (w < 0 || w > 1.6) continue; const [z, y] = epongeM(t0), g = alea(i * 3) * 6.28, r = 0.2 + 0.1 * alea(i), e = (0.08 + 0.15 * alea(i * 7)) * (1 - w / 1.6); sp(L, [XM + 0.03, y + r * Math.sin(g) - 0.3 * w * w, z + r * Math.cos(g)], [0.06, e, e], "#FBFDFF", "lisse"); }
  const [z, y] = epongeM(u); for (let i = 0; i < 44; i++) { const per = 1.2 + alea(i * 5), v = (u / per + alea(i * 11)) % 1, r = 0.3 + 1.0 * alea(i * 13), g = i * 2.4, e = 0.05 + 0.08 * alea(i * 17); if (u > 0.1) sp(L, [XM + 0.2 + 1.5 * v * alea(i * 3), y + r * v * Math.sin(g) + 0.5 * v - 0.9 * v * v, z + r * v * Math.cos(g)], [e, e, e], "#FFFFFF", "lum", undefined, null, 1.0 * Math.min(1, 6 * v * (1 - v))); }
  gouttes(L, T, a + 0.05, [XM + 0.2, 2.1, 0.5], { n: 46, v: 2.0, dir: [0.7, 0.5, 0], e: 0.07, duree: 1.5 });
  // de l'autre côté : le stade plein
  const F0 = { c: [-14.5, 0.5, 0] as V3, ry: PI / 2, rangs: 6, parRang: 30, energie: 0.95, nuit: 0.05, marche: 0.62, pas: 1.0, teintes: ["#2448B0", "#F6F4EE", "#D8323A", "#2448B0", "#F6F4EE"], g: 3 }; gradins(L, F0, "#5A6484", "beton"); foule(L, T, F0);
  const M = tr(null, F0.c, [0, F0.ry, 0]); for (let e = 0; e < 2; e++) for (let i = -2; i <= 2; i++) pq(L, [i * 9.6, 6.3 + e * 6.2, -8.3 - e * 5.4 + 0.12 * Math.sin(T * 3.4 + i)], [9.6, 7], texFoule((i + 3 + e * 5) % 4, F0.teintes, 0.05), { r: [-0.72, 0, 0], M });
  for (let i = 0; i < 70; i++) { const v = (T * 0.16 + alea(i)) % 1; B(L, [-7.8 - 5 * alea(i * 3), 6.5 - 6.5 * v, -5 + 10 * alea(i * 5) + 0.3 * Math.sin(T * 2 + i)], [0.13, 0.03, 0.18], ["#2E5AE0", "#FFFFFF", "#E8323E"][i % 3], "papier", null, [T * 3 + i, i, T * 2]); }
  photos(L, T, { c: [-15, 4, 0], s: [2, 5, 24] }, 9);
}
export function effets(d: Donnees, T: number, cam: { pos: V3; look: V3; fov: number }, ou: string): ListeO { const L = liste(); FX[ou as Ou]?.(L, d, T, H.seg(d, T), cam); return ou === "miroir" ? tronconne(L) : L; }

// ------------------------------------------------------------------ Lumière
const l = (p: V3, c: string, i: number, dd = 14): Lampe => ({ p, c, i, dd });
const { jour, soir, nuit, interieur, gris } = ECLAIRAGES;
export function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const s = H.seg(d, T);
  switch (ou as Ou) {
    case "bord": return { ...jour, ciel: { ...jour.ciel, nuages: 0.25 }, soleil: { dir: [0.75, 0.62, 0.3], c: "#FFE8C0", i: 2.7, ombre: 0.7 }, appoint: ["#FFF2E0", 0.2] };
    case "chambre": return { ...interieur, hemi: ["#FFF0DC", "#B08A62", 0.72], soleil: { dir: [-0.35, 0.6, -0.8], c: "#FFE2B4", i: 1.8, ombre: 0.6 }, appoint: ["#FFEBD4", 0.2], lampes: [l([-2.2, 2.5, 1.7], "#FFE8CC", 4.5, 8), l([0.5, 2.7, 0.2], "#FFD8A0", 3.4, 8), l([2.0, 2.8, 0.9], "#FFE4C4", 3.2, 8)] };
    case "cuisine": return { ...interieur, hemi: ["#FFF2DC", "#B8946A", 0.8], soleil: { dir: [0.35, 0.7, -0.6], c: "#FFE8C0", i: 1.5, ombre: 0.6 }, appoint: ["#FFF0DE", 0.2], lampes: [l([0.1, 3.0, 0.4], "#FFDCA8", 5, 9), l([-1.6, 2.7, 1.9], "#FFEEDC", 6, 9), l([2.6, 2.7, 1.2], "#FFE0B8", 5, 9)] };
    case "salon": return { ...interieur, hemi: ["#FFF0D8", "#A8845E", 0.72], soleil: { dir: [0.85, 0.42, 0.35], c: "#FFD8A0", i: 1.9, ombre: 0.6 }, appoint: ["#FFEBD4", 0.2], lampes: [l([2.6, 2.9, 1.4], "#FFE8CC", 6, 9), l([-2, 2.9, 1.2], "#FFE4C0", 6, 10), l([5.2, 2.6, 0.6], "#FFD090", 5, 8)] };
    case "terrain":
      if (s === "SUS-5") return { ...gris, hemi: ["#A8BCD4", "#6E7A84", 0.85], soleil: { dir: [0.85, 0.5, 0.3], c: "#DCE6F4", i: 1.25, ombre: 0.35 }, appoint: ["#FFF0E0", 0.34], lampes: [l([BX + 2.6, 2.3, 1.1], "#FFE6CC", 9, 9)] };
      if (s === "SUS-6") return { ...nuit, ciel: { ...soir.ciel, zen: "#3E4A78", mil: "#7A86B0", hor: "#C0C4DC", disque: 0 }, hemi: ["#9AAAD8", "#6E7494", 0.95], soleil: { dir: [0.5, 0.6, 0.4], c: "#C8D4FF", i: 1.4, ombre: 0.45 }, appoint: ["#FFECD8", 0.3], envI: 0.45, lampes: [l([BX + 2.6, 2.5, 1.0], "#FFD8A0", 22, 11)] };
      return { ...jour, soleil: { dir: s.startsWith("LAC") ? [0.55, 0.62, 0.55] : [0.45, 0.8, 0.55], c: "#FFEFD0", i: 2.5, ombre: 0.72 }, appoint: ["#FFF4E6", 0.17] };
    case "vestiaire": {
      if (s === "ARR-2") return { ...interieur, hemi: ["#EEF4F2", "#9AA09A", 0.7], soleil: { dir: [0.85, 0.5, 0.25], c: "#FFE8C4", i: 1.6, ombre: 0.6 }, appoint: ["#FFF2E6", 0.2], lampes: [l([1.6, 3.4, -1.4], "#FFF4E4", 8, 10), l([-3, 3.6, -1], "#F0F6FF", 7, 10)] };
      if (s === "DEB-1") return { ...interieur, hemi: ["#F4FAFC", "#C8D4D4", 1.0], soleil: { dir: [0.85, 0.5, 0.25], c: "#FFF0D0", i: 2.4, ombre: 0.55 }, appoint: ["#FFF6EA", 0.22], lampes: [l([1.8, 3.6, 2.6], "#FFF4E4", 13, 14), l([-3, 3.6, -1], "#F0F8FF", 12, 12), l([3.5, 3.2, -2], "#FFE8C0", 9, 12)] };
      const p = s === "SEA-6" || s === "SEA-3" || s === "SEA-4" ? 0.62 : 0.44;
      return { ...interieur, hemi: ["#C4C8D8", "#6E6250", p], soleil: { dir: [0.9, 0.36, 0.3], c: "#FFB46A", i: 2.6, ombre: 0.75 }, appoint: ["#FFE4C8", 0.2], lampes: [l([5.4, 2.6, 1.6], "#FFAE62", 26, 12), l([3.8, 3.4, -2.4], "#FFC080", 12, 11), l(s === "SEA-1" ? [0.6, 2.4, 2.9] : s === "SEA-4" ? [-1.4, 2.9, 2.6] : [-1.5, 2.5, 2.9], "#FFE0C0", s === "SEA-4" ? 7 : 8, 9), l([-4.2, 3.4, -1.4], "#8AA8D8", 6, 9)] };
    }
    case "miroir": return { ...jour, ciel: { ...jour.ciel, zen: "#2E62C8" }, hemi: ["#B8C4DC", "#7A6A58", 0.5], envI: 0.4, soleil: { dir: [-0.15, 0.85, 0.35], c: "#FFF4DC", i: 2.6, ombre: 0.7 }, appoint: ["#FFE8D0", 0.12], lampes: [l([-5.0, 2.9, -1.5], "#FFF4E4", 5.5 * k01(T, deb(d, "SEA-5") + 0.2, deb(d, "SEA-5") + 1.0) + 1.5, 6), l([-3.4, 3.2, 1.8], "#FFB068", 8, 9), l([-8.0, 3.6, 2.2], "#FFFFFF", 14, 9), l([4, 3, 0], "#FFA858", 10, 12)] };
    case "tunnel": { const u = k01(T, deb(d, "DEB-2") + 0.3, deb(d, "DEB-2") + 2.2); return { ...interieur, hemi: ["#D8E0EC", "#8A8480", 0.44 + 0.08 * u], soleil: { dir: [0.35, 0.45, 0.85], c: "#FFF2D8", i: 1.2 + 0.7 * u, ombre: 0.5 }, appoint: ["#FFF0E0", 0.14], lampes: [l([0, 3.3, -8.4], "#FFF0D8", 9, 9), l([0, 3.3, -2.8], "#FFF0D8", 8, 9), l([0.2, 2.6, 5.4], "#FFFFFF", 6 + 9 * u, 14)] }; }
    default: return { ...jour, ciel: { ...jour.ciel, nuages: 0.2 }, soleil: { dir: s === "NAN-3" ? [0.5, 0.75, 0.75] : s === "NAN-2" ? [0.4, 0.75, 0.6] : [0.5, 0.8, 0.5], c: "#FFF0D2", i: 2.5, ombre: 0.7 }, appoint: ["#FFF6EA", 0.17] };
  }
}
void THREE; void bx; void mel;
