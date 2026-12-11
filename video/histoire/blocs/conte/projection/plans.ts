/**
 * « L'écran garde un spectateur » (projection) — découpage. Chaque plan démarre sur un MOT de la voix (indices de `npx tsx scripts/mots.ts cinema-ecran`) :
 * aucun temps fixe. Chaque état donne le `lieu` (décor), l'étalonnage du lieu (doré et désaturé pour les souvenirs) et, sur les gros plans, la mise au point
 * explicite sur le visage. Repère de la salle : écran à z = −12,2 (les spectateurs regardent vers −z), rang F à z = 3, cabine en haut du mur du fond (+z).
 */
import type { ReglageCine } from "../../cinema";
import type { CtxGen, PlanGen } from "../../types";
import { P, lisse, mel, mel3, viser, type Cam, type V3 } from "../cam";
import type { EtatConte } from "../lib";
import type { EtatP } from "./Decor";
import { CAB, COULOIR, E, PLACE_ADO, PLACE_DAME, PLACE_F, P_, Z_ECRAN, acteur, faisceau, narr8 } from "./histoire";
import { centreTete, k01 } from "./poses";

/** Étalonnage de chaque lieu : salle (nuit bordeaux, hautes lumières crème), cabine (ampoule chaude), entrée (nuit bleue et néons), couloir. */
const LIEU: ReglageCine[] = [
  { chaud: 0.04, sat: 0.96, contraste: 1.12, bloom: 0.42, seuil: 1.1, vignette: 0.4, ombres: [0.9, 0.92, 1.1], lumieres: [1.06, 0.99, 0.9], ao: 0.85 },
  { chaud: 0.12, sat: 0.95, contraste: 1.1, bloom: 0.38, seuil: 1.15, vignette: 0.42, ombres: [0.96, 0.92, 0.96], lumieres: [1.08, 0.98, 0.86] },
  { chaud: -0.03, sat: 1.05, contraste: 1.08, bloom: 0.5, seuil: 1.1, vignette: 0.32, ombres: [0.9, 0.94, 1.12], lumieres: [1.06, 0.99, 0.9] },
  { chaud: 0.1, sat: 0.98, contraste: 1.1, bloom: 0.34, seuil: 1.15, vignette: 0.42, ombres: [0.94, 0.9, 1.02], lumieres: [1.06, 0.99, 0.9] },
];
/** Souvenirs (guichet, soir du 12 mars) : dorés, désaturés, vignette marquée. */
const SOUV: ReglageCine = { chaud: 0.28, sat: 0.74, contraste: 1.04, vignette: 0.55, lumieres: [1.1, 1.0, 0.82], ombres: [1.02, 0.94, 0.82] };
const CIELS = ["#050306", "#0A0706", "#0B1024", "#050306"];
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
type O = { texte?: number; souv?: boolean };
const S = (lieu: number, cam: Cam, cine: ReglageCine = {}, o: O = {}): EtatConte => {
  const e: EtatP = { cam, lieu, ciel: CIELS[lieu], cine: { ...LIEU[lieu], ...(o.souv ? SOUV : {}), ...cine }, texte: o.texte };
  return e;
};
/** Tête d'un personnage (monde) à l'instant du plan. */
function tete(c: CtxGen, lieu: number, id: string, repli: V3 = [0, 2.6, 0]): V3 {
  const a = acteur(P_(c), c.T, lieu, id);
  return a ? centreTete(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0) : repli;
}
const pieds = (c: CtxGen, lieu: number, id: string, repli: V3 = [0, 0, 0]): V3 => acteur(P_(c), c.T, lieu, id)?.p ?? repli;
/** Gros plan : caméra en `pos`, visage visé à (sx, sy), mise au point sur le visage, arrière-plan flou. */
function gros(lieu: number, pos: V3, sujet: V3, fov: number, sy = 0.38, sx = 0.5, cine: ReglageCine = {}, o: O = {}): EtatConte {
  return S(lieu, viser(pos, sujet, fov * 1.12, sx, sy), { focus: dist(pos, sujet), ouverture: 0.0007, flou: 0.006, ...cine }, o);
}
/** Plan moyen : mise au point sur le sujet, profondeur de champ légère. */
function moyen(lieu: number, pos: V3, sujet: V3, fov: number, sy = 0.42, sx = 0.5, cine: ReglageCine = {}, o: O = {}): EtatConte {
  return S(lieu, viser(pos, sujet, fov, sx, sy), { focus: dist(pos, sujet), ouverture: 0.00035, ...cine }, o);
}
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

