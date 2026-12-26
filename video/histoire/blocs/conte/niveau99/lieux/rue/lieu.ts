/** Lieu « rue » : assemblage (décor, qui joue, effets, lumière). Géographie : `geo.ts` ; décors : `decor.ts` ; couleur : `couleur.ts` ; jeu : `jeu.ts` et `jeu-film.ts` ; objets : `objets.ts` ; caméras : `plans.ts`. PUR. */
import { pluie, vapeur } from "../../../atelier/decors";
import { fondre, liste, type ListeO } from "../../../atelier/dessin";
import type { Eclairage, Lampe } from "../../../atelier/Scene";
import { borne, k01, mel, pt, type V3 } from "../../../fleurs/poses";
import { HEURE, NIVEAU, NIVEAUX, bille, billes, bornes, chiffre, cielOublies, eclat, film, ou, passage, r, tourLoin, type ActeurM, type Cam3, type Donnees, type LieuAtelier, type SqP } from "../../commun";
import { douxListe } from "../../doux";
import { cendreQuiPasse, enNuit, facadesNuit, lumiereCendre, lumieresVolees, reverberesNuit } from "./cendre";
import { K_JOUR } from "./couleur";
import { FACADES, REVERBERES, H_REV, cour, facadesFixes, lessive, maFacade, rue, voiture } from "./decor";
import { TOUR } from "./geo";
import { DY, FOULE_V, boulanger, videShort } from "./jeu";
import { NIV_DUO, NIV_ENFANT, NIV_FOULE, T_RETOUR, T_TEND, coupe, depuis, echanges, essai, lendemain, matin, matins, partCour, partDepuis, posBallon, repVoiture, reponds, retour, sauvegarde, vague, videFilm, ville, voisine, zero } from "./jeu-film";
import { ballon } from "./objets";

const auMatin = (d: Donnees, T: number): boolean => T >= coupe(d, "matins");
/** Tout le monde, sans à-coup. */
export const jeu = (d: Donnees, T: number): ActeurM[] => douxListe(d, T, "rue", (t) => joue(d, t));
function joue(d: Donnees, T: number): ActeurM[] {
  switch (passage(d, T)) {
    case "ville": return ville(d, T);
    case "boulanger": return boulanger(d, T);
    case "voisine": return auMatin(d, T) ? matins(d, T) : voisine(d, T);
    case "vide": return film(d) ? videFilm(d, T) : videShort(d, T);
    case "zero": return zero(d, T);
    case "lendemain": return enNuit(d, T) ? cendreQuiPasse(d, T) : lendemain(d, T);
    case "depuis": return depuis(d, T);
    default: return reponds(d, T);
  }
}
/** Variante du décor : la rue pâle de tous les jours, la rue qui change de couleur (façades dans `mobile`), la rue vive, la rue le soir, la cour. */
type Ou = "jour" | "vague" | "retour" | "vif" | "soir" | "cour" | "pale" | "cendre";
function decor(d: Donnees, T: number): Ou {
  switch (passage(d, T)) {
    case "zero": return "cour"; case "lendemain": return enNuit(d, T) ? "cendre" : "pale"; case "vide": return film(d) ? "vague" : "jour";
    case "depuis": return partDepuis(d, T) < 2 ? "retour" : "vif"; case "reponds": return T < T_TEND(d) ? "vif" : "soir"; default: return "jour";
  }
}
const memo = new Map<string, ListeO>();
const garder = (cle: string, f: (L: ListeO) => void): ListeO => { let L = memo.get(cle); if (!L) { L = liste(); f(L); memo.set(cle, L); } return L; };
const FIXE: Record<Ou, (L: ListeO) => void> = {
  jour: (L) => { fondre(L, rue(false)); fondre(L, facadesFixes(K_JOUR, false)); }, pale: (L) => { fondre(L, rue(false)); fondre(L, facadesFixes(0.28, false)); }, vif: (L) => { fondre(L, rue(false)); fondre(L, facadesFixes(1.08, false)); },
  vague: (L) => fondre(L, rue(false)), cendre: (L) => fondre(L, rue(false)), retour: (L) => fondre(L, rue(false)), soir: (L) => { fondre(L, rue(true)); fondre(L, facadesFixes(1, true)); }, cour: (L) => fondre(L, cour()),
};
function mobile(d: Donnees, T: number, o: string): ListeO {
  const L = liste(), s = passage(d, T);
  if (o === "vague") for (const f of FACADES) fondre(L, maFacade(f.id, vague(d, T, f.z)));
  if (o === "retour") for (const f of FACADES) fondre(L, maFacade(f.id, retour(d, T, f.z)));
  if (o === "cendre") { facadesNuit(L, d, T); reverberesNuit(L, d, T); }
  if (s === "voisine") voiture(L, repVoiture(d, T, !auMatin(d, T)), "#93B4C8");
  return L;
}

