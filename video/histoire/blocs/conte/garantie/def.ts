/** « Garantie » — définition du monde : lieux, gens, objets, effets (bips, sac vidé, rideau de lanières, vapeur de trois heures du matin, cri, dérapage), lumière. */
import { PI, alea, borne, fen, k01, lisse, mel, pt, sursaut, tr, type M4, type V3 } from "../fleurs/poses";
import { eclats, gouttes, neige, poussiere, vapeur } from "../atelier/decors";
import { bx, cy, liste, pq, sp, tube, type ListeO } from "../atelier/dessin";
import { texHalo, texPanneau } from "../atelier/toile";
import type { DefMonde } from "../atelier/Scene";
import { P8, acteurs, chaussette, panierPerdu } from "./acteurs";
import { E, H, HC, K10, LIT_H, PARF8, TAPIS, YB, lieuDe, type Donnees } from "./histoire";
import { CADRES8, REVEIL, decor, lumiere, mobile } from "./lieux";
import { buee, etiquette, paquet } from "./objets";
import { texBandeau, texCoeur, texHeure, texLueur, texPromo, texTing } from "./toile";

type Cam = { pos: V3; look: V3; fov: number };
const N = false as const;
const de = (d: Donnees, T: number, id: string) => acteurs(d, T).find((a) => a.id === id);
/** plaque tournée vers la caméra */
const face = (p: V3, cam: Cam): M4 => { const dx = cam.pos[0] - p[0], dy = cam.pos[1] - p[1], dz = cam.pos[2] - p[2]; return tr(null, p, [-Math.atan2(dy, Math.hypot(dx, dz)), Math.atan2(dx, dz), 0], 1, "YXZ"); };
const op = (k: number) => Math.round(borne(k) * 20) / 20;
function ting(L: ListeO, p: V3, cam: Cam, k: number, e: number, a: number, c = "#FFFFFF"): void { if (k < 0.04) return; const M = tr(face(p, cam), [0, 0, 0.06], [0, 0, a]); pq(L, [0, 0, 0], [e * k, e * k], texTing(c), { M, alpha: true, brut: 1.6 }); pq(L, [0, 0, -0.01], [e * k * 1.3, e * k * 1.3], texHalo(), { M, alpha: true, additif: true, opac: op(0.5 * k), brut: 1 }); }
/** petits traits de choc autour d'un point */
function choc(L: ListeO, p: V3, cam: Cam, T: number, t0: number, r: number, c = "#FFFFFF", n = 9): void { const u = (T - t0) / 0.24; if (u < 0 || u > 1) return; const M = face(p, cam); for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI + 0.2, q = r * (0.7 + 0.8 * lisse(u)); bx(L, [Math.cos(a) * q, Math.sin(a) * q, 0.05], [r * 0.5 * (1 - u) + 0.01, 0.045, 0.012], c, "lum", [0, 0, a], M, 1.5, N); } }
/** ce qui tombe du sac : paquets, canettes, manette, pizza, banane… */
const BAZAR: Array<[number, number, number]> = [[1.02, -0.16, 0], [1.38, 0.02, 1], [0.92, 0.2, 2], [1.62, 0.22, 3], [1.2, 0.3, 4], [1.48, -0.26, 5], [0.98, 0.02, 6], [1.3, -0.08, 7], [1.72, -0.06, 8], [1.12, 0.14, 1]];
function bazar(L: ListeO, T: number, t0: number): void {
  BAZAR.forEach(([x, z, k], i) => {
    const u = T - t0 - i * 0.055; if (u < 0) return; const tc = 0.32, f = Math.min(1, u / tc), reb = u > tc ? 0.16 * Math.exp(-(u - tc) / 0.1) * Math.abs(Math.sin((u - tc) * 19)) : 0, y = mel(1.7, HC + 0.08 + 0.1 * (i > 6 ? 1 : 0), f * f) + reb, w = (1 - f) * 7 + i * 1.3;
    const M = tr(null, [mel(0.94, x - 0.12, f), y, mel(-0.24, z, f)], [w * 0.6 * (1 - f), i * 1.1, w * (1 - f)]);
    if (k === 0) { bx(L, [0, 0.06, 0], [0.4, 0.5, 0.18], "#FFC81E", "lisse", [PI / 2 - 0.2, 0, 0], M, undefined, N); bx(L, [0, 0.16, 0], [0.24, 0.22, 0.02], "#E83A2A", "lisse", [PI / 2 - 0.2, 0, 0], M, undefined, N); }
    else if (k === 1) { cy(L, [0, 0.05, 0], [0.19, 0.34, 0.19], i ? "#2EC8E8" : "#F03A4A", "metal", [0, 0, 1.5], M, undefined, N); }
    else if (k === 2) { bx(L, [0, 0.04, 0], [0.42, 0.11, 0.24], "#2A2C3A", "lisse", undefined, M, undefined, N); for (const s of [-1, 1]) { bx(L, [s * 0.18, 0.02, 0.1], [0.12, 0.11, 0.2], "#2A2C3A", "lisse", [0, s * 0.3, 0], M, undefined, N); sp(L, [s * 0.11, 0.11, 0.02], [0.09, 0.05, 0.09], s > 0 ? "#F03A4A" : "#3AC8F0", "lisse", undefined, M); } }
    else if (k === 3 || k === 7) chaussette(L, tr(M, [0, 0.06, 0], [PI / 2, 0, 0.4]), 0.8, k === 3 ? "#8AD0F0" : "#F4F0E0");
    else if (k === 4) { bx(L, [0, 0.02, 0], [0.5, 0.05, 0.5], "#F0B85A", "papier", [0, 0.8, 0], M, undefined, N); for (let j = 0; j < 4; j++) cy(L, [0.14 * Math.cos(j * 1.7), 0.05, 0.14 * Math.sin(j * 1.7)], [0.13, 0.03, 0.13], "#D8301E", "lisse", undefined, M, undefined, N); }
    else if (k === 5) { for (let j = 0; j < 4; j++) bx(L, [-0.15 + j * 0.1, 0.05 + 0.03 * Math.sin(j), 0.03 * (j - 1.5) ** 2 * 0.4], [0.12, 0.09, 0.1], j === 0 || j === 3 ? "#7A5A2A" : "#D8B83A", "mat", [0, 0.4 * (j - 1.5), 0], M, undefined, N); }
    else if (k === 6) sp(L, [0, 0.06, 0], [0.22, 0.2, 0.22], "#F4F4F0", "papier", undefined, M);
    else { bx(L, [0, 0.05, 0], [0.34, 0.12, 0.26], "#8A5AC0", "tissu", undefined, M, undefined, N); }
  });
}
/** rideau de lanières : s'écarte quand le modèle parfait passe */
function lanieres(L: ListeO, T: number, zp: number): void { const z0 = TAPIS.z0 - 0.1, o = Math.exp(-(((zp - z0) / 0.9) ** 2)) + (zp > z0 ? 0.35 * Math.exp(-(zp - z0) / 2.2) * Math.sin(T * 9) : 0); for (let i = 0; i < 9; i++) { const u = -0.72 + i * 0.18, ec = Math.sign(u || 0.5) * 0.3 * Math.max(0, o) * (1 - Math.abs(u)); bx(L, [TAPIS.x + u + ec, 2.35, z0 + 0.5 * o * (1 - 0.8 * Math.abs(u))], [0.16, 3.0, 0.02], i % 2 ? "#FF8AC0" : "#FFFFFF", "lisse", [-0.42 * o * (1 - 0.8 * Math.abs(u)), 0, 0.03 * Math.sin(T * 3 + i)], null, undefined, N); } }

