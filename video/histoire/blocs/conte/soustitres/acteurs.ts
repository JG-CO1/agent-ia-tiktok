/** « Sous-titres » — qui est là et ce qu'ils font, plan par plan : Sacha, sa tante, le prof, la vendeuse, Momo, Lise, les passants. PUR. */
import { G, PI, alea, borne, debout, fen, k01, mel, mixM, pt, tr, type Mb, type Pose, type V3 } from "../fleurs/poses";
import { assisSur, flechit, squelette, mixP, plante, regarde, respire, saisir, suit, trajet } from "../physique/mouvement";
import { F, acteur, type ActeurM, type Face, type Style } from "../atelier/persos";
import type { ListeO } from "../atelier/dessin";
import { E, ECH, H, L9, MOMO0, PROF, RY_L9, RY_S9, S1, S13, S2B, S3, S4, S5, S6, S7, S8, S9, SERRE1, SERRE2, TATA, TRONE, VEND, cap, deroule, dit, glisse, jDuo, jLise, jMomo, jRobot, jSort, jVille, scene, type Donnees, type Plan } from "./histoire";
import { DAME, ELEVE1, ELEVE2, ELEVE3, ELEVE4, HOMME, LISE, MOMO, MONSIEUR, PROF as ST_PROF, SACHA, SACHA5, TATA as ST_TATA, TRAITS, VENDEUSE } from "./styles";
import { SIEGE_V, bijoux, doigts, echarpe, envers, indexPointe, m3, mainOuverte, pull, ruban, type SqP } from "./objets";
import { ELEVES, S_CL } from "./lieux";

type Ctx = { d: Donnees; T: number; e: ReturnType<typeof E>; p: Plan };
const ST: Record<string, Style> = { sacha: SACHA, tata: ST_TATA, prof: ST_PROF, vendeuse: VENDEUSE, momo: MOMO, lise: LISE, affame: MONSIEUR, monsieur: MONSIEUR, serre1: DAME, dame: DAME, serre2: HOMME, homme: HOMME, soeur: { ...ELEVE4, haut: "#FFC81E", tenue: "veste", mhaut: "tissu", c2: "#FFFFFF" }, passager: { ...ELEVE3, haut: "#2EA86A", c2: "#FFFFFF" }, eleve0: ELEVE1, eleve1: ELEVE2, eleve2: ELEVE3, eleve3: ELEVE4 };
const EC: Record<string, number> = { ...ECH, affame: 1.0, monsieur: 1.0, serre1: 0.95, dame: 0.95, serre2: 1.0, homme: 1.0, soeur: 0.86, passager: 0.84, eleve0: 0.8, eleve1: 0.82, eleve2: 0.8, eleve3: 0.82 };
const cligne = (T: number, g: number) => { const c = T / (2.7 + alea(g)) + alea(g * 3); return (c - Math.floor(c)) * 2.7 < 0.12; };
const h = (T: number, f: number, g = 0) => Math.sin(T * f + g);
type O = Partial<ActeurM> & { /** mains qui reçoivent leurs doigts repliés */ mains?: "gd" | "g" | "d" | ""; fixe?: boolean; style?: Style };
/** Un personnage : traits propres, clignements ; Sacha garde son pull, tata ses bijoux. */
function gens(c: Ctx, id: string, p: V3, ry: number, pose: Pose, face: Face, o: O = {}): ActeurM {
  const { fixe, mains = o.figurant ? "" : "gd", style, ...r } = o, T = c.T, g = id.length * 2.3 + id.charCodeAt(1), f: Face = { ...face, traits: [...(TRAITS[id] ?? []), ...(face.traits ?? [])] }, st = style ?? ST[id];
  const y = !fixe && cligne(T, g) && !["joie", "ferme"].includes(f.yeux) ? { ...f, yeux: "ferme" as const } : f;
  return acteur(id, p, ry, EC[id], pose, st, y, { ...r, plus: (L, sq, t) => { if (mains.includes("g")) doigts(L, sq.coudeG, st.peau); if (mains.includes("d")) doigts(L, sq.coudeD, st.peau); if (id === "sacha") pull(L, sq); if (id === "tata") bijoux(L, sq); if (id === "vendeuse") ruban(L, sq); r.plus?.(L, sq, t); } });
}
const pied = (id: string, p: V3, ry: number, pose: Pose, plie = 0): Pose => (plie ? flechit(p, ry, EC[id], pose, plie) : plante(p, ry, EC[id], pose));
const main = (sq: SqP, cote: "g" | "d"): V3 => pt(cote === "g" ? sq.coudeG : sq.coudeD, [0, -0.5, 0]);
/** la main montre `cible` */
const montre = (L: ListeO, sq: SqP, cote: "g" | "d", cible: V3, peau: string, ech: number): void => { const p = main(sq, cote), x = cible[0] - p[0], y = cible[1] - p[1], z = cible[2] - p[2]; indexPointe(L, tr(null, p, [-Math.atan2(y, Math.hypot(x, z)), Math.atan2(x, z), 0], ech, "YXZ"), peau); };
/** paume ouverte vers la caméra (+z) */
const ouverte = (L: ListeO, sq: SqP, cote: "g" | "d", peau: string, ech: number, ry = 0, rz = 0): void => { const p = main(sq, cote); mainOuverte(L, tr(null, [p[0], p[1], p[2] + 0.02], [-0.12, ry, rz], ech * 0.95, "YXZ"), peau, cote === "g" ? -1 : 1); };

/** Un passant occupé (`avant`), puis qui réagit à SON instant (`t0`). */
type Fig = { id: string; p: V3; avant: V3; apres: V3; t0: number; b?: Partial<Pose>; b2?: Partial<Pose>; f: Face; f2: Face; corps?: V3; saut?: number };
function foule(c: Ctx, F0: Fig[]): ActeurM[] {
  return F0.map((x, i) => {
    const { T } = c, k = k01(T, x.t0, x.t0 + 0.28), ry = cap(x.p, x.corps ?? x.apres), b = respire(debout(T, i), T, i), u = T - x.t0, s = x.saut && u > 0 ? x.saut * Math.abs(Math.sin(u * 7)) * Math.exp(-u * 1.4) : 0, p: V3 = [x.p[0], x.p[1] + s, x.p[2]];
    const A = { ...b, ...x.b }, B = { ...b, ...(x.b2 ?? x.b) }, tete = m3(regarde(p, ry, EC[x.id], x.avant, 1), regarde(p, ry, EC[x.id], x.apres, 1), k);
    return gens(c, x.id, p, ry, pied(x.id, p, ry, { ...b, bg: mixM(A.bg, B.bg, k), bd: mixM(A.bd, B.bd, k), torse: (b.torse ?? 0) - 0.08 * fen(T, x.t0, x.t0 + 0.12, x.t0 + 0.2, x.t0 + 0.6), tete: [tete[0], tete[1], 0.05 * h(T, 1.6, i * 2)] }), k > 0.5 ? x.f2 : x.f, { figurant: true, etat: { enLair: true, glisse: true } });
  });
}

