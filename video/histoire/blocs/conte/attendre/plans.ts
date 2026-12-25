/** « Règle n°34 » (regle-attendre) — les plans : coupes sur les mots, personnages entiers, un mouvement autour de chaque coupe ; LE même angle de rue vide revient trois fois, au même cadre. */
import type { PlanGen } from "../../types";
import type { EtatA } from "../atelier/Scene";
import { N } from "../atelier/temps";
import { P, secousse, viser, type Cam } from "../cam";
import { teteDe } from "./acteurs";
import { BV, E, FONT, HORL, PAN, SEUL, ZA, fen, k01, lisse, lueur, mel, t, type V3 } from "./histoire";
import { STATUES } from "./lieux";

type O = { flou?: number; texte?: number; focus?: number; vig?: number; chaud?: number; sat?: number; bloom?: number; expo?: number };
function vue(cam: Cam, sujet: V3, o: O = {}): EtatA {
  const q = o.flou ?? 0.2, d = o.focus ?? Math.hypot(cam.pos[0] - sujet[0], cam.pos[1] - sujet[1], cam.pos[2] - sujet[2]);
  return { cam, texte: o.texte, cine: { focus: d, ouverture: mel(0.0002, 0.0016, q), flou: mel(0.003, 0.0105, q), chaud: o.chaud ?? 0.05, sat: o.sat ?? 1.16, contraste: 1.07, bloom: o.bloom ?? 0.14, seuil: 1.9, vignette: o.vig ?? 0.14, ao: 1.0, expo: o.expo ?? 1.04 } };
}
type C = { t: number; p: number; T: number; data?: unknown };
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const v = (pos: V3, s: V3, fov: number, sx = 0.5, sy = 0.44, o: O = {}): EtatA => vue(viser(pos, s, fov, sx, sy), s, o);
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** Démarre vite puis se pose (jamais un mouvement linéaire). */
const pose = (c: { t: number }, s = 0.6): number => 1 - (1 - Math.min(1, c.t / s)) ** 3;
const S = (c: C, id = "malo"): V3 => teteDe(N(c as never), id, c.T) ?? [0, 1.75, 0.8];
const e = (c: C) => E(N(c as never));
const w = (c: C, s: number, k: number) => t(N(c as never), s, k);
const JOUR: O = { chaud: 0.08, sat: 1.18 }, SOIR: O = { chaud: 0.1, sat: 1.18, vig: 0.16 }, NUIT: O = { chaud: 0.02, sat: 1.2, vig: 0.2, bloom: 0.2, expo: 1.16 }, FETE: O = { chaud: 0.09, sat: 1.2, vig: 0.16, bloom: 0.22, expo: 1.1 };
/** LE cadre de l'angle vide : le même trois fois, au centimètre. */
const ANGLE = (_c: C, o: O): EtatA => v([0.35, 1.95, 8.2], [0.75, 1.9, -4], 46, 0.5, 0.46, { flou: 0.0, ...o });
/** Le banc, de face. `k` = très léger resserrement. */
const BANC2 = (c: C, k: number, x = -0.1): EtatA => v([x, mel(1.95, 1.85, k), mel(6.7, 6.2, k)], [x, 1.18, ZA], 45, 0.5, 0.46, { flou: 0.22, ...NUIT });

