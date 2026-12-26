/**
 * NIVEAU 99 (version 2) — LE GRAND COMBAT : les caméras. PUR. `A(id, x, …)` : le plan démarre `x` secondes après « J'ai serré les poings. » (les mêmes secondes que `duel.ts`).
 * La caméra se bat aussi : plans de 0,3 à 1,5 s, et un plan très large après chaque série, pour qu'on sache toujours où ils sont : le 99 à gauche, Nino à droite.
 */
import type { CtxGen } from "../../../../types";
import { PL, vise, type PlanLong } from "../../../atelier/longue";
import { borne, k01, lisse, mel, pt, type V3 } from "../../../fleurs/poses";
import { add, choc, entre } from "../../combat";
import { N, m3, vue, type Donnees, type EtatA } from "../../commun";
import { ici } from "../../temps";
import { au } from "../rue/geo";
import { D, FACE_A_FACE, U, ZENITH, fleche, n99F, ninoF, surFleche, type DuelF } from "./duel";
import { brumeDuel } from "./duel-lumiere";

type C = { d: Donnees; T: number; /** 0..1 dans le plan, lissé */ q: number; p: number; t: DuelF; u: number };
type Carton = { nom: string; niveau: string; k: number; cote: "g" | "d" };
const S = (id: string, mot: string, dt: number, titre: string, f: (x: C) => EtatA & { carton?: Carton }): PlanLong => { const [s, w] = ici("film", mot); return { ...PL("sommet", `CD-${id}`, titre, s, w, (c: CtxGen) => { const d = N(c); return { ...f({ d, T: c.T, p: c.p, q: lisse(c.p), t: D(d), u: U(d, c.T) }), brouillard: brumeDuel(d, c.T) }; }), dt: dt + 0.19, vif: true } as PlanLong; };
const A = (id: string, x: number, titre: string, f: (x: C) => EtatA & { carton?: Carton }) => S(id, "sserre", 1.47 + x, titre, f);
const V = (pos: V3, look: V3, fov: number, o: Parameters<typeof vue>[2] & { sx?: number; sy?: number; foc?: V3 } = {}): EtatA => vue(vise(pos, look, fov, o.sx ?? 0.5, o.sy ?? 0.5), o.foc ?? look, { flou: 0, ...o });
const av = (T: number, a: number, b: number): number => lisse((T - a) / Math.max(0.03, b - a));
/** Tête et cœur ; hors champ, une place par défaut (la caméra ne saute jamais). */
const tn = (d: Donnees, T: number): V3 => { const a = ninoF(d, T); return a ? pt(a.sq.tete, [0, 0.4, 0]) : [0, 16, 0]; }, cn = (d: Donnees, T: number): V3 => { const a = ninoF(d, T); return a ? pt(a.sq.torse, [0, 0.45, 0]) : [0, 16, 0]; };
const cg = (d: Donnees, T: number): V3 => { const a = n99F(d, T); return a ? pt(a.sq.torse, [0, 0.45, 0]) : [0, 16, 0]; }, tg = (d: Donnees, T: number): V3 => { const a = n99F(d, T); return a ? pt(a.sq.tete, [0, 0.4, 0]) : [0, 16, 0]; };
const vib = (T: number, a: number): V3 => [a * Math.sin(T * 61), a * Math.sin(T * 73), a * Math.sin(T * 53)];
void borne;

