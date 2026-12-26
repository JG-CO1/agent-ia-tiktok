/** « Règle n°36 » (regle-laisse) — les gens : Gabin (qui raconte), mamie et ses mains, la tante, le voisin serviable, le petit de six ans, la rue. Chaque geste part d'un mot ; toute pose se fond, rien ne saute. PUR. */
import { acteur, F, type ActeurM, type Face, type Style } from "../atelier/persos";
import { debout, pt, tr, type Pose } from "../fleurs/poses";
import { assisSur, bond, flechit, jambeVers, mixP, plante, regarde, respire, saisir, squelette, suit } from "../physique/mouvement";
import { eteint } from "./couleurs";
import { BANC, CHD, E, EG, EM, EP, ET, EV, GAB, GAB2, H, HC, HE, HT, MAM, MINI, OUTILS, PI, QM, alea, borne, efface, fen, garde, gris, k01, lisse, mel, parle, passe, planDe, solRue, t, type Donnees, type Trajet, type V3 } from "./histoire";
import { B, S, TU, Y, boiteOutils, bulle, cartable, chaise3, chiffon, cle, compote, creux, grillePain, lacets, m3, mains, marteau, melM, parapluie, poupee, prisesVelo, rouleau, sacCourses, tartine, tasse, tournevis, assiette, pain, type M4, type Main, type Sq } from "./objets";
import type { ListeO } from "./outils";

// ------------------------------------------------------------------ Styles
export const PEAU_M = "#F2C8A6", PEAU_G = "#F4C49C", PEAU_P = "#F6CFAA";
const GABIN_S: Style = { peau: PEAU_G, poil: "#F2C75A", coupe: "court", iris: "#3E7AA8", tenue: "veste", haut: "#4678B8", bas: "#C9A878", pied: "#E8483A", c2: "#FFF6E4", semelle: "#FFFFFF", mhaut: "tissu" };
const MAMIE_S: Style = { peau: PEAU_M, poil: "#F7F4EE", coupe: "chignon", iris: "#3E86A8", tenue: "tablier", haut: "#E0603E", bas: "#6E4468", pied: "#C8384A", c2: "#FFF1D2", c3: "#F2A92A", jupe: "#7A4A78", court: true, mhaut: "tissu" };
const TANTE_S: Style = { peau: "#E9B48E", poil: "#7A3E22", coupe: "carre", iris: "#5A3A1E", tenue: "manteau", haut: "#1F9C8C", bas: "#3A4468", pied: "#7A3A2A", c2: "#FFF1DC", c3: "#F2C24A", mhaut: "laine", acc: ["boucles"] };
const VOISIN_S: Style = { peau: "#C98F63", poil: "#2A1E18", coupe: "degrade", iris: "#3A2618", tenue: "pull", haut: "#5A62C0", bas: "#4A4038", pied: "#5A3A22", c2: "#F2E8D0", c3: "#F2A92A", mhaut: "laine" };
const PETIT_S: Style = { peau: PEAU_P, poil: "#C2662E", coupe: "meche", iris: "#4E8A46", tenue: "salopette", haut: "#FFD23E", bas: "#3F7FD0", pied: "#E2503A", c2: "#FFF6E0", c3: "#2FA08E" };
type O = Omit<Partial<ActeurM>, "style"> & { rx?: number; mg?: Main; md?: Main; st?: Partial<Style> };
/** Gabin : mèches blondes sous la casquette à l'envers, et sa tartine s'il en a une. */
function gabin(p: V3, ry: number, pose: Pose, face: Face, o: O = {}): ActeurM {
  const { plus, mg = {}, md = {}, st, ...r } = o;
  return acteur("gabin", p, ry, r.ech ?? EG, pose, { ...GABIN_S, ...st }, { ...face, traits: [...(face.traits ?? []), "taches"] }, { ...r, plus: (L, sq, T) => {
    const A = sq.tete, C = "#F2A02A"; B(L, [0, 0.94, -0.03], [0.95, 0.26, 0.93], C, "tissu", A); B(L, [0, 0.83, -0.62], [0.76, 0.06, 0.44], "#D8801C", "tissu", A, [-0.12, 0, 0]); B(L, [0, 0.86, 0.445], [0.5, 0.05, 0.03], "#D8801C", "tissu", A); S(L, [0, 1.08, -0.03], [0.12, 0.06, 0.12], "#D8801C", "tissu", A);
    for (let i = 0; i < 7; i++) B(L, [-0.36 + i * 0.12, 0.76 + 0.05 * (i % 2), 0.45], [0.12, 0.23, 0.12], i % 3 === 1 ? "#FFDE82" : "#F2C75A", "mat", A, [0.55 - 0.1 * (i % 2), 0, 0.35 - i * 0.12]); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) B(L, [s * 0.46, 0.66 - i * 0.08, 0.16 - i * 0.2], [0.13, 0.2, 0.16], i % 2 ? "#FFDE82" : "#F2C75A", "mat", A, [0, 0, s * (0.65 + 0.1 * i)]);
    mains(L, sq, 0, 0, PEAU_G, mg, md); plus?.(L, sq, T);
  } });
}
/** Mamie : tablier à grandes poches, joues, et ses mains (effacement lu sur la vidéo, sauf `eg`, `ed` imposés). `gr` : ses couleurs s'éteignent avec elle. */
function mamie(d: Donnees | null, T: number, p: V3, ry: number, pose: Pose, face: Face, o: O & { eg?: number; ed?: number; gr?: number; manteau?: boolean } = {}): ActeurM {
  const { plus, mg = {}, md = {}, st, eg, ed, gr, manteau, ...r } = o, g = Math.min(0.75, gr ?? (d ? gris(d, T) : 0)), c = (x: string) => eteint(x, g), G = eg ?? (d ? efface(d, T, "g") : 0), D = ed ?? (d ? efface(d, T, "d") : 0);
  const S0: Style = manteau ? { ...MAMIE_S, tenue: "manteau", haut: c("#8A3E6A"), c2: c("#F2D8E4"), c3: c("#F2A92A"), bas: c("#6E4468"), pied: c("#C8384A"), jupe: undefined, mhaut: "laine" } : { ...MAMIE_S, haut: c("#E0603E"), c2: c("#FFF1D2"), c3: c("#F2A92A"), bas: c("#6E4468"), jupe: c("#7A4A78"), pied: c("#C8384A") };
  return acteur("mamie", p, ry, EM, pose, { ...S0, ...st }, { ...face, traits: [...(face.traits ?? []), "rides", ...(g < 0.5 ? (["joues"] as const) : [])] }, { ...r, plus: (L, sq, Q) => {
    if (!manteau) { for (const s of [-1, 1]) { B(L, [s * 0.21, 0.3, 0.295], [0.32, 0.3, 0.05], c("#F2C04A"), "tissu", sq.torse); B(L, [s * 0.21, 0.44, 0.32], [0.33, 0.04, 0.02], c("#D8962A"), "tissu", sq.torse); } B(L, [0.24, 0.5, 0.31], [0.05, 0.2, 0.03], c("#3F8FE0"), "bois", sq.torse); }
    else { S(L, [0, 1.0, 0.02], [0.78, 0.26, 0.7], c("#F2A92A"), "laine", sq.torse); }
    mains(L, sq, G, D, PEAU_M, mg, md); plus?.(L, sq, Q);
  } });
}
const tante = (T: number, p: V3, ry: number, pose: Pose, face: Face, o: O & { sacs?: boolean } = {}): ActeurM => { const { plus, mg = {}, md = {}, st, sacs, ...r } = o; return acteur("tante", p, ry, ET, pose, { ...TANTE_S, ...st }, { ...face, traits: [...(face.traits ?? []), "cils", "joues"] }, { ...r, plus: (L, sq, Q) => { S(L, [0, 1.0, 0.02], [0.8, 0.24, 0.72], "#F2785A", "laine", sq.torse); B(L, [0.18, 0.66, 0.31], [0.2, 0.6, 0.06], "#F2785A", "laine", sq.torse, [0, 0, 0.08]); mains(L, sq, 0, 0, "#E9B48E", mg, md); if (sacs) { sacCourses(L, tr(sq.coudeG, [0, -0.12, 0.02], [Math.PI * 0, 0, 0], 0.8), "#C89A5E", 1); } plus?.(L, sq, Q); } }); void T; };
const voisin = (T: number, p: V3, ry: number, pose: Pose, face: Face, o: O = {}): ActeurM => { const { plus, mg = {}, md = {}, st, ...r } = o; return acteur("voisin", p, ry, EV, pose, { ...VOISIN_S, ...st }, { ...face, traits: [...(face.traits ?? []), "moustache"] }, { ...r, plus: (L, sq, Q) => { mains(L, sq, 0, 0, "#C98F63", mg, md); plus?.(L, sq, Q); } }); void T; };
/** Le petit de six ans : lacets énormes ; `x` = doigts qui lui restent (0..1 par main). */
function petit(p: V3, ry: number, pose: Pose, face: Face, o: O & { eg?: number; ed?: number; bonnet?: number; noue?: number } = {}): ActeurM {
  const { plus, mg = {}, md = {}, st, eg = 1, ed = 0.6, bonnet = 0, noue = 0, ...r } = o;
  return acteur("petit", p, ry, r.ech ?? EP, pose, { ...PETIT_S, ...st }, { ...face, traits: [...(face.traits ?? []), "joues", "taches"] }, { ...r, plus: (L, sq, T) => { mains(L, sq, eg, ed, PEAU_P, { gros: 0.022, ...mg }, { gros: 0.022, ...md }); for (const P of [sq.piedG, sq.piedD]) if (P) lacets(L, P, T, noue); if (bonnet > 0) bonnetLaine(L, sq.tete); plus?.(L, sq, T); } });
}
export function bonnetLaine(L: ListeO, A: M4): void { B(L, [0, 0.97, -0.02], [0.97, 0.34, 0.97], "#2FA08E", "laine", A); B(L, [0, 0.8, 0.0], [1.02, 0.17, 1.03], "#FFF1DC", "laine", A); S(L, [0, 1.26, -0.02], [0.34, 0.34, 0.34], "#FFF1DC", "laine", A); }

// ------------------------------------------------------------------ Gestes communs
/** Bouche ouverte quand il ou elle parle à l'image (`parle` : lu par le contrôle de cadrage). */
const LV = (v: 0 | 1 | 2) => ({ ouv: v, parle: v > 0 });
const av = (p: V3, ry: number, v: V3, e = 1): V3 => [p[0] + (v[0] * Math.cos(ry) + v[2] * Math.sin(ry)) * e, p[1] + v[1] * e, p[2] + (-v[0] * Math.sin(ry) + v[2] * Math.cos(ry)) * e];
const deb = (p: V3, ry: number, ech: number, T: number, g = 0, o: Partial<Pose> = {}): Pose => plante(p, ry, ech, respire({ ...debout(T, g), ...o }, T, g));
const RIT = F("joie", "haut", "rire"), CONTENT = F("joie", "haut", "sourire"), CALME = F("normal", "doux", "doux"), EPATE = F("grand", "haut", "o");
const OUVERTE: Main = { plie: 0.02, ec: 0.16, pouce: 0 }, SERRE: Main = { plie: 0.85, ec: 0.02, pouce: 1 }, TIENT: Main = { plie: 0.5, ec: 0.04, pouce: 0.7 }, MOU: Main = { plie: 0.25, ec: 0.05, pouce: 0.35 };
const melN = (a: Main, b: Main, k: number): Main => { const f = (x: Main, i: number) => (Array.isArray(x.plie) ? x.plie[i] : (x.plie ?? 0.2)); return { plie: [0, 1, 2, 3].map((i) => mel(f(a, i), f(b, i), k)), ec: mel(a.ec ?? 0.05, b.ec ?? 0.05, k), pouce: mel(a.pouce ?? 0.3, b.pouce ?? 0.3, k), cam: mel(a.cam ?? 0, b.cam ?? 0, k) }; };

// ------------------------------------------------------------------ Passants
const HAB: Style[] = [
  { peau: "#8A5A3C", poil: "#1E1614", coupe: "chignon", tenue: "chemise", haut: "#E2506A", bas: "#4A3A5A", pied: "#5A2A4A", c2: "#FFE0D0", c3: "#F2B52A", jupe: "#4A3A6A", court: true },
  { peau: "#E8B48C", poil: "#6A4A30", coupe: "court", tenue: "pull", haut: "#3F8FE0", bas: "#3A3A4A", pied: "#4A2E20", c2: "#DCE8F8", c3: "#FFFFFF" },
  { peau: "#F2C49C", poil: "#C8602F", coupe: "queue", tenue: "robe", haut: "#2F9A7E", bas: "#3E4A6A", pied: "#5A3A2A", c2: "#D8F2E4", c3: "#F0785A" },
  { peau: "#6E4630", poil: "#1A1210", coupe: "afro", tenue: "hoodie", haut: "#F2943A", bas: "#2E3A4A", pied: "#F2EEE6", c2: "#FFE8C8" },
  { peau: "#E0A880", poil: "#C8C4BC", coupe: "couronne", tenue: "costume", haut: "#8A6A4A", bas: "#5A4A3A", pied: "#4A2A1A", c2: "#E8D8C0", c3: "#5A8A7A", acc: ["lunettes", "noeud"] },
  { peau: "#C98F63", poil: "#17151C", coupe: "degrade", tenue: "chemise", haut: "#F2C24A", bas: "#3A4A6A", pied: "#8A4A2A", c2: "#FFF4D8" },
  { peau: "#F4CDA8", poil: "#4A2E1E", coupe: "long", tenue: "tshirt", haut: "#E0708A", bas: "#4A5A8A", pied: "#FFFFFF", c2: "#FFE8EE", c3: "#4F8AB8" },
  { peau: "#B87A50", poil: "#2A1A14", coupe: "boucles", tenue: "tablier", haut: "#6A8A4A", bas: "#4A4038", pied: "#3A2A20", c2: "#E8E4C8" },
];
const FIG = { figurant: true } as const;
type OP = O & { eg?: number; ed?: number };
const passant = (id: string, i: number, p: V3, ry: number, e: number, pose: Pose, face: Face, o: OP = {}): ActeurM => { const { plus, mg = {}, md = {}, st, eg = 0, ed = 0, ...r } = o, q = HAB[i % 8]; return acteur(id, p, ry, e, pose, { ...q, ...st }, face, { ...r, plus: (L, sq, T) => { mains(L, sq, eg, ed, q.peau, mg, md); plus?.(L, sq, T); } }); };
/** Une promenade de fond : va de `a` à `b` à vitesse `v`, en passant en `a` à l'instant `t0`. */
const flane = (id: string, i: number, T: number, a: [number, number], b: [number, number], t0: number, v = 1.5, e = 0.98, face: Face = CALME, sol: (x: number, z: number) => number = solRue): ActeurM => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = suit({ pts: [a, b], cum: [0, l], l, t0, t1: t0 + l / v + 0.32, v, acc: 0.32, ry0: Math.atan2(b[0] - a[0], b[1] - a[1]) }, T, e, sol); return passant(id, i, m.p, m.ry, e, m.pose, face, { ...FIG }); };
/** Quelqu'un planté dans la rue (hauteur de la pente comprise). */
const la = (x: number, z: number): V3 => [x, solRue(x, z), z];

