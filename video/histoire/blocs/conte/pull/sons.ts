/**
 * « Règle n°23 » (pull) — bande son. Musique de MARQUE mélancolique (../marque), un seul appel, sous la voix, avec un creux : du cri de Lou jusqu'au moment
 * où le pull lève ses manches. Bruitages synthétisés (video/public/sfx/pull/, src/audio/synth-pull.ts) calés sur les gestes visibles : ses pas mous dans la
 * neige, les manches qui traînent, les trois « toc » mouillés, le ticket ; la laine qui s'allume après un vrai silence ; les bouts qui se touchent, pile.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { chef, lire, valides, type Pt } from "../numbers";
import { courbeMarque, musiqueMarque } from "../marque";
import { COURSE, E, N, RETOUR, trotte } from "./histoire";

/** Durées des bruitages (s), données par scripts/gen-sfx-pull.ts. */
const DUREES: Record<string, number> = {
  "aiguilles": 2.4, "allume": 5.6, "appel": 1.4, "attrape": 0.8, "berce": 1.7, "billets": 0.8, "cabine": 8, "carillon": 3.9, "carton": 1, "chambre": 8, "clapet": 0.7, "coeur": 0.85, "col": 1.45, "colis-route": 1.9, "coque": 2.1,
  "entree": 8, "etire": 1, "etreinte": 2.4, "fils": 3.4, "flaque": 1.2, "genoux": 1.15, "goutte": 1, "gouttes": 2.5, "grille-pas": 1.5, "grille-pouf": 1.4, "laine-molle": 1.2, "laine": 0.65, "matelas": 1.3, "montee": 2, "page": 1,
  "parquet": 0.3, "pas-laine-2": 0.42, "pas-laine": 0.42, "peluche": 1.45, "pile": 4.3, "porte": 1.8, "pose": 0.9, "rafale": 1.9, "referme": 2.2, "renifle": 1, "reveil-pas": 1.2, "roulette": 1.5, "rue": 8, "scotch": 0.9, "secoue": 0.75,
  "sonnerie": 1.95, "souvenir": 3.4, "sursaut": 0.46, "tasse": 0.75, "ticket": 1.05, "toast": 1.55, "toc-1": 1.4, "toc-2": 1.4, "toc-3": 1.4, "tonnerre": 3.4, "tourbillon": 3.6, "traine-neige": 2.02, "traine-parquet": 1.82,
  "trebuche": 1.25, "vague": 2.6, "whoosh": 0.6,
};
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { "toc-1": 0.6, "toc-2": 0.6, "toc-3": 0.66, allume: 0.46, montee: 0.28, tonnerre: 0.32, vague: 0.36, sonnerie: 0.28, carillon: 0.26, souvenir: 0.32, pile: 0.36, scotch: 0.34, coeur: 0.34, tourbillon: 0.32, fils: 0.24 };
/** Courbe lissée (fondus de 0,3 s) à partir d'intervalles [a, b, gain], échantillonnée tous les 0,05 s. */
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (t: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (t - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - t) / 0.3))));
  const pts: Pt[] = [];
  for (let t = 0; t <= fin + 0.05; t += 0.05) pts.push([Math.round(t * 100) / 100, Math.round(g(t) * 1000) / 1000]);
  return pts;
}

