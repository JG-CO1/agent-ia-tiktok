/**
 * Lieu « rue » : les passages du FILM (`ville`, `voisine`, `vide`, `zero`, `lendemain`, `depuis`, `reponds`). PUR : (d, T) et les repères de `histoire.ts`.
 * Quand Nino raconte, les bouches restent fermées ; la seule voix de la rue est celle de la voisine (« Il vit dans la tour… Oublie, petit. »).
 */
import { G, PI, alea, borne, fen, k01, mel, mixM, pt, tr, type Mb, type Pose, type V3 } from "../../../fleurs/poses";
import { bond, flechit, plante, regarde, saisir, suit, trajet } from "../../../physique/mouvement";
import type { ListeO } from "../../../atelier/dessin";
import { t as mot, ECH, F, FACE, bornes, cut, dit, habitant, ici, ou, paume, perso, poings, poseTour, r, trou, video, type ActeurM, type Donnees, type Face, type OptPerso, type SqP } from "../../commun";
import { ELIO_PLACE, PENTE, PERRON, ROND, R_ROND, Y_PLACE, Z_MAISON, au, plat, sol, yRue } from "./geo";
import { arrive, miche, pers, plantee, type O } from "./jeu";
import { cartable } from "./objets";

const REPOS: Mb = [0.02, 0.1, -0.25];
/** Instant de la COUPE d'un plan qui démarre sur ce repère (le mot, lui, s'entend un peu après). */
export const coupe = (d: Donnees, nom: string): number => cut(d, ...ici(video(d), nom));
// ------------------------------------------------------------------ La ville : douze habitants, douze chiffres, douze tours de force
/** [tour, x, z, orientation, échelle, vitesse (0 = sur place)] ; le douzième (10) saute d'un toit à l'autre, par-dessus la rue. */
export const DOUZE: Array<[number, number, number, number, number, number]> = [
  [1, -3.0, -7.4, 0.3, 1.02, 0], [4, 3.42, -7.7, -0.35, 1.0, 0.55], [0, -3.0, -13.4, 0.15, 1.06, 0.8], [6, 2.95, -14.6, -0.15, 1.04, 0.7], [7, -2.5, -21.5, 0.1, 1.04, 0.8], [8, 2.75, -20.6, -0.2, 1.04, 0],
  [3, -1.6, -27.5, 0, 1.06, 0.9], [9, 1.5, -30.5, 0, 1.06, 0.8], [5, 2.9, -34.5, -0.3, 1.04, 0], [2, -5.4, -35.0, 0.4, 1.0, 0], [11, 0.2, -38.5, 0, 0.92, 0.6],
];
export const SAUT = { a: [-6.2, yRue(-24.6) + 10.6, -24.6] as V3, b: [6.2, yRue(-24.6) + 9.4, -24.2] as V3 };
export function ville(d: Donnees, T: number): ActeurM[] {
  const [t0, t1] = bornes(d, "ville"), j = arrive([[0.35, -30], [0.2, -6.6]], t1 + 0.5, 1.35), m = suit(j, T, ECH.nino, sol, { haut: { tete: [0.45 * Math.sin((T - t0) * 1.7), -0.12, 0] } });
  const N = perso("nino", m.p, m.ry, m.pose, F("normal", "haut", "doux", [0.3 * Math.sin((T - t0) * 1.7), -0.1]));
  const ts = t0 + 0.8, D = 1.05, u = borne((T - ts) / D), s = Math.sin(PI * u), p: V3 = [mel(SAUT.a[0], SAUT.b[0], u), mel(SAUT.a[1], SAUT.b[1], u) + 12 * u * (1 - u), mel(SAUT.a[2], SAUT.b[2], u)];
  const saute = habitant("h10", 10, p, PI / 2 - 0.5, { bg: [-2.4 * s, 0.5, -0.3], bd: [-2.0 * s, 0.6, -0.4], jg: [-1.1 * s, 0.1, 1.1 * s], jd: [0.5 * s, 0.1, 0.8 * s], tete: [-0.4, 0.2, 0] }, FACE.loin, { ech: 1.04, tour: false, etat: { enLair: true } });
  return [N, saute, ...DOUZE.map(([i, x, z, ry, e, v]) => {
    if (!v) return plantee(T, `h${i}`, i, au(x, z), ry, e);
    const { jg: _a, jd: _b, y: _c, ...haut } = poseTour(i, T), m2 = suit(trajet([[x, z - 12 * v], [x, z + 12 * v]], t0 - 10, v), T, e, sol, { haut, amp: 0.6, g: i }); void _a; void _b; void _c;
    return habitant(`h${i}`, i, m2.p, m2.ry, m2.pose, i % 3 ? FACE.cherche : FACE.loin, { ech: e });
  })];
}

