/**
 * « Règle n°4 de la ville » — personnages (habitants) et événements calés sur les MOTS du minutage (scène 1 = indice 0).
 * Apparences FIXES : le narrateur (garçon de 12 ans, sweat blanc cassé et pantalon gris : il n'est d'aucun camp), maman (femme brune aux cheveux courts, manteau
 * GRIS, jamais ocre ni turquoise), Léo (pull ocre qui devient turquoise au moment du tampon), enfants et foules des deux rives (ocre à gauche, turquoise à droite),
 * la petite fille du souvenir (robe grise) et ses parents (l'homme ocre, la femme turquoise).
 * Lieux : canal nord-sud (gauche = ocre, droite = turquoise), pont en z = 0, maison de l'écluse sur un îlot (z ≈ -14), murs du choix en x = ±15,6.
 * Lieux fermés éloignés : la pièce de maman (« mereS ») et le grenier (« garG ») ; le souvenir (scène 8) rejoue le pont : « pf », « pere », « mereF », « bat… ».
 */
import type { V3 } from "../../geo";
import type { Tenue } from "../../avatar";
import { type Etape, type Habitant, type Mode, duree } from "../../ville/foule";
import { alea } from "../../maths";
import { DEMI, EAU_Y, GRENIER, PONT_Y, SALLE, X_MUR, yMarche } from "./monde";

type Mot = (s: number, k: number) => number;
export const PI = Math.PI;

// ------------------------------------------------------------------ Couleurs
export const OCRE = "#E3993F";
export const TURQ = "#17B7AE";
const PEAUX = ["#F2C9A5", "#E8B48C", "#D4A074", "#C08A5E", "#F6D0AE"];
const OCRES = ["#E3993F", "#D9873A", "#EDB066", "#C97A30", "#E8A558", "#F0B25A"];
const TURQS = ["#17B7AE", "#1FA39A", "#43CBBB", "#139A92", "#34BFB2", "#5FD6C6"];
const BAS = ["#3C4A66", "#4A3A2E", "#5E4A3A", "#3A3A46", "#6A5A48"];
const CHEV = ["#2A1D14", "#5A3A22", "#8B5A36", "#C98A3E", "#1E1612", "#D9D2C5"];

export const E_GAR = 0.82;
export const E_ENF = 0.82;
export const E_FILLE = 0.62;
export const T_GAR: Tenue = { genre: "figurant", peau: "#F0C4A0", haut: "#E4E2DC", bas: "#8C8E98", chaussures: "#5A5A62", cheveux: "#4A3426" };
export const T_MERE: Tenue = { genre: "figurant", peau: "#EBC09C", haut: "#B4AECB", bas: "#4F525C", chaussures: "#2E2E34", cheveux: "#4A2E20", manteau: "#B4AECB" };
export const T_LEO = (turq: boolean): Tenue => ({ genre: "figurant", peau: "#C99A70", haut: turq ? TURQ : OCRE, bas: "#3C4A66", chaussures: "#3A2A24", cheveux: "#241810" });
export const T_FILLE: Tenue = { genre: "figurant", peau: "#F0C4A0", haut: "#F3EBD8", bas: "#F3EBD8", chaussures: "#4A4A52", cheveux: "#4A2E20", robe: "#F3EBD8", longs: "#4A2E20" };
export const T_PERE: Tenue = { genre: "figurant", peau: "#E8B88F", haut: OCRE, bas: "#3A3A46", chaussures: "#2A2A30", cheveux: "#3B2A1E" };
export const T_MEREF: Tenue = { genre: "figurant", peau: "#E8B88F", haut: TURQ, bas: "#3A3A46", chaussures: "#2A2A30", cheveux: "#5A3A24", longs: "#5A3A24" };
export const T_ENFANT = (i: number, turq: boolean): Tenue => ({
  genre: "figurant", peau: PEAUX[i % 5], haut: (turq ? TURQS : OCRES)[i % 6], bas: BAS[i % 5], chaussures: "#3A2A24", cheveux: CHEV[(i * 3) % 6],
});
export const T_FOULE = (i: number, turq: boolean): Tenue => {
  const f = i % 3 === 1;
  const haut = (turq ? TURQS : OCRES)[(i * 5) % 6];
  return { genre: "figurant", peau: PEAUX[(i * 2) % 5], haut, bas: BAS[(i + 2) % 5], chaussures: "#2E241E", cheveux: CHEV[(i * 5) % 6], robe: f ? haut : undefined, bas2: f ? PEAUX[(i * 2) % 5] : undefined, manteau: i % 4 === 0 ? haut : undefined, casquette: i % 5 === 2 ? (turq ? "#0F7F86" : "#B85A12") : undefined };
};