export function sonsPull(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = N({ data }), c = chef(m, d), fin = d.fin, e = E(d), q = e.c;
  const H = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const D = DUREES[n] - 0.01, dur = Math.min(o.duree ?? D, D, fin - t0);
    if (dur < 0.06) return;
    c.hit(`sfx/pull/${n}.wav`, t0, Math.min(vol, PLAFOND[n] ?? 0.42), { duck: o.duck ?? 0.5, duree: dur, fade: dur < D - 0.02 ? 0.08 : 0 });
  };
  /** Instants des pas d'un trajet (un pas tous les `lg` unités parcourues) entre deux temps. */
  const pas = (j: typeof RETOUR, a: number, b: number, lg: number): number[] => { const T: number[] = []; let k = Math.floor(trotte(j, a).s / lg); for (let t = a; t < b; t += 1 / 60) { const n = Math.floor(trotte(j, t).s / lg); if (n > k) { T.push(t); k = n; } } return T; };
  // ---------------------------------------------------------------- Musique : elle s'efface du cri jusqu'aux manches qui se lèvent
  musiqueMarque(c, "melancolique", courbeMarque(fin, [[e.crie, e.leve - 0.1]]), { duck: 0.5 });
  // ---------------------------------------------------------------- Ambiances (boucles) ; tout se tait juste avant l'effet
  const boucle = (n: string, gain: number, duck: number, pts: Pt[]) => c.piste(`sfx/pull/${n}.wav`, gain, duck, (x) => lire(pts, x), { periode: DUREES[n] - 0.02 });
  boucle("rue", 0.5, 0.4, fenetres([[0, q.veux, 0.26], [q.carte, q.bon, 0.12], [q.toc1, q.toc2, 0.26], [q.toc3, q.trempe, 0.26], [q.abonne, fin, 0.22]], fin));
  boucle("chambre", 0.5, 0.4, fenetres([[q.veux, q.bateau, 0.24], [q.vend, q.carte, 0.22], [q.bon, q.toc1, 0.26], [q.visio, q.abonne, 0.18]], fin));
  boucle("cabine", 0.5, 0.4, fenetres([[q.bateau, q.vend, 0.42], [q.visio + 0.1, q.huit, 0.1]], fin));
  boucle("entree", 0.5, 0.4, fenetres([[q.toc2, q.toc3, 0.18], [q.trempe, e.souffle - 0.15, 0.34], [e.leve + 1.2, q.papa, 0.1]], fin));

  // ---------------------------------------------------------------- 1 Il est revenu : ses pas mous, ses manches qui traînent
  pas(RETOUR, q.pied, q.panneau - 0.05, 0.36).forEach((x, i) => H(i % 2 ? "pas-laine-2" : "pas-laine", x - 0.02, 0.34, { duck: 0.45 }));
  H("laine", 0, 0.5, { duck: 0.35 });
  H("etire", 0.42, 0.34, { duck: 0.35 });
  H("laine-molle", 1.12, 0.26);
  H("pas-laine", q.pied + 0.02, 0.36, { duck: 0.35 });
  H("attrape", 0, 0.42, { duck: 0.95 }); // les manches l'attrapent : un bruit franc dès l'image 0
  H("whoosh", 0, 0.3, { duck: 0.8 });
  H("rafale", 0, 0.3, { duck: 0.7 });
  H("sursaut", 0.52, 0.2);
  H("whoosh", q.pied - 0.12, 0.16);
  H("traine-neige", q.pied, 0.3, { duck: 0.45, duree: 1.55 });
  // ---------------------------------------------------------------- 2 La règle : la peluche, le grille-pain
  H("pose", q.panneau + 0.62, 0.22);
  H("billets", q.cadeau + 0.12, 0.3); H("billets", q.cadeau + 1.0, 0.28); H("billets", q.cadeau + 1.85, 0.26);
  H("pas-laine-2", e.peluche - 0.62, 0.22); H("pas-laine", e.peluche - 0.3, 0.28);
  H("peluche", e.peluche - 0.01, 0.42, { duck: 0.35 });
  H("sursaut", e.sent - 0.04, 0.2);
  H("whoosh", q.grillepain - 0.1, 0.14);
  H("grille-pas", q.grillepain + 0.05, 0.36, { duck: 0.45 }); H("grille-pas", q.grillepain + 1.35, 0.36, { duck: 0.45 });
  H("roulette", q.grillepain + 0.6, 0.2); H("reveil-pas", q.grillepain + 1.7, 0.18);
  H("grille-pas", q.boude + 0.02, 0.3, { duree: 1.2 });
  H("grille-pouf", e.pouf - 0.2, 0.4, { duck: 0.35 });
  // ---------------------------------------------------------------- 3 Le pull moche
  H("laine", q.veux + 0.05, 0.3); H("etire", q.veux + 0.55, 0.16);
  H("col", e.vexe - 0.06, 0.3, { duree: 1.0 });
  H("laine-molle", q.miroir + 0.04, 0.32);
  H("laine", e.moche[0] - 0.04, 0.2); H("laine", e.moche[1] - 0.04, 0.22); H("secoue", e.moche[2] - 0.05, 0.24);
  H("traine-parquet", q.traine - 0.02, 0.36, { duck: 0.45 });
  H("parquet", q.traine + 0.28, 0.2); H("parquet", q.traine + 0.72, 0.2); H("parquet", e.marche + 0.02, 0.2);
  H("trebuche", e.trebuche - 0.12, 0.4, { duck: 0.35 });
  // ---------------------------------------------------------------- 4 Papa sur son bateau
  H("vague", q.bateau - 0.45, 0.3, { duck: 0.4 });
  H("aiguilles", q.bateau + 0.08, 0.34, { duck: 0.45 });
  H("tonnerre", e.eclair - 0.01, 0.32, { duck: 0.35 });
  H("vague", e.vague - 0.6, 0.34, { duck: 0.4 });
  H("coque", q.bateau + 1.3, 0.22);
  H("etire", e.mesure - 0.03, 0.4, { duck: 0.35 });
  H("pose", e.pile0 - 0.01, 0.24);
  // ---------------------------------------------------------------- 5 Vendu, plus loin
  H("carton", q.vend + 0.04, 0.32); H("laine", e.fourre - 0.12, 0.32); H("carton", e.fourre + 0.06, 0.3);
  H("scotch", e.scotch - 0.36, 0.34, { duck: 0.35 });
  H("colis-route", e.roule - 0.02, 0.36, { duck: 0.4, duree: Math.max(0.4, e.livre - e.roule + 0.05) });
  H("attrape", e.livre - 0.02, 0.36);
  H("matelas", q.bon + 0.05, 0.32); H("billets", q.bon + 0.8, 0.2); H("matelas", q.bon + 1.7, 0.12);
  e.pages.forEach((x, i) => H("page", x - 0.04, 0.36 - 0.02 * i, { duck: 0.4, duree: i < 2 ? 0.45 : 0.75 }));
  // ---------------------------------------------------------------- 6 Toc. Toc. Toc.
  e.toc.forEach((x, i) => H(`toc-${i + 1}`, x - 0.004, [0.56, 0.5, 0.66][i], { duck: 0.25 }));
  H("tasse", e.toc[1] + 0.1, 0.22); H("coeur", e.toc[2] + 0.25, 0.2, { duree: 0.5 });
  // ---------------------------------------------------------------- 7 Trempé, troué, le ticket
  H("porte", e.ouvre - 0.1, 0.36, { duck: 0.4 }); H("rafale", e.ouvre + 0.12, 0.28);
  H("gouttes", q.trempe + 0.45, 0.34, { duck: 0.45 }); H("flaque", e.goutte - 0.02, 0.22);
  H("laine", e.coude - 0.1, 0.32); H("etire", e.coude + 0.1, 0.18);
  H("goutte", q.ticket + 0.08, 0.3);
  H("laine", e.tend - 0.3, 0.26);
  H("ticket", e.tic - 0.38, 0.42, { duck: 0.35 });
  H("goutte", e.tic + 0.55, 0.26);
  // ---------------------------------------------------------------- 8 Elle crie ; il baisse le col ; plus rien
  H("sursaut", q.pourquoi - 0.02, 0.24); H("coeur", q.pourquoi + 0.3, 0.26);
  H("renifle", q.taille - 0.12, 0.14, { duree: 0.4 });
  H("col", e.baisse - 0.05, 0.36, { duck: 0.35 });
  H("laine-molle", e.lache - 0.02, 0.32, { duck: 0.35 });
  H("goutte", q.leve - 0.12, 0.24);
  H("montee", e.souffle - 0.12 - DUREES.montee, 0.2, { duck: 0.35 });
  // ---------------------------------------------------------------- 9 L'effet : la laine s'allume (après 0,8 s de silence)
  H("allume", e.leve - 0.02, 0.4, { duck: 0.25 });
  H("etire", e.leve + 0.02, 0.2); H("secoue", e.leve + 0.1, 0.2);
  H("fils", e.haut - 0.35, 0.18, { duck: 0.4 });
  H("genoux", e.genoux + 0.72, 0.34);
  H("coeur", q.autour + 0.95, 0.22);
  H("tourbillon", e.passe - 0.35, 0.26, { duck: 0.35 });
  H("referme", e.serre - 0.62, 0.34, { duck: 0.35 });
  H("fils", q.tour - 0.05, 0.16);
  H("pile", e.pile - 0.01, 0.36, { duck: 0.35 });
  // ---------------------------------------------------------------- 10 Elle comprend ; le vrai papa
  H("berce", q.comprend + 0.05, 0.2);
  H("sursaut", e.yeux - 0.05, 0.16); H("coeur", e.yeux + 0.15, 0.32); H("renifle", e.larme + 0.02, 0.18);
  H("souvenir", e.fondu - 0.42, 0.32, { duck: 0.4 });
  H("etreinte", e.fondu + 0.25, 0.3); H("coeur", e.fondu + 1.0, 0.24);
  H("whoosh", e.retour - 0.3, 0.16); H("berce", e.retour + 0.02, 0.18, { duree: 0.7 });
  // ---------------------------------------------------------------- 11-12 L'appel ; huit heures
  H("appel", q.visio - 0.02, 0.22); H("coque", q.visio + 1.1, 0.08); H("laine", q.visio + 1.75, 0.16); H("renifle", e.parle1 + 0.1, 0.14);
  H("whoosh", q.huit - 0.1, 0.12);
  H("clapet", e.huit - 0.05, 0.42, { duck: 0.35 }); H("sonnerie", e.huit + 0.04, 0.28);
  H("etire", e.ouvreBras - 0.02, 0.3); H("secoue", e.ouvreBras + 0.3, 0.16);
  pas(COURSE(d), e.court, e.contact - 0.05, 0.5).forEach((x) => H("parquet", x, 0.3));
  H("parquet", e.court + 0.04, 0.26);
  H("etreinte", e.contact - 0.02, 0.42, { duck: 0.35 });
  H("referme", e.ferme - 0.64, 0.3); H("coeur", e.ferme + 0.15, 0.2);
  H("berce", e.ferme + 0.35, 0.26);
  // ---------------------------------------------------------------- 13 La suite : il fait signe, la tartine saute
  H("whoosh", q.abonne - 0.12, 0.16); H("laine", e.abonne + 0.1, 0.24); H("pose", e.abonne + 0.4, 0.22);
  H("roulette", e.demain - 0.1, 0.1); H("pose", e.demain + 0.02, 0.18);
  H("carillon", q.question - 0.05, 0.22, { duree: 2.6 });
  H("laine", e.signe + 0.02, 0.28); H("laine", e.signe + 0.48, 0.22); H("laine", e.signe + 0.92, 0.2);
  H("toast", e.toast - 0.02, 0.42, { duck: 0.35 });
  H("goutte", e.fin + 0.75, 0.16);
  return valides(c.sons);
}
