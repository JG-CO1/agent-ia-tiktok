/**
 * LÉONARD DE VINCI — boîte à outils commune aux six lieux : le même Léonard à tous les âges, son monde, et les deux fils rouges du film :
 * le CARNET à sa ceinture, dont les dessins prennent vie (`encre` → `naissance`), et le PAS FINI (`texJoconde(fait)`, panneaux de bois nu).
 * Personnages en blocs stylisés, aucune ressemblance recherchée. Échelle : adulte 1 (≈ 2,9 u), 5 ans 0,58, 14 ans 0,86. PUR (textures : toile.ts).
 */
import { acteur, F, personnage, paume, type ActeurM, type Face, type Style } from "../atelier/persos";
import { bx, cy, pq, sp, tube, type Fam, type ListeO } from "../atelier/dessin";
import { PI, borne, k01, pt, tr, type M4, type Pose, type V3 } from "../fleurs/poses";
import { barbe, femme, jupeLongue, point } from "../curie/commun";
import { traces, type NomDessin } from "./dessins";
import { ENCRE, texBoisNu, texDessin, texJoconde } from "./toile";

export { acteur, F, personnage, paume, barbe, femme, jupeLongue, point, ENCRE };
export type { ActeurM, Face, NomDessin };

// ------------------------------------------------------------------ Léonard à tous les âges (tunique rose, puis de plus en plus sobre)
const m = { peau: "#EFC6A0", iris: "#4A6A5E", mhaut: "tissu" as Fam };
export const LEO = {
  /** 5 ans, Vinci : tunique écrue de petit paysan, jambes nues */ petit: { ...m, poil: "#B07A42", coupe: "carre", tenue: "pull", haut: "#D8C49A", bas: "#D8C49A", pied: "#6A4A30", c2: "#B89A68", jupe: "#D8C49A", court: true } as Style,
  /** 14 à 20 ans, l'atelier : tunique rose, chausses brunes, tablier taché possible */ apprenti: { ...m, poil: "#A87238", coupe: "carre", tenue: "pull", haut: "#D0788A", bas: "#6A5240", pied: "#4A3222", c2: "#F2E4CC", jupe: "#C46C7E" } as Style,
  /** 20 à 30 ans, Florence : tunique rose vif et cape */ maitre: { ...m, poil: "#A06A34", coupe: "long", tenue: "pull", haut: "#C85A72", bas: "#4A3A44", pied: "#3A2A20", c2: "#F0D9A8", jupe: "#B84E66" } as Style,
  /** 30 à 47 ans, Milan : pourpoint vert sombre, barbe courte */ milan: { ...m, poil: "#93622F", coupe: "long", tenue: "pull", haut: "#3E5E50", bas: "#3A332E", pied: "#2E2018", c2: "#D8B870", jupe: "#365446" } as Style,
  /** 50 à 60 ans, Florence : robe bordeaux, barbe grise longue */ gris: { ...m, poil: "#A89C8C", coupe: "long", tenue: "pull", haut: "#7A3A40", bas: "#6A3238", pied: "#2E2018", c2: "#D8C6A0" } as Style,
  /** 60 à 67 ans, Rome puis Amboise : longue robe brune, barbe blanche, béret noir */ vieux: { ...m, poil: "#EFE9DC", coupe: "long", tenue: "pull", haut: "#5E4636", bas: "#54402F", pied: "#2E2018", c2: "#C8B48A", c3: "#2A2430", acc: ["beret"] } as Style,
};
export const ECH = { bebe: 0.34, cinq: 0.58, dix: 0.72, quatorze: 0.86, adulte: 1 };
export const GENS = {
  /** le notaire : longue robe rouge sombre (`robe`), bonnet */ pere: { peau: "#EBC09A", iris: "#4A3626", poil: "#4A3424", coupe: "court", tenue: "pull", mhaut: "tissu", haut: "#8A2E34", bas: "#7A282E", pied: "#231C18", c2: "#F2E8D4", c3: "#5E1E24", acc: ["beret"] } as Style,
  /** la jeune paysanne, `femme()` */ caterina: { peau: "#EFC8A2", iris: "#4A6A5E", poil: "#8A5A30", coupe: "tresses", tenue: "tablier", haut: "#5A7A9A", bas: "#4E6C8A", pied: "#5A3E2A", c2: "#F4ECDC", c3: "#C8463C" } as Style,
  papi: { peau: "#E8BC94", iris: "#5A4A3A", poil: "#D8D0C0", coupe: "couronne", tenue: "pull", mhaut: "tissu", haut: "#7A6A4A", bas: "#5E5038", pied: "#3A2A20", c2: "#E8DCC0", jupe: "#7A6A4A" } as Style,
  /** `femme()` */ mamie: { peau: "#EFC8A6", iris: "#5A4A3A", poil: "#D0C8BA", coupe: "chignon", tenue: "tablier", haut: "#6A4A5A", bas: "#5C3E4E", pied: "#3A2A20", c2: "#F2EADC", c3: "#8A6A7A" } as Style,
  oncle: { peau: "#E8BC94", iris: "#4A6A5E", poil: "#8A5A30", coupe: "carre", tenue: "pull", mhaut: "tissu", haut: "#6E8A4E", bas: "#5A4A34", pied: "#4A3424", c2: "#E8DCC0", jupe: "#627C44" } as Style,
  /** le maître d'atelier : rond, tablier de cuir */ verrocchio: { peau: "#E8B890", iris: "#3A2A1E", poil: "#3A2C24", coupe: "carre", tenue: "tablier", haut: "#4E4A6A", bas: "#3E3A54", pied: "#2A201A", c2: "#8A5E38", c3: "#2A2430", acc: ["beret"], carrure: 1.16 } as Style,
  /** apprentis et élèves : varier haut et poil */ eleve: { peau: "#EFC8A2", iris: "#5A4634", poil: "#5E4028", coupe: "carre", tenue: "pull", mhaut: "tissu", haut: "#5A8A9A", bas: "#4A4048", pied: "#3A2A20", c2: "#F0E4CC", jupe: "#4E7A8A" } as Style,
  laurent: { peau: "#E4B48C", iris: "#2E241C", poil: "#1E1814", coupe: "carre", tenue: "pull", mhaut: "tissu", haut: "#A83A2E", bas: "#96322A", pied: "#231C18", c2: "#E8B84A", c3: "#5E1E1A" } as Style,
  /** le duc de Milan : pourpoint noir et or, collier (`collier`) */ sforza: { peau: "#E0B088", iris: "#2A201A", poil: "#1A1614", coupe: "carre", tenue: "pull", mhaut: "tissu", haut: "#2A2A38", bas: "#5A1E2A", pied: "#1A1614", c2: "#E8B84A", jupe: "#2A2A38", carrure: 1.18 } as Style,
  /** le moine : robe blanche, cape noire (`robe` puis `capuche`) */ moine: { peau: "#EBC09A", iris: "#4A3A2A", poil: "#5A4632", coupe: "couronne", tenue: "pull", mhaut: "tissu", haut: "#F0EADC", bas: "#E8E0D0", pied: "#6A4A30", c2: "#D8CEB8" } as Style,
  soldat: { peau: "#EBC09A", iris: "#4A5A6A", poil: "#7A5230", coupe: "court", tenue: "pull", mhaut: "tissu", haut: "#3A5AA0", bas: "#C8A848", pied: "#3A2A20", c2: "#E8C860", jupe: "#C8A848" } as Style,
  /** la dame du tableau, `femme()` */ lisa: { peau: "#EBC692", iris: "#5A3A20", poil: "#2E2018", coupe: "long", tenue: "pull", mhaut: "tissu", haut: "#4E4A2E", bas: "#46422A", pied: "#2A201A", c2: "#C8A050" } as Style,
  marchand: { peau: "#E8BC94", iris: "#3A2A1E", poil: "#4A3222", coupe: "carre", tenue: "pull", mhaut: "tissu", haut: "#2E6A7A", bas: "#3A3240", pied: "#2A201A", c2: "#E8C870", c3: "#7A2A3A", jupe: "#2E6A7A", acc: ["beret"], carrure: 1.12 } as Style,
  /** Melzi, l'élève et l'ami : toujours en bleu ciel */ melzi: { peau: "#F2D0AE", iris: "#4A7A9A", poil: "#D8A85A", coupe: "carre", tenue: "pull", mhaut: "tissu", haut: "#6AA0D0", bas: "#4A4A5A", pied: "#3A2A20", c2: "#FFFFFF", jupe: "#5E92C0" } as Style,
  /** Salaï, l'autre élève : boucles, toujours en jaune */ salai: { peau: "#EFC8A2", iris: "#5A4634", poil: "#C89040", coupe: "boucles", tenue: "pull", mhaut: "tissu", haut: "#E0B03A", bas: "#5A3A44", pied: "#3A2A20", c2: "#C8463C", jupe: "#D0A030" } as Style,
  /** François premier : immense (échelle 1,12), pourpoint blanc et or, toque à plume (`plumeToque`) */ francois: { peau: "#F0C8A6", iris: "#4A3A2A", poil: "#5A3A22", coupe: "carre", tenue: "pull", mhaut: "tissu", haut: "#F2EAD8", bas: "#C8A04A", pied: "#F2EAD8", c2: "#E8B84A", c3: "#1E2A4A", jupe: "#E8C870", acc: ["beret"], carrure: 1.22 } as Style,
  /** l'an 2000 : sauteur, combinaison unie orange, casque */ sauteur: { peau: "#EBC09A", iris: "#4A6A8A", poil: "#6A4A2C", coupe: "court", tenue: "veste", haut: "#E8743A", bas: "#D8662E", pied: "#2A2A30", c2: "#F4F0E6", c3: "#F4F4F6", acc: ["bonnet"] } as Style,
  /** 2002 : ingénieur en robots, blouse, aucun logo */ ingenieur: { peau: "#D8A87E", iris: "#3A2A1E", poil: "#3A2C24", coupe: "degrade", tenue: "blouse", haut: "#F2F4F6", bas: "#3A4458", pied: "#2A2A30", c2: "#8AA0B4", acc: ["lunettes"] } as Style,
};
/** Figurants de la Renaissance, à piocher avec `alea`. */
export const FOULE = { haut: ["#8A4A3A", "#4E6A8A", "#6E8A4E", "#8A6A3A", "#6A4A6A", "#A86A3A", "#4A6A62"], poil: ["#3A2A20", "#6A4A2C", "#8A6236", "#C8A05A", "#A8A094"], peau: ["#F0CCA8", "#E8BC94", "#DCAA80", "#F4D6B8"] };

