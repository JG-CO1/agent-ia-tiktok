/**
 * « Règle n°20 » (cava) — bande son. Musique de MARQUE mélancolique (../marque), un seul appel, sous la voix, avec deux creux : de « dessous… » à la
 * réponse de Sami, puis juste avant l'explosion (les ambiances se taisent aussi : un vrai trou d'air). Bruitages synthétisés (video/public/sfx/cava/,
 * src/audio/synth-cava.ts) calés sur les gestes visibles : porcelaine qui court, scotch, agrafes, cuir, soudure d'or, déflagration, éclats qui retombent.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { chef, duree, lire, valides, type Pt } from "../numbers";
import { courbeMarque, musiqueMarque } from "../marque";
import { E, N, t as mot } from "./histoire";

const O = (n: string) => `sfx/cava/${n}.wav`;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { [O("explosion")]: 0.56, [O("retombee")]: 0.34, [O("montee")]: 0.28, [O("soudure")]: 0.34, [O("fissure")]: 0.36, [O("fissure-longue")]: 0.34, [O("gant-arrache")]: 0.42, [O("agrafe")]: 0.42, [O("coeur")]: 0.34, [O("carillon")]: 0.26, [O("vide")]: 0.24, [O("suspendu")]: 0.3 };
/** Courbe lissée (fondus de 0,3 s) à partir d'intervalles [a, b, gain], échantillonnée tous les 0,05 s. */
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (t: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (t - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - t) / 0.3))));
  const pts: Pt[] = [];
  for (let t = 0; t <= fin + 0.05; t += 0.05) pts.push([Math.round(t * 100) / 100, Math.round(g(t) * 1000) / 1000]);
  return pts;
}

