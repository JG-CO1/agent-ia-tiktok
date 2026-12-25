/** « Au pain d'hier » (fournil-souvenirs) — les plans : coupes sur les mots, personnages entiers ; LE cadre du comptoir revient, LE cadre de la vitre aussi. */
import type { PlanGen } from "../../types";
import type { EtatA } from "../atelier/Scene";
import { N } from "../atelier/temps";
import { P, secousse, viser, type Cam } from "../cam";
import { teteDe } from "./acteurs";
import { E, k01, lisse, mel, type V3 } from "./histoire";

type O = { flou?: number; texte?: number; focus?: number; vig?: number; chaud?: number; sat?: number; bloom?: number; expo?: number };
function vue(cam: Cam, sujet: V3, o: O = {}): EtatA {
  const q = o.flou ?? 0.1, d = o.focus ?? Math.hypot(cam.pos[0] - sujet[0], cam.pos[1] - sujet[1], cam.pos[2] - sujet[2]);
  return { cam, texte: o.texte, cine: { focus: d, ouverture: mel(0.0002, 0.0016, q), flou: mel(0.003, 0.0105, q), chaud: o.chaud ?? 0.04, sat: o.sat ?? 1.18, contraste: 1.06, bloom: o.bloom ?? 0.18, seuil: 1.7, vignette: o.vig ?? 0.15, ao: 1.0, expo: o.expo ?? 1.08 } };
}
type C = { t: number; p: number; T: number; d?: number; data?: unknown };
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const v = (pos: V3, s: V3, fov: number, sx = 0.5, sy = 0.44, o: O = {}): EtatA => vue(viser(pos, s, fov, sx, sy), s, o);
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** Démarre vite puis se pose (jamais un mouvement linéaire). */
const pose = (c: { t: number }, s = 0.6): number => 1 - (1 - Math.min(1, c.t / s)) ** 3;
const e = (c: C) => E(N(c as never));
const S = (c: C, id = "anis"): V3 => teteDe(N(c as never), c.T, id) ?? [0, 1.9, 0];
const FROID: O = { chaud: 0.0, sat: 1.16, bloom: 0.2 };
/** LE cadre du comptoir : lui à gauche, elle à droite, les pains entre eux. */
const CPT = (k: number, dx = 0, o: O = {}): EtatA => v(m3([-0.35 + dx, 2.5, 13.0], [0.1 + dx, 2.4, 12.2], k), [0.02, 1.78, 0.2], 44, 0.5, 0.57, o);
/** LE cadre de la vitre : Romane à droite, la cour et le banc en bas, la lune en haut. */
const VIT = (k: number, o: O = {}): EtatA => { const p: V3 = m3([1.15, 3.72, 6.7], [1.0, 3.66, 6.3], k); return vue({ pos: p, look: [p[0] - 0.05, p[1] - 2.95, p[2] - 10], fov: 50 }, [1.7, 1.9, 0.9], { flou: 0.0, ...o }); };

