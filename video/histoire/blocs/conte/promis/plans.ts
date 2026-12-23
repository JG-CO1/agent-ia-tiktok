/**
 * « Règle n°21 » (promis) — 32 plans, tous coupés sur un mot (table DECOUPE de histoire.ts). Un plan sur trois en gros plan (fond flou), jamais deux
 * valeurs identiques à la suite. La bande de l'animation S'ABONNER (51 à 64 % de la hauteur) reste sans visage au plan « abonne ».
 */
import type { ReglageCine } from "../../cinema";
import type { CtxGen, PlanGen } from "../../types";
import type { EtatA } from "../atelier/Scene";
import { P, lisse, mel, viser, type V3 } from "../cam";
import { pt } from "../fleurs/poses";
import { pelote, sqDe } from "./acteurs";
import { solRue } from "./decors";
import { YEUX_MARDI, YEUX_SALON, nud } from "./effets";
import { DECOUPE, E, N, arrivee, glissade, vecu, type Donnees, type Plan } from "./histoire";

type Amb = "jour" | "or" | "dedans" | "gris" | "nuit" | "bleu" | "fete";
const G: Record<Amb, ReglageCine> = {
  jour: { chaud: 0.015, sat: 1.14, contraste: 1.07, bloom: 0.3, seuil: 1.2, vignette: 0.26, expo: 0.98, lumieres: [1.05, 1.0, 0.95], ombres: [0.93, 0.97, 1.09], grain: 0.018 },
  or: { chaud: 0.05, sat: 1.12, contraste: 1.06, bloom: 0.42, seuil: 1.15, vignette: 0.32, expo: 1.04, lumieres: [1.07, 1.0, 0.92], ombres: [0.97, 0.92, 1.09], grain: 0.02 },
  dedans: { chaud: 0.03, sat: 1.1, contraste: 1.05, bloom: 0.36, seuil: 1.16, vignette: 0.28, expo: 1.04, lumieres: [1.05, 1.0, 0.95], ombres: [0.97, 0.95, 1.05], grain: 0.02 },
  gris: { chaud: -0.01, sat: 1.05, contraste: 1.06, bloom: 0.28, seuil: 1.18, vignette: 0.32, expo: 1.0, lumieres: [1.02, 1.0, 0.98], ombres: [0.93, 0.97, 1.09], grain: 0.022 },
  nuit: { chaud: 0.03, sat: 1.14, contraste: 1.07, bloom: 0.62, seuil: 1.08, vignette: 0.38, expo: 1.32, lumieres: [1.08, 1.0, 0.92], ombres: [0.88, 0.92, 1.18], grain: 0.028 },
  bleu: { chaud: -0.01, sat: 1.08, contraste: 1.08, bloom: 0.6, seuil: 1.08, vignette: 0.46, expo: 1.34, lumieres: [1.06, 1.0, 0.94], ombres: [0.85, 0.92, 1.2], grain: 0.03 },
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
const vib = (T: number, a: number): V3 => [Math.sin(T * 61) * a, Math.sin(T * 53 + 1) * a, 0];
/** Point de la rue : hauteur comptée depuis la neige. */
const r = (x: number, y: number, z: number): V3 => [x, solRue(x, z) + y, z];

type Fn = (c: CtxGen) => EtatA;
const PL: Record<Plan, [string, Fn]> = {
  // ---------------------------------------------------------------- 1 La corde
  traine: ["IMAGE 0 — « J'ai dit “promis” » (accroche) : Lina assise par terre, TIRÉE à toute vitesse vers nous par la corde rouge, gerbes de neige, bouche ouverte ; elle nous rattrape et passe sous la caméra", (c) => {
    const d = N(c), T = c.T, p = glissade(d, T), k = lisse((T - 1.1) / 0.95), h = add(p, [0, 1.5, 0]);
    const av = mel(4.4, 1.7, k), pos = add(add(p, [-0.02, mel(1.98, 2.75, k) - 0.08 * av, av]), vib(T, 0.018));
    return vue("jour", pos, add(h, [-0.05, -0.3, 0]), mel(48, 62, k), 0.48, { ouverture: 0.0004, flou: 0.004 }, { texte: T < 1.42 ? 1 : Math.max(0, 1 - (T - 1.42) / 0.1), foyer: h });
  }],
  embarquee: ["« Et la corde m'a embarquée » (gros plan de profil) : son bras tendu, ses joues qui vibrent, les façades qui filent", (c) => {
    const d = N(c), h = tete(d, c.T, "lina"), k = lisse(c.p);
    return vue("jour", add(add(h, mv([-2.3, 0.05, 2.0], [-1.85, -0.05, 2.3], k)), vib(c.T, 0.02)), add(h, [-0.05, -0.2, 0.25]), 44, 0.38, GP);
  }],
  // ---------------------------------------------------------------- 2 La règle
  panneau: ["« C'est la règle n°21, dans ma ville » : le panneau, la rue en pente, la montagne ; Lina traverse l'image, les voisins ne s'étonnent même plus", (c) => trv(c, "jour", r(-0.35, 2.35, 5.4), r(-0.6, 2.4, 4.5), r(-1.35, 2.75, -3.2), r(-1.55, 2.75, -3.2), 51, 0.4, NET)],
  noeud: ["« Une promesse, ça s'attache » (gros plan) : un fil jaillit du poignet du petit, fait trois tours au poignet du grand, et serre", (c) => { const k = lisse(c.p); return vue("jour", mv(r(0.22, 2.0, 4.9), r(0.18, 1.85, 4.3), k), mv(r(0.16, 1.42, 0.5), r(0.13, 1.36, 0.52), k), 43, mel(0.55, 0.53, k), GP); }],
  tirent: ["« Et ça tire. Jusqu'à c'que tu l'fasses » : un monsieur décroche de son lampadaire et file sur les talons jusqu'au petit au ballon ; fait : le fil éclate en étincelles", (c) => trv(c, "jour", r(0.6, 1.85, 6.9), r(0.05, 1.75, 6.4), r(0.05, 1.45, -0.4), r(-0.5, 1.35, 1.3), 51, 0.45, NET)],
  // ---------------------------------------------------------------- 3 La copine
  promet: ["« J'avais promis à ma copine d'passer la voir » : le fil entre par la porte, lui saisit le poignet, et l'arrache à son téléphone", (c) => { const e = E(N(c)), k = lisse(c.p); return vue("dedans", add(mv([-0.35, 2.05, 5.5], [-0.15, 1.85, 5.1], k), secoue(c.T, e.sec + 0.05, 0.05)), mv([0.3, 1.5, 0.6], [0.05, 1.05, -1.6], lisse((c.T - e.sec) / 0.7)), 49, 0.47, { ouverture: 0.0004, flou: 0.004 }); }],
  chaussettes: ["« J'y suis allée en chaussettes » (gros plan) : deux chaussettes dépareillées en guise de skis, la neige gicle", (c) => { const p = glissade(N(c), c.T), k = lisse(c.p); return vue("jour", add(add(p, mv([0.75, 0.5, 3.35], [0.45, 0.5, 3.0], k)), vib(c.T, 0.02)), add(p, [0, 0.46, 0.8]), 45, 0.5, { ouverture: 0.0009, flou: 0.0065 }, { foyer: add(p, [0, 0.3, 1.1]) }); }],
  sonne: ["« Et sur les fesses » : elle arrive chez sa copine et sonne avec le front ; la porte s'ouvre, le toit se vide", (c) => { const d = N(c), e = E(d), k = lisse(c.p), a = arrivee(d, e.ding).p; return vue("jour", add(mv(r(1.35, 2.2, 9.9), r(1.95, 2.6, 9.0), k), secoue(c.T, e.ding, 0.07)), [a[0] - mel(0.75, 0.12, k), a[1] + mel(1.35, 1.5, k), a[2] - mel(0.35, 0.5, k)], 46, 0.46, NET); }],
  // ---------------------------------------------------------------- 4 Le coiffeur
  salon: ["« Notre coiffeur, il promet à tout l'monde. Il peut plus bouger » : suspendu au milieu de deux cents fils tendus, comme dans une toile, les ciseaux à dix centimètres d'une mèche", (c) => trv(c, "dedans", YEUX_SALON[0], YEUX_SALON[1], [-0.25, 2.3, -0.3], [-0.3, 2.5, -0.4], [56, 53], 0.42, { ouverture: 0.0003, flou: 0.0035 })],
  mardi: ["LE COIFFEUR (gros plan) : « J'te prends mardi ! Promis ! … Ah, mince. » : un nouveau fil claque à sa dernière main libre", (c) => { const e = E(N(c)), h = tete(N(c), c.T, "coiffeur"), k = lisse(c.p); return vue("dedans", add(mv(YEUX_MARDI[0], YEUX_MARDI[1], k), secoue(c.T, e.clac, 0.05)), mv([0.95, 3.1, -0.65], add(h, [0.4, -0.3, 0]), 0.5), 49, 0.42, GP); }],
  // ---------------------------------------------------------------- 5 Le vieux fil
  vieux: ["« Et y'a mon fil à moi. Le tout vieux » (gros plan) : à son autre poignet, un fil usé, raccommodé, tendu tout droit vers la montagne", (c) => { const d = N(c), s = sqDe(d, c.T, "lina")!, w = nud(s, "g"), k = lisse(c.p); return vue("or", mv(r(0.62, 1.6, 3.5), r(0.75, 1.72, 4.0), k), mv(r(-0.12, 1.66, -0.3), r(-0.1, 1.82, -0.3), k), 45, 0.44, { ouverture: 0.0004, flou: 0.0035 }, { foyer: w }); }],
  depart: ["« Il part de mon père » puis LE PAPA : « J'reviens pour Noël. Promis. » : valise, à genoux, front contre front ; le fil se noue aux deux poignets", (c) => trv(c, "or", r(0.0, 1.75, 5.4), r(0.12, 1.65, 3.6), r(0.3, 1.4, -0.6), r(0.22, 1.45, -0.5), [47, 44], 0.42, { ouverture: 0.0006, flou: 0.005 })],
  // ---------------------------------------------------------------- 6 Trois ans
  saisons: ["« C'était y'a trois ans. Et ça tire toujours » : la même marche, quatre saisons, elle grandit ; on étend le linge sur le fil, un oiseau s'y pose", (c) => trv(c, "jour", r(-0.05, 1.75, 2.9), r(-0.3, 1.8, 2.3), r(-3.05, 1.5, -2.5), r(-3.0, 1.55, -2.6), 50, 0.45, NET)],
  dort: ["« Même la nuit. Même quand j'dors » : elle dort, le bras levé tout droit ; le fil sort par la fenêtre et file vers la montagne, sous les étoiles", (c) => trv(c, "bleu", [0.75, 2.5, 4.1], [0.55, 2.65, 3.6], [-0.8, 1.55, -1.9], [-0.72, 1.7, -2.0], 57, 0.5, { ouverture: 0.0003, flou: 0.003 })],
  // ---------------------------------------------------------------- 7 Coupe
  coupe: ["« Tout l'monde me dit : “Coupe.” » : un, deux, trois habitants, des ciseaux de plus en plus grands", (c) => trv(c, "gris", r(0.12, 1.85, 7.6), r(0.05, 1.9, 7.0), r(0, 1.62, 0.6), r(0, 1.85, 0.6), 51, 0.45, NET)],
  non: ["« Moi j'dis non. S'il tire, c'est qu'y'a quelqu'un au bout » (gros plan) : elle serre le fil contre elle et regarde la montagne", (c) => { const h = tete(N(c), c.T, "lina"), k = lisse(c.p); return vue("gris", add(h, mv([0.65, -0.02, 3.0], [0.5, -0.05, 2.5], k)), add(h, [0.1, -0.2, 0]), 41, 0.4, GP, { sx: 0.5 }); }],
  // ---------------------------------------------------------------- 8 Toute la ville
  attrape: ["« Mais l'24 au soir, j'en pouvais plus. J'ai attrapé l'fil » : la nuit, les larmes ; elle le saisit à deux mains", (c) => { const d = N(c), e = E(d), h = tete(d, c.T, "lina"), k = lisse((c.T - e.saisit + 0.7) / 1.1); return vue("nuit", mv(add(h, [-0.42, 0.55, -3.3]), add(h, [0.2, 0.65, -3.8]), k), mv(add(h, [-0.3, -0.25, 0]), add(h, [-0.12, -0.42, 0]), k), mel(41, 46, k), 0.41, GP); }],
  renfort: ["« Et c'est moi qu'ai tiré. Et l'coiffeur est venu. Et la voisine » : les talons dans la neige, vu de face, la file se forme derrière elle", (c) => trv(c, "nuit", r(0.55, 2.3, -4.1), r(0.75, 2.75, -5.8), r(0.02, 1.45, 0.3), r(-0.05, 1.5, 1.5), [46, 47], 0.44, { ouverture: 0.0004, flou: 0.004 })],
  ville: ["EFFET — « Et toute la ville » : la rue entière tire, le fil brille et vibre jusqu'à la montagne, la neige tombe des toits, les guirlandes s'allument une à une", (c) => { const e = E(N(c)), k = lisse((c.T - e.c.ville) / 2); return vue("nuit", add(mv(r(1.95, 2.8, 11.2), r(1.6, 3.4, 12.3), k), vib(c.T, 0.022)), mv(r(-0.4, 1.5, 1.5), r(-0.35, 2.3, -4), k), 56, mel(0.54, 0.52, k), { ...NET, bloom: 0.7 }); }],
  lache: ["EFFET — « Et d'un coup… plus rien » : le fil lâche, toute la file part à la renverse, en dominos, au ralenti, dans un nuage de neige", (c) => {
    const d = N(c), e = E(d), v = Math.max(0, vecu(d, c.T)), k = lisse(v / 1.4);
    return vue("nuit", add(add(mv(r(1.95, 2.3, -3.6), r(2.1, 3.1, -4.4), k), secoue(c.T, e.rupture, 0.09, 0.4)), c.T < e.rupture ? vib(c.T, 0.025) : [0, 0, 0]), mv(r(-0.15, 1.4, 1.6), r(-0.35, 1.0, 3.6), k), 54, 0.45, { ouverture: 0.0002, flou: 0.003 });
  }],
  mou: ["« Le fil, il est par terre. Tout mou » (gros plan) : il pend de son poignet, il fait des boucles dans la neige", (c) => { const d = N(c), h = tete(d, c.T, "lina"), k = lisse(c.p); return vue("nuit", add(h, mv([0.75, 0.35, -3.5], [0.35, 0.15, -3.2], k)), add(h, [-0.12, -0.55, 0]), 45, 0.45, GP); }],
  fini: ["LE VIEUX VOISIN : « C'est fini, ma grande. » : sa main sur l'épaule de Lina ; derrière, la ville baisse la tête", (c) => trv(c, "nuit", r(0.55, 1.75, -4.6), r(0.4, 1.7, -4.1), r(-0.25, 1.6, 0.45), r(-0.25, 1.65, 0.45), 45, 0.42, { ouverture: 0.0006, flou: 0.005 })],
  // ---------------------------------------------------------------- 9 Sous la porte
  rentre: ["« J'suis rentrée. J'ai même pas allumé » : l'entrée sombre, elle rentre, la porte se referme, sa main retombe à côté de l'interrupteur", (c) => trv(c, "bleu", [-1.0, 2.0, 4.7], [-0.75, 1.9, 4.5], [0.25, 1.55, -1.4], [0.35, 1.5, -0.8], 49, 0.45, { ouverture: 0.0003, flou: 0.003 })],
  bouge: ["« Et là, j'ai vu l'fil bouger » (gros plan) : assise par terre, elle relève la tête ; devant elle, une boucle a frémi", (c) => { const h = tete(N(c), c.T, "lina"), k = lisse(c.p); return vue("bleu", add(h, mv([0.75, -0.35, -3.0], [0.6, -0.4, -2.6], k)), add(h, [-0.02, -0.2, 0]), 42, 0.42, GP); }],
  glisse: ["« Il glissait, tout seul, sous la porte. Comme si quelqu'un… » (ras du sol) : les boucles se déroulent et filent dans la lumière, de plus en plus vite ; deux pieds s'arrêtent derrière", (c) => trv(c, "bleu", [-0.75, 0.62, 1.75], [-0.3, 0.42, 0.75], [0.15, 0.25, -1.9], [0.05, 0.28, -2.3], [49, 43], 0.48, { ouverture: 0.0005, flou: 0.004 })],
  retient: ["« …l'enroulait » (gros plan) : elle retient son souffle ; le loquet tourne, la lumière balaie son visage", (c) => { const h = tete(N(c), c.T, "lina"), k = lisse(c.p); return vue("bleu", add(h, mv([-0.85, -0.1, -2.55], [-0.7, -0.08, -2.15], k)), add(h, [0, -0.12, 0]), 41, 0.41, GP); }],
  // ---------------------------------------------------------------- 10 Papa
  pelote: ["LE PAPA : « J'suis en retard, ma puce. » : couvert de neige, à contre-jour, une ÉNORME pelote rouge dans les bras", (c) => trv(c, "bleu", [-0.55, 1.85, 4.6], [-0.35, 1.85, 3.9], [0.2, 1.75, -2.2], [0.15, 1.8, -2.2], [46, 44], 0.44, { ouverture: 0.0004, flou: 0.004, expo: 1.4 })],
  perdu: ["LE PAPA (gros plan) : « J'm'étais perdu. Alors… j'ai suivi l'fil. » : les larmes, le givre dans la barbe, au-dessus de la pelote", (c) => { const h = tete(N(c), c.T, "papa"), k = lisse(c.p); return vue("bleu", add(h, mv([0.55, 0.02, 3.2], [0.4, 0.0, 2.7], k)), add(h, [0, -0.2, 0]), 41, 0.4, { ...GP, expo: 1.42 }); }],
  // ---------------------------------------------------------------- 11 Ça se rapproche
  calin: ["« En fait, quand l'fil s'détend, c'est pas qu'on t'lâche » : elle court, il ouvre les bras, la pelote roule", (c) => { const e = E(N(c)); return trv(c, "bleu", [-0.15, 1.95, 4.3], [0.25, 1.75, 2.75], [0.15, 1.55, -0.7], [0.55, 1.72, -0.75], [47, 45], 0.42, { ouverture: 0.0005, flou: 0.0045, expo: 1.38 }, {}, lisse((c.T - e.contact + 0.5) / 1.6)); }],
  poignets: ["« C'est qu'quelqu'un s'rapproche » (gros plan) : les deux poignets, le fil n'a plus que quelques centimètres", (c) => { const d = N(c), a = nud(sqDe(d, c.T, "lina")!, "g"), b = nud(sqDe(d, c.T, "papa")!, "d"), m = mv(a, b, 0.5), k = lisse(c.p); return vue("bleu", add(m, mv([0.15, 0.5, 4.2], [0.12, 0.46, 3.6], k)), add(m, [0.08, 0.36, 0]), 44, 0.46, { ...GP, expo: 1.38 }, { foyer: m }); }],
  // ---------------------------------------------------------------- 12 Et toi ?
  abonne: ["« Abonne-toi, et t'es d'la ville. Demain, règle n°22 » : le papa et Lina au pied du panneau du lendemain, la ville en fête", (c) => trv(c, "fete", r(0.3, 1.85, 9.3), r(0.35, 1.9, 8.8), r(0.3, 2.45, 1.2), r(0.35, 2.5, 1.2), 47, 0.36, NET)],
  question: ["« Et toi, y'a une promesse qui t'attend encore ? » (gros plan) : Lina nous regarde ; un fil rouge, tout près de nous, se tend", (c) => { const k = lisse(c.p), h: V3 = r(-0.45, 1.97, 1.4); return vue("fete", add(h, mv([0.35, 0.05, 3.5], [0.28, 0.02, 2.9], k)), add(h, [0.08, -0.12, 0]), 39, 0.4, GP); }],
};
export const PLANS_PROMIS: PlanGen[] = DECOUPE.map(([id, s, m]) => P(id, PL[id][0], s, m, PL[id][1]));
