/**
 * « Règle n°14 de la ville : un arbre par habitant » (arbres) — découpage. Chaque plan démarre sur un MOT de la voix (indices de
 * `npx tsx scripts/mots.ts regle-arbre`) : aucun temps fixe. Chaque état donne `fb` (le souvenir doré, scène 7), l'étalonnage (jour d'hiver
 * froid, froid de la croix, nuit bleue, cuisine, souvenir doré), la mise au point et `flou: 0` sur les plans où un texte doit se lire
 * (accroche, panneau « RÈGLE N°14 », affiche « RÈGLE N°15 / DEMAIN »).
 * Règle de cadrage : on DÉZOOME. Surtout des plans LARGES (l'avenue grise, la maison n°12 et ses deux arbres) et MOYENS (personnages EN
 * PIED) ; cinq plans serrés seulement (les tuteurs, la croix sur le chêne, les larmes du fils, le bourgeon, l'affiche).
 * Visages entre y ≈ 450 et 1150 ; sous-titres à y = 1344 ; pendant l'appel à s'abonner (« Abonne-toi, rendez-vous demain »), plan CALME :
 * l'affiche « RÈGLE N°15 / DEMAIN » dans le haut de l'image, le pavé de la place vide en bas au centre.
 */
import type { ReglageCine } from "../../cinema";
import type { CtxGen } from "../../types";
import { P, lisse, mel, viser, type Cam, type V3 } from "../cam";
import type { EtatB } from "./Decor";
import { E, L12, N, TROU_X, TROU_Z, acteur, ambiance, cuisine, souvenir, teteDe, type DonneesA } from "./histoire";
import { AFFICHE15, BOURGEON, DOUZE, GREFFE8, PLANTE, TABLE, solDe, solY } from "./monde";

// ------------------------------------------------------------------ Étalonnages
const JOUR: ReglageCine = { chaud: -0.06, sat: 1.08, contraste: 1.08, bloom: 0.35, seuil: 1.2, vignette: 0.3, expo: 1.04, lumieres: [1.02, 1.0, 1.02], ombres: [0.9, 0.95, 1.1], grain: 0.025 };
const FROID: ReglageCine = { chaud: -0.14, sat: 0.86, contraste: 1.12, bloom: 0.3, seuil: 1.25, vignette: 0.42, expo: 1.02, lumieres: [0.98, 1.02, 1.08], ombres: [0.86, 0.94, 1.18], grain: 0.03 };
const NUIT: ReglageCine = { chaud: -0.02, sat: 1.05, contraste: 1.08, bloom: 0.55, seuil: 1.05, vignette: 0.38, expo: 1.16, lumieres: [1.08, 1.0, 0.92], ombres: [0.88, 0.92, 1.14], grain: 0.03 };
const CUISINE: ReglageCine = { chaud: 0.06, sat: 1.0, contraste: 1.06, bloom: 0.4, seuil: 1.1, vignette: 0.4, expo: 1.08, lumieres: [1.06, 1.0, 0.94], ombres: [0.94, 0.94, 1.02], grain: 0.03 };
const SOUVENIR: ReglageCine = { chaud: 0.24, sat: 0.95, contraste: 1.04, bloom: 0.55, seuil: 1.05, vignette: 0.48, expo: 1.1, lumieres: [1.12, 1.0, 0.84], ombres: [1.0, 0.92, 0.86], grain: 0.05 };
const DORE: EtatB["fx"] = { teinte: ["#FFB060", 0.1] };
const NET: ReglageCine = { flou: 0, ouverture: 0 };

const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const D = (c: CtxGen) => N(c) as DonneesA;
const k = (c: CtxGen) => lisse(c.p);
const Y = (x: number) => solY(x);

