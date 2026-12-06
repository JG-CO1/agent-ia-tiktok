/**
 * Plans de caméra du lieu « place » (module SANS React) — trois passages :
 *   scène 0 (INTRODUCTION, nuit bleue) : descente aérienne sur la ville cubique, les dix panneaux qui surgissent un par un, lampadaires qui vacillent, gros plans du narrateur, COUPE BRUTALE sur le carnet rouge ;
 *   scène 2 (RÈGLE N°2, 21 h, brume chaude) : l'horloge, les volets, le commerçant, la silhouette dans la ruelle, la voix, la fuite sous les coups de l'horloge ;
 *   scène 11 à partir du mot 131 (AUBE) : « notre maison », la silhouette de la mère derrière le rideau, travelling arrière sur la ville, fondu au noir jusqu'à la fin.
 * Instants calés sur les mots (voir scripts/mots.ts). Sujet toujours au-dessus des 20 % du bas (sous-titres).
 */
import { PL, fondu } from "../../contrat";
import { D, entre, lisse, mel, mel3, orb, viser } from "../../../cam";
import type { CtxGen } from "../../../../types";
import type { EtatConte } from "../../../lib";
import { CARNET_P, MAISON, NAR_NUIT, PI, RY_NUIT_DOS, SIGNES, SIL_LOIN, SIL_PROCHE, TOUR, loc, polaire, ryNarrateur, type Amb, type V3 } from "./repere";

// ------------------------------------------------------------------ Aides
const BR: Record<Amb, [string, number, number]> = { nuit: ["#141C48", 46, 300], heure: ["#4A2840", 34, 250], aube: ["#F2D2AE", 70, 430] };
const CIEL: Record<Amb, string> = { nuit: "#0A1030", heure: "#1A0F28", aube: "#F0CDA6" };
const E = (amb: Amb, cam: EtatConte["cam"], o: { fx?: EtatConte["fx"]; br?: [string, number, number] } = {}): EtatConte => ({ cam, ambiance: amb, brouillard: o.br ?? BR[amb], ciel: CIEL[amb], fx: { vignette: 0.4, ...o.fx } });
const V = (pos: V3, cible: V3, fov = 48, sy = 0.42) => viser(pos, cible, fov, 0.5, sy);
const ev = (c: CtxGen) => D(c).ev;
const narP = (c: CtxGen): V3 => D(c).acteur("place.nar", c.T)?.p ?? [0, 0, 0];
const narRy = (c: CtxGen): number => ryNarrateur(c.T, ev(c)) ?? D(c).acteur("place.nar", c.T)?.ry ?? 0;
const tete = (c: CtxGen, h = 2.4): V3 => {
  const p = narP(c);
  return [p[0], h, p[2]];
};
/** Point à `d` devant le narrateur (selon son lacet), à la hauteur h, décalé de `cote` (sa gauche = +). */
const devant = (c: CtxGen, d: number, h: number, cote = 0): V3 => {
  const p = narP(c);
  const ry = narRy(c);
  const f: V3 = [Math.sin(ry), 0, Math.cos(ry)];
  const g: V3 = [Math.cos(ry), 0, -Math.sin(ry)];
  return [p[0] + f[0] * d + g[0] * cote, h, p[2] + f[2] * d + g[2] * cote];
};
const Lp = (k: number) => loc(SIGNES[k].p, SIGNES[k].ry);

const S0 = 0;
const S2 = 2;
const S11 = 11;

