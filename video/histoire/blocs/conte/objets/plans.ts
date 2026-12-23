/** « Les objets ont la rage » (humour-objets) — les plans : coupes sur les mots, l'objet qui parle entier dans le cadre, la réaction de Nour avant et après chaque réplique. */
import type { PlanGen } from "../../types";
import { P, melCam, secousse, viser, type Cam } from "../cam";
import { N } from "../atelier/temps";
import type { EtatA } from "../atelier/Scene";
import { fen, k01, lisse, mel, pt, tr, type V3 } from "../fleurs/poses";
import { teteN } from "./acteurs";
import { CANAPE1, E, FRIGO2, H, RF1, FRIGO1, RF2 } from "./histoire";

type O = { flou?: number; texte?: number; fx?: EtatA["fx"]; focus?: number; vig?: number };
/** `flou` 0 = tout net, 1 = fond très doux. */
function vue(cam: Cam, sujet: V3, o: O = {}): EtatA {
  const q = o.flou ?? 0.35, d = o.focus ?? Math.hypot(cam.pos[0] - sujet[0], cam.pos[1] - sujet[1], cam.pos[2] - sujet[2]);
  return { cam, texte: o.texte, fx: o.fx, cine: { focus: d, ouverture: mel(0.0002, 0.0016, q), flou: mel(0.003, 0.0105, q), chaud: 0.05, sat: 1.2, contraste: 1.08, bloom: 0.14, seuil: 1.9, vignette: o.vig ?? 0.13, ao: 1.0 } };
}
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const v = (pos: V3, s: V3, fov: number, sx = 0.5, sy = 0.42, o: O = {}): EtatA => vue(viser(pos, s, fov, sx, sy), s, o);
const plusV = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** Point du repère d'un objet. */
const dans = (p: V3, ry: number, q: V3): V3 => pt(tr(null, p, [0, ry, 0]), q);

