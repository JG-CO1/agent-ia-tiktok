/** Lieu « paris » (chapitre 2, 97 → 180,6 s) : les plans. Un plan sur trois est un gros plan ; la caméra bouge toujours un peu. */
import type { V3 } from "../../../../geo";
import type { Cam } from "../../../../maths";
import type { CtxGen } from "../../../../types";
import { PL, vise, type PlanLong } from "../../../atelier/longue";
import { N } from "../../../atelier/temps";
import { point } from "../../commun";
import { COUPE, K, decorDe, deb, lettreU, lettres, type Decor, type Seg } from "./coupe";
import { APPAREIL, BERCEAU, ETABLI, NAPPE, PLAQUE, TABLEAU } from "./decor2";
import { LIGNE, MANS } from "./decor";
import { jeu } from "./jeu";
import { ATOME, POSTES } from "./lieu";
import { L_MOT, Y_MOT } from "./toile";
import { k01, lisse, m3, mel } from "./outils";

type S = { cam: Cam; f: number; cine?: Record<string, number>; brouillard?: [string, number, number] };
const GROS = { ouverture: 0.0009, flou: 0.0085 }, MOYEN = { ouverture: 0.00042, flou: 0.0055 }, NET = { ouverture: 0.00012, flou: 0.0018 };
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** Réglage de l'image par décor : exposition, chaleur, seuil des halos. */
const CINE: Record<Decor, Record<string, number>> = {
  cour: { chaud: 0.05, bloom: 0.22, seuil: 1.35 }, mansarde: { chaud: 0.03, bloom: 0.28, seuil: 1.25 }, aimants: { chaud: 0.05, bloom: 0.24 }, rue: { chaud: 0.06, bloom: 0.36, seuil: 1.15 }, jardin: { chaud: 0.05, bloom: 0.22, seuil: 1.35 },
  chambre: { chaud: 0.05, bloom: 0.26, seuil: 1.3 }, cabinet: { chaud: 0.05, bloom: 0.3 }, labo: { chaud: 0.03, bloom: 0.26 }, caillou: { chaud: 0.08, bloom: 0.4, seuil: 1.1 }, atome: { chaud: 0.05, bloom: 0.42, seuil: 1.1 },
};
const BROUME: Partial<Record<Decor, [string, number, number]>> = { cour: ["#DCE8F4", 34, 95], mansarde: ["#C4D0DE", 12, 60], rue: ["#A8808E", 18, 70], jardin: ["#DCEAF0", 26, 80], caillou: ["#5A4030", 8, 46], atome: ["#241E38", 22, 60] };
const NUIT: Partial<Record<Seg, [string, number, number]>> = { "MAN-03": ["#26305C", 10, 44], "MAN-04": ["#26305C", 10, 44], "MAN-05": ["#B87A78", 12, 50], "MAN-06": ["#26305C", 10, 44], "MAN-07": ["#D8B8B4", 12, 56] };
const pl = (id: Seg, titre: string, f: (c: CtxGen, T: number, D: number) => S): PlanLong => {
  const [, sc, mot] = COUPE.find((q) => q[0] === id)!;
  return PL("paris", id, titre, sc, mot, (c) => { const d = N(c), D = deb(d, id), r = f(c, c.T, D), ou = decorDe(id); return { cam: r.cam, cine: { focus: r.f, ...CINE[ou], ...r.cine }, brouillard: r.brouillard ?? NUIT[id] ?? BROUME[ou] }; });
};
const qui = (c: CtxGen, id: string) => jeu(N(c), c.T).find((a) => a.id === id)!;
const tete = (c: CtxGen, id = "marie"): V3 => point(qui(c, id), "tete");
/** Gros plan (ou plan moyen) sur une tête : caméra en `pos`, tête placée en (sx, sy). */
const sur = (c: CtxGen, id: string, pos: V3, fov: number, sx: number, sy: number, cine: Record<string, number>): S => { const t = tete(c, id); return { cam: vise(pos, t, fov, sx, sy), f: dist(pos, t), cine }; };

