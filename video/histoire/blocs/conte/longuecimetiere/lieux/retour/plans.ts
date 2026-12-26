/** Lieu « retour » : 16 plans (la dame du banc : 10 ; aujourd'hui : 6). Coupes sur les mots, un mouvement lent par plan, jamais deux fois le même cadre. */
import type { Cam } from "../../../../maths";
import type { CtxGen } from "../../../../types";
import { PL, vise, type PlanLong } from "../../../atelier/longue";
import type { EtatA } from "../../../atelier/Scene";
import { lisse, mel, type V3 } from "../../../fleurs/poses";
import { centreCloche } from "../../commun";
import { COUPE, type Seg } from "./coupe";
import { P_DAME } from "./jeu";
import { PRENOM } from "./objets";

const m = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
type Cine = NonNullable<EtatA["cine"]>;
const PRES: Cine = { ouverture: 0.0006, flou: 0.006 }, MOYEN: Cine = { ouverture: 0.00032, flou: 0.0042 }, NET: Cine = { ouverture: 0.00008, flou: 0.0014 };
type Ton = { cine: Cine; brouillard: EtatA["brouillard"] };
const TON: Record<"AUB" | "OR" | "RUE" | "JOU" | "SOI", Ton> = {
  AUB: { cine: { bloom: 0.32, seuil: 1.24, chaud: 0.03, sat: 1.08, vignette: 0.22 }, brouillard: ["#F4C8C0", 44, 250] },
  OR: { cine: { bloom: 0.32, seuil: 1.24, chaud: 0.04, sat: 1.1, vignette: 0.2 }, brouillard: ["#F6D8B4", 50, 270] },
  RUE: { cine: { bloom: 0.3, seuil: 1.26, chaud: 0.04, sat: 1.1, vignette: 0.24 }, brouillard: ["#F6D8B4", 40, 200] },
  JOU: { cine: { bloom: 0.24, seuil: 1.34, chaud: 0.01, sat: 1.12, vignette: 0.18 }, brouillard: ["#D8E8EE", 70, 360] },
  SOI: { cine: { bloom: 0.32, seuil: 1.24, chaud: 0.04, sat: 1.1, vignette: 0.22 }, brouillard: ["#F2DCB4", 60, 300] },
};
const ton = (s: Seg): Ton => (s === "VUE" || s === "MAN" ? TON.AUB : s === "POR" ? TON.RUE : s === "NOM" || s === "GRA" || s === "DIM" || s === "RAC" ? TON.JOU : s === "PAI" || s === "DEM" ? TON.SOI : TON.OR);
type Rv = { cam: Cam; cine?: Cine };
const pl = (id: Seg, titre: string, f: (c: CtxGen, k: number) => Rv): PlanLong => { const [, s, w] = COUPE.find((x) => x[0] === id)!, q = ton(id); return PL("retour", `retour-${id}`, titre, s, w, (c) => { const r = f(c, lisse(c.p)); return { cam: r.cam, brouillard: q.brouillard, cine: { ...q.cine, ...r.cine } } as EtatA; }); };
/** De `p` vers `s` (placé en sx, sy de l'écran), mise au point sur `s` ou `net`. */
const vue = (p: V3, s: V3, fov: number, sx: number, sy: number, cine: Cine = MOYEN, net?: V3): Rv => ({ cam: vise(p, s, fov, sx, sy), cine: { ...cine, focus: dist(p, net ?? s) } });
const CL = centreCloche("mari"), TETE_D: V3 = [P_DAME[0], 2.0, P_DAME[2]];

