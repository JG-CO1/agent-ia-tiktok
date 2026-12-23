/** Lieu « nom » : textures dessinées au canevas (aucune image externe) : la lettre et son encre, l'enveloppe, le tableau noir, brevet, méthode, billets, plaques. */
import type * as THREE from "three";
import { MAIN, POLICE, ecrire, rr, texture, user, type Ctx } from "../../../atelier/toile";
import { LETTRE } from "./coupe";

const al = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const Q = (k: number, n = 24) => Math.round(Math.max(0, Math.min(1, k)) * n) / n;
const ENCRE = "#1E2A5A";
const vagues = (c: Ctx, x0: number, x1: number, y0: number, y1: number, pas: number, g = 0, ep = 6, coul = "rgba(30,42,90,0.55)") => {
  c.strokeStyle = coul; c.lineWidth = ep; c.lineCap = "round";
  for (let y = y0, i = 0; y <= y1; y += pas, i++) { const fin = x1 - ((i * 97 + g * 31) % 5) * (x1 - x0) * 0.05; c.beginPath(); for (let x = x0; x < fin; x += 9) { const v = y + 7 * Math.sin(x * 0.11 + y + g) + 4 * Math.sin(x * 0.37 + g); if (x === x0) c.moveTo(x, v); else c.lineTo(x, v); } c.stroke(); }
};
const pointille = (c: Ctx, x0: number, x1: number, y: number, ep = 6, coul = "rgba(90,70,40,0.6)") => { c.strokeStyle = coul; c.lineWidth = ep; c.lineCap = "butt"; c.setLineDash([18, 14]); c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); c.setLineDash([]); };
/** Texte étiré pour occuper EXACTEMENT [x0, x0 + w] : la plume sait où elle est. `k` = part écrite. */
function exact(c: Ctx, txt: string, x0: number, y: number, w: number, taille: number, k: number, coul: string, police = MAIN, poids = 700): void {
  c.save(); c.beginPath(); c.rect(x0 - 12, y - taille, w * k + (k > 0.99 ? 40 : 12), taille * 2); c.clip();
  c.font = `${poids} ${taille}px ${police}`; c.textAlign = "left"; c.textBaseline = "middle"; c.fillStyle = coul;
  const m = c.measureText(txt).width || w; c.translate(x0, y); c.scale(w / m, 1); c.fillText(txt, 0, 0); c.restore();
}

