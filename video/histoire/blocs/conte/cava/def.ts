/**
 * « Règle n°20 » (cava) — le MONDE : quel lieu, quels acteurs, objets mobiles, effets (éclats, lumière qui sort des fentes, souffle, avant-plan flou),
 * lumière selon l'émotion. La lumière des fissures éclaire vraiment les visages (lampes accrochées). PUR.
 */
import { ASSISE, chaise, devant, eclats, feuilles, poussiere, rai, repere, suspension, tasse, vapeur } from "../atelier/decors";
import { bx, cy, liste, sp, type ListeO } from "../atelier/dessin";
import { surface } from "../atelier/fissures";
import { ECLAIRAGES, type DefMonde, type Eclairage, type Lampe } from "../atelier/Scene";
import type { ActeurM } from "../atelier/persos";
import { PI, alea, borne, fen, k01, lisse, mel, pt, tr, type V3 } from "../fleurs/poses";
import type { squelette } from "../physique/mouvement";
import { P_MINI, acteurs, mainPoele, sqBoum } from "./acteurs";
import { LAMPE, PLAFOND, TABLE, TABLE_S, fixe, panneau, plageDuParc, type Lieu } from "./decors";
import { BLANC, BLANC_RY, E, ECH, S, balance, estMini, etatSami, seg, tempsEclats, type Donnees, type Seg } from "./histoire";
import { eclatsDe, papiers } from "./explosion";
import { boutDoigt, crepe, gant } from "./objets";
import { loc } from "./acteurs";

type SqP = ReturnType<typeof squelette>;
const LIEU: Record<Seg, Lieu> = {
  s1p1: "rue", s1p2: "rue", s2p1: "rue", s2p2: "rue", s3p1: "boulangerie", s3p2: "classe", s3p3: "classe", s4p1: "rue", s4p2: "rue", s4p3: "cuisine-jour",
  s5p1: "rue", s5p2: "parc", s5p3: "cuisine-jour", s6p1: "cuisine", s6p2: "cuisine", s6p3: "cuisine", s7p1: "cuisine", s7p2: "cuisine", s7p3: "cuisine", s7p4: "cuisine",
  s8p1: "cuisine", s8p2: "cuisine", s8p3: "cuisine", s9p1: "cuisine", s9p2: "cuisine", s10p1: "cuisine", s10p2: "cuisine", s10p3: "cuisine",
  s11p1: "parc", s11p2: "parc", s12p1: "parc", s12p2: "parc",
};
/** Dernière liste d'acteurs calculée (le dessin, la lumière et les effets lisent le même instant). */
const garde = new WeakMap<Donnees, { T: number; A: ActeurM[] }>();
export function gens(d: Donnees, T: number): ActeurM[] {
  const g = garde.get(d);
  if (g && g.T === T) return g.A;
  const A = acteurs(d, T);
  garde.set(d, { T, A });
  return A;
}
export const sqDe = (d: Donnees, T: number, id: string): SqP | undefined => gens(d, T).find((a) => a.id === id)?.sq as SqP | undefined;

