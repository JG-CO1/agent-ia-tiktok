/**
 * Plans de caméra du lieu « chambre » (module SANS React) — deux scènes :
 *   scène indice 10 (« Règle n°10 : ne jamais oublier son anniversaire », plans s11p1…s11p18) : la chambre abandonnée, les dessins, la boîte, les flashbacks de la mère et du petit
 *     frère, l'accident suggéré (porte, tricycle, lumière qui s'éteint), les dessins du narrateur qui pâlissent, la dernière enveloppe (gros plan lent, calme, jusqu'aux 2 s de silence) ;
 *   scène indice 11 (« Le retournement final », mots 0 à 130, plans s12pa1…s12pa13) : la dernière lettre, le visage en larmes, la phrase « devenir un souvenir plutôt qu'une présence »,
 *     l'apparition de la mère et du petit frère autour du narrateur ; le dernier plan se termine par un fondu blanc-doré (flash) vers l'aube de la place.
 * Lumière : couchant doré dans la poussière, de plus en plus chaude ; le sujet reste toujours au-dessus des 20 % du bas (sous-titres).
 */
import { PL, fondu } from "../../contrat";
import { D, entre, lisse, mel, mel3, pos } from "../../../cam";
import type { CtxGen } from "../../../../types";
import { BALLE, NAR_SOL, mixHex, vis, type V3 } from "./repere";

const S10 = 10;
const S11 = 11;
const BRUME = "#3A2412";

const ev = (c: CtxGen) => D(c).ev;
/** Brouillard doré-brun de la chambre (la poussière dans l'air). */
const brume = (pres = 26, loin = 80): [string, number, number] => [BRUME, pres, loin];
/** Tête du narrateur assis par terre (on y vise son visage). */
const TETE_NAR: V3 = [NAR_SOL[0], 2.15, NAR_SOL[2] - 0.05];
/** Où la lettre est tenue (centre). */
const LET: V3 = [0.45, 1.9, 2.95];
void [ev, mel3, pos, BALLE, mixHex];

