/**
 * Plans du lieu « legende » (module SANS React) — scène 0 (introduction), 9 plans dans le grand stade de nuit.
 * Les plans s00pA06 (l'océan à l'aube, l'île, l'enfant qui jongle) et s00pA08 (la valise sur le quai) sont dessinés par le lieu « madere ».
 */
import type { CtxGen } from "../../../../types";
import type { EtatConte } from "../../../lib";
import { PL, fondu, type PlanLongue } from "../../../longue/contrat";
import { lisse, mel, mel3, viser, type Cam, type V3 } from "../../../cam";
import { BANC, ballon } from "./histoire";
import { surPiste } from "./pure";
import { pisteCr } from "./histoire";

const TT = (decor: string, persos: string, action: string, camera: string, lumiere: string, effets: string, son: string) =>
  `Décor : ${decor} | Personnages : ${persos} | Action/expressions : ${action} | Caméra : ${camera} | Lumière : ${lumiere} | Effets : ${effets} | Son : ${son}`;

type Brume = "nuit" | "froid" | "or";
const BRUME: Record<Brume, [string, number, number]> = {
  nuit: ["#080A18", 45, 210],
  froid: ["#1C2434", 40, 240],
  or: ["#3A2A26", 55, 240],
};
type Opt = { vignette?: number; entree?: number; sortie?: number; flash?: [string, number]; teinte?: [string, number]; brume?: Brume };
function E(c: CtxGen, cam: Cam, o: Opt = {}): EtatConte {
  const noir = fondu(c, o.entree ?? 0, o.sortie ?? 0);
  const fx: NonNullable<EtatConte["fx"]> = { vignette: o.vignette ?? 0.42, teinte: o.teinte ?? ["#7A2A3A", 0.08] };
  if (noir > 0.001) fx.noir = noir;
  if (o.flash && o.flash[1] > 0.005) fx.flash = o.flash;
  return { cam, brouillard: BRUME[o.brume ?? "nuit"], fx, ambiance: o.brume === "or" ? "or" : undefined };
}
const ev = (c: CtxGen) => (c.data as { ev: Record<string, number> }).ev;
const bal = (c: CtxGen): V3 => ballon(c.T, ev(c))?.p ?? [0, 0.34, 0];
const L = "legende";