type Sq = Parameters<NonNullable<ActeurM["plus"]>>[1];
/** Homme en robe longue (Léonard gris et vieux, papa notaire, moines) : mêmes arguments que `femme`. */
export const robe = femme;
/** Léonard : robe longue dès 50 ans, barbe automatique (courte à Milan, longue ensuite), CARNET à la ceinture dès 14 ans (`carnet: false` quand il le tient). */
export function leonard(id: string, p: V3, ry: number, ech: number, pose: Pose, style: Style, face: Face, o: Partial<ActeurM> & { rx?: number; assise?: boolean; carnet?: boolean } = {}): ActeurM {
  const { plus, carnet: porte, assise, ...r } = o, long = style === LEO.gris || style === LEO.vieux;
  const extra = (L: ListeO, sq: Sq, T: number) => {
    if (style === LEO.milan) barbe(L, sq as never, style.poil, "courte"); if (long) barbe(L, sq as never, style.poil, "longue");
    if (style !== LEO.petit) { bx(L, [0, 0.12, 0], [1.0, 0.1, 0.58], "#5E3C22", "cuir", undefined, sq.torse, undefined, false); bx(L, [0, 0.12, 0.3], [0.13, 0.13, 0.04], "#E0B050", "metal", undefined, sq.torse, undefined, false); if (porte !== false) carnet(L, tr(sq.torse, [0.36, -0.06, 0.36], [0.1, 0, -0.08]), 0, 0.62); }
    plus?.(L, sq, T);
  };
  return long ? robe(id, p, ry, ech, pose, style, face, { ...r, assise, plus: extra }) : acteur(id, p, ry, ech, pose, style, face, { ...r, plus: extra });
}
/** Cape dans le dos (`vent` 0..1 la soulève). À appeler dans `plus`. */
export function cape(L: ListeO, sq: Sq, c: string, T: number, vent = 0.15, long = 1.5): void {
  for (let i = 0; i < 4; i++) { const h = long / 4, a = -0.08 - vent * (0.22 + 0.13 * i) - 0.03 * Math.sin(T * 3 + i); bx(L, [0, 0.96 - h * (i + 0.5), -0.32 - vent * 0.16 * i * i - 0.03 * i], [1.02 + 0.07 * i, h + 0.05, 0.07], c, "tissu", [a, 0, 0], sq.torse, undefined, false); }
  for (const s of [-1, 1]) bx(L, [s * 0.38, 0.97, -0.02], [0.26, 0.1, 0.6], c, "tissu", undefined, sq.torse, undefined, false);
}
/** Capuche rabattue et scapulaire noir du moine (par-dessus la robe blanche). */
export function capuche(L: ListeO, sq: Sq, T: number): void { cape(L, sq, "#26262C", T, 0.06, 1.7); bx(L, [0, 1.0, -0.2], [0.7, 0.26, 0.42], "#26262C", "tissu", [0.3, 0, 0], sq.torse, undefined, false); }
/** Collier d'or de duc. */
export function collier(L: ListeO, sq: Sq): void { for (let i = 0; i < 9; i++) { const u = (i - 4) / 4; cy(L, [u * 0.34, 0.86 - 0.3 * (1 - u * u), 0.33], [0.11, 0.04, 0.11], i % 2 ? "#E8B84A" : "#F6D97A", "metal", [PI / 2, 0, 0], sq.torse, undefined, false); } }
/** Plume blanche sur la toque du roi. */
export function plumeToque(L: ListeO, sq: Sq, T: number): void { for (let i = 0; i < 6; i++) bx(L, [-0.36 - 0.1 * i, 1.02 + 0.06 * i - 0.014 * i * i, 0.18 - 0.06 * i], [0.16, 0.13 - 0.01 * i, 0.06], "#FFFFFF", "laine", [0, 0.4, 0.3 - 0.12 * i + 0.04 * Math.sin(T * 2.4)], sq.tete, undefined, false); }

