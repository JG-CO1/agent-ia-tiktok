/** « Le chat à la cravate » (cravate) — les personnages : Jade (13 ans, doudoune violette), M. Albert, la dame de l'accueil, Marcel, quelques résidents et passants. PUR. */
import { acteur, F, type ActeurM, type Face, type Style } from "../atelier/persos";
import { bx, cy, pq, type ListeO } from "../atelier/dessin";
import { dit, t, type Donnees } from "../atelier/temps";
import { borne, debout, mel, mixM, tr, type M4, type Pose, type V3 } from "../fleurs/poses";
import { assisSur, flechit, mixP, plante, respire, saisir, squelette, suit, trajet } from "../physique/mouvement";
import { nuance } from "../atelier/decors";
import { cravate } from "./chat";
import { gens } from "./gens";
import { ALBERT, BONHOMME, DEUX_JADE, E, EA, ED, EJ, EM, H, JADE_A, JADE_RUE, JADE_TIL, MARCEL_PART, PI, RY_A, TBL, TROTTOIR, YP, cas, fen, k01, solRue } from "./histoire";
import { texPhoto } from "./toile";

type Sq = ReturnType<typeof squelette>;
type O = Partial<ActeurM> & { rx?: number };
const JADE: Style = { peau: "#D8A078", poil: "#3A2218", coupe: "queue", tenue: "veste", haut: "#7B46C8", bas: "#33406A", pied: "#F2EEE6", c2: "#FFC24A", c3: "#FFC24A", mhaut: "lisse", iris: "#6A4424" };
const JADE_IN: Style = { ...JADE, tenue: "pull", haut: "#8A5AD8", c2: "#FFC24A", mhaut: "laine", pied: "#F2E2C8" };
const VIEUX: Style = { peau: "#F2C8A6", poil: "#F6F4F0", coupe: "couronne", tenue: "chemise", haut: "#F2EAD8", bas: "#6A6258", pied: "#7A4A34", c2: "#D8D0C0", iris: "#4A7AA8" };
const DAME_S: Style = { peau: "#A86E4A", poil: "#241814", coupe: "chignon", tenue: "blouse", haut: "#3AA6A0", bas: "#F2F2EE", pied: "#FFFFFF", c2: "#FFFFFF", c3: "#E8503A", acc: ["boucles"], iris: "#3A2418" };
const MARCEL_S: Style = { peau: "#E8B48E", poil: "#DCD8D0", coupe: "couronne", tenue: "costume", haut: "#3E4E7A", bas: "#36446A", pied: "#4A2E20", c2: "#FFFFFF", mhaut: "tissu", iris: "#5A7A4A" };
export const loc = (p: V3, ry: number, v: V3): V3 => [p[0] + v[0] * Math.cos(ry) + v[2] * Math.sin(ry), p[1] + v[1], p[2] - v[0] * Math.sin(ry) + v[2] * Math.cos(ry)];
const cligne = (f: Face, T: number, g: number, non = false): Face => (!non && f.yeux !== "ferme" && f.yeux !== "joie" && (T * 0.31 + g) % 1 < 0.035 ? { ...f, yeux: "ferme" } : f);
const deb = (p: V3, ry: number, ech: number, T: number, g: number, o: Partial<Pose> = {}, fort = 0): Pose => plante(p, ry, ech, respire({ ...debout(T, g), ...o }, T, g, fort));

/** Doudoune : boudins cousus, col jaune. */
function doudoune(L: ListeO, sq: Sq): void {
  const c = JADE.haut, c1 = "#9158DE", T0 = sq.torse, B = (p: V3, s: V3, k: string, M: M4, f: "lisse" | "tissu" = "lisse") => bx(L, p, s, k, f, undefined, M, undefined, false);
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) B([s * 0.285, 0.14 + i * 0.225, 0], [0.42, 0.205, 0.6], i % 2 ? c : c1, T0);
  B([0, 0.98, -0.06], [0.66, 0.2, 0.52], c1, T0); B([0, 1.01, 0.03], [0.5, 0.17, 0.46], "#FFC24A", T0, "tissu");
  for (const [b, k] of [[sq.brasG, sq.coudeG], [sq.brasD, sq.coudeD]] as Array<[M4, M4]>) { for (let i = 0; i < 2; i++) B([0, -i * 0.22, 0], [0.47, 0.205, 0.48], i % 2 ? c : c1, b); for (let i = 0; i < 2; i++) B([0, -0.06 - i * 0.18, 0], [0.45, 0.17, 0.46], i % 2 ? c : c1, k); }
}
/** Gilet de laine à gros boutons, ouvert sur la chemise. */
function cardigan(L: ListeO, sq: Sq, c = "#B4583A"): void {
  const T0 = sq.torse, d = nuance(c, 0.84), B = (p: V3, s: V3, k: string, M: M4, r?: V3) => bx(L, p, s, k, "laine", r, M, undefined, false);
  B([0, 0.5, -0.27], [1.06, 1.0, 0.12], c, T0); for (const s of [-1, 1]) { B([s * 0.36, 0.48, 0.0], [0.38, 1.02, 0.62], c, T0); B([s * 0.2, 0.44, 0.31], [0.09, 0.96, 0.05], d, T0, [0, 0, s * -0.1]); B([s * 0.36, 0.2, 0.32], [0.24, 0.24, 0.04], d, T0); }
  B([0, 0.02, 0], [1.08, 0.12, 0.64], d, T0); for (let i = 0; i < 3; i++) cy(L, [0.2, 0.2 + i * 0.22, 0.345], [0.075, 0.03, 0.075], "#F2D8A0", "bois", [PI / 2, 0, 0], T0, undefined, false);
  for (const [b, k] of [[sq.brasG, sq.coudeG], [sq.brasD, sq.coudeD]] as Array<[M4, M4]>) { B([0, -0.14, 0], [0.42, 0.52, 0.44], c, b); B([0, -0.12, 0], [0.4, 0.36, 0.42], c, k); B([0, -0.32, 0], [0.42, 0.08, 0.44], d, k); }
}
/** La cravate bleue à pois, sur un humain. */
const cravateH = (L: ListeO, sq: Sq, T: number, e = 1.05, l = 0.62): void => { cravate(L, sq.torse, [0, 0.9, 0.35], { e, l, bal: [0.05, 0.03 * Math.sin(T * 1.7)] }); };

