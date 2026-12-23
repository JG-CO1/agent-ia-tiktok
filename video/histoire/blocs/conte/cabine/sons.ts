/**
 * « Cabine » — bande son. Musique de MARQUE (version mélancolique, ../marque), un seul appel, creux avant la révélation : de « derrière moi » jusqu'après
 * « pousse-toi ». Bruitages synthétisés (video/public/sfx/cabine/, src/audio/synth-cabine.ts), aucun mot : tous calés sur les gestes de histoire.ts.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { t, type Donnees } from "../atelier/temps";
import { courbeMarque, musiqueMarque } from "../marque";
import { chef, lire, valides, type Pt } from "../numbers";
import { DUREES } from "./durees";
import { E } from "./histoire";

const O = (n: string) => `sfx/cabine/${n}.wav`;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { boum: 0.48, flash: 0.36, nuee: 0.34, montee: 0.28, motif: 0.34, frisson: 0.26, coeur: 0.32, "piece-fente": 0.34, panneau: 0.34, gateau: 0.36, rail: 0.38, claque: 0.36, imprime: 0.3, charge: 0.14, annonce: 0.2, basket: 0.2 };

/** Courbe lissée (fondus de 0,3 s) à partir d'intervalles [a, b, gain], échantillonnée tous les 0,05 s. */
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (x: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (x - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - x) / 0.3))));
  const pts: Pt[] = [];
  for (let x = 0; x <= fin + 0.05; x += 0.05) pts.push([Math.round(x * 100) / 100, Math.round(g(x) * 1000) / 1000]);
  return pts;
}

