/**
 * « Niveau 99 » : les personnages. PUR. `perso("nino", p, ry, pose, FACE.doux, { n: 0 })`.
 * LA LOI DU FILM : plus le niveau `n` monte, plus la couleur s'en va (`vide(n)`), et la lumière des yeux avec elle. `eteint` 0..1 : la couleur quitte le corps du haut vers le bas
 * (cheveux, peau, habits, chaussures). Pour rendre un souvenir : faire redescendre `n`. Pour `n99`, `n` règle aussi la taille (`taille(n)`), le visage et la couleur du manteau.
 */
import { bx, cy, sp, type Fam, type ListeO } from "../atelier/dessin";
import { F, acteur, paume, type ActeurM, type Face, type Style } from "../atelier/persos";
import { nuance } from "../atelier/decors";
import { PI, borne, lisse, mel, pt, tr, type M4, type Pose, type V3 } from "../fleurs/poses";
import type { squelette } from "../physique/mouvement";
import type { Trait } from "../rires/histoire";
import { echarpe } from "./objets";

export { F, acteur, paume, type ActeurM, type Face, type Style };
export type SqP = ReturnType<typeof squelette>;
type Plus = NonNullable<ActeurM["plus"]>;

// ------------------------------------------------------------------ La couleur, c'est la mémoire
/** Part de couleur perdue au niveau `n` : 0 à 0, presque rien à 20, la moitié à 61, tout à 99. */
export const vide = (n: number): number => borne(n / 99) ** 1.45;
/** Échelle du 99 : 1,75 à 99, 1,0 à 0. */
export const taille = (n: number): number => mel(1.0, 1.75, borne(n / 99));
/** Une couleur vidée de `k` (0..1) : même clarté, plus de teinte (gris très légèrement bleuté). Par paliers, pour garder peu de couleurs et de textures. */
export function gris(c: string, k: number): string {
  const q = Math.round(borne(k) * 16) / 16; if (!q) return c;
  const v = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), l = 0.3 * v[0] + 0.55 * v[1] + 0.15 * v[2], g = [l * 0.97, l * 0.99, Math.min(255, l * 1.04)];
  return `#${v.map((x, i) => Math.round(x + (g[i] - x) * q * 0.94).toString(16).padStart(2, "0")).join("")}`;
}
/** Vide d'une partie du corps à la hauteur `h` (1 = cheveux, 0 = pieds) : le niveau, puis la vague qui descend. */
const videA = (h: number, n: number, eteint: number): number => Math.max(vide(n), lisse((borne(eteint) * 1.35 - (1 - h)) / 0.35));

