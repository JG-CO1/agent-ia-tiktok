/** Lieu « lumiere » (chapitre 6, 429,6 → 516,2 s) : les plans. Un plan sur trois est un gros plan ; la caméra bouge toujours un peu ; jamais deux fois le même cadre. */
import type { V3 } from "../../../../geo";
import type { Cam } from "../../../../maths";
import type { CtxGen } from "../../../../types";
import { PL, vise, type PlanLong } from "../../../atelier/longue";
import { N } from "../../../atelier/temps";
import { point } from "../../commun";
import { COUPE, K, deb, decorDe, fin, type Decor, type Seg } from "./coupe";
import { TUBE_V } from "./decor-a";
import { BOITE, BUREAU, CERC_M, CERC_P, POCHE_C } from "./decor-b";
import { MARIA_Z } from "./decor-c";
import { jeu, tubeChaine } from "./jeu";
import { aube } from "./lieu";
import { k01, lisse, loc, m3, mel, pt } from "./outils";
import * as THREE from "three";

type S = { cam: Cam; f: number; cine?: Record<string, number>; brouillard?: [string, number, number] };
const GROS = { ouverture: 0.0009, flou: 0.0085 }, MOYEN = { ouverture: 0.00042, flou: 0.0055 }, NET = { ouverture: 0.0001, flou: 0.0016 };
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const CINE: Record<Decor, Record<string, number>> = {
  vitrine: { chaud: 0.05, bloom: 0.3, seuil: 1.2 }, mer: { chaud: 0.07, bloom: 0.3, seuil: 1.25 }, pont: { chaud: 0.06, bloom: 0.24, seuil: 1.35 }, labo: { chaud: 0.04, bloom: 0.28, seuil: 1.25 }, stockholm: { chaud: 0.03, bloom: 0.28, seuil: 1.3 },
  parvis: { chaud: 0.05, bloom: 0.2, seuil: 1.4 }, nef: { chaud: 0.05, bloom: 0.3, seuil: 1.25 }, crypte: { chaud: 0.03, bloom: 0.34, seuil: 1.15 }, archives: { chaud: 0, bloom: 0.26, seuil: 1.25 }, porte: { chaud: 0.03, bloom: 0.3, seuil: 1.25 },
};
const BROUME: Partial<Record<Decor, [string, number, number]>> = { vitrine: ["#8A7694", 20, 74], mer: ["#F0C0A0", 46, 190], pont: ["#EFC2A4", 26, 170], labo: ["#B8A48E", 14, 60], stockholm: ["#A88E74", 20, 70], parvis: ["#DCE8F2", 40, 130], nef: ["#EADCC2", 16, 74], crypte: ["#5E564C", 12, 46], archives: ["#A8B0B8", 14, 50] };
const mix = (a: string, b: string, k: number) => `#${new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString()}`;
const pl = (id: Seg, titre: string, f: (c: CtxGen, T: number, D: number) => S): PlanLong => {
  const [, sc, mot] = COUPE.find((q) => q[0] === id)!;
  return PL("lumiere", id, titre, sc, mot, (c) => {
    const d = N(c), r = f(c, c.T, deb(d, id)), ou = decorDe(id), dehors = id === "PET-1" || id === "PET-2", A = ou === "porte" ? aube(d, c.T) : 0;
    const b: [string, number, number] | undefined = r.brouillard ?? (ou === "porte" ? (dehors ? ["#8E9ABC", 18, 80] : [mix("#6A649A", "#F2B48C", A), 38, mel(150, 230, A)]) : BROUME[ou]);
    return { cam: r.cam, cine: { focus: r.f, ...CINE[ou], ...r.cine }, brouillard: b };
  });
};
const qui = (c: CtxGen, id: string) => jeu(N(c), c.T).find((a) => a.id === id)!;
const tete = (c: CtxGen, id = "marie"): V3 => point(qui(c, id), "tete");
/** Caméra en `pos`, tête de `id` placée en (sx, sy). */
const sur = (c: CtxGen, id: string, pos: V3, fov: number, sx: number, sy: number, cine: Record<string, number>): S => { const t = tete(c, id); return { cam: vise(pos, t, fov, sx, sy), f: dist(pos, t), cine }; };
const voir = (pos: V3, cible: V3, fov: number, sx: number, sy: number, cine: Record<string, number>, net: V3 = cible): S => ({ cam: vise(pos, cible, fov, sx, sy), f: dist(pos, net), cine });

