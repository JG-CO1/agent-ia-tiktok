/** Lieu « maison » : 41 plans (chapitre 2 : 31 ; les fouilles : 1 ; la fin : 10). Personnages entiers par défaut, caméra toujours en mouvement. */
import type { Cam } from "../../../../maths";
import type { CtxGen } from "../../../../types";
import { PL, vise, type PlanLong } from "../../../atelier/longue";
import type { EtatA } from "../../../atelier/Scene";
import type { Donnees } from "../../../atelier/temps";
import { borne, lisse, mel, type V3 } from "../../../fleurs/poses";
import { COUPE, K, deb, finDe, type Seg } from "./coupe";
import { A_TROIS } from "./decor";
import { COURSES, PART_FIN } from "./jeu";

const D = (c: CtxGen) => c.data as Donnees;
const m = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
type Cine = NonNullable<EtatA["cine"]>;
const PRES: Cine = { ouverture: 0.0006, flou: 0.006 }, MOYEN: Cine = { ouverture: 0.0003, flou: 0.004 }, NET: Cine = { ouverture: 0.00008, flou: 0.0014 };
/** Étalonnage : citron, nuit, gris, hiver. */
const TON = {
  CIT: { cine: { bloom: 0.28, seuil: 1.3, chaud: 0.05, sat: 1.12, vignette: 0.22 }, brouillard: ["#E8F0E4", 60, 300] },
  FEU: { cine: { bloom: 0.32, seuil: 1.22, chaud: 0.07, sat: 1.1, vignette: 0.28 }, brouillard: ["#E4E8EE", 40, 220] },
  NUI: { cine: { bloom: 0.38, seuil: 1.14, chaud: 0.02, sat: 1.08, vignette: 0.34 }, brouillard: ["#3A4E80", 30, 200] },
  SOI: { cine: { bloom: 0.32, seuil: 1.2, chaud: 0.05, sat: 1.08, vignette: 0.3 }, brouillard: ["#E0A890", 60, 300] },
  GRI: { cine: { bloom: 0.26, seuil: 1.28, chaud: 0.0, sat: 1.0, contraste: 1.05, vignette: 0.28 }, brouillard: ["#B4BCC2", 34, 190] },
  HIV: { cine: { bloom: 0.36, seuil: 1.2, chaud: 0.0, sat: 1.06, vignette: 0.3 }, brouillard: ["#C4D0E4", 26, 150] },
} satisfies Record<string, { cine: Cine; brouillard: EtatA["brouillard"] }>;
const ton = (id: Seg): { cine: Cine; brouillard: EtatA["brouillard"] } => { const p = id.slice(0, 3); return p === "MOU" ? TON.FEU : p === "BER" ? TON.NUI : id === "DIM-7" || id === "DIM-8" ? TON.SOI : p === "FOU" ? TON.GRI : p === "GAT" && !/GAT-[123]$/.test(id) ? TON.HIV : TON.CIT; };
type Rv = { cam: Cam; cine?: Cine; fx?: EtatA["fx"] };
const pl = (id: Seg, titre: string, f: (c: CtxGen, k: number) => Rv): PlanLong => { const [, s, w] = COUPE.find((x) => x[0] === id)!; return PL("maison", `maison-${id}`, titre, s, w, (c) => { const r = f(c, lisse(c.p)), q = ton(id); return { cam: r.cam, fx: r.fx, brouillard: q.brouillard, cine: { ...q.cine, ...r.cine } } as EtatA; }); };
/** De `p` vers `s` (placé en sx, sy de l'écran), mise au point sur `s` ou `net`. */
const vue = (p: V3, s: V3, fov: number, sx: number, sy: number, cine: Cine = MOYEN, net?: V3): Rv => ({ cam: vise(p, s, fov, sx, sy), cine: { ...cine, focus: dist(p, net ?? s) } });

/** Le cadre de la table, LE même à cinq, sept et neuf ans, puis vingt ans plus tard (`k` : une lente avancée commune). */
const tableAu = (k: number, s: V3 = [1.12, 1.55, 0.3]): Rv => vue(m([2.3, 2.95, 7.1], [2.1, 2.8, 6.55], k), s, 38, 0.5, 0.5, MOYEN);

