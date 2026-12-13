/**
 * Plans du lieu « epoques » (module SANS React) — scène 0 (introduction), 7 plans dans le grand stade de nuit.
 * Les plans s01p5 et s01p6 (la rue, le petit garçon, l'ombre plus courte) sont dessinés par le lieu « rosario » (voir rosario/plans.ts).
 */
import type { CtxGen } from "../../../../types";
import type { EtatConte } from "../../../lib";
import { PL, fondu, type PlanLongue } from "../../../longue/contrat";
import { lisse, mel, mel3, viser, type Cam, type V3 } from "../../../cam";
import { LM_FIN, VALISE, ballon, pisteLm } from "./histoire";
import { surPiste } from "./pure";

const TT = (decor: string, persos: string, action: string, camera: string, lumiere: string, effets: string, son: string) =>
  `Décor : ${decor} | Personnages : ${persos} | Action/expressions : ${action} | Caméra : ${camera} | Lumière : ${lumiere} | Effets : ${effets} | Son : ${son}`;

type Brume = "nuit" | "plein" | "froid" | "or";
const BRUME: Record<Brume, [string, number, number]> = {
  nuit: ["#070B1A", 45, 210],
  plein: ["#0C1224", 80, 300],
  froid: ["#1C2434", 40, 260],
  or: ["#3A2A26", 55, 240],
};
type Opt = { vignette?: number; entree?: number; sortie?: number; flash?: [string, number]; teinte?: [string, number]; brume?: Brume };
function E(c: CtxGen, cam: Cam, o: Opt = {}): EtatConte {
  const noir = fondu(c, o.entree ?? 0, o.sortie ?? 0);
  const fx: NonNullable<EtatConte["fx"]> = { vignette: o.vignette ?? 0.42, teinte: o.teinte ?? ["#3A5FB0", 0.1] };
  if (noir > 0.001) fx.noir = noir;
  if (o.flash && o.flash[1] > 0.005) fx.flash = o.flash;
  return { cam, brouillard: BRUME[o.brume ?? "nuit"], fx, ambiance: o.brume === "or" ? "or" : undefined };
}
const ev = (c: CtxGen) => (c.data as { ev: Record<string, number> }).ev;
const bal = (c: CtxGen): V3 => ballon(c.T, ev(c))?.p ?? [0, 0.34, 0];