// ------------------------------------------------------------------ La voisine : la voiture d'une main, puis trois matins
export const VOIT = { x: 2.65, z: -7.0 };
const INCL = Math.atan(PENTE);
/** Hauteur dont la voiture est soulevée, et son petit balancement. */
export function levage(d: Donnees, T: number): { h: number; pen: number } { const v = r(d, "voiture"), k = k01(T, v - 0.45, v + 0.42); return { h: 1.42 * k + 0.035 * Math.sin(T * 5) * k, pen: 0.05 * Math.sin(T * 2.3) * k }; }
export const repVoiture = (d: Donnees, T: number, leve = true) => { const q = leve ? levage(d, T) : { h: 0, pen: 0 }; return tr(null, [VOIT.x, yRue(VOIT.z) + q.h, VOIT.z], [INCL * (1 - borne(q.h)), 0, q.pen]); };
/** Le ballon dévale la rue, se coince sous la voiture, puis repart jusqu'au pied du petit. */
export function posBallon(d: Donnees, T: number): { p: V3; roule: number } {
  const v = r(d, "voiture"), a = bornes(d, "voisine")[0], u = T - a, z1 = -7.6, z = T < v + 0.1 ? z1 - 9.5 * (1 - borne(u / 1.45)) ** 2 : mel(z1, -3.25, 1 - (1 - borne((T - v - 0.1) / 1.05)) ** 1.6), x = mel(2.75, 1.35, k01(z, z1, -3.2));
  return { p: [x, yRue(z) + 0.3, z], roule: z / 0.3 };
}
export const P_VOIS: V3 = au(0.82, -6.75), P_FILS: V3 = au(2.05, -2.62);
export function voisine(d: Donnees, T: number): ActeurM[] {
  const v = r(d, "voiture"), e = ECH.voisine, ry = -0.36, j = arrive([[-0.6, -12.5], [P_VOIS[0], P_VOIS[2]]], v - 0.95, 1.8, { ryFin: ry });
  const l = levage(d, T), prise: V3 = [VOIT.x - 1.02, yRue(VOIT.z) + 0.3 + l.h, VOIT.z + 0.35], kg = k01(T, v - 0.95, v - 0.5), bas = fen(T, v - 0.98, v - 0.55, v - 0.4, v + 0.36), fier = k01(T, v + 0.5, v + 0.85);
  const m = suit(j, T, e, sol, { amp: 0.7 }); let q: Pose = m.pose;
  if (T > j.t1 - 0.05) { q = { ...q, bd: mixM(REPOS, G.hanche(), fier), tete: [mel(0.35 * (1 - bas), -0.3, fier) + 0.05 * Math.sin(T * 1.4), mel(0.12, 0.05, fier), 0.05], torse: 0.03 + 0.34 * bas }; q = flechit(m.p, m.ry, e, plante(m.p, m.ry, e, q), 0.36 * bas); }
  q = saisir(m.p, m.ry, e, q, { g: prise }, kg);
  const V = perso("voisine", m.p, m.ry, q, bas > 0.6 ? F("bas", "plat", "ferme") : fier > 0.5 ? F("normal", "plat", "ferme", [-0.3, 0.1]) : FACE.loin, { etat: { saisit: ["voiture"] } });
  // le petit : il montre son ballon coincé, il l'attend, il saute de joie
  const b = posBallon(d, T), pris = v + 1.12, jo = bond(T, pris + 0.02, 0.22), pf: V3 = [P_FILS[0], P_FILS[1] + jo.y, P_FILS[2]], ryF = mel(-2.35, -0.95, k01(T, v + 0.55, v + 1.0)), leve = k01(T, pris - 0.05, pris + 0.12), joie: Mb = [-2.7, 0.45, -0.2];
  const mont = 1 - k01(T, v - 0.3, v + 0.1), haut: Pose = { bg: mixM(mixM(REPOS, G.pointe(0.25), mont), joie, leve), bd: mixM(REPOS, joie, leve), jg: [0] as Mb, jd: [0] as Mb, tete: T > pris - 0.05 ? [-0.1, -0.12, 0] : regarde(pf, ryF, ECH.fils, T < v + 0.4 ? prise : b.p), torse: 0.05 };
  let qf: Pose = jo.enLair ? { ...haut, jg: [-0.35, 0.1, 0.7], jd: [-0.15, 0.1, 0.5] } : flechit(pf, ryF, ECH.fils, plante(pf, ryF, ECH.fils, haut), 0.6 * jo.plie);
  const Fi = perso("fils", pf, ryF, qf, T > pris ? FACE.rit : T > v - 0.3 ? F("grand", "haut", "sourire") : F("normal", "inquiet", "ferme"), { ouv: T > pris ? 1 : 0, etat: { enLair: jo.enLair } });
  return [V, Fi];
}
/** Trois matins, même cadre : `m` = 0, 1, 2 ; `u` = secondes depuis le début de ce matin. */
export function matin(d: Donnees, T: number): { m: 0 | 1 | 2; u: number } {
  const c = [coupe(d, "matins"), cut(d, 1, 128), cut(d, 1, 134)], m = (T >= c[2] ? 2 : T >= c[1] ? 1 : 0) as 0 | 1 | 2; return { m, u: T - c[m] };
}
export const BONNETS = ["#3FA86C", "#4A86D0", "#9A7ADA"] as const;
export const P_MERE: V3 = au(4.75, -4.45), P_PETIT: V3 = au(4.7, -2.95);
export function matins(d: Donnees, T: number): ActeurM[] {
  const { m, u } = matin(d, T), dep = m === 0 ? r(d, "bonjour") - (coupe(d, "matins")) - 0.4 : 0.02, salut = fen(u, dep, dep + 0.22, dep + (m === 2 ? 0.75 : 0.95), dep + (m === 2 ? 1.25 : 1.4)), pench = m === 0 ? k01(u, dep + 0.35, dep + 0.85) : k01(u, 0.0, 0.34), quest = m === 0 ? k01(u, dep + 0.75, dep + 1.05) : m === 1 ? k01(u, 0.38, 0.66) : k01(u, 0.3, 0.6);
  const tombe = m === 2 ? k01(T, r(d, "nom") + 0.05, r(d, "nom") + 0.55) : m === 1 ? 0.35 * k01(u, 0.8, 1.2) : 0, eV = ECH.voisine, eF = ECH.fils;
  // elle : accroupie à sa hauteur, tête penchée, la main ouverte : « comment tu t'appelles ? »
  const ryV = -0.42, appui: Mb = [-0.42, 0.1, -1.05]; let q: Pose = { bg: mixM(REPOS, appui, pench), bd: mixM(mixM(REPOS, appui, pench), [-0.95, 0.42, -1.2 + 0.08 * Math.sin(T * 5)], quest), jg: [0], jd: [0], tete: [0.38 * (1 - pench) * k01(u, 0, 0.3) + 0.1 * pench, 0.2 * (1 - pench) + 0.02 - 0.12 * pench, 0.2 * quest], torse: 0.03 + 0.12 * pench };
  q = flechit(P_MERE, ryV, eV, plante(P_MERE, ryV, eV, q), 0.4 * pench);
  const V = perso("voisine", P_MERE, ryV, q, quest > 0.5 ? F("normal", "haut", "doux", [0.25, 0.1]) : F("normal", "doux", "doux", [0.3, 0.2]));
  // lui : la main en l'air, tout content ; puis le sourire tombe un peu
  const ryF = PI + 0.5, j = m === 0 ? arrive([[4.7, 3.4], [P_PETIT[0], P_PETIT[2]]], r(d, "bonjour") - 0.45, 2.3, { ryFin: ryF }) : null, s = j ? suit(j, T, eF, sol, { amp: 1.2 }) : null, p = s?.p ?? P_PETIT, ry = s?.ry ?? ryF;
  let qf: Pose = s?.enMarche ? s.pose : { bg: REPOS, bd: REPOS, jg: [0], jd: [0], tete: [-0.1, mel(-0.28, 0.12, tombe), 0.03 * Math.sin(T * 6) * (1 - tombe)], torse: 0.02 + 0.06 * tombe };
  qf = { ...qf, bg: mixM(qf.bg, [-2.75, 0.32 + 0.3 * Math.sin(T * 13), -0.25], salut) }; if (!s?.enMarche) qf = plante(p, ry, eF, qf);
  const f: Face = tombe > 0.75 ? F("normal", "triste", "ferme", [0, -0.2]) : tombe > 0.3 ? F("normal", "inquiet", "doux", [0, -0.2]) : salut > 0.3 ? FACE.sourit : F("normal", "doux", "sourire", [0, -0.2]);
  return [V, perso("fils", p, ry, qf, f, { style: { c3: BONNETS[m], c2: BONNETS[m] } } as OptPerso)];
}

