/**
 * Lieu « maison » : les plans. PUR. `FILM` = film 16:9, un plan toutes les 2 à 4 s, coupé sur les mots ; `EP1` = Short n°1 (vertical) : mêmes gestes, mêmes instants, seule la caméra change.
 * Le cadreur (cadre.ts) garantit les personnages entiers, chiffre compris : on dit QUI et d'OÙ ; `az` = 0 depuis le fond du salon, π/2 depuis la fenêtre, π depuis la porte.
 */
import type { CtxGen } from "../../../../types";
import type { Cam } from "../../../../maths";
import type { EtatA } from "../../../atelier/Scene";
import { PI, k01, lisse, mel, type V3 } from "../../../fleurs/poses";
import { N, PE, PF, bornes, coup, cut, f as finMot, film, m3, ou, passage, plus3, poings, t, vise, viser, vue, type ActeurM, type Donnees, type Ou, type PlanLong } from "../../commun";
import { entreR, points, tient, type Coupe, type Regard } from "./cadre";
import { K, eclair, phase, type Instants } from "./coupe";
import { ELIO_1, LIT, POING } from "./geo";
import { MAIN_BILLE, MAIN_G, billeToi, gens, photoA, surTable, type Gens } from "./jeu";
import { CH_ELIO } from "./geo";
import { DUEL } from "./duel-plans";
import { cartonZero, ouverture } from "./ouverture";
import { BLOC } from "./promesse";
import { TOUR } from "./geo";

/** Plan de la maison ; `mur` = le mur effacé derrière la caméra. */
type PlanM = PlanLong & { mur?: string };
type Nom = "nino" | "elio" | "n99" | "mere";
type X = { T: number; q: number; d: Donnees; k: Instants; a: number; b: number; cadre: (qui: Array<Nom | [Nom, Coupe] | V3>, r: Regard, r2?: Partial<Regard>, quand?: number[]) => Cam; G: (T: number) => Gens };
const cache = new Map<string, V3[]>();
const gensA = (d: Donnees, T: number): Gens => { const e = eclair(d, T); return gens(d, e.Tj, e.n >= 0 ? "quatre" : phase(d, T)); };
const fabrique = (P: typeof PF, liste: () => PlanM[], ratio: number) => (id: string, titre: string, ici: Ou, f: (x: X) => EtatA, mur?: string): PlanM => ({ mur, ...P("maison", id, titre, ici, (c: CtxGen) => {
  const d = N(c), a = c.T - c.t, p = passage(d, a + 0.2), fin = bornes(d, p)[1], b = liste().reduce((m, x) => { const s = t(d, x.scene, x.mot); return s > a + 0.3 && s < m ? s : m; }, fin === Infinity ? a + 3 : fin), q = lisse(c.p), G = (T: number): Gens => gensA(d, T);
  const cadre: X["cadre"] = (qui, r, r2 = {}, quand) => { const cle = `${id}|${d.mots?.length ?? 0}|${qui.map((x) => (typeof x === "string" ? x : x.join(","))).join(";")}`; let P = cache.get(cle); if (!P) { P = []; for (const T of quand ?? [a + 0.12, (a + b) / 2, b - 0.12]) { const g = G(T); for (const x of qui) { if (typeof x !== "string" && typeof x[0] === "number") { P.push(x as V3); continue; } const [n, c2] = typeof x === "string" ? ([x, "entier"] as const) : (x as [Nom, Coupe]), A: ActeurM | undefined = g[n]; if (A) P.push(...points(A, c2)); } } cache.set(cle, P); } return tient(P, entreR(r, r2, q), ratio); };
  return f({ T: c.T, q, d, k: K(d), a, b, cadre, G });
}) });
const pl = fabrique(PF, () => FILM, 16 / 9), pv = fabrique(PE, () => EP1, 9 / 16);
const bouge = (c: Cam, v: V3): Cam => ({ ...c, pos: plus3(c.pos, v), look: plus3(c.look, v) });
const libre = (p0: V3, p1: V3, s0: V3, s1: V3, f0: number, f1: number, q: number, sx = 0.5, sy = 0.5): Cam => vise(m3(p0, p1, q), m3(s0, s1, q), mel(f0, f1, q), sx, sy);
const tete = (a: ActeurM | undefined, repli: V3 = [0, 2, 0]): V3 => (a ? ou(a, "tete") : repli);
/** Couleur perdue : quand la bille est prise, l'image se vide d'un quart. */
const SOIR = { chaud: 0.12, vig: 0.22 } as const, NUIT = { chaud: -0.04, vig: 0.26 } as const, GRIS = { sat: 0.78, chaud: -0.08, vig: 0.28 } as const, MATIN = { chaud: 0.05, vig: 0.14 } as const;
const MOTIF = (q: number, haut = 4.35): Cam => poings({ point: POING, axe: 0, haut }).cam(q);

