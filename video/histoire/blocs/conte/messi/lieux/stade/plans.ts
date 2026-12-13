/**
 * Plans du lieu « stade » (vidéo Messi, module SANS React) — scène 3 (indice 3) entière, mots 0 → 242 (182,0 → 270,1 s). Identifiants s03pC01…
 * C01 stade de nuit « 1ER MAI 2005 » · C02 Messi entre, « 91' » · C03 la passe et le lob au ralenti · C04 le filet, la joie, « 17 ANS » ·
 * C05 « 2005 » « MOINS DE 20 ANS » · C06 « 2006 » la coupe aux grandes anses puis « 1 / 4 » · C07 « PÉKIN 2008 » le podium ·
 * C08 « 2009 » les coupes s'allument · C09 six coupes « 6 » · C10 la sphère dorée « 2009 » puis les quatre sphères · C11 « MARS 2012 » cinq buts ·
 * C12 « 2012 » la jauge monte à 91 · C13 la ligne 85 · 1972 · C14 les dominos · C15 « 778 MATCHS » · C16 « 672 BUTS » ·
 * C17 « 35 TROPHÉES » « 10 » « 4 » · C18 ovation, le stade illuminé, plan très large (fondu au noir).
 * Chaque plan a un mouvement de caméra visible ; sujets et textes au-dessus de la zone des sous-titres.
 */
import { PL, fondu } from "../../../longue/contrat";
import type { PlanLongue } from "../../../longue/contrat";
import type { CtxGen } from "../../../../types";
import type { DonneesConte, EtatConte } from "../../../lib";
import { entre, lisse, mel, mel3, orbite, viser, type Cam, type V3 } from "../../../cam";
import { tps, COUPES_2006, SPHERES } from "./histoire";

const L = "stade";
const S = 3;
const D = (c: CtxGen) => c.data as DonneesConte;
const T = (c: CtxGen) => tps(D(c).mot);
const pos = (c: CtxGen, id: string, dt = 0): V3 => {
  const a = D(c).acteur(id, c.T + dt);
  return a ? a.p : [0, 0, 0];
};
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
type Opt = { vignette?: number; entree?: number; sortie?: number; teinte?: [string, number]; flash?: [string, number]; brume?: [string, number, number] };
function E(c: CtxGen, cam: Cam, o: Opt = {}): EtatConte {
  const noir = fondu(c, o.entree ?? 0, o.sortie ?? 0);
  return {
    cam,
    brouillard: o.brume ?? ["#0A1330", 150, 560],
    ciel: "#0A1330",
    fx: { vignette: o.vignette ?? 0.3, teinte: o.teinte ?? ["#7FA0FF", 0.04], ...(noir > 0.001 ? { noir } : {}), ...(o.flash && o.flash[1] > 0.01 ? { flash: o.flash } : {}) },
  };
}
const flashA = (c: CtxGen, T0: number, dur: number, max: number, couleur = "#FFFFFF"): [string, number] => [couleur, c.T < T0 ? 0 : Math.max(0, 1 - (c.T - T0) / dur) * max];