export const jade = (p: V3, ry: number, pose: Pose, face: Face, T: number, o: O & { dedans?: boolean; non?: boolean; cravate?: boolean } = {}): ActeurM => {
  const { dedans, non, cravate: cr, plus, ...r } = o;
  return acteur("jade", p, ry, EJ, pose, dedans ? JADE_IN : JADE, cligne({ ...face, traits: [...(face.traits ?? []), "joues"] }, T, 0.2, non), { ...r, plus: (L, sq, tt) => { if (!dedans) doudoune(L, sq); if (cr) cravate(L, sq.torse, [0, 0.86, dedans ? 0.35 : 0.37], { e: 0.95, l: 0.6, bal: [0.06, 0.05 * Math.sin(T * 3)] }); plus?.(L, sq, tt); } });
};
const albert = (p: V3, ry: number, pose: Pose, face: Face, T: number, o: O & { non?: boolean; age?: number } = {}): ActeurM => {
  const { non, age, plus, ...r } = o, a = age ?? 5, st: Style = a >= 5 ? VIEUX : { ...VIEUX, poil: CHEV_A[a], coupe: a < 2 ? "meche" : a < 4 ? "court" : "couronne", haut: ["#F2EAD8", "#D8E2EE", "#F2EAD8", "#EDE0C8", "#F2EAD8"][a], bas: ["#4A5A7A", "#6A5A44", "#4A4A54", "#5A5248", "#6A6258"][a] };
  return acteur("albert", p, ry, EA, pose, st, cligne({ ...face, traits: [...(face.traits ?? []), "moustache", ...(a >= 3 ? ["rides" as const] : []), ...(a >= 4 ? ["lunettes" as const] : [])] }, T, 0.41, non), { ...r, plus: (L, sq, tt) => { cardigan(L, sq, a >= 5 ? "#B4583A" : ["#3E8A6A", "#D8963A", "#8A4A6A", "#4A6A9A", "#B4583A"][a]); for (const s of [-1, 1]) { bx(L, [s * 0.1, 0.242, 0.43], [0.2, 0.085, 0.08], st.poil, "laine", [0, 0, s * -0.2], sq.tete, undefined, false); bx(L, [s * 0.215, 0.212, 0.425], [0.1, 0.06, 0.07], nuance(st.poil, 0.94), "laine", [0, 0, s * -0.5], sq.tete, undefined, false); } plus?.(L, sq, tt); } });
};
const CHEV_A = ["#6A3E22", "#5E3A26", "#7A6250", "#A89C90", "#DCD8D2"], CHEV_M = ["#1E1814", "#2A221E", "#5A524C", "#8E8882", "#C4C0BA"];
const marcel = (p: V3, ry: number, pose: Pose, face: Face, T: number, o: O & { age?: number; cr?: boolean; non?: boolean } = {}): ActeurM => {
  const { age, cr, non, plus, ...r } = o, a = age ?? 5, st: Style = a >= 5 ? MARCEL_S : { ...MARCEL_S, poil: CHEV_M[a], coupe: a < 2 ? "boucles" : a < 3 ? "court" : "couronne", haut: ["#5A6E9E", "#6A4E3A", "#3E4E7A", "#4A4A5A", "#3E4E7A"][a], bas: ["#4A5A84", "#5A4230", "#36446A", "#3E3E4C", "#36446A"][a] };
  return acteur("marcel", p, ry, EM, pose, st, cligne({ ...face, traits: [...(face.traits ?? []), "joues", ...(a >= 3 ? ["rides" as const] : [])] }, T, 0.77, non), { ...r, plus: (L, sq, tt) => { if (cr !== false) cravateH(L, sq, T); plus?.(L, sq, tt); } });
};
const dame = (p: V3, ry: number, pose: Pose, face: Face, T: number, o: O = {}): ActeurM => { const { plus, ...r } = o; return acteur("dame", p, ry, ED, pose, DAME_S, cligne({ ...face, traits: ["cils", ...(face.traits ?? [])] }, T, 0.63), { ...r, plus: (L, sq, tt) => { bx(L, [0.3, 0.66, 0.33], [0.26, 0.16, 0.02], "#FFFFFF", "papier", undefined, sq.torse, undefined, false); for (const s of [-1, 1]) for (const [x, y, z, l] of [[0.2, 1.0, 0.36, 0.36], [0.32, 1.12, 0.22, 0.2]]) bx(L, [s * x, y, 0.02], [0.07, l, 0.07], "#8A5A34", "bois", [0, 0, s * -z], sq.tete, undefined, false); bx(L, [0, 0.9, 0.05], [0.94, 0.07, 0.86], "#E8503A", "tissu", undefined, sq.tete, undefined, false); plus?.(L, sq, tt); } }); };