export const PLANS_ATTENDRE: PlanGen[] = [
  // 0. EN BRONZE : compris sans le son
  P("signe", "il fait signe : ses doigts claquent en bronze, un par un", 0, 0, (c) => { const k = lisse(c.p); return v(m3([-0.72, 1.98, 3.55], [-0.2, 1.75, 4.5], k), m3([-0.62, 1.86, 0.95], [-0.32, 1.52, 0.8], k), 42, 0.5, mel(0.46, 0.43, k), { flou: 0.25, texte: k01(c.t, -0.05, 0.1), ...JOUR }); }),
  P("cloche", "il tape sa main contre le banc : ça sonne ; les pigeons s'envolent", 0, 3, (c) => { const k = pose(c, 0.5), T = c.T, f = e(c).frappe; return v(plus(m3([-1.5, 1.35, 6.3], [-0.85, 1.6, 5.9], k), secousse(T, 0.05 * fen(T, f, f + 0.02, f + 0.05, f + 0.35))), [-0.12, 1.22, ZA], 46, 0.5, 0.5, { flou: 0.1, texte: 1 - k01(c.t, 0.35, 0.5), ...JOUR }); }),
  P("doigts", "sa main de bronze, à côté de son visage", 0, 4, (c) => { const k = lisse(c.p), h = S(c); return v(m3([-0.7, 1.7, 4.1], [-0.42, 1.72, 3.5], k), [h[0] - 0.34, h[1] - 0.2, h[2] + 0.2], 41, 0.5, 0.41, { flou: 0.35, ...JOUR }); }),
  // 1. LA RÈGLE
  P("panneau", "la règle n°34", 1, 0, (c) => { const k = pose(c, 1.0); return v(m3([PAN[0] + 2.2, 2.4, PAN[2] + 7.6], [PAN[0] + 0.9, 2.0, PAN[2] + 6.9], k), [PAN[0] + 0.62, 1.72, PAN[2]], 47, 0.5, 0.46, { flou: 0.12, ...JOUR }); }),
  P("interdit", "il toque sur le panneau : clong", 1, 7, (c) => { const k = lisse(c.p); return v(m3([PAN[0] - 0.7, 2.1, PAN[2] + 5.3], [PAN[0] - 0.1, 2.05, PAN[2] + 4.9], k), [PAN[0] + 0.5, 1.92, PAN[2] + 0.1], 45, 0.5, 0.46, { flou: 0.1, ...JOUR }); }),
  P("statue", "un homme attend tout seul : le bronze monte", 1, 11, (c) => { const k = lisse(c.p); return v(m3([SEUL[0] + 1.3, 0.9, SEUL[2] + 5.4], [SEUL[0] + 0.35, 1.95, SEUL[2] + 6.3], k), [SEUL[0], 1.5, SEUL[2]], 46, 0.5, 0.47, { flou: 0.2, ...JOUR }); }),
  P("vrai", "pour de vrai : un pigeon s'installe, seuls ses yeux bougent", 1, 16, (c) => { const k = pose(c, 0.8); return v(m3([SEUL[0] - 1.0, 2.4, SEUL[2] + 6.0], [SEUL[0] - 0.35, 2.3, SEUL[2] + 5.4], k), [SEUL[0], 1.72, SEUL[2]], 46, 0.5, 0.47, { flou: 0.25, ...JOUR }); }),
  // 2. ILS SONT DOUZE
  P("place", "la place : la fontaine, l'horloge, douze statues", 2, 0, (c) => { const k = lisse(c.p); return v(m3([-1.2, 2.6, 13.6], [1.2, 6.4, 13.2], k), m3([0.3, 1.9, -1.0], [0.6, 1.2, -1.6], k), 52, 0.5, 0.48, { flou: 0, ...JOUR }); }),
  P("dame", "la dame au bouquet : les fleurs sont fraîches", 2, 8, (c) => { const k = lisse(c.p), p = STATUES[0].p; return v(m3([p[0] + 2.1, 1.9, p[2] + 6.0], [p[0] + 1.3, 1.85, p[2] + 5.2], k), [p[0] + 0.05, 1.62, p[2]], 45, 0.5, 0.47, { flou: 0.25, ...JOUR }); }),
  P("gardien", "le gardien de but, bras ouverts, gants usés", 2, 12, (c) => { const k = lisse(c.p), p = STATUES[1].p; return v(m3([p[0] - 1.7, 1.5, p[2] + 7.0], [p[0] - 0.9, 1.75, p[2] + 6.4], k), [p[0], 1.72, p[2]], 47, 0.5, 0.47, { flou: 0.2, ...JOUR }); }),
  P("monsieur", "le monsieur sous l'horloge, une place vide à côté de lui", 2, 16, (c) => { const k = pose(c, 1.2); return v(m3([2.6, 3.6, 6.0], [2.9, 2.6, 7.0], k), m3([HORL[0], 4.6, HORL[2]], [BV.p[0], 2.55, BV.p[2]], k), 49, 0.5, mel(0.4, 0.45, k), { flou: 0.12, ...JOUR }); }),
  // 3. THÉO
  P("moi", "le ballon saute d'une main à l'autre : il attend Théo", 3, 0, (c) => { const k = pose(c, 1.0); return v(m3([1.7, 1.55, 6.2], [0.7, 1.7, 5.6], k), [0, 1.16, ZA], 45, 0.5, 0.46, { flou: 0.2, ...JOUR }); }),
  P("ami", "MALO + THÉO, écrit sur le ballon", 3, 3, (c) => { const k = pose(c, 0.5); return v(m3([0.35, 1.45, 4.6], [0.1, 1.42, 4.0], k), [0, 1.36, 1.0], 43, 0.5, 0.45, { flou: 0.2, ...JOUR }); }),
  P("quatre", "quatre heures à l'horloge ; devant la fontaine ; il regarde le coin de la rue", 3, 6, (c) => { const k = lisse(k01(c.T, w(c, 3, 7) - 0.25, w(c, 3, 8) + 0.25)); return v(m3([-1.7, 2.7, 6.9], [-2.3, 2.1, 7.9], k), m3([HORL[0] - 0.15, 4.75, HORL[2]], [0.75, 1.75, 0.2], k), mel(33, 48, k), 0.5, mel(0.42, 0.47, k), { flou: 0.05, ...JOUR }); }),
  P("promis", "l'angle de la rue : personne", 3, 11, (c) => ANGLE(c, JOUR)),
  // 4. LE PIGEON
  P("cinq", "le même angle, au coucher du soleil : personne", 4, 0, (c) => ANGLE(c, SOIR)),
  P("pigeon", "un pigeon se pose sur sa tête, tourne deux fois, s'installe", 4, 2, (c) => { const k = lisse(c.p); return v(m3([0.9, 1.75, 6.3], [0.35, 1.8, 5.5], k), [0, 1.42, ZA], 46, 0.5, 0.46, { flou: 0.25, ...SOIR }); }),
  // 5. MES PIEDS
  P("six", "six heures : il attend toujours, sous l'horloge", 5, 0, (c) => { const k = pose(c, 0.8); return v(m3([-3.2, 2.5, 8.6], [-2.5, 2.25, 8.3], k), [1.0, 1.95, 0], 49, 0.5, 0.47, { flou: 0.0, ...SOIR }); }),
  P("pieds", "ses chaussures claquent en bronze", 5, 2, (c) => { const k = lisse(c.p); return v(m3([1.5, 0.7, 5.7], [0.75, 0.85, 5.1], k), [0.02, 1.05, 1.0], 47, 0.5, 0.45, { flou: 0.2, ...SOIR }); }),
  // 6. PARTIR
  P("partir", "il soulève une chaussure de bronze", 6, 0, (c) => { const k = lisse(c.p); return v(m3([-1.9, 1.2, 5.7], [-1.2, 1.3, 5.2], k), [0, 1.12, ZA], 47, 0.5, 0.46, { flou: 0.2, ...SOIR }); }),
  P("mais", "il regarde le coin de la rue… et la repose", 6, 3, (c) => { const k = lisse(c.p), T = c.T, r = e(c).repose + 0.2; return v(plus(m3([1.7, 1.75, 5.4], [1.0, 1.7, 4.7], k), secousse(T, 0.02 * fen(T, r, r + 0.02, r + 0.05, r + 0.3))), [0, 1.28, ZA], 45, 0.5, 0.45, { flou: 0.3, ...SOIR }); }),
  // 7. AU MENTON
  P("nuit", "le même angle, la nuit : personne", 7, 0, (c) => ANGLE(c, NUIT)),
  P("menton", "le bronze monte jusqu'au menton ; la fontaine s'éteint ; il est la treizième statue", 7, 4, (c) => { const T = c.T, k = lisse(k01(T, w(c, 7, 6), e(c).fc("menton") - 0.3)); return v(m3([0.7, 1.7, 5.6], [-0.4, 4.4, 13.6], k), m3([0, 1.2, ZA], [0.2, 2.0, -1.4], k), mel(44, 50, k), 0.5, mel(0.46, 0.48, k), { flou: mel(0.2, 0, k), ...NUIT }); }),
  // 8. POUSSE-TOI
  P("bottes", "deux bottes jaunes ; elle saute sur le banc et le pousse : clong", 8, 0, (c) => { const T = c.T, x = e(c), k = lisse(k01(T, x.saute - 0.1, x.pousse)); return v(plus(m3([-0.9, 0.75, 6.0], [-0.4, 1.4, 6.3], k), secousse(T, 0.035 * fen(T, x.pousse, x.pousse + 0.02, x.pousse + 0.05, x.pousse + 0.3))), m3([-0.75, 0.75, 1.2], [-0.12, 1.12, ZA], k), 46, 0.5, mel(0.5, 0.46, k), { flou: 0.15, ...NUIT }); }),
  P("petite", "Lucie, sa lampe de poche, un gâteau dans une serviette", 8, 1, (c) => { const k = pose(c, 0.7), h = S(c, "lucie"); return v(m3([-1.5, 1.45, 4.9], [-1.0, 1.4, 4.5], k), [h[0] + 0.12, 1.12, ZA], 45, 0.5, 0.46, { flou: 0.3, ...NUIT }); }),
  P("pyjama", "cinq ans, en pyjama : les bottes, les étoiles, le sourire", 8, 4, (c) => { const k = lisse(k01(c.p, 0.05, 0.75)); return v(m3([-0.2, 0.75, 5.0], [-0.35, 1.5, 5.4], k), m3([-0.62, 0.72, 1.0], [-0.3, 1.2, ZA], k), 45, 0.5, mel(0.5, 0.45, k), { flou: 0.22, ...NUIT }); }),
  // 9. ON ATTEND QUOI ? (un seul plan, sans musique)
  P("onattend", "« On attend quoi ? — Théo. — Il vient ? — Non. — D'accord. »", 9, 0, (c) => BANC2(c, lisse(c.p))),
  // 10. QUAND MÊME
  P("assise", "elle se serre contre lui et casse le gâteau en deux", 10, 0, (c) => { const k = lisse(c.p); return v(m3([-1.2, 2.2, 5.9], [-0.75, 2.0, 5.2], k), [-0.15, 1.14, ZA], 45, 0.5, 0.46, { flou: 0.25, ...NUIT }); }),
  P("quandmeme", "elle lui met la moitié dans la main", 10, 4, (c) => { const k = lisse(c.p); return v(m3([0.7, 1.95, 5.6], [0.45, 1.8, 5.1], k), [-0.05, 1.16, ZA], 45, 0.5, 0.46, { flou: 0.25, ...NUIT }); }),
  P("doigt", "le petit doigt bouge ; le bronze s'écaille en feuilles d'or", 10, 6, (c) => { const T = c.T, x = e(c), k = lisse(k01(T, x.fele - 0.05, x.fele + 0.85)); return v(m3([0.1, 1.75, 3.7], [-0.1, 1.7, 5.7], k), m3([0.18, 1.12, 1.15], [-0.02, 1.3, ZA], k), mel(40, 46, k), 0.5, mel(0.5, 0.48, k), { flou: 0.3, ...NUIT, bloom: 0.26 }); }),
  // 11. LE MONSIEUR SOUS L'HORLOGE
  P("regarde", "elle regarde le monsieur sous l'horloge", 11, 0, (c) => { const k = lisse(c.p); return v(m3([-3.0, 2.15, 6.6], [-2.6, 2.2, 7.4], k), m3([0.3, 1.45, 0.3], [1.25, 1.95, -0.4], k), 47, 0.5, 0.46, { flou: 0.05, ...NUIT }); }),
  P("quarante", "quarante ans qu'il attend, la place vide usée par la pluie", 11, 8, (c) => { const k = lisse(c.p); return v(m3([2.0, 2.7, 6.4], [2.5, 2.1, 5.7], k), [BV.p[0] - 0.2, 1.45, BV.p[2]], 48, 0.5, 0.46, { flou: 0.15, ...NUIT }); }),
  P("effet", "L'EFFET : elle s'assoit ; tic ; l'œil de bronze se tourne ; l'horloge repart, les statues s'allument, la fontaine jaillit", 11, 14, (c) => {
    const T = c.T, x = e(c), a = lisse(k01(T, x.colleV + 0.1, x.oeil + 0.1)), b = lisse(k01(T, x.repart - 0.1, x.fc("effet") - 0.05)), g = lueur(N(c as never), T);
    const p1: V3 = [2.75, 1.95, 5.2], p2: V3 = [3.0, 1.75, 3.9], p3: V3 = [4.35, 2.7, 9.6], s1: V3 = [BV.p[0], 1.35, BV.p[2]], s2: V3 = [BV.p[0] + 0.1, 1.55, BV.p[2]], s3: V3 = [mel(BV.p[0], FONT[0], 0.36), 2.3, -2.2];
    return v(m3(m3(p1, p2, a), p3, b), m3(m3(s1, s2, a), s3, b), mel(mel(47, 43, a), 50, b), 0.5, mel(0.46, 0.47, b), { flou: mel(0.25, 0, b), ...NUIT, chaud: mel(0.02, 0.1, g), bloom: mel(0.2, 0.3, g), vig: mel(0.2, 0.14, g) });
  }),
  // 12. TOUTE LA VILLE
  P("soir", "le soir, toute la ville descend", 12, 1, (c) => { const k = lisse(c.p); return v(m3([1.4, 5.0, 13.8], [0.3, 3.5, 12.2], k), [-0.1, 1.5, -0.8], 51, 0.5, 0.47, { flou: 0, ...FETE }); }),
  P("assoit", "une voisine lit le journal au gardien de but ; on partage un thermos", 12, 7, (c) => { const k = pose(c, 1.4); return v(m3([5.2, 2.2, 9.8], [6.2, 2.05, 9.0], k), [6.5, 1.45, 1.2], 48, 0.5, 0.47, { flou: 0.12, ...FETE }); }),
  P("trois", "des socles vides, fleuris ; il en reste trois, bien entourées", 12, 13, (c) => { const k = lisse(c.p); return v(m3([3.4, 1.7, 8.6], [4.9, 3.6, 10.6], k), m3([5.6, 1.1, 1.8], [7.1, 1.4, -1.4], k), 49, 0.5, 0.47, { flou: 0.0, ...FETE }); }),
  // 13. ET TOI ?
  P("abonne", "la petite plaque de bronze vissée sur le banc s'allume", 13, 0, (c) => { const k = pose(c, 1.0); return v(m3([0.7, 1.9, 8.3], [0.12, 1.75, 7.7], k), [0.06, 1.16, ZA], 45, 0.5, 0.45, { flou: 0.12, ...FETE }); }),
  P("demain", "le panneau pivote : règle n°35", 13, 6, (c) => { const k = pose(c, 0.9); return v(m3([PAN[0] + 1.6, 2.2, PAN[2] + 8.0], [PAN[0] + 0.5, 2.0, PAN[2] + 7.6], k), [PAN[0] + 0.2, 1.66, PAN[2]], 48, 0.5, 0.46, { flou: 0.1, ...FETE }); }),
  P("question", "le monsieur, Lucie, Malo, sur le même banc : et toi ?", 13, 9, (c) => { const k = lisse(c.p); return v(m3([0.45, 2.3, 9.8], [0.0, 2.05, 9.0], k), [-0.12, 1.3, ZA], 46, 0.5, 0.45, { flou: 0.12, ...FETE }); }),
];
