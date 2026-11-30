/**
 * « Statue qui craque » — mise en scène plan par plan (récit : histoires/recits/statue-craque.json). Chaque plan démarre sur un mot
 * [scène, mot] (scène 1 = indice 0). Quatre lieux : la rue du commissariat (scène 1), la place à la statue (nuit, jour gris, aube),
 * la chambre de Théo, la tente de la couverture. Trois images-clés ont leur plan : l'index plus plié (s03p5 → s03p6), le bras levé à l'aube
 * (s04p3), la statue dans la chambre (s06p2 → s06p5).
 */
import type { PlanGen } from "../../types";
import { D, P, entre, lisse, mel, mel3, orb, plus, pos, rel, secousse, viser, type Cam, type V3 } from "../cam";
import type { EtatConte } from "../lib";
import { CHAMBRE, CH_D, RUE, SOCLE, TENTE } from "./monde";
import { E_STATUE_CH, E_STATUE_PLACE } from "./histoire";
import { ambPlace, lampe } from "./Decor";
import { HANCHE, type Pose } from "../../avatar";
import { poseDetecte, poseMainDevant } from "./poses";

type Ev = Record<string, number>;
const ch = (x: number, y: number, z: number): V3 => [CHAMBRE[0] + x, y, CHAMBRE[2] + z];
const ru = (x: number, y: number, z: number): V3 => [RUE[0] + x, y, RUE[2] + z];
const evD = (c: { data: unknown }) => (c.data as { ev: Ev }).ev;

// ------------------------------------------------------------------ Craquements : secousses de caméra et flashs secs
const craquements = (ev: Ev): Array<[number, number, number]> => [
  [ev.craqueDoigt, 0.1, 0.5],
  [ev.index, 0.08, 0.3],
  [ev.repond, 0.04, 0.0],
  [ev.craquePoignet, 0.1, 0.42],
  [ev.leve0 + 0.02, 0.16, 0.3],
  [ev.leve0 + 0.28, 0.14, 0.2],
  [ev.leve0 + 0.54, 0.2, 0.38],
  [ev.craqueCou, 0.16, 0.55],
  [ev.craqueCou2, 0.12, 0.35],
  ...[0, 1, 2, 3, 4].map((i): [number, number, number] => [ev.fing + 0.25 * i, 0.05, 0.16]),
];
function tremble(T: number, ev: Ev): V3 {
  let a = 0;
  for (const [t0, amp] of craquements(ev)) {
    const u = T - t0;
    if (u >= -0.01 && u < 0.7) a += amp * Math.exp(-Math.max(0, u) * 13);
  }
  // pas lourds de la statue dans la chambre : tremblement continu léger
  if (T > ev.entre0 && T < ev.avance + 1.3) a += 0.025 * Math.abs(Math.sin(T * 5.2));
  return a > 0.001 ? secousse(T, a) : [0, 0, 0];
}
function flashDe(T: number, ev: Ev): number {
  let f = 0;
  for (const [t0, , amp] of craquements(ev)) if (amp > 0) f = Math.max(f, amp * entre(T, t0 - 0.02, t0 + 0.0) * (1 - entre(T, t0 + 0.06, t0 + 0.13)));
  return f;
}
const NOIR = (c: { T: number }, d: { finNarration: number }) => lisse(entre(c.T, d.finNarration - 0.02, d.finNarration + 0.14));

/** Caméra secouée par les craquements. */
const sec = (c: { T: number; data: unknown }, cam: Cam): Cam => {
  const o = tremble(c.T, evD(c));
  return o[0] || o[1] || o[2] ? { ...cam, pos: plus(cam.pos, o) } : cam;
};
type Fond = "rue" | "place" | "chambre" | "tente";
function etat(c: { T: number; data: unknown }, fond: Fond, cam: Cam, vignette = 0.4, extra: Partial<EtatConte> = {}): EtatConte {
  const ev = evD(c);
  const f = flashDe(c.T, ev);
  let brouillard: [string, number, number];
  let ciel: string;
  if (fond === "place") {
    const a = ambPlace(c.T, ev);
    brouillard = a.fog;
    ciel = a.ciel;
  } else if (fond === "rue") {
    brouillard = ["#10222E", 34, 150];
    ciel = "#06101C";
  } else if (fond === "tente") {
    brouillard = ["#1E4660", 7, 26];
    ciel = "#1E4660";
  } else {
    const lp = lampe(c.T, ev);
    brouillard = [lp > 0.5 ? "#1C1410" : "#0C1626", 22, 95];
    ciel = "#08111F";
  }
  const flash = fond === "rue" || (fond === "place" && c.T < ev.index - 0.1) ? 0 : f;
  return { cam: sec(c, cam), brouillard, ciel, fx: { vignette, ...(flash > 0.01 ? { flash: ["#EAF6FF", Math.min(0.6, flash)] as [string, number] } : {}) }, ...extra };
}
/** Titre normalisé d'un plan (sert au storyboard livré). */
const t = (decor: string, perso: string, action: string, camera: string, lumiere: string, effets: string, son: string) => `Décor : ${decor} | Personnages : ${perso} | Action/expressions : ${action} | Caméra : ${camera} | Lumière : ${lumiere} | Effets : ${effets} | Son : ${son}`;

