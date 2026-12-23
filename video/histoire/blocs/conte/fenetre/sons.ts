/**
 * « Règle n°22 » (fenetre) — bande son. Musique de MARQUE mélancolique (../marque), un seul appel, sous la voix, avec trois creux : le silence juste avant la
 * traînée d'or, « pourquoi chez nous ? », puis la vitre (« toute seule à table »). Bruitages synthétisés (video/public/sfx/fenetre/, src/audio/synth-fenetre.ts)
 * calés sur les gestes visibles : l'œil de pierre qui tourne, les volets sur les mots, les trois pas, la main sur le toit et la fenêtre qui s'allume.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { chef, lire, valides, type Pt } from "../numbers";
import { courbeMarque, musiqueMarque } from "../marque";
import { E, N } from "./histoire";
import { PAS } from "./statueA";

/** Durées des bruitages (s), données par scripts/gen-sfx-fenetre.ts. */
const DUREES: Record<string, number> = {
  "assiette": 1.1, "braise": 1.6, "brosse": 1.1, "buche": 0.9, "buee": 1.1, "canard": 0.6, "carillon": 4.2, "chaise": 1.45, "chambre": 8, "clic": 0.11, "cloches": 5.6, "coeur": 0.95, "course-neige": 1.73, "course": 1.6, "couvert": 1.1, "craque": 0.3, "cuillere": 1.1,
  "doigt": 1.4, "glisse-toit": 2.2, "guirlande": 2.3, "lampe": 3.1, "main-toit": 2.6, "maison": 8, "montee": 1.5, "nappe": 0.6, "nuit-noel": 8, "oeil": 1.35, "or-1": 2.6, "or-2": 2.6, "or-3": 2.6, "paquet": 1.05, "pas-1": 3.3, "pas-2": 3.3, "pas-3": 3.3,
  "pas-doux": 3.3, "pas-neige": 1.95, "pelle": 0.6, "paupiere": 1.1, "place": 8, "porte": 1.9, "pose": 0.9, "pouf": 1.05, "rafale": 1.8, "renifle": 0.8, "robe": 1.7, "souffle": 2.2, "soupir": 1.1, "sursaut": 0.46, "tel": 1.05, "tourne": 2.4, "trainee": 5.4,
  "verre-arret": 1.1, "verre-glisse": 0.95, "verre-tremble": 1.2, "vide": 4, "volet-2": 1.25, "volet": 1.25, "volets-tremblent": 1.4, "whoosh": 0.5,
};
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { "pas-3": 0.62, "pas-2": 0.52, "pas-1": 0.42, "pas-doux": 0.36, trainee: 0.5, montee: 0.26, porte: 0.44, volet: 0.44, "volet-2": 0.44, vide: 0.26, cloches: 0.2, carillon: 0.26, canard: 0.26, tel: 0.2, renifle: 0.2, coeur: 0.34 };
/** Courbe lissée (fondus de 0,3 s) à partir d'intervalles [a, b, gain], échantillonnée tous les 0,05 s. */
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (t: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (t - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - t) / 0.3))));
  const pts: Pt[] = [];
  for (let t = 0; t <= fin + 0.05; t += 0.05) pts.push([Math.round(t * 100) / 100, Math.round(g(t) * 1000) / 1000]);
  return pts;
}

