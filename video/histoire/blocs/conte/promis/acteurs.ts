/**
 * « Règle n°21 » (promis) — qui est là, ce qu'il fait, ce qu'il ressent, plan par plan. Le regard part AVANT le geste ; la bouche ne bouge que si le
 * personnage parle à l'image (papa, le coiffeur, le vieux voisin). Le poignet DROIT de Lina porte la promesse à la copine, le GAUCHE le vieux fil de papa. PUR.
 */
import { ASSISE, nuance } from "../atelier/decors";
import { bx, cy, sp, tube, type ListeO } from "../atelier/dessin";
import { acteur, F, type ActeurM, type Face, type Style } from "../atelier/persos";
import { G, PI, alea, borne, fen, k01, lisse, mel, mixM, pt, sursaut, tr, type M4, type Pose, type V3 } from "../fleurs/poses";
import { assisSur, mixP, plante, regarde, respire, saisir, squelette, suit, trajet } from "../physique/mouvement";
import { COL, COPINE_Z, FACADE, FAUTEUIL, LINA_Z, LIT, LIT_H, MARCHE, PASSE, SONNETTE_Z, solRue } from "./decors";
import { noeud } from "./fil";
import {
  ASSISE_NUIT, COURSE_COIF, COURSE_VOIS, DEVANT, DIR_FIL, E, ECH, FILE_X, GAMIN, H_FIL, LINA_F, arrivee, dit, filFile, glissade, seg, t, traine, vecu, type Donnees,
} from "./histoire";
import { add, doigts, loc, mv, parTerre, pas, penche, teteA, tient, vers, type SqP } from "./outils";

type Haut = Partial<Pose>;
// ------------------------------------------------------------------ Apparences (aucun rouge)
export const LINA: Style = { peau: "#F0C3A0", poil: "#7A4322", coupe: "queue", tenue: "pull", haut: "#2FA060", bas: "#3E5288", pied: "#F2C23C", semelle: "#F2C23C", c2: "#F4EBD6", c3: "#F4EBD6", iris: "#4E8A3E" };
const LINA_DODO: Style = { ...LINA, tenue: "pyjama", haut: "#B8D8E8", bas: "#B8D8E8", c2: "#FFFFFF" };
const LINA_BONNET: Style = { ...LINA, tenue: "pull", acc: ["bonnet"], c3: "#E0A83A", c2: "#F4EBD6" };
export const PAPA: Style = { peau: "#E6B48E", poil: "#5A3520", coupe: "court", tenue: "manteau", haut: "#3C5274", bas: "#3A3E4E", pied: "#5E4028", c2: "#E8DDC4", c3: "#E0A83A", acc: ["bonnet"], iris: "#4E8A3E", mhaut: "laine" };
const PAPA_TETE: Style = { ...PAPA, acc: [] };
const COIF: Style = { peau: "#C98A62", poil: "#5A3A9A", coupe: "petard", tenue: "chemise", haut: "#18A6A0", bas: "#2E3448", pied: "#F4EFE2", c2: "#FFE08A", c3: "#F2C23C", iris: "#3A2416", bras: true };
const VOISIN: Style = { peau: "#F0C8A8", poil: "#EDEAE2", coupe: "couronne", tenue: "manteau", haut: "#7A6244", bas: "#5A5048", pied: "#4A3222", c2: "#D8C8A4", c3: "#4A6A8A", acc: ["echarpe", "lunettes"], iris: "#4A6A8A" };
const VOISINE: Style = { peau: "#D8A07A", poil: "#8A8490", coupe: "chignon", tenue: "manteau", haut: "#7A4E8E", bas: "#4A3E5A", pied: "#3A3040", c2: "#E8D8F0", c3: "#F2C23C", acc: ["boucles"], iris: "#3A2416" };
const ROUX: Style = { peau: "#F4CCAC", poil: "#C8702A", coupe: "degrade", tenue: "manteau", haut: "#4E7A5A", bas: "#4A4238", pied: "#5A3A24", c2: "#E8D8B0", c3: "#3E5E8A", iris: "#3A6A8A", carrure: 1.06 };
const GOSSE: Style = { peau: "#8E5E40", poil: "#1C1614", coupe: "afro", tenue: "hoodie", haut: "#F2B43C", bas: "#3E5288", pied: "#3AA0B8", c2: "#FFFFFF", c3: "#3AA0B8", iris: "#3A2416" };
const COPINE: Style = { peau: "#A8734E", poil: "#2A1A14", coupe: "tresses", tenue: "salopette", haut: "#F6D8E4", bas: "#5A6EB8", pied: "#F4EFE2", c2: "#FFFFFF", c3: "#FFD84A", iris: "#3A2416" };
export const VILLE: Style[] = [
  { peau: "#E8B890", poil: "#3A2A22", coupe: "carre", tenue: "manteau", haut: "#3E7E8E", bas: "#4A3E4A", pied: "#3A3040", c2: "#F4EBD6", c3: "#E8B54A", acc: ["bonnet"] },
  { peau: "#7A4E34", poil: "#1A1412", coupe: "degrade", tenue: "veste", haut: "#8A6A3E", bas: "#3A3A44", pied: "#E8E4DA", c2: "#F4EBD6", c3: "#3A6A9A", acc: ["echarpe"] },
  { peau: "#F2CBA8", poil: "#E0B45A", coupe: "couettes", tenue: "manteau", haut: "#E8A6C0", bas: "#5A5A8A", pied: "#F4EFE2", c2: "#FFFFFF", c3: "#7AC0B0" },
  { peau: "#F0C8A8", poil: "#9A948C", coupe: "court", tenue: "manteau", haut: "#4A5468", bas: "#4A4238", pied: "#4A3222", c2: "#C8C2B4", c3: "#5E7A4A", acc: ["casquette"] },
  { peau: "#D8A078", poil: "#2A1A12", coupe: "long", tenue: "manteau", haut: "#C89A3A", bas: "#4A3E3A", pied: "#5A3A2A", c2: "#F4EBD6", c3: "#6A5A9A", acc: ["echarpe"] },
  { peau: "#8E5E40", poil: "#1C1614", coupe: "boucles", tenue: "hoodie", haut: "#6A7AC8", bas: "#3A3A44", pied: "#F2F0EA", c2: "#FFFFFF", c3: "#F2C23C", acc: ["bonnet"] },
  { peau: "#F4D0B4", poil: "#D8D2C8", coupe: "chignon", tenue: "manteau", haut: "#5E8A78", bas: "#5A5048", pied: "#4A3222", c2: "#F4EBD6", c3: "#C8A0D0", acc: ["lunettes"] },
  { peau: "#C98E68", poil: "#3A2018", coupe: "meche", tenue: "pull", haut: "#E8D8A8", bas: "#4A5A7A", pied: "#6A4A2E", c2: "#8A6A3E", c3: "#8A6A3E", acc: ["chapeau"] },
];

