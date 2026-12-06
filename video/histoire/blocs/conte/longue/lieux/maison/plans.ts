/**
 * Plans de caméra du lieu « maison » — scène indice 9 : « Règle n°9 : ne jamais laisser une lumière allumée dans une maison vide » (module SANS React).
 * 14 plans calés sur les mots : rue abandonnée (grue descendante), maison éclairée, le gardien, la lampe vue de la rue, les silhouettes derrière les rideaux,
 * travelling arrière, narrateur, plan subjectif, entrée lente, tasse / assiettes / calendrier, la lettre, la lecture, descente sur la lettre.
 * Éclairage : bleu nuit dans la rue, de plus en plus chaud et mélancolique à l'intérieur (ev maison.fin) ; sujet toujours au-dessus des 20 % du bas (sous-titres).
 */
import { PL, fondu } from "../../contrat";
import { D, entre, lisse, mel, mel3, orb, pos, plus, secousse, rel } from "../../../cam";
import type { CtxGen } from "../../../../types";
import { ASSIETTE_A, ASSIETTE_B, CALENDRIER, FEN_CUI, LAMPE, LETTRE, TASSE, mixHex, vis, type V3 } from "./repere";

const S = 9;
const RUE_B = "#1B2458";
const INT_B = "#2A180C";

const ev = (c: CtxGen) => D(c).ev;
const tete = (c: CtxGen, id: string, h = 2.6): V3 => {
  const p = pos(c, id);
  return [p[0], h, p[2]];
};
/** Brouillard de la rue → de l'intérieur selon la position x de la caméra. */
const brouillard = (x: number): [string, number, number] => {
  const k = lisse(entre(x, -10, -14));
  return [mixHex(RUE_B, INT_B, k), mel(28, 20, k), mel(190, 70, k)];
};

