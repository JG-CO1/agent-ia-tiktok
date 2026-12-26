/** « Règle n°36 » (regle-laisse) — les plans : une caméra par morceau de phrase, à hauteur de table ; les couleurs baissent quand on l'aide, elles reviennent quand on lui demande. */
import type { PlanGen } from "../../types";
import type { EtatA } from "../atelier/Scene";
import { P, viser, type Cam } from "../cam";
import { unDe } from "./acteurs";
import { E, N, PAN, gris, k01, lisse, mel, type V3 } from "./histoire";
import { creux } from "./objets";

type O = { flou?: number; texte?: number; focus?: number; vig?: number; chaud?: number; sat?: number; bloom?: number; expo?: number };
function vue(cam: Cam, sujet: V3, o: O = {}): EtatA { const q = o.flou ?? 0.2, d = o.focus ?? Math.hypot(cam.pos[0] - sujet[0], cam.pos[1] - sujet[1], cam.pos[2] - sujet[2]); return { cam, texte: o.texte, cine: { focus: d, ouverture: mel(0.0002, 0.0016, q), flou: mel(0.003, 0.0105, q), chaud: o.chaud ?? 0.05, sat: o.sat ?? 1.16, contraste: 1.07, bloom: o.bloom ?? 0.14, seuil: 1.9, vignette: o.vig ?? 0.14, ao: 1.0, expo: o.expo ?? 1.04 } } as EtatA; }
const v = (pos: V3, s: V3, fov: number, sx = 0.5, sy = 0.47, o: O = {}): EtatA => vue(viser(pos, s, fov, sx, sy), s, o);
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
type C = { t: number; p: number; T: number; d: number; data: unknown };
const pose = (c: C, s = 0.6): number => 1 - (1 - Math.min(1, c.t / s)) ** 3;
/** La cuisine d'aujourd'hui : elle perd ses couleurs avec mamie. */
const cui = (c: C, o: O = {}): O => { const g = gris(N(c), c.T); return { chaud: mel(0.07, -0.02, g), sat: mel(1.18, 0.96, g), vig: mel(0.16, 0.24, g), bloom: 0.15, expo: mel(1.06, 0.98, g), ...o }; };
const RUE: O = { chaud: 0.05, sat: 1.18, vig: 0.13 }, OR: O = { chaud: 0.15, sat: 1.18, vig: 0.22, bloom: 0.2, expo: 1.07 }, GAR: O = { chaud: 0.06, sat: 1.18, vig: 0.16, expo: 1.06 };

