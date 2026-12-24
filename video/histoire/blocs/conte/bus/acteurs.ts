/**
 * « Le bus » (bus) — QUI est là et ce qu'il fait, à chaque instant : Ilyan (pyjama à étoiles, pull trop grand, chaussettes dépareillées), papa (bonnet jaune, moustache, gros gants),
 * trois copains, le voisin au mètre ruban, et tout le bus : la dame au cabas, le gars en casquette de chantier, l'infirmière, l'étudiant endormi, le monsieur au poisson rouge. PUR.
 */
import { F, acteur, paume, type ActeurM, type Face, type Style } from "../atelier/persos";
import { bx, cy, pq, sp, tube, type ListeO } from "../atelier/dessin";
import { bavarde, dit, t, type Donnees } from "../atelier/temps";
import { assisSur, devantDossier, mainDe, mixP, regarde, saisir, squelette, suit, trajet } from "../physique/mouvement";
import { EI, N, NEZ, PI, RT, YB, YR, alea, borne, fen, k01, lisse, mainOuverte, mel, mixM, mv, pas, pt, tient, tr, type M4, type Mb, type Pose, type Sq, type V3 } from "./communs";
import { ASS, HS, RANGS, SIEGE, STRAP, VOLANT, assise } from "./bus";
import { CP, HL, LIT } from "./lieux";
import { E, H, bus, busRoute, horsGrille, lieu, ralenti, type Plan } from "./histoire";
import { texEtoiles } from "./toile";

type Bm = 0 | 1 | 2;
// ------------------------------------------------------------------ Apparences
export const ILYAN: Style = { peau: "#E3A67E", poil: "#3E2718", coupe: "petard", iris: "#5A3A20", tenue: "pull", haut: "#DB4F3C", c2: "#F6EBD2", bas: "#3F5CB4", pied: "#F2C040", mbas: "tissu", carrure: 1.06 };
export const PAPA: Style = { peau: "#D99A72", poil: "#3A2518", coupe: "court", iris: "#4A3220", tenue: "veste", haut: "#2F4F9E", c2: "#F7C93A", c3: "#F2A33C", bas: "#28304A", pied: "#2A2A32", mhaut: "tissu", acc: ["bonnet"], semelle: "#1E1E24", carrure: 1.05 };
const MOUST = ["moustache" as const];
const DAME: Style = { peau: "#EBBE9E", poil: "#E6E2E4", coupe: "chignon", tenue: "manteau", haut: "#8A3E8C", c2: "#F2D8EC", c3: "#F2C040", bas: "#5A3A5E", pied: "#4A2E3A", acc: ["lunettes", "boucles"], mhaut: "laine" };
const GARS: Style = { peau: "#B9794E", poil: "#1E1512", coupe: "court", tenue: "veste", haut: "#F08A2C", c2: "#FFE27A", c3: "#F7D02E", bas: "#3A4A6A", pied: "#7A5230", mhaut: "tissu", acc: ["casquette"], carrure: 1.12 };
const INFIRM: Style = { peau: "#8E5A3C", poil: "#1A1210", coupe: "tresses", tenue: "blouse", haut: "#BFE8E4", c2: "#3FA79C", c3: "#3FA79C", bas: "#3FA79C", pied: "#F4F4F0" };
const ETUD: Style = { peau: "#F0C8A4", poil: "#C06A32", coupe: "meche", tenue: "hoodie", haut: "#4C9A5A", c2: "#DDF0D0", c3: "#3A3A48", bas: "#5A5A72", pied: "#E8E4DA", acc: ["casque"] };
const POISS: Style = { peau: "#E8B894", poil: "#8A8078", coupe: "couronne", tenue: "costume", haut: "#6A5A4A", c2: "#E8D8B8", c3: "#C8432E", bas: "#5A4C40", pied: "#3A2A22", acc: ["noeud"], carrure: 1.08 };
const FEMME: Style = { peau: "#D8A07C", poil: "#6A3A22", coupe: "carre", tenue: "manteau", haut: "#D8A23C", c2: "#FFF0CC", bas: "#4A3A5A", pied: "#5A3A2E" };
const VIEUX: Style = { peau: "#E6B08C", poil: "#D8D4CC", coupe: "court", tenue: "manteau", haut: "#3E6A5A", c2: "#D8E4D0", c3: "#8A5A3A", bas: "#4A443C", pied: "#3A2E26", acc: ["echarpe", "beret"] };
const VOISIN: Style = { peau: "#EDBB98", poil: "#8A6A4E", coupe: "couronne", tenue: "peignoir", haut: "#7FA84E", c2: "#F2E8C4", bas: "#F2E8C4", pied: "#B8543E", carrure: 1.1 };
const POTES: Style[] = [
  { peau: "#7E4E34", poil: "#14100E", coupe: "afro", tenue: "hoodie", haut: "#F2C040", c2: "#FFF4CC", bas: "#3A4668", pied: "#E8E4DA" },
  { peau: "#F2CDAE", poil: "#D88A3A", coupe: "boucles", tenue: "tshirt", haut: "#4FB08A", c2: "#E8FFF4", bas: "#5A6A8A", pied: "#D85A4A" },
  { peau: "#D9A27C", poil: "#2A1A14", coupe: "queue", tenue: "pull", haut: "#8E6AC8", c2: "#F0E4FF", c3: "#B89AE8", bas: "#38405A", pied: "#F4F0E8" },
];
export const PV = PAPA.peau;