// ------------------------------------------------------------------ La lettre de l'Académie
export const LIGNES = ["la radioactivité", "Pierre Curie", "Henri Becquerel"];
/** Feuille vierge de la lettre : date, objet, une ligne d'encre, puis quatre lignes à remplir (la dernière restera vide). */
export const texFeuille = (): THREE.CanvasTexture => texture("nom|feuille", LETTRE.W, LETTRE.H, (c) => {
  c.fillStyle = "#FBF4E0"; c.fillRect(0, 0, 1024, 1344);
  ecrire(c, "Paris, 1903", 760, 96, 400, 74, ENCRE, undefined, MAIN, 700);
  ecrire(c, "Prix Nobel de physique", 512, 226, 860, 100, ENCRE, undefined, MAIN, 700);
  vagues(c, 110, 900, 330, 390, 58, 2);
  for (let i = 1; i < 4; i++) { const y = LETTRE.y[i]; c.fillStyle = "#7A3A2E"; c.beginPath(); c.arc(92, y + 6, 15, 0, 7); c.fill(); pointille(c, 134, 930, y + 74); }
  vagues(c, 420, 900, 1286, 1290, 58, 5);
  user(c, 1024, 1344, 7, 0.55);
});
/** Une ligne à l'encre sur fond transparent, à poser sur la feuille (1024 × 190, texte au milieu). */
export const texEncre = (i: number, k: number): THREE.CanvasTexture => { const q = Q(k, 30); return texture(`nom|encre|${i}|${q}`, 1024, 190, (c) => { c.clearRect(0, 0, 1024, 190); if (q > 0) exact(c, LIGNES[i], LETTRE.x0, 95, LETTRE.w[i], 104, q, i ? ENCRE : "#7A2A1E"); }); };
/** Tache d'encre tombée de la plume, bord étoilé. */
export const texTache = (): THREE.CanvasTexture => texture("nom|tache", 256, 256, (c) => { c.clearRect(0, 0, 256, 256); c.fillStyle = "#18224C"; c.beginPath(); for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2, r = 70 + 26 * al(i % 40) * (i % 3 === 0 ? 1.6 : 0.5); if (i) c.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); else c.moveTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } c.fill(); for (let i = 0; i < 7; i++) { const a = i * 0.95, r = 104 + 14 * al(i * 3); c.beginPath(); c.arc(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 4 + 6 * al(i), 0, 7); c.fill(); } });
/** Enveloppe pour la Suède, timbre sans effigie. `poste` : cachet de la poste déjà frappé. */
export const texEnveloppe = (poste: boolean): THREE.CanvasTexture => texture(`nom|env|${poste ? 1 : 0}`, 1280, 800, (c) => {
  c.fillStyle = "#EADCBC"; c.fillRect(0, 0, 1280, 800);
  c.strokeStyle = "rgba(120,96,56,0.35)"; c.lineWidth = 5; c.strokeRect(14, 14, 1252, 772);
  ecrire(c, "Prix Nobel de physique", 440, 170, 700, 84, ENCRE, undefined, MAIN, 700); pointille(c, 110, 780, 226, 5);
  ecrire(c, "Stockholm", 690, 430, 720, 150, ENCRE, undefined, MAIN, 700); ecrire(c, "SUÈDE", 690, 630, 760, 210, "#7A2A1E", undefined, MAIN, 700); c.fillStyle = "#7A2A1E"; c.fillRect(420, 738, 540, 9);
  c.fillStyle = "#F6EEDC"; c.fillRect(1010, 50, 214, 252); c.fillStyle = "#2E5A8A"; c.fillRect(1026, 66, 182, 220); c.strokeStyle = "#DCE8F4"; c.lineWidth = 6; c.strokeRect(1040, 80, 154, 192); ecrire(c, "25", 1117, 160, 120, 100, "#F2F6FA"); ecrire(c, "POSTES", 1117, 242, 130, 36, "#F2F6FA");
  if (poste) { c.save(); c.translate(960, 236); c.rotate(-0.2); c.globalAlpha = 0.86; c.strokeStyle = "#1C1A20"; c.lineWidth = 9; c.beginPath(); c.arc(0, 0, 128, 0, 7); c.stroke(); c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 84, 0, 7); c.stroke(); ecrire(c, "PARIS", 0, -4, 150, 50, "#1C1A20"); ecrire(c, "1903", 0, 42, 110, 40, "#1C1A20"); for (let i = 0; i < 4; i++) { c.lineWidth = 7; c.beginPath(); for (let x = 136; x < 300; x += 8) { const y = -48 + i * 32 + 9 * Math.sin(x * 0.07); if (x === 136) c.moveTo(x, y); else c.lineTo(x, y); } c.stroke(); } c.restore(); }
  user(c, 1280, 800, 11, 0.7);
});
/** Lettre de Pierre au comité : destinataire, « Pierre Curie », « et », puis la ligne qui attend le deuxième nom. `k` = part écrite de la signature. */
export const texComite = (k = 1): THREE.CanvasTexture => { const q = Q(k, 16); return texture(`nom|comite|${q}`, 768, 1024, (c) => {
  c.fillStyle = "#FBF4E0"; c.fillRect(0, 0, 768, 1024); ecrire(c, "Comité Nobel", 384, 110, 640, 108, ENCRE, undefined, MAIN, 700); ecrire(c, "Stockholm", 384, 206, 420, 66, ENCRE, undefined, MAIN, 700);
  vagues(c, 80, 690, 300, 430, 60, 3); exact(c, "Pierre Curie", 130, 560, 510, 84, q, ENCRE); pointille(c, 110, 660, 628);
  if (q > 0.98) ecrire(c, "et", 384, 706, 120, 84, ENCRE, undefined, MAIN, 700); pointille(c, 110, 660, 868);
  user(c, 768, 1024, 9, 0.5);
}); };
/** Lettre venue de Suède : papier bleuté, un nom et des lignes d'encre. */
export const texSuede = (): THREE.CanvasTexture => texture("nom|suede", 768, 1024, (c) => { c.fillStyle = "#DCE6EE"; c.fillRect(0, 0, 768, 1024); ecrire(c, "Stockholm, 1903", 384, 104, 560, 74, ENCRE, undefined, MAIN, 700); ecrire(c, "Pierre Curie", 384, 236, 560, 116, ENCRE, undefined, MAIN, 700); vagues(c, 80, 690, 350, 900, 62, 6); user(c, 768, 1024, 5, 0.5); });

