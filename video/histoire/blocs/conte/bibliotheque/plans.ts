/**
 * « Dans cette bibliothèque, chaque livre te vole un mot » — mise en scène plan par plan (récit : histoires/recits/bibliotheque-mots.json). Chaque plan démarre sur un mot [scène (0-based), mot].
 * Lieu : une grande bibliothèque ancienne (porte au sud, z = +44 ; lutrin au fond, vers z = -63 ; la caméra regarde le plus souvent vers le nord). Souvenirs dorés : la chambre (x = 300).
 * Images-clés : le livre qui s'ouvre seul et le titre (s01p1), la grue sur la nef (s01p2), les trois panneaux (s02p1-3), la page qui s'envole (s04p2), « P'TIT LOUP » qui se défait (s04p3-4),
 * « À LA SOUPE, LES PIRATES ! » (s05p2-3), « COURAGE » → « COUR… » → « C… » (s05p5-7), le lutrin sous la verrière (s06p2), les lignes qui tremblent (s06p5), maman qui écrit (s07p1-4),
 * la dernière page écrite mot à mot (s08p2), les livres qui s'ouvrent et les lettres d'or qui dessinent sa silhouette (s09p2-4), la grue finale (s09p6).
 * Les visages et les textes restent au-dessus de la bande du sous-titre (écran à y ≈ 73 %) : sy ≤ 0,62.
 */
import type { PlanGen } from "../../types";
import { D, P, entre, lisse, mel, mel3, orb, secousse, viser, type Cam, type V3 } from "../cam";
import type { EtatConte } from "../lib";
import { FOND_SOUVENIR, fondBiblio } from "./Decor";
import { AU_LUTRIN, E_MOI, FINAL, LIVRE_RAYON, RY1, RY2, RY3, SPOT1, SPOT2, SPOT3, dore, pageVol, pages, sombre, type Ev } from "./histoire";
import { GRAND_LIVRE, LIVRE_ACCROCHE, LIVRE_LUTRIN, N_PUPITRE, PANNEAUX, ch } from "./monde";
import { acteurAff } from "./persos";

const evD = (c: { data: unknown }) => (c.data as { ev: Ev }).ev;
const finV = (c: { data: unknown }) => (c.data as { fin: number }).fin;
type C = { T: number; p: number; t: number; d: number; data: unknown };

/** Acteur tel qu'il est dessiné. */
const A = (c: C, id: string) => acteurAff(D(c as never), id, c.T);
/** Point dans le repère d'un personnage posé en `p`, lacet `ry`, échelle `e` (+z devant lui, +x à sa gauche). */
const loc = (p: V3, ry: number, e: number, v: V3): V3 => [p[0] + (v[0] * Math.cos(ry) + v[2] * Math.sin(ry)) * e, p[1] + v[1] * e, p[2] + (-v[0] * Math.sin(ry) + v[2] * Math.cos(ry)) * e];
const fA = (c: C, id: string, v: V3): V3 => {
  const a = A(c, id);
  return a ? loc(a.p, a.ry, a.echelle, v) : v;
};
const hT = (c: C, id: string) => 0.95 + (A(c, id)?.pose.y ?? 0) + 1.4;
const tete = (c: C, id: string, dh = 0): V3 => fA(c, id, [0, hT(c, id) + dh, 0]);
const m3 = (a: V3, b: V3, k: number) => mel3(a, b, k);
const pt = (x: number, y: number, z: number): V3 => [x, y, z];
const sm = (T: number, a: number, b: number) => lisse(entre(T, a, b));
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** Centre de la page de droite du grand livre du lutrin. */
const PAGE_D: V3 = [LIVRE_LUTRIN[0] + GRAND_LIVRE.w / 4, LIVRE_LUTRIN[1], LIVRE_LUTRIN[2]];
const surPage = (d: number): V3 => [PAGE_D[0], PAGE_D[1] + N_PUPITRE[1] * d, PAGE_D[2] + N_PUPITRE[2] * d];

