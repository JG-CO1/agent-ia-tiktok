/** « Le marché aux défauts » (marche-defauts) — les gens : Margot (qui raconte), son père et SA MAIN, le marchand, le village, la classe. Chaque geste part d'un mot. PUR. */
import { acteur, F, type ActeurM, type Face, type Style } from "../atelier/persos";
import { G, debout, mixM, type Mb, type Pose, type Sq } from "../fleurs/poses";
import { flechit, jambeVers, mainDe, mixP, plante, regarde, respire, saisir, squelette, suit, trajet } from "../physique/mouvement";
import type { Prise } from "../physique/corps";
import { bascule, CHAUSSURE, huitieme, POIGNE, bete } from "./bete";
import { AGES, DERRIERE, DOS, E, EM, EP, ESC, ETAL, EV, H_TAB, MURET, PANIER, PI, RANG, SOL_P, TABLE, V_ETAL, M_ETAL, alea, borne, dit, fen, k01, mel, planDe, pt, solEsc, t, tr, trajets, type Donnees, type M4, type V3 } from "./histoire";
import { B, BORDEAUX, S, Y, assiette, marque, montre, piece, verre } from "./objets";
import { nuance } from "./outils";

type O = Partial<ActeurM> & { rx?: number };
type Plus = NonNullable<ActeurM["plus"]>;
// ------------------------------------------------------------------ Styles
const MARGOT: Style = { peau: "#F3C9A2", poil: "#7A4526", coupe: "couettes", iris: "#4A7A3A", tenue: "pull", haut: BORDEAUX, bas: "#3E5F96", pied: "#F6F1E6", c2: "#C8405C", c3: "#F2B21E", court: true, semelle: "#C22A20" };
const PERE: Style = { peau: "#E9B78C", poil: "#4A2E1C", coupe: "degrade", iris: "#3E6A8A", tenue: "chemise", haut: "#2F7F78", bas: "#4A4258", pied: "#6E4526", c2: "#F2E8D0", carrure: 1.12 };
const MARCH: Style = { peau: "#EBBE98", poil: "#D9D4CA", coupe: "couronne", iris: "#6A5A2A", tenue: "manteau", haut: "#6B4596", bas: "#3A3448", pied: "#4A3020", c2: "#F0D9A8", c3: "#2C3E66", mhaut: "tissu", acc: ["casquette"], carrure: 1.06 };
/** Le pull rapiécé, le pansement au genou, les lacets rouges, une couette qui a glissé. `lacet` = le bout pris sous un pied. */
const habitM = (lacet?: V3): Plus => (L, sq) => {
  const q = sq as Sq & { piedG: M4; piedD: M4 }; B(L, [0.05, -0.05, 0.196], [0.17, 0.075, 0.02], "#F6D8A8", "mat", q.genouG, [0, 0, 0.5]); B(L, [0.05, -0.05, 0.2], [0.17, 0.075, 0.02], "#FBE3BC", "mat", q.genouG, [0, 0, -0.5]); B(L, [0.05, -0.05, 0.212], [0.07, 0.07, 0.012], "#E8A87A", "mat", q.genouG);
  for (const p of [q.piedG, q.piedD]) { for (let i = 0; i < 3; i++) B(L, [0, 0.045 - 0.02 * i, 0.06 + 0.07 * i], [0.26, 0.03, 0.035], "#E0342A", "mat", p, [0.1, 0, i % 2 ? 0.2 : -0.2]); for (const s of [-1, 1]) S(L, [s * 0.1, 0.06, 0.05], [0.15, 0.05, 0.09], "#E0342A", "mat", p, [0, 0, s * 0.5]); }
  if (lacet) { const a = pt(q.piedD, [0, 0.04, 0.1]), m: V3 = [(a[0] + lacet[0]) / 2, Math.min(a[1], lacet[1]) + 0.05, (a[2] + lacet[2]) / 2 + 0.05]; for (const [u, v] of [[a, m], [m, lacet]] as Array<[V3, V3]>) { const l = Math.hypot(v[0] - u[0], v[1] - u[1], v[2] - u[2]); B(L, [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2, (u[2] + v[2]) / 2], [0.045, 0.045, l], "#E0342A", "mat", null, [-Math.asin(Math.max(-1, Math.min(1, (v[1] - u[1]) / Math.max(0.01, l)))), Math.atan2(v[0] - u[0], v[2] - u[2]), 0]); } }
};
/** Chemise à carreaux ; la montre rouge au poignet droit (celui de LA main), ou la marque claire qu'elle a laissée. */
const habitP = (m: "montre" | "marque"): Plus => (L, sq) => {
  const c = "#F0C860", d = "#1F5A58"; for (const x of [-0.36, 0.36]) B(L, [x, 0.5, 0], [0.07, 0.985, 0.592], c, "tissu", sq.torse); for (const y of [0.2, 0.5, 0.8]) B(L, [0, y, 0], [1.062, 0.06, 0.588], y === 0.5 ? c : d, "tissu", sq.torse); for (const [b, k] of [[sq.brasG, sq.coudeG], [sq.brasD, sq.coudeD]]) { B(L, [0, -0.2, 0], [0.43, 0.06, 0.45], c, "tissu", b); B(L, [0, -0.08, 0], [0.41, 0.055, 0.42], d, "tissu", k); }
  if (m === "montre") montre(L, sq.coudeD); else marque(L, sq.coudeD);
};
/** Le manteau aux mille poches : chacune a sa couleur et son bouton ; quelques-unes bâillent, un défaut y dort. */
const habitV = (m: number): Plus => (L, sq, T) => {
  const C = ["#E8A02E", "#D8503E", "#4F9A6A", "#3E8AC8", "#C85A9A", "#F2D06A", "#7FB84E", "#E87A3E"]; let i = 0;
  for (const s of [-1, 1]) for (const [y, w, h, M] of [[0.68, 0.2, 0.19, sq.torse], [0.4, 0.24, 0.2, sq.torse], [0.15, 0.2, 0.17, sq.torse], [-0.24, 0.26, 0.22, sq.bassin], [-0.52, 0.24, 0.2, sq.bassin]] as Array<[number, number, number, M4]>) { const c = C[i++ % 8], x = s * (0.33 + 0.02 * (i % 3)), z = M === sq.bassin ? 0.33 : 0.295; B(L, [x, y, z], [w, h, 0.05], c, "tissu", M, [0, 0, 0.06 * Math.sin(i * 7)]); B(L, [x, y + h * 0.36, z + 0.03], [w + 0.03, h * 0.3, 0.03], nuance(c, 0.8), "tissu", M, [0, 0, 0.06 * Math.sin(i * 7)]); S(L, [x, y + h * 0.24, z + 0.05], [0.055, 0.055, 0.03], "#FFF1CC", "lisse", M); }
  S(L, [0.35, 0.83 + 0.012 * Math.sin(T * 3), 0.3], [0.17, 0.15, 0.13], "#5EC0B0", "laine", sq.torse); for (const s of [-1, 1]) S(L, [0.35 + s * 0.035, 0.85 + 0.012 * Math.sin(T * 3), 0.365], [0.035, 0.035, 0.02], "#241408", "lisse", sq.torse);
  B(L, [0, 1.0, 0.02], [0.7, 0.19, 0.66], "#D8503E", "laine", sq.torse); B(L, [-0.2, 0.7, 0.33], [0.2, 0.5, 0.07], "#D8503E", "laine", sq.torse, [0, 0, -0.08]); for (const x of [-0.27, -0.2, -0.13]) B(L, [x, 0.43, 0.33], [0.04, 0.09, 0.05], "#F2D06A", "laine", sq.torse);
  // la manche du manteau : elle remonte (m 0..1) et la montre du père apparaît
  if (m > 0.02) montre(L, sq.coudeD); { const y = mel(-0.3, -0.06, Math.max(0, m)), M = tr(sq.coudeD, [0, y, 0.03]); if (m >= 0) { B(L, [0, 0, 0], [0.5, 0.24, 0.62], "#6B4596", "tissu", M); B(L, [0, -0.1, 0], [0.52, 0.05, 0.64], "#F0D9A8", "tissu", M); } }
};
const deux = (a: Plus, b?: Plus): Plus => (b ? (L, sq, T) => { a(L, sq, T); b(L, sq, T); } : a);
export const margot = (p: V3, ry: number, pose: Pose, face: Face, o: O & { ech?: number; lacet?: V3 } = {}): ActeurM => { const { plus, ech = EM, lacet, ...r } = o; return acteur("margot", p, ry, ech, pose, MARGOT, { ...face, traits: ["taches", ...(face.traits ?? [])] }, { ...r, plus: deux(habitM(lacet), plus) }); };
export const pere = (p: V3, ry: number, pose: Pose, face: Face, m: "montre" | "marque", o: O = {}): ActeurM => { const { plus, ...r } = o; return acteur("pere", p, ry, EP, pose, PERE, { ...face, traits: ["barbe", ...(face.traits ?? [])] }, { ...r, plus: deux(habitP(m), plus) }); };
export const marchand = (p: V3, ry: number, pose: Pose, face: Face, o: O & { /** −1 : manche ordinaire ; 0..1 : la manche remonte sur la montre */ m?: number } = {}): ActeurM => { const { plus, m = -1, ...r } = o; return acteur("marchand", p, ry, EV, pose, MARCH, { ...face, traits: ["rides", "moustache", ...(face.traits ?? [])] }, { ...r, plus: deux(habitV(m), plus) }); };