function base(d: DonneesA, T: number, fb: boolean): ReglageCine {
  if (fb) return SOUVENIR;
  const e = E(d);
  if (cuisine(d, T)) return CUISINE;
  if (T >= e.s6 - 0.05 && T < e.s7 - 0.05) return FROID;
  if ((T >= e.nuitP - 0.05 && T < e.s6) || T >= e.s7 - 0.05) return NUIT;
  return JOUR;
}
type Opt = { texte?: number; fb?: boolean; fx?: EtatB["fx"] };
function S(c: CtxGen, cam: Cam, cine: ReglageCine = {}, o: Opt = {}): EtatB {
  const d = D(c);
  const fb = !!o.fb || souvenir(d, c.T);
  const a = ambiance(d, c.T, fb);
  return { cam, fb, texte: o.texte, ciel: a.hor, brouillard: cuisine(d, c.T) ? ["#E8D8C0", 40, 120] : a.brume, fx: { ...(fb ? DORE : {}), ...(o.fx ?? {}) }, cine: { ...base(d, c.T, fb), ...cine } };
}
/** Caméra fixe ou en travelling simple, mise au point sur le sujet. */
function vue(c: CtxGen, pos: V3, look: V3, fov: number, sy = 0.45, cine: ReglageCine = {}, o: Opt = {}): EtatB {
  return S(c, viser(pos, look, fov, 0.5, sy), { focus: dist(pos, look), ouverture: 0.00035, flou: 0.004, ...cine }, o);
}
/** Point devant la maison n°12 (repère local : x le long de la façade, z vers la rue), à `h` au-dessus du sol. */
const D12 = (x: number, h: number, z: number): V3 => {
  const p = L12(x, z);
  return [p[0], p[1] + h, p[2]];
};
/** Plan devant la maison n°12 : caméra et visée en coordonnées locales [x, h, z] ; `m` = petit travelling (caméra de `a` vers `b`). */
function v12(c: CtxGen, a: V3, b: V3, look: V3, fov: number, sy = 0.45, cine: ReglageCine = {}, o: Opt = {}): EtatB {
  const q = k(c);
  return vue(c, D12(mel(a[0], b[0], q), mel(a[1], b[1], q), mel(a[2], b[2], q)), D12(look[0], look[1], look[2]), fov, sy, cine, o);
}
/** Lissage d'une cible rapide (moyenne sur une fenêtre passée), pour une caméra qui suit sans à-coups. */
function suivi(f: (T: number) => V3, T: number, lag = 0.25, t0 = -1e9): V3 {
  const n = 6;
  const s: V3 = [0, 0, 0];
  for (let i = 0; i < n; i++) {
    const p = f(Math.max(t0 + 0.02, T - (lag * i) / (n - 1)));
    s[0] += p[0] / n;
    s[1] += p[1] / n;
    s[2] += p[2] / n;
  }
  return s;
}
const TROU = solDe(PLANTE, TROU_X, TROU_Z);
void DOUZE;

