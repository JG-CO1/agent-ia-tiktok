/** « Hoquet » — les 32 plans. Règle : quand le monde est en pause, la caméra et Noé continuent TOUJOURS de bouger ; aucun mouvement n'est linéaire ; un gros plan sur trois. */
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
/** cadre de l'image 0, repris à la fin pour la boucle */
export const CAM0: Cam = viser([-0.08, 2.3, 1.95], [0.03, 2.04, -1.7], 48, 0.5, 0.46);

export const PLANS_HOQUET: PlanGen[] = [
  // 1. HIC = PAUSE
  P("s1p1", "serré : Noé, mains sur la bouche ; sauce, pois, chat et famille figés en l'air", 0, 0, (c) => vue(melCam(CAM0, viser([-0.2, 2.26, 1.6], [0.02, 2.04, -1.7], 47, 0.5, 0.45), lisse(c.p)), [0, 2, -1.7], { flou: 0.12, texte: 1 - k01(c.T, 1.12, 1.3) })),
  P("s1p2", "« Tout l'monde s'est mis en pause. » : la caméra tourne autour du monde figé", 0, 3, (c) => { const k = lisse(c.p); return v(cercle([0.1, 0, -1.5], mel(4.5, 5.3, k), mel(0.2, -0.16, k), mel(3.4, 2.95, k)), [0.05, 2.1, -1.6], 54, 0.5, 0.45, { flou: 0 }); }),
  // 2. MAMIE BLOQUÉE
  P("s2p1", "« J'te jure ! R'garde mamie. Bloquée. »", 1, 0, (c) => { const k = lisse(c.p); return v(m3([-0.75, 2.35, 2.2], [-1.15, 2.3, 1.75], k), [-1.46, 2.08, -2.1], 50, 0.5, 0.42, { flou: 0.45 }); }),
  P("s2p2", "« Même la sauce, elle attend. » : le doigt fait rouler une goutte", 1, 6, (c) => { const k = lisse(c.p); return v(m3([-0.5, 2.18, 0.9], [-0.42, 2.12, 0.62], k), m3([-0.12, 2.06, -1.6], [-0.18, 2.04, -1.5], k), 45, 0.52, 0.42, { flou: 0.75 }); }),
  // 3. LA TÉLÉCOMMANDE
  P("s3p1", "« J'crois qu'j'ai dormi sur la télécommande. » : la touche imprimée sur la joue", 2, 0, (c) => { const k = lisse(c.p); return v(m3([-1.3, 2.3, 1.3], [-1.6, 2.22, 0.9], k), [-2.42, 2.02, -1.8], 48, 0.5, 0.42, { flou: 0.6 }); }),
  P("s3p2", "« Bouge pas. » Hic : tout retombe d'un coup", 2, 6, (c) => { const e = E(N(c)), k = lisse(c.p); return v(plusV(cercle([0.05, 0, -0.9], mel(5.0, 4.6, k), mel(0.12, -0.04, k), mel(3.0, 2.85, k)), choc(c.T, e.h1 + 0.09, 0.05)), [0.02, 2.0, -1.2], 54, 0.5, 0.43, { flou: 0 }); }),
  P("s3p3", "« Tiens, mon grand. Mange. » ; le chat dans la salade", 2, 10, (c) => { const k = lisse(c.p); return v(m3([-0.95, 2.45, 2.0], [-0.72, 2.4, 1.6], k), m3([-0.52, 2.08, -2.0], [-0.5, 2.08, -2.0], k), 49, 0.5, 0.41, { flou: 0.15 }); }),
  // 4. RETOUR ARRIÈRE
  P("s4p1", "« Oh non. Retour arrière. » : tout remonte, d'en haut à droite", 3, 0, (c) => { const k = lisse(c.p); return v(cercle([0, 0, -0.9], mel(5.6, 5.0, k), mel(0.12, -0.08, k), mel(4.35, 3.9, k)), [0.05, 1.9, -1.0], 53, 0.5, 0.45, { flou: 0 }); }),
  P("s4p2", "« Mamie, elle vient d'dé-manger sa purée. »", 3, 6, (c) => { const k = lisse(c.p); return v(m3([1.0, 2.2, -0.78], [0.7, 2.12, -0.62], k), m3([-1.32, 2.0, -0.22], [-1.3, 1.96, -0.22], k), 45, 0.5, 0.41, { flou: 0.7 }); }),
  P("s4p3", "« J'oublierai jamais. » : entre ses doigts", 3, 12, (c) => { const k = lisse(c.p); return v(m3([0.25, 2.05, 0.95], [0.1, 2.05, 0.55], k), teteA(c, "noe", -0.04, H.bornes(N(c), "s4p3")[0] + 0.5), 45, 0.5, 0.42, { flou: 0.9 }); }),
  // 5. LA MOBYLETTE
  P("s5p1", "« Alors moi, en quatre-vingt-dix-huit… » : tonton guidonne", 4, 0, (c) => { const k = lisse(c.p); return v(m3([-0.1, 2.45, 1.5], [0.3, 2.45, 1.2], k), m3([0.98, 2.42, -2.3], [1.08, 2.44, -2.3], k), 50, 0.5, 0.41, { flou: 0.35 }); }),
  P("s5p2", "« …j'avais une mobylette… » : toute la table s'effondre", 4, 4, (c) => { const k = lisse(c.p); return v(m3([-0.3, 2.45, 8.2], [-0.24, 2.36, 7.6], k), [-0.52, 1.72, 0.5], 49, 0.5, 0.46, { flou: 0.05 }); }),
  P("s5p3", "« Pas la mobylette. »", 4, 7, (c) => { const k = lisse(c.p); return v(m3([0.4, 2.02, 0.95], [0.18, 2.0, 0.55], k), teteA(c, "noe", 0, H.bornes(N(c), "s5p3")[0] + 0.5), 45, 0.5, 0.42, { flou: 0.85 }); }),
  P("s5p4", "« Allez, l'hoquet. Allez, allez… » : il avale de l'air", 4, 10, (c) => { const k = lisse(c.p), q = teteA(c, "noe", 0, H.bornes(N(c), "s5p4")[0] + 0.3); return v(m3([-0.6, 2.12, 1.75], [-0.35, 2.2, 1.35], k), [q[0] + 0.15, q[1], q[2]], 48, 0.48, 0.42, { flou: 0.4 }); }),
  P("s5p5", "Hic : avance rapide ; le soleil traverse la fenêtre, « Et voilà ! »", 4, 14, (c) => { const k = lisse(c.p), e = E(N(c)); return v(plusV(m3([-0.75, 2.75, 3.6], [-0.1, 2.65, 2.75], k), secousse(c.T, 0.012 * (c.T > e.h3 && c.T < e.voila ? 1 : 0))), m3([0.68, 2.3, -2.1], [0.8, 2.38, -2.2], k), 54, 0.5, 0.42, { flou: 0.05 }); }),
  P("s5p6", "« Avance rapide. Merci, l'sang. »", 4, 19, (c) => { const k = lisse(c.p); return v(m3([-0.1, 2.2, 1.75], [-0.2, 2.14, 1.25], k), m3([-0.12, 1.94, -1.65], [-0.08, 1.96, -1.65], k), 47, 0.5, 0.42, { flou: 0.6 }); }),
  // 6. BOUH
  P("s6p1", "« Bon. Qui veut d'la… » : la chaise de Zoé est vide, la nappe bouge", 5, 0, (c) => { const k = lisse(c.p); return v(m3([2.35, 2.45, 1.7], [1.95, 2.38, 1.35], k), m3([-1.0, 1.98, 0.0], [-1.1, 1.98, -0.05], k), 48, 0.46, 0.41, { flou: 0.3 }); }),
  P("s6p2", "BOUH ! … Hic : tout le monde figé en plein sursaut", 5, 4, (c) => { const e = E(N(c)), d = N(c), k = k01(c.T, t(d, 5, 4) - 0.1, t(d, 5, 4) + 0.25), l = lisse(borne((c.T - e.h4) / 1.2)); return v(plusV(m3(m3([0.3, 2.5, 4.5], [0.08, 2.6, 3.9], k), [0.3, 2.7, 3.5], l), choc(c.T, t(d, 5, 4), 0.05)), m3([-0.05, 2.0, -1.8], [-0.12, 2.05, -1.85], k), 53, 0.5, 0.42, { flou: 0 }); }),
  // 7. PASSÉ
  P("s7p1", "« Elle m'a fait peur. C'est passé. » : à côté de Zoé suspendue", 6, 0, (c) => { const k = lisse(c.p); return v(m3([-3.35, 2.75, 1.25], [-3.2, 2.62, 0.9], k), [-1.84, 2.12, -1.9], 54, 0.5, 0.42, { flou: 0.4 }); }),
  P("s7p2", "« J'ai plus l'hoquet ! Attends. J'ai plus l'hoquet. »", 6, 6, (c) => { const at = t(N(c), 6, 9), k = lisse(c.p), z = k01(c.T, at + 0.05, H.bornes(N(c), "s7p2")[1]); return vue(melCam(viser(m3([-0.02, 2.26, 1.7], [-0.06, 2.22, 1.4], k), [0, 2.0, -1.7], 48, 0.5, 0.43), viser([-0.08, 2.08, 0.62], [0, 1.99, -1.7], 44, 0.5, 0.42), z), [0, 2, -1.7], { flou: mel(0.3, 0.9, z) }); }),
  P("s7p3", "« Et eux… ils sont en pause. » : la caméra recule, lui tout petit", 6, 13, (c) => { const k = lisse(c.p); return v(m3([0.1, 2.75, 3.4], [0.0, 4.05, 8.6], k), m3([0, 1.95, -1.4], [0, 1.75, -0.4], k), mel(52, 55, k), 0.5, 0.43, { flou: 0, vig: 0.2 }); }),
  // 8. TOUT ESSAYER
  P("s8p1", "« Wesh ! J'ai bu la tête en bas. »", 7, 0, (c) => { const k = lisse(c.p); return v(m3([0.35, 1.7, 7.1], [-0.15, 1.6, 6.8], k), [-3.45, 0.98, 5.95], 52, 0.5, 0.5, { flou: 0.2 }); }),
  P("s8p2", "« J'ai couru autour d'la table. »", 7, 8, (c) => { const k = lisse(c.p); return v(m3([0.55, 4.3, 9.75], [-0.35, 4.1, 9.55], k), m3([0.45, 1.4, 1.2], [-0.7, 1.4, 1.2], k), 61, 0.5, 0.43, { flou: 0 }); }),
  P("s8p3", "« J'ai r'tenu ma respiration. » : il gonfle, il vire au violet", 7, 13, (c) => { const k = lisse(c.p); return v(m3([-0.42, 2.1, 1.1], [-0.12, 2.06, 0.5], k), [0, 2.0, -1.7], 45, 0.5, 0.42, { flou: 0.85 }); }),
  P("s8p4", "« Rien ! » : en étoile sur le tapis, vu d'en haut", 7, 17, (c) => { const k = lisse(c.p); return v(m3([0.35, 4.55, 7.1], [0.55, 4.75, 7.25], k), [0.35, 0.35, 6.75], 50, 0.5, 0.42, { flou: 0 }); }),
  // 9. LE SILENCE, AVEC MAMIE
  P("s9p1", "« Alors j'me suis assis à côté d'mamie. »", 8, 0, (c) => { const k = lisse(c.p); return v(m3([3.35, 2.5, 2.1], [2.85, 2.42, 1.85], k), m3([-1.4, 1.92, 0.42], [-1.4, 1.94, 0.4], k), 48, 0.5, 0.42, { flou: 0.45, vig: 0.2 }); }),
  P("s9p2", "« Franchement… j'l'avais jamais r'gardée aussi longtemps. » : le pouce enlève la farine", 8, 7, (c) => { const k = lisse(c.p); return v(m3([0.62, 2.12, -1.22], [0.4, 2.08, -1.08], k), m3([-1.3, 1.98, -0.2], [-1.3, 1.98, -0.2], k), 45, 0.5, 0.42, { flou: 0.9, vig: 0.22 }); }),
  P("s9p3", "« Elle sourit tout l'temps, en fait. »", 8, 13, (c) => { const k = lisse(c.p), q = teteA(c, "noe", 0, H.bornes(N(c), "s9p3")[0] + 0.5); return v(m3([0.8, 2.12, 2.05], [0.5, 2.08, 1.82], k), q, 44, 0.5, 0.42, { flou: 0.9, vig: 0.22 }); }),
  // 10. LA SAUCE
  P("s10p1", "un tout petit hic… « …sauce ? »", 9, 0, (c) => { const k = lisse(c.p); return v(m3([2.6, 2.85, 2.25], [2.35, 2.78, 2.1], k), m3([-1.4, 1.94, 0.36], [-1.4, 1.94, 0.38], k), 47, 0.5, 0.42, { flou: 0.4, vig: 0.16 }); }),
  P("s10p2", "« Moi, mamie. » : il tend son assiette", 9, 3, (c) => { const k = lisse(c.p); return v(m3([0.95, 2.3, 2.2], [0.72, 2.25, 1.95], k), m3([-1.35, 1.92, 0.95], [-1.3, 1.92, 0.9], k), 47, 0.5, 0.41, { flou: 0.65 }); }),
  P("s10p3", "« J'en veux plein. » : la vague de sauce", 9, 5, (c) => { const e = E(N(c)), k = lisse(c.p); return v(plusV(m3([0.15, 3.2, 6.6], [0.3, 3.65, 7.6], k), secousse(c.T, 0.035 * k01(c.T, e.eff, e.eff + 0.1))), [0, 1.85, 0.3], 55, 0.5, 0.42, { flou: 0 }); }),
  // 11. ET TOI ?
  P("s11p1", "« Et toi, t'appuierais sur quelle touche ? » … Hic : retour à l'image 0", 10, 0, (c) => { const e = E(N(c)), d = N(c), [a] = H.bornes(d, "s11p1"), k = lisse(borne((c.T - a) / (e.h6 - a))), r = k01(c.T, e.h6 + 0.05, e.boucle - 0.05); return vue(melCam(viser(m3([-0.42, 2.4, 2.4], [-0.3, 2.3, 2.0], k), m3([-0.14, 2.06, -1.8], [-0.1, 2.06, -1.8], k), 50, 0.5, 0.43), CAM0, r), [0, 2, -1.7], { flou: mel(0.35, 0.12, r) }); }),
];
void PI; void NOE0; void NOE_S; void TON0;
