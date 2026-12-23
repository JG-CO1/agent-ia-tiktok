/**
 * « Le petit-déj du métro » (metro) — bande son. Musique de MARQUE (mélancolique), un seul appel : elle retient son souffle quand l'or revient dans la
 * vitre (« sauf que là… »), quand tout redevient noir (« plus rien »), et juste avant que la station se réveille. Bruitages synthétisés
 * (video/public/sfx/metro/, src/audio/synth-metro.ts, durées : durees.json), aucun mot, calés sur les événements de histoire.ts.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { courbeMarque, musiqueMarque } from "../marque";
import { chef, lire, valides, type Pt } from "../numbers";
import { E, t, vitesse, type Donnees } from "./histoire";
import DUREES from "./durees.json";

const O = (n: string) => `sfx/metro/${n}.wav`;
const duree = (n: string) => (DUREES as Record<string, number>)[n] ?? 1;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { passage: 0.42, pfiou: 0.4, crissement: 0.24, montee: 0.3, reveil: 0.5, hourra: 0.4, sante: 0.4, klaxon: 0.24, chaleur: 0.32, noir: 0.4, clac: 0.44, portes: 0.4, "haut-parleur": 0.34, "motif-fin": 0.4 };
/** Courbe lissée (fondus de 0,3 s) à partir d'intervalles [a, b, gain]. */
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (x: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (x - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - x) / 0.3)))), pts: Pt[] = [];
  for (let x = 0; x <= fin + 0.05; x += 0.05) pts.push([Math.round(x * 100) / 100, Math.round(g(x) * 1000) / 1000]);
  return pts;
}

