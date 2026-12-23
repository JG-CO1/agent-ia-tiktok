/**
 * « Règle n°26 » (combine) — 33 plans, tous coupés sur un mot (table DECOUPE de histoire.ts). Personnages ENTIERS (plans moyens), gros plans rares et courts,
 * jamais deux cadres identiques à la suite, sauf l'écho voulu de l'image 0 (« frere » : même cuisine, même cadre, un autre homme).
 * Réglages fins : ../../cadrages/regle-telephone.json. La bande de l'animation S'ABONNER (51 à 64 % de la hauteur) reste sans visage au plan « abonne ».
 *
 * Trois idées d'accroche (image + mouvement + son + bandeau), avant de rendre :
 *   1. (retenue) papa dort DEBOUT, le combiné scotché à l'oreille, la barbe prise dans le fil : il tombe, le fil le retient comme une laisse, il revient ; Bilal
 *      le montre du bras ; la caméra recule d'un coup ; ronflement et fil qui grince à 0,0 s ; « AU TÉLÉPHONE DEPUIS 11 ANS ». La chose impossible se voit sans lire.
 *   2. la rue pleine de fils, chacun son combiné : beau, mais c'est un décor, pas une situation ; et la règle arrive trop tôt.
 *   3. le combiné seul, énorme, une voix qui respire dedans : intrigant, mais aucun visage, et le tournant est grillé.
 */
import type { ReglageCine } from "../../cinema";
import type { CtxGen, PlanGen } from "../../types";
import type { EtatA } from "../atelier/Scene";
import { P, lisse, mel, viser, type V3 } from "../cam";
import { k01 } from "../fleurs/poses";
import { teteDe } from "./acteurs";
import { DECOUPE, E, N, type Plan } from "./histoire";
import { JAUNE_RUE } from "./effets";

