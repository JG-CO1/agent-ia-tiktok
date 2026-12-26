/** Lieu « maison » : les instants. PUR. Tout part des repères de ../../histoire.ts : un geste s'écrit une fois et joue juste dans le film et dans le Short. `K(d)` = secondes (Infinity si le passage n'existe pas ici). */
import { borne } from "../../../fleurs/poses";
import { bornes, cut, dit, film, passage, r, ra, t, type Donnees, type Passage } from "../../temps";

export type Phase = "ouv" | "zero" | "poing" | "doree" | "pates" | "manteau" | "quatre" | "pleure" | "photo" | "mere" | "toi";
export type Instants = ReturnType<typeof calcule>;
function calcule(d: Donnees) {
  const F = film(d), b = (p: Passage) => bornes(d, p), m = (s: number, k: number, ep: number) => (F ? t(d, s, k) : ep);
  const [oa, ob] = b("ouverture"), [pa, pb] = b("poing"), [da, db] = b("doree"), [ta, tb] = b("pates"), [ma, mb] = b("manteau"), [qa, qb] = b("quatre"), [la, lb] = b("pleure"), [fa, fb] = b("photo"), [ra0, rb] = b("mere"), [ya, yb] = b("toi");
  const ecl = r(d, "eclair"), un = r(d, "un"), frappe = r(d, "frappe"), bouge = r(d, "bouge"), prend = r(d, "prend"), q4 = r(d, "quatre4"), referme = r(d, "referme"), clig = r(d, "clignote"), part = r(d, "part"), pris = r(d, "prisphoto");
  return {
    F,
    /** il se redresse et entre ; les quatre images ; la table */ ouv: { a: oa, entre: m(0, 11, oa + 3.0), haut: r(d, "n99"), ecl, zero: m(0, 32, ob), /** les deux coupes, à l'image près */ cEcl: cut(d, 0, F ? 27 : 14) - 1e-4, cZero: F ? cut(d, 0, 32) - 1e-4 : ob, fin: ob },
    poing: { a: pa, court: r(d, "tend") - (F ? 0.55 : 0.2), tend: r(d, "tend"), pret: r(d, "pret"), saut: ra(d, "ne") + (F ? 0.12 : 0.02), fin: pb },
    doree: { a: da, ouvre: r(d, "montre"), penche: m(1, 212, Infinity), dit: m(1, 222, Infinity), bats: m(1, 227, Infinity), regarde: r(d, "aperdu") - 0.4, fin: db },
    pates: { a: ta, toc: [r(d, "toc1"), r(d, "toc2"), r(d, "toc3")] as [number, number, number], eteint: F ? r(d, "eteint") : r(d, "toc3") + 0.25, fige: r(d, "toc1") + 0.03, leve: F ? r(d, "avoirpeur") - 0.75 : r(d, "toc3") + 0.7, vers: m(1, 277, r(d, "souslatable") - 0.45), pousse: m(1, 278, r(d, "souslatable") + 0.7), cache: (F ? cut(d, 1, 281) : cut(d, 5, 8)) - 1e-4, va: (F ? cut(d, 1, 281) : cut(d, 5, 8)) - 1e-4, fin: tb },
    manteau: { a: ma, entre: ma + 0.12, gris: r(d, "gris"), echarpe: r(d, "echarpe"), petite: r(d, "petite"), dit: m(1, 303, mb - 1.2), refuse: ra(d, "auraspas") < Infinity ? r(d, "auraspas") : mb - 0.5, fin: mb },
    quatre: { a: qa, un, frappe, deux: r(d, "deux"), bouge, trois: r(d, "trois"), sort: prend - (F ? 0.3 : 0.25), pris: q4 + (F ? 0.15 : 0.1), q4, referme, clig, mort: F ? r(d, "mort") : clig + 0.5, debout: r(d, "debout"), fin: qb },
    pleure: { a: la, baisse: la + (F ? 0.25 : 0.05), sol: la + (F ? 2.6 : 1.9), vu: r(d, "vu"), tend: r(d, "tendmain") - 0.15, stop: r(d, "tendmain") + (F ? 1.25 : 1.1), ferme: F ? r(d, "ferme") : Infinity, rouvert: F ? r(d, "rouvert") : Infinity, larme: r(d, "larme") - (F ? 0.3 : 0.25), quoi: m(1, 391, r(d, "joue") - 0.6), joue: r(d, "joue"), regarde: r(d, "joue") + (F ? 0.75 : 0.5), leve: part - (F ? 0.9 : 0.5), part, dehors: part + (F ? 2.0 : 1.2), seul: m(1, 410, lb), moi: m(1, 418, lb), fin: lb },
    photo: { a: fa, prend: F ? t(d, 1, 555) : pris - 0.9, tient: pris + 0.55, voulu: m(1, 560, r(d, "poingvide") - 0.4), cVoulu: (F ? cut(d, 1, 560) : cut(d, 11, 6)) - 1e-4, tend: r(d, "poingvide") + (F ? 0.75 : -0.1), pret1: r(d, "pret1"), pret2: r(d, "pret2"), comment: r(d, "comment"), fin: fb },
    mere: { a: ra0, lache: F ? t(d, 3, 2) - 0.1 : Infinity, pleure: F ? t(d, 3, 5) : Infinity, ouvre: F ? t(d, 3, 7) : Infinity, fin: rb },
    /** « Écris-le-moi » · « sur ma chaîne » · la main monte · « sauvegarde » : elle s'ouvre */ toi: { a: ya, ecris: r(d, "ecris"), vingt: r(d, "lefilm") + 0.75, descend: r(d, "abonne") + 0.05, sauvegarde: F ? Infinity : t(d, 12, 14), fin: yb },
  };
}
const memo = new WeakMap<Donnees, Instants>();
export const K = (d: Donnees): Instants => memo.get(d) ?? (memo.set(d, calcule(d)), memo.get(d)!);

