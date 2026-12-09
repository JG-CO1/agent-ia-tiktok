/**
 * Plans du lieu « olympique » — BARCELONE 1992 (scène 5, indice 4, mots 78 à 161 ; ≈ 272,5 à 304,5 s). Module SANS React.
 * Chaque plan démarre sur un mot [scène 4, mot] (voir `npx tsx scripts/mots.ts sportif-jordan`). Le plan suivant (arène, mot 162) est celui d'un autre lieu.
 * Images-clés : grue vers le parquet sous le tableau « BARCELONE 1992 » (s05o1), la sélection en ligne où Jordan arrive (s05o2), l'entraîneur en silhouette (s05o3),
 * dribble (s05o4), passe puis dunk (s05o5), trio de joie (s05o6), podium doré qui monte puis huit pastilles (s05o7), plan d'ensemble « +44 » (s05o8), médailles 1992 et 1984 (s05o9).
 */
import { PL } from "../../../longue/contrat";
import type { PlanLongue } from "../../../longue/contrat";
import type { CtxGen } from "../../../../types";
import type { EtatConte } from "../../../lib";
import { lisse, mel, mel3, orbite, pos, viser, type Cam, type V3 } from "../../../cam";
import { S } from "./histoire";

const BRUME: [string, number, number] = ["#10204A", 90, 280];
const CIEL = "#0B1230";

function E(c: CtxGen, cam: Cam, o: { vignette?: number; teinte?: [string, number]; flash?: [string, number] } = {}): EtatConte {
  void c;
  return { cam, brouillard: BRUME, ciel: CIEL, ambiance: "arene", fx: { vignette: o.vignette ?? 0.3, teinte: o.teinte ?? ["#FFC857", 0.07], ...(o.flash && o.flash[1] > 0.01 ? { flash: o.flash } : {}) } };
}
const borne = (x: number) => Math.min(1, Math.max(0, x));

