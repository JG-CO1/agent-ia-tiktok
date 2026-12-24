/** « Règle n°30 » (dessin) — 44 plans, coupes sur les mots. Personnages entiers par défaut ; gros plans courts (la mine qui casse, « Salut », « Ben si », la couronne). Cadres 1080×1920 : rien d'important sous 62 %. */
import type { PlanGen } from "../../types";
import type { ReglageCine } from "../../cinema";
import type { EtatA } from "../atelier/Scene";
import { P, lisse, mel, mel3, secousse, viser } from "../cam";
import { acteurs, coup } from "./acteurs";
import { E, TABZ, borne, k01, surChemin, trace, type Donnees, type V3 } from "./histoire";

const D = (c: { data: unknown }) => c.data as Donnees;
type Et = Partial<ReglageCine>;
const JOUR: Et = { chaud: 0.03, sat: 1.13, contraste: 1.06, bloom: 0.1, seuil: 1.7, vignette: 0.22, expo: 1.08, ombres: [0.95, 0.98, 1.07] };
const DEDANS: Et = { chaud: 0.05, sat: 1.12, contraste: 1.05, bloom: 0.12, seuil: 1.6, vignette: 0.26, expo: 1.12, lumieres: [1.03, 1, 0.96], ombres: [0.97, 0.97, 1.06] };
/** Le couloir la nuit : bleu clair et lampes chaudes, le papier reste blanc. */
const NUIT: Et = { chaud: 0.02, sat: 1.12, contraste: 1.05, bloom: 0.18, seuil: 1.5, vignette: 0.3, expo: 1.24, lumieres: [1.04, 1, 0.95], ombres: [0.92, 0.96, 1.12] };
const OR: Et = { chaud: 0.06, sat: 1.15, contraste: 1.05, bloom: 0.18, seuil: 1.5, vignette: 0.24, expo: 1.12, lumieres: [1.05, 1.01, 0.93], ombres: [0.97, 0.95, 1.07] };
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
type O = { sx?: number; sy?: number; gros?: boolean; flou?: number; texte?: number; focus?: number; ouverture?: number };
/** Plan : caméra en `pos`, sujet net en `s`, placé à (sx, sy) de l'écran. */
const v = (pos: V3, s: V3, fov: number, et: Et, o: O = {}): EtatA => ({ cam: viser(pos, s, fov, o.sx ?? 0.5, o.sy ?? 0.5), texte: o.texte ?? 0, cine: { focus: o.focus ?? dist(pos, s), ouverture: o.ouverture ?? (o.gros ? 0.0009 : 0.0004), flou: o.flou ?? (o.gros ? 0.007 : 0.0026), ...et } });
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const boum = (T: number, t0: number, a = 0.05): V3 => { const k = coup(T, t0) * a; return [0.3 * k * Math.sin(T * 40), -k, 0.4 * k]; };
const tv = (a: V3, b: V3, sa: V3, sb: V3, fa: number, fb: number, et: Et, o: O = {}) => (c: { p: number }): EtatA => { const k = lisse(c.p); return v(mel3(a, b, k), mel3(sa, sb, k), mel(fa, fb, k), et, o); };

