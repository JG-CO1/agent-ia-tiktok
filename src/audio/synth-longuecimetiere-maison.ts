/**
 * Bruitages du lieu « maison » (longue du cimetière : la petite maison sous le mur, les fouilles, le gâteau) : 100 % synthétisés, déterministes, AUCUN mot, aucune voix, aucun échantillon externe.
 *   Cuisine : farine, fouet, louche, crepe, plop, porcelaine, cuillere, coupe, bougies, dome, frotte.   Salon : aiguilles, laine, moufle, patte, porte-ouvre, porte-ferme, papier, joujou.
 *   Pas : pas-bois-1/2, pas-carreau-1/2, course-1/2, semelle.   Chambre : draps, interrupteur.   Fouilles : livre, deroule, vase, tiroir, vol, chute-1/2/3, pot, genoux.   Divers : souffle, souffle-2, remontoir.
 *   Boucles (8 s, sans raccord) : amb-cuisine, amb-dehors, amb-feu, amb-nuit, amb-salon, amb-gris, amb-neige, amb-hiver.
 * Les cloches et la boîte à musique viennent des sons communs. Générés par `npx tsx scripts/gen-sfx-longuecimetiere-maison.ts`.
 */
import { buf, expo, att, lisse, rng, ajouter, fondu, bande, bruit, cloche, ecrireSfx, type Partiel } from "./synth-numbers";
import { boucle, humide, osc } from "./synth-longuecimetiere";

const cl = (d: number, t: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, t / d)));
const TOLE: Partiel[] = [[1, 1, 1], [1.52, 0.7, 0.7], [2.41, 0.55, 0.5], [3.35, 0.4, 0.35], [5.2, 0.2, 0.2]];
const VERRE: Partiel[] = [[1, 1, 1], [2.32, 0.4, 0.5], [4.25, 0.24, 0.3], [6.63, 0.1, 0.16]];
const FAIENCE: Partiel[] = [[1, 1, 1], [1.83, 0.6, 0.5], [2.74, 0.4, 0.35], [4.1, 0.22, 0.2]];
const choc = (b: Float32Array, t0: number, f: number, d: number, v: number) => ajouter(b, osc(d * 5, (t) => f * (1 - 0.25 * t), (t) => att(t, 0.002) * expo(t, d)), t0, v);
const etoffe = (g: number, d: number, f = 1000) => () => { const b = buf(d + 0.1); ajouter(b, bande(d, g, (t) => f + 1300 * cl(d, t), 0.7, (t) => cl(d, t) ** 1.5), 0); return fondu(b, 0.005, 0.08); };