// ------------------------------------------------------------------ « Plus t'es fort, plus t'es vide » : la rue perd ses couleurs par vagues
/** Couleur (0..1) de la rue à l'abscisse `z` : deux vagues qui descendent du haut de la rue vers nous, à « fort » puis à « vide ». */
export function vague(d: Donnees, T: number, z: number): number {
  const f = cut(d, 1, 140) + 0.02, v = r(d, "videmot") - 0.12, dz = borne((z + 56) / 66), l = (t0: number) => k01(T, t0 + 0.7 * dz, t0 + 0.7 * dz + 0.32);
  return 1 - 0.46 * l(f) - 0.48 * l(v);
}
export const P_DIT: V3 = au(0, -5.4);
const GENS_VIDE: Array<[number, number, number, number, number]> = [[0, -3.0, -13.2, 0.35, 1.08], [8, 3.1, -14.4, -0.3, 1.06], [3, -2.5, -21.6, 0.1, 1.06], [1, 2.3, -22.8, -0.1, 1.04], [10, -4.4, -37.5, 0, 1.06], [9, 5.0, -30.5, 0, 1.06]];
/** Où est la bille « SAUVEGARDE » (dans sa main droite), et sa présence 0..1. */
export function sauvegarde(d: Donnees, T: number, N: ActeurM): { p: V3; k: number } { const a = r(d, "abonne"); return { p: pt(paume(N.sq as SqP, "d"), [0.0, -0.05, 0.27]), k: k01(T, a + 0.22, a + 0.5) }; }
export function videFilm(d: Donnees, T: number): ActeurM[] {
  const [t0] = bornes(d, "vide"), re = r(d, "retiens"), ab = r(d, "abonne"), pa = r(d, "parceque"), ob = r(d, "oublier"), e = ECH.nino, j = trajet([[P_DIT[0], P_DIT[2]], [0, P_DIT[2] + 1.5]], re - 0.1, 1.5), m = suit(j, T, e, sol, { amp: 0.8 });
  const tempe = fen(T, re + 0.9, re + 1.2, ab - 0.45, ab - 0.1), poche = fen(T, ab - 0.2, ab + 0.1, ab + 0.14, ab + 0.3), tend = k01(T, ab + 0.2, ab + 0.72), doute = k01(T, pa + 0.25, pa + 0.8), se = fen(T, t0 + 0.35, t0 + 0.75, t0 + 1.5, t0 + 2.0), cote = 0.55 * se * Math.sin((T - t0) * 2.1);
  const cible: V3 = [m.p[0] - 0.2, m.p[1] + mel(1.08, 0.98, doute) + 0.015 * Math.sin(T * 2.2), m.p[2] + 0.74];
  let q: Pose = { ...m.pose, tete: [cote - 0.12 * doute, mel(-0.02, 0.16, doute * (1 - k01(T, ob - 0.1, ob + 0.25))), 0.06 * tempe] };
  q.bg = mixM(q.bg, [-2.42, -0.16, -2.1], tempe); q.bd = mixM(q.bd, [-0.62, -0.42, -1.6], poche); q = saisir(m.p, m.ry, e, q, { d: cible }, tend);
  const f: Face = T < re ? F("normal", "inquiet", "ferme", [0.6 * cote, 0]) : T < ab ? F("normal", "colere", "ferme") : doute < 0.4 ? F("normal", "doux", "sourire") : T < ob ? F("bas", "triste", "ferme", [0, 0.3]) : F("normal", "triste", "doux");
  return [perso("nino", m.p, m.ry, q, f), ...GENS_VIDE.map(([i, x, z, ry, s]) => plantee(T, `h${i}`, i, au(x, z), ry, s, { n: 0, eteint: 1 - vague(d, T, z) }))];
}

