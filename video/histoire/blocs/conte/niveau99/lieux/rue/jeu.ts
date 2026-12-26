/**
 * Lieu « rue » : gestes de base, et les deux passages communs au film et au Short n°1 (`boulanger`, `vide`), plus la ville de tous les jours. PUR : tout dépend de (d, T) et des repères de `histoire.ts`.
 * La rue monte vers −z ; « devant la caméra » = +z. Un personnage qui raconte garde la bouche fermée.
 */
import { bx, sp, type ListeO } from "../../../atelier/dessin";
import { G, PI, alea, borne, debout, fen, k01, lisse, mel, mixM, pt, tr, type Mb, type Pose, type V3 } from "../../../fleurs/poses";
import { flechit, plante, regarde, respire, saisir, suit, trajet, type P2, type Trajet } from "../../../physique/mouvement";
import { ECH, F, FACE, bornes, habitant, paume, perso, poseTour, r, type ActeurM, type Donnees, type Face, type Nom, type OptPerso } from "../../commun";
import { au, sol } from "./geo";

export type O = { ry?: number; bg?: Mb; bd?: Mb; tete?: [number, number, number?]; regard?: V3; torse?: number; roulis?: number; fort?: number; g?: V3; d?: V3; kg?: number; kd?: number; plie?: number; haut?: Partial<Pose> };
/** Pose debout, pieds plantés ; `g` / `d` : points du monde que touchent les mains (`kg`, `kd` 0..1). */
export function tenue(T: number, p: V3, ry: number, ech: number, gr: number, o: O = {}): Pose {
  let q: Pose = { ...debout(T, gr), torse: o.torse ?? 0.02, roulis: o.roulis, ...o.haut };
  if (o.bg) q.bg = o.bg; if (o.bd) q.bd = o.bd;
  q.tete = o.tete ?? (o.regard ? regarde(p, ry, ech, o.regard) : [0.05 * Math.sin(T * 0.6 + gr), 0.02, 0]);
  q = respire(q, T, gr, o.fort ?? 0.06);
  q = o.plie ? flechit(p, ry, ech, plante(p, ry, ech, q), o.plie) : plante(p, ry, ech, q);
  if (o.g) q = saisir(p, ry, ech, q, { g: o.g }, o.kg ?? 1); if (o.d) q = saisir(p, ry, ech, q, { d: o.d }, o.kd ?? 1);
  return q;
}
/** Un personnage nommé, debout. */
export const pers = (T: number, nom: Nom, p: V3, face: Face, o: O = {}, q: OptPerso = {}): ActeurM => perso(nom, p, o.ry ?? 0, tenue(T, p, o.ry ?? 0, q.ech ?? ECH[nom], p[0] * 3 + p[2] * 5, o), face, q);
export const qui = (A: ActeurM[], id: string): ActeurM => A.find((a) => a.id === id) ?? A[0];
/** Trajet qui ARRIVE à `t1` (vitesse `v`) : le départ est calculé, souvent avant le début du plan. */
export function arrive(pts: P2[], t1: number, v: number, o: Parameters<typeof trajet>[3] = {}): Trajet { const l = trajet(pts, 0, v).l; return trajet(pts, t1 - l / v - 0.32, v, o); }
/** Trajet droit qui passe en `p` à l'instant `t`, vers `cap` (1 = descend vers nous, −1 = monte). */
const passe = (x: number, z: number, t: number, v: number, cap: 1 | -1, x2 = x): Trajet => { const L = 26; return trajet([[x + (x - x2), z - cap * L], [x2, z + cap * L]], t - L / v - 0.16, v); };
export const NINO_JEAN = 0;

