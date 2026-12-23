/** « Gaston » (pinces) — les personnages : Lenny (14 ans), Malo (6 ans, manteau jaune, moufles rouges), le forain, quelques passants. PUR. */
import { acteur, F, type ActeurM, type Face, type Style } from "../atelier/persos";
import { bx, cy, pq, type ListeO } from "../atelier/dessin";
import { dit, t, type Donnees } from "../atelier/temps";
import { texEcran } from "../atelier/toile";
import { alea, borne, debout, fen, k01, lisse, mel, mixM, pt, tr, type M4, type Mb, type Pose, type V3 } from "../fleurs/poses";
import { assisSur, choc, mainDe, mixP, plante, regarde, respire, saisir, squelette, suit, trajet } from "../physique/mouvement";
import { BANC, CAISSE, E, FENTE, FORAIN_VIENT, H, JOY, LENNY_FOIRE, MALO_C, MALO_FILE, MALO_FOIRE, MZ, PI, PLANCHER, levee, vecu } from "./histoire";
import { gaston, peluche, so } from "./peluches";
import { LIT } from "./lieux";
import { texPiece } from "./toile";

type Sq = ReturnType<typeof squelette>;
export const EL = 0.88, EM = 0.62, EF = 1.02;
const LENNY: Style = { peau: "#EDBE96", poil: "#4A2C1A", coupe: "petard", tenue: "veste", haut: "#2C4A86", bas: "#2A2E3E", pied: "#E8E4DA", c2: "#F0803A", mhaut: "lisse", iris: "#4A6A8A" };
const MALO: Style = { peau: "#F2C8A2", poil: "#6A3E22", coupe: "meche", tenue: "manteau", haut: "#F6C22E", bas: "#3E6A9A", pied: "#D0402E", c2: "#E8A81E", semelle: "#F2EEE6", mhaut: "tissu", iris: "#6A4A2A" };
const FORAIN: Style = { peau: "#E2AE88", poil: "#E8E2D6", coupe: "tonsure", tenue: "manteau", haut: "#6A4632", bas: "#3A3A44", pied: "#3A2418", c2: "#8A6040", c3: "#A8323E", acc: ["casquette", "echarpe"], iris: "#5A7A8A" };
const LENNY_ETE: Style = { ...LENNY, tenue: "tshirt", haut: "#E8604A", c2: "#FFF2E0", mhaut: "tissu", bas: "#4A6AA8", court: true };
const MALO_ETE: Style = { ...MALO, tenue: "tshirt", haut: "#58B0D8", c2: "#FFFFFF", bas: "#D8843A", court: true, pied: "#F2EEE6" };
const FORAIN_ETE: Style = { ...FORAIN, tenue: "chemise", haut: "#7AA88A", c2: "#F2EEE0", bras: true, acc: ["casquette"] };
const LENNY_NUIT: Style = { ...LENNY, tenue: "pyjama", haut: "#5A7AC0", c2: "#F2F4FA", bas: "#5A7AC0", mhaut: "tissu", mbas: "tissu", pied: "#F2EEE6" };
const MALO_NUIT: Style = { ...MALO, tenue: "pyjama", haut: "#6AB86A", c2: "#F8F4E0", bas: "#6AB86A", mbas: "tissu", pied: "#F2EEE6" };

/** Point du repère d'un corps (gauche, haut, devant) vers le monde. */
export const loc = (p: V3, ry: number, v: V3): V3 => [p[0] + v[0] * Math.cos(ry) + v[2] * Math.sin(ry), p[1] + v[1], p[2] - v[0] * Math.sin(ry) + v[2] * Math.cos(ry)];
/** Clignement : jamais dans l'intervalle interdit. */
const cligne = (f: Face, T: number, g: number, non = false): Face => (!non && f.yeux !== "ferme" && f.yeux !== "joie" && (T * 0.31 + g) % 1 < 0.035 ? { ...f, yeux: "ferme" } : f);
const deb = (p: V3, ry: number, ech: number, T: number, g: number, o: Partial<Pose> = {}, fort = 0): Pose => plante(p, ry, ech, respire({ ...debout(T, g), ...o }, T, g, fort));
/** À genoux, buste droit. */
const genoux = (T: number, g: number, o: Partial<Pose> = {}): Pose => respire({ y: -0.275, torse: 0.03, tete: [0, 0, 0], bg: [-0.2, 0.08, -0.4], bd: [-0.2, 0.08, -0.4], jg: [0, 0.05, 1.5], jd: [0, 0.05, 1.5], ...o }, T, g);

// ------------------------------------------------------------------ Habits en plus
/** Doudoune : boudins cousus, col orange. */
function doudoune(L: ListeO, sq: Sq): void {
  const c = LENNY.haut, c1 = "#3A5C9E", T0 = sq.torse;
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) bx(L, [s * 0.285, 0.14 + i * 0.225, 0], [0.42, 0.205, 0.6], i % 2 ? c : c1, "lisse", undefined, T0, undefined, false);
  bx(L, [0, 0.98, -0.06], [0.66, 0.2, 0.52], c1, "lisse", undefined, T0, undefined, false);
  bx(L, [0, 1.01, 0.03], [0.5, 0.17, 0.46], "#F0803A", "tissu", undefined, T0, undefined, false);
  for (const [b, k] of [[sq.brasG, sq.coudeG], [sq.brasD, sq.coudeD]] as Array<[M4, M4]>) {
    for (let i = 0; i < 2; i++) bx(L, [0, 0.0 - i * 0.22, 0], [0.47, 0.205, 0.48], i % 2 ? c : c1, "lisse", undefined, b, undefined, false);
    for (let i = 0; i < 2; i++) bx(L, [0, -0.06 - i * 0.18, 0], [0.45, 0.17, 0.46], i % 2 ? c : c1, "lisse", undefined, k, undefined, false);
  }
}
/** Capuche jaune bordée de laine, moufles rouges. `tire` 0..1 : la pointe étirée vers le haut par la pince. `baisse` : capuche tombée dans le dos. */
function capuche(L: ListeO, sq: Sq, tire = 0, baisse = false): void {
  const H0 = sq.tete, J = MALO.haut, J2 = "#E8AE1E", B = (p: V3, s: V3, c = J, r?: V3, k: "tissu" | "laine" = "tissu") => bx(L, p, s, c, k, r, H0, undefined, false);
  if (baisse) { bx(L, [0, 0.98, -0.34], [0.86, 0.42, 0.36], J2, "tissu", [0.3, 0, 0], sq.torse, undefined, false); bx(L, [0, 1.12, -0.24], [0.94, 0.16, 0.4], "#F6EEDC", "laine", [0.3, 0, 0], sq.torse, undefined, false); }
  else {
    B([0, 0.98, -0.07], [1.06, 0.18, 0.98]); B([0, 0.47, -0.52], [1.06, 1.0, 0.16]);
    for (const s of [-1, 1]) B([s * 0.51, 0.46, -0.07], [0.13, 0.98, 0.94]);
    B([0, 1.1 + 0.05 * tire, -0.16], [0.72, 0.16 + 0.1 * tire, 0.66]); B([0, 1.2 + 0.16 * tire, -0.2 + 0.14 * tire], [0.4 - 0.1 * tire, 0.16 + 0.3 * tire, 0.38 - 0.08 * tire], J2);
    if (tire > 0.05) B([0, 1.3 + 0.26 * tire, -0.06], [0.24, 0.12 + 0.24 * tire, 0.22], J2);
    B([0, 0.95, 0.41], [1.12, 0.2, 0.17], "#F6EEDC", undefined, "laine"); B([0, 0.0, 0.4], [0.94, 0.13, 0.17], "#F6EEDC", undefined, "laine");
    for (const s of [-1, 1]) B([s * 0.51, 0.47, 0.41], [0.17, 1.0, 0.17], "#F6EEDC", undefined, "laine");
  }
  for (const [k, s] of [[sq.coudeG, 1], [sq.coudeD, -1]] as Array<[M4, number]>) {
    so(L, [0, -0.46, 0.02], [0.46, 0.4, 0.44], "#D8402E", "laine", undefined, k);
    so(L, [-s * 0.2, -0.4, 0.16], [0.17, 0.25, 0.18], "#C83626", "laine", [0.4, 0, s * 0.5], k);
    bx(L, [0, -0.29, 0], [0.45, 0.11, 0.46], "#F6EEDC", "laine", undefined, k, undefined, false);
  }
}
/** Téléphone tenu devant soi, écran vers le visage. */
export function telephone(L: ListeO, p: V3, ry: number, on: number, pen = -0.75): void {
  const M = tr(null, p, [pen, ry + PI, 0], 1, "YXZ");
  bx(L, [0, 0.13, 0], [0.27, 0.5, 0.04], "#1A1C26", "lisse", undefined, M, undefined, false);
  bx(L, [0, 0.13, -0.022], [0.24, 0.47, 0.012], "#E8604A", "lisse", undefined, M, undefined, false);
  cy(L, [0.06, 0.29, -0.032], [0.07, 0.02, 0.07], "#101018", "lisse", [PI / 2, 0, 0], M, undefined, false);
  if (on > 0.05) pq(L, [0, 0.13, 0.0225], [0.245, 0.465], texEcran(["mdr", "t'es où ?", "à la foire", "trop bien"], { titre: "Les potes", ratio: 1.9 }), { M, brut: 1.25 * on });
}
/** Tasse fumante du forain. */
const tasseF = (L: ListeO, sq: Sq): void => { const m = pt(mainDe(sq, "d"), [0, 0, 0.12]); cy(L, [m[0], m[1] + 0.06, m[2]], [0.26, 0.3, 0.26], "#F2EADA", "lisse", undefined, null, undefined, false); cy(L, [m[0], m[1] + 0.21, m[2]], [0.22, 0.01, 0.22], "#5A3018", "lisse", undefined, null, undefined, false); };

