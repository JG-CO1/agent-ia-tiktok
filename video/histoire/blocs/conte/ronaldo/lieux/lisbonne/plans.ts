/**
 * Plans du lieu « lisbonne » (vidéo Ronaldo, module SANS React) — scène 2 (indice 2), mots 0 → 145 (111,2 → 161,0 s). Identifiants s02pB01…
 * Le plan suivant (agent C) démarre au mot 146 de la scène 2.
 * B01 Lisbonne vue du ciel, le tram, le pont rouge, descente vers le centre d'entraînement · B02 la nuit, à la fenêtre du dortoir ·
 * B03 slalom entre les plots · B04 frappes répétées, lumière dorée · B05 le grand stade vert de nuit, « 14 AOÛT 2002 », « 17 ANS » ·
 * B06 il entre sur la pelouse · B07 le match, « LIGUE DES CHAMPIONS — 3E TOUR DE QUALIFICATION » · B08 « 0 – 0 », coup de sifflet final ·
 * B09 la porte de lumière · B10 les projecteurs se rallument un à un · B11 les dribbles au ralenti, les rouges impressionnés ·
 * B12 le couloir : l'entraîneur-silhouette, le joueur qui le désigne, la valise qui se ferme.
 * Chaque plan a un mouvement de caméra visible ; sujets et textes au-dessus de la zone des sous-titres.
 */
import { PL, fondu } from "../../../longue/contrat";
import type { PlanLongue } from "../../../longue/contrat";
import type { CtxGen } from "../../../../types";
import type { DonneesConte, EtatConte } from "../../../lib";
import { entre, lisse, mel, mel3, orbite, viser, type Cam, type V3 } from "../../../cam";
import { PORTE, tps } from "./histoire";
import { BANC_H, BANC_X, BANC_Z } from "./monde";
import { ECRANS } from "./briques";

