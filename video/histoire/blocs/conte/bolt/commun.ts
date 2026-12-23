/**
 * USAIN BOLT — boîte à outils commune aux six lieux : le même Bolt à tous les âges (jaune, vert, noir), ses proches, ses rivaux, et le SPRINT :
 * départ dans les blocs, foulée qui ne glisse pas, buste cassé sur la ligne, relâchement, piste à couloirs, stade, chrono, témoin, cricket.
 * Deux fils rouges : LE LACET D'OR (`lacet`) et L'ÉCLAIR (`trainee`, `eclair`). Tout est fonction de T. Aucune ressemblance recherchée, aucun logo, aucune marque.
 * Échelle : adulte moyen 1 (≈ 2,9 u ; 1 m ≈ 1,6 u). Bolt adulte 1,12 : il dépasse TOUJOURS les autres d'une tête. PUR (sauf textures de toile.ts).
 */
import { acteur, F, type ActeurM, type Face, type Style } from "../atelier/persos";
import { bx, cy, pq, sp, tube, type Fam, type ListeO } from "../atelier/dessin";
import { PI, alea, borne, debout, k01, lisse, marche, mel, pt, tr, type M4, type Pose, type V3 } from "../fleurs/poses";
import { bond, brasVers, jambeVers, mainDe, mixP, regarde, squelette } from "../physique/mouvement";
import { foule, gradins, medaille, photos, victoire } from "../ali/commun";
import { ballon, but, mat, pelouse } from "../zidane/commun";
import { femme } from "../curie/commun";
import { texChiffre, texChrono, texDossard, texFoule } from "./toile";

export { acteur, F, femme, foule, gradins, medaille, photos, victoire, ballon, but, mat, pelouse, bond, brasVers, mainDe, mixP, regarde };
export type { ActeurM, Face, Style };
type Sq = ReturnType<typeof squelette>;

