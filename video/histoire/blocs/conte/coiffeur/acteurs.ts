/** « Mon grand-père va chez le coiffeur tous les jours » (coiffeur-papi) — les gens, plan par plan : Papi très digne, Mireille très sérieuse, Nour et son casque. PUR. */
import { G, PI, debout, fen, k01, lisse, mel, pt, tr, type M4, type Mb, type Pose, type V3 } from "../fleurs/poses";
import { assisSur, flechit, mainDe, plante, regarde, respire, saisir, squelette, suit } from "../physique/mouvement";
import { F, acteur, paume, type ActeurM, type Face, type Style } from "../atelier/persos";
import { bx, cy, sp, type ListeO } from "../atelier/dessin";
import { ARBRE_N, CANAPE, ETAGE, VDX, VX } from "./lieux";
import { CHAISE, E, EM, EN, EP, ESC, FAUT, FAUT_F, FAUT_M, H, H_CH, H_ESC, H_PIED, H_SIEGE, H_TABLE, J_CHAISE, J_ENTRE, J_FIER, J_RUE, NOUR_VITRE, TABLE, TAB_M, VITRE_Z, lame, lieuDe, parle, type Donnees, type Plan } from "./histoire";
import { OR, balai, cape, casque, casqueCou, ciseaux, peigne, vers } from "./objets";

const PAPI: Style = { peau: "#D09A70", poil: "#F6F2EA", coupe: "chauve", iris: "#4A2C18", tenue: "costume", haut: "#D9A04E", bas: "#5A463C", pied: "#8A4526", c3: "#2468D8", acc: ["noeud"], semelle: "#2A1E18" };
const NOUR: Style = { peau: "#C08A5E", poil: "#1D1514", coupe: "boucles", iris: "#3A2214", tenue: "manteau", haut: "#2EA55C", bas: "#3C4A78", pied: "#F2B030", c2: "#F4EAD0", semelle: "#FFFFFF" };
const MIREILLE: Style = { peau: "#F2C8A6", poil: "#B24E28", coupe: "meche", iris: "#3E6A3A", tenue: "blouse", haut: "#F27FAC", bas: "#4E4668", pied: "#FFFFFF", c2: "#FFFFFF", c3: "#F2C040", acc: ["boucles"] };
const JEUNE: Style = { ...PAPI, poil: "#2A1A12", coupe: "meche", haut: "#F2B83A", bas: "#7A3A5A" };
const ELEVES: Style[] = [
  { peau: "#F2C8A6", poil: "#C8742A", coupe: "petard", tenue: "hoodie", haut: "#E8483A", bas: "#3A4A6A", pied: "#FFFFFF", iris: "#3A6A9A" },
  { peau: "#8A5636", poil: "#20140E", coupe: "tresses", tenue: "pull", haut: "#F2B830", bas: "#5A4A7A", pied: "#E8564A", c2: "#FFFFFF", c3: "#3AA8D8" },
  { peau: "#E8B48A", poil: "#4A2E1C", coupe: "degrade", tenue: "veste", haut: "#3A6AC8", bas: "#4A4A52", pied: "#F2C040", c2: "#FFFFFF", mhaut: "tissu" }];
const VOISINS: Style[] = [
  { peau: "#8A5636", poil: "#D8D4CC", coupe: "afro", tenue: "robe", haut: "#8E4AC8", bas: "#5A3A2A", pied: "#E8483A", c2: "#F2C040", acc: ["boucles"] },
  { peau: "#F2C8A6", poil: "#B8B4AC", coupe: "couronne", tenue: "salopette", haut: "#F2E2C0", bas: "#3A6AA8", pied: "#6A4A32", c2: "#F2E2C0" },
  { peau: "#E8B48A", poil: "#2A1C14", coupe: "carre", tenue: "pull", haut: "#3AA8A0", bas: "#4A3A5A", pied: "#F2B830", c2: "#FFFFFF", c3: "#F2E2C0" },
  { peau: "#D8A078", poil: "#6A4A32", coupe: "tonsure", tenue: "chemise", haut: "#E8564A", bas: "#4A5A6A", pied: "#3A2A20", c2: "#FFFFFF" }];
type Sqt = ReturnType<typeof squelette>;
type Ctx = { d: Donnees; T: number; e: ReturnType<typeof E>; p: Plan };
const h = (T: number, f: number, g = 0) => Math.sin(T * f + g);
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const mb = (a: Mb, b: Mb, k: number): Mb => [mel(a[0], b[0], k), mel(a[1] ?? 0, b[1] ?? 0, k), mel(a[2] ?? 0, b[2] ?? 0, k)];
const cligne = (T: number, g = 0): boolean => { const c = T / 3.1 + g; return (c - Math.floor(c)) * 3.1 < 0.12; };
const yeux = (T: number, f: Face, g: number): Face => (cligne(T, g) && ["normal", "grand", "bas", "haut"].includes(f.yeux) ? { ...f, yeux: "ferme" } : f);
const pieds = (p: V3, ry: number, e: number, q: Pose, plie = 0): Pose => (plie > 0.004 ? flechit(p, ry, e, q, plie) : plante(p, ry, e, q));

type O = Partial<ActeurM> & { rx?: number; blanc?: "cape" | "serviette"; vent?: number; style?: Style; crane?: boolean };
/** Papi : crâne arrondi qui brille à peine, pochette, moustache. */
function papi(c: Ctx, p: V3, ry: number, pose: Pose, face: Face, o: O = {}): ActeurM {
  const { blanc, vent = 0, style = PAPI, crane = true, ...r } = o;
  return acteur("papi", p, ry, EP, pose, style, yeux(c.T, { ...face, traits: ["moustache", "rides", ...(face.traits ?? [])] }, 0.2), { ...r, ouv: r.ouv ?? parle(c.d, c.T, "papi"), plus: (L, sq, T) => {
    if (crane) { sp(L, [0, 0.77, -0.01], [0.79, 0.24, 0.79], PAPI.peau, "peau", undefined, sq.tete); sp(L, [0.15, 0.872, 0.13], [0.2, 0.025, 0.12], "#F4D8BC", "lisse", [0.08, 0.3, 0], sq.tete); }
    if (!blanc) { bx(L, [0.27, 0.72, 0.275], [0.16, 0.09, 0.03], "#FFFFFF", "tissu", [0, 0, 0.1], sq.torse, undefined, false); for (const [G_, s] of [[sq.genouG, 1], [sq.genouD, -1]] as Array<[M4, number]>) bx(L, [0, -0.16, 0.208], [0.04, 0.34, 0.012], "#6E584C", "tissu", [0, 0, s * 0], G_, undefined, false); }
    else cape(L, sq.torse, sq.bassin, vent, blanc === "serviette");
    r.plus?.(L, sq, T); } });
}
type ON = O & { cas?: "oreilles" | "cou" | "non" };
function nour(c: Ctx, p: V3, ry: number, pose: Pose, face: Face, o: ON = {}): ActeurM {
  const { cas = "oreilles", blanc, vent, style = NOUR, crane, ...r } = o; void blanc; void vent; void crane;
  return acteur(r.id ?? "nour", p, ry, EN, pose, style, yeux(c.T, { ...face, traits: ["cils", ...(face.traits ?? [])] }, 0.61), { ...r, ouv: r.ouv ?? parle(c.d, c.T, "nour"), plus: (L, sq, T) => {
    if (cas === "oreilles") casque(L, sq.tete); if (cas === "cou") casqueCou(L, sq.torse);
    for (let i = 0; i < 3; i++) sp(L, [0.06, 0.72 - i * 0.24, 0.3], [0.075, 0.075, 0.04], "#F4EAD0", "lisse", undefined, sq.torse); r.plus?.(L, sq, T); } });
}
function mireille(c: Ctx, p: V3, ry: number, pose: Pose, face: Face, o: O = {}): ActeurM {
  const { blanc, vent, style = MIREILLE, crane, ...r } = o; void blanc; void vent; void crane;
  return acteur(r.id ?? "mireille", p, ry, EM, pose, style, yeux(c.T, { ...face, traits: ["cils", ...(face.traits ?? [])] }, 0.87), { ...r, ouv: r.ouv ?? parle(c.d, c.T, "mireille"), plus: (L, sq, T) => {
    // un haut chignon de coiffeuse, piqué de deux baguettes dorées, une boucle devant chaque oreille
    const H_ = sq.tete, c1 = "#B24E28", c2 = "#C8683A"; sp(L, [0, 1.06, -0.12], [0.72, 0.4, 0.66], c1, "laine", undefined, H_); sp(L, [0.02, 1.27, -0.14], [0.54, 0.36, 0.52], c2, "laine", [0, 0, 0.2], H_); sp(L, [0, 1.44, -0.14], [0.32, 0.24, 0.32], c1, "laine", undefined, H_);
    for (const s of [-1, 1]) { bx(L, [0, 1.3, -0.1], [0.9, 0.045, 0.045], OR, "metal", [0, 0.25 * s, 0.55 * s], H_, undefined, false); sp(L, [s * 0.375, 1.3 + 0.235, -0.195], [0.09, 0.09, 0.09], "#FFF0C0", "lisse", undefined, H_); sp(L, [s * 0.45, 0.42, 0.24], [0.13, 0.32, 0.14], c2, "laine", undefined, H_); sp(L, [s * 0.46, 0.22, 0.26], [0.12, 0.13, 0.13], c1, "laine", undefined, H_); }
    // poche à outils : un second peigne
    bx(L, [-0.27, 0.3, 0.29], [0.26, 0.24, 0.05], "#D8568C", "tissu", undefined, sq.torse, undefined, false); bx(L, [-0.3, 0.45, 0.3], [0.05, 0.16, 0.03], "#3A8AD8", "lisse", undefined, sq.torse, undefined, false); r.plus?.(L, sq, T); } });
}
// ------------------------------------------------------------------ Les gestes
const assisP = (T: number, siege: number, e: number, g = 0): Pose => ({ ...assisSur(T, siege, e, g), bg: [-0.5, -0.32, -1.25], bd: [-0.5, -0.32, -1.25] });
/** Le client dans le fauteuil : `p` = le fauteuil. */
const clientSq = (T: number, F0: V3, tete: Pose["tete"] = [0, -0.04, 0], torse = 0): { p: V3; pose: Pose } => ({ p: [F0[0], H_PIED, F0[2] - 0.02], pose: { ...assisP(T, H_SIEGE, EP, 0.4), torse: 0.01 + torse, tete } });
/** Les points visés autour du crâne (repère de la tête) : toujours dans le vide, à trois doigts. */
const VISE: V3[] = [[-0.1, 0.99, 0.3], [0.2, 0.98, 0.2], [-0.32, 0.96, 0.12], [0.06, 1.0, 0.34], [-0.2, 0.99, 0.02]];
/** Deux mains au travail au-dessus d'un crâne : ciseaux à droite, peigne à gauche. */
function auTravail(c: Ctx, p: V3, ry: number, ech: number, sqC: Sqt, base: Pose, o: { n?: number; k?: number; lev?: number } = {}): { pose: Pose; plus: ActeurM["plus"] } {
  const { o: ouv, n, dep } = lame(c.d, c.T), i = n + (o.n ?? 0), A = VISE[i % 5], B = VISE[(i + 1) % 5], v = m3(A, B, dep), K = pt(sqC.tete, [v[0], v[1] + 0.12 * Math.sin(PI * dep), v[2]]), k = o.k ?? 1;
  const pk = 0.5 + 0.5 * h(c.T, 5.2), KG = pt(sqC.tete, [-0.02, 0.97, mel(0.28, -0.1, pk)]), lv = o.lev ?? 0, hd: V3 = [K[0] - 0.4 * ech - 0.72 * lv, K[1] + 0.09 + 0.3 * lv, K[2] - 0.42 * ech - 0.1 * lv], hg: V3 = [KG[0] + 0.5 * ech + 0.42 * lv, KG[1] + 0.08 + 0.05 * pk + 0.34 * lv, KG[2] - 0.16 - 0.1 * lv];
  const reg = regarde(p, ry, ech, K, 0.9), pose = saisir(p, ry, ech, { ...base, tete: [reg[0], reg[1] + 0.05 * (1 - ouv), 0.08 * h(c.T, 1.9)] }, { g: hg, d: hd }, k);
  return { pose, plus: (L, sq) => { const d = pt(mainDe(sq, "d"), [0, 0, 0.02]), g = pt(mainDe(sq, "g"), [0, 0, 0.02]); ciseaux(L, vers(d, lv ? [K[0] - 1.5 * lv, K[1] + 0.9 * lv, K[2] + 0.2 * lv] : K), ouv, 1.0); peigne(L, vers(g, lv ? [KG[0] + 0.3 * lv, KG[1] + 0.75 * lv, KG[2] + 0.2 * lv] : KG), 0.84); } };
}
const tetePt = (a: ActeurM, q: V3): V3 => pt(a.sq.tete, q);
/** Le sommet du crâne de Papi (monde). */
export const crane = (d: Donnees, T: number): V3 => { const a = acteurs(d, T).find((x) => x.id === "papi"); return a ? tetePt(a, [0, 0.89, 0]) : [0, -9, 0]; };
export const teteDe = (d: Donnees, T: number, id: string): V3 => { const a = acteurs(d, T).find((x) => x.id === id); return a ? tetePt(a, [0, 0.4, 0]) : [0, 2, 0]; };

