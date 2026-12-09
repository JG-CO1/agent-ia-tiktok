/**
 * Plans du lieu « trophees » (SANS React). Trois moments du récit, chaque plan démarre sur un mot [scène, mot] (`npx tsx scripts/mots.ts sportif-jordan`) ; le plan suivant est celui d'un autre lieu.
 *   scène 4 (indice 3), mots 0 à 23  ≈ 153,8 à 164,7 s  — draft 1984 : s04t1 (ensemble), s04t2 (pupitre 3 s'allume), s04t3 (pupitres 1 puis 2)
 *   scène 6 (indice 5), mots 122 à 134 ≈ 377,2 à 382,4 s — salle des trophées : s06t1 (douze objets en six paires)
 *   scène 7 (indice 6), mots 72 à la fin ≈ 446 à 511,9 s — palmarès s07t1–t5 (cartes chiffrées), Hall of Fame s07t6, héritage s07t7–t10 (quatre terrains), silhouette s07t11–t12,
 *                                          question finale s07t13 (fondu au noir pendant les six dernières secondes)
 */
import { PL, fondu } from "../../../longue/contrat";
import type { PlanLongue } from "../../../longue/contrat";
import type { CtxGen } from "../../../../types";
import type { EtatConte } from "../../../lib";
import { lisse, mel, mel3, orbite, viser, type Cam, type V3 } from "../../../cam";
import { OFFS, type Decor } from "./monde";

const D = {
  draft: { brume: ["#0A0E26", 80, 220] as [string, number, number], ciel: "#0A0E26", teinte: ["#FFC857", 0.05] as [string, number] },
  salle: { brume: ["#0A1030", 90, 240] as [string, number, number], ciel: "#0A1030", teinte: ["#FFC857", 0.05] as [string, number] },
  hof: { brume: ["#120C1E", 80, 220] as [string, number, number], ciel: "#120C1E", teinte: ["#FFC857", 0.07] as [string, number] },
  urbain: { brume: ["#E8A878", 70, 220] as [string, number, number], ciel: "#F0A868", teinte: ["#FFB060", 0.1] as [string, number] },
  plage: { brume: ["#A8E0EE", 90, 280] as [string, number, number], ciel: "#7CD0E8", teinte: ["#FFE8A0", 0.06] as [string, number] },
  neige: { brume: ["#D2E0F4", 70, 220] as [string, number, number], ciel: "#C9DAF2", teinte: ["#B8D0FF", 0.06] as [string, number] },
  toit: { brume: ["#2B1B52", 80, 240] as [string, number, number], ciel: "#2B1B52", teinte: ["#FF9AC8", 0.08] as [string, number] },
} satisfies Record<Decor, { brume: [string, number, number]; ciel: string; teinte: [string, number] }>;

/** Décale un point du repère local d'un décor vers le monde. */
const X = (d: Decor, v: V3): V3 => [OFFS[d] + v[0], v[1], v[2]];

function E(d: Decor, cam: Cam, o: { vignette?: number; teinte?: [string, number]; noir?: number } = {}): EtatConte {
  const t = D[d];
  return { cam, brouillard: t.brume, ciel: t.ciel, ambiance: "arene", fx: { vignette: o.vignette ?? 0.3, teinte: o.teinte ?? t.teinte, ...(o.noir && o.noir > 0.001 ? { noir: o.noir } : {}) } };
}
/** Caméra qui va de (pa → pb) en visant (la → lb), fov (fa → fb), dans le décor `d`. */
const cam = (d: Decor, k: number, pa: V3, pb: V3, la: V3, lb: V3, fa: number, fb: number, sy = 0.45): Cam => viser(mel3(X(d, pa), X(d, pb), k), mel3(X(d, la), X(d, lb), k), mel(fa, fb, k), 0.5, sy);

const PANNEAU_C: V3 = [0, 8.8, -7];

