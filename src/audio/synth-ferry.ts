/**
 * Bruitages du conte « Dans ce ferry de nuit, personne n'a le droit de toucher le chien noir » (ferry) : 100 % synthétisés (déterministes,
 * aucun échantillon externe, AUCUNE voix). Générés par `npx tsx scripts/gen-sfx-ferry.ts` dans video/public/sfx/ferry/ (crête ≈ −3 dBFS).
 * Ambiances en boucle : le moteur diesel (ronronnement), la mer contre la coque, le vent marin, la coque qui grince, le port la nuit
 * (clapotis, cordages, mouettes lointaines), le bourdonnement du grand projecteur.
 * Ponctuels : la corne de brume, les pas sur le pont métallique (deux variantes), les griffes du chien, la porte étanche, le moteur qui
 * ralentit et se coupe, l'aboiement UNIQUE (souffle filtré + attaque, aucune voix humaine), le clac du projecteur qui s'allume / s'éteint,
 * la vague qui frappe la coque (gros impact + éclaboussure), la glissade, le bond du chien, le battement de cœur, la montée de tension,
 * le STING (« C'est mon écriture »), le plongeon et les remous étouffés du flash-back, la bouée, la queue qui tapote le pont, la cloche
 * lointaine du phare, une mouette, le grésillement du talkie, la manette des moteurs.
 */
import { SR, TAU, buf, expo, att, lisse, rng, ajouter, fondu, bande, bruit, aigu, passeHaut, passeBas, reverbe, cloche, PARTIELS_BRONZE, ecrireSfx, nappe, mf, vent as ventNum } from "./synth-numbers";

function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: "sin" | "scie" = "sin") {
  const b = buf(sec);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    ph += f(t) / SR;
    const x = forme === "sin" ? Math.sin(TAU * ph) : 2 * (ph - Math.floor(ph + 0.5));
    b[i] = x * amp(t);
  }
  return b;
}
/** Réverbération (plein air : courte et sombre ; `taille` > 1 : plus grande). */
const humide = (b: Float32Array, k: number, queue = 0.6, decay = 0.8, damp = 0.45, taille = 1.0) => {
  const x = new Float32Array(b.length + Math.round(queue * SR));
  x.set(b);
  const r = reverbe(x, decay, damp, taille);
  for (let i = 0; i < x.length; i++) x[i] += r[i] * k;
  return x;
};
/** Boucle sans clic : fond enchaîné de `f` secondes entre la fin et le début. */
function boucle(b: Float32Array, f = 0.4) {
  const n = Math.round(f * SR);
  for (let i = 0; i < n; i++) {
    const k = i / n;
    b[i] = b[i] * k + b[b.length - n + i] * (1 - k);
  }
  return b.subarray(0, b.length - n).slice();
}
/** Clapot : bruit en bande dont l'enveloppe ondule (vagues qui viennent lécher). */
function clapot(dur: number, seed: number, centre: number, a: number, vitesse = 0.55) {
  const r = rng(seed);
  const ph = [r() * 6, r() * 6, r() * 6];
  return bande(dur, seed + 1, (t) => centre * (0.8 + 0.25 * Math.sin(t * 0.9 + ph[0])), 0.9, (t) => a * Math.max(0, Math.sin(TAU * vitesse * t + ph[1]) * 0.6 + Math.sin(TAU * vitesse * 1.7 * t + ph[2]) * 0.4) ** 1.5);
}
/** Grincement (frottement bois/acier) : scie filtrée, hauteur qui glisse. */
function grince(dur: number, f0: number, f1: number, a: number, seed: number) {
  const g = osc(dur, (t) => f0 + (f1 - f0) * lisse(t / dur) + 6 * Math.sin(t * 37), (t) => a * Math.sin((Math.PI * t) / dur) ** 1.2, "scie");
  const n = bande(dur, seed, (t) => f0 * 3 + 200 * Math.sin(t * 11), 4, (t) => a * 0.4 * Math.sin((Math.PI * t) / dur));
  ajouter(g, n, 0);
  passeBas(g, () => 1800);
  return g;
}

