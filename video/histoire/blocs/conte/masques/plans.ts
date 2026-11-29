/**
 * « Tout le monde porte un masque » — mise en scène plan par plan (récit : histoires/recits/masques.json). Chaque plan démarre sur
 * un mot [scène, mot] (scène 1 = indice 0). Quatre lieux : la grand-rue (RUE), la confiserie et sa vitrine (VITRINE), la ruelle,
 * la place et son grand miroir (PLACE). Trois images-clés ont leur plan dédié, cadré et tenu : la grimace de la boulangère
 * (s02p4), le reflet de Léa qui pleure (s04p5), le masque de Noé qui pleure dans le miroir (s06p4).
 */
import type { PlanGen } from "../../types";
import { D, P, entre, faceA, lisse, mel, mel3, orb, plus, pos, rel, secousse, viser, freine, type V3 } from "../cam";
import type { EtatConte } from "../lib";
import { CENTRE_ANNEAU } from "./histoire";
import { PLACE, RUELLE, V, VIT, VITRINE } from "./monde";

const FOG = {
  rue: ["#E8789F", 50, 250] as [string, number, number],
  vit: ["#E8789F", 36, 200] as [string, number, number],
  place: ["#E6779F", 46, 230] as [string, number, number],
  ruelle: ["#CC70A8", 22, 120] as [string, number, number],
};
const S = (cam: ReturnType<typeof viser>, brouillard: [string, number, number], vignette = 0.45, extra: Partial<EtatConte> = {}): EtatConte => ({ cam, brouillard, fx: { vignette }, ...extra });
const pl = (x: number, y: number, z: number): V3 => [PLACE[0] + x, y, PLACE[2] + z];
const vi = (x: number, y: number, z: number): V3 => V([x, y, z]);
const rl = (x: number, y: number, z: number): V3 => [RUELLE[0] + x, y, RUELLE[2] + z];
/** Flash blanc bref (révélation). */
const flash = (T: number, t0: number, amp = 0.55, av = 0.05, ap = 0.3) => amp * entre(T, t0 - av, t0 + 0.02) * (1 - entre(T, t0 + 0.05, t0 + ap));
const NOIR = (c: { T: number }, d: { finNarration: number }) => lisse(entre(c.T, d.finNarration - 0.02, d.finNarration + 0.14));
/** Titre normalisé d'un plan (sert au storyboard livré). */
const t = (decor: string, perso: string, action: string, camera: string, lumiere: string, effets: string, son: string) => `Décor : ${decor} | Personnages : ${perso} | Action/expressions : ${action} | Caméra : ${camera} | Lumière : ${lumiere} | Effets : ${effets} | Son : ${son}`;
const LUM_RUE = "soleil bas magenta et orangé, façades gauche chaudes, façades droite et ombres violettes";
const SON_RUE = "murmure de foule feutrée, nappe de cordes tendue";

