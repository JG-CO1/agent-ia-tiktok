/** « Règle n°34 » (regle-attendre) — ce qui bouge : les pigeons (surtout celui de sa tête), l'eau, les aiguilles, le ballon, le panneau, la plaque du banc, la lueur au cœur des statues. PUR. */
import type { ListeO } from "../atelier/Scene";
import { battement, envol, oiseau, PIGEONS, REPOS, surTete, vie, vers, type VieOiseau } from "../atelier/oiseaux";
import { pt, tr, type M4 } from "../fleurs/poses";
import { bx, cy, feuilles, liste, poussiere, pq, vapeur } from "./outils";
import { acteurs, balle, teteDe, unDe } from "./acteurs";
import { STATUES, RESTE, statue } from "./lieux";
import { BANC, E, FONT, H, HB, HORL, MINI, PAN, PI, SEUL, alea, borne, eau, estAngle, fen, heure, k01, lisse, lueur, mel, t, type Donnees, type V3 } from "./histoire";
import { B, S, Y, aiguilles, ballon, jets } from "./objets";
import { texBouton, texRegle, texRegle35 } from "./toile";
import { texHalo } from "../atelier/toile";

export type Cam = { pos: V3; look: V3; fov: number };
/** Une miniature se reconnaît à son champ en « ,07 » (T est toujours arrondi à l'image entière). */
export const miniature = (cam: Cam): boolean => Math.abs((cam.fov % 1) - 0.07) < 1e-6;

// ------------------------------------------------------------------ Solides mobiles
export function mobile(_d: Donnees, _T: number, _ou: string): ListeO { return liste(); }

// ------------------------------------------------------------------ Les pigeons
const auSol = (L: ListeO, T: number, P: Array<[number, number, number, number]>, part?: number): void => P.forEach(([x, z, ry, g]) => {
  if (part !== undefined && T > part + 0.05 * (g % 5)) { if (T < part + 2.2) envol(L, T, part + 0.05 * (g % 5), [x, 0, z], PIGEONS[g % 6], { cap: Math.sign(x || 1) * (z < 0 ? 2.5 : 1.25 + 0.3 * alea(g)), ry0: ry, g, v: z < 0 ? 1.9 : 1.35 }); return; }
  const c = 0.5 - 0.5 * Math.cos(T * 3.1 + g * 1.7), u = T * 0.32 + g; oiseau(L, tr(null, [x + 0.22 * Math.sin(u), 0, z + 0.14 * Math.cos(u * 1.3)], [0, ry + 0.5 * Math.sin(u), 0], 0.62), PIGEONS[g % 6], vie(T, g, { corps: [0, 0.5 * c, 0], tangage: 0.6 * c }, 0.5));
});
/** La nuit, les pigeons dorment autour de lui, en boule. */
const dodo = (L: ListeO, T: number, P: Array<[number, number, number, number]>): void => P.forEach(([x, z, ry, g]) => oiseau(L, tr(null, [x, 0, z], [0, ry, 0], 0.62), PIGEONS[g % 6], { ...REPOS, paupiere: 1, gonfle: 0.7 + 0.12 * Math.sin(T * 1.7 + g), tasse: 0.95, lacet: 0.3 * Math.sin(g), tangage: 0.4 }));
/** LE pigeon : il arrive, tourne deux fois, s'installe ; il râle quand on pousse ; il finit par dormir. */
function perche(L: ListeO, d: Donnees, T: number): void {
  const m = unDe(d, "malo", T); if (!m) return;
  const e = E(d), st = PIGEONS[0], pl = T >= MINI ? "mini" : H.seg(d, T);
  if (pl === "mini") { oiseau(L, surTete(m.sq as { tete: M4 }, "petard", { t: 1.05, ry: 0.5, dz: -0.05 }), st, { ...REPOS, paupiere: 0.4, colere: 0.2, gonfle: 0.7, tasse: 0.9, lacet: -0.35, tangage: 0.05 }); return; }
  if (T < e.c("pigeon") && T >= e.c("moi")) return; if (T < e.c("moi")) return;
  const S0 = (ry: number): M4 => surTete(m.sq as { tete: M4 }, "petard", { ry, dz: -0.04 });
  if (T < e.pigPose) { const k = borne((T - e.pigVient) / (e.pigPose - e.pigVient)), q = 1 - (1 - k) ** 2, h = pt(S0(0), [0, 0, 0]), p: V3 = [mel(h[0] - 2.4, h[0], q), h[1] + 1.5 * (1 - q) ** 1.4, mel(h[2] + 0.7, h[2], q)], fr = k01(T, e.pigPose - 0.25, e.pigPose); oiseau(L, tr(null, p, [-0.5 * (1 - q) - 0.35 * Math.sin(PI * q), PI / 2 - 1.2 * q, 0], 0.84 * 0.8, "YXZ"), st, { ...REPOS, paupiere: 0, aileG: 1 - 0.6 * fr, aileD: 1 - 0.6 * fr, bat: battement(T, 8), bec: 0.2 }); return; }
  const tour = lisse(borne((T - e.tour1) / (0.5 * (e.cale - e.tour1)))) * PI * 2 + lisse(borne((T - mel(e.tour1, e.cale, 0.5)) / (0.5 * (e.cale - e.tour1)))) * PI * 2 * (H.seg(d, T) === "pigeon" ? 1 : 1), ry = 0.37 + tour, ta = k01(T, e.cale, e.cale + 0.3), re = Math.exp(-Math.max(0, T - e.pigPose) * 7) * (T < e.pigPose + 0.6 ? 1 : 0);
  const ral = fen(T, e.pousse, e.pousse + 0.06, e.pousse + 0.5, e.pousse + 0.8), sur = fen(T, e.fele, e.fele + 0.15, e.fele + 1.6, e.fele + 2.0), dort = pl === "question" || pl === "abonne" || pl === "demain" || pl === "soir" ? 1 : 0;
  let v: VieOiseau = vie(T, 2, { gonfle: 0.25 + 0.55 * ta, tasse: 0.85 * ta * (1 - 0.6 * ral), paupiere: mel(0.4, 0, Math.max(ral * 0.4, sur)), colere: 0.12 + 0.55 * ral, bec: ral * (0.5 + 0.5 * Math.sin(T * 30)), aileG: 0.6 * ral + 0.7 * re, aileD: 0.6 * ral + 0.7 * re, bat: battement(T, 6) * Math.max(ral, re), tangage: 0.5 * sur, corps: [0, 0, 0.16 * ral * Math.sin(T * 22)] }, 0.45);
  if (dort) v = { ...REPOS, paupiere: 1, gonfle: 0.75 + 0.12 * Math.sin(T * 1.8), tasse: 0.95, lacet: 0.5, tangage: 0.45, roulis: 0.12 };
  oiseau(L, S0(ry), st, v);
}

