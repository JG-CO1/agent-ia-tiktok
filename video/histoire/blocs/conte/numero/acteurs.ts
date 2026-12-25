/** « Règle n°33 » (regle-numero) — les gens : Inès (qui raconte), Zoé, les élèves, la dame du service. Chaque geste part d'un mot ; LE geste (`pousse`) est le même à tous les âges. PUR. */
import { acteur, F, paume, type ActeurM, type Face, type Style } from "../atelier/persos";
import { debout, mixM, pt, tr, type Mb, type Pose } from "../fleurs/poses";
import { assisSur, mixP, plante, regarde, respire, saisir, squelette, suit } from "../physique/mouvement";
import { AGES, BANC, E, MINI, EI, EZ, H, J_DAME, J_GARCON, J_OUBLI, J_PART_I, J_PART_Z, J_RUE, J_RUE2, J_VIENT, PI, TB, TEMPS_MAIN, XB, XC, ZSENS, ageDe, alea, borne, fen, k01, lisse, mel, parle, place, poignee, pousse, t, type Age, type Donnees, type V3 } from "./histoire";
import { DAME, H_TAB, PAN, siege } from "./lieux";
import { louche, photo, signesInes, signesZoe, telephone } from "./objets";

// ------------------------------------------------------------------ Styles
const INES: Style = { peau: "#D39A70", poil: "#17151C", coupe: "court", iris: "#4A2E1C", tenue: "veste", haut: "#4A78B8", bas: "#3A3F58", pied: "#F0506A", c2: "#FFF6E2", semelle: "#FFFFFF", mhaut: "tissu" };
const ZOE: Style = { peau: "#F6CDA8", poil: "#F6BE3C", coupe: "boucles", iris: "#3E8A5A", tenue: "pull", haut: "#2FA866", bas: "#F2E3C4", pied: "#7A4FD0", c2: "#2FA866", c3: "#FFFFFF", semelle: "#FFFFFF" };
type O = Partial<ActeurM> & { rx?: number };
const ines = (p: V3, ry: number, pose: Pose, face: Face, o: O = {}, ech = EI): ActeurM => { const { plus, ...r } = o; return acteur("ines", p, ry, ech, pose, INES, face, { ...r, plus: (L, sq, T) => { signesInes(L, sq); plus?.(L, sq, T); } }); };
const zoe = (p: V3, ry: number, pose: Pose, face: Face, o: O = {}, ech = EZ): ActeurM => { const { plus, ...r } = o; return acteur("zoe", p, ry, ech, pose, ZOE, { ...face, traits: [...(face.traits ?? []), "taches"] }, { ...r, plus: (L, sq, T) => { signesZoe(L, sq, r.ouv ? 1 : face.bouche === "rire" ? 2 : 0); plus?.(L, sq, T); } }); };
const deb = (p: V3, ry: number, ech: number, T: number, g = 0, o: Partial<Pose> = {}): Pose => plante(p, ry, ech, respire({ ...debout(T, g), ...o }, T, g));
const LV = (d: Donnees, T: number, q: "ines" | "zoe") => { const v = parle(d, T, q); return { ouv: v, parle: v > 0 }; };
/** Deux mains qui se rejoignent devant la poitrine : `k` = 0 écartées, 1 jointes (repère monde). */
const mains = (p: V3, ry: number, y: number, k: number, av = 0.5): { g: V3; d: V3 } => { const e = mel(0.34, 0.15, k), s = Math.sin(ry), c = Math.cos(ry); return { g: [p[0] + s * av + c * e, y, p[2] + c * av - s * e], d: [p[0] + s * av - c * e, y, p[2] + c * av + s * e] }; };
/** Applaudir : un aller 0,25 s, un retour 0,25 s. */
const tape = (T: number, t0: number, g = 0): number => (T < t0 ? 0 : 0.5 - 0.5 * Math.cos((2 * PI * (T - t0)) / (0.5 + 0.06 * g)));
/** Téléphone tenu dans la main gauche. */
const tel = (o: V3 = [-0.02, 0.02, 0.1], r: V3 = [-0.75, 0, 0]): O["plus"] => (L, sq) => telephone(L, tr(paume(sq, "g", o), [0, 0, 0], r));

// ------------------------------------------------------------------ À LA table (six ans, neuf ans, treize ans, et maintenant)
/** Regarder la table sans cacher son visage : l'œil descend, la tête à peine. */
const leve = (r: [number, number, number]): [number, number, number] => [0.78 * r[0], Math.min(0.2, 0.42 * r[1]), r[2]];
/** Une main posée au bord de LA table : côté (−1 Inès, +1 Zoé), av = vers nous ou vers le fond. */
const BORD = (c: 1 | -1, av: 1 | -1): V3 => [c * 0.5, TB.h + 0.1, av > 0 ? 0.2 : -0.62];
/** Zoé à table ; `u` = secondes depuis le début du geste (négatif : pas encore ; très grand : fini). */
function zoeTable(T: number, age: Age, u: number, face: Face, o: O & { reg?: V3; kr?: number; torse?: number; hausse?: number; g?: V3; d?: V3; kd?: number; kg?: number } = {}): ActeurM {
  const q = place(1, age), { ez: e, h } = AGES[age], G = pousse(u), { reg, kr, torse, hausse = 0, g, d, kd = 1, kg = 1, ...r } = o, R = leve(regarde(q.p, q.ry, e, reg ?? [-AGES[age].x, 1.7 * (e / EZ) + 0.2, 0.1], kr ?? 0.8));
  let pose: Pose = { ...assisSur(T, h, e, 1), tete: R }; pose = { ...pose, torse: (pose.torse ?? 0) + G.pen + (torse ?? 0) };
  pose = saisir(q.p, q.ry, e, pose, { g: BORD(1, 1), d: BORD(1, -1) });
  if (hausse) pose = { ...pose, bg: mixM(pose.bg, [-0.5, 0.75, -1.5], hausse), bd: mixM(pose.bd, [-0.5, 0.75, -1.5], hausse), tete: [R[0], R[1], 0.2 * hausse] }; if (g) pose = saisir(q.p, q.ry, e, pose, { g }, kg); if (d) pose = saisir(q.p, q.ry, e, pose, { d }, kd);
  if (G.k > 0) pose = saisir(q.p, q.ry, e, pose, { d: G.h }, G.k);
  return zoe(q.p, q.ry, pose, face, { ...r, posture: "assis", etat: { touche: ["chaise", "table", "dossier"], saisit: ["table"], ...(r.etat ?? {}) } }, e);
}
function inesTable(T: number, age: Age, face: Face, o: O & { reg?: V3; kr?: number; torse?: number; g?: V3; d?: V3; kg?: number; kd?: number } = {}): ActeurM {
  const q = place(-1, age), { ei: e, h } = AGES[age], { reg, kr, torse, g, d, kg = 1, kd = 1, ...r } = o, R = leve(regarde(q.p, q.ry, e, reg ?? [AGES[age].x, 1.7 * (e / EI) + 0.2, 0.1], kr ?? 0.8));
  let pose: Pose = { ...assisSur(T, h, e, 0), tete: R }; pose = { ...pose, torse: (pose.torse ?? 0) + (torse ?? 0) };
  pose = saisir(q.p, q.ry, e, pose, { g: BORD(-1, -1), d: BORD(-1, 1) }); if (g) pose = saisir(q.p, q.ry, e, pose, { g }, kg); if (d) pose = saisir(q.p, q.ry, e, pose, { d }, kd);
  return ines(q.p, q.ry, pose, face, { ...r, posture: "assis", etat: { touche: ["chaise", "table", "dossier"], saisit: ["table"], ...(r.etat ?? {}) } }, e);
}
/** Les trois âges, pour l'effet : les mêmes gestes, le même instant (fantômes dessinés en transparence par Decor.tsx). */
export function fantomes(d: Donnees, T: number): Array<{ age: Age; a: ActeurM[] }> { const u = T - E(d).p; return ([6, 9] as const).map((age) => ({ age, a: [inesTable(T, age, F("joie", "haut", "rire"), { reg: [0, 1.1, -0.3], kr: 0.5 }), zoeTable(T, age, u, F("normal", "haut", "rire"), { reg: [-0.4, 1.3, -0.2], kr: 0.7 })] })); }

