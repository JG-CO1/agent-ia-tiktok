/**
 * « Planétarium » — bande son. Musique de MARQUE (version mélancolique, ../marque), un seul appel, creux du noir jusqu'à la vague de téléphones.
 * Bruitages synthétisés (video/public/sfx/planetarium/, src/audio/synth-planetarium.ts), aucun mot : tous calés sur les gestes de histoire.ts.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { t, type Donnees } from "../atelier/temps";
import { courbeMarque, musiqueMarque } from "../marque";
import { chef, lire, valides, type Pt } from "../numbers";
import { DUREES } from "./durees";
import { E } from "./histoire";

const O = (n: string) => `sfx/planetarium/${n}.wav`;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { clac: 0.48, vague: 0.46, chute: 0.34, "foule-oh": 0.34, montee: 0.28, onde: 0.3, tzz: 0.28, ciel: 0.32, motif: 0.32, jadis: 0.28, frisson: 0.24, coeur: 0.32, meurt: 0.34, pop: 0.38, petite: 0.3, tremble: 0.2 };

/** Courbe lissée (fondus de 0,3 s) à partir d'intervalles [a, b, gain], échantillonnée tous les 0,05 s. */
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (x: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (x - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - x) / 0.3))));
  const pts: Pt[] = [];
  for (let x = 0; x <= fin + 0.05; x += 0.05) pts.push([Math.round(x * 100) / 100, Math.round(g(x) * 1000) / 1000]);
  return pts;
}

