/**
 * Plans de caméra du lieu « cour » — RÈGLE N°8 (scène indice 8, ~42 s). Module SANS React. Chaque plan démarre sur un mot (`npx tsx scripts/mots.ts longue-dimanche`).
 * 14 plans : la cour au couchant vue de l'est (s09p1), plan au ras du sol qui suit les ombres (p2), le père et son fils qui joue dans son ombre (p3), le fils qui grandit (p4),
 * les gestes du père qui s'éteignent (p5), gros plan sur les pieds du narrateur qui entre (p6), l'enfant immobile sous le lampadaire qui n'a pas d'ombre (p7), le face-à-face (p8),
 * la photographie tendue (p9), la mère (p10), le bébé (p11), le deuxième enfant derrière elle (p12), le narrateur bouleversé (p13), la photo retournée : la date (p14).
 * La caméra reste toujours dans la cour (|x|, |z| < 21, y de 0,3 à 9) et jamais dans un personnage.
 */
import type { CtxGen } from "../../../../types";
import type { EtatConte, DonneesConte } from "../../../lib";
import { PL, fondu, type PlanLongue } from "../../contrat";
import { entre, lisse, mel, mel3, orb, plus, secousse, trav, viser, pos, type Cam, type V3 } from "../../../cam";
import { PHOTO_NAR, POS_PERE } from "./histoire";

const ev = (c: CtxGen) => (c.data as DonneesConte).ev;
void ev;

type Opt = { vignette?: number; brume?: [number, number]; entree?: number; sortie?: number; teinte?: [string, number]; sec?: number };
/** État commun : brume orange du couchant, vignette, fondus. */
function etat(c: CtxGen, cam: Cam, o: Opt = {}): EtatConte {
  const sh = o.sec ? secousse(c.T, o.sec) : null;
  const cam2: Cam = sh ? { ...cam, pos: plus(cam.pos, sh) } : cam;
  const fx: EtatConte["fx"] = { vignette: o.vignette ?? 0.42, teinte: o.teinte ?? ["#FF9A4A", 0.07] };
  const noir = fondu(c, o.entree ?? 0, o.sortie ?? 0);
  if (noir > 0.001) fx.noir = noir;
  return { cam: cam2, brouillard: ["#D6805A", o.brume?.[0] ?? 80, o.brume?.[1] ?? 330], ciel: "#D6805A", fx };
}
const T = (decor: string, persos: string, action: string, camera: string, lumiere: string, effets: string, son: string) =>
  `Décor : ${decor} | Personnages : ${persos} | Action/expressions : ${action} | Caméra : ${camera} | Lumière : ${lumiere} | Effets : ${effets} | Son : ${son}`;

const PHOTO_C: V3 = [2.3, 1.5, 0.3];
const NAR_TETE: V3 = [0.2, 2.5, 0.8];

