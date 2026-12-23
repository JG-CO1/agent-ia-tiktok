/**
 * SERENA WILLIAMS — boîte à outils commune aux six lieux : les deux sœurs à tous les âges, la famille, et le TENNIS :
 * service, coup droit, revers à deux mains, attente, course ; raquette, balle qui rebondit vraiment (et vieille balle qui ne rebondit plus), court, filet, stade, trophées.
 * Trois fils rouges : LA VIEILLE BALLE (`balle(…, true)`, `mou`), LES PAS DE VENUS (`empreintes`), LES COULEURS (Venus = turquoise ; Serena la copie, puis trouve la sienne : corail).
 * Tout est fonction de T. Aucune ressemblance recherchée, aucun logo, aucune marque, aucun vrai trophée copié.
 * Échelle : adulte 1 (≈ 2,9 u ; 1 m ≈ 1,6 u). Venus est TOUJOURS plus grande que Serena. PUR (sauf textures de toile.ts).
 */
import { acteur, F, type ActeurM, type Face, type Style } from "../atelier/persos";
import { bx, cy, pq, sp, tube, type Fam, type ListeO } from "../atelier/dessin";
import { PI, alea, borne, debout, k01, lisse, marche, mel, pt, tr, type M4, type Pose, type V3 } from "../fleurs/poses";
import { bond, brasVers, mainDe, mixP, regarde, squelette } from "../physique/mouvement";
import { foule, gradins, medaille, photos, victoire } from "../ali/commun";
import { coupe, course, leveCoupe, mat, tientCoupe, vol } from "../zidane/commun";
import { casquette, medailles, point } from "../bolt/commun";
import { texFilet, texFoule, texGrillage, texTableau } from "./toile";

export { acteur, F, bond, brasVers, casquette, coupe, course, foule, gradins, leveCoupe, mainDe, mat, medaille, medailles, mixP, photos, point, regarde, tientCoupe, victoire, vol };
export type { ActeurM, Face, Style };
type Sq = ReturnType<typeof squelette>;

