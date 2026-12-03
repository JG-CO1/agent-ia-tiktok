/**
 * « Bébés de l'horloge » — mise en scène plan par plan (récit : histoires/recits/bebes-horloge.json). Chaque plan démarre sur un mot [scène, mot]
 * (scène 1 = indice 0). Quatre lieux : la place + la tour de l'horloge (nuit puis aube), la maternité (salle des 47 berceaux, couloir), le séjour
 * d'Odette (fauteuil à bascule, souvenir de la soupe), la rue des anciens. Trois images-clés ont leur plan : Odette qui s'efface dans son fauteuil
 * (s03p2), le bébé 13 aux lunettes cassées d'Odette qui murmure (s06p2), l'horloge arrêtée sur zéro puis le bébé qui sourit (s07p2 → s07p3).
 */
import type { PlanGen } from "../../types";
import { D, P, entre, faceA, lisse, mel, mel3, plus, rel, secousse, viser, type Cam, type V3 } from "../cam";
import type { EtatConte } from "../lib";
import { BZ, H_MAT, MA, MS, RU, xBerceau } from "./monde";
import { X13, SOUPE_ODETTE, SOUPE_TOM } from "./histoire";
import { ambMat, ambMaison, ambPlace, ambRue } from "./Decor";
import { mainFin, sA } from "./geom";
import { poseAttrape } from "./poses";

type Ev = Record<string, number>;
const evD = (c: { data: unknown }) => (c.data as { ev: Ev }).ev;
const X = (i: number) => xBerceau(i);
/** Point relatif au berceau i (centre, dessus du matelas). */
const cb = (i: number, dx: number, dy: number, dz: number): V3 => MA(X(i) + dx, H_MAT + dy, BZ + dz);
/** Centre du visage (plan dessiné sur le dessus de la tête) du bébé i. */
const FACE = (i: number): V3 => cb(i, 0, 0.63, -0.62);
const add = (a: V3, dx: number, dy: number, dz: number): V3 => [a[0] + dx, a[1] + dy, a[2] + dz];

// ------------------------------------------------------------------ Secousses, flashs, fondu final
function secousses(ev: Ev): Array<[number, number, number]> {
  return [
    [ev.yeux, 0.05, 0.3],
    [ev.recule0, 0.06, 0.5],
    [ev.grab, 0.03, 0.2],
    [ev.parle0, 0.03, 0.3],
    [ev.rembobine0, 0.07, 1.2],
    [ev.zero, 0.16, 0.9],
  ];
}
function tremble(T: number, ev: Ev): V3 {
  let a = 0;
  for (const [t0, amp, dur] of secousses(ev)) {
    const u = T - t0;
    if (u >= -0.01 && u < dur) a += amp * Math.exp(-Math.max(0, u) * (3.2 / dur));
  }
  return a > 0.001 ? secousse(T, a) : [0, 0, 0];
}
function flashDe(T: number, ev: Ev, mot: (s: number, k: number) => number): [string, number] | null {
  const liste: Array<[number, string, number, number]> = [
    [ev.yeux, "#EAF6FF", 0.34, 0.22],
    [ev.flash, "#DDEBFF", 0.2, 0.16],
    [mot(5, 10), "#FFE8C0", 0.5, 0.3],
    [ev.rembobine0, "#CFE0FF", 0.38, 0.3],
    [ev.zero, "#FFF3D8", 0.62, 0.45],
  ];
  let best: [string, number] | null = null;
  for (const [t0, col, amp, dur] of liste) {
    const f = amp * entre(T, t0 - 0.03, t0) * (1 - entre(T, t0, t0 + dur));
    if (f > 0.01 && (!best || f > best[1])) best = [col, Math.min(0.7, f)];
  }
  return best;
}
const NOIR = (c: { T: number }, d: { finNarration: number }) => lisse(entre(c.T, d.finNarration - 0.02, d.finNarration + 0.14));

type Fond = "place" | "mat" | "maison" | "rue";
function etat(c: { T: number; data: unknown }, fond: Fond, cam: Cam, vignette = 0.45, extra: Partial<EtatConte> = {}, opt: { sepia?: number; noir?: boolean } = {}): EtatConte {
  const ev = evD(c);
  const d = c.data as { mot: (s: number, k: number) => number; finNarration: number };
  const sh = tremble(c.T, ev);
  const cam2: Cam = sh[0] || sh[1] || sh[2] ? { ...cam, pos: plus(cam.pos, sh) } : cam;
  let brouillard: [string, number, number];
  let ciel: string;
  let teinte: [string, number] | undefined;
  if (fond === "place") {
    const a = ambPlace(c.T, ev);
    brouillard = a.fog;
    ciel = a.ciel;
    if (a.aube > 0.3) teinte = ["#FFB48A", 0.16 * a.aube];
  } else if (fond === "mat") {
    const a = ambMat(c.T, ev);
    brouillard = a.fog;
    ciel = a.ciel;
    if (a.aube > 0.3) teinte = ["#FFC9A0", 0.2 * a.aube];
  } else if (fond === "maison") {
    const a = ambMaison(c.T, ev);
    brouillard = a.fog;
    ciel = a.ciel;
  } else {
    const a = ambRue();
    brouillard = a.fog;
    ciel = a.ciel;
  }
  if (opt.sepia) teinte = ["#D9A25A", opt.sepia];
  const fl = flashDe(c.T, ev, d.mot);
  return {
    cam: cam2,
    brouillard,
    ciel,
    fx: { vignette, ...(teinte ? { teinte } : {}), ...(fl && fond !== "maison" ? { flash: fl } : fl && c.T > ev.flash ? { flash: fl } : {}), ...(opt.noir ? { noir: NOIR(c, d) } : {}) },
    ...extra,
  };
}
/** Titre normalisé d'un plan (sert au storyboard livré). */
const t = (decor: string, perso: string, action: string, camera: string, lumiere: string, effets: string, son: string) =>
  `Décor : ${decor} | Personnages : ${perso} | Action/expressions : ${action} | Caméra : ${camera} | Lumière : ${lumiere} | Effets : ${effets} | Son : ${son}`;