// ------------------------------------------------------------------ Mamie à sa table
type Qm = { g?: V3; d?: V3; tete?: [number, number, number]; torse?: number; kg?: number; kd?: number; affaisse?: number };
/** Pose de mamie assise ; `affaisse` 0..1 : les épaules tombent, la tête aussi. */
function assise(T: number, q: Qm = {}, p: V3 = MAM.p, ry = MAM.ry): Pose { const a = q.affaisse ?? 0, b = respire(assisSur(T, HC, EM, 0), T, 0.4); const pose: Pose = { ...b, y: (b.y ?? 0) - 0.03 * a, torse: (b.torse ?? 0) + (q.torse ?? 0) + 0.12 * a, tete: [q.tete?.[0] ?? 0, (q.tete?.[1] ?? 0.02) + 0.2 * a, q.tete?.[2] ?? 0] }; return saisir(p, ry, EM, saisir(p, ry, EM, pose, { g: q.g }, q.kg ?? 1), { d: q.d }, q.kd ?? 1); }
const ASSIS_M = { posture: "assis" as const, etat: { touche: ["chaise", "table", "gabin"], saisit: ["table", "chaise"] } };
const REPOS_G: V3 = [0.4, HT + 0.11, -0.5], REPOS_D: V3 = [-0.4, HT + 0.11, -0.5];

// ---- l'ouverture : la tasse traverse la cuisine, la cuillère tourne toute seule
export const BOL: V3 = [-0.68, HT, -0.34];
/** Cible de la main gauche (celle de la tasse). */
function mainTasse(d: Donnees, T: number): V3 { const e = E(d), c = e.c("tasse"), k = lisse(borne((T - c) / (e.boit - c))), re = k01(T, e.q("compte", 0.35), e.q("compte", 0.8)); const a: V3 = m3([1.02, 1.36, -0.52], [0.3, 1.56, -0.62], k); a[1] += 0.12 * Math.sin(PI * k); return m3(a, [0.42, 1.42, -0.55], re); }
export const angleCuillere = (T: number): number => T * 9.5;
function mainCuillere(T: number): V3 { const a = angleCuillere(T); return [BOL[0] + 0.05 * Math.sin(a), 1.7, BOL[2] - 0.02 + 0.05 * Math.cos(a)]; }
function ouverture(d: Donnees, T: number): ActeurM[] {
  const e = E(d), boit = k01(T, e.boit - 0.2, e.boit) * (1 - k01(T, e.q("compte", 0.3), e.q("compte", 0.6)));
  const M = mamie(d, T, MAM.p, MAM.ry, assise(T, { g: mainTasse(d, T), d: mainCuillere(T), tete: [0.12 - 0.06 * boit, mel(0.02, -0.12, boit), 0.03], torse: 0.03 }), F(boit > 0.5 ? "joie" : "normal", "doux", "doux", [0.3, 0.2]), { ...ASSIS_M, mg: { plie: 0.55, ec: 0.03, pouce: 0.6 }, md: { plie: [0.5, 0.55, 0.6, 0.65], ec: 0.02, pouce: 0.9 }, plus: (L, sq) => tasse(L, tasseEn(sq, boit), "#E2503A", { s: 1 }) });
  // Gabin compte ses doigts : un doigt se lève à chaque battement
  const c = e.c("compte"), n = borne((T - c - 0.12) / Math.max(0.3, e.fc("compte") - c - 0.35)) * 5, { p, ry } = GAB, b = respire(assisSur(T, HC, EG, 0), T, 1), tq: [number, number, number] = [mel(0.1, 0.42, k01(T, c - 0.05, c + 0.2)), 0.04 + 0.03 * Math.sin(T * 9), 0.05];
  const pose = saisir(p, ry, EG, { ...b, tete: tq }, { g: av(p, ry, [0.7, 1.86 + 0.02 * Math.sin(T * 10), 0.42], EG), d: av(p, ry, [-0.36, 1.5, 0.52], EG) });
  return [M, gabin(p, ry, pose, F("grand", "haut", "o", [0.5, 0]), { ...ASSIS_M, ouv: 1, mg: { plie: [0, 1, 2, 3].map((i) => 0.95 * (1 - lisse(borne((n - i) / 0.5)))), ec: 0.12, pouce: 1 - lisse(borne((n - 4) / 0.5)) }, md: TIENT, plus: (L, sq) => tartine(L, tr(null, creux(sq, "d", [0, -0.02, 0.05]), [0.35, ry, 0.12], EG * 1.05)) })];
}
/** La tasse au creux de la main gauche, droite, puis inclinée quand elle boit. */
export function tasseEn(sq: Sq, boit = 0): M4 { const c = creux(sq, "g", [0.02, -0.02, 0.1]); return tr(null, [c[0] - 0.1, c[1] - 0.1 - 0.02 * boit, c[2] + 0.04], [-0.5 * boit, 0, 0.12 * boit], EM * 1.1); }

// ------------------------------------------------------------------ La règle : trois « laisse »
/** Un duo : A tient l'objet, B le lui prend à `t0` ; sa main à elle pâlit. */
const effaceP = (T: number, t0: number, q: number): number => q * k01(T, t0 + 0.05, t0 + 0.75);
const J_DAME = garde("dame", (d) => passe([[-1.15, -1.8], [-0.55, 1.5]], 1.9, E(d).c("laisse1"), 2.3, { arrivee: E(d).l1 - 0.35 }));
function laisse1(d: Donnees, T: number): ActeurM[] {
  const e = E(d), m = suit(J_DAME(d), T, 0.94, solRue, { amp: 0.4 }), k = k01(T, e.l1, e.l1 + 0.45), app = k01(T, e.l1 - 0.6, e.l1 - 0.02), pB: V3 = [mel(1.75, 0.92, k01(T, e.l1 - 1.1, e.l1 - 0.35)), 0, 1.35], rB = -0.72;
  const jB = saisir(pB, rB, 1.05, deb(pB, rB, 1.05, T, 2, { torse: 0.16 * app * (1 - k), tete: [0.0, 0.1 * app, 0.06] }), { d: m3(av(pB, rB, [-0.62, 1.05, 0.3], 1.05), m3([0.36, 1.0, 1.72], av(pB, rB, [-0.36, 1.2, 0.5], 1.05), k), app) });
  const A = squelette(m.p, m.ry, m.pose, 0.94), tenue = saisir(m.p, m.ry, 0.94, { ...m.pose, tete: [mel(0.1, 0.35, k), mel(-0.02, 0.3, k), 0] }, { g: m3(av(m.p, m.ry, [0.72, 1.0, 0.2], 0.94), av(m.p, m.ry, [0.55, 1.45, 0.62], 0.94), k) }); void A;
  return [passant("dame", 0, m.p, m.ry, 0.94, tenue, k > 0.5 ? F("grand", "inquiet", "pince", [0.4, 0.5]) : F("normal", "doux", "sourire", [0.3, 0]), { eg: effaceP(T, e.l1 + 0.1, 0.45), mg: melN(SERRE, OUVERTE, k), md: MOU, plus: (L, sq) => { if (k < 0.02) valise(L, sq.coudeG, 0.94); } }),
    passant("jeune", 5, pB, rB, 1.05, jB, F("joie", "haut", "sourire"), { ouv: 0, md: melN(OUVERTE, SERRE, app), mg: MOU, etat: { touche: ["dame"], glisse: true }, plus: (L, sq) => { if (k >= 0.02) { const a = squelette(m.p, m.ry, tenue, 0.94); const Ma = poignee(a.coudeG, 0.94), Mb = poignee(sq.coudeD, 1.05); valise(L, null, 0.94, melM(Ma, Mb, k)); } } }),
    flane("f1", 2, T, [-2.0, -9], [-1.9, 6], e.c("laisse1") - 2.4, 1.5), flane("f2", 4, T, [2.6, 3], [2.3, -14], e.c("laisse1") - 2.6, 1.4)];
}
const poignee = (K: M4, e: number): M4 => { const c = pt(K, [0, -0.56, 0.06]); return tr(null, c, [0, 0.4, 0], e); };
function valise(L: ListeO, K: M4 | null, e: number, M0?: M4): void { const M = M0 ?? poignee(K!, e); B(L, [0, -0.42, 0], [0.86, 0.6, 0.3], "#8A4A2A", "cuir", M); for (const x of [-0.26, 0.26]) B(L, [x, -0.42, 0], [0.08, 0.62, 0.32], "#F2C24A", "cuir", M); B(L, [0, -0.42, 0.155], [0.2, 0.18, 0.02], "#FFF6E0", "papier", M); for (const s of [-1, 1]) TU(L, M, [s * 0.14, -0.13, 0], [s * 0.11, -0.01, 0], 0.045, "#5A2E18", "cuir"); TU(L, M, [-0.12, 0, 0], [0.12, 0, 0], 0.05, "#5A2E18", "cuir"); }
const balai = (L: ListeO, M: M4): void => { Y(L, [0, 0, 0], [0.06, 1.9, 0.06], "#D8A264", "bois", M); B(L, [0, -0.98, 0], [0.5, 0.12, 0.14], "#E2503A", "lisse", M); for (let i = 0; i < 7; i++) B(L, [-0.21 + i * 0.07, -1.14, 0], [0.06, 0.24, 0.12], i % 2 ? "#F2D8A0" : "#E8C888", "papier", M); };
function laisse2(d: Donnees, T: number): ActeurM[] {
  const e = E(d), duo = (x: number, z: number, t0: number, iA: number, iB: number, n: string, eA: number, eB: number, obj: (L: ListeO, M: M4) => void, h: number): ActeurM[] => {
    const k = k01(T, t0 - 0.02, t0 + 0.36), app = k01(T, t0 - 0.5, t0), pA = la(x - 0.62, z), pB = la(x + mel(1.0, 0.72, app), z - 0.15), rA = 0.45, rB = -0.7, oA = av(pA, rA, [0.42, h, 0.62], eA), oB = av(pB, rB, [0.1, h + 0.15, 0.62], eB), o = m3(oA, oB, k);
    const poA = saisir(pA, rA, eA, deb(pA, rA, eA, T, 1, { tete: [mel(0.1, 0.3, k), mel(0, 0.28, k), 0] }), { g: m3(o, av(pA, rA, [0.5, 1.35, 0.6], eA), k), d: av(pA, rA, [-0.35, 1.25, 0.5], eA) }), poB = saisir(pB, rB, eB, deb(pB, rB, eB, T, 3, { torse: 0.14 * app * (1 - k), tete: [0.0, 0.05, 0.05] }), { d: m3(av(pB, rB, [-0.6, 1.1, 0.3], eB), o, app), g: m3(av(pB, rB, [0.6, 1.0, 0.2], eB), av(pB, rB, [0.35, h - 0.1, 0.55], eB), k) });
    return [passant(`${n}a`, iA, pA, rA, eA, poA, k > 0.5 ? F("grand", "inquiet", "pince", [0.4, 0.5]) : CALME, { eg: effaceP(T, t0, 0.45), mg: melN(TIENT, OUVERTE, k), md: MOU }), passant(`${n}b`, iB, pB, rB, eB, poB, CONTENT, { md: TIENT, mg: MOU, etat: { touche: [`${n}a`], glisse: true }, plus: (L) => obj(L, tr(null, o, [0, 0.3, 0.12 * (1 - k)])) })];
  };
  return [...duo(-1.55, 1.7, e.l2, 4, 6, "v", 0.96, 0.92, balai, 1.22), ...duo(1.75, 1.0, e.l3, 3, 1, "w", 0.72, 1.06, (L, M) => { B(L, [0, 0.06, 0], [0.6, 0.44, 0.46], "#C89A5E", "papier", M); B(L, [0, 0.29, 0], [0.12, 0.012, 0.47], "#F2E2B8", "papier", M); }, 1.2), flane("f3", 7, T, [-0.4, -10], [-0.2, -3.4], e.c("laisse2") - 1.6, 1.4)];
}
/** Elle regarde ses deux mains : le bout des doigts s'en va en poussière. */
function tesmains(d: Donnees, T: number): ActeurM[] {
  const e = E(d), p: V3 = [0, 0, 1.6], ry = 0.05, k = k01(T, e.regardeMains, e.regardeMains + 1.1), f = 0.03 * Math.sin(T * 3), pose = saisir(p, ry, 0.94, deb(p, ry, 0.94, T, 1, { tete: [0.02, mel(0.18, 0.26, k), 0.03 * Math.sin(T * 2)] }), { g: av(p, ry, [0.6, 1.72 + f, 0.5], 0.94), d: av(p, ry, [-0.6, 1.72 - f, 0.5], 0.94) });
  return [passant("dame", 0, p, ry, 0.94, pose, F("grand", "inquiet", k > 0.4 ? "o" : "pince", [0, 0.6]), { ouv: 1, eg: mel(0.45, 0.68, k), ed: mel(0.12, 0.62, k), mg: { plie: 0.06, ec: 0.14, pouce: 0 }, md: { plie: 0.06, ec: 0.14, pouce: 0 } }), flane("f4", 5, T, [-2.4, -9], [-2.0, 4], e.c("tesmains") - 1.6, 1.4), flane("f5", 6, T, [2.5, -3], [2.2, -12], e.c("tesmains") - 1.2, 1.4)];
}

