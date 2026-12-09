/**
 * « Dans cette ville, TOUT existait déjà » (humour) — mise en scène plan par plan (récit : histoires/recits/humour-deja-sur-fivem.json). Chaque plan démarre sur un mot [scène, mot] (scène 0-based,
 * début du plan = mot − 0,06 s) ; les plans plus courts que 0,7 s sont `continu` (la montée de la scène 6 est un montage de coupes de 0,3 à 1,2 s).
 * Les visages, les gags et le texte à lire restent entre 12 et 65 % de la hauteur de l'écran (sous-titre à y ≈ 73 %).
 *   1 La place : le gros bouton rouge, le canapé qui jaillit, « On l'avait déjà sur FiveM »
 *   2 La boutique : la porte automatique qui cogne les fesses d'un habitant, « Même les portes maintenant ?! »
 *   3 Le parc : la pluie torrentielle, trois parapluies, la foudre sur le héros
 *   4 La table : le sandwich en couches, la bouchée, « MAIS VOUS AVEZ DÉJÀ TOUT VU… » (gros plans fous)
 *   5 La rue : le téléphone, la mère qui embrasse sa joue, le héros se retourne très lentement : « MÊME MA MÈRE ?! »
 *   6 Le parc : le craquage en montage de coupes, le banc lancé, le cri, l'image se fige
 *   7 La place de la mairie : plan fixe, silence puis le panneau « NOUVEAU PNJ »
 *   8 La chute : le joueur, « On l'avait déjà sur FiveM… », les rires, le cri final.
 */
import type { CtxGen, PlanGen } from "../../types";
import { P, entre, lisse, mel, mel3, secousse, viser, type Cam, type V3 } from "../cam";
import type { EtatConte, FxConte } from "../lib";
import { DX } from "./monde";
import { I, flashEclair } from "./histoire";
import { orage, sceneDe, type EtatI } from "./Decor";
import { tetePos, trouve, type Aff } from "./persos";

type C = CtxGen;
const PI = Math.PI;
const EV = (c: C) => I(c).ev;
const AF = (c: C, id: string): Aff | null => trouve(I(c), id, c.T);
const loc = (sc: number, x: number, y: number, z: number): V3 => [sc * DX + x, y, z];
/** Centre de la tête (repli : point donné). */
const tete = (c: C, id: string, fb: V3, dh = 0): V3 => {
  const a = AF(c, id);
  if (!a) return fb;
  const h = tetePos(a);
  return [h[0], h[1] + dh, h[2]];
};
/** Point devant le visage de `id` (à `dist`, dévié de `az` radians, à `dh` au-dessus de la tête). */
const devant = (c: C, id: string, fb: V3, dist: number, az = 0, dh = 0.2): V3 => {
  const a = AF(c, id);
  if (!a) return fb;
  const h = tetePos(a);
  const r = a.ry + az;
  return [h[0] + Math.sin(r) * dist, h[1] + dh, h[2] + Math.cos(r) * dist];
};
const v3 = (a: V3, b: V3, k: number): V3 => mel3(a, b, k);
const plus = (a: V3, d: V3): V3 => [a[0] + d[0], a[1] + d[1], a[2] + d[2]];
const sec = (a: V3, b: V3): V3 => plus(a, b);

/** Visage de `id` en gros plan : la caméra est devant lui à `dist`, il est visé à `sy` de la hauteur de l'écran. */
function visage(c: C, id: string, fb: V3, dist: number, fov: number, o: { az?: number; dh?: number; dc?: number; sy?: number; tr?: V3; monde?: number } = {}): Cam {
  const h = tete(c, id, fb, o.dc ?? 0);
  const f: V3 = o.monde === undefined ? devant(c, id, fb, dist, o.az ?? 0, o.dh ?? 0.2) : [h[0] + Math.sin(o.monde) * dist, h[1] + (o.dh ?? 0.2), h[2] + Math.cos(o.monde) * dist];
  return viser(o.tr ? plus(f, o.tr) : f, h, fov, 0.5, o.sy ?? 0.4);
}

type Opts = { vig?: number; roulis?: number; flash?: [string, number]; teinte?: [string, number] };
/** État du plan : caméra, brume de plein jour (qui s'assombrit sous l'orage), vignette, flash de la foudre, roulis, fondu au noir final. */
function st(c: C, cam: Cam, o: Opts = {}): EtatConte {
  const ev = EV(c);
  const d = I(c);
  const T = c.T;
  const fx: FxConte = { vignette: o.vig ?? 0.14 };
  const fl = flashEclair(ev, T);
  if (o.flash) fx.flash = o.flash;
  else if (fl > 0.01 && sceneDe(cam.pos[0]) === 2) fx.flash = ["#FFFFFF", 0.85 * fl];
  if (o.teinte) fx.teinte = o.teinte;
  // fondu au noir : un peu sombre quand le texte de clôture arrive, noir complet à la toute fin
  const sombre = 0.5 * lisse(entre(T, ev.aah + 1.55, ev.aah + 2.05));
  const fin = 0.5 * lisse(entre(T, d.fin - 0.6, d.fin - 0.05));
  if (sombre + fin > 0.001) fx.noir = sombre + fin;
  const sc = sceneDe(cam.pos[0]);
  const ks = sc === 2 ? orage(ev, T) : 0;
  const brouillard: [string, number, number] = ks > 0.02 ? [ks > 0.5 ? "#7A869B" : "#C5D3E6", 150, 520] : ["#E3F2FF", 170, 560];
  const ciel = ks > 0.5 ? "#55627A" : "#8EC9F5";
  const e: EtatI = { cam, brouillard, ciel, fx };
  if (o.roulis) e.roulis = o.roulis;
  return e;
}

