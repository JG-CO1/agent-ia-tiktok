/**
 * « Danse miroir » — mise en scène plan par plan (récit : histoires/recits/danse-miroir.json). Chaque plan démarre sur un mot
 * [scène, mot] (scène 1 = indice 0). Quatre lieux : la ville disco (VILLE), la chambre de la famille (MAISON), la salle de danse de Maya
 * (SALLE) et la dernière image, la vitre (VITRE). Trois révélations-clés :
 *  A  la symétrie : la silhouette lève sa main droite, les danseurs lèvent la main gauche (s05p2 → s05p6, ~33,5 s puis 34,5 s, miroir à 38,1 s) ;
 *  B  la vitre fissurée du ciel et Maya derrière (s06p1 → s06p7, 40,0 s → 47,4 s) ;
 *  C  la ville se fige en pleine pose (s06p8, 48,0 s) ; D  Maya se relève et sourit, la musique reprend (s07p1 → s07p2, 49,3 s → 51,0 s).
 */
import type { PlanGen } from "../../types";
import { D, P, entre, lisse, mel, mel3, orb, plus, rel, secousse, viser, type Cam, type V3 } from "../cam";
import type { EtatConte } from "../lib";
import { MAISON, SALLE, VITRE } from "./histoire";
import { ambiance } from "./Decor";

type Ev = Record<string, number>;
const evD = (c: { data: unknown }) => (c.data as { ev: Ev }).ev;
const ma = (x: number, y: number, z: number): V3 => [MAISON[0] + x, y, MAISON[2] + z];
const sa = (x: number, y: number, z: number): V3 => [SALLE[0] + x, y, SALLE[2] + z];
const vi = (x: number, y: number, z: number): V3 => [VITRE[0] + x, y, VITRE[2] + z];
const bosse = (T: number, t0: number, amp: number, dur = 0.5) => (T >= t0 && T < t0 + dur ? amp * Math.exp(-(T - t0) * 11) : 0);

// ------------------------------------------------------------------ État commun : brouillard, ciel, effets selon le lieu
const hex = (h: string): [number, number, number] => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const melHex = (a: string, b: string, k: number) => {
  const A = hex(a);
  const B = hex(b);
  return `#${[0, 1, 2].map((i) => Math.round(mel(A[i], B[i], k)).toString(16).padStart(2, "0")).join("")}`;
};
type Lieu = "ville" | "maison" | "salle" | "vitre";
function etat(c: { T: number; data: unknown }, lieu: Lieu, cam: Cam, vignette = 0.4, extra: { flash?: [string, number]; noir?: number; sec?: number } = {}): EtatConte {
  const ev = evD(c);
  let brouillard: [string, number, number];
  let ciel: string;
  if (lieu === "ville") {
    const f = ambiance(c.T, ev).froid;
    brouillard = [melHex("#2A1259", "#1F3468", f), 90, 520];
    ciel = melHex("#1B0A3A", "#10204A", f);
  } else if (lieu === "maison") {
    brouillard = ["#241A52", 28, 120];
    ciel = "#150A33";
  } else if (lieu === "salle") {
    brouillard = ["#3B2A5C", 50, 190];
    ciel = "#2A1B4A";
  } else {
    brouillard = ["#2A1259", 40, 210];
    ciel = "#1B0A3A";
  }
  const sec = extra.sec ?? 0;
  const cam2: Cam = sec > 0.001 ? { ...cam, pos: plus(cam.pos, secousse(c.T, sec)) } : cam;
  return { cam: cam2, brouillard, ciel, fx: { vignette, ...(extra.flash && extra.flash[1] > 0.01 ? { flash: extra.flash } : {}), ...(extra.noir && extra.noir > 0.001 ? { noir: extra.noir } : {}) } };
}
const NOIR = (c: { T: number }, d: { finNarration: number }) => lisse(entre(c.T, d.finNarration - 0.02, d.finNarration + 0.14));
/** Flash court et net (éclair) à l'instant t0. */
const eclair = (T: number, t0: number, amp: number, dur = 0.16): number => (T >= t0 - 0.02 && T < t0 + dur ? amp * (1 - entre(T, t0 + 0.03, t0 + dur)) : 0);
const t = (decor: string, perso: string, action: string, camera: string, lumiere: string, effets: string, son: string) => `Décor : ${decor} | Personnages : ${perso} | Action/expressions : ${action} | Caméra : ${camera} | Lumière : ${lumiere} | Effets : ${effets} | Son : ${son}`;

const REFLET_TETE: V3 = [0, 16, -67];
const LINA = "Lina (blouson jaune, baskets roses, carré noir, serre-tête turquoise)";

