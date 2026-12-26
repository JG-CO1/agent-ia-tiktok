/** « Les pas de mon frère » (regle-pas) — les plans : coupes sur les mots, personnages entiers, un mouvement par plan qui démarre vite et se pose. */
import type { PlanGen } from "../../types";
import type { EtatA } from "../atelier/Scene";
import { N } from "../atelier/temps";
import { P, secousse, viser, type Cam } from "../cam";
import { X11, gens } from "./acteurs";
import { E, STOP11, fen, k01, ligne, lisse, mel, type V3 } from "./histoire";

type O = { flou?: number; texte?: number; focus?: number; vig?: number; chaud?: number; sat?: number; bloom?: number; expo?: number; brume?: [string, number, number] };
function vue(cam: Cam, sujet: V3, o: O = {}): EtatA {
  const q = o.flou ?? 0.05, d = o.focus ?? Math.hypot(cam.pos[0] - sujet[0], cam.pos[1] - sujet[1], cam.pos[2] - sujet[2]);
  return { cam, texte: o.texte, brouillard: o.brume, cine: { focus: d, ouverture: mel(0.0002, 0.0016, q), flou: mel(0.003, 0.0105, q), chaud: o.chaud ?? 0.03, sat: o.sat ?? 1.12, contraste: 1.05, bloom: o.bloom ?? 0.15, seuil: 1.7, vignette: o.vig ?? 0.12, ao: 1.0, expo: o.expo ?? 1.04 } } as EtatA;
}
type C = { t: number; p: number; T: number; d?: number; data?: unknown };
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const PLAGE: [string, number, number] = ["#F4D6CE", 34, 130], VILLE: [string, number, number] = ["#F4E2D0", 30, 90];
const v = (pos: V3, s: V3, fov: number, o: O = {}, sx = 0.5, sy = 0.5): EtatA => vue(viser(pos, s, fov, sx, sy), s, o);
/** Démarre vite puis se pose (jamais un mouvement linéaire). */
const pose = (c: { t: number }, s = 0.6): number => 1 - (1 - Math.min(1, c.t / s)) ** 3;
const e = (c: C) => E(N(c as never));
/** Où est quelqu'un, à cet instant. */
const ou = (c: C, id: string): V3 => gens(N(c as never), c.T).find((a) => a.id === id)?.p ?? [0, 0, 0];