// ------------------------------------------------------------------ Aides
const cligne = (T: number, g: number) => (T * 0.34 + g * 0.37) % 1 < 0.035;
const vis = (T: number, g: number, f: Face): Face => (cligne(T, g) && f.yeux !== "ferme" && f.yeux !== "joie" ? { ...f, yeux: "ferme" } : f);
const dirCol = (q: V3): V3 => { const v: V3 = [COL[0] - q[0], COL[1] - q[1], COL[2] - q[2]], l = Math.hypot(...v); return [v[0] / l, v[1] / l, v[2] / l]; };
const norme = (v: V3): V3 => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
/** Bras tiré dans une direction (monde) : presque tendu (`k` = fraction de la longueur du bras). */
export function brasTire(p: V3, ry: number, ech: number, pose: Pose, cote: "g" | "d", dir: V3, k = 0.96, rx = 0, w = 1): Pose {
  const sq = squelette(p, ry, pose, ech, rx), c = cote === "g" ? 1 : -1, e = pt(sq.torse, [c * 0.68, 0.9, 0]), d = norme(dir), r = 0.9 * k * ech;
  const q: V3 = [e[0] + d[0] * r, e[1] + d[1] * r, e[2] + d[2] * r];
  return saisir(p, ry, ech, pose, cote === "g" ? { g: q } : { d: q }, w, rx);
}
/** Chaussettes dépareillées : jaune à rayures bleues, turquoise à pois. */
function chaussettes(L: ListeO, sq: SqP): void {
  for (const [M, g, c, c2] of [[sq.piedG, sq.genouG, "#F6C92E", "#3A62C8"], [sq.piedD, sq.genouD, "#22B4B4", "#FFF4D8"]] as Array<[M4, M4, string, string]>) {
    const k = c === "#F6C92E";
    bx(L, [0, -0.055, 0.055], [0.5, 0.2, 0.75], c, "laine", undefined, M, undefined, false);
    bx(L, [0, -0.055, 0.4], [0.515, 0.215, 0.13], c2, "laine", undefined, M, undefined, false);
    bx(L, [0, -0.06, -0.29], [0.515, 0.215, 0.12], c2, "laine", undefined, M, undefined, false);
    if (k) for (let i = 0; i < 3; i++) bx(L, [0, -0.05, -0.12 + i * 0.16], [0.512, 0.212, 0.06], c2, "laine", undefined, M, undefined, false);
    else for (let i = 0; i < 8; i++) { sp(L, [i % 2 ? 0.12 : -0.12, i < 4 ? 0.05 : -0.158, -0.13 + 0.13 * (i % 4)], [0.1, 0.03, 0.1], c2, "laine", undefined, M); }
    bx(L, [0, -0.2, 0], [0.45, 0.22, 0.46], c, "laine", undefined, g, undefined, false); // tige
    bx(L, [0, -0.1, 0], [0.475, 0.07, 0.485], c2, "laine", undefined, g, undefined, false);
  }
}
type OptL = { style?: Style; ouv?: number; pliG?: number; pliD?: number; /** nœud de la copine (droit), de papa (gauche) 0..1 */ nd?: number; ng?: number; petit?: boolean; o?: Partial<ActeurM> & { rx?: number }; tenu?: (L: ListeO, sq: SqP, T: number) => void; neige?: number };
const lina = (T: number, p: V3, ry: number, ech: number, pose: Pose, face: Face, q: OptL = {}): ActeurM => {
  const st = q.style ?? LINA;
  return acteur("lina", p, ry, ech, pose, st, { ...face, traits: ["cils", ...(face.traits ?? [])] }, {
    ouv: q.ouv, ...q.o,
    plus: (L, sq, t0) => {
      chaussettes(L, sq); doigts(L, sq.coudeG, 1, st.peau, q.pliG ?? 0.4); doigts(L, sq.coudeD, -1, st.peau, q.pliD ?? 0.4);
      noeud(L, sq, "g", { k: q.ng ?? 1, T: t0, petit: q.petit }); if (q.nd) noeud(L, sq, "d", { k: q.nd, T: t0 });
      revers(L, sq.tete, st); if (q.neige) flocons(L, sq, q.neige, 3);
      q.tenu?.(L, sq, t0);
    },
  });
};
/** Neige accrochée aux épaules, à la tête, aux bras. */
function flocons(L: ListeO, sq: SqP, k: number, g: number): void {
  const N = "#F4F8FF";
  for (let i = 0; i < 7; i++) sp(L, [-0.42 + 0.14 * i, 1.03 + 0.02 * alea(g + i), (alea(g + i * 3) - 0.5) * 0.4], [0.2, 0.1 * k + 0.02, 0.2], N, "neige", undefined, sq.torse);
  for (const b of [sq.brasG, sq.brasD]) for (let i = 0; i < 3; i++) sp(L, [(alea(g + i) - 0.5) * 0.24, 0.12 - 0.14 * i, 0.16 * (i % 2)], [0.24, 0.12 * k, 0.24], N, "neige", undefined, b);
}
/** Revers du bonnet, un cran devant la frange (sinon les deux faces se confondent et grésillent). */
const revers = (L: ListeO, H: M4, st: Style): void => { if (st.acc?.includes("bonnet")) bx(L, [0, 0.79, 0.0], [1.03, 0.17, 1.07], st.c2 ?? "#F4EBD6", "laine", undefined, H, undefined, false); };
/** Barbe en blocs, moustache ; givre. */
function barbe(L: ListeO, H: M4, c: string, givre = 0): void {
  const B = (p: V3, s: V3, k = c, r?: V3) => bx(L, p, s, k, "laine", r, H, undefined, false);
  B([0, 0.01, 0.36], [0.84, 0.17, 0.18]); B([0, -0.08, 0.3], [0.6, 0.14, 0.2], nuance(c, 0.9));
  for (const s of [-1, 1]) { B([s * 0.355, 0.2, 0.37], [0.13, 0.34, 0.16]); B([s * 0.4, 0.3, 0.16], [0.07, 0.42, 0.34], nuance(c, 0.9)); B([s * 0.115, 0.258, 0.425], [0.22, 0.06, 0.07], nuance(c, 1.08), [0, 0, -s * 0.12]); }
  if (givre) for (let i = 0; i < 12; i++) sp(L, [-0.36 + 0.066 * i, -0.03 + 0.09 * alea(i * 3), 0.44 + 0.02 * alea(i)], [0.1 * givre, 0.07 * givre, 0.06], "#F4F8FF", "neige", undefined, H);
}
type OptP = { style?: Style; ouv?: number; pliG?: number; pliD?: number; nd?: number; o?: Partial<ActeurM> & { rx?: number }; givre?: number; tenu?: (L: ListeO, sq: SqP, T: number) => void };
const papa = (T: number, p: V3, ry: number, pose: Pose, face: Face, q: OptP = {}): ActeurM => {
  const st = q.style ?? PAPA;
  return acteur("papa", p, ry, ECH.papa, pose, st, face, {
    ouv: q.ouv, ...q.o,
    plus: (L, sq, t0) => {
      revers(L, sq.tete, st); barbe(L, sq.tete, PAPA.poil, q.givre ?? 0); doigts(L, sq.coudeG, 1, st.peau, q.pliG ?? 0.35); doigts(L, sq.coudeD, -1, st.peau, q.pliD ?? 0.35);
      if (q.nd !== 0) noeud(L, sq, "d", { k: q.nd ?? 1, T: t0 });
      if (q.givre) { flocons(L, sq, 1, 9); if (st.acc?.includes("bonnet")) for (let i = 0; i < 9; i++) sp(L, [-0.4 + 0.1 * i, 1.12 + 0.04 * alea(i), 0.4 * (alea(i * 5) - 0.4)], [0.24, 0.12, 0.3], "#F4F8FF", "neige", undefined, sq.tete); }
      q.tenu?.(L, sq, t0);
    },
  });
};
/** Chemise à motifs : fleurs et triangles collés sur le tissu. */
function motifs(L: ListeO, sq: SqP): void {
  const C = ["#FFD84A", "#FF9ACB", "#F4EFE2", "#2E3A8A"];
  for (let i = 0; i < 14; i++) for (const s of [-1, 1]) { const x = -0.38 + 0.25 * (i % 4) + 0.06 * (Math.floor(i / 4) % 2), y = 0.14 + 0.24 * Math.floor(i / 4), M = tr(sq.torse, [x, y, s * 0.262], [0, 0, i * 0.8]); bx(L, [0, 0, 0], [0.13, 0.05, 0.02], C[(i + (s > 0 ? 0 : 1)) % 4], "mat", undefined, M, undefined, false); bx(L, [0, 0, 0], [0.05, 0.13, 0.02], C[(i + (s > 0 ? 0 : 1)) % 4], "mat", undefined, M, undefined, false); }
  for (const b of [sq.brasG, sq.brasD]) for (let i = 0; i < 6; i++) for (const s of [-1, 1]) bx(L, [-0.12 + 0.12 * (i % 3), 0.0 - 0.18 * Math.floor(i / 3), s * 0.222], [0.09, 0.09, 0.02], C[(i + (s > 0 ? 2 : 0)) % 4], "mat", [0, 0, i], b, undefined, false);
}
/** Ciseaux : `e` taille, `o` ouverture (rad). Repère : anneaux en bas, lames vers +y. */
export function ciseaux(L: ListeO, M: M4, e = 1, o = 0.35, c = "#2E8A86"): void {
  for (const s of [-1, 1]) {
    const A = tr(M, [0, 0, 0.012 * s * e], [0, 0, s * o * 0.5]);
    bx(L, [0.02 * s * e, 0.36 * e, 0], [0.09 * e, 0.72 * e, 0.025 * e], "#DCE4EC", "metal", undefined, A, undefined, false);
    bx(L, [0.02 * s * e, 0.75 * e, 0], [0.05 * e, 0.12 * e, 0.024 * e], "#DCE4EC", "metal", undefined, A, undefined, false);
    bx(L, [-0.03 * s * e, -0.16 * e, 0], [0.06 * e, 0.34 * e, 0.05 * e], c, "lisse", undefined, A, undefined, false);
    for (let i = 0; i < 10; i++) { const a = (i / 10) * 2 * PI; bx(L, [(-0.1 * s + 0.1 * Math.cos(a)) * e, (-0.42 + 0.14 * Math.sin(a)) * e, 0], [0.055 * e, 0.1 * e, 0.055 * e], c, "lisse", [0, 0, a], A, undefined, false); }
  }
  sp(L, [0, 0, 0.03 * e], [0.08 * e, 0.08 * e, 0.05 * e], "#D8B44A", "metal", undefined, M);
}
const coif = (T: number, p: V3, ry: number, pose: Pose, face: Face, q: { ouv?: number; nd?: number; ng?: number; o?: Partial<ActeurM> & { rx?: number }; tenu?: (L: ListeO, sq: SqP, T: number) => void; pliG?: number; pliD?: number } = {}): ActeurM =>
  acteur("coiffeur", p, ry, ECH.coiffeur, pose, COIF, { ...face, traits: [...(face.traits ?? []), "moustache"] }, {
    ouv: q.ouv, ...q.o,
    plus: (L, sq, t0) => { motifs(L, sq); doigts(L, sq.coudeG, 1, COIF.peau, q.pliG ?? 0.3); doigts(L, sq.coudeD, -1, COIF.peau, q.pliD ?? 0.7); if (q.nd) noeud(L, sq, "d", { k: q.nd, T: t0 }); if (q.ng) noeud(L, sq, "g", { k: q.ng, T: t0 }); q.tenu?.(L, sq, t0); },
  });
const simple = (id: string, st: Style, ech: number, p: V3, ry: number, pose: Pose, face: Face, o: Partial<ActeurM> & { rx?: number } = {}, tenu?: (L: ListeO, sq: SqP, T: number) => void, pli: [number, number] = [0.35, 0.35]): ActeurM =>
  acteur(id, p, ry, ech, pose, st, face, { ...o, plus: (L, sq, t0) => { revers(L, sq.tete, st); if (!o.figurant) { doigts(L, sq.coudeG, 1, st.peau, pli[0]); doigts(L, sq.coudeD, -1, st.peau, pli[1]); } tenu?.(L, sq, t0); } });
const sur = (x: number, z: number): V3 => [x, solRue(x, z), z];
const RIDES = ["rides"] as Face["traits"];

// ------------------------------------------------------------------ La file (24 au soir)
type Tireur = { id: string; st: Style; ech: number; x: number; z: number; g: number };
/** Tout le monde derrière Lina, le coiffeur et la voisine : gauche, droite, gauche… */
export const FOULE: Tireur[] = Array.from({ length: 13 }, (_, i) => ({ id: `ville${i}`, st: i === 0 ? VOISIN : i === 3 ? ROUX : i === 5 ? COPINE : VILLE[(i * 3) % 8], ech: i === 0 ? ECH.voisin : i === 3 ? 1.06 : i === 5 ? 0.8 : i % 6 === 4 ? 0.68 : 0.92 + 0.12 * alea(i * 7), x: FILE_X + (i % 2 ? 0.46 : -0.46), z: 4.6 + i * 0.92, g: i * 1.7 + 3 }));
/** Un tireur : penché en arrière, talons plantés, les deux mains sur le fil ; à la rupture, il part à la renverse. `rang` décale la chute (dominos). */
function tireur(d: Donnees, T: number, q: { x: number; z: number; ech: number; g: number }, rang: number, effort: number): { p: V3; ry: number; rx: number; pose: Pose; chute: number } {
  const e = E(d), oh = 0.5 + 0.5 * Math.sin((T - e.tire) * 7.4), tau = vecu(d, T) - 0.03 - rang * 0.055, c = tau <= 0 ? 0 : borne(tau / 0.62);
  const lean = mel(0.1, 0.36 + 0.07 * oh, effort), s = q.x < FILE_X ? -1 : 1;
  const p0 = sur(q.x, q.z);
  if (c <= 0) {
    const rx = -lean, base: Pose = { y: -0.1 - 0.05 * oh * effort, torse: 0.16 + 0.05 * oh, tete: [0.12 * s, 0.12, 0.05 * Math.sin(T * 3 + q.g)], bg: [-1.2, 0, -0.4], bd: [-1.2, 0, -0.4], jg: [0], jd: [0] };
    let pose = penche(p0, PI, q.ech, rx, base, 0.42, solRue);
    const zg = q.z - 0.62 * q.ech + 0.1 * oh, mains = { g: filFile(zg), d: filFile(zg + 0.3) };
    pose = saisir(p0, PI, q.ech, pose, s > 0 ? { g: mains.g, d: mains.d } : { g: mains.d, d: mains.g }, 1, rx);
    return { p: p0, ry: PI, rx, pose, chute: 0 };
  }
  const k = lisse(c), ry = PI + s * 0.92 * k, vol = Math.sin(PI * c), rx = mel(-lean, -1.5, c ** 1.25);
  const p: V3 = [q.x + s * 0.22 * k, 0, q.z + 0.55 * k];
  p[1] = solRue(p[0], p[2]) + 0.27 * q.ech * k + 0.34 * vol;
  const rebond = c >= 1 ? 0.05 * Math.exp(-(tau - 0.62) / 0.12) * Math.abs(Math.sin((tau - 0.62) * 18)) : 0;
  p[1] += rebond;
  const jam = 0.75 * vol + 0.12 * k, br = 1 * k;
  const pose: Pose = { y: 0, torse: mel(0.16, 0.05, k) + 0.2 * vol, tete: [0.1 * s, 0.3 * k, 0], bg: mixM([-1.2, 0, -0.4], [-2.0 - 0.5 * alea(q.g), 0.75, -0.3], br), bd: mixM([-1.2, 0, -0.4], [-1.9 - 0.5 * alea(q.g + 1), 0.75, -0.3], br), jg: [-jam - 0.35 * alea(q.g + 2) * k, 0.12, 0.5 * vol + 0.3 * k * alea(q.g)], jd: [-jam * 0.8, 0.14, 0.4 * vol + 0.4 * k * alea(q.g + 5)] };
  return { p, ry, rx, pose, chute: c };
}
const VISAGES = (i: number, c: number): Face => (c > 0 ? F("grand", "haut", "o", [0, -0.3]) : [F("plisse", "colere", "pince"), F("normal", "colere", "force"), F("plisse", "inquiet", "pince"), F("grand", "colere", "pince")][i % 4]);
function foule(d: Donnees, T: number, effort = 1, depuis = 0, face?: (i: number) => Face): ActeurM[] {
  return FOULE.slice(depuis).map((q, j) => {
    const i = j + depuis, r = tireur(d, T, q, i + 3, effort), f = face?.(i) ?? VISAGES(i, r.chute);
    return simple(q.id, q.st, q.ech, r.p, r.ry, r.pose, vis(T, q.g, { ...f, traits: q.st === VOISIN ? RIDES : undefined }), { rx: r.rx, figurant: true, posture: r.chute > 0.5 ? "couche" : "debout", etat: { enLair: r.chute > 0 && r.chute < 1, glisse: true } });
  });
}

