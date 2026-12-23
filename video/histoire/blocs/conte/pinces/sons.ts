/**
 * « Gaston » (pinces) — bande son. Musique de MARQUE (version mélancolique, ../marque), un seul appel, deux creux (jamais vides) : le suspense de la
 * pince jusqu'au silence d'après l'explosion, puis « une seule oreille » jusqu'à « Gaston ». Bruitages synthétisés (video/public/sfx/pinces/,
 * src/audio/synth-pinces.ts), aucun mot : tous calés sur les événements de histoire.ts.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { cut, t, type Donnees } from "../atelier/temps";
import { courbeMarque, musiqueMarque } from "../marque";
import { chef, duree, lire, valides, type Pt } from "../numbers";
import { E, FORAIN_VIENT, LENNY_FOIRE, MALO_FILE, MALO_FOIRE, pas } from "./histoire";

const O = (n: string) => `sfx/pinces/${n}.wav`;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { [O("explosion")]: 0.5, [O("avalanche")]: 0.36, [O("montee")]: 0.3, [O("motif")]: 0.36, [O("cable")]: 0.3, [O("treuil")]: 0.3, [O("coeur")]: 0.32, [O("demarre")]: 0.24, [O("notif")]: 0.2, [O("craque-2")]: 0.34, [O("couine")]: 0.36 };

/** Courbe lissée (fondus de 0,3 s) à partir d'intervalles [a, b, gain], échantillonnée tous les 0,05 s. */
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (x: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (x - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - x) / 0.3))));
  const pts: Pt[] = [];
  for (let x = 0; x <= fin + 0.05; x += 0.05) pts.push([Math.round(x * 100) / 100, Math.round(g(x) * 1000) / 1000]);
  return pts;
}