export const PLANS: PlanLongue[] = [
  PL("epoques", "s00pA01", TT("grand stade de football générique, la nuit, vide et sombre : pelouse rayée, lignes blanches, tribunes bleu nuit désertes, quatre mâts d'éclairage, brume ; au nord, un long socle noir portant huit sphères dorées génériques", "aucun", "un ballon seul roule au centre de la pelouse ; « huit Ballons d'Or » : les huit sphères s'allument une à une, puis un grand « 8 » doré apparaît au-dessus du socle", "grue descendante depuis le haut des tribunes sud jusqu'au ras de la pelouse, qui accompagne le ballon", "nuit bleue, faisceaux blancs qui balaient la brume, poursuite chaude sur le ballon, or des sphères", "faisceaux volumétriques, poussière lumineuse, halos dorés", "stade vide qui résonne, ballon qui roule, huit carillons"), 0, 0, (c) => {
    const k = lisse(c.p);
    const b = bal(c);
    return E(c, viser(mel3([-6, 24, 40], [-4.0, 2.7, 6.5], k), [mel(-2, b[0] * 0.4, k), mel(3, 2.9, k), mel(-4, -8, k)], mel(50, 44, k), 0.5, mel(0.5, 0.42, k)), { entree: 0.9, vignette: 0.48 });
  }),
  PL("epoques", "s00pA02", TT("le même stade sombre : au sud du rond central, quatre socles portant quatre coupes dorées génériques ; derrière, une grande coupe stylisée générique monte du sol dans un faisceau", "aucun", "« quatre Ligues des champions » : les quatre coupes s'allument une à une et un « 4 » doré apparaît ; « il a soulevé la Coupe du monde » : la grande coupe dorée (forme générique, jamais la vraie) s'élève du sol ; le ballon roule le long de la rangée", "travelling latéral au ras des socles, en légère contre-plongée, à la vitesse du ballon", "nuit bleue, chaque coupe s'allume en or avec un faisceau vertical", "halos dorés, faisceaux, poussière", "quatre carillons, souffle grave qui monte avec la grande coupe"), 0, 12, (c) => {
    const k = lisse(c.p);
    const x = mel(-15, -0.5, k);
    return E(c, viser([x, mel(1.8, 3.0, k), -3.0], [x * 0.6 + mel(4.5, 0.5, k), mel(3.4, 5.2, k), 14], mel(48, 54, k), 0.5, 0.46));
  }),
  PL("epoques", "s00pA03", TT("le stade sombre, devant le but est : poteaux blancs, filet en quadrillage", "aucun", "« quatre-vingt-onze buts en une seule année » : le ballon part en lucarne et gonfle le filet, puis une pluie de ballons dorés translucides s'engouffre dans le but ; un grand « 91 » lumineux s'allume au-dessus de la cage", "plan à hauteur de pelouse derrière la trajectoire, puis recul en grue qui élargit sur le but et le « 91 »", "nuit bleue, flambée dorée dans le but", "ballons dorés en traînées, halo, éclat au « 91 »", "frappe, filet, cascade de filets, scintillement"), 0, 26, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([19, 2.0, 11], [13, 7.2, 19], k), mel3([40, 2.8, 0], [40, 6.4, 0], k), mel(40, 48, k), 0.5, 0.5));
  }),
  PL("epoques", "s00pA04", TT("le stade : les projecteurs s'allument d'un coup, tribunes pleines de silhouettes en blocs, flashs, trophées dorés au bord du chemin ; au sud, la bouche du tunnel baignée d'une lumière chaude", "aucun (foule de silhouettes génériques)", "« mais avant les stades pleins et les trophées dorés » : le ballon quitte le rond central, roule entre les coupes dorées et file vers le tunnel, d'où vient une lumière chaude", "caméra au ras du sol derrière le ballon, travelling avant qui le suit jusque dans le tunnel", "projecteurs blancs éclatants, puis lumière chaude du tunnel qui envahit l'image", "flashs dans les tribunes, éclat chaud en sortie", "clameur qui gonfle puis s'étouffe, ballon qui roule, souffle de passage"), 0, 39, (c) => {
    const b = bal(c);
    const k = lisse(c.p);
    const fin = Math.max(0, (c.t - (c.d - 0.55)) / 0.55);
    return E(c, viser([b[0] + mel(2.6, 0.6, k), mel(2.6, 1.5, k), b[2] - mel(9, 6, k)], [b[0] * 0.5, mel(2.8, 2.4, k), b[2] + 14], mel(52, 46, k), 0.5, 0.5), { brume: "plein", vignette: 0.36, teinte: ["#F0C070", 0.06 + 0.1 * k], flash: ["#FFE6B0", Math.min(1, fin) * 0.9] });
  }),
  PL("epoques", "s00pA07", TT("le stade sombre ; au fond, la bouche du tunnel des joueurs inondée de lumière chaude", "la silhouette adulte de Lionel Messi (maillot bleu ciel uni, short blanc, bandeau blanc), petite, à contre-jour", "« Son nom : Lionel Messi » : la silhouette apparaît dans la lumière du tunnel, le ballon au pied, puis s'avance lentement sur la pelouse en le poussant", "plan bas sur la pelouse, longue focale, lente poussée vers le tunnel", "contre-jour doré du tunnel, nuit bleue tout autour, faisceaux qui balaient", "rayon de lumière, poussière, brume", "souffle grave, pas sur l'herbe, ballon poussé"), 0, 79, (c) => {
    const k = lisse(c.p);
    const lm = surPiste(pisteLm(ev(c)), c.T).p;
    return E(c, viser(mel3([3.6, 1.6, 1.0], [3.0, 2.3, 4.0], k), [lm[0] * 0.5, 2.6, mel(30, lm[2], 0.7)], mel(30, 34, k), 0.5, 0.52), { vignette: 0.52 });
  }),
  PL("epoques", "s00pA08", TT("le stade vide sous un ciel froid : une valise brune seule sur la pelouse dans un faisceau, le ballon à côté ; au nord, la tour de l'horloge", "aucun", "« un départ très loin de chez soi » : un avion en blocs traverse le ciel au-dessus du stade ; « de finales perdues » : la pluie tombe, tout devient gris ; « de patience » : les aiguilles de la grande horloge tournent à toute vitesse", "plan bas derrière la valise puis lente contre-plongée qui monte vers le ciel et l'horloge", "bleu froid, puis gris de pluie, cadran éclairé", "traînée de l'avion, rideau de pluie", "avion lointain, pluie, tic-tac qui s'accélère"), 0, 93, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([7.5, 2.4, 15.5], [5.5, 8.5, 25], k), mel3([VALISE[0] + 0.5, 2.6, VALISE[2]], [-0.5, 9, -30], Math.pow(k, 1.1)), mel(44, 54, k), 0.5, 0.44), { brume: "froid", teinte: ["#6A7A9A", 0.12], vignette: 0.5 });
  }),
  PL("epoques", "s00pA09", TT("le stade s'embrase d'une lumière dorée, la pluie cesse ; le ballon seul sur le point central", "la silhouette adulte (maillot bleu ciel, bandeau blanc), de dos, qui lève la tête vers la lumière", "« et d'un rêve qui a mis des années à se réaliser » : particules dorées qui montent ; « Voici l'histoire du garçon de Rosario » : la caméra plonge vers le ballon qui rayonne jusqu'à ce que la lumière chaude envahisse l'image", "grand plan large en grue qui descend en spirale, puis plongée accélérée jusqu'au ballon", "or chaud des projecteurs, halo jaune du ballon", "particules dorées, fondu jaune chaud qui envahit l'écran", "nappe chaude, souffle qui monte, battement grave"), 0, 108, (c) => {
    const e = ev(c);
    const tp = Math.max(0, (c.T - e.ep_voici) / (e.ep_fin - 0.6 - e.ep_voici));
    const k1 = lisse(Math.min(1, c.t / Math.max(0.1, e.ep_voici - (c.T - c.t))));
    const k2 = Math.pow(lisse(Math.min(1, tp)), 1.7);
    const a: V3 = mel3([24, 15, 28], [11, 5.0, 12], k1);
    const p: V3 = mel3(a, [0.75, 0.62, 1.0], k2);
    const look: V3 = mel3(mel3([LM_FIN[0] * 0.5, 3.6, -3], [0, 1.6, -2], k1), [0, 0.34, 0], k2);
    const jaune = Math.max(0, Math.min(1, (c.T - (e.ep_fin - 2.7)) / 2.55));
    return E(c, viser(p, look, mel(50, 34, k2), 0.5, 0.5), { brume: "or", teinte: ["#F0B050", 0.14], vignette: 0.45, flash: ["#F7C65A", jaune * 0.98] });
  }),
];
