/** « La salle d'arcade » (arcade-souvenir) — les plans : coupes sur les mots, deux enfants entiers dans le cadre, la borne qui les regarde. */
import type { PlanGen } from "../../types";
import type { EtatA } from "../atelier/Scene";
import { N } from "../atelier/temps";
import { P, secousse, viser, type Cam } from "../cam";
import { suit } from "../physique/mouvement";
import { ATTENTE, E, EC, PI, k01, lisse, mel, solEsc, trajets, type V3 } from "./histoire";

type O = { flou?: number; texte?: number; focus?: number; vig?: number; chaud?: number; sat?: number; bloom?: number; expo?: number };
function vue(cam: Cam, sujet: V3, o: O = {}): EtatA {
  const q = o.flou ?? 0.08, d = o.focus ?? Math.hypot(cam.pos[0] - sujet[0], cam.pos[1] - sujet[1], cam.pos[2] - sujet[2]);
  return { cam, texte: o.texte, cine: { focus: d, ouverture: mel(0.0002, 0.0016, q), flou: mel(0.003, 0.0105, q), chaud: o.chaud ?? 0.0, sat: o.sat ?? 1.12, contraste: 1.05, bloom: o.bloom ?? 0.3, seuil: 1.35, vignette: o.vig ?? 0.15, ao: 1.0, expo: o.expo ?? 1.1 } };
}
type C = { t: number; p: number; T: number; d?: number; data?: unknown };
/** Caméra autour d'un sujet : angle (degrés, + = vers la droite), distance au sol, hauteur. */
const au = (s: V3, a: number, d: number, y: number): V3 => [s[0] + Math.sin((a * PI) / 180) * d, y, s[2] + Math.cos((a * PI) / 180) * d];
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** `a`, `d`, `y` : [début, fin] du mouvement ; `s` : sujet visé, placé en (sx, sy). */
const v = (k: number, s: V3, a: [number, number], d: [number, number], y: [number, number], fov: number, sx = 0.5, sy = 0.5, o: O = {}): EtatA => { const p = au(s, mel(a[0], a[1], k), mel(d[0], d[1], k), mel(y[0], y[1], k)); return vue(viser(p, s, fov, sx, sy), s, o); };
/** Démarre vite puis se pose (jamais un mouvement linéaire). */
const pose = (c: { t: number }, s = 0.6): number => 1 - (1 - Math.min(1, Math.max(0, c.t) / s)) ** 3;
const e = (c: C) => E(N(c as never));
const dbl = (c: C, base: EtatA, amp: number): EtatA => (amp <= 0 ? base : { ...base, cam: { ...base.cam, pos: plus(base.cam.pos as V3, secousse(c.T, amp)) } });