// ------------------------------------------------------------------ Repères
export const pos = (x: number, z: number, y?: number): V3 => [x, y ?? yMarche(x, z), z];
export const SEUIL_M: V3 = pos(0, -10.2);
export const CENTRE: V3 = pos(0, 0.2);
export const RIVE_G = -(DEMI + 1.8);
export const MUR_X = X_MUR;
/** Stations (z) du mur du choix et hauteur des mains. */
export const STATIONS = [8, 11, 14, 17, 20];
export const Y_STATION = 1.55;
export const BATEAU_X = 6.2;
export const Z_BOITE = -20.8;
export const ryVers = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
export const LOIN: V3 = [0, 0, -420];

// ------------------------------------------------------------------ Construction d'étapes
const W = (t: number, p: V3, mode: Mode = "debout", o: Partial<Etape> = {}): Etape => ({ t, p, mode, ...o });
/** Suite de déplacements à vitesse `v` à partir de (t0, pts[0]) ; renvoie les étapes et l'instant d'arrivée. */
function suite(t0: number, pts: V3[], v = 3.0, mode: Mode = "marche", fin: Mode = "debout", o: Partial<Etape> = {}): { e: Etape[]; t: number } {
  const e: Etape[] = [];
  let t = t0;
  pts.forEach((p, i) => {
    if (i > 0) t += duree(pts[i - 1], p, v);
    e.push(W(t, p, i === pts.length - 1 ? fin : mode, i === pts.length - 1 ? o : {}));
  });
  return { e, t };
}
/** Idem, mais calé sur l'instant d'ARRIVÉE `tFin` (le départ est déduit des distances). */
function suiteFin(tFin: number, pts: V3[], v = 3.0, mode: Mode = "marche", fin: Mode = "debout", o: Partial<Etape> = {}): { e: Etape[]; t: number } {
  let tot = 0;
  for (let i = 1; i < pts.length; i++) tot += duree(pts[i - 1], pts[i], v);
  return suite(tFin - tot, pts, v, mode, fin, o);
}
/** Points d'une traversée du pont de x0 à x1 (rampes comprises). */
export function surPont(x0: number, x1: number, z: number): V3[] {
  const sg = Math.sign(x1 - x0) || 1;
  const cles = [-11, -9.2, 9.2, 11].filter((x) => (x - x0) * sg > 0.01 && (x1 - x) * sg > 0.01).sort((a, b) => (a - b) * sg);
  return [x0, ...cles, x1].map((x) => pos(x, z));
}

