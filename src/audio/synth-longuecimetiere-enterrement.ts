/**
 * Bruitages du lieu « enterrement » de la longue du cimetière : 100 % synthétisés, déterministes, aucun échantillon externe, AUCUNE voix. Générés par
 * `npx tsx scripts/gen-sfx-longuecimetiere-enterrement.ts` dans video/public/sfx/longuecimetiere-enterrement/. Les cloches et la terre viennent du socle (`synth-longuecimetiere.ts`).
 */
import { buf, expo, att, lisse, rng, ajouter, fondu, bande, bruit, aigu, passeHaut, ecrireSfx } from "./synth-numbers";
import { boucle, humide, osc } from "./synth-longuecimetiere";

const D = 8.4; // boucle de 8 s + 0,4 s de recouvrement
const clip = (t: number, dur: number, a: number, s: number): number => lisse(t / a) * lisse((dur - t) / s);
/** Vent : souffle grave qui respire. */
const vent = (seed: number, f: number, k: number, vite = 0.5): Float32Array => bruit(D, seed, (t) => f * (1 + 0.45 * Math.sin(t * vite + 1) + 0.2 * Math.sin(t * vite * 2.7)), (t) => k * (0.65 + 0.35 * Math.sin(t * vite * 1.6 + 2)));
/** Un oiseau : deux à quatre sifflements glissés. */
function oiseau(f: number, n: number, g: number): Float32Array { const b = buf(n * 0.16 + 0.2); for (let i = 0; i < n; i++) ajouter(b, osc(0.12, (t) => f * (1 + 0.16 * Math.sin(t * 40 + i) - 0.9 * t), (t) => att(t, 0.012) * lisse((0.12 - t) / 0.05) * g), i * 0.16); return b; }
/** Froissement de feuilles. */
function feuilles(b: Float32Array, seed: number, n: number, g: number): void { const r = rng(seed); for (let i = 0; i < n; i++) ajouter(b, bande(0.09, seed + i, () => 2200 + r() * 3200, 1.6, (t) => att(t, 0.006) * expo(t, 0.02)), r() * (D - 0.2), g * (0.3 + 0.7 * r())); }

// ------------------------------------------------------------------ Ambiances (boucles de 8 s)
function ambBeau(): Float32Array { const b = buf(D), r = rng(61001); ajouter(b, vent(61002, 340, 0.3), 0); feuilles(b, 61010, 40, 0.2); for (let i = 0; i < 9; i++) ajouter(b, oiseau(2700 + 1500 * r(), 2 + Math.floor(r() * 3), 0.1 + 0.08 * r()), 0.3 + r() * 7); return boucle(b); }
function ambNuages(): Float32Array { const b = buf(D); ajouter(b, vent(61102, 420, 0.7, 0.8), 0); ajouter(b, bande(D, 61103, (t) => 620 + 160 * Math.sin(t * 0.9), 3, (t) => 0.22 * (0.5 + 0.5 * Math.sin(t * 0.8))), 0); feuilles(b, 61110, 80, 0.3); return boucle(b); }
function ambOrage(): Float32Array { const b = buf(D); ajouter(b, vent(61202, 300, 0.95, 0.7), 0); ajouter(b, osc(D, (t) => 46 + 4 * Math.sin(t * 0.7), (t) => 0.32 * (0.6 + 0.4 * Math.sin(t * 0.5))), 0); ajouter(b, bande(D, 61203, (t) => 480 + 130 * Math.sin(t * 1.1), 4, (t) => 0.26 * (0.5 + 0.5 * Math.sin(t * 1.3))), 0); feuilles(b, 61210, 110, 0.32); return boucle(b); }
function ambSoir(): Float32Array { const b = buf(D); ajouter(b, vent(61302, 240, 0.32, 0.4), 0); for (let g = 0; g < 3; g++) { const f = 3700 + 420 * g, p = 0.62 + 0.09 * g; for (let t0 = 0.1 * g; t0 < D - 0.4; t0 += p) for (let i = 0; i < 4; i++) ajouter(b, osc(0.03, () => f, (t) => Math.sin(Math.PI * t / 0.03) * (0.07 - 0.015 * g)), t0 + i * 0.045); } return boucle(b); }
function ambAube(): Float32Array { const b = buf(D), r = rng(61401); ajouter(b, vent(61402, 260, 0.2, 0.4), 0); for (let i = 0; i < 24; i++) ajouter(b, oiseau(2300 + 2300 * r(), 2 + Math.floor(r() * 4), 0.05 + 0.11 * r()), r() * 7.4); return boucle(humide(b, 0.25, 0).subarray(0, b.length)); }
/** L'assemblée : étoffes, semelles, une respiration ; aucun mot. */
function ambGens(): Float32Array { const b = buf(D), r = rng(61501); ajouter(b, bruit(D, 61502, () => 500, (t) => 0.12 * (0.6 + 0.4 * Math.sin(t * 1.2))), 0); for (let i = 0; i < 46; i++) ajouter(b, bande(0.22, 61510 + i, () => 700 + r() * 1500, 0.9, (t) => lisse(t / 0.06) * expo(t, 0.07)), r() * 8, 0.16 + 0.3 * r()); return boucle(b); }

