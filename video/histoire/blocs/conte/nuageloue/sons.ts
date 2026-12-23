/**
 * « Le nuage à louer » (nuageloue, vidéo d'essai test-reel) — bande son. Musique de MARQUE (version rapide, ../marque), un seul appel, baissée sous la voix ;
 * COUPÉE NET juste avant « Trop tard », absente pendant l'averse, elle revient toute douce quand le nuage est soulagé.
 * Bruitages synthétisés (video/public/sfx/nuageloue/, src/audio/synth-nuageloue.ts), aucun mot, calés sur les événements de histoire.ts.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { chef, lire, valides, type Pt } from "../numbers";
import { courbeMarque, musiqueMarque } from "../marque";
import { E, N, t } from "./histoire";
import DUREES from "./durees.json";

const O = (n: string) => `sfx/nuageloue/${n}.wav`;
const duree = (n: string) => (DUREES as Record<string, number>)[n] ?? 1;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const MAXI: Record<string, number> = { boum: 0.8, deluge: 0.62, douche: 0.6, tonnerre: 0.55, ouin: 0.4, montee: 0.3, atchoum: 0.5, "plouf-a": 0.5, "plouf-b": 0.5, "plouf-c": 0.5 };

function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (x: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (x - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - x) / 0.3)))), pts: Pt[] = [];
  for (let x = 0; x <= fin + 0.05; x += 0.05) pts.push([Math.round(x * 100) / 100, Math.round(g(x) * 1000) / 1000]);
  return pts;
}

export function sonsNuageloue(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = N({ data }), c = chef(m, d), fin = d.fin, e = E(d);
  const q = new Proxy({} as Record<string, number>, { get: (_o, k) => e.c(k as Parameters<typeof e.c>[0]) });
  const J = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(n), fin - t0);
    if (dur < 0.06) return;
    c.hit(O(n), t0, Math.min(vol, MAXI[n] ?? 0.4), { duck: o.duck ?? 0.5, duree: dur, fade: dur < duree(n) - 0.02 ? 0.08 : 0 });
  };

  // ---------------------------------------------------------------- Musique : coupée net avant « Trop tard » ; elle revient à pas de loup
  const base = courbeMarque(fin, [[q.s1p2, q.s2p1 - 0.1], [q.s4p1 + 0.2, q.s5p1]]);
  const coupe = (x: number) => (x < e.silence ? 1 : x < e.silence + 0.03 ? 1 - (x - e.silence) / 0.03 : x < q.s7p1 + 0.35 ? 0 : Math.min(0.8, ((x - q.s7p1 - 0.35) / 1.0) * 0.8));
  musiqueMarque(c, "rapide", (x) => (x < 1.2 ? Math.max(0.55, base(x)) : base(x)) * coupe(x), { duck: 0.5 });

  // ---------------------------------------------------------------- Ambiances (boucles) ; un vrai silence juste avant l'averse
  const boucle = (n: string, gain: number, pts: Pt[]) => c.piste(O(n), gain, 0.45, (x) => (x >= e.deluge - 0.34 && x < e.deluge ? 0 : lire(pts, x)), { periode: duree(n) - 0.02 });
  boucle("marche", 0.5, fenetres([[-1, q.s4p1, 0.42], [q.s4p1, q.s5p1 + 0.1, 0.16], [q.s7p1 + 0.8, fin + 1, 0.16]], fin));
  boucle("tension", 0.5, fenetres([[q.s4p1 + 0.3, q.s5p1, 0.34], [e.vacille, e.deluge - 0.4, 0.42]], fin));
  boucle("pluie", 0.5, fenetres([[e.deluge + 0.1, q.s7p1 + 0.2, 0.5]], fin));
  boucle("egoutte", 0.5, fenetres([[q.s7p1 - 0.1, fin + 1, 0.46]], fin));

  // ---------------------------------------------------------------- 1 Il va pleurer
  // à 0,0 s : le coup de laisse (cuir, mousqueton) et le reniflement ; puis les bottes qui courent, un petit couinement à chaque à-coup
  J("cuir", 0, 0.4); J("clic", 0, 0.34); J("snif-a", 0.02, 0.38); [0.05, 0.24, 0.43, 0.62, 0.81, 1.0, 1.2].forEach((x, k) => J(k % 2 ? "pas-b" : "pas-a", x, 0.3 - 0.02 * k)); J("couic-a", 0.5, 0.22); J("cuir", 0.54, 0.24); J("sanglot", 0.86, 0.2); J("couic-b", 1.04, 0.2); J("cuir", 1.06, 0.2);
  J("whoosh", q.s1p2 - 0.1, 0.1); J("plic-c", q.s1p2 + 0.12, 0.2); J("gazou-b", q.s1p2 + 0.42, 0.14); J("snif-b", q.s1p2 + 0.72, 0.26);
  // ---------------------------------------------------------------- 2 Cinq minutes, un euro
  J("clochette", q.s2p1 - 0.05, 0.24); J("helice", q.s2p1 + 0.15, 0.2); J("ravi", q.s2p1 + 0.62, 0.14); J("piece", t(d, 1, 3) - 0.02, 0.36);
  J("bille-a", q.s2p1 + 1.35, 0.12); J("cuir", e.laisse - 0.32, 0.2); J("clic", e.laisse - 0.03, 0.34); J("helice", q.s2p2 + 0.75, 0.14); J("journal", q.s2p2 + 0.5, 0.1); J("hip", q.s2p2 + 1.12, 0.22); J("ciseaux", q.s2p2 + 1.6, 0.1);
  // ---------------------------------------------------------------- 3 Facile, frérot : il trotte comme un chiot
  [0.1, 0.44, 0.78, 1.12].forEach((x, k) => { J(k % 2 ? "trot-b" : "trot-a", q.s3p1 + x, 0.24); J(k % 2 ? "pas-b" : "pas-a", q.s3p1 + x + 0.1, 0.2); }); J("gazou-a", q.s3p1 + 0.55, 0.16);
  J("couic-b", q.s3p2 + 0.22, 0.22); J("frotte", q.s3p2 + 0.4, 0.16); J("couic-a", q.s3p2 + 0.67, 0.2); J("ravi", q.s3p2 + 0.75, 0.14); J("hip", e.fige - 0.03, 0.4, { duck: 0.35 }); J("plic-a", e.fige + 0.34, 0.16);
  // ---------------------------------------------------------------- 4 Il a fait la lèvre
  J("plic-b", q.s4p1 + 0.22, 0.12); J("levre", e.levre - 0.04, 0.34); J("tonnerre-mini", e.gris + 0.12, 0.34); J("snif-a", q.s4p1 + 2.1, 0.22);
  // ---------------------------------------------------------------- 5 Toute la rue s'est r'tournée ; t'es ÉNORME
  ["a", "b", "c", "d", "e", "f"].forEach((n, k) => J(`tete-${n}`, e.tourne + 0.1 * k - 0.06, 0.3)); J("journal", e.tourne + 0.1, 0.24); J("roule", e.tourne - 0.35, 0.12, { duree: 0.5 }); J("bille-b", e.tourne + 0.2, 0.26); J("carton", e.tourne + 0.42, 0.26); J("stupeur", e.tourne + 0.52, 0.2);
  J("whoosh", q.s5p1 + 1.32, 0.18); J("sanglot", q.s5p1 + 1.7, 0.12);
  J("gonfle-a", e.enorme - 0.06, 0.34); J("gonfle-b", e.enorme + 0.24, 0.36); J("gonfle-c", e.enorme + 0.52, 0.38); J("fier", e.enorme + 0.5, 0.18); J("pop", e.enorme + 0.84, 0.16); J("carton", e.enorme + 0.6, 0.12); J("vacille", e.vacille - 0.05, 0.34);
  // ---------------------------------------------------------------- 6 Trop tard : silence, puis l'averse géante au ralenti
  J("levre", q.s6p1 + 0.05, 0.16, { duree: 0.7 }); J("snif-b", e.deluge - 0.62, 0.3, { duree: 0.4 }); J("plic-a", e.deluge - 0.16, 0.3);
  J("boum", e.deluge - 0.01, 0.8, { duck: 0.3 }); J("tonnerre", e.deluge + 0.02, 0.5); J("deluge", e.deluge + 0.08, 0.6); J("ouin", e.deluge + 0.05, 0.36);
  J("parapluie", e.deluge + 0.02, 0.24); J("retourne", e.deluge + 0.44, 0.3); J("envol", e.deluge + 0.1, 0.3); J("stupeur", e.deluge + 0.2, 0.18);
  ([["auvent-a", 0.26, 0.38], ["plouf-a", 0.36, 0.42], ["auvent-b", 0.55, 0.34], ["plouf-c", 0.66, 0.42], ["auvent-a", 0.84, 0.32], ["plouf-b", 1.32, 0.4], ["auvent-b", 1.46, 0.3], ["plouf-a", 1.62, 0.34], ["auvent-a", 1.78, 0.28]] as const).forEach(([n, x, v]) => J(n, e.deluge + x, v));
  J("whoosh", e.coup - 0.28, 0.24); J("douche", e.coup - 0.01, 0.58, { duck: 0.35 });
  // ---------------------------------------------------------------- 7 Il est sensible, en fait
  J("couette", q.s7p1 + 0.12, 0.34); J("essore", q.s7p1 + 0.45, 0.24); J("arc", q.s7p1 + 0.35, 0.22); [[0.2, "a"], [0.62, "c"], [0.98, "b"], [1.5, "a"], [1.82, "c"]].forEach(([x, n]) => J(`plic-${n}`, q.s7p1 + (x as number), 0.18)); J("frotte", q.s7p1 + 0.85, 0.2); J("ronron", q.s7p1 + 0.95, 0.24); J("couic-b", q.s7p1 + 1.45, 0.12);
  J("whoosh", q.s7p2 - 0.12, 0.1); J("gazou-b", q.s7p2 + 0.3, 0.14); [[0.15, "b"], [0.7, "a"], [1.25, "c"]].forEach(([x, n]) => J(`plic-${n}`, q.s7p2 + (x as number), 0.15));
  J("inspire", e.atchoum - 0.5, 0.3, { duree: 0.55 }); J("atchoum", e.atchoum - 0.07, 0.46, { duck: 0.35 }); J("couette", e.atchoum + 0.12, 0.2); J("brille", e.atchoum + 0.3, 0.2);
  return valides(c.sons);
}
