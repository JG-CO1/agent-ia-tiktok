/**
 * « Règle n°24 » (lits) — bande son. Musique de MARQUE mélancolique (../marque), un seul appel, sous la voix, avec deux creux : le grand silence où apparaît
 * l'autre lit, puis l'instant juste avant que les deux lits se cognent. Bruitages synthétisés (video/public/sfx/lits/, src/audio/synth-lits.ts) calés sur les
 * gestes visibles : chaque battement de couette tombe sur le vrai battement, les pattes freinent, le bois grince, le matelas soupire, la larme gèle et tinte.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { chef, lire, valides, type Pt } from "../numbers";
import { courbeMarque, musiqueMarque } from "../marque";
import { E, N } from "./histoire";

/** Durées des bruitages (s), données par scripts/gen-sfx-lits.ts. */
const DUREES: Record<string, number> = {
  "aile-1": 0.6, "aile-2": 0.52, "aile-3": 0.7, "ailes-pigeon": 0.95, "atterrit": 2, "bol": 0.8, "boude": 1, "cabre": 1.45, "carillon": 4, "chambre": 8, "choc": 5.2, "chute": 0.95, "clignote": 2.9, "coeur": 0.8, "cran-bas": 0.95,
  "cran": 0.95, "craque-bois": 0.85, "drape": 0.8, "envol": 1.5, "etoile": 2.5, "fenetre-ouvre": 1.5, "frein": 0.95, "frisson": 1, "gele": 1.6, "givre": 2.1, "gorgee": 0.62, "gravure-1": 0.44, "gravure-3": 0.92, "larme": 1.2, "lune": 3.7,
  "matin": 8, "monte-air": 2.2, "montee": 2, "moufles": 1.7, "neige-glisse": 1.35, "noue": 2.4, "nuages": 8, "nuit-haute": 8, "nuit-passe": 0.85, "onde": 2.7, "oreiller": 0.5, "ouvre": 3.7, "panneau": 1.7, "pas-neige": 1.98, "passe": 1.5,
  "pattes": 1.155, "percee": 3, "plat": 0.9, "pluie-raviolis": 1, "plume": 3.3, "pose": 1.1, "ressorts": 0.8, "ronfle": 2.2, "roucoule": 1.1, "saute": 0.75, "soupir": 1.5, "tasse": 0.9, "traineau": 2.5, "tremble": 0.95, "vent-course": 8,
  "vibreur": 1.5, "vide": 4, "vitre-main": 0.9, "vitres": 3.1, "whoosh": 0.55,
};
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { choc: 0.68, atterrit: 0.52, percee: 0.46, montee: 0.28, onde: 0.34, ouvre: 0.32, vitres: 0.28, carillon: 0.26, vide: 0.24, lune: 0.24, coeur: 0.32, clignote: 0.2, etoile: 0.3, plume: 0.26, moufles: 0.26 };
/** Courbe lissée (fondus de 0,3 s) à partir d'intervalles [a, b, gain], échantillonnée tous les 0,05 s. */
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (t: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (t - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - t) / 0.3))));
  const pts: Pt[] = [];
  for (let t = 0; t <= fin + 0.05; t += 0.05) pts.push([Math.round(t * 100) / 100, Math.round(g(t) * 1000) / 1000]);
  return pts;
}

