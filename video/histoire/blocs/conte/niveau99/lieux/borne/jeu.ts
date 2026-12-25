/**
 * Lieu « borne » : qui joue. PUR. `jeu(d, T)` = les personnages, `niveaux(d, T)` = le chiffre de chacun, `souvenirs(d, T)` = les billes qui sortent de la Borne.
 * On se tient à droite de la Borne, de trois quarts face à nous : la main droite va dans la pierre, le visage reste visible. La bille sort de la main, flotte devant les yeux, puis s'en va par la gauche, vers le ciel.
 */
import { G, PI, alea, borne, debout, k01, lisse, mel, mixM, pt, sursaut, type Mb, type Pose, type V3 } from "../../../fleurs/poses";
import { bond, flechit, melAngle, mixP, plante, regarde, respire, saisir, suit, trajet } from "../../../physique/mouvement";
import { F, FACE, dit, film, habitant, m3, ou, paume, perso, type ActeurM, type Donnees, type Face, type Roule } from "../../commun";
import type { Dedans } from "../../toile";
import { K, pas } from "./coupe";
import { BANC, CADRAN, EMPREINTE, MARCHE, sol } from "./decor";

const Y0 = MARCHE.h;
/** Devant la Borne : les deux places (adulte, Nino), et le regard vers nous. */
export const P_DAME: V3 = [1.16, Y0, 1.24], P_NINO: V3 = [0.92, Y0, 1.16], RY = -0.9;
/** Où Nino retombe après son saut ; où il serre le poing. */
export const P_BAS: V3 = [0.34, 0, 2.5], P_MUR: V3 = [1.95, 0, 2.95];
const PAUME_BORNE: V3 = [EMPREINTE[0] + 0.03, EMPREINTE[1] - 0.02, EMPREINTE[2] + 0.12];
const POING: Mb = [-1.2, 0.02, -1.35];

// ------------------------------------------------------------------ Les billes
export type Souvenir = { p: V3; taille: number; k: number; dedans: Dedans; age: number; part: number };
/** Une bille : sort de la main creusée à `s`, vient flotter en `h`, puis s'en va à `e` par la gauche, vers le ciel. `via` = point par lequel elle passe en partant (les doigts de Nino). */
export function trajetBille(T: number, o: { s: number; h: V3; e: number; dedans: Dedans; via?: { p: V3; t: number }; vers?: V3; vite?: number }): Souvenir | null {
  if (!(T >= o.s)) return null;
  const a = borne((T - o.s) / 0.6), k = 1 - (1 - a) ** 2.4, S: V3 = [PAUME_BORNE[0], PAUME_BORNE[1], PAUME_BORNE[2] + 0.12], u = T - o.e, V = o.vers ?? [-5.5, 15, -7];
  let p: V3 = [mel(S[0], o.h[0], k), mel(S[1], o.h[1], k) + 0.3 * Math.sin(PI * a), mel(S[2], o.h[2], k)];
  const vit = borne((T - o.s) / 1.2) * (1 - borne(u / 0.3)); p = [p[0] + 0.07 * Math.cos(2.4 * (T - o.s)) * vit, p[1] + 0.05 * Math.sin(1.9 * (T - o.s)) * vit, p[2] + 0.05 * Math.sin(2.4 * (T - o.s)) * vit];
  if (u > 0) {
    if (o.via) { const d = o.via.t - o.e, w = u / d; if (w < 1) p = m3(p, o.via.p, lisse(w)); else { const q = (T - o.via.t) * (o.vite ?? 1); p = [o.via.p[0] - 0.9 * q - 0.8 * q * q, o.via.p[1] + 1.5 * q + 3.4 * q * q, o.via.p[2] - 0.4 * q - 2.2 * q * q]; } }
    else { const q = u * (o.vite ?? 1), w = q * q; p = [p[0] - 2.1 * q - 0.2 * w, p[1] + 0.55 * q + 4.2 * w, p[2] + 0.1 * q - 1.6 * w]; }
    if (p[1] > 6) { const w = borne((p[1] - 6) / 30); p = m3(p, [V[0], p[1], V[2]], w); }
  }
  if (p[1] > 60) return null;
  return { p, taille: 0.06 + 0.42 * lisse(a), k: 0.4 + 0.6 * a, dedans: o.dedans, age: T - o.s, part: Math.max(0, u) };
}
/** Devant les yeux : dame, Nino. */
export const H_DAME: V3 = [-0.02, 2.0, 2.2], H_NINO: V3 = [-0.02, 1.72, 2.16];

