/** Lieu « borne » : les plans. `EP1` = Short n°1 (vertical), `FILM` = film 16:9. Personnages entiers, chiffre compris ; caméra toujours en mouvement ; coupes sur les mots. PUR. */
import type { CtxGen } from "../../../../types";
import { borne, k01, lisse, mel, type V3 } from "../../../fleurs/poses";
import { N, PE, PF, coup, m3, plus3, viser, vise, vue, type Cam, type EtatA, type PlanLong } from "../../commun";
import { K } from "./coupe";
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
export const FILM: PlanLong[] = [
  PF("borne", "borne-regle", "en travaux", "regle", (c) => JOUR(h(m3([4.6, 3.6, 14], [3, 3, 11], c.p), [0.6, 2.2, 0], 40))),
  PF("borne", "borne-cent", "en travaux", "cent", (c) => JOUR(h(m3([4.6, 3.6, 14], [3, 3, 11], c.p), [0.6, 2.2, 0], 40))),
  PF("borne", "borne-premier", "en travaux", "premier", (c) => SOIR(h(m3([4.6, 2.6, 12], [2, 2, 9], c.p), [0.6, 1.8, 0], 36))),
  PF("borne", "borne-pluie", "en travaux", "pluie", (c) => PLUIE(h(m3([0.6, 2.0, 7], [0, 1.9, 6], c.p), [0, 1.7, -0.9], 36))),
  PF("borne", "borne-non", "en travaux", "non", (c) => SOIR(h(m3([-0.6, 1.4, 9], [0.6, 1.4, 8.6], c.p), [0.4, 2.2, 2], 36))),
  PF("borne", "borne-mur", "en travaux", "mur", (c) => SOIR(h(m3([1.0, 1.2, 10], [1.6, 1.4, 9.4], c.p), [P_MUR[0], 1.4, P_MUR[2]], 46, 0.6, 0.62))),
  PF("borne", "borne-neuf", "en travaux", "neuf", (c) => SOIR(h(m3([4.6, 3.6, 14], [3, 3, 11], c.p), [0.6, 2.2, 0], 40))),
  PF("borne", "borne-encore", "en travaux", "encore", (c) => SOIR(h(m3([4.6, 3.6, 14], [3, 3, 11], c.p), [0.6, 2.2, 0], 40))),
  PF("borne", "borne-centun", "en travaux", "centun", (c) => SOIR(h(m3([4.6, 3.6, 14], [3, 3, 11], c.p), [0.6, 2.2, 0], 40))),
];
void borne;