// ------------------------------------------------------------------ Les deux sœurs
export const CORAIL = "#F0567A", TURQ = "#22B8B4", OR = "#E8B83A";
const s = { peau: "#8E5C3E", iris: "#3A2418", poil: "#17110F" } as const, v = { peau: "#7A4C32", iris: "#33201A", poil: "#17110F" } as const;
export const SERENA = {
  /** bébé et 3 ans : tout en turquoise, comme Venus, deux tailles trop grand (elle copie) */ petite: { ...s, coupe: "couettes", tenue: "robe", haut: TURQ, bas: TURQ, jupe: TURQ, pied: "#FFFFFF", c2: "#FFFFFF", c3: TURQ, court: true, bras: true } as Style,
  /** 6 à 9 ans, Compton : tee-shirt turquoise délavé, jupette blanche ; perles aux tresses (`perles`) */ compton: { ...s, coupe: "tresses", tenue: "robe", haut: "#5CC4BE", bas: "#F2EEE4", jupe: "#F2EEE4", pied: "#F2EEE4", c2: "#FFFFFF", c3: TURQ, court: true, bras: true } as Style,
  /** 10 à 16 ans, la Floride */ ado: { ...s, coupe: "tresses", tenue: "robe", haut: "#3FB4C0", bas: "#FFFFFF", jupe: "#FFFFFF", pied: "#FFFFFF", c2: "#FFFFFF", c3: "#FFFFFF", court: true, bras: true } as Style,
  /** 17 ans, New York 1999 : POUR LA PREMIÈRE FOIS sa couleur à elle, corail */ dix_sept: { ...s, coupe: "tresses", tenue: "robe", haut: CORAIL, bas: CORAIL, jupe: "#FFFFFF", pied: "#FFFFFF", c2: "#FFFFFF", c3: "#FFFFFF", court: true, bras: true } as Style,
  /** adulte, en match : corail et blanc (terre, dur) */ match: { ...s, coupe: "queue", tenue: "robe", haut: CORAIL, bas: CORAIL, jupe: CORAIL, pied: "#FFFFFF", c2: "#FFFFFF", c3: "#FFFFFF", court: true, bras: true, carrure: 1.12 } as Style,
  /** Wimbledon : tout en blanc, élastique corail */ blanc: { ...s, coupe: "queue", tenue: "robe", haut: "#FBFBF6", bas: "#FBFBF6", jupe: "#FBFBF6", pied: "#FFFFFF", c2: "#F2F2EC", c3: CORAIL, court: true, bras: true, carrure: 1.12 } as Style,
  /** Melbourne 2017 : jaune solaire */ melbourne: { ...s, coupe: "queue", tenue: "robe", haut: "#F6C832", bas: "#F6C832", jupe: "#F6C832", pied: "#FFFFFF", c2: "#1E2430", c3: "#1E2430", court: true, bras: true, carrure: 1.12 } as Style,
  /** chez elle, à l'hôpital, au voyage : tee-shirt et pantalon doux */ ville: { ...s, coupe: "boucles", tenue: "tshirt", haut: "#F4E6D8", bas: "#4A5470", pied: "#F2EEE4", c2: CORAIL } as Style,
  /** le soir des coupes, les voyages : veste corail */ veste: { ...s, coupe: "boucles", tenue: "veste", haut: CORAIL, bas: "#2A2E3C", pied: "#F2EEE4", c2: "#FFFFFF" } as Style,
  /** 2026, 44 ans : robe nuit à bande dorée */ retour: { ...s, coupe: "queue", tenue: "robe", haut: "#2A2E5A", bas: "#2A2E5A", jupe: CORAIL, pied: "#FFFFFF", c2: OR, c3: OR, court: true, bras: true, carrure: 1.1 } as Style,
};
export const VENUS = {
  petite: { ...v, coupe: "couettes", tenue: "robe", haut: TURQ, bas: TURQ, jupe: TURQ, pied: "#FFFFFF", c2: "#FFFFFF", c3: TURQ, court: true, bras: true } as Style,
  compton: { ...v, coupe: "tresses", tenue: "robe", haut: TURQ, bas: "#FFFFFF", jupe: "#FFFFFF", pied: "#F2EEE4", c2: "#FFFFFF", c3: TURQ, court: true, bras: true } as Style,
  ado: { ...v, coupe: "tresses", tenue: "robe", haut: "#1E9EA8", bas: "#1E9EA8", jupe: "#FFFFFF", pied: "#FFFFFF", c2: "#FFFFFF", c3: "#FFFFFF", court: true, bras: true } as Style,
  match: { ...v, coupe: "chignon", tenue: "robe", haut: TURQ, bas: TURQ, jupe: TURQ, pied: "#FFFFFF", c2: "#FFFFFF", c3: "#FFFFFF", court: true, bras: true } as Style,
  blanc: { ...v, coupe: "chignon", tenue: "robe", haut: "#FBFBF6", bas: "#FBFBF6", jupe: "#FBFBF6", pied: "#FFFFFF", c2: "#F2F2EC", c3: TURQ, court: true, bras: true } as Style,
  /** dans les tribunes, en ville */ ville: { ...v, coupe: "chignon", tenue: "veste", haut: "#1E8A94", bas: "#2A2E3C", pied: "#F2EEE4", c2: "#FFFFFF", c3: TURQ } as Style,
  /** 2026, 46 ans */ retour: { ...v, coupe: "chignon", tenue: "robe", haut: "#1E6E7A", bas: "#1E6E7A", jupe: TURQ, pied: "#FFFFFF", c2: OR, c3: OR, court: true, bras: true } as Style,
};
/** Tailles : [Serena, Venus] au même moment. Jamais Serena plus grande. */
export const ECH = { bebe: 0.36, trois: [0.5, 0.58] as const, neuf: [0.7, 0.8] as const, ado: [0.88, 0.98] as const, adulte: [1, 1.1] as const, olympiaBebe: 0.34, olympia: 0.66, adira: 0.5 };
export const GENS = {
  /** Richard, le père : grand, polo blanc, short bleu, casquette (`casquette(L, sq, "#F2EEE4")`) */ pere: { peau: "#6E4630", iris: "#2E1C12", poil: "#17110F", coupe: "court", tenue: "tshirt", haut: "#F4F0E6", bas: "#2E4A7A", pied: "#F2EEE4", c2: "#C8323A", court: true, carrure: 1.14 } as Style,
  /** Richard à la maison, devant la télé */ pereMaison: { peau: "#6E4630", iris: "#2E1C12", poil: "#17110F", coupe: "court", tenue: "chemise", haut: "#C87A3A", bas: "#5A4A3E", pied: "#3A2A20", c2: "#E8A05A", carrure: 1.14 } as Style,
  /** la maman (elle ne parle pas, on ne la nomme pas : le récit ne le fait pas) */ mere: { peau: "#83553A", iris: "#33201A", poil: "#17110F", coupe: "boucles", tenue: "robe", haut: "#7A5AA8", bas: "#7A5AA8", jupe: "#7A5AA8", pied: "#F2E6D0", c2: "#FFFFFF" } as Style,
  /** YETUNDE, la grande sœur : jaune soleil, toujours un ruban jaune ; digne, lumineuse, jamais sa mort à l'image */ yetunde: { peau: "#83553A", iris: "#33201A", poil: "#17110F", coupe: "queue", tenue: "pull", haut: "#F6C23A", bas: "#4A5A7A", pied: "#F2EEE4", c2: "#FFE08A", c3: "#F6C23A" } as Style,
  /** les deux autres grandes sœurs */ soeur2: { peau: "#7A4E34", iris: "#33201A", poil: "#17110F", coupe: "couettes", tenue: "tshirt", haut: "#E87A5A", bas: "#F2EEE4", pied: "#F2EEE4", c2: "#FFFFFF", c3: "#E87A5A" } as Style,
  soeur3: { peau: "#8E5C3E", iris: "#33201A", poil: "#17110F", coupe: "chignon", tenue: "tshirt", haut: "#8AC86A", bas: "#3A4658", pied: "#F2EEE4", c2: "#FFFFFF", c3: "#8AC86A" } as Style,
  /** Rick Macci, le coach de Floride : polo rouge, casquette blanche */ macci: { peau: "#EBC09A", iris: "#4A6A8A", poil: "#8A5E34", coupe: "court", tenue: "tshirt", haut: "#C8323A", bas: "#F2EEE4", pied: "#FFFFFF", c2: "#FFFFFF", court: true } as Style,
  /** Olympia, 8 ans en 2026 */ olympia: { peau: "#C08A62", iris: "#4A3020", poil: "#2A1C14", coupe: "boucles", tenue: "robe", haut: "#B88AE0", bas: "#B88AE0", jupe: "#B88AE0", pied: "#FFFFFF", c2: "#FFFFFF" } as Style,
  /** Adira, la petite */ adira: { peau: "#C08A62", iris: "#4A3020", poil: "#2A1C14", coupe: "couettes", tenue: "robe", haut: "#F6A8C0", bas: "#F6A8C0", jupe: "#F6A8C0", pied: "#FFFFFF", c2: "#FFFFFF", c3: "#FFFFFF" } as Style,
  /** infirmière, médecin */ soin: { peau: "#E2B08A", iris: "#4A6A5A", poil: "#5E4630", coupe: "chignon", tenue: "blouse", haut: "#A8D8D0", bas: "#A8D8D0", pied: "#FFFFFF", c2: "#FFFFFF" } as Style,
  /** arbitre sur sa chaise */ arbitre: { peau: "#EBC09A", iris: "#4A6A5A", poil: "#6A5A4A", coupe: "court", tenue: "veste", haut: "#26407A", bas: "#F2EEE4", pied: "#3A2A20", c2: "#FFFFFF" } as Style,
};
/** Les gars du quartier (Compton) : tee-shirts larges unis, bandanas INTERDITS (aucune couleur de gang réelle : ni rouge, ni bleu). D'abord bras croisés, puis gardiens attendris. */
export const GARS: Style[] = ["#6A6E76", "#8A7A5A", "#4E6A52", "#7A5A7A"].map((haut, i) => ({ peau: ["#6E4630", "#A06A44", "#7A5038", "#C08A60"][i], iris: "#2E1C12", poil: "#17110F", coupe: (["degrade", "court", "tresses", "chauve"] as const)[i], tenue: "tshirt", haut, bas: ["#3A3E4A", "#5A5444", "#2E3230", "#44404E"][i], pied: "#F2EEE4", c2: "#E8E4DA", carrure: 1.16 }) as Style);
/** Adversaires : dignes, sans nom, une couleur unie chacune. */
export const adversaire = (i: number): Style => ({ peau: ["#F0C8A4", "#EBC09A", "#D8A070", "#F2D2B4", "#E2B08A"][i % 5], iris: "#4A6A8A", poil: ["#E8C070", "#5E4630", "#2A1E18", "#C2803E", "#17110F"][i % 5], coupe: (["queue", "chignon", "queue", "couettes", "chignon"] as const)[i % 5], tenue: "robe", haut: ["#4A7AC8", "#7AB84A", "#8A5AB8", "#E8E4DA", "#D8A03A"][i % 5], bas: "#FFFFFF", jupe: ["#4A7AC8", "#7AB84A", "#8A5AB8", "#E8E4DA", "#D8A03A"][i % 5], pied: "#FFFFFF", c2: "#FFFFFF", c3: "#FFFFFF", court: true, bras: true });

