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
  present: { chaud: -0.05, sat: 1.04, contraste: 1.1, bloom: 0.3, seuil: 1.6, vignette: 0.3, ao: 1.0, grain: 0.015, ombres: [0.9, 0.97, 1.1], lumieres: [1.0, 1.0, 1.02] },
  passe: { chaud: 0.34, sat: 0.86, contraste: 1.02, bloom: 0.5, seuil: 1.1, vignette: 0.55, ao: 0.9, grain: 0.05, ombres: [1.05, 0.98, 0.88], lumieres: [1.08, 0.99, 0.86] },
  noir: { chaud: -0.14, sat: 1.0, contraste: 1.12, bloom: 0.45, seuil: 1.3, vignette: 0.42, ao: 1.0, expo: 1.22, grain: 0.022, ombres: [0.86, 0.95, 1.15] },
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

/** Cadre « en pied » : caméra en `pos` (fixe ou glissant de a à b), les PIEDS du sujet posés à y = `pieds` de l'écran (≤ 0,65 : au-dessus des sous-titres). */
function pied(c: CtxGen, a: V3, b: V3, sol: V3, fov: number, pieds = 0.62, sx = 0.5, cine: ReglageCine = {}): EtatA {
  const pos = mel3(a, b, lisse(c.p));
  return S(c, viser(pos, sol, fov, sx, pieds), { focus: dist(pos, [sol[0], sol[1] + 1.6, sol[2]]), ...cine });
}
/** Caméra qui accompagne un acteur (décalage monde), ses pieds à y = `pieds`. */
function suitPied(c: CtxGen, id: string, off0: V3, off1: V3, fov: number, pieds = 0.62, sx = 0.5, cine: ReglageCine = {}): EtatA {
  const p = pa(c, id);
  return pied(c, add(p, off0), add(p, off1), p, fov, pieds, sx, cine);
}
const sol = (c: CtxGen, id: string) => pa(c, id);

/** LE cadre répété (S5 et S8) : de dos, dans l'allée du terminal 2, vers la cabine des annonces (pieds à 0,64 au début du plan). */
const CADRE = { pos: [61.0, 2.4, 4.75] as V3, cible: [90, -0.55, 4.75] as V3, fov: 44 };
const cadre = (c: CtxGen) => S(c, viser(CADRE.pos, CADRE.cible, CADRE.fov, 0.5, 0.5), { focus: 12.5, ouverture: 0.00025 });