// ------------------------------------------------------------------ Événements (instants des mots)
export function evenements(mot: Mot): Record<string, number> {
  return {
    s1: mot(0, 0), s2: mot(1, 0), s3: mot(2, 0), s4: mot(3, 0), s5: mot(4, 0), s6: mot(5, 0), s7: mot(6, 0), s8: mot(7, 0), s9: mot(8, 0),
    // scène 1
    ocre: mot(0, 16), turq: mot(0, 21), tour: mot(0, 24), cmoi: mot(0, 26), maman1: mot(0, 28), supplie: mot(0, 31),
    // scène 2 : le tampon
    pose: mot(1, 5), mur: mot(1, 10), tamponne: mot(1, 17), paume: mot(1, 19), frotte: mot(1, 21), apres: mot(1, 24), traverse: mot(1, 27), plus: mot(1, 28),
    // scène 3 : Léo
    leo: mot(2, 3), choisi: mot(2, 5), turquoise: mot(2, 6), vois: mot(2, 9), eau: mot(2, 14), paumeb: mot(2, 16), plusp: mot(2, 22),
    // scène 4 : le pont
    pont4: mot(3, 4), rives: mot(3, 5), crient: mot(3, 8), choisis: mot(3, 11), maman4: mot(3, 14), seuil: mot(3, 17), secoue: mot(3, 20),
    // scène 5 : la maison
    vit: mot(4, 1), maison: mot(4, 4), ni: mot(4, 7), droite: mot(4, 10), porte: mot(4, 13), moitie: mot(4, 17), ocre5: mot(4, 18), turq5: mot(4, 20), nuit: mot(4, 21), sort: mot(4, 24), sac: mot(4, 27),
    // scène 6 : la barque
    suis: mot(5, 2), barque: mot(5, 5), glisse: mot(5, 8), lettres: mot(5, 10), boites: mot(5, 13), rives6: mot(5, 16), familles: mot(5, 19), separees: mot(5, 20),
    // scène 7 : la photo
    grenier: mot(6, 2), photo: mot(6, 4), fille: mot(6, 8), pont7: mot(6, 12), homme: mot(6, 15), femme: mot(6, 19), tirent: mot(6, 23), main7: mot(6, 26), dos: mot(6, 28), elle: mot(6, 31), choisir7: mot(6, 35),
    // scène 8 : le secret (souvenir de « c'est maman » à « milieu »)
    fb0: mot(7, 0), separe: mot(7, 5), lache: mot(7, 9), batit0: mot(7, 13), regle8: mot(7, 15), batit1: mot(7, 17), seule: mot(7, 22), retour: mot(7, 28), depuis: mot(7, 28), elle8: mot(7, 31), milieu: mot(7, 34),
    // scène 9 : le choix
    retourne: mot(8, 1), aucun: mot(8, 11), prends: mot(8, 14), mamanM: mot(8, 17), leoC: mot(8, 18), traverseL: mot(8, 19), courant: mot(8, 21), rive: mot(8, 23), et: mot(8, 26), saurais: mot(8, 34),
  };
}

// ------------------------------------------------------------------ Habitants
/** Salle d'attente des figurants hors cadre. */
const FOULE_G: Array<[number, number]> = [];
for (let r = 0; r < 2; r++) for (let k = 0; k < 7; k++) FOULE_G.push([-12.0 - r * 1.5 - alea(r * 7 + k) * 0.5, -5.6 + k * 1.85 + r * 0.7]);
for (let k = 0; k < 4; k++) FOULE_G.push([-13.2 + alea(k * 3.1), 6.8 + k * 1.7]);

/** Trajet de la barque (instant, x, z, cap) : amarrée au ponton, dépôt à gauche, traversée rapide, dépôt à droite, elle repart vers la vanne. */
export function routeBarque(ev: Record<string, number>): Array<[number, number, number, number]> {
  // la barque contourne l'îlot par le sud (z ≈ -19,8) : quitte le ponton gauche à « barque », longe la rive, traverse, et accoste à droite à « familles »
  const t0 = ev.barque + 0.1;
  return [
    [ev.s6 + 0.9, -BATEAU_X, -14.0, PI],
    [t0, -BATEAU_X, -14.0, PI],
    [t0 + 0.9, -5.1, -19.6, 2.95],
    [t0 + 1.15, -3.9, -19.9, PI / 2],
    [t0 + 2.45, 3.9, -19.9, PI / 2],
    [t0 + 2.7, 5.2, -19.5, 0.4],
    [ev.familles + 0.3, BATEAU_X, -17.0, 0.1],
    [ev.separees + 0.5, BATEAU_X, -17.0, 0.1],
    [ev.s7 - 0.05, BATEAU_X, -20.5, PI],
  ];
}

