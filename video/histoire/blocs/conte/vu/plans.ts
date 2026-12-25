/** « Règle n°32 » (regle-vu) — les plans : coupes sur les mots, personnages entiers, un mouvement autour de chaque coupe. */
import type { PlanGen } from "../../types";
import type { EtatA } from "../atelier/Scene";
import { N } from "../atelier/temps";
import { P, secousse, viser, type Cam } from "../cam";
import { teteDe } from "./acteurs";
import { E, HB, t, fen, k01, lisse, mel, type V3 } from "./histoire";
import { PAN33 } from "./lieux";

type O = { flou?: number; texte?: number; focus?: number; vig?: number; chaud?: number; sat?: number; bloom?: number; expo?: number };
function vue(cam: Cam, sujet: V3, o: O = {}): EtatA {
  const q = o.flou ?? 0.2, d = o.focus ?? Math.hypot(cam.pos[0] - sujet[0], cam.pos[1] - sujet[1], cam.pos[2] - sujet[2]);
  return { cam, texte: o.texte, cine: { focus: d, ouverture: mel(0.0002, 0.0016, q), flou: mel(0.003, 0.0105, q), chaud: o.chaud ?? 0.05, sat: o.sat ?? 1.18, contraste: 1.07, bloom: o.bloom ?? 0.14, seuil: 1.9, vignette: o.vig ?? 0.14, ao: 1.0, expo: o.expo ?? 1.04 } };
}
type C = { t: number; p: number; T: number; data?: unknown };
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const v = (pos: V3, s: V3, fov: number, sx = 0.5, sy = 0.44, o: O = {}): EtatA => vue(viser(pos, s, fov, sx, sy), s, o);
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** Démarre vite puis se pose (jamais un mouvement linéaire). */
const pose = (c: { t: number }, s = 0.6): number => 1 - (1 - Math.min(1, c.t / s)) ** 3;
const S = (c: C, id = "samir"): V3 => teteDe(N(c as never), id, c.T) ?? [0, 1.8, 0];
const e = (c: C) => E(N(c as never));
const SOIR: O = { sat: 1.16, chaud: 0.04, vig: 0.2, bloom: 0.2 };
/** LE cadre de « T'as mangé ? » : un seul, pour les trois. */
const HUB = (): EtatA => v([0, HB.y + 0.06, HB.z + 9.3], [0, HB.y, HB.z + 1.6], 57, 0.5, 0.325, { flou: 0.0, vig: 0.1, bloom: 0.12, focus: 8.6 });

