/** Lieu « cannes » — les plans du chapitre 2 (89,1 → 160 s). Caméra, mise au point, étalonnage. Personnages entiers par défaut (corrections du 23 décembre) : réglages dans cadres.ts. */
import { recadrer } from "../../../../cadrage";
import type { Cam } from "../../../../maths";
import type { CtxGen } from "../../../../types";
import { PL, vise, type PlanLong } from "../../../atelier/longue";
import type { Donnees } from "../../../atelier/temps";
import { point } from "../../commun";
import { RECADRES } from "./cadres";
import { COUPE, K, type Seg } from "./coupe";
import { BANC, CUIS } from "./decor";
import { jeu } from "./jeu";
import { dist, k01, lisse, m3, mel, secoue, sur, type V3 } from "./outils";
import { P1, P3, PB, balleB, s1, s3, sB } from "./trajets";

const D = (c: CtxGen) => c.data as Donnees;
const BX = BANC[0];
const tete = (c: CtxGen, id = "yazid", T = c.T): V3 => { const a = jeu(D(c), T).find((x) => x.id === id); return a ? point(a, "tete") : [0, 2, 0]; };
type Cine = Record<string, unknown>;
const TON = { bloom: 0.24, seuil: 1.35, chaud: 0.05, sat: 1.1, vignette: 0.26 };
const GROS = { ...TON, ouverture: 0.0011, flou: 0.0095 }, MOYEN = { ...TON, ouverture: 0.0004, flou: 0.0055 }, NET = { ...TON, ouverture: 0.0001, flou: 0.0016 };
const vue = (p: V3, s: V3, fov: number, sx: number, sy: number, cine: Cine, net?: V3): { cam: Cam; cine: Cine } => ({ cam: vise(p, s, fov, sx, sy), cine: { ...cine, focus: dist(p, net ?? s) } });
const choc = (q: { cam: Cam; cine: Cine }, T: number, t: number[], a = 0.05): { cam: Cam; cine: Cine } => ({ ...q, cam: secoue(q.cam, T, t, a) });

