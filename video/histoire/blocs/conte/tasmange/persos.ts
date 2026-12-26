/** « T'as mangé ? » (humour-tas-mange) — qui est qui : la mamie minuscule, Léo, le facteur, le boulanger, le sportif, le quartier ; et l'art de gonfler comme un ballon (rond, doux, drôle). */
import { acteur, type ActeurM, type Face, type Style } from "../atelier/persos";
import type { Pose } from "../fleurs/poses";
import { CHEVILLE, jambeVers, mainDe, squelette } from "../physique/mouvement";
import { EB, EF, EL, EM, ES, PI, alea, borne, lisse, mel, pt, tr, type M4, type V3 } from "./histoire";
import { bx, cy, nuance, pq, sp, tube, type ListeO } from "./outils";
import { texVichy } from "./toile";

export type Sq = ReturnType<typeof squelette>;
export type O = Partial<ActeurM> & { rx?: number };
export const MAUVE = "#A483CE", ROSE = "#E27A9A";
export const S_MAMIE: Style = { peau: "#F3C9A6", poil: "#C4C6D0", coupe: "chignon", iris: "#5E8AB8", tenue: "tablier", haut: MAUVE, c2: "#F6F1E8", c3: "#8A62B8", bas: "#F0C4A2", jupe: "#6E5A92", pied: ROSE, semelle: "#C85A7C", mhaut: "laine" };
export const S_LEO: Style = { peau: "#F2BE94", poil: "#6A3E22", coupe: "petard", iris: "#4A7A3A", tenue: "hoodie", haut: "#F2842A", c2: "#FFD9A8", bas: "#3E5C92", pied: "#F6F2EA" };
export const S_FACT: Style = { peau: "#E9B78E", poil: "#3A2418", coupe: "court", iris: "#4A3420", tenue: "veste", haut: "#2F72C4", c2: "#F2C440", c3: "#2458A0", bas: "#27406E", pied: "#2A2A34", acc: ["casquette"], mhaut: "tissu" };
export const S_BOUL: Style = { peau: "#F0B890", poil: "#7A4A2A", coupe: "degrade", iris: "#4A3420", tenue: "tablier", haut: "#FBF7EE", c2: "#E9DEC8", c3: "#FFFFFF", bas: "#8A98B4", pied: "#4A3A34", acc: ["toque"], carrure: 1.12 };
export const S_SPORT: Style = { peau: "#C98A5C", poil: "#1E1620", coupe: "degrade", iris: "#3A2418", tenue: "maillot", haut: "#F25C46", c2: "#FFFFFF", c3: "#FFFFFF", bas: "#22335C", pied: "#F2F0EA", court: true, acc: ["bandeau"], carrure: 1.06 };