export function sonsPinces(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d as never), fin = m.duree, e = E(d), q = e.c;
  const H = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    const src = O(n);
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(src), fin - t0);
    if (dur < 0.06) return;
    c.hit(src, t0, Math.min(vol, PLAFOND[src] ?? 0.4), { duck: o.duck ?? 0.5, duree: dur, fade: dur < duree(src) - 0.02 ? 0.08 : 0 });
  };
  const marche = (P: number[], a: number, b: number, vol: number) => P.filter((x) => x > a && x < b).forEach((x, k) => H(`pas-${1 + (k % 3)}`, x, vol));
  const creuser = (a: number, b: number, vol: number) => { for (let x = a, k = 0; x < b; x += 0.52, k++) { H(`creuse-${1 + (k % 2)}`, x, vol); if (k % 2) H(`pouf-${1 + (k % 3)}`, x + 0.3, vol * 0.8); } };

  // ---------------------------------------------------------------- Musique
  musiqueMarque(c, "melancolique", courbeMarque(fin, [[e.monte, e.couine + 0.5], [e.oreille - 0.1, e.comprend - 0.15]]), { duck: 0.5 });

  // ---------------------------------------------------------------- Ambiances (boucles)
  const boucle = (n: string, gain: number, duck: number, pts: Pt[]) => c.piste(O(n), gain, duck, (x) => lire(pts, x), { periode: duree(O(n)) - 0.02 });
  boucle("foire", 0.5, 0.45, fenetres([[0, q("foire"), 0.16], [q("foire"), q("vitre"), 0.34], [q("vitre"), q("meme"), 0.18], [q("meme"), q("piece"), 0.1], [q("piece"), e.monte, 0.18], [e.monte, e.boum - 0.35, 0.06], [q("lui"), q("vendu"), 0.1], [q("pourquoi"), q("nuit"), 0.12], [q("dormais"), q("eteint"), 0.12]], fin));
  boucle("machine", 0.5, 0.45, fenetres([[0, q("foire"), 0.24], [q("foire"), q("vitre"), 0.08], [e.vitre, q("forain"), 0.22], [q("forain"), q("meme"), 0.12], [q("meme"), q("piece"), 0.24], [q("joue"), e.boum - 0.35, 0.28]], fin));
  boucle("ete", 0.5, 0.45, fenetres([[q("vendu"), q("pourquoi"), 0.34]], fin));
  boucle("chambre", 0.5, 0.45, fenetres([[q("nuit"), q("dormais"), 0.3], [q("eteint"), fin, 0.24]], fin));

  // ---------------------------------------------------------------- 1 Il veut pas sortir
  H("toc-1", 0, 0.38, { duck: 0.5 }); H("creuse-1", 0.02, 0.34);
  for (let k = 1; k < 6; k++) H(k % 2 ? "toc-2" : "toc-1", k * 0.242, 0.3 - 0.02 * k);
  creuser(0.5, q("colle"), 0.24); H("servo", 0.35, 0.2);
  H("tissu", q("colle") + 0.05, 0.18); H("whoosh", q("colle") + 0.95, 0.2); H("pouf-1", q("colle") + 1.3, 0.32); H("pouf-3", q("colle") + 1.62, 0.2);
  // ---------------------------------------------------------------- 2 La fête foraine
  H("whoosh", q("foire") - 0.16, 0.16);
  marche(pas(LENNY_FOIRE(d), 0.88), q("foire") - 0.05, q("telephone"), 0.24); marche(pas(MALO_FOIRE(d), 0.62), q("foire") - 0.05, q("telephone"), 0.13);
  H("moufle", e.lache, 0.2);
  H("notif", q("telephone") + 0.1, 0.2); marche(pas(MALO_FILE(d), 0.62), q("telephone"), e.plonge, 0.16);
  H("trappe", e.plonge, 0.32); H("tissu", e.plonge + 0.25, 0.2); H("trappe", e.plonge + 0.9, 0.22, { duree: 0.6 }); H("notif", t(d, 1, 14) + 0.2, 0.14); H("creuse-2", e.plonge + 1.05, 0.18);
  // ---------------------------------------------------------------- 3 Derrière la vitre
  H("tissu", e.retourne - 0.05, 0.2); H("pas-2", e.retourne + 0.1, 0.22); H("coeur", e.retourne + 0.45, 0.28); H("tel-neige", e.tombe + 0.5, 0.34);
  H("whoosh", e.vitre - 0.12, 0.18); H("moufle", e.vitre + 0.06, 0.26); H("souffle", e.vitre + 0.35, 0.14);
  e.toc.forEach((x, k) => H(`toc-${1 + (k % 2)}`, x - 0.01, 0.38));
  H("moufle", e.moufle + 0.22, 0.24); H("souffle", e.finChut - 0.05, 0.2); H("tissu", e.finChut + 0.15, 0.12);
  // ---------------------------------------------------------------- 4 Il creuse
  creuser(q("creuse") + 0.05, q("cherche"), 0.3); creuser(q("cherche") + 0.1, q("forain") - 0.4, 0.24);
  marche(pas(FORAIN_VIENT(d), 1.02), q("forain") - 0.2, q("meme"), 0.24); creuser(q("forain") + 0.5, q("meme"), 0.09);
  // ---------------------------------------------------------------- 5 Tous les soirs
  H("flash", q("meme") - 0.5, 0.22); H("servo", q("meme") + 0.08, 0.26); H("clac", e.lacheG - 0.04, 0.28); H("pouf-3", e.lacheG + 0.32, 0.32);
  e.pieces.forEach((x, k) => { H(`piece-${1 + (k % 2)}`, x - 0.08, 0.38, { duck: 0.4 }); H("piece-pose", x - 0.36, 0.1); });
  H("joystick", q("rienVu") + 0.15, 0.2); H("servo", q("rienVu") + 0.3, 0.16); H("notif", t(d, 5, 9) - 0.05, 0.2);
  // ---------------------------------------------------------------- 6 Une seule pièce
  H("tissu", e.ouvreMain - 0.3, 0.2); H("piece-pose", e.ouvreMain - 0.05, 0.26); H("coeur", e.seule + 0.4, 0.18);
  H("piece-1", e.glisse - 0.08, 0.38, { duck: 0.4 }); H("demarre", e.glisse + 0.35, 0.24); H("joystick", e.joystick, 0.34); H("servo", e.joystick + 0.08, 0.3); H("joystick", e.joystick + 0.62, 0.22);
  // ---------------------------------------------------------------- 7 Elle descend
  H("treuil", q("descend") + 0.1, 0.3); H("coeur", q("descend") + 0.35, 0.2); H("coeur", q("descend") + 1.15, 0.24);
  H("clac", e.chope - 0.02, 0.4, { duck: 0.35 }); H("capuche", e.chope + 0.03, 0.32); H("tissu", e.chope + 0.35, 0.18);
  H("treuil", e.monte, 0.26); H("cable", e.monte + 0.25, 0.28); [0.35, 0.7, 1.05].forEach((x, k) => H(`creuse-${1 + (k % 2)}`, e.monte + x, 0.18));
  e.allez.forEach((x, k) => { H("coeur", x - 0.05, 0.24 + 0.04 * k); H("joystick", x + 0.05, 0.2 + 0.03 * k); });
  // montée coupée net, puis un souffle de silence juste avant l'explosion
  H("montee", e.boum - 2.1 - 0.16, 0.3, { duck: 0.5 });
  H("craque-1", e.craque - 0.02, 0.34); H("craque-2", (e.craque + e.boum) / 2, 0.34, { duree: Math.max(0.2, (e.boum - e.craque) / 2 - 0.12) }); H("cable", e.craque + 0.05, 0.28, { duree: Math.max(0.3, e.boum - e.craque - 0.22) });
  // ---------------------------------------------------------------- 8 Tout pète
  H("explosion", e.boum - 0.01, 0.5, { duck: 0.45, duree: 2.0 });
  H("avalanche", e.boum + 0.35, 0.34, { duree: Math.max(0.6, q("partout") - e.boum - 0.35) }); H("pluie-verre", e.boum + 0.3, 0.2, { duree: Math.max(0.6, q("partout") - e.boum - 0.2) });
  // le silence : deux poufs… et une peluche couine
  H("pouf-1", q("partout") + 0.12, 0.16); H("pouf-2", q("partout") + 0.42, 0.12); H("couine", e.couine - 0.04, 0.36, { duck: 0.25 });
  // ---------------------------------------------------------------- 9 Au milieu, lui
  H("creuse-1", e.sort - 0.12, 0.3); H("pouf-2", e.sort + 0.28, 0.26); H("pouf-3", e.sort + 0.5, 0.2); H("whoosh", e.tend - 0.08, 0.18); H("moufle", e.tend + 0.35, 0.18);
  H("tissu", e.oreille + 0.15, 0.12); H("coeur", e.oreille + 0.7, 0.24);
  H("motif", e.comprend + 0.02, 0.36, { duck: 0.42 }); H("coeur", e.comprend + 0.5, 0.26); H("renifle", e.comprend + 1.0, 0.16);
  // ---------------------------------------------------------------- 10 La brocante
  H("flash", q("vendu") - 0.52, 0.24); H("tissu", q("vendu") + 0.35, 0.14); H("moufle", e.pose, 0.3); H("tissu", e.pose + 0.4, 0.14); H("coeur", e.prend + 0.15, 0.16);
  H("piece-tourne", q("deuxEuros") + 0.0, 0.34, { duck: 0.4 }); H("whoosh", e.grand - 0.1, 0.12); H("tissu", e.grand + 0.02, 0.2);
  // ---------------------------------------------------------------- 11 Pourquoi t'as rien dit
  H("pas-1", q("pourquoi") + 0.08, 0.2); H("tissu", q("pourquoi") + 0.3, 0.16); H("renifle", t(d, 11, 7) + 0.4, 0.18); H("coeur", e.parceQue - 0.2, 0.22);
  H("whoosh", q("nuit") - 0.14, 0.12); H("notif", q("nuit") + 0.3, 0.12); H("lit", q("nuit") + 0.55, 0.16, { duree: 0.7 });
  H("tissu", e.donne, 0.2); H("moufle", e.donne + 0.42, 0.24); H("motif-court", t(d, 11, 18) + 0.1, 0.24); H("renifle", e.donne + 1.0, 0.14);
  // ---------------------------------------------------------------- 12 Le câlin, puis le soir
  H("tissu", q("calin") + 0.02, 0.28); H("moufle", q("calin") + 0.25, 0.26); H("tissu", e.serre, 0.24); H("coeur", e.serre + 0.35, 0.28); H("renifle", t(d, 12, 6) + 0.15, 0.14);
  H("lit", q("eteint") + 0.05, 0.2); H("eteint", e.noir - 0.01, 0.36, { duck: 0.4 }); H("tissu", e.noir + 0.35, 0.16);
  H("lit", q("milieu") + 0.05, 0.26); H("tissu", t(d, 12, 17) - 0.05, 0.18); H("motif-court", t(d, 12, 19) + 0.35, 0.2); H("souffle", e.dort + 0.1, 0.18); H("souffle", e.dort + 1.4, 0.14);
  // ---------------------------------------------------------------- 13 Et toi ?
  H("whoosh", q("question") - 0.1, 0.1); H("souffle", q("question") + 0.55, 0.14); H("motif", t(d, 13, 6) - 0.1, 0.34, { duck: 0.42 }); H("souffle", q("question") + 2.3, 0.1);
  void cut;
  return valides(c.sons);
}
