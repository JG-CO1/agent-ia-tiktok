/**
 * « Dans ma ville, il est interdit de tourner le dos à la mer » (plage) — découpage. Chaque plan démarre sur un MOT de la voix (indices de
 * `npx tsx scripts/mots.ts plage-dos-mer`) : aucun temps fixe. Chaque état donne le brouillard et le fond (couleurs du ciel de l'instant),
 * l'étalonnage de la période (après-midi, or, couchant ; souvenirs : tempête froide, nuit, soirs dorés) et, sur les gros plans, la mise au point.
 * Repère : la mer vers −z, la plage z ∈ [0 ; 21], la promenade à y = 2,4 (z ∈ [21 ; 30]), la ville au-delà, la dune et la cabane en z ≈ 64 (cachées avant S6).
 */
import type { ReglageCine } from "../../cinema";
import type { CtxGen, PlanGen } from "../../types";
import { P, lisse, mel, mel3, viser, type Cam, type V3 } from "../cam";
import type { EtatConte } from "../lib";
import type { EtatPl } from "./Decor";
import { CAM_ACCROCHE, E, FOULE, P_, RENCONTRE, acteur, ambiance, bateau, periode, type Periode } from "./histoire";
import { BORD, CABANE, PANNEAU, PROM, ROCHER_MERE, Z_CAB_AV, yDune } from "./monde";
import { centreTete, k01 } from "./poses";

const BASE: Record<Periode, ReglageCine> = {
  jour: { chaud: 0.04, sat: 1.08, contraste: 1.08, bloom: 0.32, seuil: 1.15, vignette: 0.28, ao: 0.8 },
  dore: { chaud: 0.12, sat: 1.06, contraste: 1.08, bloom: 0.4, seuil: 1.1, vignette: 0.32, ao: 0.8, lumieres: [1.06, 1.0, 0.9] },
  couchant: { chaud: 0.1, sat: 1.08, contraste: 1.1, bloom: 0.34, seuil: 1.2, vignette: 0.34, ao: 0.8, ombres: [0.94, 0.94, 1.1], lumieres: [1.08, 0.99, 0.88] },
  tempete: { chaud: -0.06, sat: 0.72, contraste: 1.14, bloom: 0.4, seuil: 1.1, vignette: 0.52, ao: 0.7, ombres: [0.92, 0.98, 1.08] },
  nuit: { chaud: -0.08, sat: 0.78, contraste: 1.12, bloom: 0.5, seuil: 1.0, vignette: 0.5, ao: 0.7, ombres: [0.9, 0.96, 1.12] },
  soirs: { chaud: 0.2, sat: 0.86, contraste: 1.06, bloom: 0.36, seuil: 1.15, vignette: 0.46, ao: 0.75, lumieres: [1.1, 1.0, 0.84], ombres: [1.0, 0.94, 0.88] },
};
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
type O = { texte?: number };
/** État : brouillard et fond = ciel de l'instant ; étalonnage de la période. */
function S(c: CtxGen, cam: Cam, cine: ReglageCine = {}, o: O = {}): EtatConte {
  const d = P_(c);
  const a = ambiance(d, c.T);
  const p = periode(d, c.T);
  const e: EtatPl = { cam, brouillard: a.brume, ciel: a.hor, cine: { ...BASE[p], ...cine }, texte: o.texte };
  return e;
}
/** Tête d'un personnage (monde) à l'instant du plan. */
function tete(c: CtxGen, id: string, repli: V3): V3 {
  const a = acteur(P_(c), c.T, id);
  return a ? centreTete(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0) : repli;
}
const pieds = (c: CtxGen, id: string, repli: V3): V3 => acteur(P_(c), c.T, id)?.p ?? repli;
/** Gros plan : visage visé à (sx, sy), mise au point sur le visage, arrière-plan flou. */
function gros(c: CtxGen, pos: V3, sujet: V3, fov: number, sy = 0.4, sx = 0.5, cine: ReglageCine = {}): EtatConte {
  return S(c, viser(pos, sujet, fov, sx, sy), { focus: dist(pos, sujet), ouverture: 0.0006, flou: 0.006, ...cine });
}
/** Plan moyen ou large : mise au point sur le sujet, profondeur de champ légère. */
function moyen(c: CtxGen, pos: V3, sujet: V3, fov: number, sy = 0.42, sx = 0.5, cine: ReglageCine = {}): EtatConte {
  return S(c, viser(pos, sujet, fov, sx, sy), { focus: dist(pos, sujet), ouverture: 0.0003, ...cine });
}
/** L'habitant du premier rang de la promenade le plus proche de x = −4,5 (gros plan du hurlement). */
const CRI = (() => {
  let b = 0;
  FOULE.prom.forEach((h, i) => {
    const q = FOULE.prom[b];
    if (Math.hypot(h.x + 4.5, h.z - 22.6) < Math.hypot(q.x + 4.5, q.z - 22.6)) b = i;
  });
  return b;
})();
const NARR_BORD: V3 = [BORD[0], BORD[1] + 1.95, BORD[2]];
const NARR_PROM: V3 = [PROM[0], PROM[1] + 1.95, PROM[2]];
const MERE_T: V3 = [ROCHER_MERE[0], ROCHER_MERE[1] + 2.2, ROCHER_MERE[2]];
const FEN: V3 = [CABANE[0] - 0.85, CABANE[1] + 2.3, Z_CAB_AV + 0.75];