// ------------------------------------------------------------------ Les fouilles : une seule caméra, qui court avec lui puis s'envole
type Cle = [number, V3, V3, number];
const memoF = new WeakMap<Donnees, Cle[]>();
const cles = (d: Donnees): Cle[] => {
  let C = memoF.get(d); if (C) return C; const J = COURSES(d), a = deb(d, "FOU-1"), k = K(d);
  C = [
    [a - 0.4, [-21.2, 2.3, 6.4], [-21.4, 1.5, 0.4], 44],
    [J[0].t1 + 0.1, [-19.0, 2.25, 5.3], [-19.1, 1.55, -1.2], 42],
    [k.retard + 0.6, [-18.7, 2.2, 4.6], [-18.9, 1.65, -1.3], 42],
    [J[1].t1 + 0.1, [-16.2, 2.2, 4.6], [-16.4, 1.9, -4.2], 44],
    [J[2].t1 - 0.2, [-10.9, 2.25, 4.6], [-9.7, 1.75, -3.8], 43],
    [k.moi + 0.2, [-10.7, 2.2, 3.2], [-9.45, 1.75, -3.9], 41],
    [J[3].t1 + 0.15, [-6.45, 2.3, 3.3], [-6.75, 1.95, -4.2], 43],
    [J[4].t1 + 0.1, [-2.6, 2.4, 5.9], [-2.9, 1.8, -3.4], 48],
    [k.listes + 0.3, [-2.3, 2.3, 3.4], [-2.8, 1.75, -3.4], 45],
    [J[5].t1 + 0.7, [0.2, 2.35, 3.0], [-0.9, 1.75, -3.7], 43],
    [J[6].t1 + 0.7, [5.5, 2.35, -0.6], [1.0, 1.75, -4.0], 44],
    [k.aimais + 0.1, [5.0, 2.25, -1.1], [0.95, 1.8, -4.0], 43],
    [k.toujours - 0.2, [1.6, 7.6, 8.4], [-1.5, 0.7, -1.1], 46],
    [finDe(d, "FOU-1") + 0.6, [-0.6, 9.2, 9.0], [-2.1, 0.4, -1.0], 46],
  ]; memoF.set(d, C); return C;
};
/** Interpolation cubique, vitesses continues : aucun à-coup d'une clé à l'autre. Rend [caméra (3), regard (3), ouverture]. */
export function oeilFouilles(d: Donnees, T: number): number[] {
  const C = cles(d); let i = 0; while (i < C.length - 2 && T > C[i + 1][0]) i++; const [a, b] = [C[i], C[i + 1]], h = b[0] - a[0], u = borne((T - a[0]) / h);
  const v = (q: Cle): number[] => [...q[1], ...q[2], q[3]], pente = (j: number, n: number): number => { if (j <= 0 || j >= C.length - 1) return 0; const x = (v(C[j])[n] - v(C[j - 1])[n]) / (C[j][0] - C[j - 1][0]), y = (v(C[j + 1])[n] - v(C[j])[n]) / (C[j + 1][0] - C[j][0]); return x * y <= 0 ? 0 : (2 * x * y) / (x + y); };
  return v(a).map((x, n) => { const y = v(b)[n], u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * x + (u3 - 2 * u2 + u) * h * pente(i, n) + (3 * u2 - 2 * u3) * y + (u3 - u2) * h * pente(i + 1, n); });
}
function camFouilles(d: Donnees, T: number): Rv {
  const r = oeilFouilles(d, T); return vue([r[0], r[1], r[2]], [r[3], r[4], r[5]], r[6], 0.5, 0.52, { ouverture: 0.0002, flou: 0.0028 });
}

