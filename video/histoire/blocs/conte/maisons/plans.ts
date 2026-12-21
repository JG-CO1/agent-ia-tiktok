/**
 * « Règle n°16 de la ville : chaque nuit, ta maison fait un pas vers la personne que tu aimes le plus » (maisons) — découpage.
 * Chaque plan démarre sur un MOT de la voix (indices de `npx tsx scripts/mots.ts regle-maisons`) : aucun temps fixe.
 * Étalonnage par période (matin froid, crépuscule rose, nuit bleue, souvenir doré, intérieur chaud, matin doux), mise au point sur le
 * sujet, `flou: 0` sur les plans où un texte doit se lire (accroche, panneau « RÈGLE N°16 », « FIN DE LA VILLE », cartes, affiche 17).
 * Règle de cadrage : on DÉZOOME. Surtout des plans LARGES (la grand-rue, la place, la ligne, la lande) et MOYENS (personnages EN PIED) ;
 * trois plans serrés seulement (les pattes qui se posent, la panique du narrateur, les quatre cartes). Visages entre y ≈ 450 et 1150 ;
 * sous-titres à y = 1344 ; pendant l'appel à s'abonner, plans CALMES : l'affiche « RÈGLE N°17 / DEMAIN » en haut, la neige vide en bas.
 */
import type { ReglageCine } from "../../cinema";
import type { CtxGen } from "../../types";
import { P, lisse, mel, viser, type Cam, type V3 } from "../cam";
import type { EtatM } from "./Decor";
import { E, INSP_P, NARR_CAB, NARR_INT, NARR_P5, N, ONCLE_INT, PERRON, acteur, ambiance, etatBoul, etatCab, etatMaire, etatNarr, lieu, periode, porteMaison, teteDe, type DonneesM } from "./histoire";
import { AFFICHE17, BOUL1, CABANE1, H_JAMBE, JOSEPH, LIGNE_X, MARE, NARR0, NARR2, NARR4, PANNEAU16, PANNEAU_FIN, PORTAIL, SPEC_NARR, TABLE, TOMBE, H_TABLE } from "./monde";

// ------------------------------------------------------------------ Étalonnages
const MATIN: ReglageCine = { chaud: -0.02, sat: 1.1, contraste: 1.08, bloom: 0.35, seuil: 1.2, vignette: 0.3, expo: 1.02, lumieres: [1.02, 1.0, 0.98], ombres: [0.9, 0.95, 1.1], grain: 0.025 };
const CREP: ReglageCine = { chaud: 0.06, sat: 1.1, contraste: 1.08, bloom: 0.45, seuil: 1.1, vignette: 0.4, expo: 1.1, lumieres: [1.1, 0.98, 0.96], ombres: [0.92, 0.88, 1.12], grain: 0.03 };
const NUIT: ReglageCine = { chaud: -0.05, sat: 1.08, contraste: 1.08, bloom: 0.6, seuil: 1.0, vignette: 0.42, expo: 1.22, lumieres: [1.08, 1.0, 0.94], ombres: [0.84, 0.9, 1.2], grain: 0.03 };
const SOUV: ReglageCine = { chaud: 0.16, sat: 0.95, contraste: 1.04, bloom: 0.55, seuil: 1.05, vignette: 0.48, expo: 1.08, lumieres: [1.1, 1.02, 0.86], ombres: [1.0, 0.94, 0.86], grain: 0.045 };
const DEDANS: ReglageCine = { chaud: 0.1, sat: 1.06, contraste: 1.08, bloom: 0.5, seuil: 1.05, vignette: 0.42, expo: 1.12, lumieres: [1.08, 1.0, 0.9], ombres: [0.92, 0.9, 1.02], grain: 0.03 };
const DOUX: ReglageCine = { chaud: 0.04, sat: 1.06, contraste: 1.05, bloom: 0.42, seuil: 1.15, vignette: 0.3, expo: 1.05, lumieres: [1.06, 1.0, 0.96], ombres: [0.94, 0.94, 1.04], grain: 0.025 };
const NET: ReglageCine = { flou: 0, ouverture: 0 };

const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const D = (c: CtxGen) => N(c) as DonneesM;
const k = (c: CtxGen) => lisse(c.p);

