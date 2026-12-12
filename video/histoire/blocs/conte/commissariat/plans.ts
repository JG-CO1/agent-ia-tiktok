/**
 * « Le commissariat des tickets » (humour) — découpage. Chaque plan démarre sur un MOT de la voix (indices de `npx tsx scripts/mots.ts humour-commissariat` ;
 * « ! » et « ? » sont des jetons à part) : aucun temps fixe. Coupes franches, coups de zoom (`zp`) sur les réactions, et le running gag : à chaque
 * réplique de la machine, plan sur la borne qui glisse jusqu'au GROS PLAN LISIBLE du ticket qui sort (`flou: 0`).
 */
import type { ReglageCine } from "../../cinema";
import type { CtxGen } from "../../types";
import { P, lisse, mel, mel3, plus, secousse, viser, type Cam, type V3 } from "../cam";
import type { EtatConte } from "../lib";
import { FONTAINE, GUICHET, MACH, MACHINE, PLANTE, R, SALLE, TICKET_H, acteur, acteurs, braqueurPos, tickets, type Role } from "./histoire";
import { centreTete, k01 } from "./poses";

/** État d'un plan de ce monde : `lieu` 0 dedans, 1 dehors ; `titre` (0..1) = titre d'accroche ; `compteur: false` cache le compteur de tickets. */
export type EtatC = EtatConte & { lieu?: number; titre?: number; compteur?: boolean };

const BASE: ReglageCine = { chaud: 0.03, sat: 1.16, contraste: 1.07, bloom: 0.28, seuil: 2.0, vignette: 0.18, ao: 1.0 };
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const E = (c: CtxGen) => R(c).e;

/** Coup de zoom : resserre le champ de `a` (fraction) à l'instant t0, retour en 0,3 s. */
function zp(T: number, t0: number, a = 0.1): number {
  const u = T - t0;
  if (u < 0 || u > 0.9) return 1;
  return 1 - a * Math.min(1, u / 0.045) * Math.exp(-u / 0.2);
}
/** État : caméra, étalonnage, lieu, calques. */
function S(cam: Cam, cine: ReglageCine = {}, o: { titre?: number; compteur?: boolean; lieu?: number } = {}): EtatConte {
  const e: EtatC = { cam, ciel: o.lieu === 1 ? "#8CC8F2" : "#CFE3D8", cine: { ...BASE, ...cine }, titre: o.titre, compteur: o.compteur, lieu: o.lieu ?? 0 };
  return e;
}
/** Tête (monde) d'un personnage. */
function tete(c: CtxGen, id: Role, T = c.T): V3 {
  const a = acteur(R(c), T, id);
  return centreTete(a.p, a.ry, a.pose, 1, a.rx ?? 0);
}
/** Obstacles verticaux (vue de dessus) : les autres personnages, la machine, la fontaine, les grandes plantes. */
type Obst = { x: number; z: number; r: number };
const FIXES: Obst[] = [
  { x: MACHINE[0], z: MACHINE[2], r: 0.62 },
  { x: FONTAINE[0], z: FONTAINE[2], r: 0.32 },
  ...[[-7.3, -5.4], [-7.3, 5.3], [7.2, 5.3], [4.6, 5.3]].map(([x, z]) => ({ x, z, r: 0.5 })),
];
function obstacles(c: CtxGen, T: number, sauf: Role): Obst[] {
  const d = R(c);
  const l: Obst[] = acteurs(d, T)
    .filter((a) => a.id !== sauf)
    .map((a) => ({ x: a.p[0], z: a.p[2], r: 0.95 }));
  if (T < d.e.lance - 0.4) l.push({ x: PLANTE[0], z: PLANTE[2], r: 0.45 });
  return [...l, ...FIXES];
}
/** La caméra en `pos` voit-elle `cible` sans obstacle (salle, cabine du guichet si permise, cloisons, comptoir, personnages) ? */
function voit(pos: V3, cible: V3, obs: Obst[], cabine: boolean): boolean {
  const dansSalle = pos[0] > SALLE.x0 + 0.35 && pos[0] < SALLE.x1 - 0.35 && pos[2] > SALLE.z0 + 0.35 && pos[2] < SALLE.z1 - 0.35 && pos[1] > 0.4 && pos[1] < SALLE.h - 0.3;
  if (!dansSalle) return false;
  const enCabine = (p: V3) => p[0] > GUICHET.xa - 0.05 && p[2] < GUICHET.zb + 0.1 && p[2] > GUICHET.za - 0.1;
  if (enCabine(pos) && !cabine) return false;
  for (const zc of [GUICHET.za - 0.08, GUICHET.zb + 0.08]) {
    const u = (zc - pos[2]) / (cible[2] - pos[2] || 1e-6);
    if (u > 0 && u < 1 && mel(pos[0], cible[0], u) > GUICHET.xa - 0.05 && mel(pos[1], cible[1], u) < 3.3) return false;
  }
  {
    const u = (GUICHET.xa - pos[0]) / (cible[0] - pos[0] || 1e-6);
    if (u > 0 && u < 1) {
      const z = mel(pos[2], cible[2], u);
      if (z > GUICHET.za && z < GUICHET.zb && mel(pos[1], cible[1], u) < GUICHET.h + 0.12) return false;
    }
  }
  const dx = cible[0] - pos[0];
  const dz = cible[2] - pos[2];
  const L2 = dx * dx + dz * dz;
  const L = Math.sqrt(L2);
  for (const o of obs) {
    const u = Math.max(0, Math.min(1 - 0.45 / Math.max(L, 0.5), ((o.x - pos[0]) * dx + (o.z - pos[2]) * dz) / (L2 || 1e-6)));
    if (Math.hypot(o.x - (pos[0] + dx * u), o.z - (pos[2] + dz * u)) < o.r) return false;
  }
  return true;
}
/**
 * Gros plan : caméra placée depuis la tête, à l'azimut (lacet du personnage + `off`, ou monde si `abs`), à `d`, hauteur relative `h`.
 * L'azimut est choisi UNE fois au début du plan (le premier qui voit la tête sans obstacle, en s'écartant par pas de 0,15), puis la caméra suit la tête.
 */