// ------------------------------------------------------------------ La lueur au cœur
function coeurs(L: ListeO, d: Donnees, T: number, k: number, ou: string): void {
  if (k < 0.01) return; const R = 0.9 + 0.1 * Math.sin(T * 2.2), Q: V3[] = STATUES.filter((s) => ou !== "fete" || RESTE.includes(s.nom)).map((s) => pt(statue(STATUES.indexOf(s)).sq.torse, [0, 0.52, 0.31])), v = ou === "fete" ? undefined : unDe(d, "monsieur", T); if (v) Q.push(pt(v.sq.torse, [0.2, 0.52, 0.35]));
  for (const p of Q) { S(L, p, [0.17 * k, 0.17 * k, 0.08 * k], "#FFD070", "lum", null, 1.3); pq(L, [p[0], p[1], p[2] + 0.1], [1.3 * k * R, 1.3 * k * R], texHalo(), { additif: true, opac: 0.85 * k }); }
}
/** Le panneau : il porte la règle, vibre quand on toque, pivote pour annoncer la suivante. */
function panneau(L: ListeO, d: Donnees, T: number): void {
  const e = E(d), toc = (x: number) => (T > x ? Math.exp(-(T - x) * 6) * Math.sin((T - x) * 48) : 0), a = PI * k01(T, e.tournePan, e.tournePan + 0.55), M = tr(null, PAN, [0, a + 0.035 * (toc(e.toque) + toc(e.toque2)), 0]);
  bx(L, [0, 2.15, 0], [1.94, 2.5, 0.12], "#E8E4DA", "tole", undefined, M, undefined, "panneau"); pq(L, [0, 2.15, 0.068], [1.84, 2.4], texRegle(), { M, rug: 0.5 }); pq(L, [0, 2.15, -0.068], [1.84, 2.4], texRegle35(), { M, r: [0, PI, 0], rug: 0.5 });
}
/** Petit souffle de poussière au ras du sol. */
const souffle = (L: ListeO, T: number, t0: number, p: V3, n = 9): void => { const u = T - t0; if (u < 0 || u > 0.6) return; for (let i = 0; i < n; i++) { const a = i * 2.4, r = 0.2 + 0.75 * (1 - Math.exp(-5 * u)) * (0.6 + 0.5 * alea(i)), s = 0.16 * (1 - u / 0.6) * (0.6 + 0.6 * alea(i * 3)); S(L, [p[0] + Math.sin(a) * r, p[1] + 0.05 + 0.25 * u, p[2] + Math.cos(a) * r * 0.6], [s, s * 0.8, s], "#EADCBE", "neige"); } };
/** « Clong » visible : quatre petits traits qui partent du choc. */
const eclat = (L: ListeO, T: number, t0: number, p: V3, e = 1): void => { const u = (T - t0) / 0.24; if (u < 0 || u > 1) return; for (let i = 0; i < 6; i++) { const a = (i / 6) * 2 * PI + 0.3, r = e * (0.1 + 0.2 * u); B(L, [p[0] + Math.sin(a) * r, p[1] + Math.cos(a) * r, p[2]], [0.028 * e, 0.12 * e * (1 - u), 0.02], "#FFE08A", "lum", null, [0, 0, -a], 1.05); } };

