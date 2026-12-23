/**
 * « Gaston » (pinces) — textures au canevas (aucune image externe, aucune marque) : vitre (reflets, givre), fissures, enseignes au néon, compteur de pièces,
 * étiquette de prix, pièces, store rayé, halos teintés, affiches de la chambre.
 */
import type * as THREE from "three";
import { ecrire, rr, texture, user, type Ctx } from "../atelier/toile";

const PI = Math.PI;
const al = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const ell = (c: Ctx, x: number, y: number, a: number, b: number, r = 0) => { c.beginPath(); c.ellipse(x, y, a, b, r, 0, PI * 2); c.fill(); };

/** Halo rond « r,g,b », transparent au bord. */
export const texHaloDe = (rvb: string): THREE.CanvasTexture =>
  texture(`pin-halo|${rvb}`, 256, 256, (c) => {
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, `rgba(${rvb},1)`); g.addColorStop(0.25, `rgba(${rvb},0.6)`); g.addColorStop(0.55, `rgba(${rvb},0.2)`); g.addColorStop(1, `rgba(${rvb},0)`);
    c.fillStyle = g; c.fillRect(0, 0, 256, 256);
  });
export const ROSE = "255,90,170", TURQ = "80,235,225", OR = "255,200,110", BLANC = "255,255,255";

