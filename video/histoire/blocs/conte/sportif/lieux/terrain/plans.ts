/**
 * Plans du lieu « terrain » (module SANS React).
 * Scène 0 (introduction, mots 0 à 43, 7 plans) : six trophées qui s'allument (s01p1), silhouette de Jordan de dos devant eux (s01p2), travelling vers le garçon qui tire seul (s01p3),
 * éclats rapides « le refus » (portail enchaîné, s01p4), « les défaites » (genoux au sol sous la pluie, s01p5), « une première retraite » (le ballon abandonné, les lumières qui s'éteignent, s01p6),
 * « Voici l'histoire… » : grande grue vers le ciel au-dessus du garçon sous son seul projecteur (s01p7).
 * Scène 1 (chapitre 1, mots 159 à 191, 4 plans) : le même terrain à l'aube (s02p17 à s02p20) jusqu'à la route du campus (fondu).
 */
import type { CtxGen } from "../../../../types";
import type { EtatConte } from "../../../lib";
import { PL, fondu, type PlanLongue } from "../../../longue/contrat";
import { lisse, mel, mel3, orbite, pos, trav, viser, type Cam, type V3 } from "../../../cam";
import { BALLE_CENTRE, POS_GATE_ENFANT, POS_GENOU, POS_PRO, SPOT } from "./histoire";

const T = (decor: string, persos: string, action: string, camera: string, lumiere: string, effets: string, son: string) =>
  `Décor : ${decor} | Personnages : ${persos} | Action/expressions : ${action} | Caméra : ${camera} | Lumière : ${lumiere} | Effets : ${effets} | Son : ${son}`;

type Opt = { vignette?: number; entree?: number; sortie?: number; flash?: [string, number]; teinte?: [string, number]; amb?: "nuit" | "pluie" | "aube"; brume?: [number, number] };
function E(c: CtxGen, cam: Cam, o: Opt = {}): EtatConte {
  const amb = o.amb ?? "nuit";
  const noir = fondu(c, o.entree ?? 0, o.sortie ?? 0);
  const fx: NonNullable<EtatConte["fx"]> = { vignette: o.vignette ?? 0.36, teinte: o.teinte ?? (amb === "aube" ? ["#FFB070", 0.1] : ["#3A5FB0", 0.12]) };
  if (noir > 0.001) fx.noir = noir;
  if (o.flash && o.flash[1] > 0.01) fx.flash = o.flash;
  const fog: [string, number, number] = amb === "aube" ? ["#F2C89A", o.brume?.[0] ?? 150, o.brume?.[1] ?? 560] : amb === "pluie" ? ["#16213A", o.brume?.[0] ?? 30, o.brume?.[1] ?? 170] : ["#0A1630", o.brume?.[0] ?? 70, o.brume?.[1] ?? 340];
  return { cam, brouillard: fog, ciel: amb === "aube" ? "#F6C48C" : "#08142E", ambiance: amb, fx };
}
/** flash qui retombe en `d` secondes depuis le début du plan */
const eclat = (c: CtxGen, col: string, a = 0.55, d = 0.28): [string, number] => [col, Math.max(0, 1 - c.t / d) * a];

const MJ_TETE: V3 = [POS_PRO[0], 2.9, POS_PRO[2]];