// ------------------------------------------------------------------ L'école : « ils m'appellent Zéro »
const eN = ECH.nino, P_NC: V3 = [ROND[0], 0, ROND[2]];
export const NIV_ENFANT = [3, 5, 2, 7, 4, 6, 8, 1];
/** 0 = seul au milieu, il n'arrive pas à donner ; 1 = le cercle ; 2 = Elio à la grille. */
export const partCour = (d: Donnees, T: number): 0 | 1 | 2 => (T < coupe(d, "ecole") ? 0 : T < coupe(d, "frere") ? 1 : 2);
const QUEL = [2, 3, 7, 11, 5, 1, 9, 4];
const enfant = (T: number, i: number, p: V3, ry: number, o: O & { face?: Face; pose?: Pose; enLair?: boolean } = {}): ActeurM => {
  const e = 0.6 + 0.07 * alea(i * 7), D: Pose = o.pose ?? { bg: o.bg ?? REPOS, bd: o.bd ?? REPOS, jg: [0], jd: [0], torse: o.torse ?? 0.03 + 0.02 * Math.sin(T * 5 + i), tete: o.tete ?? [0.1 * Math.sin(T * 1.3 + i), 0.02, 0] };
  return habitant(`e${i}`, QUEL[i % 8], p, ry, o.enLair ? D : flechit(p, ry, e, plante(p, ry, e, D), o.plie ?? 0), o.face ?? FACE.sourit, { ech: e, tour: false, n: NIV_ENFANT[i % 8], etat: { enLair: o.enLair } });
};
/** La bille qui ne veut pas sortir : hauteur 0..1 au-dessus de la paume. */
export const essai = (d: Donnees, T: number): number => { const a = r(d, "rien0"), b = r(d, "arrivepas"); return fen(T, a - 0.7, a + 0.15, b + 0.05, b + 0.3) * (1 + 0.05 * Math.sin(T * 21)); };
export const P_ELIO: V3 = [9.7, 0, 1.0];
/** Un petit saut tournant : il arrive en courant, et présente son dos à son grand frère. */
const pivote = (m: { p: V3; ry: number; pose: Pose }, b: { y: number; plie: number; enLair: boolean }, k: number): { p: V3; ry: number; pose: Pose } => { const p: V3 = [m.p[0], m.p[1] + b.y, m.p[2]], ry = PI / 2 - PI * k01(k, 0, 1), q: Pose = { bg: b.enLair ? [-0.9, 0.7, -0.6] : REPOS, bd: b.enLair ? [-0.9, 0.7, -0.6] : REPOS, jg: b.enLair ? [-0.35, 0.1, 0.8] : [0], jd: b.enLair ? [-0.1, 0.1, 0.6] : [0], torse: 0.03, tete: [0, -0.05, 0] }; return { p, ry, pose: b.enLair ? q : flechit(p, ry, eN, plante(p, ry, eN, q), 0.6 * b.plie) }; };
export function zero(d: Donnees, T: number): ActeurM[] {
  const k = partCour(d, T), t0 = bornes(d, "zero")[0], z = r(d, "minus"), sac = (L: ListeO, sq: SqP, e = 0) => cartable(L, sq.torse, 1, e);
  if (k === 0) {
    const ra = r(d, "rien0"), nn = r(d, "arrivepas"), ten = k01(T, t0 + 0.5, t0 + 1.0), eff = fen(T, ra - 0.8, ra - 0.3, nn - 0.05, nn + 0.25), rate = k01(T, nn + 0.1, nn + 0.4), h = essai(d, T), c: V3 = [P_NC[0] - 0.1, 0.68 - 0.06 * rate, P_NC[2] + 0.72];
    let q: Pose = plante(P_NC, 0, eN, { bg: REPOS, bd: REPOS, jg: [0], jd: [0], torse: 0.04 + 0.06 * eff + 0.01 * eff * Math.sin(T * 24), tete: [-0.12, 0.2 * ten - 0.05 * rate + 0.015 * eff * Math.sin(T * 24), 0.05 * rate] });
    q = saisir(P_NC, 0, eN, q, { d: c }, ten); q = saisir(P_NC, 0, eN, q, { g: [c[0] + 0.42, c[1] + 0.02 + 0.16 * h, c[2] - 0.05] }, ten * (1 - rate));
    const N = perso("nino", P_NC, 0, q, rate > 0.5 ? F("bas", "triste", "ferme", [0, 0.2]) : eff > 0.4 ? F("plisse", "inquiet", "pince") : F("bas", "inquiet", "ferme", [0, 0.3]), { plus: (L, sq) => sac(L, sq) });
    const pas = Math.min(3, Math.floor(Math.max(0, T - t0) / 0.95)), b = bond(T, t0 + 0.35 + 0.95 * pas, 0.52), km = borne((T - t0 - 0.35 - 0.95 * pas) / (b.t1 - t0 - 0.35 - 0.95 * pas)), zm = 2.4 - 0.9 * (pas + km); // la marelle, case après case
    const M = enfant(T, 0, [-6.55, b.y, zm], PI, b.enLair ? { enLair: true, pose: { bg: [-1.2, 0.8, -0.4], bd: [-1.2, 0.8, -0.4], jg: [-0.5, 0.1, 0.9], jd: [0.1, 0.05, 0.4], tete: [0, 0.1, 0] } } : { bg: [-0.6, 0.7, -0.4], bd: [-0.6, 0.7, -0.4], plie: 0.6 * b.plie });
    return [N, M, enfant(T, 1, [-3.5, 0, -4.6], -1.2, { bd: [-1.2, -0.1, -0.35], face: FACE.doux }), enfant(T, 2, [-4.8, 0, -4.2], 1.6, { bg: [-1.15, -0.1, -0.35] }), enfant(T, 3, [1.6, 0, -7.4], -0.2, { face: FACE.doux }), enfant(T, 4, [6.4, 0, -2.2], -0.7, { bd: G.hanche(), face: FACE.loin }), enfant(T, 5, [4.6, 0, -8.6], -0.4)];
  }
  if (k === 1) {
    const zz = cut(d, 1, 179), N = pers(T, "nino", P_NC, F("bas", "triste", "ferme", [0, 0.3]), { ry: PI - 0.35, tete: [0.05, mel(0.18, 0.42, k01(T, zz - 0.1, zz + 0.3)), 0], torse: mel(0.06, 0.14, k01(T, zz, zz + 0.3)), bg: [-0.2, 0.06, -0.5], bd: [-0.2, 0.06, -0.5] }, { plus: (L, sq) => sac(L, sq) });
    return [N, ...[-1.62, -1.0, -0.36, 0.28, 0.9, 1.5, 2.08].map((a, i) => {
      const x = P_NC[0] + R_ROND * Math.sin(a), zq = P_NC[2] - R_ROND * Math.cos(a), ry = Math.atan2(P_NC[0] - x, P_NC[2] - zq), s = i % 2 ? bond(T, zz - 0.05 + 0.03 * i, 0.22) : { y: 0, plie: 0, enLair: false }, agite: Mb = [-2.6, 0.35 + 0.2 * Math.sin(T * 10 + i), -0.2];
      return enfant(T, i, [x, s.y, zq], ry, { enLair: s.enLair, plie: 0.5 * s.plie, face: T > zz - 0.15 ? FACE.rit : FACE.sourit, bd: i === 1 || i === 4 ? G.pointe(0.12 + 0.06 * Math.sin(T * 9)) : i === 2 || i === 6 ? [-1.5, -0.42, -2.1] : agite, bg: i === 3 || i === 5 ? agite : REPOS });
    })];
  }
  // Elio, à la grille : Nino court à lui ; il se penche, et du plat de la main il efface le 0
  const tA = z - 0.35, j = arrive([[1.5, 2.2], [5.5, 1.9], [P_ELIO[0] - 1.34, P_ELIO[2]]], tA, 4.2, { ryFin: PI / 2 }), m0 = suit(j, T, eN, plat, { amp: 1.4 }), pir = bond(T, tA + 0.06, 0.34), m = T < tA + 0.02 ? m0 : pivote(m0, pir, borne((T - tA - 0.06) / (pir.t1 - tA - 0.06))), ef = k01(T, z + 0.45, z + 1.7), pen = k01(T, tA - 0.15, tA + 0.35), ryE = -PI / 2, eE = ECH.elio, rend = k01(T, tA + 0.3, tA + 0.7);
  const qn: Pose = { ...m.pose, tete: [0.35 * rend * (1 - k01(T, z + 1.3, z + 1.7)), -0.2 * pen, 0.08 * rend], bg: mixM(m.pose.bg, [-0.5, 0.1, -1.7], rend), bd: mixM(m.pose.bd, [-0.5, 0.1, -1.7], rend) };
  const N = perso("nino", m.p, m.ry, qn, T > z + 1.1 ? F("ferme", "doux", "sourire") : FACE.sourit, { etat: { touche: ["elio"], enLair: pir.enLair }, plus: (L, sq) => sac(L, sq, ef) });
  const dos = pt(N.sq.torse, [0.24 * Math.sin(T * 11) * fen(T, z + 0.4, z + 0.55, z + 1.7, z + 1.9), 0.52 + 0.14 * Math.cos(T * 7), -0.72]), nq = pt(N.sq.torse, [0.5, 1.02, -0.1]);
  let qe = flechit(P_ELIO, ryE, eE, plante(P_ELIO, ryE, eE, { bg: mixM(REPOS, [-2.6, 0.3 + 0.2 * Math.sin(T * 10), -0.2], fen(T, tA - 1.6, tA - 1.3, tA - 0.6, tA - 0.3)), bd: REPOS, jg: [0], jd: [0], torse: 0.03 + 0.16 * pen, tete: [0, 0.18 + 0.04 * pen, 0] }), 0.18 * pen);
  qe = saisir(P_ELIO, ryE, eE, qe, { d: dos, g: nq }, k01(T, tA + 0.05, tA + 0.6));
  return [perso("elio", P_ELIO, ryE, qe, pen > 0.4 ? F("joie", "doux", "sourire") : F("normal", "doux", "sourire"), { etat: { touche: ["nino"] } }), N, enfant(T, 1, [3.4, 0, -4.8], 0.6, { face: FACE.loin }), enfant(T, 4, [1.4, 0, -5.4], 0.5, { face: FACE.doux })];
}

