/** « Sous-titres » — les 38 plans. Règle : la barre se lit parce que celui qui la porte est SEUL et ENTIER dans le cadre ; la caméra bouge toujours, sans jamais sauter ; deux gros plans, 1,3 s au plus. */
import type { PlanGen } from "../../types";
import { P, melCam, secousse, viser, type Cam } from "../cam";
import { N } from "../atelier/temps";
import type { EtatA } from "../atelier/Scene";
import { PI, borne, fen, k01, lisse, mel, pt, type V3 } from "../fleurs/poses";
import { AFFAME2, acteurs, voitureA } from "./acteurs";
import { E, H, L9, MOMO0, PROF, S1, S3, S4, S5, S6, S7, S8, S9, TATA, TRONE, VEND, t } from "./histoire";

type O = { flou?: number; texte?: number; fx?: EtatA["fx"]; focus?: number; vig?: number };
function vue(cam: Cam, sujet: V3, o: O = {}): EtatA {
  const f = o.flou ?? 0.3, d = o.focus ?? Math.hypot(cam.pos[0] - sujet[0], cam.pos[1] - sujet[1], cam.pos[2] - sujet[2]);
  return { cam, texte: o.texte, fx: o.fx, cine: { focus: d, ouverture: mel(0.0002, 0.0016, f), flou: mel(0.003, 0.0105, f), chaud: 0.05, sat: 1.24, contraste: 1.1, bloom: 0.14, seuil: 1.9, vignette: o.vig ?? 0.13, ao: 0.6, rayonAO: 0.42 } };
}
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const v = (pos: V3, s: V3, fov: number, sx = 0.5, sy = 0.42, o: O = {}): EtatA => vue(viser(pos, s, fov, sx, sy), s, o);
type C = { data: unknown; T: number; p: number };
export function teteA(c: { data: unknown; T: number }, id: string, dy = 0, T = c.T): V3 { const a = acteurs(N(c), T).find((x) => x.id === id); return a ? pt(a.sq.tete, [0, 0.4 + dy, 0]) : [0, 2, 0]; }
const choc = (T: number, t0: number, a: number): V3 => secousse(T, a * fen(T, t0 - 0.01, t0, t0 + 0.09, t0 + 0.3));
type B6 = [number, number, number, number, number, number];
/** un personnage entier, barre comprise : demi-largeur `w`, hauteur `h` */
const corps = (p: V3, w = 0.86, h = 2.62, av = 0.7): B6 => [p[0] - w, p[0] + w, p[1], p[1] + h, p[2] - 0.35, p[2] + av];
/** Caméra posée en `pos` qui vise et ouvre juste ce qu'il faut pour que ces boîtes tiennent ENTIÈRES ; `cy` = hauteur de leur milieu dans l'image. */
function tient(pos: V3, B: B6[], cy = 0.45, air = 0.05, fmin = 30): Cam {
  const Q = B.flatMap((b) => [0, 1, 2, 3, 4, 5, 6, 7].map((k) => [b[k & 1], b[2 + ((k >> 1) & 1)], b[4 + ((k >> 2) & 1)]] as V3)), m = [0, 1, 2].map((i) => Q.reduce((s, q) => s + q[i] / Q.length, 0)) as V3;
  const D = m.map((x, i) => x - pos[i]) as V3, l = Math.hypot(...D); let lac = Math.atan2(D[0], -D[2]), tan = Math.asin(D[1] / l), th = 0.5; const A = 9 / 16;
  for (let it = 0; it < 14; it++) {
    const F: V3 = [Math.sin(lac) * Math.cos(tan), Math.sin(tan), -Math.cos(lac) * Math.cos(tan)], R: V3 = [Math.cos(lac), 0, Math.sin(lac)], U: V3 = [-Math.sin(lac) * Math.sin(tan), Math.cos(tan), Math.cos(lac) * Math.sin(tan)]; let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
    for (const q of Q) { const d = [0, 1, 2].map((i) => q[i] - pos[i]), z = Math.max(0.15, d[0] * F[0] + d[1] * F[1] + d[2] * F[2]), x = (d[0] * R[0] + d[2] * R[2]) / z, y = (d[0] * U[0] + d[1] * U[1] + d[2] * U[2]) / z; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    th = Math.max((x1 - x0) / 2 / A / (1 - 2 * air), (y1 - y0) / 2 / 0.74, Math.tan((fmin * PI) / 360)); lac += (x0 + x1) / 2; tan += (y0 + y1) / 2 - (1 - 2 * cy) * th;
  }
  return { pos, look: [pos[0] + Math.sin(lac) * Math.cos(tan) * l, pos[1] + Math.sin(tan) * l, pos[2] - Math.cos(lac) * Math.cos(tan) * l], fov: (Math.atan(th) * 360) / PI };
}
/** travelling de `a` à `b`, tout le monde entier ; `B2` = où ils sont à la fin du plan */
const ent = (a: V3, b: V3, k: number, B: B6[], sujet: V3, cy = 0.45, o: O = {}, B2: B6[] = B): EtatA => vue(melCam(tient(recul(a, B), B, cy), tient(recul(b, B2), B2, cy), k), sujet, o);
/** la caméra recule d'un tiers dans l'axe : focale plus longue, visages et barres sans déformation */
const recul = (p: V3, B: B6[], g = 1.32): V3 => { const m = [0, 1, 2].map((i) => B.reduce((s, b) => s + (b[2 * i] + b[2 * i + 1]) / 2 / B.length, 0)); return [0, 1, 2].map((i) => m[i] + (p[i] - m[i]) * g) as V3; };
const avec = (cam: Cam, d: V3): Cam => ({ ...cam, pos: [cam.pos[0] + d[0], cam.pos[1] + d[1], cam.pos[2] + d[2]] });
const pos = (c: C, id: string, T: number): V3 => acteurs(N(c), T).find((x) => x.id === id)?.p ?? [0, 0, 0];
const deuxTetes = (a: V3, b: V3): V3 => [(a[0] + b[0]) / 2, 1.95, (a[2] + b[2]) / 2 + 0.2];

// ---- la salle de bains : le cadre de l'image 0, repris à la dernière image
const SDB: B6 = [-1.0, 1.0, 0, 3.05, -0.35, 0.72], TS: V3 = [0, 1.98, 0.3];
/** image 0 : la caméra arrive en coup de fouet de la gauche */
export const CAM0: Cam = (() => { const c = tient([-2.25, 1.35, 3.9], [SDB], 0.5); return { ...c, look: [c.look[0] + 0.3, c.look[1], c.look[2]] }; })();
const FACE: Cam = tient([0.1, 1.95, 4.55], [SDB], 0.5);
/** le chat sur son trône */
const CHAT: B6 = [-1.72, 0.0, 0, 3.0, -0.6, 0.6];
const GEANT: B6 = [-3.72, 3.72, 4.3, 7.85, -2.75, -2.65];

export const PLANS_SOUSTITRES: PlanGen[] = [
  // 1. LA GLACE
  P("s1p1", "« J'ai des sous-titres » : dans la glace, sourire forcé ; la barre AU SECOURS tremble sous son menton, la caméra arrive en coup de fouet", 0, 0, (c) => { const u = borne(c.T / 0.62), k = 1 - (1 - u) ** 2.4; return vue(melCam(melCam(CAM0, FACE, k), tient([0.32, 1.95, 4.3], [SDB], 0.5), lisse(borne((c.T - 0.4) / 0.9))), TS, { flou: 0.22, texte: 1 - k01(c.T, 1.0, 1.18) }); }),
  P("s1p2", "« Et… » : il appuie dessus de tout son poids, elle remonte comme un ressort", 0, 3, (c) => { const e = E(N(c)), k = lisse(c.p); return vue(avec(melCam(tient([1.55, 2.15, 4.1], [[-0.98, 0.98, 0, 2.78, -0.35, 0.72]], 0.45), tient([1.1, 1.95, 3.7], [[-0.98, 0.98, 0, 2.72, -0.35, 0.72]], 0.45), k), choc(c.T, e.remonte + 0.05, 0.07)), TS, { flou: 0.3 }); }),
  // 2. TOUTE LA VILLE
  P("s2p1", "il la montre du doigt : elle écrit ce qu'il pense", 1, 0, (c) => ent([-1.35, 1.85, 4.45], [-0.85, 1.85, 3.75], lisse(c.p), [[-1.05, 1.1, 0, 2.66, -0.35, 0.72]], TS, 0.45, { flou: 0.35 })),
  P("s2p2", "la porte s'ouvre : dehors, un passant porte la sienne, J'AI FAIM", 1, 8, (c) => ent([0.75, 2.05, 6.0], [0.95, 2.0, 5.3], lisse(c.p), [corps([0, 0, 0.1], 0.72, 2.6), corps(AFFAME2, 0.74, 2.95)], [0.6, 1.9, 0.2], 0.53, { flou: 0.08 })),
  P("s2p3", "« C'est toute la ville » : la place entière ; deux passants, une seule barre pour deux", 1, 13, (c) => { const e = E(N(c)), a = pos(c, "sacha", e.c("s2p3") + 0.02), b = pos(c, "sacha", e.fc("s2p3") - 0.02), k = lisse(c.p), G: B6 = [0.4, 2.95, 0, 2.95, -2.0, -1.2]; return ent([0.5, 2.3, a[2] + 5.6], [0.9, 2.15, b[2] + 4.9], k, [corps(a, 0.8), G], m3(a, b, c.p), 0.47, { flou: 0 }, [corps(b, 0.8), G]); }),
  // 3. TATA
  P("s3p1", "« Il est magnifique, ton pull » : tata applaudit, Sacha tire sur sa laine", 2, 0, (c) => ent([0.35, 2.25, 5.0], [0.15, 2.15, 4.5], lisse(c.p), [corps(TATA, 0.82, 2.95), corps(S3, 0.74)], deuxTetes(TATA, S3), 0.5, { flou: 0.2 })),
  P("s3p2", "silence ; la barre de tata claque : ON DIRAIT UN TAPIS", 2, 7, (c) => ent([-0.62, 2.15, 4.7], [-0.75, 2.05, 4.1], lisse(c.p), [corps(TATA, 0.98, 2.95)], [TATA[0], 1.95, 0.2], 0.45, { flou: 0.35 })),
  P("s3p3", "il regarde le vrai tapis : c'est le même motif ; il montre la barre", 2, 8, (c) => ent([0.75, 2.55, 5.0], [0.95, 2.4, 4.45], lisse(c.p), [corps(TATA, 0.82, 2.95), corps(S3, 0.74), [-1.6, 1.8, 0, 0.05, 1.2, 1.9]], deuxTetes(TATA, S3), 0.5, { flou: 0.05 })),
  // 4. LE PROF
  P("s4p1", "« Y a pas de question bête » : Sacha lève le doigt, la classe derrière", 3, 0, (c) => ent([-0.4, 2.35, 5.0], [-0.2, 2.25, 4.55], lisse(c.p), [corps(PROF, 0.86, 3.1), corps(S4, 0.78, 2.85)], deuxTetes(PROF, S4), 0.5, { flou: 0.12 })),
  P("s4p2", "le prof, seul ; sa barre : SI. … CELLE-LÀ.", 3, 4, (c) => ent([-0.75, 2.2, 4.9], [-0.9, 2.1, 4.3], lisse(c.p), [corps(PROF, 1.06, 3.1)], [PROF[0], 2.05, 0.4], 0.45, { flou: 0.35 })),
  P("s4p3", "toute la classe rit ; le prof se cache les yeux", 3, 5, (c) => ent([0.55, 2.5, 5.0], [0.3, 2.4, 4.5], lisse(c.p), [corps(PROF, 0.84, 3.1), corps(S4, 0.76)], deuxTetes(PROF, S4), 0.5, { flou: 0.06 })),
  // 5. LA BOUTIQUE
  P("s5p1", "« Il vous va très bien » : le pantalon, poches dehors", 4, 0, (c) => ent([0.4, 2.2, 5.0], [0.6, 2.1, 4.5], lisse(c.p), [corps(VEND, 0.8, 2.95), corps(S5, 0.8)], deuxTetes(VEND, S5), 0.5, { flou: 0.2 })),
  P("s5p2", "la vendeuse, seule ; sa barre : C'EST À L'ENVERS", 4, 6, (c) => ent([-0.7, 2.15, 4.8], [-0.85, 2.05, 4.2], lisse(c.p), [corps(VEND, 0.98, 2.95)], [VEND[0], 2.0, 0.3], 0.45, { flou: 0.35 })),
  P("s5p3", "il regarde ses poches, puis nous", 4, 7, (c) => ent([-0.35, 2.05, 4.95], [0.05, 1.9, 4.2], lisse(c.p), [corps(VEND, 0.82, 2.95), corps(S5, 0.78)], deuxTetes(VEND, S5), 0.5, { flou: 0.15 })),
  // 6. MOMO
  P("s6p1", "« J'arrive ! » : Momo sautille à l'arrêt de bus", 5, 0, (c) => ent([-0.1, 2.15, 5.3], [0.1, 2.05, 4.8], lisse(c.p), [corps(MOMO0, 0.82, 2.72), corps(S6, 0.76), [-0.88, 0.34, 3.0, 3.6, -1.3, -1.2]], deuxTetes(MOMO0, S6), 0.5, { flou: 0.1 })),
  P("s6p2", "il file ; sa barre reste suspendue : J'SUIS DÉJÀ PARTI", 5, 3, (c) => { const e = E(N(c)); return ent([0.0, 2.25, 4.9], [-0.35, 2.05, 4.3], k01(c.T, e.file - 0.05, e.fc("s6p2")), [corps(MOMO0, 0.9, 2.7), corps(S6, 0.76)], [MOMO0[0], 1.6, 0.4], 0.5, { flou: 0.05 }); }),
  P("s6p3", "il parle à la barre toute seule", 5, 4, (c) => ent([-0.55, 2.0, 4.6], [-0.2, 1.9, 4.05], lisse(c.p), [[-1.62, 0, 0.7, 2.0, 0.2, 0.7], corps(S6, 0.76)], [0, 1.7, 0.4], 0.5, { flou: 0.12 })),
  // 7. LE CHAT
  P("s7p1", "même le chat a sa barre", 6, 0, (c) => ent([0.4, 2.25, 4.9], [0.1, 2.2, 4.4], lisse(c.p), [CHAT, corps(S7, 0.76)], deuxTetes(TRONE, S7), 0.5, { flou: 0.15 })),
  P("s7p2", "« Miaou. » ; la barre se déroule, très lentement : C'EST MOI, L'CHEF", 6, 3, (c) => ent([-0.35, 1.85, 4.6], [-0.62, 1.95, 3.7], lisse(c.p), [[-1.75, 0.05, 0.0, 3.0, -0.6, 0.65]], [TRONE[0], 1.9, 0.2], 0.45, { flou: 0.4 })),
  // 8. L'ÉCHARPE
  P("s8p1", "cinq tours d'écharpe, bien serrés ; la caméra tourne avec lui", 7, 0, (c) => { const k = lisse(c.p); return ent([-1.1, 2.05, 4.9], [0.75, 1.9, 4.5], k, [corps(S8, 0.8, 2.72), CHAT], [0.5, 1.95, 0.4], 0.5, { flou: 0.35 }); }),
  P("s8p2", "il marche comme un robot ; derrière, la décapotable de la sœur", 7, 5, (c) => { const e = E(N(c)), T0 = e.c("s8p2") + 0.02, T1 = e.fc("s8p2") - 0.02, a = pos(c, "sacha", T0), b = pos(c, "sacha", T1), va = voitureA(N(c), T0).p, vb = voitureA(N(c), T1).p, V = (p: V3): B6 => [p[0] - 1.2, p[0] + 1.2, 0, 2.7, p[2] - 1.4, p[2] + 2.1]; return ent([0.9, 2.15, a[2] + 6.3], [0.7, 2.05, b[2] + 5.4], lisse(c.p), [corps(a, 0.8), V(va)], m3(a, b, c.p), 0.52, { flou: 0 }, [corps(b, 0.8), V(vb)]); }),
  P("s8p3", "gros plan : quelque chose pousse sous la laine", 7, 7, (c) => { const s = teteA(c, "sacha"), k = lisse(c.p); return v([s[0] + mel(0.5, 0.34, k), 2.0, s[2] + mel(2.35, 2.05, k)], [s[0], s[1] - 0.06, s[2]], 40, 0.5, 0.41, { flou: 0.8 }); }),
  P("s8p4", "« …tranquille. » : de la tête aux pieds, il tient bon", 7, 9, (c) => { const e = E(N(c)), a = pos(c, "sacha", e.c("s8p4") + 0.02), b = pos(c, "sacha", e.fc("s8p4") - 0.02); return ent([a[0] + 2.0, 1.7, a[2] + 4.9], [b[0] + 1.7, 1.75, b[2] + 4.2], lisse(c.p), [corps(a, 0.95)], m3(a, b, c.p), 0.45, { flou: 0.2 }, [corps(b, 0.95)]); }),
  // 9. LISE
  P("s9p1", "Lise arrive, au ralenti ; « Tu fais quoi samedi ? »", 8, 0, (c) => { const k = lisse(c.p), a: V3 = [1.7, 0, -0.5]; return ent([-2.0, 1.6, 5.6], [-0.7, 1.7, 4.8], k, [corps(S9, 0.85), corps(a, 0.95, 2.55)], [0.5, 1.8, 0.3], 0.5, { flou: 0.12 }, [corps(S9, 0.76), corps(L9, 0.8, 2.55)]); }),
  P("s9p2", "il se fige ; la barre pousse", 8, 6, (c) => ent([1.6, 1.35, 4.8], [1.1, 1.4, 4.3], lisse(c.p), [corps(S9, 0.76), corps(L9, 0.76, 2.55)], deuxTetes(S9, L9), 0.5, { flou: 0.12 })),
  P("s9p3", "gros plan : l'écharpe gonfle", 8, 7, (c) => { const s = teteA(c, "sacha", 0, E(N(c)).c("s9p3") + 0.3), k = lisse(c.p); return v([s[0] + mel(1.35, 1.15, k), 1.98, s[2] + mel(2.05, 1.7, k)], [s[0], s[1] - 0.06, s[2]], 40, 0.5, 0.41, { flou: 0.8 }); }),
  // 10. ELLE JAILLIT
  P("s10p1", "« Rien ! » : l'écharpe glisse", 9, 0, (c) => ent([-1.35, 2.6, 4.7], [-0.7, 2.4, 4.3], lisse(c.p), [corps(S9, 0.76), corps(L9, 0.76, 2.55)], deuxTetes(S9, L9), 0.5, { flou: 0.15 })),
  P("s10p2", "elle se déroule toute seule jusqu'à terre", 9, 4, (c) => ent([1.3, 2.3, 4.9], [0.25, 1.5, 5.6], lisse(c.p), [corps(S9, 0.8), corps(L9, 0.76, 2.55)], deuxTetes(S9, L9), 0.5, { flou: 0.05 })),
  P("s10p3", "la barre jaillit, géante, au-dessus de la rue ; tout le monde lève la tête", 9, 7, (c) => { const e = E(N(c)), k = k01(c.T, e.eff - 0.03, e.eff + 0.34), D: B6[] = [corps(S9, 0.8), corps(L9, 0.76, 2.55)]; return vue(avec(melCam(melCam(tient([0.25, 1.5, 5.6], D, 0.46), tient([0.1, 1.05, 8.6], [GEANT, ...D], 0.45), k), tient([-0.1, 1.05, 8.3], [GEANT, ...D], 0.45), lisse(borne((c.T - e.eff - 0.3) / 1.4))), choc(c.T, e.eff + 0.12, 0.09)), [0, 3, -1], { flou: 0 }); }),
  // 11. ELLE LIT
  P("s11p1", "« C'est… » : il cherche", 10, 0, (c) => ent([0.35, 1.2, 8.2], [0.15, 1.15, 8.0], lisse(c.p), [GEANT, corps(S9, 0.8), corps(L9, 0.76, 2.55)], [0, 3, -1], 0.45, { flou: 0 })),
  P("s11p2", "« …une pub ! » ; la barre se retourne et corrige", 10, 1, (c) => { const e = E(N(c)), k = lisse(c.p); return vue(avec(melCam(tient([-0.35, 1.15, 8.4], [GEANT, corps(S9, 0.8), corps(L9, 0.76, 2.55)], 0.45), tient([0.2, 1.1, 7.7], [GEANT, corps(S9, 0.8), corps(L9, 0.76, 2.55)], 0.45), k), choc(c.T, e.corrige + 0.34, 0.05)), [0, 3, -1], { flou: 0 }); }),
  P("s11p3", "elle se dégonfle sous son menton ; « T'as fini ? »", 10, 4, (c) => ent([-1.6, 1.5, 5.0], [-1.1, 1.6, 4.5], lisse(c.p), [corps(S9, 0.76), corps(L9, 0.76, 2.55)], deuxTetes(S9, L9), 0.5, { flou: 0.12 })),
  // 12. MOI AUSSI
  P("s12p1", "« Moi, j'm'en fiche. » : elle regarde ailleurs", 11, 0, (c) => ent([1.75, 2.3, 4.6], [1.3, 2.1, 4.4], lisse(c.p), [corps(S9, 0.76), corps(L9, 0.76, 2.55)], deuxTetes(S9, L9), 0.5, { flou: 0.15 })),
  P("s12p2", "sa barre à elle, toute petite : J'SUIS COIFFÉE POUR TOI ; puis MOI AUSSI", 11, 3, (c) => {
    const e = E(N(c)), x = e.coiffee - 0.16, y = e.aussi, D: B6[] = [corps(S9, 0.76), corps(L9, 0.76, 2.55)];
    if (c.T < x) return ent([-1.2, 1.5, 4.7], [-0.7, 1.5, 4.3], k01(c.T, e.c("s12p2"), x + 0.2), D, deuxTetes(S9, L9), 0.5, { flou: 0.15 });
    if (c.T < y) return ent([-0.1, 1.75, 4.6], [0.15, 1.72, 4.0], lisse(borne((c.T - x) / (y - x))), [corps(L9, 0.92, 2.55)], [L9[0], 1.8, 0.4], 0.45, { flou: 0.4 });
    return ent([0.9, 1.7, 4.7], [0.5, 1.7, 4.45], lisse(borne((c.T - y) / 1.2)), D, deuxTetes(S9, L9), 0.5, { flou: 0.12 });
  }),
  P("s12p3", "il respire enfin", 11, 4, (c) => ent([0.5, 1.7, 4.45], [-0.15, 1.75, 4.1], lisse(c.p), [corps(S9, 0.76), corps(L9, 0.76, 2.55)], deuxTetes(S9, L9), 0.5, { flou: 0.15 })),
  P("s12p4", "ils repartent côte à côte, la ville et ses barres derrière eux", 11, 5, (c) => { const e = E(N(c)), T0 = e.c("s12p4") + 0.02, T1 = e.fc("s12p4") - 0.02, a = pos(c, "sacha", T0), b = pos(c, "sacha", T1), a2 = pos(c, "lise", T0), b2 = pos(c, "lise", T1); return ent([0.35, 1.95, a[2] + 5.6], [-0.2, 1.85, b[2] + 4.7], lisse(c.p), [corps(a, 0.82), corps(a2, 0.82, 2.55)], m3(a, b, c.p), 0.45, { flou: 0.05 }, [corps(b, 0.82), corps(b2, 0.82, 2.55)]); }),
  // 13. ET TOI ?
  P("s13p1", "« Et toi, ta barre, là, tout de suite… »", 12, 0, (c) => ent([0.9, 1.9, 4.5], [0.55, 1.85, 3.95], lisse(c.p), [[-0.95, 1.05, 0, 2.66, -0.35, 0.75]], TS, 0.45, { flou: 0.35 })),
  P("s13p2", "il voit sa propre barre (METS UN COM', STP), la cache, sourit : AU SECOURS, la boucle", 12, 4, (c) => { const e = E(N(c)), a: B6 = [-1.0, 1.0, 0, 2.7, -0.35, 0.75], k = lisse(borne((c.T - e.c("s13p2")) / (e.boucle - 0.2 - e.c("s13p2")))), A = melCam(tient([-0.7, 1.85, 4.6], [a], 0.45), tient([-0.1, 1.95, 4.0], [a], 0.45), k), z = borne((c.T - (e.boucle - 0.24)) / 0.38); return vue(melCam(A, CAM0, z * z * (2.2 - 1.2 * z)), TS, { flou: 0.22 }); }),
];
void H; void S1; void t;
