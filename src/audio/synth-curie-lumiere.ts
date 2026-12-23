/**
 * Bruitages du lieu « lumiere » (Marie Curie, chapitre 6) : 100 % synthétisés, déterministes, AUCUN mot, aucun échantillon externe, aucune musique.
 *   Boucles (8 s, sans raccord) : rue-soir, mer, labo, matin, salle-gala, bravos, parvis, nef, crypte, archives, neige, rue-noms, aube-oiseaux, lueur.
 *   Gestes : pas-1/2, zero, dollar, poches, sirene, mouette, tube-1/2/3, plume, frole, fiole, rideau, medaille, coupole, plomb, liseret, couvercle, compteur, page,
 *   pousse, grande-porte, noms, envol, extinction, aube, souffle, grave.
 * Générés par `npx tsx -e 'import("./src/audio/synth-curie-lumiere").then(m=>m.genererCurieLumiere("video/public/sfx/curie-lumiere"))'` (crête ≈ −3 dBFS).
 */
import { SR, TAU, aigu, ajouter, att, bande, bruit, buf, cloche, ecrireSfx, expo, fondu, lisse, passeBas, passeHaut, periodique, reverbe, rng, sat, type Partiel } from "./synth-numbers";
import { murmure, oiseaux, papier, pas, vent, ville } from "./synth-sportif-a";

const PI = Math.PI, L8 = 8;
const salle = (b: Float32Array, humide: number, decay = 0.8, queue = 0.8) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.4); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return fondu(x, 0.0008, Math.min(0.4, queue * 0.6)); };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
const cl = (dur: number, u: number) => Math.sin(PI * Math.min(1, Math.max(0, u / dur)));
/** Fréquence dont un nombre entier de périodes tient dans la boucle. */
const fb = (f: number) => Math.round(f * L8) / L8;
const somme = (...L: Array<[Float32Array, number]>) => { const b = new Float32Array(Math.max(...L.map(([x]) => x.length))); for (const [x, g] of L) ajouter(b, x, 0, g); return b; };
const VERRE: Partiel[] = [[1, 1, 1], [2.76, 0.34, 0.5], [5.4, 0.12, 0.26], [8.9, 0.05, 0.14]];
const verre = (f: number, d = 1.4) => cloche(f, d, VERRE, d * 0.3, { frappe: 0.05, brillance: 0.5 });
const dans = (dst: Float32Array, src: Float32Array, a: number, g = 1) => { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * g; };