export const FILM: PlanM[] = [
  // ---------------------------------------------------------------- Ouverture : 61 contre 99
  pl("OUV-1", "Tout le salon : 61 à gauche, 99 plié dans la porte", [0, 0], ({ cadre, G, a, T }) => vue(bouge(cadre(["elio", "n99"], { az: 0.34, el: 0.05, fov: 44, m: [0.05, 0.12, 0.05, 0.08], px: 0.9, z: 0.98 }, { az: 0.42, el: 0.09, z: 1.12 }), coup(T, 0, 0.12)), tete(G(a).n99), { ...NUIT, flou: 0.05 })),
  pl("OUV-2", "Elio de face : le plus fort du quartier", [0, 6], ({ cadre, G, T }) => vue(cadre(["elio"], { az: -2.72, el: -0.06, fov: 52, m: [0.1, 0.1, 0.06, 0.06], px: 0.7, z: 1.04 }, { az: -2.62, z: 0.94 }), tete(G(T).elio), { ...NUIT, flou: 0.3 })),
  pl("OUV-3", "Il entre en se pliant", [0, 11], ({ cadre, G, T }) => vue(cadre(["n99"], { az: 0.72, el: 0.0, fov: 42, m: [0.12, 0.12, 0.05, 0.06], px: 0.3, z: 1.06 }, { az: 0.62, z: 0.98 }), tete(G(T).n99), { ...NUIT, flou: 0.2 })),
  pl("OUV-4", "Il se redresse, le chiffre monte jusqu'au plafond", [0, 19], ({ cadre, G, T }) => vue(cadre(["elio", "n99"], { az: 0.06, el: -0.2, fov: 46, m: [0.06, 0.1, 0.05, 0.06], z: 1 }, { az: 0.14, el: -0.26, z: 1.05 }), tete(G(T).n99), { ...NUIT, flou: 0.05 })),
  pl("OUV-5", "Quatre secondes, en quatre éclairs", [0, 27], ({ d, T, k }) => {
    const e = eclair(d, T), n = Math.max(0, e.n), g = gens(d, e.Tj, "quatre"), q = k.quatre, S = [q.frappe + 0.1, q.bouge - 0.3, q.sort + 0.9, q.referme + 0.1][n], h = gens(d, S, "quatre"), P: V3[] = [];
    if (n === 0 || n === 1) { P.push(...points(h.elio!), ...points(h.n99!)); return vue(tient(P, n ? { az: -0.14, el: -0.05, fov: 40, z: 1.02 } : { az: 0.28, el: 0.03, fov: 48, m: [0.12, 0.12, 0.06, 0.08] }), tete(g.elio), { ...NUIT, flou: 0 }); }
    if (n === 2) { P.push(...points(h.elio!, "buste"), MAIN_G); return vue(tient(P, { az: 0.12, el: 0.02, fov: 36, m: [0.14, 0.14, 0.07, 0.12] }), MAIN_G, { ...NUIT, flou: 0.4 }); }
    P.push([MAIN_G[0] - 0.7, MAIN_G[1] - 0.6, MAIN_G[2]], [MAIN_G[0] + 0.7, MAIN_G[1] + 0.75, MAIN_G[2]], ...points(h.n99!, "tete", true)); return vue(tient(P, { az: 0.3, el: -0.1, fov: 36, m: [0.2, 0.2, 0.08, 0.12] }), MAIN_G, { ...NUIT, flou: 0.4 });
  }),
  pl("OUV-6", "Et moi, zéro : Nino de face sous la table, le 99 immense derrière ; puis la caméra file vers la silhouette dans la porte, où tombe le titre", [0, 32], ({ cadre, G, T, d, b }) => {
    const A = cadre(["nino", "n99"], { az: 0.26, el: 0.0, fov: 47, m: [0.12, 0.12, 0.05, 0.06], z: 1.12 }, { az: 0.32, el: -0.03, z: 0.98 }), Z = cartonZero(d), z = Z[1] < Infinity ? Z[1] - 0.14 : finMot(d, 0, 36), k = k01(T, z + 0.1, z + 0.58), u = k01(T, z + 0.5, b), B = libre([-0.1, 1.75, 5.5], [-0.1, 1.75, 5.1], [0, 1.4, -6], [0, 1.5, -6], 56, 56, u), h = G(T);
    return { ...vue({ pos: m3(A.pos, B.pos, k), look: m3(A.look, B.look, k), fov: mel(A.fov, B.fov, k) }, k < 0.5 ? tete(h.nino) : tete(h.n99), { ...NUIT, flou: mel(0.12, 0.03, k) }), ...(T >= Z[0] && T < Z[1] ? { carton: { nom: "NINO «\u00a0ZÉRO\u00a0»", niveau: "NIVEAU 0", k: T - Z[0], cote: "g" } } : {}) };
  }),

  // ---------------------------------------------------------------- Le poing
  pl("POI-1", "Tous les soirs, il me tendait son poing", [1, 190], ({ cadre, G, T }) => vue(cadre(["elio", "nino"], { az: -1.3, el: 0.06, fov: 48, z: 1.02 }, { az: -1.38, z: 0.95 }), tete(G(T).elio), { ...SOIR, flou: 0.1 })),
  pl("POI-2", "« T'es prêt, Minus ? »", [1, 198], ({ cadre, G, T }) => vue(cadre([["elio", "buste"], ["nino", "buste"]], { az: 0.84, el: 0.03, fov: 60, m: [0.08, 0.08, 0.06, 0.12], z: 1.0 }, { az: 0.82, z: 0.95 }), tete(G(T).elio), { ...SOIR, flou: 0.35 })),
  pl("POI-3", "« Né prêt » : le grand poing, le petit poing", [1, 202], ({ q }) => vue(MOTIF(q), POING, { ...SOIR, flou: 0.15 })),

  // ---------------------------------------------------------------- La bille dorée
  pl("DOR-1", "De la rue, à travers la fenêtre : il ouvre sa main", [1, 204], ({ cadre }) => vue(cadre([["elio", "buste"], ["nino", "buste"]], { az: PI + 0.1, el: 0.0, fov: 34, m: [0.1, 0.1, 0.06, 0.14], z: 1.06 }, { az: PI - 0.02, z: 0.98 }), MAIN_BILLE, { ...SOIR, flou: 0.25 })),
  pl("DOR-2", "Ce qu'il y a dedans : le reflet de Nino se pose sur la petite silhouette", [1, 212], ({ q, G, b }) => { const h = ou(G(b).elio!, "mainG"), B: V3 = [h[0], h[1] + 0.27, h[2]]; return vue(libre([B[0] - 0.35, B[1] + 0.95, B[2] - 2.5], [B[0] - 0.28, B[1] + 0.8, B[2] - 2.1], [B[0], B[1] - 0.05, B[2]], [B[0], B[1] - 0.04, B[2]], 15.6, 15, q, 0.5, 0.5), B, { ...SOIR, flou: 0.6 }); }),
  pl("DOR-3", "« Ce qui me rend fort »", [1, 218], ({ cadre, G, T }) => vue(cadre(["elio", "nino"], { az: 0.36, el: 0.03, fov: 40, z: 1.06 }, { az: 0.28, z: 0.98 }), tete(G(T).elio), { ...SOIR, flou: 0.3 })),
  pl("DOR-4", "« Et quand tu te bats… »", [1, 227], ({ cadre, G, T }) => vue(cadre([["elio", "buste"], ["nino", "buste"]], { az: PI + 0.3, el: 0.03, fov: 32, m: [0.1, 0.1, 0.05, 0.12], z: 0.98 }, { az: PI + 0.22, z: 1.03 }), tete(G(T).elio), { ...SOIR, flou: 0.3 })),
  pl("DOR-5", "« Regarde ce qu'il a perdu » : la ville, la tour, les lumières oubliées", [1, 240], ({ cadre }) => vue(cadre(["elio", "nino"], { az: 0.12, el: 0.02, fov: 38, z: 1.02 }, { az: 0.04, el: -0.02, z: 1.16 }), [-15.8, 3, -30], { ...SOIR, flou: 0 })),

  // ---------------------------------------------------------------- Les pâtes, trois coups
  pl("PAT-1", "Hier soir, on mangeait des pâtes", [1, 245], ({ cadre, G, T }) => vue(cadre(["elio", "nino"], { az: 0.38, el: 0.12, fov: 38, m: [0.1, 0.1, 0.06, 0.06], z: 1.12 }, { az: 0.28, z: 1 }), tete(G(T).nino), { ...SOIR, flou: 0.15 })),
  pl("PAT-2", "Toc, toc : l'eau tremble, la fourchette tourne encore", [1, 251], ({ cadre, G, T }) => vue(cadre([["elio", "buste"], ["nino", "buste"]], { az: 1.42, el: 0.1, fov: 38, m: [0.08, 0.08, 0.06, 0.1], z: 1.02 }, { az: 1.38, z: 0.94 }), tete(G(T).elio), { ...SOIR, flou: 0.3 }), "E"),
  pl("PAT-3", "Toc : tous les deux regardent la porte", [1, 253], ({ cadre, G, T }) => vue(cadre(["elio", "nino"], { az: -2.85, el: 0.03, fov: 54, m: [0.06, 0.06, 0.06, 0.08], z: 1.04 }, { az: -2.9, z: 0.97 }), tete(G(T).elio), { ...SOIR, flou: 0.15 })),
  pl("PAT-4", "Toutes les lumières de la rue s'éteignent, de la tour jusqu'à la maison", [1, 254], ({ q }) => vue(libre([0.9, 3.4, -7.4], [0.6, 3.1, -7.9], [-1.2, 5.2, -44], [-1.0, 4.4, -40], 52, 56, q, 0.5, 0.46), [0, 3, -34], { ...NUIT, flou: 0 })),
  pl("PAT-5", "Pour la première fois, Elio a peur", [1, 263], ({ cadre, G, T }) => vue(cadre(["elio", "nino"], { az: 3.12, el: 0.02, fov: 52, m: [0.07, 0.07, 0.06, 0.08], z: 1.02 }, { az: 3.16, z: 0.96 }), tete(G(T).elio), { ...NUIT, flou: 0.2 })),
  pl("PAT-6", "Il se lève", [1, 271], ({ cadre, G, T }) => vue(cadre([["elio", "buste"]], { az: 3.66, el: -0.05, fov: 34, m: [0.3, 0.12, 0.06, 0.1], z: 1.1 }, { az: 3.7, z: 1.0 }), tete(G(T).elio), { ...NUIT, flou: 0.4 })),
  pl("PAT-7", "« Minus. Sous la table. »", [1, 277], ({ cadre, G, T }) => vue(cadre(["elio", "nino"], { az: -0.42, el: 0.1, fov: 40, m: [0.1, 0.1, 0.06, 0.05], z: 1.04 }, { az: -0.36, z: 0.97 }), tete(G(T).elio), { ...NUIT, flou: 0.2 })),
  pl("PAT-8", "« Et tu sors pas. »", [1, 281], ({ cadre, G, T }) => vue(cadre(["elio", "nino"], { az: 2.28, el: 0.03, fov: 57, m: [0.06, 0.06, 0.06, 0.08], z: 1.0 }, { az: 2.24, z: 0.96 }), tete(G(T).nino), { ...NUIT, flou: 0.1 })),

  // ---------------------------------------------------------------- Le manteau gris
  pl("MAN-1", "Un long manteau gris", [1, 285], ({ cadre, G, T }) => vue(cadre(["elio", "n99"], { az: 0.12, el: -0.02, fov: 37, m: [0.08, 0.08, 0.05, 0.08], px: 0.4, z: 1.04 }, { az: 0.16, z: 0.96 }), tete(G(T).n99), { ...NUIT, flou: 0.1 })),
  pl("MAN-2", "Autour du cou, une écharpe rouge", [1, 289], ({ cadre, G, T }) => vue(cadre([["n99", "tete"]], { az: 0.42, el: -0.1, fov: 50, m: [0.2, 0.1, 0.06, 0.2], px: 1, z: 1.12 }, { az: 0.48, z: 1.04 }), tete(G(T).n99), { ...NUIT, flou: 0.35 })),
  pl("MAN-3", "Une écharpe d'enfant, avec une étiquette", [1, 296], ({ G, q, a }) => { const A = G(a + 0.4).n99!, h = ou(A, "tete"), S: V3 = [h[0] - 0.3, h[1] - 0.8, h[2] + 0.55]; return vue(libre([S[0] + 0.3, S[1] - 0.2, S[2] + 3.7], [S[0] + 0.1, S[1] - 0.15, S[2] + 3.2], S, S, 40, 39, q, 0.5, 0.5), S, { ...NUIT, flou: 0.5 }); }),
  pl("MAN-4", "Trop petite pour lui : tous les trois dans la pièce", [1, 299], ({ cadre, G, T }) => vue(cadre(["nino", "n99", "elio"], { az: 1.6, el: 0.0, fov: 42, m: [0.05, 0.05, 0.05, 0.06], z: 1.04 }, { az: 1.68, z: 0.98 }), tete(G(T).n99), { ...NUIT, flou: 0 }), "E"),
  pl("MAN-5", "« La tienne, elle brille plus que les autres »", [1, 303], ({ cadre, G, T }) => vue(cadre(["elio", "n99"], { az: 0.42, el: -0.05, fov: 46, m: [0.08, 0.08, 0.05, 0.08], z: 1.04 }, { az: 0.36, z: 0.96 }), tete(G(T).elio), { ...NUIT, flou: 0.15 })),
  pl("MAN-6", "« Tu l'auras pas »", [1, 311], ({ cadre, G, T }) => vue(cadre(["elio"], { az: -2.68, el: -0.12, fov: 54, m: [0.1, 0.1, 0.06, 0.06], px: 0.6, z: 1.02 }, { az: -2.6, z: 0.94 }), tete(G(T).elio), { ...NUIT, flou: 0.35 })),

  // ---------------------------------------------------------------- Quatre secondes
  pl("QUA-1", "Une seconde : mon frère frappe", [1, 314], ({ cadre, T, k }) => vue(bouge(cadre(["elio", "n99"], { az: 0.24, el: 0.05, fov: 52, m: [0.1, 0.08, 0.05, 0.15], z: 1.06 }, { az: 0.18, z: 0.94 }), coup(T, k.quatre.frappe, 0.14)), [-0.6, 2, -3], { ...NUIT, flou: 0 })),
  pl("QUA-2", "Deux : il n'a pas bougé, tout flotte", [1, 319], ({ cadre, T, k }) => vue(bouge(cadre(["elio", "n99"], { az: -0.12, el: -0.06, fov: 40, m: [0.1, 0.1, 0.05, 0.08], z: 1.0 }, { az: -0.2, z: 1.06 }), coup(T, k.quatre.bouge + 0.1, 0.05)), [-0.6, 2, -3], { ...NUIT, flou: 0 })),
  pl("QUA-3", "Trois : la bille dorée sort d'Elio", [1, 325], ({ cadre }) => vue(cadre(["elio", "n99"], { az: 0.26, el: 0.0, fov: 46, m: [0.06, 0.06, 0.04, 0.14], z: 1.02 }, { az: 0.16, z: 0.92 }), [-0.9, 2.4, -2.6], { ...NUIT, flou: 0.1 })),
  pl("QUA-4", "Toute seule", [1, 329], ({ q }) => { const S = m3([ELIO_1[0] + 0.6, 2.7, ELIO_1[2] + 0.2], [MAIN_G[0] - 0.2, MAIN_G[1] + 0.4, MAIN_G[2]], q); return vue(libre([S[0] - 0.4, 3.3, S[2] + 5.0], [S[0] + 0.1, 3.5, S[2] + 4.2], S, S, 36, 34, q, 0.5, 0.52), S, { ...NUIT, flou: 0.4 }); }),
  pl("QUA-5", "Quatre : il referme la main dessus", [1, 333], ({ cadre }) => vue(cadre(["n99", "elio"], { az: 0.42, el: -0.06, fov: 42, m: [0.1, 0.1, 0.05, 0.14], z: 1.06 }, { az: 0.34, z: 0.96 }), MAIN_G, { ...NUIT, flou: 0.15 })),
  pl("QUA-6", "Mon frère n'est pas tombé", [1, 339], ({ cadre, G, T }) => vue(cadre(["elio"], { az: 0.1, el: -0.03, fov: 38, m: [0.2, 0.3, 0.06, 0.08], z: 1.08 }, { az: 0.16, z: 0.98 }), tete(G(T).elio), { ...GRIS, flou: 0.25 })),
  pl("QUA-7", "Son chiffre clignote, trois fois, et s'éteint", [1, 348], ({ cadre, G, T }) => vue(cadre([["elio", "buste"]], { az: 0.1, el: -0.04, fov: 32, m: [0.24, 0.24, 0.07, 0.12], z: 1.0 }, { z: 1.14 }), tete(G(T).elio), { ...GRIS, flou: 0.4 })),
  pl("QUA-8", "Debout, en regardant sous la table", [1, 356], ({ cadre, G, T }) => vue(cadre(["elio", "nino", ["n99", "tete"]], { az: -0.24, el: 0.03, fov: 56, m: [0.07, 0.07, 0.05, 0.12], z: 1.1 }, { az: -0.1, z: 0.94 }), tete(G(T).elio), { ...GRIS, flou: 0.05 })),

  // ---------------------------------------------------------------- Il pleure
  pl("PLE-1", "Il se baisse", [1, 362], ({ cadre, G, T }) => vue(cadre(["n99", "nino"], { az: -0.5, el: 0.0, fov: 44, m: [0.08, 0.08, 0.05, 0.06], z: 1.02 }, { az: -0.56, z: 0.94 }), tete(G(T).n99), { ...GRIS, flou: 0.05 })),
  pl("PLE-2", "Il tend sa main vers moi", [1, 368], ({ cadre, G, b }) => vue(cadre([["n99", "buste"], "nino"], { az: 1.62, el: 0.06, fov: 44, m: [0.07, 0.07, 0.06, 0.1], z: 1.04 }, { az: 1.7, z: 0.96 }, [b - 1.6, b - 0.1]), tete(G(b).n99), { ...GRIS, flou: 0.1 }), "E"),
  pl("PLE-3", "J'ai fermé les yeux", [1, 378], ({ cadre, G, T }) => vue(cadre(["nino"], { az: 2.42, el: 0.08, fov: 40, m: [0.24, 0.24, 0.08, 0.1], z: 1.1 }, { az: 2.48, z: 0.98 }), tete(G(T).nino), { ...GRIS, flou: 0.3 })),
  pl("PLE-4", "Rien", [1, 382], ({ cadre, G, T }) => vue(cadre(["nino", ["n99", "buste"]], { az: -0.62, el: 0.04, fov: 38, m: [0.08, 0.1, 0.07, 0.1], z: 1.03 }, { az: -0.6, z: 0.98 }), tete(G(T).nino), { ...GRIS, flou: 0.1 })),
  pl("PLE-5", "Sa main tremble", [1, 383], ({ q }) => vue(libre([6.45, 1.75, -1.35], [6.2, 1.7, -1.3], [2.62, 1.45, -1.15], [2.66, 1.43, -1.15], 41, 40, q, 0.5, 0.5), [2.2, 1.2, -1.6], { ...GRIS, flou: 0.25 })),
  pl("PLE-6", "Et il pleure", [1, 388], ({ cadre, G, T }) => vue(cadre([["n99", "tete"]], { az: 1.02, el: 0.2, fov: 36, m: [0.14, 0.14, 0.07, 0.16], z: 1.02 }, { az: 1.06, z: 0.92 }), tete(G(T).n99), { ...GRIS, flou: 0.4 }), "E"),
  pl("PLE-7", "« C'est quoi, ça ? »", [1, 391], ({ cadre, G, T }) => vue(cadre(["n99", "nino"], { az: -0.42, el: 0.03, fov: 40, m: [0.08, 0.08, 0.05, 0.08], z: 1.02 }, { az: -0.5, z: 0.98 }), tete(G(T).n99), { ...GRIS, flou: 0.1 })),
  pl("PLE-8", "Il touche sa joue, il regarde son doigt", [1, 395], ({ cadre, G, T }) => vue(cadre([["n99", "tete"]], { az: 1.3, el: -0.02, fov: 40, m: [0.14, 0.14, 0.06, 0.3], z: 1.03 }, { az: 1.22, z: 0.97 }), tete(G(T).n99), { ...GRIS, flou: 0.35 }), "E"),
  pl("PLE-9", "Il recule, il se cogne, il s'en va", [1, 406], ({ cadre, a }) => vue(cadre(["n99", "elio"], { az: 0.14, el: 0.02, fov: 48, m: [0.08, 0.1, 0.05, 0.14], z: 1.0 }, { az: 0.08, z: 1.0 }, [a + 0.1, a + 0.7]), [0, 3, -5], { ...GRIS, flou: 0 })),
  pl("PLE-10", "Il a tué mon frère en quatre secondes", [1, 410], ({ cadre, G, T }) => vue(cadre(["elio"], { az: -0.17, el: 0.0, fov: 38, m: [0.08, 0.42, 0.08, 0.08], px: 0.9, z: 1.12 }, { az: -0.2, z: 1.02 }), tete(G(T).elio), { ...GRIS, flou: 0.05 })),
  pl("PLE-11", "Et moi, il n'a pas pu me toucher", [1, 418], ({ cadre, G, T }) => vue(cadre(["nino", ["elio", "entier"]], { az: -2.98, el: 0.06, fov: 42, m: [0.1, 0.06, 0.06, 0.08], z: 0.98 }, { az: -3.05, z: 1.05 }), tete(G(T).nino), { ...GRIS, flou: 0.1 })),

  // ---------------------------------------------------------------- La photo
  pl("PHO-1", "Je suis rentré", [1, 553], ({ cadre, G, T }) => vue(cadre(["nino"], { az: -0.55, el: 0.04, fov: 54, m: [0.12, 0.1, 0.07, 0.07], z: 1.06 }, { az: -0.62, z: 1.0 }), tete(G(T).nino), { ...SOIR, flou: 0.1 })),
  pl("PHO-2", "J'ai pris sa photo", [1, 555], ({ q }) => vue(libre([-11.3, 3.1, -2.7], [-10.9, 3.05, -2.4], [-8.5, 2.8, 0.2], [-8.5, 2.7, 0.2], 50, 46, q, 0.5, 0.52), [-8.3, 2.7, 0.35], { ...SOIR, flou: 0.3 })),
  pl("PHO-3", "Une moitié du nom s'efface", [1, 560], ({ q }) => vue(libre([LIT.x + 1.5, 2.15, -0.6], [LIT.x + 1.3, 2.1, -0.72], [LIT.x + 0.0, 1.36, -2.3], [LIT.x + 0.0, 1.3, -2.35], 40, 36, q, 0.47, 0.39), [LIT.x, 1.3, -2.4], { ...SOIR, flou: 0.3 })),
  pl("PHO-4", "« T'es prêt… » : le petit poing, et personne en face", [1, 565], ({ q }) => vue(MOTIF(q), POING, { ...SOIR, sat: 0.9, flou: 0.05 })),
  pl("PHO-5", "« T'es prêt… »", [1, 567], ({ cadre, G, T }) => vue(cadre(["nino"], { az: PI + 0.66, el: 0.04, fov: 50, m: [0.1, 0.12, 0.07, 0.08], z: 1.06 }, { az: PI + 0.74, z: 0.96 }), tete(G(T).nino), { ...SOIR, sat: 0.9, flou: 0.3 })),
  pl("PHO-6", "« Il m'appelait comment, déjà ? » : Elio debout, éteint, au premier plan", [1, 569], ({ q }) => vue(libre([1.9, 3.15, -5.3], [2.5, 3.25, -5.45], [-5.0, 1.9, -2.15], [-4.6, 1.95, -2.2], 42, 43, q, 0.5, 0.5), [LIT.x, 1.6, -0.6], { ...SOIR, sat: 0.88, flou: 0.05 })),

  // ---------------------------------------------------------------- La mère
  pl("MER-1", "Ce matin, une femme a pleuré", [3, 0], ({ cadre, G, T }) => vue(cadre(["mere", "nino", "elio"], { az: 0.3, el: 0.04, fov: 42, m: [0.07, 0.07, 0.06, 0.08], z: 1.06 }, { az: 0.22, z: 1 }), tete(G(T).mere), { ...MATIN, flou: 0.05 })),
  pl("MER-2", "En me voyant", [3, 6], ({ q, G, T }) => vue(libre([-0.15, 2.15, -5.7], [-0.3, 2.1, -5.6], [-4.0, 2.35, -2.7], [-3.8, 2.4, -2.6], 46, 44, q), tete(G(T).mere), { ...MATIN, flou: 0.35 })),
  pl("MER-3", "Il paraît que c'est ma mère", [3, 9], ({ cadre, G, T }) => vue(cadre(["nino", "mere"], { az: 0.32, el: 0.03, fov: 50, m: [0.06, 0.06, 0.06, 0.08], z: 1.02 }, { az: 0.6, z: 0.97 }), tete(G(T).mere), { ...MATIN, flou: 0.1 })),
];

