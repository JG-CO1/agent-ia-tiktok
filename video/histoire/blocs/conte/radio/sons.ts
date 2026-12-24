/**
 * « La radio » (radio) — bande son. Musique de MARQUE (version mélancolique, ../marque), un seul appel ; UNE vraie coupure : elle se tait à la fin de
 * « Tous effacés » et ne revient qu'après « Joyeux anniv, le p'tit ». Bruitages synthétisés (video/public/sfx/radio/, src/audio/synth-radio.ts), aucun mot :
 * tous calés sur les gestes de histoire.ts. Une bande qui sort a toujours la même signature : crantage de papier qui se déroule.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { courbeMarque, musiqueMarque } from "../marque";
import { chef, lire, valides, type Pt } from "../numbers";
import { DUREES } from "./durees";
import { E, f, t, type Donnees } from "./histoire";

const O = (n: string) => `sfx/radio/${n}.wav`;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { gresille: 0.46, eclot: 0.5, boum: 0.42, boite: 0.44, montee: 0.28, onde: 0.44, nuee: 0.32, larsen: 0.1, aiguille: 0.3, allume: 0.4, motif: 0.32, "motif-court": 0.26, coeur: 0.3, etoile: 0.2, frein: 0.32, tourne: 0.34 };

/** Courbe lissée (fondus de 0,3 s) à partir d'intervalles [a, b, gain], échantillonnée tous les 0,05 s. */
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (x: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (x - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - x) / 0.3)))), pts: Pt[] = [];
  for (let x = 0; x <= fin + 0.05; x += 0.05) pts.push([Math.round(x * 100) / 100, Math.round(g(x) * 1000) / 1000]);
  return pts;
}