function base(d: DonneesM, T: number): ReglageCine {
  if (lieu(d, T) === "dedans") return DEDANS;
  const p = periode(d, T);
  return p === "matin" ? MATIN : p === "crepuscule" ? CREP : p === "nuit" ? NUIT : p === "souvenir" ? SOUV : DOUX;
}
type Opt = { texte?: number };
function S(c: CtxGen, cam: Cam, cine: ReglageCine = {}, o: Opt = {}): EtatM {
  const d = D(c);
  const a = ambiance(d, c.T);
  const dedans = lieu(d, c.T) === "dedans";
  return { cam, texte: o.texte, ciel: a.hor, brouillard: dedans ? [a.brume[0], 60, 400] : a.brume, cine: { ...base(d, c.T), ...cine } };
}
/** Caméra fixe, mise au point sur le sujet. */
function vue(c: CtxGen, pos: V3, look: V3, fov: number, sy = 0.45, cine: ReglageCine = {}, o: Opt = {}): EtatM {
  return S(c, viser(pos, look, fov, 0.5, sy), { focus: dist(pos, look), ouverture: 0.00035, flou: 0.004, ...cine }, o);
}
/** Travelling de `a` vers `b` (caméra), visée fixe. */
function trv(c: CtxGen, a: V3, b: V3, look: V3, fov: number, sy = 0.45, cine: ReglageCine = {}, o: Opt = {}): EtatM {
  const q = k(c);
  return vue(c, [mel(a[0], b[0], q), mel(a[1], b[1], q), mel(a[2], b[2], q)], look, fov, sy, cine, o);
}
/** Travelling avec une visée qui glisse de `la` à `lb`. */
function trv2(c: CtxGen, a: V3, b: V3, la: V3, lb: V3, fov: number, sy = 0.45, cine: ReglageCine = {}, o: Opt = {}): EtatM {
  const q = k(c);
  return vue(c, [mel(a[0], b[0], q), mel(a[1], b[1], q), mel(a[2], b[2], q)], [mel(la[0], lb[0], q), mel(la[1], lb[1], q), mel(la[2], lb[2], q)], fov, sy, cine, o);
}
/** Lissage d'une cible rapide (moyenne sur une fenêtre passée), pour une caméra qui suit sans à-coups. */
function suivi(f: (T: number) => V3, T: number, lag = 0.3): V3 {
  const n = 6;
  const s: V3 = [0, 0, 0];
  for (let i = 0; i < n; i++) {
    const p = f(T - (lag * i) / (n - 1));
    s[0] += p[0] / n;
    s[1] += p[1] / n;
    s[2] += p[2] / n;
  }
  return s;
}
const tete = (d: DonneesM, T: number, id: string, repli: V3): V3 => {
  const a = acteur(d, T, id);
  return a ? teteDe(a) : repli;
};
/** Centre (à mi-hauteur) d'une maison mobile. */
const centreMaison = (em: { p: V3; lift: number; bob: number }, h: number): V3 => [em.p[0], H_JAMBE * em.lift + em.bob + h, em.p[2]];

