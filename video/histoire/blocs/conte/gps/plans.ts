/** Humour-gps — les plans : coupes sur les mots, les gens ENTIERS avec leur flèche, chaque plan bouge. */
import type { CtxGen, PlanGen } from "../../types";
import { P, secousse, viser, type Cam } from "../cam";
import { N } from "../atelier/temps";
import type { EtatA } from "../atelier/Scene";
import { fen, k01, lisse, mel, type V3 } from "../fleurs/poses";
import { trouve } from "./acteurs";
import { E, ZM } from "./histoire";
import { poursuite } from "./jeu";

type O = { flou?: number; texte?: number; fx?: EtatA["fx"]; focus?: number; vig?: number; /** composition basse (place pour l'accroche) */ bas?: boolean };
/** `flou` 0 = tout net, 1 = fond très doux. */
function vue(cam: Cam, sujet: V3, o: O = {}): EtatA {
  const q = o.flou ?? 0.35, d = o.focus ?? Math.hypot(cam.pos[0] - sujet[0], cam.pos[1] - sujet[1], cam.pos[2] - sujet[2]);
  return { cam, texte: o.texte, fx: o.fx, cine: { focus: d, ouverture: mel(0.0002, 0.0016, q), flou: mel(0.003, 0.0105, q), chaud: 0.05, sat: 1.2, contraste: 1.08, bloom: 0.14, seuil: 1.9, vignette: o.vig ?? 0.12, ao: 1.0 } };
}
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const v = (pos: V3, s: V3, fov: number, sx = 0.5, sy = 0.54, o: O = {}): EtatA => vue(viser(pos, s, fov, sx, o.bas ? sy : sy - 0.07), s, o);
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** Petit choc de caméra à `t0`. */
const coup = (T: number, t0: number, a = 0.06): V3 => secousse(T, a * fen(T, t0, t0 + 0.02, t0 + 0.08, t0 + 0.3));
const L = (c: { p: number }): number => lisse(c.p);
/** Les virages : la caméra, plus haute, garde Kenza et sa flèche au milieu, avec du retard. */
function suitVirage(c: CtxGen, a: V3, b: V3): EtatA { const d = N(c), n = 7; let x = 0, z = 0; for (let i = 0; i < n; i++) { const t = c.T - 0.6 + i * 0.12, k = trouve(d, Math.max(E(d).c("veux") + 0.01, Math.min(E(d).fc("gauche") - 0.02, t)), "kenza")!.p, f = poursuite(d, t).p; x += (0.55 * k[0] + 0.45 * f[0]) / n; z += (0.55 * k[2] + 0.45 * f[2]) / n; } const p = m3(a, b, lisse(c.p)); return v([x * 0.75 + p[0], p[1], z + p[2]], [x * 0.85, 1.25, z], 50, 0.5, 0.54, { flou: 0.05 }); }