// ------------------------------------------------------------------ La cuisine
/** Le nuage de farine : un « pouf » mat, puis la poussière qui retombe. */
const farine = () => { const b = buf(1.3); choc(b, 0, 96, 0.05, 0.9); ajouter(b, bande(0.5, 2101, (t) => 700 + 1900 * t, 0.7, (t) => att(t, 0.012) * expo(t, 0.13)), 0); ajouter(b, bande(1.1, 2102, () => 3200, 0.8, (t) => cl(1.1, t) * 0.16), 0.12); return fondu(b, 0.002, 0.25); };
const fouet = () => { const b = buf(1.6), r = rng(2103); for (let i = 0; i < 13; i++) { ajouter(b, bande(0.1, 2110 + i, (t) => 1500 + 1700 * cl(0.1, t), 1.1, (t) => cl(0.1, t)), 0.02 + i * 0.115, 0.55); if (i % 2) ajouter(b, cloche(1750 + 260 * r(), 0.2, TOLE, 0.04, { frappe: 0.3 }), 0.05 + i * 0.115, 0.24); } return fondu(b, 0.004, 0.12); };
/** La cuillère en bois qui bat la mesure sur le saladier. */
const louche = () => { const b = buf(0.4); choc(b, 0, 410, 0.02, 0.9); choc(b, 0, 1080, 0.01, 0.4); ajouter(b, cloche(930, 0.3, FAIENCE, 0.06, { frappe: 0.2 }), 0.002, 0.3); return fondu(b, 0.001, 0.08); };
/** La crêpe qui tourne en l'air. */
const crepe = () => { const b = buf(1.0); for (let i = 0; i < 5; i++) ajouter(b, bande(0.15, 2130 + i, (t) => 420 + 900 * cl(0.15, t), 0.8, (t) => cl(0.15, t) ** 1.3), 0.02 + i * 0.165, 0.9 - 0.1 * i); return fondu(b, 0.004, 0.1); };
/** Elle retombe sur la tour. */
const plop = () => { const b = buf(0.45); choc(b, 0, 132, 0.045, 1); ajouter(b, bruit(0.16, 2140, () => 900, (t) => att(t, 0.003) * expo(t, 0.03) * 0.8), 0); return fondu(b, 0.002, 0.1); };
const porcelaine = () => { const b = buf(0.6); choc(b, 0, 210, 0.02, 0.6); ajouter(b, cloche(1180, 0.5, FAIENCE, 0.09, { frappe: 0.4 }), 0, 0.7); ajouter(b, cloche(1235, 0.3, FAIENCE, 0.05, { frappe: 0.3 }), 0.06, 0.3); return fondu(b, 0.001, 0.12); };
const cuillere = () => { const b = buf(0.9); ajouter(b, cloche(2480, 0.8, VERRE, 0.16, { frappe: 0.3 }), 0, 0.8); ajouter(b, cloche(2560, 0.5, VERRE, 0.08, { frappe: 0.2 }), 0.075, 0.4); choc(b, 0, 260, 0.014, 0.4); return fondu(humide(b, 0.2, 0.2), 0.0006, 0.2); };
const coupe = () => { const b = buf(0.55), r = rng(2150); ajouter(b, bande(0.3, 2151, (t) => 900 - 300 * (t / 0.3), 0.9, (t) => cl(0.3, t) * 0.6), 0); for (let i = 0; i < 9; i++) ajouter(b, bande(0.02, 2160 + i, () => 1300 + 1800 * r(), 1.4, (t) => expo(t, 0.005)), 0.03 + 0.25 * r(), 0.4); ajouter(b, cloche(1420, 0.2, FAIENCE, 0.04, { frappe: 0.3 }), 0.3, 0.4); return fondu(b, 0.004, 0.08); };
/** Il souffle les bougies (de l'air, aucune voix), les flammes s'éteignent. */
const bougies = () => { const b = buf(1.1); ajouter(b, bande(0.45, 2170, (t) => 1500 + 900 * (t / 0.45), 0.8, (t) => att(t, 0.05) * (1 - lisse((t - 0.25) / 0.2))), 0); for (let i = 0; i < 5; i++) ajouter(b, bande(0.12, 2171 + i, () => 2600, 1, (t) => expo(t, 0.03)), 0.2 + i * 0.05, 0.25); return fondu(b, 0.01, 0.3); };
const dome = () => { const b = buf(1.5); ajouter(b, cloche(1310, 1.4, VERRE, 0.36, { frappe: 0.25 }), 0, 0.8); ajouter(b, cloche(1322, 0.8, VERRE, 0.14, { frappe: 0.2 }), 0.09, 0.4); choc(b, 0, 190, 0.02, 0.5); return fondu(humide(b, 0.25, 0.2), 0.0008, 0.4); };
const frotte = () => { const b = buf(0.8); for (let i = 0; i < 3; i++) ajouter(b, bande(0.2, 2180 + i, (t) => 1500 + 900 * cl(0.2, t), 0.8, (t) => cl(0.2, t) ** 1.4), 0.02 + i * 0.24, 0.8); return fondu(b, 0.005, 0.1); };

