/**
 * « J'ai vendu mon dimanche » (horlogerie-heures) — bande son. Musique de MARQUE (version mélancolique, ../marque), un seul appel, baissée sous la voix : elle s'efface quand la porte
 * s'ouvre sur personne, se TAIT quand les deux petites mains se posent (il ne reste que les horloges, avant « Bonjour »), murmure sous le frère de lumière, puis s'ouvre avec le dernier bocal.
 * Bruitages synthétisés (video/public/sfx/horlogerie/, src/audio/synth-horlogerie.ts), aucun mot ; tout est calé sur `E(d)`, la même liste d'instants que le dessin.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { t, type Donnees } from "../atelier/temps";
import { chef, lire, valides, type Pt } from "../numbers";
import { courbeMarque, musiqueMarque } from "../marque";
import { pasDe } from "./acteurs";
import { mainsTom } from "./effets";
import { E } from "./histoire";
import DUREES from "./durees.json";

const O = (n: string) => `sfx/horlogerie/${n}.wav`;
const duree = (n: string) => (DUREES as Record<string, number>)[n] ?? 1;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { file: 0.6, claque: 0.5, trois: 0.42, cochon: 0.44, porte: 0.4, clochette: 0.3, coeur: 0.46, pop: 0.42, rires: 0.24, fete: 0.24, ouvre: 0.46, sonnerie: 0.26, bips: 0.18, balancier: 0.34, question: 0.26, grue: 0.3 };

function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (x: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (x - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - x) / 0.3)))), pts: Pt[] = [];
  for (let x = 0; x <= fin + 0.05; x += 0.05) pts.push([Math.round(x * 100) / 100, Math.round(g(x) * 1000) / 1000]);
  return pts;
}

export function sonsHorlogerie(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d as never), fin = d.fin, e = E(d), q = e.c;
  const J = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(n), fin - t0);
    if (dur < 0.06) return;
    c.hit(O(n), t0, Math.min(vol, PLAFOND[n] ?? 0.42), { duck: o.duck ?? 0.5, duree: dur, fade: dur < duree(n) - 0.02 ? 0.08 : 0 });
  };
  const bonjour = t(d, 8, 12);

  // ---------------------------------------------------------------- Musique
  const base = courbeMarque(fin, [[e.ouvre - 0.1, e.fin("contre") - 0.2]]);
  const rampe = (x: number, a: number, b: number) => Math.min(1, Math.max(0, (x - a) / (b - a)));
  const silence = (x: number) => (x > e.main1 - 0.3 && x < bonjour + 0.7 ? 1 - rampe(x, e.main1 - 0.3, e.main1 - 0.05) * (1 - rampe(x, bonjour + 0.4, bonjour + 0.7)) : 1), doux = (x: number) => (x > e.pop - 0.2 && x < e.seul + 0.3 ? 0.42 : x > e.ouverte && x < q("question") ? 1.35 : 1);
  musiqueMarque(c, "melancolique", (x) => (x < 1 ? Math.max(0.5, base(x)) : base(x)) * silence(x) * doux(x), { duck: 0.5 });

  // ---------------------------------------------------------------- Ambiances (boucles)
  const boucle = (n: string, gain: number, pts: Pt[]) => c.piste(O(n), gain, 0.45, (x) => lire(pts, x), { periode: duree(n) - 0.02 });
  boucle("boutique", 0.5, fenetres([[-1, q("rue"), 0.34], [q("mur"), q("cantine"), 0.36], [q("dimanches"), q("garde"), 0.26], [q("etagere"), q("cache"), 0.3], [q("cache"), q("porte"), 0.42], [q("porte"), q("contre"), 0.52], [q("ramene"), q("ouverte"), 0.34]], fin));
  boucle("pluie", 0.5, fenetres([[q("garde"), q("lundi"), 0.34], [q("console"), q("etagere"), 0.3], [q("tirelire"), q("ramene"), 0.36], [q("ouverte"), q("pluie"), 0.3], [q("pluie"), q("joue"), 0.5], [q("joue"), fin + 1, 0.28]], fin));
  boucle("rue", 0.5, fenetres([[q("rue"), q("mur"), 0.42], [q("lundi"), q("console"), 0.4], [e.ouvre, q("mains"), 0.3]], fin));
  boucle("cantine", 0.5, fenetres([[q("cantine"), e.saut1, 0.44], [e.saut1, q("devoirs"), 0.12]], fin));

  // ---------------------------------------------------------------- 1 J'ai vendu mon dimanche. Dix euros.
  J("file", 0, 0.6, { duck: 0.3 }); J("roule", 0.1, 0.34); for (let i = 0; i < 4; i++) J(`piece-${1 + (i % 3)}`, 0.2 + i * 0.13, 0.26);
  J("claque", e.clac - 0.01, 0.5, { duck: 0.35 }); J("etiquette", e.etiq - 0.07, 0.42, { duck: 0.4 }); for (let i = 0; i < 10; i++) J(`piece-${1 + (i % 3)}`, e.pieces + 0.09 + i * 0.045, 0.2 + 0.012 * i);
  // ---------------------------------------------------------------- 2 Comme une montre
  J("tire", e.sorti - 0.1, 0.4); J("file", e.dehors - 0.3, 0.3, { duree: 1.2 }); J("brille", q("brille") + 0.02, 0.34); J("piece-2", q("brille") + 0.5, 0.12); J("plonge", e.entre - 0.1, 0.36); J("couvercle", e.bocal + 0.2, 0.4);
  // ---------------------------------------------------------------- 3 Une horlogerie bizarre
  J("tock", q("rue") + 0.1, 0.24); J("manche", q("rue") + 0.5, 0.22); J("grue", q("mur") - 0.05, 0.3); J("echelle", q("mur") + 0.1, 0.24); J("brille", q("mur") + 0.4, 0.16); J("tock", e.moi, 0.22);
  J("couvercle", q("ennui") + 0.15, 0.24); J("tape", q("ennui") + 0.6, 0.24); J("billet", e.dix - 0.1, 0.34); J("faiblit", e.jamais - 0.3, 0.32);
  // ---------------------------------------------------------------- 4 Tout vendu
  J("trois", e.tout - 0.35, 0.42); J("piece-1", q("alors") + 0.9, 0.2); J("cligne", e.saut1 - 0.16, 0.42, { duck: 0.35 }); J("plateau", e.saut1 + 0.04, 0.34); J("manche", q("devoirs") + 0.05, 0.18); J("cligne", e.saut2 - 0.16, 0.42, { duck: 0.35 }); J("juste", e.saut2 + 0.02, 0.3);
  const pasB = Math.min(0.1, 0.055 * (e.fin("dimanches") - q("dimanches"))); for (let i = 0; i < 12; i++) J(`bocal-${1 + (i % 4)}`, q("dimanches") + 0.24 + i * pasB, 0.24 + 0.006 * i);
  // ---------------------------------------------------------------- 5 Mon petit frère
  pasDe(d, "tour").filter((x) => x > q("garde") && x < q("veut")).forEach((x, k) => J(`trotte-${1 + (k % 2)}`, x - 0.01, 0.26)); J("soupir", e.donne, 0.24); J("roulette-2", q("garde") + 0.3, 0.12);
  J("roulette-1", q("veut") + 0.25, 0.34); J("joue", e.joue + 0.1, 0.34); J("roulette-2", e.joue + 0.7, 0.24, { duree: 0.5 }); J("grince", q("deux") + 0.05, 0.22); J("roulette-1", q("deux") + 0.15, 0.32); J("roulette-2", q("deux") + 0.8, 0.28);
  // ---------------------------------------------------------------- 6 Et c'était lundi
  J("manche", q("cligne") + 0.3, 0.22); J("manche", q("cligne") + 1.0, 0.18); J("cligne", q("lundi") - 0.16, 0.42, { duck: 0.35 }); J("sonnerie", q("lundi") + 0.05, 0.26); J("bips", q("console") + 0.1, 0.18); J("roulette-2", q("console") + 0.9, 0.12); J("bips", e.allume + 0.7, 0.14, { duree: 0.6 });
  // ---------------------------------------------------------------- 7 L'étagère. Vide.
  pasDe(d, "voit").filter((x) => x > q("etagere") && x < q("vide")).forEach((x, k) => J(`pas-${1 + (k % 2)}`, x - 0.01, 0.3)); J("vide", e.vide - 0.05, 0.4, { duck: 0.35 }); J("doigt", e.vide + 0.45, 0.26); J("doigt", e.vide + 1.5, 0.18); J("tape", q("toutes") + 0.2, 0.18); J("tock", e.client, 0.24); J("tock", e.lundi + 0.05, 0.28);
  // ---------------------------------------------------------------- 8 Caché
  J("couvercle", q("qui") + 0.1, 0.2); J("faiblit", q("qui") + 0.7, 0.16); for (let x = q("cache") + 0.1, k = 0; x < q("porte"); x += 1, k++) { J("balancier", x - 0.4 + 0.4 * (k ? 0 : 1), 0.34); J("tock", x + 0.4, 0.34); }
  // ---------------------------------------------------------------- 9 Deux petites mains
  J("porte", e.ouvre - 0.05, 0.4, { duck: 0.35 }); J("clochette", e.ouvre + 0.05, 0.3); J("main-1", e.main1 + 0.02, 0.42, { duck: 0.35 }); J("main-2", e.main2 + 0.02, 0.42, { duck: 0.35 }); J("jouet", e.auto, 0.38);
  mainsTom(d, e.fin("mains") - 0.02).pieces.forEach((_p, i) => { let x = e.sous; for (let y = e.auto; y < e.fin("mains"); y += 1 / 60) if (mainsTom(d, y).pieces.length > i) { x = y; break; } J(`centime-${1 + (i % 3)}`, x + 0.06, 0.38, { duck: 0.4 }); });
  J("manche", q("bonjour") + 0.1, 0.16); J("balancier", q("contre") - 0.05, 0.3); J("coeur", q("contre") + 0.5, 0.46, { duck: 0.4 }); J("coeur", q("contre") + 1.5, 0.3, { duck: 0.4 });
  // ---------------------------------------------------------------- 10 La tirelire, les douze bocaux
  J("piece-3", q("tirelire") + 0.2, 0.14); J("cochon", e.casse, 0.44, { duck: 0.35 }); J("couette", e.souleve - 0.3, 0.32); J("verres", e.souleve + 0.1, 0.3);
  // le frère de lumière : presque le silence, un rire lointain, puis plus rien
  J("pop", e.pop - 0.03, 0.42, { duck: 0.35 }); J("roulette-1", e.pop + 0.35, 0.18); J("rires", e.pop + 0.45, 0.24, { duck: 0.6, duree: Math.max(0.5, Math.min(2.2, e.palit - e.pop + 0.1)) }); J("palit", e.palit, 0.3, { duck: 0.6 }); J("seul", e.seul, 0.24);
  // ---------------------------------------------------------------- 11 Il en reste une
  J("pose", e.poseC, 0.42); J("liasse", e.poseB - 0.15, 0.34); J("piece-1", e.poseB + 0.2, 0.14); J("soupir", q("rend") + 0.1, 0.16); J("dernier", e.prend, 0.34); J("couvercle", e.voila + 0.05, 0.22); J("brille", e.tend + 0.05, 0.24); J("coeur", e.fin("anniv") - 0.9, 0.24, { duree: 0.9 });
  // ---------------------------------------------------------------- 12 Ensemble
  J("ouvre", e.ouverte, 0.46, { duck: 0.35 }); J("uni", e.uni - 0.26, 0.32); J("brille", q("pluie") + 0.2, 0.18); J("roulette-1", e.tapis + 0.15, 0.26); J("roulette-2", e.tapis + 0.9, 0.26); J("fete", q("joue") + 0.05, 0.24); J("joue", q("joue") + 0.55, 0.26); J("aiguilles", q("temps") + 0.02, 0.3, { duree: Math.min(2.4, e.fin("temps") - q("temps")) }); J("rires", q("temps") + 0.3, 0.12, { duree: 0.9 });
  // ---------------------------------------------------------------- 13 Et toi ?
  J("question", e.toi - 0.05, 0.26); J("roulette-1", e.toi + 0.1, 0.34); J("jouet", e.toi + 1.1, 0.14, { duree: 0.3 }); J("tock", fin - 1.1, 0.16);
  return valides(c.sons);
}
