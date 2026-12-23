/** « Le chat à la cravate » (cravate) — ce qui bouge : Patate, les pièces, la chaise de Jade, la porte de Marcel (solides) ; neige, buée, saisons, lueurs, cadre du miroir (sans physique). PUR. */
import * as THREE from "three";
import { PI, alea, borne, fen, k01, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import { chaise, feuilles, neige, porte, poussiere as poudre, rai, repere, table } from "../atelier/decors";
import { bx, cy, liste, pq, type ListeO } from "../atelier/dessin";
import type { Donnees } from "../atelier/temps";
import { JADE_A } from "./histoire";
import { INF_A, INF_M, RY_I, ageA } from "./acteurs";
import { chat, cravate, monde } from "./chat";
import { BONHOMME, CASE, DAME, DEUX_CHAT, CHAT_PASSE, CHAT_RUE, CHAT_TRAVERSE, E, EC, H, PARTIE, PARTIE_FIN, PION, POTEAU, TBL, TROTTOIR, YP, cas, type Piece } from "./histoire";
import { boule } from "./lieux";
import { P_CANAPE, P_TIROIR, RY_TIROIR, coupDame, coupPion, patate } from "./patate";
import { empreintes } from "./chat";
import { piece } from "./pieces";
import { texHaloDe, texPendule, texPieton, texPlateau, texReflets } from "./toile";

export type Cam = { pos: V3; look: V3; fov: number };
const GUI = ["#FFD27A", "#FF7A6A", "#7AE0FF", "#FFE9B0", "#8CF09A", "#FF9AD0"];
/** Repère d'un panneau tourné vers la caméra. */
function face(cam: Cam, p: V3, s: number): M4 { const m = new THREE.Matrix4().lookAt(new THREE.Vector3(...cam.pos), new THREE.Vector3(...p), new THREE.Vector3(0, 1, 0)); return m.setPosition(p[0], p[1], p[2]).multiply(new THREE.Matrix4().makeScale(s, s, s)); }
const lueur = (L: ListeO, cam: Cam, p: V3, s: number, rvb: string, f: number): void => { if (f > 0.02) L.p.push({ m: face(cam, p, s), tex: texHaloDe(rvb), brut: Math.round(f * 20) / 20, additif: true }); };
/** Repère de l'écran à `d` devant la caméra : unité = hauteur visible. */
function ecran(cam: Cam, d: number): { M: M4; h: number } {
  const f = new THREE.Vector3(cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]).normalize(), r = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize(), u = new THREE.Vector3().crossVectors(r, f), h = 2 * Math.tan((cam.fov * PI) / 360) * d;
  return { M: new THREE.Matrix4().makeBasis(r, u, f.clone().negate()).setPosition(cam.pos[0] + f.x * d, cam.pos[1] + f.y * d, cam.pos[2] + f.z * d), h };
}
/** Le cadre doré du miroir, tout contre l'objectif, sa guirlande et ses reflets. */
function cadreMiroir(L: ListeO, cam: Cam, T: number, fete = true): void {
  const { M, h } = ecran(cam, 0.6), w = (h * 9) / 16, e = 0.05 * h;
  for (const s of [-1, 1]) { bx(L, [s * (w / 2 - e * 0.18), 0, 0], [e, h * 1.1, e * 0.7], "#C8963E", "metal", undefined, M, undefined, false); bx(L, [s * (w / 2 - e * 0.68), 0, 0.004], [e * 0.24, h * 1.1, e * 0.4], "#8A5E22", "metal", undefined, M, undefined, false); }
  bx(L, [0, -h / 2 + e * 0.2, 0], [w, e, e * 0.7], "#C8963E", "metal", undefined, M, undefined, false); bx(L, [0, h / 2 - e * 0.1, 0], [w, e * 0.9, e * 0.7], "#C8963E", "metal", undefined, M, undefined, false);
  if (fete) for (let i = 0; i < 13; i++) for (const s of [-1, 1]) boule(L, [s * (w / 2 - e * (0.5 + 0.18 * Math.sin(i * 1.9))), h * (-0.46 + i * 0.077), 0.012], [0.017 * h, 0.022 * h, 0.017 * h], GUI[(i + (s > 0 ? 2 : 0)) % 6], "lum", M, 1.2 + 0.7 * (Math.floor(T * 2.4 + i * 0.5) % 2));
  pq(L, [0, 0, -0.01], [w, h], texReflets(), { M, alpha: true, brut: 0.6 });
}
/** Neige là où regarde la caméra. */
function flocons(L: ListeO, T: number, cam: Cam, n = 170, v = 0.95, dedans?: (p: V3) => boolean): void {
  const f: V3 = [cam.look[0] - cam.pos[0], 0, cam.look[2] - cam.pos[2]], l = Math.hypot(f[0], f[2]) || 1, S = liste();
  neige(S, T, { c: [cam.pos[0] + (f[0] / l) * 7, 3.6, cam.pos[2] + (f[2] / l) * 7], s: [14, 8, 14] }, n, v);
  for (const b of [...S.b, ...S.s]) { const e = b.m.elements; if (Math.hypot(e[12] - cam.pos[0], e[13] - cam.pos[1], e[14] - cam.pos[2]) > 2.4 && !dedans?.([e[12], e[13], e[14]])) L.b.push(b); }
}
const buee = (L: ListeO, p: V3, T: number, cam: Cam, g: number): void => { const u = (T * 0.55 + g) % 1; if (u < 0.6) lueur(L, cam, [p[0], p[1] + 0.12 * u, p[2]], 0.14 + 0.5 * u, "210,225,255", 0.34 * (1 - u / 0.6) * borne(u * 8)); };

