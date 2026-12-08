/**
 * « Règle n°5 » — mise en scène plan par plan (récit : histoires/recits/regle-enchante.json). Chaque plan démarre sur un mot [scène, mot].
 * Lieu unique : la place pavée d'une petite ville pastel, un matin lumineux (nord = -z : la mairie et sa tour à horloge ; ouest : la boulangerie ; est : le banc de maman ; sud : la rue par où Hugo rentre).
 * Images-clés : le panneau de la règle (s01p1), la ronde des poignées de main (s01, s02), Gilbert et Odile, le facteur, le maire et sa femme (s02), le retour de Hugo avec sa valise (s03),
 * le souvenir du vélo (s03p7-8), le cri au milieu de la place puis le silence qui fige tout le monde en pleine poignée de main (s04), maman sur son banc avec son foulard (s05),
 * le souvenir de la ville qui se présente à maman (s06p3-6), « Enchanté, je m'appelle Hugo » et les lettres (s07), le montage des matins (s08), la place qui se serre la main, grue finale, mains jointes (s09).
 * Les sujets (visages, texte à lire) restent au-dessus de la bande du sous-titre (écran à y ≈ 53 %) : sy ≤ 0,42.
 */
import type { PlanGen } from "../../types";
import { D, P, entre, lisse, mel, mel3, orb, viser, type Cam, type V3 } from "../cam";
import type { EtatConte } from "../lib";
import { ambianceDe, fondDe } from "./Decor";
import { A_GILBERT, A_HUGO, BF, F_MAMAN, HUGO_G, M_GO, M_MW, STATIONS, souvenirDe } from "./histoire";
import { CENTRE, PANNEAU, SIEGE_H, SIEGE_M } from "./monde";
import { acteurAff } from "./persos";

type Ev = Record<string, number>;
const evD = (c: { data: unknown }) => (c.data as { ev: Ev }).ev;
const finV = (c: { data: unknown }) => (c.data as { fin: number }).fin;
type C = { T: number; p: number; t: number; d: number; data: unknown };
const PI = Math.PI;

/** Acteur tel qu'il est dessiné. */
const A = (c: C, id: string) => acteurAff(D(c as never), id, c.T);
/** Point dans le repère de l'acteur dessiné (+z devant lui, +x à sa gauche ; hauteurs et distances à son échelle). */
const fA = (c: C, id: string, v: V3): V3 => {
  const a = A(c, id);
  if (!a) {
    const b = id === "f_maman" ? { p: F_MAMAN, ry: 0 } : null;
    if (!b) return v;
    return [b.p[0] + v[0] * Math.cos(b.ry) + v[2] * Math.sin(b.ry), b.p[1] + v[1], b.p[2] - v[0] * Math.sin(b.ry) + v[2] * Math.cos(b.ry)];
  }
  const e = a.echelle;
  return [a.p[0] + (v[0] * Math.cos(a.ry) + v[2] * Math.sin(a.ry)) * e, a.p[1] + v[1] * e, a.p[2] + (-v[0] * Math.sin(a.ry) + v[2] * Math.cos(a.ry)) * e];
};
/** Hauteur de la tête (repère local) selon la pose (assis : plus bas). */
const hT = (c: C, id: string) => 0.95 + (A(c, id)?.pose.y ?? 0) + 1.4;
const tete = (c: C, id: string, dh = 0): V3 => fA(c, id, [0, hT(c, id) + dh, 0]);
const visage = (c: C, id: string, d: number, cote = 0, dh = 0.15): V3 => fA(c, id, [cote, hT(c, id) + dh, d]);
const m3 = (a: V3, b: V3, k: number) => mel3(a, b, k);
const ST = (j: number): V3 => STATIONS[j].M;
const au = (p: V3, dx: number, dy: number, dz: number): V3 => [p[0] + dx, p[1] + dy, p[2] + dz];
const pt = (x: number, y: number, z: number): V3 => [x, y, z];
/** Caméra autour du couple de la ronde j : s = +1 extérieur, -1 intérieur ; ang = rotation autour du couple. */
const duo = (j: number, s: number, d: number, h: number, ang = 0): V3 => {
  const { M, u } = STATIONS[j];
  let nx = -u[1];
  let nz = u[0];
  if ((M[0] - CENTRE[0]) * nx + (M[2] - CENTRE[2]) * nz < 0) {
    nx = -nx;
    nz = -nz;
  }
  const a = Math.atan2(nx, nz) + ang;
  return [M[0] + s * Math.sin(a) * d, h, M[2] + s * Math.cos(a) * d];
};

