/**
 * NIVEAU 99 (version 2) — LE COMBAT CONTRE BAKO : les caméras. PUR. La caméra se bat aussi : plans de 0,3 à 1,5 s, un plan large après chaque série, toujours du même côté (Nino à gauche tant qu'il recule vers le mur).
 * `S(id, repère, secondes, …)` : le plan démarre `secondes` après le début de ce mot. Les instants des gestes sont dans `duel.ts` (`D(d)`).
 */
import type { CtxGen } from "../../../../types";
import { PL, vise, type PlanLong } from "../../../atelier/longue";
import { borne, k01, lisse, mel, pt, type V3 } from "../../../fleurs/poses";
import { add, choc } from "../../combat";
import { N, m3, vue, type Donnees, type EtatA, type Repere } from "../../commun";
import { ici } from "../../temps";
import { D, U, bakoA, corde, ninoA, type Duel } from "./duel";
import { brume } from "./lieu";

type C = { d: Donnees; T: number; /** 0..1 dans le plan, lissé */ q: number; p: number; t: Duel; u: number };
export type Carton = { nom: string; niveau: string; k: number; cote: "g" | "d" };
const S = (id: string, mot: string, dt: number, titre: string, f: (x: C) => EtatA & { carton?: Carton }): PlanLong => { const [s, w] = ici("film", mot); return { ...PL("bako", `BD-${id}`, titre, s, w, (c: CtxGen) => { const d = N(c); return { ...f({ d, T: c.T, p: c.p, q: lisse(c.p), t: D(d), u: U(d, c.T) }), brouillard: brume(d, c.T) }; }), dt: dt + 0.19, vif: true } as PlanLong; };
const tn = (d: Donnees, T: number): V3 => pt(ninoA(d, T).sq.tete, [0, 0.4, 0]), cn = (d: Donnees, T: number): V3 => pt(ninoA(d, T).sq.torse, [0, 0.45, 0]), tb = (d: Donnees, T: number): V3 => { const b = bakoA(d, T); return b ? pt(b.sq.tete, [0, 0.4, 0]) : [0, 4, 0]; };
const V = (pos: V3, look: V3, fov: number, o: Parameters<typeof vue>[2] & { sx?: number; sy?: number; foc?: V3 } = {}): EtatA => vue(vise(pos, look, fov, o.sx ?? 0.5, o.sy ?? 0.5), o.foc ?? look, o);
const av = (T: number, a: number, b: number): number => lisse((T - a) / Math.max(0.03, b - a));
void borne; void ({} as Repere);

