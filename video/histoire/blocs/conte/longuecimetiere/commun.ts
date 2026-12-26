/**
 * LONGUECIMETIERE — le socle commun aux cinq lieux. PUR. Comment appeler :
 *  1. Personnage : `perso("moi", p, ry, pose, FACE.doux, { ouv, plus, figurant, etat, ech, id })` → ActeurM. Noms : moi (25 ans), petit (5 à 10 ans : `ech: ECH_AGE(7)`), maman, armand
 *     (`style: ARMAND_NU` = sans casquette), dame. Point d'un corps : `ou(acteur, "tete" | "mainG" | "mainD" | "joueG" | "joueD" | "torse")`. Main : `paume(sq, "d")`.
 *  2. Dos d'Armand : `voute(pose)`. Creuser : `creuse(u)` (u 0..1) avec `pelle(L, sq)` dans `plus`. À genoux : `aGenoux(T, k)`. Assis par terre : `parTerre(T)`.
 *  3. L'assemblée en noir : `deuil(id, i, p, ry, pose, face)` = vrai figurant (10 tenues) ; le village en couleurs : `habitant(id, i, …)` (12 tenues) ; `foule(L, [{p, ry, i, phase}], T, { noir })`
 *     = silhouettes légères par dizaines, dans `effets`. Le chat noir : `chat(L, p, ry, T, { assis })`.
 *  4. Le lieu : `cimetiere({ saison, fosses: ["maman"], maman, village })` dans `fixe` ; `cloches(L, T, { sauf })` dans `effets`. Géographie : `monde.ts` (FOSSES, TOMBE("mari"), BANC, PETITE…).
 *  5. UNE cloche qui sonne : `sonne(L, "maman", T, t0, t1, cam)` (balancement + onde dorée + l'onde qui se pose au sol). Mêmes instants pour le son : `frappes(t0, t1)`.
 *  6. La berceuse : `berceuse(t0)` = instants des 4 notes de maman (sol, la, si, ré), `reponse(t0)` = ceux de la petite cloche (do, si, la, sol) ; `sonne(…, { coups: berceuse(t0) })`.
 *     Sons déjà faits : `SFX("bronze-sol")` … voir `sons-communs.ts` (bronze-*, petite-*, boite-* pour la boîte à musique, frappe, terre-monte, terre-douce).
 *  7. La terre : `terre(L, "maman", k, T, remue, { cam })` dans `mobile` : 0 = ouverte, 1 = refermée. Le cercueil, toujours fermé : `cercueil(L, M, { couronne })`, `treteaux(L, p)`, `photo(L, M)`.
 *  8. Objets : `partGateau(L, M)`, `gateau(L, M, { parts, bougies, T })`, `petiteCuillere(L, M)`, `moufles(L, M, e, c)`, `moufleMain(L, sq, "g")`, `lampeTorche(L, M, on)` + `faisceau(…)`,
 *     `lanterne(L, M, on)`, `fleur(L, M, c, e)` (JAUNES = celles de la cuisine et de la petite tombe), `parapluie(L, M, ouvert)`, `brouette(L, M)`, `casquetteTenue(L, M)`, `cahier`…
 *  9. Lumières : `HEURE.orage | or | citron | beau | soir | nuit | lanterne | aube | hiver`, à étaler `{ ...HEURE.or, … }`. Une couleur par chapitre (régie).
 * 10. Pudeur : cercueil FERMÉ, aucun corps, aucun squelette. La petite tombe ne se voit JAMAIS avant le chapitre 4 (scène 4, mot 38). La tombe de maman n'existe pas aux chapitres 1 et 2 (`maman: false`).
 */
import { nuance } from "../atelier/decors";
import { bx, cy, liste, pq, sp, tube, type Fam, type ListeO } from "../atelier/dessin";
import type { LieuAtelier } from "../atelier/longue";
import { F, acteur, paume, type ActeurM, type Face, type Style } from "../atelier/persos";
import { ECLAIRAGES, type Eclairage } from "../atelier/Scene";
import { PI, alea, borne, debout, lisse, mel, mixM, mixP, pt, tr, type M4, type Mb, type Pose, type V3 } from "../fleurs/poses";
import { plante, squelette } from "../physique/mouvement";
import type { Trait } from "../rires/histoire";
import { BOIS, FER } from "./cimetiere";
import { RATIO_PHOTO, texHalo, texHaloOr, texPhoto } from "./toile";

export * from "./cimetiere";
export * from "./monde";
export { F, acteur, paume, type ActeurM, type Face, type Style };
/** Contrat d'un lieu : celui de l'atelier. */
export type LieuLC = LieuAtelier;
type Sq = ReturnType<typeof squelette>;
type Plus = NonNullable<ActeurM["plus"]>;

// ------------------------------------------------------------------ Couleurs
export const CITRON = "#F7DC4A", ECHARPE = "#C9CACE", MOUFLE = "#C8302E", CREME = "#F6F0E2";
/** Les fleurs jaunes de la cuisine, les mêmes que sur la petite tombe ; les fleurs blanches de l'enterrement. */
export const JAUNES = ["#F7DC4A", "#F4B83A"], BLANCHES = ["#FFFFFF", "#F6F2EA"];

// ------------------------------------------------------------------ Les personnages (allure du Short)
const MOI: Style = { peau: "#E9BE98", poil: "#6A4428", iris: "#5A3E26", coupe: "court", tenue: "manteau", haut: "#23232B", c2: "#3A3A46", c3: ECHARPE, bas: "#33333C", pied: "#1E1B20", semelle: "#3A363A", mhaut: "laine" };
export const STYLES = {
  moi: MOI,
  petit: { peau: "#E9BE98", poil: "#6A4428", iris: "#5A3E26", coupe: "court", tenue: "pull", haut: "#4E7FA8", c2: "#3E6A90", bas: "#6A5444", pied: "#8A4A2E", semelle: "#F2EEE6" } as Style,
  maman: { peau: "#EFC6A2", poil: "#8A5630", iris: "#4E7A4A", coupe: "chignon", tenue: "robe", haut: CITRON, jupe: CITRON, c2: "#F2C22E", c3: "#D8504A", bas: "#EFC6A2", pied: "#B4583A", semelle: "#5A3A2A" } as Style,
  armand: { peau: "#E2B48E", poil: "#F2F0EA", iris: "#5A7A8A", coupe: "couronne", tenue: "salopette", haut: "#4A7A46", c2: "#345A34", c3: "#6A5E52", bas: "#7A5636", pied: "#4A3626", semelle: "#2E241C", acc: ["casquette"], carrure: 1.08 } as Style,
  dame: { peau: "#EEC8A6", poil: "#C6C2BC", iris: "#5A6A8A", coupe: "chignon", tenue: "robe", haut: "#26262E", jupe: "#26262E", c2: "#3A3A46", c3: "#3A3A46", bas: "#26262E", pied: "#1E1C22", mhaut: "laine" } as Style,
} satisfies Record<string, Style>;
export type Nom = keyof typeof STYLES;
export const ECH: Record<Nom, number> = { moi: 1, petit: 0.66, maman: 0.97, armand: 0.99, dame: 0.9 };
/** Taille de l'enfant selon son âge (5 à 10 ans). */
export const ECH_AGE = (ans: number): number => mel(0.56, 0.78, borne((ans - 5) / 5));
/** Armand tête nue (sa casquette est dans ses mains : `casquetteTenue`). */
export const ARMAND_NU: Partial<Style> = { acc: [] };
const TRAITS: Partial<Record<Nom, Trait[]>> = { petit: ["joues", "taches"], maman: ["cils", "joues"], armand: ["rides"], dame: ["rides"] };
/** Visages de base (yeux, sourcils, bouche, regard). */
export const FACE = {
  calme: F("normal", "plat", "ferme"), doux: F("normal", "doux", "doux"), sourit: F("joie", "doux", "sourire"), rit: F("joie", "haut", "rire"), inquiet: F("normal", "inquiet", "ferme"), peur: F("grand", "inquiet", "o"), etonne: F("grand", "haut", "o"),
  triste: F("bas", "triste", "triste"), ferme: F("ferme", "doux", "ferme"), dort: F("ferme", "doux", "doux"), secret: F("normal", "haut", "pince"), ecoute: F("normal", "haut", "ferme"), agace: F("normal", "colere", "pince"), pleure: F("bas", "triste", "doux", [0, 0], [], 1), rireLarmes: F("joie", "haut", "rire", [0, 0], [], 1),
} satisfies Record<string, Face>;

