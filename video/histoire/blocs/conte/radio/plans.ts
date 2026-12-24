/** « La radio » (radio) — 38 plans, coupes sur les mots. Personnages entiers par défaut. Cadres 1080×1920 : rien d'important sous 64 % (sous-titres à 70 %). */
import type { PlanGen } from "../../types";
import type { ReglageCine } from "../../cinema";
import type { EtatA } from "../atelier/Scene";
import { P, lisse, mel, mel3, secousse, viser } from "../cam";
import { autoV, porteI, xEch } from "./acteurs";
import { E, borne, fen, k01, plus, type Donnees, type V3 } from "./histoire";
import { solRoute } from "./lieux";
import { zVelo } from "./acteurs";

const D = (c: { data: unknown }) => c.data as Donnees;
type Et = Partial<ReglageCine>;
const NUIT: Et = { chaud: 0.04, sat: 1.12, contraste: 1.05, bloom: 0.17, seuil: 1.5, vignette: 0.32, expo: 1.28, lumieres: [1.05, 1, 0.92], ombres: [0.92, 0.95, 1.12] };
const DEHORS: Et = { chaud: 0.03, sat: 1.14, contraste: 1.06, bloom: 0.18, seuil: 1.5, vignette: 0.28, expo: 1.26, lumieres: [1.04, 1, 0.94], ombres: [0.92, 0.96, 1.12] };
const SALLE: Et = { chaud: 0.07, sat: 1.1, contraste: 1.05, bloom: 0.17, seuil: 1.5, vignette: 0.3, expo: 1.18, lumieres: [1.05, 1.01, 0.92], ombres: [0.96, 0.95, 1.07] };
const OR: Et = { chaud: 0.08, sat: 1.12, contraste: 1.04, bloom: 0.2, seuil: 1.45, vignette: 0.28, expo: 1.16, lumieres: [1.06, 1.01, 0.9], ombres: [0.96, 0.94, 1.08] };
const REVE: Et = { chaud: 0.05, sat: 1.08, contraste: 1.03, bloom: 0.2, seuil: 1.45, vignette: 0.42, expo: 1.22, lumieres: [1.05, 1, 0.94], ombres: [0.94, 0.95, 1.12] };
const AUBE: Et = { chaud: 0.05, sat: 1.1, contraste: 1.04, bloom: 0.15, seuil: 1.55, vignette: 0.22, expo: 1.1, lumieres: [1.04, 1, 0.95], ombres: [0.98, 0.96, 1.05] };
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
type O = { sx?: number; sy?: number; gros?: boolean; flou?: number; texte?: number; focus?: number };
/** Plan : caméra en `pos`, sujet net en `s`, placé à (sx, sy) de l'écran. */
const v = (pos: V3, s: V3, fov: number, et: Et, o: O = {}): EtatA => ({ cam: viser(pos, s, fov, o.sx ?? 0.5, o.sy ?? 0.5), texte: o.texte ?? 0, cine: { focus: o.focus ?? dist(pos, s), ouverture: o.gros ? 0.0009 : 0.0004, flou: o.flou ?? (o.gros ? 0.008 : 0.0032), ...et } });
const m3 = (a: V3, b: V3, k: number) => mel3(a, b, k);
const L3 = (p: number, a: V3, b: V3) => mel3(a, b, lisse(p));