// ------------------------------------------------------------------ Le salon, l'entrée
const aiguilles = () => { const b = buf(2.0), r = rng(2201); for (let i = 0; i < 11; i++) { const f = 1900 + 500 * r(); ajouter(b, osc(0.05, () => f, (t) => att(t, 0.0006) * expo(t, 0.008)), 0.02 + i * 0.175 + 0.02 * r(), 0.5 + 0.3 * r()); ajouter(b, osc(0.04, () => f * 1.7, (t) => att(t, 0.0006) * expo(t, 0.005)), 0.03 + i * 0.175, 0.25); } return fondu(b, 0.001, 0.1); };
/** Tout doux : les moufles l'une contre l'autre. */
const moufle = () => { const b = buf(0.34); ajouter(b, bruit(0.2, 2210, () => 420, (t) => att(t, 0.006) * expo(t, 0.05)), 0); choc(b, 0, 104, 0.03, 0.5); return fondu(b, 0.004, 0.08); };
const patte = () => { const b = buf(0.3); choc(b, 0, 150, 0.018, 0.5); ajouter(b, bruit(0.1, 2220, () => 700, (t) => expo(t, 0.02) * 0.5), 0); return fondu(b, 0.003, 0.08); };
const porte = (ferme: boolean) => () => { const b = buf(1.1), r = rng(ferme ? 2230 : 2231), t1 = ferme ? 0.55 : 0; ajouter(b, osc(0.5, (t) => (ferme ? 330 - 90 * t : 240 + 130 * t) + 26 * Math.sin(t * 63), (t) => cl(0.5, t) * 0.16 * (0.5 + 0.5 * Math.sin(t * 170))), ferme ? 0 : 0.1); for (let i = 0; i < 3; i++) choc(b, t1 + i * 0.03, 900 - 200 * i + 80 * r(), 0.008, 0.6); choc(b, t1 + 0.05, ferme ? 88 : 140, ferme ? 0.07 : 0.03, ferme ? 1 : 0.5); if (!ferme) ajouter(b, bande(0.8, 2235, (t) => 500 + 500 * t, 0.6, (t) => cl(0.8, t) * 0.35), 0.2); return fondu(b, 0.003, 0.2); };
const papier = () => { const b = buf(0.6), r = rng(2240); for (let i = 0; i < 12; i++) ajouter(b, bande(0.04, 2241 + i, () => 2300 + 2500 * r(), 1, (t) => expo(t, 0.01)), 0.4 * r(), 0.25 + 0.5 * r()); return fondu(b, 0.004, 0.12); };
const joujou = () => { const b = buf(0.6); for (let i = 0; i < 3; i++) choc(b, i * 0.14, 520 + 90 * (i % 2), 0.014, 0.8 - 0.15 * i); return fondu(b, 0.001, 0.08); };

// ------------------------------------------------------------------ Les pas
const pasBois = (g: number, f: number, n = 7) => () => { const b = buf(0.34), r = rng(g); choc(b, 0, f, 0.03, 0.9); choc(b, 0.004, f * 2.6, 0.012, 0.35); for (let i = 0; i < n; i++) ajouter(b, bande(0.02, g + 5 + i, () => 900 + 1300 * r(), 1.3, (t) => expo(t, 0.006)), 0.07 * r(), 0.12 + 0.2 * r()); return fondu(b, 0.001, 0.08); };
const pasCarreau = (g: number, f: number) => () => { const b = buf(0.26); choc(b, 0, f, 0.014, 0.8); choc(b, 0.002, f * 3.1, 0.007, 0.35); ajouter(b, bruit(0.08, g, () => 1600, (t) => expo(t, 0.012) * 0.4), 0); return fondu(b, 0.001, 0.06); };
/** La semelle pleine de terre : le pas, puis deux ou trois grains qui roulent. */
const semelle = () => { const b = buf(0.7), r = rng(2260); choc(b, 0, 98, 0.04, 1); for (let i = 0; i < 18; i++) ajouter(b, bande(0.03, 2261 + i, () => 700 + 1500 * r(), 1.3, (t) => expo(t, 0.008)), 0.02 + 0.5 * r() ** 1.6, 0.2 + 0.4 * r()); return fondu(b, 0.001, 0.15); };

