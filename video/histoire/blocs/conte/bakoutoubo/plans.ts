/**
 * « Bakoutoubo » (humour) — découpage. Chaque plan démarre sur un MOT de la voix (indice de `npx tsx scripts/mots.ts humour-bakoutoubo` ; « ! » et « ? » sont des
 * jetons à part) : aucun temps fixe, la version « son original » se recale seule. Chaque état donne le `lieu` (décor), l'étalonnage du lieu et, sur les gros
 * plans, la mise au point explicite sur le visage. Le moteur ajoute déjà zoom + secousse à chaque « Bakoutoubo » : les cadres gardent de la marge.
 */
import type { ReglageCine } from "../../cinema";
import type { CtxGen, PlanGen } from "../../types";
import { P, lisse, mel, mel3, plus, secousse, viser, type Cam, type V3 } from "../cam";
import type { EtatConte } from "../lib";
import type { EtatB } from "./Decor";
import { AERO, AVION, B, CINE, CLUB, MAIRIE, MARCHE, acteur, evAero, evAvion, evCine, evClub, evEcole, evHopital, evMarche, f, t } from "./histoire";
import { CAGE } from "./monde";
import { borne, centreTete, k01 } from "./poses";

/** Étalonnage et ambiance d'image de chaque lieu (les plans peuvent surcharger). */
const LIEU: ReglageCine[] = [
  { chaud: 0.06, sat: 1.12, bloom: 0.28, seuil: 2.0, vignette: 0.24 },
  { chaud: -0.01, contraste: 1.12, sat: 1.15, bloom: 0.34, seuil: 2.0, vignette: 0.3 },
  { chaud: 0.0, sat: 1.18, contraste: 1.06, bloom: 0.22, seuil: 2.0, vignette: 0.2, ombres: [1, 1, 1.02] },
  { chaud: 0.09, sat: 1.06, contraste: 1.1, bloom: 0.3, seuil: 2.0, vignette: 0.34, lumieres: [1.05, 1.0, 0.92], ombres: [0.98, 0.96, 1.04] },
  { chaud: -0.03, sat: 1.0, contraste: 1.05, bloom: 0.2, seuil: 2.0, vignette: 0.18, ombres: [0.97, 1.0, 1.03] },
  { chaud: 0.05, sat: 1.2, contraste: 1.14, bloom: 0.45, seuil: 1.8, vignette: 0.4, ombres: [0.92, 0.9, 1.1], lumieres: [1.06, 0.98, 0.9] },
  { chaud: 0.02, sat: 1.1, contraste: 1.06, bloom: 0.26, seuil: 2.0, vignette: 0.2 },
  { chaud: 0.12, sat: 1.16, contraste: 1.08, bloom: 0.4, seuil: 1.9, vignette: 0.3, lumieres: [1.08, 0.98, 0.9], ombres: [1.0, 0.93, 1.04] },
];
const CIELS = ["#BFE0FA", "#BFE0FA", "#F7F5EF", "#BFE0FA", "#DDEEFF", "#15142B", "#BFE0FA", "#F2A27A"];
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** État d'un plan : décor, ciel, étalonnage du lieu + réglages du plan. */
const S = (lieu: number, cam: Cam, cine: ReglageCine = {}, o: { texte?: number } = {}): EtatConte => {
  const e: EtatB = { cam, lieu, ciel: CIELS[lieu], cine: { ...LIEU[lieu], ...cine }, ...o };
  return e;
};
/** Tête d'un personnage (monde) à l'instant du plan. */
function tete(c: CtxGen, lieu: number, id: string): V3 {
  const a = acteur(B(c), c.T, lieu, id);
  return a ? centreTete(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0) : [0, 2.3, 0];
}
const pieds = (c: CtxGen, lieu: number, id: string): V3 => acteur(B(c), c.T, lieu, id)?.p ?? [0, 0, 0];
/** Gros plan : caméra en `pos`, visage visé à (sx, sy), mise au point sur le visage, flou d'arrière-plan marqué. */
function gros(lieu: number, pos: V3, sujet: V3, fov: number, sy = 0.38, sx = 0.5, cine: ReglageCine = {}): EtatConte {
  // cadre élargi de 15 % : la tête (0,8 u + la mèche) tient entière, avec la marge du coup de zoom du moteur
  return S(lieu, viser(pos, sujet, fov * 1.15, sx, sy), { focus: dist(pos, sujet), ouverture: 0.0007, flou: 0.006, ...cine });
}
/** Avancée douce de la caméra vers le sujet (fraction `k` du trajet). */
const vers = (pos: V3, sujet: V3, k: number): V3 => mel3(pos, sujet, k);

