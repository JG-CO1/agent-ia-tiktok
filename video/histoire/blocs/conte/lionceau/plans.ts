/** « Petit rugissement ? » (humour-lionceau) — les plans : le gardien timide au milieu de la rue dès la première image, le signal des oreilles, l'inspiration, le silence, le cri ; et de vrais silences tenus. */
import type { PlanGen } from "../../types";
import type { EtatA } from "../atelier/Scene";
import { N } from "../atelier/temps";
import { P, secousse, viser, type Cam } from "../cam";
import { suit } from "../physique/mouvement";
import { ARB, ARBV, ARMO, BOUL, CHAUVE, CHIEN, DECOUPE, E, EG, FQ, GD, GQ, GR, LD, LM, MONS, PEIGNE, PH, RYGD, RYGQ, k01, lisse, mel, type Evts, type Plan, type V3 } from "./histoire";
import { JA, JB, lionP } from "./acteurs";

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
/** Le cri : la caméra recule d'un bond, l'image tremble tant qu'il crie (`dur`). `f` grandit à chaque cran. */
function gong(c: C, t0: number, f: number, dur: number, b: EtatA): EtatA {
  const u = c.T - t0; if (u < 0) return b;
  const k = f * (1 - Math.exp(-u * 11)), p = b.cam.pos, l = b.cam.look, w = 0.3 * k, tr = u < dur ? 1 : Math.exp(-(u - dur) * 7), s = secousse(c.T, 0.03 * f * tr), fl = Math.exp(-u * 6);
  return { ...b, cam: { ...b.cam, pos: [p[0] + (p[0] - l[0]) * w + s[0], p[1] + (p[1] - l[1]) * w + s[1], p[2] + (p[2] - l[2]) * w + s[2]], fov: (b.cam.fov ?? 40) + 5 * f * k * Math.exp(-u * 2.5) }, cine: { ...b.cine!, ouverture: 0.0004 + 0.003 * fl, flou: 0.004 + 0.016 * f * fl, focus: (b.cine!.focus ?? 3) * (1 + 0.4 * fl) } };
}
const CRI1 = (c: C): EtatA => { const x = e(c), k = lisse(k01(c.T, x.insp1, x.cri1)), r = lisse(k01(c.T, x.cri1 + 1.25, x.cri1 + 1.9)); return gong(c, x.cri1, 0.85, 1.2, v(m3([0.2, 1.85, mel(9.9, 9.2, k)], [0.4, 1.9, 8.4], r), [0.1, 1.45, 1.3], 45, 0.5, 0.5, { flou: 0.02 })); };
const T_: Record<Plan, [string, (c: C) => EtatA]> = {
  seuil: ["Gaston au milieu de la rue, grand sourire timide, bébé lion sur l'épaule ; derrière, tous les passants figés, les cheveux plaqués en arrière", (c) => v(m3([0.35, 1.55, 8.0], [0.2, 1.6, 6.3], lisse(c.p)), [0.12, 1.45, 0], 43, 0.5, 0.52, { flou: 0.02 })],
  epaule: ["le bébé lion, tout calme, sur son épaule, tourne la tête vers nous", (c) => { const l = lionP([0, 0, 0], 0.06, EG, 1.62); return v([l[0] - 0.1, l[1] + 0.12, l[2] + mel(3.9, 3.5, c.p)], [l[0] - 0.36, l[1] - 0.02, l[2]], 38, 0.5, 0.5, { flou: 0.12 }); }],
  gens: ["les passants, figés, les cheveux à l'horizontale", (c) => v(m3([-0.25, 2.0, 2.9], [0.15, 2.0, 2.3], c.p), [0, 2.05, -5.4], 45, 0.5, 0.5, { flou: 0.02 })],
  disnon: ["il fait un pas vers nous, il ouvre la bouche ; le bébé lion se bouche déjà les oreilles", (c) => v(m3([0.25, 1.8, 6.2], [0.22, 1.85, 5.2], pose(c, 0.7)), [0.12, 1.32, 0.1], 44, 0.5, 0.5, { flou: 0.05 })],
  question: ["« Petit rugissement ? » il penche la tête, tout poli", (c) => { const k = pose(c, 0.6), s: V3 = [GQ[0] + 0.22, 1.34, GQ[2] + 0.05]; return v([s[0] + mel(2.9, 2.6, k), 1.9, s[2] + mel(4.1, 3.7, k)], s, 45, 0.5, 0.5, { flou: 0.1 }); }],
  facteur: ["« Oh, il est trop gentil ! Vas-y ! »", (c) => v(m3([-1.0, 1.95, 6.7], [-0.9, 1.95, 6.3], lisse(c.p)), [FQ[0] - 0.06, 1.38, FQ[2]], 45, 0.5, 0.5, { flou: 0.06 })],
  signal: ["le bébé lion se bouche les oreilles : c'est le signal", (c) => { const l = lionP(GQ, RYGQ, EG, 1.66), k = pose(c, 0.4); return v([l[0] + mel(2.0, 1.7, k), l[1] + 0.05, l[2] + mel(2.6, 2.2, k)], [l[0] - 0.12, l[1], l[2]], 34, 0.5, 0.48, { flou: 0.2 }); }],
  cri1: ["il inspire… silence… RRRAAAAH ! la casquette, les lettres, le vélo, tout part ; le facteur reste debout, les cheveux à l'horizontale", (c) => CRI1(c)],
  gueule: ["en plein cri : la bouche grande ouverte, la barbe qui part en arrière, le bébé lion les oreilles bouchées", (c) => { const s: V3 = [GQ[0] + 0.34, 2.0, GQ[2] + 0.1]; return dbl(c, v([s[0] + mel(3.0, 2.5, c.p), s[1] - 0.05, s[2] + mel(3.1, 2.6, c.p)], s, 40, 0.5, 0.49, { flou: 0.05 }), 0.035); }],
  apres: ["silence. Le facteur, debout, les cheveux à l'horizontale. Gaston se racle la gorge", (c) => CRI1(c)],
  boulanger: ["la moustache du boulanger, passée derrière ses oreilles", (c) => v(m3([-0.6, 2.0, 1.7], [-0.45, 2.0, 1.4], c.p), [BOUL[0] - 0.05, 1.35, BOUL[2]], 45, 0.5, 0.5, { flou: 0.08 })],
  chien: ["le chien, tout le poil et la langue en arrière", (c) => v([CHIEN[0] + 1.6, 1.15, CHIEN[2] + 4.0], [CHIEN[0] + 0.2, 0.95, CHIEN[2]], 43, 0.5, 0.52, { flou: 0.05 })],
  arbre: ["l'arbre, coiffé d'un seul côté", (c) => v([0.7, 1.5, mel(6.2, 5.9, c.p)], [ARBV[0] + 1.9, 2.8, ARBV[2]], 50, 0.5, 0.48, { flou: 0 })],
  clocher: ["« C'est lui. » : le clocher, tout penché", (c) => v([-0.3, 2.0, mel(-9.0, -10.0, lisse(c.p))], [2.2, 7.6, -27.5], 47, 0.5, 0.5, { flou: 0 })],
  chauve: ["un chauve : ce sont ses sourcils qui sont partis en arrière", (c) => v(m3([CHAUVE[0] - 0.3, 2.1, CHAUVE[2] + 5.3], [CHAUVE[0] - 0.2, 2.1, CHAUVE[2] + 4.7], c.p), [CHAUVE[0] + 0.0, 1.4, CHAUVE[2]], 43, 0.5, 0.5, { flou: 0.08 })],
  peigne: ["le facteur essaie de se recoiffer : la mèche descend… et repart d'un coup", (c) => dbl(c, v(m3([PEIGNE[0] - 0.25, 2.0, PEIGNE[2] + 5.2], [PEIGNE[0] - 0.25, 2.0, PEIGNE[2] + 4.9], c.p), [PEIGNE[0] - 0.4, 1.62, PEIGNE[2]], 52, 0.5, 0.5, { flou: 0.05 }), 0.03 * Math.exp(-Math.abs(c.T - e(c).boing) / 0.08))],
  bottes: ["ses bottes jaunes : couic, couic", (c) => { const m = suit(JB(e(c)), c.T, EG).p; return v([m[0] + 0.95, 0.38, m[2] + 3.3], [m[0], 0.32, m[2]], 32, 0.5, 0.5, { flou: 0.25 }); }],
  course: ["« on se cache ! » tout le monde court", (c) => dbl(c, v([0.05, 1.8, mel(8.6, 10.2, c.p)], [0, 1.5, 0], 46, 0.5, 0.52, { flou: 0 }), 0.025)],
  vide: ["plus personne. Le silence. Au bout de la rue : couic, couic", (c) => v(m3([0.35, 1.65, 9.6], [0.3, 1.6, 9.1], c.p), [-0.38, 1.6, 0], 47, 0.5, 0.5, { flou: 0 })],
  monsieur: ["un monsieur derrière un arbre sans feuilles : il dépasse des deux côtés", (c) => v(m3([-1.0, 1.7, 7.7], [-1.0, 1.7, 7.2], lisse(c.p)), [ARB[0] + 0.38, 1.5, MONS[2]], 46, 0.5, 0.5, { flou: 0 })],
  tel: ["son téléphone vibre", (c) => v(m3([-0.4, 1.8, 6.3], [-0.45, 1.8, 5.8], pose(c, 0.6)), [ARB[0] + 0.1, 1.42, MONS[2] + 0.3], 45, 0.5, 0.5, { flou: 0.02 })],
  arret: ["les bottes jaunes s'arrêtent, juste à côté de lui", (c) => { const m = suit(JA(e(c)), c.T, EG).p; return v([mel(m[0], 0.2, 0.7) + 0.1, 0.45, 6.2], [mel(m[0], -0.48, 0.62), 0.5, 1.7], 33, 0.5, 0.52, { flou: 0.05 }); }],
  tourne: ["hors champ : « Petit rugissement ? » il tourne la tête, tout doucement", (c) => v([1.35, 2.1, mel(5.6, 4.9, lisse(c.p))], [ARB[0] + 0.12, 1.42, MONS[2]], 46, 0.5, 0.5, { flou: 0.05 })],
  passe: ["une façade tranquille… on voit passer un chapeau, une chaussure, puis le monsieur", (c) => { const x = e(c), u = c.T - x.cri2; return dbl(c, v([4.7, 1.75, 5.6], [-4.0, 2.0, 5.6], 46, 0.5, 0.5, { flou: 0 }), u > 0 ? 0.035 * (u < 1.5 ? 1 : Math.exp(-(u - 1.5) * 6)) : 0); }],
  miroir: ["la nuit, chez Léo : il se coiffe devant le miroir", (c) => v(m3([0.55, 1.95, 4.5], [0.4, 1.95, 4.0], lisse(c.p)), [-1.35, 1.35, -1.6], 45, 0.5, 0.5, { flou: 0.02 })],
  raie: ["une raie parfaite, tracée à la règle", (c) => v(m3([-1.15, 2.2, -3.75], [-1.2, 2.25, -3.45], lisse(c.p)), [LM[0], 1.92, LM[2]], 39, 0.5, 0.52, { flou: 0.08 })],
  casque: ["il met un casque", (c) => dbl(c, v([-1.1, 1.9, -5.3], [LM[0], 1.3, LM[2]], 46, 0.5, 0.5, { flou: 0.04 }), 0.03 * Math.exp(-Math.abs(c.T - e(c).casque) / 0.06))],
  armoire: ["il s'enferme dans l'armoire", (c) => dbl(c, v(m3([1.35, 1.7, 4.6], [1.45, 1.7, 4.9], c.p), [ARMO.x, 1.6, -0.9], 43, 0.5, 0.5, { flou: 0.02 }), 0.035 * Math.exp(-Math.abs(c.T - e(c).ferme - 0.8) / 0.07))],
  dedans: ["enfin tranquille… deux petits yeux brillent entre les manteaux : « Petit rugissement ? »", (c) => v(m3([0.05, 1.7, 6.7], [0.08, 1.75, 6.2], lisse(c.p)), [0.0, 1.35, 0.1], 47, 0.5, 0.5, { flou: 0.02 })],
  non: ["« Non. Non non non. »", (c) => v(m3([0.2, 1.7, 6.3], [0.15, 1.7, 5.9], c.p), [-0.03, 1.35, 0.2], 49, 0.5, 0.5, { flou: 0.04 })],
  larme: ["Gaston baisse la tête, le bébé lion aussi ; une larme énorme chacun", (c) => v(m3([0.2, 1.35, 4.9], [0.25, 1.4, 4.2], lisse(c.p)), m3([GD[0] + 0.06, 1.36, GD[2]], [GD[0] + 0.2, 1.62, GD[2]], lisse(c.p)), 44, 0.5, 0.5, { flou: 0.05 })],
  bon: ["« …Bon. Un tout petit. »", (c) => v(m3([0.35, 1.65, 5.2], [0.25, 1.65, 4.7], lisse(c.p)), [LD[0] + 0.16, 1.3, LD[2]], 45, 0.5, 0.5, { flou: 0.08 })],
  inspire: ["il inspire, longtemps : tout l'air de l'armoire part vers lui", (c) => dbl(c, v(m3([0.05, 1.75, 6.8], [0.2, 1.8, 5.8], lisse(c.p)), m3([0.0, 1.35, 0], [0.12, 1.42, 0], lisse(c.p)), 48, 0.5, 0.5, { flou: 0.02 }), 0.02 * k01(c.T, e(c).insp3 + 0.9, e(c).insp3 + 2.0) * (c.T < e(c).insp3 + 2.1 ? 1 : 0))],
  miaou: ["« Miaou. »", (c) => { const s: V3 = [GD[0] + 0.12, 1.4, GD[2] + 0.1]; return v([s[0] - 0.7, 1.8, s[2] + mel(5.0, 4.6, c.p)], s, 45, 0.5, 0.5, { flou: 0.08 }); }],
  cesttout: ["« C'est tout ? »", (c) => v(m3([0.1, 1.7, 6.5], [0.08, 1.7, 6.2], c.p), [0.0, 1.35, 0.1], 47, 0.5, 0.5, { flou: 0.03 })],
  maison: ["la maison vue de dehors, tranquille… RRRAAAAH ! le toit se soulève, la maison penche, la lune bouge", (c) => { const x = e(c); return gong(c, x.cri3, 0.9, 1.9, v(m3([-0.5, 2.0, 16.5], [-0.4, 2.0, 15.6], lisse(k01(c.T, x.c("maison"), x.cri3))), [0.5, 5.6, -1], 47, 0.5, 0.5, { flou: 0, sat: 1.18 })); }],
  photo: ["la photo de classe : trente élèves et la maîtresse, tous les cheveux à l'horizontale, grand sourire", (c) => v(m3([0.0, 1.9, 5.0], [-0.35, 2.6, 12.6], pose({ t: c.t - 0.35 }, 1.5)), m3([0.05, 1.5, -0.6], [-0.42, 2.75, -1.6], pose({ t: c.t - 0.35 }, 1.5)), 46, 0.5, 0.5, { flou: 0 })],
  photographe: ["le photographe, coiffure parfaite : « C'est quoi, cette coiffure ? »", (c) => v(m3([-0.45, 1.85, 6.3], [-0.42, 1.9, 5.8], lisse(c.p)), [PH[0] + 0.05, 1.42, PH[2]], 46, 0.5, 0.5, { flou: 0.05 })],
  rideau: ["Gaston sort de derrière le rideau : « Petit rugissement ? »", (c) => v(m3([0.15, 1.85, 7.5], [0.2, 1.85, 7.1], lisse(c.p)), [0.2, 1.42, -0.1], 48, 0.5, 0.5, { flou: 0.02 })],
  fin: ["le bébé lion se bouche les oreilles, Gaston inspire… coupe", (c) => v(m3([0.2, 1.85, 7.1], [0.3, 1.9, 6.4], lisse(c.p)), [0.38, mel(1.42, 1.5, c.p), GR[2]], 49, 0.5, 0.5, { flou: 0.03 })],
};
export const PLANS_LIONCEAU: PlanGen[] = DECOUPE.map(([id, s, k, dt]) => ({ ...P(id, T_[id][0], s, k, (c) => T_[id][1](c as C)), dt, vif: true }) as PlanGen);
void RYGD;
