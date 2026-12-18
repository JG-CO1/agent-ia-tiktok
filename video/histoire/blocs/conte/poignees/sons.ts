/**
 * « La police des poignées de main » (humour) — bande son. Musique ORIGINALE « Numbers » (stems de src/audio/synth-numbers.ts, version
 * MAJEURE) TRÈS discrète, fortement baissée sous les voix ; un coussin (pad) CONTINU et des ambiances (la place, la fontaine, les
 * pigeons) : jamais de silence total. Bruitages ORIGINAUX (src/audio/synth-poignees.ts, video/public/sfx/poignees/) posés sur les
 * instants de l'image (histoire.ts) : à chaque contrôle, le MÊME « CLAC-BIP » à l'instant exact de la morsure (`e.clacs`), le cou qui se
 * détend juste avant, l'imprimante juste après (ticket, puis ruban). Silences stratégiques : la musique se retire pendant le roulement
 * de tambour qui précède le retournement (STING), et pendant l'hésitation de la dernière poignée de main. Trombone triste sur « Noooon ! ».
 * Sons forts plafonnés (0,3 à 0,5) : la voix reste toujours au-dessus.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { STEM, chef, duree, lire, valides, type Pt } from "../numbers";
import { R, sceneA } from "./histoire";

const O = (n: string) => `sfx/poignees/${n}.wav`;
const PLAFOND: Record<string, number> = {
  [O("clac-bip")]: 0.5,
  [O("sting")]: 0.48,
  [O("trombone")]: 0.4,
  [O("roulement")]: 0.36,
  [O("plouf")]: 0.42,
  [O("gifle")]: 0.44,
  [O("doing")]: 0.4,
  [O("bong")]: 0.42,
  [O("imprimante-ticket")]: 0.3,
  [O("imprimante-ruban")]: 0.32,
  [O("envol")]: 0.34,
  [O("foule-oh")]: 0.26,
  [O("sifflet")]: 0.26,
};

export function sonsPoignees(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = R({ data });
  const e = d.e;
  const k = e.clacs;
  const c = chef(m, d);
  const fin = d.fin;
  const H = (n: string, t0: number, vol: number, o: { duck?: number; fade?: number; duree?: number } = {}) => {
    const src = O(n);
    if (!Number.isFinite(t0) || t0 < 0 || t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(src), fin - t0);
    if (dur < 0.06) return;
    c.hit(src, t0, Math.min(vol, PLAFOND[src] ?? 0.4), { duck: o.duck, duree: dur, fade: Math.max(o.fade ?? 0, dur < duree(src) - 0.02 ? 0.05 : 0) });
  };
  const S = (s: number) => e.cuts.scene[s];
  const pas = (t0: number, t1: number, dt: number, vol: number) => {
    for (let i = 0, tp = t0; tp < t1; i++, tp += dt) H(i % 2 ? "pas-b" : "pas-a", tp, vol, { duck: 0.5 });
  };
  /** Un contrôle : le cou se détend, CLAC-BIP (instant exact de la morsure), l'imprimante. */
  const controle = (tc: number, impr: "ticket" | "ruban", o: { ext?: "court" | "long" } = {}) => {
    if (o.ext === "long") H("extension-longue", tc - 0.72, 0.26, { duck: 0.5, duree: 0.72 });
    else H("extension", tc - 0.42, 0.22, { duck: 0.5, duree: 0.36 });
    H("clac-bip", tc, 0.5);
    H(impr === "ticket" ? "imprimante-ticket" : "imprimante-ruban", tc + 0.3, impr === "ticket" ? 0.22 : 0.26, { duck: 0.55 });
  };

  // ---------------------------------------------------------------- Musique (très discrète, jamais de trou) et ambiances
  const NIV: Pt[] = [[0, 0.16]];
  const M = (stem: string, gain: number, pts: Pt[]) => c.piste(STEM(stem), gain, 0.85, (x) => lire(pts, x), { niveau: NIV });
  // silences stratégiques : retrait pendant le roulement (avant le STING), et pendant l'hésitation finale (avant le dernier CLAC)
  const r0 = e.retourne - 1.25;
  const h0 = e.avec - 0.2;
  c.piste(STEM("pad-majeur"), 0.7, 0.7, (x) =>
    lire([[0, 0.45], [r0 - 0.3, 0.45], [r0, 0.16], [e.retourne, 0.16], [e.retourne + 0.4, 0.4], [h0, 0.4], [h0 + 0.3, 0.16], [k.c8, 0.16], [k.c8 + 0.3, 0.42], [fin - 0.6, 0.42], [fin, 0.25]], x),
  );
  M("ticks", 0.8, [[0, 0.18], [r0 - 0.3, 0.18], [r0, 0], [e.retourne + 0.6, 0], [e.retourne + 1.0, 0.16], [h0, 0.16], [h0 + 0.3, 0], [k.c8 + 0.3, 0], [k.c8 + 0.7, 0.16], [fin, 0.1]]);
  M("basse", 0.7, [[0, 0], [0.6, 0.14], [S(4), 0.18], [r0 - 0.3, 0.16], [r0, 0], [e.retourne, 0.2], [e.retourne + 1.2, 0.12], [h0, 0.14], [h0 + 0.3, 0], [k.c8, 0], [k.c8 + 0.5, 0.12], [fin - 0.6, 0.1], [fin, 0]]);
  M("arpege-majeur", 0.55, [[0, 0.1], [S(4), 0.14], [r0 - 0.3, 0.12], [r0, 0], [e.retourne + 1.0, 0], [e.retourne + 1.4, 0.1], [h0, 0.1], [h0 + 0.3, 0], [k.c8 + 0.6, 0], [k.c8 + 1.0, 0.1], [fin, 0.06]]);
  const sc = (x: number) => sceneA(e, Math.min(fin - 0.01, x));
  c.piste(O("ambiance-place"), 0.4, 0.3, () => 0.5, { periode: duree(O("ambiance-place")) - 0.02 });
  c.piste(O("ambiance-fontaine"), 0.32, 0.3, (x) => (sc(x) === 2 ? 0.75 : sc(x) === 4 ? 0.35 : 0.18), { periode: duree(O("ambiance-fontaine")) - 0.02 });
  c.piste(O("ambiance-pigeons"), 0.3, 0.4, (x) => (sc(x) === 0 || sc(x) === 7 ? 0.5 : sc(x) === 5 && x < e.envol ? 0.4 : sc(x) === 6 ? 0 : 0.2), { periode: duree(O("ambiance-pigeons")) - 0.02 });

  // ---------------------------------------------------------------- S1 contrôle !
  H("sifflet", 0.0, 0.2, { duck: 0.6 });
  pas(0.15, k.c1 - 0.55, 0.16, 0.08);
  controle(k.c1, "ticket");
  H("envol", k.c1 + 0.05, 0.12, { duck: 0.5, duree: 0.6 });
  H("whoosh", e.jaide - 0.25, 0.16, { duck: 0.5 });
  pas(e.enfin, e.bonkLola - 0.05, 0.3, 0.06);
  H("doing", e.bonkLola, 0.4, { duck: 0.3 });
  // ---------------------------------------------------------------- S2 deux doigts
  pas(S(1) + 0.1, e.deux - 0.15, 0.32, 0.07);
  controle(k.c2, "ticket");
  H("whoosh", e.baguette - 0.1, 0.2, { duck: 0.5 });
  // ---------------------------------------------------------------- S3 le coude (la démonstration de Lola, le plouf)
  pas(S(2) - 0.5, e.coude, 0.2, 0.08);
  controle(k.c3, "ruban");
  pas(e.attendez, e.montre + 0.1, 0.3, 0.06);
  H("whoosh", e.tour3 - 0.05, 0.3, { duck: 0.4 });
  H("bong", e.coupInsp, 0.36, { duck: 0.3, duree: 0.5 });
  H("whoosh", e.coupInsp + 0.08, 0.18, { duck: 0.5 });
  H("plouf", e.plouf, 0.42, { duck: 0.3 });
  // ---------------------------------------------------------------- S4 le gant
  pas(S(3) - 0.2, e.gant, 0.4, 0.05);
  controle(k.c4, "ruban");
  H("bong", e.bong, 0.42, { duck: 0.25 });
  // ---------------------------------------------------------------- S5 à distance, en sautant, verbalisés
  controle(k.c5a, "ticket", { ext: "long" });
  const t1 = e.sautant + 0.15;
  for (let i = 0; i < 3; i++) H("boing", e.et5 + ((t1 - e.et5) * i) / 3, 0.2, { duck: 0.55, duree: 0.45 });
  H("boing", t1, 0.3, { duck: 0.45 });
  controle(k.c5b, "ticket");
  H("whoosh", e.arrose, 0.28, { duck: 0.45 });
  H("imprimante-ruban", e.arrose + 0.05, 0.3, { duck: 0.5 });
  H("ouaf", e.chiens + 0.12, 0.3, { duck: 0.45 });
  H("imprimante-ruban", e.statue + 0.05, 0.26, { duck: 0.5, duree: 1.0 });
  H("foule-oh", e.statue + 0.35, 0.22, { duck: 0.6 });
  // ---------------------------------------------------------------- S6 le poisson, il craque
  pas(S(5) - 0.1, e.poisson - 0.3, 0.38, 0.06);
  H("gifle", e.gifle, 0.44, { duck: 0.3 });
  controle(k.c6, "ticket");
  H("envol", e.envol, 0.34, { duck: 0.45 });
  H("foule-oh", e.tout6 + 0.2, 0.16, { duck: 0.7 });
  // ---------------------------------------------------------------- S7 le réglage : roulement, STING, CONFORME, contravention, promotion
  H("roulement", e.retourne - 1.2, 0.34, { duck: 0.4 });
  H("sting", e.retourne, 0.46, { duck: 0.45 });
  H("extension", e.piedTest - 0.42, 0.2, { duck: 0.5, duree: 0.36 });
  H("ding", e.piedTest + 0.03, 0.36, { duck: 0.4 });
  H("imprimante-ruban", e.imprime7 + 0.2, 0.26, { duck: 0.55 });
  H("colle", e.colle7, 0.4, { duck: 0.35 });
  H("whoosh", e.lance, 0.22, { duck: 0.5 });
  H("insigne", e.pose - 0.05, 0.32, { duck: 0.5 });
  // ---------------------------------------------------------------- S8 commandante : le dernier CLAC, le trombone
  controle(k.c8, "ruban");
  H("foule-oh", k.c8 + 0.5, 0.16, { duck: 0.7 });
  H("trombone", e.noooon + 0.05, 0.36, { duck: 0.45 });
  H("envol", e.comment + 0.3, 0.12, { duck: 0.6, duree: 0.9 });
  return valides(c.sons);
}
