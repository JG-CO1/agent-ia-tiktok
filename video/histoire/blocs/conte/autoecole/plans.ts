/**
 * « L'auto-école de l'enfer » (humour) — découpage. Chaque plan démarre sur un MOT de la voix (indices de `npx tsx scripts/mots.ts
 * humour-auto-ecole`) : aucun temps fixe. Règle de cadrage (retour du propriétaire) : on DÉZOOME ; un plan toutes les 2 à 4 s environ ;
 * surtout des plans LARGES (la voiture ENTIÈRE dans son décor) et MOYENS (les deux personnages dans l'habitacle, la voiture autour) ;
 * gros plans et inserts réservés aux gags (≈ 1 plan sur 6 au plus).
 * Gag récurrent : à chaque « C'est exactement ce qu'il ne fallait pas faire. », le MÊME plan (`fetiche`) : plan moyen sur le moniteur à
 * travers sa vitre, caméra liée à la voiture (même cadre exact à chaque fois), il abaisse ses lunettes ; petit coup de zoom sur « exactement ».
 * Zones de l'écran (1080 × 1920) : visages entre y ≈ 450 et 1150 ; sous-titres à y = 1344 ; rien d'important sous la pastille (haut gauche),
 * l'autocollant FAUTE (haut droite) ni le bandeau d'accroche (haut, scène 1).
 */
import type { ReglageCine } from "../../cinema";
import type { CtxGen } from "../../types";
import { P, viser, type Cam, type V3 } from "../cam";
import type { EtatConte } from "../lib";
import { L, R, acteur, autoEcole, lieuDe, surAutoPlat, teteDe, type DonneesB } from "./histoire";
import { lisse, mel } from "./poses";

/** État d'un plan de ce monde : `lieu` et `centre` (zone d'ombres du soleil). */
export type EtatB = EtatConte & { lieu?: number; centre?: V3 };

const BASE: ReglageCine = { chaud: 0.03, sat: 1.18, contraste: 1.05, bloom: 0.18, seuil: 2.0, vignette: 0.14, ao: 1.0 };
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const E = (c: CtxGen) => R(c).e;
const D = (c: CtxGen): DonneesB => R(c);

/** Coup de zoom : resserre le champ (fraction `a`) à l'instant t0, retour en 0,3 s. */
function zp(T: number, t0: number, a = 0.1): number {
  const u = T - t0;
  if (u < 0 || u > 0.9) return 1;
  return 1 - a * Math.min(1, u / 0.045) * Math.exp(-u / 0.2);
}
function S(cam: Cam, cine: ReglageCine, cible: V3): EtatB {
  return { cam, ciel: "#8CC4F2", cine: { ...BASE, ...cine }, lieu: lieuDe(cible), centre: [cible[0], 0, cible[2]] };
}
/** Plan large : caméra en `pos`, visée `cible`. */
function large(pos: V3, cible: V3, fov: number, o: { sy?: number; sx?: number } = {}): EtatB {
  return S(viser(pos, cible, fov, o.sx ?? 0.5, o.sy ?? 0.5), { focus: dist(pos, cible), ouverture: 0.0003, flou: 0.004 }, cible);
}
/** Plan lié à la voiture : caméra et visée dans le repère de la voiture (sans roulis : cadre stable). */
function auto(c: CtxGen, cam: V3, vise: V3, fov: number, o: { sy?: number; sx?: number; T?: number } = {}): EtatB {
  const a = autoEcole(D(c), o.T ?? c.T);
  const pos = surAutoPlat(a, cam);
  const cible = surAutoPlat(a, vise);
  return S(viser(pos, cible, fov, o.sx ?? 0.5, o.sy ?? 0.5), { focus: dist(pos, cible), ouverture: 0.0004, flou: 0.004 }, cible);
}
/** Tête d'un personnage. */
function tete(c: CtxGen, id: string, T = c.T): V3 {
  const a = acteur(D(c), T, id);
  return a ? teteDe(a) : [0, 2.5, 0];
}
/** Plan lié à la voiture visant la tête d'un personnage (moyen : la tête vers le tiers haut, le buste et la portière dans le cadre). */
function surTete(c: CtxGen, id: string, cam: V3, fov: number, o: { sy?: number; dy?: number; zoom?: number } = {}): EtatB {
  const a = autoEcole(D(c), c.T);
  const pos = surAutoPlat(a, cam);
  const t = tete(c, id);
  const cible: V3 = [t[0], t[1] + (o.dy ?? -0.45), t[2]];
  return S(viser(pos, cible, fov * (o.zoom ?? 1), 0.5, o.sy ?? 0.42), { focus: dist(pos, t), ouverture: 0.0005, flou: 0.004 }, cible);
}
/** Le plan fétiche (identique aux cinq occurrences) : le moniteur à travers sa vitre, de trois quarts avant, il abaisse ses lunettes. */
function fetiche(c: CtxGen, exact: number): EtatB {
  return surTete(c, "moniteur", [-4.9, 3.1, 2.7], 40, { sy: 0.42, dy: -0.5, zoom: zp(c.T, exact, 0.1) });
}
/** Les deux à travers le pare-brise (plan moyen : la voiture coupée au capot). */
const duo = (c: CtxGen, fov = 44, recul = 7.8) => auto(c, [0.2, 3.5, recul], [0, 2.25, -0.4], fov, { sy: 0.47 });
const l0 = (x: number, y: number, z: number) => L(0, x, y, z);
const l1 = (x: number, y: number, z: number) => L(1, x, y, z);
const l2 = (x: number, y: number, z: number) => L(2, x, y, z);
const l3 = (x: number, y: number, z: number) => L(3, x, y, z);
const l4 = (x: number, y: number, z: number) => L(4, x, y, z);