export const PLANS: PlanGen[] = [
  // ================================================================ 1 — L'ÉCOLE
  P("s1p1", "Il entre : 27 têtes identiques se tournent (accroche)", 0, 0, (c) => {
    const k = lisse(c.p);
    const e = evEcole(B(c));
    const app = k01(c.T, 0.02, 0.22) * (1 - k01(c.T, e.assis - 0.25, e.assis - 0.05));
    return S(0, viser([mel(4.5, 4.2, k), 3.7, mel(-8.85, -8.7, k)], [mel(0.6, 0.3, k), 1.5, 2], 60, 0.5, 0.52), { flou: 0 }, { texte: app });
  }),
  P("s1p2", "Le nouveau, assis à la seule place libre", 0, 7, (c) => gros(0, [mel(-0.1, 0.1, c.p), 2.3, mel(-3.7, -3.4, c.p)], tete(c, 0, "heros"), 38, 0.36)),
  P("s1p3", "Le prof et sa liste d'appel", 0, 10, (c) => {
    const pos: V3 = [mel(-0.2, -0.6, lisse(c.p)), 2.6, -2.9];
    const h = tete(c, 0, "prof");
    return S(0, viser(pos, h, 50, 0.34, 0.45), { focus: dist(pos, h), ouverture: 0.0004 });
  }),
  P("s1p4", "« Bakoutoubo ? »", 0, 14, (c) => gros(0, [-2.1, 2.5, mel(-4.3, -4.5, c.p)], tete(c, 0, "prof"), 36, 0.4)),
  P("s1p5", "« PRÉSENT ! » : 27 mains se lèvent", 0, 16, (c) => {
    const k = lisse(c.p);
    return S(0, viser([mel(-1.6, -1.0, k), mel(3.5, 3.8, k), -8.4], [0.4, 2.3, 2], 64, 0.5, 0.46));
  }),
  P("s1p6", "Vingt-sept fois le même visage", 0, 18, (c) => {
    // quatre gros plans coup sur coup, cadrés au millimètre pareil : la même tête, encore et encore
    const n = Math.min(3, Math.floor(c.p * 4));
    const i = [0, 9, 18, 27][n];
    const h = tete(c, 0, `e${i}`);
    const q = c.p * 4 - n;
    const pos: V3 = [h[0] + 0.25, h[1] + 0.12, h[2] - mel(1.98, 1.82, q)];
    return S(0, viser(pos, h, 57, 0.5, 0.4), { focus: dist(pos, h), ouverture: 0.0007, flou: 0.006 });
  }),
  P("s1p7", "Même le hamster lève la patte", 0, 24, (c) => gros(0, [mel(3.7, 3.9, c.p), 2.4, mel(-5.5, -5.9, c.p)], [CAGE[0], CAGE[1] + 0.4, CAGE[2]], 30, 0.44)),
  P("s1p8", "« Coïncidence. »", 0, 30, (c) => gros(0, [0.0, 2.25, mel(-3.3, -2.9, lisse(c.p))], tete(c, 0, "heros"), 40, 0.37)),

  // ================================================================ 2 — LE CLUB DE SPORT
  P("s2p1", "Le club : des sportifs tous identiques", 1, 0, (c) => {
    const k = lisse(c.p);
    return S(1, viser([mel(5.4, 4.6, k), 3.7, mel(-7.7, -7.3, k)], [-0.6, 1.6, 2.2], 62, 0.5, 0.46));
  }),
  P("s2p2", "Le coach : « Bakoutoubo, cinquante pompes ! »", 1, 8, (c) => gros(1, [mel(0.9, 0.7, c.p), 2.3, -2.5], tete(c, 1, "coach"), 44, 0.4)),
  P("s2p3", "« OUI COACH ! » : toute la salle au sol", 1, 12, (c) => {
    const k = lisse(c.p);
    return S(1, viser([mel(-7.2, -6.6, k), mel(4.9, 4.3, k), -4.6], [0.4, 0.7, 1.4], 60, 0.5, 0.52));
  }),
  P("s2p4", "Le nouveau, en planche, face à l'haltère", 1, 15, (c) => {
    const h = tete(c, 1, "heros");
    // côté sans gourde : rien entre la caméra et son visage, au ras de l'haltère
    const pos: V3 = [mel(-1.5, -1.3, c.p), 0.7, mel(-2.9, -2.7, c.p)];
    return gros(1, pos, [h[0], h[1] - 0.05, h[2]], 40, 0.42, 0.54);
  }),
  P("s2p5", "Gravé dans le chrome : BAKOUTOUBO", 1, 18, (c) => {
    const p = CLUB.haltere;
    const cible: V3 = [p[0] + 0.56, p[1], p[2] - 0.3];
    const pos: V3 = [mel(1.3, 1.1, lisse(c.p)), 0.6, mel(-3.7, -3.4, lisse(c.p))];
    return S(1, viser(pos, cible, 44, 0.5, 0.48), { focus: dist(pos, cible), ouverture: 0.0009, flou: 0.007 });
  }),

  // ================================================================ 3 — LE SUPERMARCHÉ
  P("s3p1", "Le rayon : tous les produits portent le même nom", 2, 0, (c) => {
    const h = pieds(c, 2, "heros");
    const z = Math.min(h[2] + 5.4, 0.2);
    return S(2, viser([0.7, 2.5, z], [0, 2.05, h[2]], 50, 0.5, 0.44), { focus: 5.4 });
  }),
  P("s3p2", "La caissière : « Votre carte de fidélité, Bakoutoubo ? »", 2, 8, (c) => gros(2, [mel(-2.0, -1.8, c.p), 2.5, 2.3], tete(c, 2, "caissiere"), 38, 0.4)),
  P("s3p3", "« Je ne suis pas Bakoutoubo ! »", 2, 13, (c) => gros(2, [mel(1.75, 1.6, c.p), 2.5, -0.2], tete(c, 2, "heros"), 32, 0.38)),
  P("s3p4", "Elle lui colle un badge sur le torse", 2, 19, (c) => {
    const e = evMarche(B(c));
    const k = k01(c.T, e.badge - 0.1, e.badge + 0.25);
    const h = tete(c, 2, "heros");
    const pos: V3 = [mel(2.2, 2.0, k), 2.3, mel(-1.5, -1.2, k)];
    const cible: V3 = [h[0] + 0.2, mel(1.95, 1.75, k), h[2]];
    return S(2, viser(pos, cible, mel(48, 43, k), 0.5, 0.42), { focus: dist(pos, cible), ouverture: 0.0006 });
  }),
  P("s3p5", "Le ticket : MERCI BAKOUTOUBO", 2, 25, (c) => {
    const tk = MARCHE.ticket;
    const k = lisse(c.p);
    const pos: V3 = [tk[0] + 0.15, mel(2.05, 2.15, k), mel(5.9, 5.6, k)];
    const cible: V3 = [tk[0], mel(1.85, 2.0, k), tk[2]];
    return S(2, viser(pos, cible, 28, 0.5, 0.42), { focus: dist(pos, cible), ouverture: 0.0008, flou: 0.006 });
  }),
  P("s3p6", "Il fixe le ticket", 2, 30, (c) => gros(2, [1.6, 2.45, mel(0.1, 0.25, c.p)], tete(c, 2, "heros"), 34, 0.38)),

  // ================================================================ 4 — LA MAIRIE
  P("s4p1", "Il fonce sur le tapis rouge", 3, 0, (c) => {
    const k = lisse(c.p);
    const h = pieds(c, 3, "heros");
    // la caméra suit sa course, dans son dos : le maire au bout du tapis, la galerie au-dessus
    return S(3, viser([mel(1.9, 1.3, k), 3.7, Math.min(h[2] + 6.6, 12.5)], [0, 2.4, h[2] - 5.5], 52, 0.5, 0.36), { focus: 8 });
  }),
  P("s4p2", "« Monsieur le maire, pourquoi… »", 3, 10, (c) => gros(3, [mel(1.3, 1.1, c.p), 2.6, -4.0], tete(c, 3, "heros"), 38, 0.38)),
  P("s4p3", "Le bureau immense, le maire minuscule derrière", 3, 17, (c) => {
    const k = lisse(c.p);
    return S(3, viser([mel(-2.9, -2.5, k), mel(4.6, 4.2, k), mel(3.6, 3.1, k)], [0, 2.6, -4.6], 54, 0.5, 0.5));
  }),
  P("s4p4", "Le maire : « Excellente question, Bakoutoubo. »", 3, 22, (c) => gros(3, [mel(-0.9, -0.7, c.p), 2.7, -1.9], tete(c, 3, "maire"), 50, 0.5)),
  P("s4p5", "La plaque : maire, fils de, petit-fils de", 3, 25, (c) => {
    const p = MAIRIE.plaque;
    const n: V3 = [Math.sin(MAIRIE.ryPlaque), 0, Math.cos(MAIRIE.ryPlaque)];
    const k = lisse(borne((c.T - t(B(c), 3, 28)) / Math.max(0.5, t(B(c), 3, 36) - t(B(c), 3, 28))));
    const y = mel(p[1] + 0.35, p[1] - 0.2, k);
    const dd = mel(5.3, 4.9, k);
    const pos: V3 = [p[0] + n[0] * dd, y + 0.05, p[2] + n[2] * dd];
    return S(3, viser(pos, [p[0], y, p[2]], 44, 0.5, mel(0.36, 0.3, k)), { focus: dd, flou: 0.003 });
  }),
  P("s4p6", "La galerie des maires : la même tête depuis toujours", 3, 36, (c) => {
    const k = lisse(c.p);
    return S(3, viser([mel(-3.4, 3.4, k), 5.5, -1.4], [mel(-3.9, 3.9, k), 6.3, -9.83], 50, 0.5, 0.42), { focus: 8.5, flou: 0.002 });
  }),

  // ================================================================ 5 — L'HÔPITAL
  P("s5p1", "La salle d'attente", 4, 0, (c) => {
    const k = lisse(c.p);
    return S(4, viser([mel(4.2, 3.4, k), 3.4, mel(7.0, 6.6, k)], [-0.6, 1.5, -1.2], 58, 0.5, 0.48));
  }),
  P("s5p2", "Le médecin : « Alors Bakoutoubo… »", 4, 7, (c) => gros(4, [-2.3, 2.5, mel(2.5, 2.7, c.p)], tete(c, 4, "medecin"), 44, 0.4)),
  P("s5p3", "« Je m'appelle pas comme ça ! »", 4, 15, (c) => gros(4, [mel(-3.7, -3.5, c.p), 2.7, 2.6], tete(c, 4, "heros"), 42, 0.38)),
  P("s5p4", "« Pardon. Bakoutoubo suivant ! »", 4, 21, (c) => gros(4, [mel(-1.9, -2.1, c.p), 2.4, 1.7], tete(c, 4, "medecin"), 46, 0.4)),
  P("s5p5", "Toute la salle d'attente se lève", 4, 25, (c) => {
    const k = lisse(c.p);
    return S(4, viser([mel(5.8, 5.2, k), 3.1, 7.0], [-0.4, 1.8, -1.3], 60, 0.5, 0.48));
  }),
  P("s5p6", "Même le squelette", 4, 31, (c) => {
    const e = evHopital(B(c));
    const k = k01(c.T, e.tic - 0.1, e.tic + 0.5);
    const h = tete(c, 4, "heros");
    const pos: V3 = [mel(-2.8, -2.7, k), 2.3, mel(4.5, 4.2, k)];
    return S(4, viser(pos, [h[0], h[1] + 0.1, h[2]], mel(57, 54, k), 0.3, 0.42), { focus: dist(pos, h) + 1.5, flou: 0.002 });
  }),

  // ================================================================ 6 — LE CINÉMA
  P("s6p1", "Incognito : lunettes noires et fausse moustache", 5, 0, (c) => {
    const h = tete(c, 5, "heros");
    const z = Math.max(h[2] - 4.6, -3.2);
    const pos: V3 = [0.6, 2.25, z];
    return S(5, viser(pos, h, 44, 0.5, 0.38), { focus: dist(pos, h), ouverture: 0.0005 });
  }),
  P("s6p2", "« Un billet pour… Kevin. »", 5, 7, (c) => gros(5, [mel(1.0, 0.85, c.p), 2.55, -5.0], tete(c, 5, "heros"), 46, 0.38)),
  P("s6p3", "Le vendeur ne lève même pas les yeux", 5, 11, (c) => gros(5, [mel(-0.9, -0.75, c.p), 2.55, -2.95], tete(c, 5, "vendeur"), 46, 0.42)),
  P("s6p4", "Le billet : BAKOUTOUBO — SALLE 4", 5, 14, (c) => {
    const b = CINE.billet;
    const k = lisse(c.p);
    const pos: V3 = [b[0] + 0.05, mel(3.7, 3.5, k), mel(-2.9, -3.0, k)];
    return S(5, viser(pos, [b[0], b[1], b[2] + 0.02], 50, 0.5, 0.42), { focus: dist(pos, b), flou: 0.003 });
  }),
  P("s6p5", "« Comment vous savez ?! » : le déguisement tombe", 5, 17, (c) => gros(5, [mel(-0.8, -0.65, c.p), 2.5, -4.95], tete(c, 5, "heros"), 46, 0.34)),
  P("s6p6", "Il lève les yeux vers l'affiche", 5, 21, (c) => gros(5, [mel(2.3, 2.1, c.p), 2.75, -5.5], tete(c, 5, "heros"), 36, 0.38)),
  P("s6p7", "L'affiche : BAKOUTOUBO, LE RETOUR", 5, 24, (c) => {
    const a = CINE.affiche;
    const k = lisse(c.p);
    const pos: V3 = [mel(2.0, 2.4, k), 2.2, mel(-0.6, -1.2, k)];
    return S(5, viser(pos, [a[0], a[1], a[2]], mel(58, 55, k), 0.5, 0.37), { focus: dist(pos, a), flou: 0.002 });
  }),

  // ================================================================ 7 — L'AÉROPORT
  P("s7p1", "Il court vers les départs", 6, 0, (c) => {
    const h = tete(c, 6, "heros");
    const pos: V3 = [0.5, 2.3, h[2] + 5.6];
    return S(6, viser(pos, h, 50, 0.5, 0.4), { focus: dist(pos, h) });
  }),
  P("s7p2", "Le tableau des départs : toutes les destinations basculent", 6, 6, (c) => {
    const k = lisse(c.p);
    return S(6, viser([mel(0.6, 0.3, k), 2.7, mel(7.4, 6.4, k)], [0, 8.5, AERO.tableau[2]], 56, 0.5, 0.36), { focus: 19, flou: 0.002 });
  }),
  P("s7p3", "L'hôtesse : « Dernier appel pour Bakoutoubo ! »", 6, 13, (c) => gros(6, [mel(4.5, 4.7, c.p), 2.5, -2.6], tete(c, 6, "hotesse"), 38, 0.4)),
  P("s7p4", "Tout l'aéroport se retourne : « BAKOUTOUBO ! »", 6, 18, (c) => {
    const k = lisse(c.p);
    return S(6, viser([mel(0.4, 0.2, k), mel(5.4, 4.6, k), mel(9.6, 8.4, k)], [0, 2.4, 1], 60, 0.5, 0.52), { focus: 8 });
  }),
  P("s7p5", "« STOP ! » … « JE M'APPELLE PAS BAKOUTOUBO ! » … puis le silence", 6, 20, (c) => {
    const e = evAero(B(c));
    const h = tete(c, 6, "heros");
    const sec = secousse(c.T, 0.07 * Math.exp(-Math.max(0, c.T - e.stop) / 0.25));
    // A : plan moyen sous les lettres géantes ; B (« JE M'APPELLE PAS… ») : on fonce sur le visage ; C (après le dernier mot) : la caméra recule sur le hall soufflé
    const kB = k01(c.T, e.je - 0.08, e.je + 0.1);
    const kC = k01(c.T, e.finNom3 - 0.02, e.finNom3 + 0.45);
    const posA: V3 = [0, 5.7, mel(9.7, 9.3, c.p)];
    const posB: V3 = [0.6, 2.7, 5.4];
    const posC: V3 = [0.4, 5.6, 11.5];
    const pos = mel3(mel3(posA, posB, kB), posC, kC);
    const cible = mel3(mel3([0, 3.0, 1], h, kB), [h[0], 2.6, h[2]], kC);
    return S(6, viser(plus(pos, sec), cible, mel(mel(46, 40, kB), 58, kC), 0.5, mel(mel(0.42, 0.38, kB), 0.52, kC)), { focus: dist(pos, h), bloom: 0.5 });
  }),

  // ================================================================ 8 — L'AVION
  P("s8p1", "Dans l'avion, enfin tranquille", 7, 0, (c) => {
    const k = lisse(c.p);
    const h = tete(c, 7, "heros");
    const pos: V3 = [mel(0.5, 0.2, k), mel(2.9, 2.7, k), mel(-8.3, -7.9, k)];
    return S(7, viser(pos, [h[0] + 0.45, h[1] + 0.1, h[2]], 58, 0.5, 0.42), { focus: dist(pos, h), ouverture: 0.0004 });
  }),
  P("s8p2", "Le pilote se retourne", 7, 3, (c) => gros(7, [0.3, 2.5, AVION.pilote[2] + mel(5.2, 4.7, lisse(c.p))], tete(c, 7, "pilote"), 48, 0.5, 0.5, { ouverture: 0.0003 })),
  P("s8p3", "« Vous êtes le seul… »", 7, 6, (c) => gros(7, [mel(0.3, 0.2, c.p), 2.5, AVION.pilote[2] + 2.9], tete(c, 7, "pilote"), 46, 0.42)),
  P("s8p4", "Le nouveau ouvre un œil… et s'inquiète", 7, 12, (c) => gros(7, [-0.85, 2.15, mel(-8.0, -7.8, c.p)], tete(c, 7, "heros"), 48, 0.38)),
  P("s8p6", "Confettis, écharpe, haut-de-forme : toute la cabine applaudit", 7, 21, (c) => {
    const h = tete(c, 7, "heros");
    const k = lisse(c.p);
    const pos: V3 = [mel(-0.1, -0.3, k), 2.85, mel(-8.0, -7.8, k)];
    return S(7, viser(pos, [h[0] + 0.25, h[1] + 0.45, h[2]], 64, 0.5, 0.42), { focus: dist(pos, h), ouverture: 0.0004 });
  }),
  P("s8p7", "Le badge : BAKOUTOUBO Iᵉʳ", 7, 25, (c) => {
    const e = evAvion(B(c));
    const k = k01(c.T, e.badge - 0.2, e.badge + 0.2);
    const h = tete(c, 7, "heros");
    const pos: V3 = [-1.0, 1.95, mel(-8.0, -7.8, k)];
    const cible: V3 = [h[0], mel(h[1], h[1] - 0.3, k), h[2]];
    return S(7, viser(pos, cible, mel(62, 58, k), 0.5, 0.42), { focus: dist(pos, cible), ouverture: 0.0005 });
  }),
  P("s8p8", "Le nouveau maire, résigné (question finale)", 7, 27, (c) => {
    const k = lisse(c.p);
    const h = tete(c, 7, "heros");
    const pos: V3 = [mel(-0.9, -0.5, k), mel(2.3, 2.5, k), mel(-7.85, -8.0, k)];
    return S(7, viser(pos, [h[0], h[1] - 0.1, h[2]], mel(66, 70, k), 0.5, 0.47), { focus: dist(pos, h), ouverture: 0.0004 });
  }),
];
void f;
void vers;
void evCine;
void evClub;
void AVION;