// ------------------------------------------------------------------ Le même Bolt à tous les âges
const b = { peau: "#7A4E34", iris: "#33201A", poil: "#17110F" } as const, JAUNE = "#F6C92E", VERT = "#1E8A4A", NOIR = "#1A1B20";
export const BOLT = {
  /** 5 à 10 ans, Trelawny : débardeur jaune trop grand, short vert, pieds nus ou vieilles baskets */ petit: { ...b, coupe: "court", tenue: "maillot", haut: JAUNE, bas: VERT, pied: "#F2EEE4", c2: "#FFFFFF", court: true } as Style,
  /** 12 ans, l'école : chemisette et pantalon beige clair */ ecole: { ...b, coupe: "court", tenue: "chemise", haut: "#D8C08A", bas: "#C8AE76", pied: "#3A2A20", c2: "#EADCB4" } as Style,
  /** 12-14 ans, le cricket : tout en blanc, casquette verte à dessiner avec `casquette` */ cricket: { ...b, coupe: "court", tenue: "tshirt", haut: "#FBFAF4", bas: "#F6F4EC", pied: "#FFFFFF", c2: VERT } as Style,
  /** 14 à 17 ans : maillot jaune, short vert */ junior: { ...b, coupe: "court", tenue: "maillot", haut: JAUNE, bas: VERT, pied: "#FFFFFF", c2: NOIR, court: true } as Style,
  /** 18 ans et plus, en course : maillot jaune à bande verte, short noir, pointes DORÉES */ course: { ...b, coupe: "court", tenue: "maillot", haut: JAUNE, bas: NOIR, pied: "#F2C040", c2: VERT, court: true } as Style,
  /** l'entraînement : tee-shirt gris trempé, short noir */ entrainement: { ...b, coupe: "court", tenue: "tshirt", haut: "#8E949C", bas: NOIR, pied: "#F2EEE4", c2: "#6E747C", court: true } as Style,
  /** le survêtement de l'équipe */ survet: { ...b, coupe: "court", tenue: "hoodie", haut: VERT, bas: NOIR, pied: "#F2EEE4", c2: JAUNE } as Style,
  /** en ville, à la maison, le papa */ ville: { ...b, coupe: "court", tenue: "tshirt", haut: "#F4F0E6", bas: "#3A4658", pied: "#F2EEE4", c2: JAUNE } as Style,
  /** le foot en Australie : bleu nuit et or (couleurs seules) */ foot: { ...b, coupe: "court", tenue: "tshirt", haut: "#22407A", bas: "#F6C92E", pied: "#F2EEE4", c2: JAUNE, court: true } as Style,
};
export const ECH = { bebe: 0.38, petit: 0.62, douze: 0.86, quatorze: 0.98, quinze: 1.05, adulte: 1.12, fille: 0.5 };
export const GENS = {
  /** Wellesley, le père : chemise bordeaux */ pere: { peau: "#6E4630", iris: "#2E1C12", poil: "#17110F", coupe: "court", tenue: "chemise", haut: "#8E2E3A", bas: "#3A3E4A", pied: "#2A2420", c2: "#B8505A", carrure: 1.08 } as Style,
  /** Jennifer, la mère : robe corail (`femme`) */ mere: { peau: "#83553A", iris: "#33201A", poil: "#17110F", coupe: "chignon", tenue: "pull", haut: "#F0785A", bas: "#E46A4E", pied: "#F2E6D0", c2: "#FFFFFF" } as Style,
  /** Sadiki, le frère */ frere: { peau: "#7A4E34", iris: "#33201A", poil: "#17110F", coupe: "court", tenue: "tshirt", haut: "#3E8AC8", bas: "#E8DCC4", pied: "#F2EEE4", c2: "#2E6AA0", court: true } as Style,
  /** Sherine, la sœur */ soeur: { peau: "#83553A", iris: "#33201A", poil: "#17110F", coupe: "couettes", tenue: "robe", haut: "#B878C8", bas: "#B878C8", jupe: "#B878C8", pied: "#FFFFFF", c2: "#FFFFFF" } as Style,
  /** LE coach de cricket (fil du film : il revient à la fin) : polo blanc, chapeau de paille `chapeau` */ cricket: { peau: "#6E4630", iris: "#2E1C12", poil: "#4A4442", coupe: "degrade", tenue: "tshirt", haut: "#FBFAF4", bas: "#5E6A4A", pied: "#3A2A20", c2: VERT, carrure: 1.1 } as Style,
  /** Pablo McNeil, ancien sprinteur : survêtement bleu, chronomètre au cou */ mcneil: { peau: "#5E3C2A", iris: "#241610", poil: "#6A6462", coupe: "court", tenue: "hoodie", haut: "#2E5AA8", bas: "#26324A", pied: "#F2EEE4", c2: "#F2EEE4" } as Style,
  /** Glen Mills : grand calme, polo vert sombre, casquette, ventre rond, bras croisés */ mills: { peau: "#6E4630", iris: "#2E1C12", poil: "#8E8884", coupe: "couronne", tenue: "tshirt", haut: "#2E5A46", bas: "#4A4438", pied: "#2A2420", c2: JAUNE, carrure: 1.28 } as Style,
  /** Yohan Blake, le pote d'entraînement : même maillot, plus petit, tresses */ blake: { peau: "#6A442E", iris: "#2E1C12", poil: "#17110F", coupe: "degrade", tenue: "maillot", haut: JAUNE, bas: NOIR, pied: "#D8323A", c2: VERT, court: true } as Style,
  /** la petite fille, 2020 */ fille: { peau: "#83553A", iris: "#33201A", poil: "#17110F", coupe: "couettes", tenue: "robe", haut: "#F6C92E", bas: "#F6C92E", jupe: "#F6C92E", pied: "#FFFFFF", c2: "#FFFFFF" } as Style,
  /** starter : veste rouge, casquette claire */ starter: { peau: "#E2B08A", iris: "#4A6A8A", poil: "#6A5A4A", coupe: "court", tenue: "veste", haut: "#C8323A", bas: "#F2EEE4", pied: "#26262C", c2: "#FFFFFF" } as Style,
  /** journaliste, spectateur bavard */ presse: { peau: "#EBC09A", iris: "#4A6A5A", poil: "#8A5E34", coupe: "court", tenue: "chemise", haut: "#8AA8C8", bas: "#4A4438", pied: "#3A2418", c2: "#FFFFFF" } as Style,
};
/** Les coéquipiers du dernier relais : trois maillots jaunes. */
export const POTES: Style[] = ["#6A442E", "#83553A", "#5E3C2A"].map((peau, i) => ({ ...b, peau, coupe: (["degrade", "court", "tresses"] as const)[i], tenue: "maillot", haut: JAUNE, bas: NOIR, pied: ["#D8323A", "#3E8AC8", "#F2EEE4"][i], c2: VERT, court: true }) as Style);
/** Rivaux : couleurs unies inventées, dignes, jamais ridicules. `rival(i)` pour le couloir i. */
const RV = [["#2E5AA8", "#F2EEE4"], ["#C8323A", "#26324A"], ["#F2EEE4", "#C8323A"], ["#7A4A9A", "#F2EEE4"], ["#3EA0A8", "#16181E"], ["#E87A3A", "#2E3A5A"], ["#8E949C", "#8E2E3A"], ["#26324A", "#E8B83A"]];
export const rival = (i: number): Style => ({ peau: ["#5E3C2A", "#83553A", "#E2B08A", "#6E4630", "#A06A44", "#EBC09A", "#7A5038", "#C08A60"][i % 8], iris: "#33201A", poil: ["#17110F", "#17110F", "#6A4A2E", "#17110F"][i % 4], coupe: (["court", "degrade", "court", "chauve", "tresses", "court", "degrade", "court"] as const)[i % 8], tenue: "maillot", haut: RV[i % 8][0], bas: RV[i % 8][1], pied: ["#D8323A", "#F2EEE4", "#3E8AC8", "#7CF0A0"][i % 4], c2: "#FFFFFF", court: true });

