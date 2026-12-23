/** « Hoquet » — qui est là : la famille vit à l'heure du MONDE (`m`), Noé à l'heure réelle (`T`). PUR. */
import { G, PI, alea, borne, debout, fen, k01, lisse, mel, mixM, pt, tr, type M4, type Mb, type Pose, type V3 } from "../fleurs/poses";
import { assisSur, flechit, mixP, plante, regarde, respire, saisir, suit, trajet } from "../physique/mouvement";
import { F, acteur, type ActeurM, type Face, type Style } from "../atelier/persos";
import { bx, cy, pq, sp, tube } from "../atelier/dessin";
import { E, ECH, H, M0, MAM0, MAMIE_S, MARMITE, NOE0, NOE_S, PAPI_S, RY_PAPI, S_ADU, S_NOE, S_ZOE, TABLE, TON0, W, ZOE_B, ZOE_S, bouheHic, dit, hoquet, modeMonde, t, tMonde, type Donnees, type Ev, type Plan } from "./histoire";
import { MAMIE, NOE, PAPI, TONTON, ZOE } from "./styles";
import { bulle, empreinte, fourchette, indexPointe, louche, mainOuverte, masque, taches, telecommande, verre, m3, type SqP } from "./objets";
import { texPalmiers, texSieste } from "./toile";

export type Ctx = { d: Donnees; T: number; m: number; e: Ev; p: Plan };
export const ctx = (d: Donnees, T: number): Ctx => ({ d, T, m: tMonde(d, T), e: E(d), p: H.seg(d, T) });
const cligne = (T: number, g: number) => { const c = T / (2.7 + alea(g)) + alea(g * 3); return (c - Math.floor(c)) * 2.7 < 0.12; };
const visage = (T: number, g: number, f: Face, fixe = false): Face => (!fixe && cligne(T, g) && f.yeux !== "joie" && f.yeux !== "ferme" ? { ...f, yeux: "ferme" } : f);
/** personne ne ferme les yeux au moment exact d'une pause */
const sansCil = (e: Ev, m: number) => Math.abs(m - M0) < 0.2 || Math.abs(m - e.p2) < 0.2;
export function chemin(P: Array<[number, V3]>, T: number): V3 { let i = 0; while (i < P.length - 2 && T > P[i + 1][0]) i++; return m3(P[i][1], P[i + 1][1], k01(T, P[i][0], P[i + 1][0])); }
const nombre = (P: Array<[number, number]>, T: number): number => { let i = 0; while (i < P.length - 2 && T > P[i + 1][0]) i++; return mel(P[i][1], P[i + 1][1], k01(T, P[i][0], P[i + 1][0])); };
/** suite de poses [heure, pose] fondues sur `f` s */
const suite = (P: Array<[number, Pose]>, T: number, f = 0.3): Pose => { let r = P[0][1]; for (let i = 1; i < P.length; i++) r = mixP(r, P[i][1], k01(T, P[i][0] - f / 2, P[i][0] + f / 2)); return r; };
/** repère posé en `a`, axe +z vers `b` */
export const vers = (a: V3, b: V3, roulis = 0): M4 => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2]; return tr(null, a, [-Math.atan2(dy, Math.hypot(dx, dz)), Math.atan2(dx, dz), roulis], 1, "YXZ"); };
const mainM = (sq: SqP, c: "g" | "d"): V3 => pt(c === "g" ? sq.coudeG : sq.coudeD, [0, -0.47, 0]);
const pos = (ech: number, p: V3, ry: number, pose: Pose, plie = 0): Pose => (plie ? flechit(p, ry, ech, pose, plie) : plante(p, ry, ech, pose));
const PIECES = ["chaise", "dossier"];