// ------------------------------------------------------------------ Scène par scène
/** Papa à genoux, assis sur ses talons (`haut` 0 = sur les talons, 1 = redressé). */
const aGenoux = (T: number, haut: number, q: Haut = {}, g = 0): Pose => respire({ y: mel(-0.585, -0.27, haut), torse: 0.1, tete: [0, 0, 0], jg: [mel(-1.24, -0.12, haut), 0.1, mel(2.78, 1.66, haut)], jd: [mel(-1.24, -0.12, haut), 0.1, mel(2.78, 1.66, haut)], bg: [-0.4, 0.1, -0.5], bd: [-0.4, 0.1, -0.5], ...q }, T, g);
const DESSUS: V3 = [-0.55, 1.2, 9];

function calc(d: Donnees, T: number): ActeurM[] {
  const e = E(d), s = seg(d, T), A: ActeurM[] = [];
  const passant = (id: string, i: number, ech: number, x: number, z: number, ry: number, haut: Haut, f: Face) => A.push(simple(id, VILLE[i], ech, sur(x, z), ry, tient(T, sur(x, z), ry, ech, haut, i), vis(T, i, f), { figurant: true }));
  switch (s) {
    case "traine": case "embarquee": case "chaussettes": {
      const p = glissade(d, T), ry = 0.1 * Math.sin(T * 3.1), rx = 0.08, secoue = Math.sin(T * 23), ch = s === "chaussettes";
      let pose = parTerre(T, 0, ch ? 0.06 : 0.1, { torse: (ch ? -0.3 : -0.16) + 0.04 * secoue, roulis: 0.05 * Math.sin(T * 7), tete: [s === "embarquee" ? -0.5 : 0.05, -0.02, 0.05 * Math.sin(T * 11)], bg: [-2.35 + 0.42 * Math.sin(T * 10.5), 0.55, -0.5], bd: [-1.4, 0, -0.1] });
      pose.jg = [-1.5 - 0.1 * Math.sin(T * 15), 0.14, 0.12 + 0.08 * secoue]; pose.jd = [-1.52 + 0.1 * Math.sin(T * 15 + 1), 0.14, 0.12 - 0.08 * secoue];
      pose = brasTire(p, ry, ECH.lina, pose, "d", DIR_FIL[s], 0.95, rx);
      const f = s === "traine" ? F("grand", "inquiet", "o", [0, 0.2]) : s === "embarquee" ? F("grand", "inquiet", "o", [-0.3, 0]) : F("grand", "haut", "o", [0, 0.6]);
      A.push(lina(T, p, ry, ECH.lina, pose, f, { ouv: s === "chaussettes" ? undefined : 2, nd: 1, petit: true, pliD: 0.95, pliG: 0.05, neige: 0.6, o: { rx, posture: "assis", etat: { glisse: true, enLair: true } } }));
      if (!ch) { // les gens s'écartent à peine : ici, on a l'habitude
        const salue: Haut = { bd: [-2.75, 0.25, -0.35 + 0.35 * Math.sin(T * 9)] };
        passant("pa", 0, 0.95, -2.35, -26.5, PI / 2 - 0.4, { tete: [0.2, 0, 0], ...salue }, F("joie", "haut", "sourire"));
        passant("pb", 3, 1, 2.45, -18.5, -PI / 2 + 0.3, { bg: [-0.9, 0.1, -1.6], tete: [0, 0.1, 0] }, F("normal", "plat", "ferme"));
        passant("pc", 6, 0.93, -2.4, -10.5, PI / 2 - 0.3, salue, F("joie", "doux", "sourire", [0, 0], ["rides"]));
        passant("pd", 1, 1.02, 2.4, -5.8, -PI / 2 + 0.2, { bd: [-2.6, 0.2, -0.6] }, F("normal", "haut", "sourire"));
        passant("pe", 5, 0.72, -2.3, -2.2, PI / 2, { bg: G.victoire(), bd: G.victoire() }, F("joie", "haut", "rire"));
      }
      break;
    }
    case "panneau": {
      const p = glissade(d, T), rx = 0.08;
      if (p[2] < 9) {
        let pose = parTerre(T, 0, 0.1, { torse: -0.14, tete: [-0.35, 0, 0], bg: [-2.4 + 0.4 * Math.sin(T * 10.5), 0.5, -0.4], bd: [-1.4, 0, -0.1] });
        pose = brasTire(p, 0, ECH.lina, pose, "d", DIR_FIL.panneau, 0.95, rx);
        A.push(lina(T, p, 0, ECH.lina, pose, F("grand", "inquiet", "o"), { ouv: 2, nd: 1, petit: true, pliD: 0.95, neige: 0.6, o: { rx, posture: "assis", etat: { glisse: true, enLair: true } } }));
      }
      const m = sur(-2.0, -2.75), g = sur(-0.95, -2.35), c: V3 = [p[0], 1.2, Math.min(p[2], 6)], q = k01(T, e.c.panneau + 1.25, e.c.panneau + 1.9);
      const rm = 0.35 + 0.35 * q, rg = 0.1 - 0.75 * q;
      const tm = regarde(m, rm, 1.06, mv(c, teteA(g, 0.66), q), 0.9), tg = regarde(g, rg, 0.66, mv(c, teteA(m, 1.06), q), 0.9);
      A.push(simple("roux", ROUX, 1.06, m, rm, tient(T, m, rm, 1.06, { tete: tm, bg: mixM([-0.1, 0.1, -0.2], [-0.3, 0.02, -0.9], q) }, 2), vis(T, 5, F("normal", "haut", "sourire")), {}));
      A.push(simple("gosse", GOSSE, 0.66, g, rg, tient(T, g, rg, 0.66, { tete: tg, bd: mixM([-2.7, 0.3, -0.3 + 0.4 * Math.sin(T * 10)], [-0.5, 0.05, -0.6], q) }, 4), F("joie", "haut", "rire"), {}));
      passant("pa", 6, 0.93, -3.1, -7.6, 0.6, { bd: [-0.6, 0, -1.3] }, F("normal", "doux", "doux", [0, 0], ["rides"]));
      passant("pb", 1, 1.0, 2.45, -9.6, -0.5, { bg: G.hanche() }, F("normal", "haut", "sourire"));
      break;
    }
    case "noeud": { // la main du petit, la main du grand
      const m = sur(1.0, 0.0), g = sur(-0.72, 0.18), k = k01(T, e.serre - 0.08, e.serre + 0.08), t0 = sursaut(T, e.serre, 20, 0.12);
      let pm = tient(T, m, -PI / 2 + 0.32, 1.06, { torse: 0.2, tete: [0.25, 0.28, 0], bg: [-1.2, 0, -0.5] }, 2);
      let pg = tient(T, g, PI / 2 - 0.25, 0.66, { torse: 0.05, tete: [-0.1, -0.25, 0], bd: [-1.4, 0, -0.4] }, 4);
      const cm: V3 = [0.27 - 0.05 * k - 0.03 * t0, solRue(0, 0.5) + 1.3 + 0.02 * t0, 0.52], cg: V3 = [-0.2 + 0.03 * k, solRue(0, 0.5) + 1.27, 0.55];
      pm = saisir(m, -PI / 2 + 0.32, 1.06, pm, { g: cm }); pg = saisir(g, PI / 2 - 0.25, 0.66, pg, { d: cg });
      A.push(simple("roux", ROUX, 1.06, m, -PI / 2 + 0.32, pm, F(k > 0.5 ? "grand" : "normal", "haut", k > 0.5 ? "o" : "sourire", [0, 0.6]), { etat: { touche: ["gosse"] } }, (L, sq, T0) => { if (T0 > e.serre - 0.1) noeud(L, sq, "g", { k, T: T0 }); }, [0.15, 0.3]));
      A.push(simple("gosse", GOSSE, 0.66, g, PI / 2 - 0.25, pg, F("joie", "haut", "sourire"), { etat: { touche: ["roux"] } }, (L, sq, T0) => noeud(L, sq, "d", { k: 1, T: T0 }), [0.3, 0.15]));
      break;
    }
    case "tirent": {
      const { p, k } = traine(d, T), arr = k01(T, e.arrive - 0.1, e.arrive + 0.2), av = 1 - k01(T, e.decroche - 0.12, e.decroche + 0.1);
      const but: V3 = GAMIN, ry = mel(vers(p, but) + 0.22, -0.95, arr), rx = mel(-0.5 - 0.05 * Math.sin(T * 25), 0, arr) * (1 - 0.15 * av);
      let pose: Pose = { y: -0.12 * (1 - arr), torse: mel(0.3, 0.04, arr), tete: [mel(0.1, -0.2, arr), 0.1, 0], bg: mixM([-0.4, 1.35, -0.3 + 0.3 * Math.sin(T * 13)], [-0.2, 0.1, -0.3], arr), bd: [-1.3, 0, -0.1], jg: [0], jd: [0] };
      pose = penche(p, ry, 1.06, rx, pose, mel(0.52, 0.0, arr), solRue);
      if (av > 0.02) pose = saisir(p, ry, 1.06, pose, { g: [1.44, p[1] + 1.55, -4.55] }, av, rx);
      const mg: V3 = [but[0] + 0.12, but[1] + 0.92, but[2] + 0.28];
      if (arr < 1) pose = brasTire(p, ry, 1.06, pose, "d", [mg[0] - p[0], mg[1] - p[1] - 1.6, mg[2] - p[2]], 0.95, rx, 1 - arr * 0.7);
      A.push(simple("roux", ROUX, 1.06, p, ry, pose, arr > 0.5 ? F("joie", "haut", "rire", [0, 0], ["joues"]) : F("grand", "inquiet", "force", [-0.2, 0.2], ["sueur"]), { rx, etat: { glisse: true, enLair: T < e.decroche + 0.15 } }, (L, sq, T0) => { if (T0 < e.arrive + 0.12) noeud(L, sq, "d", { k: 1 - k01(T0, e.arrive - 0.02, e.arrive + 0.12), T: T0 }); }, [0.8, 0.8]));
      const rg = 0.35, saut = T > e.arrive ? 0.16 * Math.abs(Math.sin((T - e.arrive) * 8.5)) : 0, pg: V3 = [but[0], but[1] + saut, but[2]];
      const bal: V3 = loc(pg, rg, 0.66, [0, 1.42, 0.52]);
      let ps = tient(T, pg, rg, 0.66, { tete: regarde(but, rg, 0.66, [p[0], p[1] + 2.4, p[2]], 0.7), bg: [-1.2, -0.3, -0.6], bd: [-1.2, -0.3, -0.6] }, 4);
      ps = saisir(pg, rg, 0.66, ps, { g: loc(bal, rg, 1, [0.2, 0, -0.04]), d: loc(bal, rg, 1, [-0.2, 0, -0.04]) });
      A.push(simple("gosse", GOSSE, 0.66, pg, rg, ps, T > e.arrive - 0.2 ? F("joie", "haut", "rire") : F("normal", "doux", "sourire", [0.3, 0]), { etat: { enLair: saut > 0.02 } }, (L, sq, T0) => { ballon(L, bal, 0.23, T0 * 0.4); if (T0 < e.arrive + 0.12) noeud(L, sq, "d", { k: 1 - k01(T0, e.arrive - 0.02, e.arrive + 0.12), T: T0 }); }, [0.1, 0.1]));
      // derrière : une dame et ses courses filent dans l'autre sens ; un monsieur se laisse remorquer, résigné
      const u = borne((T - e.c.tirent) / 2.6), pd = sur(mel(2.1, -1.9, u), mel(-8.4, -10.4, u)), rd = -PI / 2 - 0.45;
      let po = penche(pd, rd, 0.95, -0.42, { y: -0.08, torse: 0.2, tete: [0.3, 0, 0], bg: [-0.7, 0.9, -0.5], bd: [-1.4, 0, -0.1], jg: [0], jd: [0] }, 0.5, solRue);
      po = brasTire(pd, rd, 0.95, po, "d", [-1, 0.06, -0.5], 0.95, -0.42);
      A.push(simple("dame", VOISINE, 0.95, pd, rd, po, F("grand", "inquiet", "o"), { rx: -0.42, figurant: true, etat: { glisse: true } }, (L, sq) => cabas(L, sq.coudeG)));
      break;
    }
    case "promet": {
      const p0: V3 = [0.62, 0, 0.95], ry = 0.12, sec = k01(T, e.sec, e.sec + 0.16), ch = lisse(borne((T - e.sec - 0.12) / (e.fesses - e.sec - 0.12))), gl = Math.max(0, T - e.fesses + 0.06);
      const p: V3 = [mel(p0[0], 0.06, ch), 0.1 * Math.sin(PI * ch), p0[2] - 0.55 * ch - 7.2 * gl - 3 * gl * gl];
      const oh = k01(T, e.prend + 0.08, e.prend + 0.24);
      let deb = tient(T, p, ry, ECH.lina, { torse: -0.18 * sec, tete: mel3(regarde(p0, ry, ECH.lina, [0.6, 2, 6], 0.8), [-0.45, 0.45, 0], oh * (1 - sec)), bg: G.oreille(), bd: mixM([-0.5, 0.08, -1.0], [-0.75, 0.2, -1.35], oh) }, 0);
      const ass = parTerre(T, 0, 0.12, { torse: -0.1, tete: [0.1, 0.05, 0], bg: [-2.5, 0.5, -0.4], bd: [0.6, 0.2, -0.1] });
      deb = mixP(deb, ass, ch);
      if (sec > 0) deb = brasTire(p, ry, ECH.lina, deb, "d", [0.15, 0.12, -1], 0.92, 0, sec);
      const f = ch > 0.2 ? F("grand", "inquiet", "o") : oh > 0.3 ? F("grand", "haut", "pince", [-0.5, 0.7]) : F("joie", "doux", "sourire");
      A.push(lina(T, p, ry, ECH.lina, deb, f, { ouv: ch > 0.2 ? 2 : undefined, nd: k01(T, e.prend, e.prend + 0.1), petit: true, pliG: 0.7, o: { posture: ch > 0.4 ? "assis" : "debout", etat: { glisse: true, enLair: sec > 0 } }, tenu: (L, sq) => { if (T < e.sec + 0.1) telephone(L, tr(sq.coudeG, [-0.1, -0.52, 0.16], [0.2, 0, 0.2])); } }));
      break;
    }
    case "sonne": {
      const a = arrivee(d, T), apres = Math.max(0, T - e.ding), reb = sursaut(T, e.ding, 15, 0.16), cog = k01(T, e.ding - 0.22, e.ding - 0.02);
      const tour = k01(T, e.ding + 0.14, e.ding + 0.46), ry = a.ry - 0.8 * tour - 1.25 * (1 - k01(T, e.ding - 0.42, e.ding - 0.06)); // elle glisse en travers, chaussettes vers nous, puis pivote front en avant
      const p: V3 = [a.p[0] - 0.1 - 0.3 * (apres > 0 ? 1 - Math.exp(-apres * 9) : 0), a.p[1] + 0.015, a.p[2]];
      let pose = parTerre(T, 0, 0.3, { torse: mel(mel(-0.12, 0.42, cog), 0.05, tour) - 0.07 * reb * (apres > 0 ? 1 : 0), tete: [mel(-0.3, -1.0, k01(T, e.ding + 0.2, e.ding + 0.42)), mel(0, 0.1, cog) - 0.25 * k01(T, e.ding + 0.18, e.ding + 0.35), 0], bg: [-0.9, 0.9, -0.5], bd: [-1.4, 0.1, -0.2] });
      pose.jg = [-1.75, 0.42, 1.15]; pose.jd = [-1.75, 0.42, 1.15];
      if (T < e.ding) pose = brasTire(p, a.ry, ECH.lina, pose, "d", [2.0, 0.15, -0.9], 0.9);
      A.push(lina(T, p, ry, ECH.lina, pose, T < e.ding - 0.3 ? F("grand", "inquiet", "o") : T < e.ding ? F("ferme", "inquiet", "pince") : T < e.ding + 0.24 ? F("grand", "haut", "o") : F("joie", "haut", "sourire", [0, 0], ["joues"]), { nd: 1, petit: true, neige: 1, pliD: 0.8, o: { posture: "assis", etat: { glisse: true, enLair: true } } }));
      const pc: V3 = [FACADE + 0.85 - 1.45 * k01(T, e.ding + 0.2, e.ding + 0.6), solRue(0, COPINE_Z) + 0.07, COPINE_Z - 0.45 * k01(T, e.ding + 0.2, e.ding + 0.6)], rc = -0.62, ou = k01(T, e.ding + 0.15, e.ding + 0.4);
      A.push(simple("copine", COPINE, ECH.copine, pc, rc, tient(T, pc, rc, ECH.copine, { torse: 0.12 * ou, tete: [0.05, 0.3 * ou, 0.1 * ou], bd: mixM([-0.2, 0.1, -0.2], [-2.6, 0.3, -0.3 + 0.4 * Math.sin(T * 10)], ou), bg: [-0.4, 0.05, -0.4] }, 3), F("joie", "haut", "rire", [0, 0], ["joues"]), { etat: { glisse: true } }, (L, sq, T0) => noeud(L, sq, "g", { k: 1, T: T0 })));
      break;
    }
    case "salon": case "mardi": {
      const m = s === "mardi", clac = k01(T, e.clac, e.clac + 0.07), sec = sursaut(T, e.clac + 0.05, 17, 0.2) * (T > e.clac ? 1 : 0), bal = 0.05 * Math.sin(T * 2.1);
      const p: V3 = [0.5 + bal + 0.16 * clac - 0.08 * sec, 1.05 + 0.04 * Math.sin(T * 2.7), -0.75];
      const eff = m ? 0 : fen(T, e.c.salon + 1.9, e.c.salon + 2.5, e.c.salon + 3.3, e.c.salon + 3.7);
      const coupe: V3 = [FAUTEUIL[0] + 0.42, 2.75, FAUTEUIL[2] - 0.3];
      let pose: Pose = { y: 0, torse: 0.1 + 0.04 * Math.sin(T * 2.3) - 0.1 * sec, roulis: 0.05 * Math.sin(T * 1.9) - 0.1 * eff + 0.08 * clac, tete: [m ? mel(0.32, -0.15, clac) : mel(0.1, -0.5, k01(T, e.c.salon + 1.6, e.c.salon + 2.0)), 0.12, 0.06 * Math.sin(T * 2)], bg: mixM(m ? mixM([-1.2, 0.35, -0.7], [-1.5, 0.28, -0.12], k01(T, t(d, 3, 12) - 0.1, t(d, 3, 13))) : [-0.8, 0.55, -1.2 + 0.2 * Math.sin(T * 3)], [-1.5, 0.6, -0.1], clac), bd: [-0.55, 0.95, -0.5 + 0.12 * Math.sin(T * 5)], jg: [-0.35 + 0.08 * Math.sin(T * 2.6), 0.55, 0.55], jd: [0.12 + 0.08 * Math.sin(T * 2.2), 0.62, 0.6] };
      if (eff > 0.01) pose = brasTire(p, 0, 1, pose, "d", [coupe[0] - p[0], coupe[1] - p[1] - 1.9, coupe[2] - p[2]], 0.98, 0, eff);
      if (clac > 0.01) pose = brasTire(p, 0, 1, pose, "g", [0.36, 0.1, 1], 0.95, 0, clac);
      const ouv = m ? dit(d, T, 3, 12, 20) : undefined;
      const f = m ? (T < e.clac ? F("normal", "haut", "sourire", [0.4, 0.1]) : T < t(d, 3, 19) + 0.25 ? F("grand", "haut", "o", [0.6, 0.3]) : F("plisse", "triste", "pince", [0, 0])) : eff > 0.2 ? F("plisse", "colere", "langue", [-0.6, 0.3], ["sueur"]) : F("normal", "inquiet", "doux", [-0.2, 0.2]);
      A.push(coif(T, p, 0, pose, f, { ouv, nd: 1, ng: clac, pliG: m && clac < 0.5 ? [1, 0, 1, 1] as unknown as number : 0.25, o: { etat: { enLair: true } }, tenu: (L, sq) => ciseaux(L, tr(sq.coudeD, [0, -0.68, 0.05], [PI, 0.4, 0]), 0.8, 0.45 + 0.35 * Math.sin(T * (eff > 0.2 ? 16 : 5))) }));
      // la cliente à moitié coiffée, qui attend depuis longtemps
      const pf: V3 = [FAUTEUIL[0], 0, FAUTEUIL[2]], pc = assisSur(T, 0.62, 0.95, 1);
      A.push(simple("cliente", { ...VILLE[4], tenue: "tshirt", acc: [], haut: "#EDEFF4", bas: "#EDEFF4" }, 0.95, pf, 0.25, { ...pc, tete: [m ? 0.4 : mel(0.45, 0.2, eff), -0.1 * eff, 0] }, vis(T, 7, F(eff > 0.3 ? "haut" : "normal", "plat", "ferme", [0.4, 0])), { posture: "assis", etat: { saisit: ["tablette"] } }, (L, sq) => cape(L, sq)));
      const pw: V3 = [2.35, 0, -1.7];
      if (!m) A.push(simple("attend", { ...VILLE[6], tenue: "pull" }, 0.93, pw, -0.6, assisSur(T, ASSISE(), 0.93, 3), F("bas", "plat", "ferme", [0, 0], ["rides"]), { figurant: true, posture: "assis" }, (L, sq) => { for (let i = 0; i < 9; i++) cy(L, [-0.3 + 0.3 * (i % 3), 0.95, 0.3 - 0.3 * Math.floor(i / 3)], [0.2, 0.3, 0.2], ["#FF9ACB", "#7AD0C8", "#FFD84A"][i % 3], "mat", [0, 0, PI / 2], sq.tete, undefined, false); }));
      // l'homme du mardi (de trois quarts, au premier plan) : son poignet lance le nouveau fil
      if (m) { const q: V3 = [1.85, 0, 1.15], r = vers(q, [0.5, 0, -0.75]) - 0.25; let po = tient(T, q, r, 0.98, { tete: [0.1, -0.25, 0], bd: [-1.4, 0.1, -0.5], bg: [-0.2, 0.08, -0.3] }, 5); po = brasTire(q, r, 0.98, po, "g", [-0.9, 0.55, -1], mel(0.6, 0.85, clac)); A.push(simple("mardi", { ...VILLE[7], acc: [], coupe: "afro" }, 0.98, q, r, po, F("joie", "haut", "sourire"), {}, (L, sq, T0) => noeud(L, sq, "g", { k: k01(T0, e.clac - 0.35, e.clac - 0.25), T: T0 }))); }
      break;
    }
    case "vieux": {
      const p = sur(-0.42, 0.0), ry = 0.95, u = k01(T, e.c.vieux + 0.75, e.c.vieux + 1.15);
      let pose = tient(T, p, ry, ECH.lina, { torse: 0.03, tete: [mel(0.6, -0.55, u), mel(0.12, 0.02, u), 0.04], bd: mixM([-0.75, 0.05, -1.6], [-0.15, 0.08, -0.3], k01(T, e.c.vieux + 0.6, e.c.vieux + 1.3)) });
      pose = brasTire(p, ry, ECH.lina, pose, "g", add(dirCol(p), [0.22, 0, 0]), 0.9 + 0.02 * Math.sin(T * 9));
      A.push(lina(T, p, ry, ECH.lina, pose, u < 0.5 ? F("bas", "doux", "doux", [0.5, 0.2]) : F("normal", "triste", "doux", [0, 0]), { pliG: 0.25 }));
      break;
    }
    case "depart": {
      const n = k01(T, e.noue - 0.12, e.noue + 0.1), pl = sur(-0.46, -0.6), pp = sur(0.98, -0.62), rl = PI / 2 - 0.72, rp = -PI / 2 + 0.62, ser = sursaut(T, e.noue + 0.08, 16, 0.12) * (T > e.noue ? 0.03 : 0);
      const front = k01(T, e.c.depart + 0.35, e.c.depart + 0.95);
      let a = tient(T, pl, rl, ECH.petite, { torse: 0.02 + 0.1 * front, tete: [0, mel(-0.28, 0.02, front), 0], bd: [-0.3, 0.06, -0.5], bg: [-0.8, 0.05, -0.8] }, 1);
      let b = plante(pp, rp, ECH.papa, aGenoux(T, 0.02, { torse: mel(0.22, 0.4, front), tete: [0, mel(0.0, -0.06, front), 0] }));
      b = { ...aGenoux(T, 0.02, { torse: mel(0.22, 0.4, front), tete: [0, mel(0.0, -0.06, front), 0] }) };
      const y = pl[1] + 0.98, ml: V3 = [0.0 - ser, y, -0.22], mp: V3 = [0.24 + ser, y + 0.02, -0.2];
      a = saisir(pl, rl, ECH.petite, a, { g: ml, d: [0.1, y - 0.12, -0.02] }, front); b = saisir(pp, rp, ECH.papa, b, { d: mp, g: loc(pl, rl, ECH.petite, [0.62, 1.5, -0.05]) }, front);
      A.push(lina(T, pl, rl, ECH.petite, a, F(T > e.noue + 0.25 ? "normal" : "normal", "triste", T > e.noue + 0.2 ? "doux" : "triste", [0.2, -0.3], ["joues"], 1), { ng: n, pliG: 0.7, pliD: 0.3, o: { etat: { touche: ["papa"] } } }));
      A.push(papa(T, pp, rp, b, F("normal", "doux", "doux", [0, 0.2]), { ouv: dit(d, T, 4, 14, 17), nd: n, pliD: 0.7, pliG: 0.2, o: { posture: "genoux", etat: { touche: ["lina"] } } }));
      break;
    }
    case "saisons": {
      const u = saison(d, T), ech = [ECH.petite, 0.71, 0.76, ECH.lina][u.i], p: V3 = [MARCHE[0] + 0.1, solRue(0, LINA_Z), LINA_Z], ry = PI / 2 - 0.35;
      let pose = assisSur(T, 0.39, ech, 0);
      pose = { ...pose, tete: [mel(-0.4, 0.12, k01(u.u, 0.1, 0.5)), 0.02 - 0.06 * u.i * 0.3, u.i === 2 ? -0.1 : 0], bd: [-0.85, 0.04, -0.9] };
      if (u.i === 1) pose.bd = [-1.0, 0.1, -1.5];
      pose = brasTire(p, ry, ech, pose, "g", dirCol(p), 0.93 + 0.02 * Math.sin(T * 11));
      A.push(lina(T, p, ry, ech, pose, [F("normal", "triste", "doux", [0.5, -0.1]), F("normal", "doux", "sourire", [0.4, -0.2]), F("plisse", "doux", "ferme", [0.5, 0]), F("normal", "triste", "doux", [0.5, -0.1])][u.i], { neige: u.i === 0 || u.i === 3 ? 0.8 : 0, pliG: 0.2, o: { posture: "assis", etat: { apparait: true, touche: [], saisit: ["marche", "socle", "maison"] } } }));
      break;
    }
    case "dort": {
      const p: V3 = [LIT[0] + 0.55, LIT_H + 0.2, LIT[2] + 0.08], ry = PI / 2, rx = -PI / 2, r = 0.02 * Math.sin(T * 1.9);
      let pose: Pose = { y: 0, torse: 0.2 + r, tete: [-0.28, 0.12, 0.06], bg: [-1.6, 0, -0.1], bd: [-0.5, 0.12, -0.9], jg: [-0.1, 0.05, 0.1], jd: [-0.06, 0.05, 0.1] };
      pose = brasTire(p, ry, ECH.lina, pose, "g", [PASSE[0] - p[0] + 1.5, PASSE[1] - p[1] - 0.2, PASSE[2] - p[2] + 0.55], 0.95 + 0.02 * Math.sin(T * 7), rx);
      A.push(lina(T, p, ry, ECH.lina, pose, F("ferme", "doux", "doux"), { style: LINA_DODO, pliG: 0.3, o: { rx, posture: "couche", etat: { enLair: true, saisit: ["lit", "tete de lit"] } } }));
      break;
    }
    case "coupe": case "non": {
      const no = s === "non", p = sur(0, 0.6), ry = no ? 0.72 : 0.05, cx = e.ciseaux, col = dirCol(p);
      const recul = [0, 1, 2].map((i) => sursaut(T, cx[i] + 0.08, 9, 0.22) * (T > cx[i] ? 1 : 0)).reduce((a, b) => a + b, 0);
      const k1 = k01(T, e.c.non + 0.05, e.c.non + 0.4), k2 = fen(T, t(d, 6, 9) - 0.15, t(d, 6, 9) + 0.25, t(d, 6, 13), t(d, 6, 15) + 0.2);
      let pose = tient(T, p, ry, ECH.lina, { torse: no ? 0.02 : -0.05 - 0.05 * recul, tete: no ? [mel(-0.45, mel(-0.42, 0.55, k2), k1), mel(0.05, -0.08, k2), -0.06 * k1] : [mel3(mel3([-0.5, 0.1, 0], [0.5, 0.05, 0], k01(T, cx[1] - 0.1, cx[1] + 0.08)), [-0.1, -0.35, 0], k01(T, cx[2] - 0.1, cx[2] + 0.08))[0], mel(0.08, -0.32, k01(T, cx[2] - 0.1, cx[2] + 0.08)), 0], bg: [-0.6, 0.2, -0.6], bd: [-0.6, 0.1, -0.9] }, 0, no ? 0 : 0.2);
      if (no) { const h = loc(p, ry, ECH.lina, [mel(0.72, 0.6, k1), mel(1.35, 1.42, k1), mel(0.3, 0.42, k1)]); pose = saisir(p, ry, ECH.lina, pose, { g: h, d: add(loc(p, ry, ECH.lina, [mel(0.2, 0.36, k1), mel(1.2, 1.36, k1), 0.5]), [0, 0, 0]) }); }
      else pose = saisir(p, ry, ECH.lina, pose, { g: loc(p, ry, ECH.lina, [0.86, 1.3, -0.1]), d: loc(p, ry, ECH.lina, [0.3, 1.2, 0.42]) });
      const f = no ? (k2 > 0.4 ? F("normal", "doux", "sourire", [0.6, -0.1]) : F("normal", "colere", "ferme", [-0.1, 0])) : F("grand", "inquiet", T > cx[2] ? "o" : "pince", [T > cx[2] ? 0 : T > cx[1] ? 0.7 : -0.7, T > cx[2] ? -0.8 : 0.1]);
      A.push(lina(T, p, ry, ECH.lina, pose, f, { pliG: 0.5, pliD: 0.7 }));
      const PQ: Array<[string, Style, number, V3, number, number, V3, number]> = [
        ["voisin", VOISIN, ECH.voisin, sur(-1.28, 1.25), 0.62, 0, [-0.62, 1.72, 1.55], 0.62],
        ["voisine", VOISINE, ECH.voisine, sur(1.42, 1.05), -0.55, 1, [0.78, 1.72, 1.45], 1.25],
        ["roux", ROUX, 1.06, sur(-1.15, -0.75), 0.42, 2, [-0.35, 2.9, -0.35], 2.7],
      ];
      for (const [id, st, ech, q, r, i, c, taille] of PQ) {
        if (no && i === 1) continue;
        const k = no ? 1 - 0.45 * k01(T, e.c.non + 0.5, e.c.non + 1.1) : k01(T, cx[i], cx[i] + 0.12), sn = sursaut(T, cx[i] + 0.12, 15, 0.12) * (T > cx[i] + 0.1 ? 0.05 : 0);
        const repos: V3 = i === 2 ? add(q, [0.3, 1.5, 0.5]) : add(q, [i ? -0.25 : 0.25, 1.05, 0.35]), m = mv(repos, [c[0], c[1] + q[1], c[2]], k);
        let po = tient(T, q, r, ech, { torse: 0.12 * k + sn, tete: regarde(q, r, ech, teteA(p, ECH.lina), 0.8), bg: [-0.5, 0.05, -0.8], bd: [-0.8, 0, -1.0] }, i + 2);
        const ec = i === 2 ? 0.3 : 0.08;
        po = saisir(q, r, ech, po, i === 0 ? { d: m } : { g: loc(m, r, 1, [ec, 0, 0]), d: loc(m, r, 1, [-ec, i === 2 ? 0.06 : 0, 0]) });
        A.push(simple(id, st, ech, q, r, po, vis(T, i + 4, F(i === 2 ? "haut" : "normal", "inquiet", i ? "triste" : "pince", [i === 1 ? -0.5 : 0.5, 0.2], i === 0 ? RIDES : [])), { etat: { glisse: true } }, (L, _sq, T0) => {
          const ang = i === 0 ? -0.75 : i === 1 ? 0.7 : -0.62;
          ciseaux(L, tr(null, add(m, i === 2 ? [0.26, 0.42, 0.1] : [i ? -0.1 : 0.1, 0.24 * taille, 0.05]), [0, 0, ang]), taille, 0.5 + 0.28 * Math.sin(T0 * 11 + i), ["#2E8A86", "#D89A2E", "#4A5AA0"][i]);
        }, [0.8, 0.8]));
      }
      break;
    }
    case "attrape": { // tournée vers la montagne, donc vers nous
      const p = sur(LINA_F[0], LINA_F[2]), ry = PI - 0.05, pr = k01(T, e.saisit - 0.3, e.saisit), tend = k01(T, e.saisit + 0.15, e.saisit + 0.6);
      const voit = k01(T, e.c.attrape + 1.0, e.c.attrape + 1.35), prise = k01(T, e.saisit - 0.5, e.saisit - 0.1);
      let pose = tient(T, p, ry, ECH.lina, { torse: 0.05 + 0.03 * Math.sin(T * 5.5) * (1 - pr) - 0.1 * tend, tete: [mel(-0.05, mel(0.42, 0.05, prise), voit), mel(0.26, 0.05, voit), 0.03], bd: [-0.2, 0.06, -0.3] }, 0, 0.4);
      pose = brasTire(p, ry, ECH.lina, pose, "g", dirCol(p), 0.93, 0, 1 - pr);
      if (pr > 0) pose = saisir(p, ry, ECH.lina, pose, { g: add(filFile(-0.78), [0.16, 0.1, 0]), d: add(filFile(-0.46), [0.18, 0.1, 0]) }, pr);
      A.push(lina(T, p, ry, ECH.lina, pose, tend > 0.4 ? F("plisse", "colere", "pince", [0, 0], [], 1) : voit < 0.5 ? F("bas", "triste", "triste", [0, 0.3], ["joues"], 2) : F("normal", "triste", "pince", [prise > 0.5 ? 0 : 0.4, 0], ["joues"], 2), { pliG: 0.2 + 0.7 * pr, pliD: 0.2 + 0.7 * pr }));
      break;
    }
    case "renfort": case "ville": case "lache": {
      const eff = s === "renfort" ? k01(T, e.c.renfort - 0.05, e.c.renfort + 0.2) : 1;
      const q = { x: LINA_F[0], z: LINA_F[2], ech: ECH.lina, g: 0 }, r = tireur(d, T, q, 0, eff);
      if (r.chute > 0) { // elle tombe assise, pas à la renverse
        const k = lisse(borne(r.chute * 1.1)), pp: V3 = [q.x, 0, q.z + 0.35 * k], rx = mel(-0.38, 0, k);
        pp[1] = solRue(0, pp[2]) + 0.24 * Math.sin(PI * borne(r.chute * 1.1));
        const deb = penche(pp, PI, ECH.lina, rx, { y: -0.12, torse: 0.18, tete: [0, 0.1, 0], bg: [-1.2, 0, -0.4], bd: [-1.2, 0, -0.4], jg: [0], jd: [0] }, 0.3, solRue);
        const ass = parTerre(T, 0, 0.35, { torse: -0.16 + 0.12 * k01(T, e.rupture + 0.9, e.rupture + 1.4), tete: [0, -0.05, 0], bg: [-1.75, 0.35, -0.5], bd: [-2.0, 0.55, -0.4] });
        A.push(lina(T, pp, PI, ECH.lina, mixP(deb, ass, k), F("grand", "haut", "o", [0, -0.2]), { pliG: 0.1, pliD: 0.1, neige: k, o: { rx, posture: k > 0.5 ? "assis" : "debout", etat: { enLair: r.chute < 1, glisse: true, saisit: ["sol"] } } }));
      } else A.push(lina(T, r.p, r.ry, ECH.lina, r.pose, F("plisse", "colere", s === "renfort" && T > e.vois ? "force" : "pince", [0, 0], ["joues"], 1), { pliG: 0.9, pliD: 0.9, o: { rx: r.rx, etat: { glisse: true } } }));
      const duo: Array<["coiffeur" | "voisine", ReturnType<typeof trajet>, number, number, number]> = [["coiffeur", COURSE_COIF(d), e.coif, FILE_X - 0.42, 1.7], ["voisine", COURSE_VOIS(d), e.vois, FILE_X + 0.42, 3.3]];
      duo.forEach(([id, tj, quand, x, z], i) => {
        const ech = id === "coiffeur" ? ECH.coiffeur : ECH.voisine, k = s === "renfort" ? k01(T, quand + 0.02, quand + 0.26) : 1;
        let p: V3, ry: number, rx: number, pose: Pose, ch = 0;
        if (k <= 0) { const m = suit(tj, T, ech, solRue); p = m.p; ry = m.ry; pose = m.pose; rx = 0; pose.bg = mixM(pose.bg, [-1.4, 0, -0.5], k01(T, quand - 0.35, quand)); pose.bd = mixM(pose.bd, [-1.4, 0, -0.5], k01(T, quand - 0.35, quand)); }
        else { const w = tireur(d, T, { x, z, ech, g: i + 1 }, i + 1, k); p = w.p; ry = w.ry; rx = w.rx; pose = w.pose; ch = w.chute; if (k < 1) { const m = suit(tj, T, ech, solRue); pose = { ...pose, bg: mixM([-1.4, 0, -0.5], pose.bg, k), bd: mixM([-1.4, 0, -0.5], pose.bd, k) }; void m; } }
        const o: Partial<ActeurM> & { rx?: number } = { rx, posture: ch > 0.5 ? "couche" : "debout", etat: { enLair: ch > 0 && ch < 1, glisse: true, saisit: ["sol"] } };
        const f = ch > 0 ? F("grand", "haut", "o", [0, -0.3]) : k > 0 ? F("plisse", "colere", "force") : F("grand", "colere", "pince");
        A.push(id === "coiffeur" ? coif(T, p, ry, pose, f, { nd: 0, o, pliG: 0.8, pliD: 0.8, tenu: (L, sq) => { for (let j = 0; j < 7; j++) { const c = j % 2 ? sq.torse : j % 3 ? sq.jambeG : sq.brasD, h = pt(c, [0.2 * (j % 3 - 1), 0.1, -0.2]); boutFil(L, h, T, j); } } }) : simple("voisine", VOISINE, ech, p, ry, pose, f, o, undefined, [0.8, 0.8]));
      });
      if (s !== "renfort") A.push(...foule(d, T));
      break;
    }
    case "mou": case "fini": {
      const p: V3 = [LINA_F[0], solRue(0, 0.35), 0.35], ry = PI, fi = s === "fini", tire = fen(T, t(d, 8, 10) - 0.25, t(d, 8, 10), t(d, 8, 11), t(d, 8, 11) + 0.4), m = k01(T, e.main, e.main + 0.45), pl = k01(T, t(d, 8, 13) + 0.15, t(d, 8, 13) + 0.8);
      let pose = parTerre(T, 0, 0.62, { torse: (fi ? 0.14 : 0.08) + 0.06 * pl, tete: fi ? [mel(-0.05, 0.06, m), mel(0.22, 0.4, pl), 0.04] : [-0.12, mel(0.26, 0.12, tire), 0], bg: [-0.9, 0.05, -0.9], bd: [-0.55, 0.1, -0.7] });
      const h = loc(p, ry, ECH.lina, fi ? [0.32, mel(0.98, 0.72, pl), 0.72] : [mel(0.42, 0.5, tire), mel(1.02, 1.3, tire), 0.78]);
      pose = saisir(p, ry, ECH.lina, pose, { g: h, d: loc(p, ry, ECH.lina, [-0.42, 0.72, 0.62]) });
      A.push(lina(T, p, ry, ECH.lina, pose, fi ? F(pl > 0.5 ? "ferme" : "bas", "triste", "triste", [0, 0.4], ["joues"], pl > 0.3 ? 2 : 1) : tire > 0.4 ? F("grand", "triste", "pince", [0.3, 0.5], [], 1) : F("bas", "triste", "o", [0.2, 0.5], [], 1), { pliG: 0.15, pliD: 0.4, neige: 1, o: { posture: "assis", etat: { touche: ["voisin"], saisit: ["sol"] } } }));
      if (fi) {
        const v = sur(-0.86, 0.62), rv = 2.1;
        let po = tient(T, v, rv, ECH.voisin, { torse: 0.2, tete: regarde(v, rv, ECH.voisin, [p[0], p[1] + 1.2, p[2] - 0.3], 0.55), bg: [-0.15, 0.06, -0.3], bd: [-0.4, 0.05, -0.4], y: -0.05 }, 3);
        const ep = loc(p, ry, ECH.lina, [0.62, 1.2, 0.0]);
        po = saisir(v, rv, ECH.voisin, po, { d: [ep[0], ep[1] + 0.03, ep[2]] }, mel(0.35, 1, m));
        A.push(simple("voisin", VOISIN, ECH.voisin, v, rv, po, F("normal", "triste", "triste", [0.2, 0.4], RIDES), { ouv: dit(d, T, 8, 12, 15), etat: { touche: ["lina"] } }, undefined, [0.3, 0.15]));
        for (const [i, x, z, r, st] of [[0, 1.5, 3.4, PI + 0.3, COIF], [1, 0.35, 5.2, PI, VOISINE], [2, -1.75, 4.6, PI - 0.4, ROUX], [3, 1.7, 7.2, PI + 0.3, VILLE[0]], [4, -0.8, 7.6, PI, VILLE[3]], [5, -2.0, 9.4, PI - 0.2, VILLE[5]], [6, 0.7, 9.6, PI, VILLE[4]]] as Array<[number, number, number, number, Style]>) { const q = sur(x, z); A.push(simple(`triste${i}`, st, 0.98, q, r, tient(T, q, r, 0.98, { torse: 0.12, tete: [0.1 * (i % 3 - 1), 0.42, 0], bg: [-0.35, -0.25, -0.9], bd: [-0.35, -0.25, -0.9] }, i), F("bas", "triste", "triste"), { figurant: true })); }
      } else { // assis ou à genoux dans la neige, sonnés
        for (const [i, x, z, r, st] of [[0, -1.7, 4.2, PI - 0.5, COIF], [1, 1.75, 3.7, PI + 0.4, VOISINE], [2, -1.5, 6.0, PI - 0.2, ROUX], [3, 1.2, 6.2, PI, VILLE[0]], [4, -0.3, 7.6, PI, VILLE[3]], [5, 1.9, 8.6, PI, VILLE[5]]] as Array<[number, number, number, number, Style]>) { const q = sur(x, z); A.push(simple(`sonne${i}`, st, 0.98, q, r, parTerre(T, i, 0.7, { torse: 0.12, tete: [0.2 * (i % 3 - 1), 0.3, 0], bg: [-1.1, 0.1, -0.8], bd: [-1.1, 0.1, -0.8] }), F("normal", "triste", "o"), { figurant: true, posture: "assis", etat: { saisit: ["sol"] } })); }
      }
      break;
    }
    case "rentre": {
      const a = trajet([[0.12, -1.72], [0.56, -0.8]], e.c.rentre - 0.3, 2.3, { ryFin: 0.08 }), b = trajet([[0.56, -0.8], [0.52, 0.2], [0.5, 1.35]], e.glisseMur + 0.62, 2.0, { ry0: 0.08, ryFin: 0.0 });
      const j = T < e.glisseMur + 0.5 ? a : b, m = suit(j, T, ECH.lina, () => 0, { amp: 0.45, haut: { torse: 0.16 } }), h = fen(T, e.glisseMur - 0.35, e.glisseMur, e.glisseMur + 0.3, e.glisseMur + 0.65);
      let pose: Pose = { ...m.pose, tete: [mel(-0.12, 0.1, h), mel(0.16, 0.06, h), 0.05] };
      if (h > 0) pose = saisir(m.p, m.ry, ECH.lina, pose, { g: [1.12, 1.82, -1.95] }, h * 0.85);
      A.push(lina(T, m.p, m.ry, ECH.lina, pose, F("bas", "triste", "triste", [0, 0.4], ["joues"], 1), { neige: 1, pliG: 0.2 }));
      break;
    }
    case "bouge": case "glisse": case "retient": {
      const p: V3 = [ASSISE_NUIT[0], 0, ASSISE_NUIT[2]], ret = s === "retient", vu = k01(T, e.tic + 0.06, e.tic + 0.22), av = ret ? 1 : s === "glisse" ? 0.7 : 0;
      const pq: V3 = [p[0] - 0.15 * av, 0, p[2] - 0.45 * av], ry = PI + 0.05;
      const ouv = k01(T, e.ouvre + 0.05, e.ouvre + 0.45), souf = ret ? 1 - k01(T, e.c.retient + 0.1, e.c.retient + 0.5) : 0.3;
      let pose: Pose;
      if (av > 0.5) { pose = respire({ ...aGenoux(T, 0.05, { torse: mel(0.34, 0.2, ouv), tete: [0, mel(0.02, -0.18, ouv), 0], bg: [-1.0, 0.1, -0.4], bd: [-0.9, 0.05, -0.8] }) }, T, 0, souf * 0.6); pose = saisir(pq, ry, ECH.lina, pose, { d: loc(pq, ry, ECH.lina, [-0.3, 1.0, 0.45]) }); if (ret) pose = saisir(pq, ry, ECH.lina, pose, { g: loc(pq, ry, ECH.lina, [0.42, mel(0.5, 1.12, k01(T, e.c.retient + 0.25, e.c.retient + 0.75)), 0.72]) }); }
      else pose = parTerre(T, 0, 1.0, { torse: mel(0.3, 0.12, vu), tete: [mel(0.05, 0.12, vu), mel(0.24, 0.06, vu), 0], bg: [-1.0, 0.1, -0.35], bd: [-1.05, 0.06, -0.35] });
      const f = ret ? (ouv > 0.35 ? F("grand", "haut", "o", [0, -0.35], ["joues"], 1) : F("grand", "inquiet", "pince", [0, 0.1], ["joues"], 1)) : vu > 0.5 ? F("grand", "haut", "pince", [0.1, 0.6], ["joues"], 1) : F("bas", "triste", "triste", [0, 0.4], ["joues"], 1);
      A.push(lina(T, pq, ry, ECH.lina, pose, f, { neige: 0.5, pliG: 0.2, pliD: 0.5, o: { posture: av > 0.5 ? "genoux" : "assis", etat: { saisit: ["sol", "tapis"] } } }));
      if (ret && T > e.ouvre - 0.1) A.push(papaPelote(d, T));
      break;
    }
    case "pelote": case "perdu": {
      A.push(papaPelote(d, T));
      const p: V3 = [2.05, 0, 1.2], ry = PI + 0.6, deb = k01(T, e.c.pelote + 0.3, e.c.pelote + 1.1);
      let pose = mixP(aGenoux(T, 0.05, { torse: 0.15 }), plante(p, ry, ECH.lina, { ...tient(T, p, ry, ECH.lina), torse: 0.05 }), deb);
      pose = { ...pose, tete: [0.1, -0.12, 0], bd: [-1.7, -0.35, -1.9] };
      if (s === "pelote") A.push(lina(T, p, ry, ECH.lina, pose, F("grand", "haut", "o"), { neige: 0.3, o: { posture: deb > 0.8 ? "debout" : "genoux", etat: { enLair: true } } }));
      break;
    }
    case "calin": { // de profil tous les deux dans l'entrée : elle arrive à gauche, joue contre son manteau, visage tourné vers nous ; il penche la tête sur elle
      const c = k01(T, e.contact - 0.1, e.contact + 0.16), serre = k01(T, e.contact + 0.05, e.contact + 0.6), ch = sursaut(T, e.contact, 8, 0.2) * (T > e.contact ? 0.07 : 0), berce = 0.03 * Math.sin((T - e.contact) * 2.2) * serre;
      const pp: V3 = [1.04, 0, -0.75], rp = mel(-0.95, -PI / 2 + 0.12, c), fin: V3 = [0.0, 0, -0.72];
      let b = tient(T, pp, rp, ECH.papa, { torse: mel(0.02, 0.05, serre) - ch, roulis: berce, tete: [mel(-0.15, 0.5, serre), mel(0.14, 0.22, serre), mel(0, 0.04, serre)], bg: [-1.3, 0.62, -0.25], bd: [-1.3, 0.62, -0.25] }, 2);
      if (c > 0) b = saisir(pp, rp, ECH.papa, b, { g: [fin[0] - 0.3, 1.02, fin[2] + 0.3], d: [fin[0] - 0.34, 1.3, fin[2] - 0.22] }, c);
      A.push(papa(T, pp, rp, b, T < e.contact ? F("normal", "haut", "sourire", [0, 0.2], ["joues"], 1) : F("ferme", "triste", "sourire", [0, 0], ["joues"], 2), { givre: 1, pliG: 0.4, pliD: 0.4, o: { etat: { touche: ["lina"], saisit: ["tapis"] } } }));
      const j = trajet([[-1.95, 0.42], [-0.85, 0.24], [fin[0], fin[2]]], e.court, 5.2, { ryFin: PI / 2, arrivee: e.contact - 0.02 }), m = suit(j, T, ECH.lina, () => 0, { amp: 0.8 });
      let q: Pose = { ...m.pose };
      const ba = k01(T, e.contact - 0.24, e.contact - 0.02), ouvert: [number, number, number] = [-1.45, 0.55, -0.2];
      q.bg = mixM(q.bg, ouvert, ba); q.bd = mixM(q.bd, ouvert, ba);
      q = { ...q, torse: mel(q.torse ?? 0, 0.1, c), roulis: berce, tete: [mel(Math.max(-1.3, Math.min(-0.6, 0.5 - m.ry)), -1.02, serre), mel(0, 0.05, serre), mel(0, -0.06, serre)] };
      if (c > 0) q = saisir(m.p, m.ry, ECH.lina, q, { g: [pp[0] - 0.12, 1.2, pp[2] - 0.56], d: [pp[0] - 0.16, 1.16, pp[2] + 0.56] }, c);
      A.push(lina(T, m.p, m.ry, ECH.lina, q, T < e.contact - 0.1 ? F("grand", "triste", "rire", [0, 0], ["joues"], 2) : F(T > e.contact + 1.5 ? "ferme" : "normal", "triste", "sourire", [0, 0], ["joues"], 2), { pliG: 0.3, pliD: 0.3, o: { etat: { touche: ["papa"], enLair: false } } }));
      break;
    }
    case "poignets": {
      const pp: V3 = [0.78, 0, -0.3], pl: V3 = [-0.62, 0, -0.05], rp = -0.38, rl = 0.42, k = k01(T, e.c.poignets + 0.15, e.c.poignets + 0.9);
      let b = aGenoux(T, 0.9, { torse: 0.14, tete: [-0.12, 0.3, 0.05], bg: [-0.3, 0.05, -0.4], bd: [-1.2, 0, -0.6] }, 2);
      b = saisir(pp, rp, ECH.papa, b, { d: [mel(0.36, 0.22, k), 1.12, 0.62], g: [0.1, 1.05, 0.55] });
      let a = tient(T, pl, rl, ECH.lina, { torse: 0.1, tete: [0.12, 0.3, -0.05], bd: [-0.2, 0.05, -0.4], bg: [-1.2, 0, -0.6] }, 0);
      a = saisir(pl, rl, ECH.lina, a, { g: [mel(-0.34, -0.2, k), 1.12, 0.62] });
      A.push(papa(T, pp, rp, b, F("bas", "doux", "sourire", [0, 0.3], ["joues"], 1), { style: PAPA_TETE, givre: 0.5, pliD: 0.12, o: { posture: "genoux", etat: { touche: ["lina"] } } }));
      A.push(lina(T, pl, rl, ECH.lina, a, F("bas", "doux", "sourire", [0, 0.3], ["joues"], 1), { style: LINA_BONNET, pliG: 0.12, o: { etat: { touche: ["papa"] } } }));
      break;
    }
    case "abonne": case "question": {
      const qn = s === "question", pl = sur(-0.45, 1.4), pp = sur(0.95, 1.1), rl = qn ? 0.02 : 0.1, rp = qn ? -0.1 : -0.12, bras = k01(T, e.c.abonne + 0.4, e.c.abonne + 0.9), enc = k01(T, e.encore - 0.35, e.encore);
      let b = tient(T, pp, rp, ECH.papa, { tete: qn ? [mel(-0.35, -0.05, k01(T, e.c.question + 1.2, e.c.question + 1.8)), 0.08, 0.04] : [-0.28, 0.12, 0.04], bg: [-0.2, 0.08, -0.4], bd: [-0.4, 0.1, -0.3] }, 2);
      let a = tient(T, pl, rl, ECH.lina, { torse: 0.02, tete: qn ? [0.03, -0.04, 0.05 * Math.sin(T * 1.1)] : [mel(0.32, 0.05, k01(T, e.c.abonne + 0.9, e.c.abonne + 1.4)), -0.06, 0], bd: qn ? [-0.35, 0.05, -0.6] : mixM([-0.2, 0.06, -0.3], [-2.75, 0.3, -0.3 + 0.35 * Math.sin(T * 9)], bras * (1 - k01(T, e.c.abonne + 2.1, e.c.abonne + 2.6))), bg: [-0.4, 0.1, -0.3] }, 0);
      const mi = mv(add(pl, [0.62, 1.12, 0.3]), add(pp, [-0.62, 1.12, 0.3]), 0.5), dy = 0.02 * Math.sin(T * 1.7);
      a = saisir(pl, rl, ECH.lina, a, { g: add(mi, [-0.12, dy, 0]) }); b = saisir(pp, rp, ECH.papa, b, { d: add(mi, [0.12, dy + 0.03, 0]) });
      A.push(papa(T, pp, rp, b, qn ? F("normal", "doux", "sourire", [enc * -0.1, 0.1], ["joues"]) : vis(T, 3, F("normal", "doux", "sourire", [-0.3, 0.2], ["joues"])), { style: PAPA_TETE, pliD: 0.6, givre: 0, o: { etat: { touche: ["lina"] } } }));
      A.push(lina(T, pl, rl, ECH.lina, a, qn ? F("normal", enc > 0.5 ? "haut" : "doux", "doux", [0, 0], ["joues"]) : F("joie", "haut", "sourire", [0, 0], ["joues"]), { style: LINA_BONNET, pliG: 0.6, o: { etat: { touche: ["papa"] } } }));
      const FETE: Array<[string, Style, number, number, number]> = [["coiffeur", COIF, 1, -2.05, -2.0], ["voisine", VOISINE, 0.95, 2.0, -2.9], ["voisin", VOISIN, 0.98, 2.1, -4.4], ["f1", ROUX, 1.06, -2.0, -4.6], ["f2", COPINE, 0.8, -1.0, -3.4], ["f3", GOSSE, 0.66, -0.3, -4.9], ["f4", VILLE[0], 0.95, 0.75, -6.4], ["f5", VILLE[5], 0.98, -1.4, -7.4], ["f6", VILLE[2], 0.7, 1.9, -7.6]];
      FETE.forEach(([id, st, ech, x, z], i) => { if (qn && x > -1.6 && x < 1.2 && z > -4) return; const p = sur(x, z), ry = 0.12 * (x > 0 ? -1 : 1), saut = 0; A.push(simple(id, st, ech, p, ry, tient(T, p, ry, ech, { bg: i % 3 ? [-2.7, 0.35, -0.3 + 0.3 * Math.sin(T * 8 + i)] : [-1.3, -0.5 + 0.24 * Math.sin(T * 13 + i), -0.9], bd: i % 3 === 2 ? [-0.2, 0.06, -0.3] : i % 3 ? [-2.7, 0.35, -0.3 + 0.3 * Math.sin(T * 8 + i + 1)] : [-1.3, -0.5 + 0.24 * Math.sin(T * 13 + i), -0.9], tete: [0, 0.02, 0.06 * Math.sin(T * 4 + i)] }, i), F("joie", "haut", i % 2 ? "rire" : "sourire", [0, 0], id === "voisin" ? RIDES : id === "coiffeur" ? ["moustache"] : ["joues"]), { figurant: true }, id === "coiffeur" ? (L, sq) => motifs(L, sq) : undefined)); void saut; });
      break;
    }
  }
  return A;
}
const mel3 = (a: [number, number, number?], b: [number, number, number?], k: number): [number, number, number] => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2] ?? 0, b[2] ?? 0, k)];