/** Perles blanches au bout des tresses (enfance, 1999) : elles cliquettent quand elle bouge. Dans `plus`, avec la coupe « tresses ». */
export function perles(L: ListeO, sq: Sq, T: number, c = "#FFFFFF", vif = 0.3): void { for (const q of [-1, 1]) for (let i = 0; i < 5; i++) { const b = vif * 0.12 * Math.sin(T * 9 + i * 1.7 + q); sp(L, [q * (0.6 + 0.02 * i) + b, -0.2 - 0.1 * (i % 3), -0.06 + 0.09 * (i - 2)], [0.13, 0.13, 0.13], i % 2 ? c : "#E4F6F4", "lisse", undefined, sq.tete); } }

// ------------------------------------------------------------------ Raquette et balle
export type Poignet = [number, number];
const REPOS: Poignet = [-0.18, 0];
/** Raquette ; `M` = main (`mainDe(sq, "d")`) : le tamis part dans l'axe de l'avant-bras (−y). `po` = poignet [bascule, écart latéral] : au coup droit et au revers le manche part sur le CÔTÉ et le tamis regarde devant (géré par les gestes). `e` = taille (petite Serena de 3 ans : 1,15 à taille d'adulte, exprès). */
export function raquette(L: ListeO, M: M4, c = "#26282E", e = 1, po: Poignet = REPOS): M4 {
  const N = tr(M, [0, 0, 0.04], [po[0], 0, po[1]], e); cy(L, [0, -0.1, 0], [0.09, 0.5, 0.09], "#2A2420", "cuir", undefined, N, undefined, false);
  for (const q of [-1, 1]) tube(L, pt(N, [q * 0.03, -0.34, 0]), pt(N, [q * 0.17, -0.62, 0]), 0.055 * e, c, "lisse");
  const n = 14, R = (i: number): V3 => { const a = (i / n) * 2 * PI; return pt(N, [0.29 * Math.sin(a), -0.95 + 0.38 * Math.cos(a), 0]); }; for (let i = 0; i < n; i++) tube(L, R(i), R(i + 1), 0.06 * e, c, "lisse");
  for (let i = -3; i <= 3; i++) { const x = i * 0.075, h = 0.36 * Math.sqrt(Math.max(0, 1 - (x / 0.29) ** 2)); bx(L, [x, -0.95, 0], [0.012, 2 * h, 0.012], "#F4F2EA", "tissu", undefined, N, undefined, false); } for (let j = -4; j <= 4; j++) { const y = j * 0.078, w = 0.28 * Math.sqrt(Math.max(0, 1 - (y / 0.38) ** 2)); bx(L, [0, -0.95 + y, 0], [2 * w, 0.012, 0.012], "#F4F2EA", "tissu", undefined, N, undefined, false); }
  return N;
}
/** Joueuse posée : acteur + son poignet et la taille de sa raquette. */
export type Joueuse = ActeurM & { po: Poignet; eRaq: number };
/** Centre du tamis (monde) d'une joueuse, à l'instant où elle a été calculée. Pour viser la balle : `tamis(joueuse(... geste: coupDroit(t0, t0) ...))`. */
export const tamis = (a: Joueuse): V3 => pt(tr(mainDe(a.sq as Sq, "d"), [0, 0, 0.04], [a.po[0], 0, a.po[1]], a.eRaq), [0, -0.95, 0]);
export const RB = 0.13;
/** Balle de tennis. `usee` = LA VIEILLE BALLE du film : grise, pelée, une rustine, un peu dégonflée. `p` = centre ; `e` jusqu'à 4 pour les gros plans. */
export function balle(L: ListeO, p: V3, rot = 0, usee = false, e = 1): void {
  const M = tr(null, p, [rot, 0.5, 0.3], e), d = 2 * RB, c = usee ? "#A8A878" : "#D8F03A"; sp(L, [0, 0, 0], usee ? [d, d * 0.93, d] : [d, d, d], c, "laine", undefined, M);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI, q: V3 = [RB * 0.99 * Math.cos(a), RB * 0.42 * Math.sin(2 * a), RB * 0.9 * Math.sin(a)]; const k = (RB * 1.0) / Math.hypot(...q); sp(L, [q[0] * k, q[1] * k, q[2] * k], [0.05, 0.03, 0.05], usee ? "#D8D4C0" : "#FBFBF0", "mat", undefined, M); }
  if (usee) { sp(L, [0.05, 0.06, 0.09], [0.1, 0.09, 0.06], "#8A8A68", "mat", undefined, M); sp(L, [-0.08, -0.03, 0.08], [0.08, 0.1, 0.06], "#94906C", "mat", undefined, M); bx(L, [0.02, 0.1, 0.06], [0.08, 0.03, 0.06], "#C8B088", "tissu", [0.5, 0.3, 0], M, undefined, false); }
}
/** Une balle qu'on lâche de la hauteur `h` : neuve, elle rebondit haut ; `usee`, elle fait « pof » et reste presque au sol. Renvoie le centre. */
export function mou(T: number, t0: number, p: V3, h: number, usee = false, dir: V3 = [0, 0, 0]): V3 {
  let u = Math.max(0, T - t0), H = h, d = Math.sqrt((2 * H) / 20), y = 0; if (u < d) y = H - 10 * u * u; else { u -= d; for (let i = 0; i < 10; i++) { H *= usee ? 0.1 : 0.62; d = 2 * Math.sqrt((2 * H) / 20); if (u < d) { y = 10 * u * (d - u); break; } u -= d; } }
  const q = 1 - Math.exp(-1.1 * Math.max(0, T - t0)); return [p[0] + dir[0] * q, p[1] + RB + Math.max(0, y), p[2] + dir[2] * q];
}
/** Échange : la balle va d'une frappe à la suivante AVEC son rebond (aux 2/3 du chemin, dans le court). `F` = frappes successives { t, p (centre du tamis à l'impact : `tamis`) }, `volee` = sans rebond. Renvoie le centre et `rebond` = instant du dernier rebond (son, poussière). */
export function echange(T: number, FR: Array<{ t: number; p: V3; volee?: boolean }>, usee = false): { p: V3; rebond: number; i: number } {
  let i = 0; while (i < FR.length - 2 && T >= FR[i + 1].t) i++;
  const a = FR[i], b = FR[i + 1] ?? a, D = Math.max(0.05, b.t - a.t), u = borne((T - a.t) / D);
  if (b.volee) return { p: [mel(a.p[0], b.p[0], u), mel(a.p[1], b.p[1], u) + 1.1 * 4 * u * (1 - u) * 0.5, mel(a.p[2], b.p[2], u)], rebond: -9, i };
  const kr = 0.66, r: V3 = [mel(a.p[0], b.p[0], kr), RB, mel(a.p[2], b.p[2], kr)], tr0 = a.t + 0.6 * D;
  if (u < 0.6) { const w = u / 0.6; return { p: [mel(a.p[0], r[0], w), mel(a.p[1], r[1], w) + 4 * w * (1 - w) * borne(0.3 + 0.35 * D, 0.3, 1.4), mel(a.p[2], r[2], w)], rebond: -9, i }; }
  const w = (u - 0.6) / 0.4; return { p: [mel(r[0], b.p[0], w), mel(r[1], b.p[1], w) + 4 * w * (1 - w) * (usee ? 0.02 : 0.28), mel(r[2], b.p[2], w)], rebond: tr0, i };
}
/** Petite poussière au rebond (`c` : ocre sur terre, craie blanche sur ligne ou herbe). */
export function poussiere(L: ListeO, T: number, t0: number, p: V3, c = "#D8814E", force = 1): void { const u = T - t0; if (u < 0 || u > 0.7) return; for (let i = 0; i < 9; i++) { const a = i * 0.7, r = 0.5 * u * (1 + alea(i)) * force; sp(L, [p[0] + r * Math.sin(a), p[1] + 0.05 + (0.9 * u - 1.3 * u * u) * alea(i * 3) * force, p[2] + r * Math.cos(a)], [0.09, 0.09, 0.09], c, "mat", undefined, null); } }
/** Traînée de lumière d'une balle frappée très fort : `P` = positions passées, de la plus récente à la plus ancienne. */
export function sillage(L: ListeO, P: V3[], c = "#F0FF8A", k = 1): void { for (let i = 0; i + 1 < P.length; i++) tube(L, P[i], P[i + 1], 0.16 * (1 - i / P.length), c, "lum", 2.2 * k * (1 - i / P.length)); }

