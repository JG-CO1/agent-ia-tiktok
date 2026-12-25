/**
 * LONGUEMER — le socle commun aux six lieux. PUR. Comment appeler :
 *  1. Personnage : `perso("garcon", p, ry, pose, FACE.doux, { ouv, plus, figurant, etat })` → ActeurM. Noms : garcon (12 ans), petit (5 ans), mere, pere (avant), pere7 (sept ans
 *     après), glacier, perle, lou, facteur. Taille : `ECH[nom]`. Point d'un corps : `ou(acteur, "tete" | "mainG" | "mainD" | "joueG" | "joueD")`.
 *  2. Face à la mer = `FACE_MER` (ry = π). Marcher en arrière, pieds posés : `aReculons([[x0,z0],[x1,z1]], t0, v)` puis `recule(j, T, ech, sol)` ; en avant : `trajet` + `suit`.
 *  3. Foule : `habitant(id, i, p, ry, pose, face)` = vrai figurant (14 tenues) ; `passants(L, [...], T)` = silhouettes légères, par centaines, à mettre dans `effets`.
 *  4. La mer : `mer(T, { gels: [[t0, t1]] })`, `surface(M)`, `lame({...})`, `suspendues(...)` : tout est dans `mer.ts` ; un lieu l'affiche par `eaux(d, T, ou)`.
 *  5. La lampe : `troisCoups(T, t0)` = 0..1 (LE rythme du film, durée `D_COUPS`) ; `lampePoche(L, M, on)` (le garçon), `lampeTempete(L, M, on)` (papa), couleur `LAMPE`, `halo(L, p, cam, r, k)`.
 *  6. Objets : `echarpeCou(L, sq, T)`, `echarpeTenue(L, a, b, T)`, `echarpePliee(L, p, ry)` · `tasse3(L, p, i, T, cam, fume)` · `oeil(L, p, taille, r, M)` · `retroviseur(L, sq)`.
 *  7. Décor : `ville(cle, (p) => garder?)` (la ville du Short, sans la dune, sans les façades que `garde` refuse), `villeSoir()`, `plage(L)` (sable solide), `maisonDos(L, p, spec)` (façade vers la mer, dos AVEUGLE), `dune()` (chap. 5 et 6 seulement).
 *  8. Lumières de base : `HEURE.laiteux | or | gris | nuitNoire | bleue | lampions | aube` (type Eclairage), à étaler avec `{ ...HEURE.or, … }` ; un chapitre = une couleur (régie).
 *  9. Chapitres 1 à 4 : jamais la dune ni la cabane à l'image. Personne ne regarde la ville : on parle côte à côte, on tend par-dessus l'épaule, on rentre à reculons.
 */
import { maison, nuance, repere, vapeur, type SpecMaison } from "../atelier/decors";
import { bx, cy, liste, pq, sp, tube, type Fam, type ListeO } from "../atelier/dessin";
import { ECLAIRAGES, type Eclairage } from "../atelier/Scene";
import { F, acteur, paume, type ActeurM, type Face, type Style } from "../atelier/persos";
import { PI, alea, borne, lisse, mel, pt, tr, type M4, type Pose, type V3 } from "../fleurs/poses";
import type { Trait } from "../rires/histoire";
import { suit, squelette, trajet, type Marche, type P2, type Trajet } from "../physique/mouvement";
import * as D from "../plage/decors";
import type { Liste } from "../projection/objets";
import { FACE_MER, ySable } from "./monde";
import { texHalo, texOeil } from "./toile";

export * from "./mer";
export * from "./monde";
export { F, acteur, paume, type ActeurM, type Face, type Style };
type Sq = ReturnType<typeof squelette>;
type Plus = NonNullable<ActeurM["plus"]>;

// ------------------------------------------------------------------ Couleurs du film
export const LAMPE = "#FFC24A";
export const ROUGE_ECHARPE = "#C2452F";
export const CREME = "#F4ECD8";
export const SABLE = "#E4CFA2";
/** Les trois tasses : maman, papa, le garçon. */
export const TASSES = ["#3E6E9A", "#F2C21E", "#C2452F"] as const;