const B = (L: ListeO, p: V3, s: V3, c: string, M: M4, k: Fam = "tissu", r?: V3) => bx(L, p, s, c, k, r, M, undefined, false);
/** Écharpe gris clair : tour de cou et deux pans qui bougent. `long` : l'enfant, elle traîne presque. */
function echarpe(L: ListeO, sq: Sq, T: number, long: number): void {
  B(L, [0, 1.0, 0], [0.78, 0.24, 0.72], ECHARPE, sq.torse, "laine"); B(L, [0, 0.92, 0.02], [0.82, 0.08, 0.76], nuance(ECHARPE, 0.86), sq.torse, "laine");
  for (const [x, l, g] of [[0.19, long, 0], [-0.16, long * 0.72, 2]]) { let R = tr(sq.torse, [x, 0.95, 0.36], [-0.04, 0, x * 0.3]); const n = 5; for (let i = 0; i < n; i++) { R = tr(R, [0, i ? -l / n : 0, 0], [0.05 + 0.05 * Math.sin(T * 2.3 + g - i * 0.7), 0, 0.03 * Math.sin(T * 1.7 + g + i)]); B(L, [0, -l / n / 2, 0], [0.24, l / n + 0.03, 0.075], i === n - 1 ? nuance(ECHARPE, 0.84) : ECHARPE, R, "laine"); } }
}
/** Cheveux en bataille du narrateur (les mêmes à cinq ans). */
const meches = (L: ListeO, H: M4, c: string): void => { ([[0.12, 0.98, 0.3, 0.3, 0.3, 0.5], [-0.2, 0.97, 0.22, 0.34, -0.2, -0.5], [0.3, 0.95, 0.0, 0.3, 0.1, -0.7], [-0.08, 1.0, -0.12, 0.36, 0.4, 0.3], [-0.32, 0.94, -0.16, 0.3, 0.2, 0.7], [0.16, 0.97, -0.3, 0.32, -0.3, 0.2], [0.02, 0.86, 0.44, 0.24, 0, 0.45]] as number[][]).forEach(([x, y, z, s, a, b], i) => B(L, [x, y, z], [s, 0.2, s * 0.8], i % 2 ? nuance(c, 1.18) : c, H, "mat", [a, 0.3, b])); };
/** Pièces propres à chaque personnage. */
const PIECES: Record<Nom, Plus> = {
  moi: (L, sq, T) => { echarpe(L, sq, T, 0.72); meches(L, sq.tete, MOI.poil); },
  petit: (L, sq, T) => { echarpe(L, sq, T, 1.25); meches(L, sq.tete, MOI.poil); },
  maman: (L, sq) => { // tablier blanc à poche ; tout en double, du même côté : deux barrettes, deux boutons
    B(L, [0, 0.44, 0.275], [0.66, 0.72, 0.04], CREME, sq.torse); for (const s of [-1, 1]) B(L, [s * 0.25, 0.88, 0], [0.09, 0.24, 0.57], CREME, sq.torse); B(L, [0, 0.12, 0], [0.99, 0.1, 0.58], nuance(CREME, 0.92), sq.torse);
    B(L, [0, -0.28, 0.37], [0.72, 0.46, 0.04], CREME, sq.bassin); B(L, [0, 0.3, 0.305], [0.36, 0.22, 0.03], nuance(CREME, 0.94), sq.torse);
    for (let i = 0; i < 2; i++) { B(L, [0.43, 0.7 - 0.15 * i, 0.22], [0.05, 0.09, 0.28], "#D8504A", sq.tete, "lisse"); sp(L, [0.36, 0.82 - 0.17 * i, 0.275], [0.12, 0.12, 0.06], "#D8504A", "lisse", undefined, sq.torse); }
    for (const [x, y, z] of [[0.4, 0.28, 0.33], [-0.4, 0.3, 0.33]]) B(L, [x, y, z], [0.07, 0.36, 0.08], "#8A5630", sq.tete, "mat", [0, 0, x * 0.3]); // deux mèches échappées du chignon
  },
  armand: (L, sq) => { // carreaux de la chemise, grosse moustache blanche, sourcils épais, mouchoir rouge dans la poche
    for (const b of [sq.brasG, sq.brasD]) for (const y of [0, -0.16, -0.32]) B(L, [0, y, 0], [0.435, 0.045, 0.455], "#2E5230", b); for (const b of [sq.coudeG, sq.coudeD]) for (const y of [-0.08, -0.22]) B(L, [0, y, 0], [0.415, 0.04, 0.425], "#2E5230", b);
    for (const s of [-1, 1]) { B(L, [s * 0.16, 0.19, 0.44], [0.3, 0.14, 0.13], "#F6F4EE", sq.tete, "laine", [0, 0, -s * 0.22]); B(L, [s * 0.31, 0.12, 0.43], [0.1, 0.15, 0.11], "#ECE8DE", sq.tete, "laine", [0, 0, -s * 0.5]); B(L, [s * 0.19, 0.63, 0.42], [0.24, 0.07, 0.07], "#F2EEE6", sq.tete, "laine", [0, 0, -s * 0.12]); }
    B(L, [0.12, 0.6, 0.32], [0.16, 0.1, 0.05], "#C2452F", sq.torse);
  },
  dame: (L, sq) => { // châle noir croisé, frange, broche dorée (le profil de son mari)
    const c = "#33333E"; B(L, [0, 0.8, -0.03], [1.16, 0.44, 0.66], c, sq.torse, "laine"); for (const s of [-1, 1]) { B(L, [s * 0.2, 0.5, 0.29], [0.3, 0.58, 0.07], c, sq.torse, "laine", [0, 0, s * 0.5]); for (let i = 0; i < 4; i++) B(L, [s * 0.57, 0.53, -0.24 + i * 0.15], [0.05, 0.17, 0.05], "#4A4A58", sq.torse, "laine"); }
    B(L, [0, 0.32, -0.33], [0.72, 0.46, 0.06], c, sq.torse, "laine", [0, 0, 0.785]); sp(L, [0, 0.72, 0.36], [0.16, 0.18, 0.06], "#D8B44A", "metal", undefined, sq.torse);
  },
};
/** Un personnage du film. `face` : un visage de `FACE` ou `F(…)` ; ses traits (rides, joues…) sont ajoutés tout seuls. */
export function perso(nom: Nom, p: V3, ry: number, pose: Pose, face: Face, o: Omit<Partial<ActeurM>, "style"> & { rx?: number; ech?: number; style?: Partial<Style> } = {}): ActeurM {
  const { plus, ech, style, id, ...r } = o;
  return acteur(id ?? nom, p, ry, ech ?? ECH[nom], pose, style ? { ...STYLES[nom], ...style } : STYLES[nom], { ...face, traits: [...new Set([...(face.traits ?? []), ...(TRAITS[nom] ?? [])])] }, { ...r, plus: (L, sq, T) => { PIECES[nom](L, sq, T); plus?.(L, sq, T); } });
}
/** Point du corps, en monde. */
export function ou(a: ActeurM, quoi: "tete" | "mainG" | "mainD" | "joueG" | "joueD" | "torse"): V3 {
  const sq = a.sq as Sq;
  return quoi === "tete" ? pt(sq.tete, [0, 0.4, 0]) : quoi === "joueG" ? pt(sq.tete, [0.3, 0.3, 0.5]) : quoi === "joueD" ? pt(sq.tete, [-0.3, 0.3, 0.5]) : quoi === "torse" ? pt(sq.torse, [0, 0.55, 0]) : pt(paume(sq, quoi === "mainG" ? "g" : "d"), [0, 0, 0]);
}