export const PLANS: PlanLong[] = [
  // ================================================================= Chapitre 2 : elle faisait tout en trop
  pl("MER-1", "Ma mère connaissait la colline par cœur : les yeux fermés, elle descend de l'arche en sautillant, le petit derrière elle", (_c, k) => vue(m([4.6, 1.95, 43.6], [4.2, 1.9, 43.0], k), m([0.6, 1.75, 31.0], [0.75, 1.5, 36.6], k), 44, 0.5, 0.54, NET)),
  pl("MER-2", "La petite maison juste en dessous : le mur, l'arche à gauche, la maison aux volets jaunes ; ils rentrent", (_c, k) => vue(m([4.0, 3.1, 49.4], [5.2, 2.9, 48.6], k), m([8.8, 2.3, 37.4], [11.2, 2.2, 38.6], k), 50, 0.5, 0.52, NET)),
  pl("MER-3", "Elle riait fort : la farine saute, elle rit la tête en arrière", (_c, k) => vue(m([-0.5, 2.35, 5.2], [-0.1, 2.3, 4.7], k), [1.35, 1.6, -0.5], 42, 0.5, 0.5, MOYEN)),
  pl("MER-4", "Elle chantait tout le temps : une cuillère en bois pour micro, lui aussi", (_c, k) => vue(m([3.7, 2.2, 5.0], [3.3, 2.15, 4.6], k), [1.45, 1.62, -0.5], 41, 0.5, 0.5, MOYEN)),
  pl("MER-5", "Elle faisait tout en trop : la crêpe de trop se pose sur la tour qui penche ; deux tasses, deux cruches, dix citrons", (_c, k) => vue(m([0.9, 2.3, 4.9], [1.5, 2.6, 6.6], k), m([1.2, 1.95, -0.5], [1.3, 1.8, -0.4], k), 42, 0.5, 0.5, MOYEN)),
  pl("MOU-1", "Quand elle me tricotait des moufles : l'écheveau dans les mains du petit, le feu, la neige à la fenêtre", (_c, k) => vue(m([-9.4, 2.2, 5.6], [-8.9, 2.1, 4.9], k), [-8.7, 1.3, -1.1], 40, 0.5, 0.52, MOYEN)),
  pl("MOU-2", "Deux paires. Pareilles : elle en lève une dans chaque main", (_c, k) => vue(m([-9.9, 2.1, 4.9], [-9.6, 2.05, 4.3], k), [-8.35, 1.38, -0.9], 40, 0.5, 0.52, MOYEN)),
  pl("MOU-3", "« Mais maman, j'ai que deux mains ! » : il porte les quatre moufles", (_c, k) => vue(m([-10.6, 1.95, 5.5], [-10.3, 1.9, 4.9], k), [-8.75, 1.3, -0.2], 38, 0.5, 0.52, MOYEN)),
  pl("MOU-4", "« C'est au cas où » : elle sourit, puis regarde la colline par la fenêtre", (_c, k) => vue(m([-7.5, 2.0, 4.9], [-7.8, 1.95, 4.3], k), [-8.5, 1.34, -0.6], 41, 0.5, 0.52, MOYEN)),
  pl("ANN-1", "Le douze mars : le calendrier entouré, elle arrive avec le gâteau et ses cinq bougies", (_c, k) => vue(m([-0.7, 2.35, 5.4], [-0.2, 2.3, 4.7], k), m([2.6, 1.7, -1.2], [2.25, 1.6, -0.8], k), 40, 0.5, 0.52, MOYEN)),
  pl("ANN-2", "Un gâteau au citron : elle le pose, il souffle", (_c, k) => vue(m([-0.1, 2.3, 4.9], [0.3, 2.2, 4.4], k), [2.25, 1.62, -0.4], 40, 0.5, 0.52, MOYEN)),
  pl("ANN-3", "On était deux : cinq ans", (c) => tableAu(suiteAu(c) * 0.5)),
  pl("ANN-4", "Elle coupait trois parts : même cadre, sept ans", (c) => tableAu(suiteAu(c) * 0.5)),
  pl("ANN-5", "Toujours : même cadre, neuf ans", (c) => tableAu(suiteAu(c) * 0.5)),
  pl("ANN-6", "Et la troisième restait sur la table : elle pose une petite cuillère à côté", (_c, k) => vue(m([2.7, 2.5, 5.2], [2.2, 2.35, 4.3], k), m([1.55, 1.5, -0.3], [1.5, 1.42, -0.45], k), 43, 0.5, 0.52, MOYEN, A_TROIS)),
  pl("ANN-7", "« C'est pour qui ? » : il montre la part ; elle s'arrête d'essuyer", (_c, k) => vue(m([-1.2, 2.25, 4.9], [-0.8, 2.2, 4.3], k), [1.6, 1.6, -0.35], 40, 0.5, 0.52, MOYEN)),
  pl("ANN-8", "« Pour la faim de demain » : la cloche de verre se pose, le sourire tombe", (_c, k) => vue(m([4.7, 2.75, 4.8], [4.2, 2.7, 4.2], k), [1.6, 1.55, -0.3], 40, 0.5, 0.52, MOYEN)),
  pl("ANN-9", "Le lendemain la part était plus là : l'assiette propre, des pas de terre sur le carrelage", (_c, k) => vue(m([0.9, 2.1, 5.2], [-0.5, 2.7, 6.0], k), m([0.75, 1.5, -0.4], [-0.3, 1.0, 0.3], k), 42, 0.5, 0.52, MOYEN)),
  pl("BER-1", "Le soir, elle me chantait une berceuse : la lampe, le mobile, la colline derrière la vitre", (_c, k) => vue(m([0.2, 2.45, 4.6], [0.4, 2.35, 3.9], k), [0.95, 1.85, -2.6], 43, 0.5, 0.52, MOYEN)),
  pl("BER-2", "Quatre notes qui montent : quatre étoiles s'allument", (_c, k) => vue(m([1.7, 1.0, 1.9], [1.4, 1.1, 1.5], k), m([0.45, 2.25, -2.4], [0.45, 2.45, -2.4], k), 50, 0.5, 0.5, NET)),
  pl("BER-3", "Et puis elle s'arrêtait : la bouche ouverte, la main en l'air ; il attend", (_c, k) => vue(m([0.55, 2.1, 2.7], [0.75, 2.05, 2.0], k), [1.05, 1.36, -2.7], 43, 0.5, 0.52, MOYEN)),
  pl("BER-4", "« Y'a pas une suite ? »", (_c, k) => vue(m([2.4, 2.2, 2.6], [1.95, 2.15, 2.0], k), [0.85, 1.3, -2.8], 43, 0.5, 0.52, MOYEN)),
  pl("BER-5", "« Si. Mais la suite, elle est pas pour toi » : elle éteint la lampe", (_c, k) => vue(m([-1.9, 2.1, 1.6], [-1.6, 2.05, 1.1], k), [0.95, 1.5, -2.7], 42, 0.5, 0.52, MOYEN)),
  pl("DIM-1", "Tous les dimanches : le manteau, un petit paquet sous le bras", (_c, k) => vue(m([-9.2, 2.25, 4.7], [-9.5, 2.2, 4.2], k), [-10.4, 1.4, -2.0], 40, 0.5, 0.52, MOYEN)),
  pl("DIM-2", "Toute seule : par la porte ouverte, elle monte vers l'arche ; il la regarde partir", (_c, k) => vue(m([-11.7, 1.9, 2.3], [-12.0, 1.9, 1.4], k), m([-11.9, 1.65, -5.2], [-12.0, 1.75, -5.2], k), 46, 0.5, 0.5, NET)),
  pl("DIM-3", "De la terre sous ses chaussures : au ras du parquet ; lui, derrière, la voit", (_c, k) => vue(m([-12.0, 1.6, 3.6], [-11.85, 1.45, 2.9], k), m([-11.0, 0.95, -2.6], [-10.85, 0.78, -2.5], k), 45, 0.5, 0.52, NET)),
  pl("DIM-4", "Les yeux un peu rouges", (_c, k) => vue(m([-8.3, 2.2, 4.0], [-8.6, 2.15, 3.5], k), [-10.35, 1.35, -1.9], 40, 0.5, 0.52, MOYEN)),
  pl("DIM-5", "« C'est le vent »", (_c, k) => vue(m([-11.5, 2.15, 4.0], [-11.2, 2.1, 3.5], k), [-10.4, 1.4, -1.9], 40, 0.5, 0.52, MOYEN)),
  pl("DIM-6", "J'ai jamais posé de question : il ouvre la bouche, il la referme", (_c, k) => vue(m([-8.9, 1.95, 4.4], [-9.2, 1.9, 3.7], k), [-9.6, 1.35, -1.3], 40, 0.5, 0.52, MOYEN)),
  pl("DIM-7", "Franchement, on les pose… : le dîner, la chaise vide que personne ne regarde longtemps", (_c, k) => tableAu(0.4 + 0.6 * k, [1.1, 1.5, 0.2])),
  pl("DIM-8", "Jamais, les questions : la fenêtre allumée, on s'élève au-dessus du mur, les cent cloches se taisent", (c) => { const k = lisse(borne(c.p)) * 0.9 + 0.1 * c.p; return vue(m([8.6, 2.9, 46.0], [9.4, 10.8, 47.5], k), m([16.2, 2.3, 39.6], [3.5, 2.0, 16.0], k), mel(46, 50, k), 0.5, mel(0.5, 0.54, k), NET); }),

  // ================================================================= Chapitre 3 : les fouilles
  pl("FOU-1", "Alors j'ai cherché : une seule caméra, trois pièces, trois sonneries ; à la fin, tout petit au milieu du désordre", (c) => camFouilles(D(c), c.T)),

  // ================================================================= Chapitre 6 : vingt ans après
  pl("GAT-1", "Le douze mars, je fais un gâteau au citron : le même geste qu'elle, dans son tablier", (_c, k) => vue(m([-0.7, 2.35, 5.4], [-0.2, 2.3, 4.7], k), m([2.6, 1.7, -1.2], [2.25, 1.6, -0.8], k), 40, 0.5, 0.52, MOYEN)),
  pl("GAT-2", "Tout seul à table, je coupe trois parts : exactement le cadre des anniversaires", (_c, k) => tableAu(k)),
  pl("GAT-3", "Y'en a pas une de trop : la troisième part et sa petite cuillère, le portrait de maman", (_c, k) => vue(m([0.7, 2.5, 5.7], [0.95, 2.4, 5.0], k), [1.6, 1.42, 0.0], 42, 0.5, 0.52, MOYEN)),
  pl("GAT-4", "L'hiver, quand la neige tombe sur la colline : la petite maison, ses fenêtres allumées", (_c, k) => vue(m([0.8, 3.7, 51.2], [2.2, 3.2, 49.8], k), m([9.6, 2.5, 36.6], [10.6, 2.3, 37.4], k), 50, 0.5, 0.52, NET)),
  pl("GAT-5", "Des fois, je chante la berceuse : de dehors, à travers la vitre et la neige", (_c, k) => vue(m([2.6, 2.75, -11.6], [2.2, 2.8, -10.4], k), [1.4, 2.65, -4.6], 40, 0.5, 0.5, NET)),
  pl("GAT-6", "En entier. La suite aussi : la boîte à musique, ses deux petits bonshommes", (_c, k) => vue(m([5.4, 2.3, -0.9], [4.9, 2.25, -1.5], k), [1.35, 1.58, -4.3], 44, 0.5, 0.5, MOYEN)),
  pl("GAT-7", "Quelque chose qu'on a jamais osé te dire : il se tourne et pousse la troisième part vers nous", (c, k) => { const P = PART_FIN(D(c), c.T); return vue(m([0.9, 2.35, 5.6], [1.05, 2.25, 4.8], k), m([2.2, 1.55, 0.6], [2.15, 1.5, 0.7], k), 40, 0.52, 0.5, MOYEN, k > 0.5 ? P : undefined); }),
  pl("GAT-8", "Des années qu'on te le dit autrement : les moufles, les deux tasses, la bougie ; lui, derrière", (_c, k) => vue(m([-1.2, 1.95, 3.6], [0.2, 1.9, 4.1], k), m([1.1, 1.45, 0.6], [1.7, 1.4, 0.6], k), 42, 0.5, 0.52, PRES, [0.7, 1.3, 0.9])),
  pl("GAT-9", "« Et toi, tu aurais voulu savoir ? »", (_c, k) => vue(m([1.65, 2.1, 5.6], [1.75, 2.05, 5.0], k), [2.35, 1.4, 0.6], 39, 0.52, 0.5, MOYEN)),
  pl("GAT-10", "Dernière image : la bougie, la part, la neige, la colline, les cloches muettes ; on avance lentement vers la fenêtre", (c) => { const k = 1 - (1 - borne(c.t / Math.max(1, c.d))) ** 1.6; return vue(m([1.75, 2.1, 5.7], [1.3, 2.3, 4.5], k), m([2.0, 1.75, 0.2], [1.95, 1.95, -2.6], k), mel(40, 41, k), 0.5, 0.5, { ouverture: mel(0.0003, 0.0001, k), flou: 0.003 }); }),
];
/** Avancée commune aux trois âges : le cadre ne saute pas, seul l'enfant grandit. */
function suiteAu(c: CtxGen): number { const d = D(c); return borne((c.T - deb(d, "ANN-3")) / (finDe(d, "ANN-5") - deb(d, "ANN-3"))); }