export const PLANS_AUTOECOLE = [
  // ================================================================ S1 — L'ACCROCHE (rue de l'auto-école)
  P("s0p1", "« Bienvenue. » La façade orange, l'enseigne, la voiture garée ; le candidat arrive à pied", 0, 0, (c) => {
    const k = lisse(c.p);
    return large(l0(mel(4.5, 3.8, k), 3.0, 12.5), l0(2.2, 3.4, -6.0), 54, { sy: 0.55 });
  }),
  P("s0p2", "« Je suis le meilleur moniteur de France. » Face à la voiture : le moniteur installé, torse bombé, doigt pointé vers la vitrine", 0, 5, (c) => duo(c, 46, 8.2)),
  P("s0p3", "« J'ai éliminé quatre-vingt-dix pour cent de mes élèves. » INSERT : le TABLEAU D'HONNEUR, photos barrées de rouge", 0, 8, (c) => {
    const k = lisse(c.p);
    return large(l0(-2.2, 2.6, mel(-3.2, -3.9, k)), l0(-2.2, 2.25, -9.45), 46, { sy: 0.56 });
  }),
  P("s0p4", "« Éliminé… comment ça, éliminé ? » Le candidat au volant, côté rue, inquiet", 0, 16, (c) => surTete(c, "candidat", [4.9, 3.1, 2.6], 42, { sy: 0.46 })),
  P("s0p5", "« Recalés. Pour l'instant. » Les deux à travers le pare-brise", 0, 21, (c) => duo(c, 46, 8.0)),

  // ================================================================ S2 — LES YEUX FERMÉS (parking)
  P("s1p1", "« Démarrez. Les yeux fermés. » Le parking, la voiture au départ, les poubelles alignées plus loin", 1, 0, (c) => {
    const k = lisse(c.p);
    return large(l1(mel(-3, -4, k), 5.0, 17), l1(-9, 1.0, 0), 50, { sy: 0.52 });
  }),
  P("s1p2", "« Les yeux fermés ?! Un vrai pilote… » GROS PLAN : le candidat ferme les yeux, à travers le pare-brise", 1, 4, (c) => surTete(c, "candidat", [0.9, 3.0, 5.2], 32, { sy: 0.44, dy: -0.25 })),
  P("s1p3", "« …sent la route. » Plan large : zigzags, les poubelles fauchées volent, la peau de banane", 1, 11, (c) => {
    const k = lisse(c.p);
    return large(l1(mel(7, 9, k), 4.2, 15), l1(mel(3, 9, k), 1.4, 0), 52, { sy: 0.52 });
  }),
  P("s1p4", "« J'ai bien fait ? » La voiture arrêtée, la peau de banane sur le pare-brise", 1, 14, (c) => auto(c, [3.4, 3.4, 9.0], [0, 2.0, 0.6], 46, { sy: 0.5 })),
  P("s1p5", "« C'est exactement ce qu'il ne fallait pas faire. » FÉTICHE 1", 1, 18, (c) => fetiche(c, E(c).exact1)),

  // ================================================================ S3 — LE CRÉNEAU
  P("s2p1", "« Créneau. Entre la rouge et la bleue. » La rue : la voiture arrive, clignotant ; la rouge et la bleue garées", 2, 0, (c) => {
    const k = lisse(c.p);
    return large(l2(mel(9, 6, k), 4.0, 15.5), l2(mel(6, 1, k), 1.2, -3.2), 52, { sy: 0.52 });
  }),
  P("s2p2", "« …et la bleue. Là… » Vue plongeante : tête-à-queue à 360°, la voiture tamponne la bleue puis la rouge", 2, 6, () => large(l2(0.8, 17, 7.5), l2(-0.2, 0, -2.6), 54, { sy: 0.5 })),
  P("s2p3", "« …c'était bien ? » La voiture de travers, deux roues sur le trottoir, alarmes", 2, 8, () => large(l2(-7.5, 3.0, 9.5), l2(0.2, 1.4, -4.4), 50, { sy: 0.52 })),
  P("s2p4", "« C'est exactement ce qu'il ne fallait pas faire. » FÉTICHE 2", 2, 11, (c) => fetiche(c, E(c).exact2)),
  P("s2p5", "« C'est la faute du rétroviseur. » Le moniteur gronde le rétroviseur, doigt pointé", 2, 19, (c) => auto(c, [-3.6, 3.2, 6.6], [-1.5, 2.35, 0.3], 44, { sy: 0.48 })),
  P("s2p6", "« Toi, tu es puni. » Il retourne le rétroviseur contre la portière", 2, 24, (c) => auto(c, [-4.6, 2.9, 4.6], [-1.6, 2.2, 0.4], 42, { sy: 0.48 })),

  // ================================================================ S4 — LE ROND-POINT
  P("s3p1", "« À droite. Encore à droite. » Vue aérienne : la voiture tourne en rond, en accéléré", 3, 0, (c) => {
    const k = lisse(c.p);
    return large(l3(mel(4, 6, k), 34, 24), l3(3.5, 0, 0.5), 54, { sy: 0.5 });
  }),
  P("s3p2", "« Encore à droite. » La mamie sur son banc salue la voiture qui passe", 3, 5, () => large(l3(29, 3.4, 7.5), l3(16, 1.6, 0.5), 46, { sy: 0.52 })),
  P("s3p3", "« On tourne en rond depuis dix minutes ! » Le candidat, de plus en plus énervé, caméra qui tourne avec la voiture", 3, 8, (c) => surTete(c, "candidat", [5.0, 3.2, 2.8], 44, { sy: 0.46 })),
  P("s3p4", "« Itinéraire stratégique. » Deux tours plus tard, la mamie tricote", 3, 16, () => large(l3(27, 3.0, -7), l3(17, 1.3, 0.0), 46, { sy: 0.53 })),
  P("s3p5", "« On donne le tournis aux radars. » Le RADAR tourne sur son poteau : yeux en spirale", 3, 18, (c) => auto(c, [6.4, 5.4, 0.0], [9.8, 4.9, 0.0], 50, { sy: 0.45 })),
  P("s3p6", "« Et là, j'ai bien fait ? » La mamie lève sa pancarte « 6 TOURS »", 3, 24, () => large(l3(28, 3.6, 4.5), l3(17, 2.6, 0.2), 48, { sy: 0.5 })),
  P("s3p7", "« C'est exactement ce qu'il ne fallait pas faire. » FÉTICHE 3", 3, 30, (c) => fetiche(c, E(c).exact3)),

  // ================================================================ S5 — LE CÔNE (avenue)
  P("s4p1", "« Slalom ! Plus vite ! » La piste de cônes, la voiture zigzague trop vite", 4, 0, (c) => {
    const k = lisse(c.p);
    return large(l4(mel(-34, -38, k), 3.8, 17), l4(mel(-44, -38, k), 1.2, 2), 52, { sy: 0.52 });
  }),
  P("s4p2", "« Plus vite ! » Un cône s'envole en tournoyant… et atterrit sur le toit", 4, 5, () => large(l4(-23, 3.6, 15.5), l4(-30, 2.4, 2.0), 52, { sy: 0.52 })),
  P("s4p3", "« Il y a un cône sur le toit. » Plan moyen du toit : le cône bien droit", 4, 8, (c) => auto(c, [4.6, 5.6, 4.8], [0.0, 3.4, -0.8], 46, { sy: 0.5 })),
  P("s4p4", "« Maintenant, on est prioritaires. » Les autres voitures pilent et s'écartent ; le cône clignote comme un gyrophare", 4, 17, (c) => {
    const a = autoEcole(D(c), c.T);
    return large([a.p[0] + 22, 8.5, a.p[2] + 9], [a.p[0] + 9, 1.2, a.p[2]], 50, { sy: 0.52 });
  }),

  // ================================================================ S6 — LE CRAQUAGE
  P("s5p1", "« Clignotant, » INSERT : le clignotant qui clignote", 5, 0, (c) => auto(c, [3.0, 2.0, 5.4], [1.75, 1.4, 2.6], 46, { sy: 0.5 })),
  P("s5p2", "« rétro, » Le candidat jette un œil au rétroviseur", 5, 1, (c) => surTete(c, "candidat", [4.9, 3.1, 2.6], 42, { sy: 0.46 })),
  P("s5p3", "« frein. » La voiture freine : feux stop allumés", 5, 2, (c) => auto(c, [3.0, 3.6, -11], [0, 1.6, 0], 46, { sy: 0.52 })),
  P("s5p4", "« Sérieux, j'ai bien fait ? » Les deux à travers le pare-brise", 5, 3, (c) => duo(c)),
  P("s5p5", "« C'est exactement ce qu'il ne fallait pas faire. » FÉTICHE 4", 5, 8, (c) => fetiche(c, E(c).exact5)),
  P("s5p6", "« Mais pourquoi ?! » Le candidat, rouge, les mains sur la tête", 5, 16, (c) => surTete(c, "candidat", [4.9, 3.1, 2.6], 44, { sy: 0.46 })),
  P("s5p7", "« Parce que moi, je ne l'aurais jamais fait. » Le moniteur, index levé, sûr de lui", 5, 19, (c) => surTete(c, "moniteur", [-1.6, 3.4, 6.8], 42, { sy: 0.44 })),
  P("s5p8", "« Stop ! » Il tire le frein à main : la voiture pile net et pivote", 5, 27, () => large(l4(64, 3.4, 11), l4(52, 1.5, -0.5), 50, { sy: 0.52 })),
  P("s5p9", "« Vous savez seulement conduire, vous ?! » Lunettes de travers ; la planchette s'envole et retombe sur le capot", 5, 29, (c) => duo(c, 50, 8.6)),

  // ================================================================ S7 — L'AVEU
  P("s6p1", "« Conduire… conduire… » Le moniteur transpire, regard fuyant", 6, 0, (c) => surTete(c, "moniteur", [-1.8, 3.3, 6.6], 42, { sy: 0.44 })),
  P("s6p2", "« Disons que je m'entraîne. » Plan large : la voiture de travers devant le CENTRE D'EXAMEN", 6, 2, (c) => {
    const k = lisse(c.p);
    const a = autoEcole(D(c), c.T);
    return large([a.p[0] + mel(3, 2, k), 4.2, a.p[2] + 17], [a.p[0], 4.0, a.p[2] - 8], 52, { sy: 0.5 });
  }),
  P("s6p3", "« Vous vous entraînez ?! » Le candidat, bouche bée", 6, 6, (c) => surTete(c, "candidat", [4.9, 3.1, 2.6], 42, { sy: 0.46 })),
  P("s6p4", "« Cette voiture, c'est pour réviser. » Depuis la banquette arrière : il ouvre la boîte à gants", 6, 10, (c) => auto(c, [0.35, 3.05, -2.45], [-0.55, 2.05, 0.8], 58, { sy: 0.5 })),
  P("s6p5", "« Je repasse le permis jeudi. » INSERT : feuilles RECALÉ, livre CODE DE LA ROUTE, calendrier « JEUDI : PERMIS (14e essai) »", 6, 15, (c) => auto(c, [0.25, 2.95, -0.15], [-0.85, 2.05, 0.82], 50, { sy: 0.5 })),
  P("s6p6", "« Quatorzième fois. » Les deux à travers le pare-brise", 6, 20, (c) => duo(c)),

  // ================================================================ S8 — RECALÉ
  P("s7p1", "« Par contre, vous, » Depuis la banquette : il lève son gros tampon", 7, 0, (c) => auto(c, [0.2, 3.05, -2.5], [-0.6, 2.4, 0.6], 58, { sy: 0.48 })),
  P("s7p2", "« vous êtes recalé. » INSERT : TCHAC ! « RECALÉ » en rouge sur la feuille", 7, 4, (c) => auto(c, [-0.35, 3.15, -0.15], [-0.62, 2.29, 1.02], 46, { sy: 0.5 })),
  P("s7p3", "« Recalé ?! Mais pourquoi ?! » Le candidat furieux", 7, 8, (c) => surTete(c, "candidat", [4.9, 3.1, 2.6], 44, { sy: 0.46 })),
  P("s7p4", "« Vous êtes monté avec quelqu'un qui n'a pas le permis. » Les deux à travers le pare-brise", 7, 11, (c) => duo(c)),
  P("s7p5", "« C'est exactement ce qu'il ne fallait pas faire. » FÉTICHE 5", 7, 21, (c) => fetiche(c, E(c).exact7)),
  P("s7p6", "« Et toi, tu serais resté… » Le candidat nous regarde", 7, 29, (c) => surTete(c, "candidat", [0.9, 3.0, 5.4], 34, { sy: 0.44, dy: -0.3 })),
  P("s7p7", "« …combien de temps dans cette voiture ? » Plan large final : la voiture de travers, le cône sur le toit, le moniteur fier, le centre d'examen", 7, 34, (c) => {
    const a = autoEcole(D(c), c.T);
    const k = lisse(Math.min(1, (c.T - (c.T - c.t)) / 3));
    return large([a.p[0] + mel(9, 11, k), mel(4.2, 5.0, k), a.p[2] + mel(15, 17, k)], [a.p[0] + 1, 2.6, a.p[2] - 3], 50, { sy: 0.5 });
  }),
];