// ------------------------------------------------------------------ Papa et la pelote
export const R_PEL = 0.76;
/** Centre de la pelote (monde). */
export function pelote(d: Donnees, T: number): { c: V3; r: number; tour: number } {
  const e = E(d), s = seg(d, T);
  if (s === "calin") { const u = Math.max(0, T - e.lache), x = 1.5 * (1 - Math.exp(-u * 1.5)); return { c: [1.42 + x * 0.32, R_PEL + 0.42 * Math.max(0, 1 - u * 3.4) ** 2, 0.85 + x * 0.42], r: R_PEL, tour: x / R_PEL }; }
  if (s === "abonne" || s === "question") return { c: [-1.72, solRue(0, 0.5) + R_PEL - 0.03, 0.5], r: R_PEL, tour: 0.4 };
  const p = papaP(d, T);
  return { c: [p[0], p[1] + 1.18 + 0.02 * Math.sin(T * 2), p[2] + 1.0], r: R_PEL, tour: 0.02 * Math.sin(T * 2) };
}
const papaP = (d: Donnees, T: number): V3 => [0, 0, mel(-3.6, -2.72, k01(T, E(d).ouvre + 0.1, E(d).ouvre + 0.75))];
function papaPelote(d: Donnees, T: number): ActeurM {
  const e = E(d), p = papaP(d, T), c = pelote(d, T).c, s = seg(d, T), j = trajet([[0, -3.6], [0, -2.72]], e.ouvre + 0.05, 1.5, { arrivee: e.ouvre + 0.8 });
  const m = suit(j, T, ECH.papa, () => 0), q: V3 = m.p;
  let pose: Pose = { ...m.pose, torse: 0.0, tete: [0, 0.12 + 0.04 * Math.sin(T * 1.8), 0.06 * k01(T, t(d, 10, 7), t(d, 10, 8))] };
  pose = saisir(q, 0, ECH.papa, respire(pose, T, 0, s === "retient" ? 0.5 : 0.25), { g: [c[0] + 0.62, c[1] - 0.22, c[2] - 0.3], d: [c[0] - 0.62, c[1] - 0.22, c[2] - 0.3] });
  const L = T > t(d, 10, 7) - 0.1;
  void p;
  return papa(T, q, 0, pose, L ? F("normal", "triste", "doux", [0, 0.25], ["joues"], 2) : F("normal", "doux", "sourire", [0, 0.25], ["joues"], 1), { ouv: s === "retient" ? undefined : dit(d, T, 10, 0, 9), givre: 1.2, pliG: 0.2, pliD: 0.2, o: { etat: { saisit: ["porte"] } } });
}

