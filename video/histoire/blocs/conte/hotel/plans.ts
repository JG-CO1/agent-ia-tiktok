/**
 * « Chambre 31 » — mise en scène plan par plan (récit : histoires/recits/hotel-chambre31.json). Six lieux : la façade (scènes 1, 9), le hall (scènes 1, 2, 4, 5, 7),
 * le restaurant (scène 3), le couloir du 3e étage et la chambre 31 (scènes 1, 7, 8, 9), la cabine d'ascenseur (scène 5) et la cave aux archives (scènes 6, 7).
 * Images-clés : la règle en carte-titre (s01p1), la clé 31 intacte (s02p7), la chaise haute (s03p2-p3), la fiche lue mot à mot (s06p4-p9), la lettre (s08p6-p8),
 * la montée finale sur la façade à l'aube (s09p6). Chaque coupe tombe 0,06 s avant le mot qui la motive ; la caméra n'entre jamais dans un mur ni dans une tête.
 */
import type { PlanGen } from "../../types";
import { D, P, entre, lisse, mel, mel3, plus, secousse, viser, type Cam, type V3 } from "../cam";
import type { EtatConte } from "../lib";
import { acteurAff } from "./persos";
import { ca, co, crochetCle, cv, ex, ha, re, type Lieu } from "./monde";
import { eclat, zChariot } from "./temps";

type Ev = Record<string, number>;
type C = { T: number; p: number; data: unknown };
const P_R = crochetCle(31);
const evD = (c: { data: unknown }) => (c.data as { ev: Ev }).ev;

/** Point dans le repère de l'acteur DESSINÉ (cap, pose retouchés) : +z devant lui, -x sa droite. */
function relA(c: C, id: string, v: V3): V3 {
  const a = acteurAff(D(c as never), id, c.T);
  if (!a) return v;
  const e = a.echelle;
  return [a.p[0] + (v[0] * Math.cos(a.ry) + v[2] * Math.sin(a.ry)) * e, a.p[1] + v[1] * e, a.p[2] + (-v[0] * Math.sin(a.ry) + v[2] * Math.cos(a.ry)) * e];
}
const G = (c: C, v: V3): V3 => relA(c, "gabriel", v);
const Pa = (c: C, v: V3): V3 => relA(c, "paul", v);
const posA = (c: C, id: string): V3 => acteurAff(D(c as never), id, c.T)?.p ?? [0, 0, 0];
/** Travelling doux entre deux cadrages (positions, points visés, ouverture). */
function trav(c: C, a: V3, b: V3, ta: V3, tb: V3, fov: [number, number], sy = 0.42, sx = 0.5): Cam {
  const k = lisse(c.p);
  return viser(mel3(a, b, k), mel3(ta, tb, k), mel(fov[0], fov[1], k), sx, sy);
}
/** Visage de Gabriel ou de Paul : la caméra se place dans le repère de l'acteur (de `a` à `b`), regard sur la tête. */
function face(c: C, id: string, a: V3, b: V3, fov: [number, number], sy = 0.42, cible = 2.35, sx = 0.5, K?: number): Cam {
  const k = lisse(c.p);
  const fv = mel(fov[0], fov[1], k);
  const tf = Math.tan((fv * Math.PI) / 360);
  // a, b = positions de caméra « serrées » dans le repère de l'acteur. En portrait, la tête de l'avatar (0,9 de large) doit rester entière :
  // on convertit la distance d'origine en hauteur visible puis on recule (hv = 1,35·hv0 + 0,85, borné) ; K impose un facteur d'échelle direct.
  const sc = (v: V3, tfk: number): V3 => {
    const dx = v[0], dy = v[1] - cible, dz = v[2];
    const d0 = Math.hypot(dx, dy, dz) || 1;
    let d1: number;
    if (K !== undefined) d1 = d0 * K;
    else {
      const hv0 = 2 * d0 * tfk;
      const hv1 = Math.min(3.4, Math.max(1.5, 1.35 * hv0 + 0.85));
      d1 = hv1 / (2 * tfk);
    }
    const m = d1 / d0;
    return [dx * m, cible + dy * m, dz * m];
  };
  const p0 = relA(c, id, sc(a, Math.tan((fov[0] * Math.PI) / 360)));
  const p1 = relA(c, id, sc(b, Math.tan((fov[1] * Math.PI) / 360)));
  void tf;
  return viser(mel3(p0, p1, k), relA(c, id, [0, cible, 0]), fv, sx, sy);
}

// ------------------------------------------------------------------ Ambiances
const mixHex = (a: string, b: string, k: number): string => {
  const f = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = f(a);
  const B = f(b);
  return `#${A.map((x, i) => Math.round(x + (B[i] - x) * k).toString(16).padStart(2, "0")).join("")}`;
};
const FOND: Record<string, [[string, number, number], string]> = {
  ext: [["#0B1230", 150, 600], "#0A0F22"],
  hall: [["#1B0F0A", 100, 260], "#140A08"],
  resto: [["#1A0F0C", 100, 260], "#140A08"],
  couloir: [["#150B0B", 80, 190], "#100808"],
  chambre: [["#1B120E", 70, 170], "#120C0A"],
  cabine: [["#0B0A10", 26, 80], "#0B0A10"],
  cave: [["#1A1712", 55, 120], "#12100C"],
};
function etat(c: C, lieu: Lieu | "chambre", cam: Cam, vignette = 0.42, extra: Partial<EtatConte> = {}): EtatConte {
  const ev = evD(c);
  let [brouillard, ciel] = FOND[lieu];
  let teinte: [string, number] | undefined;
  let flash: [string, number] | undefined;
  if (lieu === "ext") {
    const aube = lisse(entre(c.T, ev.aube + 1.0, ev.aube + 5.5));
    brouillard = [mixHex("#0B1230", "#E9A98C", aube), 150, 600];
    ciel = mixHex("#0A0F22", "#B07A9C", aube);
    if (aube > 0.05) teinte = ["#FFB98A", 0.1 * aube];
  }
  if (c.T >= ev.s7 && c.T < ev.s8) {
    teinte = ["#8FA6D8", 0.12];
    const ecl = eclat(c.T, ev);
    if (lieu === "chambre" || lieu === "couloir") flash = ["#E6EEFF", Math.min(0.55, ecl * 0.6)];
  }
  if (c.T >= ev.s8 && lieu !== "ext") teinte = ["#FFC36B", 0.07];
  // léger tremblement de la cabine pendant la descente
  const sh = lieu === "cabine" && c.T > ev.etage + 0.9 && c.T < ev.cave + 0.3 ? 0.035 : 0;
  const cam2 = sh > 0 ? { ...cam, pos: plus(cam.pos, secousse(c.T, sh)) } : cam;
  return { cam: cam2, brouillard, ciel, ...extra, fx: { vignette, ...(teinte ? { teinte } : {}), ...(flash && flash[1] > 0.01 ? { flash } : {}), ...(extra.fx ?? {}) } };
}
const t = (decor: string, perso: string, action: string, camera: string, lumiere: string, effets: string, son: string) => `Décor : ${decor} | Personnages : ${perso} | Action/expressions : ${action} | Caméra : ${camera} | Lumière : ${lumiere} | Effets : ${effets} | Son : ${son}`;

