/** Humour-batterie — les gens, plan par plan : Jade (3 %), Lina, le serveur, Papi, Tata, les invités du premier rang et les dormeurs. PUR. */
import { G, PI, alea, borne, debout, fen, k01, lisse, mel, pt, tr, type M4, type Mb, type Pose, type V3 } from "../fleurs/poses";
import { assisSur, flechit, mixP, plante, regarde, respire, saisir, squelette, suit, trajet as trajetF } from "../physique/mouvement";
import { F, acteur, type ActeurM, type Face, type Style } from "../atelier/persos";
import { bx, cy, sp, tube, type ListeO } from "../atelier/dessin";
import { E, EJ, EL, EP, ES, ET, FAUTEUIL, FILE, H_CAN, H_FAUT, H_TABLE9, JADE1, JADE10, JADE12, JADE1C, JADE3, JADE3C, JADE5, JADE6, JADE7, JADE8, JADE9, J_LINA8, J_PORTE, J_RUE, J_TATA, LINA6, LINA6B, MONSIEUR, PAPI10, PAPI11, RF, SAPIN, SERVEUR, TABLE9, TATA7, TATA9, fete, parle, phase10, planDe, type Donnees, type Plan } from "./histoire";
import { DORMEURS, INVITES, JADE, LINA, PAPI, SERVEUR as ST_S, TATA, delave } from "./styles";