export const DEF: DefMonde<Donnees> = {
  lieu: lieuDe, fixe: (ou) => decor(ou), acteurs, mobile,
  effets: (d, T, cam, ou) => {
    const L = liste(), e = E(d), p = H.seg(d, T);
    if (ou === "retours" || ou === "matin") {
      poussiere(L, T, { c: [0, 3.4, -4], s: [9, 4, 8] }, 18, "#FFFFFF", 0.7);
      lanieres(L, T, de(d, T, "parfait") && (p === "s5p4" || p === "s6p1") ? de(d, T, "parfait")!.p[2] : -9);
    }
    // le panier que la cliente a lancé en l'air reste par terre toute la soirée
    if (ou === "retours") panierPerdu(L, d, T);
    // panneau de couloir, à gauche de la caisse (il n'entre que dans ce plan serré sur la vendeuse)
    if (p === "s2p1") { const X = -2.98, Y = 3.86, Z = -2.6, b = 0.03 * Math.sin(T * 1.3), M = tr(null, [X, Y + 0.45, Z], [0.02 * Math.sin(T * 1.7), 0, b]); for (const s of [-1, 1]) tube(L, pt(M, [s * 0.7, -0.1, 0]), [X + s * 0.7, 6.6, Z], 0.04, "#8A92A4", "metal"); bx(L, [0, -0.45, 0], [1.86, 0.7, 0.1], "#FFD21E", "lisse", undefined, M, undefined, N); pq(L, [0, -0.45, 0.056], [1.78, 0.62], texPanneau({ lignes: ["RETOUR", "DES MARIS →"], fond: "#FFD21E", encre: "#1A1C24", bord: "#1A1C24", ratio: 0.35, neuf: true }), { M }); }
    if (p === "s2p1") { const v = de(d, T, "vendeuse"); if (v) { const b = pt(v.sq.tete, [0, 0.15, 0.6]); choc(L, b, cam, T, e.c("s2p1") + 0.02, 0.24, "#FF8AC0", 10); eclats(L, T, e.c("s2p1"), b, { n: 12, v: 1.8, c: ["#FF8AC0", "#FFB0D8"], k: "lisse", e: 0.08 }); } }
    if (p === "s2p2") { choc(L, [0.74, HC + 0.06, -0.1], cam, T, e.plaque, 0.4, "#FFFFFF", 12); eclats(L, T, e.plaque, [0.74, HC + 0.05, -0.1], { n: 14, v: 1.6, c: ["#FFFFFF", "#E8E4DA"], k: "papier", e: 0.09, sol: HC }); }
    if (p === "s3p2") {
      bazar(L, T, e.vide);
      if (T > e.chaussette - 0.1) { const m = de(d, T, "mere"); if (m) { const h = pt((m.sq as unknown as { coudeD: M4 }).coudeD, [0, -0.5, 0]); for (let i = 0; i < 5; i++) { const u = (T * 0.9 + i / 5) % 1, x = h[0] - 0.05 + 0.18 * Math.sin(T * 4 + i * 2), y = h[1] - 0.5 + 0.9 * u, M = face([x, y, h[2] + 0.25], cam); for (let k = 0; k < 4; k++) bx(L, [0.06 * Math.sin(k * 1.9 + T * 8), k * 0.075, 0], [0.05, 0.09, 0.012], "#9AE03A", "lum", [0, 0, 0.6 * Math.cos(k * 1.9 + T * 8)], M, 0.9 * Math.sin(PI * u), N); } } }
    }
    if (p === "s3p3") { const th = de(d, T, "theo"); if (th) { const n = pt(th.sq.tete, [0, 0.31, 0.5]); for (const c of [e.clic1, e.clic2, e.clic3]) choc(L, n, cam, T, c, 0.1, "#FFFFFF", 7); if (T < e.clic3) for (let i = 0; i < 3; i++) { const u = (T * 0.55 + i / 3) % 1, h = pt(th.sq.tete, [0.42, 0.7, 0.2]), M = tr(face([h[0] + 0.3 * u, h[1] + 0.8 * u, h[2]], cam), [0, 0, 0], [0, 0, 0.2 * Math.sin(T * 3 + i)], 0.35 + 0.5 * u); for (const [x, y, w, a] of [[0, 0.16, 0.32, 0], [0, 0, 0.42, 0.85], [0, -0.16, 0.32, 0]]) bx(L, [x, y, 0], [w, 0.07, 0.02], "#5AC8FF", "lum", [0, 0, a], M, 1.1 * Math.sin(PI * u), N); } } }
    if (p === "s4p2" && T > e.croque) { const th = de(d, e.croque + 0.02, "theo"); if (th) { const b = pt(th.sq.tete, [-0.1, 0.14, 0.55]); choc(L, b, cam, T, e.croque, 0.3, "#FFFFFF", 11); eclats(L, T, e.croque, b, { n: 16, v: 2.4, c: ["#C8842E", "#96601E", "#F4F0E8"], k: "cuir", e: 0.09, sol: HC }); } }
    if (p === "s5p2") { const th = de(d, e.tampon, "theo"); if (th) { const f = pt(th.sq.tete, [0, 0.69, 0.5]); choc(L, f, cam, T, e.tampon, 0.42, "#F01E36", 12); gouttes(L, T, e.tampon, f, { n: 12, v: 2.2, c: "#D0142A", e: 0.06, duree: 0.03 }); } }
    if (p === "s5p3" && T > e.bouton) choc(L, [-0.98, 1.73, 1.75], cam, T, e.bouton, 0.32, "#FFD21E", 10);
    if (p === "s5p4" || p === "s6p1") {
      // halo de vitrine : anneaux, rais, étincelles qui le suivent
      const a = de(d, T, "parfait"); if (a) { const z = a.p[2] - 0.9, M = tr(null, [TAPIS.x, 2.5, z]); pq(L, [0, 0, 0], [6.2, 6.6], texHalo(), { M, alpha: true, additif: true, opac: 0.42, brut: 1 }); for (let i = 0; i < 12; i++) { const g = (i / 12) * 2 * PI + T * 0.35; pq(L, [Math.cos(g) * 1.7, Math.sin(g) * 1.7, -0.1], [0.34, 3.2], texHalo(), { M, r: [0, 0, g - PI / 2], alpha: true, additif: true, opac: 0.34, brut: 1 }); } for (let i = 0; i < 16; i++) { const u = (alea(i) + T * 0.7) % 1, g = alea(i * 3) * 2 * PI; ting(L, [TAPIS.x + 1.25 * Math.cos(g), 1.2 + 2.6 * alea(i * 7), a.p[2] + 0.35 * Math.sin(g)], cam, Math.sin(PI * u), 0.24, u * 2, "#FFF6C8"); } }
      if (p === "s6p1") { const s = de(d, T, "parfait"); if (s) ting(L, pt(s.sq.tete, [0.2, 0.2, 0.44]), cam, fen(T, e.ting - 0.08, e.ting + 0.05, e.ting + 0.2, e.ting + 0.42), 0.46, (T - e.ting) * 2.5); }
    }
    if (ou === "parking") { const s = de(d, T, "parfait"); if (s) ting(L, pt(s.sq.tete, [0.2, 0.2, 0.44]), cam, fen(T, e.c("s6p2") + 0.5, e.c("s6p2") + 0.62, e.c("s6p2") + 0.72, e.c("s6p2") + 0.95), 0.5, T * 2); [0, 2, 4].forEach((i) => ting(L, [-3.5 + 1.75 * i, 3.1, -5.5], cam, fen((T * 0.9 + i * 0.21) % 1, 0, 0.2, 0.3, 0.6), 0.8, T)); neige(L, T, { c: [0, 4, -4], s: [14, 8, 12] }, 40, 0.8); }
    if (p === "s6p3") for (let i = 0; i < 9; i++) { const u = (T * 0.55 + i / 9) % 1, x = -0.2 + 1.0 * (alea(i * 3) - 0.5) + 0.12 * Math.sin(T * 3 + i), M = tr(face([x, 2.95 + 1.2 * u, -1.35 + 0.4 * alea(i)], cam), [0, 0, 0], [0, 0, 0.3 * Math.sin(T * 2 + i)]); pq(L, [0, 0, 0], [0.34 * Math.sin(PI * u) + 0.02, 0.34 * Math.sin(PI * u) + 0.02], texCoeur(), { M, alpha: true, brut: 1.1 }); }
    if (p === "s6p4") for (let i = 0; i < 7; i++) { const u = (alea(i) + T * 0.8) % 1, g = alea(i * 3) * 2 * PI; ting(L, [1.3 + 0.75 * Math.cos(g), 1.4 + 1.9 * alea(i * 7), 1.35], cam, Math.sin(PI * u), 0.24, u * 2, "#FFF6C8"); }
    if (ou === "rayon" || ou === "rayonMatin") rayonFx(L, d, T, cam, p);
    if (ou === "noir" || ou === "chambre") nuit(L, d, T, cam, ou, p);
    if (ou === "dehors") { cri(L, d, T, cam); }
    if (p === "s6p3" || p === "s9p1") {
      // sur le comptoir : la sonnette et un cadeau rendu, pour que le bas de l'image ne soit pas vide
      cy(L, [-0.36, HC + 0.03, -0.2], [0.3, 0.05, 0.3], "#2A2C3A", "lisse", undefined, null, undefined, N); sp(L, [-0.36, HC + 0.08, -0.2], [0.27, 0.2, 0.27], "#FFC82E", "metal"); sp(L, [-0.36, HC + 0.2, -0.2], [0.07, 0.07, 0.07], "#FFC82E", "metal");
      paquet(L, tr(null, [0.42, HC + 0.12, -0.16], [0, 0.35, 0]), [0.46, 0.24, 0.36], "#7A3FD0", "#FFD21E");
    }
    if (p === "s9p1") {
      // traces de gomme et fumée au dérapage
      const u = T - e.freine; if (u > -0.3) { for (let i = 0; i < 16; i++) { const k = i / 15; if (k > borne((u + 0.3) / 0.45)) break; for (const s of [-0.5, 0.5]) bx(L, [-0.62 + s + 0.9 * k * k, 0.012, -5.2 + 3.4 * k], [0.13, 0.01, 0.26], "#2A2428", "sans", [0, 0.5 * k, 0], null, undefined, N); } for (let i = 0; i < 14; i++) { const v = u + 0.12 - i * 0.02, g = i * 2.3; if (v < 0 || v > 0.9) continue; pq(L, [-0.2 + 1.5 * alea(g) * (0.5 + v), 0.2 + 0.7 * v * alea(g * 3), -2.2 + 1.2 * (alea(g * 5) - 0.5)], [0.9 * (0.4 + v), 0.8 * (0.4 + v)], texHalo(), { alpha: true, opac: op(0.7 * (1 - v / 0.9)), brut: 0.95 }); } eclats(L, T, e.freine - 0.05, [0.3, 0.12, -1.9], { n: 14, v: 2.6, c: ["#FFD85A", "#FFFFFF"], k: "lum", e: 0.05 }); }
    }
    if (p === "s10p2") { choc(L, [K10[0] + 0.24, 3.08, 1.75], cam, T, e.bip, 0.8, "#FF3040", 14); }
    if (ou === "sortie") { neige(L, T, { c: [0, 4, -2], s: [12, 8, 12] }, 60, 0.9); const s = de(d, T, "parfait"); if (s) ting(L, pt(s.sq.tete, [0.2, 0.2, 0.44]), cam, fen(T, e.surgit + 0.6, e.surgit + 0.72, e.surgit + 0.85, e.surgit + 1.05), 0.55, T * 2); const th = de(d, T, "theo"); if (th) vapeur(L, pt(th.sq.tete, [0, 0.05, 0.85]), T, cam.pos, { n: 3, h: 0.22, r: 0.14, force: 0.22 }); }
    return L;
  },
  lumiere, accroche: ["MA MÈRE ME REND"], jaune: [0], yAccroche: 0.103,
};

