/**
 * Sons des lieux « epreuves » (scène 4 : finales perdues sous la pluie) et « qatar » (scène 5, Coupe du monde 2022) de
 * « La vie de Lionel Messi racontée façon Roblox » : 100 % synthétisés, déterministes, AUCUNE voix, AUCUNE musique, aucun chant de foule.
 * Générés dans video/public/sfx/messi/epreuves/ et video/public/sfx/messi/qatar/.
 * Lancer : `flock /tmp/sfx.lock npx tsx scripts/gen-sfx-messi-d.ts`.
 */
import { SR, TAU, ajouter, att, avecReverbe, bande, bruit, buf, ecrireSfx, expo, fondu, lisse, rng, sin } from "../src/audio/synth-numbers";
import * as S from "../src/audio/synth-sportif-e";

const DE = "video/public/sfx/messi/epreuves";
const DQ = "video/public/sfx/messi/qatar";
const oe = (nom: string, b: Float32Array, pic: number) => ecrireSfx(DE, nom, b, pic);
const oq = (nom: string, b: Float32Array, pic: number) => ecrireSfx(DQ, nom, b, pic);

const mel = (a: number, b: number, k: number) => a + (b - a) * k;
const somme = (...bs: Float32Array[]) => {
  const n = Math.max(...bs.map((b) => b.length));
  const o = new Float32Array(n);
  for (const b of bs) for (let i = 0; i < b.length; i++) o[i] += b[i];
  return o;
};
/** Boucle sans raccord (queue de `xf` secondes fondue sur le début). */
function boucle(b: Float32Array, L: number, xf = 1.2) {
  const n = Math.round(L * SR);
  const x = Math.round(xf * SR);
  const o = new Float32Array(n);
  for (let i = 0; i < n; i++) o[i] = b[i];
  for (let i = 0; i < x; i++) {
    const w = i / x;
    o[i] = b[i] * Math.sin((w * Math.PI) / 2) + b[n + i] * Math.cos((w * Math.PI) / 2);
  }
  return o;
}