// ------------------------------------------------------------------ Mamie
export type Louche = { M: M4; pen: number; plein: number; bec: 1 | -1 } | null;
/** place à table : rx de l'assise, mains */
function mamie(c: Ctx): ActeurM {
  const { d, T, m, e, p } = c, ech = ECH.mamie, fin = m >= e.mQ && p === "s11p1" || (p === "s11p1" && m > 13.35);
  const parle = Math.max(dit(d, T, 2, 10, 13), dit(d, T, 5, 0, 3), dit(d, T, 9, 1, 2)) as 0 | 1 | 2;
  const f0 = F("joie", "doux", "sourire", [0, 0], ["rides", "joues"]);
  const faire = (q: V3, ry: number, pose: Pose, f: Face, o: Partial<ActeurM> & { louche?: { b: V3; pen: number; plein: number; bec: 1 | -1; cote: "g" | "d" }; four?: number; farine?: number } = {}) =>
    acteur("mamie", q, ry, ech, pose, MAMIE, visage(m, 4.1, f, sansCil(e, m) || p === "s11p1"), { ouv: parle, ...o, plus: (L, sq) => {
      if (o.louche) { const h = mainM(sq, o.louche.cote); louche(L, vers(h, o.louche.b), o.louche.pen, o.louche.plein, o.louche.bec); }
      if ((o.farine ?? 1) > 0.02 && p !== "s11p1") farine(c, L, sq);
      if (m > e.mEff) taches(L, sq, k01(m, e.mEff + 0.2, e.mEff + 0.8), 3, 1);
      o.plus?.(L, sq, m);
    } });
  if (fin || (m > W.servir - 2.6 && m < 20.5) || (p === "s11p1" && m <= 13.35)) {
    // debout derrière Noé, louche à la main gauche
    const j = trajet([[MAMIE_S[0], MAMIE_S[2]], [-1.86, -1.5], [MAM0[0], MAM0[2]]], W.leve, 0, { ry0: PI / 2, ryFin: 0.1, arrivee: W.servir }), r = trajet([[MAM0[0], MAM0[2]], [-1.86, -1.5], [MAMIE_S[0], MAMIE_S[2]]], 17, 0, { ry0: 0.1, ryFin: PI / 2, arrivee: 19.6 });
    const M = m > 16.5 && !fin ? suit(r, m, ech) : suit(j, m, ech), arr = m > 16.5 && !fin ? 1 - k01(m, 16.6, 17) : k01(m, W.servir, W.servir + 0.4), dansSiege = Math.max(1 - k01(m, W.leve - 0.5, W.leve), fin ? 0 : k01(m, 19.7, 20.4));
    if (dansSiege > 0.001) return faire(MAMIE_S, PI / 2, mixP(pos(ech, MAMIE_S, PI / 2, debout(m)), assisSur(m, S_ADU, ech), dansSiege), f0, { posture: dansSiege > 0.5 ? "assis" : "debout", etat: { saisit: PIECES, enLair: true } });
    if (fin) {
      // la question : elle a posé sa main sur l'épaule de Noé
      const po = saisir(MAM0, 0.3, ech, { ...respire(debout(m, 2), m, 2), torse: 0.12, roulis: -0.06, tete: [-0.18, -0.02, -0.16], bd: [-0.35, 0.05, -0.9] }, { g: [-0.42, 1.72, -1.98] }, 1);
      return faire(MAM0, 0.3, plante(MAM0, 0.3, ech, po), F("joie", "haut", "rire", [0, 0], ["rides", "joues"]), { etat: { touche: ["noe"], saisit: PIECES } });
    }
    // verser : la louche passe à côté de la joue de Noé
    const v = k01(m, 8.2, 9.1) * (m > 16.5 ? 0 : 1), apres = k01(m, W.finVerse, W.finVerse + 0.45), pen = 0.8 * k01(m, W.penche, W.verse) * (1 - k01(m, W.finVerse - 0.1, W.finVerse + 0.3));
    const b: V3 = m3(m3([-0.72, 1.75, -1.62], [-0.6, 2.76, -1.1], v), [-0.6, 1.78, -1.34], apres), h: V3 = m3(m3([-0.78, 1.45, -2.0], [-0.56, 2.5, -1.74], v), [-0.7, 1.52, -1.94], apres), mange = fen(m, t(d, 2, 13) - e.h1 + M0 - 0.1, t(d, 2, 13) - e.h1 + M0 + 0.1, 13.0, 13.4);
    let po: Pose = { ...M.pose, torse: (M.pose.torse ?? 0) + arr * (0.08 + 0.05 * v), roulis: -0.08 * v * arr, tete: !M.enMarche ? [mel(-0.05, 0.12, apres) + 0.05 * Math.sin(m * 1.7), -0.06 + 0.14 * mange * Math.sin(m * 9), -0.06 * v] : M.pose.tete };
    if (arr > 0) { if (!M.enMarche) po = plante(M.p, M.ry, ech, po); po = saisir(M.p, M.ry, ech, po, { g: h }, arr); po.bd = mixM(po.bd, [-0.5, 0.35, -1.5], v); }
    return faire(M.p, M.ry, po, f0, { louche: arr && m > 7.6 ? { b, pen, plein: 1 - 0.9 * k01(m, W.verse, W.finVerse), bec: 1, cote: "g" } : undefined, etat: { saisit: PIECES, enLair: !!M.enMarche && m < 5.6 } });
  }
  // assise à sa place
  let po = assisSur(m, S_ADU, ech, 1), q: V3 = MAMIE_S; const o: Parameters<typeof faire>[4] = { posture: "assis", etat: { saisit: PIECES, touche: ["noe"] } };
  if (m < 5) {
    // la purée : la bouchée part de l'assiette, arrive à la bouche (vu à l'envers : l'inverse)
    const A = pt(tr(null, [-0.76, TABLE.y, -0.25]), [-0.04, 0.17, 0.02]), k = m < W.bouche ? k01(m, W.pique, W.bouche - 0.12) : 1 - k01(m, W.bouche + 0.12, W.bouche + 0.9);
    po = { ...po, torse: mel(0.1, 0.17, k), tete: [0, mel(0.12, -0.02, k), 0.03 * Math.sin(m * 2)] };
    const sq0 = acteur("x", q, PI / 2, ech, po, MAMIE, f0).sq, bo = pt(sq0.tete, [0, 0.17, 0.5]), tip = m3(A, bo, k); tip[1] += 0.12 * Math.sin(PI * k);
    const h: V3 = [tip[0] - 0.2, tip[1] - 0.06 + 0.1 * (1 - k), tip[2] + 0.42]; po = saisir(q, PI / 2, ech, po, { d: h, g: [-1.02, 1.3, -0.7] }, 1); o.four = 1;
    const mache = m > W.bouche && m < W.avale ? 1 : 0, ouvre = Math.abs(m - W.bouche) < 0.2;
    o.ouv = ouvre ? 2 : 0; o.plus = (L, sq) => { const a = mainM(sq, "d"), bch = m > W.pique && m < W.bouche + 0.04 ? 1 : 0; fourchette(L, vers(a, tip), bch); if (mache) for (const s of [-1, 1]) sp(L, [s * 0.3, 0.2 + 0.015 * Math.sin(m * 14 + s), 0.33], [0.24, 0.24, 0.2], MAMIE.peau, "peau", undefined, sq.tete); };
    return faire(q, PI / 2, po, mache && !ouvre ? F("joie", "doux", "pince", [0, 0], ["rides", "joues"]) : F("normal", "doux", "sourire", [0, 0.1], ["rides", "joues"]), o);
  }
  // « Bon. Qui veut d'la… » : elle reprend la louche et sert
  const prend = k01(m, e.bon - 0.1, e.bon + 0.35), leve = k01(m, e.veut - 0.25, e.veut + 0.55), pen = 0.85 * k01(m, e.verse2 - 0.35, e.verse2), eff = k01(m, e.mEff - 0.2, e.mEff + 0.25);
  const bM: V3 = [MARMITE[0] + 0.02, 1.64, MARMITE[2] + 0.02], b: V3 = m3(bM, [-0.6, 1.92, 0.72], leve), hM: V3 = [-0.68, 1.8, 0.36], h: V3 = m3(hM, [-0.98, 1.68, 0.36], leve);
  po = { ...po, torse: 0.04 + 0.05 * prend * (1 - leve) + 0.03 * leve, tete: [-0.08, -0.05, 0.05] };
  if (p === "s6p1") po.tete = [-0.42, -0.06, 0.05 * Math.sin(m * 1.6)];
  if (m >= e.p2 - 1.4 && p !== "s6p1") po.tete = [mel(-0.42, 0.06, k01(m, e.bouh - 0.3, e.bouh - 0.05)), -0.03, -0.05];
  if (prend > 0.01) { po = saisir(q, PI / 2, ech, po, { d: h }, prend); o.louche = prend > 0.6 && eff < 0.9 ? { b, pen: pen * (1 - eff), plein: leve > 0.2 ? 1 : 0.2, bec: -1, cote: "d" } : undefined; }
  po = saisir(q, PI / 2, ech, po, { g: [-1.0, 1.36, -0.66] }, 1);
  if (eff > 0) { const w = Math.sin(m * 13); po = mixP(po, { ...po, bg: [-2.7 + 0.2 * w, 0.2, -0.3], bd: [-2.7 - 0.2 * w, 0.2, -0.3], torse: -0.08, tete: [-0.75, -0.12, 0.1 * w] }, eff); }
  // à la reprise, un battement de cils, et la vie revient
  const rep = m > e.p2 + 0.02 && m < e.p2 + 0.14;
  return faire(q, PI / 2, po, eff > 0.4 ? F("joie", "haut", "rire", [0, 0], ["rides", "joues"]) : rep ? F("ferme", "doux", "sourire", [0, 0], ["rides", "joues"]) : F(m > e.p2 - 1.6 ? "normal" : "joie", "doux", "sourire", [m > e.p2 - 1.6 ? -0.2 : 0, 0], ["rides", "joues"]), o);
}
/** Farine sur la joue droite de mamie : le pouce de Noé l'enlève (heure réelle : c'est lui qui agit). */
function farine(c: Ctx, L: Parameters<NonNullable<ActeurM["plus"]>>[0], sq: SqP): void {
  const k = 1 - k01(c.T, essuie(c)[0] + 0.25, essuie(c)[1]); if (k < 0.03) return;
  for (let i = 0; i < 9; i++) { const x = -0.3 + 0.17 * alea(i * 3), y = 0.17 + 0.13 * alea(i * 5), kk = borne(k * 1.6 - alea(i)); if (kk < 0.05) continue; sp(L, [x, y, 0.405], [(0.1 + 0.05 * alea(i)) * kk, (0.05 + 0.03 * alea(i * 7)) * kk, 0.014], "#FFFDF6", "sans", [0, 0, alea(i * 9) * 2], sq.tete); }
}
/** début et fin du geste du pouce */
export const essuie = (c: { d: Donnees }): [number, number] => [t(c.d, 8, 9) + 0.1, t(c.d, 8, 12) + 0.35];