// ================================================================= Le Short n°1 (9:16)
/** Marges du vertical : le bandeau et les boutons en haut, les sous-titres et la légende en bas ; pieds et chiffres entre 13 % et 80 % de la hauteur. */
const MV: [number, number, number, number] = [0.06, 0.06, 0.13, 0.2], MH: [number, number, number, number] = [0.06, 0.06, 0.2, 0.2];
const MOTIFV = (q: number, haut = 4.35): Cam => poings({ point: POING, axe: 0, haut }).cam(q, "large", true);
const libreV = (p0: V3, p1: V3, s0: V3, s1: V3, f0: number, f1: number, q: number, sx = 0.5, sy = 0.45): Cam => viser(m3(p0, p1, q), m3(s0, s1, q), mel(f0, f1, q), sx, sy);
export const EP1: PlanM[] = [
  // ---------------------------------------------------------------- Ouverture : 61 contre 99
  pv("v-OUV-1", "La porte s'ouvre d'un coup : Elio, 61, de dos, face au 99 plié dans l'encadrement", [0, 0], ({ G, a, b, T }) => {
    const u = 1 - (1 - Math.min(1, Math.max(0, (T - a) / (b - a)))) ** 2.4, P = [0.12, 0.5, 0.85].flatMap((s) => { const g = G(a + s); return [...points(g.elio!), ...points(g.n99!)]; }); // l'élan est au début : l'image 0 bouge déjà
    return vue(bouge(tient(P, { az: mel(0.5, -0.08, u), el: mel(0.2, -0.04, u), fov: mel(66, 62, u), m: MH, z: mel(1.2, 0.97, u) }, 9 / 16), coup(T, 0, 0.14)), tete(G(a).n99), { ...NUIT, flou: 0.05, texte: 1 });
  }),
  pv("v-OUV-2", "Elio de face : le plus fort du quartier", [0, 4], ({ cadre, G, T }) => vue(cadre(["elio"], { az: 1.96, el: -0.04, fov: 48, m: MH, z: 1.12 }, { az: 2.08, z: 0.98 }), tete(G(T).elio), { ...NUIT, flou: 0.3, texte: 1 })),
  pv("v-OUV-3", "Celui qui a sonné : il passe la porte en se pliant", [0, 5], ({ cadre, G, T }) => vue(cadre(["n99"], { az: 0.04, el: 0.0, fov: 62, m: MV, z: 1.12 }, { az: -0.05, z: 1.0 }), tete(G(T).n99), { ...NUIT, flou: 0.2 })),
  pv("v-OUV-4", "Il se redresse, le chiffre monte jusqu'au plafond", [0, 12], ({ cadre, G, T }) => vue(cadre(["elio", "n99"], { az: 0.04, el: -0.16, fov: 60, m: MV, z: 1.06 }, { az: -0.06, el: -0.2, z: 1.0 }), tete(G(T).n99), { ...NUIT, flou: 0.05 })),
  pv("v-OUV-5", "Quatre secondes, en quatre éclairs", [0, 14], ({ d, T, k }) => {
    const e = eclair(d, T), n = Math.max(0, e.n), g = gens(d, e.Tj, "quatre"), q = k.quatre, S = [q.frappe + 0.1, q.bouge - 0.3, q.sort + 0.9, q.referme + 0.1][n], h = gens(d, S, "quatre"), P: V3[] = [], R = 9 / 16;
    if (n === 0 || n === 1) { P.push(...points(h.elio!), ...points(h.n99!)); return vue(tient(P, n ? { az: -0.3, el: -0.05, fov: 50, m: MV } : { az: 0.3, el: 0.04, fov: 54, m: MV }, R), tete(g.elio), { ...NUIT, flou: 0 }); }
    if (n === 2) { P.push(...points(h.elio!, "buste"), MAIN_G); return vue(tient(P, { az: 0.12, el: 0.02, fov: 42, m: [0.17, 0.06, 0.13, 0.2] }, R), MAIN_G, { ...NUIT, flou: 0.4 }); }
    P.push(MAIN_G, ...points(h.n99!, "tete"), ...points(h.elio!, "tete")); return vue(tient(P, { az: 0.32, el: -0.1, fov: 46, m: [0.12, 0.06, 0.13, 0.26] }, R), MAIN_G, { ...NUIT, flou: 0.4 });
  }),

  // ---------------------------------------------------------------- Le poing
  pv("v-POI-1", "Mon frère, il s'en fichait : au bord du lit, il lève les yeux", [4, 0], ({ cadre, G, T }) => vue(cadre(["elio"], { az: -0.5, el: 0.05, fov: 48, m: MV, z: 1.12 }, { az: -0.34, z: 0.99 }), tete(G(T).elio), { ...SOIR, flou: 0.2 })),
  pv("v-POI-2", "Tous les soirs, il me tendait son poing : le petit arrive en courant", [4, 5], ({ cadre, G, T, b }) => vue(cadre(["elio", "nino"], { az: -1.2, el: 0.08, fov: 48, m: MV, z: 1.12 }, { az: -1.32, z: 1.0 }, [b - 0.9, b - 0.1]), tete(G(T).elio), { ...SOIR, flou: 0.1 })),
  pv("v-POI-3", "« T'es prêt, Minus ? »", [4, 13], ({ cadre, G, T }) => vue(cadre([["elio", "buste"], ["nino", "buste"]], { az: -1.02, el: 0.1, fov: 50, m: MV, z: 1.05 }, { az: -0.96, z: 0.97 }), tete(G(T).elio), { ...SOIR, flou: 0.35 })),
  pv("v-POI-4", "« Né prêt » : le grand poing, le petit poing", [4, 17], ({ q }) => vue(MOTIFV(q), POING, { ...SOIR, flou: 0.15 })),

  // ---------------------------------------------------------------- Les pâtes, trois coups
  pv("v-PAT-1", "Hier soir : les pâtes", [5, 0], ({ cadre, G, T }) => vue(cadre(["elio", "nino"], { az: 0.38, el: 0.12, fov: 54, m: MV, z: 1.08 }, { az: 0.28, z: 0.98 }), tete(G(T).nino), { ...SOIR, flou: 0.15 })),
  pv("v-PAT-2", "Toc. Toc. L'eau tremble", [5, 2], ({ cadre, G, T }) => vue(cadre([["elio", "buste"], ["nino", "buste"]], { az: 1.42, el: 0.1, fov: 46, m: MV, z: 1.02 }, { az: 1.38, z: 0.94 }), tete(G(T).elio), { ...SOIR, flou: 0.3 }), "E"),
  pv("v-PAT-3", "Toc : les lumières de la rue s'éteignent, de la tour jusqu'à la maison", [5, 4], ({ q }) => vue(libreV([0.6, 3.6, -7.4], [0.3, 3.2, -8.2], [-2.4, 4.6, -44], [-2.2, 3.8, -40], 62, 66, q, 0.5, 0.5), [0, 3, -34], { ...NUIT, flou: 0 })),
  pv("v-PAT-4", "« Minus. Sous la… »", [5, 5], ({ cadre, G, T }) => vue(cadre(["elio", "nino"], { az: -0.42, el: 0.1, fov: 46, m: MV, z: 1.06 }, { az: -0.34, z: 0.98 }), tete(G(T).elio), { ...NUIT, flou: 0.2 })),
  pv("v-PAT-5", "« … table. » : le doigt vers le sol, puis les yeux vers la porte", [5, 8], ({ cadre, G, T }) => vue(cadre(["elio", "nino"], { az: 2.44, el: 0.03, fov: 60, m: MV, z: 1.02 }, { az: 2.36, z: 0.96 }), tete(G(T).nino), { ...NUIT, flou: 0.1 })),

  // ---------------------------------------------------------------- Le manteau gris
  pv("v-MAN-1", "Un manteau gris, dans la porte", [6, 0], ({ cadre, G, T }) => vue(cadre(["elio", "n99"], { az: -0.02, el: -0.02, fov: 55, m: MV, z: 1.08 }, { az: 0.06, z: 0.97 }), tete(G(T).n99), { ...NUIT, flou: 0.1 })),
  pv("v-MAN-2", "Une écharpe d'enfant : la caméra suit son visage", [6, 3], ({ G, T, q }) => vue(tient(points(G(T).n99!, "tete"), { az: mel(0.4, 0.3, q), el: -0.06, fov: 44, m: [0.08, 0.08, 0.13, 0.36], z: mel(1.08, 0.98, q) }, 9 / 16), tete(G(T).n99), { ...NUIT, flou: 0.4 })),
  pv("v-MAN-3", "Trop petite pour lui : il se redresse au-dessus d'Elio", [6, 6], ({ cadre, G, T }) => vue(cadre(["elio", "n99"], { az: -0.12, el: -0.1, fov: 58, m: MV, z: 1.05 }, { az: -0.22, el: -0.14, z: 0.97 }), tete(G(T).n99), { ...NUIT, flou: 0.1 })),
  pv("v-MAN-4", "99 : tous les trois dans la pièce, le petit sous la table", [6, 10], ({ cadre, G, T }) => vue(cadre(["elio", "n99", "nino"], { az: 1.62, el: 0.03, fov: 60, m: MV, z: 1.06 }, { az: 1.72, z: 0.97 }), tete(G(T).n99), { ...NUIT, flou: 0.05 }), "E"),

  // ---------------------------------------------------------------- Quatre secondes
  pv("v-QUA-1", "Une seconde : mon frère frappe", [7, 0], ({ cadre, T, k }) => vue(bouge(cadre(["elio", "n99"], { az: 0.26, el: 0.05, fov: 60, m: MV, z: 1.06 }, { az: 0.12, z: 0.96 }), coup(T, k.quatre.frappe, 0.14)), [-0.6, 2, -3], { ...NUIT, flou: 0 })),
  pv("v-QUA-2", "Deux : le mec bouge pas, tout flotte", [7, 6], ({ cadre, T, k }) => vue(bouge(cadre(["elio", "n99"], { az: 0.42, el: -0.14, fov: 62, m: MV, z: 0.98 }, { az: 0.34, z: 1.05 }), coup(T, k.quatre.bouge + 0.1, 0.05)), [-0.6, 2, -3], { ...NUIT, flou: 0 })),
  pv("v-QUA-3", "Trois : vu d'en haut, il lui prend son dernier souvenir, la bille sort toute seule", [7, 12], ({ cadre }) => vue(cadre(["elio", "n99"], { az: 0.0, el: 0.32, fov: 60, m: MV, z: 1.05 }, { az: 0.1, el: 0.26, z: 0.94 }), [-0.9, 2.4, -2.6], { ...NUIT, flou: 0.1 })),
  pv("v-QUA-4", "Le dernier souvenir, entre eux deux", [7, 18], ({ cadre }) => vue(cadre([["elio", "buste"], MAIN_G], { az: 0.1, el: 0.02, fov: 42, m: [0.17, 0.06, 0.21, 0.18], z: 1.04 }, { az: 0.16, z: 0.99 }), MAIN_G, { ...NUIT, flou: 0.35 })),
  pv("v-QUA-5", "Quatre : la main se referme, mon frère s'éteint", [7, 20], ({ cadre }) => vue(cadre(["n99", "elio"], { az: 0.02, el: -0.06, fov: 54, m: MV, z: 1.06 }, { az: 0.14, z: 0.95 }), MAIN_G, { ...GRIS, flou: 0.15 })),
  pv("v-QUA-6", "Debout, éteint", [7, 25], ({ cadre, G, T }) => vue(cadre(["elio", "n99"], { az: -0.16, el: 0.1, fov: 60, m: MV, z: 1.0 }, { az: -0.08, z: 0.9 }), tete(G(T).elio), { ...GRIS, flou: 0.1 })),

  // ---------------------------------------------------------------- Il pleure
  pv("v-PLE-1", "Et là, il m'a vu : il se baisse", [8, 0], ({ cadre, G, T }) => vue(cadre(["n99", "nino"], { az: -0.36, el: 0.02, fov: 58, m: MV, z: 1.02 }, { az: -0.46, z: 0.94 }), tete(G(T).n99), { ...GRIS, flou: 0.05 })),
  pv("v-PLE-2", "Il tend la main vers moi", [8, 5], ({ cadre, G, b }) => vue(cadre(["n99", "nino"], { az: 1.52, el: 0.05, fov: 62, m: [0.06, 0.06, 0.13, 0.24], z: 1.04 }, { az: 1.44, z: 0.96 }, [b - 1.2, b - 0.1]), tete(G(b).n99), { ...GRIS, flou: 0.1 }), "E"),
  pv("v-PLE-3", "Et il s'est mis à pleurer : la caméra suit son visage", [8, 12], ({ G, T, q }) => vue(tient(points(G(T).n99!, "tete"), { az: mel(1.36, 1.28, q), el: 0.1, fov: 44, m: [0.08, 0.08, 0.13, 0.36], z: mel(1.1, 0.98, q) }, 9 / 16), tete(G(T).n99), { ...GRIS, flou: 0.4 }), "E"),
  pv("v-PLE-4", "Il savait même pas pourquoi : il regarde la larme sur son doigt", [8, 18], ({ cadre, G, T }) => vue(cadre([["n99", "buste"], "nino"], { az: 1.24, el: 0.07, fov: 64, m: [0.06, 0.06, 0.13, 0.25], z: 1.02 }, { az: 1.14, z: 0.95 }), tete(G(T).n99), { ...GRIS, flou: 0.25 }), "E"),
  pv("v-PLE-5", "Il est parti", [8, 23], ({ cadre, a }) => vue(cadre(["n99", "elio", ["nino", "tete"]], { az: 0.18, el: 0.04, fov: 64, m: [0.06, 0.06, 0.13, 0.25], z: 1.0 }, { az: 0.12, z: 0.96 }, [a + 0.1, a + 0.7]), [0, 3, -5], { ...GRIS, flou: 0 })),

  // ---------------------------------------------------------------- La photo
  pv("v-PHO-1", "J'suis rentré, j'ai pris sa photo", [11, 0], ({ cadre, G, T }) => vue(cadre(["nino"], { az: -0.84, el: 0.04, fov: 62, m: [0.06, 0.13, 0.13, 0.2], z: 1.06 }, { az: -0.96, z: 0.96 }), tete(G(T).nino), { ...SOIR, flou: 0.15 })),
  pv("v-PHO-2", "J'ai tendu mon poing : le même cadre, et personne en face", [11, 6], ({ q }) => vue(MOTIFV(q), POING, { ...SOIR, sat: 0.9, flou: 0.05 })),
  pv("v-PHO-3", "« T'es prêt… »", [11, 10], ({ cadre, G, T }) => vue(cadre(["nino"], { az: PI + 0.42, el: 0.2, fov: 52, m: MV, z: 1.08 }, { az: PI + 0.52, z: 0.97 }), tete(G(T).nino), { ...SOIR, sat: 0.9, flou: 0.3 })),
  pv("v-PHO-4", "« T'es prêt… » : de dos, le petit poing tendu, devant la photo", [11, 12], ({ cadre, G, T }) => vue(cadre(["nino"], { az: 0.42, el: 0.1, fov: 50, m: MV, z: 1.12 }, { az: 0.52, z: 1.0 }), tete(G(T).nino), { ...SOIR, sat: 0.88, flou: 0.1 })),
  pv("v-PHO-5", "« Il m'appelait comment, déjà ? » : Elio debout, éteint ; le petit, au fond, dans la chambre", [11, 14], ({ q }) => vue(libreV([4.6, 2.5, -5.35], [4.0, 2.45, -5.25], [-4.7, 1.75, -1.5], [-4.7, 1.8, -1.55], 52, 52, q, 0.5, 0.46), [LIT.x, 1.6, -0.6], { ...SOIR, sat: 0.88, flou: 0.05 })),

  // ---------------------------------------------------------------- « Toi »
  pv("v-TOI-1", "Toi, t'étais là : le poing retombe ; écris-le-moi : il nous le tend, à nous", [12, 0], ({ cadre, G, T }) => vue(cadre(["nino"], { az: 0.36, el: 0.0, fov: 46, m: MV, z: 1.18 }, { az: 0.24, z: 1.0 }), tete(G(T).nino), { ...SOIR, flou: 0.2 })),
  pv("v-TOI-2", "Le film entier est sur ma chaîne : derrière lui, dans la tour, le 20 s'allume", [12, 4], ({ cadre, G, T }) => vue(cadre(["nino"], { az: -0.24, el: -0.02, fov: 54, m: [0.06, 0.12, 0.24, 0.2], px: 0, z: 1.12 }, { az: -0.2, z: 1.0 }), tete(G(T).nino), { ...SOIR, flou: 0.05 })),
  pv("v-TOI-3", "Abonne-toi : en pied, la main monte à côté de son visage", [12, 11], ({ cadre, G, T }) => vue(cadre(["nino"], { az: 0.38, el: 0.04, fov: 46, m: MV, z: 1.1 }, { az: 0.31, z: 1.0 }), tete(G(T).nino), { ...SOIR, flou: 0.25 })),
  pv("v-TOI-4", "… ma sauvegarde : la bille s'allume dans sa paume ; il nous regarde, puis le silence", [12, 14], ({ d, G, T, b, q }) => { const n = G(b).nino!, B = billeToi(d, b, n).p, P: V3[] = [...points(n, "tete"), [B[0], B[1] + 0.2, B[2]], [B[0] - 0.42, B[1] - 0.66, B[2]], [B[0] + 0.42, B[1] - 0.66, B[2]]]; return vue(tient(P, { az: mel(0.06, -0.02, q), el: 0.04, fov: 44, m: [0.05, 0.05, 0.12, 0.37], z: mel(1.06, 0.95, q) }, 9 / 16), tete(G(T).nino), { ...SOIR, flou: 0.35 }); }),
];
void k01;
/** Version 2 : « quatre secondes » rouvert (duel-plans.ts) ; « Trois… Quatre… » et la suite ne bougent pas. */
const REFAITS = ["QUA-1", "QUA-2", "OUV-1", "OUV-5"];
/** Les plans des phrases ajoutées. `x` = secondes après le début (imprimé) du mot d'ancrage. */
const plus = (id: string, titre: string, ici: Ou, x: number, f: (x: X) => EtatA & { carton?: unknown }, mur?: string): PlanLong => ({ ...pl(id, titre, ici, f as (x: X) => EtatA, mur), dt: x + 0.06 } as PlanLong);
export const AJOUTS: PlanLong[] = [
  plus("OUV-2b", "On l'appelait Tonnerre : il ferme le poing, les lignes de son manteau s'allument", [0, 10], 0.62, ({ q, G, T }) => { const e = G(T).elio!, h = tete(e), m = ou(e, "mainD"); return vue(libre([h[0] + 1.5, 1.05, h[2] - 2.55], [h[0] + 1.25, 1.2, h[2] - 2.15], m3(h, m, 0.42), m3(h, m, 0.34), 44, 41, q, 0.44, 0.46), h, { ...NUIT, flou: 0.18 }); }),
  // ---------------------------------------------------------------- La promesse
  plus("PRO-1", "Il est monté sur un bloc du mur : il remonte le col de son frère", [1, 425], 0.7, ({ q, G, T }) => { const h = tete(G(T).nino); return vue(libre([-3.3, 1.75, -5.3], [-2.95, 1.85, -5.0], [-0.95, 1.95, -2.95], [-0.95, 2.05, -2.95], 47, 43, q, 0.5, 0.5), h, { ...GRIS, flou: 0.08 }); }),
  plus("PRO-2", "« Ce mec, j'vais le trouver. » : la main sur le poing tendu de son frère, il regarde la rue", [1, 425], 2.52, ({ q, G, T }) => { const h = tete(G(T).nino); return vue(libre([0.55, 2.0, -7.0], [0.4, 2.1, -6.5], [h[0] - 0.12, h[1] - 0.22, h[2]], [h[0] - 0.1, h[1] - 0.16, h[2]], 38, 36, q, 0.5, 0.47), h, { ...GRIS, flou: 0.25 }); }),
  plus("PRO-3", "« J'vais monter, niveau par niveau. » : la rue ouverte, et la tour au bout", [1, 425], 4.2, ({ q }) => vue(libre([0.7, 1.5, 0.4], [0.62, 1.55, -0.1], [0.1, 2.7, -6], [0.1, 2.9, -6], 46, 44, q, 0.5, 0.5), [TOUR[0], 20, TOUR[2]], { ...GRIS, sat: 0.92, flou: 0.02 })),
  plus("PRO-4", "Gros plan : « Et ses quatre secondes… »", [1, 425], 6.44, ({ q, G, T }) => { const h = tete(G(T).nino); return vue(libre([h[0] + 0.3, h[1] - 0.1, h[2] - 2.1], [h[0] + 0.22, h[1] - 0.06, h[2] - 1.75], h, h, 36, 35, q, 0.45, 0.5), h, { ...GRIS, sat: 0.92, flou: 0.4 }); }),
  plus("PRO-5", "« … j'vais lui rendre. » : il sort ; le frère reste, la tour attend", [1, 425], 7.96, ({ q, G, T }) => vue(libre([0.75, 1.55, 1.5], [0.68, 1.6, 0.9], [0.05, 2.75, -6], [0.05, 2.85, -6], 48, 46, q, 0.5, 0.5), tete(G(T).nino), { ...GRIS, sat: 0.92, flou: 0.02 })),
];
void BLOC;
export const V2: PlanLong[] = [...(FILM as PlanLong[]).filter((x) => !REFAITS.includes(x.id)).map((x) => (x.id === "OUV-2" ? { ...x, mot: 5, vif: true } as PlanLong : x)), ...ouverture(DUEL, FILM.find((x) => x.id === "QUA-4")!), ...AJOUTS, ...DUEL];
/** Le mur effacé à l'instant T (« base » : aucun). */
export function murA(d: Donnees, T: number): string { let m = "base"; for (const x of (film(d) ? FILM : EP1) as PlanM[]) { if (T < cut(d, x.scene, x.mot) - 1e-6) break; m = x.mur ?? "base"; } return m; }
