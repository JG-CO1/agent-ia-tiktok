/**
 * « On y va » (humour-on-y-va) — bande son. Musique de MARQUE (version rapide, ../marque), un seul appel, baissée sous la voix. Elle joue jusqu'à la poignée, puis se tait NET :
 * il ne reste que le chœur, qui se coupe net à son tour sur « Ah ! ». Elle revient, plus basse, quand tout le monde s'est rassis.
 * Bruitages synthétisés (video/public/sfx/onyva/, src/audio/synth-onyva.ts), aucun mot, calés sur les événements de histoire.ts.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { t, type Donnees } from "../atelier/temps";
import { chef, lire, valides, type Pt } from "../numbers";
import { courbeMarque, musiqueMarque } from "../marque";
import { E, J_JOUE, J_TONTON, pas } from "./histoire";
import DUREES from "./durees.json";

const O = (n: string) => `sfx/onyva/${n}.wav`;
const duree = (n: string) => (DUREES as Record<string, number>)[n] ?? 1;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { thermo: 0.44, coupe: 0.5, choeur: 0.4, montee: 0.3, non: 0.4, surgit: 0.4, porte: 0.32, manivelle: 0.28, pchit: 0.26, moteur: 0.34, cles: 0.26, ding: 0.24, craie: 0.18 };

/** Courbe lissée (fondus de 0,3 s) à partir d'intervalles [a, b, gain]. */
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (x: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (x - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - x) / 0.3)))), pts: Pt[] = [];
  for (let x = 0; x <= fin + 0.05; x += 0.05) pts.push([Math.round(x * 100) / 100, Math.round(g(x) * 1000) / 1000]);
  return pts;
}

