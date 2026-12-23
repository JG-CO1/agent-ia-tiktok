/** « Gaston » (pinces) — 32 plans, coupes sur les mots, un plan sur trois en gros plan. Cadres 1080×1920 : rien d'important sous 62 % (sous-titres). */
import type { EtatA } from "../atelier/Scene";
import type { Donnees } from "../atelier/temps";
import { t } from "../atelier/temps";
import { P, lisse, mel, mel3, secousse, viser, type V3 } from "../cam";
import type { PlanGen } from "../../types";
import type { ReglageCine } from "../../cinema";
import { E, FENTE, levee } from "./histoire";
import { gastonTendu } from "./acteurs";

const D = (c: { data: unknown }) => c.data as Donnees;
type Et = Partial<ReglageCine>;
const NUIT: Et = { chaud: 0.03, sat: 1.12, contraste: 1.07, bloom: 0.13, seuil: 1.6, vignette: 0.3, expo: 1.24, lumieres: [1.04, 1, 0.95], ombres: [0.9, 0.93, 1.16] };
const NEON: Et = { chaud: 0.0, sat: 1.14, contraste: 1.06, bloom: 0.14, seuil: 1.6, vignette: 0.28, expo: 1.2, ombres: [0.96, 0.95, 1.12] };
const BLEU: Et = { chaud: -0.05, sat: 1.04, contraste: 1.05, bloom: 0.12, seuil: 1.5, vignette: 0.36, expo: 1.3, lumieres: [0.98, 1, 1.05], ombres: [0.88, 0.95, 1.16] };
const DOUX: Et = { chaud: 0.06, sat: 1.12, contraste: 1.05, bloom: 0.13, seuil: 1.6, vignette: 0.32, expo: 1.24, lumieres: [1.05, 1, 0.93], ombres: [0.95, 0.94, 1.1] };
const ETE: Et = { chaud: 0.08, sat: 1.08, contraste: 1.04, bloom: 0.16, seuil: 1.4, vignette: 0.26, expo: 1.08, lumieres: [1.06, 1.01, 0.9], ombres: [1.04, 0.98, 0.94] };
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** Plan : caméra en `pos`, sujet net en `s`, placé à (sx, sy) de l'écran ; `gros` = arrière-plan très flou. */
const v = (pos: V3, s: V3, fov: number, et: Et, o: { sx?: number; sy?: number; gros?: boolean; flou?: number; texte?: number; focus?: number } = {}): EtatA => ({
  cam: viser(pos, s, fov, o.sx ?? 0.5, o.sy ?? 0.42), texte: o.texte ?? 0,
  cine: { focus: o.focus ?? dist(pos, s), ouverture: o.gros ? 0.0009 : 0.0004, flou: o.flou ?? (o.gros ? 0.0095 : 0.0042), ...et },
});
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const vif = (k: number) => 1 - (1 - k) ** 2.4;