export type SqP = Parameters<NonNullable<ActeurM["plus"]>>[1];
type Ctx = { d: Donnees; T: number; e: ReturnType<typeof E>; p: Plan };
const h = (T: number, f: number, g = 0) => Math.sin(T * f + g);
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const mM = (a: Mb, b: Mb, k: number): Mb => [mel(a[0], b[0], k), mel(a[1] ?? 0, b[1] ?? 0, k), mel(a[2] ?? 0, b[2] ?? 0, k)];
const cligne = (T: number, g = 0): boolean => { const c = T / 2.7 + 0.37 + g; return (c - Math.floor(c)) * 2.7 < 0.12; };
const J0 = (L: ListeO, p: V3, s: V3, c: string, k: Parameters<typeof bx>[4], M: M4, r?: V3, lum?: number) => bx(L, p, s, c, k, r, M, lum, false);
/** La petite prise que tout le monde a dans le dos. */
export const DOS: V3 = [0, 0.56, -0.33];
export const dos = (a: ActeurM, dz = 0): V3 => pt(a.sq.torse, [DOS[0], DOS[1], DOS[2] * (a.style.carrure ?? 1) - dz]);
function priseDos(L: ListeO, sq: SqP, w = 1): void { cy(L, [0, 0.56, -0.28 * w], [0.27, 0.07, 0.27], "#F6F4EE", "lisse", [PI / 2, 0, 0], sq.torse, undefined, false); for (const s of [-1, 1]) J0(L, [s * 0.05, 0.56, -0.32 * w], [0.035, 0.05, 0.02], "#1A1E28", "mat", sq.torse); }
/** Doigts dessinés par-dessus la main. */
function doigts(L: ListeO, C: M4, peau: string): void { for (let i = 0; i < 4; i++) J0(L, [-0.12 + i * 0.08, -0.525, 0.03], [0.07, 0.09, 0.26], peau, "peau", C); }
type OJ = Partial<ActeurM> & { fixe?: boolean; rx?: number; gris?: number; /** doigt au coin de la paupière */ doigt?: boolean; /** pinces à linge */ pinces?: number; meche?: number; chapeau?: number; plante?: boolean };
function jade(c: Ctx, p: V3, ry: number, pose: Pose, face: Face, o: OJ = {}): ActeurM {
  const { fixe, gris = 0, doigt, pinces = 0, meche = 0, chapeau = 0, ...r } = o, st = delave(JADE, gris), ou = r.ouv ?? parle(c.d, c.T, "jade");
  const f: Face = { ...face, traits: ["cils", ...(face.traits ?? [])] }, y = !fixe && cligne(c.T) && !["joie", "ferme"].includes(f.yeux) ? { ...f, yeux: "ferme" as const } : f;
  return acteur("jade", p, ry, EJ, pose, st, y, { ...r, ouv: ou, plus: (L, sq, t) => {
    // paillettes de la robe, taille argentée
    const pa = gris > 0.35 ? ["#C8C8CC", "#A8A8B0", "#DCDCE0"] : ["#C9B8FF", "#FF9AE0", "#FFF0B0"];
    for (let i = 0; i < 22; i++) { const x = -0.38 + ((i * 7) % 6) * 0.152 + 0.05 * alea(i), q = 0.18 + Math.floor(i / 6) * 0.2 + 0.08 * alea(i * 3); J0(L, [x, q, 0.268], [0.055, 0.055, 0.02], pa[(i + Math.floor(t * 5)) % 3], "lisse", sq.torse, [0, 0, PI / 4]); }
    if (pose.jg[0] > -0.9) for (let i = 0; i < 9; i++) J0(L, [-0.46 + i * 0.115, -0.3 - 0.13 * (i % 2), 0.368], [0.055, 0.055, 0.02], pa[(i + Math.floor(t * 5)) % 3], "lisse", sq.bassin, [0, 0, PI / 4]);
    J0(L, [0.52, 0.78, -0.02], [0.05, 0.16, 0.16], gris > 0.8 ? "#BDBDC2" : "#FFD23A", "metal", sq.tete); priseDos(L, sq); doigts(L, sq.coudeG, st.peau); if (!doigt) doigts(L, sq.coudeD, st.peau);
    if (doigt) { J0(L, [-0.36, 0.42, 0.47], [0.3, 0.095, 0.1], st.peau, "peau", sq.tete, [0, 0, 0.12]); for (let i = 0; i < 3; i++) J0(L, [0.02, -0.52 + i * 0.075, 0.19], [0.3, 0.066, 0.1], st.peau, "peau", sq.coudeD); }
    if (pinces > 0) for (const s of [-1, 1]) if (pinces > 1 || s > 0) { J0(L, [s * 0.2, 0.7, 0.455], [0.075, 0.26, 0.05], "#E8B86A", "bois", sq.tete, [-0.24, 0, 0]); J0(L, [s * 0.2, 0.7, 0.525], [0.075, 0.26, 0.05], "#D8A050", "bois", sq.tete, [0.2, 0, 0]); J0(L, [s * 0.2, 0.68, 0.49], [0.1, 0.05, 0.1], "#A8B0B8", "metal", sq.tete); }
    // coiffure écrasée au réveil
    if (meche > 0) for (const [x, y0, z, a, l] of [[-0.34, 0.98, 0.1, 0.7, 0.44], [-0.1, 1.02, -0.12, 0.25, 0.5], [0.2, 0.98, 0.12, -0.5, 0.42], [0.42, 0.86, -0.1, -1.0, 0.4], [-0.48, 0.74, -0.12, 1.2, 0.36]] as const) J0(L, [x * 1.05, y0 + 0.06, z], [0.16, l * meche, 0.17], st.poil, "tissu", sq.tete, [0.1, 0, a + 0.05 * h(t, 5, x)]);
    if (chapeau > 0) { const K = tr(sq.tete, [0.1, mel(2.6, 0.9, chapeau), -0.04], [0.04, 0, -0.2]); for (let i = 0; i < 5; i++) cy(L, [0, 0.07 + i * 0.14, 0], [0.52 - i * 0.1, 0.15, 0.52 - i * 0.1], i % 2 ? "#FFD23A" : "#FF4A8A", "papier", undefined, K, undefined, false); sp(L, [0, 0.8, 0], [0.2, 0.2, 0.2], "#3AD8E8", "laine", undefined, K); }
    r.plus?.(L, sq, t);
  } });
}
const pied = (p: V3, ry: number, ech: number, pose: Pose, plie = 0): Pose => (plie > 0.001 ? flechit(p, ry, ech, pose, plie) : plante(p, ry, ech, pose));
/** Main droite au coin de la paupière (repère de la tête). */
function paupiere(p: V3, ry: number, q: Pose, k = 1, rx = 0): Pose { const sq = squelette(p, ry, q, EJ, rx); return saisir(p, ry, EJ, q, { d: pt(sq.tete, [-0.6, 0.34, 0.42]) }, k, rx); }
function lina(c: Ctx, p: V3, ry: number, pose: Pose, face: Face, o: Partial<ActeurM> & { assiette?: number } = {}): ActeurM {
  const { assiette, ...r } = o, f = cligne(c.T, 0.4) && !["joie", "ferme"].includes(face.yeux) ? { ...face, yeux: "ferme" as const } : face;
  return acteur("pote", p, ry, EL, pose, LINA, { ...f, traits: ["cils", ...(f.traits ?? [])] }, { ...r, ouv: r.ouv ?? parle(c.d, c.T, "pote"), plus: (L, sq, t) => {
    // fausse fourrure : touffes au col, aux poignets et en bas du manteau
    for (let i = 0; i < 11; i++) { const a = (i / 11) * 2 * PI; sp(L, [0.44 * Math.sin(a), 0.93 + 0.03 * h(i, 9), 0.33 * Math.cos(a)], [0.3, 0.26, 0.28], i % 2 ? "#FFF0F6" : "#FFDCEC", "laine", undefined, sq.torse); } for (const C of [sq.coudeG, sq.coudeD]) for (let i = 0; i < 6; i++) { const a = (i / 6) * 2 * PI; sp(L, [0.2 * Math.sin(a), -0.3, 0.2 * Math.cos(a)], [0.2, 0.18, 0.2], i % 2 ? "#FFF0F6" : "#FFDCEC", "laine", undefined, C); }
    if (pose.jg[0] > -0.9) for (let i = 0; i < 14; i++) { const a = (i / 14) * 2 * PI; sp(L, [0.52 * Math.sin(a), -0.66, 0.33 * Math.cos(a)], [0.24, 0.2, 0.22], i % 2 ? "#FFF0F6" : "#FFDCEC", "laine", undefined, sq.bassin); }
    priseDos(L, sq); doigts(L, sq.coudeG, LINA.peau); doigts(L, sq.coudeD, LINA.peau);
    if (assiette !== undefined) { const M = tr(sq.coudeG, [-0.02, -0.62, 0.1], [assiette, 0, 0]); part(L, M); }
    r.plus?.(L, sq, t);
  } });
}
/** Assiette et part de gâteau. */
export function part(L: ListeO, M: M4): void { cy(L, [0, 0, 0.08], [0.6, 0.05, 0.6], "#F6F2EA", "lisse", undefined, M, undefined, false); bx(L, [0, 0.11, 0.08], [0.26, 0.16, 0.34], "#8A4A2A", "mat", undefined, M, undefined, false); bx(L, [0, 0.21, 0.08], [0.28, 0.06, 0.36], "#FFF0E0", "lisse", undefined, M, undefined, false); sp(L, [0, 0.29, 0.14], [0.13, 0.13, 0.13], "#E8283A", "lisse", undefined, M); }
function serveur(c: Ctx, p: V3, ry: number, pose: Pose, face: Face, o: Partial<ActeurM> = {}): ActeurM {
  const f = cligne(c.T, 0.7) && !["joie", "ferme"].includes(face.yeux) ? { ...face, yeux: "ferme" as const } : face;
  return acteur("serveur", p, ry, ES, pose, ST_S, { ...f, traits: ["moustache", ...(f.traits ?? [])] }, { ...o, ouv: o.ouv ?? parle(c.d, c.T, "serveur"), plus: (L, sq, t) => { priseDos(L, sq); doigts(L, sq.coudeG, ST_S.peau); doigts(L, sq.coudeD, ST_S.peau); o.plus?.(L, sq, t); } });
}
function papi(c: Ctx, p: V3, ry: number, pose: Pose, face: Face, o: Partial<ActeurM> & { plaid?: "genoux" | "cape"; noires?: boolean } = {}): ActeurM {
  const { plaid, noires, ...r } = o;
  return acteur("papi", p, ry, EP, pose, PAPI, { ...face, traits: ["rides", "moustache", noires ? "noires" : "lunettes", ...(face.traits ?? [])] }, { ...r, ouv: r.ouv ?? parle(c.d, c.T, "papi"), plus: (L, sq, t) => {
    priseDos(L, sq); doigts(L, sq.coudeG, PAPI.peau); doigts(L, sq.coudeD, PAPI.peau); const R = "#C8343E", V = "#F2D08A";
    if (plaid === "genoux") { const B = sq.bassin; for (let i = 0; i < 4; i++) { bx(L, [-0.42 + i * 0.28, 0.17, 0.42], [0.27, 0.07, 0.86], i % 2 ? V : R, "laine", undefined, B, undefined, false); bx(L, [-0.42 + i * 0.28, -0.12, 0.84], [0.27, 0.56, 0.07], i % 2 ? "#E8C07A" : "#B02A36", "laine", [-0.06, 0, 0], B, undefined, false); } for (const z of [0.2, 0.6]) bx(L, [0, 0.21, z], [1.12, 0.02, 0.1], "#2E6A8A", "laine", undefined, B, undefined, false); }
    if (plaid === "cape") { const B = sq.torse, v = 0.07 * h(t, 2.4); for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) bx(L, [-0.48 + i * 0.24, 0.82 - j * 0.36, -0.34 - 0.07 * j - v * j * 0.4], [0.245, 0.37, 0.07], (i + j) % 2 ? V : R, "laine", [0.1 + 0.06 * h(t, 2.4, j), 0, 0], B, undefined, false); for (const s of [-1, 1]) bx(L, [s * 0.34, 0.99, 0.0], [0.4, 0.14, 0.72], R, "laine", undefined, B, undefined, false); sp(L, [0, 0.92, 0.33], [0.17, 0.17, 0.1], "#F2C040", "metal", undefined, B); }
    r.plus?.(L, sq, t);
  } });
}
function tata(c: Ctx, p: V3, ry: number, pose: Pose, face: Face, o: Partial<ActeurM> = {}): ActeurM {
  return acteur("tata", p, ry, ET, pose, TATA, { ...face, traits: ["cils", "joues", ...(face.traits ?? [])] }, { ...o, ouv: o.ouv ?? parle(c.d, c.T, "tata"), plus: (L, sq, t) => {
    for (let i = 0; i < 26; i++) { const x = -0.42 + ((i * 5) % 7) * 0.14 + 0.04 * alea(i), y = 0.16 + Math.floor(i / 7) * 0.2 + 0.07 * alea(i * 3); J0(L, [x, y, 0.293], [0.06, 0.06, 0.02], ["#FFF6C8", "#FFE07A", "#FFFFFF"][(i + Math.floor(t * 7)) % 3], "lisse", sq.torse, [0, 0, PI / 4]); }
    for (let i = 0; i < 18; i++) { const a = (i / 18) * 2 * PI; J0(L, [0.58 * Math.sin(a), -0.6, 0.39 * Math.cos(a)], [0.09, 0.22, 0.09], i % 2 ? "#FFE48A" : "#F2B01E", "tissu", sq.bassin, [0.18 * Math.cos(a) * h(t, 9), 0, 0.2 * h(t, 9, i)]); }
    for (let i = 0; i < 5; i++) sp(L, [-0.2 + i * 0.1, 0.84 - 0.05 * (2 - Math.abs(i - 2)), 0.32], [0.09, 0.09, 0.09], "#FFFFFF", "lisse", undefined, sq.torse); priseDos(L, sq, 1.1); doigts(L, sq.coudeG, TATA.peau); doigts(L, sq.coudeD, TATA.peau); o.plus?.(L, sq, t);
  } });
}

