/**
 * Plans du lieu « lycee » (scène 1, mots 76 à 158, module SANS React) — 8 plans, du gris au lumineux :
 * s02p9 (mot 76) le gymnase, l'équipe s'entraîne, le garçon la regarde de loin ; s02p10 (86) le couloir, il est encore mince ; s02p11 (95) la liste de l'équipe (barres illisibles), il se retourne ;
 * s02p12 (106) il s'éloigne seul dans le couloir ; s02p13 (117) il s'entraîne seul dans le gymnase vide ; s02p14 (130) la chambre, les traits de crayon, il grandit ;
 * s02p15 (139) le cercle de l'équipe puis le match devant les gradins ; s02p16 (150) la salle debout.
 */
import type { CtxGen } from "../../../../types";
import type { EtatConte } from "../../../lib";
import { PL, fondu, type PlanLongue } from "../../../longue/contrat";
import { D, lisse, mel, mel3, viser, type Cam, type V3 } from "../../../cam";
import { OFF_R, X_PANNEAU, cor, etatMJ, mur } from "./histoire";

const T = (decor: string, persos: string, action: string, camera: string, lumiere: string, effets: string, son: string) =>
  `Décor : ${decor} | Personnages : ${persos} | Action/expressions : ${action} | Caméra : ${camera} | Lumière : ${lumiere} | Effets : ${effets} | Son : ${son}`;

type Amb = "gym" | "cor" | "chambre";
type Opt = { vignette?: number; entree?: number; sortie?: number; teinte?: [string, number]; brume?: [number, number] };
const BRUME: Record<Amb, string> = { gym: "#D6CBB0", cor: "#8C96A4", chambre: "#E6D3AC" };
const CIEL: Record<Amb, string> = { gym: "#E9DFC4", cor: "#6A7482", chambre: "#E6D3AC" };
function E(c: CtxGen, cam: Cam, amb: Amb, o: Opt = {}): EtatConte {
  const noir = fondu(c, o.entree ?? 0, o.sortie ?? 0);
  const fx: NonNullable<EtatConte["fx"]> = { vignette: o.vignette ?? 0.32, teinte: o.teinte ?? ["#FFFFFF", 0] };
  if (noir > 0.001) fx.noir = noir;
  return { cam, brouillard: [BRUME[amb], o.brume?.[0] ?? 70, o.brume?.[1] ?? 220], ciel: CIEL[amb], ambiance: amb, fx };
}
const tete = (c: CtxGen, dy = 2.6): V3 => {
  const m = etatMJ(c.T, D(c).ev);
  return [m.p[0], m.p[1] + dy * (m.echelle / 0.9), m.p[2]];
};
const mu = (x: number, y: number, z: number): V3 => mur(x, y, z);
const FROID: [string, number] = ["#6A7FA6", 0.12];
const NEUTRE: [string, number] = ["#B8C0CC", 0.06];
const CHAUD: [string, number] = ["#FFC070", 0.1];