export const PLANS: PlanLongue[] = [
  // ======================================================================= DRAFT 1984 (scène 4, indice 3)
  PL("trophees", "s04t1", "Décor : grande scène de cérémonie, rideaux marine et bordeaux, panneau « DRAFT 1984 », trois pupitres numérotés 1, 2 et 3 alignés, public en silhouettes dans l'ombre | Personnages : trois silhouettes sombres derrière les pupitres | Action : en 1984, la draft | Caméra : grue qui descend du panneau vers la scène | Lumière : projecteurs en rampe, bleu nuit et or | Effets : flashs de photographes | Son : rumeur de salle, flashs", 3, 0, (c) => {
    const k = lisse(c.p);
    return E("draft", cam("draft", k, [-7, 12.5, 25], [3, 6.2, 17], [0, 9, -6], [0, 4.2, -4], 54, 46, 0.46));
  }),
  PL("trophees", "s04t2", "Décor : le pupitre numéroté 3 à droite de la scène, public sombre, rideaux | Personnages : la silhouette de Jordan en costume sombre derrière le pupitre | Action : il est sélectionné en troisième position ; la plaque « 3 » s'allume, un faisceau tombe sur lui | Caméra : travelling avant qui se rapproche du pupitre | Lumière : faisceau doré qui jaillit, reste de la scène dans l'ombre | Effets : éclat de lumière, flashs | Son : clic de projecteur, flashs, murmure", 3, 6, (c) => {
    const k = lisse(c.p);
    return E("draft", cam("draft", k, [3, 5.8, 15], [8.6, 4.4, 7.4], [9.5, 3.2, -4.4], [9.5, 3.4, -4.6], 46, 34, 0.46), { vignette: 0.38 });
  }),
  PL("trophees", "s04t3", "Décor : la scène vue de côté, pupitres 1 et 2 à gauche et au centre | Personnages : deux silhouettes sombres qui lèvent la main quand leur pupitre s'allume | Action : deux autres joueurs sont choisis avant lui ; les plaques « 1 » puis « 2 » s'allument | Caméra : travelling latéral du pupitre 1 vers le pupitre 2 | Lumière : faisceaux dorés successifs | Effets : éclats de lumière | Son : clics de projecteurs, applaudissements", 3, 15, (c) => {
    const k = lisse(c.p);
    return E("draft", cam("draft", k, [-14, 4.6, 10], [3, 4.4, 9.5], [-9.5, 3.4, -4.4], [0, 3.4, -4.4], 44, 40, 0.46), { vignette: 0.36 });
  }),

  // ======================================================================= SALLE DES TROPHÉES (scène 6, indice 5)
  PL("trophees", "s06t1", "Décor : longue salle des trophées au damier sombre, tapis rouge, six socles dans des niches dorées au fond, chandeliers | Personnages : aucun | Action : « six championnats NBA » : six coupes dorées apparaissent une à une, puis « six trophées de MVP des Finales » : six balles dorées sur colonnes, par paires sur les six socles | Caméra : travelling avant lent le long du tapis, très légère dérive latérale | Lumière : or chaud, faisceaux qui s'allument sur chaque socle | Effets : étincelles dorées à chaque apparition, halos | Son : tintement à chaque objet, nappe de cordes", 5, 122, (c) => {
    const k = lisse(c.p);
    return E("salle", cam("salle", k, [-10, 6.6, 15], [-2, 5.2, 6.5], [0, 5.4, -19], [0, 5.4, -19], 52, 48, 0.5), { vignette: 0.32, teinte: ["#FFC857", 0.07] });
  }),

  // ======================================================================= PALMARÈS, HALL OF FAME, HÉRITAGE (scène 7, indice 6)
  PL("trophees", "s07t1", "Décor : galerie sombre, grand panneau de palmarès sur deux pieds dorés, six socles trophées en fond | Personnages : aucun | Action : « son palmarès est exceptionnel » : le mot « PALMARÈS » puis la carte « 6 championnats NBA » | Caméra : grue lente qui s'approche du panneau | Lumière : bleu nuit, or | Effets : halo | Son : nappe grave, tintement à chaque carte", 6, 72, (c) => {
    const k = lisse(c.p);
    return E("salle", cam("salle", k, [-9, 7.4, 17], [-2.5, 7.2, 10.5], PANNEAU_C, PANNEAU_C, 50, 42, 0.4), { vignette: 0.34 });
  }),
  PL("trophees", "s07t2", "Décor : le panneau de palmarès, cartes chiffrées sobres | Personnages : aucun | Action : « six trophées de MVP des Finales », « cinq trophées de MVP de saison régulière » : les cartes 6 puis 5 | Caméra : travelling latéral de droite à gauche devant le panneau | Lumière : bleu et or | Effets : — | Son : tintements", 6, 80, (c) => {
    const k = lisse(c.p);
    return E("salle", cam("salle", k, [7, 8.2, 13.5], [-6, 8.6, 12.5], PANNEAU_C, PANNEAU_C, 40, 40, 0.4), { vignette: 0.34 });
  }),
  PL("trophees", "s07t3", "Décor : le panneau de palmarès vu depuis le bas puis de plus haut | Personnages : aucun | Action : « dix titres de meilleur marqueur, un record de la ligue » : la carte 10 | Caméra : grue qui monte face au panneau | Lumière : or sur marine | Effets : — | Son : tintement", 6, 93, (c) => {
    const k = lisse(c.p);
    return E("salle", cam("salle", k, [0, 4.4, 15.5], [0, 10.2, 9.5], PANNEAU_C, PANNEAU_C, 44, 38, 0.4), { vignette: 0.34 });
  }),
  PL("trophees", "s07t4", "Décor : le panneau de palmarès, trophées dorés en fond | Personnages : aucun | Action : « quatorze sélections au All-Star Game et un titre de meilleur défenseur de l'année » : cartes 14 puis 1 | Caméra : orbite lente autour du panneau | Lumière : or et marine | Effets : — | Son : tintements", 6, 104, (c) => {
    const k = lisse(c.p);
    const centre: V3 = X("salle", PANNEAU_C);
    return E("salle", viser(orbite(centre, mel(17, 14.5, k), mel(-0.5, 0.5, k), mel(8.2, 7.4, k)), centre, mel(42, 40, k), 0.5, 0.4), { vignette: 0.34 });
  }),
  PL("trophees", "s07t5", "Décor : le panneau de palmarès, carte dorée « 30,1 points par match » | Personnages : aucun | Action : « sa moyenne de 30,1 points par match reste la plus élevée de l'histoire de la NBA » | Caméra : travelling avant lent vers la grande carte | Lumière : or éclatant | Effets : halo | Son : tintement, nappe qui monte", 6, 120, (c) => {
    const k = lisse(c.p);
    return E("salle", cam("salle", k, [0, 8.8, 19], [0, 8.8, 10], PANNEAU_C, PANNEAU_C, 40, 36, 0.4), { vignette: 0.36, teinte: ["#FFD36A", 0.08] });
  }),
  PL("trophees", "s07t6", "Décor : salle de cérémonie du Hall of Fame, bandeau doré « HALL OF FAME 2009 », rideau rouge qui s'ouvre sur une grande plaque de bronze sans nom lisible, public en silhouettes | Personnages : Jordan en costume sombre entre et salue | Action : en 2009, il entre au Basketball Hall of Fame | Caméra : travelling avant au-dessus des têtes du public vers la scène | Lumière : or chaud, faisceaux | Effets : flashs de photographes, rideau qui s'écarte | Son : ovation, flashs", 6, 139, (c) => {
    const k = lisse(c.p);
    return E("hof", cam("hof", k, [0, 6.5, 28], [0, 4.6, 11], [0, 14, -10], [0, 6.5, -6], 52, 46, 0.47), { vignette: 0.34, teinte: ["#FFC857", 0.09] });
  }),
  PL("trophees", "s07t7", "Décor : terrain de quartier urbain au soleil couchant, façades de briques, grillage, mur coloré | Personnages : des enfants qui dribblent et tirent au panier | Action : son héritage dépasse les statistiques | Caméra : travelling latéral à hauteur d'enfant vers le panier | Lumière : couchant orangé | Effets : — | Son : balles qui rebondissent, rires lointains", 6, 148, (c) => {
    const k = lisse(c.p);
    return E("urbain", cam("urbain", k, [-13, 4.2, 11], [-5, 3.4, 12], [3, 3.6, 0], [4, 3.6, 0], 46, 42, 0.46), { vignette: 0.3 });
  }),
  PL("trophees", "s07t8", "Décor : terrain de plage, sable doré, palmiers, mer turquoise | Personnages : des enfants en couleurs vives qui tirent au panier | Action : il a marqué plusieurs générations de joueurs | Caméra : travelling avant lent depuis la gauche | Lumière : plein soleil | Effets : — | Son : vagues, balles qui rebondissent", 6, 156, (c) => {
    const k = lisse(c.p);
    return E("plage", cam("plage", k, [-11, 3.0, 12.5], [-3.5, 4.2, 9.5], [2, 3.2, 0], [3, 3.4, 0], 46, 40, 0.46), { vignette: 0.22 });
  }),
  PL("trophees", "s07t9", "Décor : terrain enneigé devant des chalets de bois et des sapins, flocons | Personnages : des enfants en manteaux colorés qui tirent au panier | Action : il a contribué à populariser le basketball dans le monde entier | Caméra : travelling latéral de la droite vers la gauche | Lumière : bleutée, fenêtres chaudes | Effets : neige qui tombe | Son : vent léger, balles qui rebondissent", 6, 164, (c) => {
    const k = lisse(c.p);
    return E("neige", cam("neige", k, [3, 3.4, 14], [-6.5, 4.4, 10.5], [3, 3.4, 0], [2, 3.4, 0], 46, 42, 0.46), { vignette: 0.24 });
  }),
  PL("trophees", "s07t10", "Décor : terrain sur un toit d'immeuble au crépuscule, skyline violette aux fenêtres allumées, guirlandes lumineuses | Personnages : des jeunes qui tirent au panier | Action : devenu la personne la plus reconnaissable de la planète | Caméra : montée douce puis plongée vers le terrain | Lumière : violet et rose, lumières de ville | Effets : guirlandes | Son : ville lointaine, balles qui rebondissent", 6, 175, (c) => {
    const k = lisse(c.p);
    return E("toit", cam("toit", k, [-4, 8.4, 13], [4, 3.8, 10.5], [2, 3.4, 0], [3, 3.6, 0], 48, 42, 0.46), { vignette: 0.3 });
  }),
  PL("trophees", "s07t11", "Décor : la salle des trophées, six socles garnis de coupes et de trophées dorés dans leurs niches | Personnages : une silhouette sombre vue de dos, debout au centre, face aux six trophées | Action : son parcours, celui d'un joueur qui a connu les obstacles, les défaites, les départs et les retours | Caméra : travelling avant lent par-dessus l'épaule de la silhouette | Lumière : faisceaux dorés sur les socles | Effets : poussières dorées | Son : nappe de cordes, silence feutré", 6, 186, (c) => {
    const k = lisse(c.p);
    return E("salle", cam("salle", k, [0, 6.4, 2], [0, 4.8, -4.5], [0, 4.6, -19], [0, 4.6, -19], 52, 44, 0.45), { vignette: 0.4, teinte: ["#FFC857", 0.07] });
  }),
  PL("trophees", "s07t12", "Décor : la même salle, caméra basse près du sol, les six socles dorés en fond | Personnages : la silhouette de dos | Action : avant d'atteindre les sommets | Caméra : glissé latéral bas, la silhouette passe devant les trophées | Lumière : or sur fond marine | Effets : — | Son : nappe de cordes qui monte", 6, 199, (c) => {
    const k = lisse(c.p);
    return E("salle", cam("salle", k, [-9, 2.6, -3.5], [8, 3.2, -3.5], [-3, 4.2, -17], [3, 4.4, -16], 46, 44, 0.46), { vignette: 0.4, teinte: ["#FFC857", 0.07] });
  }),
  PL("trophees", "s07t13", "Décor : la salle des trophées, la silhouette de dos devant les six socles ; en surimpression la question « QUEL EST SON MOMENT LE PLUS IMPRESSIONNANT ? » puis les trois années « 1982 · 1995 · 1998 » qui s'allument l'une après l'autre | Personnages : la silhouette de dos | Action : « selon vous, quel est le moment le plus impressionnant de sa carrière : son panier universitaire de 1982, son retour en 1995 ou son dernier titre de 1998 ? Dites-le en commentaire. » | Caméra : lent recul qui dévoile toute la salle | Lumière : or, dominante bleu nuit | Effets : année en cours en or ; fondu au noir sur les six dernières secondes | Son : nappe qui s'éteint, silence", 6, 208, (c) => {
    const k = lisse(c.p);
    return E("salle", cam("salle", k, [0, 6.2, -1.5], [0, 8.4, 13], [0, 5.2, -15], [0, 5.4, -15], 52, 56, 0.5), { vignette: 0.4, noir: fondu(c, 0, 6.0) });
  }),
];