/** Tremblement léger des vieilles mains. */
const tremble = (T: number, a = 0.012): V3 => [a * Math.sin(T * 31), a * Math.sin(T * 27 + 1), a * Math.sin(T * 23 + 2)];
/** Albert à la table : mains posées au bord de l'échiquier, ou vers un point. */
export const A_ASSISE = 0.52;
const bordA: { g: V3; d: V3 } = { g: [-1.0, YP + 0.08, -1.24], d: [-1.0, YP + 0.08, -0.34] };
function albertAssis(T: number, o: { tete?: [number, number, number]; torse?: number; g?: V3; d?: V3; k?: number; kg?: number } = {}): Pose {
  const b = assisSur(T, A_ASSISE, EA, 0.4), q = tremble(T), pl = (v: V3): V3 => [v[0] + q[0], v[1] + q[1], v[2] + q[2]];
  const base: Pose = { ...b, torse: (o.torse ?? 0.2) + 0.012 * Math.sin(T * 1.6), tete: o.tete ?? [0, 0.12, 0] };
  const p0 = saisir(ALBERT, RY_A, EA, base, { g: pl(bordA.g), d: pl(bordA.d) });
  return saisir(ALBERT, RY_A, EA, saisir(ALBERT, RY_A, EA, p0, { d: o.d ? pl(o.d) : undefined }, o.k ?? 1), { g: o.g ? pl(o.g) : undefined }, o.kg ?? o.k ?? 1);
}
/** Jade, assise à table, de face. */
const J_ASSISE = 0.62;
function jadeAssise(T: number, o: { tete?: [number, number, number]; torse?: number; g?: V3; d?: V3; k?: number } = {}): Pose {
  const base: Pose = { ...assisSur(T, J_ASSISE, EJ, 0.2), torse: (o.torse ?? 0.1) + 0.014 * Math.sin(T * 1.8), tete: o.tete ?? [0, 0.1, 0] };
  const p0 = saisir(JADE_A, 0, EJ, base, { g: [JADE_A[0] + 0.42, YP + 0.08, -1.44], d: [JADE_A[0] - 0.42, YP + 0.08, -1.44] });
  return saisir(JADE_A, 0, EJ, p0, { g: o.g, d: o.d }, o.k ?? 1);
}

// ------------------------------------------------------------------ Figurants
const GENS: Style[] = [
  { peau: "#C88A60", poil: "#1E1614", coupe: "long", tenue: "manteau", haut: "#B84A6A", bas: "#2E2A3A", pied: "#3A2A24", c2: "#8E2E4E", c3: "#F2E6D0", acc: ["echarpe"] },
  { peau: "#F0C8A4", poil: "#8A5A2A", coupe: "court", tenue: "manteau", haut: "#2E7A6A", bas: "#33364A", pied: "#2A2A30", c2: "#1E5A4C", c3: "#E8A03A", acc: ["bonnet"] },
  { peau: "#8E5E40", poil: "#1E1614", coupe: "tresses", tenue: "veste", haut: "#E8803A", bas: "#4A5A8A", pied: "#F2EEE6", c2: "#FFD27A", mhaut: "tissu" },
];
const RUES: Array<{ pts: Array<[number, number]>; v: number; dec: number; ech: number; n: number }> = [
  { pts: [[-16, -5.4], [15, -5.5]], v: 1.6, dec: 9, ech: 0.98, n: 0 }, { pts: [[15, -4.7], [-16, -4.6]], v: 1.4, dec: 3, ech: 1, n: 1 }, { pts: [[16, 7.2], [-22, 7.2]], v: 1.5, dec: 14, ech: 0.8, n: 2 },
];
function passants(T: number, n: number[] = [0, 1, 2]): ActeurM[] {
  return n.map((i) => { const q = RUES[i], l = Math.abs(q.pts[1][0] - q.pts[0][0]), P = l / q.v + 1, k = Math.floor((T + q.dec) / P), m = suit(trajet(k % 2 ? [...q.pts].reverse() : q.pts, 0, q.v), T + q.dec - k * P, q.ech, () => TROTTOIR); return acteur(`passant${i}`, m.p, m.ry, q.ech, m.pose, GENS[q.n], F("normal", "doux", "sourire"), { figurant: true }); });
}
/** Résidents de la maison de retraite, au fond. */
const RESID: Style[] = [
  { peau: "#EDBE96", poil: "#E6E2DC", coupe: "chignon", tenue: "robe", haut: "#B86A9A", bas: "#B86A9A", pied: "#8A5A6A", c2: "#F2D8E4", c3: "#F2D8E4", jupe: "#B86A9A", acc: ["lunettes"] },
  { peau: "#7E5238", poil: "#D8D4CC", coupe: "couronne", tenue: "pull", haut: "#4A7AB0", bas: "#5A544C", pied: "#4A3A30", c2: "#F2EAD8" },
];
const resident = (i: number, p: V3, ry: number, T: number, h = 0.46): ActeurM => acteur(`resident${i}`, p, ry, 0.94, { ...assisSur(T, h, 0.94, i * 2), tete: [0.25 * Math.sin(T * 0.7 + i), 0.08, 0] }, RESID[i], cligne(F("normal", "doux", "sourire", [0, 0], ["rides"]), T, 0.3 * i), { figurant: true, posture: "assis", etat: { fond: true } });

