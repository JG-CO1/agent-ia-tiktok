/**
 * Bruitages synthétisés des lieux « olympique » et « trophees » du documentaire Michael Jordan (vidéo sportive 16:9) : salle de compétition, ballon, huée de foule en bruit filtré
 * (aucune voix, aucun mot, aucune musique), tableau d'affichage, médailles, projecteurs, cartes du palmarès, tintements, rideau, ambiances de terrains de quartier.
 * 100 % déterministes (aucun échantillon externe), construits avec les primitives de synth-numbers.ts.
 */
import { SR, TAU, buf, sin, expo, att, lisse, rng, ajouter, fondu, bande, aigu, bruit, passeBas, passeHaut, reverbe, filtreBande, periodique, cloche, PARTIELS_CHAUDE, PARTIELS_BRONZE, vent } from "./synth-numbers";

const fper = (f: number, sec: number) => Math.max(1, Math.round(f * sec)) / sec;
/** `b` + sa réverbération (`humide`), `queue` secondes de rab. */
export function salle(b: Float32Array, humide: number, decay = 0.8, queue = 0.8) {
  const x = new Float32Array(b.length + Math.round(queue * SR));
  x.set(b);
  const r = reverbe(x, decay, 0.5);
  for (let i = 0; i < x.length; i++) x[i] += r[i] * humide;
  return x;
}

// ================================================================== Salle et public
/** Rumeur d'une grande salle comble (boucle parfaite) : grondement de bruit filtré, sans voix. */
export function rumeurSalle(sec = 8, graine = 11, centre = 780) {
  const n = Math.round(sec * SR);
  const r = rng(graine);
  const b = new Float32Array(n);
  for (let i = 0; i < n; i++) b[i] = r() * 2 - 1;
  const lo = periodique(b, (t3) => filtreBande(t3, centre, 0.55));
  const hi = periodique(b, (t3) => filtreBande(t3, centre * 2.6, 0.8));
  const f1 = fper(0.25, sec);
  const f2 = fper(0.625, sec);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const m = 0.7 + 0.2 * Math.sin(TAU * f1 * t + 0.5) + 0.1 * Math.sin(TAU * f2 * t + 2);
    out[i] = (lo[i] * 0.9 + hi[i] * 0.35) * m;
  }
  return periodique(out, (t3) => passeBas(t3, () => 2600));
}
/** Applaudissements et ovation : battements de mains (grains filtrés) de plus en plus denses, sur un grondement de public. */
export function ovation(dur = 5, graine = 21, densiteMax = 1) {
  const b = buf(dur);
  const r = rng(graine);
  const roar = bande(dur, graine + 1, (t) => 900 + 500 * Math.sin(t * 1.7), 0.5, (t) => lisse(t / (dur * 0.35)) * lisse((dur - t) / (dur * 0.35)) * 0.5);
  for (let i = 0; i < b.length; i++) b[i] += roar[i];
  const nb = Math.round(dur * 120 * densiteMax);
  for (let k = 0; k < nb; k++) {
    const t0 = r() * (dur - 0.05);
    const env = lisse(t0 / (dur * 0.3)) * lisse((dur - t0) / (dur * 0.3));
    if (r() > env) continue;
    const f = 1400 + r() * 2600;
    ajouter(b, bande(0.05, graine + 10 + k, () => f, 2.2, (t) => expo(t, 0.008)), t0, 0.25 + 0.5 * r());
  }
  return fondu(b, 0.02, Math.min(0.9, dur * 0.2));
}
/** Déclic d'appareil photo (flash) : petit claquement aigu. */
export function flash(graine = 31) {
  const b = buf(0.22);
  ajouter(b, aigu(0.03, graine, (t) => expo(t, 0.006) * att(t, 0.0004)), 0, 0.5);
  ajouter(b, bande(0.2, graine + 1, (t) => 5200 - 3000 * t, 1.6, (t) => expo(t, 0.03) * att(t, 0.001)), 0.012, 0.55);
  for (let i = 0; i < b.length; i++) b[i] += sin(1900 - 3000 * (i / SR), i / SR) * expo(i / SR, 0.05) * 0.2;
  return fondu(b, 0.0005, 0.05);
}