function gros(c: CtxGen, id: Role, off: number, d: number, fov: number, o: { h?: number; sy?: number; sx?: number; zoom?: number; cine?: ReglageCine; abs?: boolean; cabine?: boolean } = {}): EtatConte {
  const T0 = c.T - c.t;
  const a0 = acteur(R(c), T0, id);
  const base = (o.abs ? 0 : a0.ry) + off;
  const h = o.h ?? 0.15;
  // la vue doit rester dégagée sur TOUT le plan (début, milieu, fin) : les autres bougent
  const instants = [T0, T0 + c.d * 0.5, T0 + c.d - 0.02];
  const echantillons = instants.map((T) => ({ t: tete(c, id, T), obs: obstacles(c, T, id) }));
  let az = base;
  let meilleur = -1;
  for (const k of [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 7, -7, 8, -8, 9, -9, 10, -10]) {
    const z = base + k * 0.15;
    const n = echantillons.filter(({ t, obs }) => voit([t[0] + Math.sin(z) * d, t[1] + h, t[2] + Math.cos(z) * d], t, obs, !!o.cabine)).length;
    if (n > meilleur) {
      meilleur = n;
      az = z;
    }
    if (n === echantillons.length) break;
  }
  const t = tete(c, id, c.T);
  const pos: V3 = [t[0] + Math.sin(az) * d, t[1] + h, t[2] + Math.cos(az) * d];
  return S(viser(pos, t, fov * (o.zoom ?? 1), o.sx ?? 0.5, o.sy ?? 0.4), { focus: dist(pos, t), ouverture: 0.0006, flou: 0.005, ...o.cine });
}
/**
 * « Vu du guichet » : caméra DANS la cabine, derrière l'épaule de l'agente (hors des étagères du fond, x ≤ 7,2), visée sur la tête de `id`
 * à travers la vitre. Point fixe, léger travelling avant.
 */
function guichetVu(c: CtxGen, id: Role, fov: number, o: { sy?: number; zoom?: number; dy?: number } = {}): EtatConte {
  const t0 = tete(c, id, c.T);
  const t: V3 = [t0[0], t0[1] + (o.dy ?? 0), t0[2]];
  const pos: V3 = [mel(7.2, 7.0, lisse(c.p)), t[1] + 0.12, -1.55];
  return S(viser(pos, t, fov * (o.zoom ?? 1), 0.5, o.sy ?? 0.42), { focus: dist(pos, t), ouverture: 0.0005, flou: 0.004 });
}
/** Plan large / moyen : caméra en `pos`, visée `cible`. */
function large(c: CtxGen, pos: V3, cible: V3, fov: number, o: { sy?: number; sx?: number; cine?: ReglageCine; titre?: number; compteur?: boolean; lieu?: number } = {}): EtatConte {
  void c;
  return S(viser(pos, cible, fov, o.sx ?? 0.5, o.sy ?? 0.45), { focus: dist(pos, cible), ouverture: 0.0003, ...o.cine }, { titre: o.titre, compteur: o.compteur, lieu: o.lieu });
}
/** Centre (monde) du ticket pendu sous la fente. */
const TICKET_C: V3 = [MACHINE[0] + MACH.fente[0], MACH.fente[1] - TICKET_H / 2, MACHINE[2] + MACH.fente[2] + 0.02];
/**
 * Le running gag : plan sur la machine (écran-visage qui parle, bouton), puis glissé jusqu'au gros plan LISIBLE du ticket n° i
 * (≈ 60 % de la largeur, centré au-dessus des sous-titres, aucun flou).
 */
