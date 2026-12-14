/**
 * « Règle n°11 de la ville : interdit d'enlever ses chaussures de plomb » (plomb) — découpage. Chaque plan démarre sur un MOT de la voix
 * (indices de `npx tsx scripts/mots.ts regle-plomb`) : aucun temps fixe. Chaque état donne `fb` (le souvenir des anniversaires, scène 3),
 * l'étalonnage (après-midi doré, crépuscule rose de la fête, ciel violet de l'envol, nuit étoilée, souvenir sépia), la mise au point et
 * `flou: 0` sur les plans où un texte doit se lire (accroche, panneaux).
 * Règle de cadrage : on DÉZOOME. Surtout des plans LARGES (la place, la tour, la ville vue du ciel) et MOYENS (personnages EN PIED) ;
 * trois gros plans seulement (les pieds qui font CLONK, les semelles de fonte, le sourire de la mère). Visages entre y ≈ 450 et 1150 ;
 * sous-titres à y = 1344 ; pendant l'appel à s'abonner (« Abonne-toi, rendez-vous demain »), plan calme : le panneau « RÈGLE N°12 /
 * DEMAIN » en haut, les pavés vides en bas au centre.
 */
import type { ReglageCine } from "../../cinema";
import type { CtxGen } from "../../types";
import { P, lisse, mel, viser, type Cam, type V3 } from "../cam";
import type { EtatP } from "./Decor";
import { N, RUE_B, acteur, ambiance, couple, marcheurSuivi, phase, posFils, posMere, posVoisin, type DonneesP } from "./histoire";
import { BANC_FILS, MERE_FETE, PANNEAU11, PANNEAU12, RY_PANNEAU11, RY_PANNEAU12 } from "./monde";
import { teteDe } from "./persos";
import { k01 } from "./poses";

// ------------------------------------------------------------------ Étalonnages
const JOUR: ReglageCine = { chaud: 0.12, sat: 1.14, contraste: 1.05, bloom: 0.34, seuil: 1.45, vignette: 0.26, lumieres: [1.06, 1.0, 0.9], ombres: [0.96, 0.95, 1.05], grain: 0.02 };
const CREP: ReglageCine = { chaud: 0.06, sat: 1.12, contraste: 1.06, bloom: 0.5, seuil: 1.1, vignette: 0.32, expo: 1.08, lumieres: [1.08, 0.98, 0.92], ombres: [0.94, 0.9, 1.1], grain: 0.025 };
const VIOLET: ReglageCine = { chaud: 0.0, sat: 1.12, contraste: 1.06, bloom: 0.62, seuil: 0.95, vignette: 0.34, expo: 1.15, lumieres: [1.08, 0.98, 0.96], ombres: [0.92, 0.88, 1.14], grain: 0.025 };
const NUIT: ReglageCine = { chaud: -0.04, sat: 1.0, contraste: 1.08, bloom: 0.6, seuil: 0.95, vignette: 0.38, expo: 1.3, lumieres: [1.06, 1.0, 0.92], ombres: [0.88, 0.92, 1.14], grain: 0.03 };
const SOUVENIR: ReglageCine = { chaud: 0.26, sat: 0.8, contraste: 1.04, bloom: 0.45, seuil: 1.15, vignette: 0.55, expo: 1.08, lumieres: [1.12, 1.0, 0.84], ombres: [1.0, 0.92, 0.88], grain: 0.07 };
const SEPIA: EtatP["fx"] = { teinte: ["#FFB060", 0.1] };

const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const D = (c: CtxGen) => N(c) as DonneesP;
const k = (c: CtxGen) => lisse(c.p);
const T0 = (c: CtxGen) => c.T - c.t;

