/** « Mon grand-père va chez le coiffeur tous les jours » (coiffeur-papi) — les plans : coupes sur les mots, personnages entiers, un mouvement autour de chaque coupe. */
import type { PlanGen } from "../../types";
import { P, secousse, viser, type Cam } from "../cam";
import { N } from "../atelier/temps";
import type { EtatA } from "../atelier/Scene";
import { fen, k01, lisse, mel, type V3 } from "../fleurs/poses";
import { crane, teteDe } from "./acteurs";
import { E, FAUT, VITRE_Z } from "./histoire";
import { ARBRE_N, CAL, ETAGE } from "./lieux";

type O = { flou?: number; texte?: number; fx?: EtatA["fx"]; focus?: number; vig?: number; chaud?: number };
function vue(cam: Cam, sujet: V3, o: O = {}): EtatA {
  const q = o.flou ?? 0.3, d = o.focus ?? Math.hypot(cam.pos[0] - sujet[0], cam.pos[1] - sujet[1], cam.pos[2] - sujet[2]);
  return { cam, texte: o.texte, fx: o.fx, cine: { focus: d, ouverture: mel(0.0002, 0.0016, q), flou: mel(0.003, 0.0105, q), chaud: o.chaud ?? 0.05, sat: 1.2, contraste: 1.08, bloom: 0.14, seuil: 1.9, vignette: o.vig ?? 0.13, ao: 1.0 } };
}
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const v = (pos: V3, s: V3, fov: number, sx = 0.5, sy = 0.44, o: O = {}): EtatA => vue(viser(pos, s, fov, sx, sy), s, o);
const plusV = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const X = FAUT[0];
/** Démarre vite puis se pose (jamais un mouvement linéaire). */
const pose = (c: { t: number }, s = 0.6): number => 1 - (1 - Math.min(1, c.t / s)) ** 3;

