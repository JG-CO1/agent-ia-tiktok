/**
 * « J'ai l'hoquet » (hoquet) — bande son. Règle : le SON du monde obéit à la même touche que l'image. Musique de MARQUE (version rapide), un seul appel :
 * étouffée (jamais muette) à chaque pause, de retour à chaque lecture, creusée avant « Attends. », presque absente dans la scène avec mamie, puis pleine
 * pour l'explosion. Bruitages synthétisés (video/public/sfx/hoquet/, src/audio/synth-hoquet.ts), aucun mot, calés sur histoire.ts.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { chef, lire, valides, type Pt } from "../numbers";
import { courbeMarque, musiqueMarque } from "../marque";
import { essuie } from "./acteurs";
import { E, M0, N, W, modeMonde, t, touches } from "./histoire";
import DUREES from "./durees.json";

const O = (n: string) => `sfx/hoquet/${n}.wav`;
const duree = (n: string) => (DUREES as Record<string, number>)[n] ?? 1;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { vague: 0.62, bouh: 0.5, clac: 0.5, freine: 0.36, relance: 0.34, arriere: 0.3, "arriere-lent": 0.2, "arriere-court": 0.36, avance: 0.38, montee: 0.28, moteur: 0.2, hourra: 0.32, rires: 0.3, sursaut: 0.36, "miaou-vol": 0.3, gonfle: 0.3 };

/** Courbe lissée (fondus de 0,3 s) à partir d'intervalles [a, b, gain], échantillonnée tous les 0,05 s. */
function fenetres(iv: Array<[number, number, number]>, fin: number, f = 0.3): Pt[] {
  const g = (x: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (x - a + f / 2) / f), Math.max(0, (b + f / 2 - x) / f)))), pts: Pt[] = [];
  for (let x = 0; x <= fin + 0.05; x += 0.05) pts.push([Math.round(x * 100) / 100, Math.round(g(x) * 1000) / 1000]);
  return pts;
}