export function habitants(mot: Mot): Habitant[] {
  const ev = evenements(mot);
  const H: Habitant[] = [];
  const ajoute = (h: Habitant, fin?: number) => {
    // les instants des étapes doivent croître strictement (sinon l'interpolation saute)
    h.etapes.forEach((e, i) => { if (i > 0 && e.t <= h.etapes[i - 1].t) e.t = h.etapes[i - 1].t + 0.02; });
    if (fin !== undefined) {
      const l = h.etapes[h.etapes.length - 1];
      h.etapes.push(W(Math.max(fin - 0.02, l.t + 0.01), l.p, "debout", { ry: l.ry }), W(Math.max(fin, l.t + 0.03), LOIN, "debout"));
    }
    H.push(h);
  };

  // ---- Le narrateur
  {
    const QG = pos(-10.4, 5.5); // quai ocre, face à Léo
    const e: Etape[] = [W(0, pos(-5.5, 1.2), "debout", { ry: 0, emotion: "inquiet" })];
    // il rejoint le quai ouest pour voir Léo de l'autre côté de l'eau
    const a = suite(ev.s3 - 1.0, [pos(-5.5, 1.2), ...surPont(-5.5, -11.0, 0.9).slice(1), QG], 4.0, "marche", "debout", { ry: PI / 2 });
    e.push(...a.e);
    // retour au milieu du pont (« Me voilà sur le pont »)
    const b = suite(ev.plusp - 0.35, [QG, pos(-11.0, 1.2), pos(-9.2, 0.7), pos(-1.0, 0.3), pos(0, 0.2)], 5.6, "course", "debout", { ry: 0 });
    e.push(...b.e);
    // il rejoint la passerelle puis l'îlot pour suivre maman
    const c = suite(ev.s5 + 1.4, [pos(0, 0.2), pos(0.7, -2.6), pos(0.8, -8.0)], 3.2, "marche", "debout", { ry: PI });
    e.push(...c.e);
    const d = suite(ev.sort + 0.5, [pos(0.8, -8.0), pos(-1.2, -9.6), pos(-3.35, -12.6)], 3.2, "marche", "debout", { ry: -PI / 2 });
    e.push(...d.e);
    // la course finale vers le pont, à « Je retourne sur le pont »
    const f = suite(ev.s9 - 0.05, [pos(-3.35, -12.6), pos(0, -9.9), pos(0, -3.0), pos(-0.75, 0.2)], 5.4, "course", "debout", { ry: 0 });
    e.push(W(f.e[0].t - 0.05, pos(-3.35, -12.6), "debout", { ry: -PI / 2 }), ...f.e);
    ajoute({ id: "gar", tenue: T_GAR, etapes: e, graine: 1, echelle: E_GAR });
  }
  // ---- Maman
  {
    const e: Etape[] = [W(0, SEUIL_M, "debout", { ry: 0, emotion: "inquiet" })];
    // elle accourt vers lui (« Aujourd'hui, c'est mon tour »)
    const a = suite(ev.tour - 0.1, [SEUIL_M, pos(0.3, -4), pos(0.6, 0.3), pos(-4.1, 1.0)], 6.0, "course", "debout", { ry: -PI / 2 });
    e.push(...a.e);
    // elle repart à pas lents vers la maison de l'écluse
    const b = suite(ev.s2 + 3.0, [pos(-4.1, 1.0), pos(0.6, 0.3), pos(0.2, -3.0), pos(0.1, -9.0), SEUIL_M], 2.6, "marche", "debout", { ry: 0 });
    e.push(...b.e);
    e.push(W(ev.vit - 0.2, SEUIL_M, "debout", { ry: 0 }));
    // elle rentre chez elle (la porte s'ouvre), puis disparaît derrière l'ouverture
    const c = suite(ev.vit + 0.1, [SEUIL_M, pos(0, -11.95)], 2.4, "marche", "debout", { ry: PI });
    e.push(...c.e, W(c.t + 0.02, LOIN, "debout"));
    // elle ressort avec son sac : seuil → ponton → barque (elle embarque à « Cette nuit, je la suis »)
    e.push(W(ev.sort - 0.42, LOIN, "debout"), W(ev.sort - 0.4, pos(0, -11.95), "debout", { ry: 0 }));
    const d = suite(ev.sort - 0.3, [pos(0, -11.95), pos(0, -10.7), pos(-2.4, -10.5), pos(-3.4, -12.5), pos(-4.5, -13.7, -0.5), pos(-BATEAU_X, -14.0, EAU_Y + 0.15)], 4.4, "marche", "debout", { ry: -PI / 2 });
    e.push(...d.e);
    // trajet de la barque (même chemin que lui)
    for (const [t, x, z, ry] of routeBarque(ev)) e.push(W(t, pos(x, z, EAU_Y + 0.15), "debout", { ry }));
    // elle disparaît pendant le grenier et le souvenir, puis se tient immobile au milieu du pont
    e.push(W(ev.s7 + 0.1, pos(BATEAU_X, -20.5, EAU_Y + 0.15), "debout", { ry: PI }), W(ev.s7 + 0.12, LOIN, "debout"));
    e.push(W(ev.retour - 0.52, LOIN, "debout"), W(ev.retour - 0.5, pos(0.55, 0.45), "debout", { ry: PI / 2 }));
    ajoute({ id: "mere", tenue: T_MERE, etapes: e, graine: 2 });
  }
  // ---- Léo : va au mur turquoise (« a choisi turquoise »), puis court au bord de l'eau lever sa paume bleue
  {
    const sta = STATIONS[2];
    const xm = MUR_X - 0.95;
    const dep = pos(13.0, 5.0);
    const e: Etape[] = [W(0, dep, "debout", { ry: -PI / 2 })];
    const aller = [dep, pos(14.5, sta + 2.5), pos(xm, sta)];
    e.push(...suiteFin(ev.choisi - 0.2, aller, 3.0, "marche", "debout", { ry: PI / 2 }).e);
    const b = suite(ev.turquoise + 0.5, [pos(xm, sta), pos(13.0, 12.0), pos(10.4, 5.5)], 7.2, "course", "debout", { ry: -PI / 2 });
    e.push(...b.e);
    // scène 9 : il traverse en courant
    e.push(W(ev.s9 + 0.2, pos(10.4, 5.5), "debout", { ry: -PI / 2 }));
    const c = suite(ev.leoC - 0.9, [pos(10.4, 5.5), pos(11.2, 1.0), ...surPont(11.2, 2.0, 0.55).slice(1)], 6.4, "course", "debout", { ry: PI });
    e.push(...c.e);
    ajoute({ id: "leo", tenue: T_LEO(false), etapes: e, graine: 3, echelle: E_ENF });
  }
  // ---- La file d'enfants ocre devant le mur : e1 est tamponné, les autres avancent d'un cran quand il s'éloigne
  {
    const sta = STATIONS[0];
    const xm = -(MUR_X - 0.95);
    const slot = (i: number): V3 => pos(xm + 1.45 * i, sta);
    {
      const e: Etape[] = [W(0, pos(-13.4, sta + 2.4), "debout", { ry: -PI / 2 })];
      e.push(...suiteFin(ev.mur - 0.2, [pos(-13.4, sta + 2.4), pos(-18.0, sta + 1.4), slot(0)], 3.0, "marche", "debout", { ry: -PI / 2 }).e);
      e.push(W(ev.apres - 0.7, slot(0), "debout", { ry: PI / 2 }));
      const b = suite(ev.apres - 0.65, [slot(0), pos(xm + 1.0, sta + 1.9), pos(-12.0, 3.4), pos(-10.6, 3.0)], 3.0, "marche", "debout", { ry: PI / 2 });
      e.push(...b.e);
      const f = suite(ev.s4 - 1.5, [pos(-10.6, 3.0), pos(-13.0, 3.0)], 2.6, "marche", "debout", { ry: -PI / 2 });
      e.push(...f.e);
      ajoute({ id: "e1", tenue: T_ENFANT(0, false), etapes: e, graine: 10, echelle: E_ENF });
    }
    for (let i = 1; i < 7; i++) {
      const e: Etape[] = [W(0, slot(i), "debout", { ry: -PI / 2 })];
      // il avance d'un cran quand le précédent s'éloigne
      e.push(W(ev.apres - 0.5 + i * 0.1, slot(i), "debout", { ry: -PI / 2 }));
      e.push(W(ev.apres - 0.5 + i * 0.1 + duree(slot(i), slot(i - 1), 3.0), slot(i - 1), "marche", { ry: -PI / 2 }));
      // à la scène 4 ils rejoignent la foule du pont
      const dst = FOULE_G[(i * 2 + 1) % FOULE_G.length];
      const c = suite(ev.s4 - 3.2 + i * 0.14, [slot(i - 1), pos(-17, 3.4), pos(-12.5, 4.0), pos(-Math.abs(dst[0]), dst[1])], 3.0, "marche", "debout", { ry: PI / 2 });
      e.push(...c.e);
      ajoute({ id: `e${i + 1}`, tenue: T_ENFANT(i, false), etapes: e, graine: 10 + i, echelle: E_ENF });
    }
  }
  // ---- Le garçon qui tente de traverser (b1) : arrive de l'ouest sur le pont et se heurte à la barrière qui descend
  {
    const e: Etape[] = [W(0, pos(-30, 12), "debout", { ry: PI / 2 })];
    e.push(...suiteFin(ev.traverse + 0.25, [pos(-30, 12), pos(-15, 3.4), pos(-11.4, 0.2), ...surPont(-11.4, -2.4, 0.2).slice(1)], 4.2, "marche", "debout", { ry: PI / 2 }).e);
    const f = suite(ev.s4 - 1.2, [pos(-2.4, 0.2), pos(-6.0, 1.6), pos(-11.4, 0.3), pos(-12.6, 2.5)], 3.0, "marche", "debout", { ry: -PI / 2 });
    e.push(...f.e);
    ajoute({ id: "b1", tenue: T_ENFANT(3, false), etapes: e, graine: 30, echelle: E_ENF });
  }
  // ---- La foule des deux rives (gl = ocre à gauche, gr = turquoise à droite)
  for (const turq of [false, true]) {
    const s = turq ? 1 : -1;
    FOULE_G.forEach(([fx, fz], i) => {
      const id = `${turq ? "gr" : "gl"}${i + 1}`;
      const g = i * 5 + (turq ? 100 : 0);
      const dep = pos(s * (10.5 + alea(g) * 6), -30 + alea(g + 1) * 60);
      const mid = pos(s * (11 + alea(g + 2) * 8), -30 + alea(g + 3) * 60);
      const dst = pos(s * Math.abs(fx), fz);
      const e: Etape[] = [W(0, dep, "debout", { ry: s * -PI / 2 + alea(g + 4) })];
      const a = suite(2 + alea(g + 5) * 3, [dep, mid], 1.4, "marche", "debout", { ry: alea(g + 6) * 6 });
      e.push(...a.e);
      const b = suite(ev.s2 + 2.0 + alea(g + 7) * 2, [mid, dep], 1.4, "marche", "debout", { ry: alea(g + 8) * 6 });
      e.push(...b.e);
      // vers le pont pour crier « Choisis ! »
      const c = suite(ev.s4 - 2.0 + alea(g + 9) * 1.4, [dep, dst], 3.2, "marche", "debout", { ry: s < 0 ? PI / 2 : -PI / 2 });
      e.push(...c.e);
      // scène 9 : toute la rive traverse et se rejoint sur le pont
      const cible = pos(-4.8 + ((i * 2.17 + (turq ? 1.1 : 0)) % 9.6), -1.9 + ((i * 1.31 + (turq ? 0.7 : 0)) % 3.8) * 1.0);
      const dep9 = turq ? ev.rive + 0.0 : ev.rive + 0.9;
      const f = suite(dep9 + alea(g + 10) * 0.6, [dst, ...surPont(s * 11, cible[0], dst[2] > 2.4 ? 2.4 : dst[2] < -2.4 ? -2.4 : dst[2]), cible], 5.4, "course", "debout", { ry: PI / 2 });
      e.push(...f.e);
      ajoute({ id, tenue: T_FOULE(i + (turq ? 3 : 0), turq), etapes: e, graine: 40 + i + (turq ? 40 : 0), echelle: i % 4 === 3 ? 0.84 : 0.95 + alea(g + 11) * 0.12 });
    });
  }
  // ---- Les enfants turquoise (t1…t6) : courent derrière Léo
  for (let i = 0; i < 6; i++) {
    const g = 200 + i * 3;
    const dep = pos(13.4 + alea(g) * 1.2, 4.0 + i * 0.9);
    const cible = pos(-2.6 + i * 1.1, -1.4 + (i % 2) * 2.5);
    const e: Etape[] = [W(0, dep, "debout", { ry: -PI / 2 })];
    e.push(...suite(ev.leoC - 0.4 + i * 0.18, [dep, pos(11.2, 1.2 + (i % 3) * 0.5), ...surPont(11.2, cible[0], cible[2]).slice(1)], 6.0, "course", "debout", { ry: PI / 2 }).e);
    ajoute({ id: `t${i + 1}`, tenue: T_ENFANT(i + 2, true), etapes: e, graine: 90 + i, echelle: E_ENF });
  }
  // ---- Maman dans sa pièce (diorama) : elle range, la nuit tombe, elle prend son sac
  {
    const p = (x: number, z: number): V3 => [SALLE[0] + x, 0, SALLE[2] + z];
    const t0 = ev.nuit - 0.5;
    const e: Etape[] = [
      W(t0 - 2.5, p(-2.2, 2.6), "debout", { ry: -PI / 2 }),
      W(t0, p(-2.2, 2.6), "debout", { ry: -PI / 2 }),
      ...suite(t0 + 0.2, [p(-2.2, 2.6), p(-1.6, 2.1)], 2.5, "marche", "debout", { ry: -PI / 2 }).e,
      ...suite(t0 + 1.0, [p(-1.6, 2.1), p(0.4, 2.7)], 2.5, "marche", "debout", { ry: 0 }).e,
      W(ev.sort - 0.15, p(0.4, 2.7), "debout", { ry: 0 }),
      ...suite(ev.sort - 0.1, [p(0.4, 2.7), p(0.1, 4.4)], 3.4, "marche", "debout", { ry: 0 }).e,
    ];
    ajoute({ id: "mereS", tenue: T_MERE, etapes: e, graine: 4 }, ev.sort + 0.7);
  }
  // ---- Le narrateur au grenier (diorama) : il ouvre la caisse, prend la photo, s'écarte vers l'ouest et se tourne vers la lumière de la lucarne (face à la caméra)
  {
    const p = (x: number, z: number): V3 => [GRENIER[0] + x, 0, GRENIER[2] + z];
    const e: Etape[] = [
      W(ev.s7 - 3, p(1.3, 4.6), "debout", { ry: PI }),
      ...suite(ev.s7 - 0.1, [p(1.3, 4.6), p(0.9, 2.0)], 2.6, "marche", "debout", { ry: PI }).e,
      W(ev.photo - 0.2, p(0.9, 2.0), "debout", { ry: PI }),
    ];
    const t1 = e[e.length - 1].t;
    const a = suite(Math.max(ev.photo - 0.05, t1 + 0.03), [p(0.9, 2.0), p(-3.5, 1.6)], 4.0, "marche", "debout", { ry: -PI / 2 });
    e.push(...a.e);
    e.push(W(a.t + 0.25, p(-3.5, 1.6), "debout", { ry: PI / 2 }));
    e.push(W(ev.photo + 8, p(-3.5, 1.6), "debout", { ry: PI / 2 }));
    ajoute({ id: "garG", tenue: T_GAR, etapes: e, graine: 1, echelle: E_GAR });
  }
  // ---- La barque (pas un personnage : un objet qui suit le même trajet que maman)
  {
    const e: Etape[] = routeBarque(ev).map(([t, x, z, ry]) => W(t, pos(x, z, EAU_Y), "debout", { ry }));
    e.unshift(W(0, pos(-BATEAU_X, -14.0, EAU_Y), "debout", { ry: PI }));
    ajoute({ id: "barque", tenue: T_GAR, etapes: e, graine: 5 });
  }
  // ---- Le souvenir : la petite fille, ses parents, la foule qui construit
  {
    const g0 = pos(0, 0.3);
    ajoute({ id: "pf", tenue: T_FILLE, graine: 6, echelle: E_FILLE, etapes: [W(ev.fb0 - 0.2, g0, "debout", { ry: 0, emotion: "triste" }), W(ev.retour - 0.1, g0, "debout", { ry: 0 })] }, ev.retour);
    // le père (ocre), à l'ouest : tient la main gauche, tire puis lâche et s'éloigne vers sa rive
    ajoute({
      id: "pere", tenue: T_PERE, graine: 7, echelle: 1.04,
      etapes: [
        W(ev.fb0 - 0.2, pos(-2.55, 0.3), "debout", { ry: 0 }),
        W(ev.separe + 0.1, pos(-2.55, 0.3), "marche", { ry: 0 }),
        W(ev.separe + 0.75, pos(-2.55, 0.3), "debout", { ry: 0 }),
        W(ev.lache - 0.05, pos(-2.55, 0.3), "debout", { ry: 0 }),
        ...suite(ev.lache + 0.1, [pos(-2.55, 0.3), pos(-3.8, 0.6), ...surPont(-3.8, -11, 0.6).slice(1), pos(-13, 0.6)], 3.0, "marche", "debout", { ry: -PI / 2 }).e,
      ],
    }, ev.retour);
    ajoute({
      id: "mereF", tenue: T_MEREF, graine: 8, echelle: 1.0,
      etapes: [
        W(ev.fb0 - 0.2, pos(2.55, 0.3), "debout", { ry: 0 }),
        W(ev.separe + 0.1, pos(2.55, 0.3), "marche", { ry: 0 }),
        W(ev.separe + 0.75, pos(2.55, 0.3), "debout", { ry: 0 }),
        W(ev.lache - 0.05, pos(2.55, 0.3), "debout", { ry: 0 }),
        ...suite(ev.lache + 0.1, [pos(2.55, 0.3), pos(3.8, 0.6), ...surPont(3.8, 11, 0.6).slice(1), pos(13, 0.6)], 3.0, "marche", "debout", { ry: PI / 2 }).e,
      ],
    }, ev.retour);
    for (let i = 0; i < 6; i++) {
      const s = i % 2 ? 1 : -1;
      const g = 300 + i * 3;
      const dep = pos(s * 13.5, -3 + i * 1.2);
      const cible = pos(s * (2.6 + (i % 3) * 0.55), i < 3 ? -2.4 : 2.4);
      const turq = s > 0;
      ajoute({
        id: `bat${i + 1}`, tenue: T_FOULE(i + 1, turq), graine: 120 + i, echelle: 0.98,
        etapes: [W(ev.batit0 - 1.4, dep, "debout", { ry: PI / 2 }), ...suite(ev.batit0 - 1.3 + alea(g) * 0.4, [dep, ...surPont(s * 11, cible[0], cible[2]), cible], 3.6, "marche", "debout", { ry: -s * PI / 2 }).e, W(ev.retour - 0.1, cible, "debout", { ry: -s * PI / 2 })],
      }, ev.retour);
    }
  }
  return H;
}

