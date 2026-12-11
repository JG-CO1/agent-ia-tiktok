/**
 * Plans du lieu « losangeles » (module SANS React) — scène 6, mots 0 à 48 (2018 → 2020 → trois équipes) puis 111 à 174 (le record).
 * 12 plans : ville au couchant, arène violet/or de 2020 (gradins vides), quatre trophées, trois maillots génériques ; arène de 2023,
 * tir en se retournant au ralenti, vide bleu nuit où la ligne dorée franchit « 38 387 » puis atteint « 40 000 ».
 */
import type { CtxGen } from "../../../../types";
import type { EtatConte } from "../../../lib";
import { PL, fondu, type PlanLongue } from "../../../longue/contrat";
import { lisse, mel, mel3, viser, type Cam, type V3 } from "../../../cam";
import { AR, HOOP_D, R, SPOT_COUDE, X_4000, Y_3838, Y_4000, decorDe, etatLbj, teteRec, yRec, type Decor } from "./histoire";

const TT = (decor: string, persos: string, action: string, camera: string, lumiere: string, effets: string, son: string) =>
  `Décor : ${decor} | Personnages : ${persos} | Action/expressions : ${action} | Caméra : ${camera} | Lumière : ${lumiere} | Effets : ${effets} | Son : ${son}`;

const BRUME: Record<Decor, [string, number, number]> = {
  V: ["#9A5A7A", 160, 760],
  AR: ["#0A0614", 60, 190],
  R: ["#040714", 45, 170],
};
const TEINTE: Record<Decor, [string, number]> = { V: ["#B05AA0", 0.1], AR: ["#6A3AB0", 0.08], R: ["#2A4AB0", 0.12] };
type Opt = { vignette?: number; entree?: number; sortie?: number; flash?: [string, number]; teinte?: [string, number] };
function E(c: CtxGen, cam: Cam, o: Opt = {}): EtatConte {
  const d = decorDe(cam.pos[0]);
  const noir = fondu(c, o.entree ?? 0, o.sortie ?? 0);
  const fx: NonNullable<EtatConte["fx"]> = { vignette: o.vignette ?? 0.42, teinte: o.teinte ?? TEINTE[d] };
  if (noir > 0.001) fx.noir = noir;
  if (o.flash && o.flash[1] > 0.005) fx.flash = o.flash;
  return { cam, brouillard: BRUME[d], fx };
}
const eclat = (c: CtxGen, col: string, a = 0.5, d = 0.3): [string, number] => [col, Math.max(0, 1 - c.t / d) * a];
const ev = (c: CtxGen) => (c.data as { ev: Record<string, number> }).ev;
const ar = (x: number, y: number, z: number): V3 => [AR[0] + x, y, z];
const rc = (x: number, y: number, z: number): V3 => [R[0] + x, y, z];
const lbj = (c: CtxGen): V3 => {
  const s = etatLbj(c.T, ev(c));
  return ar(s.p[0], 0, s.p[2]);
};