// ------------------------------------------------------------------ Boucles
/** Nappe d'air accordée : partiels lents, battements entiers sur 8 s. */
function air(fs: number[], g = 1, lent = 0.25) { const b = buf(L8); fs.forEach((f, k) => { const F = fb(f), w = fb(lent * (1 + (k % 3))) || 1 / L8; for (let i = 0; i < b.length; i++) { const t = i / SR; b[i] += (g / (1 + k * 0.7)) * Math.sin(TAU * F * t + k) * (0.6 + 0.4 * Math.sin(TAU * w * t + k * 1.7)); } }); return b; }
const rueSoir = () => { const b = somme([ville(L8, 11), 0.7], [vent(L8, 12, 260, 700, 2), 0.35]); const r = rng(5); for (let i = 0; i < 7; i++) dans(b, passeBas(pas("asphalte", 20 + i, 0.5), () => 900), 0.6 + i * 0.62 + 0.03 * r(), 0.16); return b; };
const mer = () => { const b = somme([vent(L8, 21, 180, 620, 2), 0.7]); for (let i = 0; i < 3; i++) dans(b, bande(3.6, 30 + i, (t) => 380 + 520 * cl(3.6, t), 0.7, (t) => cl(3.6, t) ** 1.6), i * 2.67, 0.9); dans(b, air([48, 72, 96], 0.2, 0.5), 0, 1); return b; };
/** Pièce calme : souffle, horloge murale. */
const labo = () => { const b = somme([vent(L8, 31, 160, 420, 1), 0.4], [air([98, 147], 0.012), 1]); for (let i = 0; i < 8; i++) dans(b, salle(osc(0.05, () => (i % 2 ? 1500 : 1900), (t) => att(t, 0.0006) * expo(t, 0.007)), 0.2, 0.6, 0.2), i, 0.075); return b; };
const matin = () => somme([passeBas(oiseaux(L8, 41, 15), () => 4200), 0.55], [vent(L8, 42, 220, 800, 2), 0.4]);
const salleGala = () => { const b = somme([murmure(L8, 51, 0.35), 0.8], [air([110, 165, 220], 0.014), 1]); return b; };
/** Une salle qui applaudit : 900 claquements de paumes, de tailles et de distances différentes. */
const bravos = () => { const b = buf(L8), r = rng(53), C = Array.from({ length: 14 }, (_, i) => bande(0.07, 500 + i, () => 900 + 160 * i, 0.9, (t) => att(t, 0.0008) * expo(t, 0.009 + 0.0012 * i))); for (let i = 0; i < 900; i++) dans(b, C[Math.floor(r() * 14)], r() * 8, 0.12 + 0.5 * r() ** 3); return periodique(b, (x) => { const w = reverbe(x, 0.8, 0.4); for (let i = 0; i < x.length; i++) w[i] = x[i] + 0.35 * w[i]; return w; }); };
const parvisB = () => { const b = somme([ville(L8, 61), 0.5], [vent(L8, 62, 240, 900, 2), 0.5]); for (let i = 0; i < 5; i++) dans(b, bande(0.5, 70 + i, () => 1300, 0.8, (t) => cl(0.5, t) * (0.5 + 0.5 * Math.sin(TAU * 17 * t))), 0.7 + i * 1.5, 0.3); return b; };
/** Volume immense : souffle filtré, harmoniques de pierre. */
const nefB = () => somme([air([65.4, 98, 130.8, 196, 261.6], 0.06, 0.125), 1], [vent(L8, 71, 150, 480, 2), 0.5]);
const crypteB = () => somme([air([49, 73.5, 98, 147], 0.08, 0.125), 1], [vent(L8, 81, 90, 260, 1), 0.5]);
const archivesB = () => somme([air([100, 200, 300], 0.02, 0.125), 1], [vent(L8, 91, 300, 760, 1), 0.4]);
const neigeB = () => somme([vent(L8, 101, 210, 1100, 3), 1], [vent(L8, 102, 900, 2600, 2), 0.22]);
/** La rue du nom : enfants au loin (murmure sans mot), craies, papier. */
const rueNoms = () => { const b = somme([passeHaut(murmure(L8, 111, 0.5), 420), 0.6], [vent(L8, 112, 260, 900, 2), 0.35]); const r = rng(7); for (let i = 0; i < 9; i++) dans(b, bande(0.12, 120 + i, () => 3400, 1.4, (t) => cl(0.12, t) * 0.5), r() * 8, 0.14); for (let i = 0; i < 5; i++) dans(b, papier(130 + i), r() * 8, 0.1); return b; };
const aubeOiseaux = () => somme([oiseaux(L8, 141, 30), 0.7], [vent(L8, 142, 220, 760, 2), 0.3]);
/** Le radium : verre frotté, très doux, toujours le même. */
const lueur = () => { const b = air([523.25, 784, 1046.5, 1568], 0.1, 0.25); return periodique(b, (x) => reverbe(x, 0.86, 0.4)); };

