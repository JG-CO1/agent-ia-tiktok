/** « Le parking des derniers voyages » (parking-voiture) — les plans : coupes sur les mots, personnages entiers par défaut, la verte pleine vitesse dans un parking immobile. */
import type { PlanGen } from "../../types";
import type { EtatA } from "../atelier/Scene";
import { P, secousse, viser, type Cam } from "../cam";
import { camRet, papaRet } from "./acteurs";
import { E, N, PI, V, borne, k01, lisse, mel, t, trajets, type V3 } from "./histoire";
import { suit } from "../physique/mouvement";
import { RET, cRet } from "./lieux";

type O = { flou?: number; texte?: number; focus?: number; vig?: number; chaud?: number; sat?: number; bloom?: number; expo?: number; contraste?: number };
function vue(cam: Cam, sujet: V3, o: O = {}): EtatA {
  const q = o.flou ?? 0.06, d = o.focus ?? Math.hypot(cam.pos[0] - sujet[0], cam.pos[1] - sujet[1], cam.pos[2] - sujet[2]);
  return { cam, texte: o.texte, cine: { focus: d, ouverture: mel(0.0002, 0.0016, q), flou: mel(0.003, 0.0105, q), chaud: o.chaud ?? 0.02, sat: o.sat ?? 1.14, contraste: o.contraste ?? 1.05, bloom: o.bloom ?? 0.2, seuil: 1.5, vignette: o.vig ?? 0.13, ao: 1, expo: o.expo ?? 1.08 } };
}
type C = { t: number; p: number; T: number; d?: number; data?: unknown };
const au = (s: V3, a: number, d: number, y: number): V3 => [s[0] + Math.sin((a * PI) / 180) * d, y, s[2] + Math.cos((a * PI) / 180) * d];
/** `a`, `d`, `y` : [début, fin] du mouvement ; `s` : sujet visé, placé en (sx, sy). */
const v = (k: number, s: V3, a: [number, number], d: [number, number], y: [number, number], fov: number, sx = 0.5, sy = 0.5, o: O = {}): EtatA => { const p = au(s, mel(a[0], a[1], k), mel(d[0], d[1], k), mel(y[0], y[1], k)); return vue(viser(p, s, fov, sx, sy), s, o); };
const pose = (c: { t: number }, s = 0.6): number => 1 - (1 - Math.min(1, Math.max(0, c.t) / s)) ** 3;
const e = (c: C) => E(N(c as never));
const tremble = (c: C, b: EtatA, amp: number): EtatA => { const q = secousse(c.T, amp); return { ...b, cam: { ...b.cam, pos: [b.cam.pos[0] + q[0], b.cam.pos[1] + q[1], b.cam.pos[2] + q[2]] as V3 } }; };