export const PLANS: PlanGen[] = [
  // ======================= SCÈNE 1 — « Dans cette ville, personne n'a le droit de s'arrêter de danser. Jamais. Même en dormant, nos jambes bougent, et la musique ne s'éteint pas. »
  P("s01p1", t("place disco-pastel, damier magenta et turquoise qui bat, guirlandes d'ampoules, enceintes géantes, confettis", "un danseur à casquette violette qui danse les yeux fermés (il dort), Lina et des voisins derrière lui", "le danseur balance les épaules en rythme, paupières closes, un sourire figé ; la foule danse derrière", "gros plan de son visage, recul lent qui dévoile la place", "projecteurs rose et turquoise qui balaient, ampoules clignotantes, halo de boule à facettes", "confettis, vignette, pulsation de lumière sur le battement", "musique de danse claire 120 BPM (basse, clap, hi-hat), piétinement de la foule sur le damier"), 0, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, "ville", viser(rel(c, "dormeur", [mel(0.9, -0.5, k), mel(2.6, 3.4, k), mel(5.2, 9.0, k)]), rel(c, "dormeur", [0, mel(2.3, 2.6, k), 0]), mel(38, 50, k), 0.5, 0.36), 0.45);
  }),
  P("s01p2", t("grande place disco, panneau lumineux « INTERDIT DE S'ARRÊTER » sur deux poteaux", "danseurs en couleurs vives au premier plan", "la foule danse sans pause sous le panneau rose et jaune", "plan large en légère plongée, travelling avant vers le panneau", "néon rose du panneau, halo magenta", "vignette, confettis qui tombent", "musique de danse, piétinement du damier, grésillement du néon quand le panneau s'allume"), 0, 6, (c) => {
    const k = lisse(c.p);
    return etat(c, "ville", viser(mel3([13, 11, 24], [10, 11.5, 15], k), mel3([24.5, 11.5, -13], [24.5, 12.2, -13], k), mel(54, 50, k), 0.5, 0.4), 0.4);
  }),
  P("s01p3", t("place disco, damier lumineux, enceinte géante au fond", "une voisine aux cheveux gris (blouse violette), essoufflée, qui continue de danser", "elle danse malgré la fatigue, regard inquiet, jambes lourdes", "plan moyen de face, léger zoom avant", "lumière magenta et turquoise alternée sur son visage", "vignette serrée, clignotement du damier", "musique de danse, piétinement du damier"), 0, 11, (c) => {
    const k = lisse(c.p);
    return etat(c, "ville", viser(rel(c, "v1", [mel(1.4, 0.9, k), mel(2.8, 2.7, k), mel(4.8, 3.6, k)]), rel(c, "v1", [0, 2.3, 0]), mel(40, 34, k), 0.5, 0.38), 0.55);
  }),
  P("s01p4", t("chambre d'une famille, murs bleu pervenche étoilés, deux lits, rideaux roses, fenêtre sur la ville en fête", "papa couché sur le dos, maman debout les yeux fermés, le petit en pyjama", "papa dort mais ses jambes pédalent dans le vide ; maman et le petit dansent debout, endormis", "plan large d'angle depuis le pied de la pièce, léger mouvement latéral", "lueurs rose et turquoise des projecteurs par la fenêtre, veilleuse jaune", "poussière lumineuse, vignette douce", "musique de danse venue de la rue, piétinement"), 0, 12, (c) => {
    const k = lisse(c.p);
    return etat(c, "maison", viser(mel3(ma(9.6, 5.8, 13.5), ma(8.0, 5.6, 12.5), k), mel3(ma(-2.8, 2.6, -1.0), ma(-2.6, 2.6, -1.2), k), 58, 0.5, 0.4), 0.4);
  }),
  P("s01p5", t("chambre de la famille, lit de papa au drap bleu repoussé, table de nuit blanche", "papa en pyjama bleu couché, yeux fermés, maman et le petit dans le champ", "les jambes de papa pédalent en rythme sous la couette, ses bras battent la mesure en dormant", "plan rapproché depuis le pied du lit, travelling latéral", "veilleuse jaune, halos rose et turquoise de la fenêtre", "poussière lumineuse, vignette", "musique de danse venue de la rue, piétinement"), 0, 15, (c) => {
    const k = lisse(c.p);
    return etat(c, "maison", viser(mel3(ma(0.4, 3.6, 4.4), ma(-0.6, 3.2, 3.0), k), mel3(ma(-5.8, 2.3, -1.0), ma(-6.2, 2.3, -1.2), k), mel(46, 40, k), 0.5, 0.38), 0.5);
  }),
  P("s01p6", t("rue de la fête de nuit, enceinte géante en blocs, guirlandes, damier magenta et turquoise", "silhouette géante du Reflet minuscule au fond de la rue", "les woofers de l'enceinte pulsent sur le battement, la foule danse en bas du cadre", "contre-plongée au pied de l'enceinte puis grue qui monte vers la rue", "faisceaux de projecteurs, halos rose et turquoise sur les woofers", "pulsation lumineuse, brume violette, confettis", "musique de danse (grosse caisse qui frappe), piétinement ; la boucle ne s'arrête pas"), 0, 18, (c) => {
    const k = lisse(c.p);
    return etat(c, "ville", viser(mel3([-14, 1.8, -15], [-18, 6.5, -19], k), [-28, mel(6.5, 9.5, k), -33], mel(58, 54, k), 0.5, 0.4), 0.45);
  }),

  // ======================= SCÈNE 2 — « Au bout de la rue, une immense silhouette noire copie chacun de nos gestes, un instant après nous. Moi, c'est Lina, et elle me terrifie. »
  P("s02p1", t("longue rue disco vue depuis la place, damier lumineux, guirlandes, portique de scène au fond", "foule de danseurs de dos, au fond le Reflet minuscule debout sur une estrade", "les danseurs bougent ; la silhouette noire, très loin, bouge aussi", "plan très large dans l'axe de la rue, travelling avant lent", "grand anneau néon blanc et rose derrière la silhouette", "brume violette, vignette", "musique de danse claire, piétinement du damier"), 1, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, "ville", viser(mel3([0, 5.2, 24], [0, 5.6, 14], k), [0, mel(10, 11, k), -67], mel(46, 40, k), 0.5, 0.42), 0.45);
  }),
  P("s02p2", t("rue disco et estrade du Reflet", "le Reflet (géant noir mat, liseré blanc, deux fentes pour yeux) au fond ; danseurs de dos", "la silhouette immense se dresse au bout de la rue", "travelling avant au-dessus des têtes vers l'estrade, tilt vers le haut", "contre-jour blanc et rose derrière lui, liseré lumineux sur son contour", "vignette, brume", "musique de danse claire, piétinement"), 1, 5, (c) => {
    const k = lisse(c.p);
    return etat(c, "ville", viser(mel3([-1, 6.4, -6], [-1.5, 6.8, -22], k), [0, mel(11, 13, k), -67], mel(44, 38, k), 0.5, 0.4), 0.5);
  }),
  P("s02p3", t("pied de l'estrade, portique de scène, grand anneau néon", "le Reflet vu d'en bas, sans visage, deux fentes blanches", "il fait exactement les gestes de la foule, dans un geste lent et large", "contre-plongée rasante, léger arc autour de lui", "liseré blanc éclatant sur le noir, halo violet", "vignette forte, brume", "musique de danse claire, piétinement"), 1, 9, (c) => {
    const k = lisse(c.p);
    return etat(c, "ville", viser(mel3([-8.5, 3.2, -36], [-5, 4.4, -42], k), [0, mel(11, 13, k), -67], mel(60, 54, k), 0.5, 0.34), 0.6);
  }),
  P("s02p4", t("place disco, rangées de danseurs, le Reflet au bout de la rue", "danseurs au premier plan, le Reflet en haut du cadre", "les danseurs lèvent un bras ; la silhouette reproduit le geste une seconde plus tard", "téléobjectif depuis le fond de la place, plan large compressé", "projecteurs rose et turquoise, anneau blanc", "brume violette", "musique de danse claire, piétinement"), 1, 14, (c) => {
    const k = lisse(c.p);
    return etat(c, "ville", viser(mel3([4, 5.4, 24], [0, 5.4, 20], k), mel3([0, 9, -38], [0, 10, -42], k), mel(34, 32, k), 0.5, 0.42), 0.45);
  }),
  P("s02p5", t("place disco, foule floue derrière", "Lina, 14 ans, blouson jaune, baskets roses, carré noir et serre-tête turquoise", "elle danse en forçant un sourire, le regard inquiet", "gros plan de face, très léger zoom avant", "reflets magenta et turquoise sur le visage", "vignette, confettis flous", "musique de danse claire, piétinement"), 1, 18, (c) => {
    const k = lisse(c.p);
    return etat(c, "ville", viser(rel(c, "lina", [mel(0.9, 0.5, k), mel(2.8, 2.7, k), mel(5.4, 4.2, k)]), rel(c, "lina", [0, 2.3, 0]), mel(38, 34, k), 0.5, 0.36), 0.55);
  }),
  P("s02p6", t("place disco, rue qui file vers l'estrade", "Lina de dos au premier plan, le Reflet gigantesque au fond", "Lina se fige un instant, effrayée, face à la silhouette qui l'imite", "travelling avant par-dessus son épaule vers le Reflet", "contre-jour blanc, liseré lumineux, halo rose", "vignette qui se resserre, brume", "musique de danse claire, piétinement"), 1, 21, (c) => {
    const k = lisse(c.p);
    return etat(c, "ville", viser(rel(c, "lina", [mel(-1.8, -1.3, k), mel(3.8, 3.6, k), mel(-7.0, -5.6, k)]), mel3([0, 12, -67], [0, 13, -67], k), mel(46, 42, k), 0.5, 0.3), 0.62);
  }),

  // ======================= SCÈNE 3 — « Chaque nuit, son retard diminue. Une seconde. Une demi-seconde. Ce soir, elle bouge exactement comme moi, et les voisins pleurent en dansant. »
  P("s03p1", t("rue disco, guirlandes, damier qui bat", "danseurs au premier plan, le Reflet au fond", "la silhouette répète les gestes avec un retard visible d'une seconde", "travelling latéral en hauteur le long de la place", "faisceaux qui balaient, anneau blanc", "brume violette, vignette", "musique de danse claire, piétinement"), 2, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, "ville", viser(mel3([-19, 7, -2], [-10, 7.6, -4], k), mel3([-2, 9, -48], [0, 10, -52], k), mel(48, 44, k), 0.5, 0.4), 0.5);
  }),
  P("s03p2", t("place disco, panneau « RETARD » sur deux poteaux, fond de ville violette", "danseurs flous en bas du cadre", "le panneau lumineux affiche « 1,0 s » en jaune", "plan moyen frontal du panneau, léger zoom avant", "diodes jaunes du panneau, halo jaune", "pulsation du panneau, vignette", "musique de danse qui commence à se tendre, bip grave du panneau (1,0 s)"), 2, 4, (c) => {
    const k = lisse(c.p);
    return etat(c, "ville", viser(mel3([-6, 12, 24], [-9, 12, 20], k), [-24.5, 12.4, -15], mel(52, 46, k), 0.5, 0.42), 0.4);
  }),
  P("s03p3", t("place disco, panneau « RETARD »", "le panneau seul, danseurs au loin", "le chiffre passe de « 1,0 s » à « 0,5 s » : le retard est divisé par deux", "plan serré en légère contre-plongée, travelling avant", "diodes jaune puis orange, halo orange", "flash orange bref sur le changement de chiffre, vignette", "musique de danse tendue (accords mineurs, désaccord), bip plus aigu au changement de chiffre (0,5 s)"), 2, 7, (c) => {
    const k = lisse(c.p);
    const ev = evD(c);
    return etat(c, "ville", viser(mel3([-8, 8.0, 18], [-11, 9.0, 14], k), [-24.5, 12.0, -15], mel(46, 40, k), 0.5, 0.4), 0.45, { flash: ["#FFB04A", 0.3 * eclair(c.T, ev.led2, 1, 0.14)] });
  }),
  P("s03p4", t("place disco vue de haut, rangées de danseurs, Reflet au fond", "tous les danseurs et le Reflet", "la silhouette n'a plus qu'une demi-seconde de retard sur la foule", "plongée large depuis le sud, léger travelling avant", "projecteurs croisés rose et turquoise", "brume violette, vignette", "musique de danse tendue, piétinement"), 2, 9, (c) => {
    const k = lisse(c.p);
    return etat(c, "ville", viser(mel3([7, 21, 31], [5, 18, 24], k), [0, 8, -48], mel(54, 50, k), 0.5, 0.4), 0.45);
  }),
  P("s03p5", t("place disco, rue, estrade", "Lina de dos en bas, le Reflet en haut du cadre", "la silhouette bouge exactement comme Lina, sans aucun retard ; le panneau passe au rouge « 0,0 s »", "contre-plongée derrière Lina, travelling arrière-avant nerveux", "rouge du panneau en éclair, liseré blanc de la silhouette", "flash rouge bref, vignette serrée, caméra qui tremble", "musique de danse tendue, bip très aigu quand le panneau passe à 0,0 s"), 2, 11, (c) => {
    const k = lisse(c.p);
    const ev = evD(c);
    return etat(c, "ville", viser(rel(c, "lina", [mel(-1.8, -1.4, k), mel(3.6, 3.4, k), mel(-7.0, -5.8, k)]), mel3([0, 11, -67], [0, 12.5, -67], k), mel(50, 46, k), 0.5, 0.3), 0.62, { flash: ["#FF3050", 0.35 * eclair(c.T, ev.led3, 1, 0.16)], sec: bosse(c.T, ev.led3, 0.1, 0.4) });
  }),
  P("s03p6", t("place disco, damier", "quatre voisins (dame aux cheveux gris, garçon à lunettes, fille aux cheveux longs, garçon à casquette) qui dansent", "ils dansent en pleurant, la bouche tremblante", "plan moyen de face en grue descendante", "lumière magenta et turquoise sur les larmes", "vignette, confettis", "musique de danse tendue, piétinement"), 2, 16, (c) => {
    const k = lisse(c.p);
    return etat(c, "ville", viser(mel3([-11, 9.5, -7], [-9, 8.0, -4.5], k), [-4.0, 2.2, 3.6], mel(46, 42, k), 0.5, 0.4), 0.5);
  }),
  P("s03p7", t("place disco, fond de damier flou", "une voisine aux cheveux gris, en larmes", "des larmes coulent sur ses joues alors que ses jambes continuent de danser", "gros plan de face, zoom avant lent", "magenta et turquoise sur le visage, larme brillante", "vignette forte", "musique de danse tendue, piétinement"), 2, 20, (c) => {
    const k = lisse(c.p);
    return etat(c, "ville", viser(rel(c, "v1", [mel(0.9, 0.4, k), mel(2.7, 2.5, k), mel(5.0, 3.8, k)]), rel(c, "v1", [0, 2.3, 0]), mel(36, 32, k), 0.5, 0.36), 0.6);
  }),

  // ======================= SCÈNE 4 — « J'ai voulu la piéger : lever la main gauche, puis m'arrêter net. Impossible. Mon corps refusait, comme tiré par des fils invisibles. »
  P("s04p1", t("place disco, foule floue", `${LINA}`, "Lina serre les dents, résolue : elle a un plan", "gros plan de face, zoom lent", "reflets rose et turquoise sur le visage", "vignette, brume légère", "musique de danse tendue (accords mineurs, désaccord)"), 3, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, "ville", viser(rel(c, "lina", [mel(0.8, 0.4, k), mel(2.7, 2.6, k), mel(5.2, 4.0, k)]), rel(c, "lina", [0, 2.3, 0]), mel(38, 34, k), 0.5, 0.36), 0.55);
  }),
  P("s04p2", t("place disco, le Reflet au fond", "Lina lève la main gauche, le Reflet lève sa main droite au même instant", "main gauche levée à la verticale, un halo turquoise sur la paume ; le Reflet répond", "plan moyen en contre-plongée côté gauche, la main au premier plan", "halo turquoise sur la main, contre-jour blanc de la silhouette", "vignette, brume, particules", "musique de danse tendue"), 3, 5, (c) => {
    const k = lisse(c.p);
    return etat(c, "ville", viser(rel(c, "lina", [mel(4.6, 4.0, k), mel(1.8, 2.4, k), mel(7.2, 6.4, k)]), mel3(rel(c, "lina", [0.9, 2.6, -0.5]), rel(c, "lina", [0.9, 3.0, -2.5]), k), mel(50, 46, k), 0.5, 0.4), 0.5);
  }),
  P("s04p3", t("place disco, brume", `${LINA}`, "elle essaie de s'arrêter net : son visage se crispe, sa main gauche retombe raide", "gros plan serré, léger tremblement de caméra", "lumière froide qui se resserre sur son visage", "vignette qui se ferme, tremblement de caméra", "arrêt net : accord dissonant et coup sourd, la musique tendue continue"), 3, 10, (c) => {
    const k = lisse(c.p);
    const ev = evD(c);
    return etat(c, "ville", viser(rel(c, "lina", [mel(0.5, 0.2, k), mel(2.6, 2.5, k), mel(5.0, 4.0, k)]), rel(c, "lina", [0, 2.3, 0]), mel(36, 30, k), 0.5, 0.36), 0.62, { sec: 0.02 + bosse(c.T, ev.tente, 0.07, 0.5) });
  }),
  P("s04p4", t("damier lumineux de la place", "les jambes de Lina qui dansent toutes seules, buste raide", "malgré elle, ses jambes bougent en rythme ; son corps refuse de s'arrêter", "plan bas au niveau des hanches, léger travelling circulaire", "damier magenta et turquoise sous elle", "vignette, tremblement discret", "musique de danse tendue, souffle essoufflé"), 3, 12, (c) => {
    const k = lisse(c.p);
    return etat(c, "ville", viser(rel(c, "lina", [mel(0.8, 0.3, k), mel(4.4, 4.0, k), mel(6.0, 4.8, k)]), rel(c, "lina", [0, mel(1.2, 1.6, k), 0]), mel(52, 48, k), 0.5, 0.4), 0.55);
  }),
  P("s04p5", t("place disco, voisins qui dansent autour", `${LINA} entourée de la foule`, "Lina se débat : bras qui battent, jambes entraînées, buste tordu", "orbite rapide autour d'elle en plan moyen", "projecteurs qui balaient, reflets saccadés", "vignette, caméra nerveuse", "musique de danse tendue, souffle court"), 3, 13, (c) => {
    const k = lisse(c.p);
    return etat(c, "ville", orb(rel(c, "lina", [0, 1.6, 0]), [mel(6.5, 5.0, k), mel(5.0, 4.6, k)], [mel(0.3, 1.0, k), mel(1.0, 2.4, k)], [mel(4.8, 4.4, k), mel(4.4, 4.6, k)], k, 52, 0.4), 0.5, { sec: 0.03 });
  }),
  P("s04p6", t("place disco, ciel violet foncé", "Lina, poignets et chevilles tirés vers le haut par des fils lumineux", "les fils se tendent : ses bras montent, un genou se lève, sa tête se renverse, comme une marionnette", "contre-plongée depuis ses pieds vers le ciel, léger zoom", "fils lumineux blanc-bleu, faisceau froid venu du ciel", "fils lumineux fins, vignette", "montée de tension puis « twang » d'un fil qui se tend"), 3, 16, (c) => {
    const k = lisse(c.p);
    return etat(c, "ville", viser(rel(c, "lina", [mel(2.4, 1.8, k), mel(1.0, 1.4, k), mel(3.6, 3.0, k)]), rel(c, "lina", [0, mel(4.0, 4.6, k), 0]), mel(58, 52, k), 0.5, 0.4), 0.55);
  }),
  P("s04p7", t("place disco vue de haut, damier, ciel noir", "Lina en marionnette, fils visibles jusqu'en haut", "elle est suspendue à des fils invisibles que l'on devine maintenant", "grue qui recule et monte, plongée sur la place", "faisceau blanc froid sur Lina, projecteurs au loin", "fils lumineux, brume, vignette", "musique de danse tendue, résonance du fil"), 3, 21, (c) => {
    const k = lisse(c.p);
    return etat(c, "ville", viser(mel3(rel(c, "lina", [3.2, 2.6, 6.0]), rel(c, "lina", [4.5, 13, 10]), k), rel(c, "lina", [0, mel(2.6, 5.5, k), 0]), mel(56, 52, k), 0.5, 0.4), 0.55);
  }),

  // ======================= SCÈNE 5 — « Soudain, j'ai compris. Quand sa main droite se lève, ma main gauche monte. Ce n'est pas elle qui nous copie : c'est nous, comme dans un miroir. »
  P("s05p1", t("place disco, brume", `${LINA}`, "Lina comprend : ses yeux s'écarquillent, elle regarde la silhouette", "gros plan de face, zoom avant", "reflets rose et turquoise, léger éclat blanc", "vignette, flash de compréhension", "musique de danse tendue"), 4, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, "ville", viser(rel(c, "lina", [mel(0.9, 0.3, k), mel(2.7, 2.5, k), mel(5.4, 3.9, k)]), rel(c, "lina", [0, 2.3, 0]), mel(38, 33, k), 0.5, 0.36), 0.55, { flash: ["#FFFFFF", 0.3 * eclair(c.T, D(c).mot(4, 2), 1, 0.2)] });
  }),
  P("s05p2", t("place disco vue de haut dans l'axe de la rue, estrade au fond", "toute la foule de dos, le Reflet face à elle", "la silhouette lève sa main droite, côté gauche du cadre, et au même instant la foule lève la main gauche, côté gauche du cadre", "plan large en hauteur dans l'axe, léger travelling avant", "mains levées éclairées en turquoise, liseré blanc du Reflet", "vignette, brume, halos de mains", "musique de danse tendue, tintement de cristal quand la main se lève"), 4, 3, (c) => {
    const k = lisse(c.p);
    return etat(c, "ville", viser(mel3([9, 17, 36], [8, 15, 30], k), [0, mel(10, 9, k), -46], mel(50, 46, k), 0.5, 0.4), 0.4);
  }),
  P("s05p3", t("place disco, Reflet au fond", `${LINA} de dos au premier plan, le Reflet au fond`, "Lina lève sa main gauche : le Reflet lève sa main droite, du même côté du cadre", "plan moyen par-dessus l'épaule droite de Lina, cadre sur la main levée", "halo turquoise sur la main de Lina, liseré blanc de la silhouette", "vignette, halo", "musique de danse tendue, tintement de cristal quand Lina lève la gauche"), 4, 9, (c) => {
    const k = lisse(c.p);
    return etat(c, "ville", viser(rel(c, "lina", [mel(-1.6, -1.2, k), mel(2.8, 2.9, k), mel(-4.4, -3.6, k)]), mel3([-2.5, 7.5, -30], [-3, 10, -45], k), mel(44, 40, k), 0.5, 0.4), 0.5);
  }),
  P("s05p4", t("place disco vue du pied de l'estrade, damier lumineux, guirlandes", "toute la foule de face : trente danseurs aux sourires forcés", "toutes les mains gauches restent levées, les visages tournés vers la silhouette", "plan moyen bas, de face, léger travelling arrière", "mains levées éclairées en turquoise, projecteurs rose et jaune", "vignette, particules de confettis", "musique de danse tendue, piétinement"), 4, 13, (c) => {
    const k = lisse(c.p);
    return etat(c, "ville", viser(mel3([5, 3.6, -41], [2, 3.4, -37], k), mel3([-1, 2.8, -12], [-1, 2.8, -10], k), mel(44, 42, k), 0.5, 0.4), 0.5);
  }),
  P("s05p5", t("place disco, ciel violet", "rangée de danseurs au premier plan, le Reflet au fond", "toutes les mains gauches des danseurs sont levées, face à la main droite du Reflet", "contre-plongée au ras du sol derrière la foule", "mains turquoise lumineuses, liseré blanc du Reflet", "vignette, particules", "musique de danse tendue"), 4, 21, (c) => {
    const k = lisse(c.p);
    return etat(c, "ville", viser(rel(c, "lina", [mel(-2.4, -2.0, k), mel(1.5, 1.8, k), mel(-6.4, -5.6, k)]), mel3([-1, 11, -67], [-2, 13, -67], k), mel(62, 56, k), 0.5, 0.4), 0.55);
  }),
  P("s05p6", t("place disco, un grand miroir de lumière apparaît entre la foule et le Reflet", "foule d'un côté, Reflet de l'autre, les deux faces à face", "le plan du miroir s'allume : mains levées d'un côté et de l'autre se répondent en symétrie", "plan large d'angle en légère plongée, travelling d'ouverture", "grand cadre de lumière blanche et turquoise, voile de reflet", "plan de symétrie lumineux, vignette, brume", "musique de danse tendue, tintement cristallin au moment où le miroir apparaît"), 4, 23, (c) => {
    const k = lisse(c.p);
    return etat(c, "ville", viser(mel3([9, 24, 46], [9, 26, 52], k), mel3([0, 9, -40], [0, 10, -40], k), mel(52, 56, k), 0.5, 0.4), 0.45);
  }),

  // ======================= SCÈNE 6 — « Le ciel s'est fissuré. Derrière la vitre géante, une fille, assise par terre dans une salle de danse, en larmes, le pied blessé. Quand elle s'est arrêtée, nous nous sommes arrêtés. »
  P("s06p1", t("ciel violet de la ville vu d'en bas, le Reflet au pied du ciel", "le Reflet en silhouette, foule tout en bas", "le ciel se fissure : des cassures lumineuses courent du centre vers les bords", "contre-plongée vers le ciel, léger tilt vers le haut", "fissures blanc-turquoise, lueur froide, liseré du Reflet", "flash blanc à l'impact, tremblement de caméra, fissures qui courent", "grondement grave puis craquement de verre, la musique commence à se déformer"), 5, 0, (c) => {
    const k = lisse(c.p);
    const ev = evD(c);
    return etat(c, "ville", viser(mel3([0, 5.4, -8], [0, 6, -20], k), mel3([0, 36, -104], [0, 46, -104], k), mel(62, 58, k), 0.5, 0.4), 0.5, { flash: ["#FFFFFF", 0.55 * eclair(c.T, ev.crack0, 1, 0.3)], sec: bosse(c.T, ev.crack0, 0.2, 0.9) + 0.02 });
  }),
  P("s06p2", t("bout de la rue, grande vitre fissurée dans le ciel : une salle de danse géante apparaît derrière", "le Reflet à droite du cadre, une petite silhouette assise (Maya) à sa gauche, loin derrière la vitre", "le voile du ciel se dissout et laisse voir une pièce éclairée", "travelling avant depuis la place, plan très large vers le bout de la rue", "lueur chaude de la salle derrière les fissures blanches", "fissures lumineuses, vignette, brume", "musique de danse déformée comme à travers une vitre, éclats de verre"), 5, 4, (c) => {
    const k = lisse(c.p);
    return etat(c, "ville", viser(mel3([-12, 8, 10], [-10, 10, -6], k), mel3([-4, 24, -150], [-6, 14, -150], k), mel(62, 50, k), 0.5, 0.4), 0.5);
  }),
  P("s06p3", t("fond de la rue au-delà de l'estrade, vitre géante du ciel, craquelures lumineuses, salle de danse géante derrière (parquet, murs clairs)", "une fille de 15 ans, justaucorps noir, queue-de-cheval châtain, assise par terre, immense derrière la vitre", "elle est assise, tête baissée, les épaules secouées de sanglots", "plan large depuis l'estrade vers la vitre géante, la fille tout au fond en haut du cadre, zoom avant lent", "lueur tiède de la salle, fissures blanches au premier plan", "fissures lumineuses, particules de poussière, vignette", "musique de danse déformée, premiers sanglots lointains"), 5, 8, (c) => {
    const k = lisse(c.p);
    return etat(c, "ville", viser(mel3([-9, 10, -42], [-8.8, 9, -54], k), mel3([-7, -4, -150], [-7, 0, -150], k), mel(42, 34, k), 0.5, 0.4), 0.5);
  }),
  P("s06p4", t("salle de danse de Maya : parquet clair, murs lavande, fenêtres sur la nuit, spot tiède, chaîne hi-fi", "Maya assise par terre, vue de trois quarts", "elle pleure, la jambe droite tendue, le genou gauche serré dans ses bras", "plan d'angle depuis le coin du fond de la salle, légère dérive", "spot tiède sur le parquet, lueur turquoise de la chaîne", "poussière lumineuse, vignette", "musique de danse déformée, sanglots lointains"), 5, 13, (c) => {
    const k = lisse(c.p);
    return etat(c, "salle", viser(mel3(sa(-9, 4.4, -11.5), sa(-7, 3.8, -10), k), mel3(sa(0, 1.8, -5.3), sa(0, 1.7, -5.2), k), mel(56, 50, k), 0.5, 0.3), 0.4);
  }),
  P("s06p5", t("salle de danse, murs clairs flous derrière", "Maya, justaucorps noir, queue-de-cheval, visage baigné de larmes", "elle pleure en silence, regard baissé, lèvres tremblantes", "plan serré de face, un peu en retrait, zoom avant lent", "lumière tiède de côté", "vignette douce, larmes brillantes", "musique de danse déformée, sanglots lointains"), 5, 18, (c) => {
    const k = lisse(c.p);
    return etat(c, "salle", viser(rel(c, "maya", [mel(1.8, 1.0, k), mel(2.5, 2.2, k), mel(8.6, 7.2, k)]), rel(c, "maya", [0, mel(0.75, 0.78, k), 0]), mel(38, 34, k), 0.5, 0.28), 0.55);
  }),
  P("s06p6", t("parquet de la salle de danse", "la cheville droite de Maya, bandée de blanc avec une bande rouge et une poche de glace bleue", "le pied blessé, posé de côté ; le pied bat doucement la mesure", "gros plan bas sur la cheville, léger travelling", "lumière tiède rasante sur le parquet", "vignette", "musique de danse déformée, sanglots lointains"), 5, 22, (c) => {
    const k = lisse(c.p);
    return etat(c, "salle", viser(rel(c, "maya", [mel(-2.8, -2.1, k), mel(1.4, 1.25, k), mel(4.6, 3.8, k)]), rel(c, "maya", [-0.3, 0.35, 0.7]), mel(40, 34, k), 0.5, 0.28), 0.55);
  }),
  P("s06p7", t("salle de danse, chaîne hi-fi turquoise à gauche du cadre", "Maya assise à droite du cadre, la chaîne hi-fi près d'elle", "elle bat la mesure du bout de la main puis s'arrête ; la lumière de la chaîne s'éteint, la ville du miroir se fige", "plan moyen d'angle, légère dérive de côté", "la lueur turquoise de la chaîne s'éteint, lumière bleutée qui prend le dessus", "vignette, lueur froide, éclair froid à l'arrêt", "la musique est coupée net : coup sourd, puis silence de la salle"), 5, 23, (c) => {
    const k = lisse(c.p);
    const ev = evD(c);
    return etat(c, "salle", viser(rel(c, "maya", [mel(-3.2, -2.5, k), mel(2.8, 2.5, k), mel(8.2, 7.0, k)]), rel(c, "maya", [mel(0.1, 0.2, k), 1.1, 0.2]), mel(46, 42, k), 0.58, 0.32), 0.55, { flash: ["#CFE6FF", 0.3 * eclair(c.T, ev.stopM, 1, 0.2)] });
  }),
  P("s06p8", t("place disco, tout le monde figé en pleine danse : confettis suspendus en l'air, projecteurs arrêtés", "toute la foule, Lina, les voisins et le Reflet immobiles, mi-saut ou bras levés", "la ville se fige en pleine pose, silence total", "plan large en hauteur, orbite lente à travers la scène figée", "lumière bleu glacé, ombres dures", "flash blanc au gel, teinte froide, confettis immobiles", "silence de la salle, grincement de parquet, gel de la ville (souffle cristallin), souffle de Maya"), 5, 27, (c) => {
    const k = lisse(c.p);
    const ev = evD(c);
    return etat(c, "ville", viser(mel3([12, 8.5, 18], [-10, 8, 14], k), mel3([0, 5.5, -10], [0, 6, -14], k), mel(60, 56, k), 0.5, 0.4), 0.5, { flash: ["#EAF6FF", 0.4 * eclair(c.T, ev.stop, 1, 0.22)], sec: bosse(c.T, ev.stop, 0.1, 0.3) });
  }),

  // ======================= SCÈNE 7 — « Elle s'est relevée en souriant. La musique a repris, et la ville a rouvert les bras. Et toi, quand tu danses devant ton miroir, qui imite qui ? »
  P("s07p1", t("salle de danse de Maya, grand miroir derrière", "Maya, justaucorps noir, queue-de-cheval, cheville bandée", "elle se relève en s'appuyant d'une main, se tient sur une jambe et sourit", "plan moyen de face, travelling avant jusqu'au visage", "lumière qui se réchauffe, lueur ambrée", "lueur dorée qui monte, vignette douce", "silence, souffle d'effort, grincement du parquet, montée de la reprise"), 6, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, "salle", viser(rel(c, "maya", [mel(1.8, 0.6, k), mel(1.8, 2.6, k), mel(5.8, 6.4, k)]), rel(c, "maya", [0, mel(1.2, 2.2, k), 0]), mel(44, 40, k), 0.5, 0.34), 0.5);
  }),
  P("s07p2", t("place disco, projecteurs et guirlandes qui se rallument", "toute la foule qui redémarre, Lina, les voisins, le Reflet", "la musique reprend et les danseurs repartent d'un coup, souriants", "plan large en hauteur, travelling avant", "projecteurs rose et turquoise qui se rallument d'un coup", "flash rose chaud, confettis qui retombent", "reprise joyeuse de la musique (basse, clap, hi-hat) sur un coup de grosse caisse"), 6, 5, (c) => {
    const k = lisse(c.p);
    const ev = evD(c);
    return etat(c, "ville", viser(mel3([8, 19, 34], [6, 16, 27], k), [0, 8, -26], mel(58, 52, k), 0.5, 0.4), 0.38, { flash: ["#FFD6F0", 0.4 * eclair(c.T, ev.repart, 1, 0.3)], sec: bosse(c.T, ev.repart, 0.08, 0.3) });
  }),
  P("s07p3", t("place disco, guirlandes allumées, ciel violet", "la foule les bras ouverts, des danseurs au premier plan", "tous rouvrent grand les bras vers le ciel, sourires", "grue qui monte depuis le ras du sol derrière la foule", "projecteurs éclatants, halo rose et turquoise", "confettis, étincelles, vignette légère", "musique de danse joyeuse, applaudissements"), 6, 9, (c) => {
    const k = lisse(c.p);
    return etat(c, "ville", viser(mel3([4, 2.0, 15], [3, 9, 18], k), mel3([0, 6, -14], [0, 8, -22], k), mel(62, 58, k), 0.5, 0.4), 0.35);
  }),
  P("s07p4", t("dernière image : grande vitre fissurée qui sépare la rue disco (damier) et la salle de danse (parquet)", "Lina d'un côté de la vitre, Maya de l'autre, face à face", "chacune lève une main contre la vitre, paume contre paume ; leurs sourires se répondent", "plan de profil, de côté, petit travelling avant", "magenta et turquoise côté ville, ambre côté salle, éclat blanc aux mains", "confettis, fissure lumineuse, vignette", "musique qui s'adoucit, carillon de cristal quand les mains se touchent"), 6, 16, (c) => {
    const k = lisse(c.p);
    return etat(c, "vitre", viser(mel3(vi(-8.0, 2.4, 0.6), vi(-6.8, 2.3, 0.5), k), vi(0.77, mel(1.9, 1.85, k), 0), mel(38, 34, k), 0.5, 0.36), 0.45);
  }),
  P("s07p5", t("dernière image : la vitre fissurée entre la ville et la salle", "Lina et Maya, mains collées de chaque côté de la vitre", "les deux paumes se touchent sur la glace ; Lina lève la gauche, Maya la droite : miroir", "orbite lente serrée autour des mains, puis fondu au noir", "éclat blanc au point de contact, ambre et rose de chaque côté", "lueur pulsante, fondu au noir final", "carillon de cristal, musique douce qui s'éteint avec le fondu au noir"), 6, 23, (c) => {
    const k = lisse(c.p);
    const d = D(c);
    return etat(c, "vitre", orb(vi(0.77, 1.8, 0), [8.6, 6.4], [-1.6, -1.2], [2.4, 2.3], k, mel(34, 30, k), 0.36), 0.5, { noir: NOIR(c, d) });
  }),
];