export function sonsFenetre(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = N({ data }), c = chef(m, d), fin = d.fin, e = E(d), q = e.c;
  const H = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const D = DUREES[n] - 0.01, dur = Math.min(o.duree ?? D, D, fin - t0);
    if (dur < 0.06) return;
    c.hit(`sfx/fenetre/${n}.wav`, t0, Math.min(vol, PLAFOND[n] ?? 0.42), { duck: o.duck ?? 0.5, duree: dur, fade: dur < D - 0.02 ? 0.08 : 0 });
  };
  // ---------------------------------------------------------------- Musique : elle se retire avant l'or, avant « chez nous », puis devant la vitre
  musiqueMarque(c, "melancolique", courbeMarque(fin, [[e.onde - 0.55, e.onde + 0.35], [q.chez - 0.05, e.nez + 0.2], [q.seule + 0.1, q.assiettes + 0.2]]), { duck: 0.5 });
  // ---------------------------------------------------------------- Ambiances (boucles)
  const boucle = (n: string, gain: number, duck: number, pts: Pt[]) => c.piste(`sfx/fenetre/${n}.wav`, gain, duck, (x) => lire(pts, x), { periode: DUREES[n] - 0.02 });
  boucle("chambre", 0.5, 0.4, fenetres([[0, q.regle, 0.24], [q.tel, q.place, 0.2], [q.chut, q.suit, 0.22]], fin));
  boucle("nuit-noel", 0.5, 0.4, fenetres([[q.regle, q.verre, 0.26], [q.boum, q.traces, 0.26], [q.suit, q.lampe, 0.28], [q.capte, e.onde - 0.4, 0.24], [e.onde + 0.6, q.chez, 0.2], [q.chez, e.nez - 0.1, 0.3], [q.seule, q.assiettes, 0.26], [q.regarde, fin, 0.24]], fin));
  boucle("maison", 0.5, 0.4, fenetres([[q.verre, q.boum, 0.26], [q.mamie, q.tel, 0.24], [q.lampe, q.capte, 0.2], [q.dehors, q.seule, 0.22], [q.assiettes, q.regarde, 0.24]], fin));
  boucle("place", 0.5, 0.4, fenetres([[q.traces, q.mamie, 0.2], [q.place, q.chut, 0.3]], fin));

  // ---------------------------------------------------------------- 1 L'œil
  H("oeil", 0, 0.42, { duck: 0.3 });
  H("souffle", 0.05, 0.3);
  H("oeil", e.trouve - 0.12, 0.3, { duree: 0.8 });
  H("sursaut", e.tourne + 0.02, 0.24);
  H("paupiere", q.pupille + 0.42, 0.36, { duck: 0.4 });
  H("coeur", q.pupille + 0.85, 0.3);
  // ---------------------------------------------------------------- 2 La règle : quatre volets sur les mots
  H("whoosh", q.regle - 0.12, 0.16);
  H("pose", q.regle + 0.02, 0.24);
  H("cloches", q.regle + 0.3, 0.16);
  e.clacs.forEach((t, i) => H(i % 2 ? "volet-2" : "volet", t - 0.2, 0.42, { duck: 0.35 }));
  H("pas-1", e.secoue - 0.05, 0.36);
  H("volets-tremblent", e.secoue, 0.34, { duck: 0.4 });
  H("pouf", e.secoue + 0.38, 0.2);
  // ---------------------------------------------------------------- 3 Boum
  H("verre-tremble", q.verre + 0.05, 0.36, { duck: 0.35 });
  H("verre-glisse", e.vibre - 0.2, 0.34, { duck: 0.4 });
  H("couvert", q.verre + 0.7, 0.14);
  H("verre-arret", e.vibre + 0.72, 0.3);
  H("pas-1", e.boums[0] - 0.05, 0.42, { duck: 0.25 });
  H("pas-2", e.boums[1] - 0.05, 0.52, { duck: 0.25 });
  for (let i = 0; i < 3; i++) [0.16, 0.24, 0.35, 0.47].forEach((u, k) => H("clic", e.boums[i] + u, 0.13 + 0.05 * i - 0.01 * k)); // les lumières de la rue s'éteignent, l'une après l'autre
  H("robe", e.boums[1] + 0.25, 0.22);
  H("pas-3", e.boums[2] - 0.05, 0.62, { duck: 0.2 });
  H("craque", e.boums[2] + 0.22, 0.24);
  H("pas-neige", q.traces + 0.1, 0.2, { duree: 0.75 });
  H("pouf", e.assied + 0.24, 0.34);
  H("canard", e.assied + 0.42, 0.24);
  H("brosse", e.bain - 0.02, 0.3);
  // ---------------------------------------------------------------- 4 Chez mamie
  H("nappe", q.mamie + 0.02, 0.18);
  H("assiette", e.tend, 0.2);
  H("tel", e.rate - 0.3, 0.16);
  H("soupir", e.rate + 0.25, 0.28);
  H("tel", q.tel + 0.25, 0.16, { duree: 0.5 });
  H("soupir", q.tel + 1.1, 0.24);
  H("souffle", e.ombre - 0.05, 0.3);
  H("pas-doux", e.ombre + 0.02, 0.26);
  H("sursaut", e.yeux + 0.22, 0.22);
  // ---------------------------------------------------------------- 5 Chut
  H("tourne", q.elle - 0.08, 0.34, { duck: 0.4 });
  H("paupiere", q.elle + 0.72, 0.24);
  H("pas-neige", q.place + 0.05, 0.26);
  H("pas-neige", q.place + 1.1, 0.18, { duree: 1.15 });
  H("pelle", q.place + 0.02, 0.2); H("pelle", q.place + 1.12, 0.18);
  H("glisse-toit", e.paquet - 1.0, 0.2, { duree: 1.1 }); H("paquet", e.paquet - 0.02, 0.4, { duck: 0.35 }); H("sursaut", e.paquet + 0.08, 0.2); H("craque", e.paquet + 0.2, 0.18); H("pouf", e.paquet + 0.44, 0.2);
  H("oeil", q.place + 0.55, 0.2);
  H("doigt", e.doigt - 0.42, 0.36, { duck: 0.4 });
  H("souffle", e.chut - 0.02, 0.3, { duree: 1.1 });
  H("paupiere", e.chut + 0.38, 0.28);
  H("tourne", e.repart - 0.02, 0.36);
  H("pas-doux", e.repart + 0.72, 0.34);
  // ---------------------------------------------------------------- 6 En pyjama
  H("course-neige", q.suit + 0.05, 0.3, { duree: 1.6 });
  H("pas-3", e.pied - 0.05, 0.5, { duck: 0.3 });
  H("robe", e.pied + 0.3, 0.24);
  H("craque", e.ouais - 0.05, 0.2);
  for (const a of PAS.maisons(d)) if (a.t > q.maisons && a.t < q.rene) H("pas-doux", a.t - 0.05, 0.34);
  H("guirlande", e.souleve - 0.05, 0.34, { duck: 0.45 });
  H("robe", e.passe, 0.2);
  H("course-neige", q.maisons + 0.9, 0.12, { duree: 1.4 });
  // ---------------------------------------------------------------- 7 La main sur le toit : les notes montent
  ([[e.mR, "or-1", 0.36], [e.mD, "or-2", 0.38], [e.mB, "or-3", 0.42]] as Array<[number, string, number]>).forEach(([t, n, v]) => { H("main-toit", t - 0.12, 0.34, { duck: 0.45 }); H("glisse-toit", t + 0.02, 0.28); H(n, t + 0.18, v, { duck: 0.4 }); });
  H("robe", e.mD - 0.5, 0.18);
  H("main-toit", e.pose - 0.1, 0.42, { duck: 0.35 });
  H("craque", e.pose + 0.12, 0.26);
  H("glisse-toit", e.pose + 0.35, 0.3);
  H("souffle", e.pose + 0.5, 0.2);
  H("braise", q.lampe + 0.02, 0.24);
  H("cuillere", q.lampe + 0.15, 0.2);
  H("lampe", e.or - 0.02, 0.4, { duck: 0.35 });
  // ---------------------------------------------------------------- 8 Tout seuls : montée, silence, la traînée d'or
  H("sursaut", q.capte + 0.12, 0.2);
  H("coeur", q.capte + 0.4, 0.32);
  H("montee", e.onde - 1.5, 0.26, { duree: 1.32 });
  H("trainee", e.onde, 0.5, { duck: 0.25 });
  H("pas-doux", e.onde + 0.9, 0.28);
  // ---------------------------------------------------------------- 9 Chez nous
  H("pas-neige", q.chez + 0.12, 0.2, { duree: 0.7 });
  H("vide", e.sauf + 0.05, 0.26);
  H("main-toit", e.nous - 0.45, 0.24);
  H("coeur", e.nous + 0.02, 0.34);
  // ---------------------------------------------------------------- 10 De dehors
  H("buee", e.nez - 0.02, 0.34, { duck: 0.4 });
  H("couvert", q.dehors + 1.5, 0.12);
  H("coeur", e.voit + 0.05, 0.22);
  H("soupir", q.seule + 0.55, 0.16);
  H("couvert", q.assiettes + 0.2, 0.26);
  H("assiette", q.assiettes + 0.45, 0.16);
  H("renifle", q.assiettes + 0.75, 0.16);
  // ---------------------------------------------------------------- 11 En face
  H("porte", e.ouvre - 0.12, 0.44, { duck: 0.3 });
  H("rafale", e.ouvre + 0.05, 0.3);
  H("course", e.ouvre + 0.2, 0.34, { duree: 1.05 });
  H("chaise", e.assis - 0.3, 0.38, { duck: 0.4 });
  H("couvert", e.assis + 0.06, 0.2);
  H("soupir", e.assis + 0.4, 0.2);
  H("nappe", q.deranger + 0.45, 0.2);
  H("renifle", q.deranger + 1.5, 0.14);
  // ---------------------------------------------------------------- 12 Regarde dedans
  H("buche", e.part - 0.28, 0.32);
  H("assiette", e.part + 0.06, 0.2);
  H("or-2", e.part + 0.25, 0.26);
  H("pas-doux", e.statue - 0.35, 0.34);
  H("oeil", e.statue + 0.1, 0.24);
  H("tourne", q.regarde - 0.05, 0.2, { duree: 1.0 });
  H("or-3", e.dedans - 0.02, 0.36, { duck: 0.4 });
  H("souffle", e.sourit, 0.22);
  // ---------------------------------------------------------------- 13 Et toi ?
  H("whoosh", q.abonne - 0.12, 0.16);
  H("cloches", q.abonne + 0.05, 0.2, { duck: 0.45 });
  H("guirlande", q.abonne + 0.5, 0.18);
  H("robe", q.abonne + 0.2, 0.18); // elle ouvre les bras
  H("paupiere", q.abonne + 1.85, 0.2); // elle cligne
  H("or-2", q.abonne + 2.55, 0.2, { duree: 1.6 });
  H("pose", e.demande - 0.05, 0.26);
  H("carillon", q.question - 0.02, 0.24, { duree: 3.2 });
  H("braise", q.question + 0.4, 0.16);
  H("coeur", fin - 1.1, 0.2);
  return valides(c.sons);
}