export const PLANS_PARKING: PlanGen[] = [
  // 0. ELLE ROULE
  P("ouverture", "la verte, pleine vitesse sur place, l'été dans les vitres ; Louane arrêtée net, cheveux dans le vent", 0, 0, (c) => { const k = pose({ t: c.t + 0.1 }, 1.0); return tremble(c, v(k, [0.8, 1.75, 0.6], [30, 21], [13.8, 12.2], [2.6, 2.15], 45, 0.5, 0.53, { texte: 1, flou: 0.02 }), 0.012); }),
  P("roue", "la roue tourne à fond ; à deux doigts, la feuille morte ne bouge pas", 0, 2, (c) => { const k = lisse(c.p); return v(k, [1.75, 0.62, 2.0], [46, 38], [3.5, 3.0], [0.75, 0.62], 44, 0.46, 0.5, { flou: 0.3, texte: 1 }); }),
  P("petale", "un pétale se pose dans sa main", 0, 5, (c) => { const k = lisse(c.p); return v(k, [2.7, 1.35, 0.8], [-6, 2], [6.4, 5.8], [1.9, 1.75], 44, 0.52, 0.5, { texte: 1 - k01(c.t, 0.35, 0.6), flou: 0.12 }); }),
  // 1. MOINS SEPT
  P("ascenseur", "l'afficheur descend jusqu'à −7 ; les portes s'ouvrent, la couleur lui monte au visage", 1, 0, (c) => { const k = lisse(c.p); return v(k, [0.12, 1.95, 3.0], [184, 180], [9.6, 7.9], [2.0, 1.9], 45, 0.5, 0.5, { flou: 0.03 }); }),
  P("allee", "toute l'allée : chaque voiture vendue, sa saison dans les vitres", 1, 6, (c) => { const k = lisse(c.p); return v(k, [0, 1.75, -7.5], [3, -3], [12.1, 11.3], [2.9, 2.6], 52, 0.5, 0.52, { flou: 0.0, bloom: 0.26 }); }),
  P("vendues", "elle avance entre les voitures vendues", 1, 14, (c) => { const m = suit(trajets(N(c as never)).marche, c.T, 0.8).p, k = lisse(c.p); return v(k, [m[0] + 0.35, 1.5, m[2]], [201, 197], [8.4, 7.8], [2.0, 1.85], 50, 0.5, 0.5, { flou: 0.02, bloom: 0.24 }); }),
  P("voyages", "NOËL, PLAGE : elles refont leur dernier voyage", 1, 18, (c) => { const m = suit(trajets(N(c as never)).longe, c.T, 0.8).p, k = lisse(c.p); return v(k, [m[0] - 0.4, 1.5, m[2]], [160, 156], [8.0, 7.2], [1.9, 1.75], 50, 0.5, 0.5, { flou: 0.02, bloom: 0.24 }); }),
  // 2. LA VERTE
  P("notre", "celle-là : la nôtre", 2, 0, (c) => { const k = lisse(c.p); return v(k, [1.0, 1.65, 0.5], [18, 25], [12.6, 11.6], [2.4, 2.2], 45, 0.5, 0.52, { flou: 0.02 }); }),
  P("verte", "son doigt suit la rayure en forme de poisson", 2, 4, (c) => { const k = lisse(c.p); return v(k, [1.95, 1.3, -1.2], [20, 17], [6.0, 5.4], [1.9, 1.8], 44, 0.5, 0.5, { flou: 0.1 }); }),
  // 3. L'ÉTÉ
  P("ouvre", "elle tire la portière : l'or lui saute au visage", 3, 0, (c) => { const k = lisse(c.p); return v(k, [2.15, 1.5, 0.1], [22, 16], [7.4, 6.8], [1.9, 1.85], 45, 0.5, 0.5, { flou: 0.08, bloom: 0.24 }); }),
  P("dehors", "vu de l'été : derrière elle, le parking gris", 3, 4, (c) => { const k = lisse(c.p); return vue(viser([mel(-1.05, -0.85, k), 1.72, mel(-0.62, -0.7, k)], [2.7, 1.42, -0.42], 60, 0.5, 0.5), [2.7, 1.5, -0.42], { flou: 0.05, bloom: 0.24 }); }),
  P("dedans", "une moitié grise, l'autre dorée : dedans, l'été", 3, 8, (c) => { const k = lisse(c.p); return v(k, [2.45, 1.5, -0.3], [21, 18], [7.4, 6.6], [2.0, 1.9], 45, 0.5, 0.5, { flou: 0.02, bloom: 0.24 }); }),
  // 4. TOUS LÀ — la route de l'été
  P("tousla", "tous là : la famille dans la verte, sur la route des tournesols", 4, 0, (c) => { const k = lisse(c.p); return v(k, [0.35, 1.75, 0.2], [34, 24], [10.6, 9.4], [2.7, 2.4], 45, 0.5, 0.5, { flou: 0.0 }); }),
  P("papa", "papa au volant, chemise à fleurs", 4, 4, (c) => { const k = lisse(c.p); return v(k, [0.74, 1.7, 0.3], [6, 11], [6.2, 5.6], [2.35, 2.25], 42, 0.5, 0.52, { flou: 0.06 }); }),
  P("maman", "maman : la carte est vraiment à l'envers", 4, 7, (c) => { const k = lisse(c.p); return v(k, [-0.74, 1.7, 0.4], [-12, -6], [6.0, 5.4], [2.4, 2.3], 42, 0.5, 0.52, { flou: 0.06 }); }),
  P("frere", "le petit frère, endormi dans les chips", 4, 12, (c) => { const k = lisse(c.p); return v(k, [1.1, 1.52, -1.3], [58, 50], [5.6, 4.9], [1.9, 1.8], 42, 0.5, 0.48, { flou: 0.12 }); }),
  P("moi", "et moi, sept ans : elle boude contre la vitre", 4, 19, (c) => { const k = lisse(c.p); return v(k, [-1.15, 1.6, -1.2], [-52, -44], [5.6, 5.0], [1.75, 1.7], 42, 0.5, 0.48, { flou: 0.12 }); }),
  P("casque", "le gros casque jaune sur les oreilles", 4, 23, (c) => { const k = lisse(c.p); return v(k, [-0.72, 1.45, -1.4], [6, 1], [5.6, 4.9], [1.75, 1.7], 43, 0.5, 0.48, { flou: 0.05 }); }),
  // 5. SIX HEURES
  P("souvenais", "personne ne la voit : sauf le chien en plastique, qui s'arrête de hocher la tête", 5, 0, (c) => { const k = lisse(c.p); return v(k, [-0.02, 1.5, -1.5], [2, 6], [6.3, 5.6], [1.8, 1.75], 44, 0.5, 0.48, { flou: 0.0 }); }),
  P("bouchons", "six heures de bouchons : un escargot les double", 5, 6, (c) => { const k = lisse(c.p); return v(k, [0.75, 1.5, 1.6], [12, 16], [12.0, 11.2], [4.3, 4.0], 45, 0.5, 0.5, { flou: 0.0, sat: 1.05 }); }),
  P("nul", "nul : elle a fermé les yeux, l'escargot passe à la fenêtre", 5, 10, (c) => { const k = lisse(c.p); return v(k, [-1.3, 1.6, -1.1], [-62, -56], [5.4, 4.9], [1.8, 1.75], 42, 0.5, 0.48, { flou: 0.1, sat: 1.0 }); }),
  // 6. SANS LE CASQUE
  P("coton", "du coton : ils bougent les lèvres, on n'entend rien", 6, 0, (c) => { const k = lisse(c.p); return v(k, [-0.4, 1.65, 0.1], [-26, -14], [9.4, 8.6], [2.1, 2.0], 44, 0.5, 0.49, { flou: 0.0, sat: 0.92, vig: 0.3 }); }),
  P("entendu", "elle se penche, elle tend l'oreille", 6, 7, (c) => { const k = lisse(c.p); return v(k, [0.02, 1.75, -0.4], [4, 0], [7.8, 6.2], [2.05, 2.05], 44, 0.5, 0.47, { flou: 0.0, sat: mel(0.92, 1.1, k), vig: mel(0.3, 0.16, k) }); }),
  P("chantent", "le son s'ouvre d'un coup : ils chantent tous", 6, 10, (c) => { const k = pose(c, 0.4); return tremble(c, v(k, [0, 1.8, 0.2], [0, -3], [8.4, 7.4], [1.9, 1.85], 45, 0.5, 0.49, { flou: 0.0, bloom: 0.24 }), 0.03 * Math.exp(-c.t / 0.2)); }),
  P("faux", "faux", 6, 13, (c) => { const k = pose(c, 0.4); return v(k, [0.78, 1.7, 0.3], [14, 17], [6.0, 5.6], [2.3, 2.3], 42, 0.5, 0.52, { flou: 0.05 }); }),
  P("fort", "très fort : même le petit, en dormant", 6, 14, (c) => { const k = pose(c, 0.4); return v(k, [1.15, 1.55, -0.6], [60, 54], [6.4, 6.0], [1.9, 1.85], 44, 0.5, 0.48, { flou: 0.0 }); }),
  P("bruits", "maman fait la trompette", 6, 16, (c) => { const k = lisse(c.p); return v(k, [-0.7, 1.7, 0.3], [-13, -7], [6.2, 5.6], [2.35, 2.3], 42, 0.5, 0.52, { flou: 0.05 }); }),
  // 7. LE RÉTRO
  P("retro", "dans le rétroviseur, les yeux de papa", 7, 0, (c) => { const a = e(c), k = lisse(k01(c.T, a.zoom - 0.25, a.entre7)), s: V3 = [V.retro[0], V.retro[1], V.retro[2]]; return vue(viser([mel(0.06, 0.0, k), mel(1.98, 2.3, k), mel(-1.75, -0.32, k)], s, 50, 0.5, mel(0.4, 0.47, k)), s, { flou: 0.04 }); }),
  P("effet", "on entre dans le rétroviseur : la mer, la nuit, la pluie, un tunnel, une station ; toujours ses yeux qui regardent derrière", 7, 5, (c) => {
    const d = N(c as never), p = camRet(d, c.T), q = camRet(d, c.T + 0.2), i = Math.min(RET.n, Math.max(0, Math.ceil((RET.z0 - p[2]) / RET.pas))), g = cRet(Math.min(RET.n, i)), ff = papaRet(RET.n).p, kf = k01(p[2], cRet(RET.n - 1)[2] + 5, cRet(RET.n - 1)[2] + 0.5);
    const l: V3 = [mel(q[0], g[0], 0.55), mel(2.18, g[1], 0.4), p[2] - 6], u = 1 - k01(p[2], cRet(RET.n - 1)[2] + 0.4, cRet(RET.n - 1)[2] + 5); void kf; const look: V3 = [mel(l[0], ff[0], u), mel(l[1], 2.15, u), mel(l[2], ff[2], u)]; return vue({ pos: p, look, fov: 50 }, look, { flou: 0.0, focus: 7, bloom: 0.24, sat: 1.2, vig: 0.22 });
  }),
  // 8. LE CASQUE
  P("main", "elle tend la main", 8, 0, (c) => { const k = lisse(c.p); return v(k, [-0.45, 1.55, -1.45], [4, 1], [6.0, 5.5], [1.8, 1.8], 43, 0.5, 0.48, { flou: 0.05 }); }),
  P("enleve", "le casque se soulève ; une seconde sans rien", 8, 5, (c) => { const k = lisse(k01(c.T, e(c).leve - 0.3, e(c).ote + 0.4)); return v(k, [-0.5, 1.62, -1.45], [0, -5], [5.5, 4.9], [1.8, 1.8], 43, 0.5, 0.47, { flou: 0.05 }); }),
  // 9. JE RIAIS
  P("riais", "la petite éclate de rire, une dent en moins ; la grande pleure et rit pareil", 9, 0, (c) => { const k = lisse(c.p); return v(k, [-0.45, 1.6, -1.45], [-3, 2], [4.9, 4.5], [1.75, 1.75], 43, 0.5, 0.47, { flou: 0.05 }); }),
  // 10. LA VAISSELLE
  P("remonte", "elle court vers l'ascenseur", 10, 0, (c) => { const m = suit(trajets(N(c as never)).remonte, c.T, 0.8).p, k = lisse(c.p); return v(k, [m[0], 1.4, m[2]], [6, -4], [7.0, 6.2], [1.7, 1.6], 46, 0.5, 0.5, { flou: 0.04 }); }),
  P("vaisselle", "papa, de dos, les mains dans la mousse", 10, 5, (c) => { const k = lisse(c.p); return v(k, [-0.5, 1.75, -1.75], [-4, 0], [8.6, 7.9], [2.0, 2.0], 45, 0.5, 0.49, { flou: 0.02 }); }),
  P("chantait", "il chante trois notes, tout bas ; elle est à la porte", 10, 9, (c) => { const k = lisse(c.p); return v(k, [0.42, 1.7, -1.95], [3, -2], [9.2, 8.6], [2.0, 1.95], 45, 0.5, 0.49, { flou: 0.0 }); }),
  P("fin", "elle chante la fin", 10, 13, (c) => { const k = lisse(c.p); return v(k, [1.28, 1.5, -1.6], [-16, -22], [6.2, 5.7], [1.8, 1.75], 44, 0.5, 0.48, { flou: 0.08 }); }),
  // 11. COMMENT
  P("comment", "il se retourne, une assiette à la main : « Comment tu la connais ? »", 11, 0, (c) => { const k = pose(c, 0.6); return v(k, [0.25, 1.75, -1.55], [8, 5], [8.7, 8.1], [2.0, 2.0], 45, 0.5, 0.48, { flou: 0.0 }); }),
  P("toujours", "« T'avais toujours ton casque. »", 11, 5, (c) => { const k = lisse(c.p); return v(k, [-0.6, 1.9, -1.6], [30, 34], [6.4, 5.9], [2.05, 2.05], 44, 0.5, 0.47, { flou: 0.1 }); }),
  P("rien", "elle ne dit rien ; ses joues se gonflent", 11, 9, (c) => { const k = lisse(c.p); return v(k, [1.18, 1.55, -1.35], [-22, -27], [5.9, 5.0], [1.8, 1.75], 43, 0.5, 0.47, { flou: 0.1 }); }),
  P("trompette", "trompette : elle, lui, puis le petit frère qui passe la tête", 11, 15, (c) => { const k = lisse(c.p); return v(k, [0.45, 1.7, -1.7], [2, 0], [9.0, 8.4], [2.0, 1.95], 45, 0.5, 0.48, { flou: 0.0 }); }),
  // 12. ET TOI ?
  P("question", "la verte repart dans son été ; à la fenêtre, une petite fille sans casque", 12, 0, (c) => { const k = lisse(c.p); return v(k, [0.55, 1.7, 0.4], [40, 33], [11.8, 10.6], [2.5, 2.3], 45, 0.5, 0.5, { flou: 0.0, bloom: 0.24 }); }),
  P("chanson", "elle chante à la fenêtre", 12, 6, (c) => { const k = lisse(Math.min(1, c.t / 2.2)); return v(k, [0.95, 1.62, -0.35], [40, 34], [7.4, 6.6], [2.0, 1.9], 45, 0.5, 0.49, { flou: 0.0, bloom: 0.24 }); }),
];
void borne; void t;