type O = Partial<ActeurM> & { rx?: number };
const lenny = (p: V3, ry: number, pose: Pose, face: Face, T: number, o: O & { tel?: number; penTel?: number; style?: Style; non?: boolean } = {}): ActeurM => {
  const { tel, penTel, style, non, plus, ...r } = o;
  return acteur("lenny", p, ry, EL, pose, style ?? LENNY, cligne(face, T, 0.2, non), { ...r, plus: (L, sq, tt) => { if (!style) doudoune(L, sq); if (tel !== undefined) { const m = pt(mainDe(sq, "d"), [0, 0.02, 0.1]); telephone(L, m, ry, tel, penTel); } plus?.(L, sq, tt); } });
};
const malo = (p: V3, ry: number, pose: Pose, face: Face, T: number, o: O & { tire?: number; style?: Style; baisse?: boolean; non?: boolean } = {}): ActeurM => {
  const { tire, style, baisse, non, plus, ...r } = o;
  return acteur("malo", p, ry, EM, pose, style ?? MALO, cligne({ ...face, traits: [...(face.traits ?? []), "joues", "taches"] }, T, 0.63, non), { ...r, plus: (L, sq, tt) => { if (!style) capuche(L, sq, tire ?? 0, baisse); plus?.(L, sq, tt); } });
};
const forain = (p: V3, ry: number, pose: Pose, face: Face, T: number, o: O & { style?: Style; tasse?: boolean } = {}): ActeurM => {
  const { style, tasse, plus, ...r } = o;
  return acteur("forain", p, ry, EF, pose, style ?? FORAIN, cligne({ ...face, traits: [...(face.traits ?? []), "moustache", "rides"] }, T, 0.41), { ...r, plus: (L, sq, tt) => { if (tasse) tasseF(L, sq); plus?.(L, sq, tt); } });
};
/** Creuser à deux mains : bras alternés, buste penché, la tête suit. */
export function creuser(p: V3, ry: number, T: number, k = 1, tete: [number, number] = [0, 0.1]): Pose {
  const s = Math.sin(T * 9.5), g: Mb = [-1.05 - 0.75 * Math.max(-0.4, s), 0.12, -0.55 - 0.5 * Math.max(0, s)], d: Mb = [-1.05 - 0.75 * Math.max(-0.4, -s), 0.12, -0.55 - 0.5 * Math.max(0, -s)];
  return plante(p, ry, EM, { torse: 0.2 + 0.16 * k + 0.05 * s, roulis: 0.05 * s, tete: [tete[0] + 0.14 * s, tete[1] - 0.12 * k, 0.05 * s], bg: g, bd: d, jg: [0], jd: [0], y: -0.03 });
}
/** Gaston serré contre le ventre. */
export const gastonBras = (p: V3, ry: number, e = 0.66, dy = 0): M4 => tr(null, loc(p, ry, [0, 0.4 + dy, 0.36]), [0, ry, 0], e);
const brasCalin = (p: V3, ry: number, pose: Pose): Pose => saisir(p, ry, EM, pose, { g: loc(p, ry, [0.1, 0.78, 0.52]), d: loc(p, ry, [-0.12, 0.66, 0.52]) });
const ASSIS_BANC = 0.46;
const TELPOS = (p: V3, ry: number, dy = 0): V3 => loc(p, ry, [-0.12, dy, 0.52]);

/** Position de Gaston tendu à bout de bras (plan « lui »), et montée de Malo hors du tas. */
export const MALO_TAS: V3 = [0, 0.5, 2.75];
export function gastonTendu(d: Donnees, T: number): { p: V3; ry: number; e: number; k: number } {
  const e = E(d), k = k01(T, e.tend, e.tend + 0.45), haut = k01(T, e.sort - 0.05, e.sort + 0.3);
  return { p: [0.02 * Math.sin(T * 2.3), mel(1.05, mel(2.4, 1.02, k), haut) + 0.015 * Math.sin(T * 3.1), mel(2.95, 3.42, Math.max(k, 0.25 * haut))], ry: 0.05 * Math.sin(T * 1.7) + 0.12, e: 0.8, k };
}
const PAT: V3[] = [[-0.4, 0, 4.5], [0.88, 0, 4.32]];
const PASSANTS: Array<{ st: Style; pts: Array<[number, number]>; v: number; dec: number; ech: number }> = [
  { st: { peau: "#C88A60", poil: "#1E1614", coupe: "long", tenue: "manteau", haut: "#B84A6A", bas: "#2E2A3A", pied: "#3A2A24", c2: "#8E2E4E", c3: "#F2E6D0", acc: ["echarpe"] }, pts: [[-13, -8.8], [0.4, -8.6], [1.4, -11.8], [13, -13]], v: 1.7, dec: 0, ech: 0.96 },
  { st: { peau: "#F0C8A4", poil: "#8A5A2A", coupe: "court", tenue: "manteau", haut: "#3E6A6A", bas: "#33364A", pied: "#2A2A30", c2: "#2A4C4C", c3: "#E8A03A", acc: ["bonnet"] }, pts: [[12, -13.4], [2, -12.4], [-3.6, -10.4], [-12, -10.1]], v: 1.5, dec: 11, ech: 1.02 },
  { st: { peau: "#8E5E40", poil: "#1E1614", coupe: "tresses", tenue: "veste", haut: "#E8803A", bas: "#4A5A8A", pied: "#F2EEE6", c2: "#FFD27A", mhaut: "tissu" }, pts: [[-12, 9.6], [12, 9.2]], v: 1.6, dec: 3, ech: 0.8 },
  { st: { peau: "#EDBE96", poil: "#C8C0B4", coupe: "chignon", tenue: "manteau", haut: "#6A5AA8", bas: "#3A3448", pied: "#3A2A24", c2: "#4E4088", c3: "#D8405A", acc: ["echarpe"] }, pts: [[12.5, 10.6], [-12.5, 11.2]], v: 1.35, dec: 8, ech: 0.95 },
  { st: { peau: "#F2D0AC", poil: "#D8A84A", coupe: "carre", tenue: "manteau", haut: "#4A8AC8", bas: "#2E3A5A", pied: "#8A3A2A", c2: "#2E6AA0", c3: "#FFFFFF", acc: ["bonnet"] }, pts: [[7.0, 9.4], [7.3, -10]], v: 1.45, dec: 2, ech: 0.98 },
];
/** Passants au fond : ils vont et viennent, toujours loin de l'action. */
function passants(T: number): ActeurM[] {
  return PASSANTS.map((q, i) => {
    const l = q.pts.reduce((s, a, k) => (k ? s + Math.hypot(a[0] - q.pts[k - 1][0], a[1] - q.pts[k - 1][1]) : 0), 0), P = l / q.v + 1, n = Math.floor((T + q.dec) / P), u = (T + q.dec) - n * P;
    const m = suit(trajet(n % 2 ? [...q.pts].reverse() : q.pts, 0, q.v), u, q.ech);
    return acteur(`passant${i}`, m.p, m.ry, q.ech, m.pose, q.st, F("normal", "doux", i % 2 ? "sourire" : "doux"), { figurant: true });
  });
}
const couche = (o: Partial<Pose> = {}): Pose => ({ torse: 0, tete: [0, 0, 0], bg: [-0.25, 0.1, -0.7], bd: [-0.25, 0.1, -0.7], jg: [0, 0.03, 0.04], jd: [0, 0.03, 0.04], ...o });