export const PLANS: PlanLong[] = [
  // ---------------------------------------------------------------- un gramme de radium
  pl("GRA-1", "Paris, un soir : Marie, cheveux gris, longe la rue et s'arrête devant une vitrine éclairée", (c) => { const p: V3 = [mel(-4.7, -4.0, c.p), mel(2.1, 1.95, c.p), mel(3.35, 3.05, c.p)]; return sur(c, "marie", p, 42, mel(0.57, 0.6, c.p), 0.4, NET); }),
  pl("GRA-2", "Sous une cloche de verre, un tube qui luit ; l'étiquette se remplit zéro après zéro : 100 000 $", (c, T, D) => { const k = lisse((T - D) / 1.25), s = m3(TUBE_V, [0.2, 1.3, -0.66], k), p: V3 = [mel(-0.35, 0.3, k), mel(1.62, 1.86, k), mel(0.7, 2.62, k) - 0.12 * c.p]; return { ...voir(p, s, 34, 0.5, mel(0.47, 0.44, k), k < 0.5 ? GROS : MOYEN), f: mel(1.4, 3.1, k) }; }),
  pl("GRA-3", "Vue de l'intérieur de la vitrine : elle retourne ses poches, vides, avec un petit sourire triste", (c) => { const k = lisse(c.p), p: V3 = [mel(-0.1, 0.12, k), mel(2.6, 2.95, k), mel(-1.95, -2.3, k)]; return sur(c, "marie", p, mel(43, 49, k), mel(0.55, 0.52, k), mel(0.36, 0.31, k), MOYEN); }),
  // ---------------------------------------------------------------- l'Amérique, le tube de main en main
  pl("AME-1", "1921 : un paquebot fend la mer dorée, New York au loin", (c) => { const p: V3 = [mel(-14.5, -12.2, c.p), mel(1.35, 1.6, c.p), mel(5, 3.6, c.p)]; return voir(p, [-13, 6.3, -24], 44, 0.5, 0.47, NET); }),
  pl("AME-2", "Au bastingage, elle regarde l'horizon, puis nous : elle ne regrette rien", (c) => { const p: V3 = [mel(2.3, 1.9, c.p), mel(2.55, 2.46, c.p), mel(3.75, 3.3, c.p)]; return sur(c, "marie", p, 38, 0.6, 0.37, MOYEN); }),
  pl("AME-3", "La cloche est levée : le tube passe de main en main, et chaque visage s'éclaire de vert à son tour", (c, T) => { const X = tubeChaine(N(c), T), p: V3 = [X[0] * 0.78 + 0.35, 2.2, 7.3 - 0.3 * c.p]; return voir(p, [X[0] * 0.92, 2.0, 2.6], 36, 0.5, 0.43, MOYEN, [X[0], 2, 2.8]); }),
  // ---------------------------------------------------------------- les mains, la poche
  pl("MAI-1", "Gros plan : la main aux petits pansements tremble, la ligne d'encre aussi ; l'autre main vient la calmer", (c) => { const p: V3 = [mel(0.3, 0.08, c.p), mel(2.12, 2.04, c.p), mel(0.8, 0.68, c.p)]; return voir(p, [-0.26, 1.36, -0.24], 33, 0.5, mel(0.42, 0.52, c.p), GROS); }),
  pl("MAI-2", "À son bureau, sous la lampe, ses yeux se ferment tout seuls", (c) => { const p: V3 = [mel(1.45, 1.15, c.p), mel(2.42, 2.34, c.p), mel(2.45, 2.15, c.p)]; return sur(c, "marie", p, 35, 0.4, 0.41, MOYEN); }),
  pl("MAI-3", "Elle passe devant la fenêtre du soir ; la poche de sa blouse luit, elle ne le voit pas", (c) => { const p: V3 = [mel(1.35, 1.5, c.p), 2.25, mel(2.35, 2.0, c.p)]; return sur(c, "marie", p, 38, 0.47, 0.33, MOYEN); }),
  pl("MAI-4", "Très près de la poche : trois tubes à travers la toile, vert doux ; sa main en glisse un de plus", (c) => { const a = qui(c, "marie"), s = pt(a.sq.torse, [0.2, 0.6, 0.3]), p = loc(a.p, a.ry, [mel(-0.12, 0.16, c.p), mel(1.92, 1.84, c.p), mel(1.62, 1.78, c.p)]); return voir(p, s, 30, 0.5, 0.45, GROS); }),
  // ---------------------------------------------------------------- 4 juillet 1934
  pl("DEP-1", "Le même labo, au matin, vide : le rideau bouge, la chaise attend, la blouse est au crochet", (c) => { const p: V3 = [mel(0.15, 0.35, c.p), mel(2.5, 2.42, c.p), mel(3.9, 3.1, c.p)]; return voir(p, [0.5, 2.05, -2.8], 43, 0.5, 0.44, NET); }),
  pl("DEP-2", "La blouse au crochet : dans la poche, la petite lumière brille encore", (c) => { const k = lisse(c.p), p: V3 = [mel(0.45, -0.12, k), mel(2.62, 2.46, k), mel(-0.55, -1.3, k)]; return voir(p, m3([-0.1, 2.4, -3.0], [-0.13, 2.34, -3.0], k), 36, 0.5, 0.46, MOYEN, POCHE_C); }),
  pl("DEP-3", "Ses lunettes repliées sur le cahier ouvert, dans le soleil", (c) => { const p: V3 = [mel(-0.62, -0.42, c.p), 1.78, mel(1.08, 0.98, c.p)]; return voir(p, [BUREAU[0] + 0.3, 1.37, 0.02], 30, 0.52, 0.52, GROS); }),
  // ---------------------------------------------------------------- Stockholm, 1935
  pl("FIL-1", "Stockholm, 1935 : la grande salle applaudit ; au premier rang, une chaise vide sous la lumière", (c) => { const p: V3 = [mel(-0.35, -0.1, c.p), mel(4.0, 3.55, c.p), mel(5.6, 4.0, c.p)]; return voir(p, [0.45, 2.2, -4.6], 44, 0.5, 0.47, NET); }),
  pl("FIL-2", "Sur la scène, du mari à la femme : deux médailles, et le sourire d'Irène", (c) => { const k = lisse(c.p), a = tete(c, "frederic"), b = tete(c, "irene"), p: V3 = [mel(-1.7, 0.6, k), 3.35, mel(-1.6, -2.05, k)]; return voir(p, m3(a, b, k), 39, mel(0.43, 0.55, k), 0.36, MOYEN); }),
  pl("FIL-3", "Irène Joliot-Curie, son nom devant elle ; ses yeux trouvent la place vide", (c, T) => { const p: V3 = [mel(0.22, 0.14, c.p), 1.62, mel(1.5, 1.15, c.p)]; void T; return sur(c, "irene", p, 21, 0.42, 0.31, { ouverture: 0.0004, flou: 0.006 }); }),
  // ---------------------------------------------------------------- le Panthéon
  pl("PAN-1", "Paris, 1995 : le Panthéon en contre-plongée, colonnes et coupole dans le soleil", (c) => { const p: V3 = [mel(-10, -8.6, c.p), mel(1.7, 1.9, c.p), mel(33, 31.6, c.p)]; return voir(p, [0.2, 16.4, -4], 50, 0.5, 0.5, NET); }),
  pl("PAN-2", "La caméra descend de la coupole pleine de soleil jusqu'aux deux cercueils sous leur voile", (c) => { const k = lisse(c.p), p: V3 = [mel(0.5, 0.2, k), mel(2.2, 3.3, k), mel(1.8, 1.4, k)]; return voir(p, [mel(0.1, -0.4, k), mel(20.5, 1.7, k), mel(-8.8, -7.6, k)], mel(56, 47, k), 0.5, mel(0.5, 0.43, k), NET); }),
  pl("PAN-3", "Du cercueil de Pierre à celui de Marie, devant, dans la lumière ; son nom", (c) => { const k = lisse(c.p), p: V3 = [mel(-3.3, 2.15, k), mel(2.15, 1.95, k), mel(-3.7, -1.55, k)]; return voir(p, m3([CERC_P[0] + 0.2, 1.4, CERC_P[2] + 1.4], [CERC_M[0] - 0.05, 1.3, CERC_M[2] + 1.5], k), 40, 0.5, 0.5, MOYEN); }),
  pl("PAN-4", "Dans la crypte, une petite porte de plomb se ferme sur une lueur verte", (c) => { const p: V3 = [mel(1.05, 0.65, c.p), mel(1.95, 1.8, c.p), mel(5.3, 4.8, c.p)]; return voir(p, [0.12, 1.5, 0], 45, 0.5, 0.46, NET); }),
  pl("PAN-5", "Gros plan : sous la porte fermée, un liseré vert s'allonge sur les dalles", (c) => { const k = lisse(c.p), p: V3 = [mel(-0.55, -0.2, k), mel(0.42, 0.66, k), mel(1.5, 2.35, k)]; return voir(p, [0.02, mel(0.14, 0.18, k), mel(0.2, 0.45, k)], 38, 0.5, 0.52, { ouverture: 0.0006, flou: 0.006 }); }),
  // ---------------------------------------------------------------- les cahiers
  pl("CAH-1", "Des gants blancs soulèvent le couvercle d'une boîte de plomb : un cahier noir, son nom, une lueur", (c) => { const p: V3 = [mel(-0.2, -0.42, c.p), mel(2.95, 2.8, c.p), mel(1.55, 1.3, c.p)]; return voir(p, [BOITE[0] + 0.02, 1.48, 0.0], 36, 0.5, 0.5, GROS); }),
  pl("CAH-2", "L'aiguille du compteur saute ; la main gantée s'arrête au-dessus de la boîte", (c) => { const p: V3 = [mel(1.75, 1.5, c.p), mel(2.4, 2.32, c.p), mel(3.05, 2.75, c.p)]; return sur(c, "archiviste", p, 40, 0.38, 0.25, MOYEN); }),
  pl("CAH-3", "Les pages ouvertes : lignes à l'encre, un schéma, et la lumière verte qui monte encore", (c) => { const p: V3 = [mel(0.2, 0.02, c.p), mel(3.5, 3.3, c.p), mel(1.75, 1.6, c.p)]; return { ...voir(p, [-0.05, 1.38, 0.1], 41, 0.5, 0.44, MOYEN), cine: { ...MOYEN, bloom: 0.2 } }; }),
  // ---------------------------------------------------------------- la petite fille
  pl("PET-1", "La grande porte de Varsovie, sous la neige ; la petite Maria, onze ans, toute seule devant", (c) => { const p: V3 = [mel(3.3, 2.7, c.p), mel(1.35, 1.5, c.p), mel(9.2, 8.1, c.p)]; return voir(p, [0.2, 3.3, 0.6], 49, 0.5, 0.45, NET, tete(c, "maria")); }),
  pl("PET-2", "À hauteur de ses yeux, une étiquette vide ; elle serre son livre et pousse", (c) => { const p: V3 = [mel(2.3, 2.12, c.p), mel(2.32, 2.36, c.p), mel(1.75, 1.6, c.p)]; return sur(c, "maria", p, 37, 0.35, 0.42, MOYEN); }),
  pl("PET-3", "La porte s'ouvre à la volée : derrière, son nom s'allume partout, de façade en façade, jusqu'à l'horizon", (c, T, D) => { const u = Math.min(1, (T - D) / (fin(N(c), "PET-3") - D)), k = u ** 1.55, z = mel(5.2, -13.2, k), p: V3 = [0.12 * Math.sin(u * 2), mel(2.95, 4.5, Math.min(1, k * 2.2)), z]; return { cam: vise(p, [0, mel(4.0, 4.3, k), z - 14], mel(50, 60, k), 0.5, 0.5), f: 16, cine: { ...NET, bloom: 0.34 } }; }),
  // ---------------------------------------------------------------- la question
  pl("QUE-1", "On redescend entre les noms, vers une petite silhouette au milieu de la rue", (c) => { const k = lisse(c.p) * 0.75 + 0.25 * c.p, p: V3 = [mel(1.7, 0.75, k), mel(6.3, 3.5, k), mel(-10.6, -16.4, k)]; return voir(p, m3([0, 4.2, -30], [0, 2.7, MARIA_Z], k), 48, 0.5, 0.47, NET, tete(c, "maria")); }),
  pl("QUE-2", "Maria, son livre contre elle, la petite lumière verte dans la main, nous regarde", (c) => { const p: V3 = [mel(-1.15, -0.8, c.p), mel(1.95, 2.0, c.p), mel(-20.75, -21.1, c.p)]; return sur(c, "maria", p, 36, 0.57, 0.36, MOYEN); }),
  pl("QUE-3", "Son visage, tout près : un sourire, à peine", (c) => { const p: V3 = [mel(0.62, 0.48, c.p), 2.3, mel(-22.2, -22.38, c.p)]; return sur(c, "maria", p, 31, 0.44, 0.45, GROS); }),
  pl("QUE-4", "Dans sa main la lumière s'éteint doucement ; au bout de la rue, l'aube se lève sur tous les noms", (c, T, D) => { const d = N(c), k = k01(T, D + 0.5, K(d).fin - 0.4), e = k * k * (3 - 2 * k) * 0.35 + 0.65 * k, p: V3 = [mel(-0.4, 0.0, e), mel(1.95, 5.4, e), mel(-21.45, -10.6, e)]; const s: V3 = [mel(-0.03, 0, e), mel(2.12, 2.95, e), mel(MARIA_Z, -27, e)]; return { cam: vise(p, s, mel(37, 46, e), 0.5, mel(0.46, 0.5, e)), f: dist(p, tete(c, "maria")), cine: { ouverture: mel(0.00042, 0.0001, e), flou: mel(0.0055, 0.0016, e), bloom: mel(0.3, 0.26, e), expo: 1 } }; }),
];
