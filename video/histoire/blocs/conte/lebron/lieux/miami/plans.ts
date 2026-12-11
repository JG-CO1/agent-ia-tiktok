/**
 * Plans du lieu « miami » (vidéo LeBron, module SANS React) — scène 4 (indice 4), mots 0 → 190 (toute la scène). Identifiants s05pD01… (D = agent D).
 * D01 plateau « 8 JUILLET 2010 » → « THE DECISION » · D02 LeBron assis, le panneau bordeaux bascule en noir et rouge · D03 rue de Cleveland, les supporters se détournent ·
 * D04 le maillot brûle · D05 Miami de nuit, vue aérienne · D06 trois silhouettes sortent du tunnel · D07 première saison, tir manqué · D08 « 2011 », défaite ·
 * D09 critiques (journaux illisibles, flashs) · D10 salle vide, seul sur le banc · D11 entraînement, panier · D12 « 2012 » → « CHAMPION » · D13 trophée des finales ·
 * D14 « 2013 », tir · D15 série en sept pastilles, « 4 – 3 » · D16 deux coupes · D17 quatre trophées de la saison · D18 seul avec la coupe · D19 Miami s'éteint, route vers le nord.
 * Chaque plan a un mouvement de caméra visible ; sujets au-dessus de la zone des sous-titres.
 */
import { PL, fondu } from "../../../longue/contrat";
import type { PlanLongue } from "../../../longue/contrat";
import type { CtxGen } from "../../../../types";
import type { EtatConte } from "../../../lib";
import { entre, lisse, mel, mel3, orbite, secousse, viser, type Cam, type V3 } from "../../../cam";

type Ev = Record<string, number>;
const evD = (c: CtxGen) => (c.data as { ev: Ev }).ev;
const S = 4;
type Ens = "studio" | "rue" | "ville" | "arene";
const AMB: Record<Ens, { brume: [string, number, number]; ciel: string; teinte: [string, number] }> = {
  studio: { brume: ["#0A1022", 40, 140], ciel: "#0A1022", teinte: ["#7FA6FF", 0.05] },
  rue: { brume: ["#0C0E18", 28, 120], ciel: "#0A0C16", teinte: ["#FFB060", 0.05] },
  ville: { brume: ["#2A1440", 140, 620], ciel: "#1E1040", teinte: ["#FF6FC0", 0.06] },
  arene: { brume: ["#0E080C", 70, 230], ciel: "#0A0608", teinte: ["#FF4050", 0.04] },
};
type Opt = { vignette?: number; entree?: number; sortie?: number; flash?: [string, number]; teinte?: [string, number]; tremble?: number };
function E(c: CtxGen, ens: Ens, cam: Cam, o: Opt = {}): EtatConte {
  const noir = fondu(c, o.entree ?? 0, o.sortie ?? 0);
  const s = o.tremble ? secousse(c.T, o.tremble) : ([0, 0, 0] as V3);
  const cam2: Cam = o.tremble ? { ...cam, pos: [cam.pos[0] + s[0], cam.pos[1] + s[1], cam.pos[2] + s[2]] } : cam;
  const a = AMB[ens];
  return {
    cam: cam2,
    brouillard: a.brume,
    ciel: a.ciel,
    ambiance: "",
    fx: { vignette: o.vignette ?? 0.32, teinte: o.teinte ?? a.teinte, ...(noir > 0.001 ? { noir } : {}), ...(o.flash && o.flash[1] > 0.01 ? { flash: o.flash } : {}) },
  };
}
const flashA = (c: CtxGen, T0: number, dur: number, max: number, couleur = "#FFFFFF"): [string, number] => [couleur, c.T < T0 ? 0 : Math.max(0, 1 - (c.T - T0) / dur) * max];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
// décalages des ensembles (identiques à monde.ts, recopiés ici : module sans React ni géométrie)
const OS: V3 = [420, 0, 0];
const OR: V3 = [0, 0, 420];
const OV: V3 = [-420, 0, 0];
const FACE: V3 = [0, 24, 6.03];
const FACE_S: V3 = [0, 24, -6.03];