// ------------------------------------------------------------------ La chambre
const interrupteur = () => { const b = buf(0.25); choc(b, 0, 1500, 0.006, 0.9); choc(b, 0.035, 980, 0.008, 0.6); return fondu(b, 0.0006, 0.06); };
/** Le ressort de la boîte à musique qu'on remonte. */
const remontoir = () => { const b = buf(0.9); for (let i = 0; i < 9; i++) choc(b, 0.02 + i * 0.085, 1700 + 140 * (i % 3), 0.006, 0.5 + 0.04 * i); return fondu(b, 0.001, 0.1); };

// ------------------------------------------------------------------ Les fouilles
const livre = () => { const b = buf(0.6); choc(b, 0, 118, 0.05, 1); choc(b, 0.002, 300, 0.02, 0.4); ajouter(b, bande(0.25, 2301, (t) => 1900 - 2000 * t, 0.7, (t) => expo(t, 0.06) * 0.5), 0.01); return fondu(b, 0.001, 0.12); };
/** Un long papier qui se déroule. */
const deroule = () => { const b = buf(1.1), r = rng(2310); ajouter(b, bande(0.9, 2311, (t) => 2000 + 1500 * Math.abs(Math.sin(t * 13)), 0.7, (t) => cl(0.9, t) * 0.55), 0); for (let i = 0; i < 16; i++) ajouter(b, bande(0.03, 2320 + i, () => 2400 + 2000 * r(), 1.1, (t) => expo(t, 0.007)), 0.8 * r(), 0.3); return fondu(b, 0.005, 0.15); };
const vaseS = () => { const b = buf(0.8); ajouter(b, cloche(690, 0.7, FAIENCE, 0.13, { frappe: 0.3 }), 0, 0.8); ajouter(b, cloche(712, 0.4, FAIENCE, 0.06, { frappe: 0.3 }), 0.07, 0.35); choc(b, 0, 170, 0.02, 0.5); return fondu(b, 0.001, 0.2); };
const tiroir = () => { const b = buf(0.6), r = rng(2330); ajouter(b, bande(0.26, 2331, (t) => 420 + 500 * (t / 0.26), 0.8, (t) => cl(0.26, t)), 0); choc(b, 0.25, 160, 0.035, 1); for (let i = 0; i < 6; i++) ajouter(b, cloche(1500 + 900 * r(), 0.2, TOLE, 0.04, { frappe: 0.3 }), 0.24 + 0.12 * r(), 0.2); return fondu(b, 0.003, 0.12); };
const vol = () => { const b = buf(0.6); ajouter(b, bande(0.5, 2340, (t) => 600 + 1700 * cl(0.5, t), 0.8, (t) => cl(0.5, t) ** 1.7), 0); return fondu(b, 0.01, 0.08); };
const chute = (g: number, k: number) => () => { const b = buf(0.6), r = rng(g); if (k === 0) { choc(b, 0, 130, 0.035, 1); choc(b, 0.13, 150, 0.02, 0.35); ajouter(b, bruit(0.12, g + 1, () => 800, (t) => expo(t, 0.02) * 0.6), 0); } else if (k === 1) { for (let i = 0; i < 4; i++) ajouter(b, cloche(980 + 700 * r(), 0.3, TOLE, 0.07 - 0.01 * i, { frappe: 0.4 }), [0, 0.12, 0.2, 0.26][i], 0.7 - 0.14 * i); } else { for (let i = 0; i < 4; i++) choc(b, [0, 0.11, 0.19, 0.24][i], 430 + 240 * r(), 0.016, 0.9 - 0.18 * i); } return fondu(b, 0.001, 0.12); };
const pot = () => { const b = buf(0.6); ajouter(b, cloche(1560, 0.5, VERRE, 0.09, { frappe: 0.4 }), 0, 0.7); choc(b, 0, 240, 0.018, 0.6); return fondu(b, 0.001, 0.15); };
/** Il s'assoit par terre : l'étoffe, puis le parquet. */
const genoux = () => { const b = buf(1.0); ajouter(b, bande(0.5, 2360, (t) => 800 + 900 * cl(0.5, t), 0.7, (t) => cl(0.5, t) ** 1.5 * 0.6), 0); choc(b, 0.4, 84, 0.06, 1); choc(b, 0.46, 190, 0.02, 0.3); return fondu(b, 0.005, 0.2); };
const souffle = (d: number, g: number, a: number, z: number) => () => { const b = buf(d); ajouter(b, bande(d, g, (t) => a + (z - a) * cl(d, t), 0.7, (t) => cl(d, t) ** 2), 0); return fondu(b, 0.02, 0.1); };