export const PLANS: PlanLongue[] = [
  // ============ INTRODUCTION (scène 0)
  PL("terrain", "s01p1", T("terrain de quartier de nuit, clôture grillagée, mur bas de pierre, six socles alignés devant le grillage à l'ouest", "aucun", "six trophées dorés stylisés s'allument un à un, chacun avec un halo et un faisceau doré", "travelling latéral bas le long de la rangée de socles, qui monte doucement", "nuit bleue, or des trophées", "halos dorés, faisceaux, poussière", "vent léger, carillon qui monte à chaque trophée allumé"), 0, 0, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-10.5, 1.9, -9.5], [-9.5, 3.6, 3.4], k), mel3([-17.2, 3.0, -7.5], [-17.2, 3.4, 4.5], k), mel(52, 46, k), 0.5, 0.45), { entree: 0.5, vignette: 0.42 });
  }),
  PL("terrain", "s01p2", T("même terrain de nuit, mur de trophées éclairés à l'ouest", "silhouette de Michael Jordan (maillot rouge, short noir) de dos, immobile face aux trophées", "il contemple ses six titres et ses six trophées : une carrière légendaire", "recul et grue montante derrière lui, la silhouette se détache sur le halo doré", "contre-jour doré sur sa silhouette sombre", "halos, faisceaux, brume", "carillon étouffé, vent"), 0, 9, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-5.4, 2.6, 2.2], [1.5, 6.2, 5.6], k), mel3(MJ_TETE, [-14, 3.0, 0.4], k), mel(44, 50, k), 0.5, 0.45), { vignette: 0.42 });
  }),
  PL("terrain", "s01p3", T("terrain de nuit : court en asphalte, panier éclairé par un seul projecteur à l'est, trophées qui s'éteignent à l'ouest", "silhouette de Jordan puis, au loin, un jeune garçon (t-shirt jaune, short bleu) qui tire seul au panier", "avant d'être célèbre : un enfant dribble et tire, balle dans le filet", "grand travelling avant au-dessus du court, par-dessus l'épaule de la silhouette puis jusqu'au garçon", "bleu nuit, pool de lumière chaude autour du panier", "brume légère", "rebond du ballon, filet, vent"), 0, 13, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-12.5, 4.6, 3.4], [3.6, 2.5, 3.8], k), mel3([5.5, 2.5, 0.3], [8.0, 2.0, 0.3], k), mel(46, 36, k), 0.5, 0.46), { vignette: 0.4 });
  }),
  PL("terrain", "s01p4", T("portail grillagé du terrain, chaîne et cadenas, nuit", "le petit garçon (t-shirt jaune) dehors, de dos, la main sur le grillage", "le refus : le portail est fermé", "poussée rapide vers la chaîne et le cadenas", "bleu nuit, halo froid du poteau", "éclat blanc au cut", "cliquetis de chaîne, coup sourd"), 0, 29, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-0.2, 3.6, 19.6], [-0.9, 3.4, 17.6], k), [-1.1, 3.1, 12.9], mel(34, 28, k), 0.55, 0.45), { vignette: 0.5, flash: eclat(c, "#FFFFFF", 0.6) });
  }),
  PL("terrain", "s01p5", T("terrain sous la pluie, lumières froides, flaques", "silhouette de Jordan (tenue pro) à genoux au centre du court, tête basse, ballon qui roule à l'écart", "les défaites", "orbite rapide en contre-plongée autour de lui", "lumière froide désaturée, ciel noir", "pluie, éclat rouge", "pluie battante, grondement sourd"), 0, 31, (c) => {
    const k = lisse(c.p);
    return E(c, viser(orbite([POS_GENOU[0], 0, POS_GENOU[2]], mel(9.5, 6.5, k), mel(-0.2, 0.95, k), mel(1.0, 2.6, k)), [POS_GENOU[0], 1.5, POS_GENOU[2]], mel(40, 34, k), 0.5, 0.45), { amb: "pluie", vignette: 0.55, teinte: ["#8A2A2A", 0.16], flash: eclat(c, "#FF3A2A", 0.35, 0.25) });
  }),
  PL("terrain", "s01p6", T("centre du court de nuit, ballon abandonné au sol, poteaux d'éclairage qui s'éteignent", "Jordan (tenue pro) s'éloigne lentement, de dos, vers le mur de trophées éteints", "une première retraite : il laisse le ballon, les lumières s'éteignent une à une", "caméra au ras du sol derrière le ballon qui recule lentement", "bleu nuit, lumières qui s'éteignent", "obscurité qui gagne", "pas lents, clac des projecteurs qui s'éteignent"), 0, 33, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([1.6, 0.8, 3.1], [0.4, 1.1, 2.9], k), mel3([-8.0, 2.4, 0.8], [-11.0, 2.4, 0.8], k), mel(40, 34, k), 0.5, 0.45), { vignette: 0.55 });
  }),
  PL("terrain", "s01p7", T("terrain de nuit, un seul projecteur allumé sur le panier, ciel étoilé, ville au loin", "le jeune garçon qui tire seul, tout petit sous la lumière", "voici l'histoire d'un joueur hors du commun", "grande grue qui s'élève et s'éloigne au-dessus du court", "bleu nuit, cône de lumière chaude sur le garçon", "étoiles, brume", "rebond du ballon, vent, fondu en fin de scène"), 0, 37, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([3.6, 3.0, 5.4], [-9, 26, 15], k), mel3([8.0, 2.0, 0.3], [9, 3, 0.2], k), mel(40, 58, k), 0.5, 0.48), { vignette: 0.48, sortie: 0.5 });
  }),

  // ============ AUBE (scène 1, mots 159 à 191)
  PL("terrain", "s02p17", T("le même terrain à l'aube, lumière dorée rasante, grillage, ciel rose et or", "le jeune joueur du lycée (t-shirt gris, short vert) qui s'entraîne seul", "ce jeune joueur n'est pas encore la superstar : dribbles et tirs au petit matin", "travelling d'accompagnement qui avance vers lui", "dorée, contre-jour du soleil levant", "poussière dorée", "oiseaux de l'aube, rebonds du ballon"), 1, 159, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-1.5, 2.6, 7.4], [3.2, 3.0, 5.2], k), mel3([8.2, 2.4, 0.6], [8.2, 2.4, 0.6], k), mel(46, 40, k), 0.5, 0.46), { amb: "aube", vignette: 0.3, entree: 0.4 });
  }),
  PL("terrain", "s02p18", T("terrain à l'aube, panier à contre-jour", "le jeune joueur en tir en suspension", "il doit encore progresser et se faire remarquer : tirs répétés", "orbite basse autour de lui, du sud vers l'est", "soleil bas derrière le panier, halo doré", "poussière dorée, halo", "balle dans le filet, oiseaux"), 1, 171, (c) => {
    const k = lisse(c.p);
    return E(c, viser(orbite([8.2, 0, 0.6], mel(7.8, 6.2, k), mel(0.3, 1.45, k), mel(1.4, 2.4, k)), [8.4, 2.5, 0.5], mel(40, 34, k), 0.5, 0.45), { amb: "aube", vignette: 0.32 });
  }),
  PL("terrain", "s02p19", T("terrain à l'aube, le portail s'ouvre", "le jeune joueur qui ramasse son ballon et traverse le court vers le portail", "après le lycée, une nouvelle étape l'attend : il quitte le terrain", "plan large latéral qui le suit en travelling", "lumière dorée, longues ombres", "poussière", "pas sur l'asphalte, grincement du portail"), 1, 179, (c) => {
    const a = pos(c, "terrain.ado");
    const k = lisse(c.p);
    return E(c, viser(mel3([13.5, 3.4, 9.5], [8.0, 3.6, 12.2], k), [a[0], a[1] + 2.0, a[2]], mel(46, 40, k), 0.5, 0.45), { amb: "aube", vignette: 0.32 });
  }),
  PL("terrain", "s02p20", T("route bordée d'arbres qui part du portail vers un campus de briques et sa tour, à l'horizon, soleil levant", "le jeune joueur qui s'éloigne sur la route avec son ballon", "l'université de Caroline du Nord l'attend : la route vers le campus", "grue ascendante qui s'élève derrière lui et vise la tour du campus", "or et rose du soleil levant, brume dorée", "brume, fondu au noir en sortie", "oiseaux, pas sur la route, vent"), 1, 187, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-0.6, 4.6, 12.6], [-0.9, 15, 20], k), mel3([0, 5, 150], [0, 24, 330], k), mel(46, 34, k), 0.5, 0.5), { amb: "aube", vignette: 0.3, sortie: 0.55, brume: [140, 640] });
  }),
];
void BALLE_CENTRE;
void POS_GATE_ENFANT;
void SPOT;