// ------------------------------------------------------------------ 1. Le salon
/** Mireille perchée derrière le fauteuil. */
function coupeSalon(c: Ctx, F0: V3, o: { face?: Face; tete?: Pose["tete"]; faceM?: Face; k?: number; lev?: number; base?: Partial<Pose> } = {}): ActeurM[] {
  const { T } = c, cl = clientSq(T, F0, o.tete), pa = papi(c, cl.p, 0, cl.pose, o.face ?? F("normal", "plat", "ferme", [0, 0]), { posture: "assis", blanc: "cape", vent: 0.02 * h(T, 3) }), pm: V3 = [F0[0], TAB_M, F0[2] - 0.92];
  const w = auTravail(c, pm, 0, EM, pa.sq as Sqt, pieds(pm, 0, EM, { ...respire(debout(T, 1), T, 1), torse: 0.12, ...o.base }), { k: o.k, lev: o.lev });
  return [pa, mireille(c, pm, 0, w.pose, o.faceM ?? F("bas", "colere", "pince", [0, 0.4]), { plus: w.plus, etat: { touche: ["papi"] } })];
}
/** Nour derrière la vitre, vue de l'intérieur : `k` = collée. */
function nourVitre(c: Ctx, k: number, face: Face): ActeurM {
  const { T } = c, P: V3 = [NOUR_VITRE[0] + 0.04 * h(T, 2.1), 0, VITRE_Z - mel(0.72, 0.62, k)], q = pieds(P, 0, EN, { ...respire(debout(T, 2), T, 2), torse: mel(0.03, 0.1, k), tete: [0.12 * h(T, 1.7) * (1 - 0.6 * k), mel(-0.02, -0.06, k), 0.1 * h(T, 1.3)] }), y = 1.6 + 0.05 * h(T, 6) * (1 - k);
  return nour(c, P, 0, saisir(P, 0, EN, q, { g: [P[0] + 0.62, y, VITRE_Z - 0.17], d: [P[0] - 0.62, y + 0.04, VITRE_Z - 0.17] }, 1), face);
}
function salon(c: Ctx): ActeurM[] {
  const { T, e, p } = c;
  if (p === "s4p2") { const k = k01(T, e.colle, e.colle + 0.22); return [...coupeSalon(c, FAUT), nourVitre(c, k, F("grand", "haut", k > 0.6 ? "pince" : "o", [0.5, 0.1], ["joues"]))]; }
  if (p === "s6p1" || p === "s6p2") {
    // la porte s'ouvre d'un coup : tout s'arrête ; Papi pris en faute, comme un gamin
    const j = J_ENTRE(c.d), m = suit(j, T, EN, undefined, { amp: 0.95 }), su = k01(T, e.porte + 0.1, e.porte + 0.28), arr = k01(T, j.t1 - 0.1, j.t1 + 0.15), mad = p === "s6p2" ? 1 : 0, mt = fen(T, e.montre, e.montre + 0.16, e.fc("s6p2") - 0.05, e.fc("s6p2") + 0.2), cri = fen(T, e.madame - 0.1, e.madame + 0.05, e.madame + 0.45, e.madame + 0.65);
    const cl = clientSq(T, FAUT, [mel(0, 0.75, su) - 0.12 * mt, mel(-0.04, 0.12, su) + 0.08 * mt, 0.06 * su], -0.02 * su), pa = papi(c, cl.p, 0, cl.pose, mad && T > e.montre + 0.4 ? F("bas", "triste", "pince", [0.6, 0.6], ["joues", "sueur"]) : su > 0.5 ? F("grand", "haut", "o", [0.8, 0], ["sueur"]) : F("ferme", "plat", "sourire"), { posture: "assis", blanc: "cape", ouv: 0 });
    const pm: V3 = [FAUT[0], TAB_M, FAUT[2] - 0.92], b = pieds(pm, 0, EM, { ...respire(debout(T, 1), T, 1), torse: mel(0.18, -0.02, su), tete: [0.72 * su, 0.12, 0] }), tr_ = saisir(pm, 0, EM, b, { d: [pm[0] - 0.55 - 0.3 * su, 2.62 + 0.25 * su, pm[2] + 0.62 - 0.2 * su], g: [pm[0] + 0.55 + 0.3 * su, 2.66 + 0.2 * su, pm[2] + 0.6 - 0.2 * su] });
    const M = mireille(c, pm, 0, tr_, su > 0.5 ? F("grand", "haut", "pince", [0.8, 0]) : F("bas", "colere", "pince"), { ouv: 0, etat: { touche: ["papi"] }, plus: (L, sq) => { const D = pt(mainDe(sq, "d"), [0, 0, 0]), G_ = pt(mainDe(sq, "g"), [0, 0, 0]); ciseaux(L, vers(D, [D[0] - 0.12, D[1] + 0.5, D[2] + 0.2]), 0.75, 0.82); peigne(L, vers(G_, [G_[0] + 0.12, G_[1] + 0.5, G_[2] + 0.2]), 0.84); } });
    const crn = tetePt(pa, [0.1, 0.6, 0]), ry = arr > 0 ? mel(m.ry, mad ? -0.62 : -0.55, arr) : m.ry, base: Pose = arr > 0.02 ? pieds(m.p, ry, EN, { ...respire(debout(T, 2), T, 2, 0.6 * (1 - mad)), torse: 0.05 + 0.1 * cri, tete: [mel(0, mt > 0.4 ? -0.35 : 0.1, mad), -0.1 - 0.08 * cri, 0.05 * h(T, 7) * mad] }) : m.pose;
    const q: Pose = { ...base, bd: mb(mb(base.bd, [-1.0 + 0.15 * h(T, 8), 0.55, -0.9], 0.8 * mad), [-1.0, 0.5, -0.9], 0), bg: mb(base.bg, [-1.2 + 0.2 * h(T, 7, 1), 0.6, -0.7], mad) }, q2 = mt > 0.02 ? saisir(m.p, ry, EN, q, { d: m3(tetePt(pa, [0.9, 0.7, 0.35]), crn, 0.08) }, mt) : q;
    return [pa, M, nour(c, m.p, ry, q2, mad ? F(mt > 0.5 ? "grand" : "normal", "inquiet", "o", [mt > 0.3 ? -0.5 : 0, 0], ["joues"]) : F("grand", "colere", "force", [-0.3, 0], ["joues"]), { cas: "cou", etat: { glisse: arr > 0 && arr < 1 } })];
  }
  if (p === "s5p2" || p === "s5p3" || p === "s5p4") {
    const so = p === "s5p4" ? fen(T, e.souffle, e.souffle + 0.12, e.souffle + 0.4, e.souffle + 0.55) : 0;
    const A = coupeSalon(c, FAUT, { face: F(p === "s5p4" ? "normal" : "ferme", "plat", "ferme", [0, 0]), tete: [0.05 * h(T, 1.2), -0.05, 0], faceM: so > 0.3 ? F("normal", "haut", "o", [0, 0.3], ["joues"]) : F("bas", "colere", "langue", [0, 0.5]) }); return p === "s5p2" ? [...A, nourVitre(c, 1, F("grand", "haut", "pince", [0.6, 0], ["joues"]))] : A;
  }
  // l'ouverture : Papi très sérieux, ciseaux et peigne dans le vide ; Nour bouche bée derrière la vitrine
  const n = fen(T, e.c("s1p2") + 0.25, e.c("s1p2") + 0.45, e.c("s1p2") + 0.6, e.c("s1p2") + 0.85), lv = p === "s1p3" ? k01(T, e.mouche - 0.1, e.mouche + 0.2) : 0;
  return [...coupeSalon(c, FAUT, { face: lv > 0.5 ? F("haut", "haut", "ferme", [0, -0.7]) : F("normal", "plat", "ferme", [0.15 * h(T, 2), 0]), tete: [0.16 * h(T, 2.2) * (1 - lv), -0.1 + 0.16 * n + 0.05 * h(T, 3.1) + 0.05 * lv, 0.03 * h(T, 2.7)], lev: lv, faceM: lv > 0.5 ? F("grand", "haut", "o", [0, 0.5]) : undefined }), nourVitre(c, 0, F("grand", "haut", "o", [0.4, 0]))];
}
function facade(c: Ctx): ActeurM[] {
  const { T, e } = c, k = k01(T, e.voit, e.voit + 0.28), P: V3 = [-1.15, 0, mel(0.55, 0.75, k)], ry = mel(PI - 0.25, 0.32, k), q = pieds(P, ry, EN, { ...respire(debout(T, 2), T, 2), torse: 0.06 * (1 - k), tete: [mel(0, -0.22, k) + 0.06 * h(T, 5), 0, 0.07 * h(T, 4) * k] }), a = saisir(P, ry, EN, q, { g: [P[0] - 0.55, 1.6, 0.19], d: [P[0] + 0.55, 1.62, 0.19] }, 1 - k), mv: Pose = { ...a, bd: mb(a.bd, [-0.95 + 0.12 * h(T, 9), 0.62, -1.15], k), bg: mb(a.bg, [-2.05 + 0.08 * h(T, 11), 0.62, -0.55], k) };
  return [...coupeSalon(c, FAUT_F, { face: F("ferme", "plat", "sourire") }), nour(c, P, ry, mv, F("grand", "haut", "pince", [0, 0], ["sueur"]), { ouv: 0, etat: { glisse: k > 0 && k < 1 } })];
}
const genoux = (T: number, g = 0): Pose => ({ y: -0.43 + 0.01 * h(T, 2, g), torse: 0.06, tete: [0, 0, 0], jg: [-1.52, 0.1, 1.5], jd: [0.08, 0.04, 1.42], bg: [-0.7, 0, -1.0], bd: [-0.6, 0, -1.0], pg: 0, pd: 1.4 });
function miroirs(c: Ctx): ActeurM[] {
  const { T, e, p } = c;
  if (p === "s2p1") {
    // elle balaie un tas de rien ; Papi suit le balai des yeux, inquiet pour ses cheveux
    const b = h(T, 7.4), P: V3 = [1.28, 0, 0.25], ry = -0.5, tas: V3 = [0.98 + 0.34 * b, 0.02, 1.35], hm: V3 = [P[0] - 0.12 + 0.1 * b, 1.55, P[2] + 0.62], hb: V3 = [P[0] + 0.06 + 0.13 * b, 1.12, P[2] + 0.72], cl = clientSq(T, FAUT_M, [0.42 + 0.12 * b, 0.22, 0]), z = fen(T, e.c("s2p1") + 1.15, e.c("s2p1") + 1.3, 9e9, 9e9 + 1);
    const q = saisir(P, ry, EM, pieds(P, ry, EM, { ...respire(debout(T, 1), T, 1), torse: 0.22 + 0.03 * b, tete: [-0.12 * b - 0.05, mel(0.4, 0.05, z), 0.05 * b] }), { g: hm, d: hb });
    return [papi(c, cl.p, 0, cl.pose, z > 0.5 ? F("ferme", "haut", "sourire") : F("normal", "inquiet", "ferme", [0.6, 0.5]), { posture: "assis", blanc: "cape" }), mireille(c, P, ry, q, z > 0.5 ? F("normal", "plat", "ferme", [0, 0]) : F("bas", "colere", "pince", [0, 0.6]), { plus: (L, sq) => balai(L, tas, pt(mainDe(sq, "g"), [0, 0, 0]), 0.24 * b) })];
  }
  if (p === "s5p5" || p === "s5p6") {
    // le petit miroir : elle lui montre l'arrière ; il vérifie, satisfait
    const k = k01(T, e.miroir - 0.1, e.miroir + 0.2), v = k01(T, e.verifie - 0.1, e.verifie + 0.15), g = p === "s5p6" ? 1 : 0, ok = g ? fen(T, e.c("s5p6") + 0.12, e.c("s5p6") + 0.3, e.fc("s5p6") - 0.2, e.fc("s5p6")) : 0, P: V3 = [1.38, 0, -0.45], ry = -0.4, cl = clientSq(T, FAUT_M, [mel(mel(0.1, 0.72, v), 0.12, g) + 0.05 * h(T, 6) * v, mel(-0.06, -0.12, v) + 0.12 * g * Math.abs(h(T, 6.5)), mel(0, 0.16, v) * (1 - g)]);
    const pa = papi(c, cl.p, 0, cl.pose, g ? F("joie", "haut", "sourire", [0, 0]) : v > 0.5 ? F("plisse", "haut", "pince", [0.8, 0]) : F("normal", "plat", "ferme", [0.4, 0]), { posture: "assis", blanc: "cape" }), cible: V3 = [mel(P[0] - 0.5, 0.84, k) + 0.05 * h(T, 3), mel(1.5, 2.28, k), mel(P[2] + 0.4, P[2] - 0.02, k)];
    const q = saisir(P, ry, EM, pieds(P, ry, EM, { ...respire(debout(T, 1), T, 1), torse: 0.05, tete: [-0.42 + 0.3 * g, 0.06, 0.12 * h(T, 4.5)], bg: G.hanche() }), { d: cible });
    void ok; return [pa, mireille(c, P, ry, q, F(g ? "joie" : "normal", g ? "haut" : "plat", g ? "sourire" : "ferme", [-0.5, 0]), { plus: (L, sq) => { const M = tr(mainDe(sq, "d"), [0, -0.1, 0.05]), K = pt(M, [0, 0, 0]), R = vers([K[0], K[1] + 0.34, K[2]], tetePt(pa, [0.2, 0.5, 0.6])); cy(L, [0, 0, 0], [0.56, 0.05, 0.56], OR, "metal", [PI / 2, 0, 0], R, undefined, false); cy(L, [0, 0, 0.025], [0.47, 0.03, 0.47], "#CFE8F0", "lum", [PI / 2, 0, 0], R, 0.75, false); bx(L, [0, -0.36, 0], [0.07, 0.24, 0.06], OR, "metal", undefined, R, undefined, false); const D = pt(mainDe(sq, "g"), [0, 0, 0]); ciseaux(L, vers(D, [D[0] + 0.1, D[1] - 0.5, D[2] + 0.1]), 0.1, 0.82); } })];
  }
  // s7p1 : Mireille à genoux à la hauteur de Nour ; derrière, Papi sourit à son miroir
  const PN: V3 = [-0.95, 0, 1.75], PM: V3 = [0.98, 0, 1.65], cl = clientSq(T, FAUT_M, [-0.35 + 0.1 * h(T, 1.6), -0.05, 0.05]), k = k01(T, e.c("s7p1"), e.c("s7p1") + 0.35), main: V3 = [0.0, 1.16 + 0.03 * h(T, 3), 1.95];
  const qm = saisir(PM, -1.0, EM, { ...genoux(T), torse: 0.08 + 0.05 * h(T, 2.4), tete: [-0.2, 0.02 + 0.05 * h(T, 5), 0.1] }, { d: main }, k), qn = pieds(PN, 0.85, EN, { ...respire(debout(T, 2), T, 2), tete: [0.22, 0.02, -0.06 + 0.04 * h(T, 2)], bg: [-0.12, 0.08, -0.3], bd: [-0.12, 0.08, -0.3] }), qn2 = saisir(PN, 0.85, EN, qn, { g: [main[0] - 0.1, main[1] + 0.12, main[2]] }, k01(T, e.c("s7p1") + 0.25, e.c("s7p1") + 0.6));
  return [papi(c, cl.p, 0, cl.pose, F("joie", "haut", "sourire"), { posture: "assis", blanc: "cape", etat: { fond: true } }), mireille(c, PM, -1.0, qm, F("normal", "doux", "doux", [-0.4, 0]), { posture: "genoux", etat: { touche: ["nour"] } }), nour(c, PN, 0.85, qn2, F("grand", "triste", "pince", [0.5, 0], ["joues"]), { cas: "cou", etat: { touche: ["mireille"] } })];
}
/** Chapeau tenu à deux mains. */
const chapeauMains = (T: number, k: number): NonNullable<ActeurM["plus"]> => (L, sq) => { const a = pt(mainDe(sq, "g"), [0, 0, 0]), b = pt(mainDe(sq, "d"), [0, 0, 0]), M = tr(null, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.03, (a[2] + b[2]) / 2 + 0.05], [0.5 + 0.12 * k * h(T, 8), 0.1 * h(T, 5), 0], 0.88); cy(L, [0, 0, 0], [0.98, 0.06, 0.98], "#7A4A2E", "tissu", undefined, M, undefined, false); cy(L, [0, 0.17, 0], [0.6, 0.32, 0.6], "#7A4A2E", "tissu", undefined, M, undefined, false); cy(L, [0, 0.07, 0], [0.62, 0.09, 0.62], "#2A1E18", "tissu", undefined, M, undefined, false); };
function pluie(c: Ctx): ActeurM[] {
  // la première fois : trempé, le chapeau à deux mains, il n'ose pas s'asseoir
  const { T, e, p } = c, b = p === "s7p3", P: V3 = b ? [0.72, 0, -1.35] : [1.62, 0, -2.75], ry = b ? -0.12 : -0.18, hs = b ? k01(T, e.hesite - 0.1, e.hesite + 0.2) : 0, rt = b ? k01(T, e.retire, e.retire + 0.3) : 0, u = fen(T, e.c("s7p3") + 0.15, e.c("s7p3") + 0.4, e.hesite - 0.15, e.hesite + 0.1);
  const mains = pt(tr(null, P, [0, ry, 0], EP), [0, mel(1.12, 1.42, rt) + 0.02 * h(T, 7), 0.5]), q = saisir(P, ry, EP, pieds(P, ry, EP, { ...respire(debout(T, 1), T, 1), torse: 0.08 + 0.05 * rt, tete: [b ? -0.55 * u + 0.1 * hs : -0.3 + 0.35 * k01(T, e.c("s7p2") + 0.5, e.c("s7p2") + 0.9), mel(0.2, 0.32, rt) - 0.2 * u, 0.04 * h(T, 3)] }, 0.02 + 0.02 * h(T, 2.4)), { g: [mains[0] + 0.34, mains[1], mains[2]], d: [mains[0] - 0.34, mains[1], mains[2]] });
  const f = b ? F(rt > 0.5 ? "bas" : "normal", "triste", "pince", [u > 0.4 ? -0.8 : 0, rt > 0.5 ? 0.6 : 0.1]) : F("bas", "triste", "ferme", [0, 0.5]), PM: V3 = b ? [-1.95, 0, -1.35] : [0.02, 0, -2.0], ryM = b ? 1.05 : 1.1, tk = b ? k01(T, e.c("s7p3") + 0.2, e.c("s7p3") + 0.5) : 0;
  const qm = pieds(PM, ryM, EM, { ...respire(debout(T, 3), T, 3), tete: [b ? -0.1 : 0.12, 0.02, 0.12 * h(T, 1.6)], bd: [-0.35, 0.1, -0.9], bg: mb([-0.2, 0.08, -0.4], [-0.95, 0.35, -0.5], tk) });
  return [papi(c, P, ry, q, f, { ouv: 0, plus: chapeauMains(T, 1 - rt), style: { ...PAPI, haut: "#A87A3E", bas: "#463630" } }), mireille(c, PM, ryM, qm, F("normal", "doux", tk > 0.5 ? "doux" : "ferme", [0.4, 0]), { ouv: 0, plus: (L, sq) => { const D = pt(mainDe(sq, "d"), [0, 0, 0]); ciseaux(L, vers(D, [D[0] + 0.1, D[1] - 0.3, D[2] + 0.5]), 0.12, 0.82); } })];
}
function calendrier(c: Ctx): ActeurM[] { const { T, e } = c, P: V3 = [0.56, 0, 0.35], k = k01(T, e.samedi + 0.25, e.samedi + 0.6), ry = mel(-0.65, -0.12, k), v = k01(T, e.samedi - 0.05, e.samedi + 0.15), q = pieds(P, ry, EN, { ...respire(debout(T, 2), T, 2, 0.15), torse: -0.03 * v, tete: [mel(-0.6, 0.05, k), mel(-0.14, 0.1, k), 0.03 * h(T, 2)], bg: mb([-0.1, 0.08, -0.2], [-1.25, -0.42, -1.7], k), bd: mb([-0.1, 0.08, -0.2], [-1.2, -0.42, -1.75], k) }); return [nour(c, P, ry, q, k > 0.6 ? F("grand", "triste", "pince", [0, 0.1], ["joues"], 1) : v > 0.5 ? F("grand", "haut", "o", [-0.7, -0.2]) : F("normal", "inquiet", "ferme", [-0.7, -0.2]), { cas: "cou", ouv: 0, etat: { glisse: k > 0 && k < 1 } })]; }