// ------------------------------------------------------------------ Fil rouge n°1 : LE CARNET, et les dessins qui prennent vie
/** Le carnet de cuir. `M` = milieu du dos, pages vers +z, haut vers +y. `ouvert` 0..1. `nom`/`k` = dessin de la page de droite tracé à `k`. */
export function carnet(L: ListeO, M: M4, ouvert = 0, e = 1, nom: NomDessin = "machines", k = 1, gauche: NomDessin = "oiseau"): void {
  const N = tr(M, [0, 0, 0], undefined, e), C = "#7A4A28";
  if (ouvert < 0.05) { bx(L, [0, 0, 0], [0.46, 0.6, 0.15], C, "cuir", undefined, N, undefined, false); bx(L, [0.02, 0, 0], [0.45, 0.56, 0.11], "#EBD9B0", "papier", undefined, N, undefined, false); bx(L, [0.1, 0, 0], [0.05, 0.62, 0.17], "#C8923A", "cuir", undefined, N, undefined, false); return; }
  const a = (1 - ouvert) * 1.45 + 0.08;
  for (const s of [-1, 1]) { const P = tr(N, [0, 0, 0], [0, -s * a, 0]); bx(L, [s * 0.32, 0, -0.03], [0.64, 0.7, 0.04], C, "cuir", undefined, P, undefined, false); bx(L, [s * 0.305, 0, 0.01], [0.59, 0.65, 0.05], "#EBD9B0", "papier", undefined, P, undefined, false); pq(L, [s * 0.305, 0, 0.037], [0.57, 0.62], s > 0 ? texDessin(nom, k) : texDessin(gauche, 1), { M: P }); }
}
/** Une page volante ; `M` = son milieu, dessin vers +z. */
export function page(L: ListeO, M: M4, nom: NomDessin, k = 1, e = 1): void { bx(L, [0, 0, 0], [0.62 * e, 0.62 * e, 0.012 * e], "#EBD9B0", "papier", undefined, M, undefined, false); pq(L, [0, 0, 0.008 * e], [0.6 * e, 0.6 * e], texDessin(nom, k), { M }); }
/** Dessin à l'encre dressé dans l'air (plan xy de `M`, demi-côté `e`), tracé à `k` 0..1. Renvoie la pointe de la plume. `op` diminue l'épaisseur quand la matière arrive. */
export function encre(L: ListeO, M: M4, nom: NomDessin, k: number, e = 1, op = 1): V3 {
  const { traits, pointe } = traces(nom, k), ep = 0.028 * e * borne(op);
  if (ep > 0.002) for (const t of traits) for (let i = 1; i < t.length; i++) tube(L, pt(M, [t[i - 1][0] * e, t[i - 1][1] * e, 0]), pt(M, [t[i][0] * e, t[i][1] * e, 0]), ep, ENCRE, "mat");
  return pt(M, [pointe[0] * e, pointe[1] * e, 0]);
}
/**
 * Calendrier d'une naissance : l'encre se trace de `t0` à `t1`, puis la matière arrive jusqu'à `t2` (sursaut élastique). `trait` pour `encre`, `op` = épaisseur d'encre,
 * `mat` 0..1 = taille de l'objet de bois à dessiner (`tr(M, …, undefined, mat)`, ne rien dessiner sous 0,02).
 */