// ------------------------------------------------------------------ Les élèves, la dame du service, les passants (figurants)
const HAB: Style[] = [
  { peau: "#E8B48C", poil: "#A8602E", coupe: "meche", tenue: "hoodie", haut: "#F0705A", bas: "#3A4A6A", pied: "#F2EEE6", c2: "#FFD8C8" },
  { peau: "#8A5A3C", poil: "#1E1614", coupe: "tresses", tenue: "tshirt", haut: "#F7C531", bas: "#4A5A8A", pied: "#FFFFFF", c2: "#FFF3C8" },
  { peau: "#F0C8A4", poil: "#5A3A24", coupe: "queue", tenue: "salopette", haut: "#FFFFFF", bas: "#4FB8C8", pied: "#F0506A", c2: "#FFE0E8" },
  { peau: "#C98F63", poil: "#17151C", coupe: "degrade", tenue: "tshirt", haut: "#4F8AD8", bas: "#5A4A3A", pied: "#FF9A4A", c2: "#CFE8FF" },
  { peau: "#F2C49C", poil: "#C8452F", coupe: "couettes", tenue: "hoodie", haut: "#A98BFF", bas: "#3E4A6A", pied: "#FFFFFF", c2: "#E8DCFF" },
  { peau: "#6E4630", poil: "#1A1210", coupe: "afro", tenue: "pull", haut: "#54B8A4", bas: "#2E3A4A", pied: "#F7C531", c2: "#CFF0E8" },
];
const HOMME: Style = { peau: "#E8B48C", poil: "#6A4A30", coupe: "court", iris: "#3E8A5A", tenue: "chemise", haut: "#F0803A", bas: "#3A4A6A", pied: "#4A2E20", c2: "#FFE0C0" };
const FEMME: Style = { peau: "#8A5A3C", poil: "#1E1614", coupe: "chignon", iris: "#3A2418", tenue: "manteau", haut: "#C83A6A", bas: "#4A3A5A", pied: "#5A2A4A", c2: "#F8C8DC", c3: "#5A2A5A", mhaut: "laine" };
const CUISTOT: Style = { peau: "#E0A880", poil: "#8A8A90", coupe: "chignon", iris: "#4A6A8A", tenue: "tablier", haut: "#4FA8C8", bas: "#4A4A5A", pied: "#FFFFFF", c2: "#FFFFFF", acc: ["toque"] };
const FIG = { figurant: true } as const;
export const ELEVES: Array<{ k: number; s: 1 | -1; r: 0 | 1 }> = [{ k: 0, s: -1, r: 0 }, { k: 0, s: 1, r: 1 }, { k: 1, s: -1, r: 1 }, { k: 1, s: 1, r: 0 }, { k: 2, s: -1, r: 1 }, { k: 2, s: 1, r: 0 }, { k: 3, s: -1, r: 0 }, { k: 3, s: 1, r: 1 }, { k: 4, s: -1, r: 1 }, { k: 4, s: 1, r: 0 }];
/** Ils mangent ; `tour` 0..1 : tous se retournent vers la table du milieu. */
function eleves(T: number, tour: number, ech: number, ids = ELEVES.map((_, i) => i).slice(1)): ActeurM[] {
  return ids.map((i) => { const q = ELEVES[i], m = siege(q.k, q.s, q.r), k = lisse(borne(tour * 1.6 - 0.6 * alea(i * 3))), R = regarde(m.p, m.ry, ech, [0, 1.5, -0.3], 1, 1.1), c = 0.5 - 0.5 * Math.cos(T * 2.4 + i * 1.7), base = assisSur(T, H_TAB, ech, i);
    const pose: Pose = { ...base, torse: (base.torse ?? 0) + 0.1 * c * (1 - k), tete: [mel(0.2 * Math.sin(T * 0.9 + i), R[0], k), mel(0.12 + 0.1 * c, R[1], k), 0], bd: mixM(base.bd, [-1.25, 0.05, -1.35], c * (1 - k)) as Mb };
    return acteur(`el${i}`, m.p, m.ry, ech, pose, HAB[i % 6], k > 0.5 ? F("grand", "haut", "sourire") : F(i % 2 ? "normal" : "joie", "doux", i % 3 ? "sourire" : "doux"), { ...FIG, posture: "assis", etat: { touche: ["chaise", "table des élèves", "dossier"], fond: true } }); });
}
function dame(d: Donnees, T: number): ActeurM {
  const pl = H.seg(d, T);
  if (pl === "midi" || pl === "fond") { const m = suit(J_DAME(d), T, 0.98, undefined, { amp: 0.6 }); return acteur("dame", m.p, m.ry, 0.98, saisir(m.p, m.ry, 0.98, { ...m.pose, tete: [0.7, 0, 0] }, { g: [m.p[0] - 0.52, 1.24, m.p[2] + 0.24], d: [m.p[0] - 0.52, 1.24, m.p[2] - 0.24] }), CUISTOT, F("normal", "doux", "sourire"), { ...FIG, etat: { saisit: ["chariot"], fond: true } }); }
  const s = 0.5 - 0.5 * Math.cos(T * 2.2), base = deb(DAME, 0.35, 0.98, T, 3, { tete: [0.35, 0.05, 0] }), pose = saisir(DAME, 0.35, 0.98, base, { d: [DAME[0] - 0.35 + 0.3 * s, 1.72 + 0.15 * s, DAME[2] + 0.62] });
  return acteur("dame", DAME, 0.35, 0.98, pose, CUISTOT, T > E(d).c("question") ? F("joie", "doux", "rire") : F("normal", "doux", "sourire"), { ...FIG, etat: { fond: true }, plus: (L, sq) => louche(L, tr(paume(sq, "d", [0, -0.02, 0.08]), [0, 0, 0], [0.2, 0, 0])) });
}
/** Les élèves dans la cour, au fond, deux par deux. */
const COUR: Array<{ p: V3; ry: number }> = [{ p: [-4.2, 0, -2.4], ry: 1.1 }, { p: [-2.8, 0, -2.6], ry: -1.0 }, { p: [3.3, 0, -2.9], ry: 1.0 }, { p: [4.4, 0, -2.7], ry: -1.1 }, { p: [6.6, 0, -1.6], ry: 1.0 }, { p: [7.6, 0, -1.8], ry: -1.0 }, { p: [XC - 2.8, 0, -2.7], ry: 1.1 }, { p: [XC - 1.4, 0, -2.9], ry: -1.0 }, { p: [XC + 1.3, 0, -3.1], ry: 0.9 }, { p: [10.1, 0, -4.0], ry: 0.9 }, { p: [11.6, 0, -4.1], ry: -0.9 }, { p: [-0.4, 0, -4.75], ry: 0.9 }, { p: [1.05, 0, -4.85], ry: -0.9 }];
export const PAIRES: Array<[string, string]> = [["fc0", "fc1"], ["fc2", "fc3"], ["fc4", "fc5"], ["fc6", "fc7"], ["fc9", "fc10"], ["fc11", "fc12"]];
const foule = (T: number, ids: number[], vu = 0): ActeurM[] => ids.map((i) => { const q = COUR[i], e = 0.8 + 0.06 * alea(i), rit = Math.sin(T * 1.6 + i * 2); return acteur(`fc${i}`, q.p, q.ry, e, deb(q.p, q.ry, e, T, i, { tete: [mel(-0.15 * Math.sign(q.ry), -0.85 * q.ry, vu), 0.05 * rit * (1 - vu), 0.08 * rit * (1 - vu)], bd: [-0.5 - 0.3 * rit, 0.15, -0.9] }), HAB[(i * 5 + 1) % 6], vu > 0.4 ? F("grand", "haut", "o") : F(i % 2 ? "joie" : "normal", "haut", i % 2 ? "rire" : "sourire"), { ...FIG, etat: { fond: true } }); });
const passants = (d: Donnees, T: number, j: "a" | "b"): ActeurM[] => [0, 1].map((k) => { const J = (j === "a" ? J_RUE : J_RUE2)(d), m = suit(J, T, 1, undefined, { amp: 0.8 }), dz = k ? -0.12 : 0.1, dx = k ? -1.35 : 0; return acteur(`pa${k}`, [m.p[0] + dx * (j === "a" ? 1 : -1), 0, m.p[2] + dz], m.ry, 0.96, m.pose, k ? FEMME : HOMME, F("normal", "doux", "sourire"), { ...FIG, etat: { fond: true, glisse: true } }); });

