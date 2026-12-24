/** « Règle n°29 » (retourne) — 46 plans, coupes sur les mots. Personnages entiers par défaut ; deux gros plans courts (« On joue ? », « La grande »). Cadres 1080×1920 : rien d'important sous 64 % (sous-titres à 70 %). */
import type { PlanGen } from "../../types";
import type { ReglageCine } from "../../cinema";
import type { EtatA } from "../atelier/Scene";
import { P, lisse, mel, mel3, secousse, viser } from "../cam";
import { suit } from "../physique/mouvement";
import { coup, jDepart, jPortail, jQuai } from "./acteurs";
import { E, EL, EZ, ZG, borne, solM, type Donnees, type V3 } from "./histoire";

const D = (c: { data: unknown }) => c.data as Donnees;
type Et = Partial<ReglageCine>;
const JOUR: Et = { chaud: 0.03, sat: 1.13, contraste: 1.06, bloom: 0.1, seuil: 1.7, vignette: 0.22, expo: 1.08, ombres: [0.95, 0.98, 1.07] };
const DEDANS: Et = { chaud: 0.05, sat: 1.12, contraste: 1.05, bloom: 0.12, seuil: 1.6, vignette: 0.26, expo: 1.12, lumieres: [1.03, 1, 0.96], ombres: [0.97, 0.97, 1.06] };
const SOIR: Et = { chaud: 0.05, sat: 1.12, contraste: 1.05, bloom: 0.16, seuil: 1.5, vignette: 0.3, expo: 1.22, lumieres: [1.05, 1, 0.93], ombres: [0.94, 0.95, 1.1] };
/** Là-bas, sans couleurs : plus froid, mais clair. */
const FROID: Et = { chaud: -0.05, sat: 1.0, contraste: 1.05, bloom: 0.1, seuil: 1.6, vignette: 0.26, expo: 1.12, lumieres: [0.98, 1, 1.04], ombres: [0.94, 0.98, 1.1] };
const OR: Et = { chaud: 0.06, sat: 1.16, contraste: 1.05, bloom: 0.2, seuil: 1.45, vignette: 0.24, expo: 1.12, lumieres: [1.05, 1.01, 0.93], ombres: [0.97, 0.95, 1.07] };
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
type O = { sx?: number; sy?: number; gros?: boolean; flou?: number; texte?: number; focus?: number; ouverture?: number };
/** Plan : caméra en `pos`, sujet net en `s`, placé à (sx, sy) de l'écran. */
const v = (pos: V3, s: V3, fov: number, et: Et, o: O = {}): EtatA => ({ cam: viser(pos, s, fov, o.sx ?? 0.5, o.sy ?? 0.5), texte: o.texte ?? 0, cine: { focus: o.focus ?? dist(pos, s), ouverture: o.ouverture ?? (o.gros ? 0.0009 : 0.0004), flou: o.flou ?? (o.gros ? 0.008 : 0.0032), ...et } });
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const m3 = (a: V3, b: V3, k: number) => mel3(a, b, k);
const boum = (T: number, t0: number, a = 0.05): V3 => { const k = coup(T, t0) * a; return [0.3 * k * Math.sin(T * 40), -k, 0.4 * k]; };
/** Travelling simple : de `a` vers `b`, en visant de `sa` vers `sb`. */
const tv = (a: V3, b: V3, sa: V3, sb: V3, fa: number, fb: number, et: Et, o: O = {}) => (c: { p: number }): EtatA => { const k = lisse(c.p); return v(m3(a, b, k), m3(sa, sb, k), mel(fa, fb, k), et, o); };
const mix = (a: Et, b: Et, k: number): Et => { const r: Record<string, unknown> = {}; for (const q of Object.keys(a) as Array<keyof Et>) { const x = a[q], y = b[q] ?? x; r[q] = typeof x === "number" ? mel(x, y as number, k) : (x as number[] | undefined)?.map((w, i) => mel(w, (y as number[] | undefined)?.[i] ?? w, k)); } return r as Et; };