// ------------------------------------------------------------------ Accessoires dessinés
type Plus = NonNullable<ActeurM["plus"]>;
const GANT = "#8E5A30";
/** Gros gants de papa : fermés, ou grande main ouverte (`o` = "g" | "d" | "gd"). */
const gants = (o = ""): Plus => (L, sq) => { for (const c of ["g", "d"] as const) { const M = tr(mainDe(sq, c), [0, 0, 0]); bx(L, [0, 0.12, 0.01], [0.46, 0.16, 0.47], "#6E4422", "laine", undefined, M, undefined, N); if (o.includes(c)) mainOuverte(L, tr(M, [0, -0.07, 0.02], [0, 0, PI]), c === "g" ? 1 : -1, GANT, "cuir", 1.12); else { bx(L, [0, -0.02, 0.03], [0.44, 0.3, 0.42], GANT, "cuir", undefined, M, undefined, N); bx(L, [c === "g" ? -0.2 : 0.2, 0.03, 0.2], [0.15, 0.2, 0.17], GANT, "cuir", [0.3, 0, 0], M, undefined, N); } } };
/** Main nue grande ouverte (Ilyan, passagers) au bout du bras. */
const ouvre = (L: ListeO, sq: Sq, c: "g" | "d", peau: string) => mainOuverte(L, tr(mainDe(sq, c), [0, 0.0, 0.01], [0, 0, PI]), c === "g" ? 1 : -1, peau, "peau", 0.84);
const mains = (o: string, peau: string): Plus => (L, sq) => { for (const c of ["g", "d"] as const) if (o.includes(c)) ouvre(L, sq, c, peau); };
/** Pyjama à étoiles, chaussettes dépareillées, cheveux qui volent (`vent` 0..1), gouttes et neige (`trempe`). */
const habitIlyan = (o: { vent?: number; mains?: string; trempe?: number } = {}): Plus => (L, sq, T) => {
  const chausse: Array<[M4, string, string]> = [[sq.piedG, "#F7C93A", "#D9503F"], [sq.piedD, "#45B06A", "#F6F0E2"]];
  for (const [P, a, b] of chausse) { bx(L, [0, -0.045, 0.06], [0.49, 0.17, 0.73], a, "laine", undefined, P, undefined, N); bx(L, [0, -0.04, 0.33], [0.5, 0.165, 0.2], b, "laine", undefined, P, undefined, N); bx(L, [0, -0.05, -0.24], [0.5, 0.165, 0.16], b, "laine", undefined, P, undefined, N); }
  const G: Array<[M4, string, string]> = [[sq.genouG, "#F7C93A", "#D9503F"], [sq.genouD, "#45B06A", "#F6F0E2"]]; for (const [g, a, b] of G) { bx(L, [0, -0.29, 0.005], [0.46, 0.13, 0.47], a, "laine", undefined, g, undefined, N); bx(L, [0, -0.225, 0.005], [0.47, 0.05, 0.48], b, "laine", undefined, g, undefined, N); }
  let i = 0; for (const [j, y, z] of [[sq.jambeG, -0.24, 0.219], [sq.jambeD, -0.24, 0.219], [sq.genouG, -0.08, 0.209], [sq.genouD, -0.08, 0.209]] as Array<[M4, number, number]>) { pq(L, [0, y, z], [0.4, i < 2 ? 0.44 : 0.26], texEtoiles(i), { M: j, alpha: true, rug: 0.8 }); pq(L, [0, y, -z], [0.4, i < 2 ? 0.44 : 0.26], texEtoiles(i + 4), { M: j, alpha: true, rug: 0.8, r: [0, PI, 0] }); for (const s of [-1, 1]) pq(L, [s * (i < 2 ? 0.214 : 0.206), y, 0], [0.4, i < 2 ? 0.44 : 0.26], texEtoiles(i + 2), { M: j, alpha: true, rug: 0.8, r: [0, (s * PI) / 2, 0] }); i++; }
  // pull trop grand : il descend sur les cuisses et sur les mains
  bx(L, [0, -0.1, 0], [1.04, 0.3, 0.6], ILYAN.haut, "laine", undefined, sq.bassin, undefined, N); bx(L, [0, -0.26, 0], [1.06, 0.08, 0.62], ILYAN.c2!, "laine", undefined, sq.bassin, undefined, N); bx(L, [0, 0.6, 0.285], [0.42, 0.34, 0.03], ILYAN.c2!, "laine", undefined, sq.torse, undefined, N); pq(L, [0, 0.6, 0.303], [0.34, 0.3], texEtoiles(3), { M: sq.torse, alpha: true, rug: 0.9 });
  const v = o.vent ?? 0; if (v > 0.03) for (let k = 0; k < 9; k++) bx(L, [-0.36 + 0.09 * k, 0.98 + 0.07 * alea(k), -0.1 + 0.3 * (alea(k * 3) - 0.5)], [0.12, 0.42 + 0.24 * alea(k * 5), 0.12], ILYAN.poil, "mat", [v * (0.9 + 0.25 * Math.sin(T * 26 + k)), 0, 0.5 * (alea(k) - 0.5)], sq.tete, undefined, N);
  if (o.trempe) { for (let k = 0; k < 12; k++) { const u = (T * (0.7 + 0.4 * alea(k)) + alea(k * 3)) % 1; sp(L, [-0.42 + 0.84 * alea(k * 5), 0.9 - 1.3 * u, 0.3 + 0.14 * alea(k * 7)], [0.05, 0.085, 0.05], "#A9DCFF", "lisse", undefined, sq.torse); } for (let k = 0; k < 6; k++) sp(L, [-0.35 + 0.14 * k, 0.92 + 0.04 * alea(k), 0.2 * alea(k * 3)], [0.13, 0.08, 0.13], "#F2F7FF", "neige", undefined, sq.tete); }
  for (const c of ["g", "d"] as const) if ((o.mains ?? "").includes(c)) ouvre(L, sq, c, ILYAN.peau);
};
/** Cabas de la dame (poireaux), porté à la main gauche ou posé. */
export function cabas(L: ListeO, M: M4): void { bx(L, [0, 0.32, 0], [0.62, 0.62, 0.34], "#2FA08F", "tissu", undefined, M, undefined, N); bx(L, [0, 0.36, 0.175], [0.4, 0.2, 0.02], "#F6E9C8", "tissu", undefined, M, undefined, N); for (let i = 0; i < 3; i++) { tube(L, pt(M, [-0.16 + i * 0.13, 0.55, 0]), pt(M, [-0.22 + i * 0.15, 1.02, 0.04]), 0.075, "#DDEBC8", "mat"); bx(L, [-0.24 + i * 0.16, 1.1, 0.05], [0.12, 0.32, 0.05], "#4E9A48", "mat", [0, 0, 0.3 - 0.25 * i], M, undefined, N); } for (const s of [-1, 1]) tube(L, pt(M, [s * 0.2, 0.6, 0.1]), pt(M, [s * 0.05, 0.98, 0.1]), 0.05, "#E8D2A0", "tissu"); }
/** Poisson rouge dans son sac d'eau ; `k` = il fait coucou de la nageoire. */
export function poisson(L: ListeO, p: V3, T: number, ry = 0, k = 0): void {
  const M = tr(null, p, [0, ry, 0.08 * Math.sin(T * 3)]); tube(L, pt(M, [0, 0.06, 0]), pt(M, [0, -0.16, 0]), 0.09, "#E8F6FF", "lisse"); sp(L, [0, -0.42, 0], [0.62, 0.66, 0.5], "#A9E2FF", "verre", undefined, M); sp(L, [0, -0.5, 0], [0.56, 0.44, 0.44], "#6AC6F2", "verre", undefined, M);
  const Q = tr(M, [0.05 * Math.sin(T * 2.4), -0.45 + 0.03 * Math.sin(T * 4), 0], [0, 0.35 * Math.sin(T * 1.7), k * 0.4 * Math.sin(T * 14)]); sp(L, [0, 0, 0], [0.3, 0.2, 0.15], "#FF7A2E", "lisse", undefined, Q); bx(L, [-0.19, 0, 0], [0.14, 0.2, 0.05], "#FF9A4A", "lisse", [0, 0.5 * Math.sin(T * 11), 0], Q, undefined, N); bx(L, [0.02, 0.12, 0.05], [0.12, 0.1, 0.04], "#FFB46A", "lisse", [0, 0, 0.6 + k * 0.7 * Math.sin(T * 16)], Q, undefined, N); for (const s of [-1, 1]) sp(L, [0.1, 0.03, s * 0.065], [0.05, 0.05, 0.04], "#16161C", "lisse", undefined, Q);
}
// ------------------------------------------------------------------ Gestes
const coucou = (T: number, g = 0, haut = 1): Mb => [-2.72 * haut, 0.32 + 0.3 * Math.sin(T * 10.5 + g), -0.35 - 0.25 * Math.sin(T * 10.5 + g + 0.7)];
/** Même geste, bras serré contre l'oreille : passagers côte à côte, copains devant la fenêtre. */
const salut = (T: number, g = 0, haut = 1): Mb => [-2.8 * haut, 0.1 + 0.09 * Math.sin(T * 10.5 + g), -0.3 - 0.3 * Math.sin(T * 10.5 + g + 0.7)];
const LAISSE: Mb = [-0.06, 0.1, -0.16];
const volantPose = (T: number, p: V3, ry: number, tourne = 0): Pose => {
  const q = assisSur(T, HS, 1, 0), c = Math.cos(ry), s = Math.sin(ry), w = (x: number, y: number, z: number): V3 => { const dx = x - SIEGE[0], dz = z - SIEGE[2], a = ry - PI; return [p[0] + dx * Math.cos(a) + dz * Math.sin(a), p[1] + y, p[2] - dx * Math.sin(a) + dz * Math.cos(a)]; };
  void c; void s; const a = tourne;
  return saisir(p, ry, 1, q, { g: w(VOLANT[0] - 0.42 * Math.cos(a), VOLANT[1] + 0.12 + 0.36 * Math.sin(a), VOLANT[2] - 0.02), d: w(VOLANT[0] + 0.42 * Math.cos(a), VOLANT[1] + 0.12 - 0.36 * Math.sin(a), VOLANT[2] - 0.02) });
};
export const FP = { doux: F("normal", "doux", "sourire", [0, 0], MOUST), joie: F("joie", "haut", "rire", [0, 0], MOUST), triste: F("bas", "triste", "ferme", [0, 0.4], MOUST), parle: F("normal", "triste", "doux", [0, 0], MOUST), choc: F("grand", "haut", "o", [0, 0], MOUST) };
/** Papa au volant ; `coucou` = main droite levée au pare-brise. */
function auVolant(T: number, M: M4 | null, ryb: number, face: Face, o: { ouv?: Bm; geste?: "coucou" | "baisse"; k?: number; tourne?: number; tete?: [number, number, number]; id?: string; apparait?: boolean } = {}): ActeurM {
  const p = M ? pt(M, SIEGE) : SIEGE, ry = PI + ryb, pose = volantPose(T, p, ry, o.tourne ?? 0.12 * Math.sin(T * 1.1));
  if (o.tete) pose.tete = o.tete;
  if (o.geste) { const k = o.k ?? 1; pose.bd = mixM(o.geste === "coucou" ? pose.bd : [-0.75, 0.06, -0.85], coucou(T, 0, 0.92), k); }
  return acteur(o.id ?? "papa", p, ry, 1, pose, PAPA, face, { ouv: o.ouv, posture: "assis", plus: gants(o.geste ? "d" : ""), etat: { saisit: ["volant", "siège", "dossier"], enLair: true, apparait: o.apparait } });
}
// ------------------------------------------------------------------ Passagers assis à leur place
type Pass = { id: string; c: 1 | -1; r: number; st: Style; ech: number; face: Face };
export const PASS: Record<string, Pass> = {
  dame: { id: "dame", c: -1, r: 0, st: DAME, ech: 0.92, face: F("normal", "doux", "sourire", [0, 0], ["rides"]) },
  gars: { id: "gars", c: 1, r: 1, st: GARS, ech: 1.0, face: F("normal", "plat", "sourire", [0, 0], ["barbe"]) },
  infirm: { id: "infirm", c: -1, r: 1, st: INFIRM, ech: 0.95, face: F("normal", "doux", "sourire") },
  poiss: { id: "poiss", c: 1, r: 2, st: POISS, ech: 0.95, face: F("grand", "haut", "ferme", [0, 0], ["moustache"]) },
  etud: { id: "etud", c: -1, r: 2, st: ETUD, ech: 0.95, face: F("ferme", "plat", "o") },
  femme: { id: "femme", c: 1, r: 3, st: FEMME, ech: 0.95, face: F("normal", "plat", "sourire") },
  vieux: { id: "vieux", c: -1, r: 4, st: VIEUX, ech: 0.95, face: F("normal", "plat", "ferme", [0, 0], ["rides"]) },
};
const placeDe = (q: Pass): V3 => { const a = assise(q.c, q.r); return devantDossier([a[0], 0, RANGS[q.r] + 0.42], PI, q.ech); };
function assisP(T: number, q: Pass, M: M4 | null, ryb: number, o: { face?: Face; ouv?: Bm; bg?: Mb; bd?: Mb; tete?: [number, number, number]; ry?: number; plus?: Plus; g?: number } = {}): ActeurM {
  const p0 = placeDe(q), p = M ? pt(M, p0) : p0, ry = PI + ryb + (o.ry ?? 0), g = q.r * 2 + q.c, pose = assisSur(T, ASS, q.ech, g, { bg: o.bg ?? [-0.55, 0.0, -0.95], bd: o.bd ?? [-0.55, 0.0, -0.95] });
  pose.tete = o.tete ?? (q.id === "etud" ? [-0.35, 0.18, -0.32] : [0.12 * Math.sin(T * 0.9 + g), 0.04, 0]);
  const plus: Plus | undefined = o.plus ?? (q.id === "poiss" ? (L, sq, T2) => poisson(L, pt(paume(sq, "g"), [0, 0.02, 0.06]), T2, ry + 0.9) : q.id === "dame" ? (L, sq) => { const b = pt(sq.bassin, [0, 0.13, 0.42]); cabas(L, tr(null, b, [0, ry, 0], 0.8)); } : undefined);
  if (q.id === "poiss" && !o.bg) pose.bg = [-1.25, 0.05, -0.75];
  return acteur(q.id, p, ry, q.ech, pose, q.st, o.face ?? q.face, { ouv: o.ouv, posture: "assis", figurant: true, plus, etat: { saisit: ["siège", "dossier"], enLair: true, fond: true } });
}
const tousAssis = (T: number, sauf: string[], M: M4 | null = null, ryb = 0, o: (id: string, i: number) => Parameters<typeof assisP>[4] = () => ({})): ActeurM[] => Object.keys(PASS).filter((k) => !sauf.includes(k)).map((k, i) => assisP(T, PASS[k], M, ryb, o(k, i)));

