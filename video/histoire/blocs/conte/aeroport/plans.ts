/**
 * « Dans cet aéroport, ne réponds jamais à une annonce qui prononce ton prénom » (aeroport) — découpage. Chaque plan démarre sur un MOT de la voix
 * ([scène, mot], indices des mots du récit) : aucun temps fixe.
 * Règle de cadrage : on DÉZOOME. Surtout des plans LARGES (le hall, les baies, la piste) et MOYENS (personnages EN PIED) ; quatre gros plans
 * (le visage qui reconnaît la voix, l'avion de l'enfant, l'avion du porte-clés, le message du téléphone), soit moins d'un plan sur six.
 * Le cadre de dos « homme au manteau bleu + enfant » (S5) est rejoué À L'IDENTIQUE en S8 (constante CADRE).
 * Zones de l'écran (1080 × 1920) : visages entre y ≈ 450 et 1150 ; sous-titres à y = 1344 ; pieds à 65 % de la hauteur au plus.
 */
import type { ReglageCine } from "../../cinema";
import type { CtxGen } from "../../types";
import { P, lisse, mel, mel3, viser, type Cam, type V3 } from "../cam";
import type { EtatA } from "./Decor";
import { A_, E, acteur, periode, type Periode } from "./histoire";
import { PORTE7 } from "./monde";

const NUIT = "#0B1430";
const BASES: Record<Periode, ReglageCine> = {
  present: { chaud: -0.05, sat: 1.04, contraste: 1.1, bloom: 0.42, seuil: 1.35, vignette: 0.3, ao: 1.0, grain: 0.015, ombres: [0.9, 0.97, 1.1], lumieres: [1.0, 1.0, 1.02] },
  passe: { chaud: 0.34, sat: 0.86, contraste: 1.02, bloom: 0.5, seuil: 1.1, vignette: 0.55, ao: 0.9, grain: 0.05, ombres: [1.05, 0.98, 0.88], lumieres: [1.08, 0.99, 0.86] },
  noir: { chaud: -0.14, sat: 0.98, contraste: 1.14, bloom: 0.7, seuil: 1.0, vignette: 0.45, ao: 1.0, expo: 1.12, grain: 0.022, ombres: [0.86, 0.95, 1.15] },
};
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** État d'un plan : étalonnage de la période, nuit autour, voile chaud du souvenir. */
function S(c: CtxGen, cam: Cam, cine: ReglageCine = {}, o: Partial<EtatA> = {}): EtatA {
  const per = periode(A_(c), c.T);
  return {
    cam,
    ciel: NUIT,
    brouillard: [NUIT, 110, 950],
    cine: { focus: dist(cam.pos as V3, cam.look as V3), ouverture: 0.0003, flou: 0.0038, ...BASES[per], ...cine },
    voile: per === "passe" ? 0.9 : undefined,
    ...o,
  };
}
/** Plan fixe ou travelling lent entre deux positions (et deux visées). */
function L(c: CtxGen, a: V3, b: V3, ca: V3, cb: V3, fov: number, sy = 0.45, cine: ReglageCine = {}, k = lisse(c.p)): EtatA {
  return S(c, viser(mel3(a, b, k), mel3(ca, cb, k), fov, 0.5, sy), cine);
}
/** Position (pieds) d'un acteur à l'instant du plan. */
function pa(c: CtxGen, id: string, repli: V3 = [0, 0, 0]): V3 {
  const a = acteur(A_(c), c.T, id);
  return a ? a.p : repli;
}
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** Caméra qui accompagne un acteur : décalage monde `off` (qui glisse de off0 à off1), visée sur l'acteur + `vise`. */
function suit(c: CtxGen, id: string, off0: V3, off1: V3, vise: V3, fov: number, sy = 0.42, cine: ReglageCine = {}): EtatA {
  const p = pa(c, id);
  const k = lisse(c.p);
  return S(c, viser(add(p, mel3(off0, off1, k)), add(p, vise), fov, 0.5, sy), cine);
}

/** LE cadre répété (S5 et S8) : de dos, dans l'allée du terminal 2, vers la cabine des annonces. */
const CADRE = { pos: [63.4, 2.35, 4.75] as V3, cible: [90, 2.6, 4.75] as V3, fov: 44, sy: 0.47 };
const cadre = (c: CtxGen) => S(c, viser(CADRE.pos, CADRE.cible, CADRE.fov, 0.5, CADRE.sy), { focus: 11, ouverture: 0.00025 });

