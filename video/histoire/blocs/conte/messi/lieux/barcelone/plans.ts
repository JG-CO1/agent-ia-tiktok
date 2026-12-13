/**
 * Plans du lieu « barcelone » (vidéo Messi, module SANS React) — scène 2 (indice 2), mots 0 → 212, toute la scène (109,6 → 182,0 s).
 * Identifiants s02pB01… (B = agent B). Le plan suivant (lieu « stade », scène 3) démarre au mot 0 de la scène 3.
 * B01 océan vu d'en haut, l'avion · B02 terrain d'entraînement au bord de la mer, « BARCELONE » · B03 entraîneurs sceptiques ·
 * B04 les semaines passent, calendrier, « DÉCEMBRE 2000 » · B05 le dirigeant arrive au bord du match de jeunes · B06 « 10 MIN », il repart, la famille s'inquiète ·
 * B07 il en a assez vu : slalom et but · B08 la réunion au restaurant · B09 la serviette, « 14 DÉCEMBRE 2000 » · B10 l'avion au couchant, « 13 ANS » ·
 * B11 arrivée à La Masia avec les valises · B12 la nuit, à la fenêtre (mal du pays) · B13 la progression · B14 le stade, « 16 OCTOBRE 2004 » ·
 * B15 le derby, « 82' », il attend sur la touche · B16 le pied sur la pelouse, grue jusqu'au plan très large (fondu).
 */
import { PL, fondu } from "../../../longue/contrat";
import type { PlanLongue } from "../../../longue/contrat";
import type { CtxGen } from "../../../../types";
import type { EtatConte } from "../../../lib";
import { entre, lisse, mel, mel3, orbite, viser, type Cam, type V3 } from "../../../cam";
import { ETAGE, FEN_X, MASIA, MASIA_D, PZ, SERV, SIEGES } from "./monde";
import { avionPos } from "./avion";

type Ev = Record<string, number>;
const evB = (c: CtxGen) => (c.data as { ev: Ev }).ev;
const S = 2;
const L = "barcelone";
const BRUME: Record<string, [string, number, number]> = {
  ocean: ["#BFDDF2", 320, 1500],
  oceanSoir: ["#E9A27A", 260, 1400],
  jour: ["#DCE8EE", 170, 950],
  decembre: ["#EBD5B4", 170, 950],
  nuit: ["#0A1328", 90, 520],
  salle: ["#2A1C14", 40, 90],
  stade: ["#0A1022", 220, 700],
};
type Opt = { vignette?: number; entree?: number; sortie?: number; teinte?: [string, number]; flash?: [string, number] };
function E(c: CtxGen, cam: Cam, amb: string, brume: [string, number, number], o: Opt = {}): EtatConte {
  const noir = fondu(c, o.entree ?? 0, o.sortie ?? 0);
  return {
    cam,
    brouillard: brume,
    ciel: brume[0],
    ambiance: amb,
    fx: { vignette: o.vignette ?? 0.3, ...(o.teinte ? { teinte: o.teinte } : {}), ...(noir > 0.001 ? { noir } : {}), ...(o.flash && o.flash[1] > 0.01 ? { flash: o.flash } : {}) },
  };
}
const acteur = (c: CtxGen, id: string, T = c.T) => (c.data as { acteur: (id: string, T: number) => { p: V3 } | null }).acteur(id, T);
const zp = MASIA[2] + MASIA_D / 2;

