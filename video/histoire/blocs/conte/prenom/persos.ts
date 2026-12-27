/**
 * LE DERNIER PRÉNOM — les personnages et leurs tenues (docs/DERNIER-PRENOM-SCENARIO.md, partie 3). PUR. Une couleur forte par personnage : on sait qui frappe sur une image fixe, en silhouette.
 *  perso("mael", p, ry, pose, FACE.decide, { braises: 3, habit: { vent } })
 *  gris 0..1 : la personne dont on a volé le prénom (la couleur part de haut en bas) · braises 0..7 : fentes allumées de Maël · chapeau false : Minuit tête nue · doigt : l'index de Minuit
 */
import { nuance } from "../atelier/decors";
import { bx, cy, sp, tube, type Fam, type ListeO } from "../atelier/dessin";
import { F, acteur, type ActeurM, type Face, type Style } from "../atelier/persos";
import { PI, alea, borne, lisse, pt, tr, type M4, type Pose, type V3 } from "../fleurs/poses";
import { basManteau, gris, type SqP } from "../niveau99/persos";
import { H0, bandes, bottes, pan, ruban, type Habit, type OptPan } from "../niveau99/tenues";
import { rehausse } from "../niveau99/objets";

export { F, type ActeurM, type Face };
export const STYLES = {
  mael: { peau: "#E9B58C", poil: "#241510", iris: "#D8621A", coupe: "court", tenue: "tshirt", haut: "#2A3252", c2: "#2A3252", bas: "#222B4A", pied: "#EDEFF6", semelle: "#FF7A1E", bras: true, mhaut: "tissu" } as Style,
  elma: { peau: "#F2C6A2", poil: "#4A2A18", iris: "#6A3E1E", coupe: "court", tenue: "manteau", haut: "#FFCB14", c2: "#FFE27A", bas: "#3A6AC0", pied: "#3E86E0", semelle: "#EAF2FF", mhaut: "tissu" } as Style,
  minuit: { peau: "#E6D6D2", poil: "#17131F", iris: "#9A5CFF", coupe: "court", tenue: "tshirt", haut: "#15131F", c2: "#15131F", bas: "#15131F", pied: "#0D0C14", semelle: "#2A2440", mhaut: "tissu", mbas: "tissu" } as Style,
  mamie: { peau: "#E7B793", poil: "#EDEEF4", iris: "#2E7A54", coupe: "chignon", tenue: "pull", haut: "#F2E7CF", c2: "#F2E7CF", c3: "#F2C230", bas: "#4A5470", pied: "#C8463C", semelle: "#F2E7CF", carrure: 1.12 } as Style,
  iris: { peau: "#C98E66", poil: "#0E2436", iris: "#17B9D6", coupe: "court", tenue: "tshirt", haut: "#12B3D0", c2: "#D7E3EE", bas: "#12B3D0", pied: "#D7E3EE", semelle: "#0E2436", mhaut: "lisse", mbas: "lisse", carrure: 0.92 } as Style,
  silence: { peau: "#B98A66", poil: "#1C1A20", iris: "#7C8AA8", coupe: "degrade", tenue: "pull", haut: "#5B6883", c2: "#4A5670", c3: "#5B6883", bas: "#343D54", pied: "#262D40", semelle: "#8894AE", carrure: 1.55, mhaut: "tissu" } as Style,
  midiG: { peau: "#F2CBA8", poil: "#F4DFA0", iris: "#C89A2A", coupe: "meche", tenue: "costume", haut: "#F6F4EC", c2: "#F0C040", bas: "#F1EEE4", pied: "#E2B02E", semelle: "#8A6A18", mhaut: "tissu" } as Style,
  midiD: { peau: "#F2CBA8", poil: "#F4DFA0", iris: "#C89A2A", coupe: "meche", tenue: "costume", haut: "#F6F4EC", c2: "#F0C040", bas: "#F1EEE4", pied: "#E2B02E", semelle: "#8A6A18", mhaut: "tissu" } as Style,
} satisfies Record<string, Style>;
export type Nom = keyof typeof STYLES;
export const ECH: Record<Nom, number> = { mael: 0.94, elma: 0.56, minuit: 1.36, mamie: 0.98, iris: 1.0, silence: 1.62, midiG: 1.16, midiD: 1.16 };
export const FACE = {
  calme: F("normal", "plat", "ferme"), doux: F("normal", "doux", "doux"), sourit: F("joie", "doux", "sourire"), rit: F("joie", "haut", "rire"), peur: F("grand", "inquiet", "o"), triste: F("bas", "triste", "triste"), pleure: F("bas", "triste", "triste", [0, 0.2], [], 2),
  decide: F("normal", "colere", "ferme"), force: F("plisse", "colere", "force"), mal: F("ferme", "inquiet", "force"), sonne: F("bas", "inquiet", "o"), etonne: F("grand", "haut", "o"), vide: F("bas", "plat", "ferme"), ruse: F("plisse", "haut", "sourire"), froid: F("bas", "colere", "ferme"), dedain: F("bas", "haut", "doux"),
} satisfies Record<string, Face>;

export type Opt = Omit<Partial<ActeurM>, "style"> & { rx?: number; ech?: number; style?: Partial<Style>; habit?: Habit; /** 0..1 */ gris?: number; /** 0..7 (décimal : la dernière s'allume) */ braises?: number; /** lettre du T : clignotement des braises */ chapeau?: boolean; /** 0..1 : l'index tendu de la main droite */ doigt?: number; /** la même chose, de la main gauche */ doigtG?: number; /** 0..1 : une médaille brille (tinte) */ tinte?: number; /** bol dans la main gauche */ bol?: boolean; eclairs?: number };
type Teinte = (c: string, h: number) => string;
type Piece = (L: ListeO, sq: SqP, T: number, g: Teinte, o: Opt) => void;
const deux = (sq: SqP): Array<[M4, M4, M4, M4, number]> => [[sq.brasG, sq.coudeG, sq.jambeG, sq.genouG, 1], [sq.brasD, sq.coudeD, sq.jambeD, sq.genouD, -1]];

