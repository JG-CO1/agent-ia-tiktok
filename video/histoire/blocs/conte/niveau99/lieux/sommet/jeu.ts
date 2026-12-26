/**
 * Lieu « sommet » : qui joue, où, comment. PUR, fonction de (d, T) : le film et les Shorts regardent les mêmes gestes.
 * Le grand (99) est à gauche, Nino (97) à droite, chacun ouvert de trois quarts vers la caméra (comme au théâtre) : les poings se touchent avec les bras du fond (gauche du grand, droit de Nino), les corps ne cachent rien.
 * La bille dorée est dans la main gauche du grand (celle du poing) jusqu'à BIL-5, où ses deux mains se referment dessus ; ensuite dans la droite, et la gauche joue l'écharpe.
 * `N99(d)`, `NNINO(d)` : les compteurs ; `billeDoree(d, T)` : où est la bille ; `gens(d, T)` : toute la rue, avec leurs chiffres ; `soirActeurs` : la petite chambre, dans la bille.
 */
import { bx, type ListeO } from "../../../atelier/dessin";
import { PI, alea, borne, debout, fen, k01, lisse, mel, mixM, pt, tr, type Mb, type Pose, type V3 } from "../../../fleurs/poses";
import { assisSur, flechit, jambeVers, melAngle, mixP, plante, regarde, respire, saisir, squelette, suit, trajet, type P2 } from "../../../physique/mouvement";
import { ECH, F, FACE, STYLES, dit, gris, habitant, m3, ou, perso, poings, t, taille, trou, v2, valeurA, type ActeurM, type Donnees, type Face, type Roule } from "../../commun";
import { doux, douxListe } from "../../doux";
import { H, K, deb, des, fin, parle, type Seg } from "./coupe";
import { BERCEAU, H_LIT, LIT, PORTE } from "./decor";
import { duel } from "./duel";
import { P99, PN, Q, RY99, RYN } from "./points";

export const EN = ECH.nino, E99 = ECH.n99;
/** Où les poings se touchent ; où se tient chacun. */
export { P99, PN, Q, RY99, RYN };
const P0 = (o: Partial<Pose> = {}): Pose => ({ bg: [0.02, 0.08, -0.08], bd: [0.02, 0.08, -0.08], jg: [0], jd: [0], tete: [0, 0, 0], ...o });
type Tete = [number, number, number];
const t3 = (a: Tete, b: Tete, k: number): Tete => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
/** Regarder l'autre sans tourner le dos à la caméra : la tête fait un bout du chemin, les yeux font le reste. */
const biais = (t: Tete, kx = 0.3, bas = 0.3): Tete => [t[0] * kx, Math.max(-0.5, Math.min(bas, t[1])), t[2]];
const oeil = (f: Face, x: number, y: number): Face => (f.regard && (f.regard[0] || f.regard[1]) ? f : { ...f, regard: [x, y] });
/** La main du grand qui tient la bille (et le poing) : la gauche jusqu'à BIL-5. */
export const MAIN99 = (s: Seg): "g" | "d" => (des(s, "BIL-6") ? "d" : "g");
const vers = (a: V3, b: V3): number => Math.atan2(b[0] - a[0], b[2] - a[2]);

// ------------------------------------------------------------------ Les compteurs
export const R99 = (d: Donnees): Roule[] => { const k = K(d); return [{ t0: k.monte + 0.2, de: 99, vers: 98, d: k.b98 - k.monte - 0.15 }, { t0: k.n90 - 0.15, de: 98, vers: 90, d: 0.95 }, { t0: k.n60 - 0.15, de: 90, vers: 60, d: 0.95 }, { t0: k.n30 - 0.15, de: 60, vers: 30, d: 0.75 }, { t0: k.n10 - 0.12, de: 30, vers: 10, d: 0.75 }, { t0: k.zero - 0.2, de: 10, vers: 0, d: 0.75 }]; };
export const RNINO = (d: Donnees): Roule[] => { const k = K(d); return [{ t0: k.monte, de: 97, vers: 98, d: Math.max(0.35, k.a98 - k.monte + 0.1) }]; };
export const n99 = (d: Donnees, T: number): number => valeurA(T, 99, R99(d));
/** Le vide de Nino (sa couleur) : il ne revient qu'avec la bille dorée, à l'aube. */
export const vNino = (d: Donnees, T: number): number => { const k = K(d), a = k.monfrere + 0.2; return T < a ? (T > k.monte + 0.3 ? 98 : 97) : mel(98, 4, lisse((T - a) / 3.4)); };
/** Le jaune qui revient sur sa manche (0 rien … 1 toute la manche), au premier « Né prêt ». */
export const manche = (d: Donnees, T: number): number => k01(T, K(d).ne + 0.12, K(d).ne + 1.5);
/** Le vert qui revient sur la main du grand quand il reçoit la bille de Nino. */
const vert = (d: Donnees, T: number): number => k01(T, K(d).monte + 0.05, K(d).b98) * (1 - k01(T, K(d).n60, K(d).n30));

/** Une manche qui reprend sa couleur depuis le poignet. */
function teinter(L: ListeO, sq: ActeurM["sq"], cote: "g" | "d", c: string, k: number, k2 = c): void {
  if (k < 0.03) return; const cou = cote === "g" ? sq.coudeG : sq.coudeD, br = cote === "g" ? sq.brasG : sq.brasD, a = borne(k * 2), b = borne(k * 2 - 1);
  bx(L, [0, -0.375 + 0.19 * a, 0], [0.425, 0.39 * a, 0.436], c, "tissu", undefined, cou, undefined, false); bx(L, [0, -0.335, 0], [0.446, 0.09, 0.456], k2, "tissu", undefined, cou, undefined, false);
  if (b > 0.03) bx(L, [0, -0.415 + 0.28 * b, 0], [0.446, 0.55 * b, 0.466], c, "tissu", undefined, br, undefined, false);
}
/** Des doigts ouverts sous la bille : la main du grand, ou celle de Nino. `k` 0 = fermée (rien), 1 = ouverte. */
function doigts(L: ListeO, a: ActeurM, cote: "g" | "d", k: number): void {
  if (k < 0.05) return; const h = pt(cote === "g" ? a.sq.coudeG : a.sq.coudeD, [0, -0.47, 0]), e = a.ech, M = tr(null, h, [0, a.ry, 0], e), c = a.style.peau;
  bx(L, [0, 0.0, 0.17], [0.32, 0.1, 0.3], c, "peau", [-0.12, 0, 0], M, undefined, false); for (let i = 0; i < 4; i++) { bx(L, [-0.12 + 0.08 * i, 0.02, 0.34], [0.066, 0.075, 0.17 * k], c, "peau", [-0.3 * k, 0, 0], M, undefined, false); bx(L, [-0.12 + 0.08 * i, 0.075, 0.445], [0.062, 0.07, 0.12 * k], c, "peau", [-0.8 * k, 0, 0], M, undefined, false); } const s = cote === "g" ? -1 : 1; bx(L, [s * 0.2, 0.05, 0.14], [0.075, 0.08, 0.2 * k], c, "peau", [-0.5, -s * 0.5, 0], M, undefined, false);
}
const ajoute = (a: ActeurM, f: (L: ListeO, sq: ActeurM["sq"], T: number) => void): ActeurM => { const p = a.plus; return { ...a, plus: (L, sq, T) => { p?.(L, sq, T); f(L, sq, T); } }; };