export function acteurs(d: Donnees, T: number): ActeurM[] {
  const pl = H.seg(d, T), e = E(d), c = e.c(pl), u = T - c;
  const fond = ["vendu", "deuxEuros", "nuit", "eteint", "milieu", "question", "chut", "oreille"].includes(pl) ? [] : passants(T);
  switch (pl) {
    case "dedans": {
      const p: V3 = [-0.55, 0, 1.93], b = Math.sin(T * 13), pm: V3 = [0.45, PLANCHER, -0.12];
      const ps = saisir(p, PI, EL, deb(p, PI, EL, T, 0, { torse: 0.05, tete: [0.18, -0.12, 0.05 * b] }, 1), { g: [-1.02, 2.12, 1.5 + 0.16 * Math.max(0, b)], d: [-0.14, 2.02, 1.5 + 0.16 * Math.max(0, -b)] });
      return [...fond, lenny(p, PI, ps, F("grand", "inquiet", "o", [0.35, -0.3], ["sueur"]), T, { ouv: Math.floor(T * 6) % 2 ? 2 : 1, non: true }),
        malo(pm, PI, creuser(pm, PI, T, 0.75, [0.05, 0.02]), F("grand", "haut", "langue", [0, 0.25]), T, { non: true })];
    }
    case "colle": {
      const p: V3 = [-0.55, 0, 2.2], ry = -0.3 + 0.22 * Math.sin(u * 3.1), pm: V3 = [0.25, PLANCHER, 0.15], jet = c + 1.0;
      const ps = deb(p, ry, EL, T, 0, { torse: -0.04, tete: [0.25 * Math.sin(u * 4.4), -0.05, 0], bd: [-2.75 + 0.35 * Math.sin(T * 12), 0.3, -0.25], bg: [-0.5 + 0.1 * Math.sin(T * 9), 1.15, -0.2] }, 1);
      const rm = mel(2.2, 0.1, k01(T, c - 0.2, c + 0.35)), tient = 1 - k01(T, jet - 0.02, jet + 0.1), non = 0.35 * Math.sin((T - c) * 13) * fen(T, c + 0.35, c + 0.5, c + 0.85, c + 0.95);
      let pp: Pose = plante(pm, rm, EM, { torse: 0.12, tete: [non, 0.12 * tient, 0], bg: [-1.6 - 0.9 * k01(T, jet - 0.12, jet), 0.2, -0.4], bd: [-1.6 - 0.9 * k01(T, jet - 0.12, jet), 0.2, -0.4], jg: [0], jd: [0] });
      if (T > jet + 0.25) pp = mixP(pp, creuser(pm, rm, T, 0.8), k01(T, jet + 0.25, jet + 0.45));
      return [...fond, lenny(p, ry, ps, F("grand", "inquiet", "o", [0, 0], ["sueur"]), T, { ouv: Math.floor(T * 5) % 2 ? 2 : 1, non: true }), malo(pm, rm, pp, F(T < jet ? "plisse" : "grand", T < jet ? "colere" : "haut", T < jet ? "pince" : "langue", [0, 0.3]), T, { non: true })];
    }
    case "foire": {
      const a = suit(LENNY_FOIRE(d), T, EL, undefined, { amp: 0.6 }), b = suit(MALO_FOIRE(d), T, EM, undefined, { regard: [-1.25, 1.7, 0.6] });
      const main: V3 = [mel(a.p[0], b.p[0], 0.56), 0.86, (a.p[2] + b.p[2]) / 2 + 0.12], k = 1 - k01(T, e.lache, e.lache + 0.3), pointe = k01(T, e.lache + 0.15, e.lache + 0.55);
      const la = saisir(a.p, a.ry, EL, { ...a.pose, tete: [-0.05, 0.42, 0] }, { d: TELPOS(a.p, a.ry, 1.36) }), pa = saisir(a.p, a.ry, EL, la, { g: main }, k);
      const mb = saisir(b.p, b.ry, EM, b.pose, { d: main }, k), pb: Pose = { ...mb, bg: mixM(mb.bg, [-1.45, 0.5, -0.1], pointe) };
      return [...fond, lenny(a.p, a.ry, pa, F("bas", "plat", "sourire", [0, 0.4]), T, { tel: 1, etat: { touche: ["malo"] } }), malo(b.p, b.ry, pb, F("grand", "haut", pointe > 0.4 ? "o" : "sourire", [0.6, 0]), T, { ouv: 0, etat: { touche: ["lenny"] } })];
    }
    case "telephone": {
      const [p, ps] = surBanc(T);
      const rit = fen(T, c + 1.2, c + 1.45, c + 2.1, c + 2.4), r: ActeurM[] = [...fond, lenny(p, BANC.ry - 0.12, { ...ps, tete: [-0.08, 0.3 - 0.06 * rit, 0.04 * Math.sin(T * 2)] }, F(rit > 0.5 ? "plisse" : "bas", rit > 0.5 ? "haut" : "plat", rit > 0.5 ? "sourire" : "doux", [0, 0.35]), T, { tel: 1, posture: "assis" })];
      const j = MALO_FILE(d);
      if (T < e.plonge) { const m = suit(j, T, EM); r.push(malo(m.p, m.ry, m.pose, F("normal", "haut", "sourire", [0, 0]), T)); }
      else {
        const k = k01(T, e.plonge, e.plonge + 0.32), g = lisse(borne((T - e.plonge - 0.22) / 0.55)), z = mel(2.05, 0.55, g), jb = Math.sin(T * 22) * 0.35 * k;
        if (g < 0.98) r.push(malo([-0.95, 0.24 * k, z], PI, { torse: 0.1, tete: [0, -0.2, 0], bg: [-2.7 * k, 0.05, -0.1], bd: [-2.7 * k, 0.05, -0.1], jg: [jb, 0.02, 0.3 * k], jd: [-jb, 0.02, 0.3 * k] }, F("normal", "haut", "sourire"), T, { rx: 1.38 * k, etat: { enLair: true, glisse: true, saisit: ["socle", "plancher", "pupitre", "vitre"] } }));
      }
      return r;
    }
    case "vitre": {
      // il se lève, se retourne ; le téléphone lui échappe ; puis le visage de Malo derrière la vitre
      const p: V3 = [-1.75, 0, 4.5], ry = mel(1.75, 2.85, k01(T, e.retourne - 0.1, e.retourne + 0.42)), pm: V3 = [0.08, PLANCHER, 0.88];
      const vu = k01(T, e.retourne + 0.3, e.retourne + 0.55);
      let ps = deb(p, ry, EL, T, 0, { tete: [0.3 * (1 - vu), 0.12 * (1 - vu), 0], bd: mixM([-0.95, 0.1, -1.0], [-0.55, 0.45, -0.75], vu), bg: mixM([-0.1, 0.1, -0.2], [-0.6, 0.5, -0.9], vu), torse: -0.07 * vu });
      ps = { ...ps, torse: (ps.torse ?? 0) };
      const pmo = saisir(pm, 0, EM, plante(pm, 0, EM, { torse: 0.03, tete: [0.03 * Math.sin(T * 2), 0.02, 0.05], bg: [-1.4, 0.2, -0.5], bd: [-1.4, 0.2, -0.5], jg: [0], jd: [0] }), { g: [0.46, 2.18, 1.36], d: [-0.3, 2.14, 1.36] });
      return [...fond, lenny(p, ry, ps, F(vu > 0.4 ? "grand" : "normal", vu > 0.4 ? "inquiet" : "plat", vu > 0.4 ? "o" : "ferme", [0.1, 0]), T, { non: true, tel: T < e.tombe ? 1 : undefined, penTel: -0.6 }),
        malo(pm, 0, pmo, F("grand", "doux", "doux", [-0.1, 0]), T, { non: true, etat: { saisit: ["vitre"] } })];
    }
    case "pleurePas": {
      const p: V3 = [-0.62, 0, 1.94], q = Math.max(0, ...e.toc.map((x) => 1 - Math.abs(T - x) / 0.09)), pm: V3 = [0.08, PLANCHER, 0.88];
      const ps = saisir(p, PI, EL, deb(p, PI, EL, T, 0, { tete: [-0.2 + 0.1 * Math.sin(T * 3), -0.06, 0.06 * Math.sin(T * 5)] }, 0.6), { d: [-0.2, 1.82, 1.5], g: [-1.08, 2.16, 1.49 + 0.24 * (1 - lisse(q))] });
      const pmo = saisir(pm, 0, EM, plante(pm, 0, EM, { torse: 0.03, tete: [0.12 * Math.sin(T * 1.4), 0.02, 0.05], bg: [-1.4, 0.2, -0.5], bd: [-1.4, 0.2, -0.5], jg: [0], jd: [0] }), { g: [0.46, 2.18, 1.36], d: [0.02, 1.86, 1.34] });
      return [...fond, lenny(p, PI, ps, F("grand", "inquiet", "o", [0.3, -0.15], ["sueur"]), T, { ouv: q > 0.3 ? 2 : 1, non: true, etat: { saisit: ["vitre"] } }), malo(pm, 0, pmo, F("normal", "doux", "doux"), T, { etat: { saisit: ["vitre"] } })];
    }
    case "chut": {
      const pm: V3 = [0.08, PLANCHER, 0.86], k = k01(T, e.moufle, e.moufle + 0.32) * (1 - k01(T, e.finChut + 0.12, e.finChut + 0.45)), fini = k01(T, e.finChut + 0.1, e.finChut + 0.3);
      const base = plante(pm, 0, EM, { torse: 0.04, tete: [0.05 * Math.sin(T * 1.6), 0.02, 0.09 * k], bg: [-1.4, 0.2, -0.5], bd: [-1.0, 0.1, -1.0], jg: [0], jd: [0] });
      let ps = saisir(pm, 0, EM, base, { g: [0.52, 2.06, 1.36] });
      ps = saisir(pm, 0, EM, ps, { d: [mel(-0.36, 0.05, k), mel(2.0, 2.2, k), mel(1.34, 1.27, k)] });
      return [malo(pm, 0, ps, F(fini > 0.5 ? "joie" : k > 0.5 ? "plisse" : "grand", "haut", fini > 0.5 ? "sourire" : "o", [0, 0]), T, { ouv: dit(d, T, 2, 18, 18), non: true, etat: { saisit: ["vitre"] } })];
    }
    case "creuse": {
      const p: V3 = [-2.14, 0, -0.05], q: V3 = [-2.0, 2.0, 0], pm = MALO_C, plonge = 0.5 + 0.5 * Math.sin(u * 5 - 1.4);
      const ps = saisir(p, PI / 2, EL, deb(p, PI / 2, EL, T, 0, { tete: [0.1 * Math.sin(T * 2), -0.08, 0] }, 0.5), { g: [-1.68, q[1], -0.5], d: [-1.68, q[1] + 0.08, 0.4] });
      return [...fond, lenny(p, PI / 2, ps, F("grand", "inquiet", "o", [0.2, 0]), T, { non: true, etat: { saisit: ["vitre"] } }), malo(pm, 0.55, { ...creuser(pm, 0.55, T, 1 + 1.6 * plonge, [0, 0.1]) }, F("plisse", "colere", "langue", [0, 0.4]), T)];
    }
    case "cherche": {
      const p: V3 = [-0.45, 0, 1.94], pm: V3 = [0, PLANCHER, 0.02], fouille = fen(T, c + 0.0, c + 0.05, c + 1.5, c + 1.8);
      const ps = saisir(p, PI, EL, deb(p, PI, EL, T, 0, { tete: [0.25, -0.05, 0.12] }), { g: [-0.88, 1.95, 1.5], d: [-0.05, 2.0, 1.5] });
      const pmo = mixP(plante(pm, PI, EM, { torse: 0.4, tete: [0.35 * Math.sin(u * 2.6), 0.0, 0.1], bg: [-1.2, 0.35, -0.5], bd: [-1.2, 0.35, -0.5], jg: [0], jd: [0] }), creuser(pm, PI, T, 1.5, [0.2 * Math.sin(u * 3), -0.05]), 0.35 + 0.65 * fouille);
      return [...fond, lenny(p, PI, ps, F("normal", "inquiet", "ferme", [0.3, 0.2]), T, { non: true, etat: { saisit: ["vitre"] } }), malo(pm, PI, pmo, F(u % 1.3 < 0.9 ? "normal" : "grand", u % 1.3 < 0.9 ? "colere" : "haut", "langue", [0.3 * Math.sin(u * 3), 0.6]), T, { non: true })];
    }
    case "forain": {
      const p: V3 = [-0.68, 0, 3.05], m = suit(FORAIN_VIENT(d), T, EF, undefined, { amp: 0.5 }), pm = MALO_C;
      const vers = k01(T, t(d, 4, 6) - 0.2, t(d, 4, 6) + 0.2), tf: V3 = [m.p[0], 2.4, m.p[2]];
      const ps = deb(p, 1.1, EL, T, 0, { tete: regarde(p, 1.1, EL, tf, 0.9), bg: [-0.25, 0.12, -0.5], bd: [0.05, 0.1, -0.2] });
      const pf0 = { ...m.pose, tete: mixT(regarde(m.p, m.ry, EF, [p[0], 2.0, p[2]], 0.9), regarde(m.p, m.ry, EF, [0, 2.4, 0], 0.7), 0.35 * vers), bg: mixM(m.pose.bg, [-0.35, 0.3, -1.2], 0.6) };
      const pf = saisir(m.p, m.ry, EF, pf0, { d: loc(m.p, m.ry, [-0.36, 1.45, 0.5]) });
      return [...fond, lenny(p, 1.1, ps, F("grand", "inquiet", "ferme", [0.3, -0.2]), T, { non: true }), forain(m.p, m.ry, pf, F("normal", "doux", "doux", [-0.3, 0.2]), T, { ouv: dit(d, T, 4, 0, 7), tasse: true }), malo(pm, 0.15, creuser(pm, 0.15, T, 0.9), F("plisse", "colere", "langue", [0, 0.3]), T)];
    }
    case "meme": case "tirelire": case "rienVu": {
      // les autres soirs : Malo sur sa caisse, seul devant la machine ; Lenny sur le banc, dos à lui
      const pm: V3 = [pl === "tirelire" ? 0.72 : CAISSE.x, CAISSE.h, 2.31], [p, ps] = surBanc(T), rate = pl === "meme" ? k01(T, e.lacheG, e.lacheG + 0.25) : 0;
      const jx = JOY[0] + 0.05 * Math.sin(T * 4), base = plante(pm, PI, EM, { torse: pl === "tirelire" ? 0.3 : 0.16, tete: pl === "meme" ? [mel(0.25, 0.1, rate), mel(-0.22, 0.12, rate), 0.04 * Math.sin(T * 2)] : [0, 0.1, 0], bg: [-1.2, 0.05, -0.4], bd: [-1.2, 0.05, -0.4], jg: [0], jd: [0] });
      let po = saisir(pm, PI, EM, base, { g: pl === "tirelire" ? [0.5, 1.3, 2.0] : [jx, 1.5, JOY[2] + 0.06] });
      if (pl === "tirelire") { const m = mainPiece(d, T); po = saisir(pm, PI, EM, po, { d: m.p }); }
      else po = saisir(pm, PI, EM, po, { d: [1.46, 1.36, 1.98] });
      const r = [malo(pm, PI, po, rate > 0.4 ? F("grand", "triste", "triste", [0.2, 0.5]) : F("grand", "haut", "langue", [0.3, -0.3]), T, { non: true, etat: { saisit: ["pupitre"] } })];
      if (pl !== "tirelire") r.push(lenny(p, BANC.ry - 0.12, { ...ps, tete: [0.05, 0.34, 0.03 * Math.sin(T * 2)] }, F("bas", "plat", "sourire", [0, 0.4]), T, { tel: 1, posture: "assis" }));
      return [...fond, ...r];
    }
    case "piece": {
      const p: V3 = [0.35, 0, 3.4], ry = 0.12, k = k01(T, e.ouvreMain - 0.25, e.ouvreMain + 0.2), s = k01(T, e.seule - 0.2, e.seule + 0.15), pm = MALO_C;
      const cib: V3 = [mel(-0.2, 0.36, k), mel(0.95, 1.44, k), mel(3.55, 3.98, k)];
      const ps = saisir(p, ry, EL, deb(p, ry, EL, T, 0, { tete: [-0.02, mel(0.26, 0.06, s), 0], bg: [0.05, 0.12, -0.2], bd: [0.15, 0.2, -0.6] }), { d: cib });
      return [...fond, lenny(p, ry, ps, F(s > 0.5 ? "normal" : "bas", "inquiet", s > 0.5 ? "pince" : "ferme", [0, s > 0.5 ? 0 : 0.5]), T, { non: true, plus: (L, sq) => { const m = pt(mainDe(sq, "d"), [0, 0, 0.12]); piece(L, [m[0], m[1] + 0.2, m[2] + 0.04], [-0.12, 0.1 + 0.5 * Math.sin(T * 1.8) * (1 - s), 0], 1, 0.3 * k01(T, e.ouvreMain - 0.3, e.ouvreMain - 0.1) + 0.001); } }), malo(pm, 0.2, creuser(pm, 0.2, T, 1), F("plisse", "colere", "langue"), T)];
    }
    case "joue": case "descend": case "chope": case "allez": case "boum": return [...fond, ...jeu(d, T)];
    case "partout": {
      const p: V3 = [0.35, 0, 4.95], secoue = 0.25 * Math.sin(T * 15) * fen(T, c + 0.55, c + 0.65, c + 0.9, c + 1.05), va = k01(T, e.couine + 0.1, e.couine + 0.4), ry = 1.1;
      const ps = assisSur(T, 0.12, EL, 0, { bg: [-0.2, 0.5, -0.5], bd: [-0.3, 0.5, -0.6] }), pf: V3 = [2.35, 0, 3.75];
      const cale = deb(pf, 0.75, EF, T, 2, { torse: 0.05, tete: [mel(0.05, -0.6, va), 0.08, 0.1], bg: [-0.5, 0.5, -1.0], bd: [-0.5, 0.6, -0.9] });
      return [...fond, lenny(p, ry, { ...ps, tete: [mel(-0.05, 0.85, va) + secoue, mel(0.12, -0.02, va), 0.12 * (1 - va)] }, va > 0.5 ? F("grand", "haut", "o", [0.3, 0]) : F("plisse", "inquiet", "pince"), T, { non: true, posture: "assis", etat: { enLair: true } }), forain(pf, 0.75, cale, F("grand", "haut", "ferme", [va > 0.5 ? -0.5 : 0, 0]), T, { plus: (L, sq) => peluche(L, tr(sq.tete, [0, 1.0, 0.02], [0, 0.5, 0.06], 0.62), 2, 1) })];
    }
    case "lui": case "oreille": {
      // assis au fond du tas, puis debout sur les peluches, Gaston à bout de bras
      const k = k01(T, e.sort - 0.12, e.sort + 0.26), r = 0.06 * Math.exp(-Math.max(0, T - e.sort - 0.26) / 0.2) * Math.sin((T - e.sort) * 18) * (T > e.sort ? 1 : 0);
      const p: V3 = [0, mel(-0.05, MALO_TAS[1], k) + r, MALO_TAS[2]], g = gastonTendu(d, T);
      const base: Pose = { ...plante([0, p[1], p[2]], 0, EM, { torse: 0.02, tete: [0.03 * Math.sin(T * 2), -0.04, mel(0, 0.1, g.k)], bg: [-1.5, 0.1, -0.2], bd: [-1.5, 0.1, -0.2], jg: [0], jd: [0], y: mel(-0.45, 0, k) }) };
      const po = saisir(p, 0, EM, base, { g: [g.p[0] + 0.24, g.p[1] + 0.3, g.p[2] - 0.08], d: [g.p[0] - 0.24, g.p[1] + 0.3, g.p[2] - 0.08] });
      return [...fond, malo(p, 0, po, F(g.k > 0.3 ? "grand" : "joie", "haut", "rire", [0, 0]), T, { non: true, posture: "genoux", etat: { enLair: true } })];
    }
    case "gaston": {
      const p: V3 = [0.3, 0, 5.05], s = k01(T, e.comprend, e.comprend + 0.5), l = T > e.comprend + 0.75 ? 1 : 0, tremble = 0.02 * Math.sin(T * 27) * s;
      const ps = deb(p, PI, EL, T, 0, { torse: 0.02, tete: [0.03, 0.02 + 0.06 * s, 0.05 * s + tremble], bg: mixM([-0.2, 0.15, -0.4], [-0.9, -0.1, -1.5], s), bd: [0, 0.1, -0.2] });
      return [...fond, lenny(p, PI, ps, F("grand", s > 0.4 ? "triste" : "haut", s > 0.4 ? "triste" : "o", [0, 0.05], ["joues"], l as 0 | 1), T, { non: true, plus: (L, sq) => peluche(L, tr(sq.torse, [0.66, 1.06, 0.02], [0, 0.4, 0.12], 0.36), 1, 2) })];
    }
    case "vendu": case "deuxEuros": return brocante(d, T);
    case "pourquoi": case "dormais": {
      const [p, pm] = PAT, ry = 1.25, rm = -1.25, k = pl === "dormais" ? k01(T, e.donne, e.donne + 0.5) : 0, larme = pl === "dormais" ? (T > e.donne + 0.9 ? 2 : 1) : 0;
      const pg = genoux(T, 0, { tete: [-0.12, mel(-0.02, 0.2, k), 0.04], bg: [-0.75, 0.3, -0.7], bd: [-0.6, 0.35, -0.8] });
      let pp = brasCalin(pm, rm, deb(pm, rm, EM, T, 1, { tete: [0.1, 0.02, 0.05 * Math.sin(T * 1.8)] }));
      const Mg = gastonEntre(k);
      if (k > 0) pp = saisir(pm, rm, EM, pp, { g: pt(Mg, [-0.3, 0.35, 0.1]), d: pt(Mg, [0.3, 0.35, 0.1]) }, k);
      const pl2 = k > 0 ? saisir(p, ry, EL, pg, { g: pt(Mg, [0.32, 0.2, -0.05]), d: pt(Mg, [-0.32, 0.22, -0.05]) }, k01(T, e.donne + 0.25, e.donne + 0.7)) : pg;
      const parle = T > e.parceQue - 0.05;
      return [...fond, lenny(p, ry, pl2, F(k > 0.5 ? "bas" : "normal", "triste", k > 0.5 ? "triste" : "ferme", [k > 0.5 ? 0.2 : 0.2, 0.1], ["joues"], larme as 0 | 1 | 2), T, { non: true, ouv: pl === "pourquoi" ? dit(d, T, 11, 3, 7) : 0, posture: "genoux", etat: { touche: ["malo"] } }),
        malo(pm, rm, pp, F(parle ? "normal" : "grand", parle ? "triste" : "doux", parle ? "doux" : "sourire", [-0.2, 0]), T, { baisse: true, non: true, ouv: dit(d, T, 11, 9, 20), etat: { touche: ["lenny"] } }),
        ...(pl === "pourquoi" ? [forain([2.9, 0, 3.0], -0.7, deb([2.9, 0, 3.0], -0.7, EF, T, 3, { tete: [-0.1, 0.1, 0] }), F("normal", "doux", "doux", [-0.3, 0.2]), T)] : [])];
    }
    case "calin": {
      const p: V3 = [-0.3, 0, 4.45], pm: V3 = [0.33, 0, 4.36], k = k01(T, c - 0.25, c + 0.3), s = 0.03 * Math.sin(T * 2.2), serre = k01(T, e.serre, e.serre + 0.35), ry = PI / 2 - 0.15, rm = -PI / 2 + 0.1;
      const pg = saisir(p, ry, EL, genoux(T, 0, { torse: 0.1 + 0.05 * serre, roulis: s, tete: [-0.85, 0.12, 0.14 + s] }), { g: [0.62, 1.02, 4.2], d: [0.64, 0.86, 4.6] }, k);
      const pb = saisir(pm, rm, EM, deb(pm, rm, EM, T, 1, { torse: 0.12, tete: [0.62, -0.02, -0.12 + s] }), { g: [-0.58, 1.2, 4.58], d: [-0.6, 1.24, 4.2] }, k);
      const pf: V3 = [1.35, 0, 2.5], essuie = k01(T, e.serre + 0.3, e.serre + 0.7);
      const fo = saisir(pf, -0.55, EF, deb(pf, -0.55, EF, T, 3, { tete: [-0.1, 0.16, 0.05], bg: [0, 0.1, -0.2] }), { d: loc(pf, -0.55, [-0.34, 2.15, 0.56]) }, essuie);
      return [...fond, lenny(p, ry, pg, F("ferme", "triste", "doux", [0, 0], ["joues"], 1), T, { non: true, posture: "genoux", etat: { touche: ["malo"] } }), malo(pm, rm, pb, F(T > e.serre + 0.4 ? "joie" : "grand", "doux", "sourire", [0, 0]), T, { baisse: true, non: true, etat: { touche: ["lenny"] } }), forain(pf, -0.55, fo, F("joie", "triste", "doux", [0, 0], [], 1), T)];
    }
    case "nuit": {
      const p: V3 = [-1.28, LIT.haut, -2.18], ps: Pose = { y: 0.22 / EL - 0.95, torse: -0.16, tete: [-0.72, 0.3, 0], bg: [-0.8, 0.1, -0.9], bd: [-0.9, 0.05, -0.9], jg: [-1.5, 0.05, 0.1], jd: [-1.5, 0.05, 0.1] };
      const po = saisir(p, PI / 2, EL, ps, { d: [-0.72, LIT.haut + 0.82, -1.92], g: [-0.74, LIT.haut + 0.72, -2.3] });
      const pm: V3 = [0.42, LIT.bas + 0.17, -1.1], ferme = (T - c) % 1.6 > 1.48;
      return [lenny(p, PI / 2, po, F("bas", "plat", "ferme", [0.1, 0.3], ["cernes"]), T, { style: LENNY_NUIT, posture: "assis", tel: 1, penTel: -0.5, etat: { saisit: ["lit"] } }),
        malo(pm, PI / 2, couche({ tete: [-0.85, -0.05, 0], bg: [-0.5, 0.1, -1.4], bd: [-0.5, 0.1, -1.4] }), F(ferme ? "ferme" : "grand", "triste", "ferme", [0.1, -0.5]), T, { style: MALO_NUIT, rx: -PI / 2 + 0.1, posture: "couche", non: true, etat: { enLair: true } })];
    }
    case "eteint": {
      const p: V3 = [0.42, 0, -0.42], ry = -0.12, k = k01(T, e.noir + 0.15, e.noir + 0.6), ps = assisSur(T, LIT.bas, EL, 0);
      const po = saisir(p, ry, EL, { ...ps, tete: [mel(0.03, 0.5, k01(T, e.noir + 0.5, e.noir + 0.9)), mel(0.3, 0.12, k), 0] }, { d: TELPOS(p, ry, mel(1.4, 1.02, k)), g: loc(p, ry, [0.1, mel(1.3, 1.02, k), 0.5]) });
      const pm: V3 = [0.4, LIT.bas + 0.17, -1.9];
      return [lenny(p, ry, po, F(k > 0.4 ? "normal" : "bas", k > 0.4 ? "doux" : "plat", k > 0.4 ? "doux" : "ferme", [k > 0.8 ? 0.4 : 0, k > 0.4 ? 0.1 : 0.4], ["cernes"]), T, { style: LENNY_NUIT, posture: "assis", non: true, tel: 1 - k01(T, e.noir, e.noir + 0.05), penTel: -0.8, etat: { saisit: ["lit"], touche: ["malo"] } }),
        malo(pm, PI / 2, couche({ tete: [-0.7, -0.1, 0] }), F("normal", "doux", "sourire", [0, 0]), T, { style: MALO_NUIT, rx: -PI / 2 + 0.3, posture: "couche", etat: { enLair: true, touche: ["lenny"] } })];
    }
    case "milieu": case "question": {
      // Gaston au milieu : Malo devant, Lenny côté mur
      const q = pl === "question", dort = q ? 1 : k01(T, e.dort - 0.35, e.dort + 0.25), sf = 0.012 * Math.sin(T * 1.6), pm: V3 = q ? MALO_LIT : [0.42, LIT.bas + 0.17, -0.92], p: V3 = q ? LENNY_LIT : [1.2, LIT.bas + 0.23, -2.3], z = GAST_LIT[2], rx = -PI / 2 + (q ? PENTE_LIT : 0.12);
      const pa = saisir(p, PI / 2, EL, couche({ torse: sf, tete: [mel(-0.5, q ? -1.0 : -0.62, dort), q ? 0.14 : 0.03, 0.06], bg: [-0.2, 0.05, -0.5] }), { d: q ? [GAST_ASSIS[0] + 0.04, GAST_ASSIS[1] + 0.5, GAST_ASSIS[2] - 0.2] : [GAST_LIT[0] + 0.86, LIT.bas + 0.66, z - 0.3] }, 1, rx);
      const pb = saisir(pm, PI / 2, EM, couche({ torse: sf, tete: [mel(0.45, q ? -0.92 : 0.35, dort), q ? 0.14 : 0.02, -0.05], bd: [-0.2, 0.05, -0.6] }), { ...(q ? { d: [-0.5, LIT.bas + 0.62, -0.8] as V3 } : {}), g: q ? [GAST_ASSIS[0] - 0.2, GAST_ASSIS[1] + 0.26, GAST_ASSIS[2] + 0.2] : [GAST_LIT[0] + 0.6, LIT.bas + 0.6, z + 0.24] }, 1, rx);
      return [lenny(p, PI / 2, pa, dort > 0.5 ? F("ferme", "doux", "doux") : F("normal", "doux", "sourire", [-0.4, 0]), T, { style: LENNY_NUIT, rx, posture: "couche", non: true, etat: { enLair: true, touche: ["malo"], saisit: ["lit"] } }),
        malo(pm, PI / 2, pb, dort > 0.5 ? F("ferme", "doux", "sourire") : F("normal", "doux", "sourire", [0.5, 0]), T, { style: MALO_NUIT, rx, posture: "couche", non: true, etat: { enLair: true, touche: ["lenny"], saisit: ["lit"] } })];
    }
  }
}
const mixT = (a: [number, number, number], b: [number, number, number], k: number): [number, number, number] => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
/** Place de Gaston dans le lit. */
export const GAST_LIT: V3 = [-1.0, LIT.bas + 0.14, -1.55];
/** Dernier plan : assis sur la couette, entre les deux frères endormis, face à nous. */
export const GAST_ASSIS: V3 = [-0.38, LIT.bas + 0.27, -1.58], PENTE_LIT = 0.155;
/** Couchés : les pieds ; la tête tombe au milieu de l'oreiller (x = -1,28). */
export const MALO_LIT: V3 = [0.19, LIT.bas + 0.18, -0.92], LENNY_LIT: V3 = [0.8, LIT.bas + 0.26, -2.3];
/** Gaston quitte les bras de Malo pour ceux de Lenny. */
export function gastonEntre(k: number): M4 {
  const a = loc(PAT[1], -1.25, [0, 0.4, 0.36]), b: V3 = [0.1, 0.62, 4.68];
  return tr(null, [mel(a[0], b[0], k), mel(a[1], b[1], k) + 0.12 * Math.sin(PI * k), mel(a[2], b[2], k)], [0, mel(-1.25, 0.15, k), 0], mel(0.66, 0.7, k));
}
/** Lenny assis sur le banc, le nez dans l'écran. */
function surBanc(T: number): [V3, Pose] {
  const p: V3 = [BANC.x - 0.05, 0, BANC.z + 0.05], ry = BANC.ry - 0.12, ps = assisSur(T, ASSIS_BANC, EL, 0);
  return [p, saisir(p, ry, EL, ps, { d: TELPOS(p, ry, 1.18), g: loc(p, ry, [0.16, 1.08, 0.5]) })];
}
/** Une pièce, face vers l'objectif. */
export function piece(L: ListeO, p: V3, r: V3, n: number, e: number): void {
  if (e < 0.01) return;
  const M = tr(null, p, r, e, "YXZ");
  cy(L, [0, 0, 0], [1, 0.09, 1], n === 2 ? "#D8DCE4" : "#E8B83A", "metal", [PI / 2, 0, 0], M, undefined, false);
  for (const s of [-1, 1]) pq(L, [0, 0, s * 0.052], [0.98, 0.98], texPiece(n), { M, r: [0, s > 0 ? 0 : PI, 0], alpha: true, rug: 0.35, metal: 0.2 });
}
/** La main de Malo qui va du petit tas à la fente, trois fois. */
export function mainPiece(d: Donnees, T: number): { p: V3; tient: number } {
  const e = E(d), tas: V3 = [1.2, 1.34, 2.02], f: V3 = [FENTE[0], FENTE[1] + 0.02, FENTE[2] + 0.2];
  let k = 0, tient = 0;
  for (const x of e.pieces) { const a = fen(T, x - 0.3, x - 0.06, x + 0.06, x + 0.26); if (a > k) k = a; if (T > x - 0.3 && T < x) tient = 1; }
  return { p: [mel(tas[0], f[0], k), mel(tas[1], f[1], k) + 0.1 * Math.sin(PI * k), mel(tas[2], f[2], k)], tient };
}
/** La partie : Lenny au joystick, Malo sous la pince, puis dans les airs, puis l'explosion. */
function jeu(d: Donnees, T: number): ActeurM[] {
  const pl = H.seg(d, T), e = E(d), s = vecu(d, T), r: ActeurM[] = [];
  const p0: V3 = [1.08, 0, 2.56], jx = 0.09 * Math.sin(T * (pl === "allez" || pl === "boum" ? 19 : 5)), main: V3 = [JOY[0] + jx, 1.54, JOY[2] + 0.05];
  const tendu = k01(T, e.monte, e.c("allez"));
  // --- Lenny
  const fuite = k01(T, e.boum - 0.42, e.boum - 0.02), vol = borne(s / 0.75);
  if (T < e.boum - 0.42) {
    let ps = deb(p0, PI, EL, T, 0, { torse: 0.08 + 0.05 * tendu, tete: [mel(0.25, 0.42, tendu), mel(-0.05, -0.32, tendu), 0.03 * Math.sin(T * 9) * tendu] }, tendu * 0.8);
    const insere = pl === "joue" ? 1 - k01(T, e.glisse + 0.12, e.joystick) : 0;
    ps = saisir(p0, PI, EL, ps, { d: [mel(JOY[0] + 0.5, FENTE[0], insere), mel(1.24, FENTE[1], insere), mel(1.9, FENTE[2] + 0.22 - 0.04 * k01(T, e.glisse - 0.1, e.glisse), insere)], g: main });
    r.push(lenny(p0, PI, ps, F(tendu > 0.4 ? "grand" : "plisse", tendu > 0.4 ? "inquiet" : "colere", "langue", [0.2, tendu > 0.3 ? -0.5 : -0.1], ["sueur"]), T, { non: true, etat: { saisit: ["pupitre", "vitre"] }, plus: (L) => { if (pl === "joue" && T < e.glisse) piece(L, [FENTE[0], FENTE[1] + 0.02, FENTE[2] + 0.14 - 0.06 * k01(T, e.glisse - 0.2, e.glisse)], [0, PI / 2 - 0.5, 0], 1, 0.24); } }));
  } else {
    const p: V3 = [mel(mel(p0[0], 0.72, fuite), -0.12, 1 - (1 - vol) ** 1.6), 0.55 * Math.sin(PI * borne(vol * 0.9 + 0.02)) * (s > 0 ? 1 : 0), mel(mel(p0[2], 3.35, fuite), 5.5, 1 - (1 - vol) ** 1.5)], ry = mel(PI, 0.12, fuite), bras = k01(T, e.boum - 0.2, e.boum + 0.1);
    const ps: Pose = { ...debout(T), y: -0.05, torse: 0.12 + 0.1 * bras, tete: [0.12, 0.02 + 0.06 * bras, 0.08 * Math.sin(s * 6)], bg: mixM([-0.6, 0.4, -0.8], [-2.7 + 0.2 * Math.sin(s * 9), 0.18, -0.4], bras), bd: mixM([-0.4, 0.3, -0.9], [-2.35 - 0.2 * Math.sin(s * 9), 0.7, -0.7], bras), jg: [mel(-0.5, 0.45, bras), 0.1, 0.7], jd: [mel(0.35, -0.75, bras), 0.1, 0.9] };
    r.push(lenny(p, ry, ps, F("grand", "inquiet", "o", [0, 0]), T, { ouv: 2, non: true, rx: 0.34 * bras, etat: { enLair: true, glisse: true, saisit: ["pupitre", "vitre"] } }));
  }
  // --- le forain
  if (pl !== "descend") {
    const q0: V3 = pl === "joue" ? [0.5, 0, 5.8] : [2.75, 0, 3.4], r0 = pl === "joue" ? -2.7 : -2.45;
    if (pl !== "boum" || T < e.boum - 0.35) r.push(forain(q0, r0, deb(q0, r0, EF, T, 2, { tete: [0, -0.18 * tendu, 0], bg: mixM([-0.2, 0.1, -0.5], [-0.9, 0.2, -1.6], tendu), bd: mixM([-0.2, 0.1, -0.5], [-0.9, 0.2, -1.6], tendu) }), F(tendu > 0.3 ? "grand" : "normal", tendu > 0.3 ? "inquiet" : "doux", tendu > 0.3 ? "o" : "ferme", [0, -0.3]), T));
    else {
      const k = k01(T, e.boum - 0.35, e.boum), w = 1 - (1 - vol) ** 1.5, bras = k01(T, e.boum - 0.15, e.boum + 0.12), p: V3 = [mel(mel(q0[0], 2.62, k), 1.5, w), 0.32 * Math.sin(PI * borne(vol * 0.95)) * (s > 0 ? 1 : 0), mel(mel(q0[2], 3.3, k), 4.0, w)];
      r.push(forain(p, mel(r0, -0.1, k), { ...debout(T), y: -0.06, torse: 0.1 + 0.12 * bras, tete: [-0.1, 0.05, 0.1], bg: mixM([-0.9, 0.2, -1.6], [-2.4, 0.75, -0.6], bras), bd: mixM([-0.9, 0.2, -1.6], [-2.7 + 0.2 * Math.sin(s * 8), 0.15, -0.5], bras), jg: [mel(0, -0.7, bras), 0.12, 0.9 * bras], jd: [mel(0, 0.4, bras), 0.12, 0.6 * bras] }, F("grand", "haut", "o"), T, { ouv: 2, rx: 0.25 * bras, etat: { enLair: true, glisse: true } }));
    }
  }
  // --- Malo
  if (s <= 0) {
    const y = levee(d, T), pm: V3 = [MALO_C[0], MALO_C[1] + y, MALO_C[2]], pris = k01(T, e.chope - 0.02, e.chope + 0.1), haut = k01(T, e.monte + 0.15, e.monte + 0.7);
    const secoue = 0.09 * Math.exp(-Math.max(0, T - e.chope) / 0.18) * Math.sin((T - e.chope) * 26) * (T > e.chope ? 1 : 0), tr_ = Math.sin(T * 41) * 0.03 * k01(T, e.c("allez"), e.boum);
    const levY = pl === "descend" ? k01(T, e.c("descend") + 0.75, e.c("descend") + 1.05) : 1;
    let ps: Pose = pl === "joue" || (pl === "descend" && levY < 1) ? creuser(pm, 0, T, 1) : plante(pm, 0, EM, { torse: 0.12, tete: [0, 0.02, 0], bg: [-1.0, 0.1, -0.4], bd: [-1.0, 0.1, -0.4], jg: [0], jd: [0] });
    if (pl === "descend") ps = mixP(creuser(pm, 0, T, 1), plante(pm, 0, EM, { torse: 0.02, tete: [0, -0.62, 0], bg: [-0.8, 0.35, -0.6], bd: [-0.8, 0.35, -0.6], jg: [0], jd: [0] }), levY);
    if (T > e.chope - 0.02) {
      const pied: V3 = piedGaston(d, T), k9 = T * 17;
      const jam: Partial<Pose> = { jg: [mel(0, -0.35 + 0.65 * Math.sin(k9), haut), 0.06, 0.35 + 0.4 * haut * (1 + Math.sin(k9 + 1))], jd: [mel(0, -0.35 - 0.65 * Math.sin(k9), haut), 0.06, 0.35 + 0.4 * haut * (1 - Math.sin(k9 + 1))], pg: undefined, pd: undefined };
      ps = { ...ps, torse: 0.1 + secoue + tr_, roulis: tr_, tete: [secoue, 0.12 * haut, tr_ * 2], ...(haut > 0.01 ? jam : {}) };
      ps = saisir(pm, 0, EM, ps, { g: [pied[0] + 0.09, pied[1], pied[2] + 0.02], d: [pied[0] - 0.09, pied[1] - 0.04, pied[2] + 0.02] }, k01(T, e.chope + 0.15, e.monte - 0.1));
    }
    const f = pl === "joue" ? F("plisse", "colere", "langue") : pl === "descend" ? F(levY > 0.5 ? "grand" : "plisse", levY > 0.5 ? "haut" : "colere", levY > 0.5 ? "o" : "langue", [0, levY > 0.5 ? -0.3 : 0.3]) : haut > 0.3 ? F("grand", "colere", "force", [0, 0.3]) : F("grand", "haut", "o", [0, -0.4]);
    r.push(malo(pm, 0, ps, f, T, { tire: pris * (0.35 + 0.65 * k01(T, e.monte - 0.1, e.monte + 0.3)), non: true, etat: { enLair: T > e.chope } }));
  } else {
    const q = borne(s / 1.15), p: V3 = [0.62 * Math.sin(q * 2.4), Math.max(0.3, 1.82 + 1.5 * s - 3.4 * s * s), mel(0.1, 3.0, q)];
    r.push(malo(p, 0.1 + 0.5 * s, { torse: -0.05, tete: [0, -0.1, 0.1 * Math.sin(s * 7)], bg: [-2.75, 0.35 + 0.1 * Math.sin(s * 11), -0.2], bd: [-2.7, 0.35, -0.25], jg: [-0.8, 0.3, 0.6 + 0.3 * Math.sin(s * 8)], jd: [-0.3, 0.3, 0.9] }, F("grand", "haut", "rire"), T, { non: true, rx: -0.15, etat: { enLair: true, glisse: true, saisit: ["pupitre", "vitre", "montant"] }, plus: (L, sq) => { const m = pt(mainDe(sq, "g"), [0, 0.1, 0]); gaston(L, tr(null, [m[0] - 0.12, m[1] - 0.05, m[2]], [0.3, 0.2, 2.6 + 0.3 * Math.sin(s * 5)], 0.62)); } }));
  }
  return r;
}
/** Le bout gris que Malo ne veut pas lâcher : le pied de Gaston, encore coincé dans le tas. */
export function piedGaston(d: Donnees, T: number): V3 { return [MALO_C[0] + 0.02, 1.68 + 0.78 * levee(d, T), MALO_C[2] + 0.42]; }

