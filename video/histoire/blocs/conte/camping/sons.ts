/**
 * « Les tentes se souviennent » (camping-ombres) — bande son. Musique de MARQUE (version mélancolique, ../marque), un seul appel, baissée sous la voix ; silence complet sur « je suis pas loin ».
 * Bruitages synthétisés (video/public/sfx/camping/, src/audio/synth-camping.ts), aucun mot ; tout est calé sur `E(d)`. Un geste = un son, le même pour Marc, son ombre et Alma. La casserole, elle, tombe SANS bruit.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import type { Donnees } from "../atelier/temps";
import { chef, lire, valides, type Pt } from "../numbers";
import { courbeMarque, musiqueMarque } from "../marque";
import { DUREE_PHRASE } from "./acteurs";
import { E, EA, EM, borne, t, trajets, type Plan } from "./histoire";
import { parcouru, type Trajet } from "../physique/mouvement";
import DUREES from "./durees.json";

const O = (n: string) => `sfx/camping/${n}.wav`;
const duree = (n: string) => (DUREES as Record<string, number>)[n] ?? 1;
/** Un instant par appui du pied. */
const pas = (j: Trajet, ech: number): number[] => { const n = 0.62 * ech * borne(0.72 + 0.13 * j.v, 0.7, 1.55), r: number[] = []; let s = n * 0.7; for (let T = j.t0; T <= j.t1; T += 1 / 60) if (parcouru(j, T) >= s) { r.push(T); s += n; } return r; };
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { claque: 0.66, dresse: 0.4, zip: 0.5, deborde: 0.46, plein: 0.36, vague: 0.34, check: 0.48, soleil: 0.34 };
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (x: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (x - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - x) / 0.3)))), pts: Pt[] = [];
  for (let x = 0; x <= fin + 0.05; x += 0.05) pts.push([Math.round(x * 100) / 100, Math.round(g(x) * 1000) / 1000]);
  return pts;
}

