/**
 * Plans du lieu « finale » (module SANS React) — le moment fort : finale NBA 1998, match n°6 (scène 5, indice 5, mots 135 → fin), puis les Wizards (scène 6, indice 6, mots 18-71).
 * Chaque plan démarre sur un mot [scène, mot] (voir `npx tsx scripts/mots.ts sportif-jordan`). Identifiants : s06pF01… (scène 5), s07pF01… (scène 6).
 * Scène 5 : 16 plans — s06pF01 arène « 1998 » · F02 tableau « MATCH 6 » · F03 86–85 (bascule du tableau vers Jordan) · F04 visage · F05 passe et vol de balle · F06 sprint ·
 *           F07 plongée de l'arrivée · F08 le tir (orbite basse) · F09 vol du ballon (profondeur de champ) · F10 explosion de la salle · F11 Jordan · F12 confettis ·
 *           F13 étreintes · F14-F15 les six trophées (3 + 3) · F16 plan final, fondu au noir.
 * Scène 6 : 12 plans — s07pF01 arène Wizards · F02-F04 bureau · F05 tunnel (retour) · F06 tableau « septembre 2001 » · F07 premier match · F08 filet + date · F09-F10 dernier match ·
 *           F11 ovation et salut · F12 sortie.
 */
import { PL, fondu } from "../../../longue/contrat";
import type { PlanLongue } from "../../../longue/contrat";
import type { CtxGen } from "../../../../types";
import type { EtatConte } from "../../../lib";
import { entre, lisse, mel, mel3, orbite, rel, secousse, viser, type Cam, type V3 } from "../../../cam";
import { dyTir, kTir } from "./jeu";
import { BUREAU } from "./monde";

type Ev = Record<string, number>;
const evD = (c: CtxGen) => (c.data as { ev: Ev }).ev;
const B = (x: number, y: number, z: number): V3 => [BUREAU[0] + x, BUREAU[1] + y, BUREAU[2] + z];

const BRUME98: [string, number, number] = ["#150E28", 90, 260];
const BRUMEW: [string, number, number] = ["#0C1226", 90, 260];
const BRUMEB: [string, number, number] = ["#10172E", 60, 140];
const S5 = 5;
const S6 = 6;

type Opt = { vignette?: number; entree?: number; sortie?: number; flash?: [string, number]; teinte?: [string, number]; tremble?: number; amb?: string };
function E(c: CtxGen, cam: Cam, ens: "98" | "wiz" | "bur", o: Opt = {}): EtatConte {
  const noir = fondu(c, o.entree ?? 0, o.sortie ?? 0);
  const s = o.tremble ? secousse(c.T, o.tremble) : ([0, 0, 0] as V3);
  const cam2: Cam = o.tremble ? { ...cam, pos: [cam.pos[0] + s[0], cam.pos[1] + s[1], cam.pos[2] + s[2]] } : cam;
  return {
    cam: cam2,
    brouillard: ens === "98" ? BRUME98 : ens === "wiz" ? BRUMEW : BRUMEB,
    ciel: ens === "bur" ? "#10172E" : "#0A0814",
    ambiance: o.amb ?? "",
    fx: { vignette: o.vignette ?? 0.3, teinte: o.teinte ?? (ens === "98" ? ["#FFB070", 0.05] : ens === "wiz" ? ["#7FA6FF", 0.06] : ["#7FA6FF", 0.05]), ...(noir > 0.001 ? { noir } : {}), ...(o.flash && o.flash[1] > 0.01 ? { flash: o.flash } : {}) },
  };
}
const dyMJ = (c: CtxGen) => dyTir(kTir(c.T, evD(c).finale_tir));
const dyW = (c: CtxGen, cle: "finale_w1_tir" | "finale_w2_tir") => dyTir(kTir(c.T, evD(c)[cle]));
const haut = (c: CtxGen, id: string, h = 2.4, dy = 0): V3 => {
  const p = rel(c, id, [0, h, 0]);
  return [p[0], p[1] + dy, p[2]];
};
const flashDe = (c: CtxGen, couleur: string, t0: number, dur: number, max: number): [string, number] => [couleur, c.t < t0 ? 0 : Math.max(0, 1 - (c.t - t0) / dur) * max];

