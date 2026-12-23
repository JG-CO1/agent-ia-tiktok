/** Lieu « cabane » : plans (ouverture 7, hangar 8, chaudrons 9, 1898 7, retour 3, 1902 7, poche 2, veilleuse 3). Un tiers en gros plan, caméra toujours lente. */
import { PL, vise, type PlanLong } from "../../../atelier/longue";
import type { Donnees } from "../../../atelier/temps";
import type { CtxGen } from "../../../../types";
import type { EtatA } from "../../../atelier/Scene";
import type { Cam } from "../../../../maths";
import { k01, lisse, mel, type V3 } from "../../../fleurs/poses";
import { point } from "../../commun";
import { COUPE, H, K, deb, type Seg } from "./coupe";
import { BAL, C1, COMMODE, COUPE1, ELEC, H_COMMODE, PT, SEAUX, TABLE3, TUBE } from "./decor";
import { coupeTenue, jeu, pocheLum, qui } from "./jeu";
import { POINT } from "./lieu";

const D = (c: CtxGen) => c.data as Donnees;
const m = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const secoue = (T: number, t0: number, amp: number, tau = 0.25): V3 => { if (T < t0) return [0, 0, 0]; const q = Math.exp(-(T - t0) / tau); return [Math.sin(T * 61) * amp * q, Math.sin(T * 53 + 1) * amp * q, Math.sin(T * 47 + 2) * amp * 0.5 * q]; };
const tete = (c: CtxGen, id: string): V3 => point(qui(jeu(D(c), c.T), id), "tete");
type Cine = NonNullable<EtatA["cine"]>;
const GROS: Cine = { ouverture: 0.0011, flou: 0.0095 }, MOYEN: Cine = { ouverture: 0.0004, flou: 0.0055 }, NET: Cine = { ouverture: 0.0001, flou: 0.0016 };
/** Étalonnage par ambiance. */
const TON = {
  chambre: { cine: { bloom: 0.36, seuil: 1.1, chaud: -0.02, sat: 1.06, contraste: 1.1, vignette: 0.42, ombres: [0.86, 0.95, 1.16] } as Cine },
  jour: { cine: { bloom: 0.24, seuil: 1.35, chaud: 0.05, sat: 1.1, vignette: 0.26 } as Cine, brouillard: ["#B8B4A8", 16, 60] as EtatA["brouillard"] },
  neige: { cine: { bloom: 0.26, seuil: 1.35, chaud: -0.03, sat: 1.02, vignette: 0.28 } as Cine, brouillard: ["#C8D2DC", 12, 46] as EtatA["brouillard"] },
  pluie: { cine: { bloom: 0.26, seuil: 1.3, chaud: -0.02, sat: 1.06, vignette: 0.32 } as Cine, brouillard: ["#7E8894", 12, 46] as EtatA["brouillard"] },
  soir: { cine: { bloom: 0.32, seuil: 1.3, chaud: 0.02, sat: 1.02, vignette: 0.34 } as Cine, brouillard: ["#6A5058", 14, 50] as EtatA["brouillard"] },
  nuit: { cine: { bloom: 0.36, seuil: 1.25, chaud: 0.0, sat: 1.12, vignette: 0.36, ombres: [0.9, 0.96, 1.14] } as Cine, brouillard: ["#141C30", 14, 48] as EtatA["brouillard"] },
  cour: { cine: { bloom: 0.22, seuil: 1.4, chaud: 0.03, sat: 1.08, vignette: 0.22 } as Cine, brouillard: ["#B8BEC4", 20, 80] as EtatA["brouillard"] },
};
const TONS: Partial<Record<Seg, keyof typeof TON>> = { "CAB-1": "cour", "CHA-5": "pluie", "CHA-6": "neige", "CHA-7": "nuit", "POL-7": "soir", "RET-2": "soir", "RET-3": "soir", "POU-5": "nuit", "POU-6": "nuit", "POU-7": "nuit", "POC-1": "nuit", "POC-2": "nuit" };
type R = { cam: Cam; cine?: Cine; fx?: EtatA["fx"] };
/** Recul de la caméra (× distance ; 3e valeur : on élargit l'objectif au lieu de reculer, quand un mur est derrière) et descente de l'image (part de hauteur), plan par plan : les têtes restent entières. */
const CADRE: Partial<Record<Seg, [number, number, 1?]>> = {
  "OUV-4": [1.45, -0.02], "CAB-2": [1.12, 0.06], "CAB-3": [1.3, 0.1], "CAB-4": [1.1, 0.02], "CAB-6": [1.3, 0.1], "CHA-3": [1.3, 0.1], "CHA-7": [1.12, 0.04, 1], "CHA-8": [1.34, 0.08], "POL-4": [1.36, -0.02], "POL-7": [1.42, 0.12],
  "RET-1": [1.2, 0.08, 1], "RET-2": [1.24, 0.05], "RET-3": [1.06, 0], "POU-3": [1.5, 0.19], "POU-7": [1.32, 0.1], "POC-1": [1.3, 0.09], "POC-2": [1.15, 0, 1], "VEI-1": [1.18, 0.12], "POU-6": [1.08, 0.02], "POU-2": [1.05, 0.01],
};
const ajuste = (c: Cam, q?: [number, number, 1?]): Cam => {
  if (!q) return c;
  const L = c.look as V3, p = q[2] ? (c.pos as V3) : plus(L, m([0, 0, 0], [c.pos[0] - L[0], c.pos[1] - L[1], c.pos[2] - L[2]], q[0])), fov = q[2] ? (Math.atan(Math.tan((c.fov * Math.PI) / 360) * q[0]) * 360) / Math.PI : c.fov;
  return { ...c, pos: p, fov, look: plus(L, [0, q[1] * 2 * Math.tan((fov * Math.PI) / 360) * dist(p, L), 0]) };
};
const pl = (id: Seg, titre: string, f: (c: CtxGen, k: number) => R): PlanLong => {
  const [, s, w] = COUPE.find((x) => x[0] === id)!, q = TON[TONS[id] ?? (id[0] === "O" || id[0] === "V" ? "chambre" : "jour")] as { cine: Cine; brouillard?: EtatA["brouillard"] };
  return PL("cabane", id, titre, s, w, (c) => { const r = f(c, lisse(c.p)), z = CADRE[id]; return { cam: ajuste(r.cam, z), fx: r.fx, brouillard: q.brouillard, cine: { ...q.cine, ...r.cine, ...(z && r.cine?.focus ? { focus: r.cine.focus * (z[2] ? 1 : z[0]) } : {}) } } as EtatA; });
};
/** Visée simple : de `p` vers `s`, mise au point sur `s` (ou `net`). */
const vue = (p: V3, s: V3, fov: number, sx: number, sy: number, cine: Cine, net?: V3): R => ({ cam: vise(p, s, fov, sx, sy), cine: { ...cine, focus: dist(p, net ?? s) } });
/** Le cadre de la première image, repris à l'identique à la fin du chapitre : le tube au premier plan, le visage endormi juste derrière. `k` 0..1 : lente approche. */
const cadreUn = (c: CtxGen, k: number): R => { const p = m([2.42, 1.64, -0.3], [2.16, 1.6, -0.34], k), s = tete(c, "marie"); return vue(p, m([s[0] + 0.3, s[1] - 0.02, s[2]], [s[0] + 0.32, s[1] - 0.02, s[2]], k), 36, mel(0.64, 0.63, k), 0.42, { ouverture: 0.0007, flou: 0.0065 }, [s[0] + 0.42, s[1], s[2] + 0.08]); };