export function sonsPlanetarium(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d as never), fin = m.duree, e = E(d), q = e.c;
  const H = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const plein = DUREES[n] ?? 1, dur = Math.min(o.duree ?? plein, fin - t0);
    if (dur < 0.06) return;
    c.hit(O(n), t0, Math.min(vol, PLAFOND[n] ?? 0.4), { duck: o.duck ?? 0.5, duree: dur, fade: dur < plein - 0.02 ? 0.08 : 0 });
  };
  const suite = (n: string, a: number, b: number, pas: number, vol: number) => { for (let x = a, k = 0; x < b; x += pas, k++) H(`${n}-${1 + (k % 3)}`, x, vol); };

  // ---------------------------------------------------------------- Musique
  musiqueMarque(c, "melancolique", courbeMarque(fin, [[e.clac - 0.05, q("jamais") - 0.2], [e.meurt - 0.1, e.vague + 0.3]]), { duck: 0.5 });

  // ---------------------------------------------------------------- Ambiances (boucles)
  const boucle = (n: string, gain: number, duck: number, pts: Pt[]) => c.piste(O(n), gain, duck, (x) => lire(pts, x), { periode: DUREES[n] - 0.02 });
  boucle("salle", 0.5, 0.45, fenetres([[0, q("samedi"), 0.3], [q("samedi"), e.clac - 0.12, 0.16], [q("jamais"), q("papi"), 0.24], [q("lendemain"), q("question"), 0.28], [q("question"), fin, 0.18]], fin));
  boucle("foule", 0.5, 0.45, fenetres([[q("samedi"), q("enHaut"), 0.42], [q("enHaut"), e.clac - 0.05, 0.3], [e.clac + 0.9, q("entendue") - 0.2, 0.1], [e.autre1, e.vague - 0.15, 0.08], [q("regarde"), q("lendemain"), 0.12]], fin));
  boucle("nuit", 0.5, 0.45, fenetres([[e.clac + 0.3, q("jamais"), 0.4], [q("noir"), e.toujours, 0.34], [q("morte"), e.vague - 0.25, 0.34]], fin));
  boucle("lueurs", 0.5, 0.45, fenetres([[e.autre1, e.vague - 0.25, 0.1], [e.vague + 0.8, q("lendemain"), 0.36], [e.allume2 + 0.4, q("question"), 0.12], [q("question"), fin, 0.24]], fin));

  // ---------------------------------------------------------------- 1 Elle dévisse une étoile
  H("visse-1", 0, 0.34, { duck: 0.4 }); H("grince", 0.12, 0.14); H("gant", 0.34, 0.18); H("visse-2", 0.62, 0.3); H("visse-3", 1.12, 0.32); H("visse-3", 1.42, 0.28);
  H("pop", e.pop - 0.01, 0.38, { duck: 0.38 }); H("whoosh", e.pop - 0.12, 0.14); H("tissu", e.pop + 0.35, 0.16);
  // ---------------------------------------------------------------- 2 J'te jure : elle grimpe, elle tourne, et hop
  H("whoosh", q("recule") - 0.1, 0.16); suite("barreau", q("recule") + 0.12, q("tourne") - 0.1, 0.42, 0.26); H("grince", q("recule") + 0.7, 0.18); H("tissu", q("recule") + 0.3, 0.12);
  H("clic-culot", e.neuve - 0.16, 0.2); H("visse-1", e.neuve - 0.02, 0.24, { duree: 0.55 }); H("ding", e.hop, 0.3, { duck: 0.42 }); H("gant", e.hop + 0.22, 0.14); H("motif-court", e.hop + 0.35, 0.16);
  H("whoosh", q("trois") - 0.12, 0.16); H("siege", q("trois") + 0.35, 0.16); H("onde", e.onde, 0.3, { duck: 0.42 });
  H("tzz", e.tzz, 0.28, { duck: 0.42 }); H("roule", q("grille") + 0.35, 0.2); H("clip", e.clip, 0.3); suite("barreau", t(d, 1, 27) + 0.05, q("age") - 0.05, 0.36, 0.24);
  // ---------------------------------------------------------------- 3 Soixante-dix-neuf ans
  H("whoosh", q("age") - 0.1, 0.14); H("tissu", q("age") + 0.25, 0.16); H("outils", q("age") + 0.5, 0.2); H("grince", t(d, 2, 3) + 0.1, 0.16); H("tissu", q("sandwich") + 0.02, 0.14); H("croque", e.croque, 0.32); H("soupir", e.croque + 0.45, 0.12);
  // ---------------------------------------------------------------- 4 Les toucher toutes. Sauf une
  suite("pas", q("toucher") + 0.1, e.touche[0] - 0.1, 0.34, 0.22); H("planche", q("toucher") + 0.2, 0.14); e.touche.forEach((x, k) => H(`ding-${k + 1}`, x, 0.28, { duck: 0.42 })); H("planche", e.touche[1] + 0.2, 0.14); H("pas-2", e.touche[1] - 0.12, 0.16);
  H("whoosh", e.doigt - 0.12, 0.16); H("petite", t(d, 3, 11) - 0.05, 0.28); H("planche", e.doigt + 0.6, 0.14); H("tissu", t(d, 3, 13), 0.14);
  H("main", e.arrete - 0.02, 0.3); H("planche", e.arrete + 0.1, 0.18); H("inspire", e.arrete + 0.12, 0.16); H("tissu", e.arrete + 0.5, 0.12);
  // ---------------------------------------------------------------- 5 Le secret, puis samedi : la salle pleine
  H("outils", q("photo") + 0.12, 0.18); H("caisse", e.ferme, 0.32); H("soupir", e.ferme + 0.1, 0.12); H("coeur", e.ferme + 0.32, 0.2);
  for (const [x, v] of [[0.1, 0.24], [0.62, 0.18], [1.25, 0.2], [1.9, 0.16]]) H("siege", q("samedi") + x, v); H("coucou", q("samedi") + 0.4, 0.16);
  H("whoosh", q("enHaut") - 0.12, 0.2); H("barreau-2", q("enHaut") + 0.2, 0.22); H("grince", q("enHaut") + 0.5, 0.22); H("visse-2", t(d, 4, 14), 0.18); H("tissu", t(d, 4, 16), 0.12);
  // ---------------------------------------------------------------- 6 Clac. Plus d'ciel, plus rien
  H("clac", e.clac - 0.01, 0.48, { duck: 0.35 }); H("chute", e.clac + 0.05, 0.34, { duck: 0.42 }); H("foule-oh", e.clac + 0.22, 0.34); H("frisson", t(d, 5, 2) + 0.2, 0.2, { duree: 1.6 });
  H("gant", q("plusCiel") + 0.05, 0.22); H("tremble", q("plusCiel") + 0.25, 0.18); H("coeur", t(d, 5, 5) - 0.05, 0.24); H("grince", t(d, 5, 6), 0.16);
  // ---------------------------------------------------------------- 7 Elle respirait super fort
  H("souffle-3", t(d, 6, 2) + 0.1, 0.12); H("souffle-2", q("entendue") + 1.55, 0.2, { duree: 1.2 }); H("tissu", q("entendue") + 0.4, 0.12); H("pas-1", q("entendue") + 0.9, 0.12);
  H("souffle-1", q("respire") + 0.02, 0.36, { duck: 0.42 }); H("souffle-2", q("respire") + 0.92, 0.36, { duck: 0.42 }); H("tremble", e.tremble, 0.2); H("souffle-3", q("respire") + 1.62, 0.32, { duck: 0.42 }); H("coeur", q("respire") + 0.6, 0.24); H("coeur", q("respire") + 1.45, 0.24);
  H("grince", q("mayaOu") + 0.35, 0.14); H("coeur", e.appel2 - 0.55, 0.26); H("souffle-3", e.appel2 - 0.95, 0.22); H("coeur", e.appel2 + 0.45, 0.24);
  // ---------------------------------------------------------------- 8 La étoile d'habitude : la pile, l'étiquette, papi
  H("whoosh", q("jamais") - 0.12, 0.14); H("petite", t(d, 7, 2) - 0.05, 0.28); H("tissu", t(d, 7, 4), 0.12); H("fil", e.fil, 0.28); H("etiquette", e.etiquette, 0.26); H("clic-culot", e.etiquette + 0.42, 0.14);
  H("jadis", q("papi") - 0.05, 0.28); H("visse-3", e.visse - 0.1, 0.24); H("visse-3", e.visse + 0.32, 0.2); H("ding-1", e.eclaire, 0.28, { duck: 0.42 }); H("inspire", e.eclaire + 0.1, 0.14);
  H("frisson", q("noir") + 0.05, 0.24, { duree: 1.9 }); H("tremble", t(d, 7, 23) - 0.1, 0.16); H("coeur", t(d, 7, 25) - 0.1, 0.24); H("tissu", e.toujours + 0.12, 0.16); H("coeur", e.toujours + 0.35, 0.18);
  H("whoosh", q("morte") - 0.1, 0.12); H("tissu", q("morte") + 0.35, 0.12); H("meurt", e.meurt - 0.62, 0.34, { duck: 0.4 }); H("coeur", e.meurt + 0.55, 0.3);
  // ---------------------------------------------------------------- 9 Un téléphone, un point
  H("tissu", t(d, 8, 1), 0.18); H("ecran", e.ecran, 0.34, { duck: 0.4 }); H("whoosh", e.leve, 0.18); H("tissu", e.leve + 0.1, 0.14); H("tel-1", q("point") + 0.05, 0.16); H("souffle-3", q("point") + 0.3, 0.12);
  H("siege", t(d, 9, 3), 0.14); H("tissu", e.sien - 0.35, 0.14); H("tel-1", e.sien, 0.32, { duck: 0.42 }); H("whoosh", e.sien + 0.12, 0.12); H("tel-2", e.autre1, 0.32, { duck: 0.42 }); H("tel-3", e.autre2, 0.34, { duck: 0.42 }); H("siege", e.autre1 + 0.15, 0.12);
  // la montée, un souffle de silence, puis la vague
  H("montee", e.vague - 1.22, 0.24, { duck: 0.5 });
  H("vague", e.vague - 0.01, 0.46, { duck: 0.42 }); H("whoosh", e.vague, 0.2); H("tel-2", e.vague + 0.5, 0.16); H("tel-1", e.vague + 0.8, 0.14);
  // ---------------------------------------------------------------- 10 Elle a r'gardé en bas
  H("souffle-1", q("regarde") + 0.15, 0.2); H("tissu", e.baisse, 0.14); H("coeur", e.baisse + 0.4, 0.18); H("ciel", q("enBas") - 0.05, 0.32, { duck: 0.42 }); H("whoosh", q("enBas") - 0.1, 0.12); H("grince", q("enBas") + 0.9, 0.12);
  H("inspire", q("tousLa") - 0.05, 0.16); H("gant", e.lache, 0.2); H("tissu", e.lache + 0.1, 0.14); H("motif", t(d, 10, 13) - 0.1, 0.24, { duck: 0.42 }); H("coucou", e.coucou, 0.26); H("soupir", t(d, 10, 14) + 0.55, 0.14);
  // ---------------------------------------------------------------- 11 Le lendemain : la pile neuve, la deuxième
  H("caisse", q("lendemain") + 0.02, 0.24); H("outils", q("lendemain") + 0.35, 0.16); H("tissu", t(d, 11, 3) - 0.1, 0.14); H("pile", e.pile, 0.34, { duck: 0.42 }); H("ding-1", e.pile + 0.42, 0.24);
  suite("barreau", q("deuxieme") + 0.02, q("deuxieme") + 0.3, 0.2, 0.14); H("visse-3", e.visse2, 0.28); H("visse-3", e.visse2 + 0.34, 0.24); H("ding-3", e.allume2, 0.32, { duck: 0.4 }); H("planche", e.allume2 + 0.35, 0.12); H("motif-court", e.cote + 0.1, 0.2, { duck: 0.42 });
  // ---------------------------------------------------------------- 12 Et toi ?
  H("siege", q("question") + 0.05, 0.18); H("tissu", e.tourneTete + 0.1, 0.14); H("petite", t(d, 12, 6) - 0.05, 0.24); H("soupir", t(d, 12, 8) + 0.35, 0.12); H("tissu", t(d, 12, 8) + 0.7, 0.1); H("petite", fin - 1.5, 0.14);
  return valides(c.sons);
}