export function naissance(T: number, t0: number, t1: number, t2: number): { trait: number; op: number; mat: number } {
  const u = k01(T, t1, t2), r = T < t1 ? 0 : 1 - Math.exp(-(T - t1) / Math.max(0.08, (t2 - t1) * 0.3)) * Math.cos((T - t1) * 11);
  return { trait: borne((T - t0) / Math.max(0.05, t1 - t0)), op: 1 - u, mat: Math.max(0, r) };
}
/** Plume d'oie ; `M` = main (la pointe part vers -y). */
export function plumeOie(L: ListeO, M: M4, e = 1): void { tube(L, pt(M, [0, -0.2 * e, 0]), pt(M, [0.1 * e, 0.62 * e, -0.06 * e]), 0.02 * e, "#F2EAD8", "lisse"); for (let i = 0; i < 6; i++) bx(L, [0.045 * e + 0.012 * e * i, (0.16 + 0.085 * i) * e, -0.02 * e - 0.008 * e * i], [(0.13 - 0.012 * i) * e, 0.1 * e, 0.015 * e], i % 2 ? "#FFFFFF" : "#F0EAE0", "laine", [0, 0, -0.16], M, undefined, false); sp(L, [0, -0.2 * e, 0], [0.03 * e, 0.06 * e, 0.03 * e], ENCRE, "lisse", undefined, M); }
/** Pinceau ; `M` = main, poils vers -y. */
export function pinceau(L: ListeO, M: M4, c = "#8A3A2A", e = 1): void { tube(L, pt(M, [0, -0.18 * e, 0]), pt(M, [0, 0.42 * e, 0]), 0.035 * e, "#B07A42", "bois"); bx(L, [0, -0.24 * e, 0], [0.05 * e, 0.14 * e, 0.05 * e], c, "laine", undefined, M, undefined, false); cy(L, [0, -0.16 * e, 0], [0.05 * e, 0.06 * e, 0.05 * e], "#C8CCD4", "metal", undefined, M, undefined, false); }

