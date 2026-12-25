/** « Les tentes se souviennent » (camping-ombres) — les plans : coupes sur les mots, personnages entiers ; LE cadre de la toile revient, LE cadre de la table aussi. */
import type { PlanGen } from "../../types";
import type { EtatA } from "../atelier/Scene";
import { N } from "../atelier/temps";
import { P, secousse, viser, type Cam } from "../cam";
import { locTente, teteDe, type Voisine } from "./acteurs";
import { E, fen, k01, lisse, mel, type V3 } from "./histoire";

type O = { flou?: number; texte?: number; focus?: number; vig?: number; chaud?: number; sat?: number; bloom?: number; expo?: number };
function vue(cam: Cam, sujet: V3, o: O = {}): EtatA {
  const q = o.flou ?? 0.12, d = o.focus ?? Math.hypot(cam.pos[0] - sujet[0], cam.pos[1] - sujet[1], cam.pos[2] - sujet[2]);
  return { cam, texte: o.texte, cine: { focus: d, ouverture: mel(0.0002, 0.0016, q), flou: mel(0.003, 0.0105, q), chaud: o.chaud ?? 0.03, sat: o.sat ?? 1.18, contraste: 1.06, bloom: o.bloom ?? 0.18, seuil: 1.7, vignette: o.vig ?? 0.16, ao: 1.0, expo: o.expo ?? 1.08 } };
}
type C = { t: number; p: number; T: number; d?: number; data?: unknown };
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const v = (pos: V3, s: V3, fov: number, sx = 0.5, sy = 0.44, o: O = {}): EtatA => vue(viser(pos, s, fov, sx, sy), s, o);
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** Démarre vite puis se pose (jamais un mouvement linéaire). */
const pose = (c: { t: number }, s = 0.6): number => 1 - (1 - Math.min(1, c.t / s)) ** 3;
const e = (c: C) => E(N(c as never));
const S = (c: C, id = "alma"): V3 => teteDe(N(c as never), id, c.T) ?? [0, 1.9, 0];
const JOUR: O = { sat: 1.16, bloom: 0.12, vig: 0.12, chaud: 0.05, expo: 1.04 };
/** LE cadre de la toile : Alma assise à droite, l'ombre à gauche. `k` resserre à peine, `x` décale. */
const TOILE = (c: C, k: number, o: O = {}): EtatA => v(m3([-3.7, 2.5, 12.6], [-3.3, 2.35, 11.6], k), [0.2, 2.05, 0.8], 46, 0.5, 0.42, o);
/** LE cadre de la table. */
const TAB = (c: C, k: number): EtatA => v([0, mel(2.5, 2.4, k), mel(12.0, 11.6, k)], [0.0, 1.35, 0.5], 43, 0.5, 0.47, { ...JOUR, flou: 0.1 });
/** Face à une tente de l'allée : caméra et cible dans SON repère. */
const FACE = (id: Voisine, a: V3, b: V3, k: number, s: V3, fov: number, o: O = {}): EtatA => v(locTente(id, m3(a, b, k)).p, locTente(id, s).p, fov, 0.5, 0.43, o);

