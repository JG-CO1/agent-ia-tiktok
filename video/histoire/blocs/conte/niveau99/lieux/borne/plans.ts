/** Lieu « borne » : les plans. `EP1` = Short n°1 (vertical), `FILM` = film 16:9. Personnages entiers, chiffre compris ; caméra toujours en mouvement ; coupes sur les mots. PUR. */
import type { CtxGen } from "../../../../types";
import { borne, k01, lisse, mel, type V3 } from "../../../fleurs/poses";
import { N, PE, PF, coup, m3, plus3, viser, vise, vue, type Cam, type EtatA, type PlanLong } from "../../commun";
import { K } from "./coupe";
import { PLANS_E } from "./entrainement";
import { C_TOUR, angleTour, nuitPasse } from "./lieu";
import { P_MUR } from "./jeu";

/** Démarre vite puis se pose (jamais linéaire). */
const pose = (c: CtxGen, s = 0.7): number => 1 - (1 - Math.min(1, c.t / s)) ** 3;
const doux = (c: CtxGen): number => lisse(c.p);
type O = NonNullable<Parameters<typeof vue>[2]>;
/** Vertical : de `p` vers `s`, placé en (sx, sy) de l'écran. */
const v = (p: V3, s: V3, fov: number, sx = 0.5, sy = 0.45, o: O = {}): EtatA => vue(viser(p, s, fov, sx, sy), s, o);
/** Horizontal. */
const h = (p: V3, s: V3, fov: number, sx = 0.5, sy = 0.45, o: O = {}): EtatA => vue(vise(p, s, fov, sx, sy) as Cam, s, o);
const brume = (e: EtatA, c: string, a: number, b: number): EtatA => ({ ...e, brouillard: [c, a, b] });
const JOUR = (e: EtatA) => brume(e, "#DCEAF6", 60, 260), SOIR = (e: EtatA) => brume(e, "#E8CCD4", 46, 220), PLUIE = (e: EtatA) => brume(e, "#C2D0DE", 22, 90);