// ================================================================== Parquet et ballon
/** Pas sur parquet : choc sourd + semelle qui crisse un peu. */
export function pasParquet(graine: number, vel = 1) {
  const b = buf(0.4);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += (sin(95 * (1 - 0.35 * lisse(t / 0.12)), t) * expo(t, 0.07) + 0.35 * sin(210, t) * expo(t, 0.025)) * att(t, 0.002) * vel;
  }
  ajouter(b, bande(0.2, graine, () => 950, 2.4, (t) => att(t, 0.002) * expo(t, 0.04)), 0.005, 0.3 * vel);
  ajouter(b, bande(0.14, graine + 5, (t) => 3400 + 1800 * Math.sin(t * 70), 3, (t) => att(t, 0.01) * expo(t, 0.05)), 0.03, 0.12 * vel);
  return fondu(b, 0.001, 0.05);
}
/** Rebond de ballon sur parquet (`vel` : 0 à 1). */
export function rebond(vel = 1) {
  const b = buf(0.4);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += sin(150 * (1 - 0.4 * lisse(t / 0.1)), t) * expo(t, 0.05) * att(t, 0.0015) * 0.9 * vel;
    b[i] += sin(320, t) * expo(t, 0.02) * 0.2 * vel;
  }
  ajouter(b, bande(0.2, 61, () => 800, 1.8, (t) => att(t, 0.001) * expo(t, 0.025)), 0, 0.4 * vel);
  return fondu(b, 0.0005, 0.08);
}
/** Passe : le ballon claque dans les mains. */
export function passe() {
  const b = buf(0.3);
  ajouter(b, bande(0.2, 71, () => 1900, 1.6, (t) => att(t, 0.001) * expo(t, 0.03)), 0, 0.9);
  for (let i = 0; i < b.length; i++) b[i] += sin(180 * (1 - 0.3 * lisse(i / SR / 0.1)), i / SR) * expo(i / SR, 0.05) * 0.6;
  return fondu(b, 0.0005, 0.06);
}
/** Filet : froissement doux et rapide du ballon qui traverse. */
export function swish(graine = 81) {
  const b = bande(0.5, graine, (t) => 4200 - 2200 * lisse(t / 0.3), 1.2, (t) => att(t, 0.015) * expo(t, 0.12));
  const h = aigu(0.5, graine + 1, (t) => att(t, 0.02) * expo(t, 0.09) * 0.25);
  passeHaut(h, 4200);
  for (let i = 0; i < b.length; i++) b[i] += h[i];
  return fondu(b, 0.002, 0.15);
}
/** Dunk : choc au cercle (métal), panneau qui vibre, filet, puis trois rebonds amortis. */
export function dunk() {
  const b = buf(1.7);
  ajouter(b, cloche(430, 1.0, [[1, 1, 0.5], [1.52, 0.5, 0.35], [2.34, 0.4, 0.25], [3.3, 0.25, 0.15]], 0.3, { frappe: 0.7, brillance: 4000 }), 0, 0.8);
  ajouter(b, bande(0.5, 91, () => 260, 1.6, (t) => att(t, 0.002) * expo(t, 0.12)), 0, 0.9);
  ajouter(b, swish(92), 0.06, 0.8);
  ajouter(b, rebond(0.8), 0.5, 0.9);
  ajouter(b, rebond(0.55), 0.92, 0.9);
  ajouter(b, rebond(0.32), 1.25, 0.9);
  return fondu(b, 0.0005, 0.2);
}