// ====================================================================== sons propres
/** Pluie battante sur un stade : nappe de bruit, crépitement de gouttes, ruissellement grave (boucle). */
function pluie(L: number, seed = 1301, force = 1) {
  const xf = 1.2;
  const n = L + xf;
  const s = somme(bruit(n, seed, () => 2600, () => 0.5 * force), bande(n, seed + 1, () => 5200, 0.8, () => 0.18 * force), bruit(n, seed + 2, () => 260, () => 0.25 * force));
  const r = rng(seed + 3);
  for (let k = 0; k < n * 60 * force; k++) ajouter(s, bande(0.015, seed + 10 + (k % 50), () => 2500 + r() * 4000, 1.4, (t) => expo(t, 0.003)), r() * (n - 0.02), 0.08 + r() * 0.14);
  return boucle(s, L, xf);
}
/** Coup de sifflet d'arbitre (roulé). */
function sifflet(sec = 0.55, seed = 1311) {
  const b = buf(sec);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const f = 2950 + 60 * Math.sin(TAU * 31 * t);
    ph += (TAU * f) / SR;
    const roule = 0.75 + 0.25 * Math.sin(TAU * 31 * t);
    b[i] = (Math.sin(ph) + 0.18 * Math.sin(2 * ph)) * roule * lisse(t / 0.02) * lisse((sec - t) / 0.06);
  }
  ajouter(b, bande(sec, seed, () => 3000, 1.2, (t) => 0.12 * lisse(t / 0.02) * lisse((sec - t) / 0.06)), 0, 1);
  return fondu(avecReverbe(b, 0.3, 0.9, 0.84, 0.5), 0.002, 0.05);
}
/** Trois coups de sifflet de fin de match (court, court, long). */
function siffletFin() {
  const b = buf(2.6);
  ajouter(b, sifflet(0.3, 1321), 0, 1);
  ajouter(b, sifflet(0.3, 1322), 0.45, 1);
  ajouter(b, sifflet(1.1, 1323), 0.9, 1);
  return b;
}
/** Frappe de ballon : `force` 0 → touche, 1 → tir ; `mouille` ajoute une gerbe d'eau. */
function frappe(force = 1, seed = 1331, mouille = 0) {
  const b = buf(0.7);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = sin(mel(170, 110, force) * (1 + 0.9 * expo(t, 0.008)), t) * expo(t, mel(0.03, 0.08, force)) * att(t, 0.0006);
  }
  ajouter(b, bande(0.05, seed, () => mel(1700, 1100, force), 1.3, (t) => expo(t, 0.008)), 0, mel(0.4, 0.9, force));
  if (mouille > 0) ajouter(b, bruit(0.35, seed + 1, () => 3200, (t) => expo(t, 0.07)), 0.005, 0.6 * mouille);
  return fondu(avecReverbe(b, 0.22, 0.6, 0.8, 0.5), 0.0003, 0.12);
}
/** Tic-tac d'horloge de stade (n battements, alternance tic / tac). */
function tictac(n = 10, pas = 0.5) {
  const b = buf(n * pas + 0.3);
  for (let k = 0; k < n; k++) {
    const f = k % 2 ? 1500 : 1900;
    const t0 = k * pas;
    for (let i = 0; i < 0.06 * SR; i++) {
      const t = i / SR;
      b[Math.round(t0 * SR) + i] += (sin(f, t) + 0.4 * sin(f * 2.3, t)) * expo(t, 0.008) * att(t, 0.0003) * 0.8;
    }
  }
  return fondu(avecReverbe(b, 0.35, 0.8, 0.85, 0.5), 0.001, 0.2);
}
/** Papiers qui volent et se froissent (gros titres symboliques). */
function papiers(sec = 3, seed = 1341) {
  const b = somme(bande(sec, seed, (t) => 2200 + 900 * Math.sin(TAU * 0.7 * t), 1.2, (t) => 0.2 * lisse(t / 0.4) * lisse((sec - t) / 0.6)));
  const r = rng(seed + 1);
  for (let k = 0; k < 26; k++) ajouter(b, bruit(0.09 + r() * 0.12, seed + 5 + k, () => 2800 + r() * 2500, (t) => expo(t, 0.03)), r() * (sec - 0.3), 0.3 + r() * 0.4);
  return fondu(b, 0.05, 0.3);
}
/** Murmure grave de supporters déçus (SANS mot) : houle sourde qui s'affaisse. */
function deception(sec: number, seed = 1351) {
  const e = (t: number) => lisse(t / 0.6) * Math.exp(-Math.max(0, t - sec * 0.35) / (sec * 0.35));
  const a = bande(sec, seed, (t) => mel(520, 330, t / sec), 0.7, (t) => e(t));
  const g = bruit(sec, seed + 1, () => 200, (t) => e(t) * 0.6);
  return fondu(avecReverbe(somme(a, g), 0.3, 1.0, 0.84, 0.5), 0.05, 0.5);
}
/** Coup grave sur un score (« boum » feutré). */
function boum(seed = 1361) {
  const b = buf(3);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = 0.9 * sin(48 * (1 + 0.5 * expo(t, 0.03)), t) * expo(t, 0.7) * att(t, 0.002);
  }
  ajouter(b, bruit(0.6, seed, () => 180, (t) => expo(t, 0.12)), 0, 0.5);
  return fondu(avecReverbe(b, 0.35, 1.6, 0.88, 0.4), 0.001, 0.4);
}
/** Pastille qui s'allume sur l'écran géant (son électronique doux). */
function pastille(f = 880) {
  const b = buf(0.9);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = (sin(f, t) + 0.35 * sin(f * 2, t) + 0.15 * sin(f * 3, t)) * expo(t, 0.18) * att(t, 0.002);
  }
  return fondu(avecReverbe(b, 0.3, 0.9, 0.84, 0.5), 0.001, 0.15);
}
/** Vent du désert, nuit (boucle). */
function vent(L: number, seed = 1371) {
  const xf = 1.4;
  const n = L + xf;
  const s = somme(bande(n, seed, (t) => 420 + 160 * Math.sin(TAU * 0.09 * t), 0.5, (t) => 0.5 + 0.3 * Math.sin(TAU * 0.13 * t)), bruit(n, seed + 1, () => 160, () => 0.35));
  return boucle(s, L, xf);
}
/** Feu d'artifice : sifflement qui monte, détonation grave, crépitements. */
function artifice(seed = 1381) {
  const sec = 2.6;
  const b = buf(sec);
  ajouter(b, bande(0.5, seed, (t) => mel(1800, 3400, t / 0.5), 6, (t) => 0.15 * lisse(t / 0.1) * lisse((0.5 - t) / 0.05)), 0, 1);
  const e0 = 0.55;
  for (let i = Math.round(e0 * SR); i < b.length; i++) {
    const t = i / SR - e0;
    b[i] += 0.9 * sin(55 * (1 + 0.6 * expo(t, 0.02)), t) * expo(t, 0.25) * att(t, 0.001);
  }
  ajouter(b, bruit(1.2, seed + 1, () => 900, (t) => expo(t, 0.18)), e0, 0.7);
  const r = rng(seed + 2);
  for (let k = 0; k < 40; k++) ajouter(b, bande(0.02, seed + 10 + k, () => 2500 + r() * 3000, 1.5, (t) => expo(t, 0.004)), e0 + 0.25 + r() * 1.4, 0.2 + r() * 0.3);
  return fondu(avecReverbe(b, 0.45, 1.5, 0.88, 0.45), 0.002, 0.3);
}
/** Carillon doré (trophée) : accord clair qui scintille. */
function carillon() {
  const b = buf(3.2);
  [783.99, 987.77, 1174.66, 1567.98].forEach((f, k) => {
    const t0 = k * 0.09;
    for (let i = Math.round(t0 * SR); i < b.length; i++) {
      const t = i / SR - t0;
      b[i] += 0.25 * (sin(f, t) + 0.3 * sin(f * 2.76, t)) * expo(t, 0.9) * att(t, 0.002);
    }
  });
  return fondu(avecReverbe(b, 0.4, 1.4, 0.88, 0.5), 0.001, 0.4);
}