// ------------------------------------------------------------------ La dame et son chien
export const LAISSE = 0.1, P_CHIEN: V3 = [2.15, 0, 2.45];
function dame(d: Donnees, T: number): ActeurM {
  const q = K(d).regle, ech = 1.0, j = trajet([[2.35, 5.7], [1.75, 3.4], [P_DAME[0], P_DAME[2]]], q.contact - 2.35, 2.4, { ryFin: RY, arrivee: q.contact - 0.56 });
  const m = suit(j, T, ech, sol), b = trajetBille(T, { s: q.sortie, h: H_DAME, e: q.plus - 0.42, dedans: "chien" });
  let pose: Pose = m.pose;
  if (T > q.contact - 0.34) {
    const lache = k01(T, q.sortie + 0.02, q.sortie + 0.42), offre: Mb = [-1.28, 0.12, -0.5], repos = plante(m.p, RY, ech, { ...debout(T, 1), y: -0.02 });
    const p1 = saisir(m.p, RY, ech, repos, { d: PAUME_BORNE }, k01(T, q.contact - 0.34, q.contact)), leve = k01(T, q.plus - 0.42, q.plus - 0.1) * (1 - k01(T, q.plus + 0.75, q.plus + 1.15));
    pose = { ...p1, bd: mixM(mixM(p1.bd, offre, lache), [-1.85, 0.3, -0.3], leve) };
    const fini = k01(T, q.plus + 0.8, q.plus + 1.2); pose.bd = mixM(pose.bd, repos.bd, fini);
    // la main gauche se pose sur le banc : il craque
    if (q.plus < Infinity) pose = saisir(m.p, RY, ech, pose, { g: [BANC.p[0] - 1.12, 1.06, BANC.p[2] + 0.2] }, k01(T, q.contact + 0.5, q.contact + 1.0));
    const vise: V3 = T < q.sortie ? [0, 1.7, 0.4] : b && b.part < 0.9 ? b.p : P_CHIEN, vu = T < q.sortie ? 0.9 : b && b.part < 0.9 ? 1 : 0.9;
    const t0 = regarde(m.p, RY, ech, [0, 1.7, 0.4], 0.9), t1 = regarde(m.p, RY, ech, vise, vu), ch = k01(T, q.sortie, q.sortie + 0.3) * (1 - 0), t2 = regarde(m.p, RY, ech, P_CHIEN, 0.95), fin = k01(T, q.plus + 0.95, q.plus + 1.3);
    const x = [0, 1, 2].map((i) => mel(mel(t0[i], b ? regarde(m.p, RY, ech, b.p, 1)[i] : t1[i], ch), t2[i], fin)) as [number, number, number];
    pose = { ...pose, tete: x, torse: (pose.torse ?? 0) + 0.02 * Math.sin(T * 2) - 0.12 * leve * (1 - fin) };
  } else pose = { ...pose, tete: regarde(m.p, m.ry, ech, [0, 1.8, 0], 0.7) };
  const f: Face = T < q.sortie ? FACE.decide : T < q.plus - 0.1 ? FACE.etonne : T < q.plus + 1.0 ? FACE.rit : FACE.cherche;
  return habitant("dame", 1, m.p, T > q.contact - 0.34 ? RY : m.ry, pose, f, { ech, tour: false, n: 6, figurant: false });
}
/** Le chien trotte à côté d'elle, puis s'assoit : [position, lacet, 0 debout .. 1 assis, phase des pattes]. */
export function placeChien(d: Donnees, T: number): { p: V3; ry: number; assis: number; ph: number } {
  const q = K(d).regle, a = dame(d, T), k = k01(T, q.contact - 0.75, q.contact - 0.25), cote: V3 = [a.p[0] + 1.05, 0, a.p[2] + 0.55];
  return { p: m3(cote, P_CHIEN, k), ry: mel(PI, PI + 1.75, k), assis: k01(T, q.contact - 0.3, q.contact + 0.1), ph: T * 15 };
}
export const banc = (d: Donnees, T: number): number => k01(T, K(d).regle.plus + 0.55, K(d).regle.plus + 0.72);