// ------------------------------------------------------------------ Le petit de six ans
const PT0: V3 = [-1.7, 0, 1.75];
function lePetit(d: Donnees, T: number, pl: string): ActeurM[] {
  const e = E(d), sa = 0.03 * Math.abs(Math.sin(T * 7)), p: V3 = PT0, ry = 0.16, bon = k01(T, e.bonnet, e.bonnet + 0.3), sq0 = squelette(p, ry, deb(p, ry, EP, T, 0), EP), haut = pt(sq0.tete, [0, 0.95, 0]);
  if (pl === "deuxdoigts") {
    const v = k01(T, e.vv - 0.12, e.vv + 0.22), b = bond(T, e.vv + 0.34, 0.22), P: V3 = [p[0], b.y, p[2]], hop = 0.05 * Math.sin(T * 9) * v; const base = b.enLair ? { ...debout(T, 0), jg: [-0.35, 0, 0.6], jd: [-0.2, 0, 0.5] } as Pose : flechit(P, ry, EP, deb(P, ry, EP, T, 0), b.plie * 0.5);
    const pose = saisir(P, ry, EP, { ...base, tete: [0.02, -0.06 * v, 0.1 * v + hop] }, { d: m3(av(P, ry, [-0.6, 1.2, 0.4], EP), av(P, ry, [-0.98, 2.28, 0.5], EP), v), g: av(P, ry, [0.72, 1.5 + 0.2 * v, 0.45], EP) });
    return [petit(P, ry, pose, F("joie", "haut", "rire"), { ouv: 2, bonnet: 1, md: melN(MOU, { plie: [0, 0, 1, 1], ec: 0.2, pouce: 1 }, v), mg: OUVERTE, etat: { enLair: b.enLair, touche: ["trottoir"] } }), flane("g1", 2, T, [1.6, -4], [1.2, -12], e.c("deuxdoigts") - 0.6, 1.3), flane("g2", 5, T, [2.6, -9], [2.2, 3], e.c("deuxdoigts") - 2.5, 1.3)];
  }
  const gA: V3 = [-2.86, 0, 1.3], rA = 0.98, gB: V3 = [-0.52, 0, 1.3], rB = -0.95, gC: V3 = [-1.72, 0, -0.1], rC = 0.02, monte = fen(T, e.c("petit") - 0.6, e.c("petit") + 0.2, e.bonnet + 0.35, e.bonnet + 0.75), hb = mel(haut[1] + 0.5, haut[1] + 0.02, bon), bouche = pt(sq0.tete, [0.12, 0.16, 0.56]), com = k01(T, e.compote - 0.35, e.compote + 0.1), oc = av(gB, rB, [0.0, 1.5, 0.7], 1.02);
  const comp = m3(oc, [bouche[0] + 0.05, bouche[1] - 0.1, bouche[2] + 0.02], com), pose = saisir(p, ry, EP, deb(p, ry, EP, T, 0, { tete: [mel(0, 0.25, com), 0.02 - 0.05 * com, 0.05 * Math.sin(T * 5)], y: -sa }), { d: av(p, ry, [-0.75, 1.5, 0.4], EP), g: av(p, ry, [0.75, 1.5, 0.35], EP) });
  return [petit(p, ry, pose, com > 0.8 ? F("joie", "haut", "o") : F("joie", "haut", "rire"), { ouv: 1, bonnet: bon > 0.97 ? 1 : 0, md: { plie: [0.05, 0.05, 0.8, 0.8], ec: 0.1 }, mg: OUVERTE, etat: { touche: ["maman", "papa", "trottoir"] } }),
    passant("maman", 6, gA, rA, 1.0, saisir(gA, rA, 1.0, deb(gA, rA, 1.0, T, 1, { torse: 0.16 * monte, tete: [0, 0.32, 0] }), { g: m3(av(gA, rA, [0.6, 1.1, 0.35]), [haut[0] - 0.2, hb + 0.02, haut[2] - 0.26], monte), d: m3(av(gA, rA, [-0.6, 1.1, 0.35]), [haut[0] - 0.42, haut[1] - 0.62, haut[2] + 0.18], monte) }), CONTENT, { mg: TIENT, md: TIENT, etat: { touche: ["petit"] }, plus: (L) => { if (bon <= 0.97) bonnetLaine(L, tr(null, [haut[0], hb - 0.95 * EP, haut[2]], [0, ry, 0], EP)); } }),
    passant("papa", 5, gB, rB, 1.04, saisir(gB, rB, 1.04, deb(gB, rB, 1.04, T, 2, { torse: 0.24 * com, tete: [0, 0.3, 0] }), { d: [comp[0] + 0.05, comp[1] - 0.02, comp[2] - 0.05], g: m3(av(gB, rB, [0.16, 1.32, 0.7], 1.04), av(gB, rB, [0.55, 1.2, 0.4], 1.04), com) }), CONTENT, { md: TIENT, mg: TIENT, etat: { touche: ["petit"] }, plus: (L, sq) => { compote(L, tr(null, comp, [0.1, -0.5, 0.35 * com], 1.0), com > 0.3 ? 0 : 1); if (com > 0.3) Y(L, creux(sq, "g"), [0.11, 0.07, 0.11], "#F2A92A", "lisse"); } }),
    passant("papi", 4, gC, rC, 0.98, saisir(gC, rC, 0.98, deb(gC, rC, 0.98, T, 3, { tete: [0.1, 0.18, 0.05] }), { g: av(gC, rC, [0.34, 2.0, 0.5], 0.98), d: av(gC, rC, [-0.34, 2.0, 0.5], 0.98) }), F("joie", "doux", "sourire"), { mg: SERRE, md: SERRE, plus: (L) => cartable(L, tr(null, av(gC, rC, [0, 2.03 + 0.02 * Math.sin(T * 5), 0.55], 0.98), [0, rC, 0.03 * Math.sin(T * 4)], 1)) })];
}

// ------------------------------------------------------------------ « Elle savait tout faire » : souvenirs dorés
const MDEB: V3 = [0, 0, -1.28];
export function rouleauLance(d: Donnees, T: number): M4 { const e = E(d), u = borne((T - e.lance) / (e.rattrape - e.lance)), arm = k01(T, e.lance - 0.35, e.lance - 0.12) * (1 - k01(T, e.lance - 0.1, e.lance)), fin = k01(T, e.rattrape, e.rattrape + 0.16) * (1 - k01(T, e.rattrape + 0.18, e.rattrape + 0.4)), x = mel(-1.04, 1.04, u), y = 1.6 - 0.16 * arm - 0.14 * fin + 4 * 1.62 * u * (1 - u); return tr(null, [x, y, -0.72], [0, 0, 0.1 - 2 * PI * u], EM); }
function savait(d: Donnees, T: number): ActeurM[] {
  const e = E(d), R = rouleauLance(d, T).elements, u = borne((T - e.lance) / (e.rattrape - e.lance)), y0 = 1.6, x0: V3 = [-1.04, u <= 0 ? R[13] : mel(y0, 1.42, k01(T, e.lance, e.lance + 0.25)), -0.72], x1: V3 = [1.04, u >= 1 ? R[13] : mel(1.35, y0, k01(T, e.lance + 0.1, e.rattrape - 0.05)), -0.72], suitR = Math.sin(PI * u);
  return [mamie(null, T, MDEB, 0, saisir(MDEB, 0, EM, deb(MDEB, 0, EM, T, 0, { tete: [mel(-0.22, 0.22, lisse(u)), 0.02 - 0.42 * suitR, 0.04 * Math.sin(T * 3)], torse: -0.05 * suitR }), { d: x0, g: x1 }), F("normal", "haut", "sourire", [mel(-0.4, 0.4, u), -0.6 * suitR]), { mg: u >= 1 ? SERRE : OUVERTE, md: u <= 0 ? SERRE : OUVERTE, etat: { touche: ["table"] }, plus: (L) => rouleau(L, rouleauLance(d, T)) })];
}
/** Hauteur de la pâte au-dessus de la table (0 = claquée). */
export function pate(d: Donnees, T: number): { y: number; sq: number } { const e = E(d), c = e.claque, h = 0.3 * k01(T, c - 0.42, c - 0.14) * (1 - borne((T - c + 0.13) / 0.13) ** 2); return { y: Math.max(0, h), sq: T < c ? 0 : Math.exp(-(T - c) / 0.16) * Math.cos((T - c) * 16) }; }
function lePain(d: Donnees, T: number): ActeurM[] { const e = E(d), q = pate(d, T), y = HT + 0.24 + q.y - 0.05 * Math.max(0, q.sq), f = 0.02 * Math.sin(T * 14) * k01(T, e.claque + 0.1, e.claque + 0.25); return [mamie(null, T, MDEB, 0, saisir(MDEB, 0, EM, deb(MDEB, 0, EM, T, 0, { torse: 0.04 + 0.2 * (1 - q.y / 0.3), tete: [0.04, 0.12, 0] }), { g: [0.33, y + f, -0.5], d: [-0.33, y - f, -0.5] }), F("normal", "haut", "sourire", [0, 0.5]), { mg: { plie: 0.35, ec: 0.1, pouce: 0.4 }, md: { plie: 0.35, ec: 0.1, pouce: 0.4 }, etat: { touche: ["table"], saisit: ["table"] } })]; }
/** Les rideaux : 0 = roulés en haut, 1 = tombés (petit rebond). */
export function chuteRideau(d: Donnees, T: number): number { if (T >= MINI || H.seg(d, T) !== "rideaux") return 1; const e = E(d), u = (T - e.tombe) / 0.24; return u <= 0 ? 0.06 : u < 1 ? mel(0.06, 1, u * u) : 1 - 0.07 * Math.abs(Math.sin((u - 1) * 4.2)) * Math.exp(-(u - 1) / 1.1); }
export const PRID: V3 = [-0.75, 0, -2.6];
function lesRideaux(d: Donnees, T: number): ActeurM[] { const e = E(d), p = PRID, ry = -0.3, k = k01(T, e.tombe - 0.12, e.tombe + 0.14), ap = 0.02 * Math.sin(T * 5), y = mel(2.5, 1.62, k) + ap; return [mamie(null, T, p, ry, saisir(p, ry, EM, deb(p, ry, EM, T, 0, { torse: mel(-0.06, 0.12, k), tete: [mel(-0.45, 0.12, k01(T, e.tombe + 0.2, e.tombe + 0.45)), mel(-0.35, -0.02, k), 0.05] }), { d: [-1.5, y - 0.05, -2.3], g: [-1.36, y - 0.36, -2.12] }), F(k > 0.8 ? "joie" : "normal", "haut", k > 0.5 ? "rire" : "sourire", [-0.4, -0.4]), { ouv: k > 0.5 ? 1 : 0, mg: SERRE, md: SERRE, plus: (L) => { TU(L, null, [-1.5, 4.5, -4.4], [-1.48, y, -2.22], 0.035, "#F2C24A", "tissu"); TU(L, null, [-1.48, y, -2.22], [-1.36, y - 0.86, -2.05], 0.035, "#F2C24A", "tissu"); S(L, [-1.36, y - 0.9, -2.05], [0.12, 0.16, 0.12], "#E2503A", "tissu"); } })]; }
/** Le vélo retourné sur sa selle, au milieu du garage d'il y a dix ans. */
export const MV0: M4 = tr(tr(null, [0, 1.2, 0.9], [0, PI / 2, 0]), [0, 0, 0], [0, 0, PI], 0.98);
export const roueChante = (d: Donnees, T: number): number => { const e = E(d), u = Math.max(0, T - e.tourne); return 11 * (u - 0.09 * u * u) * k01(T, e.tourne, e.tourne + 0.18); };
function reparer(d: Donnees, T: number): ActeurM[] {
  const e = E(d), p: V3 = [0.25, 0, -0.15], ry = 0.04, a = -T * 0, k = k01(T, e.tourne - 0.3, e.tourne) * (1 - k01(T, e.tourne + 0.1, e.tourne + 0.4)), rg: V3 = pt(MV0, [0, 0.12, 0.78]), b = respire(assisSur(T, 0.42, EM, 0), T, 0); void a;
  const g = m3([1.0, 1.5, 0.45], [rg[0] - 0.1, rg[1] + 0.12, rg[2] - 0.12], k), pose = saisir(p, ry, EM, { ...b, torse: 0.18 - 0.1 * k01(T, e.tourne + 0.2, e.tourne + 0.6), tete: [mel(0.28, -0.35, k01(T, e.tourne + 0.35, e.tourne + 0.7)), 0.12, 0.03] }, { g, d: [-0.35, 1.12, 0.42] });
  const q: V3 = [-1.55, 0, 0.75], rq = 0.75; return [mamie(null, T, p, ry, pose, F("joie", "haut", "sourire"), { posture: "assis", etat: { touche: ["tabouret"], saisit: ["tabouret"] }, mg: { ...OUVERTE, cam: 1 }, md: { ...SERRE, cam: 1 }, plus: (L, sq) => cle(L, tr(null, creux(sq, "d"), [0.3, 0.2, 0.9], 0.9)) }),
    gabin(q, rq, saisir(q, rq, 0.56, deb(q, rq, 0.56, T, 2, { tete: [0.15, -0.02, 0], y: -0.03 * Math.abs(Math.sin(T * 8)) }), { g: av(q, rq, [0.5, 1.75, 0.5], 0.56), d: av(q, rq, [-0.5, 1.75, 0.5], 0.56) }), F("grand", "haut", "rire", [0.3, 0]), { ech: 0.56, ouv: 1, mg: OUVERTE, md: OUVERTE })];
}