// ------------------------------------------------------------------ Poses propres au film
/** Le dos rond du vieux fossoyeur (à ajouter à toute pose). */
export const voute = (p: Pose, k = 0.14): Pose => ({ ...p, torse: (p.torse ?? 0) + k, tete: [p.tete?.[0] ?? 0, (p.tete?.[1] ?? 0) - k * 0.7, p.tete?.[2] ?? 0] });
/** Creuser, `u` 0..1 dans le cycle : enfoncer (0 à 0,35), soulever, jeter de côté (0,65 à 0,9). Pieds à planter avec `plante`. */
export function creuse(u: number): Pose {
  const a = lisse(u / 0.35), b = lisse((u - 0.35) / 0.3), c = lisse((u - 0.65) / 0.2) * (1 - lisse((u - 0.88) / 0.12)), z = lisse((u - 0.88) / 0.12);
  return { y: -0.07 * a * (1 - b), torse: mel(mel(mel(0.2, 0.5, a), 0.14, b), 0.2, z), roulis: -0.16 * c, tete: [0.3 * c, 0.2, 0], bd: [mel(mel(mel(-0.6, -0.42, a), -1.2, b), -0.6, z), 0.05 + 0.3 * c, mel(-0.4, -0.65, b * (1 - z))], bg: [mel(mel(-0.85, -1.25, b), -0.85, z), 0.05 - 0.2 * c, -0.85], jg: [0], jd: [0] };
}
/** À genoux (`k` 0 debout → 1) ; bras libres à changer après coup. */
export const aGenoux = (T: number, k = 1): Pose => mixP(debout(T, 0.4), { y: -0.34, torse: 0.12, tete: [0, 0.2, 0], jg: [0.02, 0.05, 1.55], jd: [0.02, 0.05, 1.55], pg: 1.4, pd: 1.4, bg: [-0.5, 0.05, -0.6], bd: [-0.5, 0.05, -0.6] }, lisse(k));
/** Assis par terre, genoux relevés, bras autour (comme au bord d'un lit : poser le corps à y = 0). */
export const parTerre = (T: number): Pose => { const r = 0.02 * Math.sin(T * 1.4); return { y: -0.72, torse: 0.2 + r, tete: [0, 0.12, 0], jg: [-2.25, 0.08, 1.75], jd: [-2.25, 0.08, 1.75], pg: 0, pd: 0, bg: [-1.05, -0.12, -0.85], bd: [-1.05, -0.12, -0.85] }; };
/** Bras qui tiennent la casquette contre la poitrine, tête baissée (`k` 0..1). */
export const recueilli = (p: Pose, k = 1): Pose => ({ ...p, tete: [p.tete?.[0] ?? 0, mel(p.tete?.[1] ?? 0, 0.38, k), 0], bg: mixM(p.bg, [-0.5, -0.5, -0.75] as Mb, k), bd: mixM(p.bd, [-0.5, -0.5, -0.75] as Mb, k) });
void plante;