/** Vitre : presque rien au milieu, deux reflets en biais, du givre dans les coins. */
export const texVitre = (g: number): THREE.CanvasTexture =>
  texture(`pin-vitre|${g}`, 512, 640, (c) => {
    c.clearRect(0, 0, 512, 640);
    c.fillStyle = "rgba(170,215,255,0.035)"; c.fillRect(0, 0, 512, 640);
    const bande = (x: number, l: number, a: number) => {
      const q = c.createLinearGradient(x, 0, x + l, 0);
      q.addColorStop(0, "rgba(255,255,255,0)"); q.addColorStop(0.5, `rgba(235,248,255,${a})`); q.addColorStop(1, "rgba(255,255,255,0)");
      c.save(); c.transform(1, 0, -0.42, 1, 190, 0); c.fillStyle = q; c.fillRect(x, -20, l, 700); c.restore();
    };
    bande(20 + 60 * g, 70, 0.17); bande(110 + 60 * g, 26, 0.13); bande(330 - 40 * g, 44, 0.09);
    for (const [x, y, r] of [[0, 640, 190], [512, 640, 210], [0, 0, 120], [512, 0, 130]]) {
      const q = c.createRadialGradient(x, y, 0, x, y, r);
      q.addColorStop(0, "rgba(240,250,255,0.62)"); q.addColorStop(0.45, "rgba(225,242,255,0.22)"); q.addColorStop(1, "rgba(225,242,255,0)");
      c.fillStyle = q; c.fillRect(0, 0, 512, 640);
    }
    // cristaux de givre
    c.strokeStyle = "rgba(255,255,255,0.4)"; c.lineWidth = 1.6;
    for (let i = 0; i < 90; i++) {
      const co = i % 4, x = (co & 1 ? 512 : 0) + (co & 1 ? -1 : 1) * al(i * 3 + g) ** 1.6 * 150, y = (co & 2 ? 640 : 0) + (co & 2 ? -1 : 1) * al(i * 5 + g) ** 1.6 * 130;
      for (let k = 0; k < 3; k++) { const a = al(i) * 6 + k * 2.1, l = 6 + 12 * al(i * 7); c.beginPath(); c.moveTo(x - Math.cos(a) * l, y - Math.sin(a) * l); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
    }
  });
/** Fissures en étoile, `n` = 1…5 (de plus en plus loin). */
export const texFissures = (n: number): THREE.CanvasTexture =>
  texture(`pin-fiss|${n}`, 1024, 1280, (c) => {
    c.clearRect(0, 0, 1024, 1280);
    c.lineCap = "round"; c.lineJoin = "round";
    const X = 520, Y = 600, R = [0, 130, 260, 430, 640, 900][n];
    const trait = (P: Array<[number, number]>, w: number) => {
      for (const [coul, e, dx] of [["rgba(20,40,70,0.55)", w + 3, 3], ["rgba(255,255,255,0.95)", w, 0], ["rgba(150,235,255,0.7)", w * 0.4, -2]] as Array<[string, number, number]>) {
        c.strokeStyle = coul; c.lineWidth = e; c.beginPath(); P.forEach(([x, y], i) => (i ? c.lineTo(x + dx, y + dx) : c.moveTo(x + dx, y + dx))); c.stroke();
      }
    };
    const N = 15, pts: Array<Array<[number, number]>> = [];
    for (let i = 0; i < N; i++) {
      let a = (i / N) * 2 * PI + (al(i * 3) - 0.5) * 0.3, x = X, y = Y, r = 0;
      const P: Array<[number, number]> = [[X, Y]], L = R * (0.55 + 0.6 * al(i * 7));
      for (let k = 0; r < L && k < 16; k++) { const p = 38 + 52 * al(i * 11 + k); a += (al(i * 13 + k * 5) - 0.5) * 0.42; x += Math.cos(a) * p; y += Math.sin(a) * p; r += p; P.push([x, y]); if (k > 1 && al(i * 17 + k) > 0.66) { const b = a + (al(i + k) > 0.5 ? 0.7 : -0.7), q = p * 1.5; trait([[x, y], [x + Math.cos(b) * q, y + Math.sin(b) * q], [x + Math.cos(b + 0.3) * q * 1.8, y + Math.sin(b + 0.3) * q * 1.8]], 2.4); } }
      pts.push(P); trait(P, 5 - 0.12 * i * (i % 3));
    }
    for (let k = 1; k < 9; k++) for (let i = 0; i < N; i++) { const p = pts[i][k], q = pts[(i + 1) % N][k]; if (p && q && al(i * 5 + k * 3) > 0.32) trait([p, [(p[0] + q[0]) / 2 + (al(i + k) - 0.5) * 16, (p[1] + q[1]) / 2], q], 2.8); }
    c.fillStyle = "rgba(255,255,255,0.75)"; for (let i = 0; i < 26; i++) ell(c, X + (al(i) - 0.5) * 70, Y + (al(i * 3) - 0.5) * 70, 2 + 6 * al(i * 5), 2 + 4 * al(i * 7));
  });
/** Enseigne au néon : deux lignes, deux couleurs. */
export const texNeon = (l1: string, l2: string, c1 = "#FF7AC0", c2 = "#7DF4EA", fond = "#2A1038"): THREE.CanvasTexture =>
  texture(`pin-neon|${l1}|${l2}|${c1}|${c2}|${fond}`, 1024, 300, (c) => {
    c.fillStyle = fond; c.fillRect(0, 0, 1024, 300);
    c.strokeStyle = c2; c.lineWidth = 9; c.shadowColor = c2; c.shadowBlur = 24; rr(c, 20, 20, 984, 260, 44); c.stroke();
    c.shadowBlur = 34;
    if (l2) { c.shadowColor = c1; ecrire(c, l1, 512, 98, 760, 104, "#FFE6F4"); c.shadowColor = c2; ecrire(c, l2, 512, 204, 880, 128, "#E8FFFC"); }
    else { c.shadowColor = c1; ecrire(c, l1, 512, 156, 880, 190, "#FFF2E0"); }
    c.shadowBlur = 0;
  });
/** Compteur de la machine : le nombre de pièces déjà avalées. */
export const texCompteur = (n: number): THREE.CanvasTexture =>
  texture(`pin-compteur|${n}`, 384, 256, (c) => {
    c.fillStyle = "#1A0C22"; c.fillRect(0, 0, 384, 256);
    c.strokeStyle = "#5EE6DC"; c.lineWidth = 9; rr(c, 10, 10, 364, 236, 26); c.stroke();
    ecrire(c, "PIÈCES", 192, 52, 300, 48, "#8FF2EA");
    c.shadowColor = "#FF7A3A"; c.shadowBlur = 26; ecrire(c, String(n), 192, 160, 320, 150, "#FFC46A"); c.shadowBlur = 0;
  });
/** Pièce de monnaie imaginaire (face) : un « 1 » ou un « 2 » dans un anneau. */
export const texPiece = (n: number): THREE.CanvasTexture =>
  texture(`pin-piece|${n}`, 256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    c.fillStyle = n === 2 ? "#E8EAEE" : "#F2C84A"; ell(c, 128, 128, 126, 126);
    c.fillStyle = n === 2 ? "#F0C44A" : "#E4E7EC"; ell(c, 128, 128, 88, 88);
    c.strokeStyle = "rgba(90,60,20,0.5)"; c.lineWidth = 5; c.beginPath(); c.arc(128, 128, 88, 0, PI * 2); c.stroke(); c.beginPath(); c.arc(128, 128, 122, 0, PI * 2); c.stroke();
    ecrire(c, String(n), 128, 136, 120, 150, n === 2 ? "#7A5416" : "#6A707C");
    c.fillStyle = "rgba(255,255,255,0.45)"; ell(c, 84, 70, 34, 12, -0.7);
  });