export function sonsOnyva(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d as never), fin = d.fin, e = E(d), q = e.c;
  const J = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(n), fin - t0);
    if (dur < 0.06) return;
    c.hit(O(n), t0, Math.min(vol, PLAFOND[n] ?? 0.4), { duck: o.duck ?? 0.5, duree: dur, fade: dur < duree(n) - 0.02 ? 0.08 : 0 });
  };

  // ---------------------------------------------------------------- Musique : coupée net sur la poignée
  const retour = e.non + 0.75, base = courbeMarque(fin, [[q("s4p1"), q("s4p2") + 0.4], [q("s8p1"), e.touche], [q("s13p1"), q("s14p1")]]);
  const porte = (x: number) => (x > e.touche - 0.03 && x < retour ? 0 : x >= retour && x < retour + 0.5 ? (x - retour) / 0.5 : 1);
  /** « Pardon ?! » : le regard caméra se joue presque dans le silence. */
  const regardS = (x: number) => (x > e.regard + 0.4 && x < e.question ? 0.35 : 1), entree = (x: number) => (x < 1 ? Math.max(0.6, base(x)) : base(x));
  musiqueMarque(c, "rapide", (x) => entree(x) * porte(x) * regardS(x), { duck: 0.5 });

  // ---------------------------------------------------------------- Ambiances (boucles) : elles se taisent aussi sur la poignée
  const boucle = (n: string, gain: number, pts: Pt[]) => c.piste(O(n), gain, 0.45, (x) => (x >= e.touche - 0.05 && x < e.eteint ? 0 : lire(pts, x)), { periode: duree(n) - 0.02 });
  boucle("invites", 0.5, fenetres([[-1, q("s3p1"), 0.4], [q("s3p2"), q("s4p1"), 0.36], [q("s7p4"), q("s8p1"), 0.4], [q("s12p1"), q("s12p2"), 0.3], [q("s12p3"), q("s13p1"), 0.3]], fin));
  boucle("couloir", 0.5, fenetres([[q("s4p1"), q("s7p4"), 0.5], [q("s8p1"), e.touche, 0.3], [e.eteint + 0.5, q("s9p1"), 0.42], [q("s11p1"), q("s12p1"), 0.46], [q("s12p2"), q("s12p3"), 0.46], [q("s13p1"), fin + 1, 0.4]], fin));
  boucle("allee", 0.5, fenetres([[q("s3p1"), q("s3p2"), 0.42], [q("s9p1"), q("s11p1"), 0.5]], fin));
  boucle("four", 0.5, fenetres([[-1, q("s3p1"), 0.36], [q("s9p1"), q("s11p1"), 0.24]], fin));

  // ---------------------------------------------------------------- 1 « On y va »
  J("thermo", 0, 0.44, { duck: 0.7 }); J("glisse", 0.12, 0.3); J("goutte", 0.62, 0.24); J("claque-1", q("s1p2") + 0.02, 0.24); J("goutte", q("s1p2") + 0.34, 0.2); J("horloge", q("s1p3") + 0.04, 0.34); J("goutte", q("s1p3") + 1.0, 0.2);
  // ---------------------------------------------------------------- 2 J'ai mon manteau
  J("tissu", e.montreM, 0.34); J("tissu", e.montreM + 0.4, 0.2); J("pompon", e.montreB + 0.02, 0.34); J("echarpe", e.echarpe, 0.32); J("pchit", e.cuis, 0.26); J("chamallow", e.cuis + 0.3, 0.2); J("tissu", q("s2p3") + 0.05, 0.24); J("claque-2", e.raconte + 0.1, 0.16); J("goutte", e.raconte + 0.5, 0.2);
  // ---------------------------------------------------------------- 3 Les trois « bon » : la même claque, exactement sur la coupe
  J("tape", q("s3p1") + 0.3, 0.2); J("tape", q("s3p1") + 0.75, 0.16); J("craie", e.trois, 0.18); J("tape", e.trois + 0.6, 0.2);
  J("claque-1", e.bon1, 0.42, { duck: 0.35 }); J("claque-2", e.bon2, 0.42, { duck: 0.35 }); J("fauteuil", e.bon2 + 0.12, 0.22); J("claque-3", e.bon3, 0.44, { duck: 0.35 }); J("regard", e.pire + 0.1, 0.24, { duree: 0.9 });
  // ---------------------------------------------------------------- 4 Le couloir
  J("zoom", q("s4p1") - 0.02, 0.34); J("leve", q("s4p2") + 0.05, 0.2); J("goutte", q("s4p2") + 0.9, 0.18); J("tissu", q("s4p2") + 1.35, 0.24);
  // ---------------------------------------------------------------- 5 L'ancien
  J("fauteuil", q("s5p1") + 0.1, 0.18); J("tasse", e.cafe, 0.32); J("toise", e.ce1, 0.34); J("barbe", e.barbe, 0.34); J("larme", e.barbe + 0.65, 0.2);
  // ---------------------------------------------------------------- 6 La ville couloir
  J("zoom", q("s6p1") - 0.02, 0.24, { duree: 0.9 }); J("craie", q("s6p1") + 0.35, 0.18); J("etal", q("s6p2") + 0.03, 0.32); J("tir", e.tir, 0.36); J("arret", e.but, 0.4, { duck: 0.4 }); J("croque", e.croque, 0.34); J("croque", e.croque + 0.55, 0.22); J("cles", e.clac, 0.26);
  // ---------------------------------------------------------------- 7 Deux secondes
  J("zip", q("s7p1") + 0.12, 0.3); J("tombe", e.tombe, 0.36); J("ouf", e.sol + 0.1, 0.26); J("surgit", e.surgit - 0.22, 0.4, { duck: 0.35 }); J("tape", e.surgit + 0.75, 0.24); J("zip", e.remet + 0.02, 0.34); J("tissu", e.remet + 0.3, 0.24); J("siege", e.rassis - 0.01, 0.36, { duck: 0.4 }); J("tasse", e.rassis + 0.62, 0.22);
  // ---------------------------------------------------------------- 8 La poignée : montée, silence, chœur, coupure
  J("silence", q("s8p1") + 0.05, 0.28); J("montee", e.touche - duree("montee"), 0.3, { duck: 0.4 });
  J("poignee", e.touche, 0.4, { duck: 0.35 }); J("choeur", e.lumiere, 0.4, { duree: Math.max(0.5, e.eteint - e.lumiere) }); J("leve", e.leve, 0.32); J("larme", e.leve + 0.75, 0.2);
  J("coupe", e.eteint, 0.5, { duck: 0.3 }); J("vague", e.retombe, 0.34); J("non", e.non, 0.4, { duck: 0.35 });
  // ---------------------------------------------------------------- 9 La voiture
  J("portiere", e.ferme, 0.36, { duck: 0.4 }); J("tissu", e.ferme + 0.5, 0.18); J("moteur", e.moteur, 0.34);
  pas(J_TONTON(d)).filter((x) => x > q("s9p2") && x < e.tape - 0.1).forEach((x, k) => J(`chausson-${1 + (k % 2)}`, x - 0.01, 0.32));
  J("vitre", e.tape, 0.36); J("vitre", e.tape + 0.5, 0.3); J("sursis", e.aufait, 0.3); J("manivelle", e.baisse, 0.28); J("ding", e.baisse + 0.8, 0.24); J("ressort", e.jamais, 0.38, { duck: 0.4 }); J("manivelle", e.jamais + 0.7, 0.16);
  // ---------------------------------------------------------------- 10 Hier
  J("calendrier", e.hier - 0.3, 0.38, { duck: 0.4 }); J("pchit", e.hier + 0.25, 0.22);
  // ---------------------------------------------------------------- 11 Elle enlève tout
  J("tape", e.bonS + 0.1, 0.24); J("zip", e.enleve - 0.12, 0.34); J("tombe", e.enleve + 0.25, 0.32); J("pile", e.pile + 0.02, 0.34); J("bonnet", e.pile + 0.62, 0.24); pas(J_JOUE(d)).forEach((x, k) => { if (x < q("s12p1")) J(`pas-${1 + (k % 2)}`, x - 0.01, 0.28); });
  // ---------------------------------------------------------------- 12 Le retournement
  J("duffle", e.papas + 0.02, 0.38, { duck: 0.4 }); J("tape", e.papas + 0.9, 0.2); [0.1, 0.62, 1.14, 1.66].forEach((x) => { if (e.encore + x < q("s12p3")) J("raquette", e.encore + x, 0.3); }); J("horloge", q("s12p3") + 0.05, 0.22, { duree: 0.8 }); J("goutte", q("s12p3") + 0.75, 0.24);
  // ---------------------------------------------------------------- 13 Pardon ?!
  J("regard", e.regard + 0.06, 0.34); J("porte", e.seule, 0.3); J("tombe", e.seule + 0.55, 0.2); J("tissu", e.pardon + 0.25, 0.24);
  // ---------------------------------------------------------------- 14 Et toi ?
  J("question", e.question + 0.1, 0.24); J("doigt", e.doigt, 0.32); J("tape", e.doigt + 0.9, 0.16); J("claque-1", fin - 0.72, 0.3);
  return valides(c.sons);
}