// ================================================================== Ambiances en boucle
/** Le moteur diesel : ronronnement grave (cylindres à ~11 Hz), harmoniques, vibration de la tôle ; 9 s. */
function moteur() {
  const dur = 9.4;
  const b = buf(dur);
  const fc = 11.25;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const coup = Math.max(0, Math.sin(TAU * fc * t)) ** 6;
    b[i] = 0.32 * Math.sin(TAU * 45 * t) * (0.6 + 0.4 * coup) + 0.16 * Math.sin(TAU * 90.3 * t + 1) + 0.07 * Math.sin(TAU * 135 * t) * coup;
  }
  ajouter(b, bruit(dur, 95001, () => 140, (t) => 0.7 * (0.75 + 0.25 * Math.max(0, Math.sin(TAU * fc * t)) ** 4)), 0);
  ajouter(b, bande(dur, 95002, () => 620, 3, () => 0.05), 0);
  passeBas(b, () => 900);
  return boucle(b, 0.5);
}
/** La mer contre la coque : chuintement de l'écume, clapots, coups sourds de la houle ; 10 s. */
function mer() {
  const dur = 10.6;
  const b = buf(dur);
  ajouter(b, bruit(dur, 95101, (t) => 900 + 500 * Math.sin(t * 0.5), (t) => 0.32 * (0.7 + 0.3 * Math.sin(t * 0.6 + 1))), 0);
  ajouter(b, clapot(dur, 95102, 520, 0.4, 0.31), 0);
  ajouter(b, clapot(dur, 95104, 1300, 0.22, 0.47), 0);
  const r = rng(95106);
  for (let k = 0; k < 6; k++) ajouter(b, osc(0.7, (t) => 55 - 15 * t, (t) => 0.35 * expo(t, 0.18) * att(t, 0.03)), 0.5 + k * 1.65 + 0.3 * r());
  passeHaut(b, 35);
  return boucle(b, 0.6);
}
/** Le vent marin : souffle large, rafales ; 8 s (boucle parfaite). */
function ventMarin() {
  const b = ventNum(8, 95201, 380);
  const s = ventNum(8, 95202, 1150);
  for (let i = 0; i < b.length; i++) b[i] = b[i] * 0.9 + s[i] * 0.25;
  return b;
}
/** La coque qui grince : craquements espacés, tôles et amarres ; 9 s. */
function coque() {
  const dur = 9.0;
  const b = buf(dur);
  const r = rng(95301);
  for (let k = 0; k < 5; k++) {
    const d = 0.5 + 0.7 * r();
    const f0 = 70 + 60 * r();
    ajouter(b, grince(d, f0, f0 * (0.8 + 0.5 * r()), 0.25 + 0.15 * r(), 95310 + k), 0.3 + k * 1.75 + 0.4 * r());
  }
  return boucle(humide(b, 0.35, 0.3, 0.7).subarray(0, b.length).slice(), 0.3);
}
/** Le port la nuit : clapotis contre le quai, cordages qui grincent, mouettes lointaines ; 9 s. */
function port() {
  const dur = 9.4;
  const b = buf(dur);
  ajouter(b, clapot(dur, 95401, 700, 0.35, 0.42), 0);
  ajouter(b, bruit(dur, 95403, () => 400, () => 0.12), 0);
  const r = rng(95404);
  for (let k = 0; k < 3; k++) ajouter(b, grince(0.7 + 0.4 * r(), 160 + 80 * r(), 120 + 60 * r(), 0.12, 95410 + k), 0.6 + k * 3 + r());
  for (let k = 0; k < 2; k++) {
    const m = mouette(0.25);
    passeBas(m, () => 2600);
    ajouter(b, m, 1.5 + k * 4.4 + r());
  }
  return boucle(humide(b, 0.35, 0.3, 0.75, 0.5, 1.4).subarray(0, b.length).slice(), 0.4);
}
/** Le bourdonnement du grand projecteur (arc électrique) ; 4 s en boucle. */
function bourdon() {
  const dur = 4.4;
  const b = buf(dur);
  for (const [f, a] of [[100, 0.14], [200, 0.08], [300, 0.05], [400, 0.025], [600, 0.015]] as Array<[number, number]>) ajouter(b, osc(dur, () => f, (t) => a * (0.92 + 0.08 * Math.sin(t * 5.1))), 0);
  ajouter(b, bande(dur, 95501, () => 3200, 2, () => 0.02), 0);
  return boucle(b, 0.4);
}

