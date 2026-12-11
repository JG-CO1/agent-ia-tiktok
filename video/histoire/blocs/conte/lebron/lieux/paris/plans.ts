/**
 * Plans du lieu « paris » (vidéo LeBron, scène 6, mots 175 à 197 ; ≈ 466,3 à 473,6 s). Module SANS React. 2 plans :
 * s06pparis1 (mot 175) grue qui plonge sur la salle olympique générique jusqu'au podium, carton « 2024 — PARIS » au mot « Paris » ;
 * s06pparis2 (mot 186) contre-plongée en arc autour du podium : la médaille d'or se pose (mot « médaille »), confettis, trophée levé et « MVP DU TOURNOI » (mot « élu »).
 */
import type { CtxGen } from "../../../../types";
import type { EtatConte } from "../../../lib";
import { PL, fondu, type PlanLongue } from "../../../longue/contrat";
import { D, lisse, mel, mel3, viser, type Cam, type V3 } from "../../../cam";
import { SC, etatLbj } from "./histoire";

const T = (decor: string, persos: string, action: string, camera: string, lumiere: string, effets: string, son: string) =>
  `Décor : ${decor} | Personnages : ${persos} | Action/expressions : ${action} | Caméra : ${camera} | Lumière : ${lumiere} | Effets : ${effets} | Son : ${son}`;

function E(c: CtxGen, cam: Cam, flash = 0): EtatConte {
  const noir = fondu(c, 0, 0);
  const fx: NonNullable<EtatConte["fx"]> = { vignette: 0.3, teinte: ["#FFD27A", 0.06] };
  if (noir > 0.001) fx.noir = noir;
  if (flash > 0.005) fx.flash = ["#FFF4D0", flash];
  return { cam, brouillard: ["#0A1330", 70, 170], ciel: "#0A1330", ambiance: "paris", fx };
}
const ev = (c: CtxGen) => D(c).ev;

export const PLANS: PlanLongue[] = [
  PL("paris", "s06pparis1", T("salle olympique GÉNÉRIQUE bleu, blanc, or : tribunes pleines tout autour, anneau de lumière, cube d'écrans sans texte, disques colorés génériques espacés (aucun anneau olympique, aucun logo, aucun drapeau), podium à trois marches au centre", "l'équipe nationale en bleu marine générique sur la plus haute marche, LeBron (adulte, bandeau blanc) au centre, deux équipes génériques sur les autres marches", "la fin du tournoi : ils saluent la salle, bras levés ; carton « 2024 — PARIS »", "grue qui plonge du haut des tribunes vers le podium", "projecteurs blancs et dorés sur le podium, salle bleue", "flashs dans les tribunes", "ovation, flashs, impact doux au carton"), SC, 175, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-5, 18.5, 30], [-1.5, 6.2, 15.5], k), mel3([0, 3, -4], [0, 2.8, 0], k), mel(54, 44, k), 0.5, mel(0.5, 0.45, k)));
  }),
  PL("paris", "s06pparis2", T("le podium, la salle bleue et ses tribunes floues derrière", "LeBron (bleu marine, bandeau blanc) au centre de la plus haute marche, ses coéquipiers génériques autour", "sa troisième médaille d'or olympique : le disque doré se pose sur sa poitrine, il le regarde puis lève le poing ; confettis ; élu meilleur joueur du tournoi, il lève un petit trophée générique ; carton « MVP DU TOURNOI »", "contre-plongée qui tourne lentement autour de lui en se rapprochant", "faisceau chaud sur lui, contre-jour bleu", "éclat doré à la médaille, confettis or, blanc et bleu, flashs", "médaille, ovation, confettis, trophée"), SC, 186, (c) => {
    const e = ev(c);
    const s = etatLbj(c.T, e);
    const k = lisse(c.p);
    const tete: V3 = [s.p[0], s.p[1] + 2.35 * s.echelle, s.p[2]];
    const pos = mel3([-4.2, 2.4, 8.4], [3.0, 2.0, 7.0], k);
    const flash = Math.max(0, 1 - Math.abs(c.T - e.paris_medaille) / 0.22) * 0.28 + Math.max(0, 1 - Math.abs(c.T - e.paris_elu) / 0.22) * 0.22;
    return E(c, viser(pos, [tete[0], tete[1] + 0.1, tete[2]], mel(46, 40, k), 0.5, 0.44), flash);
  }),
];