// ------------------------------------------------------------------ Les machines (bois blond, toile écrue, cordes)
const BOIS = "#B98448", BOIS2 = "#8E5E30", TOILE = "#EADCB8", CORDE = "#A8884E";
/** Machine à ailes. `M` = milieu du berceau, nez vers +z ; le pilote est couché dessous ou debout au milieu. `bat` -1..1 = battement. Envergure 8 e. */
export function machineAiles(L: ListeO, M: M4, bat = 0, e = 1): void {
  const N = tr(M, [0, 0, 0], undefined, e);
  bx(L, [0, 0, 0.1], [0.16, 0.14, 3.0], BOIS, "bois", undefined, N, undefined, false); for (const z of [-0.7, 0.8]) bx(L, [0, 0, z], [1.7, 0.12, 0.14], BOIS, "bois", undefined, N, undefined, false);
  for (const s of [-1, 1]) bx(L, [s * 0.72, 0, 0.05], [0.12, 0.12, 1.9], BOIS2, "bois", undefined, N, undefined, false);
  for (const s of [-1, 1]) {
    const A = tr(N, [s * 0.75, 0.05, 0.3], [0, 0, s * (0.16 + 0.42 * bat)]), B = tr(A, [s * 1.75, 0, 0], [0, 0, s * (-0.12 + 0.3 * bat)]);
    tube(L, pt(A, [0, 0, 0.35]), pt(A, [s * 1.75, 0, 0.45]), 0.12 * e, BOIS, "bois"); tube(L, pt(B, [0, 0, 0.45]), pt(B, [s * 1.75, 0, -0.1]), 0.09 * e, BOIS, "bois");
    for (let i = 0; i < 4; i++) { const x = 0.25 + i * 0.44, l = 1.35 - 0.05 * i; bx(L, [s * x, -0.03, 0.4 - l / 2], [0.46, 0.03, l], i % 2 ? TOILE : "#F2E6C6", "tissu", undefined, A, undefined, false); tube(L, pt(A, [s * (x + 0.22), 0.01, 0.42]), pt(A, [s * (x + 0.26), 0, 0.35 - l]), 0.045 * e, BOIS2, "bois"); }
    for (let i = 0; i < 4; i++) { const x = 0.22 + i * 0.42, l = 1.2 - 0.22 * i; bx(L, [s * x, -0.03, 0.42 - 0.13 * i - l / 2], [0.44, 0.03, l], i % 2 ? "#F2E6C6" : TOILE, "tissu", undefined, B, undefined, false); tube(L, pt(B, [s * (x + 0.2), 0.01, 0.4 - 0.13 * i]), pt(B, [s * (x + 0.24), 0, 0.3 - 0.13 * i - l]), 0.04 * e, BOIS2, "bois"); }
    tube(L, pt(N, [s * 0.3, 0.9, 0.2]), pt(A, [s * 1.6, 0.03, 0.3]), 0.025 * e, CORDE, "tissu"); tube(L, pt(N, [s * 0.3, 0.9, 0.2]), pt(N, [s * 0.6, 0, 0.2]), 0.07 * e, BOIS2, "bois");
  }
  bx(L, [0, 0.9, 0.2], [0.8, 0.09, 0.09], BOIS2, "bois", undefined, N, undefined, false);
  for (let i = 0; i < 3; i++) bx(L, [(i - 1) * 0.36, 0.0, -1.75], [0.34, 0.03, 0.8 - 0.14 * Math.abs(i - 1)], i % 2 ? TOILE : "#F2E6C6", "tissu", [-0.08, (i - 1) * 0.22, 0], N, undefined, false);
}
/** Parachute pyramide. `M` = point où pend le sauteur (ses mains), toile au-dessus. `gonfle` 0..1. Base 3,4 e. */
export function parachute(L: ListeO, M: M4, gonfle = 1, e = 1, T = 0): void {
  const N = tr(M, [0, 0, 0], undefined, e), b = 1.7 * (0.25 + 0.75 * gonfle), h = 1.7 * (0.5 + 0.5 * gonfle), y0 = 2.1, S: V3 = [0, y0 + h, 0], C: V3[] = [[-b, y0, b], [b, y0, b], [b, y0, -b], [-b, y0, -b]];
  for (let i = 0; i < 4; i++) {
    const a = C[i], c = C[(i + 1) % 4];
    tube(L, pt(N, a), pt(N, c), 0.09 * e, BOIS, "bois"); tube(L, pt(N, a), pt(N, S), 0.07 * e, BOIS2, "bois"); tube(L, pt(N, a), pt(N, [0, 0, 0]), 0.03 * e, CORDE, "tissu");
    for (let j = 0; j < 9; j++) { const u = (j + 0.5) / 9, p: V3 = [0, 1, 2].map((q) => (a[q] + c[q]) / 2 * (1 - u) + S[q] * u) as V3, l = 2 * b * (1 - u), g = Math.atan2(c[0] - a[0], c[2] - a[2]), dv = h / 9, dh = b / 9, bo = 0.05 * Math.sin(T * 5 + j) * gonfle; bx(L, [p[0], p[1] + bo * 0.3, p[2]], [0.035, Math.hypot(dv, dh) + 0.03, l + 0.02], j % 2 ? TOILE : "#F4E8C8", "tissu", undefined, tr(N, [0, 0, 0]), undefined, false); L.b[L.b.length - 1].m = tr(N, p, [0, g, 0]).multiply(tr(null, [0, 0, 0], [0, 0, Math.atan2(dh, dv)])).multiply(tr(null, [0, 0, 0], undefined, [0.035, Math.hypot(dv, dh) + 0.03, l + 0.02])); }
  }
}
/** Grande vis de toile. `M` = centre de la plateforme au sol ; `a` = angle de rotation. Rayon 1,9 e, hauteur 4,6 e. La plateforme porte les deux gars (y = 0,34 e). */
export function visAerienne(L: ListeO, M: M4, a = 0, e = 1): void {
  const N = tr(M, [0, 0, 0], undefined, e), R = tr(N, [0, 0, 0], [0, -a, 0]);
  cy(L, [0, 0.2, 0], [4.3, 0.24, 4.3], BOIS, "bois", undefined, N, undefined, false); cy(L, [0, 0.33, 0], [4.1, 0.04, 4.1], "#C89658", "bois", undefined, N, undefined, false); cy(L, [0, 2.5, 0], [0.16, 4.5, 0.16], BOIS2, "bois", undefined, R, undefined, false);
  for (let i = 0; i < 2; i++) bx(L, [0, 1.15, 0], [3.3, 0.1, 0.12], BOIS2, "bois", [0, (i * PI) / 2, 0], R, undefined, false); // barres que l'on pousse
  const n = 44;
  for (let i = 0; i < n; i++) { const u = i / n, g = u * 3.6 * PI, r = 1.95 - 1.15 * u, w = (3.6 * PI * r) / n + 0.06; bx(L, [0, 0, r / 2], [w, 0.035, r], i % 4 === 0 ? "#D8C89C" : TOILE, "tissu", [0.06, 0, 0], tr(R, [0, 2.0 + 2.5 * u, 0], [0, g, 0]), undefined, false); if (i % 4 === 0) tube(L, pt(R, [0, 2.0 + 2.5 * u, 0]), pt(R, [Math.sin(g) * r, 2.0 + 2.5 * u - 0.06 * r, Math.cos(g) * r]), 0.05 * e, BOIS2, "bois"); }
}
/** Char couvert. `M` = centre au sol, avant vers +z. `tour` = angle des roues, `man` = angle de la manivelle. Rayon 2,1 e, hauteur 2,7 e. */
export function charCouvert(L: ListeO, M: M4, tour = 0, man = 0, e = 1): void {
  const N = tr(M, [0, 0, 0], undefined, e), n = 20;
  for (let i = 0; i < n; i++) { const g = (i * 2 * PI) / n, P = tr(N, [0, 0, 0], [0, g, 0]); for (let j = 0; j < 5; j++) { const u = j / 5, r = 2.1 * (1 - u * 0.86), r2 = 2.1 * (1 - (u + 0.2) * 0.86); bx(L, [0, 0.75 + 1.75 * (u + 0.1), (r + r2) / 2], [(2 * PI * (r + r2)) / 2 / n + 0.03, 0.48, 0.08], (i + j) % 3 ? BOIS : "#A87440", "bois", [-Math.atan2(r - r2, 0.35), 0, 0], P, undefined, false); } if (i % 2 === 0) { cy(L, [0, 0.62, 1.95], [0.2, 0.7, 0.2], "#6A6E76", "metal", [PI / 2, 0, 0], P, undefined, false); cy(L, [0, 0.62, 2.31], [0.12, 0.03, 0.12], "#15151A", "mat", [PI / 2, 0, 0], P, undefined, false); } }
  cy(L, [0, 0.42, 0], [4.1, 0.2, 4.1], BOIS2, "bois", undefined, N, undefined, false); cy(L, [0, 2.62, 0], [0.62, 0.4, 0.62], BOIS2, "bois", undefined, N, undefined, false); cy(L, [0, 2.86, 0], [0.78, 0.1, 0.78], "#6A4422", "bois", undefined, N, undefined, false);
  for (const s of [-1, 1]) for (const z of [-0.9, 0.9]) roue(L, tr(N, [s * 1.2, 0.36, z], [0, PI / 2, 0]), 0.36, tour);
  const K = tr(N, [2.12, 0.95, -0.2], [man, 0, 0]); bx(L, [0.06, 0.18, 0], [0.08, 0.44, 0.08], "#6A6E76", "metal", undefined, K, undefined, false); bx(L, [0.2, 0.38, 0], [0.32, 0.09, 0.09], BOIS2, "bois", undefined, K, undefined, false);
}
/** Roue de bois à rayons, axe z. */
export function roue(L: ListeO, M: M4, r: number, a = 0, c = BOIS2): void { const N = tr(M, [0, 0, 0], [0, 0, a]), n = 14; for (let i = 0; i < n; i++) { const g = (i * 2 * PI) / n; bx(L, [Math.cos(g) * r * 0.9, Math.sin(g) * r * 0.9, 0], [r * 0.18, (2 * PI * r) / n + 0.01, 0.13], c, "bois", [0, 0, g], N, undefined, false); if (i % 2 === 0) bx(L, [Math.cos(g) * r * 0.45, Math.sin(g) * r * 0.45, 0], [r * 0.9, r * 0.12, 0.07], BOIS, "bois", [0, 0, g], N, undefined, false); } cy(L, [0, 0, 0], [r * 0.36, 0.2, r * 0.36], "#6A6E76", "metal", [PI / 2, 0, 0], N, undefined, false); }
/** Engrenage de bois ou de laiton, axe z. */
export function engrenage(L: ListeO, M: M4, r: number, a = 0, n = 12, c = "#C8923A", k: Fam = "metal"): void { const N = tr(M, [0, 0, 0], [0, 0, a]); cy(L, [0, 0, 0], [1.7 * r, 0.12, 1.7 * r], c, k, [PI / 2, 0, 0], N, undefined, false); for (let i = 0; i < n; i++) { const g = (i * 2 * PI) / n; bx(L, [Math.cos(g) * r * 0.94, Math.sin(g) * r * 0.94, 0], [r * 0.24, r * 0.26, 0.12], c, k, [0, 0, g], N, undefined, false); } cy(L, [0, 0, 0.05], [0.4 * r, 0.12, 0.4 * r], "#8A5E22", k, [PI / 2, 0, 0], N, undefined, false); }
/** Le chevalier mécanique : un `acteur` en armure. `visiere` 0..1 = ouverte ; `torse` 0..1 = plastron ouvert sur les engrenages ; `a` = angle des engrenages. */
const ACIER: Style = { peau: "#B8BEC8", poil: "#8A909A", coupe: "chauve", tenue: "tshirt", haut: "#AEB4BE", bas: "#9AA0AA", pied: "#7E848E", c2: "#C8923A", mhaut: "metal", mbas: "metal" };
export function chevalier(id: string, p: V3, ry: number, ech: number, pose: Pose, o: Partial<ActeurM> & { rx?: number; visiere?: number; ouvert?: number; a?: number } = {}): ActeurM {
  const { visiere = 0, ouvert = 0, a = 0, plus, ...r } = o;
  return acteur(id, p, ry, ech, pose, ACIER, F("normal", "plat", "ferme"), { ...r, plus: (L, sq, T) => {
    const H = sq.tete, B = (q: V3, s: V3, c = "#C2C8D2", rr?: V3, M: M4 = H) => bx(L, q, s, c, "metal", rr, M, undefined, false);
    B([0, 0.42, 0.0], [0.94, 0.92, 0.94]); B([0, 0.92, 0], [0.74, 0.16, 0.74]); B([0, 1.02, -0.05], [0.12, 0.2, 0.9], "#C8923A"); B([0, 0.42, 0.475], [0.72, 0.42, 0.02], "#15151C");
    if (visiere > 0.02) { for (const s of [-1, 1]) sp(L, [s * 0.18, 0.46, 0.49], [0.12, 0.12, 0.06], "#FFD98A", "lum", undefined, H, 1.4); }
    const V = tr(H, [0, 0.62, 0], [-1.25 * visiere, 0, 0]); B([0, -0.16, 0.5], [0.8, 0.5, 0.08], "#AAB0BC", undefined, V); for (const y of [-0.06, -0.18]) B([0, y, 0.545], [0.56, 0.045, 0.02], "#15151C", undefined, V);
    for (const s of [-1, 1]) { sp(L, [s * 0.66, 0.96, 0], [0.52, 0.44, 0.56], "#C2C8D2", "metal", undefined, sq.torse); }
    if (ouvert < 0.98) { B([0, 0.54, 0.27], [0.86 * (1 - ouvert) + 0.02, 0.84, 0.12], "#C2C8D2", undefined, sq.torse); }
    if (ouvert > 0.02) { B([0, 0.52, 0.262], [0.74, 0.76, 0.02], "#2A2420", undefined, sq.torse); engrenage(L, tr(sq.torse, [-0.14, 0.62, 0.3]), 0.2, a, 10); engrenage(L, tr(sq.torse, [0.16, 0.44, 0.31]), 0.16, -a * 1.25, 8, "#D8A850"); for (const s of [-1, 1]) tube(L, pt(sq.torse, [s * 0.1, 0.6, 0.33]), pt(sq.torse, [s * 0.34, 0.9, 0.3]), 0.03 * ech, CORDE, "tissu"); }
    plus?.(L, sq, T);
  } });
}