export const PLANS: PlanGen[] = [
  // ================================================================ 1 — L'ÉCRAN GARDE UN SPECTATEUR
  P("s1p1", "La salle : le faisceau quitte l'écran et choisit la dame (accroche)", 0, 0, (c) => {
    const k = lisse(c.p);
    const app = k01(c.T, 0.02, 0.25);
    return S(0, viser([mel(-4.6, -4.0, k), mel(7.6, 7.0, k), mel(9.9, 8.6, k)], [mel(-1.4, -2.2, k), mel(2.6, 1.8, k), -4.5], 58, 0.5, 0.56), { flou: 0 }, { texte: app });
  }),
  P("s1p2", "Elle s'illumine et se défait en particules vers l'écran", 0, 9, (c) => {
    const h: V3 = [PLACE_DAME[0], PLACE_DAME[1] + 2.0, PLACE_DAME[2]];
    const app = 1 - k01(c.T, 2.85, 3.1);
    const k = lisse(c.p);
    const pos: V3 = [mel(0.2, -0.3, k), mel(3.2, 3.4, k), mel(-6.4, -7.0, k)];
    return S(0, viser(pos, add(h, [0.6, -0.3, -1.2]), 52, 0.5, 0.6), { flou: 0, focus: dist(pos, h) }, { texte: app });
  }),
  P("s1p3", "Son fauteuil se vide : l'assise claque, le pop-corn tombe", 0, 13, (c) => {
    const k = lisse(c.p);
    const s = PLACE_DAME;
    const pos: V3 = [mel(-0.45, -0.6, k), 1.45, mel(-2.5, -2.45, k)];
    const cible: V3 = [s[0], s[1] + 0.7, s[2] - 0.25];
    return S(0, viser(pos, cible, 46, 0.5, 0.5), { focus: dist(pos, cible), ouverture: 0.0006, flou: 0.006 });
  }),
  P("s1p4", "…et on la retrouve dans le film : la dame au milieu des cow-boys", 0, 20, (c) => {
    const k = lisse(c.p);
    const pos: V3 = [mel(0.2, 0.4, k), mel(3.4, 3.1, k), mel(-3.2, -4.6, k)];
    const cible: V3 = [0.6, 3.2, -15.6];
    return moyen(0, pos, cible, 48, 0.5);
  }),

  // ================================================================ 2 — LA SEMAINE DERNIÈRE
  P("s2p1", "La dame au parapluie, dans le western (la caméra traverse l'écran)", 1, 0, (c) => {
    const k = lisse(c.p);
    const h = tete(c, 0, "dameFilm", [0.6, 3.1, -15.6]);
    const pos: V3 = [mel(0.9, 0.5, k), mel(3.2, 3.0, k), mel(-9.0, -12.9, k)];
    return gros(0, pos, h, mel(46, 38, k), 0.4, 0.5, { ouverture: 0.0004 });
  }),
  P("s2p2", "Un ado, dans un film de fusées", 1, 12, (c) => {
    const k = lisse(c.p);
    const pos: V3 = [mel(-2.8, -2.2, k), 1.7, mel(-11.4, -11.8, k)];
    const h = tete(c, 0, "adoFilm", [-1.4, 3.0, -14.9]);
    return moyen(0, pos, [h[0] + 1.2, h[1] + 0.9, h[2] - 1.0], 56, 0.42, 0.5, { focus: dist(pos, h) });
  }),
  P("s2p3", "Leurs fauteuils étaient encore chauds", 1, 19, (c) => {
    const k = lisse(c.p);
    // le fauteuil vide de la dame fume encore (le pop-corn renversé au sol)
    const pos: V3 = [mel(-0.45, -0.6, k), mel(1.8, 1.7, k), mel(-2.6, -2.5, k)];
    const cible: V3 = [PLACE_DAME[0], PLACE_DAME[1] + 1.25, PLACE_DAME[2] - 0.2];
    return moyen(0, pos, cible, 52, 0.46);
  }),
  P("s2p4", "Depuis, personne ne reste jusqu'au générique", 1, 24, (c) => {
    const k = lisse(c.p);
    return S(0, viser([mel(-3.8, -3.2, k), mel(6.8, 6.4, k), mel(10.2, 9.6, k)], [0.3, 3.0, -6], 56, 0.5, 0.5), { focus: 14 });
  }),

  // ================================================================ 3 — JE REVIENS POUR MON PÈRE
  P("s3p1", "Le trottoir, la marquise : il lève les yeux vers l'enseigne", 2, 0, (c) => {
    const k = lisse(c.p);
    const n = tete(c, 2, "narrateur", [2, 2.6, 3]);
    const pos: V3 = [mel(4.2, 3.6, k), mel(1.0, 1.1, k), mel(10.4, 9.6, k)];
    return S(2, viser(pos, [0.2, 4.1, 1.2], 64, 0.5, 0.44), { focus: dist(pos, n), ouverture: 0.0003 });
  }),
  P("s3p2", "Souvenir : un père en veste bleue, son fils, le guichet", 2, 6, (c) => {
    const k = lisse(c.p);
    const pos: V3 = [-6.35, mel(2.3, 2.2, k), mel(-4.45, -4.55, k)];
    const h = tete(c, 2, "pere", [-4, 2.6, -5]);
    return moyen(2, pos, [-3.95, 2.1, -4.6], 62, 0.45, 0.5, { focus: dist(pos, h) }, { souv: true });
  }),
  P("s3p3", "Le billet « RANG F » dans la main de l'enfant", 2, 10, (c) => {
    const k = lisse(c.p);
    const h = tete(c, 2, "enfant", [-3.9, 1.6, -4.25]);
    const pos: V3 = [mel(-5.4, -5.25, k), 2.45, -4.5];
    return gros(2, pos, [h[0], h[1] - 0.25, h[2]], 46, 0.42, 0.5, {}, { souv: true });
  }),
  P("s3p4", "Aujourd'hui : le guichet fermé", 2, 14, (c) => {
    const k = lisse(c.p);
    const h = tete(c, 2, "narrateur", [-2.6, 2.6, -4.4]);
    return gros(2, [mel(-4.55, -4.7, k), 2.5, -4.75], h, 42, 0.4);
  }),
  P("s3p5", "Souvenir : le père s'éloigne vers la salle, sans se retourner", 2, 20, (c) => {
    const k = lisse(c.p);
    const p = pieds(c, 2, "pere", [-1, 0, -8]);
    return moyen(2, [mel(0.9, 0.6, k), 2.4, mel(-0.6, -1.2, k)], [p[0], 2.0, p[2]], 46, 0.46, 0.5, {}, { souv: true });
  }),

  // ================================================================ 4 — LE COULOIR DES AFFICHES
  P("s4p1", "Le couloir des vieilles affiches", 3, 0, (c) => {
    const n = pieds(c, 3, "narrateur", [0.65, 0, 2]);
    const h = tete(c, 3, "narrateur", [0.65, 2.6, 2]);
    const pos: V3 = [1.7, 2.9, n[2] - 5.6];
    return moyen(3, pos, [-1.1, 2.4, n[2] - 1.6], 56, 0.44, 0.5, { focus: dist(pos, h) });
  }),
  P("s4p2", "« LE DERNIER SHÉRIF »", 3, 6, (c) => {
    const k = lisse(c.p);
    const z = COULOIR.zs[0];
    const pos: V3 = [mel(1.3, 1.1, k), 2.6, z + mel(1.9, 1.6, k)];
    const cible: V3 = [COULOIR.xMur + 0.13, COULOIR.y, z];
    return S(3, viser(pos, cible, 54, 0.5, 0.33), { focus: dist(pos, cible), ouverture: 0.0004 });
  }),
  P("s4p3", "Au fond de l'image, un homme en veste bleue", 3, 11, (c) => {
    const k = lisse(c.p);
    const z = COULOIR.zs[1];
    // l'homme est peint à (360, 500) sur 512 × 768 : z − 0,39, y ≈ 2,1
    const cible: V3 = [COULOIR.xMur + 0.13, 2.12, z - 0.39];
    const pos: V3 = [mel(-0.6, -0.95, k), 2.2, z - 0.39 + mel(0.35, 0.25, k)];
    return S(3, viser(pos, cible, 27, 0.5, 0.6), { focus: dist(pos, cible), ouverture: 0.0006, flou: 0.004 });
  }),
  P("s4p4", "Toujours le même", 3, 16, (c) => {
    const h = tete(c, 3, "narrateur", [0.65, 2.6, -3.5]);
    return gros(3, [h[0] - 1.1, h[1] + 0.05, h[2] - 2.2], h, 42, 0.44);
  }),
  P("s4p5", "Il vieillit d'affiche en affiche", 3, 19, (c) => {
    const k = lisse(c.p);
    const z = mel(-5.2, -10.2, k);
    const pos: V3 = [1.9, 2.6, z];
    return S(3, viser(pos, [COULOIR.xMur, COULOIR.y - 0.1, z - 3.0], 56, 0.5, 0.42), { focus: 4.6, ouverture: 0.0004 });
  }),

  // ================================================================ 5 — RANG F
  P("s5p1", "Il descend l'allée et s'assoit rang F", 4, 0, (c) => {
    const k = lisse(c.p);
    const h = tete(c, 0, "narrateur", [1.5, 2.6, 3]);
    const pos: V3 = [mel(-0.35, -0.2, k), 2.75, mel(-1.6, -1.3, k)];
    return moyen(0, pos, [mel(h[0], 0.9, 0.3), h[1] - 0.3, h[2]], 46, 0.42, 0.5, { focus: dist(pos, h) });
  }),
  P("s5p2", "La plaque du rang F — la place qu'il avait enfant", 4, 4, (c) => {
    const k = lisse(c.p);
    const cible: V3 = [0.93, 1.68, 3.05];
    const pos: V3 = [mel(-0.45, -0.35, k), 1.45, mel(1.55, 1.7, k)];
    return S(0, viser(pos, add(cible, [0.35, 0.75, 0.05]), 48, 0.5, 0.5), { focus: dist(pos, cible), ouverture: 0.0006, flou: 0.006 });
  }),
  P("s5p3", "La lumière s'éteint", 4, 9, (c) => {
    const k = lisse(c.p);
    return S(0, viser([mel(5.6, 5.2, k), mel(8.2, 7.8, k), mel(9.9, 9.4, k)], [0.2, 2.8, -5.5], 58, 0.5, 0.5), { focus: 14 });
  }),
  P("s5p4", "Le faisceau du projecteur", 4, 12, (c) => {
    const k = lisse(c.p);
    const pos: V3 = [mel(3.0, 2.6, k), mel(2.0, 2.3, k), -8.4];
    return S(0, viser(pos, [0, 7.2, 10.6], 60, 0.5, 0.36), { focus: 12 });
  }),
  P("s5p5", "Il glisse sur les visages", 4, 16, (c) => {
    const fx = faisceau(P_(c), c.T);
    const pos: V3 = [3.8, 2.6, -7.0];
    const cible = mel3([1.2, 1.8, -1.0], fx.cible, 0.55);
    return S(0, viser(pos, cible, 46, 0.5, 0.48), { focus: dist(pos, fx.cible), ouverture: 0.0004 });
  }),
  P("s5p6", "Il approche", 4, 20, (c) => {
    const h = tete(c, 0, "narrateur", [1.55, 2.6, 3]);
    const k = lisse(c.p);
    return gros(0, [mel(1.0, 1.2, k), 2.6, mel(0.4, 0.8, k)], h, 40, 0.4);
  }),

  // ================================================================ 6 — LA CABINE
  P("s6p1", "Il s'enfuit dans l'escalier de la cabine", 5, 0, (c) => {
    const h = tete(c, 1, "narrateur", [2.55, 0, 8]);
    // travelling arrière : la caméra remonte l'escalier devant lui (et recule dans la cabine par la porte)
    const pos: V3 = [2.5, h[1] + 0.45, Math.max(h[2] - 2.3, 2.4)];
    return S(1, viser(pos, [h[0], h[1] - 0.25, h[2]], 52, 0.5, 0.4), { focus: dist(pos, h), ouverture: 0.0005 });
  }),
  P("s6p2", "Il entre dans la cabine : le projecteur à bobines", 5, 4, (c) => {
    const k = lisse(c.p);
    const pos: V3 = [mel(-3.0, -2.8, k), 2.7, mel(-1.9, -1.6, k)];
    const h = tete(c, 1, "narrateur", [2.4, 2.6, 2.8]);
    return moyen(1, pos, [mel(2.4, h[0], 0.6), 1.9, mel(3.0, h[2], 0.6)], 54, 0.46, 0.5, { focus: dist(pos, h) });
  }),
  P("s6p3", "Le projectionniste se retourne", 5, 6, (c) => {
    const h = tete(c, 1, "projo", [-3.6, 2.6, 0.75]);
    return gros(1, [mel(-1.5, -1.65, c.p), 2.5, mel(0.05, 0.2, c.p)], h, 42, 0.4);
  }),
  P("s6p4", "Il ouvre un vieux registre", 5, 7, (c) => {
    const k = lisse(c.p);
    const pos: V3 = [mel(-0.45, -0.6, k), mel(2.65, 2.5, k), mel(0.05, 0.15, k)];
    return moyen(1, pos, [-2.85, 1.7, 0.75], 50, 0.5, 0.5);
  }),
  P("s6p5", "« SÉANCE DU 12 MARS — SPECTATEUR CHOISI »", 5, 11, (c) => {
    const k = lisse(c.p);
    const pos: V3 = [mel(-1.75, -1.85, k), mel(2.85, 2.75, k), 0.33];
    return S(1, viser(pos, [-2.4, 1.15, 0.33], 44, 0.5, 0.5), { flou: 0 });
  }),
  P("s6p6", "« L'ENFANT DU RANG F » : c'est lui", 5, 18, (c) => {
    const h = tete(c, 1, "narrateur", [1, 2.6, 1]);
    const k = lisse(c.p);
    return gros(1, [mel(-2.55, -2.7, k), 2.45, mel(0.9, 1.0, k)], h, 42, 0.42);
  }),

  // ================================================================ 7 — REMPLACÉ PAR : SON PÈRE
  P("s7p1", "En dessous, une ligne à la main : « REMPLACÉ PAR : SON PÈRE »", 6, 0, (c) => {
    const k = lisse(c.p);
    const pos: V3 = [mel(-1.75, -1.85, k), mel(2.75, 2.65, k), 0.33];
    return S(1, viser(pos, [mel(-2.4, -2.35, k), 1.15, 0.33], 46, 0.5, 0.5), { flou: 0 });
  }),
  P("s7p2", "Souvenir : ce soir-là, le faisceau choisit l'enfant", 6, 9, (c) => {
    const k = lisse(c.p);
    const pos: V3 = [mel(-3.2, -2.8, k), mel(5.2, 4.9, k), mel(-6.6, -6.0, k)];
    return moyen(0, pos, [PLACE_F[0], 1.8, PLACE_F[2]], 46, 0.48, 0.5, {}, { souv: true });
  }),
  P("s7p3", "L'écran m'avait choisi", 6, 11, (c) => {
    const h = tete(c, 0, "enfant", [1.55, 2.2, 3]);
    return gros(0, [mel(1.15, 1.3, c.p), h[1] + 0.25, h[2] - 1.9], h, 40, 0.38, 0.5, {}, { souv: true });
  }),
  P("s7p4", "Papa s'est levé", 6, 14, (c) => {
    const h = tete(c, 0, "pere", [2.65, 3, 3]);
    const k = lisse(c.p);
    const pos: V3 = [mel(-0.25, -0.1, k), 2.9, mel(0.7, 0.95, k)];
    return moyen(0, pos, [mel(h[0], PLACE_F[0], 0.3), h[1] - 0.3, h[2]], 46, 0.42, 0.5, { focus: dist(pos, h) }, { souv: true });
  }),
  P("s7p5", "Il a marché vers la lumière", 6, 17, (c) => {
    const k = lisse(c.p);
    const pos: V3 = [mel(2.4, 2.0, k), mel(4.6, 4.3, k), mel(7.6, 6.8, k)];
    const p = pieds(c, 0, "pere", [0.25, 1, 1]);
    return moyen(0, pos, [mel(p[0], 0, 0.5), 2.4, p[2] - 3], 48, 0.46, 0.5, { focus: dist(pos, p) }, { souv: true });
  }),
  P("s7p6", "Il a pris ma place : il se défait en lumière", 6, 23, (c) => {
    const k = lisse(c.p);
    return S(0, viser([mel(1.7, 1.5, k), mel(4.5, 4.3, k), mel(5.2, 4.6, k)], [0.1, 2.8, -6.0], 54, 0.5, 0.5), { focus: 6.5 }, { souv: true });
  }),
  P("s7p7", "Il n'est jamais parti : il se recompose dans le western", 6, 29, (c) => {
    const k = lisse(c.p);
    const pos: V3 = [mel(0.8, 0.5, k), mel(2.9, 2.7, k), mel(-8.6, -10.0, k)];
    return moyen(0, pos, [0.4, 2.6, -15.2], mel(42, 36, k), 0.42, 0.5, {}, { souv: true });
  }),
  P("s7p8", "Dans la cabine, derrière le hublot, il comprend", 6, 33, (c) => {
    const h = tete(c, 1, "narrateur", [2.1, 2.5, -2.15]);
    const k = lisse(c.p);
    return gros(1, [mel(2.2, 2.1, k), CAB.hublotV[1] + 0.1, mel(-5.6, -5.1, k)], [h[0], h[1] - 0.15, h[2]], 36, 0.42);
  }),

  // ================================================================ 8 — LE RETOUR EN SALLE
  P("s8p1", "La salle vide ; sur l'écran, un quai la nuit", 7, 0, (c) => {
    const k = lisse(c.p);
    return S(0, viser([mel(-2.8, -2.4, k), mel(6.2, 5.8, k), 10.3], [0, mel(3.6, 3.2, k), -10], 54, 0.5, 0.48), { focus: 10 });
  }),
  P("s8p2", "Sur l'écran, mon père a les cheveux gris", 7, 5, (c) => {
    const k = lisse(c.p);
    const h = tete(c, 0, "pereFilm", [0.15, 3.3, -14.6]);
    return gros(0, [mel(0.6, 0.45, k), h[1] + 0.05, mel(-10.6, -11.4, k)], h, 34, 0.38, 0.5, { ouverture: 0.0005 });
  }),
  P("s8p3", "Il me regarde", 7, 11, (c) => {
    const n = narr8(P_(c), c.T);
    const h = tete(c, 0, "narrateur", add(n.p, [0, 2.6, 0]));
    return gros(0, [h[0] + 0.45, h[1] + 0.1, h[2] - 2.4], h, 40, 0.4);
  }),
  P("s8p4", "Le faisceau revient vers moi", 7, 14, (c) => {
    const k = lisse(c.p);
    const n = narr8(P_(c), c.T);
    return S(0, viser([mel(-3.6, -3.2, k), 2.6, -7.4], [0.1, 3.0, n.p[2] - 1], 52, 0.5, 0.46), { focus: dist([-3.4, 2.6, -7.4], n.p) });
  }),
  P("s8p5", "Papa lève la main", 7, 19, (c) => {
    const h = tete(c, 0, "pereFilm", [0.15, 3.3, -14.6]);
    const k = lisse(c.p);
    return moyen(0, [mel(-0.5, -0.3, k), 2.9, mel(-9.4, -9.8, k)], [h[0] + 0.2, h[1] - 0.45, h[2]], 44, 0.4);
  }),
  P("s8p6", "…et la lumière se détourne", 7, 23, (c) => {
    const h = tete(c, 0, "narrateur", [0.15, 3, 0.5]);
    const k = lisse(c.p);
    return moyen(0, [mel(2.0, 2.2, k), h[1] + 0.15, h[2] - 2.8], [h[0], h[1] + 0.2, h[2]], 52, 0.5);
  }),
  P("s8p7", "Il pose sa paume contre l'image", 7, 28, (c) => {
    const k = lisse(c.p);
    const pos: V3 = [mel(4.4, 4.0, k), 2.8, mel(-10.7, -10.9, k)];
    return moyen(0, pos, [0.15, 2.8, Z_ECRAN - 0.3], 48, 0.44);
  }),
  P("s8p8", "Je pose la mienne", 7, 34, (c) => {
    const k = lisse(c.p);
    // contrechamp depuis le film : le visage du fils derrière l'image, sa paume contre celle du père (épaule du père en amorce)
    const pos: V3 = [mel(2.7, 2.55, k), 3.05, mel(-14.85, -14.7, k)];
    const h = tete(c, 0, "narrateur", [0.15, 3.4, -11.2]);
    return moyen(0, pos, [0.45, h[1] - 0.25, h[2] - 0.6], 42, 0.42, 0.5, { focus: dist(pos, h) });
  }),

  // ================================================================ 9 — VIS.
  P("s9p1", "Ses lèvres disent un seul mot", 8, 0, (c) => {
    const h = tete(c, 0, "pereFilm", [0.15, 3.3, -13.15]);
    const k = lisse(c.p);
    return gros(0, [mel(-1.25, -1.1, k), h[1] + 0.05, mel(-9.9, -10.2, k)], h, 34, 0.4, 0.56, { ouverture: 0.0005 });
  }),
  P("s9p2", "« VIS. »", 8, 7, (c) => {
    // par-dessus l'épaule GAUCHE du fils : le visage du père et le sous-titre du film « VIS. » à sa droite
    const h = tete(c, 0, "pereFilm", [0.15, 3.3, -13.15]);
    // en hauteur, à droite : le fils sort du cadre à gauche, les deux paumes passent SOUS le visage du père, « VIS. » à sa droite
    const pos: V3 = [mel(2.4, 2.3, c.p), 4.4, mel(-8.6, -8.75, c.p)];
    return S(0, viser(pos, [1.13, 2.9, -12.5], 60, 0.5, 0.45), { focus: dist(pos, h), ouverture: 0.0003 });
  }),
  P("s9p3", "Pour la première fois, je suis sorti avant le générique", 8, 8, (c) => {
    const n = pieds(c, 0, "narrateur", [0.15, 0.7, -11.2]);
    const e = E(P_(c));
    const z = Math.max(n[2], -10.6);
    const k = k01(c.T, e.pour, e.pour + 2.4);
    const pos: V3 = [mel(1.8, 1.0, k), n[1] + mel(3.4, 2.3, k), z + mel(6.0, 4.2, k)];
    return moyen(0, pos, [0.15, n[1] + 3.4, z - 3], 56, 0.52);
  }),
  P("s9p4", "Dehors, sous l'enseigne — « Et toi ? »", 8, 18, (c) => {
    const k = lisse(c.p);
    const h = tete(c, 2, "narrateur", [0.3, 2.6, 3]);
    // on recule lentement ; le cadre reste SOUS la marquise (l'enseigne a été vue entière en S3 : jamais coupée ici)
    const pos: V3 = [mel(0.6, 0.9, k), mel(2.5, 2.3, k), mel(5.4, 8.4, k)];
    return moyen(2, pos, [0.3, mel(h[1], 2.0, k), mel(h[2], 1.0, k)], mel(42, 50, k), 0.4, 0.5, { focus: dist(pos, h) });
  }),
];
