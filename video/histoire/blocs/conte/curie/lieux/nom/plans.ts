/** Lieu « nom » (chapitre 4, 261,7 → 341,5 s) : les plans. Un plan sur trois est un gros plan ; la caméra bouge toujours un peu. */
import type { V3 } from "../../../../geo";
import type { Cam } from "../../../../maths";
import type { CtxGen } from "../../../../types";
import { PL, vise, type PlanLong } from "../../../atelier/longue";
import { N } from "../../../atelier/temps";
import { point } from "../../commun";
import { COUPE, K, LETTRE, decorDe, deb, surLettre, type Decor, type Seg } from "./coupe";
import { TUBE } from "./decor1";
import { CADRE, NOM_Z } from "./decor2";
import { BERCEAU, CAHIER, CHAUD, jeu } from "./jeu";
import { MEDAILLE, etatChapeau, zRoue } from "./lieu";
import { k01, m3, mel } from "./outils";

type S = { cam: Cam; f: number; cine?: Record<string, number>; brouillard?: [string, number, number]; fx?: Record<string, unknown> };
const GROS = { ouverture: 0.0009, flou: 0.0085 }, MOYEN = { ouverture: 0.00042, flou: 0.0055 }, NET = { ouverture: 0.00012, flou: 0.0018 };
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const CINE: Record<Decor, Record<string, number>> = {
  salon: { chaud: 0.05, bloom: 0.26, seuil: 1.3 }, macro: { chaud: 0.05, bloom: 0.24, seuil: 1.3 }, papier: { chaud: 0.03, bloom: 0.2, seuil: 1.35 }, stockholm: { chaud: 0.0, bloom: 0.26, seuil: 1.3 }, maison: { chaud: 0.05, bloom: 0.26, seuil: 1.3 },
  or: { chaud: 0.06, bloom: 0.42, seuil: 1.1 }, chambre: { chaud: 0.05, bloom: 0.26, seuil: 1.3 }, rue: { chaud: -0.02, bloom: 0.32, seuil: 1.15 }, couloir: { chaud: 0.04, bloom: 0.26, seuil: 1.3 }, amphi: { chaud: 0.05, bloom: 0.3, seuil: 1.25 },
};
const BROUME: Partial<Record<Decor, [string, number, number]>> = { papier: ["#EFE2C0", 14, 44], stockholm: ["#C8D6E8", 16, 60], or: ["#3A2C48", 30, 95], rue: ["#A4B0BE", 14, 62], amphi: ["#D8C49C", 26, 80] };
const pl = (id: Seg, titre: string, f: (c: CtxGen, T: number, D: number) => S): PlanLong => {
  const [, sc, mot] = COUPE.find((q) => q[0] === id)!;
  return PL("nom", id, titre, sc, mot, (c) => { const D = deb(N(c), id), r = f(c, c.T, D), ou = decorDe(id); return { cam: r.cam, cine: { focus: r.f, ...CINE[ou], ...r.cine }, brouillard: r.brouillard ?? BROUME[ou], fx: r.fx } as never; });
};
const qui = (c: CtxGen, id: string) => jeu(N(c), c.T).find((a) => a.id === id)!;
const tete = (c: CtxGen, id = "marie"): V3 => point(qui(c, id), "tete");
/** Caméra en `pos`, tête de `id` placée en (sx, sy). */
const sur = (c: CtxGen, id: string, pos: V3, fov: number, sx: number, sy: number, cine: Record<string, number>): S => { const t = tete(c, id); return { cam: vise(pos, t, fov, sx, sy), f: dist(pos, t), cine }; };
/** Caméra en `pos`, point `q` en (sx, sy). */
const vers = (pos: V3, q: V3, fov: number, sx: number, sy: number, cine: Record<string, number>, foyer: V3 = q): S => ({ cam: vise(pos, q, fov, sx, sy), f: dist(pos, foyer), cine });