// ------------------------------------------------------------------ L'assemblée en noir, le village, les silhouettes
const H = (peau: string, poil: string, coupe: Style["coupe"], tenue: Style["tenue"], haut: string, bas: string, o: Partial<Style> = {}): Style => ({ peau, poil, coupe, tenue, haut, bas, pied: "#2A2628", ...o });
/** Dix tenues de deuil (les sept du Short, plus trois). */
export const DEUIL: Style[] = [
  H("#EBC29E", "#2A1C14", "court", "costume", "#26262E", "#26262E", { acc: ["chapeau"], c3: "#1C1C22", c2: "#3A3A44" }), H("#F2D0B0", "#5A3A22", "carre", "robe", "#33303C", "#33303C", { c2: "#4A4656" }), H("#E0B48E", "#B8B2A8", "couronne", "costume", "#2C2C34", "#24242C"),
  H("#A8764E", "#151215", "chignon", "robe", "#24242C", "#24242C", { c2: "#4A4656", c3: "#5A4A6A" }), H("#C99A74", "#3A2618", "court", "manteau", "#38332E", "#2E2A26", { acc: ["chapeau"], c3: "#2A2622", c2: "#4A443E" }), H("#F2D0B0", "#9A7A52", "queue", "robe", "#2A3040", "#2A3040", { c2: "#46506A", c3: "#46506A" }),
  H("#8A5A3A", "#1A1210", "degrade", "costume", "#30303A", "#2A2A32"), H("#EBC29E", "#E4E0DC", "chignon", "robe", "#2E2A34", "#2E2A34", { acc: ["lunettes"], c2: "#4A4656" }), H("#D9A880", "#5A3420", "long", "manteau", "#262A34", "#22262E", { c2: "#3E4454" }), H("#E2B48C", "#D8D4CE", "meche", "costume", "#34302C", "#2C2826", { acc: ["cravate"], c3: "#1E1E24" }),
];
/** Douze habitants en couleurs (retour en arrière du chapitre 1, fin du film). */
export const HABITS: Style[] = [
  H("#EBC29E", "#3A2416", "court", "pull", "#8E5A3A", "#4A4A5A"), H("#D9A880", "#5A3420", "long", "robe", "#C86A4A", "#C86A4A", { c2: "#F2DDB4" }), H("#C98E66", "#2A1812", "degrade", "chemise", "#5E8E6A", "#8A7450", { acc: ["casquette"], c3: "#4A5A4A" }), H("#F0CDB0", "#C88A3A", "tresses", "robe", "#D8A03A", "#D8A03A", { c3: "#C2452F", c2: "#F6EED8" }),
  H("#E6C4AA", "#E4E0DC", "chignon", "robe", "#8A7AA8", "#8A7AA8", { acc: ["lunettes"], c2: "#C8BCE0" }), H("#8A5A3E", "#1A1210", "afro", "pull", "#C8B48A", "#4A5868"), H("#EBC29E", "#8A4A24", "carre", "manteau", "#5A7AA0", "#3A4A6A", { c2: "#8AA8C8" }), H("#C98E66", "#2A1812", "boucles", "robe", "#4E8E8A", "#4E8E8A", { c2: "#D8ECE6" }),
  H("#E2B48C", "#D8D4CE", "couronne", "costume", "#A8906A", "#7A6850", { acc: ["chapeau"], c3: "#8A7450", c2: "#6A5A42" }), H("#6E4630", "#14100E", "court", "salopette", "#D8D0BC", "#5A6A8A", { c2: "#B8B09A" }), H("#F0CDB0", "#D8B04A", "couettes", "salopette", "#F2E6CE", "#B85A6A", { c3: "#F2C21E" }), H("#E2B48C", "#4A3424", "meche", "veste", "#7A5A40", "#3A3A44", { c2: "#C8B48A" }),
];
const fig = (T: Style[]) => (id: string, i: number, p: V3, ry: number, pose: Pose, face: Face, o: Partial<ActeurM> & { rx?: number; ech?: number } = {}): ActeurM => { const { ech, ...r } = o, n = T.length; return acteur(id, p, ry, ech ?? 0.93 + 0.12 * alea(i * 5 + 2), pose, T[((i % n) + n) % n], face, { figurant: true, ...r }); };
/** Quelqu'un en noir, vrai personnage (figurant). `i` choisit la tenue. */
export const deuil = fig(DEUIL);
/** Un habitant en couleurs, vrai personnage (figurant). Un enfant : `ech` 0,58 à 0,75. */
export const habitant = fig(HABITS);
/** Silhouette légère : `phase` = pas (rad) si elle marche ; `bras` : bas, chapeau (chapeau contre la poitrine), lanterne (bras tendu, lanterne allumée), oreilles. */
export type Passant = { p: V3; ry: number; i: number; ech?: number; phase?: number; amp?: number; bras?: "bas" | "chapeau" | "lanterne" | "oreilles"; penche?: number; g?: number };
/** Des dizaines de gens, 14 pièces instanciées chacun, dans `effets` (non contrôlés par la physique : jamais au premier plan). `noir` = tenues de deuil. */
export function foule(L: ListeO, gens: Passant[], T: number, o: { noir?: boolean; visage?: boolean; lueur?: number } = {}): void {
  const TT = o.noir ? DEUIL : HABITS;
  gens.forEach((q, n) => {
    const st = TT[((q.i % TT.length) + TT.length) % TT.length], e = q.ech ?? 0.97, g = q.g ?? n * 1.7, ph = q.phase, a = ph === undefined ? 0 : 0.5 * (q.amp ?? 1), sw = ph === undefined ? 0 : Math.sin(ph), br = q.bras ?? "bas";
    const M = tr(null, [q.p[0], q.p[1] + (ph === undefined ? 0 : 0.04 * Math.abs(Math.cos(ph)) * e), q.p[2]], [q.penche ?? 0, q.ry, 0.02 * Math.sin(T * 0.9 + g)], e, "YXZ"), b = (p: V3, s: V3, c: string, k: Fam = "tissu", m: M4 = M) => bx(L, p, s, c, k, undefined, m, undefined, false), robe = st.tenue === "robe";
    for (const s of [-1, 1]) { const J = tr(M, [s * 0.23, 0.95, 0], [s * sw * a, 0, 0]); b([0, -0.42, 0], [0.4, 0.86, 0.42], robe ? st.peau : st.bas, robe ? "peau" : "tissu", J); b([0, -0.88, 0.06], [0.44, 0.14, 0.62], st.pied, "cuir", J); }
    if (robe || st.tenue === "manteau") b([0, 0.72, 0], [robe ? 1.08 : 1.0, 0.66, 0.68], st.haut); b([0, 1.44, 0], [0.94, 1.02, 0.52], st.haut); b([0, 1.93, 0], [0.5, 0.1, 0.54], st.c2 ?? "#F4F2EC");
    for (const s of [-1, 1]) {
      const pl = br === "chapeau" ? [-0.85, -s * 0.45] : br === "oreilles" ? [-2.6, s * 0.35] : br === "lanterne" && s < 0 ? [-1.25, 0] : [-s * sw * a * 0.8, s * 0.07], E = tr(M, [s * 0.68, 1.84, 0], [pl[0], 0, pl[1]]);
      b([0, -0.24, 0], [0.38, 0.6, 0.4], st.haut, "tissu", E); b([0, -0.64, 0], [0.31, 0.34, 0.33], st.peau, "peau", E); if (br === "lanterne" && s < 0) lanterne(L, tr(null, pt(E, [0, -0.86, 0.05])), o.lueur ?? 1);
    }
    const Te = tr(M, [0, 1.99, 0], [(br === "chapeau" ? 0.22 : 0) + 0.04 * Math.sin(T * 0.7 + g), 0.1 * Math.sin(T * 0.5 + g), 0]); b([0, 0.4, 0], [0.8, 0.8, 0.8], st.peau, "peau", Te); b([0, 0.82, -0.03], [0.9, 0.22, 0.9], st.poil, "mat", Te); b([0, 0.5, -0.4], [0.88, st.coupe === "long" || st.coupe === "carre" ? 0.9 : 0.55, 0.14], st.poil, "mat", Te);
    if (st.acc?.includes("chapeau")) { if (br === "chapeau") bx(L, [0, 1.25, 0.62], [0.9, 0.1, 0.9], st.c3 ?? "#2A2622", "tissu", [1.3, 0, 0], M, undefined, false); else { b([0, 0.93, 0], [1.2, 0.08, 1.2], st.c3 ?? "#2A2622", "tissu", Te); b([0, 1.12, 0], [0.84, 0.36, 0.84], st.c3 ?? "#2A2622", "tissu", Te); } }
    if (o.visage) { for (const s of [-1, 1]) b([s * 0.18, 0.46, 0.405], [0.1, 0.15, 0.02], "#2A1E22", "mat", Te); b([0, 0.2, 0.405], [0.2, 0.05, 0.02], "#6A2A2A", "mat", Te); }
  });
}
/** Le chat noir. `assis` ; `leve` 0..1 = la queue ; `regard` = lacet de la tête. Longueur ≈ 1,1 u. */
export function chat(L: ListeO, p: V3, ry: number, T: number, o: { assis?: boolean; phase?: number; regard?: number; ferme?: boolean; e?: number } = {}): void {
  const e = o.e ?? 1, M = tr(null, p, [0, ry, 0], e), N = "#26242C", a = o.assis ?? true, ph = o.phase ?? 0;
  if (a) { B(L, [0, 0.36, -0.1], [0.4, 0.62, 0.46], N, M, "laine", [-0.28, 0, 0]); B(L, [0, 0.16, -0.14], [0.52, 0.32, 0.56], N, M, "laine"); for (const s of [-1, 1]) B(L, [s * 0.12, 0.2, 0.17], [0.12, 0.42, 0.14], N, M, "laine"); }
  else { B(L, [0, 0.46, 0], [0.38, 0.36, 0.9], N, M, "laine"); for (const s of [-1, 1]) for (const z of [-0.32, 0.32]) B(L, [s * 0.12, 0.17, z + 0.12 * Math.sin(ph + (s * z > 0 ? 0 : PI))], [0.12, 0.36, 0.13], N, M, "laine", [0.4 * Math.sin(ph + (s * z > 0 ? 0 : PI)), 0, 0]); }
  const Te = tr(M, a ? [0, 0.84, 0.1] : [0, 0.74, 0.5], [0, o.regard ?? 0.2 * Math.sin(T * 0.6), 0]); B(L, [0, 0, 0], [0.46, 0.4, 0.4], N, Te, "laine"); for (const s of [-1, 1]) { B(L, [s * 0.15, 0.25, 0], [0.14, 0.18, 0.08], N, Te, "laine", [0, 0, s * 0.2]); B(L, [s * 0.11, 0.03, 0.205], [0.11, o.ferme ? 0.02 : 0.12, 0.02], o.ferme ? "#5A5660" : "#F2D04A", Te, "lisse"); if (!o.ferme) B(L, [s * 0.11, 0.03, 0.218], [0.035, 0.1, 0.01], "#141418", Te, "lisse"); } B(L, [0, -0.07, 0.21], [0.06, 0.05, 0.03], "#D88A8A", Te, "lisse");
  let Q = tr(M, a ? [0.14, 0.1, -0.4] : [0, 0.6, -0.44], a ? [0, 1.2, 1.3] : [-0.7, 0, 0]); for (let i = 0; i < 5; i++) { B(L, [0, 0.1, 0], [0.11, 0.24, 0.11], N, Q, "laine"); Q = tr(Q, [0, 0.2, 0], [0.22 * Math.sin(T * 1.8 + i * 0.6), 0, a ? 0.34 : 0.1]); }
}