// ------------------------------------------------------------------ Quatre-vingts ans, et tout le monde est gentil
function ans80(d: Donnees, T: number): ActeurM[] {
  const e = E(d), s = fen(T, e.souffle - 0.45, e.souffle - 0.08, e.souffle + 0.35, e.souffle + 0.65), ap = k01(T, e.souffle + 0.3, e.souffle + 0.5), cl = (x: number) => 0.13 + 0.12 * Math.abs(Math.sin(T * 11 + x)), clap = (p: V3, ry: number, h: number, ech: number, g: number, f: Face, tq = 0) => ({ pose: saisir(p, ry, ech, deb(p, ry, ech, T, g, { tete: [tq, 0.12, 0.05 * Math.sin(T * 5 + g)] }), { g: av(p, ry, [mel(0.35, cl(g), ap), h, 0.55], ech), d: av(p, ry, [-mel(0.35, cl(g), ap), h, 0.55], ech) }), f });
  const a: V3 = [-1.2, 0, -2.35], b: V3 = [1.2, 0, -2.5], g: V3 = [-1.92, 0, -0.8], q: V3 = [1.86, 0, -0.5], A = clap(a, 0.25, 1.5, ET, 1, RIT, 0.2), BB = clap(b, -0.25, 1.5, EV, 2, RIT, -0.2), G = clap(g, 0.95, 1.55, EG, 3, RIT), Q = clap(q, -0.95, 1.7, EP, 4, RIT);
  return [mamie(d, T, MAM.p, 0, assise(T, { g: [0.5, HT + 0.11, -0.72], d: [-0.5, HT + 0.11, -0.72], torse: 0.2 * s, tete: [0.0, 0.1 * s, 0.02 * Math.sin(T * 3)] }), s > 0.4 ? F("normal", "haut", "o", [0, 0.4]) : ap > 0.5 ? F("joie", "haut", "rire") : F("normal", "haut", "sourire", [0, 0.4]), { ...ASSIS_M, ouv: 1, mg: { plie: 0.1, ec: 0.08 }, md: { plie: 0.1, ec: 0.08 } }), tante(T, a, 0.25, A.pose, A.f, { ouv: 1, ...FIG }), voisin(T, b, -0.25, BB.pose, BB.f, { ouv: 1, ...FIG }), gabin(g, 0.95, G.pose, G.f, { ouv: 1 }), petit(q, -0.95, Q.pose, Q.f, { ouv: 1, eg: 0, ed: 0, noue: 1 })];
}
/** Les objets que les quatre visiteurs lui retirent : [objet, x de départ sur la table, côté du visiteur]. */
export const PRIS: Array<[string, number, 1 | -1, number]> = [["rouleau", -0.42, -1, 1], ["pain", 0.4, 1, 5], ["ouvrage", -0.3, -1, 2], ["marteau", 0.3, 1, 7]];
/** Où est le visiteur `i` : il entre par son côté, prend, sourit, repart (vite : le temps est accéléré). */
export function visite(d: Donnees, T: number, i: number): { x: number; k: number; sort: number } { const e = E(d), v = e.v[i], dt = e.v[1] - e.v[0], a = lisse(borne((T - v + 0.62 * dt) / (0.62 * dt))), s = lisse(borne((T - v - 0.14 * dt) / (0.72 * dt))); return { x: mel(4.4, 1.76, a) + 2.9 * s, k: k01(T, v - 0.05, v + 0.05), sort: s }; }
export function objetPris(d: Donnees, T: number, i: number): { p: V3; k: number } { const [, x0, s] = PRIS[i], q = visite(d, T, i), pose: V3 = [x0, HT + 0.12, -0.32], m: V3 = [s * (q.x - 0.62), 1.55, -0.28]; return { p: m3(pose, m, q.k), k: q.k }; }
function gentil(d: Donnees, T: number): ActeurM[] {
  const e = E(d), R: ActeurM[] = [], n = e.v.filter((v) => T > v).length, gx = (i: number) => (i < 4 ? PRIS[i][1] : 0), kv = n < 4 ? k01(T, (n ? e.v[n - 1] : e.c("gentil") - 0.4) + 0.06, (n ? e.v[n - 1] : e.c("gentil") - 0.4) + 0.26) : k01(T, e.v[3] + 0.06, e.v[3] + 0.3), x = mel(n ? gx(n - 1) : gx(0), n < 4 ? gx(n) : 0, kv), a = 0.45 * gris(d, T) / 0.3;
  R.push(mamie(d, T, MAM.p, 0, assise(T, { g: [x + 0.26, HT + 0.2 + 0.03 * Math.sin(T * 8), -0.5], d: [x - 0.26, HT + 0.2 - 0.03 * Math.sin(T * 8), -0.5], tete: [n < 4 ? 0.35 * PRIS[Math.min(3, n)][2] * lisse(borne((T - e.v[Math.min(3, n)] + 0.25) / 0.2)) * (n < 4 ? 1 : 0) : 0, 0.05, 0], affaisse: a }), n < 2 ? F("normal", "haut", "sourire", [0, 0.3]) : n < 4 ? F("normal", "inquiet", "doux", [0, 0.3]) : F("bas", "triste", "pince", [0, 0.4]), { ...ASSIS_M, mg: TIENT, md: TIENT }));
  for (let i = 0; i < 4; i++) { const q = visite(d, T, i); if (q.x > 4.2 || (q.sort >= 1)) continue; const [, , s, h] = PRIS[i], ech = [1.0, 1.02, 0.94, 1.04][i], p: V3 = [s * q.x, 0, -0.35], dir = q.sort > 0.02 ? 1 : -1, tour = lisse(borne(q.sort / 0.85)), ry = -s * mel(PI / 2 - 0.45, -PI / 2 + 0.25, tour), am = Math.sin(T * 21 + i) * (q.k > 0.5 && q.sort < 0.05 ? 0 : 0.7) * (q.x > 1.9 ? 1 : 0), o = objetPris(d, T, i).p; void dir;
    const base: Pose = { ...debout(T, i), jg: [-0.7 * am, 0, 0.55 * Math.max(0, am)], jd: [0.7 * am, 0, 0.55 * Math.max(0, -am)], pg: 0, pd: 0, torse: 0.12, tete: [0, 0.05, 0.08 * Math.sin(T * 9)] }, md = s > 0 ? "d" : "g", pose = saisir(p, ry, ech, base, { [md]: [o[0], o[1] + 0.03, o[2]] }, k01(T, e.v[i] - 0.16, e.v[i] - 0.02) * (1 - 0.0 * tour));
    R.push(passant(`v${i}`, h, p, ry, ech, pose, RIT, { ...FIG, etat: { glisse: true, touche: ["mamie", "table"] }, mg: TIENT, md: TIENT })); }
  return R;
}
/** La tante lui prend le rouleau des mains. */
const J_TANTE = garde("tante", (d) => passe([[3.6, -1.7], [1.12, -1.36]], 0.9, E(d).c("tante"), 3.4, { arrivee: E(d).prendT - 0.28, ryFin: -0.62 }));
export function rouleauTante(d: Donnees, T: number): M4 { const e = E(d), k = k01(T, e.prendT, e.prendT + 0.42), va = 0.13 * Math.sin((T - e.prendT) * 9) * k01(T, e.prendT + 0.55, e.prendT + 0.8), av0 = 0.12 * Math.sin(T * 7) * (1 - k01(T, e.prendT - 0.35, e.prendT - 0.1)), a: V3 = [-0.32, HT + 0.2, -0.42 + av0], b: V3 = [0.62, HT + 0.2, -0.42 + va], p = m3(a, b, k); p[1] += 0.12 * Math.sin(PI * k); return tr(null, p, [0, mel(0, -0.12, k), -0.12 * Math.sin(PI * k)], EM); }
function laTante(d: Donnees, T: number): ActeurM[] {
  const e = E(d), m = suit(J_TANTE(d), T, ET, () => 0, { amp: 0.5 }), R = rouleauTante(d, T), k = k01(T, e.prendT, e.prendT + 0.5), p: V3 = [-0.38, 0, -1.3], rg = pt(R, [0.42, 0.04, 0]), rd = pt(R, [-0.42, 0.04, 0]), app = k01(T, e.prendT - 0.3, e.prendT), fige: V3 = [0.02, HT + 0.32, -0.45], tb = k01(T, e.prendT + 0.6, e.prendT + 1.2);
  return [mamie(d, T, p, 0.06, saisir(p, 0.06, EM, deb(p, 0.06, EM, T, 0, { torse: mel(0.12, 0.05, k) + 0.08 * tb, y: -0.02 * tb, tete: [mel(0.02, 0.5, app) - 0.25 * tb, mel(0.12, 0.0, app) + 0.28 * tb, 0] }), { g: m3(m3(rg, fige, k), [0.02, HT + 0.12, -0.5], tb), d: m3(m3(rd, [-0.72, HT + 0.32, -0.45], k), [-0.74, HT + 0.12, -0.5], tb) }), tb > 0.4 ? F("bas", "triste", "pince", [0.1, 0.5]) : k > 0.3 ? F("grand", "inquiet", "doux", [0.4, 0]) : F("normal", "haut", "sourire", [0.3 * app, 0.4 * (1 - app)]), { etat: { touche: ["table", "tante"], saisit: ["table"] }, mg: melN(SERRE, OUVERTE, k), md: melN(SERRE, OUVERTE, k), plus: (L) => rouleau(L, R) }),
    tante(T, m.p, m.ry, saisir(m.p, m.ry, ET, { ...m.pose, torse: (m.pose.torse ?? 0) + 0.16 * app, tete: [-0.1, 0.08, 0.06] }, { d: m3(av(m.p, m.ry, [-0.6, 1.2, 0.4]), pt(R, [0.7, 0.08, 0.06]), k01(T, e.prendT - 0.25, e.prendT)), g: m3(av(m.p, m.ry, [0.7, 1.1, 0.4]), pt(R, [0.36, 0.12, 0.14]), k01(T, e.prendT + 0.12, e.prendT + 0.42)) }), F("normal", "haut", parle(d, T, "tante") ? "rire" : "sourire", [-0.3, 0.1]), { ...LV(parle(d, T, "tante")), md: SERRE, mg: SERRE, etat: { touche: ["mamie", "table"], saisit: ["table"] }, sacs: T < e.prendT + 0.02 })];
}
/** Le voisin range la boîte à outils tout en haut de l'armoire. */
export function boiteVoisin(d: Donnees, T: number): M4 { const e = E(d), k = k01(T, e.prendV, e.prendV + 0.4), h = k01(T, e.tourneV + 0.04, e.haut), a: V3 = [0.62, HT + 0.02, -0.42], b: V3 = [1.12, 1.52, -1.72], p = m3(m3(a, b, k), OUTILS, h); p[1] += 0.5 * Math.sin(PI * h) * (h < 1 ? 0.6 : 0); return tr(null, p, [0, 0.12 * Math.sin(PI * k), 0]); }
const J_VOISIN = garde("voisin", (d) => { const e = E(d); return { pts: [[1.14, -2.35], [1.0, -2.72]], cum: [0, 0.396], l: 0.396, t0: e.tourneV - 0.02, t1: e.haut - 0.12, v: 0.8, acc: 0.3, ry0: -0.16, ryFin: -PI + 0.95 } as Trajet; });
function leVoisin(d: Donnees, T: number): ActeurM[] {
  const e = E(d), m0 = suit(J_VOISIN(d), T, EV, () => 0, { amp: 0.2 }), m = { ...m0, ry: mel(-0.16, -PI + 0.95, k01(T, e.tourneV - 0.04, e.haut - 0.06)) }, R = boiteVoisin(d, T), av0 = T < e.tourneV, app = k01(T, e.c("voisin") - 0.3, e.prendV), l = pt(R, [0.44, 0.1, 0]), r = pt(R, [-0.44, 0.1, 0]), leve = k01(T, e.tourneV, e.haut), tb = k01(T, e.haut - 0.5, e.haut);
  // face à nous il a sa droite à gauche de l'image ; de dos, l'inverse : les mains restent sur les côtés de la boîte
  const dos = k01(T, e.tourneV, e.haut - 0.1), pose = saisir(m.p, m.ry, EV, { ...m.pose, torse: (m.pose.torse ?? 0) + 0.25 * app * (1 - k01(T, e.prendV, e.prendV + 0.35)), tete: [mel(-0.15, 0, dos), mel(0.14, -0.35, leve), 0.04] }, { g: m3(l, pt(R, [0.4, 0.02, 0.24]), dos), d: m3(r, pt(R, [0.48, 0.14, -0.1]), dos) });
  return [mamie(d, T, MAM.p, 0, assise(T, { g: m3([0.42, HT + 0.32, -0.5], [0.4, HT + 0.11, -0.52], tb), d: [-0.42, HT + 0.18, -0.5], tete: [mel(0.5, 0.1, tb), mel(-0.12, 0.05, tb), 0], affaisse: mel(0.45, 0.8, tb) }), tb > 0.4 ? F("bas", "triste", "pince", [0, 0.4]) : F("normal", "inquiet", "doux", [0.6, -0.2]), { ...ASSIS_M, mg: OUVERTE, md: SERRE, plus: (L, sq) => tournevis(L, tr(null, creux(sq, "d", [0, 0, 0.02]), [0.4, 0, 0.5], 0.8)) }),
    voisin(T, m.p, m.ry, pose, F("joie", "haut", parle(d, T, "voisin") ? "rire" : "sourire"), { ...LV(parle(d, T, "voisin")), mg: SERRE, md: SERRE, etat: { touche: ["mamie", "armoire", "chaise"], saisit: ["armoire"], glisse: true }, plus: (L) => boiteOutils(L, R, 0) })]; void av0;
}