// ------------------------------------------------------------------ Ambiances (8 s, tout ce qui bat est un multiple de la boucle)
const D = 8.4, W = 6.2832 / 8, vent = (g: number, f: number, prof: number, a: number) => bande(D, g, (t) => f * (1 + prof * Math.sin(W * t) + 0.5 * prof * Math.sin(3 * W * t + 1)), 0.6, (t) => a * (0.62 + 0.26 * Math.sin(2 * W * t + g) + 0.12 * Math.sin(5 * W * t)));
const oiseaux = (b: Float32Array, g: number, n: number, a: number) => { const r = rng(g); for (let i = 0; i < n; i++) { const t0 = 0.3 + 7.2 * r(), f = 2500 + 1700 * r(), m = 2 + Math.floor(3 * r()), v = a * (0.35 + 0.65 * r()); for (let k = 0; k < m; k++) ajouter(b, osc(0.08, (t) => f * (1 + (k % 2 ? -1 : 1) * 2.4 * t), (t) => cl(0.08, t)), t0 + k * 0.12, v); } };
/** L'horloge de la cuisine : huit battements par boucle. */
const horloge = (b: Float32Array, a: number) => { for (let i = 0; i < 9; i++) { choc(b, 0.45 + i, i % 2 ? 1250 : 1580, 0.007, a); choc(b, 0.45 + i, 320, 0.012, a * 0.5); } };
const muettes = (b: Float32Array, g: number, n: number, a: number) => { const r = rng(g); for (let i = 0; i < n; i++) ajouter(b, cloche(1700 + 900 * r(), 0.5, TOLE, 0.05, { frappe: 0.1 }), 0.3 + 7.2 * r(), a * (0.5 + 0.5 * r())); };
const bulles = (b: Float32Array, g: number, n: number, a: number) => { const r = rng(g); for (let i = 0; i < n; i++) { const f = 180 + 330 * r(); ajouter(b, osc(0.07, (t) => f * (1 + 4 * t), (t) => cl(0.07, t)), 8.2 * r(), a * (0.4 + 0.6 * r())); } };
const crepite = (b: Float32Array, g: number, n: number, a: number) => { const r = rng(g); for (let i = 0; i < n; i++) ajouter(b, bande(0.03, g + 9 + i, () => 1100 + 2800 * r(), 1.6, (t) => expo(t, 0.005)), 8.2 * r(), a * (0.2 + 0.8 * r() ** 3)); };
const ambCuisine = () => { const b = buf(D); ajouter(b, bruit(D, 2401, () => 480, () => 0.2), 0); bulles(b, 2402, 74, 0.22); horloge(b, 0.14); oiseaux(b, 2403, 6, 0.07); return boucle(b); };
const ambDehors = () => { const b = buf(D); ajouter(b, vent(2411, 540, 0.28, 0.5), 0); oiseaux(b, 2412, 16, 0.2); muettes(b, 2413, 7, 0.08); return boucle(b); };
const ambFeu = () => { const b = buf(D); ajouter(b, bruit(D, 2421, () => 300, (t) => 0.5 + 0.12 * Math.sin(3 * W * t)), 0); crepite(b, 2422, 90, 0.5); ajouter(b, vent(2423, 380, 0.3, 0.14), 0); return boucle(b); };
const ambNuit = () => { const b = buf(D); ajouter(b, vent(2431, 320, 0.25, 0.34), 0); horloge(b, 0.1); for (let i = 0; i < 20; i++) for (let k = 0; k < 3; k++) ajouter(b, osc(0.03, () => 4300 + 120 * (i % 3), (t) => cl(0.03, t)), 0.05 + i * 0.41 + k * 0.045, 0.06); return boucle(b); };
const ambSalon = () => { const b = buf(D); ajouter(b, vent(2441, 460, 0.25, 0.26), 0); horloge(b, 0.16); oiseaux(b, 2442, 7, 0.07); return boucle(b); };
/** Après l'orage : l'air lourd, les gouttières qui finissent de goutter. */
const ambGris = () => { const b = buf(D), r = rng(2451); ajouter(b, vent(2452, 400, 0.35, 0.5), 0); for (let i = 0; i < 24; i++) { const f = 900 + 900 * r(); ajouter(b, osc(0.07, (t) => f * (1 + 2 * t), (t) => att(t, 0.002) * expo(t, 0.018)), 8 * r(), 0.08 + 0.12 * r()); } horloge(b, 0.08); return boucle(b); };
const ambNeige = () => { const b = buf(D); ajouter(b, vent(2461, 280, 0.35, 0.6), 0); ajouter(b, vent(2462, 2000, 0.2, 0.1), 0); muettes(b, 2463, 4, 0.05); return boucle(b); };
/** La cuisine en hiver : le vent derrière la vitre, l'horloge, la bougie. */
const ambHiver = () => { const b = buf(D); ajouter(b, vent(2471, 260, 0.3, 0.34), 0); horloge(b, 0.12); crepite(b, 2472, 16, 0.16); return boucle(b); };

