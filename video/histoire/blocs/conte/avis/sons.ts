/**
 * La famille qui met des notes à tout (humour-avis) — bande son. Musique de MARQUE (version rapide, ../marque), un seul appel, baissée sous la voix. Elle se coupe NET quand la cuisine
 * s'éteint (« Et là… cinq étoiles »), laisse toute la place au ciel, et revient avec la console.
 * Bruitages synthétisés (video/public/sfx/avis/, src/audio/synth-avis.ts), aucun mot, calés sur les événements de histoire.ts.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { t, type Donnees } from "../atelier/temps";
import { chef, lire, valides, type Pt } from "../numbers";
import { courbeMarque, musiqueMarque } from "../marque";
import { E } from "./histoire";
import DUREES from "./durees.json";

const O = (n: string) => `sfx/avis/${n}.wav`;
const duree = (n: string) => (DUREES as Record<string, number>)[n] ?? 1;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { chute: 0.46, ressort: 0.44, rideau: 0.42, atchoum: 0.44, cri: 0.3, ciel: 0.36, envol: 0.36, caisse: 0.36, reveil: 0.24, envoi: 0.24, coupure: 0.42, ecran: 0.24 };

/** Courbe lissée (fondus de 0,3 s) à partir d'intervalles [a, b, gain]. */
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (x: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (x - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - x) / 0.3)))), pts: Pt[] = [];
  for (let x = 0; x <= fin + 0.05; x += 0.05) pts.push([Math.round(x * 100) / 100, Math.round(g(x) * 1000) / 1000]);
  return pts;
}