export const PLANS_PINCES: PlanGen[] = [
  // 0 — l'impossible est déjà là : un enfant DANS la machine, la pince au-dessus de lui
  P("dedans", "Malo dans la machine à pinces", 0, 0, (c) => { const k = vif(c.p); return v(plus([mel(0.2, 0.08, k), 2.62, mel(-3.75, -3.4, k)], secousse(c.T, 0.012)), [0.06, 2.5, -0.12], 52, NEON, { sy: 0.5, flou: 0.0025, texte: c.T < 1.32 ? 1 : 1 - lisse((c.T - 1.32) / 0.18) }); }),
  // 1 — vue de devant : Lenny appelle, Malo s'en moque
  P("colle", "Lenny appelle à l'aide", 0, 9, (c) => v(plus([mel(-1.7, -1.35, lisse(c.p)), 1.95, mel(6.5, 6.0, c.p)], secousse(c.T, 0.014)), [-0.2, 2.2, 2.0], 47, NUIT, { sy: 0.42, flou: 0.0025 })),
  // 2 — la fête foraine, l'arrivée ; Gaston attend derrière la vitre
  P("foire", "L'arrivée à la fête foraine", 1, 0, (c) => v([mel(-2.75, -2.95, lisse(c.p)), mel(2.0, 1.75, c.p), mel(3.5, 4.1, lisse(c.p))], [mel(-2.7, -2.55, c.p), mel(1.75, 1.6, c.p), -1.2], 58, NUIT, { sy: 0.44, flou: 0.0022, focus: mel(6.5, 5, c.p) })),
  // 3 — gros plan : Lenny sur son téléphone, Malo file dans la trappe
  P("telephone", "Le nez dans le téléphone", 1, 10, (c) => v([mel(-1.12, -1.22, c.p), 1.86, mel(8.7, 8.35, lisse(c.p))], [-1.72, 1.72, 5.7], 48, NUIT, { sx: 0.35, sy: 0.41, flou: mel(0.004, 0.0028, c.p) })),
  // 4 — il se retourne ; et le visage derrière la vitre
  P("vitre", "Il est derrière la vitre", 2, 0, (c) => {
    const e = E(D(c));
    if (c.T < e.vitre) { const k = lisse(c.p * 2); return v([mel(-1.0, -1.1, k), 1.85, mel(1.72, 1.95, k)], [-1.72, 1.98, 4.5], 47, BLEU, { sy: 0.4 }); }
    const k = lisse((c.T - e.vitre) / 0.9); return v([mel(-0.5, -0.3, k), 2.26, mel(3.7, 3.15, k)], [0.08, 2.4, 0.9], 41, NEON, { sy: 0.42, flou: 0.005 });
  }),
  // 5 — de l'intérieur : Lenny tape
  P("pleurePas", "Lenny tape à la vitre", 2, 8, (c) => v(plus([mel(-1.36, -1.26, c.p), 2.5, mel(-0.98, -0.8, lisse(c.p))], secousse(c.T, 0.01)), [-0.6, 2.05, 1.94], 52, NEON, { sx: 0.62, sy: 0.41 })),
  // 6 — très gros plan : « Chut. »
  P("chut", "« Chut. »", 2, 14, (c) => v([mel(0.24, 0.1, lisse(c.p)), mel(2.32, 2.36, c.p), mel(2.95, 2.72, lisse(c.p))], [0.07, 2.39, 0.9], 37, NEON, { gros: true, sy: 0.42 })),
  // 7 — il creuse, les peluches volent
  P("creuse", "Il recommence à creuser", 3, 0, (c) => v([mel(2.75, 2.35, lisse(c.p)), 2.2, mel(3.7, 3.5, c.p)], [-0.42, 2.35, 0.05], 49, NEON, { sx: 0.6, sy: 0.43, flou: 0.0025 })),
  // 8 — au ras des peluches
  P("cherche", "Il cherche un truc", 3, 5, (c) => v([mel(0.24, 0.02, lisse(c.p)), mel(1.92, 1.86, c.p), mel(-1.28, -1.2, c.p)], [0.02, 2.28, -0.1], 56, NEON, { sy: 0.4, sx: 0.48, flou: 0.006 })),
  // 9 — le forain
  P("forain", "Le vieux forain arrive", 4, 0, (c) => v([mel(-0.35, 0.05, lisse(c.p)), 2.05, mel(7.9, 7.3, lisse(c.p))], [mel(0.1, 0.35, lisse(c.p)), 2.2, 3.3], mel(49, 44, c.p), NUIT, { sy: 0.41, flou: 0.0035 })),
  // 10 — les autres soirs : la pince, le même éléphant
  P("meme", "Toujours le même", 4, 8, (c) => v([mel(0.62, 0.55, c.p), mel(2.1, 2.2, c.p), mel(-1.75, -1.5, lisse(c.p))], [0.66, 2.2, 1.2], 50, BLEU, { sy: 0.4, flou: 0.0035, focus: 2.6 })),
  // 11 — très gros plan : quarante-deux pièces, une par une
  P("tirelire", "Quarante-deux pièces", 5, 0, (c) => v([mel(2.28, 2.16, c.p), mel(1.98, 1.9, c.p), mel(2.9, 2.78, lisse(c.p))], [FENTE[0] - 0.08, FENTE[1] + 0.04, FENTE[2] + 0.12], 55, NEON, { gros: true, sy: 0.32, sx: 0.57, flou: 0.0055 })),
  // 12 — et moi, j'avais rien vu
  P("rienVu", "Lenny n'a rien vu", 5, 5, (c) => v([mel(-2.95, -2.75, lisse(c.p)), 1.78, mel(8.4, 8.1, c.p)], [-1.72, 1.74, 5.65], 47, BLEU, { sx: 0.33, sy: 0.4, flou: mel(0.0025, 0.004, c.p) })),
  // 13 — gros plan : une pièce, une seule
  P("piece", "Une seule pièce", 6, 0, (c) => { const k = lisse((c.T - E(D(c)).seule + 0.1) / 0.35), pos: V3 = [mel(0.72, 0.62, c.p), 2.0, mel(5.75, 5.5, lisse(c.p))]; return v(pos, [0.38, mel(1.88, 1.98, k), 3.6], 42, NUIT, { gros: true, sy: 0.42, flou: 0.006, focus: mel(dist(pos, [0.34, 1.62, 4.1]), dist(pos, [0.38, 2.05, 3.55]), k) }); }),
  // 14 — il joue
  P("joue", "Alors j'ai joué", 6, 7, (c) => v([mel(-0.85, -0.62, lisse(c.p)), 2.12, mel(0.62, 0.78, c.p)], [1.05, 2.03, 2.52], 46, NEON, { sy: 0.4, sx: 0.44, flou: 0.0035 })),
  // 15 — elle descend sur lui
  P("descend", "La pince descend", 7, 0, (c) => v([mel(0.98, 0.86, c.p), mel(3.95, 3.75, lisse(c.p)), 1.22], [0.05, mel(2.9, 2.75, c.p), 0.1], 60, NEON, { sy: 0.42, flou: 0.003 })),
  // 16 — elle le chope
  P("chope", "Chopé par la capuche", 7, 3, (c) => { const m = levee(D(c), c.T); return v(plus([mel(-1.0, -0.75, c.p), 2.25, mel(4.7, 4.4, lisse(c.p))], secousse(c.T, c.T > E(D(c)).chope ? 0.014 : 0.004)), [0.05, 2.62 + 0.75 * m, 0.15], 45, NEON, { sy: 0.4, flou: 0.0025 }); }),
  // 17 — allez, allez, allez : trois crans
  P("allez", "Allez, allez, allez…", 7, 11, (c) => {
    const a = E(D(c)).allez, n = c.T < a[1] - 0.05 ? 0 : c.T < a[2] - 0.05 ? 1 : 2;
    return v(plus([1.16, 1.98, [0.2, 0.42, 0.62][n] + 0.06 * c.p], secousse(c.T, 0.012 + 0.006 * n)), [1.05, [1.98, 2.03, 2.08][n], 2.52], [44, 34, 23][n], NEON, { gros: true, sy: 0.41, flou: 0.007 });
  }),
  // 18 — L'EFFET : la vitre éclate vers nous
  P("boum", "Et là, tout a pété", 8, 0, (c) => {
    const e = E(D(c));
    if (c.T < e.boum - 0.46) return v(plus([mel(0.42, 0.25, c.p), 2.98, mel(3.75, 3.4, c.p)], secousse(c.T, 0.03)), [0.02, 3.18, 0.4], 42, NEON, { sy: 0.42, flou: 0.003 });
    const k = lisse((c.T - e.boum + 0.1) / 1.2), s = secousse(c.T, 0.09 * Math.exp(-Math.max(0, c.T - e.boum) / 0.3) * (c.T > e.boum ? 1 : 0.2));
    return v(plus([mel(0.75, 0.35, k), mel(1.25, 1.5, k), mel(8.5, 9.3, k)], s), [mel(0.7, 0.4, k), mel(1.95, 1.9, k), 3.6], mel(50, 55, k), NEON, { sy: 0.44, flou: 0.0025, focus: mel(5.2, 4.2, k) });
  }),
  // 19 — des peluches partout
  P("partout", "Des peluches partout", 9, 0, (c) => v([mel(3.55, 3.2, lisse(c.p)), mel(2.2, 1.95, c.p), mel(8.8, 8.3, lisse(c.p))], [mel(1.05, 0.9, c.p), 1.65, 4.5], 48, NUIT, { sy: 0.43, flou: 0.003 })),
  // 20 — et au milieu, lui
  P("lui", "Au milieu, lui", 9, 4, (c) => { const k = lisse((c.T - E(D(c)).sort) / 1.6); return v([mel(-0.35, 0.12, k), mel(1.95, 1.75, k), mel(7.6, 6.0, k)], [0, mel(1.75, 1.72, k), 2.85], 45, NUIT, { sy: 0.42, flou: 0.0035 }); }),
  // 21 — très gros plan : une seule oreille
  P("oreille", "Une seule oreille", 9, 15, (c) => { const g = gastonTendu(D(c), c.T), k = lisse(c.p * 1.1); return v([mel(0.62, -0.42, k), 1.86, 4.98], [mel(0.16, 0.0, k), g.p[1] + 0.6, 3.5], 36, DOUX, { gros: true, sy: 0.43, flou: 0.008 }); }),
  // 22 — gros plan : le visage de Lenny s'effondre
  P("gaston", "C'était Gaston", 9, 18, (c) => v([mel(0.1, 0.18, c.p), 2.02, mel(3.0, 3.3, lisse(c.p))], [0.3, 2.1, 5.05], 39, DOUX, { gros: true, sy: 0.365 })),
  // 23 — l'été d'avant : la brocante
  P("vendu", "Je l'avais vendu", 10, 0, (c) => { const k = lisse(c.p * 1.1); return v([mel(0.55, 0.3, k), mel(2.25, 2.05, k), mel(5.0, 3.75, k)], [mel(0.42, 0.12, k), mel(1.85, 1.72, k), -0.5], 54, ETE, { sy: 0.4, flou: 0.0028 }); }),
  // 24 — très gros plan : deux euros ; puis Lenny, fier
  P("deuxEuros", "Deux euros", 10, 11, (c) => {
    const e = E(D(c));
    if (c.T < e.grand - 0.06) return v([mel(-0.62, -0.5, c.p), 1.62, mel(1.7, 1.6, c.p)], [-0.18, 1.14, 0.3], 34, ETE, { gros: true, sy: 0.42, flou: 0.007 });
    return v([mel(0.95, 0.85, c.p), 1.98, mel(1.35, 1.2, c.p)], [0.03, 2.08, -0.98], 53, ETE, { sx: 0.66, sy: 0.4, flou: 0.004 });
  }),
  // 25 — pourquoi t'as rien dit ?
  P("pourquoi", "Pourquoi t'as rien dit ?", 11, 0, (c) => {
    const k = lisse((c.T - E(D(c)).parceQue + 0.35) / 0.7);
    return v(mel3([0.34, 1.7, 8.1], [-0.2, 1.5, 6.55], k), mel3([0.22, 1.62, 4.4], [0.84, 1.44, 4.34], k), mel(41, 37, k), DOUX, { sy: 0.41, flou: mel(0.0035, 0.007, k) });
  }),
  // 26 — la nuit : l'un sous l'autre, tous les deux éveillés
  P("nuit", "J't'entends, la nuit", 11, 14, (c) => v([mel(1.55, 1.25, lisse(c.p)), mel(2.7, 2.5, c.p), mel(3.1, 2.8, c.p)], [-0.55, mel(2.75, 2.6, c.p), -1.7], 62, BLEU, { sy: 0.4, flou: 0.0018 })),
  // 27 — gros plan : il lui donne Gaston
  P("dormais", "Avec Gaston, tu dormais", 11, 17, (c) => { const k = lisse((c.T - E(D(c)).donne - 0.45) / 0.7); return v(mel3([0.07, 1.6, 6.9], [0.72, 1.62, 6.95], k), mel3([0.82, 1.42, 4.34], [-0.24, 1.72, 4.55], k), 42, DOUX, { gros: true, sy: 0.4, flou: 0.006 }); }),
  // 28 — le câlin dans la neige
  P("calin", "Le câlin", 12, 0, (c) => v([mel(0.95, 0.35, lisse(c.p)), 1.72, mel(7.5, 7.0, lisse(c.p))], [0.04, 1.6, 4.42], 41, DOUX, { sy: 0.41, flou: 0.0055 })),
  // 29 — il éteint
  P("eteint", "J'ai éteint mon téléphone", 12, 7, (c) => v([mel(0.7, 0.45, lisse(c.p)), 1.85, mel(2.75, 2.45, lisse(c.p))], [0.38, 1.86, -0.4], 46, DOUX, { sx: 0.6, sy: 0.41, flou: 0.0035 })),
  // 30 — vus de haut, Gaston au milieu
  P("milieu", "Gaston au milieu", 12, 14, (c) => v([mel(1.5, 1.25, lisse(c.p)), mel(4.1, 3.8, lisse(c.p)), -1.5], [-0.75, 0.9, -1.6], 46, DOUX, { sy: 0.4, flou: 0.0015 })),
  // 31 — la question, par la fenêtre
  P("question", "La question", 13, 0, (c) => { const k = lisse(Math.min(1, (c.T - t(D(c), 13, 0) + 0.2) / 3.3)); return v(mel3([0.8, 2.95, 2.5], [1.9, 3.2, 7.7], k), mel3([-0.85, 1.15, -1.55], [-0.7, 1.3, -1.6], k), mel(41, 40, k), { ...DOUX, expo: 1.42 }, { sy: 0.42, flou: 0.0018, focus: mel(4.8, 9.8, k) }); }),
];