// ------------------------------------------------------------------ Objets mobiles
/** Crêpe : dans la poêle, puis deux vols avec retournement. */
export function etatCrepe(d: Donnees, T: number): { p: V3; r: V3; vol: boolean } {
  const e = E(d), base = (t: number): V3 => { const m = mainPoele(d, t); return [m[0] + 0.34, m[1] + 0.1, m[2] + 0.62]; };
  for (const [t0, h, n] of [[e.crepe1, 1.75, 1], [e.crepe2, 2.0, 1.5]] as const) {
    const D = 0.82 + 0.1 * (h - 1.15), u = (T - t0) / D;
    if (u > 0 && u < 1) { const a = base(t0), b = base(t0 + D); return { p: [mel(a[0], b[0], u) + 1.05 * Math.sin(PI * u) ** 0.6, mel(a[1], b[1], u) + 4 * h * u * (1 - u), mel(a[2], b[2], u)], r: [u * 2 * PI * n, 0.3, 0.15 * Math.sin(u * 9)], vol: true }; }
  }
  return { p: base(T), r: [0, 0.3, 0], vol: false };
}
function dinette(L: ListeO, T: number, jour: boolean, s: number): void {
  const y = TABLE_S[1], soufle = s > 0;
  const as = (p: V3, c: string) => { cy(L, [p[0], y + 0.02, p[2]], [0.5, 0.03, 0.5], c, "lisse", undefined, null, undefined, false); cy(L, [p[0], y + 0.036, p[2]], [0.36, 0.02, 0.36], "#FFFFFF", "lisse", undefined, null, undefined, false); };
  as([-0.55, 0, -1.4], "#BFD8E0"); as([0.6, 0, -1.4], "#BFD8E0");
  if (jour) { for (let i = 0; i < 9; i++) bx(L, [-0.55 + 0.1 * Math.sin(i * 2.4), y + 0.06 + 0.012 * i, -1.4 + 0.1 * Math.cos(i * 2.4)], [0.24, 0.045, 0.045], i % 2 ? "#F2D07A" : "#E8BC5A", "lisse", [0, i * 0.9, 0], null, undefined, false); sp(L, [-0.55, y + 0.17, -1.4], [0.2, 0.09, 0.2], "#C8402E", "lisse"); }
  tasse(L, [0.62, y, -1.85], "#E8553A"); tasse(L, [-0.42, y, -1.95], "#3A6A9A");
  // à la place du père : un verre retourné sur sa serviette, sa lettre
  bx(L, [0.02, y + 0.01, -2.0], [0.4, 0.015, 0.3], "#C8503A", "tissu", [0, 0.1, 0], null, undefined, false); cy(L, [0.02, y + 0.12, -2.0], [0.17, 0.22, 0.17], "#DDF0F4", "verre", soufle ? [0, 0, 0] : undefined, null, undefined, false);
  cy(L, [0.05, y + 0.14, -1.45], [0.3, 0.28, 0.3], "#E8DCC4", "lisse", undefined, null, undefined, false); // pot de fleurs
  for (let i = 0; i < 5; i++) { const a = i * 1.26, b = 0.12 * Math.sin(T * 1.2 + i) + (soufle ? 0.4 * Math.exp(-s / 0.8) : 0.02); cy(L, [0.05 + 0.08 * Math.sin(a), y + 0.42, -1.45 + 0.08 * Math.cos(a)], [0.025, 0.32, 0.025], "#4E8A3E", "mat", [0.3 * Math.cos(a) + b, 0, -0.3 * Math.sin(a)], null, undefined, false); sp(L, [0.05 + 0.16 * Math.sin(a), y + 0.6, -1.45 + 0.16 * Math.cos(a) + b * 0.3], [0.15, 0.13, 0.15], ["#F2C23C", "#E86A8A", "#FFFFFF"][i % 3], "tissu"); }
}
function mobile(d: Donnees, T: number, ou: string): ListeO {
  const L = liste(), s = seg(d, T), e = E(d);
  if (estMini(T)) { dinette(L, 40, false, 0); bx(L, [0, PLAFOND + 0.1, 0], [16, 0.2, 9], "#8A6A5C", "mat", undefined, null, undefined, false); return L; } // plafond : le ciel dépassait du mur dans ce cadre
  if (ou === "rue" && T < e.c.s3p1) panneau(L, 20);
  if (s === "s12p1") panneau(L, 21);
  if (s === "s5p2") plageDuParc(L, T);
  if (ou === "cuisine" || ou === "cuisine-jour") {
    suspension(L, LAMPE, PLAFOND, "#D8703A", ou === "cuisine" ? 1 : 0.1, balance(d, T));
    dinette(L, T, ou === "cuisine-jour", tempsEclats(T - e.boum));
    if (T > e.c.s8p1) gant(L, tr(null, [0.72, TABLE_S[1] + 0.1, -1.12], [PI / 2, 0, -0.5]), 1, { pli: 0.1 });
  }
  if (s === "s4p3") { const c = etatCrepe(d, T); crepe(L, c.p, c.r); }
  return L;
}