export const PLANS_RETOURNE: PlanGen[] = [
  // 0 — l'image qui dit tout : Lila, le bras autour de la petite ; derrière, la grande s'en va ; même mèche, même bouton, même rire
  P("meme", "C'est la même", 0, 0, (c) => { const z = 1 - Math.exp(-c.T / 0.22), k = lisse(borne((c.T - 0.6) / 0.8)); return v(plus([mel(-1.95, -1.1, z) + 0.1 * k, mel(4.75, 2.2, z), mel(-4.3, -5.0, z) - 0.25 * k], secousse(c.T, 0.01 * (1 - z))), [mel(-0.58, -0.4, z) - 0.2 * k, mel(1.12, 1.6, z), 1.6], mel(55, 51, z), JOUR, { sx: mel(0.5, 0.5, z), sy: mel(0.64, 0.62, z), focus: mel(5.2, 7.2, z), flou: 0.0014, texte: c.T < 0.95 ? 1 : 0 }); }),
  // 1 — côté rue : elle vient vers nous, son rire s'éteint, ses couleurs aussi
  P("partie", "Partie ce matin", 0, 5, tv([-0.1, 1.9, ZG + 7.5], [0.0, 1.8, ZG + 7.5], [-0.62, 1.5, ZG + 1.2], [-0.5, 1.5, ZG + 2.0], 49, 50, JOUR, { sy: 0.53, flou: 0.0022 })),
  // 2 — elle est encore là : même geste, elle saute de joie
  P("encore", "Elle est encore là", 0, 7, tv([0.4, 1.7, 8.0], [0.1, 1.55, 7.6], [-0.17, 1.5, 1.5], [-0.2, 1.5, 1.5], 47, 47, JOUR, { sy: 0.54 })),
  // 3 — la toise
  P("sixans", "Elle a six ans", 0, 11, tv([1.35, 1.8, 6.7], [1.15, 2.05, 6.6], [0.98, 1.85, 0.6], [0.98, 2.0, 0.5], 46, 47, JOUR, { sy: 0.53, flou: 0.002 })),
  // 4 — la règle
  P("regle", "La règle n°29", 1, 0, tv([-0.7, 1.8, 4.0], [-1.05, 1.9, 3.6], [-1.18, 1.75, -2.9], [-1.2, 1.75, -2.9], 53, 53, JOUR, { sy: 0.51 })),
  // 5 — œillères de carton, à reculons : chacun sa façon
  P("marche", "On ne se retourne pas", 1, 7, tv([-0.05, 1.55, 1.3], [0.15, 1.65, 3.0], [0.3, 1.45, -5.2], [0.45, 1.5, -4.0], 48, 48, JOUR, { sy: 0.54, flou: 0.002 })),
  // 6 — il se retourne
  P("sinon", "Sinon…", 1, 13, (c) => v(plus([mel(-0.85, -0.6, lisse(c.p)), 1.7, mel(3.3, 2.9, lisse(c.p))], boum(c.T, E(D(c)).eclair, 0.08)), [mel(0.6, 0.45, lisse(c.p)), 1.45, -2.9], 48, JOUR, { sx: mel(0.42, 0.33, lisse(c.p)), sy: 0.53, flou: 0.0022 })),
  // 7 — trois perrons : ce qui est resté
  P("reste", "Un bout de toi qui reste", 1, 14, tv([-0.6, 1.8, 3.4], [-1.15, 1.65, 4.0], [2.95, 1.45, -4.0], [2.75, 1.5, -4.6], 48, 48, JOUR, { sy: 0.53, flou: 0.0012 })),
  // 8 — elle partait faire ses études
  P("partait", "Elle partait", 2, 0, tv([0.45, 1.95, 10.4], [-0.25, 1.75, 11.2], [-0.4, 1.6, 1.6], [-0.66, 1.5, 3.0], 47, 48, JOUR, { sy: 0.53, flou: 0.002 })),
  // 9 — la valise, le portail, tout
  P("valise", "La valise, le portail", 2, 5, (c) => { const m = suit(jPortail(D(c)), c.T, EZ, solM).p, k = lisse(c.p); return v([mel(-0.6, -0.95, k), mel(1.1, 1.5, k), mel(ZG + 5.3, ZG + 8.0, k)], [mel(-0.76, -0.98, k), mel(1.4, 1.45, k), m[2] - 0.35], mel(52, 50, k), JOUR, { sy: 0.54, flou: 0.0024 }); }),
  // 10 — et elle s'est retournée
  P("tourne", "Elle s'est retournée", 2, 10, tv([-0.45, 2.3, -1.5], [-0.65, 2.15, -0.9], [-0.95, 1.5, 5.4], [-1.05, 1.6, 6.0], 46, 44, JOUR, { sy: 0.53, flou: 0.0018 })),
  // 11 — une seconde : le reflet se détache et vient se poser
  P("seconde", "Une seconde", 2, 14, tv([0.2, 2.15, -4.6], [-0.05, 2.0, -4.2], [-0.3, 1.6, 4.6], [-0.05, 1.45, 2.2], 48, 49, OR, { sy: 0.54, flou: 0.0016 })),
  // 12 — sur le perron, y'avait… elle
  P("perron", "Sur le perron", 3, 0, (c) => { const k = lisse(borne((c.T - E(D(c)).voit - 0.15) / 0.8)); return v([mel(1.25, 0.6, k), mel(1.95, 1.6, k), mel(8.0, 8.1, k)], [mel(1.35, 0.27, k), mel(1.65, 1.45, k), 1.7], mel(44, 47, k), JOUR, { sy: 0.54 }); }),
  // 13 — en p'tite : une pirouette
  P("ptite", "En p'tite", 3, 5, tv([0.0, 1.35, 8.4], [0.45, 1.5, 8.0], [0.5, 1.45, 2.1], [0.5, 1.45, 2.1], 45, 45, JOUR, { sy: 0.54 })),
  // 14 — deux dents en moins
  P("dents", "Deux dents en moins", 3, 7, tv([-0.25, 1.3, 7.9], [0.05, 1.3, 7.2], [0.36, 1.35, 2.2], [0.32, 1.35, 2.3], 47, 47, JOUR, { sy: 0.55 })),
  // 15 — on joue ? (gros plan, 1,1 s)
  P("joue", "On joue ?", 3, 12, tv([0.1, 1.45, 5.7], [0.0, 1.5, 5.2], [-0.06, 1.55, 2.7], [-0.08, 1.56, 2.7], 41, 40, JOUR, { sy: 0.47, gros: true, flou: 0.006 })),
  // 16 — bataille d'oreillers
  P("oreillers", "C'était trop bien", 4, 0, (c) => { const e = E(D(c)), k = lisse(c.p); return v(plus(plus([mel(0.4, -0.1, k), mel(1.7, 1.55, k), mel(5.7, 5.3, k)], boum(c.T, e.coussin, 0.07)), boum(c.T, e.coussin2, 0.07)), [-0.36, 1.4, -1.0], 46, DEDANS, { sy: 0.52, flou: 0.0022 }); }),
  // 17 — la cabane
  P("cabane", "On a refait la cabane", 4, 5, tv([1.2, 1.3, 9.8], [0.2, 1.6, 9.6], [-0.12, 1.8, 0.6], [-0.12, 1.8, 0.6], 54, 53, JOUR, { sy: 0.53, flou: 0.002 })),
  // 18 — crêpes par terre
  P("crepes", "Des crêpes par terre", 4, 10, tv([0.75, 2.1, 6.5], [0.2, 1.85, 6.2], [-0.06, 1.3, 0.4], [-0.06, 1.3, 0.4], 52, 52, DEDANS, { sy: 0.54, flou: 0.0022 })),
  // 19 — endormies tête contre tête
  P("dodo", "Ma sœur pour moi toute seule", 4, 17, tv([0.55, 1.65, 5.4], [0.05, 1.4, 4.5], [-0.12, 1.15, 0], [-0.14, 1.05, 0], 49, 49, SOIR, { sy: 0.51, flou: 0.0026 })),
  // 20 — l'autre m'a appelée
  P("soir", "L'autre m'a appelée", 5, 0, tv([1.0, 1.85, 6.4], [0.7, 1.75, 6.1], [0.38, 1.35, -0.6], [0.36, 1.35, -0.6], 47, 47, SOIR, { sy: 0.54, flou: 0.0022 })),
  // 21 — la grande, au bout du fil : manteau sur le dos, chambre trop rangée
  P("grande", "La grande", 5, 5, tv([1.35, 1.8, 4.3], [0.95, 1.7, 3.7], [0.1, 1.45, -1.0], [0.05, 1.45, -1.0], 47, 45, FROID, { sy: 0.52, flou: 0.0024 })),
  // 22 — j'sais pas : Lila écoute (plan serré court)
  P("jsais", "J'sais pas", 5, 10, tv([0.25, 1.75, 1.7], [0.1, 1.7, 1.4], [-0.62, 1.5, -1.5], [-0.62, 1.5, -1.5], 44, 43, SOIR, { sy: 0.5, flou: 0.004 })),
  // 23 — plus envie de rien : la chambre entière, elle toute petite dedans
  P("envie", "Plus envie d'rien", 5, 12, tv([-0.9, 1.8, 4.6], [-1.15, 2.1, 5.5], [0.05, 1.45, -1.0], [0.05, 1.6, -1.0], 47, 49, FROID, { sy: 0.53, flou: 0.002 })),
  // 24 — elle rigolait plus
  P("rigolait", "Elle rigolait plus", 6, 0, tv([0.75, 1.65, 3.7], [0.5, 1.6, 3.3], [0.1, 1.35, -0.9], [0.1, 1.35, -0.9], 45, 45, FROID, { sy: 0.52, flou: 0.0024 })),
  // 25 — elle dessinait plus
  P("dessinait", "Elle dessinait plus", 6, 3, tv([1.0, 2.7, 5.2], [0.6, 2.5, 4.8], [0.05, 1.05, 0.2], [0.05, 1.05, 0.2], 47, 47, FROID, { sy: 0.54, flou: 0.0022 })),
  // 26 — sa chanson
  P("chanson", "Sa chanson", 6, 6, tv([-0.8, 1.6, 5.8], [-0.4, 1.65, 5.4], [0.05, 1.5, 0.15], [0.08, 1.5, 0.15], 47, 47, FROID, { sy: 0.53, flou: 0.0024 })),
  // 27 — oubliée : on recule
  P("oubliee", "Oubliée", 6, 14, tv([0.5, 2.2, 5.0], [0.75, 2.9, 5.9], [0.0, 1.4, 0.1], [0.0, 1.45, 0], 47, 48, FROID, { sy: 0.53, flou: 0.0018 })),
  // 28 — c'est moi qui l'avais : le plus sobre du film
  P("moi", "C'est moi qui l'avais", 7, 0, tv([0.12, 1.5, 7.3], [0.0, 1.35, 6.8], [-0.04, 1.35, 1.2], [-0.02, 1.3, 1.2], 46, 46, SOIR, { sy: 0.53, flou: 0.0062, ouverture: 0.0011 })),
  // 29 — là, à la maison
  P("la", "Là, à la maison", 7, 8, tv([-0.2, 1.5, 7.2], [-0.4, 1.5, 7.0], [-0.05, 1.4, 0.6], [-0.05, 1.4, 0.4], 47, 47, SOIR, { sy: 0.53, flou: 0.003, focus: 6.4 })),
  // 30 — le train
  P("train", "J'ai pris le train", 8, 0, tv([-0.95, 1.7, 5.5], [-0.5, 1.6, 5.3], [0.02, 1.45, -0.1], [0.02, 1.45, -0.1], 49, 49, DEDANS, { sy: 0.52, flou: 0.0024 })),
  // 31 — trois heures : l'afficheur descend, le soir tombe
  P("heures", "Trois heures", 8, 4, tv([0.1, 1.95, 5.9], [0.12, 2.0, 5.7], [0.05, 2.05, -0.2], [0.05, 2.05, -0.2], 50, 50, DEDANS, { sy: 0.48, flou: 0.0016 })),
  // 32 — sa p'tite main dans la mienne
  P("main", "Sa p'tite main", 8, 6, tv([0.55, 1.35, 5.1], [0.35, 1.25, 4.8], [-0.08, 1.25, 0.1], [-0.08, 1.25, 0.1], 52, 52, DEDANS, { sy: 0.51, flou: 0.0026 })),
  // 33 — j'voulais pas la rendre
  P("rendre", "J'voulais pas la rendre", 8, 13, tv([0.1, 1.75, 5.2], [0.0, 1.85, 5.7], [-0.03, 1.65, -0.1], [-0.03, 1.8, -0.1], 50, 51, DEDANS, { sy: 0.5, flou: 0.0022 })),
  // 34 — c'est moi, ça ?
  P("porte", "C'est moi, ça ?", 9, 0, tv([-0.6, 1.95, 7.3], [-0.4, 1.9, 7.1], [-0.46, 1.5, -0.1], [-0.42, 1.5, 0.0], 50, 50, FROID, { sy: 0.53, flou: 0.002 })),
  // 35 — elle lui a sauté dans les bras
  P("saute", "Dans les bras", 9, 4, (c) => { const e = E(D(c)), k = lisse(borne((c.T - e.court) / (e.choc - e.court))); return v(plus([mel(-0.6, 0.2, k), mel(1.5, 1.55, k), mel(7.3, 6.6, k)], boum(c.T, e.choc, 0.09)), [mel(-0.45, -0.18, k), 1.5, 0.15], mel(51, 51, k), mix(FROID, OR, 0.7 * k), { sy: 0.55, flou: 0.0022 }); }),
  // 36 — y'en avait plus qu'une : la gerbe, l'onde qui repeint tout
  P("une", "Plus qu'une", 9, 11, (c) => { const e = E(D(c)), k = lisse(borne((c.T - e.onde + 0.1) / 1.0)); return v(plus([mel(0.35, 0.05, k), mel(1.55, 1.85, k), mel(6.2, 7.2, k)], boum(c.T, e.onde, 0.12)), [mel(-0.16, -0.2, k), mel(1.5, 1.7, k), mel(0.15, -0.3, k)], mel(51, 52, k), OR, { sy: 0.55, flou: 0.0016 }); }),
  // 37 — elle a éclaté de rire
  P("rire", "Éclaté de rire", 9, 16, tv([-0.1, 1.5, 7.9], [0.1, 1.6, 7.5], [0.14, 1.65, 0.1], [0.14, 1.65, 0.1], 51, 51, OR, { sy: 0.54, flou: 0.002 })),
  // 38 — l'immeuble, étage après étage
  P("immeuble", "Étage après étage", 9, 20, (c) => { const k = lisse(borne(c.p * 1.05)); return v(m3([0.6, 6.5, 8.2], [0.2, 7.6, 19.5], k), m3([0, 7.4, 0.5], [0, 7.7, 0], k), mel(46, 50, k), OR, { sy: 0.5, flou: 0.001 }); }),
  // 39 — à moi de partir : elle lui donne le bouton jaune
  P("partir", "À moi d'partir", 10, 0, tv([0.55, 1.75, 1.3], [0.2, 1.65, 0.8], [0.03, 1.5, -5.0], [0.03, 1.5, -5.0], 47, 47, OR, { sy: 0.53, flou: 0.0022 })),
  // 40 — tout droit : elle vient vers nous, elle ne se retourne pas
  P("droit", "J'me suis pas retournée", 10, 6, (c) => { const m = suit(jQuai(D(c)), c.T, EL).p, k = lisse(c.p); return v([mel(1.0, 0.95, k), mel(1.45, 1.5, k), m[2] + mel(6.1, 5.7, k)], [m[0] + 0.46, 1.42, m[2]], 48, OR, { sy: 0.54, flou: 0.0075, ouverture: 0.0018 }); }),
  // 41 — allez, file !
  P("file", "Allez, file !", 10, 11, tv([0.1, 1.65, 0.9], [0.35, 1.7, 0.5], [0.6, 1.6, -5.7], [0.6, 1.6, -5.7], 49, 49, OR, { sy: 0.53, flou: 0.0024 })),
  // 42 — et regarde devant : la main levée, sans tourner la tête
  P("devant", "Regarde devant", 10, 14, (c) => { const m = suit(jQuai(D(c)), c.T, EL).p, k = lisse(c.p); return v([mel(1.15, 0.85, k), 1.5, m[2] + mel(5.6, 5.5, k)], [m[0] + mel(0.36, 0.14, k), 1.45, m[2]], 48, OR, { sy: 0.54, flou: 0.0075, ouverture: 0.0018 }); }),
  // 43 — abonne-toi : t'es d'la ville
  P("abonne", "T'es d'la ville", 11, 0, tv([-0.5, 1.55, 5.6], [0.05, 1.7, 6.0], [0, 1.6, -2.2], [0, 1.6, -2.2], 48, 48, JOUR, { sy: 0.53, flou: 0.002 })),
  // 44 — demain, règle 30
  P("demain", "Règle n°30", 11, 5, tv([-0.75, 1.75, 4.2], [-1.1, 1.7, 3.8], [-1.32, 1.75, -2.8], [-1.32, 1.75, -2.8], 51, 51, JOUR, { sy: 0.52 })),
  // 45 — et toi ? elle, seule, et le bouton jaune
  P("question", "Et toi ?", 11, 8, (c) => { const e = E(D(c)), k = lisse(borne((c.T - e.c("question")) / 2.6)); return v([mel(-0.6, 0.1, k), mel(1.95, 1.55, k), mel(8.3, 7.5, k)], [mel(0.06, 0.14, k), 1.3, 2.2], mel(46, 45, k), JOUR, { sy: 0.54 }); }),
];
