/** « La mer a sonné » (maree) — 34 plans, coupes sur les mots. La mer se joue en entier : pied, corps, crête. Cadres 1080×1920 : rien d'important sous 62 % (sous-titres). */
import type { PlanGen } from "../../types";
import type { ReglageCine } from "../../cinema";
import type { EtatA } from "../atelier/Scene";
import { P, lisse, mel, mel3, secousse, viser } from "../cam";
import { E, borne, k01, solVille, trajetMamie, type Donnees, type V3 } from "./histoire";
import { devantLila } from "./jeu";

const D = (c: { data: unknown }) => c.data as Donnees;
type Et = Partial<ReglageCine>;
const JOUR: Et = { chaud: 0.02, sat: 1.12, contraste: 1.06, bloom: 0.1, seuil: 1.7, vignette: 0.24, expo: 1.08, ombres: [0.94, 0.98, 1.08] };
const DEDANS: Et = { chaud: 0.03, sat: 1.12, contraste: 1.06, bloom: 0.12, seuil: 1.6, vignette: 0.28, expo: 1.16, lumieres: [1.03, 1, 0.96], ombres: [0.96, 0.97, 1.07] };
const PAIN: Et = { chaud: 0.05, sat: 1.1, contraste: 1.05, bloom: 0.12, seuil: 1.6, vignette: 0.26, expo: 1.1 };
const SOIR: Et = { chaud: 0.05, sat: 1.12, contraste: 1.05, bloom: 0.15, seuil: 1.5, vignette: 0.34, expo: 1.24, lumieres: [1.05, 1, 0.92], ombres: [0.92, 0.94, 1.12] };
const SOUVENIR: Et = { chaud: 0.08, sat: 1.02, contraste: 1.03, bloom: 0.18, seuil: 1.35, vignette: 0.36, expo: 1.12, lumieres: [1.06, 1.01, 0.9], ombres: [1.02, 0.98, 0.95] };
const GRAND: Et = { chaud: 0.02, sat: 1.14, contraste: 1.08, bloom: 0.14, seuil: 1.6, vignette: 0.24, expo: 1.1, ombres: [0.9, 0.98, 1.12] };
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
type O = { sx?: number; sy?: number; gros?: boolean; flou?: number; texte?: number; focus?: number };
/** Plan : caméra en `pos`, sujet net en `s`, placé à (sx, sy) de l'écran ; `gros` = arrière-plan très flou. */
const v = (pos: V3, s: V3, fov: number, et: Et, o: O = {}): EtatA => ({ cam: viser(pos, s, fov, o.sx ?? 0.5, o.sy ?? 0.42), texte: o.texte ?? 0, cine: { focus: o.focus ?? dist(pos, s), ouverture: o.gros ? 0.0009 : 0.0004, flou: o.flou ?? (o.gros ? 0.009 : 0.004), ...et } });
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const m3 = (a: V3, b: V3, k: number) => mel3(a, b, k);

