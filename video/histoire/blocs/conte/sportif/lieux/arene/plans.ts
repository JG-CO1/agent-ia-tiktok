/**
 * Plans du lieu « arene » (l'arène de Chicago, générique rouge et noir, aucune inscription). Module SANS React.
 * Scène 3 (indice) : mots 24 → fin (164,7 → 236,9 s) ; scène 4 : mots 0 → 77 (236,9 → 272,5 s) puis 162 → fin (304,5 → 324,5 s) ;
 * scène 5 : mots 40 → 121 (342,4 → 377,2 s) ; scène 6 : mots 0 → 17 (416,2 → 424,5 s). Identifiants : s04p50… (scène 3), s05p50… (scène 4),
 * s06p50… (scène 5), s07p50… (scène 6). Chaque plan démarre sur un mot du récit ; le plan suivant d'un autre lieu reprend là où la plage s'arrête.
 * Tous les états du monde (lumière, foule, trophées, tableau, ballons) sont des fonctions du temps : un plan ne gère que la caméra et les fondus.
 */
import { PL, fondu } from "../../../longue/contrat";
import type { PlanLongue } from "../../../longue/contrat";
import type { CtxGen } from "../../../../types";
import type { EtatConte } from "../../../lib";
import { entre, lisse, mel, mel3, orb, orbite, plus, pos, rel, secousse, viser, type Cam, type V3 } from "../../../cam";
import { POS_COUPES, POS_MVP, POS_MVP3, POS_ROOKIE, POS_TR88, TEL, VX, VZ } from "./monde";

type Ev = Record<string, number>;
const evD = (c: CtxGen) => (c.data as { ev: Ev }).ev;
const H = (c: CtxGen): V3 => pos(c, "arene.mj");
const haut = (p: V3, y: number): V3 => [p[0], p[1] + y, p[2]];
const clamp = (x: number) => Math.min(1, Math.max(0, x));

type Brume = [string, number, number];
const B_JEU: Brume = ["#12101A", 80, 290];
const B_SOMBRE: Brume = ["#05060C", 55, 200];
const B_CREPUSCULE: Brume = ["#2A1810", 70, 250];
const B_AUBE: Brume = ["#A9BDD8", 50, 210];
const B_SOIR: Brume = ["#241A14", 75, 270];
const B_VEST: Brume = ["#1A1A22", 60, 200];
const B_DEHORS: Brume = ["#0A1020", 220, 900];

function E(c: CtxGen, cam: Cam, o: { brume?: Brume; vig?: number; tint?: [string, number]; entree?: number; sortie?: number; flash?: [string, number]; amb?: string; ciel?: string } = {}): EtatConte {
  const noir = fondu(c, o.entree ?? 0, o.sortie ?? 0);
  return {
    cam,
    brouillard: o.brume ?? B_JEU,
    ciel: o.ciel ?? "#070B16",
    ...(o.amb ? { ambiance: o.amb } : {}),
    fx: { vignette: o.vig ?? 0.34, teinte: o.tint ?? ["#E05A30", 0.05], ...(noir > 0.001 ? { noir } : {}), ...(o.flash && o.flash[1] > 0.01 ? { flash: o.flash } : {}) },
  };
}
/** Secousse brève de la caméra juste après l'instant `t0`. */
const choc = (c: CtxGen, t0: number, amp: number): V3 => {
  const d = c.T - t0;
  if (d < 0 || d > 0.8) return [0, 0, 0];
  const a = amp * Math.exp(-d * 7);
  return secousse(c.T, a);
};