// ------------------------------------------------------------------ Gestes
const zero = (k: number) => salle(somme([osc(0.12, () => 880 * (1 + 0.12 * k), (t) => att(t, 0.001) * expo(t, 0.028) * 0.5), 1], [bruit(0.05, 7 + k, () => 2600, (t) => expo(t, 0.007) * 0.7), 1]), 0.18, 0.6, 0.3);
const dollar = () => { const b = buf(1.5); [1318, 1760, 2637].forEach((f, i) => ajouter(b, cloche(f, 1.2, VERRE, 0.3, { frappe: 0.1, brillance: 0.6 }), i * 0.05, 0.5)); ajouter(b, osc(0.2, (t) => 130 * (1 + expo(t, 0.02)), (t) => expo(t, 0.05)), 0, 0.7); return salle(b, 0.2, 0.7, 0.5); };
const etoffe = (g: number, d = 0.5) => bande(d, g, (t) => 700 + 1500 * cl(d, t), 0.7, (t) => cl(d, t) ** 1.4 * (0.6 + 0.4 * Math.sin(TAU * 11 * t)));
const poches = () => { const b = buf(0.9); ajouter(b, etoffe(3, 0.45), 0, 0.8); ajouter(b, etoffe(4, 0.34), 0.36, 1); ajouter(b, bruit(0.1, 5, () => 900, (t) => expo(t, 0.02)), 0.62, 0.5); return salle(b, 0.12, 0.6, 0.3); };
const sirene = () => { const b = buf(3.4), e = (t: number) => att(t, 0.22) * (t > 2.3 ? expo(t - 2.3, 0.3) : 1); for (const [f, g] of [[98, 1], [146.8, 0.55], [196, 0.42], [294, 0.18]] as Array<[number, number]>) ajouter(b, osc(3.4, (t) => f * (1 - 0.03 * expo(t, 0.12)), (t) => e(t) * g, (ph) => Math.sin(ph) + 0.35 * Math.sin(2 * ph)), 0); ajouter(b, bruit(3.4, 9, () => 900, (t) => e(t) * 0.22), 0); return salle(passeBas(b, () => 1500), 0.5, 0.88, 2.2); };
const mouette = () => { const b = buf(1.5); [0, 0.34, 0.64, 0.92].forEach((a, i) => ajouter(b, osc(0.3, (t) => 1500 + 700 * cl(0.3, t) - 260 * (t / 0.3) - 60 * i, (t) => cl(0.3, t) ** 1.5 * (0.9 - 0.17 * i), (ph) => Math.sin(ph) + 0.4 * Math.sin(2 * ph)), a)); return salle(b, 0.4, 0.82, 1.1); };
const tube = (k: number) => { const b = buf(1.5); ajouter(b, etoffe(20 + k, 0.24), 0, 0.22); ajouter(b, verre([1174, 1318, 1568, 1760, 2093][k], 1.4), 0.09, 0.8); return salle(b, 0.4, 0.84, 0.9); };
/** Une plume qui accroche : grattement irrégulier. */
const plume = () => { const b = buf(1.8), r = rng(33); for (let t = 0.05; t < 1.6; ) { const d = 0.035 + 0.06 * r(); ajouter(b, bande(d, Math.floor(1000 * r()), () => 2600 + 1800 * r(), 1.6, (u) => cl(d, u) * (0.4 + 0.6 * r())), t); t += d + 0.012 + 0.05 * r() * r(); } return salle(b, 0.08, 0.5, 0.2); };
const fiole = () => { const b = buf(1.3); ajouter(b, etoffe(40, 0.3), 0, 0.4); [0.24, 0.3, 0.39].forEach((a, i) => ajouter(b, verre([1865, 2217, 1661][i], 0.9), a, 0.5 - 0.12 * i)); return salle(b, 0.2, 0.74, 0.6); };
const rideau = () => fondu(bande(2.6, 50, (t) => 420 + 700 * cl(2.6, t), 0.6, (t) => cl(2.6, t) ** 1.8 * (0.75 + 0.25 * Math.sin(TAU * 3.1 * t))), 0.05, 0.3);
const medaille = () => { const b = buf(2.4); [[1046.5, 0], [1568, 0.14], [2093, 0.3]].forEach(([f, a]) => ajouter(b, cloche(f, 2, [[1, 1, 1], [2, 0.4, 0.5], [3.01, 0.2, 0.3]], 0.6, { frappe: 0.04, brillance: 0.4 }), a, 0.5)); return salle(b, 0.45, 0.86, 1.2); };
const coupole = () => { const b = buf(3.2); for (const [f, g] of [[130.8, 0.6], [196, 0.5], [261.6, 0.4], [392, 0.26], [523.2, 0.14]] as Array<[number, number]>) ajouter(b, osc(3.2, () => f, (t) => g * lisse(t / 1.1) * expo(Math.max(0, t - 1.3), 0.9)), 0); ajouter(b, bande(2.8, 60, (t) => 500 + 1200 * cl(2.8, t), 0.6, (t) => cl(2.8, t) ** 2 * 0.3), 0); return salle(b, 0.7, 0.92, 2.4); };
/** Une porte de plomb : glissement grave, puis un choc mat dans la pierre (à 0,9 s). */
const plomb = () => { const b = buf(2.2); ajouter(b, bande(0.95, 70, (t) => 160 + 130 * (t / 0.95), 0.8, (t) => lisse(t / 0.3) * 0.7 * (0.75 + 0.25 * Math.sin(TAU * 13 * t))), 0); ajouter(b, osc(1.0, (t) => 47 * (1 + 0.9 * expo(t, 0.03)), (t) => att(t, 0.002) * expo(t, 0.24) * 1.6), 0.9); ajouter(b, bruit(0.35, 71, () => 520, (t) => expo(t, 0.06) * 1.4), 0.9); ajouter(b, osc(0.8, () => 189, (t) => expo(t, 0.12) * 0.3), 0.9); for (let i = 0; i < b.length; i++) b[i] = sat(b[i], 1.5); return salle(b, 0.6, 0.92, 2.6); };
const liseret = () => { const b = buf(2.8); [523.25, 784, 1046.5].forEach((f, i) => ajouter(b, osc(2.8, (t) => f * (1 + 0.002 * Math.sin(TAU * 4 * t)), (t) => (0.34 / (1 + i)) * lisse(t / 0.9) * expo(Math.max(0, t - 1.2), 0.7)), 0)); return salle(b, 0.7, 0.9, 1.6); };
const couvercle = () => { const b = buf(1.5); ajouter(b, bande(0.8, 80, (t) => 420 + 500 * (t / 0.8), 1.2, (t) => cl(0.8, t) ** 0.8 * (0.6 + 0.4 * Math.sin(TAU * 23 * t))), 0.02, 0.8); ajouter(b, osc(0.5, () => 233, (t) => att(t, 0.002) * expo(t, 0.1) * 0.5), 0); ajouter(b, bruit(0.2, 81, () => 800, (t) => expo(t, 0.03)), 0, 0.7); return salle(b, 0.25, 0.76, 0.8); };
/** Compteur : clics secs, densité croissante, puis folle. */
const compteur = () => { const b = buf(6.2), r = rng(91); for (let t = 0.04; t < 6; ) { const f = t < 0.5 ? 6 : t < 1.05 ? mix(8, 46, (t - 0.5) / 0.55) : 42; ajouter(b, osc(0.02, () => 1900 + 700 * r(), (u) => att(u, 0.0003) * expo(u, 0.0026)), t, 0.6 + 0.5 * r()); ajouter(b, aigu(0.006, Math.floor(999 * r()), (u) => expo(u, 0.0012)), t, 0.4); t += -Math.log(1 - 0.98 * r()) / f; } return salle(b, 0.1, 0.55, 0.2); };
const mix = (a: number, b: number, k: number) => a + (b - a) * Math.min(1, Math.max(0, k));
const page = () => { const b = buf(0.9); ajouter(b, papier(17), 0, 0.8); ajouter(b, bande(0.5, 95, (t) => 1500 + 2200 * cl(0.5, t), 0.7, (t) => cl(0.5, t) ** 1.6), 0.08, 0.7); return salle(b, 0.15, 0.6, 0.3); };
const pousse = () => { const b = buf(1.4); ajouter(b, osc(1.2, (t) => 74 + 14 * Math.sin(TAU * 1.6 * t), (t) => cl(1.2, t) * 0.5, (ph) => Math.sin(ph) + 0.5 * Math.sin(3 * ph)), 0); let ph = 0; const r = rng(97); const g = buf(1.2); for (let i = 0; i < g.length; i++) { const t = i / SR; ph += (TAU * (210 + 90 * t + 26 * Math.sin(TAU * 7 * t))) / SR; g[i] = Math.max(0, Math.sin(ph)) ** 5 * cl(1.2, t) * (0.5 + 0.4 * r()); } ajouter(b, passeBas(g, () => 1500), 0, 0.5); return salle(b, 0.4, 0.86, 1.0); };
/** Les battants à la volée : souffle, bois, deux chocs sourds, et l'air qui s'engouffre. */
const grandePorte = () => { const b = buf(3.0); ajouter(b, bande(1.5, 101, (t) => 300 + 2400 * cl(1.5, t), 0.6, (t) => cl(1.5, t) ** 1.3), 0, 1); ajouter(b, osc(0.9, (t) => 58 * (1 + 0.9 * expo(t, 0.04)), (t) => expo(t, 0.2) * 1.1), 0.0); for (const a of [0.7, 0.76]) { ajouter(b, osc(0.7, (t) => 66 * (1 + 0.7 * expo(t, 0.03)), (t) => expo(t, 0.13)), a, 0.9); ajouter(b, bruit(0.3, 102, () => 900, (t) => expo(t, 0.05)), a, 0.7); } return salle(b, 0.5, 0.9, 1.8); };
/** Les noms qui s'allument : pluie de cristal qui s'éloigne (3,4 s). */
const nomsS = () => { const b = buf(4.6), r = rng(111), G = [523.25, 587.3, 659.3, 784, 880, 1046.5, 1174.7, 1318.5, 1568, 1760, 2093]; for (let i = 0; i < 62; i++) { const u = i / 62, t = 0.05 + 3.3 * u ** 1.15; ajouter(b, verre(G[Math.floor(r() * (6 + 5 * u))], 1.3), t, (0.5 - 0.34 * u) * (0.6 + 0.4 * r())); } ajouter(b, osc(3, (t) => 130.8 + t, (t) => cl(3, t) * 0.3), 0); return salle(b, 0.6, 0.9, 1.8); };
const envol = () => { const b = buf(2.6), r = rng(121); for (let i = 0; i < 16; i++) ajouter(b, papier(200 + i), 0.05 + 2 * r() * r(), 0.25 + 0.35 * r()); return salle(b, 0.3, 0.8, 0.8); };
/** La petite lumière s'éteint : deux notes de verre qui descendent, sans tristesse. */
const extinction = () => { const b = buf(4.4); [[1046.5, 0, 0.5], [784, 0.7, 0.45], [523.25, 1.5, 0.5]].forEach(([f, a, g]) => ajouter(b, osc(4.4 - a, () => f, (t) => g * lisse(t / 0.35) * expo(Math.max(0, t - 0.4), 0.9)), a)); return salle(b, 0.75, 0.92, 2.2); };
/** Le jour qui vient : large souffle chaud, sans mélodie. */
const aube = () => { const D = 10, b = buf(D), e = (t: number) => lisse(t / 5.5) * (1 - lisse((t - 8) / 2)); [65.4, 98, 130.8, 164.8, 196, 261.6, 329.6, 392].forEach((f, k) => ajouter(b, osc(D, (t) => f * (1 + 0.0016 * Math.sin(TAU * 0.3 * t + k)), (t) => (0.34 / (1 + 0.45 * k)) * e(t) * lisse((t - 0.35 * k) / 3)), 0)); ajouter(b, bande(D, 131, (t) => 400 + 900 * e(t), 0.6, (t) => e(t) * 0.24), 0); return salle(b, 0.6, 0.92, 2.4); };
const souffleS = () => fondu(bande(1.5, 141, (t) => 900 - 360 * (t / 1.5), 0.8, (t) => cl(1.5, t) ** 1.7), 0.05, 0.3);
const grave = () => { const b = buf(3); for (const f of [43.6, 65.4]) ajouter(b, osc(3, () => f, (t) => att(t, 0.03) * expo(t, 0.9)), 0, 0.7); ajouter(b, bruit(1, 151, () => 240, (t) => expo(t, 0.18)), 0, 0.4); return salle(b, 0.5, 0.9, 2); };