// ------------------------------------------------------------------ Poses
/** Un genou à terre (le droit), l'autre pied planté devant. `k` 0 → 1. */
export function genou(p: V3, ry: number, e: number, base: Pose, k: number): Pose {
  if (k < 0.002) return plante(p, ry, e, base, 0.26); const D: V3 = [Math.sin(ry), 0, Math.cos(ry)], G0: V3 = [Math.cos(ry), 0, -Math.sin(ry)], pose: Pose = { ...base, y: mel(base.y ?? 0, -0.275, k) }, st = plante(p, ry, e, pose, 0.26), sq = squelette(p, ry, pose, e), w = 0.26 * e, a = 0.46 * e * k;
  return { ...pose, jg: jambeVers(sq, "g", [p[0] + G0[0] * w + D[0] * a, p[1], p[2] + G0[2] * w + D[2] * a]), pg: 0, jd: mixM(st.jd, [0.08, 0.06, 1.5], k), pd: 1.35 * k };
}
/** Assis sur les talons. */
export function talons(p: V3, ry: number, e: number, base: Pose, k: number): Pose { const c: Pose = { ...base, y: -0.42, jg: [-0.82, 0.12, 2.36], jd: [-0.82, 0.12, 2.36], pg: 1.4, pd: 1.4 }; return k >= 1 ? c : mixP(plante(p, ry, e, base, 0.26), c, k); }