export const PLANS = [
  // ================================================================== SCÈNE 0 — introduction (nuit bleue)
  // 1 — « Quand je suis revenu dans ma ville natale… Pas les maisons. Pas les rues. » : descente aérienne vers la grande place
  PL("place", "s01p1", "Décor : la ville cubique de nuit vue d'en haut, quadrillage de fenêtres dorées, l'avenue qui file, la grande place ronde et ses lampadaires | Personnages : le narrateur, minuscule, qui traverse la place | Action/expressions : — | Caméra : grue descendante, travelling avant aérien vers la place | Lumière : nuit bleue, halos dorés des fenêtres, lune | Effets : fondu d'entrée, vignette | Son : vent de nuit, ville lointaine", S0, 0, (c) => {
    const k = lisse(c.p);
    return E("nuit", V(mel3([120, 215, 330], [26, 58, 118], k), mel3([0, 0, 30], [0, 6, 6], k), mel(58, 52, k), 0.45), { br: ["#141C48", 120, 640], fx: { vignette: 0.45, noir: fondu(c, 1.1, 0) } });
  }),
  // 2 — « Les règles. Il y en avait dix. » : on s'avance derrière le narrateur ; les panneaux numérotés s'allument un à un au fond de la place
  PL("place", "s01p2", "Décor : la grande place pavée, au fond l'arc des dix panneaux sombres qui s'allument un à un, chacun avec son numéro | Personnages : le narrateur, de dos, qui s'arrête au milieu de la place | Action/expressions : il lève la tête | Caméra : travelling avant bas derrière lui | Lumière : bleu nuit, chaque panneau jette un flash chaud en apparaissant | Effets : brume, vignette | Son : chaque panneau, un claquement et un bourdonnement", S0, 19, (c) => {
    const k = lisse(c.p);
    return E("nuit", V(mel3([6.5, 3.6, 25], [4.2, 4.2, 12.5], k), [0, 5.2, -38], mel(52, 47, k), 0.46));
  }),
  // 3 — « Dix règles que personne n'avait le droit de désobéir » : travelling latéral le long de l'arc des panneaux
  PL("place", "s01p3", "Décor : l'arc des panneaux vu de près, chacun numéroté, la règle en capitales courtes | Personnages : aucun | Action/expressions : — | Caméra : travelling latéral de gauche à droite, face aux panneaux | Lumière : panneaux jaunes dans la nuit bleue, flash au surgissement du dernier | Effets : brume | Son : claquements en cascade", S0, 26, (c) => {
    const k = lisse(c.p);
    const az = mel(-36, 18, k);
    const p = polaire(az - 14, 21);
    const l = polaire(az + 8, 42);
    return E("nuit", V([p[0], 3.9, p[2]], [l[0], 5.2, l[2]], 50, 0.44));
  }),
  // 4 — « Les habitants disaient qu'elles avaient été créées pour protéger tout le monde » : les dix panneaux alignés, le narrateur s'éloigne vers eux
  PL("place", "s01p4", "Décor : les dix panneaux alignés au fond de la place, lampadaires de chaque côté, la ville tout autour | Personnages : le narrateur, de dos, qui marche vers les panneaux | Action/expressions : marche lente, tête levée | Caméra : plan large, léger travelling avant en montant | Lumière : nuit bleue, panneaux chauds | Effets : brume basse | Son : pas sur les pavés, vent", S0, 35, (c) => {
    const k = lisse(c.p);
    return E("nuit", V(mel3([-5, 4.4, 31], [3, 6.2, 21], k), [0, 4.2, -26], 54, 0.44));
  }),
  // 5 — « Pourtant, chaque fois que quelqu'un en enfreignait une » : un lampadaire qui vacille, la tour de l'horloge derrière
  PL("place", "s01p5", "Décor : un lampadaire de la place qui vacille, la tour de l'horloge éclairée au fond | Personnages : aucun | Action/expressions : la lumière faiblit par à-coups | Caméra : contre-plongée lente, travelling latéral | Lumière : halo qui clignote, mât noir sur la nuit bleue | Effets : poussière dans le faisceau | Son : grésillement électrique", S0, 47, (c) => {
    const k = lisse(c.p);
    const lampe = polaire(56.25, 47.5);
    return E("nuit", V(mel3([17, 2.2, -19], [27.5, 2.6, -23], k), [lampe[0], mel(7.2, 8.6, k), lampe[2]], mel(50, 44, k), 0.5), { fx: { vignette: 0.5 } });
  }),
  // 6 — « quelque chose de terrible arrivait » : tous les lampadaires s'éteignent, vue large depuis les hauteurs
  PL("place", "s01p6", "Décor : la place entière et les rues, tous les lampadaires s'éteignent en vague, il ne reste que les fenêtres et les panneaux | Personnages : le narrateur, minuscule, devant les panneaux | Action/expressions : il se fige | Caméra : grue descendante vers la place, plan large | Lumière : chute de la lumière, bleu profond | Effets : vignette forte, flash faible | Son : ronflement de panne, silence qui tombe", S0, 55, (c) => {
    const k = lisse(c.p);
    return E("nuit", V(mel3([34, 30, 34], [20, 17, 22], k), mel3([0, 3, -18], [-2, 3, -12], k), 58, 0.44), { fx: { vignette: 0.6 } });
  }),
  // 7 — « J'ai commencé à les noter dans un vieux carnet » : le narrateur écrit, les lampadaires renaissent
  PL("place", "s01p7", "Décor : devant les panneaux, la place qui se rallume, les panneaux rougeoyants derrière | Personnages : le narrateur, carnet rouge dans la main gauche, qui écrit | Action/expressions : plume rapide, regard résolu | Caméra : trois-quarts côté, orbite lente, léger travelling avant | Lumière : bleu nuit, lampadaires qui renaissent en vague, reflets rouges des panneaux | Effets : poussière | Son : grattement de la plume, lumières qui se rallument", S0, 60, (c) => {
    const k = lisse(c.p);
    const p = tete(c, 2.4);
    return E("nuit", V(mel3([-5.6, 3.1, -1.6], [-4.0, 3.0, -2.6], k), [p[0] - 0.3, 2.5, p[2]], mel(46, 38, k), 0.43));
  }),
  // 8 — « Je pensais découvrir les secrets de cette ville » : le narrateur se tourne vers nous, gros plan visage
  PL("place", "s01p8", "Décor : les panneaux flous et rougeoyants derrière lui, la nuit bleue | Personnages : le narrateur qui se retourne lentement vers nous, carnet contre la poitrine | Action/expressions : curiosité, premier doute | Caméra : le narrateur nous tourne le dos, il pivote vers l'objectif, la caméra avance sur son visage | Lumière : bleu nuit, halo des lampadaires dans son dos | Effets : léger flou de profondeur | Son : souffle, vent", S0, 69, (c) => {
    const k = lisse(c.p);
    const p = narP(c);
    return E("nuit", V(mel3([1.8, 3.1, p[2] + 7.2], [0.9, 2.9, p[2] + 4.6], k), [p[0], 2.4, p[2]], mel(40, 32, k), 0.42));
  }),
  // 9 — « Je ne savais pas que j'allais surtout découvrir » : gros plan du visage qui se voile
  PL("place", "s01p9", "Décor : fond de nuit bleue, halos des lampadaires en bokeh, les dix panneaux flous | Personnages : le narrateur de face, regard qui s'inquiète | Action/expressions : curiosité qui tourne à l'inquiétude | Caméra : gros plan visage, travelling avant très lent | Lumière : lumière froide sur le visage, contre-jour chaud | Effets : vignette | Son : respiration, nappe grave", S0, 77, (c) => {
    const k = lisse(c.p);
    return E("nuit", V(devant(c, mel(4.8, 3.6, k), mel(2.7, 2.6, k), 0.3), tete(c, 2.4), mel(32, 27, k), 0.43), { fx: { vignette: 0.48 } });
  }),
  // 10 — « pourquoi ma mère avait passé toute sa vie à me mentir » : très gros plan, le regard
  PL("place", "s01p10", "Décor : fond noir bleuté, un halo lointain | Personnages : le narrateur, très gros plan sur les yeux et le haut du visage | Action/expressions : tristesse contenue | Caméra : très gros plan, avance imperceptible | Lumière : froide, contre-jour | Effets : vignette serrée | Son : souffle, battement sourd", S0, 85, (c) => {
    const k = lisse(c.p);
    return E("nuit", V(devant(c, mel(3.2, 2.3, k), 2.55, 0.1), tete(c, 2.3), mel(28, 22, k), 0.42), { fx: { vignette: 0.6 } });
  }),
  // 11 — COUPE BRUTALE : le carnet rouge ouvert qui se remplit d'écriture (jusqu'à la scène suivante)
  PL("place", "s01p11", "Décor : une table sombre, le carnet rouge ouvert, deux pages qui se remplissent de lignes manuscrites, une plume qui trace, bokeh doré | Personnages : aucun (une plume) | Action/expressions : l'écriture avance, ligne après ligne | Caméra : plongée sur le carnet, avance lente | Lumière : lampe chaude au-dessus, bords sombres | Effets : coupe brutale, vignette | Son : grattement frénétique de la plume", S0, 93, (c) => {
    const k = lisse(c.p);
    const [cx, , cz] = CARNET_P;
    return E("nuit", V(mel3([cx - 2.0, 10.4, cz + 10.2], [cx + 0.4, 8.0, cz + 6.9], k), [cx + 0.2, 0.7, cz - 0.9], mel(46, 42, k), 0.4), { br: ["#140C0C", 60, 260], fx: { vignette: 0.5 } });
  }),

  // ================================================================== SCÈNE 2 — règle n°2 (21 h, brume chaude)
  // 1 — « La deuxième règle interdisait de répondre à son propre nom après vingt et une heures » : le panneau n°2, on recule pour révéler la place
  PL("place", "s03p1", "Décor : le panneau n°2 « NE JAMAIS RÉPONDRE À SON NOM APRÈS 21 H », la place baignée de brume chaude, lampadaires orangés | Personnages : le narrateur, petit, qui traverse la place au fond | Action/expressions : il marche vers la boutique | Caméra : travelling avant sur le panneau puis léger recul | Lumière : brume chaude, halos orange, ciel violet | Effets : brume, vignette | Son : ambiance de soirée, lointain carillon", S2, 0, (c) => {
    const k = lisse(c.p);
    const L = Lp(1);
    return E("heure", V(mel3(L(-9, 3.3, 27), L(-2.6, 4.2, 14.5), k), L(0, 5.5, 0), mel(48, 40, k), 0.44));
  }),
  // 2 — « J'ai d'abord trouvé ça ridicule » : le narrateur marche, sceptique
  PL("place", "s03p2", "Décor : la place à 21 h, brume chaude, lampadaires orange, la tour de l'horloge et la boutique au fond | Personnages : le narrateur qui marche | Action/expressions : sourire sceptique | Caméra : travelling d'accompagnement trois-quarts arrière | Lumière : orange chaud, contre-jour | Effets : brume | Son : pas, ville du soir", S2, 15, (c) => {
    const k = lisse(c.p);
    const p = narP(c);
    return E("heure", V([p[0] - mel(5.2, 4.2, k), 3.1, p[2] + mel(5.4, 4.4, k)], [p[0] + 1.4, 2.4, p[2] - 0.6], 44, 0.43));
  }),
  // 3 — « Mais à neuf heures précises » : travelling avant sur le cadran de l'horloge
  PL("place", "s03p3", "Décor : la haute tour de l'horloge, son grand cadran lumineux qui marque 21 h, les premiers coups | Personnages : aucun | Action/expressions : l'aiguille atteint le 12 | Caméra : travelling avant en montant vers le cadran | Lumière : cadran doré dans le ciel violet, ondes de lumière | Effets : onde de choc à chaque coup | Son : coups de l'horloge", S2, 20, (c) => {
    const k = lisse(c.p);
    return E("heure", V(mel3(TOUR.L(-5, 12, 38), TOUR.L(-1.4, 27, 17), k), TOUR.L(0, TOUR.cadranY, 0), mel(52, 44, k), 0.45), { fx: { vignette: 0.45 } });
  }),
  // 4 — « les habitants fermaient leurs volets » : les façades se ferment une à une, travelling latéral jusqu'à la ruelle
  PL("place", "s03p4", "Décor : les façades cubiques de la place, des fenêtres dorées qui se ferment une à une derrière leurs volets, une ruelle sombre qui s'ouvre entre deux immeubles | Personnages : aucun | Action/expressions : les volets claquent | Caméra : travelling latéral de gauche à droite, le long de la place | Lumière : brume chaude, fenêtres qui s'éteignent par vagues | Effets : brume | Son : volets qui claquent en cascade", S2, 25, (c) => {
    const k = lisse(c.p);
    const az = mel(74, 112, k);
    const p = polaire(az, 30);
    const l = polaire(az + 30, 57);
    return E("heure", V([p[0], 4.4, p[2]], [l[0], 7, l[2]], 52, 0.44));
  }),
  // 5 — « Un commerçant m'a raconté l'histoire de son frère » : par-dessus l'épaule du narrateur, le commerçant devant sa boutique
  PL("place", "s03p5", "Décor : devant la boutique au rideau de fer à demi baissé, l'auvent rayé, l'enseigne éclairée | Personnages : le commerçant (tablier, mains qui parlent) face au narrateur de dos, carnet à la main | Action/expressions : le commerçant raconte, grave | Caméra : par-dessus l'épaule, avance lente | Lumière : lanterne de la boutique, brume orange | Effets : brume | Son : voix étouffée, grincement de rideau", S2, 36, (c) => {
    const k = lisse(c.p);
    return E("heure", V(mel3([30.5, 4.0, -3.4], [33.5, 3.6, -5.2], k), [47.2, 2.6, -8.5], mel(44, 38, k), 0.43));
  }),
  // 6 — « il avait entendu quelqu'un l'appeler depuis la rue » : la ruelle, une silhouette noire au loin
  PL("place", "s03p6", "Décor : une ruelle étroite entre deux immeubles, brume orange, lampadaires lointains, un seul halo | Personnages : une silhouette noire aux yeux blancs, immobile au fond de la ruelle | Action/expressions : elle apparaît dans la brume | Caméra : travelling avant très lent dans l'axe de la ruelle | Lumière : contre-jour orange, silhouette sombre | Effets : brume épaisse, vignette | Son : voix lointaine, souffle", S2, 44, (c) => {
    const k = lisse(c.p);
    const a = polaire(139, mel(34, 40, k));
    const l = polaire(144, 64);
    return E("heure", V([a[0], mel(3.0, 3.4, k), a[2]], [l[0], 3.2, l[2]], 42, 0.42), { fx: { vignette: 0.5 }, br: ["#4A2840", 26, 150] });
  }),
  // 7 — « C'était exactement sa voix. Il avait répondu. » : le commerçant, visage qui se décompose
  PL("place", "s03p7", "Décor : la boutique floue derrière, lueur orange | Personnages : le commerçant en gros plan, regard qui s'effraie | Action/expressions : tristesse puis effroi | Caméra : travelling avant lent sur son visage | Lumière : lanterne chaude, brume | Effets : vignette | Son : silence pesant, voix lointaine", S2, 54, (c) => {
    const k = lisse(c.p);
    return E("heure", V([mel(45.0, 46.4, k), 2.9, mel(-3.4, -5.6, k)], [48.6, 2.55, -8.5], mel(36, 28, k), 0.42), { fx: { vignette: 0.5 } });
  }),
  // 8 — « Le lendemain, sa famille se souvenait parfaitement de son existence » : lente rotation autour du narrateur qui écoute
  PL("place", "s03p8", "Décor : la boutique et l'auvent rayé qui tournent doucement derrière lui, brume orange | Personnages : le narrateur qui écoute en prenant des notes, le commerçant au bord du cadre | Action/expressions : attention, surprise | Caméra : rotation lente autour du narrateur, de plus en plus près | Lumière : lanterne, brume | Effets : brume | Son : voix du commerçant, grattement de plume", S2, 61, (c) => {
    const k = lisse(c.p);
    return E("heure", orb([43, 2.3, -8.5], [5.6, 4.4], [0.1, 1.0], [2.9, 2.6], k, 38, 0.43));
  }),
  // 9 — « Cette nuit-là, j'ai entendu quelqu'un murmurer mon nom derrière moi » : de nuit, face à nous, la silhouette derrière lui dans la ruelle
  PL("place", "s03p9", "Décor : la place de nuit, les rideaux de fer baissés, la ruelle sombre derrière lui, brume chaude | Personnages : le narrateur de face, la silhouette noire immobile derrière lui | Action/expressions : il frissonne, il ne sait pas encore | Caméra : travelling avant lent en léger arc | Lumière : lampadaires orange, ruelle noire | Effets : brume, vignette | Son : murmure de son prénom, vent", S2, 79, (c) => {
    const k = lisse(c.p);
    const a = polaire(mel(160, 157, k), mel(19, 21.5, k));
    return E("heure", V([a[0], 3.1, a[2]], [NAR_NUIT[0], 2.6, NAR_NUIT[2]], mel(42, 36, k), 0.44), { fx: { vignette: 0.52 } });
  }),
  // 10 — « Je me suis retourné. Il n'y avait personne. » : il se retourne, la ruelle est vide
  PL("place", "s03p10", "Décor : la ruelle noire face à lui, brume, un halo au loin | Personnages : le narrateur qui se retourne ; la silhouette disparaît | Action/expressions : sursaut, puis vide | Caméra : derrière son épaule, avance lente dans l'axe de la ruelle | Lumière : orange sourd, noir profond | Effets : brume épaisse | Son : souffle coupé, silence", S2, 89, (c) => {
    const k = lisse(c.p);
    const a = polaire(mel(147, 145, k), mel(21, 25, k));
    const l = polaire(144, 50);
    return E("heure", V([a[0], 3.5, a[2]], [l[0], 3.2, l[2]], 48, 0.44), { fx: { vignette: 0.55 }, br: ["#4A2840", 24, 170] });
  }),
  // 11 — « Puis une voix a répété mon prénom, cette fois avec la voix de ma mère » : visage, larmes qui montent
  PL("place", "s03p11", "Décor : fond de brume orange, lampadaires lointains en bokeh | Personnages : le narrateur de face, bouleversé | Action/expressions : l'attente, puis les larmes | Caméra : gros plan, avance lente | Lumière : orange chaud dans le dos | Effets : vignette | Son : la voix de sa mère, lointaine", S2, 97, (c) => {
    const k = lisse(c.p);
    return E("heure", V(devant(c, mel(6.2, 3.8, k), mel(3.0, 2.7, k), 0.5), tete(c, 2.4), mel(38, 29, k), 0.43), { fx: { vignette: 0.5 } });
  }),
  // 12 — « Je n'avais pas entendu cette voix depuis des années » : lente grue qui s'élève au-dessus de lui, tout seul sur la place
  PL("place", "s03p12", "Décor : la grande place vide à 21 h, façades closes, brume chaude, la tour de l'horloge | Personnages : le narrateur, seul au bord de la ruelle | Action/expressions : immobile, les bras serrés | Caméra : grue qui s'élève lentement en tournant | Lumière : brume orange, ciel violet | Effets : brume | Son : coups de l'horloge, vent", S2, 112, (c) => {
    const k = lisse(c.p);
    return E("heure", orb(tete(c, 1.8), [8, 15], [0.5, 1.5], [3.4, 17], k, 54, 0.45));
  }),
  // 13 — « Et je me suis rendu compte d'une chose : elle ne m'appelait jamais par mon prénom » : gros plan sur la bouche puis le visage
  PL("place", "s03p13", "Décor : fond de brume orange | Personnages : le narrateur en très gros plan, la bouche qui tremble, les yeux humides | Action/expressions : il comprend | Caméra : gros plan sur la bouche, recul lent qui découvre le visage | Lumière : chaude, contre-jour | Effets : vignette serrée | Son : souffle", S2, 121, (c) => {
    const k = lisse(c.p);
    return E("heure", V(devant(c, mel(1.9, 3.6, k), mel(2.25, 2.5, k), 0.1), tete(c, mel(2.2, 2.35, k)), mel(26, 32, k), mel(0.36, 0.42, k)), { fx: { vignette: 0.58 } });
  }),
  // 14 — « Elle disait toujours : mon petit » : il s'enfuit, l'horloge sonne toujours, grue sur la tour
  PL("place", "s03p14", "Décor : la place de nuit, l'horloge qui continue de sonner, ondes de lumière sur les pavés | Personnages : le narrateur qui s'enfuit vers le centre de la place | Action/expressions : course, peur | Caméra : derrière lui, travelling d'accompagnement qui s'élève et révèle la tour | Lumière : brume orange, cadran doré | Effets : onde de choc à chaque coup | Son : coups de l'horloge, pas précipités", S2, 137, (c) => {
    const k = lisse(c.p);
    const p = narP(c);
    const u: V3 = [Math.sin((144 * PI) / 180), 0, -Math.cos((144 * PI) / 180)];
    const d = mel(8, 14, k);
    return E("heure", V([p[0] + u[0] * d, mel(3.4, 8.5, k), p[2] + u[2] * d], mel3([p[0], 2.2, p[2]], [TOUR.p[0] * 0.7, 12, TOUR.p[2] * 0.7], k * 0.35), mel(52, 58, k), 0.45), { fx: { vignette: 0.5 } });
  }),

  // ================================================================== SCÈNE 11 — l'aube devant « notre maison » (à partir de « Le lendemain »)
  // 1 — « Le lendemain, j'ai laissé une lumière allumée dans notre maison » : la place au lever du jour, les panneaux au fond, le narrateur rejoint la maison
  PL("place", "s12p21", "Décor : la grande place au lever du soleil, pavés dorés, longues ombres, les dix panneaux visibles au fond, « notre maison » à gauche avec sa fenêtre allumée | Personnages : le narrateur qui marche vers la maison | Action/expressions : sérénité | Caméra : plan large, léger travelling avant | Lumière : soleil doux et bas, brume dorée, oiseaux | Effets : poussière lumineuse | Son : oiseaux, vent doux", S11, 131, (c) => {
    const k = lisse(c.p);
    return E("aube", V(mel3([-10, 3.7, 9], [-15, 3.9, 4.5], k), [-30, 4.2, -30], mel(60, 56, k), 0.44), { fx: { vignette: 0.28 } });
  }),
  // 2 — « Pour la première fois, je n'avais plus peur qu'elle soit vide » : le narrateur face à la maison, soleil dans le dos
  PL("place", "s12p22", "Décor : la façade de la maison éclairée par le soleil, fenêtre allumée, rideau, fleurs | Personnages : le narrateur de face, le soleil dans son dos | Action/expressions : apaisement, sourire à peine esquissé | Caméra : gros plan visage, travelling avant doux | Lumière : contre-jour doré, halo | Effets : poussière dorée | Son : oiseaux", S11, 141, (c) => {
    const k = lisse(c.p);
    return E("aube", V(devant(c, mel(6.0, 4.0, k), mel(2.9, 2.7, k), 0.4), tete(c, 2.4), mel(38, 30, k), 0.43), { fx: { vignette: 0.28 } });
  }),
  // 3 — « Et maintenant, j'aimerais vous poser une question » : par-dessus l'épaule, la fenêtre éclairée au loin
  PL("place", "s12p23", "Décor : la façade de « notre maison », la fenêtre éclairée et son rideau, le soleil sur les briques | Personnages : le narrateur de dos au premier plan | Action/expressions : il regarde la fenêtre | Caméra : par-dessus l'épaule, avance lente | Lumière : or du matin, ombres longues | Effets : poussière | Son : oiseaux", S11, 152, (c) => {
    const k = lisse(c.p);
    return E("aube", V(devant(c, mel(-5.6, -3.8, k), 3.4, -1.2), MAISON.L(MAISON.fenX, 3.6, 0), mel(46, 40, k), 0.43), { fx: { vignette: 0.28 } });
  }),
  // 4 — « si vous pouviez retrouver une seule personne que vous avez perdue » : le narrateur de profil, la maison dans le fond
  PL("place", "s12p24", "Décor : la place à l'aube, la maison dorée dans le fond, longues ombres | Personnages : le narrateur de profil, qui regarde la fenêtre | Action/expressions : le regard qui espère | Caméra : latérale, orbite lente | Lumière : or doux, brume | Effets : poussière | Son : vent léger", S11, 160, (c) => {
    const k = lisse(c.p);
    const p = narP(c);
    return E("aube", V([p[0] + mel(2.0, 3.6, k), 2.9, p[2] + mel(7.4, 6.0, k)], [p[0] - 0.8, 2.5, p[2]], 40, 0.43), { fx: { vignette: 0.28 } });
  }),
  // 5 — « mais que vous deviez abandonner un souvenir précieux » : la fenêtre, la silhouette translucide de la mère derrière le rideau
  PL("place", "s12p25", "Décor : la fenêtre éclairée, le rideau, les fleurs sur le rebord | Personnages : la silhouette translucide de la mère derrière le rideau (cardigan vert, tresse) | Action/expressions : elle apparaît, immobile, douce | Caméra : travelling avant lent sur la fenêtre | Lumière : lumière chaude dans la fenêtre, soleil sur la façade | Effets : halo, poussière dorée | Son : nappe douce, oiseaux", S11, 169, (c) => {
    const k = lisse(c.p);
    return E("aube", V(mel3(MAISON.L(-0.4, 3.9, 14), MAISON.L(-2.5, 3.7, 6.6), k), MAISON.L(MAISON.fenX, 3.3, 0), mel(42, 34, k), 0.43), { fx: { vignette: 0.3 } });
  }),
  // 6 — « un souvenir précieux » : la silhouette s'efface dans la lumière
  PL("place", "s12p26", "Décor : la fenêtre en gros plan, le rideau qui se soulève | Personnages : la mère, qui s'efface doucement | Action/expressions : elle disparaît derrière le rideau | Caméra : cadrage fixe très lent, légère dérive | Lumière : halo doré | Effets : poussière lumineuse | Son : souffle, nappe douce", S11, 177, (c) => {
    const k = lisse(c.p);
    return E("aube", V(mel3(MAISON.L(-2.2, 3.4, 6.2), MAISON.L(-2.9, 3.5, 5.0), k), MAISON.L(MAISON.fenX, 3.1, 0), 34, 0.43), { fx: { vignette: 0.3 } });
  }),
  // 7 — « est-ce que vous accepteriez ? » : le visage du narrateur, calme
  PL("place", "s12p27", "Décor : fond de façade dorée floue, halo du soleil | Personnages : le narrateur, sourire apaisé, yeux brillants | Action/expressions : il pose la question au spectateur | Caméra : gros plan, avance imperceptible | Lumière : contre-jour doré | Effets : poussière | Son : oiseaux lointains", S11, 181, (c) => {
    const k = lisse(c.p);
    return E("aube", V(devant(c, mel(4.6, 3.8, k), 2.7, 0.3), tete(c, 2.4), mel(32, 28, k), 0.43), { fx: { vignette: 0.3 } });
  }),
  // 8 — « Dites-moi votre réponse en commentaire » : travelling arrière, la ville entière, fondu au noir
  PL("place", "s12p28", "Décor : la maison, la place, les dix panneaux, puis toute la ville cubique au soleil levant | Personnages : le narrateur, de plus en plus petit devant sa maison | Action/expressions : immobile | Caméra : travelling arrière qui s'élève et révèle toute la ville | Lumière : soleil doré, brume | Effets : fondu au noir jusqu'à la fin de la vidéo | Son : oiseaux, vent, silence final", S11, 186, (c) => {
    const k = lisse(c.p);
    const t0 = ev(c)["place.noir0"];
    const noir = lisse(entre(c.T, t0, t0 + 3.2));
    const p = narP(c);
    return E("aube", V(mel3([p[0] + 7, 4.4, p[2] + 6], [70, 105, 85], k), mel3([p[0] - 3, 2.8, p[2]], [-6, 5, -4], k), mel(52, 58, k), 0.45), { br: ["#F2D2AE", 90, 520], fx: { vignette: 0.3, noir } });
  }),
];
void RY_NUIT_DOS;
void SIL_PROCHE;
void SIL_LOIN;
void entre;