// ------------------------------------------------------------------ Nino
const E_N = 0.72;
/** Nino à la Borne (premier souvenir), puis le saut. */
function ninoPremier(d: Donnees, T: number): ActeurM {
  const q = K(d).premier, n = K(d).non, j = trajet([[3.1, 4.8], [1.9, 2.7], [P_NINO[0], P_NINO[2]]], q.pose - 2.1, 2.3, { ryFin: RY, arrivee: q.pose - 0.24 });
  const m = suit(j, T, E_N, sol), b = trajetBille(T, { s: q.sortie, h: H_NINO, e: Infinity, dedans: "ecole" });
  if (T < q.pose - 0.02) return perso("nino", m.p, m.ry, { ...m.pose, tete: regarde(m.p, m.ry, E_N, CADRAN, 0.8) }, FACE.decide, { n: 0 });
  const rep = plante(P_NINO, RY, E_N, { ...debout(T, 2), y: -0.02 }), p1 = saisir(P_NINO, RY, E_N, rep, { d: PAUME_BORNE }, k01(T, q.pose - 0.02, q.contact)), lache = k01(T, q.sortie + 0.06, q.sortie + 0.42), pen = k01(T, q.penche, q.penche + 0.5);
  const cible = b ? b.p : EMPREINTE, tA = regarde(P_NINO, RY, E_N, EMPREINTE, 1), tB = regarde(P_NINO, RY, E_N, cible, 1), kk = b ? k01(T, q.sortie, q.sortie + 0.3) : 0;
  const pose: Pose = { ...p1, bd: mixM(p1.bd, [-1.25, 0.1, -0.7], lache), bg: mixM(p1.bg, [-0.8, 0.12, -1.1], pen), tete: [0, 1, 2].map((i) => mel(tA[i], tB[i], kk)) as [number, number, number], torse: 0.05 + 0.16 * pen };
  void n;
  return perso("nino", P_NINO, RY, respire(pose, T), b ? (T < q.penche ? FACE.etonne : { ...FACE.etonne, bouche: "doux" }) : T < q.contact ? FACE.decide : FACE.inquiet, { n: 0 });
}
/** Il saute : ses doigts touchent la bille, elle passe. */
export const TOUCHE: V3 = [0.02, 3.18, 2.72];
export const saut = (d: Donnees) => bond(0, K(d).non.saut, 0.62);
function ninoNon(d: Donnees, T: number): ActeurM {
  const q = K(d).non, b = bond(T, q.saut, 0.62), u = borne((T - q.saut) / (b.t1 - q.saut)), p: V3 = [mel(P_NINO[0], P_BAS[0], lisse(u)), mel(Y0, 0, u) + b.y, mel(P_NINO[2], P_BAS[2], lisse(u))], ry = melAngle(RY, -0.25, k01(T, q.saut - 0.1, b.t1));
  const bi = billeNino(d, T), haut = k01(T, q.saut - 0.16, q.saut + 0.1), tombe = k01(T, b.t1 + (q.fin - b.t1 > 2 ? 0.5 : 0.1), b.t1 + (q.fin - b.t1 > 2 ? 1.2 : 0.55));
  const sol0 = plante(p, ry, E_N, { ...debout(T, 2), y: -0.02 }), rep = b.enLair ? mixP(sol0, { ...debout(T, 2), y: -0.02, jg: [-0.35, 0.05, 0.75] as Mb, jd: [0.25, 0.05, 0.55] as Mb, pg: 0.5, pd: 0.6 }, k01(u, 0.0, 0.3) * (1 - k01(u, 0.55, 0.92))) : sol0;
  let pose: Pose = { ...rep, bd: mixM(rep.bd, [-2.95, 0.02, -0.06], haut), bg: mixM(rep.bg, [-2.2, 0.35, -0.4], haut * (b.enLair ? 1 : 0.7)) };
  pose.bd = mixM(pose.bd, rep.bd, tombe); pose.bg = mixM(pose.bg, rep.bg, k01(T, b.t1 - 0.05, b.t1 + 0.35));
  if (!b.enLair && b.plie) pose = flechit(p, ry, E_N, pose, b.plie);
  // à « Plus un » il regarde son propre chiffre, au-dessus de lui
  const chif = k01(T, q.plus - 0.05, q.plus + 0.25), cible: V3 = bi ? bi.p : [-3, 9, -3], tA = regarde(p, ry, E_N, cible, 1), tB: [number, number, number] = [0.05, -0.55, 0];
  pose = { ...pose, tete: [0, 1, 2].map((i) => mel(tA[i], tB[i], chif)) as [number, number, number] };
  const parle = film(d) ? dit(d, T, 1, 527, 531) : 0;
  return perso("nino", p, ry, pose, T < b.t1 + 0.1 ? FACE.peur : T < q.plus - 0.05 ? FACE.triste : FACE.etonne, { n: 0, ouv: parle, etat: { enLair: b.enLair } as ActeurM["etat"] });
}
/** La bille de l'école sous la pluie, du début à la fin. */
export function billeNino(d: Donnees, T: number): Souvenir | null {
  const p = K(d).premier, n = K(d).non; if (p.sortie === Infinity) return null;
  return trajetBille(T, { s: p.sortie, h: H_NINO, e: n.saut - 0.35, dedans: "ecole", via: { p: TOUCHE, t: n.saut + 0.235 }, vite: n.fin - n.a > 2 ? 0.55 : 0.8 });
}
/** Il serre le poing ; le mur s'ouvre ; il sourit ; il regarde sa main. */
function ninoMur(d: Donnees, T: number): ActeurM {
  const q = K(d).mur, p = P_MUR, tourne = k01(T, q.craque + 0.02, q.craque + 0.36), rev = k01(T, q.revient - 0.08, q.revient + 0.34), ry = melAngle(melAngle(-0.5, -2.35, tourne), -0.28, rev);
  const serre = k01(T, q.serre - 0.12, q.serre + 0.5), tremble = k01(T, q.serre + 0.4, q.onde) * (1 - k01(T, q.onde, q.onde + 0.08)), coup = k01(T, q.onde - 0.06, q.onde + 0.08), detend = k01(T, q.craque + 0.05, q.craque + 0.45), main = k01(T, q.regarde - 0.1, q.regarde + 0.4);
  const rep = plante(p, ry, E_N, { ...debout(T, 3), y: -0.02 }), h = 0.03 * tremble * Math.sin(T * 62);
  let bd = mixM(rep.bd, [POING[0] + h, POING[1], POING[2] - h], serre), bg = mixM(rep.bg, [0.25 + h, 0.35, -0.6], serre);
  bd = mixM(bd, [-0.15, 0.32, -0.35], coup); bd = mixM(bd, [-0.55, 0.55, -0.9], detend); bg = mixM(bg, [-0.55, 0.55, -0.9], detend);
  bd = mixM(mixM(bd, rep.bd, rev), [-1.02, -0.3, -1.35], main); bg = mixM(bg, rep.bg, rev);
  let pose: Pose = { ...rep, bd, bg, torse: 0.1 * serre * (1 - detend) - 0.1 * sursaut(T, q.craque, 9, 0.25) };
  pose = flechit(p, ry, E_N, pose, 0.14 * serre * (1 - detend) + 0.14 * coup * (1 - k01(T, q.craque, q.craque + 0.35)));
  const mur = regarde(p, ry, E_N, [0.6, mel(1.2, 8.5, k01(T, q.craque, q.craque + 0.5)), -12.5], 1), poing: [number, number, number] = [-0.32, 0.36 * serre, 0], nous: [number, number, number] = [0.12, -0.06, 0.03], paumeV: [number, number, number] = [-0.28, 0.52, 0];
  const tete = [0, 1, 2].map((i) => mel(mel(mel(poing[i], mur[i], tourne), nous[i], rev), paumeV[i], main)) as [number, number, number];
  const f: Face = T < q.serre + 0.3 ? FACE.triste : T < q.craque + 0.06 ? FACE.force : T < q.revient ? FACE.etonne : T < q.regarde + 0.2 ? FACE.rit : T < q.regarde + 0.75 ? FACE.doux : FACE.inquiet;
  return perso("nino", p, ry, { ...pose, tete }, f, { n: 1 });
}