export function effets(d: Donnees, T: number, cam: Cam, ou: string): ListeO {
  const L = liste(), mini = T >= MINI, pl = mini ? "mini" : H.seg(d, T), e = E(d), u = mini ? 0 : T - e.c(pl as never);
  if (estAngle(ou)) {
    // personne : une feuille passe, un pigeon traverse, un papillon de nuit tourne sous la lampe
    if (ou === "angleJ") auSol(L, T, [[-0.4, 0.9, 1.4, 1], [1.7, -0.2, -1.0, 3]]);
    if (ou === "angleS") { const x = mel(-1.6, 2.2, borne(u / 1.3)); oiseau(L, tr(null, [x, 0, 0.4], [0, PI / 2, 0], 0.62), PIGEONS[3], { ...vie(T, 1), avance: Math.abs(Math.sin(T * 9)) }); }
    if (ou === "angleN") for (let i = 0; i < 4; i++) { const a = T * (2.2 + i * 0.5) + i * 1.7; S(L, [2.6 + 0.5 * Math.sin(a), 4.2 + 0.3 * Math.sin(a * 1.7), -1.4 + 0.4 * Math.cos(a)], [0.09, 0.06, 0.05], "#FFF2C8", "lum", null, 0.9); }
    feuilles(L, T, { c: [0.6, 2.0, -1.2], s: [7, 4.4, 5] }, ou === "angleN" ? 7 : 11, ["#E8A04A", "#D8743A", "#F2C45A"], 0.8);
    const w = ((T * 0.45) % 1 + 1) % 1; B(L, [mel(-2.2, 2.6, w), 0.09 + 0.07 * Math.abs(Math.sin(w * 22)), 1.4], [0.26, 0.02, 0.2], "#D8743A", "mat", null, [w * 9, 0.4, w * 14]);
    return L;
  }
  const w = eau(d, T); jets(L, T, FONT, w.f, w.or, w.lampe); aiguilles(L, HORL, heure(d, T), ou === "nuit" ? (mini ? 1 : mel(0.35, 1, k01(T, e.repart - 0.1, e.repart + 0.3))) : 0.9, ou === "nuit" || ou === "fete");
  if (T < e.c("soir") || mini || pl === "abonne" || pl === "question") { const q = balle(d, T); if (pl === "question") ballon(L, [0.62, 0.29, 1.95], [-0.35, -0.1, 0]); else if (pl !== "abonne" && q.p[1] > -10) ballon(L, q.p, q.r); }
  perche(L, d, T); coeurs(L, d, T, lueur(d, T), ou); if (!mini) panneau(L, d, T);
  // la plaque vissée sur le dossier du banc, une fois la ville descendue
  if (ou === "fete") { const on = pl === "abonne" && T > e.bouton - 0.02, k = pl === "abonne" ? k01(T, e.bouton - 0.02, e.bouton + 0.25) : 0, M = tr(null, [0.02, HB + 0.62, BANC[2] - 0.44], [-0.18, 0, 0]); B(L, [0, 0, -0.02], [1.5, 0.52, 0.05], "#7A4A22", "metal", M); pq(L, [0, 0, 0.012], [1.46, 0.485], texBouton(on), { M, alpha: true, brut: on ? mel(0.75, 1.1, k) : 0.7 }); if (k > 0) pq(L, [0, 0, 0.06], [2.6 * k, 1.5 * k], texHalo(), { M, additif: true, opac: 0.3 * k }); }
  switch (pl) {
    case "signe": case "cloche": case "doigts": {
      auSol(L, T, [[-1.75, -0.5, 0.6, 1], [1.45, -0.6, -0.7, 2], [-0.75, -1.2, 0.3, 3], [0.7, -1.1, -1.2, 5], [-2.35, 1.9, 0.9, 0], [2.4, 2.0, -0.9, 4]], e.frappe);
      const perch: Array<[number, number]> = [[1.55, 4], [-1.75, 2]]; perch.forEach(([x, g]) => (T > e.frappe ? envol(L, T, e.frappe + 0.02 * g, [x, HB, 0.9], PIGEONS[g], { cap: x > 0 ? 1.2 : -1.2, g, v: 1.4 }) : oiseau(L, tr(null, [x, HB, 0.9], [0, x > 0 ? -0.5 : 0.5, 0], 0.7), PIGEONS[g], vie(T, g))));
      const m = unDe(d, "malo", T); if (m && pl === "signe") e.d0.forEach((x, i) => eclat(L, T, x, pt(m.sq.coudeD, i ? [0.118 - (i - 1) * 0.079, -0.78, 0.05] : [0.2, -0.45, 0.3]), 0.8));
      if (T > e.frappe && T < e.frappe + 0.7) for (let j = 0; j < 3; j++) { const q = (T - e.frappe - 0.1 * j) / 0.45; if (q > 0 && q < 1) for (let i = 0; i < 18; i++) { const a = (i / 18) * PI * 2, r = 0.25 + 1.1 * q; B(L, [-1.0 + Math.sin(a) * r, HB + 0.12 + Math.cos(a) * r * 0.55, 1.28], [0.12 * (1 - q) + 0.02, 0.03, 0.02], "#FFD468", "lum", null, [0, 0, -a], 0.95 * (1 - q) + 0.1); } }
      break;
    }
    case "panneau": case "interdit": auSol(L, T, [[PAN[0] + 0.3, PAN[2] + 2.3, 0.7, 2], [PAN[0] - 1.1, PAN[2] + 1.7, 1.2, 4]]); break;
    case "statue": case "vrai": {
      auSol(L, T, [[SEUL[0] - 1.1, SEUL[2] + 2.2, 0.8, 1], [SEUL[0] + 1.2, SEUL[2] + 1.9, -0.8, 5]]);
      if (pl === "vrai") { const h = unDe(d, "homme", T); if (h) { const S0 = surTete(h.sq as { tete: M4 }, "meche", { ry: 0.5 }), k = borne((T - e.pige1 + 0.4) / 0.4), q = pt(S0, [0, 0, 0]); if (k < 1) oiseau(L, tr(null, [q[0] + 1.6 * (1 - k), q[1] + 1.1 * (1 - k) ** 1.4, q[2] + 0.3 * (1 - k)], [-0.3 * (1 - k), -PI / 2 + 1.9 * k, 0], 0.76, "YXZ"), PIGEONS[4], { ...REPOS, paupiere: 0, aileG: 1 - 0.5 * k, aileD: 1 - 0.5 * k, bat: battement(T, 8) }); else oiseau(L, S0, PIGEONS[4], vie(T, 3, { tasse: 0.7 * k01(T, e.pige1 + 0.15, e.pige1 + 0.45), gonfle: 0.5 })); } }
      break;
    }
    case "place": auSol(L, T, [[-1.4, 4.4, 0.7, 1], [0.6, 5.1, -0.4, 2], [1.7, 4.2, -1.0, 3], [-0.4, 6.0, 0.2, 4], [2.4, 5.8, -1.3, 0], [-2.4, 5.6, 1.1, 5]], e.envol2); auSol(L, T, [[-1.6, 7.4, 0.5, 2], [1.9, 8.0, -0.7, 4], [0.5, 8.9, 0.2, 1]]); break;
    case "dame": { for (let i = 0; i < 2; i++) { const a = T * (1.9 + i * 0.4) + i * 3, b = Math.sin(T * 26 + i), p: V3 = [-3.95 + 0.62 * Math.sin(a), 1.95 + 0.22 * Math.sin(a * 1.7) - 0.35, -0.75 + 0.2 * Math.cos(a)], M = tr(null, p, [0.5, a, 0], 1); for (const s of [-1, 1]) B(L, [s * 0.075, 0, 0], [0.14, 0.012, 0.17], i ? "#FFD23A" : "#8FD0FF", "mat", M, [0, 0, s * (0.2 + 0.9 * Math.abs(b))]); } auSol(L, T, [[-5.3, -0.2, 0.9, 2], [-3.1, 0.5, -0.8, 3]]); break; }
    case "gardien": { const g = statue(1).sq; [[g.coudeG, 0.1, 3], [g.coudeD, -0.1, 1]].forEach(([M, r, i]) => { const q = pt(M as M4, [0, -0.12, 0]); oiseau(L, tr(null, [q[0], q[1] + 0.21, q[2]], [0, -0.4 + (r as number) * 4, 0], 0.66), PIGEONS[i as number], vie(T, i as number, { tasse: 0.4 })); }); auSol(L, T, [[5.4, 2.5, 0.8, 4], [7.4, 2.3, -0.9, 0]]); break; }
    case "monsieur": case "quarante": if (pl === "monsieur") auSol(L, T, [[2.6, 1.0, 0.8, 1], [4.9, 0.7, -0.8, 5]]); break;
    case "moi": case "ami": case "quatre": auSol(L, T, [[-1.35, 2.7, 0.7, 1], [1.5, 3.1, -0.8, 3], [-0.5, 3.6, 0.3, 5]]); break;
    case "pigeon": case "six": auSol(L, T, [[-1.3, 3.0, 0.7, 3], [1.55, 2.7, -0.9, 4]]); break;
    case "pieds": { for (const m of [unDe(d, "malo", T)]) if (m) for (const s of [m.sq.piedG, m.sq.piedD] as M4[]) eclat(L, T, t(d, 5, 5) + (s === m.sq.piedD ? 0.12 : 0), pt(s, [0, 0.05, 0.5]), 1.2); break; }
    case "partir": case "mais": { const m = unDe(d, "malo", T); if (m) { const p = pt(m.sq.piedD as M4, [0, -0.12, 0.1]); souffle(L, T, e.repose + 0.2, p, 12); } break; }
    case "bottes": { const m = unDe(d, "malo", T); if (m) { eclat(L, T, e.pousse + 0.02, pt(m.sq.brasD, [-0.26, -0.1, 0.25]), 1.3); souffle(L, T, e.pousse + 0.05, [m.p[0], 0, 1.4], 8); } break; }
    case "menton": { const m = unDe(d, "malo", T); void m; break; }
    case "soir": case "assoit": case "trois": case "question": vapeur(L, [7.7, 1.35, 1.6], T, cam.pos, { n: 3, h: 0.6, r: 0.25, force: 0.16 }); poussiere(L, T, { c: [0, 3, 0], s: [14, 5, 8] }, 34, "#FFD89A", 0.9); break;
  }
  if (ou === "nuit" && !mini) {
    if (pl === "menton") dodo(L, T, [[-2.0, 2.5, 0.7, 1], [2.05, 2.9, -0.6, 3], [-1.1, 5.4, 0.4, 5], [1.35, 6.0, -0.8, 4]]);
    else if (pl === "quarante" || (pl === "effet" && T < e.repart)) dodo(L, T, [[4.75, 1.05, -0.5, 1], [3.45, 0.3, 0.3, 4]]);
    else if (pl === "effet") auSol(L, T, [[4.75, 1.05, -0.5, 1], [3.45, 0.3, 0.3, 4]]);
    else dodo(L, T, [[-2.0, 2.5, 0.7, 1], [1.95, 2.7, -0.6, 3]]);
  }
  if (pl === "demain") auSol(L, T, [[PAN[0] + 0.5, PAN[2] + 2.2, 0.6, 3], [PAN[0] - 0.9, PAN[2] + 2.9, 1.0, 5]]);
  if (ou === "nuit") poussiere(L, T, { c: [1.5, 2.4, -0.4], s: [9, 4, 5] }, pl === "effet" ? 40 : 14, "#FFE0A0", pl === "effet" ? 1.0 : 0.6);
  if (pl === "effet") { // des étincelles douces montent des statues
    const k = k01(T, e.repart, e.jaillit + 0.5); if (k > 0) STATUES.forEach((s, i) => { for (let j = 0; j < 4; j++) { const q = ((T * 0.55 + alea(i * 7 + j)) % 1), r = 0.5; S(L, [s.p[0] + Math.sin(j * 1.7 + i) * r, 0.8 + 2.8 * q, s.p[2] + 0.4 + Math.cos(j * 1.7 + i) * r * 0.5], [0.07 * k * Math.sin(PI * q), 0.07 * k * Math.sin(PI * q), 0.07], "#FFD468", "lum", null, 1.0); } });
  }
  return L;
}
void acteurs; void teteDe; void vers; void Y; void cy;