export function sonsRadio(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d as never), fin = m.duree, e = E(d), q = e.c;
  const H = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const plein = DUREES[n] ?? 1, dur = Math.min(o.duree ?? plein, fin - t0);
    if (dur < 0.06) return;
    c.hit(O(n), t0, Math.min(vol, PLAFOND[n] ?? 0.4), { duck: o.duck ?? 0.5, duree: dur, fade: dur < plein - 0.02 ? 0.08 : 0 });
  };
  const pas = (n: string, x: number, k: number, dt: number, vol: number) => { for (let i = 0; i < k; i++) H(`${n}-${1 + (i % (n === "pas" ? 3 : 2))}`, x + i * dt, vol); };
  const frou = (x: number, vol: number, k = 0) => H(`frou-${1 + (k % 2)}`, x, vol);

  // ---------------------------------------------------------------- Musique : elle se coupe net avant « Joyeux anniv »
  musiqueMarque(c, "melancolique", courbeMarque(fin, [[f(d, 7, 8) - 0.2, f(d, 8, 3) + 0.55]]), { duck: 0.5 });

  // ---------------------------------------------------------------- Ambiances (boucles)
  const boucle = (n: string, gain: number, duck: number, pts: Pt[]) => c.piste(O(n), gain, duck, (x) => lire(pts, x), { periode: DUREES[n] - 0.02 });
  boucle("cuisine", 0.5, 0.45, fenetres([[0.35, q("jure"), 0.4], [q("jure"), q("vieille"), 0.2], [q("vieille"), q("lahaut"), 0.42]], fin));
  boucle("nuit", 0.5, 0.45, fenetres([[q("lahaut"), q("boites"), 0.42], [q("devant"), q("pouce"), 0.36], [q("onde"), q("vallee"), 0.34]], fin));
  boucle("salle", 0.5, 0.45, fenetres([[q("boites"), q("porte"), 0.44], [q("jamais"), e.ouvre, 0.42], [q("memes"), q("onde"), 0.4]], fin));
  boucle("neige", 0.5, 0.45, fenetres([[q("porte"), q("jamais"), 0.5], [q("anniv"), q("devant"), 0.24], [q("pouce"), q("memes"), 0.24]], fin));
  boucle("lueur", 0.5, 0.45, fenetres([[e.ouvre + 0.2, f(d, 7, 8), 0.5], [e.colle, q("micro"), 0.3]], fin));
  boucle("moteur", 0.5, 0.45, fenetres([[q("vallee"), e.freine + 0.4, 0.4], [e.freine + 0.4, q("etreinte") - 0.1, 0.3]], fin));
  boucle("aube", 0.5, 0.45, fenetres([[q("etreinte"), fin, 0.46]], fin));

  // ---------------------------------------------------------------- 1 La radio vient de lire mon message : grésillement coupé net, le papier se déroule
  H("gresille", 0, 0.46, { duck: 0.55 }); H("deroule", 0.03, 0.4, { duck: 0.5 }); H("boum", 0, 0.2); H("inspire", 0.1, 0.2); H("parquet-1", 0.12, 0.2); H("parquet-2", 0.3, 0.16); frou(0.62, 0.16);
  H("aiguille", q("cadran") - 0.05, 0.16, { duree: 0.8 }); H("papier", q("cadran") + 0.3, 0.16); H("whoosh", q("efface0") - 0.12, 0.14); H("tissu", e.montre0 - 0.05, 0.18); H("touche-2", e.montre0 + 0.25, 0.14); H("tissu", e.efface0 + 0.1, 0.12);
  // ---------------------------------------------------------------- 2 Trois heures du mat : les pouces, le nez, la touche qui mange tout
  H("drap", q("jure") + 0.02, 0.16); H("tombe", e.pose3 + 0.24, 0.34); H("soupir", e.pose3 + 0.5, 0.14); H("tissu", e.pose3 + 0.85, 0.12);
  { const n = 12, a = e.tape, dt = (e.tapeFin - e.tape) / n; for (let i = 0; i < n; i++) H(`touche-${1 + ((i * 2) % 3)}`, a + i * dt, 0.2 + 0.04 * (i % 2)); }
  H("drap", q("hesite") + 0.05, 0.14); H("coeur", q("hesite") + 0.25, 0.2); H("inspire", t(d, 1, 12) + 0.35, 0.12);
  { const n = 12, dt = (e.mangeFin - e.mange) / n; for (let i = 0; i < n; i++) H("efface", e.mange + i * dt, 0.26); } [0, 1, 2].forEach((i) => H("eteint", e.mange + 0.25 + i * 0.28, 0.16));
  H("drap", e.cache - 0.05, 0.22); H("oreiller", e.cache + 0.2, 0.34); H("tombe", e.cache + 0.6, 0.16); for (let i = 0; i < 4; i++) H("oreiller", e.cache + 0.42 + i * 0.185, 0.12);
  // ---------------------------------------------------------------- 3 La vieille radio s'allume toute seule
  H("grince", q("vieille") + 0.5, 0.1); H("tasse", q("vieille") + 0.1, 0.1); H("allume", e.allume - 0.01, 0.4, { duck: 0.55 }); H("aiguille", e.aiguille - 0.05, 0.3); pas("parquet", e.entreC - 0.1, 4, 0.24, 0.16); H("inspire", e.fige - 0.05, 0.16); H("tissu", e.fige, 0.12); H("coeur", t(d, 2, 14), 0.16);
  H("papier", q("annonce") + 0.35, 0.12); H("deroule", e.sort - 0.02, 0.36); pas("parquet", e.sort - 0.6, 3, 0.26, 0.12); frou(e.sort + 0.7, 0.14, 1);
  // ---------------------------------------------------------------- 4 Ça venait de là-haut
  H("porte", q("lahaut") - 0.05, 0.26, { duree: 0.9 }); pas("parquet", q("lahaut") + 0.05, 3, 0.18, 0.16); frou(e.dehors + 0.05, 0.26); H("deroule-court", e.dehors, 0.18); H("nuee", q("station") - 0.1, 0.28, { duree: 2.0 }); H("etoile", q("station") + 0.7, 0.14); H("whoosh", q("station") - 0.12, 0.16);
  H("chaine", q("velo") - 0.05, 0.26); frou(q("velo") + 0.3, 0.16); frou(q("velo") + 0.95, 0.14, 1); H("inspire", q("velo") + 0.6, 0.12);
  // ---------------------------------------------------------------- 5 Des boîtes jusqu'au plafond. Une dame
  H("porte", e.pousse - 0.12, 0.32); pas("parquet", e.pousse + 0.2, 5, 0.24, 0.14); H("inspire", e.leveT + 0.1, 0.18); H("whoosh", e.leveT + 0.2, 0.14); H("etoile", t(d, 4, 4), 0.14); frou(t(d, 4, 5), 0.12); H("descend", t(d, 4, 6), 0.16);
  H("roule", e.glisse - 0.1, 0.32); H("bois", e.glisse + 1.55, 0.2); H("tissu", e.descend - 0.1, 0.12);
  frou(q("ecrivent") + 0.3, 0.12, 1); H("page", t(d, 4, 17), 0.14); H("descend", e.prend - 0.85, 0.24); H("papier", e.prend - 0.02, 0.28); H("etiquette", e.montreB, 0.14); frou(e.montreB + 0.35, 0.1);
  H("deroule-court", e.lit - 0.02, 0.24); H("etoile", e.sourit + 0.1, 0.14); H("page", e.range, 0.22); H("bois", e.range + 0.42, 0.22);
  // ---------------------------------------------------------------- 6 On se parle plus depuis un an. Rien.
  H("whoosh", q("porte") - 0.14, 0.14); H("soupir", q("porte") + 0.55, 0.14); H("tissu", t(d, 5, 9), 0.12); H("soupir", t(d, 5, 12) + 0.25, 0.1); H("tissu", e.baisse + 0.1, 0.12); H("touche-3", e.baisse + 0.5, 0.12); H("coeur", e.rien - 0.1, 0.24); H("coeur", e.rien + 0.75, 0.18);
  H("tissu", e.regard - 0.1, 0.14); H("etiquette", e.regard + 0.4, 0.1);
  // ---------------------------------------------------------------- 7 Une boîte devant moi, mon prénom dessus
  pas("parquet", e.apporte - 0.05, 4, 0.2, 0.18); H("papier", e.apporte + 0.25, 0.16); H("boite", e.pose - 0.01, 0.44, { duck: 0.5 }); H("papier", e.pose + 0.15, 0.2); H("etiquette", t(d, 6, 12) + 0.1, 0.14); H("tissu", e.main - 0.3, 0.12); H("bois", e.main + 0.08, 0.16); H("coeur", t(d, 6, 15), 0.22);
  // ---------------------------------------------------------------- 8 Trois cent douze messages : montée, un souffle de silence, puis tout s'envole
  H("montee", e.ouvre - 1.42, 0.28, { duree: 1.27 }); H("eclot", e.ouvre, 0.5, { duck: 0.55 }); H("boum", e.ouvre, 0.3); H("inspire", e.ouvre + 0.1, 0.16); H("nuee", e.ouvre + 0.5, 0.32); [0.25, 0.6, 1.0, 1.4].forEach((x, i) => frou(e.ouvre + x, 0.2 - 0.02 * i, i)); H("nuee", e.haut + 0.35, 0.3, { duree: 2.3 }); H("whoosh", e.haut - 0.05, 0.16); [0.2, 0.9, 1.6, 2.2].forEach((x, i) => frou(e.haut + x, 0.13, i)); H("motif-court", t(d, 7, 7) - 0.05, 0.16);
  // ---------------------------------------------------------------- 9 Joyeux anniv, le p'tit (silence de musique). J'ai pas osé. Tu m'manques
  H("papier", q("anniv") + 0.03, 0.14); H("souffle", e.souffle - 0.18, 0.34); H("eteint", e.souffle + 0.2, 0.12); H("soupir", e.souffle + 0.85, 0.12);
  H("grince", q("devant") + 0.4, 0.1); H("coeur", t(d, 8, 9) - 0.2, 0.18); H("tissu", e.front - 0.05, 0.16); H("bois", e.front + 0.42, 0.2); H("deroule-court", e.front - 0.18, 0.2);
  H("deroule-court", q("pouce") + 0.02, 0.18); H("coeur", q("pouce") + 0.1, 0.24); H("soupir", e.ferme + 0.15, 0.14);
  // ---------------------------------------------------------------- 10 Les mêmes mots
  frou(q("memes") - 0.1, 0.2); frou(q("memes") + 0.45, 0.16, 1); H("page", e.colle - 0.5, 0.18); H("etiquette", e.colle - 0.02, 0.32); H("motif", e.colle + 0.02, 0.3, { duck: 0.45 }); H("etoile", e.colle + 0.06, 0.18);
  pas("parquet", e.monteMic - 0.4, 3, 0.22, 0.18); H("bois", e.monteMic + 0.28, 0.28); H("micro", e.prendMic - 0.03, 0.34); H("larsen", e.prendMic + 0.2, 0.08); H("inspire", e.prendMic + 0.3, 0.24);
  H("declic", e.rouge - 0.02, 0.4); H("deroule-court", e.rouge + 0.12, 0.2); H("coeur", e.rouge + 0.35, 0.18); H("onde", e.onde - 0.06, 0.44, { duck: 0.5 }); H("nuee", e.onde + 0.2, 0.18, { duree: 1.6 });
  // ---------------------------------------------------------------- 11 Dans la vallée
  H("passe", q("vallee") - 0.05, 0.28); H("onde", e.arrive - 0.15, 0.22, { duree: 1.8 }); frou(t(d, 10, 4), 0.14); H("allume", e.radioK - 0.02, 0.28, { duree: 0.8 }); H("deroule-court", e.radioK + 0.08, 0.28); H("inspire", e.radioK + 0.3, 0.16);
  H("frein", e.freine - 0.03, 0.32); H("tourne", e.tourne - 0.02, 0.34); frou(e.tourne + 0.35, 0.18); frou(e.tourne + 0.8, 0.14, 1);
  // ---------------------------------------------------------------- 12 L'aube, et toi ?
  pas("pas", e.serre - 0.45, 2, 0.2, 0.2); H("tissu", e.serre - 0.02, 0.3); H("oreiller", e.serre, 0.2); H("inspire", e.serre + 0.3, 0.14); H("motif-court", e.serre + 0.1, 0.22);
  H("bois", q("question") + 0.05, 0.12); H("aiguille", q("question") + 0.1, 0.08, { duree: 0.5 });
  for (let k = 0; k < 2; k++) for (let i = 0; i < 3; i++) H(`point-${i + 1}`, e.points + k * 1.35 + i * 0.24 + 0.03, 0.26 - 0.03 * k);
  return valides(c.sons);
}