export function sonsMetro(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d as never), fin = d.fin, e = E(d), q = e.c;
  const J = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(n), fin - t0);
    if (dur < 0.06) return;
    c.hit(O(n), t0, Math.min(vol, PLAFOND[n] ?? 0.38), { duck: o.duck ?? 0.5, duree: dur, fade: dur < duree(n) - 0.02 ? 0.1 : 0 });
  };

  // ---------------------------------------------------------------- Musique : trois souffles retenus
  musiqueMarque(c, "melancolique", courbeMarque(fin, [[e.lueur - 0.3, q.lampe - 0.05], [e.noir - 0.3, q.mercredi - 0.1], [e.reveil - 0.75, e.reveil + 0.02], [q.bols + 0.1, q.question - 0.35]]), { duck: 0.5 });

  // ---------------------------------------------------------------- Ambiances (boucles)
  const boucle = (n: string, gain: number, pts: Pt[]) => c.piste(O(n), gain, 0.45, (x) => lire(pts, x), { periode: duree(n) - 0.02 });
  const freine = (x: number) => (x > q.mercredi && x < e.stop ? vitesse(d, x) / 13 : 1);
  const roule = fenetres([[q.rame, q.fermee, 0.34], [q.noire, q.lampe, 0.32], [q.lampe, q.pere, 0.12], [q.pere, q.duo, 0.28], [q.duo, q.cafe, 0.32], [q.wagon, q.lundi, 0.24], [q.lundi, e.noir - 0.1, 0.2], [e.noir + 0.35, q.mercredi, 0.24], [q.mercredi, e.stop, 0.42], [q.cabine, q.bols, 0.26]], fin);
  boucle("roule", 0.5, roule.map(([x, v]) => [x, Math.round(v * freine(x) * 1000) / 1000] as Pt));
  boucle("file", 0.5, fenetres([[0, e.file + 0.1, 0.16], [q.pere, q.matins, 0.2], [q.front, q.mercredi, 0.2], [q.mercredi, q.roue, 0.3], [q.rails, e.jour + 0.2, 0.3]], fin));
  boucle("gare", 0.5, fenetres([[e.file + 0.6, q.nuit, 0.4], [q.nuit, q.leve, 0.3], [q.fermee, q.noire, 0.42], [q.cafe, q.wagon, 0.24], [e.noir, q.front, 0.3], [e.stop + 0.1, e.reveil, 0.46]], fin));
  boucle("maison", 0.5, fenetres([[q.leve, q.rame, 0.34], [q.bols, q.question, 0.3]], fin));
  boucle("fete", 0.5, fenetres([[e.reveil + 0.9, q.cabine, 0.4], [q.question, fin, 0.42]], fin));

  // ---------------------------------------------------------------- 1 Deux bols se touchent à travers la vitre
  J("passage", 0, 0.32, { duree: 1.0 }); J("poignees", 0, 0.16); J("tinte", e.tinte - 0.01, 0.42, { duck: 0.65 }); J("tissu", 0.75, 0.1); J("poignees", 1.0, 0.1);
  J("pfiou", e.file - 0.12, 0.38, { duck: 0.55 }); J("coeur-bas", e.seul + 0.1, 0.2); J("pose", q.nuit - 0.42, 0.22);
  // ---------------------------------------------------------------- 2 La nuit, la maison
  e.cle.forEach((x, k) => J(`cle-${1 + k}`, x - 0.36, 0.24 + 0.02 * k)); J("etincelle", e.cle[1] + 0.1, 0.24); J("etincelle", e.cle[2] + 0.06, 0.14);
  J("drap", e.debout - 0.15, 0.24); J("tissu", e.debout + 0.55, 0.14); J("whoosh", e.soir - 0.45, 0.13);
  J("porte-1", e.soir - 0.42, 0.24); J("pas-1", e.soir + 0.1, 0.16); J("pas-2", e.soir + 0.42, 0.16); J("coeur-bas", e.dort + 0.25, 0.16); J("drap", e.dort + 0.05, 0.1);
  J("whoosh", q.croise - 0.18, 0.12); J("pas-1", q.croise + 0.35, 0.15); J("pas-2", q.croise + 0.7, 0.15); J("pas-1", q.croise + 1.05, 0.15); J("pas-2", q.croise + 1.4, 0.14);
  J("porte-1", e.clac - 1.2, 0.2); J("porte-2", e.clac - 1.05, 0.2); J("clac", e.clac - 0.01, 0.42, { duck: 0.65 });
  // ---------------------------------------------------------------- 3 Le mot
  J("papier", q.mot + 0.2, 0.16); J("tissu", q.mot + 0.6, 0.1); J("papier", e.aimant - 0.6, 0.18); J("whoosh", e.aimant - 0.62, 0.12); J("aimant", e.aimant - 0.01, 0.42, { duck: 0.65 });
  J("clic", q.lit + 0.1, 0.3); J("coeur", e.arret + 0.15, 0.24); J("whoosh", e.visage - 0.1, 0.12); J("tissu", e.visage + 0.4, 0.12); J("coeur", e.visage + 0.6, 0.18);
  // ---------------------------------------------------------------- 4 La station qui n'existe pas
  J("pschitt", q.rame - 0.1, 0.16, { duree: 0.8 }); J("poignees", q.rame + 0.25, 0.18); J("secousse", q.rame + 0.95, 0.18);
  J("coeur-bas", q.fermee + 0.35, 0.18); J("horloge", t(d, 3, 11) + 0.1, 0.08, { duree: 0.5 }); J("passage", q.fermee + 1.65, 0.4, { duck: 0.5 }); J("papier", q.fermee + 2.75, 0.12); J("papier", q.fermee + 3.05, 0.1);
  J("coeur-bas", q.noire + 0.55, 0.22); J("lueur", e.lueur - 0.1, 0.36, { duck: 0.6 }); J("coeur", e.voit + 0.1, 0.3); J("coeur", e.voit + 0.85, 0.26, { duree: 0.4 });
  // ---------------------------------------------------------------- 5 Une lampe. Une table. Et mon père. Santé.
  J("image-1", q.lampe - 0.01, 0.38, { duck: 0.62, duree: 1.4 }); J("image-2", e.table, 0.38, { duck: 0.62, duree: 1.6 }); J("image-3", q.pere - 0.01, 0.4, { duck: 0.62 });
  J("tissu", e.leve - 0.02, 0.16); J("sante", e.sante - 0.02, 0.4, { duck: 0.65 }); J("pfiou", e.pfiou - 0.2, 0.4, { duck: 0.55 }); J("noir", e.fini - 0.05, 0.24); J("coeur", e.fini + 0.3, 0.24);
  // ---------------------------------------------------------------- 6 Tous les matins
  J("passage", q.matins - 0.1, 0.22, { duree: 1.7 }); J("motif", q.matins + 0.2, 0.28); J("tinte", q.duo - 0.42, 0.24);
  J("gorgee", q.duo + 0.55, 0.26); J("gorgee", q.cafe + 0.4, 0.26); J("pose", q.nappe - 0.2, 0.2);
  J("nappe", e.nappe - 0.05, 0.36, { duck: 0.6 }); J("livre", e.posee + 0.02, 0.26); J("tissu", e.posee + 0.2, 0.1); J("plop", e.moust + 0.04, 0.32); J("whoosh", e.moust - 0.12, 0.1); J("gorgee", q.moustache + 0.1, 0.2); J("plop", e.moust + 0.5, 0.18);
  J("passage", q.wagon - 0.05, 0.18, { duree: 1.6 }); [0, 0.13, 0.26, 0.38].forEach((x, k) => J(`gobelet-${1 + (k % 3)}`, e.tous + x, 0.16)); J("hourra", e.hourra - 0.02, 0.4, { duck: 0.62 }); J("poignees", e.hourra + 0.3, 0.16); J("secousse", e.hourra + 0.05, 0.14);
  // ---------------------------------------------------------------- 7 Plus rien
  J("coeur-bas", q.lundi + 0.4, 0.2); J("noir", e.noir - 0.03, 0.4, { duck: 0.62 }); [0.12, 0.34, 0.5, 0.72, 0.95].forEach((x, k) => J(`gobelet-${1 + (k % 3)}`, e.baisse + 0.28 + x, 0.24 - 0.02 * k));
  J("front", e.front + 0.3, 0.32); J("tissu", e.front, 0.1); J("coeur-bas", t(d, 7, 14) + 0.2, 0.22); J("coeur-bas", t(d, 7, 16) + 0.45, 0.18);
  // ---------------------------------------------------------------- 8 Il freine
  J("secousse", e.secoue - 0.03, 0.36, { duck: 0.55 }); J("poignees", e.secoue + 0.05, 0.3); J("tissu", e.secoue + 0.15, 0.14);
  J("crissement", q.roue - 0.25, 0.24, { duck: 0.42, duree: Math.max(0.8, e.stop - q.roue + 0.55) }); J("etincelle", q.roue + 0.04, 0.26); J("etincelle", q.roue + 0.4, 0.2);
  J("arret", e.stop - 0.03, 0.36, { duck: 0.55 }); J("poignees", e.stop + 0.1, 0.22); J("pschitt", e.stop + 0.35, 0.24); J("portes", e.ouvre - 0.03, 0.4, { duck: 0.6 }); J("coeur-bas", e.ouvre + 0.95, 0.24);
  // ---------------------------------------------------------------- 9 La voix, et la station se réveille
  J("haut-parleur", q.voix - 0.5, 0.32); J("coeur", e.reconnait + 0.12, 0.32); J("coeur", e.reconnait + 0.86, 0.26, { duree: 0.4 });
  J("montee", e.reveil - 1.25 - 0.14, 0.3, { duck: 0.55 }); // coupée net, un souffle de silence, puis tout s'allume
  J("reveil", e.reveil - 0.01, 0.5, { duck: 0.62 }); for (let k = 0; k < 8; k++) J(`neon-${1 + (k % 4)}`, e.reveil + 0.03 + 0.19 * k, 0.26 - 0.014 * k, { duree: 1.0 });
  J("horloge", e.reveil + 0.55, 0.22); J("enseigne", e.reveil + 0.7, 0.24); J("eclats", e.reveil + 1.0, 0.2); [0.55, 0.82, 1.06, 1.3].forEach((x, k) => J("tissu", e.reveil + x, 0.09 + 0.01 * k));
  // ---------------------------------------------------------------- 10 C'était lui !
  J("porte-cabine", e.porteC, 0.34); J("motif", q.lui + 0.28, 0.32); for (let k = 0, x = e.court; x < e.saute - 0.06; k++, x += 0.17) J(`pas-q-${1 + (k % 2)}`, x, 0.24);
  J("saut", e.saute - 0.04, 0.3); J("chaleur", e.saute + 0.12, 0.32); J("hourra", e.saute + 0.3, 0.24); J("tissu", e.saute + 0.6, 0.12); J("coeur", e.saute + 1.2, 0.2);
  J("manette", q.cabine + 0.3, 0.28); J("roule", q.cabine, 0.12, { duree: 1.6 }); J("klaxon", q.cabine + 1.05, 0.22); J("passage", q.rails - 0.15, 0.2, { duree: 1.8 }); J("jour", e.jour - 0.25, 0.36, { duck: 0.55 }); J("tissu", e.jour + 0.1, 0.12);
  // ---------------------------------------------------------------- 11 Le soir : presque rien
  J("pose", q.bols + 0.08, 0.32); J("pose", q.bols + 0.42, 0.24); J("coeur-bas", e.la + 0.05, 0.24); J("motif-fin", e.la + 0.2, 0.24, { duck: 0.45 });
  // ---------------------------------------------------------------- 12 Et toi ?
  J("tinte", q.question + 0.15, 0.2); J("chaise", q.question + 0.55, 0.22); J("tissu", e.tend, 0.14); J("pose", e.tend + 0.55, 0.16); J("eclats", t(d, 12, 9), 0.14); J("motif-fin", t(d, 12, 10) - 0.3, 0.38, { duck: 0.42 }); J("coeur", t(d, 12, 10) + 0.55, 0.22);
  return valides(c.sons);
}
