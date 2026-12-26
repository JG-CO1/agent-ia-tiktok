/** Lieu « colline » : 44 plans (ouverture 9, chapitre 1 : 35). Personnages entiers par défaut, caméra toujours en mouvement. */
import type { Cam } from "../../../../maths";
import type { CtxGen } from "../../../../types";
import { PL, vise, type PlanLong } from "../../../atelier/longue";
import type { EtatA } from "../../../atelier/Scene";
import type { Donnees } from "../../../atelier/temps";
import { lisse, mel, type V3 } from "../../../fleurs/poses";
import { FOSSES, centreCloche, ySol } from "../../commun";
import { COUPE, type Seg } from "./coupe";
import { COFFRE, FOUR } from "./decor";
import { ARM, BAS, MOI, essai } from "./jeu";

const D = (c: CtxGen) => c.data as Donnees;
const m = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
type Cine = NonNullable<EtatA["cine"]>;
const PRES: Cine = { ouverture: 0.0006, flou: 0.006 }, MOYEN: Cine = { ouverture: 0.00032, flou: 0.0042 }, NET: Cine = { ouverture: 0.00008, flou: 0.0014 };
/** Étalonnage par passage. */
const TON: Record<string, { cine: Cine; brouillard: EtatA["brouillard"] }> = {
  OUV: { cine: { bloom: 0.24, seuil: 1.3, chaud: -0.01, sat: 1.0, contraste: 1.06, vignette: 0.3 }, brouillard: ["#B4BCC2", 34, 190] },
  OR: { cine: { bloom: 0.3, seuil: 1.3, chaud: 0.04, sat: 1.1, vignette: 0.24 }, brouillard: ["#F4D2A4", 60, 330] },
  BOU: { cine: { bloom: 0.34, seuil: 1.22, chaud: 0.08, sat: 1.14, vignette: 0.28 }, brouillard: ["#FFC890", 46, 240] },
  COC: { cine: { bloom: 0.3, seuil: 1.26, chaud: 0.05, sat: 1.12, vignette: 0.28 }, brouillard: ["#F4BCA4", 46, 240] },
  LUC: { cine: { bloom: 0.26, seuil: 1.28, chaud: -0.05, sat: 1.06, vignette: 0.3 }, brouillard: ["#A8BCD8", 50, 300] },
  NUI: { cine: { bloom: 0.38, seuil: 1.15, chaud: 0, sat: 1.1, vignette: 0.34 }, brouillard: ["#3A4E80", 40, 220] },
  BAN: { cine: { bloom: 0.26, seuil: 1.34, chaud: 0.02, sat: 1.08, vignette: 0.22 }, brouillard: ["#E8E0D0", 60, 280] },
};
const ton = (c: CtxGen, id: Seg) => { const p = id.slice(0, 3); return p === "COL" || p === "ATT" || p === "MAI" ? TON.OR : p === "CHE" ? TON.BOU : id === "BOU-3" || (id === "LUC-3" && essai(D(c), Math.round(c.T * 30) / 30) === 2) ? TON.NUI : TON[p]; };
type Rv = { cam: Cam; cine?: Cine; fx?: EtatA["fx"] };
const pl = (id: Seg, titre: string, f: (c: CtxGen, k: number) => Rv): PlanLong => { const [, s, w] = COUPE.find((x) => x[0] === id)!; return PL("colline", `colline-${id}`, titre, s, w, (c) => { const r = f(c, lisse(c.p)), q = ton(c, id); return { cam: r.cam, fx: r.fx, brouillard: q.brouillard, cine: { ...q.cine, ...r.cine } } as EtatA; }); };
/** De `p` vers `s` (placé en sx, sy de l'écran), mise au point sur `s` ou `net`. */
const vue = (p: V3, s: V3, fov: number, sx: number, sy: number, cine: Cine = MOYEN, net?: V3): Rv => ({ cam: vise(p, s, fov, sx, sy), cine: { ...cine, focus: dist(p, net ?? s) } });
const B = FOSSES.b, CM = centreCloche("maman"), CB = centreCloche("b");