// ================================================================== Tableau, podium, médailles
/** Buzzer de fin de match (long, rauque). */
export function buzzer() {
  const b = buf(1.1);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const x = Math.sign(sin(212, t)) * 0.5 + Math.sign(sin(214.5, t)) * 0.5 + 0.4 * sin(424, t);
    b[i] = x * att(t, 0.01) * lisse((1.1 - t) / 0.12);
  }
  passeBas(b, () => 2400);
  return salle(b, 0.18, 0.7, 0.5);
}
/** Podium doré qui monte : grondement mécanique qui s'élève, cliquetis. */
export function podiumMonte(dur = 1.6) {
  const b = buf(dur);
  const g = bruit(dur, 101, (t) => 160 + 140 * (t / dur), (t) => lisse(t / 0.3) * lisse((dur - t) / 0.4) * 0.9);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = g[i] + sin(48 + 40 * (t / dur), t) * lisse(t / 0.3) * lisse((dur - t) / 0.4) * 0.55;
  }
  for (let t = 0.1; t < dur - 0.2; t += 0.09) ajouter(b, bande(0.03, 105 + Math.round(t * 100), () => 1500, 2, (u) => expo(u, 0.007)), t, 0.25);
  return fondu(b, 0.02, 0.3);
}
/** Pastille du tableau qui s'allume : bip clair, de plus en plus aigu (`k` de 0 à 7). */
export function pastille(k: number) {
  const f = 523.25 * Math.pow(2, (k * 2) / 12);
  const b = buf(0.4);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = (sin(f, t) + 0.35 * sin(2 * f, t, 1) + 0.12 * sin(3 * f, t, 2)) * att(t, 0.003) * expo(t, 0.12);
  }
  return salle(fondu(b, 0.001, 0.1), 0.12, 0.6, 0.2);
}
/** « 8 – 0 » : deux notes brillantes. */
export function huitZero() {
  const b = buf(1.2);
  ajouter(b, cloche(784, 1.0, PARTIELS_CHAUDE, 0.5, { frappe: 0.2 }), 0, 0.8);
  ajouter(b, cloche(1174.7, 1.0, PARTIELS_CHAUDE, 0.5, { frappe: 0.2 }), 0.14, 0.7);
  return salle(b, 0.18, 0.75, 0.4);
}
/** « +44 » : ping puis scintillement qui monte. */
export function plus44() {
  const b = buf(1.4);
  ajouter(b, cloche(1046.5, 1.2, PARTIELS_CHAUDE, 0.6, { frappe: 0.25 }), 0, 0.8);
  const r = rng(111);
  for (let k = 0; k < 14; k++) ajouter(b, cloche(2093 * Math.pow(2, (k % 5) / 12 * 2), 0.4, PARTIELS_CHAUDE, 0.12, { frappe: 0.05 }), 0.08 + k * 0.06 + r() * 0.02, 0.12 + 0.008 * k);
  return salle(b, 0.2, 0.75, 0.4);
}
/** Médaille d'or : tintement de métal précieux et scintillement. */
export function medaille() {
  const b = buf(2.4);
  ajouter(b, cloche(1318.5, 2.2, PARTIELS_BRONZE, 0.7, { frappe: 0.3, brillance: 6000 }), 0, 0.75);
  ajouter(b, cloche(1975.5, 1.4, PARTIELS_CHAUDE, 0.4, { frappe: 0.1 }), 0.05, 0.4);
  const r = rng(121);
  for (let k = 0; k < 10; k++) ajouter(b, cloche(2637 + r() * 1600, 0.3, PARTIELS_CHAUDE, 0.08, { frappe: 0.03 }), 0.25 + k * 0.07, 0.1);
  return salle(b, 0.2, 0.78, 0.5);
}
/** Seconde médaille qui arrive : souffle rapide puis tintement. */
export function medaille2() {
  const b = buf(2.6);
  ajouter(b, bande(0.5, 131, (t) => 500 + 4500 * lisse(t / 0.45), 1.1, (t) => lisse(t / 0.4) * lisse((0.5 - t) / 0.08) * 0.8), 0, 0.5);
  ajouter(b, medaille(), 0.42, 1);
  return fondu(b, 0.005, 0.3);
}
/** Confettis : détonation sourde puis crépitement. */
export function confettis(dur = 2.2) {
  const b = buf(dur);
  for (let i = 0; i < Math.round(0.4 * SR); i++) b[i] += sin(70 * (1 - 0.4 * lisse(i / SR / 0.2)), i / SR) * expo(i / SR, 0.08) * 0.7;
  ajouter(b, bande(0.3, 141, () => 1600, 0.7, (t) => att(t, 0.002) * expo(t, 0.08)), 0, 0.5);
  const r = rng(142);
  for (let k = 0; k < 90; k++) {
    const t0 = 0.12 + r() * (dur - 0.6);
    ajouter(b, aigu(0.02, 150 + k, (t) => expo(t, 0.004)), t0, (0.1 + 0.25 * r()) * lisse((dur - t0) / 0.8));
  }
  return fondu(b, 0.001, 0.4);
}