// ------------------------------------------------------------------ 2. Le matin, chez Papi
function entree(c: Ctx): ActeurM[] {
  const { T, e } = c, P: V3 = [0, 0, 0.55], a = k01(T, e.coiffe - 0.12, e.coiffe + 0.05), co = fen(T, e.coiffe - 0.1, e.coiffe + 0.08, e.parfum1 - 0.3, e.parfum1 - 0.12), pa_ = k01(T, e.parfum1 - 0.28, e.parfum1 - 0.06), g2 = k01(T, e.parfum2 - 0.12, e.parfum2 + 0.05), noeud = 1 - a;
  const base: Pose = { ...respire(debout(T, 1), T, 1), torse: 0.01 + 0.03 * h(T, 4), tete: [0.18 * co * h(T, 4.4) - 0.28 * pa_ * (1 - 2 * g2), -0.1 * noeud - 0.06 * co + 0.02, 0.06 * h(T, 3) + 0.14 * pa_ * (1 - 2 * g2)], bg: G.hanche(), bd: [-0.1, 0.1, -0.3] }, b0 = pieds(P, 0, EP, base, 0.03 * co * Math.abs(h(T, 5))), sq = squelette(P, 0, b0, EP), tw = 0.05 * h(T, 13);
  let q = b0; if (noeud > 0.01) q = saisir(P, 0, EP, q, { g: pt(sq.torse, [0.2 + tw, 0.9, 0.5]), d: pt(sq.torse, [-0.2 + tw, 0.92, 0.5]) }, noeud);
  // le plat de la main, d'avant en arrière, sur des cheveux qui n'existent pas
  const u = ((T - e.coiffe) / 0.42) % 1, s = lisse(Math.max(0, u)); if (co > 0.01) q = saisir(P, 0, EP, q, { d: pt(sq.tete, [-0.2, 0.98 + 0.05 * Math.sin(PI * s), mel(0.42, -0.3, s)]) }, co);
  const goutte = Math.max(fen(T, e.parfum1 - 0.1, e.parfum1, e.parfum1 + 0.08, e.parfum1 + 0.2), fen(T, e.parfum2 - 0.1, e.parfum2, e.parfum2 + 0.08, e.parfum2 + 0.2)); if (pa_ > 0.01) q = saisir(P, 0, EP, q, { d: m3(pt(sq.torse, [-0.62, 0.92 + 0.05 * goutte, 0.44]), pt(sq.torse, [0.3, 0.8 + 0.05 * goutte, 0.62]), g2) }, pa_);
  const f = noeud > 0.5 ? F("bas", "haut", "pince", [0, 0.4]) : pa_ > 0.5 ? F("ferme", "haut", "sourire", [0, 0], ["joues"]) : F("joie", "haut", "sourire", [0, 0]);
  return [papi(c, P, 0, q, f, { ouv: 0, plus: (L, s_) => { if (pa_ > 0.1) { const M = tr(paume(s_, "d"), [0, -0.02, 0.1], [0, 0, 0]); bx(L, [0, 0.2, 0.06], [0.24, 0.3, 0.15], "#B45AD8", "lisse", undefined, M, undefined, false); cy(L, [0, 0.4, 0.06], [0.1, 0.1, 0.1], OR, "metal", undefined, M, undefined, false); sp(L, [0, 0.49, 0.06], [0.11, 0.11, 0.11], OR, "metal", undefined, M); } } })];
}
/** Petit pas de danse : `b` = phase, `k` = ampleur. */
function danse(b: number, k = 1): Pose { const s = Math.sin(b), c = Math.cos(b), p = Math.max(0, s), n = Math.max(0, -s); return { y: -0.03 + 0.07 * k * Math.abs(c) * 0.6, torse: -0.04, roulis: 0.13 * k * s, tete: [0.16 * s, -0.12, -0.12 * k * s], jg: [-0.95 * p * k, 0.12 + 0.18 * p * k, 0.75 * p * k], jd: [-0.95 * n * k, 0.12 + 0.18 * n * k, 0.75 * n * k], bg: [-1.5 - 0.9 * p * k, 0.55 + 0.35 * n, -0.35], bd: [-1.5 - 0.9 * n * k, 0.55 + 0.35 * p, -0.35], pg: 0.3 * p, pd: 0.3 * n }; }
function palier(c: Ctx): ActeurM[] { const { T, e } = c, u = T - e.sort, k = lisse(Math.min(1, Math.max(0, (u - 0.18) / 0.62))), P: V3 = [0.02, 0, 0.55], fin = k01(u, 0.72, 0.9), q = danse(u * 7.2 + 0.4, 1 - 0.7 * fin); return [papi(c, P, 0.15 + 2 * PI * k, { ...q, bd: mb(q.bd, [-2.7, 0.5, -0.25], fin) }, F("joie", "haut", "sourire", [0, 0], ["joues"]), { ouv: 0, etat: { glisse: true, enLair: true } })]; }
function sofa(c: Ctx): ActeurM[] {
  // elle, casque sur les oreilles ; lui, qui ouvre la bouche… et la referme
  const { T, e } = c, z = CANAPE[2] + 0.28, PN: V3 = [-0.78, 0, z], PP: V3 = [0.8, 0, z], o = fen(T, e.ouvre, e.ouvre + 0.22, e.referme, e.referme + 0.25), ap = k01(T, e.referme + 0.2, e.referme + 0.7), b = h(T, 6.4), r = assisSur(T, 0.42, EN, 1);
  const qn: Pose = { ...r, tete: [-0.1 + 0.05 * b, 0.26 + 0.07 * b, 0.07 * b], bg: [-0.42, -0.24, -1.2], bd: [-0.42, -0.24, -1.2], torse: 0.05 }, a = assisSur(T, 0.42, EP, 2), t0 = k01(T, e.ouvre - 0.45, e.ouvre - 0.1) * (1 - ap), qp: Pose = { ...a, torse: 0.04 - 0.02 * o + 0.06 * ap, tete: [mel(0.05, -0.78, t0), mel(0.02, 0.08, t0) + 0.24 * ap, 0.05 * t0], bd: mb([-0.8, 0.02, -0.8], [-1.15, 0.12, -0.75], o), bg: [-0.8, 0.02, -0.8] };
  return [nour(c, PN, 0.06, qn, F("bas", "plat", "ferme", [0, 0.6]), { posture: "assis", ouv: 0, plus: (L, sq) => { const x = pt(mainDe(sq, "g"), [0, 0, 0]), y = pt(mainDe(sq, "d"), [0, 0, 0]), M = tr(null, [(x[0] + y[0]) / 2, (x[1] + y[1]) / 2 + 0.06, (x[2] + y[2]) / 2 + 0.06], [-0.95, 0.06, 0], 0.85); bx(L, [0, 0, 0], [0.34, 0.6, 0.05], "#2A2A32", "lisse", undefined, M, undefined, false); bx(L, [0, 0, 0.03], [0.29, 0.52, 0.02], "#8AD0F4", "lum", undefined, M, 0.8, false); } }), papi(c, PP, -0.06, qp, o > 0.3 ? F("normal", "haut", "o", [-0.8, 0.1]) : ap > 0.4 ? F("bas", "triste", "pince", [0, 0.6]) : F("normal", "doux", "ferme", [t0 > 0.4 ? -0.7 : 0, 0.1]), { posture: "assis", ouv: o > 0.5 ? 1 : 0 })];
}