// ------------------------------------------------------------------ Effets
/** Petits éclats de porcelaine qui sautent d'une fissure à l'instant `t0`. */
const saute = (L: ListeO, T: number, t0: number, p: V3, dir: V3, n = 12, e = 0.055, sol = 0, temps = 0.62) => {
  eclats(L, T, t0, p, { n, v: 1.3, dir, c: ["#FFFDF4", "#F0C09A", "#FFD27A"], k: "lisse", e, sol, g: Math.round(t0 * 100), temps });
  etincelles(L, T, t0, p, dir, n);
};
/** Poussière d'or lumineuse. */
function etincelles(L: ListeO, T: number, t0: number, p: V3, dir: V3, n: number, vie = 0.7, v = 1.1): void {
  const u = (T - t0) / vie;
  if (u < 0 || u > 1) return;
  for (let i = 0; i < n; i++) {
    const q = Math.round(t0 * 50) + i, a = alea(q * 3) * 2 * PI, w = v * (0.3 + 0.9 * alea(q * 7)), t = (T - t0), e = 0.022 * (1 - u) * (0.6 + alea(q));
    sp(L, [p[0] + (Math.cos(a) * 0.6 + dir[0]) * w * t, p[1] + (0.7 * alea(q * 5) + dir[1] * 0.3) * w * t - 1.1 * t * t, p[2] + (Math.sin(a) * 0.6 + dir[2]) * w * t], [e, e, e], "#FFD070", "lum", undefined, null, 3);
  }
}
/** L'éclat de l'image 0 : un tesson de joue qui se détache et tombe lentement devant l'œil. */
export function tesson(d: Donnees, T: number): V3 | null {
  const sq = sqDe(d, 0.0, "noe"), u = T - 0.0;
  if (!sq || u > 1.74) return null;
  const a = surface(sq, "joueG", [0.33, -0.06], 0.05);
  const t = u + 0.16;
  return [a[0] + 0.12 * t, a[1] + 0.12 * t - 0.62 * t * t, a[2] + 0.2 * t];
}
function effets(d: Donnees, T: number, cam: { pos: V3; look: V3; fov: number }, ou: string): ListeO {
  const L = liste(), s = seg(d, T), e = E(d);
  const noe = sqDe(d, T, "noe"), sa = sqDe(d, T, "sami");
  if (estMini(T)) { // poussière d'or autour de la main
    poussiere(L, 40, { c: [0, 2.2, -1], s: [5, 3, 4] }, 40, "#FFD898", 1.1);
    if (sa) for (let i = 0; i < 16; i++) { const p = pt(sa.coudeD, [0.7 * (alea(i) - 0.5), -0.2 - 0.9 * alea(i * 3), 0.7 * (alea(i * 5) - 0.5)]), k = 0.014 + 0.012 * alea(i * 7); sp(L, p, [k, k, k], "#FFD070", "lum", undefined, null, 2.2); }
    return L;
  }
  if (ou === "rue") poussiere(L, T, { c: [0, 2.4, -1], s: [6, 4, 6] }, 36, "#FFE0A8", 1.3);
  if (ou === "boulangerie") { poussiere(L, T, { c: [0, 2.4, -1], s: [6, 3.6, 4] }, 50, "#FFF0D0", 1.2); vapeur(L, [1.6, 1.3, -1.0], T, cam.pos, { n: 3 }); vapeur(L, [-1.35, 1.7, -0.95], T + 3, cam.pos, { n: 3 }); rai(L, [4.0, 3.4, -0.3], [0.8, 0.4, -0.2], 1.5, cam.pos, 0.2); }
  if (ou === "classe") { poussiere(L, T, { c: [-1, 2.6, 0], s: [6, 4, 7] }, 60, "#FFF4DC", 1.2); rai(L, [-4.4, 3.6, -1.2], [-0.6, 0.2, 0.4], 1.6, cam.pos, 0.18); rai(L, [-4.4, 3.6, 3.4], [-0.6, 0.2, 4.6], 1.6, cam.pos, 0.18); }
  if (ou === "cuisine-jour") { poussiere(L, T, { c: [-1, 2.4, -1], s: [6, 4, 5] }, 50, "#FFF0D0", 1.2); rai(L, [-2.05, 3.6, -4.1], [-0.6, 0.6, -0.6], 1.4, cam.pos, 0.08); vapeur(L, [0, 2.1, -3.85], T, cam.pos, { n: 4 }); }
  if (ou === "cuisine") { poussiere(L, T, { c: [0, 2.2, -1], s: [5, 3, 4] }, 40, "#FFD898", 1.1); if (T < e.boum) vapeur(L, [0, 2.1, -3.85], T, cam.pos, { n: 4 }); }
  if (ou === "parc") { feuilles(L, T, { c: [0, 3, -4], s: [9, 6, 10] }, 14, ["#FFFFFF", "#FFD8E4", "#F2E8A0"], 0.45); poussiere(L, T, { c: [0, 2, -2], s: [6, 3, 6] }, 40, "#FFF8D8", 1.3); papillon(L, T); }
  switch (s) {
    case "s1p1": case "s1p2": {
      const q = tesson(d, T);
      if (q) { const M = tr(null, q, [T * 2.6 + 0.5, 0.4 + T * 1.2, T * 3.1]); bx(L, [0, 0, 0], [0.13, 0.1, 0.022], "#F4CBA8", "lisse", undefined, M, undefined, false); bx(L, [0.045, 0.05, 0], [0.07, 0.05, 0.022], "#F4CBA8", "lisse", [0, 0, 0.6], M, undefined, false); bx(L, [0, -0.048, 0], [0.128, 0.014, 0.018], "#FFC050", "lum", undefined, M, 3, false); }
      if (noe) for (const [t0, uv] of [[-0.3, [0.24, -0.16]], [0.42, [0.24, -0.12]], [0.9, [0.18, -0.26]], [e.sursaut + 0.32, [0.42, -0.24]]] as Array<[number, [number, number]]>) saute(L, T, t0, surface(sqDe(d, T, "noe")!, "joueG", uv, 0.03), [0.35, 0.3, 0.7], 11, 0.05);
      break;
    }
    case "s2p1": case "s2p2": {
      const b = sqDe(d, T, "blanc")!;
      for (const [dt, uv] of [[0.12, [0.3, -0.02]], [0.4, [0.22, -0.16]], [0.7, [0.2, -0.3]]] as Array<[number, [number, number]]>) saute(L, T, e.ment + dt, surface(b, "joueG", uv, 0.03), [-0.2, 0.3, 0.7], 14, 0.07, 0, 0.8);
      if (s === "s2p2") {
        if (T >= e.doigt && T < e.pris) { const q = doigtTombe(d, T); boutDoigt(L, q.p, q.r, "#F2CBA8", 1.05, 2.8); }
        saute(L, T, e.doigt, pt(b.coudeD, [0, -0.6, 0.13]), [0, 0.2, 0.4], 10, 0.05, 0, 0.8); saute(L, T, e.pose, loc(BLANC, BLANC_RY, 1, [0.2, 0.06, 0.92]), [0, 0.7, 0], 14, 0.05, 0, 0.9);
      }
      break;
    }
    case "s3p1": saute(L, T, e.oreille, pt(sqDe(d, T, "boul")!.tete, [0.52, 0.4, 0]), [0.5, 0.4, 0.4], 14, 0.055, 1.17, 0.8); break;
    case "s3p2": {
      const p = sqDe(d, T, "prof")!;
      saute(L, T, e.clac1, surface(p, "joueD", [-0.3, -0.12], 0.04), [-0.4, 0.3, 0.6], 9, 0.04, 0, 0.8); saute(L, T, e.clac2, surface(p, "front", [-0.03, 0.2], 0.04), [0, 0.5, 0.6], 9, 0.04, 0, 0.8);
      break;
    }
    case "s5p2": for (let i = 0; i < 3; i++) { const w = (T * 1.4 + i * 0.33) % 1, a = i * 2.1; sp(L, [-0.45 + Math.sin(a) * 0.5, 0.24 + 0.5 * w - 0.6 * w * w, 0.62 + Math.cos(a) * 0.34], [0.05, 0.07, 0.05], "#BFE8FF", "lisse"); } break;
    case "s6p1": case "s6p2": if (sa) { const p = pt(sa.coudeD, [0, -0.45, 0]); etincelles(L, T, e.cede, p, [0.5, 0.6, 0.4], 26, 1.0, 1.6); saute(L, T, e.cede, p, [0.4, 0.5, 0.3], 14, 0.05); if (T > e.c.s6p2) for (let i = 0; i < 9; i++) etincelles(L, T, e.c.s6p2 + i * 0.3, pt(sa.coudeD, [-0.22, -0.32 - 0.13 * (i % 4), -0.2 + 0.13 * ((i * 3) % 4)]), [0.1, 0.3, 0.3], 1, 1.1, 0.5); } break;
    case "s6p3": if (sa) { const a = pt(sa.coudeD, [0, -0.75, -0.04]), t = T - e.bout; if (t > 0) boutDoigt(L, [a[0] + 0.05 * t, Math.max(0.05, a[1] - 3.2 * t * t), a[2]], [t * 6, 0.3, t * 5], "#E8B48E", 1.05); } break;
    case "s7p1": if (sa) { for (let i = 0; i < 4; i++) etincelles(L, T, e.manche + 0.15 + i * 0.16, surface(sa, "avantD", [0.02, 0.1 - 0.08 * i], 0.03, true), [0.2, 0.4, 0.6], 8, 0.7, 0.8); for (let i = 0; i < 4; i++) saute(L, T, e.col + 0.35 + i * 0.35, surface(sa, "machoire", [-0.16 - 0.05 * i, -0.3 + 0.08 * i], 0.03), [-0.1, 0.4, 0.6], 8, 0.04, 0, 0.6); } break;
    case "s8p3": if (noe) { for (let i = 0; i < 7; i++) { const u = i / 6, uv: [number, number] = [mel(0.6, 0.16, u), mel(0.16, -0.36, u)]; etincelles(L, T, mel(e.or0, e.or1 - 0.1, u), surface(noe, "joueG", uv, 0.03), [-0.3, 0.6, 0.5], 4, 0.8, 0.9); } } break;
    case "s9p1": case "s9p2": if (sa) for (let i = 0; i < 12; i++) { const t0 = e.tremble + 0.3 + i * 0.4; saute(L, T, t0, surface(sa, i % 3 ? "torse" : "machoire", i % 3 ? [-0.2 + 0.12 * (i % 4), 0.3 - 0.08 * (i % 5)] : [-0.2, -0.2], 0.04), [0.3, 0.3, 0.5], 9, 0.045, 0, 0.7); } break;
    default:
  }
  if (T >= e.boum - 1.2 && T < e.boum && sa) { // la lumière sort de partout, les éclats lévitent
    const k = borne((T - e.boum + 1.2) / 1.2);
    for (let i = 0; i < 40; i++) { const a = i * 2.4 + T * 0.6, r = mel(1.7, 0.75, k * k) * (0.8 + 0.4 * alea(i)), y = 0.3 + 2.6 * alea(i * 3) + 0.2 * Math.sin(T * 3 + i); bx(L, [S[0] + Math.sin(a) * r, y, S[2] + Math.cos(a) * r], [0.05, 0.02, 0.07], i % 3 ? "#FFFDF4" : "#FFC24A", i % 3 ? "lisse" : "lum", [T * 3 + i, i, T * 2], null, 2.4, false); }
  }
  if (T >= e.boum) {
    const sm = tempsEclats(T - e.boum), e2 = eclatsDe(sqBoum(d), sm, mel(1.7, 0.6, k01(sm, 0.1, 1.1)), [S[0] + 0.1, S[2] + 0.05, 0.62]);
    for (const q of e2.b) { const m = q.m.elements, dd = Math.hypot(m[12] - cam.pos[0], m[13] - cam.pos[1], m[14] - cam.pos[2]); if (dd > 0.42) L.b.push(q); }
    if (sm < 0.5) { // onde de choc : anneau de poussière d'or au sol et coquille de lumière
      const k = borne(sm / 0.42), r = 0.5 + 4.2 * lisse(k);
      for (let i = 0; i < 46; i++) { const a = (i / 46) * 2 * PI; bx(L, [S[0] + Math.sin(a) * r, 0.06, S[2] + Math.cos(a) * r], [0.34, 0.03, 0.16 * (1 - k) + 0.01], "#FFD88A", "lum", [0, a, 0], null, 2.2 * (1 - k), false); }
    }
    for (let i = 0; i < 60; i++) { const a = alea(i * 3) * 6.28, r = 0.4 + 3.4 * alea(i * 7) * borne(sm / 0.5), y = 0.4 + 3.2 * alea(i * 5) + 0.15 * Math.sin(T * 0.9 + i); sp(L, [S[0] + Math.sin(a) * r, y, S[2] + Math.cos(a) * r], [0.022, 0.022, 0.022], "#FFD98A", "lum", undefined, null, 1.6 * (1 - k01(T, e.court, e.court + 2.2) * 0.6)); }
  }
  if (ou === "cuisine") papiers(L, tempsEclats(T - e.boum), T);
  avantPlan(L, d, T, s, cam);
  if (s === "s12p2" && T > e.ecran) fenteObjectif(L, cam, borne((T - e.ecran) / 0.7), T);
  return L;
}
/** Chute du bout de doigt, petit rebond, immobile au sol. */
export function doigtTombe(d: Donnees, T: number): { p: V3; r: V3 } {
  const e = E(d), u = borne((T - e.doigt) / (e.pose - e.doigt)), a = loc(BLANC, BLANC_RY, 1, [-0.62, 1.74, 0.72]), b = loc(BLANC, BLANC_RY, 1, [0.2, 0.05, 0.92]), r = T - e.pose, saut = r > 0 && r < 0.26 ? 4 * 0.16 * (r / 0.26) * (1 - r / 0.26) : 0;
  return { p: [mel(a[0], b[0], u), mel(a[1], b[1], u * u) + saut, mel(a[2], b[2], u)], r: [u * 9, 0.5, mel(0.3, PI / 2, u)] };
}
function papillon(L: ListeO, T: number): void {
  for (let i = 0; i < 2; i++) { const a = T * 0.8 + i * 3, p: V3 = [Math.sin(a) * 1.8 - 0.4 + i, 1.5 + 0.35 * Math.sin(T * 2.3 + i), -3 + Math.cos(a * 0.7) * 1.2], b = Math.sin(T * 26 + i) * 0.9; for (const s of [-1, 1]) bx(L, [s * 0.07, 0, 0], [0.13, 0.01, 0.16], i ? "#F2A03C" : "#FFFFFF", "tissu", [0, 0, s * b], tr(null, p, [0.3, a, 0]), undefined, false); }
}
/** Premier plan flou : la profondeur de chaque plan. */
function avantPlan(L: ListeO, d: Donnees, T: number, s: Seg, cam: { pos: V3; look: V3; fov: number }): void {
  const V = (u: number, v: number, z: number) => devant(cam, u, v, z);
  switch (s) {
    case "s2p2": case "s4p1": { const p = V(-1.05, -0.86, 1.5); for (let i = 0; i < 9; i++) sp(L, [p[0] + 0.12 * Math.sin(i * 2.1), p[1] + 0.1 * Math.cos(i * 1.7) + 0.02 * Math.sin(T * 1.5 + i), p[2] + 0.1 * Math.sin(i * 3)], [0.15, 0.13, 0.15], i % 3 ? "#4E8A3E" : "#E8553A", "tissu"); break; }
    case "s3p2": { const p = V(1.0, -0.98, 1.3), a = tr(null, p, [0, 0.3, 0], 0.8); cy(L, [0, 0, 0], [0.26, 0.42, 0.26], "#3A6A9A", "lisse", undefined, a, undefined, false); for (let i = 0; i < 5; i++) cy(L, [0.07 * Math.sin(i * 1.3), 0.34, 0.07 * Math.cos(i * 1.3)], [0.035, 0.46, 0.035], ["#E8B04A", "#D8283A", "#5AA85A", "#F4F0E4", "#8A4A8A"][i], "mat", [0.2 * Math.cos(i), 0, 0.2 * Math.sin(i * 1.3)], a, undefined, false); break; }
    case "s3p3": { const p = V(0.98, -0.95, 1.2); sp(L, p, [0.26, 0.25, 0.26], "#C8282E", "lisse"); cy(L, [p[0], p[1] + 0.14, p[2]], [0.02, 0.08, 0.02], "#4A3018", "mat", undefined, null, undefined, false); break; }
    case "s4p3": case "s6p1": case "s8p1": { const p = V(s === "s8p1" ? 1.0 : -1.02, -1.02, 1.3), a = tr(null, p, [0, 0.4, 0], 0.72); cy(L, [0, 0, 0], [0.3, 0.5, 0.3], "#4A5A6A", "lisse", undefined, a, undefined, false); for (let i = 0; i < 5; i++) cy(L, [0.07 * Math.sin(i * 1.3), 0.4, 0.07 * Math.cos(i * 1.3)], [0.035, 0.5, 0.035], i % 2 ? "#B8782E" : "#C8CED6", "bois", [0.2 * Math.cos(i), 0, 0.2 * Math.sin(i * 1.3)], a, undefined, false); break; }
    case "s11p1": case "s12p1": { for (let i = 0; i < 9; i++) { const u = i % 2 ? -1.05 + 0.07 * i : 1.05 - 0.07 * i, p = V(u, -0.95 + 0.05 * alea(i), 1.3 + 0.1 * i); bx(L, p, [0.02, 0.36, 0.02], "#5E9A46", "mat", [0, 0, 0.14 * Math.sin(T * 1.6 + i)], null, undefined, false); if (i % 3 === 0) sp(L, [p[0], p[1] + 0.2, p[2]], [0.13, 0.1, 0.13], i % 2 ? "#E8B434" : "#B4ABA2", "mat"); } break; }
    default:
  }
}
/** Toute fin : une petite fissure dorée court dans le coin de l'image, comme si la réponse du spectateur fendait l'écran. */
function fenteObjectif(L: ListeO, cam: { pos: V3; look: V3; fov: number }, k: number, T: number): void {
  const Tq: Array<Array<[number, number]>> = [[[1.02, 0.86], [0.86, 0.8], [0.8, 0.7], [0.66, 0.68], [0.6, 0.58], [0.5, 0.56]], [[0.8, 0.7], [0.84, 0.58], [0.76, 0.5]], [[0.66, 0.68], [0.56, 0.76]]];
  Tq.forEach((P, q) => { const K = borne(k * 1.5 - q * 0.3) * (P.length - 1); for (let i = 1; i < P.length && i - 1 < K; i++) { const u = Math.min(1, K - i + 1), a = devant(cam, P[i - 1][0], P[i - 1][1], 1), b0 = devant(cam, P[i][0], P[i][1], 1), b: V3 = [mel(a[0], b0[0], u), mel(a[1], b0[1], u), mel(a[2], b0[2], u)]; const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), z = Math.atan2(b[1] - a[1], b[0] - a[0]), m: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]; bx(L, m, [l + 0.004, q ? 0.004 : 0.0065, 0.002], "#2C130B", "sans", [0, 0, z], null, undefined, false); bx(L, [m[0], m[1], m[2] + 0.002], [l + 0.003, q ? 0.0018 : 0.003, 0.001], "#FFBE48", "lum", [0, 0, z], null, 2.6 + 0.4 * Math.sin(T * 6), false); } });
}