// ------------------------------------------------------------------ Les courses, la vaisselle, les boutons
function lesCourses(d: Donnees, T: number): ActeurM[] {
  const e = E(d), p: V3 = [-0.55, 0, 1.6], ry = 0.12, k = k01(T, e.prendC, e.prendC + 0.34), app = k01(T, e.prendC - 0.3, e.prendC), q: V3 = [mel(1.7, 1.12, k01(T, e.c("courses") - 0.3, e.prendC)), 0, 1.45], rq = -0.7, ma = av(p, ry, [0.72, 1.06, 0.4], EM), mb = av(p, ry, [-0.66, 1.06, 0.34], EM), oa = m3(ma, av(q, rq, [-0.45, 1.05, 0.5], 1.05), k), ob = m3(mb, av(q, rq, [0.62, 1.0, 0.35], 1.05), k); ob[1] += 0.2 * Math.sin(PI * k); ob[2] += 0.5 * Math.sin(PI * k);
  return [mamie(d, T, p, ry, saisir(p, ry, EM, deb(p, ry, EM, T, 0, { tete: [mel(0.3, 0.05, k), 0.02 + 0.2 * k, 0], torse: 0.04 + 0.06 * k }), { g: ma, d: mb }), k > 0.6 ? F("bas", "triste", "doux", [0, 0.4]) : F("normal", "doux", "doux", [0.4, 0]), { manteau: true, mg: melN(SERRE, OUVERTE, k), md: melN(SERRE, OUVERTE, k) }),
    passant("jeune", 5, q, rq, 1.05, saisir(q, rq, 1.05, deb(q, rq, 1.05, T, 2, { torse: 0.16 * app * (1 - k), tete: [0, 0.06, 0.05] }), { d: m3(av(q, rq, [-0.6, 1.1, 0.3], 1.05), [oa[0] + 0.14 * (1 - k), oa[1] + 0.05 * (1 - k), oa[2] + 0.12 * (1 - k)], app), g: m3(av(q, rq, [0.62, 1.0, 0.3], 1.05), ob, k) }), RIT, { ouv: 0, md: SERRE, mg: SERRE, etat: { touche: ["mamie"], glisse: true }, plus: (L) => { sacCourses(L, tr(null, oa, [0, 0.4, 0.05 * Math.sin(T * 6)], 0.95), "#C89A5E", 0); sacCourses(L, tr(null, ob, [0, -0.3, 0.05 * Math.sin(T * 6 + 1)], 0.95), "#D8B47A", 2); } }), flane("c1", 6, T, [2.7, -8], [2.4, 4], e.c("courses") - 3.2, 1.4), flane("c2", 3, T, [-2.6, -4], [-2.4, -14], e.c("courses") - 1.0, 1.4)];
}
export const BASSINE: V3 = [-0.2, HT, -0.2];
function laVaisselle(d: Donnees, T: number): ActeurM[] {
  const e = E(d), p: V3 = [-0.38, 0, -1.3], k = k01(T, e.prendA, e.prendA + 0.34), app = k01(T, e.prendA - 0.32, e.prendA), q: V3 = [1.08, 0, -1.3], rq = -0.55, fr = 0.05 * Math.sin(T * 13) * (1 - app), a: V3 = [0.06, HT + 0.36, -0.5], b: V3 = [0.6, HT + 0.4, -0.42], o = m3(a, b, k);
  return [mamie(d, T, p, 0.05, saisir(p, 0.05, EM, deb(p, 0.05, EM, T, 0, { torse: 0.08, tete: [mel(0.05, 0.45, app), 0.12 + 0.14 * k, 0] }), { g: m3([o[0] - 0.22, o[1] - 0.06, o[2]], [-0.14, HT + 0.36, -0.5], k), d: [-0.5 + fr, HT + 0.38 - 0.06 * k, -0.52] }), k > 0.6 ? F("bas", "triste", "pince", [0.2, 0.4]) : F("normal", "doux", "doux", [0.2, 0.3]), { etat: { touche: ["table"], saisit: ["table"] }, mg: melN(TIENT, OUVERTE, k), md: TIENT, plus: (L, sq) => { B(L, creux(sq, "d", [0, -0.02, 0.02]), [0.24, 0.12, 0.17], "#F2C24A", "laine", null, [0, 0.3, 0.2]); } }),
    passant("voisine", 2, q, rq, 0.96, saisir(q, rq, 0.96, deb(q, rq, 0.96, T, 2, { torse: 0.14 * app, tete: [-0.05, 0.05, 0.06] }), { d: m3(av(q, rq, [-0.6, 1.2, 0.35], 0.96), [o[0] + 0.26, o[1] - 0.04, o[2]], app), g: av(q, rq, [0.5, 1.3, 0.55], 0.96) }), RIT, { md: TIENT, mg: TIENT, etat: { touche: ["table", "mamie"], saisit: ["table"] }, plus: (L, sq) => { assiette(L, tr(null, o, [1.15, 0.15, 0], 1.1)); chiffon(L, tr(null, creux(sq, "g"), [0, 0, 0], 0.9)); } })];
}
function lesBoutons(d: Donnees, T: number): ActeurM[] {
  const e = E(d), p: V3 = [-0.55, 0, 1.9], ry = 0.5, q: V3 = [1.0, 0, 2.3], rq = -1.12, n = (T - e.c("boutons")) * 2.4, y = 1.62 - 0.17 * Math.min(3, Math.floor(n) + lisse(borne((n % 1) / 0.4))), c = av(p, ry, [0.12, 0, 0.42], EM), w = 0.035 * Math.sin(T * 15);
  return [mamie(d, T, p, ry, deb(p, ry, EM, T, 0, { tete: [-0.22, 0.26, 0.02 * Math.sin(T * 1.4)], torse: 0.06, bg: [0.02, 0.16, -0.18], bd: [0.02, 0.16, -0.18] }), F("bas", "triste", "pince", [0.2, 0.5]), { manteau: true, mg: MOU, md: MOU }),
    tante(T, q, rq, saisir(q, rq, ET, deb(q, rq, ET, T, 1, { torse: 0.15, tete: [0.05, 0.14, 0.05] }), { g: [c[0] + 0.12, y + w, c[2] + 0.12], d: [c[0] + 0.14, y - 0.04 - w, c[2] - 0.12] }), F("joie", "haut", "sourire"), { mg: TIENT, md: TIENT, etat: { touche: ["mamie"] } })];
}
/** On l'aidait : trois personnes à la fois autour de sa chaise. */
function onAidait(d: Donnees, T: number): ActeurM[] {
  const p = CHD, a: V3 = [-1.36, 0, 2.3], b: V3 = [0.02, 0, 1.32], c: V3 = [1.32, 0, 2.35], ra = 0.9, rb = 0, rc = -0.95, k = k01(T, E(d).c("aidait") - 0.4, E(d).q("aidait", 0.55)), w = 0.03 * Math.sin(T * 12), tq = squelette(p, 0, assise(T, { affaisse: 0.8 }, p), EM);
  const ep = pt(tq.torse, [0.62, 1.02, 0.0]), eq = pt(tq.torse, [-0.62, 1.02, 0.0]);
  return [mamie(d, T, p, 0, assise(T, { g: [0.27, 0.84, 2.9], d: [-0.27, 0.84, 2.9], affaisse: 0.8, tete: [0, 0.04, 0.02 * Math.sin(T * 2)] }, p), F("bas", "triste", "doux", [0, 0.4]), { ...ASSIS_M, mg: MOU, md: MOU, plus: (L, sq) => { for (const s of [-1, 1]) B(L, [s * 0.36, 0.98, 0.0], [0.72, 0.14, 0.7], "#8FA0D8", "laine", sq.torse, [0, 0, -s * 0.18]); } }),
    tante(T, a, ra, saisir(a, ra, ET, deb(a, ra, ET, T, 1, { torse: 0.12, tete: [0, 0.16, 0.05] }), { g: [eq[0] - 0.12, eq[1] - 0.3 + w, eq[2] + 0.3], d: [eq[0] - 0.14, eq[1] - 0.5 + w, eq[2] + 0.5] }), RIT, { mg: TIENT, md: TIENT, etat: { touche: ["mamie", "chaise", "voisin"] } }),
    voisin(T, b, rb, saisir(b, rb, EV, deb(b, rb, EV, T, 2, { torse: 0.1, tete: [0, 0.3, 0.04 * Math.sin(T * 3)] }), { g: [ep[0] - 0.06, ep[1] + 0.1 - w, ep[2] - 0.1], d: [eq[0] + 0.14, eq[1] + 0.12 + w, eq[2] - 0.12] }), F("joie", "haut", "sourire"), { md: TIENT, mg: MOU, etat: { touche: ["mamie", "chaise", "tante", "gabin", "table"], saisit: ["chaise"] } }),
    gabin(c, rc, saisir(c, rc, EG, deb(c, rc, EG, T, 3, { torse: 0.14, tete: [0, 0.12, 0] }), { g: m3(av(c, rc, [0.3, 1.4, 0.6], EG), [0.68, 1.34, 3.0], k), d: m3(av(c, rc, [-0.3, 1.4, 0.6], EG), [0.66, 1.3, 2.74], k) }), F("joie", "haut", "sourire"), { mg: TIENT, md: TIENT, etat: { touche: ["mamie", "chaise", "voisin"] }, plus: (L, sq) => { const h = creux(sq, "g", [0, -0.02, 0.04]); tasse(L, tr(null, [h[0] - 0.12, h[1] - 0.12, h[2] - 0.1], [0, 0.4, 0], 0.95), "#5A8AE0"); } })];
}
/** On l'effaçait : elle ne bouge plus ; derrière la table, tout le monde s'agite. */
function onEffacait(d: Donnees, T: number): ActeurM[] {
  const p = CHD, c = E(d).c("effacait"), u = T - c, va = (id: string, i: number, x0: number, v: number, z: number, e0: number, f: Face, porte: (L: ListeO, sq: Sq) => void): ActeurM => { const m = suit({ pts: [[-30, z], [30, z]].map(([x, y]) => [v > 0 ? x : -x, y] as [number, number]), cum: [0, 60], l: 60, t0: T - u - (30 + (v > 0 ? x0 : -x0)) / Math.abs(v) - 0.16, t1: c + 100, v: Math.abs(v), acc: 0.32, ry0: v > 0 ? PI / 2 : -PI / 2 }, T, e0, () => 0); const jt = { pts: [[v > 0 ? -30 : 30, z], [v > 0 ? 30 : -30, z]] as [number, number][], cum: [0, 60], l: 60, t0: c - (30 + (v > 0 ? x0 : -x0)) / Math.abs(v) - 0.16, t1: 0, v: Math.abs(v), acc: 0.32, ry0: v > 0 ? PI / 2 : -PI / 2 }; jt.t1 = jt.t0 + 60 / Math.abs(v) + 0.32; void m; const n = suit(jt, T, e0, () => 0, { amp: 0.6 }); const h1 = av(n.p, n.ry, [0.3, 1.4, 0.55], e0), h2 = av(n.p, n.ry, [-0.3, 1.4, 0.55], e0); return passant(id, i, n.p, n.ry, e0, saisir(n.p, n.ry, e0, n.pose, { g: h1, d: h2 }), f, { ...FIG, mg: TIENT, md: TIENT, plus: porte, etat: { touche: ["table", "chaise"] } }); };
  return [mamie(d, T, p, 0, assise(T, { g: [0.27, 0.84, 2.92], d: [-0.27, 0.84, 2.92], affaisse: 1, tete: [0.02, 0.1, 0.015 * Math.sin(T * 1.3)] }, p), F("bas", "triste", "triste", [0, 0.6]), { ...ASSIS_M, mg: { plie: 0.12, ec: 0.07 }, md: { plie: 0.12, ec: 0.07 } }),
    va("h1", 1, -2.5, 3.0, -1.13, 1.02, RIT, (L, sq) => { for (let i = 0; i < 4; i++) assiette(L, tr(null, [creux(sq, "g")[0] * 0.5 + creux(sq, "d")[0] * 0.5, creux(sq, "g")[1] + 0.02 + i * 0.07, creux(sq, "g")[2] * 0.5 + creux(sq, "d")[2] * 0.5], undefined, 1)); }),
    va("h2", 2, 2.7, -2.6, -2.78, 0.95, CONTENT, (L, sq) => sacCourses(L, tr(null, [creux(sq, "g")[0], creux(sq, "g")[1] + 0.28, creux(sq, "g")[2]], [0, 0.4, 0], 0.9), "#C89A5E", 1)), va("h3", 7, -5.2, 3.2, -1.13, 1.05, RIT, (L, sq) => pain(L, tr(null, [creux(sq, "g")[0], creux(sq, "g")[1], creux(sq, "g")[2]], [0, 0.4, 0], 0.9))), va("h4", 6, 5.0, -3.0, -2.78, 0.98, RIT, (L, sq) => balai(L, tr(null, [creux(sq, "g")[0], creux(sq, "g")[1] + 0.1, creux(sq, "g")[2]], [0, 0, 0.35]))), va("h5", 5, 7.6, -3.2, -2.78, 1.03, CONTENT, (L, sq) => { const m = creux(sq, "g"); B(L, [m[0], m[1] + 0.1, m[2]], [0.6, 0.44, 0.46], "#C89A5E", "papier"); })];
}

