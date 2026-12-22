/**
 * « La treize » (laverie) — textures dessinées au canevas (aucune image externe, aucune marque) : numéros des machines, « 13 » peint à la main,
 * enseigne, portrait de mamie en blocs, prénom tricoté, tourbillon doré derrière le hublot, ombre chinoise de mamie qui tricote, buée, rouille, halos teintés.
 */
import type * as THREE from "three";
import { ecrire, rr, texture, type Ctx } from "../atelier/toile";

const PI = Math.PI;
const al = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const ell = (c: Ctx, x: number, y: number, a: number, b: number, r = 0) => { c.beginPath(); c.ellipse(x, y, a, b, r, 0, PI * 2); c.fill(); };
const plein = (c: Ctx, x: number, y: number, w: number, h: number, r: number) => { rr(c, x, y, w, h, r); c.fill(); };

/** Halo rond de la couleur donnée « r,g,b », transparent au bord. */
export const texHaloDe = (rvb: string): THREE.CanvasTexture =>
  texture(`lav-halo|${rvb}`, 256, 256, (c) => {
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, `rgba(${rvb},1)`);
    g.addColorStop(0.25, `rgba(${rvb},0.62)`);
    g.addColorStop(0.55, `rgba(${rvb},0.2)`);
    g.addColorStop(1, `rgba(${rvb},0)`);
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });
export const OR = "255,190,80", BLEU = "130,175,255", ROUGE = "255,60,40";

/** Pastille numérotée des machines ordinaires. */
export const texNum = (n: number): THREE.CanvasTexture =>
  texture(`lav-num|${n}`, 128, 128, (c) => {
    c.clearRect(0, 0, 128, 128);
    c.fillStyle = "#1F5A68";
    ell(c, 64, 64, 60, 60);
    ecrire(c, String(n), 64, 68, 84, 84, "#FFFFFF");
  });
/** « 13 » peint à la main, coulures comprises. */
export const tex13 = (): THREE.CanvasTexture =>
  texture("lav-13", 384, 288, (c) => {
    c.clearRect(0, 0, 384, 288);
    c.lineCap = "round";
    c.lineJoin = "round";
    const trace = (coul: string, ep: number, dx: number) => {
      c.strokeStyle = coul;
      c.lineWidth = ep;
      c.beginPath();
      c.moveTo(74 + dx, 92); c.lineTo(122 + dx, 50); c.lineTo(114 + dx, 226);
      c.moveTo(196 + dx, 66); c.quadraticCurveTo(300 + dx, 34, 296 + dx, 96); c.quadraticCurveTo(290 + dx, 132, 236 + dx, 134);
      c.quadraticCurveTo(322 + dx, 138, 312 + dx, 196); c.quadraticCurveTo(296 + dx, 246, 192 + dx, 218);
      c.stroke();
    };
    trace("#7E1A16", 44, 3);
    trace("#C8332A", 36, 0);
    c.strokeStyle = "rgba(255,170,140,0.35)";
    c.lineWidth = 7;
    c.beginPath(); c.moveTo(110, 70); c.lineTo(104, 210); c.moveTo(210, 66); c.quadraticCurveTo(284, 48, 284, 92); c.stroke();
    c.fillStyle = "#C8332A";
    for (const [x, y, h] of [[118, 236, 34], [250, 236, 24], [214, 226, 40]]) plein(c, x - 5, y - 8, 9, h, 5);
  });
/** Façade : « LAVERIE » en tubes lumineux. */
export const RATIO_ENS = 0.27;
export const texLaverie = (): THREE.CanvasTexture =>
  texture("lav-ens", 1024, 276, (c) => {
    c.fillStyle = "#12333A";
    c.fillRect(0, 0, 1024, 276);
    c.strokeStyle = "#FFC46A";
    c.lineWidth = 10;
    rr(c, 22, 22, 980, 232, 40);
    c.stroke();
    c.shadowColor = "#7FF0FF";
    c.shadowBlur = 42;
    ecrire(c, "LAVERIE", 512, 146, 860, 210, "#D8FBFF");
    ecrire(c, "LAVERIE", 512, 146, 860, 210, "#F2FFFF");
    c.shadowBlur = 0;
  });