export const PLANS: PlanGen[] = [
  // ================================================================ 1 — INTERDIT DE TOURNER LE DOS À LA MER
  P("s1p1", "Toute la plage regarde la mer ; un seul garçon jette un œil derrière lui (accroche)", 0, 0, (c) => {
    const k = lisse(c.p);
    const h = tete(c, "narrateur", NARR_BORD);
    const pos: V3 = [mel(CAM_ACCROCHE[0], CAM_ACCROCHE[0] + 0.8, k), mel(CAM_ACCROCHE[1], CAM_ACCROCHE[1] - 0.2, k), mel(CAM_ACCROCHE[2], CAM_ACCROCHE[2] - 1.2, k)];
    const app = k01(c.T, 0.02, 0.25) * (1 - k01(c.T, 3.0, 3.25));
    return S(c, viser(pos, h, 46, 0.42, 0.66), { flou: 0, focus: dist(pos, h) }, { texte: app });
  }),
  P("s1p3", "Tous les visages tournés vers la mer", 0, 14, (c) => {
    const k = lisse(c.p);
    const h = tete(c, "narrateur", NARR_BORD);
    const pos: V3 = [mel(16.2, 17.4, k), 1.75, mel(-4.6, -4.0, k)];
    return moyen(c, pos, [h[0], h[1] - 0.2, h[2] + 1.5], 42, 0.45);
  }),

  // ================================================================ 2 — LA RÈGLE
  P("s2p1", "Les cabanes : des fenêtres côté vagues seulement", 1, 0, (c) => {
    const k = lisse(c.p);
    const pos: V3 = [mel(47.5, 45.5, k), mel(2.6, 2.4, k), mel(7.5, 9.5, k)];
    return moyen(c, pos, [31, 1.9, 14.2], 44, 0.5);
  }),
  P("s2p2", "Leurs dos sont aveugles", 1, 6, (c) => {
    const k = lisse(c.p);
    const pos: V3 = [mel(25.5, 24.0, k), 5.0, 21.4];
    return moyen(c, pos, [17, 1.7, 15.5], 46, 0.5);
  }),
  P("s2p3", "Le marchand de glaces sert à reculons", 1, 9, (c) => {
    const k = lisse(c.p);
    const pos: V3 = [mel(24.6, 24.0, k), 3.9, mel(17.6, 18.4, k)];
    return moyen(c, pos, [22.1, 4.4, 26.4], 48, 0.5, 0.5, { focus: 8.2 });
  }),
  P("s2p4", "On rentre chez soi en marchant en arrière", 1, 16, (c) => {
    const k = lisse(c.p);
    const w = pieds(c, "wA", [31, 1, 15]);
    const pos: V3 = [mel(34.6, 34.0, k), 1.8, mel(4.6, 5.6, k)];
    return moyen(c, pos, [31.6, w[1] + 2.0, w[2] + 0.5], 50, 0.5);
  }),
  P("s2p5", "Un œil dans le rétroviseur du poignet", 1, 21, (c) => {
    const h = tete(c, "wB", [32, 3, 15]);
    const pos: V3 = [h[0] - 1.3, h[1] + 0.05, h[2] - 3.8];
    return gros(c, pos, [h[0] - 0.3, h[1] - 0.25, h[2]], 36, 0.42);
  }),
  P("s2p6", "Le panneau : « Ne tournez jamais le dos à la mer »", 1, 24, (c) => {
    const k = lisse(c.p);
    const centre: V3 = [PANNEAU[0], PANNEAU[1] + 2.35, PANNEAU[2]];
    const pos: V3 = [mel(-5.6, -6.1, k), 4.6, mel(28.8, 28.0, k)];
    return moyen(c, pos, centre, 36, 0.42, 0.5, { flou: 0 });
  }),
  P("s2p7", "Car la mer oublie ceux qui lui tournent le dos", 1, 29, (c) => {
    const k = lisse(c.p);
    const pos: V3 = [mel(12, 14, k), mel(9.0, 8.4, k), mel(28.6, 27.6, k)];
    return moyen(c, pos, [16, 1.5, -20], 46, 0.55, 0.5, { focus: 30 });
  }),

  // ================================================================ 3 — LE BATEAU DE PAPA, MAMAN SUR LES ROCHERS
  P("s3p1", "Moi, la mer, je la déteste", 2, 0, (c) => {
    const h = tete(c, "narrateur", NARR_BORD);
    const k = lisse(c.p);
    const pos: V3 = [mel(18.2, 17.8, k), 2.0, mel(-1.9, -1.4, k)];
    return gros(c, pos, h, 34, 0.4);
  }),
  P("s3p2", "Souvenir : le bateau de papa part dans la tempête", 2, 6, (c) => {
    const b = bateau(P_(c), c.T).p;
    const k = lisse(c.p);
    const pos: V3 = add(b, [mel(3.4, 2.8, k), 2.4, mel(8.4, 7.4, k)]);
    return moyen(c, pos, add(b, [0.2, 1.8, 2.2]), 42, 0.46);
  }),
  P("s3p3", "Elle a pris le bateau", 2, 13, (c) => {
    const b = bateau(P_(c), c.T).p;
    const k = lisse(c.p);
    // contrôle du rendu : à 2,6 m une vague passait devant l'objectif (image presque blanche ≈ 0,3 s) — caméra plus haute, regard plongeant
    const pos: V3 = add(b, [mel(-13, -15, k), 6.2, mel(15, 17, k)]);
    return moyen(c, pos, add(b, [0, 0.8, -2]), 42, 0.52);
  }),
  P("s3p4", "Depuis, chaque soir, maman fixe l'horizon", 2, 18, (c) => {
    const h = tete(c, "mere", MERE_T);
    const k = lisse(c.p);
    const pos: V3 = [mel(-41.6, -42.2, k), 3.9, mel(5.2, 4.2, k)];
    return moyen(c, pos, [h[0] - 0.4, h[1] - 0.2, h[2] - 4], 42, 0.48, 0.5, { focus: dist(pos, h) });
  }),
  P("s3p5", "Son visage tourné vers le large", 2, 21, (c) => {
    const h = tete(c, "mere", MERE_T);
    const k = lisse(c.p);
    const pos: V3 = [mel(-42.6, -43.0, k), h[1] + 0.1, mel(-7.9, -7.6, k)];
    return gros(c, pos, h, 32, 0.4);
  }),
  P("s3p6", "Les rochers noirs", 2, 25, (c) => {
    const k = lisse(c.p);
    const pos: V3 = [mel(-28, -30, k), 5.2, mel(-13, -12, k)];
    return moyen(c, pos, [-46, 2.2, -2], 44, 0.5);
  }),

  // ================================================================ 4 — LE REFLET
  P("s4p1", "Moi, je regarde l'eau", 3, 0, (c) => {
    const h = tete(c, "narrateur", NARR_BORD);
    const k = lisse(c.p);
    const pos: V3 = [mel(20.4, 19.8, k), 1.7, mel(-2.4, -1.9, k)];
    return moyen(c, pos, [h[0], h[1] - 0.7, h[2] - 0.6], 40, 0.42, 0.5, { focus: dist(pos, h) });
  }),
  P("s4p2", "Dans le reflet…", 3, 8, (c) => {
    const k = lisse(c.p);
    const pos: V3 = [mel(17.0, 17.05, k), mel(2.9, 2.5, k), mel(-0.9, -0.5, k)];
    const cible: V3 = [16.95, 0.12, 1.75];
    return S(c, viser(pos, cible, 44, 0.5, 0.46), { focus: dist(pos, cible), ouverture: 0.0006, flou: 0.006 });
  }),
  P("s4p3", "Une petite lumière s'allume", 3, 11, (c) => {
    const k = lisse(c.p);
    const pos: V3 = [mel(17.15, 17.12, k), mel(1.55, 1.3, k), mel(0.55, 0.85, k)];
    const cible: V3 = [17.12, 0.12, 1.88];
    return S(c, viser(pos, cible, 38, 0.5, 0.5), { focus: dist(pos, cible), ouverture: 0.0008, flou: 0.007, bloom: 0.7 });
  }),
  P("s4p4", "Je n'ai jamais eu le droit de vérifier", 3, 18, (c) => {
    const h = tete(c, "narrateur", NARR_BORD);
    const k = lisse(c.p);
    const pos: V3 = [mel(18.3, 18.0, k), 0.9, mel(-1.3, -1.0, k)];
    return gros(c, pos, h, 34, 0.38);
  }),

  // ================================================================ 5 — JE ME RETOURNE
  P("s5p1", "Ce soir, je craque", 4, 0, (c) => {
    const h = tete(c, "narrateur", NARR_PROM);
    const k = lisse(c.p);
    const pos: V3 = [mel(0.9, 0.6, k), h[1] + 0.15, mel(19.4, 19.9, k)];
    return gros(c, pos, h, 34, 0.4);
  }),
  P("s5p2", "Sur la promenade, devant tout le monde", 4, 4, (c) => {
    const k = lisse(c.p);
    const pos: V3 = [mel(-1.5, -0.5, k), mel(8.2, 7.4, k), mel(7, 9, k)];
    return moyen(c, pos, [0, 4.0, 24], 44, 0.5);
  }),
  P("s5p3", "Je me retourne", 4, 11, (c) => {
    const h = tete(c, "narrateur", NARR_PROM);
    const k = lisse(c.p);
    const pos: V3 = [mel(2.1, 1.6, k), h[1] + 0.2, mel(20.0, 20.3, k)];
    return gros(c, pos, h, 36, 0.42);
  }),
  P("s5p4", "Dos à la mer", 4, 14, (c) => {
    const h = tete(c, "narrateur", NARR_PROM);
    const k = lisse(c.p);
    const pos: V3 = [mel(0.6, 0.3, k), h[1] + 0.4, mel(29.0, 28.4, k)];
    return moyen(c, pos, h, 40, 0.46, 0.5, { ouverture: 0.0005, flou: 0.006 });
  }),
  P("s5p5", "Les gens hurlent", 4, 18, (c) => {
    const k = lisse(c.p);
    const h = tete(c, `r${CRI}`, [-4.6, 4.7, 22.6]);
    const pos: V3 = [h[0] + mel(1.6, 1.2, k), h[1] - 0.6, h[2] - mel(7.0, 6.4, k)];
    return moyen(c, pos, [h[0] + 0.2, h[1] - 0.3, h[2] + 0.4], 42, 0.42, 0.5, { ouverture: 0.0003 });
  }),
  P("s5p6", "Les vagues s'arrêtent net", 4, 21, (c) => {
    const k = lisse(c.p);
    const pos: V3 = [mel(16, 14.5, k), mel(9.4, 9.8, k), 25.2];
    return moyen(c, pos, [-24, 3.2, 3], 50, 0.5, 0.5, { flou: 0, focus: 30 });
  }),
  P("s5p7", "Suspendues dans l'air", 4, 25, (c) => {
    const k = lisse(c.p);
    const pos: V3 = [mel(30, 28, k), mel(2.4, 2.8, k), -2.4];
    return moyen(c, pos, [-10, 5.2, -7.6], 50, 0.5, 0.5, { flou: 0, focus: 40 });
  }),

  // ================================================================ 6 — CE QU'IL Y A DERRIÈRE NOUS
  P("s6p1", "Pour la première fois, je vois…", 5, 0, (c) => {
    const h = tete(c, "narrateur", NARR_PROM);
    const k = lisse(c.p);
    const pos: V3 = [mel(0.7, 0.4, k), h[1] + 0.3, mel(28.8, 28.4, k)];
    return gros(c, pos, h, 36, 0.44);
  }),
  P("s6p2", "…ce qu'il y a derrière nous", 5, 5, (c) => {
    const k = lisse(c.p);
    const h = tete(c, "narrateur", NARR_PROM);
    const pos: V3 = [mel(-0.9, -0.7, k), mel(4.9, 5.2, k), mel(21.2, 21.8, k)];
    return moyen(c, pos, [0, mel(9, 12, k), 52], 46, 0.5, 0.5, { focus: dist(pos, h) + 1, ouverture: 0.0002 });
  }),
  P("s6p3", "La dune", 5, 13, (c) => {
    const k = lisse(c.p);
    const pos: V3 = [mel(0.5, 0.2, k), mel(4.6, 5.4, k), mel(33, 36, k)];
    return moyen(c, pos, [0, 14.5, 62], 44, 0.52, 0.5, { focus: 28 });
  }),
  P("s6p4", "Une vieille cabane", 5, 15, (c) => {
    const k = lisse(c.p);
    const pos: V3 = [mel(3, 2, k), mel(15.5, 16.5, k), mel(49, 51.5, k)];
    return moyen(c, pos, [CABANE[0], CABANE[1] + 1.6, CABANE[2]], 42, 0.5);
  }),
  P("s6p5", "À sa fenêtre, une lampe", 5, 18, (c) => {
    const k = lisse(c.p);
    const pos: V3 = [mel(-0.2, -0.6, k), mel(19.0, 19.2, k), mel(55.2, 56.4, k)];
    return moyen(c, pos, [FEN[0], FEN[1] - 0.6, FEN[2]], 36, 0.48, 0.5, { ouverture: 0.0005 });
  }),
  P("s6p6", "Et un homme qui la tient", 5, 23, (c) => {
    const h = tete(c, "pere", FEN);
    const k = lisse(c.p);
    const pos: V3 = [mel(-0.4, -0.7, k), h[1] - 0.2, mel(57.6, 58.3, k)];
    return gros(c, pos, [h[0], h[1] - 0.35, h[2]], 34, 0.42);
  }),

  // ================================================================ 7 — PAPA
  P("s7p1", "Papa", 6, 0, (c) => {
    const h = tete(c, "pere", FEN);
    const k = lisse(c.p);
    const pos: V3 = [mel(-1.1, -0.95, k), h[1] - 0.05, mel(58.2, 58.6, k)];
    return gros(c, pos, h, 32, 0.4);
  }),
  P("s7p2", "Plus vieux, la barbe blanche", 6, 1, (c) => {
    const h = tete(c, "pere", FEN);
    const k = lisse(c.p);
    const pos: V3 = [mel(0.9, 0.6, k), h[1] - 0.25, mel(58.4, 58.8, k)];
    return gros(c, pos, h, 30, 0.4);
  }),
  P("s7p3", "La nuit de la tempête, il est rentré à pied, par la dune", 6, 6, (c) => {
    const p = pieds(c, "pere", [1.4, 10, 48]);
    const k = lisse(c.p);
    const pos: V3 = [mel(11, 10, k), p[1] + 3.2, p[2] - 2.5];
    return moyen(c, pos, [p[0], p[1] + 1.6, p[2] + 1], 44, 0.5);
  }),
  P("s7p4", "Mais il avait tourné le dos à la mer", 6, 19, (c) => {
    const h = tete(c, "pere", [0.9, 14, 55.5]);
    const k = lisse(c.p);
    const pos: V3 = [mel(2.4, 2.0, k), yDune(2.2, 59.5) + 1.9, mel(59.6, 59.2, k)];
    return moyen(c, pos, [h[0] - 0.3, h[1] - 0.5, h[2] - 3], 42, 0.4, 0.5, { focus: dist(pos, h), ouverture: 0.0004 });
  }),
  P("s7p5", "Il n'avait plus le droit de redescendre", 6, 29, (c) => {
    const k = lisse(c.p);
    const h = tete(c, "pere", FEN);
    const pos: V3 = [mel(3.4, 2.8, k), CABANE[1] + 1.2, mel(Z_CAB_AV - 6.2, Z_CAB_AV - 5.4, k)];
    return moyen(c, pos, [h[0] - 0.3, h[1] - 0.2, h[2]], 40, 0.42, 0.5, { focus: dist(pos, h) });
  }),
  P("s7p6", "Alors chaque soir, il allumait sa lampe", 6, 36, (c) => {
    const h = tete(c, "pere", FEN);
    const k = lisse(c.p);
    const pos: V3 = [mel(-1.3, -0.4, k), h[1] - 0.4, mel(57.4, 58.4, k)];
    return gros(c, pos, [h[0], h[1] - 0.4, h[2]], 36, 0.42);
  }),
  P("s7p7", "En attendant que quelqu'un se retourne : le garçon, face à la dune", 6, 43, (c) => {
    const k = lisse(c.p);
    const h = tete(c, "narrateur", NARR_PROM);
    const pos: V3 = [mel(0.9, 0.7, k), h[1] + 0.5, mel(21.4, 22.0, k)];
    return moyen(c, pos, [CABANE[0], CABANE[1] + 1.2, CABANE[2]], mel(36, 32, k), 0.4, 0.5, { focus: dist(pos, h) + 2, ouverture: 0.00025 });
  }),

  // ================================================================ 8 — MAMAN, RETOURNE-TOI
  P("s8p1", "Je crie : maman, retourne-toi !", 7, 0, (c) => {
    const d = P_(c);
    const e = E(d);
    const h = tete(c, "narrateur", NARR_PROM);
    const vr = Math.atan2(ROCHER_MERE[0] - PROM[0], ROCHER_MERE[2] - PROM[2]);
    const k = k01(c.T, e.s8 - 0.2, e.crie + 0.2);
    const a = mel(0, vr, k);
    const pos: V3 = [h[0] + Math.sin(a) * 4.6 + Math.cos(a) * 0.6, h[1] + 0.1, h[2] + Math.cos(a) * 4.6 - Math.sin(a) * 0.6];
    return gros(c, pos, h, 36, 0.42);
  }),
  P("s8p2", "Pour la première fois en sept ans", 7, 6, (c) => {
    const h = tete(c, "mere", MERE_T);
    const k = lisse(c.p);
    const pos: V3 = [mel(-41.6, -42.4, k), 4.0, mel(3.6, 2.6, k)];
    return moyen(c, pos, [h[0], h[1] - 0.3, h[2] - 1.5], 40, 0.46, 0.5, { focus: dist(pos, h) });
  }),
  P("s8p3", "Maman tourne le dos à la mer", 7, 13, (c) => {
    const h = tete(c, "mere", MERE_T);
    const k = lisse(c.p);
    const pos: V3 = [mel(-42.6, -43.0, k), h[1] + 0.1, mel(1.6, 1.2, k)];
    return gros(c, pos, h, 34, 0.42, 0.5, { ouverture: 0.0004 });
  }),
  P("s8p4", "Derrière nous, les vagues retombent, toutes douces", 7, 24, (c) => {
    const k = lisse(c.p);
    const pos: V3 = [mel(-14, -12, k), mel(8.8, 8.4, k), mel(27.0, 27.4, k)];
    return moyen(c, pos, [2, 3.6, -8], 50, 0.5, 0.5, { flou: 0, focus: 36 });
  }),
  P("s8p5", "La mer ne nous a pas oubliés", 7, 27, (c) => {
    const k = lisse(c.p);
    const r: V3 = RENCONTRE;
    const pos: V3 = [mel(9, 7.5, k), yDune(8, 46) + 3.0, mel(44, 45, k)];
    return moyen(c, pos, [r[0], r[1] + 2.0, r[2] + 0.4], 42, 0.46);
  }),
  P("s8p6", "Elle attendait qu'on regarde ailleurs", 7, 34, (c) => {
    const k = lisse(c.p);
    const pos: V3 = [mel(0.6, 0, k), mel(7.8, 7.5, k), 29.6];
    return moyen(c, pos, [-7.5, 3.9, 22.4], 50, 0.5, 0.5, { flou: 0, focus: 10 });
  }),
  P("s8p7", "Au couchant, la famille au milieu de la plage — « Et toi ? »", 7, 39, (c) => {
    const k = lisse(c.p);
    const pos: V3 = mel3([-1.2, 6.6, 25.5], [-0.6, 9.0, 30.5], k);
    return moyen(c, pos, [0.6, 1.8, 9.2], mel(40, 46, k), 0.66);
  }),
];