export const PLANS: PlanLongue[] = [
  PL(L, "s00pA01", TT("grand stade de football générique, la nuit, vide et sombre : pelouse rayée, lignes blanches, tribunes rouge sombre et vert sombre désertes, quatre mâts éteints, brume ; au nord, un long socle noir portant cinq sphères dorées génériques", "aucun", "un ballon seul roule sur la pelouse ; « cinq Ballons d'Or » : les cinq sphères s'allument une à une, puis un grand « 5 » doré apparaît au-dessus du socle", "grue descendante depuis le haut de la tribune sud jusqu'au ras de la pelouse, qui accompagne le ballon", "nuit bleue, faisceaux blancs qui balaient la brume, poursuite chaude sur le ballon, or des sphères", "faisceaux volumétriques, poussière lumineuse, halos dorés", "stade vide qui résonne, ballon qui roule, cinq carillons"), 0, 0, (c) => {
    const k = lisse(c.p);
    const b = bal(c);
    return E(c, viser(mel3([-5, 21, 36], [-3.4, 3.4, 5.2], k), [mel(-3, b[0] * 0.4, k), mel(2.5, 3.2, k), mel(-4, -10.5, k)], mel(50, 44, k), 0.5, mel(0.5, 0.46, k)), { entree: 0.35, vignette: 0.5 });
  }),
  PL(L, "s00pA02", TT("le même stade sombre : au sud du rond central, cinq socles portant cinq coupes dorées génériques à deux anses ; derrière, la bouche du tunnel baignée de lumière chaude", "aucun", "« le premier joueur à gagner cinq fois la Ligue des champions » : le ballon roule le long de la rangée, les cinq coupes s'allument une à une et un « 5 » doré apparaît", "travelling latéral au ras des socles, en légère contre-plongée, à la vitesse du ballon", "nuit bleue, chaque coupe s'allume en or avec un faisceau vertical", "halos dorés, faisceaux, poussière", "cinq carillons, ballon qui roule"), 0, 6, (c) => {
    const k = lisse(c.p);
    const x = mel(-14, 3, k);
    return E(c, viser([x, mel(1.9, 2.8, k), 3.6], [x * 0.5 + mel(3.5, 1, k), mel(3.4, 5.4, k), 16], mel(48, 54, k), 0.5, 0.46));
  }),
  PL(L, "s00pA03", TT("le rond central du stade sombre : sur un socle, une coupe dorée générique ; derrière, les gradins rouge sombre et vert sombre", "aucun", "« il a mené le Portugal, comme capitaine » : un brassard blanc uni descend lentement du ciel et se pose autour de la coupe ; « son tout premier grand trophée » : la coupe s'allume en or", "lent arc de caméra autour de la coupe, à hauteur d'homme", "nuit bleue, faisceau doré sur la coupe, lueur blanche du brassard", "halo du brassard, faisceau, poussière", "souffle qui descend, carillon grave quand la coupe s'allume"), 0, 20, (c) => {
    const k = lisse(c.p);
    const a = mel(0.75, -0.25, k);
    const r = mel(11, 8.6, k);
    return E(c, viser([Math.sin(a) * r, mel(3.0, 4.6, k), Math.cos(a) * r], [0, mel(4.6, 4.0, k), 0], 40, 0.5, 0.44), { vignette: 0.48 });
  }),
  PL(L, "s00pA04", TT("le stade sombre vu depuis la pelouse sud : au-dessus de la moitié nord, six globes de lumière en arc", "aucun", "« le premier joueur à marquer dans six Coupes du monde différentes » : les six globes s'allument l'un après l'autre et projettent chacun un faisceau doré sur la pelouse ; un grand « 6 » doré apparaît", "contre-plongée qui s'élève lentement en avançant vers le nord", "nuit bleue, six faisceaux dorés", "halos, faisceaux volumétriques, poussière", "six carillons qui montent"), 0, 33, (c) => {
    const k = lisse(c.p);
    return E(c, viser([mel(-9, 5, k), mel(2.4, 4.2, k), mel(25, 19, k)], [mel(-2, 1, k), mel(8.5, 10, k), -9], mel(56, 52, k), 0.5, 0.5));
  }),
  PL(L, "s00pA05", TT("le stade sombre, tous les trophées génériques allumés ; au-dessus, la nuit étoilée", "aucun", "« mais avant les stades immenses et les trophées » : le ballon s'élève lentement du rond central, lumineux, survole la tribune sud et s'enfuit dans la nuit", "caméra au ras de la pelouse qui suit le ballon et bascule vers le ciel", "nuit, or des trophées, traînée dorée du ballon", "traînée lumineuse, étoiles, éclat en fin de plan", "souffle qui monte, scintillement"), 0, 48, (c) => {
    const k = lisse(c.p);
    const b = bal(c);
    const fin = Math.max(0, (c.t - (c.d - 0.45)) / 0.45);
    return E(c, viser([mel(3.5, 4.5, k), mel(1.6, 6.5, k), mel(-9, -6, k)], [mel(2.5, b[0], 0.6), mel(3.5, b[1], 0.85), mel(6, b[2], 0.7)], mel(52, 58, k), 0.5, 0.5), { vignette: 0.45, flash: ["#FFE3B0", fin * 0.85] });
  }),
  PL(L, "s00pA07", TT("le stade sombre ; au fond, la bouche du tunnel des joueurs inondée de lumière chaude", "la silhouette adulte de Cristiano Ronaldo (maillot rouge sombre uni, short vert sombre, brassard blanc), grande et athlétique, à contre-jour, de face", "« Son nom : Cristiano Ronaldo » : la silhouette apparaît dans la lumière du tunnel, le ballon au pied, puis s'avance lentement sur la pelouse", "plan bas sur la pelouse, longue focale, lente poussée vers le tunnel", "contre-jour doré du tunnel, nuit bleue tout autour, faisceaux qui balaient", "rayon de lumière, poussière, brume", "souffle grave, pas sur l'herbe, ballon poussé"), 0, 73, (c) => {
    const k = lisse(c.p);
    const s = surPiste(pisteCr(ev(c)), c.T).p;
    return E(c, viser(mel3([3.4, 1.6, 15.5], [2.8, 2.1, 19.5], k), [s[0] * 0.5, 2.5, mel(36, s[2], 0.7)], mel(30, 34, k), 0.5, 0.5), { vignette: 0.52 });
  }),
  PL(L, "s00pA09", TT("le stade vide sous la pluie, la nuit : un projecteur de travail éclaire le coin de la surface et le banc de touche abrité", "la silhouette adulte (maillot rouge sombre uni, short vert sombre)", "« d'un travail sans relâche » : sous la pluie, il frappe, le ballon file au fond du filet ; « de blessures » : il va s'asseoir sur le banc, le genou gauche bandé de blanc, tête basse", "travelling latéral bas qui accompagne la frappe puis glisse vers le banc", "bleu froid et gris de pluie, projecteur blanc", "rideau de pluie, éclaboussures", "pluie, frappe, filet, pas mouillés, souffle"), 0, 96, (c) => {
    const k = lisse(c.p);
    return E(c, viser([mel(-18, -23.5, k), mel(3.0, 2.2, k), mel(-20, -21.5, k)], mel3([-36, 1.6, -15], [BANC[0], 1.6, BANC[2] + 0.4], lisse(Math.min(1, c.p * 1.3))), mel(50, 40, k), 0.5, 0.45), { brume: "froid", teinte: ["#6A7A9A", 0.12], vignette: 0.5 });
  }),
  PL(L, "s00pA10", TT("le stade vide ; la pluie cesse ; dans le ciel, un avion de ligne en blocs passe en clignotant", "aucun (la silhouette reste assise au loin, puis lève la tête)", "« de nouveaux départs » : l'avion traverse le ciel ; « et d'une volonté qui ne s'est jamais arrêtée » : le ballon roule seul sur toute la pelouse, sans jamais s'arrêter, jusqu'au point central", "caméra au ras de la pelouse qui suit le ballon, d'abord tournée vers le ciel et l'avion, puis vers le ballon", "bleu froid qui s'éclaircit, nuit", "traînée de l'avion, gouttes qui brillent sur l'herbe", "avion lointain, ballon qui roule, dernières gouttes"), 0, 102, (c) => {
    const k = lisse(c.p);
    const b = bal(c);
    const ciel = 1 - lisse(Math.min(1, c.p * 1.6));
    return E(c, viser([b[0] - 5.2, mel(1.4, 1.0, k), b[2] - 2.4], [b[0] + 12, mel(9, 1.4, 1 - ciel), b[2] - mel(6, 0, 1 - ciel)], mel(52, 46, k), 0.5, 0.5), { brume: "froid", teinte: ["#6A7A9A", 0.1 * ciel], vignette: 0.45 });
  }),
  PL(L, "s00pA11", TT("le stade s'embrase d'une lumière dorée : tous les trophées génériques se rallument autour du point central où le ballon s'est arrêté", "aucun", "« Voici sa vie, racontée façon Roblox » : particules dorées qui montent ; la caméra plonge en spirale vers le ballon qui rayonne, jusqu'à ce que la lumière chaude envahisse l'image", "grand plan large en grue qui descend en spirale, puis plongée accélérée jusqu'au ballon", "or chaud, halo jaune du ballon", "particules dorées, fondu jaune chaud qui envahit l'écran", "nappe chaude, souffle qui monte, battement grave"), 0, 113, (c) => {
    const e = ev(c);
    const k = lisse(c.p);
    const kk = Math.pow(lisse(Math.min(1, c.t / Math.max(0.5, c.d - 0.6))), 1.6);
    const a = mel(0.9, 2.4, k);
    const r = mel(26, 1.3, kk);
    const p: V3 = [Math.sin(a) * r, mel(14, 0.75, kk), Math.cos(a) * r];
    const jaune = Math.max(0, Math.min(1, (c.T - (e.lg_fin - 2.7)) / 2.55));
    return E(c, viser(p, [0, mel(2.0, 0.34, kk), 0], mel(50, 34, kk), 0.5, 0.5), { brume: "or", teinte: ["#F0B050", 0.14], vignette: 0.45, flash: ["#F7C65A", jaune * 0.98] });
  }),
];