// ------------------------------------------------------------------ Danses
/** Danse des invités : rebond sur place, bras en l'air, bassin qui balance. `B` = temps de la fête. */
function danse(B: number, g: number, bras = 1): Pose { const w = 2 * PI * 1.03, a = Math.abs(Math.sin(B * w + g)), s = Math.sin(B * w + g); return { ...debout(B, g), y: -0.12 * a, roulis: 0.07 * s, torse: 0.03, tete: [0.16 * s, -0.05, 0.08 * s], bg: [-2.55 - 0.4 * a * bras, 0.28, -0.35], bd: g % 2 > 1 ? [-1.3 + 0.35 * s, 0.4, -1.3] : [-2.55 - 0.35 * (1 - a), 0.28, -0.35] }; }
const invite = (i: number, id: string, p: V3, ry: number, pose: Pose, face: Face, o: Partial<ActeurM> = {}): ActeurM => acteur(id, p, ry, 0.9 + 0.09 * alea(i * 7), pose, INVITES[i % INVITES.length], face, { figurant: true, ...o });
/** Les danseurs du premier rang : places, tournés vers nous ; `vers` = tout le monde se retourne vers ce point (0..1). */
function rang(c: Ctx, places: Array<[number, number, number]>, vers?: { q: V3; k: number }, o: { fige?: boolean } = {}): ActeurM[] {
  const B = fete(c.d, c.T);
  return places.map(([i, x, z]) => { const p: V3 = [x, 0, z], ech = 0.9 + 0.09 * alea(i * 7), ry0 = 0.35 * Math.sin(i * 2.3) - x * 0.1, k = vers?.k ?? 0, ry = mel(ry0, vers ? ry0 + borne(Math.atan2(vers.q[0] - x, vers.q[2] - z) - ry0, -1.3, 1.3) * 0.6 : ry0, k); let q = danse(B, i * 1.7); if (k > 0) q = mixP(q, { ...debout(c.T, i), tete: vers ? regarde(p, ry, ech, vers.q) : [0, 0, 0], bg: [-0.5, 0.1, -1.6], bd: [-0.1, 0.1, -0.3] }, k); return invite(i, `inv${i}`, p, ry, plante(p, ry, ech, q), k > 0.5 ? F("grand", "haut", "o", [0, 0], ["joues"]) : F(i % 3 ? "joie" : "normal", "haut", "rire", [0, 0], ["joues"]), { etat: { glisse: true } }); }).filter(() => !o.fige || true);
}
export const RANG_A: Array<[number, number, number]> = [[0, -1.62, -1.0], [1, 1.66, -1.15], [2, -0.95, -2.25], [3, 0.8, -2.5], [4, -2.7, -2.5], [5, 2.8, -2.95]];
const RANG_B: Array<[number, number, number]> = [[1, -2.45, -2.1], [2, 2.4, -1.75], [3, 0.7, -2.5], [5, -1.0, -3.3], [7, 2.75, -2.8]];
const RANG_C: Array<[number, number, number]> = [[4, -2.4, -1.35], [0, -0.8, -2.2], [5, 0.85, -2.8], [7, 2.75, -2.25], [2, -2.9, -2.6]];

// ------------------------------------------------------------------ 1–2. La fête, la rue
const somnole: Mb = [0.02, 0.1, -0.08];
function ouverture(c: Ctx): ActeurM[] {
  const { T, e, p } = c;
  if (p === "s1p1") {
    // elle s'endort debout : elle bascule d'un bloc vers nous, se rattrape au dernier moment
    const r = e.rattrape, tombe = mel(0.2, 0.5, borne(T / r) ** 1.4), rx = T < r ? tombe : 0.5 * (1 - k01(T, r, r + 0.24)) - 0.05 * fen(T, r + 0.16, r + 0.24, r + 0.26, r + 0.38), k = k01(T, r - 0.04, r + 0.12), P: V3 = [JADE1[0] + 0.12 * k01(T, r - 0.05, r + 0.2), 0, JADE1[2] - 0.32 + 0.34 * k01(T, r - 0.06, r + 0.18)], ry = 0.42;
    const pas = fen(T, r - 0.08, r + 0.04, r + 0.08, r + 0.3), q: Pose = { ...debout(T), torse: 0.05 + 0.12 * pas, tete: [mel(0.1, -0.35, k), mel(0.42, -0.12, k), mel(0.2, 0, k)], bg: mM(somnole, [-1.0, 0.85, -0.25], k), bd: mM(somnole, [-0.7, 0.95, -0.4], k), jg: [-0.75 * pas, 0.03, 0.55 * pas], jd: [0.22 * pas, 0.03, 0.1 * pas] };
    return [jade(c, P, ry, rx < 0.02 ? plante(P, ry, EJ, q) : q, k > 0.5 ? F("grand", "haut", "o", [0, 0], ["cernes", "sueur"]) : F("ferme", "triste", "o", [0, 0], ["cernes"]), { rx: rx < 0.02 ? 0 : rx, fixe: true, etat: { glisse: true, enLair: true } }), ...rang(c, RANG_A)];
  }
  // elle se tient la paupière au doigt et nous prend à témoin ; la batterie clignote
  const P: V3 = T >= 200 ? JADE1 : [JADE1[0] + 0.12, 0, JADE1[2] + 0.02], ry = 0.12, k = T >= 200 ? 1 : k01(T, 0.66, 0.9), s = h(T, 5.2), q0: Pose = { ...debout(T), torse: 0.03, roulis: 0.06 * s, tete: [0.1, mel(0.1, -0.04, k), 0.1 + 0.05 * s], bg: mM([-1.0, 0.85, -0.25], T >= 200 ? [-0.15, 0.2, -0.25] : [-1.15 + 0.1 * s, 0.4, -0.5], k), bd: [-0.7, 0.5, -0.8] };
  return [jade(c, P, ry, paupiere(P, ry, pied(P, ry, EJ, q0, 0.05 + 0.03 * s), T >= 200 ? 0 : k), T >= 200 ? F("normal", "triste", "triste", [0, 0], ["cernes", "sueur"]) : F("grand", "triste", "triste", [0, 0], ["cernes", "sueur"]), { fixe: true, doigt: k > 0.8 && T < 200 }), ...rang(c, RANG_A)];
}
function multi(c: Ctx): ActeurM[] {
  // la fiche à la main, elle cherche un trou : COMPLET ; elle est renvoyée en arrière
  const { T, e } = c, t0 = e.c("s1p3"), k = k01(T, t0 - 0.1, e.complet), b = fen(T, e.complet, e.complet + 0.1, e.complet + 0.2, e.complet + 0.55), q1 = k01(T, e.complet + 0.35, e.complet + 0.7), P: V3 = [JADE1C[0] - 0.35 * (1 - k) - 0.22 * b - 0.05 * q1, 0, JADE1C[2]], ry = mel(0.95, 0.4, q1);
  const cible: V3 = [SAPIN[0] - 0.72 - 0.35 * b, 1.78 + 0.25 * b, SAPIN[2] + 0.62], q: Pose = { ...debout(T), torse: mel(0.12, -0.02, q1) - 0.2 * b, roulis: 0.03 * h(T, 4), tete: [mel(0.1, -0.35, q1), mel(0, 0.02, q1), 0.06 * h(T, 6) * q1], bg: G.tend(), bd: mM([-0.4, 0.4, -0.9], [-0.95, 0.75, -1.0], q1) };
  let z = pied(P, ry, EJ, q, 0.05 * k * (1 - q1)); z = saisir(P, ry, EJ, z, { g: cible }, 1 - q1); if (q1 > 0) z = { ...z, bg: mM(z.bg, [-0.95, 0.75, -1.0], q1) };
  return [jade(c, P, ry, z, q1 > 0.5 ? F("grand", "triste", "triste", [0, 0], ["cernes", "sueur"]) : F("plisse", "colere", "force", [0.6, 0], ["cernes", "sueur"]), { etat: { glisse: true, touche: ["multiprise"] } }), ...rang(c, [[3, -2.6, -4.0], [4, -0.5, -5.1], [7, -1.75, -5.9]])];
}
const J_P1 = [[0.8, -9.2], [0.74, -5.2]] as [number, number][], J_P2 = [[-1.5, -3.0], [-1.15, -9.5]] as [number, number][];
function rue(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, g: ActeurM[] = [], t0 = e.c("s2p1"), j = J_RUE(d), m = suit(j, T, EJ), marche = (i: number, id: string, pts: [number, number][], dt: number, v: number): ActeurM => { const z = suit(trajetF(pts, t0 - 1.2 + dt, v), T, 0.97); return invite(i, id, z.p, z.ry, z.pose, F("normal", "doux", "sourire", [0, 0], ["joues"])); };
  if (p === "s2p1") {
    // elle marche vers nous et montre du pouce la batterie des autres
    const k = fen(T, 4.35, 4.65, 5.5, 5.8), q: Pose = { ...m.pose, tete: [mel(0, 0.2, k), mel(0.02, -0.1, k), 0.05 * h(T, 3)], bg: mM(m.pose.bg, [-2.75, 0.42, -0.35], k) };
    g.push(jade(c, m.p, m.ry, q, F("plisse", "triste", "triste", [0, 0], ["cernes"])));
  } else {
    const k = k01(T, e.c("s2p2") + 0.1, e.c("s2p2") + 0.42), v = k01(T, e.voit - 0.05, e.voit + 0.25), P = m.p, ry = mel(m.ry, -0.55, k), q0: Pose = { ...respire(debout(T, 1), T), torse: 0.04, tete: [mel(-0.5, 0.35, v), mel(-0.06, 0.02, v), 0.08 * v], bg: mM([0, 0.08, -0.1], [-0.75, 0.55, -1.1], v), bd: [0, 0.1, -0.1] };
    g.push(jade(c, P, ry, saisir(P, ry, EJ, plante(P, ry, EJ, q0), { d: [-0.08, 2.36, 0.46] }, k), v > 0.5 ? F("plisse", "plat", "pince", [0, 0], ["cernes"]) : F("normal", "haut", "o", [-0.6, -0.6], ["cernes"]), { etat: { glisse: true } }));
  }
  // le monsieur : il bâille à s'en décrocher la mâchoire
  const y = fen(T, e.baille, e.baille + 0.3, e.baille + 1.0, e.baille + 1.45), P = MONSIEUR, ry = 0.3;
  if (p === "s2p2") g.push(acteur("monsieur", P, ry, 0.97, saisir(P, ry, 0.97, plante(P, ry, 0.97, { ...respire(debout(T, 2), T, 2), torse: -0.14 * y, tete: [mel(0.05, 0.2, k01(T, e.voit, e.voit + 0.3)), mel(0.18, -0.3, y), 0], bd: [0, 0.1, -0.1] }), { g: pt(tr(null, P, [0, ry, 0], 0.97), [0.62, 2.0, 0.62]) }, y), DORMEURS[0], y > 0.35 ? F("ferme", "haut", "o", [0, 0], ["cernes"]) : F("plisse", "triste", "pince", [0.3, -0.4 * k01(T, e.voit, e.voit + 0.2)], ["cernes"]), { figurant: true }));
  g.push(marche(2, "pa", J_P1, 0, 1.25), marche(3, "pb", J_P2, 0.5, 1.3), marche(5, "pc", [[2.3, -10.2], [-2.2, -10.4]], 0.3, 1.4));
  return g;
}
function piste(c: Ctx): ActeurM[] {
  // cinquante personnes ; puis tout le monde se retourne vers la seule batterie rouge
  const { T, e, p } = c, P: V3 = [-0.1, 0, 1.15], k = k01(T, e.rouge, e.rouge + 0.35);
  if (p === "s2p3") { const m = k01(T, 9.0, 9.35), f = fen(T, 9.15, 9.6, 10.35, 10.75), q: Pose = { ...debout(T), torse: 0.03, roulis: 0.05 * h(T, 2.6), tete: [mel(0, 0.4 * h(T, 2.2), m), 0.03, 0.08 * h(T, 2.6)], bg: mM([0, 0.12, -0.12], [-1.1, 0.95, -0.35], f), bd: mM([0, 0.12, -0.12], [-1.1, 0.95, -0.35], f) }; return [jade(c, P, 0.05, pied(P, 0.05, EJ, q, 0.02), F("plisse", "triste", "triste", [0, 0], ["cernes"])), ...rang(c, RANG_B)]; }
  const s = lisse((T - e.rouge - 0.1) / 0.5), q: Pose = { ...debout(T), torse: 0.1 * s, tete: [0.05 * h(T, 7), mel(0, 0.12, s), 0.12 * s], bg: mM([0, 0.12, -0.12], [-0.55, -0.25, -1.75], s), bd: mM([0, 0.12, -0.12], [-0.55, -0.25, -1.75], s) };
  return [jade(c, P, 0.0, pied(P, 0, EJ, q, 0.09 * s), F("grand", "inquiet", "pince", [T < e.rouge + 0.7 ? 0 : 0.8 * Math.sign(h(T, 5)), 0], ["cernes", "sueur"]), { fixe: true }), ...rang(c, RANG_B, { q: [P[0], 2.1, P[2]], k })];
}

