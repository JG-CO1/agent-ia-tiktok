/**
 * « Règle n°6 » (immeuble) — mise en scène plan par plan (récit : histoires/recits/immeuble-zero.json). Chaque plan démarre sur un mot [scène (0-based), mot].
 * Lieu : un immeuble géant de 100 étages, ouvert en coupe côté +z (nord = -z : le fond ; la caméra regarde vers -z). Le hall (étage 0) : la balance, la plaque de la règle, les ascenseurs au fond,
 * l'appartement de maman et du narrateur à gauche. L'étage 50 (garage de la voisine) et l'étage 80 (salle des cerceaux du cousin) sont à double hauteur. Sous le hall : le sous-sol interdit et sa balance géante.
 * Images-clés : la chute de grue de l'ouverture (s01p1), la balance du hall qui écrit « 0 » (s02p5-6), les ascenseurs qui claquent (s03p3), « Zéro ! » (s03p5), la secousse et la panne (s04),
 * « le mien » et sa porte qui s'ouvre vers le bas (s05p1), la balance géante (s05p4-5), l'empreinte (s05p7), la révélation de maman (s06p7), la main sur la balance (s07p5-6),
 * l'immeuble qui se rallume et se redresse (s08), l'étreinte (s09), la plaque N°7 et la question finale (s10).
 * Les sujets (visages, texte à lire) restent au-dessus de la bande du sous-titre (écran à y ≈ 73 %) et de l'appel à l'abonnement (54-73 %) : sy ≤ 0,42.
 */
import type { PlanGen } from "../../types";
import { D, P, entre, lisse, mel, mel3, orb, secousse, viser, type Cam, type V3 } from "../cam";
import type { EtatConte } from "../lib";
import { ambianceDe, fondDe, tiltDe } from "./Decor";
import { cerceaux, cousinK, secousseNiv, voitureV } from "./histoire";
import { ASC_X, BAL, BALANCE_HALL, BY, DOCK, EMPREINTE, MIEN, PLAQUE, Y50, Y80, ZF } from "./monde";
import { acteurAff } from "./persos";

type Ev = Record<string, number>;
const evD = (c: { data: unknown }) => (c.data as { ev: Ev }).ev;
const finV = (c: { data: unknown }) => (c.data as { fin: number }).fin;
type C = { T: number; p: number; t: number; d: number; data: unknown };

/** Acteur tel qu'il est dessiné. */
const A = (c: C, id: string) => acteurAff(D(c as never), id, c.T);
/** Point dans le repère de l'acteur dessiné (+z devant lui, +x à sa gauche ; hauteurs et distances à son échelle). */
const fA = (c: C, id: string, v: V3): V3 => {
  const a = A(c, id);
  if (!a) return v;
  const e = a.echelle;
  return [a.p[0] + (v[0] * Math.cos(a.ry) + v[2] * Math.sin(a.ry)) * e, a.p[1] + v[1] * e, a.p[2] + (-v[0] * Math.sin(a.ry) + v[2] * Math.cos(a.ry)) * e];
};
/** Hauteur de la tête (repère local) selon la pose (assis : plus bas). */
const hT = (c: C, id: string) => 0.95 + (A(c, id)?.pose.y ?? 0) + 1.4;
const tete = (c: C, id: string, dh = 0): V3 => fA(c, id, [0, hT(c, id) + dh, 0]);
const visage = (c: C, id: string, d: number, cote = 0, dh = 0.15): V3 => fA(c, id, [cote, hT(c, id) + dh, d]);
const m3 = (a: V3, b: V3, k: number) => mel3(a, b, k);
const pt = (x: number, y: number, z: number): V3 => [x, y, z];
const au = (p: V3, dx: number, dy: number, dz: number): V3 => [p[0] + dx, p[1] + dy, p[2] + dz];
/** Centre du corps d'un acteur (il peut voler : tient compte de l'inclinaison). */
const corps = (c: C, id: string): V3 => {
  const a = A(c, id);
  if (!a) return [0, 0, 0];
  const lz = Math.sin(a.rx) * 1.45 * a.echelle;
  const ly = Math.cos(a.rx) * 1.45 * a.echelle;
  return [a.p[0] + lz * Math.sin(a.ry), a.p[1] + ly, a.p[2] + lz * Math.cos(a.ry)];
};
const sm = (T: number, a: number, b: number) => lisse(entre(T, a, b));
const tr = (c: C, amp: number): V3 => {
  const k = secousseNiv(c.T, evD(c)) * amp;
  return k > 0.001 ? secousse(c.T, k) : [0, 0, 0];
};
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** L'immeuble penche (rotation autour de z, pivot au pied) : un point du repère de l'immeuble, tel qu'il est à l'écran. */
const til = (c: C, p: V3): V3 => {
  const th = tiltDe(c.T, evD(c));
  const s = Math.sin(th);
  const co = Math.cos(th);
  return [p[0] * co - p[1] * s, p[0] * s + p[1] * co, p[2]];
};
/** `viser` dans le repère de l'immeuble penché (plans intérieurs aux étages hauts). */
const vs = (c: C, pos: V3, cible: V3, fov: number, sx: number, sy: number): Cam => viser(til(c, pos), til(c, cible), fov, sx, sy);

