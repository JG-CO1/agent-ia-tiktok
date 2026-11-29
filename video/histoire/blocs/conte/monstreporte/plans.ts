/**
 * « Le monstre à la porte » — mise en scène plan par plan (récit : histoires/recits/monstre-porte.json). Chaque plan démarre sur un mot
 * [scène, mot] (scène 1 = indice 0). Deux lieux : la rue des maisons identiques (dehors) et le salon (dedans).
 * Trois images-clés ont leur plan : le bras qui traverse l'épaule du père (s06p2), le salon d'avant qui se superpose (s06p3),
 * la visiteuse seule à la table devant la famille translucide (s06p7, s06p8).
 */
import type { PlanGen } from "../../types";
import { D, P, entre, faceA, lisse, mel, mel3, plus, pos, rel, trav, viser, type V3 } from "../cam";
import type { EtatConte } from "../lib";
import { PERRON, S, ZM, NOTRE_I } from "./monde";

type Ev = Record<string, number>;
const evOf = (c: { data: unknown }) => (c.data as { ev: Ev }).ev;

const FOG_RUE: [string, number, number] = ["#0B1F26", 16, 130];
const hex = (a: [number, number, number]) => "#" + a.map((x) => Math.round(x).toString(16).padStart(2, "0")).join("");
const mix = (a: [number, number, number], b: [number, number, number], k: number): [number, number, number] => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
/** Extérieur : caméra + brouillard bleu-vert de la nuit. */
function R(c: { T: number; data: unknown }, cam: ReturnType<typeof viser>, vignette = 0.45, extra: Partial<EtatConte> = {}): EtatConte {
  void c;
  return { cam, brouillard: FOG_RUE, ciel: "#08161C", fx: { vignette }, ...extra };
}
/** Intérieur : brouillard froid d'aujourd'hui, chaud dans le salon d'avant. */
function I(c: { T: number; data: unknown }, cam: ReturnType<typeof viser>, vignette = 0.45, extra: Partial<EtatConte> = {}): EtatConte {
  const ev = evOf(c);
  const av = lisse(entre(c.T, ev.avant0, ev.avant1));
  const col = hex(mix([14, 20, 27], [48, 36, 24], av));
  return { cam, brouillard: [col, 14, mel(58, 70, av)], ciel: col, fx: { vignette }, ...extra };
}
const NOIR = (c: { T: number }, d: { finNarration: number }) => lisse(entre(c.T, d.finNarration - 0.02, d.finNarration + 0.14));
const flash = (T: number, t0: number, amp = 0.5, av = 0.05, ap = 0.4) => amp * entre(T, t0 - av, t0 + 0.03) * (1 - entre(T, t0 + 0.07, t0 + ap));
/** Secousse de caméra à chaque coup sur la porte (amplitude qui retombe en 0,35 s). */
function choc(T: number, ts: number[], amp = 0.09): V3 {
  let a = 0;
  for (const t of ts) if (T >= t && T < t + 0.4) a = Math.max(a, amp * Math.exp(-(T - t) / 0.1));
  return [Math.sin(T * 91) * a, Math.sin(T * 77 + 1) * a, Math.sin(T * 69 + 2) * a * 0.6];
}
const coupsA = (ev: Ev) => [ev.coup1, ev.coup2, ev.coup3];
const coupsB = (ev: Ev) => [ev.coupB1, ev.coupB2];
/** Titre normalisé d'un plan (sert au storyboard livré). */
const t = (decor: string, perso: string, action: string, camera: string, lumiere: string, effets: string, son: string) => `Décor : ${decor} | Personnages : ${perso} | Action/expressions : ${action} | Caméra : ${camera} | Lumière : ${lumiere} | Effets : ${effets} | Son : ${son}`;
const tete = (c: Parameters<typeof rel>[0], id: string, h = 2.35): V3 => rel(c, id, [0, h, 0]);
const zN = ZM(NOTRE_I);
const PORTE_Y = 3.1;