/** Étalonnage de base selon l'heure. */
function base(d: DonneesP, T: number, fb: boolean): ReglageCine {
  if (fb) return SOUVENIR;
  const p = phase(d, T);
  return p < 0.5 ? JOUR : p < 1.65 ? CREP : p < 2.5 ? VIOLET : NUIT;
}
type Opt = { texte?: number; fb?: boolean; fx?: EtatP["fx"] };
/** État d'un plan. */
function S(c: CtxGen, cam: Cam, cine: ReglageCine = {}, o: Opt = {}): EtatP {
  const d = D(c);
  const fb = !!o.fb;
  const a = ambiance(d, c.T, fb);
  return { cam, fb, texte: o.texte, ciel: a.hor, brouillard: a.brume, fx: o.fx, cine: { ...base(d, c.T, fb), ...cine } };
}
/** Pieds d'un personnage (monde). */
function pied(c: CtxGen, id: string, fb = false, T = c.T): V3 {
  const a = acteur(D(c), T, id, fb);
  return a ? a.p : [0, 0, 0];
}
function tete(c: CtxGen, id: string, fb = false, T = c.T): V3 {
  const a = acteur(D(c), T, id, fb);
  return a ? teteDe(a) : [0, 2.4, 0];
}
/** Caméra fixe ou en travelling simple, mise au point sur le sujet. */
function vue(c: CtxGen, pos: V3, look: V3, fov: number, sy = 0.45, cine: ReglageCine = {}, o: Opt = {}): EtatP {
  return S(c, viser(pos, look, fov, 0.5, sy), { focus: dist(pos, look), ouverture: 0.00035, flou: 0.004, ...cine }, o);
}
type OptM = { fov?: number; h?: number; sy?: number; haut?: number; sx?: number; cine?: ReglageCine } & Opt;
/** Plan autour d'un point `m0` (pieds) : visée à `haut` au-dessus, caméra à `d` dans la direction monde `az` (0 = côté +z), `h` plus haut. */
function cadre(c: CtxGen, m0: V3, az: number, d: number, o: OptM = {}): EtatP {
  const m: V3 = [m0[0], m0[1] + (o.haut ?? 1.35), m0[2]];
  const pos: V3 = [m[0] + Math.sin(az) * d, m[1] + (o.h ?? 0.6), m[2] + Math.cos(az) * d];
  return S(c, viser(pos, m, o.fov ?? 44, o.sx ?? 0.5, o.sy ?? 0.45), { focus: dist(pos, m), ouverture: 0.0004, flou: 0.005, ...o.cine }, o);
}
/** Plan MOYEN : personnages en pied (milieu des pieds). */
function moyen(c: CtxGen, ids: string[], az: number, d: number, o: OptM = {}): EtatP {
  const ps = ids.map((id) => pied(c, id, o.fb));
  const m: V3 = [ps.reduce((a, p) => a + p[0], 0) / ps.length, Math.min(...ps.map((p) => p[1])), ps.reduce((a, p) => a + p[2], 0) / ps.length];
  return cadre(c, m, az, d, o);
}
/** GROS PLAN sur un visage. */
function gros(c: CtxGen, id: string, az: number, d: number, o: { fov?: number; h?: number; sy?: number; cine?: ReglageCine } = {}): EtatP {
  const t = tete(c, id);
  const pos: V3 = [t[0] + Math.sin(az) * d, t[1] + (o.h ?? 0.1), t[2] + Math.cos(az) * d];
  return S(c, viser(pos, t, o.fov ?? 40, 0.5, o.sy ?? 0.42), { focus: dist(pos, t), ouverture: 0.0007, flou: 0.007, ...o.cine });
}
/** Lissage d'une cible qui monte vite (moyenne sur une fenêtre passée), pour une caméra qui suit sans à-coups. */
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