/** Gonflé : tronc rond comme un ballon, manches et jambes boudinées, joues pleines. `k` 0..1 (un peu plus au rebond). */
export function ballon(L: ListeO, sq: Sq, st: Style, k: number, T: number): void {
  if (k < 0.02) return;
  const q = 1 + 0.012 * Math.sin(T * 5.3), m = (a: number, b: number) => mel(a, b, k), w = st.carrure ?? 1, mh = st.mhaut ?? "tissu";
  sp(L, [0, m(0.5, 0.25), m(0, 0.04)], [m(0.8 * w, 2.3) * q, m(0.9, 1.82) / q, m(0.46, 2.08) * q], st.haut, mh, undefined, sq.torse);
  sp(L, [0, m(0.15, -0.1), m(0, 0.03)], [m(0.8, 2.25) * q, m(0.4, 1.56), m(0.42, 2.03) * q], st.bas, st.mbas ?? "tissu", undefined, sq.torse);
  if (st.tenue === "tablier") sp(L, [0, m(0.4, 0.16), m(0.05, 0.17)], [m(0.6, 1.66), m(0.7, 1.6), m(0.4, 1.9)], st.c2 ?? "#FFFFFF", mh, undefined, sq.torse);
  else for (let i = 0; i < 3; i++) { const a = 0.62 - i * 0.3; sp(L, [0, m(0.8 - i * 0.24, 0.25 + 0.92 * Math.sin(a)), m(0.27, 0.05 + 1.05 * Math.cos(a))], [0.13, 0.13, 0.07], st.c2 ?? "#FFFFFF", "lisse", undefined, sq.torse); }
  const manche = st.bras || st.tenue === "tshirt" || st.tenue === "maillot" ? st.peau : st.haut, jambe = st.court || st.tenue === "robe" ? st.peau : st.bas;
  for (const [b, c] of [[sq.brasG, sq.coudeG], [sq.brasD, sq.coudeD]]) { sp(L, [0, -0.12, 0], [m(0.4, 0.72), m(0.5, 0.66), m(0.42, 0.72)], st.haut, mh, undefined, b); sp(L, [0, -0.15, 0], [m(0.36, 0.6), m(0.36, 0.52), m(0.36, 0.6)], manche, manche === st.peau ? "peau" : mh, undefined, c); }
  for (const [b, c] of [[sq.jambeG, sq.genouG], [sq.jambeD, sq.genouD]]) { sp(L, [0, -0.22, 0], [m(0.42, 0.82), m(0.5, 0.7), m(0.42, 0.82)], st.bas, "tissu", undefined, b); sp(L, [0, -0.13, 0], [m(0.4, 0.62), m(0.36, 0.5), m(0.4, 0.62)], jambe, jambe === st.peau ? "peau" : "tissu", undefined, c); }
  joues(L, sq, st, k);
}
/** Joues pleines d'air. */
export function joues(L: ListeO, sq: Sq, st: Style, k: number): void { if (k < 0.02) return; for (const s of [-1, 1]) sp(L, [s * mel(0.3, 0.36, k), 0.2, mel(0.2, 0.27, k)], [mel(0.1, 0.5, k), mel(0.1, 0.46, k), mel(0.1, 0.46, k)], nuance(st.peau, 1.02), "peau", undefined, sq.tete); }
/** Bras et jambes écartés par le ballon. */
export function poseBallon(k: number, T: number, g = 0, h: Partial<Pose> = {}): Pose {
  const w = Math.sin(T * 5 + g) * 0.16 * k, v = Math.sin(T * 3.3 + g * 2) * 0.1 * k;
  return { torse: 0, roulis: 0, tete: [0.05 * Math.sin(T * 1.6 + g), -0.05, 0], bg: [-0.15 + w, mel(0.1, 1.35, k) + v, -0.2], bd: [-0.15 - w, mel(0.1, 1.35, k) - v, -0.2], jg: [-0.1 + w, 0.42 * k, 0.15], jd: [-0.1 - w, 0.42 * k, 0.15], ...h };
}
/** Personnage qui gonfle : `k` et position données par `envol`. Pas de semelle à contrôler dès qu'il quitte le sol. */
export function gonflable(id: string, p: V3, ry: number, ech: number, st: Style, face: Face, k: number, T: number, o: O & { pose?: Pose; vol?: boolean; roul?: number } = {}): ActeurM {
  const { plus, pose, vol, roul = 0, ...r } = o, q = pose ?? poseBallon(k, T), q2 = { ...q, roulis: (q.roulis ?? 0) + roul };
  return acteur(id, p, ry, ech, q2, st, face, { ...r, etat: { ...(r.etat ?? {}), enLair: vol ?? r.etat?.enLair, touche: r.etat?.touche }, plus: (L, sq, t) => { ballon(L, sq as Sq, st, k, t); plus?.(L, sq, t); } });
}