// ------------------------------------------------------------------ Le jour
/** Le linge qui claque doucement au vent. */
function linge(): Float32Array { const dur = 2.3, b = buf(dur), r = rng(62001); for (let i = 0; i < 9; i++) ajouter(b, bruit(0.24, 62010 + i, (t) => 1500 - 3200 * t, (t) => att(t, 0.012) * expo(t, 0.05)), 0.05 + i * 0.23 + 0.06 * r(), 0.3 + 0.4 * r()); ajouter(b, bruit(dur, 62050, () => 700, (t) => 0.2 * clip(t, dur, 0.2, 0.5)), 0); return fondu(b, 0.01, 0.3); }
/** Un pas : gravier (`g` = 1) ou herbe. */
function pas(seed: number, g: number): Float32Array { const b = buf(0.3), r = rng(seed); ajouter(b, osc(0.12, (t) => 92 - 220 * t, (t) => att(t, 0.004) * expo(t, 0.03) * 0.6), 0); ajouter(b, bruit(0.22, seed + 1, () => (g ? 2600 : 900), (t) => att(t, 0.006) * expo(t, 0.05) * 0.6), 0); if (g) for (let i = 0; i < 12; i++) ajouter(b, bande(0.02, seed + 5 + i, () => 2200 + r() * 2800, 2, (t) => expo(t, 0.004)), 0.01 + r() * 0.14, 0.35); return fondu(b, 0.002, 0.06); }
/** Les cordes de chanvre qui filent : râpeux, par à-coups, une main après l'autre. */
function cordes(): Float32Array { const dur = 2.8, b = buf(dur), r = rng(62201); ajouter(b, bande(dur, 62202, (t) => 1500 + 240 * Math.sin(t * 5.2), 0.9, (t) => clip(t, dur, 0.15, 0.4) * (0.34 + 0.24 * Math.sin(t * 5.2))), 0); for (let i = 0; i < 60; i++) ajouter(b, bande(0.03, 62210 + i, () => 700 + r() * 900, 3, (t) => expo(t, 0.007)), 0.1 + r() * 2.4, 0.12 + 0.2 * r()); for (const t0 of [0.3, 1.3, 2.1]) ajouter(b, craque(62300 + Math.round(t0 * 10)), t0, 0.5); return fondu(b, 0.01, 0.4); }
/** Bois qui craque, tendu. */
function craque(seed: number): Float32Array { const b = buf(0.42), r = rng(seed); let t0 = 0; for (let i = 0; i < 16; i++) { ajouter(b, bande(0.026, seed + i, () => 420 + 24 * i, 7, (t) => expo(t, 0.006)), t0, 0.6 + 0.3 * r()); t0 += 0.012 + 0.012 * r(); } return fondu(b, 0.002, 0.05); }
/** Le fer entre dans la terre, puis la pelletée retombe : sourd, meuble. */
function pelletee(seed: number, vite: number): Float32Array { const dur = 1.0, b = buf(dur), r = rng(seed); ajouter(b, bruit(0.2, seed + 1, (t) => 3200 - 9000 * t, (t) => att(t, 0.006) * expo(t, 0.05)), 0, 0.75); ajouter(b, bande(0.12, seed + 2, () => 2900, 5, (t) => expo(t, 0.03)), 0.01, 0.35); const t1 = 0.46 * vite; ajouter(b, osc(0.2, (t) => 96 - 160 * t, (t) => att(t, 0.004) * expo(t, 0.05)), t1, 0.85); for (let i = 0; i < 18; i++) ajouter(b, bande(0.05, seed + 10 + i, () => 500 + r() * 1300, 1.2, (t) => att(t, 0.001) * expo(t, 0.012)), t1 + r() * 0.26, 0.2 + 0.3 * r()); return fondu(b, 0.002, 0.15); }
/** Tiges et papier qu'on pose. */
function bouquet(): Float32Array { const dur = 0.8, b = buf(dur), r = rng(62501); for (let i = 0; i < 26; i++) ajouter(b, bande(0.05, 62510 + i, () => 1800 + r() * 3200, 1.4, (t) => att(t, 0.003) * expo(t, 0.014)), r() * 0.5, 0.2 + 0.4 * r()); return fondu(b, 0.004, 0.2); }
/** La cloche frémit : le battant effleure le bronze, tout petit, de plus en plus serré. */
function fremit(): Float32Array { const dur = 1.6, b = buf(dur), r = rng(62601); let t0 = 0.05; for (let i = 0; i < 20 && t0 < 1.4; i++) { const v = 0.1 + 0.3 * (t0 / 1.4); for (const [m, g] of [[1, 1], [2.01, 0.5], [3.02, 0.3]]) ajouter(b, osc(0.3, () => 1568 * m, (t) => att(t, 0.001) * expo(t, 0.05) * g), t0, v * (0.7 + 0.3 * r())); t0 += 0.13 - 0.055 * (t0 / 1.4); } return fondu(humide(b, 0.35, 0.3), 0.002, 0.3); }
/** Trente parapluies qui s'ouvrent en un tiers de seconde. */
function parapluies(): Float32Array { const dur = 1.1, b = buf(dur), r = rng(62701); for (let i = 0; i < 22; i++) { const t0 = 0.02 + 0.4 * r(), g = 0.25 + 0.4 * r(); ajouter(b, bruit(0.2, 62710 + i * 3, (t) => 900 + 2600 * expo(t, 0.03), (t) => att(t, 0.006) * expo(t, 0.045)), t0, g); ajouter(b, bande(0.03, 62711 + i * 3, () => 2600 + r() * 900, 4, (t) => expo(t, 0.006)), t0 + 0.1, g * 0.6); } return fondu(b, 0.003, 0.2); }
/** Les fleurs qui tombent sur la toile : une pluie molle. */
function petales(): Float32Array { const dur = 1.7, b = buf(dur), r = rng(62801); for (let i = 0; i < 48; i++) { const u = r(); ajouter(b, bande(0.06, 62810 + i, () => 420 + r() * 700, 1.4, (t) => att(t, 0.002) * expo(t, 0.013)), 0.05 + 1.35 * u, (0.25 + 0.4 * r()) * Math.sin(Math.PI * Math.min(1, u + 0.12))); } return fondu(b, 0.004, 0.25); }
function aiguilles(): Float32Array { const dur = 2.7, b = buf(dur), r = rng(62901); for (let t0 = 0.05; t0 < 2.5; t0 += 0.224) for (const q of [0, 0.07]) ajouter(b, osc(0.05, () => 3100 + 300 * r(), (t) => att(t, 0.0008) * expo(t, 0.008)), t0 + q + 0.015 * r(), 0.5); return fondu(b, 0.002, 0.1); }
/** Le thé qui coule dans le gobelet : le son monte à mesure qu'il se remplit. */
function the(): Float32Array { const dur = 1.2, b = buf(dur), r = rng(63001); ajouter(b, bande(dur, 63002, (t) => 700 + 900 * t, 2.2, (t) => clip(t, dur, 0.12, 0.25) * 0.5), 0); for (let i = 0; i < 40; i++) { const u = r() * 1.0, f = 600 + 900 * u + 300 * r(); ajouter(b, osc(0.05, (t) => f + 2600 * t, (t) => att(t, 0.004) * expo(t, 0.012)), 0.08 + u, 0.18 + 0.2 * r()); } return fondu(b, 0.01, 0.15); }
/** Étoffe épaisse : un geste, on s'assoit, on se penche. */
function etoffe(seed: number, dur: number): Float32Array { const b = buf(dur); ajouter(b, bruit(dur, seed, (t) => 900 + 700 * Math.sin((Math.PI * t) / dur), (t) => Math.sin((Math.PI * t) / dur) ** 1.4 * 0.7), 0); return fondu(b, 0.02, 0.12); }
/** Trente souffles retenus ensemble (de l'air, aucune voix). */
function souffles(): Float32Array { const dur = 0.7, b = buf(dur); for (let i = 0; i < 7; i++) ajouter(b, bande(0.42, 63210 + i, (t) => 900 + 170 * i + 1500 * t, 1.1, (t) => lisse(t / 0.24) * lisse((0.42 - t) / 0.12) * 0.34), 0.02 * i); return fondu(b, 0.01, 0.2); }
/** La pelle rendue : elle tournoie, puis se plante en vibrant. */
function pelleVol(): Float32Array { const dur = 0.95, b = buf(dur); for (let i = 0; i < 5; i++) ajouter(b, bande(0.17, 63301 + i, (t) => 700 + 160 * i + 1100 * Math.sin((Math.PI * t) / 0.17), 1.5, (t) => Math.sin((Math.PI * t) / 0.17) * 0.6), 0.02 + i * 0.165); return fondu(b, 0.005, 0.12); }
function pellePlante(): Float32Array { const dur = 1.0, b = buf(dur); ajouter(b, osc(0.3, (t) => 130 - 180 * t, (t) => att(t, 0.002) * expo(t, 0.06)), 0, 0.9); ajouter(b, bruit(0.14, 63402, (t) => 3400 - 14000 * t, (t) => att(t, 0.002) * expo(t, 0.03)), 0, 0.8); ajouter(b, osc(0.9, () => 168, (t) => att(t, 0.004) * expo(t, 0.16) * (0.6 + 0.4 * Math.sin(t * 150)) * 0.5), 0.02); for (const [f, g] of [[1240, 0.24], [2810, 0.12]]) ajouter(b, osc(0.7, () => f, (t) => att(t, 0.001) * expo(t, 0.13) * g), 0.004); return fondu(b, 0.001, 0.2); }
function epaule(): Float32Array { const b = buf(0.5); ajouter(b, osc(0.16, (t) => 120 - 160 * t, (t) => att(t, 0.006) * expo(t, 0.04)), 0.02, 0.7); ajouter(b, bruit(0.4, 63502, () => 1300, (t) => att(t, 0.02) * expo(t, 0.08) * 0.5), 0); return fondu(b, 0.004, 0.12); }
/** Passage d'un plan à l'autre : un souffle d'air. */
function passage(seed: number, dur: number, f: number): Float32Array { const b = buf(dur); ajouter(b, bande(dur, seed, (t) => f * (0.6 + 1.1 * Math.sin((Math.PI * t) / dur)), 0.8, (t) => Math.sin((Math.PI * t) / dur) ** 1.6 * 0.7), 0); return fondu(b, 0.02, 0.15); }