// ------------------------------------------------------------------ Allures
const POIL = "#4A2C1A", PEAU = "#EFC39C";
const NINO: Style = { peau: PEAU, poil: POIL, iris: "#5A3A22", coupe: "petard", tenue: "hoodie", haut: "#FFE617", c2: "#FFF6B0", bas: "#3E70B6", pied: "#FFFFFF", semelle: "#DDE6F0" };
const ELIO: Style = { peau: "#E9BC94", poil: POIL, iris: "#5A3A22", coupe: "petard", tenue: "veste", haut: "#22356E", c2: "#E4ECF6", bas: "#56637E", pied: "#39435A", semelle: "#DDE6F0", bras: true, mhaut: "tissu" };
export const STYLES = {
  nino: NINO,
  /** six ans, sous l'auvent de l'école (avant le ciré) */ nino6: { ...NINO, haut: "#9CCDF0", c2: "#FFFFFF", tenue: "pull", c3: "#FFFFFF" } as Style,
  /** un bébé d'un jour */ nino0: { ...NINO, tenue: "pyjama", haut: "#FFF2A0", c2: "#FFFFFF", bas: "#FFF2A0", pied: "#FFF6C8", semelle: "#FFF6C8", coupe: "degrade" } as Style,
  elio: ELIO,
  elio14: { ...ELIO, tenue: "hoodie", haut: "#3A6AA8", c2: "#E4ECF6", bras: false } as Style,
  elio8: { ...ELIO, tenue: "pyjama", haut: "#6FA3DC", c2: "#FFFFFF", bas: "#6FA3DC", pied: "#EAF2FA", bras: false } as Style,
  /** ses vraies couleurs (niveau 0) : un manteau vert sapin ; à 99 il n'en reste qu'un gris */ n99: { peau: "#EBC2A2", poil: "#9A7A56", iris: "#4E8A6A", coupe: "meche", tenue: "manteau", haut: "#3E8468", c2: "#CFE0D6", bas: "#46607A", pied: "#4A4F58", semelle: "#9AA2AC", mhaut: "laine" } as Style,
  boulanger: { peau: "#E8B890", poil: "#6A4A2E", iris: "#4A3424", coupe: "couronne", tenue: "tablier", haut: "#C9DDF0", c2: "#FFFFFF", bas: "#51648A", pied: "#4A4038", carrure: 1.3 } as Style,
  voisine: { peau: "#E8C0A0", poil: "#8A7468", iris: "#5A7A6A", coupe: "chignon", tenue: "robe", haut: "#B493DA", jupe: "#B493DA", c2: "#D9C6F0", c3: "#D9C6F0", bas: "#B493DA", pied: "#E6D8F6", semelle: "#CDB8E6", mhaut: "laine" } as Style,
  fils: { peau: "#F0C6A4", poil: "#6A4630", iris: "#4A6A3A", coupe: "court", tenue: "pull", haut: "#F2F0E6", c2: "#3FA86C", c3: "#3FA86C", bas: "#5A7AA6", pied: "#4E8A62", acc: ["bonnet"] } as Style,
  bako: { peau: "#A8714C", poil: "#2A1C14", iris: "#3A2414", coupe: "degrade", tenue: "maillot", haut: "#7B5134", c2: "#5C3B26", bas: "#5F6F52", pied: "#4A3A2C", semelle: "#C8BBA6", carrure: 1.32 } as Style,
  g40: { peau: "#D9AE8A", poil: "#2E2622", iris: "#6A7A5A", coupe: "carre", tenue: "manteau", haut: "#6B482E", c2: "#CBBBA2", c3: "#E2DCCB", bas: "#4C463E", pied: "#3A2C22", mhaut: "cuir", acc: ["bandeau"], carrure: 0.94 } as Style,
  g60: { peau: "#E2BA9C", poil: "#F2F2F0", iris: "#3E7A8A", coupe: "chignon", tenue: "manteau", haut: "#17606E", c2: "#D8E8EA", c3: "#17606E", bas: "#2C4650", pied: "#2A3438", mhaut: "laine" } as Style,
  mere: { peau: "#EBC0A0", poil: "#5A3622", iris: "#5A3A22", coupe: "chignon", tenue: "pull", haut: "#94D6C6", c2: "#B9E8DC", c3: "#94D6C6", bas: "#54688A", pied: "#E8E2D4" } as Style,
} satisfies Record<string, Style>;
export type Nom = keyof typeof STYLES;
/** Échelles (corps ≈ 2,9 u × échelle ; 1 u ≈ 0,6 m). Celle du 99 est sa taille à 99 : la vraie est `taille(n)`. */
export const ECH: Record<Nom, number> = { nino: 0.72, nino6: 0.54, nino0: 0.3, elio: 1.02, elio14: 0.9, elio8: 0.63, n99: 1.75, boulanger: 1.06, voisine: 0.92, fils: 0.52, bako: 1.72, g40: 1.24, g60: 1.3, mere: 0.98 };
/** Niveau par défaut de chacun. */
export const NIVEAU: Record<Nom, number> = { nino: 0, nino6: 0, nino0: 0, elio: 61, elio14: 12, elio8: 0, n99: 99, boulanger: 30, voisine: 44, fils: 0, bako: 20, g40: 40, g60: 60, mere: 0 };
const TRAITS: Partial<Record<Nom, Trait[]>> = { nino: ["taches"], nino6: ["joues"], nino0: ["joues"], elio8: ["joues"], boulanger: ["moustache"], voisine: ["cils"], fils: ["joues"], g40: ["cernes"], g60: ["cils", "rides"], mere: ["cils"] };
/** Visages de base (yeux, sourcils, bouche, regard, traits, larmes). */
export const FACE = {
  calme: F("normal", "plat", "ferme"), doux: F("normal", "doux", "doux"), sourit: F("joie", "doux", "sourire"), rit: F("joie", "haut", "rire"), inquiet: F("normal", "inquiet", "ferme"), peur: F("grand", "inquiet", "o"), triste: F("bas", "triste", "triste"),
  pleure: F("bas", "triste", "triste", [0, 0.2], [], 2), larme: F("normal", "triste", "ferme", [0, 0], [], 1), ferme: F("ferme", "doux", "doux"), etonne: F("grand", "haut", "o"), force: F("plisse", "colere", "force"), decide: F("normal", "colere", "ferme"), cherche: F("haut", "inquiet", "pince", [0.4, -0.4]),
  /** le 99, ou quelqu'un d'éteint : personne derrière les yeux */ vide: F("bas", "plat", "ferme"), loin: F("normal", "plat", "ferme"),
} satisfies Record<string, Face>;