// ================================================================== Ponctuels
/** La corne de brume : deux notes graves (accord de quinte), attaque soufflée, longue extinction ; 4,5 s. */
function corne() {
  const dur = 4.0;
  const b = buf(dur);
  const env = (t: number) => att(t, 0.18) * lisse((3.0 - t) / 0.7);
  for (const [f, a] of [[98, 0.5], [147, 0.32], [196, 0.16], [294, 0.07]] as Array<[number, number]>) ajouter(b, osc(dur, (t) => f * (1 + 0.004 * Math.sin(t * 5)), (t) => a * env(t), "scie"), 0);
  passeBas(b, () => 900);
  ajouter(b, bruit(dur, 95601, () => 500, (t) => 0.15 * env(t)), 0);
  return fondu(humide(b, 0.6, 1.6, 0.88, 0.55, 1.8), 0.01, 0.6);
}
/** Pas sur le pont métallique : semelle qui claque, tôle qui résonne. */
function pas(v: number) {
  const b = buf(0.4);
  ajouter(b, bande(0.3, 95700 + v, () => 900 + 200 * v, 1.4, (t) => 0.6 * expo(t, 0.02) * att(t, 0.001)), 0);
  ajouter(b, osc(0.35, () => 310 + 40 * v, (t) => 0.16 * expo(t, 0.07)), 0);
  ajouter(b, osc(0.35, () => 737 + 50 * v, (t) => 0.07 * expo(t, 0.05)), 0);
  ajouter(b, bande(0.15, 95710 + v, () => 2600, 1, (t) => 0.2 * expo(t, 0.01)), 0.07);
  return fondu(b, 0.0005, 0.05);
}
/** Les griffes du chien sur la tôle : quatre petits tics. */
function griffes() {
  const b = buf(0.6);
  const r = rng(95801);
  for (let k = 0; k < 4; k++) ajouter(b, bande(0.04, 95810 + k, () => 4200 + 1500 * r(), 3, (t) => 0.5 * expo(t, 0.004)), k * 0.11 + 0.03 * r());
  return fondu(b);
}
/** La porte étanche : levier qui se débloque (clac métallique), gonds qui grincent, porte qui bute. */
function porte() {
  const b = buf(2.8);
  ajouter(b, bruit(0.06, 95901, () => 3000, (t) => 0.8 * expo(t, 0.012)), 0);
  ajouter(b, osc(0.5, () => 420, (t) => 0.25 * expo(t, 0.09)), 0);
  ajouter(b, osc(0.5, () => 1130, (t) => 0.12 * expo(t, 0.06)), 0);
  ajouter(b, grince(1.0, 240, 180, 0.3, 95902), 0.25);
  ajouter(b, osc(0.6, (t) => 70 - 10 * t, (t) => 0.5 * expo(t, 0.12) * att(t, 0.004)), 1.45);
  ajouter(b, bruit(0.08, 95903, () => 1500, (t) => 0.5 * expo(t, 0.02)), 1.45);
  return fondu(humide(b, 0.3, 0.4, 0.7));
}
/** Le moteur qui ralentit puis se coupe (minuit) ; 3,6 s. */
function ralenti() {
  const dur = 3.6;
  const b = buf(dur);
  const fc = (t: number) => 11.25 * (1 - 0.75 * lisse(t / 2.6));
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    ph += fc(t) / SR;
    const coup = Math.max(0, Math.sin(TAU * ph)) ** 6;
    const env = lisse((3.0 - t) / 1.4);
    b[i] = (0.4 * Math.sin(TAU * ph * 4) * (0.5 + 0.5 * coup) + 0.25 * coup) * env;
  }
  ajouter(b, bruit(dur, 96001, (t) => 160 - 60 * t / dur, (t) => 0.7 * lisse((3.0 - t) / 1.4)), 0);
  ajouter(b, bruit(0.3, 96002, () => 600, (t) => 0.3 * expo(t, 0.06)), 3.0);
  passeBas(b, () => 800);
  return fondu(b, 0.05, 0.3);
}
/** L'aboiement UNIQUE : attaque, souffle filtré à deux formants, ton qui descend ; écho sur la mer. */
function aboiement() {
  const b = buf(0.5);
  const f0 = (t: number) => 380 - 180 * lisse(t / 0.22);
  const env = (t: number) => att(t, 0.006) * expo(t, 0.09) * (t < 0.26 ? 1 : lisse((0.32 - t) / 0.06));
  const src = osc(0.5, f0, env, "scie");
  const f1 = bande(0.5, 96101, (t) => 820 - 200 * t, 4, () => 1);
  const formA = new Float32Array(b.length);
  const formB = new Float32Array(b.length);
  // formants : on filtre la source (scie) en deux bandes
  {
    const q = [[900, 3], [2100, 4]] as Array<[number, number]>;
    q.forEach(([c, qq], j) => {
      const f = 2 * Math.sin((Math.PI * c) / SR);
      let lp = 0;
      let bp = 0;
      for (let i = 0; i < b.length; i++) {
        lp += f * bp;
        const hp = src[i] - lp - bp / qq;
        bp += f * hp;
        (j ? formB : formA)[i] = bp;
      }
    });
  }
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = formA[i] * 1.0 + formB[i] * 0.45 + f1[i] * 0.25 * env(t) + src[i] * 0.15;
  }
  ajouter(b, bruit(0.05, 96102, () => 2500, (t) => 0.5 * expo(t, 0.01)), 0);
  return fondu(humide(b, 0.45, 1.3, 0.82, 0.5, 1.6), 0.0005, 0.5);
}
/** Le clac du projecteur qui s'allume : relais, arc qui monte. */
function projOn() {
  const b = buf(1.6);
  ajouter(b, bruit(0.05, 96201, () => 4000, (t) => 0.9 * expo(t, 0.008)), 0);
  ajouter(b, osc(0.25, () => 160, (t) => 0.4 * expo(t, 0.05)), 0);
  for (const [f, a] of [[100, 0.16], [200, 0.09], [300, 0.05]] as Array<[number, number]>) ajouter(b, osc(1.5, (t) => f * (0.7 + 0.3 * lisse(t / 0.4)), (t) => a * att(t, 0.25) * lisse((1.5 - t) / 0.4)), 0.05);
  ajouter(b, bande(1.0, 96202, (t) => 800 + 2500 * t, 2, (t) => 0.12 * expo(t, 0.4)), 0.02);
  return fondu(humide(b, 0.3, 0.4, 0.7));
}
/** Le clac du projecteur qui s'éteint : relais, bourdon qui meurt. */
function projOff() {
  const b = buf(1.8);
  ajouter(b, bruit(0.05, 96301, () => 3500, (t) => 0.9 * expo(t, 0.008)), 0);
  ajouter(b, osc(0.25, () => 140, (t) => 0.4 * expo(t, 0.05)), 0);
  for (const [f, a] of [[100, 0.16], [200, 0.09]] as Array<[number, number]>) ajouter(b, osc(1.6, (t) => f * (1 - 0.45 * lisse(t / 1.2)), (t) => a * expo(t, 0.45)), 0.03);
  return fondu(humide(b, 0.3, 0.5, 0.75));
}
/** La vague qui frappe la coque : montée du ressac, gros impact grave, éclaboussure, ruissellement ; 3,4 s. */
function vague() {
  const dur = 3.4;
  const b = buf(dur);
  const t0 = 0.45;
  ajouter(b, bruit(t0, 96401, (t) => 300 + 1500 * t, (t) => 0.4 * (t / t0) ** 2), 0);
  ajouter(b, osc(1.2, (t) => 48 - 18 * t, (t) => 1.0 * expo(t, 0.22) * att(t, 0.004)), t0);
  ajouter(b, bruit(0.2, 96402, () => 1200, (t) => 0.9 * expo(t, 0.05) * att(t, 0.002)), t0);
  ajouter(b, bruit(1.8, 96403, (t) => 600 + 6000 * expo(t, 0.35), (t) => 0.7 * att(t, 0.02) * expo(t, 0.55)), t0 + 0.05);
  ajouter(b, aigu(2.2, 96404, (t) => 0.2 * att(t, 0.1) * expo(t, 0.7)), t0 + 0.4);
  ajouter(b, grince(0.9, 60, 45, 0.3, 96405), t0 + 0.1);
  return fondu(humide(b, 0.35, 0.8, 0.8, 0.5, 1.3), 0.01, 0.4);
}
/** La glissade sur le pont mouillé (ciré qui frotte, eau) ; 1,2 s. */
function glisse() {
  const dur = 1.2;
  const b = bande(dur, 96501, (t) => 1400 - 500 * t, 1.2, (t) => 0.5 * att(t, 0.04) * lisse((dur - t) / 0.3));
  ajouter(b, bruit(dur, 96502, () => 2500, (t) => 0.2 * att(t, 0.05) * lisse((dur - t) / 0.3)), 0);
  ajouter(b, osc(0.4, (t) => 70 - 20 * t, (t) => 0.5 * expo(t, 0.08) * att(t, 0.003)), dur - 0.38);
  return fondu(b, 0.01, 0.1);
}
/** Le bond du chien : élan (griffes), souffle, réception sourde. */
function saut() {
  const b = buf(1.0);
  ajouter(b, griffes(), 0);
  ajouter(b, bande(0.45, 96601, (t) => 600 + 900 * t, 0.9, (t) => 0.35 * Math.sin((Math.PI * t) / 0.45)), 0.12);
  ajouter(b, osc(0.3, (t) => 75 - 25 * t, (t) => 0.7 * expo(t, 0.06) * att(t, 0.003)), 0.58);
  ajouter(b, bruit(0.1, 96602, () => 1500, (t) => 0.4 * expo(t, 0.02)), 0.58);
  return fondu(b);
}
/** Un battement de cœur (poum-poum), sourd. */
function coeur() {
  const b = buf(0.9);
  for (const [t0, k] of [[0, 1], [0.24, 0.7]] as Array<[number, number]>) ajouter(b, osc(0.32, (t) => 52 + 26 * expo(t, 0.03), (t) => k * expo(t, 0.065) * lisse(t / 0.008)), t0);
  passeBas(b, () => 320);
  return fondu(b);
}
/** Montée de tension : bruit filtré qui monte, grave qui gonfle ; 3,2 s. */
function montee() {
  const dur = 3.2;
  const b = bande(dur, 96701, (t) => 220 * Math.pow(12, t / dur), 1.2, (t) => 0.5 * (t / dur) ** 1.8);
  ajouter(b, osc(dur, (t) => 55 * Math.pow(1.5, t / dur), (t) => 0.4 * (t / dur) ** 1.5), 0);
  return fondu(b, 0.05, 0.03);
}
/** STING (« C'est mon écriture ») : aspiration, coup grave, cloche de bronze, accord suspendu ; 4,6 s. */
function sting() {
  const dur = 4.6;
  const b = buf(dur);
  ajouter(b, bande(0.45, 96801, (t) => 300 + 2600 * t, 0.9, (t) => 0.3 * (t / 0.45) ** 2), 0);
  ajouter(b, osc(1.6, (t) => 44 - 8 * t, (t) => 0.9 * expo(t, 0.5) * att(t, 0.004)), 0.45);
  ajouter(b, cloche(mf(55), 3.6, PARTIELS_BRONZE, 1.6, { frappe: 0.6 }), 0.45, 0.35);
  ajouter(b, cloche(mf(62), 3.2, PARTIELS_BRONZE, 1.3, { frappe: 0.3 }), 0.47, 0.18);
  ajouter(b, nappe([mf(55), mf(60), mf(62), mf(67)], 3.4, { att: 0.3, rel: 1.6, coupe: 1800, voix: 3, detune: 5, vol: 0.35, graine: 96802 }), 0.5, 0.6);
  return fondu(humide(b, 0.5, 1.4, 0.9));
}
/** Plongeon étouffé (flash-back) : impact sourd, gerbe filtrée, bulles. */
function plongeon() {
  const b = buf(2.0);
  ajouter(b, osc(0.6, (t) => 60 - 20 * t, (t) => 0.8 * expo(t, 0.12) * att(t, 0.004)), 0);
  ajouter(b, bruit(1.4, 96901, (t) => 400 + 1200 * expo(t, 0.2), (t) => 0.7 * att(t, 0.01) * expo(t, 0.4)), 0);
  const r = rng(96902);
  for (let k = 0; k < 10; k++) ajouter(b, osc(0.06, (t) => (250 + 300 * r()) * (1 + 20 * t), (t) => 0.2 * expo(t, 0.015)), 0.3 + 1.2 * r());
  passeBas(b, () => 1400);
  return fondu(humide(b, 0.3, 0.6, 0.8));
}
/** Remous étouffés (dans l'eau, le flash-back) ; 3 s. */
function remous() {
  const dur = 3.0;
  const b = bruit(dur, 97001, (t) => 300 + 150 * Math.sin(t * 3), (t) => 0.6 * att(t, 0.3) * lisse((dur - t) / 0.8) * (0.6 + 0.4 * Math.sin(t * 7)));
  ajouter(b, clapot(dur, 97002, 450, 0.3, 1.1), 0);
  passeBas(b, () => 1100);
  return fondu(b, 0.05, 0.5);
}
/** La bouée qui tombe à l'eau : sifflement, flac. */
function bouee() {
  const b = buf(1.2);
  ajouter(b, bande(0.4, 97101, (t) => 900 + 600 * t, 1.2, (t) => 0.25 * Math.sin((Math.PI * t) / 0.4)), 0);
  ajouter(b, bruit(0.7, 97102, (t) => 600 + 3500 * expo(t, 0.08), (t) => 0.7 * att(t, 0.004) * expo(t, 0.15)), 0.42);
  return fondu(b);
}
/** La queue qui tapote le pont : quatre petits coups sourds. */
function queue() {
  const b = buf(1.4);
  for (let k = 0; k < 4; k++) {
    ajouter(b, osc(0.12, (t) => 140 - 40 * t, (t) => (0.5 - 0.06 * k) * expo(t, 0.03) * att(t, 0.002)), k * 0.3);
    ajouter(b, bruit(0.05, 97201 + k, () => 900, (t) => 0.25 * expo(t, 0.012)), k * 0.3);
  }
  return fondu(b);
}
/** Cloche lointaine (bouée-cloche, phare) ; 4,5 s. */
function clocheLoin() {
  const b = buf(4.6);
  ajouter(b, cloche(mf(74), 4.0, PARTIELS_BRONZE, 1.4, { frappe: 0.3 }), 0, 0.6);
  ajouter(b, cloche(mf(74), 3.0, PARTIELS_BRONZE, 1.1, { frappe: 0.2 }), 1.6, 0.35);
  passeBas(b, () => 2400);
  return fondu(humide(b, 0.6, 0.8, 0.88, 0.5, 1.8));
}
/** Une mouette (cri glissé, synthétique). */
function mouette(a = 0.4) {
  const b = buf(1.4);
  for (let k = 0; k < 3; k++) {
    const d = 0.28 - 0.04 * k;
    const c = osc(d, (t) => 1500 + 700 * Math.sin((Math.PI * t) / d) - 500 * (t / d), (t) => a * Math.sin((Math.PI * t) / d) ** 0.7, "scie");
    passeBas(c, () => 3200);
    ajouter(b, c, k * 0.33);
  }
  return fondu(b);
}
/** Grésillement du talkie-walkie (bip, souffle). */
function talkie() {
  const b = buf(0.6);
  ajouter(b, osc(0.08, () => 1800, (t) => 0.25 * att(t, 0.002)), 0);
  ajouter(b, bande(0.45, 97301, () => 2200, 1.5, (t) => 0.35 * att(t, 0.01) * lisse((0.45 - t) / 0.08)), 0.08);
  return fondu(b);
}
/** La manette des moteurs (cran métallique). */
function manette() {
  const b = buf(0.5);
  for (let k = 0; k < 3; k++) ajouter(b, bruit(0.03, 97401 + k, () => 3500, (t) => 0.6 * expo(t, 0.006)), k * 0.09);
  ajouter(b, osc(0.3, () => 540, (t) => 0.15 * expo(t, 0.05)), 0.18);
  return fondu(humide(b, 0.25, 0.3, 0.7));
}

export function genererFerry(dir: string) {
  const P = 0.7; // crête ≈ −3 dBFS
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, P);
  w("moteur", moteur());
  w("mer", mer());
  w("vent", ventMarin());
  w("coque", coque());
  w("port", port());
  w("bourdon", bourdon());
  w("corne", corne());
  w("pas-a", pas(0));
  w("pas-b", pas(1));
  w("griffes", griffes());
  w("porte", porte());
  w("ralenti", ralenti());
  w("aboiement", aboiement());
  w("proj-on", projOn());
  w("proj-off", projOff());
  w("vague", vague());
  w("glisse", glisse());
  w("saut", saut());
  w("coeur", coeur());
  w("montee", montee());
  w("sting", sting());
  w("plongeon", plongeon());
  w("remous", remous());
  w("bouee", bouee());
  w("queue", queue());
  w("cloche", clocheLoin());
  w("mouette", mouette());
  w("talkie", talkie());
  w("manette", manette());
}