export function sonsCabine(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d as never), fin = m.duree, e = E(d), q = e.c;
  const H = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const plein = DUREES[n] ?? 1, dur = Math.min(o.duree ?? plein, fin - t0);
    if (dur < 0.06) return;
    c.hit(O(n), t0, Math.min(vol, PLAFOND[n] ?? 0.4), { duck: o.duck ?? 0.5, duree: dur, fade: dur < plein - 0.02 ? 0.08 : 0 });
  };
  const eclat = (x: number, vol: number, ch = true) => { if (ch) H("charge", x - 0.62, vol * 0.4, { duree: 0.6 }); H("flash", x - 0.01, vol, { duck: 0.42 }); };
  const marche = (a: number, b: number, pas: number, vol: number) => { for (let x = a, k = 0; x < b; x += pas, k++) H(`pas-${1 + (k % 3)}`, x, vol); };

  // ---------------------------------------------------------------- Musique
  musiqueMarque(c, "melancolique", courbeMarque(fin, [[q("rideau") - 0.1, e.fesse + 0.3]]), { duck: 0.5 });

  // ---------------------------------------------------------------- Ambiances (boucles)
  const boucle = (n: string, gain: number, duck: number, pts: Pt[]) => c.piste(O(n), gain, duck, (x) => lire(pts, x), { periode: DUREES[n] - 0.02 });
  boucle("neon", 0.5, 0.45, fenetres([[0, q("enzo"), 0.3], [q("fesse"), q("syllabes"), 0.3], [q("retourne"), q("pousse"), 0.4], [q("pousse"), e.boum - 0.1, 0.24], [q("cache"), q("train"), 0.2], [q("tabouret"), q("dehors"), 0.24], [q("quatre"), q("question"), 0.24]], fin));
  boucle("gare", 0.5, 0.45, fenetres([[0, q("enzo"), 0.1], [q("enzo"), q("bornes"), 0.34], [q("anniv"), q("fesse"), 0.36], [q("fesse"), q("retourne"), 0.1], [q("fou"), q("cache"), 0.28], [q("tabouret"), q("dehors"), 0.12], [q("dehors"), q("quatre"), 0.36], [q("quatre"), q("question"), 0.12], [q("question"), fin, 0.32]], fin));
  boucle("wagon", 0.5, 0.45, fenetres([[q("train"), q("tabouret"), 0.5]], fin));
  boucle("neige-tele", 0.5, 0.45, fenetres([[q("tele"), q("anniv"), 0.07]], fin));
  boucle("pluie", 0.5, 0.45, fenetres([[e.boum + 0.6, q("cache"), 0.3], [q("tabouret"), q("dehors"), 0.12], [q("dehors"), q("quatre"), 0.26], [q("question"), fin, 0.12]], fin));

  // ---------------------------------------------------------------- 1 Deux sur la photo
  H("imprime", 0, 0.3, { duck: 0.45 }); H("tabouret-2", 0.35, 0.16); H("papier-1", 0.86, 0.26); H("sursaut", 0, 0.24); H("tissu", 0.02, 0.2); H("tabouret-1", 0.62, 0.12);
  H("whoosh", q("deux") - 0.14, 0.2); H("frisson", q("deux") + 0.55, 0.24, { duree: 1.9 }); H("papier-2", q("deux") + 0.42, 0.14); H("etoile", t(d, 0, 9) + 0.04, 0.12);
  // ---------------------------------------------------------------- 2 J'te jure
  H("papier-2", q("jure") - 0.02, 0.24); H("feuille", e.montre, 0.28); H("tabouret-1", e.montre + 0.2, 0.12); H("whoosh", e.approche - 0.1, 0.18); H("etoile", t(d, 1, 9) + 0.05, 0.14);
  H("basket", q("enzo") + 0.15, 0.18); H("tissu", q("enzo") + 0.3, 0.16); H("whoosh", q("enzo") + 0.35, 0.12); H("motif-court", t(d, 1, 12) - 0.05, 0.24); H("annonce", q("enzo") + 0.75, 0.12);
  // ---------------------------------------------------------------- 3 Huit cents bornes, la maison en deux
  H("whoosh", q("bornes") - 0.1, 0.14); H("inspire", q("bornes") + 0.45, 0.14); H("lache", t(d, 2, 3), 0.12); H("whoosh", e.panneau - 0.22, 0.2); H("panneau", e.panneau + 0.14, 0.34, { duck: 0.42 }); H("soupir", t(d, 2, 7) + 0.05, 0.14);
  H("tissu", q("separes") + 0.1, 0.16); H("gateau", e.fend - 0.02, 0.36, { duck: 0.4 }); H("miettes", e.fend + 0.35, 0.24);
  H("remorque", q("canape") + 0.15, 0.28); H("lache", e.lache, 0.3); H("main", e.lache - 0.03, 0.2); H("coeur", e.lache + 0.3, 0.2);
  H("whoosh", q("tele") - 0.1, 0.12); H("remorque", e.tele - 0.05, 0.22, { duree: 1.5 }); H("soupir", e.loin + 0.25, 0.16);
  // ---------------------------------------------------------------- 4 Notre anniv', avant
  marche(q("anniv") + 0.08, q("avant") - 0.1, 0.46, 0.24); H("valise", q("anniv") + 0.6, 0.12); H("etoile", t(d, 3, 4), 0.14); H("soupir", t(d, 3, 4) + 0.45, 0.12);
  H("whoosh", q("avant") - 0.16, 0.18); for (const x of e.doux) eclat(x, 0.24, false); H("rideau", q("avant") + 0.5, 0.16); H("rideau", q("avant") + 1.6, 0.14); H("basket", q("avant") + 1.0, 0.14); H("basket", q("avant") + 2.1, 0.12);
  H("tabouret-1", q("fesse") + 0.02, 0.3); H("tissu", q("fesse") + 0.12, 0.24); H("tabouret-2", q("fesse") + 0.65, 0.2);
  H("main", q("chacun") + 0.05, 0.2); H("tissu", e.rire - 0.2, 0.2); eclat(e.rire + 0.25, 0.3); H("motif-court", e.rire + 0.3, 0.14, { duree: 1.0 });
  // ---------------------------------------------------------------- 5 Deux euros. Flash. Il a bougé
  H("tissu", q("euros") + 0.02, 0.16); H("piece-fente", e.piece + 0.05, 0.34, { duck: 0.4 }); H("bouton", e.piece + 0.72, 0.28); H("declic", e.flash1 - 0.12, 0.16);
  H("fremit", e.flash1 - 0.36, 0.14); eclat(e.flash1, 0.36); H("imprime", e.flash1 + 0.32, 0.18, { duree: 0.9 }); H("papier-1", e.prend + 0.05, 0.26); H("tabouret-2", e.prend + 0.3, 0.12); H("inspire", e.bouge - 0.75, 0.16); H("feuille", e.bouge - 0.18, 0.28);
  H("sursaut", e.bouge, 0.3); H("coeur", e.bouge + 0.15, 0.26);
  H("whoosh", q("coucou") - 0.12, 0.2); H("frisson", q("coucou") + 0.1, 0.24, { duree: 1.5 }); H("claque", t(d, 4, 14) - 0.03, 0.2);
  // ---------------------------------------------------------------- 6 La dernière pièce
  H("tissu", q("piece") + 0.05, 0.16); H("piece-main", t(d, 5, 2) - 0.08, 0.26); H("piece-main", e.derniere + 0.1, 0.2); H("main", e.serre + 0.1, 0.24); H("coeur", e.serre + 0.2, 0.24);
  H("piece-fente", q("flashs") - 0.62, 0.2, { duree: 0.6 });
  e.quatre.forEach((x, k) => { H("fremit", x - 0.28, 0.13); eclat(x, 0.36, k === 0); H(k % 2 ? "tabouret-2" : "sursaut", x + 0.2, 0.16); });
  // ---------------------------------------------------------------- 7 Une feuille : RE TOUR NE TOI
  H("imprime", e.sortB, 0.3, { duck: 0.45 }); H("papier-2", e.attrape + 0.02, 0.28); H("feuille", e.attrape + 0.45, 0.18); H("feutre", t(d, 6, 9) - 0.1, 0.18); H("coeur", t(d, 6, 10) - 0.1, 0.22);
  e.syl.forEach((x, k) => { H("claque", x - 0.01, 0.3 + 0.02 * k, { duck: 0.4 }); H("feutre", x + 0.1, 0.12, { duree: 0.24 }); H("coeur", x + 0.2, 0.18 + 0.03 * k, { duree: 0.55 }); });
  // ---------------------------------------------------------------- 8 Le rideau, les chaussures
  H("papier-1", q("retourne") + 0.05, 0.2); H("inspire", e.ose, 0.22); H("fremit", e.ose + 0.35, 0.16); H("coeur", e.ose + 0.4, 0.26);
  H("tabouret-1", e.tourne + 0.08, 0.28); H("coeur", q("rideau") + 0.85, 0.28); H("fremit", t(d, 8, 4) - 0.05, 0.2); H("coeur", q("rideau") + 1.6, 0.28);
  H("rideau", q("sous") + 0.05, 0.16); H("coeur", e.sous + 0.35, 0.28); H("frisson", e.chaussures - 0.35, 0.24, { duree: 1.6 }); H("basket", e.chaussures + 0.55, 0.2); H("coeur", e.chaussures + 0.7, 0.24); H("coeur", e.miennes + 0.85, 0.22); H("fremit", q("pousse") - 0.45, 0.2); H("basket", e.miennes + 0.4, 0.14); H("motif-court", e.miennes + 0.35, 0.16);
  // ---------------------------------------------------------------- 9 Pousse-toi. Le silence, puis le câlin
  H("rail", e.ouvre - 0.03, 0.38, { duck: 0.35 }); H("sursaut", e.ouvre + 0.18, 0.2);
  H("tabouret-1", e.fesse + 0.03, 0.26); H("tissu", e.fesse + 0.1, 0.24); H("tabouret-2", e.fesse + 0.55, 0.14);
  H("etreinte", e.calin + 0.05, 0.36); H("montee", e.boum - 0.9 - 0.12, 0.28, { duck: 0.5 });
  // ---------------------------------------------------------------- 10 Tout s'emballe
  H("boum", e.boum - 0.01, 0.48, { duck: 0.45 }); H("nuee", e.boum + 0.12, 0.34, { duree: Math.max(1, q("cache") - e.boum - 0.1) });
  e.rafale.forEach((x, k) => { if (x < q("cache") - 0.05) H("flash", x, k % 2 ? 0.1 : 0.17, { duree: 0.32 }); });
  H("whoosh", q("fou") - 0.12, 0.24); H("rideau", q("fou") + 0.05, 0.22); H("nuee", q("fou") + 0.1, 0.24, { duree: Math.max(0.6, q("cache") - q("fou")) }); H("motif", t(d, 10, 5) - 0.2, 0.26, { duck: 0.42 });
  H("rideau", e.cacheFlash - 0.32, 0.26); eclat(e.cacheFlash, 0.28, false); H("tissu", e.cacheFlash + 0.5, 0.18);
  H("whoosh", q("train") - 0.12, 0.16); H("feutre", q("train") + 0.3, 0.26); H("feuille", q("train") + 1.15, 0.2);
  H("tabouret-1", q("tabouret") + 0.05, 0.24); H("tissu", q("tabouret") + 0.3, 0.18); H("etreinte", t(d, 10, 18) - 0.05, 0.22); H("froufrou", q("tabouret") + 0.7, 0.16); H("froufrou", q("tabouret") + 1.25, 0.12);
  // ---------------------------------------------------------------- 11 Dehors, papa. Et maman.
  H("rail", e.leve, 0.24); H("froufrou", q("dehors") + 0.7, 0.18); H("valise", e.papa - 0.7, 0.2, { duree: 0.9 }); H("coeur", e.papa + 0.1, 0.2); H("whoosh", e.maman - 0.3, 0.12); H("valise", e.maman - 0.55, 0.16, { duree: 0.8 }); H("motif-court", e.maman + 0.05, 0.2);
  marche(q("memeGare") + 0.1, q("memeGare") + 0.6, 0.42, 0.14); H("froufrou", q("memeGare") + 0.45, 0.18); H("tissu", e.endroit + 0.05, 0.16); H("froufrou", e.endroit + 0.3, 0.14); H("soupir", e.endroit + 0.35, 0.16); H("tissu", e.endroit + 0.75, 0.14);
  // ---------------------------------------------------------------- 12 On était quatre
  H("piece-fente", t(d, 12, 0) - 0.05, 0.28, { duck: 0.42 }); H("tabouret-1", q("quatre") + 0.25, 0.22); H("tissu", q("quatre") + 0.4, 0.2); H("tabouret-2", q("quatre") + 0.75, 0.16);
  eclat(e.flash4, 0.34); H("imprime", e.sort4 - 0.25, 0.28, { duck: 0.45 }); H("papier-2", e.sort4 + 0.85, 0.22); H("whoosh", e.quatre4 - 0.4, 0.14); H("motif", e.quatre4 - 0.02, 0.32, { duck: 0.42 });
  // ---------------------------------------------------------------- 13 Et toi ?
  H("tissu", q("question") + 0.15, 0.12); H("tabouret-2", q("question") + 0.5, 0.1); H("coeur", t(d, 13, 7), 0.18); H("motif-court", t(d, 13, 10) - 0.05, 0.22, { duck: 0.42 }); H("soupir", t(d, 13, 10) + 0.5, 0.1);
  return valides(c.sons);
}