// ------------------------------------------------------------------ 3–4. Le café
/** Inclinaison des dormeurs (dominos) : 0 = appuyé comme d'habitude. */
export function vague(d: Donnees, T: number, i: number): number { const e = E(d); if (planDe(d, T) !== "s3p3") return 0; const u = T - e.penche - i * 0.09; if (u < 0) return 0; const r = e.retient + 0.05 * i; return 0.2 * lisse(u / 0.4) * (1 - k01(T, r, r + 0.45)) + 0.05 * Math.sin(u * 9) * Math.exp(-u * 1.6); }
function file(c: Ctx): ActeurM[] {
  return FILE.map((p, i) => { const g = i * 1.9, T = c.T, v = vague(c.d, T, i), rx = 0.17 + 0.012 * h(T, 1.6, g) + v, q: Pose = { ...debout(T, g), tete: [0.35 * Math.sin(i * 2.1), 0.42, (i % 2 ? 1 : -1) * 0.22], bg: [-0.17 - v * 2 + 0.02 * h(T, 1.6, g), 0.06, -0.1], bd: [-0.17 - v * 2, 0.06, -0.1], jg: [0], jd: [0] }; return acteur(`dort${i}`, p, -0.44, 0.93 + 0.08 * alea(i * 5), q, DORMEURS[i], F("ferme", "doux", i % 3 === 1 ? "o" : "ferme", [0, 0], i % 2 ? ["bulles"] : ["joues"]), { figurant: true, rx, etat: { enLair: true, glisse: true } }); });
}
function cafe(c: Ctx): ActeurM[] {
  const { T, e, p } = c, L = file(c), ps = SERVEUR, vJ: V3 = [JADE3[0], 2.0, JADE3[2]], b = respire(debout(T, 1), T, 1), bs = respire(debout(T, 3), T, 3);
  if (p === "s3p1" || p === "s3p2") {
    const k = k01(T, e.c("s3p1") + 0.35, e.c("s3p1") + 0.8), r = k01(T, 15.75, 16.05), ry = 0.62, P = JADE3, dep = p === "s3p1" ? k01(T, 11.9, 12.4) : 1, tq = lisse((T - 16.1) / 0.35);
    const q: Pose = { ...b, torse: 0.1 * k, tete: [mel(0.25, -1.0, p === "s3p2" ? tq : 0), mel(-0.06, 0.02, k), 0.12 * k], bg: mM([-0.1, 0.1, -0.2], [-1.12, -0.42, -1.05], k), bd: mM([-0.1, 0.1, -0.2], [-1.12, -0.42, -1.05], k) }; void dep;
    const qs: Pose = { ...bs, tete: [mel(-0.55, -0.85, r), mel(0.05, 0.05, r), 0], bg: [-0.95, -0.2, -1.3 + 0.1 * h(T, 6)], bd: mM([-0.95 + 0.12 * h(T, 6), -0.28, -1.25], [-1.5, 0.4, -0.2], r) };
    L.push(jade(c, P, ry, pied(P, ry, EJ, q, 0.04 * k), p === "s3p2" && tq > 0.5 ? F("grand", "haut", "o", [-0.6, 0], ["cernes"]) : F(k > 0.5 ? "bas" : "normal", "triste", "triste", [0.4, -0.2], ["cernes"]), { ouv: undefined }));
    L.push(serveur(c, ps, -0.45, plante(ps, -0.45, ES, qs), F("normal", r > 0.5 ? "haut" : "plat", "sourire", [mel(-0.4, -0.8, r), 0]), { plus: (l, sq) => { if (r < 0.4) torchon(l, sq, T); } }));
    return L;
  }
  if (p === "s3p3") {
    const P = JADE3C, k = k01(T, e.c("s3p3") + 0.05, e.touche), a = k01(T, e.touche + 0.12, e.touche + 0.4), ch = k01(T, e.retient + 0.4, e.retient + 0.8), ry = mel(-0.35, -0.12, ch), q: Pose = { ...b, torse: mel(0.1, -0.12, a) * (1 - ch), tete: [mel(-0.6, 0.15, ch), 0.04, 0.05 * h(T, 7) * ch], bg: mM([-0.2, 0.15, -0.3], [-1.6, 0.85, -0.7], a), bd: [-0.9, 0.5, -0.6] };
    let z = saisir(P, ry, EJ, pied(P, ry, EJ, q, 0.04 * (1 - a)), { d: [-0.8, 1.7, 0.9] }, k * (1 - a)); z = { ...z, bd: mM(z.bd, [-1.75, 0.3, -0.9], a) }; if (ch > 0) z = { ...z, bg: mM(z.bg, [-0.95, 0.7, -1.0], ch), bd: mM(z.bd, [-0.95, 0.4, -1.1], ch) };
    L.push(jade(c, P, ry, z, a > 0.4 ? F("grand", ch > 0.5 ? "colere" : "haut", "o", [ch > 0.5 ? 0 : -0.7, 0], ["cernes", "sueur"]) : F("normal", "haut", "o", [-0.7, 0], ["cernes"]), { etat: { touche: ["dort0"] } }), serveur(c, ps, -0.45, plante(ps, -0.45, ES, { ...bs, tete: [-0.85, 0.05, 0], bg: [-0.95, -0.2, -1.3], bd: [-0.95 + 0.12 * h(T, 6), -0.28, -1.25] }), F("normal", "haut", "pince", [-0.6, 0]), { figurant: true, plus: (l, sq) => torchon(l, sq, T) }));
    return L;
  }
  // le chargeur : le tiroir aux deux cents embouts ; il pousse, ça ressort ; elle craque
  const P = JADE3, ry = 0.62, cr = p === "s4p3" ? k01(T, e.jamais - 0.06, e.jamais + 0.14) : 0, pr = p === "s4p1" ? k01(T, 19.95, 20.3) : 1, main: V3 = [0.72, 1.58, 0.52], f = fen(T, e.enfonce - 0.4, e.enfonce - 0.1, e.saute - 0.02, e.saute + 0.06), res = fen(T, e.saute, e.saute + 0.06, e.saute + 0.14, e.saute + 0.5), pre = p === "s4p3" ? k01(T, 23.6, 23.95) * (1 - cr) : 0;
  let q: Pose = { ...b, torse: 0.08 + 0.14 * pre - 0.16 * cr, tete: [0.3 * (1 - cr) - 0.2 * cr, mel(0.02, 0.2, pre) - 0.12 * cr, 0.05 * h(T, 8) * cr], bg: [-0.8, 0.1, -1.0], bd: mM([-0.5, 0.2, -1.3], [-0.95, 0.6, -0.9], p === "s4p1" ? pr : 0) }; q = saisir(P, ry, EJ, pied(P, ry, EJ, q, 0.03 + 0.07 * pre), { g: main }, pr); if (cr > 0) q = { ...q, bg: mM(q.bg, [-2.75 + 0.12 * h(T, 21), 0.5, -0.5], cr), bd: mM(q.bd, [-2.75 - 0.12 * h(T, 21), 0.5, -0.5], cr) };
  const fj = cr > 0.4 ? F(T < 24.7 ? "ferme" : "grand", "colere", "force", [0, 0], ["cernes", "sueur"]) : pre > 0.3 ? F("bas", "colere", "pince", [0, 0], ["cernes"]) : p === "s4p1" ? F("normal", "haut", "triste", [0.4, 0], ["cernes"]) : F("grand", "inquiet", "pince", [0.5, 0.3], ["cernes", "sueur"]);
  const ti = k01(T, e.tiroir, e.tiroir + 0.35), y1: V3 = [mel(1.25, 0.95, f), mel(1.62, 1.62, f) + 0.12 * res, mel(0.0, 0.28, f)], z1 = p === "s4p1" ? 0 : 1; let qs: Pose = { ...bs, torse: 0.14 * f - 0.06 * res - 0.16 * cr, tete: [mel(-0.5, -0.6, f), 0.12 * f + 0.05, 0], bg: [-0.9, 0.1, -0.9], bd: [-0.9, 0.05, -1.2] }; const bras = saisir(ps, -0.45, ES, plante(ps, -0.45, ES, qs), { d: y1, g: [1.95, 1.5, -0.32] }, z1 * ti); qs = cr > 0 ? { ...bras, bg: mM(bras.bg, [-1.2, 0.75, -1.3], cr), bd: mM(bras.bd, [-1.2, 0.75, -1.3], cr) } : bras;
  if (p === "s4p1") qs = { ...qs, bg: [-0.95, -0.2, -1.3], bd: [-0.95 + 0.12 * h(T, 6), -0.28, -1.25] };
  L.push(jade(c, P, ry, q, fj, { fixe: cr > 0 }), serveur(c, ps, -0.45, qs, cr > 0.4 ? F("grand", "haut", "pince", [-0.4, 0.3], ["sueur"]) : f > 0.4 ? F("plisse", "colere", "force", [-0.4, 0.4], ["sueur"]) : F("normal", "haut", "sourire", [-0.5, 0]), { plus: (l, sq) => { if (p === "s4p1") torchon(l, sq, T); } }));
  return L;
}
function torchon(L: ListeO, sq: SqP, T: number): void { cy(L, [0.02, -0.66, 0.12], [0.26, 0.26, 0.26], "#F6F0E6", "lisse", [0.5, 0, 0], sq.coudeG, undefined, false); J0(L, [0, -0.6, 0.1], [0.36, 0.1, 0.4], "#8AC8E8", "tissu", sq.coudeD, [0.1 * h(T, 6), 0, 0]); J0(L, [0.1, -0.76, 0.14], [0.2, 0.3, 0.07], "#A8D8F0", "tissu", sq.coudeD, [0.1, 0, 0.1 * h(T, 6)]); }