// ------------------------------------------------------------------ Tonton
function tonton(c: Ctx): ActeurM {
  const { d, T, m, e, p } = c, ech = ECH.tonton, q = TON0, h = (f: number, g = 0) => Math.sin(m * f + g);
  const parle = Math.max(dit(d, T, 4, 0, 6), dit(d, T, 4, 16, 18)) as 0 | 1 | 2, D0 = respire(debout(m, 3), m, 3);
  const guidon: Pose = { ...D0, bg: [-1.35 + 0.05 * h(23), -0.12, -0.35], bd: [-1.35 + 0.05 * h(23, 1), -0.12, -0.35 - 0.35 * Math.max(0, h(3.1))], torse: 0.1, roulis: 0.1 * h(2.3), tete: [0.15 * h(2.3), -0.16, 0] }, grand: Pose = { ...D0, bg: [-2.35, 0.95, -0.25], bd: [-2.8, 0.12, -0.15], torse: -0.1, tete: [-0.12, -0.16, 0.08] };
  const poitrine: Pose = { ...D0, bd: [-0.85, -0.45, -1.75], bg: [-0.4, 0.35, -1.0], tete: [0.05, -0.05, 0.06], torse: -0.05 }, loin: Pose = { ...D0, bg: [-2.4 + 0.12 * h(5), 0.45, -0.3], bd: [-1.9 + 0.12 * h(5, 1), -0.05, -0.6], torse: -0.06, tete: [0.2, -0.2, 0.05] };
  let po: Pose, plie = 0.02, y = 0, f: Face = F("grand", "haut", "rire", [0, 0], ["moustache", "joues"]), tenu: "four" | "verre" | null = null, eau = 0.7, ouv: number = parle, ry = 0.12;
  if (m < 8) { po = suite([[0, D0], [0.6, poitrine], [1.55, loin], [2.75, guidon], [6.2, loin], [7.0, guidon]], m, 0.4); plie = 0.03 + 0.16 * (k01(m, 2.6, 2.9) * (1 - k01(m, 6, 6.3)) + k01(m, 6.8, 7.1)) * (0.8 + 0.2 * h(19)); if (m > 4.4) ouv = h(7) > 0 ? 2 : 1; if (ouv === 0 && m > 0.4) f = F("normal", "haut", "rire", [0, 0], ["moustache", "joues"]); }
  else if (m <= 13.6) {
    // la fourchette part avec lui : les pois s'envolent
    const arme: Pose = { ...D0, bg: [-0.8, 0.3, -1.3], bd: [-0.4, 0.15, -1.75], torse: 0.12, tete: [0, 0.05, 0] }, oups: Pose = { ...D0, bg: [-1.5, -0.45, -2.05], bd: [-0.7, 0.05, -1.1], torse: 0.06, tete: [-0.25, 0.12, 0.05] }, rit: Pose = { ...D0, bg: [-0.5, -0.35, -1.6], bd: [-0.75, -0.35, -1.6], torse: -0.08 + 0.05 * h(16), tete: [-0.1, -0.2, 0.06 * h(16)] };
    po = suite([[8, D0], [8.9, arme], [9.52, grand], [10.75, oups], [12.2, rit]], m, 0.34); tenu = "four"; ouv = m < 10.7 ? 2 : m < 11.9 ? 0 : 2; f = m < 10.7 ? F("grand", "haut", "rire", [0, 0], ["moustache", "joues"]) : m < 12 ? F("grand", "inquiet", "o", [-0.4, 0.3], ["moustache", "joues"]) : F("joie", "haut", "rire", [0, 0], ["moustache", "joues"]);
  } else if (m < W.apres) {
    // toute l'histoire en une seconde : guidon, virage, chute, course, poussette, saut…
    const chute: Pose = { ...D0, bg: [-2.9, 0.6, -0.2], bd: [-2.6, 0.15, -0.4], torse: -0.24, tete: [0.3, -0.25, 0.25] }, court: Pose = { ...D0, bg: [-1.3 * h(6), 0.1, -1.4], bd: [1.3 * h(6), 0.1, -1.4], torse: 0.22, tete: [0, -0.1, 0] }, pousse: Pose = { ...D0, bg: [-1.45, -0.1, -0.2], bd: [-1.45, -0.1, -0.2], torse: 0.42, tete: [0, -0.35, 0] }, regard: Pose = { ...D0, bg: [-1.9, -0.25, -1.75], bd: [0.1, 0.1, -1.4], torse: 0.05, tete: [0.5, -0.1, 0] };
    po = suite([[13.4, D0], [14.4, guidon], [16.2, { ...guidon, roulis: 0.34 }], [17.4, { ...guidon, roulis: -0.34 }], [18.6, chute], [20, court], [21.6, pousse], [23, regard], [24.2, chute], [25.4, court]], m, 0.5); plie = 0.12 + 0.1 * h(5); y = 0.35 * Math.max(0, Math.sin((m - 18.2) * 1.9)) * (m > 18.2 && m < 26 ? 1 : 0); ry += 0.5 * Math.sin(m * 0.9) * k01(m, 14, 15) * (1 - k01(m, 25.6, 26.8)); ouv = h(3) > 0 ? 2 : 1;
  } else if (m < e.bouh - 0.02) {
    const voila: Pose = { ...D0, bg: [-1.35, 1.15, -0.3], bd: [-1.7, 0.2, -0.3], torse: -0.1 + 0.035 * h(8), tete: [-0.06, -0.14, 0.05] }, boit: Pose = { ...D0, bg: [-0.7, 0.05, -1.55], bd: [0.05, 0.12, -1.4], tete: [-0.05, -0.03, 0], torse: 0 };
    po = suite([[27, voila], [29.4, boit]], m, 0.5); if (m > 29.6) { po.bg = mixM(po.bg, [-1.15, -0.32, -1.95], k01(m, 31.8, 32.5)); tenu = "verre"; } f = m < 29 ? F("joie", "haut", "rire", [0, 0], ["moustache", "joues", "sueur"]) : F("joie", "doux", "sourire", [0, 0], ["moustache", "joues"]); if (m > 29) ouv = 0;
  } else {
    // sursaut : le verre part devant, l'eau reste en l'air
    const s = k01(m, e.bouh + 0.02, e.bouh + 0.2), re = k01(m, e.p2 + 0.35, e.p2 + 0.9), eff = k01(m, e.mEff + 0.05, e.mEff + 0.35), w = h(12);
    const sur: Pose = { ...D0, bg: [-1.95, 0.35, -0.75], bd: [-2.5, 0.1, -0.7], torse: -0.24, roulis: -0.05, tete: [-0.35, -0.12, -0.1] };
    po = mixP(mixP({ ...D0, bg: [-1.15, -0.32, -1.95] }, sur, s), { ...D0, bg: [-0.95, 0.1, -1.1], tete: [0.15, 0.2, 0.05], torse: 0.03 }, re); po = mixP(po, { ...D0, bg: [-2.75 + 0.2 * w, 0.4, -0.25], bd: [-2.75 - 0.2 * w, 0.08, -0.25], torse: -0.12, tete: [-0.15, -0.2, 0.1 * w] }, eff);
    y = 0.24 * Math.max(0, Math.sin(PI * borne((m - e.bouh) / 0.42))); tenu = eff < 0.2 ? "verre" : null; eau = 0.7 - 0.65 * s; f = eff > 0.3 ? F("joie", "haut", "rire", [0, 0], ["moustache", "joues"]) : re > 0.5 ? F("normal", "haut", "pince", [-0.2, 0.6], ["moustache", "joues"]) : F("grand", "haut", "o", [-0.4, 0], ["moustache", "joues"]); ouv = eff > 0.3 ? 2 : 0; plie = 0.04 + 0.05 * eff * Math.abs(w);
    if (p === "s11p1") { po = { ...po, bg: [-0.6, -0.35, -1.6], bd: [-0.8, -0.35, -1.5], torse: -0.05 + 0.04 * h(15) }; ouv = 2; f = F("joie", "haut", "rire", [0, 0], ["moustache", "joues"]); }
  }
  const P: V3 = [q[0], y * ech, q[2]];
  return acteur("tonton", P, ry, ech, pos(ech, P, ry, po, plie), TONTON, visage(m, 7.7, f, sansCil(e, m)), { ouv, etat: { enLair: y > 0.02, apparait: m > 13.3 && m < W.apres, saisit: PIECES }, plus: (L, sq) => {
    pq(L, [0, 0.5, 0.2875], [0.98, 0.98], texPalmiers(), { M: sq.torse, alpha: true, rug: 0.9 });
    if (tenu === "four") { const a = mainM(sq, "d"), k = pt(sq.coudeD, [0, -1.0, 0.12]); fourchette(L, vers(a, k), 0); } if (tenu === "verre") { const a = pt(sq.coudeG, [0, -0.52, 0.12]); verre(L, tr(null, [a[0], a[1] - 0.12, a[2] + 0.06], [m > e.bouh ? 0.9 * k01(m, e.bouh, e.bouh + 0.2) * (1 - k01(m, e.p2 + 0.35, e.p2 + 0.8)) : 0, 0, 0]), eau); }
    if (m > e.mEff) taches(L, sq, k01(m, e.mEff + 0.3, e.mEff + 0.9), 9, 2);
  } });
}

// ------------------------------------------------------------------ Zoé
const CACHE: V3 = [0, -90, 0];
export function saute(c: Ctx): number { const { m, e } = c, b = (a: number, h: number, du: number) => { const u = (m - a) / du; return u > 0 && u < 1 ? 4 * h * u * (1 - u) : 0; }; return b(e.bouh + 0.02, 0.4, 0.46) + b(e.p2 - 0.24, 0.42, 0.5) + (m > e.mEff + 0.1 ? 0.28 * Math.abs(Math.sin((m - e.mEff) * 7)) : 0); }
function zoe(c: Ctx): ActeurM[] {
  const { d, T, m, e, p } = c, ech = ECH.zoe, h = (f: number, g = 0) => Math.sin(m * f + g), tr0: Face["traits"] = ["trou", "taches", "joues"];
  if (m > e.bouh - 0.3 && p !== "s11p1") {
    const k = k01(m, e.bouh - 0.16, e.bouh + 0.04), y = saute(c), eff = k01(m, e.mEff, e.mEff + 0.3), q: V3 = [ZOE_B[0], y, ZOE_B[2]], gr = 0.16 * h(21);
    const po: Pose = { ...debout(m, 6), bg: mixM([-2.05 + gr, 0.24, -0.95], [-2.9 + 0.2 * h(14), 0.25, -0.2], eff), bd: mixM([-2.05 - gr, 0.42, -0.95], [-2.9 - 0.2 * h(14), 0.25, -0.2], eff), torse: 0.1, tete: [0.05 * (1 - eff), -0.05, 0.1 * h(6)], jg: [-0.5 * borne(y * 3), 0.15, 0.9 * borne(y * 3)], jd: [-0.35 * borne(y * 3), 0.15, 0.7 * borne(y * 3)] };
    return [acteur("zoe", q, -0.06, ech, y > 0.02 ? po : pos(ech, q, -0.06, po, 0.62 * (1 - k)), ZOE, F("grand", eff > 0.4 ? "haut" : "colere", "rire", [0.3 * (1 - eff), 0], tr0), { ouv: Math.max(dit(d, T, 5, 4, 4), m > e.bouh ? 2 : 0), etat: { enLair: true, touche: ["noe"], apparait: m < e.bouh }, plus: (L, sq) => { masque(L, sq); if (m > e.mEff) taches(L, sq, k01(m, e.mEff + 0.2, e.mEff + 0.8), 5, 0); } })];
  }
  if (m > W.cache && p !== "s11p1") return [acteur("zoe", CACHE, 0, ech, debout(m), ZOE, F("normal", "doux", "sourire"))];
  // à sa place : elle écoute, elle s'écroule, elle tire la langue
  const s = k01(m, 2.95, 3.45) * (1 - k01(m, 7.2, 7.9)), po0 = assisSur(m, S_ZOE, ech, 5), po: Pose = mixP({ ...po0, bg: [-1.15, -0.1, -1.35], bd: [-1.15 + 0.1 * h(3), -0.1, -1.2], tete: [0.85, 0.02, 0.1 * h(2)], torse: 0.12 }, { ...po0, torse: 0.52, bg: [-1.75, 0.15, -0.35], bd: [-1.75, 0.15, -0.35], tete: [0.75, 0.24, 0.35] }, s);
  const fou = m > 8.2 && m < 13.4;
  return [acteur("zoe", ZOE_S, -PI / 2, ech, po, ZOE, visage(m, 2.2, s > 0.5 ? F("plisse", "plat", "triste", [0, 0], tr0) : fou ? F("plisse", "haut", "langue", [0, 0], tr0) : F("normal", "haut", m > 14 && m < W.apres ? "rire" : "sourire", [0, 0], tr0), sansCil(e, m)), { posture: "assis", etat: { saisit: ["chaise", "dossier"] } })];
}

