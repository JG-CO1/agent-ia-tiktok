/**
 * « Règle n°13 de la ville : une bougie par habitant » (bougies) — découpage. Chaque plan démarre sur un MOT de la voix (indices de
 * `npx tsx scripts/mots.ts regle-bougie`) : aucun temps fixe. Chaque état donne `fb` (le souvenir, scène 7), l'étalonnage (crépuscule bleu,
 * nuit, souvenir doré), la mise au point et `flou: 0` sur les plans où un texte doit se lire (accroche, panneau, guirlande, affiche).
 * Règle de cadrage : on DÉZOOME. Surtout des plans LARGES (la rue scintillante, la place, les toits) et MOYENS (personnages EN PIED devant
 * la maison n°12) ; quatre gros plans seulement (le registre des flammes, les mains qui tremblent, la main vide, la petite main sur le doigt).
 * Visages entre y ≈ 450 et 1150 ; sous-titres à y = 1344 ; pendant l'appel à s'abonner (« Deviens habitant de la ville : abonne-toi. Règle
 * n°14, demain. »), plans calmes : la rue de nuit vue de haut (neige vide en bas au centre), puis l'affiche « RÈGLE N°14 / DEMAIN ».
 */
import type { ReglageCine } from "../../cinema";
import type { CtxGen } from "../../types";
import { P, lisse, mel, viser, type Cam, type V3 } from "../cam";
import type { EtatB } from "./Decor";
import { B1, B2, B3, E, N, PORTE, acteur, ambiance, fondu, mainD, souvenir, teteDe, type DonneesB } from "./histoire";
import { AFFICHE14, ALLUME, BERCEAU, FENETRE, HORLOGE, LIT, MAINS, MAT, PANNEAU13, REGISTRE_GP, RY_PANNEAU13, TROP1, TROP2, solY } from "./monde";

// ------------------------------------------------------------------ Étalonnages
const CREP: ReglageCine = { chaud: -0.02, sat: 1.1, contraste: 1.06, bloom: 0.5, seuil: 1.05, vignette: 0.32, expo: 1.1, lumieres: [1.08, 1.0, 0.94], ombres: [0.9, 0.92, 1.12], grain: 0.025 };
const NUIT: ReglageCine = { chaud: -0.02, sat: 1.04, contraste: 1.08, bloom: 0.55, seuil: 1.05, vignette: 0.38, expo: 1.14, lumieres: [1.08, 1.0, 0.92], ombres: [0.88, 0.92, 1.14], grain: 0.03 };
const FROID: ReglageCine = { chaud: -0.12, sat: 0.85, contraste: 1.1, bloom: 0.45, seuil: 1.1, vignette: 0.44, expo: 1.1, lumieres: [0.98, 1.02, 1.1], ombres: [0.86, 0.94, 1.2], grain: 0.035 };
const SOUVENIR: ReglageCine = { chaud: 0.24, sat: 0.9, contraste: 1.04, bloom: 0.5, seuil: 1.1, vignette: 0.48, expo: 1.12, lumieres: [1.12, 1.0, 0.84], ombres: [1.0, 0.92, 0.86], grain: 0.05 };
const DORE: EtatB["fx"] = { teinte: ["#FFB060", 0.08] };
const NET: ReglageCine = { flou: 0, ouverture: 0 };

const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const D = (c: CtxGen) => N(c) as DonneesB;
const k = (c: CtxGen) => lisse(c.p);
const Y = (x: number) => solY(x);
const PX = PORTE[0];
const PZ = PORTE[2];
const PY = PORTE[1];

