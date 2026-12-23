/**
 * « Règle n°24 » (lits) — 32 plans, tous coupés sur un mot (table DECOUPE de histoire.ts). Un plan sur trois en gros plan (fond flou), jamais deux valeurs
 * identiques à la suite. La bande de l'animation S'ABONNER (51 à 64 % de la hauteur) reste sans visage au plan « abonne ».
 */
import type { ReglageCine } from "../../cinema";
import type { CtxGen, PlanGen } from "../../types";
import type { EtatA } from "../atelier/Scene";
import { P, lisse, mel, viser, type V3 } from "../cam";
import { k01, pt } from "../fleurs/poses";
import { teteDe } from "./acteurs";
import { PANNEAU } from "./decors";
import { larme } from "./effets";
import { DECOUPE, E, N, RUE_V, lits, type Donnees, type Plan } from "./histoire";
import { HC, matLit } from "./lit";

type Amb = "nuit" | "chambre" | "or" | "lune" | "doree" | "matin";
const G: Record<Amb, ReglageCine> = {
  nuit: { chaud: 0.02, sat: 1.16, contraste: 1.07, bloom: 0.58, seuil: 1.08, vignette: 0.32, expo: 1.34, lumieres: [1.08, 1.0, 0.92], ombres: [0.88, 0.93, 1.18], grain: 0.022 },
  chambre: { chaud: 0.02, sat: 1.13, contraste: 1.06, bloom: 0.5, seuil: 1.1, vignette: 0.34, expo: 1.3, lumieres: [1.07, 1.0, 0.94], ombres: [0.9, 0.94, 1.14], grain: 0.022 },
  or: { chaud: 0.06, sat: 1.14, contraste: 1.04, bloom: 0.6, seuil: 1.06, vignette: 0.42, expo: 1.24, lumieres: [1.08, 1.0, 0.9], ombres: [1.0, 0.94, 1.02], grain: 0.028 },
  lune: { chaud: 0.0, sat: 1.13, contraste: 1.07, bloom: 0.5, seuil: 1.1, vignette: 0.32, expo: 1.3, lumieres: [1.05, 1.0, 0.95], ombres: [0.88, 0.94, 1.17], grain: 0.02 },
  doree: { chaud: 0.05, sat: 1.16, contraste: 1.05, bloom: 0.62, seuil: 1.08, vignette: 0.28, expo: 1.3, lumieres: [1.08, 1.01, 0.92], ombres: [0.93, 0.92, 1.12], grain: 0.02 },
  matin: { chaud: 0.03, sat: 1.12, contraste: 1.05, bloom: 0.34, seuil: 1.18, vignette: 0.24, expo: 1.02, lumieres: [1.05, 1.0, 0.95], ombres: [0.95, 0.96, 1.08], grain: 0.016 },
};
const NET: ReglageCine = { flou: 0, ouverture: 0 };
/** Gros plan : fond franchement flou. */
const GP: ReglageCine = { ouverture: 0.0011, flou: 0.0075 };
const MOY: ReglageCine = { ouverture: 0.0005, flou: 0.0045 };
const DOUX: ReglageCine = { ouverture: 0.0003, flou: 0.003 };
/** Héros net, ville et nuages doux derrière. */
const FOND: ReglageCine = { ouverture: 0.00045, flou: 0.0045 };
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const mv = (a: V3, b: V3, q: number): V3 => [mel(a[0], b[0], q), mel(a[1], b[1], q), mel(a[2], b[2], q)];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
type Opt = { texte?: number; sx?: number; fx?: EtatA["fx"]; foyer?: V3 };
function vue(amb: Amb, pos: V3, look: V3, fov: number, sy = 0.45, cine: ReglageCine = {}, o: Opt = {}): EtatA {
  const ville = amb === "nuit" || (amb === "doree" && look[1] > 20);
  return { cam: viser(pos, look, fov, o.sx ?? 0.5, sy), texte: o.texte, fx: o.fx, ...(ville ? { brouillard: ["#2C4392", 45, 210] as [string, number, number] } : {}), ciel: "#22399A", cine: { ...G[amb], focus: dist(pos, o.foyer ?? look), ...MOY, ...cine } };
}
const secoue = (T: number, t0: number, a: number, tau = 0.35): V3 => { if (T < t0) return [0, 0, 0]; const k = a * Math.exp(-(T - t0) / tau); return [Math.sin(T * 71) * k, Math.sin(T * 59 + 1) * k, Math.sin(T * 47 + 2) * k * 0.5]; };
const vib = (T: number, a: number): V3 => [Math.sin(T * 61) * a, Math.sin(T * 53 + 1) * a, 0];
/** Point du repère d'un lit (sans ses tremblements : la caméra reste calme). */
const surL = (d: Donnees, T: number, id: "ilyes" | "nassim" | "voisin" | "colette" | "soeurs", p: V3): V3 => { const l = lits(d, T)[id]!; return pt(matLit({ ...l, tg: 0, rl: 0 }), p); };
const base = (d: Donnees, T: number, id: "ilyes" | "nassim" | "voisin" | "colette" | "soeurs"): V3 => lits(d, T)[id]!.p;