// ------------------------------------------------------------------ LA MAIN du père : une seule fonction, d'un bout à l'autre du film
/** Où est sa main : à `ecart` (u) derrière le dos de Margot, toujours au même endroit du dos. 0,17 u = dix centimètres ; 0 = elle la tient. */
export const pointMain = (mg: ActeurM, ecart: number): V3 => pt((mg.sq as Sq).torse, [DOS[0], DOS[1], DOS[2] - 0.13 - ecart / mg.ech]);
/** Le père, la main ouverte derrière le dos de Margot (la droite : celle qu'on voit quand il marche derrière elle ; la gauche s'il marche à côté, face à nous). */
export function pereMain(d: Donnees, T: number, mg: ActeurM, p: V3, ry: number, pose: Pose, face: Face, m: "montre" | "marque", ecart: number, k = 1, o: O & { main?: "g" | "d" } = {}): ActeurM {
  const { main = "d", ...r } = o, a = pointMain(mg, ecart), po = saisir(p, ry, EP, { ...pose, torse: (pose.torse ?? 0) + (main === "d" ? 0.09 * k : 0) }, main === "d" ? { d: a } : { g: a }, k); return pere(p, ry, po, face, m, { ...r, etat: { ...(r.etat ?? {}), touche: ["margot"] } });
}
/** Il marche tourné vers elle : son cap quand il est derrière elle. */
const RYP = 1.57;
// ------------------------------------------------------------------ Le village
const PEAUX = ["#F3C9A2", "#8A5A3C", "#E2AE86", "#C98E62", "#F6D6B4", "#6E4630", "#D8A074", "#EBBE98"];
const GENS: Style[] = [
  { peau: PEAUX[0], poil: "#C86A2E", coupe: "chignon", tenue: "robe", haut: "#3E9A8A", bas: "#2E6A62", pied: "#8A3A2E", c2: "#F6E8C8", c3: "#F2C230" },
  { peau: PEAUX[1], poil: "#1E1612", coupe: "court", tenue: "chemise", haut: "#F2D27A", bas: "#4A5A7A", pied: "#5A3A28", c2: "#FFFFFF" },
  { peau: PEAUX[2], poil: "#3A2A22", coupe: "carre", tenue: "veste", haut: "#D8604A", bas: "#3E3A52", pied: "#2E2A30", c2: "#F6E8D0" },
  { peau: PEAUX[4], poil: "#E8D8B0", coupe: "couronne", tenue: "costume", haut: "#5A6E9A", bas: "#3E4A6A", pied: "#3A2A22", c2: "#FFFFFF", c3: "#C22A20", acc: ["cravate", "chapeau"] },
  { peau: PEAUX[5], poil: "#1A1210", coupe: "tresses", tenue: "tshirt", haut: "#E87AA0", bas: "#4A6AA8", pied: "#F6F1E6", c2: "#FFF0D0", c3: "#6AC05A" },
  { peau: PEAUX[6], poil: "#6A3E22", coupe: "queue", tenue: "salopette", haut: "#F2E2B8", bas: "#3E7A5A", pied: "#8A5A30", c2: "#F2E2B8", c3: "#D8503E" },
  { peau: PEAUX[3], poil: "#2A1C16", coupe: "boucles", tenue: "tablier", haut: "#8AB8E0", bas: "#4A4258", pied: "#3A2A24", c2: "#FFF6E0", bras: true },
  { peau: PEAUX[7], poil: "#B8B2A8", coupe: "tonsure", tenue: "pull", haut: "#7A9A4E", bas: "#5A4A3A", pied: "#3A2A22", c2: "#A8C47A", carrure: 1.12 },
];
export const passant = (i: number, id: string, p: V3, ry: number, ech: number, pose: Pose, face: Face, o: O = {}): ActeurM => acteur(id, p, ry, ech, pose, GENS[i % GENS.length], face, { figurant: true, ...o });
const N0 = (rx = 0, ry = 0): Face => F("normal", "plat", "sourire", [rx, ry]);
/** Un vendeur derrière son étal, un client devant : ils bavardent, un geste chacun. */
const vend = (i: number, p: V3, ry: number, T: number): ActeurM => passant(i, `gens${i}`, p, ry, 0.94 + 0.06 * (i % 3), respire(plante(p, ry, 0.94 + 0.06 * (i % 3), { ...debout(T, i), bd: [-0.9 - 0.25 * Math.sin(T * 1.9 + i), 0.12, -0.9], bg: [-0.2, 0.1, -0.35], tete: [0.18 * Math.sin(T * 0.9 + i), 0.08, 0] }), T, i), N0(0.3 * Math.sin(T * 0.8 + i), -0.1));

// ------------------------------------------------------------------ Poses utiles
/** Droite comme un i. */
const droite = (T: number): Pose => ({ ...debout(T * 0.5), bg: [0.01, 0.05, -0.03], bd: [0.01, 0.05, -0.03], tete: [0, -0.02, 0] });
const moulin = (T: number, k: number): { bg: Mb; bd: Mb } => ({ bg: [-1.5 - 0.9 * Math.sin(T * 17) * k, 0.75 * k, -0.3], bd: [-1.5 + 0.9 * Math.sin(T * 17) * k, 0.75 * k, -0.3] });
const GRAND = (b: Face["bouche"] = "o"): Face => F("grand", "haut", b);
const CALME = F("normal", "plat", "ferme");

