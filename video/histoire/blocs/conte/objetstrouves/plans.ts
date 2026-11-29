/**
 * « Tout ce que tu trouves devient à toi » — mise en scène plan par plan (récit : histoires/recits/objets-trouves.json).
 * Chaque plan démarre sur un mot [scène, mot] (scène 1 = indice 0). Quatre lieux : la rue d'automne (origine), la chambre
 * aux trésors, la ruelle des Brocanteurs (couleurs puis sépia), le gros plan de la montre sur la paume de Sacha.
 * Les trois images-clés du twist : la photo du bébé et son visage côte à côte (« moi. »), les yeux du vieil homme (« son fils. »),
 * les yeux de Sacha (« un objet trouvé »). Dernier plan : la montre qui repart, puis fondu au noir sur la dernière parole.
 */
import type { PlanGen } from "../../types";
import { D, P, entre, faceA, lisse, mel, mel3, orb, plus, pos, rel, trav, viser, type V3 } from "../cam";
import type { EtatConte } from "../lib";
import { LANDAU, SACHA_MURET, VIEUX_FACE } from "./histoire";
import { MONTRE_MURET, MONTRE_TB, RL, TB, CH, pointMontre } from "./monde";

const rl = (x: number, y: number, z: number): V3 => RL([x, y, z]);
const ch = (x: number, y: number, z: number): V3 => CH([x, y, z]);
const tb = (x: number, y: number, z: number): V3 => TB([x, y, z]);

const hx = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
const mixHex = (a: string, b: string, k: number) => {
  const A = parseInt(a.slice(1), 16);
  const B = parseInt(b.slice(1), 16);
  const c = (s: number) => hx(mel((A >> s) & 255, (B >> s) & 255, k));
  return `#${c(16)}${c(8)}${c(0)}`;
};
type Brume = [string, number, number];
const FOG = {
  rue: ["#F2BC72", 55, 320] as Brume,
  rueLoin: ["#F2BC72", 90, 380] as Brume,
  chambre: ["#E8C58A", 36, 120] as Brume,
  table: ["#241410", 24, 80] as Brume,
};
const CIEL = { rue: "#F5C27A", chambre: "#E8C58A", table: "#241410" };
const ruelleCoul = { brume: ["#EAA960", 30, 120] as Brume, ciel: "#EBB878" };
const ruelleSep = { brume: ["#B9A586", 26, 100] as Brume, ciel: "#C8B08C" };
/** Ruelle : la brume et le ciel suivent la désaturation de la rue (k = 0 couleurs, 1 sépia). */
const ruelle = (cam: ReturnType<typeof viser>, k: number, vignette = 0.35, extra: Partial<EtatConte> = {}): EtatConte => ({
  cam,
  brouillard: [mixHex(ruelleCoul.brume[0], ruelleSep.brume[0], k), mel(ruelleCoul.brume[1], ruelleSep.brume[1], k), mel(ruelleCoul.brume[2], ruelleSep.brume[2], k)],
  ciel: mixHex(ruelleCoul.ciel, ruelleSep.ciel, k),
  fx: { vignette },
  ...extra,
});
const S = (cam: ReturnType<typeof viser>, brouillard: Brume, ciel: string, vignette = 0.3, extra: Partial<EtatConte> = {}): EtatConte => ({ cam, brouillard, ciel, fx: { vignette }, ...extra });
const dK = (c: { T: number }, ev: Record<string, number>) => lisse(entre(c.T, ev.decolore0, ev.decolore1));
const flash = (T: number, t0: number, amp = 0.5, av = 0.05, ap = 0.4) => amp * entre(T, t0 - av, t0 + 0.03) * (1 - entre(T, t0 + 0.07, t0 + ap));
const t = (decor: string, perso: string, action: string, camera: string, lumiere: string, effets: string, son: string) => `Décor : ${decor} | Personnages : ${perso} | Action/expressions : ${action} | Caméra : ${camera} | Lumière : ${lumiere} | Effets : ${effets} | Son : ${son}`;
const NOIR = (c: { T: number }, d: { finNarration: number }) => lisse(entre(c.T, d.finNarration - 0.02, d.finNarration + 0.14));
const SOUV = { teinte: ["#8A6A3A", 0.55] as [string, number] };

// repères de la montre sur la table
const LID = () => pointMontre([0, 0, 0], true, 1);
const lidNormale: V3 = [0, 0.37, 0.93];
const camPhoto = (d: number, dx = 0, dy = 0): V3 => [LID()[0] + lidNormale[0] * d + dx, LID()[1] + lidNormale[1] * d + dy, LID()[2] + lidNormale[2] * d];