// ------------------------------------------------------------------ Lumières
const la = (p: V3, c: string, i: number, dd = 12): Lampe => ({ p, c, i, dd });
const JOUR: Eclairage = { ...HEURE.jour, ciel: { ...HEURE.jour.ciel, zen: "#5C92D0", mil: "#A6C8E8", hor: "#E8EEF2" } };
const VILLE: Eclairage = { ...JOUR, ciel: { ...JOUR.ciel, zen: "#3E70BC", mil: "#7FAFE0", hor: "#DCE8F2" } };
const FROID: Eclairage = { ...HEURE.jour, ciel: { ...HEURE.jour.ciel, zen: "#6E90B8", mil: "#A9BED2", hor: "#DDE4EA", nuages: 0.8 }, hemi: ["#DCE6F2", "#C0C0C0", 1.2], soleil: { dir: [0.45, 0.8, 0.55], c: "#F2F4FA", i: 2.3, ombre: 0.5 } };
/** Le plan de la tour : un ciel plus dense, pour que les trois étages s'allument vraiment. */
const ETAGES: Eclairage = { ...FROID, ciel: { ...FROID.ciel, zen: "#3C5C92", mil: "#6A88B6", hor: "#A6BAD6", nuages: 0.6 } };
const CLAIR: Eclairage = { ...HEURE.matin, soleil: { dir: [0.5, 0.62, 0.55], c: "#FFE9CC", i: 2.5, ombre: 0.6 } };
/** Le seuil de la voisine regarde vers -x : son soleil vient de la rue. */
const SEUIL: Eclairage = { ...HEURE.matin, hemi: ["#E6EEFA", "#C8BCAE", 1.1], soleil: { dir: [-0.62, 0.58, 0.42], c: "#FFEBD2", i: 2.6, ombre: 0.5 } };
const PLUIE: Eclairage = { ...HEURE.pluie, hemi: ["#D2E0F0", "#AEB0B4", 1.25] };
const PLACE: Eclairage = { ...HEURE.aube, soleil: { dir: [0.35, 0.5, 0.7], c: "#FFDCC0", i: 2.2, ombre: 0.55 } };
const SOIR: Eclairage = { ...HEURE.soir, envI: 0.46, lampes: [la([REVERBERES[0][0] + 0.4, REVERBERES[0][1] + H_REV + 0.3, REVERBERES[0][2]], "#FFD7A0", 12, 15), la([REVERBERES[1][0] - 0.4, REVERBERES[1][1] + H_REV + 0.3, REVERBERES[1][2]], "#FFD7A0", 12, 15), la([4.4, 2.6, -3.4], "#FFCF98", 6, 9), la([REVERBERES[2][0] + 0.4, REVERBERES[2][1] + H_REV + 0.3, REVERBERES[2][2]], "#FFD7A0", 12, 15), la([REVERBERES[3][0] - 0.4, REVERBERES[3][1] + H_REV + 0.3, REVERBERES[3][2]], "#FFD7A0", 12, 15)] };
function lumiere(d: Donnees, T: number): Eclairage {
  switch (passage(d, T)) {
    case "ville": return VILLE;
    case "voisine": { if (!auMatin(d, T)) return JOUR; const { m } = matin(d, T); return m === 1 ? PLUIE : SEUIL; }
    case "vide": return film(d) ? { ...JOUR, soleil: { ...JOUR.soleil, i: mel(2.5, 1.9, k01(T, r(d, "videmot"), r(d, "videmot") + 0.8)) } } : JOUR;
    case "lendemain": return enNuit(d, T) ? lumiereCendre(d, T) : T >= coupe(d, "g20") && T < coupe(d, "oubliepetit") ? ETAGES : FROID; case "depuis": return partDepuis(d, T) < 2 ? CLAIR : SEUIL; case "reponds": return T < T_TEND(d) ? PLACE : SOIR; default: return JOUR;
  }
}