export const PLANS_PLOMB = [
  // ================================================================ 1 — LA RÈGLE
  P("s1p1", "« Règle n°11… » (accroche) : la place au soleil d'après-midi ; un enfant éclate de rire et s'envole jusqu'au premier étage, sa maman le rattrape par la cheville", 0, 0, (c) => {
    const q = k(c);
    const texte = k01(c.T, 0.05, 0.35);
    return vue(c, [mel(0.2, 0.8, q), 2.2, 9.5], [12.6, 2.1, 7.0], 52, 0.48, { flou: 0, ouverture: 0 }, { texte });
  }),
  P("s1p2", "« Ici, quand on est heureux, on s'envole » : le panneau « RÈGLE N°11 » ; derrière, les passants marchent lourd", 0, 12, (c) => {
    const q = k(c);
    const a = RY_PANNEAU11;
    const dd = mel(9.8, 9.2, q);
    return vue(c, [PANNEAU11[0] + Math.sin(a) * dd, 3.4, PANNEAU11[2] + Math.cos(a) * dd], [PANNEAU11[0], 3.1, PANNEAU11[2]], 54, 0.36, { flou: 0, ouverture: 0 });
  }),
  // ================================================================ 2 — TOUT LE MONDE MARCHE LOURD
  P("s2p1", "« Alors tout le monde marche lourd » : contre-plongée au ras des pavés, un passant en pied, ses chaussures de plomb grises frappent les pavés, CLONK", 1, 0, (c) => {
    const id = marcheurSuivi(D(c), T0(c), T0(c) + c.d);
    const p = pied(c, id);
    const a = acteur(D(c), c.T, id);
    const ry = a ? a.ry : 0;
    // caméra basse, de trois quarts avant, qui recule avec le marcheur
    const az = ry + 0.95;
    // contre-plongée au ras des pavés : le marcheur EN PIED, ses chaussures de plomb grises au premier plan
    // (toujours sur la place : jamais dans une façade)
    const pos: V3 = [Math.max(-17, Math.min(17, p[0] + Math.sin(az) * 8.0)), 0.45, Math.max(-16.5, Math.min(13.5, p[2] + Math.cos(az) * 8.0))];
    const look: V3 = [p[0] + Math.sin(ry) * 0.6, 1.2, p[2] + Math.cos(ry) * 0.6];
    return S(c, viser(pos, look, 44, 0.5, 0.44), { focus: dist(pos, look), ouverture: 0.0009, flou: 0.008 });
  }),
  P("s2p2", "« Aux anniversaires, on attache les enfants aux bancs » : quatre enfants attachés au banc par une corde, qui flottent en riant ; les parents applaudissent", 1, 6, (c) => {
    const q = k(c);
    return vue(c, [mel(-4.4, -5.0, q), 3.6, mel(10.8, 10.4, q)], [-11.4, 2.0, 2.6], 50, 0.42);
  }),
  P("s2p3", "« Aux mariages, on accroche les mariés aux lampadaires » : les mariés flottent au bout d'une corde nouée au lampadaire ; les invités applaudissent", 1, 14, (c) => {
    const q = k(c);
    return vue(c, [mel(0.4, 1.2, q), 3.4, mel(13.2, 12.8, q)], [11.0, 3.0, 3.8], 54, 0.43);
  }),
  P("s2p4", "« Un fou rire de trop, et le voisin finit sur un toit » : le voisin rit, décolle en arc et atterrit assis sur son toit", 1, 22, (c) => {
    const d = D(c);
    const v = suivi((T) => posVoisin(d, T).p, c.T, 0.35);
    const look: V3 = [mel(17.0, v[0], 0.75), v[1] + 1.4, mel(-9.0, v[2], 0.75)];
    const pos: V3 = [mel(3.6, 4.2, k(c)), 3.6 + 0.45 * v[1], mel(-0.6, -1.2, k(c))];
    return vue(c, pos, look, 48, 0.45);
  }),
  // ================================================================ 3 — LES SEMELLES DE FONTE
  P("s3p1", "« Ma mère, elle, porte les chaussures les plus lourdes de la ville » : la mère traverse la place à pas lourds, son fils à côté", 2, 0, (c) => {
    return moyen(c, ["mere", "fils"], mel(-1.95, -1.8, k(c)), 8.6, { h: 0.9 });
  }),
  P("s3p2", "« Des semelles en fonte » (gros plan) : les énormes sabots de fonte noire à rivets ; ils laissent des empreintes dans les pavés", 2, 12, (c) => {
    const p = pied(c, "mere");
    const a = acteur(D(c), c.T, "mere");
    const ry = a ? a.ry : 0;
    const az = ry - 1.25;
    const pos: V3 = [p[0] + Math.sin(az) * 3.0, 0.7, p[2] + Math.cos(az) * 3.0];
    const look: V3 = [p[0] - Math.sin(ry) * 0.2, 0.35, p[2] - Math.cos(ry) * 0.2];
    return S(c, viser(pos, look, 42, 0.5, 0.46), { focus: dist(pos, look), ouverture: 0.0009, flou: 0.008 });
  }),
  P("s3p3", "« Je ne l'ai jamais vue décoller d'un centimètre » : la mère s'arrête ; autour d'elle, des rieurs décollent", 2, 16, (c) => {
    return cadre(c, [RUE_B[0], 0, RUE_B[2] + 0.5], mel(-1.78, -1.68, k(c)), 10.5, { h: 0.8, fov: 48 });
  }),
  P("s3p4", "Souvenir : « Même pas à mes anniversaires » : le gâteau avec la bougie 7, puis 10 ; les invités flottent, la mère reste au sol", 2, 24, (c) => {
    const q = k(c);
    return vue(c, [mel(7.6, 7.0, q), 3.2, mel(8.6, 8.0, q)], [3.9, 1.5, -1.7], 48, 0.46, {}, { fb: true, fx: SEPIA });
  }),
  // ================================================================ 4 — LA FÊTE
  P("s4p1", "« Je croyais qu'elle n'était jamais heureuse » : le crépuscule rose ; la mère au milieu de la place, sourire retenu", 3, 0, (c) => {
    return cadre(c, MERE_FETE, mel(-0.55, -0.4, k(c)), mel(9.2, 8.4, k(c)), { h: 0.8 });
  }),
  P("s4p2", "« À cause de moi, peut-être » : le fils, triste, seul sur son banc", 3, 6, (c) => {
    return cadre(c, [BANC_FILS.p[0], 0, BANC_FILS.p[2]], BANC_FILS.ry - 0.55, mel(7.0, 6.4, k(c)), { h: 0.9, haut: 1.0 });
  }),
  P("s4p3", "« Le soir de la fête de la ville, tout le monde flottait un peu » : la place illuminée de guirlandes, les danseurs flottent, l'accordéon", 3, 11, (c) => {
    const q = k(c);
    return vue(c, [mel(12.5, 11.0, q), mel(11.5, 10.5, q), mel(13.2, 12.4, q)], [-1.0, 2.0, -4.0], 52, 0.5);
  }),
  P("s4p4", "« Elle, elle restait collée au sol » : caméra basse ; la mère, pieds au sol, entourée de danseurs qui flottent", 3, 25, (c) => {
    return cadre(c, MERE_FETE, mel(0.35, 0.2, k(c)), mel(9.4, 8.8, k(c)), { h: -0.2, haut: 1.5 });
  }),
  // ================================================================ 5 — PIEDS NUS
  P("s5p1", "« Alors j'ai voulu savoir ce que ça faisait » : le fils sur son banc regarde ses chaussures, puis la fête", 4, 0, (c) => {
    return cadre(c, [BANC_FILS.p[0], 0, BANC_FILS.p[2]], BANC_FILS.ry + 0.75, mel(7.4, 6.6, k(c)), { h: 0.8, haut: 1.0 });
  }),
  P("s5p2", "« J'ai enlevé mes chaussures » : il délace ses chaussures de plomb, les pose ; ses chaussettes rayées ; il décolle", 4, 8, (c) => {
    const d = D(c);
    const y = posFils(d, c.T)[1];
    return cadre(c, [BANC_FILS.p[0], 0, BANC_FILS.p[2]], BANC_FILS.ry + 0.15, 6.4, { h: 0.3, haut: 1.0 + 0.6 * y });
  }),
  P("s5p3", "« Je suis monté au-dessus des toits » : il monte, la caméra monte avec lui ; les toits ronds passent sous lui", 4, 12, (c) => {
    const d = D(c);
    const f = suivi((T) => posFils(d, T), c.T, 0.3);
    const pos: V3 = [f[0] + 8.6, f[1] + 1.4 + 1.2 * k(c), f[2] + 6.6];
    return vue(c, pos, [f[0], f[1] + 1.1, f[2]], 50, 0.42);
  }),
  P("s5p4", "« Plus haut que l'horloge » : il passe au-dessus de la tour de l'horloge (vue du sud, la tour en contrebas derrière lui)", 4, 18, (c) => {
    const d = D(c);
    const f = suivi((T) => posFils(d, T), c.T, 0.3);
    return vue(c, [f[0] + 2.6, f[1] - 1.0, f[2] + 14.0], [f[0] + 0.6, f[1] + 0.2, f[2] - 6.0], 52, 0.4);
  }),
  P("s5p5", "« Plus haut que les oiseaux » : il traverse un vol d'oiseaux qui tournent autour de la tour", 4, 22, (c) => {
    const d = D(c);
    const f = suivi((T) => posFils(d, T), c.T, 0.3);
    return vue(c, [f[0] + 8.0, f[1] + 3.6, f[2] + 8.4], [f[0], f[1] + 0.6, f[2]], 52, 0.42);
  }),
  P("s5p6", "« Impossible de redescendre » : il gesticule, pédale dans le vide ; la place minuscule tout en bas", 4, 27, (c) => {
    const d = D(c);
    const f = suivi((T) => posFils(d, T), c.T, 0.3);
    return vue(c, [f[0] - 5.0, f[1] + 3.4, f[2] + 6.0], [f[0], f[1] + 1.0, f[2]], 50, 0.4);
  }),
  // ================================================================ 6 — ELLE S'ENVOLE
  P("s6p1", "« En bas, ma mère a délacé ses semelles de fonte » : elle s'accroupit, délace ses sabots, BONG sur les pavés ; pieds nus", 5, 0, (c) => {
    const d = D(c);
    const f = posFils(d, c.T);
    const ry = Math.atan2(f[0] - MERE_FETE[0], f[2] - MERE_FETE[2]);
    return cadre(c, MERE_FETE, ry + 0.55, mel(7.4, 6.8, k(c)), { h: 0.4, haut: 1.0 });
  }),
  P("s6p2", "« Et elle s'est envolée » : elle décolle comme une fusée, une grosse traînée d'étincelles ; la caméra au sol la suit", 5, 10, (c) => {
    const d = D(c);
    const m = suivi((T) => posMere(d, T), c.T, 0.22);
    const pos: V3 = [MERE_FETE[0] - 5.6, 1.4, MERE_FETE[2] + 8.4];
    return vue(c, pos, [m[0], m[1] + 1.5, m[2]], 54, 0.42);
  }),
  P("s6p3", "« Plus vite que tout le monde » : vue plongeante ; elle monte vers la caméra, la fête rapetisse en bas", 5, 14, (c) => {
    const d = D(c);
    const m = suivi((T) => posMere(d, T), c.T, 0.22);
    return vue(c, [m[0] + 3.2, m[1] + 6.4, m[2] + 4.4], [m[0], m[1] + 0.8, m[2]], 54, 0.4);
  }),
  P("s6p4", "« Plus haut que moi » : elle le dépasse dans le ciel violet, traînée d'étincelles", 5, 20, (c) => {
    const d = D(c);
    const f = posFils(d, c.T);
    const m = posMere(d, c.T);
    const mid: V3 = [(f[0] + m[0]) / 2, (f[1] + m[1]) / 2 + 1.2, (f[2] + m[2]) / 2];
    return vue(c, [mid[0] + 15.0, mid[1] - 1.5, mid[2] + 11.0], mid, 56, 0.45);
  }),
  P("s6p5", "« Elle m'a attrapé juste sous les nuages » : grand plan large ; elle le rattrape, ils s'enlacent sous les nuages roses", 5, 24, (c) => {
    const d = D(c);
    const f = suivi((T) => posFils(d, T), c.T, 0.3);
    const q = k(c);
    return vue(c, [f[0] + mel(15, 13, q), f[1] - mel(4.5, 3.5, q), f[2] + mel(14, 12.5, q)], [f[0], f[1] + 2.4, f[2]], 54, 0.5);
  }),
  // ================================================================ 7 — TROP HEUREUSE
  P("s7p1", "« Elle n'était pas triste » : la nuit étoilée ; la mère et le fils enlacés, flottant sous les nuages", 6, 0, (c) => {
    const ry = acteur(D(c), c.T, "mere")?.ry ?? 0;
    return moyen(c, ["mere", "fils"], ry + mel(1.25, 1.1, k(c)), 7.8, { h: 0.6, haut: 1.4 });
  }),
  P("s7p2", "« Depuis ma naissance » (gros plan) : le sourire de la mère, une larme de joie", 6, 4, (c) => {
    const d = D(c);
    const ry = acteur(d, c.T, "mere")?.ry ?? 0;
    return gros(c, "mere", ry + 0.5, mel(4.8, 4.4, k(c)), { sy: 0.38, fov: 34, h: 1.1 });
  }),
  P("s7p3", "« Elle était trop heureuse pour rester au sol » : plan large ; les deux, minuscules sous les nuages, la ville allumée tout en bas", 6, 9, (c) => {
    const d = D(c);
    const f = couple(d, c.T).fils;
    const q = k(c);
    return vue(c, [f[0] + mel(9, 10, q), f[1] + mel(7, 8, q), f[2] + mel(13, 14, q)], [f[0] - 1, f[1] - 4, f[2] - 3], 52, 0.38);
  }),
  P("s7p4", "« Elle portait la fonte pour ne jamais s'envoler loin de moi » : le fils lève les yeux vers sa mère", 6, 15, (c) => {
    const ry = acteur(D(c), c.T, "mere")?.ry ?? 0;
    return moyen(c, ["mere", "fils"], ry - mel(1.2, 1.35, k(c)), 7.4, { h: 0.3, haut: 1.4 });
  }),
  // ================================================================ 8 — ENSEMBLE
  P("s8p1", "« Ce soir-là, toute la ville nous a regardés » : très large ; la ville de nuit, la tour, les guirlandes ; les deux au-dessus des toits", 7, 0, (c) => {
    const q = k(c);
    return vue(c, [mel(10.0, 9.0, q), mel(24.0, 23.0, q), mel(30.0, 29.0, q)], [-0.5, 9.0, -4.0], 50, 0.46);
  }),
  P("s8p2", "« … flotter ensemble au-dessus des toits » : depuis la place, la foule lève la tête et montre le ciel", 7, 8, (c) => {
    // contrechamp : derrière eux, en plongée, la foule sur la place lève la tête vers eux (vers nous)
    const q = k(c);
    return vue(c, [mel(2.4, 2.8, q), mel(26.5, 27.5, q), mel(12.0, 12.6, q)], [-0.5, 9.0, -4.5], 60, 0.5);
  }),
  // ================================================================ 9 — DEMAIN
  P("s9p1", "Plan calme (appel à s'abonner) : la place de nuit ; au pied de la tour, le panneau « RÈGLE N°12 / DEMAIN »", 8, 0, (c) => {
    const q = k(c);
    const a = RY_PANNEAU12;
    const dd = mel(12.8, 12.2, q);
    return vue(c, [PANNEAU12[0] + Math.sin(a) * dd, 3.6, PANNEAU12[2] + Math.cos(a) * dd], [PANNEAU12[0], 3.3, PANNEAU12[2]], 46, 0.3, { flou: 0, ouverture: 0 });
  }),
  P("s9p2", "« Et toi, tu enlèverais tes chaussures ? » : la ville de nuit vue de la grand-rue ; la caméra s'élève lentement, les deux flottent au-dessus de la place", 8, 10, (c) => {
    const q = k(c);
    return vue(c, [mel(0.6, 1.2, q), mel(5.0, 11.0, q), mel(30.0, 34.0, q)], [0, mel(10.0, 14.0, q), -6], 50, 0.5, { flou: 0, ouverture: 0 });
  }),
];