function surMachine(c: CtxGen, i: number): EtatConte {
  const tk = tickets(E(c))[i];
  const k = lisse(k01(c.T, tk.imp + 0.08, tk.imp + 0.72));
  const pos0: V3 = [MACHINE[0] - 1.15, 2.3, MACHINE[2] + 3.35];
  const cib0: V3 = [MACHINE[0], 2.0, MACHINE[2] + 0.3];
  const pos1: V3 = [TICKET_C[0] - 0.42, TICKET_C[1] + 0.05, TICKET_C[2] + 1.85];
  const pos = mel3(pos0, pos1, k);
  const cible = mel3(cib0, TICKET_C, k);
  return S(viser(pos, cible, mel(38, 30, k), 0.5, mel(0.45, 0.42, k)), { focus: dist(pos, cible), ouverture: 0.0002, flou: 0 });
}
/** Plan sur la machine seule (écran, gyrophare) : « Resquille détectée ». */
function machineSeule(c: CtxGen, d: number, fov: number, zoom = 1): EtatConte {
  const cible: V3 = [MACHINE[0], 2.6, MACHINE[2] + 0.3];
  const pos: V3 = [MACHINE[0] - 0.9, 2.5, MACHINE[2] + d];
  void c;
  return S(viser(pos, cible, fov * zoom, 0.5, 0.45), { focus: dist(pos, cible), ouverture: 0.0003, flou: 0 });
}