export function sonsHoquet(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = N({ data }), c = chef(m, d), fin = d.fin, e = E(d);
  const q = new Proxy({} as Record<string, number>, { get: (_o, k) => e.c(k as Parameters<typeof e.c>[0]) });
  const J = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.08) return;
    const dur = Math.min(o.duree ?? duree(n), fin - t0);
    if (dur < 0.06) return;
    c.hit(O(n), t0, Math.min(vol, PLAFOND[n] ?? 0.4), { duck: o.duck ?? 0.5, duree: dur, fade: dur < duree(n) - 0.02 ? 0.06 : 0 });
  };
  const [p0, p1] = essuie({ d }), att = t(d, 6, 9);

  // ---------------------------------------------------------------- Musique : le monde s'arrête, elle passe sous l'eau ; il repart, elle remonte
  const base = courbeMarque(fin, [[att - 0.35, q.s7p3], [q.s9p1, e.reprise]]);
  const pause = (x: number) => { const { mode, T0 } = modeMonde(d, x), k = Math.min(1, (x - T0) / 0.14); return mode === "pause" ? 1 - 0.66 * (T0 === 0 ? 1 : k) : mode === "arriere" ? 0.34 + 0.3 * k : mode === "avance" ? 1.1 : 0.34 + 0.66 * k; };
  const calme = (x: number) => (x > q.s9p1 - 0.4 && x < e.reprise ? Math.max(0.35, 1 - (x - q.s9p1 + 0.4) / 1.2) : x >= e.eff - 0.12 && x < e.eff ? 0.1 : 1);
  musiqueMarque(c, "rapide", (x) => base(x) * pause(x) * calme(x), { duck: 0.5 });

  // ---------------------------------------------------------------- Ambiances : repas quand la bande tourne, souffle froid quand elle est arrêtée
  const vivant: Array<[number, number, number]> = [[e.h1, e.h2, 0.42], [e.r2, e.h3, 0.34], [e.voila, e.h4, 0.36], [e.reprise, e.eff, 0.3], [e.q, e.h6, 0.36]];
  const boucle = (n: string, gain: number, pts: Pt[]) => c.piste(O(n), gain, 0.45, (x) => lire(pts, x), { periode: duree(n) - 0.02 });
  boucle("repas", 0.5, fenetres(vivant, fin, 0.12));
  boucle("fige", 0.5, fenetres([[-1, e.h1, 0.3], [e.h4, q.s9p1, 0.3], [q.s9p1, e.h5, 0.14], [e.boucle, fin + 1, 0.3]], fin, 0.16));
  boucle("horloge", 0.5, fenetres([[q.s7p3 - 0.1, q.s8p1 - 0.1, 0.5], [q.s9p2, e.reprise, 0.24]], fin, 0.2));
  boucle("soir", 0.4, fenetres([[q.s7p3, q.s8p1, 0.18], [q.s9p1, e.reprise + 0.4, 0.3]], fin));

  // ---------------------------------------------------------------- Les touches : clac, puis la bande qui s'arrête, repart, recule ou s'emballe
  touches(d).forEach(([x, mode], i) => {
    if (i === 0) return void (J("clac", 0.0, 0.36), J("freine", 0.02, 0.24));
    if (x >= e.boucle - 1e-6) return void J("freine", x - 0.02, 0.2); // la vidéo reboucle : le clac est celui de l'image 0
    J("clac", x - 0.03, 0.5, { duck: 0.35 });
    if (mode === "pause") J("freine", x - 0.01, 0.34); if (mode === "lecture") J("relance", x - 0.02, 0.32); if (mode === "avance") J("avance", x, 0.38, { duree: Math.min(duree("avance"), e.voila - x + 0.1) });
    if (mode === "arriere") J(x > e.q ? "arriere-court" : "arriere", x + 0.02, 0.32, x > e.q ? {} : { duree: e.r1 - x + 0.1 });
  });
  ["hic-1", "hic-2", "hic-3", "hic-2", "hic-mini", "hic-1"].forEach((n, i) => J(n, e.hics[i] - 0.03, [0.34, 0.34, 0.36, 0.38, 0.2, 0.34][i], { duck: 0.6 }));

  // ---------------------------------------------------------------- 1 Hic = pause
  J("whoosh-grand", 0.0, 0.26); J("mains", 0.02, 0.26); J("miaou-vol", 0.06, 0.14, { duree: 0.5 }); J("whoosh", q.s1p2 - 0.08, 0.16); J("tic-seul", q.s1p2 + 0.55, 0.16); J("tic-seul", q.s1p2 + 1.15, 0.12);
  // ---------------------------------------------------------------- 2 Mamie bloquée ; le doigt dans la sauce
  J("tissu", e.jure - 0.12, 0.18); for (let k = 0; k < 4; k++) J("tissu", e.regarde + 0.32 + 0.165 * k, 0.15, { duree: 0.2 }); J("toc", e.bloquee + 0.06, 0.2); J("doigt", e.touche - 0.02, 0.36); J("goutte", e.touche + 0.42, 0.24);
  // ---------------------------------------------------------------- 3 La télécommande ; tout retombe
  J("tissu", q.s3p1 + 0.02, 0.14); J("telec", e.telec - 0.02, 0.32); J("sting", e.telec + 0.28, 0.16);
  const h1 = (w: number) => e.h1 + w - M0;
  J("plouf", h1(W.plouf) - 0.01, 0.38); J("coule", h1(W.plouf) + 0.05, 0.2, { duree: 0.85 }); J("salade", h1(W.salade) - 0.01, 0.38); J("pois", h1(10.4), 0.36); J("verres", h1(10.3), 0.2); J("rires-court", h1(10.7), 0.16); J("fourchette", h1(11.35), 0.16); J("miaou", h1(11.6), 0.16); J("pois-un", h1(12.4), 0.2);
  // ---------------------------------------------------------------- 4 Retour arrière
  J("parasites", e.h2 + 0.05, 0.2); J("salade", e.h2 + 0.5, 0.18); J("arriere-lent", e.r1, 0.18, { duree: e.r2 - e.r1 }); J("toc", q.s4p2 + 0.3, 0.12); J("goutte", q.s4p2 + 0.62, 0.16); J("bout", q.s4p2 + 0.95, 0.14, { duree: 0.7 }); J("pop", q.s4p2 + 1.42, 0.24); J("fourchette", q.s4p2 + 2.05, 0.2); J("mains", q.s4p3 + 0.02, 0.28); J("triste", q.s4p3 + 0.5, 0.14);
  // ---------------------------------------------------------------- 5 La mobylette
  J("whoosh", q.s5p1 + 0.25, 0.12); J("moteur", q.s5p1 + 1.62, 0.2, { duck: 0.4 }); J("effondre", q.s5p2 + 0.78, 0.34); J("ronfle", q.s5p2 + 0.1, 0.22); J("soupir", q.s5p3 - 0.05, 0.18); J("mains", q.s5p3 + 0.35, 0.16);
  for (const [k, w] of [[0, 10], [1, 12], [2, 13]] as Array<[number, number]>) J(k % 2 ? "pas-b" : "pas-a", t(d, 4, w) - 0.02, 0.24); J("inspire", t(d, 4, 13) + 0.28, 0.26); J("parasites", e.h3 + 0.04, 0.18); J("moteur", e.h3 + 0.15, 0.12, { duree: 0.8 });
  J("vaisselle", e.h3 + 0.3, 0.26); J("hourra", e.voila + 0.12, 0.2, { duree: 1.1 }); J("claque-mains", e.voila + 0.3, 0.2, { duree: 1.0 }); J("telec", q.s5p6 + 0.18, 0.24); J("pas-a", t(d, 4, 21) + 0.06, 0.26); J("pas-b", t(d, 4, 22), 0.26); J("fin", t(d, 4, 21) + 0.2, 0.12);
  // ---------------------------------------------------------------- 6 Bouh
  J("chaise", q.s6p1 + 0.05, 0.16); J("fourchette", q.s6p1 + 0.35, 0.18); J("nappe", q.s6p1 + 0.75, 0.22); J("nappe", q.s6p1 + 1.35, 0.2); J("montee", q.s6p2 - 1.2, 0.18);
  const B = t(d, 5, 4); J("bouh", B - 0.02, 0.5, { duck: 0.35 }); J("cuilleres", B + 0.02, 0.34); J("sursaut", B + 0.12, 0.34); J("eau", B + 0.14, 0.3); J("miaou", B + 0.3, 0.18); J("coule", e.h4 - 0.27, 0.22, { duree: 0.27 });
  // ---------------------------------------------------------------- 7 C'est passé ?
  J("soupir", q.s7p1 + 0.62, 0.24); J("tissu", t(d, 6, 4) - 0.1, 0.16); J("ressort", q.s7p2 + 0.02, 0.2); J("claque-mains", t(d, 6, 7) - 0.05, 0.14, { duree: 0.6 }); J("sting", att + 0.42, 0.18); J("tic-seul", att + 0.75, 0.14); J("whoosh-grand", q.s7p3 + 0.05, 0.12);
  // ---------------------------------------------------------------- 8 Tout essayer
  J("ressort", q.s8p1 - 0.02, 0.32); J("chaise", q.s8p1 + 0.08, 0.2); J("glouglou", t(d, 7, 2) + 0.1, 0.32); J("whoosh", q.s8p2 - 0.12, 0.18); J("course", q.s8p2, 0.34, { duree: q.s8p3 - q.s8p2 }); J("vaisselle", q.s8p2 + 0.5, 0.12); J("inspire", q.s8p3 - 0.1, 0.22); J("gonfle-joues", q.s8p3 + 0.1, 0.24, { duree: 1.05 }); J("degonfle", e.fc("s8p3") - 0.2, 0.34); J("tombe", q.s8p4 - 0.02, 0.4); J("tissu", q.s8p4 + 0.12, 0.2); J("triste", q.s8p4 + 0.45, 0.14);
  // ---------------------------------------------------------------- 9 Le silence, avec mamie : presque rien
  J("chaise", q.s9p1 + 0.02, 0.18); J("tissu", q.s9p1 + 0.5, 0.12); J("pouce", p0 + 0.1, 0.26, { duree: Math.max(0.3, p1 - p0) }); J("tendre", q.s9p3 + 0.35, 0.16, { duck: 0.7 });
  // ---------------------------------------------------------------- 10 Un tout petit hic, puis la vague
  J("coule", e.reprise + 0.02, 0.26, { duree: 1.2 }); J("fourchette", e.reprise + 0.35, 0.16); J("verre-pose", q.s10p2 + 0.1, 0.2); J("bout", e.eff - 1.12, 0.32); J("montee", e.eff - 1.3, 0.26, { duree: 1.18 });
  J("vague", e.eff - 0.02, 0.62, { duck: 0.4 }); J("hourra", e.eff + 0.12, 0.3); J("rires", e.eff + 0.35, 0.24); J("miaou-vol", e.eff + 0.45, 0.26); J("vaisselle", e.eff + 0.6, 0.2); J("pluie-sauce", e.eff + 0.55, 0.28); J("splat-a", e.eff + 1.14, 0.36); J("splat-b", e.eff + 1.31, 0.34); J("splat-a", e.eff + 1.44, 0.34);
  // ---------------------------------------------------------------- 11 Et toi ?
  J("pluie-sauce", q.s11p1 + 0.1, 0.16); J("rires", q.s11p1 + 0.05, 0.16); J("telec", q.s11p1 + 0.42, 0.28); J("goutte", q.s11p1 + 1.1, 0.16); J("tic", t(d, 10, 5), 0.16); J("tic", t(d, 10, 6), 0.18); J("ronron", q.s11p1 + 1.4, 0.12); J("miaou-vol", e.h6 + 0.45, 0.16, { duree: 0.4 }); J("mains", e.boucle - 0.12, 0.2);
  return valides(c.sons);
}