// ------------------------------------------------------------------ Papi, qui ne se réveille jamais
function papi(c: Ctx): ActeurM {
  const { m, e } = c, r = Math.sin(m * 1.9), eff = k01(m, e.mEff + 0.5, e.mEff + 1.0), po0 = assisSur(m, S_ADU, ECH.papi, 2);
  const po: Pose = { ...po0, torse: -0.07 + 0.03 * r, bg: [0.22 + 0.02 * r, 0.14, -0.08], bd: [0.22 + 0.02 * r, 0.14, -0.08], tete: [-0.3, 0.16 - 0.05 * r, 0.24] };
  return acteur("papi", PAPI_S, RY_PAPI, ECH.papi, po, PAPI, F("ferme", "doux", r > 0 ? "o" : "doux", [0, 0], ["rides"]), { posture: "assis", etat: { saisit: ["chaise", "dossier"] }, plus: (L, sq) => {
    bulle(L, sq, m); for (const s of [-1, 1]) sp(L, [s * 0.13, 0.24, 0.43], [0.27, 0.12, 0.09], "#EDEAF0", "laine", [0, 0, -s * 0.25], sq.tete); for (const s of [-1, 1]) bx(L, [s * 0.2, 0.72, 0.31], [0.05, 0.42, 0.05], "#6A4A32", "cuir", [0, 0, -s * 0.28], sq.torse, undefined, false); bx(L, [0, 0.44, 0.335], [0.74, 0.46, 0.04], "#24467E", "bois", undefined, sq.torse, undefined, false); pq(L, [0, 0.44, 0.357], [0.7, 0.42], texSieste(), { M: sq.torse, rug: 0.8 });
    if (eff > 0) taches(L, sq, eff, 14, 3);
  } });
}

// ------------------------------------------------------------------ Le reste de la famille, au fond : occupé, figé, puis surpris tous ensemble
export const FOND: Array<{ p: V3; ry: number; ech: number; st: Style; g: number; t: Face["traits"] }> = [
  { p: [-1.78, 0, -5.1], ry: 0.18, ech: 0.95, g: 1, t: ["cils"], st: { peau: "#C98A62", poil: "#1E1418", coupe: "long", tenue: "pull", haut: "#F2B63A", c2: "#FFF0D8", bas: "#3A4A7A", pied: "#F4F0E8" } },
  { p: [-0.55, 0, -5.85], ry: 0.55, ech: 0.62, g: 2, t: ["taches"], st: { peau: "#F2C6A0", poil: "#C8762E", coupe: "boucles", tenue: "tshirt", haut: "#4CB070", c2: "#FFF0D8", bas: "#5A6AA8", pied: "#E8442E", court: true } },
  { p: [0.98, 0, -5.85], ry: -0.5, ech: 0.66, g: 3, t: ["joues"], st: { peau: "#A86A48", poil: "#201412", coupe: "couettes", c3: "#FF6E8A", tenue: "robe", haut: "#E8508A", c2: "#FFF0D8", bas: "#E8508A", pied: "#FFFFFF" } },
  { p: [2.3, 0, -4.7], ry: -0.4, ech: 0.98, g: 4, t: ["cils", "joues"], st: { peau: "#EEBB96", poil: "#8A3A2A", coupe: "carre", tenue: "robe", haut: "#D8384A", c2: "#FFE9C2", bas: "#3A2A36", pied: "#D8384A", acc: ["boucles"] } },
  { p: [-1.6, 0, -6.8], ry: 0.2, ech: 1.02, g: 5, t: ["moustache"], st: { peau: "#E8B48C", poil: "#8A8490", coupe: "degrade", tenue: "chemise", haut: "#F4EEE2", c2: "#D8D0C0", bas: "#3A3440", pied: "#22202A", acc: ["noeud"], c3: "#D8384A" } },
  { p: [0.8, 0, -7.0], ry: 0.45, ech: 0.96, g: 6, t: ["lunettes"], st: { peau: "#8A5638", poil: "#1A1214", coupe: "court", tenue: "chemise", haut: "#7A5AC8", c2: "#FFE9C2", bas: "#D8C49C", pied: "#4A3628" } },
  { p: [2.92, 0, -6.6], ry: -0.7, ech: 0.92, g: 7, t: ["cils"], st: { peau: "#F2C6A4", poil: "#E8C060", coupe: "queue", c3: "#17A5B8", tenue: "robe", haut: "#17A5B8", c2: "#FFF0D8", bas: "#17A5B8", pied: "#FFF0D8" } },
  { p: [-3.42, 0, -6.35], ry: 0.5, ech: 0.8, g: 8, t: ["taches"], st: { peau: "#E8B088", poil: "#3A2418", coupe: "petard", tenue: "hoodie", haut: "#3E6AB8", c2: "#FFD23E", bas: "#2A2E44", pied: "#F4F0E8" } },
];
/** Ballon des deux petits : il va de l'un à l'autre, ou reste en l'air si le monde s'arrête. */
export const ballon = (m: number): V3 => { const u = ((m * 0.62) % 2 + 2) % 2, k = u < 1 ? u : 2 - u; return [mel(-0.2, 0.66, k), 1.75 + 0.85 * 4 * k * (1 - k), -5.6]; };
/** Instants où tous réagissent : la sauce tombe, « BOUH », la vague. */
const sursauts = (e: Ev): number[] => [W.plouf + 0.03, e.bouh + 0.06, e.mEff + 0.12];
function fond(c: Ctx): ActeurM[] {
  const { m, e } = c;
  return FOND.map((x, i) => {
    const h = (f: number, g = 0) => Math.sin(m * f + g + i * 1.7), D0 = respire(debout(m, i), m, i), u = ((m * 0.62) % 2 + 2) % 2, joue = i === 1 ? Math.exp(-((Math.min(u, 2 - u)) ** 2) / 0.05) : Math.exp(-((1 - Math.min(u, 2 - u)) ** 2) / 0.05);
    let po: Pose, f: Face = F("joie", "haut", "sourire", [0, 0], x.t), plie = 0.01, ouv = 0;
    switch (i) {
      case 0: po = { ...D0, bd: [-2.15, 0.15, -0.55], bg: [0.2, 0.5, -1.5], tete: [-0.25, -0.12, 0.14 * h(1.1)] }; f = F("grand", "haut", h(0.8) > 0 ? "pince" : "sourire", [-0.3, -0.3], x.t); break; // photo d'elle-même
      case 1: case 2: po = { ...D0, bg: [-1.6 - 0.9 * joue, 0.1, -0.6], bd: [-1.6 - 0.9 * joue, 0.1, -0.6], tete: [0, -0.22 - 0.15 * joue, 0] }; plie = 0.06 * (1 - joue); f = F("grand", "haut", "rire", [0, -0.5], x.t); ouv = 1; break; // ballon
      case 3: po = { ...D0, bg: [-2.6 + 0.35 * h(4), 0.35, -0.5], bd: [-2.6 - 0.35 * h(4), 0.35, -0.5], roulis: 0.13 * h(4), tete: [0, -0.05, -0.15 * h(4)] }; plie = 0.05 + 0.05 * h(8); break; // elle danse
      case 4: po = { ...D0, bg: [-1.28, 0.0, -0.75], bd: [-1.28, 0.0, -0.75], tete: [0.1 * h(0.9), 0.08, 0], roulis: 0.05 * h(1.6) }; f = F("normal", "inquiet", "pince", [0, 0.4], x.t); break; // plateau de verres
      case 5: po = { ...D0, bg: [-1.35 + 0.12 * h(2.2), -0.25, -0.7], bd: [0.1, 0.4, -1.3], tete: [0.45, -0.05, 0.05] }; ouv = h(6) > 0.2 ? 1 : 0; break; // on trinque
      case 6: po = { ...D0, bd: [-1.35 + 0.12 * h(2.2, -1.7), -0.25, -0.7], bg: [0.1, 0.4, -1.3], tete: [-0.45, -0.05, 0.05] }; break;
      default: po = { ...D0, bg: G.oreille(), bd: [-0.5 + 0.4 * h(5), 0.2, -1.4 - 0.3 * h(5)], tete: [0.1, 0.05, 0.22 * h(2.5)] }; plie = 0.03 + 0.03 * h(5); f = F("ferme", "haut", "sourire", [0, 0], x.t); // casque sur les oreilles, il danse seul
    }
    // la surprise : petit décalage pour chacun, têtes tournées vers la table, bras levés, recul
    let y = 0; sursauts(e).forEach((t0, k) => { const a = t0 + 0.05 + 0.3 * alea(i * 5 + k * 3), s = k === 2 ? k01(m, a, a + 0.2) : fen(m, a, a + 0.14, a + 1.5, a + 2.2); if (s < 0.01) return; const w = Math.sin(m * 11 + i), tab = regarde(x.p, x.ry, x.ech, k === 1 ? [ZOE_B[0], 2, ZOE_B[2]] : [0, 2, 0], 1, 0.9);
      po = mixP(po, k ? { ...D0, bg: [-2.55 + 0.2 * w * (k - 1), 0.5, -0.6], bd: [-2.4 - 0.2 * w * (k - 1), 0.5, -0.6], torse: k === 1 ? -0.2 : -0.08, tete: tab } : { ...D0, bg: [-1.5, -0.4, -2.0], bd: [-0.9, 0.5, -1.0], torse: -0.12, tete: tab }, s); if (s > 0.45) { f = k === 2 ? F("joie", "haut", "rire", [0, 0], x.t) : F("grand", "haut", "o", [0, 0], x.t); ouv = k === 2 ? 2 : 0; } plie *= 1 - s; if (k === 1) y += 0.3 * Math.max(0, Math.sin(PI * borne((m - a) / 0.4))); if (k === 2) y += 0.16 * Math.abs(Math.sin((m - a) * 6)) * s; });
    const P: V3 = [x.p[0], y, x.p[2]];
    return acteur(`cousin${i}`, P, x.ry, x.ech, pos(x.ech, P, x.ry, po, plie), x.st, visage(m, i * 3 + 1, f, sansCil(e, m)), { ouv, figurant: true, etat: { fond: true, enLair: y > 0.01, apparait: m > 13.3 && m < W.apres }, plus: (L, sq) => {
      const g = pt(sq.coudeG, [0, -0.5, 0.1]), dr = pt(sq.coudeD, [0, -0.5, 0.1]);
      if (i === 0) bx(L, [0, -0.62, 0.02], [0.2, 0.36, 0.05], "#22202A", "lisse", undefined, sq.coudeD, undefined, false);
      if (i === 4) { const mi: V3 = [(g[0] + dr[0]) / 2, (g[1] + dr[1]) / 2 + 0.06, (g[2] + dr[2]) / 2 + 0.1]; cy(L, mi, [1.15, 0.05, 0.8], "#D8A83E", "metal", [0, 0, 0.06 * Math.sin(m * 1.6)], null, undefined, false); }
      if (i === 5 || i === 6) { const a = i === 5 ? g : dr; verre(L, tr(null, [a[0], a[1] - 0.05, a[2] + 0.05]), 0.6, "#E8506A"); }
      if (i === 7) for (const s of [-1, 1]) cy(L, [s * 0.47, 0.42, 0], [0.34, 0.12, 0.34], "#FF7A1A", "lisse", [0, 0, PI / 2], sq.tete, undefined, false);
    } });
  });
}
/** Verres qui glissent du plateau de l'oncle (au moment exact de l'image 0, trois sont déjà en l'air). */
export function verresPlateau(m: number): Array<{ p: V3; r: V3 }> {
  const x = FOND[4], b: V3 = [x.p[0] + 0.14, 1.78, x.p[2] + 0.92], tomb = m > 9.45 && m < 13.4;
  return [0, 1, 2, 3, 4].map((i) => { const a = i * 1.257, p: V3 = [b[0] + 0.33 * Math.cos(a), b[1], b[2] + 0.22 * Math.sin(a)]; if (!tomb || i > 2) return { p, r: [0, 0, 0] }; const u = Math.max(0, m - 9.5 - 0.08 * i), y = p[1] + 0.9 * u - 5 * u * u; return { p: [p[0] + (0.35 + 0.2 * i) * u, Math.max(0.12, y), p[2] + 0.5 * u], r: y < 0.12 ? [0, i, PI / 2] : [u * 3, i, u * 4] }; });
}

