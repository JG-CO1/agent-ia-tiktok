/** « Planétarium » — 32 plans, coupes sur les mots. Cadres 1080×1920 : personnages entiers, rien d'important entre 62 % et 78 % (sous-titres). */
import type { EtatA } from "../atelier/Scene";
import type { Donnees } from "../atelier/temps";
import { P, lisse, mel, mel3, secousse, viser, type V3 } from "../cam";
import type { PlanGen } from "../../types";
import type { ReglageCine } from "../../cinema";
import { GRILLE, luxGrille } from "./effets";
import { P_ALLUME, P_ECOUTE, PN, grimpe, marcheRangee } from "./acteurs";
import { parcouru } from "../physique/mouvement";
import { BOITE, DERNIERS, E, GAMIN, HP, PETITE, surPlateau } from "./histoire";

const D = (c: { data: unknown }) => c.data as Donnees;
type Et = Partial<ReglageCine>;
// Étalonnages : ciel bleu profond et peau dorée en semaine, bleu argent le samedi, noir bleuté lisible, puis la clarté des téléphones
const JOUR: Et = { chaud: 0.03, sat: 1.13, contraste: 1.05, bloom: 0.16, seuil: 1.45, vignette: 0.26, expo: 1.1, ombres: [0.95, 0.97, 1.08], lumieres: [1.03, 1, 0.96] };
const SAM: Et = { chaud: 0.0, sat: 1.14, contraste: 1.06, bloom: 0.18, seuil: 1.4, vignette: 0.28, expo: 1.1, ombres: [0.93, 0.97, 1.1] };
const NOIR: Et = { chaud: -0.03, sat: 1.1, contraste: 1.06, bloom: 0.18, seuil: 1.3, vignette: 0.34, expo: 1.22, ombres: [0.92, 0.97, 1.14], lumieres: [0.98, 1, 1.04] };
const TELS: Et = { chaud: -0.01, sat: 1.12, contraste: 1.05, bloom: 0.2, seuil: 1.35, vignette: 0.28, expo: 1.18, ombres: [0.94, 0.98, 1.12] };
const DORE: Et = { chaud: 0.06, sat: 1.12, contraste: 1.04, bloom: 0.17, seuil: 1.45, vignette: 0.28, expo: 1.12, ombres: [0.99, 0.97, 1.05], lumieres: [1.04, 1, 0.94] };
const JADIS: Et = { chaud: 0.12, sat: 0.92, contraste: 1.02, bloom: 0.24, seuil: 1.2, vignette: 0.42, expo: 1.16, ombres: [1.06, 0.99, 0.9], lumieres: [1.06, 1, 0.88] };
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** Plan : caméra en `pos`, sujet net en `s`, placé à (sx, sy) de l'écran. */
const v = (pos: V3, s: V3, fov: number, et: Et, o: { sx?: number; sy?: number; flou?: number; texte?: number; focus?: number } = {}): EtatA => ({
  cam: viser(pos, s, fov, o.sx ?? 0.5, o.sy ?? 0.42), texte: o.texte ?? 0, cine: { focus: o.focus ?? dist(pos, s), ouverture: 0.0004, flou: o.flou ?? 0.0036, ...et },
});
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** Point à la distance r, azimut a (degrés) d'un sujet, `y` au-dessus. */
const au = (p: V3, a: number, r: number, y: number): V3 => [p[0] + r * Math.sin((a * Math.PI) / 180), p[1] + y, p[2] + r * Math.cos((a * Math.PI) / 180)];
const vif = (k: number) => 1 - (1 - Math.min(1, Math.max(0, k))) ** 2.4;
const PM = surPlateau(1.74), H1 = (p: V3, y: number): V3 => [p[0], p[1] + y, p[2]];
const tremble = (T: number, a: number): V3 => secousse(T, a);

