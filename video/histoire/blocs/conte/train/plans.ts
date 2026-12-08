/**
 * « Dans ce train de nuit… » — mise en scène plan par plan (récit : histoires/recits/train-couchette.json). Chaque plan démarre sur un mot [scène, mot] et change d'information.
 * Lieux : LA VOITURE COUCHETTES (couloir côté fenêtres, neuf compartiments alignés derrière une cloison vitrée, couchette basse « vide » de chacun), le dehors (lanternes qui défilent, gare vide,
 * tunnel, voitures voisines) et le QUAI ENNEIGÉ du souvenir (diorama éloigné).
 * Images-clés : la couchette vide et le contrôleur qui y pose pain et couverture (s01p1, p4-p6), la vue « maison de poupée » des neuf berceaux alignés (s01p2, s08p3), la moufle et le ticket (s02p3-p7),
 * la gare où personne ne monte (s03p4-p6), le contrôleur qui barre le neuf et ses doigts qui tremblent (s04), le père endormi et la carte « Réservé : Noé » (s05), la paire de moufles (s06),
 * le quai du souvenir et le bébé au banc (s07p2-p7), les retrouvailles (s09), la grue finale sur le train lumineux à l'aube (s09p10).
 * Les sujets (visages, texte à lire) restent au-dessus de la bande du sous-titre (écran à y ≈ 53 %) : sy ≤ 0,42.
 */
import type { CtxGen, PlanGen } from "../../types";
import { P, entre, lisse, mel, mel3, plus, secousse, viser, type Cam, type V3 } from "../cam";
import type { EtatConte } from "../lib";
import { ambianceDe, fondDe } from "./Decor";
import { visageDe, type ActeurH } from "../hopital/histoire";
import { C9, FB, HAUT_Y, PAQUET, ZB, bas, cc, fb, lieuDe } from "./monde";
import { VITESSE, type DonneesTrain } from "./histoire";

const PI = Math.PI;
const dd = (c: CtxGen) => c.data as DonneesTrain;
const ev = (c: CtxGen) => dd(c).ev;
const A0: ActeurH = { p: [0, 0, 0], ry: 0, pose: { brasG: { x: 0 }, brasD: { x: 0 }, jambeG: { x: 0 }, jambeD: { x: 0 } }, emotion: "neutre", tenue: {} as never, graine: 0, echelle: 1, fantome: false, sansClin: false, clinRapide: false, rx: 0, id: "?", odo: 0, marche: false, fauteuil: false, maigre: false };
/** Acteur à l'instant du plan (repli : un acteur nul, pour ne jamais planter une caméra). */
const A = (c: CtxGen, id: string): ActeurH => dd(c).acteur(id, c.T) ?? A0;
/** Point du repère de l'acteur (x = sa gauche, z = devant lui, y = hauteur ; échelle comprise) dans le monde. */
const pw = (a: ActeurH, v: V3): V3 => {
  const e = a.echelle;
  return [a.p[0] + (v[0] * Math.cos(a.ry) + v[2] * Math.sin(a.ry)) * e, a.p[1] + v[1] * e, a.p[2] + (-v[0] * Math.sin(a.ry) + v[2] * Math.cos(a.ry)) * e];
};
const vis = (c: CtxGen, id: string, haut = 0.4): V3 => visageDe(A(c, id), haut);
const ajoute = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const m3 = mel3;