// ------------------------------------------------------------------ Pièces propres à chacun
type Teinte = (c: string, h: number) => string;
type Piece = (L: ListeO, sq: SqP, T: number, g: Teinte, o: { n: number; etiquette: number; echarpe: boolean }) => void;
/** Le bas d'un long manteau : il suit les jambes (debout, marche, assis, à genoux) jusqu'aux chevilles. `ample` > 1 = trop grand pour lui. */
export function basManteau(L: ListeO, sq: SqP, c: string, k: Fam = "laine", ample = 1): void {
  const d = nuance(c, 0.86), w = ample;
  bx(L, [0, -0.16, 0], [1.02 * w, 0.42, 0.64 * w], c, k, undefined, sq.bassin, undefined, false);
  for (const [j, g, s] of [[sq.jambeG, sq.genouG, 1], [sq.jambeD, sq.genouD, -1]] as Array<[M4, M4, number]>) {
    bx(L, [s * 0.035, -0.26, -0.01], [0.53 * w, 0.52, 0.66 * w], c, k, undefined, j, undefined, false);
    bx(L, [s * 0.05, -0.09, -0.02], [0.56 * w, 0.42, 0.7 * w], c, k, undefined, g, undefined, false); bx(L, [s * 0.05, -0.27, -0.02], [0.58 * w, 0.06, 0.72 * w], d, k, undefined, g, undefined, false);
  }
}
const PIECES: Partial<Record<Nom, Piece>> = {
  nino: (L, sq, _T, g) => { for (const j of [sq.genouG, sq.genouD]) bx(L, [0, -0.255, 0.005], [0.45, 0.13, 0.46], g("#A9C8EC", 0.18), "tissu", undefined, j, undefined, false); }, // jean retroussé
  elio: (L, sq, _T, g) => { for (const b of [sq.brasG, sq.brasD]) bx(L, [0, -0.35, 0], [0.47, 0.13, 0.49], g("#31488C", 0.6), "tissu", undefined, b, undefined, false); }, // manches relevées
  n99: (L, sq, T, g, o) => {
    const c = g(STYLES.n99.haut, 0.5), am = 1 + 0.3 * (1 - borne(o.n / 99));
    basManteau(L, sq, c, "laine", 1.02 * am);
    if (am > 1.1) { const b = (am - 1.1) / 0.2; for (const k of [sq.coudeG, sq.coudeD]) bx(L, [0, -0.36, 0], [0.45 * am, 0.32, 0.46 * am], c, "laine", undefined, k, undefined, false); bx(L, [0, 0.04, -0.02], [1.24 * am, 0.1 + 0.06 * b, 0.95 * am], nuance(c, 0.92), "laine", [0, 0.12, 0], tr(null, pt(sq.racine, [0, 0, 0]), [0, Math.atan2(sq.racine.elements[8], sq.racine.elements[10]), 0], Math.hypot(sq.racine.elements[0], sq.racine.elements[1], sq.racine.elements[2])), undefined, false); }
    bx(L, [0, 1.1, -0.44], [0.98, 0.4, 0.09], nuance(c, 1.08), "laine", [-0.16, 0, 0], sq.torse, undefined, false); // col relevé : la nuque et les côtés, jamais devant le visage
    for (const s of [-1, 1]) bx(L, [s * 0.5, 1.06, -0.12], [0.09, 0.32, 0.6], nuance(c, 1.08), "laine", [0, s * 0.12, -s * 0.16], sq.torse, undefined, false);
    if (o.echarpe) echarpe(L, sq, T, { etiquette: o.etiquette });
  },
  boulanger: (L, sq, T, g) => { // un vrai four sanglé dans le dos : briques ocre, braise ambre, cheminée
    const M = sq.torse, oc = g("#D7A968", 0.7);
    bx(L, [0, 0.58, -0.78], [1.24, 1.16, 0.86], oc, "brique", undefined, M, undefined, false); bx(L, [0, 1.2, -0.78], [1.36, 0.12, 0.98], g("#C9BDA8", 0.7), "pierre", undefined, M, undefined, false); bx(L, [0, 0.0, -0.78], [1.36, 0.12, 0.98], g("#C9BDA8", 0.7), "pierre", undefined, M, undefined, false);
    for (const s of [-1, 1]) { bx(L, [s * 0.635, 0.5, -0.78], [0.03, 0.62, 0.54], "#3A322C", "mat", undefined, M, undefined, false); bx(L, [s * 0.655, 0.33, -0.78], [0.02, 0.24, 0.46], "#FFB04A", "lum", undefined, M, 1.0 + 0.25 * Math.sin(T * 5 + s), false); }
    cy(L, [0.36, 1.62, -0.86], [0.24, 0.8, 0.24], g("#8E98A6", 0.9), "tole", undefined, M, undefined, false); cy(L, [0.36, 2.04, -0.86], [0.34, 0.07, 0.34], g("#8E98A6", 0.9), "tole", undefined, M, undefined, false);
    for (const s of [-1, 1]) bx(L, [s * 0.42, 0.62, 0.02], [0.12, 0.86, 0.76], "#7A5A3E", "cuir", undefined, M, undefined, false);
  },
  voisine: (L, sq, _T, g) => { bx(L, [0, 0.12, 0.29], [0.16, 0.12, 0.08], g("#D9C6F0", 0.5), "laine", undefined, sq.torse, undefined, false); for (const s of [-1, 1]) bx(L, [s * 0.07, -0.02, 0.31], [0.06, 0.28, 0.03], g("#D9C6F0", 0.5), "laine", [0, 0, s * 0.16], sq.torse, undefined, false); for (const q of [sq.piedG, sq.piedD]) sp(L, [0, 0.06, 0.26], [0.17, 0.15, 0.15], "#FFFFFF", "laine", undefined, q); },
  bako: (L, sq, _T, g) => { // bosses et pansements partout
    const p = g("#B9805A", 0.9), H = sq.tete, X = (M: M4, a: V3, r: V3, t = 0.2) => { bx(L, a, [t, t * 0.36, 0.025], "#F6EBD6", "tissu", r, M, undefined, false); bx(L, a, [t * 0.36, t, 0.026], "#F6EBD6", "tissu", r, M, undefined, false); };
    for (const [a, t] of [[[0.24, 0.95, 0.2], 0.24], [[-0.26, 0.96, 0.02], 0.3], [[0.04, 0.98, -0.2], 0.22]] as Array<[V3, number]>) sp(L, a, [t, t * 0.8, t], p, "peau", undefined, H);
    X(H, [-0.27, 0.68, 0.415], [0, 0, 0.5], 0.17); X(sq.brasG, [0.02, -0.1, 0.225], [0, 0, 0.7]); X(sq.coudeD, [0, -0.12, 0.185], [0, 0, 0.3]); X(sq.torse, [0.26, 0.72, 0.35], [0, 0, 0.6], 0.24); X(sq.brasD, [-0.22, -0.16, 0], [0, PI / 2, 0.4]);
    for (const k of [sq.coudeG]) for (let i = 0; i < 3; i++) bx(L, [0, -0.08 - 0.085 * i, 0], [0.36, 0.075, 0.37], "#F6EBD6", "tissu", [0, 0, 0.08 * (i - 1)], k, undefined, false);
  },
  g40: (L, sq, _T, g) => { basManteau(L, sq, g(STYLES.g40.haut, 0.4), "cuir", 0.98); for (const s of [-1, 1]) bx(L, [s * 0.47, 1.02, -0.1], [0.08, 0.22, 0.56], g("#7E5838", 0.8), "cuir", [0, 0, -s * 0.2], sq.torse, undefined, false); },
  g60: (L, sq, T, g) => { // téléphone à cadran au bout de son cordon
    basManteau(L, sq, g(STYLES.g60.haut, 0.4), "laine", 0.98); const M = tr(sq.torse, [0, 0.36, 0.4], [0.03 * Math.sin(T * 1.3), 0, 0]);
    for (const s of [-1, 1]) bx(L, [s * 0.17, 0.68, -0.05], [0.035, 0.66, 0.035], "#2C3A40", "lisse", [0.1, 0, -s * 0.3], sq.torse, undefined, false);
    bx(L, [0, 0, 0], [0.4, 0.2, 0.2], "#E9E2CE", "lisse", undefined, M, undefined, false); bx(L, [0, 0.12, 0.01], [0.3, 0.1, 0.16], "#E9E2CE", "lisse", [-0.2, 0, 0], M, undefined, false); cy(L, [0, 0.01, 0.105], [0.17, 0.02, 0.17], "#2C3A40", "lisse", [PI / 2, 0, 0], M, undefined, false);
    for (let i = 0; i < 8; i++) cy(L, [0.058 * Math.cos(i * 0.72), 0.01 + 0.058 * Math.sin(i * 0.72), 0.118], [0.026, 0.01, 0.026], "#E9E2CE", "lisse", [PI / 2, 0, 0], M, undefined, false);
    bx(L, [0, 0.2, 0.01], [0.42, 0.07, 0.09], "#E9E2CE", "lisse", undefined, M, undefined, false); for (const s of [-1, 1]) bx(L, [s * 0.18, 0.17, 0.01], [0.09, 0.08, 0.12], "#E9E2CE", "lisse", undefined, M, undefined, false);
  },
  mere: (L, sq, _T, g) => { for (const [x, y, z, a] of [[-0.42, 0.42, 0.36, 0.14], [0.43, 0.5, 0.3, -0.1], [0.3, 1.02, -0.4, 0.8]]) bx(L, [x, y, z], [0.045, 0.42, 0.045], g("#5A3622", 1), "mat", [0.1, 0, a], sq.tete, undefined, false); for (const y of [0.3, 0.5, 0.7]) for (const s of [-1, 0, 1]) bx(L, [s * 0.24, y, 0.262], [0.07, 0.15, 0.03], g("#B9E8DC", 0.6), "laine", [0, 0, 0.3], sq.torse, undefined, false); }, // chignon défait, grosses mailles
};

