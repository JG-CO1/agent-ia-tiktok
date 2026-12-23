/** Textures du lieu « varsovie » (canevas, aucune image externe) : ardoises, carte d'Europe, formules, dos de livres, calendriers, bulletin, œil sous la loupe, enveloppe. */
import type * as THREE from "three";
import { MAIN, POLICE, ecrire, rr, texture, user, type Ctx } from "../../../atelier/toile";

const PI = Math.PI;
const craie = (c: Ctx, w: number, h: number, g: number) => { // poussière de craie effacée
  c.fillStyle = "#24262B"; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 16; i++) { const x = ((i * 137 + g * 53) % 100) / 100 * w, y = ((i * 71 + g * 31) % 100) / 100 * h; c.fillStyle = `rgba(230,232,240,${0.012 + 0.016 * ((i * 7) % 4)})`; c.beginPath(); c.ellipse(x, y, w * 0.16, h * 0.09, (i * 0.7) % 3, 0, 2 * PI); c.fill(); }
};
/** Tableau NOIR du bureau des parents : un triangle rectangle, ses carrés, une addition. */
export const texTableauParents = (): THREE.CanvasTexture => texture("curie-var-tab1", 1024, 640, (c) => {
  craie(c, 1024, 640, 3);
  c.strokeStyle = "#F2F0E6"; c.lineWidth = 8; c.lineJoin = "round"; c.beginPath(); c.moveTo(110, 500); c.lineTo(400, 500); c.lineTo(110, 220); c.closePath(); c.stroke(); c.strokeRect(110, 462, 38, 38);
  c.strokeStyle = "#F2C96A"; c.lineWidth = 6; c.beginPath(); c.arc(400, 500, 70, PI, PI * 1.24); c.stroke();
  ecrire(c, "a² + b² = c²", 700, 170, 520, 100, "#F2F0E6", undefined, MAIN, 700); ecrire(c, "3 × 7 = 21", 690, 330, 420, 86, "#F2C96A", undefined, MAIN, 700); ecrire(c, "Aa Bb Cc", 690, 480, 420, 86, "#F2F0E6", undefined, MAIN, 700);
});
/** Tableau de la classe : la leçon du jour. */
export const texTableauClasse = (): THREE.CanvasTexture => texture("curie-var-tab2", 1024, 512, (c) => { craie(c, 1024, 512, 8); ecrire(c, "12 × 12 = ?", 512, 190, 760, 150, "#F2F0E6", undefined, MAIN, 700); c.strokeStyle = "rgba(242,240,230,0.7)"; c.lineWidth = 5; for (let i = 0; i < 3; i++) { c.beginPath(); for (let x = 180; x < 840 - i * 90; x += 12) c.lineTo(x, 330 + i * 50 + 6 * Math.sin(x * 0.09 + i)); c.stroke(); } });
/** Tableau de l'université volante : il se remplit à la craie (k 0..1) puis se vide quand les formules s'envolent (v 0..1). */
export const texTableauVolant = (k: number, v = 0): THREE.CanvasTexture => {
  const q = Math.round(k * 12) / 12, z = Math.round(v * 6);
  return texture(`curie-var-tab3|${q}|${z}`, 1024, 700, (c) => {
    craie(c, 1024, 700, 5);
    const F: Array<[string, number, number, number, string]> = [["2 H₂ + O₂ → 2 H₂O", 512, 120, 104, "#F2F0E6"], ["F = m a", 270, 280, 110, "#F2C96A"], ["x² − 5x + 6 = 0", 690, 290, 90, "#F2F0E6"], ["NaCl", 210, 430, 104, "#F2F0E6"], ["v = d / t", 560, 440, 100, "#F2C96A"], ["π r²", 860, 440, 100, "#F2F0E6"]];
    F.forEach(([s, x, y, t, coul], i) => { if (q * F.length <= i || i < z) return; ecrire(c, s, x, y, 900, t, coul, undefined, MAIN, 700); });
    c.strokeStyle = "rgba(242,240,230,0.85)"; c.lineWidth = 7; if (q > 0.6 && z < 5) { c.beginPath(); c.arc(300, 590, 62, 0, 2 * PI); c.moveTo(300, 590); c.lineTo(362, 590); c.stroke(); c.strokeRect(560, 530, 180, 110); c.beginPath(); c.moveTo(560, 640); c.lineTo(740, 530); c.stroke(); }
  });
};
export const FORMULES = ["H₂O", "F = m a", "π r²", "NaCl", "x² + 1", "v = d / t", "CO₂", "a² + b²", "Fe", "O₂", "√2", "E = m g h"];
/** Aile d'oiseau de papier : feuille crème, une formule à l'encre. */
export const texAile = (i: number): THREE.CanvasTexture => texture(`curie-var-aile|${i % FORMULES.length}`, 256, 160, (c) => { c.fillStyle = "#FFF6DE"; c.fillRect(0, 0, 256, 160); c.strokeStyle = "rgba(90,110,170,0.35)"; c.lineWidth = 3; for (let y = 26; y < 160; y += 27) { c.beginPath(); c.moveTo(0, y); c.lineTo(256, y); c.stroke(); } ecrire(c, FORMULES[i % FORMULES.length], 128, 84, 230, 74, "#1E2A5A", undefined, MAIN, 700); });