// ------------------------------------------------------------------ Le lendemain : toute la rue
export const P_PERRON: V3 = [0, PERRON.y, PERRON.z0 + 0.52];
type Rang = { i: number; x: number; z: number; e: number; t: number };
/** Les voisins, en rangs, une allée au milieu ; `t` = quand chacun baisse la tête. */
export const FOULE: Rang[] = [];
([[3.1, [-5.15, -2.7]], [4.7, [5.15]], [1.2, [-1.75, 1.9]], [-0.5, [-4.85, -3.1, 3.2]], [-2.1, [-1.7, 1.75]], [-3.7, [-5.1, -3.1, 3.1]], [-5.4, [-1.65, 1.65]], [-7.0, [-3.1, 3.15]]] as Array<[number, number[]]>).forEach(([z, X], q) => X.forEach((x, k) => { const i = q * 5 + k; FOULE.push({ i, x: x + 0.1 * (alea(i * 3) - 0.5), z: z + 0.2 * (alea(i * 7) - 0.5), e: 0.96 + 0.14 * alea(i * 5), t: 0.09 * (Math.abs(x) * 0.8 + q * 1.5) }); }));
export const NIV_FOULE = [52, 37, 61, 48, 33, 45, 29, 57, 41, 38, 66, 35, 43, 54, 31, 49, 58, 36, 47];
export const P_VLEND: V3 = au(2.05, 4.35), P_SEUL: V3 = au(0, 2.4), P_BAS: V3 = au(0.72, 4.05);
/** 0 = devant la maison ; 1 = la voisine s'accroupit près de lui (« Oublie, petit ») ; 2 = tout le monde s'en va. */
export const partLend = (d: Donnees, T: number): 0 | 1 | 2 => (T >= coupe(d, "marrant") ? 2 : T >= coupe(d, "oubliepetit") ? 1 : 0);
export function lendemain(d: Donnees, T: number): ActeurM[] {
  const dm = r(d, "demande"), qv = r(d, "quivient"), pi = r(d, "pieds"), ce = trou(d, "cendre")[0], no = trou(d, "non")[0], v0 = Math.min(cut(d, 1, 450), ce - 0.05), gd = r(d, "gardiens"), g20 = r(d, "g20"), ob = r(d, "oubliepetit"), ma = r(d, "marrant"), ic = r(d, "ici"), e = ECH.nino, V = P_VLEND, k = partLend(d, T);
  let N: ActeurM;
  if (k < 2) {
    const p = k ? P_BAS : P_PERRON, tourne = no < Infinity && T >= mot(d, 1, 462) - 0.13 + 0.68 - 1e-3, ry = tourne ? 2.5 : k ? PI / 2 - 0.26 : PI, ouvre = fen(T, qv - 0.35, qv + 0.1, pi + 0.35, pi + 0.95), cherche = 0.6 * Math.sin((T - dm) * 2.4) * k01(T, dm, dm + 0.3) * (1 - k01(T, v0 - 0.6, v0 - 0.2)), tend = [-0.95, 0.75, -0.45] as Mb, bas: Mb = [-0.1, 0.1, -0.3];
    const tete = tourne ? ([0, mel(0.62, -0.16, k01(T, no + 0.02, no + 0.3)), 0] as [number, number, number]) : T >= v0 ? regarde(p, ry, e, T > g20 - 0.35 && !k ? [V[0] * 0.4, 30, -190] : [V[0], V[1] + (k ? mel(1.35, -0.6, no < Infinity ? k01(T, ob + 0.5, ob + 0.9) : 0) : 2.3), V[2]]) : ([cherche, -0.12 + 0.22 * k01(T, pi + 0.4, pi + 1.0), 0] as [number, number, number]);
    N = pers(T, "nino", p, T < qv - 0.2 ? F("normal", "inquiet", "ferme", [0.4 * cherche, -0.1]) : T < pi + 0.5 ? F("grand", "inquiet", "doux", [0.4 * cherche, 0]) : T < v0 ? FACE.triste : k && T > no + 0.1 ? F("normal", "colere", "ferme", [0, 0]) : k ? F("normal", "triste", "ferme", [0, T > ob + 0.5 && no < Infinity ? 0.3 : -0.2]) : F("grand", "inquiet", "ferme", [0, -0.2]), { ry, tete, bg: mixM(bas, tend, ouvre), bd: mixM(bas, mixM(tend, [-0.3, 0.2, -1.4], k01(T, no, no + 0.3)), Math.max(ouvre, k01(T, no, no + 0.3))) }, no < Infinity ? { ouv: dit(d, T, 5, 38, 38) as ActeurM["ouv"] } : {});
  } else {
    const se = 0.7 * Math.sin((T - ma) * 1.5) * (1 - k01(T, ic - 0.3, ic + 0.1)), poing = k01(T, ic + 0.4, ic + 0.9), serre: Mb = [-0.35, 0.2, -1.5];
    N = pers(T, "nino", P_SEUL, T < ic ? F("normal", "inquiet", "ferme", [0.4 * se, 0]) : F("normal", "colere", "ferme"), { ry: 0, tete: [se, mel(0.02, 0.06, poing), 0], bd: mixM(REPOS, serre, poing), bg: mixM(REPOS, serre, poing) });
  }
  const foule = FOULE.map((q, m): ActeurM => {
    const id = `f${m}`, n = NIV_FOULE[m];
    if (k === 2) { // ils rentrent chez eux, sans un mot, en remontant la rue
      const x2 = Math.sign(q.x) * Math.min(Math.abs(q.x), 4.5), s = suit(trajet([[q.x, q.z - 2.4], [x2, q.z - 6], [x2, q.z - 28]], ma - 2.6, 1.72), T, q.e, sol, { haut: { tete: [0, 0.28, 0] }, amp: 0.7, g: m }); return habitant(id, q.i % 12, s.p, s.ry, s.pose, FACE.vide, { ech: q.e, tour: false, n });
    }
    const p = au(q.x, q.z), ry = Math.atan2(P_PERRON[0] - q.x, P_PERRON[2] - q.z) * 0.6, b = k01(T, pi + 0.1 + q.t * 0.4, pi + 0.5 + q.t * 0.4), g = [REPOS, [-0.42, -0.22, -0.85] as Mb, [0.12, 0.16, -0.5] as Mb][m % 3];
    return habitant(id, q.i % 12, p, ry, plante(p, ry, q.e, { bg: g, bd: g, jg: [0], jd: [0], torse: 0.03 + 0.1 * b, tete: [0.14 * Math.sin(m * 2.1) * (1 - b) + 0.12 * b * Math.sin(m), mel(-0.02 + 0.03 * Math.sin(T * 1.2 + m), 0.58, b), 0] }), b > 0.5 ? F("bas", "triste", "ferme", [0, 0.4]) : FACE.loin, { ech: q.e, tour: false, n });
  });
  if (k === 2) return [N, ...foule.filter((_, m) => Math.abs(FOULE[m].x) < 3.9)]; // ceux du trottoir sont déjà rentrés
  // la voisine : la seule qui relève la tête ; elle parle, et montre la tour, derrière elle
  const tour = fen(T, gd - 0.35, gd + 0.15, ob - 0.75, ob - 0.3), acc = k01(T, ob - 0.1, ob + 0.25), eV = ECH.voisine, vN = pt(N.sq.tete, [0, 0.4, 0]), ryV = k ? Math.atan2(P_BAS[0] - V[0], P_BAS[2] - V[2]) : mel(-0.32, -0.95, tour), bw = T < v0 - 0.12 ? k01(T, pi + 0.15, pi + 0.5) : 0;
  let q: Pose = { bg: REPOS, bd: REPOS, jg: [0], jd: [0], torse: 0.03 + 0.05 * acc, tete: bw > 0 ? [0, 0.55 * bw, 0] : regarde(V, ryV, eV, vN) }; q = flechit(V, ryV, eV, plante(V, ryV, eV, q), 0.24 * acc);
  q = saisir(V, ryV, eV, q, { g: [V[0] + 0.35, V[1] + 2.3, V[2] - 1.25] }, tour); if (acc > 0) q = saisir(V, ryV, eV, q, { g: pt(N.sq.torse, [-0.56, 0.98, 0.1]) }, k01(T, ob, ob + 0.4));
  return [N, perso("voisine", V, ryV, q, bw > 0.5 ? F("bas", "triste", "ferme", [0, 0.4]) : k ? F("normal", "doux", "doux") : F("normal", "inquiet", "doux"), { ouv: (ce < Infinity && T < cut(d, 1, 450) ? dit(d, T, 5, 26, 37) : dit(d, T, 1, 450, 462)) as ActeurM["ouv"], etat: { touche: ["nino"] } }), ...foule.filter((a) => !k || !["f2", "f4"].includes(a.id))];
}