// ------------------------------------------------------------------ Maël « Braise »
const FEU = "#FF7A1E", CREUX = "#4A2A22";
const mael: Piece = (L, sq, T, g, o) => {
  const h = H0(sq, o.habit ?? {}), M = sq.torse, c = g("#E4571B", 0.6), d = nuance(c, 0.8), cl = nuance(c, 1.22), noir = g("#232A40", 0.5), P = (p: V3, s: V3, q = c, r?: V3) => bx(L, p, s, q, "tissu", r, M, undefined, false), n = o.braises ?? 0;
  // la veste courte : ouverte, col montant jusqu'aux joues, bas qui claque
  P([0, 0.58, -0.3], [1.04, 0.9, 0.1]); for (const s of [-1, 1]) { P([s * 0.5, 0.56, 0], [0.09, 0.86, 0.62]); P([s * 0.36, 0.56, 0.29], [0.28, 0.88, 0.09], c, [0, s * 0.1, 0]); P([s * 0.235, 0.58, 0.325], [0.06, 0.9, 0.05], "#F6E9D8"); P([s * 0.45, 1.13, -0.1], [0.1, 0.36, 0.66], cl, [0, s * 0.1, -s * 0.12]); P([s * 0.4, 1.09, 0.25], [0.1, 0.28, 0.2], cl, [0.2, -s * 0.5, -s * 0.12]); }
  P([0, 1.14, -0.42], [0.86, 0.4, 0.1], cl, [-0.12, 0, 0]); P([0, 0.62, -0.36], [0.6, 0.12, 0.03], "#F6E9D8"); P([0, 0.62, -0.365], [0.12, 0.5, 0.03], "#F6E9D8"); // une barre claire dans le dos : on le reconnaît de loin
  for (const [x, z, a, b, w, ph] of [[0, -0.32, 0, -1, 0.56, 0], [0.4, -0.26, 0.6, -0.8, 0.4, 1.2], [-0.4, -0.26, -0.6, -0.8, 0.4, 2.4], [0.52, 0.04, 1, 0, 0.5, 3.6], [-0.52, 0.04, -1, 0, 0.5, 4.8]]) pan(L, M, [x, 0.2, z], [a, 0, b], T, h, { l: 0.34, w, w1: w * 1.14, c, m: 3, ph, ouvre: 0.3, ourlet: d, doublure: "#7A2C12", prise: 1.2, ep: 0.06 });
  // manche gauche retroussée au coude ; manche droite arrachée à l'épaule
  bx(L, [0, -0.14, 0], [0.47, 0.5, 0.49], c, "tissu", undefined, sq.brasG, undefined, false); bx(L, [0, -0.36, 0], [0.52, 0.13, 0.54], cl, "tissu", [0, 0, 0.05], sq.brasG, undefined, false);
  bx(L, [0, -0.16, 0], [0.425, 0.5, 0.445], g("#E9B58C", 0.7), "peau", undefined, sq.brasD, undefined, false); bx(L, [0, 0.09, 0], [0.48, 0.16, 0.5], c, "tissu", undefined, sq.brasD, undefined, false);
  for (let i = 0; i < 7; i++) { const a = (i / 7) * 2 * PI; pan(L, sq.brasD, [0.22 * Math.sin(a), 0.03, 0.23 * Math.cos(a)], [Math.sin(a), 0, Math.cos(a)], T, h, { l: 0.12 + 0.16 * alea(i * 3 + 1), w: 0.17, w1: 0.06, c: i % 2 ? c : d, m: 2, ph: i, ouvre: 0.4, ep: 0.04, prise: 0.9 }); }
  // pantalon large, serré aux chevilles
  for (const [, , j, k, s] of deux(sq)) { bx(L, [s * 0.02, -0.24, 0], [0.54, 0.52, 0.55], noir, "tissu", undefined, j, undefined, false); bx(L, [s * 0.02, -0.07, -0.01], [0.57, 0.34, 0.58], noir, "tissu", undefined, k, undefined, false); bx(L, [0, -0.25, 0], [0.44, 0.13, 0.46], nuance(noir, 1.35), "tissu", undefined, k, undefined, false); bx(L, [s * 0.3, -0.24, 0], [0.03, 0.5, 0.1], c, "tissu", undefined, j, undefined, false); bx(L, [s * 0.315, -0.07, 0], [0.03, 0.32, 0.1], c, "tissu", undefined, k, undefined, false); }
  bx(L, [0, -0.02, 0], [1.0, 0.16, 0.62], "#11162A", "cuir", undefined, sq.bassin, undefined, false); bx(L, [0, -0.02, 0.32], [0.18, 0.13, 0.04], "#C9D2E4", "metal", undefined, sq.bassin, undefined, false);
  // les bandes noires et leurs sept fentes : quatre à droite, trois à gauche
  let i = 0; for (const [k, s, nb] of [[sq.coudeD, -1, 4], [sq.coudeG, 1, 3]] as Array<[M4, number, number]>) {
    bandes(L, k, 0.06, -0.36, 0.385, 0.395, 5, g("#2B3146", 0.5)); bx(L, [0, -0.44, 0.01], [0.345, 0.13, 0.355], g("#2B3146", 0.5), "tissu", undefined, k, undefined, false);
    for (let q = 0; q < nb; q++, i++) { const y = nb === 4 ? 0.0 - q * 0.105 : -0.02 - q * 0.125, v = borne(n - i), l = v > 0.02 ? 0.8 + 0.7 * v + 0.2 * v * Math.sin(T * 13 + i * 2) : 0; for (const [p, t] of [[[0, y, 0.2], [0.27, 0.05, 0.03]], [[-s * 0.198, y, 0], [0.03, 0.05, 0.28]], [[s * 0.198, y, 0], [0.03, 0.05, 0.28]], [[0, y, -0.2], [0.27, 0.05, 0.03]]] as Array<[V3, V3]>) bx(L, p, l ? [t[0] * 1.06, t[1] * 1.15, t[2] * 1.3] : t, l ? (v > 0.9 ? "#FFB050" : FEU) : CREUX, l ? "lum" : "sans", undefined, k, l || undefined, false); }
    ruban(L, k, [s * 0.18, -0.3, -0.12], [s * 0.6, 0, -0.8], T, h, { l: 0.42, w: 0.09, c: "#2B3146", ph: 3 + s, flotte: 0.3, m: 5 });
  }
  // cheveux : grandes mèches vers l'arrière, une pointe brûlée
  const po = g("#241510", 1); for (let q = 0; q < 13; q++) { const x = -0.36 + 0.18 * (q % 5), r = Math.floor(q / 5), z = 0.28 - 0.3 * r, f = q === 2 || q === 8; bx(L, [x + 0.05 * r, 1.0 + 0.07 * alea(q), z - 0.1], [0.2, 0.48 + 0.2 * alea(q * 5 + 2), 0.2], f ? g("#C8521A", 1) : q % 3 ? po : nuance(po, 1.4), "mat", [-0.72 - 0.25 * r, 0.25, -x * 1.2], sq.tete, undefined, false); }
  bx(L, [0.17, 0.27, 0.41], [0.18, 0.055, 0.02], "#F3EFE4", "tissu", [0, 0, 0.5], sq.tete, undefined, false); // un pansement sur la joue
  for (const q of [sq.piedG, sq.piedD]) { bx(L, [0, 0.03, -0.12], [0.46, 0.16, 0.3], "#EDEFF6", "cuir", undefined, q, undefined, false); bx(L, [0, 0.05, 0.12], [0.24, 0.05, 0.22], FEU, "tissu", [0.14, 0, 0], q, undefined, false); }
};