// ------------------------------------------------------------------ Tout le bus au pare-brise (« encore », « tous », « question »)
const AVANT: Array<[string, V3, number]> = [["dame", [0.2, 0, 1.12], 0], ["poiss", [1.36, 0, 1.3], 0], ["gars", [0.52, 0, 2.3], 0], ["infirm", [1.52, 0, 2.92], 0], ["etud", [-0.45, 0, 3.14], 0], ["femme", [0.15, 0, 4.4], 0]];
function foule(T: number, M: M4, ryb: number, k: number): ActeurM[] {
  return AVANT.map(([id, q, dr], i) => {
    const P = PASS[id], p = pt(M, q), ry = PI + ryb + dr, d = borne(k * 1.6 - i * 0.12), haut: Partial<Pose> = { torse: 0.03, tete: [0.1 * Math.sin(T * 1.3 + i), id === "gars" ? 0.05 : 0, 0.05 * Math.sin(T * 2 + i)] };
    if (id === "poiss") haut.bg = mixM([-0.9, 0.05, -0.9], [-1.75, 0.02, -0.65], d); else haut.bg = mixM(LAISSE, id === "dame" ? [-0.5, -0.05, -1.5] : LAISSE, d);
    haut.bd = mixM(LAISSE, salut(T, i * 1.7), d);
    const saut = id === "femme" ? 0.32 * Math.abs(Math.sin(T * 5.2)) * d : 0;
    const face = id === "etud" ? F("normal", "haut", "rire") : F("joie", "haut", i % 2 ? "sourire" : "rire", [0, 0], P.face.traits ?? []);
    return acteur(id, [p[0], p[1] + saut, p[2]], ry, P.ech, tient(T, [p[0], p[1] + saut, p[2]], ry, P.ech, haut, i), P.st, face, { ouv: i % 2 ? 0 : 1, figurant: true, etat: { fond: true, glisse: true, enLair: id === "femme", touche: AVANT.map((a) => a[0]) }, plus: (L, sq, T2) => { if (id === "poiss") poisson(L, pt(paume(sq, "g"), [0, -0.02, 0.05]), T2, ry + 1.2, 1); if (d > 0.4) ouvre(L, sq, "d", P.st.peau);  } });
  });
}
// ------------------------------------------------------------------ Trajets d'Ilyan
const COURSE = (d: Donnees) => { const e = E(d); return trajet([[-4.8, 0.75], [RT.flaque + 14, 0.75]], e.c("chaussettes") - 1.6, 5.6, { ry0: PI / 2 }); };
/** Position d'Ilyan dans la course (plan « chaussettes » puis ralenti « effet »). */
export function courseIlyan(d: Donnees, T: number): { p: V3; ry: number; pose: Pose } {
  const e = E(d), pl = H.seg(d, T), T1 = pl === "effet" ? e.c("effet") - 0.28 + ralenti(d, T) : T;
  return suit(COURSE(d), T1, EI, () => 0, { amp: 1.25 });
}
/** Marches de la porte avant (monde, plan « monte »). */
const solPorte = (z: number) => (z > -1.05 ? 0 : z > -1.55 ? RT.yb - 0.54 : z > -2.05 ? RT.yb - 0.27 : RT.yb);
export const DEBOUT: V3 = [0.1, 0, 3.75];

