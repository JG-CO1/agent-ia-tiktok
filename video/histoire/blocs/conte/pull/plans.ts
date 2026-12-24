/**
 * « Règle n°23 » (pull) — 32 plans, tous coupés sur un mot (table DECOUPE de histoire.ts). Un plan sur trois en gros plan (fond flou), jamais deux
 * valeurs identiques à la suite. La bande de l'animation S'ABONNER (51 à 64 % de la hauteur) reste sans visage au plan « abonne ».
 */
import type { ReglageCine } from "../../cinema";
import type { CtxGen, PlanGen } from "../../types";
import type { EtatA } from "../atelier/Scene";
import { P, lisse, mel, viser, type V3 } from "../cam";
import { fen, k01, pt } from "../fleurs/poses";
import { TEL_C, pullDe, sqDe } from "./acteurs";
import { REVEIL, surRoute } from "./decors";
import { CALIN_CH, DECOUPE, E, GP_J, LOU_G, N, PORTE_X, PULL_E, TRAVERSE, souvenir, trotte, type Donnees, type Plan } from "./histoire";
import { bout, geo, ptM } from "./pull";

type Amb = "jour" | "soir" | "dedans" | "cabine" | "nuit" | "magie" | "or" | "doux" | "fete";
const G: Record<Amb, ReglageCine> = {
  jour: { chaud: 0.015, sat: 1.12, contraste: 1.06, bloom: 0.3, seuil: 1.2, vignette: 0.26, expo: 0.98, lumieres: [1.05, 1.0, 0.95], ombres: [0.93, 0.97, 1.09], grain: 0.018 },
  soir: { chaud: 0.03, sat: 1.12, contraste: 1.06, bloom: 0.48, seuil: 1.12, vignette: 0.32, expo: 1.12, lumieres: [1.07, 1.0, 0.94], ombres: [0.92, 0.92, 1.14], grain: 0.02 },
  dedans: { chaud: 0.02, sat: 1.1, contraste: 1.05, bloom: 0.34, seuil: 1.16, vignette: 0.28, expo: 1.03, lumieres: [1.05, 1.0, 0.95], ombres: [0.96, 0.96, 1.06], grain: 0.02 },
  cabine: { chaud: 0.03, sat: 1.1, contraste: 1.06, bloom: 0.46, seuil: 1.12, vignette: 0.36, expo: 1.14, lumieres: [1.07, 1.0, 0.92], ombres: [0.92, 0.95, 1.12], grain: 0.024 },
  nuit: { chaud: 0.02, sat: 1.1, contraste: 1.06, bloom: 0.44, seuil: 1.12, vignette: 0.34, expo: 1.16, lumieres: [1.07, 1.0, 0.93], ombres: [0.92, 0.94, 1.12], grain: 0.024 },
  magie: { chaud: 0.05, sat: 1.14, contraste: 1.05, bloom: 0.68, seuil: 1.06, vignette: 0.36, expo: 1.16, lumieres: [1.09, 1.0, 0.9], ombres: [0.96, 0.92, 1.1], grain: 0.022 },
  or: { chaud: 0.06, sat: 1.1, contraste: 1.04, bloom: 0.6, seuil: 1.1, vignette: 0.32, expo: 1.06, lumieres: [1.08, 1.01, 0.9], ombres: [1.0, 0.94, 1.02], grain: 0.022 },
  doux: { chaud: 0.03, sat: 1.1, contraste: 1.05, bloom: 0.5, seuil: 1.1, vignette: 0.34, expo: 1.16, lumieres: [1.07, 1.0, 0.94], ombres: [0.95, 0.93, 1.1], grain: 0.022 },
  fete: { chaud: 0.05, sat: 1.15, contraste: 1.05, bloom: 0.55, seuil: 1.1, vignette: 0.3, expo: 1.3, lumieres: [1.08, 1.01, 0.92], ombres: [0.92, 0.92, 1.12], grain: 0.022 },
};
const NET: ReglageCine = { flou: 0, ouverture: 0 };
/** Gros plan : fond franchement flou. */
const GP: ReglageCine = { ouverture: 0.0011, flou: 0.0075 };
const MOY: ReglageCine = { ouverture: 0.0005, flou: 0.0045 };
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const mv = (a: V3, b: V3, q: number): V3 => [mel(a[0], b[0], q), mel(a[1], b[1], q), mel(a[2], b[2], q)];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
type Opt = { texte?: number; sx?: number; fx?: EtatA["fx"]; foyer?: V3 };
function vue(amb: Amb, pos: V3, look: V3, fov: number, sy = 0.45, cine: ReglageCine = {}, o: Opt = {}): EtatA {
  return { cam: viser(pos, look, fov, o.sx ?? 0.5, sy), texte: o.texte, fx: o.fx, cine: { ...G[amb], focus: dist(pos, o.foyer ?? look), ...MOY, ...cine } };
}
const trv = (c: CtxGen, amb: Amb, a: V3, b: V3, la: V3, lb: V3, fov: number | [number, number], sy = 0.45, cine: ReglageCine = {}, o: Opt = {}, k = lisse(c.p)): EtatA => vue(amb, mv(a, b, k), mv(la, lb, k), typeof fov === "number" ? fov : mel(fov[0], fov[1], k), sy, cine, o);
const tete = (d: Donnees, T: number, id: string, p: V3 = [0, 0.4, 0]): V3 => { const s = sqDe(d, T, id); return s ? pt(s.tete, p) : [0, 2, 0]; };
const secoue = (T: number, t0: number, a: number, tau = 0.35): V3 => { if (T < t0) return [0, 0, 0]; const k = a * Math.exp(-(T - t0) / tau); return [Math.sin(T * 71) * k, Math.sin(T * 59 + 1) * k, Math.sin(T * 47 + 2) * k * 0.5]; };
/** Centre de l'étreinte, dans l'entrée. */
const COEUR: V3 = [PULL_E[0], 1.35, (PULL_E[2] + LOU_G[2]) / 2];

