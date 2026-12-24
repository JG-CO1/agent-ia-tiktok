/** « Règle n°27 » (carton) — 38 plans, coupes sur les mots. Personnages entiers par défaut ; un seul gros plan court (les lacets rouges). Cadres 1080×1920 : rien d'important sous 64 % (sous-titres à 70 %). */
import type { PlanGen } from "../../types";
import type { ReglageCine } from "../../cinema";
import type { EtatA } from "../atelier/Scene";
import { P, lisse, mel, mel3, secousse, viser } from "../cam";
import { suit } from "../physique/mouvement";
import { coup, jMia } from "./acteurs";
import { chienA } from "./effets";
import { E, EM, borne, k01, type Donnees, type V3 } from "./histoire";

const D = (c: { data: unknown }) => c.data as Donnees;
type Et = Partial<ReglageCine>;
const JOUR: Et = { chaud: 0.02, sat: 1.12, contraste: 1.06, bloom: 0.1, seuil: 1.7, vignette: 0.24, expo: 1.08, ombres: [0.94, 0.98, 1.08] };
const DEDANS: Et = { chaud: 0.04, sat: 1.1, contraste: 1.05, bloom: 0.12, seuil: 1.6, vignette: 0.26, expo: 1.12, lumieres: [1.03, 1, 0.96], ombres: [0.97, 0.97, 1.06] };
const NUIT: Et = { chaud: 0.05, sat: 1.12, contraste: 1.05, bloom: 0.18, seuil: 1.45, vignette: 0.32, expo: 1.26, lumieres: [1.05, 1, 0.92], ombres: [0.92, 0.94, 1.12] };
const OR: Et = { chaud: 0.08, sat: 1.12, contraste: 1.04, bloom: 0.22, seuil: 1.4, vignette: 0.3, expo: 1.18, lumieres: [1.06, 1.01, 0.9], ombres: [0.96, 0.94, 1.08] };
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
type O = { sx?: number; sy?: number; gros?: boolean; flou?: number; texte?: number; focus?: number };
/** Plan : caméra en `pos`, sujet net en `s`, placé à (sx, sy) de l'écran. */
const v = (pos: V3, s: V3, fov: number, et: Et, o: O = {}): EtatA => ({ cam: viser(pos, s, fov, o.sx ?? 0.5, o.sy ?? 0.5), texte: o.texte ?? 0, cine: { focus: o.focus ?? dist(pos, s), ouverture: o.gros ? 0.0009 : 0.0004, flou: o.flou ?? (o.gros ? 0.008 : 0.0032), ...et } });
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const m3 = (a: V3, b: V3, k: number) => mel3(a, b, k);
/** Petit choc de caméra à l'impact d'un carton (amorti, jamais un saut). */
const boum = (T: number, t0: number, a = 0.05): V3 => { const k = coup(T, t0) * a; return [0.3 * k * Math.sin(T * 40), -k, 0.4 * k]; };

