/**
 * « Règle n°36 » (regle-laisse) — bande son. Musique de MARQUE (version mélancolique, ../marque), un seul appel, baissée sous la voix : elle se tait quand sa main se referme sur du vide (« J'ai rien senti » : silence complet) et juste avant l'effet.
 * Bruitages synthétisés (video/public/sfx/laisse/, src/audio/synth-laisse.ts), aucun mot ; tout est calé sur `E(d)`.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import type { Donnees } from "../atelier/temps";
import { chef, lire, valides, type Pt } from "../numbers";
import { courbeMarque, musiqueMarque } from "../marque";
import { E, mel, t, type Plan } from "./histoire";
import DUREES from "./durees.json";

const O = (n: string) => `sfx/laisse/${n}.wav`;
const duree = (n: string) => (DUREES as Record<string, number>)[n] ?? 1;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { tinte: 0.66, claque: 0.5, montee: 0.24, dix: 0.44, ouvre: 0.46, rideau: 0.46, velo: 0.44, visse: 0.46, fer: 0.36, claps: 0.34 };
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (x: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (x - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - x) / 0.3)))), pts: Pt[] = [];
  for (let x = 0; x <= fin + 0.05; x += 0.05) pts.push([Math.round(x * 100) / 100, Math.round(g(x) * 1000) / 1000]);
  return pts;
}

export function sonsLaisse(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d as never), fin = d.fin, e = E(d), q = e.c;
  const J = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(n), fin - t0);
    if (dur < 0.06) return;
    c.hit(O(n), t0, Math.min(vol, PLAFOND[n] ?? 0.42), { duck: o.duck ?? 0.5, duree: dur, fade: dur < duree(n) - 0.02 ? 0.08 : 0 });
  };
  const P = (p: Plan): [number, number] => [e.c(p), e.fc(p)];
  /** Des pas réguliers pendant [a, b]. */
  const pas = (a: number, b: number, vol: number, dt = 0.36) => { for (let x = a, k = 0; x < b; x += dt, k++) J(`pas-${1 + (k % 3)}`, x, vol * (k % 2 ? 0.85 : 1)); };
  const sil0 = e.prise + 0.1, sil1 = e.fc("rien") - 0.02, av0 = q("undoigt") - 0.5, av1 = e.un + 0.02;

  // ---------------------------------------------------------------- Musique : elle se tait quand il ne sent plus rien, et juste avant l'effet
  const trous: Array<[number, number]> = [[sil0, sil1], [av0, av1]], base = courbeMarque(fin, trous);
  const tait = (x: number) => { for (const [a, b] of trous) { if (x >= a && x < b) return 0; if (x >= b && x < b + 0.7) return (x - b) / 0.7; if (x < a && x > a - 0.3) return (a - x) / 0.3; } return 1; };
  /** La voix de mamie est plus basse : la musique lui fait de la place (toujours 10 dB de moins que la voix). */
  const place = (x: number) => { const r = (a: number, b: number, v: number) => 1 - (1 - v) * Math.min(1, Math.max(0, (x - a + 0.35) / 0.35), Math.max(0, (b + 0.5 - x) / 0.5)); return Math.min(r(q("tiens"), e.fc("non") - 0.3, 0.4), r(q("cambouis"), q("tiens"), 0.82), r(0, q("cuillere"), 0.94)); };
  musiqueMarque(c, "melancolique", (x) => (x < 1 ? Math.max(0.5, base(x)) : base(x)) * tait(x) * place(x), { duck: 0.6, chute: t(d, 12, 9) }); // chute : la question finale, « Et toi ? »
  // ---------------------------------------------------------------- Ambiances (boucles) : coupées pendant le silence
  const boucle = (n: string, gain: number, pts: Pt[]) => c.piste(O(n), gain, 0.45, (x) => lire(pts, x), { periode: duree(n) - 0.02 });
  boucle("cuisine", 0.5, fenetres([[0, q("panneau"), 0.42], [q("savait"), q("velo0"), 0.3], [q("ans80"), q("courses"), 0.4], [q("vaisselle"), e.prise, 0.4], [q("pardon"), q("undoigt"), 0.42], [q("tiens"), q("lendemain"), 0.34]], fin));
  boucle("rue", 0.5, fenetres([[q("panneau"), q("savait"), 0.42], [q("courses"), q("vaisselle"), 0.4], [q("rue"), q("abonne"), 0.44], [q("demain"), q("question"), 0.4]], fin));
  boucle("garage", 0.5, fenetres([[q("velo0"), q("ans80"), 0.36], [q("lendemain"), q("rue"), 0.4], [q("abonne"), q("demain"), 0.4], [q("question"), fin + 1, 0.4]], fin));
  boucle("four", 0.5, fenetres([[q("savait"), q("rideaux"), 0.34], [e.dix + 0.4, q("lendemain"), 0.3]], fin));

  // ---------------------------------------------------------------- 0 La tasse tient en l'air
  J("tinte", 0, 0.66, { duck: 0.15 }); J("poudre", 0.05, 0.34, { duck: 0.4 }); J("tissu", e.q("tasse", 0.3), 0.14); J("gorgee", e.boit - 0.08, 0.26); J("cuillere", q("cuillere") - 0.02, 0.4, { duck: 0.4, duree: e.fc("cuillere") - q("cuillere") + 0.25 }); J("poudre2", e.q("cuillere", 0.35), 0.24);
  for (let k = 0; k < 5; k++) J(`compte-${k + 1}`, q("compte") + 0.12 + ((e.fc("compte") - q("compte") - 0.47) * (k + 0.55)) / 5, 0.34); J("assiette", e.q("compte", 0.1), 0.16);
  // ---------------------------------------------------------------- 1 La règle : trois « laisse », trois souffles
  J("panneau", q("panneau") - 0.02, 0.32); pas(q("panneau") + 0.3, e.fc("panneau") - 0.2, 0.12); J("sonnette", e.q("panneau", 0.55), 0.12);
  pas(q("laisse1") + 0.05, e.l1 - 0.2, 0.22, 0.32); J("prend", e.l1 - 0.04, 0.4, { duck: 0.4 }); J("valise", e.l1 + 0.2, 0.26); J("poudre", e.l1 + 0.14, 0.34, { duck: 0.45 });
  J("balai", q("laisse2") + 0.04, 0.2, { duree: 0.4 }); J("prend", e.l2 - 0.04, 0.36, { duck: 0.45 }); J("poudre", e.l2 + 0.14, 0.32); J("carton", e.l3 + 0.12, 0.24); J("prend", e.l3 - 0.04, 0.36, { duck: 0.45 }); J("poudre", e.l3 + 0.14, 0.32);
  J("seffrite", e.regardeMains - 0.05, 0.36, { duck: 0.45 }); J("tissu", q("tesmains") + 0.05, 0.14);
  // ---------------------------------------------------------------- 2 Le petit
  J("bonnet", e.bonnet - 0.02, 0.4, { duck: 0.4 }); pas(q("petit") + 0.05, e.bonnet - 0.1, 0.12, 0.3); J("bouchon", e.compote - 0.02, 0.36); J("cartable", e.q("faittout", 0.12), 0.28); J("gorgee", e.compote + 0.3, 0.18); J("vv", e.vv, 0.4, { duck: 0.4 }); J("pas-1", e.vv + 0.38, 0.24); J("pas-2", e.vv + 0.78, 0.26);
  // ---------------------------------------------------------------- 3 Elle savait tout faire
  J("lance", e.lance - 0.05, 0.34); J("attrape", e.rattrape - 0.01, 0.4, { duck: 0.4 }); J("claque", e.claque - 0.02, 0.5, { duck: 0.35 }); J("farine", e.claque + 0.03, 0.26); J("rideau", e.tombe, 0.46, { duck: 0.35 }); J("tringle", e.tombe + 0.05, 0.28); J("tissu", e.tombe + 0.5, 0.18); J("cle", e.q("velo0", 0.02), 0.24); J("chante", e.tourne, 0.4, { duck: 0.45, duree: e.fc("velo0") - e.tourne + 0.2 });
  // ---------------------------------------------------------------- 4 Quatre-vingts ans ; tout le monde est gentil
  J("bougies", e.souffle - 0.12, 0.36, { duck: 0.45 }); J("claps", e.souffle + 0.35, 0.34, { duck: 0.45 }); J("tissu", q("ans80") + 0.1, 0.12);
  e.v.forEach((x, i) => { J("vite", x - 0.3, 0.24); J("pris", x - 0.02, 0.38, { duck: 0.4 }); J("poudre2", x + 0.05, 0.24 - 0.02 * i); });
  J("sac", q("tante") + 0.05, 0.2); J("prend", e.prendT - 0.04, 0.4, { duck: 0.4 }); J("poudre", e.prendT + 0.1, 0.32); J("lance", e.prendT + 0.5, 0.1, { duree: 0.4 });
  J("prend", e.prendV - 0.04, 0.36, { duck: 0.45 }); J("cle", e.prendV + 0.1, 0.16); J("poudre", e.prendV + 0.12, 0.3); pas(e.tourneV + 0.08, e.haut - 0.12, 0.22, 0.24); J("boite", e.haut - 0.03, 0.42, { duck: 0.35 }); J("armoire", e.haut, 0.36, { duck: 0.4 });
  // ---------------------------------------------------------------- 5 On l'effaçait
  J("sac", q("courses") + 0.05, 0.26); J("prend", e.prendC - 0.04, 0.36, { duck: 0.45 }); J("poudre2", e.prendC + 0.08, 0.26); J("eau", q("vaisselle") - 0.05, 0.28); J("prend", e.prendA - 0.04, 0.34, { duck: 0.45 }); J("assiette", e.prendA + 0.06, 0.32); J("poudre2", e.prendA + 0.1, 0.24);
  for (let k = 0; k < 3; k++) J("bouton", q("boutons") + 0.12 + k / 2.4, 0.3); J("tissu", e.q("boutons", 0.5), 0.18); J("poudre2", e.bouton + 0.1, 0.2); J("chaise", q("aidait") + 0.05, 0.2); J("tissu", e.q("aidait", 0.3), 0.2); J("assiette", e.q("aidait", 0.7), 0.2);
  J("foule", q("effacait") - 0.15, 0.3, { duree: e.fc("effacait") - q("effacait") + 0.3 }); pas(q("effacait") + 0.05, e.fc("effacait") - 0.15, 0.18, 0.21); J("assiette", e.q("effacait", 0.3), 0.16); J("seffrite", e.q("effacait", 0.25), 0.26);
  // ---------------------------------------------------------------- 6 Dimanche : une main qui se pose, puis plus rien
  J("tissu", e.pose - 0.3, 0.16); J("nappe", e.pose, 0.34, { duck: 0.35 });
  // ---------------------------------------------------------------- 7 Pardon, merci : deux mots qui tombent par terre
  J("chaise", q("pardon") + 0.06, 0.14); J("bulle", e.pardon - 0.08, 0.36, { duck: 0.45 }); J("tombe", e.pose1 - 0.3, 0.42, { duck: 0.35 }); J("bulle", e.merci - 0.08, 0.34, { duck: 0.45 }); J("tombe2", e.pose2 - 0.3, 0.42, { duck: 0.35 }); J("tissu", e.pose2 + 0.35, 0.12);
  // ---------------------------------------------------------------- 8 Le vélo
  J("vaisselle", e.pousse - 0.02, 0.42, { duck: 0.35 }); J("tissu", e.levee, 0.2); J("velo", e.surTable - 0.03, 0.44, { duck: 0.3 }); J("roue", e.surTable + 0.1, 0.3); J("roue", q("jypas") + 0.1, 0.18); J("renifle", e.baisse + 0.35, 0.24); J("tissu", e.baisse, 0.12); J("yeux", e.yeux, 0.32, { duck: 0.5 });
  // ---------------------------------------------------------------- 9 L'EFFET : tout se rassemble, un doigt, deux, dix
  J("rassemble", q("undoigt") - 0.15, 0.32, { duck: 0.5 }); J("doigt-1", e.un, 0.42, { duck: 0.35 }); J("cle", q("cambouis") + 0.15, 0.16); J("doigt-2", e.deux - 0.02, 0.42, { duck: 0.35 }); J("montee", e.dix - 0.98, 0.24, { duree: 0.96 }); J("dix", e.dix, 0.44, { duck: 0.35 }); J("vague", e.dix + 0.02, 0.32); J("ouvre", e.boite - 0.08, 0.46, { duck: 0.3 });
  // ---------------------------------------------------------------- 10 Pas comme ça
  J("cle", e.donne + 0.1, 0.34, { duck: 0.45 }); J("tissu", e.donne - 0.1, 0.18); J("tape", e.tape - 0.1, 0.42, { duck: 0.35 }); J("rit", e.tape + 0.28, 0.24); J("tape", e.tape2 - 0.1, 0.36, { duck: 0.4 }); J("rit", e.tape2 + 0.25, 0.2); J("roue", q("non") + 0.1, 0.12);
  // ---------------------------------------------------------------- 11 Toute la rue
  J("fer", e.leve, 0.36, { duck: 0.4 }); J("foule", e.q("lendemain", 0.45), 0.36); J("cloche", q("lendemain") + 0.2, 0.14); J("foule", q("rue") + 0.05, 0.34); J("cle", e.q("rue", 0.2), 0.14); J("chaise", e.q("rue", 0.4), 0.14); J("vv", e.q("rue", 0.62), 0.3, { duck: 0.45 }); J("sonnette", e.q("rue", 0.85), 0.14);
  // ---------------------------------------------------------------- 12 Et toi ?
  J("tissu", q("abonne") + 0.02, 0.14); J("visse", e.visse, 0.46, { duck: 0.35 }); J("panneau", e.tournePan, 0.34, { duck: 0.4 }); pas(q("demain") + 0.1, q("question") - 0.1, 0.1); const pr = mel(q("question"), e.fc("question"), 0.36); J("sonnette", pr, 0.2); J("roue", pr - 0.3, 0.14); J("main", e.main, 0.3); J("lueur", t(d, 12, 13), 0.14); J("question", t(d, 12, 17) - 0.05, 0.28);
  void P; return valides(c.sons);
}