function etat(c: C, cam: Cam, vignette = 0.3, extra: { brume?: [number, number]; teinte?: [string, number]; flash?: [string, number] } = {}): EtatConte {
  const ev = evD(c);
  const T = c.T;
  const amb = ambianceDe(T, ev);
  const f = fondDe(amb);
  const [n0, n1] = extra.brume ?? [160, 640];
  const fx: EtatConte["fx"] = { vignette };
  const sv = souvenirDe(T, ev);
  const gel = T >= ev.silence ? lisse(entre(T, ev.silence, ev.silence + 0.6)) * (1 - lisse(entre(T, ev.enchante7 - 0.2, ev.sourit7 + 0.5))) : 0;
  if (extra.teinte) fx.teinte = extra.teinte;
  else if (sv) fx.teinte = ["#FFC070", 0.14];
  else if (gel > 0.01) fx.teinte = ["#9AB0D6", 0.2 * gel];
  if (extra.flash) fx.flash = extra.flash;
  const fin = finV(c);
  if (T > fin - 0.9) fx.noir = lisse(entre(T, fin - 0.9, fin - 0.05));
  return { cam, brouillard: [f.brouillard, n0, n1], ciel: f.ciel, ambiance: amb, fx };
}
const t = (decor: string, persos: string, action: string, camera = "", extra = "") => `Décor : ${decor} | Personnages : ${persos} | Action : ${action}${camera ? ` | Caméra : ${camera}` : ""}${extra ? ` | ${extra}` : ""}`;

const PLACE = "place pavée en damier pastel d'une petite ville, mairie à tour d'horloge au nord, boulangerie à l'ouest, banc à l'est, maisons colorées, matin doré";
const FOULE = "douze habitants aux couleurs vives qui se serrent la main deux par deux (« Enchanté ! »)";
const BANCD = "banc de bois à l'est de la place, haie fleurie derrière";
const HUGO = "Hugo, 25 ans, veste marron, valise";
const MAMAN = "maman, cheveux gris en chignon, cardigan rose, foulard";
const GIL = "Gilbert le boulanger, toque et tablier blancs";

