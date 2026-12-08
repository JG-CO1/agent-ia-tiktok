/**
 * « Allo doudou » — mise en scène plan par plan (récit : histoires/recits/allo-doudou.json). Chaque plan démarre sur un mot [scène, mot].
 * Lieux : LA PLACE ronde (mairie et sa tour à horloge au nord, banc de Théo au sud, rues et maisons pastel), et quatre dioramas éloignés :
 * la chambre de Théo (x = 400, z = 0), le bureau du maire (x = 400, z = 100), le hall de la mairie (x = 400, z = 200), la cuisine du souvenir (z = -900).
 * Images-clés : la grue d'ouverture (s01p1), le cadran figé et la cloche (s01p2, s02p1), la danse « Allo doudou » vue de face puis de côté puis du dessus (s01p3, s02p2-p5),
 * « Tous me regardent » (s02p6), le banc (s03), le tiroir et le mot (s04p2-p5), l'horloge arrêtée (s05p3), la lettre mot à mot (s06), la ville qui danse pour lui (s07),
 * le dessin derrière la lettre et la cuisine du souvenir (s08), Théo qui danse, la ville entière, maman en or, la grue finale (s09).
 * Les sujets (visages, texte à lire) restent au-dessus de la bande du sous-titre (écran à y ≈ 53 %) : sy ≤ 0,42.
 */
import type { PlanGen } from "../../types";
import { D, P, entre, lisse, mel, mel3, orb, secousse, viser, plus, type Cam, type V3 } from "../cam";
import type { EtatConte } from "../lib";
import { ambianceDe, coups, fondDe, lettreK, tiroirK } from "./Decor";
import { CADRAN, CLOCHE_P, HORLOGE_HALL, LETTRE_P, TIROIR, bu, cu, ch, ha, lieuDe, type Lieu } from "./monde";
import { BEBE_CUISINE, MAMAN_CUISINE, THEO_BANC9 } from "./histoire";
import { acteurAff } from "./persos";

type Ev = Record<string, number>;
const evD = (c: { data: unknown }) => (c.data as { ev: Ev }).ev;
const finV = (c: { data: unknown }) => (c.data as { fin: number }).fin;
type C = { T: number; p: number; t: number; d: number; data: unknown };
const bosse = (T: number, t0: number, dur: number) => Math.max(0, 1 - Math.abs(T - t0) / dur);
const PI = Math.PI;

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
const visage = (c: C, id: string, d: number, cote = 0, dh = 0.2): V3 => fA(c, id, [cote, hT(c, id) + dh, d]);
const m3 = (a: V3, b: V3, k: number) => mel3(a, b, k);
const L = (dx: number, dy: number, dz: number): V3 => [LETTRE_P[0] + dx, LETTRE_P[1] + dy, LETTRE_P[2] + dz];
const dessus = (p: V3, dx: number, dy: number, dz: number): V3 => [p[0] + dx, p[1] + dy, p[2] + dz];

function tremble(c: C, ev: Ev): number {
  const T = c.T;
  let a = 0;
  for (const t0 of coups(ev)) a += 0.03 * Math.max(0, 1 - Math.abs(T - t0 - 0.2) / 0.5);
  a += 0.012 * bosse(T, ev.toute9, 0.5);
  return a;
}

function etat(c: C, cam: Cam, vignette = 0.36, extra: { brume?: [number, number]; teinte?: [string, number]; flash?: [string, number] } = {}): EtatConte {
  const ev = evD(c);
  const T = c.T;
  const lieu: Lieu = lieuDe(cam.pos);
  const amb = ambianceDe(T, ev, lieu);
  const f = fondDe(amb);
  const sh = tremble(c, ev);
  const cam2 = sh > 0.002 && lieu === "place" ? { ...cam, pos: plus(cam.pos, secousse(T, sh)) } : cam;
  const [n0, n1] = extra.brume ?? (lieu === "place" ? [150, 620] : [40, 140]);
  const fx: EtatConte["fx"] = { vignette };
  if (extra.teinte) fx.teinte = extra.teinte;
  else if (lieu === "cuisine") fx.teinte = ["#FFC070", 0.12];
  else if (lieu === "chambre") fx.teinte = ["#3A4A9A", 0.12];
  const fl = 0.35 * bosse(T, ev.toute9 + 0.1, 0.4) + 0.3 * bosse(T, ev.voix - 0.4, 0.5);
  if (extra.flash) fx.flash = extra.flash;
  else if (fl > 0.02) fx.flash = ["#FFE7B8", fl];
  const fin = finV(c);
  if (T > fin - 0.8) fx.noir = lisse(entre(T, fin - 0.8, fin - 0.05));
  return { cam: cam2, brouillard: [f.brouillard, n0, n1], ciel: f.ciel, ambiance: amb, fx };
}
const t = (decor: string, persos: string, action: string, camera = "", extra = "") => `Décor : ${decor} | Personnages : ${persos} | Action : ${action}${camera ? ` | Caméra : ${camera}` : ""}${extra ? ` | ${extra}` : ""}`;