export function acteurs(d: Donnees, T: number): ActeurM[] {
  const e = E(d), pl = planDe(d, T), j = trajets(d), A: ActeurM[] = [];
  switch (pl) {
    case "mini": {
      if (Math.round(T) !== 201) return [];
      const p: V3 = [-0.66, 0, 0.75], ry = 0.3, base: Pose = { ...debout(0), torse: -0.06, tete: [0.04, 0.02, -0.08] }, pm = saisir(p, ry, EM, base, { g: [-0.62, 1.12, 1.5], d: [-0.92, 1.1, 1.42] }, 1);
      const q: V3 = [0.78, 0, 0.0], qy = -0.36, pv = saisir(q, qy, EV, { ...debout(0), torse: 0.12, tete: [-0.02, 0.0, 0.08] }, { g: [0.98, 1.34, 0.96], d: [0.72, 1.4, 0.9] }, 1);
      return [margot(p, ry, plante(p, ry, EM, pm), F("grand", "haut", "o", [0.4, -0.2]), { ouv: 2 }), marchand(q, qy, plante(q, qy, EV, pv), F("normal", "haut", "sourire", [-0.6, -0.1]), { ouv: 1 })];
    }
    // ---------------------------------------------------------------- 0. LE MARCHAND TIRE
    case "tire": {
      const r = k01(T, e.clac, e.clac + 0.26), ch = Math.exp(-Math.max(0, T - e.clac) / 0.5), tr0 = 0.02 * Math.sin(T * 60) * (1 - r);
      { const p: V3 = M_ETAL, ry = 0.42, a: Pose = { ...debout(T), torse: -0.2 + tr0, roulis: 0.1, ...moulin(T * 0.55, 0.8), tete: [0.12, 0.12, -0.08] }, sq = squelette(p, ry, a, EM); a.jg = jambeVers(sq, "g", CHAUSSURE.map((v, i) => v - [0, 0.16, 0.12][i]) as V3); a.pg = -0.5; const ap = plante(p, ry, EM, a); a.jd = ap.jd; a.pd = 0;
        const b = plante(p, ry, EM, { ...debout(T), torse: -0.16 * ch * r, ...moulin(T, 0.7 * ch + 0.2), tete: [0.35 * r, -0.35 * r * ch, 0] });
        A.push(margot(p, ry, mixP(a, b, r), r < 0.5 ? F("grand", "haut", "rire", [0.5, -0.4]) : F("grand", "haut", "o", [0.8, 0.5]), { ouv: 2, etat: { enLair: r < 1 } as never })); }
      { const p: V3 = [V_ETAL[0] + 0.1, 0, V_ETAL[2]], ry = -0.52, a = saisir(p, ry, EV, { ...debout(T), torse: -0.2 + tr0, tete: [0.1, 0.1, 0.06] }, { g: [POIGNE[0] + 0.1, POIGNE[1], POIGNE[2] + 0.02], d: [POIGNE[0] - 0.02, POIGNE[1] + 0.03, POIGNE[2] - 0.12] }, 1), b: Pose = { ...debout(T), torse: -0.28 * ch, bg: [-2.3 * mel(0.4, 1, ch), 0.6, -0.5], bd: [-2.1 * mel(0.4, 1, ch), 0.55, -0.6], tete: [-0.35, -0.3 * ch, 0] };
        A.push(marchand(p, ry, plante(p, ry, EV, mixP(a, b, r), 0.3), r < 0.5 ? F("plisse", "haut", "sourire", [-0.6, -0.1]) : F("normal", "haut", "sourire", [-0.7, 0.4]))); }
      return A;
    }
    case "pieces": {
      const c = e.c("pieces"), n = e.piece.filter((x) => T >= x).length, coup = e.piece.reduce((a, x) => a + 0.07 * Math.exp(-Math.max(0, T - x) / 0.09) * (T >= x ? 1 : 0), 0), p: V3 = [-0.86, 0, 0.35], ry = 0.72, m: V3 = [0.02, 0.94 - coup, 1.02], suivi = k01(T, e.roule, e.roule + 0.22), roule: V3 = [0.7, 0.1, 2.6];
      const base: Pose = { ...debout(T), torse: 0.06, bg: [-0.15, 0.08, -0.3] }, po = plante(p, ry, EM, saisir(p, ry, EM, base, { d: m }, k01(T, c - 0.5, c - 0.1))), rg = regarde(p, ry, EM, m, 1), rr = regarde(p, ry, EM, roule, 1); po.tete = [mel(rg[0], rr[0], suivi) * 0.85, mel(rg[1], rr[1], suivi) * 0.75, 0];
      A.push(margot(p, ry, po, F("normal", n > 2 ? "haut" : "plat", suivi > 0.5 ? "o" : "sourire", [mel(0.3, 0.2, suivi), -0.6]), { ouv: suivi > 0.5 ? 1 : 0, plus: (L, sq) => { for (let i = 0; i < Math.min(3, n); i++) { const q = pt(mainDe(sq as never, "d"), [0, 0, 0]); piece(L, tr(null, [q[0] + 0.03 * (i - 1), q[1] + 0.15 + 0.055 * i, q[2] + 0.02 * i], [0.08 * (i - 1), i, 0.05])); } } }));
      const q: V3 = [0.92, 0, 0.3], qy = -0.74, k = (T - c) / Math.max(0.1, e.roule - c), hm: V3 = [0.4, 1.62 + 0.05 * Math.sin(T * 17), 0.95]; const pv = plante(q, qy, EV, saisir(q, qy, EV, { ...debout(T), torse: 0.05, bg: [-0.35, 0.2, -1.0] }, { d: hm }, 1)); void k; pv.tete = [0.1, 0.18, 0.04 * Math.sin(T * 6)]; A.push(marchand(q, qy, pv, F("plisse", "haut", "sourire", [-0.4, -0.5])));
      return A;
    }
    case "coucou": case "gauches": return [];
    case "suivait": {
      const m = suit(j.margot1, T, EM, () => 0, { amp: 1 }), k = k01(T, e.trebuche, e.trebuche + 0.26), r = k01(T, e.trebuche + 0.62, e.trebuche + 1.1), b = k * (1 - r), v = moulin(T, 0.6), lac: V3 | undefined = T > e.lacet - 0.25 ? [bete(d, T)!.M.elements[12] + 0.16, 0.05, bete(d, T)!.M.elements[14] + 0.1] : undefined;
      const po = mixP(m.pose, { ...m.pose, torse: 0.34, bg: v.bg, bd: v.bd, tete: [0.15, -0.3, 0] }, b), mg = margot(m.p, mel(1.05, 0.95, k), plante2(m, po, k), b > 0.4 ? GRAND("o") : F("normal", "haut", r > 0.5 ? "rire" : "sourire", [0.3, -0.2]), { ouv: b > 0.4 ? 2 : 0, rx: 0.2 * b, lacet: r > 0.3 ? undefined : lac, etat: { enLair: b > 0.05, touche: ["pere"] } as never });
      const q = suit(j.pere1, T, EP, () => 0, { amp: 0.4 }); A.push(mg, pereMain(d, T, mg, q.p, RYP, { ...q.pose, tete: [-0.74, 0.06, 0] }, r > 0.4 ? F("joie", "doux", "sourire") : F(b > 0.4 ? "grand" : "normal", b > 0.4 ? "haut" : "doux", b > 0.4 ? "o" : "sourire", [0.4, -0.3]), "montre", 0.2 * (1 - k01(T, e.trebuche + 0.1, e.trebuche + 0.3)))); return A;
    }
    // ---------------------------------------------------------------- 2. LE MARCHÉ
    case "marche": {
      const m = suit(j.margot2, T, EM, () => 0, { amp: 1.15 }), rg = 0.5 * Math.sin((T - e.c("marche")) * 3.4); const mg = margot(m.p, m.ry, { ...m.pose, tete: [rg, -0.06, 0] }, F("normal", "haut", "rire", [rg, 0.1]), { ouv: 1, etat: { touche: ["pere"] } as never });
      const pp: V3 = [m.p[0] - 1.12, 0, m.p[2] - 0.5], tp = { ...m, p: pp }; const wq = suit(decale(j.margot2, -1.12, -0.5), T, EP, () => 0, { amp: 0.5 }); void tp; A.push(mg, pereMain(d, T, mg, wq.p, 0.32, { ...wq.pose, tete: [0.3, 0.12, 0] }, F("joie", "doux", "sourire"), "montre", 0.2, 1, { main: "g" }));
      foule(A, T, 0); return A;
    }
    case "etals": case "colere": case "retard": case "timidite": {
      RANG.x.forEach((x, i) => { if (i === 1) return; const p: V3 = [x + (i === 0 ? 0.25 : i === 2 ? 0.2 : 1.45), 0, RANG.z - 1.12]; A.push(vend(i, p, 0.06, T)); });
      { const x = RANG.x[0], a: V3 = [x - 1.75, 0, 0.55], b: V3 = [x + 1.82, 0, 0.5]; A.push(passant(4, "cliente", a, 0.75, 0.86, plante(a, 0.75, 0.86, { ...debout(T, 4), bg: mixM([0, 0.06, -0.1], [-1.35, 0.1, -0.3], k01(T, e.c("etals") + 0.2, e.c("etals") + 0.6)), tete: [0.25, 0.05, 0] }), F("grand", "haut", "rire", [0.4, 0]))); A.push(passant(7, "client2", b, -0.8, 1.0, plante(b, -0.8, 1.0, { ...debout(T, 7), bd: [-0.7, 0.2, -1.5], tete: [-0.1, 0.12, 0] }), F("normal", "haut", "sourire", [-0.4, -0.3]))); }
      { // le monsieur au chapeau caresse la colère : elle ronronne
        const x = RANG.x[1], p: V3 = [x + 1.34, 0, 0.22], ry = -0.72, k = k01(T, e.caresse - 0.42, e.caresse - 0.04), v = Math.max(0, T - e.caresse), cible: V3 = [x + 0.32 + 0.12 * Math.sin(v * 8), RANG.h + 1.06, RANG.z + 0.36 + 0.03 * Math.cos(v * 8)]; const po = plante(p, ry, 1.0, saisir(p, ry, 1.0, { ...debout(T, 3), bd: [-0.5, 0.1, -0.7], torse: 0.05 + 0.12 * k, tete: [-0.1, 0.16, 0.06 * Math.sin(T * 3)] }, { d: cible }, k)); A.push(passant(3, "monsieur", p, ry, 1.0, po, k > 0.8 ? F("joie", "doux", "sourire") : F("normal", "haut", "sourire", [-0.5, -0.1]), { figurant: false })); }
      { const x = RANG.x[2], p: V3 = [x + 1.42, 0, 0.72], ry = -0.75, k = k01(T, e.c("retard") - 0.3, e.c("retard") + 0.05); A.push(passant(2, "pressee", p, ry, 0.95, plante(p, ry, 0.95, { ...debout(T, 2), bg: mixM([-0.4, 0.2, -1.0], [-1.0, -0.2, -1.55], k), bd: G.hanche(), tete: [0.12, 0.25, 0] }), F("bas", "colere", "ferme", [-0.1, -0.5]))); }
      { const x = RANG.x[3], p: V3 = [x - 1.8, 0, 0.45], ry = 0.78; A.push(passant(0, "curieuse", p, ry, 0.95, plante(p, ry, 0.95, { ...debout(T, 5), torse: 0.2, bg: [-0.45, 0.1, -0.9], bd: [-0.45, 0.1, -0.9], tete: [-0.1, 0.12, 0] }), F("normal", "doux", "sourire", [0.4, -0.1]))); }
      return A;
    }
    // ---------------------------------------------------------------- 3. PREMIER RANG
    case "verre": {
      const p: V3 = [0.42, 0, 0.24], ry = 0.72, r = k01(T, e.verre, e.verre + 0.2), k = k01(T, e.c("verre") - 0.4, e.verre - 0.12), b = e.c("verre"); const cible: V3 = [1.22, H_TAB + 0.5, 0.82]; void b;
      const po = plante(p, ry, EM, mixP(saisir(p, ry, EM, { ...debout(T), torse: 0.1, bg: [-0.5, 0.35, -1.75], tete: [0.12, 0.12, 0] }, { d: cible }, k), { ...debout(T), torse: -0.06, bg: [-1.7, 0.55, -1.3], bd: [-1.6, 0.6, -1.3], tete: [0.2, 0.1, 0] }, r)), mg = margot(p, ry, po, r > 0.4 ? GRAND("o") : F("normal", "haut", "sourire", [0.6, -0.4]), { ouv: r > 0.4 ? 2 : 0, etat: { touche: ["pere"] } as never });
      const q: V3 = [p[0] + DERRIERE.dx, 0, p[2] + DERRIERE.dz]; A.push(mg, pereMain(d, T, mg, q, RYP, plante(q, RYP, EP, { ...debout(T, 2), tete: [-0.76, 0.06, 0], bg: [-0.25, 0.08, -0.5] }), r > 0.5 ? F("joie", "haut", "rire") : F("normal", "doux", "sourire", [0.4, -0.2]), "montre", 0.2)); return A;
    }
    case "marches": {
      const c = e.c("marches"), k = k01(T, e.rate, e.rate + 0.24), r = k01(T, e.rate + 0.5, e.rate + 0.9), b = k * (1 - 0.6 * r), tj = marcheEsc(d), m = suit(tj, T, EM, solEsc, { amp: 1.1 }), v = moulin(T, 0.75), po = mixP(m.pose, { ...m.pose, torse: 0.22, bg: v.bg, bd: v.bd, tete: [0.1, -0.24, 0.08] }, b); void c;
      const mg = margot(m.p, 0.42 * 1, po, b > 0.35 ? GRAND("o") : F("normal", "haut", "sourire", [0.4, -0.4]), { ouv: b > 0.35 ? 2 : 0, rx: 0.2 * b, etat: { enLair: b > 0.03, touche: ["pere"] } as never });
      const z = ESC.z0 - 1.5 * ESC.p, q: V3 = [-0.93, solEsc(0, z), z], pr = k01(T, e.rate - 0.75, e.rate - 0.3); A.push(mg, pereMain(d, T, mg, q, 0.42, plante(q, 0.42, EP, { ...debout(T, 2), bd: [-0.12, 0.0, -0.3], bg: [-0.4, 0.1, -0.5], tete: [mel(0.0, 0.25, pr), mel(0.0, 0.2, pr), 0] }), b > 0.35 ? F("grand", "haut", "o", [0.3, -0.4]) : F("normal", "doux", "sourire", [0.3, -0.3]), "montre", 0.2 * (1 - k01(T, e.rate + 0.08, e.rate + 0.26)), pr, { main: "g" })); return A;
    }
    case "photo": return classe(d, T);
    // ---------------------------------------------------------------- 4. NI REPRIS, NI ÉCHANGÉ
    case "sure": case "ni": case "part": {
      const v0: V3 = V_ETAL, vy = -0.62, parle = pl === "part" ? 0 : dit(d, T, 4, pl === "sure" ? 0 : 4, pl === "sure" ? 3 : 7), s = pl === "sure" ? k01(T, e.sourcil, e.sourcil + 0.22) : 1, h = pl === "ni" ? fen(T, e.montreP - 0.05, e.montreP + 0.32, 99, 100) : 0;
      let pv: Pose = { ...debout(T, 3), torse: 0.05 + 0.1 * s * (pl === "sure" ? 1 : 0), bg: mixM([-0.45, 0.12, -1.1], G.hanche(), pl === "part" ? 1 : 0), bd: [-0.55, 0.05, -1.5], tete: [-0.02, 0.05 + 0.08 * s, 0.1 * s * (pl === "sure" ? 1 : 0.3)] }; pv = saisir(v0, vy, EV, pv, { d: [0.72, 2.42, -0.62] }, h);
      A.push(marchand(v0, vy, respire(plante(v0, vy, EV, pv), T), F(pl === "part" ? "plisse" : "normal", "haut", pl === "part" ? "sourire" : "sourire", [-0.5, -0.05]), { ouv: parle }));
      if (pl === "part") { const m = suit(j.part, T, EM, () => 0, { amp: 1.1 }), p = m.p; A.push(margot(p, m.ry, { ...m.pose, tete: [mel(0.35, 0, k01(T, e.part, e.part + 0.2)), mel(0, -0.08, k01(T, e.part, e.part + 0.3)), 0] }, F("normal", "haut", T < e.part + 0.3 ? "sourire" : "sourire", [0, 0.1]), { ouv: dit(d, T, 4, 8, 8) })); return A; }
      const p: V3 = [-1.2, 0, 0.55], ry = 0.55, hoche = pl === "ni" ? 0.1 * Math.sin((T - e.montreP) * 7) * fen(T, e.montreP + 0.7, e.montreP + 0.9, e.montreP + 1.5, e.montreP + 1.8) : 0; const pm = plante(p, ry, EM, { ...debout(T), bg: [-0.42, 0.0, -1.42], bd: [-0.42, 0.0, -1.42], tete: [mel(0.22, 0.05, h), -0.14 + hoche, 0] }); A.push(margot(p, ry, respire(pm, T, 1), F("normal", pl === "ni" ? "plat" : "haut", "ferme", [mel(0.5, 0.2, h), mel(0.2, 0.5, h)]), { plus: (L, sq) => { const a = pt(mainDe(sq as never, "d"), [0, 0, 0]), b = pt(mainDe(sq as never, "g"), [0, 0, 0]); for (let i = 0; i < 3; i++) piece(L, tr(null, [(a[0] + b[0]) / 2 + 0.05 * (i - 1), (a[1] + b[1]) / 2 + 0.16 + 0.05 * i, (a[2] + b[2]) / 2 + 0.03], [0.1, i, 0.06 * (i - 1)]), 0.3); } })); return A;
    }
    // ---------------------------------------------------------------- 5. PARFAITE
    case "parfaite": { const m = suit(j.parfaite, T, EM, () => 0, { amp: 0.72 }); return [margot(m.p, 0, { ...m.pose, roulis: 0, torse: 0.0, tete: [0, -0.04, 0] }, CALME)]; }
    case "zverre": { const p: V3 = [0, 0, -0.98], k = k01(T, e.c("zverre") - 0.3, e.pose), l = k01(T, e.pose + 0.18, e.pose + 0.5), cible: V3 = [-0.17, mel(1.72, H_TAB + 0.24, k), mel(-0.35, -0.12, k)]; const po = plante(p, 0, EM, saisir(p, 0, EM, { ...droite(T), torse: 0.1, tete: [0, 0.2, 0] }, { d: m3(cible, [-0.45, 1.36, -0.45], l), g: m3([0.17, cible[1], cible[2]], [0.45, 1.36, -0.45], l) }, 1)); return [margot(p, 0, po, F("bas", "plat", "ferme", [0, -0.7]), { etat: { saisit: ["table"] } as never })]; }
    case "ztache": { const p: V3 = [0, 0, -0.98], k = k01(T, e.attrape - 0.3, e.attrape), l = k01(T, e.attrape + 0.12, e.attrape + 0.4), po = plante(p, 0, EM, saisir(p, 0, EM, { ...droite(T), torse: 0.08, tete: [mel(0.25, 0, l), 0.22, 0] }, { d: [-0.52, H_TAB + 0.3 + 0.06 * k01(T, e.c("ztache"), e.c("ztache") + 0.3), -0.2], g: m3([0.55, 1.3, -0.45], [0.36, H_TAB + 0.2, -0.06], k) }, 1)); return [margot(p, 0, po, F("bas", "plat", l > 0.5 ? "sourire" : "ferme", [mel(0.4, 0, l), -0.6]), { etat: { saisit: ["table"] } as never })]; }
    case "zmarche": { const m = suit(j.zmarche, T, EM, solEsc, { amp: 0.6 }); return [margot(m.p, 0, { ...m.pose, roulis: 0, tete: [0, 0.02, 0] }, CALME)]; }
    // ---------------------------------------------------------------- 6. SA MAIN
    case "petite": case "huit": case "douze": case "cas": {
      const i = pl === "petite" ? 0 : pl === "huit" ? 1 : 2, ech = AGES[i], [tm, tp] = [[j.m0, j.p0], [j.m1, j.p1], [j.m2, j.p2]][i], m = suit(tm, T, ech, () => MURET.h, { amp: 0.5 }), w = pl === "cas" ? fen(T, t(d, 6, 11) - 0.05, t(d, 6, 11) + 0.2, t(d, 6, 13) + 0.12, t(d, 6, 13) + 0.5) : 0, eq = 0.55 + 0.25 * i, osc = Math.sin(T * 5.2 + i);
      const po = mixP({ ...m.pose, bg: [-0.25 + 0.1 * osc, 1.25 - 0.2 * i, -0.1], bd: [-1.35 - 0.1 * osc, 0.55, -0.12], roulis: 0.05 * osc * eq }, { ...m.pose, torse: 0.2, roulis: 0.1 * Math.sin(T * 9), ...moulin(T * 0.7, 0.8), tete: [0.1, -0.1, 0.06] }, w), mg = margot(m.p, 0.98, po, w > 0.45 ? GRAND("o") : F(i === 0 ? "grand" : "normal", "haut", i === 0 ? "rire" : "sourire", [0.3, -0.2]), { ech, ouv: w > 0.45 ? 1 : 0, etat: { touche: ["pere"], enLair: w > 0.05 } as never });
      const q = suit(tp, T, EP, () => 0, { amp: 0.4 }), fl = [0.3, 0.12, 0][i]; let pp: Pose = { ...q.pose, torse: (q.pose.torse ?? 0) + [0.34, 0.2, 0.06][i], tete: [-0.72, [0.0, 0.0, 0.04][i], 0] }; if (fl) pp = { ...pp, y: (pp.y ?? 0) - 0.02 }; A.push(mg, pereMain(d, T, mg, q.p, RYP, pp, i === 1 ? F("joie", "doux", "sourire") : F("normal", w > 0.4 ? "haut" : "doux", w > 0.4 ? "o" : "sourire", [0.4, -0.1]), "montre", 0.2 - 0.05 * w)); return A;
    }
    case "soir": case "poche": {
      const m = suit(j.soir, T, EM, () => 0, { amp: 0.5 }), q = suit(j.soirP, T, EP, () => 0, { amp: 0.4 }), pose1 = k01(T, e.avance + 0.42, e.avance + 0.85), l = pl === "poche" ? k01(T, e.c("poche") + 0.05, e.c("poche") + 0.4) : 0, cib: V3 = [1.16, H_TAB + 0.16, 0.6];
      const pm = saisir(m.p, m.ry, EM, { ...m.pose, bg: [-0.1, 0.05, -0.2], tete: [mel(0.05, 0.3, l), 0.12 * (1 - l), 0] }, { d: m3([m.p[0] + 0.55, 1.4, m.p[2] + 0.55], cib, pose1) }, 1), pm2 = mixP(pm, { ...m.pose, ...droiteBras, tete: [0.32, 0.02, 0] }, l), mg = margot(m.p, m.ry, pm2, F(l > 0.5 ? "normal" : "bas", "plat", "ferme", [0.4, l > 0.5 ? 0 : -0.5]), { etat: { touche: ["pere"] } as never, plus: l < 0.02 ? (L, sq) => { const c = pt(mainDe(sq as never, "d"), [0, 0, 0]); if (pose1 < 0.98) assiette(L, tr(null, [c[0] + 0.2, Math.max(H_TAB + 0.01, c[1] - 0.12), c[2] - 0.12], [0.06 * (1 - pose1), 0, 0]), 0.66); } : undefined });
      // il attend, la main ouverte dans le vide ; il la regarde ; il la range dans sa poche
      const re = pl === "poche" ? k01(T, e.regarde, e.regarde + 0.55) : 0, po = pl === "poche" ? k01(T, e.poche, e.pocheFin) : 0, ry = RYP, base: Pose = { ...q.pose, tete: [-0.66, 0.2, 0], bg: [-0.05, 0.08, -0.25] }, a = saisir(q.p, ry, EP, base, { d: pointMain(mg, 0.17) }, 1), reg = saisir(q.p, ry - 0.5 * re, EP, { ...base, torse: 0.08, tete: [-0.42, 0.4, 0] }, { d: [q.p[0] + 0.55, 1.62, q.p[2] + 1.05] }, 1), poc: Pose = { ...base, torse: 0.1, bd: [0.16, 0.2, -0.62], tete: [-0.5, 0.3, 0.05] };
      A.push(mg, pere(q.p, ry - 0.5 * re, mixP(mixP(a, reg, re), poc, po), re < 0.4 ? F("normal", "doux", "sourire", [0.5, -0.3]) : F("bas", po > 0.4 ? "triste" : "inquiet", "ferme", [mel(0.5, 0.1, po), -0.6]), "montre", { etat: { touche: ["margot"] } as never })); return A;
    }
    case "personne": { const p: V3 = [0, 0, -3.4], c = e.c("personne"), k = fen(T, c + 0.42, c + 0.95, 98, 99); return [margot(p, 0, plante(p, 0, EM, { ...droite(T), tete: [-1.0 * k, 0.05 * k, 0] }), F("normal", k > 0.3 ? "inquiet" : "plat", "ferme", [-0.7 * k, -0.1]))]; }
    // ---------------------------------------------------------------- 8. VENDUE
    case "court": {
      const m = suit(j.court, T, EM, () => 0, { amp: 0.95 }); A.push(margot(m.p, m.ry, { ...m.pose, tete: [0, -0.1, 0] }, F("grand", "inquiet", "o", [0.1, 0.1]), { ouv: 1 })); foule(A, T, 1); return A;
    }
    case "panier": case "monsieur": case "montre": {
      const m = suit(j.arrive, T, EM, () => 0, { amp: 1.2 }), v0: V3 = V_ETAL, vy = -0.6, parle = dit(d, T, 8, pl === "panier" ? 5 : pl === "monsieur" ? 8 : 13, pl === "panier" ? 7 : pl === "monsieur" ? 12 : 14), non = pl === "panier" ? 0.2 * Math.sin((T - e.tard) * 9) * fen(T, e.tard, e.tard + 0.15, e.tard + 0.6, e.tard + 0.85) : 0;
      const vd = k01(T, e.vendu - 0.05, e.vendu + 0.4) * (pl === "panier" ? 1 : 0), ht = pl === "monsieur" ? fen(T, e.haut - 0.05, e.haut + 0.32, e.poignet - 0.12, e.poignet + 0.15) : 0, po = pl === "montre" ? 1 : k01(T, e.poignet, e.poignet + 0.4);
      const cible: V3 = [-0.12, 1.74, 0.2]; let pv: Pose = { ...debout(T, 3), torse: 0.05, bg: [-0.3, 0.1, -0.7], bd: [-0.35, 0.08, -0.6], tete: [-0.05 + non, 0.12, 0.06] }; pv = saisir(v0, vy, EV, pv, { d: [0.55, 1.78, -0.7] }, vd); pv = mixP(pv, { ...pv, bd: [-2.75, 0.25, -0.2], tete: [0.05, -0.12, 0] }, ht); pv = saisir(v0, vy, EV, pv, { d: cible }, po); if (po > 0) { const tire = k01(T, e.poignet + 0.3, e.poignet + 0.52); pv = saisir(v0, vy, EV, pv, { g: [mel(0.12, 0.46, tire), 1.62, 0.5] }, k01(T, e.poignet, e.poignet + 0.3)); }
      A.push(marchand(v0, vy, respire(plante(v0, vy, EV, pv), T), F("normal", pl === "panier" ? "doux" : "haut", pl === "montre" ? "sourire" : "ferme", [-0.5, po > 0.5 ? -0.2 : 0]), { ouv: parle, m: pl === "montre" ? 1 : k01(T, e.poignet + 0.3, e.poignet + 0.52) }));
      const cp = pl === "montre" ? k01(T, e.comprend, e.comprend + 0.34) : 0, es = 1 - k01(T, e.c("panier") + 0.6, e.c("panier") + 1.8), p = m.p, ry = pl === "panier" ? m.ry : 0.72, tete: V3 = pl === "panier" ? [0.35 - 0.2 * vd, 0.08, 0] : [0.12, mel(0.05, -0.05, cp), 0]; const h: Partial<Pose> = { bg: mixM([-0.2, 0.08, -0.3], [-1.0, -0.3, -1.75], cp), bd: mixM([-0.25, 0.08, -0.35], [-1.0, -0.3, -1.75], cp), tete };
      const pm = mixP({ ...m.pose, tete }, respire(plante(p, ry, EM, { ...debout(T), torse: 0.04 - 0.1 * cp, ...h } as Pose), T, 0, 0.7 * es), pl === "panier" ? k01(T, j.arrive.t1 - 0.05, j.arrive.t1 + 0.3) : 1); A.push(margot(p, ry, pm, cp > 0.4 ? F("grand", "haut", "o", [0.4, 0]) : F("normal", pl === "panier" ? "inquiet" : pl === "monsieur" ? "triste" : "inquiet", pl === "panier" && vd > 0.5 ? "o" : "ferme", [0.5, pl === "montre" ? 0 : -0.1]), { ouv: cp > 0.4 ? 1 : 0 })); return A;
    }
    // ---------------------------------------------------------------- 9. CLING
    case "rentre": { const m = suit(j.rentre, T, EM, () => 0, { amp: 0.95 }); return [margot(m.p, m.ry, { ...m.pose, tete: [0, -0.04, 0] }, F("normal", "inquiet", "o", [0, 0.1]), { ouv: 1 })]; }
    case "filet": case "cling": {
      const m = suit(j.porte, T, EM, () => 0, { amp: 0.6 }), k = k01(T, e.roule9 + 0.1, e.roule9 + 0.4), s = 0.06 * Math.exp(-Math.max(0, T - e.cling) / 0.12) * (T > e.cling ? 1 : 0); const po: Pose = { ...m.pose, tete: [mel(0.05, 0.25, k), mel(0.06, 0.4, k), 0], torse: (m.pose.torse ?? 0) + 0.06 * k - s }; return [margot(m.p, m.ry, po, k > 0.5 ? F("grand", "haut", "o", [0.1, -0.7]) : F("normal", "inquiet", "ferme", [-0.4, -0.1]), { ouv: k > 0.5 ? 1 : 0 })];
    }
    // ---------------------------------------------------------------- 10. SEPT ASSIETTES
    case "ouvre": { const m = suit(j.seuil, T, EM, () => 0, { amp: 0.8 }), k = k01(T, e.ouvre + 0.45, e.ouvre + 0.8); return [margot(m.p, 0, { ...m.pose, bd: mixM(m.pose.bd, [-1.25, 0.02, -0.35], 1 - k), tete: [0, 0.1 * k, 0] }, k > 0.4 ? GRAND("o") : F("normal", "inquiet", "ferme"), { ouv: k > 0.4 ? 2 : 0, etat: { saisit: ["porte"] } as never })]; }
    case "effet": {
      const h = huitieme(d, T), rat = k01(T, e.retombe - 0.75, e.retombe - 0.2), choc = Math.exp(-Math.max(0, T - e.retombe) / 0.1) * (T >= e.retombe ? 1 : 0), fin = k01(T, e.retombe + 0.12, e.retombe + 0.4); const main: V3 = [h.p[0], Math.min(h.p[1], 1.9) - 0.12 - 0.08 * choc, h.p[2] + 0.04], suis: [number, number, number] = [mel(0, 0.4, k01(h.u, 0.2, 0.8)) * (1 - 0.4 * fin), mel(0.05, -0.32, fen(h.u, 0.02, 0.2, 0.75, 1)), 0.05];
      const base = assisP(T, { bg: [-0.62, 0.35, -1.0], bd: [-0.78, 0.02, -1.45], tete: suis }), po = saisir(SOL_P, 0, EP, base, { g: main }, rat); return [pere(SOL_P, 0, po, h.u < 0.97 ? F("grand", "haut", "o", [mel(0.1, 0.5, h.u), mel(0.8, 0.2, h.u)]) : F("normal", "haut", "sourire", [0.5, -0.1]), "marque", { posture: "assis", ouv: h.u < 0.97 ? 1 : 0 })];
    }
    case "gens": case "tienne": {
      const parle = dit(d, T, 11, pl === "gens" ? 0 : 8, pl === "gens" ? 7 : 10), k = pl === "tienne" ? k01(T, e.tend, e.tend + 0.45) : 0, g = pl === "gens" ? fen(T, e.genee - 0.1, e.genee + 0.3, e.genee + 1.35, e.genee + 1.75) : 0, b = bete(d, T)!, c: V3 = [b.M.elements[12], b.M.elements[13] + 0.36, b.M.elements[14]];
      let po = assisP(T, { bg: [-0.78, 0.02, -1.45], bd: [-0.78, 0.02, -1.45], tete: [mel(0.05, -0.32, k), mel(0.1 - 0.06 * g, -0.12, k), 0.1 * g] }); po = mixP(po, { ...po, bg: [-2.3, 0.35, -2.2] }, g); if (pl === "tienne") po = saisir(SOL_P, -0.3 * k, EP, { ...po, torse: 0.04 + 0.16 * k }, { g: [c[0] + 0.3, c[1], c[2] + 0.04], d: [c[0] - 0.26, c[1] - 0.04, c[2] - 0.06] }, mel(0.6, 1, k));
      A.push(pere(SOL_P, -0.3 * k, po, pl === "gens" ? F(g > 0.4 ? "bas" : "normal", "inquiet", "sourire", [0.1 - 0.5 * g, -0.2]) : F("normal", "doux", "sourire", [-0.5, 0.3]), "marque", { ouv: parle, posture: "assis", etat: { touche: ["margot"] } as never }));
      if (pl === "tienne") { const p: V3 = [-1.62, 0, 1.2], ry = 0.92, a = k01(T, e.tend + 0.15, e.tend + 0.6); A.push(margot(p, ry, respire(plante(p, ry, EM, flechitP(p, ry, { ...debout(T), torse: 0.1 + 0.08 * a, bg: mixM([-0.1, 0.06, -0.2], [-1.05, 0.05, -0.5], a), bd: mixM([-0.1, 0.06, -0.2], [-0.95, 0.05, -0.55], a), tete: [0.12, 0.2, 0] }, 0.1 * a)), T), F("normal", "triste", "sourire", [0.4, -0.4], [], 1), { etat: { touche: ["pere"] } as never })); }
      return A;
    }
    // ---------------------------------------------------------------- 12. IL M'A RATTRAPÉE
    case "reprise": case "pas": case "rattrape": {
      const m = suit(j.pas, T, EM), b = bascule(d, T), s = pl === "reprise" ? k01(T, e.prend, e.serre + 0.2) : 1, ri = k01(T, e.rit, e.rit + 0.35), vn = pl === "rattrape" ? k01(T, e.contact + 0.12, e.rit + 0.1) : 0, v = b.k * (1 - b.tient);
      const serre: Pose = { ...m.pose, bg: mixM([-1.05, 0.05, -0.6], [-1.02, -0.3, -1.35], s), bd: mixM([-0.95, 0.05, -0.6], [-0.86, -0.3, -1.45], s), tete: [mel(0.1, 0.28, s * (1 - v)) - 1.2 * vn, mel(0.18, 0.3, s * (1 - v)) - 0.4 * v - 0.18 * ri, 0.12 * s * (1 - v)] }, po: Pose = b.k > 0.01 ? { ...serre, jd: mixM(serre.jd, [0.42, 0.06, 0.95], v), jg: mixM(serre.jg, [-0.24, 0.0, 0.3], v), pd: mel(serre.pd ?? 0, 0.7, v), torse: mel(serre.torse ?? 0, 0.1, b.k) } : serre;
      const mg = margot(m.p, m.ry, po, v > 0.35 ? GRAND("o") : pl === "reprise" ? F(s > 0.6 ? "ferme" : "normal", "doux", "sourire", [0.2, -0.3], [], 1) : ri > 0.4 ? F("joie", "haut", "rire") : F("joie", "doux", "sourire"), { ouv: v > 0.35 ? 2 : ri > 0.4 ? 1 : 0, rx: b.rx, etat: { enLair: b.k > 0.02, touche: ["pere"] } as never });
      const q = suit(j.pasP, T, EP, () => 0, { amp: 0.4 }), dec = pl === "reprise" ? 0.42 : mel(0.36, 0, k01(T, e.emmele + 0.35, e.contact)), kk = pl === "reprise" ? 0.0 : k01(T, e.emmele - 0.05, e.contact), pp: Pose = { ...q.pose, torse: (q.pose.torse ?? 0) + 0.95 * b.rx, bd: [-0.35, 0.05, -0.55], tete: [-0.66, 0.18 - 0.1 * ri, 0] };
      A.push(mg, pereMain(d, T, mg, q.p, RYP, pp, v > 0.35 ? F("grand", "haut", "o", [0.5, -0.2]) : ri > 0.3 ? F("joie", "haut", "rire") : F("normal", "doux", "sourire", [0.4, -0.2]), "marque", dec, kk, {})); return A;
    }
    case "question": {
      const m = suit(j.qM, T, EM, () => 0, { amp: 0.7 }), q = suit(j.qP, T, EP, () => 0, { amp: 0.7 }), b = bete(d, T)!, up = k01(T, e.souleve, e.souleve + 0.42), rg = k01(T, e.regard - 0.2, e.regard + 0.15), mg: V3 = b.o.courte!, md: V3 = b.o.main!;
      A.push(margot(m.p, m.ry, saisir(m.p, m.ry, EM, { ...m.pose, tete: [-0.35 * (1 - rg), 0.14 * (1 - rg), 0] }, { d: mg }, 1), F("normal", rg > 0.5 ? "haut" : "doux", "sourire", [-0.4 * (1 - rg), -0.3 * (1 - rg)])), pere(q.p, q.ry, saisir(q.p, q.ry, EP, { ...q.pose, tete: [0.35 * (1 - rg), 0.18 * (1 - rg), 0] }, { g: md }, 1), F("normal", rg > 0.5 ? "haut" : "doux", "sourire", [0.4 * (1 - rg), -0.3 * (1 - rg)]), "marque", {})); void up; foule(A, T, 2); return A;
    }
  }
  return A;
}
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const droiteBras: Partial<Pose> = { bg: [0.01, 0.05, -0.03], bd: [0.01, 0.05, -0.03] };
/** Assis par terre, jambes tendues en V vers la caméra. */
const assisP = (T: number, o: Partial<Pose>): Pose => ({ y: -0.95 + 0.215, torse: 0.04 + 0.012 * Math.sin(T * 1.6), tete: [0, 0, 0], jg: [-1.5, 0.52, 0.1], jd: [-1.5, 0.52, 0.1], pg: -1.3, pd: -1.3, bg: [-0.8, 0, -1.4], bd: [-0.8, 0, -1.4], ...o });
const flechitP = (p: V3, ry: number, pose: Pose, k: number): Pose => flechit(p, ry, EM, pose, k);
/** Le même trajet, décalé (deux personnes côte à côte). */
type Tj = Parameters<typeof suit>[0];
const decale = (q: Tj, dx: number, dz: number): Tj => ({ ...q, pts: q.pts.map(([x, z]) => [x + dx, z + dz]) as Tj["pts"] });
const mE = new WeakMap<Donnees, Tj>();
/** Elle descend l'escalier, et rate la dernière marche. */
const marcheEsc = (d: Donnees): Tj => { let q = mE.get(d); if (!q) { const e = E(d); mE.set(d, (q = trajet([[0.24, ESC.z0 - 4.2 * ESC.p], [0.24, ESC.z0 - 0.55 * ESC.p]], e.c("marches") - 0.55, 1.6, { arrivee: e.rate + 0.05, ryFin: 0.3 }))); } return q; };
/** Au moment où elle trébuche, un pied reste pris : la pose reprend les pieds du trajet. */
const plante2 = (m: { p: V3; pose: Pose }, po: Pose, k: number): Pose => ({ ...po, jd: mixM(po.jd, [0.35, 0.05, 0.85], k * 0.7), pd: mel(po.pd ?? 0, 0.6, k * 0.7) });

