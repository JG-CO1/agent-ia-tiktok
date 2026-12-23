/** « Gaston » (pinces) — ce qui bouge et ne compte pas pour la physique : grande roue, manège, neige, peluches qui volent, verre qui éclate, téléphone, pièces, couettes. PUR. */
import { PI, alea, borne, fen, k01, lisse, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import { devant, neige, nuance, poussiere, vapeur } from "../atelier/decors";
import { bx, cy, liste, pq, sp, tube, type ListeO } from "../atelier/dessin";
import type { Donnees } from "../atelier/temps";
import { BANC, CAISSE, E, FENTE, H, JOY, MZ, PELS, PLANCHER, levee, pinceA, vecu, volPel } from "./histoire";
import { GAST_ASSIS, GAST_LIT, LENNY_LIT, MALO_LIT, PENTE_LIT, POSE_G, gastonBras, gastonEntre, gastonTendu, gastonVendu, mainPiece, piece, piedGaston, telephone } from "./acteurs";
import { LIT, etiquette } from "./lieux";
import { buee, joystick, lueurs, pince, trappe, vitres } from "./machine";
import { gaston, peluche, so } from "./peluches";
import { BLANC, OR, ROSE, texCompteur, texHaloDe } from "./toile";

type Cam = { pos: V3; look: V3; fov: number };
const GUI = ["#FFD27A", "#FF7A6A", "#7AE0FF", "#FFE9B0", "#8CF09A", "#FF9AD0"];
/** La grande roue, tout au fond, qui tourne lentement. */
function roue(L: ListeO, T: number): void {
  const C: V3 = [-6.4, 8.4, -27], R = 6.8, a0 = T * 0.12, N = 16, P = (i: number, r: number, z = 0): V3 => [C[0] + Math.sin(a0 + (i / N) * 2 * PI) * r, C[1] + Math.cos(a0 + (i / N) * 2 * PI) * r, C[2] + z];
  for (const s of [-1, 1]) tube(L, [C[0] + s * 3.4, 0, C[2]], C, 0.34, "#8A92B8", "metal");
  for (let i = 0; i < N; i++) {
    tube(L, P(i, R), P(i + 1, R), 0.16, i % 2 ? "#FF7AC0" : "#6AE8E0", "lum", 1.5); tube(L, P(i, R * 0.62), P(i + 1, R * 0.62), 0.1, "#FFD98A", "lum", 1.3); tube(L, C, P(i, R), 0.08, "#B8C0E0", "metal");
    for (let k = 1; k < 5; k++) so(L, P(i, (R * k) / 5, 0.12), [0.24, 0.24, 0.24], GUI[(i + k) % 6], "lum", undefined, null, 1.7);
    if (i % 2 === 0) { const q = P(i, R); bx(L, [q[0], q[1] - 0.75, q[2]], [1.1, 0.7, 1.0], GUI[(i / 2) % 6], "lisse", undefined, null, undefined, false); bx(L, [q[0], q[1] - 0.05, q[2]], [1.3, 0.12, 1.2], "#F2F4FF", "neige", undefined, null, undefined, false); bx(L, [q[0], q[1] - 0.32, q[2]], [0.9, 0.36, 0.8], "#FFE2A0", "lum", undefined, null, 0.9, false); }
  }
  so(L, [C[0], C[1], C[2] + 0.3], [1.2, 1.2, 0.5], "#FFE8B0", "lum", undefined, null, 1.6);
}
/** Le manège, de l'autre côté de l'allée. */
function manege(L: ListeO, T: number): void {
  const M = tr(null, [-4.6, 0, 16.6], [0, T * 0.35, 0]);
  cy(L, [0, 0.25, 0], [7.4, 0.5, 7.4], "#C84A5A", "lisse", undefined, M, undefined, false); cy(L, [0, 0.53, 0], [7.1, 0.06, 7.1], "#E8C88A", "bois", undefined, M, undefined, false);
  cy(L, [0, 2.4, 0], [1.6, 4.4, 1.6], "#F6E6C0", "lisse", undefined, M, undefined, false);
  for (const [y, r, c] of [[4.5, 7.7, "#F6EFE0"], [4.95, 6.2, "#D8505A"], [5.4, 4.4, "#F6EFE0"], [5.85, 2.6, "#D8505A"], [6.3, 1.0, "#F2C84A"]] as Array<[number, number, string]>) cy(L, [0, y, 0], [r, 0.48, r], c, "tissu", undefined, M, undefined, false);
  cy(L, [0, 6.6, 0], [0.9, 0.16, 0.9], "#F2F6FF", "neige", undefined, M, undefined, false);
  for (let i = 0; i < 20; i++) { const a = (i / 20) * 2 * PI; so(L, [Math.sin(a) * 3.85, 4.3, Math.cos(a) * 3.85], [0.22, 0.22, 0.22], GUI[i % 6], "lum", undefined, M, 1.8); }
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * 2 * PI, h = 1.5 + 0.3 * Math.sin(T * 2 + i * 1.7), Q = tr(M, [Math.sin(a) * 2.7, h, Math.cos(a) * 2.7], [0, a + PI / 2, 0]), c = ["#FFFFFF", "#8A5A3A", "#F2C8D8", "#D8DCEA"][i % 4];
    cy(L, [0, 1.0, 0], [0.08, 4, 0.08], "#F2D06A", "metal", undefined, Q, undefined, false);
    so(L, [0, 0, 0], [0.5, 0.6, 1.2], c, "lisse", undefined, Q); so(L, [0, 0.5, 0.6], [0.28, 0.7, 0.36], c, "lisse", [0.5, 0, 0], Q); so(L, [0, 0.82, 0.86], [0.24, 0.28, 0.52], c, "lisse", undefined, Q); bx(L, [0, 0.34, 0], [0.46, 0.14, 0.4], GUI[i % 6], "tissu", undefined, Q, undefined, false);
    for (const [x, z] of [[-0.14, 0.4], [0.14, 0.4], [-0.14, -0.4], [0.14, -0.4]]) bx(L, [x, -0.45, z], [0.12, 0.6, 0.12], c, "lisse", [z * 0.9, 0, 0], Q, undefined, false);
  }
  void nuance;
}
/** Neige qui tombe là où regarde la caméra. */
function flocons(L: ListeO, T: number, cam: Cam, n = 170, v = 0.9): void {
  const f: V3 = [cam.look[0] - cam.pos[0], 0, cam.look[2] - cam.pos[2]], l = Math.hypot(f[0], f[2]) || 1, c: V3 = [cam.pos[0] + (f[0] / l) * 7, 3.6, cam.pos[2] + (f[2] / l) * 7];
  const S = liste(); neige(S, T, { c, s: [13, 8, 13] }, n, v);
  // jamais dans la machine
  for (const b of S.b) { const e = b.m.elements; if (!(Math.abs(e[12]) < 1.9 && Math.abs(e[14]) < 1.75 && e[13] < 5.6) && Math.hypot(e[12] - cam.pos[0], e[13] - cam.pos[1], e[14] - cam.pos[2]) > 2.0) L.b.push(b); }
}
/** Peluches qui sautent en l'air au-dessus du tas pendant que Malo creuse. */
function jetees(L: ListeO, T: number, p: V3, n: number, haut = 1.1, g = 0, evite?: number): void {
  for (let i = 0; i < n; i++) {
    const q = T * 1.15 + i / n, u = q - Math.floor(q), k = Math.floor(q) * 7 + i * 3 + g, a = evite === undefined ? alea(k * 3) * 2 * PI : evite + PI * (0.45 + 1.1 * alea(k * 3)), r = 0.75 + 0.3 * alea(k * 5);
    const x = borne(p[0] + Math.sin(a) * r * u, -1.15, 1.15), z = borne(p[2] + Math.cos(a) * r * 0.85 * u, -0.95, 0.95), e = 0.42 * Math.min(1, u * 8) * Math.min(1, (1 - u) * 10 + 0.4);
    peluche(L, tr(null, [x, mel(1.35, 1.4, u) + 4 * haut * (0.8 + 0.5 * alea(k)) * u * (1 - u), z], [u * 7 * (alea(k) - 0.3), k + u * 4, u * 5 * (alea(k * 7) - 0.5)], e), k % 6, k);
  }
}
/** Gaston, à demi caché contre la vitre de gauche : il attend. */
export const GAST_VITRE: V3 = [-1.27, 1.12, 0.62];
const gastonVitre = (L: ListeO): void => gaston(L, tr(null, GAST_VITRE, [0.1, -0.8, -0.12], 0.62));
/** Quand il n'est plus là, d'autres peluches ont roulé à sa place. */
const bouche = (L: ListeO): void => ([[-1.25, 1.06, 0.35, 0, 3], [-1.2, 1.1, 0.82, 4, 8], [-0.95, 1.3, 0.55, 1, 5], [-1.24, 1.36, 0.58, 2, 1]] as Array<[number, number, number, number, number]>).forEach(([x, y, z, k, g], i) => peluche(L, tr(null, [x, y, z], [0.3 * i - 0.3, i * 1.9, 0.2], 0.5), k, g));
/** Le verre de la vitre avant et des côtés, `s` secondes vécues après l'explosion. */
function verre(L: ListeO, s: number): void {
  for (let i = 0; i < 300; i++) {
    const av = i < 210, u = alea(i * 3), w = alea(i * 5), p: V3 = av ? [mel(-1.5, 1.5, u), mel(1.1, 4.8, w), MZ] : [i % 2 ? 1.6 : -1.6, mel(1.1, 4.8, w), mel(-1.3, 1.3, u)];
    const d = Math.hypot(p[0], p[1] - 2.4) + 0.3, q = 0.5 + alea(i * 7), v: V3 = av ? [p[0] * 1.5 * q + (alea(i * 11) - 0.5) * 1.6, 1.3 * q + (p[1] - 2.4) * 0.8, (7.4 / (0.8 + 0.35 * d)) * q + 1.2] : [Math.sign(p[0]) * 4.4 * q, 1.2 * q, (alea(i * 11) - 0.3) * 3];
    const y = p[1] + v[1] * s - 4.2 * s * s, tc = (v[1] + Math.sqrt(v[1] * v[1] + 16.8 * (p[1] - 0.03))) / 8.4, t = Math.min(s, tc), sol = s >= tc, e = 0.07 + 0.24 * alea(i * 13) ** 2;
    bx(L, [p[0] + v[0] * t, sol ? 0.03 : y, p[2] + v[2] * t], [e, e * (0.5 + 0.8 * alea(i * 17)), 0.018], i % 5 === 0 ? "#FFFFFF" : i % 3 ? "#CDEFFF" : "#FFD0EA", i % 5 === 0 ? "lum" : "lisse", sol ? [PI / 2, 0, i] : [i + t * 9 * (alea(i) - 0.4), i * 2 + t * 7 * (alea(i * 19) - 0.5), i * 3], null, 1.6, false);
  }
}
/** Couette rebondie sur des corps couchés (tête vers −x). */
function couette(L: ListeO, x0: number, x1: number, z0: number, z1: number, y: number, c: string, bosses: Array<[number, number]>, T: number): void {
  const xc = (x0 + x1) / 2, zc = (z0 + z1) / 2, r = 0.012 * Math.sin(T * 1.6);
  bx(L, [xc, y + 0.1, zc], [x1 - x0, 0.3, z1 - z0], c, "tissu", undefined, null, undefined, false);
  for (const [z, e] of bosses) { sp(L, [xc - 0.1, y + 0.18 + r, z], [x1 - x0 + 0.1, 0.56 * e, 0.95 * e], c, "tissu", undefined, null); L.s[L.s.length - 1].nom = false; }
  bx(L, [x0 + 0.1, y + 0.26 + r, zc], [0.26, 0.12, z1 - z0 + 0.02], "#F6F2E8", "tissu", [0, 0, 0.1], null, undefined, false);
  for (let i = 0; i < 5; i++) for (let k = 0; k < 4; k++) so(L, [mel(x0 + 0.4, x1 - 0.15, i / 4), y + 0.255, mel(z0 + 0.25, z1 - 0.12, k / 3)], [0.13, 0.02, 0.13], "#F2D06A", "tissu");
}
/** Dernier plan : la couette épouse les deux corps couchés, de la poitrine aux pieds, et respire avec eux. */
function couche2(L: ListeO, T: number): void {
  const x0 = -0.66, c = "#C8553D", s = Math.sin(PENTE_LIT), r = 0.012 * Math.sin(T * 1.6);
  bx(L, [0.5, LIT.bas + 0.1, -1.6], [2.24, 0.3, 2.36], c, "tissu", undefined, null, undefined, false);
  for (const [p, ep, la] of [[MALO_LIT, 0.45, 0.72], [LENNY_LIT, 0.6, 0.94]] as Array<[V3, number, number]>) {
    const x1 = p[0] + 0.24, xm = (x0 + x1) / 2, y = (x: number) => p[1] + (p[0] - x) * s + 0.02 + r;
    bx(L, [xm, y(xm), p[2]], [x1 - x0, ep, la], c, "tissu", [0, 0, -PENTE_LIT], null, undefined, false);
    bx(L, [x0 + 0.08, y(x0 + 0.08) + 0.015, p[2]], [0.2, ep + 0.03, la + 0.03], "#F6F2E8", "tissu", [0, 0, -PENTE_LIT], null, undefined, false);
    for (let i = 0; i < 4; i++) { const x = mel(x0 + 0.4, x1 - 0.2, i / 3); so(L, [x, y(x) + ep / 2, p[2] + (i % 2 ? 0.16 : -0.16)], [0.13, 0.03, 0.13], "#F2D06A", "tissu"); L.s[L.s.length - 1].nom = false; }
  }
}
const allonge = (p: V3, e: number, rx = -PI / 2 + 0.16): M4 => tr(null, p, [rx, PI / 2, 0], e, "YXZ");