// ------------------------------------------------------------------ L'échiquier de la chambre
export function plateau(L: ListeO, M: M4 | null, e: number): void {
  const w = (8 * e * 1024) / 912; bx(L, [0, -0.035, 0], [w + 0.03, 0.07, w + 0.03], "#4A2814", "bois", undefined, M, undefined, false); pq(L, [0, 0.003, 0], [w, w], texPlateau(), { M, r: [-PI / 2, 0, 0], rug: 0.4 });
}
function jeu(L: ListeO, d: Donnees, T: number, pl: string): void {
  const e = E(d); plateau(L, tr(null, [TBL.x, YP, TBL.z]), CASE);
  const poser = (q: Piece, p: V3, pen = 0, axe = 0, ry = 0) => piece(L, tr(null, p, [Math.cos(axe) * pen, 0, Math.sin(axe) * pen]).multiply(tr(null, [0, 0, 0], [0, ry + (q.t === "cavalier" ? (q.n ? -PI / 2 : PI / 2) : 0), 0])), q.t, q.n, CASE);
  if (pl === "perds" || pl === "laisse" || pl === "question") {
    for (const q of PARTIE_FIN()) {
      const c = cas(q.i, q.j);
      if (pl === "perds" && q.t === "roi" && q.n) { const u = T - e.tombe, a = u < 0 ? 0 : Math.min(PI / 2 - 0.12, 9 * u * u) - (u > 0.42 ? 0.12 * Math.exp(-(u - 0.42) * 9) * Math.abs(Math.sin((u - 0.42) * 22)) : 0); piece(L, tr(null, [c[0] - 0.05, c[1] + 0.05 * Math.sin(Math.max(0, a)), c[2]], [0, 0, a]), "roi", true, CASE); continue; }
      poser(q, c);
    }
    const D: Piece = { t: "dame", n: true, i: DAME.i0, j: DAME.j0 }, k = pl === "perds" ? 0 : pl === "question" ? 1 : coupDame(d, T).dame, a = cas(DAME.i0, DAME.j0), b = cas(DAME.i1, DAME.j1);
    const pris = pl === "question" || (pl === "laisse" && T > e.gagne + 0.3); if (!pris) poser(D, [mel(a[0], b[0], k), a[1] + 0.03 * Math.sin(PI * k), mel(a[2], b[2], k)], 0.05 * Math.sin(k * 2 * PI), PI / 2); else if (pl === "question") poser(D, [-0.86, TBL.h, -0.1]);
  } else {
    const c = coupPion(d, T), k = pl === "seul" || pl === "assoit" ? 0 : pl === "joue" ? c.pion : 1;
    for (const q of PARTIE()) { const p = cas(q.i, q.j); if (q.n && q.i === PION.i0 && q.j === PION.j) { const b = cas(PION.i1, PION.j); poser(q, [mel(p[0], b[0], k), p[1] + 0.004, p[2]], -0.09 * Math.sin(PI * k), PI / 2); } else poser(q, p); }
  }
  // pièces déjà prises, au bord de la table
  for (const [t, n, x, z] of [["pion", true, -0.92, -0.02], ["cavalier", true, -0.72, 0.0], ["pion", false, 0.42, -0.0], ["fou", false, 0.54, -0.2]] as Array<[Piece["t"], boolean, number, number]>) poser({ t, n, i: 0, j: 0 }, [x, TBL.h, z], 0, 0, x * 9);
}