/** Dernier cadre du plan « tour » (tous les deux entiers) : il revient à la fin du plan « papa ». */
const TOUR_FIN: { pos: V3; look: V3 } = { pos: [3.23, 2.71, 0.9], look: [0.45, 0.98, -0.27] };

type Fn = (c: CtxGen) => EtatA;
const PL: Record<Plan, [string, Fn]> = {
  // ---------------------------------------------------------------- 1 Il est revenu
  retour: ["IMAGE 0 — « J'ai vendu mon pull cinq euros » (accroche, plan serré) : un pull VIDE serre Lou tout seul sur le pas de la porte ; son visage, le col noir où il n'y a personne, le billet encore à la main", (c) => {
    const k = lisse(c.p), h = tete(N(c), c.T, "lou");
    // la caméra plonge vers eux dès l'image 0 (elle arrive en 0,7 s), puis avance doucement
    const e = 1 - Math.pow(1 - Math.min(1, c.T / 0.7), 3);
    return vue("soir", mv([0.7, 4.3, 4.6], mv([3.05, 2.75, 2.75], [2.85, 2.62, 2.5], k), e), mv([PORTE_X - 0.5, 1.2, 0.9], [PORTE_X + 0.06, 1.62, 0.4], e), mel(56, 48, e), 0.545, { ouverture: 0.0009, flou: 0.0065 }, { texte: c.T < 1.42 ? 1 : Math.max(0, 1 - (c.T - 1.42) / 0.1), foyer: h });
  }],
  pied: ["« Il est revenu. À pied » (plan large, plongée) : le pull vide avance vers nous, entier, le col creux et noir ; Lou entière sur le seuil ; derrière lui, deux longues traces", (c) => trv(c, "soir", [0.2, 2.7, 6.9], [0.35, 3.1, 7.9], [0.5, 0.7, 1.0], [0.5, 0.7, 1.3], 53, 0.45, { ouverture: 0.0003, flou: 0.003 }, { foyer: add(pullDe(N(c), c.T)!.p, [0, 0.5, 0.2]) })],
  // ---------------------------------------------------------------- 2 La règle
  panneau: ["« C'est la règle n°23, dans ma ville » : le panneau (un cadeau barré), les passants habitués", (c) => trv(c, "jour", [-0.75, 1.95, 6.3], [-0.95, 2.0, 5.3], [-1.85, 2.5, -1.1], [-1.88, 2.62, -1.1], 50, 0.41, { ouverture: 0.0005, flou: 0.0055 })],
  cadeau: ["« Un cadeau, tu l'revends pas. Sinon il rentre » (plan serré) : un monsieur compte ses billets ; la grosse peluche qu'il a vendue se plante derrière lui", (c) => { const e = E(N(c)); return vue("jour", add(mv([-0.5, 2.6, 7.6], [-0.5, 2.65, 7.35], lisse(c.p)), secoue(c.T, e.peluche, 0.03)), [-0.28, 1.62, 0.2], 48, 0.46, { ouverture: 0.0007, flou: 0.006 }, { foyer: [0.0, 2, 0.3] }); }],
  grillepain: ["« Hier, dans ma rue, y'avait un grille-pain qui marchait dans la neige » : tartine au vent, une trottinette et un réveil derrière lui ; le voisin ne lève même pas le nez", (c) => { const q = trotte(GP_J(N(c)), c.T).p, k = lisse(c.p); return vue("jour", add(q, mv([0.75, 1.15, 3.7], [0.55, 0.95, 3.1], k)), add(q, [-0.18, 0.72, -1.0]), 50, 0.48, { ouverture: 0.0006, flou: 0.0055 }, { foyer: add(q, [0, 0.7, 0.3]) }); }],
  boude: ["« Il boudait » (gros plan) : sourcils, joues gonflées, une bouffée de miettes", (c) => { const e = E(N(c)), q = trotte(GP_J(N(c)), c.T).p, k = lisse(c.p); return vue("jour", add(add(q, mv([0.46, 0.98, 3.35], [0.34, 0.92, 2.95], k)), secoue(c.T, e.pouf, 0.02)), add(q, [0.02, 0.82, 0.1]), 42, 0.42, GP); }],
  // ---------------------------------------------------------------- 3 Le pull moche
  veux: ["« Mais moi, ce pull, j'en voulais plus » : elle le tient à bout de bras ; son col retombe", (c) => trv(c, "dedans", [0.45, 2.2, 5.6], [0.25, 2.15, 5.1], [-0.02, 1.25, 0.4], [-0.02, 1.28, 0.4], 45, 0.445, MOY, { foyer: [0, 1.4, 0.8] })],
  miroir: ["« Il était moche. Mais moche, frère ! » : dans la glace, Lou engloutie dans le pull ; les manches tombent jusqu'aux pieds (1re fois qu'on montre leur longueur)", (c) => trv(c, "dedans", [1.35, 1.8, 3.5], [1.0, 1.8, 3.42], [-4.4, 1.22, 0.62], [-4.4, 1.28, 0.62], [41, 40], 0.45, { ouverture: 0.0002, flou: 0.0025 }, { foyer: [-4.7, 1.4, 0.7] })],
  traine: ["« Et les manches, elles traînaient par terre » (ras du sol) : deux traînes de laine sur le parquet, elle marche dessus", (c) => { const e = E(N(c)), q = trotte(TRAVERSE(N(c)), c.T).p, k = lisse(c.p); return vue("dedans", add(add(q, mv([2.6, 0.7, 2.3], [2.5, 0.9, 2.4], k)), secoue(c.T, e.trebuche, 0.035)), add(q, [-0.2, 1.02, -0.2]), 52, 0.47, { ouverture: 0.0004, flou: 0.0035 }, { foyer: add(q, [0, 0.8, 0]) }); }],
  // ---------------------------------------------------------------- 4 Papa
  bateau: ["« C'est papa qui l'a tricoté. Sur son bateau » : en pleine tempête, un géant, la langue tirée, deux aiguilles minuscules ; ça tangue", (c) => { const T = c.T, r = 0.1 * Math.sin(T * 1.7); return trv(c, "cabine", [-0.05 + r, 2.3, 5.4], [0.05 + r, 2.25, 4.8], [-0.1, 2.0, -0.6], [-0.02, 2.05, -0.6], 52, 0.475, { ouverture: 0.0003, flou: 0.003 }); }],
  mesure: ["« Il rentre qu'au printemps » (plan serré) : il déroule la manche le long de SON bras : pile du col au poignet (2e fois)", (c) => trv(c, "cabine", [0.75, 2.75, 5.3], [0.85, 2.7, 4.8], [1.0, 2.1, -0.4], [1.05, 2.12, -0.4], [55, 53], 0.44, MOY, { foyer: [0.9, 2.3, -0.2] })],
  // ---------------------------------------------------------------- 5 Vendu, plus loin
  vend: ["« Alors j'l'ai vendu plus loin » : elle bourre le carton ; une manche s'accroche à son poignet ; scotch", (c) => { const e = E(N(c)), k = lisse(c.p); return vue("dedans", add(mv([0.62, 2.55, 4.6], [0.45, 2.62, 4.25], k), secoue(c.T, e.scotch, 0.03)), [0.1, 1.48, 0.6], 46, 0.355, MOY, { foyer: [0.05, 1.6, 0.8] }); }],
  carte: ["« À une dame, à l'autre bout du pays » : le pays en relief, le colis file sur la route, des montagnes jusqu'à la mer ; la dame l'attrape", (c) => {
    const e = E(N(c)), u = k01((c.T - e.roule) / (e.livre - e.roule), 0, 1), q = surRoute(0.03 + 0.93 * u).p, k = lisse(c.p);
    return vue("jour", add(q, mv([0.55, 2.0, 3.0], [0.5, 0.95, 2.35], k)), add(q, mv([0.0, 0.35, -1.4], [-0.62, 0.62, -0.1], k)), 48, 0.47, { ouverture: 0.0003, flou: 0.003 }, { foyer: q });
  }],
  bon: ["« J'me suis dit : là, c'est bon. Trois jours après… » : vautrée sur son lit, le billet en éventail ; une, deux, trois pages du calendrier tombent", (c) => trv(c, "dedans", [0.15, 2.0, 3.0], [0.3, 2.05, 2.3], [0.54, 1.78, -1.8], [0.66, 1.95, -1.9], 49, 0.45, { ouverture: 0.0002, flou: 0.0025 })],
  // ---------------------------------------------------------------- 6 Toc. Toc. Toc.
  toc1: ["« Toc. » (serré) : la manche mouillée frappe à la porte", (c) => { const e = E(N(c)); return vue("soir", add(mv([-1.95, 1.75, 4.95], [-1.75, 1.7, 4.7], lisse(c.p)), secoue(c.T, e.toc[0], 0.03, 0.2)), [1.52, 1.0, 0.9], 38, 0.45, MOY); }],
  toc2: ["« Toc. » : Lou s'arrête net, sa tasse à la main ; derrière elle, la porte tremble", (c) => { const e = E(N(c)), h = tete(N(c), c.T, "lou"); return vue("nuit", add(add(h, mv([-0.5, -0.1, 3.1], [-0.42, -0.12, 2.85], lisse(c.p))), secoue(c.T, e.toc[1], 0.02, 0.2)), add(h, [0.05, -0.2, 0]), 42, 0.42, { ouverture: 0.0004, flou: 0.0035 }); }],
  toc3: ["« Toc. » (très gros plan) : le bout de laine contre le bois, l'eau qui gicle", (c) => { const e = E(N(c)); return vue("soir", add(mv([PORTE_X - 1.75, 1.98, 1.15], [PORTE_X - 1.6, 1.95, 1.05], lisse(c.p)), secoue(c.T, e.toc[2], 0.035, 0.2)), [PORTE_X - 0.14, 1.66, 0.34], 44, 0.48, GP); }],
  // ---------------------------------------------------------------- 7 Trempé
  trempe: ["« Il était trempé » (plan large de trois quarts) : la porte s'ouvre sur la nuit ; Lou et lui, entiers, face à face ; il dégouline, le col bas", (c) => trv(c, "nuit", [3.6, 1.9, 4.1], [3.4, 1.8, 3.85], [-0.1, 1.05, -0.3], [-0.08, 1.05, -0.32], [51, 50], 0.45, { ouverture: 0.0004, flou: 0.004 }, { foyer: PULL_E })],
  trou: ["« Il avait un trou au coude » (très gros plan) : il tourne la manche pour montrer ; rien dedans", (c) => { const p = pullDe(N(c), c.T)!, m = ptM(bout(p, "g", 0.5)), k = lisse(c.p), h = geo(p).axe(1).p, but = mv(m, h, 0.3); return vue("nuit", add(but, mv([1.35, 0.42, 2.75], [1.2, 0.36, 2.3], k)), but, 41, 0.46, GP, { foyer: m }); }],
  ticket: ["« Et dans sa manche, y'avait un ticket d'bus » (très gros plan) : il le tend, tout humble", (c) => { const p = pullDe(N(c), c.T)!, m = ptM(bout(p, "d")), e = E(N(c)), k = k01(c.T, e.tend - 0.5, e.tic - 0.35); return vue("nuit", mv([0.5, 1.45, 2.6], add(m, [0.12, 0.42, 1.85]), k), mv([0.08, 0.95, -0.7], add(m, [0.03, 0.16, 0]), k), 42, 0.47, GP, { foyer: mv([0.08, 0.95, -0.7], add(m, [0, 0.15, 0.1]), k) }); }],
  // ---------------------------------------------------------------- 8 Elle crie
  pourquoi: ["LOU (gros plan) : « Mais pourquoi tu reviens ?! » : elle crie, les yeux mouillés", (c) => { const h = tete(N(c), c.T, "lou"), k = lisse(c.p); return vue("nuit", add(h, mv([1.95, 0.16, -2.05], [1.78, 0.12, -1.86], k)), add(h, [0, -0.1, 0]), 37, 0.44, GP); }],
  taille: ["LOU : « T'es même pas à ma taille ! » (de côté, tous les deux entiers) : elle, grande et fâchée ; lui baisse le col, les manches retombent", (c) => trv(c, "nuit", [4.45, 1.9, 0.95], [4.25, 1.8, 0.8], [-0.2, 1.15, -0.3], [-0.2, 1.12, -0.3], [57, 56], 0.45, { ouverture: 0.0005, flou: 0.004 }, { foyer: [0.0, 1.4, -0.2] })],
  // ---------------------------------------------------------------- 9 L'effet
  leve: ["EFFET — « Et là… il a levé ses manches » (contre-plongée, tous les deux entiers) : la laine s'allume, les fils dorés montent en spirale, la neige se fige en l'air", (c) => { const e = E(N(c)), k = k01(c.T, e.leve - 0.3, e.haut + 0.4); return vue("magie", mv([3.7, 1.7, 3.3], [3.95, 1.0, 3.35], k), mv([-0.25, 1.2, -0.3], [-0.33, 1.62, -0.4], k), mel(54, 59, k), 0.45, { ouverture: 0.0003, flou: 0.003 }, { foyer: PULL_E }); }],
  autour: ["EFFET — « Ses manches beaucoup trop longues. Et il les a passées autour de moi » : elle tombe à genoux, le tourbillon se resserre avec les manches", (c) => { const e = E(N(c)), k = k01(c.T, e.c.autour, e.serre), a = 0.12 * (c.T - e.c.autour); return vue("magie", add(mv([4.1, 2.2, -0.35], [3.4, 2.1, -0.2], k), [0, 0, a * 0.2]), mv([0.12, 1.85, -0.4], [0.12, 1.5, -0.58], k), 47 - 3 * k, 0.44, { ouverture: 0.0005, flou: 0.005 }, { foyer: [0.3, 1.7, -0.4] }); }],
  tour: ["EFFET — « Elles faisaient pile le tour » (vue de dessus) : les deux bouts se rejoignent dans son dos, exactement", (c) => { const e = E(N(c)), k = lisse(c.p); return vue("magie", add(mv([3.3, 2.3, 0.75], [2.85, 2.05, 0.1], k), secoue(c.T, e.pile, 0.015)), [0.12, 1.36, mel(-0.5, -0.56, k)], 45 - 3 * k, 0.45, { ouverture: 0.0006, flou: 0.006 }, { foyer: [0.3, 1.6, -0.4] }); }],
  // ---------------------------------------------------------------- 10 Elle comprend
  comprend: ["« Elles étaient pas ratées, les manches » (très gros plan) : ses yeux s'ouvrent ; elle comprend", (c) => { const h = tete(N(c), c.T, "lou"), k = lisse(c.p); return vue("magie", add(h, mv([2.2, 0.24, -0.3], [2.0, 0.2, -0.26], k)), add(h, [0.02, -0.18, -0.02]), 44, 0.43, GP); }],
  papa: ["« C'était la taille des bras d'papa » (tous entiers) : fondu doré, le vrai papa la serre avant de partir ; puis le pull, à la même place", (c) => {
    const d = N(c), T = c.T, e = E(d), h = tete(d, T, "lou"), k = lisse(c.p), so = souvenir(d, T), f = Math.max(1 - k01(T, e.fondu, e.fondu + 0.32), fen(T, e.retour - 0.16, e.retour, e.retour, e.retour + 0.35));
    if (!so) return vue("magie", TOUR_FIN.pos, TOUR_FIN.look, 50, 0.5, MOY, { fx: { flash: ["#FFE2A8", 0.92 * f] }, foyer: h }); // le pull, à la même place, entier
    return vue("or", mv([0.65, 2.1, 5.3], [0.85, 2.25, 5.75], k), [0.1, 1.75, -0.8], 49, 0.45, { ouverture: 0.0005, flou: 0.0045 }, { fx: { flash: ["#FFE2A8", 0.92 * f] }, foyer: h });
  }],
  // ---------------------------------------------------------------- 11 Papa au téléphone
  visio: ["PAPA : « Alors, ma grande… il serre assez fort ? » (gros plan) : l'appel vidéo, le téléphone tenu contre le ventre du pull ; le hublot derrière lui", (c) => trv(c, "doux", [TEL_C[0] + 0.32, TEL_C[1] + 0.22, TEL_C[2] + 2.25], [TEL_C[0] + 0.16, TEL_C[1] + 0.14, TEL_C[2] + 1.8], [TEL_C[0] + 0.02, TEL_C[1] + 0.12, TEL_C[2]], [TEL_C[0] + 0.01, TEL_C[1] + 0.09, TEL_C[2]], 40, 0.44, { ouverture: 0.0006, flou: 0.005 })],
  // ---------------------------------------------------------------- 12 Tous les soirs
  huit: ["« Depuis, tous les soirs, à huit heures » : 19:59 bascule sur 20:00 ; sur le lit, le pull ouvre les bras", (c) => { const e = E(N(c)), k = k01(c.T, e.c.huit, e.huit + 0.9); return vue("doux", mv([-0.9, 1.9, 4.9], [-0.3, 2.0, 5.7], k), mv([0.05, 1.5, -1.9], [0.3, 1.5, -1.9], k), mel(49, 54, k), 0.45, { ouverture: 0.0004, flou: 0.0035 }); }],
  serre: ["« Il m'serre. Pile à l'heure où papa rentrait » : elle s'y jette ; il la serre, il la berce", (c) => { const e = E(N(c)), k = k01(c.T, e.contact - 0.15, e.contact + 1.6); return vue("doux", add(mv([-0.95, 1.95, 4.4], [-2.15, 2.16, -0.62], k), secoue(c.T, e.contact, 0.025)), mv([0.2, 1.65, -1.3], [CALIN_CH[0] - 0.02, 1.86, -1.02], k), mel(48, 49, k), 0.44, { ouverture: 0.0005, flou: 0.0045 }, { foyer: tete(N(c), c.T, "lou") }); }],
  // ---------------------------------------------------------------- 13 Et toi ?
  abonne: ["« Abonne-toi, et t'es d'la ville. Demain, règle n°24 » : le pull, Lou, le panneau de demain, les cadeaux rentrés à la maison", (c) => trv(c, "fete", [0.2, 2.2, 12.2], [0.25, 2.25, 11.7], [0.15, 2.65, 1.2], [0.16, 2.68, 1.2], 44, 0.355, NET)],
  question: ["« Et toi, c'est quoi l'cadeau moche que t'as gardé ? » (plus serré) : le pull nous fait signe ; le grille-pain fait sauter sa tartine", (c) => trv(c, "fete", [0.3, 1.9, 9.9], [0.3, 1.9, 9.3], [0.15, 1.8, 1.6], [0.17, 1.82, 1.6], 46, 0.42, { ouverture: 0.0003, flou: 0.003 })],
};
export const PLANS_PULL: PlanGen[] = DECOUPE.map(([id, s, m]) => P(id, PL[id][0], s, m, PL[id][1], id === "toc3" ? { continu: true } : {}));