function etat(c: C, cam: Cam, vignette = 0.3, extra: { brume?: [number, number]; flash?: [string, number] } = {}): EtatConte {
  const ev = evD(c);
  const T = c.T;
  const amb = ambianceDe(T, ev);
  const f = fondDe(amb);
  const bas = cam.pos[1] < -20;
  const [n0, n1] = extra.brume ?? [480, 1900];
  const fx: EtatConte["fx"] = { vignette };
  const nuit = amb.includes("nuit") && !amb.includes(">dore");
  if (bas) {
    // sous-sol : lueur bleue froide, dorée après l'allumage
    const ig = sm(T, ev.allume, ev.allume + 1.0);
    fx.teinte = ig > 0.02 ? ["#FFC070", 0.12 * ig] : ["#5A78C8", 0.1];
  } else if (nuit) fx.teinte = ["#3A58C8", 0.16];
  else if (amb.startsWith("soir") || amb.includes(">soir")) fx.teinte = ["#FF8A5A", 0.1];
  else if (amb.includes("dore")) fx.teinte = ["#FFC070", 0.1];
  // éclat de l'allumage (la balance s'allume) et reflets dorés de « étage cent »
  const ig = 0.85 * (1 - sm(T, ev.allume, ev.allume + 0.65)) * (T >= ev.allume ? 1 : 0);
  const c1 = 0.3 * Math.max(0, 1 - Math.abs(T - ev.cent - 0.2) / 0.3);
  const c2 = 0.3 * Math.max(0, 1 - Math.abs(T - ev.cent8 - 0.15) / 0.3);
  const quake = 0.28 * Math.max(0, 1 - Math.abs(T - ev.tremble - 0.2) / 0.25);
  if (extra.flash) fx.flash = extra.flash;
  else if (ig > 0.01) fx.flash = ["#FFF2C8", ig];
  else if (c1 > 0.01 || c2 > 0.01) fx.flash = ["#FFE9A8", Math.max(c1, c2)];
  else if (quake > 0.01) fx.flash = ["#FFFFFF", quake];
  const fin = finV(c);
  if (T > fin - 0.9) fx.noir = lisse(entre(T, fin - 0.9, fin - 0.05));
  return { cam, brouillard: bas ? ["#0A0C18", 110, 420] : [f.brouillard, n0, n1], ciel: bas ? "#0A0C18" : f.ciel, ambiance: amb, fx };
}
const t = (decor: string, persos: string, action: string, camera = "", extra = "") => `Décor : ${decor} | Personnages : ${persos} | Action : ${action}${camera ? ` | Caméra : ${camera}` : ""}${extra ? ` | ${extra}` : ""}`;

const HALL = "hall d'un immeuble géant en coupe : damier de marbre, tapis rouge, cinq ascenseurs au fond (le plus vieux, rouge et laiton, à gauche), appartement de maman à gauche, balance du hall à droite";
const IMM = "immeuble de cent étages en coupe, façade ouverte, chaque étage d'une couleur pastel, couronne dorée au sommet";
const GARAGE = "étage 50 : garage orange à double hauteur, voitures garées";
const SALLE = "étage 80 : salle bleue à double hauteur, grandes baies sur le ciel, trois cerceaux dorés";
const SOUS = "sous-sol interdit : béton sombre, piliers, portail jaune et noir, balance géante dorée éteinte";
const ZERO = "le narrateur (enfant, pull blanc cassé, pastille « 0 » sur la poitrine)";
const MAMAN = "maman (robe rose, cheveux longs bruns)";

