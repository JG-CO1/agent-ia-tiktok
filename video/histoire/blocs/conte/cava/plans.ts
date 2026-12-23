/**
 * « Règle n°20 » (cava) — 32 plans, tous coupés sur un mot (table DECOUPE de histoire.ts). Un plan sur trois environ en gros plan (fond flou), jamais
 * deux valeurs identiques à la suite. La bande de l'animation S'ABONNER (51 à 64 % de la hauteur) reste sans visage au plan s12p1.
 */
import type { ReglageCine } from "../../cinema";
import type { CtxGen, PlanGen } from "../../types";
import type { EtatA } from "../atelier/Scene";
import { surface } from "../atelier/fissures";
import { P, lisse, mel, viser, type V3 } from "../cam";
import { pt } from "../fleurs/poses";
import { sqDe } from "./def";
import { PANNEAU, PANNEAU2 } from "./decors";
import { DECOUPE, E, H, N, S, estMini, tempsEclats, type Donnees, type Seg } from "./histoire";

type Amb = "or" | "jour" | "dedans" | "nuit" | "bleu" | "aube";
const G: Record<Amb, ReglageCine> = {
  or: { chaud: 0.05, sat: 1.12, contraste: 1.06, bloom: 0.5, seuil: 1.1, vignette: 0.32, expo: 1.1, lumieres: [1.06, 1.0, 0.94], ombres: [0.96, 0.92, 1.08], grain: 0.02 },
  jour: { chaud: 0.02, sat: 1.12, contraste: 1.05, bloom: 0.4, seuil: 1.15, vignette: 0.26, expo: 1.06, lumieres: [1.04, 1.0, 0.96], ombres: [0.95, 0.97, 1.06], grain: 0.018 },
  dedans: { chaud: 0.04, sat: 1.1, contraste: 1.05, bloom: 0.42, seuil: 1.12, vignette: 0.3, expo: 1.1, lumieres: [1.05, 1.0, 0.95], ombres: [0.97, 0.94, 1.05], grain: 0.02 },
  nuit: { chaud: 0.04, sat: 1.12, contraste: 1.07, bloom: 0.6, seuil: 1.08, vignette: 0.42, expo: 1.3, lumieres: [1.08, 1.0, 0.92], ombres: [0.9, 0.9, 1.16], grain: 0.028 },
  bleu: { chaud: -0.02, sat: 1.06, contraste: 1.08, bloom: 0.6, seuil: 1.08, vignette: 0.48, expo: 1.28, lumieres: [1.05, 1.0, 0.95], ombres: [0.86, 0.92, 1.2], grain: 0.03 },
  aube: { chaud: 0.06, sat: 1.14, contraste: 1.04, bloom: 0.36, seuil: 1.15, vignette: 0.24, expo: 1.0, lumieres: [1.07, 1.01, 0.93], ombres: [0.98, 0.95, 1.04], grain: 0.016 },
};
const NET: ReglageCine = { flou: 0, ouverture: 0 };
/** Gros plan : fond franchement flou. */
const GP: ReglageCine = { ouverture: 0.0011, flou: 0.0075 };
const MOY: ReglageCine = { ouverture: 0.0005, flou: 0.0045 };
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const mv = (a: V3, b: V3, q: number): V3 => [mel(a[0], b[0], q), mel(a[1], b[1], q), mel(a[2], b[2], q)];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
type Opt = { texte?: number; sx?: number; fx?: EtatA["fx"]; foyer?: V3; roulis?: number };
function vue(amb: Amb, pos: V3, look: V3, fov: number, sy = 0.45, cine: ReglageCine = {}, o: Opt = {}): EtatA {
  return { cam: viser(pos, look, fov, o.sx ?? 0.5, sy), texte: o.texte, fx: o.fx, cine: { ...G[amb], focus: dist(pos, o.foyer ?? look), ...MOY, ...cine } };
}
const trv = (c: CtxGen, amb: Amb, a: V3, b: V3, la: V3, lb: V3, fov: number | [number, number], sy = 0.45, cine: ReglageCine = {}, o: Opt = {}, k = lisse(c.p)): EtatA => vue(amb, mv(a, b, k), mv(la, lb, k), typeof fov === "number" ? fov : mel(fov[0], fov[1], k), sy, cine, o);
/** Centre de la tête d'un personnage (monde), à l'instant `T`. */
const tete = (d: Donnees, T: number, id: string, p: V3 = [0, 0.4, 0]): V3 => { const s = sqDe(d, T, id); return s ? pt(s.tete, p) : [0, 2, 0]; };
/** Vacarme : tremblement amorti de la caméra. */
const secoue = (T: number, t0: number, a: number, tau = 0.35): V3 => { if (T < t0) return [0, 0, 0]; const k = a * Math.exp(-(T - t0) / tau); return [Math.sin(T * 71) * k, Math.sin(T * 59 + 1) * k, Math.sin(T * 47 + 2) * k * 0.5]; };