// ------------------------------------------------------------------ Elma
const elma: Piece = (L, sq, _T, g) => {
  const c = g("#FFCB14", 0.6), d = nuance(c, 0.88), M = sq.torse; basManteau(L, sq, c, "lisse", 1.24); bx(L, [0, 0.5, 0], [1.16, 1.04, 0.74], c, "lisse", undefined, M, undefined, false); bx(L, [0, 0.5, 0.375], [0.07, 1.04, 0.03], d, "lisse", undefined, M, undefined, false); for (let i = 0; i < 4; i++) sp(L, [0.1, 0.86 - 0.24 * i, 0.385], [0.1, 0.1, 0.05], g("#FFFFFF", 0.6), "lisse", undefined, M);
  bx(L, [0, 0.98, -0.36], [0.92, 0.4, 0.42], d, "lisse", [0.4, 0, 0], M, undefined, false); bx(L, [0, 1.02, 0.1], [0.98, 0.16, 0.62], d, "lisse", undefined, M, undefined, false); // capuche tombée, col
  for (const s of [-1, 1]) bx(L, [s * 0.3, 0.22, 0.385], [0.3, 0.22, 0.04], d, "lisse", undefined, M, undefined, false);
  for (const [b, k] of [[sq.brasG, sq.coudeG], [sq.brasD, sq.coudeD]] as Array<[M4, M4]>) { bx(L, [0, -0.15, 0], [0.54, 0.56, 0.56], c, "lisse", undefined, b, undefined, false); bx(L, [0, -0.17, 0], [0.56, 0.46, 0.58], c, "lisse", undefined, k, undefined, false); bx(L, [0, -0.38, 0], [0.62, 0.1, 0.64], d, "lisse", undefined, k, undefined, false); } // manches trop longues
  const b = g("#3E86E0", 0.1), bl = g("#FFFFFF", 0.1); for (const [k, p, s] of [[sq.genouG, sq.piedG, 1], [sq.genouD, sq.piedD, -1]] as Array<[M4, M4, number]>) { bx(L, [0, -0.17, 0], [0.52, 0.4, 0.54], b, "lisse", undefined, k, undefined, false); bx(L, [0, 0.03, 0], [0.56, 0.08, 0.58], bl, "lisse", undefined, k, undefined, false); bx(L, [0, 0.0, 0.04], [0.54, 0.24, 0.68], b, "lisse", undefined, p, undefined, false); for (let i = 0; i < 5; i++) { cy(L, [s * (0.262), -0.06 - 0.09 * i, -0.14 + 0.13 * (i % 3)], [0.1, 0.02, 0.1], bl, "sans", [0, 0, PI / 2], k, undefined, false); cy(L, [-0.15 + 0.15 * (i % 3), -0.05 - 0.085 * i, 0.272], [0.1, 0.02, 0.1], bl, "sans", [PI / 2, 0, 0], k, undefined, false); } }
  const po = g("#4A2A18", 1); cy(L, [0.5, 0.74, -0.12], [0.2, 0.1, 0.2], g("#FF6A9A", 1), "tissu", [0, 0, 1.0], sq.tete, undefined, false); sp(L, [0.68, 0.78, -0.12], [0.34, 0.5, 0.34], po, "mat", [0, 0, -0.75], sq.tete); sp(L, [0.8, 0.6, -0.12], [0.2, 0.3, 0.2], nuance(po, 1.3), "mat", [0, 0, -0.35], sq.tete); // la couette de travers
};

