/** « Planétarium » — textures dessinées au canevas : photo de papi, étiquette de la boîte à pile, écran de téléphone, lune de la chambre. Aucune image externe, aucune marque. */
import type * as THREE from "three";
import { MAIN, ecrire, rr, texPanneau, texture, user, type Ctx } from "../atelier/toile";

const ell = (c: Ctx, x: number, y: number, a: number, b: number, r = 0) => { c.beginPath(); c.ellipse(x, y, a, b, r, 0, Math.PI * 2); };
const astre = (c: Ctx, x: number, y: number, r: number, k = 0.45) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * k : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); };
/** Papi, vieille photo jaunie : moustache blanche, béret, une petite étoile dans la main. */
export const texPapi = (): THREE.CanvasTexture => texture("plan-papi", 512, 640, (c) => {
  c.fillStyle = "#F3E7CB"; c.fillRect(0, 0, 512, 640);
  const g = c.createLinearGradient(0, 30, 0, 560); g.addColorStop(0, "#6A5136"); g.addColorStop(0.6, "#A9825A"); g.addColorStop(1, "#8A6742"); c.fillStyle = g; c.fillRect(30, 30, 452, 500);
  c.fillStyle = "rgba(255,236,190,0.75)"; for (let i = 0; i < 34; i++) { ell(c, 40 + ((i * 97) % 430), 42 + ((i * 61) % 250), 2 + (i % 3), 2 + (i % 3)); c.fill(); }
  c.save(); c.beginPath(); c.rect(30, 30, 452, 500); c.clip();
  c.fillStyle = "#5C4A38"; rr(c, 96, 398, 320, 200, 46); c.fill(); c.fillStyle = "#EADBBE"; rr(c, 218, 398, 76, 90, 18); c.fill(); // veste et chemise
  c.fillStyle = "#D9B088"; rr(c, 150, 170, 212, 244, 34); c.fill(); c.fillStyle = "#C99D74"; rr(c, 132, 260, 26, 60, 10); c.fill(); rr(c, 354, 260, 26, 60, 10); c.fill(); // tête, oreilles
  c.fillStyle = "#4A3A2C"; ell(c, 252, 172, 148, 50, -0.08); c.fill(); rr(c, 146, 168, 220, 34, 12); c.fill(); // béret
  c.strokeStyle = "#2E2118"; c.lineWidth = 9; c.lineCap = "round"; for (const x of [208, 304]) { c.beginPath(); c.arc(x, 276, 21, Math.PI * 1.12, Math.PI * 1.88); c.stroke(); } // il rit des yeux
  c.fillStyle = "#EFE6D6"; for (const [x, r] of [[208, -0.16], [304, 0.16]]) { ell(c, x, 238, 27, 8, r); c.fill(); }
  c.fillStyle = "#C48F68"; rr(c, 240, 284, 32, 40, 12); c.fill(); c.fillStyle = "#F4EDE0"; ell(c, 222, 338, 42, 17, -0.22); c.fill(); ell(c, 290, 338, 42, 17, 0.22); c.fill(); // moustache
  c.strokeStyle = "#7A3A2A"; c.lineWidth = 8; c.beginPath(); c.arc(256, 336, 40, Math.PI * 0.22, Math.PI * 0.78); c.stroke();
  c.fillStyle = "#D9B088"; rr(c, 352, 410, 74, 84, 22); c.fill(); c.shadowColor = "#FFE9A0"; c.shadowBlur = 44; c.fillStyle = "#FFE28A"; astre(c, 392, 392, 46); c.fill(); c.fill(); c.shadowBlur = 0; // la petite étoile
  c.restore();
  ecrire(c, "la première", 256, 584, 400, 62, "#5A4632", undefined, MAIN, 700); user(c, 512, 640, 5, 1.1);
});
/** L'écriture de papi, sur un bout de sparadrap. */
export const texEtiquette = (): THREE.CanvasTexture => texture("plan-etiq", 768, 420, (c) => {
  c.fillStyle = "#F6EBCB"; c.fillRect(0, 0, 768, 420); user(c, 768, 420, 11, 0.9);
  ecrire(c, "NE JAMAIS", 384, 134, 640, 150, "#27407A", undefined, MAIN, 800); ecrire(c, "ÉTEINDRE", 384, 288, 640, 150, "#27407A", undefined, MAIN, 800);
  c.strokeStyle = "#C8382E"; c.lineWidth = 11; c.lineCap = "round"; c.beginPath(); c.moveTo(92, 372); c.quadraticCurveTo(380, 344, 676, 376); c.stroke();
});
export const texCiel = () => texPanneau({ lignes: ["ON RÉPARE", "LE CIEL"], fond: "#1C2F6E", encre: "#FFE28A", bord: "#E0B04A", ratio: 0.56, neuf: true });
export const texTravaux = () => texPanneau({ lignes: ["CIEL", "EN TRAVAUX"], fond: "#FFD22E", encre: "#1D1D24", bord: "#1D1D24", ratio: 0.9, neuf: true });
export const texToucher = () => texPanneau({ lignes: ["NE PAS TOUCHER", "LES ÉTOILES"], fond: "#F7EFD8", encre: "#8E1B2E", bord: "#8E1B2E", ratio: 0.52 });
/** Lune à la fenêtre de la chambre d'enfant. */
export const texNuit = () => texture("plan-nuit", 256, 384, (c) => { const g = c.createLinearGradient(0, 0, 0, 384); g.addColorStop(0, "#152A6E"); g.addColorStop(1, "#3E5CB4"); c.fillStyle = g; c.fillRect(0, 0, 256, 384); c.fillStyle = "#FFF4D0"; ell(c, 168, 112, 44, 44); c.fill(); c.fillStyle = "#1B3278"; ell(c, 186, 102, 38, 38); c.fill(); c.fillStyle = "#FFFFFF"; for (let i = 0; i < 16; i++) { ell(c, (i * 83) % 250, (i * 57) % 300, 2, 2); c.fill(); } });