export const PLANS: PlanGen[] = [
  // ======================= SCÈNE 1 — « Dans cette ville, une créature frappe chaque année à minuit à la porte d'une seule maison. Cette année, c'est la nôtre. »
  P("s01p1", t("rue déserte de maisons rigoureusement identiques, brume basse sur la chaussée, lune pâle", "la visiteuse immense (long manteau sombre, grand chapeau à large bord) vue de dos", "elle descend lentement la chaussée, les mains qui tremblent le long du manteau", "contre-plongée basse derrière elle, travelling avant lent, grand angle", "nuit bleu-vert profonde, halos orange sodium des porches et des lampadaires", "brouillard, vignette", "vent froid, pas lourds, grillons éteints"), 0, 0, (c) => {
    const k = lisse(c.p);
    return R(c, viser(mel3([1.9, 1.3, 21.5], [1.1, 1.8, 17.4], k), tete(c, "monstre"), mel(56, 50, k), 0.5, 0.42), 0.4);
  }),
  P("s01p2", t("même rue, toujours déserte, façades identiques et lumineuses derrière elle", "la visiteuse, de face, silhouette colossale au chapeau qui cache le visage", "elle avance droit vers nous, la tête baissée, souffle de vapeur", "contre-plongée très basse, petit recul", "contre-jour orange des porches, visage noyé d'ombre", "brouillard, vignette, vapeur du souffle", "pas lourds, souffle"), 0, 4, (c) => {
    const k = lisse(c.p);
    return R(c, viser(mel3([1.0, 0.8, -0.8], [0.6, 1.0, 0.2], k), rel(c, "monstre", [0, 1.95, 0]), mel(56, 52, k), 0.5, 0.45), 0.45);
  }),
  P("s01p3", t("salon de la maison, mur papier peint fané, grande horloge comtoise contre le mur nord", "—", "l'aiguille atteint douze : la pendule sonne minuit, puis s'arrête net", "plan fixe de face sur le cadran, légère poussée avec un sursaut à l'heure", "lueur chaude de la lampe, bleu froid de la nuit", "vignette, sursaut de zoom à minuit", "tic-tac, carillon grave de minuit"), 0, 6, (c) => {
    const ev = evOf(c);
    const k = lisse(c.p);
    const b = Math.max(0, 1 - Math.abs(c.T - ev.minuit - 0.05) / 0.22);
    return I(c, viser(S(mel(3.4, 4.6, k), mel(3.8, 4.5, k), mel(1.6, -1.6, k)), S(5.2, mel(4.2, 4.7, k), -5.0), mel(48, 36, k) - 4 * b, 0.5, 0.42), 0.5);
  }),
  P("s01p4", t("la rue vue de haut, rangées de maisons identiques ; une façade, côté gauche, est éclairée de plus près", "—", "la caméra survole la rue et se rapproche d'une seule maison", "grue descendante en travelling avant vers la façade", "orange des porches contre le bleu-vert de la brume", "brouillard, vignette", "vent froid"), 0, 12, (c) => {
    const k = lisse(c.p);
    return R(c, viser(mel3([4.5, 9.0, 8.0], [3.5, 6.0, -5.5], k), mel3([-6, 3.0, -12], [-12.0, 3.4, -18], k), mel(62, 54, k), 0.5, 0.42), 0.45);
  }),
  P("s01p5", t("façade de notre maison : porche, porte verte, numéro « 7 » peint en orange sur une plaque, lanterne allumée", "—", "le chiffre 7 orange s'illumine : c'est la nôtre", "grue montante le long de la façade jusqu'au numéro", "orange de la lanterne, halo du numéro", "halo pulsé, vignette", "vent froid, nappe grave"), 0, 16, (c) => {
    const k = lisse(c.p);
    return R(c, viser(mel3([-3.2, 2.4, -24.5], [-4.6, 5.0, -22.0], k), mel3([-12.5, 2.8, -18.6], [-12.5, 6.0, -18.1], k), mel(56, 52, k), 0.5, 0.42), 0.45);
  }),

  // ======================= SCÈNE 2 — « Toutes les maisons de notre rue sont identiques. Les lumières s'éteignent, chacun se cache. Mon père bloque la porte avec une armoire. Moi, je regarde par le trou de la serrure. »
  P("s02p1", t("côté ouest de la rue : façades identiques, mêmes toits, mêmes porches, même numéro « 7 » en couleurs différentes", "—", "les maisons défilent, toutes pareilles", "travelling latéral rapide à hauteur de chaussée", "lanternes orange, brume bleue", "vignette, brouillard", "vent froid"), 1, 0, (c) => {
    const k = lisse(c.p);
    return R(c, viser(mel3([2.5, 2.0, -40], [2.5, 2.3, -53], k), mel3([-12.5, 4.8, -46], [-12.5, 4.8, -58], k), 56, 0.5, 0.42), 0.45);
  }),
  P("s02p2", t("la rue vue au milieu de la chaussée, deux rangées de maisons parfaitement symétriques qui filent dans la brume", "—", "tout est identique : mêmes façades, mêmes lampadaires", "plan de fuite symétrique, poussée lente", "halos orange alignés dans le bleu-vert", "brouillard, vignette", "vent froid"), 1, 7, (c) => {
    const k = lisse(c.p);
    return R(c, viser(mel3([0, 1.7, -22], [0, 1.9, -29], k), [0, 3.4, -90], mel(58, 54, k), 0.5, 0.45), 0.4);
  }),
  P("s02p3", t("la rue vue de haut, toutes les maisons éclairées", "—", "les lumières s'éteignent une à une, du fond de la rue jusqu'à nous : seule la lanterne de notre porche reste allumée", "plan large en plongée, léger recul", "orange qui disparaît par vagues, la lune reste", "extinction en cascade, vignette", "clics secs de lampes qui s'éteignent, vent"), 1, 8, (c) => {
    const k = lisse(c.p);
    return R(c, viser(mel3([0, 9.0, 21], [0, 11.5, 27], k), mel3([0, 3.0, -52], [-3, 3.5, -40], k), mel(66, 62, k), 0.5, 0.42), 0.4);
  }),
  P("s02p4", t("façades de deux maisons voisines, fenêtres de l'étage éclairées", "des voisins, silhouettes noires aux fenêtres", "chacun se cache : ils tirent les volets qui claquent, la lumière s'éteint", "plan moyen en panoramique d'une fenêtre à l'autre", "fenêtres chaudes qui s'éteignent", "volets qui claquent, vignette", "volets qui claquent, clics, vent"), 1, 11, (c) => {
    const k = lisse(c.p);
    return R(c, viser(mel3([-4.0, 5.0, 15.5], [-5.0, 5.4, 13.0], k), [-12.5, 5.9, mel(11.4, 10.6, k)], mel(52, 48, k), 0.5, 0.42), 0.5);
  }),
  P("s02p5", t("salon : porte d'entrée, grande armoire de chêne, table et chaises, horloge arrêtée sur le mur du fond", "le père (barbe courte, cardigan brun, chemise grise)", "il pousse l'armoire de toutes ses forces jusqu'à barrer la porte", "plan large depuis le fond de la pièce, léger travelling", "lampe à pétrole chaude à gauche, bleu glacial près de la porte", "poussière, vignette", "grincement d'armoire sur le parquet, souffle"), 1, 14, (c) => {
    const k = lisse(c.p);
    return I(c, viser(mel3(S(-1.6, 4.1, -4.6), S(-0.8, 3.7, -3.3), k), S(1.6, 2.0, 4.8), mel(58, 56, k), 0.5, 0.42), 0.45);
  }),
  P("s02p6", t("devant la porte du salon barrée par l'armoire, côté serrure", "Inès (13 ans, sweat orange, cheveux noirs courts)", "elle se penche, colle son œil au trou de la serrure, retient son souffle", "plan moyen de profil, léger rapprochement", "faisceau glacé qui filtre par la serrure, ambre sur sa joue", "poussière, vignette", "souffle, tic-tac"), 1, 22, (c) => {
    const k = lisse(c.p);
    return I(c, viser(mel3(S(-7.3, 3.3, 3.2), S(-6.5, 3.1, 3.6), k), S(-2.5, 2.0, 5.0), mel(46, 42, k), 0.5, 0.42), 0.5);
  }),
  P("s02p7", t("dehors, devant notre porte ; vu par le trou de la serrure : perron, marches, chaussée et façades d'en face dans la brume", "la visiteuse immense qui approche, silhouette sombre au chapeau", "par le trou, elle remonte l'allée, grossit à chaque pas et finit par remplir l'ouverture", "plan subjectif par le trou de serrure (masque noir), léger tremblement", "bleu-vert glacial, halo orange de notre lanterne", "masque de serrure, vignette", "pas lourds qui se rapprochent, souffle"), 1, 27, (c) => {
    const k = lisse(c.p);
    return R(c, viser([-12.2, 3.15 + Math.sin(c.T * 3) * 0.01, zN + 0.9], mel3([-5.0, 2.6, zN - 0.2], [-10.5, 2.2, zN + 0.8], lisse(entre(c.p, 0.3, 1))), mel(80, 72, k), 0.5, 0.46), 0, { ambiance: "serrure" });
  }),

  // ======================= SCÈNE 3 — « Trois coups lents. Puis une silhouette immense, dans un long manteau, la tête baissée. Pas de griffes, pas de crocs. Juste une main tremblante posée sur le bois. »
  P("s03p1", t("salon, porte barrée par l'armoire, linteau et poussière", "Inès, penchée à la serrure", "trois coups sourds ébranlent la porte : de la poussière tombe du linteau à chaque coup", "travelling avant vers la porte, un sursaut de zoom et de caméra à chaque coup", "lampe chaude derrière, faisceau glacé de la serrure", "secousses, poussière en chute, vignette", "trois coups lourds sur le bois, craquement, souffle coupé"), 2, 0, (c) => {
    const ev = evOf(c);
    const k = lisse(c.p);
    const b = coupsA(ev).reduce((m, ti) => Math.max(m, Math.max(0, 1 - Math.abs(c.T - ti - 0.06) / 0.16)), 0);
    const cam = viser(plus(mel3(S(-6.6, 3.7, -2.2), S(-5.6, 3.4, 0.0), k), choc(c.T, coupsA(ev))), S(-0.4, 3.0, 5.5), mel(58, 52, k) - 3.5 * b, 0.5, 0.42);
    return I(c, cam, 0.5);
  }),
  P("s03p2", t("perron de notre maison, porte verte, lanterne orange", "la visiteuse immense, long manteau sombre, grand chapeau noir, poing levé", "elle frappe encore ; la silhouette colossale se dresse devant la porte", "contre-plongée basse, la caméra remonte de la main au chapeau", "orange de la lanterne dans son dos, ombre géante", "vignette, brouillard, vapeur du souffle", "coup sourd sur le bois, souffle"), 2, 3, (c) => {
    const ev = evOf(c);
    const k = lisse(c.p);
    return R(c, viser(plus(mel3([-6.4, 0.9, zN + 3.4], [-6.9, 1.0, zN + 3.9], k), choc(c.T, [ev.coup3], 0.05)), mel3([-11.5, 2.4, zN + 0.6], [-11.2, 4.7, zN + 0.9], k), mel(62, 58, k), 0.5, 0.42), 0.5);
  }),
  P("s03p3", t("perron, côté de la maison", "la visiteuse, de profil, long manteau marron foncé jusqu'aux chevilles", "elle se tient immobile, droite et voûtée, les mains qui tremblent", "travelling latéral bas le long du manteau", "orange rasant sur le tissu, ombre profonde", "brouillard, vignette", "souffle, tissu qui frotte"), 2, 7, (c) => {
    const k = lisse(c.p);
    return R(c, viser(mel3([-4.5, 1.6, zN - 10.5], [-9.0, 1.8, zN - 9.2], k), mel3([-11.2, 2.0, zN + 0.99], [-11.2, 3.0, zN + 0.99], k), 46, 0.5, 0.46), 0.5);
  }),
  P("s03p4", t("perron, devant la porte", "la visiteuse, tête et chapeau en gros plan", "elle garde la tête baissée : le large bord du chapeau noie son visage dans l'ombre", "plan serré de trois quarts, poussée lente", "ombre dense sous le chapeau, liseré orange sur le bord", "vapeur du souffle, vignette", "souffle lent"), 2, 11, (c) => {
    const k = lisse(c.p);
    return R(c, viser(mel3([-11.3, 4.6, zN - 8.6], [-11.3, 4.3, zN - 7.0], k), [-11.25, 3.9, zN + 1.0], mel(38, 32, k), 0.5, 0.42), 0.55);
  }),
  P("s03p5", t("perron, devant la porte", "la main gauche de la visiteuse, qui pend le long du manteau", "la main s'ouvre, maigre et nue : ni griffes ni ongles monstrueux, juste un tremblement", "gros plan sur la main, léger rapprochement", "orange rasant, fond sombre", "vignette", "souffle, tissu"), 2, 14, (c) => {
    const k = lisse(c.p);
    return R(c, viser(mel3([-9.2, 2.3, zN + 7.4], [-9.8, 2.1, zN + 6.6], k), [-11.2, 1.9, zN + 2.0], mel(38, 34, k), 0.5, 0.42), 0.55);
  }),
  P("s03p6", t("salon, devant la porte, côté serrure", "Inès, visage en gros plan, l'œil à la serrure", "elle regarde sans voir de monstre : les yeux grands ouverts, la bouche entrouverte", "gros plan de profil, poussée lente", "faisceau glacé de la serrure sur sa joue", "vignette", "souffle, murmure de vent"), 2, 17, (c) => {
    const k = lisse(c.p);
    return I(c, viser(mel3(S(-5.9, 2.9, 4.5), S(-5.2, 2.8, 4.7), k), S(-2.3, 2.3, 5.0), mel(42, 38, k), 0.5, 0.4), 0.55);
  }),
  P("s03p7", t("porte verte vue du perron, planches lisses du bois", "la main droite de la visiteuse", "elle pose la paume à plat sur le bois, les doigts tremblants", "plan serré du côté, poussée lente", "orange de la lanterne sur la main, bleu dans le dos", "vignette, léger tremblement de la main", "bois qui grince, souffle tremblant"), 2, 20, (c) => {
    const k = lisse(c.p);
    return R(c, viser(mel3([-8.8, 4.3, zN - 5.6], [-9.4, 4.0, zN - 4.4], k), mel3([-12.0, PORTE_Y + 0.3, zN - 0.1], [-12.2, PORTE_Y + 0.2, zN - 0.1], k), mel(34, 30, k), 0.5, 0.42), 0.55);
  }),

  // ======================= SCÈNE 4 — « Chaque année, elle frappe, attend dix minutes, puis repart. Mais cette fois, elle a murmuré : « S'il vous plaît… » »
  P("s04p1", t("perron de notre maison, la nuit", "la visiteuse devant la porte", "elle frappe deux coups lents, comme chaque année", "plan large depuis le côté, travelling avant lent", "lanterne orange dans la brume bleue", "vignette, brouillard", "deux coups sourds, vent"), 3, 0, (c) => {
    const ev = evOf(c);
    const k = lisse(c.p);
    return R(c, viser(plus(mel3([-3.2, 2.0, zN - 5.5], [-5.6, 2.6, zN - 3.4], k), choc(c.T, coupsB(ev), 0.04)), mel3([-11.2, 2.6, zN + 0.4], [-11.4, 2.8, zN + 0.8], k), mel(52, 46, k), 0.5, 0.42), 0.5);
  }),
  P("s04p2", t("perron et chaussée, vus de haut dans la brume qui court", "la visiteuse, immobile devant la porte", "elle attend, sans bouger : la brume file, la lune traverse le ciel (dix minutes)", "plan large fixe en plongée, brume et ciel accélérés", "lune qui glisse, lanterne orange", "accéléré (brume, lune), vignette", "vent qui monte, nappe grave"), 3, 4, (c) => {
    const k = lisse(c.p);
    return R(c, viser(mel3([-5.0, 5.6, zN - 8.0], [-5.6, 5.9, zN - 8.6], k), [-11.2, 2.4, zN + 0.8], mel(56, 52, k), 0.5, 0.42), 0.5);
  }),
  P("s04p3", t("allée de notre maison, marches du perron", "la visiteuse qui s'éloigne", "elle se détourne et redescend les marches, épaules affaissées", "plan moyen de face en plongée légère, recul lent", "orange sur les marches, ombre démesurée", "vignette", "pas lourds qui s'éloignent"), 3, 7, (c) => {
    const k = lisse(c.p);
    return R(c, viser(mel3([-3.6, 2.4, zN + 3.0], [-4.2, 2.6, zN + 3.4], k), tete(c, "monstre", 1.9), mel(50, 48, k), 0.5, 0.42), 0.5);
  }),
  P("s04p4", t("bas de l'allée, au bord de la chaussée, notre porche allumé au fond", "la visiteuse, de profil", "elle s'arrête net, hésite, puis se retourne vers la maison", "plan moyen de profil, panoramique léger", "lanterne orange au fond, silhouette découpée", "vignette, brouillard", "vent, souffle"), 3, 9, (c) => {
    const k = lisse(c.p);
    return R(c, viser(mel3([-4.0, 2.2, zN - 9.5], [-4.6, 2.4, zN - 8.8], k), plus(pos(c, "monstre"), [0, 2.7, 0]), mel(48, 44, k), 0.5, 0.45), 0.5);
  }),
  P("s04p5", t("salon, devant la porte, côté serrure", "Inès, visage de profil", "elle entend quelque chose à travers le bois : ses yeux s'écarquillent", "gros plan de profil, poussée lente", "faisceau glacé sur la joue", "vignette", "murmure à peine audible, souffle retenu"), 3, 13, (c) => {
    const k = lisse(c.p);
    return I(c, viser(mel3(S(-5.8, 2.85, 4.5), S(-5.2, 2.8, 4.7), k), S(-2.3, 2.3, 5.0), mel(40, 36, k), 0.5, 0.4), 0.55);
  }),
  P("s04p6", t("perron, tout contre la porte", "la visiteuse, chapeau en gros plan", "elle murmure « S'il vous plaît » : le chapeau se baisse encore, la main tremblante sur le bois", "plan serré légèrement en contre-plongée, poussée lente", "ombre sous le bord, liseré orange, vapeur du souffle", "vapeur, vignette", "murmure à peine audible, souffle tremblant"), 3, 17, (c) => {
    const k = lisse(c.p);
    return R(c, viser(mel3([-11.9, 3.3, zN + 0.7], [-11.5, 3.4, zN + 0.4], k), plus(pos(c, "monstre"), [0, 3.5, 0]), mel(52, 46, k), 0.5, 0.42), 0.55);
  }),

  // ======================= SCÈNE 5 — « J'ai poussé l'armoire et j'ai ouvert. Elle est entrée, a regardé le salon, les larmes aux yeux, puis s'est assise à la table, à la place de mon père. « Voilà quarante ans que je rentre chez moi. » »
  P("s05p1", t("salon, devant la porte", "Inès (sweat orange) qui pousse l'armoire", "de toutes ses forces, elle fait glisser l'armoire de côté, libérant la porte", "plan large depuis le côté est, léger rapprochement", "ambre de la lampe, bleu froid de la serrure", "poussière, vignette", "grincement lourd de l'armoire sur le parquet, souffle d'effort"), 4, 0, (c) => {
    const k = lisse(c.p);
    return I(c, viser(mel3(S(-5.6, 3.3, 0.6), S(-4.6, 3.0, 1.8), k), S(0.6, 2.4, 4.8), mel(58, 54, k), 0.5, 0.42), 0.45);
  }),
  P("s05p2", t("salon, porte d'entrée qui s'ouvre sur la nuit glacée", "Inès qui tire la porte ; la visiteuse en contre-jour sur le seuil, penchée sous le linteau", "la porte s'ouvre en grinçant : la silhouette immense se découpe dans la lumière froide", "plan moyen de côté, léger rapprochement", "contre-jour bleu glacial qui inonde la pièce", "souffle de lumière froide, vignette", "grincement long de la porte, vent froid"), 4, 4, (c) => {
    const k = lisse(c.p);
    return I(c, viser(mel3(S(-4.5, 2.5, 1.8), S(-3.6, 2.6, 2.5), k), S(-0.6, 2.7, 5.9), mel(52, 48, k), 0.5, 0.42), 0.4);
  }),
  P("s05p3", t("salon, seuil de la porte ouverte", "la visiteuse (long manteau, chapeau noir), Inès derrière la porte", "elle franchit le seuil, courbée sous le linteau, et entre dans la pièce", "plan large depuis l'intérieur, léger travelling", "bleu glacial dans son dos, ambre de la lampe devant", "vignette", "pas lourds, plancher qui craque"), 4, 6, (c) => {
    const k = lisse(c.p);
    return I(c, viser(mel3(S(5.4, 4.8, -2.8), S(4.4, 4.6, -1.8), k), S(-1.8, 2.2, 4.2), mel(58, 56, k), 0.5, 0.42), 0.4);
  }),
  P("s05p4", t("salon vu depuis les yeux de la visiteuse : papier peint à fleurs fané, horloge arrêtée, table, lampe à pétrole", "—", "le regard balaie lentement la pièce : l'horloge, la table, la lampe, les murs fanés", "plan subjectif, panoramique lent de la droite vers la table", "ambre de la lampe, murs ternes", "vignette", "tic-tac absent, plancher qui craque, souffle"), 4, 9, (c) => {
    const k = lisse(c.p);
    return I(c, viser(S(-3.6, 3.6, 2.2), mel3(S(4.6, 3.6, -4.8), S(-3.6, 2.0, -0.2), k), mel(52, 50, k), 0.5, 0.42), 0.45);
  }),
  P("s05p5", t("salon, devant la table", "la visiteuse, visage enfin visible : vieille femme, cheveux gris, traits doux", "elle regarde la pièce, des larmes coulent sur ses joues", "gros plan de face, poussée lente", "lumière chaude de la lampe sur le visage mouillé", "vignette", "pleurs étouffés, nappe triste"), 4, 13, (c) => {
    return I(c, faceA(c, "femme", [3.0, 2.7], 2.4, 0, 38, 2.3, 0.4), 0.55);
  }),
  P("s05p6", t("salon, table et chaises, côté fenêtre", "la visiteuse qui marche vers la table et s'assoit", "elle contourne la table et s'assied lentement sur la chaise du père", "plan large depuis le fond de la pièce, léger travelling", "lampe à pétrole chaude, bleu de la fenêtre", "vignette", "pas lents, chaise qui grince"), 4, 17, (c) => {
    const k = lisse(c.p);
    return I(c, viser(mel3(S(-4.4, 3.3, -3.6), S(-5.2, 3.1, -3.2), k), S(-4.4, 1.9, 2.8), mel(54, 50, k), 0.5, 0.42), 0.45);
  }),
  P("s05p7", t("salon, au pied du mur ouest", "le père (cardigan brun, barbe), debout contre le mur, impuissant ; la visiteuse assise à sa place", "il la regarde s'asseoir sur sa chaise, bouche entrouverte, sans oser bouger", "plan moyen par-dessus l'épaule de la visiteuse", "lampe chaude, ombre du mur", "vignette", "chaise qui grince, silence tendu"), 4, 23, (c) => {
    const k = lisse(c.p);
    return I(c, viser(mel3(S(-3.8, 3.9, -2.8), S(-4.4, 3.6, -1.8), k), S(-6.6, 2.7, 2.3), mel(50, 46, k), 0.5, 0.4), 0.5);
  }),
  P("s05p8", t("salon, table de bois", "la visiteuse assise, gros plan", "elle dit « Voilà quarante ans que je rentre chez moi » : voix brisée, larmes, regard perdu vers les murs", "gros plan de face, poussée très lente", "ambre chaud sur son visage", "vignette douce", "nappe tendre qui monte, pleurs étouffés"), 4, 29, (c) => {
    return I(c, faceA(c, "femme", [3.2, 2.7], 2.3, 0, 40, 2.3, 0.4), 0.5);
  }),

  // ======================= SCÈNE 6 — « Elle ne nous voyait pas. Elle traversait mon père, caressait le papier peint. Le monstre, ce n'était pas elle : c'était nous, les fantômes de sa maison. Et toi, tu es sûr que ta maison est vraiment à toi ? »
  P("s06p1", t("salon, devant la table", "Inès (sweat orange) et la visiteuse assise, qui la regarde sans la voir", "Inès agite la main devant ses yeux : la femme ne cille même pas", "plan moyen en légère plongée, poussée lente", "lampe chaude, bleu du dehors", "vignette", "silence net, souffle d'Inès"), 5, 0, (c) => {
    const k = lisse(c.p);
    return I(c, viser(mel3(S(-3.6, 3.8, -4.2), S(-4.0, 3.6, -3.7), k), S(-5.7, 2.7, 1.2), mel(48, 44, k), 0.5, 0.42), 0.5);
  }),
  P("s06p2", t("salon, mur ouest couvert de papier peint fané", "la visiteuse assise, le père debout contre le mur, devenu translucide", "son bras gauche se tend vers le mur et traverse l'épaule du père comme de l'air ; il devient fantôme, halo bleuté, sans ombre", "plan serré latéral qui se rapproche de l'épaule", "bleu spectral sur le père, ambre sur la femme", "flash doux, halo bleuté, vignette", "silence net, puis souffle spectral qui monte"), 5, 5, (c) => {
    const ev = evOf(c);
    const k = lisse(c.p);
    return I(c, viser(mel3(S(-4.0, 4.8, -5.0), S(-5.2, 4.4, -4.6), k), S(mel(-6.4, -7.0, k), 2.7, 2.25), mel(48, 40, k), 0.5, 0.42), 0.45, { fx: { vignette: 0.45, flash: ["#CFEFFF", flash(c.T, ev.ghostP0 + 0.1, 0.4, 0.05, 0.5)] } });
  }),
  P("s06p3", t("mur ouest : le papier peint fané redevient neuf, jaune à fleurs rouges ; photos de famille accrochées", "la main de la visiteuse caresse le papier peint ; le père, translucide, juste derrière", "le salon d'avant se superpose : couleurs chaudes, la main caresse les fleurs du papier peint", "gros plan de la main sur le mur, travelling doux", "or chaud qui monte sur le mur", "surimpression chaude, flash doux", "nappe tendre qui s'ouvre, carillon"), 5, 9, (c) => {
    const ev = evOf(c);
    const k = lisse(c.p);
    return I(c, viser(mel3(S(-6.0, 4.5, -3.4), S(-6.2, 3.9, -2.2), k), S(-7.4, 2.5, 2.25), mel(38, 32, k), 0.5, 0.42), 0.4, { fx: { vignette: 0.4, flash: ["#FFE2A0", flash(c.T, ev.avant0 + 0.15, 0.5, 0.05, 0.6)] } });
  }),
  P("s06p4", t("salon d'avant, chaud et meublé", "Inès (sweat orange), devenue translucide, visage de face", "elle comprend : ses yeux s'écarquillent, ses traits tremblent ; sa silhouette est un halo bleuté", "gros plan de face, poussée lente", "halo bleu spectral sur fond doré", "halo bleuté, vignette", "nappe tendre, souffle spectral"), 5, 13, (c) => {
    return I(c, faceA(c, "ines", [3.5, 3.0], 2.4, 0.15, 36, 2.3, 0.4), 0.45);
  }),
  P("s06p5", t("salon d'avant, au pied de la table", "les mains d'Inès, translucides, devant elle", "elle regarde ses mains traversées par la lumière : c'étaient eux, les fantômes", "gros plan sur les mains, léger recul", "bleu spectral, fond doré", "halo bleuté", "nappe tendre"), 5, 20, (c) => {
    const k = lisse(c.p);
    return I(c, viser(rel(c, "ines", [mel(0.4, 0.2, k), 2.15, mel(2.4, 2.9, k)]), rel(c, "ines", [0, 1.3, 0.8]), mel(40, 44, k), 0.5, 0.4), 0.45);
  }),
  P("s06p6", t("salon d'avant, la pièce entière en or ; photos de famille, tapis, rideaux, feu dans la cheminée", "le père et Inès translucides, la visiteuse à la table", "les fantômes de sa maison : père et fille, bleutés, au milieu de la vraie famille de la visiteuse en photos", "plan large qui glisse du père à Inès", "or chaud, rais de la fenêtre, feu", "surimpression, particules bleues, vignette", "nappe tendre, souffle spectral"), 5, 22, (c) => {
    const k = lisse(c.p);
    return I(c, viser(mel3(S(2.4, 4.8, -4.0), S(0.6, 4.6, -3.4), k), mel3(S(-6.4, 2.2, 2.6), S(-5.6, 2.3, 3.0), k), mel(64, 60, k), 0.5, 0.42), 0.35);
  }),
  P("s06p7", t("salon d'avant, table au premier plan, porte ouverte sur la nuit au fond", "la visiteuse seule à la table, de face ; derrière elle, debout, le père et Inès translucides", "elle reste là, apaisée, chez elle ; la famille fantôme se tient derrière elle, immobile", "plan large de face qui recule lentement", "or chaud devant, bleu spectral derrière", "halo bleuté, vignette", "nappe tendre, silence habité"), 5, 27, (c) => {
    const k = lisse(c.p);
    return I(c, viser(mel3(S(-5.0, 4.6, -5.0), S(-5.6, 4.9, -5.2), k), S(-5.8, 2.5, 3.0), mel(60, 64, k), 0.5, 0.46), 0.4);
  }),
  P("s06p8", t("salon d'avant, la table, la chaise du père", "la visiteuse, seule à la table, et la famille translucide derrière elle", "dernière image : elle est chez elle, nous ne sommes plus que des ombres bleutées", "poussée lente puis fondu au noir", "or chaud, halos bleus", "fondu au noir sur la dernière parole", "nappe tendre, silence final"), 5, 33, (c) => {
    const d = D(c);
    const k = lisse(c.p);
    return I(c, viser(mel3(S(-5.6, 4.6, -5.0), S(-5.8, 4.0, -3.4), k), S(-5.9, 2.6, 3.2), mel(58, 46, k), 0.5, 0.44), 0.4, { fx: { vignette: 0.4, noir: NOIR(c, d) } });
  }),
];
void trav;
void PERRON;
void faceA;
