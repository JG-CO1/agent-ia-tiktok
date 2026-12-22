/**
 * ZINÉDINE ZIDANE — boîte à outils commune aux six lieux : le même Zidane à tous les âges, ses proches, les équipes (couleurs seules, aucun écusson), et le FOOT :
 * ballon qui roule vraiment, course, conduite, roulette, frappe, tête, volée, jongles, plongeon du gardien, but dont le filet plie, pelouse, tribunes.
 * Tout est fonction de T. Aucune ressemblance recherchée, aucun logo. Échelle : adulte 1 (≈ 2,9 u ; 1 m ≈ 1,6 u), 14 ans 0,82, 8 ans 0,68. PUR (sauf textures de toile.ts).
 */
import { acteur, F, type ActeurM, type Face, type Style } from "../atelier/persos";
import { bx, cy, pq, sp, tube, type Fam, type ListeO } from "../atelier/dessin";
import { PI, alea, borne, debout, k01, lisse, marche, mel, mixM, pt, tr, type M4, type Pose, type V3 } from "../fleurs/poses";
import { bond, brasVers, jambeVers, mixP, regarde, squelette } from "../physique/mouvement";
import { foule, gradins, photos, victoire } from "../ali/commun";
import { texFoule, texNumero } from "./toile";

export { acteur, F, foule, gradins, photos, victoire };
export type { ActeurM, Face, Style };

