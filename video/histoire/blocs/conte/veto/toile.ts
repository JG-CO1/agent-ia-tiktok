/** « Veto » — textures dessinées (aucune image externe, aucune marque) : enseignes, étiquettes, magazines, réveil, lune, onde de lumière. */
import * as THREE from "three";
import { PI, alea } from "../fleurs/poses";
import { ecrire, rr, texPanneau, texture, user, type Ctx } from "../atelier/toile";

const ell = (c: Ctx, x: number, y: number, a: number, b: number, r = 0): void => { c.beginPath(); c.ellipse(x, y, a, b, r, 0, PI * 2); c.fill(); };
/** Enseigne émaillée : fond sapin, lettres crème, patte de chien. */
export const texEnseigne = (lignes: string[], ratio: number, patte = true): THREE.CanvasTexture =>
  texture(`vet-ens|${lignes.join("|")}|${ratio}|${patte ? 1 : 0}`, 1024, Math.round(1024 * ratio), (c) => {
    const w = 1024, h = Math.round(1024 * ratio);
    c.fillStyle = "#1E5A48"; c.fillRect(0, 0, w, h);
    c.strokeStyle = "#F3D08A"; c.lineWidth = 14; rr(c, 20, 20, w - 40, h - 40, 40); c.stroke(); c.lineWidth = 4; rr(c, 40, 40, w - 80, h - 80, 28); c.stroke();
    const n = lignes.length, dy = (h - 90) / n;
    lignes.forEach((l, i) => ecrire(c, l, w / 2, 45 + dy * (i + 0.5) + 4, w * (patte && n === 1 ? 0.7 : 0.83), dy * 0.82, i === n - 1 ? "#FFD978" : "#FFF3DC"));
    if (patte) for (const x of [86, w - 86]) { c.fillStyle = "#F3D08A"; ell(c, x, h - 74, 17, 14); for (const [a, b] of [[-20, -20], [-7, -29], [8, -29], [21, -20]]) ell(c, x + a, h - 74 + b, 6.5, 9); }
  });
/** Étiquette de laiton d'un sablier. */
export const texEtiquette = (mot: string): THREE.CanvasTexture =>
  texture(`vet-eti|${mot}`, 512, 150, (c) => { c.fillStyle = "#F7E7BE"; c.fillRect(0, 0, 512, 150); c.strokeStyle = "#8A5A22"; c.lineWidth = 12; rr(c, 10, 10, 492, 130, 18); c.stroke(); ecrire(c, mot, 256, 80, 440, 96, "#4A2C12"); });
/** Magazine « OS & VOUS » : un os et un cœur en couverture. */
export const texMagazine = (n: number): THREE.CanvasTexture =>
  texture(`vet-mag|${n}`, 512, 680, (c) => {
    c.fillStyle = ["#E8604A", "#3A8AA8", "#F0B43C"][n % 3]; c.fillRect(0, 0, 512, 680);
    ecrire(c, "OS & VOUS", 256, 76, 460, 100, "#FFFFFF", ["#2A1A14", 12]);
    c.save(); c.translate(256, 330); c.rotate(-0.5 + n * 0.3); c.fillStyle = "#FFF6E2"; rr(c, -130, -34, 260, 68, 30); c.fill(); for (const [x, y] of [[-132, -36], [-132, 36], [132, -36], [132, 36]]) ell(c, x, y, 48, 46); c.restore();
    ecrire(c, ["SPÉCIAL SIESTE", "LA BALLE : LE RETOUR", "10 COINS OÙ GRATTER"][n % 3], 256, 560, 440, 44, "#FFFFFF", ["#2A1A14", 8]); ecrire(c, "N° 7", 256, 626, 200, 36, "#FFFFFF");
  });
/** Afficheur à volets du réveil. */
export const texHeure = (h: string): THREE.CanvasTexture =>
  texture(`vet-heure|${h}`, 720, 320, (c) => {
    c.fillStyle = "#12161E"; c.fillRect(0, 0, 720, 320);
    const [a, b] = h.split(":"), P: Array<[string, number]> = [[a, 130], [b[0], 390], [b[1], 580]];
    for (const [q, x] of P) { c.fillStyle = "#242C3A"; rr(c, x - 86, 34, 172, 252, 22); c.fill(); ecrire(c, q, x, 170, 160, 250, "#FFE7A8"); c.fillStyle = "#12161E"; c.fillRect(x - 86, 157, 172, 7); }
    c.fillStyle = "#FFE7A8"; ell(c, 260, 120, 15, 15); ell(c, 260, 206, 15, 15);
  });