export const PLANS: PlanLongue[] = [
  // 1 — « La huitième règle interdisait de laisser quelqu'un marcher exactement dans son ombre. » : la cour au soleil couchant, vue de l'est, grande descente vers la porte et le soleil
  PL(
    "cour",
    "s09p1",
    T("cour pavée au soleil couchant, mur bas et porte voûtée à l'ouest, soleil énorme derrière, longues ombres cubiques violettes, lampadaire", "homme long silhouette noire de dos au premier plan, à l'est (ombre démesurée sur la façade)", "l'homme ne bouge pas, les ombres s'étirent vers lui", "grande grue qui descend et avance vers le soleil", "orange et violet : contre-jour du couchant", "poussière dorée, faisceaux de la porte, nuages", "vent léger, murmure de cour, cloche lointaine"),
    8,
    0,
    (c) => etat(c, trav(c, [17.5, 7.6, 8.0], [10.5, 3.6, 5.2], [-12, 2.6, 0], [-18, 2.4, 0], [56, 50], undefined, 0.45), { entree: 0.6 }),
  ),
  // 2 — « Les habitants disaient que les ombres conservaient une partie de notre identité. » : plan au ras du sol qui suit les ombres allongées
  PL(
    "cour",
    "s09p2",
    T("pavés, ombres allongées de cubes et de jardinières qui s'étirent vers la façade orange", "personne", "les ombres paraissent presque vivantes", "travelling au ras des pavés qui suit les ombres vers l'est", "pavés orange, ombres violettes profondes, façade incendiée au fond", "poussière rasante, vignette", "pas lointains, vent, craquement de pierre"),
    8,
    12,
    (c) => etat(c, trav(c, [-10.5, 0.6, 3.8], [0.5, 0.75, 3.2], [14, 0.5, 3.0], [14, 0.8, 3.1], [64, 58], undefined, 0.5), { vignette: 0.5 }),
  ),
  // 3 — « Un homme avait autrefois laissé son fils jouer dans la sienne. » : le père (évoqué) et son fils qui court dans son ombre
  PL(
    "cour",
    "s09p3",
    T("cour, sol pavé, ombre démesurée du père qui s'étire vers l'est", "père évoqué (manteau, chapeau) et son petit garçon (pull ocre) en transparence dorée", "l'enfant court et saute dans l'ombre de son père, qui gesticule en riant", "orbite lente à hauteur d'adulte, côté sud", "contre-jour doré sur les silhouettes, ombre violette", "apparition translucide, halos chauds", "rires d'enfant lointains, pas qui sautent"),
    8,
    24,
    (c) => orb([-6.0, 1.7, -3], [9.4, 8.6], [0.0, 0.7], [3.0, 3.0], lisse(c.p), 44, 0.45),
  ),
  // 4 — « Le garçon avait grandi, mais son père avait progressivement perdu ses gestes… » : le fils a grandi, le père s'immobilise
  PL(
    "cour",
    "s09p4",
    T("même cour, ombres longues", "fils devenu grand à côté du père évoqué", "le fils se tient debout, grand, près du père dont les bras bougent de moins en moins", "léger travelling d'approche en biais", "contre-jour orange, silhouettes dorées", "halos fantômes", "silence qui s'installe, vent"),
    8,
    35,
    (c) => etat(c, trav(c, [-15.0, 2.8, 3.8], [-14.0, 2.8, 3.4], [-8.0, 2.3, -3.2], [-8.0, 2.3, -3.2], [42, 38], undefined, 0.45)),
  ),
  // 5 — « …sa mémoire et sa personnalité. » : le père, de plus en plus immobile, jusqu'à s'effacer
  PL(
    "cour",
    "s09p5",
    T("même cour, le soleil bas derrière lui", "père évoqué en gros plan", "ses mains retombent, son regard devient vide, sa silhouette pâlit", "plan rapproché, très lente poussée", "contre-jour doré, visage dans l'ombre violette", "transparence qui grandit, poussière dorée", "dernier souffle de vent, silence"),
    8,
    44,
    (c) => {
      const k = lisse(c.p);
      return etat(c, viser([mel(-4.4, -4.8, k), mel(3.0, 2.85, k), mel(1.4, 0.6, k)], [POS_PERE[0], mel(2.7, 2.5, k), POS_PERE[2]], mel(40, 34, k), 0.5, 0.45), { vignette: 0.55 });
    },
  ),
  // 6 — « Quand je suis arrivé dans la cour, » : gros plan sur les pieds du narrateur qui avance sur les pavés, son ombre jusqu'à la caméra
  PL(
    "cour",
    "s09p6",
    T("pavés de la cour, ombre de l'ouest", "narrateur (chaussures sombres) qui marche", "il traverse la cour, son ombre s'allonge vers nous", "caméra au ras du sol qui recule devant lui", "orange rasant sur les pavés, ombre violette", "poussière, vignette", "pas sur les pavés, vent"),
    8,
    52,
    (c) => {
      const n = pos(c, "cour.nar");
      return etat(c, viser([n[0] + 2.7, 0.55, n[2] + 1.0], [n[0], 0.55, n[2]], 40, 0.5, 0.5), { vignette: 0.5 });
    },
  ),
  // 7 — « …un enfant se tenait immobile sous un lampadaire. Il n'avait aucune ombre. » : l'enfant et le lampadaire, puis le sol sans ombre
  PL(
    "cour",
    "s09p7",
    T("lampadaire allumé au centre de la cour, flaque de lumière sur les pavés", "enfant pâle (vêtements clairs) immobile, narrateur qui s'approche, homme sombre au loin", "l'enfant ne bouge pas ; le sol à ses pieds reste nu alors que le lampadaire et le narrateur projettent des ombres", "grand plan qui descend vers le sol à côté de l'enfant", "lanterne chaude, flaque dorée, soleil rasant", "halos, poussière", "bourdonnement de la lanterne, vent"),
    8,
    59,
    (c) => {
      const k = lisse(c.p);
      return etat(c, viser(mel3([-3.2, 3.4, 6.5], [-0.6, 0.65, 4.3], k), [3.2, mel(3.0, 0.45, k), 0.6], mel(46, 36, k), 0.5, 0.45), { vignette: 0.5 });
    },
  ),
  // 8 — « Il m'a demandé si je connaissais sa mère. » : le face-à-face profil, le narrateur et l'enfant
  PL(
    "cour",
    "s09p8",
    T("cour, lampadaire, façade nord violette", "narrateur et enfant face à face", "l'enfant lève les yeux vers lui et demande", "plan moyen de profil, léger rapprochement", "soleil rasant dans le dos du narrateur, visage de l'enfant doré", "poussière, vignette douce", "voix d'enfant dans le silence de la cour"),
    8,
    71,
    (c) => etat(c, trav(c, [1.7, 2.6, 7.4], [1.9, 2.4, 6.6], [1.7, 2.1, 0.8], [1.7, 2.1, 0.8], [40, 36], undefined, 0.45)),
  ),
  // 9 — « Puis il m'a montré une photographie. » : la main de l'enfant qui tend la photo
  PL(
    "cour",
    "s09p9",
    T("cour, lampadaire", "enfant dont le bras se tend, narrateur de dos au premier plan", "l'enfant montre la photographie", "par-dessus l'épaule du narrateur, travelling lent vers la photo", "lumière dorée sur le papier", "poussière dorée", "froissement de papier"),
    8,
    79,
    (c) => etat(c, trav(c, [-0.9, 3.1, 3.1], [0.3, 2.7, 2.7], PHOTO_C, PHOTO_C, [34, 28], undefined, 0.45)),
  ),
  // 10 — « C'était une femme que je reconnaissais immédiatement. » : la photo en gros plan
  PL(
    "cour",
    "s09p10",
    T("photographie ancienne jaunie, mère en cardigan vert", "main de l'enfant qui tient la photo", "on reconnaît la mère", "gros plan sur la photo, poussée lente", "lumière dorée du couchant sur le papier", "grain du papier, vignette", "silence, souffle"),
    8,
    85,
    (c) => etat(c, trav(c, [0.2, 2.2, 2.4], [1.0, 1.9, 2.0], PHOTO_C, PHOTO_C, [28, 22], undefined, 0.46), { vignette: 0.5 }),
  ),
  // 11 — « Ma mère. Sur la photo, elle tenait un petit garçon dans ses bras. Moi. » : la mère et le bébé
  PL(
    "cour",
    "s09p11",
    T("photographie : une jeune femme tient un bébé emmitouflé", "photo seule", "le bébé, c'est le narrateur", "poussée vers le bébé dans ses bras", "lumière dorée, grain", "grain, vignette", "silence, battement de cœur lointain"),
    8,
    92,
    (c) => {
      const k = lisse(c.p);
      return etat(c, viser(mel3([0.4, 1.8, 1.35], [1.0, 1.5, 0.95], k), mel3(PHOTO_C, [2.3, 1.4, 0.38], k), mel(22, 15, k), 0.5, 0.46), { vignette: 0.5 });
    },
  ),
  // 12 — « Mais derrière elle se tenait un deuxième enfant. » : la caméra glisse derrière la mère jusqu'au deuxième enfant
  PL(
    "cour",
    "s09p12",
    T("photographie : derrière la mère, un petit garçon en pull corail à moitié caché", "petit frère (photo)", "il dépasse de l'épaule de la mère, souriant, inconnu", "glissé de la mère vers le visage de l'enfant caché, fov qui se resserre", "lumière dorée, grain", "grain, léger tremblé", "note grave qui monte"),
    8,
    106,
    (c) => {
      const k = lisse(c.p);
      return etat(c, viser([1.0, mel(1.55, 1.7, k), mel(0.95, 1.1, k)], mel3([2.3, 1.4, 0.38], [2.3, 1.66, 0.55], k), mel(17, 11, k), 0.5, 0.46), { vignette: 0.55, sec: 0.004 });
    },
  ),
  // 13 — « Je n'avais jamais vu cette photographie. » : le narrateur bouleversé
  PL(
    "cour",
    "s09p13",
    T("cour, soleil bas dans son dos, lampadaire flou", "narrateur (veste bleu nuit, écharpe grise)", "il fixe la photo sans comprendre", "plan rapproché de face, léger tremblé", "visage dans l'ombre violette, halo orange autour de la tête", "profondeur de champ", "souffle, silence"),
    8,
    114,
    (c) => {
      const k = lisse(c.p);
      return etat(c, viser([mel(2.4, 2.0, k), 3.0, mel(4.3, 3.8, k)], [0.7, 2.4, 0.8], mel(30, 25, k), 0.5, 0.42), { vignette: 0.5, sec: 0.01, brume: [30, 130] });
    },
  ),
  // 14 — « Je n'avais jamais su que j'avais eu un frère. » : le narrateur retourne la photo et découvre une date manuscrite, fondu au noir
  PL(
    "cour",
    "s09p14",
    T("photographie entre les mains du narrateur, enfant sans ombre derrière", "narrateur de dos, enfant", "il retourne la photo : au dos, une date écrite à la main", "par-dessus l'épaule, poussée lente pendant que la photo pivote", "or du couchant sur le papier, ciel violet", "pivot de la photo, fondu au noir", "papier qui se retourne, silence, puis fondu"),
    8,
    120,
    (c) => {
      const dm = Math.min(c.d, 3.1);
      const k = lisse(Math.min(1, c.t / dm));
      const noir = Math.max(0, 1 - (dm - c.t) / 0.8);
      const e = etat(c, viser(mel3([1.3, 2.7, 5.2], [2.1, 2.45, 4.2], k), mel3([PHOTO_NAR[0] + 0.0, PHOTO_NAR[1] + 0.05, PHOTO_NAR[2]], [PHOTO_NAR[0] + 0.1, PHOTO_NAR[1] - 0.05, PHOTO_NAR[2]], k), mel(30, 24, k), 0.5, 0.46), { vignette: 0.5 + 0.15 * k });
      e.fx = { ...e.fx, noir: Math.max(noir, 0) };
      return e;
    },
  ),
];
void entre;
