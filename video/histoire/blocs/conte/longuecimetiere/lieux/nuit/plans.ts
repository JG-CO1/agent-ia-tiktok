/** Lieu « nuit » : tous les plans des chapitres 4 et 5. La marche = cinq bouts du même mouvement, derrière lui, raccordés par un voile de brume (`voileA`). */
import type { Cam } from "../../../../maths";
import type { CtxGen } from "../../../../types";
import { PL, vise, type PlanLong } from "../../../atelier/longue";
import type { EtatA } from "../../../atelier/Scene";
import type { Donnees } from "../../../atelier/temps";
import { PI, lisse, mel, type V3 } from "../../../fleurs/poses";
import { centreCloche } from "../../commun";
import { COUPE, H, K, crescendo, deb, finDe, type Seg } from "./coupe";
import { lieuP, xPaire } from "./decor";
import { P_ADO, P_ENT, P_VIDE, iPaire, jeu } from "./jeu";
import { FACE_P } from "./objets";

const m = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
type Cine = NonNullable<EtatA["cine"]>; type Br = EtatA["brouillard"];
const PRES: Cine = { ouverture: 0.0006, flou: 0.006 }, MOYEN: Cine = { ouverture: 0.00032, flou: 0.0042 }, NET: Cine = { ouverture: 0.00008, flou: 0.0014 };
/** Étalonnage : la nuit (le bleu du Short), la cuisine jaune, les quatre dimanches. */
const TON: Record<string, { cine: Cine; brouillard: Br }> = {
  NUI: { cine: { bloom: 0.36, seuil: 1.2, chaud: -0.12, sat: 1.04, contraste: 1.06, vignette: 0.36, expo: 1.16 }, brouillard: ["#24345F", 34, 210] },
  CUI: { cine: { bloom: 0.28, seuil: 1.3, chaud: 0.05, sat: 1.08, vignette: 0.24 }, brouillard: ["#F6E8C4", 60, 320] },
  PRI: { cine: { bloom: 0.26, seuil: 1.32, chaud: 0.01, sat: 1.08, vignette: 0.2 }, brouillard: ["#DCEAF0", 70, 360] },
  AUT: { cine: { bloom: 0.32, seuil: 1.24, chaud: 0.05, sat: 1.06, vignette: 0.26 }, brouillard: ["#F0D8B0", 50, 260] },
  HIV: { cine: { bloom: 0.24, seuil: 1.34, chaud: -0.02, sat: 1.0, vignette: 0.24 }, brouillard: ["#E2EAF2", 40, 220] },
};
const ton = (s: Seg) => (s.startsWith("CUI") || s === "SOU-1" ? TON.CUI : s === "DIM-1" || s === "DIM-2" ? TON.PRI : s === "DIM-3" ? TON.AUT : s === "DIM-4" ? TON.HIV : TON.NUI);
type Rv = { cam: Cam; cine?: Cine; br?: Br };
const D = (c: CtxGen): Donnees => c.data as unknown as Donnees;
const pl = (id: Seg, titre: string, f: (c: CtxGen, k: number) => Rv): PlanLong => { const [, s, w] = COUPE.find((x) => x[0] === id)!, q = ton(id); return PL("nuit", `nuit-${id}`, titre, s, w, (c) => { const r = f(c, lisse(c.p)); return { cam: r.cam, brouillard: r.br ?? q.brouillard, cine: { ...q.cine, ...r.cine } } as EtatA; }); };
/** De `p` vers `s` (placé en sx, sy de l'écran), mise au point sur `s` ou `net`. */
const vue = (p: V3, s: V3, fov: number, sx: number, sy: number, cine: Cine = MOYEN, net?: V3, br?: Br): Rv => ({ cam: vise(p, s, fov, sx, sy), cine: { ...cine, focus: dist(p, net ?? s) }, br });
const CM = centreCloche("maman"), CP = centreCloche("petite");
/** Où il est, à l'instant du plan (la caméra le suit). */
const lui = (c: CtxGen): V3 => (jeu(D(c), c.T).find((a) => a.id === "moi")?.p ?? P_ADO) as V3;
/** L'orbite autour de lui, entre les deux cloches : angle à l'instant T ; elle s'arrête sur « frère ». */
const orbite = (d: Donnees, T: number): number => { const a = deb(d, "ENT-2"), b = K(d).frere, u = Math.min(1, Math.max(0, (T - a) / (b - a))), v = u < 0.94 ? u * 0.97 : 0.9118 + 0.0882 * (1 - (1 - (u - 0.94) / 0.06) ** 2); return mel(2.95, 1.48, v); };
const autour = (d: Donnees, T: number, r: number, h: number): V3 => { const a = orbite(d, T); return [P_ENT[0] + r * Math.sin(a), h, P_ENT[2] + r * Math.cos(a)]; };

