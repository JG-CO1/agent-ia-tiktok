/**
 * Plans du lieu « gare » — RÈGLE N°5 : NE JAMAIS PRENDRE LE DERNIER TRAIN (scène 6, indice 5). Module SANS React.
 * Chaque plan démarre sur un mot [scène 5, mot] (voir `npx tsx scripts/mots.ts longue-dimanche`).
 * Images-clés : la gare de nuit en grue (s06p1), l'affiche de la règle (s06p2), le contrôleur et les horaires (s06p3), l'arrivée du train à 23:59 (s06p4),
 * le voyageur qui monte (s06p5), le départ vu du quai (s06p6) puis de la fenêtre (s06p7), la voie vide et la carte postale (s06p8-p9),
 * le billet sous le banc (s06p10), recto (s06p11), verso (s06p12), le cœur qui s'arrête (s06p13), le billet qui jaunit puis le vieux théâtre (s06p14).
 */
import { PL, fondu } from "../../contrat";
import type { PlanLongue } from "../../contrat";
import type { CtxGen } from "../../../../types";
import type { EtatConte } from "../../../lib";
import { entre, faceA, lisse, mel, mel3, orbite, rel, viser, type Cam, type V3 } from "../../../cam";
import { PORTE_Z, TH_X } from "./monde";
import { dzTrain, S } from "./histoire";

type Ev = Record<string, number>;
const evD = (c: CtxGen) => (c.data as { ev: Ev }).ev;

const BRUME: [string, number, number] = ["#0E1D34", 70, 280];
const CIEL = "#081426";

function E(c: CtxGen, cam: Cam, o: { vignette?: number; amb?: string; entree?: number; sortie?: number; flash?: [string, number]; teinte?: [string, number] } = {}): EtatConte {
  const noir = fondu(c, o.entree ?? 0, o.sortie ?? 0);
  return {
    cam,
    brouillard: BRUME,
    ciel: CIEL,
    ambiance: o.amb ?? "quai",
    fx: { vignette: o.vignette ?? 0.34, teinte: o.teinte ?? ["#4F86C8", 0.1], ...(noir > 0.001 ? { noir } : {}), ...(o.flash && o.flash[1] > 0.01 ? { flash: o.flash } : {}) },
  };
}
const fmt = (n: number) => n.toFixed(3);
const billet = (o: number, flip: number, jauni: number, dim: number, plein: number) => `billet@${fmt(o)}@${fmt(flip)}@${fmt(jauni)}@${fmt(dim)}@${fmt(plein)}`;