// ------------------------------------------------------------------ 3. L'école, la rue
function ecole(c: Ctx): ActeurM[] {
  const { T, e, p } = c, seul = p === "s3p3", rire = (i: number) => 0.5 + 0.5 * h(T, 10.5 + i * 0.9, i * 2), PL: V3[] = seul ? [[-1.2, 0, -2.2], [0.3, 0, -3.1], [1.4, 0, -2.1]] : p === "s3p1" ? [[0.02, 0, -1.35], [1.12, 0, -1.8], [1.3, 0, -0.35]] : [[0.62, 0, 0.55], [-0.35, 0, -0.75], [1.4, 0, -0.6]], RY = seul ? [0.25, 0, -0.3] : p === "s3p1" ? [-0.15, -0.35, -0.75] : [-0.35, 0.1, -0.4];
  const A = PL.map((P, i) => {
    const r = rire(i), mime = p === "s3p2" && i === 0 ? k01(T, e.mime - 0.12, e.mime + 0.12) : 0, snip = 0.5 + 0.5 * h(T, 17); let q = pieds(P, RY[i], 0.84, { ...debout(T, i), torse: [0.28, 0.1, 0.34][i] * (1 - mime) + 0.12 * r, tete: [0.12 * h(T, 3, i), -0.12 + 0.1 * r, 0.12 * h(T, 4, i)], bg: i === 1 ? [-1.45 - 0.2 * r, 0.12, -1.5] : [-0.75, -0.4, -1.6], bd: i === 2 ? [-0.6 + 0.35 * r, 0.1, -0.9] : [-0.75, -0.4, -1.6] }, 0.05 + 0.06 * r);
    const sq = squelette(P, RY[i], q, 0.84); if (mime > 0.01) q = saisir(P, RY[i], 0.84, q, { d: pt(sq.tete, [-0.78, 0.34, 0.12]) }, mime);
    return acteur(`eleve${i}`, P, RY[i], 0.84, q, ELEVES[i], F(i === 0 && mime > 0.5 ? "plisse" : "joie", "haut", "rire", [0, 0], ["joues"], 0), { figurant: true, ouv: mime > 0.5 ? 1 : r > 0.4 ? 2 : 1, plus: (L, s_) => { if (mime > 0.2) { const D = pt(mainDe(s_, "d"), [0, 0, 0]), M = vers(D, pt(s_.tete, [-0.42, 0.42, 0.02])); for (const s of [-1, 1]) bx(L, [s * (0.02 + 0.03 * snip), 0, 0.2], [0.075, 0.08, 0.3], ELEVES[0].peau, "peau", [0, s * (0.06 + 0.3 * snip), 0], M, undefined, false); } } });
  });
  if (p === "s3p1") { const k = k01(T, e.c("s3p1") + 0.7, e.c("s3p1") + 1.1), P: V3 = [-1.0, 0, 0.95], ry = mel(0.5, 0.22, k), q = pieds(P, ry, EN, { ...respire(debout(T, 2), T, 2), tete: [mel(0.75, 0.1, k), 0.04 + 0.16 * k, 0.04 * h(T, 3)], bg: [-0.5, -0.1, -1.35], bd: [-0.5, -0.1, -1.35] }); return [nour(c, P, ry, q, k > 0.5 ? F("bas", "triste", "pince", [0.3, 0.6], ["joues"]) : F("grand", "inquiet", "pince", [0.7, 0], ["joues"]), { cas: "cou", etat: { glisse: k > 0 && k < 1 } }), ...A]; }
  if (p === "s3p2") { const P: V3 = [-1.12, 0, 0.85], r = k01(T, e.mime, e.mime + 0.25), q = pieds(P, 0.55, EN, { ...respire(debout(T, 2), T, 2), torse: 0.06 * r, tete: [mel(0.45, -0.25, r), 0.1 + 0.14 * r, 0.05 * h(T, 3)], bg: [-0.45, -0.1, -1.3], bd: [-0.45, -0.1, -1.3] }); return [nour(c, P, 0.55, q, F(r > 0.5 ? "bas" : "normal", "triste", "pince", [0, 0.5], ["joues"]), { cas: "cou" }), ...A]; }
  // elle remonte son casque sur ses oreilles et regarde ses chaussures
  const k = k01(T, e.casqueHaut, e.casqueHaut + 0.34), b = k01(T, e.casqueBas + 0.05, e.casqueBas + 0.45), P: V3 = [0.02, 0, 1.0], q0 = pieds(P, -0.05, EN, { ...respire(debout(T, 2), T, 2), torse: 0.03 + 0.05 * b, tete: [0.05 * h(T, 2), mel(0.06, 0.36, b), 0.03 * h(T, 3)] }), sq = squelette(P, -0.05, q0, EN), m = fen(T, e.c("s3p3") + 0.02, e.casqueHaut - 0.02, e.casqueBas + 0.1, e.casqueBas + 0.5), y = (s: number): V3 => m3(pt(sq.torse, [s * 0.42, 1.02, 0.5]), pt(sq.tete, [s * 0.86, 0.42, 0.06]), k), q = saisir(P, -0.05, EN, q0, { g: y(1), d: y(-1) }, m);
  return [nour(c, P, -0.05, q, F("bas", "triste", "pince", [0, 0.6], ["joues"]), { cas: "non", plus: (L, s_) => casque(L, mixM4(tr(s_.torse, [0, 1.16, 0.36], [-1.42, 0, 0], 0.8), s_.tete, k)) }), ...A];
}
/** Mélange de deux repères (positions et axes), assez proche d'un vrai mouvement pour une demi-seconde. */
function mixM4(A: M4, B: M4, k: number): M4 { if (k <= 0) return A; if (k >= 1) return B; const a = pt(A, [0, 0, 0]), b = pt(B, [0, 0, 0]), up = m3(sub(pt(A, [0, 1, 0]), a), sub(pt(B, [0, 1, 0]), b), k), x = m3(sub(pt(A, [1, 0, 0]), a), sub(pt(B, [1, 0, 0]), b), k), e = mel(Math.hypot(...sub(pt(A, [1, 0, 0]), a)), Math.hypot(...sub(pt(B, [1, 0, 0]), b)), k), o = m3(a, b, k); o[2] += 0.14 * Math.sin(PI * k); const X = norm(x), Z = norm(cross(X, up)), Y = cross(Z, X), M = A.clone(); M.set(X[0] * e, Y[0] * e, Z[0] * e, o[0], X[1] * e, Y[1] * e, Z[1] * e, o[1], X[2] * e, Y[2] * e, Z[2] * e, o[2], 0, 0, 0, 1); return M; }
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
function rue(c: Ctx): ActeurM[] {
  const { T, e, d } = c;
  if (c.p === "s11p3") {
    // menton haut : tout le monde se retourne
    const j = J_FIER(d), m = suit(j, T, EP, undefined, { amp: 1.1, haut: { tete: [0.1 * h(T, 2.4), -0.24, 0.05 * h(T, 4)] } }), S: Array<[V3, number, Style, number]> = [[[-1.75, 0, -1.9], 0.4, VOISINS[0], 0.95], [[1.7, 0, -2.4], -0.4, VOISINS[3], 0.98], [[-1.85, 0, 0.0], 0.5, VOISINS[1], 0.95], [[1.78, 0, -0.3], -0.5, ELEVES[0], 0.84]];
    return [papi(c, m.p, m.ry, m.pose, F("normal", "haut", "sourire", [0, 0], ["joues"]), { ouv: 0 }), ...S.map(([P, r0, st, ec], i) => { const g = regarde(P, r0, ec, [m.p[0], 2, m.p[2]], 1), a = Math.min(1, 0.4 + 0.6 * k01(T, e.c("s11p3") + 0.2 * i, e.c("s11p3") + 0.5 + 0.2 * i)), q = pieds(P, r0, ec, { ...respire(debout(T, i), T, i), torse: -0.04, tete: [g[0] * a, g[1], 0.06 * h(T, 3, i)], bg: i % 2 ? [-1.35, -0.42, -1.85] : [-1.4, -0.4, -1.75], bd: i % 2 ? [-1.4, -0.4, -1.75] : G.quoi(0.1 * h(T, 6, i)) }); return acteur(`passant${i}`, P, r0, ec, q, st, F("grand", "haut", i % 2 ? "sourire" : "o", [i % 2 ? -0.6 : 0.6, 0], ["joues"]), { figurant: true, ouv: i % 2 ? 0 : 1 }); })];
  }
  // la filature : lui devant, elle cachée derrière un arbre beaucoup trop fin
  const j = J_RUE(d), r = k01(T, e.stop + 0.05, e.stop + 0.24), m = suit(j, T, EP, undefined, { amp: 1.05, haut: r > 0 ? { tete: [0.85 * r + 0.06 * h(T, 4), -0.04, 0.05] } : { tete: [0.08 * h(T, 3), -0.1, 0.04 * h(T, 5)] } });
  const P: V3 = [ARBRE_N[0] + 0.02, 0, ARBRE_N[2] - 0.62], g = 0.5 * h(T, 7) * (1 - r), feuille = k01(T, e.stop, e.stop + 0.16), q = pieds(P, 0.1, EN, { ...debout(T, 2), torse: 0.05, roulis: 0.18 * g, tete: [0.12, 0, -0.1 * g], bg: mb([-0.8, -0.1, -1.6], [-2.75, 0.62, -0.25], feuille), bd: mb([-0.8, -0.1, -1.6], [-2.55, 0.75, -0.45], feuille) }, 0.05 * (1 - feuille));
  return [papi(c, m.p, m.ry, m.pose, r > 0.4 ? F("plisse", "haut", "pince", [0.6, 0]) : F("joie", "haut", "sourire", [0, 0], ["joues"]), { ouv: 0 }), nour(c, P, 0.1, q, feuille > 0.5 ? F("grand", "haut", "pince", [0, 0], ["sueur"]) : F("normal", "colere", "pince", [0.5, 0]), { plus: (L, sq) => { if (feuille > 0.3) for (const b of ["g", "d"] as const) { const M = paume(sq, b); cy(L, [0, -0.28, 0.1], [0.05, 0.6, 0.05], "#7A5638", "bois", undefined, M, undefined, false); for (let i = 0; i < 4; i++) bx(L, [0.12 * (i % 2 ? 1 : -1), -0.3 - 0.11 * i, 0.12], [0.22, 0.16, 0.08], ["#E8A03A", "#D8743A"][i % 2], "herbe", [0.2, 0.4, i], M, undefined, false); } } })];
}