// ------------------------------------------------------------------ La berceuse
/** Les cinq notes du film (Hz) : maman joue QUESTION (sol, la, si, ré), son autre fils répond REPONSE (do, si, la, sol). Une octave plus haut pour la petite cloche. */
export const NOTES = { sol: 392, la: 440, si: 493.88, re: 587.33, do: 523.25 } as const;
export const QUESTION = ["sol", "la", "si", "re"] as const, REPONSE = ["do", "si", "la", "sol"] as const;
/** Secondes entre deux notes. */
export const P_NOTE = 0.62;
/** Instants des quatre notes de maman commencées à `t0` ; et de la réponse. À donner à `sonne(…, { coups })` et aux sons. */
export const berceuse = (t0: number, p = P_NOTE): number[] => QUESTION.map((_, i) => t0 + i * p);
export const reponse = berceuse;

// ------------------------------------------------------------------ Les fils rouges : gâteau, cuillère, moufles
/** Une part de gâteau au citron (pointe vers +z), posée sur le repère M. `assiette` : dans son assiette blanche. */
export function partGateau(L: ListeO, M: M4, o: { assiette?: boolean; ech?: number } = {}): void {
  const Q = tr(M, [0, 0, 0], undefined, o.ech ?? 1), y = o.assiette === false ? 0 : 0.06; if (o.assiette !== false) { cy(L, [0, 0.025, 0], [0.95, 0.05, 0.95], "#FBFAF6", "lisse", undefined, Q, undefined, false); cy(L, [0, 0.052, 0], [0.7, 0.012, 0.7], "#F0ECE2", "lisse", undefined, Q, undefined, false); }
  for (let i = 0; i < 6; i++) { const u = i / 6, w = 0.46 * (1 - u) + 0.05, z = -0.28 + 0.56 * u + 0.047; B(L, [0, y + 0.11, z], [w, 0.22, 0.1], "#F2D27E", Q, "papier"); B(L, [0, y + 0.115, z], [w + 0.01, 0.045, 0.102], "#FFF6D8", Q, "lisse"); B(L, [0, y + 0.25, z], [w + 0.02, 0.07, 0.102], "#FFEFA0", Q, "lisse"); }
  cy(L, [0, y + 0.31, -0.12], [0.2, 0.03, 0.2], "#F7DC4A", "lisse", [0.2, 0, 0], Q, undefined, false); cy(L, [0, y + 0.327, -0.117], [0.14, 0.012, 0.14], "#FFF2A8", "lisse", [0.2, 0, 0], Q, undefined, false);
}
/** Le gâteau au citron entier : `parts` = nombre de parts déjà coupées (0 à 3, sur 8) ; `bougies` allumées si `T` est donné. */
export function gateau(L: ListeO, M: M4, o: { parts?: number; bougies?: number; T?: number; cam?: V3 } = {}): void {
  cy(L, [0, 0.04, 0], [1.9, 0.08, 1.9], "#FBFAF6", "lisse", undefined, M, undefined, false); const n = 24, vide = (o.parts ?? 0) * 3;
  for (let i = vide; i < n; i++) { const a = (i + 0.5) / n * PI * 2, Q = tr(M, [0, 0.08, 0], [0, a, 0]); B(L, [0, 0.14, 0.38], [0.21, 0.28, 0.72], "#F2D27E", Q, "papier"); B(L, [0, 0.15, 0.385], [0.214, 0.05, 0.725], "#FFF6D8", Q, "lisse"); B(L, [0, 0.31, 0.385], [0.216, 0.08, 0.74], "#FFEFA0", Q, "lisse"); if (i % 3 === 1) cy(L, [0, 0.37, 0.52], [0.22, 0.03, 0.22], "#F7DC4A", "lisse", undefined, Q, undefined, false); }
  for (let i = 0; i < (o.bougies ?? 0); i++) { const a = i / (o.bougies ?? 1) * PI * 2 + 0.3, p: V3 = [0.42 * Math.sin(a), 0.6, 0.42 * Math.cos(a)]; cy(L, p, [0.07, 0.4, 0.07], ["#E86A5A", "#5A9AC8", "#7ABA6A", "#F2A03A", "#B07AC8"][i % 5], "lisse", undefined, M, undefined, false); if (o.T !== undefined) { const f = 1 + 0.14 * Math.sin(o.T * 12 + i * 2); sp(L, [p[0], 0.88, p[2]], [0.09, 0.18 * f, 0.09], "#FFD88A", "lum", undefined, M, 2.4); if (o.cam) halo(L, pt(M, [p[0], 0.9, p[2]]), o.cam, 0.5 * f, 0.25); } }
}
/** La petite cuillère d'argent (manche vers −z), longueur 0,62. */
export function petiteCuillere(L: ListeO, M: M4, e = 1): void { const Q = tr(M, [0, 0.02, 0], undefined, e); sp(L, [0, 0.015, 0.24], [0.17, 0.05, 0.23], "#DCE2E8", "metal", undefined, Q); bx(L, [0, 0.012, -0.03], [0.045, 0.026, 0.36], "#DCE2E8", "metal", undefined, Q, undefined, false); bx(L, [0, 0.014, -0.25], [0.08, 0.03, 0.1], "#C8D0D8", "metal", undefined, Q, undefined, false); }
/** Une moufle rouge posée à plat (doigts vers +z) ; `e` = taille (0,35 bébé → 1 adulte). */
export function moufle(L: ListeO, M: M4, e = 1, c = MOUFLE, cote: 1 | -1 = 1): void { const Q = tr(M, [0, 0, 0], undefined, e); B(L, [0, 0.08, 0.05], [0.34, 0.16, 0.42], c, Q, "laine"); B(L, [0, 0.08, 0.28], [0.28, 0.15, 0.12], c, Q, "laine"); B(L, [cote * 0.2, 0.08, 0.02], [0.13, 0.13, 0.24], c, Q, "laine", [0, cote * 0.5, 0]); B(L, [0, 0.085, -0.22], [0.36, 0.18, 0.15], "#F6F0E2", Q, "laine"); B(L, [0, 0.17, 0.08], [0.1, 0.012, 0.1], "#F6F0E2", Q, "laine", [0, 0.785, 0]); }
/** Une PAIRE de moufles côte à côte. */
export const moufles = (L: ListeO, M: M4, e = 1, c = MOUFLE): void => { moufle(L, tr(M, [-0.24 * e, 0, 0], [0, 0.08, 0]), e, c, -1); moufle(L, tr(M, [0.24 * e, 0, 0], [0, -0.08, 0]), e, c, 1); };
/** Une moufle enfilée (dans `plus`). `n` = 2 : deux moufles l'une sur l'autre (le gag). */
export function moufleMain(L: ListeO, sq: Sq, cote: "g" | "d", c = MOUFLE, n = 1): void { const k = cote === "g" ? sq.coudeG : sq.coudeD, s = cote === "g" ? 1 : -1; for (let i = 0; i < n; i++) { const g = 1 + 0.16 * i; B(L, [0, -0.47 - 0.05 * i, 0.02], [0.4 * g, 0.34 * g, 0.42 * g], c, k, "laine"); B(L, [-s * 0.22 * g, -0.43, 0.16], [0.16 * g, 0.24 * g, 0.18 * g], c, k, "laine", [0.4, 0, 0]); B(L, [0, -0.28 + 0.03 * i, 0.01], [0.47 * g, 0.1, 0.48 * g], "#F6F0E2", k, "laine"); } }