export const PLANS: PlanLongue[] = [
  // ------------------------------------------------------------------ mots 0 à 48
  PL("losangeles", "s07la1", TT("ville inspirée de Los Angeles au couchant : collines violettes, palmiers le long d'un boulevard, blocs pastel, grande arène ronde violette cerclée d'or au bout", "aucun", "« En 2018, LeBron rejoint Los Angeles » : on survole le boulevard jusqu'à l'arène", "grand survol aérien qui descend le long du boulevard vers l'arène, soleil couchant derrière elle", "couchant violet, orange et or ; fenêtres allumées", "halo du soleil, carton « 2018 — LOS ANGELES »", "ville lointaine, vent chaud, palmiers"), 6, 0, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([18, 52, 120], [4, 26, -30], k), [0, mel(14, 12, k), -150], mel(44, 40, k), 0.5, 0.52), { entree: 0.5, vignette: 0.38 });
  }),
  PL("losangeles", "s07la2", TT("intérieur de l'arène violet et or en 2020 : gradins plongés dans l'ombre (finale jouée sans public), parquet éclairé", "LeBron James (tenue or et violet de Los Angeles, bandeau blanc), deux coéquipiers en or, trois adversaires en noir et rouge génériques", "« Deux ans plus tard, en octobre 2020 » : il remonte le terrain en dribblant face à la défense", "orbite basse autour de lui pendant qu'il avance", "spot chaud sur le terrain, gradins sombres, anneau doré", "aucun", "baskets qui crissent, dribbles qui résonnent dans la salle vide"), 6, 8, (c) => {
    const k = lisse(c.p);
    const p = lbj(c);
    const a = mel(0.2, 0.8, k);
    return E(c, viser([p[0] + Math.sin(a) * 7.5, mel(1.2, 1.8, k), p[2] + Math.cos(a) * 7.5], [p[0] + 1, 2.2, p[2]], 42, 0.5, 0.44), { flash: eclat(c, "#FFE6C0", 0.3, 0.25) });
  }),
  PL("losangeles", "s07la3", TT("l'arène de 2020, gradins dans l'ombre, confettis or et violet", "LeBron James (tenue de Los Angeles), coéquipiers qui exultent, adversaires tête basse", "« il remporte un quatrième championnat NBA, face à Miami » : il lance la balle très haut et lève les bras", "contre-plongée au ras du parquet, lente poussée vers lui", "spot chaud, éclats dorés", "pluie de confettis, carton « 2020 — CHAMPION »", "buzzer final, confettis, clameur"), 6, 16, (c) => {
    const k = lisse(c.p);
    const p = ar(-2, 0, 1);
    return E(c, viser(mel3([p[0] + 1.6, 0.55, 10], [p[0] + 0.8, 0.9, 6.2], k), [p[0], mel(3.4, 2.6, k), p[2]], mel(46, 40, k), 0.5, 0.44), { flash: eclat(c, "#FFE2A0", 0.55, 0.35) });
  }),
  PL("losangeles", "s07la4", TT("l'arène de 2020 dans la pénombre ; au centre, quatre colonnes sombres", "aucun", "« élu meilleur joueur des finales pour la quatrième fois » : trois trophées dorés déjà allumés, le quatrième s'allume", "travelling latéral le long des quatre trophées, qui finit sur le quatrième", "pénombre violette, faisceaux dorés verticaux", "éclat doré quand le quatrième s'allume", "trois notes graves, puis carillon lumineux"), 6, 24, (c) => {
    const k = lisse(c.p);
    const x = mel(-9, 3.4, k);
    return E(c, viser([AR[0] + x, mel(2.6, 2.0, k), 5.6], [AR[0] + mel(-5, 6, k), 2.4, -3.5], 40, 0.5, 0.48));
  }),
  PL("losangeles", "s07la5", TT("l'arène de 2020 dans la pénombre", "LeBron James (tenue de Los Angeles), de dos", "« premier joueur à recevoir ce trophée avec trois équipes différentes » : trois maillots génériques sans numéro ni inscription (bordeaux, noir, or) s'éclairent un à un devant lui", "grue qui recule et monte derrière lui", "trois faisceaux chauds, un par maillot", "carton « 3 ÉQUIPES »", "trois coups sourds, nappe chaude"), 6, 35, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3(ar(1.4, 3.6, 10.5), ar(0, 5.4, 15), k), ar(0, mel(3.0, 2.8, k), -3.2), mel(42, 46, k), 0.5, 0.5), { sortie: 0.35 });
  }),
  // ------------------------------------------------------------------ mots 111 à 174
  PL("losangeles", "s07la6", TT("l'arène violet et or en 2023 : gradins pleins (foule bleu nuit), couronne de projecteurs", "LeBron James (tenue de Los Angeles), deux défenseurs en bleu ardoise génériques", "« Sur le terrain, il continue aussi à écrire l'histoire » : il remonte le terrain en dribblant vers la raquette", "travelling latéral qui l'accompagne à hauteur d'homme", "parquet éclairé, flashs dans la foule", "flashs d'appareils photo", "clameur, dribbles, baskets qui crissent"), 6, 111, (c) => {
    const k = lisse(c.p);
    const p = lbj(c);
    return E(c, viser([p[0] - mel(3, 1, k), 1.7, p[2] + 8.5], [p[0] + 1.6, 2.2, p[2]], 44, 0.5, 0.45), { entree: 0.3 });
  }),
  PL("losangeles", "s07la7", TT("l'arène de 2023, la foule figée dans la pénombre", "LeBron James (tenue de Los Angeles) en silhouette, un défenseur bleu ardoise", "« Le 7 février 2023, il dépasse » : dos au panier, il pivote et tire en s'éloignant ; tout passe au ralenti, la balle trace une traînée dorée et entre dans le filet", "plan bas en contre-jour, lent mouvement qui suit la balle jusqu'au panier", "contre-jour doré derrière lui, salle assombrie", "traînée dorée, carton « 7 FÉVRIER 2023 »", "son étouffé, battement de cœur, souffle du ralenti, filet"), 6, 120, (c) => {
    const k = lisse(c.p);
    const s = SPOT_COUDE;
    const cible = mel3(ar(s[0], 2.6, s[2]), ar(HOOP_D[0] - 2, HOOP_D[1], HOOP_D[2] - 0.5), lisse(Math.max(0, (c.p - 0.45) / 0.55)));
    return E(c, viser(mel3(ar(7.6, 0.7, 2.4), ar(5.8, 1.1, 2.6), k), cible, mel(40, 46, k), 0.5, 0.5), { vignette: 0.55 });
  }),
  PL("losangeles", "s07la8", TT("le vide bleu nuit du record : sol quadrillé, mur de grille pâle, une ligne en pointillés marquée « 38 387 »", "aucun", "« ses 38 387 points » : la ligne dorée monte, la balle cubique à sa tête, et franchit la marque dans un éclat", "la caméra accompagne la tête de la ligne en montant", "bleu nuit, ligne or incandescente", "éclat doré et gerbe d'étincelles au franchissement", "nappe qui monte, impact et scintillement"), 6, 130, (c) => {
    const e = ev(c);
    const xh = teteRec(c.T, e);
    const yh = yRec(xh);
    const k = lisse(c.p);
    return E(c, viser(rc(xh - mel(5, 2.5, k), yh + mel(-0.4, 1.4, k), mel(15, 17, k)), rc(xh + 1.8, yh, 0), 46, 0.5, 0.5), { flash: eclat(c, "#0A1030", 0.5, 0.3) });
  }),
  PL("losangeles", "s07la9", TT("le vide bleu nuit du record", "aucun", "« un record qui tenait depuis près de quarante ans » : l'ancienne marque en pointillés s'étire loin vers le passé", "panoramique qui file vers la gauche le long de l'ancienne marque, puis recule", "bleu nuit, marque pâle, ligne dorée", "poussière bleue", "nappe grave"), 6, 136, (c) => {
    const k = lisse(c.p);
    const x = mel(4, -30, k);
    return E(c, viser(rc(x + 3, Y_3838 + mel(1.0, -1.0, k), mel(13, 30, k)), rc(x - 5, mel(Y_3838 - 0.5, 14, k), 0), mel(44, 50, k), 0.5, 0.5));
  }),
  PL("losangeles", "s07la10", TT("l'arène de 2023, foule debout, couronne de projecteurs, confettis dorés", "LeBron James (tenue de Los Angeles), bras levés", "« LeBron devient le meilleur marqueur de l'histoire de la NBA » : il lève les bras, la salle se lève", "orbite large et montante autour de lui", "projecteurs pleins, or", "confettis, flashs, carton « 2023 — HISTOIRE »", "ovation qui explose, confettis"), 6, 145, (c) => {
    const k = lisse(c.p);
    const p = ar(12, 0, -3);
    const a = mel(0.55, -0.45, k);
    const r = mel(8, 9.5, k);
    return E(c, viser([p[0] - Math.sin(a) * r, mel(1.5, 3.4, k), p[2] + Math.cos(a) * r], [p[0], 2.5, p[2]], 46, 0.5, 0.44), { flash: eclat(c, "#FFE2A0", 0.6, 0.35) });
  }),
  PL("losangeles", "s07la11", TT("le vide bleu nuit du record ; plus haut, une nouvelle marque en pointillés « 40 000 »", "aucun", "« Puis, le 2 mars 2024 » : la ligne dorée repart vers la nouvelle marque", "plan large qui monte doucement", "bleu nuit, or", "carton « 2 MARS 2024 »", "nappe qui reprend sa montée"), 6, 155, (c) => {
    const k = lisse(c.p);
    return E(c, viser(rc(mel(4, 8, k), mel(20, 22, k), mel(32, 28, k)), rc(mel(10, 13, k), mel(21.5, 22.5, k), 0), 46, 0.5, 0.5), { flash: eclat(c, "#0A1030", 0.5, 0.3) });
  }),
  PL("losangeles", "s07la12", TT("le vide bleu nuit du record", "aucun", "« premier joueur de l'histoire de la ligue à atteindre 40 000 points » : la ligne atteint la marque « 40 000 » dans un éclat doré", "la caméra suit la tête de la ligne puis recule largement", "bleu nuit, or incandescent", "éclat doré, gerbe d'étincelles", "montée, impact lumineux, scintillement"), 6, 160, (c) => {
    const e = ev(c);
    const xh = teteRec(c.T, e);
    const yh = yRec(xh);
    const r = lisse(Math.max(0, Math.min(1, (c.T - e.la_4000 + 0.2) / 1.2)));
    return E(c, viser(rc(xh - mel(4.5, 8, r), yh + mel(0.6, 2.5, r), mel(14, 26, r)), rc(mel(xh + 1.8, X_4000 - 4, r), mel(yh, Y_4000 - 1.5, r), 0), 46, 0.5, 0.5), { sortie: 0.3 });
  }),
];