// ------------------------------------------------------------------ Les personnages (allure du Short)
const GARCON: Style = { peau: "#EBC29E", poil: "#4A2A16", iris: "#5A3A22", coupe: "petard", tenue: "tshirt", haut: "#F2C21E", c2: "#D8A812", bas: "#2D5DA8", court: true, pied: "#F2F2F0", semelle: "#D8343A" };
const MERE: Style = { peau: "#E8C2A2", poil: "#3A2418", iris: "#4A3424", coupe: "chignon", tenue: "robe", haut: "#F2EEE6", jupe: "#1E2A4C", c2: "#1E2A4C", c3: "#1E2A4C", bas: "#1E2A4C", pied: "#2A2230", mhaut: "laine" };
const PERE: Style = { peau: "#D9A880", poil: "#3A2416", iris: "#3E5A6A", coupe: "court", tenue: "pull", haut: "#F2F0EA", c2: "#22305C", c3: "#C8282E", bas: "#4A5868", pied: "#2A2420", acc: ["bonnet"], carrure: 1.06 };
export const STYLES = {
  garcon: GARCON,
  petit: GARCON,
  mere: MERE,
  pere: PERE,
  pere7: { ...PERE, poil: "#EEEAE4", c3: "#B0645C", haut: "#E6E2D8", c2: "#3A4668", bas: "#5A6470" } as Style,
  glacier: { peau: "#E2B48C", poil: "#2A1A10", coupe: "court", tenue: "tablier", haut: "#F6F4EE", c2: "#F2A0B8", bas: "#3A3A44", pied: "#2A2A2A", carrure: 1.1 } as Style,
  perle: { peau: "#E6C4AA", poil: "#EDEBEA", iris: "#5A7A8A", coupe: "chignon", tenue: "robe", haut: "#8A7AB0", jupe: "#5A4A80", c2: "#5A4A80", c3: "#5A4A80", bas: "#5A4A80", pied: "#3A2A3A", mhaut: "laine", acc: ["lunettes"] } as Style,
  lou: { peau: "#C98E66", poil: "#2A1812", iris: "#3A2414", coupe: "tresses", tenue: "salopette", haut: "#F6F2E8", c2: "#E8E0D0", c3: "#F2C21E", bas: "#F0705A", pied: "#F2C21E", semelle: "#D8A812" } as Style,
  facteur: { peau: "#DDB08C", poil: "#8A4A24", coupe: "court", tenue: "chemise", haut: "#8FB8E0", c2: "#2E5A9A", c3: "#2E5A9A", bas: "#2E4A7A", pied: "#2A2A30", acc: ["casquette"] } as Style,
} satisfies Record<string, Style>;
export type Nom = keyof typeof STYLES;
export const ECH: Record<Nom, number> = { garcon: 0.8, petit: 0.56, mere: 0.97, pere: 1.04, pere7: 1.04, glacier: 1.02, perle: 0.86, lou: 0.79, facteur: 0.98 };
const TRAITS: Partial<Record<Nom, Trait[]>> = { garcon: ["taches"], petit: ["joues"], mere: ["cils"], pere7: ["rides", "barbe"], glacier: ["moustache"], perle: ["rides"], lou: ["cils", "joues"] };
/** Visages de base (yeux, sourcils, bouche, regard). */
export const FACE = {
  calme: F("normal", "plat", "ferme"), doux: F("normal", "doux", "doux"), sourit: F("joie", "doux", "sourire"), rit: F("joie", "haut", "rire"), loin: F("haut", "plat", "ferme", [0, -0.2]), inquiet: F("normal", "inquiet", "ferme"),
  peur: F("grand", "inquiet", "o"), crie: F("grand", "inquiet", "o", [0, 0]), triste: F("bas", "triste", "triste"), ferme: F("ferme", "doux", "doux"), secret: F("grand", "haut", "pince"), etonne: F("grand", "haut", "o"),
} satisfies Record<string, Face>;

/** Rayures marines du pull de papa (le pull de l'atelier garde sa couleur `c3` pour le bonnet). */
const rayures = (L: ListeO, sq: Sq, w: number, c: string, fond: string): void => {
  bx(L, [0, 0.51, 0], [0.957 * w, 0.31, 0.537 * w], fond, "laine", undefined, sq.torse, undefined, false); // couvre les bandes rouges de l'atelier
  for (const y of [0.16, 0.32, 0.48, 0.64, 0.8]) bx(L, [0, y, 0], [0.966 * w, 0.075, 0.546 * w], c, "laine", undefined, sq.torse, undefined, false);
  for (const b of [sq.brasG, sq.brasD]) for (const y of [-0.06, -0.24]) bx(L, [0, y, 0], [0.435, 0.07, 0.455], c, "laine", undefined, b, undefined, false);
};
/** Pièces propres à chaque personnage. */
const PIECES: Partial<Record<Nom, Plus>> = {
  pere: (L, sq) => rayures(L, sq, 1.06, "#22305C", "#F2F0EA"),
  pere7: (L, sq) => rayures(L, sq, 1.06, "#3A4668", "#E6E2D8"),
  glacier: (L, sq) => { bx(L, [0, 0.93, 0], [0.86, 0.17, 0.74], "#FFFFFF", "tissu", undefined, sq.tete, undefined, false); bx(L, [0, 0.86, 0], [0.9, 0.06, 0.78], "#F2A0B8", "tissu", undefined, sq.tete, undefined, false); },
  perle: (L, sq) => { // châle croisé, frange
    const c = "#C98A3A";
    bx(L, [0, 0.8, -0.03], [1.14, 0.42, 0.66], c, "laine", undefined, sq.torse, undefined, false);
    for (const s of [-1, 1]) { bx(L, [s * 0.2, 0.5, 0.29], [0.3, 0.56, 0.07], c, "laine", [0, 0, s * 0.5], sq.torse, undefined, false); for (let i = 0; i < 4; i++) bx(L, [s * 0.56, 0.54 - 0.02 * i, -0.24 + i * 0.14], [0.05, 0.16, 0.05], nuance(c, 0.86), "laine", undefined, sq.torse, undefined, false); }
    bx(L, [0, 0.34, -0.33], [0.7, 0.44, 0.06], c, "laine", [0, 0, 0.785], sq.torse, undefined, false);
  },
  lou: (L, sq) => { for (const g of [sq.genouG, sq.genouD]) { bx(L, [0, -0.2, 0], [0.45, 0.3, 0.46], "#F2C21E", "lisse", undefined, g, undefined, false); bx(L, [0, -0.06, 0], [0.48, 0.06, 0.49], "#D8A812", "lisse", undefined, g, undefined, false); } },
  facteur: (L, sq) => { // sacoche en bandoulière, lettres
    bx(L, [0, 0.52, 0], [0.13, 1.18, 0.58], "#7A4A2A", "cuir", [0, 0, 0.62], sq.torse, undefined, false);
    bx(L, [0.6, 0.02, 0.02], [0.2, 0.5, 0.62], "#8A5632", "cuir", undefined, sq.torse, undefined, false); bx(L, [0.71, 0.14, 0.02], [0.05, 0.28, 0.66], "#6E4222", "cuir", undefined, sq.torse, undefined, false);
    for (let i = 0; i < 3; i++) bx(L, [0.57 + 0.03 * i, 0.32, -0.16 + 0.15 * i], [0.04, 0.24, 0.22], ["#FFFFFF", "#F4E8C8", "#D8E8F4"][i], "papier", [0.1 * (i - 1), 0, 0], sq.torse, undefined, false);
  },
};
/** Un personnage du film. `face` : un visage de `FACE` ou `F(…)` ; ses traits (moustache, rides…) sont ajoutés tout seuls. */
export function perso(nom: Nom, p: V3, ry: number, pose: Pose, face: Face, o: Partial<ActeurM> & { rx?: number; ech?: number; style?: Partial<Style> } = {}): ActeurM {
  const { plus, ech, style, id, ...r } = o, pieces = PIECES[nom], tr0 = TRAITS[nom] ?? [];
  return acteur(id ?? nom, p, ry, ech ?? ECH[nom], pose, style ? { ...STYLES[nom], ...style } : STYLES[nom], { ...face, traits: [...new Set([...(face.traits ?? []), ...tr0])] }, { ...r, plus: pieces || plus ? (L, sq, T) => { pieces?.(L, sq, T); plus?.(L, sq, T); } : undefined });
}
/** Point du corps, en monde. */
export function ou(a: ActeurM, quoi: "tete" | "mainG" | "mainD" | "joueG" | "joueD" | "torse"): V3 {
  const sq = a.sq as Sq;
  return quoi === "tete" ? pt(sq.tete, [0, 0.4, 0]) : quoi === "joueG" ? pt(sq.tete, [0.3, 0.3, 0.5]) : quoi === "joueD" ? pt(sq.tete, [-0.3, 0.3, 0.5]) : quoi === "torse" ? pt(sq.torse, [0, 0.55, 0]) : pt(paume(sq, quoi === "mainG" ? "g" : "d"), [0, 0, 0]);
}