// ------------------------------------------------------------------ Le grand
type Corps = { p: V3; ry: number; pose: Pose; face: Face; ouv?: 0 | 1 | 2; etat?: ActeurM["etat"]; posture?: ActeurM["posture"]; ech: number; ouverte?: number; etiquette?: number };
const PS: V3 = [LIT[0] + 0.5, 0, LIT[2] + 0.35], PD: V3 = [LIT[0] + 1.62, 0, LIT[2] + 0.35];
const jVient = (d: Donnees) => { const k = K(d); return trajet([[PD[0], PD[2]], [-3.8, -1.7], [P99[0], P99[2]]] as P2[], k.approche - 0.12, 2, { arrivee: v2(d) ? k.approche + 2.2 : k.etlui - 0.1, ry0: PI / 2, ryFin: RY99 }); };
/** Debout, penché sur le petit, le poing tendu. */
const salue = (T: number, k: number): Pose => respire(P0({ y: -0.13 * k, torse: 0.06 + 0.4 * k, tete: [0, 0.18 - 0.1 * k, 0], bd: [0.1 + 0.18 * k, 0.12, -0.25] }), T, 1);
const HAND: V3 = [-0.72, 1.66, 0.6], HANDG: V3 = [-0.42, 1.5, -0.2];
function corps99(d: Donnees, T: number, s: Seg): Corps {
  const k = K(d), n = n99(d, T), e = taille(n), tN: V3 = [PN[0], 1.75, PN[2]], V = FACE.vide, nez = (p: V3, ry: number, e1: number, c: V3, f = 1): Tete => { const t = regarde(p, ry, e1, c, f) as Tete; return des(s, "POR-7") ? biais(t) : t; };
  if (!des(s, "POR-7")) {
    const lv = k01(T, k.leve - 0.12, k.leve + 1.0), h = H_LIT + 0.14;
    if (T > k.approche - 0.15) { const q = suit(jVient(d), T, E99, () => 0, { amp: 0.55 }); return { p: q.p, ry: q.ry, ech: e, pose: { ...q.pose, torse: (q.pose.torse ?? 0) + 0.1, tete: nez(q.p, q.ry, E99, tN, 0.85) }, face: V, ouv: v2(d) ? dit(d, T, 5, 80, 85) : 0 }; }
    const p = m3(PS, PD, lv), as = assisSur(T, h, E99), y = mel(as.y ?? 0, -0.02, lv) + 0.05 * Math.sin(PI * lv), leveT = k01(T, k.manteau + 0.35, k.manteau + 1.2), pose: Pose = { ...as, y, torse: mel(0.34 - 0.12 * leveT, 0.06, lv) + 0.3 * Math.sin(PI * lv), tete: t3([0.04 * Math.sin(T * 0.8), 0.42, 0], nez(p, PI / 2, E99, [6, 1.6, 0.2], 1), leveT), bg: mixM([-0.72, 0.08, -0.62], [0.05, 0.1, -0.15], lv), bd: mixM([-0.72, 0.08, -0.62], [0.05, 0.1, -0.15], lv) };
    const sq = squelette(p, PI / 2, pose, E99), pied = (c: 1 | -1): V3 => [PD[0] - 0.02, 0, PD[2] - c * 0.26 * E99]; pose.jg = jambeVers(sq, "g", pied(1)); pose.jd = jambeVers(sq, "d", pied(-1)); pose.pg = 0; pose.pd = 0;
    return { p, ry: PI / 2, ech: e, pose, face: V, posture: lv < 0.25 ? "assis" : "debout", etat: { saisit: ["matelas", "couette", "drap", "lit"], glisse: true } };
  }
  if (!des(s, "BIL-1")) { // il se penche, il tend le poing
    const pen = k01(T, k.etlui + 0.1, k.tendu - 0.1), kg = k01(T, k.tendu - 0.55, k.tendu + 0.25), b = plante(P99, RY99, E99, salue(T, pen), 0.26), sec = fen(T, k.ne + 0.08, k.ne + 0.14, k.ne + 0.16, k.ne + 0.4), q = poings({ point: [Q[0] - 0.05 * sec, Q[1], Q[2]], axe: PI / 2, grand: { p: P99, ry: RY99, ech: E99, pose: b }, kg, mg: "g" });
    const pose = q.grand!; pose.tete = t3(nez(P99, RY99, E99, tN, 1), [0.1, 0.1, 0.12], 0.25 * k01(T, k.pret, k.pret + 0.6)); return { p: P99, ry: RY99, ech: e, pose, face: oeil(T > k.ne + 0.2 ? F("normal", "inquiet", "ferme") : V, 0.6, 0.4), ouv: parle(d, T, "spret", "spret") || (T > k.pret && T < k.pret + 1.15 ? parle(d, T, "spret", "srepondu") : 0), etat: { touche: ["nino"] } };
  }
  if (!des(s, "TOU-6")) { // un genou à terre, la bille dans la main ouverte
    const g = s === "BIL-1" ? k01(T, k.ouvre - 0.05, k.ouvre + 1.0) : 1, gau = MAIN99(s) === "g", b0 = respire(P0({ torse: 0.2, [gau ? "bd" : "bg"]: [-0.5, 0.14, -0.75], tete: [0, 0.2, 0] }), T, 1), b = mixP(salue(T, 1), b0, g), ge = genou(P99, RY99, e, b, g), w5 = s === "BIL-5" ? k01(T, k.peur, k.peur + 0.6) : 0; let pose = saisir(P99, RY99, e, ge, gau ? { g: m3(m3(Q, HANDG, g), [-0.6, 1.72, 0.12], w5) } : { d: HAND }, 1);
    const bi: V3 = gau ? [HANDG[0] + 0.2, HANDG[1] + 0.42, HANDG[2] + 0.2] : [HAND[0] + 0.1, HAND[1] + 0.4, HAND[2] + 0.1]; let tete = nez(P99, RY99, e, m3(tN, bi, 0.5), 1), face: Face = F("bas", "inquiet", "ferme"), ouv: 0 | 1 | 2 = 0;
    if (s === "BIL-3") { tete = t3(nez(P99, RY99, e, bi, 1), [0.5 * Math.sin((T - k.depuis) * 0.7), -0.06, 0.05], k01(T, k.soirs - 0.5, k.soirs + 0.2)); face = F("normal", "inquiet", "ferme"); ouv = parle(d, T, "sdepuis", "sjvois"); }
    if (s === "BIL-4" || s === "BIL-5") { ouv = parle(d, T, "sjvois", "struc"); const w = w5; face = F("normal", w > 0.4 ? "triste" : "inquiet", "ferme", [0, 0.1]); tete = t3(nez(P99, RY99, e, tN, 1), [0.42, 0.05, 0.08], 0.5 * w); pose = saisir(P99, RY99, e, pose, { d: [-0.78, 1.8, 0.42] }, w); }
    if (s === "BIL-8") { const a = k01(T, k.cetaitmoi + 0.9, k.autre), rec = k01(T, k.toucher + 0.1, k.toucher + 0.7), tr0 = 0.022 * Math.sin(T * 38) + 0.014 * Math.sin(T * 61); pose = { ...saisir(P99, RY99, e, { ...pose, torse: (pose.torse ?? 0) + 0.1 * a * (1 - rec) }, { g: [PN[0] - 0.62, 1.78 + tr0, -0.18 + tr0] }, a * (1 - 0.7 * rec)) }; tete = nez(P99, RY99, e, tN, 1); face = F("normal", "triste", "ferme", [0, 0.1], [], 1); }
    if (s === "FRA-1") { const c = k01(T, k.fini - 0.03, k.fini + 0.1); tete = t3(nez(P99, RY99, e, tN, 1), [0, 0.02, 0.04], 0.4); face = c > 0.5 ? F("ferme", "doux", "ferme") : F("normal", "doux", "ferme"); }
    if (s === "FRA-2" || s === "FRA-3") { tete = nez(P99, RY99, e, tN, 1); face = s === "FRA-2" ? F("ferme", "doux", "ferme") : F("normal", "doux", "ferme"); }
    if (s === "FRA-4" || s === "FRA-5" || s === "FRA-6") { const a = k01(T, k.sais - 0.75, k.sais - 0.1), c = pt(squelette(P99, RY99, pose, e).torse, [0.2, 0.84, 0.52]); tete = s === "FRA-6" ? t3(nez(P99, RY99, e, tN, 1), [-0.12, 0.5, 0.06], a) : nez(P99, RY99, e, tN, 1); face = F("bas", "inquiet", "ferme"); if (T > k.sais) face = F("normal", "triste", "ferme", [0.3, 0.1]); if (T > k.sais) tete = t3(tete, [0.25, 0.12, 0.08], k01(T, k.sais + 0.1, k.sais + 0.8)); pose = saisir(P99, RY99, e, pose, { g: c }, a); ouv = parle(d, T, "ssais", "sfinsais"); }
    if (s === "FRA-7" || s === "FRA-8") { tete = [1.1, -0.18, 0]; face = F("normal", "triste", "ferme"); }
    if (s === "FRA-9") { tete = t3([0, 0.18, 0], [0, 0.46, 0], k01(T, k.monstre + 0.3, k.monstre + 1.2)); face = F("bas", "triste", "ferme"); }
    if (des(s, "DON-1")) { // il reçoit : la main gauche s'ouvre
      const rl: V3 = [P99[0] + 1.08, 1.42, P99[2] - 0.28], a = k01(T, k.donne - 0.7, k.donne + 0.4), rf = k01(T, k.premiere, k.premiere + 1), der = s === "TOU-1" || s === "TOU-2" || s === "TOU-3" || s === "TOU-4" || s === "TOU-5"; pose = saisir(P99, RY99, e, pose, { g: rl }, a * (1 - 0.6 * k01(T, k.n90 - 1, k.n90)));
      tete = s === "DON-1" ? t3(nez(P99, RY99, e, tN, 1), nez(P99, RY99, e, rl, 1), a) : s === "DON-2" ? t3(nez(P99, RY99, e, rl, 1), [-0.05, -0.5, 0], k01(T, k.descendu - 0.5, k.descendu + 0.1)) : t3([-0.05, -0.5, 0], nez(P99, RY99, e, tN, 1), rf); face = T > k.monte + 0.1 ? F("grand", "haut", "ferme") : F("normal", "inquiet", "ferme"); if (T > k.premiere + 0.3) face = F("normal", "doux", "doux"); if (der) { tete = nez(P99, RY99, e, [8, 3, -0.6], 1); face = F("grand", "haut", T > k.chacun ? "o" : "ferme"); }
    }
    return { p: P99, ry: RY99, ech: e, pose: { ...pose, tete }, face: s === "FRA-6" || s === "FRA-9" ? face : oeil(face, 0.6, s.startsWith("TOU") ? -0.1 : 0.3), ouv, posture: "genoux", etat: { touche: ["nino"], glisse: true }, ouverte: s === "BIL-1" ? k01(T, k.main - 0.25, k.main + 0.2) : 1 };
  }
  // il rapetisse, il s'assoit sur ses talons ; à zéro, un garçon fatigué
  const ta = k01(T, k.n60, k.zero), b0 = respire(P0({ torse: 0.2 + 0.08 * ta, bg: [-0.5, 0.14, -0.75], bd: [-0.62, -0.02, -0.9], tete: [0, 0.2, 0] }), T, 1), pA = genou(P99, RY99, e, b0, 1), pB = talons(P99, RY99, e, b0, 1); let pose = mixP(pA, pB, ta), tete: Tete = [0, 0.1, 0], face: Face = F("normal", "haut", "ferme"), etiquette = 0;
  const vA: V3 = m3(HAND, [P99[0] + 0.62, 0.74, P99[2] + 0.62], ta); pose = saisir(P99, RY99, e, pose, { d: vA }, 1);
  if (s === "TOU-6" || s === "TOU-7") { tete = [0.25 * Math.sin((T - k.n90) * 1.1), mel(-0.1, -0.34, k01(T, k.n60, k.chaque)), 0.04]; pose.bg = mixM(pose.bg, [-0.75, 0.42, -0.7], fen(T, k.n90, k.n60, k.petit, k.zero)); face = F("grand", "haut", T < k.n30 ? "o" : "doux"); }
  if (s === "LOU-1") { tete = [0.1, mel(-0.1, 0.42, k01(T, k.zero0 + 0.3, k.fatigue)), 0.05]; face = F("bas", "inquiet", "ferme"); }
  if (des(s, "LOU-2") && !des(s, "LIT-1")) {
    const a = s === "LOU-2" ? k01(T, k.serree - 0.2, k.serree + 0.7) : 1, sq0 = squelette(P99, RY99, pose, e), c = pt(sq0.torse, [0.16, 0.76, 0.5]), sang = des(s, "LOU-4") ? 0.02 * Math.sin(T * 13) * (0.6 + 0.4 * Math.sin(T * 2.1)) : 0; pose = { ...pose, torse: (pose.torse ?? 0) + 0.06 * a + sang }; pose = saisir(P99, RY99, e, pose, { g: c }, a);
    tete = t3([0.1, 0.42, 0.05], [0.04, 0.5, 0], a); face = F("bas", "triste", "ferme");
    if (T > k.dit) { tete = t3(tete, [-0.12, 0.2, 0.08], k01(T, k.dit, k.lou - 0.3)); face = F("normal", "inquiet", "ferme"); }
    if (s === "LOU-3") { tete = [-0.42, 0.18 - 0.08 * k01(T, k.lou, k.lou + 0.4), 0.06]; face = F("grand", "inquiet", T > k.lou + 0.55 ? "doux" : "ferme", [0, 0], [], 1); etiquette = k01(T, k.lou - 0.08, k.lou + 0.3); }
    if (des(s, "LOU-4")) { etiquette = 1; tete = t3([-0.1, 0.3, 0.04], [-0.05, 0.44, -0.04], 0.5 + 0.5 * Math.sin(T * 1.3)); face = s === "LOU-5" && T > k.savait2 - 0.2 ? F("ferme", "triste", "doux", [0, 0], [], 2) : F("bas", "triste", "triste", [0, 0.2], [], 2); }
  }
  if (des(s, "LIT-1")) { etiquette = 1; const a = k01(T, k.rendu - 0.4, k.rendu + 0.25), rl = k01(T, k.bille2 + 0.2, k.bille2 + 0.9); pose = saisir(P99, RY99, e, pose, { d: [-0.74, 1.12, 0.36] }, a * (1 - 0.8 * rl)); const c = pt(squelette(P99, RY99, pose, e).torse, [0.16, 0.76, 0.5]); pose = saisir(P99, RY99, e, pose, { g: c }, 1); tete = nez(P99, RY99, e, [0.2, 1.6, 0.2], 1); face = F("normal", "triste", "doux", [0, 0], [], 1); }
  return { p: P99, ry: RY99, ech: e, pose: { ...pose, tete }, face, ouv: s === "LOU-3" ? parle(d, T, "slou", "slou") : 0, posture: "genoux", etat: { glisse: true, touche: ["nino", "bako"] }, ouverte: T < k.rendu + 0.5 ? 1 : 0, etiquette };
}