// ------------------------------------------------------------------ Monsieur Minuit
/** Une médaille : rebord clair, cœur violet, des traits brouillés à la place du prénom. */
function medaille(L: ListeO, M: M4, t: number, i: number, k = 0): void {
  cy(L, [0, 0, 0], [t, t * 0.16, t], k > 0.03 ? "#FFFFFF" : i % 7 === 3 ? "#FFD25A" : "#E6EAF8", k > 0.03 ? "lum" : "metal", [PI / 2, 0, 0], M, 1.2 + 1.6 * k, false); cy(L, [0, 0, t * 0.05], [t * 0.74, t * 0.14, t * 0.74], "#6A4AC8", "lisse", [PI / 2, 0, 0], M, undefined, false);
  for (let j = 0; j < 2; j++) bx(L, [t * 0.08 * (alea(i + j) - 0.5), t * (0.1 - 0.2 * j), t * 0.13], [t * (0.3 + 0.2 * alea(i * 3 + j)), t * 0.07, t * 0.02], "#D9DEF0", "sans", [0, 0, 0.5 * (alea(i * 5 + j) - 0.5)], M, undefined, false);
}
/** Le chapeau plat, posé dans le repère d'une tête (origine : sommet du crâne). */
export function chapeau(L: ListeO, M: M4): void { const c = "#17141F"; cy(L, [0, 0.03, 0], [1.62, 0.07, 1.62], c, "tissu", undefined, M, undefined, false); cy(L, [0, 0.0, 0], [1.56, 0.03, 1.56], "#5E27C8", "tissu", undefined, M, undefined, false); cy(L, [0, 0.19, 0], [0.98, 0.3, 0.98], c, "tissu", undefined, M, undefined, false); cy(L, [0, 0.1, 0], [1.01, 0.1, 1.01], "#7C3CF0", "lisse", undefined, M, undefined, false); }
export const teteChapeau = (sq: SqP): M4 => tr(sq.tete, [0, 0.86, -0.02], [-0.06, 0, 0.05]);
const minuit: Piece = (L, sq, T, g, o) => {
  const h = H0(sq, o.habit ?? {}), M = sq.torse, B = sq.bassin, c = g("#181523", 0.6), d = nuance(c, 1.35), v = "#5E27C8", li = "#8E55FF", P = (p: V3, s: V3, q = c, r?: V3, k: Fam = "tissu", lum?: number) => bx(L, p, s, q, k, r, M, lum, false);
  // buste étroit, épaules en pointe, col plus haut que les oreilles, doublure violette
  P([0, 0.48, -0.32], [1.08, 1.12, 0.1]); P([0, 0.48, 0.24], [0.62, 1.1, 0.12], "#231E33"); for (const s of [-1, 1]) {
    P([s * 0.52, 0.46, 0], [0.1, 1.06, 0.66]); P([s * 0.36, 0.48, 0.31], [0.34, 1.12, 0.09], c, [0, s * 0.08, 0]); P([s * 0.2, 0.5, 0.35], [0.05, 1.14, 0.05], li, [0, 0, s * 0.03], "lisse"); P([s * 0.66, 1.06, -0.02], [0.52, 0.14, 0.7], c, [0, 0, s * 0.1]); P([s * 0.92, 1.1, -0.02], [0.14, 0.2, 0.62], d, [0, 0, s * 0.34]);
    P([s * 0.56, 1.36, -0.14], [0.1, 0.84, 0.76], c, [0, s * 0.12, -s * 0.2]); P([s * 0.51, 1.36, -0.12], [0.04, 0.8, 0.7], v, [0, s * 0.12, -s * 0.2]); P([s * 0.6, 1.3, 0.3], [0.1, 0.7, 0.2], c, [0.22, -s * 0.5, -s * 0.2]); P([s * 0.57, 1.82, -0.13], [0.12, 0.05, 0.86], li, [0, s * 0.12, -s * 0.2], "lisse");
  }
  P([0, 1.38, -0.54], [1.1, 0.9, 0.1], c, [-0.14, 0, 0]); P([0, 1.38, -0.48], [1.04, 0.86, 0.04], v, [-0.14, 0, 0]);
  // manches longues, gants blancs
  for (const [b, k, , , s] of deux(sq)) { bx(L, [0, -0.17, 0], [0.45, 0.52, 0.47], c, "tissu", undefined, b, undefined, false); bx(L, [0, -0.13, 0], [0.45, 0.42, 0.46], c, "tissu", undefined, k, undefined, false); bx(L, [0, -0.31, 0], [0.53, 0.1, 0.54], v, "tissu", undefined, k, undefined, false); bx(L, [0, -0.37, 0], [0.4, 0.08, 0.41], "#FFFFFF", "tissu", undefined, k, undefined, false); bx(L, [0, -0.47, 0.01], [0.35, 0.18, 0.36], "#FFFFFF", "tissu", undefined, k, undefined, false); bx(L, [-s * 0.14, -0.42, 0.2], [0.13, 0.16, 0.15], "#FFFFFF", "tissu", [0.3, 0, 0], k, undefined, false); for (let i = 0; i < 3; i++) bx(L, [-0.08 + 0.08 * i, -0.47, 0.195], [0.02, 0.12, 0.012], "#B9B4D0", "sans", undefined, k, undefined, false); }
  if ((o.doigt ?? 0) > 0.02) bx(L, [0.1, -0.54 - 0.17 * o.doigt!, 0.1], [0.115, 0.36 * o.doigt!, 0.125], "#FFFFFF", "tissu", undefined, sq.coudeD, undefined, false); if ((o.doigtG ?? 0) > 0.02) bx(L, [-0.1, -0.54 - 0.17 * o.doigtG!, 0.1], [0.115, 0.36 * o.doigtG!, 0.125], "#FFFFFF", "tissu", undefined, sq.coudeG, undefined, false);
  // sept longs pans jusqu'au sol, et des rangées de médailles cousues dessus
  const G = [sq.jambeG, sq.genouG] as const, D = [sq.jambeD, sq.genouD] as const, com = { c, m: 6, doublure: v, ep: 0.06, ourlet: "#2A2440" } satisfies Partial<OptPan>; let q = 0, tin = 0;
  const rangs = (pts: V3[], n: V3, w: number, nb: number) => { const N = [n[0], n[1], n[2]] as V3; for (let i = 1; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], y: V3 = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], ly = Math.hypot(...y) || 1, x: V3 = [y[1] * N[2] - y[2] * N[1], y[2] * N[0] - y[0] * N[2], y[0] * N[1] - y[1] * N[0]], lx = Math.hypot(...x) || 1, z: V3 = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]], lz = Math.hypot(...z) || 1; for (let j = 0; j < nb; j++) { const u = ((j + 0.5) / nb - 0.5) * w * (1 + 0.05 * i) * h.e, p: V3 = [a[0] + (x[0] / lx) * u + (z[0] / lz) * 0.06 * h.e, a[1] + (x[1] / lx) * u + (z[1] / lz) * 0.06 * h.e, a[2] + (x[2] / lx) * u + (z[2] / lz) * 0.06 * h.e]; medaille(L, tr(null, p, [0, Math.atan2(z[0], z[2]), 0.1 * Math.sin(T * 5 + q)], h.e), 0.15, q++); } void ly; } };
  const mN = (n: V3): V3 => { const e = B.elements, l = Math.hypot(e[0], e[1], e[2]); return [(e[0] * n[0] + e[8] * n[2]) / l, 0, (e[2] * n[0] + e[10] * n[2]) / l]; };
  rangs(pan(L, B, [0, 0.06, -0.35], [0, 0, -1], T, h, { ...com, l: 1.36, w: 0.52, w1: 0.72, ph: 1 }), mN([0, 0, -1]), 0.46, 3);
  for (const s of [-1, 1]) { const J = s > 0 ? G : D, f = s > 0 ? 0 : 2.6; rangs(pan(L, B, [s * 0.42, 0.06, -0.3], [s * 0.45, 0, -0.9], T, h, { ...com, l: 1.4, w: 0.48, w1: 0.72, ph: 2.1 + f, jambe: J }), mN([s * 0.45, 0, -0.9]), 0.46, 3); rangs(pan(L, B, [s * 0.57, 0.06, 0], [s, 0, 0], T, h, { ...com, l: 1.36, w: 0.62, w1: 0.86, ph: 3.4 + f, jambe: J, ouvre: 0.18 }), mN([s, 0, 0]), 0.6, 4); rangs(pan(L, B, [s * 0.36, 0.06, 0.33], [s * 0.25, 0, 1], T, h, { ...com, l: 1.34, w: 0.42, w1: 0.56, ph: 5 + f, jambe: J, ouvre: 0.16, ligne: li }), mN([s * 0.25, 0, 1]), 0.36, 3); }
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { const k = s > 0 && i === 2 && j === 0 ? o.tinte ?? 0 : 0; tin += k; medaille(L, tr(M, [s * (0.3 + 0.15 * j), 0.92 - 0.165 * i, 0.375], [0, s * 0.08, 0.12 * Math.sin(T * 5 + i + j) + 0.7 * k * Math.sin(T * 26)]), 0.13 * (1 + 0.25 * k), 200 + i * 2 + j, k); } void tin;
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) medaille(L, tr(M, [s * (0.12 + 0.17 * (i % 3)), 0.9 - 0.2 * i, -0.385], [0, PI, 0]), 0.14, 300 + i + s);
  bx(L, [0, 0.2, 0.0], [0.72, 0.04, 0.74], nuance("#17131F", 1.2), "mat", undefined, tr(sq.tete, [0, 0.62, -0.02]), undefined, false); if (o.chapeau !== false) chapeau(L, teteChapeau(sq)); else for (let i = 0; i < 6; i++) bx(L, [-0.3 + 0.12 * i, 0.9 - 0.01 * i, 0.3], [0.13, 0.12, 0.34], i % 2 ? "#17131F" : "#2A2438", "mat", [0.25, 0, -0.3], sq.tete, undefined, false);
  for (const s of [-1, 1]) bx(L, [s * 0.17, 0.0, 0.405], [0.14, 0.03, 0.012], "#C9B4C8", "sans", [0, 0, s * 0.2], sq.tete, undefined, false); // deux rides sous la bouche
};

