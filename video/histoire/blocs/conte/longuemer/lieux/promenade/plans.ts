/** Lieu « promenade » : 36 plans (ouverture 11, chapitre 1 : 20, fête 6). Personnages entiers par défaut, caméra toujours en mouvement. */
import { PL, vise, type PlanLong } from "../../../atelier/longue";
import type { Donnees } from "../../../atelier/temps";
import type { CtxGen } from "../../../../types";
import type { EtatA } from "../../../atelier/Scene";
import type { Cam } from "../../../../maths";
import { PI, k01, lisse, mel, type V3 } from "../../../fleurs/poses";
import { KIOSQUE, PANNEAU, PROM, ROCHER_MERE, Y_PROM, ou as corps } from "../../commun";
import { COUPE, H, K, deb, type Seg } from "./coupe";
import { BANCS, BANC_SOIR, CLASSE, ESTRADE, MAISON, TABLE } from "./decor";
import { CLIENT, DUO, GLACIER, RETRO, V_RUE, ZT, glace, jeu, qui } from "./jeu";
import { CHAT, CHIENS } from "./lieu";

const Y = Y_PROM;
const D = (c: CtxGen) => c.data as Donnees;
const m = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const tete = (c: CtxGen, id: string): V3 => corps(qui(jeu(D(c), Math.round(c.T * 30) / 30), id), "tete");
type Cine = NonNullable<EtatA["cine"]>;
const PRES: Cine = { ouverture: 0.0007, flou: 0.0065 }, MOYEN: Cine = { ouverture: 0.00035, flou: 0.0045 }, NET: Cine = { ouverture: 0.00008, flou: 0.0014 };
/** Étalonnage par passage. */
const TON = {
  fete: { cine: { bloom: 0.36, seuil: 1.2, chaud: 0.02, sat: 1.12, contraste: 1.06, vignette: 0.32, ombres: [0.9, 0.97, 1.14] } as Cine, brouillard: ["#3A4478", 40, 190] as EtatA["brouillard"] },
  lait: { cine: { bloom: 0.2, seuil: 1.45, chaud: 0.02, sat: 1.06, vignette: 0.18 } as Cine, brouillard: ["#E8E8E4", 60, 260] as EtatA["brouillard"] },
  or: { cine: { bloom: 0.3, seuil: 1.3, chaud: 0.05, sat: 1.1, vignette: 0.26 } as Cine, brouillard: ["#F4CFA4", 46, 210] as EtatA["brouillard"] },
  table: { cine: { bloom: 0.34, seuil: 1.2, chaud: 0.05, sat: 1.08, vignette: 0.36 } as Cine, brouillard: ["#D8A080", 60, 260] as EtatA["brouillard"] },
};
const ton = (id: Seg) => { const p = id.slice(0, 3); return p === "OUV" || p === "FET" ? TON.fete : p === "RUE" || p === "OUB" ? TON.or : p === "TAB" ? TON.table : TON.lait; };
type R = { cam: Cam; cine?: Cine; fx?: EtatA["fx"] };
const pl = (id: Seg, titre: string, f: (c: CtxGen, k: number) => R): PlanLong => {
  const [, s, w] = COUPE.find((x) => x[0] === id)!, q = ton(id);
  return PL("promenade", id, titre, s, w, (c) => { const r = f(c, lisse(c.p)); return { cam: r.cam, fx: r.fx, brouillard: q.brouillard, cine: { ...q.cine, ...r.cine } } as EtatA; });
};
/** De `p` vers `s` (placé en sx, sy de l'écran), mise au point sur `s` ou `net`. */
const vue = (p: V3, s: V3, fov: number, sx: number, sy: number, cine: Cine = MOYEN, net?: V3): R => ({ cam: vise(p, s, fov, sx, sy), cine: { ...cine, focus: dist(p, net ?? s) } });
/** Milieu du corps du garçon de la fête. */
const G0: V3 = [PROM[0], Y + 1.25, PROM[2]];