export const PLANS_LAISSE: PlanGen[] = [
  // ------ l'accroche
  P("tasse", "La tasse traverse la cuisine, portée par rien", 0, 0, (c) => { const k = lisse(Math.min(1, c.p * 1.08)); return v(m3([0.62, 1.78, 2.4], [0.05, 2.05, 5.5], k), m3([0.86, 1.62, -0.5], [0.0, 1.72, -0.9], k), 46, 0.5, mel(0.5, 0.5, k), cui(c, { texte: 1, flou: mel(0.4, 0.2, k) })); }),
  P("cuillere", "La cuillère tourne toute seule", 0, 5, (c) => v(m3([-1.5, 2.3, 3.7], [-1.1, 2.2, 3.4], lisse(c.p)), [-0.3, 1.74, -0.75], 45, 0.5, 0.5, cui(c, { texte: 1, flou: 0.35 }))),
  P("compte", "Gabin compte ses doigts", 0, 9, (c) => v(m3([1.9, 2.15, 6.9], [2.0, 2.1, 6.4], lisse(c.p)), [0.98, 1.66, -0.6], 46, 0.5, 0.48, cui(c, { texte: 1 - k01(c.t, 0.15, 0.4) })), { continu: true }),
  // ------ la règle
  P("panneau", "Règle n°36", 1, 0, (c) => { const k = pose(c, 1.1), q = lisse(c.p); return v([mel(-1.5, 0.1, k) + 0.25 * q, mel(1.0, 1.35, k), mel(10.9, 10.2, k) - 0.35 * q], [-0.1, 2.1, 1.5], 46, 0.5, 0.48, RUE); }),
  P("laisse1", "Laisse, je vais le faire", 1, 7, (c) => v(m3([-0.7, 1.55, 9.2], [-0.1, 1.65, 8.6], lisse(c.p)), [0.18, 1.72, 1.4], 45, 0.5, 0.5, { ...RUE, flou: 0.3 })),
  P("laisse2", "Laisse. Laisse.", 1, 16, (c) => { const k = k01(c.T, E(N(c)).l3 - 0.42, E(N(c)).l3 - 0.02); return v([mel(-1.5, 1.5, k), 1.55, mel(8.7, 7.7, k)], [mel(-1.5, 2.05, k), mel(1.72, 1.62, k), mel(1.6, 0.9, k)], 45, 0.5, 0.5, { ...RUE, flou: 0.3 }); }),
  P("tesmains", "Tes mains s'effacent un peu", 1, 22, (c) => v(m3([0.55, 2.0, 6.2], [0.15, 2.05, 5.2], lisse(c.p)), [0, 1.66, 1.7], 42, 0.5, 0.5, { ...RUE, flou: 0.4 })),
  // ------ le petit de six ans
  P("petit", "Il a six ans : on lui met son bonnet", 2, 0, (c) => v(m3([-1.0, 1.7, 10.0], [-1.35, 1.7, 9.4], lisse(c.p)), [-1.7, 1.5, 1.3], 47, 0.5, 0.5, RUE)),
  P("faittout", "On lui ouvre sa compote, on lui porte son cartable", 2, 5, (c) => v(m3([-2.2, 1.85, 9.9], [-1.95, 1.85, 9.3], lisse(c.p)), [-1.7, 1.5, 1.3], 47, 0.5, 0.5, RUE)),
  P("deuxdoigts", "Il lui reste deux doigts", 2, 9, (c) => v(m3([-1.3, 1.05, 6.2], [-1.55, 1.1, 5.6], pose(c, 0.9)), [-1.84, 1.14, 1.75], 42, 0.5, 0.5, { ...RUE, flou: 0.4 })),
  // ------ elle savait tout faire
  P("savait", "Elle savait tout faire", 3, 0, (c) => v(m3([0.7, 1.95, 5.3], [0.35, 2.0, 4.7], lisse(c.p)), [0, 1.9, -1.0], 46, 0.5, 0.5, OR)),
  P("pain", "Le pain", 3, 6, (c) => v(m3([-0.7, 2.35, 4.7], [-0.45, 2.25, 4.3], lisse(c.p)), [0, 1.6, -0.8], 46, 0.5, 0.49, OR)),
  P("rideaux", "Les rideaux", 3, 8, (c) => v(m3([-0.2, 1.75, 3.9], [-0.45, 1.8, 3.6], lisse(c.p)), [-1.4, 2.35, -3.2], 50, 0.5, 0.48, OR)),
  P("velo0", "Réparer un vélo", 3, 10, (c) => v(m3([0.35, 1.55, 8.6], [-0.15, 1.5, 8.0], pose(c, 1.2)), [-0.34, 1.32, 0.5], 45, 0.5, 0.52, OR)),
  // ------ quatre-vingts ans
  P("ans80", "Quatre-vingts ans", 4, 0, (c) => v(m3([0.4, 2.6, 10.0], [0.0, 2.5, 9.3], pose(c, 1.4)), [-0.13, 1.6, -1.2], 48, 0.5, 0.5, cui(c))),
  P("gentil", "Tout le monde a été gentil", 4, 7, (c) => v([0.0, 2.3, 7.9], [0, 1.58, -0.8], 48, 0.5, 0.5, cui(c))),
  P("tante", "Laisse, mamie, je vais le faire", 4, 14, (c) => v(m3([1.0, 2.05, 6.9], [0.55, 2.0, 6.0], lisse(c.p)), [0.38, 1.72, -1.2], 46, 0.5, 0.5, cui(c))),
  P("voisin", "Laisse : la boîte à outils, tout en haut", 4, 20, (c) => { const e = E(N(c)), k = k01(c.T, e.tourneV, e.haut + 0.1); return v(m3([1.2, 2.0, 6.6], [-0.35, 2.7, 6.2], k), m3([0.45, 1.75, -1.4], [0.5, 2.1, -2.2], k), mel(46, 47, k), 0.5, 0.5, cui(c)); }),
  // ------ on l'effaçait
  P("courses", "Les courses", 5, 0, (c) => v(m3([0.75, 1.6, 9.5], [0.45, 1.6, 9.0], lisse(c.p)), [0.3, 1.5, 1.5], 47, 0.5, 0.5, { ...cui(c), vig: 0.16 })),
  P("vaisselle", "La vaisselle", 5, 2, (c) => v(m3([-0.55, 1.8, 6.1], [-0.2, 1.75, 5.7], lisse(c.p)), [0.3, 1.66, -1.1], 46, 0.5, 0.49, cui(c))),
  P("boutons", "Les boutons de son manteau", 5, 4, (c) => v(m3([-0.5, 1.8, 9.3], [-0.1, 1.8, 8.9], lisse(c.p)), [0.14, 1.52, 2.1], 46, 0.5, 0.5, cui(c))),
  P("aidait", "On l'aidait", 5, 9, (c) => v([0.0, 2.0, 10.3], [-0.1, 1.62, 2.1], 48, 0.5, 0.5, cui(c))),
  P("effacait", "On l'effaçait", 5, 11, (c) => v(m3([0, 1.7, 8.9], [0, 1.7, 8.2], lisse(c.p)), [0, 1.5, 2.2], 42, 0.5, 0.5, cui(c, { flou: 0.5, focus: mel(6.5, 5.8, lisse(c.p)) }))),
  // ------ dimanche
  P("dimanche", "Dimanche, elle m'a pris la main", 6, 0, (c) => v(m3([0.7, 2.25, 7.4], [0.9, 2.2, 6.9], lisse(c.p)), [1.04, 1.6, -0.6], 48, 0.5, 0.5, cui(c))),
  P("rien", "J'ai rien senti", 6, 7, (c) => v(m3([0.62, 2.42, 1.75], [0.68, 2.36, 1.6], lisse(c.p)), [0.98, 1.34, -0.42], 44, 0.5, 0.48, cui(c, { flou: 0.3 }))),
  // ------ pardon, merci
  P("pardon", "J'ai dit pardon : ça marche pas", 7, 0, (c) => v(m3([0.2, 1.55, 8.2], [0.35, 1.45, 7.8], lisse(c.p)), [0.95, 1.45, -0.2], 46, 0.5, 0.48, cui(c))),
  P("merci", "Merci : ça marche pas non plus", 7, 6, (c) => v(m3([1.2, 1.6, 7.6], [1.0, 1.5, 7.7], lisse(c.p)), [0.98, 1.45, -0.2], 46, 0.5, 0.48, cui(c))),
  // ------ le vélo
  P("velo", "Le vélo sur la table", 8, 0, (c) => v(m3([0.9, 2.55, 7.4], [0.7, 2.6, 6.7], lisse(c.p)), [0.72, 1.62, -0.9], 46, 0.5, 0.49, cui(c))),
  P("jypas", "Mamie, j'y arrive pas", 8, 9, (c) => v(m3([1.35, 2.6, 6.1], [1.15, 2.6, 5.7], lisse(c.p)), [0.78, 1.66, -1.1], 46, 0.5, 0.49, cui(c))),
  P("montres", "Tu me montres ? Ses yeux se lèvent", 8, 13, (c) => v(m3([0.2, 2.6, 6.2], [0.2, 2.6, 5.6], lisse(c.p)), [0.66, 1.7, -1.1], 45, 0.5, 0.48, cui(c, { flou: 0.3 }))),
  // ------ L'EFFET
  P("undoigt", "Un doigt est revenu", 9, 0, (c) => v(m3([0.15, 2.6, 6.7], [0.05, 2.6, 6.4], lisse(c.p)), [0.44, 1.7, -0.9], 46, 0.5, 0.49, cui(c, { bloom: 0.22 }))),
  P("cambouis", "Plein de cambouis", 9, 4, (c) => { const m = unDe(N(c), "mamie", c.T), h: V3 = m ? creux(m.sq, "d") : [-0.3, 1.7, -0.3], k = lisse(c.p); return v([h[0] + mel(0.1, 0.0, k), h[1] + 0.62, h[2] + mel(3.7, 3.2, k)], [h[0] + 0.3, h[1] + 0.06, h[2]], 40, 0.5, 0.46, cui(c, { flou: 0.35, bloom: 0.2 })); }),
  P("deux", "Puis deux", 9, 7, (c) => v(m3([-0.4, 2.6, 6.6], [-0.25, 2.6, 6.2], lisse(c.p)), [0.42, 1.72, -0.9], 46, 0.5, 0.49, cui(c, { bloom: 0.22 }))),
  P("dix", "Puis dix : la cuisine reprend ses couleurs", 9, 9, (c) => { const e = E(N(c)), k = k01(c.T, e.dix - 0.15, e.dix + 0.95); return v(m3([0.1, 2.6, 6.2], [0.15, 2.45, 8.0], k), m3([0.4, 1.76, -0.9], [0.32, 1.95, -1.2], k), 47, 0.5, mel(0.48, 0.49, k), cui(c, { bloom: 0.22 })); }),
  // ------ pas comme ça
  P("tiens", "Tiens-moi ça", 10, 0, (c) => v(m3([1.1, 2.6, 7.2], [0.9, 2.6, 6.9], lisse(c.p)), [0.4, 1.7, -1.2], 46, 0.5, 0.49, cui(c))),
  P("non", "Non ! Pas comme ça", 10, 2, (c) => v(m3([0.0, 2.6, 7.1], [0.2, 2.6, 6.7], lisse(c.p)), [0.42, 1.7, -1.2], 46, 0.5, 0.49, cui(c))),
  // ------ toute la rue
  P("lendemain", "Le lendemain, bizarrement", 11, 0, (c) => v(m3([0.55, 1.6, 8.7], [0.15, 1.65, 8.2], lisse(c.p)), [-0.45, 1.6, -1.2], 46, 0.5, 0.5, GAR)),
  P("rue", "Toute la rue avait un truc cassé", 11, 3, (c) => { const k = lisse(c.p); return v(m3([-0.8, 1.55, 9.0], [-2.0, 2.3, 10.2], k), m3([0.1, 1.5, 1.0], [0.6, 1.55, -0.6], k), 47, 0.5, 0.52, { ...RUE, flou: 0.12 }); }),
  // ------ l'appel, demain, la question
  P("abonne", "Elle visse le bouton d'un quart de tour", 12, 0, (c) => { const k = pose(c, 1.0); return v(m3([-0.4, 2.5, 9.3], [0.05, 2.5, 8.9], k), [0.08, 1.85, 0.0], 45, 0.5, 0.42, GAR); }),
  P("demain", "Demain, règle n°37", 12, 6, (c) => { const k = pose(c, 0.9), q = lisse(c.p); return v([PAN[0] + mel(0.8, -0.3, k) - 0.2 * q, 1.5, mel(12.2, 11.7, k) - 0.3 * q], [0.33, 2.0, 1.5], 48, 0.5, 0.48, RUE); }),
  P("question", "Et toi, à qui tu pourrais dire : tu me montres ?", 12, 9, (c) => { const k = lisse(c.p); return v(m3([0.75, 3.95, 8.9], [0.1, 3.85, 8.0], k), [0, 1.5, 1.2], 45, 0.5, 0.52, { ...GAR, flou: 0.28 }); }),
];