export const PLANS: PlanLong[] = [
  // ================================================================= Ouverture : la veilleuse
  pl("OUV-1", "Première image : le tube brille plein cadre, la caméra recule d'un coup, elle dort juste à côté", (c) => {
    const q = 1 - (1 - Math.min(1, c.T / 1.05)) ** 3, w = lisse(Math.min(1, Math.max(0, c.T - 0.9) / 1.6)), s = tete(c, "marie"), p = plus(m([TUBE[0] + 0.34, TUBE[1] + 0.02, TUBE[2] + 0.5], [2.95, 1.9, -0.78], q), m([0, 0, 0], [-0.24, -0.04, 0.05], w));
    return vue(p, m([TUBE[0], TUBE[1] - 0.06, TUBE[2]], [s[0] + 0.12, s[1] - 0.14, s[2] + 0.42], q), mel(46, 44, q), 0.5, mel(0.5, 0.46, q), { ouverture: mel(0.0012, 0.0005, q), flou: mel(0.008, 0.004, q) }, m([TUBE[0], TUBE[1], TUBE[2]], [s[0] + 0.3, s[1], s[2]], q));
  }),
  pl("OUV-1B", "Le truc qui brille dans le noir : la caméra tourne autour du tube", (c) => {
    const a = mel(1.95, 1.5, lisse(c.p)), R = mel(0.62, 0.74, lisse(c.p)); return vue([TUBE[0] + R * Math.sin(a), TUBE[1] + mel(-0.16, 0.16, lisse(c.p)), TUBE[2] + R * Math.cos(a)], [TUBE[0], TUBE[1] - 0.03, TUBE[2]], 46, 0.36, 0.44, { ouverture: 0.0011, flou: 0.0085, bloom: 0.44 });
  }),
  pl("OUV-2", "Très gros plan : elle trouve ça joli", (c, k) => { const s = tete(c, "marie"), p = m([1.72, 1.7, -0.62], [1.58, 1.68, -0.68], k); return vue(p, [s[0] + 0.36, s[1] + 0.06, s[2] + 0.02], 38, 0.5, 0.44, { ouverture: 0.0006, flou: 0.006 }); }),
  pl("OUV-3", "Elle dort ; sur le mur, son ombre grandit", (c) => { const k = lisse(c.p), s = tete(c, "marie"), p = m([3.7, 1.8, -0.22], [2.95, 1.8, -0.34], k); return vue(p, [mel(-0.2, -0.3, k), mel(1.75, 1.85, k), -0.62], mel(44, 40, k), 0.53, 0.5, { ...MOYEN, flou: 0.003 }, s); }),
  pl("OUV-4", "Gros plan : elle, c'est Marie Curie", (c, k) => { const s = tete(c, "marie"), p = m([3.0, 2.15, 1.05], [2.7, 2.2, 0.98], k); return vue(p, [s[0], s[1] - 0.12, s[2]], 34, 0.46, 0.42, GROS); }),
  pl("OUV-5", "Deux médailles d'or dans le noir", (c, k) => { const s: V3 = [COMMODE[0], H_COMMODE + 0.4, COMMODE[2]], p = m([2.75, 1.85, -0.15], [3.45, 1.78, -0.25], k); return vue(p, s, 40, 0.5, 0.44, { ...MOYEN, bloom: 0.42 }); }),
  pl("OUV-6", "La première médaille, et à côté : une étiquette vide", (c, k) => { const s: V3 = [COMMODE[0] + mel(-0.2, 0.22, k), H_COMMODE + mel(0.36, 0.2, k), COMMODE[2] + 0.1], p: V3 = [COMMODE[0] + mel(-0.5, 0.3, k), mel(1.75, 1.7, k), mel(-0.35, -0.8, k)], w = k01(c.T, K(D(c)).pas - 0.8, K(D(c)).pas), n = m([COMMODE[0] - 0.55, H_COMMODE + 0.36, COMMODE[2] + 0.1], [COMMODE[0] + 0.36, H_COMMODE + 0.14, COMMODE[2] + 0.2], w); return vue(p, s, 40, 0.5, 0.45, { ouverture: 0.0008, flou: 0.008 }, n); }),
  pl("OUV-7", "L'étiquette vide dans la lumière verte, le visage derrière ; la chambre respire (carton-titre)", (c) => { const w = lisse(Math.min(1, (c.T - deb(D(c), "OUV-7")) / 4.8)), a: V3 = [1.86, 1.15, -0.28], d = mel(1.5, 2.72, w), r = mel(1.62, 1.15, w), p: V3 = [a[0] + Math.sin(r) * d, a[1] + mel(0.62, 1.0, w), a[2] + Math.cos(r) * d], s = tete(c, "marie"); return vue(p, m([1.3, 1.36, -0.34], [0.95, 1.5, -0.5], w), mel(46, 47, w), 0.5, mel(0.42, 0.5, w), { ouverture: mel(0.0004, 0.0002, w), flou: mel(0.004, 0.003, w) }, m(a, s, w)); }),

  // ================================================================= Le hangar, vu par Ostwald
  pl("CAB-1", "La cour : un hangar de planches, et un visiteur très digne", (c, k) => ({ cam: vise(m([-3.6, 2.2, 9.4], [-2.6, 2.1, 8.2], k), m([1.2, 2.5, -1.6], [1.6, 2.4, -1.6], k), 46, 0.56, 0.47), cine: NET })),
  pl("CAB-2", "Ostwald entre, chapeau sur la tête", (c, k) => { const s = tete(c, "ostwald"); return { cam: vise(m([2.9, 1.7, 0.9], [2.55, 1.95, 1.35], k), m([6.6, 2.15, 1.3], [s[0], s[1] - 0.35, s[2]], k), mel(44, 40, k), mel(0.5, 0.56, k), 0.4), cine: { ...MOYEN, focus: dist([2.7, 1.8, 1.1], s) } }; }),
  pl("CAB-3", "Gros plan : il cherche le vrai labo", (c, k) => { const s = tete(c, "ostwald"), p = m([2.75, 2.45, 3.5], [3.05, 2.42, 3.3], k); return vue(p, [s[0], s[1] - 0.02, s[2]], 34, 0.46, 0.43, GROS); }),
  pl("CAB-4", "Contrechamp : non, ce n'est pas une blague", (c, k) => { const p = m([4.15, 2.3, 2.6], [3.85, 2.3, 2.55], k); return vue(p, [1.15, 2.22, 2.12], 40, 0.5, 0.42, MOYEN, [1.2, 2.3, 2.2]); }),
  pl("CAB-5", "« Une écurie » : un cheval passe la tête", (c, k) => { const p = m([3.75, 2.05, 5.12], [3.95, 2.1, 4.85], k); return vue(p, m([5.75, 2.42, 1.6], [5.95, 2.42, 1.55], k), 48, 0.5, 0.42, { ouverture: 0.0002, flou: 0.003 }, OSTT(c)); }),
  pl("CAB-6", "Gros plan : des cailloux… ou des patates", (c, k) => { const s: V3 = [PT.p[0] + 0.05, PT.s[1] + 0.42, PT.p[2]], p = m([-3.95, 2.0, 4.0], [-4.2, 2.0, 3.7], k); return vue(p, s, 38, 0.52, 0.55, MOYEN, [s[0], s[1], s[2] + 0.2]); }),
  pl("CAB-7", "Gros plan : le toit fuit, le seau déborde", (c, k) => { const q = SEAUX[0], p = m([q[0] + 0.55, 1.7, q[2] + 1.94], [q[0] + 0.48, 1.68, q[2] + 1.84], k); return vue(p, [q[0] - 0.1, 1.38, q[2] - 0.4], 62, 0.41, 0.49, { ouverture: 0.0003, flou: 0.004 }, [q[0], 1.6, q[2] - 0.4]); }),
  pl("CAB-8", "Courant d'air : les papiers s'envolent", (c, k) => ({ cam: vise(m([-2.7, 1.85, 5.1], [-3.1, 1.95, 5.0], k), [-3.6, 2.15, 1.0], 48, 0.5, 0.45), cine: { ...MOYEN, flou: 0.003, focus: 4.2 } })),

  // ================================================================= Les chaudrons
  pl("CHA-1", "Une barre de fer aussi grande qu'elle", (c, k) => ({ cam: vise(m([3.6, 1.35, 3.3], [2.9, 1.5, 2.7], k), m([0.9, 1.75, -1.1], [0.85, 1.7, -1.1], k), 44, 0.46, 0.46), cine: { ...MOYEN, focus: 4.6 } })),
  pl("CHA-2", "Gros plan : la pâte noire bout", (c, k) => { const s: V3 = [C1[0], 0.98, C1[2]], p = m([C1[0] + 0.85, 2.25, C1[2] + 1.45], [C1[0] + 0.55, 2.1, C1[2] + 1.3], k); return vue(p, s, 44, 0.52, 0.56, { ouverture: 0.0006, flou: 0.006 }); }),
  pl("CHA-3", "La pechblende dans ses mains", (c, k) => { const s = tete(c, "marie"), p = m([2.2, 2.05, 4.3], [1.95, 2.0, 4.05], k); return vue(p, [s[0], s[1] - 0.34, s[2]], 38, 0.47, 0.44, { ouverture: 0.0005, flou: 0.005 }, [s[0], 1.8, s[2] + 0.5]); }),
  pl("CHA-4", "Le matin : elle remue", (c, k) => ({ cam: vise(m([1.55, 1.55, 3.2], [1.4, 1.65, 2.9], k), [0.85, 1.85, -1.2], 40, 0.47, 0.42), cine: { ...MOYEN, focus: 4.1 } })),
  pl("CHA-5", "Sous la pluie : elle remue", (c, k) => { const s = tete(c, "marie"), p = m([-0.1, 2.45, 2.05], [-0.2, 2.35, 1.75], k); return vue(p, [s[0], s[1] - 0.12, s[2]], 36, 0.56, 0.42, MOYEN); }),
  pl("CHA-6", "Sous la neige : des journées entières", (c, k) => ({ cam: vise(m([4.9, 3.5, 4.7], [3.9, 3.1, 4.1], k), m([0.9, 1.4, -0.9], [0.7, 1.55, -1.0], k), 42, 0.5, 0.48), cine: NET })),
  pl("CHA-7", "Le soir : cassée de fatigue", (c, k) => { const s = tete(c, "marie"), p = m([4.35, 1.85, 5.1], [4.0, 1.85, 4.6], k); return vue(p, [s[0] + 0.25, s[1] - 0.25, s[2]], 38, 0.47, 0.44, MOYEN, s); }),
  pl("CHA-8", "Gros plan : des tonnes entre ses mains", (c, k) => { const q = coupeTenue(qui(jeu(D(c), c.T), "marie").sq), p = m([0.75, 1.95, 5.15], [0.5, 1.9, 4.9], k); return vue(p, [q[0], q[1] + 0.32, q[2] - 0.2], 36, 0.5, 0.47, { ouverture: 0.0006, flou: 0.006 }, q); }),
  pl("CHA-9", "La montagne de sacs monte jusqu'au toit", (c) => { const w = lisse(Math.min(1, c.p * 1.12)), p = plus(m([0.9, 1.75, 6.0], [-0.7, 1.1, 10.0], w), secoue(c.T, K(D(c)).tonnes2, 0.07)); return { cam: vise(p, m([0, 2.2, 2.4], [0, 3.2, -1.5], w), mel(42, 52, w), 0.5, mel(0.44, 0.5, w)), cine: NET }; }),

  // ================================================================= 1898
  pl("POL-1", "Gros plan : elle cherche ce que personne n'a vu", (c, k) => { const s = tete(c, "marie"), p = m([-1.75, 2.35, -1.75], [-1.95, 2.35, -1.95], k); return vue(p, [s[0] + 0.12, s[1] - 0.02, s[2]], 38, 0.52, 0.43, GROS, [s[0], s[1], s[2] + 0.4]); }),
  pl("POL-2", "Le cahier : 1898. Et une étincelle", (c) => { const w = k01(c.T, K(D(c)).paye - 0.75, K(D(c)).paye + 0.1), p = m([-2.42, 2.55, -2.35], [-1.95, 2.35, -1.0], w); return vue(p, m([-2.46, 1.3, -3.12], [-2.0, 1.75, -3.2], w), mel(38, 44, w), 0.5, mel(0.5, 0.56, w), { ouverture: 0.0004, flou: 0.004 }, m([-2.4, 1.3, -3.2], [COUPE1[0], 1.4, COUPE1[2]], w)); }),
  pl("POL-3", "Un élément tout neuf : deux visages au-dessus de l'étincelle", (c, k) => { const p = m([-1.9, 1.75, -0.7], [-1.9, 1.8, -0.95], k); return vue(p, [-1.9, 1.98, -3.5], 38, 0.5, 0.46, { ouverture: 0.0003, flou: 0.004 }, [-1.9, 2.1, -3.55]); }),
  pl("POL-4", "Elle écrit son nom : polonium", (c, k) => { const s = tete(c, "marie"), p = m([-2.0, 2.35, -1.75], [-2.12, 2.32, -1.9], k); return vue(p, [s[0] + 0.05, s[1] - 0.36, s[2]], 40, 0.5, 0.44, { ouverture: 0.0003, flou: 0.003 }, [s[0], 1.8, s[2] + 0.6]); }),
  pl("POL-5", "La Pologne au crayon, puis son visage", (c) => { const w = k01(c.T, K(D(c)).pays - 0.4, K(D(c)).pays + 0.25), s = tete(c, "marie"), p = m([-2.15, 2.75, -2.3], [-1.85, 2.35, -1.6], w); return vue(p, m([-2.2, 1.25, -3.14], [s[0], s[1] - 0.22, s[2]], w), mel(42, 38, w), 0.5, mel(0.5, 0.42, w), { ouverture: 0.0003, flou: 0.004 }, m([-2.2, 1.25, -3.14], s, w)); }),
  pl("POL-6", "L'aiguille saute : il y en a un deuxième", (c, k) => { const p = m([-4.75, 2.35, -0.85], [-4.45, 2.4, -1.05], k); return vue(p, m([-4.1, 1.95, -3.9], [-3.8, 2.05, -3.9], k), 44, 0.5, 0.45, { ouverture: 0.0002, flou: 0.003 }, [ELEC[0], 1.8, ELEC[2] - 0.6]); }),
  pl("POL-7", "Gros plan : la première lueur du radium", (c, k) => { const s: V3 = [COUPE1[0] - 0.1, 1.72, COUPE1[2] - 0.4], p = m([-1.35, 1.85, -1.75], [-1.45, 1.8, -1.9], k); return vue(p, s, 40, 0.5, 0.46, { ouverture: 0.0006, flou: 0.006 }, [COUPE1[0], 1.4, COUPE1[2]]); }),

  // ================================================================= Elle y retourne
  pl("RET-1", "« Faut le montrer » : une main tendue, vide", (c, k) => { const w = k01(c.T, K(D(c)).montrer - 0.9, K(D(c)).montrer - 0.2), p = m([0.35, 2.05, 5.35], [0.3, 2.1, 5.15], k); return vue(p, m([0.45, 2.1, 2.8], [0.35, 1.98, 2.8], w), 42, 0.5, 0.43, MOYEN, [0.4, 2.1, 3.0]); }),
  pl("RET-2", "Gros plan : elle reprend la barre", (c, k) => { const s = tete(c, "marie"), p = m([1.5, 1.95, 0.75], [1.15, 2.05, 0.6], k); return vue(p, [s[0] - 0.22, s[1] - 0.2, s[2]], 40, 0.52, 0.42, GROS, s); }),
  pl("RET-3", "Le même geste, plus lourd", (c) => { const w = lisse(Math.min(1, c.p * 1.15)), s = tete(c, "marie"), p = m([3.4, 2.1, 2.9], [1.75, 2.2, 1.0], w); return vue(p, m([0.9, 1.7, -0.9], [s[0], s[1] - 0.06, s[2]], w), mel(44, 36, w), mel(0.5, 0.47, w), mel(0.46, 0.42, w), { ouverture: mel(0.0002, 0.0009, w), flou: mel(0.003, 0.008, w) }, s); }),

  // ================================================================= 1902 : la poussière
  pl("POU-1", "1902 : les Curie l'annoncent", (c, k) => ({ cam: vise(m([-2.9, 2.6, 0.55], [-3.1, 2.55, 0.05], k), [-3.2, 2.02, -4.0], 40, 0.5, 0.45), cine: { ...MOYEN, focus: 4.2 } })),
  pl("POU-2", "Elle soulève le couvercle : la lumière", (c, k) => { const p = m([-2.05, 1.95, -0.95], [-1.95, 1.9, -1.2], k); return vue(p, [-1.88, 2.0, -3.5], 38, 0.5, 0.45, { ouverture: 0.0003, flou: 0.004 }, [-1.9, 2.1, -3.6]); }),
  pl("POU-3", "Très gros plan : un décigramme sur la balance", (c, k) => { const g: V3 = [BAL[0] - 0.48, BAL[1] + 0.44, BAL[2] + 0.02], p = m([g[0] + 0.5, g[1] + 0.6, g[2] + 1.4], [g[0] + 0.42, g[1] + 0.55, g[2] + 1.2], k); return vue(p, [g[0] + 0.06, g[1] + 0.12, g[2]], 40, 0.25, 0.52, { ouverture: 0.0012, flou: 0.01 }, g); }),
  pl("POU-4", "Toute la montagne… pour un grain", (c) => { const w = lisse(k01(c.T, K(D(c)).caillou + 0.05, K(D(c)).poussiere + 0.05)), q: V3 = [TABLE3[0], 1.36, TABLE3[2]], p = m([-0.6, 3.6, 10.0], [q[0] + 0.1, 1.88, q[2] + 1.05], w); return vue(p, m([0.4, 2.9, -1], q, w), mel(48, 34, w), 0.5, mel(0.46, 0.5, w), { ouverture: mel(0.0001, 0.0011, w), flou: mel(0.0016, 0.01, w) }, m([0, 2.6, 0], q, w)); }),
  pl("POU-5", "La lampe s'éteint : le hangar entier s'illumine", (c, k) => ({ cam: vise(m([0.9, 2.3, 3.6], [0.4, 2.5, 4.4], k), m([-1.9, 2.1, -3.6], [-1.7, 2.2, -3.8], k), mel(48, 54, k), 0.5, 0.46), cine: { ...NET, bloom: 0.42 } })),
  pl("POU-6", "Gros plan : les reflets dans leurs yeux", (c, k) => { const p = m([-2.15, 2.25, -3.75], [-2.2, 2.3, -3.45], k); return vue(p, [-2.12, 2.28, -1.3], 38, 0.5, 0.43, MOYEN, [-2.4, 2.3, -1.6]); }),
  pl("POU-7", "Elle chauffe toute seule : ses mains autour", (c, k) => { const s = tete(c, "marie"), p = m([1.85, 2.12, 4.4], [1.75, 2.08, 4.1], k); return vue(p, [s[0], s[1] - 0.32, s[2]], 36, 0.47, 0.44, { ouverture: 0.0005, flou: 0.006 }, [s[0], s[1] - 0.2, s[2] + 0.4]); }),

  // ================================================================= La poche, puis la veilleuse du début
  pl("POC-1", "Gros plan : la poche de Pierre luit", (c, k) => { const q = pocheLum(qui(jeu(D(c), c.T), "pierre").sq), p = m([0.75, 2.0, 5.15], [0.62, 2.0, 4.9], k); return vue(p, [q[0] - 0.12, q[1] + 0.42, q[2] - 0.2], 36, 0.5, 0.47, MOYEN, q); }),
  pl("POC-2", "Les gens se penchent", (c, k) => ({ cam: vise(m([0.2, 2.35, 7.2], [0.2, 2.3, 6.7], k), [0.2, 1.95, 2.8], 40, 0.5, 0.44), cine: { ...MOYEN, flou: 0.003, focus: 4.1 } })),
  pl("VEI-1", "Le soir : elle en pose à côté de son lit", (c, k) => { const s = tete(c, "marie"), w = k01(c.T, K(D(c)).lit - 0.2, K(D(c)).veilleuse), p = m(m([3.95, 2.25, 1.7], [3.55, 2.1, 1.0], k), [3.2, 1.95, 0.35], w); return vue(p, m([s[0] + 0.25, s[1] - 0.45, s[2] - 0.35], [1.05, 1.85, 0.0], w), mel(40, 38, w), 0.5, 0.45, MOYEN, m(s, POINT, w)); }),
  pl("VEI-2", "Le cadre du début : on comprend", (c) => cadreUn(c, lisse(Math.min(1, (c.T - deb(D(c), "VEI-2")) / 4)))),
  pl("VEI-3", "La lumière, seule", (c, k) => vue(m([1.5, 1.58, 1.0], [1.44, 1.55, 0.84], k), POINT, 31, 0.33, 0.47, { ouverture: 0.0014, flou: 0.012, vignette: 0.6 })),
];
/** Tête d'Ostwald (mise au point). */
function OSTT(c: CtxGen): V3 { return tete(c, "ostwald"); }
void H; void TUBE;
