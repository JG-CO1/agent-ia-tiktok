/** « Le chat à la cravate » (cravate) — 32 plans, coupes sur les mots, un plan sur trois en gros plan. Cadres 1080×1920 : rien d'important sous 62 % (sous-titres). */
import type { PlanGen } from "../../types";
import type { ReglageCine } from "../../cinema";
import type { EtatA } from "../atelier/Scene";
import type { Donnees } from "../atelier/temps";
import { P, lisse, mel, mel3, secousse, viser, type V3 } from "../cam";
import { borne, k01, pt } from "../fleurs/poses";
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
  P("miroir", "Le chat noue sa cravate au miroir", 0, 0, (c) => { // dès l'image 0 : le miroir, bousculé d'un coup de patte, bascule et se remet droit pendant que la caméra recule ; puis elle revient lentement sur le nœud
    const k = lisse(c.p), z = lisse(c.T / 0.6), b = Math.exp(-c.T / 0.2) * Math.cos(c.T * 10); return v(plus([mel(-0.02, 0.0, k) + 0.04 * b, 1.45 - 0.16 * b, mel(0.5, 0.0, z) + 0.26 * lisse((c.T - 0.7) / 1.5)], secousse(c.T, 0.003)), [-0.1 * b, 1.1 + 0.26 * b, 2.3], mel(47, 48, k), MAISON, { sx: 0.43, sy: 0.475, flou: 0.0022, texte: c.T < 1.32 ? 1 : 1 - lisse((c.T - 1.32) / 0.18) }); }),
  // 1 — il sort, la queue en l'air
  P("sort", "Et il sort", 0, 8, (c) => { const h = tch(c); return v([mel(-1.05, -0.8, lisse(c.p)), mel(0.62, 0.7, lisse(c.p)), mel(4.2, 4.85, lisse(c.p))], [mel(0.14, 0.32, lisse(c.p)), 1.15, h[2] - 0.4], 50, MAISON, { sy: 0.42, flou: 0.0028 }); }),
  // 2 — gros plan : Jade n'en revient pas
  P("jure", "J'te jure", 0, 11, (c) => v([mel(0.12, 0.24, lisse(c.p)), 2.02, mel(1.75, 1.55, lisse(c.p))], tact(c, "jade"), 47, MAISON, { gros: true, sy: 0.4 })),
  // 3 — au refuge, un an plus tôt
  P("refuge", "Au refuge, il y a un an", 1, 0, (c) => v(m3([1.55, 2.1, 4.9], [1.15, 2.05, 4.5], lisse(c.p)), [-0.47, 1.85, -0.3], 50, JOUR, { sy: 0.42, flou: 0.0025 })),
  // 4 — il dort, il mange, il fait rien : trois petites coupes
  P("rien", "Il dort, il mange, il fait rien", 1, 11, (c) => {
    const e = E(D(c));
    if (c.T < e.mange) return v([mel(1.05, 0.95, lisse(c.p)), mel(2.2, 2.1, lisse(c.p)), mel(3.95, 3.75, lisse(c.p))], [0.36, 0.78, 0.2], 42, JOUR, { sy: 0.44, flou: 0.003 });
    if (c.T < e.rien) return v(m3([-1.35, 1.1, 3.5], [-1.2, 1.06, 3.44], lisse((c.T - e.mange) / 0.7)), [1.66, 0.55, 2.35], 42, JOUR, { sy: 0.42, flou: 0.005 });
    const k = lisse((c.T - e.rien) / 1.3); return v([mel(-0.35, -0.42, k), 1.7, mel(5.4, 5.15, k)], [-0.46, 1.42, 0.2], 46, JOUR, { sy: 0.44, flou: 0.0025 });
  }),
  // 5 — six heures pile
  P("pile", "Six heures pile… cravate", 1, 21, (c) => {
    const e = E(D(c));
    if (c.T < e.cravate) { const k = lisse((c.T - e.six + 0.25) / 0.7); return v([mel(0.5, 0.36, k), 1.86, mel(3.95, 3.7, k)], [mel(0.2, 0.18, k), 1.46, 0.3], 45, MAISON, { sy: 0.53, flou: 0.0018 }); }
    const h = tch(c); return v([mel(0.45, 0.35, lisse(c.p)), 1.42, mel(2.75, 2.5, lisse(c.p))], [h[0] + 0.02, h[1] - 0.14, h[2]], 47, MAISON, { gros: true, sy: 0.41, flou: 0.006 });
  }),
  // 6 — la rue du réveillon : il remonte le trottoir, Jade le file
  P("reveillon", "Le soir du réveillon", 2, 0, (c) => { const h = tch(c); return v([h[0] + mel(4.1, 3.2, lisse(c.p)), mel(1.25, 1.05, lisse(c.p)), mel(4.3, 4.55, lisse(c.p))], [h[0] - 0.3, 1.32, 5.05], 52, NEIGE, { sy: 0.41, flou: 0.0024, sx: 0.46 }); }),
  // 7 — derrière le bonhomme de neige
  P("bonhomme", "Alors je l'ai suivi", 2, 9, (c) => v([mel(-0.95, -1.2, lisse(c.p)), 1.7, mel(1.2, 1.6, lisse(c.p))], [-1.9, 1.8, 5.6], 48, NEIGE, { sy: 0.4, flou: 0.003 })),
  // 8 — le feu, le bouton
  P("bouton", "Il appuie sur le bouton", 2, 12, (c) => { const e = E(D(c)), k = k01(c.T, e.leve - 0.2, e.leve + 0.5); return v([1.7, mel(1.45, 1.5, k), mel(-1.3, 1.0, k)], [mel(1.62, 1.7, k), mel(1.9, 1.38, k), 4.5], 50, NEIGE, { sy: mel(0.4, 0.45, k), flou: 0.0018 }); }),
  // 9 — tranquille
  P("tranquille", "Tranquille", 2, 20, (c) => { const h = tch(c); return v([h[0] - 0.5, 0.9, h[2] - mel(2.5, 2.3, lisse(c.p))], [h[0] - 0.06, h[1] - 0.02, h[2]], 46, NEIGE, { sy: 0.45, gros: true, flou: 0.0032 }); }),
  // 10 — la maison de retraite
  P("tilleuls", "À la maison de retraite", 3, 0, (c) => { const k = lisse(borne(c.p * 1.3)); return v(m3([1.9, 1.2, -1.2], [0.5, 1.6, 1.6], k), m3([-1.0, 1.7, -7.5], [0.0, 3.2, -9.4], k), 56, NEIGE, { sy: mel(0.42, 0.365, k), flou: 0.0016, focus: 9 }); }),
  // 11 — « Bonsoir, monsieur Patate. »
  P("accueil", "Bonsoir, monsieur Patate", 3, 7, (c) => v(m3([0.75, 0.92, 5.3], [0.6, 0.98, 4.95], lisse(c.p)), [-0.12, 1.7, -0.6], 52, MAISON, { sy: 0.37, flou: 0.0022 })),
  // 12 — le couloir
  P("couloir", "Chambre douze", 4, 0, (c) => { const h = tch(c); return v([h[0] + mel(3.2, 2.7, lisse(c.p)), 0.82, 4.95], [h[0], h[1] + 0.12, 5.28], 50, MAISON, { sy: 0.44, flou: 0.003 }); }),
  // 13 — le vieux monsieur tout seul
  P("seul", "Tout seul devant un jeu d'échecs", 4, 2, (c) => v(m3([1.95, 2.55, 3.1], [1.25, 2.25, 2.2], lisse(c.p)), m3([-0.6, 1.6, -0.9], [-0.86, 1.72, -0.9], lisse(c.p)), 50, TENDRE, { sy: 0.45, flou: 0.0025 })),
  // 14 — mon chat s'assoit en face
  P("assoit", "Mon chat s'assoit en face", 4, 12, (c) => v(m3([-0.2, 2.0, 6.3], [-0.2, 2.05, 5.7], lisse(c.p)), [-0.2, 1.7, -0.8], 55, TENDRE, { sy: 0.42, flou: 0.0014 })),
  // 15 — très gros plan : la patte avance un pion
  P("joue", "Et il joue", 4, 19, (c) => { const b = cas(PION.i1, PION.j); return v([mel(-0.62, -0.55, lisse(c.p)), mel(1.86, 1.78, lisse(c.p)), mel(0.68, 0.52, lisse(c.p))], [b[0] + 0.03, b[1] + 0.1, b[2]], 44, TENDRE, { gros: true, sx: 0.46, sy: 0.42, flou: 0.0055 }); }),
  // 16 — gros plan : « T'es en retard, Marcel. »
  P("retard", "T'es en retard, Marcel", 5, 0, (c) => v(m3([1.02, 2.15, 0.42], [0.88, 2.15, 0.34], lisse(c.p)), tact(c, "albert"), 42, TENDRE, { gros: true, sy: 0.4 })),
  // 17 — « Marcel ?! »
  P("quoi", "Marcel ?!", 5, 4, (c) => { const e = E(D(c)), k = k01(c.T, e.c("quoi") + 0.65, e.c("quoi") + 0.85); return v(plus([mel(0.75, 0.85, lisse(c.p)), 2.0, mel(mel(1.75, 1.6, lisse(c.p)), 2.0, k)], secousse(c.T, 0.008 * k)), tact(c, "jade"), 46, MAISON, { sy: 0.4, flou: 0.004 }); }),
  // 18 — la dame montre la photo des deux amis
  P("dame", "C'était son meilleur ami", 6, 0, (c) => v(m3([1.02, 1.98, -0.1], [1.1, 1.94, 0.2], lisse(c.p)), [1.24, 1.75, 4.8], 49, TENDRE, { sy: 0.42, flou: 0.0026 })),
  // 19 — EFFET : cinquante ans, l'échiquier jusqu'à l'horizon
  P("cinquante", "Tous les soirs, pendant cinquante ans", 6, 5, (c) => { const k = lisse(c.p), a = mel(-0.34, 0.3, k), r = mel(8.0, 7.3, k); return v([Math.sin(a) * r, mel(3.3, 2.2, k), -0.4 + Math.cos(a) * r], [0, 1.72, -0.5], 54, JOUR, { sy: 0.44, flou: 0.0009, focus: r }); }),
  // 20 — la chaise vide
  P("parti", "Il est parti l'année dernière", 6, 15, (c) => v(m3([0.2, 2.2, 7.7], [0.0, 2.25, 8.2], lisse(c.p)), [0.16, 1.7, -0.6], 50, FROID, { sy: 0.43, flou: 0.0013 })),
  // 21 — il avait un chat : de la cravate de Marcel au chaton sous la chaise, puis ses yeux
  P("chaton", "Il avait un chat", 7, 0, (c) => {
    const e = E(D(c));
    if (c.T < e.yeux) { const k = lisse((c.T - e.descend + 0.25) / 0.95), h = tch(c); return v(m3([-0.1, 1.98, 2.3], [1.0, 0.98, 1.62], k), m3([0.88, 1.92, -0.7], [h[0] + 0.03, 0.62, h[2]], k), mel(48, 45, k), PASSE, { sy: mel(0.42, 0.33, k), flou: 0.0035 }); }
    const k = lisse((c.T - e.yeux) / 1.4), h = tch(c); return v([h[0] + 0.45, mel(0.7, 0.72, k), h[2] + mel(1.58, 1.42, k)], [h[0] + 0.04, h[1] + 0.02, h[2]], 40, PASSE, { gros: true, sy: 0.42, flou: 0.007 });
  }),
  // 22 — Patate, aujourd'hui, regarde sa cravate, puis relève les yeux
  P("patate", "Patate", 8, 0, (c) => { const h = tch(c); return v([mel(0.0, 0.08, lisse(c.p)), 2.02, mel(1.5, 1.28, lisse(c.p))], [h[0] + 0.07, h[1] - 0.02, h[2]], 42, TENDRE, { gros: true, sy: 0.41 }); }),
  // 23 — toute sa vie : la même cravate, devant le même miroir
  P("vu", "Il l'a vu mettre sa cravate", 8, 4, (c) => v([-0.36, 1.98, mel(-1.85, -1.62, lisse(c.p))], [-0.41, 1.9, 2.4], 53, PASSE, { sy: 0.4, flou: 0.002, focus: 3.2 })),
  // 24 — il attend devant la porte
  P("revenu", "Quand Marcel n'est plus revenu", 8, 15, (c) => v(m3([0.5, 1.05, 5.05], [0.4, 1.1, 4.8], lisse(c.p)), [0.04, 0.98, 2.4], 46, FROID, { sy: 0.42, flou: 0.0026 })),
  // 25 — le tiroir, la cravate, la petite patte
  P("tiroir", "Lui, il a continué", 8, 21, (c) => { const h = tch(c); return v([mel(-4.65, -4.45, lisse(c.p)), mel(1.68, 1.54, lisse(c.p)), mel(2.25, 2.05, lisse(c.p))], [h[0] - 0.12, h[1] - 0.1, h[2]], 46, { ...PASSE, bloom: 0.12, seuil: 1.6, expo: 1.12 }, { sy: 0.41, flou: 0.005, gros: true }); }),
  // 26 — elle prend une chaise
  P("chaise", "J'ai pris une chaise", 9, 0, (c) => { return v(m3([1.5, 2.75, 5.2], [1.2, 2.6, 4.7], lisse(c.p)), [-0.32, 1.7, -1.1], 54, MAISON, { sy: 0.43, flou: 0.0014 }); }),
  // 27 — « Tu joues, toi ? »
  P("joues", "Tu joues, toi ?", 9, 8, (c) => v(m3([1.0, 2.25, -2.75], [0.86, 2.25, -2.65], lisse(c.p)), tact(c, "albert"), 47, TENDRE, { sx: 0.48, sy: 0.4, flou: 0.0035 })),
  // 28 — maintenant on y va à deux
  P("deux", "Maintenant on y va à deux", 10, 0, (c) => { const h = tch(c); return v([h[0] + mel(4.2, 3.8, lisse(c.p)), 1.2, mel(3.7, 3.95, lisse(c.p))], [h[0] + 0.05, 1.42, 4.86], 50, NEIGE, { sy: 0.4, flou: 0.0024 }); }),
  // 29 — moi, je perds tout le temps
  P("perds", "Moi, je perds tout le temps", 10, 6, (c) => v(m3([-0.02, 2.25, 1.6], [-0.06, 2.2, 1.35], lisse(c.p)), [-0.2, 1.78, -1.7], 50, MAISON, { sx: 0.4, sy: 0.43, flou: 0.0024 })),
  // 30 — et lui, il laisse gagner Albert
  P("laisse", "Patate le laisse gagner", 10, 10, (c) => { const e = E(D(c)); if (c.T < e.gagne - 0.04) return v(m3([-0.95, 2.12, 1.35], [-0.85, 2.1, 1.2], lisse(c.p)), [0.72, 1.72, -0.75], 46, MAISON, { sy: 0.42, flou: 0.003 }); const k = lisse((c.T - e.gagne) / 1.2); return v(m3([-0.35, 3.8, 5.1], [-0.28, 4.0, 5.6], k), [-0.22, 1.75, -1.2], 55, MAISON, { sy: 0.46, flou: 0.0012 }); }),
  // 31 — la question : il nous regarde
  P("question", "Et toi, ton animal ?", 11, 0, (c) => { const h = tch(c), k = lisse(c.p); return v([mel(0.5, 0.52, k), mel(2.1, 2.06, k), mel(2.0, 1.66, k)], [h[0] + 0.1, h[1], h[2]], 43, TENDRE, { sy: 0.42, gros: true, flou: 0.0055 }); }),
];