export const DUEL: PlanLong[] = [
  // ---------------------------------------------------------------- Il entre
  S("01", "bpanneau", -0.12, "« Premier étage » : il passe sous l'arche, le linteau n'y résiste pas", ({ q, T, t }) => V(add(m3([2.7, 1.0, 6.2], [2.5, 1.0, 5.3], q), choc(T, t.linteau, 0.22)), [-1.5, 2.65, -4], 46, { flou: 0.06 })),
  S("02", "bbako", 1.36, "BAKO SANS-PEUR : ses gantelets cognent, l'image s'arrête", ({ T, t }) => { const g = k01(T, t.clash - 0.2, t.clash), z = Math.min(1, Math.max(0, (T - t.clash) / 0.99)); return { ...V(add(m3([0.9, 1.35, 0.7], [0.7, 1.3, 0.2], g + 0.12 * z), choc(T, t.clash, 0.2, 0.3)), [-2.1, 3.15, -4.6], 48, { flou: 0.12, sx: 0.33 }), carton: T >= t.clash && T < t.reprise ? { nom: "BAKO SANS-PEUR", niveau: "NIVEAU 20", k: T - t.clash, cote: "d" } : undefined }; }),
  S("03", "bjamais", -0.42, "Un géant s'approche d'un moustique", ({ q, T }) => V(add(m3([1.9, 0.7, 5.4], [1.5, 0.75, 5.0], q), [0, 0.03 * Math.sin(T * 9), 0]), m3([-0.7, 2.35, -2], [0.75, 2.45, -1], q), 54, { flou: 0.08 })),
  S("04", "bneuf", -0.2, "« 9 ? Ils m'envoient un 9 ? »", ({ q }) => V(m3([-0.6, 1.0, 8.2], [-0.4, 1.05, 7.6], q), [0.75, 2.45, 0], 43, { flou: 0.18 })),
  S("05", "bfinenvoient", 0.5, "« Personne m'envoie. »", ({ q, d, T }) => V(m3([1.75, 1.75, 1.55], [1.35, 1.72, 1.35], q), add(tn(d, T), [0, -0.12, 0]), 34, { flou: 0.55 })),
  S("06", "bfinenvoient", 2.62, "« J'viens chercher Cendre » : il éclate de rire", ({ q }) => V(m3([-2.75, 1.0, 4.7], [-2.7, 0.95, 4.45], q), [1.1, 2.6, 0], 48, { flou: 0.12 })),
  // ---------------------------------------------------------------- Le premier coup
  S("07", "bcoup1", -1.5, "L'élan : tout l'air de la salle vient dans son poing", ({ q, T, t }) => V(add(m3([-3.6, 0.8, 3.0], [-3.1, 0.62, 2.55], q), choc(T, t.elan + 0.6, 0.03, 1.2)), m3([1.3, 2.6, 0], [1.4, 2.5, 0], q), mel(50, 56, q), { flou: 0.05 })),
  S("08", "bcoup1", 0.08, "Le poing, énorme : vu par Nino", ({ q }) => V(m3([-0.75, 1.75, 0.6], [-0.65, 1.7, 0.55], q), [2.7, 2.95, -0.2], mel(60, 66, q), { flou: 0.05 })),
  S("09", "bcoup1", 0.42, "L'impact, de profil", ({ T, t }) => V(add(m3([-0.5, 1.35, 5.6], [-0.75, 1.3, 5.0], k01(T, t.coup1 - 0.1, t.coup1 + 0.2)), choc(T, t.coup1 + 0.066, 0.3, 0.3)), [-0.45, 1.75, 0.3], 48, { flou: 0.04 })),
  S("10", "bcoup1", 0.8, "Le décor file derrière lui", ({ d, T, t }) => { const c = cn(d, T); return V(add(c, [0.5 + 0.02 * Math.sin(T * 90), 0.15 + 0.03 * Math.sin(T * 77), 4.0]), add(c, [mel(0.5, 0.1, k01(T, t.coup1, t.p1)), 0, 0]), 40, { flou: 0 }); }),
  S("11", "bcoup1", 1.06, "Un pilier. Deux piliers. Le mur.", ({ T, t }) => { const u = av(T, t.p1 - 0.1, t.mur + 0.05); return V(add(add(m3([-3.6, 1.9, 8.6], [-6.6, 1.9, 8.2], u), choc(T, t.p1, 0.14, 0.3)), add(choc(T, t.p2, 0.16, 0.3), choc(T, t.mur, 0.34, 0.5))), m3([-4.3, 2.2, 0.4], [-7.4, 2.35, 0.6], u), 50, { flou: 0 }); }),
  S("12", "bcoup1", 2.2, "La pierre s'est creusée autour de lui", ({ q, T, t }) => V(add(m3([-6.6, 2.0, 3.3], [-7.1, 1.95, 2.9], q), choc(T, t.mur, 0.1, 0.8)), [-10.3, 2.05, 1.5], 46, { flou: 0.1 })),
  S("13", "bmur", -0.85, "Le tunnel : deux piliers coupés, et un petit au fond", ({ q }) => V(m3([0.3, 1.9, 1.6], [-0.7, 1.9, 1.5], q), m3([-7.0, 1.9, 1.15], [-8, 1.95, 1.3], q), mel(42, 38, q), { flou: 0 })),
  S("14", "breleve", -1.62, "Il se décolle du mur, il tombe à genoux, il crache sa poussière", ({ q, T, t }) => V(add(m3([-8.15, 0.85, 5.1], [-8.3, 0.8, 4.8], q), choc(T, t.genoux, 0.08, 0.3)), [-9.3, mel(1.55, 0.95, av(T, t.tombe, t.genoux + 0.1)), 1.5], 44, { flou: 0.12 })),
  S("15", "breleve", -0.12, "« J'me suis relevé. »", ({ q, d, T }) => V(m3([-7.35, 1.0, 2.55], [-7.55, 1.35, 2.35], q), add(tn(d, T), [0, -0.1, 0]), 38, { flou: 0.45 })),
  // ---------------------------------------------------------------- Il se bat
  S("16", "breleve", 0.6, "Il court, droit sur nous", ({ d, T, t }) => { const c = cn(d, T), k = k01(T, t.court, t.surmur - 0.2); return V(add(m3([-7.2, 0.75, -4.2], [-6.9, 1.0, -5.1], k), [0.04 * Math.sin(T * 83), 0.04 * Math.sin(T * 71), 0]), add(c, [0, 0.15, 0]), 56, { flou: 0 }); }),
  S("17", "breleve", 1.33, "Sur le mur", ({ d, T, t }) => { const c = cn(d, T), k = av(T, t.surmur - 0.1, t.poing - 0.1); return V(m3([-6.2, 3.3, -1.4], [-1.9, 5.9, -1.9], k), [c[0] + 0.5, c[1] - 0.25, -6], 56, { flou: 0 }); }),
  S("18", "breleve", 2.14, "Le poing part dans le mur, il plonge dessous", ({ T, t, q }) => V(add(m3([5.7, 3.7, -3.5], [5.0, 3.0, -3.7], q), choc(T, t.poing, 0.24, 0.35)), [0.9, mel(4.1, 2.5, q), -4.9], 52, { flou: 0 })),
  S("19", "breleve", 2.5, "Entre ses jambes", ({ T, q, t }) => V(add(m3([0.95, 0.42, 0.3], [0.85, 0.5, 0.9], q), choc(T, t.poing, 0.1, 0.5)), [0.5, mel(1.35, 1.2, q), -4], 62, { flou: 0 })),
  S("20", "breleve", 3.02, "De toute sa force, dans le ventre", ({ T, t }) => { const a = av(T, t.ventre - 0.25, t.ventre); return V(add(m3([4.9, 1.25, -0.7], [4.1, 1.45, -1.3], a), choc(T, t.ventre + 0.02, 0.2, 0.3)), m3([0.5, 1.9, -2.6], [0.5, 2.0, -3.0], a), 48, { flou: 0.03 }); }),
  S("21", "breleve", 4.26, "Un centimètre. Il baisse les yeux. Il rit.", ({ q }) => V(m3([2.9, 0.9, 1.7], [2.75, 0.95, 1.45], q), [0.45, 2.75, -3.2], 50, { flou: 0.08 })),
  S("22", "breleve", 5.36, "Par la capuche, et il tourne", ({ T, t }) => { const k = av(T, t.tourne, t.jette); return V(add(m3([1.4, 1.5, 4.9], [1.0, 1.9, 6.4], k), [0.05 * k * Math.sin(T * 60), 0.05 * k * Math.sin(T * 51), 0]), [0.7, 2.75, -2.9], mel(46, 52, k), { flou: 0 }); }),
  S("23", "breleve", 6.6, "La corde ! Il passe au-dessus du vide", ({ d, T, t }) => { const k = av(T, t.jette, t.haut), c = cn(d, T); return V(m3([4.2, 2.2, 10.6], [7.6, 3.4, 12.4], k), [mel(3.4, 8.0, k) * 0.6 + c[0] * 0.4, mel(4.0, 6.4, k), 0], 52, { flou: 0 }); }),
  S("24", "breleve", 7.72, "Il revient", ({ d, T, t }) => { const c = corde(d, T).p, k = av(T, t.haut + 0.1, t.pieds - 0.2); return V(add(c, m3([3.6, 1.3, 1.9], [2.7, 1.5, 2.3], k)), m3([c[0] - 2.2, c[1] - 1.7, 0.3], [-0.6, 4.4, 0.3], k * 0.7), mel(52, 58, k), { flou: 0 }); }),
  S("25", "breleve", 8.4, "Les deux pieds dans la mâchoire", ({ T, t }) => V(add(m3([0.3, 3.5, 6.3], [0.1, 3.6, 5.8], k01(T, t.pieds - 0.15, t.pieds + 0.25)), choc(T, t.pieds + 0.066, 0.26, 0.3)), [0.15, 3.85, 0.3], 47, { flou: 0.03 })),
  S("26", "breleve", 8.92, "L'étai casse, la poutre lui tombe sur la tête", ({ T, t, q }) => V(add(add(m3([-0.6, 1.5, 9.6], [-0.8, 1.6, 9.0], q), choc(T, t.etai, 0.12, 0.3)), choc(T, t.tete, 0.2, 0.35)), [-0.55, 3.35, -0.2], 47, { flou: 0.04 })),
  S("27", "breleve", 10.12, "La rafale", ({ T, t }) => V(add([1.3, 1.25, 4.1], [0.05 * Math.sin(T * 58), 0.05 * Math.sin(T * 67), 0]), [mel(0.3, -0.6, k01(T, t.rafale0 - 0.2, t.rafale0)), 1.75, -0.3], 47, { flou: 0.03 })),
  S("28", "breleve", 10.72, "De face, sous les poings : il hurle, il tape", ({ d, T, q }) => { const h = tn(d, T); return V(add(h, [-0.9 + 0.03 * Math.sin(T * 61), -0.5 + 0.03 * Math.sin(T * 73), mel(0.72, 0.62, q)]), add(h, [-0.12, -0.16, 0]), 72, { flou: 0 }); }),
  S("29", "breleve", 11.22, "Vu de loin : le géant bâille", ({ q }) => V(m3([1.6, 1.7, 10.4], [1.4, 1.7, 9.8], q), [-0.9, 2.75, -0.3], 42, { flou: 0.05 })),
  // ---------------------------------------------------------------- « Il a retapé »
  S("30", "bcoup2", -0.96, "Son ombre le couvre, il arme", ({ q, T, t }) => V(add(m3([2.0, 0.5, 1.2], [2.2, 0.45, 1.4], q), choc(T, t.coup2 - 0.72, 0.03, 0.7)), m3([-1.2, 3.0, -0.6], [-1.1, 2.55, -0.5], q), mel(58, 64, q), { flou: 0.05 })),
  S("31", "bcoup2", 0.46, "L'impact, de face", ({ T, t }) => V(add(m3([3.9, 1.15, 3.2], [3.5, 1.2, 3.0], k01(T, t.coup2 - 0.2, t.coup2 + 0.2)), choc(T, t.coup2 + 0.066, 0.32, 0.3)), [-0.4, 2.0, -0.2], 50, { flou: 0.03 })),
  S("32", "bcoup2", 0.98, "Jusqu'au bord", ({ T, t, d }) => { const c = cn(d, T), k = av(T, t.coup2 + 0.2, t.bord); return V(add(m3([-2.9, 0.75, 11.2], [-3.3, 0.35, 9.6], k), choc(T, t.coup2, 0.12, 0.9)), [mel(-1.0, -1.85, k), mel(1.9, 1.7, k), Math.min(4.5, c[2])], 50, { flou: 0.02 }); }),
  // ---------------------------------------------------------------- Son frère
  S("33", "bcoup2", 2.42, "Tout s'arrête. Son frère est là, derrière lui.", ({ q }) => V(m3([-2.35, 1.0, 0.62], [-2.4, 1.05, 0.95], q), [-2.62, 1.98, 4.8], 52, { flou: 0.4, foc: [-2.4, 1.6, 4.8] })),
  S("34", "bregarde", -0.16, "« Regarde ce qu'il a perdu » : les bosses de Bako", ({ T, t, d }) => { const u = av(T, t.regarde + 0.35, t.regarde + 1.6), h = tb(d, T); return V(m3([-2.75, 2.1, 7.6], [-1.2, 3.6, 3.7], u), m3([-2.05, 2.55, 0], add(h, [0, 0.35, 0]), u), mel(44, 40, u), { flou: 0.25, foc: h }); }),
  // ---------------------------------------------------------------- « Tape plus fort ! »
  S("40", "bvasy", -0.2, "« Vas-y ! Tape plus fort ! »", ({ q, d, T }) => V(m3([2.0, 1.1, 3.3], [2.5, 1.15, 2.9], q), add(tn(d, T), [0.1, -0.3, -0.1]), 40, { flou: 0.4 })),
  S("41", "bvasy", 1.95, "Tout le sol tremble, les pierres se lèvent", ({ q, T, t }) => { const k = k01(T, t.charge, t.court2); return V(add(m3([-2.0, 0.75, 3.1], [-2.7, 0.55, 2.2], q), [0.03 * k * Math.sin(T * 71), 0.035 * k * Math.sin(T * 83), 0]), [-6.0, 2.85, -0.8], 56, { flou: 0.05 }); }),
  S("42", "bvasy", 3.92, "Il court : chaque pas casse une dalle", ({ T, t, d }) => { const b = bakoA(d, T)!, k = k01(T, t.court2, t.saute); return V(add(add([b.p[0], 0, 0], m3([3.6, 0.9, 6.2], [3.2, 0.8, 5.4], k)), [0.05 * Math.sin(T * 57), 0.07 * Math.sin(T * 66), 0]), [b.p[0] + 0.7, 2.5, -0.4], 54, { flou: 0 }); }),
  S("43", "bvasy", 5.0, "Il saute", ({ T, t, q }) => V(add(m3([5.7, 0.55, 5.0], [6.3, 0.35, 4.6], q), choc(T, t.saute, 0.12, 0.4)), m3([-0.2, 2.6, 0], [1.5, 5.0, 0], av(T, t.saute, t.plane)), 58, { flou: 0 })),
  S("44", "bvasy", 5.52, "Suspendu, dans le silence", ({ q }) => V(m3([6.75, 0.7, 3.4], [6.6, 0.75, 3.2], q), m3([3.1, 4.05, 0.35], [3.3, 3.95, 0.35], q), 64, { flou: 0 })),
  S("45", "btape2", 0.34, "Il a sauté au dernier moment", ({ T, t }) => V(add(m3([0.4, 1.6, 10.8], [0.2, 2.0, 11.6], k01(T, t.etoile - 0.1, t.etoile + 0.4)), choc(T, t.etoile + 0.066, 0.5, 0.7)), [2.2, 2.6, 0], 48, { flou: 0 })),
  S("46", "btape2", 1.12, "L'étoile court jusqu'au fond de la salle", ({ q, T, t }) => V(add(m3([1.4, 9.7, 4.6], [-0.6, 9.75, 4.0], q), choc(T, t.etoile + 0.35, 0.12, 0.9)), m3([2.4, 0, -0.3], [-1.6, 0, -0.4], q), 66, { flou: 0 })),
  S("47", "btape2", 1.98, "Un morceau de la tour part dans les nuages", ({ q, T, t }) => V(add(m3([15.4, 4.6, 6.6], [16.6, 3.9, 7.4], q), choc(T, t.tour, 0.08, 0.8)), m3([4.2, 2.4, -4.2], [4.6, 0.4, -5], q), 50, { flou: 0 })),
];
export type { Cam } from "../../commun";