// ------------------------------------------------------------------ Le même Zidane à tous les âges
const PEAU = "#E0B088", IRIS = "#5E8A5A", POIL = "#2A1E18";
const z = { peau: PEAU, iris: IRIS, poil: POIL } as const;
export const ZZ = {
  /** 8-13 ans, La Castellane : maillot jaune délavé trop grand, short bleu, genoux sales */ enfant: { ...z, coupe: "court", tenue: "tshirt", haut: "#E8B83A", bas: "#2E5AA8", pied: "#F2EEE4", c2: "#C8922A", court: true } as Style,
  /** 14 ans, le stage : survêtement rouge, sac */ ado: { ...z, coupe: "court", tenue: "hoodie", haut: "#B8323A", bas: "#2A3448", pied: "#F2EEE4", c2: "#F2EEE4" } as Style,
  /** 15-19 ans, Cannes : maillot rouge, short blanc */ cannes: { ...z, coupe: "court", tenue: "tshirt", haut: "#C8262E", bas: "#F6F4EE", pied: "#1E1E22", c2: "#F6F4EE", court: true } as Style,
  /** Cannes, au vestiaire : tee-shirt gris mouillé, short */ vestiaire: { ...z, coupe: "court", tenue: "tshirt", haut: "#A8ACB2", bas: "#2A3448", pied: "#F2EEE4", c2: "#8E9298", court: true } as Style,
  /** 20-24 ans, Bordeaux : marine et blanc, début de tonsure */ bordeaux: { ...z, coupe: "degrade", tenue: "tshirt", haut: "#1E2A52", bas: "#1E2A52", pied: "#16161A", c2: "#F6F4EE", court: true } as Style,
  /** équipe de France : bleu, short blanc, chaussettes rouges (couleurs seules) */ bleus: { ...z, coupe: "tonsure", tenue: "tshirt", haut: "#2448B0", bas: "#F6F4EE", pied: "#16161A", c2: "#D8323A", court: true } as Style,
  /** les Bleus en 1994 : encore des cheveux */ bleus94: { ...z, coupe: "degrade", tenue: "tshirt", haut: "#2448B0", bas: "#F6F4EE", pied: "#16161A", c2: "#D8323A", court: true } as Style,
  /** Turin : rayures noires et blanches (dessinées par `joueur`) */ turin: { ...z, coupe: "tonsure", tenue: "tshirt", haut: "#F6F4EE", bas: "#F6F4EE", pied: "#16161A", c2: "#16161A", court: true } as Style,
  /** Turin, le soir dans la rue : veste de ville */ soir: { ...z, coupe: "tonsure", tenue: "veste", haut: "#3A3E4A", bas: "#2A3448", pied: "#F2EEE4", c2: "#5A5E6A" } as Style,
  /** Madrid : tout en blanc */ madrid: { ...z, coupe: "tonsure", tenue: "tshirt", haut: "#FBFBF8", bas: "#F4F4F0", pied: "#16161A", c2: "#C8CCD4", court: true } as Style,
  /** l'élève entraîneur : pull gris, jean */ eleve: { ...z, coupe: "chauve", tenue: "pull", haut: "#7A8290", bas: "#2E4468", pied: "#3A2A20", c2: "#626A78" } as Style,
  /** l'entraîneur : costume bleu nuit, chemise blanche */ coach: { ...z, coupe: "chauve", tenue: "costume", haut: "#1E2A48", bas: "#1E2A48", pied: "#16161A", c2: "#FFFFFF", c3: "#1A2038", acc: ["cravate"] } as Style,
};
export const ECH = { bebe: 0.36, enfant: 0.68, ado: 0.82, jeune: 0.96, adulte: 1.02 };
/** Tonsure en couronne, crâne lisse : `ZZ.*` avec `coupe: "tonsure"` la dessine déjà. Barbe de trois jours de l'entraîneur : `barbe3(L, sq)`. */
export const barbe3 = (L: ListeO, sq: ActeurM["sq"], c = "#8A7A6C"): void => { bx(L, [0, 0.08, 0.02], [0.79, 0.16, 0.79], c, "mat", undefined, sq.tete, undefined, false); for (const s of [-1, 1]) bx(L, [s * 0.385, 0.22, 0.1], [0.04, 0.2, 0.42], c, "mat", undefined, sq.tete, undefined, false); };
export const GENS = {
  papa: { peau: "#D8A67C", iris: "#4A3626", poil: "#4A3E36", coupe: "court", tenue: "pull", haut: "#5E6E52", bas: "#4A4438", pied: "#3A2A20", c2: "#4E5C44" } as Style,
  maman: { peau: "#E4B48E", iris: "#5A4634", poil: "#3A2620", coupe: "long", tenue: "robe", haut: "#8A3E5E", bas: "#8A3E5E", pied: "#3A2A20", c2: "#E8C8A0" } as Style,
  /** Jean Varraud, recruteur : casquette, parka beige, carnet */ varraud: { peau: "#EBC09A", iris: "#5A6A72", poil: "#B8B2A8", coupe: "court", tenue: "manteau", haut: "#B89A6A", bas: "#4A4438", pied: "#3A2A20", c2: "#8A7048", c3: "#6A5A40", acc: ["casquette"] } as Style,
  /** Guy Lacombe, formateur à Cannes : survêtement bleu, sifflet */ lacombe: { peau: "#EBC09A", iris: "#4A5A6A", poil: "#5E4630", coupe: "degrade", tenue: "hoodie", haut: "#2E5A8A", bas: "#26364E", pied: "#F2EEE4", c2: "#F2EEE4" } as Style,
  /** le même, trente ans après */ lacombe2: { peau: "#EBC09A", iris: "#4A5A6A", poil: "#C8C4BC", coupe: "court", tenue: "pull", haut: "#2E5A8A", bas: "#3E4450", pied: "#3A2A20", c2: "#26486E", acc: ["lunettes"] } as Style,
  /** la famille d'accueil */ accueil: { peau: "#F2D0B0", iris: "#6E7E6A", poil: "#9A6A3E", coupe: "chignon", tenue: "tablier", haut: "#7AA0B8", bas: "#3E5C78", pied: "#3A2A20", c2: "#F6EFE2" } as Style,
  courbis: { peau: "#E8B890", iris: "#4A3626", poil: "#3A3230", coupe: "couronne", tenue: "manteau", haut: "#3A3E4A", bas: "#2A2E38", pied: "#16161A", c2: "#6A6E7A" } as Style,
  jacquet: { peau: "#EBC09A", iris: "#4A6A8A", poil: "#8E8A86", coupe: "court", tenue: "hoodie", haut: "#2448B0", bas: "#1E2A52", pied: "#F2EEE4", c2: "#F6F4EE", acc: ["lunettes"] } as Style,
  platini: { peau: "#EBC09A", iris: "#4A3626", poil: "#3A2A20", coupe: "boucles", tenue: "costume", haut: "#4A4E5A", bas: "#4A4E5A", pied: "#16161A", c2: "#FFFFFF", c3: "#7A1E28", acc: ["cravate"] } as Style,
  lippi: { peau: "#E8B890", iris: "#5A7A8A", poil: "#C8C4BC", coupe: "degrade", tenue: "manteau", haut: "#2A2E38", bas: "#26262C", pied: "#16161A", c2: "#4A4E5A" } as Style,
  arbitre: { peau: "#E2B08A", iris: "#4A3626", poil: "#2A2420", coupe: "court", tenue: "tshirt", haut: "#2A2A30", bas: "#1E1E22", pied: "#16161A", c2: "#E8E060", court: true } as Style,
};
/** Copains du quartier : tee-shirts dépareillés. */
export const COPAINS: Style[] = ["#C8323A", "#3E8A5A", "#F2EEE4", "#7A4A9A", "#E87A3A", "#3A7AA8", "#8A8E98", "#D85A8A"].map((haut, i) => ({ peau: ["#D8A070", "#A06A44", "#F0C8A4", "#7A5038", "#C08A60"][i % 5], iris: "#3A2A20", poil: ["#17110F", "#2A1E18", "#6E4A2C", "#120E0C", "#3A2A20"][i % 5], coupe: (["court", "afro", "degrade", "boucles", "petard", "queue", "court", "couettes"] as const)[i], tenue: "tshirt", haut, bas: ["#2A3448", "#5A4634", "#2E5AA8", "#3A3E4A"][i % 4], pied: "#F2EEE4", c2: "#F2EEE4", court: i % 2 === 0 }) as Style);
/** Équipes, par leurs couleurs seulement : maillot, short, chaussettes. Aucun écusson, aucun sponsor. */
export type Equipe = { haut: string; bas: string; bas2: string; c2: string; encre: string; rayures?: string };
export const EQ = {
  rouge: { haut: "#C8262E", bas: "#F6F4EE", bas2: "#C8262E", c2: "#F6F4EE", encre: "#FFFFFF" } as Equipe,
  jaune: { haut: "#F2C832", bas: "#2E7A4A", bas2: "#F2C832", c2: "#2E7A4A", encre: "#1E5A34" } as Equipe,
  bordeaux: { haut: "#1E2A52", bas: "#1E2A52", bas2: "#1E2A52", c2: "#F6F4EE", encre: "#FFFFFF" } as Equipe,
  bleus: { haut: "#2448B0", bas: "#F6F4EE", bas2: "#D8323A", c2: "#D8323A", encre: "#FFFFFF" } as Equipe,
  tcheques: { haut: "#F6F4EE", bas: "#F6F4EE", bas2: "#F6F4EE", c2: "#C8262E", encre: "#C8262E" } as Equipe,
  betis: { haut: "#2E8A4E", bas: "#F6F4EE", bas2: "#2E8A4E", c2: "#F6F4EE", encre: "#FFFFFF", rayures: "#F6F4EE" } as Equipe,
  milan: { haut: "#C0242C", bas: "#F6F4EE", bas2: "#16161A", c2: "#16161A", encre: "#FFFFFF", rayures: "#16161A" } as Equipe,
  turin: { haut: "#F6F4EE", bas: "#F6F4EE", bas2: "#F6F4EE", c2: "#16161A", encre: "#C8262E", rayures: "#16161A" } as Equipe,
  bresil: { haut: "#F4D03A", bas: "#2E5AB8", bas2: "#F6F4EE", c2: "#2E8A4E", encre: "#2E8A4E" } as Equipe,
  madrid: { haut: "#FBFBF8", bas: "#F4F4F0", bas2: "#FBFBF8", c2: "#C8CCD4", encre: "#26304E" } as Equipe,
  leverkusen: { haut: "#C8262E", bas: "#16161A", bas2: "#C8262E", c2: "#16161A", encre: "#FFFFFF" } as Equipe,
  italie: { haut: "#2E6AC8", bas: "#F6F4EE", bas2: "#2E6AC8", c2: "#F6F4EE", encre: "#FFFFFF" } as Equipe,
  /** gardiens */ gardienVert: { haut: "#3E9A6A", bas: "#1E1E24", bas2: "#1E1E24", c2: "#1E1E24", encre: "#FFFFFF" } as Equipe,
  gardienGris: { haut: "#8A8E9A", bas: "#26262C", bas2: "#26262C", c2: "#26262C", encre: "#FFFFFF" } as Equipe,
};
/** Style d'un joueur quelconque de l'équipe (peau, cheveux tirés de `g`). */
export const tenueDe = (e: Equipe, g = 0): Style => ({ peau: ["#F0C8A4", "#D8A070", "#A06A44", "#7A5038", "#E8B48C"][Math.floor(alea(g * 7 + 1) * 5)], iris: "#3A3A44", poil: ["#17110F", "#5E4630", "#C2934E", "#2A1E18"][Math.floor(alea(g * 5 + 2) * 4)], coupe: (["court", "degrade", "carre", "boucles", "afro"] as const)[Math.floor(alea(g * 3 + 5) * 5)], tenue: "tshirt", haut: e.haut, bas: e.bas, pied: "#16161A", c2: e.c2, court: true });
/** Dessine chaussettes hautes, rayures et numéros (dos + petit devant). À mettre dans `plus`. */
export function maillot(L: ListeO, sq: ActeurM["sq"], e: Equipe, n?: number | string, w = 1): void {
  const s = sq as ReturnType<typeof squelette>;
  for (const g of [s.genouG, s.genouD]) { bx(L, [0, -0.2, 0], [0.405, 0.3, 0.41], e.bas2, "laine", undefined, g, undefined, false); bx(L, [0, -0.07, 0], [0.42, 0.06, 0.425], e.c2, "laine", undefined, g, undefined, false); }
  if (e.rayures) for (const x of [-0.31, 0, 0.31]) for (const zf of [-1, 1]) bx(L, [x * w, 0.49, zf * 0.262 * w], [0.155 * w, 0.96, 0.012], e.rayures, "tissu", undefined, s.torse, undefined, false);
  if (n !== undefined) {
    pq(L, [0, 0.58, -0.275 * w], [0.62, 0.62], texNumero(n, e.encre), { r: [0, PI, 0], M: s.torse, alpha: true });
    pq(L, [0.2, 0.7, 0.275 * w], [0.26, 0.26], texNumero(n, e.encre), { M: s.torse, alpha: true });
  }
}
/** Joueur en tenue complète. `e` = équipe ; `style` = ZZ.xxx pour Zidane, sinon tiré au sort avec `g`. */
export function joueur(id: string, p: V3, ry: number, pose: Pose, e: Equipe, o: { n?: number | string; g?: number; ech?: number; style?: Style; face?: Face; ouv?: number; rx?: number } & Partial<ActeurM> = {}): ActeurM {
  const { n, g = 0, ech = ECH.adulte, style, face, ...r } = o, st = style ?? tenueDe(e, g);
  return acteur(id, p, ry, ech, pose, st, face ?? F("normal", "plat", "ferme"), { ...r, plus: (L, sq, T) => { maillot(L, sq, e, n, st.carrure ?? 1); o.plus?.(L, sq, T); } });
}

