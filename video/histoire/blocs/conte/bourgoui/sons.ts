/**
 * « Bourg-les-Oui » (humour) — bande son. Musique ORIGINALE « Numbers » (stems de src/audio/synth-numbers.ts), discrète sous les voix, avec un
 * coussin majeur CONTINU (les pauses restent vers −40 dB, jamais le silence total)… sauf UNE exception voulue : coupe nette de TOUTE la musique juste
 * après « NON ! » (disque rayé), silence figé avec le vent seul, puis reprise joyeuse sur le chœur « Il a dit non ! ».
 * Bruitages synthétisés (video/public/sfx/bourgoui/, src/audio/synth-bourgoui.ts ; aucune voix intelligible) calés sur les MOTS et les événements de
 * l'histoire (jamais de temps fixe). Les sons forts (pop, cascade, tampon) sont plafonnés.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { STEM, chef, duree, lire, valides, type Pt } from "../numbers";
import { R, f, t } from "./histoire";

const O = (n: string) => `sfx/bourgoui/${n}.wav`;
const PLAFOND: Record<string, number> = {
  [O("pop")]: 0.42,
  [O("cascade")]: 0.45,
  [O("splat")]: 0.42,
  [O("tampon")]: 0.42,
  [O("boum-livres")]: 0.42,
  [O("kaching")]: 0.36,
  [O("clameur")]: 0.36,
  [O("foule-oh")]: 0.32,
  [O("disque-raye")]: 0.38,
  [O("ding")]: 0.34,
  [O("vent")]: 0.3,
  [O("murmure")]: 0.2,
};

export function sonsBourgoui(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = R({ data });
  const e = d.e;
  const c = chef(m, d);
  const fin = d.fin;
  const H = (n: string, t0: number, vol: number, o: { duck?: number; fade?: number; duree?: number } = {}) => {
    const src = O(n);
    if (!Number.isFinite(t0) || t0 < 0 || t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(src), fin - t0);
    if (dur < 0.06) return;
    c.hit(src, t0, Math.min(vol, PLAFOND[src] ?? 1), { duck: o.duck, duree: dur, fade: Math.max(o.fade ?? 0, dur < duree(src) - 0.02 ? 0.05 : 0) });
  };
  /** Instant d'une coupe de plan (temps de la vidéo, comme les sons). */
  const reel = (cut: number) => cut;
  const pas = (t0: number, t1: number, dt: number, vol: number) => {
    for (let i = 0, tp = t0; tp < t1; i++, tp += dt) H(i % 2 ? "pas-b" : "pas-a", tp, vol);
  };

  // ---------------------------------------------------------------- Musique
  // la coupe : juste après « NON ! » → reprise sur « Il a dit non ! »
  const coupe0 = e.non + 0.42;
  const coupe1 = e.ilA - 0.04;
  const trou = (pts: Pt[]): Pt[] => [...pts.filter(([x]) => x < coupe0 - 0.02), [coupe0 - 0.02, lire(pts, coupe0 - 0.02)], [coupe0, 0], [coupe1, 0], [coupe1 + 0.02, lire(pts, coupe1 + 0.02)], ...pts.filter(([x]) => x > coupe1 + 0.02)];
  const NIV: Pt[] = [[0, 0.42]];
  const M = (stem: string, gain: number, pts: Pt[]) => c.piste(STEM(stem), gain, 0.6, (x) => lire(trou(pts), x), { niveau: NIV });
  // coussin continu (niveau propre) : ≈ −40 dB dans les pauses, ≈ 20 dB sous les voix ; seule exception, le silence du « NON ! »
  c.piste(STEM("pad-majeur"), 0.85, 0.6, (x) => lire(trou([[0, 0.72], [0.6, 0.8], [e.chevre5, 0.8], [e.non, 0.72], [e.ilA, 0.85], [e.chaque, 0.72], [e.cuts.scene[7], 0.78], [fin - 0.6, 0.85], [fin, 0.3]]), x));
  const s1 = reel(e.cuts.scene[1]);
  const s5 = reel(e.cuts.scene[5]);
  M("arpege-majeur", 0.7, [[0, 0], [s1 - 0.3, 0], [s1, 0.26], [s5 - 0.4, 0.26], [s5, 0.18], [e.tu5, 0.18], [e.la5, 0]]);
  M("ticks", 0.8, [[0, 0.18], [s1 - 0.3, 0.18], [s1, 0], [e.oui1a - 0.1, 0], [e.oui1a, 0.3], [e.finS1, 0.3], [e.finS1 + 0.4, 0]]);
  M("tension", 0.8, [[e.la5 - 0.3, 0], [e.la5 + 0.3, 0.2], [e.et5, 0.34], [e.non - 0.03, 0.5], [e.non + 0.3, 0.5]]);
  M("arpege-rapide", 0.8, [[e.ilA - 0.1, 0], [e.ilA, 0.36], [e.chaque - 0.2, 0.3], [e.chaque + 0.3, 0], [reel(e.cuts.s7pupitre) - 0.1, 0], [reel(e.cuts.s7pupitre) + 0.1, 0.36], [e.etToi, 0.3], [e.etToi + 0.6, 0.18], [fin, 0.18]]);
  M("cordes-majeur", 0.7, [[e.ilA - 0.1, 0], [e.ilA + 0.1, 0.22], [e.le7, 0.22], [e.premier, 0.32], [fin - 0.5, 0.36], [fin, 0.2]]);

  // ---------------------------------------------------------------- 0 La règle
  H("murmure", 0.05, 0.16, { duree: 3.2 });
  H("foule-oh", e.oui0 + 0.1, 0.18);
  H("tampon", e.toujours - 0.02, 0.24); // le poing sur le pupitre
  H("ding", e.sourire0 + 0.3, 0.34, { duck: 0.5 });
  // ---------------------------------------------------------------- 1 La boulangerie
  pas(e.jour1 - 0.2, e.je1 - 0.25, 0.34, 0.14);
  H("clochette", reel(e.cuts.s1int) + 0.02, 0.3, { duck: 0.5 });
  H("ding", e.gateau1 + 0.05, 0.18);
  H("sac", e.oui1a + 0.08, 0.24);
  H("sac", e.oui1b + 0.08, 0.26);
  H("sac", e.oui1c + 0.08, 0.26);
  H("tissu", e.oui1d + 0.05, 0.22);
  H("boum-livres", e.oui1d + 0.3, 0.14);
  // ---------------------------------------------------------------- 2 La librairie
  pas(e.jour2 - 0.2, e.la2 - 0.25, 0.36, 0.14);
  H("clochette", reel(e.cuts.s2int) + 0.02, 0.3, { duck: 0.5 });
  H("boum-livres", e.quarante2 + 0.05, 0.26);
  H("boum-livres", e.pileVers + 0.36, 0.42, { duck: 0.4 });
  // ---------------------------------------------------------------- 3 Le café
  pas(e.jour3 - 0.15, e.le3 + 0.55, 0.38, 0.13);
  H("murmure", e.le3, 0.18, { duree: 3.0 });
  H("kaching", e.oui3 + 0.2, 0.36, { duck: 0.4 });
  H("billets", e.envole - 0.15, 0.34);
  H("flap", e.envole, 0.32);
  H("clameur", e.merci - 0.05, 0.36);
  // ---------------------------------------------------------------- 4 La fête du radis
  H("murmure", e.jour4, 0.2, { duree: 3.2 });
  H("foule-oh", e.oui4 + 0.25, 0.22);
  H("pop", e.pop4, 0.42, { duck: 0.4 });
  H("pop", e.pop4 + 0.06, 0.32);
  H("clameur", e.pop4 + 0.15, 0.3);
  // ---------------------------------------------------------------- 5 La chèvre
  pas(e.jour5 - 0.15, e.je5 + 0.3, 0.46, 0.15);
  H("bele", f(d, 5, 18) + 0.08, 0.3, { duck: 0.5 });
  H("croque", e.mange + 0.1, 0.32);
  H("croque", e.morsure1, 0.26);
  H("bele", f(d, 5, 30) + 0.05, 0.28, { duck: 0.5 });
  // « NON ! » : la cascade (tomes), le gâteau qui s'écrase, le disque rayé, puis le vent seul
  H("cascade", e.chute + 0.05, 0.42);
  H("splat", e.chute + 0.36, 0.4);
  H("disque-raye", coupe0 - 0.3, 0.38);
  H("vent", coupe0 - 0.05, 0.3, { duree: Math.min(duree(O("vent")), coupe1 - coupe0 + 0.5), fade: 0.4 });
  // ---------------------------------------------------------------- 6 Le chœur, le maire
  H("clameur", e.ilA - 0.05, 0.36);
  pas(e.enfin - 0.1, e.enfin + 0.85, 0.2, 0.16);
  // ---------------------------------------------------------------- 7 Le nouveau maire
  H("foule-oh", t(d, 7, 9) + 0.1, 0.3);
  H("tissu", e.echarpe7 - 0.1, 0.26);
  H("tissu", e.oui7 + 0.15, 0.24);
  H("clameur", e.oui7 + 0.25, 0.34);
  H("pop", e.pop7, 0.42, { duck: 0.4 });
  H("pop", e.pop7 + 0.06, 0.32);
  H("tampon", e.tamponD, 0.4);
  H("bascule", e.flip, 0.3);
  H("bele", e.chevre7 + 0.08, 0.3, { duck: 0.5 });
  H("murmure", e.etToi - 0.4, 0.14, { duree: 3.0 });
  return valides(c.sons);
}