export const PLANS = [
  // 1 — la rue abandonnée de nuit : grue qui descend vers le milieu de la chaussée
  PL("maison", "s10p1", "Décor : rue abandonnée de nuit, volets clos, herbes dans les fissures, lampadaires éteints, maisons noires, une seule maison aux fenêtres dorées au loin | Personnages : le narrateur et le gardien, minuscules, au milieu de la chaussée | Action/expressions : immobiles | Caméra : grue descendante, très large, qui glisse vers la rue | Lumière : bleu nuit, brume au ras du sol, lune voilée | Effets : fondu d'entrée, vignette | Son : vent de nuit, silence de la ville", S, 0, (c) => {
    const k = lisse(c.p);
    return {
      cam: vis(mel3([7, 30, 128], [3.4, 6.6, 92], k), mel3([-9, 6, 12], [-10, 4.2, 8], k), mel(54, 50, k), 0.5, 0.4),
      brouillard: ["#1B2458", 42, 215],
      ciel: "#0A0E2A",
      fx: { vignette: 0.42, noir: fondu(c, 0.9, 0) },
    };
  }),
  // 2 — « Si une lumière restait allumée » : on glisse derrière un lampadaire éteint vers la maison dorée
  PL("maison", "s10p2", "Décor : lampadaire éteint au premier plan, la rue file vers la maison familiale dont les deux fenêtres brillent | Personnages : aucun | Action/expressions : — | Caméra : travelling avant bas, le lampadaire passe en avant-plan sombre | Lumière : halos dorés des fenêtres, faisceau qui traverse la brume, flaque chaude sur le trottoir | Effets : brume, poussière | Son : vent, léger bourdonnement", S, 14, (c) => {
    const k = lisse(c.p);
    return {
      cam: vis(mel3([6.2, 2.6, 80], [3.6, 3.7, 38], k), mel3([-11.5, 3.6, -3], [-12, 4.2, -4], k), mel(46, 44, k), 0.4, 0.46),
      brouillard: brouillard(6),
      ciel: "#0A0E2A",
      fx: { vignette: 0.45 },
    };
  }),
  // 3 — « J'ai demandé au gardien pourquoi » : par-dessus l'épaule du narrateur
  PL("maison", "s10p3", "Décor : la rue, au loin la maison éclairée | Personnages : le gardien (veste, casquette, trousseau de clés, lanterne) face au narrateur, vu de dos | Action/expressions : le narrateur interroge, le gardien le regarde en silence | Caméra : par-dessus l'épaule, orbite lente | Lumière : lanterne du gardien, halo dans la brume | Effets : brume | Son : trousseau de clés, vent", S, 29, (c) => {
    const k = lisse(c.p);
    const g = pos(c, "maison.gardien");
    const n = pos(c, "maison.nar");
    return {
      cam: vis([mel(2.6, 0.9, k), 3.5, mel(40.8, 39.2, k)], [mel(g[0], g[0] - 0.2, k), 2.5, g[2] + 0.3], 42, 0.58, 0.4),
      brouillard: ["#1B2458", 20, 150],
      ciel: "#0A0E2A",
      fx: { vignette: 0.4 },
    };
    void n;
  }),
  // 4 — le gardien raconte
  PL("maison", "s10p4", "Décor : la rue de nuit, flaque dorée de la lanterne | Personnages : le gardien en gros plan, la lanterne éclaire son visage | Action/expressions : il raconte à voix basse, regard dur | Caméra : plan rapproché, avance lentement | Lumière : lanterne chaude contre bleu nuit | Effets : faisceau de lanterne | Son : trousseau qui tinte, vent", S, 34, (c) => {
    const k = lisse(c.p);
    const f = rel(c, "maison.gardien", [mel(1.4, 0.7, k), 2.6, mel(5.6, 4.4, k)]);
    return {
      cam: vis(f, tete(c, "maison.gardien", 2.55), mel(38, 33, k), 0.44, 0.4),
      brouillard: ["#1B2458", 14, 110],
      ciel: "#0A0E2A",
      fx: { vignette: 0.5 },
    };
  }),
  // 5 — « oubliant une lampe dans la cuisine » : la lampe vue à travers la fenêtre
  PL("maison", "s10p5", "Décor : façade de la maison, fenêtre de la cuisine, la lampe suspendue brille derrière les rideaux | Personnages : aucun | Action/expressions : — | Caméra : travelling latéral en biais, on regarde la lampe par la fenêtre | Lumière : lueur miel de la cuisine, faisceau qui sort par la fenêtre | Effets : brume dorée, poussière | Son : bourdonnement, tic-tac lointain", S, 43, (c) => {
    const k = lisse(c.p);
    return {
      cam: vis(mel3([-1.6, 3.6, -17.5], [-6.6, 3.6, -9.6], k), mel3([-19.5, 3.5, -0.4], [-19.5, 3.7, -0.6], k), mel(46, 38, k), 0.5, 0.44),
      brouillard: ["#1B2458", 30, 160],
      ciel: "#0A0E2A",
      fx: { vignette: 0.42 },
    };
  }),
  // 6 — « les voisins voyaient des silhouettes dîner derrière les rideaux »
  PL("maison", "s10p6", "Décor : la fenêtre de la cuisine vue de l'autre côté de la rue, rideaux de voile | Personnages : quatre silhouettes noires dînent derrière le rideau (fourchettes qui bougent), un lampadaire éteint passe en avant-plan | Action/expressions : le dîner de la famille disparue | Caméra : travelling latéral lent, avant-plan sombre | Lumière : fenêtre dorée dans la nuit bleue | Effets : voile de rideau, brume | Son : cliquetis d'assiettes très lointain", S, 50, (c) => {
    const k = lisse(c.p);
    return {
      cam: vis(mel3([8.8, 3.3, 3.6], [8.8, 3.4, -6.2], k), mel3([-14.5, 3.0, -3.2], [-14.5, 3.0, -2.2], k), mel(40, 36, k), 0.5, 0.44),
      brouillard: ["#1B2458", 30, 160],
      ciel: "#0A0E2A",
      fx: { vignette: 0.5 },
    };
  }),
  // 7 — « Pourtant, la maison était vide depuis des années » : travelling arrière dans la rue
  PL("maison", "s10p7", "Décor : de la fenêtre dorée à toute la rue vide et noire | Personnages : le gardien et le narrateur, petits, au loin | Action/expressions : les silhouettes s'effacent, la maison reste seule | Caméra : travelling arrière rapide dans l'axe de la rue | Lumière : la fenêtre rétrécit dans la nuit | Effets : brume qui se referme | Son : vent qui se lève, silence de la maison", S, 61, (c) => {
    const k = lisse(c.p);
    return {
      cam: vis(mel3([-6.4, 3.4, -4.2], [5.5, 4.6, 56], k), mel3([-12.5, 3.4, -4], [-11, 4.2, 1], k), mel(36, 52, k), 0.5, 0.42),
      brouillard: ["#1B2458", mel(18, 40, k), mel(110, 200, k)],
      ciel: "#0A0E2A",
      fx: { vignette: 0.45 },
    };
  }),
  // 8 — le narrateur voit la lumière
  PL("maison", "s10p8", "Décor : la rue, la maison dorée floue derrière lui | Personnages : le narrateur (veste bleu nuit, écharpe grise), visage de trois quarts | Action/expressions : il tourne la tête vers la fenêtre, surpris, puis ému | Caméra : plan rapproché, lent glissement vers son visage | Lumière : reflet doré sur son visage, bleu nuit autour | Effets : profondeur de champ simulée (brume) | Son : souffle, vent", S, 69, (c) => {
    const k = lisse(c.p);
    const f = rel(c, "maison.nar", [mel(2.5, 1.9, k), 2.7, mel(5.2, 4.2, k)]);
    return {
      cam: vis(f, tete(c, "maison.nar", 2.55), mel(36, 31, k), 0.42, 0.4),
      brouillard: ["#1B2458", 14, 100],
      ciel: "#0A0E2A",
      fx: { vignette: 0.5 },
    };
  }),
  // 9 — plan subjectif vers la fenêtre de l'étage
  PL("maison", "s10p9", "Décor : la façade et la fenêtre de l'étage éclairée, une silhouette derrière le rideau | Personnages : une silhouette sombre à la fenêtre | Action/expressions : la silhouette apparaît, puis s'efface | Caméra : subjectif du narrateur, il avance vers la maison, léger tremblé | Lumière : fenêtre dorée au centre, halo qui grandit | Effets : tremblé de marche, vignette | Son : pas sur le gravier, vent, silence", S, 75, (c) => {
    const k = lisse(c.p);
    const sw = secousse(c.T, 0.05);
    return {
      cam: vis(plus(mel3([-2.4, 2.9, 33], [-8.2, 3.2, 8.5], k), sw), mel3([-12.6, 8.6, -3.4], [-12.6, 8.6, -3.4], k), mel(50, 44, k), 0.5, 0.36),
      brouillard: ["#1B2458", 30, 160],
      ciel: "#0A0E2A",
      fx: { vignette: 0.55 },
    };
  }),
  // 10 — entrée lente dans la maison
  PL("maison", "s10p10", "Décor : le porche, la porte qui s'ouvre, puis la cuisine éclairée par la lampe | Personnages : le narrateur de dos franchit le seuil | Action/expressions : il pousse la porte, entre, regarde autour de lui | Caméra : travelling avant lent derrière lui, de la rue à l'intérieur | Lumière : la nuit bleue devient miel, halo de la lampe | Effets : poussière dorée, brume qui change de couleur | Son : porte qui grince, pas sur le seuil, tic-tac de l'horloge", S, 81, (c) => {
    const k = lisse(c.p);
    const x = mel(-4.8, -14.4, k);
    const c0 = vis([x, mel(3.4, 3.0, k), mel(7.6, 5.4, k)], mel3([-10, 2.5, 5], [-23, 2.7, 0.2], k), 50, 0.5, 0.42);
    return { cam: c0, brouillard: brouillard(x), ciel: "#0A0E2A", ambiance: x < -13 ? "int" : undefined, fx: { vignette: 0.45 } };
  }),
  // 11 — la tasse, les deux assiettes, le vieux calendrier
  PL("maison", "s10p11", "Décor : la table de la cuisine sous la lampe : une tasse qui fume, DEUX assiettes, au mur un vieux calendrier et une horloge | Personnages : aucun (le narrateur hors champ) | Action/expressions : la vapeur monte de la tasse | Caméra : panoramique lent d'objet en objet : tasse, assiettes, calendrier | Lumière : lampe suspendue, chaude, coins sombres | Effets : poussière dorée, vapeur | Son : tic-tac, carillon d'enfance très doux", S, 92, (c) => {
    const k = lisse(c.p);
    const t1 = c.mot(94);
    const t2 = c.mot(96);
    const a = lisse(entre(c.t, t1 - 0.25, t1 + 0.3));
    const b = lisse(entre(c.t, t2 - 0.3, t2 + 0.4));
    let look: V3 = mel3(TASSE, mel3(ASSIETTE_A, ASSIETTE_B, 0.4), a);
    look = mel3(look, [CALENDRIER[0], CALENDRIER[1] - 0.3, CALENDRIER[2] + 0.2], b);
    return {
      cam: vis(mel3([-18.6, 3.5, -6.0], [-18.8, 3.7, 1.6], k), look, mel(36, 40, b), 0.5, 0.4),
      brouillard: [INT_B, 16, 60],
      ciel: "#1A1008",
      ambiance: "int",
      fx: { vignette: 0.4 },
    };
  }),
  // 12 — « une lettre portant mon prénom »
  PL("maison", "s10p12", "Décor : l'enveloppe posée sur la table, nom manuscrit, timbre, tampon | Personnages : aucun | Action/expressions : — | Caméra : travelling avant vers l'enveloppe, de plus en plus près | Lumière : cône de la lampe sur la lettre | Effets : vapeur de la tasse au fond, poussière | Son : papier, silence", S, 99, (c) => {
    const k = lisse(c.p);
    return {
      cam: vis(mel3([-16.8, 4.3, 3.3], [-18.0, 3.9, 2.0], k), mel3([LETTRE[0] - 0.4, LETTRE[1], LETTRE[2] + 0.2], [LETTRE[0] - 0.2, LETTRE[1], LETTRE[2]], k), mel(42, 32, k), 0.5, 0.42),
      brouillard: [INT_B, 14, 55],
      ciel: "#1A1008",
      ambiance: "int",
      fx: { vignette: 0.45 },
    };
  }),
  // 13 — « Je l'ai ouverte » : le narrateur, penché sur la lettre
  PL("maison", "s10p13", "Décor : la cuisine, la lampe au-dessus de la table | Personnages : le narrateur de face, penché sur la lettre qu'il déplie | Action/expressions : il ouvre l'enveloppe, regard grave, retient sa respiration | Caméra : plan rapproché de face, pousse très lentement | Lumière : reflet doré sous le visage, lampe en haut du cadre | Effets : léger voile chaud | Son : papier qui se déplie, silence", S, 108, (c) => {
    const k = lisse(c.p);
    return {
      cam: vis(mel3([-23.8, 3.2, -2.3], [-22.6, 3.1, -0.9], k), mel3([-17.7, 2.45, 0.4], [-17.9, 2.3, 0.4], k), mel(40, 33, k), 0.5, 0.42),
      brouillard: [INT_B, 14, 55],
      ciel: "#1A1008",
      ambiance: "int",
      fx: { vignette: 0.5, teinte: ["#FF9A3C", 0.08] },
    };
  }),
  // 14 — la lettre : « Mon fils, si tu es revenu… » ; la caméra descend lentement vers le papier, lumière de plus en plus chaude
  PL("maison", "s10p14", "Décor : la lettre dépliée sur la table : « Mon fils, si tu es revenu, c'est que tu as enfin grandi assez pour connaître la vérité. » | Personnages : le narrateur, penché, de dos en haut du cadre | Action/expressions : ses mains tiennent le papier, il lit | Caméra : par-dessus son épaule, descente lente et inclinée vers la lettre jusqu'à l'écriture | Lumière : de plus en plus chaude, dorée et mélancolique, halo autour du papier | Effets : voile doré croissant, fondu de sortie | Son : musique presque inaudible, tic-tac, papier", S, 118, (c) => {
    const k = lisse(c.p);
    const chaud = lisse(entre(c.p, 0, 1));
    return {
      cam: vis(mel3([-16.2, 5.4, 2.3], [-18.0, 4.1, 0.6], k), mel3([-20.0, 2.0, 0.2], [LETTRE[0] - 0.1, LETTRE[1] + 0.1, LETTRE[2] - 0.1], k), mel(44, 34, k), 0.5, 0.42),
      brouillard: [mixHex(INT_B, "#3A2008", chaud), 14, 55],
      ciel: "#1A1008",
      ambiance: "int",
      fx: { vignette: mel(0.45, 0.62, k), teinte: ["#FF9A3C", 0.1 + 0.2 * chaud], noir: fondu(c, 0, 0.5) },
    };
  }),
];
void [FEN_CUI, LAMPE, orb, ev];