/** Courbe de tremblement : amplitude `a`, position de caméra. */
const tremble = (T: number, a: number): V3 => secousse(T, a);

export const PLANS: PlanGen[] = [
  // ============================================================ SCÈNE 1 — la place : le bouton rouge et le canapé
  P("s01p1", "Décor : la place d'une ville de blocs | Personnages : le héros (veste orange, cheveux noirs) trépigne devant les habitants | Action : « LES GARS ! J'AI INVENTÉ UN TRUC… » | Caméra : plan moyen, léger avancement", 0, 0, (c) => {
    const k = lisse(c.p);
    return st(c, viser(loc(0, mel(-3.4, -5.2, k), 5.6, mel(19, 16.5, k)), loc(0, -6.6, 3.4, 5.2), mel(46, 42, k), 0.5, 0.44));
  }),
  P("s01p2", "Personnages : le héros, yeux brillants, enthousiaste | Action : « …QUI VA RÉVOLUTIONNER… » | Caméra : gros plan, poussée", 0, 9, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "heros", loc(0, -4.8, 3.4, 4.6), mel(7.0, 5.4, k), mel(32, 27, k), { az: 0.25 }), { vig: 0.2 });
  }),
  P("s01p3", "Personnages : le héros court vers le gros bouton | Action : « …CETTE VILLE ! » | Caméra : travelling devant lui", 0, 11, (c) => {
    const h = tete(c, "heros", loc(0, -3, 3.4, 4.6));
    return st(c, viser(plus([h[0] + 4.8, 4.2, h[2] + 12.5], tremble(c.T, 0.02)), h, 42, 0.5, 0.42));
  }),
  P("s01p4", "Décor : le piédestal et le GROS bouton rouge lumineux | Action : « UN BOUTON… » | Caméra : plan large frontal, le héros entre par la gauche", 0, 14, (c) => {
    const k = lisse(c.p);
    return st(c, viser(loc(0, mel(2.6, 3.0, k), mel(4.8, 4.0, k), mel(19.5, 16, k)), loc(0, 3.0, 2.6, 2.6), 48, 0.5, 0.44));
  }),
  P("s01p5", "Décor : le bouton enfoncé, le canapé cubique jaillit dans une explosion de particules | Action : « …DES OBJETS ! » CLIC puis POUF | Caméra : gros plan sur la main, puis plan large sur le canapé", 0, 19, (c) => {
    const ev = EV(c);
    if (c.T < ev.presse + 0.45) {
      const h = tete(c, "heros", loc(0, 1.15, 3.4, 3));
      return st(c, viser(plus(loc(0, 3.4, 4.0, 14.5), tremble(c.T, 0.03)), [h[0] + 1.8, 2.8, 2.8], 40, 0.5, 0.42), { vig: 0.2 });
    }
    const k = lisse(entre(c.T, ev.presse + 0.45, ev.ha1 - 0.06));
    return st(c, viser(loc(0, mel(9, 10, k), mel(6.4, 5.4, k), mel(24, 22, k)), loc(0, 10, 3.4, 3.4), mel(54, 50, k), 0.5, 0.44));
  }),
  P("s01p6", "Personnages : un habitant très sérieux, impassible | Action : « On l'avait déjà sur FiveM. » | Caméra : gros plan fixe, poussée très lente", 0, 21, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "hab1", loc(0, 17, 3.2, 6), mel(6.6, 5.6, k), mel(32, 28, k), { az: 0.1 }), { vig: 0.2 });
  }),
  P("s01p7", "Personnages : le héros, sourire crispé, goutte de sueur | Action : « …sur FiveM. » | Caméra : gros plan, il fige son sourire", 0, 25, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "heros", loc(0, 1.15, 3.4, 3), mel(6.2, 4.6, k), mel(32, 28, k), { az: -0.6 }), { vig: 0.22 });
  }),

  // ============================================================ SCÈNE 2 — la boutique : la porte automatique
  P("s02p1", "Décor : la façade de la boutique, la porte vitrée fermée | Personnages : le héros, un habitant devant la porte | Action : « D'accord ! » | Caméra : plan large, poussée", 1, 0, (c) => {
    const k = lisse(c.p);
    return st(c, viser(loc(1, mel(-1.5, 0.5, k), 7.2, mel(26, 22, k)), loc(1, -0.5, 3.4, -3.5), mel(54, 50, k), 0.5, 0.45));
  }),
  P("s02p2", "Personnages : le héros présente la porte du bras | Action : « Regardez cette porte ! » | Caméra : gros plan, il désigne", 1, 2, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "heros", loc(1, -2.6, 3.4, -2.6), mel(7.0, 5.8, k), mel(34, 30, k), { az: 0.5 }), { vig: 0.2 });
  }),
  P("s02p3", "Décor : la porte automatique de la boutique, l'habitant dos à la porte | Action : « Elle s'ouvre toute seule… » | Caméra : plan fixe sur la porte, le héros y vient", 1, 4, (c) => {
    const k = lisse(c.p);
    return st(c, viser(loc(1, mel(2.4, 3.0, k), mel(5.4, 5.0, k), mel(17, 14.5, k)), loc(1, 3.4, 3.5, -7.5), 50, 0.5, 0.45));
  }),
  P("s02p4", "Personnages : l'habitant dos à la porte qui s'ouvre d'un coup et lui cogne les fesses | Action : « …quand on approche ! » CHUUUT, BOUM | Caméra : plan large de trois quarts, le coup de porte", 1, 11, (c) => {
    const k = lisse(c.p);
    return st(c, viser(loc(1, mel(0.5, 2.4, k), 5.2, mel(15.5, 14, k)), loc(1, 3.6, 3.6, -6.4), mel(50, 46, k), 0.5, 0.45), { vig: 0.16 });
  }),
  P("s02p5", "Personnages : l'habitant, étoiles autour de la tête, très sérieux malgré tout | Action : « On l'avait déjà sur FiveM. » | Caméra : gros plan, impassible", 1, 14, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "hab2", loc(1, 3.2, 3.2, -2.8), mel(6.6, 5.6, k), mel(35, 31, k), { monde: 0.15 }), { vig: 0.2 });
  }),
  P("s02p6", "Personnages : le héros, regard fixe, qui bout | Action : « …sur FiveM. » | Caméra : gros plan, poussée", 1, 18, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "heros", loc(1, 0.9, 3.4, -4.4), mel(6.6, 5.0, k), mel(32, 28, k), { az: 0.3 }), { vig: 0.22 });
  }),
  P("s02p7", "Personnages : le héros, bras au ciel, outré | Action : « MÊME LES PORTES MAINTENANT ?! » | Caméra : zoom brusque, léger roulis", 1, 19, (c) => {
    const k = lisse(Math.pow(c.p, 0.7));
    return st(c, visage(c, "heros", loc(1, 0.9, 3.4, -4.4), mel(8.0, 3.8, k), mel(40, 27, k), { az: 0.3, tr: secousse(c.T, 0.03 * k) }), { vig: 0.24, roulis: 0.08 * k });
  }),

  // ============================================================ SCÈNE 3 — le parc : la pluie, les parapluies, la foudre
  P("s03p1", "Décor : le parc en plein soleil, fontaine, arbres | Personnages : le héros et trois habitants | Action : « Alors ça ! » | Caméra : plan large, léger recul", 2, 0, (c) => {
    const k = lisse(c.p);
    return st(c, viser(loc(2, mel(-2.2, -3.2, k), 6.2, mel(22, 24, k)), loc(2, -3.4, 3.4, 5.4), mel(50, 52, k), 0.5, 0.44));
  }),
  P("s03p2", "Personnages : le héros, grand sourire | Action : « J'ai inventé la pluie ! » | Caméra : gros plan, poussée", 2, 3, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "heros", loc(2, -6.8, 3.4, 5.4), mel(7.0, 5.4, k), mel(34, 28, k), { az: 0.35 }), { vig: 0.18 });
  }),
  P("s03p3", "Décor : le ciel qui noircit, nuages d'orage cubiques, la pluie torrentielle commence | Action : « …la pluie ! Il peut maintenant… » | Caméra : plan large vers le ciel", 2, 6, (c) => {
    const k = lisse(c.p);
    return st(c, viser(loc(2, mel(-1, 0, k), mel(3.5, 4.6, k), 24), loc(2, mel(-2, -1, k), mel(10, 17, k), -4), mel(66, 60, k), 0.5, 0.42), { vig: 0.2 });
  }),
  P("s03p4", "Personnages : les trois habitants ouvrent chacun un parapluie | Action : « …pleuvoir… » | Caméra : plan large des trois habitants sous la pluie", 2, 11, (c) => {
    const k = lisse(c.p);
    return st(c, viser(loc(2, mel(2.0, 2.8, k), 5.2, mel(24, 22, k)), loc(2, 2.6, 3.4, 5.4), 52, 0.5, 0.44), { vig: 0.2 });
  }),
  P("s03p5", "Personnages : le héros trempé, sourire figé, les cheveux plaqués | Action : « …dans cette ville ! » | Caméra : plan moyen sous la pluie", 2, 14, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "heros", loc(2, -6.8, 3.4, 5.4), mel(8.6, 6.4, k), mel(38, 32, k), { az: 0.3, dh: 0.3 }), { vig: 0.24 });
  }),
  P("s03p6", "Personnages : les trois habitants (chœur), parapluies ouverts, imperturbables | Action : « On l'avait déjà sur FiveM. » | Caméra : plan à trois de face, poussée lente", 2, 16, (c) => {
    const k = lisse(c.p);
    return st(c, viser(loc(2, mel(2.4, 2.6, k), mel(5.8, 5.2, k), mel(25, 23, k)), loc(2, 2.6, 3.6, 5.4), mel(58, 54, k), 0.5, 0.44), { vig: 0.22 });
  }),
  P("s03p7", "Personnages : le héros foudroyé : éclair, flash, cheveux dressés, visage noirci | Action : « …sur FiveM. » CRAAAC | Caméra : plan moyen, secousse à l'impact", 2, 20, (c) => {
    const ev = EV(c);
    const u = c.T - ev.eclair;
    const sh = u > 0 && u < 0.6 ? 0.22 * (1 - u / 0.6) : 0;
    const k = lisse(entre(c.T, ev.eclair, ev.eclair + 0.5));
    const h = tete(c, "heros", loc(2, -6.8, 3.4, 5.4));
    const f: V3 = [h[0] + 1.6, h[1] + 0.8, h[2] + mel(11.5, 8.0, k)];
    return st(c, viser(plus(f, secousse(c.T, sh)), [h[0], h[1] + 0.6, h[2]], mel(40, 32, k), 0.5, 0.42), { vig: 0.22 });
  }),

  // ============================================================ SCÈNE 4 — la table : le sandwich et la crise
  P("s04p1", "Décor : la table de pique-nique | Personnages : le héros derrière la table, un habitant qui regarde | Action : « ET ÇA ?! » | Caméra : plan large, poussée", 3, 0, (c) => {
    const k = lisse(c.p);
    return st(c, viser(loc(3, mel(-4.2, -3.6, k), 7.4, mel(22, 20, k)), loc(3, -3.2, 3.4, -1.5), mel(50, 46, k), 0.5, 0.45));
  }),
  P("s04p2", "Décor : le sandwich sur la table, qui se compose | Action : « UN SANDWICH ! » | Caméra : gros plan sur la table, le sandwich", 3, 3, (c) => {
    const k = lisse(c.p);
    return st(c, viser(loc(3, mel(3.5, 3.5, k), mel(9.4, 8.8, k), mel(13, 11.5, k)), loc(3, 3.5, 3.9, -1.0), mel(40, 36, k), 0.5, 0.43), { vig: 0.18 });
  }),
  P("s04p3", "Décor : le pain, puis le fromage, puis le jambon s'empilent | Action : « DU PAIN, DU FROMAGE, DU JAMBON ! » | Caméra : plan serré sur le sandwich, petit mouvement", 3, 6, (c) => {
    const k = lisse(c.p);
    return st(c, viser(loc(3, mel(1.8, 3.0, k), mel(9.0, 8.6, k), mel(12.4, 11.6, k)), loc(3, 3.5, 4.0, -1.0), mel(42, 36, k), 0.5, 0.43), { vig: 0.18 });
  }),
  P("s04p4", "Personnages : le héros fier derrière la table, le sandwich fini devant lui | Action : « JAMBON ! » | Caméra : plan moyen, il présente", 3, 10, (c) => {
    const k = lisse(c.p);
    return st(c, viser(loc(3, mel(-2.4, -2.0, k), mel(8.0, 7.6, k), mel(25, 23, k)), loc(3, mel(-2.2, -1.6, k), 3.4, -1.5), mel(50, 46, k), 0.5, 0.45));
  }),
  P("s04p5", "Personnages : un habitant se penche et croque dans le sandwich | Action : « On l'avait déjà sur FiveM. » CROC | Caméra : plan moyen à trois quarts, la bouchée", 3, 13, (c) => {
    const k = lisse(c.p);
    return st(c, viser(loc(3, mel(9.6, 8.6, k), mel(7.4, 6.8, k), mel(14.5, 12.5, k)), loc(3, 5.2, 3.6, -0.8), mel(44, 40, k), 0.5, 0.44), { vig: 0.2 });
  }),
  P("s04p6", "Personnages : l'habitant, la bouche pleine, mâche sans cligner | Action : « …sur FiveM. » | Caméra : gros plan, mâchoire", 3, 17, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "hab3", loc(3, 7.6, 3.2, -0.6), mel(6.2, 5.2, k), mel(32, 28, k), { monde: 0.5 }), { vig: 0.22 });
  }),
  P("s04p7", "Personnages : le héros, yeux exorbités, veines, fumée | Action : « MAIS VOUS AVEZ… » | Caméra : gros plan fou, secousse", 3, 18, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "heros", loc(3, -7.2, 3.4, -3.2), mel(6.4, 4.6, k), mel(36, 25, k), { monde: 0.3, dh: 0.8, tr: secousse(c.T, 0.05) }), { vig: 0.3, roulis: -0.1 });
  }),
  P("s04p8", "Personnages : le héros, les yeux plus gros que la tête | Action : « …DÉJÀ TOUT VU… » | Caméra : zoom extrême penché", 3, 21, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "heros", loc(3, -7.2, 3.4, -3.2), mel(4.8, 3.4, k), mel(27, 23, k), { monde: 0.1, dh: 0.6, tr: secousse(c.T, 0.07) }), { vig: 0.34, roulis: 0.2 });
  }, { continu: true }),
  P("s04p9", "Personnages : le héros, bouche immense, postillons | Action : « …DANS VOTRE VIE… » | Caméra : gros plan de biais, penché dans l'autre sens", 3, 24, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "heros", loc(3, -7.2, 3.4, -3.2), mel(4.4, 3.2, k), mel(26, 22, k), { monde: 0.6, dh: 0.6, tr: secousse(c.T, 0.08) }), { vig: 0.36, roulis: -0.24 });
  }, { continu: true }),
  P("s04p10", "Personnages : le héros hors de lui devant trois habitants qui le fixent | Action : « …OU QUOI ?! » | Caméra : recul brusque, plan large", 3, 27, (c) => {
    const k = lisse(entre(c.t, 0, 0.5));
    return st(c, viser(plus(loc(3, mel(-5.0, -3.0, k), mel(5.0, 8.4, k), mel(9, 24, k)), secousse(c.T, 0.04 * (1 - k))), loc(3, mel(-7.2, -4.0, k), 3.4, mel(-3.2, 0.5, k)), mel(30, 56, k), 0.5, 0.44), { vig: 0.26 });
  }),

  // ============================================================ SCÈNE 5 — la rue : le téléphone, la mère, « MÊME MA MÈRE ?! »
  P("s05p1", "Décor : la rue devant sa maison bleue | Personnages : le héros | Action : « Bon. » | Caméra : plan moyen, il se calme", 4, 0, (c) => {
    const k = lisse(c.p);
    return st(c, viser(loc(4, mel(-9, -10, k), 6.0, mel(22, 19, k)), loc(4, -13.4, 3.4, 4.4), mel(46, 42, k), 0.5, 0.45));
  }),
  P("s05p2", "Personnages : le héros sort son téléphone cubique et appelle | Action : « Je vais vous présenter… » | Caméra : plan moyen, poussée", 4, 3, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "heros", loc(4, -13.6, 3.4, 4.4), mel(8.4, 6.2, k), mel(38, 32, k), { az: 0.3, dh: 0.2 }), { vig: 0.2 });
  }),
  P("s05p3", "Personnages : le héros, regard attendri | Action : « …la personne la plus importante » | Caméra : gros plan doux", 4, 9, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "heros", loc(4, -13.6, 3.4, 4.4), mel(6.8, 5.4, k), mel(32, 28, k), { az: 0.2 }), { vig: 0.2 });
  }),
  P("s05p4", "Personnages : la mère (sac à main, robe rose) arrive en courant de la gauche | Action : « …de ma vie. » | Caméra : travelling de côté, vitesse", 4, 10, (c) => {
    const m = tete(c, "mere", loc(4, -30, 3.2, 4.0));
    const hx = loc(4, -13.6, 3.4, 4.4)[0];
    const look: V3 = [Math.min(m[0] + 3.0, hx - 2.5), 3.2, 4.0];
    return st(c, viser(plus([look[0] + 3.0, 4.6, 19], tremble(c.T, 0.02)), look, 50, 0.5, 0.44));
  }, { continu: true }),
  P("s05p5", "Personnages : le héros et sa mère, côte à côte ; elle l'embrasse sur la joue, des cœurs s'envolent | Action : « MA MÈRE ! » MWAH | Caméra : plan à deux, poussée tendre", 4, 13, (c) => {
    const k = lisse(c.p);
    return st(c, viser(loc(4, mel(-14.6, -14.4, k), mel(5.2, 4.6, k), mel(16, 12.5, k)), loc(4, -14.3, 3.6, 4.2), mel(40, 36, k), 0.5, 0.43), { vig: 0.16 });
  }),
  P("s05p6", "Personnages : les trois habitants, très sérieux, de face | Action : « On l'avait déjà sur FiveM. » | Caméra : plan à trois, fixe", 4, 16, (c) => {
    const k = lisse(c.p);
    return st(c, viser(loc(4, mel(0.4, 0.6, k), mel(5.2, 5.0, k), mel(21, 19, k)), loc(4, 0.2, 3.6, 5.2), mel(52, 48, k), 0.5, 0.44), { vig: 0.22 });
  }),
  P("s05p7", "Personnages : le héros se fige, la sueur perle, il se retourne très très lentement vers la caméra | Action : « …sur FiveM. » | Caméra : poussée très lente sur son visage", 4, 20, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "heros", loc(4, -13.6, 3.4, 4.4), mel(8.2, 3.9, k), mel(36, 28, k), { az: 0.0, dh: 0.15 }), { vig: 0.2 + 0.16 * k });
  }),
  P("s05p8", "Personnages : le héros, face caméra, yeux exorbités | Action : « MÊME MA MÈRE ?! » | Caméra : gros plan écrasant, tremblement", 4, 21, (c) => {
    const k = lisse(Math.pow(c.p, 0.6));
    return st(c, visage(c, "heros", loc(4, -13.6, 3.4, 4.4), mel(4.8, 3.2, k), mel(30, 23, k), { az: 0.0, tr: secousse(c.T, 0.045) }), { vig: 0.34, roulis: 0.05 * Math.sin(c.T * 31) });
  }),

  // ============================================================ SCÈNE 6 — le parc : le craquage (montage de coupes de 0,3 à 1,2 s)
  P("s06p1", "Décor : le parc, le soleil cubique | Personnages : le héros crie vers le ciel | Action : « LE SOLEIL ! » | Caméra : gros plan puis le soleil en contre-plongée (coupe)", 5, 0, (c) => {
    const ev = EV(c);
    if (c.T < ev.soleil - 0.04) return st(c, visage(c, "heros", loc(5, -0.8, 3.4, 2.4), 5.6, 28, { az: 0.2 }), { vig: 0.26 });
    const k = lisse(entre(c.T, ev.soleil, ev.ha6a));
    const p = loc(5, 1.0, 1.4, 9);
    return st(c, viser(p, [p[0] + 34, p[1] + mel(30, 24, k), p[2] - 80], mel(70, 56, k), 0.5, 0.5), { vig: 0.12, roulis: -0.06 });
  }),
  P("s06p2", "Personnages : un habitant, sérieux | Action : « FiveM ! » | Caméra : gros plan, coup sec", 5, 3, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "hab1", loc(5, -5.6, 3.2, 3.6), mel(6.0, 5.2, k), 30, { az: 0.15 }), { vig: 0.22 });
  }),
  P("s06p3", "Personnages : le héros hurle, puis les arbres en contre-plongée | Action : « LES ARBRES ! » | Caméra : gros plan penché puis plongeon vers les cimes (coupe)", 5, 5, (c) => {
    const ev = EV(c);
    if (c.T < ev.arbres - 0.04) return st(c, visage(c, "heros", loc(5, -0.8, 3.4, 2.4), 4.6, 26, { az: -0.3, tr: secousse(c.T, 0.03) }), { vig: 0.3, roulis: 0.14 });
    const k = lisse(entre(c.T, ev.arbres, ev.ha6b));
    return st(c, viser(loc(5, mel(2, 6, k), 1.0, mel(-6, -9, k)), loc(5, 4, mel(14, 9, k), -21), mel(62, 54, k), 0.5, 0.45), { vig: 0.12, roulis: 0.1 });
  }),
  P("s06p4", "Personnages : un autre habitant, sérieux | Action : « FiveM ! » | Caméra : gros plan, coup sec", 5, 8, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "hab2", loc(5, 13.6, 3.2, 4.6), mel(6.0, 5.2, k), 30, { az: -0.15 }), { vig: 0.22 });
  }),
  P("s06p5", "Personnages : le héros, joues gonflées, grande inspiration | Action : « L'AIR QU'ON RESPIRE ! » | Caméra : gros plan puis plan bas, la poitrine se gonfle (coupe)", 5, 10, (c) => {
    const ev = EV(c);
    if (c.T < ev.respire - 0.04) return st(c, visage(c, "heros", loc(5, -0.8, 3.4, 2.4), 4.4, 26, { az: 0.3, tr: secousse(c.T, 0.03) }), { vig: 0.3, roulis: -0.12 });
    const k = lisse(entre(c.T, ev.respire, ev.ha6c));
    return st(c, visage(c, "heros", loc(5, -0.8, 3.4, 2.4), mel(8.2, 5.4, k), mel(42, 32, k), { az: -0.2, dh: -1.2, dc: -0.6 }), { vig: 0.3, roulis: 0.1 });
  }),
  P("s06p6", "Personnages : le premier habitant, imperturbable, puis le héros se met à trembler | Action : « FiveM ! » | Caméra : gros plan sec puis gros plan du héros qui vibre (coupe)", 5, 14, (c) => {
    const ev = EV(c);
    if (c.T < ev.ha6c + 0.85) return st(c, visage(c, "hab1", loc(5, -5.6, 3.2, 3.6), 5.6, 30, { az: 0.2 }), { vig: 0.24 });
    const k = lisse(entre(c.T, ev.ha6c + 0.85, ev.mais6));
    return st(c, visage(c, "heros", loc(5, -0.8, 3.4, 2.4), 4.6, 26, { az: 0.1, tr: secousse(c.T, 0.04 + 0.04 * k) }), { vig: 0.34, roulis: 0.06 * Math.sin(c.T * 37) });
  }),
  P("s06p7", "Personnages : le héros tremble de tout le corps, les yeux immenses | Action : « MAIS VOUS ÊTES NÉS… » | Caméra : poussée nerveuse, secousses croissantes", 5, 16, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "heros", loc(5, -0.8, 3.4, 2.4), mel(8.4, 5.0, k), mel(38, 27, k), { az: 0.15, tr: secousse(c.T, 0.05 + 0.05 * k) }), { vig: 0.32, roulis: 0.07 * Math.sin(c.T * 41) });
  }),
  P("s06p8", "Personnages : l'œil du héros, énorme, la pupille qui vibre | Action : « …SUR FIVEM OU QUOI ?! » | Caméra : zoom extrême sur les yeux, penché", 5, 21, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "heros", loc(5, -0.8, 3.4, 2.4), mel(4.4, 3.0, k), mel(26, 21, k), { az: 0.05, tr: secousse(c.T, 0.1) }), { vig: 0.38, roulis: 0.2 * Math.sin(c.T * 9) + 0.16 });
  }),
  P("s06p9", "Personnages : le héros essoufflé, immobile, qui tremble, les deux habitants le regardent | Action : silence tendu | Caméra : recul lent, plan large", 5, 24, (c) => {
    const k = lisse(c.p);
    return st(c, viser(plus(loc(5, mel(-0.8, -0.2, k), mel(5.2, 6.4, k), mel(12, 19, k)), tremble(c.T, 0.04)), loc(5, -0.8, 3.6, 2.4), mel(40, 46, k), 0.5, 0.43), { vig: 0.3 });
  }),
  P("s06p10", "Décor : le banc du parc | Personnages : le héros saisit le banc à deux mains | Action : « J'AI INVENTÉ… » | Caméra : plan bas large, le banc arraché", 5, 25, (c) => {
    const k = lisse(c.p);
    return st(c, viser(plus(loc(5, mel(-1.4, 1.4, k), mel(2.4, 3.2, k), mel(11, 9.5, k)), tremble(c.T, 0.04)), loc(5, mel(0.4, -0.8, k), mel(2.4, 3.6, k), 2.4), mel(54, 48, k), 0.5, 0.45), { vig: 0.28, roulis: 0.05 });
  }),
  P("s06p11", "Personnages : le héros brandit le banc au-dessus de sa tête | Action : « …LE BONHEUR ! » | Caméra : contre-plongée violente, roulis", 5, 28, (c) => {
    const k = lisse(c.p);
    return st(c, viser(plus(loc(5, mel(-3.0, -1.4, k), mel(0.9, 1.6, k), mel(11.5, 10.0, k)), tremble(c.T, 0.07)), loc(5, -0.8, mel(3.9, 4.4, k), 2.4), mel(60, 54, k), 0.5, 0.45), { vig: 0.34, roulis: mel(0.14, 0.28, k) });
  }),
  P("s06p12", "Personnages : le héros, visage déformé sous le banc | Action : « ET VOUS ALLEZ ENCORE… » | Caméra : zoom extrême sur le visage, roulis opposé", 5, 31, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "heros", loc(5, -0.8, 3.4, 2.4), mel(5.2, 3.2, k), mel(30, 22, k), { az: -0.1, dh: -0.3, tr: secousse(c.T, 0.1) }), { vig: 0.4, roulis: mel(-0.12, -0.36, k) });
  }),
  P("s06p13", "Personnages : le héros, le banc qui tremble au-dessus de lui | Action : « …ME DIRE QUE C'EST… » | Caméra : zoom en spirale, la caméra tourne", 5, 34, (c) => {
    const k = lisse(c.p);
    return st(c, viser(plus(loc(5, mel(-0.8, 0.8, k), mel(3.0, 3.8, k), mel(11, 7.0, k)), tremble(c.T, 0.12)), loc(5, -0.8, 3.4, 2.4), mel(44, 28, k), 0.5, 0.42), { vig: 0.42, roulis: mel(0.1, 0.6, k) });
  }),
  P("s06p14", "Personnages : le héros lance le banc, qui traverse l'écran | Action : « …FIVEM ?! » WHOOOSH | Caméra : plan de profil, le banc file", 5, 38, (c) => {
    const k = lisse(c.p);
    return st(c, viser(plus(loc(5, mel(-11, -13, k), 4.6, mel(10, 11, k)), tremble(c.T, 0.12)), loc(5, mel(-0.8, 1, k), 4.4, mel(2.4, 8, k)), 50, 0.5, 0.44), { vig: 0.36, roulis: -0.12 });
  }),
  P("s06p15", "Personnages : le héros, bouche immense, hurle de toutes ses forces ; l'image se fige | Action : le grand cri | Caméra : gros plan extrême, tremblement, rotation, puis arrêt sur image", 5, 39, (c) => {
    const ev = EV(c);
    const Tc = Math.min(c.T, ev.gel);
    const k = lisse(entre(Tc, ev.cri - 0.02, ev.gel));
    const h = tete(c, "heros", loc(5, -0.8, 3.6, 2.4));
    const a = AF(c, "heros");
    const r = a ? a.ry : 0;
    const dist = mel(5.6, 2.9, k);
    const f: V3 = [h[0] + Math.sin(r + 0.1) * dist, h[1] + 0.1, h[2] + Math.cos(r + 0.1) * dist];
    return st(c, viser(plus(f, secousse(Tc, 0.12)), h, mel(30, 20, k), 0.5, 0.4), { vig: 0.46, roulis: mel(0.05, 0.42, k) + 0.04 * Math.sin(Tc * 40) });
  }, { continu: true }),

  // ============================================================ SCÈNE 7 — le twist : plan FIXE, le panneau apparaît derrière eux
  P("s07p1", "Décor : la place de la mairie, le panneau du twist « NOUVEAU PNJ : LE MEC QUI S'ÉNERVE CONTRE FIVEM » | Personnages : le maire au centre (costume violet), le héros épuisé à gauche, trois habitants | Action : « Écoute… on voulait te le dire depuis le début. … Tu es notre nouvelle attraction. » | Caméra : plan moyen FIXE, aucun mouvement", 6, 0, (c) => {
    return st(c, viser(loc(6, 0.6, 6.3, 38), loc(6, 0.6, 6.3, 0), 50, 0.5, 0.42), { vig: 0.08 });
  }),

  // ============================================================ SCÈNE 8 — la chute : le joueur, les rires, le cri
  P("s08p1", "Personnages : le joueur mystérieux (sweat violet, casque) entre par la droite et observe | Action : « Ah, c'est lui le nouveau PNJ ? » | Caméra : plan moyen qui suit l'arrivée du joueur", 7, 0, (c) => {
    const k = lisse(c.p);
    return st(c, viser(loc(6, mel(3.0, 1.6, k), 7.0, mel(34, 30, k)), loc(6, mel(2.0, -0.8, k), 4.0, 4.0), mel(50, 44, k), 0.5, 0.44), { vig: 0.14 });
  }),
  P("s08p2", "Personnages : le joueur, curieux, penche la tête | Action : « …le nouveau PNJ ? » | Caméra : gros plan du joueur", 7, 5, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "joueur", loc(6, -2.5, 3.2, 9.8), mel(6.8, 5.6, k), mel(34, 30, k), { az: 0.3 }), { vig: 0.2 });
  }),
  P("s08p3", "Personnages : le joueur ébloui face au héros épuisé, le regard vide | Action : « Il est incroyable ! » | Caméra : plan à deux, poussée", 7, 9, (c) => {
    const k = lisse(c.p);
    return st(c, viser(loc(6, mel(-3.4, -3.8, k), 6.2, mel(27, 22, k)), loc(6, -4.0, 3.8, 8.4), mel(44, 38, k), 0.5, 0.44), { vig: 0.18 });
  }),
  P("s08p4", "Personnages : le maire, impassible, explique | Action : « Tu lui présentes une invention… » | Caméra : gros plan sur le maire", 7, 15, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "maire", loc(6, 0.4, 3.4, 6.4), mel(6.6, 5.6, k), mel(32, 28, k), { az: 0.15 }), { vig: 0.18 });
  }),
  P("s08p5", "Personnages : le héros, regard mort, tic à l'œil | Action : « …et il devient fou. » | Caméra : gros plan sur son visage épuisé", 7, 20, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "heros", loc(6, -5.4, 3.4, 7.0), mel(6.8, 5.4, k), mel(32, 28, k), { az: 0.2 }), { vig: 0.26 });
  }),
  P("s08p6", "Personnages : le joueur, grand sourire | Action : « Salut ! J'ai inventé… » | Caméra : gros plan du joueur", 7, 24, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "joueur", loc(6, -2.5, 3.2, 9.8), mel(6.4, 5.2, k), mel(34, 30, k), { az: -0.3 }), { vig: 0.18 });
  }),
  P("s08p7", "Personnages : le groupe en demi-cercle, le héros vidé au milieu | Action : « …une nouvelle idée ! » | Caméra : plan large, léger recul", 7, 27, (c) => {
    const k = lisse(c.p);
    return st(c, viser(loc(6, mel(-1.5, -2.2, k), 7.4, mel(30, 33, k)), loc(6, -2.2, 4.0, 7.4), mel(52, 55, k), 0.5, 0.44), { vig: 0.16 });
  }),
  P("s08p8", "Personnages : le héros, mécanique, voix blanche, les yeux vides | Action : « On l'avait déjà sur FiveM… » | Caméra : gros plan fixe, poussée imperceptible", 7, 32, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "heros", loc(6, -5.4, 3.4, 7.0), mel(6.0, 5.3, k), mel(32, 29, k), { az: 0.1 }), { vig: 0.3 });
  }),
  P("s08p9", "Personnages : tout le monde éclate de rire (maire, habitants, joueur) ; le héros regarde dans le vide | Action : « …FiveM… » HA HA HA | Caméra : plan large, secousses de rire", 7, 36, (c) => {
    const ev = EV(c);
    if (c.T < ev.rit - 0.05) return st(c, visage(c, "heros", loc(6, -5.4, 3.4, 7.0), 5.2, 29, { az: 0.1 }), { vig: 0.3 });
    const k = lisse(entre(c.T, ev.rit, ev.excellent));
    return st(c, viser(plus(loc(6, mel(0, -1, k), mel(6.2, 6.8, k), mel(30, 27, k)), tremble(c.T, 0.05)), loc(6, -1.0, 4.0, 7.6), mel(52, 48, k), 0.5, 0.45), { vig: 0.16 });
  }),
  P("s08p10", "Personnages : le joueur hilare | Action : « Excellent ! » | Caméra : gros plan, il se tient les côtes", 7, 37, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "joueur", loc(6, -2.5, 3.2, 9.8), mel(6.0, 4.8, k), mel(32, 28, k), { az: -0.2, tr: secousse(c.T, 0.04) }), { vig: 0.2 });
  }),
  P("s08p11", "Personnages : le maire, les habitants et le joueur rient tous ensemble, le héros au centre, immobile | Action : « Il connaît même sa propre… » | Caméra : plan large, tremblements de rire", 7, 39, (c) => {
    const k = lisse(c.p);
    return st(c, viser(plus(loc(6, mel(-1.5, 0.5, k), mel(6.4, 5.8, k), mel(27, 24, k)), tremble(c.T, 0.06)), loc(6, -2.0, 4.0, 7.6), mel(50, 46, k), 0.5, 0.45), { vig: 0.16, roulis: 0.03 * Math.sin(c.T * 5) });
  }),
  P("s08p12", "Personnages : le héros, immobile, les yeux qui se dilatent | Action : « …réplique ! » | Caméra : poussée lente et menaçante", 7, 44, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "heros", loc(6, -5.4, 3.4, 7.0), mel(6.4, 4.2, k), mel(32, 25, k), { az: 0.05, tr: secousse(c.T, 0.015 + 0.03 * k) }), { vig: 0.34 });
  }),
  P("s08p13", "Personnages : le héros hurle « AAAAAAH ! », gros plan sur son cri ; fondu sombre pour le texte de fin | Action : le cri final | Caméra : gros plan extrême, tremblement, dernière image : le cri", 7, 46, (c) => {
    const ev = EV(c);
    const T = c.T;
    const k = lisse(entre(T, ev.aah - 0.04, ev.aah + 1.6));
    const amp = 0.1 * (1 - 0.7 * lisse(entre(T, ev.aah + 1.6, ev.aah + 2.4)));
    return st(c, visage(c, "heros", loc(6, -5.4, 3.4, 7.0), mel(4.6, 3.0, k), mel(27, 21, k), { az: 0.05, tr: secousse(T, amp) }), { vig: 0.44, roulis: 0.12 * Math.sin(T * 6) });
  }, { continu: true }),
];
void [PI, v3, sec];