export function sonsCamping(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d as never), fin = d.fin, e = E(d), q = e.c, Z = trajets(d);
  const J = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(n), fin - t0);
    if (dur < 0.06) return;
    c.hit(O(n), t0, Math.min(vol, PLAFOND[n] ?? 0.42), { duck: o.duck ?? 0.5, duree: dur, fade: dur < duree(n) - 0.02 ? 0.08 : 0 });
  };
  const foulees = (j: Trajet, ech: number, a: number, b: number, vol: number) => pas(j, ech).filter((x) => x > a + 0.03 && x < b - 0.02).forEach((x, k) => J(`pas-${1 + (k % 2)}`, x - 0.01, vol));
  const P = (p: Plan): [number, number] => [e.c(p), e.fc(p)];
  /** Silence de la musique : « je suis pas loin » (Marc), et un souffle avant la réponse d'Alma. */
  const sil0 = e.loin, sil1 = e.fc("loin");

  // ---------------------------------------------------------------- Musique
  const base = courbeMarque(fin, [[e.moi - 0.2, e.fc("enleve")]]), souffle = (x: number) => (x > sil0 - 0.35 && x < sil0 ? (sil0 - x) / 0.35 : x >= sil0 && x < sil1 ? 0 : x >= sil1 && x < sil1 + 0.9 ? (x - sil1) / 0.9 : 1);
  musiqueMarque(c, "melancolique", (x) => (x < 1 ? Math.max(0.5, base(x)) : base(x)) * souffle(x), { duck: 0.5 });
  // ---------------------------------------------------------------- Ambiances (boucles) : pendant le silence, il ne reste que la nuit
  const boucle = (n: string, gain: number, pts: Pt[]) => c.piste(O(n), gain, 0.45, (x) => lire(pts, x), { periode: duree(n) - 0.02 });
  boucle("nuit", 0.5, fenetres([[0.2, q("vide"), 0.4], [q("rien"), q("nous"), 0.44], [q("nuit"), q("sac"), 0.38], [q("repete"), q("loin"), 0.36], [q("loin"), q("matin1"), 0.42], [q("dehors"), q("matin4"), 0.4]], fin));
  boucle("tente", 0.5, fenetres([[q("vide"), q("rien"), 0.42], [q("sac"), q("repete"), 0.42], [q("laisse"), q("dehors"), 0.42]], fin));
  boucle("matin", 0.5, fenetres([[q("nous"), q("nuit"), 0.4], [q("matin1"), q("laisse"), 0.42], [q("matin4"), q("question"), 0.42]], fin));
  boucle("lac", 0.5, fenetres([[q("question"), fin + 1, 0.46]], fin));

  // ---------------------------------------------------------------- 1 Elle est vide
  J("claque", 0, 0.66, { duck: 0.25 }); J("dresse", 0.06, 0.4); J("lampe", e.sol - 0.02, 0.42); J("roule-aiguilles", e.sol + 0.18, 0.34);
  J("pas-1", q("ouvre") - 0.12, 0.26); J("pas-2", q("ouvre") + 0.06, 0.26); J("zip", e.zip + 0.05, 0.5, { duck: 0.35 }); J("pan", e.ecarte + 0.02, 0.4); J("tend", q("vide") + 0.12, 0.18); J("tend", q("vide") + 0.62, 0.16);
  // ---------------------------------------------------------------- 2 Le camping, les voisins
  J("vague", q("rien") + 0.1, 0.24); J("vient", t(d, 1, 5) - 0.1, 0.24); foulees(Z.alma, EA, ...P("rejouent"), 0.26); for (let k = 0; k < 3; k++) J("oreiller", q("rejouent") + 0.35 + 0.62 * k, 0.16); J("saut", q("rejouent") + 0.9, 0.14); J("danse", q("enombres") + 0.05, 0.28); J("danse", q("enombres") + 0.75, 0.2);
  for (let k = 0; k < 5; k++) J(`brosse-${1 + [0, 2, 1, 2, 0][k]}`, q("rouge") + 0.12 + 0.44 * k, 0.22);
  J("carte-1", e.carte, 0.32); J("carte-2", e.carte + 0.36, 0.28); J("carte-3", e.carte + 0.72, 0.26); J("sac", e.cache, 0.14); J("carte-tombe", e.vus + 0.3, 0.4, { duck: 0.35 });
  // ---------------------------------------------------------------- 3 Trois étés
  for (let k = 0; k < 3; k++) J("maillet", q("nous") + 0.36 + 0.57 * k, 0.24 - 0.03 * k); J("sac", q("nous") + 0.9, 0.16);
  for (const p of ["ete1", "ete2"] as Plan[]) J("bol", q(p) + 0.42, 0.34); J("bol", e.merci + 0.18, 0.34); J("cuillere", e.merci + 0.5, 0.14); J("canard", q("ete2") + 0.3, 0.1);
  J("lunettes", e.lunVrai + 0.4, 0.4, { duck: 0.35 });
  // ---------------------------------------------------------------- 4 C'est lui : LE MÊME son de lunettes
  J("herbe", q("nuit") + 0.1, 0.2); J("dresse", e.genou, 0.2); J("assise", e.genou + 0.5, 0.2); J("lunettes", e.lunOmbre + 0.4, 0.44, { duck: 0.3 }); J("coeur", e.main + 0.3, 0.36);
  // ---------------------------------------------------------------- 5 Il répète
  J("cheveux", e.bon + 0.34, 0.28); J("cheveux", e.bon + 1.2, 0.18); J("tend", e.non1 + 0.05, 0.2); J("pouce", e.pouce + 0.26, 0.4); J("check-vide", e.check + 0.44, 0.42, { duck: 0.35 }); J("front", e.front1 + 0.38, 0.46, { duck: 0.35 });
  // ---------------------------------------------------------------- 6 Le sac vide
  J("sac", e.sac + 0.12, 0.26); J("tend", e.sac + 0.3, 0.24); J("pouce", e.rep + 0.5, 0.2); J("front", e.rep + 1.33, 0.24);
  // ---------------------------------------------------------------- 7 Pas loin
  J("coeur", e.pere + 0.5, 0.26); J("tend", e.mais + 0.1, 0.26); J("coeur", e.loin + 0.42, 0.34, { duck: 0.3 });
  // ---------------------------------------------------------------- 8 Les étés d'avant, puis l'effet
  J("vient", e.vient2, 0.32); J("vient", e.vient1, 0.34); J("deborde", e.deborde, 0.46, { duck: 0.35 }); J("vague", e.deborde + 0.55, 0.32); J("plein", e.deborde + 0.7, 0.34); J("coeur", e.phrase + 0.95 + 0.4, 0.26); J("coeur", e.phrase + DUREE_PHRASE + 0.95 + 0.4, 0.22, { duree: 0.6 });
  // ---------------------------------------------------------------- 9 Bien dormi ?
  for (const p of ["matin1", "matin2", "matin3"] as Plan[]) { J("bol", q(p) + 0.42, 0.36); J("cuillere", q(p) + 0.72, 0.13); } J("canard", q("matin2") + 0.5, 0.12); J("plouf", q("matin3") + 0.85, 0.16);
  // ---------------------------------------------------------------- 10 Mon ombre à moi : les mêmes sons que lui
  J("chaussure", q("laisse") + 0.06, 0.26); J("tend", e.chaussure + 0.1, 0.26); J("front", e.front2 + 0.38, 0.46, { duck: 0.35 }); J("vient", q("dehors") - 0.1, 0.3); J("front", e.front3 + 0.38, 0.28); foulees(Z.marc, EM, q("dehors"), e.fc("lue"), 0.3);
  J("cuillere", e.revient + 0.4, 0.12); J("cuillere", e.revient + 0.95, 0.1); /* la casserole glisse dans l'herbe : aucun son */ J("tend", e.moi - 0.4, 0.2); J("coeur", e.loin2 + 0.42, 0.34, { duck: 0.3 }); J("ote", e.ote + 0.1, 0.34); J("larme", e.ote + 0.78, 0.26);
  // ---------------------------------------------------------------- 11 Jusqu'à midi
  J("bol", q("matin4") + 0.42, 0.34); J("tabouret", e.pousse + 0.2, 0.42, { duck: 0.35 }); J("assise", q("midi") + 0.05, 0.28); J("soleil", q("midi") + 0.1, 0.34); J("canard", q("midi") + 1.1, 0.14); J("cuillere", q("midi") + 0.7, 0.14); J("plouf", q("midi") + 1.7, 0.14);
  // ---------------------------------------------------------------- 12 Et toi ?
  J("plouf", q("question") + 0.2, 0.18); J("question", t(d, 14, 1), 0.24); J("vague", q("question") + 1.2, 0.2); J("tend", e.checkQ + 0.15, 0.22); J("check", e.checkQ + 0.74, 0.48, { duck: 0.35 }); J("clin", e.checkQ + 1.35, 0.24);
  return valides(c.sons);
}
