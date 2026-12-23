/** Textes et dessins : la grande enseigne « NUAGES À LOUER », l'étiquette « SENSIBLE », « ENVOLÉ », le journal, l'arc-en-ciel, la robe du soleil dans l'air. */
import * as THREE from "three";
import { ecrire, rr, texture, type Ctx } from "../atelier/toile";

const nuage = (c: Ctx, x: number, y: number, r: number, fond: string, bord?: string): void => { const B = [[0, 0, 1], [-0.95, 0.22, 0.7], [0.98, 0.2, 0.72], [-0.45, -0.42, 0.7], [0.5, -0.4, 0.66], [0, 0.3, 0.9]]; if (bord) { c.fillStyle = bord; for (const [a, b, k] of B) { c.beginPath(); c.arc(x + a * r, y + b * r, k * r * 0.62 + r * 0.1, 0, 7); c.fill(); } } c.fillStyle = fond; for (const [a, b, k] of B) { c.beginPath(); c.arc(x + a * r, y + b * r, k * r * 0.62, 0, 7); c.fill(); } };
/** Grande enseigne, deux lignes énormes. Rapport 2,3 / 1,16. */
export const texEnseigne = (): THREE.CanvasTexture => texture("nl-enseigne", 1024, 516, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 516); g.addColorStop(0, "#1C66C4"); g.addColorStop(1, "#1A4E9E"); c.fillStyle = g; c.fillRect(0, 0, 1024, 516);
  nuage(c, 96, 432, 58, "rgba(255,255,255,0.20)"); nuage(c, 936, 84, 62, "rgba(255,255,255,0.20)");
  c.strokeStyle = "#FFE7A8"; c.lineWidth = 14; rr(c, 22, 22, 980, 472, 40); c.stroke();
  ecrire(c, "NUAGES", 512, 158, 880, 236, "#FFFFFF", ["#0F2F66", 22]); ecrire(c, "À LOUER", 512, 366, 860, 208, "#FFD93A", ["#0F2F66", 22]);
});
/** L'étiquette du collier. Rapport 0,82 / 0,262. */
export const texEtiquette = (): THREE.CanvasTexture => texture("nl-etiquette", 1024, 328, (c) => {
  c.fillStyle = "#FFF3D2"; c.fillRect(0, 0, 1024, 328); c.strokeStyle = "#D8232E"; c.lineWidth = 16; rr(c, 20, 20, 984, 288, 46); c.stroke();
  ecrire(c, "SENSIBLE", 512, 172, 900, 220, "#C4141F");
});
export const texEnvole = (): THREE.CanvasTexture => texture("nl-envole", 512, 200, (c) => { c.fillStyle = "#FFF8E4"; c.fillRect(0, 0, 512, 200); c.strokeStyle = "#7A4A2A"; c.lineWidth = 10; rr(c, 10, 10, 492, 180, 24); c.stroke(); ecrire(c, "ENVOLÉ", 256, 106, 440, 130, "#4A2A1A"); });
/** Journal : colonnes grises, une photo de nuage (aucun texte lisible : ce n'est pas une enseigne). */
export const texJournal = (): THREE.CanvasTexture => texture("nl-journal", 512, 360, (c) => {
  c.fillStyle = "#F4EFE2"; c.fillRect(0, 0, 512, 360); c.fillStyle = "#3A3A44"; c.fillRect(24, 22, 464, 34); c.fillStyle = "#8FB6DE"; c.fillRect(268, 78, 216, 130); nuage(c, 376, 150, 44, "#FFFFFF");
  c.fillStyle = "#8A8A92"; for (let k = 0; k < 4; k++) for (let i = 0; i < 20; i++) { if (k > 1 && i < 10) continue; c.fillRect(24 + k * 122, 78 + i * 13.6, 104 - ((i * 37 + k * 11) % 28), 5); }
  c.fillStyle = "rgba(60,50,40,0.16)"; c.fillRect(252, 0, 8, 360);
});
export const texArc = (): THREE.CanvasTexture => texture("nl-arc", 1024, 512, (c) => {
  c.clearRect(0, 0, 1024, 512); const C = ["255,70,70", "255,150,50", "255,230,70", "90,220,110", "80,170,255", "150,110,255"];
  C.forEach((k, i) => { c.strokeStyle = `rgba(${k},0.9)`; c.lineWidth = 25; c.beginPath(); c.arc(512, 520, 480 - i * 21, Math.PI, 2 * Math.PI); c.stroke(); });
  c.globalCompositeOperation = "destination-in"; const g = c.createLinearGradient(0, 512, 0, 120); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(0.6, "rgba(0,0,0,1)"); c.fillStyle = g; c.fillRect(0, 0, 1024, 512); c.globalCompositeOperation = "source-over";
});