// ------------------------------------------------------------------ 5. Papi
function porte(c: Ctx): ActeurM[] {
  const { d, T, e } = c, m = suit(J_PORTE(d), T, EJ), k = k01(T, e.ouvre - 0.16, e.ouvre + 0.05), P = m.p, ry = m.ry, q: Pose = { ...m.pose, tete: [mel(0.1, 0.55, 1 - k01(T, 26.75, 27.0)), 0.02, 0.04] };
  return [jade(c, P, ry, saisir(P, ry, EJ, q, { d: [0.16, 1.5, -0.38 - 0.12 * k01(T, e.ouvre, e.ouvre + 0.3)] }, k), F("plisse", "triste", "triste", [0.2, 0], ["cernes"]), { etat: { touche: ["porte", "battant"] } })];
}
export const assiette = 0;
function chambre(c: Ctx): ActeurM[] {
  const { T, e, p } = c, P = JADE5, b = respire(debout(T, 1), T, 1), mini = T >= 200;
  // Papi : figé, yeux mi-clos, bouche ouverte ; il parle sans bouger autre chose que la mâchoire
  const ou = parle(c.d, T, "papi"), qp = assisSur(0, H_FAUT, EP, 0, { bg: [-0.72, 0.1, -0.95], bd: [-0.72, 0.1, -0.95] }), pf: V3 = [FAUTEUIL[0] - 0.01, 0, FAUTEUIL[2] + 0.12], Q: Pose = { ...qp, torse: -0.03, tete: [0, 0.02, 0.0] }, pa = papi(c, pf, RF, Q, F("plisse", "haut", ou ? "o" : "o", [0, -0.3]), { plaid: "genoux", ouv: ou, etat: { touche: ["fauteuil", "~assise", "~dossier"] } });
  if (mini) return [pa];
  if (p === "s5p2") {
    const w = k01(T, e.coucou - 0.35, e.coucou), pe = k01(T, 28.45, 28.8), ry = 0.98, main: V3 = [-0.22 + 0.05 * pe, 2.0 + 0.05 * h(T, 13) * (1 - pe), 0.0 + 0.17 * h(T, 13) * (1 - pe)], q: Pose = { ...b, torse: 0.08 + 0.1 * pe, roulis: 0.06 * h(T, 13) * w * 0.4, tete: [0.5 - 0.1 * pe, 0.06, mel(0, 0.24, pe)], bd: [-0.35, 0.3, -1.3] };
    return [jade(c, P, ry, saisir(P, ry, EJ, pied(P, ry, EJ, q, 0.03 + 0.07 * pe), { g: main }, w), F("grand", "inquiet", "o", [0.6, 0], ["cernes"]), {}), pa];
  }
  const v = p === "s5p4" ? k01(T, 32.36, 32.62) : 0, ry = mel(0.98, 0.3, v), q: Pose = { ...b, torse: 0.03, tete: [mel(0.5, -0.15, v), mel(0.03, 0.02, v), 0.12 * v], bg: mM([-0.1, 0.1, -0.2], [-1.3, 0.55, -0.55], v), bd: mM([-0.1, 0.1, -0.2], [0.22, 0.5, -1.5], v) };
  return [jade(c, P, ry, plante(P, ry, EJ, q), v > 0.5 ? F("plisse", "plat", "pince", [0, 0], ["cernes"]) : F("normal", "haut", "ferme", [0.6, 0], ["cernes"]), { etat: { glisse: true } }), pa];
}

