/** « Garantie » — les 32 plans : coupes sur les mots, un gros plan sur trois, jamais deux fois le même cadre ; toutes les chutes de face. */
import type { PlanGen } from "../../types";
import { P, melCam, secousse, viser, type Cam } from "../cam";
import { N } from "../atelier/temps";
import type { EtatA } from "../atelier/Scene";
import { fen, k01, lisse, mel, pt, type V3 } from "../fleurs/poses";
import { acteurs, ctx, surTapis, zFin } from "./acteurs";
import { E, H, HC, PT1, TAPIS, YB, lieuDe, t } from "./histoire";

type O = { flou?: number; texte?: number; fx?: EtatA["fx"]; focus?: number; vig?: number };
/** État complet : `flou` 0 = tout net, 1 = gros plan sur fond doux. */
function vue(cam: Cam, sujet: V3, o: O = {}): EtatA {
  const f = o.flou ?? 0.3, d = o.focus ?? Math.hypot(cam.pos[0] - sujet[0], cam.pos[1] - sujet[1], cam.pos[2] - sujet[2]);
  return { cam, texte: o.texte, fx: o.fx, cine: { focus: d, ouverture: mel(0.0002, 0.0016, f), flou: mel(0.003, 0.0105, f), chaud: 0.05, sat: 1.24, contraste: 1.1, bloom: 0.14, seuil: 1.9, vignette: o.vig ?? 0.13, ao: 0.6, rayonAO: 0.42 } };
}
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const v = (pos: V3, s: V3, fov: number, sx = 0.5, sy = 0.42, o: O = {}): EtatA => vue(viser(pos, s, fov, sx, sy), s, o);
const plusV = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** milieu de la tête d'un acteur */
export function teteA(c: { data: unknown; T: number }, id: string, dy = 0): V3 { const a = acteurs(N(c), c.T).find((x) => x.id === id); return a ? pt(a.sq.tete, [0, 0.4 + dy, 0]) : [0, 2.4, 0]; }