export const PLANS_PAS: PlanGen[] = [
  // 0. LA MER REFUSE D'EFFACER LES PAS DE MON FRÈRE
  P("vague", "au ras du sable : la vague fonce sur nous et se fend autour d'une empreinte géante, puis d'une autre", 0, 0, (c) => { const k = 0.6 * (1 - (1 - c.p) ** 2) + 0.4 * c.p; return v(plus([mel(1.8, 0.06, k), mel(1.35, 0.6, k), mel(8.8, 4.0, k)], secousse(c.T, 0.012)), [mel(0.35, 0, k), mel(0.12, 0.44, k), mel(3.4, -0.8, k)], 60, { texte: 1, flou: 0.03, brume: ["#F0CDC8", 62, 210], bloom: 0.1, sat: 1.3, expo: 0.92 }, 0.5, 0.56); }),
  P("pieds", "deux pieds nus d'enfant s'arrêtent pile devant la première trace", 0, 3, (c) => { const k = pose({ t: c.t + 0.1 }, 0.8); return v(m3([0.95, 0.72, -2.0], [0.42, 0.6, -1.5], k), [0.06, mel(0.2, 0.12, k), 1.9], 32, { texte: 1 - k01(c.T, 1.42, 1.56), flou: 0.12, brume: PLAGE }); }),
  P("haut", "de haut : le chemin de pas coupe la mer en deux, elle est toute petite devant", 0, 7, (c) => { const k = pose({ t: c.t + 0.08 }, 1.1); return v(m3([1.6, 4.4, 9.4], [0.5, 8.6, 11.4], k), m3([0, 0.8, -1.5], [0, 0, -7.0], k), 50, { flou: 0, brume: ["#F4D6CE", 50, 170] }); }),
  // 1. LA RÈGLE N°37
  P("regle", "le panneau de la règle n°37, elle nous l'explique ; derrière, chacun saute entre les traces", 1, 0, (c) => { const k = pose(c, 0.9); return v(m3([-0.5, 1.9, 8.8], [-0.1, 2.15, 8.2], k), [0.16, mel(1.8, 1.92, k), -0.2], 49, { flou: 0.05, brume: VILLE }); }),
  P("marelle", "les gens zigzaguent comme à la marelle, bras écartés, entre les pas des autres", 1, 7, (c) => { const k = lisse(c.p); return v(m3([-1.7, 5.6, 5.4], [1.1, 4.9, 4.9], k), m3([-0.2, 0.8, -3.4], [0.2, 0.9, -3.5], k), 48, { flou: 0.02, brume: VILLE }); }),
  P("orteil", "il pose un orteil dans la trace d'une dame : il éclate en sanglots ; il le retire : plus rien", 1, 15, (c) => { const k = lisse(k01(c.T, e(c).orteil - 0.3, e(c).pleure + 0.2)); return v(m3([1.1, 1.9, 9.2], [0.0, 1.75, 8.6], k), m3([0.4, 1.3, 1.0], [0.24, 1.32, 0.9], k), 55, { flou: 0.06, brume: VILLE }); }),
  // 2. LE FACTEUR ET LE CHAT
  P("chat", "le facteur à quatre pattes, le nez dans les traces d'un chat ; le chat le regarde faire", 2, 0, (c) => { const k = lisse(c.p); return v(m3([2.7, 1.35, 10.0], [2.1, 1.65, 9.3], k), m3([-0.45, 0.8, 2.6], [-0.2, 0.84, 2.6], k), 49, { flou: 0.08, brume: VILLE }); }),
  P("toit", "il est encore sur le toit, à quatre pattes sur le faîte ; le chat nous regarde", 2, 9, (c) => { const k = pose(c, 0.8); return v(m3([2.4, 2.7, 9.6], [1.3, 1.9, 8.0], k), [-0.5, 0.72, 0], 47, { flou: 0.02, brume: ["#E4E6EE", 40, 170] }); }),
  // 3. MON FRÈRE FAIT DU QUARANTE-SEPT
  P("frere", "Ruben, immense, montre sa semelle : 47 ; elle, sept ans, la mesure à deux mains", 3, 0, (c) => { const k = pose(c, 1.0); return v(m3([1.5, 1.2, -13.4], [0.95, 1.7, -13.0], k), [0.52, mel(1.6, 1.98, k), -4.4], 41, { flou: 0.08, brume: PLAGE, chaud: 0.05 }); }),
  P("matins", "tous les matins, la plage : lui à petits pas, elle qui trotte devant", 3, 6, (c) => { const r = ou(c, "ruben"), k = lisse(c.p); return v([r[0] + mel(2.6, 1.5, k), 1.75, r[2] - mel(9.6, 10.0, k)], [r[0] + 0.55, 1.85, r[2]], 46, { flou: 0.04, brume: PLAGE, chaud: 0.05 }); }),
  P("retard", "l'école est encore loin, la cloche sonne ; elle marche à reculons devant lui en agitant les bras", 3, 16, (c) => { const r = ou(c, "ruben"), k = lisse(c.p); return v([r[0] + mel(3.0, 2.4, k), mel(2.5, 3.1, k), r[2] + mel(9.0, 9.4, k)], [r[0] + 0.6, 2.05, r[2] - 1], 46, { flou: 0, brume: ["#F6D8C0", 45, 140], chaud: 0.05 }); }),
  // 4. AVANCE !
  P("avance", "elle tire sa manche à deux mains, de tout son poids ; il se laisse tirer en souriant", 4, 0, (c) => { const r = ou(c, "ruben"), k = pose(c, 0.7), x = ligne(-14.6); return v([x + mel(9.6, 8.9, k), mel(1.3, 1.6, k), r[2] - 0.6], [x, 1.86, r[2] - 0.72], 43, { flou: 0.05, brume: PLAGE, chaud: 0.05 }); }),
  P("lent", "je croyais qu'il était lent : elle soupire, il la regarde", 4, 6, (c) => { const r = ou(c, "ruben"), k = lisse(c.p); return v([r[0] + mel(-0.9, 0.3, k), 1.55, r[2] - mel(9.4, 8.8, k)], [r[0] + 0.5, 1.82, r[2]], 46, { flou: 0.08, brume: PLAGE, chaud: 0.05 }); }),
  // 5. IL EST PARTI, SES PAS SONT RESTÉS
  P("quai", "septembre : sa main contre la vitre, le bus l'emmène", 5, 0, (c) => { const k = lisse(c.p), u = k01(c.T, e(c).depart + 0.3, e(c).depart + 1.6); return v(m3([2.8, 1.8, 8.0], [1.9, 1.9, 8.5], k), [mel(-0.95, -0.7, u), mel(2.12, 1.95, u), -0.9], 47, { flou: 0.03, sat: 1.04, brume: ["#EAD8D2", 40, 150] }); }),
  P("restes", "la plage vide : la mer contourne toujours ses pas ; elle, au bout, toute seule", 5, 7, (c) => { const k = lisse(c.p); return v(m3([-0.55, 1.35, -9.8], [0.35, 2.3, -7.9], k), m3([0, 0.2, -3.6], [0.05, 0.75, 1.6], k), 42, { flou: 0, sat: 1.02, brume: PLAGE }); }),
  // 6. J'AI POSÉ MON PIED DANS LE PREMIER
  P("chaussures", "elle pose ses deux bottes vertes, bien droites, devant la première trace", 6, 0, (c) => { const k = lisse(c.p); return v(m3([1.5, 1.5, -3.6], [0.9, 1.25, -3.0], k), m3([-0.28, 0.98, 2.7], [-0.3, 0.92, 2.6], k), 38, { flou: 0.12, brume: PLAGE }); }),
  P("premier", "son pied descend dans l'empreinte, dix fois trop grande", 6, 5, (c) => { const k = lisse(k01(c.T, e(c).leve6 + 0.2, e(c).contact)); return v(m3([1.35, 1.95, -3.7], [1.05, 1.85, -2.9], k), m3([0.0, 0.98, 2.2], [0.2, 0.9, 1.8], k), 40, { flou: 0.12, brume: PLAGE, bloom: 0.13 }); }),
  // 7. IL ME L'A JAMAIS DIT
  P("sommeil", "la nuit lui tombe dessus en plein jour : elle bâille, la main sur la joue ; la plage tangue", 7, 0, (c) => { const n = k01(c.T, e(c).nuit, e(c).nuit + 0.5), s = Math.sin((c.T - e(c).nuit) * 2.6) * n; return v([mel(-0.1, -0.55, lisse(c.p)) + 0.34 * s, 1.55 + 0.1 * Math.cos((c.T - e(c).nuit) * 1.9) * n, -3.3], [0.16 + 0.12 * s, 1.12, 2.0], 37, { flou: 0.1, brume: n > 0.5 ? ["#22387A", 16, 60] : PLAGE, chaud: mel(0.03, -0.05, n), vig: mel(0.12, 0.2, n) }); }),
  P("entrepot", "ce qu'il avait vécu : cinq heures du matin, les néons, le chariot, les yeux qui se ferment", 7, 4, (c) => { const k = lisse(c.p), s = Math.sin(c.T * 2.4); return v([-1.5 + 0.12 * s, mel(1.6, 1.8, k), mel(9.6, 9.9, k)], [0.1, 3.0, mel(-0.4, 0.4, k)], 50, { flou: 0.02, chaud: -0.05, sat: 0.96, brume: ["#22387A", 24, 70] }, 0.5, 0.5); }),
  P("jamais", "le jour revient ; elle reste là, la main qui retombe", 7, 8, (c) => { const k = lisse(c.p); return v(m3([0.1, 1.5, -3.5], [0.25, 1.46, -3.0], k), [0.16, 1.12, 2.0], 37, { flou: 0.16, brume: PLAGE, bloom: 0.12 }); }),
  // 8. DES PIEDS ÉNORMES, DES PAS MINUSCULES
  P("truc", "elle se penche : quelque chose cloche dans ces traces", 8, 0, (c) => { const k = pose(c, 1.0); return v(m3([-2.5, 1.35, -3.2], [-1.9, 1.5, -3.5], k), m3([0.1, 1.0, 1.8], [0.1, 0.9, 1.5], k), 40, { flou: 0.1, brume: PLAGE }); }),
  P("enormes", "de côté : son petit pied tient dix fois dans l'empreinte", 8, 7, (c) => { const k = pose(c, 1.0); return v(m3([-4.3, 3.7, -2.9], [-3.7, 3.3, -2.5], k), [0.12, mel(0.34, 0.26, k), mel(1.35, 1.2, k)], 42, { flou: 0.04, brume: PLAGE }); }),
  P("minuscules", "la trace suivante est presque collée, et l'autre, et l'autre", 8, 10, (c) => { const k = lisse(k01(c.t, 0, 1.6)); return v(m3([1.5, 4.7, -4.3], [-1.3, 5.6, -4.0], k), m3([0.1, 0.55, 1.0], [0.0, 0.3, 0.35], k), 45, { flou: 0.02, brume: PLAGE }); }),
  // 9. IL TRAÎNAIT PAS
  P("traine", "elle se redresse : elle a compris", 9, 0, (c) => { const k = lisse(c.p); return v(m3([0.75, 1.42, -3.5], [0.5, 1.46, -3.0], k), [0.16, 1.12, 2.0], 37, { flou: 0.16, brume: PLAGE }); }),
  P("effet", "la mer se retire ; à côté des grands pas, les tout petits s'allument un par un jusqu'à l'école, et ils marchent côte à côte, en lumière", 9, 6, (c) => { const x = e(c), k = 0.86 * k01(c.T, x.c("effet") + 0.35, x.c("effet") + 2.9) + 0.14 * c.p, k2 = k01(c.T, x.c("effet") + 0.7, x.c("effet") + 2.7); return v(m3([6.4, 1.9, 6.6], [2.5, 7.0, 13.2], k), m3([0.0, 1.5, 0.9], [0.75, 0.6, -8.0], k2), mel(57, 45, k), { flou: 0, brume: ["#F0C4B8", 60, 200], bloom: 0.24, sat: 1.16, expo: 1.05 }); }),
  // 10. DEVANT L'ÉCOLE
  P("dernier", "devant la porte bleue : deux traces très profondes, pleines de pluie, où la porte se reflète", 10, 0, (c) => { const k = pose(c, 1.6); return v(m3([1.7, 2.6, 9.4], [0.7, 4.6, 7.6], k), m3([0.1, 1.9, -1.2], [0.1, 0.5, 0.45], k), 45, { flou: 0.02 }); }),
  P("restait", "le souvenir : il restait là, sous la pluie, dans ces deux traces", 10, 8, (c) => { const k = pose(c, 0.9); return v(m3([-4.7, 1.5, -2.4], [-4.4, 1.6, -2.6], k), [0.0, 1.95, 1.1], 49, { flou: 0.02, sat: 1.0, brume: ["#D8CCD0", 18, 90] }); }),
  P("ferme", "la petite file au vestiaire sans rien voir ; dehors, il attend que la porte se ferme", 10, 11, (c) => { const k = lisse(c.p); return v(m3([1.0, 1.75, -12.0], [0.5, 1.85, -11.8], k), [mel(-0.2, -0.38, k), 1.6, -4.4], 47, { flou: 0.02 }); }),
  // 11. DES PETITS PAS
  P("matin", "le lendemain, cartable au dos, elle marche à grands pas ; très loin derrière, une immense silhouette", 11, 0, (c) => { const l = ou(c, "lison"), k = lisse(c.p); return v([l[0] - mel(0.2, 0.9, k), 1.6, l[2] - mel(6.4, 7.0, k)], [l[0] - mel(0.1, 0.7, k), 1.5, l[2]], 47, { flou: 0.0, brume: ["#F4D6CE", 45, 150] }); }),
  P("souriant", "dans son dos à elle ; lui, de face, un sac de voyage à la main, qui sourit", 11, 10, (c) => { const r = ou(c, "ruben"), k = lisse(c.p); return v([X11 + mel(1.9, 1.7, k), 2.2, STOP11 - 11.4], [X11 + mel(0.78, 0.72, k), mel(1.75, 1.85, k), r[2]], mel(24, 29, k), { flou: 0.02, brume: ["#F4D6CE", 60, 170] }); }),
  P("petitspas", "elle l'attend ; ils repartent, et c'est elle qui raccourcit ses pas", 11, 15, (c) => { const l = ou(c, "lison"), k = lisse(c.p); return v([X11 + mel(2.9, 1.9, k), 1.8, l[2] - mel(9.6, 9.2, k)], [X11 + 0.5, 1.88, l[2]], 48, { flou: 0.03, brume: PLAGE }); }),
  // 12. ABONNE-TOI
  P("abonne", "le bouton dessiné dans le sable : une vague arrive et en fait le tour", 12, 0, (c) => { const k = pose(c, 1.2); return v(m3([-0.9, 5.9, 7.2], [0, 7.4, 5.6], k), [0, 0, mel(0.5, 0.3, k)], 44, { flou: 0, brume: PLAGE }); }),
  P("demain", "sur le toit, le chat tapote le panneau de la règle n°38 ; le facteur est toujours là", 12, 6, (c) => { const k = pose(c, 0.9); return v(m3([1.4, 1.5, 9.8], [0.3, 1.7, 8.8], k), [-0.22, 1.35, -0.1], 48, { flou: 0.02, brume: ["#E4E6EE", 40, 170] }); }),
  P("question", "côte à côte, la mer s'ouvre ; derrière eux, quatre traces toutes neuves", 12, 9, (c) => { const k = pose(c, 2.4), z = ou(c, "ruben")[2]; return v([mel(1.3, 0.35, k), mel(3.4, 2.45, k), z * 0.5 + mel(10.8, 8.9, k)], [0.04, mel(1.7, 1.78, k), z * 0.5], 49, { flou: 0.02, brume: ["#F6D4C2", 40, 140], bloom: 0.18 }); }),
];
void fen;