// ------------------------------------------------------------------ Noé : lui seul vit à l'heure réelle
type Ex = { telec?: "g" | "d" | null; tel?: { p: V3; r: V3; e?: number }; emp?: boolean; tache?: number; mains?: number; index?: V3 | null; peau?: string; joues?: number; plus?: ActeurM["plus"] };
function gosse(c: Ctx, q: V3, ry: number, pose: Pose, face: Face, o: Partial<ActeurM> & { rx?: number } = {}, x: Ex = {}, fixe = false): ActeurM {
  const { d, T, e } = c, hic = bouheHic(d, T), h = hoquet(d, T), po: Pose = { ...pose, y: (pose.y ?? 0) + (o.rx ? 0 : 0.1 * Math.max(0, h)), torse: (pose.torse ?? 0) - 0.12 * h, tete: [pose.tete?.[0] ?? 0, (pose.tete?.[1] ?? 0) - 0.22 * h, pose.tete?.[2] ?? 0], bg: [pose.bg[0], (pose.bg[1] ?? 0) + 0.25 * h, pose.bg[2]], bd: [pose.bd[0], (pose.bd[1] ?? 0) + 0.25 * h, pose.bd[2]] };
  const st = x.peau ? { ...NOE, peau: x.peau } : NOE, fa: Face = hic ? { ...face, yeux: "grand", sourcils: "haut", bouche: "o" } : face, tache = x.tache ?? (T > e.h1 + 0.16 && T < e.eff ? 0.55 : 0);
  return acteur("noe", q, ry, ECH.noe, po, st, visage(T, 1.3, { ...fa, traits: ["joues", ...(fa.traits ?? [])] }, fixe || hic), { ...o, ouv: hic ? 0 : o.ouv, plus: (L, sq, TT) => {
    // l'épi, dressé derrière la tête : il ne se couche jamais
    for (let i = 0; i < 3; i++) bx(L, [-0.05 + 0.07 * i, 1.0 + 0.03 * i, -0.24], [0.09, 0.36 - 0.05 * i, 0.1], i === 1 ? "#6A4630" : NOE.poil, "mat", [-0.35 - 0.2 * h, 0, 0.35 - 0.33 * i + 0.1 * Math.sin(T * 5)], sq.tete, undefined, false);
    if (x.emp) empreinte(L, sq, 1); if (tache > 0) taches(L, sq, tache, 1, T > e.h1 ? 1 : 0);
    if (x.joues) for (const s of [-1, 1]) sp(L, [s * (0.3 + 0.06 * x.joues), 0.2, 0.28], [0.4 * x.joues, 0.4 * x.joues, 0.36 * x.joues], st.peau, "peau", undefined, sq.tete);
    if (x.telec) { const a = mainM(sq, x.telec), k = x.tel ?? { p: [0, 0.12, 0.14], r: [0, 0, 0] }; telecommande(L, tr(null, [a[0] + k.p[0], a[1] + k.p[1], a[2] + k.p[2]], k.r, k.e ?? 1, "YXZ")); }
    if (x.mains) for (const s of [-1, 1] as const) mainOuverte(L, tr(sq.tete, [s * 0.19, 0.16 - 0.25 * (1 - x.mains), 0.5], [-0.06, 0, s * 0.06]), NOE.peau, 0.34, (-s) as 1 | -1);
    if (x.index) { const a = mainM(sq, "d"); indexPointe(L, vers(a, x.index), NOE.peau); }
    x.plus?.(L, sq, TT);
  } });
}
/** Ce que Noé touche : le ruban suspendu. */
export const TOUCHE: V3 = [-0.42, 1.92, -1.12];
function noe(c: Ctx): ActeurM {
  const { d, T, e, p } = c, a = e.c(p), z = e.fc(p), n = ECH.noe, A0 = (g = 0): Pose => assisSur(T, S_NOE, n, g), as: Partial<ActeurM> = { posture: "assis", etat: { saisit: PIECES, touche: ["mamie", "zoe"] } }, s = (f: number, g = 0) => Math.sin(T * f + g);
  const assis = (po: Partial<Pose>, f: Face, ouv = 0, x: Ex = {}, o: Partial<ActeurM> = {}, fixe = false) => gosse(c, NOE0, 0, { ...A0(), ...po }, f, { ...as, ouv, ...o }, x, fixe);
  const debt = (q: V3, ry: number, po: Partial<Pose>, f: Face, ouv = 0, x: Ex = {}, plie = 0, o: Partial<ActeurM> = {}, fixe = false) => gosse(c, q, ry, pos(n, q, ry, { ...respire(debout(T), T), ...po }, plie), f, { ouv, etat: { touche: ["mamie", "zoe"], saisit: PIECES }, ...o }, x, fixe);
  const bouchees = (x: number): Pose => saisir(NOE0, 0, n, { ...assisSur(x, S_NOE, n), torse: 0.05, tete: [0, 0.02, 0] }, { g: [0.13, 1.83, -1.27], d: [-0.13, 1.8, -1.29] }, 1);
  switch (p) {
    case "s1p1": {
      const k = k01(T, 0.42, 0.78), q: Mb = [-1.0, 0.5, -1.7];
      const m0 = bouchees(T); return assis({ bg: mixM(m0.bg, q, k), bd: mixM(m0.bd, q, k), torse: 0.05 + 0.02 * s(7) * k01(T, 0, 0.3), tete: [0.1 * s(3.1) * k01(T, 0.2, 0.5), 0.02 + 0.02 * s(9), 0.03 * s(5)] }, F("grand", "inquiet", "pince", [0, 0], ["sueur"]), k > 0.35 ? dit(d, T, 0, 0, 2) : 0, {}, {}, true);
    }
    case "s1p2": { const l = 0.75 * Math.sin((T - a) * 3.4); return assis({ bg: [-2.3 + 0.05 * s(8), 0.35, -1.95], bd: [-2.3 - 0.05 * s(8), 0.35, -1.95], tete: [l, -0.06, 0.05 * s(4)], torse: 0.02 }, F("grand", "haut", "o", [0.5 * Math.sign(l), 0]), dit(d, T, 0, 3, 8)); }
    case "s2p1": {
      const j = 1 - k01(T, e.regarde - 0.22, e.regarde + 0.08), b = k01(T, e.bloquee + 0.02, e.bloquee + 0.28), w = fen(T, e.regarde + 0.05, e.regarde + 0.3, e.bloquee - 0.12, e.bloquee + 0.05), q: V3 = [-1.98, 0, -2.0], ry = 0.22;
      let po: Pose = { ...debout(T), bd: mixM([-0.3, 0.12, -0.5], [-2.65, 0.3, -0.35], j), bg: mixM([-0.4, 0.2, -0.6], [-0.95, -0.42, -1.75], j), tete: [mel(0.0, 0.85, w) + 0.12 * (1 - w) * s(2.4), -0.05 + 0.05 * s(6) * j, 0.04 * s(3)], torse: 0.05 };
      po = mixP(po, { ...po, bg: [-0.8, 0.55, -1.15], bd: [-0.8, 0.55, -1.15], tete: [0.05, -0.06, 0.1], torse: -0.03 }, b);
      if (w > 0) po = saisir(q, ry, n, po, { g: [-1.16 + 0.16 * s(19), 2.02, -1.72] }, w);
      return gosse(c, q, ry, plante(q, ry, n, po), F("grand", b > 0.5 ? "haut" : "inquiet", "pince", [w > 0.5 ? 0.6 : 0, 0]), { ouv: dit(d, T, 1, 0, 5), etat: { touche: ["mamie"], saisit: PIECES } });
    }
    case "s2p2": {
      const k = k01(T, a + 0.05, e.touche), po = saisir(NOE0, 0, n, { ...A0(), torse: 0.05, roulis: 0.02, tete: [-0.32, mel(0.05, -0.12, k), 0.1] }, { d: [TOUCHE[0] - mel(0.75, 0.42, k), TOUCHE[1] - 0.08, TOUCHE[2] - 0.02] }, 1);
      return gosse(c, NOE0, 0, po, F("grand", "haut", "pince", [-0.7, 0.1]), { ...as, ouv: dit(d, T, 1, 6, 10) }, { index: [TOUCHE[0] + 0.3, TOUCHE[1] - 0.1, TOUCHE[2]] }, true);
    }
    case "s3p1": {
      const k = k01(T, e.telec - 0.35, e.telec + 0.02), q: V3 = [-2.3, 0, -1.95], ry = 0.42, po = saisir(q, ry, n, { ...respire(debout(T), T), tete: [-0.08 + 0.1 * s(2), mel(0.08, -0.02, k), 0.1 * s(2.6)], bg: mixM([-0.2, 0.15, -0.6], [-0.85, 0.5, -1.2], k), torse: 0.03 }, { d: m3([-2.7, 1.1, -1.5], [-2.62, 1.68, -1.28], k) }, 1);
      return gosse(c, q, ry, plante(q, ry, n, po), F("normal", "inquiet", "pince", [0, 0], ["cernes"]), { ouv: dit(d, T, 2, 0, 5), etat: { touche: ["mamie"], saisit: PIECES } }, { emp: true, telec: "d", tel: { p: [0, 0.2, 0.12], r: [-0.08, 0.34, 0.12 + 0.05 * s(4)], e: 1.12 } });
    }
    case "s3p2": {
      const g = k01(T, e.h1 + 0.1, e.h1 + 0.24), b = 1 - k01(T, e.h1 - 0.12, e.h1);
      return assis({ bd: mixM(mixM([-0.6, 0.2, -1.2], [-1.35, 0.55, -0.55], b), [-2.55, 0.1, -1.85], g), bg: mixM([-0.75, 0.1, -1.1], [-2.55, 0.1, -1.85], g), tete: [-0.5 * b, 0.05 + 0.18 * g, 0], torse: 0.04 + 0.12 * g }, F(g > 0.5 ? "plisse" : "grand", g > 0.5 ? "inquiet" : "haut", g > 0.5 ? "pince" : "sourire", [-0.5 * b, 0]), T < e.h1 - 0.1 ? dit(d, T, 2, 6, 7) : 0, { emp: true });
    }
    case "s3p3": { const k = k01(T, t(d, 2, 13) - 0.1, t(d, 2, 13) + 0.25); return assis({ bg: [-0.95, 0.2, -1.1], bd: [-0.95, 0.2, -1.1], tete: [mel(-0.35, 0.05, k) + 0.05 * s(2), mel(0.05, 0.02, k), 0.04 * s(3)], torse: 0.03 + 0.03 * s(3) }, F("grand", "inquiet", k > 0.5 ? "force" : "pince", [mel(-0.6, 0, k), mel(0, 0.3, k)]), 0, { emp: true }); }
    case "s4p1": { const g = k01(T, e.h2 + 0.12, e.h2 + 0.35), r = 0.6 * Math.sin((T - e.h2) * 3.2); return assis({ bg: mixM([-0.8, 0.2, -1.1], [-1.15, 0.02, -0.3], g), bd: mixM([-0.8, 0.2, -1.1], [-1.15, 0.02, -0.3], g), torse: -0.1 * g + 0.03 * s(17) * g, tete: [r * g, -0.05, 0.06 * s(5)] }, F("grand", "inquiet", "force", [0.6 * Math.sign(r) * g, 0]), T > t(d, 3, 2) - 0.02 ? dit(d, T, 3, 2, 5) : 0); }
    case "s4p2": return assis({ tete: [-0.6, 0, 0] }, F("grand", "inquiet", "pince"), dit(d, T, 3, 6, 11));
    case "s4p3": { const k = k01(T, a - 0.1, a + 0.22), v = k01(T, a + 0.62, a + 0.85); return assis({ ...saisir(NOE0, 0, n, { ...A0(), torse: 0.08 + 0.02 * s(23), tete: [0.06 * s(2.2), 0.05, 0.05 * s(3)] }, { g: [0.2, 1.62, -1.24], d: [-0.2, 1.62, -1.24] }, 1) }, F("grand", "inquiet", "triste", [-0.3 + 0.3 * v, 0]), dit(d, T, 3, 12, 13), { mains: k }, {}, true); }
    case "s5p1": return assis({ bg: [-1.35, -0.2, -1.95], bd: [-0.9, 0.05, -0.9], tete: [0.42, 0.05, -0.2], torse: 0.12 }, F("plisse", "plat", "ferme", [0.4, -0.2]));
    case "s5p2": { const k = k01(T, a + 0.75, a + 1.25); return assis({ bg: mixM([-1.35, -0.2, -1.95], [-1.65, 0.1, -0.5], k), bd: mixM([-0.9, 0.05, -0.9], [-1.65, 0.1, -0.5], k), torse: mel(0.12, 0.5, k), tete: [0.25, mel(0.05, -0.15, k), mel(-0.15, 0.2, k)] }, F("plisse", "plat", "triste", [0.2, 0])); }
    case "s5p3": return assis({ ...saisir(NOE0, 0, n, { ...A0(), torse: 0.16, tete: [0.12 * Math.sin((T - a) * 7), -0.02, 0.05] }, { g: [0.4, 1.52, -1.2], d: [-0.4, 1.52, -1.2] }, 1) }, F("plisse", "triste", "triste", [0.4, -0.4]), dit(d, T, 4, 7, 9), {}, {}, true);
    case "s5p4": {
      const co = [t(d, 4, 10), t(d, 4, 12), t(d, 4, 13)].reduce((r, x) => r + fen(T, x - 0.02, x + 0.05, x + 0.07, x + 0.24), 0), g = fen(T, t(d, 4, 13) + 0.32, t(d, 4, 13) + 0.5, e.h3 - 0.08, e.h3);
      return assis({ bd: [-1.05, -0.5, -1.62 - 0.3 * co], bg: [-0.8, 0.3, -1.0], torse: 0.02 + 0.09 * co - 0.12 * g, tete: [0.05 * s(3), 0.02 + 0.1 * co - 0.16 * g, 0.04 * s(4)] }, g > 0.5 ? F("plisse", "haut", "pince") : F("grand", "colere", "pince", [0, 0.2]), g > 0.3 ? 0 : dit(d, T, 4, 10, 13), { joues: 0.75 * g });
    }
    case "s5p5": { const k = k01(T, e.voila + 0.15, e.voila + 0.4); return assis({ bg: mixM([-1.15, 0.05, -0.35], G.clap(0.5 + 0.5 * s(8)), k), bd: mixM([-1.15, 0.05, -0.35], G.clap(0.5 + 0.5 * s(8)), k), torse: -0.08 * (1 - k), tete: [0.62, -0.08, 0.05 * s(4)] }, F(k > 0.5 ? "plisse" : "grand", k > 0.5 ? "plat" : "haut", k > 0.5 ? "sourire" : "o", [0.5, 0])); }
    case "s5p6": {
      const r = k01(T, t(d, 4, 21) - 0.22, t(d, 4, 21) + 0.1), ta = [t(d, 4, 21) + 0.1, t(d, 4, 22)].reduce((x, y) => x + fen(T, y - 0.02, y + 0.06, y + 0.08, y + 0.25), 0);
      const po = saisir(NOE0, 0, n, { ...A0(), torse: 0.03, tete: [mel(-0.1, 0.02, r), 0.03 - 0.03 * r, -0.1 * r], bd: [-0.85, 0.2, -1.0] }, { d: m3([-0.56, 1.66, -1.18], [-0.6, 1.36, -1.2], r) }, 1); po.bg = mixM([-0.8, 0.3, -1.1], [-1.0, -0.48, -1.68 - 0.2 * ta], r);
      return assis(po, F(r > 0.6 ? "joie" : "normal", "haut", "sourire", [-0.2, 0]), dit(d, T, 4, 19, 22), { telec: "d", tel: { p: [0, 0.2, 0.1], r: [-0.05, 0.16, 0.1 + 0.04 * s(5)], e: 1.1 } });
    }
    case "s6p1": return assis({ bg: [-0.9, 0.05, -0.9], bd: [-0.9, 0.05, -0.9], tete: [-0.6, 0, 0] }, F("joie", "doux", "sourire"));
    case "s6p2": {
      const b0 = t(d, 5, 4), k = k01(T, b0 - 0.02, b0 + 0.12), ap = k01(T, e.h4 + 0.35, e.h4 + 0.7), y = 0.32 * Math.max(0, Math.sin(PI * borne((T - b0) / 0.4)));
      return gosse(c, [0, 0, NOE0[2]], 0, { ...mixP({ ...A0(), tete: [0.25, 0, 0] }, { ...A0(), bg: mixM([-2.3, 0.7, -0.8], [-0.95, -0.42, -1.75], ap), bd: mixM([-2.3, 0.7, -0.8], [-0.95, -0.35, -1.6], ap), torse: mel(-0.2, 0.05, ap) + 0.03 * s(12) * ap, tete: [mel(-0.45, -0.15, ap), -0.05, mel(0.18, 0, ap)] }, k), y: (A0().y ?? 0) + y }, F("grand", "inquiet", ap > 0.5 ? "o" : "force", [-0.5 * (1 - ap), 0], ["sueur"]), { posture: "assis", etat: { ...as.etat, enLair: y > 0.01 || undefined }, ouv: k > 0.4 && T < e.h4 - 0.12 ? 2 : 0 });
    }
    case "s7p1": {
      const pa = k01(T, t(d, 6, 4) - 0.15, t(d, 6, 4) + 0.15), q: V3 = [-2.36, 0, -1.9], ry = 0.05;
      return debt(q, ry, { bd: mixM([-0.95, -0.42, -1.75], [-2.05, -0.2, -2.05], pa), bg: mixM([-1.05, 0.5, -1.0], [-0.4, 0.25, -0.7], pa), tete: [mel(0.35, -0.02, pa) + 0.06 * s(2.4), -0.02 - 0.1 * pa, 0.08 * s(3)], torse: 0.05 + 0.05 * s(5) * (1 - pa) }, pa > 0.5 ? F("joie", "doux", "sourire", [0, 0], ["sueur"]) : F("grand", "inquiet", "force", [0.3, 0], ["sueur"]), dit(d, T, 6, 0, 5));
    }
    case "s7p2": {
      const at = t(d, 6, 9), k = k01(T, at - 0.05, at + 0.35), j = 1 - k;
      return assis({ bg: mixM([-1.0, 0.1, -0.9], [-2.75 + 0.15 * s(9), 0.35, -0.5], j), bd: mixM([-1.0, 0.1, -0.9], [-2.75 - 0.15 * s(9), 0.35, -0.5], j), torse: mel(0.08, -0.03, j), tete: [mel(0.35 * Math.sin((T - at) * 1.5), 0, j), mel(0.03, -0.08, j), 0.06 * s(8) * j] }, T < at - 0.02 ? F("joie", "haut", "rire") : T < t(d, 6, 10) - 0.1 ? F("grand", "haut", "sourire", [0.4, 0]) : F("grand", "inquiet", "doux", [0, 0]), dit(d, T, 6, 6, 12), {}, {}, T > at);
    }
    case "s7p3": return assis({ bg: [-0.9, 0.04, -0.85], bd: [-0.9, 0.04, -0.85], torse: 0.1, tete: [0.8 * Math.sin((T - a) * 1.9 - 0.4), 0.03, 0] }, F("grand", "triste", "triste", [0.4 * Math.sin((T - a) * 1.9 - 0.4), 0]), dit(d, T, 6, 13, 18));
    case "s8p1": {
      // le poirier contre le dossier du canapé : il boit à l'envers
      const q: V3 = [-3.8, 2.72, 5.9], ry = -PI / 2, bo = k01(T, t(d, 7, 2) - 0.1, t(d, 7, 2) + 0.2), w = 0.05 * s(6), base: Pose = { ...debout(T), jg: [0.25 + w, 0.12, 1.15 - w], jd: [0.1 - w, 0.12, 0.9 + w], bg: [-2.6, 0.5, -0.5], bd: [-1.2, 0.3, -1.4], tete: [0.05 * s(3), 0.02, 0.05 * s(2.2)] };
      const po = bo > 0 ? saisir(q, ry, n, base, { d: [-3.18, 1.2, 5.98] }, bo, PI) : base;
      return gosse(c, q, ry, po, F(bo > 0.6 ? "plisse" : "grand", "haut", bo > 0.6 ? "pince" : "rire"), { ouv: T < t(d, 7, 2) ? dit(d, T, 7, 0, 1) : 0, posture: "couche", rx: PI, etat: { enLair: true, saisit: ["canape", "~dossier", "~assise", "mur"] } }, { joues: 0.7 * bo, plus: (L, sq) => { if (bo > 0.05) { const g = pt(sq.coudeD, [0, -0.5, 0.05]); verre(L, tr(null, [g[0] + 0.02, g[1] - 0.12, g[2]], [0, 0, 0.9 * bo]), 0.6); } } });
    }
    case "s8p2": {
      const j = trajet([[2.38, -3.4], [2.38, 3.5], [1.5, 4.55], [-2.0, 4.65], [-2.88, 3.4], [-2.88, -3.0]], a - 0.42, 9), m = suit(j, T, n, undefined, { amp: 1.3 });
      return gosse(c, m.p, m.ry, { ...m.pose, tete: [0, -0.08, 0.08 * s(20)] }, F("grand", "colere", "force", [0, 0], ["sueur"]), { ouv: 1 });
    }
    case "s8p3": {
      const k = k01(T, a, a + 1.15), l = k01(T, z - 0.2, z - 0.05), tremble = 0.03 * k * s(47), V = Math.round(k * 10) / 10 * (1 - l);
      return assis({ bg: [-0.95 + tremble, 0.12, -1.0], bd: [-0.95 - tremble, 0.12, -1.0], torse: -0.04 + tremble * 0.5, tete: [tremble, -0.06 - 0.05 * k + 0.12 * l, tremble] }, F(k > 0.55 ? "grand" : "plisse", k > 0.55 ? "haut" : "colere", l > 0.3 ? "o" : "pince", [0.25 * s(9) * k, 0], ["sueur"]), 0, { joues: (0.55 + 0.55 * k) * (1 - l), peau: peauVers(V) }, {}, true);
    }
    case "s8p4": { const q: V3 = [0.35, 0.3, 8.0], w = fen(T, a, a + 0.12, a + 0.3, a + 0.55); return gosse(c, q, 0, { ...debout(T), bg: [-0.1, 1.45 - 0.5 * w, -0.15], bd: [-0.1, 1.45 - 0.5 * w, -0.15], jg: [0.02, 0.32], jd: [0.02, 0.32], tete: [0.18 * s(2.6), 0, 0.1 * s(2.6)], torse: 0.02 * s(5) }, F("grand", "triste", "triste", [0, 0], ["sueur"]), { ouv: dit(d, T, 7, 17, 18), posture: "couche", rx: -PI / 2, etat: { enLair: true, saisit: ["sol"] } }); }
    case "s9p1": {
      const k = k01(T, a - 0.25, t(d, 8, 4) + 0.1), re = k01(T, t(d, 8, 5), t(d, 8, 6) + 0.25), ry = PI / 2, sit = { ...A0(1), bg: [-0.8, 0.02, -0.9] as Mb, bd: [-0.8, 0.02, -0.9] as Mb, tete: [0.62 * re, 0.05 - 0.04 * re, 0.05] as [number, number, number] };
      return gosse(c, NOE_S, ry, mixP(pos(n, NOE_S, ry, { ...debout(T), torse: 0.12 }), sit, k), F("normal", "triste", "ferme", [0.5 * re, 0]), { posture: k > 0.4 ? "assis" : "debout", ouv: dit(d, T, 8, 0, 6), etat: { enLair: true, saisit: PIECES, touche: ["mamie"] } });
    }
    case "s9p2": {
      const [t0, t1] = essuie(c), k = fen(T, t0 - 0.55, t0 + 0.15, t1 + 0.1, t1 + 0.7), g = lisse(borne((T - t0 - 0.2) / (t1 - t0 - 0.2))), ry = PI / 2;
      const cible: V3 = [-1.03, mel(1.79, 1.68, g) + 0.015 * s(6), mel(0.16, 0.11, g)], po = saisir(NOE_S, ry, n, { ...A0(1), roulis: -0.08 * k, torse: 0.1, tete: [0.75, 0, 0.1], bd: [-0.8, 0.02, -0.9] }, { g: m3([-1.0, 1.75, 0.62], cible, k) }, 1);
      return gosse(c, NOE_S, ry, po, F("normal", "doux", "doux", [0.6, 0]), { ...as, ouv: dit(d, T, 8, 7, 12) });
    }
    case "s9p3": return gosse(c, NOE_S, PI / 2, { ...A0(1), roulis: -0.06, tete: [0.16 + 0.03 * s(1.3), 0.0, -0.08], bg: [-0.8, 0.0, -0.9], bd: [-0.8, 0.0, -0.9], torse: 0.06 }, { ...F("normal", "doux", "doux", [0.35, 0]), larmes: 1 }, { ...as, ouv: dit(d, T, 8, 13, 18) }, {}, T > a + 0.5);
    case "s10p1": { const v = k01(T, e.reprise + 0.05, e.reprise + 0.4); return gosse(c, NOE_S, PI / 2, { ...A0(1), roulis: -0.04, tete: [0.55, -0.02 * v, -0.05], bg: [-0.8, 0.0, -0.9], bd: [-0.8, 0.0, -0.9], torse: 0.06 - 0.04 * v }, v > 0.4 ? F("grand", "haut", "sourire", [0.5, 0]) : { ...F("normal", "doux", "doux", [0.5, 0]) }, { ...as }, {}, true); }
    case "s10p2": case "s10p3": {
      const k = k01(T, a + 0.02, a + 0.35), g = p === "s10p3" ? k01(T, a + 0.1, a + 0.4) : 0, w = s(12), po = saisir(NOE_S, PI / 2, n, { ...A0(1), torse: 0.05, tete: p === "s10p3" ? [-0.75 * g, -0.1 * g, 0.1 * w * g] : [0.12 - 0.1 * k, -0.02, 0.08 * s(3)] }, { g: [-0.98, 1.42, 0.8], d: [-0.98, 1.42, 1.28] }, 1 - g);
      if (g > 0) { po.bg = mixM(po.bg, [-2.75 + 0.2 * w, 0.25, -0.25], g); po.bd = mixM(po.bd, [-2.75 - 0.2 * w, 0.25, -0.25], g); }
      return gosse(c, NOE_S, PI / 2, po, p === "s10p3" ? F("joie", "haut", "rire") : { ...F("joie", "doux", "sourire"), larmes: 1 }, { ...as, ouv: p === "s10p3" ? Math.max(1, dit(d, T, 9, 5, 7)) as 1 | 2 : dit(d, T, 9, 3, 4) }, { tache: p === "s10p3" ? Math.max(0.55, k01(T, a + 0.5, a + 1.2)) : undefined, plus: (L) => { if (g < 0.3) assietteTenue(L, [-0.86, 1.52, 1.04]); } });
    }
    default: {
      // la question, puis le dernier hoquet : retour exact à l'image 0
      const r = k01(T, e.h6 + 0.12, e.boucle - 0.18), t0 = 0, qt = k01(T, a - 0.1, a + 0.4), po0 = { ...assisSur(t0, S_NOE, n), bg: bouchees(t0).bg, bd: bouchees(t0).bd, torse: 0.05, tete: [0, 0.02, 0] as [number, number, number] };
      const po = saisir(NOE0, 0, n, { ...A0(), torse: 0.04, tete: [0.02 + 0.04 * s(1.8), 0.0, -0.07 + 0.03 * s(2.3)], bd: [-0.8, 0.1, -1.0] }, { g: m3([0.6, 1.35, -1.2], [0.52, 1.56, -1.06], qt) }, 1);
      return gosse(c, NOE0, 0, mixP(po, po0, r), r > 0.5 ? F("grand", "inquiet", "pince", [0, 0], ["sueur"]) : F("normal", "haut", "sourire"), { ...as, ouv: dit(d, T, 10, 0, 6) }, { telec: T < e.h6 + 0.12 ? "g" : null, tel: { p: [0, 0.22, 0.12], r: [-0.12, -0.12, -0.08 + 0.04 * s(4)], e: 1.25 }, tache: 1 - k01(T, e.h6 + 0.05, e.h6 + 0.45) }, true);
    }
  }
}
const assietteTenue = (L: Parameters<NonNullable<ActeurM["plus"]>>[0], p: V3): void => { const M = tr(null, p, [0, 0, 0.12]); cy(L, [0, 0, 0], [0.62, 0.035, 0.62], "#DCE4EC", "lisse", undefined, M, undefined, false); cy(L, [0, 0.016, 0], [0.6, 0.012, 0.6], "#5A86C0", "lisse", undefined, M, undefined, false); cy(L, [0, 0.023, 0], [0.53, 0.014, 0.53], "#E2E8EE", "lisse", undefined, M, undefined, false); };
/** La peau vire au violet quand il retient sa respiration. */
function peauVers(k: number): string { const A = [240, 190, 152], B = [176, 96, 160]; return `#${A.map((v, i) => Math.round(mel(v, B[i], k)).toString(16).padStart(2, "0")).join("")}`; }

export function acteurs(d: Donnees, T: number): ActeurM[] {
  const c = ctx(d, T), pres = c.p.startsWith("s9") || c.p === "s10p1" || c.p === "s10p2"; // scène intime : le fond n'est pas dans le champ
  // bande qui recule ou qui s'emballe : la famille glisse et saute d'une pose à l'autre, c'est l'effet voulu (Noé, lui, reste à l'heure réelle)
  const { mode } = modeMonde(d, T), bande = mode === "arriere" || mode === "avance", F0 = [mamie(c), tonton(c), ...zoe(c), papi(c), ...(pres ? [] : fond(c))];
  if (bande) for (const a of F0) a.etat = { ...a.etat, glisse: true, apparait: true };
  return [noe(c), ...F0];
}
export { tube };