// ------------------------------------------------------------------ Lampe torche, lanterne, halos
/** Halo doux tourné vers la caméra (rayon `r`, force `k`) ; `or` = doré. */
export function halo(L: ListeO, p: V3, cam: V3, r: number, k: number, or = false): void { if (k < 0.02) return; const dx = cam[0] - p[0], dy = cam[1] - p[1], dz = cam[2] - p[2]; pq(L, p, [2 * r, 2 * r], or ? texHaloOr() : texHalo(), { r: [-Math.atan2(dy, Math.hypot(dx, dz)), Math.atan2(dx, dz), 0], additif: true, alpha: true, brut: Math.round(20 * k) / 20 }); }
/** Lampe torche (`M` = `paume(sq, "d")` ou posée) ; elle éclaire vers +z du repère. */
export function lampeTorche(L: ListeO, M: M4, on: number): void { cy(L, [0, 0, 0.06], [0.15, 0.52, 0.15], "#3E4654", "metal", [PI / 2, 0, 0], M, undefined, false); cy(L, [0, 0, 0.38], [0.27, 0.17, 0.27], "#5A6474", "metal", [PI / 2, 0, 0], M, undefined, false); bx(L, [0, 0.085, 0.08], [0.06, 0.03, 0.1], "#C2452F", "lisse", undefined, M, undefined, false); cy(L, [0, 0, 0.47], [0.23, 0.02, 0.23], on > 0.03 ? "#FFF0C8" : "#B8B4A0", on > 0.03 ? "lum" : "lisse", [PI / 2, 0, 0], M, 0.6 + 3 * on, false); }
/** Faisceau visible de la torche : de `a` vers `b`, en disques doux ; `k` 0..1. */
export function faisceau(L: ListeO, a: V3, b: V3, cam: V3, k: number, r = 1.5): void { for (let i = 1; i <= 9; i++) { const u = i / 9; halo(L, [mel(a[0], b[0], u), mel(a[1], b[1], u), mel(a[2], b[2], u)], cam, mel(0.25, r, u), 0.16 * k * (1 - 0.6 * u)); } }
/** La lanterne d'Armand : pendue au point M (l'anse), `on` 0..1. Hauteur 0,95. */
export function lanterne(L: ListeO, M: M4, on: number): void { bx(L, [0, -0.05, 0], [0.03, 0.16, 0.03], FER, "metal", undefined, M, undefined, false); for (const s of [-1, 1]) bx(L, [s * 0.1, -0.18, 0], [0.03, 0.24, 0.03], FER, "metal", [0, 0, s * 0.9], M, undefined, false); for (const [y, d, h] of [[-0.29, 0.42, 0.08], [-0.86, 0.44, 0.09]]) bx(L, [0, y, 0], [d, h, d], FER, "metal", undefined, M, undefined, false); bx(L, [0, -0.57, 0], [0.3, 0.44, 0.3], on > 0.03 ? "#FFC870" : "#8A8070", on > 0.03 ? "lum" : "verre", undefined, M, 0.6 + 1.9 * on, false); for (const x of [-0.17, 0.17]) for (const z of [-0.17, 0.17]) bx(L, [x, -0.57, z], [0.04, 0.5, 0.04], FER, "metal", undefined, M, undefined, false); }