// ------------------------------------------------------------------ Effets : le lointain, les chiffres, les billes, la fumée
/** Le chiffre de chacun, ici et maintenant (null : personne, ou déjà éteint). */
export function niveauDe(d: Donnees, T: number, a: ActeurM): number | null {
  const s = passage(d, T), n = Number(a.id.slice(1));
  if (/^h\d+$/.test(a.id)) return NIVEAUX[n % 12]; if (/^f\d+$/.test(a.id)) return NIV_FOULE[n]; if (/^e\d+$/.test(a.id)) return NIV_ENFANT[n % 8]; if (/^u\d+$/.test(a.id)) return NIV_DUO[a.id] ?? 10;
  if (a.id === "elio") return s === "zero" ? NIVEAU.elio : null; if (s === "depuis") return a.id === "boulanger" ? 6 : a.id === "voisine" ? 7 : 0;
  return (NIVEAU as Record<string, number>)[a.id] ?? 0;
}
export function fumee(L: ListeO, b: ActeurM, T: number, cam: V3): void { const c = pt((b.sq as SqP).torse, [0.36, 2.1, -0.86]); vapeur(L, c, T, cam, { n: 9, h: 2.4, r: 0.8, force: 0.62, vite: 0.42 }); }
function chiffres(L: ListeO, d: Donnees, T: number, A: ActeurM[], cam: Cam3): void {
  const s = passage(d, T), short = !film(d);
  for (const a of A) {
    const n = niveauDe(d, T, a); if (n === null) continue; const i = Number(a.id.slice(1)), h = a.id[0] === "h" && !Number.isNaN(i);
    if (h && i === 6) { chiffre(L, pt(a.sq.tete, [0, 1.2, 0.95]), n, T, cam, { taille: 0.72, id: a.id }); continue; } // sur le piano qu'il porte
    const cote = s === "zero" && !short && partCour(d, T) === 2 ? (a.id === "elio" ? 0.3 : a.id === "nino" ? -0.2 : 0) * k01(T, r(d, "minus") - 0.6, r(d, "minus") - 0.1) : 0;
    chiffre(L, a, n, T, cam, { taille: s === "vide" && a.id === "nino" ? (short ? 1.0 : 0.85) : s === "lendemain" && a.id !== "nino" ? 0.8 : undefined, dx: cote + (s === "ville" && i === 4 && h ? 0.42 : 0), dy: h ? (DY[i] ?? 0) + (short && s === "vide" ? FOULE_V.find((q) => q.i === i)?.dy ?? 0 : 0) : 0 });
  }
}
function effets(d: Donnees, T: number, cam: Cam3, o: string): ListeO {
  const L = liste(), A = jeu(d, T), s = passage(d, T), a = (n: "g20" | "g40" | "g60"): number => (s === "lendemain" ? k01(T, r(d, n) - 0.04, r(d, n) + 0.22) : 0);
  tourLoin(L, o === "cour" ? [34, -4, -165] : TOUR, { cam: cam.pos, T, a20: a("g20"), a40: a("g40"), a60: a("g60") });
  cielOublies(L, T, { centre: [0, 4, -50], k: o === "vif" || o === "retour" ? 0.35 : o === "soir" ? 0.6 : 1 }); // à la fin, beaucoup de souvenirs sont redescendus chez eux
  if (o !== "cour") lessive(L, T, -19.6, 7.4, o === "vague" ? vague(d, T, -19.6) : o === "retour" ? retour(d, T, -19.6) : o === "vif" || o === "soir" ? 1 : o === "pale" ? 0.28 : K_JOUR);
  chiffres(L, d, T, A, cam); if (o === "cendre") lumieresVolees(L, d, T, A, cam);
  const b = A.find((x) => x.id === "boulanger"); if (b) fumee(L, b, T, cam.pos);
  if (s === "voisine") { if (!auMatin(d, T)) { const q = posBallon(d, T); ballon(L, q.p, q.roule); } else if (matin(d, T).m === 1) pluie(L, T, { c: [2.6, 3.4, -3.4], s: [9, 7, 9] }, 150, "#CFE4FF", 0.08, 12); }
  if (s === "vide" && film(d)) { // à chaque vague, une petite lumière quitte chacun d'eux et monte rejoindre les autres
    const P: Array<{ p: V3; t: number; k: number }> = [];
    for (const h of A.filter((x) => x.id[0] === "h")) for (const [w, seuil] of [[0, 0.77], [1, 0.3]] as const) { const k0 = instantVague(d, h.p[2], seuil), u = T - k0; if (u > 0 && u < 3.2) { const t = ou(h, "torse"); P.push({ p: [t[0] + 0.5 * Math.sin(u * 2 + w * 2), t[1] + 0.4 + 2.1 * u + 0.9 * u * u, t[2] + 0.4], t: 0.26 * k01(u, 0, 0.25), k: 1 - 0.5 * k01(u, 1.6, 3.2) }); } }
    billes(L, P, T, cam); const N = A.find((x) => x.id === "nino")!, q = sauvegarde(d, T, N); if (q.k > 0.02) bille(L, q.p, { T, cam, k: q.k, taille: 0.4 * q.k + 0.001, etiquette: q.k > 0.5 ? "SAUVEGARDE" : undefined });
  }
  if (s === "zero" && partCour(d, T) === 0) { const h = essai(d, T), N = A[0], m = ou(N, "mainD"); if (h > 0.03) bille(L, [m[0], m[1] + 0.06 + 0.4 * borne(h), m[2] + 0.02], { T, cam, k: 0.4 + 0.6 * borne(h), taille: 0.3 * k01(h, 0, 0.5), dedans: "poing" }); }
  if (s === "depuis" && partDepuis(d, T) === 2) { const V = A[0], t0 = T_RETOUR(d), c = ou(V, "torse"), k = 1 - k01(T, t0 - 0.72, t0), p: V3 = [c[0] - 0.35, c[1] + 0.2 + 4.4 * k * k, c[2] + 1.55 * Math.pow(k, 0.6)]; if (T < t0) bille(L, p, { T, cam, taille: 0.32, dedans: "ami" }); else eclat(L, p, T, t0, { cam, n: 18, force: 0.9 }); }
  if (s === "depuis" && partDepuis(d, T) < 2) for (const [i, e] of echanges(d, T, A).entries()) { if (e.k < 1) { const p: V3 = [mel(e.a[0], e.b[0], e.k), mel(e.a[1], e.b[1], e.k) + 0.25 + 0.5 * Math.sin(Math.PI * e.k), mel(e.a[2], e.b[2], e.k)]; bille(L, p, { T, cam, taille: 0.3, dedans: (["cuisine", "ami", "mer", "velo", "chien"] as const)[i] }); } else eclat(L, [e.b[0], e.b[1] + 0.25, e.b[2]], T, bornes(d, "depuis")[0] + 1.0 + 0.22 * i, { cam, n: 12, force: 0.7 }); }
  return L;
}
/** Instant où la couleur locale passe sous `seuil` (recherche par pas d'une image). */
const memoV = new WeakMap<object, Map<string, number>>();
function instantVague(d: Donnees, z: number, seuil: number): number { let m = memoV.get(d); if (!m) memoV.set(d, (m = new Map())); const c = `${z}|${seuil}`; let t = m.get(c); if (t === undefined) { const [a, b] = bornes(d, "vide"); t = a; while (t < b && vague(d, t, z) > seuil) t += 1 / 30; m.set(c, t); } return t; }

export const LIEU: LieuAtelier = {
  id: "rue",
  ou: decor,
  acteurs: jeu,
  fixe: (o) => garder(o, FIXE[o as Ou]),
  mobile: (d, T, o) => mobile(d, T, o),
  effets: (d, T, cam, o) => effets(d, T, cam, o),
  lumiere: (d, T) => lumiere(d, T),
};