export const PLANS: PlanLongue[] = [
  PL("lycee", "s02p9", T("grand gymnase de lycée : parquet, lignes, deux paniers, gradins vides au fond, hautes fenêtres", "l'équipe (maillots verts et blancs) s'entraîne ; le garçon (t-shirt gris, short vert) la regarde depuis le bord du terrain, les bras croisés", "Pourtant, son histoire ne commence pas par une domination immédiate", "dolly latéral haut qui avance le long de la ligne de touche", "lumière grise des hautes fenêtres, ambiance froide", "poussière dans les rayons", "ballons qui rebondissent, crissements, écho du gymnase"), 1, 76, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([19, 7.0, 15.6], [3, 4.0, 15.4], k), mel3([-9, 2.2, 3.5], [-9, 2.4, 6.0], k), mel(52, 46, k), 0.5, 0.45), "gym", { vignette: 0.34, teinte: NEUTRE });
  }),
  PL("lycee", "s02p10", T("couloir du lycée : casiers verts, carrelage, plafonniers froids", "le garçon (mince, t-shirt gris), debout, des élèves passent derrière lui", "en deuxième année de lycée, il est encore mince", "avance lente vers lui, à hauteur de ses yeux", "froide, néons", "aucun", "murmure de couloir, pas, casier qui claque"), 1, 86, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3(cor(-12.5, 3.0, 3.4), cor(-17.6, 2.8, 2.8), k), mel3(cor(-23.5, 2.6, 0.9), cor(-23.5, 2.5, 0.9), k), mel(40, 33, k), 0.5, 0.44), "cor", { vignette: 0.4, teinte: FROID });
  }),
  PL("lycee", "s02p11", T("bout du couloir : tableau d'affichage en liège, grande feuille avec la liste de l'équipe (lignes grises illisibles, aucun nom) et petites affiches", "le garçon, de dos, qui s'approche de la liste puis se retourne, tête basse", "il tente d'intégrer l'équipe principale et n'est pas retenu", "plan par-dessus l'épaule qui avance avec lui, le panneau au-dessus de sa tête", "froide, néons, panneau éclairé", "aucun", "pas, silence qui s'installe, petit son sourd"), 1, 95, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3(cor(-17.5, 3.0, 3.0), cor(-20.5, 3.0, 2.4), k), mel3(cor(-29.2, 3.6, 0.2), cor(-29.2, 3.3, 0.2), k), mel(54, 48, k), 0.5, 0.46), "cor", { vignette: 0.45, teinte: FROID });
  }),
  PL("lycee", "s02p12", T("long couloir vide du lycée, casiers verts, tableau d'affichage tout au fond", "le garçon marche seul vers la caméra, tête basse", "cet épisode deviendra l'un des premiers obstacles marquants de son parcours", "travelling arrière devant lui, à hauteur d'yeux", "froide, grise", "aucun", "pas lents qui résonnent, souffle"), 1, 106, (c) => {
    const k = c.p;
    const t = tete(c, 2.4);
    return E(c, viser(mel3(cor(-20.5, 2.9, 2.3), cor(-11.5, 2.9, 2.3), k), [t[0], t[1], t[2]], mel(38, 34, k), 0.5, 0.44), "cor", { vignette: 0.5, teinte: FROID });
  }),
  PL("lycee", "s02p13", T("gymnase vide, parquet doré, lumière des hautes fenêtres, panier à l'est", "le garçon seul qui dribble et tire encore et encore", "il continue à travailler son jeu", "dolly latéral qui se rapproche du tireur et du panier", "lumière du jour qui revient, tons chauds", "poussière dorée dans les rayons", "ballon qui rebondit, filet, écho du gymnase vide"), 1, 117, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([3.5, 3.6, 9.8], [7.6, 3.0, 9.0], k), mel3([14.5, 3.0, 0.2], [16.0, 3.4, 0.0], k), mel(48, 46, k), 0.5, 0.46), "gym", { vignette: 0.34, teinte: NEUTRE });
  }),
  PL("lycee", "s02p14", T("chambre : mur crème, chambranle blanc couvert de traits de crayon, fenêtre chaude, lit", "le garçon debout contre le chambranle ; il grandit ; un nouveau trait de crayon apparaît au-dessus de sa tête", "il grandit d'une dizaine de centimètres", "avance lente et montée de la caméra qui suit sa taille", "lumière chaude de fenêtre, poussière dorée", "particules dorées", "grincement de plancher, craie-crayon, souffle"), 1, 130, (c) => {
    const k = lisse(c.p);
    const kk = c.p;
    return E(c, viser(mel3(mu(2.4, 2.8, 8.6), mu(0.3, 3.4, 5.6), k), mel3(mu(-0.6, 2.0, -3.9), mu(-0.5, 3.1, -3.9), kk), mel(40, 30, k), 0.5, 0.46), "chambre", { vignette: 0.32, teinte: CHAUD });
  }),
  PL("lycee", "s02p15", T("gymnase plein de monde : gradins pleins de silhouettes, deux paniers, parquet", "l'équipe en cercle autour du garçon qui lève les bras, puis le match : coureurs des deux équipes, le garçon qui tire", "il finit par intégrer l'équipe ; progressivement, ses capacités deviennent visibles", "départ serré sur le cercle, puis grande grue arrière qui révèle le match et les gradins", "lumineuse, chaude", "poussière dorée", "cris joyeux, ballon, sifflet, foule qui monte"), 1, 139, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([3.5, 5.6, 11.4], [-8.0, 8.6, 15.4], k), mel3([0, 2.2, 2.4], [6.0, 2.4, -3.0], k), mel(40, 58, k), 0.5, 0.45), "gym", { vignette: 0.3, teinte: CHAUD });
  }),
  PL("lycee", "s02p16", T("gymnase plein : gradins debout, bannières vertes et blanches", "le garçon au centre, bras levés, ses coéquipiers qui sautent, les gradins debout derrière lui", "jusqu'à en faire l'un des meilleurs lycéens du pays", "contre-plongée qui monte devant lui, la foule en fond", "lumineuse, dorée", "poussière dorée", "ovation, applaudissements, sifflet"), 1, 150, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([4.4, 1.5, 14.0], [4.0, 3.2, 11.0], k), mel3([4, 2.7, 4.5], [4, 3.3, 4.5], k), mel(54, 46, k), 0.5, 0.45), "gym", { vignette: 0.28, teinte: CHAUD });
  }),
];
void OFF_R;
void X_PANNEAU;
void mel;