// ------------------------------------------------------------------ Outils d'Armand, fleurs, parapluies
/** La pelle dans la main droite (dans `plus`) : manche dans l'axe de l'avant-bras, fer en bas. */
export function pelle(L: ListeO, sq: Sq): void { pelleObjet(L, tr(sq.coudeD, [0, -0.5, 0.04])); }
/** La pelle seule : repère au milieu haut du manche, fer vers −y (longueur 2,6). */
export function pelleObjet(L: ListeO, M: M4): void { bx(L, [0, -0.45, 0], [0.09, 2.0, 0.09], "#A07A50", "bois", undefined, M, undefined, false); bx(L, [0, 0.56, 0], [0.34, 0.08, 0.1], "#A07A50", "bois", undefined, M, undefined, false); bx(L, [0, -1.62, 0.04], [0.46, 0.56, 0.06], "#A8AEB6", "metal", [0.2, 0, 0], M, undefined, false); bx(L, [0, -1.36, 0.02], [0.2, 0.1, 0.1], "#8A9098", "metal", undefined, M, undefined, false); }
/** La brouette d'Armand (repère au sol, roue vers +z). On peut s'y asseoir : dessus du rebord à 1,02. */
export function brouette(L: ListeO, M: M4, nom: string | false = "brouette"): void {
  bx(L, [0, 0.62, 0], [1.3, 0.1, 1.7], "#5E8E9A", "tole", undefined, M, undefined, nom); for (const s of [-1, 1]) { bx(L, [s * 0.68, 0.82, 0], [0.09, 0.42, 1.8], "#5E8E9A", "tole", [0, 0, -s * 0.18], M, undefined, nom); bx(L, [s * 0.42, 0.52, -0.95], [0.09, 0.09, 2.3], BOIS, "bois", [-0.08, 0, 0], M, undefined, false); bx(L, [s * 0.42, 0.27, -0.75], [0.09, 0.56, 0.09], FER, "metal", undefined, M, undefined, false); }
  for (const z of [-0.87, 0.87]) bx(L, [0, 0.82, z], [1.36, 0.42, 0.09], "#5E8E9A", "tole", [z > 0 ? 0.25 : -0.1, 0, 0], M, undefined, nom); cy(L, [0, 0.34, 1.12], [0.68, 0.16, 0.68], "#2A2A2E", "mat", [0, 0, PI / 2], M, undefined, false); cy(L, [0, 0.34, 1.12], [0.3, 0.2, 0.3], "#C2452F", "tole", [0, 0, PI / 2], M, undefined, false);
}
/** La casquette de laine d'Armand, dans les mains (repère M au milieu). */
export function casquetteTenue(L: ListeO, M: M4): void { B(L, [0, 0, 0], [0.8, 0.24, 0.7], "#6A5E52", M, "laine", [1.25, 0, 0]); B(L, [0, -0.3, 0.12], [0.66, 0.06, 0.34], "#554A40", M, "laine", [1.25, 0, 0]); sp(L, [0, 0.02, 0.14], [0.1, 0.1, 0.06], "#554A40", "laine", undefined, M); }
/** Repère au milieu des deux mains (dans `plus`) : pour un objet tenu à deux mains. */
export function entreMains(sq: Sq): M4 { const a = pt(paume(sq, "g"), [0, 0, 0]), b = pt(paume(sq, "d"), [0, 0, 0]), e = sq.torse.elements; return tr(null, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [0, Math.atan2(e[8], e[10]), 0], Math.hypot(e[0], e[1], e[2])); }
/** Une fleur : tige le long de +y (0,5 × e), six pétales, cœur d'or. */
export function fleur(L: ListeO, M: M4, c = "#FFFFFF", e = 1): void { cy(L, [0, 0.24 * e, 0], [0.04 * e, 0.5 * e, 0.04 * e], "#4E8E3E", "herbe", undefined, M, undefined, false); bx(L, [0.08 * e, 0.2 * e, 0], [0.16 * e, 0.03 * e, 0.08 * e], "#5EA04A", "herbe", [0, 0, 0.5], M, undefined, false); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; sp(L, [Math.cos(a) * 0.1 * e, 0.53 * e, Math.sin(a) * 0.1 * e], [0.16 * e, 0.07 * e, 0.12 * e], c, "tissu", [0, -a, 0.3], M); } sp(L, [0, 0.55 * e, 0], [0.11 * e, 0.09 * e, 0.11 * e], "#F2B83A", "tissu", undefined, M); }
/** Bouquet de `n` fleurs, tiges serrées en bas, papier kraft. */
export function bouquet(L: ListeO, M: M4, n = 7, c: string[] = JAUNES, e = 1): void { for (let i = 0; i < n; i++) { const a = i * 2.4, r = 0.3 * Math.sqrt(i / n); fleur(L, tr(M, [0, 0, 0], [r * Math.cos(a) * 1.3, a, r * Math.sin(a) * 1.3]), c[i % c.length], e * (1.1 + 0.12 * (i % 3))); } cy(L, [0, 0.1 * e, 0], [0.22 * e, 0.3 * e, 0.22 * e], "#C8A472", "papier", undefined, M, undefined, false); }
/** Parapluie (repère au milieu du manche, pointe vers +y) : fermé, ou ouvert (`k` 1). */
export function parapluie(L: ListeO, M: M4, k = 0, c = "#2A2A34"): void { cy(L, [0, 0.1, 0], [0.06, 2.0, 0.06], "#8A6A48", "bois", undefined, M, undefined, false); if (k < 0.1) { for (let i = 0; i < 4; i++) cy(L, [0, 0.3 + i * 0.22, 0], [0.24 - 0.045 * i, 0.24, 0.24 - 0.045 * i], c, "tissu", undefined, M, undefined, false); return; } for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2, Q = tr(M, [0, 1.12, 0], [0, a, 0]); bx(L, [0, -0.17 * k, 0.72 * k], [1.18 * k, 0.05, 1.5], i % 2 ? c : nuance(c, 1.25), "tissu", [0.26 * k, 0, 0], Q, undefined, false); } }

