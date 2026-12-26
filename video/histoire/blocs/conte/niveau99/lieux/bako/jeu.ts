/**
 * Lieu « bako » : qui joue, où, comment. PUR, fonction de (d, T) : le film et le Short n°2 regardent les mêmes gestes.
 * Nino (niveau 9) et Bako (niveau 20). Les coups de Bako ne touchent jamais Nino : c'est leur vent qui l'emporte. `lent(d, T)` = le temps ralenti de la voix d'Elio.
 */
import type { ActeurM } from "../../../atelier/persos";
import { PI, alea, borne, debout, fen, k01, lisse, mel, mixP, pt, type Mb, type Pose, type V3 } from "../../../fleurs/poses";
import { flechit, mainDe, melAngle, plante, regarde, respire, saisir, squelette, suit, trajet, type P2 } from "../../../physique/mouvement";
import { corpsDe, semelle } from "../../../physique/corps";
import { ECH, F, FACE, perso, v2, type Donnees, type Face } from "../../commun";
import { doux } from "../../doux";
import { H, K, deb, fin, parle, type Seg } from "./coupe";
import { ARCHE, BORD, MARCHES, PILIER, R_PIL, X_MUR, Z_MUR, yMarche } from "./decor";
import { RADEAU, haut, lache } from "./sol";
import { duel } from "./duel";

export const EB = ECH.bako, EN = ECH.nino;
const EST = PI / 2, OUEST = -PI / 2;
const P0 = (o: Partial<Pose>): Pose => ({ bg: [0.02, 0.08, -0.08], bd: [0.02, 0.08, -0.08], jg: [0], jd: [0], tete: [0, 0, 0], ...o });
const vers = (a: V3, b: V3): number => Math.atan2(b[0] - a[0], b[2] - a[2]);
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
/** Le temps ralenti (« Et là, dans ma tête, j'ai entendu mon frère ») : presque arrêté, puis il repart. */
export function lent(d: Donnees, T: number): number {
  const k = K(d), a = k.frere - 0.05, b = k.regarde - 0.12, v = 0.07;
  return T < a ? T : T < b ? a + 0.35 * (1 - Math.exp(-(T - a) / 0.2)) + v * (T - a) : T - (b - a) + 0.35 + v * (b - a);
}
/** Aucune semelle sous le sol : on remonte le bassin de ce qu'il faut (mélanges de poses, glissades). */
function auSol(p: V3, ry: number, ech: number, pose: Pose, sol = p[1], w = 1): Pose { if (w < 0.01) return pose; const c = corpsDe(squelette(p, ry, pose, ech)), b = Math.min(semelle(c.piedG)[1], semelle(c.piedD)[1]) - sol; return b < 0 ? { ...pose, y: (pose.y ?? 0) - (w * b) / ech } : pose; }
const L0 = (d: Donnees, x: number) => lent(d, x);

// ------------------------------------------------------------------ Bako
/** Là où pend la lanterne (dessous), et l'instant du choc. */
export const LANTERNE: V3 = [2.2, 4.5, -2.4];
export const TABOURET: V3 = [-4.7, 0, -3.5];
const PB = [[ARCHE.x, -10.4], [ARCHE.x, -4.4], [0.3, -0.4]] as P2[];
/** Ses traversées : entrée ; les trois bosses ; vers le bord ; la charge. */
const jEntree = (d: Donnees) => { const k = K(d); return trajet(PB, k.linteau - 2.35 / 3 - 0.16, 3, { ry0: 0, ryFin: -1.35 }); };
const jLanterne = (d: Donnees) => trajet([v2(d) ? [-0.8, -1.2] : [5.0, -3.9], [2.2, -2.3], [0.7, 0.4]], K(d).bosses - 1.36, 2.4, { ryFin: -0.3 });
const CHARGE0: P2 = [-2.8, -0.6];
const jCharge = (d: Donnees) => trajet([CHARGE0, [0.2, -0.1], [RADEAU[0], RADEAU[2]]], K(d).charge - 0.1, 3, { arrivee: K(d).tape - 0.16, ry0: EST, ryFin: EST });

type Corps = { p: V3; ry: number; pose: Pose; face: Face; ouv?: 0 | 1 | 2; rx?: number; etat?: ActeurM["etat"]; posture?: ActeurM["posture"] };
const RIRE = F("joie", "haut", "rire"), SOURIRE = F("joie", "doux", "sourire"), BEAT = F("normal", "haut", "sourire");
/** Un coup de poing dans l'air : k 0 → armé → 1 lancé. `bras` droit. */
function frappe(T: number, t0: number, p: V3, ry: number, base: Pose): Pose {
  const arme = fen(T, t0 - 0.36, t0 - 0.1, t0 - 0.07, t0 + 0.03), va = k01(T, t0 - 0.07, t0 + 0.05) * (1 - k01(T, t0 + 0.75, t0 + 1.25));
  const q: Pose = { ...base, torse: (base.torse ?? 0) - 0.2 * arme + 0.16 * va, bg: [mel(mel(base.bg[0], 0.95, arme), -1.22, va), mel(0.2, 0.02, va), mel(mel(-0.1, -1.7, arme), -0.02, va)], bd: [mel(base.bd[0], -1.0, arme) + 0.55 * va, 0.25, mel(-0.1, -1.5, Math.max(arme, va))], y: -0.1 * arme - 0.18 * va };
  return plante(p, ry, EB, q, 0.36 + 0.1 * va);
}
/** Assis au bord, jambes dans le vide. */
const ASSIS: Pose = { y: 0.205 - 0.95, torse: 0.06, tete: [0, 0.02, 0], jg: [-1.5, 0.1, 1.36], jd: [-1.5, 0.1, 1.36], pg: 0.2, pd: 0.2, bg: [-0.62, 0.05, -0.62], bd: [-0.62, 0.05, -0.62] };
export const SIEGE_B: V3 = [BORD - 0.4, 0, -1.45], SIEGE_N: V3 = [BORD - 0.16, 0, 1.25];