/** Objets solides mobiles : la caisse sur laquelle Malo monte, les autres soirs. */
export function mobile(d: Donnees, T: number): ListeO {
  const L = liste(), pl = H.seg(d, T);
  if (pl === "meme" || pl === "tirelire" || pl === "rienVu") {
    const cx = pl === "tirelire" ? 0.72 : CAISSE.x;
    bx(L, [cx, CAISSE.h / 2, 2.38], [0.8, CAISSE.h, 0.62], "#A8743E", "bois", [0, 0.04, 0], null, undefined, "caisse");
    for (const y of [0.13, 0.39]) bx(L, [cx, y, 2.7], [0.82, 0.05, 0.03], "#7A5228", "bois", [0, 0.04, 0], null, undefined, false);
  }
  return L;
}
export function effets(d: Donnees, T: number, cam: Cam, ou: string): ListeO {
  const L = liste(), pl = H.seg(d, T), e = E(d), c = e.c(pl), u = T - c;
  if (ou === "brocante") {
    const g = gastonVendu(d, T);
    if (g.part < 0.999 || pl === "vendu") gaston(L, tr(null, g.p, [0, g.ry, 0.02], 0.76));
    if (pl === "vendu") etiquette(L, [POSE_G[0] - 0.42, 1.012, 0.42], -0.1);
    else {
      etiquette(L, [0.02, 1.012, 0.2], 0.12);
      // la pièce tourne sur la table, puis se couche
      const s = u, a = 17 * s * Math.exp(-s * 0.55), k = lisse(borne((s - 0.5) / 0.65));
      piece(L, [-0.32 + 0.05 * Math.sin(s * 5), 1.012 + mel(0.15, 0.03, k), 0.34], [mel(0, -PI / 2 + 0.03, k), a, 0], 2, 0.3);
    }
    poussiere(L, T, { c: [0, 2.2, 0.6], s: [7, 3, 4] }, 40, "#FFF2C0", 1.2);
    for (let i = 0; i < 2; i++) { const q = T * 1.3 + i * 3, P: V3 = [1.2 * Math.sin(q * 0.7) + (i ? 2 : -1.4), 2.7 + 0.3 * Math.sin(q * 1.9), -1.6 + 0.5 * Math.cos(q)]; for (const s of [-1, 1]) bx(L, [P[0] + s * 0.06, P[1], P[2]], [0.12, 0.015, 0.1], i ? "#F2A03A" : "#F6F2FF", "papier", [0, q, s * (0.4 + 0.9 * Math.sin(T * 19 + i))], null, undefined, false); }
    return L;
  }
  if (ou === "chambre" || ou === "chambreHaut") {
    neige(L, T, { c: [0, 2.6, 7.2], s: [11, 9, 5.6] }, 150, 0.8);
    if (pl === "nuit") {
      couette(L, -0.5, 1.6, -1.72, -0.5, LIT.bas, "#C8553D", [[-1.1, 0.8]], T);
      couette(L, -0.62, 1.6, LIT.z0 + 0.1, LIT.zh - 0.12, LIT.haut, "#3E6AA8", [[-2.18, 0.8]], T);
      pq(L, [-0.95, LIT.haut + 0.95, -1.9], [1.7, 1.7], texHaloDe("150,190,255"), { r: [0, Math.atan2(cam.pos[0] + 0.95, cam.pos[2] + 1.9), 0], alpha: true, additif: true, brut: 0.5, opac: 0.35 });
    } else if (pl === "eteint") {
      couette(L, -0.45, 1.6, -2.75, -1.3, LIT.bas, "#C8553D", [[-1.9, 0.85]], T);
      gaston(L, allonge([-0.42, LIT.bas + 0.5, -1.5], 0.6));
    } else {
      const q = pl === "question";
      if (q) couche2(L, T);
      else couette(L, -0.42, 1.62, -2.85, -0.5, LIT.bas + 0.15, "#C8553D", [[-2.3, 1.12], [-0.95, 0.86]], T);
      gaston(L, q ? tr(null, GAST_ASSIS, [-0.22, 0.3, 0.05], 0.68) : allonge([GAST_LIT[0] + 0.52, GAST_LIT[1] + 0.3, GAST_LIT[2] - 0.02], 0.78));
      telephone(L, [-2.2, 0.83, -0.5], 0.3, 0, -PI / 2 + 0.02);
    }
    const S = liste(); poussiere(S, T, { c: [0, 2.2, 0.4], s: [5, 3, 4] }, 24, "#FFE8C0", 0.8);
    for (const b of S.b) { const e = b.m.elements; if (Math.hypot(e[12] - cam.pos[0], e[13] - cam.pos[1], e[14] - cam.pos[2]) > 3.2) L.b.push(b); } // jamais de grain blanc devant un visage
    return L;
  }
  // ---------------------------------------------------------------- la fête foraine
  const versFond = cam.look[2] < cam.pos[2] + 0.5;
  if (versFond) roue(L, T); else manege(L, T);
  flocons(L, T, cam, pl === "calin" ? 230 : 170, ou === "foireApres" ? 0.6 : 0.95);
  vapeur(L, [-7.4, 3.2, -4.4], T, cam.pos, { n: 5, h: 1.6, r: 0.8, force: 0.22 }); vapeur(L, [8.0, 1.6, 2.6], T, cam.pos, { n: 5, h: 1.8, r: 0.7, force: 0.3 });
  lueurs(L, cam, ou === "foire" ? 1 : 0.6);
  const s = vecu(d, T), jx = pl === "joue" ? 0.45 * Math.sin((T - e.joystick) * 5) * k01(T, e.joystick - 0.1, e.joystick) : ["descend", "chope", "allez"].includes(pl) || (pl === "boum" && T < e.boum) ? 0.12 + 0.28 * Math.sin(T * 19) * k01(T, e.monte, e.c("allez")) : pl === "meme" || pl === "rienVu" ? 0.3 * Math.sin(T * 4) : 0;
  joystick(L, -jx, 0.1);
  const pieces = pl === "tirelire" ? 39 + e.pieces.filter((x) => T > x + 0.05).length : pl === "rienVu" ? 42 : pl === "meme" ? 17 : ["foire", "telephone", "dedans", "colle"].includes(pl) || T < e.glisse ? 42 : 43;
  pq(L, [JOY[0] - 0.12, FENTE[1] + 0.02, 1.566], [0.46, 0.31], texCompteur(pieces), { lum: 1.2 });
  const plonge = pl === "telephone" ? k01(T, e.plonge - 0.05, e.plonge + 0.15) * (1 - 0.8 * k01(T, e.plonge + 0.85, e.plonge + 1.05)) * 1.25 + 0.12 * Math.sin((T - e.plonge) * 14) * fen(T, e.plonge + 0.9, e.plonge + 1, e.plonge + 1.2, e.plonge + 1.7) : 0;
  trappe(L, Math.max(0, plonge) + (ou === "foire" ? 0.02 : 0.5));
  if (ou === "foireApres" || (pl === "boum" && T >= e.boum)) {
    if (pl === "boum") {
      for (const q of PELS) { const v = volPel(q, s); if (Math.hypot(v.p[0] - cam.pos[0], v.p[1] - cam.pos[1], v.p[2] - cam.pos[2]) > 0.75) peluche(L, tr(null, v.p, v.r, q.e, "YXZ"), q.k, q.c); }
      verre(L, s);
      // quelques-unes nous arrivent dessus
      ([[0.72, 0.5, 0.35, 0], [-0.78, -0.2, 0.62, 1], [0.3, -0.9, 0.5, 4], [-0.5, 0.95, 0.85, 3]] as Array<[number, number, number, number]>).forEach(([x, y, t0, k], i) => { const w = (s - t0) / 0.55; if (w > 0 && w < 1.25) { const dist = mel(4.2, 0.7, borne(w)), p = devant(cam, x * mel(0.35, 1.25, w), y * mel(0.4, 1.3, w), dist); peluche(L, tr(null, p, [w * 3 + i, w * 4 + i * 2, i], 0.62), k, i * 3); } });
      const fl = fen(T, e.boum - 0.02, e.boum + 0.01, e.boum + 0.05, e.boum + 0.3);
      if (fl > 0.05) pq(L, [0, 2.6, 1.6], [9, 9], texHaloDe(OR), { r: [0, Math.atan2(cam.pos[0], cam.pos[2] - 1.6), 0], alpha: true, additif: true, brut: 1.1, opac: Math.round(fl * 14) / 20 });
    }
    pince(L, { x: -0.45, z: -0.3, y: 2.6 + 0.02 * Math.sin(T * 3), ouv: 0.9, bal: 0.32 * Math.sin(T * 1.9), tremble: 0 }, T);
    // bourre blanche qui redescend
    if (pl === "partout" || pl === "lui") for (let i = 0; i < 40; i++) { const q = T * 0.16 * (0.6 + alea(i)) + alea(i * 3), w = q - Math.floor(q); so(L, [(alea(i * 5) - 0.5) * 6 + 0.3 * Math.sin(T + i), 3.4 * (1 - w) + 0.3, 2 + alea(i * 7) * 4.5], [0.09, 0.05, 0.08], "#FFFFFF", "laine", [T + i, i, 0]); }
    if (pl === "partout") { // celle sur laquelle Lenny est assis couine
      const q = fen(T, e.couine - 0.05, e.couine, e.couine + 0.08, e.couine + 0.35); peluche(L, tr(null, [0.86, 0.1, 5.12], [0, 1.3, 0.1], [0.62 * (1 + 0.25 * q), 0.62 * (1 - 0.42 * q), 0.62 * (1 + 0.25 * q)]), 2, 0);
    }
    if (pl === "lui" || pl === "oreille") { const g = gastonTendu(d, T); if (T > e.sort - 0.05) gaston(L, tr(null, g.p, [0.04, g.ry, 0.03 * Math.sin(T * 2.6)], g.e)); }
    if (pl === "lui" && T < e.sort + 0.6) for (let i = 0; i < 9; i++) { const w = T - e.sort + 0.05, a = (i / 9) * 2 * PI; if (w > 0) { const y = 1.1 + 3.4 * w - 7 * w * w; peluche(L, tr(null, [Math.sin(a) * (0.35 + 1.7 * w), Math.max(0.75, y), 2.75 + Math.cos(a) * (0.3 + 1.5 * w)], [w * 7 + i, i, w * 5], 0.5), i % 6, i * 5); } }
    if (pl === "pourquoi") gaston(L, gastonBras([0.88, 0, 4.32], -1.25));
    if (pl === "dormais") gaston(L, gastonEntre(k01(T, e.donne, e.donne + 0.5)));
    if (pl === "calin") gaston(L, tr(null, [0.03, 0.62 + 0.01 * Math.sin(T * 2.2), 4.74], [0.06, 0.1, 0.04], [0.62, 0.62 - 0.05 * k01(T, e.serre, e.serre + 0.35), 0.62]));
    return L;
  }
  pince(L, pinceA(d, T), T);
  const fiss = pl === "boum" ? 0.6 + 4.4 * borne((T - e.craque) / (e.boum - e.craque)) : pl === "allez" ? (T > e.allez[2] ? 1 : 0) : 0;
  vitres(L, cam, fiss);
  if (pl === "foire") gastonVitre(L); else if (pl !== "telephone") bouche(L); else gastonVitre(L);
  if (pl === "dedans") jetees(L, T + 0.35, [0.45, 1.3, -0.12], 4, 0.95);
  if (pl === "colle") {
    const j = c + 1.0, w = borne((T - j) / 0.3), ch = Math.max(0, T - j - 0.3);
    if (T > c + 0.25) peluche(L, tr(null, [mel(0.25, -0.2, w), Math.max(1.35, mel(2.05, 2.5, w) + 0.25 * Math.sin(PI * w) - 2.6 * ch * ch), mel(0.75, 1.12, w)], [ch * 3 + 0.4 * w, 0.2 + w, w * 2], 0.52), 0, 4);
  }
  if (pl === "creuse") jetees(L, T, [0, 1.3, 0.1], 7, 1.45, 5, 0.6);
  if (pl === "forain" || pl === "piece") jetees(L, T, [0, 1.3, 0.1], 3, 0.8, 9);
  if (pl === "cherche") {
    // au ras du tas : des peluches énormes et floues devant nous, et un bout de pied gris
    const w = k01(T, c + 1.15, c + 1.6);
    jetees(L, T, [0, 1.35, 0.0], 3, 0.8, 2);
    gaston(L, tr(null, [0.42, 1.36, -0.72], [0, PI, PI + 0.5], 0.6));
    peluche(L, tr(null, [mel(0.42, 0.95, w), 1.5 + 0.35 * Math.sin(PI * w), -0.86], [w * 2, 2.8, w], 0.5), 0, 1);
  }
  if (["vitre", "pleurePas", "chut"].includes(pl)) {
    const r = 0.5 + 0.5 * Math.sin(T * 2.6), k = pl === "chut" ? 1 : 0.6;
    // buée seulement au bord : le visage reste net
    if (pl !== "vitre" || T > e.vitre) for (const [x, y] of [[-0.5, 1.98], [0.62, 2.02], [-0.52, 2.8], [0.64, 2.78]]) buee(L, x, y, 0.5 + 0.05 * r + (pl === "chut" ? 0.06 * k01(T, e.chut - 0.1, e.chut + 0.3) : 0), k * (0.4 + 0.2 * r), cam);
  }
  if (pl === "vitre" && T >= e.tombe) { // le téléphone tombe dans la neige
    const w = T - e.tombe, y = 1.32 - 5 * w * w; const sol = y < 0.1;
    telephone(L, [-1.75 + 0.25, sol ? 0.06 : y, 4.85 + Math.min(w, 0.5) * 0.3], 0.6, 1, sol ? -PI / 2 + 0.25 : -0.7 - w * 2);
    if (sol) for (let i = 0; i < 12; i++) { const q = w - 0.5, a = i * 0.52; if (q < 0.4) so(L, [-1.5 + Math.sin(a) * q * 1.4, 0.08 + 1.6 * q - 5 * q * q, 5.0 + Math.cos(a) * q * 1.4], [0.08, 0.08, 0.08], "#FFFFFF", "neige"); }
  }
  if (pl === "meme") {
    const q = pinceA(d, T), ch = Math.max(0, T - e.lacheG), y = Math.max(1.42, q.y - 1.28 - 5 * ch * ch);
    gaston(L, tr(null, [q.x + Math.sin(q.bal) * 0.6 * (ch > 0 ? 0 : 1), y, q.z], [0.1 + ch * 1.2, PI - 0.3 + 0.25 * Math.sin(T * 1.6), 0.12 * Math.sin(T * 4.3) + ch * 0.8], 0.72));
  }
  if (pl === "tirelire") {
    const m = mainPiece(d, T);
    if (m.tient) piece(L, [m.p[0], m.p[1] + 0.04, m.p[2] - 0.19], [0, PI / 2 - 0.35, 0], 1, 0.24);
    for (let i = 0; i < 7 - 2 * e.pieces.filter((x) => T > x - 0.3).length; i++) piece(L, [1.16 + 0.1 * (i % 3), 1.175 + 0.018 * Math.floor(i / 3), 1.93 + 0.06 * (i % 2)], [-PI / 2, i, 0], 1, 0.15);
    // tirelire cochon vidée, posée sur le pupitre
    const M = tr(null, [1.54, 1.165, 1.84], [0, 0.35, 0], 0.5);
    so(L, [0, 0.24, 0], [0.5, 0.42, 0.62], "#F29AB4", "lisse", undefined, M); so(L, [0, 0.27, 0.32], [0.2, 0.17, 0.12], "#E8809E", "lisse", undefined, M);
    for (const x of [-1, 1]) { so(L, [x * 0.05, 0.27, 0.385], [0.04, 0.06, 0.02], "#A84A68", "lisse", undefined, M); so(L, [x * 0.11, 0.35, 0.27], [0.05, 0.06, 0.04], "#1C1418", "lisse", undefined, M); bx(L, [x * 0.16, 0.45, 0.16], [0.13, 0.13, 0.05], "#E8809E", "lisse", [0.2, 0, x * 0.4 + PI / 4], M, undefined, false); for (const z of [-0.17, 0.17]) bx(L, [x * 0.15, 0.05, z], [0.11, 0.12, 0.11], "#E8809E", "lisse", undefined, M, undefined, false); }
    bx(L, [0, 0.455, -0.02], [0.03, 0.02, 0.2], "#6A2A40", "mat", undefined, M, undefined, false);
    pq(L, [FENTE[0], FENTE[1], FENTE[2] + 0.06], [0.7, 0.7], texHaloDe(BLANC), { alpha: true, additif: true, brut: 0.8, opac: Math.round(14 * Math.max(0, ...e.pieces.map((x) => 1 - Math.abs(T - x - 0.05) / 0.12))) / 20 });
  }
  if (pl === "chope" || pl === "allez" || pl === "boum") {
    const p = piedGaston(d, T), k = k01(T, e.chope + 0.1, e.monte), y = 1 + 0.16 * k01(T, e.monte + 0.2, e.monte + 1.1) + 0.02 * Math.sin(T * 37) * k01(T, e.c("allez"), e.boum);
    if (k > 0.05) gaston(L, tr(null, [p[0], p[1] + 0.05, p[2] - 0.2], [0.12, 0.08 * Math.sin(T * 9), PI], [0.68, 0.68 * y, 0.68]));
    if (levee(d, T) > 0.4) for (let i = 0; i < 5; i++) { const w = (T * 1.6 + i / 5) % 1; so(L, [p[0] + (alea(i) - 0.5) * 0.7, 1.6 - 0.3 * w * w, p[2] + 0.1 * i - 0.2], [0.06, 0.04, 0.06], "#FFFFFF", "laine"); }
  }
  if (pl === "rienVu") pq(L, [BANC.x - 0.1, 1.75, BANC.z + 0.75], [1.2, 1.2], texHaloDe("150,190,255"), { r: [0, Math.atan2(cam.pos[0] - BANC.x, cam.pos[2] - BANC.z), 0], alpha: true, additif: true, brut: 0.4, opac: 0.3 });
  void ROSE; void PLANCHER; void pt;
  return L;
}