/** Tout athlète : dossard de papier au ventre. `mot` = « BOLT » ou un numéro. */
export function athlete(id: string, p: V3, ry: number, pose: Pose, st: Style, o: Partial<ActeurM> & { ech?: number; face?: Face; mot?: string; rx?: number } = {}): ActeurM {
  const { ech = 1, face = F("normal", "plat", "ferme"), mot, plus, ...r } = o;
  return acteur(id, p, ry, ech, pose, st, face, { ...r, plus: (L, sq, T) => { if (mot) pq(L, [0, 0.36, 0.335], [0.72, 0.36], texDossard(mot), { M: sq.torse }); plus?.(L, sq, T); } });
}
/** Casquette (couleur `c`) ou chapeau de paille (`paille`). À appeler dans `plus`. */
export function casquette(L: ListeO, sq: Sq, c = VERT, paille = false): void {
  if (paille) { cy(L, [0, 0.86, 0], [0.86, 0.36, 0.86], "#E0C078", "laine", undefined, sq.tete, undefined, false); cy(L, [0, 0.72, 0], [1.5, 0.06, 1.5], "#D4B268", "laine", undefined, sq.tete, undefined, false); cy(L, [0, 0.76, 0], [0.9, 0.1, 0.9], VERT, "tissu", undefined, sq.tete, undefined, false); return; }
  bx(L, [0, 0.84, -0.02], [0.92, 0.28, 0.94], c, "tissu", undefined, sq.tete, undefined, false); bx(L, [0, 0.74, 0.58], [0.8, 0.07, 0.42], c, "tissu", [0.12, 0, 0], sq.tete, undefined, false);
}

// ------------------------------------------------------------------ Fil rouge n°1 : LE LACET D'OR
/** Le lacet défait : deux brins d'or qui fouettent derrière la chaussure DROITE. `v` = vitesse (0 : ils pendent au sol) ; `noue` 0..1 = refait en boucle ; `e` = grossissement (gros plans : 1,6). */
export function lacet(L: ListeO, sq: Sq, T: number, v = 0, noue = 0, e = 1): void {
  const M = sq.piedD, c = "#FFCE3A", k = borne(v / 9); for (let i = 0; i < 3; i++) bx(L, [0, 0.2 - 0.045 * i, 0.12 + 0.09 * i], [0.34, 0.035, 0.05], c, "tissu", [0.3, 0, i % 2 ? 0.25 : -0.25], M, undefined, false);
  for (const s of [-1, 1]) {
    if (noue > 0.5) { tube(L, pt(M, [0, 0.22, 0.12]), pt(M, [s * 0.16, 0.3, 0.16]), 0.035 * e, c, "tissu"); tube(L, pt(M, [s * 0.16, 0.3, 0.16]), pt(M, [s * 0.05, 0.21, 0.2]), 0.035 * e, c, "tissu"); continue; }
    let a: V3 = pt(M, [s * 0.05, 0.22, 0.12]); const O = pt(M, [0, 0, 0]), A = pt(M, [0, 0, 1]), d: V3 = [(A[0] - O[0]), 0, (A[2] - O[2])], n = 6, l = (0.13 + 0.02 * s) * e, sol = Math.min(O[1], 0.02) + 0.03;
    for (let i = 0; i < n; i++) { const u = (i + 1) / n, w = Math.sin(T * (13 + 3 * s) - i * 1.1 + s) * 0.55 * u * k; const q: V3 = [a[0] - d[0] * l * (0.35 + 0.65 * k) + d[2] * l * (s * 0.5 * (1 - k) + w), Math.max(sol, a[1] + l * (-0.95 * (1 - k) + 0.75 * w + 0.08 * k)), a[2] - d[2] * l * (0.35 + 0.65 * k) - d[0] * l * (s * 0.5 * (1 - k) + w)]; tube(L, a, q, 0.035 * e, c, "tissu"); a = q; }
  }
}