export function sonsLits(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = N({ data }), c = chef(m, d), fin = d.fin, e = E(d), q = e.c;
  const H = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const D = DUREES[n] - 0.01, dur = Math.min(o.duree ?? D, D, fin - t0);
    if (dur < 0.06) return;
    c.hit(`sfx/lits/${n}.wav`, t0, Math.min(vol, PLAFOND[n] ?? 0.42), { duck: o.duck ?? 0.5, duree: dur, fade: dur < D - 0.02 ? 0.08 : 0 });
  };
  /** Les battements de la couette entre `a` et `b` : mêmes cadence `f` et phase `g` que l'image (le claquement tombe au milieu de la descente de l'aile). */
  const bat = (a: number, b: number, f: number, vol: number, g = 0) => { const w = 2 * Math.PI * f; for (let n = Math.ceil((a * w + g - Math.PI) / (2 * Math.PI)), i = 0; ; n++, i++) { const t = (Math.PI - g + 2 * Math.PI * n) / w; if (t > b) break; const k = f > 1.2 ? 2 : f > 0.75 ? 1 : 3; H(`aile-${k}`, Math.max(a, t - [0.25, 0.18, 0.25][k - 1]), vol * (0.88 + 0.12 * (i % 2)), { duck: 0.45 }); } };

  // ---------------------------------------------------------------- Musique : elle s'efface quand l'autre lit apparaît, puis juste avant le choc
  musiqueMarque(c, "melancolique", courbeMarque(fin, [[q.autre - 0.35, q.lui - 0.1], [e.choc - 0.7, e.choc + 0.35]]), { duck: 0.5 });
  // ---------------------------------------------------------------- Ambiances (boucles) ; tout se tait 0,35 s avant le choc
  const boucle = (n: string, gain: number, duck: number, pts: Pt[]) => c.piste(`sfx/lits/${n}.wav`, gain, duck, (x) => lire(pts, x), { periode: DUREES[n] - 0.02 });
  boucle("vent-course", 0.5, 0.4, fenetres([[0, q.fache, 0.34], [e.dehors, q.pleinciel + 0.4, 0.3], [e.tombe, e.touche - 0.05, 0.34], [q.monte, q.nuages, 0.34]], fin));
  boucle("nuit-haute", 0.5, 0.4, fenetres([[q.pleinciel, e.tombe, 0.26], [e.touche + 0.2, q.frere, 0.22], [q.parti, q.monte, 0.24], [q.doucement, q.pose, 0.22]], fin));
  boucle("chambre", 0.5, 0.4, fenetres([[q.fache, e.dehors, 0.32], [q.frere, q.parti, 0.24], [q.pose, q.abonne, 0.28]], fin));
  boucle("nuages", 0.5, 0.35, fenetres([[e.perce + 0.4, e.choc - 0.35, 0.3], [e.choc + 0.7, q.doucement, 0.26]], fin));
  boucle("matin", 0.5, 0.35, fenetres([[q.abonne, fin, 0.34]], fin));

  // ---------------------------------------------------------------- 1 Il vole
  H("envol", 0, 0.42, { duck: 0.3 });
  H("atterrit", 0, 0.26); // image 0 : il crève un paquet de neige
  H("oreiller", 0.06, 0.3); // son oreiller s'arrache et passe au ras de l'objectif
  H("neige-glisse", 0.12, 0.2);
  bat(0.5, q.panneau, 1.7, 0.3);
  H("pattes", 0.3, 0.2);
  H("whoosh", 0.42, 0.16); // la chaussette s'envole
  H("craque-bois", 1.05, 0.2);
  H("whoosh", q.vertige - 0.12, 0.2);
  H("pattes", q.vertige + 0.3, 0.16);
  H("craque-bois", q.vertige + 0.85, 0.16);
  // ---------------------------------------------------------------- 2 La règle
  bat(q.panneau, q.fache - 0.1, 1.6, 0.2);
  H("passe", e.frole - 0.62, 0.42, { duck: 0.35 });
  H("panneau", e.frole, 0.34, { duck: 0.35, duree: q.fache - e.frole + 0.1 });
  H("soupir", q.fache + 0.05, 0.22);
  H("drape", q.fache + 0.5, 0.14);
  H("tremble", e.tremble, 0.24);
  H("cabre", e.leve - 0.12, 0.4, { duck: 0.4 });
  H("pattes", e.leve + 0.35, 0.22, { duree: 0.6 });
  H("drape", e.deploie - 0.1, 0.28);
  H("fenetre-ouvre", e.dehors - 0.5, 0.4, { duck: 0.35 });
  bat(e.deploie + 0.2, q.pleinciel + 0.1, 2.2, 0.28);
  bat(q.pleinciel + 0.2, q.plane, 0.9, 0.24);
  H("clignote", q.pleinciel + 0.6, 0.2, { duck: 0.4 });
  // ---------------------------------------------------------------- 3 Les sœurs, le voisin
  bat(q.plane, q.voisin, 1.0, 0.18, 1.2);
  H("passe", q.plane + 0.25, 0.18);
  H("boude", q.plane + 1.22, 0.24);
  H("clignote", q.plane + 0.4, 0.13);
  H("plat", q.voisin + 0.02, 0.26);
  H("craque-bois", q.voisin + 0.55, 0.16);
  bat(q.voisin, q.hop, 0.8, 0.16);
  H("drape", e.pardon - 0.35, 0.22);
  H("coeur", e.cherie + 0.2, 0.2);
  H("ressorts", e.tombe - 0.1, 0.24, { duree: 0.4 });
  H("chute", e.touche - 0.95, 0.36, { duck: 0.35 });
  H("frein", e.touche - 0.4, 0.26, { duree: 0.42 });
  H("atterrit", e.touche - 0.01, 0.52, { duck: 0.28 });
  H("pluie-raviolis", e.touche + 0.25, 0.28);
  H("moufles", e.touche + 0.42, 0.26, { duck: 0.4 });
  // ---------------------------------------------------------------- 4 Madame Colette
  bat(q.colette, q.frere, 0.45, 0.15);
  H("tasse", q.colette + 0.12, 0.24);
  H("roucoule", q.colette + 0.85, 0.22);
  H("gorgee", e.gorgee - 0.05, 0.26);
  H("tasse", e.gorgee + 0.62, 0.18);
  H("craque-bois", q.pas - 0.05, 0.12);
  H("cran", e.pas - 0.02, 0.4, { duck: 0.35 });
  H("ailes-pigeon", e.pas + 0.05, 0.26);
  H("tasse", e.pas + 0.16, 0.24);
  // ---------------------------------------------------------------- 5 Le grand frère, le départ, le téléphone
  H("oreiller", q.frere + 0.35, 0.24);
  H("drape", q.frere + 0.75, 0.16);
  H("lune", q.frere + 0.05, 0.16, { duck: 0.4, duree: 1.5 });
  H("pas-neige", q.parti + 0.02, 0.28);
  H("traineau", q.parti + 0.05, 0.24, { duck: 0.45 });
  H("vitre-main", q.parti + 1.22, 0.26);
  H("pas-neige", q.parti + 1.75, 0.18, { duree: 0.9 });
  bat(q.semaines + 0.1, q.monte, 0.8, 0.16);
  H("vibreur", e.sonne, 0.34, { duck: 0.4, duree: Math.min(1.45, q.monte - e.sonne) });
  H("boude", e.sonne + 0.86, 0.18);
  // ---------------------------------------------------------------- 6 Il monte : les toits, les nuages, les étoiles
  H("cabre", q.monte + 0.02, 0.28, { duck: 0.45 });
  H("monte-air", q.monte + 0.2, 0.3, { duck: 0.4 });
  bat(q.monte + 0.1, q.nuages + 0.1, 1.5, 0.3);
  H("pattes", q.monte + 0.9, 0.18);
  H("percee", e.perce - 0.03, 0.46, { duck: 0.35 });
  bat(e.perce + 0.4, q.caille, 1.4, 0.2);
  H("givre", q.caille - 0.05, 0.3);
  H("frisson", q.caille + 0.15, 0.3);
  H("frisson", q.moi - 0.05, 0.14, { duree: 0.5 });
  H("drape", q.moi + 0.12, 0.14);
  H("boude", e.cran - 0.6, 0.2, { duree: 0.55 });
  H("cran", e.cran - 0.02, 0.42, { duck: 0.35 });
  H("whoosh", e.cran + 0.06, 0.18);
  // ---------------------------------------------------------------- 7 Le grand silence ; l'autre lit ; lui
  H("vide", q.autre - 0.1, 0.24, { duck: 0.3 });
  H("coeur", e.voit - 0.1, 0.26);
  H("craque-bois", e.voit - 0.35, 0.1);
  H("lune", q.lui - 0.02, 0.24, { duck: 0.35 });
  H("coeur", e.lui - 0.25, 0.22);
  bat(q.lui, q.cheveux, 0.5, 0.12, 2);
  H("neige-glisse", e.glisse + 0.0, 0.34, { duck: 0.4 });
  H("frisson", q.cheveux + 0.25, 0.14, { duree: 0.5 });
  H("drape", e.traits - 0.65, 0.16);
  H("gravure-3", e.traits - 0.05, 0.24);
  H("soupir", q.temps + 2.3, 0.14, { duree: 0.7 });
  // ---------------------------------------------------------------- 8 Trois nuits
  H("gravure-1", q.attendait + 0.35, 0.22);
  H("nuit-passe", e.nuit2 - 0.3, 0.28);
  H("gravure-1", e.nuit2 + 0.4, 0.22);
  H("nuit-passe", e.nuit3 - 0.3, 0.28);
  H("gravure-1", e.nuit3 + 0.3, 0.2);
  // ---------------------------------------------------------------- 9 Les deux frères
  H("frein", q.revoir - 0.05, 0.16, { duree: 0.5 });
  H("craque-bois", q.revoir + 0.5, 0.12);
  H("coeur", q.chiale - 0.2, 0.2);
  H("larme", e.larme, 0.24);
  H("gele", e.gele - 0.3, 0.26);
  H("etoile", Math.max(e.larme + 0.8, e.gele), 0.3, { duck: 0.35 });
  // ---------------------------------------------------------------- 10 Les lits collés : le nœud, le saut, 0,35 s de silence, le choc
  H("craque-bois", q.colle + 0.12, 0.2);
  H("drape", q.colle + 0.4, 0.26);
  H("noue", e.noue - 0.35, 0.34, { duck: 0.4, duree: Math.max(0.6, e.choc - 0.35 - (e.noue - 0.35)) });
  H("montee", e.choc - 2.35, 0.28, { duck: 0.4 });
  H("saute", e.saute - 0.04, 0.26, { duree: Math.max(0.2, e.choc - 0.12 - e.saute) });
  H("choc", e.choc - 0.005, 0.66, { duck: 0.2 });
  H("onde", e.choc + 0.12, 0.34, { duck: 0.3 });
  H("ouvre", q.ouvre - 0.1, 0.32, { duck: 0.35 });
  H("vitres", q.ouvre + 0.15, 0.28, { duck: 0.35 });
  H("moufles", q.ouvre + 0.75, 0.1);
  // ---------------------------------------------------------------- 11 Comme une plume, déjà endormis
  H("plume", q.doucement - 0.1, 0.26, { duck: 0.35 });
  bat(q.doucement, q.pose, 0.5, 0.1);
  H("ronfle", q.doucement + 0.4, 0.2);
  H("ronfle", q.pose - 0.05, 0.16, { duree: 1.3 });
  H("pose", e.touche2 - 0.01, 0.38, { duck: 0.35 });
  H("soupir", e.touche2 + 0.15, 0.24, { duree: 1.0 });
  // ---------------------------------------------------------------- 12 Le matin
  H("whoosh", e.abonne + 0.08, 0.14);
  H("bol", q.abonne + 0.7, 0.16);
  H("ressorts", q.abonne + 0.1, 0.14, { duree: 0.5 });
  H("oreiller", e.demain + 0.1, 0.12);
  H("drape", e.paix, 0.14);
  H("passe", e.dormir - 0.85, 0.14);
  H("cran-bas", e.dormir + 0.48, 0.32, { duck: 0.35 });
  H("carillon", e.fin12 - 0.25, 0.26, { duck: 0.3 });
  return valides(c.sons);
}