// ------------------------------------------------------------------ Lumière
const JAUNE = "#FFB850";
/** Miniature 2 : l'or des fissures éclaire le visage par en bas, un appoint chaud de face, la lampe de la cuisine en contre-jour. */
const LUM_MINI: Eclairage = { ...ECLAIRAGES.interieurNuit, hemi: ["#B0A2C4", "#6A4C3E", 0.7], envI: 0.3, appoint: ["#FFDCB8", 0.25], lampes: [{ p: [P_MINI[0] - 0.05, 1.75, P_MINI[2] + 1.15], c: JAUNE, i: 0.9, dd: 3.4 }, { p: [1.6, 3.5, 5.4], c: "#FFD6AC", i: 12, dd: 13 }, { p: [LAMPE[0], 3.2, LAMPE[2]], c: "#FFC47A", i: 5, dd: 10 }] };
function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  if (estMini(T)) return LUM_MINI;
  const e = E(d), s = seg(d, T), Lp: Lampe[] = [];
  const noe = sqDe(d, T, "noe"), sa = sqDe(d, T, "sami");
  const joue = (i: number) => { if (noe) Lp.push({ p: surface(noe, "joueG", [0.42, -0.12], 0.42), c: JAUNE, i, dd: 3.2 }); };
  if (ou === "rue") {
    if (T < e.c.s3p1) { // fin d'après-midi dorée
      if (s === "s1p1" || s === "s1p2") joue(0.55 + 0.15 * Math.sin(T * 9));
      if (T > e.ment && T < e.c.s3p1) { const b = sqDe(d, T, "blanc"); if (b) Lp.push({ p: surface(b, "joueG", [0.4, -0.1], 0.5), c: JAUNE, i: 0.3 * k01(T, e.ment, e.ment + 0.4), dd: 3 }); }
      return { ...ECLAIRAGES.soir, hemi: ["#F4C6B0", "#8A6458", 0.78], soleil: { dir: [0.55, 0.5, 0.62], c: "#FFC890", i: 2.5, ombre: 0.7 }, appoint: ["#FFE2CC", 0.2], lampes: [...Lp, { p: [-3.0, 4.9, -1.2], c: "#FFC070", i: 9, dd: 9 }] };
    }
    return { ...ECLAIRAGES.jour, soleil: { dir: [0.5, 0.75, 0.6], c: "#FFEBC6", i: 2.6, ombre: 0.72 } };
  }
  if (ou === "boulangerie") return { ...ECLAIRAGES.interieur, soleil: { dir: [0.75, 0.6, 0.5], c: "#FFDDA8", i: 2.0, ombre: 0.7 }, lampes: [{ p: [0, 4.6, 0.4], c: "#FFD08A", i: 12, dd: 11 }, { p: [0.95, 2.4, -1.3], c: JAUNE, i: 0.35, dd: 2.4 }] };
  if (ou === "classe") return { ...ECLAIRAGES.interieur, soleil: { dir: s === "s3p3" ? [-0.7, 0.65, -0.55] : [-0.6, 0.7, 0.6], c: "#FFF0D0", i: 1.9, ombre: 0.7 }, hemi: ["#F4F4EC", "#A88A6A", 0.85], lampes: [{ p: [0, 5.0, s === "s3p3" ? -1.2 : 0.2], c: "#FFF0D8", i: 12, dd: 13 }] };
  if (ou === "cuisine-jour") return { ...ECLAIRAGES.interieur, soleil: { dir: [-0.35, 0.7, 0.7], c: "#FFEAC4", i: 2.0, ombre: 0.7 }, hemi: ["#FFF2DC", "#B08A62", 0.9], lampes: [{ p: [0, 4.6, 1.2], c: "#FFE2B4", i: 14, dd: 13 }] };
  if (ou === "parc") {
    if (T < e.c.s11p1) return { ...ECLAIRAGES.jour, soleil: { dir: [0.4, 0.9, 0.5], c: "#FFF4D0", i: 3.0, ombre: 0.75 } };
    return { ...ECLAIRAGES.jour, soleil: { dir: [-0.45, 0.62, 0.66], c: "#FFE9C0", i: 2.7, ombre: 0.7 }, hemi: ["#DCEBFF", "#C8C090", 0.95] };
  }
  // la cuisine, le soir : la lampe au-dessus de la table, la nuit bleue à la fenêtre, et l'or qui sort des corps
  const bal = balance(d, T), la: V3 = [LAMPE[0] + Math.sin(bal) * (PLAFOND - LAMPE[1]), PLAFOND - Math.cos(bal) * (PLAFOND - LAMPE[1]) - 0.55, LAMPE[2] + 0.25];
  const et = etatSami(d, T), boum = T >= e.boum, sm = tempsEclats(T - e.boum), triste = k01(T, e.c.s6p3, e.c.s7p1) * (1 - k01(T, e.or0, e.or1)), apres = k01(T, e.c.s10p3, e.court + 1);
  const reflet = s === "s6p2" ? 0.12 : s === "s7p1" ? mel(0.12, 1, k01(T, e.col - 0.1, e.col + 0.5)) : 1; // gros plan de la main : la suspension se reflétait dans la porcelaine
  Lp.push({ p: la, c: "#FFC47A", i: (mel(11, 7.5, triste) + 3 * apres) * reflet, dd: 11 });
  Lp.push({ p: [0.6, 3.4, 4.4], c: "#FFD2A0", i: mel(9, 6.5, triste) + 5 * apres, dd: 11 }); // plafonnier du couloir : on lit toujours les visages
  if (noe && T < e.or1 + 0.6 && T > e.c.s6p3) joue(0.4 + (s === "s8p3" ? 0.3 * fen(T, e.or0, e.or0 + 0.3, e.or1, e.or1 + 0.5) : 0));
  if (sa && !boum) {
    if (T > e.cede) Lp.push({ p: pt(sa.coudeD, [-0.75, -0.5, 0.65]), c: JAUNE, i: 0.85 + 0.1 * Math.sin(T * 5), dd: 3.6 });
    if (T > e.col) Lp.push({ p: pt(sa.tete, [-0.3, 0.05, 0.85]), c: JAUNE, i: 0.35 * et.visage * et.lum / 2.2, dd: 3.2 });
    if (T > e.tremble) Lp.push({ p: pt(sa.torse, [0, 0.6, 1.0]), c: "#FFC060", i: 0.4 * (et.lum - 1.8), dd: 6 });
  }
  if (boum) Lp.push({ p: [S[0] + 1.0, 2.5, S[2] + 2.1], c: "#FFD894", i: 70 * Math.exp(-sm / 0.08) + 4 * Math.exp(-sm / 0.7) + 1.6, dd: 14 });
  return { ...ECLAIRAGES.interieurNuit, hemi: [triste > 0.5 ? "#8A8CC8" : "#A294B8", "#5A4238", mel(0.62, 0.56, triste) + 0.12 * apres], envI: 0.24, appoint: ["#FFDCB8", 0.17], lampes: Lp };
}

export const DEF: DefMonde<Donnees> = {
  lieu: (d, T) => (estMini(T) ? "cuisine" : LIEU[seg(d, T)]),
  fixe: (ou) => fixe(ou),
  acteurs: gens,
  mobile,
  effets,
  lumiere,
  accroche: ["NE DIS PAS", "ÇA VA"],
  yAccroche: 0.12,
};
export { ASSISE, ECH, TABLE, chaise, repere };