function base(d: DonneesB, T: number, fb: boolean): ReglageCine {
  if (fb) return SOUVENIR;
  const e = E(d);
  if (T >= e.froidP - 0.05 && T < e.s6) return FROID;
  return T < e.s3 ? CREP : NUIT;
}
type Opt = { texte?: number; fb?: boolean; fx?: EtatB["fx"] };
function S(c: CtxGen, cam: Cam, cine: ReglageCine = {}, o: Opt = {}): EtatB {
  const d = D(c);
  const fb = !!o.fb || souvenir(d, c.T);
  const a = ambiance(d, c.T, fb);
  const noir = fb ? 0 : fondu(d, c.T);
  const fx: EtatB["fx"] = { ...(o.fx ?? {}), ...(noir > 0.01 ? { noir } : {}) };
  return { cam, fb, texte: o.texte, ciel: fb ? "#20182E" : a.hor, brouillard: a.brume, fx, cine: { ...base(d, c.T, fb), ...cine } };
}
function pied(c: CtxGen, id: string, T = c.T): V3 {
  const a = acteur(D(c), T, id);
  return a ? [a.p[0], a.p[1], a.p[2]] : [PX, PY, PZ + 2];
}
function tete(c: CtxGen, id: string, T = c.T): V3 {
  const a = acteur(D(c), T, id);
  return a ? teteDe(a) : [PX, PY + 2, PZ + 2];
}
/** Caméra fixe ou en travelling simple, mise au point sur le sujet. */
function vue(c: CtxGen, pos: V3, look: V3, fov: number, sy = 0.45, cine: ReglageCine = {}, o: Opt = {}): EtatB {
  return S(c, viser(pos, look, fov, 0.5, sy), { focus: dist(pos, look), ouverture: 0.00035, flou: 0.004, ...cine }, o);
}
type OptM = { fov?: number; h?: number; sy?: number; haut?: number; sx?: number; cine?: ReglageCine } & Opt;
/** Plan autour d'un point `m0` (pieds) : visée à `haut` au-dessus, caméra à `d` dans la direction monde `az` (0 = côté +z), `h` plus haut. */
function cadre(c: CtxGen, m0: V3, az: number, d: number, o: OptM = {}): EtatB {
  const m: V3 = [m0[0], m0[1] + (o.haut ?? 1.1), m0[2]];
  const pos: V3 = [m[0] + Math.sin(az) * d, m[1] + (o.h ?? 0.6), m[2] + Math.cos(az) * d];
  return S(c, viser(pos, m, o.fov ?? 44, o.sx ?? 0.5, o.sy ?? 0.45), { focus: dist(pos, m), ouverture: 0.0004, flou: 0.005, ...o.cine }, o);
}
/** Plan MOYEN : personnages en pied (milieu des pieds). */
function moyen(c: CtxGen, ids: string[], az: number, d: number, o: OptM = {}): EtatB {
  const ps = ids.map((id) => pied(c, id));
  const m: V3 = [ps.reduce((a, p) => a + p[0], 0) / ps.length, Math.min(...ps.map((p) => p[1])), ps.reduce((a, p) => a + p[2], 0) / ps.length];
  return cadre(c, m, az, d, o);
}
/** Lissage d'une cible rapide (moyenne sur une fenêtre passée), pour une caméra qui suit sans à-coups. */
function suivi(f: (T: number) => V3, T: number, lag = 0.25): V3 {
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
const milieu = (a: V3, b: V3): V3 => [(a[0] + b[0]) / 2, Math.min(a[1], b[1]), (a[2] + b[2]) / 2];

export const PLANS_BOUGIES = [
  // ================================================================ 1 — LA RÈGLE
  P("s1p1", "« Règle n°13 de la ville » (accroche) : la rue en pente sous la neige, au crépuscule bleu ; devant chaque porte, des bougies ; un veilleur au grand éteignoir coiffe une bougie en trop", 0, 0, (c) => {
    const q = k(c);
    const texte = lisse(Math.min(1, Math.max(0, (c.T - 0.05) / 0.3)));
    const x = TROP1.cx;
    return vue(c, [mel(x - 10.5, x - 9.6, q), Y(x - 10) + 2.7, 2.2], [x + 1.6, Y(x + 1.6) + 1.0, -4.4], 50, 0.55, { ...NET, seuil: 1.4 }, { texte });
  }),
  P("s1p2", "« Chaque soir, on allume une bougie par habitant devant sa porte » : une famille de trois allume ses bougies sur la marche ; au fond, le panneau « RÈGLE N°13 » de la place", 0, 6, (c) => {
    const q = k(c);
    const x = ALLUME.cx;
    return vue(c, [mel(x - 7.0, x - 6.75, q), Y(x - 6) + 2.6, 3.6], [x + 1.05, Y(x) + 1.0, -4.6], 54, 0.5, { flou: 0.002 });
  }),
  P("s1p3", "« Une bougie de trop, et les veilleurs viennent la souffler » : en face, une maison a deux bougies pour un seul habitant ; le veilleur coiffe la deuxième, un filet de fumée", 0, 17, (c) => {
    const q = k(c);
    const x = TROP2.cx;
    return vue(c, [mel(x + 9.6, x + 8.8, q), Y(x + 9) + 2.8, -3.4], [x - 1.0, Y(x) + 1.0, 4.3], 46, 0.5);
  }),
  // ================================================================ 2 — LES VEILLEURS
  P("s2p1", "« À la nuit tombée, toute la rue brille » : grue au-dessus de la place ; toute la rue en pente scintille de centaines de petites flammes", 1, 0, (c) => {
    const q = k(c);
    return vue(c, [mel(4, 2, q), mel(8.5, 10.5, q), mel(-1.0, 0.0, q)], [-44, Y(-44) - 1.0, 0], 50, 0.5);
  }),
  P("s2p2", "« Les veilleurs passent avec leurs grands éteignoirs » : les trois veilleurs (chapeau, écharpe bordeaux, perche de laiton) remontent la rue", 1, 8, (c) => {
    const d = D(c);
    const v = suivi((T) => acteur(d, T, "v1")?.p ?? [-50, 0, -3], c.T, 0.4);
    return vue(c, [v[0] + 10.5, Y(v[0] + 10) + 2.6, 4.8], [v[0] + 0.1, Y(v[0]) + 1.2, -0.8], 46, 0.48);
  }),
  P("s2p3", "« Ils comptent les flammes, maison par maison » : le veilleur pointe chaque bougie de sa perche ; le second note dans son registre", 1, 15, (c) => {
    const d = D(c);
    const v = suivi((T) => acteur(d, T, "v1")?.p ?? [-45, 0, -3], c.T, 0.5);
    return vue(c, [v[0] + 6.4, Y(v[0] + 6) + 2.2, 4.4], [v[0] - 1.4, Y(v[0]) + 1.0, -4.2], 46, 0.46);
  }),
  P("s2p4", "« … et ils ne se trompent jamais » (gros plan) : le registre des flammes ; une coche au crayon", 1, 22, (c) => {
    // décor à part : le livre ouvert, le crayon rouge descend la colonne des coches et s'arrête sur « N°12 — 2 flammes ? »
    const q = k(c);
    const look: V3 = [REGISTRE_GP[0] + 0.02, 1.22, REGISTRE_GP[2] + 0.02];
    const pos: V3 = [look[0] + mel(0.14, 0.06, q), look[1] + mel(2.0, 1.85, q), look[2] + mel(0.95, 0.85, q)];
    return S(c, viser(pos, look, 42, 0.5, 0.46), { focus: dist(pos, look), ouverture: 0.0008, flou: 0 }, { texte: 0 });
  }),
  // ================================================================ 3 — TROIS BOUGIES
  P("s3p1", "« Chez nous, on est deux : ma mère et moi » : la maison n°12 (porte bleu clair, plaque « 12 », lanterne) ; la mère et le fils sortent sur la marche", 2, 0, (c) => {
    const q = k(c);
    return vue(c, [PX + mel(1.2, 0.7, q), PY + 2.6, PZ + mel(11.0, 10.4, q)], [PX - 0.75, PY + 1.5, PZ + 0.9], 48, 0.46);
  }),
  P("s3p2", "« Pourtant, chaque soir, elle allume trois bougies » : à genoux sur la neige, elle allume la première, la deuxième, la troisième", 2, 10, (c) => {
    const q = k(c);
    return vue(c, [PX + mel(4.4, 4.0, q), PY + 2.1, PZ + 7.4], [PX - 0.75, PY + 0.9, PZ + 1.7], 50, 0.5);
  }),
  P("s3p3", "« Et la troisième flamme… » : il traverse devant la maison ; les trois flammes ; la mère s'écarte", 2, 17, (c) => {
    return vue(c, [PX - 1.0, PY + 2.2, PZ + 10.8], [PX - 1.0, PY + 1.0, PZ + 2.0], 50, 0.5);
  }),
  P("s3p4", "« … se penche toujours vers moi » (plan clé) : au ras des bougies ; la troisième flamme s'incline et le suit, il s'arrête, ébahi", 2, 22, (c) => {
    const q = k(c);
    // depuis l'est, bas, au ras des bougies : il arrive vers nous en longeant la maison ; la troisième flamme s'incline de côté
    // vers lui et le suit ; la mère, en retrait à l'ouest de la marche
    return vue(c, [PX + mel(6.2, 5.8, q), PY + 1.3, PZ + 1.5], [PX - 0.4, PY + 0.95, PZ + 1.45], 44, 0.465, { flou: 0.004, ouverture: 0.0004 });
  }),
  // ================================================================ 4 — LES VOISINS, LES COUPS
  P("s4p1", "« Les voisins chuchotaient derrière leurs rideaux » : en face, deux voisines chuchotent sur leur seuil ; aux fenêtres, des silhouettes derrière les rideaux", 3, 0, (c) => {
    const q = k(c);
    return vue(c, [PX - mel(0.6, 1.4, q), PY + 2.0, PZ + 2.9], [PX + 2.4, PY + 1.9, 5.6], 48, 0.46);
  }),
  P("s4p2", "« Les veilleurs ont frappé trois soirs de suite » : de la perche, un veilleur frappe à la porte bleue ; trois soirs (fondus au noir) ; ils sont de plus en plus nombreux", 3, 6, (c) => {
    return vue(c, [PX - 4.6, PY + 2.6, PZ + 10.6], [PX - 0.2, PY + 1.4, PZ + 1.8], 46, 0.48);
  }),
  P("s4p3", "« Et ma mère rallumait la troisième bougie » : à genoux, elle rallume ; le fils dans l'embrasure de la porte", 3, 14, (c) => {
    const q = k(c);
    // de trois quarts face (rue, côté ouest) : la mère à genoux de côté qui rallume, le fils dans l'embrasure
    return vue(c, [PX - mel(1.6, 1.3, q), PY + 2.0, PZ + 7.2], [PX + 0.5, PY + 1.0, PZ + 1.0], 46, 0.48);
  }),
  P("s4p4", "« … les mains tremblantes » (gros plan) : ses mains qui tremblent autour de l'allumette, la troisième bougie", 3, 21, (c) => {
    const d = D(c);
    const a = acteur(d, c.T, "mere");
    const m: V3 = a ? mainD(a) : [B3[0], PY + 0.6, PZ + 1];
    const t = a ? teteDe(a) : m;
    // de trois quarts face (côté rue, un peu à l'ouest), à hauteur des mains : les mains qui tremblent, l'allumette, la troisième bougie
    void t;
    const look: V3 = [(m[0] + B3[0]) / 2, (B3[1] + 0.25 + m[1]) / 2, (m[2] + B3[2]) / 2];
    const pos: V3 = [look[0] - 0.55, look[1] + 0.35, look[2] + 1.85];
    return S(c, viser(pos, look, 40, 0.5, 0.42), { focus: dist(pos, look), ouverture: 0.0008, flou: 0.006 });
  }),
  // ================================================================ 5 — DOUZE ANS
  P("s5p1", "« Le soir de mes douze ans » : la façade ; à la fenêtre, un gâteau à douze bougies et la guirlande « 12 ANS »", 4, 0, (c) => {
    const q = k(c);
    return vue(c, [FENETRE[0] + mel(1.8, 1.4, q), PY + 2.2, PZ + mel(7.6, 7.0, q)], [FENETRE[0] + 1.0, PY + 1.9, PZ + 0.3], 44, 0.45, NET);
  }),
  P("s5p2", "« … j'ai eu honte » : il sort, tête basse, dans la neige", 4, 6, (c) => {
    return vue(c, [PX + 3.4, PY + 2.3, PZ + 9.0], [PX - 0.3, PY + 1.0, PZ + 1.6], 46, 0.48);
  }),
  P("s5p3", "« J'ai soufflé moi-même la troisième flamme » : accroupi devant la marche, il souffle ; la flamme s'éteint, un filet de fumée", 4, 9, (c) => {
    const q = k(c);
    return vue(c, [B3[0] + mel(5.4, 5.0, q), PY + 1.6, PZ + 3.8], [B3[0] - 0.3, PY + 0.6, PZ + 1.2], 46, 0.5);
  }),
  P("s5p4", "« Et j'ai senti un froid terrible » : vue d'en haut ; un anneau de givre bleu court sur la neige, toutes les flammes de la rue frissonnent", 4, 15, (c) => {
    const q = k(c);
    return vue(c, [B3[0] + 3.0, PY + mel(9.5, 11.0, q), PZ + 10.0], [B3[0], PY, PZ + 2.4], 50, 0.5);
  }),
  P("s5p5", "« … comme si quelqu'un lâchait ma main » (gros plan) : sa main ouverte, vide ; quelques étincelles dorées s'en échappent", 4, 21, (c) => {
    const d = D(c);
    const a = acteur(d, c.T, "fils");
    const m: V3 = a ? mainD(a) : [B3[0], PY + 1, PZ + 2];
    const t = a ? teteDe(a) : m;
    void t;
    const look: V3 = [m[0], m[1] + 0.3, m[2]];
    const pos: V3 = [look[0] + 0.8, look[1] + 0.3, look[2] + 2.5];
    return S(c, viser(pos, look, 40, 0.5, 0.48), { focus: dist(pos, look), ouverture: 0.0008, flou: 0.006 });
  }),
  // ================================================================ 6 — À GENOUX DANS LA NEIGE
  P("s6p1", "« Ma mère est sortie en courant » : la porte s'ouvre en grand, lumière chaude ; elle court vers lui", 5, 0, (c) => {
    return vue(c, [PX - 3.8, PY + 2.4, PZ + 10.2], [PX + 0.2, PY + 1.1, PZ + 1.4], 46, 0.48);
  }),
  P("s6p2", "« Elle a rallumé la bougie » : à genoux, elle rallume la troisième ; la flamme renaît, dorée", 5, 6, (c) => {
    const q = k(c);
    return vue(c, [B3[0] - mel(4.6, 4.2, q), PY + 1.7, PZ + 5.6], [B3[0] + 0.3, PY + 0.7, PZ + 1.6], 46, 0.5);
  }),
  P("s6p3", "« … à genoux dans la neige » : plan large ; la mère à genoux devant la maison, le fils debout, le givre qui recule", 5, 11, (c) => {
    const q = k(c);
    return vue(c, [PX + mel(-4.0, -4.8, q), PY + 4.8, PZ + 11.5], [PX, PY + 0.6, PZ + 1.8], 46, 0.5);
  }),
  P("s6p4", "« Et elle m'a enfin tout dit » : elle se tourne vers lui, lui prend les mains, et parle", 5, 16, (c) => {
    return moyen(c, ["mere", "fils"], mel(-0.18, -0.28, k(c)), 7.8, { h: 0.8, haut: 0.9 });
  }),
  // ================================================================ 7 — LE SOUVENIR (doré)
  P("s7p1", "Souvenir : « Nous étions deux dans son ventre » : la chambre de maternité dorée ; la jeune mère sur le lit, le berceau", 6, 0, (c) => {
    const q = k(c);
    return vue(c, [MAT[0] + mel(3.4, 3.0, q), 3.1, MAT[2] + mel(5.8, 5.2, q)], [MAT[0] - 0.2, 1.0, LIT[2] + 0.3], 46, 0.5, {}, { fb: true, fx: DORE });
  }),
  P("s7p2", "Souvenir : « Ma sœur jumelle n'a vécu qu'une minute » : dans le berceau, deux bébés (couverture jaune, couverture rose) ; la mère penchée sur eux", 6, 6, (c) => {
    const q = k(c);
    return vue(c, [MAT[0] + mel(3.2, 2.9, q), 3.0, MAT[2] + mel(5.8, 5.4, q)], [BERCEAU[0] - 0.4, 1.0, BERCEAU[2]], 44, 0.5, {}, { fb: true, fx: DORE });
  }),
  P("s7p3", "Souvenir : « Et pendant cette minute… » : l'horloge murale, la trotteuse qui tourne ; sous elle, le berceau", 6, 13, (c) => {
    return vue(c, [MAT[0] + 2.6, 2.2, MAT[2] + mel(8.0, 7.6, k(c))], [HORLOGE[0], HORLOGE[1], HORLOGE[2]], 36, 0.28, {}, { fb: true, fx: DORE });
  }),
  P("s7p4", "Souvenir : « … elle a tenu mon doigt » (gros plan) : la minuscule main rose se referme sur le doigt de son frère", 6, 17, (c) => {
    const q = k(c);
    // serré sur le bout du doigt : les quatre petits doigts qui se referment ; le poing du frère sort du cadre à gauche
    const look: V3 = [MAINS[0] + 0.3, 0.6, MAINS[2]];
    const pos: V3 = [look[0] + mel(0.25, 0.15, q), look[1] + mel(1.75, 1.6, q), look[2] + mel(2.6, 2.35, q)];
    return S(c, viser(pos, look, 42, 0.5, 0.5), { focus: dist(pos, look), ouverture: 0.0008, flou: 0.006 }, { fb: true, fx: DORE });
  }),
  // ================================================================ 8 — LES ANNÉES
  P("s8p1", "« Depuis douze ans… » : la mère, plus jeune, un bébé dans les bras, allume la bougie ; la flamme se penche vers le bébé", 7, 0, (c) => {
    // de trois quarts face (rue, côté ouest) : elle à genoux de côté, le bébé dans les bras, l'allumette ; la flamme penchée vers lui
    const q = k(c);
    return vue(c, [PX - mel(1.1, 0.8, q), PY + 1.7, PZ + 6.4], [PX + 0.9, PY + 0.95, PZ + 1.2], 46, 0.48);
  }),
  P("s8p2", "« … ma mère allume sa bougie » : il a cinq ans, debout à côté d'elle, émerveillé", 7, 5, (c) => {
    return vue(c, [PX - mel(2.4, 2.1, k(c)), PY + 1.9, PZ + 8.6], [PX + 0.8, PY + 0.9, PZ + 1.7], 46, 0.48);
  }),
  P("s8p3", "« … pour que la ville ne l'oublie pas » : aujourd'hui ; tous les deux à genoux, de part et d'autre des trois bougies", 7, 9, (c) => {
    const q = k(c);
    return vue(c, [PX + mel(0.4, -0.1, q), PY + 2.2, PZ + 9.6], [PX, PY + 0.8, PZ + 1.5], 52, 0.48);
  }),
  P("s8p4", "« Et la flamme se penche vers moi » : au ras des bougies ; la troisième flamme s'incline vers lui, il tend la main", 7, 15, (c) => {
    const q = k(c);
    // de face, à hauteur des flammes : la troisième s'incline de côté vers lui (à droite)
    return vue(c, [PX + mel(0.75, 0.6, q), PY + 1.35, PZ + 6.6], [PX + 0.6, PY + 0.8, PZ + 1.0], 46, 0.5, { flou: 0.005, ouverture: 0.0005 });
  }),
  P("s8p5", "« … parce qu'elle ne m'a jamais lâché » : la mère le serre contre elle ; les trois flammes", 7, 22, (c) => {
    return moyen(c, ["mere", "fils"], mel(0.12, 0.02, k(c)), 7.4, { h: 1.0, haut: 0.7 });
  }),
  // ================================================================ 9 — CE SOIR, C'EST MOI
  P("s9p1", "« Ce soir, c'est moi… » : il est à genoux devant la marche ; sa mère sur le seuil, les mains sur le cœur", 8, 0, (c) => {
    const q = k(c);
    return vue(c, [PX - mel(1.7, 1.3, q), PY + 2.2, PZ + 9.2], [PX + 0.15, PY + 1.15, PZ + 1.0], 46, 0.48);
  }),
  P("s9p2", "« … qui allume les trois bougies » : il allume la deuxième, puis la troisième ; la flamme se penche vers lui", 8, 4, (c) => {
    const q = k(c);
    return vue(c, [PX + mel(0.9, 0.7, q), PY + 1.8, PZ + 6.6], [PX + 0.5, PY + 1.3, PZ + 1.0], 54, 0.47);
  }),
  P("s9p3", "Plan calme (appel à s'abonner) : « Deviens habitant de la ville : abonne-toi » : la rue de nuit vue de haut ; la maison n°12 et ses trois flammes au milieu ; la neige vide en bas", 8, 9, (c) => {
    const q = k(c);
    return vue(c, [PX + mel(1.2, 2.2, q), PY + 6.6, PZ + 10.6], [PX + 0.5, PY + 1.2, PZ + 0.6], 46, 0.38, NET);
  }),
  P("s9p4", "Plan calme : « Règle n°14, demain » : sur la place, le panneau d'affichage « RÈGLE N°14 / DEMAIN » sous sa petite lampe ; la neige vide en bas", 8, 16, (c) => {
    const q = k(c);
    return vue(c, [AFFICHE14[0] - mel(8.4, 7.8, q), 2.3, AFFICHE14[2] + mel(0.9, 0.6, q)], [AFFICHE14[0], AFFICHE14[1] - 0.1, AFFICHE14[2]], 44, 0.32, NET);
  }),
  P("s9p5", "« Et toi… » : au bas de la rue, les trois veilleurs remontent vers la maison n°12 ; le fils et la mère devant leurs trois flammes", 8, 19, (c) => {
    return vue(c, [PX + 5.6, PY + 2.4, PZ + 7.0], [PX - 8.0, PY + 0.4, PZ + 3.6], 46, 0.48);
  }),
  P("s9p6", "« … tu laisserais les veilleurs la souffler ? » : grue ; la rue scintillante ; devant la maison n°12, la troisième flamme penchée vers lui ; les veilleurs approchent", 8, 26, (c) => {
    const q = k(c);
    return vue(c, [PX + mel(3.4, 4.2, q), PY + mel(3.4, 5.6, q), PZ + mel(10.0, 11.4, q)], [PX - 0.1, PY + 0.8, PZ + 2.0], 50, 0.46);
  }),
];
void PANNEAU13;
void RY_PANNEAU13;
void tete;
void B2;
void HORLOGE;
