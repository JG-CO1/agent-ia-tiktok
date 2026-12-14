/**
 * « Règle n°11 » (plomb) — bande son. Musique ORIGINALE « Numbers » (stems de src/audio/synth-numbers.ts), discrète et toujours baissée sous la
 * voix : légère et curieuse (nappe et arpège majeurs, tic-tac) l'après-midi des scènes 1 à 3 ; triste (nappe mineure, cordes) à la fête ;
 * tendue (tension, arpège rapide, grave sourd) quand il monte sans pouvoir redescendre ; lumineuse et ample (cordes majeures, thème) de
 * l'envol de la mère jusqu'à la fin. Un coussin continu : jamais de silence.
 * Bruitages synthétisés (video/public/sfx/plomb/, src/audio/synth-plomb.ts ; aucune voix intelligible) calés sur les MOTS réels et sur les
 * pas réellement dessinés : CLONK des chaussures de plomb (plus grave et plus lourd pour la fonte), rires d'enfants, « fwip » scintillant des
 * envols, cloche de l'horloge, oiseaux, accordéon et rumeur de la fête, vent d'altitude, BONG des sabots posés, envol de la mère (souffle et
 * scintillement fort).
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { STEM, chef, duree, lire, valides, type Pt } from "../numbers";
import { E, N, marcheurSuivi, pasMarcheurs, pasMere } from "./histoire";

const O = (n: string) => `sfx/plomb/${n}.wav`;
const PLAFOND: Record<string, number> = { [O("bong")]: 0.5, [O("envol-mere")]: 0.5, [O("cloche")]: 0.4, [O("clonk-fonte")]: 0.45, [O("clonk-a")]: 0.45, [O("clonk-b")]: 0.45 };

export function sonsPlomb(_r: RecitBlocs, m: Minutage, plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = N({ data });
  const c = chef(m, d);
  const fin = d.fin;
  const e = E(d);
  const H = (n: string, t0: number, vol: number, o: { duck?: number; fade?: number; duree?: number } = {}) => {
    const src = O(n);
    if (t0 < 0 || t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(src), fin - t0);
    if (dur < 0.06) return;
    c.hit(src, t0, Math.min(vol, PLAFOND[src] ?? 1), { duck: o.duck, duree: dur, fade: Math.max(o.fade ?? 0, dur < duree(src) - 0.02 ? 0.05 : 0) });
  };

  // ---------------------------------------------------------------- Musique (discrète)
  const NIV: Pt[] = [[0, 0.3]];
  const M = (stem: string, gain: number, pts: Pt[]) => c.piste(STEM(stem), gain, 0.6, (x) => lire(pts, x), { niveau: NIV });
  // coussin continu : nappe majeure (après-midi), mineure (la fête, la montée), majeure de nouveau dès l'envol de la mère
  c.piste(STEM("pad-majeur"), 0.85, 0.6, (x) => lire([[0, 0.55], [e.s4 - 0.3, 0.55], [e.s4 + 0.8, 0], [e.envolee - 0.4, 0], [e.envolee + 0.8, 0.7], [fin - 0.6, 0.72], [fin, 0.3]], x));
  c.piste(STEM("pad"), 0.85, 0.6, (x) => lire([[e.s4 - 0.6, 0], [e.s4 + 0.4, 0.62], [e.s6, 0.6], [e.envolee + 0.6, 0]], x));
  M("arpege-majeur", 0.6, [[0, 0.18], [0.6, 0.3], [e.s3, 0.28], [e.fb, 0.2], [e.s4 - 0.2, 0.24], [e.s4 + 0.5, 0]]);
  M("ticks", 0.5, [[0, 0], [0.4, 0.18], [e.s2, 0.22], [e.s3 + 0.5, 0.16], [e.s4, 0]]);
  M("cordes", 0.8, [[e.s4 - 0.3, 0], [e.s4 + 0.8, 0.34], [e.collee, 0.4], [e.s5 + 0.6, 0.25], [e.monte, 0]]);
  M("tension", 0.55, [[e.enleve, 0], [e.monte + 0.4, 0.24], [e.oiseaux, 0.34], [e.s6, 0.36], [e.envolee, 0.2], [e.envolee + 0.6, 0]]);
  M("arpege-rapide", 0.5, [[e.monte - 0.2, 0], [e.monte + 0.6, 0.2], [e.impossible, 0.3], [e.s6 + 0.4, 0.22], [e.envolee + 0.4, 0]]);
  M("sourd", 0.6, [[e.horloge, 0], [e.oiseauxP, 0.25], [e.s6 + 0.6, 0.28], [e.envolee, 0]]);
  M("cordes-majeur", 0.8, [[e.envolee - 0.2, 0], [e.envolee + 0.8, 0.45], [e.attrape, 0.55], [e.s7, 0.5], [e.s9, 0.4], [fin - 0.6, 0.45], [fin, 0.15]]);
  M("arpege-majeur", 0.6, [[e.vite, 0], [e.vite + 0.8, 0.25], [e.s8, 0.3], [e.s9, 0.2], [fin - 0.5, 0.25], [fin, 0]]);
  M("theme", 0.6, [[e.attrapeP - 0.2, 0], [e.attrape + 0.4, 0.3], [e.s8, 0.32], [e.s9, 0.22], [fin - 0.5, 0.3], [fin, 0.1]]);

  // ---------------------------------------------------------------- Ambiances (boucles)
  const boucle = (n: string, gain: number, duck: number, pts: Pt[]) => c.piste(O(n), gain, duck, (x) => lire(pts, x), { periode: duree(O(n)) - 0.02 });
  boucle("oiseaux", 0.35, 0.3, [[0, 0.16], [e.s4 - 0.2, 0.14], [e.s4 + 0.4, 0], [e.horloge, 0], [e.oiseauxP, 0.35], [e.impossible + 0.4, 0.2], [e.s6, 0]]);
  boucle("foule", 0.4, 0.35, [[0, 0.1], [e.s3, 0.1], [e.fb - 0.1, 0.1], [e.fb, 0], [e.s4 - 0.05, 0], [e.s4 + 0.3, 0.14], [e.fete, 0.3], [e.s5, 0.22], [e.monte + 1, 0.12], [e.s6, 0.12], [e.envolee + 0.5, 0.2], [e.vite + 0.8, 0], [e.s8 - 0.1, 0], [e.s8 + 0.5, 0.25], [e.s9, 0.12], [fin, 0.08]]);
  boucle("accordeon", 0.4, 0.4, [[e.s4, 0], [e.s4 + 0.6, 0.14], [e.fete, 0.32], [e.s5, 0.2], [e.monte + 0.8, 0.08], [e.s6, 0.06], [e.envolee, 0]]);
  boucle("vent-haut", 0.4, 0.3, [[e.monte, 0], [e.toits, 0.15], [e.oiseaux, 0.3], [e.s6, 0.12], [e.s6 + 2.6, 0.06], [e.envolee, 0.1], [e.attrape, 0.32], [e.s7 + 0.6, 0.2], [e.s8, 0.12], [e.s9, 0.12], [fin, 0.1]]);

  // ---------------------------------------------------------------- Les pas (CLONK) des scènes 1 à 3, synchronisés sur les pas dessinés
  const gp = plans.find((p) => p.def.id === "s2p1");
  const suivi = gp ? marcheurSuivi(d, gp.debut, gp.fin) : "";
  let dernier = -1;
  pasMarcheurs(d).forEach(({ t, id }, i) => {
    const gros = gp && t >= gp.debut && t < gp.fin;
    if (gros && id === suivi) {
      H(i % 2 ? "clonk-b" : "clonk-a", t - 0.01, 0.42, { duck: 0.2 });
      return;
    }
    if (t - dernier < 0.3) return; // jamais un mitraillage : au plus ≈ 3 pas par seconde au loin
    dernier = t;
    H(i % 2 ? "clonk-b" : "clonk-a", t - 0.01, gros ? 0.1 : 0.07);
  });
  // scène 3 : la mère (fonte, plus grave et plus lourd), son fils à côté
  const gs = plans.find((p) => p.def.id === "s3p2");
  const pm = pasMere(d);
  pm.mere.forEach((t) => H("clonk-fonte", t - 0.01, gs && t >= gs.debut && t < gs.fin ? 0.45 : 0.3, { duck: 0.25 }));
  pm.fils.forEach((t, i) => H(i % 2 ? "clonk-b" : "clonk-a", t - 0.01, 0.12));

  // ---------------------------------------------------------------- 1 La règle : l'enfant qui rit et s'envole, rattrapé par la cheville
  H("rires-0", e.rit1 - 0.15, 0.28, { duck: 0.45 });
  H("fwip", e.decolle1 - 0.05, 0.3, { duck: 0.4 });
  H("clonk-a", e.sol1 + 0.02, 0.3, { duck: 0.3 });
  // ---------------------------------------------------------------- 2 Anniversaires, mariages, le voisin
  H("rires-1", e.anniv + 0.15, 0.24, { duck: 0.45 });
  H("rires-2", e.mariages + 0.2, 0.22, { duck: 0.45 });
  H("rires-0", e.rire - 0.1, 0.3, { duck: 0.45 });
  H("fwip", e.rire + 0.22, 0.34, { duck: 0.4 });
  H("clonk-b", e.toit + 0.05, 0.32, { duck: 0.3 });
  // ---------------------------------------------------------------- 3 « Je ne l'ai jamais vue décoller » ; le souvenir
  H("rires-1", e.jamais3 + 0.05, 0.2, { duck: 0.45 });
  H("fwip", e.jamais3 + 0.15, 0.18, { duck: 0.4 });
  H("scintille", e.fb - 0.05, 0.22, { duck: 0.4 });
  H("rires-2", e.fb + 0.3, 0.12, { duck: 0.45 });
  H("scintille", e.fb10 - 0.2, 0.16, { duck: 0.4 });
  // ---------------------------------------------------------------- 4 La fête : la cloche de l'horloge
  H("cloche", e.fete + 0.3, 0.36, { duck: 0.5 });
  // ---------------------------------------------------------------- 5 Pieds nus : il décolle, la cloche quand il passe l'horloge
  H("clonk-a", e.chaussures5 - 0.15, 0.22);
  H("clonk-b", e.chaussures5 + 0.05, 0.2);
  H("fwip", e.decolleFils - 0.05, 0.38, { duck: 0.4 });
  H("cloche", e.horlogeMot - 0.1, 0.4, { duck: 0.5 });
  // ---------------------------------------------------------------- 6 Elle s'envole
  H("bong", e.fonte6 - 0.1, 0.5, { duck: 0.3 });
  H("envol-mere", e.sest - 0.2, 0.5, { duck: 0.3 });
  H("scintille", e.attrape - 0.1, 0.36, { duck: 0.35 });
  // ---------------------------------------------------------------- 8 La ville lève la tête
  H("rires-2", e.flotter + 0.3, 0.12, { duck: 0.45 });
  return valides(c.sons);
}