export const PLANS: PlanLongue[] = [
  // ============ 1. grue : du tableau d'affichage vers le parquet
  PL("olympique", "s05o1", "Décor : grande salle de compétition générique (gradins pleins de spectateurs en blocs, drapeaux unis suspendus, rampes de lumière, tableau d'affichage cubique « BARCELONE 1992 » suspendu au centre) | Personnages : la sélection en ligne sur le parquet, Jordan qui sort du tunnel | Action : 1992, Jeux olympiques de Barcelone | Caméra : grue qui descend du tableau vers le parquet | Lumière : blanc chaud des rampes, bleu marine et or | Effets : flashs des photographes dans les gradins | Son : rumeur de salle comble, flashs", S, 78, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([6, 8.6, 19], [10, 6.0, 13.5], k), mel3([0, 16.5, 0], [-1, 2.4, -3], k), mel(56, 46, k), 0.5, 0.45));
  }),
  // ============ 2. travelling devant la sélection : Jordan rejoint la ligne
  PL("olympique", "s05o2", "Décor : le parquet vu de côté, la ligne de la sélection américaine devant le banc, gradins et drapeaux derrière | Personnages : onze coéquipiers en bleu marine et blanc (maillots sans inscription), Jordan arrive du tunnel et prend place dans la ligne | Action : il rejoint la sélection américaine | Caméra : travelling latéral à hauteur d'homme | Lumière : parquet doré, fond bleu nuit | Effets : — | Son : applaudissements, pas sur le parquet", S, 87, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-13, 3.5, 12.5], [5, 3.5, 12.5], k), mel3([-5, 2.4, -4], [2, 2.4, -4], k), mel(46, 41, k), 0.5, 0.44));
  }),
  // ============ 3. l'entraîneur en silhouette (orbite)
  PL("olympique", "s05o3", "Décor : bord du terrain, banc de touche, gradins sombres derrière | Personnages : l'entraîneur en silhouette sombre, bras croisés, immobile (aucune parole) | Action : l'équipe est dirigée par l'entraîneur | Caméra : orbite lente autour de lui, plan légèrement bas | Lumière : contre-jour froid sur le costume sombre | Effets : — | Son : rumeur étouffée", S, 95, (c) => {
    const k = lisse(c.p);
    const centre: V3 = [3, 2.5, -9.9];
    return E(c, viser(orbite(centre, mel(7.5, 5.6, k), mel(-0.95, 0.55, k), mel(2.6, 3.4, k)), centre, mel(44, 34, k), 0.5, 0.42), { vignette: 0.42 });
  }),
  // ============ 4. dribble : travelling qui suit Jordan
  PL("olympique", "s05o4", "Décor : le parquet en pleine longueur, panier au fond à droite, gradins flous | Personnages : Jordan en bleu marine dribble à pleine vitesse, trois défenseurs turquoise | Action : l'équipe olympique intègre pour la première fois des joueurs de la NBA ; la balle file | Caméra : travelling latéral qui accompagne le dribble | Lumière : blanc franc, parquet doré | Effets : — | Son : balle qui rebondit, baskets qui crissent", S, 107, (c) => {
    const mj = pos(c, "olympique.mj");
    return E(c, viser([mj[0] - 2.5, 3.4, 12.5], [mj[0] + 3.5, 2.2, 1.0], 42, 0.5, 0.45));
  }),
  // ============ 5. passe puis dunk
  PL("olympique", "s05o5", "Décor : le panier est, filet et panneau blanc, parquet | Personnages : Jordan passe le ballon à un coéquipier qui s'envoie et claque un dunk | Action : la passe, la course, le dunk | Caméra : plan large qui suit la passe puis se rapproche du panier | Lumière : blanc franc | Effets : ballon qui retombe dans le filet | Son : passe, balle sur le parquet, claquement au cercle, filet", S, 114, (c) => {
    const k = lisse(borne(c.p / 0.68));
    return E(c, viser(mel3([8, 3.4, 10.5], [14.5, 4.6, 6.8], k), mel3([8, 2.6, -1], [19.8, 4.6, 0], k), mel(54, 36, k), 0.5, 0.44), { vignette: 0.34 });
  }),
  // ============ 6. trio de joie, orbite
  PL("olympique", "s05o6", "Décor : centre du parquet, tribunes et drapeaux en fond | Personnages : Jordan entouré de deux coéquipiers (aucun nom), joie, poings levés | Action : Jordan joue aux côtés de deux légendes de la ligue | Caméra : orbite lente autour du trio | Lumière : dorée | Effets : flashs dans les gradins | Son : ovation", S, 120, (c) => {
    const k = lisse(c.p);
    const centre: V3 = [0, 3.3, 0];
    return E(c, viser(orbite(centre, mel(10, 8.2, k), mel(-0.55, 0.5, k), mel(3.6, 4.2, k)), centre, mel(42, 37, k), 0.5, 0.45), { teinte: ["#FFC857", 0.1] });
  }),
  // ============ 7. podium qui monte, la caméra se lève vers le tableau et ses huit pastilles
  PL("olympique", "s05o7", "Décor : podium doré à trois marches qui monte du sol au centre d'un tapis marine, puis le tableau d'affichage cubique | Personnages : Jordan et la sélection montent sur les marches | Action : la sélection remporte la médaille d'or avec huit victoires en huit matchs : huit pastilles s'allument une à une, puis « 8 – 0 » | Caméra : contre-plongée sur le podium puis relevé vers le tableau | Lumière : or éclatant, confettis | Effets : pluie de confettis, halo doré | Son : buzzer, ovation, podium qui monte", S, 131, (c) => {
    const k1 = lisse(borne((c.p - 0.22) / 0.4));
    const k2 = lisse(c.p);
    return E(c, viser(mel3([1.5, 2.3, 14.5], [0, 4.2, 17.5], k2), mel3([0, 3.4, 0], [0, 14.6, 0], k1), mel(48, 52, k2), 0.5, 0.45), { teinte: ["#FFD36A", 0.12], vignette: 0.28 });
  }),
  // ============ 8. plan d'ensemble de l'équipe, « +44 » sur le tableau
  PL("olympique", "s05o8", "Décor : vue d'ensemble de l'arène : l'équipe réunie autour du podium doré, le tableau d'affichage au-dessus qui affiche « +44 » | Personnages : toute la sélection (douze joueurs en blocs), Jordan sur la marche du centre | Action : elle bat ses adversaires de quarante-quatre points en moyenne | Caméra : plan large depuis les gradins, glissé lent | Lumière : or, flashs | Effets : confettis | Son : ovation", S, 143, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-5, 13.6, 25.5], [6, 13.2, 24.5], k), mel3([0, 7.2, 0], [0, 7.2, 0], k), mel(58, 53, k), 0.5, 0.42), { teinte: ["#FFD36A", 0.1], vignette: 0.3 });
  }),
  // ============ 9. portrait de Jordan et les deux médailles
  PL("olympique", "s05o9", "Décor : la marche haute du podium doré, tribune floue derrière | Personnages : Jordan lève le bras, sourire | Action : il possède une médaille d'or olympique de 1992 ; une seconde, remportée en 1984, s'ajoute à côté de la première | Caméra : travelling avant lent sur son visage, les deux médailles de part et d'autre | Lumière : dorée, étincelles | Effets : halos des médailles, étincelle à l'arrivée de la seconde | Son : tintement des médailles", S, 152, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-1.2, 5.6, 10.0], [0.8, 5.5, 7.4], k), mel3([0.2, 5.0, 0], [0, 5.0, 0], k), mel(38, 32, k), 0.5, 0.45), { teinte: ["#FFD36A", 0.12], vignette: 0.34 });
  }),
];
