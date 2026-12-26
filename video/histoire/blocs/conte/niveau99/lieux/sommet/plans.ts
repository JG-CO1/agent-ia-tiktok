/** Lieu « sommet » : les caméras du film (16:9). PUR. `EP1` : ce lieu n'est pas dans le Short n°1. Les gestes sont dans jeu.ts : les Shorts 3 et 4 les rejoueront avec d'autres caméras. */
import type { CtxGen } from "../../../../types";
import { PL, vise, type PlanLong } from "../../../atelier/longue";
import { PI, lisse, mel, pt, type V3 } from "../../../fleurs/poses";
import { N, coup, m3, poings, vue, type Donnees, type EtatA } from "../../commun";
import { K, place, type Instants, type Seg } from "./coupe";
import { Q, Q_SOIR, billeDoree, jeu } from "./jeu";
import { DUEL } from "./duel-plans";
import { RAPPEL, debut58, rejoue } from "./rappel";
import { brume } from "./lieu";

type C = { c: CtxGen; d: Donnees; T: number; p: number; /** p lissé */ q: number; k: Instants };
const pl = (id: Seg, titre: string, f: (x: C) => EtatA): PlanLong => { const [s, w] = place(id); return PL("sommet", `SM-${id}`, titre, s, w, (c) => { const d = N(c); return { ...f({ c, d, T: c.T, p: c.p, q: lisse(c.p), k: K(d) }), brouillard: brume(d, c.T) }; }); };
const v2 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const de = (T: number, a: number, b: number): number => lisse((T - a) / Math.max(0.05, b - a));
type Opt = Parameters<typeof vue>[2];
/** Une caméra qui glisse de `a` à `b` en regardant `c` (→ `c2`), net sur `s`. */
const g = (q: number, a: V3, b: V3, c: V3, c2: V3, fov: number, s: V3, o: Opt = { flou: 0.12 }, fov2 = fov): EtatA => vue(vise(m3(a, b, q), m3(c, c2, q), mel(fov, fov2, q), 0.5, 0.5), s, o);
const tete = (d: Donnees, T: number, qui: "nino" | "grand"): V3 => { const j = jeu(d, T), a = (qui === "nino" ? j.nino : j.grand) ?? j.grand ?? j.nino!; return pt(a.sq.tete, [0, 0.4, 0]); };
/** Le motif des poings : toujours le même cadre. */
const motif = (p: number, genre: "large" | "gros") => poings({ point: Q, axe: PI / 2, haut: 6.4 }).cam(p, genre);