// ====================================================================== ÉPREUVES (scène 4)
oe("pluie", pluie(12, 1401, 1), 0.42);
oe("pluie-fine", pluie(12, 1411, 0.45), 0.28);
oe("foule-pluie", S.foule(12, 1421, 0.3), 0.4);
oe("foule-adverse", S.foule(12, 1423, 0.8), 0.5);
oe("rugissement", S.rugissement(6, 1425), 0.8);
oe("deception", deception(4), 0.6);
oe("sifflet", sifflet(), 0.55);
oe("sifflet-fin", siffletFin(), 0.6);
oe("frappe", frappe(1, 1431, 1), 0.85);
oe("touche", frappe(0.15, 1433, 0.6), 0.5);
oe("filet", S.filet(), 0.6);
oe("pas-a", S.pasCourse(41), 0.55);
oe("pas-b", S.pasCourse(42), 0.55);
oe("coeur", S.coeur(), 0.7);
oe("ralenti", S.ralenti(1.8), 0.6);
oe("tension", S.tension(8), 0.5);
oe("boum", boum(1441), 0.8);
oe("pastille", pastille(880), 0.5);
oe("pastille-grave", pastille(440), 0.5);
oe("tictac", tictac(10, 0.45), 0.55);
oe("flashs", S.flashs(6, 1451, 16), 0.4);
oe("papiers", papiers(3), 0.5);
oe("applaudir", S.applaudir(4, 1461, 0.4), 0.45);
oe("nappe-fin", S.nappeFin(6), 0.38);

// ====================================================================== QATAR (scène 5)
oq("vent", vent(12), 0.35);
oq("foule", S.foule(12, 1501, 0.75), 0.5);
oq("foule-tendue", S.foule(12, 1503, 0.35), 0.42);
oq("rugissement", S.rugissement(6.5, 1505), 0.85);
oq("ovation", S.ovation(9, 1507), 0.85);
oq("deception", deception(3.5, 1509), 0.6);
oq("sifflet", sifflet(0.55, 1511), 0.55);
oq("sifflet-fin", siffletFin(), 0.6);
oq("frappe", frappe(1, 1521), 0.85);
oq("touche", frappe(0.15, 1523), 0.45);
oq("filet", S.filet(), 0.6);
oq("arret", frappe(0.6, 1525), 0.75);
oq("pas-a", S.pasCourse(51), 0.55);
oq("pas-b", S.pasCourse(52), 0.55);
oq("coeur", S.coeur(), 0.75);
oq("ralenti", S.ralenti(1.8), 0.6);
oq("tension", S.tension(8), 0.5);
oq("boum", boum(1531), 0.85);
oq("pastille", pastille(880), 0.5);
oq("pastille-grave", pastille(440), 0.5);
oq("confettis", S.confettis(5), 0.55);
oq("artifice", artifice(1541), 0.6);
oq("artifice-b", artifice(1551), 0.55);
oq("carillon", carillon(), 0.6);
oq("applaudir", S.applaudir(5, 1561, 0.8), 0.6);
[523.25, 587.33, 659.25, 698.46, 783.99].forEach((f, i) => oq(`marche-${i}`, S.tintement(f, 2.2), 0.5));
oq("nappe-fin", S.nappeFin(7), 0.4);
console.log("sfx messi D : ok");