// ------------------------------------------------------------------ Dimanche ; pardon, merci
/** Gabin assis au bout de la table (la main droite vers elle). */
function gabinTable(d: Donnees, T: number, face: Face, q: { d?: V3; g?: V3; tete?: [number, number, number]; torse?: number; md?: Main; mg?: Main; plus?: ActeurM["plus"] } = {}): ActeurM { const { p, ry } = GAB, b = respire(assisSur(T, HC, EG, 0), T, 1.2), v = parle(d, T, "gabin"); return gabin(p, ry, saisir(p, ry, EG, { ...b, torse: (b.torse ?? 0) + (q.torse ?? 0.04), tete: q.tete ?? [-0.35, 0.05, 0] }, { d: q.d ?? QM, g: q.g ?? av(p, ry, [0.38, 0.98, 0.55], EG) }), face, { ...ASSIS_M, etat: { touche: ["chaise", "tabouret", "table", "mamie"], saisit: ["table", "tabouret"] }, ...LV(v), md: q.md ?? MOU, mg: q.mg ?? MOU, plus: q.plus }); }
function dimanche(d: Donnees, T: number, pl: string): ActeurM[] {
  const e = E(d), va = k01(T, e.pose - 0.35, e.prise), serre = k01(T, e.vide - 0.12, e.vide + 0.42), regard = k01(T, e.prise, e.prise + 0.4), tr1 = pl === "rien" ? 1 : 0, dessus: V3 = [QM[0] + 0.12, QM[1] - 0.06, QM[2] + 0.3], h = m3([0.4, HT + 0.11, -0.55], dessus, va); h[1] += 0.2 * Math.sin(PI * va) * (va < 1 ? 1 : 0); void tr1;
  return [mamie(d, T, MAM.p, 0.12, assise(T, { g: h, d: [-0.42, HT + 0.11, -0.55], tete: [mel(0.35, 0.55, va), 0.0, 0.05], affaisse: 0.7 }, MAM.p, 0.12), F("normal", "triste", "doux", [0.5, 0.1]), { ...ASSIS_M, mg: { plie: mel(0.1, 0.4, va), ec: 0.06, pouce: 0.3 }, md: MOU }),
    gabinTable(d, T, serre > 0.3 ? F("grand", "triste", "pince", [-0.5, 0.5]) : F("normal", "doux", "doux", [-0.6, 0.3 * regard]), { tete: [mel(-0.4, -0.55, regard), 0.1 + 0.12 * regard, 0], torse: 0.06, md: { plie: mel(0.08, 0.98, serre), ec: mel(0.1, 0.02, serre), pouce: mel(0, 1, serre) } })];
}
export const ZB = 2.6, XB = [0.42, 1.5] as const;
/** Bulle qui sort de sa bouche, monte un peu, renonce et tombe par terre. */
export function bulleTombe(T: number, t0: number, tp: number, x: number, g: number): { M: M4; k: number } | null {
  const k = k01(T, t0 - 0.12, t0 + 0.16); if (k <= 0.01) return null; const u = borne((T - t0) / (tp - t0)), w = T - tp, reb = w > 0 ? 0.12 * Math.abs(Math.sin(w * 9)) * Math.exp(-w / 0.16) : 0, y0 = 2.5, h = k01(u, 0, 0.35), ch = borne((u - 0.45) / 0.55) ** 2, y = mel(y0 + 0.16 * h, 0.16, ch) + reb, z = mel(0.05, ZB, lisse(borne(u * 1.1))), pen = mel(0, -1.05, ch); return { M: tr(null, [mel(mel(1.2, 1.0, lisse(u)), x, ch * ch), y, z], [pen, 0.08 * g, 0.1 * g + 0.12 * Math.sin(T * 6) * (1 - ch)], 0.35 + 0.65 * k, "YXZ"), k };
}
function excuses(d: Donnees, T: number, pl: string): ActeurM[] {
  const e = E(d), t0 = pl === "pardon" ? e.pardon : e.merci, tp = pl === "pardon" ? e.pose1 : e.pose2, dit0 = fen(T, t0 - 0.2, t0, t0 + 0.4, t0 + 0.55), suitB = k01(T, t0 + 0.2, tp), dec = k01(T, tp + 0.05, tp + 0.4), hg = av(GAB.p, GAB.ry, [0.42, 1.0 + 0.36 * dit0, 0.6], EG);
  return [mamie(d, T, MAM.p, 0.12, assise(T, { g: REPOS_G, d: REPOS_D, tete: [mel(0.42, 0.25, suitB), 0.0 + 0.1 * suitB, 0.03], affaisse: 0.75 }, MAM.p, 0.12), F("normal", "triste", "ferme", [0.4, mel(0, 0.6, suitB)]), { ...ASSIS_M, mg: MOU, md: MOU }),
    gabinTable(d, T, dit0 > 0.4 ? F("grand", "inquiet", "rire", [-0.6, 0]) : dec > 0.5 ? F("normal", "triste", "pince", [-0.3, 0.8]) : F("grand", "inquiet", "pince", [-0.3, mel(0, 0.6, suitB)]), { d: av(GAB.p, GAB.ry, [-0.32, 1.0 + 0.3 * dit0, 0.62], EG), g: hg, tete: [mel(-0.5, -0.05, suitB), mel(-0.06, 0.24, suitB) + 0.1 * dec, 0], torse: 0.06 + 0.06 * dec, mg: OUVERTE, md: OUVERTE })].map((a) => (a.id === "gabin" && dit0 > 0.4 ? { ...a, ouv: 1 } : a));
}

// ------------------------------------------------------------------ Le vélo sur la table
const POSE_T = (dx = 0, dy = 0, dz = 0, pen = 1.33): M4 => tr(tr(null, [0.2 + dx, HT + 0.08 + dy, 0.6 + dz], [0, PI / 2, 0]), [0, 0, 0], [0, 0, -pen], 0.78);
export function veloTable(d: Donnees, T: number): M4 | null {
  if (T >= MINI) return null; const e = E(d), pl = H.seg(d, T); if (!["velo", "jypas", "montres", "undoigt", "cambouis", "deux", "dix", "tiens", "non"].includes(pl)) return null;
  const k = lisse(borne((T - e.levee) / (e.surTable - e.levee))); return POSE_T(3.5 * (1 - k), 0.08 * Math.sin(PI * k) - 0.75 * (1 - k01(k, 0, 0.4)), 0.12 * (1 - k));
}
const J_VELO = garde("velo", (d) => passe([[1.95, -1.3], [1.24, -1.22]], 0.12, E(d).c("velo"), 1.0, { arrivee: E(d).surTable - 0.2, ryFin: -0.1 }));
function leVelo(d: Donnees, T: number, pl: string): ActeurM[] {
  const e = E(d), M = veloTable(d, T)!, m = pl === "velo" ? { ...GAB2, pose: deb(GAB2.p, GAB2.ry, EG, T, 0) } : { ...GAB2, pose: deb(GAB2.p, GAB2.ry, EG, T, 0) }, tient = k01(T, e.levee + 0.25, e.surTable - 0.35), balaie = fen(T, e.pousse - 0.2, e.pousse + 0.05, e.pousse + 0.45, e.pousse + 0.75), b = pl === "velo" ? 0 : k01(T, e.baisse, e.baisse + 0.55), g0 = [M.elements[12] + 0.85, M.elements[13] + 0.08, M.elements[14] - 0.92] as V3, g1 = [M.elements[12] + 0.42, M.elements[13] + 0.14, M.elements[14] - 0.95] as V3, v = parle(d, T, "gabin"); void J_VELO; void m;
  const x = mel(0.85, 0.35, k01(T, e.pousse, e.pousse + 0.45)), hd = m3(m3(av(GAB2.p, GAB2.ry, [-0.5, 1.2, 0.45], EG), [x, HT + 0.22, -0.4], balaie), g1, tient), hg = m3(av(GAB2.p, GAB2.ry, [0.72, 1.15, 0.4], EG), g0, tient), dm = pl === "montres" ? k01(T, t(d, 8, 13), t(d, 8, 14)) : 0;
  const G = gabin(GAB2.p, GAB2.ry, saisir(GAB2.p, GAB2.ry, EG, deb(GAB2.p, GAB2.ry, EG, T, 0, { torse: 0.06 + 0.05 * tient, tete: [mel(-0.12, -0.3, b) - 0.2 * dm, mel(0.1, 0.42, b) - 0.35 * dm, 0.02 * Math.sin(T * 2)] }), { d: hd, g: hg }), b > 0.5 && dm < 0.5 ? F("bas", "triste", v ? "doux" : "pince", [-0.3, 0.6]) : dm >= 0.5 ? F("grand", "triste", "doux", [-0.6, 0]) : F("normal", "inquiet", "pince", [0, 0.5]), { ...LV(v), md: TIENT, mg: TIENT, etat: { touche: ["table", "mamie", "chaise"], saisit: ["table"] } });
  // seuls les yeux de mamie se lèvent
  const y = pl === "montres" ? k01(T, e.yeux, e.yeux + 0.5) : 0, mm = mamie(d, T, MAM.p, 0, assise(T, { g: [0.34, HT + 0.12, -0.78], d: [-0.5, HT + 0.12, -0.72], tete: [0.06, 0.04, 0], affaisse: 0.75 }), F(y > 0.02 ? (y > 0.85 ? "grand" : "normal") : "normal", y > 0.6 ? "haut" : "triste", y > 0.6 ? "doux" : "ferme", [mel(0.1, 0.35, y), mel(1.0, -0.35, y)]), { ...ASSIS_M, mg: MOU, md: MOU });
  return [mm, G];
}

