/**
 * Plans du lieu « akron » (vidéo LeBron, module SANS React) — trois plages :
 *  - scène 1, mots 0–198 (toute la scène) : l'enfance à Akron (17 plans) ;
 *  - scène 6, mots 49–110 : l'école I PROMISE (6 plans) ;
 *  - scène 6, mots 198–310 + queue : la conclusion, la balle du début, la ville vue d'en haut, le titre, le fondu au noir (9 plans).
 * Chaque plan a un mouvement de caméra ; les sujets restent au-dessus de la zone des sous-titres (y < ≈ 780 px).
 */
import type { CtxGen } from "../../../../types";
import type { EtatConte } from "../../../lib";
import { PL, fondu, type PlanLongue } from "../../../longue/contrat";
import { D, lisse, mel, mel3, orbite, pos, viser, type Cam, type V3 } from "../../../cam";
import { ambDe, melHex } from "./ambiances";
import { BUREAU_VIDE, CLASSE, COULOIR, ENTREE_ECOLE } from "./monde";
import { balleFinale, etatFoot, etatTerrain } from "./histoire";

const L = "akron";
const T = (decor: string, persos: string, action: string, camera: string, lumiere: string, effets: string, son: string) =>
  `Décor : ${decor} | Personnages : ${persos} | Action/expressions : ${action} | Caméra : ${camera} | Lumière : ${lumiere} | Effets : ${effets} | Son : ${son}`;

type Opt = { vignette?: number; entree?: number; sortie?: number; flash?: [string, number]; teinte?: [string, number]; noir?: number };
/** État d'un plan : ambiance « nom » ou fondu « a|b|k » (brouillard et fond interpolés). */
function E(c: CtxGen, cam: Cam, amb: string, o: Opt = {}): EtatConte {
  const [x, y, k] = amb.split("|");
  const A = ambDe(x);
  const B = y ? ambDe(y) : A;
  const kk = y ? Math.max(0, Math.min(1, Number(k))) : 0;
  const noir = Math.max(fondu(c, o.entree ?? 0, o.sortie ?? 0), o.noir ?? 0);
  const fx: NonNullable<EtatConte["fx"]> = { vignette: o.vignette ?? 0.32 };
  if (o.teinte) fx.teinte = o.teinte;
  if (noir > 0.001) fx.noir = noir;
  if (o.flash && o.flash[1] > 0.001) fx.flash = o.flash;
  return {
    cam,
    brouillard: [melHex(A.brume[0], B.brume[0], kk), mel(A.brume[1], B.brume[1], kk), mel(A.brume[2], B.brume[2], kk)],
    ciel: melHex(A.fond, B.fond, kk),
    ambiance: y ? `${x}|${y}|${kk.toFixed(3)}` : x,
    fx,
  };
}
const ev = (c: CtxGen) => D(c).ev as Record<string, number>;
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