export const PLANS_CAMPING: PlanGen[] = [
  // 0. ELLE EST VIDE
  P("dresse", "une ombre immense se dresse dans la tente orange, bras levés ; Alma sursaute, sa lampe lui échappe", 0, 0, (c) => { const k = pose(c, 0.6); return v(plus(m3([-0.7, 1.9, 10.8], [-1.2, 2.3, 12.6], k), secousse(c.T, 0.035 * Math.exp(-c.T / 0.12))), m3([0.15, 2.35, 0.6], [0.15, 2.1, 0.6], k), mel(50, 46, k), 0.5, 0.43, { flou: 0.05, texte: 1 }); }),
  P("ouvre", "d'un trait, elle ouvre la fermeture : dedans, personne ; l'ombre bouge toujours", 0, 7, (c) => { const k = lisse(c.p); return v(m3([-1.9, 2.2, 11.4], [0.6, 2.0, 9.6], k), m3([0.3, 2.15, 0.2], [0.55, 1.85, 0.1], k), 47, 0.5, 0.43, { flou: 0.05, texte: 1 - k01(c.t, 0.22, 0.42) }); }),
  P("vide", "vue de dedans : elle passe la tête ; deux sacs de couchage, une lampe, personne", 0, 10, (c) => { const k = pose(c, 0.9); return v(m3([0.7, 2.7, 10.6], [-0.35, 2.3, 9.4], k), m3([-0.2, 1.75, 0.6], [-0.35, 1.6, 0.6], k), 46, 0.5, 0.43, { flou: 0.05, chaud: 0.05 }); }),
  // 1. LE CAMPING
  P("rien", "l'arche du camping, l'allée des tentes allumées, le lac au bout", 1, 0, (c) => { const k = lisse(c.p); return v(m3([1.0, 6.4, 20.6], [0.5, 3.9, 19.4], k), m3([0, 4.3, 4], [0, 3.4, 4], k), 51, 0.5, 0.42, { flou: 0.0 }); }),
  P("rejouent", "Alma avance dans l'allée ; de chaque côté, les toiles jouent leurs souvenirs", 1, 7, (c) => { const k = lisse(c.p); return v(m3([-0.8, 2.5, 5.4], [0.3, 2.0, 4.2], k), m3([0.2, 2.2, -7.6], [0.1, 1.75, -5.0], k), 52, 0.5, 0.45, { flou: 0.0 }); }),
  P("enombres", "deux vieux amoureux dansent, en ombres, sur la toile violette", 1, 16, (c) => FACE("violette", [-1.6, 2.4, 11.8], [-0.3, 2.2, 11.3], lisse(c.p), [0.5, 2.15, 0.6], 47, { flou: 0.05 })),
  // 2. LES VOISINS
  P("rouge", "la rouge : un monsieur en caleçon long chante dans sa brosse", 2, 0, (c) => FACE("rouge", [0.4, 1.7, 9.8], [-0.5, 2.3, 11.6], pose(c, 1.6), [0.52, 2.15, 0.6], 48, { flou: 0.05 })),
  P("verte", "la verte : une partie de cartes, quatre ombres", 2, 7, (c) => FACE("verte", [-1.2, 2.6, 12.2], [0.3, 2.3, 11.7], lisse(c.p), [-0.2, 2.0, 0.6], 51, { flou: 0.05 })),
  P("triche", "quelqu'un triche : les trois autres se tournent vers lui", 2, 18, (c) => FACE("verte", [1.6, 2.1, 12.0], [0.7, 2.0, 11.7], pose(c, 0.7), [-0.2, 1.85, 0.6], 51, { flou: 0.05 })),
  // 3. NOUS DEUX
  P("nous", "l'arrivée : ils montent la tente dos à dos ; leurs regards se ratent", 3, 0, (c) => { const k = lisse(c.p); return v(m3([1.9, 2.7, 13.6], [0.4, 2.3, 12.4], k), m3([0.4, 2.0, 1.4], [0.2, 1.75, 1.8], k), 47.5, 0.5, 0.45, { ...JOUR, flou: 0.05, chaud: 0.08 }); }),
  P("ete1", "premier été : la table, le bol, un hochement de tête", 3, 9, (c) => TAB(c, 0)),
  P("ete2", "deuxième été : le même cadre, elle a grandi", 3, 14, (c) => TAB(c, 0)),
  P("ete3", "troisième été : bonjour, merci, bonne journée ; il remonte ses lunettes du bout du doigt", 3, 19, (c) => { const k = k01(c.T, e(c).lunVrai - 0.5, e(c).lunVrai + 0.35); return v(m3([0, 2.5, 12.0], [0.7, 2.35, 11.2], k), m3([0.0, 1.35, 0.5], [-0.05, 1.4, 0.5], k), mel(43, 42, k), 0.5, 0.47, { ...JOUR, flou: 0.1 }); }),
  // 4. C'EST LUI
  P("nuit", "la nuit : la tente orange, elle est assise devant, l'ombre va et vient", 4, 0, (c) => { const k = lisse(c.p); return v(m3([-1.6, 3.4, 15.6], [-3.3, 2.7, 13.2], k), [0.2, 2.1, 0.6], 46, 0.5, 0.43, { flou: 0.02 }); }),
  P("ombre", "l'ombre s'agenouille et remonte ses lunettes : exactement son geste", 4, 3, (c) => { const k = lisse(c.p); return v(m3([-3.4, 2.5, 12.4], [-2.4, 2.3, 10.4], k), m3([0.05, 2.05, 0.7], [0.3, 1.95, 0.7], k), 47, 0.5, 0.42, { flou: 0.05 }); }),
  P("lui", "elle a compris : les deux mains sur la poitrine", 4, 7, (c) => { const h = S(c), k = pose(c, 0.9); return v([h[0] - mel(3.6, 3.0, k), 1.9, h[2] + mel(6.4, 5.5, k)], [h[0] - 0.25, 1.05, h[2]], 40, 0.5, 0.48, { flou: 0.28 }); }),
  // 5. IL RÉPÈTE
  P("bon", "la main dans les cheveux : « Bon. Alma. Je voulais te dire… »", 5, 0, (c) => TOILE(c, lisse(c.p))),
  P("non1", "« Non. Trop sérieux. »", 5, 6, (c) => { const k = pose(c, 0.8); return v(m3([-2.6, 2.0, 10.8], [-1.9, 2.1, 10.2], k), [0.24, 2.0, 0.5], 48, 0.5, 0.42, { flou: 0.05 }); }),
  P("salut", "« Salut, championne ! » le pouce, puis le check qui ne trouve personne", 5, 9, (c) => TOILE(c, 0.4 + 0.3 * lisse(c.p))),
  P("non2", "il se tape le front : « N'importe quoi. »", 5, 13, (c) => { const k = pose(c, 0.7); return v(m3([-1.6, 2.3, 11.2], [-2.6, 2.1, 10.6], k), [0.3, 2.0, 0.6], 48, 0.5, 0.42, { flou: 0.05 }); }),
  // 6. LE SAC VIDE
  P("sac", "dedans : il parle à son sac de couchage vide ; elle regarde par la porte", 6, 0, (c) => { const k = lisse(c.p); return v(m3([-0.7, 3.4, 11.4], [0.1, 2.9, 10.2], k), [-0.1, 1.6, 1.2], 46, 0.5, 0.45, { flou: 0.05, chaud: 0.05 }); }),
  P("repete", "elle écoute ; elle sourit", 6, 7, (c) => { const h = S(c), k = lisse(c.p); return v([h[0] - mel(3.0, 3.4, k), 1.75, h[2] + mel(5.6, 5.0, k)], [h[0] - 0.3, 1.05, h[2]], 40, 0.5, 0.48, { flou: 0.3 }); }),
  // 7. PAS LOIN
  P("pere", "« Je suis pas ton père. Je le sais. »", 7, 0, (c) => { const k = lisse(c.p); return v(m3([-3.9, 2.2, 11.4], [-3.2, 2.2, 10.8], k), [0.32, 2.0, 0.8], 47, 0.5, 0.42, { flou: 0.05 }); }),
  P("cherches", "« Mais si un jour tu cherches quelqu'un… »", 7, 8, (c) => TOILE(c, 0.3 + 0.7 * lisse(c.p))),
  P("loin", "très large : la nuit, le lac, elle est toute petite devant l'ombre", 7, 15, (c) => { const k = lisse(c.p); return v(m3([-1.4, 4.6, 22.0], [-1.0, 5.0, 24.0], k), [0.7, 2.9, 0], 47, 0.5, 0.48, { flou: 0.0 }); }),
  // 8. LES ÉTÉS D'AVANT
  P("avant1", "à côté de lui, l'été d'avant : la même ombre, le même geste", 8, 0, (c) => { const k = lisse(c.p); return v(m3([-2.4, 2.3, 12.0], [-1.8, 2.3, 11.2], k), [0.1, 2.05, 0.6], 47, 0.5, 0.42, { flou: 0.05 }); }),
  P("avant2", "et celui d'avant : trois Marc côte à côte", 8, 8, (c) => { const k = pose(c, 1.0); return v(m3([-2.6, 2.2, 11.6], [-2.1, 2.45, 12.6], k), [0.05, 2.05, 0.6], 47, 0.5, 0.42, { flou: 0.05 }); }),
  P("effet", "les ombres débordent de la toile et courent sur les pins et sur l'eau", 9, 0, (c) => { const k = 1 - (1 - Math.min(1, c.t / 2.4)) ** 2.4, q = lisse(c.p); return v(m3([-0.4, 3.0, 13.2], [mel(-0.2, 0.5, q), 8.8, 22.4], k), m3([0.1, 2.2, 0.6], [-1.25, 3.7, -2.4], k), mel(48, 56, k), 0.5, mel(0.44, 0.47, k), { flou: 0.0, bloom: 0.22 }); }),
  // 9. BIEN DORMI ?
  P("matin1", "premier matin : il tend un bol, il sourit, il tourne la tête trop tard", 10, 0, (c) => TAB(c, 1)),
  P("matin2", "un autre été, le même matin", 10, 3, (c) => TAB(c, 1)),
  P("matin3", "encore un autre : « Bien dormi ? »", 10, 7, (c) => TAB(c, 1)),
  // 10. MON OMBRE À MOI
  P("laisse", "elle répète à son tour, devant la chaussure de Marc ; elle se tape le front, comme lui", 11, 0, (c) => { const k = lisse(c.p); return v(m3([1.5, 2.6, 11.4], [0.6, 2.3, 10.4], k), [0.02, 1.3, 4.4], 46, 0.5, 0.45, { flou: 0.12, chaud: 0.05 }); }),
  P("dehors", "dehors, sur la toile : son ombre à elle ; Marc revient avec la vaisselle", 11, 6, (c) => { const k = lisse(c.p); return v(m3([-0.7, 2.6, 13.6], [-1.2, 2.5, 13.0], k), [0.45, 2.05, 0.8], 47, 0.5, 0.42, { flou: 0.04 }); }),
  P("lue", "il s'arrête ; la casserole glisse dans l'herbe, sans un bruit", 12, 0, (c) => { const k = lisse(c.p); return v(m3([-2.6, 2.4, 13.2], [-3.3, 2.3, 12.2], k), [0.35, 2.0, 1.0], 47, 0.5, 0.43, { flou: 0.05 }); }),
  P("plus", "l'ombre d'Alma : « Moi non plus, je suis pas loin. »", 12, 8, (c) => { const k = pose(c, 0.9); return v(m3([-2.2, 2.2, 12.2], [-1.8, 2.2, 11.6], k), [0.58, 2.0, 0.6], 47, 0.5, 0.42, { flou: 0.05 }); }),
  P("enleve", "il enlève ses lunettes", 12, 15, (c) => { const h = S(c, "marc"), k = lisse(c.p); return v([h[0] - mel(2.6, 2.3, k), 2.35, h[2] + mel(8.0, 7.2, k)], [h[0] - 0.12, 1.62, h[2]], 40, 0.5, 0.46, { flou: 0.3 }); }),
  // 11. MIDI
  P("matin4", "le même matin, le même cadre ; elle pousse son tabouret à côté du sien", 13, 0, (c) => TAB(c, 1)),
  P("midi", "ils parlent, ils parlent ; le soleil monte jusqu'à midi", 13, 6, (c) => { const k = lisse(c.p); return v(m3([0.4, 2.4, 11.4], [-0.5, 2.6, 11.0], k), [-0.35, 1.45, 0.9], 40, 0.5, 0.46, { ...JOUR, flou: 0.1 }); }),
  // 12. ET TOI
  P("question", "les deux devant le lac, visages vers nous ; la tente veille derrière", 14, 0, (c) => { const k = lisse(c.p); return v(m3([0.9, 3.3, 13.4], [0.3, 3.0, 12.2], k), [0.0, 1.55, 2.6], 44, 0.5, 0.46, { flou: 0.08 }); }),
  P("check", "sur la toile, derrière eux, leurs deux ombres réussissent le check", 14, 7, (c) => { const k = lisse(Math.min(1, c.t / 2.2)); return v(m3([0.4, 3.7, 14.4], [0.0, 4.2, 15.2], k), m3([0, 1.7, 1.8], [0, 1.85, 0.6], k), 44, 0.5, 0.46, { flou: 0.0 }); }),
];
void fen;
