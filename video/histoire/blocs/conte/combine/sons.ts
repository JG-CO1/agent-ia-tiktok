/**
 * « Règle n°26 » (combine) — bande son. Musique de MARQUE mélancolique (../marque), un seul appel, sous la voix, avec trois creux : « T'es qui, toi ? » (le grand
 * silence de la nuit), les deux frères qui hésitent, et la demi-seconde après « Trois », avant que tous les fils de la ville sautent.
 * Bruitages synthétisés (video/public/sfx/combine/, src/audio/synth-combine.ts) calés sur les gestes visibles.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { chef, lire, valides, type Pt } from "../numbers";
import { courbeMarque, musiqueMarque } from "../marque";
import { CORDE } from "./acteurs";
import { E, N } from "./histoire";

/** Durées des bruitages (s), données par scripts/gen-sfx-combine.ts. */
const DUREES: Record<string, number> = {
  "aboie": 0.7, "assiette": 0.9, "bebe": 1.1, "berce": 3, "boing-1": 0.7, "boing-2": 0.6, "boing-3": 0.85, "bulle-pop": 0.25, "bulle": 0.8, "carillon": 4, "chaise": 0.7, "claque": 1.5, "cloche-porte": 2.1, "coeur": 0.8,
  "corde": 1.36, "couette": 0.9, "couverts": 1.3, "cuisine": 8, "decroche": 0.5, "detache": 1.9, "dimanche": 8, "douche": 8, "enroule": 0.7, "etreinte": 2.2, "feuilles": 3.2, "fil": 8, "foule": 3, "hesite": 1.5,
  "larme": 1.3, "leve": 0.6, "mesure-1": 1, "mesure-2": 1, "montee": 1.6, "notes": 3.2, "nuit": 8, "oubli": 1.9, "page": 0.42, "panneau": 2, "pas-maison": 1.1, "pas-neige": 1.98, "pas-nus": 1.7, "photo": 2.5,
  "plouf": 1.1, "pluie": 3.2, "poignee": 0.8, "porte": 1.3, "raccroche-deux": 1.2, "raccroche": 0.85, "ressorts": 5.1, "ronfle-2": 1.9, "ronfle": 1.9, "rue": 8, "savon": 1.2, "scotch": 1, "souffle": 2.2, "spirales": 3.8,
  "tire": 1.1, "tonalite": 1.2, "traine": 1.4, "valise": 0.7, "vibre": 1.3, "vide": 3.8, "voix-fil": 2.1, "whoosh": 0.55,
};
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { ressorts: 0.68, claque: 0.5, "raccroche-deux": 0.56, plouf: 0.44, "cloche-porte": 0.44, montee: 0.28, detache: 0.4, spirales: 0.3, foule: 0.32, carillon: 0.28, vide: 0.24, coeur: 0.32, photo: 0.28, notes: 0.26, oubli: 0.34, bebe: 0.24 };
/** Courbe lissée (fondus de 0,3 s) à partir d'intervalles [a, b, gain], échantillonnée tous les 0,05 s. */
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (t: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (t - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - t) / 0.3))));
  const pts: Pt[] = [];
  for (let t = 0; t <= fin + 0.05; t += 0.05) pts.push([Math.round(t * 100) / 100, Math.round(g(t) * 1000) / 1000]);
  return pts;
}