// ------------------------------------------------------------------ Le nom en or
/** Le nom géant, encre d'or sur fond transparent. `k` = part écrite. Rapport 4 : 1. */
export const texNomOr = (k: number): THREE.CanvasTexture => { const q = Q(k, 40); return texture(`nom|or|${q}`, 2048, 512, (c) => { c.clearRect(0, 0, 2048, 512); if (q <= 0) return; const g = c.createLinearGradient(0, -165, 0, 150); g.addColorStop(0, "#FFE9A0"); g.addColorStop(0.45, "#F2B838"); g.addColorStop(1, "#B8741A"); exact(c, "Marie Curie", 180, 256, 1690, 330, q, g as unknown as string); }); };
/** Sol de papier géant : lettre lignée, « Pierre Curie » déjà écrit au-dessus de la ligne qui attend. */
export const texSolLettre = (nom: boolean): THREE.CanvasTexture => texture(`nom|sol|${nom ? 1 : 0}`, 2048, 2048, (c) => {
  c.fillStyle = "#F4EAD0"; c.fillRect(0, 0, 2048, 2048); vagues(c, 180, 1880, 150, nom ? 400 : 1950, 130, 4, 13, "rgba(30,42,90,0.4)");
  if (nom) { exact(c, "Pierre Curie", 480, 710, 1080, 190, 1, ENCRE); pointille(c, 340, 1720, 850, 11); ecrire(c, "et", 1024, 960, 200, 150, ENCRE, undefined, MAIN, 700); pointille(c, 200, 1860, 1560, 12); vagues(c, 180, 1880, 1760, 1950, 120, 9, 13, "rgba(30,42,90,0.4)"); }
  user(c, 2048, 2048, 21, 0.45);
});