/** Pend au bout d'un bras : la main `cote` est exactement en `cible`. */
function pend(cible: V3, ry: number, pose: Pose, cote: "g" | "d"): V3 { const h = pt(mainDe(squelette([0, 0, 0], ry, pose, EB), cote), [0, 0, 0]); return [cible[0] - h[0], cible[1] - h[1], cible[2] - h[2]]; }
/** Où est la main droite de Bako : posée sur le bord, puis elle glisse, puis Nino l'attrape. */
export function prise(d: Donnees, T: number): V3 {
  const k = K(d), t0 = k.attrape - 0.34, x0 = 1.16 + 0.12 * k01(T, k.laisser - 0.2, k.laisser + 0.3) + 0.1 * k01(T, k.laisser + 0.5, t0); if (T < t0) return [x0, 0.14, -0.72];
  const g = Math.min(1, (T - t0) / 0.34), apres0 = T - k.attrape, rebond = apres0 > 0 ? 0.1 * Math.exp(-apres0 / 0.35) * Math.sin(apres0 * 14) + 0.02 * Math.sin(T * 9) : 0, tenu0 = k01(T, k.attrape + 0.3, k.attrape + 1.1), monte = k01(T, k.appris - 0.2, k.finAppris + 0.8);
  const entraine = apres0 > 0 ? 0.24 * (1 - Math.exp(-apres0 / 0.5)) : 0; // son poids entraîne Nino : ses pieds glissent
  return [1.38 + 0.06 * g + entraine - 0.5 * monte, 0.14 + 0.16 * Math.sin(PI * g * 0.5) + 0.6 * rebond + 0.44 * tenu0 + 0.08 * monte, -0.72 + 0.14 * g];
}
function corpsBako(d: Donnees, T: number, s: Seg): Corps | null {
  const k = K(d), b0 = respire(P0({ bg: [0.04, 0.2, -0.25], bd: [0.04, 0.2, -0.25] }), T, 1), nez = (p: V3, ry: number, c: V3, f = 1) => regarde(p, ry, EB, c, f);
  if (s === "TOU-1") return null;
  if (s === "TOU-2" || s === "TOU-3" || s === "TOU-4") {
    const q = suit(jEntree(d), T, EB, () => 0, { amp: 0.9, haut: { bg: [0.15 + 0.35 * Math.sin(T * 4.6), 0.2, -0.35], bd: [0.15 - 0.35 * Math.sin(T * 4.6), 0.2, -0.35] } }), c = T - k.linteau, tape = c > 0 ? Math.exp(-c / 0.16) * Math.sin(Math.min(PI, c * 22)) : 0, ri = fen(T, k.linteau + 0.35, k.linteau + 0.6, k.neuf - 0.5, k.neuf - 0.2);
    let pose: Pose = { ...q.pose, torse: (q.pose.torse ?? 0) - 0.14 * tape + 0.06 * ri * Math.sin(T * 17), tete: [0, -0.5 * tape - 0.2 * ri, 0.06 * ri * Math.sin(T * 8.5)] };
    if (ri > 0) pose = { ...pose, bg: mb(pose.bg, [-0.5, 0.35, -1.35], ri), bd: mb(pose.bd, [0.2, 0.55, -1.4], ri * 0.8) };
    // il se penche sur le petit, la main en visière
    const pe = k01(T, k.neuf - 0.42, k.neuf + 0.15); if (pe > 0) { const n: V3 = [NINO0[0], 1.3, NINO0[2]], l = nez(q.p, q.ry, n); pose = plante(q.p, q.ry, EB, { ...pose, y: -0.3 * pe, torse: 0.62 * pe, tete: [l[0] * pe, mel(pose.tete?.[1] ?? 0, -0.2, pe) + 0.05 * Math.sin(T * 7) * pe, 0.1 * k01(T, k.envoient, k.envoient + 0.3)], bg: mb(pose.bg, [-0.55, 0.3, -0.55], pe), bd: mb(pose.bd, [-2.12, 0.12, -1.72], pe) }, mel(0.23, 0.36, pe)); }
    const face = c > -0.02 && c < 0.2 ? F("ferme", "haut", "ferme") : T > k.neuf - 0.4 ? F("grand", "haut", "sourire", [0, 0.2]) : ri > 0.3 ? RIRE : SOURIRE;
    return { p: q.p, ry: q.ry, pose, face, ouv: parle(d, T, "bneuf", "bfinenvoient") || (ri > 0.5 ? 1 : 0), etat: c > -0.1 && c < 0.5 ? { saisit: ["linteau", "mur"] } : undefined };
  }
  if (s === "COU-1" || s === "COU-2" || s === "COU-3" || s === "COU-4") {
    const u = L0(d, T), p: V3 = [0.3, 0, -0.4], ry = OUEST + 0.02, a = L0(d, k.coup1), b = L0(d, k.coup2 + 0.12); let pose = plante(p, ry, EB, { ...b0, torse: 0.08 }, 0.36);
    pose = u < a + 1.28 ? frappe(u, a, p, ry, pose) : frappe(u, b, p, ry, pose); const c = T > k.regarde - 0.1;
    if (!c) pose = { ...pose, tete: nez(p, ry, ouNino(d, T), 0.5) };
    else { // il se gratte la tête, il attend, il sourit : on voit ses bosses
      const g = k01(T, k.regarde - 0.1, k.regarde + 0.5); pose = { ...plante(p, ry, EB, { ...b0, torse: 0.1 }, 0.3), tete: [0.35 * Math.sin((T - k.regarde) * 1.3), 0.2, 0.1], bd: mb([-1.0, 0.2, -0.6], [-2.5, 0.35, -2.15 + 0.14 * Math.sin(T * 13)], g), bg: [0.2, 0.5, -1.2] };
    }
    return { p, ry, pose, face: c ? SOURIRE : u > a - 0.4 && u < a + 0.5 ? F("plisse", "haut", "sourire") : RIRE };
  }
  if (s === "COM-1") { // la lanterne
    const q = suit(jLanterne(d), T, EB, () => 0, { amp: 0.9 }), c = T - (k.bosses + 0.02), tape = c > 0 ? Math.exp(-c / 0.18) : 0, l = nez(q.p, q.ry, [-1.5, 3.4, 10]);
    return { p: q.p, ry: q.ry, pose: { ...q.pose, torse: (q.pose.torse ?? 0) - 0.1 * tape, tete: [l[0] * k01(c, 0.2, 0.6), -0.42 * tape + 0.02, 0.09 * Math.sin(T * 7) * k01(c, 0.3, 0.6)] }, face: c > 0 && c < 0.22 ? F("ferme", "haut", "o") : c >= 0.22 ? RIRE : BEAT, ouv: c > 0.45 ? 1 : 0, etat: { saisit: ["lanterne"] } };
  }
  if (s === "COM-2") { // le tabouret avec le pied, puis le pilier avec l'épaule, et il rit
    const q = suit(jBosses(d), T, EB, () => 0, { amp: 0.95 }), e = T - (k.cogne + 0.04), pied = e > 0 ? Math.exp(-e / 0.2) : 0, c = T - k.fichait, tape = c > 0 ? Math.exp(-c / 0.18) : 0;
    return { p: q.p, ry: q.ry, pose: { ...q.pose, roulis: 0.22 * tape, torse: (q.pose.torse ?? 0) + 0.2 * pied, tete: [mel(0, 0.45, k01(T, k.cogne + 0.1, k.cogne + 0.7)) * (1 - k01(c, 0.2, 0.6)), -0.1 * tape - 0.08 * k01(e, 0.2, 0.5), 0.1 * Math.sin(T * 7) * k01(e, 0.3, 0.5)] }, face: (c > 0 && c < 0.2) || (e > 0 && e < 0.18) ? F("ferme", "haut", "o") : e > 0 ? RIRE : BEAT, ouv: e > 0.35 ? 1 : 0, etat: { saisit: ["pilier", "tabouret"] } };
  }
  if (s === "COM-3") { const p: V3 = [0.7, 0, -1.9], ry = -0.5, r = fen(T, k.compris - 0.2, k.compris + 0.1, k.donne - 0.3, k.donne); return { p, ry, pose: plante(p, ry, EB, { ...b0, tete: [-0.3 + 0.2 * r, 0.02 - 0.12 * k01(T, k.premiere, k.premiere + 0.5), 0.1 * Math.sin(T * 6) * r], bd: [-2.4, 0.4, -2.1 + 0.12 * Math.sin(T * 12)], bg: [0.2, 0.5, -1.2] }, 0.3), face: SOURIRE }; }
  if (s === "COM-4") { // au bord de devant, un pied au-dessus du vide
    const p: V3 = [-3.1, 0, 4.72], ry = 0.12, a = deb(d, s), u = k01(T, a + 0.35, a + 1.0), bal = Math.sin((T - a) * 3.1); let pose = plante(p, ry, EB, { ...b0, tete: [0.12, 0.42 * k01(T, a + 0.5, a + 1.1), 0.05 * bal], bg: [0.1, mel(0.2, 0.95, u) + 0.12 * bal, -0.2], bd: [0.1, mel(0.2, 0.95, u) - 0.12 * bal, -0.2], roulis: 0.05 * bal * u }, 0.2);
    pose = { ...pose, jg: mb(pose.jg, [-0.62 + 0.1 * Math.sin((T - a) * 4.4), 0.05, 0.36], u), pg: mel(0, 0.1, u) }; return { p, ry, pose, face: T > a + 1.0 ? RIRE : BEAT, etat: { enLair: false } };
  }
  if (s === "COM-5" || s === "COM-6" || (s === "COM-7" && T < k.charge - 0.1)) { // il se retourne et cherche le petit
    const p: V3 = [CHARGE0[0], 0, CHARGE0[1]], n = ouNino(d, T), ry = s === "COM-5" ? melAngle(-0.4, EST, k01(T, k.couru, k.bord + 0.4)) : EST; const pr = s === "COM-7" ? k01(T, k.vasy + 0.2, k.charge - 0.05) : 0;
    return { p, ry, pose: plante(p, ry, EB, { ...b0, y: -0.14 * pr, torse: 0.05 + 0.2 * pr, tete: nez(p, ry, n, 0.8), bd: mb(b0.bd, [0.7, 0.3, -1.7], pr), bg: mb(b0.bg, [-0.9, 0.3, -1.5], pr) }, 0.3), face: s === "COM-7" ? RIRE : BEAT };
  }
  if (s === "COM-7" || s === "CHU-1" || s === "CHU-2" || s === "CHU-3") {
    const q = suit(jCharge(d), T, EB, (x, z) => (x > BORD ? haut(RADEAU[0], RADEAU[2], d, T) : 0), { amp: 1.15 }), y = T > k.tape - 0.3 ? haut(RADEAU[0], RADEAU[2], d, T) : q.p[1];
    const arme = k01(T, k.charge + 0.5, k.tape - 0.22) * (1 - k01(T, k.tape - 0.1, k.tape)), bas = k01(T, k.tape - 0.1, k.tape) * (1 - k01(T, k.ouvre - 0.35, k.ouvre + 0.35)), tour = k01(T, k.ouvre + 0.2, k.ouvre + 1.05), l = lache(d);
    const p: V3 = T > l ? [mel(RADEAU[0], RADEAU[0] - 0.35, lisse((T - l) / 0.6)), yChute(d, T), RADEAU[2]] : [q.p[0], y, q.p[2]], ry = melAngle(q.ry, OUEST + 0.1, tour);
    let pose: Pose = { ...q.pose, torse: (q.pose.torse ?? 0) + 0.12 * arme };
    pose = { ...pose, bg: mb(pose.bg, [-2.75, 0.1, -0.5], arme), bd: mb(pose.bd, [-2.75, 0.1, -0.5], arme) };
    if (bas > 0) { const x = plante(p, ry, EB, { ...P0({}), y: -0.34 * bas, torse: 0.98 * bas, tete: [0, -0.35 * bas, 0], bg: [-1.42, -0.18, -0.1], bd: [-1.42, -0.18, -0.1] }, 0.42); pose = T < k.tape ? mixP(pose, x, bas) : mixP(plante(p, ry, EB, b0, 0.36), x, bas); }
    if (T > k.ouvre - 0.35) {
      const v = k01(T, k.ouvre - 0.1, k.ouvre + 0.5), w = T * 5.2, ch = k01(T, l, l + 0.18), at = k01(T, l - 0.55, l + 0.1);
      const eq = plante(p, ry, EB, { ...P0({}), y: -0.06 * v, torse: 0.1 * Math.sin(w * 0.7) * v * (1 - at), roulis: 0.07 * Math.sin(w) * v * (1 - at), tete: [0, mel(0.45 * fen(T, k.ouvre, k.ouvre + 0.3, k.yeux - 0.1, k.yeux + 0.25), -0.05, k01(T, k.yeux, k.yeux + 0.4)) + 0.3 * fen(T, k.lachait, k.lachait + 0.25, k.comprenait - 0.45, k.comprenait - 0.15), 0], bg: [-0.25 + 0.2 * Math.sin(w), mel(0.2, 1.25, v) + 0.2 * Math.sin(w * 0.9), -0.3], bd: [-0.25 - 0.2 * Math.sin(w), mel(0.2, 1.25, v) - 0.2 * Math.sin(w * 0.9), -0.3] }, 0.34);
      pose = T < k.ouvre + 0.35 && bas > 0 ? mixP(eq, pose, bas) : eq;
      pose = { ...pose, bg: mb(pose.bg, [-2.2, 0.6, -0.12], at), bd: mb(pose.bd, [-2.2, 0.6, -0.12], at) }; if (ch > 0) pose = { ...pose, jg: mb(pose.jg, [-0.5, 0.2, 0.7], ch), jd: mb(pose.jd, [0.1, 0.2, 0.5], ch), pg: 0.4 * ch, pd: 0.4 * ch, bg: mb(pose.bg, [-2.8, 0.35, -0.1], ch), bd: mb(pose.bd, [-2.8, 0.35, -0.1], ch) };
    }
    if (T > k.tape - 0.15 && T < l) pose = auSol(p, ry, EB, pose);
    const face = T < k.tape + 0.5 ? (T > k.tape - 0.5 ? F("plisse", "haut", "sourire") : RIRE) : T < k.ouvre + 0.1 ? SOURIRE : T < k.yeux - 0.1 ? F("normal", "haut", "ferme") : F("grand", "inquiet", T > k.comprenait - 0.2 ? "o" : "ferme");
    return { p, ry, pose, face, ouv: T < k.charge + 0.9 && s === "COM-7" ? 1 : 0, etat: T > l - 0.05 ? { enLair: true } : { glisse: T > k.tape, saisit: ["sol"] } };
  }
  if (s === "CHU-4" || s === "CHU-5" || s === "CHU-6" || s === "CHU-7") { // pendu au bord par les deux mains, puis à la main de Nino
    const w = T * 2.2, t0 = k.attrape - 0.34, lache0 = k01(T, k.laisser + 0.25, k.laisser + 0.5), ch = k01(T, t0, k.attrape), tir = T > k.attrape ? Math.exp(-(T - k.attrape) / 0.5) * Math.sin((T - k.attrape) * 13) : 0, up = k01(T, k.appris - 0.2, k.finAppris + 0.8), ry = OUEST + 0.05 * Math.sin(w * 0.6) * ch;
    const bas = mel(-2.2, -2.52, ch) + 0.25 * up, g0: Mb = [-2.2, 0.06, 0], libre: Mb = [-0.35 + 0.3 * Math.sin(w * 1.4), 0.75, -0.6], remet: Mb = [-2.45 + 0.25 * up, 0.04, 0];
    const pose: Pose = { torse: 0.05 + 0.04 * Math.sin(w), roulis: -0.12 * lache0 * (1 - 0.6 * up) + 0.03 * Math.sin(w * 0.8), tete: [0.12 * Math.sin(w * 0.5) - 0.1, -0.3 - 0.12 * ch + 0.1 * tir, 0.08], bd: [bas, 0.04, 0], bg: mb(mb(g0, libre, lache0), remet, k01(T, k.jsaispas - 0.3, k.jsaispas + 0.6)), jg: [-0.25 + 0.3 * Math.sin(w * 1.2), 0.08, 0.5], jd: [0.05 - 0.3 * Math.sin(w * 1.2), 0.08, 0.45], pg: 0.5, pd: 0.5 };
    const p = pend(prise(d, T), ry, pose, "d");
    return { p, ry, pose, face: s === "CHU-4" ? F("grand", "inquiet", T > k.laisser + 0.3 ? "o" : "ferme", [0, -0.5]) : s === "CHU-5" ? F("grand", "inquiet", T < k.attrape + 0.5 ? "o" : "ferme", [0, -0.5]) : F("grand", "triste", "ferme", [0, -0.4]), ouv: parle(d, T, "bpourquoi", "bfaisca"), etat: { enLair: true, touche: ["nino"], saisit: ["sol"] } };
  }
  // ---- assis au bord
  const pose0 = (T0: number): Pose => { const r = 0.02 * Math.sin(T0 * 1.5); return { ...ASSIS, torse: 0.06 + r, jg: [-1.5 + 0.03 * Math.sin(T0 * 1.7), 0.1, 1.36 + 0.09 * Math.sin(T0 * 1.7)], jd: [-1.5 + 0.03 * Math.sin(T0 * 1.7 + 1.4), 0.1, 1.36 + 0.09 * Math.sin(T0 * 1.7 + 1.4)] }; };
  const p: V3 = [...SIEGE_B], tombe = s === "PEU-1" ? 1 - lisse((T - deb(d, s)) / (k.assis - deb(d, s))) ** 2 : 0, ry0 = EST; let pose = pose0(T);
  pose = { ...pose, y: (pose.y ?? 0) + 0.2 * tombe }; p[1] = 0;
  const trem = (g: number) => 0.085 * Math.sin(T * 41 + g) + 0.05 * Math.sin(T * 67 + 2 * g), haut0 = fen(T, k.mains - 0.75, k.mains - 0.15, k.tusais - 0.45, k.tusais + 0.25), n = teteNino(d, T), lac = nez(p, ry0, n, 0.85, );
  if (haut0 > 0) { const f = (g: number): Mb => [-0.98 + trem(g) * 0.6, -0.06, -0.98 + trem(g + 1)]; pose = { ...pose, bg: mb(pose.bg, f(0), haut0), bd: mb(pose.bd, f(3), haut0), tete: [0, 0.52 * haut0 - 0.16 * fen(T, k.peur - 0.9, k.peur, k.tusais, k.tusais + 0.3), 0], torse: (pose.torse ?? 0) + 0.12 * haut0 }; }
  const cause = k01(T, k.tusais - 0.35, k.tusais + 0.2), loin = k01(T, k.venger - 0.7, k.venger) * (1 - k01(T, k.frere2 - 0.75, k.frere2 - 0.35)), der = k01(T, k.fin + 0.1, k.fin + 0.9);
  if (cause > 0) pose = { ...pose, tete: [mel(0, lac[0], cause * (1 - loin) * (1 - 0.9 * der)), mel(pose.tete?.[1] ?? 0, mel(0.16, 0.04, Math.max(loin, der)), cause), 0.05 * Math.sin(T * 1.4) * cause] };
  // « comme toi. Tout petit. » : la main ouverte à la hauteur du petit
  const mo = fen(T, k.toi - 0.15, k.toi + 0.45, k.finPetit + 0.1, k.finPetit + 0.7); if (mo > 0) pose = saisir(p, ry0, EB, pose, { g: [n[0] + 0.5, n[1] - 0.2 - 0.22 * k01(T, k.petit - 0.05, k.petit + 0.35), n[2] - 1.12] }, mo);
  const peur = T > k.mains - 0.3 && T < k.peur - 0.25, face = tombe > 0.2 ? F("ferme", "inquiet", "ferme") : peur ? F("grand", "inquiet", T > k.tremblent ? "o" : "ferme", [0, 0.6]) : T < k.tusais - 0.2 ? F("normal", "inquiet", T > k.peur - 0.1 ? "sourire" : "ferme", [0, 0.4]) : T > k.venger - 0.3 ? F("normal", "triste", "doux") : F("normal", "doux", "doux");
  return { p, ry: ry0, pose, face, ouv: parle(d, T, "btusais", "bfinvenger") || parle(d, T, "bsonpetit", "bfrere"), posture: "assis", etat: { saisit: ["sol"], enLair: tombe > 0.02 } };
}
const mb = (a: Mb, b: Mb, k: number): Mb => [mel(a[0], b[0], borne(k)), mel(a[1] ?? 0, b[1] ?? 0, borne(k)), mel(a[2] ?? 0, b[2] ?? 0, borne(k))];
const jBosses = (d: Donnees) => { const k = K(d); return trajet([[-3.0, -5.0], [-4.1, -3.4], [-5.55, -1.2], v2(d) ? [-5.9, 2.4] : [-4.6, 2.2]], k.cogne - 0.9, 2.1, { ryFin: 0.35 }); };
/** Chute de Bako après que le radeau a lâché. */
function yChute(d: Donnees, T: number): number { const l = lache(d), u = T - l; return haut(RADEAU[0], RADEAU[2], d, l - 1 / 60) - 0.7 * u - 4.4 * u * u; }