// ------------------------------------------------------------------ Mamie Tonnerre
/** Le bol de soupe : il reste droit, quoi que fasse le bras. */
export function bolSoupe(L: ListeO, p: V3, T: number, e: number): void { const M = tr(null, p, undefined, e); cy(L, [0, 0, 0], [0.34, 0.16, 0.34], "#F4F1EA", "lisse", undefined, M, undefined, false); cy(L, [0, 0.11, 0], [0.54, 0.16, 0.54], "#F4F1EA", "lisse", undefined, M, undefined, false); cy(L, [0, 0.17, 0], [0.56, 0.04, 0.56], "#2E6FD0", "lisse", undefined, M, undefined, false); cy(L, [0, 0.192, 0], [0.48, 0.02, 0.48], "#F0A53A", "lisse", undefined, M, undefined, false); for (let i = 0; i < 4; i++) bx(L, [0.13 * Math.cos(i * 1.7), 0.21, 0.13 * Math.sin(i * 1.7)], [0.09, 0.04, 0.06], i % 2 ? "#5FAE4A" : "#F6E2B0", "mat", [0, i, 0], M, undefined, false); for (let i = 0; i < 7; i++) { const u = (T * 0.45 + i / 7) % 1; sp(L, [0.1 * Math.sin(u * 5 + i * 2), 0.28 + 0.75 * u, 0.08 * Math.cos(u * 4 + i)], [0.1 + 0.16 * u, 0.1 + 0.16 * u, 0.1 + 0.16 * u], "#EAF2FF", "verre", undefined, M); } }
/** Éclairs courts et jaunes autour d'un poing. */
function eclairs(L: ListeO, p: V3, T: number, k: number, e: number): void { const n = Math.floor(T * 12); for (let i = 0; i < 6; i++) { let a: V3 = p; const g = n * 11 + i * 17, t = alea(g) * 2 * PI, z = 1.6 * alea(g + 1) - 0.5; for (let j = 0; j < 4; j++) { const r = 0.24 * e * k, b: V3 = [a[0] + r * (Math.cos(t) + 1.3 * (alea(g + j * 3) - 0.5)), a[1] + r * (z + 1.3 * (alea(g + j * 5 + 1) - 0.5)), a[2] + r * (Math.sin(t) + 1.3 * (alea(g + j * 7 + 2) - 0.5))]; tube(L, a, b, 0.05 * e * (1 - 0.18 * j), j % 2 ? "#FFF3A0" : "#FFD21E", "lum", 2.0); a = b; } } }
const mamie: Piece = (L, sq, T, g, o) => {
  const M = sq.torse, v = g("#1B6E4A", 0.6), d = nuance(v, 0.8), pe = g("#E7B793", 0.7), P = (p: V3, s: V3, q = v, r?: V3, k: Fam = "tissu") => bx(L, p, s, q, k, r, M, undefined, false);
  for (let i = 0; i < 4; i++) { P([0, 0.18 + 0.24 * i, -0.02], [1.2 - 0.02 * i, 0.23, 0.72]); if (i) P([0, 0.06 + 0.24 * i, -0.02], [1.14, 0.03, 0.66], d); } P([0, 1.08, -0.1], [0.84, 0.18, 0.56], d); // gilet matelassé
  for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) { const c = (i + j) % 2 ? "#F7F1E2" : "#E2573F"; bx(L, [-0.35 + 0.14 * i, 0.72 - 0.14 * j - (j > 4 ? 0.0 : 0), 0.375], [0.138, 0.138, 0.03], g(c, 0.5), "tissu", undefined, M, undefined, false); } for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) bx(L, [-0.42 + 0.14 * i, -0.1 - 0.14 * j, 0.36], [0.138, 0.138, 0.03], g((i + j) % 2 ? "#F7F1E2" : "#E2573F", 0.4), "tissu", undefined, sq.bassin, undefined, false); // tablier à carreaux
  for (const s of [-1, 1]) P([s * 0.3, 0.92, 0.02], [0.09, 0.34, 0.76], "#F7F1E2"); P([0, 0.13, 0], [1.24, 0.09, 0.78], "#F7F1E2");
  for (const [b, k, , , s] of deux(sq)) { bx(L, [0, -0.1, 0], [0.5, 0.42, 0.52], g("#F2E7CF", 0.6), "laine", undefined, b, undefined, false); bx(L, [0, -0.3, 0], [0.6, 0.16, 0.62], g("#E8DABB", 0.6), "laine", [0, 0, 0.05 * s], b, undefined, false); bx(L, [0, -0.08, 0.0], [0.62, 0.36, 0.62], pe, "peau", undefined, k, undefined, false); bx(L, [0, -0.29, 0.0], [0.5, 0.18, 0.5], pe, "peau", undefined, k, undefined, false); bx(L, [0, -0.46, 0.01], [0.42, 0.24, 0.43], pe, "peau", undefined, k, undefined, false); bx(L, [-s * 0.18, -0.42, 0.22], [0.14, 0.18, 0.16], pe, "peau", [0.3, 0, 0], k, undefined, false); } // avant-bras énormes
  for (const s of [-1, 1]) cy(L, [0, 1.06, -0.26], [0.05, 0.98, 0.05], s > 0 ? "#C8874A" : "#E2A35E", "bois", [0.15, 0, s * 1.05], sq.tete, undefined, false); // deux baguettes en croix dans le chignon
  for (const q of [sq.piedG, sq.piedD]) { bx(L, [0, 0.03, 0.04], [0.52, 0.2, 0.66], g("#C8463C", 0.1), "laine", undefined, q, undefined, false); sp(L, [0, 0.16, 0.26], [0.2, 0.18, 0.18], "#FFF6E6", "laine", undefined, q); }
  if (o.bol !== false) { const p = pt(sq.coudeG, [0, -0.6, 0.06]); bolSoupe(L, [p[0], p[1] + 0.3 * H0(sq, {}).e, p[2]], T, H0(sq, {}).e); } if ((o.eclairs ?? 0) > 0.05) eclairs(L, pt(sq.coudeD, [0, -0.5, 0]), T, o.eclairs!, H0(sq, {}).e);
};