export const PLANS: PlanLong[] = [
  // ================================================================= Chapitre 4 : la deuxième cloche
  pl("MIN-1", "Il était minuit : adossé au cercueil fermé, la lampe posée par terre, le cimetière tout bleu", (_c, k) => vue(m([9.0, 3.0, 4.6], [9.5, 2.8, 4.0], k), [15.6, 1.35, -4.4], 42, 0.6, 0.55, NET)),
  pl("MIN-2", "La brume au ras des tombes ; le chat noir assis dedans", (_c, k) => vue(m([4.6, 1.5, 2.6], [5.6, 1.35, 2.7], k), [11.9, 1.05, -2.8], 44, 0.56, 0.52, MOYEN)),
  pl("MIN-3", "La cloche de maman s'est remise à sonner : elle au premier plan, il lève la tête", (_c, k) => vue(m([12.4, 1.75, -5.2], [12.75, 1.7, -5.0], k), [16.0, 1.75, -5.15], 48, 0.5, 0.5, MOYEN)),
  pl("MIN-4", "Doucement, cette fois : il écoute", (_c, k) => vue(m([11.7, 2.0, -2.0], [12.1, 1.95, -2.3], k), [16.4, 1.2, -4.3], 38, 0.5, 0.54, MOYEN)),
  pl("NOT-1", "Quatre notes qui montent : quatre anneaux d'or, chacun plus haut", (_c, k) => vue(m([13.9, 1.15, 1.6], [14.2, 1.1, 0.9], k), m([15.5, 1.9, -5.9], [15.5, 2.3, -5.9], k), 42, 0.5, 0.51, MOYEN)),
  pl("NOT-2", "Il les connaît : ses lèvres suivent, sans un son", (_c, k) => vue(m([13.5, 1.95, -5.9], [13.75, 1.9, -5.7], k), [16.55, 1.45, -4.35], 40, 0.5, 0.52, MOYEN)),
  pl("BER", "C'était la berceuse : les quatre notes, seules dans le silence", (_c, k) => vue(m([8.9, 2.8, -4.6], [10.2, 2.35, -4.7], k), m([15.6, 1.75, -5.2], [15.8, 1.7, -5.1], k), 40, 0.5, 0.52, MOYEN)),
  pl("LA", "Et là… il se tourne vers le fond du cimetière", (_c, k) => vue(m([12.7, 1.9, -5.5], [12.9, 1.9, -5.3], k), [16.45, 1.4, -4.5], 38, 0.56, 0.52, MOYEN)),
  pl("REP", "Une autre cloche a répondu : tout le cimetière bleu, une onde ici, une autre, toute petite, là-bas", (_c, k) => vue(m([32.0, 13.0, 0.0], [30.9, 12.4, -0.8], k), [10.2, 0.4, -19.2], 48, 0.5, 0.54, NET)),
  pl("FON-1", "Tout au fond : de dos, il regarde vers le noir, et la petite lueur", (_c, k) => vue(m([20.6, 3.3, 1.8], [20.2, 3.2, 1.4], k), [13.4, 1.5, -9.2], 44, 0.5, 0.52, NET)),
  pl("FON-2", "Contre le mur, là où personne va jamais : le lierre, la brume, une lueur qui bat", (_c, k) => vue(m([10.8, 2.5, -11.6], [10.4, 2.3, -14.6], k), [5.4, 1.7, -32], 40, 0.5, 0.54, NET, undefined, ["#2C3E70", 9, 30])),
  pl("FON-3", "Elle jouait pas la même chose : il se lève", (_c, k) => vue(m([11.4, 1.9, -0.4], [11.7, 1.95, -0.8], k), [16.0, 1.5, -4.4], 42, 0.5, 0.5, MOYEN)),
  pl("FON-4", "Elle jouait la suite : les notes redescendent, au loin", (_c, k) => vue(m([18.9, 2.7, 2.4], [18.6, 2.75, 2.0], k), m([14.0, 2.2, -8.0], [13.8, 2.3, -8.4], k), 44, 0.5, 0.52, NET)),
  // ----------------------------------------------------------------- La marche
  pl("MAR-1", "Il prend sa lampe, et il la suit", (_c, k) => vue(m([19.8, 2.2, 1.0], [19.0, 2.4, 1.5], k), m([15.2, 1.05, -2.9], [13.0, 1.15, 0.0], k), 45, 0.5, 0.52, MOYEN)),
  pl("MAR-2", "La grande allée, derrière lui : la lampe ouvre la brume", (c) => { const p = lui(c); return vue([p[0] + mel(2.7, 2.2, c.p), mel(2.6, 2.4, c.p), p[2] + 6.0], [p[0] + 0.1, 1.6, p[2] - 1.2], 45, 0.46, 0.5, NET); }),
  pl("MAR-3", "La dame du banc, endormie : au passage, il lui remonte son châle", (_c, k) => vue(m([-13.2, 2.3, 18.2], [-13.6, 2.2, 18.5], k), [-18.0, 1.4, 22.7], 42, 0.5, 0.52, MOYEN)),
  pl("MAR-4", "La chapelle, le vitrail au-dessus de lui", (c) => { const p = lui(c); return vue([p[0] + mel(1.5, 1.1, c.p), mel(2.3, 2.4, c.p), p[2] + 6.2], [p[0] - 0.3, 1.9, p[2] - 1.6], 46, 0.52, 0.54, NET); }),
  pl("MAR-5", "Il passe derrière : la brume s'écarte sur un endroit qu'il avait jamais vu", (c, k) => { const p = lui(c); return vue(m([p[0] + 1.6, 2.6, p[2] + 6.0], [8.5, 3.0, -21.4], k), m([p[0] - 0.4, 1.6, p[2] - 2], [4.5, 1.1, -30.0], k), 44, 0.5, 0.52, NET); }),
  // ----------------------------------------------------------------- La tombe minuscule
  pl("TOM-1", "Un petit carré d'herbe, bien coupée, dans le rond de lumière", (_c, k) => vue(m([0.7, 3.7, -23.4], [1.1, 3.5, -23.9], k), [4.9, 0.95, -30.2], 40, 0.5, 0.54, NET)),
  pl("TOM-2", "Et au milieu, une tombe", (_c, k) => vue(m([2.3, 1.7, -26.6], [2.7, 1.65, -27.1], k), [5.7, 1.35, -31.6], 40, 0.5, 0.52, MOYEN)),
  pl("TOM-3", "Minuscule, sans nom : la petite cloche, grande comme sa main", (_c, k) => vue(m([1.6, 1.35, -31.0], [2.0, 1.25, -31.2], k), [5.8, 1.12, -31.7], 42, 0.5, 0.52, MOYEN)),
  pl("OBJ-1", "Quelqu'un s'en occupait : l'arrosoir, les cisailles, les galets blancs", (_c, k) => vue(m([0.9, 1.5, -26.9], [1.2, 1.4, -27.1], k), [4.4, 0.85, -30.4], 40, 0.5, 0.55, MOYEN)),
  pl("OBJ-2", "Des fleurs fraîches, les mêmes que dans leur cuisine", (_c, k) => vue(m([2.2, 1.25, -29.6], [2.5, 1.15, -29.8], k), [5.8, 0.95, -31.5], 38, 0.5, 0.52, MOYEN, [5.4, 0.6, -31.8])),
  pl("OBJ-3", "La petite cuillère", (_c, k) => vue(m([2.9, 3.1, -28.0], [3.1, 2.8, -28.3], k), m([5.9, 0.9, -31.1], [5.9, 0.9, -31.1], k), 46, 0.5, 0.45, MOYEN, [5.16, 0.1, -31.08])),
  pl("OBJ-4", "La lampe glisse : sur la pierre, des moufles", (_c, k) => vue(m([2.6, 1.9, -35.3], [1.7, 1.8, -35.3], k), m([4.7, 1.2, -31.4], [3.6, 1.1, -31.5], k), 46, 0.5, 0.5, MOYEN)),
  pl("OBJ-5", "Des toutes petites, des moyennes, des plus grandes : la rangée s'allonge", (c) => { const x = mel(xPaire(1), xPaire(9), (iPaire(D(c), c.T) - 1.2) / 8.4); return vue([x - 3.7, 1.75, -31.3], [x + 0.95, 1.22, -31.75], 50, 0.5, 0.5, MOYEN, [x, 0.5, -32.8]); }),
  pl("OBJ-6", "Une paire par hiver : toute la rangée", (_c, k) => vue(m([-5.0, 2.3, -35.2], [-4.6, 2.2, -35.2], k), [-0.7, 0.95, -32.2], 46, 0.5, 0.53, NET)),
  pl("OBJ-7", "Exactement les siennes : il les sort de sa poche", (_c, k) => vue(m([xPaire(11) + 1.9, 1.85, -35.35], [xPaire(11) + 1.6, 1.8, -35.3], k), [xPaire(11) + 0.1, 1.05, -32.1], 46, 0.5, 0.5, MOYEN)),
  // ----------------------------------------------------------------- La date
  pl("MOU-1", "La mousse, avec son doigt", (_c, k) => vue(m([7.7, 1.55, -28.9], [7.4, 1.5, -29.1], k), [4.4, 0.98, -31.95], 38, 0.5, 0.51, MOYEN)),
  pl("MOU-2", "Pas de nom : juste une date", (_c, k) => vue(m([5.5, 1.75, -27.9], [5.35, 1.6, -28.3], k), m([4.35, 1.1, -32.1], [4.4, 1.1, -32.1], k), 40, 0.5, 0.5, MOYEN)),
  pl("MOU-3", "« 12 MARS »", (_c, k) => vue(m([4.95, 1.05, -29.7], [4.85, 0.95, -30.2], k), [FACE_P[0] - 0.12, 0.8, FACE_P[2]], 36, 0.5, 0.48, MOYEN)),
  pl("MOU-4", "Et l'année… son visage", (_c, k) => vue(m([5.5, 1.95, -35.3], [5.3, 1.9, -35.2], k), [4.15, 1.12, -31.9], 44, 0.5, 0.5, MOYEN)),
  pl("MOU-5", "… c'était la sienne : tout seul dans la nuit bleue, devant la petite pierre", (_c, k) => vue(m([9.6, 3.4, -25.2], [11.6, 6.4, -22.6], k), m([4.5, 1.1, -31.8], [4.4, 1.2, -31.8], k), 40, 0.5, 0.53, NET)),

  // ================================================================= Chapitre 5 : le douze mars
  pl("PAS-1", "Des pas derrière lui : la petite porte, une lanterne dans la brume", (_c, k) => vue(m([6.8, 2.6, -35.3], [6.5, 2.5, -35.2], k), [3.9, 1.2, -29.8], 45, 0.53, 0.5, NET)),
  pl("PAS-2", "Monsieur Armand, avec sa lanterne", (c, k) => { const a = jeu(D(c), c.T).find((x) => x.id === "armand")!.p; return vue(m([8.9, 1.9, -31.2], [9.4, 1.9, -32.4], k), [a[0] - 0.2, 1.36, a[2]], 44, 0.54, 0.51, MOYEN); }),
  pl("PAS-3", "Il a vu la tombe", (_c, k) => vue(m([-0.9, 2.3, -27.0], [-0.4, 2.2, -27.3], k), [5.1, 1.45, -30.6], 40, 0.5, 0.51, NET)),
  pl("PAS-4", "Il a vu la lampe sur la date", (_c, k) => vue(m([4.2, 2.1, -24.2], [4.4, 2.0, -24.7], k), [5.7, 1.35, -30.6], 42, 0.5, 0.52, MOYEN, [4.8, 0.8, -32.2])),
  pl("PAS-5", "Et il a baissé les yeux : la casquette contre la poitrine", (_c, k) => vue(m([2.5, 2.1, -35.3], [2.9, 2.05, -35.2], k), [5.9, 1.2, -29.8], 46, 0.5, 0.5, MOYEN)),
  pl("ARM-1", "« Ta mère a eu deux enfants » : Armand parle, il l'écoute à genoux", (_c, k) => vue(m([9.1, 1.95, -34.6], [8.8, 1.9, -34.5], k), [5.6, 1.45, -30.3], 42, 0.5, 0.5, MOYEN)),
  pl("ARM-2", "« Un seul a respiré » : les deux hommes et la petite pierre, longtemps", (c) => { const k = 0.6 * lisse(c.p) + 0.4 * c.p; return vue(m([6.0, 2.4, -23.3], [5.8, 2.1, -24.7], k), [5.4, 1.3, -30.8], 43, 0.5, 0.53, NET); }),
  pl("FRE-1", "Un frère : la main sur la pierre", (_c, k) => vue(m([6.2, 1.9, -35.3], [5.9, 1.85, -35.25], k), [5.1, 1.1, -31.0], 47, 0.48, 0.5, MOYEN)),
  pl("FRE-2", "Arrivés ensemble, le même jour : assis à côté d'elle", (_c, k) => vue(m([5.6, 1.7, -26.4], [5.2, 1.65, -26.8], k), [4.0, 1.05, -31.5], 38, 0.5, 0.53, MOYEN)),
  pl("FRE-3", "Et lui, il l'avait jamais su", (_c, k) => vue(m([0.6, 1.9, -26.4], [0.9, 1.85, -26.7], k), [4.7, 1.3, -30.7], 42, 0.5, 0.51, MOYEN)),
  pl("FRE-4", "Pas en colère", (_c, k) => vue(m([6.4, 1.7, -24.9], [6.0, 1.7, -25.3], k), [4.9, 1.2, -30.9], 40, 0.48, 0.52, MOYEN)),
  pl("MOI-1", "« J'étais juste… à moitié » : lui à gauche ; à droite, la même place, vide, et la lumière qui y tombe", (_c, k) => vue(m([4.8, 1.9, -24.0], [4.8, 1.85, -24.5], k), [4.8, 1.35, -31.6], 38, 0.5, 0.52, NET)),
  pl("MOI-2", "Où était l'autre moitié : on glisse vers la place vide", (c, k) => { const u = lisse(Math.min(1, c.p * 1.1)); return vue(m([4.0, 1.9, -25.4], [7.2, 1.8, -25.9], u), m([3.9, 1.15, -31.5], [5.8, 1.2, -31.7], u), 40, mel(0.44, 0.5, k), 0.53, NET); }),
  pl("DEM", "« Pourquoi elle m'a rien dit ? »", (_c, k) => vue(m([4.8, 1.8, -24.0], [5.0, 1.75, -24.5], k), [5.75, 1.25, -30.9], 41, 0.5, 0.52, MOYEN)),
  pl("ESS", "« Elle a essayé »", (_c, k) => vue(m([0.2, 2.0, -26.9], [0.6, 1.95, -27.2], k), [5.5, 1.1, -31.0], 40, 0.5, 0.52, MOYEN)),
  // ----------------------------------------------------------------- La cuisine
  pl("CUI-1", "Chaque année, à ton anniversaire : maman se penche, elle ouvre la bouche", (_c, k) => vue(m([2.3, 2.95, 7.1], [2.2, 2.85, 6.8], k), [1.35, 1.6, 0.2], 38, 0.5, 0.5, MOYEN)),
  pl("CUI-2", "Il était si content, avec son gâteau", (_c, k) => vue(m([-2.4, 2.5, 4.6], [-2.1, 2.45, 4.3], k), [1.75, 1.6, 0.1], 40, 0.5, 0.5, MOYEN)),
  pl("CUI-3", "Elle osait pas : elle referme la bouche, et sourit", (_c, k) => vue(m([4.4, 2.5, 5.4], [4.1, 2.45, 5.1], k), [1.2, 1.75, -0.4], 38, 0.5, 0.48, MOYEN)),
  pl("SOU-1", "La part de trop : la troisième assiette, la chaise vide", (_c, k) => vue(m([2.9, 3.6, 5.1], [2.6, 3.4, 4.7], k), [1.45, 1.35, -0.7], 39, 0.5, 0.52, MOYEN, A(1.24, 1.2, -0.5))),
  // ----------------------------------------------------------------- Elle le lui avait dit cent fois
  pl("SOU-2", "Les moufles : toute la rangée, et lui, les siennes dans les mains", (_c, k) => vue(m([-4.9, 1.6, -31.2], [-4.5, 1.5, -31.3], k), [0.4, 0.95, -32.0], 40, 0.5, 0.54, NET)),
  pl("SOU-3", "La suite de la chanson : la petite cloche, quatre notes qui redescendent", (_c, k) => vue(m([7.9, 1.9, -35.0], [7.7, 1.8, -34.8], k), [5.2, 1.3, -31.9], 42, 0.5, 0.52, MOYEN)),
  pl("SOU-4", "Elle le lui avait dit cent fois : il regarde ses moufles, il comprend", (_c, k) => vue(m([3.6, 1.85, -24.0], [3.7, 1.8, -24.5], k), [5.5, 1.2, -31.0], 40, 0.5, 0.53, MOYEN)),
  pl("SOU-5", "C'est lui qui avait pas entendu", (_c, k) => vue(m([0.4, 1.9, -26.4], [0.8, 1.8, -26.8], k), [4.6, 1.2, -30.9], 40, 0.5, 0.52, MOYEN)),
  // ----------------------------------------------------------------- Les dimanches
  pl("DIM-1", "Tous les dimanches, au printemps : elle arrive avec ses fleurs jaunes", (_c, k) => vue(m([0.6, 1.9, -24.1], [0.9, 1.8, -24.3], k), m([6.1, 1.35, -28.2], [6.0, 1.3, -28.7], k), 42, 0.5, 0.52, NET)),
  pl("DIM-2", "En été, assise dans l'herbe, elle raconte sa semaine avec les mains", (_c, k) => vue(m([9.4, 2.0, -25.2], [9.0, 1.95, -25.6], k), [4.9, 1.05, -30.9], 40, 0.5, 0.53, NET)),
  pl("DIM-3", "En automne, les bêtises : elle rit ; Armand s'est arrêté pour l'écouter", (_c, k) => vue(m([1.2, 1.9, -34.6], [1.5, 1.85, -34.4], k), [6.4, 1.4, -28.6], 42, 0.5, 0.51, NET)),
  pl("DIM-4", "En hiver, elle pose les moufles neuves à côté des autres", (_c, k) => vue(m([xPaire(10) + 2.5, 1.8, -35.3], [xPaire(10) + 2.2, 1.75, -35.2], k), [xPaire(10) + 0.2, 1.05, -32.1], 46, 0.5, 0.5, MOYEN)),
  pl("LUI-1", "« Lui, il te connaît, tu sais »", (_c, k) => vue(m([9.9, 1.95, -25.2], [9.6, 1.9, -25.5], k), [6.2, 1.15, -31.1], 42, 0.5, 0.51, MOYEN)),
  pl("LUI-2", "« Y'a que toi qui le connais pas » : il regarde la petite pierre", (_c, k) => vue(m([4.5, 1.95, -23.7], [4.4, 1.85, -24.3], k), [5.6, 1.2, -31.0], 41, 0.5, 0.53, MOYEN)),
  // ----------------------------------------------------------------- Le moment vrai
  pl("CLO-1", "Les deux cloches de plus en plus fort : il est debout", (_c, k) => vue(m([9.9, 1.8, -23.4], [9.5, 1.75, -23.9], k), [6.4, 1.55, -29.6], 42, 0.5, 0.52, MOYEN)),
  pl("CLO-2", "Une devant la chapelle", (_c, k) => vue(m([21.0, 2.7, -2.0], [20.5, 2.6, -2.3], k), [14.7, 1.95, -7.0], 42, 0.5, 0.5, NET, CM)),
  pl("CLO-3", "Une derrière", (_c, k) => vue(m([7.6, 1.15, -35.2], [7.3, 1.15, -35.0], k), [5.3, 1.6, -31.6], 46, 0.5, 0.5, MOYEN, CP)),
  pl("CLO-4", "Comme deux personnes qui s'appellent dans le noir : les ondes se croisent au milieu de la nuit", (c) => { const k = 0.5 * lisse(c.p) + 0.5 * c.p; return vue(m([33.5, 15.0, -14.0], [30.5, 13.4, -15.0], k), [10.0, 0.4, -19.4], 46, 0.5, 0.54, NET); }),
  pl("ENT-1", "Il se met entre les deux", (_c, k) => vue(m([15.8, 2.0, -26.6], [15.4, 1.9, -26.0], k), [9.6, 1.5, -20.6], 44, 0.5, 0.52, NET)),
  pl("ENT-2", "Il prend sa respiration", (c) => { const d = D(c); return vue(autour(d, c.T, 5.7, 1.8), [P_ENT[0], 1.42, P_ENT[2]], 44, 0.5, 0.51, MOYEN); }),
  pl("ENT-3", "À voix haute, pour la première fois de sa vie : la caméra tourne autour de lui", (c) => { const d = D(c), T = c.T, u = (T - deb(d, "ENT-3")) / (finDe(d, "ENT-3") - deb(d, "ENT-3")); return vue(autour(d, T, mel(5.7, 5.4, lisse(u)), mel(2.7, 1.9, lisse(u))), [P_ENT[0], mel(1.3, 1.42, u), P_ENT[2]], 47, 0.5, 0.51, NET); }),
  pl("FRERE", "« J'ai un frère » : tout s'arrête sur le mot, les deux ondes se posent ensemble", (c) => { const d = D(c), T = c.T, u = Math.min(1, Math.max(0, (T - K(d).frere) / 3)); return vue(autour(d, T, mel(5.4, 7.0, lisse(u)), mel(1.9, 2.25, lisse(u))), [P_ENT[0], mel(1.42, 1.35, lisse(u)), P_ENT[2]], mel(45, 42, lisse(u)), 0.5, mel(0.49, 0.5, lisse(u)), MOYEN); }),
  pl("TUE-1", "Et les deux cloches se sont tues : la lumière est posée partout, comme de la neige", (_c, k) => vue(m([17.95, 2.2, -2.7], [17.8, 2.15, -2.9], k), [13.7, 1.75, -9.6], 42, 0.5, 0.52, NET)),
  pl("TUE-2", "En même temps : on monte, tout le cimetière dort", (c) => { const k = 0.45 * lisse(c.p) + 0.55 * c.p; return vue(m([19.5, 5.2, -21.6], [27.0, 12.4, -20.6], k), m([10.3, 1.4, -19.1], [10.0, 0.6, -19.3], k), 44, 0.5, 0.53, NET); }),
];
function A(x: number, y: number, z: number): V3 { return [x, y, z]; }
void PI; void H; void crescendo; void lieuP; void P_VIDE;