// ------------------------------------------------------------------ Repères pratiques
const poseTom = (c: { T: number; data: unknown }) => poseAttrape(c.T, lisse(entre(c.T, evD(c).suit + 2.0, evD(c).grab + 0.05)));
/** Bout du doigt de Tom (monde) : là où le poing du bébé 13 se referme. */
function boutDoigt(c: { T: number; data: unknown }): V3 {
  const a = D(c as never).acteur("tom", c.T);
  if (!a) return MA(X13, 2.2, -3.0);
  const m = mainFin(a.p, a.ry, a.echelle, poseTom(c), -1);
  return sA(m.o, m.dir, 0.3 * a.echelle);
}
const HORLOGE: V3 = [0, 24, -23.94];
const COMPTEUR: V3 = [0, 17.6, -23.9];
const SIGNE: V3 = MA(-13.2, 5.5, -9.86);
const ODETTE_TETE: V3 = MS(-5.6, 3.15, -3.55);

export const PLANS: PlanGen[] = [
  // ======================= SCÈNE 1 — « Dans cette ville, tous les bébés naissent le même jour. Cette nuit, à trois heures trente-trois, quarante-sept bébés sont nés en même temps. »
  P("s01p1", t("salle des berceaux de la maternité, murs menthe, rangée de berceaux numérotés alignés à perte de vue, veilleuses ambre", "47 bébés emmaillotés aux couleurs pastel, yeux fermés, marque rouge lumineuse au poignet", "tous les bébés dorment, les marques rouges battent en rythme", "travelling latéral très rapide le long de la rangée de berceaux, de haut en bas", "veilleuses ambre contre bleu nuit, lueur rouge des marques", "vignette, brume basse, poussière en suspension", "boîte à musique un peu fausse, souffles de nouveau-nés"), 0, 0, (c) => {
    const k = c.p;
    const x = mel(-58, -33, k);
    return etat(c, "mat", viser(MA(x, 3.2, -0.2), MA(x + 12, 1.3, -3.7), 58, 0.5, 0.45), 0.5);
  }),
  P("s01p2", t("salle des berceaux vue d'au-dessus, plafond ivoire, mobiles en étoiles", "bébés endormis, visages vers le plafond", "les visages de nouveau-nés défilent paisiblement, un par un", "travelling rapide en plongée au-dessus des berceaux", "plafonniers froids, ombres longues des barreaux", "poussière, brume basse", "boîte à musique lente, souffles"), 0, 6, (c) => {
    const k = c.p;
    const x = mel(-27, -17, k);
    return etat(c, "mat", viser(MA(x, 5.8, -3.1), MA(x, 1.3, -3.7), 50, 0.5, 0.5), 0.5);
  }),
  P("s01p3", t("mur du fond de la salle, panneau lumineux rouge « 03:33 — SALLE DES BERCEAUX 1 – 47 »", "aucun personnage, le panneau seul", "le panneau rouge 03:33 palpite dans la nuit de la salle", "plan fixe en légère poussée sur le panneau, vu d'un peu en dessous", "rouge vif sur menthe froide", "lueur rouge, vignette", "tic-tac qui se désynchronise, cloche grave"), 0, 10, (c) => {
    const k = lisse(c.p);
    return etat(c, "mat", viser(mel3(MA(-8.4, 5.0, 3.0), MA(-11.4, 5.3, 0.2), k), SIGNE, mel(40, 34, k), 0.5, 0.27), 0.5);
  }),
  P("s01p4", t("salle des berceaux vue depuis le bout de la rangée, affiche des naissances au mur, numéros 1 à 47 sur les plaques", "47 bébés alignés sous la lumière froide", "la rangée de berceaux s'étire à l'infini, tous identiques", "plan large en perspective profonde, léger recul", "bleu nuit, veilleuses ambre alignées", "brume basse, poussière", "souffles, boîte à musique"), 0, 13, (c) => {
    const k = lisse(c.p);
    return etat(c, "mat", viser(mel3(MA(-63, 5.2, 6.4), MA(-60.5, 4.8, 5.4), k), MA(-12, 1.6, -3.6), 62, 0.5, 0.45), 0.5);
  }),
  P("s01p5", t("rangée de berceaux vue d'au-dessus, plaques numérotées visibles", "bébés aux marques rouges, un par berceau", "le compte défile : quarante-sept bébés, tous au même rythme de respiration", "travelling aérien rapide au-dessus de la rangée", "plafonniers froids, marques rouges", "poussière, vignette", "souffles, boîte à musique fausse"), 0, 16, (c) => {
    const k = c.p;
    const x = mel(-18, 12, k);
    return etat(c, "mat", viser(MA(x, 6.2, -0.4), MA(x + 7, 1.3, -4.0), 62, 0.5, 0.5), 0.5);
  }),
  P("s01p6", t("berceau 20, le bébé vu de dessus", "un bébé à la peau rose, lange pastel, marque rouge au poignet", "ses yeux s'ouvrent d'un coup, grands et fixes, comme tous les autres au même instant", "gros plan en plongée sur le visage, poussée très lente", "lueur froide du plafonnier, flash blanc-bleu à l'ouverture des yeux", "flash sec, secousse, vignette", "souffle coupé, silence, cloche"), 0, 19, (c) => {
    const k = lisse(c.p);
    return etat(c, "mat", viser(add(FACE(20), mel(0.05, 0.0, k), mel(2.7, 2.3, k), mel(2.1, 1.8, k)), add(FACE(20), 0, 0, 0.05), mel(36, 32, k), 0.5, 0.3), 0.55);
  }),

  // ======================= SCÈNE 2 — « Moi, c'est Tom, et ma mère est infirmière. À la maternité, aucun bébé ne pleurait. Tous fixaient le plafond, une marque rouge au poignet, en forme d'aiguille. »
  P("s02p1", t("couloir de la maternité derrière la cloison vitrée, carrelage menthe, lumière froide", "Tom (12 ans, sweat vert rayé, cheveux bruns en bataille) qui marche, sa mère Clara derrière lui", "Tom avance dans le couloir, regard inquiet vers la salle", "travelling latéral à travers la vitre, en suivant Tom", "reflets froids de la cloison vitrée, ambre des veilleuses", "vignette, poussière", "pas de couloir, souffles lointains"), 1, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, "mat", viser(mel3(MA(-22, 3.0, 5.0), MA(-12.5, 3.1, 4.8), k), rel(c, "tom", [0, 2.3, 0]), 48, 0.5, 0.4), 0.5);
  }),
  P("s02p2", t("couloir de la maternité", "Clara, infirmière (blouse blanche et menthe, chignon châtain, dossier sous le bras)", "elle marche vite, le visage fermé et inquiet", "plan rapproché de trois quarts, recul lent devant elle", "froid du plafonnier, ombre portée sur la cloison", "vignette", "pas, bip de moniteur lointain"), 1, 7, (c) => {
    return etat(c, "mat", faceA(c, "clara", [5.6, 4.2], 2.9, 0.9, 38, 2.4, 0.38), 0.5);
  }),
  P("s02p3", t("salle des berceaux vue depuis la porte de la cloison, plaques numérotées", "Tom et Clara qui entrent par la porte au fond, 47 bébés alignés", "ils franchissent la porte de la salle, le silence est total", "plan large en plongée depuis la porte, panoramique lent sur la rangée", "lumière froide menthe, veilleuses ambre", "brume basse, poussière, plafonniers qui vacillent", "silence, boîte à musique fausse, pas"), 1, 8, (c) => {
    const k = lisse(c.p);
    return etat(c, "mat", viser(mel3(MA(-3.5, 4.4, 6.8), MA(-5.5, 4.2, 6.6), k), mel3(MA(-24, 2.0, -3.0), MA(-30, 2.0, -3.2), k), 64, 0.5, 0.45), 0.5);
  }),
  P("s02p4", t("berceau 20, vu de dessus", "bébé aux yeux grands ouverts, lange pastel, bracelet blanc", "il fixe le plafond sans un cri, sans un cillement", "gros plan en plongée sur le visage, glissement vers le haut du berceau", "lumière froide, reflet dans les yeux", "vignette", "souffle régulier, silence"), 1, 11, (c) => {
    const k = lisse(c.p);
    return etat(c, "mat", viser(add(FACE(20), mel(0.45, 0.2, k), mel(2.1, 1.75, k), mel(1.9, 1.4, k)), FACE(20), 32, 0.5, 0.45), 0.5);
  }),
  P("s02p5", t("rangée de berceaux, bébés tous tournés vers le plafond", "une dizaine de bébés, yeux grands ouverts, regards parallèles", "tous fixent le plafond au même instant", "travelling latéral en plongée oblique au-dessus des visages", "froid blanc-bleu, ombres des barreaux", "poussière, vignette", "souffles lents, tic-tac étouffé"), 1, 15, (c) => {
    const k = c.p;
    const x = mel(38, 45, k);
    return etat(c, "mat", viser(MA(x - 1.6, 5.4, 0.3), MA(x + 1.2, 1.4, -4.1), 46, 0.5, 0.45), 0.5);
  }),
  P("s02p6", t("berceau 31, bras du bébé sorti du lange", "poignet de bébé avec bracelet blanc et marque rouge en forme d'aiguille d'horloge", "la marque rouge palpite doucement", "gros plan en plongée sur le poignet, léger rapprochement", "lueur rouge qui pulse sur peau rose", "halo rouge, vignette", "tic-tac lointain, souffle"), 1, 19, (c) => {
    const k = lisse(c.p);
    return etat(c, "mat", viser(cb(31, mel(0.9, 0.65, k), mel(1.7, 1.35, k), mel(0.9, 0.55, k)), cb(31, 0.46, 0.45, 0.0), 30, 0.5, 0.4), 0.55);
  }),
  P("s02p7", t("berceau 13, le poignet du bébé", "marque rouge en aiguille d'horloge sur peau pâle, lange lilas", "l'aiguille rouge pulse comme un petit cœur", "plan macro sur la marque, poussée lente", "rouge vif sur peau claire, fond bleu nuit", "halo rouge additif, vignette forte", "tic-tac qui se désynchronise"), 1, 24, (c) => {
    const k = lisse(c.p);
    return etat(c, "mat", viser(cb(13, mel(0.75, 0.6, k), mel(1.3, 0.95, k), mel(0.7, 0.42, k)), cb(13, 0.46, 0.45, -0.02), mel(28, 20, k), 0.5, 0.4), 0.6);
  }),

  // ======================= SCÈNE 3 — « Le plus étrange : tous les vieux de la ville avaient disparu. Leurs maisons étaient vides. Leurs lunettes, leurs pipes et leurs bijoux, posés dans les berceaux. »
  P("s03p1", t("allée de la salle des berceaux, berceaux numérotés de chaque côté", "Tom et Clara qui avancent vers le berceau 13", "Tom marche droit vers nous, mâchoire serrée, sa mère à son côté", "travelling avant face à Tom, légère contre-plongée", "veilleuses ambre dans le dos, froid menthe sur le visage", "vignette, brume basse", "pas, silence des bébés"), 2, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, "mat", viser(mel3(MA(-34, 3.0, 1.2), MA(-30, 3.0, 0.9), k), rel(c, "tom", [0, 2.3, 0]), 46, 0.5, 0.42), 0.5);
  }),
  P("s03p2", t("séjour d'Odette de nuit : fauteuil à bascule, tricot inachevé, tasse fumante, lampe de chevet, fenêtre bleue", "Odette, la grand-mère (chignon gris, lunettes rondes dorées, gilet lilas) assise dans son fauteuil à bascule", "elle lève les yeux, surprise, puis s'efface dans une pluie de lueurs dorées ; le fauteuil continue de se balancer", "plan moyen fixe, poussée lente vers le fauteuil", "lampe chaude et contre-jour bleu de la fenêtre", "étincelles dorées, vapeur de la tasse, poussière", "craquement de fauteuil à bascule, tintement doux"), 2, 4, (c) => {
    const k = lisse(c.p);
    return etat(c, "maison", viser(mel3(MS(-0.8, 3.7, 7.6), MS(-2.9, 3.4, 6.1), k), mel3(ODETTE_TETE, add(ODETTE_TETE, 0, -0.1, 0), k), mel(46, 38, k), 0.5, 0.38), 0.5);
  }),
  P("s03p3", t("rue des anciens de nuit : façades pastel, portes ouvertes, fenêtres allumées, porches avec fauteuils à bascule", "aucun habitant : une canne tombée, un chapeau et des pantoufles abandonnés sur la chaussée", "les maisons vides laissent leurs lumières allumées, les bascules des porches se balancent seules", "travelling avant en rase-pavé le long de la rue", "ambre des portes ouvertes, bleu nuit, lanternes", "brume basse, vapeur des tasses sur les porches", "craquement de bascules, vent léger"), 2, 12, (c) => {
    const k = lisse(c.p);
    return etat(c, "rue", viser(RU(mel(-24, -6, k), mel(2.3, 2.6, k), 2.4), RU(mel(-6, 12, k), 3.4, -7.5), 58, 0.5, 0.45), 0.5);
  }),
  P("s03p4", t("berceau 11 : le matelas, une couverture pâle", "paire de lunettes dorées d'ancien posée sur la couverture, bébé endormi dessous", "les lunettes sont posées là, comme laissées par quelqu'un", "gros plan sur les lunettes, légère dérive", "lueur froide du plafonnier, reflet doré sur les verres", "vignette", "tintement léger, souffle"), 2, 16, (c) => {
    const k = lisse(c.p);
    return etat(c, "mat", viser(cb(11, mel(-0.4, -0.2, k), mel(3.2, 2.7, k), mel(1.7, 1.3, k)), cb(11, 0, 0.5, -0.4), 36, 0.5, 0.42), 0.5);
  }),
  P("s03p5", t("berceaux 12 à 14, couvertures pastel", "une pipe de bois et un collier de perles posés sur les langes des bébés", "pipe, puis bijoux : les affaires des vieux sont dans les berceaux", "travelling latéral lent au ras des berceaux", "lueur froide, reflets d'or", "vignette, poussière", "tintement, souffles"), 2, 19, (c) => {
    const k = lisse(c.p);
    const bx = mel(X(12), X(14), k);
    return etat(c, "mat", viser(MA(bx - 0.3, H_MAT + 3.2, BZ + 1.7), MA(bx + 0.1, H_MAT + 0.5, BZ - 0.4), 38, 0.5, 0.42), 0.5);
  }),
  P("s03p6", t("salle des berceaux, du bout de la rangée", "bébés avec chacun un objet d'ancien : chapeau, canne, montre, broche, bague", "chaque berceau garde le trésor d'un vieux disparu", "plan large en plongée, recul lent", "froid menthe, ambre des veilleuses", "brume basse, poussière", "souffles, boîte à musique fausse"), 2, 23, (c) => {
    const k = lisse(c.p);
    return etat(c, "mat", viser(mel3(MA(-36, 5.4, 5.6), MA(-39, 5.8, 6.4), k), MA(-12, 1.5, -3.6), 56, 0.5, 0.45), 0.5);
  }),

  // ======================= SCÈNE 4 — « Sur la place, l'horloge de la mairie tournait à l'envers. À chaque minute, elle reculait d'une année. Les gens regardaient ça, sans comprendre. »
  P("s04p1", t("place pavée de nuit, tour de la mairie éclairée au fond, lampadaires ambre, fontaine", "habitants en robe de chambre et pantoufles groupés sur la place, de dos", "tous lèvent la tête vers la tour au loin", "plan large depuis le côté, légère poussée", "ambre des lampadaires, bleu nuit, halo du cadran", "brume basse, vignette", "vent, cloche grave lointaine"), 3, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, "place", viser(mel3([16, 3.0, 19], [10.5, 3.4, 14.5], k), [0, 14, -22], 64, 0.5, 0.45), 0.5);
  }),
  P("s04p2", t("tour de la mairie, grand cadran doré à chiffres romains sur 3 h 33", "aucun personnage, la tour seule", "les aiguilles tremblent puis repartent à l'envers", "contre-plongée sur le cadran, poussée vers lui", "halo chaud du cadran sur la pierre, nuit bleue", "lueur dorée, vignette", "tic-tac qui se désynchronise, aiguilles à l'envers"), 3, 6, (c) => {
    const k = lisse(c.p);
    return etat(c, "place", viser(mel3([2.5, 4.0, -5], [1.0, 9.5, -13.5], k), mel3([0, 21.0, -23.9], [0, 22.4, -23.9], k), mel(52, 40, k), 0.5, 0.42), 0.55);
  }),
  P("s04p3", t("façade de la tour, compteur d'années en diodes ambre sous le cadran", "aucun personnage, le compteur seul", "l'année défile à rebours : 2026, 2025, 2024…", "plan fixe en légère poussée sur le compteur", "ambre vif du compteur, halo doré du cadran au-dessus", "lueur, flou de défilement, vignette", "tic-tac à l'envers, carillon qui se défait"), 3, 10, (c) => {
    const k = lisse(c.p);
    return etat(c, "place", viser(mel3([0.5, 15.3, -6.5], [0.2, 15.8, -10], k), [0, 18.0, -23.9], mel(44, 38, k), 0.5, 0.45), 0.55);
  }),
  P("s04p4", t("place devant la tour, cadran et compteur dans le même cadre", "habitants en robe de chambre au pied de la tour, petits", "l'horloge recule d'une année par minute, sous les regards", "plan large en contre-plongée, recul lent", "halo doré de l'horloge sur la place", "lueur, brume basse, vignette", "tic-tac à l'envers, cloche grave"), 3, 14, (c) => {
    const k = lisse(c.p);
    return etat(c, "place", viser(mel3([0, 2.4, 5.5], [0, 2.8, 9.5], k), [0, 19.5, -24], mel(58, 64, k), 0.5, 0.38), 0.55);
  }),
  P("s04p5", t("place de nuit, anneau de maisons endormies, tour éclairée", "sept habitants en robes de chambre (rose, ocre, bleu, vert) vus de dos, bras ballants", "ils restent là, immobiles, la tête levée vers l'horloge", "plan large de dos, léger travelling latéral", "halo doré de l'horloge en contre-jour, ambre des lampadaires", "brume basse, vignette", "vent, tic-tac à l'envers lointain"), 3, 17, (c) => {
    const k = lisse(c.p);
    return etat(c, "place", viser(mel3([4.8, 3.4, 16.5], [-1.5, 3.4, 16.0], k), [-0.5, 10.5, -20], 66, 0.5, 0.5), 0.5);
  }),
  P("s04p6", t("place éclairée par le cadran de la mairie", "une habitante en robe de chambre rose (cheveux longs bruns), visage levé", "elle fixe l'horloge, bouche entrouverte, sans comprendre", "gros plan de face, poussée très lente", "lueur dorée du cadran sur le visage, bleu nuit autour", "vignette", "tic-tac à l'envers, souffle"), 3, 21, (c) => {
    return etat(c, "place", faceA(c, "g3", [4.4, 3.4], 2.6, 0.3, 36, 2.4, 0.38), 0.5);
  }),

  // ======================= SCÈNE 5 — « J'ai suivi ma mère jusqu'au berceau treize. Un bébé m'a attrapé le doigt. Il portait les lunettes cassées de ma grand-mère Odette, et son regard sévère. »
  P("s05p1", t("allée de la salle des berceaux, plaques numérotées au ras du sol", "Tom et sa mère Clara qui marchent côte à côte vers le fond de la salle", "ils longent la rangée, l'air tendu, Tom un peu en retrait", "travelling avant de trois quarts face aux deux personnages", "froid menthe, veilleuses ambre", "vignette, brume basse", "pas, boîte à musique fausse"), 4, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, "mat", viser(mel3(MA(X13 - 8.5, 2.9, 3.8), MA(X13 - 6.0, 2.9, 3.0), k), rel(c, "tom", [0, 2.2, 0]), 46, 0.5, 0.4), 0.5);
  }),
  P("s05p2", t("pied de la rangée de berceaux, plaques numérotées 11, 12, 13", "Tom qui arrive devant le berceau 13", "la caméra glisse sur les plaques jusqu'au numéro 13", "travelling latéral sur les plaques, arrêt sur le 13", "lumière froide, plaque ivoire lisible", "vignette", "pas, tic-tac étouffé"), 4, 5, (c) => {
    const k = lisse(entre(c.t, 0, 0.32));
    return etat(c, "mat", viser(MA(mel(X13 - 10.0, X13 - 8.2, k), mel(1.8, 1.6, k), 3.0), MA(mel(X13 - 6.5, X13 + 0.1, k), 0.95, -2.18), mel(38, 32, k), 0.5, 0.35), 0.5);
  }),
  P("s05p3", t("berceau 13 vu de profil par-dessus la rambarde, lange lilas, Tom penché au pied du berceau", "bébé 13 (peau claire, sourcils froncés) et la main de Tom qui s'avance au-dessus du berceau", "le bébé tend un petit bras et attrape le doigt de Tom", "plongée oblique depuis l'espace entre deux berceaux, poussée lente", "spot froid blanc sur le berceau, ambre des veilleuses", "faisceau lumineux, poussière, vignette", "souffle, boîte à musique"), 4, 7, (c) => {
    const k = lisse(c.p);
    const b = boutDoigt(c);
    const m = mel3(FACE(13), b, 0.3);
    return etat(c, "mat", viser(add(FACE(13), mel(2.5, 2.2, k), mel(2.9, 2.6, k), mel(1.7, 1.4, k)), add(m, 0, 0.05, 0), mel(42, 36, k), 0.5, 0.4), 0.5);
  }),
  P("s05p4", t("berceau 13, au-dessus du matelas", "le poing minuscule du bébé refermé sur l'index de Tom", "il serre le doigt de Tom de toutes ses forces", "plongée oblique en gros plan sur le poing et le doigt, depuis l'espace entre deux berceaux", "lueur froide, reflet rosé sur la peau", "vignette, poussière", "souffle, tic-tac"), 4, 11, (c) => {
    const k = lisse(c.p);
    const b = boutDoigt(c);
    return etat(c, "mat", viser(add(b, mel(1.4, 1.1, k), mel(1.9, 1.6, k), mel(0.9, 0.6, k)), add(b, mel(-0.15, -0.1, k), 0, 0), mel(34, 28, k), 0.5, 0.4), 0.5);
  }),
  P("s05p5", t("berceau 13 vu de dessus", "bébé 13 : lunettes rondes dorées d'Odette (verre gauche fêlé, branche réparée au ruban), sourcils froncés", "les lunettes de sa grand-mère posées sur son petit visage", "gros plan du visage en plongée, poussée vers le verre fêlé", "spot froid sur le visage, reflets dorés sur les verres", "faisceau, halo, vignette", "tintement de verre, souffle"), 4, 13, (c) => {
    const k = lisse(c.p);
    return etat(c, "mat", viser(add(FACE(13), mel(-0.2, -0.12, k), mel(1.35, 1.05, k), mel(1.0, 0.7, k)), add(FACE(13), mel(0, -0.08, k), 0, 0), mel(30, 22, k), 0.5, 0.42), 0.55);
  }),
  P("s05p6", t("séjour d'Odette en souvenir sépia, cuisine éclairée par la lampe", "Odette (chignon gris, lunettes rondes dorées, gilet lilas) debout près de la table", "elle sourit à demi, le regard sévère et tendre derrière ses lunettes", "gros plan de face à hauteur du visage, poussée lente", "lampe chaude, teinte sépia du souvenir", "teinte sépia, vapeur, vignette", "souffle de vapeur, tintement de cuillère"), 4, 20, (c) => {
    const k = lisse(c.p);
    return etat(c, "maison", viser(mel3(MS(3.0, 2.5, -1.7), MS(3.3, 2.45, -2.0), k), MS(3.1, 1.75, -4.9), mel(34, 30, k), 0.5, 0.38), 0.55, {}, { sepia: 0.4 });
  }),
  P("s05p7", t("berceau 13 vu de dessus", "bébé 13 aux lunettes cassées d'Odette, regard sévère de vieille dame sur visage de nouveau-né", "il fixe Tom d'un air sévère, la bouche pincée", "gros plan frontal en plongée, poussée très lente", "spot froid, reflets d'or sur les verres", "faisceau, vignette forte", "silence, boîte à musique qui s'étire"), 4, 24, (c) => {
    const k = lisse(c.p);
    return etat(c, "mat", viser(add(FACE(13), mel(0.0, 0.05, k), mel(1.25, 1.05, k), mel(0.9, 0.75, k)), FACE(13), mel(26, 22, k), 0.5, 0.4), 0.6);
  }),

  // ======================= SCÈNE 6 — « Il a murmuré : "Mange ta soupe, Tom." Ils ne sont pas nés. Ce sont nos anciens, que la ville rembobine tous ensemble, jusqu'à zéro. »
  P("s06p1", t("derrière le berceau 13, fond de la salle des berceaux", "Tom, visage blême, yeux écarquillés, penché sur le berceau", "il retient son souffle, le doigt toujours serré dans le petit poing", "plan rapproché de face depuis le côté tête du berceau", "contre-jour froid, spot du berceau", "vignette, poussière", "souffle coupé, silence"), 5, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, "mat", viser(MA(X13 + mel(0.4, 0.55, k), mel(2.3, 2.35, k), mel(-4.3, -4.1, k)), MA(X13 + 0.4, mel(1.95, 1.75, k), -2.15), mel(42, 37, k), 0.5, 0.36), 0.55);
  }),
  P("s06p2", t("berceau 13, plongée sur le visage du bébé", "bébé 13 : lunettes cassées d'Odette sur le nez, regard sévère de vieille dame, bouche qui murmure", "il murmure « Mange ta soupe, Tom » avec la voix d'Odette", "gros plan en plongée sur le visage, poussée très lente", "spot froid blanc, reflets dorés sur les verres fêlés, plafonnier qui vacille", "halo, flash bleuté, vignette forte, faisceau", "murmure, tintement de verre, boîte à musique fausse"), 5, 4, (c) => {
    const k = lisse(c.p);
    return etat(c, "mat", viser(add(FACE(13), mel(-0.14, -0.04, k), mel(1.6, 1.25, k), mel(1.2, 0.9, k)), add(FACE(13), 0, mel(0, -0.04, k), 0), mel(34, 27, k), 0.5, 0.34), 0.6);
  }),
  P("s06p3", t("cuisine d'Odette en souvenir sépia, table dressée, bol fumant, marmite sur la cuisinière", "Odette qui sert la soupe, le petit Tom (8 ans, pull jaune) assis à table", "elle verse la soupe avec un sourire sévère et tendre ; l'enfant attend", "plan moyen de face depuis le pied de la table, plongée, léger travelling", "lueur ambre chaude, teinte sépia", "teinte sépia, vapeur de la soupe, flash chaud au début", "tintement de louche, vapeur, murmure"), 5, 10, (c) => {
    const k = lisse(c.p);
    return etat(c, "maison", viser(mel3(MS(3.8, 3.4, 0.6), MS(4.2, 3.2, 0.2), k), mel3(MS(3.5, 1.4, -4.7), MS(3.65, 1.4, -4.7), k), mel(50, 45, k), 0.5, 0.4), 0.55, {}, { sepia: 0.45 });
  }),
  P("s06p4", t("salle des berceaux, derrière les berceaux 11 à 17", "silhouettes translucides des anciens (Odette en gilet lilas, hommes à chapeau, dames en robe) debout derrière chaque berceau", "les anciens apparaissent, fantômes bleutés alignés devant le mur du fond", "plan large depuis le bout de l'allée, plongée légère, poussée lente", "bleu glacé des silhouettes, spot froid sur le berceau 13", "silhouettes translucides, halos, vignette", "nappe grave, tic-tac à l'envers"), 5, 15, (c) => {
    const k = lisse(c.p);
    return etat(c, "mat", viser(mel3(MA(-33, 3.6, 3.6), MA(-30.5, 3.4, 3.0), k), MA(-17, 2.5, 1.2), mel(56, 52, k), 0.5, 0.4), 0.6);
  }),
  P("s06p5", t("salle des berceaux, du pied des berceaux 11 à 17", "les anciens fantômes qui rapetissent et s'enfoncent dans les berceaux, redevenus bébés", "la ville rembobine : les vieux rétrécissent et retombent dans les langes", "plan large en plongée, léger travelling latéral, secousse", "bleu glacé, flash froid au début", "silhouettes translucides, flash, secousse, vignette", "tic-tac à l'envers accéléré, carillon qui se défait"), 5, 22, (c) => {
    const k = lisse(c.p);
    return etat(c, "mat", viser(mel3(MA(-30, 3.8, 5.0), MA(-24.5, 3.6, 4.4), k), mel3(MA(-18.5, 1.8, -0.6), MA(-18.5, 1.6, -1.6), k), 54, 0.5, 0.42), 0.6);
  }),
  P("s06p6", t("cadran de la mairie, compteur d'années au-dessous, nuit", "aucun personnage", "les aiguilles tournent à toute vitesse à l'envers, l'année fond vers zéro", "contre-plongée, poussée rapide vers le compteur", "halo doré intense du cadran, ambre vif du compteur", "flou de mouvement des aiguilles, lueur, vignette forte", "tic-tac à l'envers très rapide, carillon qui se défait"), 5, 25, (c) => {
    const k = lisse(c.p);
    return etat(c, "place", viser(mel3([0.8, 7.0, -4.0], [0.3, 11.5, -10.0], k), mel3([0, 20.5, -23.9], [0, 21.0, -23.9], k), mel(54, 42, k), 0.5, 0.42), 0.65);
  }),

  // ======================= SCÈNE 7 — « À l'aube, l'horloge s'est arrêtée sur zéro. Mamie m'a souri sans savoir qui j'étais. Et toi, si tu pouvais tout recommencer sans aucun souvenir, tu accepterais ? »
  P("s07p1", t("place de la ville à l'aube, ciel pêche, tour de la mairie, pavés rosés", "habitants en robe de chambre qui regardent la tour, de dos", "le jour se lève sur une place silencieuse", "plan large depuis le bord de la place, poussée lente", "lumière pêche rasante, contre-jour doré, ombres longues", "brume rosée, vignette douce", "oiseaux, cloche grave"), 6, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, "place", viser(mel3([-9.5, 2.8, 17.5], [-6.5, 3.2, 14.5], k), [3, 12, -21], 60, 0.5, 0.45), 0.4);
  }),
  P("s07p2", t("cadran de la mairie à l'aube, compteur d'années qui atteint 0", "aucun personnage, les aiguilles seules", "les aiguilles ralentissent, vibrent et s'arrêtent net sur 12 h : le compteur affiche 0", "plan fixe en contre-plongée sur le cadran et le compteur, poussée lente", "halo doré qui s'éteint, ciel pêche derrière la tour", "vibration, flash blanc-doré à l'arrêt, secousse", "tic-tac à l'envers qui s'arrête, silence net, cloche grave"), 6, 3, (c) => {
    const k = lisse(c.p);
    return etat(c, "place", viser(mel3([0.8, 11.2, -6.5], [0.2, 13.0, -10.5], k), mel3([0, 20.8, -23.9], [0, 20.4, -23.9], k), mel(50, 44, k), 0.5, 0.45), 0.45);
  }),
  P("s07p3", t("berceau 13 à l'aube, lumière rose par les fenêtres", "bébé 13 aux lunettes cassées d'Odette, visage détendu", "bébé-Odette sourit, le regard doux, sans reconnaître Tom", "gros plan en plongée sur le visage, poussée très lente", "lumière pêche de l'aube sur le visage, reflets dorés sur les verres", "halo doux, vignette légère", "boîte à musique juste, souffle apaisé"), 6, 7, (c) => {
    const k = lisse(c.p);
    return etat(c, "mat", viser(add(FACE(13), mel(-0.15, -0.05, k), mel(1.4, 1.1, k), mel(1.0, 0.8, k)), FACE(13), mel(28, 23, k), 0.5, 0.38), 0.4);
  }),
  P("s07p4", t("côté du berceau 13, lumière rose de l'aube", "Tom, yeux embués, sourire tremblant, le doigt tenu par le bébé", "il regarde le bébé en pleurant à moitié", "plan rapproché de face, léger travelling", "lumière pêche en contre-jour, joue éclairée", "halo, vignette douce", "souffle, silence"), 6, 12, (c) => {
    const k = lisse(c.p);
    return etat(c, "mat", viser(rel(c, "tom", [mel(-1.3, -0.8, k), mel(5.3, 5.0, k), mel(4.9, 4.2, k)]), rel(c, "tom", [0, 2.5, 0]), 38, 0.5, 0.36), 0.4);
  }),
  P("s07p5", t("salle des berceaux à l'aube, rayons de soleil rose par les fenêtres", "47 bébés calmes, yeux ouverts, plus de marques rouges lumineuses", "la salle respire dans la lumière du matin", "travelling avant lent en plongée au-dessus de la rangée", "rayons peche, poussière dorée", "faisceaux volumétriques, poussière, vignette douce", "oiseaux, boîte à musique juste"), 6, 14, (c) => {
    const k = lisse(c.p);
    return etat(c, "mat", viser(mel3(MA(-34, 5.2, 4.8), MA(-27, 4.8, 3.2), k), MA(-4, 1.8, -3.8), 58, 0.5, 0.45), 0.4);
  }),
  P("s07p6", t("berceau 13 à l'aube", "le petit poing du bébé refermé sur le doigt de Tom", "il ne lâche pas le doigt", "plongée oblique depuis l'espace entre deux berceaux, le visage du bébé et son bras tendu vers le doigt, poussée lente", "lumière pêche, reflet doré", "halo doux, vignette", "souffle, boîte à musique"), 6, 19, (c) => {
    const k = lisse(c.p);
    const b = boutDoigt(c);
    return etat(c, "mat", viser(add(FACE(13), mel(2.5, 2.2, k), mel(2.9, 2.6, k), mel(1.7, 1.4, k)), add(mel3(FACE(13), b, 0.3), 0, 0.05, 0), mel(42, 36, k), 0.5, 0.4), 0.4);
  }),
  P("s07p7", t("rangée de berceaux à l'aube vue du pied des berceaux", "bébés qui tournent la tête un à un vers la caméra, yeux vides grands ouverts", "tous les bébés regardent vers nous au même instant", "plan moyen bas, poussée très lente vers la rangée", "lumière pêche rasante, ombres longues", "vignette, poussière dorée", "souffles, silence, boîte à musique qui se défait"), 6, 22, (c) => {
    const k = lisse(c.p);
    return etat(c, "mat", viser(cb(18, mel(-9.5, -8.0, k), mel(2.4, 2.1, k), mel(5.8, 5.2, k)), cb(19, 0, 0.55, -0.6), 46, 0.5, 0.3), 0.5);
  }),
  P("s07p8", t("berceau 13 à l'aube, lange lilas", "la main de Tom, le poing du bébé autour de son doigt, la marque rouge en aiguille qui apparaît sur sa main", "la marque rouge de Tom s'allume : lui aussi est marqué", "gros plan sur la main et le poing, poussée très lente, fondu au noir", "lueur rouge sur la peau, pêche de l'aube", "marque rouge qui s'allume, halo, fondu au noir final", "nappe grave, silence"), 6, 24, (c) => {
    const k = lisse(c.p);
    const b = boutDoigt(c);
    return etat(c, "mat", viser(add(b, mel(1.1, 0.9, k), mel(1.3, 1.1, k), mel(0.7, 0.4, k)), add(b, -0.1, 0.0, 0.05), mel(32, 25, k), 0.5, 0.36), 0.6, {}, { noir: true });
  }),
];
void SOUPE_ODETTE;
void SOUPE_TOM;