// ------------------------------------------------------------------ Iris « Lame »
const iris: Piece = (L, sq, T, g, o) => {
  const h = H0(sq, o.habit ?? {}), M = sq.torse, c = g("#12B3D0", 0.6), a = g("#D7E3EE", 0.6), n = g("#0E2436", 0.6), P = (p: V3, s: V3, q = c, r?: V3, k: Fam = "lisse") => bx(L, p, s, q, k, r, M, undefined, false);
  P([0, 0.5, 0], [0.92, 1.02, 0.54]); P([0, 0.74, 0.275], [0.62, 0.3, 0.05], a, [0, 0, 0]); for (const s of [-1, 1]) { P([s * 0.26, 0.42, 0.275], [0.08, 0.66, 0.04], a, [0, 0, s * 0.3]); P([s * 0.45, 0.5, 0], [0.05, 0.9, 0.3], n); P([s * 0.58, 1.0, 0], [0.42, 0.12, 0.54], a, [0, 0, -s * 0.14]); } P([0, 0.1, 0], [0.96, 0.12, 0.58], n); P([0, 0.1, 0.3], [0.2, 0.1, 0.04], a);
  for (const [b, k, j, gn, s] of deux(sq)) { bx(L, [s * 0.215, -0.14, 0], [0.03, 0.5, 0.2], a, "lisse", undefined, b, undefined, false); bx(L, [0, -0.14, 0], [0.39, 0.42, 0.4], c, "lisse", undefined, k, undefined, false); bx(L, [0, -0.3, 0], [0.43, 0.1, 0.44], a, "lisse", undefined, k, undefined, false); bx(L, [0, -0.44, 0.01], [0.33, 0.19, 0.34], n, "lisse", undefined, k, undefined, false); bx(L, [s * 0.175, -0.42, 0.01], [0.03, 0.3, 0.3], "#BFF4FF", "lum", undefined, k, 1.3, false); // le tranchant de la main
    bx(L, [s * 0.215, -0.24, 0], [0.03, 0.46, 0.18], a, "lisse", undefined, j, undefined, false); bx(L, [0, -0.02, 0.2], [0.36, 0.18, 0.07], a, "lisse", undefined, gn, undefined, false); }
  bottes(L, sq, a, 0.32, c, 0);
  bx(L, [0, 1.04, 0], [0.76, 0.24, 0.72], "#F7F9FF", "laine", undefined, M, undefined, false); for (const s of [-1, 1]) ruban(L, M, [s * 0.16, 1.02, -0.36], [s * 0.35, 0, -0.94], T, h, { l: 1.75, w: 0.24, w1: 0.34, m: 9, c: "#F7F9FF", k: "laine", flotte: 0.42, ph: 1 + s * 1.4, ourlet: "#BFE9F5", prise: 1.5 }); // l'écharpe fendue
  const po = g("#0E2436", 1); for (let i = 0; i < 6; i++) { const u = i / 5; bx(L, [0.4 - 0.8 * u, 0.88 - 0.22 * u, 0.4 + 0.007 * i], [0.18, 0.16 + 0.34 * u, 0.12], i === 4 ? g("#17B9D6", 1) : i % 2 ? po : nuance(po, 1.4), "mat", [0, 0, -0.18], sq.tete, undefined, false); } bx(L, [-0.45, 0.42, -0.02], [0.1, 0.66, 0.76], po, "mat", [0, 0, -0.05], sq.tete, undefined, false); bx(L, [0.44, 0.68, -0.05], [0.06, 0.24, 0.7], nuance(po, 1.3), "mat", undefined, sq.tete, undefined, false); // coupés en biais : longs d'un côté, ras de l'autre
};