// ------------------------------------------------------------------ Solides qui bougent
const CH_I = (L: ListeO, p: V3, ry: number): void => chaise(L, repere(p, ry), 0.52, "#8A5430", "bois", "#B83A48");
/** Position de la chaise de Jade : tirée depuis le lit jusque derrière elle. */
export function chaiseJade(d: Donnees, T: number): { p: V3; ry: number } { const e = E(d), k = k01(T, e.chaise - 0.1, e.poseCh - 0.12); return { p: [mel(0.55, JADE_A[0], k), 0.05 * Math.sin(PI * k), mel(-2.78, JADE_A[2] - 0.12, k)], ry: mel(0.5, 0, k) }; }
export function mobile(d: Donnees, T: number, ou: string): ListeO {
  const L = liste(), pl = H.seg(d, T), e = E(d);
  if (ou === "chambre" && ["chaise", "joues", "perds", "laisse", "question"].includes(pl)) { const c = pl === "chaise" ? chaiseJade(d, T) : { p: [JADE_A[0], 0, JADE_A[2] - 0.12] as V3, ry: 0 }; chaise(L, repere(c.p, c.ry), 0.62, "#B8783E", "bois", "#E8B84A"); }
  if (ou === "infini") { CH_I(L, [INF_A[0] - 0.1, 0, INF_A[2] - 0.06], RY_I); CH_I(L, [INF_M[0] + 0.1, 0, INF_M[2] - 0.06], -RY_I); table(L, repere([0, 0, -0.35]), [1.5, 1.18, 1.1], "#9A5E34", "bois", "table"); }
  if (ou === "marcel" || ou === "depart") { const k = pl === "vu" ? k01(T, e.partir + 0.3, e.partir + 0.75) : 0; porte(L, [-0.5, 0, 5.2], 0, -1.75 * k, { c: "#8A3A32", l: 1.9 }); }
  return L;
}