// ------------------------------------------------------------------ Nino
export const NINO0: V3 = [-3.5, 0, 0.5];
const PIED_MUR: V3 = [X_MUR + 1.05, 0, 0.35], AU_PILIER: V3 = [PILIER[0] - 1.35, 0, PILIER[2] - 0.35];
const ATTEND: V3 = [5.0, 0, 1.15], REFUGE: V3 = [-0.55, 0, 1.55];
const jCourse = (d: Donnees) => trajet([[-1.7, 3.2], [1.2, 3.1], [ATTEND[0], ATTEND[2]]], K(d).couru - 0.62, 5, { arrivee: K(d).bord + 0.34, ryFin: OUEST - 0.1 });
/** Où est Nino (pieds), sans sa pose : pour que Bako le suive des yeux. */
export function ouNino(d: Donnees, T: number): V3 {
  const k = K(d), s = H.seg(d, T) as Seg;
  if (s === "COU-1" || s === "COU-2") return T < k.vole - 0.1 ? NINO0 : PIED_MUR; if (s === "COU-3" || s === "COU-4") return AU_PILIER;
  if (s === "COM-5" || s === "COM-6" || s === "COM-7") { const q = suit(jCourse(d), T, EN); return [q.p[0], 1, q.p[2]]; }
  return NINO0;
}
function teteNino(d: Donnees, T: number): V3 { void T; void d; return [SIEGE_N[0] + 0.06, 1.35, SIEGE_N[2]]; }
/** La glissade jusqu'au sol solide, juste avant que le poing n'arrive. */
const GLISSE: P2[] = [[ATTEND[0], ATTEND[2]], [4.1, 2.12], [1.5, 2.2], [REFUGE[0], REFUGE[2]]];
function glissade(u: number): V3 { const x = borne(u) * 3, i = Math.min(2, Math.floor(x)), f = x - i, a = GLISSE[i], b = GLISSE[i + 1]; return [mel(a[0], b[0], f), 0, mel(a[1], b[1], f)]; }
/** Emporté par le vent : bras et jambes devant, le dos au mur. */
const VOL: Pose = P0({ torse: 0.55, tete: [0, 0.1, 0], bg: [-1.75, 0.35, -0.12], bd: [-1.6, 0.25, -0.2], jg: [-1.25, 0.12, 0.35], jd: [-1.05, 0.2, 0.2], pg: -0.2, pd: -0.2 });
const PAR_TERRE: Pose = { y: 0.23 - 0.95, torse: -0.12, tete: [0, 0.1, 0], bg: [0.35, 0.5, -0.35], bd: [0.35, 0.5, -0.35], jg: [-1.42, 0.22, 0.22], jd: [-1.42, 0.2, 0.5], pg: -0.3, pd: -0.2 };
/** Accroché au pilier, à l'horizontale, comme un drapeau. */
function drapeau(u: number, leve: number): { p: V3; pose: Pose; rx: number } {
  const w = u * 15, rx = mel(0.15, 1.42, leve) + 0.07 * Math.sin(w) * leve, pose: Pose = P0({ torse: -0.12 * leve + 0.09 * Math.sin(w + 1) * leve, tete: [0, -0.62 * leve, 0], bg: [-2.95 * leve - 1.2 * (1 - leve), 0.12, -0.1], bd: [-2.95 * leve - 1.2 * (1 - leve), 0.12, -0.1], jg: [0.12 * leve + 0.3 * Math.sin(w) * leve, 0.08, 0.35 + 0.3 * Math.sin(w - 1) * leve], jd: [0.12 * leve - 0.3 * Math.sin(w + 0.6) * leve, 0.08, 0.35 - 0.3 * Math.sin(w) * leve] });
  const h = pt(mainDe(squelette([0, 0, 0], EST, pose, EN, rx), "g"), [0, 0, 0]), g = pt(mainDe(squelette([0, 0, 0], EST, pose, EN, rx), "d"), [0, 0, 0]), but: V3 = [PILIER[0] - 0.12, 1.62, PILIER[2]];
  return { p: [but[0] - (h[0] + g[0]) / 2 - 0.2, Math.max(0, but[1] - (h[1] + g[1]) / 2), but[2] - (h[2] + g[2]) / 2], pose, rx };
}
function corpsNino(d: Donnees, T: number, s: Seg): Corps {
  const k = K(d), b0 = respire(P0({}), T, 0), nez = (p: V3, ry: number, c: V3, f = 1) => regarde(p, ry, EN, c, f);
  if (s === "TOU-1") { const j = trajet([[-0.7, 6.9], [-0.7, 1.2]], deb(d, s) - 1.4, 1.9), q = suit(j, T, EN, (_x, z) => yMarche(z), { amp: 0.9 }); return { p: q.p, ry: q.ry, pose: auSol(q.p, q.ry, EN, { ...q.pose, tete: [0, -0.55, 0] }, yMarche(q.p[2] - 0.12)), face: FACE.etonne }; }
  if (s === "TOU-2" || s === "TOU-3" || s === "TOU-4") {
    const j = trajet([[-6.6, 2.6], [NINO0[0], NINO0[2]]], deb(d, "TOU-2") - 1.1, 2.0, { ryFin: PI - 0.5 }), q = suit(j, T, EN), bb: V3 = corpsBako(d, T, s)?.p ?? [ARCHE.x, 0, -8], tourne = k01(T, k.vingt - 0.1, k.rit + 0.5), ry = melAngle(q.ry, vers(NINO0, [0.3, 0, -0.4]), tourne);
    const vu = k01(T, k.bako - 0.2, k.bako + 0.15), l = nez(q.p, ry, [mel(-7.3, bb[0], vu), mel(3.7, 4.2, vu), mel(Z_MUR, bb[2], vu)]), peur = k01(T, k.linteau + 0.05, k.linteau + 0.3), rec = 0.34 * k01(T, k.rit, k.neuf);
    const p: V3 = [q.p[0] - rec, 0, q.p[2] + 0.1 * rec]; let pose: Pose = { ...q.pose, tete: l, torse: -0.1 * peur }; if (T > q.s && T > j.t1) pose = plante(p, ry, EN, { ...pose, bg: [-0.3 * peur, 0.2, -0.9 * peur], bd: [-0.3 * peur, 0.2, -0.9 * peur], y: -0.05 * peur }, 0.26);
    return { p, ry, pose, face: T < k.bako ? FACE.cherche : T < k.linteau ? FACE.etonne : FACE.peur, etat: rec > 0 ? { recule: true, glisse: true } : undefined };
  }
  if (s === "COU-1") { // le vent : il résiste, il glisse, il décolle, il se pose assis au pied du mur
    const q0: V3 = [NINO0[0] - 0.34, 0, NINO0[2]], a = k.coup1 + 0.07, dec = k.vole - 0.12, mu = k.mur + 0.04, gl = lisse((T - a) / (dec - a)) * 0.95, v = borne((T - dec) / (mu - dec)), x = T < dec ? q0[0] - gl : mel(q0[0] - 0.95, PIED_MUR[0], 1 - (1 - v) ** 1.35), y = T < dec ? 0 : 1.35 * Math.sin(PI * v ** 0.85) * (1 - 0.1 * v), z = mel(q0[2], PIED_MUR[2], v), p: V3 = [x, y, z];
    const res = k01(T, a - 0.1, a + 0.15), pose0 = plante([x, 0, z], EST, EN, { ...b0, y: -0.16 * res, torse: 0.42 * res, tete: [0, 0.1 * res, 0], bg: [-1.7 * res, -0.35, -1.5 * res], bd: [-1.7 * res, -0.35, -1.5 * res] }, 0.3), tour: Pose = { ...VOL, bg: [-1.75 + 0.35 * Math.sin(T * 17), 0.35, -0.12], bd: [-1.6 + 0.35 * Math.sin(T * 19 + 1), 0.25, -0.2], jg: [-1.25 + 0.2 * Math.sin(T * 15), 0.12, 0.35], jd: [-1.05 + 0.2 * Math.sin(T * 16 + 2), 0.2, 0.2] };
    const po = k01(T, mu - 0.14, mu + 0.12); let pose = mixP(pose0, tour, k01(T, dec - 0.06, dec + 0.14)); if (T < dec + 0.1) pose = auSol(p, EST, EN, pose, y); pose = mixP(pose, PAR_TERRE, po);
    return { p, ry: EST, pose, face: T < a ? FACE.inquiet : T < mu ? F("ferme", "inquiet", "o") : F("plisse", "inquiet", "pince"), posture: po > 0.5 ? "assis" : "debout", etat: T < dec ? { glisse: true, recule: true } : { enLair: T < mu + 0.15, glisse: true, saisit: ["sol", "mur"] } };
  }
  if (s === "COU-2" || s === "COU-3") { // il se relève, court au pilier ; le second souffle : un drapeau
    const lv = k01(T, k.releve + 0.02, k.releve + 0.62), j = trajet([[PIED_MUR[0] + 0.25, PIED_MUR[2]], [AU_PILIER[0], AU_PILIER[2]]], k.releve + 0.55, 2.6, { ry0: EST, ryFin: vers(AU_PILIER, PILIER) }), q = suit(j, T, EN), u = L0(d, T), t2 = L0(d, k.bouffee) + 0.06, leve = k01(u, t2, t2 + 0.26);
    if (T < k.bouffee + 0.03) { const p: V3 = lv < 1 ? [PIED_MUR[0] + 0.25 * lv, 0, PIED_MUR[2]] : q.p, deb0 = plante(p, EST, EN, { ...b0, torse: 0.5 * Math.sin(PI * lv), y: -0.55 * (1 - lv) }, 0.24); let pose = lv < 1 ? mixP(PAR_TERRE, deb0, lv) : q.pose; if (T > q.s && lv >= 1) pose = { ...pose, bg: mb(pose.bg, [-1.45, -0.15, -0.35], k01(T, k.coup2 - 0.35, k.coup2)), bd: mb(pose.bd, [-1.45, -0.15, -0.35], k01(T, k.coup2 - 0.35, k.coup2)) }; const ry = melAngle(lv < 1 ? EST : melAngle(EST, q.ry, k01(T, k.releve + 0.6, k.releve + 0.85)), EST, k01(T, k.bouffee - 0.3, k.bouffee)); if (lv < 1) pose = auSol(p, ry, EN, pose, 0, k01(lv, 0.32, 0.55)); return { p, ry, pose, face: FACE.decide, posture: lv < 0.5 ? "assis" : "debout", etat: { saisit: ["pilier", "sol", "mur"], glisse: T < k.releve + 0.95 } }; }
    const f = drapeau(u, leve), ent = k01(T, k.entendu - 0.5, k.entendu + 0.2); return { p: m3(AU_PILIER, f.p, leve), ry: EST, rx: f.rx * (leve > 0 ? 1 : 0), pose: { ...f.pose, tete: [0.75 * ent, f.pose.tete![1] * (1 - 0.3 * ent), 0] }, face: ent > 0.3 ? FACE.etonne : F("ferme", "inquiet", "force"), etat: { enLair: true, saisit: ["pilier"] } };
  }
  if (s === "COU-4") { const p: V3 = [...AU_PILIER], a = deb(d, s), ry = melAngle(EST, vers(AU_PILIER, [0.3, 0, -0.4]), k01(T, a, a + 0.3)), m = k01(T, a + 0.05, k.perdu); return { p, ry, pose: plante(p, ry, EN, { ...b0, y: -0.42 * (1 - m), torse: 0.35 * (1 - m), tete: nez(p, ry, [0.3, 4.2, -0.4], k01(T, a, a + 0.6)), bg: [-0.5 * (1 - m), 0.2, -0.7], bd: [-0.4 * (1 - m), 0.15, -0.6] }, 0.3), face: T > k.perdu - 0.1 ? FACE.etonne : FACE.cherche }; }
  if (s === "COM-1" || s === "COM-2") { const p: V3 = s === "COM-1" ? [-2.9, 0, 0.4] : [-0.8, 0, 0.3], b = corpsBako(d, T, s)!.p, ry = vers(p, b), saute = fen(T, (s === "COM-1" ? k.bosses : k.cogne) + 0.03, (s === "COM-1" ? k.bosses : k.cogne) + 0.13, (s === "COM-1" ? k.bosses : k.cogne) + 0.2, (s === "COM-1" ? k.bosses : k.cogne) + 0.55); return { p, ry, pose: plante(p, ry, EN, { ...b0, y: -0.12 * saute, tete: nez(p, ry, [b[0], 4.3, b[2]]), bg: [-0.9 * saute, 0.25, -1.3 * saute], bd: [-0.9 * saute, 0.25, -1.3 * saute] }, 0.26), face: saute > 0.3 ? FACE.peur : F("normal", "haut", "ferme"), etat: { glisse: true } }; }
  if (s === "COM-3") { const p: V3 = [-3.9, 0, 1.9], a = deb(d, s), ry = melAngle(1.9, 0.75, k01(T, a + 0.05, a + 0.6)), co = k01(T, k.compris - 0.05, k.compris + 0.2); return { p, ry, pose: plante(p, ry, EN, { ...b0, y: 0, torse: -0.04 * co, tete: nez(p, ry, [0.6, 3.6 + 1.0 * k01(T, k.donne, k.chuteMot), -2.2], 0.9), bg: [-0.3 * co, 0.3, -1.2 * co], bd: [-0.3 * co, 0.3, -1.2 * co] }, 0.24), face: co > 0.4 ? (T > k.chuteMot ? FACE.triste : F("grand", "haut", "ferme")) : FACE.cherche, etat: { glisse: true } }; }
  if (s === "COM-4") { const p: V3 = [-0.9, 0, 1.4], ry = vers(p, [-3.1, 0, 4.7]), a = deb(d, s), v = k01(T, a + 0.7, a + 1.1); return { p, ry, pose: plante(p, ry, EN, { ...b0, torse: 0.1 * v, tete: nez(p, ry, [-3.1, 4.0, 4.7]), bg: [-1.2 * v, 0.1, -0.4], bd: [-0.3, 0.2, -0.9 * v] }, 0.28), face: FACE.peur }; }
  if (s === "COM-5" || s === "COM-6" || s === "COM-7") {
    const j = jCourse(d), q = suit(j, T, EN, undefined, { amp: 1.2 }); if (T < j.t1) return { p: q.p, ry: q.ry, pose: { ...q.pose, torse: (q.pose.torse ?? 0) + 0.12, tete: [0, -0.05, 0] }, face: FACE.decide };
    const ba = fen(T, k.bord + 0.45, k.bord + 0.8, k.fissure + 0.35, k.vasy - 0.05), cri = k01(T, k.vasy - 0.12, k.vasy + 0.12), fort = k01(T, k.charge, k.charge + 0.3), so = Math.abs(Math.sin((T - k.charge) * 7.5)) * fort, p = q.p, ry = OUEST - 0.1;
    const pose = plante(p, ry, EN, { ...b0, y: -0.1 * ba - 0.06 * so, torse: 0.28 * ba + 0.12 * cri, tete: [0.25 * Math.sin((T - k.bord) * 2.4) * ba, 0.5 * ba - 0.22 * cri, 0], bg: mb([0.1, 0.35, -0.3], [-0.95, 0.5, -1.3 + 0.7 * so], cri), bd: mb([0.1, 0.35, -0.3], fort > 0.5 ? [-0.95, 0.5, -1.3 + 0.7 * so] : [-0.4, 0.6, -0.9], cri) }, 0.3);
    return { p, ry: melAngle(q.ry, ry, k01(T, j.t1 - 0.02, j.t1 + 0.3)), pose, face: cri > 0.3 ? F("normal", "colere", "ferme") : ba > 0.4 ? FACE.etonne : FACE.decide, ouv: parle(d, T, "bvasy", "bfort") };
  }
  if (s === "CHU-1" || s === "CHU-2" || s === "CHU-3") { // la glissade, à genoux, sur le côté de Bako
    const a = k.tape - 0.3, b = k.tape + 0.5, u = borne((T - a) / (b - a)), g = 1 - (1 - u) ** 1.35, p = glissade(g), av = glissade(Math.min(1, Math.min(g, 0.86) + 0.14)), dir = vers(glissade(Math.min(g, 0.86)), av), gl = fen(T, a - 0.02, a + 0.12, b + 0.05, b + 0.4), leve = k01(T, b + 0.1, b + 0.5), vise0 = vers([REFUGE[0], 0, REFUGE[2]], RADEAU), ry = melAngle(melAngle(OUEST - 0.1, dir, k01(T, a, a + 0.12)), vise0, leve);
    const gliss: Pose = { y: 0.3 - 0.95, torse: -0.42, tete: [0, 0.3, 0], bg: [0.5, 0.75, -0.2], bd: [-0.7, 0.6, -0.3], jg: [-1.5, 0.12, 0.12], jd: [-1.82, 0.1, 0.78], pg: -0.3, pd: 0 }, st = plante(p, ry, EN, { ...b0, y: -0.12 * leve + 0.06 * k01(T, k.yeux, k.yeux + 0.5), torse: 0.16, tete: nez(p, ry, [RADEAU[0], 4 + haut(RADEAU[0], 0, d, Math.min(T, lache(d))), 0], 0.9), bg: [-0.4, 0.4, -0.8], bd: [-0.4, 0.4, -0.8] }, 0.3);
    const p2: V3 = s === "CHU-3" ? [...REFUGE] : p; return { p: p2, ry, pose: s === "CHU-3" ? st : auSol(p2, ry, EN, mixP(st, gliss, gl), 0, 1 - k01(gl, 0.45, 0.7)), face: gl > 0.5 ? F("plisse", "inquiet", "force") : T > k.ouvre ? FACE.peur : FACE.inquiet, posture: gl > 0.5 ? "assis" : "debout", etat: { glisse: true, saisit: ["sol"], recule: true } };
  }
  if (s === "CHU-4" || s === "CHU-5" || s === "CHU-6" || s === "CHU-7") {
    const m = prise(d, T), plonge = k01(T, k.attrape - 0.3, k.attrape - 0.02), pas = k01(T, k.laisser - 0.35, k.laisser + 0.15), tire = T > k.attrape ? 1 - Math.exp(-(T - k.attrape) / 0.3) : 0, up = k01(T, k.appris - 0.2, k.finAppris + 0.8);
    const x0 = mel(-1.3, -0.75, pas), z0 = mel(0.55, -0.35, pas), p: V3 = [mel(x0, m[0] - mel(0.8, 0.66, tire) + 0.03 * Math.sin(T * 8) * tire * (1 - up), plonge), 0, mel(z0, -0.6, plonge)], ry = melAngle(vers([x0, 0, z0], [2.4, 0, 0.3]), EST, plonge);
    const doute = fen(T, deb(d, "CHU-4") + 0.1, deb(d, "CHU-4") + 0.5, k.laisser + 0.2, k.laisser + 0.5);
    let pose: Pose = { ...b0, y: mel(-0.04, mel(-0.36, -0.3, tire), plonge) + 0.1 * up, torse: mel(0.16, mel(0.95, 0.02 - 0.06 * up, tire), plonge), tete: [0, mel(0.34, mel(0.1, 0.3, tire), plonge), 0], bg: [-0.3 * doute - 0.1, 0.3, -1.0 * doute - 0.1], bd: [-0.1, 0.25, -0.4] };
    pose = plante(p, ry, EN, pose, 0.32); // les talons calés, qui glissent quand même
    if (plonge > 0) pose = saisir(p, ry, EN, pose, { g: [m[0] - 0.12, m[1] + 0.05, m[2] - 0.16], d: [m[0] - 0.14, m[1] + 0.03, m[2] + 0.15] }, plonge);
    const f = s === "CHU-4" ? (T > k.laisser - 0.1 ? F("bas", "inquiet", "pince") : F("bas", "triste", "ferme")) : s === "CHU-5" ? (T < k.attrape ? FACE.etonne : FACE.force) : s === "CHU-7" ? (T > k.quelquun - 0.1 ? F("normal", "doux", "doux") : F("normal", "inquiet", "ferme")) : FACE.force;
    return { p, ry, pose, face: f, ouv: parle(d, T, "bjsaispas", "bappris"), etat: { glisse: true, touche: ["bako"], saisit: ["sol"], recule: true } };
  }
  // ---- assis au bord, à côté du géant
  const p: V3 = [...SIEGE_N], hop = T > k.assis ? 0.55 * Math.max(0, Math.sin(PI * borne((T - k.assis) / 0.3))) * 0.42 : 0, bal = (g: number) => 0.16 * Math.sin(T * 2.6 + g), tb: V3 = [SIEGE_B[0] + 0.1, 3.0, SIEGE_B[2]], vu = s === "PEU-1" ? k01(T, k.assis + 0.6, k.mains) : 1, der = k01(T, k.fin + 0.2, k.fin + 1), l = nez([p[0], -0.62, p[2]], EST, tb, 0.92);
  p[1] = hop; const mains = k01(T, k.peur, k.peur + 0.6);
  const pose: Pose = { ...ASSIS, torse: 0.05 + 0.02 * Math.sin(T * 1.6), jg: [-1.5, 0.05, 1.36 + bal(0)], jd: [-1.5, 0.05, 1.36 + bal(2.2)], bg: [0.22, 0.32, -0.12], bd: [0.22, 0.32, -0.12], tete: [l[0] * vu * (1 - der), mel(l[1], 0.05, der) * vu, 0] };
  if (T > k.qui - 0.6) pose.bd = mb(pose.bd, [-0.35, 0.3, -1.1], fen(T, k.qui - 0.5, k.qui - 0.1, k.qui + 0.6, k.qui + 1.1));
  return { p, ry: EST, pose, face: T > k.frere2 + 0.4 ? F("grand", "inquiet", "ferme") : s === "PEU-6" ? F("normal", "haut", "ferme") : mains > 0.4 && T < k.venger ? F("normal", "doux", "sourire") : T < k.assis + 0.6 ? FACE.etonne : FACE.calme, ouv: parle(d, T, "bqui", "bfinqui"), posture: "assis", etat: { saisit: ["sol"], enLair: hop > 0.02 } };
}
export type Joueurs = { nino: ActeurM; bako: ActeurM | null };
const CACHE = new WeakMap<object, { T: number; j: Joueurs }>();
export function jeu(d: Donnees, T: number): Joueurs {
  const c = CACHE.get(d); if (c && c.T === T) return c.j;
  const q = v2(d) ? duel(d, T) : null; if (q) { CACHE.set(d, { T, j: q }); return q; } // version 2 : les coups (duel.ts)
  const s = H.seg(d, T) as Seg, a = doux(d, T, "bako-nino", (t) => corpsNino(d, t, H.seg(d, t) as Seg), ECH.nino)!, b = doux(d, T, "bako-bako", (t) => corpsBako(d, t, H.seg(d, t) as Seg), ECH.bako), f = (q: Corps) => ({ ouv: q.ouv ?? 0, rx: q.rx, etat: q.etat, posture: q.posture });
  const j: Joueurs = { nino: perso("nino", a.p, a.ry, a.pose, a.face, { ...f(a), n: 9 }), bako: b && perso("bako", b.p, b.ry, b.pose, b.face, { ...f(b), n: 20 }) };
  CACHE.set(d, { T, j }); return j;
}
void [alea, flechit, debout, fin, R_PIL, MARCHES];
