/** « Pigeon » — textures du monde (canevas, aucune image externe, aucune marque) : CV, tampon, diplôme, COIN !, billets, torchon à carreaux, étiquettes. */
import type * as THREE from "three";
import { POLICE, ecrire, rr, texture, user } from "../atelier/toile";
export { texPanneau } from "../atelier/toile";

export const texCV = (refuse: boolean): THREE.CanvasTexture =>
  texture(`pg-cv|${refuse}`, 512, 700, (c) => {
    c.fillStyle = "#FDFBF4"; c.fillRect(0, 0, 512, 700);
    c.fillStyle = "#12A874"; c.fillRect(0, 0, 512, 118);
    ecrire(c, "CV : ENZO", 256, 62, 420, 76, "#FFFFFF");
    c.fillStyle = "#DDA077"; rr(c, 34, 150, 130, 150, 14); c.fill();
    c.fillStyle = "#1E1512"; c.fillRect(34, 150, 130, 40);
    c.fillRect(66, 212, 16, 20); c.fillRect(116, 212, 16, 20); c.fillRect(76, 262, 46, 9);
    c.fillStyle = "#8A93A0"; for (let i = 0; i < 5; i++) { rr(c, 190, 156 + i * 30, 280 - 40 * (i % 3), 14, 7); c.fill(); }
    ecrire(c, "PIGEON : …", 256, 352, 420, 54, "#C83A3A");
    c.fillStyle = "#B4BAC4"; for (let i = 0; i < 9; i++) { rr(c, 40, 410 + i * 30, 430 - 70 * (i % 4), 13, 6); c.fill(); }
    if (refuse) {
      c.save(); c.translate(256, 470); c.rotate(-0.24);
      c.strokeStyle = "#E01E2E"; c.lineWidth = 17; rr(c, -215, -72, 430, 144, 20); c.stroke();
      ecrire(c, "REFUSÉ", 0, 6, 380, 116, "#E01E2E"); c.restore();
    }
  });
export const texCoin = (): THREE.CanvasTexture =>
  texture("pg-coin", 1024, 560, (c) => {
    c.clearRect(0, 0, 1024, 560);
    c.save(); c.translate(512, 280); c.beginPath();
    for (let i = 0; i < 28; i++) { const a = (i * Math.PI) / 14, r = i % 2 ? 0.76 : 1; c.lineTo(Math.cos(a) * 500 * r, Math.sin(a) * 268 * r); }
    c.closePath(); c.fillStyle = "#FF8A1E"; c.strokeStyle = "#0B0B10"; c.lineWidth = 16; c.lineJoin = "round"; c.fill(); c.stroke(); c.restore();
    ecrire(c, "COIN !", 512, 290, 720, 250, "#FFFFFF", ["#0B0B10", 40]);
  });
export const texBillet = (): THREE.CanvasTexture =>
  texture("pg-billet", 512, 256, (c) => {
    c.fillStyle = "#8FD0A0"; c.fillRect(0, 0, 512, 256);
    c.fillStyle = "#B8E6C0"; rr(c, 20, 20, 472, 216, 24); c.fill();
    c.strokeStyle = "#3E8A58"; c.lineWidth = 8; rr(c, 20, 20, 472, 216, 24); c.stroke();
    ecrire(c, "100", 150, 132, 210, 120, "#2E7A48");
    c.fillStyle = "#3E8A58"; c.beginPath(); c.arc(360, 128, 66, 0, Math.PI * 2); c.fill();
    // un petit pigeon de profil en médaillon
    c.fillStyle = "#E8F8EA"; c.beginPath(); c.ellipse(356, 142, 36, 24, -0.2, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(384, 112, 17, 0, Math.PI * 2); c.fill(); c.fillRect(396, 110, 18, 8);
    c.fillStyle = "#2E7A48"; c.beginPath(); c.arc(388, 109, 4, 0, Math.PI * 2); c.fill();
  });
export const texTorchon = (): THREE.CanvasTexture =>
  texture("pg-torchon", 256, 256, (c) => {
    c.fillStyle = "#FFFFFF"; c.fillRect(0, 0, 256, 256);
    c.fillStyle = "rgba(220,40,50,0.55)";
    for (let i = 0; i < 4; i++) { c.fillRect(i * 64, 0, 32, 256); c.fillRect(0, i * 64, 256, 32); }
  });
/** Diplôme encadré : bordure, titre, cachet, silhouette d'oiseau. */
export const texDiplome = (titre: string, nom: string): THREE.CanvasTexture =>
  texture(`pg-dip|${titre}|${nom}`, 640, 460, (c) => {
    c.fillStyle = "#FBF4DC"; c.fillRect(0, 0, 640, 460); user(c, 640, 460, 7, 0.5);
    c.strokeStyle = "#C89A3A"; c.lineWidth = 14; c.strokeRect(22, 22, 596, 416); c.lineWidth = 4; c.strokeRect(40, 40, 560, 380);
    ecrire(c, titre, 320, 108, 500, 74, "#7A2A2A"); ecrire(c, nom, 320, 214, 480, 60, "#2A2622");
    c.fillStyle = "#8E9FB6"; c.beginPath(); c.ellipse(320, 344, 66, 40, -0.15, 0, Math.PI * 2); c.fill(); c.beginPath(); c.arc(374, 298, 30, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#4E4854"; c.fillRect(398, 296, 30, 12); c.fillStyle = "#FFFFFF"; c.beginPath(); c.arc(380, 292, 11, 0, Math.PI * 2); c.fill(); c.fillStyle = "#14100E"; c.beginPath(); c.arc(383, 292, 5, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#D0263A"; c.beginPath(); c.arc(520, 350, 44, 0, Math.PI * 2); c.fill();
  });
export const texEnseigne = (texte: string, fond: string, encre = "#FFFFFF", ratio = 0.2): THREE.CanvasTexture =>
  texture(`pg-ens|${texte}|${fond}|${encre}|${ratio}`, 1024, Math.round(1024 * ratio), (c) => {
    const h = Math.round(1024 * ratio);
    c.fillStyle = fond; c.fillRect(0, 0, 1024, h);
    c.strokeStyle = encre; c.lineWidth = 8; rr(c, 14, 14, 996, h - 28, 26); c.stroke();
    ecrire(c, texte, 512, h / 2 + 4, 900, h * 0.62, encre, undefined, POLICE);
  });
export const texEtiquette = (l1: string, l2: string): THREE.CanvasTexture =>
  texture(`pg-eti|${l1}|${l2}`, 384, 256, (c) => {
    c.fillStyle = "#FFE14A"; c.fillRect(0, 0, 384, 256); c.strokeStyle = "#1A1A20"; c.lineWidth = 12; c.strokeRect(12, 12, 360, 232);
    ecrire(c, l1, 192, 86, 320, 80, "#1A1A20"); ecrire(c, l2, 192, 176, 320, 92, "#D0202E");
  });