export const PLANS: PlanLongue[] = [
  // C01 · « Le premier mai 2005, au Camp Nou, Barcelone reçoit Albacete. »
  PL(L, "s03pC01", "Décor : le grand stade générique de nuit vu du ciel, bol ovale aux tribunes bleues et grenat SANS lettrage, pelouse rayée sous les projecteurs, écran géant « 1ER MAI 2005 » derrière le but | Personnages : les joueurs (bleu et grenat contre blanc et noir génériques) minuscules sur la pelouse | Action : un match de fin de saison | Caméra : grue aérienne qui descend vers le stade | Lumière : nuit bleue, projecteurs blancs | Effets : flashs dans les tribunes, faisceaux | Son : rumeur de stade, foule", S, 0, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-150, 92, 86], [-92, 48, 52], k), mel3([30, 8, 0], [52, 14, 0], k), mel(46, 44, k), 0.5, 0.5), { entree: 0.45 });
  }),
  // C02 · « Messi entre en fin de match. À la quatre-vingt-onzième minute, »
  PL(L, "s03pC02", "Décor : la pelouse rayée, les tribunes pleines, l'écran géant affiche « 91' » | Personnages : Messi (maillot bleu, short grenat, petit gabarit) entre depuis la ligne de touche et court vers l'attaque ; joueurs génériques | Action : il entre en fin de match | Caméra : travelling au ras de la pelouse qui accompagne sa course | Lumière : projecteurs | Effets : flashs | Son : sifflet bref, crampons, foule", S, 10, (c) => {
    const k = lisse(c.p);
    const m = pos(c, "stade.lm");
    return E(c, viser(mel3([-15, 3.4, 15], [5, 3.6, 2], k), add(m, [0, 1.7, 0]), mel(42, 44, k), 0.5, 0.45));
  }),
  // C03 · « Ronaldinho lui offre une passe, et Messi lobe le gardien. »
  PL(L, "s03pC03", "Décor : la surface de réparation, le but blanc et son filet, la foule derrière | Personnages : un coéquipier-silhouette aux cheveux longs (générique) passe le ballon, Messi le contrôle, accélère et lobe le gardien générique qui sort et saute trop tard | Action : la passe, puis le lob au RALENTI | Caméra : travelling latéral qui suit l'action jusqu'au but | Lumière : projecteurs, teinte bleutée du ralenti | Effets : ballon qui monte lentement | Son : passe, frappe douce, souffle du ralenti", S, 20, (c) => {
    const k = lisse(c.p);
    const t = T(c);
    const r = lisse(entre(c.T, t.lobe - 0.3, t.lobe + 0.6));
    return E(c, viser(mel3([14, 5.6, 23], [31, 4.6, 15], k), mel3([24, 1.6, 0], [42, 3.4, 0.5], k), mel(44, mel(44, 38, r), k), 0.5, 0.48), { vignette: mel(0.3, 0.45, r), teinte: ["#7FA6FF", 0.04 + 0.08 * r] });
  }),
  // C04 · « C'est son premier but officiel avec Barcelone, à dix-sept ans. »
  PL(L, "s03pC04", "Décor : le but, le ballon dans le filet qui se gonfle, puis le coin du terrain et la tribune debout | Personnages : le gardien battu assis ; Messi court bras écartés vers le public, ses coéquipiers le rejoignent et sautent avec lui | Action : son premier but officiel, l'explosion de joie | Caméra : depuis le côté du but, panoramique qui suit Messi | Lumière : projecteurs | Effets : filet qui ondule, flashs, foule bras levés, carton « 17 ANS » | Son : filet, rugissement de la foule", S, 30, (c) => {
    const k = lisse(c.p);
    const m = pos(c, "stade.lm");
    const kc = lisse(entre(c.p, 0.12, 0.6));
    const t = T(c);
    return E(c, viser(mel3([47, 3.8, -13], [30, 8.6, -7.5], k), mel3([49, 1.2, 0.5], add(m, [0, 1.7, 0]), kc), mel(40, 46, k), 0.5, 0.46), { flash: flashA(c, t.but + 0.35, 0.35, 0.18, "#FFF4D8") });
  }),
  // C05 · « L'été suivant, il remporte avec l'Argentine la Coupe du monde des moins de vingt ans. »
  PL(L, "s03pC05", "Décor : le centre de la pelouse sous une lumière bleu ciel, tribunes dans la pénombre | Personnages : Messi (maillot bleu ciel uni, short blanc) lève un petit trophée générique ; ses coéquipiers bleu ciel sautent autour de lui | Action : le titre mondial des moins de 20 ans | Caméra : orbite basse autour du groupe | Lumière : faisceau bleu ciel et blanc | Effets : confettis bleu ciel, blancs et dorés ; cartons « 2005 » puis « MOINS DE 20 ANS » | Son : clameur, confettis", S, 40, (c) => {
    const k = lisse(c.p);
    return E(c, viser(orbite([0, 0, 0], mel(14, 11.5, k), mel(0.55, -0.35, k), mel(3.6, 3.0, k)), [0, 2.6, 0], 42, 0.5, 0.5), { teinte: ["#8FCBFF", 0.08], entree: 0.15 });
  }),
  // C06 · « En 2006, Barcelone gagne la Ligue des champions : c'est la première des quatre qui figureront à son palmarès. »
  PL(L, "s03pC06", "Décor : la pelouse dans la pénombre, un socle sombre au faisceau doré | Personnages : aucun | Action : une grande coupe dorée générique aux grandes anses surgit (« 2006 ») ; puis trois autres socles apparaissent, leurs coupes encore sombres : la première est la seule allumée (« 1 / 4 ») | Caméra : plan rapproché de la coupe, puis long recul latéral qui révèle les quatre socles | Lumière : faisceaux dorés | Effets : éclat de la coupe | Son : tintement, nappe", S, 55, (c) => {
    const t = T(c);
    const k = lisse(entre(c.T, t.quatre - 0.4, t.quatre + 2.0));
    const k0 = lisse(entre(c.T, t.c2006, t.quatre));
    const c0 = COUPES_2006[0];
    return E(c, viser(mel3(mel3([c0[0] + 3.4, 2.6, 8.2], [c0[0] + 2.0, 3.0, 6.6], k0), [2, 6.5, 23], k), mel3([c0[0], 2.7, 0], [0, 2.4, 0], k), mel(36, 44, k), 0.5, 0.48), { vignette: 0.42, teinte: ["#FFC870", 0.06] });
  }),
  // C07 · « En 2008, à Pékin, il décroche avec l'Argentine la médaille d'or olympique. »
  PL(L, "s03pC07", "Décor : un podium à trois marches au centre de la pelouse, lanternes rouges qui montent dans la nuit (évocation, aucun symbole) | Personnages : Messi (bleu ciel) sur la plus haute marche, une médaille d'or générique (disque doré) sur la poitrine ; deux silhouettes génériques grises sur les autres marches applaudissent | Action : la médaille d'or olympique ; il lève les bras | Caméra : lente poussée en légère contre-plongée | Lumière : faisceau chaud, reflets rouges | Effets : lanternes, éclat de la médaille ; carton « PÉKIN 2008 » | Son : nappe, applaudissements", S, 74, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([6, 2.4, 16.5], [2.2, 3.0, 11.2], k), [0, 3.3, 0], mel(42, 38, k), 0.5, 0.5), { vignette: 0.4, teinte: ["#FF7A50", 0.07] });
  }),
  // C08 · « Puis arrive 2009. Barcelone gagne le championnat, la Coupe du Roi et »
  PL(L, "s03pC08", "Décor : six socles en arc de cercle sur la pelouse, six trophées dorés génériques de formes différentes encore sombres | Personnages : aucun | Action : « 2009 » ; le championnat, la Coupe du Roi : les deux premiers trophées s'allument | Caméra : travelling latéral devant l'arc | Lumière : faisceau doré large | Effets : éclats | Son : tintements", S, 86, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-12.5, 3.4, 15], [1.5, 3.8, 14.5], k), mel3([-6.5, 2.2, 1.5], [2, 2.4, 0], k), 42, 0.5, 0.5), { vignette: 0.4, teinte: ["#FFC870", 0.06] });
  }),
  // C09 · « la Ligue des champions, et termine l'année avec six trophées. »
  PL(L, "s03pC09", "Décor : l'arc des six trophées, tous s'allument un à un | Personnages : aucun | Action : la Ligue des champions, puis les six trophées de l'année (« 6 ») | Caméra : grue qui s'élève et recule au-dessus de l'arc | Lumière : or | Effets : confettis bleus, grenat et or ; grand « 6 » | Son : tintements, coup, ovation", S, 99, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([2.5, 4.2, 15], [0, 15, 31], k), mel3([1.5, 2.4, 1], [0, 1.6, 2], k), mel(44, 48, k), 0.5, 0.52), { vignette: 0.36, teinte: ["#FFC870", 0.07] });
  }),
  // C10 · « Cette année-là, Messi reçoit son premier Ballon d'Or. Il est le premier Argentin à le remporter. Et il le gagne encore les trois années suivantes. »
  PL(L, "s03pC10", "Décor : la pelouse dans la nuit, une sphère dorée stylisée (générique) sur un socle, plaque « 2009 » ; puis trois autres sphères « 2010 », « 2011 », « 2012 » s'allument à côté | Personnages : Messi en costume bleu nuit s'approche, salue le public, regarde la sphère, applaudit | Action : premier Ballon d'Or, premier Argentin (liseré bleu ciel), puis trois de plus | Caméra : plan moyen qui pousse doucement, puis long recul qui révèle les quatre sphères | Lumière : faisceaux dorés | Effets : éclats ; cartons « 2009 » puis « 2010 · 2011 · 2012 » | Son : nappe, quatre tintements", S, 108, (c) => {
    const t = T(c);
    const k0 = lisse(entre(c.T, t.bo, t.encore - 0.6));
    const k = lisse(entre(c.T, t.encore - 0.8, t.encore + 1.3));
    const s0 = SPHERES[0];
    return E(c, viser(mel3(mel3([s0[0] + 6.5, 4.0, 17.5], [s0[0] + 3.6, 3.3, 11], k0), [1.5, 6.2, 22], k), mel3([s0[0] + 1.2, 2.5, 1.2], [0, 2.4, 0], k), mel(38, 44, k), 0.5, 0.5), { vignette: 0.42, teinte: ["#FFC870", 0.06] });
  }),
  // C11 · « En mars 2012, il devient le premier joueur à marquer cinq buts dans un même match de Ligue des champions. »
  PL(L, "s03pC11", "Décor : le stade illuminé, le but, l'écran géant « MARS 2012 » | Personnages : Messi (bleu et grenat) à l'entrée de la surface ; gardien générique vert qui plonge à chaque tir | Action : cinq tirs, cinq ballons qui entrent dans le filet l'un après l'autre et y restent (montage symbolique) ; compteur 1 → 5 | Caméra : travelling latéral lent au bord de la surface | Lumière : projecteurs | Effets : filet qui ondule, flashs, foule debout à chaque but | Son : frappes, filets, clameurs", S, 133, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([38.5, 5.2, 23.5], [42, 4.6, 21], k), mel3([40.5, 1.8, 0], [42, 1.8, 0], k), 44, 0.5, 0.5));
  }),
  // C12 · « Et cette année-là, il bat un record mondial : quatre-vingt-onze buts en une année civile, avec son club et avec sa sélection. »
  PL(L, "s03pC12", "Décor : le stade de nuit, l'écran géant « 2012 » ; au centre de la pelouse une jauge dorée faite de plaques empilées qui monte | Personnages : aucun | Action : le compteur grimpe jusqu'à « 91 » | Caméra : plan large depuis les tribunes, puis grue qui descend vers la jauge et la regarde monter | Lumière : projecteurs atténués, faisceau doré, rallumage sur 91 | Effets : éclat au sommet, foule debout | Son : compteur qui défile, coup grave, rugissement", S, 153, (c) => {
    const t = T(c);
    const k = lisse(entre(c.T, t.record + 0.6, t.q91 + 0.4));
    const kk = lisse(c.p);
    return E(c, viser(mel3([-52, 27, 50], [15, 6.5, 25], k), mel3([60, 24, 0], [0, 11, 0], k), mel(44, 48, k), 0.5, 0.5), { vignette: 0.36, flash: flashA(c, t.q91 + 0.7, 0.4, 0.14, "#FFE6B0"), teinte: ["#FFC870", 0.04 + 0.03 * kk] });
  }),
  // C13 · « Le record précédent, quatre-vingt-cinq buts, appartenait depuis 1972 à Gerd Müller. »
  PL(L, "s03pC13", "Décor : le sommet de la jauge dorée (plaque « 91 ») et, juste en dessous, une ligne grise « 85 » accompagnée de « 1972 » (aucun visage, aucun nom) | Personnages : aucun | Action : 91 dépasse la ligne 85 | Caméra : orbite lente à hauteur du sommet | Lumière : or contre gris froid | Effets : la ligne grise se trace | Son : nappe grave, petit tintement sur 85 et 1972", S, 175, (c) => {
    const k = lisse(c.p);
    return E(c, viser(orbite([0, 0, 0], mel(13.5, 11.5, k), mel(0.55, 0.05, k), mel(21.6, 20.9, k)), [0, 21.0, 0], 38, 0.5, 0.48), { vignette: 0.45, teinte: ["#FFC870", 0.05] });
  }),
  // C14 · « Les records tombent les uns après les autres. »
  PL(L, "s03pC14", "Décor : une file de grandes dalles claires à liserés dorés (sans inscription) dressées en travers de la pelouse | Personnages : aucun | Action : les dalles basculent l'une après l'autre comme des dominos | Caméra : travelling latéral rasant qui suit la chute | Lumière : projecteurs à demi | Effets : étincelles dorées à chaque impact | Son : chocs en cascade", S, 186, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-30, 3.6, 22], [14, 4.4, 22], k), mel3([-18, 2.6, 6], [22, 2.0, 6], k), 44, 0.5, 0.5), { vignette: 0.38 });
  }),
  // C15 · « En dix-sept saisons avec l'équipe première, Messi dispute sept cent soixante-dix-huit matchs, »
  PL(L, "s03pC15", "Décor : la pelouse sous les projecteurs, tribunes pleines | Personnages : Messi (bleu et grenat) conduit le ballon à toute vitesse, deux défenseurs génériques blancs à ses trousses | Action : les saisons défilent ; compteur « 778 MATCHS » | Caméra : travelling latéral qui court avec lui | Lumière : projecteurs | Effets : flashs | Son : crampons, ballon, foule, compteur", S, 194, (c) => {
    const k = lisse(c.p);
    const m = pos(c, "stade.lm");
    return E(c, viser([m[0] + mel(-4, 1, k), 3.8, 21.5], add(m, [3.5, 1.6, 0]), 42, 0.42, 0.5));
  }),
  // C16 · « marque six cent soixante-douze buts, »
  PL(L, "s03pC16", "Décor : le but ouest et son filet, la tribune derrière | Personnages : aucun | Action : une pluie de ballons entre dans le filet, qui se remplit ; compteur « 672 BUTS » | Caméra : poussée lente vers le but | Lumière : projecteurs | Effets : filet qui ondule sans cesse | Son : frappes et filets en rafale, foule", S, 205, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-30, 6.5, 15], [-36, 5, 10.5], k), [-48.5, 1.8, 0], mel(46, 42, k), 0.5, 0.5));
  }),
  // C17 · « et remporte trente-cinq trophées, dont dix championnats d'Espagne et quatre Ligues des champions. »
  PL(L, "s03pC17", "Décor : trente-cinq trophées dorés génériques sur leurs socles, en grille sur la pelouse | Personnages : aucun | Action : ils apparaissent un à un (« 35 TROPHÉES ») ; dix coupes élancées s'allument (« 10 »), puis les quatre grandes coupes aux anses du premier rang (« 4 ») | Caméra : grue qui glisse au-dessus de la grille et descend vers le premier rang | Lumière : faisceau doré large | Effets : éclats | Son : tintements en cascade", S, 211, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-6, 16, 34], [4, 6.5, 22], k), mel3([0, 1.5, -2], [0, 1.8, 4], k), mel(46, 42, k), 0.5, 0.52), { vignette: 0.36, teinte: ["#FFC870", 0.06] });
  }),
  // C18 · « Plus de buts, plus de matchs et plus de titres que n'importe quel autre joueur de l'histoire du club. »
  PL(L, "s03pC18", "Décor : le stade entier illuminé, foule debout, feux d'artifice au-dessus du rebord | Personnages : Messi seul au rond central, le ballon à ses pieds, ouvre lentement les bras vers les tribunes | Action : l'ovation | Caméra : plan moyen qui s'élève et recule jusqu'à un plan très large du stade illuminé | Lumière : projecteurs, or | Effets : feux d'artifice, confettis, flashs ; fondu au noir | Son : ovation, feux d'artifice", S, 224, (c) => {
    const k = lisse(entre(c.p, 0.08, 1));
    const kk = k * k;
    return E(c, viser(mel3([2.5, 3.2, 12], [70, 120, 210], kk), mel3([0, 2.4, 0], [0, 0, -10], lisse(entre(c.p, 0.1, 0.6))), mel(40, 50, k), 0.5, mel(0.5, 0.5, k)), { sortie: 1.0 });
  }),
];