export const PLANS_FOURNIL: PlanGen[] = [
  // 0. ÇA SORT DU PAIN
  P("craque", "il croque : le croissant craque et toute une fête en jaillit ; la caméra recule, soufflée", 0, 0, (c) => { const k = pose({ t: c.t + 0.04 }, 0.95); return v(plus(m3([0.25, 1.85, 10.6], [0.45, 2.7, 16.4], k), secousse(c.T, 0.04 * Math.exp(-c.T / 0.12))), m3([0, 1.5, 5.2], [0, 2.1, 5], k), mel(50, 47, k), 0.5, mel(0.52, 0.54, k), { flou: 0.02, texte: 1, bloom: 0.24 }); }),
  P("chapeau", "un chapeau pointu lui tombe sur la tête ; il regarde à gauche, à droite : personne qu'il connaît", 0, 4, (c) => { const k = pose(c, 0.8); return v(m3([-1.7, 2.0, 13.4], [-0.9, 2.05, 12.6], k), [0, 1.85, 5], 45, 0.5, 0.54, { flou: 0.06, texte: 1 - k01(c.t, 0.05, 0.25) }); }),
  P("souffle", "tout le monde se tourne vers lui et lui souffle les bougies dessus", 0, 7, (c) => { const k = lisse(c.p); return v(m3([1.4, 2.9, 15.6], [0.8, 2.7, 14.9], k), [0, 1.75, 5.4], 46, 0.5, 0.55, { flou: 0.03 }); }),
  // 1. L'ANNIVERSAIRE D'UN AUTRE
  P("bougies", "les bougies magiques se rallument ; deux cousins de plus surgissent et le serrent", 1, 0, (c) => { const k = lisse(c.p); return v(m3([-1.3, 2.8, 16.0], [-0.6, 2.5, 15.2], k), [0, 1.7, 5.4], 45, 0.5, 0.55, { flou: 0.04 }); }),
  P("tarte", "une grand-mère dorée tend sa tarte ; une fraise lui vole dans la bouche", 1, 4, (c) => { const k = lisse(c.p); return v(m3([-1.6, 2.3, 14.2], [-1.0, 2.2, 13.2], k), [0.55, 1.72, 5.2], 44, 0.5, 0.55, { flou: 0.08 }); }),
  P("personne", "un inconnu le prend dans ses bras, voit qu'il s'est trompé, repart ; la fête rentre dans la mie", 1, 9, (c) => { const k = lisse(c.p); return v(m3([1.5, 2.3, 14.6], [0.8, 2.2, 14.0], k), [-0.3, 1.75, 5], 45, 0.5, 0.55, { flou: 0.06 }); }),
  // 2. LA BOULANGERIE
  P("rue", "la rue noire, les pavés mouillés, une seule vitrine allumée ; il passe devant", 2, 0, (c) => { const k = lisse(c.p); return v(m3([2.0, 2.4, 19.0], [0.8, 2.3, 17.2], k), [-0.3, 2.9, 1.5], 49, 0.5, 0.55, { flou: 0.0 }); }),
  P("vitrine", "« ouvert quand tu dors » : il lève la tête vers l'enseigne", 2, 8, (c) => { const k = pose(c, 1.3); return v(m3([-1.4, 1.5, 14.6], [-0.7, 1.55, 13.8], k), [0.1, 2.6, 2], 50, 0.5, 0.54, { flou: 0.02 }); }),
  P("garde", "à travers la vitre, une dame mord dans un pain : son premier vélo tourne autour d'elle", 2, 12, (c) => { const k = lisse(c.p); return v(m3([-0.9, 2.1, 12.4], [-0.4, 2.0, 11.4], k), [-0.05, 1.7, 0.3], 42, 0.5, 0.5, { flou: 0.02 }); }),
  // 3. LA BOULANGÈRE
  P("velo", "« Celui-là, c'est un premier vélo. » : elle pose le pain, le vélo en sort", 3, 0, (c) => CPT(0.6 * lisse(c.p))),
  P("finale", "« une finale gagnée » : un but, une coupe, des confettis", 3, 4, (c) => { const k = lisse(c.p); return v(m3([0.7, 2.6, 12.4], [0.35, 2.5, 11.9], k), [0.02, 1.78, 0.2], 45, 0.5, 0.57); }),
  P("chaud", "« Attention, il est encore chaud. » : elle souffle ; il touche, il retire la main", 3, 8, (c) => { const k = pose(c, 1.0); return v(m3([-1.3, 2.3, 12.4], [-0.8, 2.35, 11.9], k), [0.02, 1.78, 0.2], 45, 0.5, 0.57); }),
  // 4. ZÉRO COPAIN
  P("zero", "de jour : la ronde des autres, de dos ; lui devant un casier vide", 4, 0, (c) => { const k = lisse(c.p); return v(m3([0.5, 2.4, 14.8], [0.35, 2.2, 13.4], k), m3([0.05, 1.95, 2], [0.1, 1.75, 2.6], k), 44, 0.5, 0.55, { flou: 0.0, bloom: 0.1, sat: 1.06, chaud: 0.02 }); }),
  // 5. TOUS LES SOIRS
  P("soirs", "tous les soirs, il court au comptoir ; il mord", 5, 0, (c) => { const k = lisse(c.p); return v(m3([0.9, 2.4, 13.8], [0.2, 2.4, 12.6], k), [-0.1, 1.75, 0.6], 45, 0.5, 0.57); }),
  P("pique", "un pique-nique : l'herbe, la nappe, quatre copains", 5, 7, (c) => { const k = pose(c, 1.0); return v(m3([0.5, 3.1, 14.4], [0.1, 2.8, 15.4], k), [0, 1.55, 5.2], 45, 0.5, 0.56, { flou: 0.0 }); }),
  P("neige", "une bataille de boules de neige", 5, 9, (c) => { const k = pose(c, 1.0); return v(m3([-0.6, 2.2, 14.4], [-0.1, 2.4, 15.6], k), [0, 1.7, 5.2], 45, 0.5, 0.55, { flou: 0.0, chaud: 0.0 }); }),
  P("copains", "un muret, un soleil couchant : il rit à côté d'eux ; personne ne le regarde ; tout s'efface", 5, 13, (c) => { const k = k01(c.T, e(c).seul5 - 0.1, e(c).seul5 + 0.7), q = pose(c, 1.0); return v(m3(m3([0.7, 2.2, 14.0], [0.35, 2.3, 15.2], q), [-0.7, 2.0, 13.4], k), m3([0.2, 1.75, 5], [-0.7, 1.55, 5], k), 44, 0.5, 0.55, { flou: 0.0 }); }),
  // 6. LE PETIT PAIN
  P("tendu", "elle se baisse, et lui tend un petit pain", 6, 0, (c) => CPT(lisse(c.p), 0.5)),
  P("moche", "tout moche, un coin brûlé ; elle le pousse du doigt", 6, 10, (c) => { const k = lisse(c.p); return v(m3([-0.7, 3.3, 5.0], [-0.5, 3.0, 4.6], k), [0.02, 1.42, 0.62], 34, 0.5, 0.46, { flou: 0.22 }); }),
  P("pourtoi", "« Celui-là, il est pour toi. » ; elle ne sourit pas", 6, 15, (c) => { const k = lisse(c.p); return v(m3([-1.3, 2.3, 12.3], [-0.9, 2.3, 11.8], k), [0.05, 1.8, 0.2], 45, 0.5, 0.57); }),
  // 7. PAS DE FÊTE
  P("mordu", "il mord : la lumière qui déborde est bleue", 7, 0, (c) => { const k = pose(c, 1.0); return v(m3([-0.2, 2.0, 13.2], [-0.5, 1.95, 12.2], k), [-0.55, 1.55, 5], 42, 0.5, 0.54, { ...FROID, flou: 0.12 }); }),
  P("pasfete", "il attend la fête, un œil ouvert : rien", 7, 2, (c) => { const k = lisse(c.p); return v(m3([0.7, 2.1, 13.4], [0.1, 2.0, 12.6], k), [-0.5, 1.6, 5], 42, 0.5, 0.54, { ...FROID, flou: 0.1 }); }),
  P("fenetre", "une fenêtre se dresse dans la lumière bleue ; un doigt y dessine un rond dans la buée", 7, 8, (c) => { const k = pose(c, 1.0); return v(m3([-0.2, 2.2, 15.0], [0.3, 2.1, 14.4], k), [0.35, 1.7, 4.8], 45, 0.5, 0.54, { ...FROID, flou: 0.0 }); }),
  // 8. LE BANC
  P("cour", "par le rond de buée : la cour, un banc, un garçon", 8, 0, (c) => { const k = lisse(c.p), p: V3 = m3([-0.3, 3.7, 4.9], [-0.42, 3.0, 2.5], k); return vue({ pos: p, look: m3([-0.6, 1.0, -4], [-0.95, -2.3, -10.6], k), fov: mel(48, 42, k) }, m3([-0.5, 2.6, 0], [-1, -2.6, -10.6], k), { ...FROID, flou: 0.0 }); }),
  P("seul", "il mange un pain, tout seul ; on ne voit pas son visage", 8, 10, (c) => { const k = lisse(c.p); return v(m3([2.6, 6.4, 12.4], [1.6, 5.0, 11.0], k), [0, 1.15, 0], 42, 0.5, 0.52, { ...FROID, flou: 0.05 }); }),
  // 9. C'EST MOI
  P("garcon", "il lève la tête : une écharpe rouge", 9, 0, (c) => { const k = pose(c, 1.1); return v(m3([0.9, 2.0, 10.4], [0.4, 1.9, 9.4], k), [0, 1.3, 0], 40, 0.5, 0.54, { flou: 0.12 }); }),
  P("moi", "la même écharpe, à son cou ; dans la vitre, l'autre lui", 9, 2, (c) => { const k = lisse(c.p); return v(m3([-0.1, 2.1, 14.4], [0.2, 2.05, 13.6], k), [0.33, 1.65, 4.8], 45, 0.5, 0.54, { ...FROID, flou: 0.0 }); }),
  // 10. ONZE SOIRS
  P("demain", "Romane, à sa vitre, la veste sur le dos : « Demain, je lui parle. »", 10, 0, (c) => VIT(0.35 * lisse(c.p))),
  P("effet", "autour de la même vitre, onze soirs défilent : lune, pluie, neige ; la main sur la poignée, la main qui retombe", 10, 4, (c) => VIT(mel(0.35, 1, lisse(c.p)))),
  P("deux", "la cour : les deux fenêtres s'allument, face à face", 10, 10, (c) => { const k = pose(c, 1.2); return v(m3([0.2, 2.6, 15.6], [0, 3.0, 17.0], k), [0, 4.3, 0], 54, 0.5, 0.47, { flou: 0.0, bloom: 0.24 }); }),
  // 11. DEUX CROISSANTS
  P("court", "il court dans la rue, un sac de papier dans les bras", 11, 0, (c) => { const h = S(c); return v([h[0] + 1.8, 1.9, 14.8], [h[0] + 0.25, 2.0, 4.6], 45, 0.5, 0.54, { flou: 0.0 }); }),
  P("sonne", "au pied de l'immeuble : il recule d'un pas, puis il sonne", 11, 5, (c) => { const k = lisse(c.p); return v(m3([1.3, 2.2, 11.2], [0.8, 2.1, 10.4], k), [-0.12, 1.85, 0], 44, 0.5, 0.54, { flou: 0.05 }); }),
  // 12. T'EN AS MIS, DU TEMPS
  P("dutemps", "la porte s'ouvre d'un coup : Romane avait déjà sa veste sur le dos", 12, 0, (c) => { const k = pose(c, 0.8); return v(m3([-0.9, 2.2, 11.6], [-0.7, 2.1, 10.6], k), [0.02, 1.8, 0], 44, 0.5, 0.54, { flou: 0.05 }); }),
  // 13. LES NÔTRES
  P("gout", "sur le banc, deux croissants pâles, sans lumière ; ils grimacent, ils rient", 13, 0, (c) => { const k = lisse(c.p); return v(m3([-0.9, 2.1, 12.0], [-0.3, 2.0, 11.0], k), [0, 1.4, 0], 42, 0.5, 0.54, { flou: 0.06 }); }),
  P("remplis", "une petite lueur s'allume dans la mie", 13, 6, (c) => { const k = lisse(c.p); return v(m3([0.7, 2.0, 11.2], [0.2, 1.9, 9.8], k), [0, 1.35, 0.1], 41, 0.5, 0.54, { flou: 0.1, bloom: 0.22 }); }),
  // 14. ET TOI ?
  P("question", "les deux sur le banc, la vitrine au fond", 14, 0, (c) => { const k = lisse(c.p); return v(m3([-1.2, 2.1, 15.6], [-0.8, 2.05, 14.8], k), [-0.35, 1.75, 4.2], 45, 0.5, 0.55, { flou: 0.04 }); }),
  P("ardoise", "la boulangère note « 2 copains » sur l'ardoise", 14, 6, (c) => { const k = pose(c, 1.4); return v(m3([0.3, 2.3, 16.6], [0.7, 2.3, 16.2], k), [0.8, 1.8, 3.6], 45, 0.5, 0.55, { flou: 0.0 }); }),
];