// ------------------------------------------------------------------ Marcher en arrière (pieds posés)
/** Trajet à reculons de `pts[0]` à `pts[n]` : le corps regarde toujours d'où il vient (la mer, si on remonte vers la ville). */
export type Recul = { j: Trajet; t0: number; t1: number };
export function aReculons(pts: P2[], t0: number, v = 1.5): Recul { const j = trajet([...pts].reverse(), 0, v); return { j, t0, t1: t0 + j.t1 }; }
export function recule(r: Recul, T: number, ech = 1, sol: (x: number, z: number) => number = () => 0, o: Parameters<typeof suit>[4] = {}): Marche {
  const m = suit(r.j, r.j.t1 - (T - r.t0), ech, sol, o);
  if (!m.enMarche || o.haut?.torse !== undefined) return m;
  return { ...m, pose: { ...m.pose, tete: o.haut?.tete ?? [0.35 * Math.sin(T * 1.1 + (o.g ?? 0)), 0.05, 0] } };
}

// ------------------------------------------------------------------ La foule de la ville
const H = (peau: string, poil: string, coupe: Style["coupe"], tenue: Style["tenue"], haut: string, bas: string, o: Partial<Style> = {}): Style => ({ peau, poil, coupe, tenue, haut, bas, pied: "#3A3230", ...o });
/** Quatorze habitants (les dix du Short, dans le même ordre, plus quatre). */
export const HABITS: Style[] = [
  H("#EBC29E", "#3A2416", "court", "tshirt", "#8EC3E6", "#3A4A6A", { court: false }), H("#D9A880", "#5A3420", "long", "robe", "#F08A6A", "#F08A6A", { acc: ["chapeau"], c3: "#F2DDA4", c2: "#F8E8C8" }),
  H("#C98E66", "#2A1812", "degrade", "chemise", "#5EA86A", "#C8B48A", { acc: ["casquette"], c3: "#3E7A4A" }), H("#F0CDB0", "#C88A3A", "queue", "tshirt", "#E8463A", "#2D5DA8", { court: true, c3: "#F4F2EC" }),
  H("#E6C4AA", "#E4E0DC", "chignon", "robe", "#B8A8D8", "#B8A8D8", { acc: ["lunettes"], c2: "#8A7AB0" }), H("#8A5A3E", "#1A1210", "afro", "pull", "#F4F2EC", "#4A5868"),
  H("#EBC29E", "#8A4A24", "carre", "hoodie", "#F0903A", "#3A4A6A"), H("#C98E66", "#2A1812", "tresses", "robe", "#F6D84A", "#F6D84A", { c3: "#E0506A", c2: "#FFF4C8" }),
  H("#E2B48C", "#D8D4CE", "couronne", "costume", "#D8C8A0", "#A8966E", { acc: ["chapeau"], c3: "#C8B48A", c2: "#6A5A42" }), H("#D9A880", "#3A2418", "boucles", "robe", "#3ABAB0", "#3ABAB0", { c2: "#E8F8F4" }),
  H("#6E4630", "#14100E", "court", "chemise", "#F2C6BA", "#5A6A8A"), H("#F0CDB0", "#D8B04A", "couettes", "salopette", "#F4F2EC", "#5A8AC8", { c3: "#E0506A", court: false }),
  H("#E2B48C", "#4A3424", "meche", "veste", "#6A7AA8", "#3A3A44", { c2: "#C8CCD8" }), H("#8A5A3E", "#2A1A14", "queue", "tablier", "#CFE3D0", "#4A5868", { c2: "#F4F2EC", c3: "#F2C21E" }),
];
/** Un habitant, vrai personnage (figurant). `i` choisit la tenue ; un enfant : `ech` 0,6 à 0,75. */
export const habitant = (id: string, i: number, p: V3, ry: number, pose: Pose, face: Face, o: Partial<ActeurM> & { rx?: number; ech?: number } = {}): ActeurM => {
  const { ech, ...r } = o;
  return acteur(id, p, ry, ech ?? 0.93 + 0.12 * alea(i * 5 + 2), pose, HABITS[((i % 14) + 14) % 14], face, { figurant: true, ...r });
};
/** Silhouette légère. `phase` = pas (rad) s'il marche ; `bras` : bas, tete (mains sur la tête), lampion (bras levé, lampion au bout), salut. */
export type Passant = { p: V3; ry: number; i: number; ech?: number; phase?: number; amp?: number; bras?: "bas" | "tete" | "lampion" | "salut"; penche?: number; g?: number };
/** Des dizaines ou des centaines de gens, en 14 pièces instanciées chacun, à dessiner dans `effets` (non contrôlés par la physique : pas au premier plan). */
export function passants(L: ListeO, gens: Passant[], T: number, o: { visage?: boolean; lampion?: number } = {}): void {
  const C = ["#E0506A", "#F2C21E", "#4AB8C8", "#F0903A", "#8AC86A"];
  gens.forEach((q, n) => {
    const st = HABITS[((q.i % 14) + 14) % 14], e = q.ech ?? 0.95, g = q.g ?? n * 1.7, ph = q.phase, a = ph === undefined ? 0 : 0.5 * (q.amp ?? 1), sw = ph === undefined ? 0 : Math.sin(ph), bal = Math.sin(T * 0.9 + g) * 0.025;
    const M = tr(null, [q.p[0], q.p[1] + (ph === undefined ? 0 : 0.04 * Math.abs(Math.cos(ph)) * e), q.p[2]], [q.penche ?? 0, q.ry, bal], e, "YXZ");
    const B = (p: V3, s: V3, c: string, k: Fam = "tissu", r?: V3, m: M4 = M) => bx(L, p, s, c, k, r, m, undefined, false);
    const robe = st.tenue === "robe", bas = robe ? st.peau : st.bas;
    for (const s of [-1, 1]) { const J = tr(M, [s * 0.23, 0.95, 0], [s * sw * a, 0, 0]); B([0, -0.42, 0], [0.4, 0.86, 0.42], bas, robe ? "peau" : "tissu", undefined, J); B([0, -0.88, 0.06], [0.44, 0.14, 0.62], st.pied, "cuir", undefined, J); }
    if (robe) B([0, 0.76, 0], [1.08, 0.62, 0.68], st.jupe ?? st.haut);
    B([0, 1.44, 0], [0.94, 1.02, 0.52], st.haut);
    const br = q.bras ?? "bas";
    for (const s of [-1, 1]) {
      const haut = br === "tete" || (s < 0 && (br === "lampion" || br === "salut")), rx = br === "tete" ? -2.75 + 0.1 * Math.sin(T * 7 + g) : haut ? (br === "salut" ? -2.5 : -1.9) : -s * sw * a * 0.8, rz = br === "tete" ? s * 0.42 : s * 0.07 + (br === "salut" && s < 0 ? -0.3 - 0.25 * Math.sin(T * 8 + g) : 0);
      const E = tr(M, [s * 0.68, 1.84, 0], [rx, 0, rz]);
      B([0, -0.24, 0], [0.38, 0.6, 0.4], st.haut, "tissu", undefined, E); B([0, -0.64, 0], [0.31, 0.34, 0.33], st.peau, "peau", undefined, E);
      if (br === "lampion" && s < 0) lampion(L, pt(E, [0, -1.0, 0.2]), 0.42 * e, C[(q.i + n) % 5], o.lampion ?? 1, T, g);
    }
    const Te = tr(M, [0, 1.99, 0], [0.04 * Math.sin(T * 0.7 + g), 0.12 * Math.sin(T * 0.5 + g), 0]);
    B([0, 0.4, 0], [0.8, 0.8, 0.8], st.peau, "peau", undefined, Te); B([0, 0.82, -0.03], [0.9, 0.22, 0.9], st.poil, "mat", undefined, Te); B([0, 0.5, -0.4], [0.88, st.coupe === "long" || st.coupe === "carre" ? 0.9 : 0.55, 0.14], st.poil, "mat", undefined, Te);
    if (st.acc?.includes("chapeau")) B([0, 0.93, 0], [1.24, 0.08, 1.24], st.c3 ?? "#D8C8A0", "tissu", undefined, Te);
    if (o.visage) { for (const s of [-1, 1]) B([s * 0.18, 0.46, 0.405], [0.1, 0.15, 0.02], "#2A1E22", "mat", undefined, Te); B([0, 0.2, 0.405], [br === "tete" ? 0.24 : 0.2, br === "tete" ? 0.24 : 0.05, 0.02], "#6A2A2A", "mat", undefined, Te); }
  });
}
/** Lampion de papier suspendu en `p` (son anse), lumière `k` 0..1. */
export function lampion(L: ListeO, p: V3, t: number, c: string, k: number, T: number, g = 0): void {
  const M = tr(null, p, [0.12 * Math.sin(T * 1.7 + g), g, 0.14 * Math.sin(T * 1.3 + g * 2)]);
  cy(L, [0, -0.28 * t, 0], [0.05 * t, 0.56 * t, 0.05 * t], "#3A3230", "mat", undefined, M, undefined, false);
  sp(L, [0, -1.05 * t, 0], [1.1 * t, 1.05 * t, 1.1 * t], c, k > 0.03 ? "lum" : "papier", undefined, M, 0.35 + 1.05 * k);
  for (const y of [-0.55, -1.56]) cy(L, [0, y * t, 0], [0.5 * t, 0.1 * t, 0.5 * t], "#3A3230", "mat", undefined, M, undefined, false);
}