// ------------------------------------------------------------------ Tableaux noirs
const ardoise = (c: Ctx, w: number, h: number, g: number) => { c.fillStyle = "#232B2C"; c.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(220,226,222,${0.012 + 0.024 * al(g + i)})`; c.beginPath(); c.ellipse(al(g + i * 3) * w, al(g + i * 5) * h, w * (0.06 + 0.12 * al(i)), h * 0.05, al(i * 7) * 2, 0, 7); c.fill(); } };
const POIDS = "RADIOACTIVITÉ".split("").map((l) => (l === "I" ? 0.56 : 1)), TOTAL = POIDS.reduce((a, b) => a + b, 0);
/** RADIOACTIVITÉ à la craie : `n` lettres écrites. Rapport 3 : 1. */
export const texMot = (n: number): THREE.CanvasTexture => texture(`nom|mot|${n}`, 1536, 512, (c) => {
  ardoise(c, 1536, 512, 4); c.shadowColor = "rgba(255,255,255,0.35)"; c.shadowBlur = 6; let x = 90;
  "RADIOACTIVITÉ".split("").forEach((l, i) => { const w = (1356 * POIDS[i]) / TOTAL; if (i < n) ecrire(c, l, x + w / 2, 226 + 6 * Math.sin(i * 2), w * 1.06, 168, "#F4F2E8", undefined, MAIN, 700); x += w; });
  c.shadowBlur = 0; if (n >= 13) { c.strokeStyle = "rgba(255,224,150,0.9)"; c.lineWidth = 11; c.lineCap = "round"; c.beginPath(); c.moveTo(110, 356); c.quadraticCurveTo(760, 392, 1430, 344); c.stroke(); }
});
/** Tableau de l'amphi : le mot, un atome qui rayonne, quelques lignes de calcul. Rapport 2,4 : 1. */
export const texCours = (): THREE.CanvasTexture => texture("nom|cours", 1536, 640, (c) => {
  ardoise(c, 1536, 640, 9); ecrire(c, "RADIOACTIVITÉ", 768, 116, 900, 128, "#F4F2E8", undefined, MAIN, 700); c.strokeStyle = "rgba(244,242,232,0.85)"; c.lineWidth = 7; c.lineCap = "round"; c.beginPath(); c.arc(330, 400, 44, 0, 7); c.stroke();
  for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; c.beginPath(); for (let r = 66; r < 168; r += 6) { const o = 7 * Math.sin(r * 0.18), X = 330 + Math.cos(a) * r - Math.sin(a) * o, Y = 400 + Math.sin(a) * r + Math.cos(a) * o; if (r === 66) c.moveTo(X, Y); else c.lineTo(X, Y); } c.stroke(); }
  ecrire(c, "uranium", 1020, 290, 380, 84, "#F4F2E8", undefined, MAIN, 700); ecrire(c, "polonium", 1020, 410, 380, 84, "#F4F2E8", undefined, MAIN, 700); ecrire(c, "radium", 1020, 530, 330, 84, "#FFE7A0", undefined, MAIN, 700); vagues(c, 1225, 1465, 290, 540, 64, 3, 6, "rgba(244,242,232,0.5)");
});
/** Tableau du prof de maths de Stockholm. Rapport 1,5 : 1. */
export const texMaths = (): THREE.CanvasTexture => texture("nom|maths", 768, 512, (c) => { ardoise(c, 768, 512, 14); ecrire(c, "f(z) = Σ aₙ zⁿ", 384, 110, 640, 108, "#F4F2E8", undefined, MAIN, 700); c.strokeStyle = "#F4F2E8"; c.lineWidth = 7; c.beginPath(); c.arc(210, 330, 112, 0, 7); c.stroke(); c.beginPath(); c.moveTo(60, 330); c.lineTo(370, 330); c.moveTo(210, 190); c.lineTo(210, 470); c.stroke(); ecrire(c, "|z| < 1", 560, 280, 300, 90, "#FFE7A0", undefined, MAIN, 700); vagues(c, 430, 700, 370, 450, 56, 3, 6, "rgba(244,242,232,0.55)"); });

// ------------------------------------------------------------------ Papiers du brevet, plaques
export const texBrevet = (): THREE.CanvasTexture => texture("nom|brevet", 640, 880, (c) => { c.fillStyle = "#F4E8C8"; c.fillRect(0, 0, 640, 880); c.strokeStyle = "#8A5A2A"; c.lineWidth = 12; c.strokeRect(28, 28, 584, 824); c.lineWidth = 4; c.strokeRect(46, 46, 548, 788); ecrire(c, "BREVET", 320, 150, 480, 150, "#2A2430"); ecrire(c, "le radium", 320, 268, 400, 84, "#7A2A1E", undefined, MAIN, 700); vagues(c, 90, 540, 370, 600, 56, 8); c.fillStyle = "#A8241E"; c.beginPath(); c.arc(440, 730, 66, 0, 7); c.fill(); c.strokeStyle = "#7A1612"; c.lineWidth = 8; c.beginPath(); c.arc(440, 730, 44, 0, 7); c.stroke(); pointille(c, 90, 330, 770); user(c, 640, 880, 5, 0.5); });
/** La méthode, donnée à tous : un titre, trois petits dessins (cailloux, chaudron, tube) et des lignes. */
export const texMethode = (g = 0): THREE.CanvasTexture => texture(`nom|methode|${g}`, 640, 880, (c) => {
  c.fillStyle = ["#FBF4E0", "#F6EDD4", "#FDF8E8"][g % 3]; c.fillRect(0, 0, 640, 880); ecrire(c, "LA MÉTHODE", 320, 100, 540, 110, ENCRE); c.strokeStyle = ENCRE; c.lineWidth = 9; c.lineJoin = "round";
  c.strokeRect(66, 262, 60, 48); c.strokeRect(112, 218, 56, 44); c.strokeRect(140, 270, 54, 44); // cailloux
  c.beginPath(); c.moveTo(250, 220); c.quadraticCurveTo(262, 330, 320, 330); c.quadraticCurveTo(378, 330, 390, 220); c.closePath(); c.stroke(); for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(285 + i * 35, 200); c.quadraticCurveTo(270 + i * 35, 180, 288 + i * 35, 160); c.stroke(); }
  rr(c, 500, 180, 46, 150, 22); c.stroke(); c.fillStyle = "#2E3A6A"; c.fillRect(508, 286, 30, 34); for (const x of [210, 420]) { c.beginPath(); c.moveTo(x, 262); c.lineTo(x + 44, 262); c.moveTo(x + 28, 246); c.lineTo(x + 46, 262); c.lineTo(x + 28, 278); c.stroke(); }
  vagues(c, 70, 580, 420, 800, 62, g); user(c, 640, 880, 3 + g, 0.4);
});
export const texBillet = (): THREE.CanvasTexture => texture("nom|billet", 640, 340, (c) => { c.fillStyle = "#C8D4E4"; c.fillRect(0, 0, 640, 340); c.strokeStyle = "#3A5A8A"; c.lineWidth = 14; c.strokeRect(20, 20, 600, 300); c.lineWidth = 4; c.strokeRect(42, 42, 556, 256); for (let i = 0; i < 14; i++) { c.strokeStyle = "rgba(170,90,110,0.4)"; c.lineWidth = 4; c.beginPath(); c.arc(320, 170, 20 + i * 9, 0, 7); c.stroke(); } ecrire(c, "1000", 320, 150, 400, 150, "#22406E"); ecrire(c, "FRANCS", 320, 254, 300, 60, "#22406E"); });
/** Plaque gravée (pierre ou laiton). */
export const texPlaque = (txt: string, fond = "#D8CDB4", encre = "#3A3028", ratio = 0.22): THREE.CanvasTexture => texture(`nom|plaque|${txt}|${fond}|${encre}|${ratio}`, 1024, Math.round(1024 * ratio), (c) => { const h = Math.round(1024 * ratio); c.fillStyle = fond; c.fillRect(0, 0, 1024, h); c.strokeStyle = encre; c.lineWidth = 8; c.strokeRect(16, 16, 992, h - 32); ecrire(c, txt, 512, h / 2 + 4, 900, h * 0.62, encre, undefined, POLICE); });
/** Affiche de rue inventée : un mot, un motif, aucune marque. */
export const texAffiche = (txt: string, fond: string, encre: string, g: number): THREE.CanvasTexture => texture(`nom|aff|${txt}|${fond}`, 384, 560, (c) => { c.fillStyle = fond; c.fillRect(0, 0, 384, 560); c.fillStyle = encre; for (let i = 0; i < 9; i++) { c.globalAlpha = 0.2; c.beginPath(); c.moveTo(192, 330); const a = (i * Math.PI * 2) / 9 + g; c.lineTo(192 + Math.cos(a) * 420, 330 + Math.sin(a) * 420); c.lineTo(192 + Math.cos(a + 0.34) * 420, 330 + Math.sin(a + 0.34) * 420); c.fill(); } c.globalAlpha = 1; c.beginPath(); c.arc(192, 330, 92, 0, 7); c.fill(); ecrire(c, txt, 192, 92, 330, 120, encre); ecrire(c, "ce soir", 192, 500, 220, 64, encre, undefined, MAIN, 700); user(c, 384, 560, g, 1.2); });
/** Lumière douce projetée (sol de l'amphi) : trapèze aux bords fondus. */
export const texTapisLumiere = (): THREE.CanvasTexture => texture("nom|tapis-lumiere", 256, 256, (c) => { c.clearRect(0, 0, 256, 256); const im = c.createImageData(256, 256); if (!im?.data?.length || im.data.length < 512) return; for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const u = Math.abs(x / 255 - 0.5) * 2, v = y / 255, k = (1 - Math.min(1, u) ** 3) * Math.min(1, v * 8) * Math.min(1, (1 - v) * 3), i = (y * 256 + x) * 4; im.data[i] = 255; im.data[i + 1] = 236; im.data[i + 2] = 196; im.data[i + 3] = Math.round(255 * Math.max(0, k)); } c.putImageData(im, 0, 0); });