// ------------------------------------------------------------------ Les gestes (droitière). u = T − t0, t0 = INSTANT DE L'IMPACT
const EN_GARDE = (T: number): Pose => ({ ...debout(T), y: -0.09 + 0.03 * Math.abs(Math.sin(T * 5)), torse: 0.24, bg: [-0.85, -0.12, -0.75], bd: [-0.85, -0.12, -0.75], jg: [-0.34, 0.2, 0.55], jd: [-0.34, 0.2, 0.55], pg: 0, pd: 0 });
/** Attente en appui, raquette devant, petits sauts d'un pied sur l'autre. */
export const attente = EN_GARDE;
export type Geste = { pose: Pose; dry: number; y: number; po: Poignet };
/** Poignet autour de l'impact : le manche passe sur le côté `s` (−1 : droite), tamis face au filet. */
const poignet = (u: number, s: number): Poignet => { const k = u < 0 ? lisse(borne((u + 0.45) / 0.35)) : 1 - lisse(borne((u - 0.05) / 0.2)); return [mel(-0.18, 1.15, k), s * 1.25 * k]; };
const suite = (u: number, K: Array<[number, Pose, number]>): { pose: Pose; dry: number } => { if (u <= K[0][0]) return { pose: K[0][1], dry: K[0][2] }; for (let i = 0; i + 1 < K.length; i++) if (u < K[i + 1][0]) { const k = lisse((u - K[i][0]) / (K[i + 1][0] - K[i][0])); return { pose: mixP(K[i][1], K[i + 1][1], k), dry: mel(K[i][2], K[i + 1][2], k) }; } const z = K[K.length - 1]; return { pose: z[1], dry: z[2] }; };
/** SERVICE : lancer de balle (−1,0 s), position d'attaque (−0,45 s), impact à 0 (bras tendu, elle décolle), fin de geste (+0,35 s). Ajoute `dry` à `ry` et `y` à la hauteur des pieds. */
export function service(T: number, t0: number): Geste {
  const g = EN_GARDE(T), u = T - t0, P = (q: Partial<Pose>): Pose => ({ ...g, pg: 0, pd: 0, ...q });
  const { pose, dry } = suite(u, [[-1.5, P({ bg: [-0.8, -0.2, -0.5], bd: [-0.7, -0.1, -0.7] }), -0.35], [-1.0, P({ y: -0.05, torse: 0.08, bg: [-1.6, 0, 0], bd: [0.5, 0.5, -0.5] }), -0.75], [-0.45, P({ y: -0.2, torse: -0.24, tete: [0.2, -0.4, 0], bg: [-2.95, 0.05, 0], bd: [-1.2, 1.15, -2.1], jg: [-0.5, 0.1, 0.95], jd: [-0.3, 0.12, 0.85] }), -0.85], [-0.12, P({ y: 0.02, torse: -0.1, tete: [0.1, -0.45, 0], bg: [-2.0, 0.1, -0.8], bd: [-2.3, 0.5, -1.7], jg: [0.05, 0.05, 0.15], jd: [0.1, 0.05, 0.2], pg: 0.6, pd: 0.6 }), -0.3], [0, P({ y: 0.03, torse: 0.12, tete: [0, -0.35, 0], bg: [-0.6, 0.1, -1.3], bd: [-2.98, 0.06, -0.02], jg: [0.05, 0.05, 0.1], jd: [0.25, 0.05, 0.5], pg: 0.8, pd: 0.9 }), 0.1], [0.32, P({ y: -0.14, torse: 0.62, tete: [0, -0.3, 0], bg: [-0.3, 0.2, -1.0], bd: [-0.75, -0.55, -0.35], jg: [-0.55, 0.05, 0.7], jd: [0.55, 0.05, 0.85], pg: 0, pd: 0.9 }), 0.45], [0.85, g, 0]]);
  return { pose, dry, po: REPOS, y: 0.34 * borne(1 - Math.abs(u + 0.02) / 0.2) * (u > -0.22 ? 1 : 0) };
}
/** COUP DROIT : préparation (−0,5 s), impact à 0 devant la hanche droite, raquette qui finit sur l'épaule gauche (+0,28 s). `force` 0..1. */
export function coupDroit(T: number, t0: number, force = 1): Geste {
  const g = EN_GARDE(T), P = (q: Partial<Pose>): Pose => ({ ...g, pg: 0, pd: 0, ...q });
  return { ...suite(T - t0, [[-0.8, g, 0], [-0.42, P({ y: -0.2, torse: 0.1, bg: [-1.35, -0.25, -0.35], bd: [0.15, 1.05, -0.75], jg: [-0.45, 0.2, 0.75], jd: [-0.4, 0.25, 0.85] }), -0.95 * (0.6 + 0.4 * force)], [-0.1, P({ y: -0.16, torse: 0.14, bg: [-0.9, 0.15, -0.7], bd: [0.1, 0.85, -0.15], jg: [-0.5, 0.2, 0.7], jd: [-0.1, 0.25, 0.6] }), -0.4], [0, P({ y: -0.1, torse: 0.12, bg: [-0.5, 0.35, -1.0], bd: [-1.15, 0.5, -0.12], jg: [-0.45, 0.2, 0.5], jd: [0.2, 0.2, 0.45] }), 0.05], [0.26, P({ y: -0.04, torse: 0.06, bg: [-0.3, 0.45, -1.2], bd: [-2.15, -0.75, -1.35], jg: [-0.3, 0.2, 0.35], jd: [0.4, 0.15, 0.6], pd: 0.7 }), 0.62 * (0.7 + 0.3 * force)], [0.8, g, 0]]), y: 0, po: poignet(T - t0, -1) };
}
/** REVERS À DEUX MAINS : même minutage, côté gauche ; les deux mains restent sur le manche (celle de gauche suit la droite). */
export function revers(T: number, t0: number, force = 1): Geste {
  const g = EN_GARDE(T), P = (q: Partial<Pose>): Pose => ({ ...g, pg: 0, pd: 0, ...q });
  const r = suite(T - t0, [[-0.8, g, 0], [-0.42, P({ y: -0.2, torse: 0.12, bd: [-0.75, -0.95, -0.55], bg: [-0.1, 0.35, -1.1], jg: [-0.4, 0.25, 0.85], jd: [-0.45, 0.2, 0.75] }), 0.9 * (0.6 + 0.4 * force)], [0, P({ y: -0.1, torse: 0.12, bd: [-1.2, -0.45, -0.2], bg: [-1.1, -0.15, -0.55], jg: [0.15, 0.2, 0.45], jd: [-0.45, 0.2, 0.5] }), -0.02], [0.26, P({ y: -0.04, torse: 0.04, bd: [-2.1, 0.35, -0.95], bg: [-1.9, -0.6, -1.1], jg: [0.4, 0.15, 0.6], jd: [-0.3, 0.2, 0.35], pg: 0.7 }), -0.6 * (0.7 + 0.3 * force)], [0.8, g, 0]]);
  const k = borne(1 - Math.abs(T - t0) / 0.7), sq = squelette([0, 0, 0], 0, r.pose), po = poignet(T - t0, 1), m = pt(tr(mainDe(sq, "d"), [0, 0, 0.04], [po[0], 0, po[1]]), [0, -0.26, 0]); return { pose: { ...r.pose, bg: k > 0.02 ? mixP(r.pose, { ...r.pose, bg: brasVers(sq, "g", m).m }, borne(k * 1.8)).bg : r.pose.bg }, dry: r.dry, y: 0, po };
}
const SEMELLE = (() => { const q = squelette([0, 0, 0], 0, { ...debout(0), y: 0 }); return pt(q.piedG, [0, 0, 0])[1]; })();
/** Pieds posés : remonte juste ce qu'il faut le bassin quand la flexion ferait passer un pied (pointe comprise) sous le sol. */
function auSol(g: Geste): Pose { const q = squelette([0, 0, 0], 0, g.pose), bas = Math.min(...[q.piedG, q.piedD].flatMap((M) => [pt(M, [0, 0, 0])[1], pt(M, [0, 0, 0.3])[1]])) - SEMELLE; return bas < 0 ? { ...g.pose, y: (g.pose.y ?? 0) - bas } : g.pose; }
/** Une joueuse : corps, raquette, perles ou non. `geste` = résultat de `service`/`coupDroit`/`revers` (sinon `pose`). Centre du tamis : `tamis(joueuse)`. */
export function joueuse(id: string, p: V3, ry: number, st: Style, o: Partial<ActeurM> & { ech?: number; face?: Face; geste?: Geste; pose?: Pose; T?: number; raq?: string | false; eRaq?: number; perles?: boolean; rx?: number } = {}): Joueuse {
  const { ech = 1, face = F("normal", "plat", "ferme"), geste, pose, T = 0, raq = "#26282E", eRaq = 1, perles: pe, plus, ...r } = o, po = geste?.po ?? REPOS;
  return { ...acteur(id, [p[0], p[1] + (geste?.y ?? 0) * ech, p[2]], ry + (geste?.dry ?? 0), ech, geste ? auSol(geste) : pose ?? EN_GARDE(T), st, face, { ...r, plus: (L, sq, t) => { if (raq) raquette(L, mainDe(sq as Sq, "d"), raq, eRaq, po); if (pe) perles(L, sq as Sq, t, "#FFFFFF", 0.6); plus?.(L, sq, t); } }), po, eRaq };
}
/** Course d'une joueuse d'un point à l'autre, raquette en main : `x` = distance déjà parcourue (cale le pied sur le sol). */
export const cours = (x: number, v = 5): Pose => ({ ...course(0, v, x) });