export const PLANS: PlanLong[] = [
  // ================================================================= Ouverture : la vague arrêtée
  pl("OUV-1", "Première image : la vague énorme arrêtée au-dessus de la promenade ; la caméra fonce vers le garçon à travers les gouttes", (c) => { const k = 1 - (1 - Math.min(1, c.p)) ** 2; return vue(m([2.2, 3.7, 35.6], [0.2, 3.45, 30.4], k), G0, mel(56, 52, k), 0.5, mel(0.7, 0.66, k), NET); }),
  pl("OUV-2", "Et c'est ma faute : lui, seul de face, la vague au-dessus de sa tête", (_c, k) => vue(m([-1.5, 2.95, 28.9], [-0.7, 2.95, 28.2], k), G0, 46, 0.5, 0.54, MOYEN)),
  pl("OUV-3", "Tous ces gens qui hurlent : on file le long des visages, dans le creux de la vague", (_c, k) => { const x = mel(9.4, 1.5, k); return vue([x, 4.4, 18.0], [x - 0.8, Y + 1.5, 23.65], 42, 0.5, 0.52, MOYEN); }),
  pl("OUV-4", "J'ai rien cassé : non de la tête, la vague enroulée à côté de lui", (_c, k) => vue(m([3.3, 3.3, 28.9], [2.9, 3.25, 29.3], k), G0, 42, 0.42, 0.53, MOYEN)),
  pl("OUV-5", "J'ai rien volé : les poches retournées", (_c, k) => vue(m([-2.7, 3.7, 29.3], [-2.2, 3.65, 28.8], k), G0, 40, 0.56, 0.55, MOYEN)),
  pl("OUV-6", "J'ai juste regardé : on avance vers lui", (_c, k) => vue(m([0.9, 3.95, 29.2], [0.55, 3.98, 28.2], k), [G0[0], Y + 1.35, G0[2]], 42, 0.5, 0.52, MOYEN)),
  pl("OUV-7", "Gros plan : derrière moi. Sur sa joue, trois éclats jaunes", (c, k) => { const s = tete(c, "garcon"); return vue(m([0.95, 4.42, 26.5], [0.78, 4.44, 26.3], k), [s[0], s[1] - 0.04, s[2]], 38, 0.48, 0.44, PRES); }),
  pl("OUV-8", "Dans ma ville : par-dessus la crête, toutes les maisons, tout le monde face à la mer", (_c, k) => vue(m([-7.5, 5.6, 12.6], [-4.0, 6.4, 13.4], k), [1.5, 5.2, 28], 58, 0.5, 0.56, NET)),
  pl("OUV-9", "Tourner le dos à la mer : des rangées de dos, et lui seul de face", (_c, k) => vue(m([-1.4, 4.0, 41.5], [0.9, 3.8, 38.5], k), G0, 26, 0.5, 0.56, { ouverture: 0.00025, flou: 0.004 })),
  pl("OUV-10", "Jamais : minuscule, sous la lèvre de la vague", (_c, k) => vue(m([-9.5, 9.6, 36.5], [-7.0, 8.4, 34.2], k), [PROM[0], Y + 1.3, PROM[2]], 58, 0.56, 0.74, NET)),
  pl("OUV-11", "Même pas une seconde : on monte le long de la vague figée (carton-titre)", (c) => { const k = lisse(Math.min(1, c.t / Math.max(1, c.d))); return vue(m([4.6, 4.2, 33.5], [-1.2, 8.4, 32.6], k), m(G0, [-0.6, 7.6, 22], k), mel(48, 52, k), 0.5, mel(0.64, 0.6, k), NET); }),

  // ================================================================= Chapitre 1 : la ville qui regarde la mer
  pl("VIL-1", "Vue du ciel : cinq cents façades du même côté, comme des tournesols", (_c, k) => vue(m([-52, 40, -44], [-30, 21, -20], k), m([4, 2, 44], [2, 3, 34], k), 44, 0.5, 0.56, NET)),
  pl("VIL-2", "Les bancs, pleins, face aux vagues", (_c, k) => vue(m([-41.4, 4.3, 16.4], [-42.8, 4.3, 16.7], k), [-43.1, Y + 1.15, 24.4], 42, 0.5, 0.55, MOYEN)),
  pl("VIL-3", "Les cabanes, portes et fenêtres vers l'eau", (_c, k) => vue(m([4.4, 2.3, 4.4], [6.6, 2.35, 4.9], k), m([7.2, 1.9, 13], [8.4, 1.9, 13], k), 44, 0.5, 0.52, MOYEN)),
  pl("VIL-4", "Trois chiens alignés, le museau aux vagues", (_c, k) => vue(m([-8.4, 1.5, 7.4], [-9.6, 1.35, 7.2], k), [-13.4, 0.98, 11.6], 40, 0.5, 0.54, MOYEN)),
  pl("VIL-5", "Le chat qui triche : un œil s'ouvre, le chien se tourne, l'œil se referme", (_c, k) => vue(m([-15.2, 1.7, 17.0], [-15.35, 1.55, 16.2], k), [(CHAT[0] + CHIENS[2][0]) / 2, 1.02, 12], 36, 0.5, 0.52, MOYEN)),
  pl("MAI-1", "Le tour de la maison en un seul mouvement : la façade fleurie, le côté, et derrière, un mur lisse", (c) => {
    const T = c.T, d = D(c), a0 = deb(d, "MAI-1"), u = 0.1 * k01(T, a0, a0 + 0.9) + 0.9 * k01(T, a0 + 0.5, a0 + 3.3), fin = k01(T, a0 + 3.0, a0 + 6.0);
    const a = mel(-0.42, PI + 0.26, u) - 0.2 * fin, rx = mel(mel(12.2, 13.4, Math.sin(u * PI)), 10.4, fin), C: V3 = [MAISON.x, Y + 2.9, MAISON.z0 + MAISON.p / 2];
    return vue([C[0] + rx * Math.sin(a), Y + mel(mel(2.6, 5.2, Math.sin(u * PI)), 2.9, fin), C[2] - (rx + 1.6) * Math.cos(a)], [C[0], C[1] + 0.1, mel(C[2] - 2.6, C[2] + 2.8, u)], 48, 0.5, 0.5, NET);
  }),
  pl("GLA-1", "Le marchand, de profil : il sert dans son dos", (_c, k) => vue(m([KIOSQUE[0] + 3.6, 5.2, 34.4], [KIOSQUE[0] + 7.6, 4.3, 28.2], k), [KIOSQUE[0] + 0.2, Y + 1.95, 26.3], 44, 0.5, 0.52, NET)),
  pl("GLA-2", "La boule penche, passe l'épaule, et la main l'attrape", (c, k) => { const q = glace(D(c), Math.round(c.T * 30) / 30).p; return vue(m([KIOSQUE[0] + 6.4, 4.8, 28.4], [KIOSQUE[0] + 5.6, 4.6, 28.7], k), m([(GLACIER[0] + CLIENT[0]) / 2, Y + 1.5, (GLACIER[2] + CLIENT[2]) / 2], q, 0.12), 44, 0.5, 0.5, MOYEN, q); }),
  pl("ECO-1", "L'école : toute la classe devant une immense vitre ; la maîtresse finit le calcul à la craie", (_c, k) => vue(m([-4.6, CLASSE.y + 4.1, 22.0], [-3.0, CLASSE.y + 3.8, 20.9], k), [0.3, CLASSE.y + 2.35, 12.0], 50, 0.5, 0.5, NET)),
  pl("ECO-2", "Vus de la vitre : ils font semblant de compter", (_c, k) => vue(m([-3.0, CLASSE.y + 2.9, 10.8], [-1.6, CLASSE.y + 2.8, 10.8], k), [-0.7, CLASSE.y + 1.15, 15.6], 50, 0.5, 0.56, MOYEN)),
  pl("ECO-3", "On voit les vagues à travers les chiffres : une mouette passe dans le 8", (_c, k) => vue(m([-1.5, CLASSE.y + 2.7, 15.0], [-0.9, CLASSE.y + 2.8, 13.9], k), [-0.5, CLASSE.y + 2.85, 10.2], 52, 0.5, 0.47, NET)),
  pl("RUE-1", "Le soir : toute la ville remonte la rue en marche arrière", (_c, k) => vue(m([3.6, 10.6, 74], [2.0, 8.4, 69], k), m([0, 3, 46], [0, 3.2, 48], k), 44, 0.5, 0.58, NET)),
  pl("RUE-2", "Vu d'en haut : deux cents personnes qui reculent du même pas, comme un ballet", (_c, k) => vue(m([-0.8, 25, 45], [0.9, 13.5, 35.5], k), m([0, Y, 47.5], [0, Y, 48.5], k), 46, 0.5, 0.5, NET)),
  pl("RUE-3", "Bonne nuit, sans se retourner", (c) => { const u = c.t, z = ZT + V_RUE * u * 0.9; return vue([mel(1.6, -0.6, lisse(c.p)), 4.2, z - 8.2], [0, Y + 1.35, z], 42, 0.5, 0.54, MOYEN); }),
  pl("RET-1", "Au poignet : cinq rétroviseurs se déplient, clic, clic, clic", (_c, k) => vue(m([RETRO[0] + 1.3, 4.3, 15.2], [RETRO[0] - 0.4, 4.25, 16.0], k), [RETRO[0], Y + 1.4, RETRO[2]], 40, 0.5, 0.54, MOYEN)),
  pl("RET-2", "Dans le miroir : ses pieds, rien que ses pieds", (_c, k) => { const q: V3 = [RETRO[0] - 0.58, 4.18, RETRO[2] - 0.18]; return vue(m([RETRO[0] - 0.7, 4.5, RETRO[2] + 0.98], [RETRO[0] - 0.64, 4.42, RETRO[2] + 0.74], k), q, 34, 0.44, 0.46, { ouverture: 0.0005, flou: 0.005 }); }),
  pl("RET-3", "Pas plus haut : un doigt baisse le miroir du petit", (_c, k) => vue(m([DUO[0] + 1.0, 4.0, 18.4], [DUO[0] + 0.4, 3.95, 18.9], k), [DUO[0], Y + 1.4, DUO[2]], 38, 0.5, 0.55, MOYEN)),
  pl("RET-4", "Interdit : le panneau de la règle", (_c, k) => vue(m([PANNEAU[0] + 0.8, 4.3, 32.4], [PANNEAU[0] + 0.25, 4.35, 31.2], k), [PANNEAU[0], Y + 1.6, PANNEAU[2]], 38, 0.5, 0.5, MOYEN)),
  pl("OUB-1", "Ceux que la mer oublie : une place vide sur le banc, une casquette pliée", (_c, k) => vue(m([BANC_SOIR[0] + 2.4, 5.5, 18.8], [BANC_SOIR[0] + 1.4, 5.3, 19.3], k), [BANC_SOIR[0] + 0.1, Y + 1.0, BANC_SOIR[2]], 38, 0.5, 0.54, MOYEN)),
  pl("TAB-1", "La table du soir : douze dîneurs, tous du même côté ; le plat passe de main en main", (_c, k) => vue(m([-10.7, TABLE.y + 3.5, 10.7], [-10.1, TABLE.y + 2.8, 11.2], k), m([-3.8, TABLE.y + 1.3, 14.5], [-3.2, TABLE.y + 1.35, 14.5], k), 52, 0.5, 0.5, NET)),
  pl("TAB-2", "Épaule contre épaule", (_c, k) => vue(m([1.9, TABLE.y + 2.5, 8.3], [0.9, TABLE.y + 2.45, 8.7], k), [0.8, TABLE.y + 1.35, 14.7], 42, 0.5, 0.52, MOYEN)),
  pl("TAB-3", "Et derrière nous, y'a quoi ? Les fourchettes s'arrêtent", (_c, k) => vue(m([-1.4, TABLE.y + 2.35, 9.2], [-0.6, TABLE.y + 2.35, 9.7], k), [0.0, TABLE.y + 1.4, 14.7], 38, 0.5, 0.52, MOYEN)),
  pl("TAB-4", "Derrière les chaises : douze dos", (_c, k) => vue(m([-9.6, TABLE.y + 2.7, 18.3], [-6.0, TABLE.y + 2.6, 18.5], k), m([-3.6, TABLE.y + 1.5, 14.8], [-0.4, TABLE.y + 1.5, 14.8], k), 48, 0.5, 0.52, NET)),
  pl("TAB-5", "La caméra glisse, commence à se retourner vers le mur, et s'arrête", (c) => { const u = lisse(Math.min(1, c.p * 1.12)), a = mel(0.55, 1.62, u), p: V3 = [mel(-3.4, 1.2, u), TABLE.y + 2.5, 18.1]; return vue(p, [p[0] + 5 * Math.sin(a), TABLE.y + 1.75, p[2] - 5 * Math.cos(a)], 48, 0.5, 0.5, NET); }),

  // ================================================================= Chapitre 5 : la fête de la mer
  pl("FET-1", "La fête de la mer : la fanfare, la banderole, les guirlandes", (_c, k) => vue(m([8.8, 5.4, 17.3], [12.4, 4.7, 17.9], k), [ESTRADE[0], Y + 2.5, 26], 50, 0.5, 0.5, NET)),
  pl("FET-2", "Toute la ville sur la promenade", (_c, k) => vue(m([-20, 11.5, 3.5], [-12, 8.6, 7.0], k), m([2, 3.2, 26], [3, 3.4, 26], k), 48, 0.5, 0.54, NET)),
  pl("FET-3", "Les lampions levés, face aux vagues", (_c, k) => vue(m([-3.6, 5.2, 38.6], [-1.0, 5.0, 36.0], k), [PROM[0], Y + 2.0, 22], 42, 0.5, 0.56, NET)),
  pl("FET-4", "Maman, toute petite, sur ses rochers", (_c, k) => vue(m([ROCHER_MERE[0] - 5.6, 3.6, ROCHER_MERE[2] - 9.0], [ROCHER_MERE[0] - 4.6, 3.7, ROCHER_MERE[2] - 7.8], k), [ROCHER_MERE[0] + 0.6, ROCHER_MERE[1] + 1.2, ROCHER_MERE[2]], 44, 0.4, 0.52, NET)),
  pl("FET-5", "Et moi, au milieu", (_c, k) => vue(m([3.6, 4.6, 13.6], [1.4, 4.3, 15.6], k), G0, 40, 0.5, 0.54, MOYEN)),
  pl("FET-6", "Je serrais ma vieille lampe de poche : on s'arrête sur lui", (_c, k) => vue(m([-1.4, 5.0, 17.8], [-0.6, 4.9, 19.2], k), [G0[0], Y + 1.25, G0[2]], 38, 0.5, 0.5, { ouverture: 0.0005, flou: 0.0055 })),
];
void H; void K;