export const PLANS_MAISONS = [
  // ================================================================ 1 — LA RÈGLE (nuit)
  P("s1p1", "« Règle n°16 de la ville » (accroche) : la nuit, dans la grand-rue enneigée, la boulangerie rouge sort quatre pattes de ses fondations et fait un pas lourd", 0, 0, (c) =>
    trv(c, [13.5, 1.8, -4.4], [12.5, 2.0, -4.0], [-8.0, 5.6, 10.4], 48, 0.6, { ...NET, seuil: 1.3 }, { texte: 1 })),
  P("s1p2", "« Chaque nuit » (plan serré, au ras du givre) : une énorme patte de pierre se pose ; la neige gicle, les vitres tremblent", 0, 6, (c) => {
    const d = D(c);
    const f = etatBoul(d, c.T).pieds[1];
    return trv(c, [f[0] + 3.6, 1.3, 2.6], [f[0] + 3.2, 1.4, 2.9], [f[0] - 0.3, 2.3, f[2] - 0.6], 46, 0.55, { expo: 1.5 });
  }),
  P("s1p3", "« Vers la personne que tu aimes le plus » : le panneau « RÈGLE N°16 : TA MAISON SAIT QUI TU AIMES » ; derrière, la maison verte du maire se lève et traverse la place", 0, 13, (c) =>
    trv(c, [-26.5, 2.0, 1.5], [-26.0, 2.1, 1.0], [-18.5, 6.5, -14.0], 50, 0.45, NET)),
  P("s2p1", "« Le matin, toute la ville regarde » : la grand-rue au matin ; d'énormes empreintes dans le givre ; deux voisins devant le trou laissé par la boulangerie", 1, 0, (c) =>
    // depuis le fond du trou laissé par la boulangerie : les deux voisins au bord, la rue derrière
    trv(c, [-4.0, 1.9, 14.9], [-4.0, 1.9, 14.3], [-4.1, 1.0, 6.7], 46, 0.47)),
  P("s2p2", "« La boulangère » : la boulangerie collée contre la poste ; la boulangère et le facteur, sur le trottoir, se regardent et rougissent", 1, 11, (c) =>
    trv(c, [-15.4, 2.2, -4.0], [-15.6, 2.2, -3.4], [-16.2, 1.3, 5.6], 46, 0.43)),
  P("s2p3", "« Le maire » (depuis la pâtisserie, derrière la vitrine) : le maire sort de sa maison plantée juste devant, nez à nez avec les gâteaux, et éclate de rire", 1, 18, (c) =>
    // la caméra suit la tête du maire (il sort de sa porte puis s'approche de la vitrine)
    vue(c, [mel(0.45, 0.3, k(c)), 1.95, -9.25], suivi((T) => tete(D(c), T, "maire", [0.2, 1.75, -6.3]), c.T, 0.4), 50, 0.42)),
  P("s3p1", "« Monsieur Joseph » : sa maison jaune est plantée au bout de la rue, devant le cimetière ; il sort avec sa canne et ouvre le portail qui grince ; un oiseau s'envole", 2, 0, (c) =>
    {
      // la caméra accompagne Joseph de côté, de sa porte jusqu'au portail
      const h = suivi((T) => tete(D(c), T, "joseph", [-62, 1.7, -3.5]), c.T, 0.5);
      return vue(c, [h[0] + 1.2, 2.4, h[2] + 7.2], [h[0] - 0.45, h[1] - 0.6, h[2]], 46, 0.45);
    }),
  P("s3p2", "« La tombe de sa femme » : dans le cimetière enneigé, il pose une fleur rouge sur la tombe", 2, 10, (c) => {
    const p = TOMBE;
    return trv(c, [p[0] + 4.3, 2.3, p[2] - 5.7], [p[0] + 3.9, 2.2, p[2] - 5.3], [p[0] + 1.0, 0.9, p[2] + 0.2], 46, 0.45);
  }),
  // ================================================================ 4 — PERSONNE (crépuscule, puis nuit)
  P("s4p1", "« Notre maison, elle, ne bouge jamais » : au crépuscule rose, le narrateur, bras croisés, devant sa maison bleu canard", 3, 0, (c) =>
    trv(c, [27.6, 2.3, -5.2], [27.0, 2.3, -4.6], [24.6, 1.2, 4.0], 46, 0.45)),
  P("s4p2", "« Pas un pas » : toutes les maisons ont des empreintes devant leur porte ; pas la sienne", 3, 7, (c) =>
    trv(c, [30.9, 2.4, -1.2], [30.3, 2.4, -0.9], [19.0, 0.5, 6.3], 46, 0.4)),
  P("s4p3", "« Jusqu'à mardi » : la nuit, il ne dort pas ; il est debout à la fenêtre de sa mansarde, sous le pignon", 3, 12, (c) => {
    const d = D(c);
    const h = tete(d, c.T, "narr", [24, 10.5, 8.2]);
    return trv(c, [h[0] + 2.2, h[1] - 0.6, h[2] - 9.0], [h[0] + 1.8, h[1] - 0.5, h[2] - 8.2], [h[0], h[1] - 0.6, h[2]], 46, 0.42);
  }),
  P("s4p4", "« Elle s'est levée » (dans la mansarde) : le plancher monte d'un coup ; le narrateur se retourne, terrifié, une main sur la vitre ; dehors, la maison lilas d'en face finit son pas", 3, 16, (c) => {
    // la caméra est DANS la mansarde : elle monte avec la maison (même cadre que la miniature)
    const d = D(c);
    const h = tete(d, c.T, "narr", [24, 10.5, 8.2]);
    const q = k(c);
    const cam: V3 = [h[0] + 0.75, h[1] + 0.27, h[2] + mel(3.1, 2.67, q)];
    return vue(c, cam, [cam[0] - 0.65, cam[1] - 0.7, cam[2] - 3.35], 44, 0.5);
  }),
  P("s4p5", "« Elle a traversé la rue » (plan large, en hauteur) : la maison enjambe la grand-rue à grands pas", 3, 22, (c) => {
    const d = D(c);
    const cm = suivi((T) => centreMaison(etatNarr(d, T), 5), c.T);
    // dans l'axe de la grand-rue, à l'est : la maison traverse de droite à gauche
    return vue(c, [cm[0] + 22, 8.5, 0.5], cm, 48, 0.5, { expo: 1.5 });
  }),
  // ================================================================ 5 — LA LIGNE BLANCHE
  P("s5p1", "« Chaque nuit un peu plus loin » : sous la lune, la maison marche vers l'est, sur la route", 4, 0, (c) => {
    const d = D(c);
    // suivi borné au début du plan : avant la coupe, la maison était encore à sa place d'avant (saut de nuit)
    const t0 = c.T - c.t + 0.07;
    const cm = suivi((T) => centreMaison(etatNarr(d, Math.max(T, t0)), 5), c.T);
    // côté NORD de la chaussée, devant la maison (z = -4,5) : l'ancienne place (z = +9,5) traversait la rangée de maisons sud
    // (façades à z = 7,4) et donnait six images noires ; le réverbère (50, -5,8) reste derrière l'objectif
    return vue(c, [cm[0] + 15, 2.2, cm[2] - 4.5], [cm[0], cm[1] + 0.5, cm[2]], 48, 0.52);
  }),
  P("s5p2", "« Vers la ligne blanche » : la ligne peinte en travers de la route et, en face, le panneau « FIN DE LA VILLE — AU-DELÀ, ON VOUS OUBLIE » ; derrière, la lande grise", 4, 6, (c) =>
    trv(c, [53.9, 1.8, 11.9], [53.6, 1.8, 11.6], [61.0, 1.8, 6.6], 46, 0.42, NET)),
  P("s5p3", "« Si elle passe la ligne » : l'inspectrice du cadastre déroule son grand mètre ruban jaune jusqu'à la ligne", 4, 15, (c) =>
    trv(c, [53.5, 1.6, 4.6], [53.0, 1.6, 4.4], [48.0, 1.4, -1.4], 46, 0.5)),
  P("s5p4", "« Elle sera rayée du cadastre » : l'inspectrice lève son appareil ; bip ; écran vert", 4, 21, (c) =>
    trv(c, [INSP_P[0] + 3.4, 2.2, INSP_P[2] - 5.2], [INSP_P[0] + 3.0, 2.2, INSP_P[2] - 4.8], [INSP_P[0] - 0.2, 1.7, INSP_P[2] + 0.6], 46, 0.48)),
  P("s5p5", "« Et la ville nous oubliera » (gros plan) : le narrateur, bouche ouverte, panique", 4, 25, (c) => {
    const d = D(c);
    const h = tete(d, c.T, "narr", [NARR_P5[0], 2.0, NARR_P5[2]]);
    return trv(c, [h[0] - 0.9, h[1] + 0.05, h[2] - 2.9], [h[0] - 0.8, h[1] + 0.05, h[2] - 2.5], [h[0], h[1] - 0.25, h[2]], 42, 0.45);
  }),
  P("s5p6", "« Papa a cloué des planches » : au crépuscule, papa cloue des planches en travers de la porte ; le narrateur tient la planche", 4, 30, (c) => {
    const po = porteMaison(SPEC_NARR, NARR2, Math.PI / 2);
    // de trois quarts (côté sud) : on voit le visage de papa qui cloue et le narrateur qui tient la planche
    return trv(c, [po[0] + 4.3, 2.0, po[2] + 5.8], [po[0] + 4.0, 2.0, po[2] + 5.3], [po[0] + 0.9, 1.4, po[2] + 0.1], 46, 0.46);
  }),
  P("s5p7", "« Elle a avancé quand même » : la nuit, la maison aux planches clouées se relève et fait encore trois pas", 4, 35, (c) =>
    trv(c, [64.5, 1.6, -11.5], [64.0, 1.7, -11.0], [48.0, 6.0, 0.0], 48, 0.5)),
  // ================================================================ 6 — LA CABANE
  P("s6p1", "« Jeudi, elle a passé la ligne » (contre-plongée, au ras de la ligne) : la maison enjambe la ligne blanche", 5, 0, (c) =>
    // la ligne blanche part du bas de l'image vers la maison qui l'enjambe
    trv(c, [LIGNE_X + 0.6, 1.5, 19.5], [LIGNE_X + 0.4, 1.6, 18.5], [LIGNE_X - 2.5, 6.5, 0.0], 50, 0.5, { ...NET, expo: 1.4 })),
  P("s6p2", "« Elle s'est arrêtée devant une cabane » : sur la lande grise, la maison se pose devant une petite cabane ; la fenêtre est éclairée", 5, 6, (c) =>
    trv(c, [72.0, 3.0, 17.0], [72.6, 3.0, 16.4], [90.0, 3.2, 2.2], 46, 0.5)),
  P("s6p3", "« Tu as grandi, bonhomme » : sur le perron, un homme qui ressemble à papa, les yeux mouillés ; le narrateur devant lui", 5, 13, (c) =>
    trv(c, [89.6, 2.4, 9.4], [89.9, 2.4, 8.8], [PERRON[0] - 1.4, 2.2, PERRON[2]], 46, 0.44, { expo: 1.6 })),
  P("s6p4", "« Mon oncle Jo » : les deux, face à face, devant la cabane", 5, 17, (c) =>
    trv(c, [90.5, 2.1, 12.0], [90.6, 2.1, 11.4], [92.0, 1.5, 2.6], 46, 0.46, { expo: 1.6 })),
  P("s6p5", "« Parti il y a quatre ans » (souvenir doré) : devant la maison bleue, papa montre la route ; Jo s'en va en poussant son vélo rouge ; le petit à la porte", 5, 20, (c) =>
    trv(c, [16.6, 2.3, -2.6], [17.0, 2.3, -2.2], [20.5, 1.5, 5.0], 46, 0.48)),
  P("s6p6", "« Plus le droit de dire son nom » (souvenir) : le petit montre la route ; papa, accroupi, fait « chut »", 5, 31, (c) =>
    trv(c, [25.4, 1.5, 0.4], [25.1, 1.5, 0.8], [22.9, 0.9, 5.1], 46, 0.4)),
  P("s6p7", "« Sur la table, quatre cartes d'anniversaire » (gros plan, vu d'au-dessus) : 9 ANS, 10 ANS, 11 ANS, 12 ANS, deux par deux", 5, 42, (c) => {
    const t: V3 = [TABLE[0], H_TABLE + 0.07, TABLE[2] + 0.05];
    // presque à l'aplomb des cartes, juste devant le narrateur (sa tête et son bonnet restent derrière la caméra) ;
    // la lampe hors champ, exposition baissée pour que les cartes ne brûlent pas
    return trv(c, [t[0], t[1] + 2.06, t[2] + 0.64], [t[0], t[1] + 2.0, t[2] + 0.6], t, 50, 0.5, { ...NET, focus: 2.1, expo: 0.82, bloom: 0.25, seuil: 1.5 });
  }),
  P("s6p8", "« Jamais envoyées » : la pièce de la cabane ; le narrateur prend une carte ; Jo près du feu", 5, 48, (c) =>
    trv(c, [NARR_INT[0] - 1.6, 2.1, NARR_INT[2] + 2.6], [NARR_INT[0] - 1.4, 2.05, NARR_INT[2] + 2.3], [(NARR_INT[0] + ONCLE_INT[0]) / 2, 1.3, (NARR_INT[2] + ONCLE_INT[2]) / 2 - 0.3], 48, 0.48)),
  // ================================================================ 7 — IL SAVAIT
  P("s7p1", "« Il m'a appris le vélo » (souvenir) : le petit sur son vélo rouge ; Jo court à côté en tenant la selle", 6, 0, (c) => {
    const d = D(c);
    // suivi borné au début du plan : avant la coupe le petit n'existe pas encore (repli à x = 20, hors de sa trajectoire)
    const t0 = c.T - c.t + 0.04;
    const p = suivi((T) => acteur(d, Math.max(T, t0), "petit")?.p ?? [20, 0, 2], c.T, 0.25);
    // côté trottoir sud, un peu devant : le petit arrive vers nous, Jo derrière lui tient la selle
    // z + 2,6 (et non + 4,3) : l'objectif passait à travers le réverbère du trottoir sud (18, 5,8), barre noire à l'image
    return vue(c, [p[0] + 3.0, 1.7, p[2] + 2.6], [p[0] + 0.3, 1.1, p[2] - 0.2], 46, 0.46);
  }),
  P("s7p2", "« À nager » (souvenir) : dans la mare, Jo lâche le petit, qui nage tout seul", 6, 7, (c) =>
    trv(c, [MARE.cx - 3.6, 2.3, MARE.cz + 6.2], [MARE.cx - 3.2, 2.2, MARE.cz + 5.8], [MARE.cx, 0.5, MARE.cz - 0.1], 46, 0.5)),
  P("s7p3", "« Je l'avais rangé au fond de moi » : dans la cabane, il regarde la photo du vélo, la main sur le cœur ; Jo s'approche", 6, 14, (c) =>
    trv(c, [296.85, 1.9, -2.55], [297.0, 1.9, -2.6], [299.3, 1.35, -1.3], 50, 0.44)),
  P("s7p4", "« Ma maison » : la nuit, les deux maisons côte à côte sur la lande, les fenêtres allumées", 6, 21, (c) =>
    // plan d'ensemble, de face (sud) : la maison bleue à gauche, la cabane à droite, fenêtres allumées
    trv(c, [89.0, 5.6, 49.0], [89.2, 5.5, 47.5], [89.5, 6.5, 2.2], 46, 0.5)),
  P("s7p5", "« Le lendemain, papa » : au matin, papa franchit la ligne blanche à pied", 6, 28, (c) =>
    trv(c, [LIGNE_X + 6.0, 1.1, -5.6], [LIGNE_X + 5.6, 1.2, -5.2], [LIGNE_X - 0.5, 1.7, -1.1], 46, 0.5, NET)),
  P("s7p6", "« Il est venu » : devant la cabane, les deux frères face à face ; ils se tendent la main", 6, 32, (c) =>
    trv(c, [88.2, 2.3, -6.6], [88.3, 2.3, -6.0], [88.6, 1.6, 1.1], 46, 0.48)),
  P("s7p7", "« La nuit d'après » : la cabane se lève à son tour et fait deux pas vers la maison bleue", 6, 39, (c) =>
    trv(c, [86.0, 1.3, 15.0], [86.4, 1.4, 14.4], [92.5, 4.2, 2.2], 48, 0.5)),
  P("s7p8", "« Abonne-toi, sinon la ville t'oubliera » : plan calme sur la place au petit matin ; en haut, l'affiche « RÈGLE N°17 / DEMAIN » ; la neige vide en bas", 6, 50, (c) => {
    const a = AFFICHE17;
    return trv(c, [a[0] + 0.6, 3.6, a[2] + 12.5], [a[0] + 0.4, 3.6, a[2] + 11.8], [a[0], a[1] + 0.2, a[2]], 46, 0.34, NET);
  }),
  P("s7p9", "« Règle n°17, demain » : l'affiche se rapproche", 6, 55, (c) => {
    const a = AFFICHE17;
    return trv(c, [a[0] + 0.2, 2.9, a[2] + 8.0], [a[0] + 0.1, 2.9, a[2] + 7.0], [a[0], a[1] + 0.1, a[2]], 44, 0.36, NET);
  }),
  P("s7p10", "« Et toi, vers qui ta maison marcherait » : les deux maisons côte à côte ; la caméra s'approche du perron où Jo et le narrateur rient ; papa en bas des marches", 6, 58, (c) =>
    trv2(c, [83.0, 3.2, 15.0], [85.2, 2.4, 9.2], [88.6, 3.0, 2.2], [87.9, 2.0, 2.4], 46, 0.46)),
  P("s7p11", "« ? » : la caméra s'élève ; les deux maisons, la lande, la ville au loin derrière la ligne blanche", 6, 67, (c) =>
    // derrière la cabane (est), la caméra s'élève : les deux maisons, la lande, la ligne et la ville au loin
    trv2(c, [95.5, 3.5, 12.5], [100.0, 14.0, 22.0], [86.0, 4.0, 2.0], [70.0, 4.0, 0.0], 48, 0.5)),
];
void E;
void BOUL1;
void JOSEPH;
void PANNEAU16;
void PANNEAU_FIN;
void PORTAIL;
void NARR0;
void NARR4;
void etatCab;
void etatMaire;
void ONCLE_INT;