// ------------------------------------------------------------------ Fils rouges et court
/** LES PAS DE VENUS : traces de pas au sol de `a` vers `b` (n pas), turquoise et lumineuses. `k` 0..1 = jusqu'où elles sont apparues ; `e` = taille du pied. La petite pose ses pieds DEDANS (écart latéral 0,23 × ech). */
export function empreintes(L: ListeO, a: V3, b: V3, n = 6, k = 1, c = TURQ, e = 1): V3[] {
  const d: V3 = [b[0] - a[0], 0, b[2] - a[2]], l = Math.hypot(d[0], d[2]) || 1, ry = Math.atan2(d[0], d[2]), P: V3[] = []; for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : 0, q = i % 2 ? 1 : -1, p: V3 = [a[0] + d[0] * u + (q * 0.23 * e * d[2]) / l, a[1] + 0.03, a[2] + d[2] * u - (q * 0.23 * e * d[0]) / l]; P.push(p); const w = borne(k * n - i); if (w < 0.02) continue; const M = tr(null, p, [0, ry, 0], e * w); sp(L, [0, 0, 0.1], [0.3, 0.04, 0.34], c, "lum", undefined, M, 1.5); sp(L, [0, 0, -0.16], [0.24, 0.04, 0.24], c, "lum", undefined, M, 1.5); } return P;
}
/** Le court (compact) : filet en z = 0, fonds de court à z = ±`l`, couloirs simple/double. */
export const COURT = { l: 13, w: 4.7, wd: 6, sv: 7.2, h: 1.5 };
/** Bande posée au sol, en tronçons courts et épais : jamais de ligne longue et fine (pixels noirs). */
export function bande(L: ListeO, a: V3, b: V3, w: number, c: string, k: Fam = "mat"): void { const d = [b[0] - a[0], b[2] - a[2]], l = Math.hypot(d[0], d[1]), n = Math.max(1, Math.ceil(l / 5)), ry = Math.atan2(d[0], d[1]); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; bx(L, [a[0] + d[0] * u, a[1] - 0.04, a[2] + d[1] * u], [w, 0.09, l / n + 0.01], c, k, [0, ry, 0], null, undefined, false); } }
export type Surface = "compton" | "dur" | "melbourne" | "newyork" | "terre" | "herbe";
const SURF: Record<Surface, [string, string, string, Fam]> = { compton: ["#7E9A7A", "#8E8A7E", "#E8E6DA", "beton"], dur: ["#3E8A6A", "#2E6A54", "#F8F8F2", "mat"], melbourne: ["#2E86C8", "#1E5E9A", "#F8F8F2", "mat"], newyork: ["#3A62A8", "#3E8A5A", "#F8F8F2", "mat"], terre: ["#D8743E", "#C8642E", "#F8F4EA", "mat"], herbe: ["#6EAA4A", "#5E9A40", "#F8F8F2", "herbe"] };
/** Sol et lignes. Compton : béton délavé, trous, fissures, touffes d'herbe. */
export function court(L: ListeO, t: Surface = "dur", o: { bord?: number } = {}): void {
  const [c, c2, li, k] = SURF[t], { l, w, wd, sv } = COURT, B = o.bord ?? 7, y = 0.022; bx(L, [0, -0.17, 0], [2 * (wd + B), 0.3, 2 * (l + B)], c2, k, undefined, null, undefined, "sol"); bx(L, [0, -0.045, 0], [2 * wd, 0.1, 2 * l], c, k, undefined, null, undefined, "court");
  for (const q of [-1, 1]) { bande(L, [q * wd, y, -l], [q * wd, y, l], 0.12, li); bande(L, [q * w, y, -l], [q * w, y, l], 0.12, li); bande(L, [-wd, y, q * l], [wd, y, q * l], 0.16, li); bande(L, [-w, y, q * sv], [w, y, q * sv], 0.12, li); bande(L, [0, y, q * (l - 0.02)], [0, y, q * (l - 0.45)], 0.12, li); } bande(L, [0, y, -sv], [0, y, sv], 0.12, li);
  if (t === "compton") for (let i = 0; i < 26; i++) { const x = (alea(i * 7) - 0.5) * 2 * wd, z = (alea(i * 5) - 0.5) * 2 * l, r = 0.25 + 0.7 * alea(i * 3); if (i % 3 === 0) { cy(L, [x, 0.012, z], [r * 1.7, 0.05, r * 1.3], "#4A4640", "beton", undefined, null, undefined, false); cy(L, [x + 0.05, 0.02, z], [r * 1.2, 0.05, r * 0.9], "#3A3834", "beton", undefined, null, undefined, false); for (let j = 0; j < 4; j++) bx(L, [x + (alea(i + j) - 0.5) * r, 0.12, z + (alea(i * 2 + j) - 0.5) * r], [0.05, 0.26, 0.05], "#6E8A42", "herbe", [0.3 * (alea(j) - 0.5), 0, 0.5 * (alea(j * 3) - 0.5)], null, undefined, false); } else { let a: V3 = [x, 0.03, z]; for (let j = 0; j < 4; j++) { const b: V3 = [a[0] + (alea(i * 9 + j) - 0.5) * 1.1, 0.03, a[2] + (alea(i * 11 + j) - 0.3) * 0.9]; tube(L, a, b, 0.06, "#4E4A44", "beton"); a = b; } } }
}
/** Filet : poteaux, bande blanche, mailles. `trous` = filet déchiré ; `absent` = poteaux seuls (Compton). */
export function filet(L: ListeO, o: { trous?: boolean; absent?: boolean } = {}): void {
  const { wd, h } = COURT, W = wd + 0.7; for (const q of [-1, 1]) cy(L, [q * W, (h + 0.1) / 2, 0], [0.16, h + 0.1, 0.16], o.trous || o.absent ? "#7A6A5A" : "#2A3A34", "metal", undefined, null, undefined, "poteau du filet"); if (o.absent) return;
  const P = (u: number): number => h - 0.14 * (1 - (2 * u - 1) ** 2) * (o.trous ? 2.6 : 1), n = 10; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; tube(L, [mel(-W, W, a), P(a), 0], [mel(-W, W, b), P(b), 0], 0.12, o.trous ? "#C8C2B0" : "#FBFBF6", "tissu"); } for (const r of [0, PI]) for (const q of [-1, 1]) pq(L, [q * W * 0.5, h * 0.47, r ? -0.006 : 0.006], [W, h * 0.94], texFilet(!!o.trous), { r: [0, r, 0], alpha: true }); bx(L, [0, h * 0.46, 0], [0.1, h * 0.92, 0.05], "#F4F4EC", "tissu", undefined, null, undefined, false);
}
/** Grillage de terrain public sur poteaux, de `a` à `b`, hauteur `h`. */
export function grillage(L: ListeO, a: V3, b: V3, h = 4.6): void { const d = [b[0] - a[0], b[2] - a[2]], l = Math.hypot(d[0], d[1]), n = Math.max(1, Math.round(l / 5.2)), ry = Math.atan2(-d[1], d[0]); for (let i = 0; i <= n; i++) cy(L, [mel(a[0], b[0], i / n), a[1] + h / 2, mel(a[2], b[2], i / n)], [0.13, h, 0.13], "#7E868C", "metal", undefined, null, undefined, "poteau"); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; for (const r of [0, PI]) pq(L, [mel(a[0], b[0], u), a[1] + h / 2, mel(a[2], b[2], u)], [l / n, h], texGrillage(), { r: [0, ry + r, 0], alpha: true }); for (const y of [0.1, h]) tube(L, [mel(a[0], b[0], i / n), a[1] + y, mel(a[2], b[2], i / n)], [mel(a[0], b[0], (i + 1) / n), a[1] + y, mel(a[2], b[2], (i + 1) / n)], 0.09, "#7E868C", "metal"); } }
/** Chaise haute d'arbitre ; renvoie le point d'assise. Tourne-la vers le filet. */
export function chaise(L: ListeO, p: V3, ry: number, c = "#1E4A3A"): V3 { const M = tr(null, p, [0, ry, 0]); for (const x of [-0.5, 0.5]) for (const z of [-0.5, 0.5]) tube(L, pt(M, [x * 1.5, 0, z * 1.5]), pt(M, [x, 2.4, z]), 0.11, c, "lisse"); bx(L, [0, 2.42, 0], [1.2, 0.12, 1.1], c, "lisse", undefined, M, undefined, "chaise d'arbitre"); bx(L, [0, 3, -0.52], [1.2, 1.1, 0.1], c, "lisse", undefined, M, undefined, false); for (let i = 1; i < 5; i++) tube(L, pt(M, [-0.62, i * 0.48, 0.74 - i * 0.05]), pt(M, [0.62, i * 0.48, 0.74 - i * 0.05]), 0.08, "#E8E4DA", "bois"); return pt(M, [0, 2.48, 0.05]); }
/** Stade de tennis autour du court : foule en volume sur les côtés demandés, anneau de foule lointaine, murets, toit, projecteurs. À dessiner dans `effets`. Renvoie les lampes. */
export function stade(L: ListeO, T: number, o: { teintes?: string[]; energie?: number; nuit?: number; cotes?: Array<"g" | "d" | "fond" | "dos">; mur?: string; toit?: string; rangs?: number; bord?: number } = {}): V3[] {
  const { energie = 0.4, nuit = 0.25, cotes = ["g", "d", "fond"], rangs = 5, bord = 7 } = o, te = o.teintes ?? ["#F2EEE4", "#F0567A", "#22B8B4", "#F6C92E", "#2E5AA8", "#8A8E98"], R: V3[] = [], { l, wd } = COURT;
  const pan = (c: V3, ry: number, par: number, g: number) => { const spec = { c, ry, rangs, parRang: par, energie, teintes: te, nuit: nuit * 0.8, marche: 0.62, pas: 1.05, g }; gradins(L, spec, "#5A6474", "beton"); foule(L, T, spec); const M = tr(null, c, [0, ry, 0]), y0 = rangs * 0.62, m = Math.ceil(par / 9.6) + 1; for (let i = 0; i < m; i++) bx(L, [(i - (m - 1) / 2) * 5.6, -0.3, 0.95], [5.62, 1.7, 0.3], o.mur ?? "#1E4A5A", "mat", undefined, M, undefined, "muret"); for (let e = 0; e < 2; e++) for (let i = 0; i < m; i++) pq(L, [(i - (m - 1) / 2) * 9.6, y0 + 2.6 + e * 6.2, -rangs * 0.95 - 2.6 - e * 5.4], [9.6, 7], texFoule((i + 1 + e * 5) % 4, te, nuit * (0.5 + 0.5 * e)), { r: [-0.72, 0, 0], M }); bx(L, [0, y0 + 13.4, -rangs * 0.95 - 5.5], [par * 1.05 + 16, 0.5, 15], o.toit ?? "#E8ECF2", "lisse", [0.05, 0, 0], M, undefined, false); };
  for (const q of cotes) { if (q === "g") pan([wd + bord + 0.6, 1.1, 0], -PI / 2, 32, 1); if (q === "d") pan([-wd - bord - 0.6, 1.1, 0], PI / 2, 32, 2); if (q === "fond") pan([0, 1.1, -l - bord - 0.6], 0, 24, 3); if (q === "dos") pan([0, 1.1, l + bord + 0.6], PI, 24, 4); }
  for (const x of [-1, 1]) for (const z of [-1, 1]) { const q: V3 = [x * (wd + bord + 7), 15.6, z * 11]; R.push(q); bx(L, q, [0.4, 0.5, 7], "#2A2E3A", "metal", undefined, null, undefined, false); for (let i = 0; i < 5; i++) sp(L, [q[0] - x * 0.24, q[1], q[2] - 2.8 + i * 1.4], [0.22, 0.5, 0.9], "#FFF6DC", "lum", undefined, null, 2.4); } return R;
}
/** Tableau lumineux sur pied ou accroché ; `M` = milieu (face +z). Uniquement ce que dit la voix. */
export function tableau(L: ListeO, M: M4, gros: string, haut = "", bas = "", e = 1, c?: string): void { bx(L, [0, 0, -0.12 * e], [3.4 * e, 1.98 * e, 0.22 * e], "#2A2E3A", "metal", undefined, M, undefined, false); pq(L, [0, 0, 0.005], [3.2 * e, 1.8 * e], texTableau(gros, haut, bas, c), { M, lum: 0.9 }); }