// ------------------------------------------------------------------ Fil rouge n°2 : L'ÉCLAIR
/** Éclair de `A` à `B` : ligne brisée, deux branches. `k` 0..1 = longueur tracée ; `lum` = force ; `g` = forme (change `g` toutes les 0,06 s pour qu'il crépite). */
export function eclair(L: ListeO, A: V3, B: V3, k = 1, ep = 0.12, lum = 3, g = 0, c = "#FFE27A"): void {
  const n = 9, d: V3 = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], l = Math.hypot(...d), P = (i: number): V3 => { const u = i / n, r = i === 0 || i === n ? 0 : l * 0.075; return [A[0] + d[0] * u + (alea(g * 31 + i * 7) - 0.5) * 2 * r, A[1] + d[1] * u + (alea(g * 17 + i * 5) - 0.5) * r, A[2] + d[2] * u + (alea(g * 13 + i * 3) - 0.5) * 2 * r]; };
  const m = Math.ceil(n * borne(k)); for (let i = 0; i < m; i++) { const a = P(i), q = P(i + 1); tube(L, a, q, ep * (1 - 0.5 * (i / n)), c, "lum", lum); if (i === 3 || i === 5) { const s = i === 3 ? 1 : -1; tube(L, q, [q[0] + d[0] * 0.09 + s * l * 0.09, q[1] + d[1] * 0.12, q[2] + d[2] * 0.09], ep * 0.45, c, "lum", lum * 0.8); } }
}
/** Traînée d'or au ras du sol derrière un coureur qui va vers `ry` : `k` 0..1 = puissance de l'éclair (enfant 0,15 ; Kingston 0,4 ; Pékin 0,9 ; Berlin 1 ; éteinte quand il tombe). */
export function trainee(L: ListeO, T: number, p: V3, ry: number, k = 1, long = 9): void {
  if (k < 0.03) return; const s = Math.sin(ry), c = Math.cos(ry), g = Math.floor(T * 16);
  for (const q of [-1, 1]) { const x = q * 0.24, a: V3 = [p[0] + c * x, p[1] + 0.12, p[2] - s * x], l = long * k * (0.8 + 0.2 * alea(g + q)); eclair(L, a, [a[0] - s * l, p[1] + 0.1, a[2] - c * l], 1, 0.07 + 0.05 * k, 1.4 + 1.8 * k, g * 2 + q); }
  for (let i = 0; i < 10 * k; i++) { const u = (T * 1.7 + alea(i * 7)) % 1, z = long * k * u, x = (alea(i * 3) - 0.5) * 1.3; sp(L, [p[0] - s * z + c * x, p[1] + 0.1 + 0.9 * u * alea(i * 11), p[2] - c * z - s * x], [0.07, 0.07, 0.07], "#FFE9A0", "lum", undefined, null, 2.4 * (1 - u)); }
}

// ------------------------------------------------------------------ Le sprint
/** Grande foulée de sprint : genou haut, bras à angle droit, buste droit. `x` = distance déjà parcourue (cale le pied sur la piste), `ech` = taille. `detend` 0..1 = il relâche tout (Pékin) : bras ouverts, buste en arrière. */
export function sprint(x: number, ech = 1.12, detend = 0): Pose {
  const ph = (x / (2.05 * ech)) * PI, s = Math.sin(ph), c = Math.cos(ph), J = (u: number, w: number): [number, number, number] => [-0.42 - 0.82 * u, 0.02, 0.35 + 1.15 * borne(0.5 - w * 0.9) + 0.35 * borne(u)];
  const q: Pose = { y: 0.05 + 0.1 * Math.abs(c), torse: 0.2, roulis: 0.03 * s, tete: [0.04 * s, -0.08, 0], bg: [0.95 * s - 0.35, 0.16, -1.5], bd: [-0.95 * s - 0.35, 0.16, -1.5], jg: J(s, c), jd: J(-s, -c), pg: 0.35 - 0.4 * s, pd: 0.35 + 0.4 * s };
  if (detend < 0.01) return q;
  const o: Pose = { ...marche(ph, 1.05), y: q.y, torse: -0.12, tete: [0.25, 0.06, 0], bg: [-0.75, 1.05, -0.25], bd: [-0.75, 1.05, -0.25] }; return mixP(q, o, lisse(borne(detend)));
}
/** Buste cassé sur la ligne : autour de `t0`. */
export const casse = (T: number, t0: number, q: Pose): Pose => { const k = k01(T, t0 - 0.16, t0) * (1 - k01(T, t0 + 0.12, t0 + 0.4)); return mixP(q, { ...q, torse: 0.62, tete: [0, 0.2, 0], bg: [0.8, 0.3, -0.5], bd: [0.8, 0.3, -0.5] }, k); };
/**
 * Départ : « à vos marques » (genou près du sol, mains sur la ligne) → « prêt » à `tPret` (bassin haut) → coup de pistolet à `tCoup` : il gicle, penché, et se redresse en 1,2 s.
 * `p` = où sont ses hanches au repos (la ligne est à +1,05 × ech devant, vers `ry`). `v` = vitesse maximale (u/s ; adulte ≈ 11 à l'image). Renvoie la pose, la position et la vitesse.
 */
