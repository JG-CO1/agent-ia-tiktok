/**
 * Mon pouce a démissionné (humour-pouce) — bande son. Musique de MARQUE (version rapide, ../marque), un seul appel, baissée sous la voix : elle FREINE avec l'écran au deuxième plan,
 * repart sur « Quatorze kilomètres », s'écarte quand le vent emporte tout, et se tait 0,8 s avant « Elle a déjà sa valise. » (plan sans un bruit : on ne voit que la petite main).
 * Bruitages synthétisés (video/public/sfx/pouce/, src/audio/synth-pouce.ts), aucun mot, calés sur les événements de histoire.ts.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { t, type Donnees } from "../atelier/temps";
import { courbeMarque, musiqueMarque } from "../marque";
import { chef, lire, valides, type Pt } from "../numbers";
import { E, pop } from "./histoire";
import DUREES from "./durees.json";

const O = (n: string) => `sfx/pouce/${n}.wav`;
const duree = (n: string) => (DUREES as Record<string, number>)[n] ?? 1;
/** Plafonds des sons forts ou aigus (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { saute: 0.48, bottes: 0.46, badge: 0.42, crisse: 0.24, vapeur: 0.2, sonnerie: 0.22, rafale: 0.42, feuilles: 0.24, lumiere: 0.34, tampon: 0.44, oiseaux: 0.24, course: 0.22 };
/** Courbe lissée (fondus de 0,3 s) à partir d'intervalles [a, b, gain]. */
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (x: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (x - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - x) / 0.3)))), pts: Pt[] = [];
  for (let x = 0; x <= fin + 0.05; x += 0.05) pts.push([Math.round(x * 100) / 100, Math.round(g(x) * 1000) / 1000]);
  return pts;
}