export function sonsAvis(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d as never), fin = d.fin, e = E(d), q = e.c;
  const J = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(n), fin - t0);
    if (dur < 0.06) return;
    c.hit(O(n), t0, Math.min(vol, PLAFOND[n] ?? 0.4), { duck: o.duck ?? 0.5, duree: dur, fade: dur < duree(n) - 0.02 ? 0.08 : 0 });
  };

  // ---------------------------------------------------------------- Musique : coupée net au noir, reprise avec la console ; en retrait pendant le silence des téléphones
  const retour = e.effetFin - 0.05, base = courbeMarque(fin, [[e.prevenus - 0.1, q("s9p1") - 0.1], [q("s11p1"), q("s12p1") - 0.2], [e.question, fin - 1.2]]);
  const porte = (x: number) => (x > e.noir - 0.03 && x < retour ? 0 : x >= retour ? Math.min(1, 0.35 + (x - retour) / 0.8) : 1);
  musiqueMarque(c, "rapide", (x) => (x < 1 ? Math.max(0.6, base(x)) : base(x)) * porte(x), { duck: 0.6, chute: e.frites - 0.05 });

  // ---------------------------------------------------------------- Ambiances (boucles)
  const boucle = (n: string, gain: number, pts: Pt[]) => c.piste(O(n), gain, 0.45, (x) => lire(pts, x), { periode: duree(n) - 0.02 });
  boucle("cuisine", 0.5, fenetres([[0, q("s2p1"), 0.32], [q("s4p1"), q("s5p1"), 0.32], [q("s8p1"), e.noir - 0.1, 0.34], [q("s12p1"), fin + 1, 0.36]], fin));
  boucle("salon", 0.5, fenetres([[q("s2p1"), q("s3p1"), 0.3], [q("s5p1"), q("s6p4"), 0.32]], fin));
  boucle("rue", 0.5, fenetres([[q("s3p1"), q("s4p1"), 0.52], [q("s6p4"), e.minuterie, 0.3]], fin));
  boucle("espace", 0.55, fenetres([[e.minuterie, q("s8p1"), 0.4], [e.noir + 0.2, e.effetFin, 0.5]], fin));
  boucle("soir", 0.5, fenetres([[q("s10p2"), q("s11p1"), 0.42]], fin));
  boucle("pouces", 0.55, fenetres([[q("s11p1"), q("s12p1"), 0.62]], fin));

  // ---------------------------------------------------------------- 1 Deux étoiles
  J("chute", 0, 0.46, { duck: 0.75 }); J("ressort", e.accroche - 0.01, 0.42, { duck: 0.6 }); e.clacs.forEach((x, k) => J(`claque-${k + 1}`, x, 0.4, { duck: 0.6 }));
  J("appui", e.appuie - 0.02, 0.4); J("envoi", e.appuie + 0.14, 0.22); J("bandeau", e.publie - 0.04, 0.38); J("tiede", e.publie + 0.18, 0.2);
  // ---------------------------------------------------------------- 2 Non conforme
  J("photo", q("s2p1") + 0.01, 0.38); J("recul", e.recule - 0.08, 0.34); J("chiffons", e.recule + 0.55, 0.3); J("pull", e.pull, 0.38, { duck: 0.4 });
  // ---------------------------------------------------------------- 3 Dans ma ville
  J("clochette", q("s3p1") + 0.05, 0.26); [0.35, 0.8, 1.25, 1.7, 2.15].forEach((x, k) => J(`pas-${1 + (k % 3)}`, q("s3p1") + x, 0.2)); J("note", q("s3p1") + 1.2, 0.18); J("note", q("s3p2") + 0.1, 0.24); J("rideau", e.rideau, 0.42, { duck: 0.4 }); J("descend", e.rideau + 0.62, 0.24);
  // ---------------------------------------------------------------- 4 Tiède
  J("bulle", q("s4p1") + 0.01, 0.34); J("goutte", e.trempe - 0.04, 0.36); J("goutte", e.sort + 0.05, 0.22); J("tiede", e.tiede + 0.05, 0.36); J("descend", e.tiede + 0.45, 0.24); J("plouf", q("s4p2") + 0.72, 0.38, { duck: 0.4 });
  // ---------------------------------------------------------------- 5 Le chien
  J("ecran", q("s5p1") + 0.02, 0.2); J("soupir", e.soupir + 0.05, 0.4, { duck: 0.35 }); J("oreilles", e.secoue + 0.02, 0.36, { duck: 0.4 }); J("claque-3", e.secoue + 0.3, 0.3); J("museau", e.coupe, 0.38, { duck: 0.4 });
  J("reveil", e.court, 0.24); J("course", e.court + 0.02, 0.32); J("croquettes", e.court + 0.92, 0.36); J("bandeau", q("s5p3") + 0.02, 0.24); J("feutre", q("s5p3") + 0.4, 0.26); J("feutre", q("s5p3") + 1.35, 0.2); J("ecran", e.video + 0.05, 0.24); J("oreilles", e.video + 0.75, 0.22);
  // ---------------------------------------------------------------- 6 J'ai tout donné
  [0.04, 0.36, 0.68, 1.0, 1.32, 1.64].forEach((x, k) => J(`pas-${1 + (k % 3)}`, q("s6p1") + x, 0.32)); J("assiettes", q("s6p2") - 0.02, 0.34); J("brille", q("s6p2") + 0.35, 0.3); J("monte", q("s6p2") + 0.5, 0.26); J("joue", q("s6p3") - 0.02, 0.38); J("monte", q("s6p3") + 0.5, 0.26);
  J("porte", q("s6p4") - 0.02, 0.36); J("escargot", q("s6p4") + 0.45, 0.28); J("monte", e.porte + 0.05, 0.26);
  // ---------------------------------------------------------------- 7 Dix-huit minutes
  J("minuterie", e.minuterie - 0.36, 0.42, { duck: 0.35 }); J("grillon", e.minuterie + 0.2, 0.24); J("demitour", e.demitour + 0.05, 0.38, { duck: 0.35 });
  // ---------------------------------------------------------------- 8 Deux virgule neuf
  for (let k = 0; k < 3; k++) J("note", q("s8p1") + 0.08 + (k * (e.neuf + 0.1 - q("s8p1"))) / 3, 0.3); J("roulement", e.atchoum - duree("roulement") - 0.05, 0.34, { duck: 0.55 }); J("laine", q("s8p2") + 0.1, 0.26); J("atchoum", e.atchoum - 0.02, 0.44, { duck: 0.4 }); J("claque-1", e.atchoum + 0.14, 0.3); J("claque-2", e.atchoum + 0.27, 0.28); J("descend", e.atchoum + 0.5, 0.26); J("serviette", q("s8p4") + 0.05, 0.3); J("plouf", q("s8p4") + 0.7, 0.18);
  // ---------------------------------------------------------------- 9 Pas un grille-pain
  J("cri", e.crie + 0.02, 0.3); J("ressort", e.crie + 0.5, 0.18); J("tricotage", e.non - 0.35, 0.3, { duck: 0.35 }); J("tricotage", e.non + 0.65, 0.24); J("ejecte", e.ejecte - 0.02, 0.44, { duck: 0.35 }); J("scintille", e.ejecte + 0.12, 0.34, { duck: 0.4 });
  // ---------------------------------------------------------------- 10 Cinq étoiles
  J("coupure", e.noir - 0.02, 0.42, { duck: 0.6 }); for (let k = 0; k < 5; k++) J(`etoile-${k + 1}`, e.allume + k * e.pas, 0.36, { duck: 0.55 }); J("envol", e.murs - 0.16, 0.36, { duck: 0.5 }); J("ciel", e.murs + 0.1, 0.36, { duck: 0.55, duree: Math.max(1, e.effetFin - e.murs + 0.1) }); J("filante", e.spectacle, 0.26);
  J("boutons", q("s10p2") + 0.02, 0.3); J("gagne", q("s10p2") + 0.4, 0.3); J("boutons", q("s10p3") + 0.02, 0.22); J("oups", q("s10p3") + 0.95, 0.18);
  // ---------------------------------------------------------------- 11 Les téléphones
  J("montee", q("s11p1") - 0.02, 0.12); J("appui", q("s11p1") + 0.55, 0.26); J("appui", e.mere - 0.25, 0.3); J("etoilefile", e.mere - 0.5, 0.3, { duck: 0.35 }); J("monte", e.mere + 0.08, 0.32); J("appui", e.pere - 0.3, 0.3); J("etoilefile", e.pere - 0.5, 0.3, { duck: 0.35 }); J("monte", e.pere + 0.08, 0.32); J("truffe", e.chien - 0.02, 0.42, { duck: 0.25 }); J("bandeau", e.chien + 0.1, 0.24);
  // ---------------------------------------------------------------- 12 Sponsorisé
  J("coeur", q("s12p1") + 0.06, 0.32); J("frite", q("s12p1") + 0.9, 0.24); J("caisse", e.sponso + 0.14, 0.36, { duck: 0.4 }); J("bandeau", e.sponso + 0.16, 0.24); J("oups", e.parQui - 0.02, 0.32); J("glisse", e.frites, 0.38, { duck: 0.35 }); J("bandeau", e.frites + 0.42, 0.26); J("frite", e.frites + 0.95, 0.3);
  // ---------------------------------------------------------------- 13 Et toi ?
  J("question", e.question + 0.05, 0.24); J("grogne", e.colere - 0.3, 0.34, { duck: 0.35 }); J("claque-2", e.colere + 0.1, 0.28); J("ejecte", e.colere + 0.33, 0.42, { duck: 0.35 }); J("bandeau", e.colere + 0.5, 0.24);
  return valides(c.sons);
}