export const PLANS: PlanLong[] = [
  // ---------------------------------------------------------------- 1903, la lettre
  pl("LET-1", "1903. Un salon tout doré : six savants de l'Académie écrivent ensemble", (c) => vers([mel(2.7, 1.5, c.p), mel(3.4, 3.0, c.p), mel(6.5, 5.5, c.p)], [0.35, 1.95, -1.0], 50, 0.52, 0.5, NET)),
  pl("LET-2", "Au ras de la table : les visages penchés, les plumes qui courent", (c) => vers([mel(-1.05, 0.75, c.p), 2.02, 2.5], [mel(-0.75, 0.55, c.p), 1.98, -1.3], 38, 0.5, 0.42, MOYEN)),
  pl("LET-3", "L'enveloppe pour la Suède : le cachet de la poste tombe", (c) => vers([mel(0.5, 0.15, c.p), mel(3.3, 2.9, c.p), mel(2.9, 2.5, c.p)], [0.12, 0, 0.06], 42, 0.5, 0.5, { ouverture: 0.0005, flou: 0.006 })),
  pl("LET-4", "La plume descend la lettre : la radioactivité, Pierre Curie, Henri Becquerel", (c, T) => { const k = K(N(c)), z = (i: number) => surLettre(0, LETTRE.y[i])[1], u = mel(mel(z(0), z(1), k01(T, k.lignes[1][0] - 0.5, k.lignes[1][0] + 0.2)), z(2), k01(T, k.lignes[2][0] - 0.5, k.lignes[2][0] + 0.2)), q: V3 = [-0.12, 0.05, u]; return vers([-0.5, 2.65 - 0.15 * c.p, u + 1.75], q, 42, 0.5, 0.48, { ouverture: 0.0006, flou: 0.006 }); }),
  // ---------------------------------------------------------------- la ligne vide
  pl("ABS-1", "La liste, et sa quatrième ligne : vide. Rien, silence", (c, T) => { const k = K(N(c)), z = (i: number) => surLettre(0, LETTRE.y[i])[1], v = k01(T, k.et + 0.5, k.goutte + 2.4), q: V3 = [0.02, 0.05, mel(z(2) + 0.12, z(3) - 0.2, v)], r: S = vers([mel(0.25, 0.08, c.p), mel(3.5, 2.35, v), q[2] + mel(1.75, 1.45, v)], q, 38, 0.5, 0.44, { ouverture: 0.0004, flou: 0.005 }, [0, 0.05, z(3)]); return { ...r, fx: { vignette: 0.28 * v } }; }),
  pl("ABS-2", "« Attends. » Tout se fige : les plumes, les feuilles, la goutte d'encre", (c, T, D) => ({ ...vers([mel(-3.3, -2.5, c.p), mel(2.5, 2.35, c.p), mel(4.5, 3.7, c.p)], [0.1, 2.05, -1.0], 42, 0.5, 0.52, { ...NET, sat: 0.55, contraste: 1.04 }), fx: { flash: ["#FFFFFF", 0.35 * (1 - k01(T, D, D + 0.12))] } })),
  pl("ABS-3", "Dans la lettre même : les chaudrons, c'est elle", (c) => { const t = tete(c), q: V3 = m3(t, [CHAUD[0], 1.3, CHAUD[2]], 0.38); return vers([mel(1.0, 0.6, c.p), 2.15, mel(5.5, 5.0, c.p)], q, 38, 0.5, 0.46, MOYEN, t); }),
  pl("ABS-4", "Le tableau noir : RADIOACTIVITÉ, et la main qui l'écrit, c'est la sienne", (c) => { const t = tete(c); return vers([mel(1.5, 0.9, c.p), 2.35, mel(5.3, 4.8, c.p)], [mel(0.85, 0.7, c.p), 2.45, -0.8], 42, 0.5, 0.48, NET, t); }),
  pl("ABS-5", "Elle tient une étiquette vide : ils n'ont pas mis son nom", (c, T) => { const k = K(N(c)), u = k01(T, k.pasSonNom - 0.3, k.pasSonNom + 0.4), t = tete(c), q: V3 = [t[0], 1.96, t[2] + 0.2]; return vers([mel(-0.7, -0.4, c.p), 2.1, mel(4.7, 4.15, u)], q, 34, 0.5, 0.5, GROS, t); }),
  // ---------------------------------------------------------------- Stockholm
  pl("SUE-1", "Stockholm, la neige : le professeur Mittag-Leffler lit la lettre", (c) => vers([mel(2.9, 2.1, c.p), mel(2.9, 2.6, c.p), mel(5.3, 4.5, c.p)], [-0.1, 1.95, -1.4], 42, 0.54, 0.46, NET)),
  pl("SUE-2", "De tout près : il trouve ça abusé", (c) => sur(c, "mittag", [mel(0.62, 0.45, c.p), 2.2, mel(1.55, 1.2, c.p)], 34, 0.52, 0.42, GROS)),
  pl("SUE-3", "Il pose la lettre, attrape sa plume et prévient Pierre", (c) => { const t = tete(c, "mittag"), q: V3 = m3(t, [-0.55, 1.2, 0.2], 0.34); return vers([mel(-1.9, -1.5, c.p), mel(2.5, 2.35, c.p), mel(2.95, 2.6, c.p)], q, 40, 0.55, 0.46, MOYEN, t); }),
  // ---------------------------------------------------------------- Pierre
  pl("COM-1", "Pierre lit la lettre de Suède, debout, et regarde Marie qui travaille", (c) => vers([mel(1.2, 0.7, c.p), mel(2.5, 2.35, c.p), mel(3.9, 3.4, c.p)], [0.1, 2.0, -1.3], 42, 0.5, 0.45, MOYEN)),
  pl("COM-2", "Penché sur la table, il écrit au comité", (c) => { const t = tete(c, "pierre"), q: V3 = m3(t, [-0.72, 1.2, -0.38], 0.36); return vers([mel(0.5, 0.3, c.p), 2.2, mel(1.75, 1.5, c.p)], q, 38, 0.5, 0.45, GROS, t); }),
  pl("COM-3", "Il pousse la feuille vers elle : « Tous les deux »", (c) => vers([mel(0.35, 0.15, c.p), mel(2.45, 2.35, c.p), mel(2.45, 2.1, c.p)], [0.06, 1.86, -1.0], 44, 0.5, 0.48, MOYEN)),
  // ---------------------------------------------------------------- le nom en or
  pl("NOB-1", "La plume géante écrit enfin son nom, en or", (c) => vers([mel(-3.2, -1.4, c.p), mel(7.6, 8.6, c.p), mel(17.5, 16.6, c.p)], [0, 0.4, NOM_Z - 1.4], 46, 0.5, 0.5, NET)),
  pl("NOB-2", "L'encre se répand en vague dorée ; la lumière monte sur son visage", (c) => sur(c, "marie", [mel(1.35, 0.7, c.p), 2.2, mel(5.2, 4.5, c.p)], 34, 0.48, 0.42, MOYEN)),
  pl("NOB-3", "La vague se dresse et devient la médaille", (c) => vers([mel(-0.6, 0.2, c.p), mel(1.5, 2.0, c.p), mel(13.6, 12.2, c.p)], [MEDAILLE[0], 4.15, MEDAILLE[2] + 3], 46, 0.5, 0.5, NET, [0, 2, 0.7])),
  // ---------------------------------------------------------------- le brevet
  pl("BRE-1", "Tout le monde tend la main vers le tube qui brille", (c) => vers([mel(0.62, 0.3, c.p), mel(2.2, 2.08, c.p), mel(-2.85, -2.55, c.p)], [0, 1.95, 1.0], 50, 0.5, 0.47, { ouverture: 0.0005, flou: 0.006 }, [TUBE[0], TUBE[1], TUBE[2] + 1])),
  pl("BRE-2", "D'un côté les billets, qui montent ; de l'autre la feuille du brevet", (c) => vers([mel(-0.35, 0.2, c.p), mel(2.95, 2.7, c.p), mel(3.7, 3.3, c.p)], [0, 1.72, -0.5], 44, 0.5, 0.52, MOYEN, [0, 2, -1.1])),
  pl("BRE-3", "Ils se regardent, et ils disent non", (c) => vers([mel(0.2, 0.0, c.p), 2.3, mel(1.75, 1.5, c.p)], [0.02, 2.06, -1.4], 40, 0.5, 0.45, GROS)),
  pl("BRE-4", "Leur méthode, ils la donnent : des mains de partout prennent les feuilles", (c) => vers([mel(-0.5, 0.2, c.p), mel(4.7, 4.5, c.p), mel(3.5, 3.1, c.p)], [0, 1.4, -0.35], 47, 0.5, 0.58, NET)),
  pl("BRE-5", "Trois pièces dans la bourse, un tas de cailloux à payer", (c) => vers([mel(0.55, 0.25, c.p), mel(2.2, 2.05, c.p), mel(2.6, 2.3, c.p)], [0.02, 1.72, -0.8], 44, 0.5, 0.5, MOYEN, [0, 2.1, -1.3])),
  // ---------------------------------------------------------------- Ève
  pl("EVE-1", "1904 : toute la famille autour du berceau", (c) => vers([mel(1.5, 0.9, c.p), mel(2.7, 2.45, c.p), mel(5.2, 4.7, c.p)], [BERCEAU[0] - 0.05, 1.55, BERCEAU[2] - 0.4], 38, 0.52, 0.47, MOYEN)),
  pl("EVE-2", "Ève rit ; sa grande sœur se penche", (c) => vers([mel(0.55, 0.35, c.p), 2.15, mel(2.75, 2.45, c.p)], [BERCEAU[0] - 0.4, 1.27, BERCEAU[2] - 0.05], 37, 0.5, 0.46, GROS)),
  // ---------------------------------------------------------------- 19 avril 1906
  pl("RUE-1", "19 avril 1906. Une rue de Paris sous la pluie, les pavés luisants", (c) => vers([mel(3.4, 2.7, c.p), mel(6.4, 5.4, c.p), mel(10.6, 9.6, c.p)], [-1.0, 1.6, -5], 44, 0.5, 0.5, NET)),
  pl("RUE-2", "Pierre traverse sous son parapluie ; au fond, une voiture approche", (c) => { const t = tete(c, "pierre"); return vers([mel(2.4, 2.1, c.p), 1.85, mel(4.6, 4.0, c.p)], [t[0], t[1] - 0.12, t[2]], 40, 0.42, 0.44, MOYEN, t); }),
  pl("RUE-3", "La semelle glisse sur le pavé mouillé", (c) => vers([mel(1.55, 1.4, c.p), 0.42, mel(1.75, 1.6, c.p)], [-0.05, 0.3, 0.2], 36, 0.5, 0.52, GROS)),
  pl("RUE-4", "Une roue énorme passe", (c, T, D) => { const z = zRoue(K(N(c)), D, T); return vers([3.05, 0.62, mel(0.15, 0.55, c.p)], [1.02, 0.95, z * 0.82 + 0.1], 52, 0.5, 0.5, { ouverture: 0.0006, flou: 0.007 }); }),
  pl("RUE-5", "Son chapeau tourne sur le pavé, puis s'arrête. Un parapluie roule. La pluie", (c, T, D) => { const [p] = etatChapeau(T, D); return { ...vers([mel(1.4, 1.0, c.p), mel(0.9, 1.75, c.p), mel(3.9, 5.0, c.p)], [p[0], 0.3, p[2]], 42, 0.6, 0.62, { ouverture: 0.0005, flou: 0.006, sat: 0.8 }, p), fx: { vignette: 0.2 } }; }),
  // ---------------------------------------------------------------- seule
  pl("SEU-1", "À la maison, son manteau pend au crochet. Marie tient la manche", (c) => { const t = tete(c); return vers([mel(2.6, 2.25, c.p), 2.2, mel(0.9, 0.5, c.p)], [mel(t[0], 2.2, 0.45), 2.0, -3.1], 42, 0.5, 0.46, { ouverture: 0.0005, flou: 0.006, sat: 0.78 }, t); }),
  pl("SEU-2", "Deux tabourets, une seule place prise", (c) => ({ ...vers([mel(-1.7, -1.2, c.p), mel(2.75, 2.6, c.p), mel(4.0, 3.6, c.p)], [0, 1.6, -1.2], 42, 0.5, 0.48, { ...MOYEN, sat: 0.78 }, [0.9, 2, -1.3]) })),
  pl("SEU-3", "De près : elle relève les yeux", (c) => { const r = sur(c, "marie", [mel(0.4, 0.6, c.p), 2.18, mel(1.75, 1.35, c.p)], 34, 0.5, 0.45, GROS); return { ...r, cine: { ...r.cine, sat: 0.85 } }; }),
  // ---------------------------------------------------------------- la Sorbonne
  pl("AMP-1", "Sur la porte de l'amphi, une étiquette remplace l'autre : Marie Curie", (c, T) => { const k = K(N(c)), t = tete(c), u = k01(T, k.sorbonne - 0.2, k.sorbonne + 0.6); return vers([mel(1.5, 1.7, c.p), 2.4, mel(5.0, 4.5, c.p)], [mel(3.3, 3.4, u), 2.12, 0.6], 36, 0.52, 0.46, MOYEN, m3(t, CADRE, 0.5)); }),
  pl("AMP-2", "Elle entre. Seule dans la lumière, devant les gradins combles", (c) => { const t = tete(c); return vers([mel(4.6, 4.2, c.p), mel(2.6, 2.4, c.p), mel(-3.1, -2.9, c.p)], [mel(t[0], -2, 0.15), t[1] - 0.2, t[2] + 1.6], 46, 0.5, 0.45, NET, t); }),
  pl("AMP-3", "Elle pose son cahier là où il avait posé le sien", (c) => { const t = tete(c), q: V3 = m3(t, [CAHIER[0], CAHIER[1] + 0.1, CAHIER[2]], 0.55); return vers([mel(0.75, 0.5, c.p), 2.5, mel(1.15, 0.9, c.p)], q, 44, 0.5, 0.47, MOYEN, m3(t, CAHIER, 0.6)); }),
  pl("AMP-4", "Elle lève la tête, et elle commence", (c) => sur(c, "marie", [mel(-0.75, -0.5, c.p), 2.15, mel(1.0, 0.7, c.p)], 32, 0.5, 0.43, GROS)),
  pl("AMP-5", "Première femme professeure à la Sorbonne : seule au tableau, au bout de l'allée", (c) => { const t = tete(c), p: V3 = [mel(0.2, 0.0, c.p), mel(3.0, 3.9, c.p), mel(6.2, 9.2, c.p)]; return vers(p, [0, 2.3, t[2]], mel(37, 41, c.p), 0.5, 0.52, { ouverture: 0.0006, flou: 0.0065 }, t); }),
];