const L = "lisbonne";
const S = 2;
const D = (c: CtxGen) => c.data as DonneesConte;
const T = (c: CtxGen) => tps(D(c).mot);
const pos = (c: CtxGen, id: string, dt = 0): V3 => {
  const a = D(c).acteur(`lisbonne.${id}`, c.T + dt);
  return a ? a.p : [0, 0, 0];
};
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const BRUME: Record<string, [string, number, number]> = {
  jour: ["#CFE0EA", 300, 1600],
  or: ["#E8C49A", 260, 1400],
  chambre: ["#0A1226", 300, 1300],
  stade: ["#06101A", 180, 620],
  couloir: ["#16181C", 40, 140],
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
const flashA = (c: CtxGen, T0: number, dur: number, max: number, couleur = "#FFFFFF"): [string, number] => [couleur, c.T < T0 ? 0 : Math.max(0, 1 - (c.T - T0) / dur) * max];

export const PLANS: PlanLongue[] = [
  // B01 · « Ronaldo arrive à Lisbonne, au centre de formation du Sporting… »
  PL(L, "s02pB01", "Décor : Lisbonne low-poly vue du ciel — collines aux maisons blanches, ocre et pastel à TOITS ORANGE, rue en pente où montent deux trams jaunes génériques sans inscription, l'estuaire bleu et un grand pont suspendu générique ROUGE au loin ; puis le centre d'entraînement moderne (terrains rayés, bâtiment blanc à liseré vert, pins parasols) | Personnages : de jeunes joueurs minuscules sur le terrain | Action : l'arrivée dans la grande ville | Caméra : vol aérien qui longe le tram puis plonge vers le centre d'entraînement | Lumière : plein jour, ciel bleu | Effets : reflets sur l'estuaire | Son : ville, cloche et roulement du tram, mouettes, vent", S, 0, (c) => {
    const k = lisse(c.p);
    const kc = lisse(entre(c.p, 0.15, 1));
    return E(c, viser(add(mel3([250, 74, 30], [46, 20, 58], k), [0, 22 * Math.sin(Math.PI * k), 0]), mel3([140, 6, -78], [-10, 1, -6], kc), mel(50, 44, k), 0.5, 0.5), "ville:jour", BRUME.jour, { vignette: 0.22 });
  }),
  // B02 · « La nuit, seul au dortoir, loin de sa famille… »
  PL(L, "s02pB02", "Décor : la chambre du dortoir la nuit (lit à couverture verte, bureau, valise, ballon au pied du lit, lampe de chevet), grande fenêtre sur l'estuaire, la lune et son reflet sur l'eau, les lumières du pont au loin | Personnages : le jeune Cristiano (maillot vert uni, short blanc, plus petit qu'un adulte) seul à la fenêtre, mains sur l'appui | Action : il regarde la lune, loin de Madère | Caméra : lente avancée depuis le fond de la chambre, plan d'ensemble puis plan moyen de dos | Lumière : nuit bleue, lune froide, lampe chaude | Effets : reflet scintillant de la lune | Son : nuit calme, clapotis lointain, horloge", S, 13, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-1.8, 3.7, 4.7], [-0.6, 3.1, 1.6], k), mel3([0.2, 2.6, -6], [0.1, 2.8, -9], k), mel(62, 54, k), 0.5, 0.5), "chambre", BRUME.chambre, { vignette: 0.42, teinte: ["#5A78C8", 0.08] });
  }),
  // B03 · « À l'entraînement, il progresse plus vite que les autres… »
  PL(L, "s02pB03", "Décor : le terrain d'entraînement, une ligne de plots orange, échelle de rythme jaune, piquets, bâtiment blanc et pins au fond | Personnages : le jeune Cristiano (vert) slalome balle au pied entre les plots ; des coéquipiers en vert et en chasubles orange attendent leur tour ; deux éducateurs bras croisés | Action : slalom rapide, il distance tout le monde | Caméra : travelling latéral qui accompagne sa course | Lumière : matin clair | Effets : aucun | Son : touches de balle, crampons, sifflet bref d'éducateur, oiseaux", S, 24, (c) => {
    const k = lisse(c.p);
    const m = pos(c, "ent.cr");
    const x = Math.max(-40, Math.min(4, m[0]));
    return E(c, viser([x - mel(5, 2, k), 3.4, -10 + 15.5], [x + 1.5, 1.3, -10], 42, 0.5, 0.5), "ville:jour", BRUME.jour, { vignette: 0.24 });
  }),
  // B04 · « Il reste après les séances, frappe encore et encore… »
  PL(L, "s02pB04", "Décor : le terrain d'entraînement en fin d'après-midi, trois ballons alignés devant le but, filet blanc | Personnages : le jeune Cristiano (vert) frappe les trois ballons l'un après l'autre ; un gardien générique (gris) plonge à chaque fois | Action : frappes répétées, le filet se gonfle trois fois | Caméra : glissement latéral derrière le tireur vers le but | Lumière : soleil doré bas, ciel orangé | Effets : halo du soleil, filet qui ondule | Son : frappes sèches, filet, souffle", S, 32, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([20.5, 3.4, -9.5], [23.5, 2.9, -5.5], k), mel3([38, 2.0, -1.5], [41, 2.0, 0.5], k), mel(46, 40, k), 0.5, 0.5), "ville:or", BRUME.or, { vignette: 0.3, teinte: ["#FFB060", 0.06] });
  }),
  // B05 · « Le 14 août 2002, à dix-sept ans… »
  PL(L, "s02pB05", "Décor : le grand stade vert générique de nuit vu du ciel (tribunes vertes unies, balcon crème, AUCUN lettrage), pelouse rayée sous les projecteurs | Personnages : les joueurs minuscules à l'échauffement | Action : le grand soir arrive | Caméra : grue aérienne qui tourne et descend vers le stade | Lumière : nuit, projecteurs blancs verdâtres | Effets : flashs dans les tribunes, cartons « 14 AOÛT 2002 » puis « 17 ANS » | Son : rumeur de stade, foule", S, 43, (c) => {
    const k = lisse(c.p);
    return E(c, viser(orbite([0, 0, 0], mel(170, 120, k), mel(0.85, 0.45, k), mel(96, 58, k)), [0, mel(-6, 2, k), 0], 46, 0.5, 0.58), "stade", BRUME.stade, { vignette: 0.3 });
  }),
  // B06 · « … Cristiano entre sur la pelouse pour ses débuts officiels… »
  PL(L, "s02pB06", "Décor : la touche du grand stade vert, bancs de touche, panneaux unis verts et crème, tribunes pleines | Personnages : le jeune Cristiano (vert, short blanc) sautille sur la touche puis s'élance sur la pelouse ; coéquipiers verts et adversaires bleu nuit unis | Action : son entrée pour ses débuts officiels | Caméra : travelling bas qui suit sa course depuis la touche | Lumière : projecteurs | Effets : flashs, foule qui se lève | Son : sifflet bref, crampons, rugissement de la foule", S, 51, (c) => {
    const k = lisse(c.p);
    const m = pos(c, "st.cr");
    return E(c, viser(mel3([-12, 3.2, 35.5], [1, 3.8, 22], k), add(m, [1.0, 1.4, 0]), mel(42, 46, k), 0.5, 0.5), "stade", BRUME.stade);
  }),
  // B07 · « … un match de qualification pour la Ligue des champions. »
  PL(L, "s02pB07", "Décor : la pelouse rayée, le grand stade vert de nuit | Personnages : le jeune Cristiano conduit le ballon au milieu des adversaires bleu nuit (maillots unis, short noir), puis passe à un coéquipier ; l'arbitre en noir suit | Action : le match | Caméra : plan large surélevé qui accompagne l'action latéralement | Lumière : projecteurs | Effets : carton « LIGUE DES CHAMPIONS — 3E TOUR DE QUALIFICATION » | Son : foule, touches de balle, appels lointains sans paroles", S, 61, (c) => {
    const k = lisse(c.p);
    const m = pos(c, "st.cr");
    const x = Math.min(26, m[0]);
    return E(c, viser([x - mel(10, 4, k), 10, m[2] + 27], [x + 2, 1.0, m[2] - 1], 46, 0.5, 0.56), "stade", BRUME.stade);
  }),
  // B08 · « Le score reste de zéro à zéro… »
  PL(L, "s02pB08", "Décor : l'écran géant au-dessus des tribunes affiche « 0 – 0 », puis la pelouse | Personnages : l'arbitre (tenue noire unie) siffle la fin, bras levé ; les joueurs s'arrêtent, mains sur les hanches ; le jeune Cristiano reprend son souffle | Action : coup de sifflet final | Caméra : panoramique qui descend de l'écran géant vers l'arbitre et les joueurs | Lumière : projecteurs | Effets : écran lumineux | Son : rumeur, coup de sifflet final (trois coups), applaudissements polis", S, 77, (c) => {
    const t = T(c);
    const k = lisse(entre(c.T, t.zero - 0.9, t.zero + 0.2));
    const ec = ECRANS[0].p;
    return E(c, viser(mel3([22, 9, 18], [-15, 6.5, 19], k), mel3([ec[0], ec[1] - 3, ec[2]], [7, 1.6, 2.5], k), mel(30, 46, k), 0.5, 0.5), "stade", BRUME.stade);
  }),
  // B09 · « Mais le jeune homme vient de franchir une porte : il est professionnel. »
  PL(L, "s02pB09", "Décor : le stade s'assombrit, seule la bouche du tunnel brille d'une lumière blanche et dorée | Personnages : le jeune Cristiano, de dos, marche vers la porte de lumière et s'y fond | Action : il franchit symboliquement la porte du monde professionnel | Caméra : lente avancée dans son dos, plan large puis plan moyen | Lumière : projecteurs qui baissent, porte éclatante | Effets : poussière lumineuse, halo | Son : la foule s'éloigne, nappe douce, souffle", S, 86, (c) => {
    const k = lisse(c.p);
    const m = pos(c, "st.cr");
    const cible: V3 = [0, 2.6, PORTE[2]];
    const cz = Math.max(m[2] + 8, PORTE[2] + 9);
    return E(c, viser([mel(3.5, 1.2, k), mel(4.0, 3.2, k), mel(m[2] + 13, cz, k)], mel3(add(m, [0, 1.8, 0]), cible, k), mel(48, 40, k), 0.5, 0.5), "stade", BRUME.stade, { vignette: 0.45, flash: flashA(c, T(c).puis - 0.5, 0.45, 0.35, "#FFF4DC") });
  }),
  // B10 · « Puis vient la soirée qui va tout changer… »
  PL(L, "s02pB10", "Décor : le grand stade vert dans le noir ; les projecteurs se rallument un à un, avec un claquement ; la pelouse réapparaît | Personnages : les deux équipes en place, vert contre ROUGE uni (générique, sans inscription) | Action : la soirée qui change tout commence | Caméra : contre-plongée sur les projecteurs, puis grue qui recule et s'élève pour découvrir la pelouse | Lumière : du noir à la pleine lumière | Effets : éclats des projecteurs | Son : claquements électriques successifs, rumeur qui monte", S, 96, (c) => {
    const k = lisse(entre(c.p, 0.35, 1));
    return E(c, viser(mel3([0, 3.0, 18], [-34, 24, 60], k), mel3([0, 30, -83], [2, 1, 2], k), mel(56, 48, k), 0.5, 0.5), "stade", BRUME.stade, { vignette: 0.34, entree: 0.25 });
  }),
  // B11 · « … face à Manchester United. Ronaldo éblouit… ses dribbles… »
  PL(L, "s02pB11", "Décor : la pelouse sous les projecteurs, tribunes debout | Personnages : le jeune Cristiano (vert) dribble au RALENTI trois défenseurs génériques en rouge uni qui se jettent et le manquent ; puis tous les joueurs rouges se retournent vers lui, bras ouverts, impressionnés (aucune parole) | Action : la démonstration technique | Caméra : travelling latéral bas au rythme du ralenti, puis recul qui découvre les rouges bras ouverts | Lumière : projecteurs, teinte froide du ralenti | Effets : flashs, foule bras levés | Son : souffle du ralenti, touches de balle étouffées, crescendo de la foule", S, 111, (c) => {
    const t = T(c);
    const k = lisse(c.p);
    const m = pos(c, "st.cr");
    const r = lisse(entre(c.T, t.meme - 0.4, t.meme + 1.2));
    const suivi: V3 = [m[0] - mel(4, 1, k), 3.0, m[2] + 12.5];
    return E(c, viser(mel3(suivi, [6, 7.5, 31], r), mel3(add(m, [2.0, 1.3, -0.5]), [10, 1.4, 4], r), mel(40, 50, r), 0.5, 0.5), "stade", BRUME.stade, { vignette: mel(0.42, 0.3, r), teinte: ["#8FB8FF", 0.08 * (1 - r)] });
  }),
  // B12 · « Plusieurs joueurs de Manchester demandent à leur entraîneur de le recruter… »
  PL(L, "s02pB12", "Décor : le couloir sous la tribune après le match (béton, néons, soubassement vert, casiers verts, bancs), porte lumineuse au bout | Personnages : quatre joueurs en rouge uni parlent à leur entraîneur (silhouette générique en long manteau sombre, vue de dos et de loin, JAMAIS ressemblante) ; l'un désigne du bras le jeune Cristiano (vert) qui, au fond, ferme sa valise sur le banc | Action : ils veulent le recruter ; la valise se ferme d'un coup sec | Caméra : travelling avant au-dessus du groupe, qui longe le couloir jusqu'à la valise | Lumière : néons froids, porte chaude | Effets : aucun | Son : couloir, pas, porte de vestiaire, fermeture de la valise (clac)", S, 128, (c) => {
    const k0 = lisse(entre(c.p, 0, 0.42));
    const k = lisse(entre(c.p, 0.42, 0.68));
    const kf = lisse(entre(c.p, 0.68, 1));
    const v: V3 = [BANC_X, BANC_H + 0.4, BANC_Z];
    const p1 = mel3([-15.5, 4.7, 3.7], [-11.5, 4.5, 3.5], k0);
    const p2 = mel3([3.4, 3.4, 2.0], [4.4, 3.1, 1.2], kf);
    return E(c, viser(mel3(p1, p2, k), mel3([-3, 2.0, -0.8], v, k), mel(54, 44, k), 0.5, 0.5), "couloir", BRUME.couloir, { vignette: 0.36 });
  }),
];