const FACADE = "façade Art déco de l'hôtel (calcaire et or, tours en gradins, éventail doré, marquise bordeaux, enseigne verticale HÔTEL) sur l'avenue de nuit";
const HALL = "grand hall de nuit : damier de marbre, colonnes vert bouteille, comptoir de la réception, panneau de clés, horloge dorée, lustres, ascenseur à grille de laiton";
const RESTO = "restaurant Art déco : nappes crème, bougies, lustres, fenêtres cintrées sur la nuit, chaise haute dressée à la table du fond";
const COULOIR = "couloir du 3e étage : moquette bordeaux et or, tenture vert bouteille, appliques ambrées, porte 31 au fond";
const CHAMBRE = "chambre 31 : lit à tête dorée, berceau de bois clair, banc, fenêtre aux rideaux bordeaux, parquet et tapis";
const CABINE = "cabine d'ascenseur en laiton : grille, cadran d'étage, panneau de boutons, miroir";
const CAVE = "cave aux archives : classeurs d'acier, tiroir ouvert, ampoule nue, tuyaux, alcôve de l'ascenseur";
const GAB = "Gabriel, 30 ans, réceptionniste de nuit (gilet bordeaux, nœud papillon, cheveux châtains)";
const PAUL = "monsieur Paul, directeur, 65 ans (cheveux blancs, costume gris, lunettes)";