function etat(c: C, cam: Cam, vignette = 0.34, extra: { eclat?: [string, number]; flash?: [string, number] } = {}): EtatConte {
  const ev = evD(c);
  const T = c.T;
  const fx: EtatConte["fx"] = { vignette };
  const souvenir = cam.pos[0] > 150;
  const s = souvenir ? 0 : sombre(T, ev);
  const d = souvenir ? 0 : dore(T, ev);
  if (souvenir) {
    fx.teinte = ["#FFC060", 0.4];
    fx.vignette = Math.max(vignette, 0.6);
  } else if (s > 0.04) {
    fx.teinte = ["#3A58C8", 0.22 * s];
    fx.vignette = vignette + 0.2 * s;
  } else if (d > 0.04) fx.teinte = ["#FFC070", 0.18 * d];
  else fx.teinte = ["#FFB060", 0.07];
  if (extra.flash) fx.flash = extra.flash;
  else if (extra.eclat) {
    const k = extra.eclat[1] * (1 - sm(c.t, 0, 0.4));
    if (k > 0.01) fx.flash = [extra.eclat[0], k];
  }
  const fin = finV(c);
  if (T > fin - 0.9) fx.noir = lisse(entre(T, fin - 0.9, fin - 0.05));
  if (souvenir) return { cam, brouillard: [FOND_SOUVENIR, 18, 70], ciel: FOND_SOUVENIR, fx };
  const fond = fondBiblio(T, ev);
  return { cam, brouillard: [fond, mel(62, 30, s), mel(220, 115, s) + 50 * d], ciel: fond, fx };
}
const t = (decor: string, persos: string, action: string, camera = "", extra = "") => `Décor : ${decor} | Personnages : ${persos} | Action : ${action}${camera ? ` | Caméra : ${camera}` : ""}${extra ? ` | ${extra}` : ""}`;

const BIB = "grande bibliothèque ancienne : nef au tapis rouge sombre, rayonnages jusqu'au plafond, galerie à balustrade de laiton, lampes vertes, nappes de lumière dorée des hautes fenêtres";
const ALC = "une alcôve entre deux rayonnages de la bibliothèque, livres aux reliures ambre, vert bouteille et brun";
const FOND = "le fond de la bibliothèque : estrade ronde, lutrin sous la grande verrière, étagères en arc de cercle";
const CHAMBRE = "souvenir doré : la chambre d'enfant, petit lit, lampe de chevet, fenêtre de nuit";
const MOI = "le narrateur (garçon d'environ douze ans, pull moutarde, sacoche)";
const BIBLIO = "la bibliothécaire (âgée, chignon, lunettes rondes, gilet vert, lanterne)";
const MAMAN = "maman (silhouette lumineuse et dorée)";
const s1 = (p: V3, v: V3) => loc(p, RY1, E_MOI, v);
const s2 = (p: V3, v: V3) => loc(p, RY2, E_MOI, v);
const s3 = (p: V3, v: V3) => loc(p, RY3, E_MOI, v);