// ------------------------------------------------------------------ La brocante
export const POSE_G: V3 = [0.32, 1.012, 0.14];
export function gastonVendu(d: Donnees, T: number): { p: V3; ry: number; part: number } {
  const e = E(d), k = k01(T, e.pose - 0.5, e.pose), part = k01(T, e.euros + 0.05, e.euros + 0.75);
  return { p: [mel(mel(0.05, POSE_G[0], k), 1.35, part), mel(1.28, POSE_G[1], k) + 0.1 * Math.sin(PI * k) + 0.28 * part, mel(mel(-0.42, POSE_G[2], k), 0.25, part)], ry: mel(0, 0.1, k) + 0.6 * part, part };
}
function brocante(d: Donnees, T: number): ActeurM[] {
  const pl = H.seg(d, T), e = E(d), g = gastonVendu(d, T), p: V3 = [0.05, 0, -0.98], pf: V3 = [2.0, 0, 0.3], rf = -PI / 2 + 0.4, pm: V3 = [-1.16, 0, -0.98];
  const lache = k01(T, e.pose + 0.12, e.pose + 0.4), fier = k01(T, e.grand - 0.05, e.grand + 0.3), hes = fen(T, e.c("vendu") - 1, e.c("vendu") - 0.9, e.pose - 0.6, e.pose - 0.3);
  let ps = deb(p, 0, EL, T, 0, { torse: 0.06 * (1 - fier) - 0.05 * fier, tete: [mel(0.05, mel(0.35, 0.05, fier), lache), mel(0.24, mel(0.05, -0.12, fier), lache), 0.05 * hes] });
  ps = { ...ps, bg: mixM(mixM(ps.bg, [-0.35, 0.15, -0.5], lache), [-0.78, -0.42, -1.75], fier), bd: mixM(mixM(ps.bd, [-0.35, 0.15, -0.5], lache), [-0.86, -0.36, -1.7], fier) };
  ps = saisir(p, 0, EL, ps, { g: [g.p[0] + 0.3, g.p[1] + 0.3, g.p[2] - 0.05], d: [g.p[0] - 0.28, g.p[1] + 0.3, g.p[2] - 0.05] }, 1 - k01(T, e.pose + 0.1, e.pose + 0.35));
  const tend = k01(T, e.pose + 0.35, e.pose + 0.8), prend = k01(T, e.euros - 0.25, e.euros + 0.05);
  let fo = deb(pf, rf, EF, T, 2, { tete: regarde(pf, rf, EF, [g.p[0], 1.5, g.p[2]], 0.9), bg: [-0.1, 0.1, -0.4] });
  fo = saisir(pf, rf, EF, fo, { d: [1.2, 1.42, 0.5] }, tend * (1 - prend));
  if (prend > 0) fo = saisir(pf, rf, EF, fo, { g: [g.p[0] + 0.28, g.p[1] + 0.3, g.p[2]], d: [g.p[0] + 0.1, g.p[1] + 0.2, g.p[2] + 0.26] }, prend);
  const tm = regarde(pm, 0.25, EM, [g.p[0], g.p[1] + 0.4, g.p[2]], 1);
  const po = saisir(pm, 0.25, EM, deb(pm, 0.25, EM, T, 4, { tete: tm }), { g: [-0.87, 1.08, -0.5], d: [-1.29, 1.08, -0.46] });
  const c = pl === "deuxEuros";
  return [lenny(p, 0, ps, fier > 0.5 ? F("plisse", "haut", "sourire", [0, -0.1]) : lache > 0.5 ? F("normal", "doux", "pince", [0.4, 0.1]) : F("bas", "inquiet", "ferme", [0, 0.4]), T, { style: LENNY_ETE, non: true, etat: { saisit: ["table"] } }),
    forain(pf, rf, fo, F("joie", "doux", "doux", [-0.3, 0.2]), T, { style: FORAIN_ETE, etat: { saisit: ["table"] }, plus: (L, sq) => { if (tend > 0.3 && prend < 0.2 && !c) { const m = pt(mainDe(sq, "d"), [0, 0, 0.1]); piece(L, [m[0] - 0.1, m[1] + 0.12, m[2]], [0, -0.2, 0], 2, 0.24); } } }),
    malo(pm, 0.25, po, F("grand", "triste", "triste", [0.3, 0.1]), T, { style: MALO_ETE, non: true, etat: { saisit: ["table"] } }),
    ...[0, 1].map((i) => { const m = suit(trajet(i ? [[9, -5.9], [-11, -6.1]] : [[-10, -5.1], [12, -5.3]], e.c("vendu") - 3 - i * 6, 1.7), T, 0.98); return acteur(`badaud${i}`, m.p, m.ry, 0.98, m.pose, i ? { ...PASSANTS[0].st, tenue: "robe", haut: "#F2C23C", c2: "#FFFFFF", acc: ["chapeau"], c3: "#F2E6C8" } : { ...PASSANTS[1].st, tenue: "chemise", haut: "#F2EEE4", c2: "#4A7AB8", acc: ["chapeau"], c3: "#D8C08A" }, F("joie", "doux", "sourire"), { figurant: true }); })];
}
export { alea, choc, MZ };
