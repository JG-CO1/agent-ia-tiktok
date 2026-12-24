/**
 * « L'ascenseur des âges » — bande son. Musique de MARQUE (version mélancolique, ../marque), un seul appel ; elle se retire juste avant « Moi, quand j'serai grand ».
 * Bruitages synthétisés (video/public/sfx/ascenseur/, src/audio/synth-ascenseur.ts), aucun mot : tous calés sur les gestes de histoire.ts.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { t, type Donnees } from "../atelier/temps";
import { courbeMarque, musiqueMarque } from "../marque";
import { chef, lire, valides, type Pt } from "../numbers";
import { DUREES } from "./durees";
import { E, GAGS, tempsGag } from "./histoire";

const O = (n: string) => `sfx/ascenseur/${n}.wav`;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { ding: 0.5, "ding-doux": 0.34, pleurs: 0.3, portes: 0.34, "porte-clac": 0.36, magie: 0.36, cascade: 0.32, vide: 0.32, "rire-long": 0.42, "rire-petit": 0.32, "rire-maya": 0.28, voisins: 0.24, vibre: 0.32, bebe: 0.28, tada: 0.3, glisse: 0.34, "oreiller-1": 0.42, "oreiller-2": 0.42, lettre: 0.38, motif: 0.3, "motif-court": 0.24, coeur: 0.3, lasso: 0.32, plante: 0.34 };
/** Courbe lissée (fondus de 0,3 s) à partir d'intervalles [a, b, gain], échantillonnée tous les 0,05 s. */
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (x: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (x - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - x) / 0.3))));
  const pts: Pt[] = []; for (let x = 0; x <= fin + 0.05; x += 0.05) pts.push([Math.round(x * 100) / 100, Math.round(g(x) * 1000) / 1000]); return pts;
}
export function sonsAscenseur(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d as never), fin = m.duree, e = E(d), q = e.c;
  const H = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0; if (t0 >= fin - 0.1) return;
    const plein = DUREES[n] ?? 1, dur = Math.min(o.duree ?? plein, fin - t0); if (dur < 0.06) return;
    c.hit(O(n), t0, Math.min(vol, PLAFOND[n] ?? 0.4), { duck: o.duck ?? 0.5, duree: dur, fade: dur < plein - 0.02 ? 0.08 : 0 });
  };
  const suite = (n: string, a: number, b: number, pas: number, vol: number) => { for (let x = a, k = 0; x < b; x += pas, k++) H(`${n}-${1 + (k % 3)}`, x, vol); };
  // ---------------------------------------------------------------- Musique : elle se retire avant « Moi, quand j'serai grand », jusqu'à la poignée de main
  musiqueMarque(c, "melancolique", courbeMarque(fin, [[q("s9p1") - 0.35, e.serre + 0.1]]), { duck: 0.5 });
  // ---------------------------------------------------------------- Ambiances (boucles)
  const boucle = (n: string, gain: number, duck: number, pts: Pt[]) => c.piste(O(n), gain, duck, (x) => lire(pts, x), { periode: DUREES[n] - 0.02 });
  boucle("cabine", 0.5, 0.45, fenetres([[0, q("s1p2"), 0.4], [q("s2p3"), q("s2p4"), 0.3], [q("s4p1"), e.ding, 0.36], [q("s10p2"), q("s10p3"), 0.38], [q("s12p1"), fin, 0.22]], fin));
  boucle("couloir", 0.5, 0.45, fenetres([[q("s1p2"), q("s2p3"), 0.32], [q("s2p4"), q("s4p1"), 0.3], [q("s5p2"), q("s9p1") - 0.3, 0.32], [q("s11p1"), fin, 0.28]], fin));
  boucle("nuit", 0.5, 0.45, fenetres([[q("s9p1") - 0.1, q("s10p1"), 0.16], [q("s10p1"), q("s10p2"), 0.42], [q("s10p2"), q("s11p1"), 0.2]], fin));
  // ---------------------------------------------------------------- 1 Il pleure dans l'ascenseur
  H("ding", 0, 0.5, { duck: 0.38 }); H("whoosh", 0.02, 0.2); H("pleurs", 0.12, 0.28); H("manche", 0.42, 0.2); H("renifle", 1.02, 0.24); H("tapis-1", 0.3, 0.16); H("tapis-2", 0.72, 0.14); H("coeur", 1.4, 0.2);
  H("portes", e.ouvre - 0.02, 0.32); H("oh", e.ouvre + 0.42, 0.24); suite("tapis", e.ouvre + 0.5, e.ouvre + 1.35, 0.28, 0.2); H("pleurs", t(d, 0, 8) + 0.1, 0.2);
  // ---------------------------------------------------------------- 2 J'te l'jure ; il y a dix minutes
  H("manche", e.jure - 0.35, 0.2); H("tissu", e.jure, 0.16); H("inspire", q("s2p1") + 0.05, 0.16);
  H("whoosh", q("s2p2") - 0.12, 0.26); H("tissu", q("s2p2") + 0.7, 0.14); H("note", q("s2p2") + 1.1, 0.16); H("tissu", q("s2p2") + 1.6, 0.14);
  H("tissu", e.costume, 0.22); H("manche", e.cravate - 0.04, 0.24); H("epi", e.cravate + 0.3, 0.12); H("vibre", e.tel, 0.24); H("note", e.tel + 0.25, 0.14);
  H("whoosh", e.leve - 0.12, 0.18); H("note", e.leve + 0.5, 0.12); H("soupir", e.baisse + 0.2, 0.22); H("tissu", e.baisse, 0.14);
  // ---------------------------------------------------------------- 3 Les boutons, c'est pas des étages
  H("whoosh", q("s3p1") - 0.1, 0.22); H("monte", q("s3p1") + 0.02, 0.32); H("lampe-1", q("s3p1") + 0.35, 0.16); H("lampe-2", q("s3p1") + 0.6, 0.16); H("lampe-3", q("s3p1") + 0.85, 0.16);
  H("tapis-1", q("s3p2") + 0.08, 0.18); H("tapis-2", q("s3p2") + 0.3, 0.18); H("lettre", e.lettres + 0.58, 0.36, { duck: 0.42 }); H("lettre", e.lettres + 0.78, 0.26); H("inspire", e.lettres + 0.1, 0.16);
  GAGS.forEach((p, i) => { const b = q(p); H("canne", b + 0.1, i === 0 ? 0.2 : 0.1); H("porte-clac", b + tempsGag.ferme, 0.34, { duck: 0.42 }); H("aiguille", b + tempsGag.ferme + 0.04, 0.26); H("ding-doux", b + tempsGag.ouvre - 0.02, 0.3, { duck: 0.42 }); H("portes", b + tempsGag.ouvre, 0.16); H("lentille", b + tempsGag.ouvre + 0.04, 0.2); });
  H("bebe", q("s3p3") + 0.92, 0.28); H("canne", q("s3p4") + 0.9, 0.24); H("tissu", q("s3p4") + 0.2, 0.16); H("oh", q("s3p5") + 0.95, 0.18);
  // ---------------------------------------------------------------- 4 Il a appuyé sur dix ; DING
  H("whoosh", q("s4p1") - 0.1, 0.16); H("note", q("s4p1") + 0.35, 0.16); H("vibre", t(d, 3, 5), 0.18); H("note", t(d, 3, 5) + 0.45, 0.12); H("tissu", q("s4p2") + 0.3, 0.14); H("soupir", q("s4p1") + 1.2, 0.12);
  H("manche", e.glisse - 0.04, 0.22); H("bouton", e.glisse + 0.22, 0.12); H("bouton", e.glisse + 0.36, 0.14); H("bouton", e.appuie - 0.02, 0.4, { duck: 0.42 });
  H("ding", e.ding - 0.02, 0.5, { duck: 0.36 }); H("magie", e.ding + 0.02, 0.36, { duck: 0.45 }); H("cascade", e.ding + 0.08, 0.3); [0.16, 0.52, 0.86, 1.18].forEach((x, i) => H(`marche-${i + 1}`, e.ding + x, 0.28)); H("vide", e.ding + 0.5, 0.3); H("epi", e.ding + 1.42, 0.3); H("tissu", e.ding + 1.55, 0.2);
  // ---------------------------------------------------------------- 5 Un petit qui flotte dans le costume de mon père ; T'es qui, toi ?
  H("portes", e.petit, 0.32); H("oh", e.petit + 0.5, 0.26); H("manche", e.manche, 0.22); H("manche", e.manche + 0.75, 0.2); H("tissu", e.ouvre2 + 0.6, 0.14); H("renifle", e.qui - 0.12, 0.28); H("coeur", e.qui + 0.55, 0.22);
  // ---------------------------------------------------------------- 6 J'suis la voisine
  H("whoosh", q("s6p1") - 0.1, 0.12); H("inspire", q("s6p1") + 0.6, 0.18); H("tissu", q("s6p1") + 1.0, 0.14); H("tapis-1", q("s6p2") + 0.1, 0.14); H("coeur", e.ment, 0.18); H("manche", e.voisine + 0.1, 0.2); H("rire-maya", e.voisine + 0.55, 0.14);
  H("tapis-2", e.jouer - 0.2, 0.16); H("epi", e.jouer + 0.2, 0.2); H("tissu", e.personne - 0.3, 0.14); H("soupir", e.personne + 0.35, 0.2); H("manche", e.epaules - 0.02, 0.26); H("tissu", e.epaules + 0.3, 0.2); H("tapis-3", q("s6p4") + 0.7, 0.14);
  // ---------------------------------------------------------------- 7 On a TOUT fait
  H("whoosh", q("s7p1") - 0.08, 0.2); suite("tapis", q("s7p1") + 0.05, q("s7p2") - 0.1, 0.2, 0.24); H("rire-petit", q("s7p1") + 0.35, 0.26); H("rire-maya", q("s7p1") + 0.7, 0.2);
  H("whoosh", q("s7p2") - 0.06, 0.18); H("oreiller-1", e.bataille - 0.02, 0.42, { duck: 0.42 }); H("plumes", e.bataille + 0.08, 0.28); H("oreiller-2", e.bataille + 0.42, 0.36); H("rire-petit", e.bataille + 0.2, 0.24); H("rire-maya", e.bataille + 0.5, 0.18);
  H("glisse", q("s7p3") + 0.02, 0.34); H("rire-petit", q("s7p3") + 0.45, 0.28); H("oh", q("s7p3") + 0.15, 0.16);
  H("carton-1", q("s7p4") + 0.02, 0.32); H("carton-2", q("s7p4") + 0.24, 0.28); H("carton-1", q("s7p4") + 0.46, 0.24); H("tada", q("s7p4") + 0.62, 0.3); H("rire-maya", q("s7p4") + 0.7, 0.2);
  H("lasso", q("s7p5") + 0.02, 0.32); H("whoosh", e.lache - 0.02, 0.26); H("plante", e.lache + 0.4, 0.34, { duck: 0.42 }); H("rire-petit", e.lache + 0.35, 0.28); H("rire-maya", e.lache + 0.55, 0.22);
  // ---------------------------------------------------------------- 8 Le rire
  H("rire-petit", e.rit + 0.08, 0.28); H("rire-long", e.fort - 0.05, 0.42, { duck: 0.4 }); for (let i = 0; i < 5; i++) H(`lampe-${1 + (i % 3)}`, e.rit + 0.35 + i * 0.32, 0.26); H("voisins", e.rit + 1.0, 0.22);
  suite("tapis", q("s8p2") + 0.02, e.ecoute - 0.1, 0.22, 0.2); H("rire-petit", e.ecoute + 0.35, 0.2); H("coeur", e.ecoute + 0.3, 0.24); H("motif-court", e.ecoute + 0.75, 0.2);
  // ---------------------------------------------------------------- 9 Promis… Aïe
  H("torche", q("s9p1") - 0.02, 0.28); H("tissu", q("s9p1") + 0.7, 0.14); H("tissu", t(d, 8, 5) + 0.3, 0.14); H("manche", t(d, 8, 7), 0.12); H("inspire", e.crache - 0.3, 0.18); H("crache", e.crache - 0.02, 0.3); H("tissu", e.tend - 0.12, 0.16);
  H("coeur", e.aie + 0.28, 0.3); H("poignee", e.serre - 0.02, 0.32); H("soupir", e.serre + 0.5, 0.14);
  // ---------------------------------------------------------------- 10 Il était tard
  H("descend", q("s10p1") - 0.05, 0.28); H("lampe-2", q("s10p1") + 0.5, 0.12); H("lampe-1", q("s10p1") + 0.9, 0.12); H("baille", e.baille, 0.24); H("tissu", e.baille + 0.6, 0.12); H("manche", e.appuie42 - 0.4, 0.14); H("bouton", e.appuie42 - 0.02, 0.36, { duck: 0.42 }); H("lentille", e.appuie42 + 0.08, 0.16);
  H("tissu", q("s10p3") + 0.1, 0.12); H("portes", e.ferme, 0.28); H("porte-clac", e.ferme + 0.8, 0.26); H("coeur", e.ferme + 1.0, 0.26); H("monte", e.ferme + 0.95, 0.2, { duree: 0.9 });
  // ---------------------------------------------------------------- 11 Il revient
  H("ding-doux", e.revient - 0.02, 0.32, { duck: 0.42 }); H("portes", e.revient + 0.08, 0.3); H("tapis-1", e.revient + 0.45, 0.2); H("tapis-2", e.revient + 0.75, 0.2); H("tapis-3", e.revient + 1.05, 0.18); H("epi", e.joue - 0.35, 0.2); H("motif-court", e.joue + 0.45, 0.2);
  H("vibre", e.sonne - 0.05, 0.32, { duck: 0.42 }); H("note", e.sonne + 0.1, 0.18); H("tissu", e.sonne + 0.1, 0.12); H("vibre", e.regarde - 0.25, 0.26); H("vibre", e.regarde + 0.62, 0.2, { duree: 0.6 }); H("coeur", e.regarde + 0.3, 0.26);
  H("manche", e.range - 0.05, 0.24); H("tissu", e.accroupi - 0.1, 0.18); H("tapis-2", e.accroupi + 0.25, 0.18); H("soupir", e.accroupi + 0.3, 0.12); H("inspire", e.dis + 0.55, 0.18); H("motif", e.dis + 0.9, 0.26);
  // ---------------------------------------------------------------- 12 Et toi ?
  H("whoosh", q("s12p1") - 0.1, 0.14); H("cascade", e.toi + 0.42, 0.28); H("tissu", e.toi + 0.25, 0.14); H("lampe-3", e.quel, 0.2); H("ding-doux", e.quel + 0.75, 0.24); H("tapis-1", e.toi + 0.6, 0.12);
  return valides(c.sons);
}