// ------------------------------------------------------------------ Le reste
type Saison = { fond: string; quoi: "petales" | "soleil" | "feuilles" | "neige" };
export const SAISONS: Saison[] = [{ fond: "printemps", quoi: "petales" }, { fond: "ete", quoi: "soleil" }, { fond: "automne", quoi: "feuilles" }, { fond: "hiver", quoi: "neige" }, { fond: "automne", quoi: "feuilles" }, { fond: "hiver", quoi: "neige" }];
const GEANTES: Array<[Piece["t"], boolean, number, number]> = [["roi", false, -2, -5], ["dame", false, -3, -4], ["fou", false, -4, -3], ["cavalier", false, -4, -5], ["tour", false, -5, -2], ["pion", false, -3, -2], ["pion", false, -2, -3], ["pion", false, -5, -4], ["pion", false, -4, -1], ["roi", true, 1, -5], ["dame", true, 2, -4], ["fou", true, 3, -3], ["cavalier", true, 3, -5], ["tour", true, 4, -2], ["pion", true, 2, -2], ["pion", true, 1, -3], ["pion", true, 4, -4], ["pion", true, 3, -1], ["tour", false, -7, -7], ["tour", true, 6, -7], ["pion", false, 0, -7], ["fou", true, 5, -8], ["fou", false, -6, -8], ["dame", true, 0, -10], ["pion", true, 6, -5], ["pion", false, -7, -4]];
const CG = 2.6;
function infini(L: ListeO, d: Donnees, T: number, cam: Cam, pl: string): void {
  const c0 = H.bornes(d, "cinquante")[0], e = E(d), a = ageA(d, T);
  plateau(L, tr(null, [0, 1.25, -0.35]), 0.105); const coup = e.coups.filter((x) => T >= x).length;
  for (let i = 0; i < 14; i++) { const n = i >= 7, k = (i % 7), x = n ? 6 - Math.floor(alea(i + coup * (n ? 2 : 1)) * 3) : 1 + Math.floor(alea(i * 3 + coup) * 3), z = k + (alea(i) > 0.5 ? 1 : 0); piece(L, tr(null, [(x - 3.5) * 0.105, 1.253, -0.35 + (Math.min(7, z) - 3.5) * 0.105]), (["pion", "pion", "roi", "dame", "pion", "tour", "fou"] as const)[k], n, 0.105); }
  GEANTES.forEach(([t, n, x, z], i) => { const g = k01(T, c0 - 0.05 + 0.035 * i, c0 + 0.42 + 0.035 * i), re = 1 + 0.1 * Math.sin(borne((T - c0 - 0.42 - 0.035 * i) / 0.4) * PI) * (T > c0 + 0.42 ? 1 : 0), av = n ? -0.18 : 0.18, pas = av * a * (i % 3 === 0 ? 1 : 0); if (g > 0.01) piece(L, tr(null, [(x + 0.5 + pas) * CG, 0, (z + 0.5) * CG], [0, t === "cavalier" ? (n ? -PI / 3 : PI / 3) : 0, 0], [1, g * re, 1]), t, n, CG); });
  const s = SAISONS[a].quoi, z = { c: [0, 3.6, -1.5] as V3, s: [15, 8, 13] as V3 };
  // les saisons tournent autour d'eux
  const w = T * 0.9, tourne = (S: ListeO) => { const R = tr(null, [0, 0, -0.5], [0, w, 0]).multiply(tr(null, [0, 0, 0.5])); for (const b of [...S.b, ...S.s]) { b.m.premultiply(R); const q = b.m.elements; if (Math.hypot(q[12] - cam.pos[0], q[13] - cam.pos[1], q[14] - cam.pos[2]) > 1.6) L.b.push(b); } };
  const S = liste(); if (s === "feuilles") feuilles(S, T, z, 90, ["#E8893A", "#C8542E", "#F2B84A", "#A83A2A"], 1.2); else if (s === "petales") feuilles(S, T, z, 90, ["#FFC2DA", "#FFE2EE", "#FF9AC4", "#FFFFFF"], 0.8); else if (s === "neige") neige(S, T, z, pl === "parti" ? 260 : 220, pl === "parti" ? 0.7 : 1.2); else poudre(S, T, z, 110, "#FFE08A", 1.5);
  tourne(S);
  if (s === "soleil") lueur(L, cam, [6, 9, -24], 17, "255,214,120", 1.0);
  if (pl === "parti") lueur(L, cam, [INF_M[0], 1.5, INF_M[2]], 2.6, "255,205,130", 0.28);
  for (const x of e.coups) { const f = fen(T, x - 0.03, x + 0.03, x + 0.06, x + 0.3); lueur(L, cam, [0, 1.6, -0.3], 5.2, "255,240,205", 0.75 * f); }
}