// ------------------------------------------------------------------ L'EFFET
/** La main droite de mamie, au-dessus du vélo : un doigt revient, puis deux, puis les dix, levés. */
function effet(d: Donnees, T: number, pl: string): ActeurM[] {
  const e = E(d), M = veloTable(d, T)!, r = k01(T, e.c("undoigt") - 0.25, e.un - 0.02), dx = k01(T, e.dix - 0.08, e.dix + 0.42), ch = pt(M, [-0.14, 0.62, -0.32]), haut: V3 = [-0.92, 1.98, -0.4], vers: V3 = [-0.86, 1.9 + 0 * ch[1], -0.24], pt0 = k01(T, e.un + 0.35, e.c("cambouis") + 0.35), lib: V3 = [-0.86, 2.02, -0.75], gl: V3 = [0.74, 2.02, -0.78], fr = 0.03 * Math.sin(T * 9) * dx;
  const hd = m3(m3(m3([-0.5, HT + 0.12, -0.72], haut, r), vers, pt0), [lib[0], lib[1] + fr, lib[2]], dx), hg = m3(m3([0.34, HT + 0.12, -0.78], [0.44, 1.36, -0.62], r), [gl[0], gl[1] - fr, gl[2]], dx), joie = k01(T, e.un + 0.15, e.un + 0.5), RD: Main = { plie: [0.04, 0.5 - 0.45 * k01(T, e.deux - 0.2, e.deux + 0.1), 0.7, 0.75], ec: 0.05, pouce: 0.5, cam: 1 };
  const m = mamie(d, T, MAM.p, 0, assise(T, { d: hd, g: hg, tete: [mel(mel(0.06, -0.36, r), 0, dx), mel(0.04, 0.12, r) - 0.18 * dx, 0.03 * Math.sin(T * 4) * dx], affaisse: 0.75 * (1 - k01(T, e.un, e.dix + 0.2)), torse: 0.05 - 0.08 * dx }), dx > 0.35 ? F("joie", "haut", "rire") : F("grand", "haut", joie > 0.5 ? "sourire" : "o", [mel(-0.4, 0, dx), 0.4 * (1 - dx)]), { ...ASSIS_M, etat: { touche: ["chaise", "table", "gabin"], saisit: ["table", "chaise"] }, ouv: dx > 0.35 ? 1 : 0, md: melN(RD, { ...OUVERTE, cam: 1 }, dx), mg: melN({ ...MOU, cam: 1 }, { ...OUVERTE, cam: 1 }, dx) });
  const g = GAB2, rec = k01(T, e.un - 0.1, e.un + 0.3), G = gabin(g.p, g.ry, saisir(g.p, g.ry, EG, deb(g.p, g.ry, EG, T, 0, { torse: mel(0.12, -0.04, rec), tete: [mel(-0.3, -0.5, rec) + 0.12 * dx, mel(0.2, 0.06, rec) - 0.1 * dx, 0] }), { g: m3([1.05, HT + 0.16, -0.32], av(g.p, g.ry, [0.72, 1.75, 0.4], EG), dx), d: m3([0.62, HT + 0.22, -0.35], av(g.p, g.ry, [-0.42, 1.12, 0.55], EG), rec) }), dx > 0.4 ? F("grand", "haut", "rire", [-0.5, 0]) : F("grand", "haut", "o", [-0.6, 0.3]), { ouv: 1, mg: melN(TIENT, OUVERTE, dx), md: OUVERTE, etat: { touche: ["table", "mamie", "chaise"], saisit: ["table"] } }); void pl;
  return [m, G];
}
/** Elle est debout, ses dix doigts pleins de cambouis ; elle lui tend la clé ; elle lui tape sur les doigts avec le chiffon ; il rit. */
export const MDB: V3 = [-0.28, 0, -1.3];
function lecon(d: Donnees, T: number, pl: string): ActeurM[] {
  const e = E(d), M = veloTable(d, T)!, p = MDB, ry = 0.14, g = GAB2, v = parle(d, T, "mamie"), dn = k01(T, e.donne - 0.1, e.donne + 0.32), tap = (t0: number) => fen(T, t0 - 0.24, t0 - 0.1, t0 - 0.02, t0 + 0.18), frappe = (t0: number) => fen(T, t0 - 0.09, t0, t0 + 0.06, t0 + 0.26), non = pl === "non", cam: Main = { cam: 1 };
  const doigtsG: V3 = [0.72, HT + 0.2, -0.38], choc1 = Math.max(k01(T, e.tape, e.tape + 0.06) * (1 - k01(T, e.tape + 0.16, e.tape + 0.5)), k01(T, e.tape2, e.tape2 + 0.06) * (1 - k01(T, e.tape2 + 0.16, e.tape2 + 0.5))), leve0 = Math.max(tap(e.tape), tap(e.tape2)), fr = Math.max(frappe(e.tape), frappe(e.tape2));
  const cleP = m3([0.1, 1.56, -0.5], [0.86, 1.5, -0.46], dn), hg = non ? m3(m3([0.42, 1.66, -0.55], [0.62, 1.84, -0.6], leve0), [doigtsG[0] - 0.32, doigtsG[1] + 0.36, doigtsG[2] - 0.26], fr) : [cleP[0] - 0.14, cleP[1] - 0.04, cleP[2]] as V3;
  const m = mamie(d, T, p, ry, saisir(p, ry, EM, deb(p, ry, EM, T, 0, { torse: 0.08 + 0.12 * fr, tete: [mel(0.35, 0.42, non ? 1 : dn), 0.03 + 0.08 * fr, 0.06 * Math.sin(T * 8) * (non ? 1 : 0.3)] }), { g: hg, d: [-1.0, 1.66 + 0.04 * Math.sin(T * 5), -0.72] }), F(non && !v ? "joie" : "normal", non ? "haut" : "doux", v ? "rire" : "sourire", [0.5, 0.2]), { ...LV(v), etat: { touche: ["table", "gabin"], saisit: ["table"] }, mg: { ...SERRE, ...cam }, md: { plie: 0.12, ec: 0.14, pouce: 0, cam: 1 }, plus: (L, sq) => { if (non) chiffon(L, tr(null, creux(sq, "g", [0, 0, 0.02]), [0.9 * fr - 0.5 * leve0, 0, 0.25 + 0.3 * Math.sin(T * 7)], 1.15)); else if (dn < 0.5) cle(L, tr(null, cleP, [0.2, 0.2, 0.9], 0.95)); } });
  const rit = non && T > e.tape + 0.05, hd = non ? m3(m3(doigtsG, av(g.p, g.ry, [-0.6, 1.36, 0.5], EG), choc1), av(g.p, g.ry, [-0.3, 1.2, 0.55], EG), 0) : m3(av(g.p, g.ry, [-0.42, 1.12, 0.5], EG), [cleP[0] + 0.12, cleP[1] - 0.03, cleP[2]], k01(T, e.donne - 0.25, e.donne + 0.05));
  const G = gabin(g.p, g.ry, saisir(g.p, g.ry, EG, deb(g.p, g.ry, EG, T, 0, { torse: 0.08 - 0.16 * choc1, tete: [mel(-0.4, -0.35, 0), rit ? -0.08 + 0.06 * Math.sin(T * 13) : 0.08, rit ? 0.1 * Math.sin(T * 6.5) : 0], y: rit ? -0.012 * Math.abs(Math.sin(T * 13)) : 0 }), { d: hd, g: [1.12, HT + 0.16, -0.32] }), rit ? F("joie", "haut", "rire", [-0.3, 0]) : F("grand", "haut", "sourire", [-0.5, 0.3]), { ouv: rit ? 1 : 0, md: { ...TIENT, cam: 0.6 }, mg: { ...TIENT, cam: 0.6 }, etat: { touche: ["table", "mamie"], saisit: ["table"] }, plus: (L, sq) => { if (non) cle(L, tr(null, creux(sq, "d", [0, 0, 0.03]), [0.2, 0.2, 0.9], 0.85)); else if (dn >= 0.5) cle(L, tr(null, cleP, [0.2, 0.2, 0.9], 0.95)); } });
  return [m, G];
}

// ------------------------------------------------------------------ Le lendemain : toute la rue
type Casse = (L: ListeO, sq: Sq, T: number) => void;
const milieu = (sq: Sq): V3 => { const a = creux(sq, "g"), b = creux(sq, "d"); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]; };
const CASSES: Casse[] = [(L, sq, T) => { const m = milieu(sq); grillePain(L, tr(null, [m[0], m[1] - 0.05, m[2]], [0, 0.2, 0], 0.95), T); }, (L, sq) => { const m = milieu(sq); chaise3(L, tr(null, [m[0], m[1] - 0.42, m[2] + 0.1], [0, 0.5, 0.12], 0.95)); }, (L, sq) => { const m = milieu(sq); poupee(L, tr(null, [m[0], m[1] - 0.12, m[2]], [0, 0.1, 0.1], 1.15)); }, (L, sq) => { const m = creux(sq, "d"); parapluie(L, tr(null, [m[0], m[1] + 0.3, m[2]], [0.1, 0.2, 0.18], 1.0)); }, (L, sq) => { const m = milieu(sq); Y(L, [m[0], m[1] + 0.12, m[2]], [0.62, 0.16, 0.62], "#FFF8EC", "lisse", null, [PI / 2, 0, 0]); Y(L, [m[0], m[1] + 0.12, m[2]], [0.72, 0.12, 0.72], "#C2404C", "lisse", null, [PI / 2, 0, 0]); for (const [a, l] of [[2.6, 0.22], [0.3, 0.16]]) B(L, [m[0] + Math.sin(a) * l * 0.5, m[1] + 0.12 + Math.cos(a) * l * 0.5, m[2] + 0.09], [0.04, l, 0.02], "#22222A", "metal", null, [0, 0, -a]); }, (L, sq) => { const m = milieu(sq); for (let i = 0; i < 6; i++) { const a = i * 1.05; B(L, [m[0] + 0.24 * Math.sin(a), m[1] + 0.2 + 0.24 * Math.cos(a), m[2]], [0.05, 0.26, 0.03], "#D8DEE8", "metal", null, [0, 0, -a]); } B(L, [m[0], m[1] - 0.1, m[2]], [0.4, 0.3, 0.3], "#5A8AE0", "lisse"); }];
/** Quelqu'un dans la file, un objet cassé dans les bras. */
function client(T: number, id: string, i: number, casse: number, p: V3, ry: number, e: number, face: Face, tete: [number, number, number] = [0, 0, 0]): ActeurM { const h = casse === 3 ? 1.3 : 1.42, base = deb(p, ry, e, T, i * 1.3, { tete: [tete[0] + 0.12 * Math.sin(T * 1.3 + i), tete[1], 0.04 * Math.sin(T * 2 + i)], y: -0.012 * Math.abs(Math.sin(T * 3 + i)) }), b = 0.02 * Math.sin(T * 3 + i); return passant(id, i, p, ry, e, saisir(p, ry, e, base, casse === 3 ? { d: av(p, ry, [-0.62, h + b, 0.5], e), g: av(p, ry, [0.6, 0.95, 0.2], e) } : { g: av(p, ry, [0.3, h + b, 0.6], e), d: av(p, ry, [-0.3, h + b, 0.6], e) }), face, { ...FIG, mg: TIENT, md: TIENT, plus: (L, sq, Q) => CASSES[casse](L, sq, Q) }); }
/** La tante et son bouton, tenu du bout des doigts. */
const tanteBouton = (T: number, p: V3, ry: number): ActeurM => tante(T, p, ry, saisir(p, ry, ET, deb(p, ry, ET, T, 1, { tete: [0.05, 0.05, 0.06] }), { d: av(p, ry, [-0.62, 1.95 + 0.03 * Math.sin(T * 4), 0.55]), g: av(p, ry, [0.5, 1.25, 0.5]) }), F("normal", "haut", "sourire", [0, 0]), { ...FIG, md: { plie: [0.5, 0.75, 0.85, 0.9], pouce: 0.9 }, mg: MOU, plus: (L, sq) => { const m = creux(sq, "d", [0.02, -0.14, 0.05]); Y(L, m, [0.26, 0.06, 0.26], "#F2C24A", "lisse", null, [PI / 2, 0, 0]); for (const [x, y] of [[-0.04, 0.04], [0.04, 0.04], [-0.04, -0.04], [0.04, -0.04]]) S(L, [m[0] + x, m[1] + y, m[2] + 0.03], [0.035, 0.035, 0.02], "#7A4A1E", "mat"); } });
function lendemain(d: Donnees, T: number): ActeurM[] {
  const e = E(d), p: V3 = [-1.75, 0, -0.7], ry = 0.5, n = (T - e.leve) * 5, tir = 0.5 + 0.5 * Math.sin(n * 2.4), g: V3 = [0.75, 0, 0.2], k = k01(T, e.q("lendemain", 0.42), e.q("lendemain", 0.62)), rg = mel(0.25, 0.0, k), tq = mel(0.15, 1.05, k01(T, e.q("lendemain", 0.3), e.q("lendemain", 0.55)));
  return [mamie(null, T, p, ry, saisir(p, ry, EM, deb(p, ry, EM, T, 0, { tete: [0.35, -0.05, 0.03 * Math.sin(T * 5)], torse: 0.06 * tir }), { g: [-2.32, 1.6 + 0.3 * tir, -0.52], d: [-2.36, 1.32 + 0.3 * (1 - tir), -0.4] }), F("normal", "haut", "sourire", [0.5, 0]), { mg: { ...SERRE, cam: 0.5 }, md: { ...SERRE, cam: 0.5 } }),
    gabin(g, rg, saisir(g, rg, EG, deb(g, rg, EG, T, 1, { tete: [tq, 0.02, 0.05], torse: -0.04 * k }), { g: av(g, rg, [0.62, 1.2 + 0.4 * k, 0.4], EG), d: av(g, rg, [-0.6, 1.1, 0.35], EG) }), k > 0.4 ? F("grand", "haut", "o", [0.6, 0]) : CALME, { ouv: k > 0.4 ? 1 : 0, mg: melN(MOU, OUVERTE, k), md: MOU }),
    ...[[-2.75, -4.6, 1, 0, 1.02], [-1.2, -4.3, 4, 1, 0.98], [0.2, -5.0, 2, 2, 0.94], [3.05, -4.7, 5, 3, 1.05]].map(([x, z, i, c, s]) => client(T, `k${i}`, i, c, [x, 0, z], -x * 0.08, s, RIT)), tanteBouton(T, [1.62, 0, -4.3], -0.1)];
}
/** Places de la file, du garage vers le haut de la rue. */
const FILE: Array<[number, number, number, number, number]> = [[1.75, -0.2, 1, 0, 1.02], [1.05, -1.7, 4, 1, 0.98], [1.9, -3.0, 2, 2, 0.94], [0.95, -4.5, 5, 3, 1.05], [1.0, -7.4, 7, 5, 1.04], [1.75, -8.9, 6, 4, 0.96], [0.85, -10.4, 1, 1, 1.0], [1.6, -12.0, 3, 0, 1.02], [0.75, -13.6, 0, 4, 0.94], [1.5, -15.3, 5, 5, 1.0], [0.7, -17.2, 2, 2, 0.98]];
export const CAISSE: V3 = [-1.15, 0, 2.7];
function laRue(d: Donnees, T: number): ActeurM[] {
  const e = E(d), ps: V3 = [CAISSE[0], 0, CAISSE[2]], rs = 0.34, b = assisSur(T, 0.42, EP, 0), u = 0.5 + 0.5 * Math.sin(T * 8), f = k01(T, e.q("rue", 0.55), e.q("rue", 0.72)), base: Pose = { ...b, torse: 0.42 - 0.34 * f, tete: [0.06, 0.18 - 0.22 * f, 0.05 * Math.sin(T * 6)] }, sq0 = squelette(ps, rs, base, EP), pied = pt(sq0.piedG!, [0, 0.12, 0.12]);
  const gen = pt(sq0.genouG, [0, 0.1, 0.24]), but = m3(m3(gen, pied, 0.42), gen, 0.0), P = petit(ps, rs, saisir(ps, rs, EP, base, { g: m3([but[0] + 0.12 * (0.6 + u * 0.7), but[1] + 0.05 + 0.08 * u, but[2] + 0.12], av(ps, rs, [0.92, 1.95, 0.4], EP), f), d: m3([but[0] - 0.12 * (0.6 + u * 0.7), but[1] + 0.05 + 0.08 * u, but[2] + 0.12], av(ps, rs, [-0.92, 1.95, 0.4], EP), f) }), f > 0.4 ? F("joie", "haut", "rire") : F("normal", "haut", "langue", [0, 0.7]), { ouv: f > 0.4 ? 1 : 0, eg: 0, ed: 0.6, noue: f > 0.3 ? 1 : 0, posture: "assis", etat: { touche: ["caisse"], saisit: ["caisse"] }, mg: melN(TIENT, OUVERTE, f), md: melN(TIENT, { plie: [0, 0, 0.5, 0.5], ec: 0.18 }, f) });
  return [P, ...FILE.map(([x, z, i, c, s], j) => client(T, `q${j}`, i, c, la(x, z), 0.12, s, j % 3 === 1 ? CONTENT : j % 3 ? CALME : RIT, [0.1, 0.06, 0])), tanteBouton(T, la(1.85, -5.95), 0.1)];
}