type Amb = "jour" | "tiede" | "nuit" | "dehors" | "bleu";
const G: Record<Amb, ReglageCine> = {
  jour: { chaud: 0.02, sat: 1.14, contraste: 1.05, bloom: 0.32, seuil: 1.2, vignette: 0.24, expo: 1.0, lumieres: [1.05, 1.0, 0.95], ombres: [0.94, 0.96, 1.08], grain: 0.016 },
  tiede: { chaud: 0.04, sat: 1.12, contraste: 1.05, bloom: 0.32, seuil: 1.18, vignette: 0.28, expo: 1.03, lumieres: [1.06, 1.0, 0.92], ombres: [0.96, 0.95, 1.06], grain: 0.018 },
  nuit: { chaud: 0.01, sat: 1.12, contraste: 1.06, bloom: 0.48, seuil: 1.1, vignette: 0.32, expo: 1.32, lumieres: [1.08, 1.0, 0.92], ombres: [0.9, 0.94, 1.16], grain: 0.022 },
  dehors: { chaud: 0.0, sat: 1.15, contraste: 1.07, bloom: 0.56, seuil: 1.08, vignette: 0.32, expo: 1.32, lumieres: [1.06, 1.0, 0.94], ombres: [0.88, 0.93, 1.18], grain: 0.022 },
  bleu: { chaud: 0.03, sat: 1.1, contraste: 1.04, bloom: 0.36, seuil: 1.16, vignette: 0.34, expo: 1.05, lumieres: [1.06, 1.0, 0.93], ombres: [0.92, 0.95, 1.1], grain: 0.022 },
};
const GP: ReglageCine = { ouverture: 0.0011, flou: 0.0075 }, MOY: ReglageCine = { ouverture: 0.0005, flou: 0.0045 }, DOUX: ReglageCine = { ouverture: 0.0003, flou: 0.003 }, NET: ReglageCine = { ouverture: 0.00012, flou: 0.0016 };
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const mv = (a: V3, b: V3, q: number): V3 => [mel(a[0], b[0], q), mel(a[1], b[1], q), mel(a[2], b[2], q)];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
type Opt = { texte?: number; sx?: number; fx?: EtatA["fx"]; foyer?: V3 };
function vue(amb: Amb, pos: V3, look: V3, fov: number, sy = 0.45, cine: ReglageCine = {}, o: Opt = {}): EtatA {
  return { cam: viser(pos, look, fov, o.sx ?? 0.5, sy), texte: o.texte, fx: o.fx, ...(amb === "dehors" ? { brouillard: ["#33498F", 26, 95] as [string, number, number] } : amb === "jour" ? { brouillard: ["#DCEAF6", 34, 130] as [string, number, number] } : {}), ciel: amb === "dehors" || amb === "nuit" ? "#22399A" : "#8CC8F2", cine: { ...G[amb], focus: dist(pos, o.foyer ?? look), ...MOY, ...cine } };
}
const secoue = (T: number, t0: number, a: number, tau = 0.3): V3 => { if (T < t0) return [0, 0, 0]; const k = a * Math.exp(-(T - t0) / tau); return [Math.sin(T * 71) * k, Math.sin(T * 59 + 1) * k, 0]; };
type Fn = (c: CtxGen) => EtatA;
/** Souvenirs de papa (douche, repas) : même cadre, le combiné seul ne bouge pas. */
const souvenir = (c: CtxGen): EtatA => { const k = lisse(c.p); return vue("tiede", mv([1.75, 2.4, 6.75], [1.55, 2.35, 6.35], k), [0.1, 1.5, -0.4], 42, 0.46, DOUX, { foyer: [0, 1.9, -0.4] }); };
const PL: Record<Plan, [string, Fn]> = {
  // ---------------------------------------------------------------- 0 Papa
  debout: ["IMAGE 0 — « Mon père est au téléphone depuis onze ans » : papa dort debout, combiné scotché à l'oreille, il tombe et le fil le retient comme une laisse ; Bilal le montre du bras, dépité ; recul franc", (c) => {
    const T = c.T, k = 1 - Math.exp(-T / 0.22), g = lisse(T / 1.8), h = teteDe(N(c), T, "papa");
    return vue("tiede", add(mv([1.2, 1.8, 6.75], [0.05, 2.15, 7.75], k), [-0.3 * g, 0, 0.25 * g]), mv([-0.14, 1.9, -0.2], [-0.16, 1.6, 0], k), 51, 0.48, DOUX, { texte: T < 1.45 ? 1 : Math.max(0, 1 - (T - 1.45) / 0.1), foyer: h });
  }],
  oreille: ["« Onze ans » (gros plan) : le combiné, le scotch, une toile d'araignée, une petite plante, le fil dans la barbe", (c) => { const h = teteDe(N(c), c.T, "papa"), k = lisse(c.p); return vue("tiede", add([0.42, h[1], -0.55], mv([2.5, 0.35, 2.9], [2.15, 0.15, 2.75], k)), mv([0.5, 2.62, -0.45], [h[0] + 0.05, h[1] - 0.08, h[2] + 0.1], 0.7), 45, 0.46, GP, { foyer: h }); }],
  // ---------------------------------------------------------------- 1 Avec
  douche: ["« Il mange avec » (souvenir) : la douche, le combiné dans son sachet, la brosse dans l'autre main", souvenir],
  mange: ["« Avec » (souvenir, même cadre) : il se penche, le combiné trempe dans la soupe", souvenir],
  dort: ["« Il dort avec » : vu d'en haut, le combiné a son petit oreiller", (c) => { const k = lisse(c.p); return vue("nuit", mv([0.5, 5.0, 5.4], [0.2, 5.5, 5.0], k), [0.05, 1.05, 0.25], 47, 0.46, DOUX, { foyer: [0, 1.3, -0.3] }); }],
  ne: ["« Moi, j'suis né, il était d'jà au téléphone » : la maternité, papa jeune berce Bilal, le combiné à l'oreille ; le bébé attrape le fil", (c) => { const k = lisse(c.p); return vue("tiede", mv([0.1, 2.2, 7.6], [0.35, 2.15, 6.9], k), mv([0.75, 1.7, -0.2], [0.7, 1.72, -0.1], k), 48, 0.47, DOUX, { foyer: [0.2, 2, 0] }); }],
  // ---------------------------------------------------------------- 2 La règle
  regle: ["« C'est la règle n°26, dans ma ville » : le panneau, combiné jaune barré ; Bilal arrive et s'arrête dessous", (c) => { const k = lisse(c.p); return vue("jour", mv([-1.1, 1.9, 6.9], [-0.1, 2.1, 5.9], k), mv([0.35, 2.4, -3.0], [0.42, 2.4, -3.0], k), 45, 0.47, DOUX, { foyer: [0.5, 2.5, -3] }); }],
  raccroche: ["« T'as pas l'droit d'raccrocher le premier » : un couple main dans la main, un seul fil rouge entre leurs deux combinés ; il raccroche en souriant", (c) => { const k = lisse(c.p); return vue("jour", mv([0.85, 2.2, -3.6], [0.5, 2.15, -4.1], k), [0.3, 2.3, -12.2], 46, 0.51, MOY, { foyer: [0, 2.2, -12] }); }],
  oublie: ["« Sinon, l'autre… il t'oublie » : elle le regarde comme un inconnu, lâche sa main ; sur la photo, il s'efface", (c) => { const k = lisse(c.p); return vue("jour", mv([-0.7, 2.3, -4.5], [-0.25, 2.3, -5.2], k), [0.05, mel(2.35, 2.45, k), -12.2], 47, 0.52, MOY, { foyer: [0, 2.2, -12] }); }],
  // ---------------------------------------------------------------- 3 Le boulanger
  nez: ["« Le boulanger, il a raccroché au nez d'son meilleur pote » : il claque le combiné ; en face, le regard du pote se vide, le souvenir s'efface", (c) => { const d = N(c), e = E(d), k = lisse(c.p); return vue("jour", add(mv([-4.3, 2.2, -7.2], [-3.9, 2.4, -7.7], k), secoue(c.T, e.nez, 0.06)), mv([3.3, 2.05, -8.2], [3.3, 2.35, -7.8], k), 52, 0.5, DOUX, { foyer: [3.35, 2, -7.8] }); }],
  bonjour: ["LE POTE : « Bonjour monsieur. On s'connaît ? » : les bras grands ouverts, le boulanger reçoit une poignée de main", (c) => { const k = lisse(c.p); return vue("jour", mv([-4.95, 2.2, -7.1], [-4.6, 2.15, -7.5], k), [3.0, 1.6, -8.12], 56, 0.525, DOUX, { foyer: [3, 2, -8.1] }); }],
  // ---------------------------------------------------------------- 4 La ville
  coup: ["« Du coup, ici, personne raccroche » : toute la rue au téléphone, une forêt de fils tire-bouchon, Bilal marche dessous", (c) => { const k = lisse(c.p); return vue("jour", mv([0.6, 3.0, 9.4], [0.1, 2.5, 8.9], k), mv([0, 2.7, -4], [0, 2.4, -4], k), 52, 0.5, NET, { foyer: [-0.2, 1.8, 0] }); }],
  pieds: ["« Y'a des fils partout. Faut lever les pieds » : Bilal et le facteur enjambent, mamie saute à la corde, un chien s'emmêle", (c) => { const z = teteDe(N(c), c.T, "bilal")[2], k = lisse(c.p); return vue("jour", [mel(0.7, 0.2, k), 2.1, z + 7.1], [mel(-0.4, -0.25, k), 1.55, z], 45, 0.48, DOUX, { foyer: [-0.5, 1.6, z] }); }],
  // ---------------------------------------------------------------- 5 Il parle jamais
  jamais: ["« Mais mon père, lui, il parle jamais. Il écoute » : à table, puis lentement vers le combiné : la membrane tremble", (c) => { const e = E(N(c)), k = lisse(c.p), z = k01(c.T, e.ecoute - 0.7, e.ecoute + 0.7), h = teteDe(N(c), c.T, "papa"); return vue("tiede", mv(mv([-0.4, 2.7, 8.3], [-0.15, 2.65, 7.9], k), [0.55, 2.5, 7.0], z), mv([0.04, 1.4, 0.1], [0.22, 1.6, 0], z), mel(50, 50, z), 0.46, MOY, { foyer: [0.5, 1.9, 0] }); }],
  qui: ["BILAL : « C'est qui ? » PAPA : « Personne. Mange. » : l'assiette glisse vers lui, la question reste sur la table", (c) => { const k = lisse(c.p); return vue("tiede", mv([0.55, 2.75, 6.4], [0.2, 2.7, 5.9], k), [-0.02, 1.55, 0.1], 49, 0.46, MOY, { foyer: [0, 1.9, 0] }); }],
  // ---------------------------------------------------------------- 6 Une nuit
  nuit: ["« Alors une nuit, il dormait. J'ai pris l'téléphone » : sur la pointe des pieds, il décolle le combiné, un petit bout de barbe vient avec", (c) => { const k = lisse(c.p); return vue("nuit", mv([0.7, 2.3, 7.8], [0.2, 2.25, 7.0], k), mv([0.42, 1.5, 0], [0.16, 1.5, -0.2], k), 51, 0.49, DOUX, { foyer: [0, 1.8, -0.1] }); }],
  allo: ["« Allô ? » : la voix file dans le fil jaune, au-dessus des toits de la ville endormie", (c) => {
    const e = E(N(c)), v = lisse((c.T - e.c.allo) / (e.c.coupe - e.c.allo)), n = JAUNE_RUE.length - 1, x = 4 + v * (n * 0.62), i = Math.floor(x), p = mv(JAUNE_RUE[Math.min(n, i)], JAUNE_RUE[Math.min(n, i + 1)], x - i), q = JAUNE_RUE[Math.min(n, i + 14)]; return vue("dehors", [p[0] * 0.7 + 0.35, p[1] + 0.95, p[2] + 4.4], [mel(p[0], q[0], 0.6), mel(p[1], q[1], 0.6) - 0.3, q[2]], 58, 0.46, NET, { foyer: q });
  }],
  coupe: ["TONTON : « … T'es qui, toi ? » BILAL : « J'suis son fils. Et toi ? » : les deux bouts du même fil dans une seule image", (c) => { const k = lisse(c.p); return vue("dehors", mv([-0.15, 2.35, 8.0], [0.15, 2.25, 7.4], k), [0.22, 1.78, -1.5], 51, 0.47, NET, { foyer: [-0.4, 1.8, 0] }); }],
  frere: ["TONTON : « Son frère. » : même cuisine, même calendrier, même chose impossible (écho de l'image 0)", (c) => { const k = lisse((c.p - 0.05) / 0.9); return vue("nuit", mv([0.1, 2.15, 6.9], [0.3, 2.2, 5.6], k), mv([0.2, 1.7, -0.2], [0.38, 1.85, -0.4], k), 45, 0.45, MOY, { foyer: [0.42, 2.2, -0.5] }); }],
  // ---------------------------------------------------------------- 7 Ils s'étaient embrouillés
  savais: ["« J'savais même pas qu'il avait un frère » : sous le calendrier, une photo : deux petits garçons, un seul téléphone jouet", (c) => { const k = lisse(c.p); return vue("nuit", mv([2.6, 2.25, 4.0], [1.9, 2.3, 3.3], k), mv([-2.2, 1.7, -0.1], [-2.35, 1.8, 0.0], k), 48, 0.43, DOUX, { foyer: [-2.4, 1.9, 0] }); }],
  gueule: ["« Ils s'étaient embrouillés. Onze ans qu'ils s'font la gueule » : dos à dos, un mur entre eux, les saisons défilent aux fenêtres, les barbes poussent", (c) => { const k = lisse(c.p); return vue("bleu", mv([0.3, 2.6, 9.8], [0, 2.55, 9.2], k), [0, 2.3, 0], 49, 0.5, DOUX, { foyer: [0, 2, 0.1] }); }],
  aucun: ["« Et onze ans qu'y'en a pas un qui raccroche » : ensemble, ils approchent le combiné du socle, hésitent… et le remettent à l'oreille", (c) => { const k = lisse(c.p); return vue("bleu", mv([0, 2.3, 8.6], [0, 2.2, 7.6], k), mv([0, 1.95, 0.1], [0, 1.85, 0.2], k), 49, 0.48, MOY, { foyer: [0, 2, 0.1] }); }],
  // ---------------------------------------------------------------- 8 Un truc
  truc: ["« Alors j'ai dit un truc. Un seul » : Bilal, le combiné à deux mains, le petit doigt dans le fil ; papa dort derrière", (c) => { const k = lisse(c.p); return vue("nuit", mv([0.35, 2.05, 6.9], [0.1, 2.0, 6.1], k), mv([-0.05, 1.55, 0], [0.0, 1.5, 0.2], k), 47, 0.46, MOY, { foyer: [0.6, 1.8, 0.75] }); }],
  pates: ["« Dimanche, on mange des pâtes » : à l'autre bout, tonton baisse la tête, tout doucement", (c) => { const k = lisse(c.p); return vue("dehors", mv([0.25, 2.3, 7.9], [0.0, 2.25, 7.4], k), [0.08, 1.8, -1.5], 52, 0.47, NET, { foyer: [-1.2, 2.2, 0.8] }); }],
  // ---------------------------------------------------------------- 9 Dimanche
  sonne: ["« Et dimanche, ça a sonné » : la cloche s'agite, papa sursaute, Bilal court à la porte", (c) => { const e = E(N(c)), k = lisse(c.p); return vue("tiede", add(mv([0.6, 2.3, 9.4], [0.35, 2.3, 9.0], k), secoue(c.T, e.sonne, 0.04)), [-0.06, 1.9, -0.2], 55, 0.49, DOUX, { foyer: [-0.8, 2, 0.6] }); }],
  la: ["« Il était là. Avec son téléphone » : la porte s'ouvre : tonton, la valise, son combiné, et son fil qui a traversé tout le quartier", (c) => { const k = lisse(c.p); return vue("tiede", mv([0.1, 2.2, 8.9], [0.05, 2.15, 8.2], k), mv([-0.28, 1.75, -1.6], [-0.36, 1.7, -1.8], k), 56, 0.48, DOUX, { foyer: [0, 2, -2.2] }); }],
  bon: ["TONTON : « Bon… on raccroche ? » PAPA : « Pas l'premier. » : face à face, les deux socles sur la valise", (c) => { const k = lisse(c.p); return vue("jour", mv([0.55, 2.25, 8.6], [-0.25, 2.2, 7.9], k), [0, 1.75, 0.2], 50, 0.47, DOUX, { foyer: [0, 2, 0.45] }); }],
  // ---------------------------------------------------------------- 10 Ensemble
  ensemble: ["BILAL : « Ben ensemble, alors. Un. Deux. » : il lève les bras comme un chef d'orchestre, les deux combinés descendent d'un cran", (c) => { const e = E(N(c)), k = lisse(c.p), q = 0.35 * (k01(c.T, e.un, e.un + 0.3) + k01(c.T, e.deux, e.deux + 0.3)); return vue("jour", mv([0.35, 2.35, 8.5], [0.05, 2.2, 7.9], k).map((x, i) => (i === 2 ? x - q : x)) as V3, [0, mel(1.78, 1.65, k), 0.2], 49, 0.47, DOUX, { foyer: [0, 1.9, 0.45] }); }],
  trois: ["EFFET — « Trois ! » : raccrochés ensemble ; un silence ; puis tous les fils de la ville se détachent et sautent en tire-bouchons", (c) => { const e = E(N(c)), k = lisse((c.T - e.trois - 0.4) / 0.95); return vue("jour", add(mv([-0.1, 2.15, 7.2], [0.25, 2.5, 9.8], k), secoue(c.T, e.trois + 0.42, 0.06)), mv([0, 1.6, 0.4], [0, 3.1, -1.5], k), mel(49, 54, k), mel(0.48, 0.55, k), NET, { foyer: [0, 2, 0] }); }],
  // ---------------------------------------------------------------- 11 En même temps
  temps: ["EFFET — « En même temps » : la rue entière, un feu d'artifice de tire-bouchons au ralenti ; les gens lèvent la tête, se regardent, se reconnaissent", (c) => { const k = lisse(c.p); return vue("jour", mv([0.3, 3.5, 11.4], [-0.1, 4.2, 12.4], k), [0, 3.9, -3], 56, 0.39, NET, { foyer: [0, 2, 0] }); }],
  calin: ["« Comme ça, y'a pas d'premier » : ils se serrent dans les bras ; la barbe de papa garde la forme du fil", (c) => { const k = lisse(c.p); return vue("jour", mv([-0.75, 2.35, 8.2], [-0.5, 2.2, 7.0], k), mv([-0.5, 1.95, 0.5], [-0.5, 1.8, 0.5], k), 47, 0.48, MOY, { foyer: [-0.1, 2, 0.5] }); }],
  // ---------------------------------------------------------------- 12 Dimanche
  abonne: ["« Abonne-toi, et t'es d'la ville. Demain, règle n°27 » : la table du dimanche, un plat énorme de pâtes tire-bouchon, les deux combinés sur leur petit oreiller", (c) => { const k = lisse(c.p); return vue("tiede", mv([0.35, 3.2, 9.1], [0.05, 3.1, 8.7], k), [0, 1.8, 0], 51, 0.44, DOUX, { foyer: [0, 2.0, 0] }); }],
  question: ["« Et toi, c'est qui qu'tu devrais rappeler ? » : Bilal nous tend un combiné, la question reste en suspens ; derrière, les deux frères rient", (c) => { const k = lisse(c.p); return vue("tiede", mv([0.15, 2.15, 10.2], [0.05, 2.1, 9.5], k), mv([0, 1.45, 2.0], [0, 1.4, 2.2], k), 49, 0.485, MOY, { foyer: [0, 1.8, 2.7] }); }],
};
export const PLANS_COMBINE: PlanGen[] = DECOUPE.map(([id, s, m]) => P(id, PL[id][0], s, m, PL[id][1]));
