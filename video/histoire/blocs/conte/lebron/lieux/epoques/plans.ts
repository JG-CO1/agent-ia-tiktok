/**
 * Plans du lieu « epoques » (module SANS React) — scène 0 (introduction), mots 0 à 104, 14 plans.
 * Accroche : gymnase immense et sombre, balle cubique seule dans un faisceau ; quatre coupes puis quatre trophées qui s'allument ;
 * la ligne lumineuse du record qui monte ; rembobinage à travers les époques (terrain olympique → grande arène → gymnase de lycée)
 * jusqu'au terrain de quartier où un enfant dribble seul ; la silhouette adulte en contre-jour dans la grande porte ; difficultés,
 * attentes, échecs, retours ; la silhouette s'éloigne en laissant la balle ; zoom dans la balle (fondu orange).
 */
import type { CtxGen } from "../../../../types";
import type { EtatConte } from "../../../lib";
import { PL, fondu, type PlanLongue } from "../../../longue/contrat";
import { lisse, mel, mel3, pos, viser, type Cam, type V3 } from "../../../cam";
import { A, L, O, POS_BALLE_FIN, Q, Q_ENFANT, Q_TROTTOIR, Z_LIGNE, balles, decorDe, teteLigne, yLigne, type Decor } from "./histoire";
import { R_CUBE, rebondir } from "./outils";

const TT = (decor: string, persos: string, action: string, camera: string, lumiere: string, effets: string, son: string) =>
  `Décor : ${decor} | Personnages : ${persos} | Action/expressions : ${action} | Caméra : ${camera} | Lumière : ${lumiere} | Effets : ${effets} | Son : ${son}`;

const BRUME: Record<Decor, [string, number, number]> = {
  G: ["#04060E", 34, 125],
  Q: ["#060B1C", 40, 230],
  A: ["#080B16", 70, 210],
  L: ["#120C08", 45, 150],
  O: ["#DDE4EE", 90, 280],
};
type Opt = { vignette?: number; entree?: number; sortie?: number; flash?: [string, number]; teinte?: [string, number] };
function E(c: CtxGen, cam: Cam, o: Opt = {}): EtatConte {
  const d = decorDe(cam.pos[0]);
  const noir = fondu(c, o.entree ?? 0, o.sortie ?? 0);
  const fx: NonNullable<EtatConte["fx"]> = { vignette: o.vignette ?? 0.42, teinte: o.teinte ?? ["#3A5FB0", 0.1] };
  if (noir > 0.001) fx.noir = noir;
  if (o.flash && o.flash[1] > 0.005) fx.flash = o.flash;
  return { cam, brouillard: BRUME[d], fx };
}
/** éclat qui retombe en `d` secondes depuis le début du plan */
const eclat = (c: CtxGen, col: string, a = 0.5, d = 0.3): [string, number] => [col, Math.max(0, 1 - c.t / d) * a];
const ev = (c: CtxGen) => (c.data as { ev: Record<string, number> }).ev;
const B = (c: CtxGen) => balles(ev(c));
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