// ------------------------------------------------------------------ La lampe et ses trois coups
/** Rythme unique du film : trois coups, un toutes les 0,62 s. */
const PAS_COUP = 0.62;
/** Durée totale du signal. */
export const D_COUPS = 3 * PAS_COUP;
/** Lumière 0..1 du signal commencé à `t0` : un, deux, trois. Le même partout (lampe de papa, lampe de poche, flaque, joue du garçon). */
export function troisCoups(T: number, t0: number): number {
  const u = T - t0; if (u < 0 || u >= D_COUPS) return 0;
  const v = u % PAS_COUP; return lisse(v / 0.06) * (1 - lisse((v - 0.3) / 0.16));
}
/** Halo doux tourné vers la caméra (rayon `r`, force `k`). */
export function halo(L: ListeO, p: V3, cam: V3, r: number, k: number): void {
  if (k < 0.02) return;
  const dx = cam[0] - p[0], dy = cam[1] - p[1], dz = cam[2] - p[2];
  pq(L, p, [2 * r, 2 * r], texHalo(), { r: [-Math.atan2(dy, Math.hypot(dx, dz)), Math.atan2(dx, dz), 0], additif: true, alpha: true, brut: Math.round(20 * k) / 20 });
}
/** La vieille lampe de poche du garçon, dans la main (`M` = `paume(sq, "d")`), faisceau vers +z du repère. */
export function lampePoche(L: ListeO, M: M4, on: number): void {
  cy(L, [0, 0, 0.06], [0.15, 0.5, 0.15], "#8A9098", "metal", [PI / 2, 0, 0], M, undefined, false); cy(L, [0, 0, -0.1], [0.17, 0.12, 0.17], "#C2452F", "lisse", [PI / 2, 0, 0], M, undefined, false);
  cy(L, [0, 0, 0.36], [0.27, 0.16, 0.27], "#A8AEB4", "metal", [PI / 2, 0, 0], M, undefined, false); bx(L, [0, 0.085, 0.08], [0.06, 0.03, 0.1], "#2A2A2E", "mat", undefined, M, undefined, false);
  cy(L, [0, 0, 0.445], [0.23, 0.02, 0.23], on > 0.03 ? LAMPE : "#B8B4A0", on > 0.03 ? "lum" : "lisse", [PI / 2, 0, 0], M, 0.5 + 2.6 * on, false);
}
/** La lampe-tempête de papa, pendue à la main (`M` = `paume(sq, "d")`) ou posée (repère à 0,55 au-dessus du support). */
export function lampeTempete(L: ListeO, M: M4, on: number): void {
  bx(L, [0, 0.0, 0], [0.04, 0.2, 0.04], "#2A2A2A", "metal", undefined, M, undefined, false);
  for (const [y, d, h] of [[-0.12, 0.32, 0.08], [-0.55, 0.36, 0.1]]) cy(L, [0, y, 0], [d, h, d], "#4A4038", "metal", undefined, M, undefined, false);
  cy(L, [0, -0.33, 0], [0.24, 0.35, 0.24], on > 0.03 ? LAMPE : "#8A8A80", on > 0.03 ? "lum" : "verre", undefined, M, 0.6 + 2.0 * on, false);
  for (const a of [0, 1.57, 3.14, 4.71]) bx(L, [Math.sin(a) * 0.15, -0.33, Math.cos(a) * 0.15], [0.03, 0.38, 0.03], "#4A4038", "metal", undefined, M, undefined, false);
}