const PLACE = "grande place ronde pavée de couleurs, fanions, lampadaires, mairie et sa tour à horloge au nord, soleil bas orange";
const PLACE_J = "place ronde en plein jour, mairie et sa tour à horloge, ciel clair";
const BANC = "banc de bois au sud de la place, le dos des danseurs et la tour au fond";
const CHB = "chambre de Théo, nuit bleue à la fenêtre, lampe de chevet chaude, lit orange, bureau en bois";
const BUR = "bureau du maire en plein jour : grand bureau en bois, tapis rouge, bibliothèque, lampe verte, fenêtre ensoleillée";
const HALL = "hall de la mairie, damier, colonnes, grande horloge murale arrêtée, faisceau de poussière dorée";
const CUI = "cuisine du souvenir en lumière d'or : table à carreaux, guirlande d'ampoules, fenêtre dorée";
const T_THEO = "Théo, 10 ans, veste bleue";
const DANS = "les habitants (au moins douze, couleurs vives) et le maire à l'écharpe, Madame Lopez aux cheveux gris";
const PT_BANC: V3 = [-5, 1.9, 9.4];
const GRP: V3 = [0, 1.8, -4];
const NORD = (z: number): V3 => [0, 2.4, z];

export const PLANS: PlanGen[] = [
  // ============ SCÈNE 1 — la règle : la place qui danse à 17 h 17, Théo qui refuse
  P("s01p1", t(PLACE, "les habitants arrivent en courant sur la place, confettis qui tombent", "grue d'ouverture : la place en fête, le cadran de la tour, les fanions", "grue descendante depuis le sud-ouest, très haute au départ", "Lumière : soleil bas, ciel orange et bleu vif | Effets : confettis en petits cubes | Son : cloche lointaine, rumeur de fête"), 0, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3([-24, 64, 70], [-10, 30, 44], k), m3([0, 10, -14], [0, 8, -10], k), mel(54, 50, k), 0.5, 0.42), 0.4);
  }),
  P("s01p2", t(PLACE, "—", "le cadran de la tour de l'horloge, aiguilles figées à 17 h 17, la cloche du beffroi qui oscille", "poussée aérienne vers le cadran", "Son : tintement de cloche"), 0, 6, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3([7, 14.2, -3], [2.4, 14.6, -12.5], k), m3([0, 14.4, -22.1], [0, 14.6, -22.1], k), mel(48, 40, k), 0.5, 0.42), 0.4);
  }),
  P("s01p3", t(PLACE, DANS, "tout le monde se met à danser « Allo doudou » : déhanchements, pas de côté, bras, main à l'oreille", "travelling latéral bas, de face, à hauteur des visages", "Effets : confettis"), 0, 9, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3([-9, 1.7, -15.5], [9, 2.2, -15], k), m3([-3, 1.7, -5], [3, 1.9, -5], k), mel(60, 56, k), 0.5, 0.42), 0.4);
  }),
  P("s01p4", t(PLACE, "une habitante à chapeau rose, bras en l'air, qui sourit en dansant", "visage souriant en gros plan, la foule floue derrière", "plan serré, léger mouvement circulaire"), 0, 16, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(fA(c, "d2", [2.2, 2.9, 6.4]), fA(c, "d2", [1.4, 2.7, 5.2]), k), fA(c, "d2", [0, 2.5, 0]), mel(40, 36, k), 0.5, 0.4), 0.42);
  }),
  P("s01p5", t(PLACE + ", " + BANC, T_THEO + " assis sur le banc, la foule qui danse très loin derrière lui", "Théo petit au premier plan, seul, et toute la ville qui danse sans lui", "plan large depuis le sud, léger recul", "Lumière : rasante, longue ombre de Théo"), 0, 21, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3([-2.6, 2.4, 16.5], [0.6, 3.0, 18.5], k), m3([-5, 1.7, 8.6], [-3, 1.9, 2], k), mel(48, 52, k), 0.5, 0.42), 0.4);
  }),
  P("s01p6", t(BANC, T_THEO + " le visage fermé, les bras qui se croisent", "plan serré sur son visage buté : « Moi, je refuse »", "plan fixe, très léger rapprochement", "Lumière : douce, contre-jour orange sur les cheveux"), 0, 23, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(visage(c, "theo", 6.6, 0.9), visage(c, "theo", 5.4, 0.5), k), tete(c, "theo"), mel(32, 28, k), 0.5, 0.4), 0.45);
  }),
  P("s01p7", t(BANC, T_THEO + ", bras croisés", "ses bras croisés, ses poings serrés : « depuis trois ans »", "poussée en plongée légère sur le buste", "Son : un seul silence"), 0, 26, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(fA(c, "theo", [3.6, 3.0, 5.6]), fA(c, "theo", [2.4, 2.6, 4.3]), k), fA(c, "theo", [0, 1.9, 0]), mel(40, 36, k), 0.5, 0.4), 0.45);
  }),

  // ============ SCÈNE 2 — la danse : cloches, déhanchés, pas de côté, bras, main à l'oreille, tous se retournent
  P("s02p1", t(PLACE, "—", "la cloche du beffroi se balance à pleine volée, la tour vue d'en bas", "plongée-contre-plongée sur le beffroi", "Son : volée de cloche"), 1, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3([3.5, 25.5, -10.5], [1.5, 24.8, -15.5], k), m3([0, 23.6, -26.1], [0, 23.8, -26.1], k), mel(40, 34, k), 0.5, 0.42), 0.4);
  }),
  P("s02p2", t(PLACE, DANS, "les voisins se déhanchent d'un même mouvement, rangées bien alignées", "plan de face, léger recul", "Effets : confettis"), 1, 4, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3([0, 4.2, -19.2], [0, 5.2, -21.0], k), m3([0, 1.3, -3.5], [0, 1.3, -3.5], k), mel(60, 62, k), 0.5, 0.42), 0.4);
  }),
  P("s02p3", t(PLACE, DANS, "ils glissent tous sur le côté, pas décalés", "travelling latéral rapide à hauteur de hanches"), 1, 8, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3([-12, 1.5, -18], [10, 1.8, -18], k), m3([-8, 1.7, -5], [8, 1.7, -5], k), 54, 0.5, 0.42), 0.4);
  }),
  P("s02p4", t(PLACE, DANS, "bras qui balancent d'un côté à l'autre, vus d'en haut : la place devient un motif de couleurs", "orbite haute, en plongée", "Effets : confettis"), 1, 12, (c) => {
    return etat(c, orb([0, 1.5, -4], [14, 11], [PI - 0.45, PI + 0.35], [12, 14], lisse(c.p), 52, 0.42), 0.4);
  }),
  P("s02p5", t(PLACE, DANS + " : main à l'oreille, comme pour téléphoner", "toute la place lève la main à l'oreille, anneaux dorés d'appel", "montée de grue lente, de face", "Effets : anneaux dorés autour des mains | Son : petite sonnerie lointaine"), 1, 16, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3([-5.5, 0.9, -12.5], [-1.5, 4.2, -11], k), m3([-1.5, 2.4, -4.5], [0.5, 2.6, -4.5], k), mel(54, 58, k), 0.5, 0.42), 0.4);
  }),
  P("s02p6", t(PLACE + ", " + BANC, T_THEO + " au premier plan, de face ; derrière lui, tous les danseurs se retournent d'un coup", "« Tous me regardent » : les habitants se tournent vers Théo, immobiles", "plan fixe derrière-devant, léger recul", "Lumière : contre-jour orange"), 1, 24, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3([-3.4, 2.4, 16.0], [-3.9, 2.5, 17.2], k), m3([-5, 1.9, 9.4], [-4.6, 2.0, 5], k), mel(48, 52, k), 0.5, 0.4), 0.42);
  }),

  // ============ SCÈNE 3 — le refus : le banc, Madame Lopez, « maman est morte »
  P("s03p1", t(PLACE + ", " + BANC, T_THEO + " immobile, la ville s'est arrêtée de danser et le regarde de loin", "Théo seul sur son banc, bras croisés", "plan large de côté, léger travelling", "Lumière : soir, ombres longues"), 2, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3([-13.5, 2.6, 16.5], [-12.0, 2.4, 15.0], k), m3([-4, 1.6, 8.0], [-4, 1.7, 7.4], k), mel(52, 46, k), 0.5, 0.42), 0.4);
  }),
  P("s03p2", t(BANC, T_THEO + ", les bras croisés", "gros plan sur les bras croisés et les épaules raides", "plan serré, rapprochement lent", "Lumière : douce"), 2, 5, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(fA(c, "theo", [1.8, 2.8, 4.6]), fA(c, "theo", [1.0, 2.4, 3.6]), k), fA(c, "theo", [0, 1.9, 0.2]), mel(38, 34, k), 0.5, 0.4), 0.45);
  }),
  P("s03p3", t(PLACE + ", " + BANC, "Madame Lopez (cheveux gris, gilet violet) quitte la danse, vient près du banc et soupire", "elle traverse la place, s'arrête devant Théo et soupire, les épaules qui retombent", "travelling d'accompagnement de côté, puis plan moyen sur elle", "Son : un soupir"), 2, 8, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3([-8.8, 2.4, 3.8], [-6.2, 2.4, 11.8], k), m3(fA(c, "lopez", [0, 1.8, 0]), fA(c, "lopez", [0, 2.2, 0]), 1), mel(46, 38, k), 0.5, 0.42), 0.42);
  }),
  P("s03p4", t(BANC, "Madame Lopez, de trois quarts, le doigt levé ; Théo au premier plan flou", "elle gronde doucement : « Théo, tu as oublié quelqu'un »", "plan moyen sur Lopez par-dessus l'épaule de Théo", "Lumière : douce, chaude sur son visage"), 2, 13, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3([-5.8, 3.0, 14.0], [-5.2, 2.9, 13.0], k), tete(c, "lopez"), mel(42, 38, k), 0.5, 0.4), 0.42);
  }),
  P("s03p5", t(BANC, T_THEO + " : yeux humides, la main sur le cœur", "« Mais maman est morte » : il pose la main sur sa poitrine, le silence tombe", "gros plan, lent rapprochement ; la ville est floue et muette derrière", "Lumière : froide et douce | Son : silence, la musique se retire"), 2, 17, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(visage(c, "theo", 7.4, 1.0), visage(c, "theo", 5.6, 0.4), k), tete(c, "theo"), mel(32, 26, k), 0.5, 0.38), 0.5);
  }),
  P("s03p6", t(PLACE + ", " + BANC, T_THEO + " de profil, seul, tous les autres loin derrière", "« je n'ai rien oublié » : Théo, droit, le regard qui ne baisse pas", "travelling latéral lent, profil", "Lumière : soir doré"), 2, 26, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(fA(c, "theo", [-5.4, 2.6, 2.2]), fA(c, "theo", [-4.6, 2.6, 3.8]), k), tete(c, "theo", 0.1), mel(38, 34, k), 0.5, 0.4), 0.46);
  }),

  // ============ SCÈNE 4 — le tiroir : le téléphone jouet orange et le mot de maman
  P("s04p1", t(CHB, T_THEO + " entre dans sa chambre et marche vers son bureau", "la chambre de nuit, la lune à la fenêtre, la lampe de chevet", "plan large depuis le coin, léger travelling", "Lumière : bleue à la fenêtre, lampe chaude | Son : grillons, pas"), 3, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(ch(-4.9, 4.9, 4.4), ch(-4.3, 4.5, 3.8), k), m3(ch(2.6, 1.6, -1.2), ch(3.0, 1.3, -1.6), k), mel(66, 60, k), 0.5, 0.42), 0.4);
  }),
  P("s04p2", t(CHB, T_THEO + " tire le tiroir du bureau", "le tiroir qui s'ouvre sous ses mains", "plan serré en plongée sur le tiroir", "Son : le bois qui glisse"), 3, 4, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(ch(0.6, 2.8, 0.9), ch(1.4, 2.5, 0.2), k), m3(ch(4.0, 0.7, -2.0), ch(3.9, 0.7, -2.0), k), mel(46, 38, k), 0.5, 0.42), 0.4);
  }),
  P("s04p3", t(CHB, T_THEO + ", yeux grands ouverts", "il découvre quelque chose au fond du tiroir et le prend", "plan serré sur son visage et ses mains, légère plongée", "Lumière : lampe chaude sur le visage"), 3, 6, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(ch(4.9, 3.1, 0.3), ch(4.6, 2.9, 0.0), k), m3(fA(c, "theo", [0, 1.7, 0.4]), fA(c, "theo", [0, 1.8, 0.5]), k), mel(42, 38, k), 0.5, 0.4), 0.4);
  }),
  P("s04p4", t(CHB, "le téléphone jouet orange dans la main de Théo, puis le tiroir et le mot posé dedans", "gros plan sur le téléphone orange, puis la caméra glisse jusqu'au mot", "plan macro, glissement vers le tiroir", "Lumière : l'orange qui ressort sur le bois"), 3, 10, (c) => {
    const k = lisse(c.p);
    const kk = lisse(entre(c.p, 0.4, 0.95));
    const tray: V3 = ch(3.45, 0.8, -2.0);
    const hand = fA(c, "theo", [-0.2, 1.7, 1.0]);
    return etat(c, viser(m3(ch(4.7, 2.9, -0.4), dessus(tray, 0.1, 2.7, 1.9), kk), m3(hand, tray, kk), mel(38, 40, kk), 0.5, 0.4 + 0 * k), 0.4);
  }),
  P("s04p5", t(CHB, "le mot jaune de maman dans le tiroir : « Pour mon doudou. Appelle-moi quand tu veux. » écrit mot à mot", "le papier jaune, l'écriture de maman qui se forme mot à mot", "plan macro en plongée, poussée très lente", "Lumière : douce et chaude | Son : stylo, note de piano"), 3, 17, (c) => {
    const k = lisse(c.p);
    const ev = evD(c);
    const tray: V3 = [TIROIR.p[0] - tiroirK(c.T, ev) * TIROIR.ouvertureMax + 0.5, 0.8, TIROIR.p[2] - 0.05];
    return etat(c, viser(m3(dessus(tray, 0.0, 2.6, 1.7), dessus(tray, 0.0, 2.3, 1.45), k), dessus(tray, 0, 0, -0.1), mel(40, 36, k), 0.5, 0.4), 0.38);
  }),
  P("s04p6", t(CHB, T_THEO + " serre le téléphone jouet orange contre lui, le mot sur le bureau", "« Appelle-moi quand tu veux » : le sourire tremblant de Théo", "la caméra monte du mot jusqu'à son visage", "Lumière : lampe chaude, bleu de la nuit"), 3, 21, (c) => {
    const k = lisse(c.p);
    const ev = evD(c);
    const tray: V3 = [TIROIR.p[0] - tiroirK(c.T, ev) * TIROIR.ouvertureMax + 0.5, 0.8, TIROIR.p[2] - 0.05];
    return etat(c, viser(m3(dessus(tray, 0.0, 2.3, 1.45), visage(c, "theo", 2.8, 0.5), k), m3(tray, tete(c, "theo"), k), mel(38, 30, k), 0.5, 0.4), 0.42);
  }),

  // ============ SCÈNE 5 — la mairie : l'horloge arrêtée, le bureau du maire, la lettre
  P("s05p1", t(PLACE_J, "place déserte, quelques pigeons", "le lendemain : la mairie en plein jour, la tour et son cadran figé", "plan large depuis le sud, grue lente", "Lumière : ciel clair du matin"), 4, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3([0, 16, 58], [0, 10.5, 46], k), m3([0, 9, -22], [0, 8, -22], k), mel(50, 46, k), 0.5, 0.42), 0.34);
  }),
  P("s05p2", t(PLACE_J, T_THEO + " de dos, monte les marches de la mairie en regardant autour de lui", "Théo se glisse vers la grande porte", "travelling arrière-suivi, derrière lui", "Lumière : matin clair"), 4, 4, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(fA(c, "theo", [3.2, 4.6, -8.5]), m3(tete(c, "theo", -1.0), tete(c, "theo", 0.2), k), mel(48, 44, k), 0.5, 0.42), 0.38);
  }),
  P("s05p3", t(HALL, T_THEO + " de dos dans le hall vide ; la grande horloge murale arrêtée à 17 h 17", "il lève la tête : l'horloge est arrêtée depuis l'enterrement, les aiguilles figées", "cadrage serré sur le cadran, puis descente derrière Théo", "Lumière : faisceau de poussière dorée | Son : silence, un tic-tac absent"), 4, 8, (c) => {
    const k = lisse(entre(c.p, 0.4, 0.95));
    const clock = HORLOGE_HALL.p;
    const a = viser(dessus(clock, 1.6, -0.2, 4.3), dessus(clock, 0, 0, 0), 34, 0.5, 0.42);
    const b = viser(fA(c, "theo", [1.6, 3.6, -5.0]), dessus(clock, 0, -1.6, 0), 54, 0.5, 0.4);
    return etat(c, { pos: m3(a.pos, b.pos, k), look: m3(a.look, b.look, k), fov: mel(a.fov, b.fov, k) }, 0.42);
  }),
  P("s05p4", t(BUR, T_THEO + " entre dans le bureau du maire et s'arrête devant le grand bureau", "il avance vers le bureau où une enveloppe est posée", "plan large depuis la bibliothèque, léger travelling", "Lumière : soleil de la fenêtre"), 4, 13, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(bu(-3.9, 3.8, -3.4), bu(-3.3, 3.5, -2.9), k), m3(bu(0, 1.4, 1.8), bu(0.2, 1.5, 2.2), k), mel(60, 54, k), 0.5, 0.42), 0.38);
  }),
  P("s05p5", t(BUR, "la lettre posée sur le buvard vert, le papier clair", "la lettre de maman, en gros plan, dans un rai de lumière", "plongée verticale, poussée lente", "Lumière : faisceau doré sur le papier"), 4, 18, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(L(0.4, 5.2, 1.9), L(0.1, 4.4, 1.3), k), L(0, 0, 0.4), mel(46, 42, k), 0.5, 0.42), 0.36);
  }),

  // ============ SCÈNE 6 — la lettre, écrite mot à mot
  P("s06p1", t(BUR, "la lettre sur le bureau ; l'écriture de maman apparaît mot à mot", "plan large vers le plan serré sur la lettre : « Je ne pourrai plus appeler mon fils »", "poussée lente vers la lettre", "Son : plume sur le papier"), 5, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(bu(-3.4, 3.8, -1.8), L(0.1, 4.6, 1.2), k), m3(L(0, 0.4, 0.5), L(0, 0, 0.3), k), mel(54, 44, k), 0.5, 0.42), 0.36);
  }),
  P("s06p2", t(BUR, T_THEO + " penché sur la lettre, qui lit en retenant son souffle", "« chaque jour à dix-sept heures dix-sept » : ses yeux suivent les lignes", "plan serré sur son visage, par-dessus la lettre", "Lumière : soleil de côté"), 5, 11, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(visage(c, "theo", 5.2, -1.0, -0.6), visage(c, "theo", 4.2, -0.6, -0.6), k), tete(c, "theo", -0.6), mel(32, 28, k), 0.5, 0.4), 0.42);
  }),
  P("s06p3", t(BUR, "le milieu de la lettre : « Alors appelez-le pour moi. »", "les mots qui s'écrivent seuls sur le papier", "plan macro en plongée oblique, léger glissement", "Lumière : douce"), 5, 17, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(L(-0.6, 4.8, 1.6), L(0.2, 4.6, 1.5), k), L(0, 0, 0.7), 44, 0.5, 0.4), 0.36);
  }),
  P("s06p4", t(BUR, "« Dansez, jusqu'à ce qu'il se souvienne. »", "le mot « Dansez » qui s'écrit, puis la phrase", "plan macro, glissement latéral au-dessus du papier", "Lumière : chaude"), 5, 21, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(L(0.7, 4.7, 1.5), L(-0.3, 4.6, 1.7), k), L(0, 0, 0.9), 44, 0.5, 0.4), 0.36);
  }),
  P("s06p5", t(BUR, T_THEO + ", les yeux qui brillent", "il lit « jusqu'à ce qu'il se souvienne » et un sourire passe", "gros plan sur le visage, léger mouvement", "Lumière : chaude sur la joue"), 5, 24, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(visage(c, "theo", 4.6, 1.0, -0.6), visage(c, "theo", 3.6, 0.4, -0.6), k), tete(c, "theo", -0.6), mel(26, 22, k), 0.5, 0.38), 0.46);
  }),
  P("s06p6", t(BUR, T_THEO + ", la main sur la bouche", "« Celui qui refusera aura oublié mon garçon » : il porte la main à sa bouche", "plan serré, plongée légère, rapprochement", "Lumière : froide, ombre sur les yeux | Son : un souffle"), 5, 27, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(visage(c, "theo", 4.4, -0.7, -0.5), visage(c, "theo", 3.4, -0.3, -0.5), k), tete(c, "theo", -0.6), mel(30, 25, k), 0.5, 0.38), 0.5);
  }),
  P("s06p7", t(BUR, "la fin de la lettre : « mon garçon. »", "les derniers mots, puis la signature, le papier qui tremble", "plan macro en plongée, retrait", "Lumière : chaude"), 5, 32, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(L(0.1, 4.6, 2.0), L(0.1, 5.1, 2.1), k), L(0, 0, 1.3), mel(42, 46, k), 0.5, 0.4), 0.36);
  }),

  // ============ SCÈNE 7 — la vérité : toute la ville dansait pour lui
  P("s07p1", t(PLACE + ", " + BANC, T_THEO + " (de face) sur son banc, au premier plan ; derrière lui, les habitants dansent tournés vers lui", "toute la ville danse pour Théo, face au banc", "plan large derrière-devant, léger travelling", "Lumière : soir doré | Effets : confettis"), 6, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3([-9.0, 2.6, 16.2], [-7.4, 2.8, 15.0], k), m3([-3, 2.2, -1], [-3, 2.2, 1], k), mel(56, 52, k), 0.5, 0.42), 0.4);
  }),
  P("s07p2", t(BUR, T_THEO + " à la lettre, le regard qui change", "« dansait pour moi » : le visage de Théo qui comprend", "plan serré, léger rapprochement", "Lumière : soleil de côté"), 6, 3, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(visage(c, "theo", 4.8, 1.0, -0.6), visage(c, "theo", 3.8, 0.6, -0.6), k), tete(c, "theo", -0.2), mel(30, 26, k), 0.5, 0.4), 0.44);
  }),
  P("s07p3", t(PLACE, DANS + ", tournés vers le banc", "« Chaque main à l'oreille était un appel » : tous lèvent la main à l'oreille, anneaux dorés", "travelling bas avec montée, face aux danseurs", "Effets : anneaux dorés d'appel, confettis | Lumière : soir"), 6, 6, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3([-2.6, 1.0, 8.0], [3.0, 2.4, 6.2], k), m3([0, 2.2, -2], [0.5, 2.5, -2], k), mel(52, 56, k), 0.5, 0.42), 0.4);
  }),
  P("s07p4", t(PLACE + ", " + BANC, T_THEO + " (double sur le banc) en gros plan, la ville floue qui danse pour lui", "« pour que je ne sois jamais seul à cette heure-là » : Théo entouré sans le savoir", "plan serré de face, poussée lente", "Lumière : soir doré, halo"), 6, 13, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(visage(c, "theoB", 4.8, 1.0), visage(c, "theoB", 3.2, 0.5), k), tete(c, "theoB"), mel(32, 26, k), 0.5, 0.4), 0.46);
  }),
  P("s07p5", t(PLACE + ", " + BANC, "Théo sur son banc, les danseurs en cercle autour de lui, tournés vers lui", "« La personne oubliée » : le cercle de la ville autour du garçon", "orbite montante autour du banc", "Lumière : soir doré | Effets : confettis"), 6, 23, (c) => {
    return etat(c, orb([-5, 1.6, 8.0], [11, 15], [0.1, 0.9], [6, 12], lisse(c.p), 54, 0.42), 0.4);
  }),
  P("s07p6", t(BUR, T_THEO + " face à la lettre, le menton qui tremble", "« c'était moi » : la révélation, un seul souffle", "gros plan, quasi immobile", "Lumière : douce | Son : silence"), 6, 26, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(visage(c, "theo", 3.8, 0.8, -0.6), visage(c, "theo", 3.0, 0.4, -0.6), k), tete(c, "theo", -0.1), mel(26, 22, k), 0.5, 0.38), 0.52);
  }),

  // ============ SCÈNE 8 — le souvenir : le dessin derrière la lettre, la cuisine, maman et bébé qui dansent
  P("s08p1", t(BUR, "la lettre se retourne d'un geste : au dos, un dessin d'enfant", "« Derrière la lettre, un dessin » : le papier se soulève et se retourne", "plongée verticale, grue légère", "Lumière : chaude | Son : froissement de papier"), 7, 0, (c) => {
    const k = lisse(c.p);
    const ev = evD(c);
    const l = lettreK(c.T, ev);
    return etat(c, viser(m3(L(0.1, 5.4, 2.0), L(0.1, 4.6 + l.leve * 0.2, 1.6), k), L(0, l.leve * 0.8, 0.5), mel(44, 42, k), 0.5, 0.4), 0.36);
  }),
  P("s08p2", t(BUR, "le dessin au dos de la lettre : une femme et un bébé qui dansent, un téléphone jouet à l'oreille", "« maman et moi, bébé » : le dessin d'enfant en gros plan", "plan macro, poussée lente sur les deux silhouettes", "Lumière : chaude"), 7, 8, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(L(0.1, 4.4, 1.7), L(0.1, 3.6, 1.4), k), L(0, 0, 0.4), mel(40, 34, k), 0.5, 0.4), 0.38);
  }),
  P("s08p3", t(CUI, "maman (robe jaune, cheveux châtains) et bébé Théo (combinaison orange) dansent dans la cuisine", "« qui dansons dans la cuisine » : le dessin prend vie, ils se déhanchent ensemble", "plan large de trois quarts, léger travelling", "Lumière : or du soir par la fenêtre | Effets : poussière dorée"), 7, 10, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(cu(2.9, 3.0, -3.4), cu(1.6, 2.7, -3.0), k), m3(cu(0, 1.6, 1.6), cu(0, 1.7, 1.6), k), mel(56, 50, k), 0.5, 0.42), 0.36);
  }),
  P("s08p4", t(CUI, "bébé Théo, un téléphone jouet orange à l'oreille, qui rit", "« un téléphone jouet à l'oreille » : le bébé, tout près", "gros plan à hauteur de bébé, léger arc", "Lumière : or"), 7, 15, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(visage(c, "bebe", 5.4, -1.4, 0.1), visage(c, "bebe", 4.2, -0.8, 0.1), k), tete(c, "bebe"), mel(34, 28, k), 0.5, 0.4), 0.4);
  }),
  P("s08p5", t(CUI, "maman et bébé, qui dansent main à l'oreille", "« Notre dernier souvenir » : maman et son fils dansent au centre de la cuisine", "orbite lente autour d'eux", "Lumière : or | Effets : poussière dorée"), 7, 20, (c) => {
    return etat(c, orb(cu(0, 1.7, 1.6), [5.0, 4.4], [PI + 0.7, PI - 0.5], [2.9, 3.2], lisse(c.p), 52, 0.42), 0.38);
  }),
  P("s08p6", t(CUI, "maman souriante et bébé, dans la dernière pose de la danse", "« c'est cette danse » : maman se penche vers lui, un geste de tendresse", "plan serré de face, très léger rapprochement", "Lumière : or, halo chaud | Son : accord doux"), 7, 23, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(cu(0.9, 3.0, -3.6), cu(0.7, 2.8, -3.0), k), m3(cu(-0.3, 1.9, 1.6), cu(-0.3, 1.9, 1.6), k), mel(42, 37, k), 0.5, 0.4), 0.4);
  }),

  // ============ SCÈNE 9 — l'appel : Théo se lève et danse, toute la ville pleure en souriant, maman en or
  P("s09p1", t(PLACE, DANS + ", resserrés autour du banc", "dix-sept heures dix-sept : la cloche sonne, la place s'anime", "plan large depuis l'est, grue basse puis montante", "Lumière : soleil bas rouge-orange | Effets : confettis | Son : volée de cloche"), 8, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3([-17, 9, -10], [-12, 6.5, -4], k), m3([-4, 3, 5], [-4, 3.4, 5], k), mel(54, 52, k), 0.5, 0.42), 0.4);
  }),
  P("s09p2", t(PLACE + ", " + BANC, T_THEO + " se lève du banc, fait un pas, puis glisse sur le côté avec les autres", "« Je me lève, je glisse » : Théo rejoint la danse", "plan moyen à hauteur de visage, de face puis de dos", "Lumière : soir orange"), 8, 3, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3([-3.0, 1.9, 14.8], [-3.8, 2.3, 13.8], k), m3(PT_BANC, dessus(THEO_BANC9, 0, 2.0, 0), k), mel(46, 44, k), 0.5, 0.42), 0.4);
  }),
  P("s09p3", t(PLACE, T_THEO + " et les habitants resserrés, tous qui balancent les bras ensemble", "« je balance les bras » : Théo danse au milieu de la ville", "travelling de face, bas, à hauteur d'enfant", "Effets : confettis | Lumière : orange"), 8, 9, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3([-8.5, 2.0, -8], [-4.5, 2.2, -4], k), m3(THEO_BANC9, [-5, 2.2, 7.5], k), mel(52, 46, k), 0.5, 0.42), 0.4);
  }),
  P("s09p4", t(PLACE, T_THEO + ", le téléphone jouet orange à l'oreille, anneaux dorés", "« je lève la main à l'oreille » : Théo, le téléphone jouet à l'oreille, sourit", "plan serré, léger arc autour de lui", "Lumière : orange, halo | Effets : anneaux dorés d'appel"), 8, 12, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(fA(c, "theo", [1.8, 2.6, 4.2]), fA(c, "theo", [0.8, 2.5, 3.2]), k), tete(c, "theo", 0.05), mel(32, 26, k), 0.5, 0.4), 0.44);
  }),
  P("s09p5", t(PLACE, DANS + " et Théo, tous retournés vers le sud, la main à l'oreille", "« Toute la ville pleure » : tous se tournent, anneaux dorés, la lumière qui devient dorée", "plan large d'en haut, de face, montée de grue", "Lumière : bascule vers l'or | Effets : anneaux dorés, confettis, pétales dorés"), 8, 18, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3([6.5, 4.5, 15.0], [-1.5, 8.0, 17.5], k), m3([-4, 1.8, 4], [-4, 2.0, 4], k), mel(56, 52, k), 0.5, 0.42), 0.4);
  }),
  P("s09p6", t(PLACE, "Madame Lopez et des habitants, en larmes, souriants ; puis Théo", "« en souriant » : les visages rieurs et mouillés de larmes, enchaînés jusqu'à Théo", "gros plan sur Lopez puis glissement vers Théo", "Lumière : or | Effets : larmes brillantes"), 8, 22, (c) => {
    const k = lisse(entre(c.p, 0.35, 0.95));
    const lop = tete(c, "lopez", 0.1);
    const th = tete(c, "theo", 0.05);
    return etat(c, viser(m3(dessus(lop, 1.2, 0.1, 4.0), dessus(th, -0.5, 0.1, 3.6), k), m3(lop, th, k), mel(32, 28, k), 0.5, 0.4), 0.44);
  }),
  P("s09p7", t(PLACE + ", " + BANC, T_THEO + " et, à côté de lui, la silhouette dorée et translucide de maman (robe jaune, cheveux châtains)", "« quelle voix » : maman apparaît en lumière dorée à côté de Théo, il la sent", "plan serré de face, très lente poussée", "Lumière : or éclatant, halo | Son : accord doré"), 8, 27, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3([-2.4, 4.0, 15.6], [-3.4, 3.2, 13.0], k), m3([-5.3, 2.1, 8.4], [-5.3, 2.1, 8.4], k), mel(46, 40, k), 0.5, 0.4), 0.42);
  }),
  P("s09p8", t(PLACE, "Théo, maman en or et toute la ville, de plus en plus petits sous la lumière dorée", "« une dernière fois ? » : la caméra s'élève au-dessus de la place, pétales dorés, fondu au noir", "grande grue montante et recul", "Lumière : or | Effets : pétales dorés | Son : accord final"), 8, 32, (c) => {
    const k = lisse(c.p);
    return etat(c, viser([-9.5 + 5.5 * k, 3.6 + 30.4 * Math.sqrt(k), 14.5 + 31.5 * k * k] as V3, m3([-5.3, 2.0, 8.4], [-3, 3.0, 2.0], k), mel(48, 56, k), 0.5, 0.42), 0.42);
  }),
];

void [CADRAN, CLOCHE_P, ha, ch, MAMAN_CUISINE, BEBE_CUISINE, NORD];