export const PLANS_COMMISSARIAT = [
  // ================================================================ 1 — L'URGENCE
  P("s1p1", "Dehors : l'inspecteur jaillit de sa voiture et fonce vers le commissariat (accroche, titre)", 0, 0, (c) => {
    const k = lisse(c.p);
    return large(c, [mel(17.6, 17.0, k), 2.0, mel(-1.4, -0.6, k)], [9.6, 2.7, 2.7], 50, { sy: 0.52, titre: 1, compteur: false, lieu: 1 });
  }),
  P("s1p2", "BAM : la porte claque, il s'écrase sur le comptoir, les feuilles volent ; « …des renforts, il y a un braquage en face ! »", 0, 6, (c) => {
    const titre = 1 - k01(c.T, 2.55, 2.85);
    const a = acteur(R(c), c.T, "policier");
    const k = lisse(c.p);
    const cible: V3 = [mel(a.p[0], 4.8, 0.3), 1.7, mel(a.p[2], -0.8, 0.3)];
    return large(c, [mel(0.6, 1.2, k), 2.7, 4.6], cible, 46 * zp(c.T, E(c).porte1 + 1.02, 0.1), { sy: 0.47, titre, compteur: false });
  }),
  P("s1p3", "« Prenez un ticket. » L'agente ne lève pas les yeux", 0, 15, (c) => {
    // longue focale depuis le fond de la salle : l'inspecteur traverse le champ en trombe (gag), l'agente ne bouge pas
    const t = tete(c, "accueil");
    const pos: V3 = [mel(-0.6, -0.3, lisse(c.p)), 2.55, -1.95];
    return S(viser(pos, t, 30, 0.5, 0.42), { focus: dist(pos, t), ouverture: 0.0005, flou: 0.004 });
  }),
  P("s1p4", "La machine : « Ticket quatre-vingt-sept. Attente : trois heures. »", 0, 18, (c) => surMachine(c, 0)),
  P("s1p5", "« Trois heures ?! »", 0, 24, (c) => gros(c, "policier", 0.64, 4.6, 36, { zoom: zp(c.T, E(c).troisQ, 0.14), sy: 0.4, abs: true })),
  P("s1p6", "« Mais je suis la police ! » : l'insigne, vu du guichet", 0, 27, (c) => guichetVu(c, "policier", 32, { zoom: zp(c.T, E(c).police1, 0.1) })),
  P("s1p7", "« Alors prenez un ticket police. »", 0, 33, (c) => gros(c, "accueil", 0.25, 4.6, 34, { sy: 0.42 })),
  P("s1p8", "« Ticket police numéro un. Attente : un mardi. »", 0, 38, (c) => surMachine(c, 1)),

  // ================================================================ 2 — LE BRAQUEUR
  P("s2p1", "« Bonjour, excusez-moi. » Le braqueur entre poliment", 1, 0, (c) => {
    // la caméra SUIT le braqueur (contrôle du rendu : à cible fixe il sortait du cadre sur « excusez-moi », mur vide ≈ 0,7 s)
    const k = lisse(c.p);
    const b = braqueurPos(E(c), c.T);
    return large(c, [1.2, 2.5, mel(5.6, 5.2, k)], [b[0], 1.75, b[2]], 42, { sy: 0.46 });
  }),
  P("s2p2", "« C'est pour un braquage. » vu du guichet", 1, 2, (c) => guichetVu(c, "braqueur", 46, { sy: 0.4, zoom: zp(c.T, E(c).braquage2, 0.08) })),
  P("s2p3", "« Prenez un ticket. » L'inspecteur bouche bée", 1, 6, (c) => large(c, [0.4, 2.8, 2.4], [4.0, 1.8, -2.1], 42, { sy: 0.45 })),
  P("s2p4", "« Ticket quatre-vingt-huit. Attente : deux jours. »", 1, 9, (c) => surMachine(c, 2)),
  P("s2p5", "« Très bien. J'ai apporté un livre. » Il s'assoit et lit", 1, 15, (c) => {
    const k = lisse(c.p);
    return large(c, [mel(-2.5, -2.1, k), 2.6, mel(-0.3, -0.7, k)], [0.4, 1.5, -4.5], 40, { sy: 0.46 });
  }),

  // ================================================================ 3 — LE FORMULAIRE
  P("s3p1", "« Mais c'est lui, le braqueur ! Arrêtez-le ! »", 2, 0, (c) => large(c, [3.3, 4.1, 0.5], [0.4, 1.4, -4.6], 40 * zp(c.T, E(c).arretez, 0.08), { sy: 0.42 })),
  P("s3p3", "« Une arrestation ? »", 2, 8, (c) => gros(c, "accueil", 0.3, 4.9, 34, { sy: 0.42 })),
  P("s3p4", "« Formulaire B-12, en trois exemplaires. »", 2, 11, (c) => {
    const cible: V3 = [5.52, 1.55, -2.45];
    const pos: V3 = [mel(2.5, 2.75, lisse(c.p)), 1.75, -2.4];
    return S(viser(pos, cible, 34, 0.5, 0.42), { focus: dist(pos, cible), ouverture: 0.0002, flou: 0 });
  }),
  P("s3p5", "« Au stylo bleu. »", 2, 16, (c) => gros(c, "accueil", 0.15, 4.4, 34, { sy: 0.42 })),
  P("s3p6", "« J'ai un stylo noir ! » vu du guichet", 2, 19, (c) => guichetVu(c, "policier", 48, { zoom: zp(c.T, E(c).noir, 0.1), sy: 0.46, dy: 0.3 })),
  P("s3p7", "« Alors prenez un ticket stylo. »", 2, 24, (c) => gros(c, "accueil", -0.2, 5.2, 36, { sy: 0.42 })),
  P("s3p8", "« Ticket stylo. Attente : une rentrée scolaire. »", 2, 29, (c) => surMachine(c, 3)),

  // ================================================================ 4 — LA FILE
  P("s4p1", "« Je passe devant, c'est une urgence ! »", 3, 0, (c) => {
    const k = lisse(c.p);
    return large(c, [mel(1.2, 1.7, k), 2.7, 2.4], [4.4, 1.8, -2.3], 42, { sy: 0.46 });
  }),
  P("s4p2", "« Hé, doucement ! Moi, j'attends depuis l'an deux mille ! »", 3, 7, (c) => gros(c, "papy", -0.35, 4.4, 36, { sy: 0.38, zoom: zp(c.T, E(c).he, 0.1) })),
  P("s4p3", "« Resquille détectée. » Gyrophare", 3, 17, (c) => machineSeule(c, 3.4, 40, zp(c.T, E(c).resquille, 0.12))),
  P("s4p4", "« Retour au ticket numéro un. » Rembobinage", 3, 19, (c) => large(c, [0.4, 2.8, 2.2], [3.8, 1.6, -2.9], 44, { sy: 0.46 })),
  P("s4p5", "« Ticket un. Attente : une éclipse totale. »", 3, 24, (c) => surMachine(c, 4)),

  // ================================================================ 5 — LE CRAQUAGE
  P("s5p1", "« Ça suffit ! » Rouge écarlate, vapeur", 4, 0, (c) => {
    const s = secousse(c.T, 0.04 * Math.max(0, 1 - (c.T - E(c).suffit) / 0.6));
    const g = gros(c, "policier", 0.4, 4.2, 34, { zoom: zp(c.T, E(c).suffit, 0.16), sy: 0.42 }) as EtatC;
    g.cam = { ...g.cam, pos: plus(g.cam.pos, s) };
    return g;
  }),
  P("s5p2", "« J'en ai marre de vos tickets ! » Coup de pied dans la chaise", 4, 3, (c) => large(c, [-0.6, 2.6, 2.6], [2.8, 1.4, -2.4], 44 * zp(c.T, E(c).coup, 0.1), { sy: 0.46 })),
  P("s5p3", "La plante vole, il glisse dans la flaque : vol plané, rebond sur les chaises", 4, 8, (c) => large(c, [-1.6, 3.1, 4.2], [2.2, 1.3, -1.6], 48 * zp(c.T, E(c).surChaises, 0.1), { sy: 0.47 })),
  P("s5p4", "« Ticket mille. Attente : jusqu'à la retraite. »", 4, 12, (c) => surMachine(c, 5)),
  P("s5p5", "« Monsieur… » Elle lève (enfin) les yeux", 4, 19, (c) => gros(c, "accueil", 0.2, 4.2, 34, { sy: 0.42, zoom: zp(c.T, E(c).monsieur, 0.08) })),
  P("s5p6", "« …vous froissez la file d'attente. » La guirlande de tickets", 4, 21, (c) => {
    const k = lisse(c.p);
    return large(c, [mel(4.8, 4.5, k), mel(3.7, 3.4, k), mel(3.4, 3.1, k)], [2.0, 0.3, -0.3], 42, { sy: 0.42 });
  }),

  // ================================================================ 6 — LA PLAINTE
  P("s6p1", "« Pardon, monsieur l'agent. » Le doigt levé, toujours assis", 5, 0, (c) => gros(c, "braqueur", 0.35, 4.4, 36, { sy: 0.4, abs: true })),
  P("s6p2", "« Contre qui ?! »", 5, 7, (c) => gros(c, "policier", 0.6, 4.2, 36, { zoom: zp(c.T, E(c).contre, 0.12), sy: 0.4 })),
  P("s6p3", "« Contre moi. J'ai braqué une banque ce matin. »", 5, 10, (c) => large(c, [-4.0, 2.5, -1.0], [0.4, 1.6, -4.3], 40, { sy: 0.46 })),
  P("s6p4", "« Ça m'a beaucoup choqué. » La main sur le cœur", 5, 18, (c) => gros(c, "braqueur", 0.2, 4.2, 34, { sy: 0.4, abs: true })),
  P("s6p5", "« Plainte contre soi-même : bureau de l'inspecteur Martin. » Coup de tampon", 5, 22, (c) => gros(c, "accueil", 0.3, 4.6, 36, { sy: 0.44, zoom: zp(c.T, E(c).martin1, 0.1) })),
  P("s6p6", "« Mais c'est moi, l'inspecteur Martin ! » vu du guichet", 5, 30, (c) => guichetVu(c, "policier", 48, { zoom: zp(c.T, E(c).martin2, 0.12), sy: 0.44, dy: 0.1 })),
  P("s6p7", "« Alors prenez un ticket. » Il traîne les pieds jusqu'à la machine", 5, 36, (c) => {
    const a = acteur(R(c), c.T, "policier");
    return large(c, [a.p[0] - 4.6, 2.6, a.p[2] + 3.4], [a.p[0], 1.5, a.p[2]], 38, { sy: 0.46 });
  }),
  P("s6p8", "« Ticket inspecteur Martin. Vous serez reçu par vous-même dans six heures. »", 5, 40, (c) => surMachine(c, 6)),

  // ================================================================ 7 — L'ATTENTE
  P("s7p1", "« On a le temps. » Il s'effondre sur la chaise à côté du braqueur", 6, 0, (c) => large(c, [mel(0.7, 0.4, lisse(c.p)), 3.0, 1.0], [-0.3, 1.5, -4.7], 40, { sy: 0.46 })),
  P("s7p2", "« Et toi, tu aurais tenu combien de tickets ? » Sous l'écran « N° 2 »", 6, 4, (c) => {
    const k = lisse(c.p);
    return large(c, [0.15, mel(2.5, 2.4, k), mel(2.0, 0.8, k)], [-0.2, 2.6, -5.0], 40, { sy: 0.47 });
  }),
];