export const PLANS_ARBRES = [
  // ================================================================ 1 — LA RÈGLE
  P("s1p1", "« Règle n°14 de la ville » (accroche) : l'avenue grise en pente, givrée ; une inspectrice trace une grande croix rouge sur un arbre mort ; le panneau « RÈGLE N°14 »", 0, 0, (c) => {
    const q = k(c);
    const texte = 1;
    return vue(c, [mel(-22.6, -21.8, q), Y(-22) + 2.7, 0.8], [-9.6, Y(-9.6) + 2.0, 5.4], 46, 0.43, { ...NET, seuil: 1.4 }, { texte });
  }),
  P("s1p2", "« À ta naissance, on plante ton arbre devant ta maison » : un père à genoux plante le petit arbre du nouveau-né ; la mère tient le bébé", 0, 6, (c) => {
    const q = k(c);
    return vue(c, [TROU[0] + mel(4.6, 4.2, q), Y(TROU[0]) + 2.2, TROU[2] + 6.8], [TROU[0] - 0.9, Y(TROU[0]) + 1.1, TROU[2] + 0.2], 46, 0.47);
  }),
  P("s1p3", "« Si ton arbre meurt, tu dois quitter la ville » : la famille du n°7 descend l'avenue, valises à la main, devant l'arbre barré de rouge", 0, 16, (c) => {
    const q = k(c);
    return vue(c, [mel(-28.6, -28.0, q), Y(-28) + 2.4, 2.0], [-13.8, Y(-13.8) + 1.5, 5.0], 48, 0.42);
  }),
  // ================================================================ 2 — LES INSPECTRICES
  P("s2p1", "« Chaque hiver, les inspectrices des arbres… » : les deux inspectrices (manteaux vert bouteille, chapeaux ronds) remontent le trottoir", 1, 0, (c) => {
    const d = D(c);
    const v = suivi((T) => acteur(d, T, "insp")?.p ?? [-65, 0, 4], c.T, 0.4, c.T - c.t);
    return vue(c, [v[0] + 9.5, Y(v[0] + 9.5) + 3.4, -1.8], [v[0] + 0.4, Y(v[0]) + 1.4, 4.2], 48, 0.45);
  }),
  P("s2p2", "« … passent avec leur bombe de peinture rouge » : elle secoue sa bombe en marchant", 1, 6, (c) => {
    const d = D(c);
    const v = suivi((T) => acteur(d, T, "insp")?.p ?? [-62, 0, 4], c.T, 0.4, c.T - c.t);
    return vue(c, [v[0] + 7.6, Y(v[0] + 7.6) + 2.0, -0.6], [v[0] - 0.2, Y(v[0]) + 1.5, 4.4], 44, 0.43);
  }),
  P("s2p3", "« Arbre quarante-deux : conforme » : le mètre-ruban jusqu'au tronc ; le tampon « CONFORME » sur la plaque", 1, 13, (c) => {
    const q = k(c);
    return vue(c, [mel(-58.4, -58.7, q), Y(-59) + 2.4, -2.6], [-59.9, Y(-59.9) + 1.4, 6.0], 46, 0.43);
  }),
  P("s2p4", "« Arbre quarante-trois : croix rouge ! » : la bombe trace la croix sur le tronc ; la famille du n°43 sur le seuil", 1, 17, (c) => {
    const q = k(c);
    return vue(c, [mel(-49.4, -49.7, q), Y(-50) + 2.2, -1.6], [-51.9, Y(-51.9) + 1.5, 6.4], 44, 0.43);
  }),
  P("s2p5", "« Une croix rouge, et le lendemain… » : la famille du n°43 devant l'arbre barré ; les inspectrices s'éloignent", 1, 23, (c) => {
    const q = k(c);
    return vue(c, [mel(-57.6, -57.2, q), Y(-57.4) + 2.5, 0.8], [-53.2, Y(-53.2) + 1.5, 8.4], 46, 0.43);
  }),
  P("s2p6", "« … une valise t'attend devant ta porte » : la valise tombe sur le seuil, devant la porte du n°43", 1, 29, (c) => {
    const q = k(c);
    return vue(c, [mel(-50.9, -51.2, q), Y(-51) + 2.0, 2.2], [-54.6, Y(-54.6) + 1.1, 9.9], 44, 0.45);
  }),
  // ================================================================ 3 — DEUX ARBRES
  P("s3p1", "« Devant chez nous, il y a deux arbres » : la maison n°12 (façade vert sauge, porte jaune) ; le chêne immense et le petit érable ; papa et son fils", 2, 0, (c) => v12(c, [0.8, 4.0, 13.9], [0.5, 4.1, 13.5], [0.0, 2.6, 3.6], 54, 0.36)),
  P("s3p2", "« Celui de papa, un chêne immense » : contre-plongée sur le chêne ; papa pose la main sur l'écorce et lève les yeux", 2, 8, (c) => v12(c, [-1.4, 1.3, 13.6], [-1.5, 1.3, 13.2], [-2.4, 4.4, 3.6], 54, 0.2)),
  P("s3p3", "« Et le mien, un petit érable » : le fils près de son petit érable", 2, 14, (c) => v12(c, [5.0, 2.1, 11.2], [4.7, 2.1, 10.8], [2.1, 1.3, 4.4], 46, 0.42)),
  P("s3p4", "« … qui n'a jamais tenu debout tout seul » (plan serré) : les tuteurs et les cordes qui tiennent l'érable ; la moufle du fils sur une corde", 2, 20, (c) => v12(c, [3.7, 1.5, 7.2], [3.5, 1.4, 6.8], [2.7, 1.25, 3.7], 44, 0.46)),
  // ================================================================ 4 — EN PLEIN HIVER
  P("s4p1", "« Cet hiver, mon érable s'est couvert de feuilles » : les feuilles rouges apparaissent sur les branches nues ; le fils lève les yeux, ébahi", 3, 0, (c) => v12(c, [6.6, 1.5, 11.4], [6.3, 1.6, 11.0], [2.2, 1.7, 4.4], 46, 0.42)),
  P("s4p2", "« En plein hiver » : vue large ; dans l'avenue grise, un seul arbre rouge ; les voisins s'arrêtent", 3, 7, (c) => {
    const q = k(c);
    return vue(c, [mel(-11.6, -12.2, q), Y(-12) + 6.0, 3.0], [-24.6, Y(-24.6) + 1.4, -7.4], 50, 0.45);
  }),
  P("s4p3", "« Et le chêne de papa perdait ses branches, une à une » : une grosse branche craque et tombe près de papa, puis une autre ; givre qui gicle", 3, 13, (c) => v12(c, [1.6, 2.6, 15.0], [1.4, 2.7, 14.6], [-1.2, 3.0, 4.6], 54, 0.34)),
  // ================================================================ 5 — L'ÉCHELLE
  P("s5p1", "« Papa toussait » : au portail, papa tousse dans son poing ; le fils le regarde", 4, 0, (c) => v12(c, [3.9, 2.3, 16.2], [3.7, 2.3, 15.8], [1.0, 1.5, 6.5], 44, 0.4)),
  P("s5p2", "« Papa maigrissait » : la cuisine ; papa, amaigri, repousse son assiette ; le fils en face", 4, 2, (c) => {
    const q = k(c);
    return vue(c, [TABLE[0] + mel(1.0, 0.8, q), 2.1, TABLE[2] + mel(8.6, 8.3, q)], [TABLE[0] - 0.1, 1.25, TABLE[2]], 46, 0.46);
  }),
  P("s5p3", "« Et chaque nuit, j'entendais… » : la nuit ; le fils à la fenêtre de sa chambre, inquiet, regarde dehors", 4, 4, (c) => v12(c, [5.4, 3.7, 6.8], [5.3, 3.8, 6.5], [3.3, 4.2, 0.3], 44, 0.4)),
  P("s5p4", "« … une échelle contre le chêne » : vue large de nuit ; l'échelle contre le chêne, la lanterne en haut, papa qui grimpe", 4, 8, (c) => v12(c, [4.8, 2.6, 12.8], [4.4, 2.7, 12.3], [-1.3, 3.0, 3.6], 50, 0.46)),
  P("s5p5", "« Va te coucher, fiston. Ce n'est rien. » : vu de la fenêtre (plongée) : au pied de l'échelle, papa lève sa lanterne et les yeux", 4, 13, (c) => v12(c, [3.0, 4.7, 1.5], [2.9, 4.6, 1.6], [-0.4, 1.5, 4.65], 46, 0.45)),
  // ================================================================ 6 — LA CROIX
  P("s6p1", "« Arbre numéro douze » : les inspectrices entrent dans le jardin ; papa amaigri et son fils devant le chêne", 5, 0, (c) => v12(c, [3.8, 2.4, 14.0], [3.4, 2.4, 13.6], [-1.0, 1.6, 5.0], 46, 0.43)),
  P("s6p2", "« Ce chêne est presque mort, monsieur » : l'inspectrice face à papa ; derrière, le chêne dégarni", 5, 3, (c) => v12(c, [0.6, 2.2, 13.8], [0.4, 2.2, 13.4], [-1.9, 1.6, 5.0], 46, 0.43)),
  P("s6p3", "« Elle a tracé une croix rouge » (plan serré) : la bombe trace la croix sur l'écorce du chêne", 5, 9, (c) => v12(c, [1.2, 1.6, 11.6], [1.0, 1.6, 11.3], [-3.1, 1.6, 4.1], 38, 0.4)),
  P("s6p4", "« Sur l'arbre de papa » : large ; papa et son fils seuls devant le chêne barré de rouge ; les inspectrices s'en vont", 5, 15, (c) => v12(c, [0.6, 3.2, 13.6], [0.5, 3.4, 13.9], [-1.2, 2.3, 4.4], 50, 0.36)),
  // ================================================================ 7 — LA GREFFE
  P("s7p1", "« Cette nuit-là, je l'ai suivi » : papa traverse le jardin avec sa lanterne et sa scie ; le fils sort par la porte jaune et le suit", 6, 0, (c) => {
    const d = D(c);
    const mi = (T: number): V3 => {
      const a = acteur(d, T, "papa")?.p ?? D12(0, 0, 3);
      const b = acteur(d, T, "fils")?.p ?? a;
      return [(a[0] + b[0]) / 2, Math.min(a[1], b[1]), (a[2] + b[2]) / 2];
    };
    const v = suivi(mi, c.T, 0.6, c.T - c.t);
    return vue(c, [v[0] + 4.4, v[1] + 3.0, v[2] + 9.4], [v[0], v[1] + 1.4, v[2]], 50, 0.44);
  }),
  P("s7p2", "« Papa sciait une branche de son chêne… » : en haut de l'échelle, à la lanterne, il scie un rameau de son propre chêne", 6, 5, (c) => v12(c, [2.2, 1.4, 10.5], [2.0, 1.5, 10.2], [-1.5, 3.4, 3.7], 50, 0.42)),
  P("s7p3", "« … et la greffait sur mon érable » : il ligature la branche sur l'érable avec un ruban ; le fils, caché, regarde", 6, 12, (c) => v12(c, [6.2, 2.4, 13.0], [6.0, 2.4, 12.7], [2.4, 1.5, 4.2], 44, 0.4)),
  P("s7p4", "« Tu es né trop tôt, mon fils » : papa se retourne vers son fils (plan à deux, la lanterne au sol)", 6, 18, (c) => v12(c, [-0.4, 2.5, 13.4], [-0.2, 2.5, 13.0], [2.3, 1.6, 5.0], 42, 0.42)),
  P("s7p5", "Souvenir doré : « Ton arbre n'avait pas de racines » : papa jeune plante un minuscule érable sans racines ; à la fenêtre, un berceau", 6, 23, (c) => v12(c, [5.2, 1.9, 11.4], [5.0, 1.9, 11.0], [2.4, 1.1, 3.6], 46, 0.43, {}, { fb: true })),
  P("s7p6", "Souvenir doré : « Alors depuis douze ans… » : papa greffe une branche de son chêne sur l'érable ; l'enfant de cinq ans regarde", 6, 29, (c) => v12(c, [5.6, 2.2, 13.3], [5.4, 2.2, 13.0], [2.4, 1.4, 4.6], 44, 0.42, {}, { fb: true })),
  P("s7p7", "« … je lui donne mes branches » : retour à la nuit ; papa, la main sur l'érable, et son fils (plan à deux)", 6, 33, (c) => v12(c, [-2.2, 2.3, 13.0], [-2.0, 2.3, 12.6], [2.0, 1.5, 4.8], 44, 0.42)),
  P("s7p8", "« Toutes les feuilles de mon arbre… » : contre-plongée ; les feuilles de l'érable s'illuminent une à une", 6, 38, (c) => v12(c, [5.4, 0.9, 11.6], [5.2, 1.0, 11.2], [2.5, 2.0, 4.4], 50, 0.4)),
  P("s7p9", "« … c'étaient les siennes » (gros plan) : le fils, en larmes, lève les yeux ; derrière lui, l'érable rouge illuminé", 6, 44, (c) => {
    const d = D(c);
    const a = acteur(d, c.T, "fils");
    const h: V3 = a ? teteDe(a) : D12(2.85, 2.1, 4.85);
    const q = k(c);
    const pos: V3 = [h[0] + mel(0.6, 0.55, q), h[1] - 0.2, h[2] + mel(3.9, 3.6, q)];
    return S(c, viser(pos, h, 40, 0.5, 0.36), { focus: dist(pos, h), ouverture: 0.0012, flou: 0.008 });
  }),
  // ================================================================ 8 — CE SOIR
  P("s8p1", "« Ce soir, c'est moi qui monte à l'échelle » : le fils grimpe ; papa, amaigri, tient la lanterne en bas", 7, 0, (c) => v12(c, [5.0, 2.6, 13.6], [4.7, 2.7, 13.2], [-0.6, 2.8, 4.2], 48, 0.36)),
  P("s8p2", "« Une branche de mon érable pour son chêne » : en haut de l'échelle, il greffe le rameau rouge sur le chêne et noue le ruban", 7, 8, (c) => vue(c, [mel(-21.9, -22.2, k(c)), 3.8, mel(-1.5, -1.8, k(c))], [-26.6, 2.6, -7.3], 36, 0.45)),
  P("s8p3", "« Chaque nuit » (plan serré) : sur le chêne, à côté du rameau rouge, un bourgeon éclot", 7, 16, (c) => {
    const b = BOURGEON;
    const pos: V3 = [b[0] + 1.0, b[1] + 0.55, b[2] + 2.6];
    const vis: V3 = [(b[0] + GREFFE8[0]) / 2, (b[1] + GREFFE8[1]) / 2 + 0.1, (b[2] + GREFFE8[2]) / 2];
    return S(c, viser(pos, vis, 38, 0.5, 0.42), { focus: dist(pos, b), ouverture: 0.001, flou: 0.006 });
  }),
  P("s8p4", "« Tu survivras à la règle n°15 ? » : sur la place, de nuit, l'affiche « RÈGLE N°15 / DEMAIN »", 7, 18, (c) => {
    const q = k(c);
    const a = AFFICHE15;
    return vue(c, [a[0] - mel(6.9, 6.5, q), a[1] - 0.6, a[2] + mel(1.6, 1.4, q)], [a[0] - 0.05, a[1] + 0.05, a[2]], 40, 0.34, NET);
  }),
  P("s8p5", "« Abonne-toi, rendez-vous demain » : plan calme ; l'affiche « RÈGLE N°15 / DEMAIN » en haut de l'image, le pavé vide en bas", 7, 25, (c) => {
    const q = k(c);
    const a = AFFICHE15;
    return vue(c, [a[0] - mel(7.6, 7.9, q), 1.75, a[2] + 0.8], [a[0] - 0.05, a[1] + 0.45, a[2]], 46, 0.33, NET);
  }),
  P("s8p6", "« Et toi, tu donnerais une branche… » : père et fils côte à côte sous les deux arbres liés par les greffes", 7, 32, (c) => v12(c, [-0.4, 2.1, 14.2], [-0.4, 2.1, 13.9], [-0.45, 1.6, 5.15], 42, 0.43)),
  P("s8p7", "« … de ton arbre, à qui ? » : vue large ; le chêne et l'érable liés par les greffes ; père et fils au pied, la lanterne", 7, 37, (c) => v12(c, [0.2, 3.8, 13.2], [0.2, 4.3, 14.2], [0.0, 3.0, 4.0], 52, 0.32)),
];