// ------------------------------------------------------------------ L'écharpe de papa (rouge brique, deux bandes crème à chaque bout)
const pan = (L: ListeO, M: M4, l: number, larg: number, T: number, g: number, vent: number): void => { // pan qui pend, en maillons
  const n = 6; let R = M;
  for (let i = 0; i < n; i++) { R = tr(R, [0, i ? -l / n : 0, 0], [vent * (0.12 + 0.1 * Math.sin(T * 3.1 + g - i * 0.8)), 0, 0.05 * Math.sin(T * 2.3 + g + i)]); bx(L, [0, -l / n / 2, 0], [larg, l / n + 0.03, 0.07], i === n - 2 ? CREME : ROUGE_ECHARPE, "laine", undefined, R, undefined, false); if (i === n - 1) for (let k = 0; k < 4; k++) bx(L, [(-0.36 + 0.24 * k) * larg, -l / n - 0.05, 0], [0.045, 0.12, 0.045], CREME, "laine", undefined, R, undefined, false); }
};
/** Au cou de quelqu'un (`sq` = son squelette) ; `vent` 0..1. */
export function echarpeCou(L: ListeO, sq: Sq, T: number, vent = 0.4): void {
  bx(L, [0, 1.0, 0], [0.76, 0.24, 0.72], ROUGE_ECHARPE, "laine", undefined, sq.torse, undefined, false); bx(L, [0, 0.93, 0.02], [0.8, 0.07, 0.76], nuance(ROUGE_ECHARPE, 0.85), "laine", undefined, sq.torse, undefined, false);
  pan(L, tr(sq.torse, [0.2, 0.96, 0.36], [-0.05, 0, 0.07]), 0.85, 0.24, T, 0, 0.3 * vent); pan(L, tr(sq.torse, [-0.22, 0.96, -0.37], [0.1, 0, -0.06]), 0.7, 0.24, T, 2, -vent);
}
/** Tenue entre deux points (deux mains), le milieu pend. */
export function echarpeTenue(L: ListeO, a: V3, b: V3, T: number, creux = 0.25): void {
  const n = 8, P = (u: number): V3 => [mel(a[0], b[0], u), mel(a[1], b[1], u) - creux * 4 * u * (1 - u) + 0.012 * Math.sin(T * 2 + u * 9), mel(a[2], b[2], u)];
  for (let i = 0; i < n; i++) { const p = P(i / n), q = P((i + 1) / n), l = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]); bx(L, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], [0.07, 0.24, l + 0.03], i === 1 || i === n - 2 ? CREME : ROUGE_ECHARPE, "laine", [-Math.asin(borne((q[1] - p[1]) / Math.max(1e-4, l), -1, 1)), Math.atan2(q[0] - p[0], q[2] - p[2]), 0], null, undefined, false); }
  for (const [p, g] of [[a, 0], [b, 3]] as Array<[V3, number]>) pan(L, tr(null, p, [0, Math.atan2(b[0] - a[0], b[2] - a[2]) + PI / 2, 0]), 0.55, 0.22, T, g, 0.4);
}
/** Pliée, posée (oubliée sur le ponton, sur une chaise). */
export function echarpePliee(L: ListeO, p: V3, ry = 0): void {
  const M = tr(null, p, [0, ry, 0]);
  for (let i = 0; i < 3; i++) bx(L, [0.02 * i, 0.05 + 0.085 * i, 0], [0.7 - 0.03 * i, 0.09, 0.42], i === 1 ? nuance(ROUGE_ECHARPE, 0.88) : ROUGE_ECHARPE, "laine", [0, 0.06 * (i - 1), 0], M, undefined, false);
  bx(L, [0.22, 0.262, 0], [0.09, 0.02, 0.43], CREME, "laine", [0, 0.06, 0], M, undefined, false); bx(L, [-0.42, 0.04, 0.1], [0.3, 0.06, 0.22], ROUGE_ECHARPE, "laine", [0, 0.5, 0], M, undefined, false);
}