// ------------------------------------------------------------------ 6. Lina
function plantes(c: Ctx): ActeurM[] {
  const { T, e, p } = c, P = JADE6, b = respire(debout(T, 1), T, 1), g = [[3, -2.5, -3.1], [4, 0.55, -3.6], [0, 2.95, -3.6], [7, -1.05, -4.6]] as Array<[number, number, number]>, mache = 0.5 + 0.5 * h(T, 11);
  let jd: ActeurM;
  if (p === "s6p1") { const u = k01(T, 34.55, 34.85), v = k01(T, 35.3, 35.55), q: Pose = { ...b, torse: -0.08 * u, tete: [0.12 * h(T, 3) * u, -0.5 * u, 0.1 * v], bg: mM([-0.05, 0.1, -0.15], [-0.95, 0.75, -1.0], v), bd: mM([-0.05, 0.1, -0.15], [-0.95, 0.75, -1.0], v) }; jd = jade(c, P, 0.12, plante(P, 0.12, EJ, q), F("grand", u > 0.5 ? "haut" : "inquiet", "o", [0, -0.8 * u], ["cernes", "sueur"])); }
  else { const u = k01(T, e.tire, e.tire + 0.35), v = k01(T, e.voit6, e.voit6 + 0.18), x = k01(T, e.debranche, e.debranche + 0.2), ry = mel(0.45, 0.72, v), q: Pose = { ...b, torse: mel(0.04, -0.06, v), tete: [mel(0.3, 0.55, u), 0.03, 0.05 * h(T, 9) * v], bd: mM([-0.05, 0.1, -0.15], [0.22, 0.5, -1.5], x) }; jd = jade(c, P, ry, saisir(P, ry, EJ, plante(P, ry, EJ, q), { g: [-0.02, mel(1.0, 1.45, v), 0.5] }, u * (1 - x)), v > 0.4 ? F(x > 0.5 ? "plisse" : "grand", "colere", x > 0.5 ? "pince" : "force", [0.6, 0], ["cernes"]) : F("plisse", "inquiet", "o", [0.7, 0.2], ["cernes"]), { etat: { glisse: true } }); }
  const s = p === "s6p3" ? k01(T, e.c("s6p3") - 0.3, e.c("s6p3") + 0.25) : 0, pl = m3(LINA6, LINA6B, s), peur = p === "s6p2" ? fen(T, e.voit6 + 0.1, e.voit6 + 0.2, 60, 61) : 0, ry = mel(-0.35, -0.5, s), ql: Pose = { ...respire(debout(T, 5), T, 5), torse: 0.05, tete: [mel(-0.3, -0.35, s), -0.02 + 0.03 * mache * (1 - peur), 0.12 * (1 - s)], bg: [-0.95, 0.12, -0.95], bd: mM([-0.85 - 0.6 * mache * (1 - peur), -0.15, -1.5], [-1.0, 0.65, -0.95 + 0.15 * h(T, 6)], s) };
  const li = lina(c, pl, ry, pied(pl, ry, EL, ql, 0.12 * (1 - s)), peur > 0.5 ? F("grand", "haut", "pince", [-0.6, 0], ["joues", "sueur"]) : s > 0.5 ? F("joie", "haut", "sourire", [-0.4, 0], ["joues"]) : F("normal", "doux", mache > 0.5 ? "pince" : "sourire", [0.3, 0.3], ["joues"]), { assiette: 1.6, figurant: p === "s6p1", etat: { glisse: true } });
  return [jd, li, ...rang(c, g)];
}

// ------------------------------------------------------------------ 7. Tata
function danseTata(T: number, k = 1): Pose { const w = 2 * PI * 1.03, s = Math.sin(T * w), a = Math.abs(s); return { ...debout(T), y: -0.1 * a, roulis: 0.13 * s * k, torse: -0.03, tete: [0.18 * s, -0.12, -0.12 * s], bg: [-2.4 - 0.5 * s, 0.45, -0.6 - 0.3 * a], bd: [-2.4 + 0.5 * s, 0.45, -0.6 - 0.3 * a] }; }
function tataVient(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, B = fete(d, T);
  if (p === "s7p3") {
    // sous les portraits : la même, en vrai, qui passe en dansant
    const P: V3 = [-0.92, 0, 0.75], v = k01(T, 46.0, 46.3), q: Pose = { ...respire(debout(T, 1), T), tete: [0.35 * v, mel(0, -0.12, v), 0.06], bg: mM([0, 0.1, -0.1], [-2.25, 0.35, -0.2], v), bd: [0.22, 0.5, -1.5] }, z = suit(trajetF([[2.75, -0.95], [-3.4, -0.95]], e.c("s7p3") - 0.35, 2.25), T, ET), dq = danseTata(B);
    return [jade(c, P, 0.42, plante(P, 0.42, EJ, q), F("plisse", "plat", "pince", [0.3, -0.3], ["cernes"]), {}), tata(c, z.p, z.ry + 1.0, { ...z.pose, roulis: dq.roulis, tete: [-0.15, -0.08, 0.1], bg: [dq.bg[0] - 0.25, 0.85, -0.35], bd: [dq.bd[0] - 0.25, 0.85, -0.35] }, F("joie", "haut", "rire"), { ouv: 0, etat: { glisse: true } })];
  }
  const L = rang(c, RANG_C), j = J_TATA(d), m = suit(j, T, ET), eb = k01(T, e.c("s7p1") + 0.25, e.c("s7p1") + 0.6), P = JADE7;
  const an = m.enMarche ? 1 - k01(T, j.t1 - 0.3, j.t1) : 0, tour = p === "s7p1" ? 2 * PI * k01(T, e.vrille, e.vrille + 0.95) : 0, dq = danseTata(B), pT: V3 = p === "s7p1" ? m.p : [mel(0.8, TATA7[0] + 0.36, k01(T, 43.85, 44.4)), 0, TATA7[2]], ry = m.ry + tour + 0.18 * h(B, 6.47) * (1 - an);
  const base = m.enMarche && p === "s7p1" ? { ...m.pose, roulis: dq.roulis, tete: [-0.35, -0.1, 0.1] as Pose["tete"], bg: dq.bg, bd: dq.bd } : plante(pT, ry, ET, dq);
  L.push(tata(c, pT, ry, base, F("joie", "haut", "rire"), { etat: { glisse: true } }));
  if (p === "s7p1") { const q: Pose = { ...debout(T), torse: -0.1 * eb, tete: [mel(0.5, 0.35, eb), 0.03, 0.1 * eb], bg: [-0.1, 0.12, -0.2], bd: [-0.1, 0.12, -0.2] }; L.push(jade(c, P, 0.35, saisir(P, 0.35, EJ, plante(P, 0.35, EJ, q), { d: pt(tr(null, P, [0, 0.35, 0], EJ), [-0.3, 2.62, 0.66]) }, eb), F("plisse", "inquiet", "pince", [0.5, 0], ["cernes"]))); }
  else { const v = k01(T, 44.35, 44.6), q: Pose = { ...respire(debout(T, 1), T), torse: 0.02, tete: [0.12, 0.03, 0.06 * h(T, 3)], bg: [-0.1, 0.08, -0.18], bd: mM([-0.1, 0.12, -0.2], [-1.45, 0.35, -0.45], v) }; L.push(jade(c, P, 0.3, plante(P, 0.3, EJ, q), F("normal", "plat", "pince", [0, 0], ["noires"]), {})); }
  return L;
}