/** Les gens de l'allée : 0 = le marché du dimanche, 1 = on remballe, 2 = le dimanche d'après (ils se retournent et applaudissent quand on la relève). */
function foule(A: ActeurM[], T: number, q: 0 | 1 | 2): void {
  const P: Array<[number, number, number, number]> = [[0, -3.35, -1.7, 0.75], [1, 3.3, -1.4, -0.7], [2, -3.3, -5.1, 0.6], [3, 3.35, -4.8, -0.6], [5, -3.25, -8.6, 0.4], [6, 3.3, -8.3, -0.4], [7, -3.45, 1.2, 0.85], [4, 3.5, 1.5, -0.9]];
  for (const [i, x, z, ry] of P) {
    const ech = i === 4 ? 0.8 : 0.96 + 0.04 * (i % 3), p: V3 = [x, 0, z], b = Math.sin(T * (2 + 0.3 * (i % 3)) + i), po: Pose = q === 1 ? { ...debout(T, i), torse: 0.14, bg: [-1.05 + 0.06 * b, 0.02, -0.6], bd: [-1.05 + 0.06 * b, 0.02, -0.6], tete: [0, 0.1, 0] } : q === 2 && i % 2 === 0 ? { ...debout(T, i), bg: G.clap(0.5 + 0.5 * Math.sin(T * 13 + i)), bd: G.clap(0.5 + 0.5 * Math.sin(T * 13 + i)) } : { ...debout(T, i), bg: [-0.75 - 0.3 * b, 0.12, -0.9], bd: i % 2 ? [-0.3, 0.1, -0.6] : G.hanche(), tete: [0.2 * Math.sin(T * 0.9 + i), 0.04, 0] };
    A.push(passant(i, `foule${i}`, p, ry, ech, plante(p, ry, ech, po), q === 1 ? N0() : F(i % 3 ? "normal" : "joie", "haut", i % 2 ? "rire" : "sourire"), { ouv: q !== 1 && i % 2 ? ((Math.floor(T * 7 + i * 2) % 3) as 0 | 1 | 2) : 0, plus: q === 1 ? (L, sq) => { const a = pt(mainDe(sq as never, "g"), [0, 0, 0]), c = pt(mainDe(sq as never, "d"), [0, 0, 0]), M = tr(null, [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2 + 0.16, (a[2] + c[2]) / 2], [0, ry, 0]); B(L, [0, 0, 0.1], [0.86, 0.5, 0.56], i % 2 ? "#B88A56" : "#A87442", "papier", M); B(L, [0, 0.02, 0.1], [0.14, 0.51, 0.57], "#E0C08A", "papier", M); } : undefined }));
  }
}
// ------------------------------------------------------------------ La photo de classe
const ELEVES: Style[] = [
  { peau: PEAUX[1], poil: "#1A1210", coupe: "afro", tenue: "tshirt", haut: "#F2B84A", bas: "#3E5A8A", pied: "#F6F1E6", c2: "#FFFFFF" },
  { peau: PEAUX[4], poil: "#E8B860", coupe: "carre", tenue: "robe", haut: "#5AA0D8", bas: "#3E6A9A", pied: "#C22A20", c2: "#FFFFFF" },
  { peau: PEAUX[3], poil: "#2A1C16", coupe: "petard", tenue: "hoodie", haut: "#5AAA5A", bas: "#4A4258", pied: "#2E2A30", c2: "#F6F1E6" },
  { peau: PEAUX[0], poil: "#C8602A", coupe: "tresses", tenue: "salopette", haut: "#F6E2B8", bas: "#4A6AA8", pied: "#E87AA0", c2: "#F6E2B8", c3: "#6AC05A" },
  { peau: PEAUX[5], poil: "#1A1210", coupe: "degrade", tenue: "maillot", haut: "#E8604A", bas: "#2E3A5A", pied: "#F6F1E6", c2: "#FFFFFF" },
  { peau: PEAUX[6], poil: "#5A3420", coupe: "queue", tenue: "veste", haut: "#8A5AB0", bas: "#4A4A5A", pied: "#3A2A24", c2: "#F6E8D0", c3: "#F2C230" },
  { peau: PEAUX[7], poil: "#8A5A30", coupe: "meche", tenue: "pull", haut: "#E8A0B0", bas: "#5A6A8A", pied: "#F6F1E6", c2: "#FFFFFF" },
  { peau: PEAUX[2], poil: "#2A2220", coupe: "boucles", tenue: "tshirt", haut: "#3E9A9A", bas: "#6A4A3A", pied: "#F6F1E6", c2: "#FFFFFF" },
];
/** Rangs : le premier au sol (z), le second sur un banc. */
export const RANGS = { z1: 0.5, z2: -0.72, h: 0.62, x0: -2.2, dx: 1.15 } as const;
function classe(d: Donnees, T: number): ActeurM[] {
  const e = E(d), A: ActeurM[] = [], pose0 = (i: number): Pose => ({ ...debout(T, i), bg: [0.03, -0.05, -0.05], bd: [0.03, -0.05, -0.05], tete: [0, -0.03, 0] });
  // le premier rang : Margot, puis quatre élèves ; chacun entraîne le suivant
  for (let i = 0; i < 5; i++) {
    const p: V3 = [RANGS.x0 + i * RANGS.dx, 0, RANGS.z1], a = e.domino + i * 0.085, k = k01(T, a, a + 0.56), ry = 1.42 * k01(T, a - 0.1, a + 0.12), rx = [0.84, 0.82, 0.78, 0.74, 0.68][i] * k, ech = i === 0 ? EM : [0, 0.8, 0.84, 0.78, 0.82][i], b = Math.sin((T - a) * 15) * k * (1 - k01(T, a + 0.5, a + 0.9)), voit = T > a + 0.1;
    const po: Pose = { ...pose0(i), bg: mixM(pose0(i).bg, [-2.2 + 0.4 * b, 0.4, -0.3], k), bd: mixM(pose0(i).bd, [-2.0 - 0.4 * b, 0.35, -0.4], k), tete: [-0.95 * k, -0.42 * k, 0] }, o: O = { ouv: voit ? 2 : 0, rx, etat: { enLair: k > 0.02, touche: ["margot", "el1", "el2", "el3", "el4", "haut0", "haut1", "haut2", "haut3"] } as never };
    A.push(i === 0 ? margot(p, ry, po, voit ? GRAND("o") : F("normal", "haut", "sourire"), o) : acteur(`el${i}`, p, ry, ech, po, ELEVES[i - 1], voit ? GRAND(i % 2 ? "o" : "rire") : F("normal", "plat", "sourire"), o));
  }
  // le second rang, sur le banc : il regarde l'autre disparaître
  for (let i = 0; i < 4; i++) { const p: V3 = [-1.6 + i * 1.18, RANGS.h, RANGS.z2], v = k01(T, e.domino + 0.25 + 0.1 * i, e.domino + 0.5 + 0.1 * i), ech = 0.8 + 0.03 * (i % 2); A.push(acteur(`haut${i}`, p, 0, ech, plante(p, 0, ech, { ...pose0(i + 7), tete: [0.2 * v, 0.34 * v, 0], bg: mixM([0, 0.06, -0.05], [-1.5, -0.3, -2.0], v * (i % 2)), bd: mixM([0, 0.06, -0.05], [-1.5, -0.3, -2.0], v * (i % 2)) }), ELEVES[i + 4], v > 0.5 ? GRAND("o") : F(i % 2 ? "joie" : "normal", "haut", "sourire"), { ouv: v > 0.5 ? 1 : 0, etat: { touche: ["haut0", "haut1", "haut2", "haut3"] } as never })); }
  return A;
}
// ------------------------------------------------------------------ Prises (contrôle physique)
const memoA = new WeakMap<Donnees, { T: number; A: ActeurM[] }>();
export function gens(d: Donnees, T: number): ActeurM[] { const m = memoA.get(d); if (m && m.T === T) return m.A; const A = acteurs(d, T); memoA.set(d, { T, A }); return A; }
export function prises(d: Donnees, T: number): Prise[] {
  const e = E(d), pl = planDe(d, T); if (pl === "rattrape" && T > e.contact + 0.05) { const mg = gens(d, T).find((a) => a.id === "margot")!; return [{ id: "pere", cote: "d", p: pointMain(mg, 0), objet: "le dos de Margot" }]; }
  if (pl === "question") { const b = bete(d, T)!; return [{ id: "margot", cote: "d", p: b.o.courte!, objet: "la main de la maladresse" }, { id: "pere", cote: "g", p: b.o.main!, objet: "la main de la maladresse" }]; }
  if (pl === "effet" && T > e.retombe && T < e.retombe + 0.5) return [{ id: "pere", cote: "g", p: huitieme(d, T).p, objet: "la huitième assiette" }];
  return [];
}
export const teteDe = (d: Donnees, T: number, id: string): V3 | null => { const a = gens(d, T).find((x) => x.id === id); return a ? pt((a.sq as Sq).tete, [0, 0.4, 0]) : null; };
void verre; void TABLE; void PANIER; void ETAL; void Y; void alea; void borne;
