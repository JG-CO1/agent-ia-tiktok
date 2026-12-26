/**
 * « Les pas de mon frère » (regle-pas) — le TEMPS et LES PAS : découpage calé sur les mots, lieux, instants nommés, et UNE SEULE liste d'empreintes
 * (position, angle, taille) qui sert au sable (sable.ts), à l'eau qui s'écarte (eaux.ts), aux marcheurs (marche.ts) et à l'effet (effets.ts). PUR (aucun DOM).
 * Tout part d'un mot ou d'une coupe. Indices : `npx tsx scripts/mots.ts regle-pas`.
 */
import { f, horloge, t, type Donnees } from "../atelier/temps";
import { PI, borne, k01, lisse, mel, type V3 } from "../fleurs/poses";
export { PI, alea, borne, fen, k01, lisse, mel, pt, tr, type M4, type Mb, type Pose, type V3 } from "../fleurs/poses";
export { N, bavarde, dit, f, t, type Donnees } from "../atelier/temps";

export const DECOUPE = [
  ["vague", 0, 0], ["pieds", 0, 3], ["haut", 0, 7],
  ["regle", 1, 0], ["marelle", 1, 7], ["orteil", 1, 15],
  ["chat", 2, 0], ["toit", 2, 9],
  ["frere", 3, 0], ["matins", 3, 6], ["retard", 3, 16],
  ["avance", 4, 0], ["lent", 4, 6],
  ["quai", 5, 0], ["restes", 5, 7],
  ["chaussures", 6, 0], ["premier", 6, 5],
  ["sommeil", 7, 0], ["entrepot", 7, 4], ["jamais", 7, 8],
  ["truc", 8, 0], ["enormes", 8, 7], ["minuscules", 8, 10],
  ["traine", 9, 0], ["effet", 9, 6],
  ["dernier", 10, 0], ["restait", 10, 8], ["ferme", 10, 11],
  ["matin", 11, 0], ["souriant", 11, 10], ["petitspas", 11, 15],
  ["abonne", 12, 0], ["demain", 12, 6], ["question", 12, 9],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export const H = horloge(DECOUPE);
export type Plan = (typeof DECOUPE)[number][0];
/**
 * vague = le bout du chemin, là où la mer arrive ; plage = le chemin de pas, mer haute, aujourd'hui ; jadis = le même, mer basse, à sept ans ; matin = le même, le lendemain, mer basse ;
 * affiche = l'esplanade et son panneau ; ville = l'esplanade ; toit ; quai = l'arrêt du bus ; entrepot ; ecole = la porte bleue ; bouton = le dessin dans le sable ; finale = la mer s'ouvre autour d'eux deux.
 */
export type Lieu = "vague" | "plage" | "jadis" | "matin" | "affiche" | "ville" | "toit" | "quai" | "entrepot" | "ecole" | "bouton" | "finale";
const LIEU: Record<Plan, Lieu> = {
  vague: "vague", pieds: "plage", haut: "plage", regle: "affiche", marelle: "ville", orteil: "ville", chat: "ville", toit: "toit",
  frere: "jadis", matins: "jadis", retard: "jadis", avance: "jadis", lent: "jadis", quai: "quai", restes: "plage",
  chaussures: "plage", premier: "plage", sommeil: "plage", entrepot: "entrepot", jamais: "plage", truc: "plage", enormes: "plage", minuscules: "plage", traine: "plage", effet: "plage",
  dernier: "ecole", restait: "ecole", ferme: "ecole", matin: "matin", souriant: "matin", petitspas: "matin", abonne: "bouton", demain: "toit", question: "finale",
};
/** Miniatures : deux scènes posées hors du film ; 201 = son petit pied au-dessus de l'empreinte géante, 202 = la mer coupée en deux. */
export const MINI = 200;
export const planDe = (d: Donnees, T: number): Plan | "mini1" | "mini2" => (T >= MINI + 1.5 ? "mini2" : T >= MINI ? "mini1" : H.seg(d, T));
export const lieuDe = (d: Donnees, T: number): Lieu => (T >= MINI ? "plage" : LIEU[H.seg(d, T)]);

// ------------------------------------------------------------------ Tailles
/** Ruben ; Lison à douze ans, à sept ans. */
export const ER = 1.32, E12 = 0.78, E7 = 0.56;

// ------------------------------------------------------------------ LES PAS
/** Un pas posé : la CHEVILLE au sol, le milieu du corps à cet instant, l'angle, le côté (1 = gauche). */
export type Empreinte = { x: number; z: number; cx: number; cz: number; ry: number; c: 1 | -1 };
/** Une semelle : longueur, largeur, avance du milieu de la semelle sur la cheville, profondeur dans le sable. */
export type Semelle = { l: number; w: number; av: number; prof: number; nu?: boolean };
export const S_RUBEN: Semelle = { l: 1.2, w: 0.64, av: 0.15, prof: 0.1 }, S_LISON: Semelle = { l: 0.42, w: 0.26, av: 0.035, prof: 0.045 }, S_L12: Semelle = { l: 0.54, w: 0.36, av: 0.047, prof: 0.06 };
/** Le pas de Ruben à côté d'elle : minuscule pour lui. Écart latéral des pieds. */
export const PAS = 0.66, LAT_R = 0.38, LAT_L = 0.125, COTE = 1.72;
/** Une file de pas : `centre(k)` = le milieu du corps au k-ième pas ; `lat` = écart de chaque pied ; le pas 0 est un pied droit (-1). */
export function file(n: number, centre: (k: number) => { x: number; z: number; ry: number }, lat: number, dep: 1 | -1 = -1): Empreinte[] {
  return Array.from({ length: n }, (_, k) => { const m = centre(k), c = (k % 2 ? -dep : dep) as 1 | -1; return { x: m.x + Math.cos(m.ry) * lat * c, z: m.z - Math.sin(m.ry) * lat * c, cx: m.x, cz: m.z, ry: m.ry, c }; });
}
/** La ligne du chemin sur la plage : droite devant nous, puis elle ondule jusqu'à l'école. */
export const Z0 = 1.6, NP = 93, ZFIN = Z0 - (NP - 1) * PAS;
export const ligne = (z: number): number => 1.5 * Math.sin((z + 8) / 9.5) * lisse((-z - 8) / 16);
const cap = (z: number): number => Math.atan2(ligne(z - 0.4) - ligne(z + 0.4), -0.8);
/** `dx` = décalage de la file (0 = Ruben, COTE = Lison). */
const surLigne = (dx: number, z0 = Z0) => (k: number) => { const z = z0 - k * PAS; return { x: ligne(z) + dx, z, ry: PI + Math.atan2(Math.sin(cap(z) - PI), Math.cos(cap(z) - PI)) }; };
/** LA liste : les grands pas de Ruben, et les tout petits, juste à côté. */
export const GRANDS: Empreinte[] = file(NP, surLigne(0), LAT_R), PETITS: Empreinte[] = file(NP, surLigne(COTE), LAT_L);
/** Le bout du chemin que la vague attaque : les mêmes pas, vus de tout près. */
export const V_FIN = -1.9;
export const GRANDS_V: Empreinte[] = file(18, (k) => ({ x: 0, z: 9.3 - k * PAS, ry: PI }), LAT_R), PETITS_V: Empreinte[] = file(18, (k) => ({ x: COTE - 0.25, z: 9.3 - k * PAS, ry: PI }), LAT_L);
/** Devant l'école : les derniers pas, puis les deux pieds joints, très profonds. */
export const PORTE_Z = -3.6, STOP_Z = 1.1, S_PROFOND: Semelle = { ...S_RUBEN, prof: 0.24 };
export const GRANDS_E: Empreinte[] = file(20, (k) => ({ x: 0, z: STOP_Z + 1.34 + (19 - k) * PAS, ry: PI }), LAT_R), PETITS_E: Empreinte[] = file(27, (k) => ({ x: COTE * (1 - lisse((k - 19) / 5)) + 0.04, z: STOP_Z + 1.34 + (19 - k) * PAS, ry: PI + 0.5 * lisse((k - 18) / 2) * (1 - lisse((k - 23) / 2)) }), LAT_L);
export const DERNIERS: Empreinte[] = ([-1, 1] as const).map((c) => ({ x: -LAT_R * c * 1.08, z: STOP_Z, cx: 0, cz: STOP_Z, ry: PI, c }));

/** La fin : ils viennent vers nous (+z) et s'arrêtent à z = 0 ; deux files toutes neuves derrière eux. */
export const FX_R = -0.8, FX_L = 1.08, NF = 40;
export const FIN_R: Empreinte[] = file(NF, (k) => ({ x: FX_R, z: (Math.min(k, NF - 2) - NF + 2) * PAS, ry: 0 }), LAT_R), FIN_L: Empreinte[] = file(NF, (k) => ({ x: FX_L, z: (Math.min(k, NF - 2) - NF + 2) * PAS, ry: 0 }), 0.17);
/** Le lendemain : à douze ans elle marche à côté, dans ses anciens petits pas ; d'abord à grandes enjambées. */
export const LAT_12 = 0.16, K_STOP = 17, STOP11 = Z0 - (K_STOP + 0.5) * PAS;
export const MATIN_L: Empreinte[] = file(NP, surLigne(COTE), LAT_12), ENJAMBEES: Empreinte[] = file(12, (k) => ({ x: COTE + ligne(STOP11), z: STOP11 + (10 - Math.min(k, 10)) * 1.04, ry: PI }), LAT_12);
/** Puis ils repartent ensemble, pieds joints, dans leurs propres traces. */
const joints = (E: Empreinte[], dx: number): Empreinte[] => E.slice(K_STOP).map((e, i) => { if (i > 1) return e; const x = ligne(STOP11) + dx, lat = Math.hypot(e.x - e.cx, e.z - e.cz); return { ...e, x: x - lat * e.c, z: STOP11, cx: x, cz: STOP11, ry: PI }; });
export const REPART_R = joints(GRANDS, 0), REPART_L = joints(MATIN_L, COTE);

// ------------------------------------------------------------------ Instants (s)
const calcul = (d: Donnees) => {
  const c = (p: Plan) => H.bornes(d, p)[0], fc = (p: Plan) => H.bornes(d, p)[1];
  return {
    c, fc, fin: d.fin, t0: (s: number, k: number) => t(d, s, k),
    /** 0 */ arret0: c("pieds") + 0.36,
    /** 1 */ montre1: t(d, 1, 3) - 0.1, orteil: t(d, 1, 19) - 0.25, dedans: t(d, 1, 20) + 0.12, pleure: t(d, 1, 21) + 0.05, retire: t(d, 1, 25) - 0.02, sec: t(d, 1, 27) - 0.05,
    /** 2 */ pattes: t(d, 2, 7) - 0.1, miaou: t(d, 2, 12) - 0.1,
    /** 3 */ semelle: t(d, 3, 4) - 0.1, semelleFin: t(d, 3, 5) + 0.75, cloche: c("retard") + 0.1,
    /** 4 */ tire: c("avance") + 0.12, cede: t(d, 4, 5) + 0.05, soupire: t(d, 4, 10) - 0.1,
    /** 5 */ main5: t(d, 5, 2) - 0.25, depart: t(d, 5, 5) - 0.15,
    /** 6 */ pose1: t(d, 6, 2) + 0.05, pose2: t(d, 6, 4) + 0.02, leve6: t(d, 6, 6) - 0.05, contact: t(d, 6, 12) + 0.12,
    /** 7 */ nuit: t(d, 7, 3) - 0.22, baille: t(d, 7, 3) - 0.05, jour: c("jamais") + 0.12, jourFin: fc("jamais") - 0.15,
    /** 8 */ penche: t(d, 8, 3) - 0.35, ecart: t(d, 8, 9) - 0.25, entre: t(d, 8, 13) - 0.3,
    /** 9 */ comprend: t(d, 9, 2) + 0.12, retrait: c("effet") + 0.05, allume: t(d, 9, 10) - 0.12, marche9: c("effet") + 0.2,
    /** 10 */ regarde10: t(d, 10, 7) - 0.2, cloche10: c("restait") + 0.05, claque: t(d, 10, 17) + 0.22, entre10: c("ferme") - 0.5,
    /** 11 */ eh: t(d, 11, 8), stop: t(d, 11, 8) + 0.28, tourne: t(d, 11, 8) + 0.42, chute: t(d, 11, 15), petits: t(d, 11, 17) - 0.1,
    /** 12 */ abonne: t(d, 12, 0), bouton: t(d, 12, 0) + 0.25, ville12: t(d, 12, 5), n38: t(d, 12, 8) - 0.12, ouvre: c("question") + 0.05, regard: t(d, 12, 13) - 0.1, finQ: f(d, 12, 17),
  };
};
export type Evts = ReturnType<typeof calcul>;
const memo = new WeakMap<Donnees, Evts>();
export function E(d: Donnees): Evts { let e = memo.get(d); if (!e) memo.set(d, (e = calcul(d))); return e; }

// ------------------------------------------------------------------ La marée
/** Où en est la mer à T. `front` : jusqu'où la vague est arrivée (z) ; `niv` : son niveau ; `bas` 0..1 : retirée jusqu'à l'horizon ; `trou` : combien elle s'écarte du chemin (1 = normal). */
export type Mer = { front: number; niv: number; bas: number; trou: number; levre: number };
export const HAUTE: Mer = { front: 60, niv: 0.34, bas: 0, trou: 1, levre: 0.2 };
export function maree(d: Donnees, T: number): Mer {
  const e = E(d), p = planDe(d, T), u = T >= MINI ? 0 : T - e.c(p as Plan);
  switch (p) {
    case "vague": return { front: -1.9 + 15.5 * T, niv: 0.5, bas: 0, trou: 1, levre: 0.36 };
    case "pieds": return { ...HAUTE, trou: 1 + 0.05 * Math.sin(T * 3) };
    case "haut": return { ...HAUTE, niv: 0.42, levre: 0.3, trou: mel(0.86, 1.08, k01(u, 0, 0.9)) };
    case "restes": return { ...HAUTE, trou: 1 + 0.16 * Math.sin(u * 2.6 + 0.4) };
    case "effet": { const k = k01(T, e.retrait, e.retrait + 1.75); return { ...HAUTE, bas: k }; }
    case "mini2": return { ...HAUTE, niv: 0.5, levre: 0.36, trou: 1.1 };
    default: return LIEU[p as Plan] === "jadis" || LIEU[p as Plan] === "matin" || LIEU[p as Plan] === "ecole" ? { ...HAUTE, bas: 1 } : { ...HAUTE, trou: 1 + 0.03 * Math.sin(T * 1.6) };
  }
}
/** La vague qui fait le tour du bouton : elle arrive de loin, se fend, repart. */
export const vagueBouton = (d: Donnees, T: number): number => { const e = E(d), u = T - e.bouton; return -4.6 + 7.6 * lisse(borne((u + 0.55) / 0.95)); };