// ------------------------------------------------------------------ Dans la bille : l'école sous la pluie
/** Point où les poings se touchent ; Elio (14 ans) à gauche, le petit Nino à droite, sous l'auvent. */
export const Q_POING: V3 = [0.1, 1.14, -1.36], P_ELIO: V3 = [-0.7, 0, -1.0], P_PETIT: V3 = [0.6, 0, -1.0];
const E14 = 0.9, E6 = 0.54;
export function souvenirPluie(d: Donnees, T: number): ActeurM[] {
  const q = K(d).pluie, j = trajet([[-6.4, 3.0], [-2.6, 0.5], [P_ELIO[0], P_ELIO[2]]], q.court, 5, { ryFin: PI / 2, arrivee: q.arrive });
  const m = suit(j, T, E14, () => 0, { amp: 1.2 }), kp = k01(T, q.poing - 0.42, q.poing), la = T > q.arrive - 0.1, montre = k01(T, q.montre - 0.25, q.montre + 0.15);
  // Elio : le ciré au bout de la main droite (côté caméra), le poing gauche vers le petit
  let pe: Pose = la ? plante(P_ELIO, m.ry, E14, { ...debout(T, 1), y: -0.02 }) : m.pose;
  if (la) pe = flechit(P_ELIO, m.ry, E14, pe, 0.1 * k01(T, q.arrive, q.arrive + 0.35));
  if (!la) pe = { ...pe, bd: [0.45, 0.5, -0.5] }; // l'épaule reste basse : le ciré pend devant lui, l'étiquette vers nous
  const ouf = la ? 0.05 * Math.sin(T * 9) * (1 - k01(T, q.arrive + 0.6, q.arrive + 1.8)) : 0; pe.torse = (pe.torse ?? 0) + 0.06 + ouf;
  if (la) pe = saisir(P_ELIO, m.ry, E14, pe, { g: [Q_POING[0] - 0.03, Q_POING[1], Q_POING[2]] }, kp);
  pe = saisir(m.p, m.ry, E14, pe, { d: [m.p[0] + 0.02, 1.5, m.p[2] + 1.02] }, montre);
  if (la) pe.tete = regarde(P_ELIO, m.ry, E14, [P_PETIT[0] + 0.5, 1.75, P_PETIT[2] + 0.7], 1);
  const elio = perso("elio14", m.p, m.ry, pe, !la ? FACE.decide : FACE.rit, { id: "elio" });
  // le petit : il attend, il cherche, il le voit, il tend le poing
  const vu = k01(T, q.arrive - 0.75, q.arrive - 0.4), ry = melAngle(0.15, -PI / 2 + 0.12, k01(T, q.arrive - 0.6, q.arrive - 0.1)), saute = bond(T, q.arrive + 0.12, 0.22);
  const base = plante([P_PETIT[0], saute.y, P_PETIT[2]], ry, E6, { ...debout(T, 4), y: -0.02, bg: [-0.5, 0.05, -1.25], bd: [-0.5, 0.05, -1.25] });
  let pp: Pose = mixP(base, { ...base, bg: G.victoire(), bd: G.victoire() }, k01(T, q.arrive - 0.35, q.arrive - 0.05) * (1 - k01(T, q.poing - 0.6, q.poing - 0.25)));
  if (saute.plie > 0) pp = flechit(P_PETIT, ry, E6, pp, saute.plie * 0.6);
  pp = saisir([P_PETIT[0], saute.y, P_PETIT[2]], ry, E6, pp, { d: [Q_POING[0] + 0.03, Q_POING[1], Q_POING[2]] }, kp);
  const cherche: [number, number, number] = [0.7 * Math.sin((T - q.a) * 1.6), 0.02, 0], v = regarde(P_PETIT, ry, E6, [m.p[0], 2.1, m.p[2]], 1);
  pp.tete = [0, 1, 2].map((i) => mel(cherche[i], v[i], vu)) as [number, number, number];
  const petit = perso("nino6", [P_PETIT[0], saute.y, P_PETIT[2]], ry, pp, vu < 0.5 ? FACE.inquiet : FACE.rit, { id: "petit", etat: { enLair: saute.enLair } as ActeurM["etat"] });
  return [elio, petit];
}