/** Photo de mamie : visage souriant en blocs, chignon gris, écharpe rouge. */
export const texMamie = (): THREE.CanvasTexture =>
  texture("lav-mamie", 512, 640, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 640);
    g.addColorStop(0, "#F6D8A0"); g.addColorStop(1, "#C88A4A");
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 640);
    c.fillStyle = "rgba(255,245,210,0.5)";
    for (let i = 0; i < 9; i++) ell(c, al(i) * 512, al(i * 3) * 320, 18 + 34 * al(i * 5), 18 + 34 * al(i * 5));
    // buste
    c.fillStyle = "#5A6E9A"; plein(c, 66, 470, 380, 220, 34);
    // chignon et cheveux
    c.fillStyle = "#D8D4CC"; plein(c, 182, 44, 148, 110, 40);
    c.fillStyle = "#C0BAB0"; plein(c, 190, 130, 132, 20, 8);
    c.fillStyle = "#E8E4DC"; plein(c, 112, 122, 288, 250, 46);
    // visage carré
    c.fillStyle = "#F0C8A6"; plein(c, 138, 176, 236, 252, 26);
    c.fillStyle = "#E8E4DC"; plein(c, 134, 160, 244, 46, 20);
    c.fillStyle = "rgba(255,110,100,0.42)"; ell(c, 174, 342, 26, 17); ell(c, 338, 342, 26, 17);
    c.strokeStyle = "#2A1E22"; c.lineCap = "round"; c.lineWidth = 10;
    for (const x of [202, 310]) { c.beginPath(); c.arc(x, 306, 24, PI * 1.13, PI * 1.87); c.stroke(); }
    c.strokeStyle = "#8A6A3A"; c.lineWidth = 6;
    for (const x of [202, 310]) { rr(c, x - 38, 262, 76, 66, 26); c.stroke(); }
    c.beginPath(); c.moveTo(240, 290); c.lineTo(272, 290); c.stroke();
    // grand sourire
    c.fillStyle = "#4A1218"; c.beginPath(); c.moveTo(196, 362); c.quadraticCurveTo(256, 374, 316, 362); c.quadraticCurveTo(306, 412, 256, 412); c.quadraticCurveTo(206, 412, 196, 362); c.fill();
    c.fillStyle = "#FFFFFF"; c.beginPath(); c.moveTo(202, 365); c.quadraticCurveTo(256, 376, 310, 365); c.lineTo(302, 382); c.quadraticCurveTo(256, 390, 210, 382); c.fill();
    // écharpe rouge
    c.fillStyle = "#C8202A"; plein(c, 122, 424, 268, 76, 30);
    c.fillStyle = "#A81820"; plein(c, 300, 470, 84, 170, 18);
    c.strokeStyle = "rgba(255,150,140,0.45)"; c.lineWidth = 5;
    for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(140 + i * 28, 432); c.lineTo(132 + i * 28, 490); c.stroke(); }
    for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(306, 512 + i * 20); c.lineTo(378, 520 + i * 20); c.stroke(); }
    const v = c.createRadialGradient(256, 300, 180, 256, 320, 430);
    v.addColorStop(0, "rgba(80,40,10,0)"); v.addColorStop(1, "rgba(80,40,10,0.4)");
    c.fillStyle = v; c.fillRect(0, 0, 512, 640);
  });
/** Le prénom, en grosses mailles jaunes. */
export const RATIO_ZOE = 0.46;
export const texZoe = (): THREE.CanvasTexture =>
  texture("lav-zoe", 768, 354, (c) => {
    c.clearRect(0, 0, 768, 354);
    ecrire(c, "ZOÉ", 384, 200, 690, 290, "#FFD02A", ["#7A1016", 26]);
    c.globalCompositeOperation = "source-atop";
    c.strokeStyle = "rgba(190,110,0,0.4)";
    c.lineWidth = 4;
    for (let y = 0; y < 354; y += 17) for (let x = 0; x < 768; x += 22) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 11, y + 12); c.lineTo(x + 22, y); c.stroke(); }
    c.globalCompositeOperation = "source-over";
  });