// ------------------------------------------------------------------ La mamie
const cercle = (L: ListeO, M: M4, x: number, y: number, z: number, r: number, c: string, ep: number): void => { const n = 84; for (let i = 0; i < n; i++) { const a = (i * 2 * PI) / n; sp(L, [x + r * Math.cos(a), y + r * Math.sin(a), z], [ep * 1.1, ep * 1.1, ep], c, "metal", undefined, M); } };
/** Ses deux chaussons : laine rose, col de fourrure, pompon. */
export function chausson(L: ListeO, M: M4): void {
  sp(L, [0, -0.045, 0.1], [0.56, 0.3, 0.92], ROSE, "laine", undefined, M); bx(L, [0, -0.118, 0.08], [0.5, 0.06, 0.82], "#B84E70", "cuir", undefined, M, undefined, false);
  for (let i = 0; i < 12; i++) { const a = (i * PI) / 6; sp(L, [0.21 * Math.cos(a), 0.07, -0.02 + 0.22 * Math.sin(a)], [0.17, 0.15, 0.17], "#FFF6EA", "laine", undefined, M); }
  sp(L, [0, 0.12, 0.36], [0.21, 0.21, 0.21], "#FFF6EA", "laine", undefined, M);
}
/** Son petit panier d'osier, au bras gauche : il pend toujours à la verticale. */
export function panier(L: ListeO, m: V3, ry: number, bal: number, e: number): void {
  const M = tr(null, m, [bal, ry, 0.4 * bal], e);
  cy(L, [0, -0.62, 0], [0.86, 0.46, 0.62], "#C68A4A", "bois", undefined, M, undefined, false); for (let i = 0; i < 4; i++) cy(L, [0, -0.8 + i * 0.12, 0], [0.9, 0.035, 0.66], "#9A6430", "bois", undefined, M, undefined, false);
  for (let i = 0; i < 9; i++) { const a = (i * PI) / 9, b = ((i + 1) * PI) / 9; tube(L, pt(M, [0.4 * Math.cos(a), -0.42 + 0.44 * Math.sin(a), 0]), pt(M, [0.4 * Math.cos(b), -0.42 + 0.44 * Math.sin(b), 0]), 0.06 * e, "#9A6430", "bois"); }
  bx(L, [0, -0.38, 0], [0.7, 0.08, 0.46], "#FFFFFF", "tissu", [0, 0, 0.05], M, undefined, false); bx(L, [0.12, -0.35, 0.02], [0.4, 0.09, 0.4], "#E8566A", "tissu", [0.05, 0.4, -0.06], M, undefined, false);
}
export function mamie(p: V3, ry: number, pose: Pose, face: Face, o: O & { panier?: boolean; T?: number } = {}): ActeurM {
  const { plus, panier: pan = false, ...r } = o;
  return acteur("mamie", p, ry, EM, pose, S_MAMIE, { ...face, traits: [...(face.traits ?? []), "rides", "joues"] }, { ...r, plus: (L, sq0, T) => {
    const sq = sq0 as Sq, H = sq.tete;
    for (const s of [-1, 1]) { cercle(L, H, s * 0.172, 0.425, 0.462, 0.158, "#D8A83A", 0.03); bx(L, [s * 0.39, 0.45, 0.24], [0.03, 0.03, 0.46], "#D8A83A", "metal", undefined, H, undefined, false); sp(L, [s * 0.45, 0.24, 0.02], [0.09, 0.09, 0.09], "#FFF4E0", "lisse", undefined, H); }
    bx(L, [0, 0.45, 0.47], [0.06, 0.03, 0.03], "#D8A83A", "metal", undefined, H, undefined, false); sp(L, [0, 0.31, 0.45], [0.15, 0.13, 0.12], "#EDBB96", "peau", undefined, H);
    pq(L, [0, 0.42, 0.283], [0.72, 0.82], texVichy("#FFF8EC", "#E0637E"), { M: sq.torse, rug: 0.9 }); pq(L, [0, -0.29, 0.385], [0.84, 0.58], texVichy("#FFF8EC", "#E0637E"), { M: sq.bassin, rug: 0.9 });
    for (const s of [-1, 1]) bx(L, [s * 0.42, 0.5, 0.262], [0.16, 0.98, 0.05], MAUVE, "laine", undefined, sq.torse, undefined, false);
    chausson(L, sq.piedG as M4); chausson(L, sq.piedD as M4);
    if (pan) { const m = pt(sq.coudeG, [0, -0.3, 0]); panier(L, [m[0], m[1] + 0.02, m[2]], ry, 0.08 * Math.sin(T * 2.3), EM); }
    plus?.(L, sq0, T);
  } });
}
/** « Frot, frot » : les chaussons ne quittent jamais le sol. Avance de `n` glissades de `pas` u, une toutes les `per` s, dans la direction `ry`. */
export type Frot = { t0: number; p0: V3; ry: number; n: number; pas: number; per: number };
export const frots = (q: Frot): number[] => Array.from({ length: q.n }, (_, i) => q.t0 + i * q.per);
export const finFrot = (q: Frot): V3 => [q.p0[0] + Math.sin(q.ry) * q.pas * q.n, 0, q.p0[2] + Math.cos(q.ry) * q.pas * q.n];
export function traine(q: Frot, T: number, ech: number, haut: Partial<Pose> = {}): { p: V3; ry: number; pose: Pose; marche: boolean } {
  const u = (T - q.t0) / q.per, k = borne(u, 0, q.n), i = Math.floor(k), g = (x: number) => lisse(borne(x * 1.55)), av = (n: number) => (n <= 0 ? 0 : n), dir: V3 = [Math.sin(q.ry), 0, Math.cos(q.ry)];
  // pied gauche : glissades paires ; pied droit : impaires ; la dernière ramène les pieds joints
  const pied = (c: 0 | 1): number => { let s = 0; for (let j = 0; j < q.n; j++) if (j % 2 === c && k > j) s = mel(s, j === q.n - 1 ? q.n : j + 1.5, g(k - j)); if (q.n > 1 && (q.n - 1) % 2 !== c) s = mel(s, q.n, g(k - (q.n - 1) - 0.25)); return av(Math.min(s, q.n)) * q.pas; };
  const a = pied(0), b = pied(1), s = (a + b) / 2, p: V3 = [q.p0[0] + dir[0] * s, q.p0[1], q.p0[2] + dir[2] * s], bal = k > 0 && k < q.n ? Math.sin(k * PI) : 0;
  const pose: Pose = { torse: 0.12, roulis: 0.05 * bal, tete: [0, 0.02, 0], bg: [-0.62, 0.1, -1.0], bd: [-0.3 - 0.16 * bal, 0.08, -0.55], jg: [0], jd: [0], pg: 0, pd: 0, y: -0.03, ...haut }, sq = squelette(p, q.ry, pose, ech), c = (x: number, d: number): V3 => [q.p0[0] + dir[0] * d + Math.cos(q.ry) * 0.24 * ech * x, q.p0[1], q.p0[2] + dir[2] * d - Math.sin(q.ry) * 0.24 * ech * x];
  void i; return { p, ry: q.ry, pose: { ...pose, jg: jambeVers(sq, "g", c(1, a)), jd: jambeVers(sq, "d", c(-1, b)) }, marche: k > 0 && k < q.n };
}
export { CHEVILLE };