const VUES: Record<Seg, [string, (c: CtxGen, k: ReturnType<typeof K>, u: number) => object]> = {
  "ARR-1": ["Il arrive, valise à la main", (c, _k, u) => { const h = tete(c); return vue([mel(4.6, 3.9, u), mel(1.15, 1.75, u), mel(3.2, 2.4, u)], [h[0] + 0.2, h[1] - 0.45, h[2] - 0.5], 46, 0.5, 0.46, { ...NET, flou: 0.003 }, h); }],
  "ARR-2": ["Là-bas, c'est Yazid", (c, _k, u) => { const h = tete(c); return vue([mel(2.85, 2.55, u), mel(2.12, 2.16, u), mel(-1.75, -1.9, u)], [mel(0.35, 0.28, u), 2.0, mel(-3.6, -3.45, u)], 38, 0.5, 0.46, { ...GROS, ouverture: 0.0007 }, h); }],
  "FRI-1": ["La chambre d'accueil", (c, _k, u) => { const h = tete(c); return vue([mel(-2.68, -2.62, u), mel(1.55, 1.62, u), mel(3.12, 2.95, u)], [mel(-0.85, -0.7, u), 1.36, 0.3], 58, 0.5, 0.49, { ...MOYEN }, h); }],
  "FRI-2": ["Le plat géant", (c, k, u) => choc(vue([mel(0.35, 0.15, u), mel(2.05, 1.95, u), mel(3.75, 3.2, u)], [mel(0.85, 0.5, u), 1.62, -0.9], 46, 0.5, 0.48, { ...MOYEN, ouverture: 0.0002 }, tete(c)), c.T, [k.plat], 0.05)],
  "FRI-3": ["Derrière la montagne de frites", (c, _k, u) => { const h = tete(c); return vue([mel(1.3, 1.2, u), mel(2.14, 2.18, u), mel(2.05, 1.85, u)], [h[0] + 0.3, mel(1.68, 1.72, u), h[2] + 0.3], 34, 0.5, 0.44, { ...MOYEN }, h); }],
  "FRI-4": ["Une par une", (c, _k, u) => vue([mel(-2.35, -2.15, u), mel(2.85, 2.72, u), mel(2.05, 1.9, u)], [CUIS.pain[0] + 0.2, 1.42, CUIS.pain[2] - 0.15], 45, 0.5, 0.5, { ...MOYEN, ouverture: 0.0002 }, tete(c))],
  "FRI-5": ["L'énorme bouchée", (c, k, u) => { const h = tete(c); return choc(vue([mel(-0.55, -0.4, u), mel(1.78, 1.86, u), mel(1.5, 1.25, u)], [h[0] + 0.08, mel(1.72, 1.78, u), h[2] + 0.2], 40, 0.48, 0.45, { ...GROS, ouverture: 0.0007 }, [h[0], h[1], h[2] + 0.4]), c.T, [k.jure - 0.1], 0.035); }],
  "FRI-6": ["Tous les jeunes hébergés", (_c, _k, u) => { const v = lisse(k01(u, 0, 0.8)); return vue([mel(-1.7, 1.7, v), mel(2.05, 1.95, v), mel(1.5, 2.85, v)], [mel(-2.0, 2.75, v), mel(2.12, 1.47, v), mel(-2.1, -1.5, v)], 46, 0.5, 0.47, { ...NET }); }],
  "FRI-7": ["Le seul qui a gardé contact", (c, _k, u) => { const h = tete(c, "mere"); return vue([mel(2.75, 2.85, u), mel(1.95, 2.0, u), mel(2.55, 2.2, u)], [mel(3.3, 3.0, u), 1.8, -0.85], 43, 0.5, 0.46, { ...MOYEN }, h); }],
  "FRI-8": ["Le seul", (c, _k, u) => { const h = tete(c, "mere"); return vue([mel(3.0, 3.02, u), 2.12, mel(1.35, 1.12, u)], [h[0] + 0.08, h[1] - 0.06, h[2]], 33, 0.5, 0.45, { ...GROS }, [h[0], h[1], h[2] + 0.38]); }],
  "SUS-1": ["Sur le terrain", (c, _k, u) => { const s = s1(D(c), c.T), q = sur(P1, s + 4.3), h = tete(c); return vue([q.x + mel(1.2, 0.5, u), mel(0.42, 0.62, u), q.z], [mel(h[0], q.x, 0.18), 1.32, h[2]], 48, 0.5, 0.47, { ...MOYEN, ouverture: 0.0003 }, h); }],
  "SUS-2": ["Les autres te mettent des coups", (c, k, u) => { const h = tete(c), g = k01(c.T, k.choc, k.choc + 0.6); return choc(vue([mel(-1.7, -0.9, u), mel(0.75, 0.42, g), h[2] + mel(5.0, 3.0, g)], [mel(h[0] + 0.35, 0.15, g), mel(1.3, 0.8, g), h[2]], mel(46, 42, g), 0.5, 0.48, { ...MOYEN, ouverture: 0.0003 }, h), c.T, [k.choc, k.choc + 0.5], 0.12); }],
  "SUS-3": ["Et lui, il les rend", (c, k, u) => { const h = tete(c), g = k01(c.T, k.rend - 0.42, k.rend + 0.16); return choc(vue([mel(mel(-0.35, -0.5, u), 5.0, g), mel(1.2, 1.55, g), mel(6.35, 4.9, g)], [mel(0.15, 1.9, g), mel(mel(h[1], 1.75, 0.4), 1.5, g), mel(h[2], 1.5, g)], mel(42, 46, g), 0.48, 0.45, { ...GROS, ouverture: 0.0007 }, h), c.T, [k.rend + 0.42], 0.09); }],
  "SUS-3B": ["Le carton", (c, k, u) => choc(vue([mel(-0.75, -0.6, u), 1.2, mel(3.5, 3.1, u)], [-0.2, 2.42, 0.1], 46, 0.5, 0.46, { ...MOYEN }, tete(c, "arbitre")), c.T, [k.susp[0] - 0.42], 0.05)],
  "SUS-4": ["Suspendu (soleil)", (_c, _k, u) => vue([BX + mel(4.5, 4.3, u), 1.65, 1.35], [BX, 1.3, -0.12], 40, 0.5, 0.48, { ...MOYEN })],
  "SUS-5": ["Suspendu (pluie)", (_c, _k, u) => vue([BX + mel(9.3, 9.0, u), 2.1, 2.5], [BX, 1.35, -0.1], 40, 0.5, 0.49, { ...NET, sat: 0.85 })],
  "SUS-6": ["Encore suspendu (neige)", (_c, _k, u) => vue([BX + mel(12.6, 13.8, u), mel(2.7, 2.95, u), 3.7], [BX, 1.4, 0], 40, 0.5, 0.52, { ...NET, sat: 0.9 })],
  "LAC-1": ["Guy Lacombe arrive", (c, _k, u) => { const h = tete(c); return vue([BX + mel(3.1, 2.9, u), mel(1.55, 1.7, u), mel(3.3, 3.05, u)], [BX + 0.55, 1.72, mel(-0.2, -0.1, u)], 45, 0.5, 0.46, { ...MOYEN }, h); }],
  "LAC-2": ["Deux dos et le terrain", (_c, _k, u) => vue([BX - mel(3.3, 2.9, u), mel(2.15, 2.0, u), mel(0.5, 0.2, u)], [BX + 0.2, 1.62, 0.05], 48, 0.5, 0.52, { ...MOYEN, ouverture: 0.0002 })],
  "LAC-3": ["Toute ta carrière : le banc s'allonge", (c, k) => { const g = k01(c.T, k.stretch - 0.05, k.stretch + 1.9), h = tete(c, "lacombe"); return vue(m3([BX + 2.5, 1.85, 1.2], [BX + 3.0, 2.75, 5.2], g), m3([h[0], h[1] - 0.18, h[2] + 0.25], [BX - 0.1, 1.0, -7.5], g), mel(40, 56, g), 0.5, mel(0.44, 0.5, g), { ...(g > 0.3 ? NET : MOYEN) }, h); }],
  "LAC-4": ["À chaque fois", (c, _k, u) => { const h = tete(c); return vue([BX + mel(2.95, 2.75, u), mel(1.66, 1.72, u), mel(1.75, 1.65, u)], [h[0], h[1] - 0.1, h[2]], 38, 0.4, 0.45, { ...GROS, ouverture: 0.0008 }, h); }],
  "LAC-5": ["Sur la touche, à regarder les autres", (_c, _k, u) => { const v = lisse(u); return vue([BX + mel(13.5, 6.4, v), mel(1.0, 1.7, v), mel(2.6, 1.0, v)], [BX, mel(1.35, 1.6, v), 0], mel(48, 42, v), 0.5, 0.47, { ...NET, ouverture: 0.0002 }); }],
  "LAC-6": ["Si t'as besoin de te défouler", (c, _k, u) => { const h = tete(c, "lacombe"); return vue([BX + mel(2.0, 1.85, u), 1.98, mel(1.25, 1.05, u)], [h[0] + 0.1, h[1] - 0.16, h[2] + 0.1], 40, 0.53, 0.45, { ...GROS, ouverture: 0.0007 }, h); }],
  "LAC-7": ["Bah nettoie le vestiaire", (c, k, u) => choc(vue([BX + mel(3.75, 3.5, u), mel(1.15, 1.3, u), mel(1.7, 1.55, u)], [BX + 0.35, 1.2, 0.12], 45, 0.5, 0.52, { ...MOYEN }, tete(c)), c.T, [k.seau], 0.07)],
  "SEA-1": ["Dès le lendemain", (c, _k, u) => vue([mel(-1.5, -1.15, u), mel(0.42, 0.6, u), mel(2.95, 2.75, u)], [2.7, 1.35, 0.7], 50, 0.5, 0.47, { ...MOYEN, ouverture: 0.00015 }, tete(c))],
  "SEA-2": ["Un seau, une éponge", (c, k, u) => { const h = tete(c), f = k01(c.T, k.eponge, k.frotte + 0.1); return vue([mel(-0.62, 0.35, f), mel(0.92, 0.66, f), mel(3.35, 2.95, f)], [mel(-0.36, 0.08, f), mel(1.08, 0.86, f), 0.75], mel(43, 44, u), 0.5, mel(0.51, 0.55, f), { ...MOYEN }, h); }],
  "SEA-3": ["Il recommence", (c, _k, u) => vue([mel(1.2, 0.8, u), mel(1.75, 1.5, u), mel(4.12, 3.8, u)], [mel(0.35, 0.1, u), 0.78, 0.55], 42, 0.5, 0.48, { ...MOYEN, ouverture: 0.0002 }, tete(c))],
  "SEA-4": ["Toutes ses années à Cannes", (c, _k, u) => vue([mel(-0.1, 0.0, u), 1.98, mel(4.15, 3.95, u)], [-0.32, 1.98, 0.6], 40, 0.5, 0.45, { ...MOYEN, ouverture: 0.0002 }, tete(c))],
  "SEA-5": ["Le miroir : ce qu'il deviendra", (_c, _k, u) => { const v = lisse(u); return vue([mel(-0.35, -0.95, v), mel(1.95, 2.0, v), mel(-1.15, -0.95, v)], [-5.6, mel(1.42, 1.46, v), mel(0.55, 0.4, v)], mel(44, 45, v), 0.5, 0.48, { ...MOYEN, ouverture: 0.00012, bloom: 0.34, seuil: 1.2 }); }],
  "SEA-6": ["Il lave le vestiaire", (c, _k, u) => { const h = tete(c); return vue([mel(-0.7, -0.55, u), mel(0.66, 0.74, u), mel(3.2, 3.0, u)], [h[0] + 0.02, h[1] - 0.24, h[2]], 40, 0.5, 0.45, { ...GROS, ouverture: 0.0007 }, h); }],
  "DEB-1": ["Le carrelage brille, il jongle", (c, _k, u) => vue([mel(1.5, 1.2, u), mel(0.62, 0.7, u), mel(4.3, 4.0, u)], [0, 1.38, 0.2], 44, 0.5, 0.48, { ...MOYEN, ouverture: 0.0002, bloom: 0.34 }, tete(c))],
  "DEB-2": ["1989 : le tunnel", (c, _k, u) => { const h = tete(c); return vue([mel(0.15, 0.2, u), mel(1.75, 1.85, u), h[2] + mel(3.8, 3.1, u)], [mel(0.3, 0.42, u), 1.95, h[2]], 47, 0.5, 0.46, { ...MOYEN, ouverture: 0.00025 }, h); }],
  "DEB-3": ["Premier match en première division", (c, _k, u) => { const h = tete(c), q = sur(P3, s3(D(c), c.T)), a = mel(1.05, 0.15, lisse(u)), r = mel(3.3, 3.9, u); return vue([q.x + r * Math.cos(a), mel(0.75, 1.25, u), q.z + r * Math.sin(a) + 0.6], [h[0], mel(1.8, 1.75, u), h[2]], 48, 0.5, 0.47, { ...MOYEN, ouverture: 0.0003 }, h); }],
  "DEB-4": ["Contre Nantes", (_c, _k, u) => vue([mel(0.7, 0.45, u), 0.85, mel(4.7, 4.3, u)], [0, 1.95, 0], 46, 0.5, 0.45, { ...NET })],
  "NAN-1": ["Et son premier but ?", (c, _k, u) => { const h = tete(c), b = balleB(D(c), c.T).p, q = sur(PB, sB(D(c), c.T) + 4.2); return vue([q.x - mel(1.35, 0.8, u), mel(0.4, 0.5, u), q.z], [mel(h[0], b[0], 0.3), 1.32, h[2]], 53, 0.5, 0.48, { ...MOYEN, ouverture: 0.0003 }, h); }],
  "NAN-2": ["Contre Nantes aussi", (c, k, u) => choc(vue([mel(-2.9, -2.5, u), mel(1.7, 1.9, u), 45.4], [mel(0.5, 0.75, u), 1.75, 39], 47, 0.5, 0.47, { ...NET }), c.T, [k.filet], 0.1)],
  "NAN-3": ["Les pauvres", (c, _k, u) => { const h = tete(c, "gardien"); return vue([mel(0.75, 0.6, u), mel(2.0, 2.06, u), mel(41.6, 41.35, u)], [h[0] - 0.05, 1.98, h[2]], 42, 0.56, 0.45, { ...MOYEN, ouverture: 0.0006 }, h); }],
};
const ECRITS: PlanLong[] = COUPE.map(([id, sc, mot]) => { const [titre, f] = VUES[id]; return PL("cannes", id, titre, sc, mot, (c) => f(c, K(D(c)), c.p) as never); });
/** Plans livrés : caméra recadrée (cadres.ts). */
export const PLANS = recadrer(ECRITS, RECADRES) as PlanLong[];