export const PLANS: PlanLong[] = [
  // ================================================================= Ouverture : gris orage
  pl("OUV-1", "Première image : à ras de terre, la terre remonte d'un coup et crache les fleurs blanches vers nous ; au-dessus, la cloche se balance toute seule", (c) => { const k = 1 - (1 - Math.min(1, c.p)) ** 2; return vue(m([14.7, 0.46, 1.9], [14.6, 1.1, 0.9], k), m([14.6, 1.25, -5.2], [14.7, 1.5, -6.0], k), mel(56, 50, k), 0.5, mel(0.6, 0.56, k), NET); }),
  pl("OUV-2", "Les fleurs de maman : elles retombent en pluie autour de son portrait", (_c, k) => vue(m([14.5, 2.0, -1.6], [15.0, 2.1, -2.3], k), m([16.4, 1.7, -7.0], [16.7, 1.75, -7.0], k), 46, 0.5, 0.52, MOYEN)),
  pl("OUV-3", "Pour la troisième fois : trente personnes en noir reculent d'un pas, ensemble", (_c, k) => vue(m([13.4, 2.5, -5.2], [14.2, 2.55, -4.4], k), [14.1, 1.3, 3.6], 61, 0.5, 0.51, MOYEN)),
  pl("OUV-4", "Personne y touche : la cloche au milieu, tout le monde loin d'elle", (_c, k) => vue(m([10.4, 5.6, -11.8], [11.6, 5.3, -11.6], k), [14.8, 1.2, -2.6], 46, 0.5, 0.55, NET)),
  pl("OUV-5", "La cloche sonne toute seule : les ondes dorées s'ouvrent dans l'air gris", (_c, k) => vue(m([13.6, 1.8, -2.4], [14.2, 1.85, -3.0], k), [CM[0] - 0.4, CM[1] - 0.1, CM[2]], 42, 0.5, 0.47, MOYEN)),
  pl("OUV-6", "Le fossoyeur enlève sa casquette, la terre fume autour de ses bottes", (_c, k) => vue(m([15.9, 2.2, 1.6], [15.3, 2.15, 1.4], k), [ARM[0] + 0.2, 1.42, ARM[2]], 44, 0.45, 0.5, MOYEN)),
  pl("OUV-7", "« Ta mère refuse » : lui, le fils, et la tombe entre eux", (_c, k) => vue(m([14.6, 2.25, 3.4], [14.3, 2.2, 3.0], k), [14.1, 1.4, -1.6], 48, 0.5, 0.5, MOYEN)),
  pl("OUV-8", "Dans ce cimetière : le fils, l'assemblée et l'arche derrière lui", (_c, k) => vue(m([13.3, 2.3, -5.0], [13.7, 2.3, -4.6], k), [MOI[0] - 0.1, 1.42, MOI[2]], 42, 0.45, 0.5, MOYEN)),
  pl("OUV-9", "Peuvent refuser leur enterrement : on s'élève au-dessus de la cloche de maman, tout le cimetière apparaît (carton-titre)", (c) => { const k = lisse(Math.min(1, c.t / Math.max(1, c.d))); return vue(m([15.3, 2.5, -2.0], [16.6, 11.6, 11.6], k), m([CM[0], CM[1], CM[2]], [11.6, 0.8, -7.0], k), mel(44, 50, k), 0.5, mel(0.5, 0.56, k), NET); }),

  // ================================================================= Chapitre 1 : la colline
  pl("COL-1", "Du village à l'arche en un seul mouvement : les toits, le chemin qui serpente, la colline, l'arche", (c) => { const k = lisse(Math.min(1, c.p)) * 0.86 + 0.14 * c.p, z = mel(173, 45.5, k), q = (1 - k) ** 1.4; return vue([mel(1.6, -20, q), ySol(0, z) + 5 * q + mel(4.4, 13.5, Math.sin(Math.PI * Math.min(1, k * 1.05)) * 0.55 + 0.45 * q), z], m([2, -8, 72], [0, 5.4, 28], k), mel(50, 46, k), 0.5, mel(0.44, 0.5, k), NET); }),
  pl("COL-2", "Sur chaque tombe, une petite cloche : cent cloches dans le vent, muettes", (_c, k) => vue(m([7.6, 3.5, 25.2], [9.4, 3.3, 24.6], k), m([18, 1.5, 15], [19.6, 1.5, 14.6], k), 46, 0.5, 0.52, NET)),
  pl("COL-3", "On l'enterre comme partout : quelques amis en noir, Armand referme la terre", (_c, k) => vue(m([-15.0, 2.9, 4.6], [-15.4, 2.7, 3.9], k), [-15.6, 1.2, -3.6], 46, 0.5, 0.54, MOYEN)),
  pl("COL-4", "Si la cloche se tait : un oiseau se pose dessus", (_c, k) => vue(m([-12.5, 1.9, -1.9], [-12.9, 1.95, -2.5], k), [CB[0] - 0.6, CB[1] - 0.25, CB[2]], 42, 0.52, 0.5, MOYEN)),
  pl("COL-5", "Mais si elle sonne : l'oiseau s'envole, l'onde s'ouvre", (_c, k) => vue(m([-18.7, 1.9, -1.0], [-18.2, 1.95, -1.5], k), [CB[0] - 0.7, CB[1] - 0.15, CB[2]], 44, 0.5, 0.48, MOYEN)),
  pl("COL-6", "La terre remonte toute seule, comme une pâte qui lève", (_c, k) => vue(m([-13.4, 1.25, 0.7], [-13.8, 1.35, 0.2], k), [B.x + 0.2, 0.85, B.z - 0.8], 48, 0.5, 0.52, MOYEN)),
  pl("ATT-1", "Et faut attendre : Armand sur sa brouette, le petit sur son seau, un sandwich pour deux", (_c, k) => vue(m([-17.4, 2.5, 3.0], [-16.8, 2.4, 2.4], k), [-12.7, 1.15, -3.6], 46, 0.5, 0.54, MOYEN)),
  pl("ATT-2", "Monsieur Armand, le vieux fossoyeur : deux doigts à la casquette", (_c, k) => vue(m([-14.1, 2.05, 1.7], [-13.9, 2.0, 1.3], k), [-11.7, 1.42, -3.3], 44, 0.48, 0.52, MOYEN)),
  pl("ATT-3", "« Un mort qui refuse… » : il se tourne vers le petit", (_c, k) => vue(m([-10.0, 2.2, 2.3], [-10.3, 2.15, 1.9], k), [-11.6, 1.3, -3.3], 42, 0.5, 0.52, MOYEN)),
  pl("ATT-4", "« … a encore quelque chose à dire » : la cloche entre eux et nous", (_c, k) => vue(m([-15.2, 2.35, 2.1], [-14.6, 2.25, 1.5], k), [-12.0, 1.25, -3.5], 46, 0.52, 0.53, MOYEN)),
  pl("CHE-1", "Alors on cherche quoi : une oreille sur la pierre, une loupe, un sabot, tout le monde s'y met", (_c, k) => vue(m([14.0, 3.0, 23.6], [14.6, 2.9, 23.0], k), [14.2, 1.2, 15.2], 46, 0.5, 0.53, MOYEN)),

  // ================================================================= Premier refus : orange
  pl("BOU-1", "Le boulanger : sa tombe, sa toque de pierre, sa femme les poings sur les hanches", (_c, k) => vue(m([16.9, 2.4, 20.2], [16.4, 2.3, 19.7], k), [13.1, 1.4, 14.8], 42, 0.5, 0.53, MOYEN)),
  pl("BOU-2", "Trois jours, trois nuits : la cloche s'affole, elle se bouche les oreilles", (_c, k) => vue(m([12.0, 2.5, 21.6], [12.3, 2.4, 20.9], k), [12.9, 1.45, 14.6], 44, 0.5, 0.52, MOYEN)),
  pl("BOU-3", "Trois jours ! Le village en chemise de nuit", (_c, k) => vue(m([0.6, 2.35, 18.9], [0.2, 2.3, 18.3], k), [0, 1.45, 10.7], 44, 0.5, 0.53, MOYEN)),
  pl("BOU-4", "Sa femme fouille le fournil : tout vole hors du coffre", (_c, k) => vue(m([1.6, 2.6, 7.6], [0.9, 2.5, 7.0], k), [COFFRE[0], 1.75, COFFRE[2] - 0.6], 46, 0.5, 0.54, MOYEN)),
  pl("BOU-5", "Cachée dans un sabot : la recette lui tombe dans la main", (_c, k) => vue(m([2.0, 2.1, 6.0], [2.2, 2.05, 5.5], k), [2.7, 1.5, 1.2], 44, 0.5, 0.52, MOYEN)),
  pl("BOU-6", "Et puis plus rien : elle croque, la cloche s'arrête net", (_c, k) => vue(m([16.0, 2.25, 19.4], [15.7, 2.2, 19.1], k), [13.1, 1.45, 14.9], 42, 0.5, 0.52, MOYEN)),

  // ================================================================= Deuxième refus : rouge
  pl("COC-1", "Madame Rose : un couvercle rouge tressaute sur sa tombe ; derrière la pierre, quelqu'un se cache", (_c, k) => vue(m([25.2, 2.5, 2.2], [25.8, 2.4, 1.4], k), [27.15, 1.3, -5.4], 46, 0.5, 0.53, MOYEN)),
  pl("COC-2", "Prêtée à sa voisine : la cocotte énorme sur le feu, elle se fige", (_c, k) => vue(m([-1.4, 2.7, 6.8], [-0.7, 2.6, 6.1], k), [FOUR[0], 1.65, FOUR[2] - 0.4], 44, 0.5, 0.53, MOYEN)),
  pl("COC-3", "La voisine la rend : à deux, à bout de bras, jusqu'à la tombe", (_c, k) => vue(m([32.3, 2.6, -5.6], [31.8, 2.5, -5.4], k), [27.0, 1.2, -2.6], 46, 0.5, 0.53, MOYEN)),
  pl("COC-4", "Le couvercle retombe, la cloche s'arrête dans la seconde", (_c, k) => vue(m([23.0, 2.6, -8.4], [23.4, 2.5, -8.0], k), [27.2, 1.25, -3.6], 46, 0.5, 0.52, MOYEN)),

  // ================================================================= Troisième refus : bleu
  pl("LUC-1", "Le vieux Lucien : sa tombe regarde l'arche ; Armand et le petit guettent la grille", (_c, k) => vue(m([-13.6, 2.7, 11.3], [-13.0, 2.6, 11.7], k), [-7.6, 1.5, 18.2], 46, 0.5, 0.52, MOYEN)),
  pl("LUC-2", "Son frère, tout en bas : poings sur les hanches, il lui tourne le dos ; la cloche sonne là-haut", (_c, k) => vue(m([BAS[0] - 2.2, BAS[1] + 1.35, BAS[2] + 5.4], [BAS[0] - 1.7, BAS[1] + 1.3, BAS[2] + 4.9], k), [BAS[0], BAS[1] + 1.5, BAS[2]], 54, 0.4, 0.62, NET)),
  pl("LUC-3", "Deux semaines pour monter : la pluie, il redescend ; le soleil, il souffle ; la nuit, il monte", (_c, k) => vue(m([-0.6, ySol(0, 62) + 3.0, 67.0], [-0.1, ySol(0, 62) + 3.1, 66.5], k), [8.4, ySol(0, 59) + 1.6, 59], 44, 0.5, 0.55, NET)),
  pl("LUC-4", "Enfin il pose la main sur la pierre", (_c, k) => vue(m([-8.0, 2.4, 20.6], [-8.4, 2.35, 20.1], k), [-10.4, 1.4, 15.4], 42, 0.48, 0.52, MOYEN)),

  // ================================================================= La dame du banc
  pl("BAN-1", "La dame du banc, de dos, face à la pierre et à la cloche", (_c, k) => vue(m([-14.8, 2.7, 27.6], [-15.4, 2.6, 26.8], k), [-18.0, 1.3, 19.8], 42, 0.5, 0.53, MOYEN)),
  pl("BAN-2", "Un an : le même banc, l'hiver, le printemps, l'été ; le calendrier s'épaissit", (_c, k) => vue(m([-14.3, 2.35, 16.3], [-14.6, 2.25, 16.8], k), [-18.2, 1.1, 21.0], 42, 0.5, 0.54, MOYEN)),
  pl("BAN-3", "Tous les jours, elle vient s'asseoir devant la tombe de son mari", (_c, k) => vue(m([-11.6, 2.5, 19.4], [-12.2, 2.4, 19.4], k), [-17.6, 1.2, 19.4], 47, 0.5, 0.54, MOYEN)),
  pl("BAN-4", "Et tous les jours, la cloche sonne", (_c, k) => vue(m([-13.5, 2.4, 13.4], [-13.8, 2.35, 13.8], k), [-17.6, 1.4, 18.6], 46, 0.5, 0.5, MOYEN)),
  pl("BAN-5", "Elle a tout essayé : des fleurs, une partition", (_c, k) => vue(m([-13.4, 2.4, 17.4], [-13.8, 2.35, 17.6], k), [-17.7, 1.4, 19.6], 44, 0.5, 0.53, MOYEN)),
  pl("BAN-6", "Un poisson rouge", (_c, k) => vue(m([-21.9, 2.3, 15.2], [-21.6, 2.25, 15.6], k), [-18.0, 1.35, 19.4], 42, 0.5, 0.52, MOYEN)),
  pl("BAN-7", "Une danse ; la cloche sonne toujours", (_c, k) => vue(m([-12.4, 2.8, 13.4], [-12.9, 2.7, 13.7], k), [-17.6, 1.35, 18.6], 46, 0.5, 0.53, MOYEN)),

  // ================================================================= La règle
  pl("MAI-1", "Une seule règle : le panneau, Armand, le petit", (_c, k) => vue(m([-0.7, 2.4, 30.0], [-1.0, 2.35, 29.6], k), [-3.0, 1.5, 25.0], 52, 0.5, 0.52, MOYEN)),
  pl("MAI-2", "Le petit tend la main vers la cloche ; celle d'Armand la retient, doucement", (_c, k) => vue(m([1.0, 2.4, 17.7], [0.55, 2.15, 18.5], k), [-1.85, 1.4, 21.9], mel(46, 42, k), 0.5, 0.52, MOYEN)),
  pl("MAI-3", "Une cloche, ça s'écoute : tous les deux, l'oreille tendue ; on s'élève, cent cloches dans l'or du soir", (c) => { const k = lisse(Math.min(1, c.p)); return vue(m([3.2, 2.1, 20.6], [8.6, 11.0, 24.0], k), m([-1.6, 1.4, 21.8], [-4.6, 0.3, 12.5], k), mel(42, 54, k), 0.5, mel(0.52, 0.54, k), NET); }),
];
