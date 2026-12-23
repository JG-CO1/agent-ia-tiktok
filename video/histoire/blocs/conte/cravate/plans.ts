/** « Le chat à la cravate » (cravate) — 32 plans, coupes sur les mots, un plan sur trois en gros plan. Cadres 1080×1920 : rien d'important sous 62 % (sous-titres). */
import type { PlanGen } from "../../types";
import type { ReglageCine } from "../../cinema";
import type { EtatA } from "../atelier/Scene";
import type { Donnees } from "../atelier/temps";
import { P, lisse, mel, mel3, secousse, viser, type V3 } from "../cam";
import { k01, pt } from "../fleurs/poses";
import { acteurs } from "./acteurs";
import { monde } from "./chat";
import { E, PION, cas } from "./histoire";
import { patate } from "./patate";

const D = (c: { data: unknown }) => c.data as Donnees;
type Et = Partial<ReglageCine>;
const MAISON: Et = { chaud: 0.05, sat: 1.14, contraste: 1.06, bloom: 0.13, seuil: 1.6, vignette: 0.28, expo: 1.2, lumieres: [1.04, 1, 0.94], ombres: [0.97, 0.95, 1.08] };
const JOUR: Et = { chaud: 0.03, sat: 1.1, contraste: 1.05, bloom: 0.12, seuil: 1.6, vignette: 0.22, expo: 1.1 };
const NEIGE: Et = { chaud: 0.02, sat: 1.14, contraste: 1.07, bloom: 0.15, seuil: 1.5, vignette: 0.3, expo: 1.26, lumieres: [1.05, 1, 0.94], ombres: [0.88, 0.94, 1.16] };
const TENDRE: Et = { chaud: 0.06, sat: 1.12, contraste: 1.05, bloom: 0.14, seuil: 1.5, vignette: 0.32, expo: 1.22, lumieres: [1.05, 1, 0.92], ombres: [0.96, 0.94, 1.08] };
const PASSE: Et = { chaud: 0.12, sat: 1.04, contraste: 1.03, bloom: 0.2, seuil: 1.25, vignette: 0.36, expo: 1.2, lumieres: [1.08, 1.01, 0.88], ombres: [1.06, 0.98, 0.9] };
const FROID: Et = { chaud: -0.05, sat: 0.98, contraste: 1.05, bloom: 0.12, seuil: 1.5, vignette: 0.38, expo: 1.24, lumieres: [0.98, 1, 1.05], ombres: [0.88, 0.95, 1.16] };
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
type O = { sx?: number; sy?: number; gros?: boolean; flou?: number; texte?: number; focus?: number };
/** Plan : caméra en `pos`, sujet net en `s`, placé à (sx, sy) de l'écran ; `gros` = arrière-plan très flou. */
const v = (pos: V3, s: V3, fov: number, et: Et, o: O = {}): EtatA => ({ cam: viser(pos, s, fov, o.sx ?? 0.5, o.sy ?? 0.42), texte: o.texte ?? 0, cine: { focus: o.focus ?? dist(pos, s), ouverture: o.gros ? 0.0009 : 0.0004, flou: o.flou ?? (o.gros ? 0.009 : 0.004), ...et } });
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const m3 = (a: V3, b: V3, k: number) => mel3(a, b, k);
/** Milieu du visage du chat (i-ème de la liste), suivi sans à-coups. */
const tch = (c: { data: unknown; T: number }, i = 0): V3 => { const q = patate(D(c), c.T)[i]; return q ? monde(q.p, q.ry, q.e, [q.q.tete[0], q.q.tete[1], q.q.tete[2] + 0.2]) : [0, 1, 0]; };
const tact = (c: { data: unknown; T: number }, id: string): V3 => { const a = acteurs(D(c), c.T).find((x) => x.id === id); return a ? pt(a.sq.tete, [0, 0.4, 0.2]) : [0, 2, 0]; };