/** étiquettes, vitre, buée, coups sur la glace */
function rayonFx(L: ListeO, d: Donnees, T: number, cam: Cam, p: string): void {
  const e = E(d), matin = p.startsWith("s9");
  if (p === "s7p2" && T > e.eti1 - 0.18) { const u = T - e.eti1, y = 3.0 + 2.2 * (u < 0 ? (u / 0.18) ** 2 : 0) - 0.0, b = 0.5 * Math.exp(-Math.max(0, u) / 0.35) * Math.sin(u * 13); etiquette(L, [0.62, y, 0.82], 0, [0.72, 0.42], texBandeau("ADO", "14 ANS", "#D0142A"), b, 0.22); }
  if (p === "s7p1") return;
  const k = matin || p === "s7p4" || p === "s7p3" ? 1 : k01(T, e.eti2 - 0.12, e.eti2), v = p === "s7p2" && T > e.eti2 ? 1 + 0.2 * sursaut(T, e.eti2, 26, 0.1) : 1;
  if (k > 0.02 && p !== "s7p3") { const s = mel(2.4, 1, k) * v; pq(L, [0, YB + (p === "s7p4" ? 3.62 : 3.12), mel(2.6, 0.84, k)], [2.05 * s * (matin ? 0.8 : 1), 1.28 * s * (matin ? 0.8 : 1)], texPromo(matin ? "−90 %" : "−70 %"), { alpha: true, r: [0, 0, -0.07 + 0.05 * Math.sin(T * 3)], opac: op(k * 1.4), rug: 0.7 }); }
  if (p === "s7p2") { choc(L, [0, YB + 3.12, 0.95], cam, T, e.eti2, 1.25, "#FFD21E", 16); choc(L, [0.62, 2.75, 0.95], cam, T, e.eti1, 0.4, "#FFFFFF", 9); }
  if (p === "s7p3") {
    for (const a of [0, 0.2, 0.42]) { const u = (T - e.toc - a) / 0.35; if (u > 0 && u < 1) { const r = 0.1 + 0.4 * u; for (let i = 0; i < 18; i++) { const g = (i / 18) * 2 * PI, h = ((i + 1) / 18) * 2 * PI; tube(L, [-0.3 + r * Math.cos(g), 1.86 + r * Math.sin(g), 0.66], [-0.32 + r * Math.cos(h), 1.86 + r * Math.sin(h), 0.66], 0.022 * (1 - u) + 0.004, "#FFFFFF", "lum", 1.3); } } }
    // la rayure… sur la vitre
    tube(L, [0.5, 1.5, 0.665], [0.72, 1.86, 0.665], 0.012, "#FFFFFF", "lum", 0.9); tube(L, [0.6, 1.5, 0.665], [0.76, 1.74, 0.665], 0.008, "#FFFFFF", "lum", 0.8);
  }
  if (p === "s7p4") { const c = k01(T, e.crie, e.crie + 0.25); buee(L, [0.03, 1.98, 0.7], 0.8 + 0.12 * Math.sin(T * 16), 0.26 * c); for (const s of [-1, 1]) choc(L, [s * 0.5, 1.85, 0.72], cam, T, e.crie + (s > 0 ? 0.12 : 0.36), 0.22, "#FFFFFF", 7); choc(L, [0, 2.3, 0.74], cam, T, e.crie + 0.02, 0.85, "#FFD21E", 16); }
}
/** Trois heures du matin : deux yeux dans le noir, puis la lampe, la vapeur, le cri. */
function nuit(L: ListeO, d: Donnees, T: number, cam: Cam, ou: string, p: string): void {
  const e = E(d);
  if (ou === "noir") {
    // le réveil s'allume seul : l'écran n'est jamais vide plus d'un quart de seconde
    if (p === "s8p2" || T > e.nuit + 0.25) { pq(L, REVEIL, [0.72, 0.33], texHeure("3:00"), { r: [0, PI, 0], brut: 1.05 + 0.4 * (0.5 + 0.5 * Math.cos((T - e.nuit) * PI * 2)) ** 2 }); pq(L, [REVEIL[0], REVEIL[1], REVEIL[2] - 0.02], [1.5, 1.0], texHalo(), { r: [0, PI, 0], alpha: true, additif: true, opac: 0.07 + 0.17 * (0.5 + 0.5 * Math.cos((T - e.nuit) * PI * 2)) ** 2, brut: 0.8 }); }
    if (p.startsWith("s7")) return;
    const a = P8(T), k = p === "s8p1" ? k01(T, e.yeux, e.yeux + 0.14) : 1, s = p === "s8p2" || T > e.yeux + 0.62;
    if (k > 0.04) pq(L, [0, 0.4 + (1 - k) * 0.06, 0.43], [0.86, 0.86 * k], texLueur(s), { M: a.sq.tete, alpha: true, brut: 1.25 });
    return;
  }
  if (p === "s8p2") {
    bx(L, [REVEIL[0], REVEIL[1], REVEIL[2] + 0.12], [0.86, 0.44, 0.22], "#3A3044", "lisse", undefined, null, undefined, N); bx(L, [REVEIL[0], REVEIL[1] - 0.72, REVEIL[2] + 0.16], [0.7, 1.0, 0.5], "#8A4A2A", "bois", undefined, null, undefined, N); pq(L, [REVEIL[0], REVEIL[1], REVEIL[2]], [0.74, 0.34], texHeure("3:00"), { r: [0, PI, 0], brut: 1.3 });
    // la vapeur envahit tout, du fer jusqu'à l'objectif
    const u = T - e.lampe, k = 1 - 0.6 * k01(u, 0.45, 1.1);
    for (let i = 0; i < 34; i++) { const g = i * 2.7, v = (alea(g) + T * 0.42) % 1, s = i % 2 ? 1 : -1, r = 0.9 + 1.7 * v, q: V3 = [PARF8[0] + s * (1.0 + 1.7 * alea(g * 3)) + 0.3 * Math.sin(T + g), 0.2 + 3.9 * v, mel(3.4, -0.6, alea(g * 5))]; pq(L, [0, 0, 0], [r, r], texHalo(), { M: face(q, cam), alpha: true, opac: op(0.9 * k * Math.sin(PI * v)), brut: 1.0 }); }
    vapeur(L, [PARF8[0] + 0.72, 1.55, PARF8[2] - 0.75], T, cam.pos, { n: 9, h: 1.7, r: 0.62, force: 0.55, vite: 1.1 });
    return;
  }
  // « AAAH ! » : tout vibre
  const v = k01(T, e.cri - 0.02, e.cri + 0.08), J = (g: number, a = 1) => v * a * Math.sin(T * (61 + (g % 7)) + g * 2);
  CADRES8.forEach(([x, y, c], i) => { const M = tr(null, [x + 0.035 * J(i), y + 0.03 * J(i + 9), -3.4], [0, 0, 0.13 * J(i + 3)]); bx(L, [0, 0, 0], [0.82, 0.98, 0.07], "#6A3A24", "bois", undefined, M, undefined, N); bx(L, [0, 0, 0.03], [0.68, 0.84, 0.05], c, "papier", undefined, M, undefined, N); bx(L, [0, -0.1, 0.06], [0.34, 0.36, 0.02], i % 2 ? "#FF7A1A" : "#5A7AD8", "papier", undefined, M, undefined, N); sp(L, [0, 0.16, 0.06], [0.28, 0.3, 0.04], "#F0BE96", "peau", undefined, M); });
  { const M = tr(null, [0.03 * J(4), 3.7 + 0.025 * J(6), -3.42], [0, 0, 0.03 * J(8)]); bx(L, [0, 0, -0.02], [1.5, 1.5, 0.05], "#1A2A5A", "lum", undefined, M, 0.75, N); for (const [x, y, a, b] of [[0, 0, 0.09, 1.5], [0, 0, 1.5, 0.09], [-0.76, 0, 0.13, 1.64], [0.76, 0, 0.13, 1.64], [0, 0.76, 1.64, 0.13], [0, -0.78, 1.8, 0.16]]) bx(L, [x, y, 0.03], [a, b, 0.1], "#FFFFFF", "bois", undefined, M, undefined, N); sp(L, [0.36, 0.34, 0.0], [0.3, 0.3, 0.03], "#FFF6D0", "lum", undefined, M, 1.2); }
  for (const s of [-1, 1]) { const x = s * 1.95 + 0.03 * J(s + 2), y = 0.97 + 0.05 * Math.abs(J(s + 5)), M = tr(null, [x, y, -2.9], [0, 0, 0.1 * J(s + 11)]); cy(L, [0, 0.2, 0], [0.12, 0.4, 0.12], "#F2C040", "metal", undefined, M, undefined, N); cy(L, [0, 0.62, 0], [0.62, 0.5, 0.62], "#FFE0A0", "lum", undefined, M, 1.15, N); cy(L, [-s * 0.3, 0.13 + 0.06 * Math.abs(J(s)), 0.26], [0.16, 0.26, 0.16], "#BFE8FF", "verre", undefined, M, undefined, N); }
  if (T > e.cri) { const b: V3 = [0, 2.0, -1.5]; for (let i = 0; i < 4; i++) { const u = ((T - e.cri) * 1.9 + i / 4) % 1, r = 0.5 + 2.4 * u; for (let j = 0; j < 40; j++) { const g = (j / 40) * 2 * PI, h = ((j + 1) / 40) * 2 * PI, z = b[2] + 0.4 * u; tube(L, [b[0] + r * Math.cos(g), b[1] + r * Math.sin(g), z], [b[0] + r * Math.cos(h), b[1] + r * Math.sin(h), z], 0.035 * (1 - u), "#FFFFFF", "lum", 0.9 * (1 - u)); } } gouttes(L, T, e.cri + 0.05, [1.7, 1.25, -2.6], { n: 12, v: 2, c: "#BFE8FF", e: 0.06, sol: LIT_H }); }
}
/** La maison vue de dehors : le cri fait tomber la neige du toit et allume les voisins. */
function cri(L: ListeO, d: Donnees, T: number, cam: Cam): void {
  const u = T - E(d).dehors; neige(L, T, { c: [0, 5, 3], s: [18, 10, 8] }, 70, 0.9);
  for (let i = 0; i < 26; i++) { const g = i * 1.9, t0 = 0.05 + 0.25 * alea(g), v = u - t0; if (v < 0) continue; sp(L, [-3.7 + 7.4 * alea(g * 3), Math.max(0.15, 6.6 - 6.5 * v * v), 0.5 + 0.9 * v * alea(g)], [0.5 + 0.5 * alea(g * 5), 0.34, 0.5], "#FFFFFF", "neige"); }
  [[-10.4, 0.12], [10.4, -0.12]].forEach(([x], s) => { for (let i = 0; i < 4; i++) { if (u < 0.22 + 0.09 * i + 0.05 * s) continue; bx(L, [x + (i % 2 ? 1.1 : -1.1) * (1) + 0.0, i < 2 ? 4.7 : 1.9, -2.86], [1.1, 1.3, 0.12], "#FFD880", "lum", [0, s ? -0.12 : 0.12, 0], null, 1.7, N); } });
  for (let i = 0; i < 3; i++) { const w = (u * 1.6 + i / 3) % 1, r = 1.2 + 5.2 * w; for (let j = 0; j < 44; j++) { const g = (j / 44) * PI, h = ((j + 1) / 44) * PI; tube(L, [r * Math.cos(g), 3.4 + r * Math.sin(g), 0.7], [r * Math.cos(h), 3.4 + r * Math.sin(h), 0.7], 0.09 * (1 - w), "#FFFFFF", "lum", 1.1 * (1 - w)); } }
  // le chat du voisin décolle de la barrière
  { const y = 1.15 + (u > 0.08 ? 2.4 * Math.sin(PI * borne((u - 0.08) / 0.9)) : 0), M = tr(null, [-1.05 + 0.6 * borne(u), y, 5.95], [0, 0.4, 0.5 * Math.sin(u * 14)]); bx(L, [0, 0, 0], [0.62, 0.34, 0.3], "#3A3448", "laine", undefined, M, undefined, N); bx(L, [0.36, 0.2, 0.02], [0.36, 0.34, 0.34], "#3A3448", "laine", undefined, M, undefined, N); for (const s of [-1, 1]) { bx(L, [0.36 + s * 0.1, 0.42, 0.02], [0.1, 0.14, 0.08], "#3A3448", "laine", undefined, M, undefined, N); sp(L, [0.36 + s * 0.09, 0.22, 0.2], [0.13, 0.15, 0.05], "#FFE04A", "lum", undefined, M, 1.2); } for (const x of [-0.24, 0.24]) for (const s of [-1, 1]) bx(L, [x, -0.24, s * 0.1], [0.1, 0.26, 0.1], "#3A3448", "laine", [0, 0, x * 2.4 * (u > 0.08 ? 1 : 0)], M, undefined, N); bx(L, [-0.42, 0.3, 0], [0.12, 0.6, 0.12], "#3A3448", "laine", [0, 0, 0.4], M, undefined, N); }
  void cam;
}