// ------------------------------------------------------------------ Le ballon
export const R = 0.3;
const PENTA: V3[] = (() => { const f = (1 + Math.sqrt(5)) / 2, P: V3[] = []; for (const a of [-1, 1]) for (const b of [-f, f]) P.push([0, a, b], [a, b, 0], [b, 0, a]); return P.map((q) => { const l = Math.hypot(...q); return [q[0] / l, q[1] / l, q[2] / l] as V3; }); })();
/** Ballon blanc à pastilles sombres, tourné de `rot` (rad). `p` = CENTRE (au sol : y = R·e). `c`/`c2` : ballon en cuir usé du quartier, ballon neuf… */
export function ballon(L: ListeO, p: V3, rot: V3 = [0, 0, 0], e = 1, c = "#F8F6F0", c2 = "#22242C"): void {
  const M = tr(null, p, rot, e);
  sp(L, [0, 0, 0], [2 * R, 2 * R, 2 * R], c, "lisse", undefined, M);
  for (const q of PENTA) sp(L, [q[0] * 0.1, q[1] * 0.1, q[2] * 0.1], [0.42, 0.42, 0.42], c2, "lisse", undefined, M); // pastilles : calottes qui dépassent d'un rien
}
/** Rotation d'un ballon qui a roulé de `d` unités dans la direction `cap` (rad, 0 = +z). */
export const roule = (d: number, cap = 0): V3 => { const a = d / R; return [a * Math.cos(cap), 0, -a * Math.sin(cap)]; };
/** Vol de `a` (instant t0) à `b` (instant t1), flèche `h` au-dessus de la corde. Hors intervalle : reste au point le plus proche. */
export function vol(T: number, t0: number, t1: number, a: V3, b: V3, h = 0): { p: V3; k: number; rot: V3 } {
  const k = borne((T - t0) / Math.max(1e-3, t1 - t0));
  return { p: [mel(a[0], b[0], k), mel(a[1], b[1], k) + 4 * h * k * (1 - k), mel(a[2], b[2], k)], k, rot: [9 * k * (t1 - t0), 2 * k, 0] };
}
/** Rebonds au sol après `t0` : départ à la hauteur `h`, de moins en moins haut, en glissant vers `dir`. Renvoie le centre. */
export function rebonds(T: number, t0: number, p: V3, h: number, dir: V3 = [0, 0, 0], amorti = 0.55): V3 {
  let u = Math.max(0, T - t0), H = h, d = Math.sqrt((2 * H) / 26), y = 0;
  if (u < d) y = H - 13 * u * u; else { u -= d; for (let i = 0; i < 9; i++) { H *= amorti; d = 2 * Math.sqrt((2 * H) / 26); if (u < d) { y = 13 * u * (d - u); break; } u -= d; } }
  const q = 1 - Math.exp(-1.1 * Math.max(0, T - t0));
  return [p[0] + dir[0] * q, R + Math.max(0, y), p[2] + dir[2] * q];
}