export const PLANS_RADIO: PlanGen[] = [
  // 0 — la bande jaillit du haut-parleur et file sous son nez ; la caméra recule d'un coup
  P("jaillit", "La radio lit mon message", 0, 0, (c) => { const z = 1 - Math.exp(-c.T / 0.24); return v(plus([mel(-1.0, 0.0, z), mel(0.95, 1.75, z), mel(4.1, 6.3, z)], secousse(c.T, 0.014 * (1 - z))), [mel(-0.32, -0.1, z), mel(1.4, 1.28, z), mel(-0.6, 0, z)], mel(56, 46, z), NUIT, { sy: mel(0.48, 0.53, z), texte: c.T < 1.02 ? 1 : 0 }); }),
  // 1 — le cadran, l'aiguille, la fente qui crache le papier
  P("cadran", "Le cadran", 0, 4, (c) => v([mel(-0.35, -0.85, lisse(c.p)), mel(2.2, 1.95, lisse(c.p)), mel(1.65, 1.36, lisse(c.p))], [-0.8, 1.58, -1.4], 47, NUIT, { gros: true, sy: 0.4 })),
  // 2 — « j'l'avais effacé » : le téléphone, preuve à l'appui
  P("efface0", "J'l'avais effacé", 0, 6, (c) => v(L3(c.p, [1.7, 1.55, 5.3], [1.0, 1.65, 5.8]), [0.22, 1.3, -0.4], 46, NUIT, { sy: 0.53 })),
  // 3 — le lit, trois heures du matin
  P("jure", "Trois heures du mat", 1, 0, (c) => v(L3(c.p, [2.0, 4.5, 3.2], [1.1, 5.0, 2.5]), [0.25, 0.95, -0.95], 46, NUIT, { sy: 0.5 })),
  // 4 — les pouces tapent
  P("ecrit", "J'écrivais à mon grand frère", 1, 6, (c) => v([mel(0.45, 0.1, lisse(c.p)), mel(1.75, 1.6, lisse(c.p)), mel(5.1, 4.5, lisse(c.p))], [0, 1.6, 0], 42, NUIT, { sy: 0.5, focus: 4.4 })),
  // 5 — il hésite
  P("hesite", "Tu m'manques", 1, 11, (c) => v(L3(c.p, [0.95, 3.7, 0.55], [0.7, 3.55, 0.2]), [0.08, 1.2, -1.5], 43, NUIT, { gros: true, flou: 0.004, sy: 0.47 })),
  // 6 — la touche effacer mange tout, lettre par lettre
  P("mange", "J'ai tout effacé", 1, 13, (c) => v([mel(-0.1, 0.12, lisse(c.p)), mel(1.62, 1.66, lisse(c.p)), mel(4.5, 4.0, lisse(c.p))], [0, 1.62, 0], 42, NUIT, { sy: 0.5, focus: 4.2 })),
  // 7 — la honte
  P("honte", "Trop la honte", 1, 17, (c) => v(L3(c.p, [-1.5, 4.6, 3.0], [-0.9, 5.1, 2.6]), [0.15, 1.0, -0.9], 47, NUIT, { sy: 0.5 })),
  // 8 — la cuisine vide, la radio éteinte sous la lune
  P("vieille", "La vieille radio d'la cuisine", 2, 0, (c) => v([mel(1.9, 0.2, lisse(c.p)), mel(1.9, 1.8, lisse(c.p)), mel(5.0, 2.7, lisse(c.p))], [mel(-0.4, -0.85, lisse(c.p)), mel(1.5, 1.6, lisse(c.p)), -1.8], 44, NUIT, { sy: mel(0.52, 0.5, lisse(c.p)) })),
  // 9 — elle s'allume toute seule ; il arrive dans l'embrasure
  P("allume", "Elle s'allume toute seule", 2, 7, (c) => { const k = lisse(borne((c.t - 0.2) / 1.5)); return v([mel(-0.3, -1.9, k), mel(1.8, 1.75, k), mel(1.7, 3.5, k)], [mel(-0.95, 0.62, k), mel(1.6, 1.5, k), mel(-1.8, -2.4, k)], mel(42, 52, k), NUIT, { sy: mel(0.47, 0.5, k) }); }),
  // 10 — un message d'Ilyes
  P("annonce", "Un message d'Ilyes", 2, 11, (c) => v(L3(c.p, [-0.75, 1.65, 5.7], [-0.25, 1.75, 5.2]), [0.12, 1.38, -1.5], 50, NUIT, { sy: 0.52 })),
  // 11 — tu m'manques
  P("sort", "Tu m'manques", 2, 18, (c) => v([mel(0.75, 0.35, lisse(c.p)), mel(1.5, 1.6, lisse(c.p)), mel(5.3, 5.8, lisse(c.p))], [0.17, 1.3, -0.4], 47, NUIT, { sy: 0.53 })),
  // 12 — ça venait d'là-haut
  P("lahaut", "Ça v'nait d'là-haut", 3, 0, (c) => v(L3(c.p, [-1.2, 0.9, 6.2], [-0.8, 1.1, 6.6]), [0.45, 2.0, 0.6], 48, DEHORS, { sy: 0.55 })),
  // 13 — toute la ville souffle ses messages vers la station
  P("station", "La vieille station", 3, 3, (c) => v([mel(-14, -9, lisse(c.p)), mel(10, 15.5, lisse(c.p)), mel(21, 19, lisse(c.p))], [mel(0, 4.5, lisse(c.p)), mel(8, 11.5, lisse(c.p)), -18], 50, DEHORS, { sy: 0.46, flou: 0.0012 })),
  // 14 — le vélo, les lacets, les pantoufles
  P("velo", "J'ai pris mon vélo", 3, 9, (c) => { const z = zVelo(D(c), c.T), y = solRoute(z); return v([mel(-1.2, -0.7, lisse(c.p)), y + mel(2.2, 2.5, lisse(c.p)), z + mel(5.6, 5.2, lisse(c.p))], [0.05, y + 1.45, z], 47, DEHORS, { sy: 0.5 }); }),
  // 15 — la porte, puis les boîtes jusqu'au plafond
  P("boites", "Des boîtes jusqu'au plafond", 4, 0, (c) => { const e = E(D(c)), k = lisse(borne((c.T - e.leveT + 0.1) / 1.9)); return v([mel(-0.75, -1.15, k), mel(1.35, 0.6, k), mel(-0.6, -0.9, k)], [0, mel(1.35, 3.6, k), mel(4.2, 3.0, k)], mel(50, 66, k), SALLE, { sy: mel(0.52, 0.46, k), flou: 0.0014 }); }),
  // 16 — une dame, sur l'échelle qui roule
  P("dame", "Une dame, avec un casque", 4, 7, (c) => { const x = xEch(D(c), c.T); return v([mel(0.6, 0.0, lisse(c.p)), mel(2.2, 2.4, lisse(c.p)), mel(4.2, 3.6, lisse(c.p))], [x * 0.75, 2.7, -4], 46, SALLE, { sy: 0.47 }); }),
  // 17 — tout c'que les gens écrivent, et qu'ils effacent
  P("ecrivent", "Ça arrive ici", 4, 13, (c) => v(L3(c.p, [-0.6, 1.75, 7.2], [0.75, 1.9, 6.8]), [mel(0.46, 0.46, lisse(c.p)), 1.7, 0.4], 53, SALLE, { sy: 0.5 })),
  // 18 — faut bien qu'quelqu'un l'lise
  P("lise", "Faut bien qu'quelqu'un l'lise", 4, 24, (c) => v(L3(c.p, [1.0, 1.8, 5.4], [1.6, 1.9, 5.0]), [2.05, 1.45, 0.5], 47, SALLE, { sy: 0.51 })),
  // 19 — deux frères, une porte
  P("porte", "On s'parle plus d'puis un an", 5, 0, (c) => { const a = mel(-0.13, 0.13, lisse(c.p)), r = mel(8.8, 7.3, lisse(c.p)); return v([Math.sin(a) * r, mel(2.2, 1.8, lisse(c.p)), Math.cos(a) * r], [0, 1.4, 0], 47, REVE, { sy: 0.52, flou: 0.0018 }); }),
  // 20 — il m'a jamais écrit
  P("jamais", "Il m'a jamais écrit", 5, 13, (c) => { const k = lisse(borne((c.p - 0.1) / 0.8)); return v(m3([-0.6, 1.6, 6.9], [0.1, 1.5, 6.1], k), [1.06, 1.36, -0.2], mel(50, 50, k), SALLE, { sy: 0.52 }); }),
  // 21 — t'es sûr ?
  P("sur", "T'es sûr ?", 6, 0, (c) => { const e = E(D(c)), k = lisse(borne((c.T - e.regard + 0.05) / 0.5)); return v(m3([0.35, 1.6, 6.3], [1.0, 1.85, 3.55], k), m3([1.08, 1.4, -0.2], [1.84, 1.95, 0], k), mel(50, 43, k), SALLE, { sy: mel(0.52, 0.45, k) }); }),
  // 22 — la seule boîte qui déborde
  P("pose", "Elle a posé une boîte", 6, 5, (c) => v(L3(c.p, [-1.7, 1.75, 6.7], [-1.3, 1.7, 6.5]), [mel(1.35, 1.15, lisse(c.p)), 1.32, 0.2], 52, SALLE, { sy: 0.52 })),
  // 23 — mon prénom dessus
  P("prenom", "Mon prénom dessus", 6, 12, (c) => v(L3(c.p, [0.0, 1.75, 5.6], [0.4, 1.7, 4.9]), [0.35, 1.0, 0.3], 46, SALLE, { sy: 0.56 })),
  // 24 — trois cent douze messages : elles jaillissent
  P("ouvre", "Trois cent douze messages", 7, 0, (c) => { const e = E(D(c)), k = lisse(borne((c.T - e.ouvre) / 1.5)); return v([mel(0.7, -0.4, k), mel(1.35, 1.7, k), mel(5.0, 6.9, k)], [0.35, mel(1.35, 2.3, k), 0.1], mel(46, 52, k), OR, { sy: mel(0.52, 0.52, k), flou: 0.0024 }); }),
  // 25 — tous de lui, tous effacés : on part de son visage, et la salle entière s'ouvre d'un seul mouvement
  P("nuage", "Tous de lui, tous effacés", 7, 4, (c) => { const e = E(D(c)), y = porteI(D(c), c.T), k = lisse(borne((c.T - e.haut - 0.35) / 2.1)), a = mel(-0.4, 0.1, lisse(c.p)), r = mel(6.6, 10.6, k); return v([0.35 + Math.sin(a) * r, mel(1.7 + y, 2.4 + y * 0.6, k), 0.2 + Math.cos(a) * r], [0.35, mel(1.55 + y, 2.6 + y * 0.7, k), 0.4], mel(46, 55, k), OR, { sy: mel(0.5, 0.54, k), flou: mel(0.0028, 0.0018, k) }); }),
  // 27 — joyeux anniv, le p'tit
  P("anniv", "Joyeux anniv, le p'tit", 8, 0, (c) => v(L3(c.p, [1.3, 1.9, 6.7], [-0.2, 1.95, 6.0]), [0, 1.75, 0], 48, REVE, { sy: 0.5, flou: 0.0024 })),
  // 28 — devant la maison : j'ai pas osé
  P("devant", "J'ai pas osé", 8, 4, (c) => v(L3(c.p, [-1.3, 2.0, 15.8], [-0.6, 2.05, 14.9]), [0.95, 2.05, 7.9], 46, DEHORS, { sy: 0.5, flou: 0.0018 })),
  // 29 — le pouce au-dessus d'« envoyer »
  P("pouce", "Tu m'manques", 8, 12, (c) => v(L3(c.p, [-1.1, 1.8, 6.4], [-0.35, 1.8, 5.7]), [0, 1.7, 0.1], 48, REVE, { sy: 0.5, flou: 0.0024 })),
  // 30 — les mêmes mots, qui s'emboîtent
  P("memes", "Exactement les mêmes", 9, 0, (c) => { const e = E(D(c)), k = lisse(borne((c.T - e.colle + 1.4) / 1.5)); return v(m3([0.9, 1.7, 8.5], [0.0, 1.62, 7.7], k), [-0.05, 1.3, 2.1], 46, SALLE, { sy: 0.52, flou: 0.0022 }); }),
  // 31 — il monte sur la caisse et prend le micro
  P("micro", "J'ai pris l'micro", 9, 10, (c) => v(L3(c.p, [-2.45, 2.0, 3.5], [-2.15, 1.95, 3.3]), [mel(-0.3, -0.5, lisse(c.p)), 1.65, -1.9], 54, SALLE, { sy: 0.52 })),
  // 32 — à l'antenne
  P("parle", "À l'antenne", 9, 14, (c) => v(L3(c.p, [-2.15, 2.0, 3.6], [-1.95, 1.9, 4.1]), [-0.42, 2.3, -1.8], 54, SALLE, { sy: 0.53 })),
  // 33 — l'onde quitte le pylône
  P("onde", "J'ai rien effacé", 9, 17, (c) => v([mel(-1, -9, lisse(c.p)), mel(21, 18, lisse(c.p)), mel(-3, 15, lisse(c.p))], [mel(8.5, 4, lisse(c.p)), mel(17.5, 11.5, lisse(c.p)), -22], 50, DEHORS, { sy: 0.42, flou: 0.001 })),
  // 34 — la vallée, une voiture
  P("vallee", "Dans la vallée", 10, 0, (c) => { const A = autoV(D(c), c.T), k = lisse(c.p); return v([A.p[0] + mel(8.0, 6.6, k), mel(3.6, 2.4, k), mel(13.5, 9.4, k)], [A.p[0] + mel(-1.8, 0.35, k), mel(4.4, 1.9, k), 0], mel(50, 47, k), DEHORS, { sy: 0.5, flou: 0.0014 }); }),
  // 35 — l'autoradio
  P("autoradio", "Une voiture s'est arrêtée", 10, 8, (c) => { const A = autoV(D(c), c.T), k = lisse(c.p); return v([A.p[0] + mel(7.6, 7.0, k), mel(2.25, 2.2, k), A.p[2] + mel(1.9, 1.5, k)], [A.p[0] + 0.9, 1.78, A.p[2]], 43, DEHORS, { sy: 0.48 }); }),
  // 36 — demi-tour
  P("demitour", "Demi-tour", 10, 11, (c) => { const A = autoV(D(c), c.T), e = E(D(c)), k = lisse(borne((c.T - e.freine) / 1.9)), x0 = A.xs; return v([x0 + mel(-4.6, -3.4, k), mel(4.6, 7.4, k), mel(13.0, 14.0, k)], [mel(x0, A.p[0], 0.75) - 0.2, 1.1, 0], 50, DEHORS, { sy: 0.5, flou: 0.0012 }); }),
  // 37 — l'aube, la porte
  P("etreinte", "Il est là", 11, 0, (c) => v(L3(c.p, [2.3, 1.9, 6.7], [1.8, 1.95, 6.2]), [0.02, 1.85, 0.85], 45, AUBE, { sy: 0.5 })),
  // 38 — la question
  P("question", "Et toi ?", 11, 5, (c) => { const k = lisse(borne(c.p / 0.85)); return v([mel(0.8, 0.0, k), mel(1.75, 1.6, k), mel(9.2, 8.3, k)], [0.02, 1.2, 1.5], 49, AUBE, { sy: 0.5 }); }),
];
void fen; void k01;
