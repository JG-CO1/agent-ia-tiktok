/** « Cabine » — 32 plans, coupes sur les mots, un plan sur trois en gros plan. Cadres 1080×1920 : rien d'important entre 62 % et 78 % (sous-titres). */
import type { EtatA } from "../atelier/Scene";
import type { Donnees } from "../atelier/temps";
import { P, lisse, mel, mel3, secousse, viser, type V3 } from "../cam";
import { pt } from "../fleurs/poses";
import type { PlanGen } from "../../types";
import type { ReglageCine } from "../../cinema";
import { PARENTS, marcheAnniv, nFlash, nSyl, tenueVisage } from "./acteurs";
import { CAM0, CAM4, FENTE0, FENTE4, photoFente } from "./effets";
import { E, ecart, flash, photoY } from "./histoire";

const D = (c: { data: unknown }) => c.data as Donnees;
type Et = Partial<ReglageCine>;
// Étalonnages : froid et blanc quand il a peur, doré quand ils sont ensemble, clair dans la gare
const BLANC: Et = { chaud: 0.01, sat: 1.12, contraste: 1.05, bloom: 0.1, seuil: 1.7, vignette: 0.3, expo: 1.1, ombres: [0.96, 0.96, 1.1] };
const PEUR: Et = { chaud: -0.04, sat: 1.06, contraste: 1.09, bloom: 0.1, seuil: 1.7, vignette: 0.44, expo: 1.08, lumieres: [0.98, 1, 1.04], ombres: [0.88, 0.94, 1.18] };
const DORE: Et = { chaud: 0.06, sat: 1.12, contraste: 1.04, bloom: 0.13, seuil: 1.6, vignette: 0.28, expo: 1.12, lumieres: [1.04, 1, 0.94], ombres: [1.0, 0.96, 1.04] };
const GARE: Et = { chaud: 0.02, sat: 1.12, contraste: 1.05, bloom: 0.1, seuil: 1.7, vignette: 0.28, expo: 1.04, ombres: [0.96, 0.98, 1.06] };
const JOUET: Et = { chaud: 0.03, sat: 1.12, contraste: 1.03, bloom: 0.08, seuil: 1.8, vignette: 0.24, expo: 1.04 };
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** Plan : caméra en `pos`, sujet net en `s`, placé à (sx, sy) de l'écran ; `gros` = arrière-plan très flou. */
const v = (pos: V3, s: V3, fov: number, et: Et, o: { sx?: number; sy?: number; gros?: boolean; flou?: number; texte?: number; focus?: number } = {}): EtatA => ({
  cam: viser(pos, s, fov, o.sx ?? 0.5, o.sy ?? 0.42), texte: o.texte ?? 0,
  cine: { focus: o.focus ?? dist(pos, s), ouverture: o.gros ? 0.0009 : 0.0004, flou: o.flou ?? (o.gros ? 0.0095 : 0.0042), ...et },
});
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const vif = (k: number) => 1 - (1 - k) ** 2.4;
/** Éclat du flash : l'exposition monte une image. */
const ecl = (e: Et, f: number): Et => ({ ...e, expo: (e.expo ?? 1.1) * (1 + 0.35 * f) });
const VISAGE: V3 = [0, 1.92, 0.32];
/** Direction de la face imprimée de la bande dans la fente (vers la caméra de l'image 0). */
const devantPhoto = (i: number, x: number, q: number, f = FENTE0): [V3, V3] => { const s = photoFente(i, x, f); return [[s[0] + Math.sin(f.ry) * q, s[1] + 0.02, s[2] + Math.cos(f.ry) * q], s]; };