export const PLANS_VU: PlanGen[] = [
  // 0. IL CLIGNE PAS
  P("cereales", "un œil énorme à dix centimètres de son nez : la cuillère se fige, le lait goutte ; la caméra plonge", 0, 0, (c) => { const k = pose(c, 0.55), h = S(c); return v(plus(m3([1.0, 3.85, 4.1], [3.7, 1.95, 3.7], k), secousse(c.T, 0.01)), m3([h[0] * 0.5 - 0.1, 1.5, 0.45], [h[0] * 0.5 - 0.12, 1.42, 0.46], k), mel(57, 47, k), 0.5, 0.45, { flou: 0.05, texte: c.T < e(c).c("gauche") ? 1 : 0 }); }),
  P("gauche", "il se décale à gauche, l'œil aussi ; à droite, l'œil aussi", 0, 3, (c) => { const k = lisse(c.p); return v(m3([2.5, 2.2, 5.0], [2.0, 2.1, 5.05], k), m3([-0.02, 1.42, 0.4], [-0.28, 1.42, 0.4], k), 50, 0.5, 0.45, { flou: 0.08, texte: 1 - k01(c.t, 0.25, 0.45) }); }),
  P("regarde", "« il me regarde » : tous les deux se tournent vers nous", 0, 7, (c) => { const k = pose(c, 0.9); return v(m3([0.9, 2.5, 6.0], [0.2, 2.0, 5.2], k), [-0.2, 1.42, 0.45], 47, 0.5, 0.45, { flou: 0.1 }); }),
  // 1. LA RÈGLE
  P("panneau", "le panneau de la règle n°32, une bulle avec un œil dedans, barrée", 1, 0, (c) => { const k = pose(c, 1.2); return v(m3([-4.6, 2.3, 8.4], [-5.2, 1.95, 7.7], k), m3([-5.2, 1.75, 0], [-5.3, 1.65, 0], k), 50, 0.5, 0.45, { flou: 0.1 }); }),
  P("reponds", "une dame répond tout de suite : la réponse s'envole ; un monsieur soupire", 1, 7, (c) => v(m3([-0.7, 1.95, 8.5], [0.1, 1.9, 8.0], lisse(c.p)), [0.33, 1.55, 0.3], 47, 0.5, 0.45, { flou: 0.12 })),
  P("reste", "il range son téléphone… plop : un œil sur l'épaule", 1, 17, (c) => { const k = pose(c, 0.7); return v(plus(m3([1.1, 1.9, 8.9], [0.6, 1.88, 8.3], k), secousse(c.T, 0.03 * fen(c.T, e(c).plop, e(c).plop + 0.02, e(c).plop + 0.08, e(c).plop + 0.25))), m3([0.36, 1.55, 0.3], [0.36, 1.55, 0.3], k), 47, 0.5, 0.45, { flou: 0.1 }); }),
  // 2. UN MESSAGE, UN ŒIL
  P("nait", "l'œil sort du téléphone, saute à terre et trotte derrière lui", 2, 0, (c) => { const h = S(c), k = lisse(c.p); return v([h[0] + mel(1.2, 1.9, k), mel(1.75, 1.95, k), mel(5.9, 6.6, k)], [h[0] - mel(-0.1, 0.42, k), 1.3, 0.3], 47, 0.5, 0.45, { flou: 0.1 }); }),
  P("cligne", "il souffle dessus, il agite la main : l'œil ne cligne même pas… c'est Samir qui craque", 2, 8, (c) => { const k = pose(c, 0.9); return v(m3([11.6, 2.15, 6.9], [11.1, 2.0, 6.2], k), [10.66, 1.45, 0.3], 47, 0.5, 0.45, { flou: 0.15 }); }),
  // 3. LES GENS EN ONT UN. DEUX. MOI…
  P("gens", "le facteur et son œil ; la dame au chapeau, et ses trois oiseaux", 3, 0, (c) => { const f = S(c, "facteur"), d = S(c, "dame"), k = k01(c.T, t(N(c as never), 3, 5) - 0.3, t(N(c as never), 3, 5) + 0.08), X = mel(f[0] - 0.42, d[0] - 0.1, k); return v([X + 2.5, 2.0, 7.0], [X, 1.62, 0.3], 47, 0.5, 0.45, { flou: 0.08 }); }),
  P("volets", "les volets s'ouvrent : il s'étire… et il voit", 3, 6, (c) => { const k = pose(c, 0.8); return v(m3([1.6, 2.6, 8.6], [0.7, 2.05, 7.7], k), m3([0, 1.7, 0.3], [0, 1.55, 0.3], k), 48, 0.5, 0.46, { flou: 0.05 }); }),
  P("fil", "quarante-six, sur le fil électrique, comme des étourneaux : ils se tournent TOUS ensemble", 3, 10, (c) => v(plus([0, 1.95, mel(-0.75, -0.1, pose(c, 0.9))], secousse(c.T, 0.03 * fen(c.T, e(c).tourne + 0.12, e(c).tourne + 0.16, e(c).tourne + 0.22, e(c).tourne + 0.4))), [0, 5.65, 12], 58, 0.5, 0.36, { flou: 0.0, vig: 0.08 })),
  // 4. PARTOUT
  P("claque", "« Quarante-six ! » : il referme les volets", 4, 0, (c) => { const k = lisse(c.p); return v(plus(m3([-0.9, 1.9, 7.9], [-0.3, 1.95, 8.3], k), secousse(c.T, 0.05 * fen(c.T, e(c).claque + 0.2, e(c).claque + 0.23, e(c).claque + 0.28, e(c).claque + 0.45))), [0, 1.85, 0.3], 48, 0.5, 0.42, { flou: 0.05 }); }),
  P("douche", "la douche : douze pupilles par-dessus le rideau", 4, 2, (c) => { const k = pose(c, 0.9); return v(m3([0.4, 1.5, 7.6], [0.1, 1.9, 7.2], k), m3([0, 1.5, 0], [0, 2.02, 0], k), 48, 0.5, 0.45, { flou: 0.05 }); }),
  P("cartable", "le cartable s'ouvre… sur un œil", 4, 5, (c) => { const k = pose(c, 0.9); return v(plus(m3([2.6, 2.0, 5.9], [2.35, 1.85, 5.2], k), secousse(c.T, 0.025 * fen(c.T, e(c).cart, e(c).cart + 0.02, e(c).cart + 0.08, e(c).cart + 0.25))), [2.12, 1.35, 0], 47, 0.5, 0.45, { flou: 0.2 }); }),
  P("bus", "le bus : un œil ceinturé par siège, Samir debout au milieu", 4, 8, (c) => { const k = pose(c, 1.6); return v(plus(m3([0.3, 3.1, 7.6], [0.1, 2.7, 6.7], k), [0, 0.012 * Math.sin(c.T * 9), 0]), m3([0, 1.45, 1.0], [0, 1.45, 1.2], k), 52, 0.5, 0.46, { flou: 0.05 }); }),
  // 5. QUELQU'UN D'IMPORTANT
  P("copine", "la copine à trottinette : « t'as oublié de répondre à toute la ville ? »", 5, 0, (c) => { const k = pose(c, 1.4); return v(m3([-1.6, 1.95, 9.2], [-0.15, 1.9, 8.4], k), m3([-0.3, 1.6, 0.3], [0.08, 1.6, 0.3], k), 47, 0.5, 0.46, { flou: 0.1 }); }),
  P("vedette", "il remonte son col, démarche de vedette ; les yeux se bousculent derrière lui", 5, 9, (c) => { const h = S(c), k = lisse(c.p); return v([h[0] + mel(5.4, 4.9, k), mel(1.5, 1.7, k), h[2] + mel(2.3, 1.5, k)], [h[0] - 0.35, 1.32, h[2]], 48, 0.5, 0.45, { flou: 0.08 }); }),
  // 6. LE PREMIER
  P("soir", "le soir, à l'abribus : il n'en peut plus ; le premier s'approche", 6, 0, (c) => { const k = lisse(c.p); return v(m3([0.6, 2.3, 8.2], [1.7, 1.95, 6.0], k), m3([0, 1.75, 0], [-0.16, 1.45, 0.1], k), 49, 0.5, 0.45, { flou: 0.08, ...SOIR }); }),
  P("un", "la pupille devient une petite fenêtre : le père, midi, le soleil", 6, 7, HUB),
  // 7. LE DEUXIÈME, LE QUARANTIÈME
  P("deux", "même cadre : la pluie, le casque", 7, 0, HUB),
  P("quarante", "même cadre : la neige sur les épaules, la nuit", 7, 5, HUB),
  // 8. UNE SEULE
  P("grille", "toutes les pupilles s'allument : dans chacune, le même homme", 8, 0, (c) => { const k = lisse(c.p); return v(m3([0.3, 2.4, 12.6], [0, 2.5, 13.4], k), m3([0, 2.9, 0], [0, 3.15, 0], k), 49, 0.5, 0.375, { flou: 0.0, ...SOIR }); }),
  P("seule", "« une seule. Mon père. »", 8, 4, (c) => { const k = pose(c, 1.6); return v(m3([0.9, 1.9, 6.4], [0.3, 1.8, 5.6], k), [-0.42, 1.45, 0.1], 47, 0.5, 0.45, { flou: 0.2, ...SOIR }); }),
  // 9. TOUS LES MIDIS
  P("midis", "tous les midis depuis la rentrée : quarante-six petites fenêtres, il n'y a que lui dedans", 9, 0, (c) => { const k = lisse(c.p); return v([mel(0.5, 0, k), mel(5.2, 4.7, k), mel(12.6, 13.8, k)], [0, mel(4.5, 4.2, k), 0], 49, 0.5, 0.375, { flou: 0.0, vig: 0.12 }); }),
  P("moi", "« il a que ça à me dire ? » : il hausse les épaules", 9, 6, (c) => { const k = lisse(c.p); return v(m3([-1.6, 1.85, 6.3], [-1.0, 1.8, 5.7], k), [-0.5, 1.42, 0.1], 47, 0.5, 0.45, { flou: 0.25, ...SOIR }); }),
  // 10. IL M'A JAMAIS DIT
  P("jamais", "Samir de face, le téléphone contre lui ; tous les yeux ont la même larme", 10, 0, (c) => { const k = lisse(c.p); return v(m3([0.5, 1.95, 7.7], [0.15, 1.85, 6.9], k), [0, 1.5, 1.2], 47, 0.5, 0.45, { flou: 0.15, ...SOIR }); }),
  P("pasUne", "« pas une fois »", 10, 10, (c) => { const h = S(c); return v([h[0] + 0.5, h[1] + 0.02, h[2] + mel(3.3, 3.0, lisse(c.p))], [h[0], h[1] - 0.16, h[2]], 36, 0.5, 0.43, { flou: 0.7, ...SOIR }); }),
  P("ilDit", "le père, à midi : il commence une phrase, l'efface… et écrit « t'as mangé ? »", 10, 13, (c) => { const k = lisse(c.p); return v(m3([0.7, 1.95, 7.6], [0.35, 1.9, 6.9], k), [0.1, 1.95, 0.2], 47, 0.5, 0.41, { flou: 0.25 }); }),
  // 11. ET TOI ?
  P("ecrit", "il écrit ; tous les yeux se penchent", 11, 0, (c) => { const k = lisse(c.p); return v(m3([0.7, 2.0, 6.6], [0.15, 1.9, 5.7], k), [-0.25, 1.45, 0.1], 48, 0.5, 0.45, { flou: 0.15, ...SOIR }); }),
  P("effet", "L'EFFET : ils ferment les yeux pour la première fois, un par un ; chaque paupière devient un lampion", 11, 5, (c) => { const k = c.p ** 1.5; return v(m3([0.3, 2.3, 13.3], [0, 2.4, 12.8], k), m3([0, 3.05, 0], [0, 3.1, 0], k), 49, 0.5, 0.385, { flou: 0.0, ...SOIR, bloom: 0.26 }); }),
  // 12. TROIS PETITS POINTS
  P("points", "trois lampions montent et descendent ; la rue entière s'éclaire", 12, 0, (c) => { const k = 1 - (1 - c.p) ** 1.7; return v(m3([0, 2.4, 12.8], [0.3, 2.42, 12.9], k), m3([0, 3.1, 0], [0.03, 3.1, 0], k), 49, 0.5, 0.385, { flou: 0.03, ...SOIR, bloom: 0.26 }); }, { continu: true }),
  P("longtemps", "longtemps", 12, 3, (c) => { const k = lisse(c.p); return v(m3([0.95, 1.85, 7.4], [0.4, 2.5, 12.9], k), [mel(0.05, 0, k), mel(1.6, 3.1, k), 0.2], 49, 0.5, mel(0.44, 0.385, k), { flou: 0.12, ...SOIR, bloom: 0.24 }); }),
  P("aussi", "au coin de la rue, le père rentre, téléphone à l'oreille : « Moi aussi. »", 12, 4, (c) => { const k = lisse(c.p); return v(m3([-3.3, 2.05, 7.5], [-3.0, 2.0, 6.9], k), [1.3, 1.5, -2.2], 48, 0.5, 0.45, { flou: 0.0, focus: 9.5, ...SOIR, bloom: 0.22 }); }),
  // 13. ET CHEZ TOI ?
  P("abonne", "le bouton, tenu par deux petits yeux", 13, 0, (c) => { const k = pose(c, 1.2); return v(m3([0.6, 2.0, 10.4], [0.15, 1.95, 9.6], k), [0.05, 1.72, 1.6], 47, 0.5, 0.45, { flou: 0.12, ...SOIR }); }),
  P("demain", "le panneau pivote : règle n°33", 13, 6, (c) => { const k = pose(c, 1.0); return v(m3([PAN33[0] + 2.4, 2.3, 7.4], [PAN33[0] + 1.4, 2.0, 7.6], k), [PAN33[0] + 0.82, 1.78, 0], 48, 0.5, 0.45, { flou: 0.1, ...SOIR }); }),
  P("question", "le père et le fils sur le banc, une barquette de frites ; le plus vieil œil fait un clin d'œil", 13, 9, (c) => { const k = lisse(c.p); return v(m3([0.4, 2.3, 8.8], [0.1, 1.95, 7.6], k), m3([0.12, 1.8, 0], [0.12, 1.55, 0.1], k), 48, 0.5, 0.44, { flou: 0.08, ...SOIR }); }),
];