export const PLANS_AEROPORT = [
  // ================================================================ S1 — La règle
  P("s1p1", "Le hall de nuit, la règle au-dessus de Léo", 0, 0, (c) => L(c, [-19.2, 1.1, 15.2], [-19.6, 1.15, 14.4], [-21.2, 4.2, -1], [-21.4, 4.1, -1.5], 48, 0.31, { flou: 0, bloom: 0.25 })),
  P("s1p2", "Jamais : Léo de dos, manteau bleu, valise, porte-clés", 0, 13, (c) => suitPied(c, "leo", [9.6, 1.6, 3.6], [9.2, 1.6, 3.2], 44, 0.62, 0.45)),
  // ================================================================ S2 — L'annonce
  P("s2p1", "Le hall, les baies, l'avion qui décolle", 1, 0, (c) => pied(c, [-5.5, 6.6, 9.8], [-6.3, 6.5, 9.2], sol(c, "leo"), 48, 0.64, 0.38)),
  P("s2p2", "Au comptoir : le billet, l'écran « ***** »", 1, 11, (c) => pied(c, [-18.4, 3.1, 3.4], [-18.6, 3.0, 2.9], sol(c, "leo"), 40, 0.63, 0.38, { flou: 0 })),
  P("s2p3", "Les haut-parleurs grésillent, Léo lève la tête", 1, 18, (c) => pied(c, [-36.5, 1.4, 5.6], [-36.3, 1.4, 5.0], sol(c, "leo"), 56, 0.64, 0.66)),
  P("s2p4", "Tous les écrans : PASSAGER LÉO — PORTE 7", 1, 23, (c) => pied(c, [-21.4, 4.4, 14.8], [-21.6, 4.4, 14.4], sol(c, "leo"), 56, 0.64, 0.5, { flou: 0, bloom: 0.2, seuil: 2.2 })),
  // ================================================================ S3 — Personne n'entend
  P("s3p1", "Les portiques, le bip", 2, 0, (c) => pied(c, [12.9, 2.4, -4.8], [12.7, 2.4, -4.6], sol(c, "leo"), 46, 0.62, 0.45)),
  P("s3p2", "Le couloir vitré, le tapis roulant, les avions", 2, 4, (c) => suitPied(c, "leo", [6.5, 2.0, -3.3], [6.0, 2.0, -3.3], 46, 0.62, 0.5)),
  P("s3p3", "Terminal 2 : personne ne lève la tête", 2, 9, (c) => pied(c, [52.6, 5.2, 13.6], [53.6, 5.0, 13.4], sol(c, "leo"), 48, 0.62, 0.45)),
  P("s3p4", "Sauf moi : Léo, le seul à regarder le plafond", 2, 17, (c) => suitPied(c, "leo", [9.8, 1.5, 6.6], [9.2, 1.5, 6.2], 44, 0.62, 0.5)),
  // ================================================================ S4 — La voix
  P("s4p1", "Le troisième appel : il s'arrête net", 3, 0, (c) => pied(c, [57.5, 3.0, 9.0], [58.2, 3.0, 8.8], sol(c, "leo"), 48, 0.62, 0.55)),
  P("s4p2", "GROS : il reconnaît la voix", 3, 6, (c) => {
    const p = pa(c, "leo");
    const k = lisse(c.p);
    return S(c, viser([p[0] + mel(2.9, 2.6, k), 2.45, p[2] + 0.55], [p[0], 2.45, p[2]], 40, 0.42, 0.4), { ouverture: 0.0005 });
  }),
  P("s4p3", "La cabine des annonces, vide, lampe éteinte", 3, 11, (c) => L(c, [93.0, 2.0, -3.4], [93.6, 2.0, -3.2], [108.5, 7.6, 4.6], [108.5, 7.6, 4.6], 46, 0.38)),
  P("s4p4", "Quand j'étais petit : Léo regarde la cabine", 3, 16, (c) => pied(c, [60.4, 1.8, 3.3], [60.8, 1.8, 3.3], sol(c, "leo"), 46, 0.64, 0.5)),
  // ================================================================ S5 — Le souvenir
  P("s5p1", "Souvenir : l'enfant seul entre les sièges", 4, 0, (c) => pied(c, [66.4, 1.3, -6.4], [65.6, 1.25, -6.4], sol(c, "enfant"), 46, 0.62, 0.5)),
  P("s5p2", "Souvenir : de dos, l'homme au manteau bleu et l'enfant", 4, 13, (c) => cadre(c)),
  P("s5p3", "Je n'ai jamais vu son visage", 4, 22, (c) => pied(c, [61.0, 4.6, 10.8], [61.6, 4.4, 10.5], sol(c, "homme"), 46, 0.62, 0.42)),
  // ================================================================ S6 — Je réponds
  P("s6p1", "Léo face au haut-parleur", 5, 0, (c) => pied(c, [79.8, 1.8, -5.6], [79.4, 1.8, -5.2], sol(c, "leo"), 48, 0.62, 0.62)),
  P("s6p2", "« Oui, c'est moi »", 5, 9, (c) => pied(c, [81.0, 1.4, 10.0], [80.6, 1.4, 9.8], sol(c, "leo"), 44, 0.64, 0.42)),
  P("s6p3", "Les lumières s'éteignent rangée par rangée", 5, 14, (c) => pied(c, [61.0, 2.6, 12.0], [61.4, 2.7, 11.8], sol(c, "leo"), 50, 0.64, 0.3)),
  // ================================================================ S7 — Porte sept
  P("s7p1", "Porte 7 dans le noir", 6, 0, (c) => pied(c, [78.2, 3.0, 8.8], [78.4, 3.0, 8.3], sol(c, "leo"), 46, 0.64, 0.45)),
  P("s7p2", "L'écran à palettes : 13/12/2002", 6, 3, (c) => pied(c, [79.4, 2.3, 4.5], [79.5, 2.3, 4.0], [79.0, 0, -10.2], 34, 0.66, 0.42, { flou: 0 })),
  P("s7p3", "Sous les sièges, un petit garçon pleure", 6, 12, (c) => L(c, [82.4, 0.95, -6.3], [82.9, 0.9, -6.35], [88.3, 0.75, -6.5], [88.3, 0.75, -6.5], 46, 0.5)),
  P("s7p4", "GROS : le garçon, l'avion rouge dans la main", 6, 19, (c) => L(c, [85.6, 1.1, -6.3], [85.75, 1.08, -6.32], [88.1, 0.9, -6.75], [88.1, 0.9, -6.75], 44, 0.46, { ouverture: 0.0007 })),
  P("s7p5", "GROS : le même avion, au sac de Léo", 6, 26, (c) => L(c, [83.5, 1.9, -5.6], [83.6, 1.88, -5.65], [85.25, 1.25, -6.2], [85.25, 1.25, -6.2], 40, 0.45, { ouverture: 0.0008 })),
  // ================================================================ S8 — Le manteau
  P("s8p1", "Le manteau bleu", 7, 0, (c) => pied(c, [91.4, 3.3, -1.6], [91.1, 3.2, -1.9], sol(c, "leo"), 44, 0.64, 0.5)),
  P("s8p2", "Il prend sa petite main", 7, 10, (c) => L(c, [93.0, 3.5, -6.7], [92.7, 3.45, -6.7], [86.8, 0.9, -6.5], [86.8, 0.9, -6.5], 44, 0.48)),
  P("s8p3", "Le même cadre : l'homme au manteau bleu, c'est lui", 7, 15, (c) => cadre(c)),
  P("s8p4", "Sous la cabine : la jeune femme derrière la vitre", 7, 24, (c) => pied(c, [85.0, 2.2, -3.5], [85.4, 2.2, -3.2], sol(c, "leo"), 56, 0.64, 0.62)),
  P("s8p5", "Elle se lève en pleurant, et descend en courant", 7, 31, (c) => pied(c, [82.0, 5.0, 1.0], [83.0, 5.0, 1.2], sol(c, "leo"), 46, 0.64, 0.42)),
  // ================================================================ S9 — Le message
  P("s9p1", "Il se retourne : l'enfant a disparu", 8, 0, (c) => pied(c, [92.6, 1.7, 1.1], [93.0, 1.7, 1.3], sol(c, "leo"), 46, 0.64, 0.42)),
  P("s9p2", "Les lumières reviennent, les voyageurs aussi", 8, 7, (c) => pied(c, [105.2, 1.4, 12.5], [105.0, 1.4, 12.3], sol(c, "leo"), 56, 0.66, 0.7)),
  P("s9p3", "Le téléphone vibre", 8, 11, (c) => suitPied(c, "leo", [-8.2, 1.7, -3.6], [-7.6, 1.7, -3.3], 44, 0.62, 0.5)),
  P("s9p4", "GROS : le message de Maman", 8, 13, (c) => {
    const e = E(A_(c));
    const p = pa(c, "leo");
    const st = S(c, viser([p[0] - 1.2, 2.5, p[2] - 0.6], [p[0] - 3.2, 1.6, p[2] - 1.6], 40, 0.5, 0.5), { flou: 0, bloom: 0.3 });
    return { ...st, tel: Math.min(1, Math.max(0, (c.T - e.maman9 + 0.1) / 0.5)) };
  }),
  // ================================================================ S10 — Pour l'enfant
  P("s10p1", "Léo de dos devant la baie, la piste dans la nuit", 9, 0, (c) => pied(c, [82.0, 2.3, -4.2], [82.3, 2.3, -4.8], sol(c, "leo"), 46, 0.62, 0.45)),
  P("s10p2", "Le petit avion rouge se balance au sac", 9, 8, (c) => pied(c, [82.4, 2.0, -8.4], [82.6, 2.0, -8.8], sol(c, "leo"), 44, 0.64, 0.45)),
  P("s10p3", "Plan final : l'avion décolle dans la nuit", 9, 15, (c) => pied(c, [78.0, 3.0, 8.5], [78.4, 3.2, 9.2], sol(c, "leo"), 46, 0.64, mel(0.45, 0.3, lisse(c.p)))),
];