export const PLANS: PlanGen[] = [
  // ======================= SCÈNE 1 — « Dans cette ville, chaque habitant doit porter un masque… »
  P("s01p1", t("grand-rue pastel, façades et guirlandes floues dans la brume rose", "un passant (pull rouge) au masque doré lisse", "le masque sourit, immobile, et sa tête pivote lentement vers la caméra", "gros plan de face, la caméra recule au rythme de sa marche", LUM_RUE, "poussière dorée, vignette", "tintement de porcelaine très doux, foule feutrée"), 0, 0, (c) => {
    return S(faceA(c, "p0", [4.9, 4.4], 2.55, 0.05, 36, 2.36, 0.37), FOG.rue, 0.5);
  }),
  P("s01p2", t("grand-rue, façades pastel et guirlandes, bannière « PORT DU MASQUE OBLIGATOIRE »", "foule de passants masqués, tous le même sourire peint, qui marchent au même pas", "les masques de toutes formes et couleurs avancent d'un même pas, sourires identiques", "travelling avant bas dans la rue, vers la foule et la bannière", LUM_RUE, "poussière dorée, vignette", SON_RUE), 0, 5, (c) => {
    const k = lisse(c.p);
    return S(viser(mel3([0.1, 2.0, 9.0], [0.3, 2.2, 17.0], k), [0.2, 3.3, 40], mel(60, 56, k), 0.5, 0.46), FOG.rue, 0.45);
  }),
  P("s01p3", t("devanture pastel, porte d'une maison sur le trottoir", "un habitant qui sort de chez lui", "il sort, lève la main au visage et pose son masque lisse : le sourire peint apparaît", "plan moyen bas, léger travelling d'approche", "porte sombre éclairée de l'intérieur, soleil chaud sur la façade", "vignette", "grincement de porte, petit clic de porcelaine"), 0, 12, (c) => {
    const k = lisse(c.p);
    return S(viser(mel3([-0.2, 1.9, 33.0], [-1.8, 2.1, 32.2], k), [-7.6, 2.0, 29.2], mel(48, 42, k), 0.5, 0.42), FOG.rue, 0.5);
  }),
  P("s01p4", t("grand-rue, façades pastel floues", "Noé (13 ans, sweat jaune) et son masque bleu pâle lisse, sourire peint", "il marche, le masque lisse reflète la lumière ; on s'approche du sourire peint", "gros plan, poussée lente vers son visage", LUM_RUE, "poussière dorée, vignette", "pas, foule feutrée, cordes qui montent"), 0, 15, (c) => {
    const k = lisse(c.p);
    return S(faceA(c, "noe", [mel(4.8, 3.6, k), mel(4.8, 3.6, k)], 2.45, 0.1, mel(38, 32, k), 2.38, 0.38), FOG.rue, 0.5);
  }),
  P("s01p5", t("grand-rue vue vers le nord, bannière « PORT DU MASQUE OBLIGATOIRE » en haut", "dizaine de passants masqués de formes et de couleurs variées", "ils se croisent en inclinant poliment la tête, sourires peints identiques", "plan large bas, poussée lente", LUM_RUE, "poussière dorée, vignette", SON_RUE), 0, 22, (c) => {
    const k = lisse(c.p);
    return S(viser(mel3([0.0, 3.7, 0.5], [0.3, 3.9, 4.0], k), [0.3, 2.3, 22], mel(54, 50, k), 0.5, 0.46), FOG.rue, 0.45);
  }),

  // ======================= SCÈNE 2 — « Ce matin, devant la boulangerie… »
  P("s02p1", t("boulangerie pastel au comptoir ouvert, enseigne BOULANGERIE, guirlandes", "Noé qui arrive à pied, la boulangère derrière son comptoir", "Noé marche vers la boulangerie, la boulangère sourit", "plan large, léger travelling latéral", "façade pêche en plein soleil, intérieur chaud et doré", "poussière dorée, vignette", "pas, murmures sourds"), 1, 0, (c) => {
    const k = lisse(c.p);
    return S(viser(mel3([2.6, 4.0, -5.0], [1.2, 3.8, -2.0], k), [-7.6, 3.2, 6.6], mel(56, 52, k), 0.5, 0.44), FOG.rue, 0.45);
  }),
  P("s02p2", t("comptoir de la boulangerie, étagères de pains, auvent rayé", "la boulangère au masque rose sourire peint, qui regarde Noé", "elle sourit à Noé, immobile ; son masque rose reflète la lumière chaude", "plan moyen puis rapproché, poussée lente", "lumière dorée de l'étal, ombre violette sur la rue", "vignette", "murmures, cordes tendues qui montent"), 1, 5, (c) => {
    const k = lisse(c.p);
    return S(faceA(c, "boul", [mel(4.0, 3.1, k), mel(4.0, 3.1, k)], 2.45, 0.7, mel(42, 36, k), 2.36, 0.4), FOG.rue, 0.5);
  }),
  P("s02p3", t("comptoir de la boulangerie", "la boulangère, masque rose", "le sourire peint se plisse, puis se tord", "gros plan, zoom rapide vers le masque", "lumière dorée, la porcelaine brille", "vignette, craquement de la porcelaine", "craquement fin de porcelaine, souffle, nappe tendue"), 1, 12, (c) => {
    const k = freine(c.p);
    return S(faceA(c, "boul", [mel(3.5, 2.9, k), mel(3.5, 2.9, k)], 2.45, 0.1, mel(34, 29, k), 2.36, 0.4), FOG.rue, 0.55);
  }),
  P("s02p4", t("comptoir de la boulangerie", "la boulangère, masque rose en grimace", "le masque se tord en une grimace de dégoût (langue sortie, nez froncé, fissures) en fixant Noé", "très gros plan tenu, tremblement léger", "lumière dorée, vignette serrée", "vignette, tremblement", "craquement de porcelaine, choc sourd"), 1, 16, (c) => {
    const k = lisse(c.p);
    const s = secousse(c.T, 0.012);
    const f = faceA(c, "boul", [mel(3.3, 2.8, k), mel(3.3, 2.8, k)], 2.45, 0.05, 30, 2.36, 0.4);
    return S({ ...f, pos: plus(f.pos, s) }, FOG.rue, 0.62);
  }),
  P("s02p5", t("trottoir devant la boulangerie, façades pastel en face", "Noé qui recule, effrayé", "Noé recule d'un pas, les yeux grands ouverts derrière les trous de son masque", "plan moyen de face, recul avec lui", LUM_RUE, "vignette", "souffle court, cœur"), 1, 20, (c) => {
    const k = lisse(c.p);
    return S(faceA(c, "noe", [mel(3.9, 4.3, k), mel(3.9, 4.3, k)], 2.45, -0.8, 42, 2.38, 0.4), FOG.rue, 0.55);
  }),

  // ======================= SCÈNE 3 — « Je me suis retourné : tous les masques de la rue changeaient… »
  P("s03p1", t("grand-rue vers le nord, façades pastel", "Noé qui se retourne vers la rue, passants masqués qui arrivent derrière lui", "Noé pivote ; son masque bleu pâle garde son sourire peint", "orbite rapide autour de Noé, de son dos à son visage", LUM_RUE, "vignette", "souffle, cœur, cordes qui grimpent"), 2, 0, (c) => {
    const k = lisse(c.p);
    return S(orb(plus(pos(c, "noe"), [0, 2.0, 0]), [3.4, 3.0], [-1.55, 1.2], [2.5, 2.3], k, 52, 0.45), FOG.rue, 0.5);
  }),
  P("s03p2", t("grand-rue, foule de passants face à Noé", "un passant au masque nacré et une passante au masque rose, foule derrière", "toute la foule se tourne vers Noé ; en même temps leurs sourires peints changent : mépris, tristesse, colère", "plan rapproché dans la foule, légère dérive vers l'avant", LUM_RUE, "poussière dorée, vignette", "murmure sourd qui enfle, craquements de porcelaine en cascade"), 2, 5, (c) => {
    const k = lisse(c.p);
    return S(viser(mel3([-5.7, 3.2, 3.9], [-4.6, 3.0, 4.5], k), [mel(2.0, 2.8, k), 2.45, 6.8], mel(56, 52, k), 0.5, 0.45), FOG.rue, 0.5);
  }),
  P("s03p3", t("grand-rue, deux passants de près", "un passant au masque rouge (colère) puis un passant au masque nacré (mépris)", "les masques se tordent : sourcils rouges, dents serrées, puis rictus méprisant, en fixant Noé", "gros plan, panoramique rapide de l'un à l'autre", "lumière chaude, porcelaine brillante", "vignette", "craquements secs de porcelaine, grondement sourd"), 2, 12, (c) => {
    const k = lisse(entre(c.p, 0.38, 0.72));
    const a = rel(c, "p3", [0, 2.38, 0]);
    const b = rel(c, "p1", [0, 2.35, 0]);
    return S(viser([-3.0, 2.45, 4.5], mel3(a, b, k), 32, 0.5, 0.4), FOG.rue, 0.58);
  }),
  P("s03p4", t("grand-rue", "une passante au masque rose (tristesse)", "le sourire peint se retourne en une moue triste, des larmes brillantes apparaissent", "gros plan, légère poussée", "lumière chaude, porcelaine brillante", "vignette", "craquement de porcelaine, souffle tremblé"), 2, 14, (c) => {
    const k = lisse(c.p);
    return S(viser([mel(-2.9, -2.5, k), 2.6, mel(7.5, 7.2, k)], rel(c, "p8", [0, 2.32, 0]), mel(32, 27, k), 0.5, 0.4), FOG.rue, 0.58);
  }),
  P("s03p5", t("grand-rue, foule en demi-cercle face à Noé", "Noé et toute la foule masquée qui le fixe", "tous les masques montrent leur vraie expression tant qu'ils le regardent : colères, mépris, larmes", "orbite large autour de Noé et de la foule, côté sud", LUM_RUE, "vignette", "nappe de cordes tendue, murmures"), 2, 15, (c) => {
    const k = lisse(c.p);
    return S(orb([1.5, 2.3, 6.5], [7.4, 6.2], [-2.3, -1.2], [3.1, 2.6], k, 50, 0.46), FOG.rue, 0.5);
  }),
  P("s03p6", t("grand-rue", "Noé qui détourne les yeux, la foule qui le fixe toujours", "Noé tourne la tête : les masques redeviennent aussitôt des sourires peints identiques", "plan large depuis le nord-ouest, légère dérive", LUM_RUE, "vignette", "tous les craquements s'inversent, silence qui retombe"), 2, 21, (c) => {
    const k = lisse(c.p);
    return S(viser(mel3([-6.6, 3.3, 15.0], [-5.6, 3.1, 13.4], k), [-1.6, 2.3, 6.3], mel(54, 50, k), 0.5, 0.46), FOG.rue, 0.5);
  }),
  P("s03p7", t("grand-rue", "un passant au masque nacré, sourire peint redevenu parfait", "il sourit de nouveau, parfaitement immobile, les yeux fixés sur Noé", "gros plan, poussée lente", LUM_RUE, "vignette", "silence net, cordes très tendues"), 2, 27, (c) => {
    const k = lisse(c.p);
    return S(viser([mel(-2.7, -2.1, k), 2.5, mel(5.6, 5.3, k)], rel(c, "p1", [0, 2.33, 0]), mel(32, 26, k), 0.5, 0.4), FOG.rue, 0.58);
  }),

  // ======================= SCÈNE 4 — « Ma meilleure amie, Léa… »
  P("s04p1", t("rue de la confiserie, façades pastel et guirlandes", "Noé qui avance, Léa (robe verte, tresse rousse, masque nacré) qui arrive au loin", "Noé marche, Léa approche", "plan large depuis la rue, léger travelling", "soleil bas chaud à gauche, ombre violette à droite", "poussière dorée, vignette", "pas, foule feutrée, cordes qui se calment"), 3, 0, (c) => {
    const k = lisse(c.p);
    return S(viser(mel3(vi(-1.4, 2.4, -8.8), vi(-2.4, 2.4, -6.6), k), vi(-7, 2.1, 1.8), mel(52, 46, k), 0.5, 0.44), FOG.vit, 0.45);
  }),
  P("s04p2", t("rue de la confiserie", "Léa (masque nacré radieux, bras levé qui salue) face à Noé", "Léa salue Noé avec un grand sourire peint ; son masque rayonne", "plan moyen puis gros plan sur son masque, poussée lente", "soleil chaud sur la porcelaine nacrée", "poussière dorée, vignette", "pas qui s'arrêtent, tintement doux"), 3, 4, (c) => {
    const k = lisse(c.p);
    return S(faceA(c, "lea", [mel(4.8, 3.5, k), mel(4.8, 3.5, k)], 2.45, mel(-2.3, -1.5, k), mel(44, 34, k), 2.38, 0.4), FOG.vit, 0.5);
  }),
  P("s04p3", t("trottoir devant la grande vitrine de la confiserie (BONBONS)", "Noé de dos qui regarde la vitrine, Léa derrière lui, le reflet des deux dans le verre", "Noé se tourne vers la vitrine : dans le verre, lui et Léa derrière lui", "plan large oblique sur la vitrine, travelling lent", "vitrine rose et dorée, soleil bas sur le verre", "vignette, reflets sur le verre", "silence qui s'installe, nappe de cordes"), 3, 10, (c) => {
    const k = lisse(c.p);
    return S(viser(mel3(vi(-3.0, 2.5, -5.4), vi(-4.0, 2.4, -4.6), k), vi(-10.4, 2.2, 1.0), mel(52, 46, k), 0.5, 0.44), FOG.vit, 0.45);
  }),
  P("s04p4", t("grande vitrine de la confiserie, reflets", "reflets de Noé et de Léa dans le verre ; leurs masques sourient", "le reflet de Léa se tient derrière celui de Noé, son sourire peint intact", "travelling vers la vitrine, sur le reflet de Léa", "lumière rose et or derrière le verre", "reflets en bandes sur le verre, vignette", "souffle de Noé, cœur"), 3, 14, (c) => {
    const k = lisse(c.p);
    const lea = D(c).acteur("lea", c.T);
    const tete: V3 = lea ? [2 * VIT.x - lea.p[0], 2.1, lea.p[2]] : vi(-13.2, 2.1, 3.4);
    return S(viser(mel3(vi(-3.4, 2.4, -4.4), vi(-6.0, 2.4, -3.0), k), tete, mel(46, 36, k), 0.5, 0.42), FOG.vit, 0.5);
  }),
  P("s04p5", t("intérieur de la confiserie vu à travers la vitrine", "le reflet de Léa, masque nacré", "dans la vitrine, le masque de Léa pleure : de grosses larmes brillantes ruissellent sous son sourire effacé", "gros plan tenu sur le reflet de son masque", "lumière rose et or, larmes brillantes", "vignette serrée, teinte froide", "tintement de porcelaine, souffle tremblé, nappe qui s'assombrit"), 3, 20, (c) => {
    const k = lisse(c.p);
    const lea = D(c).acteur("lea", c.T);
    const ry2 = lea ? -lea.ry : 2.1;
    const tete: V3 = lea ? [2 * VIT.x - lea.p[0], 2.12, lea.p[2]] : vi(-13.2, 2.12, 3.4);
    const dist = mel(3.9, 3.1, k);
    const camPos: V3 = [tete[0] + Math.sin(ry2) * dist + Math.cos(ry2) * 0.5, 2.3, tete[2] + Math.cos(ry2) * dist - Math.sin(ry2) * 0.5];
    return S(viser(camPos, tete, mel(34, 28, k), 0.5, 0.34), FOG.vit, 0.62, { fx: { vignette: 0.62, teinte: ["#8FE3F0", 0.12] } });
  }),

  // ======================= SCÈNE 5 — « Alors j'ai compris… »
  P("s05p1", t("grand-rue, Noé encerclé", "Noé, yeux écarquillés derrière les trous de son masque", "il comprend ; flash blanc court", "très gros plan sur les yeux, zoom rapide", "lumière crue, flash blanc court", "flash blanc, vignette", "choc sourd, cœur, souffle"), 4, 0, (c) => {
    const k = freine(c.p);
    return S(faceA(c, "noe", [mel(3.4, 2.3, k), mel(3.4, 2.3, k)], 2.45, 0.0, mel(32, 21, k), 2.4, 0.4), FOG.rue, 0.6, { fx: { vignette: 0.6, flash: ["#FFFFFF", flash(c.T, D(c).ev.flash)] } });
  }),
  P("s05p2", t("grand-rue, anneau de passants autour de Noé", "un passant au masque rouge qui le fixe", "le masque ne cache rien : sourcils rouges, dents serrées, regard vivant derrière les trous", "gros plan, poussée lente depuis Noé", "lumière chaude", "vignette", "craquement de porcelaine, murmure sourd"), 4, 3, (c) => {
    const k = lisse(c.p);
    return S(faceA(c, "p3", [mel(3.6, 2.8, k), mel(3.6, 2.8, k)], 2.45, 0.15, mel(34, 28, k), 2.36, 0.4), FOG.rue, 0.55);
  }),
  P("s05p3", t("grand-rue, anneau de passants masqués autour de Noé", "tous les passants (masques colère, mépris, larmes)", "panoramique rapide sur le cercle : chaque masque montre ce que son porteur pense de Noé", "panoramique circulaire depuis Noé, vers l'extérieur", "lumière chaude et dorée", "vignette, poussière", "murmures qui enflent, craquements en chaîne"), 4, 9, (c) => {
    const a = mel(0.8, 3.7, lisse(c.p));
    const C = CENTRE_ANNEAU;
    return S(viser([C[0] + Math.sin(a) * 1.3, 2.9, C[2] + Math.cos(a) * 1.3], [C[0] + Math.sin(a) * 6, 2.5, C[2] + Math.cos(a) * 6], 58, 0.5, 0.45), FOG.rue, 0.5);
  }),
  P("s05p4", t("grand-rue vue de haut, cercle de passants", "Noé minuscule au centre, quinze masques tournés vers lui", "tous le fixent, immobiles : « tout le monde savait déjà qui j'étais »", "plongée haute, descente et rotation lente", "soleil bas, longues ombres violettes", "vignette", "nappe de cordes tendue, murmures"), 4, 15, (c) => {
    const k = lisse(c.p);
    const C = CENTRE_ANNEAU;
    return S(orb([C[0], 1.6, C[2]], [8.2, 7.4], [2.6, 3.9], [10.2, 8.6], k, 52, 0.46), FOG.rue, 0.5);
  }),
  P("s05p5", t("grand-rue, Noé encerclé", "Noé, masque bleu pâle au sourire peint intact, yeux tristes derrière les trous", "son sourire peint ne bouge pas mais ses yeux se remplissent de tristesse", "gros plan, poussée très lente", "lumière froide qui monte, vignette", "vignette", "silence qui se creuse, nappe grave"), 4, 23, (c) => {
    const k = lisse(c.p);
    return S(faceA(c, "noe", [mel(4.2, 3.6, k), mel(4.2, 3.6, k)], 2.45, 0.1, mel(34, 30, k), 2.38, 0.38), FOG.rue, 0.6);
  }),

  // ======================= SCÈNE 6 — « J'ai couru jusqu'au miroir de la place… »
  P("s06p1", t("ruelle étroite, fanions et lanternes, lumière rose au fond", "Noé qui court", "Noé court dans la ruelle, essoufflé, les yeux écarquillés derrière son masque", "travelling arrière rapide, caméra basse devant lui", "lanternes chaudes, lueur magenta au bout de la ruelle", "vignette", "course, souffle, cœur"), 5, 0, (c) => {
    return S(viser(rel(c, "noe", [0.2, 1.4, 4.6]), rel(c, "noe", [0, 2.38, 0]), 54, 0.5, 0.4), FOG.ruelle, 0.6);
  }),
  P("s06p2", t("place ronde, grand miroir doré au centre, colonnes de passants masqués de chaque côté", "Noé qui court vers le miroir, quinze passants masqués alignés de chaque côté, tournés vers lui", "Noé traverse la place en courant vers le miroir", "travelling avant haut derrière lui, vers le miroir", "soleil bas magenta, longues ombres violettes", "vignette, poussière dorée", "pas de course qui résonnent, murmure"), 5, 3, (c) => {
    const k = lisse(c.p);
    return S(viser(mel3(pl(0.6, 5.0, 26), pl(0.3, 4.2, 15.5), k), pl(0, 4.6, 0), mel(56, 52, k), 0.5, 0.46), FOG.place, 0.5);
  }),
  P("s06p3", t("place, devant le grand miroir doré", "Noé de dos devant le miroir, son reflet face à nous", "Noé s'arrête face à sa glace : son reflet porte le même masque bleu pâle au sourire peint", "plan large derrière Noé, poussée vers le miroir", "soleil bas, reflets sur la glace", "vignette", "silence net, plus un bruit"), 5, 7, (c) => {
    const k = lisse(c.p);
    return S(viser(mel3(pl(-2.5, 2.9, 9.8), pl(-2.0, 2.7, 7.6), k), pl(0.1, 2.3, -1.5), mel(40, 36, k), 0.5, 0.43), FOG.place, 0.5);
  }),
  P("s06p4", t("miroir de la place, reflet de Noé", "le reflet de Noé, masque bleu pâle", "le sourire peint du masque fond : sourcils tombants, bouche qui tremble, grosses larmes brillantes aux yeux", "très gros plan tenu sur le reflet, poussée lente", "lumière rose et or, larmes brillantes", "vignette serrée, teinte froide", "tintement de porcelaine, nappe de cordes triste, souffle"), 5, 12, (c) => {
    const k = lisse(c.p);
    return S(viser(pl(mel(0.9, 0.5, k), 2.25, mel(1.0, 0.4, k)), pl(0, 2.1, -3.4), mel(28, 23, k), 0.5, 0.31), FOG.place, 0.62, { fx: { vignette: 0.62, teinte: ["#8FE3F0", 0.1] } });
  }),
  P("s06p5", t("place, devant le miroir", "Noé de dos, épaules basses ; son reflet en larmes dans la glace", "il baisse la tête, abattu ; dans le miroir son masque pleure", "plan moyen derrière lui, montée lente", "soleil bas, reflets sur la glace", "vignette", "nappe triste qui s'ouvre"), 5, 17, (c) => {
    const k = lisse(c.p);
    return S(viser(mel3(pl(2.6, 2.8, 7.8), pl(2.2, 3.4, 8.8), k), pl(-0.2, mel(2.7, 3.2, k), 0), mel(50, 52, k), 0.5, 0.45), FOG.place, 0.5);
  }),
  P("s06p6", t("place, colonnes de passants masqués face à Noé", "Noé de dos, passants masqués alignés des deux côtés, tournés vers lui", "tous le fixent sans un geste, sourires peints parfaits", "travelling avant bas dans l'allée de masques, grand angle", "soleil bas, longues ombres violettes", "vignette", "silence, murmure à peine audible"), 5, 21, (c) => {
    const k = lisse(c.p);
    return S(viser(mel3(pl(0.3, 1.8, 15.5), pl(0.3, 2.2, 9.6), k), pl(0, mel(3.0, 3.4, k), 0), mel(64, 60, k), 0.5, 0.45), FOG.place, 0.5);
  }),
  P("s06p7", t("place, grand miroir doré, colonnes de masques, ciel magenta", "Noé minuscule de dos, son reflet qui pleure, la foule immobile tournée vers lui", "tout le monde le regarde ; lui fixe son propre masque en larmes ; fondu au noir", "plan large symétrique en plongée, lent recul et montée", "soleil bas, ombres violettes, glace brillante", "vignette, fondu au noir sur la dernière parole", "nappe triste, cordes, silence final"), 5, 27, (c) => {
    const d = D(c);
    const k = lisse(c.p);
    return S(viser(mel3(pl(0.0, 8.4, 18.0), pl(0.0, 9.8, 21.5), k), pl(0, 2.6, -0.5), mel(56, 58, k), 0.5, 0.5), FOG.place, 0.55, { fx: { vignette: 0.6, noir: NOIR(c, d) } });
  }),
];
void FOG;
void VITRINE;