export function effets(d: Donnees, T: number, cam: Cam, ou: string): ListeO {
  const L = liste(), pl = H.seg(d, T), e = E(d);
  /** poussière fine, jamais devant le sujet */
  const poussiere = (l: ListeO, t0: number, z: Parameters<typeof poudre>[2], n = 30, co?: string, lum?: number): void => { const S = liste(), dm = Math.hypot(cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]); poudre(S, t0, z, n, co, lum); for (const b of [...S.b, ...S.s]) { const q = b.m.elements; if (Math.hypot(q[12] - cam.pos[0], q[13] - cam.pos[1], q[14] - cam.pos[2]) < Math.max(1.6, dm * 1.05)) continue; b.m.multiply(new THREE.Matrix4().makeScale(0.5, 0.5, 0.5)); l.b.push(b); } };
  for (const q of patate(d, T)) chat(L, q.p, q.ry, q.e, q.q, { ...q.v, c: q.c ?? q.v.c }, T, q.bebe);
  switch (ou) {
    case "entree": cadreMiroir(L, cam, T); poussiere(L, T, { c: [0, 2, 3], s: [3, 3, 3] }, 26); break;
    case "palier": poussiere(L, T, { c: [0, 2, 1.5], s: [4, 3, 3] }, 24); break;
    case "refuge": cravate(L, tr(null, [0.68, 1.5, -0.36], [0, 0.1, 0]), [0, 0, 0], { plaque: 1.75, bal: [-1.85, 0.03 * Math.sin(T)], e: 0.86, l: 0.72 }); poussiere(L, T, { c: [0, 2, 1], s: [5, 3, 3] }, 20, "#FFFFFF", 0.8); break;
    case "salon": {
      const six = T >= e.six, M = tr(null, [0.42, 2.72, -1.2], undefined, 0.92), b = pl === "pile" ? Math.sin((T - e.six) * 34) * 0.05 * Math.exp(-Math.max(0, T - e.six) * 3) * (six ? 1 : 0) : 0, N = M.clone().multiply(tr(null, [0, 0, 0], [0, 0, b]));
      if (pl === "pile") { cy(L, [0, 0, 0], [1.24, 0.14, 1.24], "#B8432E", "lisse", [PI / 2, 0, 0], N, undefined, false); L.p.push({ m: N.clone().multiply(tr(null, [0, 0, 0.075], undefined, [1.17, 1.17, 1])), alpha: true, tex: texPendule(six ? 6 : 5, six ? 0 : 59), rug: 0.6 });
      for (const s of [-1, 1]) boule(L, [s * 0.4, 0.66, 0], [0.42, 0.34, 0.3], "#D8A83E", "metal", N); boule(L, [Math.sin(T * 40) * (six && T < e.six + 0.9 && pl === "pile" ? 0.12 : 0), 0.72, 0.02], 0.14, "#3A2A20", "metal", N); }
      if (pl === "pile" && T >= e.cravate) {
        const k = k01(T, e.cravate + 0.12, e.tire + 0.26), g = patate(d, T)[0], K = monde(P_CANAPE, 0.1, EC, [g.q.g[0][0], g.q.g[0][1] + 0.05, g.q.g[0][2] + 0.12]);
        if (k > 0.05) cravate(L, tr(null, [0, 0, 0]), K, { e: 0.8, l: 0.74, bal: [0.1, mel(0.9, 0, k) + 0.5 * Math.sin((T - e.tire) * 11) * Math.exp(-Math.max(0, T - e.tire - 0.2) * 3.4) * k] });
      }
      if (pl === "pile") bx(L, [0.62, 0.68, 0.34], [0.56, 0.36, 0.5], "#E8604A", "laine", [0.1 - 0.35 * fen(T, e.tire - 0.1, e.tire + 0.1, e.tire + 0.35, e.tire + 0.6), -0.3, 0.12], null, undefined, false);
      poussiere(L, T, { c: [0, 2, 2], s: [5, 3, 3] }, 24); break;
    }
    case "rue": {
      const vert = pl === "tranquille" || (pl === "bouton" && T > e.vert) || pl === "tilleuls" || pl === "deux";
      for (const [p, ry] of [[POTEAU, PI], [[-1.5, TROTTOIR, -3.95], 0]] as Array<[V3, number]>) { const M = repere(p, ry); pq(L, [0, 3.0, 0.275], [0.42, 0.84], texPieton(vert), { M, brut: 1.25 }); const q0 = pt(M, [0, vert ? 2.8 : 3.2, 0.34]), ec = [0, 1, 2].map((i) => cam.pos[i] - q0[i]), nq = Math.hypot(ec[0], ec[1], ec[2]) || 1, q = q0.map((x, i) => x + (ec[i] / nq) * 0.7) as V3; lueur(L, cam, q, 1.4, vert ? "70,255,150" : "255,80,60", 0.5); }
      const cl = pl === "bouton" ? fen(T, e.appuie - 0.01, e.appuie + 0.03, e.vert + 0.1, e.vert + 0.4) : 0; lueur(L, cam, [1.98, 1.22, 4.4], 0.7, "255,190,90", cl);
      for (const x of [-14.5, -7.2, 7.4]) lueur(L, cam, [x, 5.0, 4.6], 2.6, "255,214,150", 0.4); for (const x of [-9.5, 6.4]) lueur(L, cam, [x, 5.0, -4.6], 2.6, "255,214,150", 0.4);
      const jt = pl === "reveillon" ? CHAT_RUE(d) : pl === "bonhomme" ? CHAT_PASSE(d) : pl === "tranquille" ? CHAT_TRAVERSE(d) : pl === "deux" ? DEUX_CHAT(d) : null;
      if (jt) for (const q of empreintes(jt, T, EC)) { const y = Math.abs(q.p[1]) > 3.42 ? TROTTOIR : 0.02; bx(L, [q.p[0], y + 0.004, q.p[1]], [0.15, 0.01, 0.19], "#93A4CC", "neige", [0, q.ry, 0], null, undefined, false); }
      for (const [i, q] of patate(d, T).entries()) buee(L, monde(q.p, q.ry, q.e, [q.q.tete[0] + Math.sin(q.q.rt[0]) * 0.6, q.q.tete[1] - 0.18, q.q.tete[2] + 0.55]), T, cam, i * 0.3);
      if (pl === "bonhomme") for (let i = 0; i < 12; i++) { const u = T - e.jaillit - 0.05; if (u > 0 && u < 0.9) bx(L, [BONHOMME[0] + (alea(i) - 0.3) * 1.0 + (alea(i * 3) - 0.5) * u, TROTTOIR + 2.0 + alea(i * 5) * 0.6 + 1.2 * u - 4.5 * u * u, BONHOMME[2] + 0.2 - 0.6 * u * alea(i * 7)], [0.07, 0.07, 0.07], "#F6F9FF", "neige", [u * 5, i, 0], null, undefined, false); }
      flocons(L, T, cam, pl === "deux" ? 90 : 190, 0.95, (p) => p[2] < -9.9 || p[2] > 9.4 || (Math.abs(p[0]) < 2.1 && p[2] < -8 && p[1] < 4)); break;
    }
    case "accueil": case "etage": case "chambre": case "passe": {
      if (ou !== "accueil") {
        if (pl !== "couloir") jeu(L, d, T, pl);
        lueur(L, cam, [-3.3, 2.65, -1.4], 2.2, "255,214,140", 0.35);
        if (ou === "passe") { poussiere(L, T, { c: [0.4, 1.5, -0.4], s: [4, 2.6, 3] }, 60, "#FFE0A0", 1.3); rai(L, [2.8, 4.2, -3.0], [0.4, 0.3, -0.4], 1.5, cam.pos, 0.2); }
      }
      poussiere(L, T, { c: [0, 2, 0], s: [6, 3, 5] }, 30); break;
    }
    case "infini": infini(L, d, T, cam, pl); break;
    case "marcel": case "depart": {
      if (ou === "depart") cadreMiroir(L, cam, T, false);
      const k = pl === "tiroir" ? k01(T, e.tiroir - 0.35, e.tiroir + 0.2) : 0, x = -3.28 + 0.4 * k;
      bx(L, [x + 0.34, 0.62, 1.55], [0.06, 0.38, 1.58], "#9A5E34", "bois", undefined, null, undefined, false); bx(L, [x, 0.46, 1.55], [0.66, 0.05, 1.5], "#8A5230", "bois", undefined, null, undefined, false); for (const z of [0.8, 2.3]) bx(L, [x, 0.6, z], [0.66, 0.3, 0.05], "#8A5230", "bois", undefined, null, undefined, false); for (const z of [1.2, 1.9]) boule(L, [x + 0.4, 0.62, z], 0.09, "#D8B44A", "metal");
      if (k > 0.02) {
        bx(L, [x, 0.52, 1.95], [0.5, 0.08, 0.5], "#F2ECE0", "tissu", [0, 0.1, 0], null, undefined, false); bx(L, [x, 0.53, 1.1], [0.46, 0.1, 0.4], "#7A8AA8", "tissu", [0, -0.1, 0], null, undefined, false);
        const g = patate(d, T)[0], pa = g.q.g[1], K = monde(P_TIROIR, RY_TIROIR, EC, [pa[0], pa[1] - 0.1, pa[2] + 0.06]); if (T > e.sortCravate - 0.12) cravate(L, tr(null, K, [0, RY_TIROIR - 0.25, 0]), [0, 0, 0], { e: 0.8, l: 0.72, sol: 0.52 - K[1], avant: true, bal: [0.05, 0.12 * Math.sin((T - e.sortCravate) * 5) * Math.exp(-(T - e.sortCravate) * 1.2)] }); else cravate(L, tr(null, [x + 0.2, 0.58, 1.5], [0, -PI / 2, 0]), [0, 0, 0], { e: 0.8, l: 0.6, plaque: PI / 2, bal: [0, 0] });
        lueur(L, cam, [x + 0.15, 0.42, 1.5], 1.9, "255,206,110", 0.3 * k); poussiere(L, T, { c: [x, 1.2, 1.55], s: [0.9, 1.3, 1.3] }, 46, "#FFE29A", 1.3);
      }
      if (pl === "revenu") poussiere(L, T, { c: [0.3, 1.6, 2.6], s: [3, 2.6, 3] }, 40, "#B8CCF2", 0.9); else poussiere(L, T, { c: [0.3, 1.6, 2.6], s: [3, 2.6, 3] }, 30, "#FFE0A0", 1.1); break;
    }
  }
  return L;
}
