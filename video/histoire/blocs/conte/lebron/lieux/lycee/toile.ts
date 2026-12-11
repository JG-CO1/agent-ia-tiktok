/**
 * Lieu « lycee » (vidéo LeBron) — textures dessinées au canevas (aucune image externe). Seuls textes : « CHAMPION » (bannières, SANS année),
 * « THE CHOSEN ONE » (couverture FICTIVE : aucun logo, aucune maquette d'un vrai magazine), « 2003 — NBA DRAFT » (carton).
 */
import * as THREE from "three";
import { POLICE, rr, texTexte, texture } from "../../outils-b/outils";

/** Bannière dorée « CHAMPION » : fond or dégradé, liseré vert, ballon stylisé, queue d'aronde en bas (transparente). */
export const texBanniere = () =>
  texture("lbj-lycee-banniere", 512, 680, (c) => {
    c.clearRect(0, 0, 512, 680);
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(512, 0);
    c.lineTo(512, 680);
    c.lineTo(256, 590);
    c.lineTo(0, 680);
    c.closePath();
    const g = c.createLinearGradient(0, 0, 512, 680);
    g.addColorStop(0, "#F7D66A");
    g.addColorStop(0.5, "#E1B23A");
    g.addColorStop(1, "#B8862A");
    c.fillStyle = g;
    c.fill();
    c.lineWidth = 18;
    c.strokeStyle = "#1F5A3A";
    c.stroke();
    // ballon stylisé
    c.fillStyle = "#1F5A3A";
    c.beginPath();
    c.arc(256, 170, 84, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#F3CF5E";
    c.lineWidth = 8;
    c.beginPath();
    c.arc(256, 170, 70, 0, Math.PI * 2);
    c.moveTo(186, 170);
    c.lineTo(326, 170);
    c.moveTo(256, 100);
    c.lineTo(256, 240);
    c.stroke();
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `900 84px ${POLICE}`;
    (c as unknown as { letterSpacing: string }).letterSpacing = "4px";
    c.fillStyle = "#123A25";
    c.fillText("CHAMPION", 256, 360);
    (c as unknown as { letterSpacing: string }).letterSpacing = "0px";
    c.fillStyle = "#1F5A3A";
    rr(c, 96, 420, 320, 14, 7);
    c.fill();
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      const x = 196 + i * 60;
      const y = 485;
      for (let k = 0; k < 10; k++) {
        const a = -Math.PI / 2 + (k * Math.PI) / 5;
        const r = k % 2 ? 10 : 24;
        c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      }
      c.closePath();
      c.fill();
    }
  });

/** Tableau de score stylisé : matrice de points ambre et barres (aucun chiffre lisible, aucun nom). */
export const texTableau = (phase: number) =>
  texture(`lbj-lycee-tableau-${phase}`, 1024, 480, (c) => {
    c.fillStyle = "#0C100E";
    c.fillRect(0, 0, 1024, 480);
    c.strokeStyle = "#D9AE3A";
    c.lineWidth = 10;
    rr(c, 10, 10, 1004, 460, 20);
    c.stroke();
    const bloc = (x0: number, y0: number, cols: number, rows: number, coul: string, graine: number) => {
      for (let i = 0; i < cols; i++)
        for (let j = 0; j < rows; j++) {
          const v = Math.sin((i + 1) * 12.9898 + (j + 1) * 78.233 + graine * 37.7 + phase * 3.1) * 43758.5453;
          const on = v - Math.floor(v) > 0.42;
          c.fillStyle = on ? coul : "#1E2420";
          c.beginPath();
          c.arc(x0 + i * 22, y0 + j * 22, 8, 0, Math.PI * 2);
          c.fill();
        }
    };
    bloc(70, 120, 14, 9, "#FFB43A", 1);
    bloc(650, 120, 14, 9, "#FFB43A", 2);
    c.fillStyle = "#1F5A3A";
    rr(c, 420, 150, 184, 60, 12);
    c.fill();
    c.fillStyle = "#E8C14A";
    rr(c, 420, 250, 184, 60, 12);
    c.fill();
    c.fillStyle = "#F2E6C0";
    rr(c, 440, 350, 144, 24, 10);
    c.fill();
  });

/** Titre de la couverture FICTIVE (fond transparent, grand, contrasté). */
export const texChosen = () =>
  texTexte("lbj-chosen", [{ t: "THE CHOSEN ONE", taille: 150, couleur: "#FFFFFF", y: 128, espace: 4, contour: "rgba(10,30,20,0.85)" }], 1400, 256);
/** Carton « 2003 — NBA DRAFT » (plaque sombre à liseré or). */
export const texDraft2003 = () =>
  texTexte("lbj-2003-draft", [{ t: "2003 — NBA DRAFT", taille: 112, couleur: "#FFFFFF", y: 132, espace: 6 }], 1300, 260, { couleur: "rgba(8,12,22,0.72)", bord: "#E8C14A", rayon: 26 });
export type { THREE };