export function sonsCombine(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = N({ data }), c = chef(m, d), fin = d.fin, e = E(d), q = e.c;
  const S = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const D = DUREES[n] - 0.01, dur = Math.min(o.duree ?? D, D, fin - t0);
    if (dur < 0.06) return;
    c.hit(`sfx/combine/${n}.wav`, t0, Math.min(vol, PLAFOND[n] ?? 0.42), { duck: o.duck ?? 0.5, duree: dur, fade: dur < D - 0.02 ? 0.08 : 0 });
  };
  const saut = e.trois + 0.42;

  // ---------------------------------------------------------------- Musique
  musiqueMarque(c, "melancolique", courbeMarque(fin, [[e.sursaut - 0.25, e.sursaut + 1.5], [e.descend - 0.1, e.remonte + 0.2], [e.un - 0.1, saut + 0.05]]), { duck: 0.5 });
  // ---------------------------------------------------------------- Ambiances (boucles)
  const boucle = (n: string, gain: number, duck: number, pts: Pt[]) => c.piste(`sfx/combine/${n}.wav`, gain, duck, (x) => lire(pts, x), { periode: DUREES[n] - 0.02 });
  boucle("cuisine", 0.5, 0.4, fenetres([[0, q.douche, 0.3], [q.mange, q.dort, 0.24], [q.jamais, q.nuit, 0.32], [q.savais, q.truc, 0.26], [q.sonne, e.ouvre, 0.26]], fin));
  boucle("douche", 0.5, 0.4, fenetres([[q.douche + 0.1, q.mange - 0.1, 0.36]], fin));
  boucle("rue", 0.5, 0.4, fenetres([[q.regle, q.raccroche, 0.28], [q.raccroche, q.nez, 0.18], [q.nez, q.coup, 0.24], [q.coup, q.jamais, 0.38], [e.ouvre + 0.2, q.bon, 0.18], [q.bon, e.un - 0.15, 0.24], [q.calin + 0.4, q.abonne, 0.16]], fin));
  boucle("nuit", 0.5, 0.4, fenetres([[q.dort, q.ne, 0.3], [q.nuit, q.savais, 0.32], [q.truc, q.sonne, 0.3]], fin));
  boucle("fil", 0.5, 0.35, fenetres([[q.oreille, q.douche, 0.3], [e.ecoute - 0.2, q.qui, 0.34], [e.allo, q.frere, 0.3], [q.truc, q.sonne, 0.26]], fin));
  boucle("dimanche", 0.5, 0.35, fenetres([[q.abonne, fin, 0.36]], fin));

  // ---------------------------------------------------------------- 0 Papa au téléphone
  S("tire", 0, 0.4, { duck: 0.3 }); // image 0 : le fil le retient comme une laisse
  S("ronfle", 0, 0.34, { duck: 0.4 });
  S("whoosh", 0.05, 0.2);
  S("boing-1", 0.62, 0.22);
  S("tire", 1.12, 0.2, { duree: 0.7 });
  S("bulle", 1.05, 0.14);
  S("whoosh", q.oreille - 0.12, 0.18);
  S("vibre", q.oreille + 0.1, 0.12, { duree: 0.7 });
  S("ronfle-2", q.oreille + 0.12, 0.2, { duree: 0.9 });
  // ---------------------------------------------------------------- 1 Il mange avec, il dort avec
  S("savon", q.douche + 0.05, 0.3);
  S("bulle-pop", q.douche + 0.85, 0.18);
  S("chaise", q.mange - 0.02, 0.2);
  S("tire", e.trempe - 0.55, 0.12, { duree: 0.5 });
  S("plouf", e.trempe, 0.44, { duck: 0.35 });
  S("couette", q.dort - 0.02, 0.24);
  S("ronfle", q.dort + 0.3, 0.24, { duree: 1.0 });
  S("berce", q.ne - 0.02, 0.24, { duck: 0.4 });
  S("bebe", q.ne + 1.0, 0.22, { duck: 0.45 });
  S("boing-2", q.ne + 1.75, 0.16);
  // ---------------------------------------------------------------- 2 La règle
  S("pas-neige", q.regle, 0.26, { duree: 1.2 });
  S("panneau", q.regle + 0.02, 0.34, { duck: 0.4 });
  S("decroche", q.raccroche + 0.35, 0.16);
  S("raccroche", e.raccroche, 0.4, { duck: 0.35 });
  S("whoosh", e.raccroche + 0.35, 0.1);
  S("oubli", e.oublie - 0.05, 0.34, { duck: 0.35 });
  S("coeur", e.lache - 0.05, 0.22);
  S("vide", e.lache - 0.1, 0.14, { duree: 1.0 });
  // ---------------------------------------------------------------- 3 Le boulanger
  S("vibre", q.nez + 0.1, 0.14, { duree: 0.9 });
  S("whoosh", e.nez - 0.28, 0.2);
  S("claque", e.nez, 0.5, { duck: 0.28 });
  S("tonalite", e.nez + 0.35, 0.09, { duree: 0.65 });
  S("oubli", e.vide - 0.15, 0.24, { duck: 0.4, duree: 1.1 });
  S("pas-neige", q.bonjour - 0.02, 0.24, { duree: 1.1 });
  S("whoosh", e.bras - 0.3, 0.16);
  S("poignee", e.main + 0.08, 0.32, { duck: 0.45 });
  // ---------------------------------------------------------------- 4 La ville pleine de fils
  S("boing-3", q.coup + 0.05, 0.2);
  S("pas-neige", q.coup + 0.1, 0.22);
  S("traine", q.coup + 0.6, 0.18);
  for (let n = Math.ceil(q.pieds / CORDE.T); n * CORDE.T < q.jamais - 0.4; n += 2) S("corde", n * CORDE.T - 0.05, 0.16);
  S("pas-neige", q.pieds, 0.24);
  S("boing-1", q.pieds + 0.55, 0.16);
  S("aboie", q.pieds + 1.0, 0.18);
  S("boing-2", q.pieds + 1.45, 0.16);
  S("enroule", q.pieds + 1.7, 0.14);
  // ---------------------------------------------------------------- 5 Il écoute
  S("couverts", q.jamais, 0.2);
  S("chaise", q.jamais + 0.3, 0.12);
  S("vibre", e.ecoute - 0.05, 0.3, { duck: 0.45, duree: 0.75 });
  S("couverts", q.qui + 0.05, 0.12, { duree: 0.6 });
  S("coeur", e.tourne + 0.15, 0.22);
  S("assiette", e.pousse - 0.04, 0.34, { duck: 0.4 });
  // ---------------------------------------------------------------- 6 Une nuit
  S("ronfle", q.nuit, 0.24);
  S("pas-nus", q.nuit + 0.02, 0.3);
  S("scotch", e.decolle - 0.72, 0.36, { duck: 0.4 });
  S("boing-2", e.pris + 0.25, 0.14);
  S("voix-fil", e.file - 0.02, 0.4, { duck: 0.35 });
  S("souffle", q.coupe + 0.0, 0.26, { duck: 0.4, duree: 1.6 });
  S("coeur", e.sursaut + 0.02, 0.32);
  S("decroche", e.sursaut + 0.05, 0.16);
  S("voix-fil", e.c.coupe + 1.35, 0.16, { duree: 0.8 });
  S("voix-fil", e.toi - 0.05, 0.14, { duree: 0.7 });
  S("notes", q.frere - 0.05, 0.26, { duck: 0.35 });
  S("coeur", e.frere + 0.75, 0.2);
  // ---------------------------------------------------------------- 7 Le calendrier, la photo, onze ans
  S("page", e.leve - 0.35, 0.34);
  S("photo", e.photo + 0.45, 0.28, { duck: 0.35 });
  S("feuilles", q.gueule - 0.02, 0.32, { duck: 0.45 });
  S("whoosh", q.gueule + 0.9, 0.1);
  S("whoosh", q.gueule + 1.7, 0.1);
  S("vide", q.aucun - 0.1, 0.22, { duck: 0.35 });
  S("traine", e.descend, 0.14, { duree: 0.8 });
  S("hesite", e.hesite - 0.5, 0.36, { duck: 0.35 });
  S("raccroche", e.remonte + 0.42, 0.12, { duree: 0.3 });
  S("souffle", e.remonte + 0.35, 0.18, { duree: 1.0 });
  // ---------------------------------------------------------------- 8 Un truc
  S("enroule", q.truc + 0.35, 0.24);
  S("ronfle-2", q.truc + 0.2, 0.12);
  S("enroule", q.truc + 1.5, 0.16);
  S("voix-fil", e.dimanche - 0.02, 0.2, { duree: 1.0 });
  S("larme", e.baisse + 0.45, 0.26);
  S("souffle", e.baisse + 0.1, 0.16, { duree: 1.0 });
  // ---------------------------------------------------------------- 9 Dimanche, ça sonne
  S("couverts", q.sonne, 0.16);
  S("cloche-porte", e.sonne - 0.01, 0.44, { duck: 0.35, duree: 0.42 });
  S("cloche-porte", e.sonne2, 0.38, { duck: 0.35 });
  S("pas-maison", q.sonne + 0.35, 0.3);
  S("pas-maison", q.sonne + 1.15, 0.26, { duree: 0.7 });
  S("porte", e.ouvre - 0.08, 0.38, { duck: 0.35 });
  S("coeur", e.ouvert, 0.28);
  S("boing-3", e.tel - 0.05, 0.2);
  S("traine", e.tel + 0.1, 0.14, { duree: 0.7 });
  S("valise", q.bon + 0.02, 0.32);
  S("coeur", e.non - 0.3, 0.16);
  S("boing-2", e.non + 0.35, 0.12);
  // ---------------------------------------------------------------- 10 Un, deux, trois : le clac, un silence, et toute la ville saute
  S("whoosh", e.ben + 0.1, 0.12);
  S("mesure-1", e.un - 0.02, 0.28, { duck: 0.4 });
  S("leve", e.un, 0.24);
  S("montee", e.trois - 1.62, 0.28, { duck: 0.4 });
  S("mesure-2", e.deux - 0.02, 0.28, { duck: 0.4 });
  S("leve", e.deux, 0.24);
  S("raccroche-deux", e.trois - 0.005, 0.56, { duck: 0.25, duree: 0.42 });
  S("detache", saut - 0.04, 0.4, { duck: 0.3 });
  S("ressorts", saut, 0.66, { duck: 0.22 });
  S("boing-3", saut + 0.12, 0.3);
  S("spirales", q.temps - 0.35, 0.3, { duck: 0.35 });
  S("foule", q.temps + 0.1, 0.3, { duck: 0.4 });
  // ---------------------------------------------------------------- 11 Dans les bras
  S("etreinte", q.calin - 0.08, 0.36, { duck: 0.4 });
  S("pluie", q.calin + 0.15, 0.2, { duck: 0.45 });
  S("notes", q.calin + 0.35, 0.18, { duck: 0.35 });
  // ---------------------------------------------------------------- 12 La table du dimanche
  S("couverts", q.abonne + 0.05, 0.2);
  S("whoosh", e.abonne + 0.05, 0.12);
  S("couverts", q.abonne + 1.6, 0.14);
  S("boing-1", e.demain + 0.05, 0.14);
  S("couverts", q.abonne + 3.0, 0.12);
  S("whoosh", e.tend - 0.3, 0.16);
  S("decroche", e.tend + 0.1, 0.28);
  S("boing-2", e.tend + 0.3, 0.14);
  S("tonalite", e.finq - 0.02, 0.07, { duree: 0.7 });
  S("carillon", e.finq + 0.1, 0.28, { duck: 0.3 });
  return valides(c.sons);
}
