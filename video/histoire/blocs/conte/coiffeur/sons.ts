/**
 * « Mon grand-père va chez le coiffeur tous les jours » (coiffeur-papi) — bande son. Musique de MARQUE (version mélancolique, ../marque), un seul appel, baissée sous la voix : elle se
 * coupe net quand Nour entre dans le salon, s'efface pour « depuis mardi… on était samedi », retient son souffle avant les histoires, puis s'ouvre en grand sur la scène.
 * Bruitages synthétisés (video/public/sfx/coiffeur/, src/audio/synth-coiffeur.ts), aucun mot ; chaque claquement de lames est calé sur `E(d).clics`, la même liste que le dessin.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { t, type Donnees } from "../atelier/temps";
import { chef, lire, valides, type Pt } from "../numbers";
import { courbeMarque, musiqueMarque } from "../marque";
import { E, EN, EP, J_CHAISE, J_ENTRE, J_FIER, J_RUE, pas } from "./histoire";
import DUREES from "./durees.json";

const O = (n: string) => `sfx/coiffeur/${n}.wav`;
const duree = (n: string) => (DUREES as Record<string, number>)[n] ?? 1;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { vlan: 0.6, scene: 0.46, envol: 0.4, montee: 0.3, clochette: 0.34, porte: 0.44, rires: 0.24, bravo: 0.3, oh: 0.24, mouche: 0.24, samedi: 0.4, fige: 0.34 };
const CLAC = 0.072; // dans le fichier, les lames se touchent 0,072 s après le début

function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (x: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (x - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - x) / 0.3)))), pts: Pt[] = [];
  for (let x = 0; x <= fin + 0.05; x += 0.05) pts.push([Math.round(x * 100) / 100, Math.round(g(x) * 1000) / 1000]);
  return pts;
}

export function sonsCoiffeur(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d as never), fin = d.fin, e = E(d), q = e.c;
  const J = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(n), fin - t0);
    if (dur < 0.06) return;
    c.hit(O(n), t0, Math.min(vol, PLAFOND[n] ?? 0.42), { duck: o.duck ?? 0.5, duree: dur, fade: dur < duree(n) - 0.02 ? 0.08 : 0 });
  };
  const effet = e.meches[0];

  // ---------------------------------------------------------------- Musique
  const base = courbeMarque(fin, [[e.porte, e.madame - 0.1], [e.feuille - 0.1, q("s8p1") + 0.1]]);
  const souffle = (x: number) => (x > effet - 0.3 && x < effet ? 0 : x >= effet && x < effet + 0.25 ? (x - effet) / 0.25 : 1), doux = (x: number) => (x > q("s7p1") && x < e.feuille ? 0.7 : x > e.scene && x < e.retour ? 1.35 : 1);
  musiqueMarque(c, "melancolique", (x) => (x < 1 ? Math.max(0.5, base(x)) : base(x)) * souffle(x) * doux(x), { duck: 0.5 });

  // ---------------------------------------------------------------- Ambiances (boucles) : la cuisine retient son souffle avant la première mèche
  const boucle = (n: string, gain: number, pts: Pt[]) => c.piste(O(n), gain, 0.45, (x) => (x >= effet - 0.25 && x < effet ? 0 : lire(pts, x)), { periode: duree(n) - 0.02 });
  boucle("salon", 0.5, fenetres([[-1, q("s2p2"), 0.34], [q("s4p2"), q("s5p1"), 0.26], [q("s5p2"), e.porte, 0.36], [e.madame + 0.6, q("s7p2"), 0.24], [q("s7p4"), q("s8p1"), 0.14]], fin));
  boucle("rue", 0.5, fenetres([[q("s2p3"), q("s3p3") + 0.5, 0.34], [q("s4p1"), q("s4p2"), 0.44], [q("s5p1"), q("s5p2"), 0.4], [q("s11p3"), q("s12p1"), 0.4]], fin));
  boucle("pluie", 0.5, fenetres([[q("s7p2"), q("s7p4"), 0.44]], fin));
  boucle("cuisine", 0.5, fenetres([[q("s2p2"), q("s2p3"), 0.26], [q("s8p1"), q("s10p4") + 0.4, 0.36], [e.retour, q("s11p3"), 0.32], [q("s12p1"), fin + 1, 0.34]], fin));

  // ---------------------------------------------------------------- Les ciseaux : un claquement par coup, exactement quand les lames se ferment
  J("vlan", 0, 0.6, { duck: 0.3 });
  e.clics.forEach((x, k) => { if (x > 0.2) J(`ciseaux-${1 + ((k * 3) % 4)}`, x - CLAC, x > q("s5p3") && x < q("s5p4") ? 0.42 : x > e.deborde ? 0.24 : x < q("s2p1") ? 0.32 : 0.28); });
  // ---------------------------------------------------------------- 1 Tous les jours. Zéro ch'veu.
  J("peigne", 0.34, 0.28); J("pompe", q("s1p2") - 0.05, 0.26); J("peigne", q("s1p2") + 0.42, 0.22); J("mouche", e.mouche - 0.7, 0.24); J("pose", e.mouche, 0.3); J("glisse", e.glisse, 0.36, { duck: 0.4 });
  // ---------------------------------------------------------------- 2 Zéro. Il s'fait beau.
  for (let k = 0; k < 4; k++) { const x = q("s2p1") + 0.05 + k * 0.425; if (x < q("s2p2") - 0.2) J(`balai-${1 + (k % 2)}`, x, 0.3); } J("etoile", q("s2p1") + 1.2, 0.2);
  J("noeud", e.noeud + 0.28, 0.32); J("main", e.coiffe, 0.32); J("main", e.coiffe + 0.42, 0.28); J("parfum", e.parfum1, 0.34); J("parfum", e.parfum2, 0.32); J("tourne", e.sort + 0.1, 0.34); J("talon", e.sort + 0.02, 0.38); J("grille", e.sort - 0.15, 0.14, { duree: 0.5 });
  // ---------------------------------------------------------------- 3 À l'école
  J("grille", q("s3p1") - 0.02, 0.22); J("rires", q("s3p1") + 0.1, 0.24); J("rires", t(d, 2, 5) + 0.2, 0.22); J("rires", q("s3p2") + 0.9, 0.14, { duree: 0.6 }); J("ciseaux-2", e.mime + 0.02, 0.26); J("ciseaux-3", e.mime + 0.36, 0.24); J("rires", e.mime + 0.5, 0.2, { duree: 0.8 });
  J("casque", e.casqueHaut + 0.2, 0.4, { duck: 0.4 }); J("soupir", e.casqueBas + 0.1, 0.24);
  // ---------------------------------------------------------------- 4 J'l'ai suivi
  pas(J_RUE(d), EP).filter((x) => x > q("s4p1") && x < q("s4p2")).forEach((x, k) => J(`pas-${1 + (k % 2)}`, x - 0.01, 0.28)); J("feuillage", q("s4p1") + 0.25, 0.22); J("arbre", e.stop + 0.02, 0.36); J("colle", e.colle + 0.12, 0.4); J("buee", e.colle + 0.35, 0.28);
  // ---------------------------------------------------------------- 5 Et là, frère… dans l'vide
  J("tourne", e.voit, 0.24); J("peigne", q("s5p2") + 0.3, 0.2); J("peigne", q("s5p2") + 1.0, 0.18); J("souffle", e.souffle + 0.05, 0.34); J("miroir", e.miroir + 0.08, 0.3); J("pompe", e.verifie - 0.1, 0.2); J("etoile", q("s5p6") + 0.25, 0.2);
  // ---------------------------------------------------------------- 6 Madame !
  J("porte", e.porte - 0.12, 0.44, { duck: 0.35 }); J("clochette", e.porte + 0.04, 0.34); pas(J_ENTRE(d), EN).filter((x) => x > e.porte && x < q("s6p2")).forEach((x, k) => J(`pas-${1 + (k % 2)}`, x - 0.01, 0.3)); J("fige", e.porte + 0.3, 0.34); J("clochette", e.porte + 0.95, 0.1, { duree: 0.8 }); J("pompe", e.madame + 0.25, 0.18); J("tourne", e.montre, 0.2);
  // ---------------------------------------------------------------- 7 Depuis mardi… samedi
  J("genou", q("s7p1") + 0.02, 0.32); J("goutte", q("s7p2") + 0.35, 0.24); J("chapeau", q("s7p2") + 0.7, 0.26); J("goutte", q("s7p2") + 1.35, 0.2); J("chapeau", e.hesite + 0.05, 0.26); J("goutte", q("s7p3") + 0.6, 0.2); J("chapeau", e.retire, 0.24); J("goutte", e.retire + 0.7, 0.2);
  for (let i = 0; i < 4; i++) J("feuille", e.feuille + i * 0.125, 0.36, { duck: 0.4 }); J("samedi", e.samedi + 0.04, 0.4, { duck: 0.35 });
  // ---------------------------------------------------------------- 8 Trois rues
  e.rues.forEach((x, i) => J(`rue-${i + 1}`, x - 0.02, 0.34)); J("grelot", q("s8p2") + 0.05, 0.22); J("bulle", e.ouvre + 0.08, 0.3); J("soupir", e.referme + 0.05, 0.28); J("casque", t(d, 7, 15) - 0.05, 0.22);
  // ---------------------------------------------------------------- 9 Une chaise, une serviette, les ciseaux
  pas(J_CHAISE(d), EN).filter((x) => x > q("s9p1") && x < e.pose).forEach((x, k) => J(`pas-${1 + (k % 2)}`, x - 0.01, 0.24)); J("chaise", e.pose - 0.01, 0.42); J("casque", e.table - 0.45, 0.2); J("clic", e.table - 0.01, 0.42, { duck: 0.35 }); J("serviette", e.serviette - 0.15, 0.36); J("sching", e.ciseaux - 0.2, 0.38); J("peigne", e.accent + 0.3, 0.2);
  // ---------------------------------------------------------------- 10 LES HISTOIRES
  J("soupir", e.oh - 0.05, 0.16); J("lampe", e.nuit + 0.1, 0.14); J("montee", effet - 0.28 - duree("montee"), 0.3, { duck: 0.35 }); e.meches.forEach((x, i) => J(`meche-${i + 1}`, x, 0.36 + 0.02 * i, { duck: 0.35 }));
  J("envol", e.deborde + 0.05, 0.4, { duck: 0.35 }); J("scene", e.scene - 0.02, 0.46, { duck: 0.3 }); J("talon", e.scene + 0.15, 0.3); J("tourne", e.saut - 0.6, 0.28); J("saut", e.saut - 0.02, 0.36); J("bravo", e.danseur - 0.25, 0.3, { duree: Math.max(0.3, e.retour - e.danseur + 0.25) }); J("retour", e.retour - 0.28, 0.36); J("reception", e.retour + 0.01, 0.36); J("meche-2", e.retour + 0.12, 0.14);
  // ---------------------------------------------------------------- 11 Tous les soirs
  e.soirs.forEach((x, i) => { J("lampe", x - 0.01, 0.36); if (i) J("chaise", x + 0.12, 0.3); }); J("chaise", q("s11p2") + 0.1, 0.24); J("mouche", e.mouche2 - 0.7, 0.2); J("pose", e.mouche2, 0.26); J("glisse", e.glisse2, 0.32);
  pas(J_FIER(d), EP).filter((x) => x > q("s11p3") && x < q("s12p1")).forEach((x, k) => J(`pas-${1 + (k % 2)}`, x - 0.01, 0.28)); J("oh", q("s11p3") + 0.35, 0.22); J("etoile", e.etoile, 0.36);
  // ---------------------------------------------------------------- 12 Et toi ?
  J("genou", q("s12p1") + 0.05, 0.18); J("serviette", e.tend - 0.1, 0.28); J("question", t(d, 11, 3) - 0.1, 0.24); J("ciseaux-1", fin - 1.05, 0.2); J("ciseaux-4", fin - 0.72, 0.2); J("peigne", fin - 0.5, 0.12);
  return valides(c.sons);
}