export const PLANS: PlanLongue[] = [
  // ============================================================ SCÈNE 1 — ENFANCE À AKRON
  PL(L, "s01a1", T("rue résidentielle d'Akron au crépuscule d'hiver : maisons de bois à pignon et grands porches, poteaux électriques et fils, arbres, fenêtres chaudes", "aucun (la maison bleue de Gloria, fenêtres de l'étage allumées)", "naissance de LeBron Raymone James : cartons « AKRON — OHIO » puis « 30 DÉCEMBRE 1984 »", "grue qui descend au-dessus de la rue vers la maison bleue", "crépuscule bleu, fenêtres et lampadaires chauds", "neige légère, transition orange depuis la balle de l'introduction", "vent d'hiver doux, carillon léger sur la date"), 1, 0, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-1, 30, 34], [-11, 9.5, 2.5], k), mel3([-20, 4, -26], [-20, 6.4, -20], k), mel(50, 42, k), 0.5, 0.62), "neige", { flash: ["#F08A28", Math.max(0, 1 - c.t / 0.8)], vignette: 0.4 });
  }),
  PL(L, "s01a2", T("porche de la première maison (bois bleu passé), marches, jardin", "Gloria (pull prune) assise au bord du porche, son fils tout petit debout devant elle", "fils unique, mère célibataire : ils se sourient", "travelling avant bas depuis le trottoir", "fin d'après-midi chaude", "poussière dorée", "oiseaux, vent dans les feuilles"), 1, 14, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-15.0, 3.1, -3.6], [-17.2, 2.9, -6.8], k), [-21.0, 1.4, -15.0], mel(40, 35, k), 0.5, 0.42), "jour", { vignette: 0.36 });
  }),
  PL(L, "s01a3", T("arrêt de bus du quartier (abri, banc), rue, maisons", "Gloria et l'enfant qui attendent ; un bus de ville générique arrive", "ils n'ont pas de voiture : ils attendent le bus", "travelling latéral lent depuis le trottoir sud", "fin d'après-midi", "poussière dorée", "moteur et freins du bus, rue"), 1, 25, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([12.5, 3.4, 2.6], [7.0, 3.0, 3.6], k), mel3([-6.5, 1.8, 8.4], [-7.5, 1.9, 8.2], k), 40, 0.5, 0.44), "jour");
  }),
  PL(L, "s01a4", T("rangée de logements tous différents (petit immeuble de briques, pavillon, maison à deux portes, maison mobile, maison de bois), piles de cartons devant chacun", "Gloria et l'enfant, cartons dans les bras, qui réapparaissent devant chaque logement", "aucune stabilité : l'enfant ne sait pas où il va vivre (défilé symbolique des déménagements)", "long travelling latéral continu le long de la rue", "fin d'après-midi", "apparitions en fondu", "pas, cartons posés, souffle"), 1, 35, (c) => {
    const x = mel(-99, -17, c.p);
    return E(c, viser([x, 4.6, -1.2], [x + 2.5, 3.0, 12.4], 46, 0.5, 0.45), "jour");
  }),
  PL(L, "s01a5", T("vieille école primaire de briques, cour, mât ; trottoir", "l'enfant de dos sur le trottoir, un carton à ses pieds ; des écoliers avec sacs entrent à l'école", "l'instabilité pèse sur l'école : il regarde les autres entrer", "travelling avant lent par-dessus son épaule", "fin d'après-midi", "poussière dorée", "cloche d'école lointaine, pas"), 1, 53, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-112.8, 2.7, -1.6], [-114.4, 2.5, 0.8], k), mel3([-120.5, 3.6, 26], [-121.5, 3.4, 24], k), 46, 0.5, 0.42), "jour", { vignette: 0.38 });
  }),
  PL(L, "s01a6", T("salle de classe des années 1990 : pupitres, tableau vert, fenêtres ensoleillées", "élèves assis de dos ; un pupitre reste vide dans un rayon de soleil", "en CM1, LeBron manque 83 jours d'école : « 83 JOURS » s'écrit au tableau", "travelling avant lent vers le pupitre vide", "rayon de soleil chaud, poussière", "poussière dans le rayon", "salle silencieuse, craie"), 1, 59, (c) => {
    const k = lisse(c.p);
    const [cx, , cz] = CLASSE;
    return E(c, viser(mel3([cx + 6.2, 4.6, cz + 6.6], [cx + 5.0, 3.9, cz + 4.6], k), mel3(plus(BUREAU_VIDE, [0, 1.6, 0]), [cx + 0.8, 2.6, cz - 5.5], k), mel(52, 48, k), 0.5, 0.5), "classe", { vignette: 0.42 });
  }),
  PL(L, "s01a7", T("terrain vague entre deux maisons : longue table nappée, bancs, plats, guirlandes lumineuses", "familles voisines, Gloria et l'enfant à table, un voisin debout, deux enfants", "d'autres familles d'Akron aident sa mère à l'élever : repas partagé, sourires", "orbite lente autour de la table", "heure dorée, ampoules chaudes", "guirlandes", "rumeur de repas sans paroles, couverts"), 1, 66, (c) => {
    const k = lisse(c.p);
    return E(c, viser(orbite([-38, 0, -20], mel(11.5, 10, k), mel(0.25, 0.85, k), mel(5.0, 4.4, k)), [-38, 1.8, -20], 46, 0.5, 0.46), "dore");
  }),
  PL(L, "s01a8", T("rue, immeuble de briques de trois niveaux, auvent d'entrée", "Gloria (clé dorée à la main) et l'enfant (un carton dans les bras)", "en sixième, ils arrivent devant l'appartement : la clé brille", "travelling qui suit leur marche puis se resserre sur la clé", "heure dorée", "éclat de la clé", "pas, clés qui tintent"), 1, 74, (c) => {
    const k = lisse(c.p);
    const g = pos(c, "akron.gloria_appart");
    return E(c, viser(mel3([-80, 3.8, 3.5], [-73.2, 3.4, -5.6], k), mel3(plus(g, [1.0, 2.2, 0]), plus(g, [0.4, 2.3, -0.6]), k), mel(46, 38, k), 0.5, 0.45), "dore");
  }),
  PL(L, "s01a9", T("porte de l'appartement, auvent, piles de cartons", "Gloria et l'enfant de dos", "la porte s'ouvre sur une lumière chaude ; ils entrent : ils y vivront jusqu'à la fin du lycée", "travelling avant derrière eux jusqu'au seuil", "lumière chaude qui sort de la porte", "lumière dorée", "serrure, porte qui grince doucement"), 1, 89, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-74.0, 3.8, -6.2], [-75.4, 3.4, -11.6], k), mel3([-76, 2.8, -19], [-76, 2.6, -20], k), mel(44, 40, k), 0.5, 0.44), "dore");
  }),
  PL(L, "s01a10", T("terrain de basket du quartier (asphalte, lignes délavées, grillage, deux paniers)", "l'enfant (t-shirt bleu ciel, short brique)", "un ballon roule jusqu'à ses pieds ; sur « le sport », il le ramasse", "caméra au ras du sol qui suit le ballon puis se relève vers l'enfant", "heure dorée rasante", "poussière dorée", "ballon qui roule, rebond"), 1, 105, (c) => {
    const k = lisse(c.p);
    const b = etatTerrain(c.T, ev(c)).balle ?? [62, 0.3, -24];
    return E(c, viser(mel3([49, 0.9, -33.5], [56.6, 1.8, -29.6], k), mel3(plus(b, [0, 0.5, 0]), [62.6, 1.5, -24.4], lisse(Math.max(0, (c.p - 0.45) / 0.55))), mel(42, 38, k), 0.5, 0.48), "dore");
  }),
  PL(L, "s01a11", T("jardin devant la première maison, petit panier en plastique (poteau rouge, panneau bleu)", "le petit de deux ans, Gloria qui le regarde depuis le porche", "à deux ans, il tire déjà sur un petit panier en plastique", "travelling latéral bas à hauteur d'enfant", "souvenir : lumière douce et chaude", "vignette marquée, poussière dorée", "petite balle en mousse, cercle en plastique"), 1, 122, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-10.2, 1.9, -3.6], [-12.6, 1.8, -4.0], k), [-16.4, 1.3, -10.6], mel(42, 38, k), 0.5, 0.44), "souvenir", { vignette: 0.5, teinte: ["#FFC890", 0.12] });
  }),
  PL(L, "s01a12", T("terrain du quartier", "l'enfant, deux copains (un défend, un attend le rebond)", "en grandissant, il joue au basketball : dribble, tir", "orbite autour du joueur", "heure dorée", "poussière dorée", "rebonds, baskets qui crissent, filet"), 1, 139, (c) => {
    const k = lisse(c.p);
    return E(c, viser(orbite([68.5, 0, -25.2], mel(13, 11, k), mel(-0.75, -0.25, k), mel(4.6, 4.0, k)), [68.5, 2.4, -25.2], 46, 0.5, 0.45), "dore");
  }),
  PL(L, "s01a13", T("terrain de football américain (herbe, lignes blanches, poteaux en H jaunes, petits gradins)", "l'enfant (receveur), un quarterback, deux défenseurs (couleurs génériques)", "il joue aussi au football américain : passe, réception, course rapide (capacités physiques remarquables)", "travelling latéral qui suit sa course", "heure dorée", "poussière dorée", "pas sur l'herbe, ballon qui siffle, réception"), 1, 145, (c) => {
    const f = etatFoot(c.T, ev(c));
    const x = f.lbj.p[0];
    const k = lisse(c.p);
    return E(c, viser([x - 7, mel(3.2, 2.6, k), f.lbj.p[2] + 9.5], [x + 0.5, 1.1, f.lbj.p[2] - 0.5], mel(46, 42, k), 0.5, 0.46), "dore");
  }),
  PL(L, "s01a14", T("terrain du quartier vu de la ligne de fond, près du panier", "l'enfant seul qui tire encore et encore", "le basketball devient plus qu'un simple jeu", "travelling latéral en plongée douce depuis la ligne de fond", "soleil qui se couche, les projecteurs s'allument", "faisceaux naissants", "rebonds, filet"), 1, 158, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([70.4, 4.8, -18.8], [71.2, 4.3, -21.6], k), [66.0, 1.6, -27.8], 46, 0.5, 0.48), `dore|soir|${k.toFixed(3)}`);
  }),
  PL(L, "s01a15", T("terrain du quartier à la nuit tombante, projecteurs allumés", "l'enfant", "progresser, apprendre, construire son avenir : dribbles appliqués puis tir réussi", "orbite basse face à lui", "heure bleue, halos des projecteurs", "faisceaux, halos", "dribbles réguliers, filet"), 1, 166, (c) => {
    const k = lisse(c.p);
    return E(c, viser(orbite([66.4, 0, -27.2], mel(9.2, 8.2, k), mel(2.6, 2.0, k), mel(2.6, 3.3, k)), [66.6, 1.9, -27.0], 44, 0.5, 0.42), "soir");
  }),
  PL(L, "s01a16", T("le quartier d'Akron vu de haut : terrain, rue, maisons, lampadaires", "l'enfant, tout petit, au milieu du terrain", "personne ne peut encore imaginer jusqu'où il ira", "grue qui s'élève et recule", "heure bleue, ville qui s'allume", "lumières de la ville", "vent, ville lointaine"), 1, 179, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([60, 5.5, -7], [44, 36, 26], k), mel3([64.5, 1.2, -25.5], [62, 0, -40], k), mel(46, 54, k), 0.5, mel(0.5, 0.42, k)), "soir");
  }),
  PL(L, "s01a17", T("couloir d'école (casiers bleus, néons) qui s'ouvre sur un gymnase très lumineux", "l'enfant de dos ; deux entraîneurs (silhouettes) dans l'encadrement qui se retournent vers lui", "son talent commence à attirer l'attention", "travelling qui le suit dans le couloir jusqu'aux portes", "néons, puis lumière blanche du gymnase", "lumière qui déborde, fondu", "pas dans le couloir, portes battantes, rumeur du gymnase"), 1, 191, (c) => {
    const k = lisse(c.p);
    const g = pos(c, "akron.lbj_couloir");
    return E(c, viser(plus(g, [0.6, mel(3.0, 2.6, k), mel(7.5, 6.0, k)]), [COULOIR[0], 2.4, COULOIR[2] - 44], mel(52, 46, k), 0.5, 0.46), "couloir", { sortie: 0.7, vignette: 0.36 });
  }),

  // ============================================================ SCÈNE 6 — L'ÉCOLE I PROMISE (mots 49–110)
  PL(L, "s06a1", T("terrain du quartier d'Akron, vide, un matin d'été", "aucun (un ballon posé au pied du poteau)", "son héritage ne se construit pas uniquement sur les terrains", "travelling bas du ballon qui se relève vers la rue", "matin d'été lumineux", "poussière dorée", "oiseaux, vent léger"), 6, 49, (c) => {
    const k = lisse(c.p);
    // la visée pivote (direction interpolée) du ballon vers la rue : la cible ne traverse jamais la caméra
    const cam = mel3([70.2, 1.0, -19.6], [64, 5.4, -15.6], k);
    const dir = (q: [number, number, number]) => { const d = [q[0] - cam[0], q[1] - cam[1], q[2] - cam[2]]; const n = Math.hypot(d[0], d[1], d[2]) || 1; return d.map((v) => v / n); };
    const d0 = dir([73.0, 0.5, -23.2]), d1 = dir([34, 3.2, 8]);
    const dm = d0.map((v, i) => v * (1 - k) + d1[i] * k);
    const cible = [cam[0] + dm[0] * 20, cam[1] + dm[1] * 20, cam[2] + dm[2] * 20] as [number, number, number];
    return E(c, viser(cam, cible, mel(40, 48, k), 0.5, 0.48), "promise", { entree: 0.3 });
  }),
  PL(L, "s06a2", T("trottoir de la rue d'Akron, maisons de bois", "cinq enfants avec sacs à dos, deux adultes qui les accompagnent", "2011 : la fondation imagine le programme I PROMISE (cartons « 2011 », « I PROMISE »)", "travelling arrière devant le groupe qui marche", "matin d'été", "poussière dorée", "pas, oiseaux"), 6, 60, (c) => {
    const k = lisse(c.p);
    const f = pos(c, "akron.f2");
    return E(c, viser(plus(f, [mel(15, 12, k), 3.4, 6.5]), plus(f, [0, 1.2, -0.4]), 42, 0.5, 0.55), "promise");
  }),
  PL(L, "s06a3", T("salle de classe claire, vide après les cours", "une adulte penchée vers un élève, un livre ouvert sur le pupitre", "accompagner des enfants d'Akron en difficulté scolaire", "travelling avant lent face à eux", "lumière claire de l'après-midi", "aucun", "page qui tourne, salle calme"), 6, 69, (c) => {
    const k = lisse(c.p);
    const b = BUREAU_VIDE;
    return E(c, viser(mel3(plus(b, [-2.4, 3.2, -5.6]), plus(b, [-1.4, 2.8, -4.2]), k), plus(b, [0.6, 1.9, 0.6]), mel(42, 38, k), 0.5, 0.44), "classe2018");
  }),
  PL(L, "s06a4", T("école publique I PROMISE : façade claire, grandes baies, auvent violet, lettres « I PROMISE » ; cour pleine d'enfants", "≈ 240 élèves suggérés par la cour pleine", "30 juillet 2018 : l'école ouvre (carton « 30 JUILLET 2018 — AKRON, OHIO »)", "grue qui s'élève depuis la rue vers la façade", "matin d'été lumineux", "poussière dorée", "rumeur joyeuse de cour sans paroles"), 6, 78, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([76, 3.4, -1], [76, 9.5, 5.5], k), mel3([76, 6.5, 32], [76, 8.4, 32], k), mel(52, 46, k), 0.5, 0.56), "promise");
  }),
  PL(L, "s06a5", T("entrée de l'école I PROMISE, portes vitrées, auvent violet, cour pleine", "LeBron adulte en costume bleu nuit à côté de l'entrée ; une file d'élèves qui entre", "les portes s'ouvrent : les élèves entrent, il les accueille d'un geste (sans discours)", "travelling en arc de la cour vers l'entrée", "matin d'été", "lumière chaude dans l'entrée", "portes qui coulissent, pas d'enfants, rumeur"), 6, 86, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([62.5, 4.6, 18.0], [65.5, 4.0, 21.0], k), mel3([72.4, 2.4, 29.0], [72.8, 2.4, 29.2], k), mel(46, 41, k), 0.5, 0.46), "promise");
  }),
  PL(L, "s06a6", T("la salle de classe (la même qu'au chapitre 1), claire et pleine", "élèves à tous les pupitres ; le dernier élève s'assoit au pupitre qui était vide ; LeBron adulte debout près du mur, l'institutrice au tableau", "le garçon qui avait manqué tant de jours d'école ouvre une école dans sa ville", "même cadrage qu'au chapitre 1, puis recul en hauteur", "lumière claire", "aucun", "chaise qui glisse, salle vivante"), 6, 98, (c) => {
    const k = lisse(c.p);
    const [cx, , cz] = CLASSE;
    return E(c, viser(mel3([cx + 5.0, 3.9, cz + 4.6], [cx + 6.4, 5.4, cz + 6.6], k), mel3(plus(BUREAU_VIDE, [0, 1.4, -0.4]), [cx - 1.6, 1.6, cz - 2.2], k), mel(46, 54, k), 0.5, 0.48), "classe2018");
  }),

  // ============================================================ SCÈNE 6 — CONCLUSION (mots 198–310 + queue)
  PL(L, "s06b1", T("terrain du quartier d'Akron au crépuscule, soleil bas au bout du terrain", "les quatre âges de LeBron en silhouettes (enfant, adolescent en vert, jeune pro en bordeaux, adulte en or), l'un derrière l'autre", "son histoire ne se résume pas à des titres : quatre âges qui marchent vers le soleil couchant", "travelling avant lent derrière eux, contre-jour", "crépuscule doré et rose, contre-jour", "halo du soleil", "pas lents, vent du soir"), 6, 198, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([75.0, 1.8, -22.2], [72.8, 1.9, -22.6], k), [40, 3.6, -25.4], 46, 0.5, 0.5), "crepuscule", { vignette: 0.4 });
  }),
  PL(L, "s06b2", T("trottoir de la rue d'Akron au crépuscule, maisons, poteaux électriques", "Gloria et son fils, côte à côte", "un enfant d'Akron élevé par une mère seule qui a dû surmonter de nombreuses difficultés", "travelling arrière devant eux", "crépuscule chaud, fenêtres qui s'allument", "aucun", "pas sur le trottoir, oiseaux du soir"), 6, 216, (c) => {
    const k = lisse(c.p);
    const g = pos(c, "akron.gloria_fin");
    return E(c, viser(plus(g, [-8.6, mel(3.4, 3.0, k), 3.0]), plus(g, [0, 1.9, -0.5]), 42, 0.5, 0.44), "crepuscule");
  }),
  PL(L, "s06b3", T("terrain du quartier sous une pluie fine, ombres longues", "LeBron adulte (costume bleu nuit), seul, tête baissée", "pression immense, défaites, critiques, décisions controversées : évoquées sobrement", "travelling avant lent et lointain", "gris-bleu, lampadaires faibles", "pluie fine", "pluie, vent"), 6, 234, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([48.6, 4.6, -14.8], [52.4, 3.6, -18.0], k), [58, 2.4, -25.4], mel(40, 36, k), 0.5, 0.46), "pluie", { vignette: 0.48 });
  }),
  PL(L, "s06b4", T("le même terrain : la pluie cesse, des lumières dorées montent du sol", "LeBron adulte qui relève la tête", "titres, records, projets éducatifs : la lumière revient", "orbite lente qui passe devant lui", "pluie → lumière dorée", "particules dorées ascendantes", "pluie qui s'arrête, scintillements"), 6, 248, (c) => {
    const k = lisse(c.p);
    const kk = lisse(Math.min(1, c.t / 2.0));
    return E(c, viser(orbite([58, 0, -25.4], mel(9.5, 7.5, k), mel(2.25, 2.95, k), mel(3.8, 3.0, k)), [58, 2.6, -25.4], 44, 0.5, 0.42), `pluie|or|${kk.toFixed(3)}`, { vignette: 0.4 });
  }),
  PL(L, "s06b5", T("grand plan du quartier : le terrain à gauche, la rue, l'école I PROMISE éclairée à droite", "LeBron adulte, tout petit au centre du terrain, qui se tourne vers l'école", "une question : que faire de sa réussite une fois au sommet ? (plan large silencieux)", "lent travelling latéral en hauteur", "crépuscule doré", "lumières de la ville", "silence, vent léger"), 6, 260, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([4, 15, -1], [13, 16.5, -2], k), [62, 2, 4], 54, 0.5, 0.46), "crepuscule", { vignette: 0.42 });
  }),
  PL(L, "s06b6", T("l'école I PROMISE au crépuscule, baies et lettres éclairées", "LeBron adulte de dos dans la cour, qui regarde l'école", "une partie de la réponse se trouve à Akron, dans une école", "travelling avant vers la façade, par-dessus son épaule", "crépuscule, fenêtres chaudes", "lueur des lettres", "vent léger, rumeur lointaine"), 6, 280, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([73.6, 3.8, 3.0], [74.2, 4.4, 9.5], k), mel3([75.6, 6.4, 32], [76, 7.6, 32], k), mel(48, 42, k), 0.5, 0.48), "or");
  }),
  PL(L, "s06b7", T("le terrain d'Akron à la tombée de la nuit", "aucun : la balle cubique orange du début", "la balle du début rebondit au ralenti sur l'asphalte d'Akron", "caméra au ras du sol qui accompagne la balle", "crépuscule qui bascule vers la nuit", "ralenti, halo orange", "rebonds amples et lents"), 6, 295, (c) => {
    const k = lisse(c.p);
    const b = balleFinale(c.T, ev(c)).p;
    return E(c, viser(mel3([65.4, 1.0, -17.6], [62.6, 1.4, -17.2], k), [b[0], Math.max(1.0, b[1] * 0.7), b[2]], 42, 0.5, 0.5), `crepuscule|nuit|${(0.15 * k).toFixed(3)}`);
  }),
  PL(L, "s06b8", T("le terrain d'Akron, la rue et les maisons qui s'allument", "l'enfant qui attrape la balle, sa mère près de lui", "d'autres cherchent aussi à changer quelque chose autour d'eux", "la caméra recule et monte au-dessus du quartier", "crépuscule → nuit", "lumières de la ville", "balle attrapée, vent"), 6, 301, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([57.2, 3.0, -15.2], [50, 22, 8], k), mel3([60.6, 1.6, -22.6], [61, 0, -26], k), mel(44, 50, k), 0.5, mel(0.44, 0.5, k)), `crepuscule|nuit|${(0.15 + 0.45 * c.p).toFixed(3)}`);
  }),
  PL(L, "s06b9", T("Akron vu de très haut, la nuit : rues, maisons, lumières de la ville, étoiles", "aucun", "titre final « L'HISTOIRE DU GARÇON D'AKRON », puis fondu au noir complet", "la caméra continue de monter et de reculer au-dessus de la ville", "nuit étoilée, fenêtres chaudes", "titre, fondu au noir", "vent nocturne qui s'éteint"), 6, 311, (c) => {
    const k = lisse(c.p);
    const noir = Math.max(0, Math.min(1, (c.t - (c.d - 2.6)) / 2.2));
    return E(c, viser(mel3([50, 22, 8], [24, 74, 70], k), mel3([61, 0, -26], [70, 0, -50], k), mel(50, 58, k), 0.5, 0.5), `crepuscule|nuit|${Math.min(1, 0.6 + 0.4 * k * 2).toFixed(3)}`, { noir, vignette: 0.45 });
  }, { continu: true }),
];
void ENTREE_ECOLE;