export const PLANS: PlanGen[] = [
  // ======================= SCÈNE 1 — « Dans cette ville, tout ce qu'on trouve dans la rue appartient à celui qui le ramasse. Moi, je m'appelle Sacha… »
  P("s01p1", t("rue résidentielle d'automne au soleil bas, pavé de feuilles rousses, une pièce d'or au premier plan", "Sacha (garçon de 12 ans, blouson olive, mèche relevée) accroupi derrière la pièce", "la pièce scintille, il la regarde, curieux, sa main approche", "gros plan bas sur la pièce, poussée lente", "soleil rasant doré, ombres longues, étincelles", "scintillement, vignette légère", "vent d'automne, tintement discret"), 0, 0, (c) => {
    const k = lisse(c.p);
    return S(viser([mel(1.4, 1.7, k), mel(0.5, 0.42, k), mel(13.9, 14.7, k)], [1.5, mel(0.3, 0.36, k), 17.2], 40, 0.5, 0.64), FOG.rue, CIEL.rue, 0.3);
  }),
  P("s01p2", t("la rue entière vue de bas : pavillons ocre et rouille, volets turquoise, érables roux", "Sacha accroupi au loin ; vélo, parapluie, lunettes, clés et ballon abandonnés partout", "les objets scintillent le long de la rue", "travelling avant bas, grand angle", "contre-jour doré, rayons de soleil à travers les arbres", "poussières dorées, feuilles qui tombent", "vent, feuilles"), 0, 7, (c) => {
    const k = lisse(c.p);
    return S(viser([mel(-2.0, -1.0, k), mel(1.0, 1.5, k), mel(33, 27, k)], [1.0, 1.6, 8.0], 60, 0.5, 0.42), FOG.rueLoin, CIEL.rue, 0.3);
  }),
  P("s01p3", t("chaussée d'une rue d'automne, feuilles rousses, pièce d'or au premier plan", "Sacha (blouson olive, mèche relevée), accroupi puis qui se redresse", "sa main se referme sur la pièce : scintillement, il la ramasse et se relève", "gros plan bas sur la main et la pièce, puis la caméra monte avec lui", "soleil rasant doré", "éclat doré au ramassage", "ding de pièce, vent"), 0, 10, (c) => {
    const k = lisse(c.p);
    const ev = D(c).ev;
    const m = lisse(entre(c.T, ev.piece0 + 0.05, ev.piece0 + 0.75));
    return S(viser(mel3([2.7, 0.85, 14.8], [3.0, 1.5, 13.4], m), mel3([1.5, 0.5, 17.3], plus(pos(c, "sacha"), [0, 2.0, 0]), m), mel(40, 42, k), 0.5, 0.5), FOG.rue, CIEL.rue, 0.3, { fx: { vignette: 0.3, flash: ["#FFE9A6", flash(c.T, ev.piece0, 0.28)] } });
  }, { continu: true }),
  P("s01p4", t("la rue d'automne, soleil bas derrière lui", "Sacha, souriant, la pièce brandie à hauteur de visage", "« Moi, je m'appelle Sacha » : il montre sa trouvaille, fier", "plan rapproché de face, légère contre-plongée", "contre-jour doré, auréole de soleil sur les cheveux", "étincelle sur la pièce", "vent d'automne, souffle"), 0, 16, (c) => S(faceA(c, "sacha", [3.5, 3.0], 2.0, 0, 36, 2.15, 0.4), FOG.rue, CIEL.rue, 0.35)),
  P("s01p5", t("rue d'automne, objets scintillants sur la chaussée", "Sacha (blouson olive) qui court", "il court de trouvaille en trouvaille, ravi", "travelling arrière rapide devant lui, bas", "soleil rasant, ombres allongées", "feuilles soufflées", "pas rapides, tintement de clés"), 0, 20, (c) => {
    const k = lisse(c.p);
    const sa = pos(c, "sacha");
    return S(viser([mel(3.6, 1.2, k), 1.7, mel(8.4, 6.6, k)], plus(sa, [0, 1.3, 0]), 50, 0.5, 0.42), FOG.rue, CIEL.rue, 0.35);
  }),
  P("s01p6", t("chaussée d'automne : lunettes, ballon et clés abandonnés", "Sacha accroupi puis qui bondit", "il attrape les lunettes puis le ballon, sans jamais s'arrêter", "travelling latéral bas qui suit ses mains", "soleil rasant, étincelles", "scintillements qui s'éteignent à chaque ramassage", "ding, tintement, souffle"), 0, 24, (c) => {
    const k = lisse(c.p);
    const ev = D(c).ev;
    const cible = mel3([0.2, 0.5, 11.8], [-0.8, 0.9, 8.9], lisse(entre(c.T, ev.lunettes + 0.2, ev.ballon)));
    return S(viser(mel3([-4.8, 1.7, 15.4], [-4.6, 1.8, 12.2], k), plus(cible, [0, 0.7, 0]), 52, 0.5, 0.45), FOG.rue, CIEL.rue, 0.35);
  }),

  // ======================= SCÈNE 2 — « Une pièce, un vélo, un parapluie. Les voisins grognent, mais la règle est la règle… ma chambre déborde de trésors. »
  P("s02p1", t("chaussée d'automne", "Sacha (même blouson, même mèche) accroupi", "une pièce de plus : sa main la cueille", "gros plan bas, poussée vive", "soleil rasant", "éclat doré", "ding de pièce"), 1, 0, (c) => {
    const k = lisse(c.p);
    const ev = D(c).ev;
    return S(viser([mel(5.6, 5.2, k), mel(1.0, 0.8, k), mel(-6.2, -5.8, k)], [3.5, 0.35, -3.0], 42, 0.5, 0.52), FOG.rue, CIEL.rue, 0.3, { fx: { vignette: 0.3, flash: ["#FFE9A6", flash(c.T, ev.piece1, 0.28)] } });
  }),
  P("s02p2", t("bord de trottoir, vélo couché contre la bordure", "Sacha qui redresse le vélo turquoise", "il relève le vélo d'un geste vif, tout sourire", "plan moyen bas, légère contre-plongée", "soleil rasant doré", "—", "sonnette de vélo, cliquetis"), 1, 2, (c) => {
    const k = lisse(c.p);
    return S(viser([mel(-0.2, -0.6, k), 1.2, mel(-10.4, -10.0, k)], [-4.6, 1.6, -5.2], 56, 0.5, 0.45), FOG.rue, CIEL.rue, 0.3);
  }),
  P("s02p3", t("chaussée d'automne, voiture rouille en arrière-plan", "Sacha qui ouvre un parapluie rouge et crème au-dessus de sa tête", "le parapluie claque, il rayonne", "contre-plongée serrée qui monte avec le parapluie", "soleil rasant, rebord de la coupole en contre-jour", "—", "claquement de parapluie"), 1, 5, (c) => {
    const k = lisse(c.p);
    return S(viser([mel(1.2, 1.9, k), mel(0.9, 1.5, k), -13.2], [3.8, mel(1.8, 3.1, k), -10.2], 56, 0.5, 0.44), FOG.rue, CIEL.rue, 0.3);
  }),
  P("s02p4", t("rue d'automne : trottoir, pelouses jaunies, trois pavillons", "Sacha qui passe avec son vélo et son parapluie ; trois voisins grognons (robe de chambre, gilet kaki, lunettes)", "les voisins lèvent le poing, croisent les bras, pointent du doigt", "travelling latéral depuis la chaussée", "soleil rasant doré, ombres longues des érables", "feuilles qui tombent", "murmure de rue, feuilles"), 1, 6, (c) => {
    const k = lisse(c.p);
    return S(viser([0.8, 1.8, mel(10.2, 3.6, k)], [11.8, 2.2, mel(6.2, -0.2, k)], 52, 0.5, 0.45), FOG.rue, CIEL.rue, 0.35);
  }),
  P("s02p5", t("trottoir devant les pavillons", "Sacha, large sourire, le vélo à son côté", "« mais la règle est la règle » : il hausse les épaules, sûr de lui", "plan rapproché de face qui recule devant lui", "soleil rasant doré", "—", "murmure de voisins"), 1, 9, (c) => S(faceA(c, "sacha", [3.8, 4.2], 2.2, 1.2, 40, 2.1, 0.42), FOG.rue, CIEL.rue, 0.35)),
  P("s02p6", t("trottoir, un pavillon turquoise derrière", "Sacha serrant son butin contre lui, la voisine aux lunettes qui pointe le doigt", "« je ne rends jamais rien » : il secoue la tête", "plan rapproché de trois quarts, léger arc", "soleil rasant doré", "vignette", "murmure de voisins, souffle"), 1, 15, (c) => {
    const k = lisse(c.p);
    return S(faceA(c, "sacha", [3.8, 3.3], 2.3, mel(2.8, 2.5, k), 38, 2.2, 0.4), FOG.rue, CIEL.rue, 0.4);
  }),
  P("s02p7", t("chambre de Sacha : lit à rayures, fenêtre dorée, étagères pleines, vélos adossés, plafond encombré", "Sacha au milieu, souriant", "sa chambre déborde de trésors", "travelling large depuis la porte, grand angle", "lumière dorée de la fenêtre, faisceau et poussière", "poussières dorées", "nappe douce, cliquetis de trésors"), 1, 20, (c) => {
    const k = lisse(c.p);
    return S(viser(mel3(ch(7.4, 3.6, 6.9), ch(4.6, 3.3, 5.8), k), ch(-3.4, 3.2, -3.5), 64, 0.5, 0.42), FOG.chambre, CIEL.chambre, 0.3);
  }),
  P("s02p8", t("plafond de la chambre : vélos, parapluies ouverts, horloges, lampes suspendus", "—", "tout déborde jusqu'au plafond", "plongée inversée : la caméra se lève vers le plafond", "lumière dorée qui accroche les suspensions", "vignette", "cliquetis de trésors"), 1, 23, (c) => {
    const k = lisse(c.p);
    return S(viser(ch(mel(3.6, 2.4, k), mel(1.6, 2.4, k), 6.2), ch(0.5, 7.2, mel(-1.5, -3.0, k)), 62, 0.5, 0.42), FOG.chambre, CIEL.chambre, 0.4);
  }, { continu: true }),
  P("s02p9", t("chambre de Sacha, tas de pièces d'or qui scintille au sol", "Sacha les bras en l'air sur ses trésors", "il savoure : « trésors »", "plan moyen de face, légère contre-plongée, poussée lente", "lumière dorée, étincelles sur l'or", "étincelles", "cliquetis de pièces, nappe douce"), 1, 25, (c) => {
    const k = lisse(c.p);
    return S(faceA(c, "sacha", [5.0, 4.4], 2.1, 0.5, 42, 2.0, 0.42), FOG.chambre, CIEL.chambre, 0.35);
  }),

  // ======================= SCÈNE 3 — « Un matin, ruelle des Brocanteurs, j'ai trouvé une montre à gousset, arrêtée. En la ramassant, j'ai vu la rue se décolorer… »
  P("s03p1", t("entrée de la ruelle des Brocanteurs : arche de pierre, guirlandes de lanternes, étals", "Sacha qui s'avance dans la ruelle, petit au fond", "il marche d'un pas curieux sous les lanternes", "travelling avant bas à travers l'arche", "lumière dorée plus basse, lanternes chaudes, poussières", "poussières dorées, brume chaude", "ambiance de brocante, vent, feuilles"), 2, 0, (c) => {
    const k = lisse(c.p);
    const d = dK(c, D(c).ev);
    return ruelle(viser(mel3(rl(0.8, 3.9, 35), rl(0.8, 4.1, 30.5), k), rl(1.0, 2.2, 9), 56, 0.5, 0.44), d, 0.4);
  }),
  P("s03p2", t("arche de la ruelle : enseigne « RUELLE DES BROCANTEURS » en lettres crème sur fond rouille", "—", "l'enseigne se lit, puis la ruelle apparaît dessous", "plan fixe sur l'enseigne puis panoramique vertical vers la ruelle", "lumière dorée du matin, lanternes", "brume chaude", "ambiance de brocante"), 2, 2, (c) => {
    const k = lisse(c.p);
    return ruelle(viser(mel3(rl(0.6, 5.8, 47), rl(0.6, 5.0, 41), k), mel3(rl(0, 8.2, 24.9), rl(0.5, 2.6, 13), lisse(entre(c.p, 0.55, 1))), 54, 0.5, mel(0.28, 0.44, lisse(entre(c.p, 0.55, 1)))), 0, 0.4);
  }),
  P("s03p3", t("ruelle, étals chargés de bibelots (horloges, lampes, vases)", "Sacha, visage de face, yeux grands ouverts", "il aperçoit un éclat sur le muret : curieux, il approche", "travelling arrière à hauteur de visage", "lumière dorée, lanternes", "poussières dorées", "ambiance de brocante, pas"), 2, 5, (c) => ruelle(faceA(c, "sacha", [3.3, 3.0], 2.4, -0.4, 38, 2.15, 0.4), 0, 0.4)),
  P("s03p4", t("gros plan : la montre à gousset posée à plat, chaîne dorée étalée, fond chaud flou", "—", "la montre scintille, boîtier et chaîne bien lisibles", "gros plan en légère plongée, poussée lente", "halo doré sur le boîtier, fond ambre", "étincelles, poussières dorées", "tintement de l'éclat, tic-tac étouffé"), 2, 8, (c) => {
    const k = lisse(c.p);
    return S(viser(tb(mel(-3.4, -2.6, k), mel(3.0, 2.6, k), mel(5.2, 4.6, k)), tb(mel(0.6, 0.3, k), 0.35, 0), mel(40, 36, k), 0.5, 0.4), FOG.table, CIEL.table, 0.4);
  }, { continu: true }),
  P("s03p5", t("gros plan du cadran de la montre vue d'en haut : chiffres 12-3-6-9, graduations", "—", "les aiguilles sont à minuit, la trotteuse ne bouge pas : la montre est arrêtée", "plan zénithal sur le cadran, légère descente", "lueur dorée, ombre dure", "—", "tic-tac qui s'arrête"), 2, 11, (c) => {
    const k = lisse(c.p);
    return S(viser(tb(0.0, mel(9.0, 8.0, k), mel(3.6, 3.0, k)), tb(0.0, 0.3, 0.0), 36, 0.5, 0.4), FOG.table, CIEL.table, 0.4);
  }),
  P("s03p6", t("muret de pierre de la ruelle, jardinet derrière", "Sacha, la main droite tendue vers la montre", "il la ramasse : sa main se referme sur le boîtier doré", "plan rapproché de face depuis le jardinet, au-dessus du muret", "lumière dorée, reflet sur le boîtier", "éclat doré au ramassage", "ding discret, silence qui tombe"), 2, 12, (c) => {
    const k = lisse(c.p);
    const ev = D(c).ev;
    return ruelle(viser(mel3(rl(6.9, 1.8, 5.8), rl(6.5, 1.9, 5.9), k), rl(3.4, 1.55, 6.0), mel(46, 40, k), 0.5, 0.45), 0, 0.4, { fx: { vignette: 0.4, flash: ["#FFE9A6", flash(c.T, ev.prise, 0.3)] } });
  }, { continu: true }),
  P("s03p7", t("ruelle vue du jardinet, étals et passants derrière lui", "Sacha, visage de face, la montre serrée contre lui", "il regarde autour de lui, stupéfait : les couleurs commencent à pâlir", "plan rapproché de face depuis le jardinet, léger recul", "lumière dorée qui pâlit", "teinte qui se vide, vignette", "murmure qui s'éteint, drone grave"), 2, 15, (c) => {
    const k = lisse(c.p);
    const ev = D(c).ev;
    return ruelle(viser(mel3(rl(6.7, 2.7, 5.6), rl(7.0, 2.7, 5.6), k), rl(3.0, 2.2, 5.6), 38, 0.5, 0.38), dK(c, ev), 0.45);
  }),
  P("s03p8", t("la ruelle entière, passants au milieu des étals", "une dizaine de passants, le brocanteur, Sacha au fond près du muret ; un vieil homme qui s'avance", "tous s'immobilisent d'un coup, tournent la tête vers Sacha, regards vides", "plan large depuis l'arche, lent travelling avant", "lumière dorée qui se vide en sépia", "désaturation progressive, flash blanc léger, brume", "silence, murmure qui se fige, drone grave"), 2, 19, (c) => {
    const k = lisse(c.p);
    const ev = D(c).ev;
    return ruelle(viser(mel3(rl(-3.2, 3.6, 24.5), rl(-2.6, 3.2, 22.0), k), rl(1.8, 2.2, 5.5), 54, 0.5, 0.42), dK(c, ev), 0.45, { fx: { vignette: 0.45, flash: ["#FFFFFF", flash(c.T, ev.fige, 0.28, 0.02, 0.4)] } });
  }, { continu: true }),
  P("s03p9", t("la ruelle des Brocanteurs, désormais sépia", "les passants figés tournés vers Sacha, le vieil homme qui marche seul entre eux", "tout est immobile, sauf un vieil homme qui approche", "plongée large depuis les toits, descente lente", "sépia, lumière pâle, lanternes ternes", "sépia, vignette, brume", "silence, drone grave"), 2, 21, (c) => {
    const k = lisse(c.p);
    return ruelle(viser(mel3(rl(-1.8, 9.5, 20.5), rl(-1.0, 6.0, 17.5), k), rl(1.6, 0.6, 7.5), 56, 0.5, 0.45), 1, 0.5, { fx: { vignette: 0.5, teinte: ["#8A6A3A", 0.25] } });
  }),

  // ======================= SCÈNE 4 — « Un vieux monsieur s'est approché, les larmes aux yeux : « Cette montre est à moi. Rends-la-moi. » Mais la règle est la règle : j'ai refusé. »
  P("s04p1", t("ruelle sépia, passants figés des deux côtés", "le vieil homme (cheveux blancs, long manteau gris, écharpe bordeaux, canne) qui avance vers nous", "il marche à pas lents entre les statues vivantes", "travelling arrière bas devant lui", "sépia, lanternes ternes", "sépia, brume, vignette", "pas lents, canne sur les pavés, drone grave"), 3, 0, (c) => {
    const k = lisse(c.p);
    const v = pos(c, "vieux");
    return ruelle(viser(rl(mel(0.2, 0.0, k), 1.7, mel(3.2, 2.6, k)), plus(v, [0, 2.3, 0]), mel(50, 42, k), 0.5, 0.42), 1, 0.5, { fx: { vignette: 0.5, teinte: ["#8A6A3A", 0.2] } });
  }),
  P("s04p2", t("ruelle sépia, étals flous derrière lui", "le vieil homme, visage de trois quarts : yeux brillants, larmes qui coulent", "les larmes aux yeux, il regarde Sacha avec douceur et peine", "gros plan de visage lisible, poussée lente", "sépia, éclat doux sur les larmes", "larmes, sépia, vignette", "souffle tremblant, nappe triste"), 3, 5, (c) => {
    const k = lisse(c.p);
    return ruelle(faceA(c, "vieux", [mel(3.3, 2.9, k), 2.9], 2.6, 1.7, 36, 2.45, 0.3), 1, 0.5, { fx: { vignette: 0.5, teinte: ["#8A6A3A", 0.2] } });
  }),
  P("s04p3", t("ruelle sépia, muret au fond", "Sacha, la montre serrée dans la main droite, face au vieil homme (flou, au premier plan)", "« Cette montre est à moi » : Sacha, inquiet, serre la montre", "plan rapproché de face, par-dessus l'épaule du vieil homme", "sépia, halo doré sur la montre (seule couleur)", "sépia, vignette", "nappe triste, cœur"), 3, 10, (c) => {
    const k = lisse(c.p);
    return ruelle(faceA(c, "sacha", [mel(4.0, 3.5, k), 3.5], 2.3, -0.2, 36, 2.15, 0.34), 1, 0.5, { fx: { vignette: 0.5, teinte: ["#8A6A3A", 0.2] } });
  }),
  P("s04p4", t("ruelle sépia", "les deux mains tendues du vieil homme, paumes ouvertes, et son visage suppliant", "« Rends-la-moi » : il implore, les mains ouvertes", "plan subjectif depuis Sacha, poussée lente vers les mains", "sépia, lumière douce", "sépia, vignette forte", "souffle, nappe triste"), 3, 16, (c) => {
    const k = lisse(c.p);
    return ruelle(viser(rel(c, "sacha", [mel(-1.5, -1.2, k), 2.9, mel(-1.2, -0.8, k)]), rel(c, "vieux", [0, mel(2.2, 2.0, k), 0.4]), mel(46, 40, k), 0.5, 0.4), 1, 0.55, { fx: { vignette: 0.55, teinte: ["#8A6A3A", 0.2] } });
  }),
  P("s04p5", t("ruelle sépia", "Sacha, visage de face, mâchoire serrée, la montre contre la poitrine (halo doré)", "« Mais la règle est la règle » : il refuse, résolu", "plan rapproché en légère contre-plongée, poussée lente", "sépia, éclat doré de la montre", "sépia, vignette", "cœur, drone grave"), 3, 18, (c) => {
    const k = lisse(c.p);
    return ruelle(faceA(c, "sacha", [mel(3.8, 3.3, k), 3.3], 2.1, -0.9, 36, 2.1, 0.36), 1, 0.55, { fx: { vignette: 0.55, teinte: ["#8A6A3A", 0.2] } });
  }),
  P("s04p6", t("ruelle sépia, muret et étals", "Sacha qui tourne le dos au vieil homme, qui baisse les bras", "« j'ai refusé » : Sacha se détourne, le vieil homme s'affaisse", "plan large de profil depuis le milieu de la ruelle", "sépia, lumière pâle", "sépia, vignette", "silence, nappe triste"), 3, 25, (c) => {
    const k = lisse(c.p);
    return ruelle(viser(rl(mel(0.4, 0.8, k), 3.0, mel(14.2, 13.2, k)), rl(2.4, 2.0, 6.4), mel(46, 42, k), 0.5, 0.42), 1, 0.5, { fx: { vignette: 0.5, teinte: ["#8A6A3A", 0.2] } });
  }),

  // ======================= SCÈNE 5 — « Il a souri tristement et l'a ouverte : à l'intérieur, la photo d'un bébé. « Je l'ai perdu dans cette ruelle il y a douze ans. Quelqu'un l'a ramassé. La règle est la règle. » »
  P("s05p1", t("ruelle sépia", "le vieil homme, visage de trois quarts : sourire triste, yeux humides", "il sourit tristement", "gros plan de visage, léger recul", "sépia, lumière douce", "sépia, vignette", "nappe triste"), 4, 0, (c) => {
    const k = lisse(c.p);
    return ruelle(faceA(c, "vieux", [mel(3.6, 4.1, k), 4.1], 2.6, 1.8, 34, 2.45, 0.32), 1, 0.5, { fx: { vignette: 0.5, teinte: ["#8A6A3A", 0.2] } });
  }),
  P("s05p2", t("table de bois sombre, fond chaud flou : la paume de Sacha qui porte la montre", "main de Sacha (manche olive) et doigts du vieil homme (manche gris)", "les doigts soulèvent le couvercle : la montre s'ouvre", "gros plan en plongée sur la montre, poussée lente", "lueur dorée, ombres profondes", "étincelles, poussières", "clic du couvercle, nappe triste"), 4, 4, (c) => {
    const k = lisse(c.p);
    return S(viser(tb(0, mel(4.7, 4.0, k), mel(6.6, 5.2, k)), tb(0, 1.5, -0.4), mel(44, 38, k), 0.5, 0.46), FOG.table, CIEL.table, 0.4);
  }),
  P("s05p3", t("intérieur du couvercle de la montre : photo ancienne d'un bébé", "un bébé à la mèche relevée, grands yeux bruns, couverture crème (photo sépia)", "la photo apparaît, lisible", "gros plan frontal sur la photo, léger zoom avant", "lueur dorée sur l'or du couvercle", "étincelles, vignette", "carillon doux, souffle"), 4, 10, (c) => {
    const k = lisse(c.p);
    return S(viser(camPhoto(mel(7.2, 6.2, k)), plus(LID(), [0, 0, 0]), 34, 0.5, 0.33), FOG.table, CIEL.table, 0.4);
  }),
  P("s05p4", t("ruelle sépia", "le vieil homme, regard perdu vers le fond de la ruelle", "« Je l'ai perdu dans cette ruelle » : il baisse les yeux, larmes", "plan rapproché en légère contre-plongée, poussée lente", "sépia, lumière douce", "sépia, larmes", "nappe triste, cœur"), 4, 14, (c) => {
    const k = lisse(c.p);
    return ruelle(faceA(c, "vieux", [mel(4.2, 3.4, k), 3.4], 1.9, 1.8, 34, 2.45, 0.32), 1, 0.5, { fx: { vignette: 0.5, teinte: ["#8A6A3A", 0.2] } });
  }),
  P("s05p5", t("souvenir : le même bout de ruelle, un landau abandonné au milieu, un bébé emmailloté dedans", "un landau, personne alentour", "le landau est seul au milieu de la ruelle", "plan large bas, lente poussée vers le landau", "sépia de souvenir, lueur du fond", "teinte sépia, vignette forte, grain", "murmure lointain, nappe triste"), 4, 19, (c) => {
    const k = lisse(c.p);
    return ruelle(viser(rl(mel(0.8, 0.5, k), 2.3, mel(-14.0, -16.4, k)), plus(LANDAU, [0, 1.5, 0]), mel(46, 40, k), 0.5, 0.45), 1, 0.65, { fx: { vignette: 0.65, teinte: ["#8A6A3A", 0.5] } });
  }),
  P("s05p6", t("souvenir : le fond de la ruelle, le landau", "un inconnu en manteau bleu nuit qui se penche sur le landau", "« Quelqu'un l'a ramassé » : il soulève le paquet et le berce", "plan moyen de côté, léger arc", "sépia de souvenir", "teinte sépia, vignette forte", "pas, froissement de couverture"), 4, 26, (c) => {
    const k = lisse(c.p);
    return ruelle(viser(rl(mel(-2.8, -2.4, k), 2.0, -21.6), rl(-0.3, 1.5, -24.4), mel(46, 42, k), 0.5, 0.45), 1, 0.65, { fx: { vignette: 0.65, teinte: ["#8A6A3A", 0.5] } });
  }),
  P("s05p7", t("ruelle sépia (retour au présent)", "le vieil homme, de trois quarts, larmes aux yeux", "« La règle est la règle. » Il la répète, résigné", "plan rapproché, poussée lente", "sépia, lumière douce", "sépia, vignette", "nappe triste, cœur"), 4, 29, (c) => {
    const k = lisse(c.p);
    return ruelle(faceA(c, "vieux", [mel(4.0, 3.3, k), 3.3], 2.4, 1.6, 32, 2.45, 0.32), 1, 0.55, { fx: { vignette: 0.55, teinte: ["#8A6A3A", 0.2] } });
  }),

  // ======================= SCÈNE 6 — « Ce bébé, c'était moi. Il ne voulait pas sa montre, il voulait son fils. Et moi, j'étais un objet trouvé. Si tu trouvais un enfant perdu, tu le rendrais ? »
  P("s06p1", t("intérieur du couvercle de la montre : la photo du bébé", "le bébé à la mèche relevée", "la photo se révèle, mèche et regard", "gros plan frontal sur la photo, poussée lente", "lueur dorée", "étincelles, vignette forte", "choc grave, cœur"), 5, 0, (c) => {
    const k = lisse(c.p);
    return S(viser(camPhoto(mel(6.4, 5.2, k)), plus(LID(), [0, 0, 0]), 34, 0.5, 0.33), FOG.table, CIEL.table, 0.45);
  }),
  P("s06p2", t("ruelle sépia", "Sacha, la montre ouverte tenue contre sa joue, et la photo du bébé juste à côté de son visage : même mèche relevée, mêmes yeux", "« Ce bébé, c'était moi » : il se reconnaît", "plan rapproché de face, poussée lente entre la photo et le visage", "sépia, seul l'or de la montre garde sa couleur", "flash blanc à la révélation, vignette", "choc grave, cœur qui s'accélère"), 5, 2, (c) => {
    const k = lisse(c.p);
    const ev = D(c).ev;
    return ruelle(viser(rel(c, "sacha", [mel(-0.35, -0.55, k) , 2.3, mel(5.2, 4.4, k)]), rel(c, "sacha", [-0.55, 2.05, 0]), mel(50, 44, k), 0.5, 0.4), 1, 0.55, { fx: { vignette: 0.55, flash: ["#FFFFFF", flash(c.T, ev.moi, 0.4, 0.05, 0.45)] } });
  }),
  P("s06p3", t("ruelle sépia", "les yeux du vieil homme en très gros plan : mêmes yeux que Sacha, brillants de larmes", "« il voulait son fils » : une larme coule", "plan serré sur les yeux, zoom lent", "sépia, éclat des larmes", "larmes, vignette forte", "souffle tremblant, cœur"), 5, 10, (c) => {
    const k = lisse(c.p);
    return ruelle(faceA(c, "vieux", [mel(3.0, 2.7, k), 2.7], 2.3, 0.7, mel(20, 15, k), 2.15, 0.4), 1, 0.6, { fx: { vignette: 0.6, teinte: ["#8A6A3A", 0.2] } });
  }),
  P("s06p4", t("ruelle sépia", "Sacha, visage de face, mèche relevée bien visible, yeux qui s'embuent", "« Et moi » : il comprend, la photo près de lui", "gros plan de visage, poussée lente", "sépia", "vignette forte", "cœur, drone grave"), 5, 14, (c) => {
    const k = lisse(c.p);
    return ruelle(faceA(c, "sacha", [mel(3.6, 3.2, k), 3.2], 2.2, -0.2, 32, 2.05, 0.4), 1, 0.6, { fx: { vignette: 0.6, teinte: ["#8A6A3A", 0.2] } });
  }),
  P("s06p5", t("ruelle sépia", "les yeux de Sacha en très gros plan, brillants de larmes", "« j'étais un objet trouvé » : ses yeux se remplissent de larmes", "zoom rapide vers les yeux", "sépia, éclat des larmes", "zoom, flash blanc discret, vignette forte", "choc grave, cœur qui bat fort"), 5, 17, (c) => {
    const k = lisse(c.p);
    const ev = D(c).ev;
    return ruelle(faceA(c, "sacha", [mel(3.2, 2.7, k), 2.7], 2.2, -0.2, mel(24, 14, lisse(k)), 2.08, 0.4), 1, 0.65, { fx: { vignette: 0.65, flash: ["#FFFFFF", flash(c.T, ev.trouve, 0.3, 0.04, 0.35)] } });
  }, { continu: true }),
  P("s06p6", t("ruelle sépia, passants figés au fond", "Sacha et le vieil homme face à face, la montre ouverte entre eux", "ils se regardent, immobiles", "plan large de profil depuis la ruelle, léger travelling avant", "sépia, seul l'or de la montre brille", "sépia, vignette", "silence, nappe triste"), 5, 20, (c) => {
    const k = lisse(c.p);
    return ruelle(viser(rl(mel(-0.9, -0.2, k), 4.0, mel(14.6, 13.0, k)), rl(2.2, 1.9, 7.4), mel(50, 46, k), 0.5, 0.42), 1, 0.55, { fx: { vignette: 0.55, teinte: ["#8A6A3A", 0.2] } });
  }),
  P("s06p7", t("table de bois sombre : la montre ouverte sur la paume de Sacha", "la photo du bébé, le cadran, la trotteuse rouge", "la montre repart : la trotteuse se remet à tourner, l'or s'illumine", "poussée lente vers le cadran, léger arc", "lueur dorée qui monte, étincelles", "halo doré, fondu au noir sur la dernière parole", "tic-tac qui repart, nappe qui s'ouvre, silence final"), 5, 24, (c) => {
    const d = D(c);
    const k = lisse(c.p);
    return S(viser(tb(mel(-1.2, 0.4, k), mel(5.2, 4.0, k), mel(7.4, 5.0, k)), tb(mel(0.0, 0.1, k), mel(2.1, 1.7, k), mel(-0.4, 0.3, k)), mel(42, 34, k), 0.5, 0.5),FOG.table, CIEL.table, 0.5, { fx: { vignette: 0.5, noir: NOIR(c, d) } });
  }, { continu: true }),
];
void orb;
void trav;
void SACHA_MURET;
void VIEUX_FACE;
void MONTRE_TB;
void mel3;