export const FILM: PlanLong[] = [
  // ---------------------------------------------------------------- La dernière porte
  pl("POR-1", "Le dernier palier : trois billes dans la main, et il ne sait plus pourquoi", ({ q }) => g(q, [19.0, 1.5, 8.0], [18.6, 1.6, 7.2], [17.7, 2.1, 0], [17.5, 2.1, 0], 42, [17.3, 1.6, 0.7], { flou: 0.1 })),
  pl("POR-2", "Il pousse la porte de la chambre", ({ q }) => g(q, [4.6, 1.3, 5.6], [4.0, 1.5, 6.2], [12.4, 3.0, -0.8], [11.9, 3.0, -0.8], 50, [13, 2, -0.4], { flou: 0.06 })),
  pl("POR-3", "Au milieu de la chambre vide, sur un lit d'enfant : le manteau gris", ({ q }) => g(q, [0.6, 1.5, 8.2], [-0.6, 1.5, 6.9], [-6.2, 3.1, -3], [-6.3, 3.1, -3], 48, [-6.8, 2.4, -2.3], { flou: 0.05 })),
  pl("POR-4", "L'écharpe rouge", ({ d, T, q }) => { const h = tete(d, T, "grand"); return g(q, [-3.6, 2.6, 1.2], [-3.9, 2.7, 0.8], v2(h, [0, -0.45, 0]), v2(h, [0, -0.4, 0]), 36, h, { flou: 0.35 }); }),
  pl("POR-5", "Il se lève, il se lève encore ; il s'approche", ({ q }) => g(q, [-2.4, 1.0, 10.6], [-1.6, 1.1, 10.8], [-3.6, 3.2, -1.2], [-2.0, 3.2, -0.8], 44, [-4, 2.5, -1.5], { flou: 0.06 })),
  pl("POR-6", "Nino serre les poings", ({ q }) => g(q, [-1.0, 0.85, 8.8], [-0.7, 0.9, 8.2], [-0.25, 2.6, 0], [-0.1, 2.75, 0], 47, [0.8, 1.6, 0], { flou: 0.3 })),
  pl("POR-7", "Le 99 se penche, et lui tend le sien", ({ q }) => g(q, [3.4, 1.2, 9.4], [2.4, 1.3, 9.0], [-0.55, 3.25, 0], [-0.6, 3.2, 0], 42, [-0.8, 2, 0], { flou: 0.12 })),
  pl("POR-8", "« T'es prêt, Minus ? »", ({ p }) => vue(motif(p, "large"), Q, { flou: 0.15 })),
  // ---------------------------------------------------------------- Sa bouche a répondu toute seule
  pl("REP-1", "Son bras monte tout seul", ({ q }) => g(q, [0.2, 1.6, 8.0], [0.3, 1.6, 7.5], [0.1, 3.0, 0], [0.1, 3.05, 0], 49, [0.7, 1.6, 0.1], { flou: 0.22 })),
  pl("REP-2", "« Né prêt. »", ({ p, T, k }) => { const c = motif(p, "large"), s = coup(T, k.ne + 0.1, 0.05); return vue({ ...c, pos: v2(c.pos, s) }, Q, { flou: 0.15 }); }),
  // ---------------------------------------------------------------- La bille
  pl("BIL-1", "Il met un genou à terre, il ouvre sa main", ({ q }) => g(q, [2.2, 1.5, 9.4], [1.4, 1.6, 9.0], [-0.6, 3.15, 0], [-0.55, 3.1, 0], 44, [-0.2, 1.5, 0.4], { flou: 0.1 })),
  pl("BIL-2", "Elle brille comme si elle respirait", ({ q }) => g(q, [0.0, 1.9, 7.6], [0.1, 1.9, 7.1], [-0.1, 2.85, 0], [-0.1, 2.95, 0], 49, [0.0, 1.8, 0.1], { flou: 0.28 })),
  pl("BIL-3", "« J'entends cette phrase. Tous les soirs. »", ({ q }) => g(q, [2.4, 1.8, 9.0], [1.9, 1.8, 8.4], [-0.8, 3.05, 0], [-0.8, 3.05, 0], 45, [-1, 3, 0], { flou: 0.16 })),
  pl("BIL-4", "« Un petit, en jaune » : Nino regarde sa manche", ({ q }) => g(q, [-0.9, 1.6, 9.0], [-0.5, 1.6, 8.5], [-0.4, 2.95, 0], [-0.35, 2.95, 0], 45, [0.6, 1.6, 0.1], { flou: 0.12 })),
  pl("BIL-5", "« J'ai peur qu'il lui arrive un truc »", ({ q }) => g(q, [7.0, 5.6, 9.6], [6.2, 6.2, 9.0], [-0.8, 2.3, -1], [-0.8, 2.2, -1], 40, [-0.8, 2, 0], { flou: 0.05 })),
  pl("BIL-6", "Dedans : une petite silhouette jaune", ({ d, T, q }) => { const o = billeDoree(d, T); return g(q, v2(o, [-0.3, 0.3, 2.4]), v2(o, [-0.24, 0.24, 2.0]), o, o, 27, o, { flou: 0.4 }); }),
  pl("BIL-7", "La lumière de la bille jette deux ombres sur le mur : deux frères", ({ q }) => g(q, [-3.4, 1.8, 11.0], [-3.0, 1.9, 10.4], [1.2, 3.4, -4], [1.4, 3.4, -4], 46, [0, 2, -1], { flou: 0 })),
  pl("BIL-8", "Sa main s'arrête à dix centimètres de sa joue", ({ q }) => g(q, [0.6, 1.9, 8.4], [0.5, 1.9, 7.6], [-0.5, 2.95, 0], [-0.45, 2.95, 0], 46, [0, 1.9, 0], { flou: 0.15 })),
  // ---------------------------------------------------------------- Il pourrait frapper
  pl("FRA-1", "Quatre-vingt-dix-sept niveaux dans le bras", ({ q, T, k }) => { const s = coup(T, k.fini, 0.1), t = 0.02 * de(T, k.javais, k.coup); return g(q, v2(v2([4.8, 1.0, 7.4], s), [t * Math.sin(T * 41), t * Math.sin(T * 53), 0]), v2([4.0, 1.1, 6.6], s), [-0.1, 2.7, 0], [-0.2, 2.75, 0], 47, [0.9, 1.6, 0], { flou: 0.12 }); }),
  pl("FRA-2", "Mais si je frappe, la bille casse", ({ q }) => g(q, [0.3, 1.8, 7.5], [0.2, 1.8, 7.0], [-0.15, 2.8, 0], [-0.15, 2.92, 0], 49, [-0.2, 1.9, 0.7], { flou: 0.25 })),
  pl("FRA-3", "Son bras retombe", ({ q }) => g(q, [1.4, 3.4, 9.8], [1.0, 3.7, 10.6], [-0.4, 2.8, -1], [-0.4, 2.8, -1], 41, [0, 2, 0], { flou: 0.05 })),
  pl("FRA-4", "Il regarde l'écharpe", ({ q }) => g(q, [2.0, 2.1, 7.9], [1.5, 2.2, 7.5], [-0.9, 2.8, 0], [-0.9, 2.85, 0], 47, [-1, 3, 0], { flou: 0.22 })),
  pl("FRA-5", "« L'écharpe. Elle est à qui ? »", ({ q }) => g(q, [-2.0, 1.6, 9.2], [-1.7, 1.6, 8.7], [-0.5, 3.0, 0], [-0.5, 3.0, 0], 45, [0.4, 1.8, 0], { flou: 0.12 })),
  pl("FRA-6", "« J'sais plus. »", ({ q }) => g(q, [1.8, 1.8, 8.6], [1.4, 1.9, 8.2], [-0.8, 3.05, 0], [-0.8, 3.05, 0], 46, [-1.1, 3, 0], { flou: 0.16 })),
  pl("FRA-7", "Le dessin : un grand, un petit", ({ q }) => g(q, [-3.2, 3.6, -0.6], [-4.2, 4.1, -2.4], [-5.6, 4.6, -9], [-5.8, 4.65, -9], 40, [-6, 4.7, -9], { flou: 0.05 })),
  pl("FRA-8", "« N'oublie pas : … » : il n'y a plus rien d'écrit après", ({ q }) => g(q, [2.6, 1.5, 9.6], [2.8, 1.6, 8.8], [1.0, 4.0, -5], [1.2, 4.1, -5], 48, [2, 5, -9], { flou: 0 })),
  pl("FRA-9", "Un grand, un petit : la même posture", ({ q }) => g(q, [-0.4, 1.7, 9.8], [-0.4, 1.7, 8.8], [-0.4, 3.1, 0], [-0.4, 3.1, 0], 45, [-0.4, 2, 0], { flou: 0.12 })),
  // ---------------------------------------------------------------- Il donne
  pl("DON-1", "Il ouvre sa main, et il donne une de ses billes", ({ q }) => g(q, [2.0, 1.6, 9.0], [1.4, 1.7, 8.7], [-0.5, 3.1, 0], [-0.5, 3.1, 0], 45, [0, 1.6, 0.3], { flou: 0.12 })),
  pl("DON-2", "97 monte, 99 descend : 98, 98", ({ q }) => g(q, [-0.2, 2.3, 9.4], [-0.3, 2.6, 8.6], [-0.4, 3.0, 0], [-0.4, 3.1, 0], 43, [-0.4, 2.6, 0], { flou: 0.08 })),
  pl("DON-3", "Pour la première fois, pareils", ({ q }) => g(q, [-2.4, 1.5, 8.9], [-1.5, 1.6, 9.3], [-0.5, 3.0, 0], [-0.45, 3.05, 0], 44, [-0.4, 2.4, 0], { flou: 0.1 })),
  // ---------------------------------------------------------------- Toute la rue
  pl("TOU-1", "Derrière lui, la porte s'ouvre", ({ q }) => g(q, [-4.0, 2.2, 8.6], [-3.8, 2.3, 8.0], [4.0, 3.2, -0.6], [4.4, 3.2, -0.6], 50, [4, 2, 0], { flou: 0 })),
  pl("TOU-2", "Bako. Le quarante.", ({ q }) => g(q, [3.0, 1.4, 5.2], [2.4, 1.5, 5.6], [8.8, 3.1, -1.8], [6.6, 3.1, -2.4], 52, [9, 2.5, -1.5], { flou: 0.04 })),
  pl("TOU-3", "La soixante. Le boulanger.", ({ q }) => g(q, [4.4, 1.7, 6.6], [3.8, 1.8, 7.2], [8.8, 2.6, -1.4], [7.6, 2.8, -1.8], 50, [8.5, 2, -1.5], { flou: 0.04 })),
  pl("TOU-4", "Ma voisine. Toute la rue.", ({ q }) => g(q, [2.8, 2.8, 8.8], [2.6, 3.2, 9.4], [9.2, 2.5, -1.0], [8.9, 2.6, -1.4], 46, [8, 2, -1], { flou: 0 })),
  pl("TOU-5", "Chacun donne une bille", ({ q }) => g(q, [-2.6, 2.5, 9.6], [-1.8, 2.9, 9.8], [2.2, 3.0, -1.2], [2.0, 3.0, -1.2], 50, [2, 2, -1], { flou: 0 })),
  pl("TOU-6", "Quatre-vingt-dix. Soixante. Trente. Dix.", ({ p }) => { const a = mel(-0.12, 0.3, p), r = mel(9.2, 8.2, p); return vue(vise([-1.1 + r * Math.sin(a), mel(2.0, 1.8, p), -0.2 + r * Math.cos(a)], [mel(-0.1, 0.1, p), mel(3.2, 2.8, p), -0.2], mel(47, 44, p), 0.5, 0.5), [-1.2, 2, 0], { flou: 0.12 }); }),
  pl("TOU-7", "Et à chaque bille, il devenait plus petit", ({ q }) => g(q, [-3.6, 7.6, 11.0], [-3.0, 8.4, 10.2], [1.9, 2.3, -1.8], [1.7, 2.2, -1.6], 46, [-0.6, 1, 0], { flou: 0 })),
  // ---------------------------------------------------------------- Lou
  pl("LOU-1", "À zéro : un mec fatigué", ({ q }) => g(q, [0.6, 1.5, 8.0], [0.2, 1.45, 6.8], [-0.5, 2.0, 0], [-0.6, 1.85, 0], 41, [-1.4, 1.3, 0], { flou: 0.18 })),
  pl("LOU-2", "Il serre l'écharpe contre lui", ({ q }) => g(q, [-0.2, 1.4, 6.0], [-0.4, 1.35, 5.3], [-0.8, 1.95, 0], [-0.9, 1.92, 0], 44, [-1.5, 1.4, 0], { flou: 0.28 })),
  pl("LOU-3", "« Lou. »", ({ d, T, q }) => { const h = tete(d, T, "grand"); return g(q, v2(h, [-0.7, 0.0, 4.7]), v2(h, [-0.65, 0.02, 4.4]), v2(h, [-0.1, 0.3, 0]), v2(h, [-0.08, 0.3, 0]), 40, h, { flou: 0.4 }); }),
  pl("LOU-4", "Il pleure", ({ q }) => g(q, [-1.5, 1.7, 8.8], [-1.7, 1.8, 9.6], [-0.9, 2.75, -0.4], [-0.8, 2.85, -0.6], 45, [-1.4, 1.3, 0], { flou: 0.12 })),
  pl("LOU-5", "Cette fois, il sait pourquoi : la main de Bako sur son épaule", ({ q }) => g(q, [0.4, 1.7, 8.6], [0.0, 1.8, 7.8], [-1.3, 2.8, -0.6], [-1.4, 2.75, -0.6], 44, [-1.5, 1.6, -0.4], { flou: 0.12 })),
  // ---------------------------------------------------------------- Dans la bille
  pl("LIT-1", "Il lui rend la bille dorée ; Nino regarde dedans", ({ d, T, k }) => { const u = de(T, k.rendu + 0.1, k.dedans2 + 0.1), v = de(T, k.dedans2 + 0.45, k.heure - 0.1) ** 1.6, o = billeDoree(d, T); return vue(vise(m3(m3([-0.4, 1.7, 6.6], [-1.1, 1.8, 5.0], u), v2(o, [-0.14, 0.08, 0.62]), v), m3([-0.45, 1.9, 0], o, Math.max(0.6 * u, v)), mel(44, 34, v), 0.5, 0.5), o, { flou: 0.2 }); }),
  pl("LIT-2", "Il a une heure, dans un petit lit", ({ q }) => g(q, [0.9, 3.0, 2.0], [0.5, 2.5, 1.5], [0.05, 0.75, -0.1], [0.0, 0.78, -0.08], 44, [0.1, 0.9, 0], { flou: 0.12 })),
  pl("LIT-3", "Un enfant qui me regarde, avec des yeux énormes", ({ q }) => g(q, [0.36, 1.2, -1.15], [0.28, 1.24, -0.98], [-0.42, 1.72, 1.1], [-0.42, 1.72, 1.1], 58, [-0.42, 1.7, 0.9], { flou: 0.15 })),
  pl("LIT-4", "Il tend son poing, tout doucement", ({ q }) => g(q, [1.7, 1.95, -3.6], [1.4, 1.9, -3.2], [-0.35, 1.42, 0.45], [-0.36, 1.4, 0.45], 42, [-0.3, 1.2, 0.4], { flou: 0.12 })),
  pl("LIT-5", "« T'es prêt, Minus ? » : le plus petit poing du monde", ({ q }) => g(q, [0.66, 1.78, -2.4], [0.54, 1.72, -2.15], v2(Q_SOIR, [-0.02, 0.27, 0.1]), v2(Q_SOIR, [-0.02, 0.25, 0.1]), 42, Q_SOIR, { flou: 0.25 })),
  // ---------------------------------------------------------------- L'aube
  pl("AUB-1", "L'aube ; il redevient jaune", ({ q }) => g(q, [6.4, 1.6, -1.4], [6.8, 1.6, -2.4], [8.75, 1.95, -7.6], [8.75, 1.9, -7.6], 43, [8.75, 1.6, -7.3], { flou: 0.15 })),
  pl("AUB-2", "Il la serre contre lui", ({ q }) => g(q, [10.3, 1.7, -2.4], [9.9, 1.65, -2.9], [8.75, 1.62, -7.4], [8.75, 1.62, -7.4], 43, [8.75, 1.6, -7.3], { flou: 0.22 })),
  pl("AUB-3", "Il reviendra pas", ({ q }) => g(q, [3.6, 1.7, 4.2], [4.2, 1.8, 2.6], [8.4, 3.5, -8], [8.4, 3.4, -8], 49, [8.7, 1.6, -8], { flou: 0 })),
  pl("AUB-4", "Ça, j'étais pas prêt", ({ q }) => g(q, [6.6, 1.7, -2.6], [7.0, 1.75, -3.2], [8.6, 1.85, -7.4], [8.65, 1.85, -7.4], 40, [8.75, 1.9, -7.3], { flou: 0.2 })),
];
/** La phrase ajoutée au sommet (voir rappel.ts). */
const DONNEE: PlanLong[] = [
  { ...pl("FRA-9", "", ({ q }) => g(q, [0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0], 40, [0, 0, 0])), id: "SM-DNE-1", titre: "« La quatrième seconde, j'l'ai pas prise. » : on revoit le poing, arrêté à un doigt", scene: 4, mot: 145, dt: RAPPEL.x + 0.06, vif: true, etat: (c: CtxGen) => { const d = N(c), T = rejoue(d, c.T), P = DUEL.find((x) => x.id === "CD-58")!, a = debut58(d); return P.etat({ ...c, T, t: T - a, p: Math.min(1, (T - a) / 1.58) }); } } as PlanLong,
  { ...pl("FRA-9", "", ({ d, T, q }) => { const h = tete(d, T, "nino"); return g(q, v2(h, [1.6, -0.3, 4.3]), v2(h, [1.4, -0.28, 3.95]), v2(h, [-0.42, 0.42, 0]), v2(h, [-0.4, 0.44, 0]), 44, h, { flou: 0.4 }); }), id: "SM-DNE-2", titre: "« J'l'ai donnée. » : il relève la tête vers lui", scene: 4, mot: 145, dt: RAPPEL.x + RAPPEL.d + 0.06, vif: true } as PlanLong,
];
/** Quand il dit « Lou », il retrouve son vrai nom : un petit carton doux, sans coup. */
const sacha = (d: Donnees, T: number): object => { const a = K(d).lou + 0.4; return T >= a ? { carton: { nom: "SACHA", niveau: "NIVEAU 0", k: T - a, doux: 9, cote: "g" } } : {}; };
/** Version 2 : le grand combat remplace le plan où il tend son poing (il le tend dans le ciel) ; « Nino serre les poings » s'arrête quand le combat commence. */
const REFAITS = ["SM-POR-7"];
export const V2: PlanLong[] = [...FILM.filter((x) => !REFAITS.includes(x.id)), ...DUEL, ...DONNEE].map((x) => (x.id === "SM-LOU-3" ? { ...x, etat: (c: CtxGen) => ({ ...x.etat(c), ...sacha(N(c), c.T) }) } as PlanLong : x));
export const EP1: PlanLong[] = [];