// ------------------------------------------------------------------ Accessoires
function ballon(L: ListeO, c: V3, r: number, a: number): void {
  sp(L, c, [2 * r, 2 * r, 2 * r], "#F4F6FA", "lisse");
  for (let i = 0; i < 8; i++) { const y = 1 - (2 * (i + 0.5)) / 8, q = Math.sqrt(1 - y * y), t0 = i * 2.4 + a; sp(L, [c[0] + Math.cos(t0) * q * r * 0.86, c[1] + y * r * 0.86, c[2] + Math.sin(t0) * q * r * 0.86], [r * 0.62, r * 0.62, r * 0.62], "#2E5AA8", "lisse"); }
}
function cabas(L: ListeO, M: M4): void {
  bx(L, [0, -1.05, 0], [0.34, 0.6, 0.62], "#C8A06A", "papier", undefined, M, undefined, false);
  for (let i = 0; i < 3; i++) bx(L, [0.02, -0.68 + 0.05 * i, -0.18 + 0.18 * i], [0.12, 0.4, 0.12], ["#E0B070", "#5E9A46", "#E0B070"][i], "mat", [0.15 * (i - 1), 0, 0.1], M, undefined, false);
  for (const z of [-0.16, 0.16]) bx(L, [0, -0.64, z], [0.04, 0.3, 0.05], "#8A6A3E", "tissu", undefined, M, undefined, false);
}
export function telephone(L: ListeO, M: M4): void {
  bx(L, [0, 0, 0], [0.07, 0.5, 0.26], "#22262E", "lisse", undefined, M, undefined, false); bx(L, [-0.04, 0, 0], [0.012, 0.42, 0.21], "#A8E0FF", "lum", undefined, M, 1.1, false);
}
/** Cape de coiffeur. */
function cape(L: ListeO, sq: SqP): void {
  const c = "#F2F4F8";
  bx(L, [0, 0.44, 0.06], [1.5, 1.06, 0.86], c, "tissu", undefined, sq.torse, undefined, false); bx(L, [0, 0.97, 0.02], [0.66, 0.14, 0.62], "#7FA9A6", "tissu", undefined, sq.torse, undefined, false);
  for (const j of [sq.jambeG, sq.jambeD]) bx(L, [0, -0.26, 0], [0.62, 0.66, 0.6], c, "tissu", undefined, j, undefined, false);
  for (let i = 0; i < 9; i++) bx(L, [-0.5 + 0.12 * i, 0.5 + 0.3 * (alea(i * 3) - 0.3), 0.5], [0.16, 0.03, 0.02], i % 2 ? "#6A4426" : "#8A5A32", "mat", [0, 0, i], sq.torse, undefined, false);
}
/** Bout de fil arraché qui flotte derrière le coiffeur : il s'est décroché de sa toile pour venir. */
function boutFil(L: ListeO, h: V3, T: number, i: number): void {
  let p = h;
  for (let k = 1; k <= 5; k++) { const q: V3 = [h[0] + 0.07 * k * Math.sin(T * 9 + i + k), h[1] - 0.03 * k * k * 0.5 + 0.05 * Math.sin(T * 12 + i * 2 + k), h[2] + 0.13 * k]; tube(L, p, q, 0.026, "#FF1E34", "lum", 1); p = q; }
}
/** Saison du plan « saisons » : hiver, printemps, automne, hiver ; `u` = avancement dans la saison. */
export function saison(d: Donnees, T: number): { i: number; u: number; lieu: string } {
  const e = E(d), a = e.c.saisons, b = e.c.dort, x = borne((T - a) / (b - a), 0, 0.9999) * 4, i = Math.floor(x);
  return { i, u: x - i, lieu: ["jour", "printemps", "automne", "gris"][i] };
}

// ------------------------------------------------------------------ Mémoire (le dessin, les effets, les plans et le détecteur lisent les mêmes corps)
const memo = new WeakMap<Donnees, Map<number, ActeurM[]>>();
export function gens(d: Donnees, T: number): ActeurM[] {
  let m = memo.get(d);
  if (!m) memo.set(d, (m = new Map()));
  const k = Math.round(T * 1000);
  let A = m.get(k);
  if (!A) { if (m.size > 12) m.clear(); m.set(k, (A = calc(d, T))); }
  return A;
}
export const sqDe = (d: Donnees, T: number, id: string): SqP | undefined => gens(d, T).find((a) => a.id === id)?.sq as SqP | undefined;
export { DESSUS, DEVANT, H_FIL };