/** Eau et mousse dorées qui tournent derrière la vitre. `v` : 0 = pleine d'or, 1 = eau claire (chemise visible derrière). */
export const texTourb = (v = 0): THREE.CanvasTexture =>
  texture(`lav-tourb|${v}`, 512, 512, (c) => {
    c.clearRect(0, 0, 512, 512);
    c.save();
    c.beginPath(); c.arc(256, 256, 254, 0, PI * 2); c.clip();
    if (v === 0) {
      const g = c.createRadialGradient(256, 256, 10, 256, 256, 256);
      g.addColorStop(0, "#FFF6C8"); g.addColorStop(0.35, "#FFC94A"); g.addColorStop(0.75, "#F09018"); g.addColorStop(1, "#A84E08");
      c.fillStyle = g; c.fillRect(0, 0, 512, 512);
    }
    c.lineCap = "round";
    for (let b = 0; b < 5; b++) {
      for (let i = 0; i < 46; i++) {
        const u = i / 46, a = (b / 5) * PI * 2 + u * 2.7, r = 26 + 226 * u;
        c.fillStyle = `rgba(255,${246 - b * 8},${206 - b * 14},${(v ? 0.16 : 0.34) * (1 - 0.4 * u)})`;
        ell(c, 256 + Math.cos(a) * r, 256 + Math.sin(a) * r, 13 + 20 * u, 9 + 12 * u, a + 1.4);
      }
    }
    for (let i = 0; i < 90; i++) {
      const a = al(i) * PI * 2, r = 250 * Math.sqrt(al(i * 3)), e = 4 + 15 * al(i * 7);
      c.fillStyle = `rgba(255,252,236,${(v ? 0.25 : 0.55) * (0.4 + 0.6 * al(i * 5))})`;
      ell(c, 256 + Math.cos(a) * r, 256 + Math.sin(a) * r, e, e);
      c.strokeStyle = "rgba(255,255,255,0.65)"; c.lineWidth = 2; c.beginPath(); c.arc(256 + Math.cos(a) * r, 256 + Math.sin(a) * r, e, 0, PI * 2); c.stroke();
    }
    c.restore();
  });
/** Le bouton rond, usé au milieu par des milliers de coups de pouce. */
export const texBouton = (): THREE.CanvasTexture =>
  texture("lav-bouton", 384, 384, (c) => {
    c.clearRect(0, 0, 384, 384);
    c.fillStyle = "#EFE2C2"; ell(c, 192, 192, 186, 186);
    c.strokeStyle = "#B89A62"; c.lineWidth = 9; c.beginPath(); c.arc(192, 192, 168, 0, PI * 2); c.stroke();
    ecrire(c, "MARCHE", 192, 300, 200, 50, "#8A2A20");
    // la peinture a disparu sous le pouce : creux poli, bords ternis, une fissure
    const g = c.createRadialGradient(180, 160, 6, 184, 164, 104);
    g.addColorStop(0, "#FFF8E4"); g.addColorStop(0.5, "#D8BE8A"); g.addColorStop(0.86, "#A88450"); g.addColorStop(1, "rgba(168,132,80,0)");
    c.fillStyle = g; ell(c, 184, 164, 100, 88, -0.2);
    c.strokeStyle = "rgba(110,74,40,0.5)"; c.lineWidth = 3;
    for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(184, 164, 22 + i * 12, 16 + i * 11, -0.2, 0.2 * i, PI * 1.25 + 0.25 * i); c.stroke(); }
    c.beginPath(); c.moveTo(330, 110); c.lineTo(300, 142); c.lineTo(308, 170); c.lineTo(284, 200); c.stroke();
  });