export const PLANS: PlanLongue[] = [
  // ============ 1. la gare de nuit, grue descendante le long du quai
  PL("gare", "s06p1", "Décor : gare cubique de nuit, quai vide aux dalles bleu acier, auvent de métal, lampadaires froids, tour de l'horloge qui marque minuit moins une, voies qui filent dans le noir | Personnages : aucun | Action : la règle est affichée dans toutes les gares | Caméra : grue descendante vers le quai, le long des voies | Lumière : bleu acier de la nuit, halos froids des lampadaires | Effets : poussière froide, fondu d'entrée | Son : vent sur les rails, grésillement de lampe", S, 0, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-3.5, 15.5, 50], [-6.5, 6.8, 38], k), mel3([-9, 5, -12], [-9, 3.4, -16], k), mel(56, 50, k), 0.5, 0.45), { entree: 0.4, vignette: 0.4 });
  }),
  // ============ 2. le narrateur devant l'affiche de la règle
  PL("gare", "s06p2", "Décor : mur de la gare, affiche de la règle n°5 en grand, lampadaire froid | Personnages : narrateur de dos, carnet rouge à la main | Action : NE JAMAIS MONTER DANS LE DERNIER TRAIN DE LA JOURNÉE | Caméra : poussée lente par-dessus l'épaule du narrateur vers l'affiche | Lumière : halo froid sur l'affiche, ombre du narrateur | Effets : — | Son : lampe qui grésille", S, 9, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-8.2, 4.4, -5.0], [-10.4, 3.9, -6.6], k), mel3([-16, 4.8, -9.2], [-16, 4.6, -9.2], k), mel(42, 32, k), 0.5, 0.44), { vignette: 0.44 });
  }),
  // ============ 3. le contrôleur explique : aucun horaire officiel
  PL("gare", "s06p3", "Décor : mur de gare, tableau des horaires (dernier départ 23:12), affiche de la règle | Personnages : contrôleur (képi, écharpe rouge, lanterne) qui explique, narrateur qui l'écoute | Action : ce train ne figure sur aucun horaire officiel | Caméra : orbite lente autour des deux hommes | Lumière : lanterne ambre contre bleu acier | Effets : — | Son : voix étouffée, vent", S, 20, (c) => {
    const k = lisse(c.p);
    return E(c, viser(orbite([-12.4, 0, -6.8], mel(7.6, 6.0, k), mel(0.95, 2.0, k), mel(4.3, 4.0, k)), [-12.4, 3.1, -6.8], mel(48, 42, k), 0.5, 0.44), { vignette: 0.44 });
  }),
  // ============ 4. 23:59 : le train arrive, le phare grandit dans la nuit
  PL("gare", "s06p4", "Décor : quai et voie vue depuis le bord du quai, rails qui fuient vers le nord | Personnages : aucun | Action : chaque soir, à 23:59, le train arrive : un phare jaune sort de la nuit, la locomotive à vapeur passe en soufflant | Caméra : fixe basse sur le bord du quai, très léger glissement | Lumière : phare jaune, vapeur, bleu acier | Effets : fumée, vapeur, halo du phare | Son : train qui arrive, sifflet, freins", S, 33, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-6.6, 3.0, 26], [-5.8, 2.7, 22], k), mel3([0, 3.6, -26], [-1.0, 3.3, -2], k), mel(46, 44, k), 0.5, 0.44), { vignette: 0.46 });
  }),
  // ============ 5. le voyageur monte dans le train
  PL("gare", "s06p5", "Décor : le train ancien à quai, fenêtres jaunes, silhouettes figées sur les banquettes, vapeur | Personnages : voyageur solitaire (manteau gris, chapeau, valise) | Action : il avait décidé de le prendre pour rejoindre sa femme hospitalisée : il traverse le quai et monte | Caméra : travelling d'accompagnement depuis le quai, vers la porte de la voiture | Lumière : lumière jaune des fenêtres sur les dalles | Effets : vapeur | Son : pas, valise, porte de wagon", S, 42, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-9.6, 3.6, -3.6], [-7.2, 3.2, -5.4], k), mel3([-8.5, 3.0, -12], [-3.0, 3.4, -9.4], k), mel(44, 36, k), 0.5, 0.44), { vignette: 0.44 });
  }),
  // ============ 6. le train part (vu du quai)
  PL("gare", "s06p6", "Décor : le train qui s'ébranle le long du quai, fenêtres jaunes qui défilent | Personnages : aucun | Action : le train était parti | Caméra : fixe basse, le train glisse devant l'objectif | Lumière : défilé de fenêtres jaunes | Effets : fumée, vapeur | Son : roues, vapeur, sifflet", S, 54, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-6.2, 2.7, -22], [-6.4, 2.8, -20], k), mel3([0, 3.6, 8], [-0.5, 3.6, 12], k), mel(42, 38, k), 0.5, 0.44), { vignette: 0.46 });
  }),
  // ============ 7. point de vue de la fenêtre du train : le quai défile puis la nuit
  PL("gare", "s06p7", "Décor : intérieur d'une voiture ancienne vue de la fenêtre : banquettes vertes, silhouettes figées, quai et lampadaires qui défilent, puis la campagne noire | Personnages : silhouettes assises immobiles | Action : il n'est jamais arrivé à destination | Caméra : subjective à la fenêtre, le monde défile | Lumière : jaune de l'intérieur, bleu acier dehors | Effets : défilement des lampadaires | Son : roulement, soufflet de la vapeur", S, 58, (c) => {
    const k = lisse(c.p);
    const dz = dzTrain(evD(c), c.T);
    const zc = PORTE_Z(1) - 2.4;
    const pos: V3 = [-0.1, 3.9, zc + dz];
    const look: V3 = [-10, mel(3.5, 3.2, k), zc + dz + mel(-3.0, 2.5, k)];
    return E(c, viser(pos, look, mel(58, 62, k), 0.5, 0.44), { vignette: 0.5, teinte: ["#FFC866", 0.06] });
  }),
  // ============ 8. la voie vide, le train au loin
  PL("gare", "s06p8", "Décor : les rails vides qui fuient vers le sud dans la nuit, un petit train de lumière au loin | Personnages : aucun | Action : des années plus tard, sa femme avait reçu... | Caméra : travelling arrière lent au ras des rails | Lumière : bleu acier, points jaunes lointains | Effets : brume | Son : vent, rail qui vibre", S, 64, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([5.8, 2.0, -44], [5.8, 2.3, -52], k), mel3([0.4, 2.6, 160], [0.4, 2.8, 170], k), mel(40, 36, k), 0.5, 0.44), { vignette: 0.5 });
  }),
  // ============ 9. la carte postale : « Je suis encore en route. »
  PL("gare", "s06p9", "Décor : la voie et le ciel étoilé, une carte postale manuscrite au premier plan | Personnages : aucun | Action : une carte postale avec une seule phrase : « Je suis encore en route. » | Caméra : dérive lente au-dessus des rails ; la carte glisse dans le cadre | Lumière : bleu nuit, papier crème | Effets : incrustation de la carte | Son : papier, vent", S, 72, (c) => {
    const k = lisse(c.p);
    const kc = lisse(entre(c.t, 0.35, 1.3));
    return E(c, viser(mel3([5.4, 2.6, -52], [5.0, 3.0, -56], k), mel3([0.5, 3.0, 150], [0.5, 4.2, 150], k), mel(44, 40, k), 0.5, 0.44), { vignette: 0.5, amb: `carte@${fmt(kc)}` });
  }),
  // ============ 10. le narrateur trouve le billet sous le banc
  PL("gare", "s06p10", "Décor : banc de quai en bois, le vieux billet à terre dans une petite lueur | Personnages : narrateur accroupi | Action : j'ai trouvé un vieux billet sous un banc | Caméra : plan bas, poussée vers le billet | Lumière : halo ambre du billet, bleu acier autour | Effets : scintillement | Son : papier, pas", S, 87, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-9.2, 2.5, 13.2], [-10.8, 2.3, 12.0], k), mel3([-14.2, 2.0, 9.4], [-14.5, 1.9, 9.4], k), mel(36, 27, k), 0.5, 0.44), { vignette: 0.5 });
  }),
  // ============ 11. recto du billet : son nom, la date d'il y a quinze ans
  PL("gare", "s06p11", "Décor : gros plan du vieux billet (carton crème, en-tête rouge, nom gribouillé, date, 23:59) | Personnages : narrateur flou derrière | Action : il portait mon nom ; la date remontait à quinze ans | Caméra : gros plan sur le billet, léger roulis | Lumière : lumière chaude sur le carton, fond sombre | Effets : incrustation du billet | Son : souffle", S, 95, (c) => {
    const k = lisse(c.p);
    const o = lisse(entre(c.t, 0, 0.45));
    return E(c, faceA(c, "gare.nar", [3.9, 3.3], 2.7, 0.5, 34, 2.4, 0.42), { vignette: 0.5, amb: billet(o, 0, 0, 0.8 * o * (0.9 + 0.1 * k), 0) });
  }),
  // ============ 12. verso : « Ne laisse pas maman partir seule. »
  PL("gare", "s06p12", "Décor : le billet retourné : écriture manuscrite au dos | Personnages : narrateur flou derrière | Action : au dos, quelqu'un avait écrit : « Ne laisse pas maman partir seule. » | Caméra : gros plan, le billet se retourne puis se fixe | Lumière : carton chaud, ombre | Effets : retournement du billet | Son : papier, silence", S, 105, (c) => {
    const flip = lisse(entre(c.t, 0.1, 0.9));
    return E(c, faceA(c, "gare.nar", [3.3, 3.0], 2.7, 0.5, 34, 2.4, 0.42), { vignette: 0.52, amb: billet(1, flip, 0, 0.82, 0) });
  }),
  // ============ 13. le cœur s'arrête
  PL("gare", "s06p13", "Décor : le quai de nuit derrière le narrateur, lampadaire en halo | Personnages : narrateur, main sur le cœur | Action : j'ai senti mon cœur s'arrêter | Caméra : gros plan sur le visage, poussée lente | Lumière : halo froid, joues bleutées | Effets : vignette serrée | Son : battement de cœur qui s'arrête", S, 119, (c) => {
    return E(c, faceA(c, "gare.nar", [3.7, 2.6], 2.7, 0.3, 32, 2.4, 0.42), { vignette: 0.58 });
  }),
  // ============ 14. le billet jaunit ; le vieux théâtre dans la nuit
  PL("gare", "s06p14", "Décor : le billet qui jaunit jusqu'au papier vieux, puis la façade d'un vieux théâtre de pierre éclairé de lumières chaudes, de l'autre côté des voies | Personnages : narrateur (début) | Action : à cette époque, ma mère m'avait dit qu'elle était partie en voyage pendant quelques jours | Caméra : gros plan du billet puis poussée lente vers le théâtre | Lumière : papier ambre, façade de pierre bleutée aux portes dorées | Effets : le papier plein cadre masque la coupe, fondu au noir final | Son : tenue grave", S, 124, (c) => {
    const t = c.t;
    const jauni = lisse(entre(t, 0.1, 1.2));
    const plein = lisse(entre(t, 1.2, 1.9)) * (1 - lisse(entre(t, 2.2, 3.5)));
    const o = 1 - lisse(entre(t, 1.6, 1.95));
    const dim = 0.8 * o;
    const amb = billet(o, 1, jauni, dim, plein);
    if (t < 2.0) return E(c, faceA(c, "gare.nar", [3.3, 3.0], 2.7, 0.5, 34, 2.4, 0.42), { vignette: 0.5, amb });
    const k = lisse(entre(t, 2.0, c.d));
    return E(c, viser(mel3([-9.5, 3.7, 5.5], [-5.2, 3.2, 5.5], k), mel3([TH_X, 8.0, 5.5], [TH_X, 7.2, 5.5], k), mel(44, 34, k), 0.5, 0.44), { vignette: 0.46, amb, sortie: 0.55 });
  }),
];
void rel;