export const PLANS: PlanLongue[] = [
  // B01 · « La solution vient de l'autre côté de l'océan. »
  PL(L, "s02pB01", "Décor : l'océan Atlantique vu de très haut, facettes bleues, crêtes d'écume, nuages en blocs sous l'avion | Personnages : aucun (un avion de ligne en blocs, fuselage blanc, dérive bleue unie, sans inscription) | Action : l'avion traverse l'océan d'ouest en est | Caméra : travelling aérien qui accompagne l'avion en plongée puis le dépasse par le côté | Lumière : plein jour, ciel bleu | Effets : traînées de vapeur, ombre de l'avion sur la mer | Son : souffle des réacteurs, vent", S, 0, (c) => {
    const ev = evB(c);
    const p = avionPos(c.T, ev, false);
    const k = lisse(c.p);
    return E(c, viser([p[0] + mel(-46, -14, k), p[1] + mel(34, 14, k), p[2] + mel(30, 42, k)], [p[0] + mel(4, 10, k), p[1] - mel(6, 2, k), p[2]], mel(48, 42, k), 0.5, 0.42), "ocean:jour", BRUME.ocean, { entree: 0.4, vignette: 0.26 });
  }),
  // B02 · « Le jeune Lionel fait d'abord un essai de deux semaines avec le FC Barcelone. »
  PL(L, "s02pB02", "Décor : terrain d'entraînement au bord de la Méditerranée (pelouse rayée, cages, muret, petite tribune couverte bleue, palmiers, collines, plage, mer) | Personnages : le jeune Lionel (survêtement bleu nuit, nettement plus petit) qui conduit le ballon au milieu d'autres jeunes en chasubles orange et blanches | Action : l'essai de deux semaines ; deux jeunes le poursuivent sans le rattraper | Caméra : grue qui passe au-dessus de la tribune et descend vers le terrain, plan d'ensemble puis plan large | Lumière : après-midi ensoleillé | Effets : titre « BARCELONE » | Son : oiseaux, ballon frappé, crampons sur l'herbe", S, 8, (c) => {
    const k = lisse(c.p);
    const lm = acteur(c, "barcelone.essai.lm")?.p ?? [0, 0, 0];
    return E(c, viser(mel3([24, 40, 112], [4, 8.5, 30], k), mel3([-14, 2, -4], [lm[0] + 2, 1.4, lm[2]], k), mel(48, 42, k), 0.5, mel(0.5, 0.52, k)), "terrain:essai:jour:titre", BRUME.jour, { vignette: 0.24 });
  }),
  // B03 · « Le club l'apprécie, mais certains entraîneurs ne sont pas convaincus. »
  PL(L, "s02pB03", "Décor : la touche du terrain d'entraînement, muret blanc, banc de l'allée, plage et Méditerranée derrière | Personnages : trois entraîneurs-silhouettes en survêtement sombre, bras croisés, l'un la main au menton, l'autre qui fait « non » de la tête | Action : ils regardent le jeune Lionel jouer, pas convaincus | Caméra : travelling latéral lent devant eux, plan moyen en pied | Lumière : après-midi, soleil de côté | Effets : aucun | Son : ballon au loin, vent marin", S, 22, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-13, 3.8, -25.5], [-5, 3.4, -27.2], k), mel3([-1.5, 2.4, -40], [0.2, 2.3, -40], k), 40, 0.5, 0.47), "terrain:essai:jour", BRUME.jour, { vignette: 0.28 });
  }),
  // B04 · « Les semaines passent. En décembre, la famille demande une réponse. »
  PL(L, "s02pB04", "Décor : le terrain d'entraînement, jours et nuits qui défilent (ciel et lumière qui changent), puis la lumière froide de décembre | Personnages : le jeune Lionel qui jongle seul ; son père qui attend au bord du terrain, puis s'approche, mains sur les hanches | Action : les semaines passent ; la famille attend une réponse | Caméra : orbite lente autour de l'enfant qui jongle | Lumière : alternance jour / nuit accélérée | Effets : pages de calendrier (sans texte) qui s'envolent, titre « DÉCEMBRE 2000 » | Son : tic-tac, pages, ballon jonglé", S, 32, (c) => {
    const k = lisse(c.p);
    const centre: V3 = [-6, 0, -18];
    return E(c, viser(orbite(centre, mel(15, 12.5, k), mel(0.6, 0.0, k), mel(4.4, 3.6, k)), [centre[0], 1.25, centre[2]], 44, 0.5, 0.5), "terrain:essai:semaines", BRUME.jour, { vignette: 0.32 });
  }),
  // B05 · « Le directeur du football du club, Carles Rexach, vient alors le voir jouer un match de jeunes. »
  PL(L, "s02pB05", "Décor : l'allée derrière le muret du terrain, un match de jeunes en cours (bleu nuit contre blanc et vert), palmiers, lumière basse d'hiver | Personnages : un dirigeant-silhouette générique (costume gris, manteau brun, jamais ressemblant) qui arrive par l'allée, s'arrête, bras croisés ; le jeune Lionel qui joue derrière lui | Action : il vient voir le jeune jouer | Caméra : travelling d'accompagnement le long de l'allée, puis glissement en trois-quarts face quand il s'arrête | Lumière : soleil bas de décembre, ombres longues | Effets : aucun | Son : pas sur le gravier, match de jeunes, sifflet lointain", S, 42, (c) => {
    const ev = evB(c);
    const d = acteur(c, "barcelone.match.dir")?.p ?? [9, 0, -48];
    const k = lisse(entre(c.T, ev.bcn_rexach + 0.2, ev.bcn_dix));
    return E(c, viser([mel(d[0] - 9, 1.5, k), mel(3.6, 3.2, k), mel(-57, -59.5, k)], [mel(d[0] - 3, 8, k), 2.3, mel(-46, -46.5, k)], mel(42, 38, k), 0.5, 0.47), "terrain:match:decembre", BRUME.decembre, { vignette: 0.3 });
  }),
  // B06 · « Au bout de dix minutes, il s'en va. La famille s'inquiète. »
  PL(L, "s02pB06", "Décor : le banc de l'allée, le muret, le match de jeunes à gauche | Personnages : le père et la mère du jeune Lionel assis sur le banc, de profil, qui suivent des yeux le dirigeant ; le dirigeant qui tourne les talons et s'éloigne | Action : au bout de « 10 MIN », il repart ; la famille s'inquiète | Caméra : travelling latéral lent à hauteur des parents, profondeur vers le dirigeant qui s'éloigne | Lumière : soleil bas, ombres longues | Effets : chronomètre stylisé « 10 MIN » (aiguille qui balaie un sixième du cadran) | Son : tic-tac, pas qui s'éloignent, murmure du match", S, 59, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-25, 4.2, -44.4], [-21.5, 3.8, -44.6], k), mel3([-1.5, 1.5, -49.4], [1.5, 1.5, -49.4], k), 38, 0.5, 0.46), "terrain:match:decembre:chrono", BRUME.decembre, { vignette: 0.34 });
  }),
  // B07 · « En réalité, il en a déjà assez vu. »
  PL(L, "s02pB07", "Décor : le terrain d'entraînement en hiver, cages avec filet | Personnages : le jeune Lionel (bleu nuit) qui élimine deux défenseurs (blanc et vert) et marque ; le gardien plonge du mauvais côté | Action : il en a déjà assez vu : le talent saute aux yeux | Caméra : travelling latéral rasant qui suit la course jusqu'au but | Lumière : soleil bas, contre-jour doré | Effets : le filet qui ondule | Son : crampons, frappe, filet", S, 70, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([24, 2.6, 7.5], [40, 2.5, 8.0], k), mel3([31, 1.3, -6], [52, 1.7, -3], k), mel(46, 42, k), 0.5, 0.5), "terrain:match:decembre", BRUME.decembre, { vignette: 0.3 });
  }),
  // B08 · « Lors de la réunion qui suit, faute d'avoir autre chose sous la main… »
  PL(L, "s02pB08", "Décor : salle de restaurant chaleureuse (carrelage terre cuite, lambris, poutres, suspensions), grande baie sur la mer au crépuscule, table ronde nappée | Personnages : le dirigeant-silhouette face à nous, le père de dos, deux intermédiaires-silhouettes, assis | Action : la réunion qui suit le match | Caméra : lent travelling avant vers la table, plan d'ensemble puis plan moyen | Lumière : lampes chaudes, bougie | Effets : aucun | Son : salle de restaurant feutrée, couverts", S, 78, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([10, 6.2, 14], [6.5, 5.2, 9.0], k), [0.2, 2.4, -0.6], mel(44, 40, k), 0.5, 0.5), "salle", BRUME.salle, { vignette: 0.4 });
  }),
  // B09 · « … il rédige l'engagement sur une serviette en papier, datée du 14 décembre 2000. »
  PL(L, "s02pB09", "Décor : la nappe blanche, une serviette en papier gaufrée | Personnages : la main du dirigeant (manche de costume) qui écrit au stylo | Action : des lignes illisibles, puis la date « 14 DÉCEMBRE 2000 », seul texte lisible | Caméra : plongée en gros plan sur la serviette, légère rotation et approche | Lumière : chaude, bougie | Effets : l'encre qui apparaît sous la pointe | Son : stylo sur le papier", S, 91, (c) => {
    const k = lisse(c.p);
    const a = SIEGES[0][0];
    const d: V3 = [Math.sin(a), 0, Math.cos(a)];
    const r = mel(1.35, 1.1, k);
    const pos: V3 = [SERV[0] + d[0] * r + Math.cos(a) * mel(0.25, -0.1, k), SERV[1] + mel(3.0, 2.5, k), SERV[2] + d[2] * r - Math.sin(a) * mel(0.25, -0.1, k)];
    return E(c, viser(pos, [SERV[0] - d[0] * 0.05, SERV[1], SERV[2] - d[2] * 0.05], mel(36, 33, k), 0.5, 0.5), "salle:serviette:main", BRUME.salle, { vignette: 0.42 });
  }),
  // B10 · « À treize ans, Lionel Messi traverse l'Atlantique avec sa famille pour s'installer en Espagne. »
  PL(L, "s02pB10", "Décor : l'océan au coucher du soleil, nuages dorés, la côte espagnole qui approche | Personnages : aucun (l'avion de ligne en blocs) | Action : la famille traverse l'Atlantique pour s'installer en Espagne | Caméra : travelling arrière-latéral qui suit l'avion vers le soleil et la côte | Lumière : couchant orangé, reflet doré sur la mer | Effets : titre « 13 ANS » | Son : réacteurs, vent", S, 104, (c) => {
    const ev = evB(c);
    const p = avionPos(c.T, ev, true);
    const k = lisse(c.p);
    return E(c, viser([p[0] + mel(-54, -40, k), p[1] + mel(14, 9, k), p[2] + mel(38, 28, k)], [p[0] + 34, p[1] - 6, p[2] - 4], mel(46, 42, k), 0.5, 0.48), "ocean:soir", BRUME.oceanSoir, { vignette: 0.3, teinte: ["#FFB070", 0.08] });
  }),
  // B11 · « Barcelone prend en charge ses frais médicaux, et il entre à La Masia, le centre de formation du club. »
  PL(L, "s02pB11", "Décor : La Masia, vieille ferme en pierre générique (aucun nom), toit de tuiles, volets verts, cyprès, cour, chemin de terre | Personnages : le jeune Lionel, un ballon sous le bras, suivi de son père et de sa mère qui portent les valises ; il s'arrête, regarde la maison, puis entre | Action : il entre à La Masia, le centre de formation | Caméra : travelling qui suit la famille de dos puis découvre la façade | Lumière : matin clair | Effets : aucun | Son : pas sur le gravier, roulettes de valises, oiseaux", S, 118, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-86, 5.4, 94], [-99, 5.6, 88.5], k), mel3([-102, 2.4, 75], [-111, 4.2, 67], k), mel(46, 44, k), 0.5, 0.5), "terrain:masia:jour", BRUME.jour, { vignette: 0.28 });
  }),
  // B12 · « Le début n'est pas facile : loin de l'Argentine, il a souvent le mal du pays. »
  PL(L, "s02pB12", "Décor : La Masia la nuit, une seule fenêtre allumée à l'étage, la lune au-dessus du toit, étoiles | Personnages : le jeune Lionel à la fenêtre, mains sur l'appui, le regard levé, triste ; une petite photo de famille floue sur l'appui, le ballon au pied du lit | Action : le mal du pays | Caméra : lente approche en contre-plongée vers la fenêtre | Lumière : nuit bleue, lampe de chevet chaude | Effets : halo de la fenêtre | Son : grillons, vent léger, horloge lointaine", S, 137, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([FEN_X - 12, 2.6, zp + 15], [FEN_X - 4.5, 4.4, zp + 8.5], k), [FEN_X - 0.2, ETAGE + 1.9, zp - 0.5], mel(38, 30, k), 0.5, 0.5), "terrain:nuit:nuit", BRUME.nuit, { vignette: 0.45, teinte: ["#5A7AC8", 0.08] });
  }),
  // B13 · « Mais sur le terrain, il progresse très vite, et il gravit une à une les catégories de jeunes. »
  PL(L, "s02pB13", "Décor : le terrain d'entraînement en plein soleil | Personnages : le jeune Lionel (bleu nuit) qui grandit à vue d'œil en courant, balle au pied ; trois paires d'adversaires de catégories successives (rouge, vert, blanc), de plus en plus grands, éliminées l'une après l'autre | Action : il gravit une à une les catégories de jeunes | Caméra : travelling latéral rasant à la vitesse du joueur | Lumière : grand soleil | Effets : aucun | Son : crampons, touches de balle, souffle", S, 153, (c) => {
    const lm = acteur(c, "barcelone.prog.lm")?.p ?? [0, 0, 0];
    const k = lisse(c.p);
    return E(c, viser([lm[0] - 4, mel(3.0, 3.4, k), 17], [lm[0] + 3.5, 1.4, -3], 42, 0.5, 0.52), "terrain:prog:jour", BRUME.jour, { vignette: 0.26 });
  }),
  // B14 · « Le 16 octobre 2004, à dix-sept ans, il fait ses débuts officiels en équipe première… »
  PL(L, "s02pB14", "Décor : grand stade générique de nuit, trois anneaux de gradins bleus et grenat (aplats unis, aucune inscription), toit sombre, projecteurs, écran géant « 16 OCTOBRE 2004 », foule | Personnages : deux équipes en jeu (bleu / grenat contre blanc et bleu), silhouettes génériques | Action : le grand soir des débuts en équipe première | Caméra : grue qui plonge par-dessus le toit vers la pelouse, plan d'ensemble | Lumière : projecteurs blancs, faisceaux dans la brume | Effets : titre « 16 OCTOBRE 2004 », flashs | Son : foule du stade, rumeur, sifflet", S, 171, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([150, 112, -96], [92, 34, -54], k), mel3([-30, 6, 4], [-4, 2, 0], k), mel(54, 50, k), 0.5, 0.48), "stade", BRUME.stade, { vignette: 0.34 });
  }),
  // B15 · « … lors du derby contre l'Espanyol. Il entre à huit minutes de la fin. »
  PL(L, "s02pB15", "Décor : la pelouse du stade la nuit, bancs de touche, tribunes floues | Personnages : les joueurs du derby (bleu / grenat contre blanc et bleu) ; sur la touche, le jeune Lionel (bleu / grenat, plus petit) qui sautille, prêt à entrer, à côté du quatrième arbitre ; le joueur remplacé qui sort | Action : il entre à huit minutes de la fin | Caméra : plan moyen-large sur l'action puis panoramique vers la touche | Lumière : projecteurs | Effets : tableau stylisé « 82' » | Son : foule qui gronde, ballon frappé, coup de sifflet", S, 186, (c) => {
    const ev = evB(c);
    const k = lisse(c.p);
    const kb = lisse(entre(c.T, ev.bcn_82 - 0.5, ev.bcn_82 + 1.3));
    return E(c, viser(mel3([-14, 10, 22], [-4, 3.8, -29], kb * 0.9 + k * 0.1), mel3([-4, 1.2, -6], [1.2, 1.9, -PZ - 3], kb), mel(46, 40, kb), 0.5, 0.52), "stade", BRUME.stade, { vignette: 0.32 });
  }),
  // B16 · « Le petit garçon de Rosario vient de poser le pied dans le football professionnel. »
  PL(L, "s02pB16", "Décor : la ligne de touche blanche, la pelouse, puis tout le stade illuminé | Personnages : le jeune Lionel ; ses chaussures qui franchissent la ligne, le ballon qui roule jusqu'à lui ; il s'élance sur la pelouse | Action : il pose le pied dans le football professionnel | Caméra : au ras de la pelouse sur les chaussures, puis grue qui s'élève et recule jusqu'au plan très large du stade | Lumière : projecteurs, foule debout | Effets : flashs, fondu au noir | Son : clameur qui monte, puis s'éteint dans le fondu", S, 199, (c) => {
    const ev = evB(c);
    const kb = lisse(entre(c.T, ev.bcn_pose + 0.2, ev.bcn_fin - 0.4));
    const ka = lisse(entre(c.T, ev.bcn_pied, ev.bcn_pose + 0.4));
    const lm = acteur(c, "barcelone.stade.lm")?.p ?? [1.2, 0, -PZ - 3];
    const a = viser([lm[0] + mel(4.6, 3.6, ka), mel(0.6, 0.8, ka), lm[2] + mel(4.2, 3.4, ka)], [lm[0], mel(1.1, 1.3, ka), lm[2] - 0.2], 44, 0.5, 0.5);
    const b = viser([14, 60, -96], [0, 2, -8], 56, 0.5, 0.5);
    return E(c, { pos: mel3(a.pos, b.pos, kb), look: mel3(a.look, b.look, kb), fov: mel(a.fov, b.fov, kb) }, "stade", BRUME.stade, { vignette: 0.34, sortie: 1.6 });
  }),
];