export const PLANS: PlanLongue[] = [
  // D01 · « Le 8 juillet 2010, lors d'une émission spéciale en direct à la télévision, appelée The Decision, »
  PL("miami", "s05pD01", "Décor : plateau de télévision générique (aucun logo de chaîne), estrade ronde bordée de bleu, deux hauts tabourets, caméras sur pied, grand mur d'écran « 8 JUILLET 2010 » puis « THE DECISION » | Personnages : LeBron en civil (costume bleu nuit) assis face à un animateur générique, deux cadreurs | Action : l'émission spéciale en direct | Caméra : travelling avant depuis l'arrière des caméras, plan d'ensemble | Lumière : projecteurs chauds sur l'estrade, fond bleu | Effets : le titre de l'émission apparaît sur l'écran | Son : rumeur de plateau, projecteur qui s'allume", S, 0, (c) => {
    const k = lisse(c.p);
    return E(c, "studio", viser(add(OS, mel3([-3.2, 5.2, 18], [-1.0, 3.6, 12.2], k)), add(OS, [0, 4.6, -5]), mel(46, 42, k), 0.5, 0.4), { entree: 0.3, flash: flashA(c, evD(c).miami_decision, 0.35, 0.12, "#BFD6FF") });
  }),
  // D02 · « LeBron annonce qu'il quitte Cleveland pour rejoindre le Miami Heat. »
  PL("miami", "s05pD02", "Décor : le plateau, derrière LeBron le mur d'écran bordeaux qui bascule, bande après bande, en noir et rouge | Personnages : LeBron en civil, assis, calme, l'animateur de dos | Action : il annonce qu'il quitte Cleveland pour Miami | Caméra : lente poussée vers lui, plan rapproché de trois quarts | Lumière : chaude sur lui, puis reflets rouges | Effets : bascule du panneau | Son : silence de plateau, bascule", S, 16, (c) => {
    const k = lisse(c.p);
    return E(c, "studio", viser(add(OS, mel3([-1.4, 2.8, 7.6], [0.2, 2.6, 4.6], k)), add(OS, [1.6, 2.5, 0.1]), mel(42, 34, k), 0.5, 0.42), { vignette: 0.42 });
  }),
  // D03 · « La réaction est énorme. À Cleveland, beaucoup de supporters se sentent trahis. »
  PL("miami", "s05pD03", "Décor : rue de Cleveland la nuit, façades de briques, réverbères orangés, vitrine de télévisions bleutées | Personnages : supporters génériques en bordeaux et or, de dos devant la vitrine, qui se détournent un à un, déçus, certains s'en vont | Action : la réaction, le sentiment de trahison | Caméra : lent travelling avant depuis la chaussée | Lumière : vitrine bleue, réverbères | Effets : écrans qui scintillent | Son : rue de nuit, voiture au loin", S, 26, (c) => {
    const k = lisse(c.p);
    return E(c, "rue", viser(add(OR, mel3([3.4, 4.6, 6.6], [1.0, 2.6, 2.4], k)), add(OR, mel3([0, 2.0, -6.4], [0.2, 2.3, -4.6], k)), mel(48, 42, k), 0.5, 0.42), { vignette: 0.46 });
  }),
  // D04 · « Certains brûlent son maillot en public. »
  PL("miami", "s05pD04", "Décor : le trottoir, un baril métallique | Personnages : silhouettes de supporters autour du feu | Action : un maillot bordeaux GÉNÉRIQUE (sans numéro ni inscription) brûle dans le baril : petites flammes stylisées, étincelles, fumée | Caméra : contre-plongée, poussée lente vers le baril | Lumière : orange du feu sur les visages | Effets : étincelles, fumée | Son : crépitement, embrasement", S, 38, (c) => {
    const k = lisse(c.p);
    return E(c, "rue", viser(add(OR, mel3([16.9, 0.95, 0.7], [15.5, 1.15, -0.9], k)), add(OR, [14.1, 1.6, -3.6]), mel(44, 38, k), 0.5, 0.46), { vignette: 0.5, teinte: ["#FF8A30", 0.08] });
  }),
  // D05 · « À Miami, LeBron rejoint Dwyane Wade »
  PL("miami", "s05pD05", "Décor : Miami de nuit vue du ciel : océan, plage, promenade de palmiers, hôtels Art déco aux néons roses et turquoise, arène noir et rouge sur le front de mer | Personnages : aucun | Action : l'arrivée à Miami | Caméra : vol au-dessus de l'océan vers la côte et l'arène | Lumière : nuit violette, néons | Effets : lune, reflets | Son : vagues, néons qui grésillent, survol", S, 44, (c) => {
    const k = lisse(c.p);
    return E(c, "ville", viser(add(OV, mel3([-46, 48, 128], [4, 30, 74], k)), add(OV, mel3([46, 6, -4], [80, 7, -6], k)), 50, 0.5, 0.46), { vignette: 0.3 });
  }),
  // D06 · « et Chris Bosh. L'équipe devient immédiatement l'une des plus attendues de la NBA. »
  PL("miami", "s05pD06", "Décor : le tunnel des joueurs de l'arène noir et rouge, fumée, lumière blanche au fond | Personnages : deux joueurs en noir (silhouettes génériques) attendent ; LeBron (noir, bandeau rouge) les rejoint ; les trois sortent ensemble | Action : les trois joueurs se réunissent ; l'équipe la plus attendue | Caméra : contre-plongée sur le parquet, recul lent pendant qu'ils avancent | Lumière : contre-jour, puis la salle s'illumine | Effets : fumée, éclair des projecteurs | Son : foule qui gronde, projecteurs", S, 50, (c) => {
    const k = lisse(c.p);
    const ev = evD(c);
    return E(c, "arene", viser(mel3([-12.5, 1.5, 10.6], [-15.5, 1.9, 9.6], k), mel3([-33, 2.4, 7], [-26.5, 2.6, 7], k), mel(40, 48, k), 0.5, 0.42), { vignette: 0.44, flash: flashA(c, ev.miami_lumiere, 0.5, 0.35) });
  }),
  // D07 · « Mais la première saison ne se termine pas comme prévu. »
  PL("miami", "s05pD07", "Décor : l'arène pleine, noir et rouge | Personnages : LeBron dribble et tire, défenseur générique bleu marine, joueurs des deux équipes | Action : le tir touche le cercle et ressort ; la saison ne finit pas comme prévu | Caméra : grue qui descend vers l'action | Lumière : chaude, puis plus froide | Effets : rebond sur le cercle | Son : dribbles, cercle, soupir de la salle", S, 63, (c) => {
    const k = lisse(c.p);
    return E(c, "arene", viser(mel3([3, 16, 19], [6.5, 5.6, 13], k), mel3([11, 2.5, -1], [14.5, 3.4, -0.6], k), mel(50, 44, k), 0.5, 0.42), { vignette: 0.36 });
  }),
  // D08 · « En 2011, Miami atteint les finales, et perd contre les Dallas Mavericks. »
  PL("miami", "s05pD08", "Décor : le tableau « 2011 », puis le parquet | Personnages : adversaires génériques bleu marine qui fêtent leur titre au centre ; LeBron s'éloigne, mains sur les hanches ; coéquipiers abattus | Action : la défaite en finale | Caméra : contre-plongée sur le tableau, puis bascule vers le bas et LeBron au premier plan | Lumière : froide | Effets : aucun | Son : coup grave, la salle se tait, déception", S, 73, (c) => {
    const k = lisse(c.p);
    const kl = lisse(entre(c.p, 0.3, 0.72));
    return E(c, "arene", viser(mel3([-3, 17, 21], [-13.5, 3.6, 15.5], kl), mel3(FACE, [-5.5, 2.3, 4.5], kl), mel(40, 48, kl), 0.5, mel(0.42, 0.42, k)), { vignette: 0.42, teinte: ["#7FA6FF", 0.08] });
  }),
  // D09 · « LeBron essuie de nombreuses critiques. »
  PL("miami", "s05pD09", "Décor : l'arène plongée dans le noir | Personnages : LeBron seul au centre, mains sur la tête | Action : les critiques : des pages de journaux ILLISIBLES (rectangles gris) tourbillonnent autour de lui, flashs d'appareils | Caméra : orbite lente autour de lui | Lumière : un seul faisceau froid | Effets : journaux, flashs | Son : froissements, déclics, flashs", S, 85, (c) => {
    const k = lisse(c.p);
    return E(c, "arene", viser(orbite([0, 0, 0], mel(7.2, 5.8, k), mel(0.25, 1.05, k), mel(2.4, 2.8, k)), [0, 2.0, 0], 44, 0.5, 0.42), { vignette: 0.55, teinte: ["#8FA6FF", 0.08] });
  }),
  // D10 · « Cette défaite devient un épisode important de son parcours. »
  PL("miami", "s05pD10", "Décor : l'arène vide, sièges sans spectateurs, lumières basses | Personnages : LeBron assis seul sur le banc, avant-bras sur les genoux | Action : un épisode important de son parcours | Caméra : long travelling latéral depuis le parquet | Lumière : un faisceau sur le banc | Effets : poussière dans le faisceau | Son : arène vide, écho", S, 90, (c) => {
    const k = lisse(c.p);
    return E(c, "arene", viser(mel3([2.5, 3.6, 2.0], [-3.0, 2.8, -2.6], k), mel3([-8.5, 2.0, -13.5], [-9.4, 2.0, -14.0], k), mel(46, 38, k), 0.5, 0.44), { vignette: 0.5 });
  }),
  // D11 · « Il doit répondre sur le terrain. Et il le fait. »
  PL("miami", "s05pD11", "Décor : la salle vide, lumières à moitié allumées | Personnages : LeBron (noir, bandeau rouge) seul à l'entraînement | Action : il dribble, tire, panier propre | Caméra : travelling qui le suit de dos, au ras du parquet, vers le panier | Lumière : demi-jour | Effets : filet qui ondule | Son : dribbles qui résonnent, filet", S, 99, (c) => {
    const k = lisse(c.p);
    return E(c, "arene", viser(mel3([1.2, 1.6, 8.2], [4.4, 2.2, 6.2], k), mel3([14, 3.4, 1.0], [19.6, 4.0, 0.2], k), mel(46, 42, k), 0.5, 0.42), { vignette: 0.4, flash: flashA(c, evD(c).miami_tir2 + 0.66, 0.3, 0.1) });
  }),
  // D12 · « En 2012, Miami remporte le championnat NBA face à Oklahoma City. »
  PL("miami", "s05pD12", "Décor : le tableau « 2012 », puis « CHAMPION » ; l'arène noir et rouge en liesse | Personnages : les joueurs en noir sautent et s'étreignent ; adversaires génériques bleu et orange abattus | Action : le premier titre | Caméra : contre-plongée sur le tableau, puis grue qui descend sur le parquet | Lumière : rouge, or | Effets : confettis noirs, rouges, or ; flashs | Son : sirène, rugissement, confettis", S, 109, (c) => {
    const k = lisse(c.p);
    const kl = lisse(entre(c.p, 0.55, 1));
    const ev = evD(c);
    return E(c, "arene", viser(mel3([3, 17.5, 20.5], [5.5, 4.8, 11.5], kl), mel3(FACE, [0.6, 2.4, 0.2], kl), mel(42, 50, kl), 0.5, mel(0.44, 0.42, k)), { vignette: 0.3, flash: flashA(c, ev.miami_champion, 0.4, 0.3, "#FFE6B0"), teinte: ["#FFB070", 0.06] });
  }),
  // D13 · « LeBron est élu meilleur joueur des finales pour la première fois. »
  PL("miami", "s05pD13", "Décor : le parquet sous les confettis | Personnages : LeBron brandit un trophée générique (ballon doré sur un socle) ; coéquipiers qui applaudissent | Action : meilleur joueur des finales pour la première fois | Caméra : orbite basse en contre-plongée | Lumière : rouge et or | Effets : confettis, flashs | Son : ovation, flashs", S, 120, (c) => {
    const k = lisse(c.p);
    return E(c, "arene", viser(orbite([0, 0, 0], mel(6.8, 5.6, k), mel(0.75, -0.05, k), mel(1.4, 1.7, k)), [0, 2.3, 0], 46, 0.5, 0.42), { vignette: 0.34, teinte: ["#FFB070", 0.06] });
  }),
  // D14 · « En 2013, le Heat conserve son titre en battant San Antonio, »
  PL("miami", "s05pD14", "Décor : le tableau « 2013 », puis le parquet | Personnages : LeBron tire en suspension face à un défenseur générique argent et noir | Action : la deuxième finale gagnée | Caméra : contre-plongée sur la face sud du tableau, bascule, puis plan latéral du tir (LeBron à gauche, le panier à droite) | Lumière : rouge et blanche | Effets : filet | Son : dribbles, filet, clameur", S, 131, (c) => {
    const k = lisse(c.p);
    const kl = lisse(entre(c.p, 0.25, 0.55));
    return E(c, "arene", viser(mel3([-2, 17.5, -20.5], [mel(9.0, 10.0, k), 2.8, -13.6], kl), mel3(FACE_S, [13.0, 3.6, -1.6], kl), mel(40, 50, kl), 0.5, 0.42), { vignette: 0.34 });
  }),
  // D15 · « au terme d'une série en sept matchs. LeBron remporte » : sept pastilles, « 4 – 3 »
  PL("miami", "s05pD15", "Décor : le tableau de près : « 2013 », sept pastilles qui s'allument une à une (cinq claires neutres, puis les matchs 6 et 7 en rouge), puis « 4 – 3 » | Personnages : aucun | Action : une série en sept matchs | Caméra : travelling latéral devant le tableau | Lumière : LED rouges | Effets : éclat du score | Son : une note par pastille, coup sur « 4 – 3 », rugissement", S, 142, (c) => {
    const k = lisse(c.p);
    return E(c, "arene", viser(mel3([5.5, 20.5, 18.5], [-4.5, 21.5, 17.5], k), mel3([1.2, 24.0, 6], [-0.8, 24.0, 6], k), 40, 0.5, 0.42), { vignette: 0.4, flash: flashA(c, evD(c).miami_43, 0.4, 0.14, "#FFE6B0") });
  }),
  // D16 · « son deuxième championnat consécutif, et cette même année, »
  PL("miami", "s05pD16", "Décor : deux coupes dorées génériques sur un podium rouge, plaques « 2012 » et « 2013 » | Personnages : LeBron derrière, bras levés ; coéquipiers qui sautent | Action : deux titres consécutifs | Caméra : contre-plongée, poussée lente vers les coupes | Lumière : or | Effets : confettis | Son : ovation, tintements", S, 152, (c) => {
    const k = lisse(c.p);
    return E(c, "arene", viser(mel3([0.9, 1.8, 9.6], [0.3, 1.8, 7.4], k), [0, 1.1, -0.4], mel(48, 44, k), 0.5, 0.5), { vignette: 0.34, teinte: ["#FFB070", 0.06] });
  }),
  // D17 · « son quatrième trophée de meilleur joueur de la saison régulière. »
  PL("miami", "s05pD17", "Décor : l'arène dans le noir, quatre piédestaux rouges, statuettes dorées génériques, plaques « 2009 », « 2010 », « 2012 », « 2013 » | Personnages : aucun | Action : le quatrième trophée de la saison s'allume | Caméra : poussée lente et latérale vers le quatrième | Lumière : faisceaux dorés | Effets : éclat | Son : quatre tintements", S, 159, (c) => {
    const k = lisse(c.p);
    return E(c, "arene", viser(mel3([-2.5, 2.6, 8.6], [1.6, 2.2, 6.0], k), mel3([0, 1.8, 0], [2.2, 1.9, 0], k), mel(46, 40, k), 0.5, 0.44), { vignette: 0.5, flash: flashA(c, evD(c).miami_mvp4, 0.35, 0.1, "#FFE6B0") });
  }),
  // D18 · « Il a enfin accompli ce qu'il cherchait depuis ses débuts : devenir champion NBA. »
  PL("miami", "s05pD18", "Décor : l'arène dans la pénombre, poussière d'or dans un faisceau | Personnages : LeBron seul au centre, la coupe générique levée | Action : il est devenu champion NBA | Caméra : orbite lente en contre-plongée | Lumière : faisceau doré | Effets : poussière d'or, halo | Son : nappe grave, applaudissements lointains", S, 169, (c) => {
    const k = lisse(c.p);
    return E(c, "arene", viser(orbite([0, 0, 0], mel(6.8, 5.4, k), mel(-0.4, 0.9, k), mel(1.4, 1.8, k)), [0, 2.2, 0], 46, 0.5, 0.42), { vignette: 0.5, teinte: ["#FFC870", 0.08] });
  }),
  // D19 · « Mais son histoire avec Cleveland n'est pas terminée. »
  PL("miami", "s05pD19", "Décor : Miami de nuit, l'arène du front de mer, les hôtels Art déco, la chaussée sur l'eau | Personnages : une voiture qui part vers le nord | Action : les lumières de l'arène s'éteignent, puis les néons ; la route vers le nord | Caméra : panoramique de l'arène vers la chaussée, la voiture s'éloigne | Lumière : nuit, puis presque noir | Effets : extinction, fondu au noir | Son : extinction, voiture qui s'éloigne, vagues", S, 183, (c) => {
    const k = lisse(c.p);
    const kl = lisse(entre(c.p, 0.4, 1));
    return E(c, "ville", viser(add(OV, mel3([58, 19, 48], [82, 13, 60], k)), add(OV, mel3([92, 8, -6], [160, 3, 34], kl)), 46, 0.5, 0.46), { vignette: 0.4, sortie: 1.2 });
  }),
];