export const PLANS_GARANTIE: PlanGen[] = [
  // 1. À RENDRE
  P("s1p1", "Théo assis sur le comptoir, scanné comme un article ; sa mère tend le ticket", 0, 0, (c) => { const k = 0.82 * lisse(c.T / 0.85) + 0.18 * lisse(c.p); return v(m3([0.1, 3.36, 3.62], [-0.16, 2.78, 6.4], k), m3([0.02, 2.86, 0.3], [-0.19, 2.68, 0.3], k), mel(55, 50, k), 0.5, mel(0.55, 0.43, k), { flou: 0.25, texte: 1 - k01(c.T, 1.32, 1.5) }); }),
  P("s1p2", "« …d'me rendre au magasin » : bip en plein front", 0, 6, (c) => v(m3([0.3, 2.78, 3.0], [0.18, 2.78, 2.7], lisse(c.p)), [-0.02, 2.74, 0.35], 46, 0.5, 0.42, { flou: 0.85 })),
  // 2. ÉCHANGE OU REMBOURSEMENT
  P("s2p1", "la vendeuse, blasée, éclate sa bulle : « C'est pour un échange ? »", 1, 0, (c) => v(m3([-0.35, 2.42, 4.55], [-0.45, 2.4, 4.15], lisse(c.p)), [-1.2, 2.26, 1.0], 46, 0.56, 0.42, { flou: 0.6 })),
  P("s2p2", "« Un remboursement. » : le ticket claque sur le comptoir", 1, 6, (c) => { const e = E(N(c)), s = secousse(c.T, 0.03 * fen(c.T, e.plaque - 0.01, e.plaque, e.plaque + 0.08, e.plaque + 0.25)); return v(plusV(m3([1.75, 2.62, 3.7], [1.6, 2.58, 3.3], lisse(c.p)), s), [0.82, 2.2, -0.75], 47, 0.52, 0.41, { flou: 0.4 }); }),
  P("s2p3", "« Un REMBOURSEMENT ?! »", 1, 8, (c) => v(m3([-0.4, 2.7, 3.55], [-0.2, 2.62, 2.95], k01(c.T, H.bornes(N(c), "s2p3")[0], t(N(c), 1, 9) + 0.1)), teteA(c, "theo", 0.05), 47, 0.5, 0.42, { flou: 0.85 })),
  // 3. LA LISTE DES DÉFAUTS
  P("s3p1", "« Il a quoi, comme problème ? » : elle prend des notes", 2, 0, (c) => v(m3([0.1, 2.5, 5.5], [-0.05, 2.45, 5.0], lisse(c.p)), [-0.6, 2.38, 0.8], 48, 0.5, 0.42, { flou: 0.35 })),
  P("s3p2", "« Il range rien. » : le sac vidé, la chaussette", 2, 6, (c) => { const e = E(N(c)), k = k01(c.T, e.chaussette - 0.25, e.chaussette + 0.15); return v(m3(m3([0.95, 2.85, 4.5], [0.9, 2.8, 4.2], lisse(c.p)), [1.45, 2.6, 3.95], k), m3([0.74, 2.1, -0.3], [0.82, 2.2, -0.4], k), 50, 0.5, 0.42, { flou: 0.25 }); }),
  P("s3p3", "« Il s'allume pas avant midi. » : clic, clic… clic", 2, 11, (c) => v(m3([0.35, 2.62, 3.75], [0.2, 2.6, 3.3], lisse(c.p)), [0.0, 2.6, 0.45], 47, 0.5, 0.43, { flou: 0.6 })),
  P("s3p4", "« C'est FAUX ! » debout sur le comptoir ; « treize heures », très fier", 2, 17, (c) => { const e = E(N(c)), k = k01(c.T, e.fier - 0.1, e.fier + 0.45), a = viser(m3([0.35, 2.15, 6.3], [0.25, 2.1, 5.8], lisse(c.p)), [0.0, 3.15, 0.1], 54, 0.5, 0.41), b = viser(m3([0.35, 3.15, 3.5], [0.2, 3.2, 2.9], k01(c.T, e.fier, e.c("s4p1"))), [0, HC + 2.05, 0.1], 47, 0.5, 0.42); return vue(melCam(a, b, k), [0, 3.3, 0.1], { flou: mel(0.2, 0.8, k) }); }),
  // 4. IL MORD
  P("s4p1", "le gant avance vers le téléphone ; Théo grogne", 3, 0, (c) => v(m3([0.05, 2.62, 5.1], [-0.1, 2.58, 4.6], lisse(c.p)), [-0.48, 2.42, 0.8], 46, 0.5, 0.42, { flou: 0.4 })),
  P("s4p2", "« Il mord. »", 3, 7, (c) => { const e = E(N(c)), s = secousse(c.T, 0.04 * fen(c.T, e.croque - 0.01, e.croque, e.croque + 0.2, e.croque + 0.3)); return v(plusV(m3([0.08, 2.52, 3.1], [-0.08, 2.55, 3.45], lisse(c.p)), s), [-0.2, 2.56, 0.45], 47, 0.5, 0.42, { flou: 0.7 }); }),
  // 5. PLUS SOUS GARANTIE
  P("s5p1", "« Quatorze ans… Ah non. » : l'étiquette est sous la basket", 4, 0, (c) => v(m3([0.12, 2.25, 4.75], [0.05, 2.2, 4.3], lisse(c.p)), [-0.42, 2.16, 0.8], 50, 0.5, 0.38, { flou: 0.2 })),
  P("s5p2", "tampon en plein front ; « HA ! »", 4, 4, (c) => { const e = E(N(c)), s = secousse(c.T, 0.05 * fen(c.T, e.tampon - 0.01, e.tampon, e.tampon + 0.1, e.tampon + 0.26)), k = k01(c.T, e.ha - 0.15, e.ha + 0.3); return v(plusV(m3([-0.05, 2.8, 3.6], [0.1, 2.75, 4.6], k), s), m3([-0.22, 2.66, 0.55], [0, 2.82, 0.3], k), 47, 0.5, 0.43, { flou: 0.5 }); }),
  P("s5p3", "« Par contre… » : le gros bouton rouge", 4, 11, (c) => v(m3([-0.55, 2.42, 4.15], [-0.75, 2.36, 3.75], lisse(c.p)), [-1.24, 2.18, 1.15], 46, 0.5, 0.37, { flou: 0.75 })),
  P("s5p4", "« …prêter celui-là. » : le modèle parfait glisse hors du rideau", 4, 14, (c) => { const q = surTapis(ctx(N(c), c.T)); return v(m3([TAPIS.x - 0.5, 1.9, 7.8], [TAPIS.x - 0.15, 2.2, 7.3], lisse(c.p)), [TAPIS.x, 2.35, q[2]], 50, 0.5, 0.44, { flou: 0.2 }); }),
  // 6. LE MODÈLE PARFAIT
  P("s6p1", "« Bonjour, mère. » : ting", 5, 0, (c) => v(m3([TAPIS.x + 0.35, 2.9, PT1 + 2.55], [TAPIS.x + 0.2, 2.88, PT1 + 2.1], lisse(c.p)), [TAPIS.x, 2.84, PT1], 45, 0.5, 0.42, { flou: 0.9 })),
  P("s6p2", "« J'ai rangé votre parking. »", 5, 2, (c) => v(m3([0.55, 2.2, 6.7], [0.35, 2.4, 7.4], lisse(c.p)), [0.16, 2.1, 0.2], 50, 0.5, 0.46, { flou: 0.1 })),
  P("s6p3", "« Oh, il est BIEN, lui ! » : elle fond", 5, 6, (c) => v(m3([0.2, 2.62, 2.45], [0.1, 2.55, 2.0], lisse(c.p)), [-0.02, 2.24, -1.9], 47, 0.5, 0.42, { flou: 0.5 })),
  P("s6p4", "« C'est QUI, ce fayot ?! »", 5, 12, (c) => v(m3([0.7, 2.7, 5.75], [0.76, 2.68, 5.3], lisse(c.p)), [0.76, 2.56, 0.6], 50, 0.5, 0.42, { flou: 0.5 })),
  // 7. EN RAYON
  P("s7p1", "« ils m'ont mis en rayon » : derrière la vitre", 6, 0, (c) => v(m3([-0.45, 2.5, 4.35], [-0.2, 2.48, 3.75], lisse(c.p)), [0, YB + 2.0, 0.1], 47, 0.5, 0.42, { flou: 0.5 })),
  P("s7p2", "« Avec une étiquette. Moins soixante-dix pour cent ! »", 6, 8, (c) => { const e = E(N(c)), k = k01(c.T, e.eti2 - 0.25, e.eti2 + 0.1), s = secousse(c.T, 0.06 * fen(c.T, e.eti2 - 0.01, e.eti2, e.eti2 + 0.12, e.eti2 + 0.3)), a = viser(m3([-2.7, 2.7, 7.0], [-1.9, 2.7, 7.1], lisse(c.p)), [0.05, 2.45, 0.2], 54, 0.5, 0.45), b = viser(plusV(m3([-0.5, 2.55, 5.4], [-0.15, 2.6, 4.7], k01(c.T, e.eti2, e.c("s7p3"))), s), [0, 2.72, 0.3], 51, 0.5, 0.42); return vue(melCam(a, b, k), [0, 2.4, 0.3], { flou: mel(0.1, 0.35, k) }); }),
  P("s7p3", "la cliente et sa loupe, vues de l'intérieur de la boîte", 6, 18, (c) => v(m3([0.3, 2.3, -0.42], [0.22, 2.24, -0.3], lisse(c.p)), [-0.02, 1.98, 1.7], 57, 0.5, 0.42, { flou: 0.45 })),
  P("s7p4", "« J'SUIS PAS RAYÉ, MADAME ! »… et le noir", 6, 25, (c) => { const T = c.T, d = N(c); if (lieuDe(d, T) === "noir") return v([0.05, 2.35, -2.75], [0.02, 2.05, 1.75], 46, 0.5, 0.42, { flou: 0.1 }); const e = E(d), s = secousse(T, 0.03 * fen(T, e.crie, e.crie + 0.05, e.crie + 1.4, e.crie + 1.7)); return v(plusV(m3([0.25, 2.5, 3.1], [0.08, 2.46, 2.65], lisse(c.p)), s), [0, YB + 2.03, 0.15], 47, 0.5, 0.42, { flou: 0.8 }); }),
  // 8. TROIS HEURES DU MATIN
  P("s8p1", "noir complet, deux yeux ouverts au pied du lit", 7, 0, (c) => v(m3([0.05, 2.35, -2.75], [0.02, 2.28, -2.0], lisse(c.p)), [0.02, 2.05, 1.75], 46, 0.5, 0.42, { flou: 0.1 })),
  P("s8p2", "la lampe : vapeur partout, plantes repassées, tout au carré", 7, 5, (c) => v(m3([0.02, 2.36, -2.3], [-0.05, 2.45, -2.75], lisse(c.p)), [0.0, 2.05, 1.75], 53, 0.5, 0.42, { flou: 0.05, fx: { flash: ["#FFF2D8", 0.5 * fen(c.T, E(N(c)).lampe - 0.02, E(N(c)).lampe, E(N(c)).lampe + 0.03, E(N(c)).lampe + 0.16)] } })),
  P("s8p3", "« AAAH ! » : tout vibre… jusqu'à la rue", 7, 9, (c) => {
    const e = E(N(c)), T = c.T; if (T >= e.dehors) { const s = secousse(T, 0.12); return v(plusV([0.6, 3.1, 14.4 - 1.2 * k01(T, e.dehors, e.c("s9p1"))], s), [0, 3.7, 0.5], 50, 0.5, 0.45, { flou: 0 }); }
    const s = secousse(T, 0.06 * k01(T, e.cri - 0.02, e.cri + 0.1)); return v(plusV(m3([0.7, 2.45, 3.5], [0.6, 2.4, 2.75], k01(T, e.cri - 0.1, e.dehors)), s), [0.58, 2.25, -1.9], 51, 0.5, 0.42, { flou: 0.15 });
  }),
  // 9. LE RETOUR
  P("s9p1", "« Rendez-moi l'mien ! » : le caddie dérape", 8, 0, (c) => { const e = E(N(c)), s = secousse(c.T, 0.05 * fen(c.T, e.freine - 0.05, e.freine + 0.02, e.freine + 0.15, e.freine + 0.35)); return v(plusV(m3([0.05, 2.85, 2.5], [0.05, 2.72, 2.0], lisse(c.p)), s), m3([-0.12, 2.1, -4.4], [0.0, 2.2, -2.7], k01(c.T, e.freine - 0.5, e.freine + 0.1)), 53, 0.5, 0.44, { flou: 0.2 }); }),
  P("s9p2", "« T'as craqué, hein ? »", 8, 5, (c) => v(m3([0.5, 2.5, 4.25], [0.35, 2.5, 3.75], lisse(c.p)), [0, YB + 2.04, 0.1], 46, 0.5, 0.49, { flou: 0.6 })),
  P("s9p3", "« Tais-toi, et monte dans l'caddie. »", 8, 9, (c) => v(m3([0.3, 2.45, 5.6], [0.4, 2.4, 6.2], lisse(c.p)), [0.22, 2.1, 1.7], 48, 0.48, 0.42, { flou: 0.35 })),
  // 10. LE PIRE
  P("s10p1", "« Et l'pire, frérot… »", 9, 0, (c) => v(m3([0.35, 2.25, 6.0], [0.22, 2.22, 5.45], lisse(c.p)), teteA(c, "theo", 0.05), 45, 0.5, 0.42, { flou: 0.75, vig: 0.18 })),
  P("s10p2", "« elle a utilisé un bon d'réduc. » : bip", 9, 3, (c) => { const e = E(N(c)), k = k01(c.T, e.reduc - 0.2, e.reduc + 0.2), a = viser(m3([0.15, 3.7, 7.2], [0.05, 3.75, 6.8], lisse(c.p)), [0.0, 2.55, 1.9], 49, 0.5, 0.42), b = viser([0.12, 2.3, 5.3], [0.0, 2.1, 2.6], 46, 0.5, 0.42); return vue(melCam(a, b, k), m3([0, 2.4, 1.9], [0, 2.1, 2.6], k), { flou: mel(0.25, 0.7, k) }); }),
  // 11. LA QUESTION
  P("s11p1", "« Et toi, tes parents, ils t'auraient gardé ? » : l'autre glisse derrière", 10, 0, (c) => { const e = E(N(c)), z = zFin(ctx(N(c), c.T)), k = k01(c.T, e.surgit - 0.1, e.surgit + 0.6); return v([mel(0.1, 0.0, k), mel(2.62, 2.75, k), z + mel(3.35, 4.3, k)], [0, mel(2.14, 2.2, k), z - 0.1], 46, 0.5, mel(0.42, 0.44, k), { flou: mel(0.7, 0.3, k) }); }),
];