// ------------------------------------------------------------------ Trophées, vie
/** Grand plat d'argent rond (forme inventée) tenu à deux mains ; `M` = centre, face +z. */
export function plat(L: ListeO, M: M4, e = 1, c = "#DDE2EA"): void { cy(L, [0, 0, 0], [1.1 * e, 0.07 * e, 1.1 * e], c, "metal", [PI / 2, 0, 0], M, undefined, false); cy(L, [0, 0, 0.03 * e], [0.8 * e, 0.06 * e, 0.8 * e], "#C8CED8", "metal", [PI / 2, 0, 0], M, undefined, false); sp(L, [0, 0, 0.06 * e], [0.32 * e, 0.32 * e, 0.1 * e], OR, "metal", undefined, M); for (let i = 0; i < 12; i++) sp(L, [0.47 * e * Math.cos((i * PI) / 6), 0.47 * e * Math.sin((i * PI) / 6), 0.05 * e], [0.09 * e, 0.09 * e, 0.06 * e], OR, "metal", undefined, M); }
/** Les quatre coupes : 0 = grande coupe d'argent (Paris, ruban ocre), 1 = plat (Wimbledon), 2 = coupe élancée (New York, ruban bleu), 3 = coupe large (Australie, ruban turquoise). `M` = base. */
export function trophee(L: ListeO, M: M4, i: number, e = 1): void { if (i === 1) { bx(L, [0, 0.06 * e, 0], [0.5 * e, 0.12 * e, 0.3 * e], "#5A3A24", "bois", undefined, M, undefined, false); plat(L, tr(M, [0, 0.62 * e, 0]), 0.95 * e); return; } coupe(L, tr(M, [0, 0, 0], undefined, [i === 3 ? 1.35 : i === 2 ? 0.86 : 1.05, i === 2 ? 1.3 : 1, i === 3 ? 1.35 : i === 2 ? 0.86 : 1.05]), "argent", e); const c = ["#C8642E", "", "#2E5AA8", TURQ][i]; bx(L, [0, 0.17 * e, 0], [0.24 * e, 0.09 * e, 0.24 * e], c, "tissu", undefined, M, undefined, false); }
/** Étagère-vitrine : `n` coupes serrées par rangées de `par`, base au sol en `p`. `k` 0..n = combien sont apparues ; `trou` : la place vide de la vingt-quatrième, éclairée. */
export function vitrine(L: ListeO, p: V3, ry: number, n: number, k = n, par = 8, trou = false): void { const M = tr(null, p, [0, ry, 0]), N = n + (trou ? 1 : 0), r = Math.ceil(N / par), w = par * 0.86 + 0.4; for (let j = 0; j <= r; j++) bx(L, [0, 0.35 + j * 1.25, 0], [w, 0.09, 0.9], "#6A4630", "bois", undefined, M, undefined, false); for (const q of [-1, 1]) bx(L, [(q * w) / 2, 0.2 + r * 0.63, 0], [0.1, r * 1.25 + 0.5, 0.9], "#5A3A26", "bois", undefined, M, undefined, "vitrine"); bx(L, [0, 0.2 + r * 0.63, -0.46], [w, r * 1.25 + 0.5, 0.08], "#3E2A20", "bois", undefined, M, undefined, "vitrine"); for (let i = 0; i < N; i++) { const q: V3 = [((i % par) - (par - 1) / 2) * 0.86, 0.4 + (r - 1 - Math.floor(i / par)) * 1.25, 0], a = borne(k - i); if (i >= n) { cy(L, [q[0], q[1] + 0.03, 0], [0.6, 0.04, 0.6], "#FFE9A0", "lum", undefined, M, 1.6, false); continue; } if (a > 0.02) trophee(L, tr(M, q), i % 4, 0.92 * (a < 1 ? a * (1 + 0.25 * Math.sin(a * PI)) : 1)); } }
/** Petite lumière au creux du ventre (« elles étaient trois ») : chaude, douce, jamais appuyée. À appeler dans `plus`. */
export function lueur(L: ListeO, sq: Sq, T: number, k = 1): V3 { const p = pt(sq.torse, [0, 0.3, 0.36]); if (k > 0.02) { const b = 1 + 0.12 * Math.sin(T * 5.5); for (const [r, l] of [[0.16, 2.6], [0.3, 0.9]] as const) sp(L, p, [r * b * k, r * b * k, 0.05], "#FFD9A0", "lum", undefined, null, l * k); } return p; }
/** Panier ou chariot de balles (vieilles par défaut) ; renvoie la position du dessus du tas. */
export function panier(L: ListeO, p: V3, ry = 0, n = 24, usees = true): V3 { const M = tr(null, p, [0, ry, 0]); for (const x of [-0.5, 0.5]) for (const z of [-0.36, 0.36]) { tube(L, pt(M, [x, 0.14, z]), pt(M, [x * 1.2, 1.35, z * 1.2]), 0.05, "#A8AEB4", "metal"); cy(L, [x, 0.09, z], [0.18, 0.08, 0.18], "#2A2A2E", "lisse", [0, 0, PI / 2], M, undefined, false); } for (let i = 0; i < 4; i++) for (const q of [-1, 1]) { const y = 0.55 + i * 0.25, w = 0.54 + i * 0.02; tube(L, pt(M, [-w, y, q * w * 0.72]), pt(M, [w, y, q * w * 0.72]), 0.035, "#B8BEC4", "metal"); tube(L, pt(M, [q * w, y, -w * 0.72]), pt(M, [q * w, y, w * 0.72]), 0.035, "#B8BEC4", "metal"); } bx(L, [0, 0.5, 0], [1, 0.05, 0.7], "#A8AEB4", "metal", undefined, M, undefined, "panier"); for (let i = 0; i < n; i++) balle(L, pt(M, [(alea(i * 3) - 0.5) * 0.86, 0.66 + 0.2 * Math.floor(i / 10), (alea(i * 7) - 0.5) * 0.56]), i, usees); return pt(M, [0, 1.25, 0]); }
/** Point de passage doux entre deux instants : 0 avant `a`, 1 après `b`. */
export const doux = (T: number, a: number, b: number): number => k01(T, a, b);
export const pasDe = (x: number, amp = 1): Pose => marche((x / 1.9) * PI, amp);