// ------------------------------------------------------------------ État (caméra + brouillard + ciel + effets)
function etat(c: CtxGen, cam: Cam, o: { vignette?: number; teinte?: [string, number]; flash?: [string, number]; secousse?: number; brume?: [number, number] } = {}): EtatConte {
  const d = dd(c);
  const T = c.T;
  const lieu = lieuDe(cam.pos);
  const amb = ambianceDe(T, d.ev, lieu);
  const f = fondDe(amb);
  // secousse du train (légère, proportionnelle à la vitesse) ; plus marquée dans le tunnel
  const v = lieu === "voiture" ? d.vit(T) / VITESSE : 0;
  const sh = (o.secousse ?? 1) * 0.0075 * v;
  const cam2 = sh > 0.0005 ? { ...cam, pos: plus(cam.pos, secousse(T, sh)) } : cam;
  const [n0, n1] = o.brume ?? (lieu === "voiture" ? [140, 620] : [26, 170]);
  const fx: EtatConte["fx"] = { vignette: o.vignette ?? 0.34 };
  const aube = amb.includes("aube") ? 1 : 0;
  if (o.teinte) fx.teinte = o.teinte;
  else if (lieu === "souvenir") fx.teinte = ["#6A8AD0", 0.1];
  else if (aube) fx.teinte = ["#FF9A60", 0.07];
  if (o.flash) fx.flash = o.flash;
  const fin = d.fin;
  if (T > fin - 0.9) fx.noir = lisse(entre(T, fin - 0.9, fin - 0.05));
  return { cam: cam2, brouillard: [f, n0, n1], ciel: f, ambiance: amb, fx };
}

const NOE_X = (c: CtxGen) => A(c, "noe").p[0];
const CT = (c: CtxGen) => A(c, "ctrl");
/** Visage du père (couché, tête côté porte) et position de caméra « au-dessus, côté couloir ». */
const surPere = (c: CtxGen, dx: number, dy: number, dz: number): V3 => ajoute(vis(c, "pere"), [dx, dy, dz]);

