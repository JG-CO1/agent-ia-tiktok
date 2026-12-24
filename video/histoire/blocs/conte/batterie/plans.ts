/** Humour-batterie — les plans : coupes sur les mots, les gens ENTIERS avec leur batterie, chaque plan bouge. */
import type { PlanGen } from "../../types";
import { P, secousse, viser, type Cam } from "../cam";
import { N } from "../atelier/temps";
import type { EtatA } from "../atelier/Scene";
import { fen, k01, lisse, mel, pt, type V3 } from "../fleurs/poses";
import { trouve } from "./acteurs";
import { E, phase10 } from "./histoire";

type O = { flou?: number; texte?: number; fx?: EtatA["fx"]; focus?: number; vig?: number; /** composition basse (place pour l'accroche) */ bas?: boolean };
/** `flou` 0 = tout net, 1 = fond très doux. */
function vue(cam: Cam, sujet: V3, o: O = {}): EtatA {
  const q = o.flou ?? 0.35, d = o.focus ?? Math.hypot(cam.pos[0] - sujet[0], cam.pos[1] - sujet[1], cam.pos[2] - sujet[2]);
  return { cam, texte: o.texte, fx: o.fx, cine: { focus: d, ouverture: mel(0.0002, 0.0016, q), flou: mel(0.003, 0.0105, q), chaud: 0.05, sat: 1.2, contraste: 1.08, bloom: 0.14, seuil: 1.9, vignette: o.vig ?? 0.13, ao: 1.0 } };
}
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const v = (pos: V3, s: V3, fov: number, sx = 0.5, sy = 0.54, o: O = {}): EtatA => vue(viser(pos, s, fov, sx, o.bas ? sy : sy - 0.07), s, o);
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** Petit choc de caméra à `t0`. */
const coup = (T: number, t0: number, a = 0.06): V3 => secousse(T, a * fen(T, t0, t0 + 0.02, t0 + 0.08, t0 + 0.3));