export const PLANS_DESSIN: PlanGen[] = [
  // 0 — l'image qui dit tout : au bout du couloir, un bonhomme en crayon fait coucou des trois mains ; Noah est figé, puis recule d'un pas
  P("couloir", "Au bout du couloir", 0, 0, (c) => { const z = 1 - Math.exp(-c.T / 0.22), k = lisse(borne((c.T - 0.55) / 0.8)); return v(plus([mel(-0.95, -0.2, z) + 0.08 * k, mel(2.5, 1.6, z), mel(6.2, 7.75, z)], secousse(c.T, 0.01 * (1 - z))), [mel(0.18, 0.24, z), 1.38, 1.6], mel(59, 52, z), NUIT, { sy: mel(0.6, 0.55, z), flou: 0.0014, focus: 6, texte: c.T < 0.95 ? 1 : 0 }); }),
  // 1 — il m'attend : il se tourne (de profil, une simple feuille), puis nous refait coucou
  P("attend", "Il m'attend", 0, 4, tv([0.5, 1.35, 3.7], [0.1, 1.25, 3.3], [-0.36, 1.15, -1.05], [-0.36, 1.12, -1.05], 47, 46, NUIT, { sy: 0.53 })),
  // 2 — la règle
  P("regle", "La règle n°30", 1, 0, tv([0.75, 1.7, 5.9], [0.2, 1.85, 5.4], [-0.02, 1.72, -0.8], [-0.04, 1.72, -0.8], 52, 52, JOUR, { sy: 0.51 })),
  // 3 — la ville : des frigos couverts de dessins aux fenêtres
  P("fait", "Un dessin qu'on t'a fait", 1, 7, tv([-2.1, 1.8, 2.5], [-2.6, 1.95, 1.7], [-2.72, 1.85, -4.0], [-2.75, 1.85, -4.0], 47, 47, JOUR, { sy: 0.52 })),
  // 4 — sinon… la poubelle de la rue s'ouvre
  P("sinon", "Sinon il revient", 1, 16, (c) => { const k = lisse(c.p); return v(plus([mel(0.9, 0.3, k), mel(1.5, 1.4, k), mel(5.2, 4.9, k)], boum(c.T, E(D(c)).eclos, 0.07)), [mel(0.6, 0.18, k), mel(1.45, 1.35, k), -0.9], 50, JOUR, { sy: 0.53 }); }),
  // 5 — à pied
  P("pied", "À pied", 1, 19, tv([0.9, 1.5, 5.7], [1.4, 1.35, 5.4], [1.38, 1.35, -1.2], [1.6, 1.35, -1.2], 51, 51, JOUR, { sy: 0.53 })),
  // 6 — c'est ma sœur qui l'a fait
  P("soeur", "C'est ma sœur", 2, 0, tv([-0.35, 1.5, 6.4], [0.05, 1.45, 6.1], [0.1, 1.3, 0.5], [0.13, 1.3, 0.5], 49, 48, DEDANS, { sy: 0.54 })),
  // 7 — un par jour, glissés sous la porte
  P("jour", "Un par jour", 2, 7, tv([-1.5, 1.75, 3.5], [-1.9, 1.6, 3.0], [-2.25, 0.85, -1.7], [-2.25, 0.75, -1.5], 48, 47, DEDANS, { sy: 0.5 })),
  // 8 — et frérot…
  P("frerot", "Et frérot…", 2, 11, tv([0.2, 1.55, 5.7], [0.05, 1.6, 5.5], [0.28, 1.35, 0.9], [0.26, 1.4, 0.9], 47, 46, DEDANS, { sy: 0.53 })),
  // 9 — elle dessine mal : la langue tirée, de tout son poids
  P("mal", "Elle dessine mal", 2, 13, tv([0.95, 1.5, 3.7], [0.35, 1.35, 3.4], [-0.3, 0.95, -0.1], [-0.33, 0.92, -0.1], 46, 45, DEDANS, { sy: 0.53 })),
  // 10 — MAL ! la mine casse (très court, la main entre par le haut du cadre)
  P("casse", "Mal !", 2, 15, (c) => { const k = lisse(c.p); return v(plus([mel(0.45, 0.3, k), mel(1.4, 1.35, k), mel(2.9, 2.6, k)], boum(c.T, E(D(c)).craque, 0.05)), [TABZ[0] + 0.06, 1.02, TABZ[2] - 0.05], 38, DEDANS, { sy: 0.5, gros: true, flou: 0.004 }); }),
  // 11 — la feuille brandie, fière
  P("brandit", "Fière", 2, 17, tv([0.25, 1.0, 6.4], [-0.1, 1.15, 5.8], [-0.25, 1.5, 1.2], [-0.25, 1.55, 1.2], 47, 46, DEDANS, { sy: 0.53 })),
  // 12 — trois bras, une couronne
  P("feuille", "Trois bras, une couronne", 3, 1, tv([0.42, 1.6, 5.3], [0.32, 1.5, 4.8], [0.32, 1.42, 1.1], [0.32, 1.38, 1.1], 46, 45, DEDANS, { sy: 0.53 })),
  // 13 — une jambe plus courte que l'autre
  P("jambe", "Une jambe plus courte", 3, 10, tv([-0.25, 1.35, 6.4], [0.05, 1.3, 6.0], [0.24, 1.3, 0.9], [0.24, 1.3, 0.9], 46, 46, DEDANS, { sy: 0.54 })),
  // 14 — poubelle : la boule au ralenti ; à la porte, elle n'a rien vu
  P("poubelle", "Poubelle", 3, 15, tv([0.5, 1.75, 6.7], [0.35, 1.6, 6.4], [-0.08, 1.35, -1.3], [-0.1, 1.35, -1.3], 52, 52, DEDANS, { sy: 0.53 })),
  // 15 — et là, la nuit
  P("nuit", "La nuit", 4, 0, tv([1.2, 1.9, 6.4], [1.0, 1.75, 6.0], [1.72, 1.1, -0.9], [1.7, 1.1, -0.9], 56, 56, NUIT, { sy: 0.54 })),
  // 16 — scritch : la caméra suit le trait rouge au ras du mur
  P("scritch", "Scritch", 4, 4, (c) => { const s = trace(D(c), c.T), a = surChemin(s).p, b = surChemin(s - 0.5).p, m: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]; return v([-0.72 + 0.1 * Math.sin(c.T * 1.7), mel(m[1], 1.55, 0.5) + 0.12, Math.min(m[2] + 2.15, 7.15)], [mel(m[0], -1.85, 0.4), m[1], m[2] + 0.1], 50, NUIT, { sx: 0.5, sy: 0.47, flou: 0.0034 }); }),
  // 17 — y'avait du crayon rouge
  P("mur", "Du crayon rouge sur le mur", 4, 7, (c) => { const n = acteurs(D(c), c.T)[0].p, k = lisse(c.p); return v([mel(1.0, 0.75, k), 1.65, n[2] - mel(4.9, 4.5, k)], [n[0] - 0.28, 1.38, n[2]], 48, NUIT, { sy: 0.54 }); }),
  // 18 — et au bout, y'avait… moi
  P("bout", "Et au bout, moi", 4, 16, tv([0.45, 1.85, 7.1], [0.25, 1.7, 6.6], [-0.6, 1.4, 0.2], [-0.66, 1.35, -0.4], 50, 50, NUIT, { sy: 0.54, focus: 7.5, flou: 0.0016 })),
  // 19 — salut ! (gros plan, 0,8 s)
  P("salut", "Salut !", 5, 0, tv([0.25, 1.35, 1.7], [0.1, 1.4, 1.35], [0, 1.32, -1.9], [0, 1.36, -1.9], 42, 41, NUIT, { sy: 0.48, gros: true, flou: 0.004 })),
  // 20 — désolé, je boite
  P("boite", "Désolé, je boite", 5, 1, tv([0.4, 1.3, 4.0], [0.1, 1.2, 3.7], [0.02, 1.12, -0.9], [0.0, 1.1, -0.8], 46, 45, NUIT, { sy: 0.53 })),
  // 21 — c'est elle qui m'a fait comme ça
  P("elle", "C'est elle", 5, 4, tv([-0.45, 1.6, 5.7], [-0.1, 1.6, 5.4], [-0.12, 1.35, -0.7], [-0.1, 1.35, -0.7], 49, 49, NUIT, { sy: 0.53 })),
  // 22 — et derrière lui…
  P("derriere", "Et derrière lui", 6, 0, tv([0.0, 1.65, 4.4], [0.05, 1.55, 3.7], [0.0, 1.35, -3.6], [0.0, 1.3, -4.2], 48, 48, NUIT, { sy: 0.53, flou: 0.0016 })),
  // 23 — les quarante autres ! (l'effet)
  P("quarante", "Les quarante", 6, 3, (c) => { const e = E(D(c)), k = lisse(c.p); return v(plus([mel(0.1, -0.04, k), mel(1.7, 2.4, k), mel(7.2, 8.05, k)], boum(c.T, e.vol + 0.08, 0.1)), [mel(-0.12, 0, k), mel(1.6, 1.62, k), mel(0.2, -0.6, k)], mel(52, 51, k), NUIT, { sy: 0.53, flou: 0.0012, focus: 6 }); }),
  // 24 — moi, j'suis pompier
  P("pompier", "Pompier", 6, 6, tv([0.2, 1.5, 7.7], [0.0, 1.45, 7.35], [0.1, 1.35, 1.2], [0.12, 1.35, 1.2], 49, 49, NUIT, { sy: 0.54, flou: 0.0018 })),
  // 25 — moi, je vole
  P("vole", "Je vole", 6, 9, tv([-0.3, 1.05, 7.2], [0.1, 1.1, 6.9], [0.0, 1.75, 0.6], [0.05, 1.7, 0.8], 50, 50, NUIT, { sy: 0.52, flou: 0.0016 })),
  // 26 — moi, je porte la maison, sur une main
  P("maison", "La maison sur une main", 6, 12, tv([0.2, 1.5, 6.5], [0.05, 1.55, 6.0], [0.2, 1.65, -0.2], [0.2, 1.7, -0.2], 49, 49, NUIT, { sy: 0.53, flou: 0.002 })),
  // 27 — mais vous m'ressemblez pas !
  P("mais", "Vous m'ressemblez pas", 7, 0, tv([0.6, 1.6, -4.3], [0.15, 1.6, -3.9], [0.05, 1.4, 1.5], [0.05, 1.4, 1.5], 47, 47, NUIT, { sy: 0.54, flou: 0.0022 })),
  // 28 — ben si (gros plan, presque silencieux)
  P("bensi", "Ben si", 7, 6, tv([0.12, 1.4, 1.95], [0.05, 1.42, 1.7], [0, 1.38, -1.2], [0, 1.4, -1.2], 42, 42, NUIT, { sy: 0.48, gros: true, flou: 0.005 })),
  // 29 — c'est comme ça qu'elle te voit
  P("voit", "Elle te voit comme ça", 7, 8, tv([0.25, 1.65, -3.3], [0.1, 1.65, -2.95], [0.05, 1.42, 1.45], [0.05, 1.5, 1.45], 47, 45, NUIT, { sy: 0.52, flou: 0.004 })),
  // 30 — avec une couronne : d'une feuille à l'autre
  P("couronne", "Avec une couronne", 8, 0, (c) => { const e = E(D(c)), x = -1.35 + 1.35 * k01(c.T, e.c1 - 0.14, e.c1 + 0.14) + 1.35 * k01(c.T, e.c2 - 0.14, e.c2 + 0.14); return v([x * 0.93, 1.8, 1.0 - 0.15 * c.p], [x, 1.74, -1.62], 41, NUIT, { sy: 0.47, gros: true, flou: 0.004 }); }),
  // 31 — tous les jours elle me met une couronne : Zoé dort, le crayon jaune usé dans la main
  P("jours", "Tous les jours", 8, 3, tv([-0.05, 2.2, 1.7], [0.35, 2.05, 1.0], [1.75, 0.95, -1.2], [1.9, 0.9, -1.2], 48, 47, NUIT, { sy: 0.52, flou: 0.0024 })),
  // 32 — je les ai tous remis au mur
  P("colle", "Tous au mur", 9, 0, tv([-0.4, 1.85, 5.6], [0.3, 2.2, 6.4], [0.15, 1.75, -1.8], [0.55, 2.1, -2.2], 49, 49, DEDANS, { sy: 0.52, flou: 0.0014 })),
  // 33 — un par un
  P("unparun", "Un par un", 9, 7, tv([-1.6, 1.95, 3.0], [-1.45, 2.0, 2.6], [0.3, 1.65, -1.8], [0.28, 1.7, -1.8], 46, 45, DEDANS, { sy: 0.5, flou: 0.002 })),
  // 34 — même celui où j'ai pas d'nez
  P("nez", "Celui sans nez", 9, 10, tv([0.95, 1.95, 4.4], [0.75, 2.05, 3.9], [0.55, 1.8, -1.9], [0.55, 1.85, -1.9], 47, 46, DEDANS, { sy: 0.52, flou: 0.0016 })),
  // 35 — et c'est moi qui l'ai dessinée
  P("tour", "C'est moi qui dessine", 10, 0, tv([-0.15, 1.6, 5.7], [0.3, 1.5, 5.4], [0.34, 1.15, -0.1], [0.36, 1.12, -0.1], 51, 50, DEDANS, { sy: 0.54 })),
  // 36 — elle, avec une cape
  P("cape", "Une cape", 10, 10, tv([0.25, 2.45, 3.0], [0.05, 2.45, 2.7], [-0.31, 1.1, -0.1], [-0.31, 1.08, -0.1], 47, 46, DEDANS, { sy: 0.5, flou: 0.002 })),
  // 37 — je dessine aussi mal qu'elle
  P("pire", "Aussi mal qu'elle", 10, 14, tv([-0.1, 1.5, 5.9], [-0.25, 1.45, 5.3], [-0.3, 1.32, 1.1], [-0.3, 1.35, 1.1], 46, 46, DEDANS, { sy: 0.53 })),
  // 38 — c'est MOI, ça ?!
  P("moi", "C'est moi, ça ?!", 10, 20, tv([0.05, 1.2, 4.7], [-0.15, 1.15, 4.1], [-0.25, 0.92, 1.15], [-0.25, 0.95, 1.15], 44, 42, DEDANS, { sy: 0.51, flou: 0.004 })),
  // 39 — le dessin est sorti de la feuille
  P("sorti", "Sorti de la feuille", 11, 0, tv([0.35, 2.3, 7.4], [0.05, 1.9, 7.7], [0.0, 1.15, 1.2], [0.0, 1.4, 1.2], 50, 49, DEDANS, { sy: 0.54, flou: 0.002 })),
  // 40 — et l'a prise dans ses bras
  P("bras", "Dans ses bras", 11, 9, tv([-0.6, 2.0, 6.6], [-0.2, 1.95, 6.1], [0.24, 1.4, 0.85], [0.26, 1.38, 0.85], 47, 46, OR, { sy: 0.53, flou: 0.003 })),
  // 41 — abonne-toi : t'es d'la ville
  P("abonne", "T'es d'la ville", 12, 0, tv([0.3, 1.6, 6.3], [0.6, 1.75, 5.7], [0.68, 1.6, -0.2], [0.7, 1.65, -0.2], 47, 47, OR, { sy: 0.53, flou: 0.0018 })),
  // 42 — demain, règle 31
  P("demain", "Règle n°31", 12, 6, tv([0.1, 1.75, 5.9], [0.3, 1.8, 5.6], [-0.02, 1.72, -0.8], [0.0, 1.72, -0.8], 52, 52, JOUR, { sy: 0.51 })),
  // 43 — et toi ? tous les deux devant le mur plein, le crayon jaune usé
  P("question", "Et toi ?", 12, 9, (c) => { const e = E(D(c)), k = lisse(borne((c.T - e.c("question")) / 2.8)); return v([mel(-0.55, -0.05, k), mel(1.95, 1.65, k), mel(6.9, 6.3, k)], [mel(-0.06, -0.1, k), mel(1.55, 1.5, k), 0.6], mel(50, 49.5, k), OR, { sy: 0.54, flou: 0.0018 }); }),
];
