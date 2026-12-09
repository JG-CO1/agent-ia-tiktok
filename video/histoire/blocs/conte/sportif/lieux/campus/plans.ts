/**
 * Plans du lieu « campus » (université de Caroline du Nord, 1981-1984) — scène 3 (indice 2), mots 0 à 175 (85,7 → 153,8 s). Module SANS React.
 * Quad d'automne (arrivée) → gymnase (aînés, Jordan) → extérieur de l'arène au crépuscule → arène : entre-deux, tableau « 63 – 62 », chrono, passe, tir décisif
 * au RALENTI (prise 116,1 ; lâcher ≈117,45 ; filet ≈118,4), explosion de joie, trophée levé → deux saisons (hiver, pavillon des trophées au printemps) →
 * Jordan quitte le campus au soleil couchant (fondu de sortie).
 * Ambiances : « q|aut|jour » « q|hiv|jour » « q|pri|jour » « q|aut|soir » (quad) · « g » (gymnase) · « a » (arène) · « e » (extérieur).
 */
import { PL, fondu } from "../../../longue/contrat";
import type { PlanLongue } from "../../../longue/contrat";
import type { CtxGen } from "../../../../types";
import type { EtatConte } from "../../../lib";
import { entre, lisse, mel, mel3, pos, viser, type Cam, type V3 } from "../../../cam";
import { AX, EZ, GX } from "./monde";

type Ev = Record<string, number>;
const evD = (c: CtxGen) => (c.data as { ev: Ev }).ev;
const S = 2;
const Gp = (x: number, y: number, z: number): V3 => [GX + x, y, z];
const Ap = (x: number, y: number, z: number): V3 => [AX + x, y, z];
const Ep = (x: number, y: number, z: number): V3 => [AX + x, y, EZ + z];

const BRUME: Record<string, [string, number, number]> = {
  "q|aut|jour": ["#E3DCC4", 150, 560],
  "q|aut|soir": ["#E3A877", 120, 520],
  "q|hiv|jour": ["#D6DEE8", 70, 360],
  "q|pri|jour": ["#D2E6F0", 160, 560],
  g: ["#1A2236", 90, 260],
  a: ["#0C1224", 120, 340],
  e: ["#7A4A6E", 110, 430],
};
const TEINTE: Record<string, [string, number]> = {
  "q|aut|jour": ["#FFE0A0", 0.1],
  "q|aut|soir": ["#FF9A5A", 0.14],
  "q|hiv|jour": ["#CFE0FF", 0.08],
  "q|pri|jour": ["#FFF3C8", 0.07],
  g: ["#FFD59A", 0.07],
  a: ["#BFD8FF", 0.05],
  e: ["#FF9AB0", 0.1],
};
function E(c: CtxGen, cam: Cam, amb: string, o: { vignette?: number; entree?: number; sortie?: number; flash?: [string, number]; teinte?: [string, number] } = {}): EtatConte {
  const noir = fondu(c, o.entree ?? 0, o.sortie ?? 0);
  const b = BRUME[amb];
  return {
    cam,
    brouillard: b,
    ciel: b[0],
    ambiance: amb,
    fx: { vignette: o.vignette ?? 0.26, teinte: o.teinte ?? TEINTE[amb], ...(noir > 0.001 ? { noir } : {}), ...(o.flash && o.flash[1] > 0.01 ? { flash: o.flash } : {}) },
  };
}
const bosse = (T: number, t0: number, d: number) => Math.max(0, 1 - Math.abs(T - t0) / d);