// ------------------------------------------------------------------ Les autres
/** Léo : le pansement sur le nez. */
export const leoPlus = (L: ListeO, sq: Sq): void => { bx(L, [0, 0.33, 0.435], [0.25, 0.09, 0.05], "#FFE3C4", "tissu", [0, 0, 0.12], sq.tete, undefined, false); bx(L, [0, 0.33, 0.45], [0.1, 0.1, 0.04], "#F7CFA4", "tissu", [0, 0, 0.12], sq.tete, undefined, false); for (const s of [-1, 1]) sp(L, [s * 0.085, 0.33 + s * 0.01, 0.462], [0.018, 0.018, 0.012], "#D89A6A", "mat", undefined, sq.tete); };
/** Le facteur : sa sacoche en bandoulière et ses lettres. */
export const factPlus = (L: ListeO, sq: Sq, k = 0): void => {
  if (k > 0.3) return;
  bx(L, [0.02, 0.5, 0.29], [0.11, 1.12, 0.04], "#8A5A34", "cuir", [0, 0, 0.62], sq.torse, undefined, false); bx(L, [-0.02, 0.5, -0.29], [0.11, 1.12, 0.04], "#8A5A34", "cuir", [0, 0, 0.62], sq.torse, undefined, false);
  bx(L, [0.6, -0.12, 0.04], [0.26, 0.56, 0.72], "#A06A3C", "cuir", undefined, sq.torse, undefined, false); bx(L, [0.74, 0.02, 0.04], [0.05, 0.34, 0.74], "#7A4A28", "cuir", undefined, sq.torse, undefined, false); for (let i = 0; i < 3; i++) bx(L, [0.6, 0.2, -0.16 + i * 0.17], [0.05, 0.24, 0.3], "#FFFDF4", "papier", [0.1 * (i - 1), 0, 0], sq.torse, undefined, false);
};
/** Une goutte de sueur qui glisse sur la tempe (`u` 0..1). */
export const goutte = (L: ListeO, sq: Sq, u: number, x = 0.24, r = 0.1): void => { if (u <= 0 || u > 1) return; const y = mel(0.82, 0.12, u * u); sp(L, [x, y, 0.44], [r, r * 1.35, r * 0.7], "#BDE8FF", "lisse", undefined, sq.tete); sp(L, [x, y + r * 0.7, 0.44], [r * 0.5, r * 0.8, r * 0.45], "#D8F2FF", "lisse", undefined, sq.tete); sp(L, [x - r * 0.2, y + 0.01, 0.44 + r * 0.32], [r * 0.25, r * 0.3, r * 0.15], "#FFFFFF", "lum", undefined, sq.tete, 1.1); };
/** Les voisins : trente têtes différentes, tirées d'une graine. */
const PEAUX = ["#F2C49C", "#E8B088", "#C88A5C", "#8E5C3C", "#F4D0B0", "#A8703F"], POILS = ["#2A1C18", "#6A3E22", "#C8923C", "#B8542E", "#8A8C94", "#3A2A20", "#E8D8B0"], HAUTS = ["#E8604C", "#F2B43A", "#4AA87A", "#4A86D8", "#B86AC8", "#F08AB0", "#3AB0B8", "#8AB84A", "#E88A3A", "#6A6AD8"], BAS = ["#6A86C8", "#C89A5E", "#8A6AB0", "#5AA08A", "#D8745E"], COUPES = ["court", "carre", "petard", "long", "queue", "couettes", "afro", "boucles", "meche", "degrade", "couronne", "chignon"] as const, TENUES = ["pull", "tshirt", "chemise", "hoodie", "robe", "salopette", "veste"] as const;
export const voisin = (i: number): Style => ({ peau: PEAUX[(i * 5 + 1) % 6], poil: POILS[(i * 3 + (i >> 2)) % 7], coupe: COUPES[(i * 7 + 2) % 12], tenue: TENUES[(i * 5 + (i >> 1)) % 7], haut: HAUTS[(i * 3 + (i >> 3)) % 10], c2: "#FFF4E0", bas: BAS[(i * 2 + 1) % 5], pied: ["#4A3A34", "#F2EEE6", "#8A4A3A"][i % 3], iris: ["#4A3420", "#4A7A5A", "#4A6A9A"][i % 3], acc: i % 5 === 1 ? ["lunettes"] : i % 7 === 3 ? ["casquette"] : [], c3: HAUTS[(i * 3 + 4) % 10] });
export const echV = (i: number): number => (i % 6 === 4 ? 0.68 : i % 9 === 2 ? 1.06 : 0.9 + 0.1 * alea(i * 3));
export { EB, EF, EL, EM, ES, mainDe };