export const PLANS_COIFFEUR: PlanGen[] = [
  // 1. ELLE COUPE QUOI ?!
  P("s1p1", "Papi, crâne nu, très sérieux sous les ciseaux dorés ; Nour bouche bée derrière la vitrine", 0, 0, (c) => { const k = pose(c, 0.7); return v(m3([X + 1.75, 2.75, 3.3], [X + 0.12, 2.0, 6.6], k), m3([X + 0.05, 2.35, 0.1], [X - 0.1, 1.85, -0.2], k), mel(50, 51, k), 0.5, 0.47, { flou: 0.08, texte: 1 - k01(c.T, 1.12, 1.3) }); }),
  P("s1p2", "tous les jours : le tour du fauteuil", 0, 5, (c) => { const k = lisse(c.p); return v(m3([X + 2.9, 2.3, 5.5], [X + 2.1, 2.15, 6.0], k), [X - 0.05, 1.8, -0.35], 51, 0.5, 0.46, { flou: 0.12 }); }),
  P("s1p3", "zéro cheveu : une mouche se pose… et glisse", 0, 8, (c) => { const k = lisse(c.p), C = crane(N(c), c.T), a = mel(-0.62, 0.42, k); return v([C[0] + 3.1 * Math.sin(a), C[1] + mel(0.42, 0.72, k), C[2] + 3.1 * Math.cos(a)], [C[0], C[1] - 0.12, C[2] - 0.1], 48, 0.5, 0.36, { flou: 0.45 }); }),
  // 2. LE MATIN
  P("s2p1", "elle balaie un petit tas de rien", 1, 0, (c) => v(m3([0.1, 2.05, 7.2], [0.35, 1.95, 6.7], pose(c, 1.6)), [0.42, 1.5, 0], 49, 0.5, 0.46, { flou: 0.15 })),
  P("s2p2", "il s'fait beau : nœud papillon, cheveux imaginaires, deux gouttes", 1, 3, (c) => v(m3([-0.55, 1.95, 6.4], [0.25, 1.85, 5.7], lisse(c.p)), [0, 1.45, 0.5], 46, 0.5, 0.46, { flou: 0.3 })),
  P("s2p3", "et il y va : petit pas de danse sur le palier", 1, 14, (c) => v(m3([0.35, 1.7, 7.1], [0.1, 1.75, 6.6], pose(c, 0.9)), [0.02, 1.5, 0.5], 47, 0.5, 0.46, { flou: 0.25 })),
  // 3. À L'ÉCOLE
  P("s3p1", "la grille : ils sont pliés", 2, 0, (c) => v(m3([0.35, 1.75, 8.5], [0.02, 1.7, 7.9], lisse(c.p)), [0.05, 1.35, 0], 49, 0.5, 0.47, { flou: 0.12 })),
  P("s3p2", "« Il s'fait couper quoi ? Les oreilles ? »", 2, 7, (c) => v(m3([-0.35, 1.7, 8.2], [-0.05, 1.65, 7.7], lisse(c.p)), [0.02, 1.35, 0.4], 48, 0.5, 0.47, { flou: 0.2 })),
  P("s3p3", "elle remonte son casque et regarde ses chaussures", 2, 17, (c) => v(m3([0.35, 1.6, 6.4], [0.1, 1.5, 5.7], lisse(c.p)), [0.04, 1.25, 1.0], 44, 0.5, 0.47, { flou: 0.75 })),
  // 4. LA FILATURE
  P("s4p1", "Papi devant, Nour derrière un arbre trop fin", 3, 0, (c) => v(m3([-0.5, 2.0, 6.6], [-0.75, 2.0, 5.9], lisse(c.p)), [-0.22, 1.42, -1.2], 47, 0.5, 0.47, { flou: 0.05 })),
  P("s4p2", "nez et mains collés à la vitre", 3, 4, (c) => { const k = pose(c, 1.5); return v(m3([-2.0, 1.75, 2.0], [-2.3, 1.7, 1.2], k), [-2.42, 1.5, VITRE_Z - 0.4], 40, 0.5, 0.47, { flou: 0.35 }); }),
  // 5. DANS L'VIDE
  P("s5p1", "« Et là, frère… » : la façade, Nour se retourne vers nous", 4, 0, (c) => v(m3([-0.2, 1.75, 9.0], [-0.32, 1.8, 8.2], pose(c, 1.2)), [-0.28, 1.95, 0.4], 47, 0.5, 0.47, { flou: 0.02 })),
  P("s5p2", "la coiffeuse, elle coupait", 4, 3, (c) => v(m3([X - 1.6, 1.8, 6.5], [X - 0.6, 1.95, 6.2], lisse(c.p)), [X - 0.15, 1.85, -0.35], 50, 0.5, 0.46, { flou: 0.1 })),
  P("s5p3", "dans l'vide : les lames claquent à trois doigts du crâne", 4, 7, (c) => { const C = crane(N(c), c.T), k = lisse(c.p); return v(plusV([C[0] - 0.75 + 0.3 * k, C[1] + 0.35, C[2] + mel(3.9, 3.45, k)], secousse(c.T, 0.008)), [C[0] - 0.02, C[1] + 0.12, C[2] + 0.1], 44, 0.5, 0.345, { flou: 0.65 }); }),
  P("s5p4", "super sérieuse : elle souffle sur la lame", 4, 9, (c) => { const m = teteDe(N(c), c.T, "mireille"); return v(m3([X + 0.85, 2.7, 5.6], [X + 0.45, 2.6, 5.0], pose(c, 1)), [X, (m[1] + 1.9) / 2, -0.3], 47, 0.5, 0.42, { flou: 0.4 }); }),
  P("s5p5", "« Et sur les côtés, on dégage ? »", 4, 11, (c) => v(m3([-0.2, 1.95, 7.0], [0.25, 1.9, 6.4], lisse(c.p)), [0.5, 1.6, -0.7], 48, 0.5, 0.46, { flou: 0.15 })),
  P("s5p6", "« Comme d'habitude ! »", 4, 18, (c) => v(m3([0.8, 1.85, 5.9], [0.6, 1.8, 5.4], pose(c, 1.4)), [0.44, 1.6, -0.7], 50, 0.5, 0.46, { flou: 0.25 })),
  // 6. MADAME !
  P("s6p1", "la clochette : elle entre, tout s'arrête", 5, 0, (c) => { const e = E(N(c)); return v(plusV(m3([0.9, 2.2, 7.4], [0.3, 2.1, 7.0], pose(c, 1.2)), secousse(c.T, 0.04 * fen(c.T, e.porte + 0.12, e.porte + 0.16, e.porte + 0.24, e.porte + 0.45))), [0.22, 1.85, -0.8], 53, 0.5, 0.46, { flou: 0.03 }); }),
  P("s6p2", "« Madame, il a pas d'cheveux, mon papi ! »", 5, 6, (c) => v(m3([-0.2, 2.0, 7.6], [0.1, 1.95, 7.0], lisse(c.p)), [0.1, 1.75, 0], 50, 0.5, 0.46, { flou: 0.12 })),
  // 7. DEPUIS MARDI
  P("s7p1", "« Je sais, ma belle » : à sa hauteur ; derrière, Papi sourit au miroir", 6, 0, (c) => v(m3([0.1, 1.75, 9.2], [0.0, 1.75, 8.5], pose(c, 1.4)), [0.03, 1.3, 1.6], 46, 0.5, 0.48, { flou: 0.7 })),
  P("s7p2", "le premier jour : la pluie, le chapeau à deux mains", 6, 4, (c) => v(m3([0.75, 1.95, 4.9], [0.85, 1.9, 4.4], lisse(c.p)), [0.86, 1.5, -2.4], 46, 0.5, 0.46, { flou: 0.1, chaud: 0.0, vig: 0.22 })),
  P("s7p3", "« J'ai parlé à personne depuis mardi »", 6, 11, (c) => v(m3([-0.9, 1.85, 7.4], [-0.5, 1.8, 6.5], lisse(c.p)), [-0.42, 1.4, -1.0], 48, 0.5, 0.46, { flou: 0.2, chaud: 0.0, vig: 0.22 })),
  P("s7p4", "on était samedi", 6, 17, (c) => { const e = E(N(c)), k = k01(c.T, e.samedi + 0.15, e.samedi + 0.75); return v(m3([0.15, 2.0, 6.0], [0.35, 1.75, 5.2], k), m3([CAL[0] + 0.6, 1.75, -0.2], [0.35, 1.5, 0.1], k), 45, 0.5, 0.45, { flou: 0.1 }); }),
  // 8. TROIS RUES
  P("s8p1", "vu d'en haut : deux lumières, trois rues, rien qui bouge", 7, 0, (c) => { const k = lisse(c.p); return v(m3([0.9, 12.8, 9.8], [-0.3, 13.8, 8.0], k), [0, 0.2, 0.1], 51.5, 0.5, 0.375, { flou: 0.02 }); }),
  P("s8p2", "« j'garde mon casque » : il ouvre la bouche… et la referme", 7, 8, (c) => v(m3([0.35, 1.7, 6.3], [-0.05, 1.65, 5.7], lisse(c.p)), [0.02, 1.4, -0.4], 48, 0.5, 0.47, { flou: 0.2 })),
  // 9. LA CHAISE
  P("s9p1", "elle pose une chaise sous la lampe", 8, 0, (c) => { const e = E(N(c)); return v(plusV(m3([-0.9, 2.05, 8.8], [0.0, 1.95, 7.9], lisse(c.p)), secousse(c.T, 0.025 * fen(c.T, e.pose, e.pose + 0.02, e.pose + 0.08, e.pose + 0.25))), [mel(-0.42, 0.0, lisse(c.p)), 1.55, 0], 51, 0.5, 0.47, { flou: 0.12 }); }),
  P("s9p2", "le casque se pose sur les cerises : clic", 8, 7, (c) => v(m3([1.05, 2.5, 2.6], [1.35, 2.4, 2.0], pose(c, 1)), [1.76, 1.5, -1.8], 45, 0.5, 0.42, { flou: 0.4 })),
  P("s9p3", "une serviette… les ciseaux", 8, 10, (c) => v(m3([0.7, 2.25, 7.8], [0.15, 2.15, 7.2], lisse(c.p)), [0, 2.0, -0.1], 50, 0.5, 0.46, { flou: 0.12 })),
  P("s9p4", "« Alors, monsieur ? » : l'accent de Mireille", 8, 17, (c) => v(m3([-0.75, 2.2, 7.5], [-0.35, 2.15, 6.8], lisse(c.p)), [0, 2.0, -0.1], 50, 0.5, 0.46, { flou: 0.2 })),
  // 10. LES HISTOIRES
  P("s10p1", "« Oh… vous avez cinq minutes ? »", 9, 0, (c) => v(m3([0.55, 2.05, 6.6], [0.3, 2.0, 6.0], lisse(c.p)), [0, 1.95, 0], 52, 0.5, 0.45, { flou: 0.3 })),
  P("s10p2", "« J'avais toute la nuit »", 9, 6, (c) => v(m3([-0.35, 2.5, 6.2], [-0.15, 2.5, 5.7], pose(c, 1.2)), [0, 2.3, -0.2], 50, 0.5, 0.44, { flou: 0.35 })),
  P("s10p3", "chaque coup d'ciseaux : une mèche de lumière tombe", 9, 10, (c) => v(m3([0.1, 2.0, 7.4], [0, 1.95, 7.7], lisse(c.p)), [0, 1.9, 0.1], 50, 0.5, 0.46, { flou: 0.05, vig: 0.2 })),
  P("s10p4", "LES HISTOIRES : elles débordent, les murs s'en vont", 9, 17, (c) => { const k = lisse(c.p); return v(m3([0, 1.95, 7.7], [0.3, 2.2, 10.2], k), m3([0, 1.9, 0.1], [0.1, 1.95, 0], k), 50, 0.5, 0.46, { flou: 0.03, vig: 0.2 }); }),
  P("s10p5", "DANSEUR : la scène immense, jeune et vieux à la fois", 9, 20, (c) => { const e = E(N(c)), T = c.T, k = lisse(Math.min(1, c.t / 1.6)), r = T >= e.retour ? 1 : 0, a = mel(-0.12, 0.08, k); return r ? v(m3([0.35, 1.95, 9.6], [0.28, 1.9, 9.1], pose({ t: T - e.retour }, 0.6)), [0.22, 1.7, 1.0], 49, 0.5, 0.46, { flou: 0.15 }) : v([0.3 + 9.6 * Math.sin(a), 1.75 + 0.3 * k, 1 + 9.6 * Math.cos(a) - 0.6 * k], [0.25, 1.95, 0.8], 49, 0.5, 0.5, { flou: 0.04, vig: 0.2, fx: { flash: ["#FFE9A8", 0.3 * fen(T, e.retour - 0.1, e.retour - 0.01, e.retour, e.retour + 0.01)] } }); }),
  // 11. TOUS LES SOIRS
  P("s11p1", "trois soirs, trois étages : les voisins apportent leur chaise", 10, 0, (c) => { const e = E(N(c)), y = mel(mel(ETAGE(0), ETAGE(1), k01(c.T, e.soirs[1] - 0.1, e.soirs[1] + 0.16)), ETAGE(2), k01(c.T, e.soirs[2] - 0.1, e.soirs[2] + 0.16)) + 1.62; return v([1.0, y + 0.35, 11.0 - 0.4 * lisse(c.p)], [1.0, y, 0], 47, 0.5, 0.46, { flou: 0.02 }); }),
  P("s11p2", "toujours zéro ch'veu : la mouche le confirme", 10, 5, (c) => v(m3([0.3, 2.2, 8.8], [-0.05, 2.2, 8.1], lisse(c.p)), [0, 1.85, -0.1], 52, 0.5, 0.46, { flou: 0.08 })),
  P("s11p3", "l'mieux coiffé du quartier : tout l'monde se retourne", 10, 10, (c) => { const q = teteDe(N(c), c.T, "papi"); return v([0.55 - 0.35 * c.p, 1.65, q[2] + 7.1 - 0.5 * lisse(c.p)], [0.02, 1.45, q[2]], 48, 0.5, 0.47, { flou: 0.2 }); }),
  // 12. ET TOI ?
  P("s12p1", "joue contre joue : la chaise vide est pour nous", 11, 0, (c) => v(m3([0.55, 1.95, 7.9], [0.3, 1.85, 7.0], lisse(Math.min(1, c.p * 1.15))), [0.3, 1.55, 0], 47, 0.5, 0.46, { flou: 0.18 })),
];
void ARBRE_N;