export const PLANS_ARCADE: PlanGen[] = [
  // 0. J'AI PAYÉ AVEC UN SOUVENIR
  P("gomme", "un bout d'anniversaire s'étire entre sa main et la borne comme un chewing-gum, claque, disparaît", 0, 0, (c) => { const k = pose({ t: c.t + 0.08 }, 0.9); return dbl(c, v(k, [0.2, 1.75, 0.0], [17, 3], [10.7, 8.9], [2.6, 2.1], 45, 0.485, 0.595, { texte: 1 }), 0.05 * Math.exp(-Math.abs(c.T - e(c).clac) / 0.08)); }),
  P("mache", "la borne mâche ; ses lampes montent et descendent", 0, 3, (c) => { const k = pose(c, 0.7); return v(k, [0.08, 1.95, 0.0], [10, 13], [9.4, 9.1], [1.8, 1.8], 45, 0.47, 0.585, { texte: 1 - k01(c.T, 1.3, 1.5) }); }),
  P("cherche", "il se gratte la tête : quel souvenir ? il ne trouve pas", 0, 5, (c) => { const k = lisse(c.p); return v(k, [0.72, 1.55, 0.7], [-8, -3], [6.7, 6.2], [2.0, 1.9], 45, 0.47, 0.47); }),
  // 1. LA SALLE
  P("escalier", "l'escalier qui descend, l'enseigne ; du jour en haut, des néons en bas", 1, 0, (c) => { const k = lisse(c.p), m = suit(trajets(N(c as never)).descend, c.T, EC, solEsc).p, s: V3 = [0.02, mel(2.75, 1.95, k), mel(-1.6, 0.6, k)]; void m; return v(k, s, [3, -2], [10.6, 8.6], [2.2, 2.1], 46, 0.5, 0.48, { flou: 0.02 }); }),
  P("non", "elle ne veut pas de pièces : la borne fait non, puis lui montre la vitre", 1, 9, (c) => { const k = pose(c, 0.8); return v(k, [0.0, 1.8, -0.1], [2, 7], [8.8, 8.2], [2.2, 2.2], 45, 0.48, 0.48); }),
  P("trois", "trois mains sur trois vitres, trois petites lumières qui partent", 1, 14, (c) => { const k = lisse(c.p); return v(k, [0.0, 1.5, -0.6], [6, 12], [10.6, 9.8], [3.9, 3.5], 46, 0.5, 0.5, { flou: 0.02 }); }),
  // 2. DES PETITS
  P("petits", "au début : une petite boule pâle quitte sa main", 2, 0, (c) => { const k = lisse(c.p); return v(k, [-0.05, 1.75, -0.2], [6, 10], [8.4, 7.8], [2.4, 2.3], 45, 0.48, 0.48); }),
  P("mardi", "un mardi : un parapluie, un arrêt de bus", 2, 6, (c) => { const k = pose(c, 0.6); return v(k, [0.72, 1.55, 1.2], [-10, -6], [6.9, 6.4], [1.9, 1.9], 44, 0.46, 0.47, { flou: 0.16 }); }),
  P("maths", "un contrôle de maths : quatre sur vingt", 2, 8, (c) => { const k = pose(c, 0.6); return v(k, [0.62, 1.55, 1.05], [4, 0], [6.8, 6.3], [1.7, 1.75], 44, 0.46, 0.47, { flou: 0.16 }); }),
  P("brocoli", "le goût des brocolis", 2, 12, (c) => { const k = pose(c, 0.6); return v(k, [0.66, 1.55, 1.15], [-14, -9], [6.8, 6.3], [2.0, 1.95], 44, 0.46, 0.47, { flou: 0.16 }); }),
  P("debarras", "bon débarras : il lui dit au revoir, elle rote un peu de lumière", 2, 16, (c) => { const k = pose(c, 0.7); return v(k, [0.2, 1.7, 0.5], [2, 6], [8.6, 8.2], [2.0, 2.0], 45, 0.48, 0.48); }),
  // 3. LE RECORD — Naël joue à la borne d'à côté
  P("joue", "le record est là, tout près ; à la borne d'à côté, un garçon joue", 3, 0, (c) => { const k = lisse(c.p); return v(k, [0.4, 1.75, -0.5], [6, 2], [10.2, 9.5], [2.3, 2.2], 45, 0.5, 0.48, { flou: 0.02 }); }),
  P("score", "le score grimpe, plus que quelques points", 3, 4, (c) => { const k = lisse(c.p); return v(k, [-0.12, 2.1, -0.3], [14, 11], [7.8, 6.7], [2.1, 2.3], 45, 0.47, 0.48, { flou: 0.05 }); }),
  P("demande", "tout s'arrête ; elle se penche : « UN PLUS GROS ? »", 3, 9, (c) => { const k = lisse(k01(c.T, e(c).fige3, e(c).demande)); return v(k, [-0.12, 2.0, -0.2], [12, 8], [7.7, 6.6], [2.2, 2.0], 45, 0.47, 0.48, { flou: 0.05 }); }),
  // 4. OUI
  P("doigt", "le doigt hésite entre NON et OUI, et appuie", 4, 0, (c) => { const k = pose(c, 0.5); return v(k, [0.42, 1.5, 0.15], [-16, -12], [3.9, 3.4], [3.1, 2.9], 40, 0.5, 0.48, { flou: 0.18 }); }),
  P("oui", "une boule dorée, énorme, éclaire tout le plafond ; il ne la regarde pas, il regarde le score", 4, 2, (c) => { const k = lisse(c.p); return v(k, [0.55, 2.45, -0.3], [4, 0], [8.9, 9.6], [1.5, 1.35], 48, 0.5, 0.5, { flou: 0.0, bloom: 0.36 }); }),
  // 5. RECORD BATTU
  P("battu", "record battu : il saute", 5, 0, (c) => { const k = pose(c, 0.5); return v(k, [0.42, 1.85, 0.0], [6, 3], [9.8, 9.2], [1.9, 1.8], 46, 0.5, 0.49); }),
  P("lumieres", "des lumières partout, des confettis", 5, 3, (c) => { const k = lisse(c.p); return v(k, [0.55, 2.3, -0.3], [-3, 2], [9.9, 9.3], [1.7, 1.6], 47, 0.5, 0.5, { flou: 0.0 }); }),
  P("crie", "le garçon d'à côté accourt, lui prend l'épaule, crie son nom", 5, 7, (c) => { const k = lisse(k01(c.T, c.T - c.t, e(c).epaule)); return v(k, [mel(1.6, 1.84, k), 1.65, 0.3], [-2, 1], [9.6, 7.7], [2.1, 2.0], 45, 0.5, 0.47); }),
  P("inconnu", "tout le son tombe : « On se connaît ? »", 5, 18, (c) => { const k = lisse(c.p); return v(k, [1.9, 1.62, 0.35], [2, 4], [7.2, 6.9], [2.0, 1.95], 45, 0.5, 0.47, { flou: 0.18 }); }),
  // 6. IL N'A PAS RI
  P("pasri", "le visage du garçon : le sourire tombe", 6, 0, (c) => { const k = lisse(c.p); return v(k, [2.64, 1.88, 0.3], [-24, -22], [4.3, 3.8], [2.0, 1.98], 38, 0.52, 0.42, { flou: 0.35 }); }),
  P("regarde", "il regarde l'écran : deux petits, un seau sur la tête, une cabane", 6, 6, (c) => { const k = lisse(c.p); return v(k, [0.86, 1.85, 0.0], [0, -3], [10.8, 10.4], [2.0, 2.0], 45, 0.5, 0.48, { flou: 0.03 }); }),
  P("pixels", "pixel après pixel, la cabane file dans la fente", 6, 8, (c) => { const k = lisse(c.p); return v(k, [mel(0.32, 0.3, k), 2.1, 0.0], [2, 4], [9.2, 8.8], [2.0, 2.1], 45, 0.5, 0.47, { flou: 0.05 }); }),
  P("compris", "il regarde Côme : il a compris avant lui", 6, 15, (c) => { const k = lisse(c.p); return v(k, [2.0, 1.62, 0.5], [-4, 0], [7.6, 7.2], [2.0, 1.95], 45, 0.5, 0.47, { flou: 0.18 }); }),
  // 7. « C'EST PAS GRAVE. BOUGE PAS. »
  P("bouge", "« C'est pas grave. Bouge pas. »", 7, 0, (c) => { const k = lisse(c.p); return v(k, [1.92, 1.62, 0.5], [0, 3], [7.2, 6.9], [2.0, 1.95], 45, 0.5, 0.47, { flou: 0.16 }); }),
  P("assis", "il s'assoit devant la borne, remonte sa manche, pose la main", 7, 5, (c) => { const k = lisse(c.p); return v(k, [0.66, 1.72, 0.3], [-2, 0], [10.2, 9.9], [2.2, 2.1], 45, 0.5, 0.48, { flou: 0.04 }); }),
  ...(["h1", "h2", "h3", "h4"] as const).map((n, i) => P(n, `une heure, image ${i + 1} : une boule dorée de plus, un sourire de moins`, 7, [13, 16, 18, 20][i], (c) => { const k = pose(c, 0.5); return v(k, [0.76, 1.75, 0.3], [0, 1], [10.2, 10.0], [2.2, 2.2], 45, 0.5, 0.48, { flou: 0.02 }); })),
  // 8. ET PUIS TOUT EST REVENU
  P("tousse", "la borne cale, tousse…", 8, 0, (c) => { const k = lisse(c.p); return dbl(c, v(k, [0.66, 1.85, 0.3], [1, 1], [10.1, 9.8], [1.9, 1.8], 45, 0.5, 0.48), 0.03 * Math.max(...e(c).toux.map((x) => (c.T > x ? Math.exp(-(c.T - x) / 0.12) : 0)))); }),
  P("effet", "…et rend tout : des centaines de lucioles dorées tournent autour de lui, le plafond les double", 8, 3, (c) => { const k = lisse(c.p); return v(k, [mel(0.95, 1.5, k), mel(2.35, 2.5, k), 0.5], [2, -4], [9.4, 7.9], [1.35, 1.2], 49, 0.5, 0.5, { flou: 0.0, bloom: 0.42 }); }),
  P("poitrine", "elles entrent dans sa poitrine, une par une", 8, 11, (c) => { const k = lisse(c.p); return v(k, [mel(1.4, 1.42, k), mel(1.85, 1.68, k), 0.5], [-5, -8], [7.9, 7.2], [1.8, 1.9], 46, 0.5, 0.48, { flou: 0.05, bloom: 0.4 }); }),
  P("nael", "« Naël ! »", 8, 19, (c) => { const k = pose(c, 0.6); return v(k, [1.35, 1.65, 0.2], [4, 0], [8.0, 7.1], [2.0, 1.95], 45, 0.5, 0.47, { flou: 0.06 }); }),
  // 9. POLIMENT
  P("retourne", "il se retourne, il sourit : un gentil sourire d'inconnu ; derrière lui, l'écran s'éteint", 9, 0, (c) => { const k = lisse(c.p); return v(k, [mel(0.95, 1.2, k), 1.68, 0.1], [2, 5], [8.2, 7.3], [2.05, 2.0], 45, 0.5, 0.475, { flou: 0.05 }); }),
  P("connait", "« On se connaît ? »", 9, 7, (c) => { const k = lisse(c.p); return v(k, [1.42, 1.62, 0.45], [6, 3], [6.6, 6.2], [2.0, 1.95], 45, 0.5, 0.47, { flou: 0.18 }); }),
  // 10. LES SIENS
  P("paye", "on revoit sa main sur la vitre", 10, 0, (c) => { const k = lisse(c.p); return v(k, [0.05, 1.7, 0.0], [2, 4], [7.6, 7.2], [2.2, 2.1], 45, 0.48, 0.48, { flou: 0.05, sat: 0.96, chaud: 0.06, vig: 0.24 }); }),
  P("sien", "Côme regarde le pansement de l'autre…", 10, 5, (c) => { const k = lisse(c.p); return v(k, [1.92, 1.6, 0.55], [-3, 0], [7.1, 6.8], [2.0, 1.9], 45, 0.5, 0.47, { flou: 0.18 }); }),
  P("pansements", "…puis le sien : le même", 10, 10, (c) => { const k = lisse(c.p); return v(k, [1.9, 1.58, 0.6], [0, 3], [6.8, 6.6], [1.95, 1.85], 45, 0.5, 0.47, { flou: 0.22 }); }),
  // 11. « SALUT. MOI, C'EST CÔME. »
  P("tend", "il s'essuie les yeux, il tend la main", 11, 0, (c) => { const k = lisse(c.p); return v(k, [1.7, 1.6, 0.55], [3, 0], [6.7, 6.4], [2.0, 1.9], 45, 0.5, 0.47, { flou: 0.16 }); }),
  P("cabanes", "« T'aimes les cabanes ? » Sous la borne, une dernière petite boule s'allume", 11, 9, (c) => { const k = lisse(c.p); return v(k, [mel(1.76, 1.6, k), mel(1.5, 1.35, k), 0.7], [0, -3], [7.0, 7.6], [1.7, 1.25], 45, 0.5, 0.45, { flou: 0.04 }); }),
  // 12. ET TOI ?
  P("jardin", "le jardin, soleil bas : eux deux, un seau sur la tête, une planche de travers", 12, 0, (c) => { const k = lisse(Math.min(1, c.t / 3.4)); return v(k, [0.03, 1.75, 0.3], [-5, 2], [9.0, 8.4], [1.9, 1.8], 45, 0.5, 0.48, { flou: 0.05, chaud: 0.05, bloom: 0.2, vig: 0.12 }); }),
];