// ------------------------------------------------------------------ Le corps qui joue
/** Course : foulée ample, buste penché. `v` = vitesse (u/s ; footing 3, sprint 7). `x` = distance déjà parcourue (cale la foulée sur le sol). */
export function course(T: number, v = 5, x = v * T): Pose { const a = borne(v / 6, 0.4, 1.25), q = marche((x / (1.9 * (0.75 + 0.35 * a))) * PI, 1.35 * a); return { ...q, torse: 0.1 + 0.16 * a, bg: [q.bg[0] * 1.3, 0.18, -1.35], bd: [q.bd[0] * 1.3, 0.18, -1.35] }; }
/** Conduite de balle : renvoie la course et le ballon, qui avance par petites poussées devant les pieds et roule. `p` = position du joueur, `ry` = cap. */
export function conduite(T: number, p: V3, ry: number, v = 3.6, x = v * T, ech = 1): { pose: Pose; b: V3; rot: V3 } {
  const u = x / 1.5, k = u - Math.floor(u), av = (0.62 + 0.42 * Math.sin(PI * k)) * ech, lat = 0.12 * Math.sin(u * PI) * ech, s = Math.sin(ry), c = Math.cos(ry);
  return { pose: { ...course(T, v, x), tete: [0, 0.22, 0] }, b: [p[0] + s * av + c * lat, p[1] + R, p[2] + c * av - s * lat], rot: roule(x + av, ry) };
}
/** Roulette : tour complet sur soi en 0,7 s, le ballon tiré sous la semelle. Renvoie l'angle à ajouter à `ry`, la pose et le décalage du ballon (repère du joueur au départ). */
export function roulette(T: number, t0: number): { ry: number; pose: Pose; db: [number, number]; actif: boolean } {
  const k = borne((T - t0) / 0.7), a = lisse(k), base = debout(T);
  const pied = k < 0.5 ? k01(k, 0, 0.12) * (1 - k01(k, 0.36, 0.5)) : 0, pied2 = k >= 0.5 ? k01(k, 0.5, 0.62) * (1 - k01(k, 0.86, 1)) : 0;
  return { ry: 2 * PI * a, actif: k > 0 && k < 1, db: [0.16 * Math.sin(2 * PI * k), 0.55 + 0.75 * k], pose: { ...base, y: -0.1, torse: 0.12, tete: [0, 0.3, 0], bg: [-0.35, 0.75, -0.6], bd: [-0.35, 0.75, -0.6], jd: mixM(base.jd, [-0.75, 0.08, 0.75], pied), jg: mixM(base.jg, [-0.75, 0.08, 0.75], pied2) } };
}
/** Point du monde où le pied `cote` touche le ballon (centre du ballon) à l'instant du contact de `frappe`. */
export function pointFrappe(p: V3, ry: number, cote: "g" | "d" = "d", ech = 1): V3 { const sgn = cote === "g" ? 1 : -1, s = Math.sin(ry), c = Math.cos(ry), x = 0.2 * sgn * ech, zz = 0.78 * ech; return [p[0] + c * x + s * zz, p[1] + R, p[2] - s * x + c * zz]; }
/** Frappe du pied `cote`, contact à `t0` : appel (−0,34 s), armé, contact, pied qui monte. `force` 0,4 (passe) à 1,2. */
export function frappe(T: number, t0: number, p: V3, ry: number, cote: "g" | "d" = "d", force = 1, ech = 1, base: Pose = debout(T)): Pose {
  const arme = k01(T, t0 - 0.34, t0 - 0.12), tir = k01(T, t0 - 0.12, t0), suite = k01(T, t0, t0 + 0.2), fin = k01(T, t0 + 0.42, t0 + 0.9), opp = cote === "g" ? "bd" : "bg", mem = cote === "g" ? "bg" : "bd";
  const A = 0.55 + 0.35 * force;
  const q: Pose = { ...base, y: -0.06, torse: 0.18 - 0.22 * arme * (1 - tir) + 0.1 * suite, tete: [0, 0.3 - 0.25 * suite, 0] };
  q[opp] = [mel(-0.4, -1.25, tir), 0.7, -0.5]; q[mem] = [mel(-0.3, 0.75, tir), 0.55, -0.4];
  const sq = squelette(p, ry, { ...base, ...q }, ech), b = pointFrappe(p, ry, cote, ech), contact = jambeVers(sq, cote, [b[0] - Math.sin(ry) * 0.42 * ech, p[1] + 0.05, b[2] - Math.cos(ry) * 0.42 * ech]);
  let j = mixM(cote === "g" ? base.jg : base.jd, [A, 0.05, 1.25], arme); j = mixM(j, contact, tir); j = mixM(j, [-1.05 - 0.45 * force, cote === "g" ? -0.12 : -0.12, 0.12], suite);
  if (cote === "g") q.jg = j; else q.jd = j;
  return mixP(mixP(base, q, k01(T, t0 - 0.36, t0 - 0.2)), base, fin);
}
export type SautTete = { p: V3; pose: Pose; front: V3; enLair: boolean };
/** Saut de tête : le front frappe à `t0`, au sommet du saut. `h` = hauteur du saut (u). `front` = centre du ballon au contact (calculé à t0 : constant). */
export function saut(T: number, t0: number, p: V3, ry: number, h = 1.3, ech = 1, cote = 0): SautTete {
  const d = 2 * Math.sqrt((2 * h) / 26), calc = (t: number): { p: V3; pose: Pose; enLair: boolean } => {
    const b = bond(t, t0 - d / 2, h), cambre = k01(t, t0 - 0.3, t0 - 0.08) * (1 - k01(t, t0 - 0.07, t0 + 0.02)), coup = k01(t, t0 - 0.07, t0 + 0.02) * (1 - k01(t, t0 + 0.2, t0 + 0.5)), air = b.enLair ? 1 : 0, vol0 = k01(t, t0 - d / 2 - 0.05, t0 - d / 2 + 0.12) * (1 - k01(t, t0 + d / 2 - 0.12, t0 + d / 2 + 0.05));
    const base = debout(t), q: Pose = { y: 0, torse: -0.28 * cambre + 0.34 * coup, tete: [cote * 0.5 * coup, -0.35 * cambre + 0.42 * coup, 0], bg: [-0.5, 1.05, -0.9], bd: [-0.5, 1.05, -0.9], jg: [0.25 + 0.3 * cambre, 0.12, 0.95 + 0.3 * cambre], jd: [-0.15, 0.12, 0.7], pg: 0.6 * air, pd: 0.6 * air };
    const pose = mixP(base, q, vol0);
    return { p: [p[0], p[1] + b.y * ech, p[2]], pose: { ...pose, y: (pose.y ?? 0) - b.plie }, enLair: b.enLair };
  };
  const a = calc(t0), sq = squelette(a.p, ry, a.pose, ech);
  return { ...calc(T), front: pt(sq.tete, [0, 0.56, 0.4 + R / ech]) };
}
/** Volée du gauche, à hauteur de hanche : contact à `t0`. Le corps se couche vers sa droite, le bras droit équilibre. `ballonA` = centre du ballon au contact (constant). */
export function volee(T: number, t0: number, p: V3, ry: number, ech = 1): { pose: Pose; ry: number; ballonA: V3 } {
  const calc = (t: number): { pose: Pose; ry: number } => {
    const attend = debout(t), arme = k01(t, t0 - 0.5, t0 - 0.16), tir = k01(t, t0 - 0.16, t0), suite = k01(t, t0, t0 + 0.24), fin = k01(t, t0 + 0.6, t0 + 1.2);
    const jg = mixM(mixM(mixM(attend.jg, [0.5, 0.5, 1.35], arme), [-1.0, 0.62, 0.35], tir), [-1.5, 0.05, 0.2], suite);
    const q: Pose = { y: -0.05 + 0.04 * suite, torse: 0.08 - 0.12 * suite, roulis: -0.42 * mel(0.4, 1, tir) * arme, tete: [0.1, 0.12, 0.18 * arme], bg: [mel(-0.3, 0.6, tir), 0.95, -0.3], bd: [mel(-0.4, -0.9, tir), 1.15, -0.25], jg, jd: [-0.06, 0.06, 0.12] };
    return { pose: mixP(mixP(attend, q, k01(t, t0 - 0.52, t0 - 0.3)), attend, fin), ry: ry + (-0.35 * arme * (1 - tir) + 0.4 * suite) * (1 - fin) };
  };
  const a = calc(t0), sq = squelette(p, a.ry, a.pose, ech), pied = pt(sq.piedG, [0, 0, 0.28]);
  return { ...calc(T), ballonA: [pied[0] + Math.sin(a.ry) * R * 0.8, pied[1] + R * 0.55, pied[2] + Math.cos(a.ry) * R * 0.8] };
}
/** Jongle : une touche toutes les `per` s. `avec` : "pied" (devant), "genou", "talon" (jambe pliée derrière, le ballon monte derrière lui). Renvoie la pose et le centre du ballon. */
export function jongle(T: number, p: V3, ry: number, avec: "pied" | "genou" | "talon" = "pied", per = 0.62, h = 0.9, ech = 1): { pose: Pose; b: V3; rot: V3 } {
  const u = T / per, k = u - Math.floor(u), touche = Math.max(0, 1 - Math.min(k, 1 - k) / 0.2), t = lisse(touche), base = debout(T);
  const J = avec === "pied" ? ([-0.62, 0.02, 0.42] as const) : avec === "genou" ? ([-1.35, 0.04, 1.35] as const) : ([0.42, 0.05, 1.75] as const), repos = avec === "talon" ? ([0.25, 0.05, 1.35] as const) : ([-0.2, 0.02, 0.3] as const);
  const pose: Pose = { ...base, y: -0.06 - 0.02 * t, torse: avec === "talon" ? 0.3 : 0.12, tete: avec === "talon" ? [0.5, 0.05, 0] : [0, 0.34, 0], bg: [-0.25, 0.7, -0.5], bd: [-0.25, 0.7, -0.5], jd: mixM([...repos], [...J], t), ...(avec === "talon" ? { pd: 1.3 } : {}) };
  const sq = squelette(p, ry, { ...pose, jd: [...J] }, ech), pied = avec === "genou" ? pt(sq.genouD, [0, 0.05, 0.1]) : pt(sq.piedD, avec === "talon" ? [0, -0.02, -0.3] : [0, 0, 0.3]);
  return { pose, b: [pied[0], pied[1] + (avec === "genou" ? 0.5 : 0.36) * ech + 4 * h * k * (1 - k), pied[2]], rot: [T * 5, 0.4, 0] };
}
/** Plongeon du gardien vers `cote` (+1 = sa gauche, +x si ry = 0), à partir de `t0` : il pousse, s'allonge en l'air (0,5 s), retombe. `ry` = direction où il regarde (vers le terrain). */
export function plongeon(T: number, t0: number, p: V3, ry: number, cote: 1 | -1, portee = 3, h = 1, ech = 1): { p: V3; ry: number; rx: number; pose: Pose; posture?: "couche" } {
  const k = borne((T - t0) / 0.55), a = lisse(borne(k * 1.4)), s = Math.sin(ry + (cote * PI) / 2), c = Math.cos(ry + (cote * PI) / 2);
  const allonge: Pose = { y: 0, torse: 0.05, tete: [0, -0.5, 0], bg: [-2.9, 0.12, -0.05], bd: [-2.9, 0.12, -0.05], jg: [0.12, 0.08, 0.3], jd: [0.3, 0.1, 0.6], pg: 1.2, pd: 1.2 };
  const pret: Pose = { ...debout(T), y: -0.16, torse: 0.3, tete: [0, -0.2, 0], bg: [-0.6, 0.55, -0.7], bd: [-0.6, 0.55, -0.7] };
  const y = 4 * h * k * (1 - k) + 0.42 * ech * k;
  return { p: [p[0] + s * portee * k * 0.6, p[1] + y, p[2] + c * portee * k * 0.6], ry: ry + cote * (PI / 2) * a, rx: (PI / 2) * a, pose: mixP(pret, allonge, a), posture: k > 0.7 ? "couche" : undefined };
}
/** Glissade de joie sur les genoux. `k` 0..1 = avancée. */
export const glissade = (T: number, g = 0): Pose => ({ y: -0.47, torse: -0.22, tete: [0, -0.32, 0], bg: [-2.3 + 0.08 * Math.sin(T * 6 + g), 0.75, -0.2], bd: [-2.3 - 0.08 * Math.sin(T * 6 + g), 0.75, -0.2], jg: [0.05, 0.1, 1.6], jd: [0.05, 0.1, 1.6], pg: 1.2, pd: 1.2 });
/** Mains sur la coupe : `M` = repère de la coupe ; à poser au-dessus de la tête. Renvoie la pose avec les deux mains collées aux anses. */
export function tientCoupe(p: V3, ry: number, ech: number, pose: Pose, coupe: V3, demi = 0.3): Pose { const sq = squelette(p, ry, pose, ech), c = Math.cos(ry), s = Math.sin(ry); return { ...pose, bg: brasVers(sq, "g", [coupe[0] + c * demi, coupe[1], coupe[2] - s * demi]).m, bd: brasVers(sq, "d", [coupe[0] - c * demi, coupe[1], coupe[2] + s * demi]).m }; }
/**
 * Coupe brandie au-dessus du front, à portée réelle des mains (les bras ne montent pas plus haut que le crâne : ne jamais la poser plus haut, elle flotterait).
 * `k` 0..1 = levée (de la poitrine jusqu'en haut). Renvoie la pose et le repère à donner à `coupe(L, M, …)`. Hauteur à cadrer : ≈ 3,7 u.
 */