export const PLANS = [
  // ===================================================================== Scène 11 (indice 10) : règle n°10
  // 1 — « La dixième règle était la plus simple : ne jamais oublier son anniversaire. » : on entre dans la chambre depuis le couloir
  PL("chambre", "s11p1", "Décor : chambre d'enfant abandonnée vue depuis le couloir sombre, parquet poussiéreux, jouets cubiques, dessins aux murs, fenêtre qui laisse entrer un couchant doré | Personnages : le narrateur sur le seuil, de dos | Action/expressions : il hésite avant d'entrer | Caméra : travelling avant lent depuis le couloir, très large | Lumière : faisceaux dorés dans la poussière, couloir noir | Effets : fondu d'entrée, vignette | Son : silence, vent léger, une lame qui craque", S10, 0, (c) => {
    const k = lisse(c.p);
    return {
      cam: vis(mel3([4.2, 3.1, 13.2], [3.6, 3.0, 9.0], k), mel3([-3.0, 3.0, -2.0], [-2.0, 2.9, -2.0], k), mel(56, 52, k), 0.5, 0.42),
      brouillard: brume(),
      ciel: "#1A0F08",
      fx: { vignette: 0.42, noir: fondu(c, 0.9, 0) },
    };
  }),
  // 2 — « Dans cette ville, oublier la date de naissance de quelqu'un… » : travelling latéral le long des dessins
  PL("chambre", "s11p2", "Décor : le grand mur de dessins d'enfant (la maison, la famille, le petit frère, un soleil), lit à droite | Personnages : le narrateur qui avance vers le mur | Action/expressions : il regarde les dessins, le visage grave | Caméra : travelling latéral lent le long du mur | Lumière : couchant doré rasant, poussière | Effets : poussière en suspension | Son : craquement du parquet, pas lents", S10, 13, (c) => {
    const k = lisse(c.p);
    return {
      cam: vis(mel3([-5.2, 3.3, -0.4], [2.6, 3.4, -0.4], k), mel3([-3.8, 3.5, -7], [1.8, 3.6, -7], k), 46, 0.5, 0.44),
      brouillard: brume(24, 70),
      ciel: "#1A0F08",
      fx: { vignette: 0.4 },
    };
  }),
  // 3 — « signifiait commencer à l'effacer de sa propre mémoire » : on s'approche d'un dessin du narrateur
  PL("chambre", "s11p3", "Décor : mur de dessins, un autoportrait bleu du narrateur enfant au centre | Personnages : le narrateur de dos devant le mur | Action/expressions : il tend presque la main vers son propre dessin | Caméra : par-dessus l'épaule, avance lentement | Lumière : poussière dorée | Effets : vignette | Son : silence pesant", S10, 24, (c) => {
    const k = lisse(c.p);
    return {
      cam: vis(mel3([1.5, 4.0, 0.2], [0.8, 3.7, -1.6], k), mel3([-1.0, 3.2, -7], [-1.0, 3.0, -7], k), mel(46, 36, k), 0.46, 0.4),
      brouillard: brume(),
      ciel: "#1A0F08",
      fx: { vignette: 0.45 },
    };
  }),
  // 4 — « J'ai ouvert la boîte. » : le couvercle se lève
  PL("chambre", "s11p4", "Décor : la vieille boîte métallique, rouillée, posée sur le tapis rond | Personnages : le narrateur assis devant | Action/expressions : il soulève le couvercle, une lueur monte | Caméra : plan rapproché bas, léger mouvement vers la boîte | Lumière : lueur dorée qui jaillit de l'intérieur | Effets : poussière, halo | Son : grincement du couvercle en métal", S10, 31, (c) => {
    const k = lisse(c.p);
    return {
      cam: vis(mel3([2.6, 2.2, 5.4], [1.6, 2.5, 4.6], k), mel3([0.2, 1.4, 0.8], [0.2, 1.7, 0.8], k), mel(42, 36, k), 0.5, 0.42),
      brouillard: brume(),
      ciel: "#1A0F08",
      fx: { vignette: 0.4 },
    };
  }),
  // 5 — « À l'intérieur, il y avait des dizaines de lettres, toutes écrites par ma mère. » : plongée dans la boîte
  PL("chambre", "s11p5", "Décor : l'intérieur de la boîte, des dizaines de lettres crème, un ruban rouge | Personnages : le narrateur (mains qui fouillent) | Action/expressions : il passe les doigts sur les enveloppes | Caméra : plongée lente qui descend vers les lettres | Lumière : lueur chaude de la boîte sur les enveloppes | Effets : halo doré, poussière | Son : froissement de papier", S10, 35, (c) => {
    const k = lisse(c.p);
    return {
      cam: vis(mel3([0.9, 5.2, 3.6], [0.4, 4.2, 2.2], k), mel3([0.2, 1.3, 0.7], [0.2, 1.3, 0.7], k), mel(44, 34, k), 0.5, 0.45),
      brouillard: brume(),
      ciel: "#1A0F08",
      fx: { vignette: 0.42 },
    };
  }),
  // 6 — « Elles racontaient une histoire que personne ne m'avait jamais racontée. » : flashback, la mère écrit à la lampe
  PL("chambre", "s11p6", "Décor : le bureau d'enfant, une lampe verte allumée, une pile de lettres, le mur de dessins derrière | Personnages : la mère (cardigan vert, tresse) assise, qui écrit | Action/expressions : sa main court sur le papier, un petit sourire triste | Caméra : travelling latéral lent, flou lumineux de souvenir | Lumière : halo blanc-doré, voile flou, lampe chaude | Effets : voile de souvenir, poussière dorée | Son : plume sur le papier, nappe douce", S10, 49, (c) => {
    const k = lisse(c.p);
    return {
      cam: vis(mel3([-1.4, 3.2, -3.4], [-2.6, 2.9, -3.7], k), mel3([-5.8, 2.5, -5.0], [-5.8, 2.45, -5.0], k), mel(40, 34, k), 0.52, 0.42),
      brouillard: brume(30, 90),
      ciel: "#1A0F08",
      fx: { vignette: 0.4, teinte: ["#FFE9B8", 0.14] },
    };
  }),
  // 7 — « J'avais eu un petit frère. » : le petit frère apparaît, lumineux, qui joue sur le tapis
  PL("chambre", "s11p7", "Décor : le tapis rond, des cubes en désordre, la lumière de la fenêtre | Personnages : le petit frère (pull corail) qui empile des cubes, translucide | Action/expressions : il rit, concentré sur sa tour de cubes | Caméra : plan bas, orbite douce autour de l'enfant | Lumière : halo blanc-doré, voile de souvenir | Effets : voile flou, poussière dorée | Son : carillon d'enfance, petit rire lointain", S10, 59, (c) => {
    const k = lisse(c.p);
    return {
      cam: vis(mel3([-1.3, 1.6, 4.4], [-1.8, 1.5, 4.0], k), mel3([-2.6, 1.3, 1.2], [-2.6, 1.3, 1.2], k), mel(38, 32, k), 0.5, 0.44),
      brouillard: brume(30, 90),
      ciel: "#1A0F08",
      fx: { vignette: 0.38, teinte: ["#FFE9B8", 0.16] },
    };
  }),
  // 8 — « Il était mort quand nous étions enfants, dans un accident… » : l'accident suggéré (porte ouverte, tricycle, lumière qui s'éteint)
  PL("chambre", "s11p8", "Décor : la porte ouverte sur le couloir, un tricycle d'enfant au sol, une balle rouge, une lampe au fond | Personnages : le petit frère qui court vers la porte puis disparaît dans le noir | Action/expressions : l'enfant s'éloigne en courant, la lampe vacille et s'éteint ; on ne voit rien de l'accident | Caméra : travelling latéral lent vers la porte | Lumière : lampe du couloir qui vacille puis s'éteint, le couloir devient noir | Effets : halo qui se rétracte, voile | Son : pas d'enfant qui courent, un souffle coupé, silence", S10, 64, (c) => {
    const k = lisse(c.p);
    return {
      cam: vis(mel3([-5.0, 2.6, 4.0], [-3.2, 2.4, 4.8], k), mel3([3.0, 2.0, 6.0], [3.8, 1.8, 8.0], k), mel(44, 40, k), 0.5, 0.44),
      brouillard: brume(34, 100),
      ciel: "#1A0F08",
      fx: { vignette: 0.45 },
    };
  }),
  // 9 — « dont je ne me souvenais pas. » : le visage du narrateur, vide
  PL("chambre", "s11p9", "Décor : la chambre en arrière-plan, flou doré | Personnages : le narrateur, gros plan sur son visage | Action/expressions : regard vide, il cherche un souvenir qui ne vient pas | Caméra : gros plan, très léger rapprochement | Lumière : lumière dorée sur la joue | Effets : vignette | Son : respiration lente", S10, 75, (c) => {
    const k = lisse(c.p);
    return {
      cam: vis(mel3([1.0, 2.5, 1.6], [0.7, 2.4, 2.0], k), mel3(TETE_NAR, [TETE_NAR[0], TETE_NAR[1] - 0.05, TETE_NAR[2]], k), mel(30, 26, k), 0.5, 0.4),
      brouillard: brume(),
      ciel: "#1A0F08",
      fx: { vignette: 0.5 },
    };
  }),
  // 10 — « Ma mère avait passé des années à essayer de préserver ses souvenirs. » : la mère écrit, vue de derrière le bureau
  PL("chambre", "s11p10", "Décor : le bureau et sa lampe verte, les lettres empilées, le mur de dessins juste derrière | Personnages : la mère qui écrit de longues lettres | Action/expressions : elle relit, ajoute une ligne, les années passent sur son visage | Caméra : travelling lent derrière le bureau, vers son visage | Lumière : lampe chaude, halo blanc-doré de souvenir | Effets : voile de souvenir, poussière | Son : plume, tic-tac de pendule lointaine", S10, 80, (c) => {
    const k = lisse(c.p);
    return {
      cam: vis(mel3([-2.2, 3.3, -6.3], [-3.6, 3.2, -6.2], k), mel3([-5.8, 2.6, -4.8], [-5.8, 2.7, -4.8], k), mel(38, 32, k), 0.5, 0.42),
      brouillard: brume(30, 90),
      ciel: "#1A0F08",
      fx: { vignette: 0.42, teinte: ["#FFE9B8", 0.14] },
    };
  }),
  // 11 — « Mais elle avait découvert quelque chose de terrible : » : le visage inquiet de la mère
  PL("chambre", "s11p11", "Décor : la lampe du bureau en flou chaud derrière | Personnages : la mère, gros plan sur son visage | Action/expressions : elle lève les yeux, l'inquiétude se lit sur son visage | Caméra : gros plan, très lent rapprochement | Lumière : lampe chaude, halo de souvenir | Effets : voile flou | Son : silence, battement d'un cœur lointain", S10, 92, (c) => {
    const k = lisse(c.p);
    return {
      cam: vis(mel3([-4.4, 3.1, -6.4], [-4.7, 3.0, -6.0], k), mel3([-5.8, 2.45, -4.7], [-5.8, 2.45, -4.7], k), mel(34, 30, k), 0.5, 0.42),
      brouillard: brume(30, 90),
      ciel: "#1A0F08",
      fx: { vignette: 0.5, teinte: ["#FFE9B8", 0.12] },
    };
  }),
  // 12 — « chaque fois qu'elle se souvenait de lui… » : le frère et le narrateur enfant dessinent sur le tapis
  PL("chambre", "s11p12", "Décor : le tapis, des feuilles de dessin, des crayons | Personnages : le petit frère et le narrateur enfant qui dessinent côte à côte, translucides | Action/expressions : ils colorient, la lumière les enveloppe | Caméra : orbite basse lente autour d'eux | Lumière : halo blanc-doré fort, voile flou | Effets : voile de souvenir, poussière dorée | Son : crayons sur le papier, nappe douce", S10, 101, (c) => {
    const k = lisse(c.p);
    return {
      cam: vis(mel3([-4.4, 1.9, 3.6], [-3.4, 2.0, 4.0], k), mel3([-1.9, 1.2, 1.2], [-1.9, 1.2, 1.2], k), mel(40, 36, k), 0.5, 0.44),
      brouillard: brume(30, 90),
      ciel: "#1A0F08",
      fx: { vignette: 0.38, teinte: ["#FFE9B8", 0.18] },
    };
  }),
  // 13 — « elle oubliait progressivement une partie de moi. » : les dessins du narrateur pâlissent, il disparaît du mur
  PL("chambre", "s11p13", "Décor : le mur de dessins, ceux du narrateur qui s'effacent peu à peu, ceux du petit frère qui restent vifs | Personnages : aucun (le narrateur enfant s'efface en arrière-plan) | Action/expressions : les couleurs bleues pâlissent et disparaissent | Caméra : avance lentement vers le mur | Lumière : halo doré sur le mur, lumière qui baisse | Effets : voile de souvenir | Son : nappe qui s'éteint, un soupir", S10, 108, (c) => {
    const k = lisse(c.p);
    return {
      cam: vis(mel3([-0.4, 3.7, -0.4], [-0.4, 3.75, -3.0], k), mel3([-0.6, 3.8, -7], [-0.6, 3.8, -7], k), mel(52, 44, k), 0.5, 0.44),
      brouillard: brume(),
      ciel: "#1A0F08",
      fx: { vignette: 0.45, teinte: ["#FFE9B8", 0.1] },
    };
  }),
  // 14 — « Les règles de la ville n'étaient pas destinées à protéger ses habitants d'un monstre. » : le narrateur comprend
  PL("chambre", "s11p14", "Décor : la boîte ouverte, les lettres sur ses genoux, la fenêtre dorée derrière | Personnages : le narrateur assis, une lettre à la main | Action/expressions : il relève la tête, l'idée se dessine, le visage s'attriste | Caméra : plan rapproché, orbite lente | Lumière : contre-jour doré de la fenêtre, lueur de la boîte | Effets : poussière dorée | Son : nappe tenue, respiration", S10, 115, (c) => {
    const k = lisse(c.p);
    return {
      cam: vis(mel3([-3.2, 2.9, 2.0], [-2.4, 2.6, 1.4], k), mel3([0.0, 2.0, 3.5], [0.1, 2.0, 3.5], k), mel(34, 30, k), 0.5, 0.42),
      brouillard: brume(),
      ciel: "#1A0F08",
      fx: { vignette: 0.42 },
    };
  }),
  // 15 — « Elles avaient été créées pour empêcher les souvenirs de disparaître. » : grande plongée, des lueurs montent de la boîte
  PL("chambre", "s11p15", "Décor : toute la chambre vue de haut, la boîte ouverte, des lueurs dorées qui montent comme des souvenirs | Personnages : le narrateur minuscule au centre | Action/expressions : immobile, entouré de lumière | Caméra : grue qui recule et monte vers le coin de la pièce | Lumière : lueurs dorées, rais de lumière de la fenêtre | Effets : particules qui montent | Son : nappe lumineuse, léger carillon", S10, 129, (c) => {
    const k = lisse(c.p);
    return {
      cam: vis(mel3([-1.0, 3.2, 6.0], [3.4, 5.2, 6.6], k), mel3([0.0, 1.6, 1.0], [-0.6, 1.8, 0.6], k), mel(58, 62, k), 0.5, 0.44),
      brouillard: brume(34, 100),
      ciel: "#1A0F08",
      fx: { vignette: 0.38, teinte: ["#FFE9B8", 0.1] },
    };
  }),
  // 16 — « Et ma mère avait participé à leur création. » : la mère à son bureau, par-dessus l'épaule
  PL("chambre", "s11p16", "Décor : le bureau, la lampe verte, des feuilles couvertes d'écriture | Personnages : la mère qui écrit, vue de trois quarts arrière | Action/expressions : elle écrit avec détermination | Caméra : par-dessus l'épaule, rapprochement lent | Lumière : lampe chaude, halo de souvenir | Effets : voile flou | Son : plume qui court", S10, 139, (c) => {
    const k = lisse(c.p);
    return {
      cam: vis(mel3([-3.6, 3.6, -2.6], [-4.4, 3.3, -3.3], k), mel3([-6.2, 2.4, -5.5], [-6.2, 2.4, -5.5], k), mel(40, 34, k), 0.5, 0.42),
      brouillard: brume(30, 90),
      ciel: "#1A0F08",
      fx: { vignette: 0.42, teinte: ["#FFE9B8", 0.14] },
    };
  }),
  // 17 — « Mais il restait une dernière lettre. » : la main trouve la dernière enveloppe au fond de la boîte
  PL("chambre", "s11p17", "Décor : le bord de la boîte, une enveloppe au cachet de cire rouge qui dépasse des autres | Personnages : le narrateur (sa main) | Action/expressions : sa main la saisit | Caméra : plan serré, mouvement doux vers l'enveloppe | Lumière : lueur chaude de la boîte | Effets : poussière dorée | Son : froissement de papier, cachet de cire qui craque", S10, 147, (c) => {
    const k = lisse(c.p);
    return {
      cam: vis(mel3([2.5, 2.9, 3.0], [2.0, 2.6, 2.4], k), mel3([1.1, 1.6, 1.0], [0.9, 1.9, 1.5], k), mel(34, 30, k), 0.5, 0.42),
      brouillard: brume(),
      ciel: "#1A0F08",
      fx: { vignette: 0.45 },
    };
  }),
  // 18 — « Elle était datée du jour de mon anniversaire. » (+ 2 s de silence) : gros plan sur l'enveloppe, quasi fixe
  PL("chambre", "s11p18", "Décor : l'enveloppe ancienne, cachet de cire rouge, date manuscrite, fond doré flou | Personnages : le narrateur en amorce | Action/expressions : l'enveloppe tremble à peine entre ses doigts | Caméra : gros plan quasi fixe, imperceptible avancée | Lumière : lueur dorée sur le papier | Effets : vignette | Son : silence de deux secondes", S10, 153, (c) => {
    const k = lisse(c.p);
    return {
      cam: vis(mel3([2.1, 3.0, 4.6], [1.9, 2.9, 4.4], k), mel3([0.45, 1.9, 2.95], [0.45, 1.9, 2.95], k), mel(28, 25, k), 0.5, 0.42),
      brouillard: brume(),
      ciel: "#1A0F08",
      fx: { vignette: 0.48 },
    };
  }),

  // ===================================================================== Scène 12 (indice 11), mots 0 à 130 : la dernière lettre
  // 1 — « J'ai ouvert la dernière lettre. » : le cachet cède, la lettre se déplie
  PL("chambre", "s12pa1", "Décor : l'enveloppe qui s'ouvre et la lettre qui se déplie, fond doré | Personnages : le narrateur, mains tremblantes | Action/expressions : il brise le cachet, déplie la feuille | Caméra : par-dessus l'épaule, lent glissement | Lumière : lueur dorée sur le papier | Effets : poussière | Son : cachet qui craque, papier qui se déplie", S11, 0, (c) => {
    const k = lisse(c.p);
    return {
      cam: vis(mel3([2.4, 3.1, 4.6], [2.1, 3.0, 4.2], k), mel3(LET, [0.45, 1.95, 2.95], k), mel(30, 26, k), 0.5, 0.42),
      brouillard: brume(),
      ciel: "#1A0F08",
      fx: { vignette: 0.45 },
    };
  }),
  // 2 — « …qu'après la mort de mon frère, j'avais commencé à oublier son existence pour ne plus souffrir. » : flashback, l'enfant tourne le dos aux jouets
  PL("chambre", "s12pa2", "Décor : le coin des jouets, cubes en désordre, le petit frère assis, la porte au fond | Personnages : le narrateur enfant qui tourne le dos aux jouets et s'éloigne, le petit frère qui le regarde partir | Action/expressions : l'enfant s'en va sans se retourner, le frère reste seul | Caméra : panoramique lent des jouets vers la porte | Lumière : halo blanc-doré, voile de souvenir | Effets : voile flou, poussière dorée | Son : cubes qui s'écroulent, pas qui s'éloignent", S11, 8, (c) => {
    const k = lisse(c.p);
    return {
      cam: vis([-4.2, 2.9, 4.2], mel3([-2.5, 1.2, 1.3], [3.0, 1.3, 5.0], k), 46, 0.5, 0.44),
      brouillard: brume(30, 90),
      ciel: "#1A0F08",
      fx: { vignette: 0.4, teinte: ["#FFE9B8", 0.16] },
    };
  }),
  // 3 — « Elle avait alors créé ces dix règles avec les habitants de la ville. » : la mère écrit, dix cartes apparaissent au mur
  PL("chambre", "s12pa3", "Décor : le bureau, le mur au-dessus couvert de dix cartons qui apparaissent un à un | Personnages : la mère qui écrit | Action/expressions : chaque carton s'illumine à mesure qu'elle écrit | Caméra : grue lente qui monte vers les cartons | Lumière : lampe chaude, chaque carton jette un halo doré | Effets : particules lumineuses | Son : plume, petits tintements à chaque carton", S11, 24, (c) => {
    const k = lisse(c.p);
    return {
      cam: vis(mel3([-1.6, 3.0, -0.8], [-2.6, 4.0, -2.0], k), mel3([-5.6, 3.4, -6.2], [-5.6, 4.0, -6.4], k), mel(54, 48, k), 0.5, 0.44),
      brouillard: brume(30, 90),
      ciel: "#1A0F08",
      fx: { vignette: 0.4, teinte: ["#FFE9B8", 0.12] },
    };
  }),
  // 4 — « Chaque règle protégeait un souvenir. » : un carton, une lueur qui s'en détache
  PL("chambre", "s12pa4", "Décor : les cartons des règles contre le mur, éclairés d'or | Personnages : aucun (la silhouette de la mère en flou) | Action/expressions : de petites lueurs s'élèvent des cartons | Caméra : gros plan sur les cartons, glissement lent | Lumière : halos dorés | Effets : lueurs qui montent | Son : carillon doux", S11, 37, (c) => {
    const k = lisse(c.p);
    return {
      cam: vis(mel3([-4.6, 4.2, -3.6], [-5.2, 4.3, -4.4], k), mel3([-5.2, 4.3, -6.9], [-5.4, 4.3, -6.9], k), mel(32, 28, k), 0.5, 0.45),
      brouillard: brume(30, 90),
      ciel: "#1A0F08",
      fx: { vignette: 0.42, teinte: ["#FFE9B8", 0.14] },
    };
  }),
  // 5 — « Chaque catastrophe était une conséquence du fait de vouloir oublier quelqu'un trop longtemps. » : le narrateur lit
  PL("chambre", "s12pa5", "Décor : la boîte ouverte floue derrière, la fenêtre dorée | Personnages : le narrateur, gros plan sur son visage penché sur la lettre | Action/expressions : il lit, le visage se ferme, la gorge se serre | Caméra : plan rapproché, avance lente | Lumière : lueur chaude du papier sur son visage | Effets : poussière dorée | Son : respiration, nappe tenue", S11, 42, (c) => {
    const k = lisse(c.p);
    return {
      cam: vis(mel3([1.4, 2.5, 1.6], [0.9, 2.45, 2.0], k), mel3(TETE_NAR, [TETE_NAR[0], TETE_NAR[1] - 0.05, TETE_NAR[2]], k), mel(30, 26, k), 0.5, 0.4),
      brouillard: brume(),
      ciel: "#1A0F08",
      fx: { vignette: 0.45 },
    };
  }),
  // 6 — « Mais la dernière phrase m'a complètement brisé. » : le visage se brise, les larmes
  PL("chambre", "s12pa6", "Décor : arrière-plan doré et flou | Personnages : le narrateur, très gros plan sur le visage | Action/expressions : les larmes montent et coulent, le menton tremble | Caméra : gros plan, lent rapprochement | Lumière : lumière chaude sur les joues mouillées | Effets : vignette, fondu doux des bords | Son : un sanglot étouffé", S11, 55, (c) => {
    const k = lisse(c.p);
    return {
      cam: vis(mel3([0.65, 2.4, 2.2], [0.45, 2.3, 2.7], k), mel3(TETE_NAR, [TETE_NAR[0], TETE_NAR[1] - 0.05, TETE_NAR[2]], k), mel(24, 19, k), 0.5, 0.4),
      brouillard: brume(),
      ciel: "#1A0F08",
      fx: { vignette: 0.55 },
    };
  }),
  // 7 — « Elle disait : « Mon fils, ton frère n'est pas le seul que tu as oublié. » » : la lettre, gros plan
  PL("chambre", "s12pa7", "Décor : la lettre dépliée, l'écriture de la mère, fond doré | Personnages : les mains du narrateur | Action/expressions : la feuille tremble légèrement | Caméra : par-dessus l'épaule, plan serré, glisse vers le bas de la page | Lumière : lueur dorée sur le papier | Effets : poussière | Son : papier qui tremble", S11, 62, (c) => {
    const k = lisse(c.p);
    return {
      cam: vis(mel3([2.3, 3.0, 4.4], [2.0, 2.8, 4.1], k), mel3([0.45, 2.35, 2.95], [0.45, 1.5, 2.95], k), mel(36, 30, k), 0.5, 0.42),
      brouillard: brume(),
      ciel: "#1A0F08",
      fx: { vignette: 0.45 },
    };
  }),
  // 8 — « Le jour où je suis partie, tu m'as demandé de te laisser tranquille. » : flashback, la mère à la porte, l'enfant lui tourne le dos
  PL("chambre", "s12pa8", "Décor : la porte ouverte sur le couloir sombre, la chambre en flou | Personnages : la mère sur le seuil, le narrateur enfant de dos qui ne se retourne pas | Action/expressions : la mère tend la main, l'enfant reste immobile | Caméra : travelling lent depuis la chambre vers la porte | Lumière : halo blanc-doré autour de la mère, couloir noir | Effets : voile de souvenir, poussière dorée | Son : porte qui grince, silence", S11, 78, (c) => {
    const k = lisse(c.p);
    return {
      cam: vis(mel3([-1.8, 3.4, 1.2], [-0.8, 3.2, 2.0], k), mel3([3.6, 2.1, 5.3], [3.7, 2.2, 5.4], k), mel(42, 38, k), 0.5, 0.44),
      brouillard: brume(34, 100),
      ciel: "#1A0F08",
      fx: { vignette: 0.45, teinte: ["#FFE9B8", 0.16] },
    };
  }),
  // 9 — « Tu ne voulais plus souffrir. » : le visage du narrateur
  PL("chambre", "s12pa9", "Décor : fond doré flou | Personnages : le narrateur, gros plan | Action/expressions : il ferme les yeux, une larme glisse | Caméra : gros plan, presque fixe | Lumière : lumière chaude sur le visage | Effets : vignette | Son : respiration tremblante", S11, 91, (c) => {
    const k = lisse(c.p);
    return {
      cam: vis(mel3([0.9, 2.4, 2.0], [0.7, 2.35, 2.3], k), mel3(TETE_NAR, TETE_NAR, k), mel(24, 21, k), 0.5, 0.4),
      brouillard: brume(),
      ciel: "#1A0F08",
      fx: { vignette: 0.55 },
    };
  }),
  // 10 — « Alors j'ai accepté de devenir un souvenir plutôt qu'une présence. » (début) : la phrase, sur la lettre
  PL("chambre", "s12pa10", "Décor : la fin de la lettre, la phrase de la mère, fond doré | Personnages : les mains du narrateur | Action/expressions : le pouce effleure les mots | Caméra : par-dessus l'épaule, plan serré | Lumière : lueur dorée sur la page | Effets : poussière | Son : silence, nappe qui monte", S11, 96, (c) => {
    const k = lisse(c.p);
    return {
      cam: vis(mel3([2.3, 2.9, 4.3], [2.1, 2.8, 4.1], k), mel3([0.45, 1.5, 2.95], [0.45, 1.4, 2.95], k), mel(32, 28, k), 0.5, 0.42),
      brouillard: brume(),
      ciel: "#1A0F08",
      fx: { vignette: 0.45 },
    };
  }),
  // 11 — « …un souvenir plutôt qu'une présence. » : la mère s'efface en lumière sur le seuil
  PL("chambre", "s12pa11", "Décor : le seuil de la porte, le couloir noir | Personnages : la mère qui recule dans le couloir et se dissout en lumière dorée | Action/expressions : elle sourit doucement, sa silhouette se défait en particules | Caméra : travelling lent et plongeant vers le seuil | Lumière : halo blanc-doré qui s'éteint en particules | Effets : particules dorées, voile de souvenir | Son : nappe lumineuse qui s'éloigne", S11, 101, (c) => {
    const k = lisse(c.p);
    return {
      cam: vis(mel3([0.4, 3.3, 3.6], [1.6, 3.2, 4.0], k), mel3([3.7, 2.2, 6.2], [3.8, 2.4, 7.4], k), mel(40, 36, k), 0.5, 0.44),
      brouillard: brume(34, 100),
      ciel: "#1A0F08",
      fx: { vignette: 0.48, teinte: ["#FFE9B8", 0.18] },
    };
  }),
  // 12 — « J'ai compris que ma mère n'avait pas disparu à cause des règles. » : le narrateur, les larmes, la lumière qui chauffe
  PL("chambre", "s12pa12", "Décor : la chambre dorée en arrière-plan | Personnages : le narrateur, plan émotionnel sur son visage en larmes | Action/expressions : il relève la tête, un sourire fragile à travers les larmes | Caméra : orbite lente autour du visage | Lumière : de plus en plus chaude, contre-jour doré | Effets : poussière dorée, halo | Son : accord doux qui monte", S11, 107, (c) => {
    const k = lisse(c.p);
    const a = mel(-0.5, 0.35, k);
    return {
      cam: vis([NAR_SOL[0] + Math.sin(a) * 2.6, 2.45, NAR_SOL[2] - 3.2 + (1 - Math.cos(a)) * 1.0 - 0.0], mel3(TETE_NAR, [TETE_NAR[0], TETE_NAR[1] + 0.05, TETE_NAR[2]], k), mel(30, 28, k), 0.5, 0.4),
      brouillard: brume(),
      ciel: "#1A0F08",
      fx: { vignette: 0.5, teinte: ["#FFE0A0", 0.14] },
    };
  }),
  // 13 — « Elle avait simplement attendu que je sois prêt à me souvenir d'elle. » : la mère et le frère apparaissent autour de lui — puis flash blanc-doré
  PL("chambre", "s12pa13", "Décor : le tapis, la boîte ouverte, la fenêtre aux faisceaux dorés | Personnages : le narrateur assis, la mère et le petit frère en apparition lumineuse tout autour de lui | Action/expressions : la mère sourit, le petit frère lui sourit, le narrateur sourit en pleurant | Caméra : grue lente qui recule et s'élève, orbite douce | Lumière : halo doré énorme, tout se fond dans la lumière ; fondu blanc-doré à la fin | Effets : particules, voile de souvenir, flash blanc-doré en sortie | Son : nappe lumineuse qui s'ouvre, carillon d'enfance", S11, 119, (c) => {
    const k = lisse(c.p);
    const flash = lisse(entre(c.t, c.d - 1.15, c.d - 0.05));
    return {
      cam: vis(mel3([-3.0, 3.6, 7.0], [-1.4, 4.4, 7.4], k), mel3([0.3, 2.0, 2.6], [0.3, 2.3, 2.6], k), mel(50, 56, k), 0.5, 0.44),
      brouillard: brume(34, 100),
      ciel: "#1A0F08",
      fx: { vignette: 0.35, teinte: ["#FFE0A0", 0.2], flash: ["#FFF4D6", flash] },
    };
  }),
];
