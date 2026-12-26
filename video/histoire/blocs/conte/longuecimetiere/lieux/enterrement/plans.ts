/** Lieu « enterrement » : 28 plans (chapitre 3 : 18 ; le soir : 4 ; l'aube : 6). Les trois « CRE » ont le même cadre, les trois « REF » celui de la première image de la vidéo. */
import type { Cam } from "../../../../maths";
import type { CtxGen } from "../../../../types";
import { PL, vise, type PlanLong } from "../../../atelier/longue";
import type { EtatA } from "../../../atelier/Scene";
import { lisse, mel, type V3 } from "../../../fleurs/poses";
import { centreCloche } from "../../commun";
import { COUPE, type Seg } from "./coupe";
import { BAS } from "./decor";
import { P_DAME, P_SOIR } from "./jeu";

const m = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
type Cine = NonNullable<EtatA["cine"]>;
const PRES: Cine = { ouverture: 0.0006, flou: 0.006 }, MOYEN: Cine = { ouverture: 0.00032, flou: 0.0042 }, NET: Cine = { ouverture: 0.00008, flou: 0.0014 };
/** Étalonnage par passage ; `ORA` = celui de l'ouverture, à l'identique. */
const TON = {
  MAL: { cine: { bloom: 0.26, seuil: 1.3, chaud: 0.02, sat: 0.98, vignette: 0.3 }, brouillard: ["#E8DCC8", 60, 300] },
  BEA: { cine: { bloom: 0.22, seuil: 1.36, chaud: 0.01, sat: 1.12, contraste: 1.05, vignette: 0.18 }, brouillard: ["#D2E6F4", 80, 420] },
  BAS: { cine: { bloom: 0.32, seuil: 1.24, chaud: 0.05, sat: 1.06, contraste: 1.04, vignette: 0.26 }, brouillard: ["#E4C49C", 48, 250] },
  ORA: { cine: { bloom: 0.24, seuil: 1.3, chaud: -0.01, sat: 1.0, contraste: 1.06, vignette: 0.3 }, brouillard: ["#B4BCC2", 34, 190] },
  SOI: { cine: { bloom: 0.36, seuil: 1.18, chaud: 0.04, sat: 1.08, vignette: 0.34 }, brouillard: ["#C08A8C", 46, 250] },
  AUB: { cine: { bloom: 0.32, seuil: 1.24, chaud: 0.03, sat: 1.08, vignette: 0.22 }, brouillard: ["#F4C8C0", 44, 250] },
} satisfies Record<string, { cine: Cine; brouillard: EtatA["brouillard"] }>;
const ton = (s: Seg): { cine: Cine; brouillard: EtatA["brouillard"] } => (s === "MAL" ? TON.MAL : s === "CRE-2" || s === "REF-2" ? TON.BAS : ["CRE-3", "REF-3", "RIT", "DIT", "CHE"].includes(s) ? TON.ORA : s.startsWith("SOI") ? TON.SOI : s.startsWith("AUB") ? TON.AUB : TON.BEA) as { cine: Cine; brouillard: EtatA["brouillard"] };
type Rv = { cam: Cam; cine?: Cine };
const pl = (id: Seg, titre: string, f: (c: CtxGen, k: number) => Rv): PlanLong => { const [, s, w] = COUPE.find((x) => x[0] === id)!, q = ton(id); return PL("enterrement", `enterrement-${id}`, titre, s, w, (c) => { const r = f(c, lisse(c.p)); return { cam: r.cam, brouillard: q.brouillard, cine: { ...q.cine, ...r.cine } } as EtatA; }); };
/** De `p` vers `s` (placé en sx, sy de l'écran), mise au point sur `s` ou `net`. */
const vue = (p: V3, s: V3, fov: number, sx: number, sy: number, cine: Cine = MOYEN, net?: V3): Rv => ({ cam: vise(p, s, fov, sx, sy), cine: { ...cine, focus: dist(p, net ?? s) } });
const CM = centreCloche("maman");
/** Le cadre où l'on creuse : Armand, la fosse, le fils. */
const creuse = (k: number): Rv => vue(m([14.75, 2.6, 4.5], [14.55, 2.55, 4.2], k), [14.2, 1.35, -1.6], 48, 0.5, 0.51, MOYEN);
/** Le cadre où la terre se referme : celui de la toute première image, au nombre près. */
const refus = (p: number): Rv => { const k = 1 - (1 - Math.min(1, p)) ** 2; return vue(m([14.7, 0.46, 1.9], [14.6, 1.1, 0.9], k), m([14.6, 1.25, -5.2], [14.7, 1.5, -6.0], k), mel(56, 50, k), 0.5, mel(0.6, 0.56, k), NET); };