// ------------------------------------------------------------------ Depuis : les couleurs reviennent de porte en porte
/** Couleur de la façade ou des gens à l'abscisse `z` : elle remonte la rue, de la maison de Nino jusqu'à la place. */
export const retour = (d: Donnees, T: number, z: number, rang = 0): number => { const u = T - bornes(d, "depuis")[0] + 0.35, a = 0.034 * (Z_MAISON - z) + rang * 0.1; return mel(0.24, 1.08, k01(u, a, a + 0.35)); };
export const T_ELIO = (d: Donnees): number => cut(d, 4, 348);
/** 0 = la rue, 1 = le boulanger, 2 = la voisine et son fils. */
export const partDepuis = (d: Donnees, T: number): 0 | 1 | 2 => (T < cut(d, 4, 332) ? 0 : T < coupe(d, "voisinefin") ? 1 : 2);
const DUOS: Array<[number, number, number, number, number, number]> = [[0, 5, -2.5, -3.6, 0, 14], [3, 8, 2.5, -7.6, 1, 11], [7, 1, -2.7, -17.0, 2, 9], [2, 10, 2.45, -21.0, 3, 16], [4, 9, -2.7, -30.0, 4, 12]];
/** Billes rendues : de la main de l'un à la main de l'autre, avancement 0..1. */
export function echanges(d: Donnees, T: number, A: ActeurM[]): Array<{ a: V3; b: V3; k: number }> { const [t0] = bornes(d, "depuis"); return DUOS.flatMap(([i, k, , , g]) => { const x = A.find((q) => q.id === `u${i}`), y = A.find((q) => q.id === `u${k}`); return x && y ? [{ a: ou(x, "mainD"), b: ou(y, "mainG"), k: k01(T, t0 + 0.35 + 0.22 * g, t0 + 1.0 + 0.22 * g) }] : []; }); }
export const NIV_DUO: Record<string, number> = Object.fromEntries(DUOS.flatMap(([i, j, , , , n]) => [[`u${i}`, n], [`u${j}`, n - 4]]));
export const P_BF: V3 = au(-3.35, -9.0);
export function depuis(d: Donnees, T: number): ActeurM[] {
  const k = partDepuis(d, T), [t0] = bornes(d, "depuis"), eB = ECH.boulanger;
  if (k <= 1) {
    const gens = DUOS.slice(k ? 2 : 0).flatMap(([i, j, x, z, g, n]) => { const c = 1 - borne(retour(d, T, z, 1)), don = k01(T, t0 + 0.1 + 0.22 * g, t0 + 0.4 + 0.22 * g), donne: Mb = [-1.15, -0.02, -0.5]; return [[i, -1], [j, 1]].map(([h, s]) => { const p = au(x + s * 0.94, z), ry = -s * 1.15; return habitant(`u${h}`, h, p, ry, plante(p, ry, 1, { bg: s > 0 ? mixM(REPOS, donne, don) : REPOS, bd: s < 0 ? mixM(REPOS, donne, don) : REPOS, jg: [0], jd: [0], torse: 0.03 + 0.05 * don, tete: [0, 0.14 * (1 - k01(T, t0 + 0.8 + 0.22 * g, t0 + 1.2 + 0.22 * g)), 0.05 * Math.sin(T * 2 + h)] }), T > t0 + 0.95 + 0.22 * g ? FACE.rit : FACE.doux, { ech: 1, tour: false, n, eteint: 0.85 * c }); }); });
    // le boulanger : il croque son pain, il se souvient, il pleure de rire
    const mord = cut(d, 4, 332) + 0.42, p = P_BF, ry = 0.42, croc = fen(T, mord - 0.22, mord - 0.05, mord + 0.03, mord + 0.12), rit = k01(T, mord + 0.4, mord + 0.7), s = Math.sin(T * 17) * rit;
    let q = plante(p, ry, eB, { bg: REPOS, bd: REPOS, jg: [0], jd: [0], torse: mel(0.04, -0.1, rit) + 0.035 * s, tete: [0.03 * s, mel(0.1 + 0.2 * croc, -0.3, rit) + 0.05 * s, 0.04 * Math.sin(T * 5) * rit] }); q = flechit(p, ry, eB, q, 0.05 * rit * (1 + s));
    const h = painDe(perso("boulanger", p, ry, q, FACE.calme, { n: 0 }), croc, rit), vx: V3 = [Math.cos(ry), 0, -Math.sin(ry)]; q = saisir(p, ry, eB, q, { g: [h[0] + 0.3 * vx[0], h[1] - 0.1, h[2] + 0.3 * vx[2]], d: [h[0] - 0.3 * vx[0], h[1] - 0.1, h[2] - 0.3 * vx[2]] }, 1);
    const B = perso("boulanger", p, ry, q, croc > 0.4 ? F("ferme", "doux", "o") : rit > 0.4 ? F("joie", "haut", "rire", [0, 0], [], 2) : T > mord ? F("grand", "haut", "pince") : F("normal", "doux", "doux"), { n: 6, eteint: 0.7 * (1 - borne(retour(d, T, p[2], 1))), ouv: croc > 0.4 ? 1 : rit > 0.4 ? (s > 0 ? 2 : 1) : 0, plus: (L) => miche(L, h, ry, T > mord ? 1 : 0, -0.1) });
    return [B, ...gens];
  }
  // elle crie son prénom (sans un son) ; il court, elle l'attrape et le soulève
  const ap = r(d, "appelle4"), tA = r(d, "prenom4") + 0.02, eV = ECH.voisine, eF = ECH.fils, pV = P_MERE, ryV = -0.42, crie = fen(T, ap - 0.3, ap - 0.05, tA - 0.15, tA + 0.05), pre = k01(T, tA - 0.5, tA - 0.1), leve = k01(T, tA + 0.02, tA + 0.42), appel: Mb = [-1.55, 0.5, -1.9], v4 = T_RETOUR(d), coeur = fen(T, v4 - 0.1, v4 + 0.2, ap - 0.4, ap - 0.12);
  const j = arrive([[1.6, 5.4], [3.2, 0.4], [pV[0] - 0.42, pV[2] + 0.94]], tA, 4.4, { ryFin: PI + ryV }), s = suit(j, T, eF, sol, { amp: 1.7 });
  let q: Pose = { bg: mixM(REPOS, appel, crie), bd: mixM(mixM(REPOS, appel, crie), [-1.0, -0.62, -1.75], coeur), jg: [0], jd: [0], torse: 0.03 + 0.1 * crie + 0.1 * pre * (1 - leve), tete: [0.0, -0.16 * coeur - 0.1 * crie + 0.12 * pre * (1 - leve) - 0.32 * leve, 0] }; q = flechit(pV, ryV, eV, plante(pV, ryV, eV, q), 0.32 * pre * (1 - leve));
  const haut = pt(tr(null, pV, [0, ryV, 0]), [0, 1.12, 1.04]), pF: V3 = [mel(s.p[0], haut[0], leve), mel(s.p[1], haut[1], leve), mel(s.p[2], haut[2], leve)], S = Math.sin(T * 9) * leve, vole: Mb = [-1.7, 0.4, -0.2];
  const poseF: Pose = leve > 0.02 ? { bg: [-2.4, 0.6 + 0.1 * S, -0.3], bd: [-2.4, 0.6 - 0.1 * S, -0.3], jg: [-0.25 + 0.3 * S, 0.1, 0.5], jd: [-0.25 - 0.3 * S, 0.1, 0.5], tete: [0, 0.3 * leve, 0] } : { ...s.pose, bg: mixM(s.pose.bg, vole, pre), bd: mixM(s.pose.bd, vole, pre) };
  const Fi = perso("fils", pF, leve > 0 ? PI + ryV : s.ry, poseF, FACE.rit, { ouv: 1, etat: { enLair: leve > 0.02, touche: ["voisine"] } }); q = saisir(pV, ryV, eV, q, { g: pt(Fi.sq.torse, [-0.44, 0.42, 0]), d: pt(Fi.sq.torse, [0.44, 0.42, 0]) }, k01(T, tA - 0.3, tA + 0.06));
  return [perso("voisine", pV, ryV, q, crie > 0.4 ? F("joie", "haut", "rire") : leve > 0.3 ? F("joie", "doux", "rire", [0, 0], [], 1) : T < v4 ? FACE.loin : crie < 0.1 && T < ap ? F("grand", "haut", "o") : FACE.sourit, { n: 7, ouv: crie > 0.4 ? 2 : 0, etat: { touche: ["fils"] } }), Fi];
}
/** Le souvenir de la voisine lui revient, d'en haut, en plein cœur. */
export const T_RETOUR = (d: Donnees): number => r(d, "voisinefin") + 0.62;
/** Où est la miche du boulanger heureux (devant la bouche, puis contre la poitrine). */
export const painDe = (b: ActeurM, croc: number, rit: number): V3 => pt(b.sq.tete, [0, mel(0.08, -0.5, rit), mel(mel(0.72, 0.56, croc), 0.62, rit)]);
/** Elio, éteint, debout, le poing tendu ; les enfants le tapent en passant, un par un. */
export const N_TAPE = 5;
export const tape = (d: Donnees, i: number): number => T_ELIO(d) - 0.12 + 0.44 * i;
export function place(d: Donnees, T: number): ActeurM[] {
  const e = ECH.elio, P = ELIO_PLACE, ry = PI / 2, X = P[0] + 0.94, y = P[1] + 1.45, zF = P[2] + 0.44, base = plante(P, ry, e, { bg: [0.02, 0.06, -0.12], bd: REPOS, jg: [0], jd: [0], tete: [0, 0.1, 0], torse: 0.03 });
  let v = 0; for (let i = 0; i < N_TAPE; i++) { const u = T - tape(d, i); if (u > 0) v += 0.05 * Math.exp(-u / 0.12) * Math.cos(u * 26); }
  const E = perso("elio", P, ry, saisir(P, ry, e, base, { d: [X - 0.06 - v, y, zF] }, 1), FACE.vide, { eteint: 1, n: 0, etat: { touche: ["e0", "e1", "e2", "e3", "e4"] } });
  return [E, ...Array.from({ length: N_TAPE }, (_, i) => { const t = tape(d, i), eF = 0.62 + 0.05 * alea(i * 3), zP = zF, xK = X + 0.76, j = trajet([[xK + 3.4, zP - 9.4], [xK + 0.1, zP - 1.4], [xK, zP], [xK + 1.4, zP + 1.7], [xK + 9, zP + 2.6]], t - 10.06 / 3.6 - 0.16, 3.6), m = suit(j, T, eF, () => Y_PLACE, { amp: 1.3 }), k = fen(T, t - 0.32, t - 0.03, t + 0.03, t + 0.3); const q = saisir(m.p, m.ry, eF, m.pose, { d: [X + 0.1, y - 0.02, zP] }, k); q.tete = [-0.7 * k, -0.12, 0]; return habitant(`e${i}`, QUEL[i], m.p, m.ry, q, k > 0.3 ? FACE.rit : FACE.sourit, { ech: eF, tour: false, n: NIV_ENFANT[i], etat: { touche: ["elio"] } }); }).filter((a) => a.p[0] < P[0] + 9.4)];
}