// ------------------------------------------------------------------ Regards (orientation du corps à l'arrêt) : [instant, cible (id ou point)]
type Cible = string | V3;
export function regards(ev: Record<string, number>): Record<string, Array<[number, Cible]>> {
  const R: Record<string, Array<[number, Cible]>> = {
    gar: [[ev.tour - 0.2, [0, 0.5, 6]], [ev.maman1 + 0.15, "mere"], [ev.supplie + 0.6, [0, 0.5, 6]], [ev.vois - 0.3, "leo"], [ev.plusp, [-12, 0.5, 5]], [ev.pont4, [0, 0.5, 8]], [ev.maman4, "mere"], [ev.suis + 0.5, "mere"], [ev.s8 + 1, "mere"], [ev.aucun - 0.5, [-15.6, 1.5, 13]], [ev.aucun + 0.5, [15.6, 1.5, 13]], [ev.prends - 0.2, "mere"]],
    mere: [[ev.tour, "gar"], [ev.supplie + 0.5, "gar"], [ev.seuil - 0.6, "gar"], [ev.retour, [0, 0.5, 8]], [ev.retourne + 1.3, "gar"]],
    leo: [[ev.leo - 0.3, [MUR_X, 1.5, STATIONS[2]]], [ev.vois + 0.9, "gar"]],
    e1: [[ev.pose - 0.2, [-MUR_X, 1.5, STATIONS[0]]], [ev.tamponne + 0.2, [-MUR_X, 1.5, STATIONS[0]]], [ev.paume - 0.1, [-8, 2, STATIONS[0] + 7]]],
    pere: [[ev.fb0, [0, 0.5, 8]]],
  };
  for (let i = 2; i <= 7; i++) R[`e${i}`] = [[ev.pose - 0.4, [-13.4, 0.5, STATIONS[0] - 1]]];
  return R;
}