export function genererLonguecimetiereMaison(dir: string): void {
  const w = (n: string, b: Float32Array, p = 0.7) => ecrireSfx(dir, n, b, p);
  const S: Record<string, () => Float32Array> = {
    farine, fouet, louche, crepe, plop, porcelaine, cuillere, coupe, bougies, dome, frotte, aiguilles, laine: etoffe(2205, 0.4, 700), moufle, patte, "porte-ouvre": porte(false), "porte-ferme": porte(true), papier, joujou,
    "pas-bois-1": pasBois(2250, 112), "pas-bois-2": pasBois(2251, 98), "pas-carreau-1": pasCarreau(2252, 240), "pas-carreau-2": pasCarreau(2253, 210), "course-1": pasBois(2254, 92, 12), "course-2": pasBois(2255, 80, 12), semelle,
    draps: etoffe(2271, 0.6, 800), interrupteur, remontoir, livre, deroule, vase: vaseS, tiroir, vol, "chute-1": chute(2350, 0), "chute-2": chute(2351, 1), "chute-3": chute(2352, 2), pot, genoux, souffle: souffle(0.55, 2371, 500, 1900), "souffle-2": souffle(0.9, 2372, 340, 1200),
  };
  for (const [n, f] of Object.entries(S)) w(n, f());
  const A: Record<string, () => Float32Array> = { cuisine: ambCuisine, dehors: ambDehors, feu: ambFeu, nuit: ambNuit, salon: ambSalon, gris: ambGris, neige: ambNeige, hiver: ambHiver };
  for (const [n, f] of Object.entries(A)) w(`amb-${n}`, f(), 0.5);
}