// ------------------------------------------------------------------ Nino
export const PALIER: V3 = [17.3, 0, 0.7], PN4: V3 = [0.3, 0, 0.12], AUBE: V3 = [8.75, 0, -7.35];
/** La pose du 99 qui tend son poing, au moment de « T'es prêt, Minus ? » : la même dans le ciel et dans la chambre. */
const POSE99 = new WeakMap<object, Pose>();
export function pose99(d: Donnees): Pose { let q = POSE99.get(d); if (!q) POSE99.set(d, (q = corps99(d, K(d).pret + 0.7, "POR-8").pose)); return q; }
const jPalier = (d: Donnees) => { const a = deb(d, "POR-1"); return trajet([[21.3, 1.9], [PALIER[0], PALIER[2]]], a - 0.55, 2.0, { ryFin: 0.12 }); };
const jEntre = (d: Donnees) => { const k = K(d); return trajet([[15.5, -0.3], [11.4, -0.1]], k.pousse + 0.42, 2.0, { ry0: -PI / 2, ryFin: -PI / 2 + 0.25 }); };
/** Où est la porte (0 fermée … 1 grande ouverte). */
export function ouverture(d: Donnees, T: number): number { const k = K(d); if (T < k.manteau + 0.5) return k01(T, k.pousse + 0.1, k.pousse + 1.7); return T < k.derriere ? 0 : 1.85 * k01(T, k.ouverte - 0.85, k.ouverte + 0.2); }
/** Les mains de Nino autour de la bille, contre lui ou devant ses yeux. */
const tient = (p: V3, ry: number, pose: Pose, c: V3, k = 1): Pose => { const G0: V3 = [Math.cos(ry), 0, -Math.sin(ry)], w = 0.2; return saisir(p, ry, EN, pose, { g: [c[0] + G0[0] * w, c[1] - 0.12, c[2] + G0[2] * w], d: [c[0] - G0[0] * w, c[1] - 0.12, c[2] - G0[2] * w] }, k); };
function corpsNino(d: Donnees, T: number, s: Seg): Corps {
  const k = K(d), b0 = respire(P0(), T, 0), duo = des(s, "POR-6") && !s.startsWith("AUB"), nez = (p: V3, ry: number, c: V3, f = 1): Tete => { const t = regarde(p, ry, EN, c, f) as Tete; return duo && Math.abs(ry - RYN) < 0.2 ? biais(t, 0.35, 0.5) : t; }, t99: V3 = [P99[0] + 0.5, 3.5, P99[2]], bi: V3 = MAIN99(s) === "g" ? [HANDG[0] + 0.2, HANDG[1] + 0.42, HANDG[2] + 0.2] : [HAND[0] + 0.1, HAND[1] + 0.4, HAND[2] + 0.1], ech = EN;
  if (s === "POR-1") { // sur le palier : trois billes, c'est tout ce qui lui reste
    const j = jPalier(d), q = suit(j, T, EN, () => 0, { amp: 0.8 }), a = k01(T, k.trois - 0.75, k.trois - 0.1), tourne = k01(T, k.pourquoi - 0.15, k.pourquoi + 0.6), ry = T > j.t1 + 0.2 ? melAngle(0.12, -1.0, tourne) : q.ry; let pose = T > j.t1 + 0.24 ? plante(q.p, ry, EN, b0) : q.pose; pose = { ...pose, bg: mixM(pose.bg, [-1.0, 0.12, -0.72], a * (1 - 0.75 * tourne)), tete: t3([0, 0.05, 0], t3([0.3, 0.42, 0], nez(q.p, ry, [14.5, 3.4, -0.4], 1), tourne), Math.max(a, tourne)) }; return { p: q.p, ry, pose, ech, face: tourne > 0.4 ? F("normal", "plat", "ferme") : F("bas", "plat", "ferme"), ouverte: a * (1 - tourne), etat: { glisse: tourne > 0 } };
  }
  if (s === "POR-2" || s === "POR-3" || s === "POR-4") { const j = jEntre(d), q = suit(j, T, EN, () => 0, { amp: 0.7 }), a = fen(T, k.pousse - 0.3, k.pousse, k.pousse + 0.75, k.pousse + 1.2); return { p: q.p, ry: q.ry, ech, pose: { ...q.pose, torse: (q.pose.torse ?? 0) + 0.14 * a, bg: mixM(q.pose.bg, [-1.5, 0.05, -0.12], a), bd: mixM(q.pose.bd, [-1.5, 0.05, -0.12], a), tete: nez(q.p, q.ry, [-6, 3, -2], 0.6) }, face: F("normal", "plat", "ferme"), etat: { saisit: ["porte"] } }; }
  if (s === "POR-5" || s === "POR-6" || s === "POR-7" || s === "POR-8" || s === "REP-1" || s === "REP-2") {
    const h = s === "POR-5" ? mel(2.6, 5.0, k01(T, k.leve, k.leve + 1)) : s === "POR-6" ? 4.6 : 4.0, c: V3 = s === "POR-5" ? [mel(PD[0], -3.6, k01(T, k.approche, k.serre)), h, -2] : t99, serre = k01(T, k.serre - 0.1, k.serre + 0.45) * (1 - 0.7 * k01(T, k.pret, k.pret + 0.8)), tr0 = 0.02 * Math.sin(T * 47) * serre, rec = 0.2 * k01(T, k.serre - 0.1, k.serre + 0.4) * (1 - k01(T, k.repondu, k.ne - 0.2)), p: V3 = [PN[0] + rec, 0, PN[2]];
    let pose = plante(p, RYN, EN, { ...b0, y: -0.05 * serre, torse: -0.03 - 0.05 * serre, bg: mixM(b0.bg, [0.28 + tr0, 0.34, -0.75], serre), bd: mixM(b0.bd, [0.28 - tr0, 0.34, -0.75], serre), tete: nez(p, RYN, c, 1) }, 0.26), face: Face = s === "POR-8" ? F("normal", "inquiet", "ferme") : serre > 0.5 ? FACE.decide : F("normal", "plat", "ferme"), ouv: 0 | 1 | 2 = v2(d) && s === "POR-5" ? dit(d, T, 5, 86, 90) : 0;
    if (s === "REP-1" || s === "REP-2") { // sa bouche, son bras : ils répondent tout seuls
      const kp = 0.8 * k01(T, k.repondu - 0.7, k.ne - 0.35) + 0.2 * k01(T, k.ne - 0.06, k.ne + 0.1), sec = fen(T, k.ne + 0.08, k.ne + 0.14, k.ne + 0.16, k.ne + 0.4); pose = poings({ point: [Q[0] + 0.03 * sec, Q[1], Q[2]], axe: PI / 2, petit: { p, ry: RYN, ech: EN, pose }, kp, mp: "d" }).petit!;
      const r2 = k01(T, k.repondu - 0.2, k.repondu + 0.3) * (1 - k01(T, k.ne - 0.4, k.ne - 0.05)); pose.tete = t3(nez(p, RYN, t99, 1), [-0.3, 0.34, 0], r2); face = r2 > 0.4 ? F("grand", "haut", "ferme") : F("normal", "inquiet", "ferme"); ouv = parle(d, T, "sne", "souvre"); if (T > k.ne + 0.9) { face = F("grand", "haut", "ferme"); pose.tete = t3(pose.tete as Tete, [-0.25, 0.4, 0], k01(T, k.ne + 0.9, k.ne + 1.4)); }
    }
    return { p, ry: RYN, pose, ech, face: oeil(face, -0.6, -0.3), ouv, etat: { glisse: rec > 0, recule: true, touche: ["n99"] } };
  }
  if (s.startsWith("BIL") || s === "FRA-4" || s === "FRA-5" || s === "FRA-6" || s === "FRA-7" || s === "FRA-8") {
    const pen = s === "BIL-1" ? k01(T, k.dedans - 0.2, k.dedans + 0.5) : s === "BIL-3" ? 0.4 : 1; let c: V3 = m3(t99, bi, pen), face: Face = F("grand", "haut", "ferme"), pose: Pose = { ...b0, y: -0.03 * pen, torse: 0.02 + 0.14 * pen }, ouv: 0 | 1 | 2 = 0, tete: Tete | null = null;
    if (s === "BIL-1") { const des0 = 1 - k01(T, k.ouvre, k.ouvre + 0.8); pose.bd = mixM(b0.bd, [-1.15, 0.02, -0.55], des0); }
    if (s === "BIL-2") pose.bd = mixM(b0.bd, [-0.7, 0.1, -1.1], k01(T, k.brillait + 0.3, k.brillait + 1));
    if (s === "BIL-3") { c = t99; face = F("normal", "inquiet", "ferme"); }
    if (s === "BIL-4") { const a = k01(T, k.jaune - 0.75, k.jaune - 0.05); tete = t3(nez(PN, RYN, t99, 1), [-0.12, 0.44, 0], a); pose.bd = mixM(b0.bd, [-0.95, 0.02, -0.95], a); face = a > 0.4 ? F("bas", "inquiet", "ferme") : F("normal", "inquiet", "ferme"); if (T > k.jaune + 0.5) face = F("grand", "haut", "ferme"); }
    if (s === "BIL-5") { c = t99; face = F("grand", "inquiet", "ferme"); }
    if (s === "BIL-6" || s === "BIL-7") face = T > k.celuiqui ? F("normal", "triste", "ferme", [0, 0], [], 1) : F("grand", "haut", "doux");
    if (s === "BIL-7") { pose.torse = 0.06; c = T > k.celuiqui - 0.5 ? m3(bi, [3.6, 3.4, -8.5], k01(T, k.celuiqui - 0.5, k.celuiqui + 0.2)) : bi; }
    if (s === "BIL-8") { pose.torse = 0.02 - 0.04 * k01(T, k.autre - 0.4, k.autre); c = m3(bi, [P99[0] + 1.3, 2.0, -0.2], k01(T, k.cetaitmoi + 0.8, k.autre)); face = F("normal", "triste", "ferme", [0, 0], [], 1); }
    if (s === "FRA-4") { const a = k01(T, k.regarde - 0.1, k.regarde + 0.7); c = m3(bi, [P99[0] + 0.55, 2.6, P99[2] + 0.2], a); face = F("normal", "inquiet", "ferme"); pose.torse = 0.02; }
    if (s === "FRA-5" || s === "FRA-6") { c = [P99[0] + 0.55, 2.7 + 0.5 * k01(T, k.echq + 0.8, k.echq + 1.2), P99[2] + 0.2]; const a = fen(T, k.echq - 0.25, k.echq + 0.2, k.finqui + 0.1, k.finqui + 0.6); pose.torse = 0.02; pose.bg = mixM(b0.bg, [-1.32, 0.12, -0.42], a); face = F("normal", "inquiet", "ferme"); ouv = parle(d, T, "sechq", "sfinqui"); }
    if (s === "FRA-7" || s === "FRA-8") { c = [-4, 5, -9]; face = F("normal", "triste", "ferme"); pose.torse = 0; }
    pose = plante(PN, RYN, EN, pose, 0.25); pose.tete = tete ?? nez(PN, RYN, c, 1); return { p: PN, ry: RYN, pose, ech, face: s === "BIL-4" ? face : oeil(face, -0.6, c[1] > 2.2 ? -0.3 : 0), ouv, etat: { touche: ["n99"] } };
  }
  if (s === "FRA-1" || s === "FRA-2" || s === "FRA-3") { // quatre-vingt-dix-sept niveaux dans le bras
    const arme = k01(T, k.javais + 0.1, k.javais + 1.3), part = k01(T, k.fini - 0.1, k.fini + 0.03), bas = k01(T, k.frere + 0.25, k.frere + 1.7), vib = 0.028 * arme * (1 - bas) * Math.sin(T * 53) * (part > 0.5 ? 0.6 : 1), p: V3 = [PN[0] + 0.62 * arme * (1 - part) - 0.34 * part * (1 - bas) + 0.02, 0, PN[2] - 0.05 * arme], ry = RYN + 0.35 * arme * (1 - part) - 0.12 * part * (1 - bas);
    let pose: Pose = { ...b0, y: -0.14 * arme * (1 - bas), torse: 0.02 - 0.12 * arme * (1 - part) + 0.26 * part * (1 - bas), bg: mixM(b0.bg, [0.85 + vib, 0.32, -1.75], arme), bd: mixM(b0.bd, [-0.95, 0.12, -1.25], arme) };
    pose = plante(p, ry, EN, pose, 0.32 - 0.07 * bas); if (part > 0) pose = saisir(p, ry, EN, pose, { g: [-0.02 + vib, 1.8 + vib, 0.72] }, part); if (bas > 0) { pose.bg = mixM(pose.bg, b0.bg, bas); pose.bd = mixM(pose.bd, b0.bd, bas); }
    pose.tete = t3(nez(p, ry, bi, 1), nez(p, ry, [PN[0] - 1, 0.6, 1], 1), bas); return { p, ry, pose, ech, face: s === "FRA-1" ? FACE.force : s === "FRA-2" ? F("grand", "inquiet", "force") : F(T > k.part - 0.4 ? "bas" : "normal", "triste", "triste", [0, 0], [], 1), etat: { glisse: true, recule: true } };
  }
  if (s === "FRA-9") { const dn = t(d, 5, 100), le = Number.isFinite(trou(d, "donnee")[0]) ? k01(T, dn - 0.3, dn + 0.35) : 0, a = k01(T, k.monstre - 0.1, k.monstre + 1.1), pose = genou(PN, RYN, EN, { ...b0, torse: 0.2 * a, bg: mixM(b0.bg, [-0.62, 0.06, -0.72], a), bd: mixM(b0.bd, [-0.5, 0.14, -0.75], a) }, a); pose.tete = t3(nez(PN, RYN, t99, 1), [0, 0.46, 0], k01(T, k.monstre + 0.5, k.dixans)); pose.tete = t3(pose.tete as Tete, nez(PN, RYN, t99, 1), le); return { p: PN, ry: RYN, pose, ech, face: le > 0.4 ? F("normal", "doux", "ferme") : F("bas", "triste", "ferme"), posture: "genoux", etat: { glisse: true, touche: ["n99"] } }; }
  if (s.startsWith("DON")) {
    const a = k01(T, k.jouvre - 0.1, k.mamain), l = k01(T, k.monte + 0.2, k.a98 + 1.2), c: V3 = T < k.donne ? [0.32, 1.35, 0.5] : [P99[0] + 1.08, 1.8, P99[2]], up: Tete = [0.05, -0.55, 0]; let pose = plante(PN, RYN, EN, { ...b0, torse: 0.08 }, 0.25); pose = saisir(PN, RYN, EN, pose, { g: [0.2, 1.2, 0.5] }, a * (1 - l));
    pose.tete = s === "DON-2" ? t3(t3(nez(PN, RYN, c, 1), up, fen(T, k.monte - 0.1, k.monte + 0.3, k.descendu - 0.9, k.descendu - 0.3)), nez(PN, RYN, [t99[0], 5.4, t99[2]], 1), k01(T, k.descendu - 0.9, k.descendu - 0.3)) : nez(PN, RYN, s === "DON-3" ? t99 : c, 1);
    return { p: PN, ry: RYN, pose, ech, face: oeil(s === "DON-3" ? F("normal", "doux", "doux") : T > k.monte ? F("grand", "haut", "ferme") : F("normal", "doux", "ferme"), -0.6, s === "DON-1" ? 0 : -0.3), ouverte: a * (1 - l), etat: { touche: ["n99"] } };
  }
  if (s.startsWith("TOU") || (s.startsWith("LOU"))) {
    const t0 = k01(T, k.derriere + 0.35, k.derriere + 1.05) * (1 - k01(T, k.chacun - 0.1, k.chacun + 0.6)), ry = melAngle(RYN, 0.55, t0), c: V3 = t0 > 0.02 ? m3(t99, [9, 3.2, -0.6], t0) : [P99[0] + 0.3, mel(3.4, 1.7, k01(T, k.n90, k.zero)), P99[2]], app = s === "LOU-5" ? 1 : 0, pose = plante(PN, ry, EN, { ...b0, torse: 0.03 + 0.03 * app }, 0.25); pose.tete = nez(PN, ry, c, 1);
    return { p: PN, ry, pose, ech, face: s.startsWith("LOU") ? F("normal", "triste", "ferme", [0, 0], [], s === "LOU-1" ? 0 : 1) : T > k.n60 ? F("grand", "haut", "doux") : F("grand", "haut", "ferme"), etat: { glisse: true, touche: ["n99"] } };
  }
  if (s === "LIT-1") {
    const a = k01(T, k.rendu - 0.35, k.rendu + 0.35), rap = k01(T, k.rendu + 0.55, k.bille2 + 0.6), c = billeDoree(d, T); let pose = plante(PN4, RYN, EN, { ...b0, torse: 0.18 * a * (1 - rap) + 0.05 }, 0.25); pose = tient(PN4, RYN, pose, c, a); pose.tete = nez(PN4, RYN, c, 1); return { p: PN4, ry: RYN, pose, ech, face: F("normal", "inquiet", "doux"), etat: { touche: ["n99"] } };
  }
  // l'aube, au bord du mur ouvert
  const ry = AUBE_RY(d, T), c = billeDoree(d, T); let pose = plante(AUBE, ry, EN, { ...b0, torse: 0.04 }, 0.24); pose = tient(AUBE, ry, pose, c, 1); const loin: Tete = [-0.5, -0.02, 0], bas = nez(AUBE, ry, c, 0.8);
  pose.tete = s === "AUB-1" ? t3(bas, [0.12, 0.02, 0], k01(T, k.donne2 - 0.7, k.donne2)) : s === "AUB-2" ? t3([0.12, 0.02, 0], [0.05, 0.4, 0.06], k01(T, k.garde + 0.3, k.garde2)) : s === "AUB-3" ? loin : t3([-0.35, 0.02, 0], [0.1, 0.0, 0], k01(T, k.ca - 0.1, k.ca + 0.7));
  return { p: AUBE, ry, pose, ech, face: s === "AUB-2" ? F(T > k.garde2 ? "ferme" : "normal", "triste", "ferme", [0, 0], [], 1) : s === "AUB-4" ? F("normal", "triste", "ferme", [0, 0], [], 1) : F("normal", "inquiet", "ferme"), etat: { glisse: true } };
}
const AUBE_RY = (d: Donnees, T: number): number => { const s = H.seg(d, T); return s === "AUB-3" ? PI - 0.35 : -0.42; };