// ------------------------------------------------------------------ Géométrie d'une main d'avatar (pour cadrer les gros plans)
const rotX = (v: V3, a: number): V3 => [v[0], v[1] * Math.cos(a) - v[2] * Math.sin(a), v[1] * Math.sin(a) + v[2] * Math.cos(a)];
const rotY = (v: V3, a: number): V3 => [v[0] * Math.cos(a) + v[2] * Math.sin(a), v[1], -v[0] * Math.sin(a) + v[2] * Math.cos(a)];
const rotZ = (v: V3, a: number): V3 => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a), v[2]];
/** Origine (bout de la main, monde) et direction du prolongement d'un avatar (bras droit : cote = -1 ; gauche : +1). */
export function mainFin(p: V3, ry: number, e: number, pose: Pose, cote: 1 | -1 = -1, rx = 0): { o: V3; dir: V3 } {
  const arm = cote === -1 ? pose.brasD : pose.brasG;
  const pli = arm.pli ?? 0;
  const tr = (v: V3, trans: boolean): V3 => {
    let w = rotX(v, arm.x);
    void w;
    w = rotX(rotZ(v, cote * (arm.z ?? 0)), arm.x);
    if (trans) w = [w[0] + cote * 0.68, w[1] + 0.9, w[2]];
    w = rotX(w, pose.torse ?? 0);
    if (trans) w = [w[0], w[1] + HANCHE + (pose.y ?? 0), w[2]];
    w = rotY(rotX([w[0] * e, w[1] * e, w[2] * e], rx), ry);
    return w;
  };
  const fore = rotX([0, -0.5, 0], pli);
  const local: V3 = [fore[0], -0.4 + fore[1], fore[2]];
  const o = tr(local, true);
  const d = tr(rotX([0, -1, 0], pli), false);
  return { o: [o[0] + p[0], o[1] + p[1], o[2] + p[2]], dir: d };
}
const sA = (a: V3, b: V3, k: number): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];

// ------------------------------------------------------------------ Repères pratiques
const TETE_ASSIS = ch(-7.5, 2.6, 0); // Théo assis dans le lit : centre de la tête
const TETE_COUCHE = ch(-7.25, 1.98, 0); // Théo couché sur le dos : centre de la tête (visage vers le plafond)
const MAIN_STATUE: V3 = [1.8, 4.5, 0.12]; // main de la statue sur la place, bras le long du corps
const STATUE_CH = (c: Parameters<typeof rel>[0], v: V3): V3 => rel(c, "statue", v); // repère de la statue de la chambre (unités de la statue)

