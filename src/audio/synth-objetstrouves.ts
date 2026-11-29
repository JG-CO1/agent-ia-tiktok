/**
 * Sons propres à « Tout ce que tu trouves devient à toi » : vent d'automne et feuilles, ambiance de brocante, pièce qui tinte et
 * qui roule, scintillement, sonnette de vélo, parapluie qui claque, cliquetis de trésors, couvercle de montre, tic-tac qui s'arrête
 * puis qui repart, gorge serrée, froissement de couverture, nappe mélancolique et nappe dorée de la fin. 100 % synthétisés
 * (déterministes, aucun échantillon externe). Générés par `npx tsx scripts/gen-sfx-objetstrouves.ts` dans
 * video/public/sfx/objetstrouves/.
 */
import path from "node:path";
import { SR, writeWav } from "./synth";

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
const TAU = Math.PI * 2;
const buf = (sec: number) => new Float32Array(Math.round(sec * SR));
const sin = (f: number, t: number, ph = 0) => Math.sin(TAU * f * t + ph);
const expo = (t: number, d: number) => Math.exp(-t / d);
const att = (t: number, a: number) => Math.min(1, t / a);
function norm(b: Float32Array, peak: number) {
  let m = 0;
  for (const v of b) m = Math.max(m, Math.abs(v));
  if (m > 0) for (let i = 0; i < b.length; i++) b[i] = (b[i] / m) * peak;
  return b;
}
function bruit(sec: number, seed: number, coupe: (t: number) => number, env: (t: number) => number) {
  const b = buf(sec);
  const r = rng(seed);
  let y = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    y += (1 - Math.exp((-TAU * coupe(t)) / SR)) * (r() * 2 - 1 - y);
    b[i] = y * env(t);
  }
  return b;
}
function bande(sec: number, seed: number, centre: (t: number) => number, q: number, env: (t: number) => number) {
  const b = buf(sec);
  const r = rng(seed);
  let lp = 0;
  let bp = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const f = 2 * Math.sin((Math.PI * Math.min(centre(t), SR * 0.45)) / SR);
    const x = r() * 2 - 1;
    lp += f * bp;
    const hp = x - lp - bp / q;
    bp += f * hp;
    b[i] = bp * env(t);
  }
  return b;
}
function ajouter(dst: Float32Array, src: Float32Array, a: number, gain = 1) {
  const o = Math.round(a * SR);
  for (let i = 0; i < src.length && o + i < dst.length; i++) dst[o + i] += src[i] * gain;
}
function fondu(b: Float32Array, entree = 0.01, sortie = 0.05) {
  const n = Math.round(entree * SR);
  const m = Math.round(sortie * SR);
  for (let i = 0; i < n && i < b.length; i++) b[i] *= i / n;
  for (let i = 0; i < m && i < b.length; i++) b[b.length - 1 - i] *= i / m;
  return b;
}
/** Tintement métallique : partiels inharmoniques qui s'éteignent à des vitesses différentes. */
function tinte(dur: number, f: number, dec: number, seed = 1) {
  const b = buf(dur);
  const parts: Array<[number, number, number]> = [[1, 1, 1], [2.76, 0.5, 0.6], [5.4, 0.28, 0.35], [8.93, 0.14, 0.2]];
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    let v = 0;
    for (const [m, a, d] of parts) v += sin(f * m, t, seed * m) * a * expo(t, dec * d);
    b[i] = v * att(t, 0.001);
  }
  return fondu(b, 0.0005, Math.min(0.05, dur / 4));
}

