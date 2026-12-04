/**
 * « Règle n°1 » — mise en scène plan par plan (récit : histoires/recits/regle-toise.json). Chaque plan démarre sur un mot [scène, mot] (scène 1 = indice 0).
 * Quatre lieux : la place de la Toise (scènes 1, 2, 9 + un retour en scène 7), la cuisine (scènes 3 à 8), la chambre du fils (une image-clé en scène 3) et
 * la chambre de la mère (scène 4). Images-clés : la toise 1,60 / 1,59 (s01p5-p6), les indices en vrai (s04p3 → s04p8), le cadre de porte et ses deux
 * colonnes de traits (s05p3 → s05p7), « 2 m 57 » puis le time-lapse (s06p2 → s06p6), les talons retirés (s07p3 → s07p5), les pieds nus (s09p2 → s09p8).
 */
import type { PlanGen } from "../../types";
import { D, P, entre, lisse, mel, mel3, orb, plus, secousse, viser, type Cam, type V3 } from "../cam";
import type { EtatConte } from "../lib";
import { acteurAff } from "./persos";
import { cu, fi, me, pl } from "./monde";
import type { Lieu } from "./Decor";

type Ev = Record<string, number>;
const evD = (c: { data: unknown }) => (c.data as { ev: Ev }).ev;
const finN = (c: { data: unknown }) => (c.data as { finNarration: number }).finNarration;
const K = (x: number, y: number, z: number): V3 => cu(x, y, z);
const F = (x: number, y: number, z: number): V3 => fi(x, y, z);
const M = (x: number, y: number, z: number): V3 => me(x, y, z);
const L = (x: number, y: number, z: number): V3 => pl(x, y, z);
const eclat = (T: number, t0: number, amp: number, dur = 0.14) => amp * entre(T, t0 - 0.03, t0) * (1 - entre(T, t0 + 0.02, t0 + dur));

/** Point dans le repère de l'acteur DESSINÉ (cap, pose et semelles retouchés) : +z devant lui, -x sa droite. */
function relA(c: { T: number; data: unknown }, id: string, v: V3): V3 {
  const a = acteurAff(D(c as never), id, c.T);
  if (!a) return v;
  const e = a.echelle;
  return [a.p[0] + (v[0] * Math.cos(a.ry) + v[2] * Math.sin(a.ry)) * e, a.p[1] + v[1] * e, a.p[2] + (-v[0] * Math.sin(a.ry) + v[2] * Math.cos(a.ry)) * e];
}
const posA = (c: { T: number; data: unknown }, id: string): V3 => acteurAff(D(c as never), id, c.T)?.p ?? [0, 0, 0];
const teteA = (c: { T: number; data: unknown }, id: string, h = 2.4): V3 => relA(c, id, [0, h, 0]);
/** Gros plan de visage devant l'acteur dessiné. */
function faceA(c: { T: number; p: number; data: unknown }, id: string, dist: [number, number], haut = 2.6, cote = 0, fov = 34, cible = 2.4, sy = 0.4): Cam {
  const k = lisse(c.p);
  return viser(relA(c, id, [cote, haut, mel(dist[0], dist[1], k)]), relA(c, id, [0, cible, 0]), fov, 0.5, sy);
}

// ------------------------------------------------------------------ Ambiances
const FOND: Record<string, [[string, number, number], string]> = {
  jour: [["#E9B676", 90, 330], "#EFC088"],
  crepuscule: [["#7B7FA6", 70, 280], "#7B84AC"],
  cuisine: [["#5A3A24", 45, 120], "#5A3A24"],
  fils: [["#26304F", 40, 100], "#26304F"],
  mere: [["#2B2742", 40, 100], "#2B2742"],
};
const SECOUSSES: Array<[string, number]> = [["tampon", 0.06], ["toise160", 0.035], ["trait257", 0.05], ["talonsRetires", 0.015]];
function etat(c: { T: number; data: unknown }, lieu: Lieu, cam: Cam, vignette = 0.38, extra: Partial<EtatConte> = {}): EtatConte {
  const ev = evD(c);
  const cle = lieu === "place" ? (c.T >= ev.crepuscule ? "crepuscule" : "jour") : lieu === "cuisine" ? "cuisine" : lieu;
  const [brouillard, ciel] = FOND[cle];
  let sh = 0;
  for (const [k, amp] of SECOUSSES) {
    const u = c.T - ev[k];
    if (u >= -0.01 && u < 0.5) sh += amp * Math.exp(-Math.max(0, u) * 11);
  }
  const cam2 = sh > 0.002 ? { ...cam, pos: plus(cam.pos, secousse(c.T, sh)) } : cam;
  const flash = Math.max(eclat(c.T, ev.toise160, 0.35, 0.22), eclat(c.T, ev.cm1, 0.3, 0.22), eclat(c.T, ev.tampon, 0.3, 0.16), eclat(c.T, ev.trait257, 0.4, 0.3), eclat(c.T, ev.talonsRetires + 0.5, 0.18, 0.2));
  const noir = c.T >= finN(c) - 0.02 ? lisse(entre(c.T, finN(c) - 0.02, finN(c) + 0.55)) : 0;
  const fx = { vignette, ...(flash > 0.01 ? { flash: ["#FFE2A8", Math.min(0.55, flash)] as [string, number] } : {}), ...(noir > 0 ? { noir } : {}), ...(extra.fx ?? {}) };
  return { cam: cam2, brouillard, ciel, ...extra, fx };
}
/** Titre normalisé d'un plan (sert au storyboard livré). */
const t = (decor: string, perso: string, action: string, camera: string, lumiere: string, effets: string, son: string) => `Décor : ${decor} | Personnages : ${perso} | Action/expressions : ${action} | Caméra : ${camera} | Lumière : ${lumiere} | Effets : ${effets} | Son : ${son}`;

const PLACE = "place de la Toise : pavés ocre, maisons à colombages rouille et ambre, bannières à la règle, fanions, grand portique de bois et laiton (plaque « RÈGLE N°1 », colonne graduée), hôtel de ville et sa tour";
const CUISINE = "cuisine ambrée à très haut plafond : papier peint à fleurs, plan de travail et étagères trop hauts, table ronde, tabouret, poêle, fenêtre à rideaux";
const FAMILLES = "file de familles (mères en chapeaux et talons, enfants plus petits que leur mère), le Toiseur au long manteau gris et chapeau haut";
const MERE = "la mère (robe verte trop longue qui traîne, tablier, chignon, talons-plateformes)";
const FILS = "le garçon de 12 ans (pull moutarde, culotte brune, cheveux noirs en épis)";