// ------------------------------------------------------------------ Tasses, œil peint, rétroviseur
/** Une des trois tasses (0 maman, 1 papa, 2 le garçon) posée en `p` ; `fume` 0..1 = vapeur. */
export function tasse3(L: ListeO, p: V3, i: 0 | 1 | 2, T: number, cam: V3, fume = 1, M: M4 | null = null): void {
  const c = TASSES[i];
  cy(L, [p[0], p[1] + 0.13, p[2]], [0.26, 0.26, 0.26], c, "lisse", undefined, M, undefined, false); cy(L, [p[0], p[1] + 0.262, p[2]], [0.21, 0.012, 0.21], "#5A3420", "lisse", undefined, M, undefined, false); cy(L, [p[0], p[1] + 0.2, p[2]], [0.268, 0.035, 0.268], CREME, "lisse", undefined, M, undefined, false);
  for (const [y, h, x] of [[0.2, 0.04, 0.17], [0.06, 0.04, 0.17], [0.13, 0.18, 0.21]]) bx(L, [p[0] + x, p[1] + y, p[2]], [y === 0.13 ? 0.04 : 0.1, h, 0.05], c, "lisse", undefined, M, undefined, false);
  if (fume > 0.03) vapeur(L, M ? pt(M, [p[0], p[1] + 0.3, p[2]]) : [p[0], p[1] + 0.3, p[2]], T, cam, { n: 4, h: 0.75, r: 0.24, force: 0.42 * fume });
}
/** L'œil peint, plaque transparente vers +z du repère. Sur la proue et sur la planche de la cabane : le gros (`taille` 0,62), à côté du petit (0,4). */
export const oeil = (L: ListeO, p: V3, taille: number, r?: V3, M: M4 | null = null): void => pq(L, p, [taille, taille], texOeil(), { r, M, alpha: true, rug: 0.7 });
/** Rétroviseur au poignet GAUCHE (`sq` de l'acteur, dans `plus`) : bracelet, tige, coque ronde, miroir tourné vers le visage. */
export function retroviseur(L: ListeO, sq: Sq, coque = "#C2452F"): M4 {
  bx(L, [0, -0.3, 0], [0.45, 0.09, 0.46], "#2A2A30", "cuir", undefined, sq.coudeG, undefined, false);
  const M = tr(sq.coudeG, [0, -0.3, 0.25], [-0.5, 0, 0]);
  cy(L, [0, 0.02, 0.05], [0.05, 0.14, 0.05], "#C8CCD4", "metal", [PI / 2, 0, 0], M, undefined, false);
  bx(L, [0, 0.03, 0.14], [0.44, 0.3, 0.06], coque, "lisse", undefined, M, undefined, false); bx(L, [0, 0.03, 0.174], [0.38, 0.24, 0.012], "#DCE6F0", "metal", undefined, M, undefined, false);
  return M;
}