// ================================================================== Projecteurs, cartes, rideau, ambiances
/** Projecteur qui s'allume : relais qui claque, ballast qui chauffe. */
export function projecteur() {
  const b = buf(1.1);
  ajouter(b, aigu(0.03, 161, (t) => expo(t, 0.006)), 0, 0.5);
  for (let i = 0; i < Math.round(0.3 * SR); i++) b[i] += sin(70 * (1 - 0.3 * lisse(i / SR / 0.15)), i / SR) * expo(i / SR, 0.08) * 0.7;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += (sin(100, t) + 0.5 * sin(200, t, 1) + 0.25 * sin(300, t, 2)) * lisse(t / 0.35) * expo(Math.max(0, t - 0.35), 0.3) * 0.25;
  }
  return salle(fondu(b, 0.001, 0.25), 0.15, 0.75, 0.4);
}
/** Tintement d'un objet doré qui apparaît (`k` de 0 à 2 : trois hauteurs). */
export function tintement(k: number) {
  const f = [1568, 1760, 1975.5][k % 3];
  const b = buf(1.8);
  ajouter(b, cloche(f, 1.6, PARTIELS_CHAUDE, 0.7, { frappe: 0.3 }), 0, 0.8);
  ajouter(b, cloche(f * 2.01, 1.0, PARTIELS_CHAUDE, 0.3, { frappe: 0.1 }), 0.03, 0.3);
  return salle(b, 0.22, 0.8, 0.5);
}
/** Carte du palmarès qui s'affiche : glissement de papier et ting discret. */
export function carte() {
  const b = buf(0.7);
  ajouter(b, bande(0.25, 171, (t) => 2200 + 1500 * lisse(t / 0.2), 0.9, (t) => lisse(t / 0.05) * lisse((0.25 - t) / 0.1) * 0.5), 0, 0.5);
  ajouter(b, cloche(1174.7, 0.6, PARTIELS_CHAUDE, 0.3, { frappe: 0.15 }), 0.08, 0.6);
  return salle(fondu(b, 0.002, 0.15), 0.14, 0.7, 0.3);
}
/** Grande carte dorée (30,1) : accord brillant qui s'élargit. */
export function carteOr() {
  const b = buf(2.8);
  for (const [i, f] of [523.25, 784, 1046.5, 1318.5].entries()) ajouter(b, cloche(f, 2.4, PARTIELS_CHAUDE, 1.0, { frappe: 0.15 }), i * 0.06, 0.55);
  ajouter(b, bande(0.6, 181, (t) => 800 + 4000 * lisse(t / 0.5), 1.1, (t) => lisse(t / 0.4) * lisse((0.6 - t) / 0.1) * 0.4), 0, 0.4);
  return salle(b, 0.25, 0.82, 0.6);
}
/** Rideau qui s'écarte : tissu lourd qui glisse, souffle d'air. */
export function rideau(dur = 2.0) {
  const b = bande(dur, 191, (t) => 350 + 260 * lisse(t / dur), 0.7, (t) => lisse(t / 0.35) * lisse((dur - t) / 0.7) * 0.9);
  const g = bruit(dur, 192, () => 200, (t) => lisse(t / 0.3) * lisse((dur - t) / 0.8) * 0.8);
  for (let i = 0; i < b.length; i++) b[i] += g[i];
  return fondu(b, 0.02, 0.5);
}
/** Salle sombre (boucle parfaite) : ronflement de ventilation, souffle d'air, quelques claquements lointains. */
export function sallePleine(sec = 8, graine = 201) {
  const n = Math.round(sec * SR);
  const r = rng(graine);
  const b = new Float32Array(n);
  for (let i = 0; i < n; i++) b[i] = r() * 2 - 1;
  const air = periodique(b, (t3) => filtreBande(t3, 380, 0.8));
  const f = fper(0.375, sec);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    out[i] = air[i] * (0.55 + 0.25 * Math.sin(TAU * f * t)) * 0.6 + (sin(fper(55, sec), t) * 0.22 + sin(fper(110, sec), t, 1) * 0.1) * 0.8;
  }
  return periodique(out, (t3) => passeBas(t3, () => 1400));
}
/** Ambiance de terrain de quartier : ville / mer / neige / toit (boucle parfaite de 8 s). */
export function ambianceTerrain(lieu: "urbain" | "plage" | "neige" | "toit", sec = 8) {
  const n = Math.round(sec * SR);
  const r = rng(lieu.length * 37);
  const b = new Float32Array(n);
  for (let i = 0; i < n; i++) b[i] = r() * 2 - 1;
  if (lieu === "plage") {
    const lo = periodique(b, (t3) => filtreBande(t3, 520, 0.7));
    const hi = periodique(b, (t3) => filtreBande(t3, 3200, 0.9));
    const f = fper(0.125, sec);
    const out = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      const v = Math.max(0, Math.sin(TAU * f * t)) ** 1.8;
      out[i] = lo[i] * (0.25 + 0.75 * v) + hi[i] * 0.25 * v ** 2.5;
    }
    return periodique(out, (t3) => passeBas(t3, () => 4200));
  }
  if (lieu === "neige") return vent(sec, 222, 380);
  if (lieu === "toit") {
    const w = vent(sec, 233, 300);
    const lo = periodique(b, (t3) => filtreBande(t3, 150, 0.8));
    const out = new Float32Array(n);
    for (let i = 0; i < n; i++) out[i] = w[i] * 0.6 + lo[i] * 0.5 + sin(fper(60, sec), i / SR) * 0.15;
    return out;
  }
  // urbain : ville au loin, circulation sourde, quelques klaxons étouffés très rares (aucun)
  const lo = periodique(b, (t3) => filtreBande(t3, 220, 0.7));
  const mi = periodique(b, (t3) => filtreBande(t3, 1100, 0.9));
  const f = fper(0.5, sec);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    out[i] = lo[i] * (0.6 + 0.3 * Math.sin(TAU * f * t)) + mi[i] * 0.18;
  }
  return periodique(out, (t3) => passeBas(t3, () => 2200));
}
/** Nappe sombre de fin : bourdon grave qui s'éteint (aucune mélodie). */
export function nappeFin(dur = 8) {
  const b = buf(dur);
  const g = bruit(dur, 241, () => 220, (t) => lisse(t / 1.5) * lisse((dur - t) / 3.5) * 0.4);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const e = lisse(t / 1.5) * lisse((dur - t) / 3.5);
    b[i] = (sin(55, t) * 0.7 + sin(82.4, t, 1) * 0.35 + sin(110.3, t, 2) * 0.2) * e * 0.6 + g[i];
  }
  return b;
}