// ------------------------------------------------------------------ La bille dorée
/** Où est la bille dorée (centre). Dans le poing du grand, dans sa main ouverte, puis dans les mains de Nino. */
/** Le grand, sans à-coup : lui et ce qu'il tient. */
const le99 = (d: Donnees, T: number): Corps => doux(d, T, "sommet-99", (t) => { const s = H.seg(d, t) as Seg; return des(s, "POR-3") && !s.startsWith("AUB") && !SOIR(s) ? corps99(d, t, s) : null; }, 1)!;
const SOIR = (s: Seg): boolean => s === "LIT-2" || s === "LIT-3" || s === "LIT-4" || s === "LIT-5";
export function billeDoree(d: Donnees, T: number): V3 {
  const k = K(d), s = H.seg(d, T) as Seg;
  if (!des(s, "LIT-1")) { const c = le99(d, T) ?? corps99(d, T, s), sq = squelette(c.p, c.ry, c.pose, c.ech), h = pt(MAIN99(s) === "g" ? sq.coudeG : sq.coudeD, [0, -0.47, 0]), e = c.ech, haut = mel(0.12, 0.3, (e - 1) / 0.75); return [h[0] + 0.2 * e * Math.sin(c.ry), h[1] + haut + 0.14, h[2] + 0.2 * e * Math.cos(c.ry)]; }
  if (s === "LIT-1") { const c = le99(d, T) ?? corps99(d, T, s), h = pt(squelette(c.p, c.ry, c.pose, c.ech).coudeD, [0, -0.47, 0]), A: V3 = [h[0] + 0.18, h[1] + 0.26, h[2] + 0.1], B: V3 = [-0.12, 1.2, 0.5], C: V3 = [-0.04, 1.14, 0.62]; return T < k.rendu - 0.1 ? A : m3(m3([-0.55, 1.37, 0.43], B, k01(T, k.rendu + 0.15, k.rendu + 0.75)), C, k01(T, k.bille2 + 0.1, k.bille2 + 0.8)).map((x, i) => mel(A[i], x, k01(T, k.rendu - 0.1, k.rendu + 0.3))) as V3; }
  const ry = AUBE_RY(d, T), D: V3 = [Math.sin(ry), 0, Math.cos(ry)], se = s === "AUB-1" ? 0 : s === "AUB-2" ? k01(T, k.garde + 0.2, k.garde2 + 0.2) : 1, r0 = mel(0.62, 0.46, se), y = mel(1.08, 1.12, se); return [AUBE[0] + D[0] * r0, y, AUBE[2] + D[2] * r0];
}