// ------------------------------------------------------------------ L'image 0 (et la dernière) : devant la glace, sourire forcé, les mains sur la barre
const Y_BARRE = 1.37, Z_BARRE = 0.5;
/** `u` = temps depuis l'image 0 (négatif juste avant, à la fin) ; `serre` 0..1 : les mains se rapprochent pour la cacher. */
function pose0(u: number, serre: number): Pose {
  const w = 0.018 * h(u, 31), x = mel(1.12, 0.5, serre); let po: Pose = { ...respire(debout(u, 1), u, 1), torse: 0.03 + 0.02 * h(u, 9), roulis: 0.03 * h(u, 4.6), tete: [0.05 * h(u, 5.2), 0.03 + 0.02 * h(u, 11), 0.1 * h(u, 4.6)] };
  po = plante(S1, 0, ECH.sacha, po); return saisir(S1, 0, ECH.sacha, po, { g: [x, Y_BARRE - 0.06 + w, Z_BARRE + 0.2], d: [-x, Y_BARRE - 0.06 - w, Z_BARRE + 0.2] }, 1);
}
const FORCE = F("grand", "inquiet", "force", [0, 0], ["sueur"]);
const paumes = (L: ListeO, sq: SqP) => { ouverte(L, sq, "g", SACHA.peau, ECH.sacha, 0, 0.5); ouverte(L, sq, "d", SACHA.peau, ECH.sacha, 0, -0.5); };
/** décalage vertical de la barre de Sacha : il appuie dessus, elle remonte */
export function decale(d: Donnees, T: number): number { const e = E(d), p = H.seg(d, T); if (p !== "s1p2") return 0; const u = T - e.remonte; return u < 0 ? -0.42 * k01(T, e.pousse, e.pousse + 0.22) + 0.012 * h(T, 45) * k01(T, e.pousse + 0.2, e.remonte) : -0.42 * Math.exp(-u / 0.16) * Math.cos(u * 21) * (Math.cos(u * 21) < 0 ? 0.5 : 1); }
function s1(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, pl = dit(d, T, 0, 0, 8);
  if (p === "s1p1") return [gens(c, "sacha", S1, 0, pose0(T, fen(T, 0.3, 0.55, 0.72, 0.95)), FORCE, { ouv: pl ? 1 : 0, fixe: true, mains: "", plus: paumes })];
  // il appuie dessus de tout son poids ; elle remonte et claque
  const q = k01(T, e.pousse - 0.1, e.pousse + 0.15) * (1 - k01(T, e.remonte - 0.02, e.remonte + 0.1)), saut = fen(T, e.remonte, e.remonte + 0.08, e.remonte + 0.35, e.remonte + 0.6), y = decale(d, T), ry = 0.18;
  let po: Pose = { ...respire(debout(T, 1), T, 1), torse: 0.06 + 0.1 * q - 0.12 * saut, tete: [0.04 * h(T, 5), 0.1 + 0.16 * q - 0.28 * saut, 0.06 * h(T, 4)] }; po = pied("sacha", S1, ry, po, 0.07 * q);
  const q0 = pt(squelette(S1, ry, po, ECH.sacha).tete, [0, 0, 0.4]), yb = q0[1] - 0.25 + y, zb = q0[2] + 0.17, v = (s: 1 | -1): V3 => { const a: V3 = [q0[0] + s * 0.46, yb + 0.17, zb + 0.0], b: V3 = [s * 1.05, 1.95, 0.42]; return m3(a, b, saut); };
  po = saisir(S1, ry, ECH.sacha, po, { g: v(1), d: v(-1) }, 1);
  return [gens(c, "sacha", S1, ry, po, saut > 0.3 ? F("grand", "haut", "o") : q > 0.4 ? F("plisse", "colere", "force", [0, 0.5]) : F("grand", "inquiet", "force", [0, 0.3], ["sueur"]), { ouv: pl, fixe: true })];
}
// ------------------------------------------------------------------ Scène 2 : toute la ville
/** l'affamé, devant chez Sacha puis devant la boulangerie */
function affame(c: Ctx, p: V3, ry: number, o: O = {}): ActeurM { const { T } = c; let po: Pose = { ...respire(debout(T, 5), T, 5), torse: 0.1, tete: [0.08 * h(T, 2.1), 0.1, 0.12 * h(T, 1.7)] }; po = plante(p, ry, EC.affame, po); const R = tr(null, p, [0, ry, 0]); po = saisir(p, ry, EC.affame, po, { g: pt(R, [0.3, 0.92 + 0.05 * h(T, 7), 0.56]), d: pt(R, [-0.3, 0.92 - 0.05 * h(T, 7), 0.56]) }, 1); return gens(c, "affame", p, ry, po, F("bas", "triste", "triste"), { figurant: true, ...o }); }
export const AFFAME2: V3 = [1.84, 0, 0.1];
function s2(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, pl = dit(d, T, 1, 0, 16);
  if (p === "s2p1") {
    const v = k01(T, e.c("s2p1") + 0.1, e.c("s2p1") + 0.4), ry = -0.14; let po: Pose = { ...respire(debout(T, 1), T, 1), torse: 0.05 + 0.03 * h(T, 4), tete: [0.12 * h(T, 3.1), -0.03 + 0.03 * h(T, 6), 0.06 * h(T, 4)] }; po = plante(S1, ry, ECH.sacha, po);
    po = saisir(S1, ry, ECH.sacha, po, { d: m3([-1.0, 1.1, 0.55], [-0.98, 0.8 + 0.05 * h(T, 13), 0.7], v), g: m3([0.95, 1.2, 0.55], [1.08, 1.42 + 0.05 * h(T, 6), 0.55], v) }, 1);
    return [gens(c, "sacha", S1, ry, po, F("grand", "inquiet", "o"), { ouv: pl, fixe: true, mains: "", plus: (L, sq) => { montre(L, sq, "d", [-0.6, 1.24, 0.52], SACHA.peau, ECH.sacha); ouverte(L, sq, "g", SACHA.peau, ECH.sacha, 0.3, -0.9); } })];
  }
  if (p === "s2p2") {
    const m = suit(jSort(d), T, ECH.sacha, undefined, { amp: 0.7 }), a = k01(T, e.ouvre + 0.75, e.ouvre + 1.05); let po = m.pose; po = { ...po, tete: [mel(0, 0.42, a), -0.02, 0.05] }; if (!m.enMarche) po = plante(m.p, m.ry, ECH.sacha, po);
    po.bg = mixM(po.bg, [-0.5, 0.75, -0.7], a); return [gens(c, "sacha", m.p, m.ry, po, F("grand", "haut", "force", [0.3, 0]), { ouv: pl, etat: { saisit: ["porte"] } }), affame(c, AFFAME2, -0.5)];
  }
  const m = suit(jVille(d), T, ECH.sacha, undefined, { amp: 0.8 }), l = h(T - e.c("s2p3"), 4.2); m.pose.tete = [0.5 * l, -0.02, 0.05]; m.pose.bg = mixM(m.pose.bg, [-0.55, 0.85, -0.6], 0.8); m.pose.bd = mixM(m.pose.bd, [-0.55, 0.85, -0.6], 0.8);
  // deux passants se serrent la main ; une seule barre pour deux
  const A: ActeurM[] = [gens(c, "sacha", m.p, m.ry, m.pose, F("grand", "inquiet", "force", [0.6 * l, 0]), { ouv: pl })], my: V3 = [(SERRE1[0] + SERRE2[0]) / 2, 1.32 + 0.06 * h(T, 13), SERRE1[2] + 0.36];
  for (const [id, q, s] of [["serre1", SERRE1, 1], ["serre2", SERRE2, -1]] as Array<[string, V3, 1 | -1]>) { const ry = s * 0.72; let po: Pose = { ...respire(debout(T, s), T, s), tete: [s * (0.35 + 0.05 * h(T, 3)), -0.02, 0.06 * h(T, 2.4, s)] }; po = plante(q, ry, EC[id], po); po = saisir(q, ry, EC[id], po, s > 0 ? { g: [my[0] - 0.13, my[1], my[2]] } : { d: [my[0] + 0.13, my[1], my[2]] }, 1); A.push(gens(c, id, q, ry, po, F("normal", "inquiet", "force", [s * 0.5, 0], ["sueur"]), { figurant: true, etat: { touche: ["serre1", "serre2"] } })); }
  A.push(...foule(c, [{ id: "monsieur", p: [0.25, 0, -5.4], avant: [-3, 1.6, -5], apres: [0, 2, 3], corps: [-2, 0, -4], t0: e.c("s2p3") + 0.55, f: F("normal", "plat", "ferme"), f2: F("normal", "haut", "sourire") }])); return A;
}
// ------------------------------------------------------------------ Scène 3 : tata et le pull
const RY_T = 0.5, RY_S3 = -0.5;
function s3(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, A: ActeurM[] = [], pt0 = dit(d, T, 2, 0, 7), fige = k01(T, e.tapis - 0.25, e.tapis);
  let po: Pose = { ...respire(debout(T, 2), T, 2), torse: 0.05 + 0.04 * h(T, 3), tete: [0.12, -0.06, 0.12 * h(T, 2.7)] }; const ry = p === "s3p2" ? 0.12 : RY_T;
  if (p === "s3p1") { const a = fen(T, e.c("s3p1") + 0.05, e.c("s3p1") + 0.35, e.fc("s3p1") - 0.55, e.fc("s3p1") - 0.2); po.bg = mixM([-1.35, -0.25, -1.3], [-1.35 + 0.1 * h(T, 8), 0.05, -0.8], a); po.bd = mixM([-1.35, -0.25, -1.3], [-1.35 + 0.1 * h(T, 8, 1), 0.38, -0.7], a); po = pied("tata", TATA, ry, po); }
  else if (p === "s3p2") { po.tete = [0.05 * h(T, 2) * (1 - fige), -0.03, mel(0.12, 0.04, fige) + 0.02 * h(T, 3)]; po = plante(TATA, ry, ECH.tata, po); po = saisir(TATA, ry, ECH.tata, po, { g: [TATA[0] + 0.86, 2.2 + 0.02 * h(T, 5), 0.52], d: [TATA[0] - 0.82, 1.02 + 0.02 * h(T, 6), 0.42] }, 1); }
  else { po.tete = [0.3, 0.12, 0.05 * h(T, 6)]; po = plante(TATA, ry, ECH.tata, po); po = saisir(TATA, ry, ECH.tata, po, { g: [TATA[0] + 0.84 + 0.05 * h(T, 14), 1.55, 0.66], d: [TATA[0] - 0.02 - 0.05 * h(T, 14), 1.52, 0.98] }, 1); }
  A.push(gens(c, "tata", TATA, ry, po, p === "s3p1" ? F("joie", "haut", "rire") : p === "s3p2" ? F("grand", "haut", "force", [T > e.tapis + 0.5 ? -0.8 * h(T, 3.1) : 0, 0]) : F("grand", "inquiet", "force", [0.6, 0.4], ["sueur"]), { ouv: pt0, fixe: p === "s3p2", mains: p === "s3p3" ? "" : "gd", plus: (L, sq) => { if (p === "s3p3") { ouverte(L, sq, "g", ST_TATA.peau, ECH.tata, 0.4, 0.7); ouverte(L, sq, "d", ST_TATA.peau, ECH.tata, 0.4, -0.7); } } }));
  if (p === "s3p2") return A;
  const pl = dit(d, T, 2, 8, 10), bas = p === "s3p3" ? fen(T, e.c("s3p3") + 0.05, e.c("s3p3") + 0.3, e.c("s3p3") + 0.75, e.c("s3p3") + 1.05) : 0; let q: Pose = { ...respire(debout(T, 1), T, 1), torse: 0.04 + 0.05 * bas, tete: [mel(-0.35, 0.1, bas), mel(-0.06, 0.3, bas), 0.06 * h(T, 2.2)] }; q = plante(S3, RY_S3, ECH.sacha, q);
  // il tire sur son pull ; puis il montre le tapis, la barre
  q = p === "s3p1" ? saisir(S3, RY_S3, ECH.sacha, q, { g: [S3[0] + 0.32, 0.92 + 0.03 * h(T, 7), S3[2] + 0.55], d: [S3[0] - 0.42, 0.92 - 0.03 * h(T, 7), S3[2] + 0.38] }, 1) : saisir(S3, RY_S3, ECH.sacha, q, { d: m3([S3[0] - 0.7, 0.98, S3[2] + 0.62], [S3[0] - 0.74, 1.34 + 0.03 * h(T, 9), S3[2] + 0.42], k01(T, e.c("s3p3") + 0.75, e.c("s3p3") + 1.05)), g: [S3[0] + 0.62, 0.98, S3[2] + 0.24] }, 1);
  A.push(gens(c, "sacha", S3, RY_S3, q, p === "s3p1" ? F("normal", "doux", "sourire", [-0.4, -0.2]) : bas > 0.5 ? F("bas", "haut", "pince") : F("plisse", "plat", "pince", [-0.6, 0]), { ouv: pl, mains: p === "s3p1" ? "gd" : "g", plus: (L, sq) => { if (p === "s3p3") montre(L, sq, "d", bas > 0.5 ? [0.2, 0, 1.6] : [TATA[0] + 0.45, 1.6, 0.8], SACHA.peau, ECH.sacha); } })); return A;
}
// ------------------------------------------------------------------ Scène 4 : pas de question bête
function s4(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, A: ActeurM[] = [], pp = dit(d, T, 3, 0, 4), rit = p === "s4p3" ? 1 : 0;
  ELEVES.forEach((q, i) => { const po = assisSur(T, S_CL, EC[`eleve${i}`], i); po.tete = [0.25 * h(T, 0.9, i * 2) * (1 - rit) - 0.12 * Math.sign(q[0]) * rit, 0.02 + 0.05 * rit * h(T, 11, i), 0.08 * h(T, 1.7, i)]; po.torse = (po.torse ?? 0) + 0.05 * rit * h(T, 12, i); if (rit && i % 2) { po.bg = G.bouche(); po.bd = [-0.95, 0, -0.9]; } A.push(gens(c, `eleve${i}`, q, 0, po, rit ? F("joie", "haut", "rire") : F("normal", i % 2 ? "haut" : "doux", i === 2 ? "o" : "doux", [0.5 * h(T, 0.7, i), 0]), { figurant: true, posture: "assis" })); });
  const ry = p === "s4p2" ? 0.08 : 0.5; let po: Pose = { ...respire(debout(T, 2), T, 2), torse: 0.07 + 0.02 * h(T, 2.2), tete: [p === "s4p2" ? 0.05 * h(T, 1.8) : 0.12, 0.04, 0.09 * h(T, 1.9)] }; po = plante(PROF, ry, ECH.prof, po);
  if (p === "s4p1") po = saisir(PROF, ry, ECH.prof, po, { g: [PROF[0] + 1.02, 1.62 + 0.08 * h(T, 4), 0.62], d: [PROF[0] - 0.62, 1.5 + 0.08 * h(T, 4, 1.5), 0.82] }, 1);
  else if (p === "s4p2") { const b = k01(T, e.si - 0.35, e.si), z = 0.05 * h(T, 2.4); po = saisir(PROF, ry, ECH.prof, po, { g: m3([PROF[0] + 0.95, 1.6 + z, 0.6], [PROF[0] + 0.9, 1.02 + z, 0.42], b), d: m3([PROF[0] - 0.95, 1.6 - z, 0.6], [PROF[0] - 0.9, 1.02 - z, 0.42], b) }, 1); }
  else po = saisir(PROF, ry, ECH.prof, po, { d: [PROF[0] - 0.55, 2.55, 0.62], g: [PROF[0] + 0.98, 1.0, 0.28] }, k01(T, e.c("s4p3") + 0.1, e.c("s4p3") + 0.5));
  A.push(gens(c, "prof", PROF, ry, po, p === "s4p3" ? F(T > e.c("s4p3") + 0.5 ? "ferme" : "grand", "triste", "pince") : p === "s4p2" && T > e.si ? F("normal", "doux", "sourire", [T > e.celle + 0.45 ? 0.8 : 0, 0]) : F("normal", "doux", "sourire", [0.4, 0]), { ouv: pp, fixe: p === "s4p2", mains: p === "s4p1" ? "" : "gd", plus: (L, sq) => { if (p === "s4p1") { ouverte(L, sq, "g", ST_PROF.peau, ECH.prof, 0.3, -0.9); ouverte(L, sq, "d", ST_PROF.peau, ECH.prof, 0.3, 0.7); } } }));
  if (p === "s4p2") return A;
  const pl = dit(d, T, 3, 5, 8), rs = -0.42, w = 0.05 * h(T, 9); let q: Pose = { ...respire(debout(T, 1), T, 1), torse: 0.03, tete: [-0.3 + 0.04 * h(T, 3), -0.06, 0.07 * h(T, 2.3)] }; q = plante(S4, rs, ECH.sacha, q);
  q = p === "s4p1" ? saisir(S4, rs, ECH.sacha, q, { g: [S4[0] + 0.72, 2.42 + w, S4[2] + 0.12], d: [S4[0] - 0.68, 0.95, S4[2] + 0.42] }, 1) : saisir(S4, rs, ECH.sacha, q, { d: [S4[0] - 0.36, 1.06 + 0.04 * h(T, 11), S4[2] + 0.55], g: [S4[0] + 0.68, 0.95, S4[2] + 0.14] }, 1);
  A.push(gens(c, "sacha", S4, rs, q, p === "s4p1" ? F("grand", "haut", "sourire", [-0.4, 0]) : F("plisse", "plat", "pince", [-0.6, 0]), { ouv: pl, mains: p === "s4p1" ? "d" : "g", plus: (L, sq) => { if (p === "s4p1") { const m = main(sq, "g"); indexPointe(L, tr(null, [m[0], m[1] + 0.06, m[2]], [-PI / 2, 0, 0], ECH.sacha), SACHA.peau); } else montre(L, sq, "d", [PROF[0] + 0.5, 1.42, 0.85], SACHA.peau, ECH.sacha); } })); return A;
}
// ------------------------------------------------------------------ Scène 5 : à l'envers
function s5(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, A: ActeurM[] = [], pv = dit(d, T, 4, 0, 6), ry = p === "s5p2" ? 0.1 : 0.5, cl = 0.05 * Math.abs(h(T, 9)); let po: Pose = { ...respire(debout(T, 2), T, 2), torse: 0.05, roulis: 0.03 * h(T, 2.6), tete: [p === "s5p2" ? 0.03 : 0.12, -0.03, 0.12 * h(T, 2.6)] }; po = plante(VEND, ry, ECH.vendeuse, po);
  if (p === "s5p1") po = saisir(VEND, ry, ECH.vendeuse, po, { g: [VEND[0] + 0.62 + cl, 1.02, 0.72], d: [VEND[0] + 0.3 - cl, 1.02, 0.86] }, 1);
  else if (p === "s5p2") po = saisir(VEND, ry, ECH.vendeuse, po, { g: [VEND[0] + 0.92, 2.3 + 0.05 * h(T, 5), 0.45], d: [VEND[0] - 0.86, 1.0, 0.36] }, 1);
  else po = saisir(VEND, ry, ECH.vendeuse, po, { g: [VEND[0] + 0.98, 1.0, 0.3], d: [VEND[0] - 0.5, 2.36, 0.6] }, 1);
  A.push(gens(c, "vendeuse", VEND, ry, po, p === "s5p1" ? F("joie", "haut", "rire") : p === "s5p2" ? F("grand", "haut", "force", [T > e.envers + 0.45 ? 0.8 : 0, 0]) : F("grand", "inquiet", "force", [0.7, 0]), { ouv: pv, fixe: p === "s5p2" })); if (p === "s5p2") return A;
  const pl = dit(d, T, 4, 7, 12), t0 = e.c("s5p3"), bas = p === "s5p3" ? fen(T, t0 + 0.1, t0 + 0.35, t0 + 0.95, t0 + 1.25) : 0, rs = -0.4, tw = p === "s5p3" ? 0.16 * h(T, 5) * bas : 0.1 * h(T, 3); let q: Pose = { ...respire(debout(T, 1), T, 1), torse: 0.03 + 0.12 * bas, roulis: 0.04 * h(T, 2.4), tete: [-0.28 + 0.5 * tw, -0.04 + 0.42 * bas, 0.06 * h(T, 2.1)] }; q = plante(S5, rs, ECH.sacha, q);
  q = saisir(S5, rs, ECH.sacha, q, p === "s5p1" ? { g: [S5[0] + 0.72, 1.35 + 0.04 * h(T, 4), S5[2] + 0.42], d: [S5[0] - 0.8, 1.35 - 0.04 * h(T, 4), S5[2] + 0.42] } : { g: [S5[0] + 0.55, 0.86, S5[2] + 0.34], d: [S5[0] - 0.55, 0.86, S5[2] + 0.4] }, 1);
  A.push(gens(c, "sacha", S5, rs, q, p === "s5p1" ? F("joie", "haut", "sourire") : bas > 0.4 ? F("bas", "haut", "o") : F("grand", "inquiet", "pince", [-0.3, 0]), { ouv: pl, style: SACHA5, plus: (L, sq) => envers(L, sq) })); return A;
}
// ------------------------------------------------------------------ Scène 6 : Momo
const RY_M = cap(MOMO0, S6) * 0.55;
function s6(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, A: ActeurM[] = [], pm = dit(d, T, 5, 0, 3);
  if (T < e.file) { const z = Math.abs(h(T, 7)), x = 0.035 * z; let po: Pose = { ...respire(debout(T, 2), T, 2), torse: 0.06, tete: [0.35 * (h(T, 2.6) > 0.55 ? -1 : 0.4), -0.04, 0.05] }; po = pied("momo", MOMO0, RY_M, po, x); po = saisir(MOMO0, RY_M, ECH.momo, po, { g: [MOMO0[0] + 0.76, 1.52 + 0.04 * h(T, 6), MOMO0[2] + 0.2], d: [MOMO0[0] - 0.72, 1.02, MOMO0[2] + 0.35] }, 1); A.push(gens(c, "momo", MOMO0, RY_M, po, F("joie", "haut", "rire"), { ouv: pm, mains: "d", plus: (L, sq) => { const m = main(sq, "g"); indexPointe(L, tr(null, [m[0], m[1] + 0.05, m[2]], [-PI / 2, 0, PI / 2], ECH.momo), MOMO.peau); } })); }
  else { const m = suit(jMomo(d), T, ECH.momo, undefined, { amp: 1.7 }); m.pose.torse = (m.pose.torse ?? 0) + 0.16; if (m.p[2] > -24.5) A.push(gens(c, "momo", m.p, m.ry, m.pose, F("grand", "haut", "rire"), { etat: { glisse: true, enLair: true }, mains: "" })); }
  const pl = dit(d, T, 5, 4, 8), rs = -0.5, v = p === "s6p2" ? k01(T, e.file + 0.05, e.file + 0.35) : p === "s6p3" ? 1 : 0, sou = fen(T, e.file, e.file + 0.12, e.file + 0.5, e.file + 0.9), pa = p === "s6p3" ? 1 : 0; let q: Pose = { ...respire(debout(T, 1), T, 1), torse: 0.03 + 0.1 * pa - 0.08 * sou, tete: [mel(-0.25, -0.42, v) + 0.03 * h(T, 3), 0.02 + 0.05 * pa, 0.07 * h(T, 2.1) + 0.1 * sou] }; q = plante(S6, rs, ECH.sacha, q);
  q = saisir(S6, rs, ECH.sacha, q, pa ? { d: [S6[0] - 0.4, 0.98 + 0.05 * h(T, 8), S6[2] + 0.52], g: [S6[0] + 0.62, 0.98, S6[2] + 0.1] } : { d: [S6[0] - 0.62, 0.95, S6[2] + 0.42], g: [S6[0] + 0.66, 0.95, S6[2] + 0.12] }, 1);
  A.push(gens(c, "sacha", S6, rs, q, p === "s6p1" ? F("normal", "doux", "sourire", [-0.4, 0]) : p === "s6p2" ? F("grand", "haut", "o", [-0.7, 0]) : F("plisse", "plat", "pince", [-0.6, 0.2]), { ouv: pl, mains: pa ? "g" : "gd", plus: (L, sq) => { if (pa) montre(L, sq, "d", [MOMO0[0] + 0.55, 1.34, MOMO0[2] + 0.6], SACHA.peau, ECH.sacha); } })); return A;
}
// ------------------------------------------------------------------ Scènes 7 et 8 : le chat, l'écharpe
function s7(c: Ctx): ActeurM[] {
  const { d, T, p } = c, pl = dit(d, T, 6, 0, 2), rs = -0.55; let q: Pose = { ...respire(debout(T, 1), T, 1), torse: 0.05, tete: [p === "s7p1" ? 0.25 : -0.3, 0.03, 0.07 * h(T, 2.4)] }; q = plante(S7, rs, ECH.sacha, q); q = saisir(S7, rs, ECH.sacha, q, { d: [S7[0] - 0.78, 1.5 + 0.05 * h(T, 7), S7[2] + 0.4], g: [S7[0] + 0.62, 0.96, S7[2] + 0.1] }, 1);
  return p === "s7p2" ? [] : [gens(c, "sacha", S7, rs, q, F("normal", "triste", "pince"), { ouv: pl, mains: "g", plus: (L, sq) => montre(L, sq, "d", [TRONE[0] + 0.3, 1.9, TRONE[2] + 0.2], SACHA.peau, ECH.sacha) })];
}
export const tours = (d: Donnees, T: number): number => { const e = E(d), p = H.seg(d, T); return p === "s8p1" ? 5 * borne((T - e.tour0) / (e.tour1 - e.tour0)) : 5; };
/** la barre pousse sous l'écharpe */
export function bosse(d: Donnees, T: number): number { const e = E(d), p = H.seg(d, T); return p === "s8p3" || p === "s8p4" ? 0.75 * k01(T, e.bosse, e.bosse + 0.3) * (0.8 + 0.2 * h(T, 13)) * (p === "s8p4" ? 0.45 : 1) : p === "s9p2" || p === "s9p3" ? mel(0.35, 1, k01(T, e.bosse2, e.bosse2 + 1.2)) * (0.86 + 0.14 * h(T, 17)) : p === "s10p1" ? 1 : p === "s9p1" ? 0.25 : 0; }
const laine = (c: Ctx) => (L: ListeO, sq: SqP): void => void echarpe(L, sq, c.T, { tours: tours(c.d, c.T), g: glisse(c.d, c.T), b: bosse(c.d, c.T) });
function s8(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, pl = dit(d, T, 7, 0, 4);
  if (p === "s8p1") {
    const n = tours(d, T), a = 2 * PI * n + 0.2, fin = k01(T, e.tour1 - 0.05, e.tour1 + 0.15), ry = -0.1; let q: Pose = { ...respire(debout(T, 1), T, 1), torse: 0.03, roulis: 0.06 * Math.sin(a) * (1 - fin), tete: [-0.12 * Math.sin(a) * (1 - fin), 0.02 - 0.05 * fin, 0.08 * Math.cos(a) * (1 - fin)] }; q = plante(S8, ry, ECH.sacha, q);
    q = saisir(S8, ry, ECH.sacha, q, { g: m3([S8[0] + 0.3 + 0.42 * Math.sin(a), 2.52 + 0.1 * Math.cos(a * 2), S8[2] + 0.12 + 0.3 * Math.cos(a)], [S8[0] + 0.86, 1.1, S8[2] + 0.3], fin), d: m3([S8[0] - 0.62, 1.42, S8[2] + 0.55], [S8[0] - 0.78, 0.98, S8[2] + 0.4], fin) }, 1);
    return [gens(c, "sacha", S8, ry, q, F("plisse", "colere", "pince"), { ouv: pl, fixe: true, plus: laine(c) })];
  }
  const m = suit(jRobot(d), T, ECH.sacha, undefined, { amp: 0 }), k = m.s * 3.4; m.pose.bg = [0.42 * Math.sin(k), 0.14, -0.02]; m.pose.bd = [-0.42 * Math.sin(k), 0.14, -0.02]; m.pose.tete = [0, 0, 0]; m.pose.torse = 0;
  return [gens(c, "sacha", m.p, m.ry, m.pose, F("grand", "plat", "ferme", [p === "s8p3" ? 0.9 * h(T, 6) : 0, p === "s8p3" ? 0.3 : 0]), { ouv: 0, fixe: true, plus: laine(c) }), ...conducteurs(c)];
}
// ---- la sœur qui conduit
/** la voiture : [z, vitesse, freinage 0..1] ; elle avance derrière lui, puis freine d'un coup sous la barre géante */
/** échelle de la décapotable : deux adultes côte à côte */
export const E_V = 1.24;
export function voitureA(d: Donnees, T: number): { p: V3; ry: number; s: number; pique: number } {
  const e = E(d), a = e.c("s8p2"), p = H.seg(d, T);
  if (p.startsWith("s8")) { const u = T - a, z = -6.7 + 1.15 * u, x = 2.0 + 0.2 * h(T, 3.6); return { p: [x, 0, z], ry: 0.13 * Math.cos(T * 3.6), s: z / 0.38, pique: 0.012 * h(T, 11) }; }
  const f0 = e.eff + 0.12, f1 = e.eff + 0.55, u = T < f0 ? T - f0 : T < f1 ? ((T - f0) - (T - f0) ** 2 / (2 * (f1 - f0))) : (f1 - f0) / 2, z = -6.9 + 6 * Math.max(-0.5, u); return { p: [2.75, 0, z], ry: -0.1 * k01(T, f0, f1), s: z / 0.38, pique: 0.075 * fen(T, f0, f0 + 0.14, f1, f1 + 0.22) };
}
function conducteurs(c: Ctx): ActeurM[] {
  const { d, T, e } = c, v = voitureA(d, T), haut = c.p.startsWith("s10") || c.p.startsWith("s11"), M = tr(null, v.p, [0, v.ry, 0], E_V), k = haut ? k01(T, e.eff + 0.15, e.eff + 0.4) : 0;
  return [["soeur", 0], ["passager", 1]].map(([id0, i0]) => { const id = id0 as string, i = i0 as number, q = pt(M, SIEGE_V[i]), po = assisSur(T, 0.7, EC[id], i); po.bg = i ? [-1.35 + 0.05 * h(T, 19), -0.42, -0.5] : [-1.3 + 0.2 * h(T, 3.6), -0.3, -0.55]; po.bd = i ? [-1.35 - 0.05 * h(T, 19), -0.1, -0.5] : [-1.3 - 0.2 * h(T, 3.6), -0.42, -0.55]; po.tete = [i ? 0.35 * h(T, 5) * (1 - k) : 0.1, mel(i ? 0.02 : -0.02, -0.5, k), i ? 0.04 * h(T, 21) : 0.1 * h(T, 3.6)]; return gens(c, id, q, v.ry, po, i ? F("grand", "inquiet", k > 0.5 ? "o" : "force", [0, 0], ["sueur"]) : k > 0.5 ? F("grand", "haut", "o") : F("joie", "haut", "rire"), { figurant: true, posture: "assis", etat: { glisse: true, enLair: true, touche: ["soeur", "passager"] } }); });
}
// ------------------------------------------------------------------ Scènes 9 à 12 : Lise
function lise(c: Ctx): ActeurM | null {
  const { d, T, e, p } = c, pl = Math.max(dit(d, T, 8, 0, 5), dit(d, T, 10, 4, 6), dit(d, T, 11, 0, 3)); let q: V3 = L9, ry = RY_L9, po: Pose = respire(debout(T, 3), T, 3), f = F("normal", "doux", "sourire", [-0.3, 0]);
  if (p === "s9p1") {
    const m = suit(jLise(d), T, ECH.lise, undefined, { amp: 0.7 }), a = fen(T, e.c(p) + 0.35, e.c(p) + 0.8, e.c(p) + 1.7, e.c(p) + 2.1); q = m.p; ry = m.ry; po = m.enMarche ? m.pose : plante(q, ry, ECH.lise, { ...po, ...m.pose }); po = { ...po, tete: [0.06 * h(T, 1.5) + (m.enMarche ? 0.35 : 0), -0.04, 0.1 * h(T, 1.8)] }; po.bg = mixM(po.bg, [-2.35 + 0.16 * h(T, 5), 0.42 + 0.12 * h(T, 5, 1), -0.7], a); return gens(c, "lise", q, ry, po, F(a > 0.6 ? "joie" : "normal", "haut", "sourire"), { ouv: pl });
  }
  const leve = p === "s10p3" || p === "s11p1" || p === "s11p2" ? k01(T, e.eff + 0.06, e.eff + 0.3) : 0; po = { ...po, torse: 0.02, tete: [0.05 * h(T, 1.4), -0.02, 0.07 * h(T, 1.6)] };
  if (p === "s10p1" || p === "s10p2") { po.tete = [0.02, 0.05 + 0.12 * k01(T, e.tombe, e.eff), 0.18 + 0.03 * h(T, 2)]; f = F(p === "s10p2" ? "grand" : "normal", "haut", p === "s10p2" ? "o" : "doux", [-0.3, 0.3 * k01(T, e.tombe, e.eff)]); }
  if (leve > 0) { po.tete = [mel(0.05, 0.2, leve), mel(0, -0.55, leve), 0.05 * h(T, 2)]; po.torse = -0.05 * leve; f = p === "s11p2" && T > e.corrige + 0.3 ? F("joie", "haut", "rire") : F("grand", "haut", p === "s11p1" ? "sourire" : "o"); }
  if (p === "s11p3") { po.tete = [0.02, 0.0, 0.16]; f = F(T > e.degonfle + 0.55 ? "joie" : "plisse", "haut", "sourire", [-0.4, 0]); }
  if (p === "s12p1") { po.tete = [0.42 + 0.05 * h(T, 3), -0.08, -0.08]; po.torse = -0.02; f = F("haut", "haut", "pince", [0.7, -0.3], ["joues"]); }
  if (p === "s12p2" || p === "s12p3") { const r = k01(T, e.aussi - 0.1, e.aussi + 0.2); po.tete = [mel(0.3, 0.02, r), mel(-0.05, 0.03, r), 0.09 * h(T, 1.5)]; f = T > e.aussi ? F("normal", "doux", "sourire", [-0.4, 0], ["joues"]) : F("haut", "haut", "pince", [0.6, -0.2], ["joues"]); }
  const cap0 = p === "s12p2" ? RY_L9 * 0.7 : RY_L9; ry = cap0; po = plante(q, ry, ECH.lise, po);
  const cote: V3 = [q[0] + 0.66, 0.98, q[2] + 0.2], cote2: V3 = [q[0] - 0.62, 0.98, q[2] + 0.46], bouche: V3 = [q[0] - 0.36, 1.5, q[2] + 0.55], mi = fen(T, e.eff + 0.1, e.eff + 0.35, e.c("s11p2") + 0.2, e.c("s11p2") + 0.5);
  // moi, j'm'en fiche : mains dans le dos, épaules qui se balancent
  if (p === "s12p1" || p === "s12p2") { po.roulis = 0.04 * h(T, 2.4); po.bg = [0.42, -0.05, -0.75]; po.bd = [0.42, -0.05, -0.75]; } else po = saisir(q, ry, ECH.lise, po, { g: cote, d: m3(cote2, bouche, leve * mi) }, 1);
  return gens(c, "lise", q, ry, po, f, { ouv: pl });
}
function s9(c: Ctx): ActeurM[] {
  const { d, T, p } = c, w = p === "s9p1" ? 0 : 0.012 * h(T, 41); let q: Pose = { ...respire(debout(T, 1), T, 1, 0.6), torse: -0.02, tete: [0.12, -0.03 + w, w] }; q = plante(S9, RY_S9, ECH.sacha, q); q.bg = [0.04, 0.12, -0.05]; q.bd = [0.04, 0.12, -0.05];
  if (p !== "s9p1") q = saisir(S9, RY_S9, ECH.sacha, q, { g: [S9[0] + 0.82, 1.02 + w, S9[2] + 0.05], d: [S9[0] - 0.42, 0.98 - w, S9[2] + 0.62] }, 1); const l = p === "s9p3" ? null : lise(c), pl = dit(d, T, 8, 6, 7);
  return [gens(c, "sacha", S9, RY_S9, q, p === "s9p1" ? F("grand", "haut", "ferme", [0.5, 0]) : p === "s9p2" ? F("grand", "inquiet", "ferme", [0.5, 0], ["sueur"]) : F("grand", "inquiet", "ferme", [0.5 + 0.3 * h(T, 9), 0.2], ["sueur"]), { ouv: 0, fixe: true, plus: laine(c), ...(pl ? {} : {}) }), ...(l ? [l] : [])];
}
const BADAUDS: Array<[string, V3]> = [["monsieur", [-2.9, 0, -4.6]], ["dame", [2.35, 0, -1.5]], ["homme", [-2.35, 0, -1.6]]];
function s10(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, pl = dit(d, T, 9, 0, 7), l = lise(c)!, A: ActeurM[] = []; let q: Pose = { ...respire(debout(T, 1), T, 1), torse: 0.02 }, f: Face = F("grand", "inquiet", "o", [0, 0.4], ["sueur"]);
  if (p === "s10p1") { const g = glisse(d, T); q.tete = [0.2 * h(T, 15) * k01(T, e.c(p) + 0.05, e.c(p) + 0.2), 0.08, 0.04 * h(T, 9)]; q = pied("sacha", S9, RY_S9, q); q = saisir(S9, RY_S9, ECH.sacha, q, { g: [S9[0] + 0.66, 1.62 - 0.32 * g + 0.03 * h(T, 21), S9[2] + 0.18], d: [S9[0] + 0.0, 1.62 - 0.32 * g - 0.03 * h(T, 21), S9[2] + 0.66] }, 1); A.push(gens(c, "sacha", S9, RY_S9, q, f, { ouv: g > 0.25 ? pl : 0, fixe: true, plus: laine(c) })); return [...A, l]; }
  if (p === "s10p2") { const u = deroule(d, T); q.tete = [0.1 * h(T, 6), 0.16 - 0.1 * u, 0.05 * h(T, 8)]; q.torse = 0.02 - 0.05 * u; q = pied("sacha", S9, RY_S9, q, 0.05); q = saisir(S9, RY_S9, ECH.sacha, q, { g: [S9[0] + 0.86, 1.72 + 0.08 * h(T, 12), S9[2] - 0.1], d: [S9[0] - 0.55, 1.72 - 0.08 * h(T, 12), S9[2] + 0.72] }, 1); A.push(gens(c, "sacha", S9, RY_S9, q, f, { ouv: pl, fixe: true, etat: { enLair: true }, plus: (L, sq) => { if (u < 0.02) echarpe(L, sq, T, { g: glisse(d, T) }); } })); return [...A, l]; }
  A.push(sachaApres(c), l, ...conducteurs(c), ...badauds(c)); return A;
}
function badauds(c: Ctx): ActeurM[] { const { T, e } = c; return foule(c, BADAUDS.map(([id, q], i): Fig => ({ id, p: q, avant: [q[0] + (i - 1) * 2, 1.2, q[2] + 3], apres: [0, 6.6, -3.3], corps: [q[0] * 0.55, 0, q[2] + 3], t0: e.eff + 0.1 + 0.1 * i, f: F("normal", "doux", "ferme"), f2: F("grand", "haut", i === 1 ? "rire" : "o"), b2: [{ bg: [-2.45, 0.2, -0.4] as Mb }, { bg: G.bouche(), bd: G.bouche() }, { bd: G.tete() }][i], saut: 0.12 }))); }
/** Sacha sous sa barre géante : il voit, il ment, il s'effondre, il respire. */
function sachaApres(c: Ctx): ActeurM {
  const { d, T, e, p } = c, pl = Math.max(dit(d, T, 10, 0, 3), dit(d, T, 11, 4, 11)), ry = RY_S9; let q: Pose = { ...respire(debout(T, 1), T, 1), torse: 0.02, tete: [0.08 * h(T, 2), -0.02, 0.05 * h(T, 2.2)] }, f: Face = F("grand", "inquiet", "force", [0.4, 0], ["sueur"]), g: V3 = [S9[0] + 0.72, 1.0, S9[2] - 0.02], dd: V3 = [S9[0] - 0.4, 0.98, S9[2] + 0.62];
  if (p === "s10p3") { const a = k01(T, e.eff, e.eff + 0.14), r = k01(T, e.eff + 0.42, e.eff + 0.75); q.tete = [0.05, mel(0.05, -0.55, a) + 0.25 * r, 0.06 * h(T, 9)]; q.torse = -0.1 * a; g = m3([S9[0] + 0.86, 1.72, S9[2] - 0.1], [S9[0] + 0.55, 2.35, S9[2] + 0.1], r); dd = m3([S9[0] - 0.55, 1.72, S9[2] + 0.72], [S9[0] - 0.42, 2.35, S9[2] + 0.44], r); f = F("grand", "haut", "o"); }
  if (p === "s11p1") { q.tete = [mel(0.05, 0.2, k01(T, e.c(p) + 0.3, e.c(p) + 0.6)), -0.06, 0.09 * h(T, 7)]; g = [S9[0] + 0.86, 1.36 + 0.05 * h(T, 11), S9[2] + 0.12]; dd = [S9[0] - 0.46, 1.36 - 0.05 * h(T, 11), S9[2] + 0.76]; }
  if (p === "s11p2") { // le vendeur : bras tendu vers « la pub »… qui se corrige
    const v = k01(T, e.c(p) + 0.05, e.c(p) + 0.35), k = k01(T, e.corrige + 0.12, e.corrige + 0.45), a = k01(T, e.corrige + 0.55, e.corrige + 0.9); q.tete = [mel(0.1, 0.1, k), mel(-0.1, -0.5, k) + 0.75 * a, 0.1 * (1 - k)]; q.torse = -0.04 + 0.14 * a; g = m3([S9[0] + 0.86, 1.36, S9[2] + 0.12], [S9[0] + 0.9, 2.05 - 0.75 * a, S9[2] + 0.02], v); dd = m3([S9[0] - 0.46, 1.36, S9[2] + 0.76], [S9[0] - 0.42, 0.98, S9[2] + 0.62], v); f = a > 0.5 ? F("ferme", "triste", "force", [0, 0], ["sueur"]) : k > 0.5 ? F("grand", "haut", "o") : F("joie", "haut", "force", [0, 0], ["sueur"]); }
  if (p === "s11p3") { const b = k01(T, e.degonfle, e.degonfle + 0.5); q.tete = [0.1, 0.2 - 0.1 * b, 0.05]; q.torse = 0.08; f = F("bas", "triste", "pince", [0, 0], ["joues"]); }
  if (p === "s12p1") { q.tete = [0.12, 0.06, 0.05]; f = F("normal", "triste", "pince", [0.5, 0], ["joues"]); }
  if (p === "s12p2" || p === "s12p3") { // il se penche pour lire ; il oublie de respirer ; il souffle
    const l = k01(T, e.lit - 0.25, e.lit + 0.15) * (1 - k01(T, e.aussi + 0.1, e.aussi + 0.5)), so = p === "s12p3" ? k01(T, e.souffle + 0.15, e.souffle + 0.7) : 0, r = T > e.aussi && p === "s12p2" ? 0 : 1; q = { ...q, torse: mel(0.03, 0.3, l) - 0.03 * (1 - so) * (1 - l), tete: [0.1, mel(0, -0.02, l) + 0.05 * so, r * 0.04 * h(T, 2) + 0.05] };
    f = T < e.coiffee ? F("plisse", "haut", "pince", [0.5, 0.2]) : T < e.aussi ? F("grand", "haut", "o", [0.4, 0.2], ["joues"]) : so < 0.5 ? F("grand", "haut", "pince", [0.4, 0], ["joues"]) : F("joie", "doux", "sourire", [0, 0], ["joues"]); }
  q = plante(S9, ry, ECH.sacha, q); q = saisir(S9, ry, ECH.sacha, q, { g, d: dd }, 1);
  return gens(c, "sacha", S9, ry, q, f, { ouv: pl, fixe: p === "s10p3" || p === "s12p2" });
}
function s12(c: Ctx): ActeurM[] {
  const { d, T, p } = c; if (p !== "s12p4") return p === "s12p2" && c.T > c.e.coiffee - 0.16 && c.T < c.e.aussi ? [lise(c)!] : [sachaApres(c), lise(c)!];
  const pl = dit(d, T, 11, 5, 11), A: ActeurM[] = []; for (const s of [-1, 1] as const) { const id = s < 0 ? "sacha" : "lise", m = suit(jDuo(d, s), T, ECH[id], undefined, { amp: 0.75, g: s }); m.pose.tete = [-s * (0.28 + 0.1 * h(T, 1.7, s)), -0.03, -s * 0.07]; A.push(gens(c, id, m.p, m.ry, m.pose, s < 0 ? F(h(T, 1.9) > 0.3 ? "joie" : "normal", "doux", "sourire", [0.4, 0], ["joues"]) : F(h(T, 1.6, 2) > 0 ? "joie" : "normal", "haut", "sourire", [-0.4, 0], ["joues"]), { ouv: s < 0 ? pl : 0 })); }
  return A;
}
// ------------------------------------------------------------------ Scène 13 : et toi ?
function s13(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, pl = dit(d, T, 12, 0, 8), f0 = k01(T, e.boucle - 0.24, e.boucle), cache = k01(T, e.cache - 0.05, e.cache + 0.25), v = k01(T, e.voit - 0.12, e.voit + 0.12);
  const parle: Pose = { ...respire(debout(T, 1), T, 1), torse: 0.05, tete: [0.08 * h(T, 2.2), mel(-0.03, 0.2, v), 0.08 * h(T, 2.7)] }, a = k01(T, e.c("s13p2") - 0.1, e.c("s13p2") + 0.25), w = 0.05 * h(T, 6);
  let po = plante(S13, 0, ECH.sacha, parle); po = saisir(S13, 0, ECH.sacha, po, { d: m3([-0.62, 1.52 + w, 0.86], [-0.52, 0.55 + 0.04 * h(T, 10), 0.72], a), g: [0.98, 1.3 - w, 0.45] }, 1); po = mixP(po, pose0(T - d.fin, 0.62 * cache * (1 - f0) + 0.12 * h(T, 17) * cache * (1 - f0)), Math.max(cache, f0)); po = plante(S13, 0, ECH.sacha, po);
  const f = f0 > 0.5 ? FORCE : cache > 0.5 ? F("grand", "inquiet", "force", [0, 0], ["sueur"]) : v > 0.5 ? F("bas", "haut", "o") : F("normal", "haut", "sourire"), mn = cache < 0.4 && f0 < 0.4;
  return [gens(c, "sacha", S13, 0, po, f, { ouv: f0 > 0.5 ? 0 : pl, fixe: true, mains: "", plus: (L, sq) => { if (mn) { const mm = main(sq, "d"); if (p === "s13p1" && a < 0.5) indexPointe(L, tr(null, mm, [0, 0.12, 0], ECH.sacha), SACHA.peau); else montre(L, sq, "d", [-0.32, 1.42, 0.62], SACHA.peau, ECH.sacha); ouverte(L, sq, "g", SACHA.peau, ECH.sacha, 0.3, -0.9); } else paumes(L, sq); } })];
}

const memo = new WeakMap<Donnees, Map<number, ActeurM[]>>();
export function acteurs(d: Donnees, T: number): ActeurM[] {
  let m = memo.get(d); if (!m) memo.set(d, (m = new Map())); const cle = Math.round(T * 1e4); let A = m.get(cle); if (A) return A;
  const p = H.seg(d, T), c: Ctx = { d, T, e: E(d), p }, s11 = (x: Ctx): ActeurM[] => [sachaApres(x), lise(x)!, ...(x.p === "s11p3" ? [] : [...conducteurs(x), ...badauds(x)])], f: Record<string, (c: Ctx) => ActeurM[]> = { s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12, s13 };
  A = f[scene(p)](c); if (m.size > 400) m.clear(); m.set(cle, A); return A;
}
void trajet; void S2B;