export function leveCoupe(p: V3, ry: number, ech: number, pose: Pose, k = 1, e = 1): { pose: Pose; M: M4 } {
  const y = p[1] + ech * (1.35 + 1.22 * k), z = ech * (0.86 - 0.28 * k), c = Math.cos(ry), s = Math.sin(ry), b: V3 = [p[0] + s * z, y, p[2] + c * z], d = 0.21 * e + 0.12 * ech;
  const sq = squelette(p, ry, pose, ech), main = (q: 1 | -1): V3 => [b[0] + q * c * d, y - 0.04 * ech, b[2] - q * s * d];
  return { pose: { ...pose, bg: brasVers(sq, "g", main(1)).m, bd: brasVers(sq, "d", main(-1)).m }, M: tr(null, b, [0, ry, 0]) };
}
export const regard = regarde;

// ------------------------------------------------------------------ Le terrain
export const TERRAIN = { l: 26, p: 40, but: 4.6, hBut: 3.9 };
/** Pelouse tondue en bandes, lignes blanches, surface, rond central. Le but visé est en z = +TERRAIN.p (et un autre en −p). `demi` : ne dessine que z ≥ −6 (moitié de terrain). */
export function pelouse(L: ListeO, o: { c?: string; c2?: string; demi?: boolean; terre?: boolean } = {}): void {
  const { l, p } = TERRAIN, a = o.c ?? "#4E9A46", b = o.c2 ?? "#468E40", z0 = o.demi ? -8 : -p, n = Math.round((p - z0) / 4);
  bx(L, [0, -0.16, (p + z0) / 2], [l * 2 + 16, 0.3, p - z0 + 16], b, "herbe", undefined, null, undefined, "sol");
  for (let i = 0; i < n; i += 2) bx(L, [0, -0.005, z0 + (i + 0.5) * 4], [l * 2 + 16, 0.02, 4], a, "herbe", undefined, null, undefined, false);
  const W = (x: number, z: number, sx: number, sz: number) => bx(L, [x, 0.008, z], [sx, 0.02, sz], "#F4F6F0", "mat", undefined, null, undefined, false);
  for (const s of o.demi ? [1] : [-1, 1]) {
    W(0, s * p, l * 2, 0.16); W(0, s * (p - 13), 26, 0.16); W(0, s * (p - 4.4), 13, 0.16);
    for (const k of [-1, 1]) { W(k * 13, s * (p - 6.5), 0.16, 13); W(k * 6.5, s * (p - 2.2), 0.16, 4.4); }
    cy(L, [0, 0.01, s * (p - 8.8)], [0.34, 0.02, 0.34], "#F4F6F0", "mat", undefined, null, undefined, false);
  }
  for (const k of [-1, 1]) W(k * l, (p + z0) / 2, 0.16, p - z0);
  W(0, 0, l * 2, 0.16);
  for (let i = 0; i < 36; i++) { const t = (i / 36) * 2 * PI, x = 7.2 * Math.sin(t), zz = 7.2 * Math.cos(t); if (zz > z0) bx(L, [x, 0.008, zz], [1.28, 0.02, 0.16], "#F4F6F0", "mat", [0, t, 0], null, undefined, false); }
}
/** But : poteaux, barre et filet. `z` = ligne de but, `s` = +1 si le filet part vers +z. `choc` : le ballon tape le filet au point (x, y) à l'instant t. */
export function but(L: ListeO, T: number, zl: number, s: 1 | -1, choc?: { t: number; x: number; y: number; force?: number }): void {
  const l = TERRAIN.but, h = TERRAIN.hBut, d = 2.4;
  for (const k of [-1, 1]) cy(L, [k * l, h / 2, zl], [0.2, h, 0.2], "#FBFBF8", "lisse", undefined, null, undefined, "poteau");
  tube(L, [-l - 0.1, h, zl], [l + 0.1, h, zl], 0.2, "#FBFBF8", "lisse");
  const u = choc ? T - choc.t : -1, onde = (x: number, y: number) => {
    const repos = 0.05 * Math.sin(T * 1.3 + x) * Math.sin((PI * y) / h);
    if (!choc || u < 0) return repos;
    const r = Math.hypot(x - choc.x, y - choc.y), f = (choc.force ?? 1) * (u < 0.09 ? u / 0.09 : Math.exp(-(u - 0.09) / 0.45) * (0.55 + 0.45 * Math.cos(u * 11)));
    return repos + 1.05 * f * Math.exp(-(r * r) / 2.6);
  };
  const fond = (x: number, y: number): V3 => [x, y, zl + s * (d * (1 - 0.35 * (y / h)) + onde(x, y))], N = 14, H = 6, c = "#E8ECF0", e = 0.028;
  for (let i = 0; i <= N; i++) { const x = -l + (i * 2 * l) / N; for (let j = 0; j < H; j++) tube(L, fond(x, (j * h) / H), fond(x, ((j + 1) * h) / H), e, c); tube(L, fond(x, h), [x, h, zl], e, c); }
  for (let j = 0; j <= H; j++) { const y = (j * h) / H; for (let i = 0; i < N; i++) tube(L, fond(-l + (i * 2 * l) / N, y), fond(-l + ((i + 1) * 2 * l) / N, y), e, c); for (const k of [-1, 1]) tube(L, fond(k * l, y), [k * l, y, zl], e, c); }
}
/** Tribunes d'un grand stade autour du terrain : premiers rangs en volume (`foule`), hauts rangs en panneaux inclinés (texture), toit clair. À dessiner dans `effets` (foule animée). */
export function tribunes(L: ListeO, T: number, o: { teintes?: string[]; energie?: number; nuit?: number; cotes?: Array<"fond" | "gauche" | "droite" | "dos">; rangs?: number; toit?: string } = {}): void {
  const { l, p } = TERRAIN, te = o.teintes ?? ["#2E4FA8", "#F2F0EA", "#C8323A", "#E8C050", "#3E8A5A", "#4A4A54"], nuit = o.nuit ?? 0.2, en = o.energie ?? 0.5, C = o.cotes ?? ["fond", "gauche", "droite"], rangs = o.rangs ?? 5;
  for (const q of C) {
    const long = q === "gauche" || q === "droite", ry = q === "fond" ? PI : q === "dos" ? 0 : q === "gauche" ? PI / 2 : -PI / 2, d = (long ? l : p) + 9;
    const c: V3 = q === "fond" ? [0, 1.1, d] : q === "dos" ? [0, 1.1, -d] : q === "gauche" ? [-d, 1.1, 14] : [d, 1.1, 14], par = long ? 44 : 40;
    const spec = { c, ry, rangs, parRang: par, energie: en, teintes: te, nuit: nuit * 0.8, marche: 0.62, pas: 1.05, g: q.length * 31 };
    gradins(L, spec, "#5A6070", "beton"); foule(L, T, spec);
    const M = tr(null, c, [0, ry, 0]), y0 = rangs * 0.62;
    bx(L, [0, -0.4, 0.9], [par * 1.05 + 2, 1.7, 0.3], "#2E3A5A", "mat", undefined, M, undefined, "muret");
    for (let e = 0; e < 2; e++) for (let i = -2; i <= 2; i++) pq(L, [i * 9.6, y0 + 2.6 + e * 6.2, -rangs * 0.95 - 2.6 - e * 5.4 + 0.12 * Math.sin(T * 3.4 + i + e)], [9.6, 7], texFoule((i + 3 + e * 5) % 4, te, nuit * (0.5 + 0.5 * e)), { r: [-0.72, 0, 0], M });
    bx(L, [0, y0 + 13.4, -rangs * 0.95 - 5.5], [par * 1.05 + 10, 0.5, 15], o.toit ?? "#E8ECF2", "lisse", [0.05, 0, 0], M, undefined, false);
  }
}
/** Mât de projecteurs (quatre au coin du stade). Renvoie la position de la lampe. */
export function mat(L: ListeO, p: V3, h = 22, on = 1): V3 {
  tube(L, p, [p[0], p[1] + h, p[2]], 0.5, "#C8CCD4", "metal");
  const ry = Math.atan2(-p[0], -p[2]), M = tr(null, [p[0], p[1] + h, p[2]], [0, ry, 0]);
  bx(L, [0, 0, 0], [4.4, 2.6, 0.3], "#3A3E4A", "metal", [0.35, 0, 0], M, undefined, false);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) sp(L, [-1.5 + i, 0.55 - j * 1.1, 0.24], [0.8, 0.8, 0.24], "#FFF8E0", "lum", [0.35, 0, 0], M, 3 * on);
  return [p[0], p[1] + h, p[2]];
}