export const PLANS_PLANETARIUM: PlanGen[] = [
  P("devisse", "Mamie dévisse une étoile énorme, le vide dessous", 0, 0, (c) => { const k = vif(c.t / 0.95); return v(plus(au(PM, mel(-22, -12, k), mel(4.5, 5.7, k), mel(2.5, 3.3, k)), tremble(c.T, 0.012)), H1(PM, mel(2.15, 1.75, k)), mel(58, 76, k), JOUR, { sx: mel(0.5, 0.5, k), sy: mel(0.42, 0.44, k), flou: 0.0014, texte: c.T < 1.32 ? 1 : 1 - lisse((c.T - 1.32) / 0.18) }); }),
  P("pop", "L'étoile sort du ciel", 0, 4, (c) => v(au(PM, mel(-66, -58, lisse(c.p)), mel(4.9, 4.5, vif(c.p)), -0.6), H1(PM, 1.9), 62, JOUR, { sy: 0.44, flou: 0.002 })),
  P("recule", "La caméra recule : un planétarium", 1, 0, (c) => { const g = grimpe(6.6 + 1.5 * c.t, c.T).p, k = lisse((c.t + 0.1) / 1.5); return v(mel3(au(g, 62, 5.0, 1.5), [-1.7, 9.7, 11.4], k), mel3(H1(g, 1.3), [1.5, 6.0, -5.5], k), mel(54, 76, k), JOUR, { sy: mel(0.42, 0.46, k), flou: mel(0.003, 0.0008, k) }); }),
  P("tourne", "Elle visse la neuve, et hop", 1, 4, (c) => v(au(PM, mel(-46, -36, lisse(c.p)), mel(5.6, 5.3, lisse(c.p)), 0.9), H1(PM, 1.95), 60, JOUR, { sy: 0.44, flou: 0.002 })),
  P("trois", "Son métier, trois mille ampoules", 1, 8, (c) => { const e = E(D(c)), k = lisse((c.T - e.onde + 0.75) / 0.85); return v(mel3([1.1, 1.9, 3.3], [0.9, 1.15, 4.2], k), mel3([1.62, 1.3, -4.6], [1.5, 5.9, -8.6], k), mel(64, 82, k), JOUR, { sy: mel(0.5, 0.45, k), flou: mel(0.003, 0.0006, k) }); }),
  P("grille", "Une étoile grille, elle monte", 1, 19, (c) => {
    const e = E(D(c)); if (c.T < e.clip - 0.12) return v(plus([4.15, 11.0, -12.7], tremble(c.T, 0.02 * (1 - luxGrille(D(c), c.T)))), mel3(GRILLE, [4.6, 2.2, -6.6], 0.6), 62, JOUR, { sy: 0.42, flou: 0.0024, focus: 8 });
    const k = lisse((c.T - e.clip) / 1.1); return v([mel(-1.7, -2.1, k), mel(2.9, 3.2, k), mel(-7.9, -7.8, k)], [3.28, mel(1.88, 2.25, k), -5.5], 62, JOUR, { sy: 0.45 });
  }),
  P("age", "Soixante-dix-neuf ans, sur un pied", 2, 0, (c) => v(au(PM, mel(-98, -84, lisse(c.p)), mel(5.7, 5.2, lisse(c.p)), mel(0.5, 1.0, lisse(c.p))), H1(PM, 1.7), 60, JOUR, { sy: 0.45, flou: 0.002 })),
  P("sandwich", "Un sandwich, les pieds dans le vide", 2, 5, (c) => v(au(PM, mel(9, 4, lisse(c.p)), mel(4.9, 4.6, lisse(c.p)), mel(1.25, 1.45, lisse(c.p))), H1(surPlateau(1.0), 0.55), 64, JOUR, { sy: 0.38, flou: 0.0008 })),
  P("toucher", "Le droit de toutes les toucher", 3, 0, (c) => { const s = parcouru(marcheRangee(D(c)), c.T); return v([mel(0.3, 0.9, lisse(c.p)), 3.5, -9.2], [-3.1 + 0.62 * s, 2.9, -15.1], 56, JOUR, { sy: 0.43, sx: 0.35, flou: 0.003 }); }),
  P("sauf", "Sauf une, au-dessus de la porte", 3, 7, (c) => { const e = E(D(c)), k = lisse((c.T - e.doigt - 0.55) / 1.3); return v([mel(1.0, 1.7, k), mel(3.3, 3.6, k), mel(-9.4, -10.6, k)], [mel(-0.5, -0.62, k), mel(3.05, 3.15, k), -15.05], mel(51, 50, k), DORE, { sy: mel(0.42, 0.44, k), flou: 0.0036 }); }),
  P("pasCelle", "Pas celle-là, ma puce", 3, 15, (c) => v([mel(-0.9, -1.2, lisse(c.p)), 3.4, mel(-9.0, -9.4, lisse(c.p))], [0.02, 3.0, -15.0], 51, DORE, { sy: 0.43 })),
  P("photo", "La photo de papi dans la caisse", 4, 0, (c) => v([mel(2.3, 2.0, lisse(c.p)), 3.8, mel(-9.0, -9.5, lisse(c.p))], [0.85, 2.8, -15.0], 53, DORE, { sy: 0.44 })),
  P("samedi", "Samedi, deux cents personnes", 4, 3, (c) => { const k = lisse(c.p); return v([mel(-1.0, 1.7, k), mel(1.75, 5.3, k), mel(-1.5, 0.5, k)], [mel(-3.0, -4.3, k), mel(1.2, 1.4, k), mel(-7.0, -6.4, k)], mel(56, 74, k), SAM, { sy: 0.46, flou: mel(0.003, 0.001, k) }); }),
  P("enHaut", "Mamie tout en haut, et clac", 4, 12, (c) => {
    const e = E(D(c)); if (c.T < e.coup - 0.12) { const k = lisse(c.t / 2.4); return v([mel(-6.4, -5.7, k), mel(3.3, 3.7, k), mel(8.6, 7.7, k)], [1.0, 13.2, -1.2], mel(62, 56, k), c.T < e.clac ? SAM : NOIR, { sy: 0.4, flou: 0.0012 }); }
    const k = lisse((c.T - e.coup + 0.12) / 1.5); return v([mel(4.4, 5.0, k), mel(15.0, 15.2, k), mel(-6.9, -7.0, k)], H1(PN, 1.0), mel(64, 60, k), NOIR, { sy: 0.42, flou: 0.0012 });
  }),
  P("plusCiel", "Plus de ciel : elle serre le barreau", 5, 3, (c) => v(plus(au(PN, mel(172, 164, lisse(c.p)), mel(4.7, 4.1, lisse(c.p)), 1.7), tremble(c.T, 0.008)), H1(PN, 1.15), 56, NOIR, { sy: 0.44 })),
  P("entendue", "Maya l'entend dans le noir", 6, 0, (c) => v(au(P_ECOUTE, mel(-52, -42, lisse(c.p)), mel(4.7, 4.3, lisse(c.p)), 1.75), H1(P_ECOUTE, 1.25), 52, NOIR, { sy: 0.43 })),
  P("respire", "Elle respire trop fort", 6, 5, (c) => v(plus(au(PN, mel(186, 178, lisse(c.p)), mel(4.6, 3.9, lisse(c.p)), mel(0.9, 1.1, lisse(c.p))), tremble(c.T, 0.008)), H1(PN, 1.1), 56, NOIR, { sy: 0.44 })),
  P("mayaOu", "Maya, t'es où ?", 6, 9, (c) => { const e = E(D(c)), k = lisse(c.t / 1.5), p = plus(au(PN, 150, mel(4.6, 4.2, k), 1.9), tremble(c.T, 0.006)); if (c.T < e.appel2 + 0.02) return v(p, H1(PN, 1.15), 54, NOIR, { sy: 0.43 }); const q = lisse((c.T - e.appel2) / 1.2); return v(plus(au(PN, 142, mel(3.2, 2.9, q), 1.75), tremble(c.T, 0.005)), H1(PN, 1.5), 50, NOIR, { sy: 0.42, flou: 0.005 }); }),
  P("jamais", "La petite étoile ne s'éteint jamais", 7, 0, (c) => { const e = E(D(c)), k = lisse((c.T - e.fil) / 0.7); return v(mel3([3.3, 2.1, -10.3], [2.5, 2.35, -13.1], k), mel3([-0.45, 2.1, -14.9], BOITE, k), mel(52, 46, k), DORE, { sy: mel(0.43, 0.45, k), flou: 0.004 }); }),
  P("papi", "Papi qui l'avait mise", 7, 11, (c) => v([mel(0.7, 0.4, lisse(c.p)), 3.0, mel(-9.0, -9.5, lisse(c.p))], [0.32, 2.35, -15.0], 52, JADIS, { sy: 0.42, flou: 0.003 })),
  P("noir", "Elle a peur du noir, depuis toujours", 7, 17, (c) => { const e = E(D(c)); if (c.T < e.toujours) { const k = lisse(c.p * 1.3); return v(au(PN, mel(140, 152, k), mel(6.4, 5.0, k), mel(2.6, 2.2, k)), H1(PN, 1.0), 56, NOIR, { sy: 0.43, flou: 0.002 }); } const k = lisse((c.T - e.toujours) / 1.2); return v([mel(1.9, 1.5, k), 2.7, mel(4.6, 4.1, k)], [0.05, 1.35, -1.6], 48, NOIR, { sy: 0.44 }); }),
  P("morte", "Et la pile, elle était morte", 7, 28, (c) => { const k = lisse(c.p); return v([mel(-4.0, -3.7, k), mel(1.9, 2.1, k), mel(-12.4, -12.0, k)], [0.72, 2.25, -14.75], mel(64, 62, k), NOIR, { sx: 0.53, sy: 0.44, flou: 0.0024 }); }),
  P("allume", "J'ai allumé mon téléphone", 8, 0, (c) => { const k = lisse((c.T - E(D(c)).ecran) / 0.9); return v(au(P_ALLUME, mel(-8, -20, k), mel(4.2, 4.6, k), mel(1.5, 1.7, k)), H1(P_ALLUME, mel(1.2, 1.45, k)), mel(50, 56, k), TELS, { sy: 0.43 }); }),
  P("point", "Un petit point dans tout le noir", 8, 5, (c) => v([mel(-3.9, -4.3, c.p), 14.6, mel(5.6, 6.1, c.p)], [1.3, 7.8, -4.4], 76, NOIR, { sy: 0.47, flou: 0.0004 })),
  P("gamin", "Un gamin allume le sien", 9, 0, (c) => { const e = E(D(c)), k = lisse((c.T - e.autre1 + 0.35) / 1.5); return v(mel3([0.05, 2.05, -2.5], [-0.9, 4.2, -0.6], k), mel3([2.15, 1.2, -7.0], [1.55, 1.0, -8.0], k), mel(62, 63, k), TELS, { sy: mel(0.44, 0.47, k), flou: mel(0.003, 0.0012, k) }); }),
  P("effet", "Deux cents étoiles s'allument en bas", 9, 13, (c) => { const k = lisse(c.p); return v([mel(-5.5, -6.7, k), mel(14.0, 13.7, k), mel(1.7, 3.6, k)], [1.3, mel(10.6, 9.4, k), -3.4], mel(72, 80, k), TELS, { sy: 0.45, flou: 0.0004 }); }),
  P("regarde", "Elle a regardé", 10, 0, (c) => v(au(PN, mel(158, 150, lisse(c.p)), mel(4.2, 3.7, lisse(c.p)), 1.5), H1(PN, 1.25), 54, TELS, { sy: 0.43 })),
  P("enBas", "Le ciel, il était en bas", 10, 3, (c) => { const k = lisse(c.p), a = mel(196, 268, k); return v(au(PN, a, mel(2.3, 2.9, k), mel(5.4, 11.5, k)), [PN[0] + 0.1, HP + 0.5, PN[2] + 0.05], mel(66, 62, k), TELS, { sy: 0.46, flou: 0.0003 }); }),
  P("tousLa", "Vous êtes tous là", 10, 9, (c) => { const e = E(D(c)); if (c.T < e.lache + 0.95) { const k = lisse(c.t / 2.2); return v(au(PN, mel(164, 152, k), mel(4.5, 3.9, k), mel(2.5, 2.3, k)), H1(PN, 1.2), 54, TELS, { sy: 0.43 }); } const k = lisse((c.T - e.lache - 0.95) / 0.9), g = GAMIN.p; return v([g[0] - mel(2.35, 2.2, k), 2.2, g[2] + mel(3.8, 3.5, k)], [g[0] - 0.05, 1.05, g[2]], 50, TELS, { sy: 0.44 }); }),
  P("lendemain", "Le lendemain, la pile", 11, 0, (c) => v([mel(4.6, 4.2, lisse(c.p)), 2.7, mel(-9.9, -10.4, lisse(c.p))], [0.72, 2.15, -14.95], 54, DORE, { sy: 0.43 })),
  P("deuxieme", "Une deuxième, juste à côté", 11, 6, (c) => { const e = E(D(c)), k = lisse((c.T - e.cote) / 0.8); return v([mel(-2.5, -1.7, k), mel(3.2, 3.6, k), mel(-9.2, -10.2, k)], [mel(1.3, 0.86, k), mel(2.45, 2.9, k), -14.9], mel(52, 48, k), DORE, { sy: 0.44 }); }),
  P("question", "Et toi, c'est qui, ta petite lumière ?", 12, 0, (c) => { const k = lisse(c.p), a = DERNIERS[0].p, b = DERNIERS[1].p, m: V3 = [(a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2]; return v([m[0] - mel(0.35, 0.15, k), mel(2.75, 2.6, k), m[2] + mel(5.6, 5.0, k)], [m[0] + 0.32, 1.65, m[2] - 0.5], 56, DORE, { sy: 0.44, flou: 0.0022 }); }),
];
export { PETITE };