// ------------------------------------------------------------------ Le boulanger
/** Où il s'arrête, où Nino l'attend. */
export const P_BOUL: V3 = au(-2.05, -8.8), P_NINO_B: V3 = au(-4.05, -8.05);
export type Pain = { p: V3; mordu: number; k: number };
/** Une miche dorée au four : `mordu` 0..1. */
export function miche(L: ListeO, p: V3, ry: number, mordu: number, pen = 0): void {
  const M = tr(null, p, [pen, ry, 0]), c = "#D29A58";
  sp(L, [-0.05 * mordu, 0, 0], [0.62 - 0.12 * mordu, 0.34, 0.4], c, "platre", undefined, M); for (const x of [-0.13, 0.0, 0.13]) bx(L, [x - 0.03 * mordu, 0.155, 0.02], [0.035, 0.04, 0.24], "#F4E2BC", "platre", [0, 0.5, 0], M, undefined, false);
  if (mordu > 0.5) { sp(L, [0.17, 0.03, 0.05], [0.16, 0.25, 0.27], "#F8ECD0", "platre", undefined, M); for (let i = 0; i < 3; i++) sp(L, [0.23, 0.11 - i * 0.08, 0.1 - 0.05 * i], [0.07, 0.07, 0.09], "#FFF6E0", "platre", undefined, M); }
}
/** Il descend la rue, son four fumant sur le dos ; il s'arrête, sort une miche, la sent, la croque : rien. Nino, lui, sent le bon pain. */
export function boulanger(d: Donnees, T: number): ActeurM[] {
  const A = r(d, "saitplus"), ai = r(d, "aimait"), pa = r(d, "pain"), e = ECH.boulanger, j = arrive([[-2.75, -24], [-2.6, -13], [P_BOUL[0], P_BOUL[2]]], A - 0.1, 1.85, { ryFin: -0.5 });
  const arriere = fen(T, A - 0.02, A + 0.18, A + 0.24, A + 0.5), sorti = T > A + 0.22, nez = k01(T, A + 0.34, A + 0.68), sent = fen(T, A + 0.62, A + 0.75, ai - 0.05, ai + 0.12), mord = pa - 0.06, croc = fen(T, mord - 0.2, mord - 0.05, mord + 0.02, mord + 0.12), mache = T > mord + 0.05, perdu = k01(T, ai - 0.05, ai + 0.25);
  const sangle: Mb = [-0.72, -0.1, -1.72], haut: Partial<Pose> = { bg: sangle, torse: 0.1 };
  const m = suit(j, T, e, sol, { haut: T < A - 0.4 ? haut : undefined, amp: 0.8 }); let q: Pose = m.pose;
  const marche = m.enMarche || T < A;
  q = { ...q, torse: marche ? 0.1 : mel(0.1, 0.03, k01(T, A, A + 0.3)) + 0.05 * sent * (0.6 + 0.4 * Math.sin(T * 13)), roulis: 0.05 * perdu * (1 - croc), bg: mixM(q.bg, sangle, 1 - k01(T, A + 0.2, A + 0.45)) };
  q.tete = marche ? [0.32 * lisse(k01(T, j.t0, j.t0 + 0.4)), 0.02 + 0.03 * Math.sin(T * 6), 0] : [mel(-0.2, 0.0, nez), 0.12 * nez + 0.09 * sent * Math.sin(T * 13) - 0.16 * perdu + 0.2 * croc, 0.16 * perdu * (1 - croc)];
  if (arriere > 0) q.bd = mixM(q.bd, [0.72, 0.3, -1.25], arriere);
  q = T < A - 0.1 ? q : plante(m.p, m.ry, e, q);
  let bout: { p: V3 } | null = null;
  if (sorti) {
    const base = perso("boulanger", m.p, m.ry, q, FACE.calme), bas = 0.24 * k01(T, mord + 0.2, mord + 0.55), c = pt(base.sq.tete, [0, 0.12 - 0.02 * nez + 0.02 * Math.sin(T * 13) * sent - bas, mel(0.95, mel(0.7, 0.56, croc), nez) + 0.2 * bas]);
    const v: V3 = pt(tr(null, [0, 0, 0], [0, m.ry, 0]), [1, 0, 0]), mg: V3 = [c[0] + v[0] * 0.3, c[1] - 0.1, c[2] + v[2] * 0.3], md: V3 = [c[0] - v[0] * 0.3, c[1] - 0.1, c[2] - v[2] * 0.3];
    q = saisir(m.p, m.ry, e, q, { g: mg, d: md }, nez); const fin = perso("boulanger", m.p, m.ry, q, FACE.calme), D = pt(paume(fin.sq as never, "d"), [0.0, -0.1, 0.06]); bout = { p: [0, 1, 2].map((i) => mel(D[i], c[i], nez)) as V3 };
  }
  const face: Face = marche ? F("normal", "plat", "ferme") : croc > 0.4 ? F("ferme", "doux", "o") : mache && T < mord + 0.5 ? F("normal", "haut", Math.sin(T * 17) > 0 ? "pince" : "ferme", [0.3, -0.2]) : perdu > 0.4 ? F("haut", "inquiet", "pince", [0.35, -0.35]) : sent > 0.4 ? F("ferme", "doux", "ferme") : F("bas", "plat", "ferme", [0, 0.3]);
  const B = perso("boulanger", m.p, m.ry, q, face, { ouv: croc > 0.4 ? 1 : 0, plus: bout ? (L) => miche(L, bout!.p, m.ry, T > mord + 0.02 ? 1 : 0, -0.1) : undefined });
  // Nino : il le regarde passer ; quand le pain sort, il ferme les yeux et sourit ; puis il voit que le boulanger ne sent rien
  const bon = fen(T, A + 0.45, A + 0.75, ai + 0.0, ai + 0.25), ry = 0.72, tb = pt(B.sq.tete, [0, 0.4, 0]), q1 = regarde(P_NINO_B, ry, ECH.nino, tb);
  const N = pers(T, "nino", P_NINO_B, bon > 0.45 ? F("ferme", "doux", "sourire") : T > ai + 0.1 ? F("normal", "inquiet", "ferme") : F("normal", "haut", "doux"), { ry, torse: 0.02 + 0.12 * bon, tete: [q1[0] * (1 - 0.35 * bon), mel(q1[1], -0.3, bon) + 0.03 * bon * Math.sin(T * 11), 0.05 * Math.sin(T * 1.3)], bg: [-0.1 + 0.1 * bon, 0.1, -0.35], bd: [-0.1 + 0.1 * bon, 0.1, -0.35] });
  return [B, N];
}