export const PLANS_CABINE: PlanGen[] = [
  // 0 — l'impossible est déjà là : deux garçons sur la photo, un seul sur le tabouret
  P("fente", "Deux sur la photo, un seul sur le tabouret", 0, 0, (c) => { const k = vif(c.p); return { cam: { ...CAM0, pos: plus(CAM0.pos as V3, [0.05 * (1 - k), 0.02 * (1 - k), 0.42 * (1 - k)]) }, texte: c.T < 1.32 ? 1 : 1 - lisse((c.T - 1.32) / 0.18), cine: { focus: 2.4, ouverture: 0.0002, flou: 0.0012, ...BLANC } } as EtatA; }),
  // 1 — très gros plan sur la photo : de Léo à l'autre
  P("deux", "Sur la photo, on est deux", 0, 5, (c) => { const k = lisse((c.p - 0.25) / 0.6), [p, s] = devantPhoto(1, mel(-0.03, 0.01, k), mel(0.84, 0.76, k)); return v(p, s, 40, BLANC, { sy: 0.4, flou: 0.004 }); }),
  // 2 — Léo nous montre la bande, puis on plonge dedans
  P("jure", "J'te jure", 1, 0, (c) => {
    const e = E(D(c)), q = tenueVisage(c.T, 1, "deux"), x0 = e.approche + 0.5;
    if (c.T < x0) return v([mel(0.5, 0.32, lisse(c.T < e.montre ? 0 : (c.T - e.montre) / 1.2)), 1.9, mel(4.75, 4.15, lisse(c.t / 2.4))], [0.1, 1.42, 0.3], 49, PEUR, { sy: 0.47, flou: 0.003 });
    // « y'a mon frère » : coupe sur la photo
    const k = lisse((c.T - x0) / 0.95), ph = pt(q.M, [mel(-0.02, 0.05, k), photoY(1), 0]), n = pt(q.M, [mel(-0.02, 0.05, k), photoY(1), 1]), l = mel(0.98, 0.8, k);
    return v([ph[0] + (n[0] - ph[0]) * l, ph[1] + 0.02, ph[2] + (n[2] - ph[2]) * l], ph, 45, BLANC, { sy: 0.4, flou: 0.006 });
  }),
  // 3 — mon jumeau : des baskets identiques aux visages identiques
  P("enzo", "Mon jumeau, Enzo", 1, 11, (c) => { const k = lisse((c.p - 0.1) / 0.6); return v([mel(-9.75, -10.3, k), mel(0.75, 1.75, k), mel(0.45, 0, k)], [-4.55, mel(1.25, 1.4, k), 0], 53, { ...GARE, ...DORE, expo: 1.06 }, { sy: mel(0.47, 0.52, k), flou: 0.004 }); }),
  // 4 — huit cents bornes
  P("bornes", "Huit cents bornes", 2, 0, (c) => v([mel(-0.36, -0.42, lisse(c.p)), 1.98, mel(3.5, 3.2, lisse(c.p))], [-0.7, 1.92, 0.4], 50, JOUET, { sx: 0.27, sy: 0.43, flou: 0.0014, focus: 4.6 })),
  // 5 — la maison se fend comme un gâteau
  P("separes", "La maison se fend en deux", 2, 8, (c) => v(plus([mel(0.4, 0, lisse(c.p)), mel(1.7, 1.9, lisse(c.p)), mel(7.2, 8.3, lisse(c.p))], secousse(c.T, 0.05 * Math.exp(-Math.max(0, c.T - E(D(c)).fend) * 5) * (c.T > E(D(c)).fend ? 1 : 0))), [0, 1.75, -0.2], 47, JOUET, { sy: 0.47, flou: 0.0016 })),
  // 6 — papa part avec le canapé et Enzo
  P("canape", "Papa a pris le canapé, et mon frère", 2, 14, (c) => { const g = ecart(D(c), c.T).g, x = -0.62 - mel(g, ecart(D(c), E(D(c)).lache).g, 0.25); return v([x + 0.75, 2.0, mel(5.0, 4.7, lisse(c.p))], [-0.62 - g + 0.1 * (c.p), 1.9, 0.3], 48, JOUET, { sx: mel(0.62, 0.5, lisse(c.p)), sy: 0.41, flou: 0.0025 }); }),
  // 7 — maman garde la télé, et moi
  P("tele", "Maman a gardé la télé, et moi", 2, 21, (c) => { const e = E(D(c)), g = ecart(D(c), c.T).d, k = lisse((c.T - e.loin) / 0.6); return v([0.66 + g - mel(0.7, 0.25, k), 1.98, mel(5.0, 3.25, k)], [0.66 + g, 1.9, 0.35], 48, JOUET, { sx: mel(0.36, 0.45, k), sy: 0.41, flou: mel(0.0025, 0.005, k) }); }),
  // 8 — c'est notre anniv' : les baskets, puis lui, tout seul
  P("anniv", "Notre anniversaire, tout seul", 3, 0, (c) => { const p = marcheAnniv(D(c), c.T).p, k = lisse((c.p - 0.32) / 0.36); return v([p[0] + mel(2.3, 2.7, k), mel(0.55, 1.85, k), mel(0.8, 0.55, k)], [p[0] + 0.15, mel(0.16, 1.74, k), p[2]], 48, GARE, { sy: mel(0.52, 0.42, k), flou: 0.0055 }); }),
  // 9 — avant : quatre baskets sous le petit rideau
  P("avant", "Avant, on faisait la photo ici", 3, 5, (c) => { const k = lisse((c.p - 0.12) / 0.6); return v([mel(-11.6, -5.0, k), mel(1.8, 0.95, k), mel(0.4, 0.3, k)], [-1.3, mel(2.3, 0.42, k), 0], mel(58, 46, k), { ...GARE, ...DORE, expo: 1.04 }, { sy: mel(0.36, 0.55, k), flou: 0.004 }); }),
  // 10 — une fesse chacun
  P("fesse", "À deux sur le tabouret", 3, 15, (c) => v([mel(0.35, 0.1, lisse(c.p)), 1.25, mel(-4.25, -3.85, lisse(c.p))], [0, 1.2, -0.1], 46, DORE, { sy: 0.44, flou: 0.003 })),
  // 11 — de face : ils éclatent de rire
  P("chacun", "Une fesse chacun", 3, 19, (c) => v(plus([0.05, 1.98, mel(3.95, 3.6, lisse(c.p))], secousse(c.T, 0.008)), [0, 1.86, 0.3], 46, ecl(DORE, flash(D(c), c.T)), { sy: 0.4, flou: 0.004 })),
  // 12 — la pièce de deux euros
  P("euros", "Deux euros dans la fente", 4, 0, (c) => v([mel(0.06, 0.0, lisse(c.p)), 1.92, mel(2.75, 2.5, lisse(c.p))], [0, 1.9, 0.3], 45, BLANC, { sx: 0.64, sy: 0.35, flou: 0.003, focus: mel(2.05, 1.95, lisse(c.p)) })),
  // 13 — flash ; et là, sur la photo…
  P("flash1", "Flash. Et là, sur la photo…", 4, 3, (c) => { const e = E(D(c)), k = lisse((c.T - e.prend) / 1.1); return v([mel(-0.12, 0.26, k), 1.98, mel(3.0, 3.1, k)], [mel(0, 0.3, k), mel(1.9, 1.95, k), 0.4], 45, ecl(BLANC, flash(D(c), c.T)), { sx: mel(0.42, 0.5, k), sy: 0.4, flou: 0.003 }); }),
  // 14 — très gros plan : il m'fait coucou
  P("coucou", "Il me fait coucou", 4, 12, (c) => { const q = tenueVisage(c.T, 1, "coucou"), k = lisse(c.p * 1.3), s = pt(q.M, [mel(0, 0.045, k), mel(photoY(1) + 0.05, photoY(1) - 0.0, k), 0]), n = pt(q.M, [mel(0, 0.045, k), photoY(1), 0.8]), l = mel(0.95, 0.78, k); return v([s[0] + (n[0] - s[0]) * l, s[1] + 0.01, s[2] + (n[2] - s[2]) * l], s, 44, BLANC, { sy: 0.4, flou: 0.003 }); }),
  // 15 — la dernière pièce
  P("piece", "La dernière pièce", 5, 0, (c) => { const e = E(D(c)), k = lisse((c.T - e.derniere) / 0.8); return v([mel(0.2, 0.06, lisse(c.p)), mel(2.25, 2.06, k), mel(2.35, 2.05, lisse(c.p))], [-0.02, mel(1.6, 1.68, k), 0.55], 45, PEUR, { sy: 0.42, flou: 0.0032, focus: mel(1.55, 1.75, k) }); }),
  // 16 — quatre coupes sèches, une par mot
  P("flashs", "Flash. Flash. Flash. Flash.", 5, 6, (c) => {
    const n = nFlash(D(c), c.T), f = flash(D(c), c.T), t0 = E(D(c)).quatre[n] - 0.34, q = 0.12 * lisse((c.T - t0) / 0.7);
    const K: Array<[V3, V3, number, number]> = [[[0.05, 1.95, 2.9 - q], VISAGE, 44, 0.44], [[-0.95, 1.72, 2.05 - q], VISAGE, 46, 0.6], [[0.75, 2.62, 2.3 - q], [0.04, 1.92, 0.25], 46, 0.42], [[-0.05, 1.93, 1.95 - q], VISAGE, 45, 0.4]];
    const [p, s, fov, sx] = K[n]; return v(plus(p, secousse(c.T, 0.014 * f)), s, fov, ecl(PEUR, f), { sx, sy: 0.41, flou: 0.0024 });
  }),
  // 17 — la bande descend ; il la lit
  P("bande", "Sur chaque photo, il tient une feuille", 6, 0, (c) => { const e = E(D(c)); if (c.T < e.attrape) return { cam: { ...CAM0, pos: plus(CAM0.pos as V3, [0, 0, 0.22 * (1 - lisse(c.t / 1.3))]) }, texte: 0, cine: { focus: 3.4, ouverture: 0.0004, flou: 0.0022, ...PEUR } } as EtatA; const k = lisse((c.T - e.attrape) / 1.9); return v([mel(-0.35, 0.05, k), 1.95, mel(4.7, 4.15, k)], [0, 1.45, 0.3], 49, PEUR, { sy: 0.47, flou: 0.003 }); }),
  // 18 — RE. TOUR. NE. TOI. : une photo par syllabe
  P("syllabes", "RE. TOUR. NE. TOI.", 6, 11, (c) => {
    const n = nSyl(D(c), c.T), q = 0.05 * Math.min(1, (c.T - E(D(c)).syl[n]) / 0.6);
    const K: Array<[V3, V3, number]> = [[[0.05, 1.85, 5.0 - q], [0.02, 1.4, -0.3], 52], [[0.08, 1.85, 4.9 - q], [0.06, 1.4, -0.3], 52], [[0.15, 1.85, 4.85 - q], [0.05, 1.4, -0.3], 51], [[0.22, 1.8, 4.75 - q], [0.03, 1.4, -0.3], 51]];
    const [p, s, fov] = K[n]; return v(p, s, fov, { ...BLANC, vignette: 0.12, expo: 1.16 }, { sy: 0.47, flou: 0.0018 });
  }),
  // 19 — « Retourne-toi ? »
  P("retourne", "Retourne-toi ?", 7, 0, (c) => v([mel(0.24, 0.3, lisse(c.p)), 1.98, mel(3.2, 2.95, lisse(c.p))], [0.3, 1.95, 0.45], 45, PEUR, { sy: 0.4, flou: 0.003 })),
  // 20 — vu de la cachette : il se retourne
  P("rideau", "Derrière moi, il n'y a qu'un rideau", 8, 0, (c) => v([mel(0.35, 0.1, lisse(c.p)), 1.85, mel(-4.9, -4.45, lisse(c.p))], [0.02, 1.42, -0.2], 49, PEUR, { sy: 0.47, flou: 0.003 })),
  // 21 — le long du rideau, jusqu'au sol : ses chaussures, puis les miennes
  P("sous", "Deux chaussures, les mêmes que les miennes", 8, 5, (c) => {
    const e = E(D(c)), a = lisse((c.T - e.sous - 0.25) / (e.chaussures - e.sous + 0.1)), x0 = e.miennes - 0.12;
    if (c.T < x0) return v(mel3([4.7, 1.95, 2.55], [3.0, 0.95, 1.5], a), mel3([0.24, 1.3, -0.62], [0.5, 0.42, -1.05], a), mel(50, 44, a), PEUR, { sy: mel(0.47, 0.45, a), flou: 0.0026 });
    // « les mêmes que les miennes » : coupe sur les deux paires
    const b = lisse((c.T - x0) / 1.2); return v([mel(2.5, 2.2, b), 1.05, mel(-0.35, -0.45, b)], [0.25, -0.1, -0.9], 60, PEUR, { sy: 0.45, flou: 0.0026 });
  }),
  // 22 — « Pousse-toi. »
  P("pousse", "Pousse-toi", 9, 0, (c) => { const e = E(D(c)); if (c.T < e.fesse) return v([0.24, 1.9, mel(1.1, 0.98, vif(Math.min(1, c.t / 0.8)))], [0.3, 1.84, -0.5], 50, { ...BLANC, expo: 1.14 }, { sy: 0.4, flou: 0.0035 }); const k = lisse((c.T - e.calin) / 0.4); return v([mel(-0.05, 0.02, k), 1.98, mel(3.85, 3.4, k)], [0.02, 1.88, 0.25], 46, k > 0 ? DORE : BLANC, { sy: 0.4, flou: 0.004 }); }),
  // 23 — la cabine s'emballe
  P("depuis", "La cabine s'emballe", 10, 0, (c) => v(plus([0.03, 1.9, mel(4.0, 4.5, lisse(c.p))], secousse(c.T, 0.05)), [0, 1.86, 0.2], 52, ecl(DORE, flash(D(c), c.T) * 0.6), { sy: 0.41, flou: 0.0018 })),
  // 24 — des centaines de bandes s'envolent dans la gare
  P("fou", "Le tourbillon de photos dans la gare", 10, 4, (c) => v(plus([mel(-12.7, -13.4, lisse(c.p)), mel(1.5, 1.8, lisse(c.p)), mel(0.7, 0.4, lisse(c.p))], secousse(c.T, 0.03)), [-2.0, mel(2.5, 3.0, lisse(c.p)), 0], 60, { ...GARE, expo: 1.06, bloom: 0.14 }, { sy: 0.5, flou: 0.0012, focus: 7 })),
  // 25 — caché derrière : la cabine en coupe
  P("cache", "Caché derrière", 10, 8, (c) => v([mel(5.7, 5.3, lisse(c.p)), 2.35, mel(3.95, 3.65, lisse(c.p))], [0.18, 1.5, -0.6], 46, ecl(DORE, flash(D(c), c.T)), { sy: 0.45, flou: 0.002 })),
  // 26 — huit cents bornes de train
  P("train", "Huit cents bornes de train", 10, 10, (c) => v([mel(2.35, 2.2, lisse(c.p)), mel(2.05, 1.95, lisse(c.p)), mel(1.35, 1.2, lisse(c.p))], [0.36, 1.62, -0.05], 43, { ...DORE, expo: 1.04 }, { sy: 0.38, flou: 0.003 })),
  // 27 — un bout de tabouret
  P("tabouret", "Un bout de tabouret", 10, 15, (c) => v([mel(0.35, 0.1, lisse(c.p)), mel(1.6, 1.85, lisse(c.p)), mel(3.9, 3.55, lisse(c.p))], [0, mel(1.7, 1.84, lisse(c.p)), 0.25], 47, DORE, { sy: 0.41, flou: 0.0035 })),
  // 28 — dehors : papa. Et maman.
  P("dehors", "Dehors, papa. Et maman.", 11, 0, (c) => {
    const e = E(D(c)), k = lisse((c.T - e.papa + 0.6) / 0.95), a = lisse((c.T - e.papa + 0.45) / 0.55), b = lisse((c.T - e.maman + 0.45) / 0.5), [Pa, Ma] = PARENTS;
    const s = mel3(mel3([-5.6, 1.6, 0], [Pa[0], 1.35, Pa[2] - 0.25], a), [Ma[0], 1.35, Ma[2] + 0.25], b);
    return v([mel(1.05, -1.35, k), mel(1.85, 1.95, k), mel(0, -0.25 + 0.5 * b, k)], s, mel(70, 53, a), GARE, { sy: mel(0.44, 0.47, a), flou: 0.003 });
  }),
  // 29 — dans la même gare, au même endroit
  P("memeGare", "Dans la même gare, au même endroit", 11, 6, (c) => {
    const e = E(D(c));
    if (c.T < e.endroit - 0.08) return v([mel(1.12, 0.98, lisse(c.p)), 2.0, 0], [-6, 1.75, 0], 70, GARE, { sy: 0.45, flou: 0.0016, focus: 6.2 });
    const k = lisse((c.T - e.endroit + 0.08) / 1.4); // papa et maman, enfin côte à côte
    return v([mel(-0.7, -1.05, k), 1.9, 0], [-6.1, 1.4, 0], 58, { ...GARE, ...DORE, expo: 1.04 }, { sy: 0.47, flou: 0.004 });
  }),
  // 30 — on était quatre
  P("quatre", "On était quatre", 12, 0, (c) => {
    const e = E(D(c)), x0 = e.sort4 - 0.28;
    if (c.T < x0) return v([0.02, mel(2.35, 2.5, lisse(c.t / 1.5)), mel(5.6, 5.1, lisse(c.t / 1.5))], [0, 1.6, 0], 50, ecl(DORE, flash(D(c), c.T)), { sy: 0.46, flou: 0.0014 });
    // la bande tombe devant eux, puis on entre dans la photo où ils sont quatre
    const z = lisse((c.T - e.quatre4 + 0.75) / 0.8), [p, s] = devantPhoto(1, 0, 0.84, FENTE4), x = viser(p, s, 42, 0.5, 0.42), k = lisse((c.T - x0) / 1.4), P0 = plus(CAM4.pos as V3, [0, 0, 0.3 * (1 - k)]);
    return { cam: { pos: mel3(P0, x.pos as V3, z), look: mel3(CAM4.look as V3, x.look as V3, z), fov: mel(CAM4.fov, 42, z) }, texte: 0, cine: { ouverture: 0.0004, flou: 0.0014, ...DORE, focus: mel(2.3, 0.84, z) } } as EtatA;
  }),
  // 31 — et toi ?
  P("question", "Et toi, il habite où, celui qui te manque ?", 13, 0, (c) => { const k = lisse(Math.min(1, c.p * 1.15)); return v([mel(-7.3, -6.15, k), mel(1.8, 1.9, k), mel(0.5, 0, k)], [-0.35, 1.85, 0], 43, { ...GARE, ...DORE, expo: 1.06 }, { sy: 0.43, flou: 0.003 }); }),
];