export type OptPerso = Omit<Partial<ActeurM>, "style"> & { rx?: number; ech?: number; style?: Partial<Style>; /** niveau 0..99 */ n?: number; /** 0..1 : la couleur quitte le corps, de haut en bas */ eteint?: number; /** écharpe du 99 : 1 = l'étiquette montre « LOU » */ etiquette?: number; /** false = le 99 sans son écharpe */ echarpe?: boolean };
/** Un personnage du film. Ses traits (moustache, taches…) et ses pièces (four, téléphone, manteau, écharpe…) sont ajoutés tout seuls. */
export function perso(nom: Nom, p: V3, ry: number, pose: Pose, face: Face, o: OptPerso = {}): ActeurM {
  const { plus, ech, style, id, n = NIVEAU[nom], eteint = 0, etiquette = 0, echarpe: avecEcharpe = true, ...reste } = o, B: Style = { ...STYLES[nom], ...style } as Style, g: Teinte = (c, h) => gris(c, videA(h, n, eteint)), gp = (c: string) => gris(c, Math.max(0.72 * vide(n), 0.85 * videA(0.9, 0, eteint)));
  const e = ech ?? (nom === "n99" ? taille(n) : ECH[nom]), tr0 = [...(TRAITS[nom] ?? []), ...(nom === "n99" && n > 35 ? (["cernes"] as Trait[]) : [])];
  const poil = nom === "n99" ? gris(mixe(B.poil, "#C6C3BE", vide(n)), vide(n)) : g(B.poil, 1);
  const st: Style = { ...B, peau: gp(B.peau), poil, iris: gris(mixe(B.iris ?? "#5A3A22", "#8E98A4", Math.max(0.8 * vide(n), eteint)), Math.max(vide(n), eteint)), haut: g(B.haut, 0.6), c2: B.c2 && g(B.c2, 0.6), c3: B.c3 && g(B.c3, 0.8), jupe: B.jupe && g(B.jupe, 0.4), bas: g(B.bas, 0.3), pied: g(B.pied, 0.05), semelle: B.semelle && g(B.semelle, 0) };
  const piece = PIECES[nom];
  return acteur(id ?? nom, p, ry, e, pose, st, { ...face, traits: [...new Set([...(face.traits ?? []), ...tr0])] }, { ...reste, plus: piece || plus ? (L, sq, T) => { piece?.(L, sq, T, g, { n, etiquette, echarpe: avecEcharpe }); plus?.(L, sq, T); } : undefined });
}
function mixe(a: string, b: string, k: number): string { const q = Math.round(borne(k) * 16) / 16, h = (c: string, i: number) => parseInt(c.slice(i, i + 2), 16); return `#${[1, 3, 5].map((i) => Math.round(mel(h(a, i), h(b, i), q)).toString(16).padStart(2, "0")).join("")}`; }
/** Point du corps, en monde. « poingD/G » : devant la main fermée. */
export function ou(a: ActeurM, quoi: "tete" | "front" | "joueG" | "joueD" | "torse" | "mainG" | "mainD" | "poingG" | "poingD" | "dos" | "pieds"): V3 {
  const sq = a.sq as SqP;
  if (quoi === "tete") return pt(sq.tete, [0, 0.4, 0]); if (quoi === "front") return pt(sq.tete, [0, 0.62, 0.45]); if (quoi === "joueG") return pt(sq.tete, [0.24, 0.26, 0.46]); if (quoi === "joueD") return pt(sq.tete, [-0.24, 0.26, 0.46]);
  if (quoi === "torse") return pt(sq.torse, [0, 0.55, 0.28]); if (quoi === "dos") return pt(sq.torse, [0, 0.55, -0.3]); if (quoi === "pieds") return pt(sq.racine, [0, 0, 0]);
  const G = quoi === "mainG" || quoi === "poingG"; return pt(paume(sq, G ? "g" : "d"), quoi[0] === "p" ? [0, -0.06, 0] : [0, 0, 0]);
}