export const PLANS: PlanLong[] = [
  // ---------------------------------------------------------------- la Sorbonne
  pl("SOR-01", "1891. La cour de la Sorbonne au soleil : Marie arrive, valise à la main, et lève les yeux", (c) => { const p: V3 = [mel(0.7, 0.2, c.p), mel(1.75, 1.5, c.p), 9.4], t = tete(c); return { cam: vise(p, [t[0], t[1], t[2]], 42, 0.68, 0.5), f: dist(p, t), cine: NET }; }),
  pl("SOR-02", "Au bureau des inscriptions, elle écrit son nom dans le grand registre", (c) => { const p: V3 = [mel(7.7, 7.5, c.p), 2.5, mel(5.6, 5.3, c.p)]; return { ...sur(c, "marie", p, 36, 0.36, 0.4, MOYEN) }; }),
  pl("SOR-03", "Sur la ligne : « Maria ». Un trait barre le a, un e s'écrit : « Marie »", (c) => { const s: V3 = [LIGNE[0] + 0.02, LIGNE[1], LIGNE[2] + 0.02], p: V3 = [s[0] - mel(1.05, 0.9, c.p), s[1] + mel(1.12, 0.98, c.p), s[2] - 0.12]; return { cam: vise(p, s, 34, 0.47, 0.5), f: dist(p, s), cine: { ouverture: 0.0006, flou: 0.006 } }; }),
  // ---------------------------------------------------------------- la mansarde
  pl("MAN-01", "Une mansarde sous les toits de zinc : elle retourne sa bourse, une seule pièce tombe", (c) => { const p: V3 = [mel(-1.35, -0.95, c.p), mel(2.6, 2.45, c.p), mel(3.3, 2.7, c.p)]; return { cam: vise(p, [0.9, 1.75, -1.6], 46, 0.6, 0.5), f: dist(p, tete(c)), cine: NET }; }),
  pl("MAN-02", "Pain beurré, puis thé brûlant : c'est tout le menu", (c) => { const p: V3 = [mel(1.55, 1.15, c.p), 2.0, mel(0.95, 0.72, c.p)]; return sur(c, "marie", p, 38, 0.45, 0.38, MOYEN); }),
  pl("MAN-03", "Certains jours le corps lâche : assise au bord du lit sous un châle, elle frissonne", (c) => { const p: V3 = [mel(0.95, 0.75, c.p), 2.15, mel(2.5, 2.25, c.p)]; return sur(c, "marie", p, 38, 0.4, 0.4, MOYEN); }),
  pl("MAN-04", "La bougie s'allume : ses yeux se posent sur le livre. Elle s'y remet", (c) => { const p: V3 = [mel(0.45, 0.58, c.p), 2.1, mel(0.72, 0.52, c.p)]; return sur(c, "marie", p, 33, 0.56, 0.44, GROS); }),
  ...(["MAN-05", "MAN-06", "MAN-07"] as const).map((id, i) => pl(id, ["Elle bosse : le soir, la pile monte", "Elle bosse : en pleine nuit, la bougie a fondu", "Elle bosse : l'aube se lève, la pile la dépasse"][i], (c) => { const q = (i + c.p) / 3, p: V3 = [mel(-0.55, -0.3, q), mel(2.35, 2.25, q), mel(1.45, 1.05, q)]; return { cam: vise(p, [0.95, 1.85, -1.75], 42, 0.5, 0.42), f: dist(p, tete(c)), cine: MOYEN }; })),
  // ---------------------------------------------------------------- les diplômes
  pl("DIP-01", "Sur les marches de la Sorbonne, elle déroule son diplôme de physique : 1893", (c) => { const p: V3 = [mel(-1.3, -0.5, lisse(c.p)), mel(1.75, 2.3, lisse(c.p)), mel(-5.7, -7.35, lisse(c.p))]; return { cam: vise(p, [0, 2.85, -12.5], 40, 0.53, 0.47), f: dist(p, tete(c)), cine: MOYEN }; }),
  pl("DIP-02", "Au mur de la mansarde, une main épingle le deuxième : mathématiques, 1894", (c) => { const s: V3 = [MANS.mur, 2.42, mel(1.05, 1.3, lisse(c.p))], p: V3 = [mel(1.55, 1.75, c.p), 2.42, mel(0.7, 1.0, lisse(c.p))]; return { cam: vise(p, s, 38, 0.5, 0.47), f: dist(p, s), cine: { ouverture: 0.0005, flou: 0.006 } }; }),
  pl("DIP-03", "Bras croisés devant ses deux diplômes, petit sourire : tranquille", (c) => { const p: V3 = [mel(-0.1, 0.1, c.p), 2.4, 2.05]; return sur(c, "marie", p, 34, 0.67, 0.42, MOYEN); }),
  // ---------------------------------------------------------------- Pierre
  pl("PIE-01", "Un gros aimant descend sur l'établi : les clous lui sautent dessus", (c) => { const p: V3 = [ETABLI[0] + mel(-0.15, 0.2, c.p), 1.95, mel(-0.35, -0.6, c.p)]; return { cam: vise(p, [ETABLI[0] + 0.3, 1.62, ETABLI[2] + 0.4], 38, 0.55, 0.5), f: dist(p, [ETABLI[0] + 0.42, 1.5, ETABLI[2] + 0.45]), cine: GROS }; }),
  pl("PIE-02", "La mansarde est trop petite pour étudier l'acier : l'aimant attrape la bouilloire", (c, T) => { const k = K(N(c)).bouilloire, u = T > k ? Math.exp(-(T - k) * 9) : 0, p: V3 = [mel(0.35, 0.55, c.p), 2.75 + 0.03 * u * Math.sin(T * 70), mel(1.5, 1.3, c.p)]; return { cam: vise(p, [1.15, 1.78, -1.6], 40, 0.5, 0.44), f: dist(p, tete(c)), cine: MOYEN }; }),
  pl("PIE-03", "Au labo, un collègue fait les présentations : Marie, Pierre", (c) => { const p: V3 = [mel(-0.5, 0.35, lisse(c.p)), 2.25, 4.7]; return { cam: vise(p, [0, 2.05, -0.3], 42, 0.5, 0.46), f: dist(p, [0, 2.3, -0.2]), cine: NET }; }),
  pl("PIE-04", "Pierre Curie : barbe courte, regard doux", (c) => { const p: V3 = [mel(0.55, 0.75, c.p), 2.42, mel(2.3, 2.05, c.p)]; return sur(c, "pierre", p, 33, 0.6, 0.47, GROS); }),
  pl("PIE-05", "Leurs mains sur le même aimant : clac. Ils lèvent les yeux", (c) => { const p: V3 = [mel(0.12, -0.05, c.p), 2.25, mel(3.35, 3.1, c.p)]; return { cam: vise(p, [0, 2.08, -0.2], 38, 0.5, 0.47), f: dist(p, [0, 2.3, -0.2]), cine: MOYEN }; }),
  pl("PIE-06", "Le soir, sous les réverbères, ils marchent côte à côte sans s'arrêter de parler", (c) => { const a = tete(c), b = tete(c, "pierre"), m = m3(a, b, 0.5), p: V3 = [-0.55, 1.95, m[2] + 4.3]; return { cam: vise(p, m, 40, 0.5, 0.45), f: dist(p, m), cine: MOYEN }; }),
  // ---------------------------------------------------------------- mariage, Irène
  pl("MAR-01", "26 juillet 1895 : au registre, une plume écrit un nom : « Marie Curie »", (c) => { const p: V3 = [NAPPE[0] + mel(-0.05, 0.15, c.p), 2.65, NAPPE[2] + mel(2.25, 2.05, c.p)]; return { cam: vise(p, [NAPPE[0] + 0.12, 1.4, NAPPE[2]], 36, 0.5, 0.5), f: dist(p, [NAPPE[0] + 0.3, 1.3, NAPPE[2] + 0.1]), cine: { ouverture: 0.0005, flou: 0.006 } }; }),
  pl("MAR-02", "Robe bleu sombre, petit bouquet, pétales : ils se marient dans un jardin", (c) => { const p: V3 = [mel(0.45, 0.25, c.p), 2.1, mel(4.9, 4.5, c.p)]; return { cam: vise(p, [0, 2.15, 0], 38, 0.5, 0.45), f: dist(p, [0, 2.3, 0.2]), cine: MOYEN }; }),
  pl("IRE-01", "1897 : penchés sur le berceau d'osier, ils découvrent leur première fille", (c) => { const p: V3 = [mel(-0.35, 0.2, lisse(c.p)), mel(2.5, 2.35, c.p), mel(5.0, 4.4, c.p)]; return { cam: vise(p, [0, 1.75, 0.2], 40, 0.5, 0.48), f: dist(p, [0, 2.1, 0.2]), cine: MOYEN }; }),
  pl("IRE-02", "Le bébé ouvre les yeux. Sur la couverture, un prénom brodé : Irène", (c) => { const p: V3 = [mel(0.2, 0.05, c.p), mel(2.62, 2.5, c.p), BERCEAU[2] + mel(1.75, 1.55, c.p)]; return { cam: vise(p, [0, 1.12, BERCEAU[2] + 0.02], 36, 0.5, 0.45), f: dist(p, [0, 1.15, BERCEAU[2] - 0.1]), cine: { ouverture: 0.0006, flou: 0.006 } }; }),
  // ---------------------------------------------------------------- Becquerel
  pl("RAY-01", "Dans son cabinet, Henri Becquerel pose un caillou d'uranium sur une plaque photo", (c) => { const p: V3 = [mel(-1.6, -1.25, c.p), mel(2.45, 2.3, c.p), mel(3.3, 2.9, c.p)]; return { cam: vise(p, [0.25, 1.9, -0.7], 40, 0.55, 0.46), f: dist(p, tete(c, "becquerel")), cine: MOYEN }; }),
  pl("RAY-02", "La plaque est tachée. Il n'en revient pas", (c) => { const p: V3 = [mel(-0.35, -0.2, c.p), 2.3, mel(1.6, 1.35, c.p)]; return { cam: vise(p, [0.12, 2.32, -0.95], 38, 0.52, 0.46), f: dist(p, tete(c, "becquerel")), cine: GROS }; }),
  pl("RAY-03", "Au ras de la plaque : la tache grandit toute seule, des traits dorés sortent du caillou", (c) => { const a = -0.5 + 0.35 * c.p, r = mel(1.75, 1.5, c.p), s: V3 = [PLAQUE[0], PLAQUE[1] + 0.14, PLAQUE[2]], p: V3 = [s[0] + Math.sin(a) * r, s[1] + mel(0.95, 0.8, c.p), s[2] + Math.cos(a) * r]; return { cam: vise(p, s, 36, 0.5, 0.5), f: dist(p, s), cine: GROS }; }),
  // ---------------------------------------------------------------- les mesures
  pl("MES-01", "Marie tourne le caillou devant ses yeux : ça la rend dingue", (c) => { const p: V3 = [mel(0.75, 0.95, c.p), 2.35, mel(2.1, 1.8, c.p)]; return sur(c, "marie", p, 34, 0.64, 0.43, GROS); }),
  pl("MES-02", "Elle mesure, le jour, le soir, le lendemain : l'aiguille revient au même endroit", (c) => { const p: V3 = [mel(0.7, 1.0, c.p), mel(2.55, 2.45, c.p), mel(4.3, 4.0, c.p)]; return { cam: vise(p, [0.95, 1.95, 0], 38, 0.5, 0.46), f: dist(p, [0.9, 2, 0]), cine: NET }; }),
  pl("MES-03", "Le caillou écrasé, chauffé, mouillé : toujours les mêmes rayons", (c, T) => { const k = K(N(c)), a = k01(T, k.ecrase + 0.45, k.ecrase + 0.85), b = k01(T, k.mouille - 0.62, k.mouille - 0.25), q = m3(m3(POSTES[0], POSTES[1], a), POSTES[2], b), s: V3 = [q[0] + 0.02, q[1] + 0.42 + 0.2 * a * (1 - b) + 0.05 * b, q[2]], p: V3 = [s[0] - 0.35 + 0.25 * c.p, s[1] + 0.62, s[2] + 1.75]; return { cam: vise(p, s, 38, 0.5, 0.5), f: dist(p, s), cine: { ouverture: 0.0006, flou: 0.0065 } }; }),
  pl("MES-04", "Elle tapote l'appareil : l'aiguille ne bouge pas d'un trait", (c) => { const p: V3 = [mel(0.95, 0.85, c.p), 2.05, mel(2.35, 2.1, c.p)], s: V3 = [APPAREIL.p[0] + 0.1, APPAREIL.p[1] + APPAREIL.cy, APPAREIL.p[2] + 0.2]; return { cam: vise(p, m3(s, tete(c), 0.5), 40, 0.5, 0.47), f: mel(dist(p, s), dist(p, tete(c)), 0.35), cine: { ouverture: 0.00035, flou: 0.0045 } }; }),
  // ---------------------------------------------------------------- l'atome
  pl("ATO-01", "Vue depuis le caillou : une lueur d'or monte sur son visage. L'idée", (c) => { const p: V3 = [mel(1.05, 1.15, c.p), mel(1.62, 1.55, c.p), mel(1.95, 1.7, c.p)]; return { cam: vise(p, [1.5, 2.08, -0.1], 42, 0.52, 0.45), f: dist(p, tete(c)), cine: MOYEN }; }),
  pl("ATO-02", "Le caillou s'ouvre, on plonge dedans, vers la lumière", (c, T, D) => { const u = c.p, z = 9.5 - 5.2 * lisse(u * 1.7) - 13.5 * u * u * u, a = 0.35 * u * u, p: V3 = [0.25 * Math.sin((T - D) * 1.6), 0.2 * Math.cos((T - D) * 1.3), z]; return { cam: vise(p, [0.2 * Math.sin(a * 6), 0, z - 9], mel(46, 56, u), 0.5, 0.48), f: 6, cine: { ouverture: 0.0002, flou: 0.004 } }; }),
  pl("ATO-03", "Au cœur de tout : un atome d'or qui tourne et rayonne", (c) => { const a = 0.35 + 0.35 * c.p, r = mel(12.5, 9.2, lisse(c.p)), p: V3 = [Math.sin(a) * r, 1.7, Math.cos(a) * r]; return { cam: vise(p, [0, 0, 0], 42, 0.5, 0.45), f: r, cine: NET }; }),
  pl("ATO-04", "Marie, toute petite devant l'atome géant : c'est énorme", (c) => { const p: V3 = [mel(-1.35, -1.1, c.p), mel(1.75, 1.6, c.p), mel(9.4, 8.8, c.p)]; return { cam: vise(p, [mel(-3.3, ATOME[0], 0.5), 2.95, -0.4], 42, 0.5, 0.48), f: dist(p, tete(c)), cine: NET }; }),
  // ---------------------------------------------------------------- le mot
  pl("MOT-01", "Devant le tableau noir vide, la craie en l'air : il n'y a pas de mot pour ça", (c) => { const p: V3 = [mel(0.2, 0.42, c.p), 2.45, mel(-0.15, -0.4, c.p)]; return { cam: vise(p, [1.3, 2.52, -3.2], 46, 0.5, 0.45), f: dist(p, tete(c)), cine: MOYEN }; }),
  pl("MOT-02", "La craie écrit, lettre après lettre : RADIOACTIVITÉ", (c, T) => { const { c: [tx, ty, tz], l, h } = TABLEAU, q = Math.min(12, lettres(N(c), T)), x = tx + (lettreU(Math.floor(q)) - 0.5) * l * L_MOT, y = ty + h * (0.5 - Y_MOT), k = lisse(q / 12), s: V3 = [mel(x * 0.5 + tx * 0.5 - 0.6, tx, k01(k, 0.35, 1)), y - 0.1, tz], p: V3 = [s[0] - 0.3 + 0.3 * k, y - 0.15, tz + mel(2.6, 4.3, k01(k, 0.1, 1))]; return { cam: vise(p, s, 40, 0.5, 0.46), f: dist(p, s), cine: { ouverture: 0.0003, flou: 0.004 } }; }),
  pl("MOT-03", "Sous le mot, elle fixe son nom. Ce mot-là, c'est le sien", (c) => { const p: V3 = [mel(0.35, 0.55, c.p), 2.5, mel(-0.1, -0.3, c.p)]; return { cam: vise(p, [0.25, 2.62, -3.7], 64, 0.475, 0.45), f: dist(p, tete(c)), cine: MOYEN }; }),
  // ---------------------------------------------------------------- l'aide de Pierre
  pl("AID-01", "À son bureau, Pierre lève la tête de ses calculs et regarde Marie mesurer", (c) => { const p: V3 = [mel(-3.3, -3.1, c.p), 2.55, mel(4.5, 4.1, c.p)]; return { cam: vise(p, [-2.35, 1.95, -0.3], 42, 0.52, 0.45), f: dist(p, tete(c, "pierre")), cine: MOYEN }; }),
  pl("AID-02", "Il referme son cahier et le pousse de côté", (c) => { const p: V3 = [mel(-3.0, -3.1, c.p), 2.3, mel(3.0, 2.8, c.p)]; return { cam: vise(p, [-4.05, 1.8, 0.2], 42, 0.52, 0.46), f: dist(p, tete(c, "pierre")), cine: MOYEN }; }),
  pl("AID-03", "Il vient se mettre à côté d'elle. Elle sourit", (c) => { const p: V3 = [mel(2.5, 2.2, lisse(c.p)), 2.35, mel(4.1, 3.7, c.p)]; return { cam: vise(p, [1.85, 2.05, -0.5], 40, 0.5, 0.45), f: dist(p, [1.6, 2.3, -0.4]), cine: MOYEN }; }),
];

