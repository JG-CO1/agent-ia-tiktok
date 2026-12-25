/**
 * « Ma mamie, elle a le wifi » (humour-wifi) — bande son. Musique de MARQUE (version rapide, ../marque), un seul appel, baissée sous la voix. Elle se coupe NET sur « longtemps » avec les aiguilles,
 * reste muette sur « Ah. », et revient tout doucement quand Médor Un sort de l'album.
 * Bruitages synthétisés (video/public/sfx/wifi/, src/audio/synth-wifi.ts), aucun mot, calés sur les événements de histoire.ts.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { t, type Donnees } from "../atelier/temps";
import { chef, lire, valides, type Pt } from "../numbers";
import { courbeMarque, musiqueMarque } from "../marque";
import { domino } from "./acteurs";
import { E } from "./histoire";
import DUREES from "./durees.json";

const O = (n: string) => `sfx/wifi/${n}.wav`;
const duree = (n: string) => (DUREES as Record<string, number>)[n] ?? 1;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { papier: 0.46, casse: 0.36, ville: 0.42, victoire: 0.36, feu: 0.32, noble: 0.32, montee: 0.28, maman: 0.38, couine: 0.3, minuit: 0.24, batterie: 0.24, envoi: 0.2, sapin: 0.22 };

/** Courbe lissée (fondus de 0,3 s) à partir d'intervalles [a, b, gain]. */
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (x: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (x - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - x) / 0.3)))), pts: Pt[] = [];
  for (let x = 0; x <= fin + 0.05; x += 0.05) pts.push([Math.round(x * 100) / 100, Math.round(g(x) * 1000) / 1000]);
  return pts;
}

