/**
 * « Dans cette salle d'arcade, une partie coûte un souvenir » (arcade-souvenir) — bande son. Musique de MARQUE (version mélancolique, ../marque), un seul appel, baissée sous la voix : elle se
 * coupe net sur les deux « On se connaît ? » (après le second, plus une note : seulement le ronron de la salle), revient tout bas sur la main tendue, se tait juste avant « T'aimes les cabanes ? ».
 * Elle retient son souffle avant la toux de la borne, puis s'ouvre en grand sur les lucioles. Bruitages synthétisés (video/public/sfx/arcade/, src/audio/synth-arcade.ts), aucun mot,
 * aucun son de jeu existant ; chaque boule, chaque pas est calé sur les mêmes événements que le dessin (`E(d)`, `departs(d)`, `trajets(d)`).
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { t, type Donnees } from "../atelier/temps";
import { chef, lire, valides, type Pt } from "../numbers";
import { courbeMarque, musiqueMarque } from "../marque";
import { E, EC, EN, HEURES, departs, pas, trajets } from "./histoire";
import DUREES from "./durees.json";

const O = (n: string) => `sfx/arcade/${n}.wav`;
const duree = (n: string) => (DUREES as Record<string, number>)[n] ?? 1;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { etire: 0.6, claque: 0.5, victoire: 0.34, jaillit: 0.46, geante: 0.4, montee: 0.3, lucioles: 0.36, confettis: 0.3, rires: 0.24, beurk: 0.26, rot: 0.28, demande: 0.32, coupe: 0.4 };

function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (x: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (x - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - x) / 0.3)))), pts: Pt[] = [];
  for (let x = 0; x <= fin + 0.05; x += 0.05) pts.push([Math.round(x * 100) / 100, Math.round(g(x) * 1000) / 1000]);
  return pts;
}

export function sonsArcade(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d as never), fin = d.fin, e = E(d), q = e.c, tr = trajets(d);
  const J = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(n), fin - t0);
    if (dur < 0.06) return;
    c.hit(O(n), t0, Math.min(vol, PLAFOND[n] ?? 0.42), { duck: o.duck ?? 0.5, duree: dur, fade: dur < duree(n) - 0.02 ? 0.08 : 0 });
  };

  // ---------------------------------------------------------------- Musique : deux silences nets, un souffle retenu, une ouverture
  const base = courbeMarque(fin, [[e.fige3, e.demande + 0.4]]);
  /** silences francs : [coupée, muette jusqu'à, revenue en] */
  const muets: Array<[number, number, number]> = [[e.silence, q("regarde") - 0.1, 0.9], [e.silence9, q("tend") - 0.1, 1.4]];
  const net = (x: number) => muets.reduce((v, [a, b, r]) => v * (x < a - 0.06 || x > b + r ? 1 : x < a ? (a - x) / 0.06 : x < b ? 0 : (x - b) / r), 1);
  const souffle = (x: number) => (x > e.jaillit - 0.32 && x < e.jaillit ? 0 : x >= e.jaillit && x < e.jaillit + 0.22 ? (x - e.jaillit) / 0.22 : 1);
  const doux = (x: number) => (x > q("regarde") && x < q("bouge") ? 0.8 : x > e.jaillit && x < q("nael") ? 1.35 : 1);
  musiqueMarque(c, "melancolique", (x) => (x < 1 ? Math.max(0.5, base(x)) : base(x)) * net(x) * souffle(x) * doux(x), { duck: 0.49, chute: e.chute });

  // ---------------------------------------------------------------- Ambiances (boucles) : la salle s'arrête de respirer sur « demande » et sur les deux silences
  const boucle = (n: string, gain: number, pts: Pt[]) => c.piste(O(n), gain, 0.45, (x) => lire(pts, x), { periode: duree(n) - 0.02 });
  boucle("salle", 0.5, fenetres([[-1, q("escalier"), 0.36], [q("escalier"), q("non"), 0.24], [q("non"), e.fige3 - 0.1, 0.36], [q("oui"), e.silence - 0.15, 0.36], [e.silence + 0.1, e.cale, 0.18], [q("nael"), e.silence9 - 0.1, 0.24], [e.silence9 + 0.1, q("jardin") - 0.1, 0.14]], fin));
  boucle("borne", 0.5, fenetres([[q("non"), q("trois"), 0.3], [q("debarras"), q("joue"), 0.32], [q("joue"), e.fige3, 0.2], [e.fige3 + 0.3, q("battu"), 0.36], [q("assis"), e.cale, 0.3]], fin));
  boucle("jardin", 0.5, fenetres([[q("jardin"), fin + 1, 0.5]], fin));

  // ---------------------------------------------------------------- 0 La boule s'étire, claque, disparaît
  J("etire", 0, 0.6, { duck: 0.3, duree: Math.min(duree("etire"), Math.max(0.3, e.clac + 0.02)) }); J("claque", e.clac, 0.5, { duck: 0.35 }); J("gloup", e.avale0, 0.36, { duck: 0.4 });
  J("miam", q("mache") + 0.02, 0.36, { duree: Math.min(duree("miam"), q("cherche") - q("mache") + 0.1) }); J("gratte", e.gratte, 0.36); J("coucou", e.hausse - 0.05, 0.22); J("bof", e.hausse + 0.1, 0.3);
  // ---------------------------------------------------------------- 1 L'escalier, « non non », trois mains
  J("neon", q("escalier"), 0.3); pas(tr.descend, EC).filter((x) => x > q("escalier") && x < e.fc("escalier")).forEach((x, k) => J(`marche-${1 + (k % 2)}`, x - 0.01, 0.3));
  J("nonnon", e.nonA, 0.32); J("neon", e.nonB + 0.05, 0.16); e.mains.forEach((x, k) => J("paume", x - 0.01, 0.34 - 0.03 * k)); e.lumieres.forEach((x, k) => { J(`boule-${k + 1}`, x, 0.3); J("vol", x + 0.08, 0.16); }); J("gloup", e.lumieres[2] + 0.62, 0.24);
  // ---------------------------------------------------------------- 2 Des petits. Mardi, maths, brocoli. Bon débarras.
  J("vol", e.donne1 + 0.05, 0.26); J("boule-2", e.donne1, 0.32); J("gloup", e.avale1, 0.32); J("pluie", q("mardi") + 0.05, 0.3); J("papier", q("maths") + 0.05, 0.34); J("beurk", q("brocoli") + 0.12, 0.26);
  e.jette.forEach((x, k) => J("vol", x, 0.28 - 0.02 * k)); e.jette.forEach((x, k) => J(`boule-${3 - k}`, x + 0.05, 0.22)); J("coucou", q("debarras") + 0.02, 0.22); J("gloup", e.gobe + 0.05, 0.36); J("rot", e.rote, 0.28);
  // ---------------------------------------------------------------- 3 Il joue : manche, bouton, bips qui montent ; tout s'arrête ; elle demande
  for (let k = 0, x = q("joue") + 0.06; x < e.fige3 - 0.12; k++, x += 0.27 + 0.05 * ((k * 5) % 3)) { J(k % 3 === 2 ? "bouton" : `manette-${1 + (k % 2)}`, x, 0.24); if (k % 2) J(`bip-${1 + ((k * 2) % 3)}`, x + 0.05, 0.12 + 0.008 * k); }
  J("fige", e.fige3, 0.36); J("penche", e.penche - 0.1, 0.26); J("demande", e.demande, 0.32);
  // ---------------------------------------------------------------- 4 J'ai appuyé sur oui
  J("doigt", Math.max(q("doigt") + 0.02, e.appuie - 0.42), 0.26); J("oui", e.appuie, 0.42, { duck: 0.35 }); J("geante", e.sort, 0.4, { duck: 0.4, duree: Math.min(duree("geante"), e.fc("oui") - e.sort + 0.25) }); J("gobe", e.gobe2 - 0.05, 0.4);
  // ---------------------------------------------------------------- 5 Record battu. Il crie son nom. On se connaît ?
  J("victoire", e.battu, 0.34, { duck: 0.45 }); J("saut", e.saut, 0.28); J("reception", e.saut + 0.62, 0.3); J("confettis", e.battu + 0.2, 0.28); J("neon", e.vague + 0.05, 0.2); J("confettis", q("lumieres") + 0.7, 0.2); J("rires", e.vague + 0.25, 0.2);
  pas(tr.accourt, EN).filter((x) => x > q("crie") - 0.1 && x < e.epaule).forEach((x, k) => J(`pas-${1 + (k % 2)}`, x - 0.01, 0.34)); J("epaule", e.epaule, 0.4); J("rires", e.crie + 0.1, 0.16, { duree: 0.7 }); J("pivote", e.tourne5, 0.2); J("coupe", e.silence - 0.28, 0.4, { duck: 0.3 });
  // ---------------------------------------------------------------- 6 Il a pas ri. L'écran. Il a compris.
  J("bof", e.tombe, 0.16); J("souvenir", e.regard + 0.15, 0.26); J("pixels", e.pixels + 0.1, 0.32, { duree: Math.min(duree("pixels"), e.pixelsF - e.pixels + 0.2) }); J("gloup", e.pixelsF - 0.05, 0.2); J("pansement", e.comprend, 0.2);
  // ---------------------------------------------------------------- 7 Bouge pas. Une heure.
  J("epaule", e.main7 + 0.1, 0.22); pas(tr.accourt, EN).slice(0, 2).forEach((_, k) => J(`pas-${1 + k}`, q("assis") + 0.04 + 0.2 * k, 0.28)); J("tabouret", e.assisF - 0.06, 0.38); J("manche", e.manche, 0.36); J("paume", e.pose, 0.38);
  departs(d).forEach(([a, b], k) => { J("dore", a, 0.36 - 0.02 * k); J("gloup", b - 0.05, 0.24); }); HEURES.forEach((p, k) => { J("horloge", q(p), 0.32); J(`perdu-${k + 1}`, q(p) + 0.05, 0.2 - 0.01 * k); });
  // ---------------------------------------------------------------- 8 Elle a tout rendu
  J("cale", e.cale, 0.38); e.toux.forEach((x, k) => J(`toux-${k + 1}`, x, 0.36 + 0.03 * k, { duck: 0.4 })); J("montee", e.jaillit - 0.3 - duree("montee"), 0.26, { duck: 0.35 }); J("jaillit", e.jaillit, 0.46, { duck: 0.3 }); J("lucioles", e.jaillit + 0.45, 0.34, { duree: Math.max(0.5, Math.min(duree("lucioles"), e.entrentF - e.jaillit)) });
  J("poitrine", e.entrent, 0.38, { duck: 0.4 }); J("vol", e.entrent + 0.1, 0.2); J("vol", e.entrentF - 0.5, 0.2); pas(tr.court, EC).filter((x) => x > q("nael") && x < e.fc("nael")).forEach((x, k) => J(`pas-${1 + (k % 2)}`, x - 0.01, 0.32)); J("saut", e.crie8 - 0.1, 0.18);
  // ---------------------------------------------------------------- 9 Poliment. L'écran s'éteint.
  J("pivote", e.seTourne, 0.32); J("reception", e.debout9 + 0.1, 0.24); J("eteint", e.eteint, 0.36);
  // ---------------------------------------------------------------- 10 Pour me rendre les miens… les siens
  J("paume", e.paye, 0.3); J("dore", e.paye + 0.25, 0.22); J("pansement", e.voit + 0.1, 0.3); J("pansement", e.sien, 0.34);
  // ---------------------------------------------------------------- 11 Salut. T'aimes les cabanes ?
  J("renifle", e.essuie, 0.32); J("manche", e.essuie + 0.05, 0.18); J("vol", e.tend, 0.18); J("poignee", e.prend, 0.38); J("roule", e.roule + 0.05, 0.16); J("allume", e.allume, 0.34);
  // ---------------------------------------------------------------- 12 Et toi ?
  [0, 0.5, 1.0, 1.55].forEach((x, k) => { if (q("jardin") + 0.12 + x < e.tombe12 - 0.15) J(`marteau-${1 + (k % 2)}`, q("jardin") + 0.12 + x, 0.3); }); J("planche", e.tombe12, 0.38); J("rires", e.rit12, 0.24); J("question", t(d, 12, 6) + 0.35, 0.22); J("allume", fin - 0.95, 0.16);
  return valides(c.sons);
}