export function depart(T: number, tPret: number, tCoup: number, p: V3, ry: number, ech = 1.12, v = 11): { p: V3; pose: Pose; rx: number; x: number; v: number } {
  const s = Math.sin(ry), c = Math.cos(ry), loc = (x: number, y: number, z: number): V3 => [p[0] + (c * x + s * z) * ech, p[1] + y * ech, p[2] + (-s * x + c * z) * ech];
  const bloc = (h: number): Pose => { const q: Pose = { ...debout(T), y: -0.52 + 0.2 * h, torse: 1.12 + 0.2 * h, tete: [0, 0.35 - 0.1 * h, 0] }, sq = squelette(p, ry, q, ech); const g = brasVers(sq, "g", loc(0.5, 0.03, 1.0)).m, d = brasVers(sq, "d", loc(-0.5, 0.03, 1.0)).m; return { ...q, bg: g, bd: d, jg: jambeVers(sq, "g", loc(0.23, 0.08, 0.12)), jd: jambeVers(sq, "d", loc(-0.23, 0.16, -0.62)), pg: 0.55, pd: 0.95 }; };
  const u = T - tCoup; if (u <= 0) return { p, pose: mixP(bloc(0), bloc(1), k01(T, tPret, tPret + 0.35)), rx: 0, x: 0, v: 0 };
  const tau = 0.75, x = v * (u - tau * (1 - Math.exp(-u / tau))), vit = v * (1 - Math.exp(-u / tau)), dr = k01(T, tCoup + 0.1, tCoup + 1.3), q = sprint(x + 0.6, ech);
  return { p: [p[0] + s * x, p[1], p[2] + c * x], pose: mixP(bloc(1), { ...q, torse: mel(0.75, 0.2, dr), tete: [q.tete![0], mel(0.3, -0.08, dr), 0] }, k01(T, tCoup, tCoup + 0.16)), rx: 0, x, v: vit };
}
/** Crampe : il ralentit, saute sur une jambe, se tient la cuisse, tombe. `k` 0..1 du premier faux pas (0) au genou au sol (0,7) puis à terre (1). À enchaîner avec `chute`/`releve` d'`ali/commun` si besoin. */
export function crampe(T: number, k: number): Pose { const h = 0.12 * Math.abs(Math.sin(T * 9)) * (1 - k); return mixP({ ...debout(T), y: h, torse: 0.35, tete: [0, 0.25, 0], bg: [0.15, 0.5, -0.9], bd: [0.25, 0.2, -0.35], jg: [-0.3, 0, 0.5], jd: [-0.2, 0, 0.9], pg: 0, pd: 0.4 }, { ...debout(T), y: -0.47, torse: 0.55, tete: [0, 0.4, 0], bg: [-0.9, 0, -0.7], bd: [-0.4, 0.1, -0.5], jg: [-1.45, 0, 1.5], jd: [0.1, 0, 1.55], pg: 0, pd: 1.4 }, lisse(borne(k / 0.7))); }

