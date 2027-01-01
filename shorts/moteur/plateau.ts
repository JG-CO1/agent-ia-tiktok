/** Le plateau de tournage, commun aux épisodes 3 et suivants : plans accrochés aux mots de la voix, caméra, jeu des acteurs. (Les épisodes 1 et 2, finis, gardent leur copie.) */
import { borne, doux, mel, V3 } from "./geo"; import { Amb, Lampe, Rendu, Vue } from "./rendu"; import { Humain, Jeu, Mine } from "./humain"; import { Minutage } from "./habillage";
type Acteurs = { A: Record<string, Humain>; ob: { b: (p: V3, s: V3, c: string, o?: object) => unknown }; cache: () => void; fini: () => void; compte: number };
export const PI = Math.PI; export let R: Rendu, MI: Minutage, T = 0, L: Lampe[] = []; let M: Acteurs;
/** nouvelle image : l'heure, les lampes et les objets repartent de zéro */
export const raz = (t: number) => { T = t; L = []; MOTS = []; M.cache(); };
type Fn = (s: number, u: number, d: number) => Vue; type Plan = { id: string; k: number; av: number; amb: Amb; fn: Fn; flou: number; t: number }; const PL: Plan[] = [];
/** plan(phrase, mot, avance en s, ambiance, dessin, sous-images de flou) */
export const plan = (id: string, k: number, av: number, amb: Amb, fn: Fn, flou = 1) => PL.push({ id, k, av, amb, fn, flou, t: 0 });
export const ph = (id: string) => MI.phrases.find((p) => p.id === id)!, mot = (id: string, k = 0) => { const m = ph(id).mots; return m[Math.min(k, m.length - 1)][1]; };
/** ouverture de la bouche de `q` à cet instant : le vrai son si la voix existe */
export const parle = (q: string) => { const p = MI.phrases.find((x) => x.qui === q && T >= x.t0 - 0.05 && T <= x.t1 + 0.1); if (!p) return 0; const b = MI.bouche; if (b) return Number(b.o[Math.round(T * b.ips)] ?? 0) / 9; return p.mots.some((m) => T >= m[1] && T <= m[2]) ? 0.25 + 0.6 * Math.abs(Math.sin(T * 11)) : 0; };
export const cligne = (g: number) => { const x = (T * 0.31 + g * 0.37) % 1; return x < 0.035 ? 0.1 : 1; };
export type Cam = [V3, V3, number]; export const v3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)], dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), vers = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
/** travelling d'une position à l'autre ; `dur` : 0 vitesse constante, 1 départ et arrivée doux ; la main tremble un tout petit peu */
export const tr = (u: number, a: Cam, b: Cam, o: { dur?: number; ouv?: number; roulis?: number; rayon?: number; centre?: V3; foyer?: number; bouge?: number } = {}): Vue => { const e = mel(u, doux(u), o.dur ?? 0.55), cam = v3(a[0], b[0], e), vise = v3(a[1], b[1], e), h = o.bouge ?? 0.006, D = dist(cam, vise); vise[0] += h * D * Math.sin(T * 1.7); vise[1] += h * 0.7 * D * Math.sin(T * 2.3 + 1); return { cam, vise, fov: mel(a[2], b[2], e), roulis: o.roulis, ouv: o.ouv, foyer: o.foyer ?? D, rayon: o.rayon, centre: o.centre }; };
/** courbe lisse qui passe par tous les points */
export const bez = (P: V3[], u: number): V3 => { const n = P.length - 1, x = borne(u) * n, i = Math.min(n - 1, Math.floor(x)), f = x - i, q = (k: number) => P[Math.max(0, Math.min(n, k))]; return [0, 1, 2].map((a) => { const [p0, p1, p2, p3] = [q(i - 1)[a], q(i)[a], q(i + 1)[a], q(i + 2)[a]]; return 0.5 * (2 * p1 + (p2 - p0) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (3 * p1 - p0 - 3 * p2 + p3) * f * f * f); }) as V3; };
/** pose un acteur : souffle, clignements et bouche sont ajoutés tout seuls ; m : mètres marchés */
export const pers = (n: string, p: V3, cap: number, o: Partial<Jeu> & { m?: number; e?: number } = {}) => { const h = M.A[n]; h.racine.scale.setScalar(o.e ?? 1); const g = n.length * 1.3, mi: Mine = o.mine ?? {}, u = o.m != null ? h.tour(o.m, o.g ?? "Walk_Loop") : (o.u ?? T * 0.42 + g); h.joue({ ...o, p, cap, g: o.g ?? (o.m != null ? "Walk_Loop" : "Idle_Loop"), u, mine: { ...mi, ouv: Math.min(mi.ouv ?? 1, 2) * cligne(g), bo: Math.max(mi.bo ?? 0, parle(n)) } }); return h; };
/** un tube d'un point à l'autre */
export const tube = (a: V3, b: V3, w: number, c: string, o: object = {}) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], n = Math.hypot(...d) || 1; M.ob.b([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [w, n + w * 0.6, w], c, { r3: [Math.acos(d[1] / n), Math.atan2(d[0], d[2]), 0], r: w * 0.3, ...o }); };
export const prepare = (monde: Acteurs, scenes: () => void, r: Rendu, mi: Minutage) => { R = r; MI = mi; M = monde; scenes(); PL.forEach((p, i) => (p.t = i ? mot(p.id, p.k) - p.av : -1)); PL.sort((a, b) => a.t - b.t); return `${R.w}x${R.h}, ${M.compte} blocs, ${PL.length} plans, ${mi.duree} s`; };
const rang = (t: number) => { let i = 0; while (i + 1 < PL.length && PL[i + 1].t <= t + 1e-6) i++; return i; };
export const flou = (t: number) => PL[rang(t)].flou, liste = () => PL.map((p) => [p.id, p.k, +p.t.toFixed(3)]);
/** le numéro du plan en cours */ let NP = 0; /** la vie ajoutée toute seule à chaque image (voir lieux.ts) */ export const APRES: ((v: Vue, a: Amb) => void)[] = [];
export const dessiner = (t: number) => { raz(t); const i = rang(t); NP = i; const p = PL[i], a = Math.max(0, p.t), d = (PL[i + 1]?.t ?? MI.duree) - a, v = p.fn(t - a, borne((t - a) / d), d); for (const f of APRES) f(v, p.amb); M.fini(); R.image(t, p.amb, v, L); };
/** un texte posé dans le décor, face à nous : point, texte, hauteur des lettres en mètres, couleur ; `carte` : fond */
export type Mot = { p: V3; s: string; h: number; c: string; carte?: string; rz?: number }; export let MOTS: Mot[] = []; export const ecris = (p: V3, s: string, h = 0.3, c = "#14100e", carte?: string, rz = 0) => { MOTS.push({ p, s, h, c, carte, rz }); };
/** une image seule, pour les miniatures : à appeler après raz() et le placement des acteurs */
export const photo = (amb: Amb, v: Vue) => { M.fini(); R.image(T, amb, v, L); };
/** avancée douce vers ce qu'on regarde : k = part du chemin parcourue (négatif : recule) */
export const zoom = (u: number, c: V3, v: V3, f: number, k = 0.12, o: Parameters<typeof tr>[3] & { /** garder la caméra exactement où on la pose */ droit?: boolean } = {}): Vue => { if (o.droit) return tr(u, [c, v, f], [v3(c, v, k), v, f - 2], { rayon: 14, ...o });
  /* caméra de cinéma : de biais, elle tourne autour du sujet en avançant ; une fois basse, une fois à hauteur d'yeux, une fois haute ; le fond est flou */
  const D = dist(c, v), i = NP, e = i % 2 ? 1 : -1, g = [0, 1, 2, 1][i % 4], a0 = e * (0.15 + 0.07 * (i % 3)), a1 = a0 - e * 0.17, h = [-0.17, 0.02, 0.2][g] * Math.min(D, 5), x = c[0] - v[0], z = c[2] - v[2], q = (a: number, s: number): V3 => [v[0] + (x * Math.cos(a) + z * Math.sin(a)) * s, Math.max(0.35, v[1] + (c[1] - v[1]) * s + h * s), v[2] + (z * Math.cos(a) - x * Math.sin(a)) * s], bas = g ? v : ([v[0], v[1] + 0.05 * D, v[2]] as V3);
  return tr(u, [q(a0, 1.06), bas, f + 3], [q(a1, 1.0 - Math.max(0.16, k * 1.25)), v, f - 1], { rayon: 14, roulis: e * 0.035, ouv: D < 9 ? 0.42 : 0, ...o, dur: 0.35 }); };
/** les bras, prêts à l'emploi ; t : l'heure, pour ceux qui bougent */
export const BRAS = { haut: { bg: [-2.5, 0, 0.5, 0.4], bd: [-2.5, 0, -0.5, 0.4] }, tend: { bg: [-1.2, 0.1, 0.1, 0.35], bd: [-1.2, -0.1, -0.1, 0.35] }, hanche: { bg: [-0.4, 0, 0.9, 1.3], bd: [-0.4, 0, -0.9, 1.3] }, tete: { bg: [-2.3, 0, 0.3, 1.9], bd: [-2.3, 0, -0.3, 1.9] }, hausse: { bg: [-0.6, 0, 0.9, 1.1], bd: [-0.6, 0, -0.9, 1.1] }, croise: { bg: [-0.9, -0.5, 0, 1.5], bd: [-0.9, 0.5, 0, 1.5] }, cri: { bg: [-2.1, 0, 0.2, 2.0], bd: [-2.1, 0, -0.2, 2.0] }, montre: { bd: [-1.5, 0, 0, 0.08] }, montreG: { bg: [-1.5, 0, 0, 0.08] } } satisfies Record<string, Partial<Jeu>>;