export const PLANS: PlanLongue[] = [
  // ====================================================================== SCÈNE 5 — finale NBA 1998
  // F01 · « Le dernier titre arrive en 1998 » : grande arène violet/or, grue qui descend vers le terrain, tableau « 1998 »
  PL("finale", "s06pF01", "Décor : grande arène de la finale, tribunes pleines violet et or, tableau cubique central qui affiche « 1998 » | Personnages : joueurs en échauffement, minuscules sur le parquet | Action : le dernier titre arrive, l'arène en suspens | Caméra : grue lente depuis un coin haut vers le tableau, plan d'ensemble", S5, 135, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-31, 22, 27], [-22, 14, 23], k), mel3([2, 12, 0], [0, 13, 0], k), mel(58, 56, k), 0.5, 0.42), "98", { vignette: 0.34 });
  }),
  // F02 · « Lors du sixième match » : contre-plongée sur le tableau « MATCH 6 »
  PL("finale", "s06pF02", "Décor : le tableau cubique vu d'en bas, face affichant « MATCH 6 » en chiffres lumineux, projecteurs et fermes du toit | Personnages : aucun | Action : le sixième match de la finale | Caméra : contre-plongée sur le tableau, léger recul", S5, 145, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-8, 14, 31], [-4, 15.5, 27], k), mel3([0, 24.5, 0], [0, 24.8, 0], k), mel(40, 34, k), 0.5, 0.42), "98", { vignette: 0.38 });
  }),
  // F03 · « Utah mène 86 à 85 » : le tableau puis la bascule vers Jordan qui guette
  PL("finale", "s06pF03", "Décor : tableau « UTAH 86 – CHICAGO 85 » au-dessus du terrain, arène debout et tendue | Personnages : Jordan (rouge et noir) qui guette au loin, meneur adverse (violet et or) | Action : Utah mène 86 à 85, la fin approche | Caméra : bascule vers le bas depuis le tableau jusqu'à Jordan", S5, 151, (c) => {
    const k = lisse(c.p);
    const kl = lisse(entre(c.p, 0.12, 0.92));
    return E(c, viser(mel3([-3, 9, 17], [-7.5, 4.2, 5.5], k), mel3([0, 21, 0], [-12.8, 2.4, -7], kl), mel(58, 40, k), 0.5, 0.42), "98", { vignette: 0.4, amb: "bug" });
  }),
  // F04 · « à moins de vingt secondes de la fin » : visage de Jordan, regard fixe
  PL("finale", "s06pF04", "Décor : le parquet flou derrière lui, projecteurs en bokeh | Personnages : Jordan en gros plan, regard fixe et résolu, adversaire au loin | Action : moins de vingt secondes, l'horloge tourne | Caméra : poussée lente vers le visage, profondeur de champ simulée", S5, 158, (c) => {
    const k = lisse(c.p);
    return E(c, viser(rel(c, "finale.mj", [mel(-2.6, -1.4, k), 2.9, mel(5.8, 4.4, k)]), rel(c, "finale.mj", [0, 2.35, 0]), mel(36, 26, k), 0.5, 0.4), "98", { vignette: 0.5, amb: "bug bokeh" });
  }),
  // F05 · « Jordan intercepte le ballon » : la passe, la main qui dévie la balle
  PL("finale", "s06pF05", "Décor : le parquet, côté gauche, entre le meneur et le grand intérieur adverse | Personnages : meneur (violet et or) qui passe, grand intérieur qui attend, Jordan qui surgit | Action : la passe est détournée, Jordan intercepte le ballon | Caméra : plan latéral bas, léger recul nerveux", S5, 162, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-9.2, 3.2, -0.2], [-10.4, 3.0, -1.2], k), mel3([-12.8, 2.4, -5.6], [-14.8, 2.6, -4.7], k), mel(46, 38, k), 0.5, 0.42), "98", { vignette: 0.42, amb: "bug", tremble: 0.03, flash: flashDe(c, "#FFFFFF", 0.45, 0.25, 0.25) });
  }),
  // F06 · « le ballon face à Karl Malone » : Jordan s'échappe en dribble, le grand adversaire à la traîne
  PL("finale", "s06pF06", "Décor : le parquet filant sous la caméra, tribunes debout en flou | Personnages : Jordan qui file en dribble, le grand intérieur adverse (plus grand que tous) loin derrière | Action : balle volée face à Malone, la course commence | Caméra : travelling de face qui recule devant le coureur, tremblement léger", S5, 165, (c) => {
    const k = lisse(c.p);
    return E(c, viser(rel(c, "finale.mj", [mel(1.8, -1.6, k), mel(2.3, 2.9, k), mel(6.8, 5.4, k)]), rel(c, "finale.mj", [0, 2.2, 0]), mel(40, 44, k), 0.5, 0.42), "98", { vignette: 0.45, amb: "bug", tremble: 0.05 });
  }),
  // F07 · « puis inscrit le panier décisif » : plongée sur la fin de la course
  PL("finale", "s06pF07", "Décor : le terrain vu de très haut, lignes du parquet, panier de droite au fond | Personnages : Jordan qui finit sa course puis s'arrête, un défenseur violet qui l'attend | Action : la course s'achève, il se prépare à tirer | Caméra : plongée haute qui suit Jordan, travelling lent", S5, 170, (c) => {
    const k = lisse(c.p);
    const m = rel(c, "finale.mj", [0, 1.2, 0]);
    return E(c, viser(mel3([2, 15, 7], [8, 12.5, 5], k), m, mel(40, 34, k), 0.5, 0.4), "98", { vignette: 0.4, amb: "bug" });
  }),
  // F08 · « un tir à vingt pieds » : le tir en suspension, orbite basse
  PL("finale", "s06pF08", "Décor : le parquet, panier de droite flou derrière lui | Personnages : Jordan qui plie, saute et arme le bras, défenseur au contact | Action : le tir à vingt pieds, environ six mètres | Caméra : orbite basse autour du tireur, ralenti de suspension", S5, 175, (c) => {
    const k = lisse(c.p);
    const d = dyMJ(c);
    const m = rel(c, "finale.mj", [0, 2.4, 0]);
    const cible: V3 = [m[0], m[1] + d, m[2]];
    const pos = rel(c, "finale.mj", [mel(-6.0, -3.4, k), mel(1.3, 2.1, k) + d * 0.6, mel(1.2, 5.6, k)]);
    return E(c, viser(pos, cible, mel(36, 28, k), 0.5, 0.4), "98", { vignette: 0.5, amb: "bug flou" });
  }),
  // F09 · « soit environ six mètres » : le ballon vers le panier, filet
  PL("finale", "s06pF09", "Décor : le panier, planche et cercle orange, filet blanc, tribunes en flou | Personnages : aucun au premier plan | Action : le ballon s'envole et traverse le filet | Caméra : subjective, travelling avant dans la trajectoire du ballon, profondeur de champ simulée", S5, 180, (c) => {
    const k = lisse(c.p);
    const kl = lisse(entre(c.p, 0.1, 0.9));
    return E(c, viser(mel3([8.4, 5.0, -3.9], [15.6, 5.5, -1.1], k), mel3([20.0, 6.4, 0], [20.2, 4.5, 0], kl), mel(34, 24, k), 0.5, 0.42), "98", { vignette: 0.5, amb: "bug bokeh flou" });
  }),
  // F10 · « Chicago gagne » : explosion de la salle, banc qui bondit
  PL("finale", "s06pF10", "Décor : les tribunes qui explosent, spectateurs debout bras levés, flashs d'appareils | Personnages : banc de Chicago qui bondit sur le parquet, joueurs violets qui s'effondrent | Action : le filet bouge, Chicago gagne 87 à 86 | Caméra : balayage lent au ras du parquet vers les tribunes", S5, 184, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([8, 2.3, 5.5], [10.5, 3.4, 3.5], k), mel3([24, 8, 20], [19, 10.5, 23], k), mel(58, 50, k), 0.5, 0.42), "98", { vignette: 0.34, amb: "bug", tremble: 0.035, flash: flashDe(c, "#FFE8B0", 0, 0.5, 0.45) });
  }),
  // F11 · « 87 à 86 » : Jordan, les bras s'ouvrent
  PL("finale", "s06pF11", "Décor : le parquet, arène en liesse flou derrière lui | Personnages : Jordan, bras écartés, qui regarde le panier | Action : 87 à 86, le tir est entré | Caméra : plan moyen de face, poussée lente, profondeur de champ simulée", S5, 187, (c) => {
    const k = lisse(c.p);
    return E(c, viser(rel(c, "finale.mj", [mel(-1.7, -0.6, k), 2.8, mel(5.2, 3.9, k)]), rel(c, "finale.mj", [0, 2.5, 0]), mel(34, 28, k), 0.5, 0.4), "98", { vignette: 0.45, amb: "bug bokeh" });
  }),
  // F12 · « C'est le sixième championnat » : buzzer, confettis, le ballon levé
  PL("finale", "s06pF12", "Décor : pluie de confettis dorés, violets, rouges et blancs sous les projecteurs | Personnages : Jordan qui brandit le ballon | Action : la sirène retentit, le sixième championnat | Caméra : contre-plongée tournante autour de Jordan, montée lente", S5, 189, (c) => {
    const k = lisse(c.p);
    return E(c, viser(rel(c, "finale.mj", [mel(-4.2, 2.4, k), mel(1.2, 2.3, k), mel(4.2, 5.4, k)]), rel(c, "finale.mj", [0, mel(3.5, 4.8, k), 0]), mel(52, 46, k), 0.5, 0.42), "98", { vignette: 0.32, teinte: ["#FFD27A", 0.08], flash: flashDe(c, "#FFF6DC", 0, 0.45, 0.8) });
  }),
  // F13 · « avec les Bulls » : les blocs qui s'embrassent
  PL("finale", "s06pF13", "Décor : le parquet sous les confettis qui retombent | Personnages : Jordan et les joueurs du banc qui s'embrassent en cercle | Action : l'étreinte de l'équipe | Caméra : orbite lente autour du groupe, légère montée", S5, 195, (c) => {
    const k = lisse(c.p);
    return E(c, viser(orbite([10, 0, -4], mel(10, 8.2, k), mel(0.8, 1.8, k), mel(3.2, 2.6, k)), [10, 2.4, -4], mel(42, 36, k), 0.5, 0.42), "98", { vignette: 0.34, teinte: ["#FFD27A", 0.07] });
  }),
  // F14 · « trois titres avant sa première retraite » : trois trophées en fondu
  PL("finale", "s06pF14", "Décor : l'arène qui s'assombrit, trois piédestaux et trois coupes dorées sous des faisceaux, plaques « 1991 », « 1992 », « 1993 » | Personnages : aucun | Action : trois titres avant la première retraite | Caméra : travelling latéral bas devant les trois coupes", S5, 199, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-10.5, 3.0, 11.2], [-3, 3.6, 10.4], k), mel3([-6.8, 3.0, 0], [-5.2, 3.2, 0], k), mel(40, 36, k), 0.5, 0.42), "98", { vignette: 0.55, teinte: ["#FFD27A", 0.06] });
  }),
  // F15 · « puis trois autres après son retour » : les trois suivants
  PL("finale", "s06pF15", "Décor : la même scène sombre, trois nouveaux piédestaux et coupes dorées, plaques « 1996 », « 1997 », « 1998 » | Personnages : aucun | Action : trois autres titres après le retour | Caméra : travelling latéral inverse, poussée douce", S5, 205, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([11.5, 3.6, 10.6], [3.5, 3.0, 11.2], k), mel3([8.4, 3.2, 0], [5.8, 3.0, 0], k), mel(40, 36, k), 0.5, 0.42), "98", { vignette: 0.55, teinte: ["#FFD27A", 0.06] });
  }),
  // F16 · « Un accomplissement exceptionnel » : les six coupes, grand recul, fondu au noir
  PL("finale", "s06pF16", "Décor : les six coupes alignées dans l'arène sombre, faisceaux dorés, tribunes éteintes | Personnages : aucun | Action : un accomplissement exceptionnel dans l'histoire du basketball | Caméra : recul et montée lentes jusqu'au plan d'ensemble, fondu au noir", S5, 211, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([0, 3.3, 12.5], [0, 8.6, 17.0], k), mel3([0, 3.4, 0], [0, 3.0, 0], k), mel(46, 48, k), 0.5, 0.44), "98", { vignette: 0.55, teinte: ["#FFD27A", 0.06], sortie: 1.7 });
  }),

  // ====================================================================== SCÈNE 6 — Wizards (2000-2003)
  // F01 · « Il rejoint l'organisation des Washington Wizards »
  PL("finale", "s07pF01", "Décor : arène des Wizards bleu nuit et bronze, tableau cubique qui affiche « WASHINGTON », tribunes calmes | Personnages : joueurs en échauffement, minuscules | Action : il rejoint l'organisation des Washington Wizards | Caméra : grue lente depuis le fond du terrain vers le tableau", S6, 18, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([24, 5.5, 11], [17, 10, 12.5], k), mel3([0, 22.5, 0], [-2, 13.5, 0], k), mel(58, 48, k), 0.5, 0.42), "wiz", { vignette: 0.34 });
  }),
  // F02 · « en 2000, comme copropriétaire » : le bureau, plan d'ensemble, quelqu'un apporte un dossier
  PL("finale", "s07pF02", "Décor : vaste bureau bleu nuit et bronze, grand bureau de bois, baie vitrée sur la ville de nuit, bibliothèque | Personnages : Jordan en costume sombre assis au bureau, une collaboratrice qui entre avec un dossier | Action : copropriétaire de l'organisation, en 2000 | Caméra : plan d'ensemble depuis un coin, dolly lent", S6, 24, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3(B(-13.4, 5.6, -8.6), B(-10.2, 4.8, -6.6), k), mel3(B(1, 2.3, 1.2), B(0.5, 2.4, 1.6), k), mel(56, 50, k), 0.5, 0.42), "bur", { vignette: 0.36, amb: "" });
  }),
  // F03 · « et responsable des opérations basketball » : il lit le dossier
  PL("finale", "s07pF03", "Décor : le bureau de bois, la baie vitrée et les lumières de la ville derrière lui | Personnages : Jordan en costume sombre, tête penchée sur le dossier ouvert, la collaboratrice debout | Action : responsable des opérations basketball | Caméra : plan moyen par-dessus le bureau, poussée lente", S6, 29, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3(B(2.6, 3.9, -4.4), B(1.4, 3.6, -2.7), k), mel3(B(0.0, 3.0, 2.9), B(0, 2.9, 2.9), k), mel(38, 33, k), 0.5, 0.42), "bur", { vignette: 0.42 });
  }),
  // F04 · « avant de renoncer à ces fonctions » : il referme le dossier et se lève
  PL("finale", "s07pF04", "Décor : le bureau, dossier posé sur le plateau, fauteuil de cuir | Personnages : Jordan qui referme le dossier puis se lève | Action : il renonce à ces fonctions | Caméra : plan moyen de côté, léger recul", S6, 33, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3(B(8.6, 3.6, 1.0), B(9.6, 3.9, 0.4), k), mel3(B(0, 2.8, 2.9), B(-0.8, 3.0, 2.6), k), mel(40, 44, k), 0.5, 0.42), "bur", { vignette: 0.4 });
  }),
  // F05 · « pour revenir sur les terrains » : sortie du tunnel
  PL("finale", "s07pF05", "Décor : l'ouverture lumineuse du tunnel des joueurs au fond de l'arène des Wizards, parquet bronze | Personnages : Jordan en tenue bleu nuit de joueur qui sort du tunnel en courant | Action : pour revenir sur les terrains comme joueur | Caméra : plan large de face, la caméra recule devant lui", S6, 39, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-12.5, 3.4, 1.8], [-3.5, 3.6, 1.8], k), mel3([-31, 3.0, 0], [-17.5, 3.0, 0], lisse(entre(c.p, 0, 1))), mel(44, 38, k), 0.5, 0.42), "wiz", { vignette: 0.4 });
  }),
  // F06 · « en septembre 2001 » : le tableau
  PL("finale", "s07pF06", "Décor : le tableau cubique des Wizards qui affiche « SEPTEMBRE 2001 » | Personnages : aucun (Jordan entre sur le parquet, hors champ) | Action : le retour en septembre 2001 | Caméra : contre-plongée vers le tableau, légère dérive", S6, 47, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-12, 2.6, 14], [-9, 2.8, 14.5], k), mel3([-3, 18, 0], [-1, 20, 0], k), mel(60, 56, k), 0.5, 0.46), "wiz", { vignette: 0.4 });
  }),
  // F07 · « Il dispute deux saisons » : premier match, contre-attaque et tir
  PL("finale", "s07pF07", "Décor : le parquet des Wizards, panier de gauche, tribunes assises bleu nuit | Personnages : Jordan en tenue bleu nuit qui dribble puis tire en suspension, adversaires en blanc | Action : il dispute deux saisons avec Washington | Caméra : travelling latéral bas qui accompagne le tireur", S6, 49, (c) => {
    const k = lisse(c.p);
    const d = dyW(c, "finale_w1_tir");
    const h = haut(c, "finale.mjw", 2.4, d);
    return E(c, viser(mel3([-2.2, 2.6, -9.6], [-10.6, 2.8, -8.8], k), h, mel(42, 34, k), 0.5, 0.42), "wiz", { vignette: 0.4 });
  }),
  // F08 · « Le 16 avril 2003 » : le filet bouge, la caméra monte vers la date
  PL("finale", "s07pF08", "Décor : le panier de gauche, filet qui bouge, puis le tableau qui affiche « 16 AVRIL 2003 » | Personnages : aucun | Action : le dernier jour, le 16 avril 2003 | Caméra : bascule vers le haut, du filet au tableau", S6, 55, (c) => {
    const kt = lisse(entre(c.p, 0.1, 0.8));
    const k = lisse(c.p);
    return E(c, viser(mel3([-16.5, 1.8, 5.2], [-12, 2.6, 8.5], k), mel3([-20.2, 4.2, 0], [-2, 21, 0], kt), mel(46, 58, kt), 0.5, 0.44), "wiz", { vignette: 0.42 });
  }),
  // F09 · « il joue son dernier match » : le dernier tir
  PL("finale", "s07pF09", "Décor : le parquet des Wizards, panier de gauche, tribunes pleines | Personnages : Jordan en tenue bleu nuit qui plie les genoux et tire | Action : son dernier match NBA | Caméra : orbite basse autour du tireur, ralenti de suspension", S6, 59, (c) => {
    const k = lisse(c.p);
    const d = dyW(c, "finale_w2_tir");
    const m = rel(c, "finale.mjw", [0, 2.4, 0]);
    const pos = rel(c, "finale.mjw", [mel(-5.2, -3.4, k), mel(1.4, 2.2, k) + d * 0.6, mel(1.6, 5.2, k)]);
    return E(c, viser(pos, [m[0], m[1] + d, m[2]], mel(36, 30, k), 0.5, 0.4), "wiz", { vignette: 0.5, amb: "flou" });
  }),
  // F10 · « match NBA. » : le ballon dans le filet
  PL("finale", "s07pF10", "Décor : le cercle, le filet blanc et la planche vus de près | Personnages : aucun au premier plan | Action : le ballon entre dans le filet | Caméra : plan serré sur le panier, léger travelling", S6, 63, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-15.8, 5.8, 5.8], [-18.0, 4.8, 3.6], k), mel3([-20.0, 5.0, 0], [-20.2, 4.6, 0], k), mel(30, 24, k), 0.5, 0.42), "wiz", { vignette: 0.45, amb: "bokeh" });
  }),
  // F11 · « Sa carrière de joueur prend… » : ovation debout, Jordan salue
  PL("finale", "s07pF11", "Décor : toute la salle debout qui applaudit, tribunes bleu nuit | Personnages : Jordan qui salue de la main, joueurs qui applaudissent | Action : ovation de la salle | Caméra : plan moyen de face, poussée lente vers Jordan", S6, 65, (c) => {
    const k = lisse(c.p);
    return E(c, viser(rel(c, "finale.mjw", [mel(1.8, 1.0, k), 2.9, mel(5.8, 4.4, k)]), rel(c, "finale.mjw", [0, 2.6, 0]), mel(40, 34, k), 0.5, 0.42), "wiz", { vignette: 0.42, amb: "bokeh" });
  }),
  // F12 · « …prend définitivement fin. » : Jordan sort, de dos, vers la lumière du tunnel
  PL("finale", "s07pF12", "Décor : l'arène debout qui applaudit, ouverture lumineuse du tunnel au fond | Personnages : Jordan de dos qui marche vers la sortie | Action : sa carrière de joueur prend définitivement fin, il sort | Caméra : travelling arrière-épaule qui le suit lentement, fondu final", S6, 69, (c) => {
    const k = lisse(c.p);
    return E(c, viser(rel(c, "finale.mjw", [mel(1.4, 0.4, k), mel(2.8, 2.5, k), mel(-7.2, -6.0, k)]), rel(c, "finale.mjw", [0, 2.7, 0]), mel(40, 36, k), 0.5, 0.42), "wiz", { vignette: 0.45, sortie: 0.22 });
  }),
];