// ------------------------------------------------------------------ 8. Mode économie d'énergie
/** Palier : la valeur avance par saccades lentes (mode économie). */
const palierL = (T: number, a: number, b: number, n: number): number => { const u = borne((T - a) / (b - a)) * n, i = Math.floor(u); return borne((i + lisse((u - i) / 0.35)) / n); };
export const PORTEMANTEAU: V3 = [-1.02, 1.62, 0.95];
function eco(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, P = JADE8, L = rang(c, RANG_C), gr = k01(T, e.gris, e.gris + 0.75), cp = p === "s8p1" ? 0 : k01(T, e.chapeau - 0.4, e.chapeau);
  // bras droit resté en l'air, à l'horizontale : un portemanteau
  const raide = k01(T, e.gris, e.gris + 0.5), arrete = [-0.35, 1.18, -0.18] as Mb; let q: Pose, f: Face;
  if (p === "s8p1") { const b = k01(T, 48.15, 48.45) * (1 - raide); q = { ...respire(debout(T, 1), T), torse: 0.04 * b, tete: [0, mel(0, 0.1, raide), 0.02], bg: mM(mM([0, 0.1, -0.1], [-0.95, 0.65, -1.05], b), [0.02, 0.05, -0.05], raide), bd: mM(mM([0, 0.1, -0.1], [-0.95, 0.65, -1.05], b), arrete, palierL(T, e.gris, e.gris + 0.8, 3)) }; f = gr > 0.5 ? F("plisse", "plat", "ferme", [0, 0], ["cernes"]) : F("normal", "plat", "pince", [0, 0], ["cernes"]); }
  else { const r = palierL(T, e.tete1, e.tete1 + 0.7, 3), n = p === "s8p3" ? palierL(T, 55.75, 56.5, 4) : 0; q = { ...debout(0), tete: [mel(0, 0.72, r) - 0.12 * Math.sin(n * PI * 2), mel(0.1, 0.02, r), 0.03], bg: [0.02, 0.05, -0.05], bd: arrete }; f = F("plisse", "plat", "ferme", [0.3 * r, 0], ["cernes"]); }
  L.push(jade(c, P, 0.05, plante(P, 0.05, EJ, q), f, { fixe: true, gris: p === "s8p1" ? gr : 1, chapeau: cp }));
  if (p !== "s8p1") { const m = suit(J_LINA8(d), T, EL), k = k01(T, 51.75, 52.05), da = p === "s8p3" ? fen(T, 54.45, 54.65, 55.6, 55.95) : 0, w = h(T, 6.5) * da, no = k01(T, 56.35, 56.7), qq: Pose = m.enMarche && T < J_LINA8(d).t1 ? { ...m.pose, bg: [-1.05, 0.05, -0.75] } : plante(m.p, m.ry, EL, { ...respire(debout(T, 5), T), y: -0.06 * Math.abs(w), roulis: 0.12 * w, torse: 0.02, tete: [mel(-0.25, 0.2, no), 0.02, -0.1 * w], bg: [mel(-1.05, -1.3, k) + 0.1 * w, -0.12, mel(-0.75, -0.4, k)], bd: mM([-0.1, 0.12, -0.2], [-2.3, 0.5, -0.6 - 0.3 * w], da) }); L.push(lina(c, m.p, m.ry, qq, no > 0.5 ? F("normal", "plat", "pince", [0, 0], ["joues"]) : F(da > 0.3 ? "joie" : "normal", "haut", "sourire", [-0.4, 0], ["joues"]), { assiette: 1.35, etat: { glisse: true } })); }
  return L;
}

// ------------------------------------------------------------------ 9–10. Le décompte ; elle s'éteint
function decompte(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, B = fete(d, T), P = JADE9, tr0 = (1 - k01(T, e.ralenti, e.ralenti + 0.5)) * 0.8 + 0.2, bord: V3 = [TABLE9[0] + 0.42, H_TABLE9 + 0.06, TABLE9[2] - 0.1], v9 = p === "s9p1" ? 0 : k01(T, e.ralenti, e.eteint - 0.2), fin = p === "s10p1" ? k01(T, e.eteint - 0.42, e.eteint) : 0, joie = p === "s10p1" ? k01(T, e.n1 - 0.05, e.n1 + 0.2) * (1 - fin) : 0;
  const ta = pied(P, -0.12, EJ, { ...debout(T), torse: 0.16 + 0.1 * v9, roulis: 0.1 + 0.05 * v9 + 0.015 * h(T, 31) * tr0, tete: [mel(0.12, 0.3, 0.5 + 0.5 * h(T, 1.4)) * (p === "s9p1" ? 1 : 0.5), 0.06 + 0.14 * v9 + 0.5 * fin - 0.3 * joie, mel(0.05, 0.3, v9) + 0.05 * h(T, 23) * tr0], bg: mM([-0.35, 0.35, -0.55 + 0.05 * h(T, 27)], [-2.7, 0.4, -0.3], Math.max(joie, 0)), bd: [-0.6, 0.3, -0.6] }, 0.05 + 0.02 * h(T, 25) * tr0 + 0.14 * v9 + 0.06 * fin);
  const q = saisir(P, -0.12, EJ, ta, { d: bord }, 1), pin = T < e.n3 + 0.35 ? 2 : T < e.n2 + 0.05 ? 1 : 0;
  const f = fin > 0.35 ? F("ferme", "triste", "o", [0, 0], ["cernes"]) : pin === 2 ? F("grand", "triste", p === "s9p1" ? "force" : "triste", [p === "s9p2" ? 0.4 : 0, 0], ["cernes", "sueur"]) : joie > 0.3 ? F("plisse", "haut", "sourire", [0, 0], ["cernes", "sueur"]) : F("plisse", "triste", "triste", [0, 0], ["cernes", "sueur"]);
  const n = T < e.n5 ? 0 : T < e.n4 ? 5 : T < e.n3 ? 4 : T < e.n2 ? 3 : T < e.n1 ? 2 : 1, coup = Math.max(0, ...[e.n5, e.n4, e.n3, e.n2].map((x) => fen(T, x - 0.06, x + 0.06, x + 0.25, x + 0.6))), dq = danseTata(B), pT: V3 = TATA9, qT: Pose = n ? { ...dq, roulis: 0.05 * h(B, 6.47), torse: -0.05 + 0.1 * coup, tete: [-0.2, -0.08, 0], bg: [-2.7 + 0.2 * coup, 0.35, -0.3], bd: [-2.75 + 1.15 * coup, 0.3, -0.35] } : dq;
  return [jade(c, P, -0.12, q, f, { fixe: true, pinces: pin, etat: { touche: ["table"] } }), tata(c, pT, -0.2, plante(pT, -0.2, ET, qT), F(n ? "grand" : "joie", "haut", "rire", [-0.2, 0]), { etat: { glisse: true } }), ...rang(c, [[4, -2.65, -0.95], [0, -0.95, -1.9], [5, 0.2, -2.5], [7, 2.85, -1.7], [2, -2.2, -2.9]], { q: [TATA9[0], 3.0, TATA9[2]], k: 0 })];
}

