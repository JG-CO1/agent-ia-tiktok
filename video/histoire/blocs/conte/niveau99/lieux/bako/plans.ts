/** Lieu « bako » : les caméras du film (16:9). PUR. `EP1` : ce lieu n'est pas dans le Short n°1. Les gestes sont dans jeu.ts : un Short les rejouera avec d'autres caméras. */
import type { CtxGen } from "../../../../types";
import { PL, vise, type PlanLong } from "../../../atelier/longue";
import { lisse, mel, pt, type V3 } from "../../../fleurs/poses";
import { N, coup, m3, vue, type Donnees, type EtatA } from "../../commun";
import { K, place, type Instants, type Seg } from "./coupe";
import { jeu } from "./jeu";
import { brume } from "./lieu";
import { DUEL } from "./duel-plans";

type C = { c: CtxGen; d: Donnees; T: number; p: number; /** p lissé */ q: number; k: Instants };
const pl = (id: Seg, titre: string, f: (x: C) => EtatA, o: { nom?: string; ou?: [number, number] } = {}): PlanLong => {
  const [s, w] = o.ou ?? place(id); return PL("bako", o.nom ?? `BK-${id}`, titre, s, w, (c) => { const d = N(c); return { ...f({ c, d, T: c.T, p: c.p, q: lisse(c.p), k: K(d) }), brouillard: brume(d, c.T) }; });
};
const v2 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const tete = (d: Donnees, T: number, qui: "nino" | "bako"): V3 => { const j = jeu(d, T), a = qui === "nino" ? j.nino : j.bako ?? j.nino; return pt(a.sq.tete, [0, 0.4, 0]); };
/** Avance de 0 à 1 entre deux instants, doucement. */
const de = (T: number, a: number, b: number): number => lisse((T - a) / Math.max(0.05, b - a));