// ------------------------------------------------------------------ Le jeu
const XA = 1.12, XM = 0.74;
/** La poignée de main secrète : les deux corps, face à face, têtes un peu tournées vers nous. */
function duo(T: number, u: number, c: V3, ens: boolean, ri: number): ActeurM[] {
  const fait = (s: 1 | -1): ActeurM => {
    const e = s < 0 ? EI : EZ, p: V3 = [c[0] + s * XM, 0, c[2]], ry = -s * 1.24, q = poignee(u, s), w = (v: V3): V3 => [c[0] + v[0], v[1], c[2] + v[2]], on = s < 0 || ens ? 1 : 0;
    const base = deb(p, ry, e, T, s, { torse: 0.06 - 0.14 * ri, tete: [s * 0.55, 0.02 - 0.16 * ri, s * 0.07 * Math.sin(T * 7) * ri] }), k = on * k01(T, -9, -8) * (1 - ri), sain = saisir(p, ry, e, base, s < 0 ? { g: w(q.a), d: w(q.b) } : { d: w(q.a), g: w(q.b) }, k);
    const f = ri > 0.4 ? F("joie", "haut", "rire") : F("normal", "haut", "rire"), o: O = { etat: { touche: ["ines", "zoe"] } };
    return s < 0 ? ines(p, ry, sain, f, o) : zoe(p, ry, sain, f, o);
  };
  return [fait(-1), fait(1)];
}

