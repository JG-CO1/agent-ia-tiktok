/**
 * « La voix du télésiège n°9 » (telesiege, lot 32 A) — bande son. Musique de MARQUE « mélancolique » (../marque.ts, gain 0,30, ducking
 * sous la voix), STING (bruitage) sur « une canne blanche », SILENCE stratégique (coussin, jamais vide) de « Plus un bruit » jusqu'à
 * « Léo ? » : seuls restent un souffle de vent très bas et le cœur.
 * Bruitages synthétisés (video/public/sfx/telesiege/, src/audio/synth-telesiege.ts ; aucune voix) calés sur les MOTS (jamais de temps
 * fixe), aux mêmes instants que l'image (histoire.ts) : le « clac-clac » quand le siège suivi passe un pylône est CALCULÉ à partir de la
 * course du câble.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { courbeMarque, musiqueMarque } from "../marque";
import { chef, duree, valides } from "../numbers";
import { C_, E, ambiance, cut, q9, vitesse, type DonneesT } from "./histoire";
import { ECART, PYLONES, qDeT, qDescente } from "./monde";

const O = (n: string) => `sfx/telesiege/${n}.wav`;

/** Instants où le siège i passe un pylône (brin montant ou descendant) entre t0 et t1. */
function passages(d: DonneesT, i: number, t0: number, t1: number, descente = false): number[] {
  const out: number[] = [];
  const cibles = PYLONES.map((p) => (descente ? qDescente(p) : qDeT(p)));
  const u = (T: number) => q9(d, T) + (i - 9) * ECART;
  let prev = u(t0);
  for (let T = t0 + 1 / 30; T < t1; T += 1 / 30) {
    const cur = u(T);
    // une coupe (ellipse) fait sauter l'abscisse : on ignore les sauts
    if (Math.abs(cur - prev) < 0.5) for (const c of cibles) if (prev < c && cur >= c) out.push(T);
    prev = cur;
  }
  return out;
}