export const PLANS: PlanGen[] = [
  // ============ SCÈNE 1 — l'accroche : un livre s'ouvre seul, un mot s'échappe et s'éteint ; puis la bibliothèque
  P("s01p1", t("table de lecture de la bibliothèque, lampe verte", "aucun", "un livre s'ouvre tout seul, une page se détache, un mot lumineux s'échappe et s'éteint ; titre à l'écran", "gros plan, poussée lente", "Texte lisible : CHAQUE LIVRE TE VOLE UN MOT"), 0, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-3.5, 3.05, 10.5), pt(-3.9, 2.8, 9.7), k), pt(LIVRE_ACCROCHE[0], LIVRE_ACCROCHE[1] + 0.4, LIVRE_ACCROCHE[2]), 36, 0.5, 0.6), 0.4);
  }),
  P("s01p2", t(BIB, MOI + ", minuscule, qui entre par la grande porte", "« un mot que quelqu'un que tu aimes t'a appris » : la nef se révèle", "grue montante, fov large"), 0, 13, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(0.9, 3.8, 43.0), pt(0.9, 6.8, 43.0), k), tete(c, "moi"), 58, 0.5, 0.56), 0.3);
  }),

  // ============ SCÈNE 2 — les règles : trois panneaux, les lecteurs
  P("s02p1", t(BIB + ", entrée", "un lecteur immobile près du panneau", "« Ici, on chuchote. » : le panneau", "plan fixe, légère poussée", "Texte lisible : CHUCHOTEZ"), 1, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-4.3, 3.2, 40.4), pt(-4.6, 3.3, 39.6), k), PANNEAUX.chuchotez.p, 44, 0.5, 0.36), 0.32);
  }),
  P("s02p2", t(BIB + ", entrée", "un lecteur, mains dans les poches", "« On ne court pas. » : le deuxième panneau", "plan fixe, légère poussée", "Texte lisible : NE COUREZ PAS"), 1, 3, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(4.4, 3.2, 35.9), pt(4.7, 3.3, 35.2), k), PANNEAUX.courez.p, 44, 0.5, 0.36), 0.32);
  }),
  P("s02p3", t(BIB + ", portique de l'entrée", MOI + " de dos, sur le tapis", "« Et surtout, on n'ouvre rien au hasard. » : le grand panneau suspendu", "contre-plongée légère, poussée", "Texte lisible : N'OUVREZ RIEN AU HASARD"), 1, 7, (c) => {
    const k = lisse(c.p);
    const bz = A(c, "moi")?.p[2] ?? 27;
    return etat(c, viser(pt(0.5, 3.4, bz + mel(8.6, 7.6, k)), PANNEAUX.hasard.p, 50, 0.5, 0.2), 0.32);
  }),
  P("s02p4", t(BIB + ", la nef et ses tables", "deux lecteurs qui avancent, mains dans les poches", "« Les lecteurs avancent, les mains dans les poches » : ils marchent sans rien toucher", "travelling arrière, de face"), 1, 14, (c) => {
    const a1 = A(c, "l1");
    const a2 = A(c, "l2");
    const mz = ((a1?.p[2] ?? 11) + (a2?.p[2] ?? 9.5)) / 2;
    return etat(c, viser(pt(0.2, 2.25, mz - mel(10.6, 9.9, c.p)), pt(0.0, 2.4, mz), 40, 0.5, 0.42), 0.34);
  }),
  P("s02p5", t(BIB, "un lecteur âgé, cheveux gris, qui lève des yeux terrifiés", "« terrifiés » : son regard file vers les rayonnages", "gros plan, face"), 1, 21, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(fA(c, "l2", [-0.45, 2.55, mel(6.7, 6.2, k)]), tete(c, "l2"), 32, 0.5, 0.4), 0.42);
  }),
  P("s02p6", t(BIB + ", rayonnages et galerie vus d'en bas", "aucun", "« par les étagères » : les rayonnages écrasants", "contre-plongée brève, avancée"), 1, 24, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-2.0, 1.6, -1.0), pt(-2.4, 1.8, -2.6), k), pt(-12.5, 9.5, -13), 56, 0.5, 0.45), 0.4);
  }),

  // ============ SCÈNE 3 — « je cherche un seul livre » : le souvenir de maman, l'étagère sans titres
  P("s03p1", t(BIB + ", sous le portique", MOI, "« Moi, je cherche un seul livre. » : son visage décidé", "gros plan de face, poussée"), 2, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(fA(c, "moi", [0.45, 2.5, mel(5.0, 4.4, k)]), tete(c, "moi"), 32, 0.5, 0.4), 0.36);
  }),
  P("s03p2", t(BIB + ", la nef", MOI + " qui remonte le tapis d'un pas décidé", "il s'enfonce entre les rayonnages", "travelling arrière de trois quarts face"), 2, 3, (c) => {
    const bz = A(c, "moi")?.p[2] ?? 15;
    return etat(c, viser(pt(3.0, 2.3, bz - mel(6.2, 5.6, c.p)), tete(c, "moi"), 40, 0.5, 0.42), 0.32);
  }),
  P("s03p3", t(CHAMBRE, MAMAN + " au chevet, le livre ouvert ; l'enfant calé sur ses oreillers", "« Celui que maman me lisait » : elle lit, il écoute", "plan large, poussée lente", "Lumière : souvenir doré"), 2, 7, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(ch(2.5, 3.7, 3.0), ch(2.2, 3.55, 2.3), k), ch(-0.95, 2.1, -3.9), 46, 0.5, 0.45), 0.6, { eclat: ["#FFE9B8", 0.75] });
  }),
  P("s03p4", t(CHAMBRE, MAMAN + ", le visage tourné vers l'enfant", "« quand j'étais petit. » : elle lève les yeux du livre et lui sourit", "gros plan 3/4", "Lumière : souvenir doré"), 2, 14, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(plus(tete(c, "mere"), m3(pt(4.0, 0.3, 4.5), pt(3.6, 0.25, 4.1), k)), tete(c, "mere"), 30, 0.5, 0.4), 0.6);
  }),
  P("s03p5", t(ALC, MOI + " de profil, le doigt levé vers les dos des livres", "« Je ne connais pas le titre. » : il cherche parmi des reliures sans titre", "plan moyen de profil, léger travelling"), 2, 17, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-4.6, 2.5, -11.9), pt(-5.4, 2.5, -12.3), k), pt(-12.6, 2.3, -13.6), 40, 0.5, 0.45), 0.36, { eclat: ["#FFE9B8", 0.6] });
  }),
  P("s03p6", t(ALC, "la main de " + MOI, "« Alors j'ouvre. » : il tire un livre du rayon", "gros plan de profil : le visage, le bras tendu, le livre"), 2, 23, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-7.2, 2.1, -13.2), pt(-7.6, 2.1, -13.3), k), pt(-12.7, 1.95, -13.62), 36, 0.5, 0.42), 0.38);
  }),

  // ============ SCÈNE 4 — premier livre : la page s'envole, « P'TIT LOUP » se défait
  P("s04p1", t(ALC, MOI + ", vu d'en haut, le livre dans les mains", "« Premier livre. » : il l'ouvre, les pages s'éclairent", "plongée de face sur le livre"), 3, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(s1(SPOT1, [mel(0.7, 0.4, k), mel(4.1, 3.9, k), mel(3.5, 3.2, k)]), s1(SPOT1, [0, 1.95, 0.5]), 44, 0.5, 0.48), 0.38);
  }),
  P("s04p2", t(ALC, MOI + " de face, le livre ouvert", "« Une page se détache… et s'envole. » : la page quitte le livre et monte vers la lumière", "plan moyen puis panoramique vertical qui suit la page"), 3, 2, (c) => {
    const ev = evD(c);
    const q = pages(ev)[1];
    const pv = pageVol(Math.max(0, c.T - q.t), q.de, q.vers, q.g);
    const k = sm(c.T, ev.detache + 0.35, ev.senvole + 0.7);
    const cible = m3(s1(SPOT1, [0, 2.3, 0]), pv ? pv.p : q.vers, k * 0.92);
    return etat(c, viser(s1(SPOT1, [0.7, 2.4, 5.6]), cible, 40, 0.5, 0.42), 0.36);
  }),
  P("s04p3", t(ALC, MOI + " de face", "« Et un surnom disparaît. » : les lettres lumineuses sortent de sa poitrine et montent", "plan rapproché poitrine, poussée lente", "Texte lisible : P'TIT LOUP"), 3, 8, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(s1(SPOT1, [-0.5, 2.3, mel(5.3, 4.8, k)]), s1(SPOT1, [0, 2.2, 0]), 36, 0.5, 0.52), 0.38);
  }),
  P("s04p4", t(ALC, MOI + " qui lève les yeux vers le mot", "« Celui que maman me donnait. » : les lettres se défont une à une et s'éteignent", "gros plan 3/4", "Texte : P'TIT LOUP qui s'efface"), 3, 12, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(s1(SPOT1, [1.0, 2.5, mel(5.2, 4.7, k)]), s1(SPOT1, [0, 2.3, 0]), 32, 0.5, 0.48), 0.42);
  }),
  P("s04p5", t(ALC, MOI + ", la main à la tempe", "« Je sais qu'il existait. » : il cherche le mot, il ne vient plus", "gros plan de profil 3/4, poussée"), 3, 17, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(s1(SPOT1, [mel(2.5, 2.2, k), 2.5, mel(4.8, 4.4, k)]), tete(c, "moi", -0.05), 30, 0.5, 0.42), 0.44);
  }),
  P("s04p6", t(ALC + ", vue de la nef", MOI + " tout petit entre les rayonnages", "« Je ne l'entends plus. » : il reste seul, le livre refermé", "recul et montée"), 3, 21, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-6.6, 2.6, -10.8), pt(-2.2, 4.4, -8.4), k), tete(c, "moi"), mel(44, 50, k), 0.5, mel(0.5, 0.6, k)), 0.4);
  }),

  // ============ SCÈNE 5 — deuxième et troisième livres : tout s'accélère et s'assombrit
  P("s05p1", t(ALC + ", plus sombre", MOI + " de face, un livre vert", "« Deuxième livre » : il l'ouvre, une page s'envole aussitôt", "plan moyen"), 4, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(s2(SPOT2, [-0.6, 2.4, mel(5.4, 5.0, k)]), s2(SPOT2, [0, 2.15, 0]), 38, 0.5, 0.5), 0.4);
  }),
  P("s05p2", t(ALC + ", plus sombre", MOI, "« j'oublie l'expression qu'elle criait » : les mots sortent de sa poitrine", "plan rapproché, poussée", "Texte lisible : À LA SOUPE, LES PIRATES !"), 4, 3, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(s2(SPOT2, [0.6, 2.3, mel(5.0, 4.5, k)]), s2(SPOT2, [0, 2.2, 0]), 36, 0.5, 0.54), 0.42);
  }),
  P("s05p3", t(ALC + ", plus sombre", MOI + ", le visage défait", "« à table, en famille. » : les lettres se brisent et s'éteignent", "gros plan 3/4", "Texte qui s'efface"), 4, 7, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(s2(SPOT2, [-0.9, 2.5, mel(5.2, 4.7, k)]), s2(SPOT2, [0, 2.3, 0]), 32, 0.5, 0.52), 0.46);
  }),
  P("s05p4", t(ALC + ", sombre et froide", MOI + ", un troisième livre", "« Troisième » : il ouvre encore, la page s'arrache", "plan moyen depuis la nef, avancée"), 4, 11, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-4.8, 2.4, -26.2), pt(-5.6, 2.3, -26.6), k), pt(SPOT3[0], 1.9, SPOT3[2]), 42, 0.5, 0.5), 0.46);
  }),
  P("s05p5", t(ALC + ", sombre et froide", MOI, "« le mot qu'elle répétait tout le temps. » : le mot sort de sa poitrine", "plan rapproché, poussée", "Texte lisible : COURAGE"), 4, 13, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(s3(SPOT3, [0.5, 2.3, mel(4.9, 4.4, k)]), s3(SPOT3, [0, 2.2, 0]), 36, 0.5, 0.54), 0.46);
  }),
  P("s05p6", t(ALC + ", sombre et froide", MOI + ", les yeux levés", "« Il commençait par… » : les lettres s'effacent par la fin", "gros plan, poussée", "Texte lisible : COUR… puis C…"), 4, 20, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(s3(SPOT3, [-0.5, 2.45, mel(5.2, 4.6, k)]), s3(SPOT3, [0, 2.3, 0]), 32, 0.5, 0.52), 0.5);
  }),
  P("s05p7", t(ALC + ", sombre et froide", MOI + ", le regard perdu", "« je ne sais plus. » : le mot a disparu", "très gros plan"), 4, 23, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(s3(SPOT3, [0.35, 2.5, mel(5.2, 4.8, k)]), tete(c, "moi", 0.02), 28, 0.5, 0.42), 0.54);
  }),
  P("s05p8", t(ALC + ", sombre et froide, vue de haut", MOI + " qui recule, le livre serré contre lui", "« J'ai peur. » : il recule entre les rayonnages", "plongée, caméra qui tremble"), 4, 27, (c) => {
    const k = lisse(c.p);
    const a = A(c, "moi");
    const cible: V3 = a ? [a.p[0], 1.5, a.p[2]] : pt(SPOT3[0], 1.5, SPOT3[2]);
    return etat(c, viser(plus(m3(pt(-8.4, 5.4, -24.6), pt(-8.0, 5.9, -24.2), k), secousse(c.T, 0.05)), cible, 46, 0.5, 0.5), 0.54);
  }),
  P("s05p9", t(BIB + ", la nef sombre ; au fond, la verrière et sa nappe de lumière", MOI + " de dos", "« Mais je continue. » : il marche vers la lumière du fond", "plan de dos, suivi"), 4, 29, (c) => {
    const bz = A(c, "moi")?.p[2] ?? -46;
    return etat(c, viser(pt(0.75, 2.2, bz + 7.6), pt(0, 3.0, -63), 42, 0.5, 0.5), 0.5);
  }),

  // ============ SCÈNE 6 — tout au fond : l'ouvrage sans titre, les lignes qui tremblent, la bibliothécaire
  P("s06p1", t(FOND, "aucun", "« Tout au fond » : le lutrin apparaît sous la verrière", "travelling avant en légère descente"), 5, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(0, 7.0, -40), pt(0, 5.8, -44.5), k), pt(0, 2.8, -63), 46, 0.5, 0.63), 0.4);
  }),
  P("s06p2", t(FOND, "aucun", "« un ouvrage ancien, sans titre. » : le vieux livre fermé, coins de laiton, dans la nappe de lumière", "arc lent autour du lutrin"), 5, 3, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(3.0, 3.6, -58.2), pt(1.5, 3.3, -59.3), k), LIVRE_LUTRIN, 36, 0.5, 0.46), 0.38);
  }),
  P("s06p3", t(FOND, MOI + " par-dessus l'épaule", "« Je l'ouvre. » : il ouvre le grand livre, la lumière monte", "plongée par-dessus l'épaule"), 5, 8, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(1.3, 4.2, -59.3), pt(1.1, 4.0, -59.6), k), pt(0, 2.1, -62.9), 40, 0.5, 0.5), 0.38);
  }),
  P("s06p4", t(FOND, MOI + " de trois quarts face, éclairé par la page", "« Cette fois, rien ne s'efface. » : il retient son souffle, puis s'étonne", "gros plan de trois quarts, poussée lente"), 5, 10, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(3.4, 2.4, -64.5), pt(3.1, 2.38, -64.2), k), tete(c, "moi"), 34, 0.44, 0.4), 0.4);
  }),
  P("s06p5", t("la page du grand livre, plein cadre", "aucun", "« Mais les lignes tremblent » : l'écriture ondule, illisible", "insert perpendiculaire à la page"), 5, 15, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(surPage(mel(4.5, 4.2, k)), PAGE_D, 36, 0.5, 0.45), 0.4);
  }),
  P("s06p6", t(FOND, MOI + ", les yeux plissés", "« impossibles à lire. » : il se penche, n'y arrive pas", "très gros plan"), 5, 19, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-4.1, 2.5, -63.7), pt(-3.8, 2.5, -63.5), k), tete(c, "moi"), 30, 0.63, 0.42), 0.46);
  }),
  P("s06p7", t(FOND, MOI + " au lutrin ; " + BIBLIO + " qui arrive", "« La bibliothécaire s'approche » : sa lanterne éclaire le lutrin", "plan large latéral, léger travelling"), 5, 22, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-4.7, 2.6, -58.2), pt(-4.3, 2.6, -58.6), k), pt(2.9, 2.3, -61.6), 56, 0.5, 0.45), 0.38);
  }),
  P("s06p8", t(FOND, BIBLIO, "« Ce livre ne contient pas une histoire. » : elle parle doucement, grave", "gros plan 3/4"), 5, 26, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(fA(c, "biblio", [0.3, 2.55, mel(6.0, 5.5, k)]), tete(c, "biblio"), 32, 0.5, 0.4), 0.42);
  }),
  P("s06p9", t(FOND, MOI + ", par-dessus l'épaule de " + BIBLIO, "« Il contient toutes les phrases » : il l'écoute, tourné vers elle", "amorce épaule, poussée"), 5, 34, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(7.2, 3.0, -62.3), pt(6.8, 2.95, -62.2), k), tete(c, "moi"), 38, 0.5, 0.4), 0.4);
  }),
  P("s06p10", t(FOND, MOI + ", bouleversé", "« que ta mère t'a racontées. » : il comprend ce qu'il tient", "gros plan, poussée"), 5, 40, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(3.7, 2.85, -63.7), pt(3.4, 2.8, -63.5), k), tete(c, "moi"), 30, 0.5, 0.4), 0.44);
  }),

  // ============ SCÈNE 7 — le souvenir : maman écrit le livre, la nuit, pendant que l'enfant dort
  P("s07p1", t(CHAMBRE + ", la nuit, une bougie", MAMAN + " à son bureau, la plume à la main ; l'enfant endormi dans son lit", "« C'est elle qui l'a écrit » : elle écrit à la lueur de la bougie", "plan large, poussée lente", "Lumière : souvenir doré"), 6, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(ch(1.2, 3.6, 7.8), ch(1.0, 3.4, 7.1), k), ch(-0.6, 2.45, 0.6), 42, 0.5, 0.45), 0.62, { eclat: ["#FFE9B8", 0.75] });
  }),
  P("s07p2", t(CHAMBRE + ", le bureau", "la main de " + MAMAN, "« quand tu étais enfant. » : la plume court sur la page", "gros plan sur la main et le livre", "Lumière : souvenir doré"), 6, 6, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(ch(0.9, 3.2, 4.6), ch(0.6, 3.1, 4.3), k), ch(-0.9, 1.95, 2.15), 30, 0.5, 0.5), 0.62);
  }),
  P("s07p3", t(CHAMBRE, MAMAN + ", qui relève la tête vers le lit", "« Pour que tu retrouves ses histoires » : elle regarde son enfant dormir", "gros plan", "Lumière : souvenir doré"), 6, 10, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(plus(tete(c, "mere"), m3(pt(2.0, 0.3, 5.5), pt(1.8, 0.25, 5.0), k)), tete(c, "mere"), 30, 0.5, 0.4), 0.62);
  }),
  P("s07p4", t(CHAMBRE, MAMAN + " qui s'efface en poussière d'or ; l'enfant endormi", "« même quand elle ne serait plus là. » : sa silhouette se dissout", "plan large, recul lent", "Lumière : souvenir doré"), 6, 16, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(ch(-3.0, 3.1, 5.6), ch(-3.4, 3.3, 6.4), k), ch(-0.3, 2.3, -0.8), 40, 0.5, 0.45), 0.62);
  }),
  P("s07p5", t(FOND, "les mains de " + MOI + " sur le grand livre", "« Mes mains tremblent. »", "gros plan latéral"), 6, 24, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-3.0, 2.6, -62.0), pt(-2.7, 2.55, -62.05), k), pt(0.0, 1.7, -62.25), 40, 0.5, 0.5), 0.42, { eclat: ["#FFE9B8", 0.6] });
  }),
  P("s07p6", t(FOND, MOI + " par-dessus l'épaule", "« Je tourne jusqu'à la dernière page. » : les pages tournent une à une", "plongée, poussée"), 6, 27, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-1.3, 4.3, -59.9), pt(-0.6, 4.7, -60.5), k), pt(0.2, 2.1, -62.9), 38, 0.5, 0.5), 0.4);
  }),

  // ============ SCÈNE 8 — la dernière page : l'écriture de maman
  P("s08p1", t(FOND, MOI + ", le visage éclairé par la page", "« Son écriture » : il la reconnaît", "gros plan de trois quarts"), 7, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-4.2, 2.45, -64.0), pt(-3.9, 2.45, -63.8), k), tete(c, "moi"), 30, 0.64, 0.4), 0.42);
  }),
  P("s08p2", t("la dernière page du grand livre, plein cadre", "aucun", "les mots de maman s'écrivent un à un, calés sur la voix", "insert perpendiculaire à la page, poussée très lente", "Texte lisible : Si tu as oublié ma voix, regarde autour de toi. Tu as grandi dans toutes les histoires que je t'ai racontées."), 7, 2, (c) => {
    const k = c.p;
    return etat(c, viser(surPage(mel(4.0, 3.82, k)), PAGE_D, 36, 0.5, 0.44), 0.36);
  }),

  // ============ SCÈNE 9 — le final : les livres s'ouvrent, les mots reviennent, les histoires prennent vie
  P("s09p1", t(FOND + ", lumière dorée", MOI + ", retourné vers la nef, qui lève les yeux", "« Alors je comprends. »", "gros plan de face, poussée"), 8, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-0.7, 2.7, -56.3), pt(-0.5, 2.75, -56.8), k), tete(c, "moi"), 30, 0.5, 0.42), 0.36);
  }),
  P("s09p2", t(FOND + ", lumière dorée", MOI + " au centre ; " + BIBLIO + " en retrait", "« Ces mots, je ne les avais pas perdus. » : tout autour, les livres quittent les rayons et s'ouvrent ; les trois mots reviennent en lettres d'or", "plan large, montée", "Texte lisible : P'TIT LOUP / À LA SOUPE, LES PIRATES ! / COURAGE"), 8, 3, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(0, 3.0, -51.5), pt(0, 4.6, -49.8), k), pt(0, 3.7, -62.5), 54, 0.5, 0.5), 0.3);
  }),
  P("s09p3", t(FOND + ", lumière dorée", MOI + " en pied", "« Ils m'avaient construit. » : les lettres d'or viennent dessiner sa silhouette", "plan en pied, poussée"), 8, 11, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(0.4, 2.5, -53.4), pt(0.2, 2.5, -54.0), k), pt(FINAL[0], 2.2, FINAL[2]), 36, 0.5, 0.5), 0.3);
  }),
  P("s09p4", t(FOND + ", lumière dorée", MOI + " entouré des histoires : dragon, bateau de pirates, loup, étoiles", "« Je suis fait de toutes ses histoires. » : les silhouettes de lumière tournent autour de lui", "arc ample"), 8, 14, (c) => {
    const k = lisse(c.p);
    return etat(c, orb(pt(FINAL[0], 3.6, FINAL[2]), [12.2, 13.4], [0.42, -0.34], [3.2, 4.4], k, 50, 0.5), 0.28);
  }),
  P("s09p5", t(FOND + ", lumière dorée", MOI + " qui sourit, le livre serré contre lui", "« Et toi, quel mot d'une personne que tu aimes » : il nous regarde", "gros plan de face, poussée lente"), 8, 20, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(0.6, 2.65, -56.3), pt(0.4, 2.65, -56.8), k), tete(c, "moi"), 30, 0.5, 0.4), 0.34);
  }),
  P("s09p6", t(BIB + " tout entière, dorée, livres ouverts et histoires de lumière", MOI + " au centre, tout petit", "« ne voudrais-tu jamais oublier ? » : la bibliothèque s'éloigne, chaude et vivante", "grue arrière montante, fondu au noir"), 8, 30, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(0, 3.6, -51), pt(0, 10.2, -38.5), k), tete(c, "moi"), 52, 0.5, mel(0.5, 0.6, k)), 0.3);
  }),
];
void [AU_LUTRIN, RY2, RY3, SPOT2];