// ------------------------------------------------------------------ Décor commun
const FAMILLE: Record<string, Fam> = { "#8A5A36": "bois", "#8A6A4A": "bois", "#5A3A2A": "bois", "#CDBFA6": "pave", "#B8AC96": "pierre", "#D8CCB4": "pierre", "#C8BBA2": "pierre", "#BEB098": "pierre", "#9A9084": "pave", "#5A6270": "tole", "#B4583A": "brique", "#6A5A52": "tole", "#4E5A6A": "tole", "#A8644A": "brique", "#B86A4A": "brique" };
const MURS = new Set(["#F4EEE2", "#F2DDA4", "#BFD8E8", "#F2C6BA", "#E6E2D2", "#CFE3D0", "#F0D2A0", "#D8CCE6", "#FAF6EC", "#E8B8A0", "#F6F4EE"]);
/** Listes du Short (matières simples) → listes de l'atelier (vraies matières ; les joints dessinés un à un sont ôtés, la matière « pave » les a déjà). `garde` : filtre sur le centre de chaque pièce. */
function convertir(S: Liste, garde?: (p: V3) => boolean): ListeO {
  const L = liste(), ok = (m: M4) => !garde || garde([m.elements[12], m.elements[13], m.elements[14]]);
  const k = (x: { c: string; k?: string }): Fam => (x.k && x.k !== "mat" ? (x.k as Fam) : FAMILLE[x.c] ?? (MURS.has(x.c) ? "platre" : "mat"));
  for (const x of S.b) if (x.c !== "#AFA28A" && ok(x.m)) L.b.push({ ...x, k: k(x), nom: undefined });
  for (const x of S.c) if (ok(x.m)) L.c.push({ ...x, k: k(x), nom: undefined });
  for (const x of S.p) if (ok(x.m)) L.p.push(x);
  return L;
}
const memo = new Map<string, ListeO>();
const garder = (cle: string, f: () => ListeO): ListeO => { let L = memo.get(cle); if (!L) memo.set(cle, (L = f())); return L; };
/** La ville du Short (front de mer, promenade, kiosque, cabanes, rochers), SANS la dune. `cle` + `garde` : version allégée (ex. ôter les façades derrière la caméra). */
export const ville = (cle = "tout", garde?: (p: V3) => boolean): ListeO => garder(`ville|${cle}`, () => convertir(D.ville(), garde));
/** Fenêtres allumées de la ville, le soir. */
export const villeSoir = (): ListeO => garder("soir", () => convertir(D.villeSoir()));
/** La dune, ses herbes, son sentier et la cabane (chapitres 5 et 6 seulement ; le sable vient avec `champs: () => ({ dune: true })`). */
export const dune = (): ListeO => garder("dune", () => convertir(D.dune()));
export const TETES_REVERBERES = D.TETES_REVERBERES;
/** Le sable, solide et en pente (y = 0,05·z), du large au mur de la promenade. À mettre dans le décor FIXE de tout lieu de plage. */
export function plage(L: ListeO, o: { x?: number; l?: number; c?: string } = {}): void {
  const a = Math.atan(0.05), l = o.l ?? 300, x = o.x ?? 0, bande = (z0: number, z1: number, dy: number, c: string, nom: string | false) => { const m = (z0 + z1) / 2, e = 1; bx(L, [x, ySable(m) + dy - (e / 2) * Math.cos(a), m + (e / 2) * Math.sin(a)], [l, e, (z1 - z0) / Math.cos(a)], c, "platre", [-a, 0, 0], null, undefined, nom); };
  bande(-46, 21.4, 0, o.c ?? SABLE, "sable"); bande(-20, 1.9, 0.004, "#A88C62", false);
}
/** Maison isolée, façade fleurie vers la mer (−z) au point `p` (milieu du bas de façade) ; les côtés et le dos sont des murs lisses, sans rien. */
export function maisonDos(L: ListeO, p: V3, s: SpecMaison & { fleurs?: string[]; ry?: number }): void {
  const { fleurs, ry, ...m } = s, M = repere(p, ry ?? FACE_MER);
  maison(L, M, { cheminee: false, ...m });
  const n = Math.max(2, Math.round(s.l / 2.3)), et = s.etages ?? Math.max(1, Math.floor(s.h / 3.3)), F0 = fleurs ?? ["#E0506A", "#F2C21E", "#F4F2EC"];
  for (let e = 0; e < et; e++) for (let i = 0; i < n; i++) {
    if (e === 0 && i === Math.floor(n / 2)) continue;
    const x = -s.l / 2 + (s.l * (i + 0.5)) / n, y = 1.9 + e * (s.h / et) - 0.74;
    bx(L, [x, y + 0.12, 0.24], [1.24, 0.22, 0.26], "#8A5A36", "bois", undefined, M, undefined, false);
    for (let k = 0; k < 9; k++) { const u = -0.52 + k * 0.13, h = 0.1 + 0.12 * alea(i * 9 + k + e * 31); bx(L, [x + u, y + 0.26 + h / 2, 0.24 + 0.08 * (alea(k + i) - 0.5)], [0.05, h, 0.05], "#4E8E3E", "herbe", undefined, M, undefined, false); sp(L, [x + u, y + 0.3 + h, 0.25 + 0.08 * (alea(k + i) - 0.5)], [0.15, 0.14, 0.15], F0[(k + i) % F0.length], "tissu", undefined, M); }
  }
}