export const PLANS: PlanLong[] = [
  // ================================================================= La dame du banc se libère
  pl("VUE", "La dame du banc avait tout vu : elle contourne la fleur et vient vers lui", (_c, k) => vue(m([7.9, 2.2, 1.0], [8.7, 2.1, 0.6], k), [15.1, 1.3, -2.75], 36, 0.5, 0.53, MOYEN)),
  pl("MAN", "Elle lui prend la main, à deux mains", (_c, k) => vue(m([11.3, 2.4, -4.35], [11.7, 2.3, -4.25], k), [16.25, 1.42, -3.05], 42, 0.5, 0.52, PRES)),
  pl("TOU", "Main dans la main devant le banc : elle se tourne vers la tombe de son mari, sa cloche sonne toujours", (_c, k) => vue(m([-15.6, 3.2, 28.0], [-15.9, 3.0, 27.1], k), [-17.9, 1.3, 19.4], 36, 0.5, 0.53, MOYEN)),
  pl("POS", "Le portrait de son mari contre son cœur : des yeux turquoise qu'on n'oublie pas ; elle relève la tête", (_c, k) => vue(m([-21.0, 1.9, 15.5], [-20.8, 1.85, 15.9], k), [-18.7, 1.36, 20.2], 38.5, 0.5, 0.5, PRES)),
  pl("OSE", "Vus depuis la pierre : la question qu'elle n'avait jamais osé poser ; il serre sa main", (_c, k) => vue(m([-18.3, 3.0, 14.5], [-18.3, 2.8, 15.0], k), [-18.3, 1.35, 20.3], 36, 0.5, 0.52, MOYEN)),
  pl("QUI", "« Qui tu voulais me présenter ? » La cloche se balance au premier plan", (_c, k) => vue(m([-13.0, 2.3, 14.4], [-13.4, 2.2, 14.7], k), [-18.4, 1.45, 19.2], 30, 0.5, 0.52, MOYEN, TETE_D)),
  pl("ARR", "La cloche s'arrête net au milieu d'un balancement ; la dernière onde se pose à leurs pieds", (_c, k) => vue(m([-12.7, 0.85, 14.7], [-13.1, 0.8, 15.0], k), [-17.7, 1.45, 18.6], 42, 0.5, 0.52, NET, CL)),
  pl("RIR", "Elle rit et elle pleure : le premier vrai rire du film ; elle lève leurs deux mains", (_c, k) => vue(m([-21.0, 1.9, 15.0], [-20.85, 1.85, 15.35], k), [-18.3, 1.5, 20.3], 41, 0.5, 0.54, MOYEN)),
  pl("COU", "Elle court vers le village, à tout petits pas, le portrait brandi au-dessus de la tête", (_c, k) => vue(m([1.9, 1.7, 41.6], [1.8, 1.7, 42.6], k), [0.1, 1.75, 34.0], 40, 0.5, 0.5, NET)),
  pl("POR", "Une porte s'ouvre : la femme a les yeux du portrait", (_c, k) => vue(m([1.3, 2.2, 6.9], [1.1, 2.15, 6.2], k), [-0.72, 1.5, 0.5], 34, 0.5, 0.53, MOYEN)),
  // ================================================================= Aujourd'hui
  pl("NOM", "Aujourd'hui : derrière la chapelle, il finit de graver la petite pierre, puis il sourit", (_c, k) => vue(m([0.9, 2.55, -35.0], [1.4, 2.45, -34.8], k), [4.75, 1.05, -31.7], 42, 0.5, 0.53, MOYEN)),
  pl("GRA", "La main à plat sur le prénom : il est à lui ; on ne lit que la date", (_c, k) => vue(m([1.5, 2.0, -28.2], [1.8, 1.95, -28.6], k), [5.05, 1.18, -31.6], 42, 0.5, 0.53, MOYEN, PRENOM)),
  pl("DIM", "Tous les dimanches : l'été, l'automne, l'hiver, le même geste", (_c, k) => vue(m([3.7, 2.9, -35.2], [3.9, 2.75, -35.0], k), [4.3, 0.95, -30.8], 42, 0.5, 0.54, NET)),
  pl("RAC", "Il raconte sa semaine avec les mains ; Armand passe avec sa brouette et salue les trois", (_c, k) => vue(m([0.2, 2.3, -34.9], [0.5, 2.25, -34.7], k), [4.0, 1.3, -27.0], 44, 0.5, 0.52, NET)),
  pl("PAI", "Les chaussures pleines de terre sur le paillasson de maman", (_c, k) => vue(m([10.0, 1.5, 44.4], [10.5, 1.4, 44.1], k), [15.6, 1.4, 42.0], 38, 0.5, 0.5, MOYEN)),
  pl("DEM", "Une petite aux yeux turquoise lui demande pourquoi la cloche sonne ; il sourit. Au fond, la dame et la femme montent ensemble", (_c, k) => vue(m([16.4, 2.1, 46.4], [15.8, 1.95, 45.6], k), [12.0, 1.25, 40.2], 36, 0.5, 0.54, MOYEN)),
];