export const PLANS_CRAVATE: PlanGen[] = [
  // 0 — l'objectif EST le miroir : le chat, debout, serre son nœud ; derrière lui, la tête de Jade
  P("miroir", "Le chat noue sa cravate au miroir", 0, 0, (c) => { const k = lisse(c.p); return v(plus([mel(-0.02, 0.0, k), 1.42, mel(0.1, 0.32, k)], secousse(c.T, 0.003)), [-0.13, 1.08, 2.3], 46, MAISON, { sx: 0.44, sy: 0.475, flou: 0.0022, texte: c.T < 1.32 ? 1 : 1 - lisse((c.T - 1.32) / 0.18) }); }),
  // 1 — il sort, la queue en l'air
  P("sort", "Et il sort", 0, 8, (c) => { const h = tch(c); return v([mel(-1.05, -0.8, c.p), mel(0.62, 0.7, c.p), mel(3.9, 4.35, c.p)], [mel(0.12, 0.2, c.p), 1.25, h[2] - 0.4], 50, MAISON, { sy: 0.46, flou: 0.0028 }); }),
  // 2 — gros plan : Jade n'en revient pas
  P("jure", "J'te jure", 0, 11, (c) => v([mel(0.12, 0.24, lisse(c.p)), 2.02, mel(1.55, 1.3, lisse(c.p))], tact(c, "jade"), 42, MAISON, { gros: true, sy: 0.4 })),
  // 3 — au refuge, un an plus tôt
  P("refuge", "Au refuge, il y a un an", 1, 0, (c) => v(m3([1.5, 2.15, 4.35], [0.75, 2.05, 3.5], lisse(c.p)), m3([-0.35, 1.85, -0.3], [-0.2, 1.9, -0.3], c.p), 48, JOUR, { sy: 0.42, flou: 0.0025 })),
  // 4 — il dort, il mange, il fait rien : trois petites coupes
  P("rien", "Il dort, il mange, il fait rien", 1, 11, (c) => {
    const e = E(D(c));
    if (c.T < e.mange) return v([mel(1.6, 1.45, c.p), 1.3, 2.75], [0.32, 0.86, 0.45], 42, JOUR, { sy: 0.45, flou: 0.005 });
    if (c.T < e.rien) return v([0.1, 0.5, 3.5], [1.62, 0.5, 2.3], 46, JOUR, { sy: 0.44, flou: 0.006 });
    const k = lisse((c.T - e.rien) / 1.3); return v([mel(-0.1, -0.2, k), 1.65, mel(4.3, 4.0, k)], [-0.45, 1.45, 0.2], 45, JOUR, { sy: 0.44, flou: 0.0025 });
  }),
  // 5 — six heures pile
  P("pile", "Six heures pile… cravate", 1, 21, (c) => {
    const e = E(D(c));
    if (c.T < e.cravate) { const k = lisse((c.T - e.six + 0.25) / 0.7); return v([mel(0.6, 0.42, k), mel(2.0, 1.95, k), mel(3.7, 3.3, k)], [mel(0.3, 0.22, k), mel(2.45, 2.3, k), -0.4], 47, MAISON, { sy: 0.44, flou: 0.0022 }); }
    const h = tch(c); return v([mel(0.45, 0.35, c.p), 1.42, mel(2.2, 1.95, c.p)], [h[0] + 0.06, h[1] - 0.12, h[2]], 47, MAISON, { gros: true, sy: 0.41, flou: 0.006 });
  }),
  // 6 — la rue du réveillon : il remonte le trottoir, Jade le file
  P("reveillon", "Le soir du réveillon", 2, 0, (c) => { const h = tch(c); return v([h[0] + mel(4.1, 3.2, lisse(c.p)), mel(1.25, 1.05, c.p), mel(3.5, 4.1, lisse(c.p))], [h[0] - 0.3, 1.32, 5.0], 52, NEIGE, { sy: 0.47, flou: 0.0024, sx: 0.46 }); }),
  // 7 — derrière le bonhomme de neige
  P("bonhomme", "Alors je l'ai suivi", 2, 9, (c) => v([mel(-0.85, -1.05, lisse(c.p)), 1.75, mel(1.55, 1.95, lisse(c.p))], [-1.3, 1.95, 5.6], 48, NEIGE, { sy: 0.4, flou: 0.003 })),
  // 8 — le feu, le bouton
  P("bouton", "Il appuie sur le bouton", 2, 12, (c) => { const e = E(D(c)), k = k01(c.T, e.leve - 0.1, e.leve + 0.5); return v([mel(1.5, 1.72, lisse(c.p)), mel(1.25, 1.5, k), mel(0.55, 1.35, lisse(c.p))], [mel(0.95, 1.25, k), mel(1.18, 1.32, k), 4.6], 50, NEIGE, { sx: 0.46, sy: mel(0.46, 0.45, k), flou: 0.0018 }); }),
  // 9 — tranquille
  P("tranquille", "Tranquille", 2, 20, (c) => { const h = tch(c); return v([h[0] - 0.75, 0.55, h[2] - mel(2.3, 2.1, c.p)], [h[0] - 0.06, h[1] - 0.02, h[2]], 46, NEIGE, { sy: 0.44, gros: true, flou: 0.005 }); }),
  // 10 — la maison de retraite
  P("tilleuls", "À la maison de retraite", 3, 0, (c) => v(m3([1.7, 1.15, -1.6], [0.9, 1.5, 0.2], lisse(c.p)), m3([-0.9, 1.7, -7.5], [0.0, 3.35, -9.4], lisse(c.p * 1.15)), mel(56, 58, c.p), NEIGE, { sy: 0.45, flou: 0.0018, focus: 8 })),
  // 11 — « Bonsoir, monsieur Patate. »
  P("accueil", "Bonsoir, monsieur Patate", 3, 7, (c) => v(m3([0.62, 1.5, 4.15], [0.42, 1.55, 3.65], lisse(c.p)), [0.28, 1.72, -0.6], 50, MAISON, { sy: 0.42, flou: 0.0024 })),
  // 12 — le couloir
  P("couloir", "Chambre douze", 4, 0, (c) => { const h = tch(c); return v([h[0] + mel(2.7, 2.3, c.p), 0.8, 5.5], [h[0], h[1] + 0.12, 5.1], 50, MAISON, { sy: 0.47, flou: 0.0035 }); }),
  // 13 — le vieux monsieur tout seul
  P("seul", "Tout seul devant un jeu d'échecs", 4, 2, (c) => v(m3([1.95, 2.55, 3.0], [1.15, 2.2, 1.95], lisse(c.p)), m3([-0.55, 1.6, -0.9], [-0.75, 1.75, -0.9], c.p), 50, TENDRE, { sy: 0.45, flou: 0.0025 })),
  // 14 — mon chat s'assoit en face
  P("assoit", "Mon chat s'assoit en face", 4, 12, (c) => v(m3([-0.35, 1.9, 3.25], [-0.15, 2.0, 2.85], lisse(c.p)), [-0.12, 1.65, -0.75], 54, TENDRE, { sy: 0.45, flou: 0.0018 })),
  // 15 — très gros plan : la patte avance un pion
  P("joue", "Et il joue", 4, 19, (c) => { const b = cas(PION.i1, PION.j); return v([mel(-0.62, -0.55, c.p), mel(1.78, 1.7, lisse(c.p)), mel(0.62, 0.46, lisse(c.p))], [b[0] + 0.16, b[1] + 0.16, b[2]], 44, TENDRE, { gros: true, sy: 0.43, flou: 0.0055 }); }),
  // 16 — gros plan : « T'es en retard, Marcel. »
  P("retard", "T'es en retard, Marcel", 5, 0, (c) => v(m3([-0.05, 2.15, 1.0], [-0.22, 2.15, 0.72], lisse(c.p)), tact(c, "albert"), 42, TENDRE, { gros: true, sy: 0.4 })),
  // 17 — « Marcel ?! »
  P("quoi", "Marcel ?!", 5, 4, (c) => { const e = E(D(c)), k = k01(c.T, e.c("quoi") + 0.65, e.c("quoi") + 0.85); return v(plus([mel(0.75, 0.85, c.p), 2.0, mel(mel(1.75, 1.6, c.p), 2.0, k)], secousse(c.T, 0.008 * k)), tact(c, "jade"), 46, MAISON, { sy: 0.4, flou: 0.004 }); }),
  // 18 — la dame montre la photo des deux amis
  P("dame", "C'était son meilleur ami", 6, 0, (c) => v(m3([0.62, 1.95, 1.75], [0.72, 1.85, 2.1], lisse(c.p)), [0.88, 1.75, 4.8], 50, TENDRE, { sy: 0.42, flou: 0.003 })),
  // 19 — EFFET : cinquante ans, l'échiquier jusqu'à l'horizon
  P("cinquante", "Tous les soirs, pendant cinquante ans", 6, 5, (c) => { const k = lisse(c.p), a = mel(-0.42, 0.42, k), r = mel(5.4, 4.7, k); return v([Math.sin(a) * r, mel(3.0, 2.05, k), -0.4 + Math.cos(a) * r], [0, 1.72, -0.5], 54, JOUR, { sy: 0.47, flou: 0.0012, focus: r }); }),
  // 20 — la chaise vide
  P("parti", "Il est parti l'année dernière", 6, 15, (c) => v(m3([0.55, 2.05, 3.9], [0.05, 2.1, 4.9], lisse(c.p)), m3([0.35, 1.6, -0.6], [0.0, 1.75, -0.6], lisse(c.p)), 50, FROID, { sy: 0.45, flou: 0.0018 })),
  // 21 — il avait un chat : de la cravate de Marcel au chaton sous la chaise, puis ses yeux
  P("chaton", "Il avait un chat", 7, 0, (c) => {
    const e = E(D(c));
    if (c.T < e.yeux) { const k = lisse((c.T - e.descend + 0.25) / 0.95), h = tch(c); return v(m3([0.05, 1.95, 1.75], [0.95, 0.72, 1.55], k), m3([0.85, 1.95, -0.7], [h[0] + 0.03, 0.62, h[2]], k), mel(48, 46, k), PASSE, { sy: 0.42, flou: 0.0035 }); }
    const k = lisse((c.T - e.yeux) / 1.4), h = tch(c); return v([h[0] + 0.42, mel(0.7, 0.72, k), h[2] + mel(1.15, 0.98, k)], [h[0], h[1] + 0.02, h[2]], 40, PASSE, { gros: true, sy: 0.42, flou: 0.007 });
  }),
  // 22 — Patate, aujourd'hui, regarde sa cravate, puis relève les yeux
  P("patate", "Patate", 8, 0, (c) => { const h = tch(c); return v([mel(0.12, 0.2, lisse(c.p)), 2.02, mel(1.05, 0.85, lisse(c.p))], [h[0], h[1] - 0.02, h[2]], 42, TENDRE, { gros: true, sy: 0.41 }); }),
  // 23 — toute sa vie : la même cravate, devant le même miroir
  P("vu", "Il l'a vu mettre sa cravate", 8, 4, (c) => v([mel(-0.3, -0.38, lisse(c.p)), 2.05, mel(0.16, 0.34, lisse(c.p))], [-0.4, 1.86, 1.9], 62, PASSE, { sy: 0.42, flou: 0.0024, focus: 1.7 })),
  // 24 — il attend devant la porte
  P("revenu", "Quand Marcel n'est plus revenu", 8, 15, (c) => v(m3([0.5, 1.05, 4.95], [0.4, 1.1, 4.6], lisse(c.p)), [0.15, 0.98, 2.4], 46, FROID, { sy: 0.45, flou: 0.0026 })),
  // 25 — le tiroir, la cravate, la petite patte
  P("tiroir", "Lui, il a continué", 8, 21, (c) => { const h = tch(c); return v([mel(-4.35, -4.15, lisse(c.p)), mel(1.65, 1.5, lisse(c.p)), mel(2.15, 1.95, lisse(c.p))], [h[0] - 0.12, h[1] - 0.1, h[2]], 46, PASSE, { sy: 0.41, flou: 0.005, gros: true }); }),
  // 26 — elle prend une chaise
  P("chaise", "J'ai pris une chaise", 9, 0, (c) => { return v(m3([0.45, 2.35, 3.05], [0.15, 2.25, 2.75], lisse(c.p)), [-0.12, 1.72, -1.2], 53, MAISON, { sy: 0.45, flou: 0.0018 }); }),
  // 27 — « Tu joues, toi ? »
  P("joues", "Tu joues, toi ?", 9, 8, (c) => v(m3([0.62, 2.2, 1.35], [0.5, 2.2, 1.05], lisse(c.p)), [-0.85, 2.1, -1.2], 47, TENDRE, { sy: 0.4, flou: 0.0035 })),
  // 28 — maintenant on y va à deux
  P("deux", "Maintenant on y va à deux", 10, 0, (c) => { const h = tch(c); return v([h[0] + mel(3.3, 2.9, c.p), 1.2, mel(3.6, 3.9, c.p)], [h[0] + 0.05, 1.42, 5.05], 50, NEIGE, { sy: 0.45, flou: 0.0026 }); }),
  // 29 — moi, je perds tout le temps
  P("perds", "Moi, je perds tout le temps", 10, 6, (c) => v(m3([-0.1, 2.25, 1.05], [-0.14, 2.2, 0.75], lisse(c.p)), [-0.2, 1.78, -1.7], 50, MAISON, { sy: 0.41, flou: 0.004 })),
  // 30 — et lui, il laisse gagner Albert
  P("laisse", "Patate le laisse gagner", 10, 10, (c) => { const e = E(D(c)), k = k01(c.T, e.gagne - 0.2, e.gagne + 0.35); return v(m3([-0.5, 2.05, 1.85], [0.1, 2.15, 3.3], k), m3([0.6, 1.72, -0.7], [-0.25, 1.95, -0.9], k), mel(46, 55, k), MAISON, { sy: mel(0.42, 0.46, k), flou: 0.002 }); }),
  // 31 — la question : il nous regarde
  P("question", "Et toi, ton animal ?", 11, 0, (c) => { const h = tch(c), k = lisse(c.p); return v([mel(1.0, 0.98, k), mel(2.1, 2.06, k), mel(1.75, 1.35, k)], [h[0] - 0.02, h[1], h[2]], 43, TENDRE, { sx: 0.52, sy: 0.42, gros: true, flou: 0.0055 }); }),
];