// ------------------------------------------------------------------ Toute la rue
export type Quelquun = { a: ActeurM; n: number; roule?: Roule; don: number; main: V3 };
type Fiche = { id: string; hab?: number; nom?: "bako" | "g40" | "g60" | "boulanger" | "voisine" | "fils"; n: number; place: P2; t: (d: Donnees) => number; dz: number; v: number };
const FICHES: Fiche[] = [
  { id: "bako", nom: "bako", n: 20, place: [2.7, -5.5], t: (d) => K(d).bako - 0.5, dz: -0.35, v: 3.3 }, { id: "g40", nom: "g40", n: 40, place: [5.3, -5.1], t: (d) => K(d).g40 + 0.05, dz: 0.0, v: 3.2 },
  { id: "g60", nom: "g60", n: 60, place: [7.75, -3.9], t: (d) => K(d).g60 - 0.1, dz: 0.0, v: 3.0 }, { id: "boulanger", nom: "boulanger", n: 30, place: [8.2, -1.6], t: (d) => K(d).boulanger - 0.35, dz: 0.0, v: 2.9 },
  { id: "voisine", nom: "voisine", n: 44, place: [7.9, 0.6], t: (d) => K(d).voisine - 0.35, dz: 0.3, v: 2.9 }, { id: "fils", nom: "fils", n: 0, place: [5.6, 2.5], t: (d) => K(d).voisine + 0.5, dz: 0.75, v: 3.0 },
  { id: "h1", hab: 0, n: 23, place: [9.8, -5.4], t: (d) => K(d).rue - 0.35, dz: -0.75, v: 3.1 }, { id: "h2", hab: 1, n: 31, place: [9.9, 1.3], t: (d) => K(d).rue + 0.05, dz: 0.75, v: 3.1 },
  { id: "h3", hab: 5, n: 14, place: [10.4, -2.8], t: (d) => K(d).rue + 0.45, dz: -0.75, v: 3.0 }, { id: "h4", hab: 8, n: 33, place: [11.7, -0.6], t: (d) => K(d).rue + 0.8, dz: 0.55, v: 3.0 }, { id: "h5", hab: 7, n: 38, place: [11.6, -4.6], t: (d) => K(d).rue + 1.3, dz: -0.75, v: 3.0 }, { id: "h6", hab: 9, n: 46, place: [10.2, 3.7], t: (d) => K(d).rue + 1.75, dz: 0.6, v: 3.3 },
];
const CENTRE: V3 = [-0.8, 0, -0.2];
/** Après la pluie de billes, le cercle se resserre un peu autour de lui (d'un plan à l'autre). */
const PRES: Record<string, P2> = { bako: [3.3, -7.2], g40: [5.75, -5.4], g60: [7.4, -3.6], boulanger: [8.6, -0.9], voisine: [7.7, 1.2], fils: [6.2, 1.0], h1: [9.0, -5.6], h2: [9.5, 0.0], h3: [9.7, -3.0], h4: [10.6, 1.8], h5: [11.6, -4.6], h6: [10.2, 3.7] };
export function gens(d: Donnees, T: number): Quelquun[] {
  const s = H.seg(d, T) as Seg, k = K(d); if (!(s.startsWith("TOU") || s.startsWith("LOU") || s === "LIT-1")) return [];
  const lou = !s.startsWith("TOU");
  return FICHES.flatMap((f, i): Quelquun[] => {
    const e = f.nom ? ECH[f.nom] : 0.95 + 0.1 * alea((f.hab ?? 0) * 5 + 2), t0 = f.t(d), don = Math.max(k.chacun + 0.25 + 0.11 * ((i * 5) % 12), t0 + 1.25), P = lou ? (s === "LOU-3" && f.id === "g40" ? [7.6, -5.8] as P2 : PRES[f.id]) : f.place, ryF = vers([P[0], 0, P[1]], CENTRE);
    let p: V3 = [P[0], 0, P[1]], ry = ryF, pose: Pose, pivote = false;
    if (!lou && T < t0 - 1.4) return [];
    if (!lou) { const zc = PORTE.z0 + PORTE.l / 2 + f.dz, j = trajet([[19.5, zc], [13.2, zc], [P[0], P[1]]], t0 - 5.5 / f.v, f.v, { ry0: -PI / 2, ryFin: ryF }), q = suit(j, T, e, () => 0, { amp: 0.85, g: i }); p = q.p; ry = q.ry; pose = q.pose; pivote = T > j.t1 - 0.35 && T < j.t1 + 0.5; }
    else pose = plante(p, ry, e, respire(P0({ torse: 0.04 }), T, i), 0.25);
    if (f.id === "bako" && (s === "LOU-5" || s === "LIT-1")) { // il s'est mis à genoux derrière lui, la main sur son épaule
      p = [-3.45, 0, -0.5]; ry = 0.72; const a = s === "LOU-5" ? k01(T, k.cette - 0.05, k.cette + 0.75) : 1, sq = squelette(P99, RY99, corps99(d, T, s).pose, 1), ep0 = pt(sq.brasD, [0, 0, 0]), ep: V3 = [ep0[0] - 0.18, ep0[1] - 0.04, ep0[2] - 0.06]; pose = genou(p, ry, e, respire(P0({ torse: 0.1, tete: [0, 0.1, 0], bg: [-0.55, 0.1, 0.5], bd: [-0.45, 0.12, -0.2] }), T, i), 1); pose = saisir(p, ry, e, pose, { g: [ep[0], ep[1] + 0.06 + 0.4 * (1 - a), ep[2]] }, mel(0.6, 1, a)); pose.tete = biais(regarde(p, ry, e, [P99[0], 1.5, P99[2] + 0.5], 1) as Tete, 0.5, 0.3);
      return [{ a: perso("bako", p, ry, pose, F("normal", "triste", "doux", [0.35, 0.3], [], 1), { n: 14, posture: "genoux", etat: { touche: ["n99"], saisit: [] } }), n: 21, don: Infinity, main: p }];
    }
    if (f.id === "bako" && s === "LOU-3") return []; // hors champ : il fait le tour, sans bruit
    if (f.id === "bako" && s === "LOU-4") { const v0 = 1.7, j = trajet([[-5.4, -2.0], [-3.45, -0.5]], deb(d, "LOU-4") - 0.15, v0, { ry0: 0.88, ryFin: 0.72 }), q = suit(j, T, e, () => 0, { amp: 0.7, g: i }); p = q.p; ry = q.ry; pose = q.pose; pivote = T > j.t1 - 0.35 && T < j.t1 + 0.5; }
    const lev = lou ? 0 : fen(T, don - 0.45, don + 0.05, k.petit, k.petit + 1), c: V3 = lou ? [P99[0], 1.4, P99[2]] : T < k.chacun ? [P99[0], 3.6, P99[2]] : [P99[0], mel(3.6, 1.6, k01(T, k.n90, k.zero)), P99[2]]; pose = { ...pose, bd: mixM(pose.bd, [-1.32, 0.1, -0.3], lev), tete: regarde(p, ry, e, c, 0.9) };
    if (f.id === "bako" && !lou) { const co = T - (t0 + 0.08), tp = co > 0 ? Math.exp(-co / 0.2) : 0; pose = { ...pose, tete: [pose.tete![0], pose.tete![1] - 0.3 * tp, 0.08 * Math.sin(T * 7) * tp] }; }
    const doux = lou ? F("normal", "triste", "ferme", [0, 0], [], i % 3 === 0 ? 1 : 0) : T > don ? F("normal", "doux", "doux") : F("normal", "inquiet", "ferme"), face: Face = f.id === "bako" && !lou && T < k.chacun ? F("joie", "doux", "sourire") : doux, vN = lou || T > don + 0.3 ? f.n * 0.6 : f.n, o = { n: vN, id: f.id, etat: { fond: i > 5, glisse: pivote } as ActeurM["etat"] };
    const a = f.nom ? perso(f.nom, p, ry, pose, face, o) : habitant(f.id, f.hab!, p, ry, pose, face, { n: vN, tour: false, ech: e, figurant: true });
    return [{ a, n: f.n + (lou || T > don + 0.6 ? 1 : 0), roule: lou ? undefined : { t0: don + 0.1, de: f.n, vers: f.n + 1 }, don, main: ou(a, "mainD") }];
  });
}