// ------------------------------------------------------------------ Autour : quelques habitants et leurs tours
const AUTOUR: Array<[number, V3, number]> = [[6, [-3.6, 0, -7.6], 0.35], [4, [-7.4, 0, -2.2], 1.0], [0, [6.6, 0, -6.4], -0.7], [7, [4.6, 0, -8.8], -0.3], [2, [7.9, 0, 3.4], -1.3]];
const autour = (T: number, sauf: number[] = []): ActeurM[] => AUTOUR.filter(([i]) => !sauf.includes(i)).map(([i, p, ry]) => habitant(`h${i}`, i, p, ry, null, FACE.loin, { T }));

export function jeu(d: Donnees, T: number): ActeurM[] {
  switch (pas(d, T)) {
    case "regle": return [dame(d, T), ...autour(T)];
    case "premier": return [ninoPremier(d, T), ...autour(T, [7, 2])];
    case "non": return [ninoNon(d, T), ...autour(T, [7, 2])];
    case "mur": return [ninoMur(d, T)];
    case "pluie": return souvenirPluie(d, T);
    default: return [];
  }
}
export const qui = (L: ActeurM[], id: string): ActeurM | undefined => L.find((a) => a.id === id);

// ------------------------------------------------------------------ Les chiffres
export type Niveau = { a: ActeurM; v: number; roule?: Roule | Roule[]; id: string; k?: number };
export function niveaux(d: Donnees, T: number, L = jeu(d, T)): Niveau[] {
  const q = K(d), R: Niveau[] = [];
  for (const a of L) {
    if (a.id === "dame") R.push({ a, id: "dame", v: 6, roule: { t0: q.regle.plus - 0.02, de: 6, vers: 7, d: 0.5 } });
    else if (a.id === "nino") { const p = pas(d, T); R.push({ a, id: "nino", v: p === "premier" ? 0 : 1, roule: p === "non" ? { t0: q.non.plus, de: 0, vers: 1, d: q.non.un - q.non.plus + 0.08 } : undefined }); }
    else if (a.id === "petit") R.push({ a, id: "petit", v: 0 });
    else if (a.id === "elio") R.push({ a, id: "elio", v: 12 });
    else if (a.id[0] === "h") R.push({ a, id: a.id, v: [23, 31, 17, 35, 27, 14, 52, 38, 33, 46, 29, 9][Number(a.id.slice(1))] });
  }
  return R;
}
void alea; void pt; void ou; void paume; void F;