export const PLANS_OBJETS: PlanGen[] = [
  // 1. ENCORE TOI ?!
  P("s1p1", "3 h du matin : le frigo se penche sur Nour, la cuillère dans la bouche", 0, 0, (c) => { const T = c.T, s = secousse(T, 0.05 * fen(T, 0.94, 0.97, 1.05, 1.2)), k = lisse(Math.min(1, T / 0.75)); return v(plusV(m3([1.0, 1.5, 5.4], [0.55, 1.75, 6.7], k), s), m3([-0.1, 1.85, 0.1], [-0.12, 1.65, 0], k), mel(52, 52, k), 0.5, 0.43, { flou: 0.3, texte: 1 - k01(T, 0.98, 1.12) }); }),
  P("s1p2", "sixième bâton sur l'ardoise des visites", 0, 3, (c) => v(m3([-0.95, 2.3, 8.1], [-0.8, 2.25, 7.8], lisse(c.p)), [-0.48, 1.75, -0.6], 57, 0.5, 0.43, { flou: 0.2 })),
  // 2. MON FRIGO, IL M'PARLE
  P("s2p1", "Nour nous prend à témoin ; derrière, le frigo tape du pied", 1, 0, (c) => v(m3([0.25, 1.85, 7.3], [0.05, 1.8, 6.9], lisse(c.p)), [0.06, 1.6, 0.6], 48, 0.5, 0.45, { flou: 0.4 })),
  P("s2p2", "il ouvre grand : rien d'nouveau, là-d'dans", 1, 6, (c) => v(m3([0.15, 1.95, 6.1], [0.35, 1.9, 5.7], lisse(c.p)), [-0.1, 1.65, -0.2], 52, 0.5, 0.44, { flou: 0.25 })),
  P("s2p3", "vu du fond du frigo : le citron lui tourne le dos", 1, 10, (c) => { const k = lisse(c.p); return vue(viser(m3(dans(FRIGO1, RF1, [0.12, 1.42, -1.55]), dans(FRIGO1, RF1, [0.02, 1.36, -1.3]), k), dans(FRIGO1, RF1, [0.0, 1.36, 0.8]), 62, 0.5, 0.45), dans(FRIGO1, RF1, [-0.1, 1.2, 0.2]), { flou: 0.12 }); }),
  // 3. DANS MA VILLE
  P("s3p1", "la rue du matin : elle marche vers nous", 2, 0, (c) => { const q = teteN(N(c), c.T); return v([q[0] + 0.55 - 0.4 * c.p, 1.75, q[2] + 4.7], [q[0], 1.45, q[2]], 48, 0.5, 0.45, { flou: 0.3 }); }),
  P("s3p2", "derrière son dos, la rue cause", 2, 7, (c) => v(m3([0.3, 2.3, 6.2], [-0.1, 2.25, 5.7], lisse(c.p)), [0.02, 1.75, -0.8], 55, 0.5, 0.44, { flou: 0.05 })),
  P("s3p3", "chez elle, tous les regards la suivent ; un mot sur la porte", 2, 11, (c) => { const q = teteN(N(c), c.T); return v([0.6 - 0.15 * c.p, 1.95, q[2] + 5.8], [-0.08, 1.6, q[2]], 50, 0.5, 0.45, { flou: 0.08 }); }),
  // 4. LE CANAPÉ
  P("s4p1", "le canapé ouvre un œil lourd", 3, 0, (c) => v(m3([-0.05, 1.85, 6.1], [-0.12, 1.75, 5.6], lisse(c.p)), [0, 1.15, CANAPE1[2]], 47, 0.5, 0.45, { flou: 0.3 })),
  P("s4p2", "BOING", 3, 6, (c) => { const e = E(N(c)); return v(plusV(m3([-0.1, 1.7, 6.0], [-0.05, 1.7, 5.7], lisse(c.p)), secousse(c.T, 0.05 * fen(c.T, e.ressort, e.ressort + 0.02, e.ressort + 0.1, e.ressort + 0.35))), [0.05, 1.2, CANAPE1[2]], 47, 0.5, 0.45, { flou: 0.3 }); }),
  P("s4p3", "« Pardon, chef » : le canapé respire", 3, 10, (c) => v(m3([0.0, 1.9, 8.2], [-0.05, 1.85, 7.9], lisse(c.p)), [-0.36, 1.35, -0.3], 47, 0.5, 0.45, { flou: 0.2 })),
  // 5. L'INTERROGATOIRE
  P("s5p1", "« Elle est où, ma sœur ? »", 4, 0, (c) => v(m3([-0.15, 1.95, 5.4], [0.0, 1.9, 5.0], lisse(c.p)), [-0.05, 1.45, 0.3], 47, 0.5, 0.45, { flou: 0.35 })),
  P("s5p2", "la chaussette s'étire jusqu'à son nez", 4, 6, (c) => { const e = E(N(c)), k = k01(c.T, e.etire - 0.05, e.etire + 0.3); return v(plusV(m3([0.3, 1.8, 4.9], [0.2, 1.85, 5.6], k), secousse(c.T, 0.03 * k)), m3([-0.1, 1.65, 0.3], [-0.05, 1.75, 0.3], k), 47, 0.5, 0.45, { flou: 0.35 }); }),
  P("s5p3", "la machine sifflote… et avale la preuve", 4, 14, (c) => v(m3([-0.75, 1.95, 5.3], [-0.85, 1.8, 5.0], lisse(c.p)), [0.35, 1.25, -0.2], 48, 0.5, 0.45, { flou: 0.1 })),
  P("s5p4", "elle baisse sa capuche, comme à un enterrement", 4, 17, (c) => v(m3([0.1, 1.8, 7.3], [0.05, 1.75, 6.95], lisse(c.p)), [0.18, 1.4, 0.3], 47, 0.5, 0.45, { flou: 0.4 })),
  // 6. LA BROSSE
  P("s6p1", "Nour en concert, la brosse au bec", 5, 0, (c) => v(m3([-0.5, 1.5, 5.3], [-0.2, 1.5, 4.8], lisse(c.p)), [0, 1.5, 0.6], 47, 0.5, 0.45, { flou: 0.3 })),
  P("s6p2", "« PAS un micro » ; elle se détourne", 5, 3, (c) => v(m3([-0.45, 2.0, 6.2], [-0.4, 1.95, 5.8], lisse(c.p)), [0.6, 1.5, -0.2], 46, 0.5, 0.45, { flou: 0.3 })),
  // 7. LE RÉVEIL
  P("s7p1", "« DEBOUT ! » … « Cinq minutes »", 6, 0, (c) => { const e = E(N(c)), T = c.T; return v(plusV(m3([0.5, 2.4, 6.0], [0.42, 2.3, 5.7], lisse(c.p)), secousse(T, 0.02 * fen(T, e.sonne, e.sonne + 0.05, e.tape - 0.1, e.tape) + 0.07 * fen(T, e.tape, e.tape + 0.02, e.tape + 0.08, e.tape + 0.25))), [0.12, 1.4, -1.1], 47, 0.5, 0.45, { flou: 0.3 }); }),
  P("s7p2", "les cernes du réveil", 6, 4, (c) => v(m3([1.25, 1.75, 2.1], [1.2, 1.7, 1.6], lisse(c.p)), [0.95, 1.5, -1.55], 46, 0.5, 0.44, { flou: 0.6 })),
  // 8. LA RÉUNION
  P("s8p1", "le mot sur la porte : elle est le sujet du jour", 7, 0, (c) => v(m3([-0.2, 1.95, 1.5], [-0.25, 1.9, 1.1], lisse(c.p)), [-0.52, 1.6, -4.9], 46, 0.5, 0.45, { flou: 0.05 })),
  P("s8p2", "la porte s'ouvre : tous les yeux se tournent", 7, 3, (c) => { const e = E(N(c)), k = lisse(c.p); void e; return v(m3([0.35, 2.15, 9.9], [0.15, 2.15, 8.8], k), [0.14, 1.65, 0], 50, 0.5, 0.45, { flou: 0.05, vig: 0.2 }); }),
  P("s8p3", "« Sur moi »", 7, 10, (c) => v(m3([-0.55, 2.0, 0.2], [-0.4, 1.95, 0.6], lisse(c.p)), [0, 1.45, 5.1], 47, 0.5, 0.45, { flou: 0.2 })),
  P("s8p4", "« Assieds-toi… PAS SUR LUI » : figée à dix centimètres", 7, 12, (c) => v(m3([0.3, 2.1, 9.1], [0.15, 2.05, 8.8], lisse(c.p)), [0.12, 1.6, -0.6], 53, 0.5, 0.45, { flou: 0.1 })),
  // 9. DOUZE ANS
  P("s9p1", "le procès : douze ans de service", 8, 0, (c) => v(m3([-0.9, 1.75, 7.0], [-0.55, 1.8, 6.5], lisse(c.p)), [0.4, 1.55, -0.2], 50, 0.5, 0.45, { flou: 0.15 })),
  P("s9p2", "« jamais dit merci » : tout le monde regarde ses pieds", 8, 8, (c) => v(m3([0.25, 2.3, 7.6], [0.2, 2.2, 7.1], lisse(c.p)), [0.12, 1.55, -0.4], 53, 0.5, 0.45, { flou: 0.05 })),
  // 10. MERCI
  P("s10p1", "« il avait raison »", 9, 0, (c) => v(m3([-0.1, 1.55, 5.3], [-0.2, 1.5, 4.6], lisse(c.p)), [-0.25, 1.25, 0.9], 46, 0.5, 0.45, { flou: 0.45 })),
  P("s10p2", "« Merci, l'frigo »", 9, 4, (c) => v(m3([-0.7, 1.85, 5.9], [-0.4, 1.85, 5.6], lisse(c.p)), [0.72, 1.65, -0.2], 48, 0.5, 0.45, { flou: 0.3 })),
  P("s10p3", "« Merci, l'canapé »", 9, 6, (c) => v(m3([0.4, 1.75, 4.6], [0.1, 1.7, 4.3], lisse(c.p)), [-1.05, 1.15, -1.2], 45, 0.5, 0.45, { flou: 0.35 })),
  P("s10p4", "« Merci, la brosse » : elle rougit", 9, 8, (c) => v(m3([-0.35, 1.8, 6.1], [-0.2, 1.75, 5.6], lisse(c.p)), [0.12, 1.5, 1.5], 45, 0.5, 0.45, { flou: 0.45 })),
  // 11. TU PLEURES ?
  P("s11p1", "une goutte tombe : « Attends… tu pleures ? »", 10, 0, (c) => v(m3([-0.4, 1.85, 8.0], [-0.3, 1.8, 7.6], lisse(c.p)), [0.62, 1.65, 0], 48, 0.5, 0.45, { flou: 0.3 })),
  P("s11p2", "« Mais non ! »", 10, 4, (c) => { const s = dans(FRIGO2, RF2 + 0.42, [0, 2.2, 0.4]); return v(m3([0.7, 2.25, 4.1], [0.75, 2.25, 3.7], lisse(c.p)), s, 46, 0.5, 0.42, { flou: 0.5 }); }),
  P("s11p3", "LE DÉGIVRAGE", 10, 6, (c) => { const e = E(N(c)), T = c.T, k = k01(T, e.craque, e.craque + 0.7); return v(plusV(m3([-0.15, 1.95, 8.6], [-0.15, 2.35, 9.4], k), secousse(T, 0.07 * fen(T, e.craque, e.craque + 0.04, e.craque + 0.4, e.craque + 1.2))), m3([0.35, 1.7, 0], [0.2, 1.75, -0.2], k), mel(50, 52, k), 0.5, 0.45, { flou: 0.05, fx: { flash: ["#DFF6FF", 0.32 * fen(T, e.craque - 0.01, e.craque + 0.01, e.craque + 0.04, e.craque + 0.14)] } }); }),
  // 12. LE DERNIER YAOURT
  P("s12p1", "il renifle et tend le dernier yaourt", 11, 0, (c) => v(m3([-0.35, 2.0, 7.2], [-0.25, 1.9, 6.6], lisse(c.p)), [0.45, 1.65, 0], 48, 0.5, 0.45, { flou: 0.15 })),
  P("s12p2", "« Pardon ?! »", 11, 5, (c) => { const s = dans(FRIGO2, RF2, [-0.42, 1.75, 1.4]); return v(m3([0.15, 1.95, 7.8], [0.1, 1.95, 7.2], lisse(c.p)), [0.16, s[1] - 0.1, s[2]], 48, 0.5, 0.42, { flou: 0.4 }); }),
  // 13. ET TOI ?
  P("s13p1", "elle baisse la cuillère ; le frigo referme sa porte et nous toise", 12, 0, (c) => { const k = lisse(Math.min(1, c.p * 1.25)); return vue(melCam(viser([-0.2, 1.9, 9.4], [0.3, 1.65, 0.3], 49, 0.5, 0.45), viser([-0.1, 1.85, 9.1], [0.3, 1.65, 0.3], 49, 0.5, 0.45), k), [-0.98, 1.7, 0.85], { flou: 0.2 }); }),
];
export { H };