// ------------------------------------------------------------------ Le soir, l'aube
/** L'anse de la lanterne qui grince. */
function anse(): Float32Array { const dur = 0.8, b = buf(dur); for (const [t0, f] of [[0.02, 1250], [0.38, 1080]]) ajouter(b, osc(0.26, (t) => f * (1 + 0.12 * Math.sin(t * 24)), (t) => Math.sin((Math.PI * t) / 0.26) * (0.5 + 0.5 * Math.sin(t * 420)) * 0.4), t0); ajouter(b, bande(0.06, 64002, () => 2900, 6, (t) => expo(t, 0.012)), 0.64, 0.5); return fondu(b, 0.004, 0.12); }
/** La file qui descend : des pas mêlés sur la terre, au loin, sans une parole. */
function file(): Float32Array { const dur = 2.7, b = buf(dur), r = rng(64101); for (let i = 0; i < 44; i++) ajouter(b, bruit(0.12, 64110 + i, () => 700 + 500 * r(), (t) => att(t, 0.008) * expo(t, 0.03)), r() * 2.5, 0.18 + 0.28 * r()); return fondu(b, 0.15, 0.6); }
/** Grains de terre qui roulent d'eux-mêmes. */
function grains(): Float32Array { const dur = 2.6, b = buf(dur), r = rng(64201); for (let i = 0; i < 90; i++) { const u = r(); ajouter(b, bande(0.03, 64210 + i, () => 700 + r() * 1600, 1.6, (t) => att(t, 0.001) * expo(t, 0.007)), 2.4 * u, (0.1 + 0.22 * r()) * Math.sin(Math.PI * Math.min(1, u + 0.1))); } return fondu(b, 0.05, 0.5); }
/** L'herbe qui pousse, brin par brin : minuscules froissements qui montent. */
function brins(): Float32Array { const dur = 3.4, b = buf(dur), r = rng(64301); for (let i = 0; i < 110; i++) { const u = i / 110; ajouter(b, bande(0.045, 64310 + i, () => 1800 + 1900 * u + 900 * r(), 2.2, (t) => att(t, 0.006) * expo(t, 0.01)), 0.1 + 3.0 * u + 0.05 * r(), 0.12 + 0.2 * r()); } const g = aigu(dur, 64302, (t) => 0.03 * clip(t, dur, 0.8, 1.2)); passeHaut(g, 3500); ajouter(b, g, 0); return fondu(b, 0.05, 0.6); }
/** Une étoffe lourde qu'on remonte sur quelqu'un. */
function couverture(): Float32Array { const dur = 2.4, b = buf(dur); ajouter(b, bruit(dur, 64402, (t) => 380 + 420 * Math.sin((Math.PI * t) / dur), (t) => Math.sin((Math.PI * t) / dur) ** 1.2 * 0.6), 0); ajouter(b, bande(dur, 64403, (t) => 900 + 300 * t, 1, (t) => Math.sin((Math.PI * t) / dur) ** 2 * 0.22), 0); return fondu(b, 0.05, 0.5); }
/** La fleur s'ouvre : cinq tintements très doux, puis un souffle. */
function eclot(): Float32Array { const dur = 2.0, b = buf(dur); [784, 988, 1175, 1568, 1976].forEach((f, i) => { for (const [m, g] of [[1, 0.5], [2.003, 0.16]]) ajouter(b, osc(1.0, () => f * m, (t) => att(t, 0.012) * expo(t, 0.24) * g), 0.08 + i * 0.13, 0.55); }); ajouter(b, bande(0.9, 64502, (t) => 1500 + 1800 * t, 1, (t) => Math.sin((Math.PI * t) / 0.9) ** 2 * 0.12), 0.1); return fondu(humide(b, 0.4, 0.3), 0.01, 0.5); }