export function sonsPouce(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d as never), fin = d.fin, e = E(d), q = e.c;
  const J = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(n), fin - t0);
    if (dur < 0.06) return;
    c.hit(O(n), t0, Math.min(vol, PLAFOND[n] ?? 0.4), { duck: o.duck ?? 0.5, duree: dur, fade: dur < duree(n) - 0.02 ? 0.08 : 0 });
  };
  const pas = (a: number, b: number, dt: number, vol: number, n: "trotte" | "pas" | "herbe" = "pas") => { for (let k = 0, x = a; x < b; k++, x += dt) J(n === "herbe" ? n : `${n}-${1 + (k % 3)}`, x, vol); };

  // ---------------------------------------------------------------- Musique : elle freine avec l'écran, s'écarte dans le vent, se tait avant la chute
  const base = courbeMarque(fin, [[e.vent, e.entier], [e.question, fin - 1.2]]), re = q("s2p1") - 0.04;
  const frein = (x: number) => (x < e.freine || x >= re + 0.12 ? 1 : x < e.arret ? 1 - (x - e.freine) / (e.arret - e.freine) : x < re ? 0 : (x - re) / 0.12);
  musiqueMarque(c, "rapide", (x) => (x < 1.2 ? Math.max(0.95, base(x)) : base(x)) * frein(x), { duck: 0.52, chute: t(d, 10, 1) });

  // ---------------------------------------------------------------- Ambiances (boucles)
  const boucle = (n: string, gain: number, pts: Pt[]) => c.piste(O(n), gain, 0.45, (x) => lire(pts, x), { periode: duree(n) - 0.02 });
  boucle("salon", 0.5, fenetres([[0, q("s7p1") - 0.3, 0.34], [q("s9p2"), q("s9p3"), 0.34]], fin));
  boucle("parc", 0.5, fenetres([[e.porte + 0.2, q("s9p2"), 0.5]], fin));
  boucle("vitrine", 0.5, fenetres([[q("s9p3"), q("s10p1"), 0.4]], fin));
  boucle("soir", 0.5, fenetres([[q("s10p1"), q("s11p1"), 0.4], [q("s11p1"), q("s11p2"), 0.2], [q("s11p2"), fin + 1, 0.4]], fin));

  // ---------------------------------------------------------------- 1 Il démissionne
  J("saute", 0, 0.48, { duck: 0.75 }); J("file", 0.04, 0.2); J("bottes", 0.22, 0.46, { duck: 0.7 }); J("badge", e.badge - 0.01, 0.42, { duck: 0.65 }); J("casque", e.casque, 0.36, { duck: 0.6 }); J("valise", e.casque + 0.14, 0.24); pas(0.98, e.arret, 0.115, 0.24, "trotte");
  J("file", q("s1p2") - 0.02, 0.24, { duree: Math.max(0.12, e.freine - q("s1p2") + 0.06) }); J("crisse", e.freine - 0.02, 0.24, { duck: 0.6, duree: Math.max(0.2, e.arret - e.freine + 0.05) }); J("stoppe", e.arret - 0.01, 0.4, { duck: 0.5 });
  // ---------------------------------------------------------------- 2 Quatorze kilomètres
  J("panneau", q("s2p1") + 0.05, 0.38); J("tourne", e.nous - 0.1, 0.18); J("rouleau", e.deroule - 0.02, 0.32, { duck: 0.55 }); [0.2, 0.42, 0.64, 0.84].forEach((k, i) => J(`borne-${i + 1}`, e.deroule + k * (e.boucle - e.deroule), 0.24)); J("drapeau", e.boucle - 0.02, 0.32); J("reveil", e.suis - 0.04, 0.18); J("sueur", e.eponge + 0.14, 0.24); J("sueur", e.eponge + 0.86, 0.16);
  // ---------------------------------------------------------------- 3 Il part ; l'index
  J("valise", e.prend - 0.06, 0.34); pas(e.prend + 0.05, e.bord, 0.16, 0.26, "trotte"); J("salut", e.bord + 0.02, 0.3); J("plonge", e.bord + 0.4, 0.34); J("plop", e.plop - 0.02, 0.38); J("tourne", e.demande, 0.14); J("papier", e.papier, 0.36, { duck: 0.6 }); J("plume", e.ligne, 0.28); J("plie", e.plie, 0.32);
  // ---------------------------------------------------------------- 4 Boing, boing ; le cœur ; le rouge ; le vol plané
  e.nez.forEach((x, i) => { J(`boing-${i + 1}`, x - 0.01, 0.4, { duck: 0.55 }); J("carte", x + 0.05, 0.22); });
  J("coeur", e.coeur - 0.02, 0.4, { duck: 0.55 }); J("vapeur", q("s4p3") - 0.06, 0.2, { duck: 0.55 }); J("carte", q("s4p3") + 0.04, 0.24); J("lance", e.lance - 0.06, 0.36); J("plante", e.plante - 0.01, 0.42, { duck: 0.5 }); J("pousse", e.plante + 0.22, 0.32);
  // ---------------------------------------------------------------- 5 Les jambes
  J("reveil", q("s5p1") + 0.3, 0.2); J("main-1", e.leve - 0.02, 0.32); J("main-2", e.leve + 0.12, 0.32); J("defi", q("s5p2") - 0.24, 0.32); J("main-2", e.libres - 0.1, 0.26); J("defi", e.juillet - 0.3, 0.28); J("tourne", q("s5p3") + 0.04, 0.16);
  // ---------------------------------------------------------------- 6 Le programme
  J("ressorts", e.debout - 0.02, 0.4, { duck: 0.55 }); pas(e.debout + 0.5, e.fc("s6p1"), 0.3, 0.22); J("page", e.tourne - 0.02, 0.38); J("baguette", e.montre + 0.16, 0.32); pas(q("s6p3"), e.blanc + 0.1, 0.2, 0.24); J("porte", e.porte - 0.03, 0.42, { duck: 0.5 }); J("lumiere", e.blanc - 0.5, 0.34, { duck: 0.55 });
  // ---------------------------------------------------------------- 7 Dehors
  J("oiseaux", e.arbre + 0.1, 0.22); J("rafale", e.vent - 0.5, 0.42, { duck: 0.55 }); J("feuilles", e.vent - 0.15, 0.24, { duck: 0.5 }); J("claque", e.vent + 0.75, 0.24); J("oiseaux", e.gens, 0.2); J("claque", e.entier - 0.1, 0.18);
  J("balaie", q("s7p2") + 0.04, 0.26); J("balaie", q("s7p2") + 0.7, 0.2); J("zoom", e.zoom - 0.02, 0.34); J("zoom", e.zoom + 0.72, 0.24); J("nuage", q("s8p1") - 0.42, 0.24);
  // ---------------------------------------------------------------- 8 La glace
  pas(q("s8p1") + 0.02, e.banc + 0.1, 0.24, 0.24, "herbe"); J("reveil", e.banc + 0.16, 0.2); J("tada", e.pouce - 0.24, 0.36); J("brille", e.pouce + 0.24, 0.24); J("goutte", e.glace - 0.3, 0.26); J("goutte", e.glace + 0.5, 0.2); J("goutte", q("s8p3") + 0.6, 0.2); J("brille", q("s8p4") - 0.3, 0.16); J("tada", e.metier + 0.1, 0.28);
  // ---------------------------------------------------------------- 9 On a signé
  const D = Math.max(0.4, e.signe - q("s9p1")); [0.1, 0.35, 0.6, 0.85].forEach((k, i) => J(`check-${i + 1}`, q("s9p1") + k * D, 0.34)); J("tampon", e.signe - 0.02, 0.44, { duck: 0.45 }); J("course", q("s9p2") + 0.02, 0.22, { duck: 0.55, duree: Math.max(0.2, e.sonne - q("s9p2") - 0.03) }); J("sonnerie", e.sonne - 0.01, 0.22, { duck: 0.5 }); J("envol", e.sonne + 0.06, 0.26);
  for (let i = 0; i < 10; i++) J(`pop-${i + 1}`, pop(d, i) - 0.03, 0.3, { duck: 0.55 }); J("confettis", pop(d, 9) - 0.01, 0.36, { duck: 0.5 });
  // ---------------------------------------------------------------- 10 La bouche
  J("porte", e.rentre - 0.02, 0.3); pas(e.rentre + 0.12, t(d, 9, 3), 0.34, 0.24); J("salut", t(d, 9, 1) + 0.02, 0.2); J("tourne", e.regarde, 0.26); J("tourne", q("s10p2") + 0.42, 0.18); J("bouchon", e.muette + 0.05, 0.4, { duck: 0.35 }); J("nuage", e.muette + 0.42, 0.18);
  // ---------------------------------------------------------------- 11 La valise : pas un bruit
  J("stylo", e.stylo + 0.02, 0.34); J("plie", q("s11p2") + 0.06, 0.14);
  // ---------------------------------------------------------------- 12 Et toi ?
  J("question", e.question + 0.1, 0.24); J("mime", e.question + 0.3, 0.2); J("tourne", e.question + 0.02, 0.18); J("mime", t(d, 11, 7) + 0.1, 0.18); J("plop", fin - 0.62, 0.18);
  return valides(c.sons);
}