export const PLANS_AEROPORT = [
  // ================================================================ S1 — La règle
  P("s1p1", "Le hall de nuit, la règle au-dessus de Léo", 0, 0, (c) => L(c, [-19.2, 1.25, 15.2], [-19.6, 1.3, 14.4], [-21.2, 4.2, -1], [-21.4, 4.1, -1.5], 48, 0.36, { flou: 0, bloom: 0.35 })),
  P("s1p2", "Jamais : Léo de profil, manteau bleu, valise", 0, 13, (c) => suit(c, "leo", [-8.2, 1.7, -0.6], [-8.0, 1.6, -1.6], [0, 1.45, -0.4], 45, 0.42)),
  // ================================================================ S2 — L'annonce
  P("s2p1", "Le hall, les baies, l'avion qui décolle", 1, 0, (c) => L(c, [-6.5, 2.0, 9.5], [-7.2, 2.1, 8.6], [-24, 4.2, -14], [-25, 4.4, -14], 48, 0.5)),
  P("s2p2", "Au comptoir : le billet, l'écran « ***** »", 1, 11, (c) => L(c, [-20.0, 2.6, 1.6], [-20.2, 2.5, 1.0], [-21.7, 1.35, -5.5], [-21.7, 1.35, -5.5], 42, 0.48, { flou: 0 })),
  P("s2p3", "Les haut-parleurs grésillent, Léo lève la tête", 1, 18, (c) => L(c, [-27.5, 1.3, 2.5], [-27.2, 1.2, 2.0], [-21.5, 6.2, -3.5], [-21.5, 6.6, -3.5], 48, 0.42)),
  P("s2p4", "Tous les écrans : PASSAGER LÉO — PORTE 7", 1, 23, (c) => L(c, [-21.4, 4.6, 14.6], [-21.6, 4.6, 14.0], [-22, 5.6, -5], [-22, 5.6, -5], 50, 0.42, { flou: 0, bloom: 0.5 })),
  // ================================================================ S3 — Personne n'entend
  P("s3p1", "Les portiques, le bip", 2, 0, (c) => L(c, [15.5, 2.3, 6.2], [15.0, 2.2, 5.8], [6.0, 1.6, 1.4], [7.6, 1.6, 1.4], 46, 0.45)),
  P("s3p2", "Le couloir vitré, le tapis roulant, les avions", 2, 4, (c) => suit(c, "leo", [6.8, 1.9, 3.7], [6.4, 1.9, 3.7], [-0.5, 1.5, -1.6], 46, 0.46)),
  P("s3p3", "Terminal 2 : personne ne lève la tête", 2, 9, (c) => L(c, [52.6, 5.2, 13.6], [53.6, 5.0, 13.4], [64, 1.0, -3], [65, 1.0, -3], 48, 0.48)),
  P("s3p4", "Sauf moi : Léo, le seul à regarder le plafond", 2, 17, (c) => suit(c, "leo", [7.4, 1.25, 5.0], [6.6, 1.2, 4.8], [0, 1.7, 0], 46, 0.43)),
  // ================================================================ S4 — La voix
  P("s4p1", "Le troisième appel : il s'arrête net", 3, 0, (c) => L(c, [57.5, 3.0, 9.0], [58.2, 3.0, 8.8], [71, 2.6, 1.5], [71, 2.6, 1.5], 48, 0.46)),
  P("s4p2", "GROS : il reconnaît la voix", 3, 6, (c) => {
    const p = pa(c, "leo");
    const k = lisse(c.p);
    return S(c, viser([p[0] + mel(2.9, 2.6, k), 2.45, p[2] + 0.55], [p[0], 2.45, p[2]], 40, 0.42, 0.4), { ouverture: 0.0005 });
  }),
  P("s4p3", "La cabine des annonces, vide, lampe éteinte", 3, 11, (c) => L(c, [95.0, 2.2, -2.4], [95.6, 2.2, -2.2], [108.5, 7.6, 4.6], [108.5, 7.6, 4.6], 44, 0.42)),
  P("s4p4", "Quand j'étais petit : Léo regarde la cabine", 3, 16, (c) => L(c, [62.2, 1.6, 7.6], [62.6, 1.6, 7.4], [84, 4.2, 3.6], [84, 4.2, 3.6], 46, 0.45)),
  // ================================================================ S5 — Le souvenir
  P("s5p1", "Souvenir : l'enfant seul entre les sièges", 4, 0, (c) => L(c, [65.2, 1.25, -6.4], [64.6, 1.2, -6.4], [57.0, 1.1, -6.5], [58.0, 1.1, -6.5], 46, 0.5)),
  P("s5p2", "Souvenir : de dos, l'homme au manteau bleu et l'enfant", 4, 13, (c) => cadre(c)),
  P("s5p3", "Je n'ai jamais vu son visage", 4, 22, (c) => L(c, [61.5, 4.6, 10.5], [62.0, 4.4, 10.2], [84, 2.0, 3.5], [86, 2.0, 3.5], 46, 0.48)),
  // ================================================================ S6 — Je réponds
  P("s6p1", "Léo face au haut-parleur", 5, 0, (c) => L(c, [84.0, 2.0, 0.2], [83.4, 2.0, 0.4], [75.6, 3.0, 6.2], [75.6, 3.0, 6.2], 46, 0.44)),
  P("s6p2", "« Oui, c'est moi »", 5, 9, (c) => L(c, [80.6, 1.15, 7.6], [80.2, 1.15, 7.4], [75.4, 2.5, 4.6], [75.4, 2.5, 4.6], 44, 0.42)),
  P("s6p3", "Les lumières s'éteignent rangée par rangée", 5, 14, (c) => L(c, [61.0, 6.0, 12.0], [61.4, 6.1, 11.8], [92, 5.0, -1], [92, 5.2, -1], 50, 0.46)),
  // ================================================================ S7 — Porte sept
  P("s7p1", "Porte 7 dans le noir", 6, 0, (c) => L(c, [76.8, 3.4, 7.0], [77.0, 3.4, 6.4], [80.5, 3.8, -14], [80.5, 3.8, -14], 48, 0.46)),
  P("s7p2", "L'écran à palettes : 13/12/2002", 6, 3, (c) => L(c, [79.4, 2.3, 1.8], [79.5, 2.3, 1.0], [PORTE7.ecran[0], PORTE7.ecran[1] - 0.9, PORTE7.ecran[2]], [PORTE7.ecran[0], PORTE7.ecran[1] - 0.9, PORTE7.ecran[2]], 38, 0.4, { flou: 0 })),
  P("s7p3", "Sous les sièges, un petit garçon pleure", 6, 12, (c) => L(c, [82.4, 0.95, -6.3], [82.9, 0.9, -6.35], [88.3, 0.75, -6.5], [88.3, 0.75, -6.5], 46, 0.5)),
  P("s7p4", "GROS : l'avion rouge dans sa main", 6, 19, (c) => L(c, [86.7, 0.95, -6.15], [86.85, 0.92, -6.2], [87.95, 0.7, -6.5], [87.95, 0.7, -6.5], 40, 0.42, { ouverture: 0.0007 })),
  P("s7p5", "GROS : le même avion, au sac de Léo", 6, 26, (c) => suit(c, "leo", [-2.4, 2.3, -1.4], [-2.2, 2.3, -1.3], [0.3, 1.9, 0.2], 42, 0.42, { ouverture: 0.0006 })),
  // ================================================================ S8 — Le manteau
  P("s8p1", "Le manteau bleu", 7, 0, (c) => L(c, [90.4, 3.1, -2.4], [90.1, 3.0, -2.7], [85.9, 1.3, -6.5], [85.9, 1.3, -6.5], 46, 0.46)),
  P("s8p2", "Il prend sa petite main", 7, 10, (c) => L(c, [93.8, 1.4, -6.7], [93.4, 1.35, -6.7], [86.6, 1.0, -6.5], [86.6, 1.0, -6.5], 44, 0.48)),
  P("s8p3", "Le même cadre : l'homme au manteau bleu, c'est lui", 7, 15, (c) => cadre(c)),
  P("s8p4", "Sous la cabine : la jeune femme derrière la vitre", 7, 24, (c) => L(c, [91.6, 1.4, -3.0], [92.0, 1.4, -2.8], [104.5, 5.4, 5.0], [104.5, 5.4, 5.0], 48, 0.44)),
  P("s8p5", "Elle se lève en pleurant, et descend en courant", 7, 31, (c) => L(c, [100.8, 7.4, 1.2], [100.4, 7.3, 1.6], [107.2, 6.9, 6.8], [105.4, 6.6, 8.6], 46, 0.45)),
  // ================================================================ S9 — Le message
  P("s9p1", "Il se retourne : l'enfant a disparu", 8, 0, (c) => L(c, [92.8, 1.7, 1.2], [93.2, 1.7, 1.4], [100.4, 1.5, 4.6], [100.4, 1.5, 4.6], 46, 0.45)),
  P("s9p2", "Les lumières reviennent, les voyageurs aussi", 8, 7, (c) => L(c, [110.5, 4.2, 13.2], [110.2, 4.2, 13.0], [72, 3.2, -2], [72, 3.2, -2], 50, 0.46)),
  P("s9p3", "Le téléphone vibre", 8, 11, (c) => suit(c, "leo", [-5.2, 1.8, -2.4], [-4.8, 1.8, -2.2], [0, 1.6, 0], 44, 0.43)),
  P("s9p4", "GROS : le message de Maman", 8, 13, (c) => {
    const e = E(A_(c));
    const p = pa(c, "leo");
    const st = S(c, viser([p[0] - 1.2, 2.5, p[2] - 0.6], [p[0] - 3.2, 1.6, p[2] - 1.6], 40, 0.5, 0.5), { flou: 0, bloom: 0.3 });
    return { ...st, tel: Math.min(1, Math.max(0, (c.T - e.maman9 + 0.1) / 0.5)) };
  }),
  // ================================================================ S10 — Pour l'enfant
  P("s10p1", "Léo de dos devant la baie, un avion roule", 9, 0, (c) => L(c, [82.0, 2.3, -4.6], [82.3, 2.3, -5.2], [86, 3.0, -40], [87, 3.0, -40], 46, 0.45)),
  P("s10p2", "Le petit avion rouge se balance au sac", 9, 8, (c) => L(c, [82.6, 2.2, -9.8], [82.8, 2.2, -10.1], [84.6, 1.9, -15.6], [84.6, 1.9, -15.6], 44, 0.44)),
  P("s10p3", "Plan final : l'avion décolle dans la nuit", 9, 15, (c) => L(c, [78.0, 5.4, 8.5], [78.4, 5.6, 9.2], [88, 4.4, -30], [88, 4.8, -30], 48, 0.48)),
];