export const PLANS_BATTERIE: PlanGen[] = [
  // 1. TROIS POUR CENT
  P("s1p1", "en pleine fête, elle s'endort debout, bascule, se rattrape", 0, 0, (c) => { const T = c.T, e = E(N(c)), k = lisse(T / 0.72); return v(plus(m3([1.7, 1.15, 5.5], [0.55, 1.7, 6.7], k), coup(T, e.rattrape + 0.02, 0.07)), m3([0.15, 1.5, 0.9], [0.1, 1.72, 0.85], k), 50, 0.5, mel(0.615, 0.585, k), { flou: 0.3, texte: 1, bas: true }); }),
  P("s1p2", "la paupière tenue au doigt ; la batterie rouge clignote", 0, 3, (c) => { const k = lisse((c.T - 0.74) / 0.6); return v(m3([-1.5, 1.35, 6.35], [-0.45, 1.6, 6.05], k), [0.12, 1.74, 0.9], 50, 0.5, 0.56, { flou: 0.35, texte: 1 - k01(c.T, 1.3, 1.44), bas: true }); }),
  P("s1p3", "le sapin de multiprises : COMPLET", 0, 6, (c) => { const e = E(N(c)); return v(plus(m3([0.75, 2.1, 8.2], [0.3, 1.95, 7.7], lisse(c.p)), coup(c.T, e.complet, 0.07)), [0.14, 1.78, 0.1], 50, 0.5, 0.54, { flou: 0.25 }); }),
  // 2. DANS MA VILLE
  P("s2p1", "la rue sous la neige : chacun sa batterie", 1, 0, (c) => { const a = trouve(N(c), c.T, "jade")!; return v([a.p[0] + 0.7 - 0.75 * c.p, 2.0, a.p[2] + 6.4 - 0.5 * c.p], [a.p[0] - 0.05, 1.85, a.p[2]], 50, 0.5, 0.56, { flou: 0.12 }); }),
  P("s2p2", "« T'es fatigué ? » : le monsieur tombe à 12 %", 1, 11, (c) => v(m3([0.55, 1.75, 6.9], [0.1, 1.85, 6.75], lisse(c.p)), [-0.22, 1.8, 0.1], 50, 0.5, 0.55, { flou: 0.35 })),
  P("s2p3", "cinquante personnes ; le chien aussi est à cent", 1, 16, (c) => v(m3([-0.9, 1.75, 6.9], [0.5, 2.75, 9.2], lisse(c.p)), m3([-0.1, 1.8, 1.0], [0.0, 2.1, 0.4], lisse(c.p)), 50, 0.5, 0.56, { flou: 0.1 })),
  P("s2p4", "tout le monde se retourne vers la seule batterie rouge", 1, 24, (c) => v(m3([0.25, 2.3, 8.6], [-0.05, 1.75, 6.9], lisse(c.p)), m3([-0.05, 1.95, 1.0], [-0.1, 1.75, 1.15], lisse(c.p)), 50, 0.5, 0.56, { flou: 0.2, vig: 0.2 })),
  // 3. LE CAFÉ
  P("s3p1", "« T'as pas une prise ? »", 2, 0, (c) => v(m3([0.1, 1.9, 7.3], [0.45, 1.85, 6.8], lisse(c.p)), [0.72, 1.75, -0.1], 50, 0.5, 0.55, { flou: 0.2 })),
  P("s3p2", "« Mais y'a la queue » : la file dort debout", 2, 8, (c) => { const k = k01(c.T, 15.4, 16.35); return v(m3([0.6, 1.9, 6.9], [1.3, 3.5, 8.3], k), m3([0.75, 1.75, -0.1], [0.22, 1.85, -0.3], k), 50, 0.5, 0.55, { flou: 0.05 }); }),
  P("s3p3", "elle en touche un : toute la file penche", 2, 15, (c) => { const e = E(N(c)); return v(plus(m3([1.2, 2.7, 8.1], [0.85, 2.85, 7.7], lisse(c.p)), coup(c.T, e.retient, 0.03)), [-0.35, 1.75, 0.1], 50, 0.5, 0.55, { flou: 0.05 }); }),
  // 4. L'BON EMBOUT
  P("s4p1", "« Et un chargeur ? »", 3, 0, (c) => v(m3([0.95, 1.8, 6.6], [0.7, 1.8, 6.3], lisse(c.p)), [0.75, 1.72, 0.0], 50, 0.5, 0.55, { flou: 0.3 })),
  P("s4p2", "le tiroir aux deux cents embouts ; celui-là a la forme d'une fourchette", 3, 4, (c) => { const e = E(N(c)); return v(plus(m3([0.35, 2.15, 6.7], [0.55, 2.0, 6.05], lisse(c.p)), coup(c.T, e.saute, 0.03)), [0.8, 1.68, 0.1], 50, 0.5, 0.55, { flou: 0.3 }); }),
  P("s4p3", "« JAMAIS l'bon embout » : les embouts volent", 3, 10, (c) => { const e = E(N(c)), k = k01(c.T, e.jamais - 0.05, e.jamais + 0.35); return v(plus(m3([0.85, 1.75, 6.6], [0.7, 1.95, 7.7], k), coup(c.T, e.jamais, 0.09)), m3([0.8, 1.72, 0.1], [0.8, 1.9, 0.1], k), 50, 0.5, 0.56, { flou: 0.2 }); }),
  // 5. PAPI
  P("s5p1", "PAPI — NE PAS ÉTEINDRE", 4, 0, (c) => v(m3([0.75, 1.9, 7.1], [0.35, 1.85, 6.5], lisse(c.p)), [0.18, 1.75, 0.1], 50, 0.5, 0.55, { flou: 0.2 })),
  P("s5p2", "« Papi, t'es là ? » : une main devant ses yeux", 4, 4, (c) => v(m3([-0.55, 1.85, 7.5], [-0.2, 1.8, 7.1], lisse(c.p)), [0.02, 1.7, -0.3], 50, 0.5, 0.55, { flou: 0.25 })),
  P("s5p3", "« Mise à jour… douze pour cent »", 4, 10, (c) => v(m3([0.6, 1.8, 7.9], [0.1, 1.75, 7.1], lisse(c.p)), m3([0.02, 1.75, -0.3], [0.0, 1.75, -0.35], lisse(c.p)), 50, 0.5, 0.55, { flou: 0.3 })),
  P("s5p4", "« depuis mardi » : l'araignée a eu le temps", 4, 16, (c) => v(m3([-0.65, 1.95, 7.9], [-0.3, 1.9, 7.5], lisse(c.p)), [-0.1, 1.75, -0.3], 50, 0.5, 0.55, { flou: 0.15 })),
  // 6. BRANCHÉE SUR MOI
  P("s6p1", "la jauge descend à vue d'œil", 5, 0, (c) => { const e = E(N(c)); return v(plus(m3([-0.35, 1.45, 6.9], [-0.7, 1.7, 6.2], lisse(c.p)), coup(c.T, e.baisse, 0.04)), [-0.72, 1.75, 0.55], 50, 0.5, 0.56, { flou: 0.35 }); }),
  P("s6p2", "le câble, à travers le tapis, jusque derrière la plante", 5, 4, (c) => { const T = c.T, e = E(N(c)), a = k01(T, e.c("s6p2") + 0.05, 37.15), b = k01(T, e.voit6 - 0.1, e.voit6 + 0.5); return v(m3(m3([-0.95, 1.5, 7.0], [0.95, 1.6, 8.1], a), [0.2, 1.8, 7.8], b), m3(m3([-0.7, 1.7, 0.3], [0.32, 1.7, 0.2], a), [0.1, 1.75, 0.1], b), 50, 0.5, 0.54, { flou: 0.1 }); }),
  P("s6p3", "« Juste cinq minutes, frère »", 5, 10, (c) => v(m3([-0.4, 1.85, 7.5], [-0.15, 1.8, 7.1], lisse(c.p)), [-0.12, 1.72, 0.1], 50, 0.5, 0.55, { flou: 0.3 })),
  // 7. TATA
  P("s7p1", "Tata entre en dansant et éclaire toute la pièce", 6, 0, (c) => { const T = c.T, e = E(N(c)), k = k01(T, e.tata, e.tata + 1.4); return v(m3([1.0, 1.8, 8.6], [-0.1, 1.9, 8.2], k), m3([0.4, 1.85, 0.2], [0.02, 1.85, 0.3], k), 50, 0.5, 0.56, { flou: 0.2 }); }),
  P("s7p2", "cent pour cent : Jade met ses lunettes noires", 6, 6, (c) => v(m3([-0.45, 1.85, 8.9], [-0.1, 1.8, 8.5], lisse(c.p)), [-0.06, 1.88, 0.4], 50, 0.5, 0.56, { flou: 0.3 })),
  P("s7p3", "1972, 1994, 2010 : la même", 6, 13, (c) => v(m3([0.6, 2.0, 9.3], [0.2, 2.05, 9.0], lisse(c.p)), [0.12, 2.4, -0.2], 50, 0.5, 0.52, { flou: 0.0 })),
  // 8. MODE ÉCONOMIE D'ÉNERGIE
  P("s8p1", "les couleurs s'en vont ; autour, rien ne change", 7, 0, (c) => v(m3([0.4, 1.95, 7.3], [-0.2, 1.8, 6.5], lisse(c.p)), [-0.32, 1.8, 0.75], 50, 0.5, 0.56, { flou: 0.25 })),
  P("s8p2", "« Tu veux du gâteau ? »", 7, 4, (c) => v(m3([0.75, 1.85, 8.7], [0.35, 1.85, 8.3], lisse(c.p)), [0.16, 1.8, 0.6], 50, 0.5, 0.56, { flou: 0.25 })),
  P("s8p3", "« Ouais. » … « Non. » : on a posé un chapeau dessus", 7, 10, (c) => v(m3([-0.25, 1.85, 8.4], [0.15, 1.8, 7.9], lisse(c.p)), [0.16, 1.8, 0.6], 50, 0.5, 0.56, { flou: 0.25 })),
  // 9. MINUIT
  P("s9p1", "un pour cent : les paupières tenues par deux pinces à linge", 8, 0, (c) => v(m3([-0.5, 1.75, 8.7], [0.1, 1.8, 8.0], lisse(c.p)), [0.42, 2.05, 0.3], 50, 0.5, 0.55, { flou: 0.2 })),
  P("s9p2", "« Cinq ! Quatre ! »", 8, 8, (c) => { const e = E(N(c)); return v(plus(plus(m3([0.95, 2.0, 8.8], [0.6, 1.95, 8.3], lisse(c.p)), coup(c.T, e.n5, 0.04)), coup(c.T, e.n4, 0.04)), [0.42, 2.25, 0.2], 50, 0.5, 0.55, { flou: 0.1 }); }),
  P("s9p3", "« Trois ! Deux ! » : tout ralentit, les confettis restent en l'air", 8, 12, (c) => v(m3([0.2, 1.95, 8.5], [-0.1, 1.8, 7.8], lisse(c.p)), m3([0.42, 2.15, 0.3], [0.42, 2.02, 0.4], lisse(c.p)), 50, 0.5, 0.55, { flou: 0.15 })),
  // 10. SEIZE HEURES
  P("s10p1", "« Bonne ann… » bip… bip… et le jour gris", 9, 0, (c) => { const d = N(c), T = c.T, e = E(d), z = phase10(d, T), s: V3 = [0.42, 2.0, 0.5]; if (z === 0) return v(m3([0.35, 1.8, 8.2], [0.25, 1.75, 7.7], k01(T, e.c("s10p1"), e.eteint)), s, 50, 0.5, 0.55, { flou: 0.25, vig: mel(0.13, 0.5, k01(T, e.eteint - 0.35, e.eteint)) }); if (z === 1) return vue(viser([0, 1.7, 6], [0, 1.7, 0], 50, 0.5, 0.5), [0, 1.7, 0], { flou: 0, vig: 0 }); return v(m3([-0.7, 1.45, 5.6], [0.15, 1.7, 6.6], lisse((T - e.jour) / (e.fc("s10p1") - e.jour))), [0.55, 1.45, -0.3], 50, 0.5, 0.56, { flou: 0.2 }); }),
  P("s10p2", "« …ée ! » : elle finit sa phrase, seize heures plus tard", 9, 2, (c) => { const e = E(N(c)), k = k01(c.T, e.reveil, e.reveil + 0.4); return v(plus(m3([0.3, 1.45, 6.4], [0.55, 1.8, 7.0], k), coup(c.T, e.reveil + 0.1, 0.06)), m3([0.5, 1.6, 0], [0.45, 1.9, 0.5], k), 50, 0.5, 0.57, { flou: 0.2 }); }),
  P("s10p3", "le salon vide : des confettis et une chaussure", 9, 7, (c) => v(m3([1.5, 2.4, 9.4], [0.9, 2.9, 10.4], lisse(c.p)), [0.35, 2.0, 0.2], 50, 0.5, 0.56, { flou: 0.0 })),
  P("s10p4", "Papi, impeccable, le plaid en cape", 9, 13, (c) => v(m3([-0.7, 1.85, 8.4], [-0.3, 1.8, 8.0], lisse(c.p)), [-0.32, 1.78, 0.4], 50, 0.5, 0.56, { flou: 0.15 })),
  // 11. MODE DANSE
  P("s11p1", "il danse tout droit, sérieux comme un pape", 10, 0, (c) => { const e = E(N(c)), k = k01(c.T, e.danse - 0.15, e.danse + 0.5); return v(m3([-0.1, 1.8, 8.4], [0.25, 1.75, 9.1], k), m3([0.0, 1.8, 0.6], [-0.08, 1.88, 0.5], k), 50, 0.5, 0.56, { flou: 0.2 }); }),
  // 12. ET TOI ?
  P("s12p1", "elle compte la batterie au-dessus de NOTRE tête : « ah ouais, quand même »", 11, 0, (c) => { const k = lisse((c.T - 76.5) / 3.4); return v(m3([-0.35, 1.85, 8.6], [0.05, 1.8, 7.8], k), m3([0.16, 1.8, 1.6], [0.18, 1.86, 1.6], k), 50, 0.5, 0.61, { flou: 0.4 }); }),
];
void pt;