// ------------------------------------------------------------------ Dans la bille : la petite chambre du soir
export const P_ELIO: V3 = [-0.42, 0, 1.1], P_BEBE: V3 = [0.16, BERCEAU.matelas + 0.09, 0.02], Q_SOIR: V3 = [-0.32, 1.02, 0.3];
/** Elio, huit ans, et son frère d'une heure. */
export function soirActeurs(d: Donnees, T: number): { elio: ActeurM; bebe: ActeurM } {
  const k = K(d), e = ECH.elio8, s = H.seg(d, T) as Seg, vient = k01(T, deb(d, "LIT-3") + 0.02, deb(d, "LIT-3") + 0.85), tend = 0.9 * k01(T, k.tend + 0.15, k.contre - 0.1) + 0.1 * k01(T, k.contre, k.contre + 0.35), p: V3 = [P_ELIO[0], 0, P_ELIO[2] + (s === "LIT-2" ? 2.0 : 0.55 * (1 - vient))], ry = PI;
  let pose = plante(p, ry, e, respire(P0({ y: -0.36 * (1 - vient) - 0.01, torse: 0.1 + (s === "LIT-4" || s === "LIT-5" ? 0.09 : 0.2) * vient }), T, 2), 0.24); pose = saisir(p, ry, e, pose, { g: [-0.86, 1.04, 0.52] }, vient);
  pose = saisir(p, ry, e, pose, { d: mE([0.02, 1.05, 0.54], [Q_SOIR[0] + 0.01, Q_SOIR[1] + 0.03, Q_SOIR[2] + 0.09], tend) }, Math.max(0.9 * vient, tend)); const h: V3 = [-0.52, 0.92, 0.02]; pose.tete = regarde(p, ry, e, h, s === "LIT-4" || s === "LIT-5" ? 0.62 : 1) as Tete; if (s === "LIT-3") pose.tete = [pose.tete[0], (pose.tete[1] ?? 0) - 0.12 * k01(T, k.yeux - 0.3, k.yeux + 0.2), 0.12 * Math.sin(T * 1.6) * vient];
  const clin = Math.abs((T % 2.9) - 2.8) < 0.07 && s === "LIT-2", elio = perso("elio8", p, ry, pose, F(clin ? "ferme" : "grand", "haut", T > k.contre ? "sourire" : "doux", s === "LIT-4" || s === "LIT-5" ? [0.05, 0.45] : [0, 0]), { n: 0, ouv: parle(d, T, "spret2", "sfinpret2"), etat: { saisit: ["berceau"], touche: ["bebe"], glisse: true } });
  // le bébé : couché sur le dos, la tête vers l'oreiller ; il agite une main, puis la pose contre le poing
  const w = T * 2.1, leve = k01(T, k.tend + 0.9, k.contre + 0.15), repos: Pose = P0({ tete: [0.16 * Math.sin(w * 0.5) - 0.3 * leve, -0.12, 0], bg: [-0.5 + 0.35 * Math.sin(w), 0.5, -1.0], bd: [-0.9 + 0.35 * Math.sin(w + 1.3), 0.25, -0.8], jg: [0, 0.04, 0], jd: [0, 0.04, 0] }), pb = saisir(P_BEBE, PI / 2, ECH.nino0, repos, { d: [Q_SOIR[0], Q_SOIR[1] - 0.02, Q_SOIR[2]] }, leve, -PI / 2);
  const bebe = perso("nino0", P_BEBE, PI / 2, pb, F(Math.sin(w * 0.37) > 0.9 ? "ferme" : "grand", "haut", T > k.contre + 0.2 ? "sourire" : "o"), { id: "bebe", n: 0, rx: -PI / 2, posture: "couche", etat: { enLair: true, saisit: ["matelas", "berceau", "oreiller", "couverture"], touche: ["elio8"] } });
  return { elio, bebe };
}
const mE = (a: V3, b: V3, k: number): V3 => { const q = m3(a, b, k); q[1] += 0.12 * Math.sin(PI * k); return q; };