type Fn = (c: CtxGen) => EtatA;
const PL: Record<Seg, [string, Fn]> = {
  // ---------------------------------------------------------------- 1 La joue
  s1p1: ["IMAGE 0 — « J'ai dit “ça va” » (accroche) : très gros plan de Noé, la fissure dorée lui traverse DÉJÀ la joue, un tesson tombe, son œil le suit, sa main monte ; derrière, le copain attend", (c) => {
    const h: V3 = [0.25, 1.98, 0.02];
    return trv(c, "or", add(h, [0.62, 0.02, 2.95]), add(h, [0.6, 0.0, 2.72]), h, h, 38, 0.445, GP, { texte: c.T < 1.42 ? 1 : 1 - (c.T - 1.42) / 0.1 });
  }],
  s1p2: ["« Et ma joue s'est fissurée » : Noé regarde l'or au bout de ses doigts ; derrière lui, Adam sursaute, main sur la bouche", (c) => trv(c, "or", [1.5, 1.95, 4.7], [1.3, 1.9, 4.2], [-0.3, 1.5, -0.6], [-0.3, 1.5, -0.6], 46, 0.42)],
  // ---------------------------------------------------------------- 2 La règle
  s2p1: ["« C'est la règle n°20 » : le panneau, puis la caméra glisse sur un voisin qui jure que « ça va »… et se fend en direct", (c) => {
    const e = E(N(c)), k = lisse((c.T - e.c.s2p1 - 1.15) / 1.3);
    return vue("or", mv([-1.35, 2.75, 3.1], [0.35, 2.05, 4.6], k), mv([PANNEAU[0], 2.75, PANNEAU[2]], [0.42, 1.75, -0.2], k), mel(48, 50, k), mel(0.46, 0.44, k), c.T < e.c.s2p1 + 1.6 ? NET : {});
  }],
  s2p2: ["« Sinon, tu craques. Genre, en vrai » : son doigt de porcelaine se détache, rebondit, il le ramasse poliment", (c) => trv(c, "or", [0.2, 1.55, 4.5], [0.25, 1.4, 4.1], [0.72, 1.28, -0.3], [0.72, 1.2, -0.2], 49, 0.46)],
  // ---------------------------------------------------------------- 3 Personne va bien
  s3p1: ["« La boulangère, elle a l'oreille au scotch » : l'oreille glisse, elle la rattrape, un coup de scotch, sourire", (c) => trv(c, "dedans", [1.35, 2.35, 2.2], [1.1, 2.4, 1.0], [-0.05, 1.95, -2.0], [0.02, 2.22, -2.0], [46, 40], 0.42, { ouverture: 0.0007, flou: 0.0055 })],
  s3p2: ["« Mon prof de maths, il tient avec des agrafes » : clac sur la joue, clac sur le front, devant ses équations", (c) => trv(c, "dedans", [-0.35, 2.35, 2.6], [-0.7, 2.45, 1.0], [-0.5, 2.25, -2.75], [-0.62, 2.4, -2.75], [47, 41], 0.42)],
  s3p3: ["« Personne va bien, ici » (contrechamp) : toute la classe fissurée lève le pouce ; Noé au milieu", (c) => trv(c, "dedans", [0.45, 2.5, -3.55], [0.25, 2.35, -3.1], [0, 1.3, 1.6], [0, 1.35, 1.6], 58, 0.44)],
  // ---------------------------------------------------------------- 4 Sami
  s4p1: ["« Sauf mon grand frère, Sami » : il arrive, impeccable ; Noé l'inspecte à la loupe, rien", (c) => trv(c, "jour", [0.45, 1.9, 6.4], [0.4, 2.0, 5.2], [0.05, 1.75, -1.0], [0.2, 1.7, -0.1], 50, 0.44)],
  s4p2: ["SAMI : « Ça va, frérot. T'inquiète. » (gros plan) : clin d'œil, pouce de cuir", (c) => { const h: V3 = [-0.42, 2.42, -0.35]; return trv(c, "jour", add(h, [1.25, -0.05, 3.45]), add(h, [1.15, -0.05, 3.15]), add(h, [-0.05, -0.12, 0.1]), add(h, [-0.05, -0.1, 0.1]), 37, 0.42, GP); }],
  s4p3: ["« Il dit ça tous les jours. J'le trouvais trop fort » : Sami fait voler les crêpes, Noé applaudit", (c) => trv(c, "dedans", [0.7, 2.25, 6.2], [0.5, 2.25, 5.6], [0.12, 1.85, -0.7], [0.12, 1.85, -0.7], 52, 0.47)],
  // ---------------------------------------------------------------- 5 Les gants
  s5p1: ["« Par contre, il garde ses gants. Tout l'temps » (gros plan) : il resserre le cuir noir", (c) => trv(c, "jour", [0.75, 2.05, 2.55], [0.6, 1.95, 2.2], [-0.52, 1.72, 0.3], [-0.52, 1.68, 0.3], 40, 0.46, GP)],
  s5p2: ["« Même en plein été » : bermuda, pieds dans la pataugeoire… et gants de cuir ; la glace de Noé fond", (c) => trv(c, "jour", [0.5, 2.1, 5.3], [0.45, 2.05, 5.0], [0.02, 1.35, -0.1], [0.02, 1.35, -0.1], 50, 0.46)],
  s5p3: ["« Même pour manger. Il me dit qu'c'est un style » : la fourchette en gants, puis la pose", (c) => trv(c, "dedans", [1.05, 2.05, 2.1], [0.75, 2.05, 1.6], [-0.85, 1.72, -1.5], [-0.95, 1.8, -1.5], [44, 42], 0.43)],
  // ---------------------------------------------------------------- 6 Le gant arraché
  s6p1: ["« Mardi, pour rigoler, j'ai tiré sur un gant » : la cuisine, le soir ; Noé tire, tire… le gant cède, il part en arrière", (c) => { const e = E(N(c)); return trv(c, "nuit", add([0.25, 2.15, 6.5], secoue(c.T, e.cede, 0.05)), add([0.2, 2.05, 5.9], secoue(c.T, e.cede, 0.05)), [0.12, 1.5, 0.1], [0.15, 1.5, 0.2], 50, 0.46); }],
  s6p2: ["« Et dessous… y'avait du scotch » (gros plan) : une main en morceaux, la lumière passe entre les tessons", (c) => { if (estMini(c.T)) return { ...vue("nuit", [-0.12, 2.32, 4.75], [-0.16, 2.54, 1.4], 47, 0.5, { bloom: 0.35, ouverture: 0.0004, flou: 0.004 }), mini: true } as EtatA; const s = sqDe(N(c), c.T, "sami")!, m = pt(s.coudeD, [0, -0.5, 0]); return trv(c, "nuit", add(m, [0.0, 0.24, 2.5]), add(m, [-0.05, 0.2, 1.95]), m, m, 38, 0.46, GP, { sx: 0.5 }); }],
  s6p3: ["« …et des morceaux » : le rire de Noé s'éteint, le gant vide dans les mains", (c) => { const h = tete(N(c), c.T, "noe"); return trv(c, "nuit", add(h, [-1.6, 0.05, 2.5]), add(h, [-1.45, 0.02, 2.25]), add(h, [0, -0.22, 0]), add(h, [0, -0.18, 0]), 42, 0.42, GP); }],
  // ---------------------------------------------------------------- 7 Depuis quand ?
  s7p1: ["« Sa main, son bras, son cou. Il était cassé de partout » : la caméra suit la fissure, de la main au visage", (c) => {
    const d = N(c), e = E(d), s = sqDe(d, c.T, "sami")!, m = pt(s.coudeD, [0, -0.45, 0]), b = pt(s.coudeD, [0, -0.02, 0]), v = pt(s.tete, [-0.05, 0.2, 0]);
    const k1 = lisse((c.T - e.manche + 0.1) / 0.75), k2 = lisse((c.T - e.col + 0.05) / 0.9), k3 = lisse((c.T - e.partout) / 1.0);
    const cible = mv(mv(m, b, k1), v, k2);
    return vue("bleu", add(cible, mv([0.2, 0.2, 2.1], [1.6, 0.05, 2.5 + 0.5 * k3], k2)), cible, mel(38, 40, k2), 0.43, GP);
  }],
  s7p2: ["NOÉ : « Depuis quand ? » : par-dessus l'épaule de Sami", (c) => { const h = tete(N(c), c.T, "noe"); return trv(c, "bleu", [-1.55, 2.55, 3.1], [-1.45, 2.5, 2.9], add(h, [-0.1, -0.35, 0]), add(h, [-0.1, -0.33, 0]), 46, 0.42, MOY); }],
  s7p3: ["SAMI : « Depuis qu'papa est plus là » (gros plan) : la chaise vide, la veste d'homme sur le dossier", (c) => trv(c, "bleu", [1.35, 2.35, -0.35], [1.1, 2.2, -0.75], [0.0, 1.12, -3.05], [0.0, 1.14, -3.05], 42, 0.44, { ouverture: 0.0006, flou: 0.005 })],
  s7p4: ["SAMI : « Fallait bien qu'y'en ait un qui dise que ça va » : il ne quitte pas la chaise des yeux", (c) => { const h = tete(N(c), c.T, "sami"); return trv(c, "bleu", add(h, [2.35, 0.02, -1.85]), add(h, [2.15, 0.02, -1.7]), add(h, [0, -0.1, 0]), add(h, [0, -0.08, 0]), 41, 0.42, GP); }],
  // ---------------------------------------------------------------- 8 La vérité
  s8p1: ["« J'savais pas quoi faire. Alors j'ai dit la vérité » : les deux frères, la chaise entre eux ; Noé fait un pas", (c) => trv(c, "bleu", [-0.7, 2.7, 6.6], [-0.35, 2.4, 5.7], [0.1, 1.5, 0.1], [0.0, 1.5, 0.2], 50, 0.46)],
  s8p2: ["NOÉ : « Moi, ça va pas, Sami. Il me manque trop. » : il lève les yeux vers lui", (c) => { const h = tete(N(c), c.T, "noe"); return trv(c, "bleu", add(h, [-2.05, 0.15, 2.35]), add(h, [-1.85, 0.1, 2.05]), add(h, [0, -0.18, 0]), add(h, [0, -0.14, 0]), 42, 0.42, GP); }],
  s8p3: ["« Et ma joue… elle s'est refermée » (très gros plan) : l'or court dans la fissure et la soude", (c) => { const s = sqDe(N(c), c.T, "noe")!, j = surface(s, "joueG", [0.3, 0.02], 0); return trv(c, "nuit", add(j, [-1.3, 0.05, 1.75]), add(j, [-1.1, 0.03, 1.4]), add(j, [-0.06, 0, 0]), add(j, [-0.06, 0, 0]), 38, 0.42, { ...GP, bloom: 0.45, expo: 1.18 }); }],
  // ---------------------------------------------------------------- 9 Moi non plus
  s9p1: ["« Il m'a regardé. Il tremblait » : Sami baisse les yeux sur lui, la lumière bat sous le sweat", (c) => trv(c, "bleu", [2.0, 2.2, 4.4], [1.75, 2.15, 3.9], [-0.45, 1.65, 0.5], [-0.5, 1.7, 0.5], 46, 0.43)],
  s9p2: ["SAMI : « Moi non plus, frérot. Ça va pas du tout. » (gros plan) : les fissures s'illuminent", (c) => { const h = tete(N(c), c.T, "sami"); return trv(c, "nuit", add(h, [2.35, -0.02, 2.2]), add(h, [2.05, -0.02, 1.95]), add(h, [0, -0.1, 0]), add(h, [0, -0.06, 0]), 40, 0.42, { ...GP, bloom: 0.55 }); }],
  // ---------------------------------------------------------------- 10 Tout a pété
  s10p1: ["« Et là, tout a pété » : la coque de porcelaine explose, plus de mille éclats blancs et dorés vers nous, au ralenti", (c) => {
    const e = E(N(c)), sm = tempsEclats(c.T - e.boum), k = lisse((c.T - e.c.s10p1) / 3), fl = c.T < e.boum ? 0 : Math.exp(-(c.T - e.boum) / 0.07) * 0.85;
    return vue("nuit", add(mv([0.2, 2.1, 6.7], [0.3, 1.95, 5.9], k), secoue(c.T, e.boum, 0.12, 0.3)), [0.1, 1.6, 0.1], 51, 0.46, { bloom: 0.42, expo: 1.16, ouverture: 0.0004, flou: 0.004 }, { fx: { flash: ["#FFE7B0", fl] } as EtatA["fx"], foyer: [S[0], 1.6, S[2] + 0.4 * sm] });
  }],
  s10p2: ["« Mille morceaux, dans toute la cuisine » : Noé derrière son bras, les éclats tournent, la lampe balance", (c) => trv(c, "nuit", [-1.55, 2.15, 4.0], [-1.35, 2.1, 3.6], [1.05, 1.72, 0.85], [1.03, 1.7, 0.85], 46, 0.44, { bloom: 0.45 })],
  s10p3: ["« Et dessous, y'avait mon frère. Entier. Qui pleurait » : Sami intact, mains nues, tombe à genoux ; Noé court, ils se serrent", (c) => {
    const e = E(N(c)), k = lisse((c.T - e.c.s10p3) / 1.2), k2 = lisse((c.T - e.genoux) / 1.3);
    return vue("nuit", mv(mv([0.6, 2.1, 5.5], [0.45, 2.0, 5.0], k), [0.85, 1.75, 4.3], k2), mv([-0.45, 1.6, 0.4], [-0.45, 1.25, 0.5], k2), mel(48, 45, k2), 0.45, { ouverture: 0.0006, flou: 0.005 });
  }],
  // ---------------------------------------------------------------- 11 Trop grands
  s11p1: ["« Ses gants, c'est moi qui les ai, maintenant » : Noé et ses gants géants ; Sami, mains nues, éclate de rire", (c) => trv(c, "aube", [0.35, 1.75, 5.6], [0.15, 1.8, 4.6], [0.0, 1.5, -2.6], [-0.12, 1.55, -0.8], 49, 0.46)],
  s11p2: ["« Mais ça va. Et ma joue, elle a rien dit » (gros plan) : il touche sa joue, rien ; il sourit", (c) => { const h = tete(N(c), c.T, "noe"); return trv(c, "aube", add(h, [0.75, 0.06, 3.35]), add(h, [0.65, 0.04, 3.0]), add(h, [0.12, -0.12, 0]), add(h, [0.12, -0.1, 0]), 38, 0.42, GP); }],
  // ---------------------------------------------------------------- 12 Et toi ?
  s12p1: ["« Abonne-toi, et t'es d'la ville. Demain, règle n°21 » : les deux frères au pied du panneau du lendemain", (c) => trv(c, "aube", [0.05, 1.7, 7.4], [0.05, 1.75, 6.9], [0.05, 2.55, -0.4], [0.05, 2.55, -0.4], 47, 0.345, NET)],
  s12p2: ["« Et toi, ça va ? Pour de vrai ? » (gros plan) : Noé nous regarde ; une petite fente dorée court dans le coin de l'image", (c) => { const h: V3 = [0.84, 1.96, 0.26]; return trv(c, "aube", add(h, [-0.3, 0.02, 3.3]), add(h, [-0.22, 0.0, 2.75]), add(h, [-0.02, -0.08, 0]), add(h, [-0.02, -0.05, 0]), 38, 0.42, GP); }],
};
export const PLANS_CAVA: PlanGen[] = DECOUPE.map(([id, s, m]) => P(id, PL[id][0], s, m, PL[id][1]));
export { H };
