/**
 * « École / Diapason » — mise en scène plan par plan (récit : histoires/recits/ecole-diapason.json). Chaque plan démarre sur un mot [scène, mot]
 * (scène 1 = indice 0). Lieux : la cour et le Diapason (scènes 1, 2, 5, 7–9), le hall et la classe haute (scène 2), le sous-sol (scènes 2, 3, 6),
 * le bureau de M. Falsetto (scène 3), la chambre du souvenir (scène 4). Images-clés : le « 0 » du Diapason (4,8 s), les trois indices (verres 35,1 /
 * poussière 36,1 / pigeons 37,2), les initiales du père sur la pierre (47,4), la cloche qui se balance (63,4) puis qui chante (66,5 →), le père doré
 * (70,2), la cour finale les têtes levées (76,5 →) et le Diapason qui éclate (77,4), fondu au noir à la fin de la voix.
 */
import type { PlanGen } from "../../types";
import { D, P, entre, lisse, mel, mel3, plus, secousse, viser, type Cam, type V3 } from "../cam";
import type { EtatConte } from "../lib";
import { bu, ch, hl, ht, ss } from "./monde";
import { acteurAff, locA } from "./Decor";

type Ev = Record<string, number>;
type C = { T: number; p: number; data: unknown };
const evD = (c: { data: unknown }) => (c.data as { ev: Ev }).ev;
const NOIR = (c: { T: number }, d: { finNarration: number }) => lisse(entre(c.T, d.finNarration - 0.02, d.finNarration + 0.14));
const eclat = (T: number, t0: number, amp: number, dur = 0.14) => amp * entre(T, t0 - 0.03, t0) * (1 - entre(T, t0 + 0.02, t0 + dur));
const k01 = (T: number, a: number, b: number) => lisse(entre(T, a, b));
const H = (x: number, y: number, z: number): V3 => hl([x, y, z]);
const HA = (x: number, y: number, z: number): V3 => ht([x, y, z]);
const S = (x: number, y: number, z: number): V3 => ss([x, y, z]);
const B = (x: number, y: number, z: number): V3 => bu([x, y, z]);
const K = (x: number, y: number, z: number): V3 => ch([x, y, z]);
/** Point du repère d'un acteur dessiné (+z devant lui). */
const A = (c: C, id: string, v: V3): V3 => locA(c.data as never, id, c.T, v);
/** Visage d'un acteur dessiné : caméra devant lui à (cote, haut, dist), visée sur sa tête. */
function visage(c: C, id: string, cote: number, haut: number, dist: [number, number], fov: [number, number], cibleY = 2.35, sy = 0.4): Cam {
  const k = lisse(c.p);
  return viser(A(c, id, [cote, haut, mel(dist[0], dist[1], k)]), A(c, id, [0, cibleY, 0]), mel(fov[0], fov[1], k), 0.5, sy);
}

// ------------------------------------------------------------------ Ambiances par lieu
type Lieu = "cour" | "hall" | "haut" | "sous" | "nuit" | "bureau" | "chambre";
const FOND: Record<Lieu, [[string, number, number], string]> = {
  cour: [["#B8CAD8", 100, 380], "#A9BFCE"],
  hall: [["#D6DCDC", 90, 260], "#D6DCDC"],
  haut: [["#F2E9C6", 100, 300], "#F2E9C6"],
  sous: [["#1C261D", 32, 120], "#1C261D"],
  nuit: [["#0B100D", 20, 80], "#0B100D"],
  bureau: [["#2E1F2A", 40, 120], "#2E1F2A"],
  chambre: [["#3C2614", 30, 90], "#3C2614"],
};
const mixHex = (a: string, b: string, k: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const x = p(a);
  const y = p(b);
  return `#${[0, 1, 2].map((i) => Math.round(x[i] + (y[i] - x[i]) * k).toString(16).padStart(2, "0")).join("")}`;
};
/** Secousse de caméra de la cour : le Diapason qui s'affole, les vitres, la cloche, l'explosion finale. */
function secoue(c: { T: number; data: unknown }, lieu: Lieu, cam: Cam, scale = 1): Cam {
  const ev = evD(c);
  let a = 0;
  if (lieu === "cour") {
    a += 0.05 * k01(c.T, ev.diapasonAffole, ev.diapasonAffole + 0.4) * (1 - k01(c.T, ev.cloche + 0.5, ev.cloche + 1.4));
    a += 0.05 * k01(c.T, ev.vitres, ev.vitres + 0.2) * (1 - k01(c.T, ev.cloche + 0.5, ev.cloche + 1.4));
    a += 0.012 * k01(c.T, ev.clocheChante, ev.clocheChante + 0.5) * (1 - k01(c.T, ev.finDiapason - 1.4, ev.finDiapason - 1.0));
    const u = c.T - ev.finDiapason;
    if (u >= -0.01 && u < 0.7) a += 0.3 * Math.exp(-Math.max(0, u) * 6);
    const w = c.T - ev.lacheMic;
    if (w >= -0.01 && w < 0.3) a += 0.05 * Math.exp(-Math.max(0, w) * 14);
  }
  if (lieu === "nuit") {
    const u = c.T - ev.planches;
    if (u >= -0.01 && u < 0.9) a += 0.04 * Math.exp(-Math.max(0, u) * 4);
  }
  a *= scale;
  if (a < 0.002) return cam;
  return { ...cam, pos: plus(cam.pos, secousse(c.T, a)) };
}
function etat(c: { T: number; data: unknown }, lieu: Lieu, cam: Cam, vignette = 0.4, extra: Partial<EtatConte> = {}): EtatConte {
  const ev = evD(c);
  const [f0, ciel0] = FOND[lieu];
  const dore = lieu === "cour" ? k01(c.T, ev.clocheChante - 0.4, ev.clocheChante + 1.6) : 0;
  const brouillard: [string, number, number] = dore > 0 ? [mixHex(f0[0], "#E8CFA0", dore * 0.8), f0[1], f0[2]] : f0;
  const ciel = dore > 0 ? mixHex(ciel0, "#E8CFA0", dore * 0.8) : ciel0;
  const flash = Math.max(
    eclat(c.T, ev.zero, 0.26, 0.2),
    eclat(c.T, ev.diapasonAffole, 0.34, 0.2),
    eclat(c.T, ev.cloche, 0.24, 0.2),
    eclat(c.T, ev.clocheChante, 0.3, 0.3),
    eclat(c.T, ev.pereOr0 + 0.05, 0.5, 0.35),
    eclat(c.T, ev.finDiapason, 0.8, 0.5),
    eclat(c.T, ev.initiales, 0.2, 0.25),
  );
  const fl: [string, number] = c.T < ev.zero + 0.4 && c.T > ev.zero - 0.2 ? ["#FF6A4A", Math.min(0.5, flash)] : c.T >= ev.pereOr0 - 0.1 && c.T < ev.pereOr1 + 0.4 ? ["#FFD27A", Math.min(0.6, flash)] : ["#FFF2D0", Math.min(0.9, flash)];
  const dorure: [string, number] | undefined = dore > 0.02 ? ["#FFC060", 0.1 * dore] : undefined;
  const fx = { vignette, ...(flash > 0.01 ? { flash: fl } : {}), ...(dorure ? { teinte: dorure } : {}), ...(extra.fx ?? {}) };
  return { cam: secoue(c, lieu, cam), brouillard, ciel, ...extra, fx };
}
/** Titre normalisé d'un plan (sert au storyboard livré). */
const t = (decor: string, perso: string, action: string, camera: string, lumiere: string, effets: string, son: string) => `Décor : ${decor} | Personnages : ${perso} | Action/expressions : ${action} | Caméra : ${camera} | Lumière : ${lumiere} | Effets : ${effets} | Son : ${son}`;