// ------------------------------------------------------------------ La foule des forts : ils passent, pâles, chacun son tour de force
type Hab = { i: number; x: number; z: number; v: number; cap: 1 | -1; ech: number; dy?: number; x2?: number };
/** Décalage du chiffre quand l'objet porté monte au-dessus de la tête. */
export const DY: Record<number, number> = { 4: 0.25, 6: 1.5, 11: 1.75, 9: 0.1 };
/** `z` = où il est à l'instant `t0`. */
export function passant(d: Donnees, T: number, h: Hab, t0: number, face?: Face): ActeurM {
  const j = passe(h.x, h.z, t0, h.v, h.cap, h.x2), q0 = poseTour(h.i, T), { jg: _g, jd: _d, y: _y, ...haut } = q0, m = suit(j, T, h.ech, sol, { haut, amp: 0.7, g: h.i }); void _g; void _d; void _y; void d;
  return habitant(`h${h.i}`, h.i, m.p, m.ry, m.pose, face ?? (h.i % 3 ? FACE.cherche : FACE.loin), { ech: h.ech });
}
/** Debout sur place, avec son tour. */
export const plantee = (T: number, id: string, i: number, p: V3, ry: number, ech: number, o: { face?: Face; n?: number; tour?: boolean; pose?: Pose; eteint?: number } = {}): ActeurM => habitant(id, i, p, ry, plante(p, ry, ech, o.pose ?? poseTour(i, T)), o.face ?? (i % 3 ? FACE.cherche : FACE.loin), { ech, n: o.n, tour: o.tour, eteint: o.eteint });

// ------------------------------------------------------------------ « Moi, j'suis niveau zéro »
export const P_VIDE: V3 = au(0, -7.0);
export const FOULE_V: Hab[] = [
  { i: 0, x: -1.5, z: -17.5, v: 0.95, cap: 1, ech: 1.12 }, { i: 8, x: 1.6, z: -18.5, v: 0.85, cap: 1, ech: 1.1 }, { i: 7, x: -3.75, z: -26.5, v: 0.9, cap: 1, ech: 1.08, dy: 0.75 }, { i: 1, x: 3.75, z: -27.5, v: 0.9, cap: 1, ech: 1.1, dy: 0.8 },
];
/** Nino, seul immobile, seul vif ; les autres passent sans le voir. Short : ses mains se posent sur sa tête à « oublier ». */
export function videShort(d: Donnees, T: number): ActeurM[] {
  const t0 = bornes(d, "vide")[0], ob = r(d, "arrivepas"), k = k01(T, ob, ob + 0.35), p = P_VIDE, reg = 0.35 * fen(T, t0 + 0.35, t0 + 0.7, t0 + 1.2, t0 + 1.5);
  const tempe: Mb = [-2.5, -0.28, -2.05];
  const N = pers(T, "nino", p, k > 0.5 ? F("normal", "triste", "ferme") : T < t0 + 0.5 ? F("normal", "doux", "ferme") : F("normal", "inquiet", "ferme", [reg, -0.1]), { ry: 0, tete: [reg, mel(0.0, -0.06, k), 0.05 * k * Math.sin(T * 5)], bg: mixM([0.02, 0.1, -0.25], tempe, k), bd: mixM([0.02, 0.1, -0.25], tempe, k), torse: 0.02 });
  return [N, ...FOULE_V.map((h) => passant(d, T, h, t0))];
}
void PI; void alea; void borne; void G;