export const PLANS: PlanLong[] = [
  // ================================================================= Chapitre 3 : elle refuse
  pl("MAL", "Maman est tombée malade : la petite maison, la robe jaune seule sur le fil, le médecin qui s'éloigne, lui sur le seuil", (_c, k) => vue(m([6.9, 2.6, 48.0], [7.6, 2.5, 47.5], k), [14.4, 1.65, 43.2], 44, 0.52, 0.52, NET)),
  pl("MON", "Un mardi : le cortège en noir arrive sur la colline, le cercueil porté à quatre, parapluies fermés, sous un ciel bleu", (_c, k) => vue(m([-7.6, 2.9, 38.0], [-7.2, 2.8, 37.6], k), m([2.2, 1.35, 44.6], [1.2, 1.35, 42.4], k), 44, 0.5, 0.54, NET)),
  pl("VIL", "Tout le village était là : on descend du ciel bleu jusqu'à la foule en noir, tous les parapluies fermés", (_c, k) => vue(m([23.4, 7.4, -9.8], [22.0, 4.6, -8.6], k), m([13.6, 2.2, 1.0], [13.8, 1.5, 0.6], k), 50, 0.5, mel(0.62, 0.55, k), NET)),
  pl("DES", "Le cercueil fermé descend, tout doucement ; les cordes glissent dans les mains", (_c, k) => vue(m([14.9, 4.5, 4.7], [14.7, 4.2, 4.0], k), [14.15, 0.75, -3.0], 44, 0.5, 0.54, MOYEN)),
  pl("CRE-1", "Première fois, grand beau temps : Armand remet la terre, le fils regarde", (_c, k) => creuse(k)),
  pl("FLE", "Il pose les fleurs ; derrière lui, la cloche frémit", (_c, k) => vue(m([9.5, 2.5, 0.5], [9.95, 2.4, 0.05], k), [15.0, 1.1, -3.8], 38, 0.5, 0.53, MOYEN)),
  pl("CLO", "Sa cloche a sonné : à genoux, il lève la tête", (_c, k) => vue(m([11.9, 2.2, -4.3], [12.35, 2.15, -4.3], k), [15.75, 1.4, -5.05], 49, 0.5, 0.52, MOYEN)),
  pl("COU", "Un coup : tout le village la regarde", (_c, k) => vue(m([15.75, 4.3, -13.0], [15.6, 4.0, -12.2], k), [14.6, 1.6, -0.6], 44, 0.5, 0.48, NET)),
  pl("REF-1", "Première fois : la terre remonte d'un coup, les fleurs dessus (même cadre que la première image)", (c) => refus(c.p)),
  pl("PLU", "Jusqu'à recracher les fleurs : la gerbe monte, les parapluies s'ouvrent d'un seul mouvement", (_c, k) => vue(m([9.5, 3.4, -9.8], [9.9, 3.2, -9.2], k), [13.9, 2.0, 0.0], 50, 0.5, 0.56, NET)),
  pl("HAB", "Personne a crié. Ici, on a l'habitude : les pliants, le thermos, le tricot, sous les fleurs", (_c, k) => vue(m([13.4, 2.8, -4.9], [14.1, 2.7, -4.3], k), [14.4, 1.25, 2.6], 47, 0.5, 0.53, MOYEN)),
  pl("CRE-2", "Deuxième fois, soleil bas, nuages : il reprend sa pelle, il creuse", (_c, k) => creuse(k)),
  pl("REF-2", "Deuxième fois : la terre s'est refermée, plus vite", (c) => refus(c.p)),
  pl("CRE-3", "Troisième fois, gris orage : il creuse encore, deux fois plus vite", (_c, k) => creuse(k)),
  pl("REF-3", "Troisième fois : la première image de la vidéo, et la terre rend aussi la pelle", (c) => refus(c.p)),
  pl("RIT", "Trois fois : Armand rit presque, puis il voit le visage du fils", (_c, k) => vue(m([19.9, 2.6, 4.3], [19.4, 2.5, 3.9], k), [14.3, 1.4, -1.0], 40, 0.5, 0.52, MOYEN)),
  pl("DIT", "« Elle a quelque chose à te dire, mon garçon » : tous les deux, et entre eux la cloche qui sonne", (_c, k) => vue(m([15.9, 2.2, 5.0], [15.75, 2.15, 4.6], k), [15.65, 1.5, -1.0], 38, 0.5, 0.52, MOYEN)),
  pl("CHE", "« Cherche. » : la main sur l'épaule", (_c, k) => vue(m([18.1, 2.3, 4.0], [17.8, 2.25, 3.6], k), [15.8, 1.5, -1.1], 40, 0.5, 0.51, MOYEN)),

  // ================================================================= Le soir
  pl("SOI-1", "Le soir, la file redescend avec les lanternes, le village s'allume en bas", (_c, k) => vue(m([1.2, 7.8, 43.6], [1.8, 7.1, 44.8], k), [6.0, -6.6, 78], 46, 0.5, 0.56, NET)),
  pl("SOI-2", "Pas lui : il s'assoit par terre, à côté du cercueil", (_c, k) => vue(m([12.6, 2.5, 3.3], [12.9, 2.3, 2.8], k), [16.5, 1.1, -3.0], 42, 0.5, 0.53, MOYEN)),
  pl("SOI-3", "Comme au bord d'un lit, la main sur le couvercle : « maman… »", (_c, k) => vue(m([16.3, 1.85, 3.0], [16.5, 1.8, 2.6], k), [16.95, 0.95, -3.0], 38, 0.5, 0.52, PRES)),
  pl("SOI-4", "« … je comprends pas » : un dernier coup, l'onde se pose autour de lui comme de la neige ; tout le cimetière se vide", (c) => { const k = lisse(c.p) * 0.7 + 0.3 * c.p; return vue(m([13.2, 2.2, 3.4], [10.8, 4.8, 9.0], k), m([P_SOIR[0], 1.0, P_SOIR[2]], [15.7, 0.9, -4.4], k), 44, 0.5, mel(0.54, 0.56, k), NET); }),

  // ================================================================= Chapitre 6 : l'aube
  pl("AUB-1", "Au matin, tout le village remonte, en silence, des fleurs à la main", (_c, k) => vue(m([17.6, 3.5, 11.2], [17.3, 3.3, 10.8], k), m([7.6, 1.2, 5.9], [8.6, 1.25, 5.9], k), 44, 0.5, 0.53, NET)),
  pl("AUB-2", "Le soleil arrive à peine, entre eux deux", (_c, k) => vue(m([5.5, 2.15, 2.1], [6.0, 2.1, 2.0], k), [15.0, 1.6, 0.9], 42, 0.5, 0.54, NET)),
  pl("AUB-3", "Et la terre se referme sur maman", (_c, k) => vue(m([8.5, 4.9, -4.6], [9.1, 4.3, -4.3], k), [14.3, 0.75, -2.7], 46, 0.5, 0.53, MOYEN)),
  pl("AUB-4", "Toute seule, tout doucement, brin par brin : comme une couverture qu'on tire", (_c, k) => vue(m([14.35, 3.6, 4.9], [14.25, 3.2, 4.3], k), [14.1, 0.8, -4.0], 42, 0.5, 0.53, MOYEN)),
  pl("AUB-5", "Une fleur s'ouvre au milieu ; à genoux, il sourit", (_c, k) => vue(m([12.5, 1.7, 0.1], [12.8, 1.6, -0.4], k), [15.0, 0.95, -4.1], 42, 0.5, 0.54, MOYEN)),
  pl("AUB-6", "Elle avait refusé de partir sans nous présenter : la dame du banc, au premier plan, regarde", (_c, k) => vue(m([10.15, 2.6, 4.7], [10.4, 2.5, 4.2], k), [11.0, 1.25, -4.0], 48, 0.5, 0.52, MOYEN, P_DAME)),
];