export const PLANS: PlanGen[] = [
  // ======================= SCÈNE 1 — « Règle numéro un de la ville : un enfant ne doit jamais dépasser sa mère. Et moi, il ne me reste qu'un centimètre. »
  P("s01p1", t(PLACE, FAMILLES, "la place un dimanche, tout le monde regarde vers la grande Toise : « Règle numéro un »", "grue qui descend sur la place, large puis rapprochée", "soleil bas ambré, rais de lumière, contre-jour doux", "poussière dorée, fanions, feuilles d'automne", "cloche d'église lointaine, Numbers qui démarre, murmure de place"), 0, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, "place", viser(mel3(L(-26, 21, 34), L(-14, 8.5, 24), k), L(0, 3.4, -6), mel(68, 58, k), 0.5, 0.46), 0.4);
  }),
  P("s01p2", t("portique de la Toise vu d'en dessous : plaque « RÈGLE N°1 » en laiton, poteaux ferrés, tour de l'hôtel de ville derrière", "familles à l'avant-plan flou", "la plaque règne sur la place : « de la ville »", "contre-plongée, poussée lente vers la plaque", "contre-jour doré, laiton qui brille", "flare, poussière", "l'arpège de Numbers, cloche lointaine"), 0, 7, (c) => {
    const k = lisse(c.p);
    return etat(c, "place", viser(mel3(L(-9.5, 1.4, 11), L(-6.5, 1.8, 6.5), k), L(0, 6.8, -6.2), mel(62, 56, k), 0.5, 0.45), 0.4);
  }),
  P("s01p3", t("estrade de la Toise, deux stalles de bois", `${FILS} et ${MERE}, côte à côte sur l'estrade`, "elle est plus grande que lui : « un enfant ne doit jamais dépasser sa mère »", "travelling latéral de la mère vers le garçon, caméra mobile", "lumière rasante ambrée, ombres longues", "vignette douce", "l'arpège se fige sur « jamais », note de piano tenue"), 0, 11, (c) => {
    const k = lisse(c.p);
    return etat(c, "place", viser(mel3(L(6.5, 3.6, 4.2), L(-3.5, 3.6, 3.6), k), mel3(teteA(c, "mere", 2.2), teteA(c, "fils", 2.2), k), 50, 0.5, 0.42), 0.4);
  }),
  P("s01p4", t("estrade, fond de planches de bois", `${FILS}, de face`, "il serre les dents, le regard levé vers sa mère : « Et moi »", "gros plan du visage, léger recul", "contre-jour doré sur les cheveux", "vignette", "piano seul, tenu"), 0, 14, (c) => etat(c, "place", faceA(c, "fils", [4.2, 3.5], 2.5, 0.35, 36), 0.45)),
  P("s01p5", t("colonne graduée de la Toise, plaques de laiton « 1,59 » à gauche et « 1,60 » à droite", "le portique seul, les deux curseurs en haut du cadre", "deux cotes s'affichent : l'écart est minuscule : « il ne me reste »", "plan frontal, poussée lente vers la colonne", "laiton éclairé, lampes d'alerte rouges", "éclat doré, lampes rouges qui pulsent", "tick de règle, note grave, claquement de laiton"), 0, 17, (c) => {
    const k = lisse(c.p);
    return etat(c, "place", viser(mel3(L(0.2, 4.9, 0.4), L(0.1, 4.95, -1.6), k), L(0, 4.95, -5.9), mel(52, 44, k), 0.5, 0.46), 0.4);
  }),
  P("s01p6", t("colonne graduée de la Toise, un centimètre magnifié", "pointeurs de laiton et repère rouge entre 1,59 et 1,60", "le repère rouge entre les deux pointeurs : « qu'un centimètre »", "très gros plan, poussée rapide vers l'écart", "lueur rouge sur le laiton", "flash doré, vignette forte", "un tick de règle puis note grave sur « centimètre »"), 0, 22, (c) => {
    const k = lisse(c.p);
    return etat(c, "place", viser(mel3(L(0.0, 4.95, -2.4), L(0.0, 4.95, -3.1), k), L(0, 4.95, -5.85), mel(46, 36, k), 0.5, 0.47), 0.5);
  }),

  // ======================= SCÈNE 2 — « Chaque dernier dimanche du mois, les familles passent à la Toise : l'enfant d'un côté, la mère de l'autre. Les mères des enfants qui ont dépassé ? Jamais revues. »
  P("s02p1", t(PLACE, "cinq familles en file (une mère, un enfant), badauds", "la file avance vers l'estrade : « Chaque dernier dimanche du mois »", "travelling latéral le long de la file, grande plongée légère", "soleil bas, longues ombres bleutées", "feuilles, poussière dorée", "murmure de foule, pas sur pavés"), 1, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, "place", viser(mel3(L(-13, 3.6, 22), L(-6.5, 4.0, 15), k), mel3(L(0, 3.0, 7), L(0, 3.3, 0), k), mel(62, 58, k), 0.5, 0.45), 0.38);
  }),
  P("s02p2", t(PLACE, "files de familles vues de dos, tous les enfants sous leur mère", "ils avancent, mères en hauteur : « les familles passent à la Toise »", "steadicam bas derrière la file, léger travelling avant", "contre-jour, silhouettes dorées", "poussière, vignette", "pas sur pavés, grincement de la toise"), 1, 3, (c) => {
    const k = lisse(c.p);
    return etat(c, "place", viser(mel3(L(-1.4, 1.8, 22), L(-0.6, 2.0, 14), k), L(0, 3.2, 1), 56, 0.5, 0.44), 0.4);
  }),
  P("s02p3", t("portique de la Toise et plaque « RÈGLE N°1 », ciel ambré", "le Toiseur minuscule sur l'estrade", "la Toise domine la place : « Toise »", "contre-plongée depuis les marches, légère montée", "contre-jour, laiton incandescent", "flare, vignette", "claquement de règle, grincement de la toise"), 1, 7, (c) => {
    const k = lisse(c.p);
    return etat(c, "place", viser(mel3(L(0.0, 0.9, 1.3), L(0.4, 1.2, 0.0), k), mel3(L(0, 7.2, -6.2), L(0, 6.2, -6.0), k), mel(76, 70, k), 0.5, 0.44), 0.42);
  }),
  P("s02p4", t("stalle de gauche de l'estrade, curseur de bois au-dessus", FILS, "le curseur descend sur sa tête et l'écrase : « l'enfant d'un côté »", "plan moyen de trois quarts, poussée lente", "lumière rasante, ombre du curseur sur le visage", "vignette", "grincement de bois, claquement du curseur"), 1, 12, (c) => {
    const k = lisse(c.p);
    return etat(c, "place", viser(mel3(L(-9.0, 4.5, -0.6), L(-7.4, 4.3, -1.7), k), mel3(L(-4.6, 3.6, -5.0), teteA(c, "fils", 2.6), k), mel(44, 38, k), 0.5, 0.45), 0.42);
  }),
  P("s02p5", t("stalle de droite de l'estrade, curseur de bois au-dessus", `${MERE} ; le Toiseur au pupitre derrière elle`, "le curseur se pose sur son chignon, le Toiseur note : « la mère de l'autre »", "plan moyen de trois quarts, poussée lente", "lumière rasante ambrée", "vignette", "grincement de bois, plume qui gratte"), 1, 15, (c) => {
    const k = lisse(c.p);
    return etat(c, "place", viser(mel3(L(9.0, 4.5, -0.6), L(7.4, 4.3, -1.7), k), mel3(L(4.6, 3.7, -5.0), teteA(c, "mere", 2.6), k), mel(44, 38, k), 0.5, 0.45), 0.42);
  }),
  P("s02p6", t("pupitre du Toiseur, grand registre ouvert", "le Toiseur (chapeau haut, manteau gris, moustache grise) qui lève son tampon", "il abat le tampon sur le registre : « les enfants qui ont dépassé »", "gros plan de trois quarts, secousse au coup", "lumière rasante, ombres dures", "flash doré, secousse, lampes d'alerte rouges", "claquement de règle et de tampon, mineur sourd"), 1, 19, (c) => etat(c, "place", faceA(c, "toiseur", [7.4, 5.6], 3.7, 1.6, 40, 2.6, 0.45), 0.5)),
  P("s02p7", t(PLACE, "estrade vide à gauche, mère seule à droite, lampes d'alerte rouges", "un silence pesant sur la place : « Jamais revues »", "plan large bas, poussée lente vers l'estrade", "contre-jour rouge-orangé, ombres allongées", "vignette forte, teinte rouge, lampes rouges", "mineur sourd, coup de basse"), 1, 27, (c) => {
    const k = lisse(c.p);
    return etat(c, "place", viser(mel3(L(-8.5, 1.9, 4.5), L(-5.0, 1.8, 0.5), k), L(0.5, 4.8, -6.0), mel(62, 54, k), 0.5, 0.45), 0.55, { fx: { vignette: 0.55, teinte: ["#B02A1A", 0.1] } });
  }),

  // ======================= SCÈNE 3 — « Ma mère mesure un mètre soixante. Moi, un mètre cinquante-neuf, et je grandis de quatre centimètres par an. Alors elle me fait marcher voûté, manger à genoux, dormir en boule. »
  P("s03p1", t(CUISINE, `${MERE} et ${FILS}, côte à côte devant le mur`, "ils se tiennent debout, tout est trop haut pour elle : « Ma mère »", "plan large en légère plongée, travelling d'approche", "lumière ambrée de fin d'après-midi par la fenêtre", "poussière dorée", "pizzicato nerveux qui compte les centimètres"), 2, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, "cuisine", viser(mel3(K(9.5, 4.4, 4.0), K(7.0, 3.9, 1.6), k), K(0.8, 2.9, -4.4), mel(60, 54, k), 0.5, 0.46), 0.35);
  }),
  P("s03p2", t(CUISINE, MERE, "elle se tient droite, les mains aux hanches, fière : « mesure un mètre soixante »", "plan moyen en contre-plongée légère, poussée lente", "lumière ambrée", "étiquette « 1,60 m » au-dessus de sa tête", "accent de pizzicato sur « soixante »"), 2, 3, (c) => {
    const k = lisse(c.p);
    return etat(c, "cuisine", viser(mel3(relA(c, "mere", [-1.7, 1.5, 6.2]), relA(c, "mere", [-1.1, 1.8, 4.4]), k), teteA(c, "mere", 2.0), mel(46, 40, k), 0.5, 0.44), 0.35);
  }),
  P("s03p3", t(CUISINE, FILS, "il se redresse de tout son long à côté de sa mère : « Moi »", "plan moyen en contre-plongée légère, poussée lente", "lumière ambrée", "étiquette « 1,59 m » au-dessus de sa tête", "accent de pizzicato sur « cinquante-neuf »"), 2, 6, (c) => {
    const k = lisse(c.p);
    return etat(c, "cuisine", viser(mel3(relA(c, "fils", [1.7, 1.5, 6.2]), relA(c, "fils", [1.1, 1.8, 4.4]), k), teteA(c, "fils", 2.0), mel(46, 40, k), 0.5, 0.44), 0.35);
  }),
  P("s03p4", t(CUISINE, FILS, "il s'étire d'un coup, sur la pointe des pieds : « je grandis de quatre centimètres par an »", "contre-plongée rapprochée, poussée vers le haut", "lumière ambrée, ombre qui s'allonge", "étiquette « + 4 cm »", "pizzicato qui monte, glissando très doux"), 2, 10, (c) => {
    const k = lisse(c.p);
    return etat(c, "cuisine", viser(mel3(relA(c, "fils", [0.9, 0.7, 4.6]), relA(c, "fils", [0.6, 0.9, 3.4]), k), mel3(teteA(c, "fils", 1.7), teteA(c, "fils", 2.4), k), mel(62, 50, k), 0.5, 0.46), 0.4);
  }),
  P("s03p5", t(CUISINE, `${FILS}, courbé, la main de sa mère pressée sur sa tête`, "il marche voûté, elle l'écrase d'une main : « Alors elle me fait marcher voûté »", "travelling latéral rapide à hauteur de tête", "lumière ambrée rasante", "vignette", "glissandi doux, pas feutrés"), 2, 18, (c) => {
    const k = lisse(c.p);
    const b = posA(c, "fils");
    return etat(c, "cuisine", viser(plus(b, [mel(4.2, 3.6, k), 3.6, mel(2.6, 3.4, k)]), plus(b, [0, 2.0, 0]), 52, 0.5, 0.46), 0.42);
  }),
  P("s03p6", t(CUISINE, `${FILS} à genoux sur sa chaise, devant son bol ; la mère qui le sert`, "il mange à genoux, la cuillère à la bouche : « manger à genoux »", "plan moyen de face à travers la table, poussée lente", "lumière de la lampe à huile, chaude", "vapeur du bol, poussière", "cuillère contre le bol, tintements, pizzicato"), 2, 24, (c) => {
    const k = lisse(c.p);
    return etat(c, "cuisine", viser(mel3(K(2.4, 4.6, -0.8), K(1.0, 4.2, 0.2), k), mel3(K(-0.6, 3.1, 7.0), plus(posA(c, "fils"), [0, 2.0, 0]), k), mel(40, 36, k), 0.5, 0.44), 0.4);
  }),
  P("s03p7", t("chambre du garçon : lit trop petit, dessins d'enfant punaisés, fenêtre à la lune", "le garçon couché en boule sur le côté, genoux sur la poitrine", "il dort recroquevillé : « dormir en boule »", "plan moyen en plongée légère, travelling vers le lit", "clair de lune bleu, bougie ambrée", "poussière froide", "glissando très doux, respiration"), 2, 27, (c) => {
    const k = lisse(c.p);
    return etat(c, "fils", viser(mel3(F(-0.6, 5.6, 0.8), F(-3.2, 4.4, -1.0), k), F(-7.3, 2.3, -5.3), mel(48, 42, k), 0.5, 0.46), 0.5);
  }),

  // ======================= SCÈNE 4 — « Mais le plus bizarre, c'est elle. Ses robes traînent par terre : elle dit les avoir achetées trop grandes. Elle cuisine sur un tabouret, et ne quitte plus ses talons, même pour dormir. »
  P("s04p1", t(CUISINE, `${MERE}, de dos, qui traverse la cuisine`, "elle marche d'un pas menu, mystérieuse : « Mais le plus bizarre »", "travelling arrière-haut qui la suit, mouvement lent", "lumière ambrée de la fenêtre, ombre longue", "poussière dorée", "clics de talons, robe qui traîne, tick-tock qui s'impose"), 3, 0, (c) => {
    const b = posA(c, "mere");
    return etat(c, "cuisine", viser(plus(b, [5.2, 4.6, 3.6]), plus(b, [0, 2.0, 0]), 52, 0.5, 0.45), 0.4);
  }),
  P("s04p2", t(CUISINE, `${MERE}, de face`, "son sourire tendre, légèrement tendu : « c'est elle »", "gros plan du visage, léger recul", "lumière ambrée de la fenêtre", "vignette", "clic de talon, tick-tock"), 3, 4, (c) => etat(c, "cuisine", faceA(c, "mere", [6.8, 5.2], 2.7, 0.9, 36, 2.3, 0.42), 0.45)),
  P("s04p3", t(CUISINE, "l'ourlet de la robe verte qui racle le plancher, la traîne derrière elle", "elle marche, la robe balaie le sol : « Ses robes traînent par terre »", "travelling bas latéral, très près du sol", "lumière rasante ambrée sur le plancher", "poussière soulevée", "frottement de tissu sur le plancher, clics de talons"), 3, 6, (c) => etat(c, "cuisine", viser(relA(c, "mere", [3.2, 1.0, 3.6]), relA(c, "mere", [0, 0.5, -0.4]), 56, 0.5, 0.5), 0.42)),
  P("s04p4", t(CUISINE, `${MERE}, manches trop longues`, "elle secoue ses manches qui pendent au-delà des mains : « achetées trop grandes »", "plan moyen de face, travelling arrière", "lumière ambrée", "vignette", "froissement de tissu, tick-tock"), 3, 12, (c) => {
    const k = lisse(c.p);
    return etat(c, "cuisine", viser(mel3(relA(c, "mere", [0.5, 2.5, 5.4]), relA(c, "mere", [0.3, 2.4, 3.8]), k), teteA(c, "mere", 1.8), mel(42, 38, k), 0.5, 0.44), 0.4);
  }),
  P("s04p5", t(CUISINE, `${MERE}, devant un plan de travail beaucoup trop haut`, "elle se hisse pour atteindre la casserole : « Elle cuisine »", "plan large d'ensemble, légère poussée", "lumière de la lampe, poêle rougeoyant", "vapeur, lueur du poêle", "casserole qui tinte, poêle qui crépite"), 3, 19, (c) => {
    const k = lisse(c.p);
    return etat(c, "cuisine", viser(mel3(K(-0.6, 3.8, 0.4), K(-1.8, 3.6, -1.4), k), K(-6.4, 3.0, -6.6), mel(54, 48, k), 0.5, 0.45), 0.4);
  }),
  P("s04p6", t(CUISINE, `${MERE}, debout sur un tabouret de bois`, "elle monte sur le tabouret pour toucher le plan de travail : « sur un tabouret »", "contre-plongée rapprochée, petit mouvement", "lumière de la lampe, ombre portée", "vapeur", "pas sur le tabouret, bois qui craque"), 3, 23, (c) => {
    const k = lisse(c.p);
    return etat(c, "cuisine", viser(mel3(K(-3.2, 0.8, -2.8), K(-3.6, 1.0, -3.4), k), relA(c, "mere", [0, 1.2, 0]), mel(50, 46, k), 0.5, 0.44), 0.42);
  }),
  P("s04p7", t(CUISINE, "les talons-plateformes de la mère sur le tabouret, ourlet de la robe", "elle ne les quitte pas : « ne quitte plus ses talons »", "gros plan bas, inclinaison vers le haut", "lumière rasante ambrée", "vignette", "deux claquements de talons sur « talons »"), 3, 26, (c) => {
    const k = lisse(c.p);
    return etat(c, "cuisine", viser(mel3(relA(c, "mere", [-2.4, 0.4, 1.0]), relA(c, "mere", [-2.0, 0.7, 1.4]), k), mel3(relA(c, "mere", [0, 0.3, 0.5]), relA(c, "mere", [0, 0.9, 0.3]), k), 42, 0.5, 0.5), 0.45);
  }),
  P("s04p8", t("chambre de la mère : grand lit, édredon rouille, armoire de robes trop longues, bougies, fenêtre à la lune", "la mère couchée sur le dos, endormie, les talons-plateformes qui dépassent de l'édredon", "même endormie elle porte ses talons : « même pour dormir »", "travelling du pied du lit vers son visage, montée lente", "clair de lune bleu, bougies ambrées", "poussière froide", "tick-tock qui ralentit, respiration"), 3, 30, (c) => {
    const k = lisse(c.p);
    return etat(c, "mere", viser(mel3(M(4.2, 3.9, 4.6), M(1.7, 3.8, 0.0), k), mel3(M(0, 2.3, 0.4), M(0, 2.6, -2.3), k), mel(56, 44, k), 0.5, 0.46), 0.5);
  }),

  // ======================= SCÈNE 5 — « Un soir, derrière le papier peint de la cuisine, j'ai trouvé l'ancien cadre de porte, couvert de traits au crayon. Les miens montaient. Ceux de ma mère descendaient. »
  P("s05p1", t(CUISINE, `${FILS} avec une lanterne, de dos`, "il avance dans la cuisine endormie : « Un soir »", "plan large en plongée, travelling lent", "nuit, seule la lanterne éclaire, halo ambré", "poussière dans le halo", "tick-tock, pad sombre"), 4, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, "cuisine", viser(mel3(K(9.0, 4.4, 3.6), K(7.0, 4.0, 1.4), k), K(-1.2, 2.8, -6.4), mel(58, 52, k), 0.5, 0.45), 0.5);
  }),
  P("s05p2", t(CUISINE, `${FILS}, lanterne levée, main contre le mur`, "il tire sur le bord du papier peint à fleurs : « derrière le papier peint »", "plan rapproché de trois quarts, poussée vers le mur", "halo de la lanterne sur les fleurs du papier", "déchirure, poussière", "papier qui se déchire, crayon qui gratte"), 4, 4, (c) => {
    const k = lisse(c.p);
    return etat(c, "cuisine", viser(mel3(K(0.8, 3.8, -3.8), K(0.2, 3.6, -5.0), k), K(-1.9, 3.1, -8.6), mel(46, 38, k), 0.5, 0.45), 0.5);
  }),
  P("s05p3", t(CUISINE, FILS, "les trois lés de papier tombent un à un, le cadre de bois apparaît : « j'ai trouvé »", "plan large sur le mur, recul lent", "halo de la lanterne qui balaie le mur", "papier qui tombe, poussière", "papier arraché, bois qui craque"), 4, 9, (c) => {
    const k = lisse(c.p);
    return etat(c, "cuisine", viser(mel3(K(1.6, 3.7, -0.4), K(0.6, 3.5, -2.4), k), K(0, 3.1, -8.7), mel(60, 54, k), 0.5, 0.45), 0.5);
  }),
  P("s05p4", t(`${CUISINE} ; le cadre de porte condamné, de haut en bas`, "le garçon à demi dans l'ombre au premier plan", "le vieux cadre de porte : « l'ancien cadre de porte »", "poussée lente vers le linteau", "lanterne, bois patiné", "poussière", "pad sombre, tick-tock"), 4, 12, (c) => {
    const k = lisse(c.p);
    return etat(c, "cuisine", viser(mel3(K(0.4, 3.6, -2.6), K(0.0, 3.3, -5.2), k), K(0, 3.1, -8.7), mel(56, 44, k), 0.5, 0.46), 0.5);
  }),
  P("s05p5", t(`${CUISINE} ; les deux jambages du cadre, couverts de traits au crayon, âges et mois annotés`, "le garçon au premier plan", "il découvre les traits de crayon : « couvert de traits au crayon »", "travelling latéral le long du cadre", "halo de lanterne qui glisse sur les marques", "poussière", "crayon qui gratte, pad sombre"), 4, 15, (c) => {
    const k = lisse(c.p);
    return etat(c, "cuisine", viser(mel3(K(-3.8, 2.8, -5.4), K(3.8, 2.8, -5.4), k), mel3(K(-1.9, 2.5, -8.7), K(1.9, 2.5, -8.7), k), 40, 0.5, 0.45), 0.5);
  }),
  P("s05p6", t(`${CUISINE} ; colonne de gauche du cadre : traits du garçon, de 0 à 12 ans`, "le garçon, lanterne levée", "ses traits montent année après année : « Les miens montaient »", "inclinaison vers le haut le long de la colonne", "halo de crayon qui monte", "poussière", "l'arpège de Numbers MONTE"), 4, 20, (c) => {
    const k = lisse(c.p);
    return etat(c, "cuisine", viser(K(-2.5, 2.2, -7.2), mel3(K(-2.16, 0.9, -8.7), K(-2.16, 4.6, -8.7), k), mel(62, 56, k), 0.5, 0.45), 0.5);
  }),
  P("s05p7", t(`${CUISINE} ; colonne de droite du cadre : traits de la mère, qui descendent`, "le garçon, lanterne levée", "les traits de sa mère descendent : « Ceux de ma mère descendaient »", "inclinaison vers le bas le long de la colonne", "halo de crayon qui descend", "poussière", "l'arpège DESCEND, pad sombre"), 4, 23, (c) => {
    const k = lisse(c.p);
    return etat(c, "cuisine", viser(K(2.5, 2.2, -7.2), mel3(K(2.16, 4.9, -8.7), K(2.16, 1.4, -8.7), k), mel(62, 56, k), 0.5, 0.45), 0.5);
  }),

  // ======================= SCÈNE 6 — « Tout en haut, à ma naissance : deux mètres cinquante-sept. Ma mère était la plus grande femme de la ville. À chaque centimètre que je prenais, elle en perdait un. »
  P("s06p1", t(CUISINE, FILS, "il lève sa lanterne vers le haut de la colonne : « Tout en haut, à ma naissance »", "inclinaison vers le haut sur la colonne de la mère", "halo de lanterne", "poussière", "pad sombre"), 5, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, "cuisine", viser(K(2.5, 2.2, -7.2), mel3(K(2.16, 1.8, -8.7), K(2.16, 4.7, -8.7), k), 62, 0.5, 0.46), 0.5);
  }),
  P("s06p2", t(CUISINE, "le tout premier trait de la colonne de droite, grand chiffre au crayon gras", "un trait appuyé : « 2 m 57 »", "gros plan, poussée lente vers le chiffre", "halo ambré sur le crayon", "flash doré, poussière, secousse", "basse puissante sur « deux mètres cinquante-sept »"), 5, 7, (c) => {
    const k = lisse(c.p);
    return etat(c, "cuisine", viser(mel3(K(1.0, 5.0, -4.6), K(1.6, 4.97, -5.8), k), K(2.16, 4.97, -8.7), mel(46, 38, k), 0.5, 0.46), 0.55);
  }),
  P("s06p3", t(CUISINE, "time-lapse devant le cadre : un bébé minuscule à gauche, une mère géante penchée sur lui à droite", "les années défilent : « Ma mère était »", "caméra fixe de cinéma, frontale (plan large)", "la lumière change d'une année à l'autre", "étiquette d'âge, lumière qui change", "montée d'arpège accélérée + chronomètre"), 5, 10, () => ({ cam: viser(K(0, 3.0, -0.4), K(0, 2.9, -8.6), 62, 0.5, 0.45) })),
  P("s06p4", t(CUISINE, "la mère géante, tête presque au plafond, le bébé à ses pieds", "elle se redresse, immense : « la plus grande femme de la ville »", "contre-plongée spectaculaire, légère poussée", "lumière de la lampe, contre-jour", "vignette, étiquette d'âge", "accord ample sur « la plus grande femme »"), 5, 15, (c) => {
    const k = lisse(c.p);
    return etat(c, "cuisine", viser(mel3(K(-0.1, 0.7, -3.2), K(0.3, 0.9, -3.8), k), K(0.75, 4.4, -7.4), mel(70, 62, k), 0.5, 0.42), 0.5);
  }),
  P("s06p5", t(CUISINE, "time-lapse devant le cadre : le garçon grandit, sa mère rétrécit, étiquettes d'âge", "les années passent de plus en plus vite : « À chaque centimètre que je prenais »", "caméra fixe de cinéma, frontale (plan large)", "lumière qui change à chaque année", "étiquette d'âge, lumière qui change", "arpège qui s'emballe, chronomètre"), 5, 20, () => ({ cam: viser(K(0, 3.0, -0.4), K(0, 2.9, -8.6), 62, 0.5, 0.45) })),
  P("s06p6", t(CUISINE, "le garçon (1,59 m) et sa mère (1,48 m) face au cadre, leurs traits qui se croisent", "ils se rejoignent en taille puis elle devient plus petite : « elle en perdait un »", "plan serré poussée lente", "lumière ambrée de la lanterne", "vignette", "descente d'arpège, pizzicato qui tombe sur « un »"), 5, 26, (c) => {
    const k = lisse(c.p);
    return etat(c, "cuisine", viser(mel3(K(0, 3.4, -0.6), K(0.0, 3.2, -1.6), k), K(0, 2.7, -7.6), mel(54, 48, k), 0.5, 0.45), 0.5);
  }),

  // ======================= SCÈNE 7 — « Elle m'a surpris. Sans un mot, elle a retiré ses talons. Elle m'arrivait sous le menton : un mètre quarante-huit. Depuis des mois, j'étais le plus grand : elle trichait avec la Toise. »
  P("s07p1", t(CUISINE, `${FILS} devant le cadre ; ${MERE} qui apparaît dans l'ombre`, "il se retourne, sa lanterne tremble : « Elle m'a surpris »", "plan large de trois quarts, poussée lente", "nuit, lanterne, silhouette de la mère à contre-jour", "vignette", "tic-tac seul, deux « toc » de talons posés"), 6, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, "cuisine", viser(mel3(K(4.4, 3.4, -1.4), K(3.4, 3.2, -2.2), k), K(-0.8, 2.7, -6.0), mel(56, 50, k), 0.5, 0.45), 0.55);
  }),
  P("s07p2", t(CUISINE, `${FILS} (à gauche) et ${MERE} (à droite) face à face devant le cadre`, "elle ne dit rien, il la regarde : « Sans un mot »", "plan d'ensemble de profil, immobile", "lanterne, halo ambré sur les deux visages", "vignette", "tic-tac seul, silence"), 6, 3, (c) => etat(c, "cuisine", viser(K(-0.35, 3.3, -0.2), K(-0.35, 2.7, -5.8), 46, 0.5, 0.45), 0.5)),
  P("s07p3", t(CUISINE, MERE, "elle se penche et retire un talon puis l'autre, à genoux presque : « retiré ses talons »", "plan moyen qui descend avec elle jusqu'aux pieds", "lanterne, ombre qui s'allonge", "vignette, léger éclat doré", "deux « toc » de talons posés, tic-tac"), 6, 8, (c) => {
    const k = lisse(entre(c.T, evD(c).talonsRetires, evD(c).talonsRetires + 1.1));
    return etat(c, "cuisine", viser(K(0.4, mel(3.2, 1.2, k), -1.0), mel3(relA(c, "mere", [0, 2.1, 0]), relA(c, "mere", [0, 0.7, 0]), k), 50, 0.5, 0.45), 0.5);
  }),
  P("s07p4", t(CUISINE, `${MERE} sans ses talons, tête levée ; l'épaule et le menton du garçon au premier plan`, "elle lui arrive sous le menton : « sous le menton »", "plan par-dessus l'épaule du garçon, poussée lente", "lanterne, halo chaud sur son visage", "vignette", "piano (thème en version émotion) qui monte"), 6, 11, (c) => {
    const k = lisse(c.p);
    return etat(c, "cuisine", viser(mel3(relA(c, "fils", [1.3, 3.3, -1.9]), relA(c, "fils", [1.0, 3.2, -1.3]), k), teteA(c, "mere", 2.1), mel(40, 36, k), 0.5, 0.45), 0.5);
  }),
  P("s07p5", t(CUISINE, `${MERE} (1,48 m) et ${FILS} (1,59 m) face à face, les deux paires de souliers par terre`, "on voit enfin leur vraie différence : « un mètre quarante-huit »", "plan d'ensemble à hauteur d'yeux, léger recul", "lanterne ambrée, ombres douces", "étiquette « 1,48 m »", "piano sur « quarante-huit », cordes qui gonflent"), 6, 17, (c) => {
    const k = lisse(c.p);
    return etat(c, "cuisine", viser(mel3(K(-0.35, 3.7, 0.5), K(-0.35, 3.6, 1.6), k), K(-0.35, 2.4, -5.8), mel(52, 54, k), 0.5, 0.46), 0.5);
  }),
  P("s07p6", t(CUISINE, FILS, "il réalise : il est plus grand qu'elle depuis des mois : « Depuis des mois »", "plan rapproché en contre-plongée, poussée lente", "lanterne, éclat dans les yeux", "vignette", "tic-tac, cordes"), 6, 20, (c) => etat(c, "cuisine", faceA(c, "fils", [4.8, 3.9], 3.0, 0.9, 38, 2.45, 0.42), 0.5)),
  P("s07p7", t(CUISINE, `vue subjective du garçon sur sa mère, minuscule sous lui`, "il la regarde de haut, elle lève les yeux : « j'étais le plus grand »", "plongée subjective sur le sommet de sa tête, poussée lente", "lanterne, halo chaud", "vignette", "cordes qui gonflent"), 6, 23, (c) => {
    const k = lisse(c.p);
    return etat(c, "cuisine", viser(mel3(relA(c, "fils", [0.2, 3.5, -1.2]), relA(c, "fils", [0.1, 3.8, -0.4]), k), teteA(c, "mere", 2.4), 52, 0.5, 0.55), 0.5);
  }),
  P("s07p8", t("estrade de la Toise, souvenir : curseur sur le chignon de la mère, plaques 1,59 / 1,60", `${MERE} sur l'estrade (avec ses talons), le garçon à côté`, "elle triche : « elle trichait avec la Toise »", "plan bas sur les talons puis montée vers la plaque 1,60", "lumière ambrée de souvenir", "éclat doré, vignette", "l'arpège monte et SE BRISE sur « trichait »"), 6, 28, (c) => {
    const k = lisse(c.p);
    return etat(c, "place", viser(mel3(L(2.4, 1.2, -1.5), L(1.4, 2.8, 0.2), k), mel3(relA(c, "mereT", [0, 0.9, 0]), L(0, 4.95, -5.9), k), mel(46, 52, k), 0.5, 0.46), 0.5);
  }),

  // ======================= SCÈNE 8 — « Les mères donnent tout, a-t-elle dit. La règle existe pour nous forcer à nous arrêter. Moi, je n'ai pas voulu. »
  P("s08p1", t(CUISINE, `${MERE}, sourire doux, fatigué`, "elle sourit, les yeux brillants : « Les mères donnent tout »", "gros plan du visage, poussée très lente", "lanterne chaude sur le visage", "vignette douce", "piano seul, intime"), 7, 0, (c) => etat(c, "cuisine", faceA(c, "mere", [3.2, 2.2], 2.45, 0.35, 32, 2.3), 0.45)),
  P("s08p2", t(CUISINE, FILS, "il la regarde, la gorge serrée, les yeux brillants : « a-t-elle dit »", "gros plan du visage, poussée lente", "lanterne chaude, éclat dans les yeux", "vignette douce", "piano seul"), 7, 5, (c) => etat(c, "cuisine", faceA(c, "fils", [2.6, 1.9], 2.7, 1.7, 34, 2.45), 0.45)),
  P("s08p3", t(CUISINE, `${MERE}, vue par-dessus l'épaule du garçon`, "elle explique doucement : « La règle existe pour nous forcer à nous arrêter »", "plan par-dessus l'épaule, poussée très lente", "lanterne chaude", "vignette", "piano seul"), 7, 7, (c) => {
    const k = lisse(c.p);
    return etat(c, "cuisine", viser(mel3(relA(c, "fils", [1.0, 3.5, -2.8]), relA(c, "fils", [0.8, 3.3, -2.0]), k), teteA(c, "mere", 2.3), mel(36, 32, k), 0.5, 0.45), 0.45);
  }),
  P("s08p4", t(CUISINE, `${MERE} et ${FILS} de profil`, "sa main monte caresser sa joue : « forcer à nous arrêter »", "plan d'ensemble de profil, poussée lente", "lanterne, halo doux", "vignette douce", "piano seul"), 7, 12, (c) => {
    const k = lisse(c.p);
    return etat(c, "cuisine", viser(mel3(K(-0.35, 3.5, -0.2), K(-0.35, 3.2, -1.8), k), K(-0.35, 2.4, -5.8), mel(46, 36, k), 0.5, 0.46), 0.45);
  }),
  P("s08p5", t(CUISINE, `${MERE}, le regard mouillé`, "elle sourit à travers ses larmes : « Moi »", "gros plan, poussée lente", "lanterne chaude", "vignette", "une note de piano qui tremble"), 7, 16, (c) => etat(c, "cuisine", faceA(c, "mere", [2.8, 1.9], 2.4, 0.3, 30, 2.3), 0.5)),
  P("s08p6", t(CUISINE, `${MERE} et ${FILS} côte à côte`, "elle ne baisse pas les yeux : « je n'ai pas voulu »", "orbite lente autour des deux, légère montée", "lanterne chaude, ombre douce", "vignette", "dernière note de piano qui tremble sur « voulu »"), 7, 19, (c) => {
    const k = lisse(c.p);
    return etat(c, "cuisine", orb(K(-0.35, 2.6, -5.8), [7.2, 5.2], [0.2, -0.5], [3.0, 2.6], k, 42, 0.45), 0.5);
  }),

  // ======================= SCÈNE 9 — « Cette année, la Toise exige les pieds nus. Ma mère sourit comme si de rien n'était. Elle ne m'a pas dit combien de centimètres il lui reste. Et vous, qu'est-ce que votre mère vous a donné sans que vous le sachiez ? »
  P("s09p1", t(`${PLACE}, au crépuscule ; panneau « PIEDS NUS » et souliers déposés au pied de l'estrade`, "la mère et le garçon de dos, qui avancent vers la Toise en passant devant le panneau", "la place est froide, ils marchent vers le portique : « Cette année, la Toise »", "travelling bas qui les suit, le panneau au premier plan", "ciel bleu-violet, lanternes allumées, fenêtres chaudes", "vignette, lanternes", "cloche lointaine, vent"), 8, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, "place", viser(mel3(L(-9.5, 1.8, 11.5), L(-6.0, 2.2, 6.0), k), mel3(L(-1.5, 3.2, -1.0), L(0, 3.6, -4.5), k), mel(60, 54, k), 0.5, 0.46), 0.5);
  }),
  P("s09p2", t(`${PLACE}, au crépuscule`, "les pieds nus de la mère qui montent vers l'estrade, ceux du garçon près d'elle", "ses petits pieds nus claquent doucement sur les pavés puis sur le bois : « exige les pieds nus »", "travelling très bas devant ses pieds", "lanterne chaude, pavés bleutés", "vignette", "pas nus sur les pavés puis sur le bois, tension sourde"), 8, 4, (c) => etat(c, "place", viser(relA(c, "mere", [-1.5, 0.7, 3.8]), relA(c, "mere", [0, 0.3, 0.2]), 48, 0.5, 0.5), 0.5)),
  P("s09p3", t("estrade de la Toise au crépuscule, stalle de droite", `${MERE.replace("talons-plateformes", "pieds nus")}`, "elle sourit : « Ma mère sourit »", "plan moyen de face, poussée lente", "lanterne chaude sur son visage", "vignette douce", "accord de Numbers en MAJEUR sur « sourit »"), 8, 8, (c) => etat(c, "place", faceA(c, "mere", [5.6, 4.2], 2.3, 0.9, 36, 2.2), 0.45)),
  P("s09p4", t("estrade de la Toise au crépuscule", `${MERE.replace("talons-plateformes", "pieds nus")}, souriante`, "son sourire reste parfait, comme si de rien n'était : « comme si de rien n'était »", "gros plan, poussée lente", "lanterne chaude", "vignette douce", "accord majeur tenu"), 8, 12, (c) => etat(c, "place", faceA(c, "mere", [3.8, 2.8], 2.4, 0.5, 30, 2.3), 0.45)),
  P("s09p5", t("estrade de la Toise au crépuscule, deux stalles", "la mère à droite, le garçon à gauche, pieds nus, les curseurs au-dessus", "elle lui sourit, il garde les yeux baissés : « Elle ne m'a pas dit »", "plan large frontal, poussée lente", "lanternes allumées, ciel bleu", "vignette", "l'arpège compte un dernier cran"), 8, 16, (c) => {
    const k = lisse(c.p);
    return etat(c, "place", viser(mel3(L(0, 3.9, 7.0), L(0, 3.8, 5.0), k), L(0, 3.2, -5.0), mel(66, 62, k), 0.5, 0.45), 0.5);
  }),
  P("s09p6", t("colonne graduée de la Toise, plaques « 1,59 » et « 1,48 »", "le portique seul : les deux curseurs très éloignés", "l'écart : onze centimètres : « combien de centimètres »", "plan frontal qui avance vers l'écart", "laiton éclairé, lanternes", "vignette", "tick d'horloge, note grave"), 8, 22, (c) => {
    const k = lisse(c.p);
    return etat(c, "place", viser(mel3(L(0, 4.0, 0.0), L(0, 3.9, -2.0), k), L(0, 3.9, -5.85), mel(54, 44, k), 0.5, 0.46), 0.5);
  }),
  P("s09p7", t("estrade au crépuscule : le garçon et sa mère, vus de très bas", "leurs quatre pieds nus, l'un grand, l'autre petit", "ils attendent côte à côte : « il lui reste »", "plan très bas frontal, glissement latéral", "lanternes chaudes, pavés bleutés", "vignette", "silence, une note tenue"), 8, 26, (c) => {
    const k = lisse(c.p);
    return etat(c, "place", viser(mel3(L(-2.0, 0.9, 3.0), L(2.0, 1.0, 2.6), k), mel3(L(-4.6, 1.2, -5.0), L(4.6, 1.1, -5.0), k), 58, 0.5, 0.5), 0.5);
  }),
  P("s09p8", t(`${PLACE}, au crépuscule`, "la mère et le garçon, minuscules devant la grande Toise", "la question tombe : « Et vous »", "grue qui recule et monte, plan très large", "lanternes allumées, ciel violet", "vignette", "une note de piano + tick d'horloge sur « Et vous »"), 8, 28, (c) => {
    const k = lisse(c.p);
    return etat(c, "place", viser(mel3(L(0, 4.5, 9), L(0, 13, 24), k), L(0, 3.8, -6), mel(56, 62, k), 0.5, 0.45), 0.5);
  }),
  P("s09p9", t(`${PLACE}, au crépuscule`, "les deux silhouettes devant le portique éclairé", "« qu'est-ce que votre mère vous a donné » : lente orbite autour d'eux", "orbite lente, légère montée", "lanternes, ciel bleu nuit", "vignette", "tension tenue, piano"), 8, 32, (c) => {
    const k = lisse(c.p);
    return etat(c, "place", orb(L(0, 3.2, -5.0), [11, 14], [0.0, 0.45], [5.0, 6.5], k, 56, 0.45), 0.5);
  }),
  P("s09p10", t(`${PLACE}, au crépuscule`, "le portique de la Toise, plaque « RÈGLE N°1 » allumée par les lanternes", "« sans que vous le sachiez » : on s'éloigne, la nuit tombe", "plan large fixe, fondu au noir", "lanternes, nuit bleue", "vignette, fondu au noir", "dernier tick tout à la fin"), 8, 40, (c) => {
    const k = lisse(c.p);
    return etat(c, "place", viser(mel3(L(0, 6.5, 20), L(0, 8.5, 26), k), L(0, 4.5, -6), mel(58, 60, k), 0.5, 0.46), 0.55);
  }),
];
void [D, fi, me, mel3, secousse, mel];