// ------------------------------------------------------------------ 4. La cuisine, le soir
/** Papi sur la chaise, Nour sur l'escabeau : le salon de Mireille, en plus petit. */
function duo(c: Ctx, o: { y?: number; face?: Face; faceN?: Face; tete?: Pose["tete"]; ouvre?: number; id?: string; figurant?: boolean; k?: number; torseN?: number; serviette?: boolean; vent?: number; n?: number } = {}): ActeurM[] {
  const { T } = c, y = o.y ?? 0, PP: V3 = [CHAISE[0], y, CHAISE[2] + 0.02], PN: V3 = [ESC[0], y + H_ESC, ESC[2]], s = o.id ?? "";
  const pa = papi(c, PP, 0, { ...assisP(T, H_CH, EP, 0.3), tete: o.tete ?? [0.06 * h(T, 1.8), -0.04, 0.03 * h(T, 2.3)] }, o.face ?? F("normal", "doux", "doux"), { posture: "assis", blanc: o.serviette === false ? undefined : "serviette", vent: o.vent }), w = auTravail(c, PN, 0, EN, pa.sq as Sqt, pieds(PN, 0, EN, { ...respire(debout(T, 2), T, 2), torse: o.torseN ?? 0.12 }), { k: o.k, n: o.n });
  const no = nour(c, PN, 0, w.pose, o.faceN ?? F("bas", "doux", "doux", [0, 0.4]), { cas: "non", plus: w.plus, etat: { touche: [`papi${s}`] } });
  if (s) { pa.id = `papi${s}`; no.id = `nour${s}`; pa.ouv = 0; no.ouv = 0; if (o.figurant) { pa.figurant = no.figurant = true; pa.etat = { ...pa.etat, fond: true }; no.etat = { ...no.etat, fond: true }; } } return [pa, no];
}
export const chaisePortee = (d: Donnees, T: number): { p: V3; k: number } => { const e = E(d), j = J_CHAISE(d), m = suit(j, T, EN), k = k01(T, e.pose - 0.24, e.pose); return { p: m3([m.p[0] + 0.72 * Math.sin(m.ry), 0.62 + 0.04 * h(T, 11), m.p[2] + 0.72 * Math.cos(m.ry)], CHAISE, k).map((v, i) => (i === 1 ? mel(0.62 + 0.04 * h(T, 11), 0, k01(T, e.pose - 0.14, e.pose)) : v)) as V3, k }; };
function cuisine(c: Ctx): ActeurM[] {
  const { T, e, p, d } = c;
  if (p === "s9p1") {
    const j = J_CHAISE(d), m = suit(j, T, EN), ch = chaisePortee(d, T), fin = k01(T, e.pose, e.pose + 0.25), po = k01(T, e.pose + 0.1, e.pose + 0.35), q0: Pose = m.enMarche ? { ...m.pose, torse: -0.08 } : pieds(m.p, m.ry, EN, { ...respire(debout(T, 2), T, 2), torse: 0.2 * (1 - fin) }, 0.08 * (1 - fin)), q = saisir(m.p, m.ry, EN, q0, { g: [ch.p[0] - 0.12, ch.p[1] + 0.72, ch.p[2] + 0.36], d: [ch.p[0] - 0.38, ch.p[1] + 0.72, ch.p[2] - 0.2] }, 1 - fin), q2: Pose = { ...q, tete: [mel(0, 0.25, po), 0.05, 0.06 * h(T, 4)], bd: mb(q.bd, [-0.2, 0.1, -0.3], po), bg: mb(q.bg, [-1.35 + 0.08 * h(T, 9), 0.1, -0.5], po) };
    const PP: V3 = [1.12, 0, -0.05], cu = pieds(PP, -0.62, EP, { ...respire(debout(T, 1), T, 1), torse: 0.03, tete: [-0.1, 0.08, 0.12 * h(T, 1.8)], bg: [-0.8, -0.42, -1.6], bd: [-0.55, 0.12, -1.5] });
    return [nour(c, m.p, m.ry, q2, po > 0.5 ? F("normal", "doux", "sourire", [0.6, 0], ["joues"]) : F("normal", "colere", "pince", [0.3, 0.2], ["joues"]), { cas: "oreilles", ouv: 0, etat: { saisit: ["chaise", "~coussin", "dossier"] } }), papi(c, PP, -0.62, cu, F("grand", "haut", "ferme", [-0.6, 0.3]), { ouv: 0 })];
  }
  if (p === "s9p2") {
    // le casque quitte ses oreilles et se pose sur les cerises
    const k = k01(T, e.c("s9p2") + 0.08, e.table), P: V3 = [TABLE[0] - 0.32, 0, -2.3], ry = 0, y0 = pieds(P, ry, EN, { ...respire(debout(T, 2), T, 2), torse: 0.24 * k, tete: [0.05 * h(T, 2), 0.02 + 0.3 * k, 0.04 * h(T, 3)] }), sq = squelette(P, ry, y0, EN), M = mixM4(sq.tete, CASQUE_TABLE, k), q = saisir(P, ry, EN, y0, { g: pt(M, [0.72, 0.42, 0]), d: pt(M, [-0.72, 0.42, 0]) }, 1 - 0.5 * k01(T, e.table + 0.12, e.table + 0.4));
    return [nour(c, P, ry, q, F("bas", "doux", "doux", [0, 0.5]), { cas: "non", ouv: 0, plus: (L) => casque(L, M), etat: { saisit: ["table"] } })];
  }
  if (p === "s9p3") {
    const s = k01(T, e.serviette - 0.12, e.serviette + 0.2), k = k01(T, e.ciseaux - 0.35, e.ciseaux - 0.02), a = duo(c, { serviette: s > 0.5, vent: 0.2 * Math.max(0, 1 - Math.abs(T - e.serviette - 0.2) / 0.4), face: s > 0.5 ? F(k > 0.5 ? "grand" : "normal", "haut", "pince", [0, k > 0.5 ? -0.7 : 0]) : F("normal", "inquiet", "ferme", [0.4, -0.3]), tete: [0.1 * h(T, 2.6), -0.06 - 0.08 * k, 0.05 * h(T, 3)] }), pa = a[0], PN: V3 = [ESC[0], H_ESC, ESC[2]], b = pieds(PN, 0, EN, { ...respire(debout(T, 2), T, 2), torse: 0.18 - 0.14 * k, tete: [0.1 * h(T, 2.1), mel(0.3, 0.02, k), -0.08 * k] });
    const cou = (x: number): V3 => pt(pa.sq.torse, [x, 1.04 + mel(0.5, 0, s), mel(-0.28, 0.0, s)]), T1 = saisir(PN, 0, EN, b, { g: cou(0.44), d: cou(-0.44) }, 1 - k), T2 = saisir(PN, 0, EN, T1, { d: [-0.62, H_ESC + 2.05, ESC[2] + 0.42] }, k), hb: Pose = { ...T2, bg: mb(T2.bg, [0.2, 0.62, -1.5], k) }, ou = 0.5 + 0.5 * h(T, 16);
    return [pa, nour(c, PN, 0, hb, k > 0.6 ? F("normal", "haut", "sourire", [0, 0], ["joues"]) : F("bas", "doux", "pince", [0, 0.6]), { cas: "non", ouv: 0, etat: { touche: ["papi"] }, plus: (L, sq) => { if (s < 0.98 && k < 0.02) { const x = pt(mainDe(sq, "g"), [0, 0, 0]), y = pt(mainDe(sq, "d"), [0, 0, 0]); for (let i = 0; i < 5; i++) bx(L, [mel(y[0], x[0], (i + 0.5) / 5), (x[1] + y[1]) / 2 - 0.3 * (1 - s) - 0.03, x[2] + 0.12 + 0.05 * h(T, 9, i)], [Math.abs(x[0] - y[0]) / 5 + 0.03, 0.72 * (1 - s) + 0.08, 0.06], i % 2 ? "#F0E7D6" : "#E4D8C2", "laine", [0.3 * h(T, 8, i), 0, 0], null, undefined, false); } if (k > 0.1) { const D = pt(mainDe(sq, "d"), [0, 0, 0]); ciseaux(L, vers(D, [D[0] + 0.12, D[1] + 0.5, D[2] + 0.12]), 0.2 + 0.6 * ou * k01(T, e.ciseaux - 0.1, e.ciseaux), 0.9); } } })];
  }
  if (p === "s12p1") {
    // joue contre joue ; la chaise vide est pour nous
    const PP: V3 = [-0.68, 0, -0.18], PN: V3 = [0.2, 0.24, -0.14], k = k01(T, e.tend, e.tend + 0.35), b = h(T, 2.1), sh = 0.02 * b, qp0 = pieds(PP, 0.1, EP, { ...respire(debout(T, 1), T, 1), roulis: sh, tete: [0.08, 0.04, -0.12 + 0.03 * b], bg: [0.05, 0.05, -0.2], bd: [-0.2, 0.1, -0.5] }), qp = { ...qp0, bd: mb(qp0.bd, [-0.95 + 0.06 * h(T, 5), 0.28, -0.6], fen(T, e.tend + 0.9, e.tend + 1.2, 99, 100)) }, main: V3 = m3([0.75, 1.3, 0.3], [0.86, 1.72 + 0.03 * h(T, 4), 0.62], k), qn = saisir(PN, 0.06, EN, pieds(PN, 0.06, EN, { ...respire(debout(T, 2), T, 2), roulis: sh + 0.03, tete: [mel(0, 0.06, k), 0.02 - 0.05 * Math.abs(h(T, 3.3)) * k, 0.13 + 0.03 * b] }), { g: main, d: [PP[0] + 0.3, 1.42, PP[2] - 0.5] }, 1);
    return [papi(c, PP, 0.1, qp, F("normal", "doux", "sourire", [0, 0], ["joues"]), { ouv: 0, etat: { touche: ["nour"] }, style: { ...PAPI, tenue: "chemise", haut: "#F4EAD6", c2: "#FFFFFF" } }), nour(c, PN, 0.06, qn, F("grand", "doux", "sourire", [0, 0], ["joues"]), { cas: "non", etat: { touche: ["papi"] }, plus: (L, sq) => { const M = tr(null, pt(mainDe(sq, "g"), [0, 0, 0]), [0, 0.1, 0.05 * h(T, 3)]); for (let i = 0; i < 4; i++) bx(L, [-0.21 + 0.14 * i, -0.36 - 0.02 * i, 0.1 + 0.02 * (i % 2)], [0.15, 0.86, 0.07], i % 2 ? "#F0E7D6" : "#E4D8C2", "laine", [0.05 * h(T, 4, i), 0, 0], M, undefined, false); for (const y of [-0.62, -0.7]) bx(L, [0, y, 0.12], [0.56, 0.045, 0.1], "#D8263C", "laine", undefined, M, undefined, false); } })];
  }
  if (p === "s10p5") {
    // retour : il est debout, un bras en l'air
    const u = T - e.retour, P: V3 = DANSEUR, q = pieds(P, 0.12, EP, { ...respire(debout(T, 1), T, 1, 0.5), torse: -0.05, roulis: 0.05 * Math.exp(-u * 3) * h(T, 14), tete: [0.25 * k01(u, 0.15, 0.4), -0.2 + 0.2 * k01(u, 0.15, 0.4), 0.05], bg: [-0.35, 0.85, -0.3], bd: [-3.0 + 0.05 * h(T, 13), 0.12, -0.1] }), qn = pieds(NOUR_SCENE, -1.05, EN, { ...respire(debout(T, 2), T, 2), torse: -0.06, tete: [-0.2, -0.12, 0], bg: [-1.35, -0.42, -1.8], bd: [-1.3, -0.42, -1.8] });
    return [papi(c, P, 0.12, q, F("joie", "haut", "sourire", [0, 0], ["joues", "sueur"]), { ouv: 0, etat: { apparait: true, touche: ["chaise"] } }), nour(c, NOUR_SCENE, -1.05, qn, F("grand", "haut", "o", [-0.6, 0], ["joues"], 1), { cas: "non", ouv: 1, etat: { apparait: true } })];
  }
  const acc = p === "s9p4" ? 1 : 0, toute = p === "s10p2" ? k01(T, e.nuit - 0.4, e.nuit - 0.05) : 0, oh = p === "s10p1" ? 1 : 0, eff = p === "s10p3" ? k01(T, e.meches[0], e.meches[0] + 0.3) : p === "s10p4" ? 1 : 0;
  return duo(c, { torseN: acc ? 0.05 : 0.12, faceN: acc ? F("normal", "haut", "force", [0, 0.1], ["joues"]) : toute > 0.4 ? F("joie", "doux", "doux", [0, 0.2], ["joues"]) : eff ? F("grand", "haut", "o", [0, 0.4], ["joues"]) : F("bas", "doux", "doux", [0, 0.5]), face: oh ? F(T > e.c("s10p1") + 0.75 ? "normal" : "haut", "haut", "doux", [0, -0.2], ["joues"]) : eff ? F("ferme", "haut", "sourire", [0, 0], ["joues"]) : acc ? F("normal", "haut", "pince", [0.4 * h(T, 2), -0.3]) : F("joie", "doux", "sourire", [0, 0], ["joues"]), tete: oh ? [0.18 * h(T, 1.7), -0.1, 0.06 * h(T, 2)] : eff ? [0.16 * h(T, 2.2), -0.14, 0.05] : undefined });
}
// ------------------------------------------------------------------ 5. La scène immense
export const DANSEUR: V3 = [-1.05, 0, 1.0], JEUNE_P: V3 = [0.64, 0, 0.0], NOUR_SCENE: V3 = [1.55, 0, 1.75];
function scene(c: Ctx): ActeurM[] {
  const { T, e } = c, s0 = e.saut, s1 = 2 * e.danseur - e.saut, u = Math.min(1, Math.max(0, (T - s0) / (s1 - s0))), y = 1.55 * 4 * u * (1 - u), air = u > 0 && u < 1, tour = lisse((T - s0 + 0.72) / 0.55), av = fen(T, s0 - 0.16, s0 - 0.04, s0, s0 + 0.08), gr = fen(T, s0 - 0.02, s0 + 0.2, s1 - 0.2, s1), q0 = danse((T - e.scene) * 8.2, 1.05);
  const q: Pose = { y: mel(q0.y ?? 0, 0, gr) - 0.22 * av, torse: mel(q0.torse ?? 0, 0.06, gr), roulis: (q0.roulis ?? 0) * (1 - gr), tete: [(q0.tete?.[0] ?? 0) * (1 - gr) - 0.7 * gr, -0.2, 0], jg: mb(q0.jg, [-1.5, 0.05, 0.05], gr), jd: mb(q0.jd, [1.3, 0.05, 0.1], gr), bg: mb(q0.bg, [-2.6, 0.55, -0.1], gr), bd: mb(q0.bd, [0.75, 0.95, -0.1], gr), pg: mel(q0.pg ?? 0, 1.2, gr), pd: mel(q0.pd ?? 0, 1.5, gr) }, ry = 2 * PI * tour + 1.15 * gr + 0.1;
  const a = papi(c, [DANSEUR[0], y, DANSEUR[2]], ry, q, F(gr > 0.4 ? "joie" : "ferme", "haut", "sourire", [0, 0], ["joues"]), { ouv: 0, etat: { enLair: true, glisse: true } }), yj = papi(c, [JEUNE_P[0], y * 1.06, JEUNE_P[2]], ry, q, F("joie", "haut", "sourire", [0, 0], ["joues"]), { ouv: 0, style: JEUNE, crane: false, etat: { enLair: true, glisse: true } }); yj.id = "jeune"; yj.face = { ...yj.face, traits: ["joues"] }; void air;
  const qn = pieds(NOUR_SCENE, -1.35, EN, { ...respire(debout(T, 2), T, 2), torse: -0.08, tete: [-0.12, -0.16 - 0.14 * gr, 0], bg: [-1.35, -0.42, -1.8], bd: [-0.45, 0.12, -0.6] });
  return [a, yj, nour(c, NOUR_SCENE, -1.35, qn, F("grand", "haut", "o", [-0.6, -0.2], ["joues"]), { cas: "non", ouv: 1, plus: (L, sq) => { const D = pt(mainDe(sq, "d"), [0, 0, 0]); ciseaux(L, vers(D, [D[0] - 0.2, D[1] - 0.35, D[2] + 0.3]), 0.3, 0.82); } })];
}
// ------------------------------------------------------------------ 6. Tous les soirs
function voisin(c: Ctx, i: number, p: V3, ry: number, assis: boolean, o: Partial<ActeurM> & { cible?: V3 } = {}): ActeurM { const { T } = c, ec = 0.93, { cible, ...r } = o, g = cible ? regarde(p, ry, ec, cible, 0.8) : [0, 0, 0], tete: Pose["tete"] = [g[0] + 0.05 * h(T, 2, i), g[1] * 0.5 + 0.04 * h(T, 3, i), 0.08 * h(T, 1.7, i)], b: Pose = assis ? { ...assisSur(T, 0.44, ec, i), tete, bg: [-0.62, -0.08, -0.85], bd: [-0.62, -0.08, -0.85] } : pieds(p, ry, ec, { ...respire(debout(T, i), T, i), tete, bg: [-0.55, -0.35, -1.5], bd: [-0.55, -0.35, -1.5] }); return acteur(r.id ?? `voisin${i}`, p, ry, ec, b, VOISINS[i], yeux(T, F("normal", "haut", "sourire", [0, 0], ["joues"]), 0.3 * i), { posture: assis ? "assis" : "debout", figurant: true, ...r }); }
function soirs(c: Ctx): ActeurM[] {
  const { T, e } = c, act = T < e.soirs[1] ? 0 : T < e.soirs[2] ? 1 : 2, A: ActeurM[] = [];
  for (let i = 0; i < 3; i++) { const y = ETAGE(i), ac = i === act; A.push(...duo(c, { y, id: String(i), figurant: !ac, n: i * 2, face: F(["ferme", "joie", "joie"][i] as "ferme", "haut", "sourire", [0, 0], ["joues"]), faceN: F("bas", "doux", i ? "sourire" : "doux", [0, 0.4]) })); const ci: V3 = [0, y + 2, 0.2]; for (let k = 0; k < i; k++) { const P: V3 = [VX + VDX * k - 0.02, y, 0.12]; if (i === 2 && k === 1) A.push(mireille(c, P, -0.45, { ...assisSur(T, 0.44, EM, 3), tete: [-0.2 + 0.05 * h(T, 2), 0.02, 0.1 * h(T, 1.7)], bg: [-0.62, -0.08, -0.85], bd: [-0.62, -0.08, -0.85] }, F("joie", "haut", "sourire", [0, 0], ["joues"]), { ouv: 0, posture: "assis", figurant: true, etat: { fond: true } })); else A.push(voisin(c, i - 1, P, -0.45, true, { id: `v${i}${k}`, cible: ci })); } }
  return A;
}
/** Chaises apportées par les voisins (plan « toujours zéro cheveu »). */
export const CHAISES_V: Array<{ p: V3; ry: number; c: string }> = [{ p: [-1.72, 0, 0.3], ry: 0.5, c: "#3E7A5A" }, { p: [1.72, 0, 0.3], ry: -0.5, c: "#3A6AA8" }];
function voisins(c: Ctx): ActeurM[] {
  const { T, e } = c, z = k01(T, e.mouche2 - 0.1, e.mouche2 + 0.15), ci: V3 = [0, 2.2, 0.2], A = duo(c, { face: z > 0.5 ? F("haut", "haut", "pince", [0, -0.7]) : F("joie", "haut", "sourire", [0, 0], ["joues"]), faceN: z > 0.5 ? F("grand", "haut", "pince", [0, 0.5]) : F("joie", "haut", "sourire", [0, 0.3], ["joues"]) }), Q = (i: number): V3 => { const q = CHAISES_V[i]; return [q.p[0], 0, q.p[2] + 0.02]; };
  const PM: V3 = [1.42, 0, -1.05], qm = pieds(PM, -0.4, EM, { ...respire(debout(T, 3), T, 3), tete: [-0.4, 0.06, 0.08 * h(T, 2)], bg: [-0.6, -0.38, -1.5], bd: [-0.6, -0.38, -1.5] });
  return [...A, voisin(c, 0, Q(0), 0.5, true, { cible: ci }), voisin(c, 1, Q(1), -0.5, true, { cible: ci }), voisin(c, 3, [-1.42, 0, -1.15], 0.4, false, { cible: ci }), mireille(c, PM, -0.4, qm, F("normal", "haut", "sourire", [-0.5, 0.2], ["joues"]), { ouv: 0, figurant: true, etat: { fond: true } })];
}
/** Le casque posé sur la table (de côté, sur les cerises). */
export const CASQUE_TABLE: M4 = tr(null, [TABLE[0] - 0.32, H_TABLE + 0.05, TABLE[2] - 0.5], [1.36, 0, 0.0], 0.82);

const memo = new Map<number, { d: Donnees; a: ActeurM[] }>();
export function acteurs(d: Donnees, T: number): ActeurM[] {
  const cle = Math.round(T * 1000), m = memo.get(cle); if (m && m.d === d) return m.a;
  const c: Ctx = { d, T, e: E(d), p: H.seg(d, T) }, ou = lieuDe(d, T), a = ou === "salon" ? salon(c) : ou === "miroirs" ? miroirs(c) : ou === "pluie" ? pluie(c) : ou === "facade" ? facade(c) : ou === "rue" ? rue(c) : ou === "entree" ? entree(c) : ou === "palier" ? palier(c) : ou === "sofa" ? sofa(c) : ou === "ecole" ? ecole(c) : ou === "feuilles" ? calendrier(c) : ou === "maquette" ? [] : ou === "scene" ? scene(c) : ou === "soirs" ? soirs(c) : ou === "voisins" ? voisins(c) : cuisine(c);
  if (memo.size > 24) memo.clear(); memo.set(cle, { d, a }); return a;
}