export const PLANS_GPS: PlanGen[] = [
  // 1. LA BÊTISE
  P("chienrond", "en plein élan, le doigt vers le chien rond ; sous ses pieds, sa flèche barrée de rouge", 0, 0, (c) => { const T = c.T, k = lisse(T / 0.52); return v(m3([1.7, 6.4, 7.0], [-0.1, 2.15, 7.7 + 0.25 * k01(T, 0.5, 1.1)], k), m3([-0.12, 0.85, 0.4], [0.04, 1.5, 0.3], k), 50, 0.5, mel(0.57, 0.56, k), { flou: 0.2, texte: 1 - k01(T, 0.98, 1.12), bas: true }); }),
  P("stop", "la flèche se met en travers, bras ouverts : BÊTISE : 1 M", 0, 3, (c) => { const e = E(N(c)); return v(plus(m3([-0.65, 1.95, 9.3], [-0.1, 1.9, 8.75], L(c)), coup(c.T, e.m1, 0.05)), [0.14, 1.6, 0.4], 50, 0.5, 0.55, { flou: 0.25 }); }),
  P("pasvrai", "« Même pas vrai ! » : la flèche la retient par le blouson", 0, 8, (c) => v(m3([0.5, 1.75, 8.8], [0.05, 1.8, 8.4], L(c)), [0.02, 1.55, 0.5], 50, 0.5, 0.55, { flou: 0.35 })),
  P("wesh", "« Wesh, il a grossi ton chien ! »", 0, 12, (c) => { const e = E(N(c)), k = k01(c.T, e.grossi - 0.1, e.chien); return v(plus(m3([-0.5, 1.9, 8.7], [0.35, 1.8, 8.4], k), coup(c.T, e.grossi, 0.05)), m3([0.05, 1.6, 0.2], [0.12, 1.6, 0.2], k), 50, 0.5, 0.55, { flou: 0.2 }); }),
  P("arrivee", "« Vous êtes arrivée » : le drapeau à ses pieds, le chien boude", 0, 19, (c) => { const e = E(N(c)); return v(plus(m3([0.25, 2.3, 8.8], [-0.05, 1.95, 8.1], L(c)), coup(c.T, e.drapeau, 0.06)), [-0.02, 1.5, 0.4], 50, 0.5, 0.54, { flou: 0.2 }); }),
  // 2. DANS MA VILLE
  P("ville", "la rue : chacun sa flèche sage, elle et la sienne qui boite", 1, 0, (c) => { const a = trouve(N(c), c.T, "kenza")!; return v([a.p[0] + 0.55 - 0.3 * c.p, 2.15, a.p[2] + 7.1 - 0.4 * c.p], [a.p[0] + 0.45, 1.6, a.p[2]], 50, 0.5, 0.55, { flou: 0.05 }); }),
  P("volant", "« Pas pour la route » : le volant part par-dessus l'épaule", 1, 8, (c) => v(m3([0.35, 1.85, 7.0], [0.0, 1.8, 6.6], L(c)), [0.02, 1.65, 0.6], 50, 0.5, 0.55, { flou: 0.3 })),
  P("ballet", "« Pour la VIE » : vu d'en haut, cent flèches qui se croisent sans se cogner", 1, 13, (c) => { const k = lisse(c.p); return vue({ pos: m3([1.2, 10.5, 6.4], [1.2, 19.5, 6.6], k), look: m3([1.2, 0.8, 1.3], [1.2, 0, 1.9], k), fov: 50 }, [1.2, 0, 1.2], { flou: 0, vig: 0.08 }); }),
  // 3. KÉVIN
  P("kevin", "Kévin écoute le sien", 2, 0, (c) => { const a = trouve(N(c), c.T, "kevin")!, k = k01(c.T, E(N(c)).c("kevin"), E(N(c)).c("kevin") + 1.6); return v(m3([-0.2, 1.95, 8.8], [0.3, 1.8, 8.3], k), m3([(a.p[0] - 1.25) / 2, 1.7, 0], [-0.1, 1.7, 0.3], k), 50, 0.5, 0.55, { flou: 0.15 }); }),
  P("billet", "avant midi, vingt euros", 2, 6, (c) => v(m3([0.7, 1.7, 6.6], [0.05, 1.85, 6.2], L(c)), [0.0, 1.75, 0.1], 50, 0.5, 0.56, { flou: 0.05 })),
  P("chiot", "un chiot", 2, 13, (c) => v(m3([-0.4, 1.9, 6.2], [0.1, 1.8, 5.7], L(c)), [0.0, 1.75, 0.1], 50, 0.5, 0.56, { flou: 0.05 })),
  P("amour", "et l'amour", 2, 15, (c) => v(m3([0.45, 1.85, 7.6], [0.0, 1.8, 7.0], L(c)), [0.0, 1.75, 0.1], 50, 0.5, 0.56, { flou: 0.05 })),
  P("merci", "« Merci GPS ! » : l'éclat sur les dents", 2, 17, (c) => { const e = E(N(c)); return v(plus(m3([0.5, 1.8, 8.4], [0.12, 1.8, 7.7], L(c)), coup(c.T, e.eclat, 0.02)), [0.12, 1.75, 0.5], 50, 0.5, 0.55, { flou: 0.15 }); }),
  // 4. LE MIEN
  P("mien", "la sienne n'en peut plus", 3, 0, (c) => v(m3([-0.45, 1.65, 7.9], [0.15, 1.8, 7.4], L(c)), [0.04, 1.55, 0.6], 50, 0.5, 0.55, { flou: 0.25 })),
  P("supplie", "« Ne répondez pas à ce message »", 3, 8, (c) => v(m3([0.6, 1.85, 7.1], [0.2, 1.8, 6.5], L(c)), [-0.02, 1.6, 0.7], 50, 0.5, 0.55, { flou: 0.3 })),
  P("pouce", "le pouce approche ; derrière, elle supplie", 3, 14, (c) => v(m3([0.12, 1.85, 5.0], [0.0, 1.85, 4.6], L(c)), [0, 1.75, 0], 44, 0.5, 0.5, { flou: 0.4, focus: 2.6 })),
  P("repondu", "elle a répondu : la flèche se cache les yeux", 3, 17, (c) => { const e = E(N(c)); return v(plus(m3([-0.3, 1.8, 6.4], [0.05, 1.95, 7.2], L(c)), coup(c.T, e.envoi, 0.03)), [-0.02, 1.7, 0.7], 50, 0.5, 0.55, { flou: 0.25 }); }),
  // 5. LA SOUPE
  P("soupe", "la salle à manger de Mamie : « Goûtez la soupe »", 4, 0, (c) => v(m3([0.75, 2.25, 8.2], [0.3, 2.1, 7.7], L(c)), [0.02, 1.7, 0.0], 50, 0.5, 0.55, { flou: 0.1 })),
  P("cestbon", "derrière Mamie, la flèche brandit la réponse : C'EST BON !", 4, 3, (c) => { const e = E(N(c)); return v(plus(m3([-0.4, 1.95, 7.3], [0.0, 2.05, 7.9], L(c)), coup(c.T, e.ecriteau + 0.2, 0.03)), [0.02, 1.95, -0.2], 50, 0.5, 0.55, { flou: 0.0 }); }),
  P("special", "« C'est… spécial ! »", 4, 7, (c) => v(m3([0.35, 2.0, 8.3], [-0.05, 1.9, 7.5], L(c)), m3([-0.06, 1.9, 0], [-0.06, 1.8, 0.1], L(c)), 50, 0.5, 0.55, { flou: 0.1 })),
  P("recalcul", "« Recalcul… » : la flèche se dégonfle", 4, 10, (c) => v(m3([-0.55, 1.8, 6.9], [-0.15, 1.85, 7.3], L(c)), [0.0, 1.75, -0.1], 50, 0.5, 0.55, { flou: 0.05 })),
  P("laser", "« SPÉCIAL ?! » : la soupe s'arrête en l'air", 4, 11, (c) => { const e = E(N(c)), k = k01(c.T, e.laser - 0.1, e.laser + 0.25); return v(plus(m3([0.65, 1.7, 8.4], [0.2, 1.65, 7.8], k), coup(c.T, e.laser, 0.09)), [0.05, 1.7, 0.1], 50, 0.5, 0.55, { flou: 0.25, vig: mel(0.12, 0.3, k) }); }),
  // 6. J'FAIS C'QUE J'VEUX
  P("demitour", "FAITES DEMI-TOUR", 5, 0, (c) => { const a = trouve(N(c), c.T, "kenza")!; return v([0.55 - 0.7 * c.p, 1.9, a.p[2] + 8.4], [0.12, 1.85, a.p[2]], 50, 0.5, 0.56, { flou: 0.1 }); }),
  P("non", "« Non, gros ! »", 5, 5, (c) => { const e = E(N(c)); return v(plus(m3([-0.45, 1.75, 7.7], [-0.1, 1.75, 7.3], L(c)), coup(c.T, e.non + 0.05, 0.05)), [0.04, 1.7, 0.5], 50, 0.5, 0.55, { flou: 0.3 }); }),
  P("veux", "« J'fais c'que j'veux » : à gauche, encore à gauche", 5, 8, (c) => suitVirage(c, [-0.2, 3.3, 8.3], [0.25, 3.7, 8.3])),
  P("gauche", "« J'prends à gauche ! » : elle y laisse une chaussure", 5, 12, (c) => suitVirage(c, [-3.3, 4.3, 6.9], [-2.0, 4.0, 8.1])),
  // 7. LA FONTAINE
  P("bassin", "« À gauche, c'est la… »", 6, 0, (c) => { const a = trouve(N(c), c.T, "kenza")!, x = Math.max(-1.9, a.p[0] - 0.35); return v([x + 1.7 - 0.5 * c.p, 2.2, 8.6], [x + 0.12, 1.6, 0.9], 50, 0.5, 0.55, { flou: 0.12 }); }),
  P("fontaine", "LA GERBE : tout s'arrête, elle est dans chaque goutte", 6, 4, (c) => { const e = E(N(c)), k = k01(c.T, e.plouf - 0.05, e.plouf + 0.3); return v(plus(m3([0.5, 1.9, 7.2], [-0.1 - 0.5 * c.p, 1.95, 9.7 - 0.4 * c.p], k), coup(c.T, e.plouf, 0.12)), m3([-0.5, 1.6, 0.8], [-0.5, 2.1, 0.8], k), 50, 0.5, 0.55, { flou: 0.15 }); }),
  P("trempee", "tout retombe : « J'étais trempée, chef »", 6, 5, (c) => { const e = E(N(c)); return v(plus(m3([-0.45, 1.95, 9.3], [-0.65, 1.85, 8.5], lisse(c.p * 1.3)), coup(c.T, e.retombe + 0.45, 0.05)), m3([-0.52, 1.95, 0.9], [-0.74, 1.85, 0.9], lisse(c.p * 1.3)), 50, 0.5, 0.55, { flou: 0.25 }); }),
  P("ditbien", "« Je l'avais dit » : au sec, sous son parapluie", 6, 8, (c) => v(m3([0.65, 1.8, 8.6], [0.3, 1.85, 8.2], L(c)), [0.3, 1.85, 1.6], 50, 0.5, 0.56, { flou: 0.2 })),
  // 8. ÉTEINT
  P("eteint", "« J'l'ai éteint. Direct. »", 7, 0, (c) => { const e = E(N(c)); return v(plus(m3([0.3, 1.9, 9.9], [-0.1, 1.85, 9.6], L(c)), coup(c.T, e.appuie, 0.04)), [0.0, 1.65, 2.85], 50, 0.5, 0.55, { flou: 0.25 }); }),
  P("plusrien", "plus rien : la ville paraît immense", 7, 4, (c) => { const e = E(N(c)), k = lisse((c.T - e.c("plusrien") - 0.15) / 2.7); return v(m3([-0.7, 1.9, 9.0], [-0.5, 7.6, 17.2], k), m3([-0.7, 1.65, 2.8], [-0.35, 1.6, 1.0], k), 50, 0.5, mel(0.55, 0.62, k), { flou: 0 }); }),
  // 9. PERDUE
  P("perdue", "SIGNAL PERDU", 8, 0, (c) => { const a = 0.55 * Math.sin((c.T - E(N(c)).c("perdue")) * 1.5 - 0.6); return v([6.8 * Math.sin(a) * 0.5, 1.95, 7.9 - 0.4 * c.p], [0, 1.95, 0.9], 50, 0.5, 0.56, { flou: 0.1 }); }),
  P("concert", "la ruelle s'ouvre comme un livre", 8, 6, (c) => v(m3([0.35, 1.9, 7.3], [0.15, 2.0, 8.1], L(c)), m3([-0.3, 1.8, 0], [0.05, 1.85, -0.4], L(c)), 50, 0.5, 0.55, { flou: 0 })),
  P("crepe", "la meilleure crêpe d'ma vie", 8, 11, (c) => v(m3([0.1, 1.85, 8.0], [0.45, 1.8, 7.6], L(c)), [0.64, 1.75, 0.2], 50, 0.5, 0.55, { flou: 0.15 })),
  P("fille", "une fille perdue comme elle, le plan à l'envers", 8, 16, (c) => v(m3([-0.55, 1.85, 7.9], [0.1, 1.9, 8.2], L(c)), [-0.02, 1.7, 0.6], 50, 0.5, 0.55, { flou: 0.2 })),
  // 10. OÙ ÉTIEZ-VOUS
  P("rallume", "« Le soir, j'le rallume »", 9, 0, (c) => v(m3([0.45, 1.75, 7.3], [0.1, 1.8, 7.0], L(c)), [-0.2, 1.65, 0.9], 50, 0.5, 0.55, { flou: 0.35 })),
  P("ouetiez", "« OÙ ÉTIEZ-VOUS ?! »", 9, 4, (c) => { const e = E(N(c)); return v(plus(m3([-0.3, 1.7, 8.1], [-0.1, 1.75, 8.5], L(c)), coup(c.T, e.surgit + 0.05, 0.1)), [0.0, 1.95, 0.4], 50, 0.5, 0.55, { flou: 0.2 }); }),
  P("inquiete", "elle la serre dans ses pointes", 9, 7, (c) => v(m3([0.5, 1.9, 7.6], [0.1, 1.95, 7.0], L(c)), [0.02, 1.95, 0.6], 50, 0.5, 0.55, { flou: 0.3 })),
  // 11. DEMAIN
  P("demain", "« Demain… tournez où vous voulez »", 10, 0, (c) => v(m3([-0.5, 2.4, 8.2], [0.1, 2.0, 7.8], L(c)), [0.04, 1.6, 0.8], 50, 0.5, 0.55, { flou: 0.2 })),
  // elle fronce les sourcils ; la caméra recule, passe par la fenêtre ouverte, découvre le bureau
  P("bruit", "« C'est quoi c'bruit d'soupe ? » : on recule, par la fenêtre", 10, 5, (c) => { const e = E(N(c)), T = c.T, k = lisse((T - e.recule) / (e.fc("bruit") - e.recule)), z = mel(7.3, ZM + 8.3, k), s = (a: number, b: number) => lisse((z - a) / (b - a)); return v([-0.1 - 0.45 * s(7.3, 9.0) - 0.75 * s(9.4, 11.2) + 1.3 * s(13.3, ZM + 8.3), mel(1.85, 2.15, k), z], m3([0.04, 1.75, 0.9], [0.3, 1.9, 5.0], k), 50, 0.5, 0.55, { flou: 0.12, focus: mel(6.2, 6.6, k) }); }),
  P("mamie", "Mamie, prise sur le fait", 10, 12, (c) => { const e = E(N(c)); return v(plus(m3([-0.35, 2.05, ZM + 8.9], [0.1, 2.0, ZM + 8.3], L(c)), coup(c.T, e.plonge + 0.35, 0.06)), [0.42, 1.8, 11.9], 50, 0.5, 0.55, { flou: 0.1 }); }),
  // 12. LA QUESTION
  P("question", "« Et toi, ton GPS, il t'dirait quoi ? »", 11, 0, (c) => v(m3([-0.25, 1.85, 8.8], [0.15, 1.8, 8.1], L(c)), [0.08, 1.8, 1.2], 50, 0.5, 0.58, { flou: 0.25 })),
];
void lisse;