/** Les deux miniatures, posées hors du film : visages larges, tout le reste au second plan. */
function pose200(d: Donnees, T: number): ActeurM[] {
  if (T < 201.5) {
    const pi: V3 = [-0.58, 0, 0.95], pz: V3 = [0.72, 0, 0.1], bi = deb(pi, 0.42, EI, 0, 0, { torse: -0.08, tete: [-0.05, -0.06, -0.08] }), bz = deb(pz, -0.35, EZ, 0, 1, { torse: -0.02, tete: [0.12, -0.03, 0.2] });
    return [ines(pi, 0.42, { ...bi, bg: [0.1, 0.12, -0.2], bd: [-0.1, 0.3, -0.4] }, F("grand", "haut", "o")), zoe(pz, -0.35, bz, F("normal", "haut", "doux")), ...foule(0.3, [0, 3], 0)];
  }
  const p: V3 = [-0.3, 0, -1.42], base = assisSur(0, AGES[13].h, EI, 0);
  return [ines(p, 0.12, saisir(p, 0.12, EI, { ...base, torse: 0.02, tete: [0.12, 0.05, -0.05] }, { g: [p[0] + 0.42, TB.h + 0.1, -0.78], d: [p[0] - 0.3, TB.h + 0.1, -0.78] }), F("grand", "triste", "o", [0, 0], [], 1), { posture: "assis" }), ...eleves(0.4, 0, 0.84, [2, 3, 4, 5]), dame(d, 1)];
}
function calcul(d: Donnees, T: number): ActeurM[] {
  if (T >= MINI) return pose200(d, T);
  const pl = H.seg(d, T), e = E(d), u = T - e.c(pl);
  switch (pl) {
    // ---- 0. T'ES QUI ?
    case "claque": case "polie": case "prenom": {
      const pi: V3 = [-XA, 0, 0.1], pz: V3 = [XA, 0, 0.1], rec = 0.1 * k01(T, 0, 0.16) * (1 - k01(T, 0.5, 0.9)), a = k01(T, e.tend, e.tend + 0.3), cl = fen(T, e.cligne, e.cligne + 0.05, e.cligne + 0.17, e.cligne + 0.26), pe = k01(T, e.penche, e.penche + 0.3);
      const ri = regarde(pi, 0.62, EI, [pz[0], 2.0, pz[2]], 0.75), haut = 1 - k01(T, 0.42, 0.75), rg = regarde(pi, 0.62, EI, [-0.5, 3.0, 1.3], 0.7), rz = regarde(pz, -0.4, EZ, [pi[0], 2.0, pi[2] + 0.9], 0.5), rh = regarde(pz, -0.4, EZ, [0.2, 2.9, 1.6], 0.55);
      const app = 1 - k01(T, 0.0, 0.26), bi = deb(pi, 0.62, EI, T, 0, { torse: 0.05 - 2.0 * rec, tete: [mel(ri[0], rg[0], haut), mel(ri[1] + 0.02, rg[1], haut), 0] });
      const poI = saisir(pi, 0.62, EI, bi, { g: [pi[0] + 0.5, 1.12, pi[2] + 0.72], d: [pi[0] + mel(0.06, 0.24, app), mel(1.12, 1.28, app), pi[2] + mel(0.86, 0.88, app)] });
      const cou = pl === "polie" ? k01(T, e.c("polie") + 0.02, e.c("polie") + 0.32) : 0, bz = deb(pz, -0.4, EZ, T, 1, { torse: 0.04 - 1.6 * rec + 0.14 * a, tete: [mel(rz[0], rh[0], haut), mel(rz[1], rh[1], haut), 0.27 * pe * (1 - 0.5 * a)] });
      const q: V3 = [pz[0] - 0.74 + 0.06 * Math.sin((T - e.c("polie")) * 9), 1.62, pz[2] + 0.32], poZ = saisir(pz, -0.4, EZ, saisir(pz, -0.4, EZ, bz, { d: q }, cou), { d: [pz[0] - 0.92, 1.3, pz[2] + 0.42] }, a);
      return [ines(pi, 0.62, poI, T < 0.75 ? F("grand", "haut", "o") : F("grand", "inquiet", pl === "prenom" ? "triste" : "o"), { plus: tel() }), zoe(pz, -0.4, poZ, cl > 0.4 ? F("ferme", "haut", "doux") : T < e.penche ? F("grand", "haut", "o") : F("normal", "haut", pl === "claque" ? "doux" : "sourire")), ...foule(T, [0, 1, 11, 12], k01(T, 0.1, 0.35))];
    }
    // ---- 1. LA RÈGLE
    case "panneau": {
      const p: V3 = [PAN[0] - 1.75, 0, 0.2], mo = k01(T, t(d, 1, 1), t(d, 1, 2)), base = deb(p, 0.1, EI, T, 0, { tete: [0.42 * mo * (1 - k01(T, t(d, 1, 4), t(d, 1, 4) + 0.3)), -0.02, 0.03 * Math.sin(T * 1.6)], bd: [0.02, 0.12, -0.35] });
      return [ines(p, 0.1, saisir(p, 0.1, EI, base, { g: [PAN[0] - 0.98, 1.42, 0.42] }, mo), F("normal", "haut", "doux"), { ...LV(d, T, "ines"), etat: { saisit: ["panneau"] } }), ...passants(d, T, "a")];
    }
    case "ciel": case "eteint": {
      const pf: V3 = [-1.15, 0, 0.1], m = suit(J_OUBLI(d), T, 1.02, undefined, { amp: 0.9 }), on = T < e.eteint, av = k01(T, e.eteint + 0.05, e.eteint + 0.3), va = T > e.tourneDos - 0.13, rf = regarde(pf, 0.75, 0.98, [m.p[0], 2.3, m.p[2]], 0.75), w = k01(T, e.tourneDos + 0.25, e.tourneDos + 0.6);
      const bh = va ? m.pose : deb([1.15, 0, 0.1], -0.75, 1.02, T, 1, { tete: [mel(-0.1, 0.35, av), mel(0, 0.02, av), 0.12 * av] }), gest = 0.5 + 0.5 * Math.sin(T * 6), bf = deb(pf, 0.75, 0.98, T, 0, { tete: rf });
      const pof = saisir(pf, 0.75, 0.98, saisir(pf, 0.75, 0.98, bf, { d: [pf[0] + 0.3, 1.35 + 0.12 * gest, pf[2] + 0.75] }, 1 - av), { g: [pf[0] + 0.8, 1.75, pf[2] + 0.1] }, w);
      return [acteur("femme", pf, 0.75, 0.98, pof, FEMME, on ? F("joie", "haut", "rire") : F("grand", w > 0.4 ? "triste" : "haut", w > 0.4 ? "triste" : "o"), {}), acteur("homme", va ? m.p : [1.15, 0, 0.1], va ? m.ry : -0.75, 1.02, bh, HOMME, on ? F("joie", "haut", "rire") : F("normal", "plat", "ferme"), {})];
    }
    // ---- 2. DEPUIS LE CP : trois âges, la même table, le même geste
    case "six": case "neuf": case "desserts": {
      const age = ageDe(pl), p0 = pl === "six" ? e.p6 : pl === "neuf" ? e.p9 : e.p13, w = T - p0, G = pousse(w), D: V3 = [G.d[0], G.d[1] + 0.12, G.d[2]], ri = k01(w, 0.75, 1.1);
      return [inesTable(T, age, ri > 0.4 ? F("joie", "haut", "rire") : F("grand", "haut", "sourire"), { reg: [mel(D[0], 1, ri), mel(D[1], 1.6, ri), D[2]], kr: 0.75, torse: 0.08 * (1 - ri) }), zoeTable(T, age, w, ri > 0.4 ? F("joie", "haut", "rire") : F("normal", "haut", "sourire"), { reg: [mel(D[0], -1, ri), mel(D[1], 1.6, ri), D[2]], kr: 0.75 }), ...eleves(T, 0, age === 6 ? 0.62 : age === 9 ? 0.74 : 0.84), dame(d, T)];
    }
    case "place": {
      const m = suit(J_GARCON(d), T, 0.86, undefined, { amp: 0.7 }), va = T > e.non + 0.42, no = 0.32 * Math.sin((T - e.non) * 11) * fen(T, e.non, e.non + 0.1, e.non + 0.6, e.non + 0.8), base = deb([-1.5, 0, -1.6], 0.45, 0.86, T, 4, { tete: [0.1, 0.12, 0] });
      const g = acteur("garcon", va ? m.p : [-1.5, 0, -1.6], va ? m.ry : 0.45, 0.86, va ? m.pose : saisir([-1.5, 0, -1.6], 0.45, 0.86, base, { g: [-1.1, 1.4, -1.0] }, 1 - k01(T, e.non + 0.2, e.non + 0.5)), HAB[3], T > e.non + 0.15 ? F("normal", "inquiet", "pince") : F("normal", "haut", "sourire"), { etat: { fond: true, touche: ["dossier", "chaise"] }, figurant: true });
      return [zoeTable(T, 13, -9, F("normal", "colere", "sourire"), { reg: [-1.6, 1.95, 0.3 + 3.2 * no], kr: 0.75, torse: 0.12, d: [0.1, 1.32 + 0.05 * Math.sin(T * 9), -0.5] }), g, ...eleves(T, 0, 0.84, [1, 2, 3, 4, 5, 8, 9]), dame(d, T)];
    }
    case "chanson": {
      const b = Math.sin(T * 7.4), pi: V3 = [-0.78, 0, 0.1], pz: V3 = [0.78, 0, 0.1], f = (s: 1 | -1): Pose => deb(s < 0 ? pi : pz, -s * 0.2, s < 0 ? EI : EZ, T, 0, { roulis: 0.09 * b, tete: [-s * 0.2, -0.1, 0.12 * b], bg: s > 0 ? [-0.5 - 0.3 * b, 1.1, -1.1] : [-0.15, 0.1, -0.5], bd: s < 0 ? [-0.5 + 0.3 * b, 1.1, -1.1] : [-0.15, 0.1, -0.5] });
      return [ines(pi, 0.2, f(-1), F("joie", "haut", "rire"), { ouv: Math.sin(T * 13) > 0 ? 2 : 1, etat: { touche: ["zoe"] } }), zoe(pz, -0.2, f(1), F("joie", "haut", "rire"), { ouv: Math.sin(T * 13 + 0.6) > 0 ? 2 : 1, etat: { touche: ["ines"] } }), ...foule(T, [11, 12])];
    }
    case "secrete": return [...duo(T, T - e.main0, [0, 0, 0.1], true, k01(T, e.main0 + 5 * TEMPS_MAIN + 0.02, e.fc(pl))), ...foule(T, [11, 12])];
    // ---- 3. POUR UN FEUTRE
    case "duel": case "feutre": {
      const pi: V3 = [-1.12, 0, 0.1], pz: V3 = [1.12, 0, 0.1], mi = suit(J_PART_I(d), T, EI, undefined, { amp: 1.15 }), mz = suit(J_PART_Z(d), T, EZ, undefined, { amp: 1.15 }), vi = T > e.tombe - 0.48, vz = T > e.tombe - 0.38, ki = k01(T, e.tombe - 0.48, e.tombe - 0.18), kz = k01(T, e.tombe - 0.38, e.tombe - 0.08), tr1 = 0.012 * Math.sin(T * 31), av = k01(T, e.c("duel") + 0.1, e.c("duel") + 0.6);
      const f = (s: 1 | -1, p: V3): Pose => { const ec = s < 0 ? EI : EZ, b = deb(p, -s * 0.7, ec, T, s, { torse: 0.12 + 0.16 * av + tr1, tete: [-s * 0.45, -0.04 - 0.1 * av, 0] }); return { ...b, bg: [0.25, 0.55, -1.5], bd: [0.25, 0.55, -1.5] }; };
      return [ines(vi ? mi.p : pi, vi ? mi.ry : 0.7, vi ? mixP(f(-1, pi), { ...mi.pose, tete: [0, 0.06, 0] }, ki) : f(-1, pi), F("normal", "colere", "force"), {}), zoe(vz ? mz.p : pz, vz ? mz.ry : -0.7, vz ? mixP(f(1, pz), { ...mz.pose, tete: [0, 0.06, 0] }, kz) : f(1, pz), F("normal", "colere", "force"), {}), ...foule(T, [11, 12], 1)];
    }
    // ---- 4. LA NUIT
    case "ecran": return [];
    case "nuit": {
      const p: V3 = [0, 0, -0.9], h1 = fen(T, t(d, 4, 0) + 0.15, t(d, 4, 0) + 0.45, t(d, 4, 1) + 0.05, t(d, 4, 1) + 0.3), h2 = fen(T, t(d, 4, 1) + 0.38, t(d, 4, 1) + 0.66, t(d, 4, 2), t(d, 4, 2) + 0.2), ap = k01(T, e.appuie - 0.12, e.appuie + 0.16), k = Math.max(0.62 * h1, 0.72 * h2, ap), base = assisSur(T, 0.5, EI);
      const pose = saisir(p, 0, EI, { ...base, torse: 0.16, tete: [0.03 * Math.sin(T * 2), 0.26, 0] }, { g: [0.2, 1.04, -0.12], d: [mel(-0.36, 0.02, k), mel(1.2, 1.1, k), mel(-0.06, -0.0, k)] });
      return [ines(p, 0, pose, ap > 0.6 ? F("grand", "colere", "pince") : F("bas", "colere", k > 0.3 ? "pince" : "triste"), { posture: "assis", etat: { touche: ["matelas", "lit", "~couette"] }, plus: tel([-0.1, 0.02, 0.12], [-0.7, 0.1, 0]) })];
    }
    // ---- 5. T'ES NOUVELLE ?
    case "lendemain": case "nouvelle": case "expres": {
      const pi: V3 = [XB - 1.08, 0, 0.2], m = suit(J_VIENT(d), T, EZ, undefined, { amp: 0.95 }), fz = J_VIENT(d).pts[1], arr = T > J_VIENT(d).t1 + 0.05, pz: V3 = arr ? [fz[0], 0, fz[1]] : m.p, rz = arr ? -0.55 : m.ry, voit = k01(T, t(d, 5, 2), t(d, 5, 2) + 0.35), co = fen(T, e.coucou, e.coucou + 0.28, t(d, 5, 8), t(d, 5, 8) + 0.3), tri = k01(T, e.triste - 0.3, e.triste + 0.05), pen = k01(T, t(d, 5, 9), t(d, 5, 9) + 0.3);
      const ri = regarde(pi, 0.7, EI, [pz[0], 2.05, pz[2]], 0.8), cam = pl === "expres" ? k01(T, e.c("expres") + 0.05, e.c("expres") + 0.4) : 0, bi = deb(pi, 0.7, EI, T, 0, { torse: 0.02 - 0.05 * co + 0.06 * tri, tete: [mel(mel(-0.75, ri[0], voit), -0.45, cam), mel(0.1, -0.02, voit) + 0.16 * tri, 0], bg: [0.05, 0.1, -0.3], bd: [0.05, 0.1, -0.3] });
      const rg = regarde(pz, rz, EZ, [pi[0], 2.0, pi[2] + 0.6], 0.6), bz: Pose = arr ? deb(pz, rz, EZ, T, 1, { tete: [rg[0], rg[1], 0.18 * pen] }) : { ...m.pose, tete: [rg[0] * 0.6, 0, 0] }, wv = Math.sin((T - e.coucou) * 11.5);
      return [ines(pi, 0.7, bi, tri > 0.5 ? F("normal", "triste", "triste", [0, 0], [], 1) : voit > 0.5 ? (pl === "lendemain" ? F("grand", "haut", "doux") : F("grand", "inquiet", "o")) : F("bas", "colere", "pince"), { ...LV(d, T, "ines") }), zoe(pz, rz, saisir(pz, rz, EZ, bz, { d: [pz[0] - 0.82 + 0.1 * wv, 1.86, pz[2] - 0.1] }, co), F("normal", "haut", "sourire"), { ...LV(d, T, "zoe") }), ...foule(T, pl === "lendemain" ? [9, 10] : [10])];
    }
    // ---- 6. TOUT ESSAYÉ
    case "main": {
      const a = duo(T, T - e.seuleMain, [XC, 0, 0.2], false, 0)[0], pz: V3 = [XC + 1.05, 0, 0.1], r = regarde(pz, -0.45, EZ, [XC - 0.2, 1.6, 0.9], 0.65), rn = k01(T, e.rien - 0.05, e.rien + 0.25), J = tape(T, e.rien, 0) * k01(T, e.rien, e.rien + 0.1), Mz = mains(pz, -0.45, 1.34, J, 0.5);
      const fini = T > e.seuleMain + 5 * TEMPS_MAIN - 0.35, zb = deb(pz, -0.45, EZ, T, 1, { torse: 0.1 * (1 - rn), tete: [r[0], 0.7 * r[1], 0.15] });
      return [{ ...a, face: fini ? F("grand", "inquiet", "force") : F("grand", "haut", "rire") }, zoe(pz, -0.45, saisir(pz, -0.45, EZ, zb, Mz, rn), F("grand", "haut", rn > 0.5 ? "sourire" : "o")), ...foule(T, [6, 7, 8])];
    }
    case "photos": {
      const pi: V3 = [XC - 0.78, 0, 0.1], pz: V3 = [XC + 1.02, 0, 0.35], M: V3 = [pi[0] + 0.1, 1.13, 0.74], mo = k01(T, e.montre - 0.05, e.montre + 0.25), r = regarde(pz, -0.5, EZ, [M[0], 1.6, M[2] + 0.4], 0.65), up = k01(T, e.c("photos") - 0.05, e.c("photos") + 0.22), y = mel(0.86, M[1], up);
      const rc = regarde(pi, 0.12, EI, [pz[0], 2.0, pz[2]], 0.6), base = deb(pi, 0.12, EI, T, 0, { tete: [rc[0], rc[1] + 0.02, 0] }), q = (s: number): V3 => [M[0] + s * 0.6, y - 0.06, M[2] - 0.07 - s * 0.06];
      return [ines(pi, 0.12, saisir(pi, 0.12, EI, base, { g: q(1), d: q(-1) }), mo > 0.5 ? F("grand", "triste", "triste") : F("grand", "haut", "force"), { plus: (L) => photo(L, tr(null, [M[0], y, M[2]], [-0.08, 0.1, 0])) }), zoe(pz, -0.5, saisir(pz, -0.5, EZ, deb(pz, -0.5, EZ, T, 1, { torse: 0.1 * (1 - mo), tete: [r[0] * (1 - 0.5 * mo), mel(r[1], -0.04, mo), 0.14 * mo] }), { d: [pz[0] - 0.36, 1.36, pz[2] + 0.4] }, mo), mo > 0.5 ? F("joie", "haut", "rire") : F("grand", "haut", "o")), ...foule(T, [6, 7, 8])];
    }
    case "chante": {
      const pi: V3 = [XC - 1.16, 0, 0.35], pz: V3 = [XC + 0.92, 0, 0.45], b = Math.sin(T * 6.2), ap = k01(T, e.applaudit - 0.25, e.applaudit), fi = k01(T, t(d, 6, 20) - 0.1, t(d, 6, 20) + 0.25), base = deb(pi, 0.42, EI, T, 0, { torse: -0.08 + 0.14 * fi, roulis: 0.07 * b * (1 - fi), tete: [0.05, mel(-0.16, 0.16, fi), 0.06 * b * (1 - fi)], bg: mixM([-1.35 - 0.25 * b, 0.8, -0.4], [0.05, 0.12, -0.3], fi), bd: mixM([-1.35 + 0.25 * b, 0.8, -0.4], [0.05, 0.12, -0.3], fi) });
      const cl = (id: 0 | 1 | 2, p: V3, ry: number, ec: number): Pose => { const r = regarde(p, ry, ec, [pi[0], 2.0, pi[2]], 0.7), J = tape(T, e.applaudit + 0.05 * id, id) * ap, m = mains(p, ry, 1.5 * ec, J, 0.52 * ec); return saisir(p, ry, ec, deb(p, ry, ec, T, id, { tete: r }), m, ap); }, a1: V3 = [XC + 1.62, 0, -0.75], a2: V3 = [XC + 0.02, 0, -1.05];
      return [ines(pi, 0.42, base, fi > 0.5 ? F("normal", "triste", "pince") : F("joie", "haut", "rire"), { ouv: fi > 0.3 ? 0 : Math.sin(T * 12) > 0 ? 2 : 1 }), zoe(pz, -0.4, cl(0, pz, -0.4, EZ), F("normal", "haut", "sourire")), acteur("fc20", a1, -0.7, 0.86, cl(1, a1, -0.7, 0.86), HAB[0], F("normal", "plat", "doux"), { ...FIG }), acteur("fc21", a2, -0.35, 0.84, cl(2, a2, -0.35, 0.84), HAB[1], F("normal", "haut", "doux"), { ...FIG })];
    }
    // ---- 7. ÇA MARCHE PAS DANS L'AUTRE SENS
    case "remis": case "sens": {
      const p: V3 = [BANC[0], 0, BANC[2] + 0.02], tp = tape(T, e.tape, -1) * (1 - k01(T, e.jaillit - 0.3, e.jaillit)), lev = k01(T, e.jaillit, e.jaillit + 0.25), base = assisSur(T, 0.46, EI), r = regarde(p, 0.2, EI, [ZSENS[0], 1.9, ZSENS[2]], 0.75), tri = k01(T, e.retombe, e.retombe + 0.4);
      const pose = saisir(p, 0.2, EI, { ...base, torse: mel(0.14, -0.02, lev) + 0.1 * tri, tete: [mel(0.05, r[0], lev), mel(0.26, -0.04, lev) + 0.12 * tri, 0] }, { g: [p[0] + 0.32, 1.0, p[2] + 0.74], d: [p[0] + mel(-0.14, 0.12, tp), mel(1.12, 1.05, tp), p[2] + mel(0.76, 0.86, tp)] });
      const pz = ZSENS, rit = Math.sin(T * 9), zz = zoe(pz, 0.4, deb(pz, 0.4, EZ, T, 1, { torse: -0.05 + 0.02 * rit, tete: [0.15, -0.08 + 0.03 * rit, 0.1], bd: [-0.6, 0.2, -1.1] }), F("joie", "haut", "rire")), a1: V3 = [2.72, 0, -1.25], a2: V3 = [1.8, 0, -2.5];
      return [ines(p, 0.2, pose, tri > 0.5 ? F("normal", "triste", "triste") : lev > 0.4 ? F("grand", "haut", "sourire") : F("bas", "haut", "doux"), { posture: "assis", etat: { touche: ["banc", "dossier"] }, plus: tel([-0.1, 0.02, 0.12], [-0.7, 0.1, 0]) }), ...(pl === "sens" ? [zz, acteur("fc22", a1, -0.75, 0.86, deb(a1, -0.75, 0.86, T, 2, { tete: [0, 0.03 * rit, 0.06], bd: [-0.15, 0.12, -0.5] }), HAB[0], F("joie", "haut", "rire"), { ...FIG }), acteur("fc23", a2, 0.35, 0.84, deb(a2, 0.35, 0.84, T, 3, { tete: [0.1, -0.03 * rit, 0] }), HAB[4], F("joie", "haut", "rire"), { ...FIG })] : foule(T, [11, 12]))];
    }
    // ---- 8. TOUTE SEULE, AU FOND
    case "midi": case "fond": {
      const k = fen(T, e.poseFeutre - 0.55, e.poseFeutre - 0.1, e.poseFeutre + 0.12, e.poseFeutre + 0.5);
      return [inesTable(T, 13, F("bas", "triste", "triste"), { reg: [-0.4, 1.0, 0.4], kr: mel(0.75, 0.9, k), torse: 0.1 + 0.08 * k, d: [-0.58, 1.09 + 0.12 * (1 - k01(T, e.poseFeutre - 0.2, e.poseFeutre)), 0.24], kd: k }), ...eleves(T, 0, 0.84), dame(d, T)];
    }
    // ---- 9. UN PLATEAU
    case "plateau": {
      const p: V3 = [1.92, 0, -0.42], ry = -PI / 2 + 0.12, x = mel(1.35, 0, 1 - (1 - borne((T - e.entre) / 0.72)) ** 2.4), h = mel(0.3, 0, k01(T, e.pose - 0.4, e.pose)), P: V3 = [0.33 + x * 0.9, TB.h + h, -0.3], q: V3 = [mel(3.2, p[0], 1 - (1 - borne((T - e.entre + 0.25) / 0.8)) ** 2), 0, p[2]], la = k01(T, e.pose + 0.22, e.pose + 0.52);
      const base = deb(q, ry, EZ, T, 1, { torse: 0.1 * k01(T, e.pose - 0.4, e.pose) * (1 - 0.6 * la), tete: [0, 0.3, 0] }), pose = saisir(q, ry, EZ, base, { d: [P[0] + 0.4, P[1] + 0.1, P[2] - 0.3], g: [P[0] + 0.4, P[1] + 0.1, P[2] + 0.3] }, 1 - la), lv = k01(T, e.pose - 0.1, e.pose + 0.25);
      return [inesTable(T, 13, F(lv > 0.4 ? "grand" : "bas", lv > 0.4 ? "haut" : "triste", lv > 0.4 ? "o" : "triste"), { reg: [mel(-0.3, 0.3, lv), 1.1, -0.2], kr: 0.85, torse: 0.12 }), zoe(q, ry, pose, F("normal", "haut", "doux"), { etat: { touche: ["chaise", "table", "dossier"], saisit: ["table"], glisse: true } }), ...eleves(T, 0, 0.84, [1, 2, 3, 4, 5]), dame(d, T)];
    }
    // ---- 10. DEUX DESSERTS
    case "enface": case "saispas": case "deuxd": case "pourquoi": case "tete": {
      const as = 1 - k01(T, e.assied, e.assied + 0.4), re = k01(T, e.regardeD, e.regardeD + 0.3) * (1 - k01(T, t(d, 10, 10) - 0.05, t(d, 10, 10) + 0.25)), ha = fen(T, e.hausse, e.hausse + 0.3, e.fc("pourquoi") - 0.55, e.fc("pourquoi") - 0.25) + 0.75 * fen(T, t(d, 10, 1), t(d, 10, 1) + 0.28, t(d, 10, 4), t(d, 10, 4) + 0.3), V = LV(d, T, "zoe"), hu = k01(T, t(d, 10, 9), t(d, 10, 9) + 0.25);
      const z = zoeTable(T, 13, -9, pl === "enface" ? F("normal", "haut", "doux") : re > 0.4 ? F("bas", "haut", "doux") : F("normal", ha > 0.4 ? "inquiet" : "haut", ha > 0.4 ? "doux" : "sourire"), { ...V, reg: [mel(-1.17, 0.36, re), mel(1.95, 1.05, re), mel(0.25, -0.3, re)], kr: 0.75, torse: 0.02 + 0.2 * as, hausse: ha }), zp = as > 0.01 ? { ...z, pose: { ...z.pose, y: (z.pose.y ?? 0) + 0.16 * as } } : z;
      const zf = as > 0.01 ? { ...zp, sq: squelette(zp.p, zp.ry, zp.pose, EZ), etat: { ...zp.etat, enLair: true } } : zp, r = pl === "tete" ? k01(T, t(d, 11, 0), t(d, 11, 0) + 0.4) : 0;
      return [inesTable(T, 13, pl === "tete" ? F("normal", "triste", "doux", [0, 0], [], 1) : hu > 0.5 ? F("grand", "haut", "o") : F("grand", "inquiet", "pince"), { reg: [mel(1.17, 0.4, r), mel(1.95, 1.75, r), mel(0.1, 1.8, r)], kr: 0.8, torse: 0.04 + 0.06 * re }), zf as ActeurM, ...eleves(T, 0, 0.84), dame(d, T)];
    }
    // ---- 11. L'EFFET
    case "effet": case "zoe": {
      const w = T - e.p, G = pousse(w), D: V3 = [G.d[0], G.d[1] + 0.12, G.d[2]], voit = k01(T, e.fil1 + 0.1, e.fil1 + 0.45), ri = k01(T, e.cent, e.plein), a = k01(T, e.tendZ, e.tendZ + 0.32), V = LV(d, T, "zoe");
      return [inesTable(T, 13, ri > 0.5 ? F("joie", "haut", "rire", [0, 0], [], 1) : voit > 0.4 ? F("grand", "haut", "o") : F("grand", "triste", "doux"), { reg: [mel(D[0], 1.1, ri), mel(D[1], 1.95, ri), mel(D[2], 0.1, ri)], kr: 0.78, torse: 0.08 * (1 - ri), g: [-0.12, 1.42, -0.42], kg: k01(T, t(d, 12, 4) + 0.1, t(d, 12, 4) + 0.45) }), zoeTable(T, 13, w, voit > 0.4 ? F("grand", "haut", T > t(d, 12, 0) - 0.1 ? "rire" : "o") : F("bas", "doux", "doux"), { ...V, reg: [mel(D[0], -1.1, ri), mel(D[1], 1.95, ri), mel(D[2], 0.1, ri)], kr: 0.78, torse: 0.12 * a, d: [0.14, 1.42, -0.42], kd: a }), ...eleves(T, k01(T, e.dix, e.plein), 0.84), dame(d, T)];
    }
    case "recommence": case "debut": { const ri = k01(T, e.rire - 0.15, e.rire + 0.1); return [...duo(T, Math.min(T - e.main1, 3.3 * TEMPS_MAIN), [0, 0, 1.35], true, ri), ...eleves(T, 1, 0.84), dame(d, T)]; }
    // ---- 12. ET TOI ?
    case "abonne": {
      const p: V3 = [-1.2, 0, 0.35], k = k01(T, e.bouton - 0.1, e.bouton + 0.2), base = deb(p, 0.2, EI, T, 0, { tete: [-0.02 + 0.03 * Math.sin(T * 1.7), -0.03, 0], bd: [0.02, 0.12, -0.35] }), pz: V3 = [1.24, 0, 0.35], bz = deb(pz, -0.25, EZ, T, 1, { tete: [0.05, -0.02, 0.08 * Math.sin(T * 2.2)], bg: [0.02, 0.1, -0.3] });
      return [ines(p, 0.2, saisir(p, 0.2, EI, base, { g: [-0.5, 1.72, 0.7] }, k), F("normal", "haut", "sourire"), LV(d, T, "ines")), zoe(pz, -0.25, saisir(pz, -0.25, EZ, bz, { d: [0.54, 1.72, 0.7] }, k), F("joie", "haut", "sourire")), ...passants(d, T, "b")];
    }
    case "demain": {
      const p: V3 = [PAN[0] - 1.75, 0, 0.2], k = fen(T, e.tournePan - 0.3, e.tournePan - 0.02, e.tournePan + 0.2, e.tournePan + 0.55), base = deb(p, 0.12, EI, T, 0, { tete: [0.25 * k, -0.02, 0], bd: [0.02, 0.12, -0.35] });
      return [ines(p, 0.12, saisir(p, 0.12, EI, base, { g: [PAN[0] - 1.06, 1.6, mel(0.1, 0.4, k01(T, e.tournePan - 0.02, e.tournePan + 0.2))] }, k), F("normal", "haut", "sourire"), { ...LV(d, T, "ines"), etat: { saisit: ["panneau"] } }), ...passants(d, T, "b")];
    }
    case "question": {
      const cam: V3 = [0.1, 2.0, 7], n = fen(T, e.clin - 0.25, e.clin, e.clin + 0.4, e.clin + 0.6);
      return [inesTable(T, 13, F("normal", "haut", "sourire"), { ...LV(d, T, "ines"), reg: cam, kr: 0.92, torse: -0.02 }), zoeTable(T, 13, -9, F("normal", "haut", "rire"), { reg: [mel(cam[0], -1.2, 0.5 * n), 2.0, cam[2]], kr: 0.92, torse: -0.02 }), ...eleves(T, 0.2, 0.84), dame(d, T)];
    }
  }
  return [];
}

// ------------------------------------------------------------------ Mémoire
const mem = new WeakMap<Donnees, Map<number, ActeurM[]>>();
export function acteurs(d: Donnees, T: number): ActeurM[] { let m = mem.get(d); if (!m) mem.set(d, (m = new Map())); const k = Math.round(T * 1e4); let a = m.get(k); if (!a) { if (m.size > 40) m.clear(); m.set(k, (a = calcul(d, T))); } return a; }
export const unDe = (d: Donnees, id: string, T: number): ActeurM | undefined => acteurs(d, T).find((x) => x.id === id);
/** Centre de la tête de quelqu'un ; sa poitrine (là où les fils s'accrochent). */
export const teteDe = (d: Donnees, id: string, T: number): V3 | undefined => { const a = unDe(d, id, T); return a ? pt(a.sq.tete, [0, 0.4, 0]) : undefined; };
export const poitrine = (d: Donnees, id: string, T: number): V3 | undefined => { const a = unDe(d, id, T); return a ? pt(a.sq.torse, [0, 0.56, 0.31]) : undefined; };