// ------------------------------------------------------------------ La carte (contours simplifiés, longitudes et latitudes réelles)
const TERRE: Array<[number, number]> = [[-4.7, 48.4], [-1.5, 48.7], [-1.9, 49.7], [0.2, 49.6], [1.6, 50.9], [3.5, 51.4], [4.6, 52.8], [6.9, 53.5], [8.6, 53.9], [8.2, 55.5], [8.2, 57], [10.6, 57.7], [10.4, 56.3], [9.9, 54.8], [11.2, 54], [14.2, 53.9], [18.4, 54.8], [19.8, 54.4], [21.1, 55.7], [21, 57], [24, 57.1], [24.4, 58.4], [30, 60], [30, 41], [19.5, 41], [19, 42.3], [15.2, 44.2], [13.6, 45.1], [12.4, 45.3], [12.4, 44.2], [14, 42.4], [14.8, 41], [11.8, 41.9], [10.4, 43.2], [8.9, 44.4], [7.4, 43.7], [4.8, 43.4], [3.1, 43.1], [3.2, 41.6], [-9, 41], [-9, 43.2], [-1.7, 43.4], [-1.2, 45.5], [-2.5, 47.3]];
const ILE: Array<[number, number]> = [[-5.6, 50.1], [1.4, 51.2], [1.7, 52.6], [0.3, 53], [-0.2, 54.3], [-2, 55.8], [-2, 57.6], [-5, 58.5], [-5, 54.8], [-3, 53.8], [-4.5, 52.5], [-5.2, 51.7], [-3, 51.4]];
const NORD: Array<[number, number]> = [[13, 55.4], [14.3, 55.5], [16.4, 56.6], [17, 60], [10.5, 60], [11.5, 58.6], [12.6, 56.3]];
const LON0 = -7, LON1 = 27, LAT0 = 42, LAT1 = 58;
/** Position sur la carte, en fraction [x, y] (0..1, y vers le bas) : sert aussi à poser le doigt et les figurines. */
export const surCarte = (lon: number, lat: number): [number, number] => [(lon - LON0) / (LON1 - LON0), (LAT1 - lat) / (LAT1 - LAT0)];
export const VARSOVIE_XY = surCarte(21, 52.2), PARIS_XY = surCarte(2.35, 48.9);
/** Ratio 1024 × 740. `k` = part du trait Varsovie → Paris déjà tracée. */
export const texCarte = (k: number): THREE.CanvasTexture => {
  const q = Math.round(k * 24) / 24;
  return texture(`curie-var-carte|${q}`, 1024, 740, (c) => {
    c.fillStyle = "#B9CAD0"; c.fillRect(0, 0, 1024, 740);
    c.strokeStyle = "rgba(60,80,100,0.22)"; c.lineWidth = 2; for (let x = 0; x < 1024; x += 128) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 740); c.stroke(); } for (let y = 60; y < 740; y += 124) { c.beginPath(); c.moveTo(0, y); c.lineTo(1024, y); c.stroke(); }
    const forme = (P: Array<[number, number]>) => { c.beginPath(); for (const [a, b] of P) { const [x, y] = surCarte(a, b); c.lineTo(x * 1024, y * 740); } c.closePath(); c.fillStyle = "#EFE0B8"; c.fill(); c.strokeStyle = "#8A6E42"; c.lineWidth = 5; c.lineJoin = "round"; c.stroke(); };
    forme(TERRE); forme(ILE); forme(NORD);
    user(c, 1024, 740, 11, 0.8);
    const A = [VARSOVIE_XY[0] * 1024, VARSOVIE_XY[1] * 740], B = [PARIS_XY[0] * 1024, PARIS_XY[1] * 740];
    if (q > 0) { c.strokeStyle = "#B8322E"; c.lineWidth = 9; c.lineCap = "round"; c.setLineDash([22, 16]); c.beginPath(); for (let i = 0; i <= 24 * q; i++) { const u = i / 24; c.lineTo(A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u - 90 * Math.sin(PI * u)); } c.stroke(); c.setLineDash([]); }
    for (const [P, n, on] of [[A, "Varsovie", true], [B, "Paris", q > 0.97]] as Array<[number[], string, boolean]>) { c.fillStyle = on ? "#B8322E" : "#4A3A2A"; c.beginPath(); c.arc(P[0], P[1], 15, 0, 2 * PI); c.fill(); ecrire(c, n, P[0] + (n === "Paris" ? 14 : -8), P[1] + 56, 260, 62, "#2A2018", undefined, MAIN, 700); }
    c.strokeStyle = "#6A5232"; c.lineWidth = 12; c.strokeRect(10, 10, 1004, 720);
  });
};
// ------------------------------------------------------------------ Livres, calendriers, papiers
/** Dos de livre (ratio 4 : 1), titre doré. */
export const texDos = (titre: string, fond: string): THREE.CanvasTexture => texture(`curie-var-dos|${titre}|${fond}`, 768, 192, (c) => { c.fillStyle = fond; c.fillRect(0, 0, 768, 192); user(c, 768, 192, titre.length, 0.8); c.fillStyle = "#E2B650"; for (const x of [30, 48, 712, 730]) c.fillRect(x, 0, 8, 192); ecrire(c, titre, 384, 100, 600, 118, "#F4D27A", undefined, POLICE); });
/** Feuille de calendrier (ratio 3 : 4). `haut` = bandeau, `gros` = grand texte, `bas` = petit. */
export const texCalendrier = (haut: string, gros: string, bas = "", encre = "#8E2A2A"): THREE.CanvasTexture => texture(`curie-var-cal|${haut}|${gros}|${bas}|${encre}`, 480, 640, (c) => {
  c.fillStyle = "#F8F0DA"; c.fillRect(0, 0, 480, 640); user(c, 480, 640, gros.length * 3, 0.5); c.fillStyle = encre; c.fillRect(0, 0, 480, haut ? 130 : 46);
  if (haut) ecrire(c, haut, 240, 70, 420, 82, "#F8F0DA", undefined, POLICE); ecrire(c, gros, 240, bas ? 330 : 380, 430, 300, "#2A2420", undefined, POLICE); if (bas) ecrire(c, bas, 240, 550, 400, 110, encre, undefined, POLICE);
  c.strokeStyle = "#B8A47A"; c.lineWidth = 6; c.strokeRect(4, 4, 472, 632);
});
/** Le bulletin : son prénom, trois matières, des étoiles à l'encre (elle était la meilleure élève). */
export const texBulletin = (): THREE.CanvasTexture => texture("curie-var-bulletin", 640, 800, (c) => {
  c.fillStyle = "#F6EFDC"; c.fillRect(0, 0, 640, 800); user(c, 640, 800, 9, 0.5); c.strokeStyle = "#5A4A34"; c.lineWidth = 10; c.strokeRect(20, 20, 600, 760);
  ecrire(c, "BULLETIN", 320, 100, 500, 92, "#3A2E22", undefined, POLICE); ecrire(c, "Maria", 320, 214, 420, 104, "#1E2A5A", undefined, MAIN, 700);
  const etoile = (x: number, y: number, r: number) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + (i * PI) / 5, q = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fillStyle = "#D8922A"; c.fill(); };
  ["Calcul", "Lecture", "Sciences"].forEach((s, i) => { const y = 350 + i * 118; ecrire(c, s, 190, y, 240, 62, "#2A2420", undefined, MAIN, 700); for (let k = 0; k < 3; k++) etoile(390 + k * 84, y, 36); c.fillStyle = "rgba(90,74,52,0.5)"; c.fillRect(60, y + 52, 520, 4); });
  c.strokeStyle = "#1E2A5A"; c.lineWidth = 6; c.beginPath(); for (let x = 340; x < 570; x += 6) c.lineTo(x, 726 + 14 * Math.sin(x * 0.12) * Math.cos(x * 0.031)); c.stroke();
});
/** Œil géant vu à travers la loupe (fond peau, disque détouré). `rx` regard. */
export const texOeil = (peau: string, iris: string, rx = 0, ferme = false): THREE.CanvasTexture => texture(`curie-var-oeil|${Math.round(rx * 5)}|${ferme ? 1 : 0}`, 320, 320, (c) => {
  c.clearRect(0, 0, 320, 320); c.save(); c.beginPath(); c.arc(160, 160, 158, 0, 2 * PI); c.clip(); c.fillStyle = peau; c.fillRect(0, 0, 320, 320);
  c.strokeStyle = "#2A1C18"; c.lineCap = "round";
  if (ferme) { c.lineWidth = 16; c.beginPath(); c.arc(160, 120, 92, PI * 0.16, PI * 0.84); c.stroke(); } else {
    c.fillStyle = "#FFFFFF"; c.beginPath(); c.ellipse(160, 168, 112, 118, 0, 0, 2 * PI); c.fill(); c.lineWidth = 11; c.stroke();
    const x = 160 + rx * 30; c.fillStyle = iris; c.beginPath(); c.arc(x, 172, 66, 0, 2 * PI); c.fill(); c.strokeStyle = "rgba(30,40,50,0.5)"; c.lineWidth = 4; for (let i = 0; i < 26; i++) { const a = (i * 2 * PI) / 26; c.beginPath(); c.moveTo(x + Math.cos(a) * 36, 172 + Math.sin(a) * 36); c.lineTo(x + Math.cos(a) * 62, 172 + Math.sin(a) * 62); c.stroke(); }
    c.fillStyle = "#120C0C"; c.beginPath(); c.arc(x, 172, 34, 0, 2 * PI); c.fill(); c.fillStyle = "#FFFFFF"; c.beginPath(); c.arc(x - 24, 146, 19, 0, 2 * PI); c.fill(); c.beginPath(); c.arc(x + 20, 196, 8, 0, 2 * PI); c.fill();
    c.strokeStyle = "#2A1C18"; c.lineWidth = 9; for (let i = 0; i < 5; i++) { const a = -PI * (0.24 + 0.13 * i); c.beginPath(); c.moveTo(160 + Math.cos(a) * 112, 168 + Math.sin(a) * 118); c.lineTo(160 + Math.cos(a) * 140, 168 + Math.sin(a) * 146); c.stroke(); }
  }
  const G = c.createRadialGradient(160, 160, 110, 160, 160, 160); G.addColorStop(0, "rgba(255,255,255,0)"); G.addColorStop(1, "rgba(255,250,235,0.55)"); c.fillStyle = G; c.fillRect(0, 0, 320, 320); c.restore();
});
/** Enveloppe adressée d'un simple prénom. */
export const texEnveloppe = (nom: string): THREE.CanvasTexture => texture(`curie-var-env|${nom}`, 640, 400, (c) => { c.fillStyle = "#EBDCB8"; c.fillRect(0, 0, 640, 400); user(c, 640, 400, 4, 0.7); c.strokeStyle = "rgba(110,84,48,0.55)"; c.lineWidth = 5; c.beginPath(); c.moveTo(6, 6); c.lineTo(320, 190); c.lineTo(634, 6); c.stroke(); c.strokeRect(6, 6, 628, 388); ecrire(c, nom, 320, 285, 460, 130, "#1E2A5A", undefined, MAIN, 700); });
/** Page de livre ou de cahier : lignes d'encre et une figure. */
export const texPage = (g = 0): THREE.CanvasTexture => texture(`curie-var-page|${g % 3}`, 384, 512, (c) => { c.fillStyle = "#F4EACF"; c.fillRect(0, 0, 384, 512); c.fillStyle = "rgba(50,40,30,0.55)"; for (let y = 46; y < 470; y += 24) if (!(y > 180 && y < 330)) c.fillRect(38, y, 300 - ((y * 7 + g * 40) % 70), 8); c.strokeStyle = "#3A3028"; c.lineWidth = 5; if (g % 3 === 0) { c.strokeRect(120, 200, 130, 100); c.beginPath(); c.moveTo(120, 300); c.lineTo(250, 200); c.stroke(); } else if (g % 3 === 1) { c.beginPath(); c.arc(190, 252, 56, 0, 2 * PI); c.stroke(); c.beginPath(); c.ellipse(190, 252, 92, 26, 0.5, 0, 2 * PI); c.stroke(); } else { c.beginPath(); for (let x = 60; x < 320; x += 6) c.lineTo(x, 252 + 38 * Math.sin(x * 0.05)); c.stroke(); } });
/** Étiquette ronde ou écriteau simple. */
export const texPlaque = (mot: string, fond = "#22304A", encre = "#F4ECD8"): THREE.CanvasTexture => texture(`curie-var-plaque|${mot}|${fond}`, 512, 160, (c) => { c.fillStyle = fond; rr(c, 0, 0, 512, 160, 18); c.fill(); c.strokeStyle = encre; c.lineWidth = 7; rr(c, 12, 12, 488, 136, 12); c.stroke(); ecrire(c, mot, 256, 84, 440, 100, encre, undefined, POLICE); });