/** Coulures de rouille (fond transparent). */
export const texRouille = (g = 0): THREE.CanvasTexture =>
  texture(`lav-rouille|${g}`, 256, 512, (c) => {
    c.clearRect(0, 0, 256, 512);
    for (let i = 0; i < 26; i++) {
      const x = al(g + i) * 240 + 8, h = 60 + 330 * al(g + i * 3) ** 2, w = 3 + 13 * al(g + i * 5);
      const G = c.createLinearGradient(0, 0, 0, h);
      G.addColorStop(0, `rgba(138,70,26,${0.35 + 0.4 * al(g + i * 7)})`); G.addColorStop(1, "rgba(150,84,30,0)");
      c.fillStyle = G; plein(c, x, 0, w, h, w / 2);
    }
    for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(120,58,20,${0.2 + 0.4 * al(g + i * 9)})`; ell(c, al(g + i * 2) * 256, 26 * al(g + i * 4) ** 2 * 6, 3 + 9 * al(g + i * 6), 2 + 5 * al(g + i * 8)); }
  });
/** Buée sur la vitrine, avec un bonhomme dessiné au doigt. */
export const texBuee = (): THREE.CanvasTexture =>
  texture("lav-buee", 1024, 512, (c) => {
    c.clearRect(0, 0, 1024, 512);
    for (let i = 0; i < 90; i++) {
      const x = al(i) * 1024, y = 512 - 330 * al(i * 3) ** 1.6, r = 50 + 90 * al(i * 5);
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, "rgba(214,232,244,0.17)"); g.addColorStop(1, "rgba(214,232,244,0)");
      c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    c.globalCompositeOperation = "destination-out";
    c.lineCap = "round"; c.lineWidth = 11;
    c.beginPath(); c.arc(770, 330, 66, 0, PI * 2); c.moveTo(806, 344); c.arc(770, 340, 36, 0.15 * PI, 0.85 * PI); c.moveTo(748, 312); c.lineTo(748, 320); c.moveTo(792, 312); c.lineTo(792, 320); c.stroke();
    c.lineWidth = 5;
    for (let i = 0; i < 26; i++) { const x = al(i * 7) * 1024, y = 180 + 150 * al(i * 9); c.beginPath(); c.moveTo(x, y); c.lineTo(x + 5 * (al(i) - 0.5), y + 60 + 220 * al(i * 11)); c.stroke(); }
    c.globalCompositeOperation = "source-over";
  });
/** Pendule : 0 = cadran seul. */
export const texPendule = (): THREE.CanvasTexture =>
  texture("lav-pendule", 256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    c.fillStyle = "#F6F2E6"; ell(c, 128, 128, 122, 122);
    c.fillStyle = "#2A2A30";
    for (let i = 0; i < 12; i++) { const a = (i * PI) / 6; c.save(); c.translate(128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100); c.rotate(a); c.fillRect(-4, -10, 8, 20); c.restore(); }
  });
/**
 * Ombre chinoise : mamie (silhouette seulement) dans son fauteuil, deux aiguilles, un pull IMMENSE qui coule jusqu'au sol. `ph` 0..3 = va-et-vient des
 * mains ; `rit` 0..2 = tête rejetée en arrière.
 */
export const texOmbre = (ph: number, rit: number): THREE.CanvasTexture =>
  texture(`lav-ombre|${ph}|${rit}`, 640, 768, (c) => {
    c.clearRect(0, 0, 640, 768);
    c.filter = "blur(4px)";
    const N = "rgba(44,16,8,0.94)";
    c.fillStyle = N;
    c.strokeStyle = N;
    c.lineCap = "round";
    c.lineJoin = "round";
    // fauteuil à bascule
    plein(c, 78, 250, 40, 380, 18);
    plein(c, 78, 520, 300, 38, 14);
    c.lineWidth = 20; c.beginPath(); c.arc(230, 340, 372, 0.33 * PI, 0.68 * PI); c.stroke();
    c.lineWidth = 16; c.beginPath(); c.moveTo(120, 556); c.lineTo(96, 690); c.moveTo(352, 556); c.lineTo(382, 688); c.stroke();
    // corps assis de profil (tourné vers la droite)
    plein(c, 122, 300, 150, 246, 40);
    plein(c, 150, 466, 260, 84, 34);
    plein(c, 352, 480, 62, 188, 22);
    plein(c, 352, 640, 104, 34, 14);
    // tête carrée, chignon, lunettes, écharpe
    c.save();
    c.translate(204, 296); c.rotate(-0.07 * rit - 0.02 + (rit ? 0.05 * Math.sin(ph * 1.57) : 0));
    plein(c, -72, -158, 150, 152, 28);
    ell(c, -66, -160, 44, 42);
    plein(c, 74, -84, 18, 26, 8);
    if (rit) { c.globalCompositeOperation = "destination-out"; c.beginPath(); c.moveTo(80, -50); c.lineTo(40, -44); c.lineTo(80, -20); c.fill(); c.globalCompositeOperation = "source-over"; }
    c.restore();
    plein(c, 130, 282, 150, 44, 20);
    // bras et aiguilles
    const h = [0, 7, 12, 5][ph], y = 414 - h;
    c.lineWidth = 46; c.beginPath(); c.moveTo(204, 366); c.lineTo(262, 446); c.lineTo(368, y + 14); c.stroke();
    c.lineWidth = 9;
    c.beginPath(); c.moveTo(326, y + 46 + h); c.lineTo(454, y - 62 - h); c.moveTo(446, y + 40 - h); c.lineTo(334, y - 66 + h); c.stroke();
    ell(c, 330, y - 70 + h, 10, 10); ell(c, 458, y - 66 - h, 10, 10);
    // le pull, beaucoup trop grand : manches et corps jusqu'au sol
    c.beginPath(); c.moveTo(352, y + 8); c.lineTo(470, y + 2); c.quadraticCurveTo(596, y + 40, 612, 560); c.lineTo(570, 580); c.lineTo(546, 520); c.quadraticCurveTo(560, 640, 556, 722); c.lineTo(418, 726); c.quadraticCurveTo(436, 560, 352, y + 8); c.fill();
    // pelote et fil
    ell(c, 604, 704, 30, 30);
    c.lineWidth = 4; c.beginPath(); c.moveTo(590, 690); c.quadraticCurveTo(520, 640, 440, y + 10); c.stroke();
    c.filter = "none";
  });
/** Carrelage noyé : damier assombri, translucide (la scène en miroir se voit dessous), traînées de mousse. */
export const texNoye = (): THREE.CanvasTexture =>
  texture("lav-noye", 1024, 1600, (c) => {
    c.clearRect(0, 0, 1024, 1600);
    const w = 1024 / 10, h = 1600 / 16;
    for (let i = 0; i < 10; i++) for (let k = 0; k < 16; k++) { c.fillStyle = (i + k) % 2 ? "rgba(150,172,184,0.62)" : "rgba(16,42,54,0.6)"; c.fillRect(i * w, k * h, w + 0.5, h + 0.5); }
    c.strokeStyle = "rgba(20,40,50,0.5)"; c.lineWidth = 3;
    for (let i = 0; i <= 10; i++) { c.beginPath(); c.moveTo(i * w, 0); c.lineTo(i * w, 1600); c.stroke(); }
    for (let k = 0; k <= 16; k++) { c.beginPath(); c.moveTo(0, k * h); c.lineTo(1024, k * h); c.stroke(); }
    for (let i = 0; i < 26; i++) { c.strokeStyle = `rgba(230,244,255,${0.05 + 0.09 * al(i)})`; c.lineWidth = 3 + 6 * al(i * 3); c.beginPath(); c.ellipse(al(i * 5) * 1024, al(i * 7) * 1600, 60 + 170 * al(i * 9), 24 + 70 * al(i * 11), al(i) * 3, 0, PI * (0.7 + al(i * 13))); c.stroke(); }
  });
/** Chaussée mouillée, translucide. */
export const texRoute = (): THREE.CanvasTexture =>
  texture("lav-route", 1024, 256, (c) => {
    c.fillStyle = "rgba(22,28,38,0.66)"; c.fillRect(0, 0, 1024, 256);
    for (let i = 0; i < 900; i++) { c.fillStyle = al(i) > 0.5 ? "rgba(90,104,124,0.16)" : "rgba(4,8,16,0.2)"; c.fillRect(al(i * 3) * 1024, al(i * 5) * 256, 3 + 9 * al(i * 7), 2); }
    c.fillStyle = "rgba(210,214,220,0.28)"; for (let i = 0; i < 9; i++) c.fillRect(20 + i * 116, 128, 64, 6);
  });