export const PLANS: PlanLongue[] = [
  PL("epoques", "s01p1", TT("gymnase immense plongé dans le noir : parquet, murs de briques bleu nuit, hautes fenêtres d'où tombent des rais de lune, un seul projecteur suspendu au centre", "aucun", "une balle cubique orange tombe du noir dans le faisceau et rebondit seule sur le parquet, vers la caméra", "grue descendante depuis les hauteurs du gymnase jusqu'au ras du parquet, qui suit la balle", "bleu nuit, cône de lumière chaude au centre, rais de lune bleus", "poussière dorée dans le faisceau, brume", "salle vide qui résonne, rebonds sonores sur le parquet"), 0, 0, (c) => {
    const k = lisse(c.p);
    const b = rebondir(c.T, B(c).ouverture).p;
    return E(c, viser(mel3([-2, 15, 24], [3.4, 1.05, 7.2], k), [b[0], mel(2.0, b[1] * 0.5 + 0.55, k), b[2]], mel(52, 36, k), 0.5, 0.5), { entree: 0.8, vignette: 0.5 });
  }),
  PL("epoques", "s01p2", TT("le même gymnase sombre : quatre socles alignés au nord du rond central", "aucun", "quatre coupes dorées génériques s'allument une à une pendant que la balle cubique rebondit le long de la rangée", "travelling latéral rapide en contre-plongée, au ras des socles, à la vitesse de la balle", "nuit bleue, chaque coupe s'allume en or avec un faisceau vertical", "halos dorés, faisceaux, poussière", "quatre carillons, rebonds"), 0, 12, (c) => {
    const k = lisse(c.p);
    const x = mel(-15.5, 2.5, k);
    return E(c, viser([x, mel(1.5, 2.3, k), 3.2], [x + 5.5, 3.2, -7], 46, 0.5, 0.48), { flash: eclat(c, "#FFE2A0", 0.25) });
  }),
  PL("epoques", "s01p3", TT("le même gymnase sombre : quatre socles alignés au sud du rond central, gradins repliés au fond", "aucun", "quatre trophées de meilleur joueur (colonne surmontée d'une balle dorée, sans inscription) s'allument un à un, la balle repasse en sens inverse", "travelling latéral inverse, légèrement plongeant, qui longe les trophées", "bleu nuit, or des trophées", "halos dorés, faisceaux", "quatre carillons plus aigus, rebonds"), 0, 18, (c) => {
    const k = lisse(c.p);
    const x = mel(15, -3, k);
    return E(c, viser([x, mel(3.6, 2.4, k), -3.4], [x - 5.5, 3.0, 7], 46, 0.5, 0.46));
  }),
  PL("epoques", "s01p4", TT("le gymnase sombre devient un graphique : quadrillage pâle suspendu devant le mur nord, une ligne de marque en pointillés tout en haut", "aucun", "un record : une ligne lumineuse dorée monte par paliers, la balle cubique à sa tête, et franchit la ligne de marque dans un éclat", "grue qui accompagne la tête de la ligne en montant, de la gauche vers le haut à droite", "bleu nuit, ligne or incandescente, coupes encore allumées en contrebas", "éclat doré au franchissement, faisceau vertical", "nappe qui monte, impact sourd et scintillement au franchissement"), 0, 26, (c) => {
    const e = ev(c);
    const xh = teteLigne(c.T, e);
    const yh = yLigne(xh);
    const k = lisse(c.p);
    return E(c, viser([xh - mel(6, 3, k), yh + mel(0.6, 2.2, k), Z_LIGNE + 19], [xh + 2.5, yh + 0.4, Z_LIGNE], mel(46, 50, k), 0.5, 0.5));
  }),
  PL("epoques", "s01p5", TT("terrain olympique : salle blanche et bleue, gradins pleins, grandes bannières unies, aucun symbole", "aucun", "« avant les trophées » : la balle cubique file à l'envers (rembobinage) à travers le terrain", "travelling latéral rapide qui accompagne la balle", "lumière blanche éclatante", "éclat blanc au cut, flashs dans les gradins", "souffle de rembobinage, rebonds"), 0, 39, (c) => {
    const b = add(O, rebondir(c.T, B(c).olympique).p);
    const k = lisse(c.p);
    return E(c, viser([b[0] + mel(3, -1, k), 2.2, 9.5], [b[0] - 1.5, 1.6, 0], 44, 0.5, 0.5), { flash: eclat(c, "#FFFFFF", 0.7, 0.25), teinte: ["#9FB6E8", 0.12], vignette: 0.3 });
  }),
  PL("epoques", "s01p6", TT("grande arène illuminée : cuvette de gradins bleu nuit remplie, anneau doré lumineux, écran cubique sans inscription, couronne de projecteurs", "aucun", "« avant les grandes arènes » : la balle cubique continue de filer à l'envers sur le parquet", "contre-plongée au ras du sol, travelling qui suit la balle devant la foule", "parquet chaud éclatant, projecteurs", "flashs d'appareils photo, éclat au cut", "clameur qui passe, souffle de rembobinage"), 0, 43, (c) => {
    const b = add(A, rebondir(c.T, B(c).arene).p);
    const k = lisse(c.p);
    return E(c, viser([b[0] - mel(5, 2, k), 1.3, -9], [b[0] + 1, 2.6, 0], 48, 0.5, 0.52), { flash: eclat(c, "#FFE2B0", 0.55, 0.22), teinte: ["#3A5FB0", 0.1] });
  }),
  PL("epoques", "s01p7", TT("gymnase de lycée : murs de briques, gradins de bois, bannières unies, huit projecteurs au plafond", "aucun", "« et les projecteurs » : la balle file encore à l'envers, puis les projecteurs s'éteignent un à un jusqu'au noir", "travelling arrière qui suit la balle en montant légèrement", "chaude, puis extinction progressive", "éclat au cut", "clac des projecteurs qui s'éteignent"), 0, 47, (c) => {
    const b = add(L, rebondir(c.T, B(c).lycee).p);
    const k = lisse(c.p);
    return E(c, viser([b[0] + mel(4, 2, k), mel(2.0, 3.6, k), 8.5], [b[0] - 1, 2.2, 0], 46, 0.5, 0.5), { flash: eclat(c, "#FFE8C0", 0.45, 0.22), teinte: ["#B07A3A", 0.08] });
  }),
  PL("epoques", "s01p8", TT("terrain de quartier la nuit : rue mouillée, maisons de bois à porche, poteaux électriques, panier sur un poteau de bois, lampadaire au sodium", "un petit garçon (t-shirt bleu ciel, short rouge brique), seul", "il n'y avait qu'un enfant : il dribble seul sous le panier de rue, dans la flaque de lumière orange", "plan large depuis la rue puis lente poussée vers l'enfant", "bleu nuit, pool de lumière orange du lampadaire", "étoiles, brume, reflets dans les flaques", "dribble sur l'asphalte, bourdonnement du lampadaire, ville lointaine"), 0, 50, (c) => {
    const k = lisse(c.p);
    const en: V3 = [Q[0] + Q_ENFANT[0], 0, Q_ENFANT[2]];
    return E(c, viser(mel3([Q[0] + 10, 7.5, 11], [Q[0] + 3.6, 3.4, 1.2], k), [en[0], mel(3.4, 2.0, k), en[2] - 1.5], mel(46, 36, k), 0.5, 0.46), { teinte: ["#3A5FB0", 0.14], vignette: 0.48 });
  }),
  PL("epoques", "s01p9", TT("le gymnase immense et sombre, la balle posée dans le faisceau au premier plan ; au fond, la grande porte", "la silhouette adulte de LeBron James (maillot et short bordeaux, bandeau blanc) dans l'encadrement de la porte", "« Son nom : LeBron James » : la porte s'ouvre sur une lumière dorée et la silhouette apparaît progressivement, à contre-jour", "plan bas derrière la balle, longue focale, très lente poussée vers la porte", "contre-jour doré de la porte, faisceau chaud sur la balle, reste en bleu nuit", "rayon de lumière horizontal, poussière", "grande porte qui s'ouvre, souffle grave"), 0, 62, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([9.5, 0.8, -0.3], [7.4, 1.0, 0.1], k), [-45, mel(3.6, 3.4, k), 10], mel(30, 26, k), 0.5, 0.5), { vignette: 0.5 });
  }),
  PL("epoques", "s01p10", TT("la grande porte ouverte du gymnase, lumière dorée derrière", "la silhouette adulte (tenue bordeaux) qui s'avance lentement", "« son histoire ne parle pas uniquement de basketball » : il entre dans le gymnase, silhouette sombre bordée d'or", "contre-plongée qui recule devant lui en arc de cercle", "contre-jour doré, gymnase bleu nuit", "rayon de lumière, poussière", "pas lents sur le parquet, résonance"), 0, 67, (c) => {
    const k = lisse(c.p);
    const p = pos(c, "epoques.lbj");
    return E(c, viser(mel3([-31, 1.0, 14.5], [-31.5, 1.4, 1.5], k), [p[0] - 0.5, 3.0, p[2]], mel(38, 32, k), 0.5, 0.42), { vignette: 0.48 });
  }),
  PL("epoques", "s01p11", TT("terrain de quartier la nuit, sous la pluie, trottoir et caniveau", "le petit garçon assis seul sur le bord du trottoir, la balle cubique à ses pieds", "« les difficultés d'une enfance » : il regarde la rue, tête basse, sous la pluie", "lent travelling latéral à hauteur d'enfant", "bleu froid, lampadaire qui grésille et vacille", "pluie fine, reflets", "pluie, grésillement du lampadaire, voiture lointaine"), 0, 76, (c) => {
    const k = lisse(c.p);
    const en: V3 = [Q[0] + Q_TROTTOIR[0], 0, Q_TROTTOIR[2]];
    return E(c, viser(mel3([en[0] + 5.5, 2.1, en[2] + 7.5], [en[0] + 2.5, 2.4, en[2] + 8.3], k), [en[0], 1.3, en[2]], 34, 0.5, 0.45), { teinte: ["#2A4A90", 0.16], vignette: 0.55, flash: eclat(c, "#000000", 0.4, 0.3) });
  }),
  PL("epoques", "s01p12", TT("la grande arène, gradins dans l'ombre, un spot sur le rond central", "la silhouette adulte (tenue bordeaux) seule au centre du terrain", "le poids des attentes (flashs de tous côtés, tête basse), les échecs (lumière rouge sourde, épaules qui tombent), les retours (les lumières de l'arène se rallument en or, bras levés)", "plongée verticale écrasante qui descend en spirale jusqu'à une contre-plongée", "spot blanc, puis rouge sourd, puis flambée dorée", "flashs, éclats dorés", "crépitement des flashs, coup sourd, puis clameur qui renaît"), 0, 83, (c) => {
    const k = lisse(c.p);
    const ang = mel(0.4, -0.5, k);
    const r = mel(6, 7.2, k);
    return E(c, viser([A[0] + Math.sin(ang) * r, mel(15, 1.3, Math.pow(k, 0.8)), 0.6 + Math.cos(ang) * r], [A[0], mel(1.6, 2.5, k), 0.6], mel(44, 40, k), 0.5, 0.44), { vignette: 0.5 });
  }),
  PL("epoques", "s01p13", TT("le gymnase sombre, la porte grande ouverte au fond sur la lumière dorée", "la silhouette adulte (tenue bordeaux) qui s'éloigne vers la lumière", "« laisser quelque chose derrière soi » : il pose la balle dans le faisceau et s'en va sans se retourner", "caméra au ras du parquet derrière la balle, léger travelling arrière", "faisceau chaud sur la balle, contre-jour doré au fond", "poussière dans le faisceau", "pas qui s'éloignent, résonance"), 0, 91, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([6.8, 0.72, 0.2], [5.6, 0.86, 0.45], k), mel3([-4, 1.7, 1.6], [-14, 1.9, 3.6], k), 38, 0.5, 0.5), { vignette: 0.5 });
  }),
  PL("epoques", "s01p14", TT("le gymnase sombre, la balle cubique seule dans le faisceau", "la silhouette, minuscule, au loin dans la lumière de la porte", "« Voici l'histoire du garçon d'Akron » : la caméra plonge dans la balle qui s'illumine", "poussée lente puis accélérée jusqu'à entrer dans la balle", "faisceau chaud, la balle rayonne orange", "fondu orange qui envahit l'écran, puis noir", "souffle qui monte, battement grave"), 0, 100, (c) => {
    const k = Math.pow(lisse(c.p), 1.6);
    const b: V3 = [POS_BALLE_FIN[0], R_CUBE, POS_BALLE_FIN[2]];
    const fin = Math.max(0, (c.t - (c.d - 1.7)) / 1.2);
    return E(c, viser(mel3([5.2, 1.3, 0.4], [b[0] + 0.62, b[1] + 0.06, b[2] + 0.06], k), [b[0], b[1], b[2]], mel(40, 26, k), 0.5, 0.5), { vignette: 0.55, flash: ["#F07A1E", Math.min(1, fin) * 0.95], sortie: 0.45 });
  }),
];
