/**
 * Lieu « gare » — textures canevas : cadran 23:59, tableau des horaires, affiche de la règle, enseigne de gare, billet (recto / verso), papier jauni,
 * carte postale, enseigne du théâtre. Aucune image externe. Le prénom du narrateur n'est pas donné par le récit : il est tracé en gribouillis d'écriture.
 */
import { POLICE, alea, rr, texture } from "./outils";

const CURSIVE = `italic 60px "Segoe Script", "Brush Script MT", "Comic Sans MS", cursive`;

/** Cadran de la tour : 23:59 (heure juste avant minuit). */
export const texCadran = () =>
  texture("gare-cadran", 512, 512, (c) => {
    c.fillStyle = "#101A28";
    c.beginPath();
    c.arc(256, 256, 252, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#EFE8D2";
    c.beginPath();
    c.arc(256, 256, 232, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#101A28";
    c.lineWidth = 8;
    c.beginPath();
    c.arc(256, 256, 218, 0, Math.PI * 2);
    c.stroke();
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      const l = i % 5 === 0 ? 34 : 14;
      c.lineWidth = i % 5 === 0 ? 10 : 4;
      c.beginPath();
      c.moveTo(256 + Math.sin(a) * (214 - l), 256 - Math.cos(a) * (214 - l));
      c.lineTo(256 + Math.sin(a) * 214, 256 - Math.cos(a) * 214);
      c.stroke();
    }
    c.fillStyle = "#101A28";
    c.font = `700 46px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    for (const [n, t] of [[12, "XII"], [3, "III"], [6, "VI"], [9, "IX"]] as Array<[number, string]>) {
      const a = (n / 12) * Math.PI * 2;
      c.fillText(t, 256 + Math.sin(a) * 160, 256 - Math.cos(a) * 160);
    }
    c.lineCap = "round";
    // aiguille des heures : presque midi (23:59 -> 11:59 sur le cadran)
    const ah = ((11 + 59 / 60) / 12) * Math.PI * 2;
    c.lineWidth = 18;
    c.beginPath();
    c.moveTo(256, 256);
    c.lineTo(256 + Math.sin(ah) * 105, 256 - Math.cos(ah) * 105);
    c.stroke();
    // aiguille des minutes : 59
    const am = (59 / 60) * Math.PI * 2;
    c.lineWidth = 11;
    c.beginPath();
    c.moveTo(256, 256);
    c.lineTo(256 + Math.sin(am) * 170, 256 - Math.cos(am) * 170);
    c.stroke();
    c.fillStyle = "#101A28";
    c.beginPath();
    c.arc(256, 256, 18, 0, Math.PI * 2);
    c.fill();
  });

/** Tableau des horaires : le dernier départ officiel est à 23:12, aucune ligne à 23:59. */
export const texHoraires = () =>
  texture("gare-horaires", 512, 640, (c) => {
    c.fillStyle = "#101C2E";
    c.fillRect(0, 0, 512, 640);
    c.strokeStyle = "#8FB0D0";
    c.lineWidth = 10;
    c.strokeRect(8, 8, 496, 624);
    c.fillStyle = "#E8C050";
    c.font = `800 52px ${POLICE}`;
    c.textAlign = "center";
    c.fillText("DÉPARTS", 256, 84);
    c.fillRect(60, 104, 392, 4);
    c.font = `600 44px ${POLICE}`;
    c.textAlign = "left";
    const h = ["19:12", "20:04", "20:48", "21:30", "22:15", "23:12"];
    h.forEach((t, i) => {
      c.fillStyle = "#EFF4FB";
      c.fillText(t, 70, 178 + i * 66);
      c.fillStyle = "#6F8CB0";
      c.fillRect(220, 160 + i * 66, 220, 6);
      c.fillRect(220, 176 + i * 66, 150, 6);
    });
    c.fillStyle = "#E8C050";
    c.font = `700 30px ${POLICE}`;
    c.textAlign = "center";
    c.fillText("DERNIER DÉPART : 23:12", 256, 596);
  });

/** Affiche de la règle n°5. */
export const texAfficheRegle = () =>
  texture("gare-regle", 768, 512, (c) => {
    c.fillStyle = "#18304A";
    c.fillRect(0, 0, 768, 512);
    c.strokeStyle = "#F0E4B8";
    c.lineWidth = 10;
    rr(c, 12, 12, 744, 488, 20);
    c.stroke();
    c.strokeStyle = "#E3B947";
    c.lineWidth = 3;
    rr(c, 28, 28, 712, 456, 12);
    c.stroke();
    c.textAlign = "center";
    c.fillStyle = "#E3B947";
    c.font = `700 40px ${POLICE}`;
    c.fillText("RÈGLE N°5", 384, 100);
    c.fillStyle = "#F4EBD0";
    c.font = `800 58px ${POLICE}`;
    ["NE JAMAIS MONTER", "DANS LE DERNIER TRAIN", "DE LA JOURNÉE."].forEach((t, i) => c.fillText(t, 384, 205 + i * 84));
    c.fillStyle = "#E3B947";
    c.fillRect(284, 448, 200, 6);
  });

/** Panneau « GARE » sur la façade. */
export const texEnseigneGare = () =>
  texture("gare-enseigne", 1024, 192, (c) => {
    c.fillStyle = "#16324A";
    c.fillRect(0, 0, 1024, 192);
    c.strokeStyle = "#F0E4B8";
    c.lineWidth = 8;
    c.strokeRect(10, 10, 1004, 172);
    c.fillStyle = "#F4EBD0";
    c.font = `800 120px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("GARE", 512, 100);
  });

/** Enseigne du théâtre (plan final). */
export const texEnseigneTheatre = () =>
  texture("gare-theatre", 1024, 160, (c) => {
    c.fillStyle = "#1A2636";
    c.fillRect(0, 0, 1024, 160);
    c.strokeStyle = "#C98A3E";
    c.lineWidth = 6;
    c.strokeRect(8, 8, 1008, 144);
    c.fillStyle = "#E8C070";
    c.font = `700 80px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("THÉÂTRE MUNICIPAL", 512, 84);
  });

function papier(c: CanvasRenderingContext2D, w: number, h: number, base: string, taches: number, sombre: string) {
  c.fillStyle = base;
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < taches; i++) {
    const x = alea(i * 3.7) * w;
    const y = alea(i * 5.3) * h;
    const r = 30 + alea(i * 7.1) * 160;
    const g = c.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, sombre);
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }
}
function gribouillis(c: CanvasRenderingContext2D, x: number, y: number, w: number, col: string) {
  c.strokeStyle = col;
  c.lineWidth = 5;
  c.lineCap = "round";
  c.lineJoin = "round";
  c.beginPath();
  c.moveTo(x, y);
  let px = x;
  for (let i = 0; i < 18; i++) {
    px += w / 18;
    c.quadraticCurveTo(px - w / 36, y + (i % 2 ? -22 : 22) * (0.5 + alea(i * 3)), px, y + (alea(i * 7) - 0.5) * 8);
  }
  c.stroke();
  c.beginPath();
  c.moveTo(x, y + 30);
  c.lineTo(x + w * 0.8, y + 28);
  c.stroke();
}

/** Recto du vieux billet : carton crème, encoches, nom gribouillé, date d'il y a quinze ans. */
export const texBilletFace = () =>
  texture("gare-billet-face", 1024, 560, (c) => {
    papier(c, 1024, 560, "#E4D6AE", 40, "rgba(150,110,50,0.16)");
    c.strokeStyle = "#B7A173";
    c.lineWidth = 4;
    c.setLineDash([14, 10]);
    c.beginPath();
    c.moveTo(740, 14);
    c.lineTo(740, 546);
    c.stroke();
    c.setLineDash([]);
    c.fillStyle = "#9E3A2C";
    c.fillRect(0, 0, 1024, 92);
    c.fillStyle = "#F2E8CC";
    c.font = `800 52px ${POLICE}`;
    c.textAlign = "left";
    c.fillText("BILLET · ALLER SIMPLE", 40, 66);
    c.fillStyle = "#2A2118";
    c.font = `700 40px ${POLICE}`;
    c.fillText("VOYAGEUR :", 40, 176);
    gribouillis(c, 330, 168, 360, "#1E2A44");
    c.font = `700 40px ${POLICE}`;
    c.fillText("DATE :", 40, 262);
    c.font = `800 52px ${POLICE}`;
    c.fillText("14 NOV. 2011", 200, 262);
    c.font = `700 40px ${POLICE}`;
    c.fillText("DÉPART :", 40, 350);
    c.font = `800 74px ${POLICE}`;
    c.fillText("23:59", 250, 358);
    c.font = `700 40px ${POLICE}`;
    c.fillText("DERNIER TRAIN · VOIE 1", 40, 450);
    c.fillStyle = "#8B7A55";
    c.font = `600 30px ${POLICE}`;
    c.fillText("N° 0 0 0 5 9", 40, 520);
    c.save();
    c.translate(880, 300);
    c.rotate(-Math.PI / 2);
    c.fillStyle = "#2A2118";
    c.font = `700 40px ${POLICE}`;
    c.textAlign = "center";
    c.fillText("COUPON · NE PAS PERDRE", 0, 0);
    c.restore();
  });

/** Verso : écriture à la main. */
export const texBilletDos = () =>
  texture("gare-billet-dos", 1024, 560, (c) => {
    papier(c, 1024, 560, "#DCCB9E", 46, "rgba(140,100,45,0.2)");
    c.strokeStyle = "#B7A173";
    c.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      c.beginPath();
      c.moveTo(40, 120 + i * 90);
      c.lineTo(984, 120 + i * 90);
      c.stroke();
    }
    c.fillStyle = "#1B2A4A";
    c.font = `italic 78px "Segoe Script", "Brush Script MT", "Comic Sans MS", cursive`;
    c.textAlign = "center";
    c.save();
    c.translate(512, 215);
    c.rotate(-0.03);
    c.fillText("Ne laisse pas maman", 0, 0);
    c.fillText("partir seule.", 0, 120);
    c.restore();
  });

/** Papier jauni (le billet se transforme). */
export const texPapierJauni = () =>
  texture("gare-papier", 1024, 560, (c) => {
    papier(c, 1024, 560, "#CDB27A", 80, "rgba(110,70,25,0.30)");
    c.fillStyle = "rgba(60,30,10,0.12)";
    c.fillRect(0, 0, 1024, 14);
    c.fillRect(0, 546, 1024, 14);
  });

/** Carte postale : verso, une seule phrase manuscrite. */
export const texCarte = () =>
  texture("gare-carte", 1024, 680, (c) => {
    papier(c, 1024, 680, "#E8DDBC", 30, "rgba(150,110,50,0.15)");
    c.strokeStyle = "#8B7A55";
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(540, 40);
    c.lineTo(540, 640);
    c.stroke();
    c.strokeRect(830, 50, 150, 190);
    c.fillStyle = "#B5533C";
    c.fillRect(846, 66, 118, 158);
    c.fillStyle = "#E8DDBC";
    c.font = `700 30px ${POLICE}`;
    c.textAlign = "center";
    c.fillText("TIMBRE", 905, 150);
    c.strokeStyle = "#9C8C68";
    c.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      c.beginPath();
      c.moveTo(580, 380 + i * 60);
      c.lineTo(980, 380 + i * 60);
      c.stroke();
    }
    c.fillStyle = "#1B2A4A";
    c.font = `italic 64px "Segoe Script", "Brush Script MT", "Comic Sans MS", cursive`;
    c.textAlign = "center";
    c.fillText("Je suis encore", 285, 250);
    c.fillText("en route.", 285, 340);
  });
void CURSIVE;
