/**
 * Sons du lieu « lycee » (vidéo LeBron, scène 2) — SANS React. Aucune voix, aucune musique, aucun chant articulé : ambiances (façade, gymnase plein ou vide,
 * stade de football, studio), ballon (rebonds et filets détectés sur les trajectoires de histoire.ts), dunks, flashs, bannières, trophées, ralentis.
 * Sons générés par `flock /tmp/sfx.lock npx tsx scripts/gen-sfx-lebron-b.ts` (video/public/sfx/lebron/lycee/).
 */
import type { Son } from "../../../../minuit/sons";
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { PlanLongue } from "../../../longue/contrat";
import type { DonneesConte } from "../../../lib";
import { alea } from "../../outils-b/pure";
import { bouclePro, detecterBalle } from "../../outils-b/sonsOutils";
import { balleGym, etatLbj, tempsDunk2, cfgDunk2 } from "./histoire";

const S = (n: string) => `sfx/lebron/lycee/${n}.wav`;
const A = 0.07;

export function sonsLycee(_r: RecitBlocs, _m: Minutage, plans: PlanMinute<PlanLongue>[], data: DonneesConte): Son[] {
  const ev = data.ev;
  const out: Son[] = [];
  const hit = (n: string, t: number, volume: number, duree?: number) => out.push({ src: S(n), t, volume, duree });
  const fin = plans.find((p) => p.def.id === "s02p16")?.fin ?? ev.lycee_fin;
  const rb = ["rebond-a", "rebond-b", "rebond-c"];
  const ballon = (t0: number, t1: number, vol: number) => {
    const d = detecterBalle((T) => {
      const s = etatLbj(T, ev);
      if (s.balle) return { balle: s.balle, swish: s.swish ?? -1 };
      const b = balleGym(T, ev);
      return { balle: b.balle, swish: b.swish };
    }, t0, t1);
    d.rebonds.forEach((r, i) => hit(rb[i % 3], r.t, vol * (0.55 + 0.45 * r.v), 0.6));
    d.filets.forEach((t) => hit("filet", t - 0.02, vol * 1.5, 0.5));
  };
  const flashs = (t0: number, t1: number, n: number, vol: number, graine: number) => {
    for (let i = 0; i < n; i++) hit("flash", t0 + alea(graine + i * 3.3) * (t1 - t0), vol * (0.5 + 0.5 * alea(graine + i * 7.1)), 0.22);
  };
  const crisse = (t0: number, t1: number, pas: number, vol: number, graine: number) => {
    let k = 0;
    for (let t = t0 + 0.3; t < t1; t += pas * (0.6 + alea(graine + k) * 0.8), k++) hit(k % 2 ? "crissement-a" : "crissement-b", t, vol * (0.6 + 0.4 * alea(graine + k * 5)), 0.6);
  };

  // ------------------------------------------------ s02p1 : la façade l'après-midi
  const tF0 = ev.lycee_s0;
  const tF1 = ev.lycee_gym1 - A;
  out.push(bouclePro(S("oiseaux"), tF0 - 0.3, tF1 + 0.2, 0.16, 0.8, 0.4));
  out.push(bouclePro(S("brouhaha"), tF0 - 0.3, tF1 + 0.2, 0.1, 0.8, 0.4));
  for (let t = tF0 + 0.15, k = 0; t < tF1; t += 0.5, k++) hit(k % 2 ? "pas-allee-a" : "pas-allee-b", t, 0.1, 0.3);

  // ------------------------------------------------ s02p2 à s02p4 : le match (contre-attaque, passe, ralenti)
  const tG0 = ev.lycee_gym1 - A;
  const tG1 = ev.lycee_foot - A;
  out.push(bouclePro(S("salle-pleine"), tG0 - 0.1, tG1 + 0.25, 0.16, 0.3, 0.4));
  out.push(bouclePro(S("foule-match"), tG0 - 0.1, tG1 + 0.25, 0.14, 0.3, 0.4));
  hit("whoosh", tG0 - 0.02, 0.07, 0.5);
  ballon(tG0, ev.lycee_tech - A, 0.16);
  crisse(tG0, ev.lycee_tech - A, 0.55, 0.11, 3);
  hit("dunk", ev.lycee_dunk1 - 0.04, 0.42, 1.7);
  hit("clameur", ev.lycee_dunk1 + 0.05, 0.32, 4.6);
  flashs(ev.lycee_dunk1, ev.lycee_drive, 12, 0.12, 7);
  hit("passe", ev.lycee_passe, 0.2, 0.3);
  hit("applaudissements", ev.lycee_passe + 0.8, 0.14, 2.0);
  // le ralenti : son étiré, ballon au ralenti, filet, clameur
  hit("ralenti", ev.lycee_tech - 0.05, 0.22, 4.2);
  ballon(ev.lycee_tech - A, tG1, 0.13);
  hit("clameur", ev.lycee_swish + 0.1, 0.3, 4.6);
  flashs(ev.lycee_swish, tG1, 8, 0.1, 11);

  // ------------------------------------------------ s02p5 : football américain la nuit
  const tT0 = ev.lycee_foot - A;
  const tT1 = ev.lycee_ban - A;
  out.push(bouclePro(S("stade"), tT0 - 0.1, tT1 + 0.25, 0.2, 0.3, 0.4));
  hit("whoosh", tT0 - 0.02, 0.07, 0.5);
  for (let t = tT0 + 0.1, k = 0; t < tT1; t += 0.29, k++) hit(k % 2 ? "pas-herbe-a" : "pas-herbe-b", t, 0.12, 0.3);
  hit("sifflet", tT0 + 0.15, 0.1, 1.1);
  hit("lancer", ev.lycee_lance - 0.05, 0.16, 0.35);
  hit("reception", ev.lycee_prise, 0.3, 0.6);
  hit("clameur", ev.lycee_prise + 0.15, 0.26, 4.6);

  // ------------------------------------------------ s02p6 et s02p7 : titres, bannières, trophées
  const tB0 = ev.lycee_ban - A;
  const tB1 = ev.lycee_studio - A;
  out.push(bouclePro(S("salle-pleine"), tB0 - 0.1, tB1 + 0.25, 0.16, 0.3, 0.4));
  hit("ovation", tB0 + 0.1, 0.3, 5);
  hit("confettis", tB0 + 0.3, 0.16, 2.2);
  hit("gong-1", ev.lycee_b1, 0.24, 4.6);
  hit("gong-2", ev.lycee_b2, 0.24, 4.6);
  hit("gong-3", ev.lycee_b3, 0.26, 4.6);
  hit("applaudissements", ev.lycee_troph - 0.2, 0.16, 5.4);
  hit("tintement-1", ev.lycee_t1, 0.26, 2.3);
  hit("tintement-2", ev.lycee_t2, 0.26, 2.3);
  hit("tintement-3", ev.lycee_t3, 0.28, 2.3);

  // ------------------------------------------------ s02p8 à s02p10 : studio photo et couverture
  const tS0 = ev.lycee_studio - A;
  const tS1 = ev.lycee_attentes - A;
  out.push(bouclePro(S("studio"), tS0 - 0.1, tS1 + 0.2, 0.16, 0.3, 0.4));
  hit("whoosh", tS0 - 0.02, 0.06, 0.5);
  for (let j = 0; j < 3; j++) for (let t = ev.lycee_studio - j * 0.41; t < ev.lycee_cover2 - A; t += 1.25) if (t >= tS0) hit("declencheur", t, 0.2 - j * 0.03, 0.22);
  hit("cadre", ev.lycee_cadre + 0.4, 0.3, 3.6);
  hit("titre", ev.lycee_chosen - 0.03, 0.34, 3.4);

  // ------------------------------------------------ s02p11 à s02p13 : attentes, recruteurs, dunk au ralenti
  const tA0 = ev.lycee_attentes - A;
  const tA1 = ev.lycee_choix - A;
  out.push(bouclePro(S("salle-pleine"), tA0 - 0.1, tA1 + 0.25, 0.17, 0.3, 0.4));
  out.push(bouclePro(S("foule-match"), tA0 - 0.1, tA1 + 0.25, 0.12, 0.3, 0.4));
  hit("clameur", tA0 + 0.2, 0.26, 4.6);
  flashs(tA0, ev.lycee_scouts, 22, 0.16, 13);
  for (let t = tA0 + 0.25, k = 0; t < ev.lycee_scouts; t += 0.48, k++) hit(k % 2 ? "pas-parquet-a" : "pas-parquet-b", t, 0.1, 0.3);
  hit("stylos", ev.lycee_scouts + 0.4, 0.14, 1.6);
  hit("stylos", ev.lycee_scouts + 1.9, 0.12, 1.6);
  ballon(ev.lycee_scouts - A, ev.lycee_dunk2p - A, 0.12);
  // dunk au ralenti (les impacts suivent le temps ralenti du personnage)
  ballon(ev.lycee_dunk2p - A, tA1, 0.14);
  const d2 = cfgDunk2(ev);
  let tReel = ev.lycee_dunk2p;
  while (tReel < tA1 && tempsDunk2(tReel, ev) < d2.tDunk) tReel += 1 / 60;
  hit("ralenti", ev.lycee_exc + 0.1 - 1.4, 0.22, 4.2);
  hit("dunk", tReel - 0.04, 0.4, 1.7);
  hit("clameur", tReel + 0.25, 0.34, 4.6);
  flashs(tReel, tA1, 14, 0.14, 17);

  // ------------------------------------------------ s02p14 : le gymnase vide
  const tV0 = ev.lycee_choix - A;
  const tV1 = ev.lycee_sortie - A;
  out.push(bouclePro(S("salle-vide"), tV0 - 0.05, tV1 + 0.2, 0.2, 0.2, 0.4));
  hit("grincement", ev.lycee_leve - 0.1, 0.14, 0.8);
  hit("pas-parquet-a", ev.lycee_leve + 0.6, 0.08, 0.3);

  // ------------------------------------------------ s02p15 et s02p16 : la sortie au crépuscule, la caméra monte
  const tN0 = ev.lycee_sortie - A;
  out.push(bouclePro(S("vent-soir"), tN0 - 0.1, fin, 0.16, 0.3, 1.2));
  out.push(bouclePro(S("ville-loin"), tN0 - 0.1, fin, 0.08, 0.3, 1.2));
  for (let t = tN0 + 0.2, k = 0; t < ev.lycee_monte + 0.6; t += 0.52, k++) hit(k % 2 ? "pas-allee-a" : "pas-allee-b", t, 0.1, 0.3);
  hit("whoosh", ev.lycee_2003 - 0.05, 0.08, 0.5);
  out.push({ ...bouclePro(S("foule-loin"), ev.lycee_monte, fin, 0.12, 2.5, 1.0) });
  return out.filter((s) => s.t >= 0 && (s.duree ?? 1) > 0.05);
}