export function sonsTelesiege(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = C_({ data });
  const c = chef(m, d);
  const fin = d.fin;
  const e = E(d);
  const H = (src: string, t0: number, vol: number, o: { duck?: number; fade?: number; duree?: number } = {}) => {
    if (t0 < 0 || t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(src), fin - t0);
    if (dur < 0.06) return;
    c.hit(src, t0, vol, { duck: o.duck, duree: dur, fade: Math.max(o.fade ?? 0, dur < duree(src) - 0.02 ? 0.05 : 0) });
  };
  const h = (n: string, t0: number, vol: number, o: { duck?: number; fade?: number; duree?: number } = {}) => H(O(n), t0, vol, o);
  const s = (k: number) => cut(d, k, 0);
  const pas = (t0: number, t1: number, ecart: number, vol: number) => {
    let i = 0;
    for (let u = t0; u < t1; u += ecart, i++) h(`pas-${i % 2 ? "b" : "a"}`, u, vol * (0.85 + (0.15 * (i % 3)) / 2), { duck: 0.35 });
  };
  // le silence : de « Plus un bruit » jusqu'à « Léo ? »
  const calme0 = e.plus6 - 0.05;
  const calme1 = e.leo6 - 0.05;
  const calme = (u: number) => u >= calme0 && u < calme1;
  const am = (u: number) => ambiance(d, u);

  // ---------------------------------------------------------------- Musique de marque (mélancolique), gain 0,30 posé par l'aide
  // Une seule piste, ducking 0,5 sous la voix ; entrée 1,2 s, plein niveau, le silence stratégique ramené au coussin (0,3 de la piste,
  // jamais vide) de « Plus un bruit » à « Léo ? », retour au plein niveau ensuite, fondu final de 1,5 s.
  musiqueMarque(c, "melancolique", courbeMarque(fin, [[calme0, calme1]]), { duck: 0.5 });

  // ---------------------------------------------------------------- Ambiances (coussin continu)
  // le vent de montagne (partout ; fort dans la brume ; très bas pendant le silence ; dedans la cabane, assourdi)
  c.piste(O("vent-montagne"), 0.45, 0.5, (u) => {
    if (calme(u)) return 0.1;
    const a = am(u);
    if (a === "brume") return 0.4;
    if (a === "cabane") return u > cut(d, 6, 12) && !(u > cut(d, 7, 16) && u < cut(d, 7, 21)) ? 0.12 : 0.3;
    if (a === "nuit") return 0.14;
    if (a === "souvenir") return 0.26;
    return 0.24;
  }, { periode: duree(O("vent-montagne")) - 0.02 });
  // la machinerie du télésiège : suit la vitesse du câble (rien quand tout est arrêté)
  c.piste(O("machinerie"), 0.4, 0.5, (u) => {
    if (calme(u)) return 0;
    const v = vitesse(d, u);
    const a = am(u);
    if (a === "souvenir") return 0.12;
    if (a === "cabane") return 0;
    return 0.2 * v;
  }, { periode: duree(O("machinerie")) - 0.02 });
  // la nuit au village (S9)
  c.piste(O("nuit"), 0.4, 0.5, (u) => (am(u) === "nuit" ? 0.3 : 0), { periode: duree(O("nuit")) - 0.02 });

  // ---------------------------------------------------------------- les pylônes (clac-clac), calculés
  for (const t of passages(d, 4, 0.1, s(1))) h("clac", t, 0.24, { duck: 0.35 });
  for (const t of passages(d, 12, s(1), cut(d, 1, 4))) h("clac", t, 0.2, { duck: 0.35 });
  for (const t of passages(d, 9, s(3), s(6) - 0.1)) h("clac", t, 0.26, { duck: 0.35 });
  for (const t of passages(d, 9, e.repart7, cut(d, 6, 7))) h("clac", t, 0.22, { duck: 0.35 });
  for (const t of passages(d, 9, s(8), fin, true)) h("clac", t, 0.2, { duck: 0.4 });

  // ---------------------------------------------------------------- S1 : la voix ; la skieuse répond ; l'arrêt en plein ciel
  h("glisse", 0.3, 0.16, { duck: 0.45 });
  h("gresille", e.voix1 - 0.45, 0.26, { duck: 0.35 });
  h("murmure-hp", e.voix1 - 0.1, 0.2, { duck: 0.45, duree: Math.max(0.4, e.si1 - e.voix1) });
  h("frein", e.arret1 - 0.08, 0.45, { duck: 0.2 });
  h("grince-siege", e.arret1 + 0.35, 0.3, { duck: 0.35 });
  h("rafale", e.ciel1 - 0.2, 0.22, { duck: 0.4 });
  // ---------------------------------------------------------------- S2 : personne ne répond ; les moniteurs ; l'autocollant
  h("redemarrage", s(1) - 0.05, 0.22, { duck: 0.4 });
  h("grince-cable", s(1) + 0.5, 0.18, { duck: 0.45 });
  pas(cut(d, 1, 4) + 0.1, cut(d, 1, 4) + 1.0, 0.45, 0.07);
  pas(cut(d, 1, 12) - 0.5, cut(d, 1, 12) + 0.15, 0.4, 0.08);
  h("autocollant", cut(d, 1, 12) + 0.25, 0.34, { duck: 0.3 });
  // ---------------------------------------------------------------- S3 : le souvenir ; l'avalanche
  h("whoosh", s(2) - 0.3, 0.2, { duck: 0.4 });
  h("carillon", s(2) + 0.2, 0.14, { duck: 0.45 });
  h("avalanche", e.av0 - 0.2, 0.48, { duck: 0.2 });
  h("rafale", e.jamais3 - 0.4, 0.2, { duck: 0.4 });
  // ---------------------------------------------------------------- S4 : aujourd'hui ; Léo prend le 9 ; « Tiens-toi bien, champion »
  h("whoosh", s(3) - 0.28, 0.18, { duck: 0.4 });
  h("glisse", s(3) + 0.1, 0.14, { duck: 0.45 });
  h("barre", e.assis4 + 0.55, 0.3, { duck: 0.35 });
  h("gresille", e.tiens4 - 0.45, 0.3, { duck: 0.35 });
  // ---------------------------------------------------------------- S5 : la dernière montée ; le brouillard ; le vent ; les câbles
  h("carillon", s(4) + 0.15, 0.3, { duck: 0.3 });
  pas(e.derniere5 - 0.9, e.assis5 - 0.1, 0.38, 0.08);
  h("barre", e.assis5 + 0.5, 0.3, { duck: 0.35 });
  h("rafale", e.vent5 - 0.3, 0.36, { duck: 0.3 });
  h("grince-cable", e.grincer5 - 0.1, 0.38, { duck: 0.3 });
  h("gresille", e.naie5 - 0.45, 0.32, { duck: 0.35 });
  h("montee", s(5) - 2.3, 0.24, { duck: 0.4 });
  // ---------------------------------------------------------------- S6 : « Papa ? C'est toi ? » ; l'arrêt ; le silence ; « Léo ? »
  h("rafale", s(5) + 0.4, 0.26, { duck: 0.4 });
  h("frein", e.stop6 - 0.03, 0.48, { duck: 0.2 });
  h("grince-siege", e.stop6 + 0.4, 0.34, { duck: 0.35 });
  h("grince-siege", e.stop6 + 2.2, 0.16, { duck: 0.45, duree: Math.max(0.3, calme0 - e.stop6 - 2.2) });
  h("coeur", e.coeur6 - 0.1, 0.3, { duck: 0.35 });
  h("coeur", e.coeur6 + 0.85, 0.26, { duck: 0.4 });
  h("coeur", e.coeur6 + 1.7, 0.22, { duck: 0.4 });
  h("gresille", e.leo6 - 0.45, 0.34, { duck: 0.3 });
  // ---------------------------------------------------------------- S7 : le sommet ; la cabane ; le micro ; la CANNE BLANCHE (STING)
  h("redemarrage", e.repart7 - 0.1, 0.3, { duck: 0.35 });
  pas(cut(d, 6, 7) - 0.1, e.entre7 + 1.4, 0.42, 0.09);
  h("porte", e.entre7 - 0.5, 0.3, { duck: 0.3 });
  h("declic", cut(d, 6, 12) + 0.08, 0.22, { duck: 0.4 });
  h("murmure-hp", cut(d, 6, 12) + 0.25, 0.12, { duck: 0.5, duree: Math.max(0.4, e.contre7 - cut(d, 6, 12) - 0.3) });
  h("radiateur", cut(d, 6, 12) + 0.9, 0.12, { duck: 0.45 });
  h("sting", e.canne7 - 0.42, 0.5, { duck: 0.15 });
  h("coeur", e.chaque7 - 0.1, 0.2, { duck: 0.4 });
  // ---------------------------------------------------------------- S8 : face à face ; la main
  h("declic", E(d).leve8 + 0.2, 0.16, { duck: 0.45 });
  h("radiateur", e.voulait8 + 0.3, 0.1, { duck: 0.5 });
  h("rafale", cut(d, 7, 16) + 0.1, 0.2, { duck: 0.4 });
  h("whoosh", e.main8 - 0.3, 0.12, { duck: 0.45 });
  // ---------------------------------------------------------------- S9 : la descente à deux ; le village ; la cloche
  h("redemarrage", s(8) - 0.05, 0.16, { duck: 0.45 });
  h("cloche", s(8) + 0.4, 0.22, { duck: 0.45 });
  h("barre", cut(d, 8, 8) + 0.1, 0.18, { duck: 0.45 });
  h("cloche", e.et9 + 0.2, 0.2, { duck: 0.45 });
  return valides(c.sons);
}