// ------------------------------------------------------------------ Trophées (formes inventées : jamais la copie d'un vrai trophée)
/** Coupe à deux anses sur socle. `M` = base. `m` : or, argent, ou "carton" (LA coupe des copains : boîte de conserve, papier alu froissé, socle en carton écrit à la main). Hauteur ≈ 0,95 × e. */
export function coupe(L: ListeO, M: M4, m: "or" | "argent" | "carton" = "or", e = 1): void {
  const G = tr(M, [0, 0, 0], undefined, e), c = m === "or" ? "#E8B83A" : m === "argent" ? "#D8DEE8" : "#C8CCD0", k: Fam = "metal";
  if (m === "carton") { bx(L, [0, 0.1, 0], [0.46, 0.2, 0.46], "#B8905A", "papier", undefined, G, undefined, false); cy(L, [0, 0.44, 0], [0.36, 0.5, 0.36], c, k, undefined, G, undefined, false); for (let i = 0; i < 7; i++) bx(L, [0.17 * Math.sin(i * 0.9), 0.3 + 0.06 * (i % 5), 0.17 * Math.cos(i * 0.9)], [0.13, 0.13, 0.05], i % 2 ? "#E4E8EC" : "#AEB4BA", k, [0.3 * i, i * 0.9, 0.4 * i], G, undefined, false); }
  else { bx(L, [0, 0.06, 0], [0.42, 0.12, 0.42], "#2A2E38", "lisse", undefined, G, undefined, false); cy(L, [0, 0.2, 0], [0.12, 0.2, 0.12], c, k, undefined, G, undefined, false); sp(L, [0, 0.3, 0], [0.2, 0.12, 0.2], c, k, undefined, G); sp(L, [0, 0.58, 0], [0.5, 0.56, 0.5], c, k, undefined, G); cy(L, [0, 0.8, 0], [0.54, 0.16, 0.54], c, k, undefined, G, undefined, false); }
  for (const s of [-1, 1]) { const A: V3[] = [[s * 0.2, 0.74, 0], [s * 0.42, 0.76, 0], [s * 0.44, 0.56, 0], [s * 0.2, 0.44, 0]]; for (let i = 0; i < 3; i++) tube(L, pt(G, A[i]), pt(G, A[i + 1]), 0.055 * e, m === "carton" ? "#8A9098" : c, k); }
}
/** Ballon doré sur son socle (récompense du meilleur joueur). */
export function ballonOr(L: ListeO, M: M4, e = 1): void { bx(L, [0, 0.1, 0], [0.5, 0.2, 0.5], "#2A2420", "bois", undefined, tr(M, [0, 0, 0], undefined, e), undefined, false); const q = pt(tr(M, [0, 0, 0], undefined, e), [0, 0.2 + R, 0]); ballon(L, q, [0.4, 0.3, 0], e, "#E8B83A", "#B8862A"); }
/** Carton de l'arbitre. `M` = main. */
export const carton = (L: ListeO, M: M4, c = "#D8222A"): void => bx(L, [0, 0.12, 0], [0.24, 0.34, 0.03], c, "papier", undefined, M, undefined, false);
/** Seau de métal, eau, mousse. Renvoie le centre de l'eau. */
export function seau(L: ListeO, p: V3, T: number, e = 1): V3 {
  cy(L, [p[0], p[1] + 0.3 * e, p[2]], [0.62 * e, 0.6 * e, 0.62 * e], "#8E98A6", "metal", undefined, null, undefined, "seau");
  cy(L, [p[0], p[1] + 0.605 * e, p[2]], [0.54 * e, 0.02, 0.54 * e], "#A8D0E4", "verre", undefined, null, undefined, false);
  for (let i = 0; i < 7; i++) sp(L, [p[0] + 0.19 * e * Math.sin(i * 2.4), p[1] + (0.63 + 0.02 * Math.sin(T * 2 + i)) * e, p[2] + 0.19 * e * Math.cos(i * 2.4)], [0.14 * e, 0.09 * e, 0.14 * e], "#FBFDFF", "lisse");
  const A: V3[] = Array.from({ length: 7 }, (_, i) => { const t = (i / 6) * PI; return [p[0] - 0.31 * e * Math.cos(t), p[1] + (0.58 + 0.34 * Math.sin(t)) * e, p[2]] as V3; });
  for (let i = 0; i < 6; i++) tube(L, A[i], A[i + 1], 0.03 * e, "#5A6270", "metal");
  return [p[0], p[1] + 0.62 * e, p[2]];
}
/** Éponge jaune dans la main (`M` = repère de la main). */
export const eponge = (L: ListeO, M: M4, e = 1): void => bx(L, [0, -0.06, 0.06], [0.34 * e, 0.16 * e, 0.24 * e], "#F2C832", "laine", undefined, M, undefined, false);
/** Point utile d'un acteur (pour viser). */
export const point = (a: ActeurM, ou: "tete" | "mainG" | "mainD" | "torse" | "piedG" | "piedD"): V3 => { const s = a.sq as ReturnType<typeof squelette>; return ou === "tete" ? pt(s.tete, [0, 0.4, 0]) : ou === "torse" ? pt(s.torse, [0, 0.55, 0]) : ou === "piedG" ? pt(s.piedG, [0, 0, 0.15]) : ou === "piedD" ? pt(s.piedD, [0, 0, 0.15]) : pt(ou === "mainG" ? s.coudeG : s.coudeD, [0, -0.45, 0]); };