export const PLANS: PlanGen[] = [
  // ============ SCÈNE 1 — la règle : la couchette vide, le contrôleur y pose pain et couverture, chaque soir, pour personne
  P("s01p1", "Accroche : la couchette vide, le contrôleur entre y poser pain et couverture", 0, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3([cc(3) + 2.9, 3.5, -2.3], [cc(3) + 2.8, 3.3, -3.0], k), [cc(3) - 0.9, 1.9, -7.0], mel(58, 52, k), 0.5, 0.4), { vignette: 0.4 });
  }),
  P("s01p2", "Maison de poupée : neuf compartiments, neuf couchettes vides alignées (balayage)", 0, 8, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3([cc(2), 16, -25], [cc(6), 16, -25], k), m3([cc(2) + 1, 3.0, -5], [cc(6) + 1, 3.0, -5], k), 44, 0.5, 0.45));
  }),
  P("s01p3", "Le long de la cloison vitrée, couchette après couchette", 0, 14, (c) => {
    const k = lisse(c.p);
    const x = mel(cc(4) - 2.2, cc(5) + 2.0, k);
    return etat(c, viser([x, 3.0, 0.5], [x + 0.4, 1.9, -7.0], 52, 0.5, 0.4));
  }),
  P("s01p4", "Le contrôleur, dans le trois, s'apprête à poser (profil)", 0, 18, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3([cc(3) + 2.3, 3.7, -2.7], [cc(3) + 2.1, 3.5, -3.0], k), [cc(3) - 0.5, 2.0, -6.6], mel(50, 44, k), 0.5, 0.4));
  }),
  P("s01p6", "Le pain au chocolat", 0, 26, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3([cc(3) - 3.0, 3.1, -4.0], [cc(3) - 2.7, 2.8, -4.4], k), [cc(3) - 1.2, 1.9, -7.6], mel(46, 40, k), 0.5, 0.4));
  }),
  P("s01p7", "Il s'écarte de la couchette (profil large)", 0, 29, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3([cc(3) + 1.6, 3.4, 0.6], [cc(3) + 1.4, 3.3, 0.3], k), [cc(3) - 0.9, 1.9, -6.6], 54, 0.5, 0.4));
  }),
  P("s01p8", "Pour personne : le pain refroidit sur la couchette vide", 0, 31, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3([cc(3) + 2.2, 3.0, 0.4], [cc(3) + 1.5, 3.0, 0.2], k), [cc(3) - 1.2, 1.9, -7.2], mel(58, 50, k), 0.5, 0.4), { vignette: 0.42 });
  }),

  // ============ SCÈNE 2 — l'indice : la moufle rouge et le ticket « compartiment neuf »
  P("s02p1", "Moi, vingt-cinq ans (Noé face au couloir)", 1, 0, (c) => {
    const k = lisse(c.p);
    const a = A(c, "noe");
    return etat(c, viser(m3(pw(a, [0.3, 2.9, 8.0]), pw(a, [0.2, 2.8, 6.2]), k), pw(a, [0, 2.2, 0]), mel(42, 38, k), 0.5, 0.4));
  }),
  P("s02p2", "Noé, de plus près : « pour tout souvenir de mes parents »", 1, 4, (c) => {
    const k = lisse(c.p);
    const a = A(c, "noe");
    return etat(c, viser(m3(pw(a, [0.9, 3.0, 4.6]), pw(a, [0.6, 2.9, 3.8]), k), vis(c, "noe"), mel(36, 32, k), 0.5, 0.4), { vignette: 0.42 });
  }),
  P("s02p3", "Une moufle rouge", 1, 10, (c) => {
    const k = lisse(c.p);
    const a = A(c, "noe");
    const main = pw(a, [0.68, 2.0, 0.9]);
    return etat(c, viser(m3(pw(a, [0.2, 2.9, 5.6]), pw(a, [0.1, 2.8, 4.8]), k), ajoute(main, [0, 0.3, 0]), mel(38, 32, k), 0.5, 0.3));
  }),
  P("s02p4", "Un ticket", 1, 14, (c) => {
    const k = lisse(c.p);
    const a = A(c, "noe");
    const main = pw(a, [-0.68, 2.0, 0.9]);
    return etat(c, viser(m3(pw(a, [-1.0, 2.8, 4.3]), pw(a, [-0.8, 2.7, 3.7]), k), ajoute(main, [0, 0.3, 0]), mel(34, 28, k), 0.5, 0.3));
  }),
  P("s02p5", "Trouvés sur moi dans une gare : le couloir vu de loin", 1, 20, (c) => {
    const k = lisse(c.p);
    const a = A(c, "noe");
    return etat(c, viser(m3(pw(a, [0.5, 3.4, 10.5]), pw(a, [0.3, 3.3, 9.0]), k), pw(a, [0, 2.3, 0]), mel(54, 48, k), 0.5, 0.42));
  }),
  P("s02p6", "« Train de nuit »", 1, 24, (c) => {
    const k = lisse(c.p);
    const a = A(c, "noe");
    const main = pw(a, [-0.68, 2.0, 0.9]);
    return etat(c, viser(m3(pw(a, [-0.9, 2.9, 5.2]), pw(a, [-0.7, 2.85, 4.6]), k), ajoute(main, [0, 0.3, 0.0]), mel(34, 30, k), 0.5, 0.22));
  }),
  P("s02p7", "« Compartiment neuf » : NEUF", 1, 28, (c) => {
    const k = lisse(c.p);
    const a = A(c, "noe");
    const main = pw(a, [-0.68, 2.0, 0.9]);
    return etat(c, viser(m3(pw(a, [-0.8, 2.9, 4.8]), pw(a, [-0.6, 2.85, 4.2]), k), ajoute(main, [0, 0.3, 0.0]), mel(32, 28, k), 0.5, 0.22), { vignette: 0.44 });
  }),

  // ============ SCÈNE 3 — le couloir : les lanternes défilent, la gare vide, le train repart quand même
  P("s03p1", "Je remonte le couloir (Noé de dos, le couloir en enfilade)", 2, 0, (c) => {
    const k = lisse(c.p);
    const x = NOE_X(c);
    return etat(c, viser(m3([x - 5.2, 3.0, 0.3], [x - 4.6, 2.9, 0.3], k), [x + 1.0, 2.4, 0.3], 56, 0.5, 0.42));
  }),
  P("s03p2", "Les lanternes défilent derrière Noé (il marche vers l'objectif)", 2, 4, (c) => {
    const k = lisse(c.p);
    const a = A(c, "noe");
    return etat(c, viser(m3(pw(a, [-0.5, 2.6, 6.2]), pw(a, [-0.5, 2.6, 5.0]), k), pw(a, [0, 2.2, 0]), mel(42, 36, k), 0.5, 0.4));
  }),
  P("s03p3", "Sur les vitres : le train vu du dehors, fenêtres allumées", 2, 7, (c) => {
    const x = NOE_X(c);
    return etat(c, viser([x + 9.0, 3.6, 3.0], [x - 2.0, 3.3, 1.7], 46, 0.5, 0.42));
  }),
  P("s03p4", "À chaque arrêt : le quai désert par la vitre", 2, 11, (c) => {
    const k = lisse(c.p);
    const gx = dd(c).gareX - dd(c).s(c.T);
    return etat(c, viser(m3([cc(6) - 0.5, 3.2, 2.2], [cc(6) + 0.3, 3.2, 2.2], k), [gx + 38, 2.4, 9.0], 50, 0.5, 0.42));
  }),
  P("s03p5", "Personne ne monte : l'horloge de la gare, un banc vide", 2, 13, (c) => {
    const k = lisse(c.p);
    const gx = dd(c).gareX - dd(c).s(c.T);
    return etat(c, viser(m3([cc(3) + 0.6, 2.6, 2.4], [cc(3) + 1.4, 2.8, 2.4], k), [gx + 32, 4.7, 6.4], mel(64, 56, k), 0.5, 0.4));
  }),
  P("s03p6", "Personne ne descend : le couloir à l'arrêt, vide", 2, 16, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3([2.0, 2.9, 0.2], [3.2, 2.9, 0.2], k), [36, 2.6, 0.1], 56, 0.5, 0.42));
  }),
  P("s03p7", "Et le train repart quand même", 2, 21, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3([cc(5), 3.4, 2.7], [cc(5) + 1.5, 3.4, 2.9], k), m3([cc(5) + 7, 2.6, 8.0], [cc(5) + 12, 2.8, 8.0], k), 50, 0.5, 0.42));
  }),

  // ============ SCÈNE 4 — le contrôleur : « Pas celui-là, monsieur. Pas cette nuit. »
  P("s04p1", "Devant le neuf (Noé arrive, le contrôleur au bout)", 3, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3([cc(9) - 7.2, 3.5, -1.2], [cc(9) - 6.2, 3.4, -1.2], k), [cc(9) + 1.8, 2.5, -0.3], 46, 0.5, 0.42));
  }),
  P("s04p2", "Le contrôleur me barre le passage (par-dessus l'épaule de Noé)", 3, 3, (c) => {
    const k = lisse(c.p);
    const t = A(c, "ctrl");
    return etat(c, viser(m3(pw(t, [-1.0, 2.95, 4.8]), pw(t, [-0.8, 2.9, 4.1]), k), vis(c, "ctrl"), mel(36, 32, k), 0.5, 0.4));
  }),
  P("s04p3", "Son bras tendu, Noé arrêté face à lui (par-derrière le contrôleur)", 3, 6, (c) => {
    const k = lisse(c.p);
    const t = A(c, "ctrl");
    return etat(c, viser(m3(pw(t, [1.4, 3.1, -3.6]), pw(t, [1.2, 3.0, -3.1]), k), vis(c, "noe", 0.2), mel(44, 38, k), 0.5, 0.4));
  }),
  P("s04p4", "La main sur son sifflet", 3, 9, (c) => {
    const k = lisse(c.p);
    const t = A(c, "ctrl");
    return etat(c, viser(m3(pw(t, [-1.0, 2.4, 3.9]), pw(t, [-0.8, 2.3, 3.4]), k), pw(t, [-0.25, 1.3, 0.4]), mel(32, 27, k), 0.5, 0.4));
  }),
  P("s04p5", "« Pas celui-là, monsieur » : son visage", 3, 14, (c) => {
    const k = lisse(c.p);
    const t = A(c, "ctrl");
    return etat(c, viser(m3(pw(t, [-0.9, 2.95, 4.1]), pw(t, [-0.6, 2.9, 3.4]), k), vis(c, "ctrl"), mel(32, 27, k), 0.5, 0.4), { vignette: 0.44 });
  }),
  P("s04p6", "Pas cette nuit : Noé, les lampes du tunnel défilent dans la vitre", 3, 18, (c) => {
    const k = lisse(c.p);
    const n = A(c, "noe");
    return etat(c, viser(m3(pw(n, [-1.0, 3.0, 4.6]), pw(n, [-0.9, 2.95, 3.9]), k), vis(c, "noe"), mel(36, 31, k), 0.5, 0.4), { vignette: 0.46 });
  }),
  P("s04p7", "Ses doigts tremblent (les lampes vacillent)", 3, 22, (c) => {
    const k = lisse(c.p);
    const t = A(c, "ctrl");
    return etat(c, viser(m3(pw(t, [-1.0, 2.4, 3.7]), pw(t, [-0.8, 2.3, 3.2]), k), pw(t, [-0.25, 1.5, 0.4]), mel(30, 25, k), 0.5, 0.4), { vignette: 0.5, secousse: 2.5 });
  }),

  // ============ SCÈNE 5 — le compartiment neuf : l'homme endormi, le manteau de cheminot, la couchette vide, la carte « Réservé : Noé »
  P("s05p1", "Je passe (la porte du neuf s'ouvre)", 4, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3([cc(9) - 3.6, 3.4, 1.2], [cc(9) - 3.0, 3.3, 1.2], k), [cc(9) + 1.7, 2.3, -1.0], 50, 0.5, 0.42));
  }),
  P("s05p2", "Un homme aux tempes grises dort", 4, 3, (c) => {
    const k = lisse(c.p);
    const f = vis(c, "pere");
    return etat(c, viser(m3(ajoute(f, [-2.6, 2.0, 0.8]), ajoute(f, [-2.2, 1.7, 0.6]), k), f, mel(38, 32, k), 0.5, 0.4), { vignette: 0.42 });
  }),
  P("s05p3", "Un manteau de cheminot sur les genoux", 4, 9, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3([cc(9) + 1.2, 6.3, -3.4], [cc(9) + 0.2, 6.2, -3.8], k), [cc(9) - 1.9, 4.9, -7.5], mel(44, 38, k), 0.5, 0.4));
  }),
  P("s05p4", "Sous lui, la couchette…", 4, 15, (c) => {
    const k = lisse(c.p);
    return etat(c, viser([cc(9) + 2.8, 3.8, -3.6], m3([cc(9) - 1.8, 4.7, -7.5], [cc(9) - 1.1, 1.9, -7.4], k), 50, 0.5, 0.4));
  }),
  P("s05p5", "…vide : couverture, pain au chocolat, carte", 4, 19, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3([cc(9) + 3.0, 4.0, -3.0], [cc(9) + 2.7, 3.8, -3.5], k), [cc(9) - 1.1, 1.8, -7.6], mel(52, 46, k), 0.5, 0.4));
  }),
  P("s05p6", "Une couverture pliée", 4, 22, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3([cc(9) + 2.0, 2.9, -4.9], [cc(9) + 1.7, 2.8, -5.3], k), [cc(9) - 0.85, 1.7, -7.45], mel(38, 32, k), 0.5, 0.4));
  }),
  P("s05p7", "Un pain au chocolat", 4, 24, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3([cc(9) + 1.8, 2.8, -5.5], [cc(9) + 1.4, 2.6, -5.9], k), [cc(9) - 1.2, 1.85, -7.8], mel(32, 26, k), 0.5, 0.4));
  }),
  P("s05p8", "Une carte", 4, 28, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3([C9.carte[0] - 0.2, 3.4, -4.9], [C9.carte[0] - 0.1, 3.0, -5.4], k), [C9.carte[0], 1.5, -7.95], mel(44, 38, k), 0.5, 0.36), { vignette: 0.3 });
  }),
  P("s05p9", "« Noé. »", 4, 32, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3([C9.carte[0] - 0.2, 3.5, -5.5], [C9.carte[0] - 0.1, 3.3, -5.7], k), [C9.carte[0] + 0.1, 1.95, -7.95], mel(42, 36, k), 0.5, 0.3), { vignette: 0.3 });
  }),
  P("s05p10", "C'est mon prénom (Noé, le souffle coupé)", 4, 34, (c) => {
    const k = lisse(c.p);
    const f = vis(c, "noe");
    return etat(c, viser(m3([f[0] + 0.6, f[1] + 0.1, f[2] - 3.9], [f[0] + 0.3, f[1] + 0.05, f[2] - 3.3], k), f, mel(36, 30, k), 0.5, 0.4), { vignette: 0.44 });
  }),

  // ============ SCÈNE 6 — les moufles : l'une sur la couverture, l'autre dans ma poche, côte à côte elles font une paire
  P("s06p1", "Sur la couverture… (par-dessus l'épaule de Noé)", 5, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3([cc(9) + 2.8, 3.3, -4.3], [cc(9) + 2.4, 3.1, -4.6], k), [cc(9) - 0.8, 1.9, -7.5], mel(46, 42, k), 0.5, 0.4));
  }),
  P("s06p2", "Une moufle rouge", 5, 3, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3([C9.moufleA[0] + 2.0, 2.7, -5.3], [C9.moufleA[0] + 1.7, 2.5, -5.6], k), [C9.moufleA[0], 1.95, -7.4], mel(36, 30, k), 0.5, 0.4));
  }),
  P("s06p3", "Je sors la mienne", 5, 6, (c) => {
    const k = lisse(c.p);
    const a = A(c, "noe");
    return etat(c, viser(m3(pw(a, [1.0, 2.9, 5.6]), pw(a, [0.8, 2.8, 4.9]), k), pw(a, [0.5, 1.7, 0.4]), mel(38, 33, k), 0.5, 0.4));
  }),
  P("s06p4", "Côte à côte", 5, 10, (c) => {
    const k = lisse(c.p);
    const mx = (C9.moufleA[0] + C9.moufleB[0]) / 2;
    return etat(c, viser(m3([mx + 2.5, 2.8, -6.6], [mx + 2.2, 2.7, -6.8], k), [mx, 1.9, -7.5], mel(32, 27, k), 0.5, 0.4));
  }),
  P("s06p5", "Elles font une paire", 5, 13, (c) => {
    const k = lisse(c.p);
    const mx = (C9.moufleA[0] + C9.moufleB[0]) / 2;
    return etat(c, viser(m3([mx + 2.7, 2.6, -6.9], [mx + 2.4, 2.5, -7.0], k), [mx, 1.9, -7.5], mel(30, 24, k), 0.5, 0.4), { vignette: 0.4, flash: ["#FFE7B8", 0.12 * Math.max(0, 1 - Math.abs(c.t - 0.6) / 0.5)] });
  }),

  // ============ SCÈNE 7 — la vérité : le quai du souvenir, le jeune cheminot, le bébé et la moufle
  P("s07p1", "Le contrôleur murmure", 6, 0, (c) => {
    const k = lisse(c.p);
    const t = A(c, "ctrl");
    return etat(c, viser(m3(pw(t, [0.8, 2.8, 3.8]), pw(t, [0.6, 2.8, 3.3]), k), vis(c, "ctrl"), mel(36, 31, k), 0.5, 0.4), { vignette: 0.44 });
  }),
  P("s07p2", "Il y a vingt-cinq ans : le quai enneigé, la nuit", 6, 5, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(fb(-8.5, 2.8, 0.3), fb(-6.5, 2.7, 0.6), k), fb(0.5, 1.7, 4.4), mel(54, 48, k), 0.5, 0.42), { vignette: 0.42 });
  }),
  P("s07p3", "Un jeune cheminot, un bébé dans les bras", 6, 11, (c) => {
    const k = lisse(c.p);
    const a = A(c, "jeune");
    return etat(c, viser(m3(pw(a, [2.8, 2.9, 4.4]), pw(a, [2.5, 2.8, 3.8]), k), pw(a, [0, 2.1, 0.4]), mel(40, 35, k), 0.5, 0.4), { vignette: 0.44 });
  }),
  P("s07p4", "Il pose son bébé sur le banc", 6, 15, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(fb(-6.8, 3.0, 3.9), fb(-6.0, 2.9, 4.0), k), fb(-0.1, 2.2, 3.6), mel(44, 38, k), 0.5, 0.4), { vignette: 0.44 });
  }),
  P("s07p5", "Dans une gare, seul sur le banc", 6, 19, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(fb(5.0, 2.6, 0.2), fb(4.0, 2.5, 0.6), k), PAQUET, mel(44, 38, k), 0.5, 0.4), { vignette: 0.46 });
  }),
  P("s07p6", "Avec une moufle rouge", 6, 21, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(ajoute(PAQUET, [1.3, 1.1, -1.9]), ajoute(PAQUET, [0.8, 0.8, -1.3]), k), ajoute(PAQUET, [0.3, 0.45, 0.34]), mel(30, 22, k), 0.5, 0.4), { vignette: 0.46 });
  }),
  P("s07p7", "Il n'avait plus rien : il s'éloigne dans la neige", 6, 23, (c) => {
    const k = lisse(c.p);
    const a = A(c, "jeune");
    return etat(c, viser(m3(pw(a, [0.5, 2.6, -3.9]), pw(a, [0.3, 2.5, -4.4]), k), pw(a, [0, 2.0, 0]), mel(48, 44, k), 0.5, 0.42), { vignette: 0.5 });
  }),
  P("s07p8", "Depuis, il reprend ce train…", 6, 27, (c) => {
    const k = lisse(c.p);
    const t = A(c, "ctrl");
    return etat(c, viser(m3(pw(t, [-0.8, 2.8, 3.8]), pw(t, [-0.6, 2.8, 3.3]), k), vis(c, "ctrl"), mel(34, 29, k), 0.5, 0.4), { vignette: 0.46 });
  }),
  P("s07p9", "…chaque nuit : l'homme endormi", 6, 30, (c) => {
    const k = lisse(c.p);
    const f = vis(c, "pere");
    return etat(c, viser(m3(ajoute(f, [-2.6, 2.0, 1.4]), ajoute(f, [-2.2, 1.7, 1.0]), k), f, mel(40, 34, k), 0.5, 0.4), { vignette: 0.44 });
  }),
  P("s07p10", "Au cas où son fils y monterait (Noé)", 6, 35, (c) => {
    const k = lisse(c.p);
    const a = A(c, "noe");
    return etat(c, viser(m3(pw(a, [0.4, 2.9, 4.2]), pw(a, [0.3, 2.85, 3.6]), k), vis(c, "noe"), mel(36, 30, k), 0.5, 0.4), { vignette: 0.5 });
  }),

  // ============ SCÈNE 8 — la raison de la règle : un compartiment vide dans chaque wagon
  P("s08p1", "Il ne savait pas dans quel compartiment je reviendrais", 7, 0, (c) => {
    const k = lisse(c.p);
    const f = vis(c, "pere");
    return etat(c, viser(m3(ajoute(f, [-2.4, 1.9, 0.9]), ajoute(f, [-2.0, 1.5, 0.7]), k), f, mel(38, 31, k), 0.5, 0.4), { vignette: 0.46 });
  }),
  P("s08p2", "Neuf portes numérotées dans le couloir", 7, 6, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3([cc(5) - 1.0, 3.7, 1.2], [cc(5) + 1.6, 3.6, 1.2], k), [cc(8) + 1.5, 3.0, -1.5], 54, 0.5, 0.42));
  }),
  P("s08p3", "Alors la compagnie en garde un vide dans chaque wagon", 7, 9, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3([cc(4), 15, -26], [cc(8), 15, -26], k), m3([cc(4) + 1, 3.0, -5], [cc(8) + 1, 3.0, -5], k), 44, 0.5, 0.45));
  }),
  P("s08p4", "Chaque wagon : le train, fenêtres allumées, vu de loin", 7, 17, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3([118, 24, 40], [100, 22, 38], k), [36, 3.0, 0], mel(44, 40, k), 0.5, 0.42));
  }),
  P("s08p5", "La règle, c'était pour moi (Noé pleure)", 7, 19, (c) => {
    const k = lisse(c.p);
    const f = vis(c, "noe");
    return etat(c, viser(m3(ajoute(f, [3.0, 0.3, 1.7]), ajoute(f, [2.6, 0.2, 1.4]), k), f, mel(36, 30, k), 0.5, 0.4), { vignette: 0.5 });
  }),
  P("s08p6", "Pour moi", 7, 22, (c) => {
    const k = lisse(c.p);
    const f = vis(c, "noe");
    return etat(c, viser(m3(ajoute(f, [2.3, 0.1, 1.3]), ajoute(f, [2.0, 0.1, 1.1]), k), f, mel(28, 23, k), 0.5, 0.4), { vignette: 0.52 });
  }),

  // ============ SCÈNE 9 — les retrouvailles : je m'assieds, il ouvre les yeux, « Tu as mis du temps, Noé », l'aube
  P("s09p1", "Je m'assieds sur la couchette", 8, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3([cc(9) + 2.4, 3.7, -2.4], [cc(9) + 2.0, 3.5, -2.8], k), [cc(9) + 0.4, 2.6, -7.1], mel(50, 46, k), 0.5, 0.4));
  }),
  P("s09p2", "L'homme ouvre les yeux", 8, 5, (c) => {
    const k = lisse(c.p);
    const f = vis(c, "pere");
    return etat(c, viser(m3(ajoute(f, [-2.4, 1.8, 0.8]), ajoute(f, [-2.0, 1.4, 0.6]), k), f, mel(34, 28, k), 0.5, 0.4), { vignette: 0.42 });
  }),
  P("s09p3", "Il regarde les moufles", 8, 9, (c) => {
    const k = lisse(c.p);
    const mx = (C9.moufleA[0] + C9.moufleB[0]) / 2;
    return etat(c, viser(m3([mx - 0.6, 4.4, -5.3], [mx - 0.3, 3.9, -5.9], k), [mx, 1.95, -7.4], mel(44, 36, k), 0.5, 0.4), { vignette: 0.38 });
  }),
  P("s09p4", "Puis moi", 8, 12, (c) => {
    const k = lisse(c.p);
    const f = vis(c, "pere");
    return etat(c, viser(m3(ajoute(f, [-1.8, 1.4, 1.8]), ajoute(f, [-1.5, 1.1, 1.5]), k), f, mel(32, 26, k), 0.5, 0.4), { vignette: 0.42 });
  }),
  P("s09p5", "« Tu as mis du temps, Noé. »", 8, 15, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3([cc(9) + 1.7, 4.2, -2.2], [cc(9) + 1.4, 4.1, -2.4], k), [cc(9) - 0.3, 3.7, -7.5], mel(60, 54, k), 0.5, 0.42), { vignette: 0.4 });
  }),
  P("s09p6", "L'étreinte", 8, 22, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3([cc(9) + 2.3, 3.3, -0.6], [cc(9) + 2.1, 3.2, -1.2], k), [cc(9) - 0.6, 2.5, -7.2], mel(54, 48, k), 0.5, 0.4), { vignette: 0.36 });
  }),
  P("s09p7", "Mais jamais lâché", 8, 25, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3([cc(9) + 2.6, 3.5, -0.2], [cc(9) + 2.4, 3.4, -0.7], k), [cc(9) - 0.6, 2.6, -7.2], mel(56, 51, k), 0.5, 0.4), { vignette: 0.4 });
  }),
  P("s09p8", "Pendant vingt-cinq ans, il m'a gardé une place", 8, 29, (c) => {
    const k = lisse(c.p);
    const f = vis(c, "pere");
    return etat(c, viser(m3([cc(9) + 1.8, 3.1, 0.4], [cc(9) + 1.8, 3.1, -0.4], k), [cc(9) - 0.6, 2.7, -7.2], mel(52, 46, k), 0.5, 0.4), { vignette: 0.38 });
  }),
  P("s09p9", "Le jour se lève derrière la vitre du neuf", 8, 32, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3([cc(9) + 0.6, 3.5, -4.2], [cc(9) + 1.2, 3.8, -4.8], k), [cc(9) + 2.0, 4.0, ZB], mel(50, 44, k), 0.5, 0.42), { vignette: 0.32 });
  }),
  P("s09p10", "Et toi, qui te garde une place ? (grue finale sur le train lumineux à l'aube)", 8, 37, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3([118, 14, 30], [150, 24, 46], k), m3([66, 3.8, 0], [52, 6.0, 0], k), mel(50, 56, k), 0.5, 0.42), { vignette: 0.3, secousse: 0 });
  }),
];
void [HAUT_Y, FB, bas, cc, PI, ev];