export const PLANS_CARTON: PlanGen[] = [
  // 0 — le carton vient de s'écraser sur Mia ; un deuxième tombe à côté sur « plus tard »
  P("pouf", "Le carton sur la tête", 0, 0, (c) => { const z = 1 - Math.exp(-c.T / 0.26), e = E(D(c)), k = lisse(borne((c.T - 0.75) / 1.2)); return v(plus(plus([mel(1.5, -0.05, z) + 0.1 * k, mel(1.0, 1.7, z), mel(4.1, 7.5, z) - 0.2 * k], secousse(c.T, 0.012 * (1 - z))), boum(c.T, e.second, 0.1)), [mel(0.42, -0.08, z), mel(1.35, 1.12, z), 0.4], mel(52, 53, z), JOUR, { sy: mel(0.5, 0.56, z), texte: c.T < 0.95 ? 1 : 0 }); }),
  // 1 — elle le soulève à deux mains : dessous, deux grands yeux
  P("souleve", "Elle le soulève", 0, 6, (c) => v([mel(1.75, 1.2, lisse(c.p)), mel(1.0, 1.15, lisse(c.p)), mel(5.0, 4.5, lisse(c.p))], [mel(0.12, 0.2, lisse(c.p)), 1.2, 0.6], 50, JOUR, { sy: 0.55 })),
  // 2 — vu du ciel : la rue, les deux sœurs, et le suivant qui passe devant nous
  P("dehaut", "Vu du ciel", 0, 10, (c) => v(plus([mel(1.5, 0.9, lisse(c.p)), mel(8.6, 7.4, lisse(c.p)), mel(5.2, 5.6, lisse(c.p))], boum(c.T, E(D(c)).dehaut, 0.14)), [-0.15, 0.6, 0.6], 50, JOUR, { sy: 0.52 })),
  // 3 — la règle
  P("regle", "La règle n°27", 1, 0, (c) => v([mel(-0.35, -0.75, lisse(c.p)), mel(1.7, 1.85, lisse(c.p)), mel(5.7, 5.2, lisse(c.p))], [-1.2, 1.55, -2.9], 46, JOUR, { sy: 0.51 })),
  // 4 — le café : « plus tard », et le carton au milieu de la table
  P("couple", "On en parle", 1, 7, (c) => v(plus([mel(1.9, 2.5, lisse(c.p)), mel(2.1, 2.0, lisse(c.p)), mel(-0.7, -1.3, lisse(c.p))], boum(c.T, E(D(c)).parle, 0.07)), [3.3, 1.35, -8.1], 50, JOUR, { sy: 0.52 })),
  // 5 — ça tombe du ciel
  P("duciel", "Ça tombe du ciel", 1, 14, (c) => v(plus([mel(-0.3, 0.35, lisse(c.p)), mel(0.75, 0.95, lisse(c.p)), mel(6.7, 6.3, lisse(c.p))], boum(c.T, E(D(c)).pluie[1], 0.06)), [0.1, 1.3, 0.3], 54, JOUR, { sy: 0.6 })),
  // 6 — c'est pour l'autre : l'ombre glisse du petit-fils à papi
  P("autre", "C'est pour l'autre", 1, 19, (c) => { const e = E(D(c)), k = lisse(borne((c.T - e.glisse) / 0.9)); return v(plus([mel(1.0, 0.7, k), 2.3, mel(-0.6, -1.0, k)], boum(c.T, e.papi, 0.07)), [mel(-1.95, -2.2, k), 1.25, -8.0], 46, JOUR, { sy: 0.53 }); }),
  // 7 — la montagne du chien : la caméra grimpe
  P("chien", "Une montagne", 2, 0, (c) => { const k = lisse(borne((c.p - 0.12) / 0.8)); return v(m3([-0.9, 2.2, 12.2], [0.95, 5.9, 5.9], k), m3([0, 3.5, 0], [0, 5.55, -0.2], k), mel(48, 44, k), JOUR, { sy: mel(0.5, 0.5, k) }); }),
  // 8 — promenade ? promenade ? promenade ?
  P("promenade", "Promenade ?", 2, 9, (c) => { const e = E(D(c)); return v(plus(plus(plus([mel(-0.5, 0.75, lisse(c.p)), mel(5.6, 5.95, lisse(c.p)), mel(6.5, 6.1, lisse(c.p))], boum(c.T, e.prom[0], 0.08)), boum(c.T, e.prom[1], 0.08)), boum(c.T, e.prom[2], 0.1)), [0, 5.75, -0.2], 46, JOUR, { sy: 0.53 }); }),
  // 9 — le voisin passe en courant : oui oui, plus tard
  P("voisin", "Oui oui, plus tard", 2, 12, (c) => v([mel(0.7, -0.35, lisse(c.p)), mel(2.4, 2.6, lisse(c.p)), mel(9.9, 9.6, lisse(c.p))], [0.0, 3.1, 1.2], 48, JOUR, { sy: 0.5, focus: 7.6 })),
  // 10 — le salon : elle tire la manche
  P("truc", "Elle me demande un truc", 3, 0, (c) => v([mel(-1.2, -0.65, lisse(c.p)), mel(1.8, 1.85, lisse(c.p)), mel(5.9, 5.3, lisse(c.p))], [-0.44, 1.15, -0.8], 50, DEDANS, { sy: 0.55 })),
  // 11 — tu joues ? plus tard
  P("joues", "Tu joues ?", 3, 10, (c) => v(plus([mel(-0.9, -0.55, lisse(c.p)), mel(1.8, 1.95, lisse(c.p)), mel(4.6, 5.3, lisse(c.p))], boum(c.T, E(D(c)).joue, 0.08)), [-0.3, 1.4, -0.6], 48, DEDANS, { sy: 0.55 })),
  // 12 — tu regardes ? plus tard
  P("regardes", "Tu regardes ?", 3, 15, (c) => v(plus([mel(-0.8, -0.4, lisse(c.p)), mel(1.8, 1.95, lisse(c.p)), mel(5.3, 5.7, lisse(c.p))], boum(c.T, E(D(c)).regarde, 0.08)), [0.02, 1.35, -0.2], 47, DEDANS, { sy: 0.55 })),
  // 13 — tu m'fais mes lacets ? plus tard, Mia !
  P("lacets", "Mes lacets ?", 3, 20, (c) => v(plus([mel(0.6, 0.35, lisse(c.p)), mel(1.55, 1.7, lisse(c.p)), mel(4.9, 6.3, lisse(c.p))], boum(c.T, E(D(c)).lacet, 0.08)), [-0.12, 1.25, -0.8], 48, DEDANS, { sy: 0.53, focus: 6.4, flou: 0.0024 })),
  // 14 — elle râle même pas
  P("rale", "Elle râle même pas", 4, 0, (c) => v([mel(0.9, 0.5, lisse(c.p)), mel(2.0, 1.9, lisse(c.p)), mel(1.7, 1.3, lisse(c.p))], [0.45, 1.0, -2.5], 44, DEDANS, { sy: 0.42 })),
  // 15 — elle s'en va, le lacet qui traîne
  P("senva", "Elle s'en va", 4, 4, (c) => { const z = suit(jMia(D(c)), c.T, EM).p[2]; return v([mel(-0.6, -0.35, lisse(c.p)), mel(1.0, 1.25, lisse(c.p)), z + mel(3.7, 4.2, lisse(c.p))], [0.12, 0.95, z], 46, DEDANS, { sy: 0.52 }); }),
  // 16 — j'croyais qu'elle les jetait
  P("jetait", "J'croyais qu'elle les jetait", 4, 12, (c) => v([mel(0.7, 0.45, lisse(c.p)), mel(1.75, 1.85, lisse(c.p)), mel(3.2, 3.5, lisse(c.p))], [-0.3, 1.25, -1.8], 46, DEDANS, { sy: 0.53, flou: 0.0022 })),
  // 17 — hier soir, la porte
  P("porte", "La porte de sa chambre", 5, 0, (c) => v([mel(-1.15, -0.9, lisse(c.p)), mel(1.9, 1.8, lisse(c.p)), mel(-2.0, -2.7, lisse(c.p))], [0.12, 1.35, -7.0], 44, NUIT, { sy: 0.53 })),
  // 18 — wesh
  P("wesh", "Wesh…", 5, 9, (c) => v([mel(-0.35, -0.1, lisse(c.p)), mel(1.25, 1.1, lisse(c.p)), mel(-0.75, -1.05, lisse(c.p))], [0.05, 1.3, 2.6], 56, NUIT, { sy: 0.52 })),
  // 19 — jusqu'au plafond, et bien plus haut
  P("plafond", "Jusqu'au plafond", 6, 0, (c) => { const k = lisse(borne((c.p - 0.18) / 0.8)); return v(m3([0.45, 1.6, 5.4], [0.2, 2.5, 3.9], k), m3([0.05, 1.7, -0.3], [0.95, 9.0, -2.6], k), mel(52, 62, k), NUIT, { sy: 0.52, flou: 0.002, focus: mel(5, 9, k) }); }),
  // 20 — deux cent douze, bien rangés
  P("ranges", "Deux cent douze", 6, 4, (c) => { const k = lisse(borne((c.T - E(D(c)).compte - 1.0) / 1.1)); return v(m3([-0.3, 1.8, 5.2], [-0.2, 2.2, 5.6], k), m3([-1.45, 1.4, -0.4], [-0.9, 1.75, -0.8], k), mel(48, 52, k), NUIT, { sy: 0.53, flou: 0.0022 }); }),
  // 21 — elle en a fait une cabane au milieu
  P("cabane", "Une cabane au milieu", 6, 9, (c) => v([mel(-1.0, -0.2, lisse(c.p)), mel(2.5, 1.75, lisse(c.p)), mel(5.0, 1.9, lisse(c.p))], [0, mel(1.75, 1.15, lisse(c.p)), -2.1], mel(52, 44, lisse(c.p)), NUIT, { sy: 0.5 })),
  // 22 — Mia, pourquoi tu gardes tout ça ?
  P("pourquoi", "Pourquoi tu gardes tout ça ?", 7, 0, (c) => v([mel(-1.1, -0.75, lisse(c.p)), mel(1.8, 1.7, lisse(c.p)), mel(4.6, 4.2, lisse(c.p))], [0.32, 1.25, -0.5], 48, NUIT, { sy: 0.53 })),
  // 23 — ben, t'as dit plus tard
  P("ben", "T'as dit plus tard", 7, 6, (c) => v([mel(-0.9, -0.6, lisse(c.p)), mel(1.45, 1.4, lisse(c.p)), mel(4.0, 3.7, lisse(c.p))], [0.24, 1.0, -0.7], 46, NUIT, { sy: 0.53 })),
  // 24 — t'as pas dit non : la caméra avance doucement
  P("pasnon", "T'as pas dit non", 7, 11, (c) => v([mel(-0.55, -0.2, lisse(c.p)), mel(1.35, 1.25, lisse(c.p)), mel(3.6, 2.9, lisse(c.p))], [mel(0.2, 0.1, lisse(c.p)), 1.0, -0.75], 46, NUIT, { sy: 0.53 })),
  // 25 — toute petite
  P("petite", "Toute p'tite", 8, 0, (c) => v([mel(-0.4, -0.7, lisse(c.p)), mel(5.6, 7.6, lisse(c.p)), mel(4.3, 4.0, lisse(c.p))], [0.45, 0.6, 0.1], mel(48, 52, lisse(c.p)), NUIT, { sy: 0.53 })),
  // 26 — le tout premier, tout en bas de la tour
  P("premier", "Le tout premier", 8, 5, (c) => v(plus([mel(0.0, 0.3, lisse(c.p)), mel(1.55, 1.75, lisse(c.p)), mel(5.7, 6.4, lisse(c.p))], boum(c.T, E(D(c)).boum, 0.07)), [mel(0.8, 0.72, lisse(c.p)), mel(1.05, 1.25, lisse(c.p)), -0.3], mel(52, 54, lisse(c.p)), NUIT, { sy: 0.46 })),
  // 27 — elle l'ouvre : tout s'allume
  P("ouvert", "Elle l'ouvre", 8, 10, (c) => v([mel(0.55, 0.45, lisse(c.p)), mel(1.65, 1.9, lisse(c.p)), mel(5.2, 6.0, lisse(c.p))], [mel(0.95, 0.75, lisse(c.p)), mel(1.1, 1.35, lisse(c.p)), -0.2], 50, OR, { sy: 0.47 })),
  // 28 — les bulles : tout ce qui n'a pas eu lieu
  P("bulles", "Les moments pas vécus", 9, 0, (c) => v([mel(0.3, 0.6, lisse(c.p)), mel(1.6, 1.75, lisse(c.p)), mel(5.8, 6.6, lisse(c.p))], [0.6, mel(1.7, 2.1, lisse(c.p)), -0.4], mel(54, 58, lisse(c.p)), OR, { sy: 0.52, flou: 0.002 })),
  // 29 — une paire de lacets (seul gros plan, 1,3 s)
  P("paire", "Des lacets", 9, 3, (c) => v([mel(0.7, 0.5, lisse(c.p)), mel(0.98, 0.88, lisse(c.p)), mel(3.0, 2.7, lisse(c.p))], [0.1, 0.44, 0.3], 36, OR, { sy: 0.44, gros: true, flou: 0.005 })),
  // 30 — à genoux
  P("genoux", "À genoux", 10, 0, (c) => v([mel(0.55, 0.2, lisse(c.p)), mel(1.55, 1.4, lisse(c.p)), mel(5.6, 5.2, lisse(c.p))], [0.14, 1.08, 0.15], 44, OR, { sy: 0.47 })),
  // 31 — tu fais la boucle, et l'autre : la caméra au ras du sol
  P("boucle", "La boucle", 10, 6, (c) => v([mel(-0.15, 0.3, lisse(c.p)), mel(0.66, 0.52, lisse(c.p)), mel(4.7, 4.2, lisse(c.p))], [0.14, 1.0, 0.2], 48, OR, { sy: 0.45 })),
  // 32 — comme ça ? la langue tirée… réussi
  P("commeca", "Comme ça ?", 10, 14, (c) => v([mel(0.3, -0.1, lisse(c.p)), mel(1.1, 1.3, lisse(c.p)), mel(4.5, 5.0, lisse(c.p))], [0.12, mel(1.02, 1.15, lisse(c.p)), 0.15], 47, OR, { sy: 0.47 })),
  // 33 — deux cent onze
  P("onze", "Deux cent onze", 11, 0, (c) => v([mel(-0.5, -0.9, lisse(c.p)), mel(1.8, 1.7, lisse(c.p)), mel(6.8, 6.3, lisse(c.p))], [-1.08, 1.25, -0.4], 53, NUIT, { sy: 0.54 })),
  // 34 — un par soir
  P("soirs", "Tous les soirs", 11, 6, (c) => v([mel(0.6, 0.1, lisse(c.p)), mel(1.75, 1.6, lisse(c.p)), mel(5.2, 4.5, lisse(c.p))], [-0.12, 1.3, -0.7], 48, NUIT, { sy: 0.53 })),
  // 35 — la ville rouvre ses cartons : la promenade, enfin
  P("ville", "Promenade !", 12, 0, (c) => v([mel(-0.9, -0.6, lisse(c.p)), mel(1.5, 1.6, lisse(c.p)), mel(5.6, 6.6, lisse(c.p))], [mel(0.35, -0.35, lisse(c.p)), 1.3, mel(-5.0, -1.8, lisse(c.p))], 50, JOUR, { sx: mel(0.56, 0.74, lisse(c.p)), sy: 0.52 })),
  // 36 — demain, règle 28
  P("demain", "Règle n°28", 12, 5, (c) => v([mel(-0.2, -0.65, lisse(c.p)), mel(1.8, 1.7, lisse(c.p)), mel(6.5, 6.0, lisse(c.p))], [-0.8, 1.4, -2.6], 52, JOUR, { sy: 0.53 })),
  // 37 — et toi, à qui t'as dit plus tard ?
  P("question", "Et toi ?", 12, 8, (c) => { const e = E(D(c)), k = lisse(borne((c.T - e.c("question")) / 2.6)), r = lisse(borne((c.T - e.final) / 1.3)); return v(plus([mel(0.55, 0.12, k), mel(1.55, 1.75, k), mel(6.9, 6.0, k) + 0.35 * r], boum(c.T, e.final, 0.1)), [mel(0.2, 0.1, k), 1.3, 0.4], 48, JOUR, { sy: 0.53 }); }),
];
export { chienA, k01 };