export function sonsWifi(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d as never), fin = d.fin, e = E(d), q = e.c;
  const J = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(n), fin - t0);
    if (dur < 0.06) return;
    c.hit(O(n), t0, Math.min(vol, PLAFOND[n] ?? 0.4), { duck: o.duck ?? 0.5, duree: dur, fade: dur < duree(n) - 0.02 ? 0.08 : 0 });
  };

  // ---------------------------------------------------------------- Musique : coupée net avec les aiguilles, reprise douce sur « Médor Un »
  const retour = e.medor1 + 0.2, base = courbeMarque(fin, [[q("s8p2"), q("s9p1") - 0.3], [e.regarde - 0.1, q("s14p1")]]);
  const porte = (x: number) => (x > e.silence - 0.03 && x < retour ? 0 : x >= retour && x < e.connecte ? 0.62 * Math.min(1, (x - retour) / 1.4) : 1);
  musiqueMarque(c, "rapide", (x) => (x < 1 ? Math.max(0.6, base(x)) : base(x)) * porte(x), { duck: 0.5 });

  // ---------------------------------------------------------------- Ambiances (boucles)
  const boucle = (n: string, gain: number, pts: Pt[]) => c.piste(O(n), gain, 0.45, (x) => lire(pts, x), { periode: duree(n) - 0.02 });
  boucle("salon", 0.5, fenetres([[q("s1p2"), q("s3p1"), 0.34], [q("s4p1"), q("s6p1"), 0.32], [e.silence + 0.5, q("s11p2"), 0.42], [q("s14p1"), fin + 1, 0.34]], fin));
  boucle("rue", 0.5, fenetres([[q("s3p1"), q("s4p1"), 0.5]], fin));
  boucle("pluie", 0.5, fenetres([[q("s6p1"), q("s7p1"), 0.56]], fin));
  boucle("pouces", 0.5, fenetres([[q("s7p1"), q("s8p2"), 0.56]], fin));
  boucle("nuit", 0.5, fenetres([[q("s8p2"), q("s9p1"), 0.56]], fin));
  boucle("tricot", 0.55, fenetres([[q("s9p1"), e.silence - 0.12, 0.56]], fin));
  boucle("cuisine", 0.5, fenetres([[q("s11p2"), q("s14p1"), 0.4]], fin));

  // ---------------------------------------------------------------- 1 Trois pages
  const v = 1 / e.vit; J("papier", 0, 0.46, { duck: 0.75 }); J("deroule", 0.02, 0.34, { duck: 0.6 }); [0.1, 0.21, 0.32, 0.42, 0.51].forEach((x, k) => J(`marche-${1 + (k % 3)}`, x * v, 0.3 - 0.02 * k));
  J("chat", 0.3 * v, 0.24); J("vase", e.vase, 0.32); J("saut", e.saute, 0.36); J("casse", e.vase + 0.62, 0.36, { duck: 0.6 }); J("coussin", 1.22 * v, 0.24); J("retombe", e.saute + 0.62, 0.34); J("pages", t(d, 0, 8) - 0.02, 0.32);
  // ---------------------------------------------------------------- 2 Juste une photo
  J("envoi", e.envoie, 0.2); J("echec", e.envoie + 0.8, 0.26); J("pointe", q("s2p2") + 0.08, 0.2); J("canne", e.canne, 0.44, { duck: 0.4 }); J("stylo", e.stylo - 0.05, 0.34); J("cahier", e.cahier - 0.2, 0.34); J("classeur", e.classeur - 0.02, 0.4);
  // ---------------------------------------------------------------- 3 Dans ma ville
  J("volet", q("s3p1") + 0.05, 0.28); J("volet", q("s3p1") + 0.42, 0.2); J("gribouille", q("s3p2") + 0.2, 0.24); J("cascade", e.raconte - 0.08, 0.38);
  // ---------------------------------------------------------------- 4 Le prénom du chien
  J("gribouille", q("s4p1") + 0.05, 0.2, { duree: 0.5 }); J("pointe", e.pointe - 0.3, 0.32); J("cahier", e.tetes - 0.3, 0.2); J("tetes", e.tetes, 0.38, { duck: 0.4 }); J("couine", e.glisse, 0.3); J("assis", e.colle + 0.2, 0.4, { duck: 0.4 });
  // ---------------------------------------------------------------- 5 Dix-sept
  J("file", q("s5p1") + 0.02, 0.38); J("pile", q("s5p2") + 0.05, 0.34); J("gribouille", q("s5p2") + 0.2, 0.2); J("couine", q("s5p3") + 0.02, 0.2, { duree: 0.5 }); J("noble", t(d, 4, 9) - 0.42, 0.32, { duck: 0.35 }); J("pince", e.premier + 0.02, 0.36);
  // ---------------------------------------------------------------- 6 Le tracteur
  J("botte", q("s6p1") + 0.1, 0.24); J("classeur", q("s6p1") + 0.35, 0.18); J("pointe", e.montre - 0.28, 0.24); J("coa", e.montre + 0.7, 0.28); J("feuilles", q("s6p2") + 0.02, 0.26); J("lierre", e.lierre, 0.42, { duck: 0.4 }); J("frotte", e.frotte + 0.12, 0.32); J("botte", e.frotte + 0.62, 0.34); J("botte", t(d, 5, 10) + 0.05, 0.36); J("coa", t(d, 5, 10) + 0.42, 0.18);
  // ---------------------------------------------------------------- 7 Quatorze cousins
  J("pointe", q("s7p1") + 0.1, 0.18); J("zoom", e.recule - 0.02, 0.38); J("sapin", q("s7p3") + 0.05, 0.22); J("trottine", q("s7p3") + 0.55, 0.16);
  // ---------------------------------------------------------------- 8 Le tiret du bas
  J("crie", q("s8p1") + 0.02, 0.36, { duck: 0.4 }); J("montee", q("s8p2") - duree("montee"), 0.28); J("ville", q("s8p2"), 0.42, { duck: 0.45 }); J("corde", q("s8p2") + 0.55, 0.26); J("corde", q("s8p3") + 0.3, 0.22); J("piou", e.cache - 0.52, 0.34, { duck: 0.35 }); J("trottine", e.cache, 0.34, { duck: 0.35 }); J("piou", e.cache + 0.5, 0.2);
  // ---------------------------------------------------------------- 9 Plus court ; les aiguilles s'arrêtent, tout se coupe
  J("maman", e.mamie - 0.02, 0.38, { duck: 0.45 }); J("couine", e.mamie + 0.9, 0.18); J("si", e.si + 0.02, 0.3); J("arret", e.mailles + 0.05, 0.34, { duck: 0.3 }); J("tas", e.silence + 0.02, 0.36, { duck: 0.3 });
  // ---------------------------------------------------------------- 10 Ah.
  J("ah", e.ah + 0.04, 0.3, { duck: 0.4 }); J("posetel", e.pose, 0.42, { duck: 0.3 }); for (let i = 0; i < 14; i++) J(`clac-${1 + (i % 3)}`, domino(d, i), 0.3 - 0.006 * i, { duck: 0.45 }); J("siege", q("s10p4") + 0.04, 0.26);
  // ---------------------------------------------------------------- 11 Médor Un
  J("pointe", e.medor1 - 0.34, 0.2); J("cadrepose", e.medor1 + 0.03, 0.38); J("rires", e.rire + 0.05, 0.32); J("minuit", t(d, 10, 9) - 0.05, 0.24);
  // ---------------------------------------------------------------- 12 Connecté
  J("touche", e.lettre - 0.42, 0.24); J("touche", e.lettre, 0.36); J("victoire", e.connecte, 0.36, { duck: 0.45 }); J("confettis", e.connecte + 0.05, 0.38); J("feu", e.connecte + 0.1, 0.32); J("saut", e.oui, 0.24); J("feu", e.connecte + 1.0, 0.26); J("tombe", e.tombe + 0.12, 0.38); J("batterie", e.batterie + 0.02, 0.24); J("batterie", t(d, 11, 10) + 0.02, 0.2); J("eteint", e.eteint, 0.38, { duck: 0.3 });
  // ---------------------------------------------------------------- 13 Il a un code
  J("boite", e.boite + 0.02, 0.38); J("cadenas", e.cadenas, 0.38, { duck: 0.4 }); J("album", e.album, 0.32); J("regard", e.regarde, 0.34); J("siege", e.assoit + 0.36, 0.3);
  // ---------------------------------------------------------------- 14 Et toi ?
  J("question", e.question + 0.05, 0.24); J("remonte", e.question + 0.12, 0.26, { duck: 0.45 }); J("chat", e.question + 1.7, 0.16); J("papier", fin - 0.62, 0.2, { duree: 0.5 });
  return valides(c.sons);
}