function ilyan(d: Donnees, T: number, pl: Plan): ActeurM | null {
  const e = E(d), c = e.c(pl), u = T - c, ap = u < 0.04;
  const I = (p: V3, ry: number, pose: Pose, face: Face, o: Parameters<typeof acteur>[7] & { vent?: number; mains?: string; trempe?: number } = {}): ActeurM => { const { vent, mains: m, trempe, ...r } = o; return acteur("ilyan", p, ry, EI, pose, ILYAN, face, { plus: habitIlyan({ vent, mains: m, trempe }), ...r, etat: { apparait: ap, ...(r.etat ?? {}) } }); };
  switch (pl) {
    case "face": {
      // dos à nous, il recule d'un bond, puis se retourne éberlué
      const m = pas(T, [0.35, 0, -1.55], [0.72, 0, -2.55], 0.12, 2.86, 0.16, 0.8, EI, {}, 0, 3), w = k01(T, 0.5, 0.95);
      const peur: Mb = [-2.25, 0.55 + 0.04 * Math.sin(T * 30), -1.0], vers: Mb = [-0.5, 1.25, -0.25];
      const pose = { ...m.pose, torse: mel(-0.24, -0.06, w), bg: mixM(peur, [-1.35, 0.3, -1.75], w), bd: mixM(peur, vers, w), tete: [mel(0, 0.06, w), mel(-0.12, -0.02, w), 0.04 * Math.sin(T * 9)] as [number, number, number] };
      return I(m.p, m.ry, pose, F("grand", "haut", "o"), { ouv: 2, vent: mel(1, 0.35, k01(T, 0.6, 1.5)), mains: "gd", etat: { recule: true } });
    }
    case "museau": {
      const p: V3 = [0.82, 0, -2.45], ry = 2.98, k = k01(u, 0.0, 0.3), b = k01(T, e.essuie + 0.5, e.essuie + 0.8);
      return I(p, ry, tient(T, p, ry, EI, { torse: -0.02, bg: mixM([-0.6, 0.7, -0.5], [-0.35, 1.42 + 0.05 * Math.sin(T * 6), -0.2], k), bd: mixM([-0.4, 0.2, -1.5], [-0.2, 0.62, -1.75], b), tete: [mel(0.55, 0, k01(u, 0.25, 0.6)), 0, 0.09 * Math.sin(T * 3)] }), F(b > 0.5 ? "plisse" : "grand", "inquiet", b > 0.5 ? "pince" : "o"), { ouv: b > 0.5 ? 0 : 1, vent: 0.25 * (1 - k01(u, 0, 1)), mains: "g" });
    }
    case "arret": case "douze": { const p: V3 = [0.9, 0, -1.25], ry = 0.4; return I(p, ry, tient(T, p, ry, EI, { bd: [-0.3, 0.1, -1.5], bg: [-0.3, 0.1, -1.5], tete: [0.4 * Math.sin(T * 1.3), 0, 0] }), F("plisse", "plat", "pince")); }
    case "gare": {
      // il attend, regarde l'heure, voit la lumière et file à la vitre
      const vu = e.phares + 0.1, m = pas(T, [0.3, 0, -3.3], [0.35, 0, -1.55], PI + 0.25, 0.1, vu, vu + 0.75, EI, {}, 0, 3), w = k01(T, vu + 0.55, vu + 0.95), h = fen(T, c + 0.25, c + 0.5, vu - 0.15, vu + 0.05);
      return I(m.p, m.ry, { ...m.pose, tete: mv([0.75 * h, 0.05, 0], [0.12, -0.05, 0], w), bg: mixM(m.pose.bg, coucou(T, 1), w), bd: mixM(mixM(m.pose.bd, [-0.95, -0.1, -1.7], h), m.pose.bd, w) }, h > 0.4 ? F("normal", "haut", "sourire", [0.6, 0.1]) : F("joie", "haut", "rire"), { ouv: h > 0.4 ? 0 : 1, mains: w > 0.4 ? "g" : "" });
    }
    case "mains": {
      const p: V3 = [1.42, 0, -1.02], ry = -0.12, w = k01(T, e.coucou - 0.1, e.coucou + 0.2), k = k01(T, e.main - 0.3, e.main), base = tient(T, p, ry, EI, { tete: [-0.12, -0.12, 0.05 * Math.sin(T * 2)] });
      const q = saisir(p, ry, EI, base, { d: [0.74, 1.86, -0.37] }, k); return I(p, ry, { ...q, bd: mixM(q.bd, coucou(T), w) }, F("joie", "haut", "sourire"), { mains: "d" });
    }
    case "repart": { const p: V3 = [0.95, 0, -1.25], ry = 0.15; return I(p, ry, tient(T, p, ry, EI, { bg: coucou(T, 0, 1.02), bd: [-0.9, 0.1, -1.3], tete: [-0.1, -0.12, 0] }), F("joie", "haut", "sourire"), { mains: "g" }); }
    case "potes": {
      const vu = e.arrive, m = pas(T, [-0.45, 0, -3.85], [-0.6, 0, -4.05], PI + 0.35, PI + 0.55, vu, vu + 0.5, EI, {}, 0, 2), w = k01(T, vu - 0.05, vu + 0.3);
      return I(m.p, m.ry, { ...m.pose, tete: [mel(0.5, 0, w), 0.04, 0], bg: mixM([-0.9, 0.3, -1.3], [-2.5, 0.55, -1.35], w), bd: mixM([-0.9, 0.3, -1.3], [-2.5, 0.55, -1.35], w) }, w > 0.5 ? F("grand", "inquiet", "force") : F("normal", "haut", "sourire"), { ouv: 0 });
    }
    case "rire": { const p: V3 = [-0.85, 0, -4.6], ry = -0.24, k = k01(u, 0.1, 0.5); return I(p, ry, tient(T, p, ry, EI, { torse: 0.14, bg: mixM(LAISSE, [-0.15, 0.12, -0.5], k), bd: mixM(LAISSE, [-0.15, 0.12, -0.5], k), tete: [0.12 * Math.sin(T * 5), 0.16, 0] }), F("bas", "colere", "pince", [0, 0.2], ["joues"])); }
    case "crie": {
      const p: V3 = [0.12, 0, -0.98], ry = -0.06, k = k01(T, e.cri - 0.3, e.cri), s = 0.05 * Math.sin(T * 23) * k, parle = dit(d, T, 4, 16, 24);
      return I(p, ry, tient(T, p, ry, EI, { torse: mel(-0.1, 0.26, k) + s, y: -0.02, bg: mixM([-0.6, 0.35, -1.5], [-1.75, 0.75 + s, -0.6], k), bd: mixM([-0.6, 0.35, -1.5], [-1.75, 0.75 - s, -0.6], k), tete: [s, mel(0.05, -0.2, k), 0] }), F(k > 0.3 ? "plisse" : "normal", "colere", k > 0.3 ? "force" : "pince", [0, 0], ["joues"]), { ouv: k > 0.3 ? parle : 0, mains: "gd" });
    }
    case "honte": { const p: V3 = [1.05, 0, -1.0], ry = -0.25, k = 1 - k01(T, e.baisse + 0.3, e.baisse + 1.0), s = 0.05 * Math.sin(T * 23) * k; return I(p, ry, tient(T, p, ry, EI, { torse: 0.2 * k + s, bg: mixM(LAISSE, [-1.6, 0.6, -0.7], k), bd: mixM(LAISSE, [-1.6, 0.6, -0.7], k), tete: [0, mel(0.2, -0.1, k), 0] }), F("plisse", "colere", "force"), { ouv: dit(d, T, 4, 20, 24) }); }
    case "lendemain": {
      // il attend ; il se penche vers le réveil, puis la lueur au loin le redresse
      const p: V3 = [0.72, 0, -2.0], h = fen(T, c + 0.35, c + 0.75, e.loin - 0.2, e.loin + 0.15), w = k01(T, e.loin + 0.1, e.loin + 0.5), ry = mel(0.5, 0.05, w);
      return I(p, ry, tient(T, p, ry, EI, { tete: [-1.0 * h, 0.1 * h - 0.08 * w, 0], torse: 0.06 * w, bg: mixM([-0.3, 0.1, -1.6], coucou(T, 0, 0.6), 0.5 * w), bd: [-0.35, 0.05, -1.6] }), F("normal", "inquiet", "ferme", [-0.4 * h, 0]));
    }
    case "passe": {
      const p0: V3 = [0.72, 0, -2.0], p1: V3 = [0.86, 0, -1.4], suitB = bus(d, T), m = pas(T, p0, p1, 0.05, 0.62, e.accel - 0.1, e.accel + 0.6, EI, {}, 0, 2), w = k01(T, e.loin + 0.3, e.ralenti), n = k01(T, e.accel + 0.2, e.noir), g = k01(T, e.detale - 0.75, e.detale - 0.4), z = k01(T, e.detale, e.detale + 0.4);
      const vise = suitB.vis ? regarde(m.p, m.ry, EI, [suitB.nez[0], 1.8, suitB.nez[2]], 1, 0.9) : ([0.5, 0.05, 0] as [number, number, number]);
      const pose: Pose = { ...m.pose, bg: mixM(mixM(coucou(T, 0, 0.6 + 0.4 * w), LAISSE, n), [-0.4, 0.3, -1.5], g), bd: mixM([-0.35, 0.05, -1.4], LAISSE, n), torse: 0.05 + 0.1 * n, tete: [mel(vise[0], -2.2 * 0, g * 0.8), mel(vise[1], 0.24, n * (1 - g)), 0] };
      return I(m.p, mel(m.ry, m.ry - 0.35, lisse(z)), pose, F(n > 0.5 ? "bas" : "grand", n > 0.4 ? "triste" : "haut", n > 0.4 ? "ferme" : "sourire"), { mains: n < 0.3 ? "g" : "" });
    }
    case "couru": {
      // il saute par la fenêtre du rez-de-chaussée, atterrit dans la neige et file
      const k = borne((u + 0.12) / 0.62), x = mel(0.25, 1.2, k), z = mel(-0.35, 3.1, k), y = mel(0.95, YR, k) + 1.15 * Math.sin(PI * Math.min(1, k * 0.86 + 0.14)) * (1 - k), sol = k >= 1, q = borne((u - 0.5) / 0.4);
      const p: V3 = sol ? [mel(1.2, 2.3, q * q), YR, mel(3.1, 4.3, q * q)] : [x, Math.max(y, YR), z], ry = 0.55, a = Math.sin(T * 12);
      const vol: Pose = { y: 0, torse: 0.22, tete: [0, -0.1, 0], bg: [-2.3, 0.6, -0.4], bd: [0.7, 0.6, -0.9], jg: [-1.1, 0.05, 0.9], jd: [0.65, 0.05, 1.1], pg: 0.2, pd: 0.5 }, pli: Pose = { y: -0.2, torse: 0.5, tete: [0, -0.3, 0], bg: [0.6, 0.5, -0.6], bd: [-0.9, 0.5, -0.9], jg: [-1.0 + 0.5 * a * q, 0.05, 1.15 - 0.4 * q], jd: [-0.4 - 0.5 * a * q, 0.05, 1.15 - 0.5 * q], pg: 0, pd: 0 };
      return I(p, ry, sol ? pli : mixP(vol, pli, k01(k, 0.75, 1)), F("grand", "colere", "force"), { ouv: 1, vent: 0.7, mains: "gd", etat: { enLair: true, saisit: ["mur", "appui", "façade", "cadre"], apparait: ap || (sol && u < 0.56) } });
    }
    case "chaussettes": { const m = courseIlyan(d, T); return I(m.p, m.ry, { ...m.pose, torse: (m.pose.torse ?? 0) + 0.14, tete: [-0.2, -0.12, 0] }, F("grand", "inquiet", "o"), { ouv: 1, vent: 0.75, etat: { glisse: true } }); }
    case "effet": {
      const m = courseIlyan(d, T), w = k01(T, e.vague + 0.1, e.vague + 0.55); // il se protège du bras, ébloui, sans s'arrêter
      return I(m.p, m.ry, { ...m.pose, torse: mel((m.pose.torse ?? 0) + 0.12, -0.12, w), bg: mixM(m.pose.bg, [-1.9, 0.75, -0.9], w), bd: mixM(m.pose.bd, [-0.6, 0.9, -0.5], w), tete: [mel(-0.2, -0.3, w), -0.14, 0.1 * w] }, F(w > 0.5 ? "plisse" : "grand", "haut", "o"), { ouv: 2, vent: 0.9, mains: "gd", trempe: 1, etat: { glisse: true, enLair: true } });
    }
    case "monte": {
      const z = u < 0.12 ? mel(0.55, -0.55, u / 0.12 * 0.35) : mel(0.165, -1.95, lisse((u - 0.12) / 0.85)), x = RT.stop - 1.45, y = mel(solPorte(z + 0.22), solPorte(z - 0.22), 0.5), a = Math.sin(u * 7.4), ry = PI + 0.0, p: V3 = [x, y, z];
      return I(p, ry, { y: -0.05, torse: 0.2, tete: [0.25, -0.18, 0], bg: [-1.4 + 0.3 * a, 0.12, -0.5], bd: [0.3 * a, 0.1, -0.6], jg: [-0.55 - 0.5 * a, 0.03, 0.55 + 0.5 * a], jd: [-0.05 + 0.5 * a, 0.03, 0.35 - 0.3 * a], pg: 0, pd: 0 }, F("grand", "inquiet", "o"), { trempe: 1, vent: 0.1, etat: { enLair: true, saisit: ["marche", "plancher"] } });
    }
    case "dame": {
      const p = DEBOUT, tr1 = 0.018 * Math.sin(T * 34), k = k01(T, e.oh - 0.35, e.oh), ry = mel(0.95, 0.7, k);
      return I(p, ry, tient(T, p, ry, EI, { torse: 0.12 + tr1, bg: [-0.75, -0.16, -1.75 + tr1], bd: [-0.75, -0.16, -1.75 - tr1], tete: [mel(0.35 * Math.sin(u * 1.5), -0.25, k), 0.05, tr1] }, 0, 0.7), F("grand", "inquiet", k > 0.5 ? "o" : "triste", [-0.3 * k, 0]), { trempe: 1, ouv: 0 });
    }
    case "cestoi": { const p: V3 = [0.7, 0, 3.28], ry = -0.6, k = k01(T, e.nom, e.nom + 0.3); return I(p, ry, tient(T, p, ry, EI, { torse: -0.05 * k, bg: [-0.7, -0.14, -1.7], bd: mixM([-0.7, -0.14, -1.7], [-1.0, 0.25, -1.65], k), tete: [0.0, -0.05, 0] }, 0, 0.5), F("grand", "haut", "o"), { trempe: 1, ouv: 1 }); }
    case "gars": {
      const p: V3 = [-0.38, 0, 3.1], k = k01(T, e.but, e.but + 0.35), n = k01(T, e.but + 0.55, e.but + 0.95), ry = mel(PI - 0.9, PI + 0.12, k01(T, e.but - 0.2, e.but + 0.3));
      return I(p, ry, tient(T, p, ry, EI, { torse: 0.08 * k, bg: mixM([-0.5, 0.1, -1.3], [-1.95, -0.1, -2.05], n), bd: mixM(LAISSE, [-0.2, 0.6, -0.6], k), tete: [0, 0.1 * k, 0.06 * Math.sin(T * 2)] }), F(k < 0.5 ? "grand" : "normal", k < 0.5 ? "haut" : "inquiet", k < 0.5 ? "o" : "pince", [0, 0], k < 0.5 ? [] : ["joues"]), { trempe: 1 });
    }
    case "maths": { const p: V3 = [0.12, 0, 3.7], k = k01(T, e.nous, e.nous + 0.3), ry = mel(0.75, 1.35, k); return I(p, ry, tient(T, p, ry, EI, { bg: [-0.2, 0.15, -0.4], bd: mixM(LAISSE, [-2.35, 0.35, -2.1], k01(T, e.maths, e.maths + 0.35)), tete: [0, 0.06, 0.12 * k] }), F("grand", "inquiet", k > 0.5 ? "pince" : "triste", [0, 0], ["joues"]), { trempe: 1 }); }
    case "prenom": { const p: V3 = [0.0, 0, 3.4], ry = PI + 0.5 * Math.sin(u * 2.0) - 0.1; return I(p, ry, tient(T, p, ry, EI, { bg: [-0.3, 0.75, -0.4], bd: [-0.3, 0.75, -0.4], tete: [0.4 * Math.sin(u * 2.4), -0.42, 0] }), F("grand", "haut", "sourire"), { trempe: 1 }); }
    case "retro": { const p: V3 = [0.62, 0, 3.05], ry = -0.72, k = k01(T, e.honte - 0.1, e.honte + 0.4); return I(p, ry, tient(T, p, ry, EI, { torse: 0.1, tete: [mel(-0.35, -0.05, k), mel(0.0, 0.24, k), 0], bg: [-0.35, 0.05, -1.1], bd: [-0.35, 0.05, -1.1] }), F(k > 0.5 ? "bas" : "grand", "triste", "ferme", [0, 0.2 * k], [], k > 0.6 ? 1 : 0), { trempe: 1 }); }
    case "assis": case "ligne": {
      const pa: V3 = [0.62, 0, 3.05], pb: V3 = [STRAP[0] - 0.08, 0, 3.12], ps: V3 = [STRAP[0], 0, STRAP[2] + 0.4 - 0.25 * EI], as = assisSur(T, 0.46, EI, 0, { bg: [-0.62, -0.05, -0.75], bd: [-0.62, -0.05, -0.75] });
      if (pl === "ligne") { const k = 0.5 + 0.5 * Math.sin(u * 1.6); return I(ps, PI, { ...as, tete: [-0.42 * k, -0.02, 0.04], bg: [-0.8, -0.1, -0.95] }, F("normal", "doux", "sourire", [-0.3 * k, 0]), { trempe: 0, posture: "assis", etat: { enLair: true, saisit: ["siège", "dossier"] } }); }
      const m = pas(T, pa, pb, PI - 0.5, PI, c - 0.1, e.assis + 0.15, EI, {}, 0, 3), k = lisse((T - e.assis - 0.1) / 0.45); // il recule sur le strapontin et s'assoit
      const p = mv(m.p, ps, k), pose = mixP(m.pose, { ...as, tete: [mel(0, -0.6, k01(T, e.pose + 0.2, e.pose + 0.6)), 0, 0] }, k); return I(p, m.ry, pose, F("normal", k > 0.8 ? "doux" : "triste", k > 0.8 ? "sourire" : "ferme", [k > 0.8 ? -0.4 : 0, 0]), { trempe: 1, posture: k > 0.5 ? "assis" : "debout", etat: { enLair: k > 0.02, recule: true, saisit: ["siège", "dossier", "pied de siège"] } });
    }
    case "encore": { const m = pas(T, [0.05, 0, -2.45], [0.05, 0, -1.7], 0.02, 0.02, c + 0.2, c + 0.95, EI, {}, 0, 2), w = k01(T, c + 0.9, c + 1.3); return I(m.p, m.ry, { ...m.pose, bg: mixM(m.pose.bg, coucou(T, 0), w), tete: [0, -0.08, 0] }, F("joie", "haut", "rire"), { mains: w > 0.4 ? "g" : "" }); }
    case "tous": { const p: V3 = [0.05, 0, -1.75], b = 0.13 * Math.abs(Math.sin(u * 7)), P: V3 = [p[0], b, p[2]], ry = 0.02; return I(P, ry, tient(T, P, ry, EI, { bg: coucou(T, 0, 1.06), bd: coucou(T, 1.6, 1.06), tete: [0, -0.1, 0] }), F("joie", "haut", "rire"), { mains: "gd", etat: { enLair: true } }); }
    case "question": {
      const m = pas(T, [0.55, 0, -1.75], [0.55, 0, -1.95], 0.1, PI - 0.12, e.toi - 0.35, e.toi + 0.55, EI, {}, 0, 3), w = k01(T, e.toi - 0.4, e.toi), g = k01(T, e.recule, e.recule + 0.7);
      return I(m.p, m.ry, { ...m.pose, bg: mixM(coucou(T, 0), mixM(LAISSE, [-0.95, -0.12, -1.95], g), w), bd: mixM(m.pose.bd, LAISSE, w), tete: [0, 0.02, 0.05 * Math.sin(T * 1.3)] }, F("normal", "doux", "sourire"), { ouv: 0, mains: w < 0.4 ? "g" : "" });
    }
    default: return null;
  }
}
// ------------------------------------------------------------------ Tous les acteurs
function dehors(d: Donnees, T: number, pl: Plan): ActeurM[] {
  const e = E(d), A: ActeurM[] = [], b = bus(d, T), u = T - e.c(pl), ap = u < 0.04;
  // papa au volant, vu par le pare-brise
  if (b.vis && pl !== "mains") {
    if (pl === "museau" || pl === "arret" || pl === "douze") { const k = fen(T, e.essuie - 0.15, e.essuie + 0.05, e.essuie + 0.45, e.essuie + 0.6), w = k01(T, e.essuie + 0.65, e.essuie + 0.9), x = Math.sin((T - e.essuie) * 13), a = auVolant(T, b.M, b.ry, w > 0.4 ? FP.joie : FP.doux, { apparait: ap }); a.pose.bd = mixM(mixM(a.pose.bd, [-1.75, 0.25 + 0.4 * x, -0.25], k), coucou(T), w); a.sq = squelette(a.p, a.ry, a.pose, 1); a.plus = gants("d"); a.ouv = 0; A.push(a); }
    else if (pl === "honte") { const k = 1 - k01(T, e.baisse, e.baisse + 1.0); A.push(auVolant(T, b.M, b.ry, k > 0.55 ? FP.doux : FP.triste, { geste: "baisse", k: 1, tete: [0, mel(0.32, 0, k), 0], apparait: ap })); const a = A[A.length - 1]; a.pose.bd = mixM([-0.62, 0.05, -0.75], coucou(T * 0.4 + 2, 0, 0.94), lisse(k)); a.sq = squelette(a.p, a.ry, a.pose, 1); }
    else if (pl === "crie") A.push(auVolant(T, b.M, b.ry, T > e.cri + 0.2 ? FP.choc : FP.joie, { geste: "coucou", k: 1, apparait: ap }));
    else if (pl === "passe" || pl === "lendemain") A.push(auVolant(T, b.M, b.ry, FP.triste, { apparait: true, tete: [0.5 * k01(T, e.ralenti, e.ralenti + 0.4) * (1 - k01(T, e.accel, e.accel + 0.4)), 0.05, 0] }));
    else if (pl !== "couru") A.push(auVolant(T, b.M, b.ry, FP.joie, { geste: ["face", "gare"].includes(pl) ? undefined : "coucou", k: 1, apparait: ap || ["gare", "potes", "repart"].includes(pl) }));
  }
  if (pl === "mains") { // debout contre le pare-brise : sa main gantée face à celle d'Ilyan
    const p = pt(b.M, [-0.3, 0, 1.02]), ry = PI, w = k01(T, e.coucou - 0.1, e.coucou + 0.2), k = k01(T, e.main - 0.35, e.main), q = saisir(p, ry, 1, tient(T, p, ry, 1, { tete: [0.1, 0.12, 0.05 * Math.sin(T * 2.2)] }), { d: [0.98, 1.98, b.nez[2] + 0.24] }, k);
    A.push(acteur("papa", p, ry, 1, { ...q, bd: mixM(q.bd, coucou(T, 0.6, 0.9), w) }, PAPA, w > 0.4 ? FP.joie : FP.doux, { ouv: w > 0.4 ? 1 : 0, plus: gants("d"), etat: { apparait: ap, saisit: ["pare-brise", "nez du bus"] } }));
  }
  if (["encore", "tous", "question"].includes(pl)) A.push(...foule(T, b.M, b.ry, pl === "encore" ? k01(T, e.c("encore") + 1.0, e.c("encore") + 1.7) : 1));
  else if (b.vis && ["face", "museau", "arret", "douze", "repart"].includes(pl)) A.push(...tousAssis(T, [], b.M, b.ry, (id, i) => (pl === "douze" && id !== "etud" ? { tete: [0.8 * (PASS[id].c > 0 ? -1 : 0.2), 0, 0], bd: PASS[id].c > 0 && i % 2 ? salut(T, i) : undefined } : {})));
  // les trois copains
  if (["potes", "rire", "crie", "honte"].includes(pl)) A.push(...copains(d, T, pl));
  if (pl === "tous" || pl === "encore") {
    ([[1.38, -2.75, 0], [-1.22, -2.6, 1], [-2.05, -3.3, 2]] as Array<[number, number, number]>).forEach(([x, z, i]) => { const k = pl === "tous" ? 1 : k01(T, e.c("encore") + 1.1 + 0.15 * i, e.c("encore") + 1.5 + 0.15 * i), y = 0.1 * Math.abs(Math.sin(T * 6.5 + i)) * k, p: V3 = [x, y, z], ry = x > 0 ? -0.2 : 0.2; A.push(acteur(`pote${i}`, p, ry, 0.8, tient(T, p, ry, 0.8, { bg: mixM(LAISSE, salut(T, i), k), bd: mixM(LAISSE, salut(T, i + 2), k) }, i), POTES[i], F("joie", "haut", "rire"), { ouv: 1, figurant: true, plus: mains(k > 0.4 ? "gd" : "", POTES[i].peau), etat: { enLair: true, fond: true } })); });
  }
  // le voisin en robe de chambre : devant chez lui, puis au mètre ruban le long des douze mètres
  if (pl === "arret") { const p: V3 = [8.5, YR, 5.4], jure = k01(T, t(d, 1, 3), t(d, 1, 3) + 0.35), ry = mel(-1.75, -0.35, jure); A.push(acteur("voisin", p, ry, 1, tient(T, p, ry, 1, { bg: mixM([-0.5, 0.2, -1.3], [-0.6, 0.85, -1.2], jure), bd: mixM([-2.5, 0.35, -2.0 + 0.1 * Math.sin(T * 7)], [-0.6, 0.85, -1.2], jure), tete: [0.15 * Math.sin(T * 2), -0.06, 0] }), VOISIN, F("grand", "haut", jure > 0.4 ? "pince" : "o", [0, 0], ["moustache"]), { ouv: 1, etat: { apparait: ap }, plus: mains("gd", VOISIN.peau) })); }
  if (pl === "douze") { const m = voisinMarche(d, T); A.push(acteur("voisin", m.p, m.ry, 1, { ...m.pose, bd: [0.5, 0.42, -0.25], tete: [-0.55, -0.02, 0.05 * Math.sin(T * 5)] }, VOISIN, F("grand", "haut", "pince", [0, 0], ["moustache"]), { etat: { apparait: ap }, plus: (L, sq) => { const M = paume(sq, "d"); cy(L, [0, 0, 0.05], [0.36, 0.16, 0.36], "#F2C040", "lisse", [PI / 2, 0, 0], M, undefined, N); } })); }
  return A;
}
const MARCHE = (d: Donnees) => { const e = E(d); return trajet([[3.75, 19.2], [3.75, 6.4]], e.c("douze") - 0.9, 4.1, { ry0: PI, ryFin: PI + 0.35 }); };
export const voisinMarche = (d: Donnees, T: number) => suit(MARCHE(d), T, 1, () => YR, { amp: 1.1 });
function copains(d: Donnees, T: number, pl: Plan): ActeurM[] {
  const e = E(d), u = T - e.c(pl), vu = k01(T, e.arrive - 0.05, e.arrive + 0.25), r = pl === "potes" ? 0 : pl === "honte" ? 0.7 : 1, h = HL + 0.14, xb = LIT[0] - 0.98 + 0.34;
  return (pl === "potes" ? [[-3.85, 0], [-5.4, 1]] : [[-4.35, 0], [-6.0, 1]]).map(([z, i]) => { // au bord du lit, pliés de rire
    const p: V3 = [xb, 0, z], s = Math.sin(T * 13 + i * 2) * r, ry = -PI / 2 + (pl === "potes" ? 0.25 - 0.3 * vu * i : pl === "rire" ? 0.42 : 0.3), as = assisSur(T, h, 0.8, i), rire: Partial<Pose> = i ? { torse: -0.2 + 0.07 * s, tete: [0.1, -0.26 + 0.06 * s, 0.1], bg: [-0.75, 0.1, -1.55], bd: [-0.75, 0.1, -1.55] } : { torse: 0.3 + 0.08 * s, tete: [0.0, -0.12 + 0.06 * s, 0.12 * Math.sin(T * 3)], bg: [-0.5, 0.0, -1.6], bd: [-1.0 - 0.35 * Math.abs(s), 0.2, -0.75] };
    const attend: Partial<Pose> = { tete: [mel(-0.2, 0.75, vu), mel(0.05, -0.1, vu), 0], bg: mixM([-0.6, 0, -0.8], [-1.0, 0.4, -0.7], vu), bd: [-0.6, 0, -0.8] };
    return acteur(`pote${i}`, p, ry, 0.8, { ...as, ...(pl === "potes" ? attend : rire) } as Pose, POTES[i], pl === "potes" ? (vu > 0.5 ? F("grand", "haut", "o") : F("normal", "plat", "sourire")) : F("joie", "haut", "rire", [0, 0], []), { ouv: pl === "potes" ? (vu > 0.5 ? 2 : 0) : ((Math.sin(T * 13 + i) > 0 ? 2 : 1) as Bm), posture: "assis", figurant: true, etat: { enLair: true, saisit: ["lit"], fond: true, apparait: u < 0.04 } });
  }).concat([(() => { // la troisième, debout, qui se tient les côtes
    const p: V3 = pl === "potes" ? [0.35, 0, -1.45] : pl === "rire" ? [0.35, 0, -5.9] : pl === "honte" ? [-1.62, 0, -3.15] : [-1.4, 0, -3.1], s = Math.sin(T * 12.4) * r, ry = pl === "potes" ? mel(PI - 0.3, PI + 0.7, 0) : pl === "rire" ? -0.12 : 0.25;
    return acteur("pote2", p, ry, 0.8, tient(T, p, ry, 0.8, pl === "potes" ? { tete: [mel(0, 0.6, vu), 0, 0], bg: mixM([-0.3, 0.1, -1.2], [-2.0, 0.6, -1.4], vu), bd: mixM([-0.3, 0.1, -1.2], [-2.0, 0.6, -1.4], vu) } : { torse: 0.28 + 0.09 * s, tete: [0, -0.1 + 0.05 * s, 0], bg: [-0.55, -0.1, -1.65], bd: [-0.55, -0.1, -1.65] }, 5), POTES[2], pl === "potes" ? (vu > 0.5 ? F("grand", "haut", "o") : F("normal", "plat", "sourire")) : F("joie", "haut", "rire"), { ouv: pl === "potes" ? (vu > 0.5 ? 2 : 0) : ((s > 0 ? 2 : 1) as Bm), figurant: true, etat: { fond: true, apparait: u < 0.04 } });
  })()]);
}
/** Maison en coupe : papa dort (matin, à gauche) ; Ilyan se lève et file à gauche, puis rentre à droite, le lit est vide. */
function enCoupe(d: Donnees, T: number): ActeurM[] {
  const e = E(d), c = e.c("leve"), xg = -(CP.l / 2 + 0.1), xd = CP.l / 2 + 0.1, A: ActeurM[] = [], y = CP.hl + 0.02 + 0.27, resp = 0.012 * Math.sin(T * 1.9);
  A.push(acteur("papa", [xg + 1.18, y, CP.lit[2] + 0.05], PI / 2, 1, { y: -0.95 + 0.95, torse: 0, tete: [-0.95 + 0.05 * Math.sin(T * 0.9), 0, 0], bg: [0, 0.12, -0.1], bd: [-0.25, 0.1, -1.35], jg: [0, 0.03, 0.05], jd: [0, 0.03, 0.05], pg: 0, pd: 0 }, { ...PAPA, tenue: "pyjama", haut: "#7FA8D8", c2: "#F6F0E2", bas: "#7FA8D8", pied: "#F6F0E2" }, F("ferme", "doux", "doux", [0, 0], MOUST), { rx: -PI / 2, ouv: Math.sin(T * 1.9) > 0.2 ? 1 : 0, posture: "couche", etat: { enLair: true, saisit: ["lit", "tete de lit"], touche: ["ilyan"], apparait: T - c < 0.04 }, plus: (L, sq) => { const M = tr(sq.bassin, [0, -0.05, 0.3 + resp]); bx(L, [0, 0.22, 0.02], [1.6, 1.5, 0.2], "#3E5AA8", "tissu", undefined, M, undefined, N); bx(L, [0, -0.85, -0.02], [1.6, 0.9, 0.24], "#3E5AA8", "tissu", undefined, M, undefined, N); bx(L, [0, 1.0, 0.03], [1.62, 0.2, 0.22], "#F6F1E4", "tissu", undefined, M, undefined, N); for (const s of [-1, 1]) bx(L, [s * 0.8, -0.1, -0.25], [0.12, 2.3, 0.6], "#34508F", "tissu", undefined, M, undefined, N); } }));
  const sac: Style = { ...ILYAN, acc: ["sac"], c3: "#2FA08F" }, rentre = t(d, 2, 13) - 0.55;
  const Ts = e.part - 0.53; // la caméra est entre les deux pièces
  if (T < Ts) { const j = trajet([[xg + 1.55, -0.95], [xg + 0.62, -0.95]], c - 0.25, 1.1, { ry0: -PI / 2 }), m = suit(j, T, EI, () => 0, { amp: 0.4 }); A.push(acteur("ilyan", m.p, m.ry, EI, { ...m.pose, torse: 0.1, tete: [1.0 * fen(T, c + 0.1, c + 0.4, c + 1.0, c + 1.3), 0.02, 0], bg: [-0.7, 0.5, -1.2], bd: [-0.7, 0.5, -1.2] }, sac, F("normal", "doux", "pince", [0.4, 0]), { plus: habitIlyan({}), etat: { apparait: T - c < 0.04 } })); }
  else { const j = trajet([[xd + 2.75, -0.95], [xd + 0.35, -1.05]], rentre, 2.6, { ry0: -PI / 2, ryFin: -0.3 }), m = suit(j, T, EI, () => 0, { amp: 0.7 }), k = k01(T, t(d, 2, 17), t(d, 2, 17) + 0.5), l = fen(T, t(d, 2, 15) - 0.1, t(d, 2, 15) + 0.25, t(d, 2, 17), t(d, 2, 17) + 0.4); A.push(acteur("ilyan-soir", m.p, m.ry, EI, { ...m.pose, torse: 0.05 + 0.1 * k, tete: [-1.1 * l, 0.24 * k, 0] }, sac, F(k > 0.5 ? "bas" : "normal", "triste", "ferme", [-0.4 * l, 0.1]), { plus: habitIlyan({}), etat: { apparait: T - Ts < 0.04 } })); }
  return A;
}
function dansBus(d: Donnees, T: number, pl: Plan): ActeurM[] {
  const e = E(d), u = T - e.c(pl), ap = u < 0.04, A: ActeurM[] = [];
  const vers = (id: string, cible: V3, ech: number): [number, number, number] => regarde(placeDe(PASS[id]), PI, ech, cible, 1, 1.0);
  if (pl === "pere") { const w = fen(T, e.c(pl) + 0.55, e.c(pl) + 0.85, e.c(pl) + 1.5, e.c(pl) + 1.8), a = auVolant(T, null, 0, w > 0.4 ? FP.joie : FP.doux, { apparait: ap, tourne: 0.3 * Math.sin(u * 2.4) }); a.pose.bd = mixM(a.pose.bd, [-2.2, 0.55, -0.75 + 0.2 * Math.sin(T * 9)], w); a.pose.tete = [0.12 * Math.sin(u * 1.5), 0, 0.1 * w]; a.sq = squelette(a.p, a.ry, a.pose, 1); return [a, ...tousAssis(T, [])]; }
  if (pl === "dame" || pl === "cestoi" || pl === "gars" || pl === "maths") {
    // la dame se lève et s'approche, ravie
    const q = PASS.dame, lev = k01(T, e.oh - 0.75, e.oh - 0.15), s0 = placeDe(q), but: V3 = [-0.72, 0, 5.05], P = pl === "dame" ? mv(s0, but, lev) : pl === "gars" ? ([-0.2, 0, 6.6] as V3) : but, ravi = k01(T, e.oh - 0.1, e.oh + 0.2), parle: Bm = pl === "maths" ? dit(d, T, 8, 10, 16) : dit(d, T, 7, 13, 18);
    const ry = pl === "dame" ? mel(PI - 0.35, PI - 0.75, lev) : pl === "cestoi" ? PI - 0.42 : pl === "maths" ? PI - 0.95 : PI + 0.3, m = k01(T, e.maths - 0.3, e.maths + 0.1), bat = 0.12 * Math.sin(T * 8);
    const bras: Partial<Pose> = pl === "maths" ? { bg: mixM([-0.4, 0.5, -1.5], [-0.35, 0.72, -1.55], m), bd: mixM([-0.9, 0.2, -1.4], [-1.35 + bat, 0.25, -0.9], m), torse: 0.1 } : pl === "gars" ? { bg: [-1.2, -0.1, -1.7], bd: [-1.2, -0.1, -1.7], torse: 0.04 } : { bg: mixM([-0.55, 0, -0.95], [-1.55, 0.55 + bat, -0.7], ravi), bd: mixM([-0.55, 0, -0.95], [-1.55, 0.55 - bat, -0.7], ravi), torse: 0.18 * ravi };
    const as = assisSur(T, ASS, q.ech, 0, { bg: [-0.55, 0, -0.95], bd: [-0.55, 0, -0.95] }), deb = tient(T, P, ry, q.ech, { ...bras, tete: [0, 0.12, 0.05 * Math.sin(T * 4)] }), pose = pl === "dame" ? mixP({ ...as, tete: [-0.3, 0.05, 0] }, deb, lev) : deb;
    const face = pl === "maths" ? F("plisse", m > 0.5 ? "haut" : "doux", "sourire", [0, 0], ["rides"]) : ravi > 0.4 || pl === "gars" ? F("joie", "haut", "sourire", [0, 0], ["rides", "joues"]) : F("normal", "doux", "ferme", [0, 0], ["rides"]);
    A.push(acteur("dame", P, ry, q.ech, pose, DAME, face, { ouv: parle, posture: lev < 0.5 && pl === "dame" ? "assis" : "debout", plus: (L, sq) => { mains("gd", DAME.peau)(L, sq, T); cabas(L, tr(null, [-1.62, ASS, RANGS[0] + 0.02], [0, 0.3, 0], 0.9)); }, etat: { apparait: ap, enLair: pl === "dame" && lev < 1, recule: true, saisit: ["siège", "dossier", "pied de siège"], touche: ["ilyan"] } }));
    // le gars se penche dans l'allée et rejoue le but
    if (pl === "gars" || pl === "maths") { const g = PASS.gars, p: V3 = pl === "gars" ? [0.52, 0, 4.85] : [0.12, 0, 7.35], k = k01(T, e.but - 0.1, e.but + 0.12) * (1 - k01(T, e.but + 0.5, e.but + 0.8)), l = k01(T, e.eh, e.eh + 0.2), ryg = PI + (pl === "maths" ? 0.25 : 0.05), po = tient(T, p, ryg, g.ech, { torse: pl === "maths" ? 0.2 + 0.06 * Math.sin(T * 12) : 0.06 - 0.12 * k, bd: pl === "maths" ? [-0.6, 0, -1.6] : mixM([-0.5, 0.2, -1.0], [-1.65, 0.12 + 0.05 * Math.sin(T * 9), -0.2], l), bg: pl === "maths" ? [-0.6, 0, -1.6] : mixM([-0.5, 0.2, -1.0], [-2.3, 0.75, -0.5], k), tete: [0, 0.05, 0.08 * Math.sin(T * 5)] }); if (k > 0) { po.jd = mixM(po.jd, [-1.15, 0.05, 0.25], k); po.pd = 0; } A.push(acteur("gars", p, ryg, g.ech, po, GARS, F(pl === "maths" ? "joie" : "grand", "haut", "rire", [0, 0], ["barbe"]), { ouv: pl === "gars" ? dit(d, T, 8, 0, 9) : 1, figurant: pl === "maths", etat: { apparait: ap }, plus: mains(pl === "gars" ? "gd" : "", GARS.peau) })); }
    const cible: V3 = [0, 1.8, 3.4], rit = pl === "gars" ? k01(T, e.but, e.but + 0.4) : pl === "maths" ? 1 : 0;
    A.push(...tousAssis(T, pl === "gars" || pl === "maths" ? ["dame", "gars"] : ["dame"], null, 0, (id, i) => { const k = pl === "dame" ? k01(T, e.oh + 0.1, e.oh + 0.5) : pl === "cestoi" ? k01(T, e.nom - 0.1, e.nom + 0.2 + 0.05 * i) : 1; const h = vers(id, cible, 0.95); return { tete: id === "etud" && k < 0.6 ? undefined : mv([0.1, 0.05, 0], [h[0], h[1], 0.06 * Math.sin(T * 5 + i) * rit], k) as [number, number, number], face: k > 0.5 ? F(rit > 0.5 ? "joie" : "grand", "haut", rit > 0.5 ? "rire" : "sourire", [0, 0], PASS[id].face.traits ?? []) : undefined, ouv: rit > 0.5 ? ((Math.sin(T * 11 + i * 2) > 0 ? 1 : 0) as Bm) : 0 }; }));
    const pa = auVolant(T, null, 0, FP.doux, { apparait: ap, tete: [0.25, 0, 0] }); if (pl !== "gars") A.push({ ...pa, figurant: true, etat: { ...pa.etat, fond: true } });
    return A;
  }
  if (pl === "prenom") { const pa = auVolant(T, null, 0, FP.joie, { apparait: ap, ouv: 1, tete: [0.5 + 0.2 * Math.sin(T * 2), 0, 0] }); return [pa, ...tousAssis(T, [], null, 0, (id, i) => { const k = k01(u, 0.05 + 0.08 * i, 0.4 + 0.08 * i), h = vers(id, [0, 1.6, 3.2], 0.95); return { tete: mv([0, 0.05, 0], [h[0] * 0.6, -0.42, 0.08 * Math.sin(T * 6 + i)], k) as [number, number, number], face: F("joie", "haut", "rire", [0, 0], PASS[id].face.traits ?? []), ouv: (Math.sin(T * 9 + i * 1.7) > -0.2 ? 1 : 0) as Bm, bd: mixM([-0.55, 0, -0.95], salut(T, i), k), plus: (L, sq, T2) => { ouvre(L, sq, "d", PASS[id].st.peau); if (id === "poiss") poisson(L, pt(paume(sq, "g"), [0, 0.02, 0.06]), T2, 0.9); } }; })]; }
  if (pl === "feu") { // au feu rouge, papa raconte avec ses deux mains
    const p: V3 = [0.02, 0, 2.28], k1 = k01(u, 0.1, 0.4), haut = fen(u, 0.15, 0.45, 1.0, 1.25), shoot = fen(u, 1.05, 1.3, 1.6, 1.8), coeur = k01(T, e.moi - 0.75, e.moi - 0.35), b = Math.sin(T * 7) * 0.12;
    const pose = tient(T, p, 0.06, 1, { torse: 0.08 * k1 + 0.02 * b, tete: [0.28 * Math.sin(T * 2.1), 0.03, 0.06 * Math.sin(T * 3.3)], bg: mixM(mixM(mixM([-0.7, 0.4, -1.0 + b], [-0.95, 0.65, -0.55], haut), [-1.9, 0.7 + b, -0.6], shoot), [-0.85, -0.12, -1.9], coeur), bd: mixM(mixM(mixM([-0.7, 0.4, -1.0 - b], [-0.7, 0.5, -1.0 - b], haut), [-1.9, 0.7 - b, -0.6], shoot), [-0.75, 0.55, -1.0 + b], coeur) }, 0.2);
    return [acteur("papa", p, 0.06, 1, pose, PAPA, F(coeur > 0.5 ? "normal" : "joie", "haut", "rire", [0, 0], MOUST), { ouv: bavarde(T, e.c("feu"), e.c("photos"), 3), plus: gants("gd"), etat: { apparait: ap, saisit: ["cloison"] } }), ...tousAssis(T, ["etud", "gars"], null, 0, (id, i) => ({ tete: [(PASS[id].c > 0 ? 0.3 : -0.3) + 0.08 * Math.sin(T * 3 + i), 0.02 * Math.sin(T * 6 + i), 0.08 * Math.sin(T * 2 + i)] }))];
  }
  if (pl === "photos") { // le gant redresse la photo du milieu
    const p: V3 = [1.22, 0, 1.36], k = fen(u, 0.05, 0.4, 1.05, 1.4), base = tient(T, p, PI + 0.12, 1, { torse: 0.1, tete: [0.25, 0.3, 0], bd: [-0.4, 0.25, -0.6] }), q = saisir(p, PI + 0.12, 1, base, { g: [0.78, 1.46 + 0.03 * Math.sin(T * 6), 0.42] }, 0.55 + 0.45 * k);
    return [acteur("papa", p, PI + 0.12, 1, q, PAPA, FP.doux, { plus: gants(""), etat: { apparait: ap, saisit: ["tableau de bord", "pare-brise", "nez du bus"] } })];
  }
  if (pl === "retro") return [auVolant(T, null, 0, FP.parle, { apparait: ap, ouv: dit(d, T, 10, 0, 4), tete: [0.2, -0.06, 0] }), ...tousAssis(T, ["dame", "gars"], null, 0, () => ({}))];
  if (pl === "assis" || pl === "ligne") { const l = pl === "ligne", k = l ? 0.5 + 0.5 * Math.sin(u * 1.6 + 1) : k01(T, e.pose + 0.1, e.pose + 0.5); return [auVolant(T, null, 0, FP.doux, { apparait: ap && !l, tete: [0.4 * k, 0, 0.03] }), ...tousAssis(T, l ? [] : [], null, 0, (id, i) => ({ face: id === "etud" ? undefined : F("normal", "doux", "sourire", [0, 0], PASS[id].face.traits ?? []), tete: id === "etud" ? undefined : [0.2 * Math.sin(T * 0.8 + i), 0.03, 0] }))]; }
  return A;
}
export function acteurs(d: Donnees, T: number): ActeurM[] {
  if (horsGrille(T)) return pose200(d, T);
  const pl = H.seg(d, T), ou = lieu(d, T), i = ilyan(d, T, pl), A = i ? [i] : [];
  if (ou === "coupe") return enCoupe(d, T);
  if (ou === "route") {
    const e = E(d), r = busRoute(d, T); // le bus de la route : papa au volant, les passagers aux vitres
    A.push({ ...auVolant(T, r.M, -PI / 2, pl === "monte" ? FP.choc : FP.triste, { ouv: pl === "monte" ? 1 : 0, tete: pl === "monte" ? [-1.0 * k01(T, e.c("monte") + 0.15, e.c("monte") + 0.4), -0.05, 0] : [0, 0, 0], apparait: true }) });
    A.push(...tousAssis(T, [], r.M, -PI / 2, (id) => ({ tete: pl === "monte" ? [-0.8, 0, 0] : id === "etud" ? undefined : [-0.4, 0, 0] })).map((a) => ({ ...a, etat: { ...a.etat, apparait: true } })));
    return A;
  }
  return ou === "chambre" ? [...A, ...dehors(d, T, pl)] : [...A, ...dansBus(d, T, pl)];
}
/** Scènes posées exprès pour les miniatures : T ≥ 200 (émotion), T ≥ 300 (tout le bus tourné vers nous). */
function pose200(d: Donnees, T: number): ActeurM[] {
  if (T < 300) { const p: V3 = [0.62, 0, -2.5], ry = PI - 0.1, M = tr(null, [0, YB, NEZ]); return [acteur("ilyan", p, ry, EI, tient(1, p, ry, EI, { torse: -0.08, bg: [-2.2, 0.62, -1.35], bd: [-2.2, 0.62, -1.35], tete: [0, -0.02, 0.05] }), ILYAN, F("grand", "haut", "o"), { ouv: 2, plus: habitIlyan({ vent: 0.55, mains: "gd" }) }), auVolant(1, M, 0, FP.joie, { ouv: 1, geste: "coucou" }), ...tousAssis(1, [], M, 0)]; }
  const p: V3 = [0.42, 0, 4.9], ry = PI - 0.1, dp: V3 = [-0.5, 0, 5.75];
  return [acteur("ilyan", p, ry, EI, tient(1, p, ry, EI, { bg: [-0.9, 0.35, -1.75], bd: [-0.25, 0.75, -1.1], tete: [0, 0.02, 0.06] }), ILYAN, F("grand", "haut", "pince", [0, 0], ["joues"]), { plus: habitIlyan({ trempe: 1 }) }),
    acteur("dame", dp, PI + 0.1, 0.92, tient(1, dp, PI + 0.1, 0.92, { torse: 0.1, bg: [-1.5, 0.75, -0.8], bd: [-1.6, 0.6, -0.9], tete: [0, 0.02, -0.08] }), DAME, F("joie", "haut", "rire", [0, 0], ["rides", "joues"]), { ouv: 1, plus: mains("gd", DAME.peau) }),
    ...tousAssis(1, ["dame"], null, 0, (id, i) => ({ face: F("joie", "haut", "rire", [0, 0], PASS[id].face.traits ?? []), ouv: 1, tete: [PASS[id].c > 0 ? 0.12 : -0.12, -0.02, 0.05 * (i % 2 ? 1 : -1)], bd: salut(0.3 * i, i), plus: (L, sq, T2) => { ouvre(L, sq, "d", PASS[id].st.peau); if (id === "poiss") poisson(L, pt(paume(sq, "g"), [0, 0.02, 0.06]), T2, 0.9, 1); } }))];
}