/** Coups de la partie de cinquante ans : âge 0…5 et vivacité du dernier coup. */
export function ageA(d: Donnees, T: number): number { const c = E(d).coups; let a = 0; for (const x of c) if (T >= x) a++; return a; }
/** Places dans l'infini. */
export const INF_A: V3 = [-1.62, 0, -0.55], INF_M: V3 = [1.62, 0, -0.55], RY_I = 1.05;

export const acteurs = (d: Donnees, T: number): ActeurM[] => [...roles(d, T), ...gens(d, T)];
function roles(d: Donnees, T: number): ActeurM[] {
  const pl = H.seg(d, T), e = E(d), c = e.c(pl), u = T - c;
  switch (pl) {
    case "miroir": {
      // la tête qui dépasse de la porte du salon, bouche ouverte
      const p: V3 = [-0.92, 0, 5.12], ry = PI - 0.18, k = k01(T, e.serre - 0.1, e.serre + 0.12), sort = 1 - k01(T, 0.02, 0.42); // elle passe la tête par la porte dès l'image 0
      const ps = saisir(p, ry, EJ, flechit(p, ry, EJ, deb(p, ry, EJ, T, 0, { torse: 0.14 + 0.03 * k + 0.1 * sort, roulis: -0.2 * sort, tete: [0.02 * Math.sin(T * 3), 0.0 - 0.06 * k, 0.12] }), 0.17), { d: [-0.56, 1.3, 4.92] });
      return [jade(p, ry, ps, F("grand", "haut", "o", [0.1, 0.2]), T, { dedans: true, ouv: 2, non: true, etat: { saisit: ["porte"] } })];
    }
    case "sort": {
      const p: V3 = [0.42, 0, -0.62], ps = saisir(p, 0, EJ, flechit(p, 0, EJ, deb(p, 0, EJ, T, 0, { torse: 0.16, tete: [-0.12, 0.2, 0.1] }), 0.12), { g: [0.86, 1.5, -0.12] });
      return [jade(p, 0, ps, F("grand", "haut", "o", [-0.3, 0.5]), T, { dedans: true, ouv: 1, non: true, etat: { saisit: ["mur", "cadre"] } })];
    }
    case "jure": {
      const p: V3 = [0.42, 0, -0.62], k = k01(T, e.jure + 0.05, e.jure + 0.3), ps = saisir(p, 0, EJ, deb(p, 0, EJ, T, 0, { torse: 0.1, tete: [0.02, -0.02 + 0.1 * Math.sin(u * 7) * (1 - k01(T, c + 0.6, c + 0.9)), 0.05] }), { g: [0.86, 1.6, -0.12], d: [mel(0.05, 0.12, k), mel(1.0, 1.42, k), mel(-0.4, -0.02, k)] });
      return [jade(p, 0, ps, F("grand", "haut", u > 0.75 ? "pince" : "o", [0, 0]), T, { dedans: true, ouv: 0, non: true, etat: { saisit: ["mur", "cadre"] } })];
    }
    case "refuge": {
      const p: V3 = [-1.05, 0, 0.42], ry = 1.15, k = k01(T, c + 1.1, c + 1.6), ps = saisir(p, ry, EJ, deb(p, ry, EJ, T, 0, { torse: 0.06, tete: [0.28 + 0.1 * Math.sin(T * 1.3), -0.02, 0.1] }), { g: [mel(-0.62, -0.36, k), mel(1.3, 1.86, k), mel(0.35, 0.16, k)] });
      return [jade(p, ry, ps, F("normal", "doux", "sourire", [0.6, 0]), T, { etat: { saisit: ["cage"] } })];
    }
    case "rien": {
      if (T < e.rien) return [];
      // Jade, à côté, sur le canapé : rien à dire non plus
      const p: V3 = [-1.1, 0, 0.18]; return [jade(p, 0.12, { ...assisSur(T, 0.5, EJ, 0.3), tete: [0.35, 0.05, 0.05], torse: -0.1, bg: [-0.5, 0.1, -0.7], bd: [-0.5, 0.1, -0.7] }, F("bas", "plat", "ferme", [0.7, 0.2]), T, { dedans: true, posture: "assis" })];
    }
    case "pile": return [];
    case "reveillon": { const m = suit(JADE_RUE(d), T, EJ, solRue, { amp: 0.8 }), q = m.pose; return [...passants(T, [0, 1]), jade(m.p, m.ry, { ...q, torse: 0.24, tete: [0.2, -0.16, 0], bg: mixM(q.bg, [-1.0, 0.35, -1.5], 0.75), bd: mixM(q.bd, [-1.0, 0.35, -1.5], 0.75) }, F("grand", "haut", "pince", [0.2, 0]), T)]; }
    case "bonhomme": {
      // elle jaillit de derrière le bonhomme de neige
      const k = k01(T, e.jaillit, e.jaillit + 0.28), p: V3 = [BONHOMME[0] - 0.66, TROTTOIR, BONHOMME[2] + 0.98], ry = PI - 0.05;
      const ps0 = flechit(p, ry, EJ, deb(p, ry, EJ, T, 0, { torse: -0.02, roulis: -0.26 * k, tete: [0.12 - 0.28 * k01(T, e.jaillit + 0.5, e.jaillit + 1.2), 0.05, 0.08 * k] }), mel(0.55, 0.18, k)), ps = saisir(p, ry, EJ, ps0, { g: [BONHOMME[0] - 0.8, 1.35, BONHOMME[2] + 0.52], d: [BONHOMME[0] - 0.3, 1.5, BONHOMME[2] + 0.5] }, k);
      return [...passants(T, [2]), jade(p, ry, ps, F("grand", "haut", "pince", [mel(-0.4, 0.4, k01(T, e.jaillit + 0.5, e.jaillit + 1.3)), 0.2]), T, { non: true, etat: { saisit: ["bonhomme", "~neige"] } })];
    }
    case "bouton": case "tranquille": {
      const p: V3 = [BONHOMME[0] - 0.1, TROTTOIR, BONHOMME[2] + 0.88], ry = PI - 0.3, h = k01(T, e.appuie, e.appuie + 0.2) * (1 - 0.6 * k01(T, e.appuie + 0.7, e.appuie + 1.2));
      const ps = saisir(p, ry, EJ, flechit(p, ry, EJ, deb(p, ry, EJ, T, 0, { roulis: -0.24, torse: 0.05 - 0.05 * h, tete: [-0.22, -0.02 - 0.08 * h, -0.1] }), mel(0.2, 0.08, h)), { g: [BONHOMME[0] - 0.55, 1.4, BONHOMME[2] + 0.45], d: [BONHOMME[0] + 0.45, 1.5, BONHOMME[2] + 0.45] });
      return [...passants(T, pl === "bouton" ? [2] : []), jade(p, ry, ps, F("grand", h > 0.3 ? "haut" : "inquiet", h > 0.3 ? "o" : "pince", [0.3, 0.1]), T, { ouv: h > 0.3 ? 1 : 0, non: true, etat: { saisit: ["bonhomme", "~neige"] } })];
    }
    case "tilleuls": {
      const m = suit(JADE_TIL(d), T, EJ, () => TROTTOIR, { regard: [0, 5.4, -10] }), k = k01(T, e.enseigne - 0.2, e.enseigne + 0.25);
      return [jade(m.p, m.ry, { ...m.pose, tete: [m.pose.tete?.[0] ?? 0, mel(0, m.pose.tete?.[1] ?? 0, k), 0] }, F("grand", "haut", k > 0.5 ? "o" : "ferme", [0.2, -0.3 * k]), T, { ouv: k > 0.5 ? 1 : 0 })];
    }
    case "accueil": {
      const p: V3 = [0.75, 0, -1.95], ry = -0.22, n = Math.sin(PI * borne((T - e.bonsoir - 0.5) / 0.6)), ps = saisir(p, ry, ED, deb(p, ry, ED, T, 1, { torse: 0.2 + 0.05 * n, tete: [-0.12, 0.12 + 0.14 * n, 0.1] }), { g: [1.25, 1.72, -1.2], d: [0.15, 1.72, -1.2] });
      return [resident(0, [-3.35, 0, -3.35], 0.5, T), dame(p, ry, ps, F("normal", "doux", "sourire", [-0.25, 0.4]), T, { ouv: dit(d, T, 3, 7, 9) })];
    }
    case "couloir": {
      const p: V3 = [-7.3, 0, 6.0], ry = PI / 2 + 0.1, ps = saisir(p, ry, EJ, deb(p, ry, EJ, T, 0, { torse: 0.14, roulis: 0.2, tete: [0, 0.02, 0.1] }), {});
      return [jade(p, ry, ps, F("grand", "haut", "o"), T, { ouv: 1 }), resident(1, [-9.4, 0, 4.4], 0.5, T)];
    }
    case "seul": {
      const main = k01(T, c + 1.2, c + 1.7) * (1 - k01(T, c + 2.3, c + 2.8)), l = k01(T, c + 2.4, c + 2.9);
      return [albert(ALBERT, RY_A, albertAssis(T, { torse: 0.2, tete: [mel(0.05, 0.12, l), mel(0.34, 0.1, l), 0], d: [cas(2, 4)[0], YP + 0.34, cas(2, 4)[2]], k: main }), F(l > 0.5 ? "normal" : "bas", "triste", "ferme", [0, mel(0.4, 0, l)]), T, { posture: "assis" })];
    }
    case "assoit": {
      const k = k01(T, e.saute + 0.25, e.saute + 0.6);
      return [albert(ALBERT, RY_A, albertAssis(T, { torse: mel(0.22, 0.12, k), tete: [mel(0.05, 0.05, k), mel(0.34, -0.02, k), 0] }), F(k > 0.4 ? "normal" : "bas", "doux", k > 0.6 ? "sourire" : "ferme", [0.1 * k, 0.3 * (1 - k)]), T, { posture: "assis" })];
    }
    case "joue": return [albert(ALBERT, RY_A, albertAssis(T, { torse: 0.12, tete: [0.05, 0.22, 0] }), F("bas", "haut", "doux", [0.1, 0.5]), T, { posture: "assis" })];
    case "retard": {
      const k = k01(T, e.leveYeux, e.leveYeux + 0.35), rit = k01(T, c + 1.0, c + 1.3);
      return [albert(ALBERT, RY_A, albertAssis(T, { torse: 0.12, tete: [mel(0.05, 0.28, k), mel(0.42, 0.02, k), 0.05 * k] }), F(k < 0.4 ? "bas" : rit > 0.5 ? "plisse" : "normal", "doux", "sourire", [0.1, mel(0.5, 0, k)]), T, { posture: "assis", non: true, ouv: dit(d, T, 5, 0, 3) })];
    }
    case "quoi": {
      const k = k01(T, t5(d) - 0.05, t5(d) + 0.12), p: V3 = [1.05, 0, 4.12], ry = PI - 0.1;
      const ps = saisir(p, ry, EJ, deb(p, ry, EJ, T, 0, { torse: 0.1 - 0.1 * k, roulis: -0.06, tete: [0.1, -0.06 * k, mel(0.06, 0.16, k)] }), { g: [0.6, 1.5, 3.62] });
      return [jade(p, ry, ps, F("grand", k > 0.5 ? "haut" : "inquiet", "o", [0.1, 0]), T, { ouv: dit(d, T, 5, 4, 5), non: true, etat: { saisit: ["mur", "cadre", "porte"] } })];
    }
    case "dame": {
      // la dame a rejoint Jade ; elle tient la photo des deux amis
      const p: V3 = [0.72, 0, 4.95], ry = PI - 0.2, pj: V3 = [1.86, 0, 4.7], rj = PI + 0.5, h = 0.05 * k01(T, e.photo, e.photo + 0.4), cp = loc(p, ry, [0.12, 1.42 + h, 0.7]);
      const ps = saisir(p, ry, ED, deb(p, ry, ED, T, 1, { torse: 0.04, tete: [mel(-0.32, -0.12, k01(T, e.photo, e.photo + 0.4)), 0.12, -0.06] }), { g: loc(cp, ry, [0.4, -0.12, 0.0]), d: loc(cp, ry, [-0.4, -0.12, 0.0]) });
      const pj1 = deb(pj, rj, EJ, T, 0, { torse: 0.06, tete: [0.12, 0.2, 0.06], bg: [-0.2, 0.1, -0.5], bd: [-0.3, 0.1, -0.6] });
      return [dame(p, ry, ps, F("normal", "triste", "doux", [-0.2, 0.1]), T, { ouv: dit(d, T, 6, 0, 4), plus: (L) => { const M = tr(null, cp, [-0.3, ry, 0], 1, "YXZ"); bx(L, [0, 0, -0.02], [0.86, 0.7, 0.05], "#8A5A34", "bois", undefined, M, undefined, false); pq(L, [0, 0, 0.012], [0.74, 0.58], texPhoto(0), { M }); }, etat: { touche: ["jade"] } }),
        jade(pj, rj, pj1, F("bas", "triste", "ferme", [0.4, 0.4]), T, { etat: { touche: ["dame"] } })];
    }
    case "cinquante": case "parti": {
      const a = ageA(d, T), cs = e.coups, i = a - 1, der = i >= 0 ? cs[i] : -9, g = fen(T, der - 0.02, der + 0.06, der + 0.16, der + 0.34), pro = cs[a] ?? 1e9, va = k01(T, pro - 0.3, pro - 0.04) * (a < cs.length ? 1 : 0), main = Math.max(va, g), tour = a % 2; // ils jouent chacun leur tour
      const pose = (p: V3, ry: number, ech: number, joue: number, s: number, as: number): Pose => { const b: Pose = { ...assisSur(T, as, ech, s), torse: mel(0.02, 0.22, a / 5) + 0.05 * joue, tete: [s * 0.1, 0.12 + 0.12 * joue, 0] }, q: V3 = [p[0] * 0.36, 1.3, p[2] - 0.25]; const p0 = saisir(p, ry, ech, b, { g: loc(p, ry, [0.3, 1.3, 0.78]), d: loc(p, ry, [-0.3, 1.3, 0.78]) }); return saisir(p, ry, ech, p0, s > 0 ? { d: q } : { g: q }, joue); };
      const fin = pl === "parti", tr1 = k01(T, c + 0.5, c + 1.1);
      const fA = fin ? F("normal", "triste", "triste", [0.2, mel(0.1, 0.5, tr1)], [], tr1 > 0.9 ? 1 : 0) : F(a % 2 ? "joie" : "normal", "doux", "sourire", [0.1, 0.2]);
      const A = albert(INF_A, RY_I, fin ? { ...pose(INF_A, RY_I, EA, 0, 1, A_ASSISE), torse: 0.26 + 0.05 * tr1, tete: [0.0, mel(0.0, 0.3, tr1), 0] } : pose(INF_A, RY_I, EA, tour === 0 ? main : 0, 1, A_ASSISE), fA, T, { posture: "assis", age: a, non: true, etat: { apparait: true } as ActeurM["etat"] });
      if (fin) return [A];
      return [A, marcel(INF_M, -RY_I, pose(INF_M, -RY_I, EM, tour === 1 ? main : 0, -1, A_ASSISE), F(a % 2 ? "normal" : "joie", "doux", "sourire", [-0.1, 0.2]), T, { posture: "assis", age: a, non: true, etat: { apparait: true } as ActeurM["etat"] })];
    }
    case "chaton": {
      const p: V3 = [1.12, 0, -0.95], b: Pose = { ...assisSur(T, 0.52, EM, 1), torse: 0.06, tete: [0.05, 0.22, 0] }, ps = saisir(p, -1.12, EM, b, { g: [0.62, YP + 0.08, -0.36], d: [0.62, YP + 0.08, -1.26] });
      return [albert(ALBERT, RY_A, albertAssis(T, { torse: 0.16, tete: [0.05, 0.2, 0] }), F("normal", "doux", "sourire"), T, { posture: "assis" }), marcel(p, -1.12, ps, F("normal", "doux", "sourire", [0, 0.3]), T, { posture: "assis" })];
    }
    case "patate": return [albert(ALBERT, RY_A, albertAssis(T, { torse: 0.12, tete: [0.05, 0.1, 0] }), F("normal", "doux", "sourire"), T, { posture: "assis" })];
    case "vu": {
      // Marcel noue la même cravate au miroir, se retourne, et part
      const p0: V3 = [0.05, 0, 2.6], k = k01(T, c + 0.75, c + 0.95), s = Math.sin(T * 8.5) * (1 - k), to = k01(T, e.partir - 0.5, e.partir), ry = mel(PI, 0.44, to);
      if (T < e.partir) { const K = loc(p0, PI, [0, 1.92, 0.42]), g = k01(T, c + 1.0, c + 1.3) * (1 - to), ps = saisir(p0, ry, EM, deb(p0, ry, EM, T, 0, { torse: 0.02, tete: [mel(0.03 * s, 0.42, g), mel(0.08, 0.1, k), 0] }), { g: loc(K, PI, [0.1, mel(-0.1, -0.42, k) - 0.03 * s, 0.1]), d: loc(K, PI, [-0.1, 0.02 + 0.03 * s, 0.1]) }, 1 - k01(T, e.partir - 0.6, e.partir - 0.35)); return [marcel(p0, ry, ps, F("normal", "doux", "sourire", [0.5 * g, 0.2]), T, { non: true, etat: { glisse: to > 0.001 } })]; }
      const m = suit(MARCEL_PART(d), T, EM, undefined, { amp: 0.5 }), w = fen(T, e.partir + 0.1, e.partir + 0.35, e.partir + 0.75, e.partir + 1.0);
      return [marcel(m.p, m.ry, { ...m.pose, bg: mixM(m.pose.bg, [-2.2, 0.2 + 0.2 * Math.sin(T * 12), -0.7], w), tete: [0.75 * w, 0, 0] }, F("normal", "doux", "sourire"), T)];
    }
    case "revenu": case "tiroir": return [];
    case "chaise": {
      const k = k01(T, e.poseCh, e.poseCh + 0.55), w = k01(T, e.leveTete, e.leveTete + 0.35);
      const pa = albertAssis(T, { torse: 0.12, tete: [mel(0.1, 0.5, k01(T, e.chaise + 0.1, e.chaise + 0.55)), mel(0.3, -0.05, w), 0] });
      return [albert(ALBERT, RY_A, pa, F("normal", "haut", "doux", [0.4, 0]), T, { posture: "assis" }), jadeChaise(d, T, k)];
    }
    case "joues": {
      const k = k01(T, e.leveTete, e.leveTete + 0.4), b = k01(T, e.tuJoues - 0.1, e.tuJoues + 0.2);
      return [albert(ALBERT, RY_A, albertAssis(T, { torse: 0.1, tete: [mel(0.2, 0.92, k), mel(0.3, 0.0 - 0.05 * b, k), -0.08 * b], d: [-0.36, YP + 0.4, -0.5], k: 0.8 * b }), F("normal", b > 0.4 ? "haut" : "doux", "sourire", [mel(0, 0.2, k), 0]), T, { posture: "assis", ouv: dit(d, T, 9, 12, 14), non: true })];
    }
    case "deux": { const m = suit(DEUX_JADE(d), T, EJ, () => TROTTOIR, { amp: 0.9 }); return [...passants(T, [0]), jade(m.p, m.ry, { ...m.pose, tete: [0.5, 0.06, 0] }, F("joie", "doux", "rire", [0.3, 0.3]), T, { cravate: true, ouv: 1 })]; }
    case "perds": {
      const k = k01(T, e.tombe + 0.15, e.tombe + 0.45), jo: V3 = [JADE_A[0] + 0.46, 1.98, -1.62], jp: V3 = [JADE_A[0] - 0.46, 1.98, -1.62];
      return [albert(ALBERT, RY_A, albertAssis(T, { torse: 0.06, tete: [-0.45, -0.05 + 0.05 * Math.sin(T * 13) * k, 0], }), F(k > 0.4 ? "joie" : "normal", "doux", "rire", [-0.2, 0]), T, { posture: "assis", ouv: k > 0.4 ? 2 : 1 }),
        jade(JADE_A, 0, jadeAssise(T, { torse: mel(0.12, 0.22, k), tete: [0.12 * Math.sin((T - e.tombe) * 9) * k, mel(0.26, 0.02, k), 0.05], g: jo, d: jp, k }), F(k > 0.4 ? "grand" : "bas", k > 0.4 ? "triste" : "inquiet", k > 0.4 ? "force" : "pince", [0, 0.4 * (1 - k)]), T, { posture: "assis", cravate: true, non: true, etat: { touche: ["jade"] } })];
    }
    case "laisse": {
      const pr = k01(T, e.gagne, e.gagne + 0.3), le = k01(T, e.bras, e.bras + 0.28), sec = le * 0.12 * Math.sin((T - e.bras) * 15) * (1 - k01(T, e.bras + 0.9, e.bras + 1.4));
      const prend: V3 = [cas(4, 3)[0] - 0.08, YP + 0.5, cas(4, 3)[2]], base = albertAssis(T, { torse: mel(0.16, 0.24, pr), tete: [mel(0.05, 0.0, pr), mel(0.3, 0.34, pr), 0], d: prend, k: pr });
      const leve: Pose = { ...base, torse: -0.08, tete: [0.02, -0.12, 0.04 * Math.sin(T * 12)], bg: [-2.75 + sec, 0.32, -0.3], bd: [-2.75 - sec, 0.32, -0.3] };
      return [albert(ALBERT, RY_A, mixP(base, leve, le), F(le > 0.3 ? "joie" : pr > 0.3 ? "grand" : "bas", le > 0.3 ? "haut" : "doux", le > 0.3 ? "rire" : pr > 0.3 ? "o" : "ferme", [0.1, 0.3 * (1 - pr)]), T, { posture: "assis", ouv: le > 0.3 ? 2 : pr > 0.3 ? 1 : 0, non: true }),
        jade(JADE_A, 0, jadeAssise(T, { torse: 0.04, tete: [mel(0.55, -0.4, le), mel(0.1, -0.05, le), 0.06] }), F(le > 0.4 ? "joie" : "grand", "haut", le > 0.4 ? "rire" : "sourire", [0.4 * (1 - le), 0.1]), T, { posture: "assis", cravate: true, ouv: le > 0.4 ? 1 : 0, non: true })];
    }
    case "question": return [
      albert(ALBERT, RY_A, albertAssis(T, { torse: 0.12, tete: [0.2, 0.02, 0] }), F("joie", "doux", "sourire", [0.2, 0]), T, { posture: "assis" }),
      jade(JADE_A, 0, jadeAssise(T, { torse: 0.06, tete: [0.5, 0.05, 0.08] }), F("joie", "doux", "sourire", [0.3, 0]), T, { posture: "assis", cravate: true })];
  }
}
const t5 = (d: Donnees) => t(d, 5, 4);
/** Jade apporte une chaise, la pose, s'assoit. */
export const CH_J0: V3 = [-0.2, 0, -2.42];
function jadeChaise(d: Donnees, T: number, k: number): ActeurM {
  const e = E(d), ass = jadeAssise(T, { tete: [0, 0.1, 0] });
  if (T < e.poseCh) {
    // debout devant la chaise, elle la tire sous elle, une main sur le dossier
    const p: V3 = JADE_A, w = k01(T, e.chaise, e.chaise + 0.3), ps = deb(p, 0, EJ, T, 0, { torse: 0.04 + 0.1 * w, tete: [mel(0.1, -0.45, w), 0.2, 0], bd: mixM([-0.1, 0.06, -0.2], [0.55, 0.2, -0.2], w), bg: mixM([-0.1, 0.06, -0.2], [0.5, 0.2, -0.2], w) });
    return jade(p, 0, ps, F("grand", "inquiet", "pince", [0, 0.3]), T, { etat: { saisit: ["chaise", "dossier"] } });
  }
  const dbt = deb(JADE_A, 0, EJ, T, 0, { torse: 0.14, tete: [-0.45, 0.2, 0], bd: [0.55, 0.2, -0.2], bg: [0.5, 0.2, -0.2] });
  return jade(JADE_A, 0, mixP(dbt, ass, k), F("grand", "inquiet", "doux", [0, 0.1]), T, { posture: k > 0.9 ? "assis" : undefined, etat: { glisse: true, saisit: ["chaise", "dossier"] } });
}