// ------------------------------------------------------------------ Gros Silence
const silence: Piece = (L, sq, _T, g) => {
  const M = sq.torse, c = g("#5B6883", 0.6), d = nuance(c, 0.78), cl = nuance(c, 1.16);
  for (let i = 0; i < 5; i++) { const w = [1.72, 1.92, 1.98, 1.9, 1.6][i], y = 0.02 + 0.24 * i; bx(L, [0, y, 0], [w, 0.235, w * 0.66], i % 2 ? c : cl, "tissu", undefined, M, undefined, false); bx(L, [0, y + 0.12, 0], [w * 0.94, 0.03, w * 0.61], d, "tissu", undefined, M, undefined, false); }
  bx(L, [0, 0.5, 0.655], [0.09, 1.16, 0.04], "#1E2436", "sans", undefined, M, undefined, false); for (let i = 0; i < 13; i++) bx(L, [0, 0.0 + 0.085 * i, 0.672], [0.13, 0.03, 0.03], "#AEB8CE", "metal", undefined, M, undefined, false);
  for (let i = 0; i < 2; i++) bx(L, [0, 1.13 + 0.16 * i, 0.03], [1.26 - 0.1 * i, 0.19, 1.16 - 0.08 * i], i ? cl : c, "tissu", undefined, M, undefined, false); bx(L, [0, 1.21, 0.62], [0.1, 0.32, 0.04], "#AEB8CE", "metal", undefined, M, undefined, false); // le col monte jusqu'aux yeux
  for (const [b, k, , , s] of deux(sq)) { for (let i = 0; i < 2; i++) bx(L, [s * 0.1, 0.02 - 0.24 * i, 0], [0.8, 0.25, 0.84], i ? c : cl, "tissu", undefined, b, undefined, false); for (let i = 0; i < 2; i++) bx(L, [0, 0.04 - 0.22 * i, 0], [0.76, 0.23, 0.78], i ? cl : c, "tissu", undefined, k, undefined, false); bx(L, [0, -0.28, 0], [0.6, 0.1, 0.62], d, "tissu", undefined, k, undefined, false); bx(L, [0, -0.46, 0.02], [0.56, 0.3, 0.56], "#232A3C", "cuir", undefined, k, undefined, false); bx(L, [-s * 0.26, -0.42, 0.26], [0.18, 0.24, 0.2], "#232A3C", "cuir", [0.3, 0, 0], k, undefined, false);
    const E = tr(M, [s * 0.86, 1.42, -0.12], [0, s * 0.16, -s * 0.1]); bx(L, [0, 0, 0], [0.66, 0.66, 0.6], "#1D2233", "mat", undefined, E, undefined, false); for (const [y, t] of [[0.13, 0.26], [-0.13, 0.42]]) { cy(L, [0, y, 0.305], [t, 0.04, t], "#4A556E", "mat", [PI / 2, 0, 0], E, undefined, false); cy(L, [0, y, 0.32], [t * 0.4, 0.05, t * 0.4], "#10131E", "lisse", [PI / 2, 0, 0], E, undefined, false); } bx(L, [0.24, 0.27, 0.306], [0.05, 0.05, 0.02], "#4A2030", "sans", undefined, E, undefined, false); } // enceintes éteintes
  bx(L, [0, 0.9, -0.02], [0.96, 0.24, 0.96], g("#39435C", 1), "laine", undefined, sq.tete, undefined, false); bx(L, [0, 0.78, 0], [1.0, 0.12, 1.0], g("#4A5670", 1), "laine", undefined, sq.tete, undefined, false);
  for (const [, , j, gn] of deux(sq)) { bx(L, [0, -0.22, 0], [0.62, 0.52, 0.62], g("#343D54", 0.3), "tissu", undefined, j, undefined, false); bx(L, [0, -0.12, 0], [0.6, 0.42, 0.6], g("#343D54", 0.3), "tissu", undefined, gn, undefined, false); } for (const q of [sq.piedG, sq.piedD]) bx(L, [0, 0.0, 0.04], [0.62, 0.24, 0.78], "#262D40", "cuir", undefined, q, undefined, false);
};