export const PLANS: PlanGen[] = [
  // ======================= SCÈNE 1 — « Dans mon hôtel, la chambre trente et un est réservée depuis trente ans, et personne n'a le droit d'y entrer. Ni les clients, ni la direction. »
  P("s01p1", t(FACADE, "aucun", "la carte « CHAMBRE 31 · RÉSERVÉE · 30 ANS » s'affiche d'emblée", "grue qui monte le long de la façade", "nuit bleue, fenêtres ambrées, la fenêtre 31 dorée", "carte-titre, poussière", "arpège de Numbers, vent de la ville"), 0, 0, (c) =>
    etat(c, "ext", trav(c, ex(-22, 4, 36), ex(-10, 17, 31), ex(0, 38, -14), ex(2, 31, -14), [64, 56], 0.6), 0.36)),
  P("s01p2", t(FACADE, "aucun", "la fenêtre 31, seule à briller d'un or trop chaud", "poussée vers la fenêtre du 3e étage", "halo doré qui respire", "halo, poussière", "tic de Numbers"), 0, 4, (c) =>
    etat(c, "ext", trav(c, ex(3, 16, 22), ex(10, 23, 3), ex(12, 24.1, -13.6), ex(12, 24.1, -13.6), [50, 34], 0.5), 0.36)),
  P("s01p3", t(COULOIR, GAB, "Gabriel, de dos, au fond du couloir ; un rai de lumière sous la porte 31", "travelling avant dans l'axe du couloir", "appliques ambrées, rai doré sous la porte", "poussière dans la lumière", "pas étouffés sur la moquette"), 0, 8, (c) =>
    etat(c, "couloir", trav(c, co(0.3, 3.4, 8), co(0.2, 3.3, -6), co(0.2, 3.0, -30), co(0.1, 3.0, -30), [56, 48], 0.5), 0.42)),
  P("s01p4", t(COULOIR, "aucun", "la plaque de laiton « 31 » sur la porte, la lumière dessous", "gros plan qui s'approche de la plaque", "reflet doré sur le laiton", "halo", "grave de Numbers"), 0, 11, (c) =>
    etat(c, "couloir", trav(c, co(0.7, 4.4, -26.2), co(0.2, 4.3, -27.9), co(0, 4.15, -29.9), co(0, 4.15, -29.9), [42, 32], 0.46), 0.42)),
  P("s01p5", t(COULOIR, GAB, "Gabriel s'approche de la porte, hésite", "suivi arrière, bas, qui accompagne ses pas", "couloir tamisé", "poussière", "pas lents"), 0, 14, (c) =>
    etat(c, "couloir", viser(mel3(G(c, [-2.2, 2.6, -6.2]), G(c, [-1.4, 2.5, -5.0]), lisse(c.p)), G(c, [0, 2.9, 5]), 54, 0.5, 0.5), 0.44)),
  P("s01p6", t(HALL, "un couple de clients", "les clients montent l'escalier d'honneur, sans un regard", "plan large bas, panoramique qui suit le couple", "lustres dorés", "reflets sur le marbre", "pas feutrés, murmure"), 0, 20, (c) => {
    const a = posA(c, "clientE");
    return etat(c, "hall", viser(mel3(ha(5, 3.0, 20.4), ha(9, 3.4, 20.4), lisse(c.p)), plus(a, [0, 2.3, 0]), 56, 0.5, 0.5), 0.4);
  }),
  P("s01p7", t(HALL, PAUL, "monsieur Paul, immobile devant le panneau de clés, le regard sur la clé 31 sans y toucher", "3/4 arrière sur Paul, le panneau de clés devant lui", "lampe ambrée, bois sombre", "poussière dorée", "tic discret"), 0, 23, (c) => {
    const k = crochetCle(31);
    return etat(c, "hall", viser(mel3([k[0] + 3.4, 3.8, -13.2], [k[0] + 2.4, 3.6, -14.4], lisse(c.p)), [k[0] - 0.1, 3.5, -20.6], 50, 0.5, 0.46), 0.44);
  }),
  // ======================= SCÈNE 2 — « Je suis réceptionniste de nuit. Sur le registre, une ligne n'a jamais changé : chambre trente et un, payée d'avance, ne pas ouvrir. Sa clé pend derrière moi, intacte. »
  P("s02p1", t(HALL, GAB, "le hall à minuit, Gabriel derrière le comptoir", "plan large depuis l'entrée, avance lente", "lustres, appliques, halos", "poussière, reflets", "Numbers, horloge qui tictaque"), 1, 0, (c) =>
    etat(c, "hall", trav(c, ha(7, 5.8, 12), ha(-1, 4.6, -3), ha(-3.6, 2.6, -15), ha(-3.6, 2.5, -15), [52, 40], 0.45), 0.4)),
  P("s02p2", t(HALL, GAB, "Gabriel se présente : réceptionniste de nuit", "plan moyen de face au-dessus du comptoir", "lampe de banquier, halo ambre", "poussière", "souffle, tic"), 1, 4, (c) =>
    etat(c, "hall", face(c, "gabriel", [0.9, 3.2, 5.9], [0.5, 3.0, 4.7], [34, 32], 0.44, 2.25), 0.42)),
  P("s02p3", t(HALL, GAB, "Gabriel penché sur son registre", "par-dessus l'épaule, légèrement plongeante", "lampe sur le registre", "poussière dans le halo", "papier, plume"), 1, 5, (c) =>
    etat(c, "hall", trav(c, ha(-3.0, 4.9, -17.4), ha(-3.3, 4.6, -16.3), ha(-3.6, 2.45, -12.1), ha(-3.6, 2.45, -12.1), [44, 40], 0.5), 0.44)),
  P("s02p4", t(HALL, "aucun", "la page du registre, lignes d'encre brune", "la caméra descend sur la page", "halo chaud sur le papier", "grain de poussière", "frottement du papier"), 1, 9, (c) =>
    etat(c, "hall", trav(c, ha(-3.6, 6.0, -14.4), ha(-3.6, 4.4, -13.6), ha(-3.6, 2.45, -12.1), ha(-3.6, 2.45, -12.1), [40, 32], 0.5), 0.44)),
  P("s02p5", t(HALL, "aucun", "« 31 — payée d'avance — ne pas ouvrir » : la ligne qui n'a jamais changé, agrandie en bandeau", "plan serré sur le registre, bandeau de lecture au-dessus", "ligne dorée qui s'allume", "bandeau, halo", "tic de Numbers"), 1, 14, (c) =>
    etat(c, "hall", trav(c, ha(-3.4, 4.3, -14.2), ha(-3.7, 3.8, -13.4), ha(-3.6, 2.35, -12.2), ha(-3.6, 2.35, -12.2), [38, 30], 0.66), 0.44)),
  P("s02p6", t(HALL, GAB, "« payée d'avance » : Gabriel se redresse, intrigué", "plan moyen de profil derrière le comptoir", "lampe de banquier", "poussière", "papier"), 1, 18, (c) =>
    etat(c, "hall", face(c, "gabriel", [2.4, 2.90, 4.6], [2.0, 2.80, 3.9], [36, 32], 0.44, 2.3), 0.44)),
  P("s02p7", t(HALL, GAB, "« ne pas ouvrir » : Gabriel lève les yeux, grave", "gros plan visage", "reflet ambre sur le gilet", "poussière", "grave de Numbers"), 1, 20, (c) =>
    etat(c, "hall", face(c, "gabriel", [0.5, 2.6, 3.0], [0.4, 2.55, 2.5], [30, 26], 0.4, 2.35), 0.46)),
  P("s02p8", t(HALL, "aucun", "la clé 31, à son crochet, brille doucement — intacte", "contre-plongée serrée sur la clé qui pend, mise au point sur le laiton", "la clé s'illumine", "halo doré, étincelles", "tintement de métal"), 1, 23, (c) => {
    const k = crochetCle(31);
    return etat(c, "hall", trav(c, ha(-0.6, 3.5, -17.2), ha(-2.8, 3.0, -18.8), [k[0], k[1] - 0.4, k[2]], [k[0], k[1] - 0.5, k[2]], [36, 28], 0.46), 0.46);
  }),
  P("s02p9", t(HALL, GAB, "Gabriel regarde derrière lui, vers la clé", "visage de face, la tête se tourne vers la clé", "contre-jour ambré", "poussière", "souffle"), 1, 27, (c) =>
    etat(c, "hall", face(c, "gabriel", [-1.0, 2.6, 3.0], [-0.6, 2.55, 2.5], [32, 28], 0.42), 0.46)),

  // ======================= SCÈNE 3 — « Au restaurant, une chaise haute reste dressée au fond de la salle, pour une chambre sans enfant. Et chaque année, le soir de mon anniversaire, monsieur Paul, le directeur, me renvoie chez moi dès minuit. »
  P("s03p1", t(RESTO, "aucun", "le restaurant désert, chandeliers allumés", "grue descendante sur la salle", "lustres, bougies sur chaque table", "halos, poussière", "tintement de verre lointain"), 2, 0, (c) =>
    etat(c, "resto", trav(c, re(-10, 10.5, 18.5), re(-5, 6.5, 12), re(0, 3.6, -16), re(0, 3.2, -16), [58, 52], 0.46), 0.4)),
  P("s03p2", t(RESTO, "aucun", "au fond, une chaise haute d'enfant, seule à la table du fond", "basse, poussée lente vers le fond de la salle", "la chaise est éclairée comme un autel", "halo, poussière", "silence, murmure"), 2, 2, (c) =>
    etat(c, "resto", trav(c, re(6, 3.9, -6), re(3.8, 3.7, -9.6), re(0, 3.2, -19), re(0, 3.0, -20), [52, 44], 0.46), 0.42)),
  P("s03p3", t(RESTO, "aucun", "la chaise haute de près : plateau, barreaux, repose-pieds", "travelling avant haut, regard sur la chaise", "halo doré", "poussière", "grincement léger"), 2, 6, (c) =>
    etat(c, "resto", trav(c, re(1.6, 4.9, -12.6), re(0.8, 4.4, -15.0), re(0, 2.6, -21.4), re(0, 2.6, -21.4), [40, 32], 0.46), 0.44)),
  P("s03p4", t(RESTO, "aucun", "une table dressée pour personne, une bougie", "orbite lente autour de la table du fond", "bougie, lustre", "halo", "tic"), 2, 12, (c) => {
    const k = lisse(c.p);
    const ctr = re(0, 2.6, -19);
    return etat(c, "resto", viser([ctr[0] + Math.sin(mel(0.9, 0.35, k)) * mel(11, 9, k), mel(4.4, 3.9, k), ctr[2] + Math.cos(mel(0.9, 0.35, k)) * mel(11, 9, k)], ctr, 48, 0.5, 0.46), 0.44);
  }),
  P("s03p5", t(RESTO, "aucun", "le calendrier du mur : « 14 MARS », le soir d'anniversaire", "mouvement vers le calendrier", "calendrier éclairé", "halo", "page tournée"), 2, 17, (c) =>
    etat(c, "resto", trav(c, re(-2.5, 6.4, -11.5), re(-5.6, 7.4, -15.5), re(-8.5, 9.4, -23.4), re(-8.5, 9.4, -23.4), [42, 30], 0.46), 0.44)),
  P("s03p6", t(RESTO, GAB, "« le soir de mon anniversaire » : sourire timide de Gabriel", "plan moyen de face", "bougies", "poussière", "verre"), 2, 21, (c) =>
    etat(c, "resto", face(c, "gabriel", [1.0, 2.55, 4.2], [0.7, 2.55, 3.6], [40, 36], 0.46, 2.35), 0.44)),
  P("s03p7", t(RESTO, PAUL, "monsieur Paul, grave, parle à Gabriel", "plan moyen sur Paul de 3/4", "lustres chauds", "poussière", "voix, verre"), 2, 25, (c) =>
    etat(c, "resto", face(c, "paul", [-1.2, 2.6, 3.3], [-0.9, 2.55, 2.9], [36, 30], 0.42, 2.3), 0.44)),
  P("s03p8", t(RESTO, GAB + " & " + PAUL, "Gabriel reçoit l'ordre de rentrer chez lui, la tête qui baisse", "par-dessus l'épaule de Paul, sur Gabriel", "bougies", "poussière", "souffle"), 2, 29, (c) =>
    etat(c, "resto", viser(mel3(Pa(c, [-0.9, 3.5, -1.8]), Pa(c, [-0.7, 3.4, -1.4]), lisse(c.p)), G(c, [0, 2.3, 0]), 34, 0.5, 0.42), 0.46)),
  P("s03p9", t(RESTO, "aucun", "l'horloge du restaurant marque minuit", "poussée sur l'horloge, légère contre-plongée", "éclat doré à minuit", "halo, pulsation", "carillon de minuit"), 2, 33, (c) =>
    etat(c, "resto", trav(c, re(1.5, 5.6, -12), re(4.5, 7.6, -15.6), re(8, 10.4, -23.4), re(8, 10.4, -23.4), [40, 30], 0.46), 0.44)),

  // ======================= SCÈNE 4 — « Cette année, j'ai désobéi. Je suis resté. À trois heures du matin, monsieur Paul a décroché la clé de la trente et un. Il pleurait. »
  P("s04p1", t(RESTO, GAB, "Gabriel à la porte de service, le regard par-dessus l'épaule : il ne partira pas", "plan large depuis la salle, mouvement latéral", "lustres lointains", "poussière", "porte, silence"), 3, 0, (c) =>
    etat(c, "resto", trav(c, re(20.4, 3.8, 12.5), re(21.8, 3.4, 10.4), re(24.6, 2.4, 5.6), re(24.6, 2.4, 5.6), [46, 40], 0.46), 0.46)),
  P("s04p2", t(RESTO, GAB, "« j'ai désobéi » : il se retourne", "gros plan visage", "reflet ambre", "poussière", "souffle"), 3, 3, (c) =>
    etat(c, "resto", face(c, "gabriel", [0.8, 2.55, 3.1], [0.6, 2.55, 2.5], [28, 24], 0.4), 0.48)),
  P("s04p3", t(HALL, GAB, "Gabriel accroupi derrière une colonne verte, il guette", "plan bas, léger travelling", "lampes lointaines, ombres", "poussière", "battement de cœur"), 3, 6, (c) =>
    etat(c, "hall", trav(c, ha(-6.4, 2.4, 4.8), ha(-8.2, 2.3, 3.4), ha(-15.3, 2.0, -1.6), ha(-15.3, 2.0, -1.6), [42, 36], 0.46), 0.5)),
  P("s04p4", t(HALL, "aucun", "l'horloge du hall marque trois heures, les lumières baissent", "montée vers l'horloge", "le hall s'assombrit, lueur d'horloge", "halo, ombre qui gagne", "cloche de trois heures"), 3, 8, (c) =>
    etat(c, "hall", trav(c, ha(0, 3.6, -6), ha(1, 6.6, -12), ha(1, 10.2, -21.3), ha(1, 10.2, -21.3), [50, 34], 0.46), 0.5)),
  P("s04p5", t(HALL, PAUL, "monsieur Paul traverse le hall désert vers le panneau de clés", "suivi bas, de côté", "hall sombre, lampe du comptoir", "poussière", "pas sur le marbre"), 3, 12, (c) => {
    const a = posA(c, "paul");
    return etat(c, "hall", viser(mel3(ha(-1.0, 2.7, -14.6), ha(-1.8, 2.8, -16.4), lisse(c.p)), plus(a, [0, 2.3, 0]), 48, 0.5, 0.46), 0.5);
  }),
  P("s04p6", t(HALL, PAUL, "il décroche la clé 31 et la serre dans sa main", "gros plan sur la main et la clé, par l'arrière", "la clé accroche la lumière", "reflet doré", "tintement de la clé"), 3, 16, (c) =>
    etat(c, "hall", viser(mel3([P_R[0] + 1.8, 3.0, -14.4], [P_R[0] + 0.9, 2.8, -15.2], lisse(c.p)), plus(posA(c, "paul"), [0, 2.1, 0]), 38, 0.5, 0.46), 0.5)),
  P("s04p7", t(HALL, PAUL, "Paul pleure devant le panneau de clés", "profil serré, mise au point sur les larmes", "reflet de l'horloge sur le visage", "halo", "sanglot étouffé, berceuse lointaine"), 3, 23, (c) =>
    etat(c, "hall", viser(mel3([P_R[0] + 0.6, 2.9, -15.0], [P_R[0] + 0.2, 2.8, -16.2], lisse(c.p)), plus(posA(c, "paul"), [0, 2.3, 0]), 30, 0.5, 0.45), 0.5)),

  // ======================= SCÈNE 5 — « Dans l'ascenseur, il a fredonné une berceuse. Je la connaissais, sans savoir d'où. Mais il n'est pas allé à l'étage. Il m'a emmené à la cave. »
  P("s05p1", t(HALL, GAB + " & " + PAUL, "la grille de laiton se referme sur les deux hommes", "travelling avant vers la niche de l'ascenseur", "niche dorée", "reflets sur le laiton", "grincement de la grille"), 4, 0, (c) =>
    etat(c, "hall", trav(c, ha(-19, 3.6, -4), ha(-24, 3.5, -4), ha(-34, 3.2, -4), ha(-34, 3.2, -4), [46, 38], 0.46), 0.5)),
  P("s05p2", t(CABINE, PAUL, "à travers la grille : Paul fredonne, des notes montent", "plan à travers la grille, avance lente", "lampe de cabine", "notes dorées, poussière", "berceuse fredonnée"), 4, 4, (c) =>
    etat(c, "cabine", trav(c, ca(-2.8, 3.3, 3.5), ca(-1.8, 3.1, 3.0), ca(2.3, 2.6, 1.1), ca(2.6, 2.6, 1.1), [54, 46], 0.46), 0.5)),
  P("s05p3", t(CABINE, GAB, "Gabriel reconnaît la berceuse", "gros plan visage", "lampe de cabine", "poussière", "berceuse"), 4, 7, (c) =>
    etat(c, "cabine", face(c, "gabriel", [2.9, 2.55, 2.1], [2.4, 2.5, 1.8], [32, 28], 0.44, 2.35, 0.5, 1.0), 0.5)),
  P("s05p4", t(CABINE, GAB, "« sans savoir d'où » : l'incompréhension se lit dans ses yeux", "poussée lente vers les yeux", "reflet du laiton", "notes", "berceuse qui s'éloigne"), 4, 10, (c) =>
    etat(c, "cabine", face(c, "gabriel", [2.0, 2.55, 1.7], [1.4, 2.5, 1.3], [26, 21], 0.44, 2.35, 0.5, 1.0), 0.5)),
  P("s05p5", t(CABINE, PAUL, "la main de Paul passe devant le 3 sans le presser", "vue du panneau de boutons, côté de Paul", "boutons dorés, cadran", "reflet", "cliquetis du bouton"), 4, 13, (c) =>
    etat(c, "cabine", trav(c, ca(0.8, 2.7, 3.9), ca(1.4, 2.6, 3.5), ca(3.69, 2.0, 2.3), ca(3.69, 1.9, 2.3), [44, 38], 0.46), 0.5)),
  P("s05p6", t(CABINE, PAUL, "il presse « S » : le bouton s'allume", "serré sur le bouton S et la main", "le S s'allume", "halo", "clic, bourdonnement du câble"), 4, 19, (c) =>
    etat(c, "cabine", trav(c, ca(2.0, 2.3, 3.6), ca(2.4, 1.9, 3.2), ca(3.69, 1.4, 2.3), ca(3.69, 1.2, 2.3), [34, 28], 0.46), 0.5)),
  P("s05p7", t(CABINE, GAB, "la cabine descend : la gaine défile, l'aiguille tombe sur S", "dans la cabine, face à la grille, la gaine qui file", "lampes de gaine qui défilent", "défilement, vibration", "bourdonnement, ding d'arrivée"), 4, 22, (c) =>
    etat(c, "cabine", trav(c, ca(0.5, 3.3, -2.6), ca(0.3, 3.2, -2.0), ca(0.8, 3.1, 4.0), ca(0.8, 3.0, 4.0), [58, 52], 0.46), 0.5)),

  // ======================= SCÈNE 6 — « Là, dans un vieux classeur, il m'a tendu une fiche jaunie : « Réservation du quatorze mars, il y a trente ans. Client : Gabriel Morel, trois kilos deux cents. Durée du séjour : à vie. » »
  P("s06p1", t(CAVE, GAB + " & " + PAUL, "la cave aux archives, les deux hommes sortent de l'ascenseur", "plan large depuis l'intérieur de la cave", "ampoules nues qui grésillent", "poussière lourde", "ding, pas sur la pierre"), 5, 0, (c) =>
    etat(c, "cave", trav(c, cv(5, 3.8, 3), cv(8, 3.6, 0.5), cv(20, 3.0, -4), cv(20, 3.0, -4), [52, 46], 0.46), 0.5)),
  P("s06p2", t(CAVE, PAUL, "Paul ouvre le vieux classeur et fouille le tiroir", "plan large qui glisse le long des classeurs", "ampoule nue, tiroir ouvert", "poussière", "tiroir qui roule, papier"), 5, 4, (c) =>
    etat(c, "cave", trav(c, cv(-13, 3.8, -13.6), cv(-8, 3.7, -14.8), cv(-4.4, 3.0, -22.5), cv(-4.4, 3.0, -22.5), [46, 40], 0.46), 0.5)),
  P("s06p3", t(CAVE, PAUL + " & " + GAB, "Paul tend la fiche jaunie à Gabriel", "deux-champs de profil qui se resserre sur les mains", "halo de l'ampoule", "poussière", "froissement du papier"), 5, 7, (c) =>
    etat(c, "cave", trav(c, cv(-4.4, 4.0, -15.6), cv(-4.2, 3.6, -17.6), cv(-4.1, 2.9, -21), cv(-4.1, 3.0, -21), [42, 32], 0.46), 0.5)),
  P("s06p4", t(CAVE, GAB, "Gabriel lit la fiche : « Réservation du quatorze mars, il y a trente ans. »", "visage 3/4, la fiche affichée en gros au-dessus", "lumière chaude de l'ampoule", "fiche en HUD, lignes qui se révèlent mot à mot", "voix, papier"), 5, 11, (c) =>
    etat(c, "cave", face(c, "gabriel", [0.9, 2.5, 3.0], [0.6, 2.45, 2.6], [30, 26], 0.66), 0.5)),
  P("s06p5", t(CAVE, PAUL, "Paul regarde Gabriel lire", "3/4 sur Paul, fiche en gros au-dessus", "ombre chaude", "fiche en HUD", "silence"), 5, 15, (c) =>
    etat(c, "cave", face(c, "paul", [-2.0, 2.6, 1.8], [-1.6, 2.6, 1.5], [30, 26], 0.66), 0.5)),
  P("s06p6", t(CAVE, GAB, "« il y a trente ans » : Gabriel relève les yeux vers Paul", "plan moyen 3/4, léger recul", "ampoule nue", "fiche en HUD", "silence"), 5, 20, (c) =>
    etat(c, "cave", face(c, "gabriel", [0.9, 2.55, 2.6], [1.3, 2.6, 3.2], [28, 32], 0.66), 0.52)),
  P("s06p7", t(CAVE, GAB, "« Client : Gabriel Morel » : son propre nom", "plus serré sur Gabriel, fiche au-dessus", "ampoule qui vacille", "fiche en HUD", "souffle coupé"), 5, 24, (c) =>
    etat(c, "cave", face(c, "gabriel", [0.8, 2.45, 1.8], [0.5, 2.45, 1.4], [26, 22], 0.66), 0.52)),
  P("s06p8", t(CAVE, GAB, "« trois kilos deux cents » : il comprend, les yeux s'ouvrent", "gros plan yeux", "ampoule", "fiche en HUD", "inspiration"), 5, 26, (c) =>
    etat(c, "cave", face(c, "gabriel", [0.6, 2.45, 1.3], [0.4, 2.45, 1.0], [22, 18], 0.66), 0.54)),
  P("s06p9", t(CAVE, PAUL, "« Durée du séjour » : Paul baisse les yeux", "3/4 sur Paul", "ombre", "fiche en HUD", "grave"), 5, 30, (c) =>
    etat(c, "cave", face(c, "paul", [-1.5, 2.6, 1.3], [-1.2, 2.6, 1.0], [24, 20], 0.66), 0.54)),
  P("s06p10", t(CAVE, GAB, "« à vie » : le trait rouge souligne le mot", "très gros plan sur ses yeux", "ampoule qui grésille", "fiche en HUD, soulignement rouge", "frappe sourde, silence"), 5, 34, (c) =>
    etat(c, "cave", face(c, "gabriel", [0.5, 2.45, 1.0], [0.3, 2.45, 0.8], [20, 16], 0.66), 0.56)),

  // ======================= SCÈNE 7 — souvenir : « C'était mon nom. Ma mère, femme de chambre ici, m'avait mis au monde dans cette chambre, une nuit de tempête. Elle n'a pas pu rester. Avant, elle avait tout payé : une chambre où personne d'autre n'entrerait jamais. »
  P("s07p1", t(CAVE, GAB, "« C'était mon nom. » : surprise puis larmes", "gros plan, lente poussée", "ampoule", "la fiche s'efface", "silence, inspiration tremblante"), 6, 0, (c) =>
    etat(c, "cave", face(c, "gabriel", [1.2, 2.5, 1.6], [0.8, 2.5, 1.1], [24, 20], 0.42), 0.52)),
  P("s07p2", t(COULOIR, "aucun (la mère n'est jamais montrée)", "souvenir : un chariot de femme de chambre roule dans le couloir, un tablier accroché", "suivi latéral du chariot", "teinte bleutée de souvenir, appliques", "poussière", "roulement du chariot"), 6, 3, (c) => {
    const ev = evD(c);
    const z = zChariot(c.T, ev);
    return etat(c, "couloir", viser(co(-1.7, 2.4, z + 6.6), co(1.8, 2.3, z), 44, 0.5, 0.5), 0.5);
  }),
  P("s07p3", t(COULOIR, "aucun", "le chariot s'arrête devant la porte 31, la lumière filtre dessous", "très bas, vers le rai de lumière", "rai doré sous la porte", "poussière", "roulement qui s'arrête"), 6, 9, (c) =>
    etat(c, "couloir", trav(c, co(-0.9, 2.4, -17.5), co(0.2, 1.9, -21.6), co(1.7, 1.7, -25.4), co(1.7, 1.5, -25.6), [46, 38], 0.46), 0.5)),
  P("s07p4", t(CHAMBRE, "aucun", "la chambre 31 la nuit de la tempête : pluie, éclair, un berceau dans l'ombre", "travelling avant vers la fenêtre", "éclairs bleutés", "pluie, éclair", "tonnerre, pluie, premier cri de bébé"), 6, 13, (c) =>
    etat(c, "chambre", trav(c, co(0.3, 4.6, -33.2), co(-0.4, 4.2, -39), co(0, 5.5, -54), co(0, 5.5, -54), [58, 50], 0.46), 0.5)),
  P("s07p5", t(CHAMBRE, "aucun", "la tempête : l'éclair découpe la fenêtre de la chambre 31", "plan large vers la fenêtre, la caméra tremble", "éclair bleu", "pluie, éclair", "tonnerre, pluie"), 6, 17, (c) =>
    etat(c, "chambre", trav(c, co(0.5, 3.6, -36), co(-0.3, 3.4, -39.5), co(0, 5.5, -54), co(0, 5.5, -54), [60, 52], 0.46), 0.5)),
  P("s07p6", t(CHAMBRE, "aucun", "sur le mur du fond, l'ombre d'une silhouette en tablier se penche sur le berceau puis s'éloigne", "vers le berceau, légère plongée", "éclairs, ombre portée", "ombre, éclair", "tonnerre, souffle, porte qui se ferme"), 6, 20, (c) =>
    etat(c, "chambre", trav(c, co(3.0, 3.8, -42.4), co(4.0, 3.5, -44.4), co(6.8, 3.0, -50.5), co(6.7, 3.4, -51.5), [46, 40], 0.46), 0.5)),
  P("s07p7", t(HALL, "aucun", "souvenir : une plume écrit seule la ligne 31 dans le registre ; billets et pièces posés à côté", "plan serré au-dessus du registre", "halo chaud du souvenir", "étincelles de pièces", "grattement de plume, pièces"), 6, 25, (c) =>
    etat(c, "hall", trav(c, ha(-3.2, 5.4, -14.5), ha(-3.6, 4.5, -13.3), ha(-3.2, 2.45, -12.1), ha(-3.6, 2.45, -12.1), [42, 30], 0.5), 0.5)),
  P("s07p8", t(COULOIR, "aucun", "la porte 31, fermée depuis trente ans, la lumière sous la porte", "recul lent dans le couloir", "rai doré", "poussière", "silence"), 6, 31, (c) =>
    etat(c, "couloir", trav(c, co(0, 3.2, -24), co(0.6, 4.0, -12), co(0, 2.8, -30), co(0, 3.0, -30), [40, 52], 0.46), 0.5)),

  P("s07p9", t(CAVE, GAB, "Gabriel pleure, les larmes coulent", "gros plan visage de 3/4", "ampoule", "larmes", "sanglots, berceuse lointaine"), 6, 34, (c) =>
    etat(c, "cave", face(c, "gabriel", [1.6, 2.5, 1.8], [1.2, 2.5, 1.4], [26, 21], 0.42), 0.52)),
  P("s07p10", t(COULOIR, "aucun", "la porte 31, un rai de lumière : la règle qui continue", "lent travelling avant vers la porte", "rai doré", "poussière", "silence"), 6, 37, (c) =>
    etat(c, "couloir", trav(c, co(0.3, 3.0, -14), co(0.1, 3.0, -22), co(0, 3.0, -30), co(0, 3.0, -30), [44, 36], 0.46), 0.5)),
  // ======================= SCÈNE 8 — « Monsieur Paul m'a donné la clé. Dedans, rien n'avait bougé : un berceau, un tablier de ménage, et sur l'oreiller, une lettre : « Entre, mon grand. Tu n'as jamais été seul ici. Tu es chez toi. » »
  P("s08p1", t(COULOIR, PAUL + " & " + GAB, "Paul tend la clé de la 31 à Gabriel", "plan d'ensemble de profil, poussée lente", "rai doré au fond", "poussière", "tintement de la clé"), 7, 0, (c) =>
    etat(c, "couloir", trav(c, co(0.5, 3.6, -17.5), co(0.5, 3.4, -20.5), co(0.5, 2.9, -27.2), co(0.5, 2.9, -27.2), [44, 36], 0.46), 0.48)),
  P("s08p2", t(COULOIR, GAB, "Gabriel tourne la clé dans la serrure", "3/4 arrière, regard sur la serrure", "rai de lumière", "halo", "clé dans la serrure, cliquetis"), 7, 5, (c) =>
    etat(c, "couloir", viser(mel3(G(c, [2.8, 3.1, -3.6]), G(c, [2.4, 3.0, -3.0]), lisse(c.p)), co(-1.0, 2.3, -29.6), 40, 0.5, 0.46), 0.48)),
  P("s08p3", t(COULOIR + " ; " + CHAMBRE, "aucun", "la porte s'ouvre : la lumière d'or déborde, la caméra entre dans la chambre sans coupe", "travelling qui traverse la porte", "flot de lumière dorée", "lumière, poussière", "porte qui s'ouvre, souffle"), 7, 7, (c) =>
    etat(c, "couloir", trav(c, co(0.1, 3.3, -25.6), co(0.0, 3.4, -38), co(0, 2.8, -33), co(0, 3.4, -50), [54, 56], 0.46), 0.42)),
  P("s08p4", t(CHAMBRE, "aucun", "le berceau, intact, un mobile d'étoiles dorées tourne", "plan rapproché du berceau", "lumière dorée", "mobile, poussière", "carillon doux"), 7, 11, (c) =>
    etat(c, "chambre", trav(c, co(2.2, 3.8, -43.6), co(3.2, 3.6, -45.2), co(6.7, 2.4, -49.6), co(6.7, 2.4, -49.6), [44, 36], 0.46), 0.42)),
  P("s08p5", t(CHAMBRE, "aucun", "le tablier de ménage plié sur le banc", "travelling avant vers le banc", "halo doux sur le tissu", "poussière", "froissement"), 7, 13, (c) =>
    etat(c, "chambre", trav(c, co(0.4, 3.4, -40.6), co(-0.2, 3.0, -42.4), co(-2.2, 1.7, -45.6), co(-2.2, 1.7, -45.6), [40, 32], 0.46), 0.42)),
  P("s08p6", t(CHAMBRE, "aucun", "sur l'oreiller, la lettre scellée", "plongée lente sur l'oreiller", "lueur sur la lettre", "halo, poussière", "tic"), 7, 18, (c) =>
    etat(c, "chambre", trav(c, co(-6.4, 6.6, -40.4), co(-8.2, 5.2, -42.6), co(-9.3, 1.7, -45.6), co(-9.3, 1.7, -45.6), [44, 34], 0.5), 0.42)),
  P("s08p7", t(CHAMBRE, GAB, "Gabriel, assis au bord du lit, lit : « Entre, mon grand. »", "visage de face, la lettre affichée en gros au-dessus", "lampe de chevet dorée", "lettre en HUD, ligne par ligne", "voix, papier"), 7, 24, (c) =>
    etat(c, "chambre", face(c, "gabriel", [0.4, 2.95, 2.8], [0.2, 2.95, 2.4], [32, 27], 0.66, 2.9), 0.42)),
  P("s08p8", t(CHAMBRE, GAB, "« Tu n'as jamais été seul ici. » : les larmes", "plus serré sur les yeux", "lampe dorée", "lettre en HUD", "souffle, berceuse très douce"), 7, 27, (c) =>
    etat(c, "chambre", face(c, "gabriel", [-0.3, 2.95, 1.9], [-0.1, 2.95, 1.5], [24, 20], 0.66, 2.9), 0.42)),
  P("s08p9", t(CHAMBRE, GAB, "« Tu n'as jamais été seul » : les larmes, de profil", "plan serré de côté", "lampe dorée", "lettre en HUD", "souffle"), 7, 31, (c) =>
    etat(c, "chambre", face(c, "gabriel", [1.8, 2.95, 1.3], [1.4, 2.95, 1.0], [22, 19], 0.66, 2.9), 0.42)),
  P("s08p10", t(CHAMBRE, GAB, "« Tu es chez toi. » : il sourit à travers les larmes", "recul de l'objectif, la chambre entière autour de lui", "lumière d'or", "lettre en HUD", "accord majeur, soulagement"), 7, 34, (c) =>
    etat(c, "chambre", face(c, "gabriel", [-1.8, 3.4, 3.8], [-2.8, 3.9, 5.6], [34, 38], 0.62, 2.9), 0.4)),

  // ======================= SCÈNE 9 — « Pendant trente ans, la règle ne protégeait pas une chambre : elle m'attendait. Et toi, quelle porte n'as-tu jamais osé ouvrir ? »
  P("s09p1", t(CHAMBRE, GAB, "Gabriel, assis, apaisé : l'aube dans la fenêtre derrière lui", "plan moyen bas, léger travelling", "aube rosée en contre-jour", "poussière dorée", "oiseaux de l'aube"), 8, 0, (c) =>
    etat(c, "chambre", face(c, "gabriel", [2.2, 3.0, 4.2], [1.7, 3.1, 3.6], [38, 34], 0.46, 2.9), 0.36)),
  P("s09p2", t(CHAMBRE, "aucun", "la fenêtre : le ciel de l'aube sur la ville", "poussée vers la fenêtre", "rose et or", "rais de lumière, poussière", "oiseaux"), 8, 3, (c) =>
    etat(c, "chambre", trav(c, co(2, 3.8, -44), co(0.8, 3.9, -47.2), co(0, 5.5, -54), co(0, 5.6, -54), [46, 40], 0.46), 0.34)),
  P("s09p3", t(CHAMBRE, GAB, "la chambre 31 entière, lumineuse, Gabriel au bord du lit", "plan large depuis la porte, lent travelling avant", "or et rose de l'aube", "poussière dorée", "Numbers majeur, oiseaux"), 8, 7, (c) =>
    etat(c, "chambre", trav(c, co(3.6, 4.6, -33.6), co(2.4, 4.4, -35.4), co(-5.0, 2.7, -43.4), co(-5.6, 2.8, -43.4), [60, 54], 0.46), 0.34)),
  P("s09p4", t(CHAMBRE, GAB, "« elle m'attendait » : un vrai sourire", "gros plan doux", "lumière d'aube sur le visage", "halo", "souffle apaisé"), 8, 11, (c) =>
    etat(c, "chambre", face(c, "gabriel", [-1.0, 3.0, 2.5], [-0.7, 3.0, 2.0], [24, 21], 0.34, 2.9), 0.34)),
  P("s09p5", t(CHAMBRE, GAB, "« Et toi, … » : il regarde droit vers la caméra, paisible", "plan calme, léger recul", "aube", "poussière", "silence doux"), 8, 13, (c) =>
    etat(c, "chambre", face(c, "gabriel", [0.5, 3.0, 3.8], [0.2, 3.2, 5.2], [32, 36], 0.36, 2.9), 0.34)),
  P("s09p6", t(FACADE, "aucun", "la façade de l'hôtel à l'aube ; la fenêtre 31 allumée ; la question reste en suspens", "grue aérienne qui monte lentement, plan calme", "aube rose et or", "halo, poussière", "accord majeur tenu, oiseaux"), 8, 16, (c) =>
    etat(c, "ext", trav(c, ex(-20, 14, 36), ex(-6, 58, 38), ex(0, 42, -14), ex(1, 52, -14), [60, 62], 0.5), 0.3)),
];
void [crochetCle, ca, entre];