export const PLANS: PlanGen[] = [
  // ======================= SCÈNE 1 — « Dans cette ville, il est interdit de faire craquer ses articulations. Pas ses doigts, pas son cou, pas ses genoux. La police a même un détecteur de craquements. »
  P("s01p1", t("rue du bourg de nuit, façade de pierre avec le panneau rouge et blanc « INTERDIT DE FAIRE CRAQUER », lampadaires ambre, brume", "Théo (pyjama bleu rayé, cheveux bruns ébouriffés), un policier au képi bleu qui surgit derrière lui", "Théo lève la main à côté de son visage, doigts repliés, prêt à les faire craquer ; le policier apparaît dans son dos", "gros plan de la main au premier plan, travelling arrière lent qui dévoile Théo, le panneau et le policier", "ambre des lampadaires contre bleu-vert glacé", "vignette, brume basse", "vent nocturne, nappe grave, cloche lointaine"), 0, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, "rue", viser(rel(c, "theoRue", [mel(-2.0, -2.0, k), mel(2.7, 2.7, k), mel(4.6, 7.4, k)]), rel(c, "theoRue", [mel(-1.1, -0.4, k), mel(2.5, 2.2, k), 0.5]), mel(36, 50, k), 0.5, 0.45), 0.5);
  }),
  P("s01p2", t("rue du bourg, façade de pierre avec le panneau « INTERDIT DE FAIRE CRAQUER » et la plaque POLICE", "Théo qui sursaute, policier à la moustache et au képi bleu derrière lui, craquomètre tendu", "le policier tend son craquomètre vers Théo, qui tourne la tête, les mains collées devant lui", "plan moyen de trois quarts, poussée lente", "lanterne bleue du commissariat, lampadaire ambre", "vignette, brume", "bip de l'aiguille, vent"), 0, 8, (c) => {
    const k = lisse(c.p);
    return etat(c, "rue", viser(mel3(ru(-2.4, 2.8, 5.0), ru(-3.4, 2.7, 3.8), k), ru(-4.9, 2.7, -3.4), mel(56, 50, k), 0.5, 0.45), 0.45);
  }),
  P("s01p3", t("rue, devant le panneau d'interdiction", "main de Théo (peau claire), doigts repliés sous le pouce", "il plie l'index sous son pouce : « pas ses doigts »", "gros plan de la main de face, poussée", "ambre sur la main, fond bleu nuit", "vignette", "craquomètre qui tremble"), 0, 11, (c) => {
    const k = lisse(c.p);
    const a = D(c).acteur("theoRue", c.T);
    const pose = poseMainDevant(c.T, 1);
    const m = a ? mainFin(a.p, a.ry, a.echelle, pose, -1) : { o: [0, 0, 0] as V3, dir: [0, 1, 0] as V3 };
    const cible = sA(m.o, m.dir, 0.62);
    return etat(c, "rue", viser(plus(cible, [mel(0.9, 0.5, k), mel(0.25, 0.1, k), mel(2.5, 1.9, k)]), cible, 34, 0.5, 0.45), 0.5);
  }),
  P("s01p4", t("rue de nuit, lampadaire ambre", "Théo, de face", "il tourne la tête de côté, la main sur la nuque : « pas son cou »", "gros plan du visage et de la nuque, léger travelling", "ambre sur le visage, contre-jour froid", "vignette", "craquomètre, souffle"), 0, 14, (c) => {
    const k = lisse(c.p);
    return etat(c, "rue", viser(rel(c, "theoRue", [mel(0.9, 0.3, k), 2.6, mel(4.4, 3.8, k)]), rel(c, "theoRue", [0, 2.3, 0]), 34, 0.5, 0.4), 0.5);
  }),
  P("s01p5", t("pavés de la rue, façade de pierre", "Théo en pyjama bleu rayé, de la tête aux pieds", "il plie les genoux : « pas ses genoux »", "contre-plongée basse, travelling latéral", "ambre rasant", "vignette", "craquomètre"), 0, 18, (c) => {
    const k = lisse(c.p);
    return etat(c, "rue", viser(rel(c, "theoRue", [mel(3.4, 2.4, k), 0.9, mel(4.6, 4.6, k)]), rel(c, "theoRue", [0, 1.55, 0]), 52, 0.5, 0.45), 0.5);
  }),
  P("s01p6", t("rue, devant le commissariat à la lanterne bleue et à la plaque POLICE", "policier (képi bleu, moustache, boutons dorés)", "il fixe la caméra, impassible ; l'aiguille frémit dans sa main", "plan poitrine de face, contre-plongée légère", "bleu de la lanterne, ambre dans le dos", "vignette, brume", "bip de l'aiguille"), 0, 20, (c) => {
    const k = lisse(c.p);
    return etat(c, "rue", viser(rel(c, "pol2", [mel(0.9, 0.4, k), 2.3, mel(4.6, 3.8, k)]), rel(c, "pol2", [0, 2.45, 0]), 38, 0.5, 0.4), 0.5);
  }),
  P("s01p7", t("craquomètre du policier : cadran vert, orange et rouge, titre lisible", "policier, main au bout du bras tendu", "l'aiguille bondit dans le rouge au mot « craquements »", "gros plan du cadran, poussée", "reflet ambre sur le boîtier", "vignette", "tic de l'aiguille, bip aigu"), 0, 25, (c) => {
    const k = lisse(c.p);
    const a = D(c).acteur("pol1", c.T);
    const pose = poseDetecte(c.T, 1);
    const m = a ? mainFin(a.p, a.ry, a.echelle, pose, -1) : { o: [0, 0, 0] as V3, dir: [0, 1, 0] as V3 };
    const cible = sA(m.o, m.dir, 0.42);
    return etat(c, "rue", viser(plus(cible, [mel(0.5, 0.2, k), mel(0.3, 0.1, k), mel(2.2, 1.6, k)]), cible, 38, 0.5, 0.45), 0.4);
  }),

  // ======================= SCÈNE 2 — « Moi, je trouvais ça ridicule. Cette nuit-là, sous ma couverture, j'ai fait craquer un doigt. Un seul. Et j'ai entendu un autre craquement, très loin, comme une réponse. »
  P("s02p1", t("le bourg endormi : place de pierre sous la lune, la statue du fondateur au centre, toits d'ardoise, fenêtres ambre, brume basse", "—", "tout est calme, rien ne bouge", "plan large en grue, descente lente vers la statue", "clair de lune bleu-vert, lampadaires ambre", "brume, rais de lune", "vent nocturne, cloche lointaine"), 1, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, "place", viser(mel3([-20, 40, 62], [-9, 25, 44], k), [0, mel(9, 7, k), 0], mel(58, 50, k), 0.5, 0.45), 0.4);
  }),
  P("s02p2", t("chambre de Théo, lit contre le mur, lampe de chevet ambre", "Théo (pyjama bleu rayé) assis dans son lit", "il hausse un sourcil, sceptique : « ridicule »", "gros plan du visage, poussée lente", "ambre de la lampe sur le visage, bleu de la lune", "vignette", "silence habité, nappe"), 1, 4, (c) => {
    const k = lisse(c.p);
    return etat(c, "chambre", viser(mel3(ch(-2.7, 2.95, 0.7), ch(-3.4, 2.85, 0.45), k), TETE_ASSIS, mel(36, 32, k), 0.5, 0.4), 0.5);
  }),
  P("s02p3", t("chambre de Théo, lit à couverture bleue, fenêtre et lune", "Théo qui se glisse dans le lit", "il s'allonge et remonte la couverture", "plan large depuis le côté ouvert de la chambre, panoramique lent", "lampe ambre à gauche, clair de lune à la fenêtre", "vignette, poussière", "froissement de draps"), 1, 5, (c) => {
    const k = lisse(c.p);
    return etat(c, "chambre", viser(mel3(ch(-0.5, 4.0, 11.0), ch(-2.5, 3.6, 9.4), k), ch(-5.5, 2.0, 0), mel(56, 50, k), 0.5, 0.42), 0.5);
  }),
  P("s02p4", t("sous la couverture : tente bleue matelassée, lumière ambre qui filtre", "Théo allongé, visage lumineux", "il glisse sa main devant son visage dans la chaleur de la tente", "travelling avant lent depuis le pied de la tente", "ambre chaud dans un bleu profond", "vignette, poussière", "souffle étouffé, battement"), 1, 7, (c) => {
    const k = lisse(c.p);
    const T0 = TENTE[0] + CHAMBRE[0];
    return etat(c, "tente", viser(mel3([T0 + 4.0, 1.9, 0.5], [T0 + 2.9, 1.5, 0.35], k), [T0 - 0.8, 0.5, 0.0], mel(54, 44, k), 0.5, 0.42), 0.45);
  }),
  P("s02p5", t("sous la couverture : tente bleue matelassée", "main de Théo, index replié sous le pouce, son visage derrière", "il pousse sur son doigt : craquement, fissure lumineuse, secousse", "gros plan de la main, léger recul au craquement", "ambre sur la main", "fissure blanche, flash sec, secousse de caméra", "craquement sec d'articulation"), 1, 10, (c) => {
    const k = lisse(c.p);
    const T0 = TENTE[0] + CHAMBRE[0];
    return etat(c, "tente", viser([T0 + mel(2.0, 2.3, k), 1.7, mel(1.9, 2.2, k)], [T0 - 0.95, 0.85, 0.35], mel(36, 34, k), 0.5, 0.42), 0.4);
  }),
  P("s02p6", t("sous la couverture", "Théo, visage immobile, les yeux grands ouverts", "silence : « un seul »", "gros plan du visage vu d'en haut", "ambre faible", "vignette", "silence net"), 1, 15, (c) => {
    const k = lisse(c.p);
    const T0 = TENTE[0] + CHAMBRE[0];
    return etat(c, "tente", viser([T0 + mel(2.0, 1.7, k), 1.9, mel(1.1, 0.95, k)], [T0 - 0.8, 0.5, 0.0], mel(38, 33, k), 0.5, 0.42), 0.5);
  }),
  P("s02p7", t("chambre, oreiller, lampe de chevet", "Théo, tête sur l'oreiller, yeux grands ouverts", "il écoute le silence de la nuit", "plongée sur le visage, poussée lente", "ambre sur la joue, bleu de la lune", "vignette", "silence, cœur"), 1, 17, (c) => {
    const k = lisse(c.p);
    return etat(c, "chambre", viser(mel3(ch(-2.5, 4.2, 0.4), ch(-3.3, 3.9, 0.3), k), TETE_COUCHE, mel(36, 32, k), 0.5, 0.4), 0.55);
  }),
  P("s02p8", t("fenêtre de la chambre : nuit, lune, le bourg lointain avec la statue sur sa place", "la statue de pierre, au loin", "un éclair blanc court sur sa main : la réponse, très loin", "plan fixe depuis la chambre qui s'approche lentement de la fenêtre", "lune bleutée, fenêtres ambre au loin", "fissure lointaine, flash léger", "craquement lointain, écho"), 1, 22, (c) => {
    const k = lisse(c.p);
    return etat(c, "chambre", viser(mel3(ch(-0.2, 3.9, 4.0), ch(-1.3, 4.2, -2.0), k), ch(-12.0, 7.4, -46), mel(50, 30, k), 0.5, 0.42), 0.55);
  }),
  P("s02p9", t("chambre de Théo, lit, lueur de lune", "Théo", "yeux écarquillés : « comme une réponse »", "gros plan du visage vu du pied du lit, poussée lente", "bleu froid, ambre faible", "vignette forte", "écho du craquement, nappe"), 1, 25, (c) => {
    const k = lisse(c.p);
    return etat(c, "chambre", viser(mel3(ch(-2.6, 3.6, 0.3), ch(-3.5, 3.2, 0.2), k), TETE_COUCHE, mel(36, 31, k), 0.5, 0.4), 0.6);
  }),

  // ======================= SCÈNE 3 — « Le lendemain, tout le monde chuchotait que la statue de la place avait changé de position. Son index était un peu plus plié, comme si elle imitait quelqu'un. »
  P("s03p1", t("la place de pierre en plein jour gris, la statue du fondateur de 5 m, maisons d'ardoise, brume pâle", "six voisins en robe de chambre et bonnet, groupés au pied de la statue", "ils se rassemblent, serrés, en levant les yeux", "plan large depuis la rue, léger travelling avant", "jour gris froid, ombres douces", "brume pâle", "murmure, vent"), 2, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, "place", viser(mel3([1, 6, 34], [2, 5.5, 26], k), [0, mel(6.4, 7, k), 0], mel(62, 56, k), 0.5, 0.42), 0.3);
  }),
  P("s03p2", t("place de pierre, jour gris", "deux voisins (robe de chambre bordeaux, bonnet jaune ; robe verte, bonnet rouge)", "ils se chuchotent à l'oreille, la main devant la bouche", "plan moyen de face, poussée", "jour gris, ombres douces", "vignette", "chuchotements"), 2, 5, (c) => {
    const k = lisse(c.p);
    return etat(c, "place", viser(mel3([-4.6, 2.9, 4.2], [-5.3, 2.8, 5.0], k), [-6.65, 2.4, 8.7], mel(44, 36, k), 0.5, 0.42), 0.35);
  }),
  P("s03p3", t("la statue de pierre : socle, long manteau, bras, visage sévère", "la statue (pierre grise, manteau, regard sévère)", "la caméra remonte le long de la statue, immense", "panoramique vertical de bas en haut depuis le pied du socle", "jour gris, rais froids", "vignette", "grondement sourd, vent"), 2, 8, (c) => {
    const k = lisse(c.p);
    return etat(c, "place", viser([0.5, 1.8, 17], [0, mel(4.0, 10.5, k), 0], mel(54, 64, k), 0.5, 0.42), 0.4);
  }),
  P("s03p4", t("place, la statue au centre, voisins massés autour", "voisins qui pointent du doigt et lèvent les yeux, statue de pierre", "tout le monde regarde la statue : elle a changé de position", "orbite lente autour de la statue", "jour gris", "brume pâle", "chuchotements"), 2, 12, (c) => {
    return etat(c, "place", orb([0, 6.5, 0], [27, 22], [0.45, -0.2], [5.5, 8], c.p, 56, 0.45), 0.3);
  }),
  P("s03p5", t("main droite de la statue, doigts de pierre le long du manteau (la pose de départ)", "la statue : index tendu, doigts relâchés", "rien ne bouge encore : l'index est tendu", "gros plan de la main en trois quarts, poussée très lente", "jour gris, ombre sur la paume", "teinte froide (souvenir)", "silence, vent"), 2, 16, (c) => {
    const k = lisse(c.p);
    return etat(c, "place", viser([mel(4.0, 3.6, k), 4.8, mel(5.2, 4.8, k)], [1.9, 4.5, 0.1], mel(24, 22, k), 0.5, 0.45), 0.4, { fx: { vignette: 0.4, teinte: ["#7FB2E0", 0.35] } });
  }),
  P("s03p6", t("main droite de la statue, mêmes angle et lumière que le plan précédent", "la statue : l'index se plie, plus qu'avant", "l'index craque et se plie : fissure lumineuse, poussière de pierre, comparaison nette avec la pose de départ", "gros plan de la main, même cadrage que le plan précédent, secousse", "jour gris", "fissure blanche, flash sec, poussière", "craquement sourd de pierre"), 2, 19, (c) => {
    const k = lisse(c.p);
    return etat(c, "place", viser([mel(3.7, 3.5, k), 4.8, mel(4.9, 4.6, k)], [1.9, 4.5, 0.1], mel(22, 21, k), 0.5, 0.45), 0.4);
  }),
  P("s03p7", t("place de pierre, jour gris, la statue au-dessus de la foule", "Théo (pyjama bleu rayé) parmi les voisins", "il serre les bras contre lui, le regard effrayé levé vers la statue : « comme si elle imitait quelqu'un »", "gros plan du visage de face, poussée lente", "jour gris", "vignette", "murmures, nappe grave"), 2, 23, (c) => {
    const k = lisse(c.p);
    return etat(c, "place", viser(rel(c, "theoPlace", [mel(0.5, 0.2, k), 2.5, mel(4.4, 3.8, k)]), rel(c, "theoPlace", [0, 2.35, 0]), mel(34, 31, k), 0.5, 0.4), 0.5);
  }),

  // ======================= SCÈNE 4 — « La nuit suivante, j'ai fait craquer mon poignet. À l'aube, la statue avait levé le bras. Les voisins pleuraient : « Ne faites plus rien craquer. Elle apprend. » »
  P("s04p1", t("chambre de Théo, nuit, lampe ambre", "Théo assis dans son lit", "il redresse le buste, décidé à recommencer", "plan moyen depuis le pied du lit, poussée", "ambre de la lampe, bleu de la lune", "vignette", "silence, nappe"), 3, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, "chambre", viser(mel3(ch(-0.5, 4.8, 5.4), ch(-2.6, 4.0, 3.8), k), ch(-7.3, 2.3, 0.3), mel(50, 42, k), 0.5, 0.42), 0.45);
  }),
  P("s04p2", t("chambre de Théo, nuit", "Théo assis dans son lit, main droite levée devant lui", "il plie son poignet : craquement, fissure lumineuse, secousse", "plan rapproché de côté, léger recul au craquement", "ambre sur le visage et la main", "fissure blanche sur l'écran, flash sec, secousse de caméra", "craquement sec d'articulation"), 3, 3, (c) => {
    const k = lisse(c.p);
    return etat(c, "chambre", viser(ch(mel(-4.4, -4.8, k), 3.05, mel(3.4, 3.1, k)), ch(-6.6, 2.65, 0.6), mel(38, 34, k), 0.5, 0.42), 0.4);
  }),
  P("s04p3", t("la place à l'aube : ciel pâle, lueur rosée, la statue immobile, brume", "la statue de pierre, bras le long du corps", "calme avant le choc, premières lueurs", "plan large de face, très léger travelling avant", "aube bleu pâle, lampadaires encore ambre", "brume, vignette", "cloche lointaine, vent"), 3, 8, (c) => {
    const k = lisse(c.p);
    return etat(c, "place", viser(mel3([0, 4.0, 38], [0, 3.6, 33], k), [0, 8.0, 0], 54, 0.5, 0.42), 0.35);
  }),
  P("s04p4", t("la place à l'aube, la statue de pierre immense en contre-plongée", "la statue : le bras se lève par à-coups", "épaule, coude, poignet craquent l'un après l'autre : le bras de pierre se lève vers le ciel", "contre-plongée depuis le pied du socle, remontée lente et secousses", "aube pâle, lumière froide par en dessous", "fissures blanches aux articulations, poussière de pierre, flashs secs, secousses", "grondements de pierre, craquements lourds"), 3, 12, (c) => {
    const k = lisse(c.p);
    return etat(c, "place", viser(mel3([1.0, 1.7, 18], [0.5, 1.6, 15.5], k), [mel(0.8, 1.2, k), mel(8.3, 10.8, lisse(entre(c.p, 0.15, 0.9))), 0], mel(66, 70, k), 0.5, 0.42), 0.45);
  }),
  P("s04p5", t("place à l'aube, voisins en robe de chambre au pied du socle", "une voisine en robe de chambre rose et bonnet crème, rue du bourg derrière elle", "elle pleure, les mains près du visage, les yeux sur le bras levé", "plan moyen de face, poussée lente", "aube bleu pâle", "vignette", "sanglots étouffés"), 3, 16, (c) => {
    const k = lisse(c.p);
    return etat(c, "place", viser(mel3([1.6, 3.0, 6.4], [1.8, 2.8, 7.6], k), [1.4, 2.5, 11.4], mel(52, 44, k), 0.5, 0.42), 0.4);
  }),
  P("s04p6", t("place à l'aube", "voisine en larmes (robe rose, bonnet crème)", "elle supplie : « Ne faites plus rien craquer »", "gros plan du visage, poussée", "aube pâle", "vignette", "voix tremblante, sanglots"), 3, 21, (c) => {
    const k = lisse(c.p);
    return etat(c, "place", viser(rel(c, "v5", [mel(0.5, 0.1, k), 2.5, mel(3.4, 2.8, k)]), rel(c, "v5", [0, 2.35, 0]), mel(38, 34, k), 0.5, 0.4), 0.5);
  }),
  P("s04p7", t("la statue de pierre, bras levé, à l'aube sur son socle", "la statue, bras dressé vers le ciel", "« Elle apprend. » : la silhouette levée domine la place", "contre-plongée spectaculaire, remontée lente", "aube pâle, contre-jour", "flash léger, vignette", "grondement, coup de cloche"), 3, 26, (c) => {
    const k = lisse(c.p);
    return etat(c, "place", viser(mel3([5.5, 1.4, 18], [3.2, 1.8, 15.5], k), [1.0, mel(10.0, 11.4, k), 0], mel(68, 62, k), 0.5, 0.42), 0.45);
  }),

  // ======================= SCÈNE 5 — « Alors je suis resté immobile, sans un bruit. Mais ce soir-là, dans le silence, j'ai entendu un craquement sec, un cou qu'on tord. Il ne venait pas de moi. »
  P("s05p1", t("chambre de Théo, nuit, lampe ambre allumée", "Théo allongé sous la couverture, immobile", "il ne bouge pas, les mains crispées sur le drap", "plan large depuis le pied du lit, poussée très lente", "ambre doux, bleu de la lune", "vignette", "silence habité"), 4, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, "chambre", viser(mel3(ch(-0.5, 4.6, 6.6), ch(-1.7, 4.1, 5.2), k), ch(-5.5, 2.1, 0), mel(54, 46, k), 0.5, 0.42), 0.5);
  }),
  P("s05p2", t("chambre, oreiller", "Théo, visage tendu", "il retient son souffle : « sans un bruit »", "gros plan du visage vu du pied du lit", "ambre qui faiblit", "vignette", "silence, souffle retenu"), 4, 5, (c) => {
    const k = lisse(c.p);
    return etat(c, "chambre", viser(mel3(ch(-3.2, 3.5, 0.3), ch(-4.4, 3.1, 0.2), k), TETE_COUCHE, mel(38, 32, k), 0.5, 0.4), 0.55);
  }),
  P("s05p3", t("la lampe de chevet qui s'éteint, la fenêtre et la lune", "—", "la lumière baisse : la chambre bascule dans le bleu", "plan large sur la lampe et la fenêtre, panoramique lent", "ambre qui meurt, lune qui monte", "vignette", "nappe de tension qui s'ouvre"), 4, 8, (c) => {
    const k = lisse(c.p);
    return etat(c, "chambre", viser(mel3(ch(-2.6, 3.8, 3.0), ch(-4.4, 3.6, 2.4), k), mel3(ch(-6.4, 2.8, -3.2), ch(-8.0, 2.8, -3.3), k), 54, 0.5, 0.42), 0.5);
  }),
  P("s05p4", t("chambre presque noire, clair de lune", "Théo, yeux grands ouverts", "il écoute : « dans le silence »", "gros plan de l'oreille et du visage, poussée très lente", "bleu glacé, lueur ambre mourante", "vignette forte", "silence net, battement lent"), 4, 13, (c) => {
    const k = lisse(c.p);
    return etat(c, "chambre", viser(mel3(ch(-3.9, 3.2, 0.5), ch(-5.0, 2.9, 0.3), k), TETE_COUCHE, mel(36, 30, k), 0.5, 0.4), 0.6);
  }),
  P("s05p5", t("chambre noire, lune", "Théo, visage blanc", "il guette : « j'ai entendu un craquement »", "gros plan du visage vu du pied du lit, poussée", "bleu lunaire", "vignette forte", "silence total"), 4, 14, (c) => {
    const k = lisse(c.p);
    return etat(c, "chambre", viser(mel3(ch(-3.5, 3.0, 0.3), ch(-4.6, 2.8, 0.3), k), TETE_COUCHE, mel(34, 30, k), 0.5, 0.4), 0.62);
  }),
  P("s05p6", t("plafond de la chambre, nuit", "—", "une fissure lumineuse zigzague sur le plafond : le craquement sec", "plongée vers le plafond depuis le lit, secousse", "bleu lunaire, éclair blanc", "fissure blanche, flash sec, secousse", "craquement sec, grondement"), 4, 18, (c) => {
    const k = lisse(c.p);
    return etat(c, "chambre", viser(ch(mel(-5.5, -4.8, k), 2.6, 0.4), ch(mel(-4.8, -3.8, k), CH_D - 0.2, -0.4), mel(64, 70, k), 0.5, 0.42), 0.5);
  }),
  P("s05p7", t("la place de nuit, la statue sur son socle", "la statue : la tête de pierre pivote, yeux gris-bleu lumineux", "le cou de pierre craque et tourne : « un cou qu'on tord »", "contre-plongée de face, poussée rapide", "clair de lune, lumière froide en dessous", "fissure blanche au cou, flash sec, poussière", "craquement de cou, grondement"), 4, 22, (c) => {
    const k = lisse(c.p);
    return etat(c, "place", viser(mel3([3.0, 5.2, 22], [1.5, 6.8, 16.5], k), [0, 11.2, 0.4], mel(44, 38, k), 0.5, 0.4), 0.5);
  }),
  P("s05p8", t("chambre de nuit, clair de lune", "Théo, visage livide", "il comprend : « il ne venait pas de moi »", "gros plan du visage, poussée lente", "bleu glacé", "vignette forte", "cœur, nappe grave"), 4, 23, (c) => {
    const k = lisse(c.p);
    return etat(c, "chambre", viser(mel3(ch(-3.4, 3.3, 0.2), ch(-4.7, 2.95, 0.15), k), TETE_COUCHE, mel(38, 30, k), 0.5, 0.4), 0.65);
  }),

  // ======================= SCÈNE 6 — « Je me suis retourné. La statue était dans ma chambre. Elle a plié ses doigts un par un, en me regardant. Et toi, tu craques tes doigts, en ce moment ? »
  P("s06p1", t("chambre de nuit : lit, porte fermée au fond, lumière pâle sous la porte", "Théo qui se redresse et tourne la tête vers la porte", "il se retourne lentement ; la porte s'entrouvre", "plan large sur la porte vue du lit, Théo qui se redresse à droite en amorce, travelling avant lent", "bleu lunaire, trait de lumière pâle sous la porte", "vignette forte", "grincement de porte, nappe"), 5, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, "chambre", viser(mel3(ch(-8.5, 3.3, -1.0), ch(-7.6, 3.2, -0.8), k), mel3(ch(3.0, 3.1, 0.2), ch(5.5, 3.3, 0.1), k), mel(78, 66, k), 0.5, 0.42), 0.55);
  }),
  P("s06p2", t("encadrement de la porte, couloir pâle derrière", "la statue de pierre en silhouette (manteau, épaules larges), yeux gris-bleu pâle luminescents", "la porte s'ouvre sur la statue immobile dans l'encadrement", "plan fixe de face, légère poussée", "contre-jour blanc-bleu, yeux lumineux", "vignette, brume du couloir", "grincement, nappe grave"), 5, 4, (c) => {
    const k = lisse(c.p);
    return etat(c, "chambre", viser(mel3(ch(-0.6, 2.7, 0.6), ch(1.6, 2.9, 0.4), k), ch(9.8, 3.1, 0), mel(56, 48, k), 0.5, 0.42), 0.55);
  }),
  P("s06p3", t("chambre de Théo vue du côté ouvert, lit à gauche, porte à droite", "la statue de pierre qui avance, Théo petit dans son lit", "elle entre dans la chambre à pas lourds, la poussière tremble : « dans ma chambre »", "plan large, léger travelling", "contre-jour pâle, ombres longues", "vignette, poussière", "pas lourds de pierre, grondement"), 5, 7, (c) => {
    const k = lisse(c.p);
    return etat(c, "chambre", viser(mel3(ch(2.5, 3.8, 9.8), ch(0.5, 3.6, 9.0), k), plus(pos(c, "statue"), [0, 2.9, 0]), mel(62, 58, k), 0.5, 0.42), 0.5);
  }),
  P("s06p4", t("la main de pierre de la statue, devant sa poitrine, vue de profil", "main de la statue", "les doigts se plient un par un : cinq craquements, cinq fissures lumineuses", "gros plan de la main de profil, léger travelling", "contre-jour, reflet bleu sur la pierre", "fissures blanches, flashs secs, secousses", "craquements de pierre en série"), 5, 13, (c) => {
    const k = lisse(c.p);
    return etat(c, "chambre", viser(STATUE_CH(c, [mel(6.6, 6.0, k), 5.5, mel(3.6, 3.2, k)]), STATUE_CH(c, [2.3, 4.9, 3.4]), mel(34, 31, k), 0.5, 0.42), 0.45);
  }),
  P("s06p5", t("chambre, face à la statue", "visage de pierre sévère, yeux gris-bleu pâle luminescents", "elle regarde Théo en pliant ses doigts : « en me regardant »", "gros plan du visage, légère contre-plongée, poussée lente", "yeux lumineux, bleu glacé", "vignette", "grondement, respiration"), 5, 18, (c) => {
    const k = lisse(c.p);
    return etat(c, "chambre", viser(STATUE_CH(c, [mel(1.0, 0.5, k), 7.3, mel(7.2, 7.6, k)]), STATUE_CH(c, [0, 7.85, 0]), mel(38, 36, k), 0.5, 0.4), 0.55);
  }),
  P("s06p6", t("chambre, au pied du lit, fenêtre au fond", "la statue penchée sur le lit, Théo assis qui n'ose plus bouger", "elle fond sur lui : « Et toi, tu craques… »", "plan large depuis le côté nord du lit, poussée lente", "bleu glacé, yeux lumineux", "vignette forte", "pas lourds, craquement de cou"), 5, 21, (c) => {
    const k = lisse(c.p);
    return etat(c, "chambre", viser(mel3(ch(-3.0, 4.4, -4.9), ch(-4.4, 4.2, -4.4), k), ch(-6.8, 3.4, 1.0), mel(54, 47, k), 0.5, 0.42), 0.55);
  }),
  P("s06p7", t("lit de Théo, la main de pierre à quelques centimètres de son visage", "la statue penchée (visage de pierre, yeux lumineux), sa main tendue ; Théo yeux grands ouverts", "ses doigts se plient lentement au-dessus de Théo ; dernière image", "plan rapproché depuis le nord du lit, poussée très lente jusqu'au noir", "yeux lumineux gris-bleu, bleu glacé", "fondu au noir final", "nappe grave, silence"), 5, 25, (c) => {
    const d = D(c);
    const k = lisse(c.p);
    return etat(c, "chambre", viser(mel3(ch(-2.4, 5.0, -4.2), ch(-3.8, 4.5, -3.4), k), ch(-7.0, mel(3.6, 3.3, k), 0.8), mel(52, 44, k), 0.5, 0.42), 0.6, { fx: { vignette: 0.6, noir: NOIR(c, d) } });
  }),
];
void pos;
void E_STATUE_CH;
void E_STATUE_PLACE;
void SOCLE;