export function sonsCava(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = N({ data }), c = chef(m, d), fin = d.fin, e = E(d), q = e.c;
  const H = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    const src = O(n);
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(src), fin - t0);
    if (dur < 0.06) return;
    c.hit(src, t0, Math.min(vol, PLAFOND[src] ?? 0.4), { duck: o.duck ?? 0.5, duree: dur, fade: dur < duree(src) - 0.02 ? 0.08 : 0 });
  };
  // ---------------------------------------------------------------- Musique
  musiqueMarque(c, "melancolique", courbeMarque(fin, [[q.s6p2 + 0.1, q.s7p3 + 0.2], [q.s10p1 - 0.5, e.boum + 0.9]]), { duck: 0.5 });
  // ---------------------------------------------------------------- Ambiances (boucles) ; tout se tait avant l'explosion
  const boucle = (n: string, gain: number, duck: number, pts: Pt[]) => c.piste(O(n), gain, duck, (x) => lire(pts, x), { periode: duree(O(n)) - 0.02 });
  boucle("rue-soir", 0.5, 0.4, fenetres([[0, q.s3p1, 0.26], [q.s4p1, q.s4p3, 0.24], [q.s5p1, q.s5p2, 0.2]], fin));
  boucle("classe", 0.5, 0.4, fenetres([[q.s3p1, q.s3p2, 0.12], [q.s3p2, q.s4p1, 0.26], [q.s4p3, q.s5p1, 0.12], [q.s5p3, q.s6p1, 0.12]], fin));
  boucle("cuisine-nuit", 0.5, 0.45, fenetres([[q.s6p1, q.s6p2, 0.22], [q.s6p2, q.s8p1, 0.3], [q.s8p1, q.s9p1, 0.24], [q.s9p1, q.s10p1 - 0.2, 0.2], [q.s10p3 + 0.4, q.s11p1, 0.2]], fin));
  boucle("parc", 0.5, 0.4, fenetres([[q.s5p2, q.s5p3, 0.28], [q.s11p1, fin, 0.26]], fin));

  // ---------------------------------------------------------------- 1 La joue
  H("fissure", 0, 0.36, { duck: 0.35 });
  H("tesson", 1.05, 0.2);
  H("fissure-2", 0.48, 0.24);
  H("sursaut", e.sursaut + 0.02, 0.26);
  H("fissure-2", e.sursaut + 0.18, 0.3);
  // ---------------------------------------------------------------- 2 La règle
  H("whoosh", q.s2p1 - 0.15, 0.14);
  H("pas", q.s2p1 + 0.2, 0.12);
  H("whoosh", q.s2p1 + 1.15, 0.12);
  H("fissure", e.ment - 0.04, 0.34, { duck: 0.4 });
  H("eclats", e.ment + 0.45, 0.2);
  H("doigt", e.doigt - 0.03, 0.36);
  H("tesson", e.pose - 0.02, 0.36, { duck: 0.35 });
  H("cuir", e.pris - 0.1, 0.1);
  H("tesson-2", e.pris + 0.08, 0.16, { duree: 0.4 });
  // ---------------------------------------------------------------- 3 Le scotch, les agrafes
  H("clochette", q.s3p1 - 0.05, 0.22);
  H("doigt", e.oreille - 0.02, 0.32);
  H("sursaut", e.oreille + 0.12, 0.14);
  H("scotch", e.colle - 0.28, 0.4, { duck: 0.35 });
  H("craie", q.s3p2 - 0.02, 0.22);
  H("agrafe", e.clac1 - 0.02, 0.42, { duck: 0.3 });
  H("eclats", e.clac1 + 0.06, 0.1, { duree: 0.6 });
  H("agrafe", e.clac2 - 0.02, 0.42, { duck: 0.3 });
  H("whoosh", q.s3p3 - 0.12, 0.13);
  [0, 0.09, 0.19, 0.28].forEach((x, k) => H("cuir", e.pouces - 0.08 + x, 0.07 - 0.01 * k, { duree: 0.25 }));
  H("fissure-2", e.pouces + 0.55, 0.13);
  // ---------------------------------------------------------------- 4 Sami
  H("pas", q.s4p1 + 0.05, 0.24);
  H("whoosh", e.loupe - 0.35, 0.13);
  H("pose", e.arrive + 0.25, 0.18);
  H("cuir", q.s4p2 + 0.02, 0.2);
  H("pose", e.clin, 0.22);
  H("crepe", e.crepe1 - 0.06, 0.32);
  H("crepe", e.crepe2 - 0.06, 0.28);
  H("cuir", e.crepe2 + 0.35, 0.16);
  // ---------------------------------------------------------------- 5 Les gants
  H("cuir", q.s5p1 + 0.15, 0.28);
  H("cuir", e.serre - 0.05, 0.34);
  H("cuir", e.serre + 0.62, 0.26);
  H("eau", q.s5p2 - 0.02, 0.32);
  H("fourchette", e.fourchette - 0.12, 0.3);
  H("cuir", e.fourchette + 0.5, 0.16);
  H("cuir", e.style - 0.2, 0.22);
  H("pose", e.style + 0.05, 0.2);
  // ---------------------------------------------------------------- 6 Le gant arraché
  H("sprint", q.s6p1 - 0.05, 0.26, { duree: 0.85 });
  H("cuir", e.agrippe - 0.05, 0.32);
  H("cuir-tire", e.cede - 1.42, 0.36, { duck: 0.4 });
  H("gant-arrache", e.cede - 0.13, 0.42, { duck: 0.3 });
  H("recul", e.cede + 0.05, 0.26);
  H("tesson-2", q.s6p2 + 0.02, 0.18);
  H("suspendu", q.s6p2 + 0.05, 0.26, { duree: 2.6 });
  H("coeur", q.s6p2 + 0.9, 0.3);
  H("scotch-court", mot(d, 5, 12) - 0.12, 0.2);
  H("coeur", q.s6p2 + 1.95, 0.3);
  H("doigt", e.bout, 0.3);
  H("tesson", e.bout + 0.55, 0.28);
  H("cuir", q.s6p3 + 0.35, 0.14);
  // ---------------------------------------------------------------- 7 Depuis quand ?
  H("coeur", q.s7p1 + 0.05, 0.3);
  H("etreinte", e.manche - 0.02, 0.24, { duree: 0.7 });
  H("fissure-2", e.manche + 0.15, 0.28);
  H("cuir", e.col - 0.05, 0.22);
  H("fissure-longue", e.col + 0.12, 0.32, { duck: 0.4 });
  H("coeur", q.s7p2 + 0.12, 0.3);
  H("vide", q.s7p3 - 0.1, 0.24, { duck: 0.35 });
  H("renifle", mot(d, 6, 28) + 0.35, 0.18);
  // ---------------------------------------------------------------- 8 La vérité
  H("pas", e.pas8 - 0.02, 0.24, { duree: 0.9 });
  H("renifle", q.s8p2 - 0.35, 0.2, { duree: 0.6 });
  H("coeur", mot(d, 7, 12) + 0.25, 0.2);
  H("soudure", e.or0 - 0.05, 0.34, { duck: 0.35 });
  H("or", e.or1 - 0.05, 0.28);
  // ---------------------------------------------------------------- 9 Moi non plus
  H("tremble", q.s9p1 + 0.15, 0.3, { duck: 0.4 });
  H("fissure-2", e.tremble + 0.85, 0.22);
  H("coeur", q.s9p1 + 1.3, 0.3);
  H("tremble", q.s9p2 + 0.05, 0.22, { duck: 0.55 });
  H("fissure-longue", e.lueur - 0.1, 0.3, { duck: 0.45, duree: 1.35 });
  H("montee", e.boum - 2.02 - 0.16, 0.28, { duck: 0.4 });
  // ---------------------------------------------------------------- 10 Tout a pété (0,16 s de silence, puis tout)
  H("explosion", e.boum - 0.005, 0.56, { duck: 0.2 });
  H("whoosh", e.boum + 0.08, 0.3, { duck: 0.3 });
  H("papier", e.boum + 0.2, 0.22);
  H("suspendu", e.boum + 0.55, 0.3, { duck: 0.4 });
  H("lampe", e.boum + 0.75, 0.22);
  H("retombee", mot(d, 9, 5) + 0.35, 0.3, { duck: 0.45 });
  H("eclats", q.s10p2 + 0.5, 0.2);
  H("tesson", mot(d, 9, 13) + 0.1, 0.14);
  H("sursaut", mot(d, 9, 15) - 0.12, 0.16);
  H("genoux", e.genoux + 0.33, 0.38);
  H("craque-pas", e.court + 0.1, 0.3);
  H("craque-pas", e.court + 0.36, 0.3);
  H("craque-pas", e.court + 0.6, 0.26);
  H("etreinte", e.court + 0.8, 0.4, { duck: 0.35 });
  H("renifle", e.serreFort + 0.55, 0.24);
  H("tesson-2", e.serreFort + 0.85, 0.12);
  // ---------------------------------------------------------------- 11 Trop grands
  H("pas", q.s11p1 + 0.1, 0.2);
  H("gants-geants", e.montre - 0.1, 0.32);
  H("gants-geants", e.montre + 0.5, 0.24);
  H("cuir", e.touche - 0.3, 0.24);
  H("gants-geants", e.touche - 0.04, 0.2, { duree: 0.2 });
  H("or", e.rien + 0.05, 0.24);
  // ---------------------------------------------------------------- 12 Et toi ?
  H("whoosh", q.s12p1 - 0.12, 0.14);
  H("pose", e.montre21 - 0.05, 0.2);
  H("carillon", q.s12p2 - 0.05, 0.22);
  H("fente", e.ecran - 0.02, 0.34, { duck: 0.2 });
  return valides(c.sons);
}