// ------------------------------------------------------------------ 10–12. Seize heures
function lendemain(c: Ctx): ActeurM[] {
  const { T, e, p } = c, L: ActeurM[] = [], assisJ: V3 = [JADE10[0], 0, JADE10[2]];
  if (p === "s10p1") {
    // endormie en travers du canapé, bouche ouverte, branchée dans le dos
    const q: Pose = { ...assisSur(T, H_CAN, EJ, 0, { bg: [-0.25, 0.5, -0.3], bd: [-0.2, 0.62, -0.25] }), torse: -0.2 + 0.02 * h(T, 2.2), roulis: 0.1, tete: [0.25, -0.12, 0.42] };
    return [jade(c, assisJ, -0.05, q, F("ferme", "doux", "o", [0, 0], ["bulles"]), { fixe: true, ouv: 0, meche: 1, etat: { touche: ["canape", "~assise", "~dossier", "~coussin"] } })];
  }
  if (p === "s10p2") {
    // « …ée ! » : elle se redresse d'un bond, bras en l'air
    const k = k01(T, e.reveil, e.reveil + 0.24), P: V3 = [mel(assisJ[0], 0.5, k), 0, mel(assisJ[2], 0.62, k)], st = plante(P, -0.02, EJ, { ...debout(T), torse: -0.06, tete: [mel(0, 0.4 * h(T, 3), k01(T, 68.0, 68.2)), -0.06, 0.05], bg: mM([-2.75 + 0.1 * h(T, 17), 0.42, -0.2], [-2.2, 0.5, -0.9], k01(T, 68.0, 68.3)), bd: mM([-2.75 - 0.1 * h(T, 17), 0.42, -0.2], [-2.2, 0.5, -0.9], k01(T, 68.0, 68.3)) }), as: Pose = { ...assisSur(T, H_CAN, EJ), torse: -0.15, bg: [-0.6, 0.4, -0.6], bd: [-0.6, 0.4, -0.6] };
    return [jade(c, P, -0.02, mixP(as, st, k), T < 68.05 ? F("joie", "haut", "rire", [0, 0], ["joues"]) : F("grand", "haut", "o", [0, 0], ["joues"]), { fixe: true, meche: 1, etat: { touche: ["canape", "~assise", "~dossier", "~coussin"], glisse: true } })];
  }
  if (p === "s10p3") {
    const P: V3 = [0.5, 0, 0.62], u = T - e.cherche, l = 0.75 * Math.sin(u * 4.4 + 0.6), ry = 0.18 * Math.sin(u * 4.4 + 0.3), q: Pose = { ...debout(T), torse: 0.02, tete: [l, 0.02, 0.05], bg: [-0.85, 0.7, -1.05], bd: [-0.85, 0.7, -1.05] };
    return [jade(c, P, ry, plante(P, ry, EJ, q), F("grand", "inquiet", "o", [borne(l * 1.3, -1, 1), 0], ["joues"]), { fixe: true, meche: 1, etat: { glisse: true } })];
  }
  if (p === "s10p4") {
    const v = k01(T, 70.4, 70.7), w = k01(T, 71.7, 72.0), r = k01(T, e.retombe, e.retombe + 0.3), Pp = PAPI10, qp: Pose = { ...respire(debout(T, 4), T), torse: -0.02, tete: [mel(0.4, -0.1, w), 0.02, 0], bg: mM([0.22, 0.5, -1.5], [0.22, 0.5, -1.5], v), bd: mM(mM([0, 0.1, -0.1], [-1.25, -0.05, -1.55], v), [-2.6, 0.1, -0.75], w) };
    L.push(papi(c, Pp, 0.35, plante(Pp, 0.35, EP, qp), F("normal", w > 0.5 ? "haut" : "doux", "sourire", [mel(0.4, 0, w), 0]), { plaid: "cape", plus: (l, sq) => { J0(l, [0, -0.32, 0], [0.45, 0.09, 0.46], "#5A3A22", "cuir", sq.coudeD); cy(l, [0, -0.32, 0.25], [0.2, 0.05, 0.2], "#F2C040", "metal", [PI / 2, 0, 0], sq.coudeD, undefined, false); } }));
    const P: V3 = [0.62, 0, mel(0.35, assisJ[2], r)], ry = mel(-0.5, -0.1, r), de: Pose = plante(P, ry, EJ, { ...debout(T), torse: 0.03, tete: [-0.45, 0.02, 0.05], bg: [-0.1, 0.12, -0.2], bd: [-0.1, 0.12, -0.2] }), as: Pose = { ...assisSur(T, H_CAN, EJ, 0, { bg: [-0.5, 0.5, -0.5], bd: [-0.5, 0.5, -0.5] }), torse: -0.08, tete: [-0.4, 0.05, 0.1] };
    L.push(jade(c, P, ry, mixP(de, as, r), F("grand", r > 0.5 ? "triste" : "haut", "o", [-0.5, 0], ["joues"]), { fixe: r > 0, meche: 1, etat: { touche: ["canape", "~assise", "~dossier", "~coussin"], glisse: true } })); return L;
  }
  if (p === "s11p1") {
    // Papi, tout droit, sérieux comme un pape : le mode danse
    const da = k01(T, e.danse, e.danse + 0.12), B = T - e.danse, w = PI / 0.485, s = Math.sin(B * w), i = Math.floor(B / 0.485), cr = lisse(((B / 0.485) % 1) / 0.35), P = PAPI11, bras: Mb[] = [[-2.85, 0.32, -0.05], [-0.55, 0.42, -1.45], [-1.55, 0.1, -0.1], [0.22, 0.5, -1.5]], Bg = mM(bras[(i + 4 * 9) % 4], bras[(i + 1 + 4 * 9) % 4], cr), Bd = mM(bras[(i + 2 + 4 * 9) % 4], bras[(i + 3 + 4 * 9) % 4], cr), fier = k01(T, 73.35, 73.6);
    const st: Pose = { ...respire(debout(T, 4), T), torse: -0.03, tete: [0, 0.0, 0], bg: mM([0.02, 0.06, -0.05], [0.22, 0.5, -1.5], fier), bd: mM([0.02, 0.06, -0.05], [0.22, 0.5, -1.5], fier) }, qp = mixP(plante(P, 0.08, EP, st), pied(P, 0.08, EP, { ...debout(T), torse: 0, roulis: 0.05 * s, tete: [0.32 * Math.sign(s) * Math.min(1, Math.abs(s) * 3), 0, 0], bg: Bg, bd: Bd }, 0.05 * Math.abs(s) + 0.01), da);
    L.push(papi(c, P, 0.08, qp, F("normal", "plat", "ferme"), { plaid: "cape", noires: T > e.danse - 0.02, etat: { glisse: true } }));
    const as: Pose = { ...assisSur(T, H_CAN, EJ, 0, { bg: [-0.62, 0.12, -0.85], bd: [-0.62, 0.12, -0.85] }), torse: 0.06, tete: [mel(-0.5, -0.42, da) + 0.03 * s * da, 0.02, 0.12] };
    L.push(jade(c, [1.02, 0, assisJ[2]], -0.05, as, F(da > 0.5 ? "plisse" : "normal", da > 0.5 ? "plat" : "haut", da > 0.5 ? "pince" : "ferme", [-0.6, 0], ["joues"]), { fixe: true, meche: 1, etat: { touche: ["canape", "~assise", "~dossier", "~coussin", "accoudoir"] } })); return L;
  }
  // elle nous regarde, penche la tête, compte au-dessus de la nôtre : « ah ouais, quand même »
  const P = JADE12, k = k01(T, e.compte - 0.1, e.compte + 0.25), n = fen(T, e.hoche, e.hoche + 0.1, 90, 91), q: Pose = { ...respire(debout(T, 1), T), torse: 0.06 + 0.05 * k, tete: [0.05 * h(T, 2), mel(0.02, -0.14, k) + 0.11 * n * Math.sin((T - e.hoche) * 8) * Math.exp(-(T - e.hoche) * 1.2), mel(0, 0.24, k)], bg: [0.22, 0.5, -1.5], bd: mM([-0.1, 0.12, -0.2], [-1.35, 0.42, -0.62], k01(T, 76.9, 77.2) * (1 - k01(T, 79.7, 80.0))) };
  L.push(jade(c, P, 0.0, plante(P, 0, EJ, q), n > 0.3 ? F("grand", "haut", "pince", [0, -0.7], ["joues"]) : F("normal", k > 0.5 ? "haut" : "doux", "sourire", [0, -0.6 * k], ["joues"]), { fixe: true, meche: 1 }));
  { const PP: V3 = [-1.5, 0, -2.1], B = T - e.danse, s = Math.sin((B * PI) / 0.485); L.push(papi(c, PP, 0.25, pied(PP, 0.25, EP, { ...debout(T), roulis: 0.05 * s, tete: [0.3 * s, 0, 0], bg: [s > 0 ? -2.8 : -0.6, 0.35, s > 0 ? -0.1 : -1.4], bd: [s > 0 ? -0.6 : -2.8, 0.35, s > 0 ? -1.4 : -0.1] }, 0.05 * Math.abs(s) + 0.01), F("normal", "plat", "ferme"), { plaid: "cape", noires: true, figurant: true, etat: { glisse: true } })); }
  return L;
}

const memo = new WeakMap<Donnees, Map<number, ActeurM[]>>();
export function acteurs(d: Donnees, T: number): ActeurM[] {
  let m = memo.get(d); if (!m) memo.set(d, (m = new Map())); let A = m.get(T); if (A) return A;
  const c: Ctx = { d, T, e: E(d), p: planDe(d, T) }, p = c.p;
  A = p === "s1p1" || p === "s1p2" ? ouverture(c) : p === "s1p3" ? multi(c) : p === "s2p1" || p === "s2p2" ? rue(c) : p === "s2p3" || p === "s2p4" ? piste(c) : p.startsWith("s3") || p.startsWith("s4") ? cafe(c) : p === "s5p1" ? porte(c) : p.startsWith("s5") ? chambre(c) : p.startsWith("s6") ? plantes(c) : p.startsWith("s7") ? tataVient(c) : p.startsWith("s8") ? eco(c) : p.startsWith("s9") ? decompte(c) : p === "s10p1" ? (phase10(d, T) === 0 ? decompte(c) : phase10(d, T) === 1 ? [] : lendemain(c)) : lendemain(c);
  if (m.size > 24) m.clear(); m.set(T, A); return A;
}
export const trouve = (d: Donnees, T: number, id: string): ActeurM | undefined => acteurs(d, T).find((a) => a.id === id);