export function genererLonguecimetiereEnterrement(dir: string): void {
  const w = (n: string, b: Float32Array, p = 0.7) => ecrireSfx(dir, n, b, p);
  w("amb-beau", ambBeau(), 0.5); w("amb-nuages", ambNuages(), 0.5); w("amb-orage", ambOrage(), 0.5); w("amb-soir", ambSoir(), 0.45); w("amb-aube", ambAube(), 0.45); w("amb-gens", ambGens(), 0.45);
  w("linge", linge()); w("pas-1", pas(62101, 1), 0.6); w("pas-2", pas(62131, 1), 0.6); w("pas-3", pas(62161, 0), 0.6); w("cordes", cordes()); w("craque", craque(62401), 0.6);
  w("pelle-1", pelletee(62420, 1)); w("pelle-2", pelletee(62460, 0.9)); w("pelle-3", pelletee(62480, 0.66)); w("bouquet", bouquet(), 0.6); w("fremit", fremit(), 0.55); w("parapluies", parapluies()); w("petales", petales(), 0.6);
  w("aiguilles", aiguilles(), 0.5); w("the", the(), 0.6); w("etoffe-1", etoffe(63101, 0.45), 0.6); w("etoffe-2", etoffe(63102, 0.8), 0.6); w("souffles", souffles(), 0.6); w("pelle-vol", pelleVol(), 0.6); w("pelle-plante", pellePlante()); w("epaule", epaule(), 0.6);
  w("passage-1", passage(63601, 0.55, 900), 0.55); w("passage-2", passage(63602, 0.9, 520), 0.55); w("anse", anse(), 0.5); w("file", file(), 0.6); w("grains", grains(), 0.6); w("brins", brins(), 0.55); w("couverture", couverture(), 0.6); w("eclot", eclot(), 0.55);
}