// ------------------------------------------------------------------ Les heures du film (une couleur par chapitre)
const E = ECLAIRAGES;
/** Le soleil se couche sur la mer (−z) ; à l'aube du chapitre 6, il se lève DERRIÈRE la ville (+z). `sol` = direction de l'astre. */
export const HEURE: Record<"laiteux" | "or" | "gris" | "nuitNoire" | "bleue" | "lampions" | "aube", Eclairage> = {
  laiteux: { ...E.jour, ciel: { ...E.jour.ciel, zen: "#8FBCE0", mil: "#C2DCEC", hor: "#F2EEE4", sol: [-0.35, 0.72, -0.5], solC: "#FFF4DC", nuages: 0.75, halo: 0.2 }, envI: 0.42, hemi: ["#DCEAF6", "#D8C8AC", 0.9], soleil: { dir: [-0.42, 0.85, -0.3], c: "#FFF2DC", i: 1.9, ombre: 0.6 }, appoint: ["#FFF6EA", 0.24] },
  or: { ...E.soir, ciel: { ...E.soir.ciel, zen: "#6A8AC0", mil: "#F2C08A", hor: "#FFE0A0", sol: [-0.34, 0.2, -0.92], solC: "#FFC46A", nuages: 0.5, halo: 0.55, disque: 2 }, envI: 0.42, hemi: ["#FFE4C0", "#B08A6A", 0.8], soleil: { dir: [-0.42, 0.42, -0.62], c: "#FFC27A", i: 2.2, ombre: 0.65 }, appoint: ["#FFE2C0", 0.24] },
  gris: { ...E.gris, ciel: { ...E.gris.ciel, zen: "#7A8894", mil: "#A6B2BC", hor: "#CDD3D6" }, envI: 0.44, hemi: ["#CDD8E2", "#8E8C88", 1.0], soleil: { dir: [-0.3, 0.9, -0.3], c: "#E6ECF2", i: 1.1, ombre: 0.4 }, appoint: ["#EEF2FA", 0.2] },
  nuitNoire: { ...E.nuit, ciel: { ...E.nuit.ciel, zen: "#060A1C", mil: "#101A36", hor: "#1E2C4C", nuages: 0.7, nuit: 0.2 }, envI: 0.2, hemi: ["#46588E", "#1E2030", 0.46], soleil: { dir: [0.4, 0.8, -0.4], c: "#8CA0E0", i: 0.75, ombre: 0.55 }, appoint: ["#AFC0F4", 0.13] },
  bleue: { ...E.nuit, ciel: { ...E.nuit.ciel, zen: "#1E3A78", mil: "#4A74B4", hor: "#A8B4D0", sol: [-0.34, 0.08, -0.92], solC: "#F4B890", nuages: 0.45, nuit: 0.35, halo: 0.3 }, envI: 0.34, hemi: ["#8AA6DC", "#4A5270", 0.72], soleil: { dir: [-0.4, 0.6, -0.5], c: "#A8BCF0", i: 1.0, ombre: 0.5 }, appoint: ["#D8E0FF", 0.2] },
  lampions: { ...E.nuit, ciel: { ...E.nuit.ciel, zen: "#101A44", mil: "#26376E", hor: "#5A5A90", sol: [-0.34, 0.1, -0.92], solC: "#C890A0", nuages: 0.35, nuit: 0.9, halo: 0.2 }, envI: 0.28, hemi: ["#7A84C8", "#6A4A48", 0.62], soleil: { dir: [-0.4, 0.8, -0.35], c: "#9AAAF0", i: 0.8, ombre: 0.5 }, appoint: ["#FFD8B0", 0.2] },
  aube: { ...E.soir, ciel: { ...E.soir.ciel, zen: "#5A7AC0", mil: "#F0AEB4", hor: "#FFD8C0", sol: [0.2, 0.16, 0.96], solC: "#FFB890", nuages: 0.5, halo: 0.55, disque: 1.5 }, envI: 0.42, hemi: ["#FFD8D4", "#A88A8A", 0.82], soleil: { dir: [0.3, 0.45, 0.72], c: "#FFC0A0", i: 2.0, ombre: 0.6 }, appoint: ["#FFE4D8", 0.24] },
};
/** Un lieu vide dont le sol et le ciel existent déjà : pour commencer un décor. */
export function terre(L: ListeO, c = SABLE, l = 60, p = 40, y = 0): void { bx(L, [0, y - 0.5, 0], [l, 1, p], c, "platre", undefined, null, undefined, "sol"); }
void tube;