/** Les quatre images-éclairs de l'ouverture : quatre instants du combat, au ralenti, sans dire comment il finit. `n` = rang (−1 ailleurs). */
export function eclair(d: Donnees, T: number): { n: number; Tj: number } {
  const k = K(d), o = k.ouv, q = k.quatre; if (!(T >= o.cEcl) || T >= o.cZero) return { n: -1, Tj: T };
  const D = (o.cZero - o.cEcl) / 4, u = (T - o.cEcl) / D, n = borne(Math.floor(u), 0, 3), v = (u - n) * D;
  return { n, Tj: [q.frappe - 0.1 + 0.75 * v, q.bouge - 0.5 + 0.6 * v, q.sort + 0.5 + 1.1 * v, q.referme - 0.22 + 0.6 * v][n] };
}
/** Phase jouée à l'instant T (déjà passé par `eclair`). */
export function phase(d: Donnees, T: number): Phase {
  const p = passage(d, T); if (p === "ouverture") return T >= K(d).ouv.cZero ? "zero" : "ouv";
  if (p === "quatre" && film(d) && T >= cut(d, 1, 362) - 1e-4) return "pleure"; // la coupe : il est déjà devant la table
  return (["poing", "doree", "pates", "manteau", "quatre", "pleure", "photo", "mere", "toi"] as string[]).includes(p) ? (p as Phase) : "pates";
}
/** Bouches : [scène, premier mot, dernier mot] de chaque réplique dite à l'image. */
const DITS = {
  film: { elio: [[1, 198, 201], [1, 222, 244], [1, 277, 284], [1, 311, 313]], nino: [[1, 202, 203], [1, 565, 571]], n99: [[1, 303, 310], [1, 391, 394]] },
  ep1: { elio: [[4, 13, 16], [5, 5, 8]], nino: [[4, 17, 18], [11, 10, 18]], n99: [] },
} as Record<"film" | "ep1", Record<"elio" | "nino" | "n99", Array<[number, number, number]>>>;
export function bouche(d: Donnees, T: number, qui: "elio" | "nino" | "n99"): 0 | 1 | 2 { for (const [s, a, b] of DITS[film(d) ? "film" : "ep1"][qui]) { const x = dit(d, T, s, a, b); if (x) return x; } return 0; }
