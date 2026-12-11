/**
 * Plans du lieu « draft » (vidéo LeBron, scène 3, mots 0 à 17 ; ≈ 176,6 à 184,0 s). Module SANS React. 2 plans :
 * s03pdraft1 (mot 0) la grue descend sur la salle noire, l'écran géant affiche « 26 JUIN 2003 » ;
 * s03pdraft2 (mot 7) LeBron (costume clair) se lève, les projecteurs se verrouillent sur lui, il rejoint la scène sous « PREMIER CHOIX ».
 */
import type { CtxGen } from "../../../../types";
import type { EtatConte } from "../../../lib";
import { PL, fondu, type PlanLongue } from "../../../longue/contrat";
import { D, entre, lisse, mel, mel3, viser, type Cam, type V3 } from "../../../cam";
import { SC, etatLbj } from "./histoire";

const T = (decor: string, persos: string, action: string, camera: string, lumiere: string, effets: string, son: string) =>
  `Décor : ${decor} | Personnages : ${persos} | Action/expressions : ${action} | Caméra : ${camera} | Lumière : ${lumiere} | Effets : ${effets} | Son : ${son}`;

function E(c: CtxGen, cam: Cam, o: { entree?: number; sortie?: number; flash?: number } = {}): EtatConte {
  const noir = fondu(c, o.entree ?? 0, o.sortie ?? 0);
  const fx: NonNullable<EtatConte["fx"]> = { vignette: 0.42, teinte: ["#8FA4FF", 0.05] };
  if (noir > 0.001) fx.noir = noir;
  if ((o.flash ?? 0) > 0.005) fx.flash = ["#FFFFFF", o.flash ?? 0];
  return { cam, brouillard: ["#06070A", 60, 150], ciel: "#06070A", ambiance: "draft", fx };
}
const ev = (c: CtxGen) => D(c).ev;

export const PLANS: PlanLongue[] = [
  PL("draft", "s03pdraft1", T("grande salle de cérémonie noire et FICTIVE : scène à liseré blanc lumineux, écran géant, pupitre générique sans logo, tables rondes nappées de blanc, public en silhouettes", "LeBron (costume clair) assis à une table avec ses proches, de loin", "la soirée de la draft : l'écran géant affiche « 26 JUIN 2003 »", "grande grue qui descend du fond de la salle vers la scène", "salle sombre, projecteurs mobiles qui balaient le public, écran bleu", "flashs dans la salle, halo de l'écran", "rumeur de salle, projecteurs, petit impact quand la date s'affiche"), SC, 0, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([1.5, 17, 34], [0.8, 7.2, 17], k), mel3([0, 5.5, -12], [0.6, 6.4, -14], k), mel(56, 50, k), 0.5, 0.42), { entree: 0.5 });
  }),
  PL("draft", "s03pdraft2", T("même salle, côté de la scène", "LeBron (costume clair, ni casquette ni logo) ; ses proches qui se lèvent et applaudissent ; l'officiel au pupitre (sans parole) ; deux photographes", "les projecteurs se verrouillent sur lui, il se lève, sourit, rejoint la scène et salue le public ; l'écran passe à « PREMIER CHOIX »", "plan de trois quarts sur lui assis, puis la caméra pivote et s'élève pour le suivre jusqu'à la scène, l'écran au-dessus", "projecteurs blancs convergents, écran doré", "rafales de flashs", "ovation, flashs, pas sur la scène"), SC, 7, (c) => {
    const e = ev(c);
    const s = etatLbj(c.T, e);
    const tete: V3 = [s.p[0], s.p[1] + 2.0, s.p[2]];
    const k = lisse(entre(c.T, e.draft_leve + 0.2, e.draft_premier + 0.6));
    const pos = mel3(mel3([5.0, 4.6, -3.0], [8.0, 4.6, -0.6], k), mel3([8.0, 4.6, -0.6], [2.8, 3.4, 1.0], k), k); // arc large : la caméra contourne son trajet
    const look: V3 = [tete[0], tete[1] + 1.2 * k, tete[2] - 2 * k];
    const flash = Math.max(0, 1 - Math.abs(c.T - (e.draft_leve + 0.05)) / 0.2) * 0.35;
    return E(c, viser(pos, look, mel(40, 50, k), 0.5, 0.45), { flash });
  }),
];