/** Étiquette en carton, écrite à la main. */
export const texPrix = (s: string): THREE.CanvasTexture =>
  texture(`pin-prix|${s}`, 384, 256, (c) => {
    c.fillStyle = "#FFF6DC"; c.fillRect(0, 0, 384, 256); user(c, 384, 256, 3, 0.6);
    c.strokeStyle = "#C2402E"; c.lineWidth = 10; rr(c, 14, 14, 356, 228, 18); c.stroke();
    ecrire(c, s, 192, 140, 300, 170, "#C2402E", undefined, `"Comic Sans MS", "Chalkboard SE", "Comic Neue", sans-serif`);
  });
export const texAffiche = (k: number): THREE.CanvasTexture =>
  texture(`pin-aff|${k}`, 384, 512, (c) => {
    const F = [["#1E2F5E", "#FFD45A"], ["#F2B84A", "#C2402E"], ["#2E8A7A", "#FFF2DA"]][k % 3];
    c.fillStyle = F[0]; c.fillRect(0, 0, 384, 512);
    if (k % 3 === 0) { c.fillStyle = F[1]; ell(c, 200, 190, 92, 92); c.fillStyle = "#F2A63A"; ell(c, 172, 168, 20, 16); ell(c, 236, 214, 14, 12); c.strokeStyle = "#E8ECF6"; c.lineWidth = 14; c.beginPath(); c.ellipse(200, 196, 150, 34, -0.3, 0, PI * 2); c.stroke(); c.fillStyle = "#FFFFFF"; for (let i = 0; i < 40; i++) ell(c, al(i) * 384, al(i * 3) * 512, 2.4, 2.4); ecrire(c, "L'ESPACE", 192, 430, 300, 66, "#FFFFFF"); }
    else if (k % 3 === 1) { c.fillStyle = F[1]; c.beginPath(); c.moveTo(40, 380); c.lineTo(192, 120); c.lineTo(344, 380); c.closePath(); c.fill(); c.fillStyle = "#FFF6E0"; for (let i = 0; i < 5; i++) c.fillRect(150 - i * 26, 170 + i * 44, 84 + i * 52, 14); ecrire(c, "LE CIRQUE", 192, 440, 310, 62, "#7A2418"); }
    else { c.fillStyle = F[1]; for (let i = 0; i < 6; i++) { ell(c, 80 + (i % 2) * 210, 90 + i * 60, 24, 30); } ecrire(c, "DINOS", 192, 440, 300, 80, "#FFF2DA"); }
  });
/** Dessin d'enfant : deux frères et un éléphant à une oreille. */
export const texDessin = (): THREE.CanvasTexture =>
  texture("pin-dessin", 512, 384, (c) => {
    c.fillStyle = "#FBF7EC"; c.fillRect(0, 0, 512, 384); c.lineCap = "round"; c.lineWidth = 9;
    const bon = (x: number, h: number, coul: string) => { c.strokeStyle = coul; c.fillStyle = coul; ell(c, x, 300 - h, 30, 30); c.beginPath(); c.moveTo(x, 330 - h); c.lineTo(x, 270); c.lineTo(x - 26, 330); c.moveTo(x, 270); c.lineTo(x + 26, 330); c.moveTo(x - 42, 350 - h); c.lineTo(x + 42, 350 - h); c.stroke(); };
    bon(120, 190, "#3A5AA8"); bon(392, 120, "#E8B020");
    c.fillStyle = "#8E929C"; ell(c, 262, 270, 56, 46); ell(c, 262, 206, 38, 36); ell(c, 304, 200, 26, 34); c.strokeStyle = "#8E929C"; c.lineWidth = 14; c.beginPath(); c.moveTo(250, 220); c.quadraticCurveTo(226, 260, 246, 286); c.stroke();
    c.strokeStyle = "#E8604A"; c.lineWidth = 8; c.beginPath(); c.moveTo(150, 60); c.bezierCurveTo(130, 30, 96, 60, 150, 100); c.bezierCurveTo(204, 60, 170, 30, 150, 60); c.stroke();
  });