// ------------------------------------------------------------------ Tous
export type Joueurs = { nino: ActeurM | null; grand: ActeurM | null; gens: Quelquun[]; soir: { elio: ActeurM; bebe: ActeurM } | null };
/** Toute la rue, sans à-coup. */
function laRue(d: Donnees, T: number): Quelquun[] { const G = gens(d, T), L = douxListe(d, T, "sommet-gens", (t) => (t === T ? G : gens(d, t)).map((q) => q.a)); return G.map((q, i) => ({ ...q, a: L[i] })); }
const CACHE = new WeakMap<object, { T: number; j: Joueurs }>();
export function jeu(d: Donnees, T: number): Joueurs {
  const c = CACHE.get(d); if (c && c.T === T) return c.j; const s = H.seg(d, T) as Seg; let j: Joueurs;
  const q = v2(d) ? duel(d, T) : null; if (q) { j = { nino: q.nino, grand: q.grand, gens: [], soir: null }; CACHE.set(d, { T, j }); return j; } // version 2 : le grand combat (duel.ts)
  if (SOIR(s)) j = { nino: null, grand: null, gens: [], soir: soirActeurs(d, T) };
  else {
    const a = doux(d, T, "sommet-nino", (t) => { const q = H.seg(d, t) as Seg; return SOIR(q) ? null : corpsNino(d, t, q); }, EN)!, v = vNino(d, T), m = manche(d, T) * (v > 60 ? 1 : 0); let nino = perso("nino", a.p, a.ry, a.pose, a.face, { n: v, ouv: a.ouv ?? 0, etat: a.etat, posture: a.posture });
    nino = ajoute(nino, (L, sq) => { teinter(L, sq, "d", "#FFE617", m, "#FFF6B0"); if (a.ouverte) doigts(L, nino, "g", a.ouverte); }); let grand: ActeurM | null = null;
    if (des(s, "POR-3") && !s.startsWith("AUB")) { const b = le99(d, T), w = vert(d, T); grand = perso("n99", b.p, b.ry, b.pose, b.face, { n: n99(d, T), ouv: b.ouv ?? 0, etat: b.etat, posture: b.posture, etiquette: b.etiquette ?? 0 }); const g0 = grand; grand = ajoute(g0, (L, sq) => { teinter(L, sq, "g", gris(STYLES.n99.haut, 0.15), w); if (b.ouverte) doigts(L, g0, MAIN99(s), b.ouverte); }); }
    j = { nino: s === "POR-3" || s === "POR-4" ? null : nino, grand, gens: laRue(d, T), soir: null };
  }
  CACHE.set(d, { T, j }); return j;
}
void [debout, flechit, fin];