/** Écrit tous les bruitages du lieu dans `dir`. */
export function genererCurieLumiere(dir: string): void {
  const S = (nom: string, b: Float32Array, pic = 0.7) => ecrireSfx(dir, nom, b, pic);
  S("rue-soir", rueSoir(), 0.5); S("mer", mer(), 0.6); S("labo", labo(), 0.4); S("matin", matin(), 0.5); S("salle-gala", salleGala(), 0.5); S("bravos", bravos(), 0.6); S("parvis", parvisB(), 0.5); S("nef", nefB(), 0.5); S("crypte", crypteB(), 0.5); S("archives", archivesB(), 0.4); S("neige", neigeB(), 0.5); S("rue-noms", rueNoms(), 0.5); S("aube-oiseaux", aubeOiseaux(), 0.5); S("lueur", lueur(), 0.4);
  S("pas-1", salle(pas("asphalte", 3, 1), 0.2, 0.7, 0.3)); S("pas-2", salle(pas("asphalte", 8, 0.9), 0.2, 0.7, 0.3)); for (let k = 0; k < 3; k++) S(`zero-${k}`, zero(k)); S("dollar", dollar()); S("poches", poches()); S("sirene", sirene()); S("mouette", mouette(), 0.6); for (let k = 0; k < 5; k++) S(`tube-${k}`, tube(k)); S("plume", plume(), 0.6); S("frole", etoffe(61, 0.42), 0.6); S("fiole", fiole()); S("rideau", rideau(), 0.6); S("medaille", medaille()); S("coupole", coupole()); S("plomb", plomb(), 0.8); S("liseret", liseret(), 0.6); S("couvercle", couvercle()); S("compteur", compteur()); S("page", page()); S("pousse", pousse()); S("grande-porte", grandePorte(), 0.8); S("noms", nomsS()); S("envol", envol(), 0.6); S("extinction", extinction(), 0.6); S("aube", aube(), 0.7); S("souffle", souffleS(), 0.5); S("grave", grave(), 0.75);
}