/** Lune ronde et ses cratères (bouille à peine dessinée pour la veilleuse). */
export const texLune = (visage = false): THREE.CanvasTexture =>
  texture(`vet-lune|${visage ? 1 : 0}`, 512, 512, (c) => {
    c.clearRect(0, 0, 512, 512); const g = c.createRadialGradient(210, 200, 20, 256, 256, 250); g.addColorStop(0, "#FFFDF0"); g.addColorStop(0.7, "#FFF0C0"); g.addColorStop(1, "#F2CE86"); c.fillStyle = g; ell(c, 256, 256, 248, 248);
    c.fillStyle = "rgba(206,166,96,0.35)"; for (const [x, y, r] of [[150, 170, 44], [340, 130, 30], [370, 330, 52], [200, 380, 34], [120, 300, 22]]) ell(c, x, y, r, r * 0.92);
    if (visage) { c.strokeStyle = "#8A5A2A"; c.lineWidth = 14; c.lineCap = "round"; for (const x of [180, 332]) { c.beginPath(); c.arc(x, 236, 34, 0.15 * PI, 0.85 * PI); c.stroke(); } c.beginPath(); c.arc(256, 292, 54, 0.2 * PI, 0.8 * PI); c.stroke(); }
  });
/** Halo doux (additif) et anneau de lumière : l'onde qui sort du collier, l'onde de l'aboiement. */
export const texLueur = (): THREE.CanvasTexture =>
  texture("vet-lueur", 256, 256, (c) => { const g = c.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, "rgba(255,214,130,0.95)"); g.addColorStop(0.25, "rgba(255,196,96,0.5)"); g.addColorStop(0.6, "rgba(255,176,70,0.14)"); g.addColorStop(1, "rgba(255,170,60,0)"); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
export const texOnde = (froide = false): THREE.CanvasTexture =>
  texture(`vet-onde|${froide ? 1 : 0}`, 512, 512, (c) => {
    c.clearRect(0, 0, 512, 512); const q = froide ? "255,244,214" : "255,206,120", g = c.createRadialGradient(256, 256, 150, 256, 256, 254);
    g.addColorStop(0, `rgba(${q},0)`); g.addColorStop(0.55, `rgba(${q},0.12)`); g.addColorStop(0.8, `rgba(${q},0.85)`); g.addColorStop(0.9, `rgba(${q},0.35)`); g.addColorStop(1, `rgba(${q},0)`); c.fillStyle = g; c.fillRect(0, 0, 512, 512);
  });
/** Tache de soleil d'une porte vitrée, à carreaux, posée sur le tapis. */
export const texSoleil = (): THREE.CanvasTexture =>
  texture("vet-soleil", 512, 768, (c) => {
    c.clearRect(0, 0, 512, 768); c.filter = "blur(9px)"; c.fillStyle = "rgba(255,226,160,0.92)"; for (let i = 0; i < 2; i++) for (let k = 0; k < 3; k++) c.fillRect(44 + i * 220, 44 + k * 232, 196, 208); c.filter = "none";
  });
/** Dessins d'enfant punaisés : le même chien, huit ans d'écart. */
export const texDessin = (n: number): THREE.CanvasTexture =>
  texture(`vet-dessin|${n}`, 512, 400, (c) => {
    c.fillStyle = "#FFFBEE"; c.fillRect(0, 0, 512, 400); c.lineCap = "round"; c.lineJoin = "round";
    c.fillStyle = "#8AC4F0"; c.fillRect(0, 0, 512, 60); c.fillStyle = "#8AC86A"; c.fillRect(0, 340, 512, 60);
    c.fillStyle = "#D8934A"; c.strokeStyle = "#5A3216"; c.lineWidth = 9; rr(c, 190, 190, 190, 90, 34); c.fill(); c.stroke(); for (const x of [210, 250, 320, 356]) { c.beginPath(); c.moveTo(x, 280); c.lineTo(x + (alea(x) - 0.5) * 10, 344); c.stroke(); }
    c.beginPath(); c.arc(168, 178, 54, 0, PI * 2); c.fill(); c.stroke(); c.beginPath(); c.moveTo(376, 206); c.quadraticCurveTo(430, 190, 428, 140); c.stroke(); c.fillStyle = "#5A3216"; ell(c, 150, 168, 8, 9); ell(c, 184, 168, 8, 9); ell(c, 166, 194, 11, 8); c.beginPath(); c.moveTo(208, 140); c.quadraticCurveTo(236, 170, 214, 204); c.stroke();
    ecrire(c, n ? "MOI + BISCOTTE" : "BISCOTTE", 256, 98, 380, 54, "#D8483A");
    if (n) { c.strokeStyle = "#2E4A9A"; c.lineWidth = 11; c.beginPath(); c.arc(80, 190, 32, 0, PI * 2); c.moveTo(80, 222); c.lineTo(80, 300); c.lineTo(56, 344); c.moveTo(80, 300); c.lineTo(104, 344); c.moveTo(40, 250); c.lineTo(126, 236); c.stroke(); }
    user(c, 512, 400, n * 9 + 3, 0.5);
  });
export { texPanneau };
