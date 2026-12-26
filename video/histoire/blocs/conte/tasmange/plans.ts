/** « T'as mangé ? » (humour-tas-mange) — les plans : la menace fixe dès la première image, un gros plan énorme à chaque question, l'onde, le flou, le recul ; et des vrais silences tenus. */
import type { PlanGen } from "../../types";
import type { EtatA } from "../atelier/Scene";
import { N } from "../atelier/temps";
import { P, secousse, viser, type Cam } from "../cam";
import { ASS_M, BOUL, CH_M, DECOUPE, E, FACT, FRIGO, LAMP, MB, SPORT, borne, envol, k01, lisse, mel, type Evts, type Plan, type V3 } from "./histoire";
import { ARROSE, F0, F5, F7b, F8, TM, YEUX_M1, posLeo } from "./acteurs";
import { EM, finFrot, traine } from "./persos";

type O = { flou?: number; focus?: number; vig?: number; chaud?: number; sat?: number; bloom?: number; expo?: number };
type C = { t: number; p: number; T: number; d?: number; data?: unknown };
function vue(cam: Cam, sujet: V3, o: O = {}): EtatA {
  const q = o.flou ?? 0.08, d = o.focus ?? Math.hypot(cam.pos[0] - sujet[0], cam.pos[1] - sujet[1], cam.pos[2] - sujet[2]);
  return { cam, cine: { focus: d, ouverture: mel(0.0002, 0.0016, q), flou: mel(0.003, 0.0105, q), chaud: o.chaud ?? 0.03, sat: o.sat ?? 1.14, contraste: 1.05, bloom: o.bloom ?? 0.28, seuil: 1.35, vignette: o.vig ?? 0.15, ao: 1.0, expo: o.expo ?? 1.08 } };
}
const e = (c: C): Evts => E(N(c as never));
const v = (pos: V3, s: V3, fov: number, sx = 0.5, sy = 0.5, o: O = {}): EtatA => vue(viser(pos, s, fov, sx, sy), s, o);
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const pose = (c: { t: number }, s = 0.6): number => 1 - (1 - Math.min(1, Math.max(0, c.t) / s)) ** 3;
const dbl = (c: C, b: EtatA, amp: number): EtatA => { if (amp <= 0.0005) return b; const s = secousse(c.T, amp); return { ...b, cam: { ...b.cam, pos: [b.cam.pos[0] + s[0], b.cam.pos[1] + s[1], b.cam.pos[2] + s[2]] } }; };
/** Le coup de gong : la caméra recule d'un bond, tout devient flou un instant, l'image tremble. `f` grandit à chaque question. */
function gong(c: C, t0: number, f: number, b: EtatA): EtatA {
  const u = c.T - t0; if (u < 0) return b;
  const k = f * (1 - Math.exp(-u * 11)), p = b.cam.pos, l = b.cam.look, w = 0.42 * k, s = secousse(c.T, 0.035 * f * Math.exp(-u * 5)), fl = Math.exp(-u * 6);
  return { ...b, cam: { ...b.cam, pos: [p[0] + (p[0] - l[0]) * w + s[0], p[1] + (p[1] - l[1]) * w + s[1], p[2] + (p[2] - l[2]) * w + s[2]], fov: (b.cam.fov ?? 40) + 5 * f * k * Math.exp(-u * 2.5) }, cine: { ...b.cine!, ouverture: 0.0016 + 0.0035 * fl, flou: 0.006 + 0.02 * f * fl, focus: (b.cine!.focus ?? 3) * (1 + 0.5 * fl) } };
}
const TETE = 2.35 * EM;
const T_: Record<Plan, [string, (c: C) => EtatA]> = {
  face: ["une rue vide, la mamie minuscule au milieu, immobile, face à nous ; le facteur pétrifié, une goutte sur le front", (c) => v(m3([0.5, 1.5, 9.0], [0.46, 1.46, 8.3], lisse(c.p)), [0.62, 1.45, 1.5], 40, 0.5, 0.52, { flou: 0.05 })],
  pieds: ["ses chaussons glissent : frot, frot", (c) => { const m = traine(F0(e(c)), c.T, EM).p; return v([m[0] + 0.75, 0.42, m[2] + 2.3], [m[0], 0.2, m[2] + 0.1], 36, 0.5, 0.56, { flou: 0.3 }); }],
  frousse: ["le facteur, tout près : la goutte descend, elle attend derrière lui", (c) => v(m3([0.1, 2.15, 6.9], [0.14, 2.15, 6.3], lisse(c.p)), [FACT[0] - 0.05, 1.5, FACT[2]], 43, 0.64, 0.5, { flou: 0.06 })],
  question: ["elle, en très gros plan, son sourire doux : « T'as mangé ? » — gong", (c) => { const k = pose(c, 0.5), s: V3 = [YEUX_M1[0], TETE - 0.02, YEUX_M1[2]]; return gong(c, e(c).gong1, 1, v([s[0] + 0.32, s[1] - 0.1, s[2] + mel(2.2, 1.95, k)], s, 35, 0.5, 0.47, { flou: 0.3 })); }],
  assiettes: ["quatorze assiettes tombent du ciel autour de lui", (c) => { const u = c.T - e(c).ass1; return dbl(c, v(m3([1.5, 1.9, -4.7], [1.45, 1.8, -4.5], c.p), [FACT[0], 1.45, FACT[2]], 46, 0.5, 0.5), 0.022 * k01(u, 0.15, 0.25) * Math.exp(-Math.max(0, u - 0.8) * 4)); }],
  non: ["« Euh… non. »", (c) => v(m3([1.4, 2.0, -2.6], [1.35, 2.0, -2.2], lisse(c.p)), [FACT[0], 1.55, FACT[2]], 48, 0.5, 0.5, { flou: 0.1 })],
  gonfle: ["il se met à gonfler, rond comme un ballon… pop", (c) => dbl(c, v(m3([1.35, 1.6, -2.7], [1.45, 1.5, -4.3], pose(c, 0.7)), [FACT[0], 1.4, FACT[2]], 50, 0.5, 0.5), 0.05 * Math.exp(-Math.abs(c.T - e(c).pop1) / 0.07))],
  envole: ["« …tu t'envoles. » il quitte le sol, les lettres retombent ; elle le regarde partir", (c) => { const q = envol(c.T, e(c).gonfle1, e(c).pop1), y = Math.min(q.y, 9); return v([0.72, 0.95, -6.6], [mel(0.4, FACT[0], 0.7), y * 0.72 + 1.55, FACT[2]], 50, 0.52, 0.42); }],
  boulanger: ["le boulanger, bras croisés, très sûr de lui ; elle arrive : frot, frot", (c) => v(m3([-3.3, 1.7, 0.35], [-3.1, 1.65, 0.15], lisse(c.p)), [2.15, 1.45, -1.55], 45, 0.5, 0.5)],
  mange: ["« Si si, j'ai mangé ! » pouce levé", (c) => v(m3([-1.35, 2.35, -0.3], [-1.0, 2.35, -0.4], lisse(c.p)), [BOUL[0], 1.55, BOUL[2]], 46, 0.5, 0.5, { flou: 0.1 })],
  queca: ["elle, énorme : « T'as mangé… que ça ? » — gong", (c) => { const s: V3 = [MB[0] + 0.02, TETE - 0.02, MB[2]], k = lisse(c.p); return gong(c, e(c).gong2, 1.15, v([s[0] + mel(2.2, 1.85, k), s[1] - 0.08, s[2] + 0.36], s, 35, 0.5, 0.47, { flou: 0.3 })); }],
  auvent: ["deux fois plus vite : il gonfle, il traverse son auvent", (c) => { const q = envol(c.T, e(c).gonfle2, e(c).pop2, 1.9), y = Math.min(q.y, 7); return dbl(c, v([-4.1, 1.5, 0.7], [2.9, 1.9 + 0.62 * y, -1.6], 50, 0.5, 0.45), 0.07 * Math.exp(-Math.abs(c.T - e(c).creve) / 0.07)); }],
  ciel: ["le ciel : trente voisins tout ronds, attachés aux cheminées par une ficelle", (c) => { const k = pose(c, 1.0); return v([0.25, 1.1, 7.4], m3([0.1, 5.5, -9], [0.05, 11.6, -6.6], k), 58, 0.5, 0.5, { flou: 0 }); }],
  arrosoir: ["l'un d'eux arrose ses fleurs d'en haut", (c) => v(m3([-0.4, 7.7, 2.3], [-0.65, 7.65, 1.9], lisse(c.p)), [ARROSE.p[0] - 0.02, ARROSE.p[1] + 1.05, ARROSE.p[2] + 0.4], 45, 0.5, 0.47)],
  oreilles: ["quatre voisins bavardent ; frot, frot : ils se figent, têtes tournées vers nous", (c) => v(m3([-0.2, 1.75, 6.0], [-0.2, 1.7, 5.3], pose({ t: c.T - e(c).tend5 }, 0.3)), [-0.35, 1.25, -1.8], 44, 0.5, 0.53)],
  fuite: ["on se cache !", (c) => dbl(c, v([0.0, 1.9, 11.6], [0.0, 1.7, 0.5], 42, 0.5, 0.53, { flou: 0 }), 0.02)],
  vide: ["plus personne. Le silence. Au bout de la rue : frot, frot, frot", (c) => v(m3([0.0, 1.6, 11.6], [0.0, 1.55, 11.0], c.p), [0.1, 1.55, 0.5], 47, 0.5, 0.52, { flou: 0 })],
  chaussons: ["les chaussons, au ras des pavés", (c) => { const m = traine(F5(e(c)), c.T, EM).p; return v([m[0] - 1.05, 0.32, m[2] + 2.5], [m[0], 0.2, m[2] + 0.05], 33, 0.5, 0.57, { flou: 0.3 }); }],
  penche: ["elle s'arrête ; elle tend l'oreille", (c) => { const m = finFrot(F5(e(c))); return v([m[0] - 0.4, 1.35, m[2] + mel(4.1, 3.7, lisse(c.p))], [m[0] + 0.05, 1.12, m[2]], 37, 0.5, 0.5, { flou: 0.12 }); }],
  poteau: ["le sportif, derrière un réverbère beaucoup trop fin… gloups", (c) => { const g = c.T - e(c).gloups; return dbl(c, v(m3([-1.6, 1.75, 6.9], [-1.55, 1.7, 6.5], lisse(c.p)), [SPORT[0] + 0.42, 1.4, SPORT[2]], 45, 0.5, 0.5, { flou: 0.02 }), g > 0 ? 0.012 * Math.exp(-g * 6) : 0); }],
  ombre: ["« T'as mangé ? » : on ne voit que le réverbère, et une ombre ronde qui monte", (c) => gong(c, e(c).gong3, 0.35, v([2.9, 1.9, 0.35], [LAMP[0], 2.3 + 0.7 * k01(c.T, e(c).pop3, e(c).pop3 + 0.9), LAMP[2]], 50, 0.44, 0.52, { flou: 0 }))],
  porte: ["la nuit, chez Léo : la porte s'ouvre toute seule, une petite silhouette", (c) => v(m3([-3.25, 1.95, 3.1], [-3.2, 1.8, 2.3], lisse(c.p)), [-2.45, 1.65, -4.6], 40, 0.5, 0.5, { chaud: 0, sat: 1.1 })],
  frigo: ["il sort du frigo juste à temps, une carotte à la main", (c) => v(m3([2.55, 2.3, 1.7], [2.45, 2.25, 1.85], pose(c, 0.8)), [mel(FRIGO[0] - 0.4, 0.95, k01(c.T, e(c).sort7 + 0.35, e(c).sort7 + 1.15)), 1.55, FRIGO[2] + 1.0], 50, 0.5, 0.52, { chaud: 0 })],
  dedans: ["du fond du frigo : elle l'ouvre, elle regarde, elle sourit", (c) => v([FRIGO[0] - 0.14, 1.74, FRIGO[2] - 0.46], [FRIGO[0] - 0.3, TETE + 0.02, FRIGO[2] + 1.42], 56, 0.5, 0.44, { flou: 0.2, chaud: 0 })],
  dessous: ["sous la table : Léo, la carotte ; derrière lui, deux chaussons passent", (c) => { void F7b; return v(m3([-0.1, 0.66, 4.6], [-0.08, 0.64, 4.2], lisse(c.p)), [-0.14, 0.72, -0.6], 40, 0.5, 0.52, { flou: 0, chaud: 0 }); }],
  ventre: ["« Sauf que moi… j'avais pas mangé. » son ventre se réveille", (c) => { const g = c.T - e(c).grogne[0]; return dbl(c, v([-0.1, 0.8, mel(4.3, 3.7, pose(c, 1.4))], [-0.4, 0.68, -0.2], 42, 0.5, 0.5, { flou: 0.1, chaud: 0 }), g > 0 ? 0.01 * Math.exp(-g * 3) : 0); }],
  coussin: ["il le tient avec un coussin", (c) => v([-0.2, 0.8, 3.7], [-0.4, 0.66, -0.2], 43, 0.5, 0.5, { flou: 0.12, chaud: 0 })],
  chat: ["avec le chat", (c) => v([-0.3, 0.8, 3.6], [-0.4, 0.66, -0.2], 43, 0.5, 0.5, { flou: 0.12, chaud: 0 })],
  mains: ["à deux mains", (c) => v([-0.36, 0.8, 2.6], [-0.4, 0.72, -0.2], 38, 0.5, 0.5, { flou: 0.12, chaud: 0 })],
  grrr: ["le silence… Grrrrr", (c) => { const g = c.T - e(c).grrr; return dbl(c, v([mel(-0.1, 0.0, k01(g, 0, 0.12)), 0.74, mel(3.6, 4.5, k01(g, 0, 0.12))], [mel(-0.35, -0.2, k01(g, 0, 0.12)), 0.7, -0.45], 38, 0.5, 0.5, { flou: 0.04, chaud: 0 }), g > 0 ? 0.035 * Math.exp(-g * 2.2) : 0); }],
  demitour: ["les chaussons s'arrêtent. Demi-tour.", (c) => { const m = finFrot(F8(e(c))); return v([m[0] - 0.12, 0.24, mel(0.55, 0.3, lisse(c.p))], [m[0], 0.26, m[2]], 34, 0.5, 0.54, { flou: 0.12, chaud: 0 }); }],
  nappe: ["la nappe se lève, très lentement", (c) => v(m3([-0.1, 0.78, 4.3], [-0.12, 0.76, 3.7], lisse(c.p)), [-0.18, 0.7, -0.6], 41, 0.5, 0.5, { flou: 0, chaud: 0 })],
  envers: ["son visage, à l'envers, sous la nappe ; tout bas : « T'as mangé ? »", (c) => gong(c, e(c).gong4, 0.8, v([0.2, 0.7, mel(0.25, 0.02, pose(c, 0.6))], [0.12, 0.78, -1.75], 34, 0.5, 0.48, { flou: 0.2, chaud: 0.02 }))],
  plats: ["douze plats ; ses joues gonflent", (c) => dbl(c, v(m3([0.55, 1.9, 7.9], [0.5, 1.8, 7.6], lisse(c.p)), [-0.12, 1.2, 1.9], 47, 0.5, 0.52, { bloom: 0.14 }), 0.018 * Math.exp(-Math.abs(c.t - 0.45) * 3))],
  decolle: ["ses pieds quittent le sol", (c) => { const q = envol(c.T, e(c).gonfle4, e(c).pop4, 0.8), y = Math.min(q.y, 2.4); return v([0.75, 0.75, 7.6], [-0.22, 0.95 + y * 0.8, 2.05], 48, 0.5, 0.46, { flou: 0.05, bloom: 0.14 }); }],
  dehaut: ["vue d'en haut, par-dessus son épaule : la table, deux assiettes", (c) => v(m3([-3.75, 4.9, 0.05], [-3.55, 5.05, -0.1], lisse(c.p)), [0.35, 1.55, -0.3], 48, 0.5, 0.46, { flou: 0.02 })],
  assvide: ["la sienne est vide", (c) => v(m3([-0.2, 2.85, 0.35], [0.0, 2.65, 0.2], lisse(c.p)), [ASS_M[0] + 0.25, ASS_M[1], ASS_M[2]], 44, 0.5, 0.53, { flou: 0.06 })],
  ettoi: ["« Et toi, mamie… t'as mangé ? »", (c) => { const l = posLeo({ d: N(c as never), T: c.T, e: e(c), p: "ettoi" }).p; return v(m3([3.85, 2.4, -1.15], [3.6, 2.45, -1.05], lisse(c.p)), [l[0], l[1] + 1.05, l[2] - 0.05], 43, 0.5, 0.45, { flou: 0.05 }); }],
  arret: ["tout s'arrête. Une cuillère tombe", () => v([1.85, 0.5, 3.5], [2.15, 0.5, 0.2], 30, 0.5, 0.6, { flou: 0.1 })],
  yeux: ["pour la première fois, elle ne sourit plus. Ses yeux brillent", (c) => v([mel(0.42, 0.7, lisse(c.p)), 2.16, -0.02], [CH_M[0] - 0.14, 1.78, CH_M[2]], 36, 0.5, 0.45, { flou: 0.22 })],
  personne: ["toute petite devant son assiette vide ; il redescend vers elle", (c) => v(m3([1.9, 2.35, 7.0], [1.8, 2.3, 6.5], lisse(c.p)), [1.38, 1.85, -0.3], 44, 0.5, 0.5, { flou: 0 })],
  soupe: ["il lui sert la soupe, les pieds encore à trente centimètres du sol ; par la fenêtre, le quartier redescend", (c) => v(m3([-3.6, 3.0, 2.3], [-3.35, 2.95, 2.2], lisse(c.p)), [1.6, 1.5, 0.75], 46, 0.5, 0.5, { flou: 0 })],
  redescend: ["tout le quartier se repose, doucement", (c) => v(m3([0.2, 2.3, 12.6], [0.1, 2.1, 11.8], lisse(c.p)), [0.0, 1.9, -1], 45, 0.5, 0.52, { flou: 0 })],
  tablee: ["le dimanche, la grande tablée : tout le monde rit", (c) => v(m3([0.35, 4.5, 13.0], [0.15, 4.3, 12.4], lisse(c.p)), [0, 1.5, 0.4], 49, 0.5, 0.5, { flou: 0 })],
  nouvelle: ["elle pose ses deux mains sous son menton", (c) => v(m3([0.1, 3.3, 5.2], [0.05, 2.75, 1.6], lisse(c.p)), [0, 1.85, TM[2]], 38, 0.5, 0.46, { flou: 0.05 })],
  amours: ["elle, en très gros plan : « Et les amours ? » — gong", (c) => gong(c, e(c).gong5, 1.4, v([0.22, 1.86, TM[2] + mel(2.6, 2.15, pose(c, 0.9))], [0, 1.93, TM[2] + 0.12], 37, 0.5, 0.48, { flou: 0.3 }))],
  fige: ["fourchettes en l'air, visages figés", (c) => v(m3([0.1, 4.2, 12.4], [0.1, 4.1, 11.9], c.p), [0, 1.5, 0.4], 49, 0.5, 0.5, { flou: 0 })],
  fuite2: ["fenêtres, porte, cheminée : tout le monde fuit", (c) => dbl(c, v([0.1, 4.1, 11.9], [0, 1.5, 0.4], 49, 0.5, 0.5, { flou: 0 }), 0.025 * Math.exp(-c.t * 1.5))],
};
export const PLANS_TASMANGE: PlanGen[] = DECOUPE.map(([id, s, k, dt]) => ({ ...P(id, T_[id][0], s, k, (c) => T_[id][1](c as C)), dt, vif: true }) as PlanGen);
void borne;