export const PLANS: PlanLongue[] = [
  // =================================================================================== SCÈNE 3 (indice) : 164,7 → 236,9 s
  // 1. première saison : grue qui descend sur le meneur qui dribble
  PL("arene", "s04p50", "Décor : arène de Chicago pleine, rouge et noir, projecteurs, fumée légère, gradins en blocs | Personnages : Jordan (maillot rouge, short noir) qui dribble, trois coéquipiers qui courent en blocs | Action : sa première saison, il lance l'action | Caméra : grue descendante en plongée vers le joueur qui part en dribble | Lumière : projecteurs chauds sur le parquet | Effets : flashs d'appareils dans les gradins, poussière lumineuse | Son : foule, rebond du ballon, baskets", 3, 24, (c) => {
    const k = lisse(c.p);
    const h = H(c);
    return E(c, viser(mel3([-31, 17, 21], [-13, 4.6, 8.5], k), mel3(haut(h, 1.8), haut(h, 2.2), k), mel(54, 46, k), 0.5, 0.46), { vig: 0.38 });
  }),
  // 2. le tir, le filet, « 28,2 » s'allume au tableau
  PL("arene", "s04p51", "Décor : parquet, panier est, tableau d'affichage suspendu au centre de l'arène | Personnages : Jordan en suspension | Action : tir en suspension, le ballon traverse le filet ; le tableau affiche sobrement 28,2 | Caméra : accompagnement bas derrière le tireur puis relevé vers le filet et le tableau | Lumière : cône de projecteur sur le tir, tableau ambre | Effets : flash, halo du tableau | Son : swish du filet, clameur", 3, 33, (c) => {
    const k = lisse(c.p);
    const h = H(c);
    const t1 = lisse(entre(c.p, 0.18, 0.5));
    const t2 = lisse(entre(c.p, 0.52, 0.95));
    const cible = mel3(mel3(haut(h, 2.8), [17.5, 5.2, 0], t1), [0, 19.8, 0], t2);
    const p = mel3(mel3([4.5, 3.4, 8.2], [8.5, 4.8, 6.5], lisse(entre(c.p, 0, 0.55))), [15, 13, 17], t2);
    return E(c, viser(p, cible, mel(42, 56, k), 0.5, 0.44), { vig: 0.38 });
  }),
  // 3. le trophée de recrue de l'année
  PL("arene", "s04p52", "Décor : centre du parquet, socle sombre et trophée doré (boule) qui apparaît, projecteurs | Personnages : Jordan (ballon sous le bras) face au trophée | Action : il remporte le trophée de recrue de l'année | Caméra : orbite lente autour du trophée et du joueur | Lumière : or du trophée contre le rouge de l'arène | Effets : halo doré qui pulse, scintillement | Son : carillon du trophée, applaudissements", 3, 42, (c) => {
    const k = lisse(c.p);
    return E(c, viser(orbite([1.9, 0, 0.9], mel(10.5, 8.2, k), mel(0.5, -0.55, k), mel(2.6, 4.2, k)), [1.9, 2.8, 0.9], mel(46, 40, k), 0.5, 0.44), { vig: 0.4 });
  }),
  // 4. vitesse : la course et le dunk
  PL("arene", "s04p53", "Décor : parquet de profil, panier est, gradins | Personnages : Jordan qui part en contre-attaque, deux coéquipiers à ses côtés | Action : sa vitesse et ses qualités offensives : course, appel et dunk | Caméra : travelling latéral bas qui suit le joueur puis se resserre sur le cercle | Lumière : projecteurs chauds, contre-jour des gradins | Effets : flashs, fumée | Son : course sur le parquet, dunk, foule qui explose", 3, 50, (c) => {
    const k = lisse(c.p);
    const h = H(c);
    const kk = lisse(entre(c.p, 0.0, 0.85));
    const cible = mel3(haut(h, 2.4), [17.2, 4.2, 0], lisse(entre(c.p, 0.6, 0.92)));
    return E(c, viser([mel(-5, 11.5, kk), mel(3.2, 3.8, k), mel(-13.5, -13.0, k)], cible, mel(54, 46, k), 0.5, 0.44), { vig: 0.4 });
  }),
  // 5. la chute : un os du pied gauche
  PL("arene", "s04p54", "Décor : parquet, gradins pleins qui se taisent, éclairage qui s'assombrit | Personnages : Jordan qui dribble puis s'écroule, assis par terre, la main sur le pied ; le soigneur accourt | Action : trois matchs après le début de sa deuxième saison, il se fracture un os du pied gauche | Caméra : travelling latéral puis poussée sèche sur le pied, petite secousse au choc | Lumière : projecteurs qui baissent, ambiance qui se glace | Effets : vignette, léger flash blanc | Son : craquement, silence de la salle", 3, 57, (c) => {
    const E0 = evD(c);
    const h = H(c);
    const k1 = lisse(entre(c.p, 0, 0.72));
    const k2 = lisse(entre(c.p, 0.68, 1));
    const base: V3 = [mel(-8.5, h[0] - 6.0, k1), 2.4, mel(-9.5, h[2] - 8.0, k1)];
    const fin: V3 = [h[0] - 4.2, 1.7, h[2] - 3.7];
    const p = plus(mel3(base, fin, k2), choc(c, E0.a3_fracture, 0.5));
    const fl = Math.max(0, 0.5 * Math.exp(-(c.T - E0.a3_fracture) * 9)) * (c.T >= E0.a3_fracture ? 1 : 0);
    return E(c, viser(p, mel3(haut(h, 2.3), haut(h, 1.3), k2), mel(52, 36, k2), 0.5, 0.42), { vig: 0.44 + 0.2 * k2, tint: ["#2A4A8A", 0.1 * k2], flash: ["#FFFFFF", fl] });
  }),
  // 6. béquilles, banc, « 64 »
  PL("arene", "s04p55", "Décor : bord du parquet, banc des Bulls dans la pénombre, plaque noire au-dessus du banc qui affiche 64 MATCHS, arène presque vide | Personnages : Jordan sur béquilles, pied immobilisé dans une botte blanche, qui s'assoit sur le banc | Action : il manque soixante-quatre rencontres | Caméra : travelling lent qui accompagne la marche puis découvre la plaque | Lumière : sombre, froid, un seul halo sur le banc | Effets : vignette lourde | Son : béquilles sur le parquet, silence, nappe grave", 3, 73, (c) => {
    const k = lisse(c.p);
    const h = H(c);
    const cible = mel3(haut(h, 2.2), [-7.2, 4.6, 14.2], lisse(entre(c.p, 0.3, 0.95)));
    return E(c, viser(mel3([1.8, 2.6, 2.4], [-2.2, 3.5, 6.0], k), cible, mel(50, 56, k), 0.5, 0.46), { brume: B_SOMBRE, vig: 0.52, tint: ["#2A4A8A", 0.12] });
  }),
  // 7. le retour par le tunnel
  PL("arene", "s04p56", "Décor : tunnel des joueurs, fond lumineux, arène qui se rallume | Personnages : Jordan qui sort du tunnel en courant, pied guéri | Action : il revient en fin de saison | Caméra : basse, face à la sortie du tunnel, panoramique qui accompagne sa course | Lumière : contre-jour très fort du tunnel, projecteurs qui remontent | Effets : halo du tunnel | Son : course, foule qui se réveille", 3, 79, (c) => {
    const k = lisse(c.p);
    const h = H(c);
    return E(c, viser(mel3([-14, 2.0, 7.6], [-9.5, 2.4, 5.2], k), mel3([-30, 3.2, 0], haut(h, 2.4), lisse(entre(c.p, 0.08, 0.7))), mel(50, 44, k), 0.5, 0.46), { brume: B_SOMBRE, vig: 0.42 });
  }),
  // 8. Boston : l'entre-deux
  PL("arene", "s04p57", "Décor : cercle central, arène pleine | Personnages : Jordan face à un joueur de Boston (maillot vert), l'arbitre qui lance le ballon, coéquipiers et adversaires en cercle | Action : en 1986, contre les Boston Celtics, l'entre-deux d'un match de playoffs | Caméra : contre-plongée basse devant l'arbitre, poussée lente | Lumière : projecteurs durs, public bruyant | Effets : flashs d'appareils | Son : sifflet, ballon lancé, clameur", 3, 88, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([3.4, 1.5, -6.2], [4.6, 1.9, -4.4], k), mel3([0, 3.2, 0.2], [0, 5.2, 0.2], k), mel(56, 50, k), 0.5, 0.44), { vig: 0.4 });
  }),
  // 9. 63 points, au ralenti
  PL("arene", "s04p58", "Décor : raquette et panier est, tableau d'affichage « 63 PTS », arène en feu | Personnages : Jordan en pleine action, défenseurs verts qui tentent de le contrer | Action : il inscrit 63 points dans un match de playoffs : le tir, étiré au ralenti | Caméra : orbite lente autour du joueur en suspension | Lumière : cône de projecteur sur le tireur | Effets : ralenti, flashs, halo ambre du tableau | Son : ballon dans le filet, clameur étouffée", 3, 94, (c) => {
    const k = lisse(c.p);
    return E(c, viser(orbite([9.5, 0, -2.5], mel(7.4, 6.0, k), mel(2.65, 1.3, k), mel(3.2, 4.6, k)), [9.5, mel(2.6, 3.6, k), -2.5], mel(46, 40, k), 0.5, 0.44), { vig: 0.44 });
  }),
  // 10. deux prolongations : le chronomètre revient
  PL("arene", "s04p59", "Décor : parquet, cercle des Celtics qui exultent, tableau d'affichage qui remet le chronomètre en marche | Personnages : Jordan courbé, mains sur les genoux, adversaires verts qui se congratulent | Action : Chicago s'incline après deux prolongations : le chronomètre revient deux fois | Caméra : plongée qui s'élève du joueur vers le tableau | Lumière : tableau ambre, parquet qui se refroidit | Effets : points de période rouges, vignette | Son : buzzer, salle qui se tait", 3, 101, (c) => {
    const k = lisse(c.p);
    const kk = lisse(entre(c.p, 0.12, 0.92));
    return E(c, viser(mel3([5.2, 3.2, 7.8], [17, 17.5, 20], k), mel3([12.5, 2.2, 0], [0, 19.8, 0], kk), mel(50, 56, k), 0.5, 0.44), { vig: 0.46, tint: ["#2A4A8A", 0.06] });
  }),
  // 11. le record
  PL("arene", "s04p60", "Décor : arène vue depuis le bord du parquet, tableau d'affichage « 63 PTS · RECORD » au-dessus du joueur | Personnages : Jordan seul au centre, le regard levé vers le tableau | Action : cette performance reste le record de points marqués dans un match de playoffs NBA | Caméra : plan large et lent depuis la tribune basse, léger travelling vers le centre | Lumière : tableau ambre, le reste de l'arène en retrait | Effets : brume, poussière lumineuse | Son : ambiance de salle, nappe sobre", 3, 106, (c) => {
    const k = lisse(c.p);
    const t = lisse(entre(c.p, 0.3, 0.9));
    return E(c, viser(mel3([24.5, 2.6, 8.2], [23, 11.5, 12], t), mel3([0.8, 3.0, 0.5], [0, 20, 0], t), mel(58, 50, k), 0.5, 0.46), { vig: 0.42 });
  }),
  // 12. 37,1 : le tir et la passe
  PL("arene", "s04p61", "Décor : parquet, panier est, tableau d'affichage qui s'allume sur 37,1 | Personnages : Jordan, un coéquipier qui lui passe le ballon | Action : la saison suivante, il tourne à 37,1 points de moyenne et prend son premier titre de meilleur marqueur | Caméra : travelling latéral puis relevé vers le tableau | Lumière : projecteurs chauds, tableau ambre | Effets : flashs | Son : ballon, filet, clameur", 3, 121, (c) => {
    const k = lisse(c.p);
    const h = H(c);
    const t2 = lisse(entre(c.p, 0.72, 0.98));
    const mid: V3 = [(h[0] + 17.5) / 2, 3.4, 0];
    const cible = mel3(mel3(haut(h, 2.4), mid, lisse(entre(c.p, 0.1, 0.5))), [0, 19.5, 0], t2);
    const p = mel3(mel3([-5.5, 3.4, 12.4], [8, 4.4, 12.4], k), [15, 14, 20], t2);
    return E(c, viser(p, cible, mel(54, 56, k), 0.5, 0.44), { vig: 0.38 });
  }),
  // 13. un dunk pour le titre de meilleur marqueur
  PL("arene", "s04p62", "Décor : panier est vu de sous le cercle | Personnages : Jordan qui s'envole pour un dunk | Action : il remporte le premier de ses titres de meilleur marqueur | Caméra : basse, sous le panier, contre-plongée qui suit l'envol | Lumière : projecteurs en contre-jour | Effets : flash du cercle | Son : dunk, cercle qui vibre, foule", 3, 133, (c) => {
    const k = lisse(c.p);
    const h = H(c);
    return E(c, viser([mel(11.5, 15, k), mel(3.0, 3.4, k), mel(-9.8, -8.2, k)], mel3(haut(h, 2.6), [17.8, 4.6, -0.2], lisse(entre(c.p, 0.35, 0.8))), mel(56, 50, k), 0.5, 0.44), { vig: 0.42 });
  }),
  // 14. 1988 : le premier trophée
  PL("arene", "s04p63", "Décor : centre du parquet dans un cône de lumière, tout le reste de l'arène baissé, deux socles | Personnages : Jordan les bras levés | Action : en 1988, il est élu meilleur joueur de la saison régulière : le premier trophée apparaît | Caméra : poussée lente depuis le sud vers le joueur et le trophée | Lumière : projecteurs centraux dorés, public en silhouette | Effets : halo doré, fumée dans le faisceau | Son : applaudissements, carillon", 3, 141, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([1.5, 3.4, 10.2], [-1.0, 3.6, 7.8], k), mel3([0, 2.8, -1.2], [-2.0, 3.4, -1.2], lisse(entre(c.p, 0.4, 0.9))), mel(48, 42, k), 0.5, 0.44), { vig: 0.46 });
  }),
  // 15. 1988 : le deuxième trophée
  PL("arene", "s04p64", "Décor : le même cercle de lumière, deux trophées dorés sur leurs socles | Personnages : Jordan entre ses deux trophées | Action : et meilleur défenseur de la ligue : le deuxième trophée apparaît | Caméra : orbite lente autour du joueur | Lumière : faisceau doré, gradins dans l'ombre | Effets : halos, scintillement | Son : carillon, ovation", 3, 148, (c) => {
    const k = lisse(c.p);
    return E(c, viser(orbite([0, 0, -1.2], mel(9.5, 8.0, k), mel(-0.85, 0.75, k), mel(3.6, 5.0, k)), [0, 3.4, -1.2], mel(52, 46, k), 0.5, 0.44), { vig: 0.46 });
  }),
  // 16. seul contre les Pistons
  PL("arene", "s04p65", "Décor : parquet, panier est, arène sombre et hostile | Personnages : Jordan qui dribble, trois défenseurs en maillots sombres qui l'encerclent | Action : les performances individuelles ne suffisent pas à gagner un championnat : son tir est manqué | Caméra : travelling arrière-latéral qui suit le dribble puis se relève vers le cercle | Lumière : rouge sombre, froide | Effets : vignette | Son : ballon qui rebondit, tir qui claque sur le cercle", 3, 158, (c) => {
    const k = lisse(c.p);
    const h = H(c);
    const cible = mel3(haut(h, 2.4), [17.5, 5.0, 0.3], lisse(entre(c.p, 0.55, 0.95)));
    return E(c, viser(mel3([-12.5, 3.0, 6.5], [-3.2, 3.4, 5.4], k), mel3(cible, cible, k), mel(54, 46, k), 0.5, 0.44), { brume: B_SOMBRE, vig: 0.5, tint: ["#8A1A22", 0.08] });
  }),
  // 17. la ronde de passes
  PL("arene", "s04p66", "Décor : parquet vu d'en haut, cercle de la raquette | Personnages : Jordan et deux coéquipiers qui se passent le ballon, deux défenseurs sombres qui reculent | Action : les Bulls doivent progresser collectivement | Caméra : plongée verticale qui accompagne la circulation du ballon | Lumière : projecteur central, bords de l'arène dans l'ombre | Effets : — | Son : passes sèches, baskets", 3, 169, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([7.5, 14.5, 10.5], [6.0, 16.0, 7.0], k), [10.8, 1.4, 0], mel(52, 48, k), 0.5, 0.46), { brume: B_SOMBRE, vig: 0.44 });
  }),
  // 18. les Pistons : une rangée de maillots sombres
  PL("arene", "s04p67", "Décor : milieu du parquet, arène sombre | Personnages : cinq joueurs de Detroit en maillots sombres, bras croisés, alignés ; Jordan de dos au premier plan | Action : les Detroit Pistons représentent un obstacle important | Caméra : poussée lente depuis l'épaule du héros vers la rangée de défenseurs | Lumière : lueur rouge, fumée au sol | Effets : vignette lourde | Son : nappe grave, pas lourds", 3, 174, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-20.5, 2.4, 1.6], [-17.2, 2.7, 0.9], k), mel3([3, 3.0, 0], [3, 3.4, 0], k), mel(50, 44, k), 0.5, 0.44), { brume: B_SOMBRE, vig: 0.54, tint: ["#8A1A22", 0.1] });
  }),
  // 19. la triple prise
  PL("arene", "s04p68", "Décor : centre du parquet, arène sombre, panneau « 1988 » en haut du mur nord | Personnages : Jordan encerclé par trois défenseurs de Detroit en maillots sombres | Action : ils éliminent Chicago en playoffs en 1988 : le premier panneau s'éteint | Caméra : orbite basse dans le cercle des défenseurs puis relevé vers le mur et ses panneaux | Lumière : projecteur de suivi sur le héros, mur nord éclairé en ambre | Effets : fumée, vignette | Son : respirations lourdes, nappe grave, électricité qui s'éteint", 3, 182, (c) => {
    const k = lisse(c.p);
    const t = lisse(entre(c.p, 0.5, 1));
    const p = mel3(orbite([-2, 0, 0], mel(7.0, 9.2, k), mel(0.7, 0.0, lisse(entre(c.p, 0, 0.75))), mel(2.3, 4.8, k)), [-2, 4.8, 9.6], t);
    const cible = mel3([-2, 2.6, 0], [-4.5, 8.8, -9], t);
    return E(c, viser(p, cible, mel(54, 62, k), 0.5, 0.44), { brume: B_SOMBRE, vig: 0.54, tint: ["#8A1A22", 0.08] });
  }),
  // 20. 1989, 1990 : les panneaux s'éteignent
  PL("arene", "s04p69", "Décor : mur nord de l'arène, trois grands panneaux d'année (1988 éteint, 1989 puis 1990 qui s'éteignent un à un) | Personnages : Jordan seul, tête basse, en silhouette au premier plan | Action : en 1989 puis en 1990, Detroit les élimine encore | Caméra : plan par-dessus l'épaule du héros, poussée lente vers les panneaux | Lumière : panneaux ambre qui s'éteignent dans une salle vide | Effets : brume, vignette | Son : extinctions électriques, silence", 3, 189, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([0.4, 2.6, 10.6], [0.2, 3.0, 8.4], k), mel3([0, 11.5, -16], [0, 13.5, -22], k), mel(62, 54, k), 0.5, 0.46), { brume: B_SOMBRE, vig: 0.56 });
  }),
  // 21. le sommet : la salle vide se rallume
  PL("arene", "s04p70", "Décor : arène vide, gradins rouges et noirs, huit projecteurs qui s'allument l'un après l'autre, ballon posé au centre | Personnages : aucun | Action : pour atteindre le sommet, il faut transformer Chicago en équipe championne | Caméra : grande grue en plongée depuis un angle des gradins, descente vers le parquet | Lumière : projecteurs qui montent un à un, cônes lumineux dans la fumée | Effets : fumée, poussière dorée | Son : relais électriques, bourdonnement qui monte", 3, 194, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-33, 15.5, 21.5], [-21.5, 9.5, 14.5], k), mel3([2, 1.4, 0], [0, 1.0, 0], k), mel(56, 50, k), 0.5, 0.46), { brume: B_SOMBRE, vig: 0.4 });
  }),
  // 22. « … ce moment arrive finalement en 1991 »
  PL("arene", "s04p71", "Décor : arène entièrement éclairée mais vide, parquet brillant, emblème rouge au centre, ballon posé sur le rond central | Personnages : aucun | Action : et ce moment arrive finalement en 1991 | Caméra : travelling à hauteur d'homme depuis le tunnel vers le centre du parquet, lente montée d'espoir | Lumière : tous les projecteurs, rayons dorés | Effets : poussière lumineuse, halos | Son : montée aérienne, souffle qui s'ouvre", 3, 207, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-22.5, 2.4, 2.2], [-7.5, 2.2, 0.2], k), mel3([0, 0.9, 0], [0, 2.6, 0], lisse(entre(c.p, 0.3, 1))), mel(58, 44, k), 0.5, 0.46), { vig: 0.34 });
  }),

  // =================================================================================== SCÈNE 4 (indice), mots 0 → 77 : 236,9 → 272,5 s
  // 1. 1991 : la date, puis le cercle d'équipe
  PL("arene", "s05p50", "Décor : arène pleine, tableau d'affichage « 1991 », cercle central | Personnages : Jordan et trois coéquipiers en cercle, bras tendus vers le centre ; quatre joueurs en violet et or, bras croisés, de l'autre côté | Action : en 1991, Michael Jordan et les Chicago Bulls se préparent à affronter les Los Angeles Lakers | Caméra : du tableau d'affichage, la caméra plonge vers le cercle d'équipe | Lumière : projecteurs éclatants, flashs | Effets : flashs d'appareils, fumée | Son : foule en feu, tambour d'ambiance", 4, 0, (c) => {
    const k = lisse(c.p);
    const t = lisse(entre(c.p, 0.3, 0.6));
    return E(c, viser(mel3([16, 13.5, 17], [6.5, 3.4, 6.5], t), mel3([0, 19.8, 0], [0, 2.4, 0], t), mel(56, 50, k), 0.5, 0.44), { vig: 0.36 });
  }),
  // 2. la finale : un tir de Jordan
  PL("arene", "s05p51", "Décor : parquet, panier est, Lakers en violet et or sans inscription | Personnages : Jordan qui part, tir, un défenseur violet qui tente de contrer | Action : les Bulls remportent leur premier championnat NBA contre les Los Angeles Lakers : un panier décisif | Caméra : travelling latéral qui accompagne le dribble puis cadre le tir | Lumière : projecteurs chauds, public debout | Effets : flashs | Son : baskets, ballon, filet, ovation", 4, 10, (c) => {
    const k = lisse(c.p);
    const h = H(c);
    return E(c, viser([mel(-3, 10.5, lisse(entre(c.p, 0, 0.85))), mel(3.0, 3.6, k), mel(10.8, 10.2, k)], mel3(haut(h, 2.5), [17.0, 4.8, 0.8], lisse(entre(c.p, 0.6, 0.96))), mel(52, 42, k), 0.5, 0.44), { vig: 0.38 });
  }),
  // 3. défaite au premier match, puis quatre victoires d'affilée
  PL("arene", "s05p52", "Décor : banc des Bulls dans la pénombre, tableau d'affichage au-dessus du parquet qui affiche les pastilles de score 0–1, 1–1, 2–1, 3–1, 4–1 | Personnages : Jordan assis sur le banc, tête basse | Action : après une défaite au premier match, Chicago gagne quatre rencontres d'affilée | Caméra : de son visage, la caméra s'élève et se relève vers le tableau | Lumière : sombre puis qui se rallume à chaque victoire | Effets : pastilles rouges (Bulls) et violettes (adversaire) | Son : sifflet, buzzers, clameur qui monte", 4, 18, (c) => {
    const k = lisse(c.p);
    const t = lisse(entre(c.p, 0.3, 0.88));
    return E(c, viser(mel3([-3.4, 2.6, 8.8], [14, 14.5, 19], t), mel3([-5.6, 2.9, 13.4], [0, 19.8, 0], t), mel(44, 56, k), 0.5, 0.44), { vig: 0.44 });
  }),
  // 4. la fête
  PL("arene", "s05p53", "Décor : centre du parquet, confettis rouges, dorés et blancs qui tombent, projecteurs | Personnages : Jordan qui brandit une coupe dorée générique, trois coéquipiers qui sautent | Action : c'est le début d'une période exceptionnelle : la célébration | Caméra : orbite autour du héros, de profil jusqu'à son visage | Lumière : or, flashs | Effets : confettis, flashs d'appareils | Son : clameur, confettis, applaudissements", 4, 29, (c) => {
    const k = lisse(c.p);
    return E(c, viser(orbite([0, 0, 0], mel(8.8, 7.6, k), mel(-1.25, 0.55, k), mel(2.3, 3.8, k)), [0, 3.4, 0], mel(50, 44, k), 0.5, 0.44), { vig: 0.32, tint: ["#F4B84A", 0.06] });
  }),
  // 5. trois titres consécutifs : trois coupes alignées
  PL("arene", "s05p54", "Décor : parquet, trois socles alignés où apparaissent trois coupes dorées génériques (1991, 1992, 1993) | Personnages : Jordan au centre, la coupe levée | Action : Chicago gagne trois titres consécutifs | Caméra : travelling latéral bas le long de la rangée, du premier au troisième trophée | Lumière : or sur fond sombre | Effets : halos dorés, scintillement | Son : trois carillons successifs, applaudissements", 4, 40, (c) => {
    const k = lisse(c.p);
    return E(c, viser([mel(-9, 9, k), mel(2.5, 3.0, k), 5.4], [mel(-5.5, 5.5, k), 3.8, -4.5], mel(52, 48, k), 0.5, 0.45), { vig: 0.38, tint: ["#F4B84A", 0.05] });
  }),
  // 6. trois MVP des Finales
  PL("arene", "s05p55", "Décor : parquet, trois trophées dorés (boules) de MVP des Finales qui apparaissent un à un sur leurs socles | Personnages : aucun (le héros hors champ) | Action : Jordan est élu MVP des Finales à chacune de ces occasions | Caméra : travelling latéral inverse, bas, qui découvre les trois trophées | Lumière : or, halos | Effets : scintillement, halos qui pulsent | Son : carillons, applaudissements", 4, 45, (c) => {
    const k = lisse(c.p);
    return E(c, viser([mel(8.5, -8.5, k), mel(1.9, 3.4, k), -1.8], [mel(5.5, -5.5, k), 3.6, 7.7], mel(52, 54, k), 0.5, 0.45), { vig: 0.38, tint: ["#F4B84A", 0.05] });
  }),
  // 7. trois années de suite : le héros entre ses six trophées
  PL("arene", "s05p56", "Décor : parquet, rangée de trois coupes derrière lui et rangée de trois trophées de MVP des Finales devant lui | Personnages : Jordan, la coupe en main | Action : en 1993, il devient le premier joueur élu MVP des Finales trois années de suite : les trois trophées brillent tour à tour | Caméra : grande orbite lente autour du héros | Lumière : or, projecteur de suivi | Effets : halos qui pulsent à chaque année | Son : trois sonneries cristallines, ovation", 4, 56, (c) => {
    const k = lisse(c.p);
    return E(c, viser(orbite([0, 0, 2.6], mel(12.5, 9.4, k), mel(0.55, 2.3, k), mel(3.0, 4.6, k)), [0, 3.3, 2.6], mel(52, 48, k), 0.5, 0.44), { vig: 0.36, tint: ["#F4B84A", 0.05] });
  }),
  // 8. l'influence dépasse le championnat : la caméra monte et s'éloigne
  PL("arene", "s05p57", "Décor : l'arène dont le toit coulisse, la ville nocturne tout autour | Personnages : — (le héros et les six trophées en bas, minuscules) | Action : son influence dépasse désormais le championnat américain | Caméra : grande montée verticale, la caméra quitte l'arène et s'éloigne au-dessus de la ville | Lumière : l'arène brille dans la nuit, fenêtres jaunes de la ville | Effets : toit qui s'ouvre, brume | Son : souffle d'air qui monte, nappe aérienne", 4, 71, (c) => {
    const k = lisse(c.p);
    const kk = k * k * (3 - 2 * k);
    const toit = clamp(entre(c.t, 0.05, 1.5));
    const p: V3 = [mel(9, 34, kk), mel(5.5, 175, Math.pow(c.p, 1.5)), mel(13, 64, kk)];
    return E(c, viser(p, [0, mel(4, -6, k), 0], mel(56, 52, k), 0.5, 0.44), { brume: B_DEHORS, vig: 0.36, amb: `toit@${toit.toFixed(3)}`, ciel: "#0A1020" });
  }),

  // =================================================================================== SCÈNE 4 (indice), mots 162 → fin : 304,5 → 324,5 s
  // 9. 1993 : l'arène presque vide au crépuscule
  PL("arene", "s05p58", "Décor : arène presque vide au crépuscule, verrières orangées, rayons de lumière, rares spectateurs, fumée basse | Personnages : Jordan seul avec sa balle, dribble lent au centre | Action : en 1993, alors que beaucoup attendent la suite de sa domination | Caméra : grande grue descendante, puis rapprochement lent | Lumière : orange du soir, projecteur de suivi | Effets : rayons de soleil à travers la fumée | Son : arène vide, ballon qui résonne, souffle", 4, 162, (c) => {
    const k = lisse(c.p);
    const h = H(c);
    return E(c, viser(mel3([-29, 15.5, 17], [-13.5, 3.6, 7.0], k), mel3(haut(h, 1.8), haut(h, 2.2), k), mel(54, 46, k), 0.5, 0.46), { brume: B_CREPUSCULE, vig: 0.46, tint: ["#E06A2A", 0.1], entree: 0 });
  }),
  // 10. un dernier tir
  PL("arene", "s05p59", "Décor : parquet, panier est, ballon qui roule au sol après le tir, arène crépusculaire | Personnages : Jordan qui tire un dernier panier tranquille, puis tête basse | Action : sa carrière prend une direction inattendue | Caméra : plan par-dessus l'épaule du tireur, traverse l'arc du ballon | Lumière : orange sombre, projecteur de suivi | Effets : poussière dorée | Son : ballon, filet, résonance de la salle", 4, 174, (c) => {
    const k = lisse(c.p);
    const h = H(c);
    return E(c, viser(mel3([-2.2, 2.6, -3.8], [2.2, 2.9, -4.2], k), mel3(haut(h, 3.0), [17.0, 4.8, 0], lisse(entre(c.p, 0.25, 0.85))), mel(48, 42, k), 0.5, 0.44), { brume: B_CREPUSCULE, vig: 0.5, tint: ["#E06A2A", 0.1] });
  }),
  // 11. l'ombre qui s'allonge
  PL("arene", "s05p60", "Décor : bouche du tunnel des joueurs, lumière chaude qui s'en échappe, parquet vide | Personnages : Jordan debout, la balle sous le bras, tête basse, face au tunnel | Action : quelques mois après la mort de son père, James, et après son troisième titre consécutif : une longue ombre s'étire sur le parquet depuis le tunnel (aucun visage) | Caméra : poussée lente sur le héros et l'ombre qui avance vers lui | Lumière : contre-jour chaud du tunnel, reste de la salle dans le noir | Effets : ombre qui s'allonge, halo du tunnel | Son : nappe grave très douce, silence, souffle", 4, 180, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-3.5, 4.2, 10.0], [-8.2, 2.6, 6.4], k), mel3([-17, 1.0, 0], [-15.5, 1.6, 0], k), mel(52, 44, k), 0.5, 0.46), { brume: B_SOMBRE, vig: 0.56, tint: ["#E06A2A", 0.08] });
  }),
  // 12. la retraite : il s'éloigne vers le tunnel, la date apparaît
  PL("arene", "s05p61", "Décor : parquet vide, tunnel au fond avec une plaque lumineuse « 6 OCTOBRE 1993 » au-dessus de l'entrée | Personnages : Jordan qui s'éloigne vers le tunnel, la balle sous le bras | Action : il annonce sa retraite du basketball, le 6 octobre 1993 | Caméra : plan large depuis le centre, léger travelling avant vers le tunnel | Lumière : fond du tunnel éblouissant, silhouette sombre | Effets : plaque dorée qui s'allume | Son : pas qui s'éloignent, souffle", 4, 195, (c) => {
    const k = lisse(c.p);
    const h = H(c);
    const t = lisse(entre(c.p, 0.25, 0.9));
    return E(c, viser(mel3([-4, 4.4, 7.5], [-11, 5.2, 4.8], k), mel3(haut(h, 2.2), [-27, 8.2, 0], t), mel(52, 44, k), 0.5, 0.44), { brume: B_SOMBRE, vig: 0.52, tint: ["#E06A2A", 0.08] });
  }),
  // 13. fondu : il disparaît dans le tunnel
  PL("arene", "s05p62", "Décor : le tunnel des joueurs vu depuis le parquet, fond de lumière blanche | Personnages : Jordan en silhouette qui s'enfonce dans le tunnel | Action : et décide de se consacrer au baseball | Caméra : suivi par derrière, à hauteur d'épaule, jusqu'au fondu au noir | Lumière : contre-jour total | Effets : fondu au noir de sortie | Son : pas, écho du tunnel qui s'éteint", 4, 205, (c) => {
    const h = H(c);
    const k = lisse(c.p);
    const p: V3 = [h[0] + mel(9, 7.5, k), mel(2.6, 2.4, k), h[2] + 0.6];
    return E(c, viser(p, [h[0] - 8, 2.3, h[2]], mel(46, 40, k), 0.5, 0.44), { brume: B_SOMBRE, vig: 0.56, sortie: 1.1, tint: ["#E06A2A", 0.06] });
  }),

  // =================================================================================== SCÈNE 5 (indice), mots 40 → 121 : 342,4 → 377,2 s
  // 1. mars 1995 : l'aube dans l'arène vide
  PL("arene", "s06p50", "Décor : arène vide à l'aube, lumière pâle bleu-blanc par les verrières, ballon posé sur le parquet | Personnages : Jordan debout au centre, immobile, de dos | Action : avec le conflit qui secoue le baseball professionnel, il hésite | Caméra : grue lente partant du ballon et s'élevant vers le joueur | Lumière : froide, rayons pâles, brume | Effets : rayons de lumière, brume matinale | Son : arène vide, souffle, lointain", 5, 40, (c) => {
    const k = lisse(c.p);
    const h = H(c);
    return E(c, viser(mel3([-5.6, 0.9, 3.6], [-9.5, 3.8, 7.0], k), mel3([-2.0, 0.7, 1.0], haut(h, 2.4), k), mel(48, 50, k), 0.5, 0.45), { brume: B_AUBE, vig: 0.3, tint: ["#9FC4FF", 0.08], ciel: "#C8D6EA", entree: 0 });
  }),
  // 2. il tourne son regard vers la NBA (plan subjectif)
  PL("arene", "s06p51", "Décor : arène vide à l'aube, panier est, verrières, rayons de lumière | Personnages : — (plan subjectif : ce que voit Jordan) | Action : il tourne de nouveau son regard vers la NBA | Caméra : subjective, le regard monte du panier vers les verrières et les rayons | Lumière : aube pâle, rayons dorés | Effets : rayons, poussière | Son : nappe pure, souffle", 5, 48, (c) => {
    const k = lisse(c.p);
    const h = H(c);
    const oeil: V3 = [h[0] + 0.3, 3.0, h[2] + 0.1];
    return E(c, viser(oeil, mel3([18.3, 5.0, 0], [6, 20.5, -27], lisse(entre(c.p, 0.35, 1))), mel(58, 52, k), 0.5, 0.44), { brume: B_AUBE, vig: 0.34, tint: ["#9FC4FF", 0.08], ciel: "#C8D6EA" });
  }),
  // 3. le vestiaire, « MARS 1995 »
  PL("arene", "s06p52", "Décor : vestiaire des Bulls, casiers rouges et gris dont certains ouverts avec un maillot rouge sans numéro, bancs de bois, plaque lumineuse « MARS 1995 », téléphone posé sur la table basse | Personnages : aucun | Action : en mars 1995 | Caméra : plan d'ensemble depuis la porte puis poussée vers le téléphone | Lumière : luminaires blancs chauds, intérieur calme | Effets : poussière, écran du téléphone qui s'allume | Son : ambiance de vestiaire, bourdonnement de néon", 5, 57, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([VX - 1.5, 4.6, VZ + 8.9], [VX + 3.5, 3.6, VZ + 8.4], k), mel3([VX, 5.2, VZ - 7], [TEL[0], TEL[1] + 1.8, TEL[2]], k), mel(58, 46, k), 0.5, 0.44), { brume: B_VEST, vig: 0.38, tint: ["#FFD59A", 0.05], ciel: "#14141A" });
  }),
  // 4. « I'M BACK »
  PL("arene", "s06p53", "Décor : gros plan sur le téléphone posé sur la table basse, casiers flous derrière | Personnages : aucun | Action : il annonce son retour avec une phrase très simple : « I'M BACK » (le seul texte affiché) | Caméra : poussée lente en gros plan vers l'écran | Lumière : écran blanc dans la pénombre chaude | Effets : halo de l'écran, texte qui apparaît | Son : notification, battement de cœur sourd", 5, 66, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([TEL[0] - 0.8, TEL[1] + 1.7, TEL[2] + 6.2], [TEL[0] - 0.2, TEL[1] + 1.55, TEL[2] + 4.0], k), [TEL[0], TEL[1] + 1.35, TEL[2]], mel(40, 34, k), 0.5, 0.45), { brume: B_VEST, vig: 0.46, ciel: "#14141A" });
  }),
  // 5. il retrouve ses coéquipiers
  PL("arene", "s06p54", "Décor : vestiaire, bancs et casiers | Personnages : trois coéquipiers (maillots blancs, shorts rouges) qui l'accueillent, Jordan qui entre par la porte | Action : il retrouve les Chicago Bulls | Caméra : plan par-dessus l'épaule des coéquipiers vers la porte, légère montée | Lumière : lumière blanche chaude, contre-jour de la porte | Effets : poussière | Son : porte, claques sur le dos, rires étouffés", 5, 74, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([VX - 3.4, 3.6, VZ - 8.2], [VX - 2.4, 4.2, VZ - 7.0], k), mel3([VX, 2.8, VZ + 3.5], [VX, 3.2, VZ + 1.2], k), mel(54, 48, k), 0.5, 0.45), { brume: B_VEST, vig: 0.4, ciel: "#14141A" });
  }),
  // 6. la sortie du tunnel : l'arène se rallume
  PL("arene", "s06p55", "Décor : tunnel et arène qui se rallume d'un coup, foule qui se lève | Personnages : Jordan qui court hors du tunnel, ballon sous le bras | Action : cette nouvelle période devient historique | Caméra : basse face au tunnel, panoramique qui accompagne sa course | Lumière : contre-jour doré, projecteurs qui s'allument tous ensemble | Effets : halos, poussière lumineuse | Son : course, foule qui explose, tonnerre de projecteurs", 5, 79, (c) => {
    const k = lisse(c.p);
    const h = H(c);
    return E(c, viser(mel3([-12.5, 2.0, 4.2], [-9.0, 2.4, 2.8], k), mel3([-30, 3.0, 0], haut(h, 2.4), lisse(entre(c.p, 0.06, 0.65))), mel(50, 44, k), 0.5, 0.46), { brume: B_SOIR, vig: 0.36, tint: ["#FFC070", 0.06] });
  }),
  // 7. 1996 : dunk contre Seattle
  PL("arene", "s06p56", "Décor : arène éclatante, public debout, panier est | Personnages : Jordan qui s'envole pour un dunk, défenseurs bleu-vert et jaune (Seattle, sans inscription) | Action : en 1996, Chicago bat Seattle | Caméra : travelling latéral en hauteur qui suit la course, plongée sur le dunk | Lumière : or, solaire, énergique | Effets : flashs, halos | Son : course, dunk, foule", 5, 84, (c) => {
    const k = lisse(c.p);
    const h = H(c);
    const kk = lisse(entre(c.p, 0, 0.85));
    return E(c, viser([mel(-6, 10.5, kk), mel(5.6, 6.4, k), mel(11.2, 10.4, k)], mel3(haut(h, 2.2), [17.2, 5.0, -0.3], lisse(entre(c.p, 0.5, 0.92))), mel(54, 44, k), 0.5, 0.44), { brume: B_SOIR, vig: 0.3, tint: ["#FFC070", 0.06] });
  }),
  // 8. le titre et les soixante-douze victoires
  PL("arene", "s06p57", "Décor : sous le tableau d'affichage qui s'allume sur « 72 · VICTOIRES », confettis rouges, dorés et blancs | Personnages : Jordan et deux coéquipiers qui exultent | Action : Chicago remporte le championnat avec soixante-douze victoires en saison régulière, un record à l'époque | Caméra : de la fête au ras du sol, la caméra se relève vers le tableau et son « 72 » | Lumière : or du soir, flashs | Effets : confettis, flashs, halo du tableau | Son : clameur, confettis, sifflet", 5, 90, (c) => {
    const k = lisse(c.p);
    const t = lisse(entre(c.p, 0.35, 0.86));
    return E(c, viser(mel3([1.5, 2.2, 12.2], [-5, 11.5, 13.2], k), mel3([0, 3.0, 4.5], [0, 19.5, 0], t), mel(52, 58, k), 0.5, 0.44), { brume: B_SOIR, vig: 0.28, tint: ["#FFC070", 0.06] });
  }),
  // 9. 1996, 1997, 1998 : trois panneaux s'allument
  PL("arene", "s06p58", "Décor : mur nord de l'arène : trois grands panneaux « 1996 », « 1997 », « 1998 » qui s'allument un à un, foule en liesse sous eux | Personnages : — | Action : puis les Bulls gagnent encore en 1997 et en 1998 | Caméra : grand travelling latéral devant le mur, de gauche à droite | Lumière : panneaux ambre, flashs d'appareils | Effets : confettis, flashs, halos | Son : trois jingles de victoire, ovation", 5, 103, (c) => {
    const k = lisse(c.p);
    return E(c, viser([mel(-13, 13, k), mel(7.0, 8.6, k), mel(5.5, 3.5, k)], [mel(-9.5, 9.5, k), 14.4, -28.8], mel(44, 42, k), 0.5, 0.46), { brume: B_SOIR, vig: 0.3, tint: ["#FFC070", 0.06] });
  }),
  // 10. MVP des Finales à chaque fois
  PL("arene", "s06p59", "Décor : centre du parquet, trois trophées dorés (boules) de MVP des Finales qui apparaissent un à un devant lui | Personnages : Jordan, les bras levés | Action : Jordan est à chaque fois élu MVP des Finales | Caméra : plan bas depuis le sud, léger travelling latéral vers le héros | Lumière : or, projecteur de suivi | Effets : halos qui pulsent, confettis | Son : trois carillons, ovation", 5, 113, (c) => {
    const k = lisse(c.p);
    return E(c, viser([mel(-4.5, 4.5, k), mel(2.7, 3.5, k), mel(13.2, 11.2, k)], [0, 3.1, 1.3], mel(50, 44, k), 0.5, 0.45), { brume: B_SOIR, vig: 0.3, tint: ["#FFC070", 0.06] });
  }),

  // =================================================================================== SCÈNE 6 (indice), mots 0 → 17 : 416,2 → 424,5 s
  // 1. janvier 1999 : il entre dans l'arène vide
  PL("arene", "s07p50", "Décor : arène vide en soirée, lumière dorée des verrières, projecteurs allumés, parquet brillant | Personnages : Jordan qui avance seul vers le centre, la balle sous le bras | Action : en janvier 1999, Michael Jordan annonce une deuxième retraite | Caméra : basse, face à lui, poussée lente | Lumière : dorée, mélancolique | Effets : fondu d'entrée, poussière dorée | Son : arène vide, pas, nappe grave", 6, 0, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([9.5, 2.2, 3.4], [6.5, 2.4, 2.4], k), mel3([-5, 2.6, 0], [-1.0, 2.4, 0], k), mel(50, 44, k), 0.5, 0.45), { brume: B_SOIR, vig: 0.4, tint: ["#E8A04A", 0.08], entree: 0.4 });
  }),
  // 2. il pose la balle au centre
  PL("arene", "s07p51", "Décor : rond central du parquet, emblème rouge, arène vide | Personnages : Jordan qui se penche et pose la balle au centre | Action : une deuxième retraite, sans un mot | Caméra : orbite basse autour du rond central | Lumière : dorée, projecteur de suivi | Effets : halo | Son : pas, ballon posé qui rebondit une fois, silence", 6, 5, (c) => {
    const k = lisse(c.p);
    return E(c, viser(orbite([-0.4, 0, 0], mel(9.5, 7.8, k), mel(1.1, 2.2, k), mel(2.0, 2.6, k)), [-0.4, 1.9, 0], mel(40, 36, k), 0.5, 0.45), { brume: B_SOIR, vig: 0.44, tint: ["#E8A04A", 0.08] });
  }),
  // 3. les lumières s'éteignent une à une
  PL("arene", "s07p52", "Décor : arène de Chicago où les huit projecteurs s'éteignent un à un, la balle abandonnée sur le rond central | Personnages : Jordan qui s'éloigne, tête basse | Action : mais son histoire avec la NBA n'est pas terminée | Caméra : grue ascendante et recul, la balle devient minuscule dans le noir | Lumière : les lumières s'éteignent une à une | Effets : brume, faisceaux qui disparaissent | Son : relais d'extinction un à un, silence", 6, 9, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([3.0, 3.0, 5.2], [9, 21, 15], k), mel3([0, 0.5, 0], [0, 0.8, 0], k), mel(48, 58, k), 0.5, 0.45), { brume: B_SOMBRE, vig: 0.5, tint: ["#E8A04A", 0.05] });
  }),
];