// ------------------------------------------------------------------ L'enterrement : toujours FERMÉ
/** Le cercueil fermé (bois clair), centré en M (longueur 3,7 selon z, dessus à +0,55). */
export function cercueil(L: ListeO, M: M4, o: { couronne?: boolean; nom?: string | false } = {}): void {
  const nom = o.nom ?? "cercueil"; bx(L, [0, -0.08, 0], [1.4, 0.8, 3.6], "#D0A878", "bois", undefined, M, undefined, nom); bx(L, [0, 0.38, 0], [1.54, 0.16, 3.76], "#DCB888", "bois", undefined, M, undefined, nom); bx(L, [0, 0.5, 0], [1.2, 0.12, 3.3], "#C89C6A", "bois", undefined, M, undefined, nom); bx(L, [0, -0.46, 0], [1.5, 0.1, 3.7], "#C89C6A", "bois", undefined, M, undefined, false);
  for (const z of [-1.15, 0, 1.15]) for (const s of [-1, 1]) { bx(L, [s * 0.76, -0.06, z], [0.09, 0.09, 0.56], "#D8B45A", "metal", undefined, M, undefined, false); for (const q of [-0.24, 0.24]) bx(L, [s * 0.73, -0.06, z + q], [0.1, 0.14, 0.07], "#C8A048", "metal", undefined, M, undefined, false); }
  if (o.couronne) couronne(L, tr(M, [0, 0.6, 0.5]));
}
/** Couronne de fleurs blanches et jaunes, à plat. */
export function couronne(L: ListeO, M: M4, r = 0.5): void { for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2; bx(L, [Math.cos(a) * r, 0.05, Math.sin(a) * r], [0.26, 0.15, 0.2], i % 2 ? "#3E6E36" : "#4E8240", "herbe", [0, -a, 0.2], M, undefined, false); if (i % 2 === 0) sp(L, [Math.cos(a) * r, 0.15, Math.sin(a) * r], [0.18, 0.13, 0.18], i % 6 === 0 ? "#F7DC4A" : "#FFFFFF", "tissu", undefined, M); } }
/** Les deux tréteaux de bois sous le cercueil : son centre est à y = 1,62. */
export function treteaux(L: ListeO, p: V3): void { for (const dz of [-1.15, 1.15]) { const M = tr(null, [p[0], 0, p[2] + dz]); bx(L, [0, 1.06, 0], [1.8, 0.14, 0.26], BOIS, "bois", undefined, M, undefined, "treteau"); for (const s of [-1, 1]) for (const t of [-1, 1]) bx(L, [s * 0.66, 0.53, t * 0.16], [0.1, 1.12, 0.1], BOIS, "bois", [t * 0.18, 0, s * 0.12], M, undefined, false); } }
export const Y_CERCUEIL = 1.62;
/** Le portrait de maman dans son cadre doré (face +z) ; `chevalet` : sur son chevalet (repère au sol). */
export function photo(L: ListeO, M: M4, l = 0.9): void { const h = l / RATIO_PHOTO; bx(L, [0, 0, -0.05], [l + 0.14, h + 0.14, 0.08], "#C09A48", "bois", undefined, M, undefined, false); pq(L, [0, 0, 0.0], [l, h], texPhoto(), { M, rug: 0.4 }); }
export function chevalet(L: ListeO, p: V3, ry: number): void { const M = tr(null, p, [0, ry, 0]); for (const s of [-1, 1]) bx(L, [s * 0.45, 1.15, -0.05], [0.09, 2.4, 0.09], BOIS, "bois", [-0.1, 0, s * 0.1], M, undefined, "chevalet"); bx(L, [0, 1.0, -0.6], [0.09, 2.2, 0.09], BOIS, "bois", [0.32, 0, 0], M, undefined, false); bx(L, [0, 1.42, 0.08], [1.2, 0.09, 0.2], BOIS, "bois", undefined, M, undefined, false); photo(L, tr(M, [0, 2.08, 0.06], [-0.1, 0, 0]), 0.95); }
void liste; void tube;

// ------------------------------------------------------------------ Les heures du film (une couleur par chapitre). `sol` = direction de l'astre.
const E = ECLAIRAGES;
export const HEURE: Record<"orage" | "or" | "citron" | "beau" | "soir" | "nuit" | "lanterne" | "aube" | "hiver", Eclairage> = {
  orage: { ...E.gris, ciel: { ...E.gris.ciel, zen: "#5E6A78", mil: "#8E98A2", hor: "#D6CDB8", sol: [-0.5, 0.35, 0.75], solC: "#FFF0D0", nuages: 0.95, halo: 0.25 }, envI: 0.46, hemi: ["#C6D0DC", "#8E8874", 0.95], soleil: { dir: [-0.55, 0.75, 0.6], c: "#FFF2DC", i: 1.7, ombre: 0.55 }, appoint: ["#F6F2EA", 0.24] },
  or: { ...E.soir, ciel: { ...E.soir.ciel, zen: "#7A9CCB", mil: "#F2CC98", hor: "#FFE2AC", sol: [-0.82, 0.24, 0.42], solC: "#FFC872", nuages: 0.45, halo: 0.5, disque: 1.8 }, envI: 0.42, hemi: ["#FFE8C8", "#A89468", 0.82], soleil: { dir: [-0.72, 0.52, 0.5], c: "#FFCB86", i: 2.3, ombre: 0.62 }, appoint: ["#FFE8CC", 0.22] },
  citron: { ...E.interieur, envI: 0.4, hemi: ["#FFF4D0", "#D8B070", 0.92], soleil: { dir: [-0.6, 0.7, 0.45], c: "#FFE9A8", i: 1.9, ombre: 0.55 }, appoint: ["#FFF2D8", 0.24] },
  beau: { ...E.jour, ciel: { ...E.jour.ciel, zen: "#3E86D0", mil: "#86BEEA", hor: "#DDEEF6", sol: [-0.4, 0.8, 0.45], solC: "#FFF6E0", nuages: 0.3, halo: 0.2 }, envI: 0.46, hemi: ["#DCEEFF", "#A8AC78", 0.92], soleil: { dir: [-0.45, 0.85, 0.5], c: "#FFF4DE", i: 2.5, ombre: 0.7 }, appoint: ["#FFF8EC", 0.2] },
  soir: { ...E.soir, ciel: { ...E.soir.ciel, zen: "#4A5A9A", mil: "#D88A7A", hor: "#FFC08A", sol: [-0.94, 0.1, 0.3], solC: "#FF9E5E", nuages: 0.5, halo: 0.6, disque: 2 }, envI: 0.36, hemi: ["#E8B8B0", "#6A5A5E", 0.72], soleil: { dir: [-0.86, 0.36, 0.36], c: "#FFA468", i: 1.9, ombre: 0.62 }, appoint: ["#FFD8BC", 0.2] },
  nuit: { ...E.nuit, ciel: { ...E.nuit.ciel, zen: "#0E1C48", mil: "#1E3468", hor: "#4A66A0", nuages: 0.4, nuit: 0.9, halo: 0.25 }, envI: 0.3, hemi: ["#7A94D8", "#38425E", 0.66], soleil: { dir: [0.5, 0.75, 0.42], c: "#AEC2F6", i: 1.05, ombre: 0.55 }, appoint: ["#C8D6FF", 0.2] },
  lanterne: { ...E.nuit, ciel: { ...E.nuit.ciel, zen: "#0C1840", mil: "#1A2C5C", hor: "#3E5890", nuages: 0.4, nuit: 0.9, halo: 0.2 }, envI: 0.28, hemi: ["#7088CC", "#4A3E40", 0.6], soleil: { dir: [0.5, 0.75, 0.42], c: "#A2B6F0", i: 0.85, ombre: 0.55 }, appoint: ["#FFDDB4", 0.22] },
  aube: { ...E.soir, ciel: { ...E.soir.ciel, zen: "#7A92CE", mil: "#F4B6BC", hor: "#FFE0C0", sol: [0.94, 0.12, 0.3], solC: "#FFC090", nuages: 0.45, halo: 0.6, disque: 1.6 }, envI: 0.42, hemi: ["#FFDCDC", "#A8968A", 0.84], soleil: { dir: [0.78, 0.42, 0.42], c: "#FFC8A4", i: 2.0, ombre: 0.6 }, appoint: ["#FFE8DC", 0.24] },
  hiver: { ...E.gris, ciel: { ...E.gris.ciel, zen: "#A8BCD0", mil: "#CEDAE6", hor: "#F2F2F0", sol: [-0.5, 0.4, 0.6], nuages: 0.8, halo: 0.2 }, envI: 0.5, hemi: ["#E6EEF8", "#C4CEDA", 1.0], soleil: { dir: [-0.5, 0.72, 0.5], c: "#FFF4E4", i: 1.35, ombre: 0.45 }, appoint: ["#FFF8F0", 0.2] },
};