// ------------------------------------------------------------------ La piste et le stade (départ z = 0, arrivée z = PISTE.l, on court vers +z)
export const PISTE = { l: 100, w: 2.1, n: 8 };
/** Milieu du couloir i (0..n−1) ; le couloir 0 est à x négatif… donc à DROITE du coureur. */
export const couloir = (i: number, n = PISTE.n): number => (i - (n - 1) / 2) * PISTE.w;
/** Piste droite : tartan, lignes, numéros au départ, damier discret à l'arrivée, pelouse d'un côté. `herbe` : piste d'herbe de l'école (lignes à la chaux). `z0`/`z1` : longueur dessinée. */
export function piste(L: ListeO, o: { c?: string; c2?: string; n?: number; herbe?: boolean; z0?: number; z1?: number } = {}): void {
  const n = o.n ?? PISTE.n, w = PISTE.w, z0 = o.z0 ?? -14, z1 = o.z1 ?? PISTE.l + 34, zm = (z0 + z1) / 2, lz = z1 - z0, c = o.c ?? (o.herbe ? "#6FA84A" : "#C8553A"), k: Fam = o.herbe ? "herbe" : "mat";
  bx(L, [0, -0.16, zm], [n * w + 60, 0.3, lz], o.herbe ? "#5E9640" : "#4E9A46", "herbe", undefined, null, undefined, "sol"); bx(L, [0, -0.01, zm], [n * w + 1.6, 0.04, lz], c, k, undefined, null, undefined, "piste");
  if (!o.herbe) for (let i = 0; i < n; i += 2) bx(L, [couloir(i, n), -0.034, zm], [w, 0.1, lz], o.c2 ?? "#C04E34", k, undefined, null, undefined, false);
  // lignes en tronçons courts et épais (une seule boîte longue et fine noircit des pixels quand elle traverse le plan de la caméra)
  const nt = Math.ceil(lz / 6), lt = lz / nt; for (let i = 0; i <= n; i++) for (let j = 0; j < nt; j++) bx(L, [(i - n / 2) * w, -0.024, z0 + (j + 0.5) * lt], [0.1, 0.1, lt + 0.01], "#F8F8F2", "mat", undefined, null, undefined, false);
  for (const z of [0, PISTE.l]) bx(L, [0, -0.02, z], [n * w, 0.1, 0.14], "#F8F8F2", "mat", undefined, null, undefined, false);
  for (let i = 0; i < n; i++) { pq(L, [couloir(i, n), 0.035, -1.6], [1.2, 1.2], texChiffre(i + 1), { r: [-PI / 2, 0, PI] }); if (!o.herbe) pq(L, [couloir(i, n), 0.035, PISTE.l + 1.6], [1.2, 1.2], texChiffre(i + 1), { r: [-PI / 2, 0, PI] }); }
  for (const s of [-1, 1]) { bx(L, [s * (n * w * 0.5 + 0.7), 0.7, PISTE.l], [0.3, 1.4, 0.3], "#F2F2EE", "lisse", undefined, null, undefined, "poteau d'arrivée"); }
}
/** Starting-block du couloir ; `p` = sol, sous les hanches du coureur au repos. */
export function bloc(L: ListeO, p: V3, ry = 0, ech = 1.12): void { const M = tr(null, p, [0, ry, 0], ech); bx(L, [0, 0.03, -0.3], [0.12, 0.05, 1.3], "#3A3E4A", "metal", undefined, M, undefined, false); bx(L, [0.23, 0.13, -0.08], [0.26, 0.26, 0.08], "#D8323A", "lisse", [-0.7, 0, 0], M, undefined, false); bx(L, [-0.23, 0.18, -0.84], [0.26, 0.28, 0.08], "#D8323A", "lisse", [-0.5, 0, 0], M, undefined, false); }
/** Stade d'athlétisme autour de la ligne droite : foule en volume des deux côtés et au fond, panneaux de foule lointaine, toit, projecteurs. À dessiner dans `effets`. `z` = milieu utile (suis le coureur : on ne dessine que ±`demi`). Renvoie les lampes. */
export function stade(L: ListeO, T: number, o: { z?: number; demi?: number; teintes?: string[]; energie?: number; nuit?: number; cotes?: Array<-1 | 1>; fond?: boolean; toit?: string; rangs?: number; n?: number } = {}): V3[] {
  const { z = 50, demi = 26, energie = 0.6, nuit = 0.25, cotes = [-1, 1], fond = true, rangs = 5 } = o, te = o.teintes ?? ["#C8323A", "#F2EEE4", "#F6C92E", "#1E8A4A", "#2E5AA8", "#4A4A54"], d = ((o.n ?? PISTE.n) * PISTE.w) / 2 + 6, R: V3[] = [];
  const cote = (c: V3, ry: number, par: number, g: number) => { const spec = { c, ry, rangs, parRang: par, energie, teintes: te, nuit: nuit * 0.8, marche: 0.62, pas: 1.05, g }; gradins(L, spec, "#5A6070", "beton"); foule(L, T, spec); const M = tr(null, c, [0, ry, 0]), y0 = rangs * 0.62, m = Math.ceil(par / 9.6); bx(L, [0, -0.35, 0.9], [par * 1.05 + 1, 1.6, 0.3], "#24345A", "mat", undefined, M, undefined, "muret"); for (let e = 0; e < 2; e++) for (let i = 0; i < m; i++) pq(L, [(i - (m - 1) / 2) * 9.6, y0 + 2.6 + e * 6.2, -rangs * 0.95 - 2.6 - e * 5.4], [9.6, 7], texFoule((i + 1 + e * 5) % 4, te, nuit * (0.5 + 0.5 * e)), { r: [-0.72, 0, 0], M }); bx(L, [0, y0 + 13.4, -rangs * 0.95 - 5.5], [par * 1.05 + 8, 0.5, 15], o.toit ?? "#E8ECF2", "lisse", [0.05, 0, 0], M, undefined, false); };
  // la grille de foule est calée sur le monde (pas de 8,4 u) : elle ne glisse jamais avec le coureur
  const zc = Math.round(z / 8.4) * 8.4, par = Math.max(8, Math.round((2 * demi) / 1.05 / 8) * 8); for (const s of cotes) cote([s * d, 1.1, zc], -s * PI / 2, par, Math.round(zc / 8.4) * 8 + s * 500);
  if (fond) cote([0, 1.1, PISTE.l + 40], PI, 40, 77); for (const s of cotes) for (const zz of [zc - 16, zc + 16]) R.push([s * (d + 7), 15.4, zz]);
  for (const q of R) { bx(L, q, [0.4, 0.5, 9], "#2A2E3A", "metal", undefined, null, undefined, false); for (let i = 0; i < 6; i++) sp(L, [q[0] - Math.sign(q[0]) * 0.24, q[1], q[2] - 3.75 + i * 1.5], [0.22, 0.5, 0.9], "#FFF6DC", "lum", undefined, null, 2.4); }
  return R;
}
/** Chrono sur pied au bord de la ligne ; `M` = milieu du panneau (face +z). */
export function chrono(L: ListeO, M: M4, temps: string, haut = "", bas = "", e = 1): void { bx(L, [0, 0, -0.12 * e], [3.3 * e, 1.75 * e, 0.22 * e], "#2A2E3A", "metal", undefined, M, undefined, false); pq(L, [0, 0, 0.005], [3.1 * e, 1.55 * e], texChrono(temps, haut, bas), { M, lum: 0.9 }); }
/** Temps qui défile, format français « 8,4 ». `fin` figé dès qu'il est atteint. */
export const defile = (u: number, fin: number): string => (u >= fin ? fin.toFixed(2) : Math.max(0, u).toFixed(1)).replace(".", ",");
/** Pistolet du starter dans la main `M` ; `u` = secondes depuis le coup (petite fumée, jamais de flash plein écran). */
export function pistolet(L: ListeO, M: M4, u = -1): void { bx(L, [0, -0.05, 0.02], [0.12, 0.28, 0.16], "#26282E", "lisse", undefined, M, undefined, false); bx(L, [0, -0.22, 0.12], [0.12, 0.12, 0.46], "#D8323A", "lisse", undefined, M, undefined, false); if (u >= 0 && u < 1.2) for (let i = 0; i < 6; i++) sp(L, [(alea(i) - 0.5) * 0.5 * u, -0.22 - 0.4 * u * alea(i * 3), 0.4 + u * (0.3 + 0.4 * alea(i * 5))], [0.2 + 0.4 * u, 0.2 + 0.4 * u, 0.2 + 0.4 * u], "#E8ECF0", "laine", undefined, M, 0.4 * (1 - u / 1.2)); }
/** Témoin de relais ; `M` = main. */
export const temoin = (L: ListeO, M: M4, c = "#F6C92E", e = 1): void => cy(L, [0, -0.04, 0.05], [0.12 * e, 0.8 * e, 0.12 * e], c, "metal", [PI / 2 - 0.35, 0, 0], M, undefined, false);