const COUR = "cour pavée devant la façade vitrée aux neuf étages colorés ; le Diapason de laiton à grand pavillon devant la marquise";
const FILE = "élèves en uniformes jaune/blanc, bleu clair et gris, en file devant le Diapason";
const SOUS = "sous-sol : classe des Grondements aux tuyaux apparents et néons verdâtres";
const PUITS = "puits de pierre derrière la porte condamnée : corde coupée net, initiales gravées";
const APPEL = "cour de l'Appel solennel : toute l'école en cercle autour de l'estrade, Diapason au nord, beffroi en haut à gauche";

export const PLANS: PlanGen[] = [
  // ======================= SCÈNE 1 — « Dans cette école, plus ta voix est aiguë, plus tu vaux. La mienne est si grave que la machine affiche zéro. »
  P("s01p1", t(COUR, FILE, "plongée vertigineuse sur la façade et ses bandeaux d'étage ; le premier élève dit « Présent » : 880, un rai d'or le hisse tout en haut", "grue qui descend de la façade vers le Diapason", "ciel froid du matin, bandeaux colorés qui s'allument", "rai de lumière, étiquette de chiffre, vignette", "souffle de vent, « Présent » aigu, tintement de laiton"), 0, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, "cour", viser(mel3([4, 40, 40], [-1.5, 7.5, 12], k), mel3([0, 14, -22], [0, 3.6, -7.2], k), mel(62, 50, k), 0.5, 0.45), 0.5);
  }),
  P("s01p2", t(COUR, "deux élèves aigus devant le pavillon (740, 512) ; derrière eux la façade aux neuf étages", "le deuxième dit « Présent » et s'élève lui aussi ; « plus tu vaux » : le chiffre décide de la hauteur", "contre-plongée de côté sur l'élève puis bascule vers les étages", "laiton brillant, bandeaux d'étage qui s'allument un à un", "étiquette de chiffre, rai de lumière, bandeaux lumineux", "« Présent », bourdon du Diapason, montée de notes"), 0, 5, (c) => {
    const k = lisse(c.p);
    return etat(c, "cour", viser(mel3([5.2, 1.5, -2.2], [4.4, 1.7, -3.4], k), mel3([0, 3.4, -7.4], [0, 13, -22], k * k), mel(54, 58, k), 0.5, 0.45), 0.45);
  }),
  P("s01p4", t(COUR, "le narrateur (12 ans, pull bleu-gris, cheveux en bataille) en haut de la file, regard baissé ; derrière lui, des élèves qui ricanent", "il attend son tour : honte contenue", "plan serré de trois quarts sur son visage", "lumière froide, ombre du pavillon sur lui", "vignette", "silence tendu, souffle"), 0, 11, (c) => {
    return etat(c, "cour", visage(c, "nar", 3.4, 2.1, [0.9, 0.3], [40, 36], 2.3, 0.42), 0.55);
  }),
  P("s01p5", t(COUR, "le narrateur de dos, minuscule sous le Diapason ; l'écran affiche un « 0 » rouge", "« affiche zéro » : le chiffre rouge s'allume, l'élève reste figé", "plan par-dessus l'épaule, poussée sur l'écran", "rouge du zéro sur le laiton", "flash rouge, vignette, tremblement du pavillon", "bourdon grave qui retombe, « bip » vide"), 0, 18, (c) => {
    const k = lisse(c.p);
    return etat(c, "cour", viser(mel3([1.8, 2.5, -3.2], [1.3, 2.7, -4.5], k), [0.0, 2.9, -7.7], mel(46, 36, k), 0.5, 0.42), 0.55);
  }),

  // ======================= SCÈNE 2 — « Chaque matin, on dit « Présent » dans le Diapason. Un chiffre s'affiche et décide de ton étage : voix aiguës en haut, au soleil ; voix graves en bas. Moi, je suis au sous-sol. »
  P("s02p1", t(COUR, "la file du matin ; le narrateur s'éloigne la tête basse vers l'entrée ; M. Falsetto, grand et maigre, sous la marquise", "chaque matin le même rituel", "plan large qui avance vers le Diapason", "matin pâle, bandeaux d'étage", "poussière dans l'air", "cour qui s'éveille, pas, bourdon"), 1, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, "cour", viser(mel3([11, 3.2, 5.5], [6.5, 2.7, -0.5], k), [-1, 3.4, -9], mel(56, 50, k), 0.5, 0.45), 0.4);
  }),
  P("s02p2", t(COUR, "un élève de milieu de file qui parle dans le Diapason (612)", "il dit « Présent » : le chiffre 612 s'affiche ; le Diapason, armoire de laiton à pavillon, juge sa voix", "plan moyen de profil, léger rapprochement", "laiton, ciel froid", "étiquette de chiffre", "« Présent », bourdon du Diapason"), 1, 5, (c) => {
    return etat(c, "cour", visage(c, "q4", -2.6, 2.3, [2.8, 2.2], [46, 40], 2.3, 0.42), 0.45);
  }),
  P("s02p4", t(COUR, "l'écran du Diapason (905), puis la façade aux neuf étages dont le dernier brille", "« un chiffre s'affiche et décide de ton étage » : 905, tout en haut", "plan en plongée sur l'écran, puis relevé vers la façade", "écran lumineux sur laiton, puis bandeaux d'étage", "rai de lumière doré, bandeaux qui s'allument", "ding montant, vibration, montée de notes"), 1, 10, (c) => {
    const k = lisse(c.p);
    const u = lisse(entre(c.p, 0.5, 1));
    return etat(c, "cour", viser(mel3(mel3([1.8, 4.9, -1.0], [1.2, 4.6, -2.2], k), [0, 1.8, 9.0], u), mel3([0.0, 3.0, -7.7], [0, 17, -22], u), mel(44, mel(38, 58, u), k), 0.5, 0.45), 0.45);
  }),
  P("s02p6", t("hall monumental, grand escalier de marbre, immense baie de soleil au palier", "des élèves aigus en uniformes jaune/blanc qui courent vers la lumière", "« voix aiguës en haut » : ils montent l'escalier vers le soleil", "contre-plongée depuis le bas de l'escalier", "or du soleil, rais dorés", "rais de lumière, poussière dorée", "pas pressés qui montent, chœur aigu"), 1, 19, (c) => {
    const k = lisse(c.p);
    return etat(c, "hall", viser(mel3(H(0, 1.8, 10), H(0, 2.3, 7), k), mel3(H(0, 5, -6), H(0, 9, -12), k), mel(60, 56, k), 0.5, 0.45), 0.35);
  }),
  P("s02p7", t("classe haute, étage 9 : grande baie, parquet doré, pupitres, plantes", "élèves aigus assis au soleil, certains lèvent la main", "« au soleil » : la classe lumineuse du dernier étage", "plan large qui glisse vers les fenêtres", "soleil éclatant, rais, poussière dorée", "rais de lumière, poussière", "chant d'oiseaux, murmure feutré"), 1, 23, (c) => {
    const k = lisse(c.p);
    return etat(c, "haut", viser(mel3(HA(-12, 3.4, 10), HA(-5, 3.0, 8), k), HA(-1, 3.4, -6), mel(58, 52, k), 0.5, 0.45), 0.3);
  }),
  P("s02p8", t("hall, la porte basse « SOUS-SOL » dans le mur gauche : un trou sombre", "trois élèves gris qui descendent l'un derrière l'autre, puis le narrateur seul devant l'arche", "« voix graves en bas » : ils s'enfoncent dans l'ombre ; « Moi » : il reste, les épaules rentrées", "travelling latéral vers l'arche puis passage de l'autre côté pour le visage", "lumière blanche du hall contre le noir de l'arche", "vignette forte", "pas lourds qui s'éloignent, bourdon grave, silence"), 1, 26, (c) => {
    const k = lisse(c.p);
    const u = lisse(entre(c.p, 0.55, 0.9));
    const wide = viser(mel3(H(-11, 2.0, 0.5), H(-14, 1.9, -1.0), k), H(-24, 1.8, -5.4), mel(54, 46, k), 0.5, 0.45);
    const face = visage(c, "nar", 0.6, 2.7, [4.2, 3.6], [38, 36], 2.35, 0.42);
    const cam = u < 0.02 ? wide : u > 0.98 ? face : viser(mel3(wide.pos, face.pos, u), mel3(H(-24, 1.8, -5.4), A(c, "nar", [0, 2.35, 0]), u), mel(46, 34, u), 0.5, 0.45);
    return etat(c, "hall", cam, 0.55);
  }),

  // ======================= SCÈNE 3 — « Là, on nettoie les tableaux des autres. On nous appelle les Grondements. Le directeur, monsieur Falsetto, répète : « Une voix qu'on n'entend pas ne vaut rien. » »
  P("s03p1", t(SOUS, "le narrateur frotte un tableau ; des élèves gris déjeunent assis par terre, plateaux posés sur le sol", "« Là, on nettoie » : la classe des Grondements", "travelling avant depuis la porte jusqu'au narrateur de dos", "néons verdâtres, tuyaux, soupiraux", "poussière, vignette", "bourdon de tuyaux, éponge qui frotte"), 2, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, "sous", viser(mel3(S(-1, 3.4, 5), S(-14.0, 2.5, -3.6), k), mel3(S(-8, 1.5, -4), A(c, "nar", [0, 2.3, 0]), k), mel(56, 44, k), 0.5, 0.45), 0.5);
  }),
  P("s03p3", t(SOUS, "des élèves gris assis par terre devant leur plateau", "« On nous appelle » : ils mangent à même le sol", "plan bas, presque au ras du sol", "néon verdâtre", "vignette", "murmures, couverts, bourdon grave"), 2, 7, (c) => {
    const k = lisse(c.p);
    return etat(c, "sous", viser(mel3(S(-1.5, 1.3, 3.8), S(-2.6, 1.2, 3.0), k), S(-6.2, 1.1, -2.4), mel(56, 48, k), 0.5, 0.45), 0.55);
  }),
  P("s03p4", t(SOUS, "l'enseigne « GRONDEMENTS » au-dessus de la porte de la classe", "« les Grondements » : le nom qu'on leur donne", "plan fixe sur l'enseigne, léger recul", "néon sur béton", "vignette", "grondement sourd de la chaufferie"), 2, 11, (c) => {
    const k = lisse(c.p);
    return etat(c, "sous", viser(mel3(S(-4.0, 2.4, 0.2), S(-6.5, 2.6, 0.0), k), S(12, 3.6, 0), mel(52, 58, k), 0.5, 0.45), 0.55);
  }),
  P("s03p5", t("bureau de M. Falsetto : boiseries, tapis prune, grande fenêtre en contre-jour", "M. Falsetto debout, immense et maigre, costume prune ; le narrateur minuscule devant lui", "« Le directeur » : la convocation", "plan large depuis l'entrée du bureau", "contre-jour de la fenêtre, lampe de laiton", "rais dans la poussière", "tic-tac d'horloge, pas feutrés"), 2, 12, (c) => {
    const k = lisse(c.p);
    return etat(c, "bureau", viser(mel3(B(1.5, 3.4, 10), B(0.8, 3.2, 8), k), B(0, 3.6, -4), mel(58, 52, k), 0.5, 0.45), 0.5);
  }),
  P("s03p6", t("bureau de M. Falsetto", "M. Falsetto : visage long, moustache fine, nœud papillon doré, regard de haut", "« monsieur Falsetto, répète » : portrait de la voix de fausset, il se redresse, la canne-diapason en main", "contre-plongée de trois quarts", "contre-jour doré sur le costume prune", "vignette", "voix de fausset, grincement du cuir"), 2, 14, (c) => {
    return etat(c, "bureau", visage(c, "fal", -1.4, 2.35, [4.4, 3.0], [38, 32], 2.35, 0.4), 0.5);
  }),
  P("s03p8", t("bureau de M. Falsetto", "M. Falsetto qui déclame, un doigt levé, silhouette contre la fenêtre", "« Une voix qu'on n'entend pas ne vaut rien » : sentence", "plan moyen en contre-plongée, de côté", "contre-jour éclatant, ombre longue", "vignette", "voix de fausset, écho"), 2, 19, (c) => {
    const k = lisse(c.p);
    return etat(c, "bureau", viser(mel3(A(c, "fal", [3.4, 1.6, 4.0]), A(c, "fal", [3.0, 1.9, 3.4]), k), A(c, "fal", [0, 3.0, 0]), mel(52, 46, k), 0.5, 0.42), 0.55);
  }),
  P("s03p9", t("bureau de M. Falsetto", "le narrateur de dos, tête basse, en bas du cadre ; Falsetto au-dessus de lui", "« ne vaut rien » : le poids de la phrase sur lui", "plan par-dessus l'épaule du narrateur vers Falsetto", "contre-jour", "vignette forte", "silence lourd, tic-tac"), 2, 25, (c) => {
    const k = lisse(c.p);
    return etat(c, "bureau", viser(mel3(A(c, "nar", [0.9, 3.0, -1.6]), A(c, "nar", [0.7, 2.6, -1.8]), k), A(c, "fal", [0, 3.1, 0]), mel(44, 38, k), 0.5, 0.45), 0.6);
  }),

  // ======================= SCÈNE 4 — « Mon père avait la voix la plus grave de la ville. Chaque soir, il me chantait la même note pour m'endormir. Il est mort il y a cinq ans. Cette note, c'est tout ce qui me reste de lui. »
  P("s04p1", t("chambre d'enfant chaude : lit, veilleuse ambre, fenêtre étoilée, tapis rond", "un homme large penché sur le lit d'un petit garçon (le père)", "« Mon père » : le souvenir du soir", "plan large par-dessus le lit où dort l'enfant, glissé vers le visage du père", "lumière ambre de la veilleuse, ciel étoilé à la fenêtre", "teinte chaude, poussière dorée, vignette douce", "nappe chaude de cordes graves"), 3, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, "chambre", viser(mel3(K(-1.6, 3.5, -7.7), K(-3.0, 3.1, -7.6), k), mel3(K(-3.9, 1.0, -5.6), A(c, "pere", [0, 1.75, 0.5]), lisse(entre(c.p, 0.3, 1))), mel(60, 52, k), 0.5, 0.45), 0.4);
  }),
  P("s04p4", t("chambre d'enfant, la fenêtre étoilée avec la vieille tour au loin", "(aucun)", "« Chaque soir » : la fenêtre sur la nuit, la vieille tour qui veille", "plan fixe sur la fenêtre, léger rapprochement", "bleu nuit de la fenêtre contre l'ambre", "étoiles, vignette", "grillons, basse chaude"), 3, 11, (c) => {
    const k = lisse(c.p);
    return etat(c, "chambre", viser(mel3(K(4.6, 3.0, 2.2), K(2.2, 3.2, 1.2), k), K(-8.7, 3.4, -1.0), mel(46, 38, k), 0.5, 0.45), 0.4);
  }),
  P("s04p5", t("chambre d'enfant", "le père qui chante, la bouche entrouverte ; des anneaux d'or sortent de sa bouche", "« chantait la même note » : la berceuse en ondes dorées", "plan rapproché de trois quarts, anneaux dans le cadre", "ambre et or", "anneaux d'ondes dorées, notes", "la note grave de la berceuse"), 3, 15, (c) => {
    const k = lisse(c.p);
    return etat(c, "chambre", viser(mel3(K(-6.4, 3.2, -7.7), K(-5.4, 2.9, -7.5), k), A(c, "pere", [0, 1.75, 0.55]), mel(54, 46, k), 0.5, 0.42), 0.4);
  }),
  P("s04p7", t("chambre d'enfant", "le père qui s'efface peu à peu, la veilleuse qui faiblit", "« Il est mort » : le père devient transparent", "plan moyen de profil, léger recul", "ambre qui s'éteint", "fondu de la silhouette, vignette qui se resserre", "la note qui s'étire et s'éteint"), 3, 21, (c) => {
    const k = lisse(c.p);
    return etat(c, "chambre", viser(mel3(K(-0.6, 2.8, -2.6), K(0.4, 2.9, -2.8), k), A(c, "pere", [0, 1.3, 0.2]), mel(56, 50, k), 0.5, 0.45), 0.5 + 0.2 * k);
  }),
  P("s04p8", t("chambre d'enfant, le lit désormais vide", "le narrateur aujourd'hui, debout devant le lit, la main sur le cœur", "« Cette note » : tout ce qui lui reste", "plan rapproché de face, immobile", "ambre pâle, étoiles à la fenêtre", "vignette", "la note seule, très douce"), 3, 29, (c) => {
    return etat(c, "chambre", visage(c, "nar", -0.5, 2.70, [4.2, 3.6], [38, 34], 2.35, 0.42), 0.55);
  }),
  P("s04p9", t("chambre d'enfant, table de nuit : la photo du père dans son cadre, la veilleuse", "(aucun)", "« tout ce qui me reste de lui » : la photo", "gros plan sur la photo, poussée très lente", "ambre doux", "vignette, grain doré", "la note, qui s'éteint"), 3, 32, (c) => {
    const k = lisse(c.p);
    return etat(c, "chambre", viser(mel3(K(1.6, 1.7, -3.6), K(1.7, 1.5, -4.5), k), K(3.0, 1.4, -6.65), mel(30, 24, k), 0.5, 0.45), 0.5);
  }),

  // ======================= SCÈNE 5 — « Mais quand je dis « Présent », quelque chose cloche. Les verres tremblent. La poussière tombe. Les pigeons fuient la vieille tour. Personne ne regarde : ils fixent mon zéro. »
  P("s05p1", t(COUR, "le narrateur devant le Diapason, une foule d'élèves autour, M. Falsetto sous la marquise", "le rituel du matin vu de loin", "plan large qui avance", "matin pâle", "poussière", "cour, murmures, bourdon"), 4, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, "cour", viser(mel3([-10, 3.4, 6.5], [-1.2, 2.8, -3.0], k), mel3([0, 3.0, -7.6], A(c, "nar", [0, 2.3, 0]), k), mel(56, 40, k), 0.5, 0.45), 0.4);
  }),
  P("s05p3", t(COUR, "(aucun) : le vieux beffroi de pierre, sa cloche sombre dans l'arcade, pigeons perchés", "« quelque chose cloche » : un regard vers la vieille tour", "plan fixe en contre-plongée sur le beffroi", "ciel pâle contre la pierre", "vignette", "grondement très bas, cordes qui montent"), 4, 7, (c) => {
    const k = lisse(c.p);
    return etat(c, "cour", viser(mel3([-8, 2.4, 10], [-11, 2.6, 6], k), [-20, 43, -31], mel(40, 36, k), 0.5, 0.45), 0.5);
  }),
  P("s05p4", t(COUR, "premier plan : des verres d'eau sur une table ; au fond le narrateur qui dit « Présent »", "« Les verres tremblent » : l'eau frémit, les verres tintent", "plan bas, les verres en avant-plan, le narrateur flou au fond", "lumière froide sous la marquise", "verres qui tremblent, rides dans l'eau", "tintements de verres, « Présent » grave au loin"), 4, 11, (c) => {
    const k = lisse(c.p);
    return etat(c, "cour", viser(mel3([5.4, 1.6, -9.8], [9.0, 1.6, -10.0], k), mel3([6.0, 1.2, -14.2], [8.6, 1.2, -14.2], k), mel(36, 30, k), 0.5, 0.5), 0.5);
  }),
  P("s05p5", t(COUR, "la marquise vue de dessous, poussière et plâtre qui tombent dans la lumière", "« La poussière tombe » : des éclats de plâtre et un nuage fin", "plan en contre-plongée sous la marquise", "rai de lumière sur la poussière", "poussière qui tombe, éclats", "craquement léger, ruissellement de poussière"), 4, 14, (c) => {
    const k = lisse(c.p);
    return etat(c, "cour", viser(mel3([8.5, 1.9, -7.0], [8.0, 2.0, -7.6], k), mel3([3.5, 5.0, -14.0], [3.0, 4.2, -13.2], k), mel(54, 50, k), 0.5, 0.45), 0.5);
  }),
  P("s05p6", t(COUR, "le vieux beffroi : des pigeons s'envolent en gerbe de ses corniches", "« Les pigeons fuient la vieille tour » : la volée", "contre-plongée large sur le beffroi", "ciel pâle, plumes dans la lumière", "pigeons en vol", "battements d'ailes, roucoulements affolés"), 4, 17, (c) => {
    const k = lisse(c.p);
    return etat(c, "cour", viser(mel3([-14, 3.4, 8], [-12, 3.2, 6], k), mel3([-20, 34, -29], [-19, 40, -30], k), mel(56, 50, k), 0.5, 0.45), 0.45);
  }),
  P("s05p7", t(COUR, "le groupe d'élèves tournés vers l'écran, le regard vide, personne ne lève la tête", "« Personne ne regarde » : ils fixent le chiffre", "plan de face sur la foule, léger glissement", "froid, pâle", "vignette", "murmures étouffés, bourdon"), 4, 22, (c) => {
    const k = lisse(c.p);
    return etat(c, "cour", viser(mel3([10.6, 2.3, -3.4], [9.8, 2.3, -5.6], k), mel3([-1.5, 2.0, -5.5], [-1.0, 2.1, -6.5], k), mel(46, 40, k), 0.5, 0.42), 0.5);
  }),
  P("s05p9", t(COUR, "gros plan sur l'écran : le « 0 » rouge", "« mon zéro » : le chiffre qui l'enferme", "plan serré fixe sur le zéro, poussée lente", "rouge sur noir", "flash rouge, vignette", "ding grave, écho"), 4, 28, (c) => {
    const k = lisse(c.p);
    return etat(c, "cour", viser(mel3([0.4, 2.9, -4.7], [0.2, 2.9, -5.4], k), [0, 2.85, -7.7], mel(42, 36, k), 0.5, 0.45), 0.55);
  }),

  // ======================= SCÈNE 6 — « Un soir, au fond du sous-sol, une porte condamnée : « Sonnerie ». Derrière, une corde coupée net et des initiales gravées dans la pierre : celles de mon père. »
  P("s06p1", t(SOUS, "le narrateur seul avec une lanterne dans le couloir de béton, la nuit", "« Un soir » : il s'aventure plus loin que d'habitude", "plan large derrière lui, suiveur", "lanterne chaude dans la pénombre verte", "poussière, halo de lanterne, vignette forte", "pas lents, goutte d'eau, bourdon de tuyaux"), 5, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, "nuit", viser(mel3(S(12.5, 2.3, 1.4), S(15.0, 2.2, 1.0), k), A(c, "nar", [0, 1.8, 0.0]), mel(52, 46, k), 0.5, 0.45), 0.6);
  }),
  P("s06p3", t(SOUS, "le narrateur de dos qui avance vers le fond du couloir où se dessine une porte barrée de planches", "« une porte condamnée » : elle apparaît dans l'ombre", "suivi derrière lui, léger travelling avant", "lanterne, ampoule au fond", "vignette forte", "pas, grincement lointain"), 5, 6, (c) => {
    const k = lisse(c.p);
    return etat(c, "nuit", viser(mel3(S(72.5, 2.1, 1.0), S(75.5, 2.0, 0.8), k), mel3(S(88, 2.0, 0), S(89, 2.2, 0), k), mel(40, 34, k), 0.5, 0.45), 0.65);
  }),
  P("s06p5", t(SOUS, "la plaque de métal « SONNERIE » clouée sur la porte", "« Sonnerie » : le mot gravé", "gros plan fixe sur la plaque", "lanterne chaude", "vignette", "tintement métallique lointain, silence"), 5, 10, (c) => {
    const k = lisse(c.p);
    return etat(c, "nuit", viser(mel3(S(84.4, 2.7, 0.1), S(83.3, 2.7, 0.0), k), S(89.85, 2.65, 0), mel(56, 58, k), 0.5, 0.45), 0.65);
  }),
  P("s06p6", t(SOUS, "le narrateur qui arrache les planches ; la porte cède", "« Derrière » : il tire de toutes ses forces, les planches tombent", "plan moyen, secousse à la chute des planches", "lanterne, poussière qui jaillit", "poussière, secousse", "arrachement de bois, clous qui tombent, souffle"), 5, 13, (c) => {
    const k = lisse(c.p);
    return etat(c, "nuit", viser(mel3(S(83.6, 2.0, 3.4), S(84.6, 2.1, 3.0), k), S(88.6, 1.8, -0.6), mel(46, 42, k), 0.5, 0.45), 0.65);
  }),
  P("s06p7", t(PUITS, "(aucun) : le puits de pierre, un rai de jour tombe d'en haut, la corde pend", "« une corde » : elle descend de la poulie dans le rayon de lumière", "contre-plongée le long de la corde jusqu'à la poulie", "rai de jour poussiéreux", "poussière en suspension, rai de lumière", "souffle de vent dans le puits, grincement de poulie"), 5, 15, (c) => {
    const k = lisse(c.p);
    return etat(c, "sous", viser(mel3(mel3(S(96.0, 2.0, 2.6), S(97.0, 3.0, 2.2), k), S(97.2, 8.6, 2.2), lisse(entre(c.p, 0.5, 1))), mel3(S(99, 9, 0), S(99, 8.15, 0), lisse(entre(c.p, 0.5, 1))), mel(62, mel(54, 30, lisse(entre(c.p, 0.5, 1))), k), 0.5, 0.45), 0.5);
  }),
  P("s06p9", t(PUITS, "le mur de pierre où sont gravées les initiales « J.M. » et une petite cloche ; le narrateur devant", "« des initiales gravées » : la pierre taillée à la main", "plan large sur le mur et le narrateur minuscule", "rai de jour doré sur la pierre", "poussière dorée, lueur qui monte", "silence, harmonique très douce"), 5, 20, (c) => {
    const k = lisse(c.p);
    return etat(c, "sous", viser(mel3(mel3(S(100.5, 3.3, -3.0), S(102.0, 3.4, -1.8), k), S(104.4, 3.9, 3.3), lisse(entre(c.p, 0.4, 1))), S(106.88, 3.7, 1.2), mel(46, 28, lisse(entre(c.p, 0.4, 1))), 0.5, 0.45), 0.5);
  }),
  P("s06p11", t(PUITS, "le narrateur de face, les yeux brillants de larmes, devant les initiales de son père", "« celles de mon père » : il comprend", "gros plan de face, immobile", "doré chaud sur le visage", "lueur dorée, vignette", "la note grave de la berceuse, très lointaine"), 5, 26, (c) => {
    const k = lisse(c.p);
    return etat(c, "sous", viser(mel3(S(106.5, 2.2, 3.6), S(106.3, 2.1, 2.9), k), A(c, "nar", [0, 2.3, 0.3]), mel(52, 44, k), 0.5, 0.42), 0.55);
  }),

  // ======================= SCÈNE 7 — « Vendredi, Appel solennel. Devant toute l'école, monsieur Falsetto me tend le micro : « Dis Présent. Encore zéro, et tu pars. » »
  P("s07p1", t(APPEL, "(aucun) : la bannière « APPEL SOLENNEL » sur la façade, les oriflammes dorés", "« Vendredi » : jour de l'Appel", "grue : de la bannière en contre-plongée vers la plongée haute sur le cercle", "ciel pâle, drapeaux", "vignette", "cuivres sourds, cloche d'école lointaine"), 6, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, "cour", viser(mel3([0, 5.0, 34], [10, 26, 26], k), mel3([0, 15, -22], [0, 1, 1.5], lisse(entre(c.p, 0.3, 1))), mel(60, 54, k), 0.5, 0.45), 0.45);
  }),
  P("s07p3", t(APPEL, "des visages d'élèves en cercle qui regardent l'estrade ; certains chuchotent", "« Devant toute l'école » : des centaines d'yeux", "plan bas glissant sur les rangs", "froid, pâle", "vignette", "chuchotements, toux"), 6, 3, (c) => {
    const k = lisse(c.p);
    return etat(c, "cour", viser(mel3([-1.8, 2.3, 7.0], [1.8, 2.3, 7.2], k), [0, 2.3, 13.2], mel(52, 46, k), 0.5, 0.45), 0.5);
  }),
  P("s07p4", t(APPEL, "M. Falsetto sur l'estrade, canne-diapason, nœud papillon doré", "« monsieur Falsetto » : il toise l'école", "contre-plongée de trois quarts", "ciel pâle derrière, costume prune", "vignette", "voix de fausset amplifiée, léger larsen"), 6, 6, (c) => {
    const k = lisse(c.p);
    return etat(c, "cour", viser(mel3(A(c, "fal", [3.0, 1.2, 5.2]), A(c, "fal", [2.4, 1.6, 4.4]), k), A(c, "fal", [0, 3.3, 0]), mel(42, 36, k), 0.5, 0.42), 0.5);
  }),
  P("s07p6", t(APPEL, "le micro au bout du bras de Falsetto, face à la bouche du narrateur", "« le micro » : l'objet qui juge", "plan de profil entre Falsetto et le narrateur : le micro tendu au bout du bras", "froid, reflet métallique", "vignette", "larsen, souffle dans le micro"), 6, 11, (c) => {
    const k = lisse(c.p);
    return etat(c, "cour", viser(mel3(A(c, "fal", [-3.8, 1.9, 1.0]), A(c, "fal", [-3.0, 2.0, 1.7]), k), A(c, "fal", [-0.3, 2.1, 1.5]), mel(44, 38, k), 0.5, 0.45), 0.5);
  }),
  P("s07p8", t(APPEL, "le visage du narrateur, tendu, les yeux fixes", "« Encore zéro » : la menace", "gros plan de face, poussée lente", "froid, léger contre-jour", "vignette forte", "silence, battement de cœur"), 6, 16, (c) => {
    const k = lisse(c.p);
    return etat(c, "cour", viser(mel3([1.9, 2.9, -1.1], [1.4, 2.8, -0.3], k), A(c, "nar", [0, 2.35, 0]), mel(40, 34, k), 0.5, 0.42), 0.6);
  }),
  P("s07p9", t(APPEL, "le cercle des élèves, certains ricanent ; Falsetto et le narrateur au centre", "« tu pars » : tout le monde attend la chute", "plan large bas depuis l'intérieur du cercle", "froid", "vignette", "silence, ricanements étouffés"), 6, 19, (c) => {
    const k = lisse(c.p);
    return etat(c, "cour", viser(mel3([-4.4, 1.5, 7.2], [-3.6, 1.6, 6.6], k), [0.0, 2.8, 2.2], mel(52, 46, k), 0.5, 0.45), 0.55);
  }),

  // ======================= SCÈNE 8 — « Alors j'ai chanté la note de mon père. Le Diapason s'est affolé. Les vitres ont vibré. Et là-haut, la cloche s'est mise à sonner toute seule. »
  P("s08p1", t(APPEL, "le narrateur, micro devant la bouche, qui inspire", "« Alors » : il se décide", "gros plan de trois quarts, poussée lente", "froid, léger or sur les joues", "vignette", "souffle long, micro qui craque"), 7, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, "cour", viser(mel3([1.5, 2.9, -0.8], [1.3, 2.8, -0.2], k), A(c, "nar", [0, 2.3, 0]), mel(40, 36, k), 0.5, 0.42), 0.5);
  }),
  P("s08p3", t(APPEL, "le visage du narrateur, larmes aux yeux, bouche ouverte sur la note", "« de mon père » : il chante pour lui", "gros plan de trois quarts bas", "or chaud sur le visage", "anneaux d'ondes dorées, lueur", "la note, vibrato léger"), 7, 6, (c) => {
    return etat(c, "cour", visage(c, "nar", -0.5, 2.05, [2.4, 2.0], [30, 26], 2.35, 0.4), 0.5);
  }),
  P("s08p4", t(APPEL, "le Diapason qui s'affole : fourche qui vibre, pavillon incandescent, chiffres qui défilent, étincelles", "« Le Diapason s'est affolé » : la machine déraille", "contre-plongée tremblante sur la machine", "rouge et or, étincelles", "secousses, étincelles, flash", "grincements, surcharge électrique, la note qui la traverse"), 7, 8, (c) => {
    const k = lisse(c.p);
    return etat(c, "cour", viser(mel3([-9, 5.6, -3.5], [-7.6, 6.4, -5], k), [0, 5.2, -9], mel(50, 44, k), 0.5, 0.45), 0.45);
  }),
  P("s08p6", t(APPEL, "la façade de verre : toutes les vitres scintillent et tremblent, bandeaux d'étage en folie", "« Les vitres ont vibré » : la façade entière vibre, Falsetto lâche son micro", "plan moyen sur Falsetto, la façade de verre qui tremble derrière lui", "éclats bleutés qui parcourent les vitres", "scintillement des vitres, secousses", "tintement de verres qui vibrent, bourdon"), 7, 12, (c) => {
    const k = lisse(c.p);
    const f = A(c, "fal", [0, 0, 0]);
    return etat(c, "cour", viser([f[0] + 1.4, 2.3, f[2] + mel(5.8, 4.6, k)], A(c, "fal", [0, 2.5, 0]), mel(42, 36, k), 0.5, 0.42), 0.45);
  }),
  P("s08p8", t(APPEL, "des élèves qui lèvent la tête, bouche bée, puis le beffroi tout en haut", "« Et là-haut » : le regard monte jusqu'à la tour", "tilt lent de la foule vers le beffroi", "ciel pâle, or naissant", "vignette", "silence soudain, bourdon qui s'efface"), 7, 16, (c) => {
    const k = lisse(c.p);
    return etat(c, "cour", viser(mel3([-3.6, 2.4, 9.0], [-9, 3.4, 4], k), mel3([-9, 6.0, -2], [-20, 44.5, -31], k * k), mel(54, 46, k), 0.5, 0.45), 0.45);
  }),
  P("s08p9", t(APPEL, "la cloche de bronze dans l'arcade du beffroi : elle commence à se balancer, les pigeons fuient", "« la cloche » : elle bouge toute seule", "plan fixe frontal sur l'arcade du beffroi", "ciel pâle, bronze sombre qui s'éclaire", "pigeons en vol, flash doré", "premier battement de cloche, souffle d'ailes"), 7, 19, (c) => {
    const k = lisse(c.p);
    return etat(c, "cour", viser(mel3([-20, 46.4, -4], [-19, 46.2, -6], k), [-20, 47.0, -31], mel(27, 24, k), 0.5, 0.45), 0.4);
  }),
  P("s08p10", t(APPEL, "la cloche qui se balance de plus en plus, personne à portée de corde", "« toute seule » : aucune corde, aucune main", "plan rapproché oblique sur la cloche", "bronze qui se réchauffe", "oscillation, lueur dorée naissante", "grand coup de cloche, résonance"), 7, 24, (c) => {
    const k = lisse(c.p);
    return etat(c, "cour", viser(mel3([-11, 46.0, -5], [-12.5, 46.2, -8], k), [-20, 46.8, -31], mel(28, 24, k), 0.5, 0.45), 0.4);
  }),

  // ======================= SCÈNE 9 — « Elle n'a pas sonné : elle a chanté. La berceuse de mon père, note pour note. Il était le sonneur de l'école ; sa voix était restée dans la cloche. Seule la mienne savait la réveiller. Et vous, quelle voix de votre famille reconnaîtriez-vous entre mille ? »
  P("s09p1", t(APPEL, "la cloche qui se balance en silence dans l'arcade, ciel pâle", "« Elle n'a pas sonné » : un balancement sans éclat", "plan fixe en contre-plongée sur le beffroi", "bronze, ciel pâle", "vignette", "silence habité, souffle"), 8, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, "cour", viser(mel3([-14, 3.0, 4], [-15.5, 3.4, 1], k), [-20, 44.6, -31], mel(44, 40, k), 0.5, 0.45), 0.4);
  }),
  P("s09p2", t(APPEL, "la cloche qui chante : anneaux d'or immenses qui s'élargissent sur la façade et la cour", "« elle a chanté » : la voix de la cloche", "plan large depuis la cour, anneaux dans le cadre", "or sur le ciel pâle, façade qui se réchauffe", "grands anneaux d'ondes dorées, halo, flash", "la berceuse en notes de cloche, grave et chaude"), 8, 5, (c) => {
    const k = lisse(c.p);
    return etat(c, "cour", viser(mel3([-2, 2.6, 19], [-4, 2.8, 15], k), mel3([-12, 26, -26], [-17, 34, -30], k), mel(64, 58, k), 0.5, 0.45), 0.4);
  }),
  P("s09p3", t(APPEL, "les élèves immobiles, têtes levées vers la tour, notes d'or qui flottent au-dessus d'eux", "« La berceuse » : ils écoutent, un à un attendris", "plan bas sur les visages levés", "or sur les visages", "notes dorées, anneaux d'ondes", "la berceuse, note après note"), 8, 8, (c) => {
    const k = lisse(c.p);
    return etat(c, "cour", viser(mel3([-8.6, 2.2, -4.2], [-8.0, 2.3, -3.2], k), [-10.4, 2.4, 3.2], mel(48, 42, k), 0.5, 0.45), 0.4);
  }),
  P("s09p4", t(APPEL, "le narrateur, le visage baigné d'or, des larmes qui brillent", "« de mon père, note pour note » : il reconnaît chaque note", "gros plan de trois quarts, immobile", "or chaud sur le visage", "lueur dorée, anneaux", "la berceuse, tendre"), 8, 13, (c) => {
    return etat(c, "cour", visage(c, "nar", 0.8, 2.45, [2.6, 2.2], [30, 26], 2.35, 0.4), 0.5);
  }),
  P("s09p5", t(APPEL, "la cloche vue de l'intérieur du beffroi, poutre de bois, bronze qui oscille", "« Il était » : la cloche d'où tout vient", "plan oblique depuis la corniche du beffroi", "bronze et or", "anneaux d'ondes, poussière dorée", "la berceuse, plus proche"), 8, 16, (c) => {
    const k = lisse(c.p);
    return etat(c, "cour", viser(mel3([-17.6, 45.4, -5], [-17.4, 45.0, -8], k), [-17.8, 45.2, -31], mel(30, 27, k), 0.5, 0.45), 0.4);
  }),
  P("s09p7", t(APPEL, "la cloche rayonnante d'or, balancement ample", "« sa voix était restée » : la voix du père dans le bronze", "plan en contre-plongée, balancement", "or dense", "anneaux d'ondes, halo", "la berceuse, bronze vibrant"), 8, 23, (c) => {
    const k = lisse(c.p);
    return etat(c, "cour", viser(mel3([-28, 46.2, -6], [-26, 46.4, -9], k), [-20, 46.9, -31], mel(28, 24, k), 0.5, 0.45), 0.4);
  }),
  P("s09p8", t(APPEL, "la cloche vue de près, le bronze qui vibre", "« dans la cloche » : la voix du père, enfermée", "poussée lente vers le bronze", "or incandescent", "anneaux d'ondes, halo", "résonance grave"), 8, 27, (c) => {
    const k = lisse(c.p);
    return etat(c, "cour", viser(mel3([-20, 47.0, -12], [-20, 47.0, -16], k), [-20, 46.9, -31], mel(22, 18, k), 0.5, 0.45), 0.4);
  }),
  P("s09p9", t(APPEL, "le narrateur, tête levée, les yeux vers la cloche", "« Seule la mienne » : son regard monte", "plan rapproché de trois quarts bas", "or sur le visage", "lueur dorée", "la berceuse, une dernière fois"), 8, 30, (c) => {
    return etat(c, "cour", visage(c, "nar", -0.9, 2.00, [2.5, 2.0], [32, 28], 2.35, 0.42), 0.5);
  }),
  P("s09p11", t(APPEL, "les élèves immobiles, têtes levées vers le beffroi, anneaux d'or qui passent sur eux", "« Et vous » : toute l'école écoute", "orbite lente à l'intérieur du cercle", "or sur la cour", "anneaux d'ondes, notes", "la berceuse, très douce"), 8, 36, (c) => {
    const k = lisse(c.p);
    const a = mel(2.1, 3.4, k);
    return etat(c, "cour", viser([Math.sin(a) * 6.0, 2.4, 2 + Math.cos(a) * 6.0], [-Math.sin(a) * 8.5, 3.4, 2 - Math.cos(a) * 8.5], mel(56, 52, k), 0.5, 0.45), 0.4);
  }),
  P("s09p12", t(APPEL, "plan large final de la cour : tous les élèves immobiles, têtes levées vers le beffroi ; au nord, le Diapason qui s'éteint puis éclate", "« quelle voix de votre famille » : l'école suspendue", "plan large qui recule lentement, jusqu'au noir", "or sur la cour, façade chaude, ciel doré", "anneaux d'ondes, nombre qui retombe, explosion du Diapason, fondu au noir", "la berceuse qui s'éteint, silence final"), 8, 43, (c) => {
    const k = lisse(c.p);
    const d = D(c);
    return etat(c, "cour", viser(mel3([0, 15, 40], [0, 21, 52], k), mel3([-4, 12, -8], [-4, 14, -8], k), mel(62, 66, k), 0.5, 0.45), 0.5, { fx: { vignette: 0.5, noir: NOIR(c, d) } });
  }),
];
void [acteurAff, mel];