export const PLANS: PlanLongue[] = [
  // ============ 1. 1981 : le campus de briques en automne, grue descendante
  PL("campus", "s03p1", "Décor : campus de briques en automne, grand hall à tour d'horloge au fond, allées, pelouses, arbres rouges et orangés, gymnase de briques à droite | Personnages : étudiants qui se promènent, Jordan (sac sur l'épaule) qui marche vers le gymnase | Action : en 1981, il rejoint l'université | Caméra : grue descendante qui glisse vers la droite | Lumière : soleil doré d'automne | Effets : feuilles qui tombent, titre « 1981 » | Son : vent dans les feuilles, oiseaux, pas", S, 0, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-2, 33, 86], [3, 28, 58], k), mel3([12, 5, -8], [24, 3, 1], k), mel(52, 46, k), 0.5, 0.46), "q|aut|jour", { entree: 0.4 });
  }),
  // ============ 2. travelling : Jordan marche vers la porte du gymnase
  PL("campus", "s03p2", "Décor : allée est-ouest entre arbres d'automne, façade de briques du gymnase avec porte vitrée | Personnages : Jordan marche vers la porte, sac sur l'épaule | Action : « l'université de Caroline du Nord » ; il entre dans le gymnase | Caméra : travelling latéral, de la hanche au visage | Lumière : soleil bas, feuilles dorées | Effets : feuilles qui tombent | Son : pas sur le gravier, vent", S, 5, (c) => {
    const k = lisse(c.p);
    const j = pos(c, "campus.mjq");
    return E(c, viser([j[0] - 9 + k * 1.5, 3.6, j[2] + 10.5], [j[0] + 1.8, 2.3, j[2]], mel(40, 34, k), 0.5, 0.44), "q|aut|jour");
  }),
  // ============ 3. le gymnase : les aînés, Jordan dans l'ombre
  PL("campus", "s03p3", "Décor : gymnase d'entraînement, parquet, hautes fenêtres, rayons de soleil bas, gradins de bois | Personnages : aînés plus grands qui s'entraînent (tir, dribble), entraîneur au bord, Jordan au fond le ballon sous le bras | Action : première année, il joue un peu dans l'ombre de joueurs plus âgés | Caméra : travelling latéral en plongée douce, aînés au premier plan | Lumière : rayons chauds par les fenêtres | Effets : poussière dorée | Son : ballons, baskets qui crissent, écho de salle", S, 19, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3(Gp(-17, 5.4, -19), Gp(-9.5, 4.2, -13), k), mel3(Gp(0, 2.6, 0), Gp(4.2, 2.4, -1.4), k), mel(52, 45, k), 0.5, 0.45), "g");
  }),
  // ============ 4. Jordan seul au panier du bout : deux tirs
  PL("campus", "s03p4", "Décor : fond du gymnase, panier au mur, parquet clair | Personnages : Jordan, maillot bleu ciel, enchaîne les tirs en suspension | Action : il poursuit sa progression et participe au championnat | Caméra : derrière l'épaule, poussée lente vers le panier | Lumière : chaude, rayons de côté | Effets : filet qui claque | Son : ballon sur le parquet, filet", S, 30, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3(Gp(10.4, 4.6, 5.0), Gp(7.4, 4.8, 2.4), k), mel3(Gp(1.4, 3.2, -9.6), Gp(0.8, 3.4, -10.2), k), mel(44, 38, k), 0.5, 0.44), "g", { vignette: 0.3 });
  }),
  // ============ 5. le soir de la finale : l'arène vue du parvis
  PL("campus", "s03p5", "Décor : parvis de l'arène au crépuscule, grand bol éclairé en bandes bleu ciel et blanches, entrées lumineuses, foule de supporters en bleu ciel et en gris, mâts de fanions sans inscription | Personnages : supporters en foule | Action : le 29 mars 1982, la finale | Caméra : grue qui descend vers l'entrée | Lumière : ciel rose et indigo, façade éclairée | Effets : titre « 29 MARS 1982 » | Son : rumeur de foule, vent", S, 40, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3(Ep(-22, 28, 80), Ep(-9, 7, 55), k), mel3(Ep(0, 15, -52), Ep(0, 8, -50), k), mel(56, 50, k), 0.5, 0.46), "e");
  }),
  // ============ 6. l'intérieur de l'arène, entre-deux
  PL("campus", "s03p6", "Décor : arène pleine, gradins en blocs, parquet clair avec cercle central, tableau suspendu, toit sombre | Personnages : équipe bleu ciel et blanc contre équipe gris et rouge sombre, arbitre qui lance le ballon | Action : la finale NCAA contre Georgetown ; entre-deux | Caméra : grue ascendante depuis le bord du terrain | Lumière : projecteurs blancs, parquet doré | Effets : — | Son : foule, sifflet, ballon lancé", S, 48, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3(Ap(-13.2, 3.4, -23.5), Ap(-10.8, 8.4, -18.5), k), mel3(Ap(0, 3.0, 0), Ap(0, 4.0, 1.5), k), mel(56, 50, k), 0.5, 0.46), "a");
  }),
  // ============ 7. le grand joueur adverse et Jordan à la course
  PL("campus", "s03p7", "Décor : bout de terrain, panier suspendu, gradins en fond | Personnages : le grand joueur adverse (gris, rouge sombre) et Jordan, maillot bleu ciel, se croisent en courant | Action : face à un autre grand joueur de première année | Caméra : travelling latéral qui suit les deux joueurs | Lumière : projecteurs | Effets : — | Son : baskets, foule", S, 56, (c) => {
    const k = lisse(c.p);
    const j = pos(c, "campus.mj");
    const o = pos(c, "campus.ad1");
    const m: V3 = [(j[0] + o[0]) / 2, 0, (j[2] + o[2]) / 2];
    return E(c, viser([m[0] + mel(11.5, 9.5, k), mel(3.0, 2.7, k), m[2] + mel(-4, 4, k)], [m[0], 2.7, m[2]], mel(40, 36, k), 0.5, 0.45), "a");
  }),
  // ============ 8. le tableau « 63 – 62 », le chrono, puis Jordan en position
  PL("campus", "s03p8", "Décor : tableau suspendu aux quatre faces, parquet, gradins | Personnages : joueurs qui se replacent, Jordan sur l'aile gauche | Action : North Carolina s'impose 63 à 62 ; à moins de vingt secondes de la fin, le chrono descend | Caméra : contre-plongée sur le tableau, puis bascule lente vers Jordan | Lumière : tableau lumineux, projecteurs | Effets : chrono qui défile | Son : tension de la foule, sifflet", S, 65, (c) => {
    const k = lisse(c.p);
    const b = lisse(entre(c.p, 0.66, 1));
    return E(c, viser(mel3(Ap(12.5, 3.4, -9), Ap(12.2, 2.6, 3.5), k), mel3(Ap(0, 20.4, 0), Ap(5.9, 2.6, 13.6), b), mel(54, 42, b), 0.5, 0.46), "a", { vignette: 0.32 });
  }),
  // ============ 9. le tir décisif au ralenti : prise, élan, suspension, lâcher
  PL("campus", "s03p9", "Décor : aile gauche de l'arène, panier au fond, gradins qui retiennent leur souffle | Personnages : Jordan reçoit la passe, saute et lâche le ballon ; le grand défenseur saute à sa hauteur | Action : Jordan inscrit le panier décisif de la rencontre | Caméra : bas et latérale, suspension et orbite lente | Lumière : projecteurs, vignette marquée | Effets : ralenti, flashs d'appareils dans les gradins | Son : silence tendu, souffle", S, 78, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3(Ap(13.2, 3.8, 4.2), Ap(12.0, 4.2, 6.6), k), mel3(Ap(3.4, 3.6, 17.4), Ap(3.0, 4.4, 17.9), k), mel(48, 42, k), 0.5, 0.42), "a", { vignette: 0.42, teinte: ["#CFE0FF", 0.12] });
  }),
  // ============ 10. le filet, l'explosion de la salle, confettis
  PL("campus", "s03p10", "Décor : panier et filet vus de dessous, puis toute l'arène | Personnages : foule debout, joueurs bleu ciel qui explosent de joie | Action : la balle traverse le filet, l'arène explose | Caméra : serrée sous le panier, puis recul et montée | Lumière : flash blanc au filet | Effets : filet animé, confettis bleu ciel, blancs et dorés | Son : swish, explosion du public", S, 85, (c) => {
    const ev = evD(c);
    const k = lisse(entre(c.p, 0.12, 1));
    return E(c, viser(mel3(Ap(0.5, 2.6, 14.6), Ap(-7, 10.5, 2), k), mel3(Ap(0, 4.2, 20.5), Ap(0, 6.5, 12), k), mel(42, 58, k), 0.5, 0.46), "a", { vignette: 0.3, flash: ["#FFFFFF", 0.35 * bosse(c.T, ev.campus_net + 0.05, 0.4)] });
  }),
  // ============ 11. les coéquipiers se jettent sur Jordan
  PL("campus", "s03p11", "Décor : centre du terrain, confettis qui tombent | Personnages : Jordan entouré de ses coéquipiers qui sautent et s'étreignent, adversaires abattus au loin | Action : il marque 16 points pendant cette finale | Caméra : orbite autour du groupe | Lumière : projecteurs, confettis | Effets : confettis, titre « 16 POINTS » | Son : acclamations", S, 93, (c) => {
    const k = lisse(c.p);
    return E(c, viser([AX + 0.8 + Math.sin(mel(0.4, 2.3, k)) * mel(9.5, 7.2, k), mel(3.0, 3.8, k), 2.8 + Math.cos(mel(0.4, 2.3, k)) * mel(9.5, 7.2, k)], Ap(0.8, 3.2, 2.8), mel(48, 44, k), 0.5, 0.45), "a");
  }),
  // ============ 12. l'arène en fête, le trophée arrive
  PL("campus", "s03p12", "Décor : arène en liesse, confettis | Personnages : joueurs qui s'embrassent, entraîneur qui porte le trophée vers le centre | Action : un des premiers grands exploits de sa carrière | Caméra : grue haute, large | Lumière : projecteurs | Effets : confettis | Son : foule en fête", S, 104, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3(Ap(-15, 6.5, -10.5), Ap(-12.5, 11, -3), k), mel3(Ap(0, 4, 2.5), Ap(-0.4, 4.4, 2.4), k), mel(54, 50, k), 0.5, 0.46), "a");
  }),
  // ============ 13. le trophée levé
  PL("campus", "s03p13", "Décor : centre du terrain sous les confettis | Personnages : l'entraîneur lève la coupe dorée, Jordan et ses coéquipiers autour | Action : il vient de contribuer directement à un titre universitaire majeur | Caméra : plan bas, poussée vers la coupe | Lumière : projecteurs, reflets dorés | Effets : confettis | Son : acclamations", S, 114, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3(Ap(5.8, 1.9, 9), Ap(3.4, 2.7, 6.2), k), mel3(Ap(-0.8, 3.6, 2.0), Ap(-1.3, 4.5, 1.9), k), mel(48, 40, k), 0.5, 0.46), "a");
  }),
  // ============ 14. deux saisons de plus : le panier extérieur sous la neige
  PL("campus", "s03p14", "Décor : terrain extérieur enneigé du campus, panier sur poteau, arbres nus, bâtiments de briques sous la neige | Personnages : Jordan, maillot bleu ciel, tire seul | Action : il poursuit ensuite son parcours pendant deux saisons supplémentaires | Caméra : travelling latéral en arc | Lumière : ciel d'hiver blanc-bleu | Effets : neige qui tombe | Son : vent froid, ballon sur le bitume", S, 124, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-9.5, 3.6, 36], [-10.6, 3.2, 24], k), mel3([-20.4, 3.2, 28.6], [-20.8, 3.4, 27.4], k), mel(46, 40, k), 0.5, 0.46), "q|hiv|jour");
  }),
  // ============ 15. le pavillon des trophées : 1983 puis 1984
  PL("campus", "s03p15", "Décor : pavillon de pierre aux colonnes, deux piédestaux avec plaques d'année, pelouses fleuries de printemps | Personnages : — | Action : élu meilleur joueur universitaire de l'année en 1983, puis en 1984 | Caméra : travelling latéral d'un piédestal à l'autre | Lumière : soleil de printemps | Effets : deux trophées dorés qui apparaissent avec une lueur, plaques « 1983 » et « 1984 » | Son : carillon doux", S, 133, (c) => {
    const k = lisse(c.p);
    const b = lisse(entre(c.p, 0.4, 0.72));
    return E(c, viser([mel(-3.3, 3.3, k), 4.3, mel(-26.5, -27.5, k)], [mel(-3.2, 3.2, b), 3.4, -40], mel(40, 37, k), 0.5, 0.46), "q|pri|jour");
  }),
  // ============ 16. il quitte le campus
  PL("campus", "s03p16", "Décor : grande allée du campus au soleil couchant, gymnase de briques à l'arrière-plan | Personnages : Jordan marche vers la sortie, sac sur l'épaule | Action : après sa troisième saison, il décide de rejoindre le basketball professionnel | Caméra : travelling latéral qui l'accompagne | Lumière : soleil rasant orangé | Effets : feuilles qui tombent | Son : pas, vent, carillon lointain", S, 146, (c) => {
    const k = lisse(c.p);
    const j = pos(c, "campus.mjq2");
    return E(c, viser([0.6 - k * 1.2, mel(3.4, 3.0, k), j[2] + 11.5], [j[0], 2.5, j[2]], mel(42, 38, k), 0.5, 0.44), "q|aut|soir");
  }),
  // ============ 17. derrière lui sur l'allée
  PL("campus", "s03p17", "Décor : grande allée bordée d'arbres jusqu'au portail de briques | Personnages : Jordan de dos | Action : En 1984, la NBA va découvrir un joueur qui... | Caméra : travelling arrière-avant, à distance | Lumière : contre-jour doré | Effets : feuilles | Son : pas, vent", S, 157, (c) => {
    const k = lisse(c.p);
    const j = pos(c, "campus.mjq2");
    return E(c, viser([j[0] - mel(0.8, 1.6, k), mel(3.0, 4.4, k), j[2] - mel(8.5, 12.5, k)], [j[0], 2.6, j[2] + mel(6, 10, k)], mel(44, 38, k), 0.5, 0.44), "q|aut|soir");
  }),
  // ============ 18. grand plan final, fondu de sortie
  PL("campus", "s03p18", "Décor : tout le campus au crépuscule, allée, hall et tour d'horloge, portail au loin | Personnages : Jordan minuscule qui s'éloigne | Action : un joueur qui ne tardera pas à transformer le visage de la ligue | Caméra : grue ascendante vers l'arrière | Lumière : ciel orange et indigo | Effets : fondu au noir | Son : vent, cloche lointaine", S, 165, (c) => {
    const k = lisse(c.p);
    const kh = lisse(entre(c.p, 0, 0.55));
    const j = pos(c, "campus.mjq2");
    return E(c, viser(mel3([0.5, 5, j[2] - 13], [0.8, 25, j[2] - 38], kh), mel3([j[0], 2.6, j[2] + 6], [j[0], 3.0, j[2] + 20], k), mel(48, 54, k), 0.5, 0.45), "q|aut|soir", { sortie: 1.4 });
  }),
];
void entre;