export function genererObjetstrouves(dir: string) {
  const out = (n: string, b: Float32Array, peak: number) => writeWav(path.join(dir, `${n}.wav`), norm(b, peak));
  const L = 16;

  // --- vent d'automne (boucle 16 s) : souffle qui monte et descend, froissement de feuilles sèches, rares rafales
  const vent = bruit(L, 7, (t) => 380 + 260 * Math.sin(TAU * 0.09 * t), (t) => 0.07 + 0.05 * Math.max(0, Math.sin(TAU * 0.11 * t)) ** 2);
  const rv = rng(9);
  for (let g = 0; g < 18; g++) {
    const t0 = 0.4 + rv() * (L - 1.2);
    ajouter(vent, bande(0.35, 20 + g, () => 3200 + rv() * 2400, 1.6, (t) => 0.09 * Math.sin((Math.PI * t) / 0.35) ** 2), t0);
  }
  out("vent-automne", vent, 0.42);

  // --- ambiance de brocante (boucle 16 s) : murmure de voix lointaines, cliquetis de bibelots, cloche d'horloge au loin
  const br = buf(L);
  for (let v = 0; v < 3; v++) {
    ajouter(br, bande(L, 31 + v, (t) => 430 + 300 * Math.sin(TAU * 0.07 * (1 + v) * t) + 180 * Math.sin(TAU * 0.41 * t + v), 2.4, (t) => 0.4 * Math.max(0, Math.sin(TAU * (0.18 + 0.05 * v) * t + v)) ** 2), 0);
  }
  const rb = rng(55);
  for (let g = 0; g < 14; g++) ajouter(br, tinte(0.4, 2600 + rb() * 2200, 0.05, g), 0.6 + rb() * (L - 1.4), 0.07 + rb() * 0.07);
  ajouter(br, tinte(3.2, 440, 0.9), 7.5, 0.05);
  out("brocante", br, 0.4);

  // --- pièce qui tinte (ding doux) et pièce qui roule sur le pavé
  out("ding", tinte(1.1, 1760, 0.32), 0.7);
  const ro = buf(1.0);
  for (let k = 0; k < 9; k++) ajouter(ro, tinte(0.18, 2100 + k * 90 + (k % 2) * 400, 0.03, k), 0.02 + k * (0.1 - k * 0.006), 0.8 - k * 0.07);
  out("piece-roule", ro, 0.55);

  // --- scintillement : gerbe de petites notes aiguës descendantes
  const sc = buf(0.9);
  for (let k = 0; k < 6; k++) ajouter(sc, tinte(0.5, 3520 * Math.pow(0.84, k), 0.1, k), k * 0.06, 0.8 - k * 0.1);
  out("scintille", sc, 0.45);

  // --- sonnette de vélo : deux « ding-ding » vifs
  const so = buf(1.1);
  for (const t0 of [0, 0.19]) ajouter(so, tinte(0.8, 3050, 0.4), t0, 1);
  out("sonnette", so, 0.55);

  // --- parapluie qui claque : froissement sec de toile qui se tend + coup sourd des baleines
  const cl = buf(0.6);
  ajouter(cl, bande(0.25, 41, (t) => 900 + 6500 * expo(t, 0.03), 1.1, (t) => expo(t, 0.05) * att(t, 0.001)), 0, 1);
  for (let i = 0; i < cl.length; i++) {
    const t = i / SR;
    cl[i] += sin(120 * (1 + 0.8 * expo(t, 0.04)), t) * expo(t, 0.1) * att(t, 0.002) * 0.9;
  }
  ajouter(cl, bande(0.3, 42, () => 2400, 1.5, (t) => expo(t, 0.08) * 0.35), 0.06);
  out("claque", fondu(cl, 0.0005, 0.08), 0.8);

  // --- cliquetis de trésors : cascade de petits objets qui s'entrechoquent
  const cq = buf(1.4);
  const rc = rng(91);
  for (let k = 0; k < 22; k++) ajouter(cq, tinte(0.25, 1400 + rc() * 3200, 0.04, k), rc() * 1.1, 0.25 + rc() * 0.5);
  out("cliquetis", cq, 0.5);

  // --- couvercle de montre : clic de ressort puis petit tintement
  const cs = buf(0.6);
  ajouter(cs, bande(0.04, 61, () => 3200, 2.5, (t) => expo(t, 0.006)), 0, 1);
  ajouter(cs, tinte(0.5, 2300, 0.12), 0.012, 0.5);
  out("clic", fondu(cs, 0.0005, 0.05), 0.6);

  // --- tic-tac (boucle 4 s, deux coups par seconde) et dernier tic qui s'éteint
  const tt = buf(4);
  for (let k = 0; k < 8; k++) {
    const c = buf(0.1);
    const f = k % 2 ? 1500 : 1950;
    for (let i = 0; i < c.length; i++) {
      const t = i / SR;
      c[i] = (sin(f, t) * 0.5 + sin(f * 2.7, t) * 0.25) * expo(t, 0.012) + (Math.sin(i * 12.9898) * 0.45) * expo(t, 0.004);
    }
    ajouter(tt, c, k * 0.5, 0.8);
  }
  out("tictac", tt, 0.5);
  const ts = buf(1.6);
  ajouter(ts, tinte(0.9, 1500, 0.2), 0.0, 0.5);
  for (let i = 0; i < 4800; i++) ts[i] += (Math.sin(i * 12.9898) * 0.45) * expo(i / SR, 0.004);
  ajouter(ts, bande(1.2, 71, (t) => 180 - 90 * Math.min(1, t), 1.5, (t) => 0.2 * expo(t, 0.4)), 0.05);
  out("tictac-stop", fondu(ts, 0.0005, 0.2), 0.5);

  // --- la montre repart : remontoir (cliquet qui s'accélère), puis tic-tac vif
  const rp = buf(3.2);
  let tr = 0;
  for (let k = 0; k < 14; k++) {
    ajouter(rp, bande(0.03, 80 + k, () => 2800, 2.5, (t) => expo(t, 0.005)), tr, 0.5);
    tr += 0.14 * Math.pow(0.9, k);
  }
  ajouter(rp, tinte(1.4, 1568, 0.5), tr, 0.6);
  ajouter(rp, tinte(1.2, 2093, 0.4), tr + 0.05, 0.4);
  for (let k = 0; k < 4; k++) {
    const c = buf(0.1);
    const f = k % 2 ? 1500 : 1950;
    for (let i = 0; i < c.length; i++) {
      const t = i / SR;
      c[i] = (sin(f, t) * 0.5 + sin(f * 2.7, t) * 0.25) * expo(t, 0.012) + (Math.sin(i * 12.9898) * 0.45) * expo(t, 0.004);
    }
    ajouter(rp, c, tr + 0.5 + k * 0.5, 0.8);
  }
  out("repart", fondu(rp, 0.0005, 0.2), 0.7);

  // --- gorge serrée : souffle étranglé, sanglot bref
  const go = buf(1.6);
  for (let i = 0; i < go.length; i++) {
    const t = i / SR;
    go[i] = sin(180 + 25 * Math.sin(TAU * 5 * t), t) * 0.4 * Math.sin((Math.PI * t) / 1.6) ** 2 * (0.5 + 0.5 * Math.sin(TAU * 4.5 * t));
  }
  ajouter(go, bande(1.6, 95, (t) => 900 + 400 * Math.sin(TAU * 3 * t), 2, (t) => 0.35 * Math.sin((Math.PI * t) / 1.6) ** 2), 0);
  out("gorge", fondu(go, 0.1, 0.3), 0.45);

  // --- froissement de couverture
  out("froissement", fondu(bande(0.7, 99, (t) => 900 + 1400 * Math.sin((Math.PI * t) / 0.7), 1.2, (t) => 0.7 * Math.sin((Math.PI * t) / 0.7) ** 2), 0.05, 0.2), 0.45);

  // --- nappe mélancolique (boucle 16 s) : accord de ré mineur étoffé, lente respiration, vibrato très doux
  const nm = buf(L);
  const mineur: Array<[number, number]> = [[73.4, 0.6], [110, 0.45], [146.8, 0.4], [174.6, 0.34], [220, 0.28], [293.7, 0.14]];
  for (let i = 0; i < nm.length; i++) {
    const t = i / SR;
    let v = 0;
    for (const [f, a] of mineur) v += (sin(f, t) * 0.6 + sin(f * 1.004, t, 1) * 0.3) * a;
    v += sin(440 + 3 * sin(5, t), t) * 0.03 * (0.5 + 0.5 * sin(0.12, t));
    nm[i] = v * (0.78 + 0.22 * sin(1 / 8, t));
  }
  out("nappe-triste", fondu(nm, 1.2, 1.2), 0.45);

  // --- nappe dorée de la fin (8 s) : accord de ré majeur qui s'ouvre, étincelles hautes
  const nd = buf(8);
  const majeur: Array<[number, number]> = [[73.4, 0.5], [110, 0.4], [146.8, 0.45], [185, 0.34], [220, 0.32], [293.7, 0.22], [370, 0.12]];
  for (let i = 0; i < nd.length; i++) {
    const t = i / SR;
    const montee = Math.min(1, t / 2.4) ** 1.5;
    let v = 0;
    for (const [f, a] of majeur) v += (sin(f, t) * 0.6 + sin(f * 2.003, t) * 0.15 * montee + sin(f * 0.997, t, 1) * 0.25) * a;
    v += sin(1174.7, t) * 0.04 * montee * (0.6 + 0.4 * sin(0.9, t));
    nd[i] = v * montee * (0.88 + 0.12 * sin(0.35, t));
  }
  ajouter(nd, tinte(1.8, 2349, 0.7), 1.6, 0.18);
  ajouter(nd, tinte(1.8, 2793, 0.7), 2.4, 0.14);
  out("nappe-doree", fondu(nd, 0.2, 1.4), 0.5);

  return ["vent-automne", "brocante", "ding", "piece-roule", "scintille", "sonnette", "claque", "cliquetis", "clic", "tictac", "tictac-stop", "repart", "gorge", "froissement", "nappe-triste", "nappe-doree"];
}