export const DUEL: PlanLong[] = [
  // ---------------------------------------------------------------- « Tu te bats pour qui ? »
  S("01", "sapproche", 2.12, "« Tu te bats pour qui ? »", ({ q }) => V(m3([2.5, 1.35, 3.5], [2.25, 1.4, 3.1], q), [-0.75, 2.75, -0.3], 47, { flou: 0.22, foc: [-1.4, 3.1, -0.3] })),
  S("02", "sapproche", 4.02, "« J'sais plus. Mais j'ai promis. »", ({ q, d, T }) => V(m3([-0.15, 1.3, 4.7], [0.0, 1.35, 4.2], q), add(tn(d, T), [0.1, -0.15, 0]), 40, { flou: 0.4 })),
  // ---------------------------------------------------------------- Dans la chambre
  A("10", 0, "Nino, niveau 97 : personne ne sait plus son nom", ({ q, T, t }) => { const z = Math.min(1, Math.max(0, (T - t.carton) / 0.9)); return { ...V(m3([0.0, 0.6, 4.3], [0.12, 0.58, 3.9], q), [0.96, 1.6, 0], 46, { flou: 0.12, sx: 0.32 }), carton: T >= t.carton && T < t.reprise ? { nom: "«\u00a0?????\u00a0»", niveau: "NIVEAU 97", k: T - t.carton + 0 * z, cote: "d" } : undefined }; }),
  A("11", 1.22, "Il frappe le premier : tout l'air de la chambre vient dans son poing", ({ q, T, t }) => V(add(m3([3.7, 0.55, 3.4], [3.35, 0.45, 2.9], q), choc(T, t.elan + 0.6, 0.03, 1.2)), m3([-0.1, 2.15, -0.2], [0.1, 2.05, -0.1], q), mel(52, 58, q), { flou: 0.05 })),
  A("12", 2.42, "Pour la première fois, le 99 prend un coup", ({ T, t }) => V(add(m3([-0.2, 1.3, 6.4], [-0.5, 1.3, 5.7], k01(T, t.coup1 - 0.1, t.coup1 + 0.2)), choc(T, t.coup1 + 0.066, 0.32, 0.35)), [-0.75, 2.05, -0.3], 47, { flou: 0.03 })),
  A("13", 2.98, "Pour la première fois, le 99 recule", ({ T, t }) => { const k = av(T, t.coup1 + 0.1, t.arret1); return V(add(m3([-1.9, 0.8, 8.4], [-4.7, 0.75, 7.6], k), choc(T, t.coup1, 0.14, 0.9)), m3([-2.0, 2.0, 0], [-4.6, 2.0, 0.7], k), 48, { flou: 0 }); }),
  A("14", 3.72, "Il regarde son ventre : personne n'avait jamais fait ça", ({ q, d, T }) => V(m3([-2.1, 1.1, 6.6], [-2.5, 1.15, 6.1], q), add(cg(d, T), [0.3, 0.55, 0]), 44, { flou: 0.12 })),
  A("15", 4.18, "Nino est déjà sur lui", ({ d, T, q }) => { const c = cn(d, T); return V(add(m3([-2.6, 0.6, 6.6], [-3.6, 0.5, 6.2], q), vib(T, 0.03)), add(entre(c, [-6.0, 2.0, 1], 0.5), [0, 0.35, 0]), 56, { flou: 0 }); }),
  A("16", 4.53, "Ses pieds quittent le sol", ({ T, t }) => V(add(m3([-3.0, 0.4, 7.0], [-3.2, 0.35, 6.6], k01(T, t.uc - 0.1, t.uc + 0.2)), choc(T, t.uc + 0.066, 0.3, 0.35)), [-5.6, mel(1.9, 3.1, av(T, t.uc, t.uc + 0.3)), 1], 58, { flou: 0 })),
  A("17", 5.0, "Il traverse le toit ouvert", ({ T, t, d }) => { const c = cg(d, T); return V(add([-3.2, 0.7, 6.8], choc(T, t.uc, 0.1, 0.9)), [-6.4, Math.min(9.5, 0.3 * c[1] + 5.2), 0.9], 66, { flou: 0 }); }),
  A("18", 5.4, "Il monte le chercher", ({ T, t, d }) => { const c = cn(d, T); return V(add([-2.6, 0.5, 5.2], choc(T, t.bond, 0.16, 0.5)), [-5.4, Math.min(12, 1.4 + 0.75 * c[1]), 1], 60, { flou: 0 }); }),
  A("19", 5.76, "Ils montent", ({ T, d }) => { const a = cn(d, T), b = cg(d, T), m = entre(a, b, 0.55); return V(add([3.2, m[1] - 3.2, 9.4], vib(T, 0.05)), [m[0] + 0.4, m[1] + 0.2, 0.8], 50, { flou: 0 }); }),
  // ---------------------------------------------------------------- Au-dessus des nuages
  A("20", 6.92, "Le soleil, la mer de nuages : ils la percent", ({ q, T, t }) => V(add(m3([5.5, 6.2, 33], [4.5, 8.2, 29], q), choc(T, t.perce, 0.2, 0.7)), m3([0.5, 7.5, 0], [1.2, 13.2, 0], av(T, t.perce, t.place + 0.1)), 52)),
  A("21", 8.12, "Face à face, au soleil couchant", ({ q }) => V(m3([14.8, 19.2, 4.4], [14.2, 19.5, 3.8], q), m3([2.4, 19.3, -0.2], [2.0, 19.5, -0.2], q), 45)),
  A("22", 9.18, "Le premier choc : la mer de nuages se troue", ({ T, t }) => { const k = k01(T, t.c1 + 0.12, t.c1 + 0.5); return V(add(m3([1.4, 17.2, 10.5], [3.4, 23.5, 26], k), choc(T, t.c1 + 0.066, 0.4, 0.4)), m3([0.6, 17.8, 0], [0.6, 12, -3], k), mel(52, 58, k)); }),
  A("23", 10.05, "Ils se croisent, et chaque choc ouvre un trou rond", ({ q, T, t }) => V(add(add(m3([-2, 31, 38], [6, 35, 34], q), choc(T, t.c2, 0.35, 0.35)), choc(T, t.c3, 0.35, 0.35)), m3([0, 10, -14], [3, 11, -20], q), 54)),
  A("24", 11.18, "Encore", ({ q, T, t }) => V(add(m3([5.4, 10.2, 0.6], [4.4, 10.9, -0.2], q), choc(T, t.c4, 0.4, 0.4)), [0.7, 14.9, -8], 62)),
  A("25", 11.95, "Il pousse de toute sa force ; le 99 tient, d'un seul bras", ({ q, T, t }) => V(add(add(m3([3.6, 15.3, 6.2], [3.0, 15.5, 5.2], q), choc(T, t.c5, 0.25, 0.35)), vib(T, 0.02)), [-0.3, 16.95, 0], 49, { flou: 0.02 })),
  A("26", 12.86, "Sa main part… et elle s'arrête à dix centimètres", ({ q, T, t }) => V(add(m3([3.9, 18.9, 5.4], [3.7, 19.3, 4.4], q), choc(T, t.main, 0.1, 0.3)), [0.75, 17.15, 0], 44, { flou: 0.08, foc: [1.2, 16.9, 0.1] })),
  A("27", 13.98, "Elle tremble. Il se retient ?", ({ q }) => V(m3([0.6, 15.6, 2.9], [0.75, 15.7, 2.6], q), [1.5, 16.9, 0.05], 46, { flou: 0.12, foc: [1.7, 17.0, 0.1] })),
  A("28", 14.5, "Le pied de Nino, lui, ne s'arrête pas", ({ T, t, q }) => V(add(m3([3.8, 15.3, 7.2], [1.4, 15.2, 9.2], q), choc(T, t.c6 + 0.033, 0.35, 0.35)), m3([0.5, 16.4, 0], [-3.5, 15.9, -0.5], av(T, t.c6, t.rue)), 52)),
  // ---------------------------------------------------------------- En bas, dans la rue
  A("30", 15.2, "En bas, le ciel s'ouvre, un rond après l'autre", ({ q, T, t }) => V(add(m3([-0.9, 1.25, 0.6], [-0.6, 1.3, -0.4], q), choc(T, t.eclair[0] + 0.12, 0.05, 0.6)), m3([0, 15, -34], [0, 17, -34], q), 64)),
  A("31", 16.62, "Les gens lèvent la tête, les vitres tremblent", ({ q, T, t }) => V(add(add(m3(au(1.1, -27), au(0.8, -25.5), q), [0, 1.35, 0]), choc(T, t.eclair[2] + 0.18, 0.06, 0.6)), add(au(0.1, -12), [0, 2.2, 0]), 42, { flou: 0.05 })),
  // ---------------------------------------------------------------- La tour
  A("40", 18.08, "Le talon, d'en haut", ({ q, T, t }) => V(add(m3([4.4, 18.6, 4.6], [5.0, 18.9, 3.4], q), choc(T, t.pied + 0.066, 0.4, 0.4)), [8.6, 22.0, -4], 56)),
  A("41", 18.92, "Il traverse une tourelle", ({ T, t }) => { const k = av(T, t.brise - 0.2, t.brise + 0.4); return V(add(m3([13, 16, 15], [12, 15, 19], k), choc(T, t.brise + 0.03, 0.6, 0.7)), m3([22, 16, -8], [27, 15, -10], k), 56); }),
  A("42", 19.86, "La flèche bascule ; il se pose dessus", ({ q, T, t }) => V(add(m3([4, 12, 24], [3, 13.5, 21], q), choc(T, t.pose, 0.2, 0.4)), m3([24, 23, -10], [22, 19, -10], q), 58)),
  A("43", 21.02, "Il court dessus pendant qu'elle tombe", ({ d, T }) => { const f = fleche(d, T), c = cn(d, T); return V(add(add(add(c, f.haut, 1.5), f.axe, 4.6), [-0.6, 0.4, 7.0]), add(c, f.axe, 1.0), 54); }),
  A("44", 22.02, "Il saute", ({ d, T, t, q }) => { const c = cn(d, T), b = surFleche(d, T, 20); return V(add(m3([-7.6, 16.4, -4.6], [-7.2, 15.6, -5.2], q), choc(T, t.saut, 0.12, 0.4)), entre(c, b, 0.12), 58); }),
  A("45", 22.78, "Le 99 croise les bras", ({ T, t }) => V(add(m3([-1.6, 13.0, -1.6], [-1.9, 13.2, -2.2], k01(T, t.c8 - 0.15, t.c8 + 0.15)), choc(T, t.c8 + 0.066, 0.45, 0.4)), [-3.2, 15.5, -10], 54)),
  A("46", 23.3, "Le plus grand trou ; la flèche plonge dans les nuages", ({ q, T, t }) => V(add(m3([2, 36, 24], [3, 39, 22], q), choc(T, t.plouf + 0.25, 0.4, 0.6)), m3([-3, 4, -16], [0, 3, -15], q), 60)),
  // ---------------------------------------------------------------- Vingt coups
  A("47", 24.02, "Vingt coups en deux secondes", ({ T, t }) => V(add(m3([-1.2, 12.9, -4.0], [-1.5, 13.0, -4.6], k01(T, t.raf0, t.raf0 + 1.2)), vib(T, 0.055)), [-3.0, 14.6, -10.1], 50)),
  A("48", 25.22, "Il frappe, il frappe : il n'y a presque plus de couleur", ({ d, T, q }) => { const h = tn(d, T); return V(add(h, [-1.5 + 0.03 * Math.sin(T * 61), -0.45 + 0.03 * Math.sin(T * 73), mel(1.1, 0.95, q)]), add(h, [-0.1, -0.2, 0]), 62); }),
  A("49", 25.84, "Et le 99 le regarde", ({ q, T }) => V(add(m3([0.3, 16.6, -6.4], [0.0, 16.6, -6.9], q), vib(T, 0.03 * (1 - q))), [-3.4, 15.3, -10.2], 46, { flou: 0.12, foc: [-3.8, 15.8, -10.2] })),
  A("50", 26.5, "Le dernier coup n'a plus de force", ({ q }) => V(m3([-0.6, 15.9, -5.2], [-0.7, 15.9, -5.7], q), [-3.0, 14.7, -10], 46, { flou: 0.1 })),
  A("51", 27.32, "Sa main s'arrête encore, juste au-dessus de ses cheveux", ({ q }) => V(m3([0.9, 16.4, -5.6], [0.5, 16.4, -6.2], q), [-2.8, 15.0, -10], 46, { flou: 0.15, foc: [-2.4, 14.7, -10] })),
  A("52", 28.58, "Alors il monte, plus haut que tout", ({ d, T, q }) => { const c = cn(d, T); return V(m3([-7.5, 11.5, -1], [-8.5, 11, 1], q), m3(entre(c, [-3.9, 15, -10], 0.45), add(c, [-3, -2, 0]), q), mel(56, 50, q)); }),
  // ---------------------------------------------------------------- « Une. Deux. Trois. »
  A("53", 29.96, "« Une. » Tout le ciel vient dans son poing", ({ q, T, t }) => V(add(add(ZENITH, m3([-11, -7.5, 15], [-9.5, -6.5, 12.5], q)), choc(T, t.un, 0.12, 0.3)), add(ZENITH, [0.3, 0.6, 0]), 54)),
  A("54", 31.62, "« Deux. »", ({ q, T, t }) => V(add(add(ZENITH, m3([-3.9, -1.2, 4.3], [-3.5, -1.0, 3.8], q)), choc(T, t.deux, 0.06, 0.25)), add(ZENITH, [0.05, 0.75, 0]), 47, { flou: 0.02 })),
  A("55", 32.5, "« Trois. »", ({ q, T, t }) => V(add(add(ZENITH, m3([-2.5, 0.2, 2.6], [-2.2, 0.25, 2.25], q)), add(choc(T, t.trois, 0.05, 0.25), vib(T, 0.012))), add(ZENITH, [0.05, 0.95, 0]), 46, { flou: 0.05 })),
  A("56", 33.33, "Il plonge. Plus un bruit.", ({ d, T, p }) => { const c = cn(d, T); return V(add(c, m3([3.4, 3.2, 5.2], [4.6, 3.4, 4.2], p)), add(c, [-2.4, -2.4, 0]), mel(56, 64, p)); }),
  A("57", 34.32, "Le 99 ne se protège pas. Il tend son poing, doucement.", ({ q }) => V(m3([2.5, 14.2, 7.6], [2.1, 14.3, 7.0], q), [-0.85, 16.5, -0.2], 47, { flou: 0.05 })),
  A("58", 35.14, "À un doigt.", ({ q, T, t }) => V(add(m3([0.7, 15.5, 6.0], [0.45, 15.35, 3.7], q), choc(T, t.onde, 0.3, 0.3)), add(FACE_A_FACE, m3([0.2, 0.6, 0], [0.2, 0.42, 0], q)), 46, { flou: 0.06, foc: FACE_A_FACE })),
  // ---------------------------------------------------------------- L'onde
  A("59", 36.72, "L'onde passe autour de lui, et coupe la mer de nuages en deux", ({ q, T, t }) => V(add(m3([17, 25, 8], [23, 33, 10], q), choc(T, t.onde, 0.5, 1.2)), m3([-10, 10, -1], [-34, 1, -1], q), 58)),
  A("60", 38.66, "Il ne comprend pas", ({ d, T, q }) => V(m3([-0.9, 15.5, 4.6], [-0.6, 15.6, 4.1], q), add(tn(d, T), [-0.1, -0.15, 0]), 43, { flou: 0.25 })),
  A("61", 39.76, "« Et lui… il m'a tendu le sien. »", ({ q }) => V(m3([7.4, 15.7, 7.0], [6.7, 15.6, 6.9], q), [-0.6, 16.5, -0.1], 43, { sx: 0.6 })),
];