// ------------------------------------------------------------------ Le Short n°1
export const EP1: PlanLong[] = [
  PE("borne", "v-borne-regle-a", "la ville autour de la place ; la dame arrive à la Borne avec son chien, tout le monde a un chiffre", "regle", (c) => { const k = doux(c); return JOUR(v(m3([4.4, 4.2, 15.8], [2.6, 3.0, 12.6], k), m3([0.7, 2.9, 0], [0.8, 2.3, 0.6], k), 46, 0.5, 0.48, { flou: 0.05 })); }),
  PE("borne", "v-borne-regle-b", "sa main dans la pierre, la bille sort (son chien dedans), « +1 », son chiffre passe de 6 à 7 ; elle regarde son chien : elle ne sait plus son nom", "main", (c) => { const k = doux(c); return JOUR(v(m3([0.7, 1.9, 11.6], [-0.4, 2.2, 10.9], k), [0.86, 1.95, 1.2], 42, 0.5, 0.47, { flou: 0.12 })); }),
  PE("borne", "v-borne-premier-a", "Nino arrive à la Borne : elle est plus grande que lui, sa main est trop petite pour l'empreinte", "premier", (c) => { const k = doux(c); return SOIR(v(m3([2.2, 1.7, 11.8], [1.4, 1.5, 9.0], k), m3([1.2, 1.9, 1.0], [0.6, 1.75, 0.9], k), 44, 0.5, 0.47, { flou: 0.1 })); }),
  PE("borne", "v-borne-premier-b", "la bille sort de sa main et flotte devant ses yeux ; il regarde dedans", "pose", (c) => { const k = doux(c), z = k01(c.T, K(N(c)).premier.fin - 0.42, K(N(c)).premier.fin + 0.05); return SOIR(v(m3(m3([-1.8, 1.8, 9.0], [-1.1, 1.85, 8.2], k), [-0.12, 1.74, 3.5], z * z), m3([0.42, 1.66, 1.4], [-0.02, 1.72, 2.16], z), mel(42, 34, z), 0.5, 0.47, { flou: 0.16 })); }),
  PE("borne", "v-borne-pluie-a", "dans la bille : l'école sous la pluie, le petit Nino attend sous l'auvent ; Elio arrive en courant avec le petit ciré jaune", [9, 11], (c) => { const k = doux(c); return PLUIE(v(m3([0.9, 2.3, 9.4], [0.2, 2.0, 8.2], k), m3([0.2, 1.9, -0.9], [-0.05, 1.8, -0.9], k), 42, 0.5, 0.45, { flou: 0.05 })); }),
  PE("borne", "v-borne-pluie-b", "Elio, trempé, tend le ciré « MINUS » et son poing ; le mot s'efface pendant que la bille s'éloigne", [9, 16], (c) => { const k = doux(c); return PLUIE(v(m3([-0.9, 1.75, 7.2], [-0.4, 1.7, 6.7], k), [-0.12, 1.75, -0.9], 40, 0.5, 0.46, { flou: 0.08 })); }),
  PE("borne", "v-borne-non", "Nino saute pour la rattraper, ses doigts la touchent, elle passe ; son 0 devient 1", "non", (c) => { const k = pose(c, 0.9); return SOIR(v(m3([-0.6, 1.0, 9.8], [0.6, 1.3, 9.2], k), m3([0.4, 2.3, 2.0], [0.4, 1.85, 2.4], k), 42, 0.5, 0.48, { flou: 0.1 })); }),
  PE("borne", "v-borne-mur-a", "il serre le poing", "mur", (c) => { const k = doux(c); return SOIR(v(m3([3.3, 1.9, 9.6], [2.3, 1.55, 8.9], k), [1.9, 1.55, 2.95], 40, 0.5, 0.5, { flou: 0.16 })); }),
  PE("borne", "v-borne-mur-b", "l'onde part de ses pieds, une fissure monte du sol au ciel, un pan glisse, la lumière du soir passe ; il sourit, puis regarde sa main", [10, 4], (c) => { const k = pose(c, 1.6), q = K(N(c)).mur, z = k01(c.T, q.revient - 0.1, q.fin); return SOIR(v(plus3(m3(m3([0.9, 1.1, 11.2], [1.1, 1.35, 10.6], k), [1.55, 1.5, 9.4], z), coup(c.T, q.craque, 0.09)), m3([P_MUR[0], 1.35, P_MUR[2]], [P_MUR[0], 1.4, P_MUR[2]], z), 50, mel(0.7, 0.62, z), mel(0.62, 0.58, z), { flou: 0.04 })); }),
];
// ------------------------------------------------------------------ Le film
const NUIT = (e: EtatA) => brume(e, "#5C74B0", 46, 230);
/** Un seul mouvement autour de la Borne (« neuf », « encore ») : l'angle ne s'arrête jamais, seuls la distance et la hauteur changent d'un plan à l'autre. */
const tour = (c: CtxGen, p: "neuf" | "encore", r: number, y: number, fov: number, sx: number, sy: number, o: O = {}, vy = 1.72): EtatA => { const a = angleTour(N(c), c.T, p), C: V3 = [C_TOUR[0], vy, C_TOUR[2]]; return h([C[0] + r * Math.sin(a), y, C[2] + r * Math.cos(a)], C, fov, sx, sy, o); };
export const FILM: PlanLong[] = [
  // La règle
  PF("borne", "borne-regle-a", "la place, le vieux mur, la tour derrière ; la dame et son chien vont à la Borne, chacun a son chiffre", "regle", (c) => { const k = doux(c); return JOUR(h(m3([-7.4, 3.6, 13.4], [-4.4, 2.6, 11.6], k), m3([1.0, 2.7, 0], [1.0, 2.2, 0.8], k), 40, 0.5, 0.47, { flou: 0.05 })); }),
  PF("borne", "borne-regle-b", "elle pose sa main dans la pierre creusée : la lumière monte jusqu'au cadran", "main", (c) => { const k = doux(c); return JOUR(h(m3([-4.6, 1.7, 9.4], [-3.4, 1.8, 8.8], k), [0.9, 2.0, 1.1], 36, 0.5, 0.46, { flou: 0.14 })); }),
  PF("borne", "borne-regle-c", "la bille sort de sa main, son chien dedans, et s'envole ; « +1 », 6 devient 7 ; le banc craque sous ses doigts ; elle cherche le nom du chien", "sort", (c) => { const k = doux(c); return JOUR(h(m3([-1.5, 2.3, 10.6], [-0.1, 2.5, 11.4], k), m3([0.8, 2.15, 1.3], [1.0, 2.15, 1.4], k), 38, 0.5, 0.45, { flou: 0.12 })); }),
  // Les cent souvenirs
  PF("borne", "borne-cent-a", "le torse de Nino devient une vitrine : cent billes rangées ; la dernière, tout en bas, est dorée", "cent", (c) => { const k = doux(c); return JOUR(h(m3([-4.4, 1.9, 11.6], [-2.9, 1.75, 10.5], k), m3([-2.1, 1.75, 3.7], [-2.5, 1.68, 3.7], k), 34, 0.5, 0.42, { flou: 0.18 })); }),
  PF("borne", "borne-cent-b", "la dorée s'allume et tient toutes les autres ; il referme ses bras dessus : non, on n'y touche pas", [1, 61], (c) => { const q = K(N(c)).cent, z = k01(c.T, q.touche - 0.35, q.touche + 0.25), k = doux(c); return JOUR(h(m3([-5.8, 1.2, 9.7], [-4.5, 1.5, 10.2], Math.max(0.5 * k, z)), [-2.62, 1.66, 3.75], 33, 0.5, 0.42, { flou: 0.2 })); }),
  PF("borne", "borne-cent-c", "quelqu'un donne une de ses billes à un autre : son chiffre descend, 35 devient 34, le banc pèse d'un coup", [1, 71], (c) => { const k = doux(c); return JOUR(h(m3([1.4, 2.1, 16.4], [0.3, 2.0, 15.6], k), [0.0, 2.15, 7.0], 34, 0.5, 0.47, { flou: 0.1 })); }),
  PF("borne", "borne-cent-d", "tout le monde recule d'un pas, puis d'un autre ; il reste seul au milieu", [1, 81], (c) => { const k = doux(c); return JOUR(h(m3([-1.8, 4.6, 16.8], [0.9, 5.9, 17.2], k), m3([0.0, 1.9, 6.6], [0.1, 1.75, 6.4], k), 42, 0.5, 0.47, { flou: 0.03 })); }),
  // Le premier souvenir de Nino
  PF("borne", "borne-premier-a", "Nino marche vers la Borne, plus haute que lui ; sa main est trop petite pour l'empreinte", "premier", (c) => { const k = doux(c); return SOIR(h(m3([5.6, 2.5, 11.2], [3.4, 1.6, 8.6], k), m3([1.0, 1.9, 1.2], [0.6, 1.75, 1.0], k), 38, 0.5, 0.47, { flou: 0.1 })); }),
  PF("borne", "borne-premier-b", "une bille sort de sa main et vient flotter devant ses yeux", "sortie", (c) => { const k = doux(c); return SOIR(h(m3([-3.2, 1.7, 7.6], [-1.9, 1.8, 7.0], k), [0.4, 1.7, 1.5], 36, 0.5, 0.47, { flou: 0.18 })); }),
  PF("borne", "borne-premier-c", "il se penche ; on entre dans la bille avec lui", [1, 494], (c) => { const k = lisse(c.p), z = k01(c.p, 0.45, 1); return SOIR(h(m3(m3([1.9, 1.95, 8.2], [1.3, 1.9, 7.4], k), [0.0, 1.76, 3.3], z * z), m3([0.35, 1.72, 1.5], [-0.02, 1.72, 2.16], z), mel(36, 30, z), 0.5, 0.47, { flou: 0.16 })); }),
  // Dans la bille
  PF("borne", "borne-pluie-a", "l'école sous la pluie : à six ans, il attend tout seul sous l'auvent", "pluie", (c) => { const k = doux(c); return PLUIE(h(m3([3.6, 3.0, 9.8], [2.0, 2.4, 8.2], k), m3([0.2, 2.3, -1.4], [0.3, 1.9, -1.0], k), 38, 0.5, 0.47, { flou: 0.04 })); }),
  PF("borne", "borne-pluie-b", "quelqu'un arrive en courant sous la pluie, un petit ciré jaune à la main", "arrive", (c) => { const k = doux(c); return PLUIE(h(m3([-1.2, 1.9, 8.6], [-0.2, 1.8, 7.2], k), m3([-1.3, 1.75, -0.2], [-0.15, 1.75, -0.9], k), 38, 0.5, 0.47, { flou: 0.06 })); }),
  PF("borne", "borne-pluie-c", "les deux poings se touchent ; sur le ciré, une étiquette : « MINUS »", "poingpluie", (c) => { const k = doux(c); return PLUIE(h(m3([-1.0, 1.7, 6.6], [-0.5, 1.7, 6.0], k), [-0.08, 1.85, -0.9], 37, 0.5, 0.46, { flou: 0.1 })); }),
  PF("borne", "borne-pluie-d", "le mot s'efface de l'étiquette, lettre après lettre, pendant que la bille s'éloigne", [1, 521], (c) => { const k = doux(c); return PLUIE(h(m3([-2.7, 1.6, 6.0], [-2.0, 1.65, 6.9], k), [-0.2, 1.85, -0.7], 38, 0.52, 0.46, { flou: 0.06 })); }),
  // Non !
  PF("borne", "borne-non-a", "il saute, ses doigts la touchent, elle passe", "non", (c) => { const k = pose(c, 1.2); return SOIR(h(m3([-1.6, 0.9, 10.8], [0.4, 1.3, 10.6], k), m3([0.4, 2.15, 2.0], [0.2, 2.0, 2.3], k), 38, 0.5, 0.46, { flou: 0.1 })); }),
  PF("borne", "borne-non-b", "« Plus un » : le rouleau tourne, 0 devient 1, la bille n'est plus qu'une petite lumière dans le ciel", "plusun", (c) => { const k = doux(c); return SOIR(h(m3([2.9, 0.8, 8.8], [1.9, 1.0, 8.6], k), [0.2, 1.9, 2.4], 40, 0.46, 0.45, { flou: 0.12 })); }),
  // Le mur
  PF("borne", "borne-mur-a", "il serre le poing", "mur", (c) => { const k = doux(c); return SOIR(h(m3([4.4, 1.9, 10.0], [3.0, 1.5, 9.2], k), [1.8, 1.6, 2.95], 36, 0.5, 0.45, { flou: 0.16 })); }),
  PF("borne", "borne-mur-b", "l'onde part de ses pieds, le vieux mur se fend du sol au ciel, un pan glisse ; la lumière du soir passe ; il sourit", [1, 538], (c) => { const k = pose(c, 2.2), q = K(N(c)).mur; return SOIR(h(plus3(m3([-0.4, 1.0, 13.4], [0.6, 1.3, 12.6], k), coup(c.T, q.craque, 0.09)), [P_MUR[0], 1.4, P_MUR[2]], 46, 0.62, 0.61, { flou: 0.03 })); }),
  PF("borne", "borne-mur-c", "il regarde sa main ; derrière lui, le trou dans le mur", [1, 546], (c) => { const k = doux(c); return SOIR(h(m3([0.5, 1.7, 10.2], [1.3, 1.6, 9.2], k), [1.75, 1.6, 2.95], 37, 0.57, 0.45, { flou: 0.14 })); }),
  // Trois jours, un seul mouvement
  PF("borne", "borne-neuf-a", "la main dans la pierre, une bille où quelqu'un chante ; on commence à tourner autour de lui", "neuf", (c) => tour9(c, tour(c, "neuf", 9.6, 1.7, 36, 0.46, 0.48, { flou: 0.12 }))),
  PF("borne", "borne-neuf-b", "trois jours et trois nuits passent, trois billes montent : 1, 3, 6, 9", "jours", (c) => tour9(c, tour(c, "neuf", 11.4, 2.6 - 0.5 * c.p, 38, 0.52, 0.52, { flou: 0.05 }, 2.0))),
  PF("borne", "borne-neuf-c", "le premier vélo s'ouvre dans la lumière, puis se referme", "velo", (c) => tour9(c, tour(c, "neuf", 10.4, 2.0, 40, 0.66, 0.46, { flou: 0.04 }))),
  PF("borne", "borne-neuf-d", "la cuisine de sa grand-mère, la marmite qui fume", "mamie", (c) => tour9(c, tour(c, "neuf", 10.9, 2.3, 42, 0.68, 0.45, { flou: 0.04 }))),
  PF("borne", "borne-neuf-e", "maman chante au bord du lit ; ses notes s'éteignent, sa bouche bouge encore", "maman", (c) => tour9(c, tour(c, "neuf", 12.6, 2.1, 40, 0.65, 0.45, { flou: 0.04 }))),
  PF("borne", "borne-neuf-f", "une bille de plus ; il hausse les épaules : celle-là, il n'en a pas besoin", "chaque", (c) => tour9(c, tour(c, "neuf", 9.4 - 0.7 * doux(c), 1.8, 36, 0.52, 0.47, { flou: 0.14 }))),
  PF("borne", "borne-neuf-g", "vu de haut : tout petit au pied de la Borne, ses souvenirs montent au ciel", "commence", (c) => tour9(c, tour(c, "neuf", 10.0 + 2.0 * doux(c), 3.4 + 2.6 * doux(c), 42, 0.5, 0.52, { flou: 0.03 }, 2.2))),
  // Encore
  PF("borne", "borne-encore-a", "le même mouvement ; son jaune s'en est allé, 41, il ne regarde plus rien", "encore", (c) => TARD(tour(c, "encore", 10.4 - 1.2 * doux(c), 1.8, 36, 0.46, 0.48, { flou: 0.12, sat: 1.04 }))),
  PF("borne", "borne-encore-b", "sa main va toute seule dans la pierre, ça sort, il ne lève pas les yeux", "pose41", (c) => TARD(tour(c, "encore", 8.4, 1.6, 36, 0.5, 0.48, { flou: 0.14, sat: 1.04 }))),
  PF("borne", "borne-encore-c", "« Plus un »", "plus41a", (c) => TARD(tour(c, "encore", 10.6, 2.6, 34, 0.5, 0.48, { flou: 0.1, sat: 1.04 }))),
  PF("borne", "borne-encore-d", "« Plus un »", "plus41b", (c) => TARD(tour(c, "encore", 8.6, 1.3, 36, 0.52, 0.48, { flou: 0.12, sat: 1.04 }))),
  PF("borne", "borne-encore-e", "« Plus un » : 44, et il repose déjà la main", "plus41c", (c) => TARD(tour(c, "encore", 9.4 + 1.6 * doux(c), 2.0 + 0.8 * doux(c), 38, 0.5, 0.48, { flou: 0.08, sat: 1.04 }))),
  // La dernière nuit
  PF("borne", "borne-centun-a", "la nuit, la place vide ; la Borne s'allume toute seule", "centun", (c) => { const k = doux(c); return NUIT(h(m3([8.2, 6.6, 13.2], [5.2, 4.0, 11.4], k), m3([0.2, 2.6, 0], [0.1, 2.3, 0.2], k), 42, 0.5, 0.5, { flou: 0.03, chaud: 0 })); }),
  PF("borne", "borne-centun-b", "vu de derrière elle : la lumière tombe sur les pavés, personne devant", "personne", (c) => { const k = doux(c); return NUIT(h(m3([-3.0, 3.5, -5.4], [-1.7, 3.0, -4.9], k), [0.5, 1.6, 4.0], 42, 0.52, 0.5, { flou: 0.03, chaud: 0 })); }),
  PF("borne", "borne-centun-c", "le cadran cherche ; toutes les lumières du ciel penchent vers elle", "affiche", (c) => { const k = doux(c); return NUIT(h(m3([-3.4, 0.9, 8.4], [-2.2, 1.0, 8.0], k), m3([0, 3.4, 0], [0, 3.8, 0], k), 50, 0.5, 0.56, { flou: 0.03, chaud: 0 })); }),
  PF("borne", "borne-centun-d", "« 100 » ; puis noir", [4, 388], (c) => { const n = K(N(c)).nuit, t1 = n.pas + 1.05, z = k01(c.T, n.pas - 0.05, n.fin - 1.6), e = h(m3([0.9, 2.3, 7.2], [0.0, 2.84, 3.1], z), m3([0, 2.6, 0.4], [0, 2.86, 0.4], z), mel(38, 30, z), 0.5, 0.48, { flou: 0.06, chaud: 0 }); void t1; return NUIT({ ...e, fx: { noir: k01(c.T, n.fin - 1.5, n.fin - 1.05) } }); }),
];
/** La brume suit les trois nuits. */
function tour9(c: CtxGen, e: EtatA): EtatA { const n = nuitPasse(N(c), c.T); return brume(e, n > 0.5 ? "#8A98C8" : n > 0.2 ? "#B4BEDC" : "#DCE6F4", 52, 240); }
function TARD(e: EtatA): EtatA { return brume(e, "#A4AECC", 46, 220); }
void borne; void lisse;
/** Version 2 : l'entraînement en plus. */
export const V2: PlanLong[] = [...FILM, ...PLANS_E];