// ------------------------------------------------------------------ « Et toi, tu sais ce qu'il faut répondre. »
export const P_SOIR: V3 = au(1.6, -2.4), AXE_SOIR = PI / 2;
/** Le poing du soir : le même cadre que tous les poings, la place du grand est vide ; elle est à nous. */
export const T_TEND = (d: Donnees): number => cut(d, 4, 355);
export function poingSoir(d: Donnees, T: number) {
  const te = T_TEND(d), re = r(d, "repondre"), e = ECH.nino, ry = -PI / 2, k = k01(T, te + 0.05, te + 0.55), att = k01(T, re + 0.6, re + 1.2), esp = 0.5 + 0.5 * Math.sin((T - re) * 1.9), p = P_SOIR;
  const base = plante(p, ry, e, { bg: [-0.05, 0.08, -0.3], bd: REPOS, jg: [0], jd: [0], torse: 0.02 + 0.05 * att + 0.008 * Math.sin(T * 1.7), tete: [0.02 * Math.sin(T * 0.9), -0.1 - 0.05 * att * esp, 0.1 * att * Math.sin((T - re) * 0.95)] });
  const point: V3 = [p[0] - 0.64, p[1] + 1.18 + 0.02 * Math.sin(T * 2.1) + 0.012 * att * Math.sin(T * 11), p[2]];
  return { p, ry, m: poings({ point, axe: AXE_SOIR, petit: { p, ry, ech: e, pose: base }, kp: k, haut: p[1] + 4.0, sol: p[1] }), re, point };
}
export function reponds(d: Donnees, T: number): ActeurM[] {
  if (T < T_TEND(d)) return place(d, T);
  const q = poingSoir(d, T), u = T - q.re, cil = [0.55, 2.0, 3.35].some((x) => u > x && u < x + 0.12);
  const f: Face = T < r(d, "ettoi") ? F("bas", "triste", "ferme", [0, 0.1]) : cil ? F("ferme", "inquiet", "doux") : u < 0.5 ? F("normal", "doux", "ferme") : u < 1.7 ? F("normal", "haut", "doux", [0, -0.05]) : u < 3.0 ? F("grand", "inquiet", "doux") : F("normal", "haut", "sourire");
  return [perso("nino", q.p, q.ry, q.m.petit!, f, { n: 0 })];
}