export const FILM: PlanLong[] = [
  // ---------------------------------------------------------------- La tour
  pl("TOU-1", "D'en bas : la tour, les nuages, encore la tour", ({ q }) => vue(vise(m3([3.4, 1.0, 13.4], [8, 47, 44], q), m3([0.4, 11, -8], [0, 84, -19], q), mel(56, 60, q), 0.5, 0.5), [0, 12, -8], { flou: 0 })),
  pl("TOU-2", "« Premier étage : frappez fort » ; Bako passe sous l'arche, et le linteau n'y résiste pas", ({ q, T, k }) => vue(vise(v2(m3([-1.3, 1.7, 9.2], [-1.5, 1.7, 8.4], q), coup(T, k.linteau, 0.07)), [-4.6, 3.15, -5], 42, 0.5, 0.5), [-3.6, 2, -2], { flou: 0.05 })),
  pl("TOU-3", "Un géant, un moustique", ({ q }) => vue(vise(m3([-1.3, 1.25, 10.4], [-1.6, 1.25, 9.4], q), [-1.6, 2.8, 0], 42, 0.5, 0.5), [-1.6, 2, 0], { flou: 0.1 })),
  pl("TOU-4", "« 9 ? Ils m'envoient un 9 ? »", ({ q }) => vue(vise(m3([-6.4, 0.8, 6.0], [-5.9, 0.85, 5.6], q), [-1.4, 2.75, 0], 50, 0.5, 0.5), [-0.4, 3, -0.3], { flou: 0.2 })),
  // ---------------------------------------------------------------- Les coups
  pl("COU-1", "Il tape dans l'air : le vent emporte Nino jusqu'au mur", ({ T, k }) => { const u = de(T, k.coup1 + 0.2, k.mur - 0.1); return vue(vise(v2(m3([-2.0, 1.7, 9.6], [-4.7, 1.7, 11.4], u), coup(T, k.coup1, 0.08)), m3([-1.7, 2.6, 0], [-4.6, 2.75, 0], u), mel(46, 43, u), 0.5, 0.5), [-3, 1.5, 0], { flou: 0.1 }); }),
  pl("COU-2", "Il se relève ; Bako recommence", ({ T, k, q }) => vue(vise(v2(m3([-9.7, 1.6, 4.6], [-9.5, 1.65, 4.8], q), coup(T, k.coup2, 0.08)), [-5.9, 1.75, -0.7], 60, 0.5, 0.5), [-7, 1.5, 1], { flou: 0.05 })),
  pl("COU-3", "Tout ralentit : son frère, en bleu", ({ q }) => vue(vise(m3([-7.6, 1.6, 6.9], [-7.2, 1.75, 6.2], q), [-7.3, 1.75, -0.8], 40, 0.5, 0.5), [-7.6, 1.6, -1], { flou: 0.4 })),
  pl("COU-4", "« Regarde ce qu'il a perdu » : les bosses de Bako", ({ T, k, d }) => { const u = de(T, k.regarde + 0.25, k.finVoix + 0.3), h = tete(d, T, "bako"); return vue(vise(m3([-6.8, 1.3, 3.5], [-5.2, 3.2, 2.9], u), m3([0.2, 3.3, -0.4], v2(h, [0, 0.55, 0]), u), mel(53, 47, u), 0.5, 0.5), h, { flou: 0.3 }); }),
  // ---------------------------------------------------------------- Il a compris
  pl("COM-1", "Première bosse : la lanterne", ({ q, T, k }) => vue(vise(v2(m3([-0.6, 1.7, 10.0], [-0.9, 1.7, 9.4], q), coup(T, k.bosses, 0.03)), [0.1, 3.05, -1], 42, 0.5, 0.5), [1.5, 3, -1], { flou: 0.15 })),
  pl("COM-2", "Le tabouret, le pilier : il se cogne dans tout, il rit", ({ q, T, k }) => vue(vise(v2(m3([-1.6, 1.6, 9.0], [-2.6, 1.7, 9.6], q), coup(T, k.fichait, 0.04)), m3([-3.6, 3.0, -1], [-3.9, 3.0, 0], q), 44, 0.5, 0.5), [-4.6, 2.5, 0], { flou: 0.15 })),
  pl("COM-3", "Nino comprend : il a donné sa première chute", ({ q }) => vue(vise(m3([-2.4, 1.6, 10.6], [-2.0, 1.7, 9.7], q), [-1.6, 2.7, 0], 40, 0.5, 0.5), [-3.0, 1.6, 1.5], { flou: 0.25 })),
  pl("COM-4", "Un pied au-dessus du vide, il sourit", ({ q }) => vue(vise(m3([4.4, 0.8, 15.4], [3.4, 1.0, 14.4], q), [-3.4, 2.75, 3], 44, 0.5, 0.5), [-3.1, 2, 4.7], { flou: 0.05 })),
  pl("COM-5", "Il court jusqu'au bord", ({ d, T }) => { const n = tete(d, T, "nino"); return vue(vise([mel(-1.4, 6.4, lisse((n[0] + 4) / 9)), 1.5, 12.2], [n[0] * 0.72 + 0.4, 2.5, 0], 40, 0.5, 0.5), n, { flou: 0.2 }); }),
  pl("COM-6", "Là où le sol est fissuré", ({ q }) => vue(vise(m3([13.4, 7.6, 6.6], [12.6, 8.8, 6.3], q), m3([0.8, 1.6, 0], [0.8, 1.85, 0], q), 46, 0.5, 0.5), [4.6, 1, 0.6], { flou: 0 })),
  pl("COM-7", "« Vas-y ! Tape plus fort ! »", ({ q }) => vue(vise(m3([1.0, 1.25, 11.2], [1.8, 1.35, 10.2], q), [1.6, 3.0, 0], 44, 0.5, 0.5), [4, 1.5, 0.8], { flou: 0.1 })),
  // ---------------------------------------------------------------- La chute
  pl("CHU-1", "Il tape : Nino a glissé sur le côté", ({ T, k, q }) => vue(vise(v2(m3([-1.2, 3.7, 8.4], [-1.7, 3.6, 7.6], q), coup(T, k.tape, 0.16)), [1.9, mel(2.55, 1.75, de(T, k.tape - 0.2, k.tape + 0.2)), 0.2], 54, 0.5, 0.5), [2.5, 1.5, 0.5], { flou: 0 })),
  pl("CHU-2", "Le sol s'ouvre en étoile", ({ q, T, k }) => vue(vise(v2(m3([5.6, 13.5, 6.4], [4.8, 15.0, 4.8], q), coup(T, k.ouvre, 0.12)), [2.7, 0.6, 0], 40, 0.5, 0.5), [3, 2, 0], { flou: 0 })),
  pl("CHU-3", "Ses yeux s'arrondissent : il ne comprend pas", ({ T, k, d }) => { const u = de(T, k.yeux + 0.55, k.yeux + 1.35), h = tete(d, Math.min(T, k.comprenait + 0.6), "bako"); return vue(vise(m3([-3.7, 3.8, -5.6], [-1.1, 2.6, -2.9], u), m3([2.4, 2.75, -0.5], v2(h, [0, 0.45, -0.1]), u), mel(55, 48, u), 0.5, 0.5), h, { flou: 0.25 * u }); }),
  pl("CHU-4", "« J'aurais pu le laisser »", ({ q }) => vue(vise(m3([-2.6, 2.7, 7.4], [-2.2, 2.6, 6.8], q), [0.95, 0.75, -0.3], 43, 0.5, 0.5), [0.8, 1, -0.4], { flou: 0.1 })),
  pl("CHU-5", "« J'lui ai attrapé la main »", ({ T, k }) => { const u = de(T, k.attrape + 0.2, k.attrape + 1.4); return vue(vise(v2(m3([1.4, 0.6, 12.2], [1.4, 1.5, 6.6], u), coup(T, k.attrape, 0.1)), m3([1.7, -1.0, 0], [1.05, 1.3, -0.4], u), 44, 0.5, 0.5), [1.2, 0.6, -0.5], { flou: 0.05 }); }),
  pl("CHU-6", "« Pourquoi tu fais ça ? »", ({ q }) => vue(vise(m3([-3.4, 3.2, 2.6], [-3.1, 3.1, 2.4], q), [1.5, 0.95, -0.1], 47, 0.5, 0.5), [2.4, 0, 0], { flou: 0.15 })),
  pl("CHU-7", "« J'crois que quelqu'un m'a appris »", ({ q }) => vue(vise(m3([3.1, 2.9, 5.7], [2.8, 2.75, 5.4], q), [0.95, 1.35, -0.5], 48, 0.5, 0.5), [0.7, 1.4, -0.5], { flou: 0.2 })),
  // ---------------------------------------------------------------- La peur
  pl("PEU-1", "Il s'assied au bord, il regarde ses mains", ({ q, T, k }) => vue(vise(v2(m3([12.4, 1.3, 2.8], [11.6, 1.4, 2.4], q), coup(T, k.assis, 0.06)), [1.2, 2.0, -0.35], 41, 0.5, 0.5), [1.6, 1.8, -0.8], { flou: 0.1 })),
  pl("PEU-2", "Elles tremblaient", ({ q }) => vue(vise(m3([6.3, 2.5, -2.0], [5.9, 2.45, -2.05], q), [1.9, 1.95, -2.15], 38, 0.5, 0.5), [2.5, 2.2, -1.4], { flou: 0.3 })),
  pl("PEU-3", "Il a peur, et ça le fait sourire", ({ q }) => vue(vise(m3([10.9, 2.2, -3.6], [10.2, 2.4, -3.4], q), [1.3, 2.2, -0.5], 46, 0.5, 0.5), [1.4, 2.6, -1.0], { flou: 0.25 })),
  pl("PEU-4", "« Le 99, il est arrivé ici comme toi »", ({ q }) => vue(vise(m3([8.0, 0.4, 6.6], [7.2, 0.6, 6.8], q), [1.2, 1.9, -0.6], 40, 0.5, 0.5), [1.4, 2, -0.5], { flou: 0.2 })),
  pl("PEU-5", "« Tout petit »", ({ q }) => vue(vise(m3([10.2, 3.9, 2.4], [9.6, 3.7, 1.9], q), [1.3, 2.35, -0.35], 47, 0.5, 0.5), [1.4, 2, -0.3], { flou: 0.25 })),
  pl("PEU-6", "« Qui ? »", ({ q }) => vue(vise(m3([5.0, 1.3, 6.5], [4.7, 1.3, 6.2], q), [1.2, 2.15, -0.5], 48, 0.5, 0.5), [1.5, 1.2, 1.2], { flou: 0.3 })),
  pl("PEU-7", "« Son petit frère » : deux silhouettes, la tour au-dessus", ({ p }) => { const u = 1 - (1 - p) ** 1.7; return vue(vise(m3([10, 1.2, 4], [45, 1, 20], u), m3([1.0, 2.1, -0.2], [-5, 17.5, -3], u ** 1.3), mel(42, 63, u), 0.5, 0.5), [1.4, 1.5, 0], { flou: 0 }); }),
];
export const EP1: PlanLong[] = [];
/** Version 2 : le combat rouvert (duel-plans.ts) remplace les coups dans le vent ; le reste du chapitre ne bouge pas. */
const REFAITS = ["TOU-2", "TOU-3", "TOU-4", "COU-1", "COU-2", "COU-3", "COU-4", "COM-7", "CHU-1"].map((x) => `BK-${x}`);
export const V2: PlanLong[] = [...FILM.filter((x) => !REFAITS.includes(x.id)), ...DUEL];