// ------------------------------------------------------------------ Le cricket, la Jamaïque, la vie
/** Batte plate en bois ; `M` = main, la palme part vers −y. */
export function batte(L: ListeO, M: M4, e = 1): void { const N = tr(M, [0, 0, 0.06], [0.2, 0, 0], e); cy(L, [0, 0.12, 0], [0.09, 0.56, 0.09], "#2E5A46", "tissu", undefined, N, undefined, false); bx(L, [0, -0.7, 0], [0.32, 1.15, 0.1], "#E4C890", "bois", undefined, N, undefined, false); bx(L, [0, -0.72, -0.07], [0.12, 1.0, 0.08], "#D8B878", "bois", undefined, N, undefined, false); }
/** Guichet : trois piquets et deux témoins de bois ; `tombe` 0..1 = renversé par la balle. */
export function guichet(L: ListeO, p: V3, tombe = 0): void { for (let i = -1; i <= 1; i++) { const M = tr(null, [p[0] + i * 0.2, p[1], p[2]], [1.35 * tombe * (1 - 0.25 * Math.abs(i)), 0, i * 0.3 * tombe]); cy(L, [0, 0.62, 0], [0.09, 1.24, 0.09], "#E8D09A", "bois", undefined, M, undefined, false); } for (const s of [-1, 1]) bx(L, [p[0] + s * (0.1 + 0.5 * tombe), p[1] + mel(1.27, 0.05, tombe), p[2] + 0.9 * tombe], [0.18, 0.05, 0.05], "#D8B878", "bois", [0, tombe * 2 * s, 0], null, undefined, false); }
/** Balle de cricket rouge à couture. `p` = centre. */
export function balle(L: ListeO, p: V3, rot = 0, e = 1): void { const M = tr(null, p, [rot, 0.3, 0], e); sp(L, [0, 0, 0], [0.2, 0.2, 0.2], "#B8262E", "cuir", undefined, M); cy(L, [0, 0, 0], [0.206, 0.02, 0.206], "#F6F0E0", "tissu", undefined, M, undefined, false); }
/** Palmier ; `h` = hauteur, `vent` = balancement. */
export function palmier(L: ListeO, p: V3, T: number, h = 7, g = 0): void { let a: V3 = p; const n = 6, pen = 0.09 * h * (alea(g) - 0.4), v = 0.05 * Math.sin(T * 1.1 + g); for (let i = 0; i < n; i++) { const u = (i + 1) / n, q: V3 = [p[0] + pen * u * u + v * u * u * 2, p[1] + h * u, p[2] + 0.4 * pen * u * u]; tube(L, a, q, 0.42 - 0.2 * u, i % 2 ? "#8E6A44" : "#7E5C3A", "bois"); a = q; } for (let i = 0; i < 9; i++) { const t = (i / 9) * 2 * PI + g; let q: V3 = a; for (let j = 0; j < 4; j++) { const u = (j + 1) / 4, r: V3 = [a[0] + Math.sin(t) * 2.7 * u, a[1] + 0.75 * u - 1.9 * u * u + 0.12 * Math.sin(T * 1.8 + i + j) * u, a[2] + Math.cos(t) * 2.7 * u]; bx(L, [(q[0] + r[0]) / 2, (q[1] + r[1]) / 2, (q[2] + r[2]) / 2], [0.62 - 0.13 * j, 0.05, 0.82], j % 2 ? "#3E9A4A" : "#358A40", "herbe", [Math.atan2(q[1] - r[1], 0.675), t, 0], null, undefined, false); q = r; } } for (let i = 0; i < 3; i++) sp(L, [a[0] + 0.3 * Math.sin(i * 2.1), a[1] - 0.2, a[2] + 0.3 * Math.cos(i * 2.1)], [0.36, 0.4, 0.36], "#6E4A2C", "bois"); }
/** Boîte de nuggets sans aucune marque (carton rouge à bande jaune) ; `n` = combien il en reste. Renvoie la position du nugget i. */
export function nuggets(L: ListeO, M: M4, n = 9, e = 1): (i: number) => V3 { const N = tr(M, [0, 0, 0], undefined, e), B = (q: V3, s: V3, c: string) => bx(L, q, s, c, "papier", undefined, N, undefined, false), pos = (i: number): V3 => [-0.28 + (i % 3) * 0.28, 0.13 + 0.02 * (i % 2), -0.2 + Math.floor(i / 3) * 0.2]; B([0, 0.02, 0], [1, 0.04, 0.8], "#D8323A"); for (const s of [-1, 1]) { B([s * 0.5, 0.14, 0], [0.04, 0.26, 0.8], "#D8323A"); B([0, 0.14, s * 0.4], [1, 0.26, 0.04], "#D8323A"); B([0, 0.16, s * 0.423], [1, 0.08, 0.01], JAUNE); } for (let i = 0; i < n; i++) sp(L, pos(i), [0.25, 0.17, 0.2], i % 2 ? "#D8963E" : "#E0A248", "laine", [0, i, 0], N); return (i) => pt(N, pos(i)); }
/** Médailles autour du cou (dans `plus`) : `m` = « or » ou « argent », `n` jusqu'à 3, qui s'entrechoquent avec `bal`. */
export function medailles(L: ListeO, sq: Sq, n = 1, m: "or" | "argent" = "or", bal = 0): void { for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 0.24 + 0.05 * Math.sin(bal + i), y = 0.36 - 0.03 * i; for (const s of [-1, 1]) tube(L, pt(sq.torse, [s * 0.24, 0.98, 0.3]), pt(sq.torse, [x, y + 0.12, 0.38 + 0.02 * i]), 0.05, ["#C8323A", "#2E5AA8", VERT][i % 3], "tissu"); cy(L, [x, y, 0.4 + 0.02 * i], [0.32, 0.05, 0.32], m === "or" ? "#F2C040" : "#D8DEE8", "metal", [PI / 2, 0, 0], sq.torse, undefined, false); } }
/** Point utile d'un acteur. */
export const point = (a: ActeurM, ou: "tete" | "mainG" | "mainD" | "torse" | "piedG" | "piedD"): V3 => { const s = a.sq as Sq; return ou === "tete" ? pt(s.tete, [0, 0.4, 0]) : ou === "torse" ? pt(s.torse, [0, 0.55, 0]) : ou === "piedG" ? pt(s.piedG, [0, 0, 0.15]) : ou === "piedD" ? pt(s.piedD, [0, 0, 0.15]) : pt(mainDe(s, ou === "mainG" ? "g" : "d"), [0, 0, 0]); };