export const PLANS: PlanGen[] = [
  // ============ SCÈNE 1 — la règle : chute de grue sur le hall, la balance et le bébé, montée vers les étoiles de l'immeuble, la plaque
  P("s01p1", t(IMM, "habitants du hall au pied de l'immeuble", "chute de grue : de la couronne dorée jusqu'au hall, toute la tour défile", "grue descendante rapide, fov large", "Lumière : jour clair"), 0, 0, (c) => {
    const k = lisse(c.p);
    const k2 = k * k * (3 - 2 * k);
    return etat(c, viser(m3(pt(0, 600, 470), pt(-4, 14, 62), k2), m3(pt(0, 586, -6), pt(2, 6, -8), k2), mel(50, 54, k), 0.5, mel(0.5, 0.45, k)), 0.3, { brume: [mel(900, 300, k), mel(2800, 1500, k)] });
  }),
  P("s01p2", t(HALL, "trois habitants qui font la queue devant la balance du hall", "« chaque enfant reçoit un étage » : la file devant la balance", "plan moyen, léger travelling", "Lumière : jour clair"), 0, 5, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(8, 5.0, 22), pt(13, 5.0, 19), k), m3(pt(19, 2.6, -2), pt(23, 3.0, -4), k), 48, 0.5, 0.42), 0.3);
  }),
  P("s01p3", t(HALL, "la mère et son bébé couché sur la balance du hall", "« à sa naissance » : le bébé sur le plateau, l'afficheur qui défile", "plan serré sur le plateau et l'afficheur", "Effets : chiffres qui défilent"), 0, 10, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(24.0, 5.6, 4.0), pt(24.8, 5.4, 3.0), k), pt(25.4, 3.9, -4.6), mel(50, 44, k), 0.5, 0.42), 0.34);
  }),
  P("s01p4", t(HALL, "le bébé sur la balance, l'afficheur qui s'arrête sur 64", "« selon son pouvoir » : le chiffre se fige, des étincelles montent du bébé", "gros plan sur l'afficheur", "Texte lisible : ÉTAGE 64 ; effets : étincelles"), 0, 13, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(pt(29.6, 5.6, 6.0), pt(29.6, 5.7, -5.7), mel(46, 36, k), 0.5, 0.4), 0.38);
  }),
  P("s01p5", t(IMM, "la façade colorée de l'immeuble, étage après étage", "« plus il est fort, plus on monte haut » : montée vertigineuse le long des étages numérotés", "grue montante rapide le long de la façade", "Texte lisible : numéros d'étage"), 0, 17, (c) => {
    const k = lisse(c.p);
    const y = mel(30, 520, k * k * (3 - 2 * k));
    return etat(c, viser(pt(0, y, 92), pt(0, y + 4, -8), 50, 0.5, 0.5), 0.3, { brume: [600, 2200] });
  }),
  P("s01p6", t(HALL, "la plaque dorée de la règle au fond du hall", "« Interdit d'en changer. » : la plaque « INTERDIT DE CHANGER D'ÉTAGE »", "plan fixe, rapprochement lent", "Texte lisible : RÈGLE N°6, INTERDIT DE CHANGER D'ÉTAGE"), 0, 22, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(23.5, 5.8, -3), pt(25.0, 5.6, -5.5), k), au(PLAQUE.p, 0, -0.1, 0), mel(46, 40, k), 0.5, 0.4), 0.36);
  }),

  // ============ SCÈNE 2 — la voisine soulève des voitures, le cousin vole, « Moi ? », la balance a écrit zéro
  P("s02p1", t(GARAGE, "ma voisine (bandeau jaune), la voiture rouge devant le mur orange", "« Ma voisine, étage cinquante » : elle se campe devant la voiture", "plan moyen de face, léger rapprochement"), 1, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(8, Y50 + 4.6, 10.5), pt(5.5, Y50 + 4.2, 8.5), k), pt(-3, Y50 + 3.0, -7), mel(46, 40, k), 0.5, 0.42), 0.32);
  }),
  P("s02p2", t(GARAGE, "la voisine, bras levés, la voiture rouge qui s'élève au-dessus d'elle", "« soulève des voitures » : la voiture flotte, ondes violettes au sol", "plan large de côté, léger recul", "Effets : lévitation, ondes, étincelles"), 1, 4, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(2, Y50 + 4.6, 6.5), pt(5, Y50 + 5.2, 9.5), k), pt(-3, Y50 + 3.9, -8), mel(48, 52, k), 0.5, 0.45), 0.3);
  }),
  P("s02p3", t(SALLE, "mon cousin (cape rouge) qui s'élance dans la salle des cerceaux", "« mon cousin, étage quatre-vingts, vole » : il décolle et traverse les cerceaux dorés", "plan large qui suit le vol", "Effets : flammes, traînée dorée"), 1, 8, (c) => {
    const k = lisse(c.p);
    const f = corps(c, "cousin");
    const tg = m3(pt(0, Y80 + 6.5, -8), f, 0.88);
    return etat(c, viser(pt(f[0] * 0.5, Y80 + 7.5, 11), tg, 46, 0.5, 0.45), 0.3);
  }),
  P("s02p4", t(HALL, ZERO + " devant la balance du hall, surpris", "« Moi ? » : le visage du narrateur", "gros plan de face"), 1, 12, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(visage(c, "zero", 5.0, 0.5), visage(c, "zero", 4.2, 0.3), k), tete(c, "zero"), mel(30, 27, k), 0.5, 0.4), 0.42);
  }),
  P("s02p5", t(HALL, "la balance du hall, l'afficheur qui défile, le bébé du souvenir", "« La balance du hall a écrit » : le bébé (le narrateur) sur le plateau, maman anxieuse", "plan moyen, léger travelling"), 1, 15, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(26.0, 5.5, 5.0), pt(27.0, 5.4, 4.2), k), pt(27.4, 4.5, -5.5), mel(46, 42, k), 0.5, 0.4), 0.34);
  }),
  P("s02p6", t(HALL, "l'afficheur de la balance qui affiche 0 en rouge", "« zéro. » : le chiffre rouge, le bébé sur le plateau", "gros plan sur l'afficheur, rapprochement", "Texte lisible : ÉTAGE 0"), 1, 19, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(pt(29.6, 5.6, 6.0), pt(29.6, 5.7, -5.7), mel(46, 34, k), 0.5, 0.4), 0.46);
  }),

  // ============ SCÈNE 3 — mon appartement, les ascenseurs qui refusent, la foule qui rit, papa, maman
  P("s03p1", t(HALL + ", appartement de gauche", ZERO + " et " + MAMAN + " à la table de la cuisine", "« Je vis au rez-de-chaussée » : leur appartement, au pied des cent étages", "plan moyen, léger rapprochement"), 2, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-22, 6.2, 15.5), pt(-24, 5.6, 12.5), k), pt(-28.4, 3.6, -11), mel(50, 46, k), 0.5, 0.45), 0.3);
  }),
  P("s03p2", t("la cuisine de l'appartement, table ronde, lampe", ZERO + " et " + MAMAN + " assis face à face", "« avec maman » : ils prennent leur thé, elle sourit", "plan serré à deux, de face"), 2, 4, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-28.5, 5.6, -0.5), pt(-28.5, 5.3, -2.5), k), pt(-28.5, 3.3, -11.8), mel(52, 46, k), 0.5, 0.42), 0.34);
  }),
  P("s03p3", t(HALL + ", ascenseurs", ZERO + " devant le deuxième ascenseur, la porte qui claque", "« Les ascenseurs refusent de me monter » : la porte s'ouvre, se referme net sur lui", "plan moyen sur les ascenseurs, léger travelling"), 2, 7, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-8.6, 4.4, -1.5), pt(-7.8, 4.2, -3.5), k), m3(m3(corps(c, "zero"), pt(-4.4, 2.9, -17.0), 0.25), pt(-4.4, 2.9, -15.0), 0.2), mel(46, 42, k), 0.5, 0.42), 0.32);
  }),
  P("s03p4", t(HALL + ", ascenseurs", ZERO + " devant la porte fermée, le visage défait", "il se retourne, l'ascenseur ne veut pas de lui", "plan serré de face"), 2, 11, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(visage(c, "zero", 5.4, 0.8), visage(c, "zero", 4.4, 0.4), k), tete(c, "zero"), mel(32, 28, k), 0.5, 0.4), 0.42);
  }),
  P("s03p5", t(HALL, "des habitants en arc de cercle qui se tordent de rire ; le narrateur seul au centre", "« Tout l'immeuble rit : Zéro ! » : la foule le montre du doigt", "plan large, rapprochement vers le narrateur", "Effets : bulles « HA HA ! »"), 2, 14, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-6.5, 5.6, 21), pt(-4.5, 4.6, 10.5), k), m3(pt(-6.6, 2.8, -9.5), pt(-3.2, 2.4, -8.4), k), mel(50, 44, k), 0.5, 0.42), 0.34);
  }),
  P("s03p6", t(HALL + ", ascenseur 3", "papa (écharpe rouge, lunettes) qui sort de l'ascenseur", "« Papa : » : la porte s'ouvre, il s'avance, indifférent", "plan moyen sur la porte qui s'ouvre"), 2, 19, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(0, 4.6, 10), pt(1.5, 4.4, 7.5), k), m3(pt(3.8, 2.8, -13), pt(1.2, 3.0, -9), k), 50, 0.5, 0.44), 0.32);
  }),
  P("s03p7", t(HALL, "papa, le regard froid, qui détourne la tête", "« Cet enfant ? » : le visage de papa, glacial", "plan serré de face"), 2, 24, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(visage(c, "papa", 6.6, 0.8), visage(c, "papa", 5.6, 0.5), k), tete(c, "papa"), mel(30, 27, k), 0.5, 0.4), 0.44);
  }),
  P("s03p8", t(HALL, ZERO + " abasourdi", "« Je ne le connais pas. » : le choc sur son visage", "gros plan de face"), 2, 29, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(visage(c, "zero", 4.8, -0.4), visage(c, "zero", 4.0, -0.2), k), tete(c, "zero"), mel(28, 24, k), 0.5, 0.4), 0.48);
  }),
  P("s03p9", t(HALL, MAMAN + " agenouillée face au narrateur", "« Seule maman répète » : elle s'agenouille, lui prend les mains", "plan serré à deux, de face, léger recul"), 2, 32, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-4.4, 3.4, 5.4), pt(-4.4, 3.6, 7.0), k), pt(-4.5, 2.5, -7.1), mel(40, 42, k), 0.5, 0.42), 0.36);
  }),
  P("s03p10", t(HALL, MAMAN + ", le sourire tendre", "« Tu es spécial. » : son visage, plein de tendresse", "plan serré de face"), 2, 36, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(visage(c, "maman", 6.6, 1.0, 0.5), visage(c, "maman", 5.6, 0.6, 0.5), k), tete(c, "maman", 0.5), mel(30, 27, k), 0.5, 0.4), 0.46);
  }),

  // ============ SCÈNE 4 — le soir, le séisme, la panne, les ascenseurs qui s'arrêtent sauf « le mien »
  P("s04p1", t(IMM, "l'immeuble au soir, fenêtres allumées", "« Un soir » : le ciel rouge derrière la tour", "plan large, légère montée", "Lumière : crépuscule"), 3, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(10, 54, 180), pt(6, 68, 170), k), pt(0, 100, -6), 56, 0.5, 0.45), 0.34, { brume: [300, 1100] });
  }),
  P("s04p2", t(HALL, ZERO + " et " + MAMAN + " dans les bras l'un de l'autre, lustres qui oscillent, poussière", "« tout tremble » : le hall secoué, le plafond qui crache de la poussière", "plan moyen tremblant", "Effets : secousse, gravats"), 3, 3, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(plus(m3(pt(-9.5, 4.4, 5.5), pt(-11, 4.2, 4.0), k), tr(c, 0.5)), plus(pt(-13.6, 3.0, -8.4), tr(c, 0.25)), 48, 0.5, 0.44), 0.4);
  }),
  P("s04p3", t(HALL, "le mur du fond qui se fissure sous la plaque", "« Les murs se fissurent » : les lézardes montent sur le mur du fond", "plan serré sur le mur du fond, tremblant", "Effets : fissures, gravats"), 3, 7, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(plus(m3(pt(-5, 4.2, 7), pt(-3, 4.6, 5), k), tr(c, 0.6)), pt(-2, 3.6, -17.8), mel(46, 40, k), 0.5, 0.42), 0.44);
  }),
  P("s04p4", t(IMM, "toute la tour qui penche et s'éteint, du sommet vers le sol", "« Les pouvoirs s'éteignent » : la vague d'obscurité descend le long de la façade", "plan très large, fixe", "Effets : panne en cascade"), 3, 9, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(plus(pt(0, 355, 800), tr(c, 0.3)), pt(0, 352, -6), 52, 0.5, mel(0.5, 0.46, k)), 0.34, { brume: [900, 2800] });
  }),
  P("s04p5", t(GARAGE, "la voisine qui lâche la voiture, qui s'écrase en rebondissant", "« la voisine lâche sa voiture » : la voiture tombe, rebondit, la voisine recule, les mains vides", "plan moyen tremblant", "Effets : chute, secousse"), 3, 13, (c) => {
    const k = lisse(c.p);
    return etat(c, vs(c, plus(m3(pt(5, Y50 + 4.4, 7), pt(3.5, Y50 + 4.2, 6), k), tr(c, 0.4)), pt(-3, Y50 + 3.2, -7.5), 48, 0.5, 0.44), 0.4);
  }),
  P("s04p6", t(SALLE, "mon cousin qui perd son pouvoir en plein vol et tombe", "« mon cousin tombe du ciel » : il tournoie, s'écrase et reste allongé", "plan large qui suit la chute", "Effets : chute"), 3, 17, (c) => {
    const k = lisse(c.p);
    const f = corps(c, "cousin");
    return etat(c, vs(c, plus(pt(f[0] * 0.3, Y80 + 7.5, 16), tr(c, 0.3)), m3(pt(0, Y80 + 6, -8), f, 0.85), 54, 0.5, 0.44), 0.4);
  }),
  P("s04p7", t(HALL + ", lumières de secours rouges", "les habitants accroupis dans l'ombre, les ascenseurs coincés entrouverts", "« Les ascenseurs s'arrêtent » : les cabines mortes, les voyants « -- » rouges", "plan large, lent rapprochement", "Lumière : rouge de secours"), 3, 22, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(plus(m3(pt(-5, 5.0, 14), pt(-5, 4.6, 10.5), k), tr(c, 0.25)), pt(-4.2, 3.4, -12), 56, 0.5, 0.45), 0.5);
  }),
  P("s04p8", t(HALL + ", « le mien » (vieil ascenseur rouge et laiton)", ZERO + " seul devant son ascenseur qui s'illumine", "« Sauf le mien. » : seul « le mien » s'allume, lueur verte et dorée", "poussée lente vers la porte", "Lumière : lueur verte"), 3, 25, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-18.0, 4.8, 8.5), pt(-18.3, 4.5, 6.5), k), pt(-18.5, 2.3, -12.5), mel(46, 42, k), 0.5, 0.42), 0.52);
  }),

  // ============ SCÈNE 5 — la porte qui s'ouvre vers le bas, la descente, le sous-sol interdit, la balance géante, l'empreinte
  P("s05p1", t(HALL + ", « le mien »", ZERO + " de profil devant la vieille porte", "« Sa porte s'ouvre vers le bas » : le battant tombe comme un pont-levis vers lui", "plan bas, de côté"), 4, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-10.5, 2.2, 3), pt(-13.5, 2.0, -2.5), k), pt(-18.4, 2.0, -14.2), mel(52, 46, k), 0.5, 0.44), 0.5);
  }),
  P("s05p2", t("cabine du quai de l'ascenseur, murs rouges, lampe jaune", ZERO + " debout dans la cabine, qui descend", "« Je descends, seul » : la cabine vibre, la lumière vacille", "plan fixe à travers la vitre, léger tremblement", "Effets : tremblement"), 4, 6, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(plus(m3(pt(2.0, BY + 3.8, 2.4), pt(0.8, BY + 3.6, 3.2), k), secousse(c.T, 0.07)), pt(0, BY + 2.6, 12.4), mel(40, 36, k), 0.5, 0.42), 0.52);
  }),
  P("s05p3", t(SOUS, ZERO + " qui sort de la cabine et passe le portail interdit", "« le sous-sol interdit » : il avance sous le portail jaune et noir, les piliers dans l'ombre", "grue avant, vue plongeante"), 4, 11, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(3.0, BY + 1.8, -3), pt(2.0, BY + 2.4, -1), k), m3(pt(0, BY + 6.5, 6), pt(0, BY + 5.0, 8), k), mel(66, 56, k), 0.5, 0.45), 0.5);
  }),
  P("s05p4", t(SOUS, "la balance géante au fond, éteinte", "« Au fond, une balance géante » : la silhouette énorme de la balance", "plan large frontal, lent rapprochement"), 4, 14, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(0, BY + 6, 6.5), pt(0, BY + 7, 4), k), pt(0, BY + 12.5, -10), mel(76, 70, k), 0.5, 0.45), 0.5);
  }),
  P("s05p5", t(SOUS, "le cadran géant de la balance, éteint", "« géante, éteinte » : le cadran gradué de 0 à 100, l'aiguille au repos", "plan qui s'élève sur le cadran", "Texte lisible : cadran 0 à 100"), 4, 17, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(0, BY + 10, 4), pt(0, BY + 11.5, 1.5), k), pt(0, BY + 13.4, -8.4), mel(52, 46, k), 0.5, 0.42), 0.5);
  }),
  P("s05p6", t(SOUS, ZERO + " qui monte sur le plateau de gauche", "« Sur son plateau » : il grimpe sur le plateau doré", "plan moyen, en travelling latéral"), 4, 19, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-4, BY + 4.6, 4.5), pt(-7, BY + 4.2, 3.0), k), m3(m3(corps(c, "zero"), pt(-12, BY + 2.4, -7), 0.3), pt(-12, BY + 2.4, -7), 0.2), mel(50, 44, k), 0.5, 0.42), 0.5);
  }),
  P("s05p7", t(SOUS, "l'empreinte d'une main gravée sur le plateau", "« une empreinte de main » : la main, grandeur nature, le narrateur penché dessus", "plan serré en plongée"), 4, 23, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-15.2, BY + 8.6, -1.5), pt(-15.0, BY + 7.6, -3.0), k), au(EMPREINTE.p, 0.2, 0.3, 0), mel(54, 46, k), 0.5, 0.42), 0.5);
  }),
  P("s05p8", t(SOUS, ZERO + " à genoux devant l'empreinte, les yeux pleins de larmes", "« Celle de maman. » : son visage qui comprend", "gros plan de face"), 4, 26, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(visage(c, "zero", 7.4, 0.5), visage(c, "zero", 6.2, 0.3), k), tete(c, "zero"), mel(32, 28, k), 0.5, 0.4), 0.52);
  }),

  // ============ SCÈNE 6 — maman arrive, la révélation : elle a donné son étage
  P("s06p1", t(SOUS, MAMAN + " qui court, essoufflée, vers le plateau", "« Elle me rejoint, essoufflée » : maman traverse le sous-sol en courant", "plan large, travelling latéral"), 5, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-22, BY + 6.5, 5.5), pt(-20, BY + 6.0, 4.0), k), m3(pt(-8, BY + 2.4, -2.5), pt(-11.6, BY + 3.0, -6.5), k), 52, 0.5, 0.45), 0.5);
  }),
  P("s06p2", t(SOUS, MAMAN + " penchée vers lui, haletante", "« À ta naissance, la balance… » : maman reprend son souffle et parle", "plan serré de face"), 5, 4, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(visage(c, "maman", 5.0, 1.7, 0.9), visage(c, "maman", 4.4, 1.5, 0.9), k), tete(c, "maman"), mel(32, 28, k), 0.5, 0.4), 0.5);
  }),
  P("s06p3", t(SOUS, "le cadran géant dont l'aiguille s'affole jusqu'à 100", "« la balance a lu ton vrai pouvoir » : souvenir, l'aiguille dépasse tout, lueur dorée", "plan fixe sur le cadran, rapprochement", "Effets : lueur dorée"), 5, 8, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-2, BY + 10.5, 14), pt(0, BY + 12.5, 8), k), pt(0, BY + 13.4, -8.4), mel(46, 40, k), 0.5, 0.42), 0.5);
  }),
  P("s06p4", t(SOUS, MAMAN + " grave", "« Trop grand : » : son regard, lourd", "gros plan de face"), 5, 15, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(visage(c, "maman", 4.8, -1.7, 0.9), visage(c, "maman", 4.2, -1.5, 0.9), k), tete(c, "maman"), mel(30, 27, k), 0.5, 0.4), 0.52);
  }),
  P("s06p5", t(SOUS, ZERO + " qui écoute, bouleversé", "« ils t'auraient gardé ici pour toujours » : l'effroi puis la compréhension", "plan serré de face"), 5, 20, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(visage(c, "zero", 3.4, -2.6, 0.7), visage(c, "zero", 3.0, -2.4, 0.7), k), tete(c, "zero"), mel(32, 28, k), 0.5, 0.4), 0.52);
  }),
  P("s06p6", t(SOUS, MAMAN + ", la main sur le cœur", "« Alors j'ai donné le mien » : une lumière dorée quitte sa poitrine et file vers la balance", "plan moyen en léger contre-plongée", "Effets : traînée dorée"), 5, 24, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(fA(c, "maman", [2.4, 4.6, 8.6]), fA(c, "maman", [1.6, 4.2, 7.0]), k), fA(c, "maman", [0, 2.9, 0]), mel(40, 36, k), 0.5, 0.42), 0.5);
  }),
  P("s06p7", t(SOUS, MAMAN + ", un médaillon d'or « 100 » qui flotte au-dessus d'elle", "« Tout. J'étais étage cent. » : elle écarte les bras, le chiffre d'or apparaît", "plan serré en poussée lente", "Texte lisible : 100 ; effets : éclat doré"), 5, 29, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(fA(c, "maman", [1.0, 3.2, 9.0]), fA(c, "maman", [0.5, 3.4, 5.8]), k), fA(c, "maman", [0, 3.9, 0]), mel(40, 36, k), 0.5, 0.45), 0.5);
  }),

  // ============ SCÈNE 7 — « ton pouvoir, c'est de rendre » : la main sur la balance
  P("s07p1", t(SOUS, MAMAN + " qui sourit à travers ses larmes", "« Elle sourit » : un sourire fatigué et doux", "plan serré de face"), 6, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(visage(c, "maman", 4.8, 1.6, 0.9), visage(c, "maman", 4.2, 1.4, 0.9), k), tete(c, "maman"), mel(30, 27, k), 0.5, 0.4), 0.5);
  }),
  P("s07p2", t(SOUS, MAMAN + " penchée vers " + ZERO, "« Ton pouvoir, c'est de rendre. » : maman lui pose la main sur l'épaule", "plan serré à deux, de face"), 6, 4, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-12.2, BY + 5.4, 6.8), pt(-12.2, BY + 5.0, 4.6), k), pt(-12.2, BY + 3.5, -7.0), mel(40, 36, k), 0.5, 0.42), 0.5);
  }),
  P("s07p3", t(SOUS, ZERO + ", les yeux écarquillés", "« Zéro, ce n'est pas rien » : il entend son nom autrement", "gros plan de face"), 6, 9, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(visage(c, "zero", 2.6, -3.3, 0.6), visage(c, "zero", 2.2, -3.0, 0.6), k), tete(c, "zero"), mel(30, 26, k), 0.5, 0.4), 0.52);
  }),
  P("s07p4", t(SOUS, MAMAN + " qui lui sourit, émue", "« C'est tout ce que j'ai donné. » : son regard plein d'amour", "plan serré de face"), 6, 14, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(visage(c, "maman", 4.8, -1.6, 0.9), visage(c, "maman", 4.2, -1.4, 0.9), k), tete(c, "maman"), mel(30, 26, k), 0.5, 0.4), 0.52);
  }),
  P("s07p5", t(SOUS, ZERO + " à genoux au-dessus de l'empreinte dorée", "« Je pose ma main sur la balance. » : sa petite main descend sur l'empreinte de maman", "plan moyen puis serré sur la main"), 6, 21, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-17.2, BY + 4.6, -1.5), pt(-16.4, BY + 3.6, -5.3), k), m3(pt(-14.0, BY + 2.4, -8.6), pt(-14.8, BY + 1.7, -9.8), k), mel(44, 34, k), 0.5, 0.42), 0.5);
  }),
  P("s07p6", t(SOUS, "l'empreinte qui s'embrase, la balance géante qui s'allume d'un coup", "« Elle s'allume. » : l'éclat d'or traverse le sous-sol, le cadran monte à 100", "plan qui recule en grand, éclat", "Effets : éclat doré, ondes de lumière"), 6, 28, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-9, BY + 6.5, 4), pt(-4, BY + 10, 18), k), m3(pt(-13, BY + 3.2, -9), pt(-4, BY + 10, -10), k), mel(48, 60, k), 0.5, 0.45), 0.4);
  }),

  // ============ SCÈNE 8 — les pouvoirs reviennent étage par étage, l'immeuble se redresse
  P("s08p1", t(GARAGE, "la voisine, la voiture qui se ralève, les lumières qui reviennent", "« Les pouvoirs reviennent » : le garage se rallume, la voiture rouge s'élève de nouveau", "plan moyen de côté, léger rapprochement", "Effets : lumières, lévitation"), 7, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, vs(c, m3(pt(5, Y50 + 4.6, 7), pt(3.5, Y50 + 4.4, 6), k), pt(-3, Y50 + 3.6, -7.5), 48, 0.5, 0.44), 0.32);
  }),
  P("s08p2", t(SALLE, "mon cousin qui se relève et reprend son vol dans la salle rallumée", "« étage après étage » : il décolle, retraverse les cerceaux", "plan large qui suit le vol", "Effets : flammes, éclairs"), 7, 3, (c) => {
    const k = lisse(c.p);
    const f = corps(c, "cousin");
    return etat(c, vs(c, pt(f[0] * 0.3, Y80 + 7.5, 16), m3(pt(0, Y80 + 6.5, -8), f, 0.85), 54, 0.5, 0.45), 0.32);
  }),
  P("s08p3", t(IMM, "toute la tour qui se rallume et se remet d'aplomb, la couronne dorée qui rayonne", "« L'immeuble se redresse. » : il se remet droit, fissures refermées, lumière dorée", "plan très large, recul lent", "Effets : rayons dorés"), 7, 6, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(0, 330, 780), pt(0, 360, 880), k), pt(0, 352, -6), 52, 0.5, 0.48), 0.3, { brume: [900, 2800] });
  }),

  // ============ SCÈNE 9 — l'étreinte : « Tu étais mon étage cent »
  P("s09p1", t(HALL + ", « le mien »", MAMAN + " épuisée, soutenue par " + ZERO + ", qui sortent de l'ascenseur", "« Maman, vidée, fragile » : ils avancent lentement dans le hall rallumé", "plan moyen de face, léger recul", "Lumière : doré"), 8, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-17.0, 4.0, 4.0), pt(-17.5, 4.4, 6.0), k), pt(-18.2, 2.6, -11), mel(48, 44, k), 0.5, 0.44), 0.32);
  }),
  P("s09p2", t(HALL, MAMAN + " et " + ZERO + " qui s'étreignent", "« me serre dans ses bras » : l'étreinte", "plan serré à deux, léger arc", "Lumière : doré"), 8, 3, (c) => {
    const k = lisse(c.p);
    return etat(c, orb(pt(-18.1, 3.1, -8.2), [8.2, 7.0], [0.18, -0.12], [3.9, 3.8], k, mel(40, 36, k), 0.42), 0.36);
  }),
  P("s09p3", t(HALL, MAMAN + ", les yeux brillants, qui parle à son fils", "« Je n'ai jamais eu honte de toi. » : maman, la voix tremblante", "gros plan, 3/4 de face"), 8, 8, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-15.4, 3.8, -1.6), pt(-15.8, 3.6, -2.6), k), tete(c, "maman", -0.1), mel(30, 27, k), 0.5, 0.4), 0.44);
  }),
  P("s09p4", t(HALL, ZERO + " en larmes, la tête contre elle", "« Je te protégeais. » : le visage du narrateur, les yeux fermés", "gros plan, 3/4 de face"), 8, 13, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-18.3, 3.2, -2.6), pt(-18.1, 3.0, -3.5), k), tete(c, "zero", -0.1), mel(28, 25, k), 0.5, 0.4), 0.46);
  }),
  P("s09p5", t(HALL, MAMAN + " et " + ZERO + " enlacés, le hall doré derrière eux", "« Tu n'as jamais été zéro. » : le plan s'élargit sur le hall lumineux", "arc ample, légère montée", "Lumière : doré"), 8, 18, (c) => {
    const k = lisse(c.p);
    return etat(c, orb(pt(-18.1, 3.2, -8.2), [7.0, 13], [-0.25, 0.3], [4.2, 7.0], k, mel(42, 46, k), 0.42), 0.34);
  }),
  P("s09p6", t(HALL, MAMAN + ", la pastille d'or « 100 » sur la poitrine", "« Tu étais mon étage cent. » : le médaillon d'or, éclat final", "plan serré, poussée lente", "Texte lisible : 100 ; effets : éclat doré"), 8, 24, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-15.2, 3.9, -1.2), pt(-15.9, 3.7, -2.8), k), tete(c, "maman", -0.5), mel(34, 30, k), 0.5, 0.45), 0.36);
  }),

  // ============ SCÈNE 10 — l'appel à l'abonnement, la règle n°7, la question
  P("s10p1", t(IMM, "l'immeuble tout doré au crépuscule, la couronne qui rayonne", "« Abonne-toi, sinon l'immeuble t'oubliera. » : plan large calme", "plan très large, dérive lente", "Lumière : doré"), 9, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(0, 300, 700), pt(0, 320, 640), k), pt(0, 345, -6), 54, 0.5, 0.36), 0.3, { brume: [900, 2800] });
  }),
  P("s10p2", t(HALL, "la plaque du hall qui devient « RÈGLE N°7 — DEMAIN »", "« Règle numéro sept, demain. » : la plaque change", "plan fixe, rapprochement lent", "Texte lisible : RÈGLE N°7, DEMAIN"), 9, 4, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(22.5, 5.8, -1.5), pt(24.2, 5.6, -4.0), k), au(PLAQUE.p, 0, -0.1, 0), mel(46, 40, k), 0.5, 0.36), 0.34);
  }),
  P("s10p3", t(HALL, MAMAN + " et " + ZERO + " main dans la main", "« Et toi, que donnerais-tu » : ils nous regardent", "plan moyen fixe, de face", "Lumière : doré"), 9, 8, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-16.2, 4.6, 8.0), pt(-16.2, 4.4, 6.4), k), pt(-16.2, 3.0, -4.2), mel(42, 38, k), 0.5, 0.33), 0.34);
  }),
  P("s10p4", t(HALL + ", doré", MAMAN + " et " + ZERO + " main dans la main", "« pour protéger quelqu'un qui ne le saura jamais ? » : lent recul, le hall puis l'immeuble", "recul lent", "Lumière : doré"), 9, 13, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-16.2, 4.2, 5.0), pt(-16.2, 6.4, 18), k), pt(-16.2, 3.4, -4.2), mel(40, 48, k), 0.5, 0.34), 0.34);
  }),
];
void [ASC_X, BAL, BALANCE_HALL, DOCK, MIEN, ZF, cerceaux, cousinK, voitureV, secousseNiv];