export const PLANS: PlanGen[] = [
  // ============ SCÈNE 1 — la règle : le panneau, puis la place où tout le monde se serre la main
  P("s01p1", t(PLACE, FOULE + " au fond", "le panneau « RÈGLE N°5 » devant la mairie, puis la place qui se révèle", "recul et montée depuis le panneau", "Lumière : matin doré"), 0, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-10.2, 3.6, 2.0), pt(-6.5, 6.2, 12.5), k), m3(PANNEAU.centre, pt(-1, 1.8, 0), k), mel(50, 54, k), 0.5, mel(0.3, 0.42, k)), 0.3);
  }),
  P("s01p2", t(PLACE, FOULE, "grue d'ouverture par la rue du sud : toute la place, les couples qui se saluent", "grue descendante dans l'axe de la rue", "Lumière : matin doré"), 0, 6, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(1, 32, 70), pt(1, 20, 56), k), pt(0, 1, 2), 40, 0.5, 0.42), 0.3);
  }),
  P("s01p3", t(PLACE, FOULE, "« chaque matin, on se présente à tout le monde » : ils marchent vers un nouveau partenaire", "travelling latéral devant les couples", "Effets : pétales"), 0, 11, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(2.5, 6.0, 13.5), pt(0, 6.0, 13.5), k), m3(pt(-5, 1.8, 3), pt(-3, 1.8, 3), k), 54, 0.5, 0.45), 0.3);
  }),
  P("s01p4", t(PLACE, "un couple d'habitants qui se serrent la main", "poignée de main, bulle « Enchanté ! »", "plan moyen de profil, léger rapprochement"), 0, 16, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(duo(3, -1, 10.5, 3.6), duo(3, -1, 9.0, 3.4), k), au(ST(3), 0, 1.9, 0), mel(40, 37, k), 0.5, 0.4), 0.34);
  }),

  // ============ SCÈNE 2 — Gilbert et Odile, le facteur et le maire, le maire et sa femme
  P("s02p1", t(PLACE + ", boulangerie", GIL + " sort de sa boutique ; Odile arrive avec son panier", "Gilbert et Odile se rejoignent devant la boulangerie", "plan moyen en plongée légère", "Lumière : matin doré"), 1, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-5.0, 4.8, -5.5), pt(-5.4, 4.6, -5.5), k), m3(pt(-14, 2.2, -5.8), au(M_GO, 0, 2.0, 0), k), mel(46, 42, k), 0.5, 0.42), 0.3);
  }),
  P("s02p3", t(PLACE + ", boulangerie", "Gilbert et Odile, devant la boulangerie", "« depuis trente ans » : le même geste, chaque matin", "plan moyen en oblique, l'enseigne en fond", "Texte lisible : BOULANGERIE"), 1, 8, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-4.5, 4.5, -8.5), pt(-5, 4.5, -8.0), k), au(M_GO, -1.5, 2.4, 0), 50, 0.5, 0.4), 0.3);
  }),
  P("s02p4", t(PLACE, GIL + " et Odile (chapeau rose, panier)", "poignée de main, bulle « Enchanté ! »", "plan moyen de profil"), 1, 13, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-5.6, 5.0, -2.6), pt(-6.2, 4.8, -3.4), k), au(M_GO, 0, 1.9, 0), mel(38, 34, k), 0.5, 0.4), 0.36);
  }),
  P("s02p5", t(PLACE, "Odile qui sourit", "« Elle sourit » : visage en gros plan", "plan serré, côté gauche d'Odile"), 1, 16, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(fA(c, "odile", [2.4, hT(c, "odile") + 0.2, 3.6]), fA(c, "odile", [2.0, hT(c, "odile") + 0.2, 3.2]), k), tete(c, "odile"), mel(36, 32, k), 0.5, 0.4), 0.38);
  }),
  P("s02p6", t(PLACE, "Odile et Gilbert", "« Odile. Ravie. » : les mains jointes, bulle « Ravie ! »", "par-dessus l'épaule d'Odile"), 1, 20, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-5.5, 4.5, -5.0), pt(-6.2, 4.2, -5.6), k), au(M_GO, -0.4, 2.0, 0), mel(38, 34, k), 0.5, 0.4), 0.34);
  }),
  P("s02p7", t(PLACE, "le facteur à vélo, sacoche jaune, qui arrive vers le maire (écharpe tricolore)", "le facteur freine devant le maire et lui tend la main", "plan moyen depuis le centre de la place"), 1, 23, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-4.0, 8.5, 6.0), pt(-2.0, 8.0, 5.0), k), m3(pt(11, 1.8, -3), pt(7.5, 2.0, -5.8), k), mel(48, 44, k), 0.5, 0.42), 0.3);
  }),
  P("s02p9", t(PLACE, "le maire et sa femme qui arrive avec un bouquet", "le maire s'incline pour saluer sa propre femme ; poignée de main, bulle « Enchantée ! »", "plan moyen en plongée, léger rapprochement"), 1, 28, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(8.8, 6.0, 5.0), pt(8.0, 5.6, 4.0), k), au(M_MW, 0.4, 1.9, 0), mel(42, 38, k), 0.5, 0.4), 0.34);
  }),

  // ============ SCÈNE 3 — mon retour : Hugo, la lettre de maman, la main de Gilbert, le souvenir du vélo
  P("s03p1", t(PLACE + ", rue du sud", HUGO + " rentre par la rue du sud avec sa valise", "Hugo avance vers la place, vu de dos", "suivi aérien, légère montée"), 2, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(2.8, 4.5, 30.0), pt(3.6, 4.0, 22.0), k), tete(c, "hugo", -0.4), 50, 0.5, 0.4), 0.3);
  }),
  P("s03p2", t(PLACE, HUGO, "« après un an d'absence » : le visage fatigué de Hugo qui avance", "plan serré de face, léger recul", "Lumière : contre-jour doré"), 2, 3, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(visage(c, "hugo", 6.4, 0.3), visage(c, "hugo", 7.4, 0.2), k), tete(c, "hugo"), mel(30, 34, k), 0.5, 0.4), 0.38);
  }),
  P("s03p3", t(PLACE, HUGO + " au bord de la place, la foule qui se serre la main derrière", "Hugo trouve ça « ridicule » : la ronde derrière lui", "par-dessus l'épaule de Hugo"), 2, 7, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(3.8, 3.5, 9.6), pt(3.0, 3.3, 8.8), k), m3(pt(-7, 2.0, 2.5), pt(-8, 2.0, 2.0), k), mel(50, 46, k), 0.5, 0.42), 0.34);
  }),
  P("s03p4", t(PLACE, HUGO + " lit une lettre de maman (« Mon grand, tout va bien ici »)", "Hugo repense à la lettre de sa mère", "plan serré, la lettre dans le cadre"), 2, 12, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(visage(c, "hugo", 5.2, -1.6), visage(c, "hugo", 4.4, -1.2), k), tete(c, "hugo", -0.1), mel(32, 28, k), 0.5, 0.4), 0.4);
  }),
  P("s03p5", t(PLACE, GIL + " traverse la place vers Hugo", "Gilbert arrive, la main déjà tendue", "plan moyen, léger travelling"), 2, 18, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(0.5, 6.8, 13.5), pt(0.0, 6.8, 12.5), k), m3(pt(-7, 2, -1), pt(-3, 2, 3.5), k), 50, 0.5, 0.44), 0.32);
  }),
  P("s03p6", t(PLACE, GIL + " et " + HUGO, "« Enchanté. » : la main tendue de Gilbert, que Hugo ne prend pas", "plan moyen de profil"), 2, 25, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(3, 7.2, 11), pt(2.5, 6.8, 10.6), k), pt(-2.0, 2.2, 5.2), mel(42, 38, k), 0.5, 0.4), 0.38);
  }),
  P("s03p7", t("la rue du sud, souvenir doré", "le petit Hugo (7 ans) sur un petit vélo rouge, Gilbert (toque) qui court derrière en tenant la selle", "« Il m'a appris à faire du vélo ! » : le vélo qui roule droit", "travelling latéral", "Lumière : souvenir doré, sépia"), 2, 27, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(1.5, 2.4, 2.0), pt(1.5, 2.4, 2.4), k), m3(pt(0, 1.4, 12.5), pt(0, 1.4, 9.0), k), 46, 0.5, 0.42), 0.4);
  }),
  P("s03p8", t("la rue du sud, souvenir doré", "le petit Hugo qui roule seul, Gilbert qui lâche la selle et lève les bras", "Gilbert qui lève les bras de joie", "plan de face, léger recul", "Lumière : souvenir doré"), 2, 32, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(1.6, 2.0, 1.8), pt(2.0, 2.2, 0.8), k), m3(fA(c, "k_hugo", [0, 1.0, 0]), fA(c, "k_gilbert", [0, 1.8, 0]), 0.5), mel(46, 44, k), 0.5, 0.42), 0.4);
  }),

  // ============ SCÈNE 4 — le cri, puis le silence
  P("s04p1", t(PLACE, HUGO, "« Alors je craque » : Hugo lâche sa valise, les poings serrés", "plan serré, léger rapprochement", "Lumière : contre-jour"), 3, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(visage(c, "hugo", 7.0, 0.5), visage(c, "hugo", 5.8, 0.3), k), tete(c, "hugo"), mel(32, 28, k), 0.5, 0.4), 0.42);
  }),
  P("s04p2", t(PLACE, HUGO + " au centre de la place, entouré de la ronde des poignées de main", "« Au milieu de la place » : Hugo traverse, tout le monde autour de lui se serre la main", "plongée en arc, en rapprochement"), 3, 3, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(1, 12, 22), pt(1, 7.5, 15.5), k), m3(pt(-0.4, 1.8, 3.4), pt(-0.4, 1.8, 2.4), k), mel(56, 50, k), 0.5, 0.42), 0.34);
  }),
  P("s04p3", t(PLACE, HUGO + " debout, bras écartés ; derrière lui, la ronde", "« je crie » : contre-plongée sur Hugo, les poignées de main autour", "contre-plongée, rapprochement"), 3, 8, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(fA(c, "hugo", [1.0, 1.1, 8.4]), fA(c, "hugo", [0.7, 1.2, 6.8]), k), tete(c, "hugo", -0.4), mel(52, 46, k), 0.5, 0.4), 0.36);
  }),
  P("s04p4", t(PLACE, HUGO, "« Vous me connaissez tous ! » : la bouche grande ouverte", "très gros plan sur le visage", "plan fixe, tremblement léger"), 3, 12, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(visage(c, "hugo", 6.2, 0.0), visage(c, "hugo", 5.4, 0.1), k), tete(c, "hugo"), mel(28, 26, k), 0.5, 0.4), 0.46);
  }),
  P("s04p5", t(PLACE, FOULE + " ; Hugo au centre", "« Arrêtez ce cirque ! » : la place entière vue d'en haut", "orbite haute en plongée"), 3, 17, (c) => {
    return etat(c, orb(pt(CENTRE[0], 1.5, CENTRE[2]), [16, 13], [-0.7, 0.2], [15, 13], lisse(c.p), 50, 0.42), 0.34);
  }),
  P("s04p6", t(PLACE, "tout le monde figé en pleine poignée de main, Hugo au milieu", "« Silence. » : la place entière est figée, les couleurs pâlissent", "recul lent, large", "Lumière : froide, désaturée"), 3, 22, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-1, 3.4, 16.5), pt(0, 9, 25.0), k), m3(pt(-0.4, 1.8, 1.5), pt(-0.4, 1.6, 0), k), mel(58, 60, k), 0.5, 0.42), 0.4);
  }),
  P("s04p7", t(PLACE, "Odile, la seule à bouger, qui sort de la foule figée vers Hugo", "Odile s'approche de Hugo entre les couples immobiles", "travelling avant bas entre les figés"), 3, 23, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-1.0, 2.2, 10.0), pt(-1.2, 2.2, 8.4), k), m3(pt(-1.8, 2.3, 3.0), pt(-1.2, 2.3, 2.4), k), mel(46, 42, k), 0.5, 0.42), 0.4);
  }),
  P("s04p8", t(PLACE, "Odile (chapeau rose) qui murmure, le doigt sur les lèvres", "« Pas si fort. » : le doigt sur les lèvres", "plan serré, côté de Hugo"), 3, 27, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(visage(c, "odile", 6.2, -4.8, 0.3), visage(c, "odile", 5.4, -4.2, 0.3), k), tete(c, "odile"), mel(30, 26, k), 0.5, 0.4), 0.42);
  }),
  P("s04p9", t(PLACE + ", " + BANCD, "Odile qui tourne les yeux ; au fond, maman assise sur le banc", "« Pas devant elle. » : panoramique d'Odile jusqu'à la femme sur le banc", "panoramique vers le banc"), 3, 30, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(pt(-7.5, 6.0, 1.5), m3(tete(c, "odile"), pt(SIEGE_M[0], 2.0, SIEGE_M[2]), lisse(entre(k, 0.15, 0.85))), mel(44, 34, k), 0.5, 0.42), 0.4);
  }),

  // ============ SCÈNE 5 — le banc : maman, son foulard, « Je vous connais ? »
  P("s05p1", t(PLACE + ", " + BANCD, "Hugo traverse la place figée vers le banc où une femme est assise", "plan large : la femme sur le banc, au loin, la place figée", "travelling lent"), 4, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-1, 4.6, 6.0), pt(3, 4.2, 5.0), k), m3(pt(11.0, 1.8, 2.8), pt(11.2, 1.8, 2.6), k), mel(44, 38, k), 0.5, 0.42), 0.36);
  }),
  P("s05p2", t(BANCD, MAMAN, "« une femme aux cheveux gris »", "plan moyen, léger rapprochement"), 4, 3, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(5.2, 5.4, -3.0), pt(6.6, 5.2, -2.0), k), tete(c, "maman", -0.4), mel(34, 30, k), 0.5, 0.4), 0.4);
  }),
  P("s05p3", t(BANCD, "les mains de maman qui plient et déplient un foulard rose", "« plie et déplie un foulard » : gros plan sur les mains", "plan serré en plongée"), 4, 8, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(7.6, 3.4, 3.6), pt(8.2, 3.1, 3.3), k), pt(11.2, 1.0, 2.1), mel(32, 28, k), 0.5, 0.42), 0.4);
  }),
  P("s05p4", t(BANCD, MAMAN + " lève les yeux vers Hugo", "« Elle me regarde, gênée » : le visage de maman, un peu inquiet", "plan serré de face"), 4, 13, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(fA(c, "maman", [3.4, hT(c, "maman") + 0.3, 4.2]), fA(c, "maman", [3.0, hT(c, "maman") + 0.3, 3.6]), k), tete(c, "maman"), mel(30, 28, k), 0.5, 0.4), 0.44);
  }),
  P("s05p6", t(BANCD, MAMAN + " ; Hugo de dos", "« Je vous connais ? » : Hugo de dos, maman devant lui", "par-dessus l'épaule de Hugo"), 4, 21, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(fA(c, "hugo", [-2.4, 3.6, -5.2]), fA(c, "hugo", [-2.2, 3.5, -4.6]), k), tete(c, "maman"), mel(34, 30, k), 0.5, 0.4), 0.42);
  }),
  P("s05p7", t(BANCD, HUGO + ", les yeux pleins de larmes", "« C'est maman. » : le visage de Hugo", "plan serré, derrière le banc"), 4, 25, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(fA(c, "hugo", [-2.6, 2.8, 3.8]), fA(c, "hugo", [-2.4, 2.7, 3.4]), k), tete(c, "hugo"), mel(32, 28, k), 0.5, 0.4), 0.46);
  }),

  // ============ SCÈNE 6 — la raison : Gilbert explique ; souvenir de la ville qui se présente à maman
  P("s06p1", t(PLACE + ", " + BANCD, GIL + " et Hugo au bord du banc ; maman assise un peu plus loin", "Gilbert pose la main sur l'épaule de Hugo, puis ils s'éloignent", "plan moyen, léger travelling"), 5, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(3, 5.5, 9.5), pt(5, 5.0, 8.0), k), m3(pt(8.5, 2.2, 1.5), pt(8.6, 2.2, 2.0), k), 46, 0.5, 0.42), 0.36);
  }),
  P("s06p2", t(PLACE + ", " + BANCD + " ; maman assise au fond", GIL + " explique, une main ouverte ; Hugo l'écoute, abattu", "« Quand ta mère a commencé à oublier » : les deux hommes, maman en fond", "plan moyen sur Gilbert et Hugo, banc visible"), 5, 7, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(11.5, 3.0, 11.8), pt(10.8, 2.8, 10.8), k), pt(7.9, 2.3, 5.7), mel(44, 40, k), 0.5, 0.42), 0.36);
  }),
  P("s06p3", t("la place, souvenir doré", "maman en larmes, entourée de villageois (Gilbert, Odile…)", "« elle pleurait devant chaque visage » : maman en pleurs au milieu des visages inconnus", "plan serré sur maman, visages flous autour", "Lumière : souvenir doré, sépia"), 5, 15, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(6.5, 7.0, 3.2), pt(5.5, 6.6, 4.0), k), pt(-1.0, 2.6, 7.8), mel(36, 30, k), 0.5, 0.4), 0.46);
  }),
  P("s06p4", t("la place, souvenir doré", "quatre villageois qui se présentent à maman, l'un après l'autre", "« Alors la ville a fait la règle » : l'un après l'autre, ils lui tendent la main", "plan moyen, de côté, léger travelling", "Lumière : souvenir doré"), 5, 19, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-1.0, 6.8, 0.6), pt(-0.6, 6.4, 1.4), k), pt(-0.8, 1.8, 9.4), mel(38, 34, k), 0.5, 0.42), 0.4);
  }),
  P("s06p5", t("la place, souvenir doré", "un villageois qui serre la main de maman, bulle « Enchanté ! »", "« Si tout le monde se présente… » : les mains qui se serrent", "plan moyen sur les mains", "Lumière : souvenir doré"), 5, 26, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-6.5, 7.0, 2.0), pt(-5.5, 6.8, 2.4), k), pt(-1.8, 2.0, 8.8), mel(40, 36, k), 0.5, 0.42), 0.4);
  }),
  P("s06p6", t("la place, souvenir doré", "maman dont le visage se détend, qui sourit", "« elle n'est plus la seule à ne pas savoir » : son visage s'apaise", "plan serré de face, léger recul", "Lumière : souvenir doré"), 5, 32, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-1.2, 5.8, 12.4), pt(-1.0, 5.2, 11.2), k), pt(F_MAMAN[0], 2.6, F_MAMAN[2]), mel(30, 27, k), 0.5, 0.4), 0.46);
  }),

  // ============ SCÈNE 7 — la présentation : Hugo s'assoit, « Enchanté, je m'appelle Hugo », les lettres
  P("s07p1", t(PLACE + ", " + BANCD, "Hugo qui s'assoit près de maman", "« Je m'assieds près d'elle. » : Hugo marche et s'assoit", "plan large de côté, léger travelling"), 6, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(3.6, 3.8, 3.4), pt(5.0, 3.4, 3.2), k), pt(10.8, 1.8, 2.6), mel(46, 42, k), 0.5, 0.42), 0.34);
  }),
  P("s07p3", t(BANCD, HUGO + " et " + MAMAN + " côte à côte", "« Enchanté, je m'appelle Hugo. » : poignée de main tremblante, bulle « Enchanté ! »", "plan de face, léger rapprochement"), 6, 10, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(3.6, 2.8, 3.0), pt(5.2, 2.7, 3.0), k), pt(11.74, 2.1, 3.0), mel(42, 38, k), 0.5, 0.4), 0.4);
  }),
  P("s07p4", t(BANCD, MAMAN + " qui sourit ; au fond, la place qui reprend vie", "« Elle sourit. » : le sourire de maman", "plan serré de face"), 6, 15, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(visage(c, "maman", 5.2, 0.5), visage(c, "maman", 4.4, 0.3), k), tete(c, "maman"), mel(28, 24, k), 0.5, 0.4), 0.46);
  }),
  P("s07p5", t(BANCD, HUGO + ", les larmes aux yeux", "« Comme mon fils. » : Hugo retient ses larmes", "plan serré de face"), 6, 20, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(visage(c, "hugo", 5.2, -0.5), visage(c, "hugo", 4.4, -0.3), k), tete(c, "hugo"), mel(28, 24, k), 0.5, 0.4), 0.46);
  }),
  P("s07p7", t(BANCD, "maman qui prend son sac sur ses genoux ; Hugo à côté", "« il m'écrit chaque semaine » : elle ouvre son sac", "plan moyen en oblique"), 6, 28, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(5.6, 3.6, 3.2), pt(6.6, 3.4, 3.2), k), pt(11.4, 1.7, 3.0), mel(40, 36, k), 0.5, 0.42), 0.4);
  }),
  P("s07p8", t(BANCD, "les mains de maman dans son sac", "« Elle sort de son sac » : sa main sort quelque chose", "plan serré sur les mains, légère plongée"), 6, 32, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(7.8, 3.4, 4.2), pt(8.4, 3.1, 3.8), k), pt(11.3, 1.1, 2.1), mel(34, 30, k), 0.5, 0.42), 0.42);
  }),
  P("s07p9", t(BANCD, "une pile de lettres (enveloppes « Pour Maman », de la part de Hugo)", "« une pile de lettres » : les enveloppes timbrées, lisibles", "très gros plan sur la pile", "Texte lisible : Pour Maman / de la part de Hugo"), 6, 37, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(8.4, 3.0, 3.2), pt(9.0, 2.7, 3.0), k), pt(11.1, 1.0, 2.1), mel(28, 22, k), 0.5, 0.42), 0.44);
  }),
  P("s07p10", t(BANCD, HUGO + ", bouleversé", "« Les miennes. » : Hugo reconnaît ses lettres", "plan serré de face"), 6, 41, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(visage(c, "hugo", 5.2, -0.4), visage(c, "hugo", 4.4, -0.3), k), tete(c, "hugo"), mel(28, 24, k), 0.5, 0.4), 0.46);
  }),

  // ============ SCÈNE 8 — chaque matin : le montage des matins
  P("s08p1", t(BANCD + ", aube", "maman qui relit une lettre de Hugo ; Hugo à côté", "« Elle les relit chaque matin » : la lettre entre ses mains", "plan serré sur ses mains et la lettre", "Lumière : aube rose"), 7, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(7.8, 3.0, 3.8), pt(8.4, 2.8, 3.5), k), pt(11.1, 1.3, 2.1), mel(32, 28, k), 0.5, 0.42), 0.42);
  }),
  P("s08p2", t(PLACE + ", " + BANCD + ", matin", "le banc, maman et Hugo, au matin suivant", "« comme si c'était la première fois » : même banc, nouvelle lumière", "plan large, grue montante", "Lumière : matin clair"), 7, 5, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(0.0, 8.0, -3.0), pt(3.0, 9.5, -2.0), k), pt(11.2, 1.6, 3.0), 46, 0.5, 0.42), 0.34);
  }),
  P("s08p4", t(BANCD + ", jour doré", HUGO + " qui revient vers maman, la main tendue", "« je me présente » : la poignée de main du matin", "plan moyen, léger rapprochement"), 7, 14, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(0.6, 4.6, 1.4), pt(2.4, 4.2, 1.6), k), pt(10.8, 2.0, 3.0), mel(36, 32, k), 0.5, 0.42), 0.38);
  }),
  P("s08p5", t(BANCD + ", brume dorée", "la poignée de main de Hugo et maman, la main de maman qui serre la sienne", "« Et chaque matin » : les mains jointes", "plan serré sur les mains"), 7, 17, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(7.4, 3.0, 3.0), pt(8.0, 2.8, 3.2), k), pt(10.8, 1.8, 2.7), mel(36, 32, k), 0.5, 0.42), 0.4);
  }),
  P("s08p6", t(BANCD + ", jour doré", MAMAN + " qui sourit, les yeux brillants", "« elle retombe amoureuse » : étincelles, son visage rayonne", "gros plan sur le visage", "Effets : étincelles dorées"), 7, 20, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(visage(c, "maman", 5.0, 0.4), visage(c, "maman", 4.2, 0.2), k), tete(c, "maman"), mel(28, 24, k), 0.5, 0.4), 0.46);
  }),
  P("s08p7", t(BANCD + ", jour doré", HUGO + " et maman main dans la main", "« de son fils » : leurs mains jointes puis leurs deux visages", "plan de face, recul lent"), 7, 23, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(5.6, 2.8, 3.0), pt(2.8, 3.2, 3.0), k), pt(11.74, 2.0, 3.0), mel(36, 40, k), 0.5, 0.42), 0.4);
  }),

  // ============ SCÈNE 9 — l'appel : toute la place se serre la main, grue finale, puis la question en gros plan
  P("s09p1", t(PLACE, FOULE + " ; Hugo et maman sur le banc", "« Abonne-toi » : toute la place se serre la main, grue finale", "grue montante, de plus en plus haut", "Lumière : matin doré, éclat"), 8, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(1.5, 5.5, 12.0), pt(-3, 27, 40), k), m3(pt(2, 2.0, 3), pt(0, 2.0, 0), k), mel(56, 54, k), 0.5, 0.44), 0.3);
  }),
  P("s09p3", t(PLACE, "le panneau devant la mairie : « RÈGLE N°6 »", "« Règle numéro six » : le panneau change", "plan moyen sur le panneau", "Texte lisible : RÈGLE N°6"), 8, 5, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-8, 6.0, 2.0), pt(-7.5, 5.6, 1.0), k), PANNEAU.centre, mel(40, 36, k), 0.5, 0.36), 0.34);
  }),
  P("s09p4", t(PLACE, "la place au petit matin, dorée", "« demain » : la place, le jour qui se lève", "plan large, légère montée", "Lumière : aube dorée"), 8, 8, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-1, 4.4, 17.5), pt(-1, 6.4, 21), k), pt(0, 3.0, -2), mel(54, 50, k), 0.5, 0.44), 0.32);
  }),
  P("s09p5", t(BANCD, HUGO + " et " + MAMAN + " main dans la main", "« Et toi » : leurs mains jointes", "plan moyen puis leurs visages"), 8, 10, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(6.0, 2.8, 3.4), pt(7.0, 2.7, 3.2), k), m3(pt(11.4, 1.5, 3.0), pt(11.74, 2.0, 3.0), k), mel(34, 38, k), 0.5, 0.42), 0.4);
  }),
  P("s09p6", t(BANCD, MAMAN + " qui sourit", "« si ta mère t'oubliait demain » : le sourire de maman", "plan serré de face"), 8, 14, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(visage(c, "maman", 5.2, 0.3), visage(c, "maman", 4.4, 0.2), k), tete(c, "maman"), mel(28, 24, k), 0.5, 0.4), 0.46);
  }),
  P("s09p7", t(BANCD, HUGO, "« te présenterais-tu chaque matin ? » : Hugo regarde la caméra", "gros plan sur le visage, rapprochement très lent"), 8, 17, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(4.8, 2.5, 3.0), pt(6.4, 2.5, 3.0), k), pt(11.74, 1.9, 3.0), mel(40, 32, k), 0.5, 0.44), 0.5);
  }),
];
void [A_GILBERT, A_HUGO, BF, HUGO_G, SIEGE_H, ST];
