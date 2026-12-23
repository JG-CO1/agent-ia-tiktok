/** « Hoquet » — les 32 plans. Règle : quand le monde est en pause, la caméra et Noé continuent TOUJOURS de bouger ; aucun mouvement n'est linéaire ; personnages ENTIERS (ce que la table ne cache pas) ; un gros plan sur six, 1,5 s au plus. */
import type { PlanGen } from "../../types";
import { P, melCam, secousse, viser, type Cam } from "../cam";
import { N } from "../atelier/temps";
import type { EtatA } from "../atelier/Scene";
import { PI, borne, fen, k01, lisse, mel, pt, type V3 } from "../fleurs/poses";
import { acteurs } from "./acteurs";
import { E, H, NOE0, NOE_S, TON0, t } from "./histoire";

type O = { flou?: number; texte?: number; fx?: EtatA["fx"]; focus?: number; vig?: number };
/** État complet : `flou` 0 = tout net, 1 = gros plan sur fond doux. */
function vue(cam: Cam, sujet: V3, o: O = {}): EtatA {
  const f = o.flou ?? 0.3, d = o.focus ?? Math.hypot(cam.pos[0] - sujet[0], cam.pos[1] - sujet[1], cam.pos[2] - sujet[2]);
  return { cam, texte: o.texte, fx: o.fx, cine: { focus: d, ouverture: mel(0.0002, 0.0016, f), flou: mel(0.003, 0.0105, f), chaud: 0.05, sat: 1.24, contraste: 1.1, bloom: 0.14, seuil: 1.9, vignette: o.vig ?? 0.13, ao: 0.6, rayonAO: 0.42 } };
}
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const v = (pos: V3, s: V3, fov: number, sx = 0.5, sy = 0.42, o: O = {}): EtatA => vue(viser(pos, s, fov, sx, sy), s, o);
const plusV = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** milieu de la tête d'un acteur, à l'instant `T` */
export function teteA(c: { data: unknown; T: number }, id: string, dy = 0, T = c.T): V3 { const a = acteurs(N(c), T).find((x) => x.id === id); return a ? pt(a.sq.tete, [0, 0.4 + dy, 0]) : [0, 2.1, -1.7]; }
/** point sur un cercle horizontal (angle 0 = face à +z) */
const cercle = (o: V3, r: number, a: number, y: number): V3 => [o[0] + r * Math.sin(a), y, o[2] + r * Math.cos(a)];
/** petit choc de caméra à l'instant `t0` */
const choc = (T: number, t0: number, a: number): V3 => secousse(T, a * fen(T, t0 - 0.01, t0, t0 + 0.09, t0 + 0.3));
/** Boîte du monde : [x0, x1, y0, y1, z0, z1]. */
type B6 = [number, number, number, number, number, number];
/** Ce qu'on voit de chacun à sa place (au-dessus de la table quand il est derrière elle). */
const NOE: B6 = [-0.8, 0.8, 1.05, 2.7, -2.1, -1.05], MAM: B6 = [-1.72, -0.12, 1.05, 2.85, -2.7, -1.7], TON: B6 = [0.5, 2.35, 1.05, 2.98, -3.2, -2.1], MAMS: B6 = [-1.8, -0.95, 1.1, 2.6, -0.9, 0.45], NOES: B6 = [-1.9, -0.95, 1.1, 2.7, 0.42, 1.76];
const NOEG: B6 = [-3.1, -1.3, 0, 2.75, -2.4, -1.2], ZOEB: B6 = [-2.1, -0.8, 0.75, 3.35, -2.2, -1.4], PAP: B6 = [-2.4, -0.68, 0, 2.5, 2.2, 3.7], ZOEA: B6 = [0.86, 1.89, 0.4, 2.2, 0.62, 1.92];
/** Caméra posée en `pos` qui vise et ouvre juste ce qu'il faut pour que ces boîtes tiennent ENTIÈRES dans l'image ; `cy` = hauteur de leur milieu dans l'image. */
function tient(pos: V3, B: B6[], cy = 0.45, air = 0.045, fmin = 34): Cam {
  const C = B.flatMap((b) => [0, 1, 2, 3, 4, 5, 6, 7].map((k) => [b[k & 1], b[2 + ((k >> 1) & 1)], b[4 + ((k >> 2) & 1)]] as V3)), m = [0, 1, 2].map((i) => C.reduce((s, q) => s + q[i] / C.length, 0)) as V3;
  const D = m.map((v, i) => v - pos[i]) as V3, l = Math.hypot(...D); let lac = Math.atan2(D[0], -D[2]), tan = Math.asin(D[1] / l), th = 0.5; const A = 9 / 16;
  for (let it = 0; it < 14; it++) {
    const F: V3 = [Math.sin(lac) * Math.cos(tan), Math.sin(tan), -Math.cos(lac) * Math.cos(tan)], R: V3 = [Math.cos(lac), 0, Math.sin(lac)], U: V3 = [-Math.sin(lac) * Math.sin(tan), Math.cos(tan), Math.cos(lac) * Math.sin(tan)]; let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
    for (const q of C) { const d = [0, 1, 2].map((i) => q[i] - pos[i]), z = Math.max(0.15, d[0] * F[0] + d[1] * F[1] + d[2] * F[2]), x = (d[0] * R[0] + d[2] * R[2]) / z, y = (d[0] * U[0] + d[1] * U[1] + d[2] * U[2]) / z; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    th = Math.max((x1 - x0) / 2 / A / (1 - 2 * air), (y1 - y0) / 2 / 0.72, Math.tan((fmin * PI) / 360)); lac += (x0 + x1) / 2; tan += (y0 + y1) / 2 - (1 - 2 * cy) * th;
  }
  return { pos, look: [pos[0] + Math.sin(lac) * Math.cos(tan) * l, pos[1] + Math.sin(tan) * l, pos[2] - Math.cos(lac) * Math.cos(tan) * l], fov: (Math.atan(th) * 360) / PI };
}
/** plan « tout le monde entier » : travelling de `a` à `b`, visée et champ calculés */
const ent = (a: V3, b: V3, k: number, B: B6[], sujet: V3, cy = 0.45, o: O = {}, air = 0.045): EtatA => vue(melCam(tient(a, B, cy, air), tient(b, B, cy, air), k), sujet, o);
const avec = (cam: Cam, d: V3): Cam => ({ ...cam, pos: plusV(cam.pos, d) });
const TETE_N: V3 = [0, 2, -1.7], TETE_M: V3 = [-1.36, 1.95, -0.25], TETE_NS: V3 = [-1.4, 1.95, 1.1];
/** cadre de l'image 0 (Noé entier, la sauce et le chat au ras de l'objectif), repris à la fin pour la boucle */
export const CAM0: Cam = viser([-0.08, 2.3, 1.95], [0.03, 2.04, -1.7], 48, 0.5, 0.46);
/** le même monde figé, vu d'un peu plus loin : mamie, Noé, tonton et Zoé entiers */
const TRIO: B6[] = [MAM, NOE, TON], QUATRE: B6[] = [MAM, NOE, TON, ZOEA], SEUL: B6 = [-0.8, 0.8, 1.05, 2.72, -2.1, -1.05];

export const PLANS_HOQUET: PlanGen[] = [
  // 1. HIC = PAUSE
  P("s1p1", "Noé, mains sur la bouche ; la caméra jaillit en arrière et tourne : sauce, pois, chat et famille figés en l'air", 0, 0, (c) => { const u = borne(c.T / 0.85), k = 1 - (1 - u) ** 2.6; return vue(melCam(melCam(CAM0, tient([0.4, 2.95, 5.6], QUATRE, 0.46), k), tient([0.6, 3.05, 5.9], QUATRE, 0.46), lisse(c.p) * u), TETE_N, { flou: 0.1, texte: 1 - k01(c.T, 1.12, 1.3) }); }),
  P("s1p2", "« Tout l'monde s'est mis en pause. » : au ras des pois, on passe de l'autre côté", 0, 3, (c) => ent([-2.85, 2.9, 2.2], [-1.75, 3.1, 3.1], lisse(c.p), [MAM, NOE, TON], TETE_N, 0.45, { flou: 0 })),
  // 2. MAMIE BLOQUÉE
  P("s2p1", "« J'te jure ! R'garde mamie. Bloquée. » : Noé de la tête aux pieds, à côté d'elle", 1, 0, (c) => ent([-0.3, 2.9, 3.3], [-0.55, 2.75, 2.75], lisse(c.p), [[-2.75, -1.0, 0.5, 2.75, -2.4, -1.35], MAM], [-1.6, 2, -2.1], 0.46, { flou: 0.3 })),
  P("s2p2", "« Même la sauce, elle attend. » : le doigt fait rouler une goutte", 1, 6, (c) => ent([0.4, 2.65, 3.9], [0.4, 2.55, 3.2], lisse(c.p), [[-1.72, 0.74, 1.05, 2.85, -2.5, -1.1]], [-0.5, 1.9, -1.4], 0.45, { flou: 0.4 }, 0.03)),
  // 3. LA TÉLÉCOMMANDE
  P("s3p1", "« J'crois qu'j'ai dormi sur la télécommande. » : la touche imprimée sur la joue", 2, 0, (c) => ent([-2.75, 2.35, 2.2], [-2.6, 2.25, 1.8], lisse(c.p), [[-3.1, -1.4, 0, 2.75, -2.4, -1.4]], [-2.3, 2, -1.8], 0.47, { flou: 0.35 })),
  P("s3p2", "« Bouge pas. » Hic : tout retombe d'un coup", 2, 6, (c) => { const e = E(N(c)), k = lisse(c.p); return vue(avec(melCam(tient([-0.55, 2.95, 4.2], TRIO, 0.45), tient([-0.45, 2.8, 3.7], TRIO, 0.45), k), choc(c.T, e.h1 + 0.09, 0.05)), TETE_N, { flou: 0 }); }),
  P("s3p3", "« Tiens, mon grand. Mange. » ; le chat dans la salade", 2, 10, (c) => ent([-0.25, 2.75, 3.4], [-0.35, 2.65, 2.9], lisse(c.p), [MAM, NOE], [-0.5, 2, -1.9], 0.44, { flou: 0.12 })),
  // 4. RETOUR ARRIÈRE
  P("s4p1", "« Oh non. Retour arrière. » : tout remonte, d'en haut", 3, 0, (c) => ent([0.95, 3.7, 6.3], [0.55, 3.45, 5.7], lisse(c.p), QUATRE, TETE_N, 0.46, { flou: 0 })),
  P("s4p2", "« Mamie, elle vient… » : mamie à table, entière", 3, 6, (c) => ent([2.6, 2.95, -0.5], [2.1, 2.75, -0.5], lisse(c.p), [[-1.85, -0.55, 1.05, 2.62, -0.95, 0.5]], TETE_M, 0.42, { flou: 0.4 })),
  P("s4p2b", "gros plan : « …d'dé-manger sa purée. »", 3, 9, (c) => { const k = lisse(c.p); return v(m3([0.95, 2.18, -0.74], [0.72, 2.12, -0.64], k), m3([-1.32, 1.98, -0.22], [-1.3, 1.96, -0.22], k), 47, 0.5, 0.41, { flou: 0.6 }); }),
  P("s4p3", "« J'oublierai jamais. » : entre ses doigts", 3, 12, (c) => ent([0.35, 2.4, 3.0], [0.3, 2.3, 2.3], lisse(c.p), [[-0.76, 0.76, 1.15, 2.7, -2.05, -1.15]], TETE_N, 0.44, { flou: 0.6 })),
  // 5. LA MOBYLETTE
  P("s5p1", "« Alors moi, en quatre-vingt-dix-huit… » : tonton guidonne", 4, 0, (c) => ent([0.95, 2.9, 5.8], [1.05, 2.75, 5.1], lisse(c.p), [NOE, TON, ZOEA], [1.2, 2.3, -2.4], 0.44, { flou: 0.15 })),
  P("s5p2", "« …j'avais une mobylette… » : toute la table s'effondre", 4, 4, (c) => ent([-0.35, 3.0, 9.95], [-0.3, 2.8, 9.4], lisse(c.p), [PAP, ZOEA, MAMS, TON], [-1.2, 1.8, 0.8], 0.47, { flou: 0.03 })),
  P("s5p3", "gros plan : « Pas la mobylette. »", 4, 7, (c) => { const k = lisse(c.p); return v(m3([0.4, 2.02, 0.95], [0.18, 2.0, 0.55], k), teteA(c, "noe", 0, H.bornes(N(c), "s5p3")[0] + 0.5), 45, 0.5, 0.42, { flou: 0.85 }); }),
  P("s5p4", "« Allez, l'hoquet. Allez, allez… » : il avale de l'air, tonton continue", 4, 10, (c) => ent([-0.55, 2.65, 3.2], [-0.45, 2.55, 2.8], lisse(c.p), [NOE, TON], TETE_N, 0.44, { flou: 0.15 })),
  P("s5p5", "Hic : avance rapide ; le soleil traverse la fenêtre, « Et voilà ! »", 4, 14, (c) => { const k = lisse(c.p), e = E(N(c)); return vue(avec(melCam(tient([-0.45, 2.9, 3.6], [NOE, TON], 0.45), tient([-0.25, 2.75, 3.0], [NOE, TON], 0.45), k), secousse(c.T, 0.012 * (c.T > e.h3 && c.T < e.voila ? 1 : 0))), [0.9, 2.2, -2.1], { flou: 0.03 }); }),
  P("s5p6", "« Avance rapide. Merci, l'sang. »", 4, 19, (c) => ent([-0.35, 2.6, 3.4], [-0.3, 2.5, 2.75], lisse(c.p), [[-1.05, 0.8, 1.05, 2.75, -2.1, -1.0]], TETE_N, 0.44, { flou: 0.4 })),
  // 6. BOUH
  P("s6p1", "« Bon. Qui veut d'la… » : la chaise de Zoé est vide, la nappe bouge", 5, 0, (c) => { const k = lisse(c.p); return v(m3([2.35, 2.45, 1.7], [1.95, 2.38, 1.35], k), m3([-1.0, 1.98, 0.0], [-1.1, 1.98, -0.05], k), 48, 0.46, 0.41, { flou: 0.3 }); }),
  P("s6p2", "BOUH ! : Zoé jaillit derrière Noé, qui décolle", 5, 4, (c) => { const e = E(N(c)), k = k01(c.T, e.c("s6p2") - 0.02, e.c("s6p2") + 0.4), Z: B6[] = [ZOEB, [-1.15, 1.15, 1.05, 2.85, -2.5, -1.2]]; return vue(avec(melCam(tient([0.35, 2.75, 3.9], Z, 0.45), tient([0.2, 2.9, 3.4], Z, 0.45), k), choc(c.T, t(N(c), 5, 4), 0.05)), TETE_N, { flou: 0 }); }),
  P("s6p2b", "Hic : toute la famille figée en plein sursaut", 5, 6, (c) => ent([0.35, 3.3, 9.9], [0.0, 3.0, 9.4], 1 - (1 - c.p) ** 2, [PAP, MAMS, TON, ZOEB], TETE_N, 0.46, { flou: 0 })),
  // 7. PASSÉ
  P("s7p1", "« Elle m'a fait peur. C'est passé. » : à côté de Zoé suspendue", 6, 0, (c) => ent([-3.7, 2.85, 2.5], [-3.5, 2.7, 1.95], lisse(c.p), [NOEG, ZOEB], [-1.84, 2.1, -1.9], 0.46, { flou: 0.25 })),
  P("s7p2", "« J'ai plus l'hoquet ! Attends. »", 6, 6, (c) => ent([-0.5, 2.6, 3.5], [-0.35, 2.5, 2.9], lisse(c.p), [NOE, TON], TETE_N, 0.44, { flou: 0.25 })),
  P("s7p2b", "gros plan : « J'ai plus l'hoquet. »", 6, 10, (c) => { const k = lisse(c.p); return v(m3([-0.05, 2.14, 1.0], [-0.08, 2.08, 0.62], k), [0, 1.99, -1.7], 45, 0.5, 0.42, { flou: 0.8 }); }),
  P("s7p3", "« Et eux… ils sont en pause. » : la caméra recule, lui tout petit", 6, 13, (c) => { const k = lisse(c.p); return vue(melCam(tient([0.1, 2.85, 4.8], [ZOEB, NOE, TON], 0.46), tient([0.0, 3.9, 9.9], [PAP, MAMS, TON, ZOEB], 0.47), k), TETE_N, { flou: 0, vig: 0.2 }); }),
  // 8. TOUT ESSAYER
  P("s8p1", "« Wesh ! J'ai bu la tête en bas. »", 7, 0, (c) => ent([0.75, 1.75, 7.2], [0.2, 1.65, 6.85], lisse(c.p), [[-4.4, -2.95, 0.3, 2.95, 4.95, 7.1]], [-3.45, 1.2, 5.95], 0.405, { flou: 0.2 })),
  P("s8p2", "« J'ai couru autour d'la table. »", 7, 8, (c) => { const x = teteA(c, "noe")[0], k = lisse(c.p); return v(m3([0.55, 4.3, 9.85], [-0.35, 4.1, 9.75], k), [mel(0.35, -0.55, k) + 0.12 * x, 1.4, 1.2], 63, 0.5, 0.43, { flou: 0 }); }),
  P("s8p3", "« J'ai r'tenu ma respiration. » : il gonfle, il vire au violet", 7, 13, (c) => { const k = lisse(borne(c.p * 1.45 - 0.45)); return vue(melCam(tient([-0.15, 2.5, 3.2], [SEUL], 0.44), viser([-0.06, 2.1, 0.95], [0, 2.0, -1.7], 46, 0.5, 0.42), k), TETE_N, { flou: mel(0.3, 0.75, k) }); }),
  P("s8p4", "« Rien ! » : en étoile sur le tapis, vu d'en haut", 7, 17, (c) => ent([0.3, 4.85, 7.3], [0.45, 4.75, 7.15], lisse(c.p), [[-1.05, 1.75, 0, 0.6, 5.6, 8.0]], [0.35, 0.35, 6.75], 0.45, { flou: 0 })),
  // 9. LE SILENCE, AVEC MAMIE
  P("s9p1", "« Alors j'me suis assis à côté d'mamie. »", 8, 0, (c) => ent([4.25, 3.0, 1.95], [3.7, 2.85, 1.75], lisse(c.p), [MAMS, NOES], [-1.4, 1.95, 0.4], 0.44, { flou: 0.35, vig: 0.2 })),
  P("s9p2", "« Franchement… j'l'avais jamais… » : le pouce enlève la farine", 8, 7, (c) => ent([1.95, 3.4, -2.0], [1.6, 3.25, -1.95], lisse(c.p), [MAMS, NOES], TETE_M, 0.43, { flou: 0.5, vig: 0.22 })),
  P("s9p2b", "gros plan : « …r'gardée aussi longtemps. »", 8, 10, (c) => { const k = lisse(c.p); return v(m3([0.62, 2.12, -1.22], [0.45, 2.08, -1.1], k), m3([-1.3, 1.98, -0.2], [-1.3, 1.98, -0.2], k), 45, 0.5, 0.42, { flou: 0.9, vig: 0.22 }); }),
  P("s9p3", "« Elle sourit tout l'temps, en fait. »", 8, 13, (c) => ent([2.3, 2.6, 2.3], [1.8, 2.5, 2.1], lisse(c.p), [[-1.95, -0.88, 1.08, 2.72, 0.32, 1.84]], TETE_NS, 0.43, { flou: 0.55, vig: 0.22 })),
  // 10. LA SAUCE
  P("s10p1", "un tout petit hic… « …sauce ? »", 9, 0, (c) => ent([3.9, 2.8, 2.2], [3.3, 2.75, 2.05], lisse(c.p), [MAMS, NOES], [-1.4, 1.95, 0.4], 0.44, { flou: 0.3, vig: 0.16 })),
  P("s10p2", "« Moi, mamie. » : il tend son assiette", 9, 3, (c) => ent([2.2, 2.7, 2.75], [1.9, 2.65, 2.55], lisse(c.p), [[-1.95, -0.6, 1.08, 2.72, 0.3, 1.86]], TETE_NS, 0.43, { flou: 0.4 })),
  P("s10p3", "« J'en veux plein. » : la vague de sauce", 9, 5, (c) => { const e = E(N(c)); return vue(avec(melCam(tient([0.05, 3.3, 9.4], [PAP, MAMS, TON, ZOEB], 0.44), tient([0.2, 3.6, 9.95], [PAP, MAMS, TON, ZOEB], 0.44), lisse(c.p)), secousse(c.T, 0.035 * k01(c.T, e.eff, e.eff + 0.1))), [0, 1.8, 0.3], { flou: 0 }); }),
  // 11. ET TOI ?
  P("s11p1", "« Et toi, t'appuierais sur quelle touche ? » … Hic : retour à l'image 0", 10, 0, (c) => { const e = E(N(c)), d = N(c), [a] = H.bornes(d, "s11p1"), k = lisse(borne((c.T - a) / (e.h6 - a))), r = k01(c.T, e.h6 + 0.05, e.boucle - 0.05); return vue(melCam(melCam(tient([-0.55, 2.95, 4.2], TRIO, 0.44), tient([-0.4, 2.75, 3.6], TRIO, 0.44), k), CAM0, r), TETE_N, { flou: mel(0.15, 0.1, r) }); }),
];
void PI; void NOE0; void NOE_S; void TON0; void cercle;
