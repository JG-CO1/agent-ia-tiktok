/**
 * Bande-son de « Dans ma ville, quand ta mère cherche… » (humour-maman-trouve), calée sur le minutage. L'attaque est à 0,0 s : la corde file, puis l'avalanche de tissu. LE GESTE a toujours le même son
 * (doigt, projecteur, triangle), aux mêmes instants, les quatre fois. La musique de marque « rapide » s'efface pour le duel, retient son souffle quand la ville se fige, et se COUPE NET sur le dernier « Et là… c'est quoi ? ».
 * Bruitages synthétisés (video/public/sfx/armoire/, src/audio/synth-armoire.ts), aucun mot.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { t, type Donnees } from "../atelier/temps";
import { chef, lire, valides, type Pt } from "../numbers";
import { courbeMarque, musiqueMarque } from "../marque";
import { E, EC, EM, EMP, EY, J_COURSES, J_MAMIE, J_MERE, J_VOISIN, pas, type Moment } from "./histoire";
import DUREES from "./durees.json";

const O = (n: string) => `sfx/armoire/${n}.wav`;
const duree = (n: string) => (DUREES as Record<string, number>)[n] ?? 1;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { corde: 0.6, avalanche: 0.6, triangle: 0.4, projo: 0.44, "tonnerre-1": 0.42, "tonnerre-2": 0.46, duel: 0.34, portes: 0.44, gel: 0.44, montee: 0.3, leve: 0.4, cape: 0.4, public: 0.26, extinction: 0.44, echo: 0.24, perroquet: 0.26, miaou: 0.28, cabas: 0.32 };

function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (x: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (x - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - x) / 0.3)))), pts: Pt[] = [];
  for (let x = 0; x <= fin + 0.05; x += 0.05) pts.push([Math.round(x * 100) / 100, Math.round(g(x) * 1000) / 1000]);
  return pts;
}

export function sonsArmoire(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d as never), fin = d.fin, e = E(d), q = e.c;
  const J = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(n), fin - t0);
    if (dur < 0.06) return;
    c.hit(O(n), t0, Math.min(vol, PLAFOND[n] ?? 0.42), { duck: o.duck ?? 0.5, duree: dur, fade: dur < duree(n) - 0.02 ? 0.08 : 0 });
  };
  /** LE GESTE : mêmes sons, mêmes instants, même force, quatre fois. */
  const geste = (g: Moment) => { J("doigt", g.la - 0.1, 0.34); J("projo", g.quoi - 0.01, 0.42, { duck: 0.35 }); J("triangle", g.quoi + 0.03, 0.4, { duck: 0.35 }); };
  const marche = (x: number[], a: number, b: number, n: string, vol: number) => x.filter((y) => y > a && y < b).forEach((y, k) => J(`${n}-${1 + (k % 2)}`, y - 0.01, vol));
  const coupe = e.G4.et - 0.02, retour = e.rend + 0.1;

  // ---------------------------------------------------------------- Musique : coupée NET sur « Et là… c'est quoi ? »
  const base = courbeMarque(fin, [[q("s3p4"), q("s4p1")], [e.gel - 0.05, q("s5p1")], [coupe, retour]]);
  musiqueMarque(c, "rapide", (x) => (x >= coupe && x < retour ? 0 : x > q("s11p1") && x < coupe ? 0.45 * base(x) : x < 1 ? Math.max(0.6, base(x)) : base(x)), { duck: 0.5 });

  // ---------------------------------------------------------------- Ambiances (boucles) : silence complet pendant « C'était pour voir si tu regardais »
  const boucle = (n: string, gain: number, iv: Array<[number, number, number]>) => { const pts = fenetres(iv, fin); c.piste(O(n), gain, 0.45, (x) => (x >= coupe && x < retour ? 0 : lire(pts, x)), { periode: duree(n) - 0.02 }); };
  boucle("b-canyon", 0.5, [[-1, q("s3p2"), 0.4], [q("s3p3"), q("s3p4"), 0.34], [q("s3p5"), q("s4p1"), 0.5], [q("s5p1"), q("s5p2"), 0.4]]);
  boucle("b-feu", 0.5, [[q("s2p1"), q("s3p2"), 0.36], [q("s3p3"), q("s3p4"), 0.3], [q("s3p5"), q("s4p1"), 0.3]]);
  boucle("b-rue", 0.5, [[q("s4p1"), e.gel - 0.12, 0.5], [q("s9p1"), q("s10p1"), 0.34]]);
  boucle("b-mer", 0.5, [[q("s7p2"), q("s8p1"), 0.42]]);
  boucle("b-dome", 0.5, [[q("s8p1"), q("s9p1"), 0.4]]);
  boucle("b-maison", 0.5, [[q("s3p2"), q("s3p3"), 0.3], [q("s5p2"), q("s7p1"), 0.3], [q("s10p1"), q("s11p1"), 0.34], [q("s12p2"), fin + 1, 0.3]]);

  // ---------------------------------------------------------------- 1 Allô, maman ?
  J("corde", 0, 0.6, { duck: 0.3 }); J("avalanche", q("s1p2") - 0.2, 0.56, { duck: 0.35 }); J("tissu-1", 0.32, 0.36); J("col", e.sort - 0.16, 0.42); J("tissu-2", e.sort + 0.45, 0.34); J("tissu-1", e.sort + 0.8, 0.28); J("jette", e.jette - 0.08, 0.42); J("ceinture", q("s1p3") + 0.35, 0.26); J("corde", q("s1p3") + 0.15, 0.24, { duree: 0.8 });
  // ---------------------------------------------------------------- 2 Le camp
  J("reception", q("s2p1") + 0.02, 0.42); J("tissu-2", e.corde - 0.2, 0.28); J("tape", e.clic - 0.04, 0.4); J("clic", e.clic + 0.01, 0.42);
  marche(pas(J_VOISIN(d), EY), q("s2p2"), q("s2p3"), "pas", 0.26); J("boite", e.voit, 0.28); J("chaussette", e.montre, 0.36); J("eclat-1", e.trait, 0.18); J("epaule", e.courage - 0.02, 0.38);
  // ---------------------------------------------------------------- 3 Maman ! ; Si je viens…
  J("echo", e.maman + 0.35, 0.24); J("boite", e.maman + 0.12, 0.22); J("ceinture", e.maman + 0.6, 0.18); J("tente", e.pasla + 0.05, 0.28); J("echo", e.pasla + 0.9, 0.2); J("assiette", q("s3p2") + 0.02, 0.34); J("tape", e.oui + 0.02, 0.34); J("echo", e.oui + 0.12, 0.22, { duree: 0.7 });
  J("torchon", q("s3p4") + 0.02, 0.42); J("duel", q("s3p4") + 0.12, 0.34, { duck: 0.35 }); J("pelote", q("s3p4") + 0.35, 0.28); J("courant", q("s3p5") - 0.15, 0.36); J("tonnerre-1", e.eclair + 0.03, 0.42, { duck: 0.35 }); J("avale", e.eclair + 0.55, 0.32); J("tonnerre-2", e.eclair2 + 0.03, 0.46, { duck: 0.35, duree: Math.max(0.5, q("s4p1") + 0.35 - e.eclair2) });
  // ---------------------------------------------------------------- 4 Même les pigeons
  J("velo", q("s4p1") + 0.05, 0.36); J("corde-saut", q("s4p1") + 0.15, 0.28); J("roucoule", q("s4p1") + 0.5, 0.26); J("crepe", e.gel - 0.45, 0.32); J("gel", e.gel - 0.32, 0.44, { duck: 0.35 }); J("plume", e.gel + 0.55, 0.24); J("roucoule", q("s4p2") + 0.12, 0.3, { duree: 0.62 }); J("plume", q("s4p2") + 0.75, 0.2);
  // ---------------------------------------------------------------- 5 Elle arrive. Une seconde.
  J("portes", e.ouvre - 0.12, 0.44, { duck: 0.35 }); marche(pas(J_MERE(d), EM), q("s5p2"), q("s5p3"), "talon", 0.4); J("tissu-1", q("s5p2") + 0.1, 0.26); geste(e.G1);
  J("eclat-1", e.plie, 0.34); J("vapeur", e.repasse, 0.32); J("eclat-2", e.repasse + 0.05, 0.3); J("vide", e.repasse + 0.35, 0.34); J("tente", e.tente, 0.4); J("tape", e.tente + 0.22, 0.24);
  // ---------------------------------------------------------------- 6 Toutes les mères ; le pirate
  e.coupe.forEach((x, i) => J(`petit-${i + 1}`, x, 0.36)); J("vague", q("s7p2") - 0.1, 0.3); J("perroquet", q("s7p2") + 0.35, 0.24); J("carte", e.carte - 0.1, 0.38); J("bois", q("s7p2") + 0.75, 0.24); J("rame", e.rame + 0.02, 0.38); marche(pas(J_MAMIE(d), EMP), q("s7p3"), q("s7p4"), "pas", 0.28); J("aiguilles", e.rame + 0.4, 0.28); geste(e.G2);
  J("bois", q("s7p5") + 0.12, 0.36); J("piece", q("s7p5") + 0.25, 0.32); J("perroquet", e.dessus - 0.05, 0.26); J("aiguilles", e.dessus + 0.35, 0.24);
  // ---------------------------------------------------------------- 7 Les savants
  J("metal", q("s8p1") - 0.05, 0.32); J("file", q("s8p1") + 1.15, 0.32); J("etoile", q("s8p2") + 0.2, 0.26); J("metal", q("s8p2") + 0.35, 0.28); J("cabas", q("s8p3") + 0.02, 0.32); marche(pas(J_COURSES(d), EC), q("s8p3"), q("s8p4"), "talon", 0.3); J("cabas", q("s8p3") + 1.05, 0.24, { duree: 0.55 }); geste(e.G3); J("poli", e.salue, 0.36); J("machoire", e.crie + 0.02, 0.42); J("poli", e.crie + 0.5, 0.24);
  // ---------------------------------------------------------------- 8 Mais comment vous faites ?!
  J("tour", q("s9p1"), 0.36); J("tour", t(d, 8, 2) - 0.1, 0.3); J("reception", e.faites, 0.34); J("epaules", e.hausse - 0.06, 0.42, { duck: 0.35 }); J("roucoule", e.hausse + 0.7, 0.22);
  // ---------------------------------------------------------------- 9 Les lunettes
  [0.18, 0.62].forEach((x) => J("cuillere", q("s10p1") + x, 0.28)); J("coussin", e.souleve - 0.05, 0.36); J("fige", e.fige - 0.2, 0.32); for (let i = 0; i < 4; i++) { const x = q("s10p2") + 0.05 + 0.33 * i; if (x < q("s10p3") - 0.1) J(`vol-${1 + (i % 2)}`, x, 0.34); } J("lunettes", e.saTete, 0.38); J("cuillere", e.saTete - 0.3, 0.2);
  // ---------------------------------------------------------------- 10 SON MOMENT : montée, silence, triangle
  J("leve", e.leve, 0.4, { duck: 0.35 }); J("cape", e.cape - 0.1, 0.4); J("cape", q("s11p2") - 0.1, 0.24, { duree: 0.9 }); [0, 0.14, 0.28].forEach((x, i) => J(`volets-${i + 1}`, e.volets + x, 0.4)); J("public", e.volets + 0.35, 0.26); J("montee", coupe - duree("montee"), 0.3, { duck: 0.35 }); geste(e.G4);
  // ---------------------------------------------------------------- 11 « C'était pour voir si tu regardais. »
  J("baisse", e.baisse, 0.34); J("tapote", e.tapote, 0.38); J("extinction", e.eteint, 0.44, { duck: 0.3 }); J("bras", e.rend - 0.3, 0.32); J("pose", e.rend + 0.26, 0.38);
  // ---------------------------------------------------------------- 12 Et toi ?
  J("question", t(d, 12, 1) - 0.1, 0.26); J("miaou", t(d, 12, 3), 0.26); J("lunettes", e.trouveCh, 0.26); J("trouve", e.prend + 0.2, 0.32); J("tissu-1", e.prend, 0.22); J("miaou", fin - 0.85, 0.2);
  return valides(c.sons);
}