// ------------------------------------------------------------------ Les Jumeaux Midi : le même, en miroir
const midi = (s: 1 | -1): Piece => (L, sq, _T, g) => {
  const M = sq.torse, b = g("#F6F4EC", 0.6), d = nuance(b, 0.88), or = "#F0BE3A", P = (p: V3, z: V3, q = b, r?: V3, k: Fam = "tissu") => bx(L, p, z, q, k, r, M, undefined, false);
  P([0, 0.5, 0], [0.98, 1.02, 0.56]); P([s * 0.06, 0.5, 0.29], [0.66, 1.0, 0.04], nuance(b, 1.0)); P([s * -0.22, 0.52, 0.305], [0.035, 1.0, 0.03], or, [0, 0, s * 0.1], "metal"); for (let i = 0; i < 4; i++) cy(L, [s * -0.31, 0.84 - 0.2 * i, 0.31], [0.1, 0.03, 0.1], or, "metal", [PI / 2, 0, 0], M, undefined, false); // boutonné d'un seul côté
  P([0, 1.03, 0], [0.66, 0.2, 0.6], d); P([0, 1.03, 0.3], [0.2, 0.05, 0.03], or, undefined, "metal"); for (const q of [-1, 1]) { P([q * 0.62, 1.0, 0], [0.44, 0.1, 0.56], b, [0, 0, -q * 0.1]); P([q * 0.84, 0.98, 0], [0.06, 0.12, 0.5], or, [0, 0, -q * 0.1], "metal"); }
  bx(L, [0, -0.2, -0.3], [0.86, 0.5, 0.06], b, "tissu", [0.08, 0, 0], sq.bassin, undefined, false); for (const q of [-1, 1]) bx(L, [q * 0.47, -0.16, -0.04], [0.06, 0.42, 0.5], b, "tissu", [0, 0, q * 0.08], sq.bassin, undefined, false);
  for (const [, k, j, gn, q] of deux(sq)) { bx(L, [0, -0.35, 0], [0.43, 0.06, 0.44], or, "metal", undefined, k, undefined, false); bx(L, [0, -0.45, 0.01], [0.35, 0.2, 0.36], or, "lisse", undefined, k, undefined, false); bx(L, [-q * 0.14, -0.41, 0.2], [0.13, 0.16, 0.15], or, "lisse", [0.3, 0, 0], k, undefined, false); bx(L, [q * 0.215, -0.24, 0], [0.02, 0.48, 0.05], or, "metal", undefined, j, undefined, false); bx(L, [q * 0.21, -0.14, 0], [0.02, 0.36, 0.05], or, "metal", undefined, gn, undefined, false); }
  for (const q of [-1, 1]) { const R = tr(sq.tete, [q * 0.185, 0.43, 0.425]); for (let i = 0; i < 14; i++) { const a = (i / 14) * 2 * PI; bx(L, [0.155 * Math.cos(a), 0.155 * Math.sin(a), 0], [0.034, 0.075, 0.034], or, "metal", [0, 0, a], R, undefined, false); } bx(L, [q * 0.2, 0.02, -0.16], [0.03, 0.03, 0.36], or, "metal", undefined, R, undefined, false); } bx(L, [0, 0.45, 0.43], [0.07, 0.03, 0.03], or, "metal", undefined, sq.tete, undefined, false); // lunettes rondes
  for (let i = 0; i < 5; i++) bx(L, [s * (0.3 - 0.16 * i), 0.97 + 0.02 * i, 0.1 - 0.02 * i], [0.24, 0.2, 0.74], i % 2 ? "#F4DFA0" : "#FFF0C0", "mat", [0.1, 0, s * (0.5 - 0.08 * i)], sq.tete, undefined, false);
};
const PIECES: Record<Nom, Piece> = { mael, elma, minuit, mamie, iris, silence, midiG: midi(1), midiD: midi(-1) };
const HAUT: Partial<Record<Nom, number>> = { minuit: 0.36, mamie: 0.34, mael: 0.16, silence: 0.2 };

export function perso(nom: Nom, p: V3, ry: number, pose: Pose, face: Face, o: Opt = {}): ActeurM {
  const { plus, ech, style, id, gris: k = 0, habit, braises, chapeau: ch, doigt, doigtG, tinte, bol, eclairs: ec, ...reste } = o, B: Style = { ...STYLES[nom], ...style } as Style, e = ech ?? ECH[nom];
  const g: Teinte = (c, h) => (k > 0.005 ? gris(c, lisse((borne(k) * 1.35 - (1 - h)) / 0.35)) : c), v = (c: string | undefined, h: number) => (c === undefined ? undefined : g(c, h));
  const st: Style = { ...B, peau: g(B.peau, 0.9), poil: g(B.poil, 1), iris: v(B.iris, 0.95), haut: g(B.haut, 0.6), c2: v(B.c2, 0.6), c3: v(B.c3, 0.8), bas: g(B.bas, 0.3), pied: g(B.pied, 0.05), semelle: v(B.semelle, 0) };
  const traits = nom === "mamie" ? (["cils", "rides"] as const) : nom === "elma" ? (["joues"] as const) : nom === "iris" ? (["cils"] as const) : nom === "minuit" ? (["cernes"] as const) : [];
  const a = acteur(id ?? nom, p, ry, e, pose, st, { ...face, traits: [...(face.traits ?? []), ...traits] }, { ...reste, plus: (L, sq, T) => { PIECES[nom](L, sq, T, g, { habit, braises, chapeau: ch, doigt, doigtG, tinte, bol, eclairs: ec }); plus?.(L, sq, T); } });
  return rehausse(a, ((nom === "minuit" && ch === false ? 0.05 : HAUT[nom]) ?? 0.06) * e);
}
/** Ce qui dépasse au-dessus du crâne (chapeau, chignon, mèches) : le prénom passe au-dessus. */
export const surTete = (nom: Nom, sansChapeau = false): number => (nom === "minuit" && sansChapeau ? 0.05 : HAUT[nom] ?? 0.06) * ECH[nom];