// ------------------------------------------------------------------ Fil rouge n°2 : LA JOCONDE, et l'atelier
/** Le tableau. `M` = milieu, image vers +z. `fait` 0..1 = part peinte, `fumee` 0..1 = sfumato. `cadre` = cadre doré (au Louvre seulement). 0,77 x 1,08 u pour e = 1. */
export function joconde(L: ListeO, M: M4, e = 1, fait = 1, fumee = 1, cadre = false): void {
  const N = tr(M, [0, 0, 0], undefined, e); bx(L, [0, 0, -0.03], [0.8, 1.11, 0.05], "#A8763E", "bois", undefined, N, undefined, false); pq(L, [0, 0, 0.001], [0.77, 1.08], fait < 0.01 ? texBoisNu() : texJoconde(fait, fumee), { M: N });
  if (cadre) { for (const s of [-1, 1]) { bx(L, [s * 0.47, 0, 0.01], [0.16, 1.4, 0.14], "#D8A840", "metal", undefined, N, undefined, false); bx(L, [0, s * 0.63, 0.01], [1.1, 0.16, 0.14], "#D8A840", "metal", undefined, N, undefined, false); bx(L, [s * 0.4, 0, 0.05], [0.03, 1.14, 0.08], "#F6D97A", "metal", undefined, N, undefined, false); } }
}
/** Chevalet ; `M` = sol, face +z. Renvoie le repère du milieu du tableau posé dessus (hauteur `h`). */
export function chevalet(L: ListeO, M: M4, h = 1.75, e = 1): M4 {
  const N = tr(M, [0, 0, 0], undefined, e); for (const s of [-1, 1]) tube(L, pt(N, [s * 0.62, 0, 0.3]), pt(N, [s * 0.1, 2.75, -0.1]), 0.09 * e, BOIS2, "bois"); tube(L, pt(N, [0, 0, -0.85]), pt(N, [0, 2.6, -0.12]), 0.09 * e, BOIS2, "bois"); bx(L, [0, h - 0.6, 0.22], [1.2, 0.09, 0.2], BOIS, "bois", undefined, N, undefined, false); bx(L, [0, 0.55, 0.22], [1.0, 0.08, 0.08], BOIS2, "bois", undefined, N, undefined, false);
  return tr(N, [0, h, 0.2], [-0.12, 0, 0]);
}
/** Bougie allumée ; renvoie la flamme (éclairer avec `lampeBougie`). `f` 0..1 = flamme. */
export function bougie(L: ListeO, p: V3, T: number, e = 1, f = 1): V3 {
  cy(L, [p[0], p[1] + 0.02 * e, p[2]], [0.3 * e, 0.04 * e, 0.3 * e], "#C8923A", "metal", undefined, null, undefined, false); cy(L, [p[0], p[1] + 0.2 * e, p[2]], [0.12 * e, 0.34 * e, 0.12 * e], "#F6EED8", "lisse", undefined, null, undefined, false);
  const q: V3 = [p[0] + 0.012 * e * Math.sin(T * 7), p[1] + 0.46 * e, p[2]]; if (f > 0.03) { sp(L, q, [0.08 * e * f, (0.17 + 0.02 * Math.sin(T * 11)) * e * f, 0.08 * e * f], "#FFC85A", "lum", undefined, null, 1.8); sp(L, [q[0], q[1] - 0.03 * e, q[2]], [0.045 * e * f, 0.08 * e * f, 0.045 * e * f], "#FFF6DC", "lum", undefined, null, 2.2); }
  return q;
}
export const lampeBougie = (p: V3, T: number, k = 1): { p: V3; c: string; i: number; dd: number } => ({ p, c: "#FFB45A", i: 3.4 * k * (1 + 0.07 * Math.sin(T * 9.3) + 0.04 * Math.sin(T * 17)), dd: 9 });