// ------------------------------------------------------------------ L'appel, demain, la question
/** Angle du bouton : elle visse d'un quart de tour. */
export const angleBouton = (d: Donnees, T: number): number => (PI / 2) * (1 - k01(T, E(d).visse, E(d).visse + 0.42)) - 0.06 * Math.exp(-Math.max(0, T - E(d).visse - 0.42) / 0.12) * (T > E(d).visse + 0.42 ? Math.sin((T - E(d).visse - 0.42) * 22) : 0);
export const PUPITRE: V3 = [0.06, HE + 0.4, 0.62];
export const MPUP: M4 = tr(null, PUPITRE, [-0.22, 0, 0], 0.76);
function abonne(d: Donnees, T: number): ActeurM[] {
  const e = E(d), a = angleBouton(d, T), u = k01(T, e.visse - 0.3, e.visse - 0.02) * (1 - k01(T, e.visse + 0.62, e.visse + 0.95)), p: V3 = [-1.12, 0, -0.3], ry = 0.3, bord = pt(MPUP, [-0.43 * Math.cos(a * 0.6 - 0.1), -0.43 * Math.sin(a * 0.6 - 0.1) + 0.05, 0.12]), hi = k01(T, e.visse + 0.6, e.visse + 0.9), g: V3 = [1.26, 0, -0.35], rg = -0.3, sal = Math.sin(T * 9);
  return [mamie(null, T, p, ry, saisir(p, ry, EM, deb(p, ry, EM, T, 0, { torse: 0.1 * u, tete: [mel(0.4, 0.05, hi), 0.12 * u, 0.04 * Math.sin(T * 5)] }), { g: m3(m3([-0.62, HE + 0.26, 0.2], bord, u), [-0.62, HE + 0.26, 0.2], hi), d: av(p, ry, [-0.62, 1.55 + 0.35 * hi, 0.45], EM) }), F("normal", "haut", "sourire", [0.4 * (1 - hi), 0.3 * (1 - hi)]), { mg: { plie: 0.5, ec: 0.1, pouce: 0.5, cam: 0.6 }, md: { ...OUVERTE, cam: 0.6 }, etat: { touche: ["établi"], saisit: ["établi"] } }),
    gabin(g, rg, saisir(g, rg, EG, deb(g, rg, EG, T, 1, { tete: [mel(-0.35, 0.05, hi), 0.05, 0.05 * Math.sin(T * 5)] }), { g: av(g, rg, [0.82, 2.2 + 0.05 * sal, 0.42], EG), d: [0.95, HE + 0.16, 0.2] }), F("joie", "haut", "rire"), { ouv: 1, mg: { ...OUVERTE, cam: 0.5 }, md: { ...TIENT, cam: 0.5 }, etat: { touche: ["établi"], saisit: ["établi"] } }),
    ...[[-2.35, -4.5, 1, 0, 1.02], [-0.5, -4.4, 4, 1, 0.98], [0.85, -4.8, 2, 2, 0.94], [2.75, -4.5, 5, 3, 1.05]].map(([x, z, i, c, s]) => client(T, `k${i}`, i, c, [x, 0, z], -x * 0.08, s, RIT))];
}
function demain(d: Donnees, T: number): ActeurM[] {
  const e = E(d), g: V3 = [-1.28, 0, 1.75], rg = 0.32, k = k01(T, e.tournePan - 0.25, e.tournePan + 0.15), v = parle(d, T, "gabin"), q: V3 = [2.12, 0, 1.75], rq = -0.35, h = 0.05 * Math.abs(Math.sin(T * 7));
  return [gabin(g, rg, saisir(g, rg, EG, deb(g, rg, EG, T, 0, { tete: [mel(0.05, 0.4, k01(T, e.tournePan, e.tournePan + 0.4)) - 0.35 * k01(T, t(d, 12, 8), t(d, 12, 8) + 0.3), -0.1, 0.04], torse: 0.05 }), { g: m3(av(g, rg, [0.7, 1.3, 0.4], EG), [-0.5, 2.0, 1.42], k), d: av(g, rg, [-0.62, 1.0, 0.2], EG) }), F("normal", "haut", v ? "rire" : "sourire", [0.3, -0.2]), { ...LV(v), mg: { ...OUVERTE, cam: 0.5 }, md: { ...MOU, cam: 0.5 } }),
    petit(q, rq, saisir(q, rq, EP, deb(q, rq, EP, T, 1, { tete: [-0.2, -0.25, 0.05], y: -h }), { d: av(q, rq, [-0.85, 2.0, 0.45], EP), g: av(q, rq, [0.7, 1.4, 0.4], EP) }), F("grand", "haut", "rire", [-0.4, -0.5]), { ouv: 1, eg: 0.2, ed: 0, noue: 1, md: OUVERTE, mg: OUVERTE }), flane("d1", 0, T, [-2.6, -9], [-2.5, 6], e.c("demain") - 3.4, 1.4, 0.94, CONTENT), flane("d2", 4, T, [2.7, -2.2], [2.4, -13], e.c("demain") - 0.8, 1.3, 0.98)];
}
/** Le petit passe derrière sur le vélo réparé. */
export function veloPasse(d: Donnees, T: number): { M: M4; roue: number; ped: number } { const e = E(d), u = (T - e.c("question")) / (e.fc("question") - e.c("question")), x = mel(-5.4, 5.4, u), r = x / (VR * 1.04); return { M: tr(null, [x, 0, -3.6], [0, PI / 2, 0.03 * Math.sin(T * 5)], 1.04), roue: -r, ped: x * 1.5 }; }
const VR = 0.46;
export const MAINJ: V3 = [0.02, 1.02, 1.72];
function question(d: Donnees, T: number): ActeurM[] {
  const e = E(d), z = BANC[2] + 0.02, a: V3 = [-0.68, 0, z], b: V3 = [0.7, 0, z], ra = 0.16, rb = -0.16, v = parle(d, T, "gabin"), k = k01(T, e.main - 0.5, e.main + 0.1), V = veloPasse(d, T), pr = prisesVelo(V.M, V.ped), sp0: V3 = [pr.selle[0], pr.selle[1] - 0.95 * 0.7 + 0.1, pr.selle[2]], ryv = PI / 2;
  const pa = assisSur(T, HC, EM, 0), pb = assisSur(T, HC, EG, 1), reg = fen(T, t(d, 12, 10) - 0.1, t(d, 12, 10) + 0.2, 1e6, 1e6 + 1);
  const A = mamie(null, T, a, ra, saisir(a, ra, EM, respire({ ...pa, torse: 0.02, tete: [mel(0.1, 0.42, k) + 0.04 * Math.sin(T * 0.9), -0.16 + 0.02 * Math.sin(T * 1.7), 0.04 * k] }, T, 0), { g: MAINJ, d: av(a, ra, [-0.36, 1.02, 0.56], EM) }), F("normal", "doux", "sourire", [mel(0, 0.4, k), 0]), { posture: "assis", etat: { touche: ["banc", "gabin"], saisit: ["banc", "gabin"] }, mg: { plie: 0.35, ec: 0.03, pouce: 0.5, cam: 1 }, md: { plie: 0.15, ec: 0.08, cam: 1 } });
  const G = gabin(b, rb, saisir(b, rb, EG, respire({ ...pb, torse: 0.03, tete: [mel(0.12, 0.12, reg) - 0.3 * k + 0.04 * Math.sin(T * 1.1), -0.16 + 0.02 * Math.sin(T * 2), 0.05] }, T, 1), { d: [MAINJ[0] + 0.12, MAINJ[1] - 0.05, MAINJ[2] + 0.02], g: av(b, rb, [0.36, 1.05, 0.56], EG) }), F("normal", "haut", v ? "rire" : "sourire", [-0.3 * k, 0]), { ...LV(v), posture: "assis", etat: { touche: ["banc", "mamie"], saisit: ["banc", "mamie"] }, md: { plie: 0.45, ec: 0.02, pouce: 0.7, cam: 1 }, mg: { plie: 0.15, ec: 0.08, cam: 1 } });
  const ep = 0.7, pose0: Pose = { ...debout(T, 0), torse: 0.16, tete: [-0.7, 0, 0.05] }, sq = squelette(sp0, ryv, pose0, ep), P = petit(sp0, ryv, { ...saisir(sp0, ryv, ep, pose0, { g: pr.gG, d: pr.gD }), jg: jambeVers(sq, "g", pr.pG), jd: jambeVers(sq, "d", pr.pD), pg: 0.1, pd: 0.1 }, RIT, { ech: ep, ouv: 1, eg: 0, ed: 0, noue: 1, ...FIG, etat: { enLair: true, glisse: true }, mg: SERRE, md: SERRE });
  return [A, G, P];
}

// ------------------------------------------------------------------ Miniatures
function minis(_d: Donnees, T: number): ActeurM[] {
  if (T < MINI + 1.5) { const p: V3 = [0.42, 0, -1.2], ry = -0.14, b = assisSur(0, HC, EG, 0), pose = saisir(p, ry, EG, { ...b, torse: 0.02, tete: [-0.12, 0.02, 0.05] }, { g: av(p, ry, [0.86, 1.78, 0.42], EG), d: av(p, ry, [-0.5, 1.5, 0.6], EG) }), q: V3 = [-1.32, 0, 0.1], rq = 0.35; return [mamie(null, T, q, rq, saisir(q, rq, EM, debout(0, 0), { g: [-0.44, 1.8, 0.5] }), F("normal", "doux", "doux"), { eg: 0.86, ed: 0.86, mg: { plie: 0.45, ec: 0.05, pouce: 0.6, gros: 0.012 } }), gabin(p, ry, pose, F("grand", "haut", "o", [-0.4, 0.1]), { ouv: 2, posture: "assis", mg: OUVERTE, md: MOU, etat: { touche: ["table", "chaise", "tabouret"], saisit: ["table"] } })]; }
  const p = MAM.p, pose = saisir(p, 0, EM, { ...assisSur(0, HC, EM, 0), torse: 0.02, tete: [0, 0.02, 0.03] }, { g: [0.66, 2.12, -0.5], d: [-0.66, 2.12, -0.5] }); return [mamie(null, T, p, 0, pose, F("normal", "triste", "pince", [0, 0]), { ...ASSIS_M, eg: 0.82, ed: 0.9, mg: { plie: 0.03, ec: 0.16, pouce: 0, gros: 0.012 }, md: { plie: 0.03, ec: 0.16, pouce: 0, gros: 0.012 } })];
}

// ------------------------------------------------------------------ Aiguillage
function calcul(d: Donnees, T: number): ActeurM[] {
  const pl = planDe(d, T);
  switch (pl) {
    case "mini1": case "mini2": return minis(d, T);
    case "tasse": case "cuillere": case "compte": return ouverture(d, T);
    case "panneau": { const g: V3 = [-1.14, 0, 1.75], ry = 0.3, e = E(d), k = k01(T, e.c("panneau") + 0.15, e.c("panneau") + 0.55), v = parle(d, T, "gabin"); return [gabin(g, ry, saisir(g, ry, EG, deb(g, ry, EG, T, 0, { tete: [0.05 + 0.3 * fen(T, e.c("panneau"), e.c("panneau") + 0.3, e.q("panneau", 0.45), e.q("panneau", 0.6)), -0.06, 0.04 * Math.sin(T * 3)], torse: 0.04 }), { g: m3(av(g, ry, [0.65, 1.1, 0.3], EG), [-0.52, 2.0, 1.42], k), d: av(g, ry, [-0.6, 1.02, 0.22], EG) }), F("normal", "haut", v ? "rire" : "sourire", [0.1, 0]), { ...LV(v), mg: OUVERTE, md: MOU }), flane("p1", 2, T, [2.6, -10], [2.4, 6], e.c("panneau") - 3.2, 1.6, 0.95, CONTENT), flane("p2", 4, T, [-2.7, -1.5], [-2.5, -14], e.c("panneau") - 1.2, 1.4), flane("p3", 5, T, [0.3, -13], [-0.4, -2], e.c("panneau") - 1.5, 1.5)]; }
    case "laisse1": return laisse1(d, T);
    case "laisse2": return laisse2(d, T);
    case "tesmains": return tesmains(d, T);
    case "petit": case "faittout": case "deuxdoigts": return lePetit(d, T, pl);
    case "savait": return savait(d, T);
    case "pain": return lePain(d, T);
    case "rideaux": return lesRideaux(d, T);
    case "velo0": return reparer(d, T);
    case "ans80": return ans80(d, T);
    case "gentil": return gentil(d, T);
    case "tante": return laTante(d, T);
    case "voisin": return leVoisin(d, T);
    case "courses": return lesCourses(d, T);
    case "vaisselle": return laVaisselle(d, T);
    case "boutons": return lesBoutons(d, T);
    case "aidait": return onAidait(d, T);
    case "effacait": return onEffacait(d, T);
    case "dimanche": case "rien": return dimanche(d, T, pl);
    case "pardon": case "merci": return excuses(d, T, pl);
    case "velo": case "jypas": case "montres": return leVelo(d, T, pl);
    case "undoigt": case "cambouis": case "deux": case "dix": return effet(d, T, pl);
    case "tiens": case "non": return lecon(d, T, pl);
    case "lendemain": return lendemain(d, T);
    case "rue": return laRue(d, T);
    case "abonne": return abonne(d, T);
    case "demain": return demain(d, T);
    default: return question(d, T);
  }
}
const memo = new WeakMap<Donnees, Map<number, ActeurM[]>>();
export function acteurs(d: Donnees, T: number): ActeurM[] { let m = memo.get(d); if (!m) memo.set(d, (m = new Map())); let r = m.get(T); if (!r) { if (m.size > 12) m.clear(); m.set(T, (r = calcul(d, T))); } return r; }
export const unDe = (d: Donnees, id: string, T: number): ActeurM | undefined => acteurs(d, T).find((a) => a.id === id);
void alea; void mixP; void regarde; void bulle; void marteau; void EPATE;