type Fn = (c: CtxGen) => EtatA;
const PL: Record<Plan, [string, Fn]> = {
  // ---------------------------------------------------------------- 1 L'envol
  envol: ["IMAGE 0 — « J'me suis couché fâché » (accroche) : Ilyes à plat ventre, cramponné à son lit qui fonce vers nous au-dessus des toits, la couette bat comme des ailes, la rue minuscule dessous", (c) => {
    const d = N(c), T = c.T, b = base(d, T, "ilyes"), k = lisse(T / 1.7), pos = add([b[0] * 0.6, 20.5, b[2]], add([mel(0.45, -0.25, k), mel(2.75, 3.1, k), mel(3.5, 4.5, k)], vib(T, 0.015)));
    return vue("nuit", pos, add([b[0] * 0.8, 20.5, b[2]], [0, 1.78, 1.1]), 58, 0.47, FOND, { texte: T < 1.45 ? 1 : Math.max(0, 1 - (T - 1.45) / 0.1) });
  }],
  vertige: ["« Mon lit, il s'est envolé » (plongée) : à pic au-dessus de lui, il hurle vers nous, la ville entière tourne tout en bas", (c) => {
    const d = N(c), T = c.T, b = base(d, T, "ilyes"), k = lisse(c.p);
    return vue("nuit", [b[0] * 0.5 + mel(1.6, -1.2, k), b[1] + mel(6.6, 9.2, k), b[2] + mel(5.4, 4.2, k)], [b[0], b[1] + 1.4, b[2] + 0.7], mel(54, 60, k), 0.42, FOND);
  }],
  // ---------------------------------------------------------------- 2 La règle
  panneau: ["« C'est la règle n°24, dans ma ville » : le panneau (lit barré, éclair), planté sur un toit ; le lit d'Ilyes arrive du fond et le frôle", (c) => { const d = N(c), e = E(d), k = lisse(c.p); return vue("nuit", add(mv([4.1, 14.4, 7.6], [4.5, 14.2, 6.6], k), secoue(c.T, e.frole, 0.07)), mv([PANNEAU[0] - 1.25, PANNEAU[1] + 0.05, 0], [PANNEAU[0] - 0.75, PANNEAU[1] + 0.1, 0], k), 50, 0.42, DOUX); }],
  fache: ["« Tu t'couches jamais fâché » (gros plan) : bras croisés sur l'oreiller, il boude ; à côté, la marque claire du lit qui n'est plus là ; les bords de la couette frémissent", (c) => { const d = N(c), h = teteDe(d, c.T, "ilyes"), k = lisse(c.p); return vue("chambre", mv([-0.1, 3.5, -0.75], [-0.3, 3.25, -1.05], k), [mel(h[0] + 0.25, h[0] + 0.12, k), h[1] - 0.1, h[2] + 0.42], 46, 0.42, { ouverture: 0.0007, flou: 0.0055 }, { foyer: h }); }],
  decolle: ["« Sinon, ton lit, il décolle » : le lit se cabre, étire ses pattes, la couette se déploie, la fenêtre s'ouvre en grand", (c) => { const d = N(c), e = E(d), k = lisse(c.p); return vue("chambre", add(mv([0.55, 2.3, 4.3], [0.35, 1.7, 4.2], k), secoue(c.T, e.leve + 0.1, 0.05)), mv([-0.5, 1.3, -1.6], [-0.2, 3.1, -2.4], lisse((c.T - e.leve) / 1.2)), 54, 0.48, DOUX); }],
  pleinciel: ["« Et tu r'descends que quand t'as fait la paix » : un seul mouvement, de son visage ébahi au ciel entier plein de lits qui clignotent", (c) => { const d = N(c), b = base(d, c.T, "ilyes"), k = lisse((c.p - 0.08) / 0.85); return vue("nuit", add(b, mv([1.15, 2.5, 4.0], [-4.6, 5.4, 12.5], k)), add(b, mv([0, 1.85, 0.9], [-0.6, 3.4, 0], k)), mel(48, 58, k), mel(0.42, 0.52, k), { ouverture: 0.0002, flou: 0.0022 }); }],
  // ---------------------------------------------------------------- 3 Le voisin
  plane: ["« La nuit, ça plane un peu partout, j'te jure » : deux sœurs dans leur lit superposé, chacune son étage, chacune son boudin ; Ilyes passe derrière, elles se jettent un regard et se détournent", (c) => { const d = N(c), b = base(d, c.T, "soeurs"), k = lisse(c.p); return vue("nuit", add(b, mv([0.9, 4.1, 8.4], [0.35, 3.6, 7.6], k)), add(b, mv([0.1, 2.95, 0], [0.05, 3.0, 0], k)), 50, 0.45, DOUX); }],
  voisin: ["« Y'a l'voisin » : le lit double, dos à dos, le plat de raviolis renversé, de la sauce sur l'oreiller", (c) => { const d = N(c), b = base(d, c.T, "voisin"), k = lisse(c.p); return vue("nuit", add(b, mv([0.35, 3.4, 6.9], [0.2, 3.1, 6.1], k)), add(b, [0, 1.75, 0]), 48, 0.42, MOY); }],
  pardon: ["LE VOISIN (gros plan) : « Pardon pour les raviolis, chérie ! » : il se tourne, mains jointes ; elle fond", (c) => { const d = N(c), b = base(d, c.T, "voisin"), k = lisse(c.p); return vue("nuit", add(b, mv([-0.15, 2.75, 4.0], [0.12, 2.7, 3.75], k)), add(b, mv([-0.12, 2.25, 0.1], [0.06, 2.25, 0.1], k)), 43, 0.42, GP); }],
  hop: ["« Et hop. Il r'descend » : le lit tombe comme un ascenseur, freine des quatre pattes, se pose dans une couronne de neige", (c) => { const d = N(c), e = E(d), b = base(d, c.T, "voisin"), q = Math.max(0, b[1]); return vue("nuit", add([RUE_V[0] + 0.9, 1.75 + 0.05 * q, RUE_V[2] + 9.2], secoue(c.T, e.touche, 0.16, 0.3)), [RUE_V[0], Math.min(9.5, q * 0.78 + 1.45), RUE_V[2] + 0.3], 54, 0.47, DOUX); }],
  // ---------------------------------------------------------------- 4 Madame Colette
  colette: ["« Et y'a madame Colette. Elle est là-haut d'puis mardi » : baldaquin, bigoudis, tasse de thé, une cheminée pour voisine, son linge qui sèche, un pigeon qui la juge", (c) => { const d = N(c), b = base(d, c.T, "colette"), k = lisse(c.p); return vue("nuit", [b[0] - mel(0.9, -0.3, k), b[1] + mel(3.2, 2.7, k), b[2] + mel(9.0, 7.0, k)], [b[0] - mel(0.75, 0.3, k), b[1] + mel(1.95, 2.0, k), b[2]], 48, 0.45, DOUX); }],
  pas: ["COLETTE (gros plan) : « J'm'excuserai PAS ! » : menton en l'air ; le lit monte d'un cran, le thé saute, le pigeon aussi", (c) => { const d = N(c), h = teteDe(d, c.T, "colette"), k = lisse(c.p), y = mel(h[1], COL_Y, 0.55); return vue("nuit", [h[0] + mel(-0.55, -0.4, k), y + 0.12, h[2] + mel(3.5, 3.1, k)], [h[0] + 0.02, y - 0.22, h[2]], 42, 0.43, GP); }],
  // ---------------------------------------------------------------- 5 Le grand frère
  frere: ["« Moi, c'est mon grand frère » (gros plan, souvenir doré) : deux lits collés, deux pyjamas du même tissu, un fou rire à la lanterne", (c) => { const k = lisse(c.p); return vue("or", mv([0.25, 2.25, 3.5], [0.05, 2.05, 3.0], k), [0, 1.6, -0.55], 45, 0.46, GP, { foyer: [0, 1.7, -0.6] }); }],
  parti: ["« Il est parti bosser loin. Sans m'dire au revoir » : Nassim tire son lit démonté dans la neige ; là-haut, une main sur la vitre", (c) => { const d = N(c), h = teteDe(d, c.T, "nassim"), k = lisse(c.p); return vue("nuit", mv([2.5, 2.55, 6.3], [2.2, 2.5, 6.6], k), [mel(0.6, 0.15, k), mel(3.05, 3.0, k), mel(h[2], -3, 0.5)], 50, 0.42, DOUX, { foyer: h }); }],
  semaines: ["« J'lui parle plus d'puis trois s'maines » (gros plan) : le téléphone vibre, « Nassim appelle » ; un coup d'œil, et il tourne la tête", (c) => { const d = N(c), b = base(d, c.T, "ilyes"), k = lisse(c.p); return vue("nuit", add(b, mv([0.35, 2.55, 3.1], [0.3, 2.45, 2.75], k)), add(b, [0.22, 1.72, -0.55]), 47, 0.46, GP); }],
  // ---------------------------------------------------------------- 6 Il monte
  monte: ["« Alors l'lit, il monte. Au-dessus des toits » : cabré, à grands coups d'ailes ; les toits rapetissent", (c) => { const d = N(c), b = base(d, c.T, "ilyes"), k = lisse(c.p); return vue("nuit", [b[0] * 0.4 + mel(0.8, -1.4, k), b[1] + mel(3.8, 6.8, k), b[2] + mel(6.2, 6.6, k)], [b[0] * 0.8, b[1] + mel(1.9, 1.2, k), b[2] + 0.4], mel(52, 58, k), mel(0.44, 0.42, k), FOND); }],
  nuages: ["« Au-dessus des nuages » : le lit crève la mer de nuages, la lune énorme derrière", (c) => { const d = N(c), e = E(d); const k = lisse(c.p); return vue("lune", add(mv([1.1, 5.2, 11.5], [0.7, 6.2, 11.2], k), secoue(c.T, e.perce, 0.06)), mv([0, 3.7, 0], [0, 4.8, 0], k), 54, mel(0.5, 0.5, k), NET); }],
  caille: ["« Ça caille » (gros plan) : givre sur les mèches, nez rouge, grosse buée, il tremble", (c) => { const d = N(c), b = base(d, c.T, "ilyes"), k = lisse(c.p); return vue("lune", add(b, mv([-0.65, 2.05, 3.0], [-0.55, 2.0, 2.7], k)), add(b, [0.02, 1.8, 0]), 40, 0.44, GP); }],
  moi: ["« Et rien, hein. C'est pas à moi d'm'excuser ! » : bras croisés, nez en l'air ; son lit monte d'un cran", (c) => { const k = lisse(c.p); return vue("lune", mv([1.5, 5.4, 6.9], [1.0, 5.6, 6.3], k), mv([0.1, 6.0, 0], [0.05, 6.25, 0], k), 48, 0.43, MOY); }],
  // ---------------------------------------------------------------- 7 L'autre lit
  autre: ["« Et là-haut… y'avait un autre lit » (travelling lent, grand silence) : il boude, dos à la lune immense ; devant elle, minuscule, un autre lit ; il se retourne", (c) => { const k = lisse(c.p); return vue("lune", mv([2.7, 6.3, 5.6], [1.2, 6.7, 8.6], k), mv([1.5, 6.3, 0], [0.1, 7.35, 0], k), mel(46, 52, k), 0.45, NET); }],
  // ---------------------------------------------------------------- 8 Lui
  lui: ["« C'était lui. En pyjama » : assis au bout du lit, le halo de la lune derrière lui ; il relève la tête ; pyjama trop court", (c) => { const d = N(c), b = base(d, c.T, "nassim"), k = lisse(c.p); return vue("lune", add([0, 4.2, -3], mv([-1.5, 2.9, 8.8], [-0.5, 2.5, 6.6], k)), add([b[0], 4.2, b[2]], [0.15, 1.55, 1.0]), 48, 0.46, DOUX); }],
  cheveux: ["« Avec d'la neige plein les ch'veux » (gros plan) : une vraie petite montagne sur la tête, un sourire qui tremble ; le sommet glisse", (c) => { const d = N(c), h = teteDe(d, c.T, "nassim"), k = lisse(c.p); return vue("lune", add(h, mv([-0.55, -0.12, 4.0], [-0.4, -0.1, 3.5], k)), add(h, [0.05, 0.28, 0]), 42, 0.42, GP); }],
  temps: ["NASSIM (gros plan) : « T'en as mis, du temps. Ça fait trois s'maines qu'j'dors là. » : sur la planche du lit, vingt et un petits traits gravés", (c) => { const d = N(c), e = E(d), k = lisse(c.p), m = k01(c.T, e.traits - 0.75, e.traits + 0.15); return vue("lune", add([0, 4.2, -3], mv(mv([0.0, 2.45, 5.1], [-0.05, 2.3, 4.7], k), [-0.35, 1.75, 5.2], m)), add([0, 4.2, -3], mv([0.32, 2.2, 1.0], [0.05, 1.55, 1.3], m)), 42, mel(0.4, 0.45, m), GP, { foyer: add([0, 4.2, -3], mv([0.4, 2.3, 1.0], [0.1, 1.4, 1.55], m)) }); }],
  // ---------------------------------------------------------------- 9 Il attendait
  attendait: ["« Il m'attendait. Toutes les nuits » : même cadre, trois nuits ; la lune change de place, la neige monte, les traits aussi", (c) => { const d = N(c), e = E(d), n = c.T < e.nuit2 ? 0 : c.T < e.nuit3 ? 1 : 2, t0 = [e.c.attendait, e.nuit2, e.nuit3][n], fl = n ? Math.max(0, 0.5 - (c.T - t0) * 5) : 0, z = [8.6, 7.7, 6.6][n] - 0.25 * (c.T - t0); return vue("lune", add([0, 4.2, -3], [0.9 - 0.45 * n, 2.7, z]), add([0, 4.2, -3], [0.15, 1.65, 0.9]), 46, 0.45, DOUX, { fx: fl > 0.01 ? { flash: ["#0A1238", fl] } : undefined }); }],
  // ---------------------------------------------------------------- 10 J't'ai pas dit au r'voir
  revoir: ["NASSIM : « J't'ai pas dit au r'voir… » : les deux lits côte à côte, la lune entre eux deux", (c) => { const k = lisse(c.p); return vue("lune", mv([0.35, 6.7, 7.2], [0.12, 6.55, 6.2], k), [0.02, 6.05, 0.2], 47, 0.44, MOY); }],
  chiale: ["NASSIM (très gros plan, face à face) : « …parc'que j'aurais chialé devant toi. » : une larme roule, gèle, et tombe comme une étoile", (c) => { const d = N(c), e = E(d), a = teteDe(d, c.T, "ilyes"), b = teteDe(d, c.T, "nassim"), m = mv(a, b, 0.54), k = lisse(c.p), l = larme(d, c.T), chute = l && l.k > 0 ? Math.min(0.55, l.k * 0.9) : 0; void e; return vue("lune", add(m, mv([0.06, 0.1, 4.0], [0.04, 0.05, 3.35], k)), add(m, [0, -0.14 - 0.35 * chute, 0]), 44, 0.42, GP); }],
  // ---------------------------------------------------------------- 11 Les lits collés
  colle: ["EFFET — « On a rien dit. On a collé nos lits » : le vent les écarte, les deux couettes se nouent en pont, Ilyes passe, les lits se cognent : l'onde d'or part", (c) => { const d = N(c), e = E(d), k = lisse((c.T - e.c.colle) / (e.choc - e.c.colle)), r = lisse((c.T - e.choc) / 0.8); return vue(r > 0.02 ? "doree" : "lune", add(add(mv([-0.5, 7.3, 9.6], [0.1, 6.9, 7.9], k), [0, 1.8 * r, 3.2 * r]), secoue(c.T, e.choc, 0.12, 0.28)), [0, mel(5.75, 5.2, r), 0], 50, 0.45, DOUX); }],
  ouvre: ["EFFET — « Comme quand on était p'tits » : l'onde d'or court sur la mer de nuages, elle s'ouvre, toute la ville s'allume dessous, la neige remonte autour d'eux", (c) => { const k = lisse(c.p); return vue("doree", mv([0.4, 17.5, 14.5], [-0.9, 25.5, 17.0], k), mv([0, 5.0, 0.4], [0, 2.6, -0.8], k), 58, mel(0.44, 0.42, k), { ...NET, bloom: 0.7 }); }],
  doucement: ["« Et on est r'descendus » (vu d'en haut) : les deux lits collés tournent comme une plume au-dessus de la ville d'or ; ils dorment déjà", (c) => { const d = N(c), L = lits(d, c.T), m = mv(L.ilyes!.p, L.nassim!.p, 0.5), k = lisse(c.p); return vue("doree", [m[0] * 0.5, m[1] + mel(9.0, 12.5, k), m[2] + mel(5.2, 6.0, k)], [m[0] * 0.8, m[1] + 0.8, m[2] - 0.2], 52, 0.46, { ...NET, bloom: 0.66 }); }],
  pose: ["« Tout doucement » : la chambre, les deux lits se posent, l'un à sa place, l'autre exactement sur la marque claire", (c) => { const k = lisse(c.p); return vue("chambre", mv([0.55, 4.3, 3.7], [0.25, 4.1, 2.9], k), mv([0.05, 1.25, -1.9], [0.0, 1.05, -2.2], k), 50, 0.46, DOUX); }],
  // ---------------------------------------------------------------- 12 Le matin
  abonne: ["« Abonne-toi, et t'es d'la ville. Demain, règle n°25 » : le matin, assis au bout des lits recollés, ils nous regardent ; Ilyes fait signe", (c) => { const k = lisse(c.p); return vue("matin", mv([0.1, 2.35, 5.3], [0.0, 2.3, 4.9], k), mv([0, 2.2, -0.8], [0, 2.22, -0.8], k), 50, 0.4, DOUX, { foyer: [0, 2.0, -0.8] }); }],
  question: ["« Et toi, tu f'rais la paix avec qui, avant d'dormir ? » : plus près ; derrière la vitre, le lit de madame Colette passe, elle murmure quelque chose… et descend d'un cran", (c) => { const k = lisse(c.p); return vue("matin", mv([-0.1, 2.15, 4.0], [0.05, 2.1, 3.3], k), mv([0, 2.42, -0.8], [0, 2.5, -0.8], k), 50, 0.47, { ouverture: 0.0004, flou: 0.0035 }, { foyer: [0, 2.0, -0.8] }); }],
};
const COL_Y = 12.9 + HC + 1.45;
void surL;
export const PLANS_LITS: PlanGen[] = DECOUPE.map(([id, s, m]) => P(id, PL[id][0], s, m, PL[id][1]));