export const PLANS_MAREE: PlanGen[] = [
  // 0 — la mer est à la porte ; Lila cache un coquillage derrière son dos
  P("sonne", "La mer a sonné chez moi", 0, 0, (c) => { const z = 1 - Math.exp(-c.T / 0.32); return v(plus([mel(0.1, -0.35, z), mel(2.4, 2.0, z), mel(-4.6, -6.3, z)], secousse(c.T, 0.006 * (1 - z))), [mel(0.05, 0.24, z), mel(2.35, 1.95, z), mel(0.4, -0.4, z)], mel(50, 52, z), DEDANS, { sy: 0.45, flou: 0.002, focus: 5.4, texte: c.T < 0.92 ? 1 : 0 }); }),
  // 1 — sous le linteau : une goutte étirée comme un doigt sur la cloche
  P("doigt", "Une goutte sur la cloche", 0, 4, (c) => v([mel(0.35, 0.1, lisse(c.p)), mel(2.3, 2.5, lisse(c.p)), mel(-1.9, -1.55, lisse(c.p))], [-0.34, 3.02, 0.6], 60, DEDANS, { sy: 0.44, flou: 0.003 })),
  // 2 — elle voulait son coquillage : elle se penche d'un côté, Lila se tourne de l'autre
  P("voulait", "Elle voulait son coquillage", 0, 7, (c) => v([mel(0.7, -0.5, lisse(c.p)), mel(2.75, 2.95, lisse(c.p)), mel(-6.1, -5.8, lisse(c.p))], [0.0, 1.85, -0.4], 52, DEDANS, { sy: 0.45, flou: 0.0022, focus: 4.4 })),
  // 3 — le panneau
  P("regle", "La règle n°25", 1, 0, (c) => v([mel(0.3, -0.2, lisse(c.p)), mel(1.8, 1.95, lisse(c.p)), mel(-9.6, -8.8, lisse(c.p))], [-0.5, 1.85, 0], 42, JOUR, { sy: 0.44, flou: 0.003 })),
  // 4 — même pas un caillou
  P("caillou", "Même pas un caillou", 1, 7, (c) => v([mel(-0.9, -0.3, lisse(c.p)), mel(1.6, 1.8, lisse(c.p)), mel(-7.9, -7.2, lisse(c.p))], [0.98, 1.75, 1.8], 42, JOUR, { sy: 0.44, flou: 0.003, focus: 6.9 })),
  // 5 — sinon elle vient le chercher : elle remonte la rue et attend au passage piéton
  P("remonte", "Elle remonte la rue", 1, 17, (c) => v([mel(1.9, 1.3, lisse(c.p)), mel(2.8, 2.5, lisse(c.p)), mel(1.75, 2.2, lisse(c.p))], [-0.1, mel(0.9, 1.35, lisse(c.p)), 9.5], 48, JOUR, { sy: 0.45, flou: 0.003 })),
  // 6 — chez toi (elle se penche vers nous)
  P("chez", "Chez toi", 1, 21, (c) => v([0.1, mel(2.1, 2.2, lisse(c.p)), mel(-5.2, -4.4, lisse(c.p))], [0, 2.35, 0.2], 46, DEDANS, { sy: 0.42, flou: 0.003 })),
  // 7 — le voisin vide ses baskets
  P("baskets", "Du sable dans ses baskets", 2, 0, (c) => v([mel(0.9, 0.35, lisse(c.p)), mel(1.95, 1.85, lisse(c.p)), mel(8.2, 7.5, lisse(c.p))], [0.2, 2.25, -0.2], 50, PAIN, { sy: 0.5, flou: 0.0025 })),
  // 8 — y'a du parquet !
  P("parquet", "Y'a du parquet !", 2, 10, (c) => v([mel(-2.1, -1.7, lisse(c.p)), mel(1.85, 1.95, lisse(c.p)), mel(7.2, 6.7, lisse(c.p))], [0.2, 2.3, -0.1], 52, PAIN, { sy: 0.5, flou: 0.003 })),
  // 9 — la boulangère avait pris un galet
  P("boulangere", "La boulangère et le galet", 3, 0, (c) => v([mel(-5.2, -4.6, lisse(c.p)), mel(2.5, 2.4, lisse(c.p)), mel(5.8, 5.2, lisse(c.p))], [-2.1, 1.95, -0.7], 48, PAIN, { sy: 0.46, flou: 0.0028 })),
  // 10 — la mer fait la queue
  P("queue", "Elle fait la queue", 3, 8, (c) => v([mel(-5.6, -5.2, lisse(c.p)), mel(2.2, 2.3, lisse(c.p)), mel(7.0, 6.7, lisse(c.p))], [1.0, 1.95, 0.95], 50, PAIN, { sy: 0.44, flou: 0.0022 })),
  // 11 — un client regarde le poisson, le poisson regarde le client
  P("monde", "Le client et le poisson", 3, 15, (c) => v([mel(0.7, 0.9, lisse(c.p)), 2.35, mel(6.4, 6.0, lisse(c.p))], [1.32, 2.2, 0.95], 44, PAIN, { sy: 0.4, flou: 0.004 })),
  // 12 — moi j'avais pris un coquillage
  P("pris", "J'avais pris un coquillage", 4, 0, (c) => v([mel(-0.5, -0.1, lisse(c.p)), mel(1.95, 2.0, lisse(c.p)), mel(-6.4, -6.0, lisse(c.p))], [0.12, 1.85, -1.0], 48, DEDANS, { sy: 0.45, flou: 0.0024, focus: 4.4 })),
  // 13 — ma mamie au téléphone
  P("mamie", "Ma mamie, de l'autre côté de la mer", 4, 8, (c) => v([mel(-0.4, 0.1, lisse(c.p)), mel(2.1, 2.05, lisse(c.p)), mel(6.0, 5.5, lisse(c.p))], [0.85, 1.75, -0.4], 42, SOIR, { sy: 0.44, flou: 0.0028 })),
  // 14 — jamais vue en vrai
  P("jamais", "Jamais vue en vrai", 4, 19, (c) => v([mel(2.9, 2.6, lisse(c.p)), mel(2.2, 2.3, lisse(c.p)), mel(4.3, 4.0, lisse(c.p))], [0.75, 1.95, -0.6], 42, SOIR, { sy: 0.44, flou: 0.003 })),
  // 15 — le coquillage à la même oreille
  P("oreille", "J'croyais qu'j'allais l'entendre", 4, 24, (c) => { const k = lisse(borne((c.T - E(D(c)).porte) / 2.2)); return v(m3([0.2, 2.0, 5.2], [0.55, 2.05, 3.6], k), [0.95, mel(1.75, 1.95, k), 0], mel(42, 40, k), SOIR, { sy: 0.42, flou: mel(0.003, 0.006, k) }); }),
  // 16 — tiens. pardon.
  P("rends", "Tiens. Pardon.", 5, 0, (c) => v([mel(-0.9, -0.3, lisse(c.p)), mel(2.0, 1.95, lisse(c.p)), mel(11.4, 10.6, lisse(c.p))], [0.12, 1.95, 1.75], 40, JOUR, { sy: 0.45, flou: 0.003 })),
  // 17 — mais elle part pas
  P("part", "Elle part pas", 5, 5, (c) => v([mel(-4.0, -3.5, lisse(c.p)), mel(2.1, 2.0, lisse(c.p)), mel(8.0, 7.5, lisse(c.p))], [-0.12, 1.95, 1.75], 46, JOUR, { sy: 0.45, flou: 0.0024 })),
  // 18 — elle goutte (large, le malaise)
  P("goutte", "Elle goutte", 5, 11, (c) => v([0.35, 1.75, mel(13.6, 13.0, lisse(c.p))], [0.12, 1.75, 1.75], 42, JOUR, { sy: 0.46, flou: 0.002 })),
  // 19 — la bouteille
  P("bouteille", "Elle m'tend une bouteille", 6, 0, (c) => v([mel(-6.4, -5.8, lisse(c.p)), mel(2.5, 2.35, lisse(c.p)), mel(3.6, 3.3, lisse(c.p))], [0.35, 2.0, 1.75], 42, JOUR, { sy: 0.44, flou: 0.003 })),
  // 20 — la lettre
  P("ecriture", "C'est mon écriture", 6, 9, (c) => v(devantLila([mel(0.05, 0.0, lisse(c.p)), mel(2.78, 2.62, lisse(c.p)), mel(0.68, 0.7, lisse(c.p))]), devantLila([0, 1.2, 1.1]), 54, JOUR, { gros: true, sy: 0.42, flou: 0.003 })),
  // 21 — de quand j'avais six ans
  P("sixans", "J'avais six ans", 6, 12, (c) => v([mel(2.4, 1.9, lisse(c.p)), mel(1.75, 1.8, lisse(c.p)), mel(7.3, 6.7, lisse(c.p))], [-0.85, 1.6, 1.8], 40, JOUR, { sy: 0.42, flou: 0.0035 })),
  // 22 — la jetée : l'immensité
  P("jetee", "Chère mer", 7, 0, (c) => v([mel(3.4, 2.9, lisse(c.p)), mel(3.4, 3.0, lisse(c.p)), mel(-6.4, -5.6, lisse(c.p))], [0.35, 1.9, 0.6], 46, SOUVENIR, { sy: 0.46, flou: 0.0018 })),
  // 23 — tu peux t'pousser, s'te plaît ?
  P("pousser", "Tu peux t'pousser ?", 7, 8, (c) => v([mel(1.5, 1.1, lisse(c.p)), mel(1.0, 1.15, lisse(c.p)), mel(5.0, 4.5, lisse(c.p))], [0.12, 1.75, -0.7], 40, SOUVENIR, { sy: 0.42, flou: 0.0035 })),
  // 24 — et là, j'te jure
  P("jure", "Et là, j'te jure…", 8, 0, (c) => v([mel(-1.5, -1.2, lisse(c.p)), mel(1.7, 1.5, lisse(c.p)), mel(2.2, 2.6, lisse(c.p))], [0.0, mel(1.9, 2.9, lisse(c.p)), 10], 50, GRAND, { sy: 0.45, flou: 0.0022, focus: 8 })),
  // 25 — elle s'est poussée : le rideau s'ouvre, et derrière, toute la mer
  P("poussee", "Elle s'est poussée", 8, 4, (c) => { const e = E(D(c)), k = k01(c.T, e.ouvreMer, e.ouvreMer + 1.7), q = c.T - e.fend, s = q > 0 ? 0.03 * Math.exp(-q * 2.4) : 0.006; return v(plus([mel(0.5, 0.1, k), mel(1.5, 3.4, k), mel(1.7, -0.6, k)], secousse(c.T, s)), [0, mel(3.2, 4.6, k), 16], mel(52, 56, k), GRAND, { sy: mel(0.42, 0.42, k), flou: 0.0014, focus: 12 }); }),
  // 26 — et derrière : une toute petite chose, au bout
  P("derriere", "Et derrière…", 9, 0, (c) => v([mel(1.6, 0.7, lisse(c.p)), mel(1.4, -0.9, lisse(c.p)), mel(21.0, 25.6, lisse(c.p))], [0, mel(1.2, -1.6, lisse(c.p)), 50], mel(56, 52, lisse(c.p)), GRAND, { sy: 0.45, flou: 0.0012, focus: 22 })),
  // 27 — ma mamie, dans son fauteuil
  P("fauteuil", "Ma mamie dans son fauteuil", 9, 5, (c) => { const p = trajetMamie(D(c), c.T), k = lisse(c.p); return v([mel(1.9, 1.1, k), p[1] + mel(1.6, 1.5, k), p[2] - mel(9.6, 7.0, k)], [p[0] - 0.15, p[1] + 1.55, p[2]], 44, GRAND, { sy: 0.44, flou: 0.0024 }); }),
  // 28 — on m'fait pas entrer ?
  P("entrer", "On m'fait pas entrer ?", 9, 11, (c) => v([mel(-0.5, -0.1, lisse(c.p)), 1.95, mel(-6.4, -6.15, lisse(c.p))], [0.42, 1.8, 0.3], 50, DEDANS, { sy: 0.45, flou: 0.0026 })),
  // 29 — plus petite qu'au téléphone
  P("petite", "Plus petite qu'au téléphone", 10, 0, (c) => v([mel(1.1, 0.7, lisse(c.p)), mel(1.9, 1.85, lisse(c.p)), mel(10.2, 9.6, lisse(c.p))], [0.35, 1.95, 1.7], 40, JOUR, { sy: 0.44, flou: 0.003 })),
  // 30 — mais elle serre super fort
  P("serre", "Elle serre super fort", 10, 6, (c) => v([mel(2.9, 2.1, lisse(c.p)), mel(1.55, 1.75, lisse(c.p)), mel(7.2, 6.9, lisse(c.p))], [0.45, 2.0, 1.7], 50, JOUR, { sy: 0.45, flou: 0.0028 })),
  // 31 — abonne-toi, t'es d'la ville
  P("abonne", "T'es d'la ville", 11, 0, (c) => v([mel(-0.7, 0.0, lisse(c.p)), mel(2.1, 2.0, lisse(c.p)), mel(10.6, 9.9, lisse(c.p))], [0.12, 1.85, 1.6], 42, JOUR, { sy: 0.42, flou: 0.0024 })),
  // 32 — demain, règle n°26
  P("demain", "Demain, règle n°26", 11, 5, (c) => v([mel(1.6, 1.1, lisse(c.p)), mel(2.0, 1.95, lisse(c.p)), mel(11.6, 10.9, lisse(c.p))], [0.2, 1.9, 2.0], 42, JOUR, { sy: 0.43, flou: 0.0026 })),
  // 33 — et toi ? (des gâteaux pour tout le monde)
  P("question", "Tu lui demanderais de te ramener qui ?", 11, 8, (c) => { const k = lisse(borne(c.t / 4.2)); return v(m3([-2.5, 1.6, 9.3], [-0.9, 1.85, 9.0], k), [0.15, 1.85, 1.9], 42, JOUR, { sy: 0.42, flou: 0.0028 }); }),
];
void solVille;
