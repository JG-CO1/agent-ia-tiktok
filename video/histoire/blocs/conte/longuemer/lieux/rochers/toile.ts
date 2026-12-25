/** Lieu « rochers » : textures dessinées (caméras de rendu sans réseau : tout est peint ici). */
import type { CanvasTexture } from "three";
import { alea } from "../../../fleurs/poses";
import { texture } from "../../toile";

/** Ce qu'on voit par la porte, le matin d'après : un ciel gris perle, une mer plate comme une assiette, un bout de sable. */
export const texMatin = (): CanvasTexture => texture("lm-roch-matin", 768, 512, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, "#AEB9C2"); g.addColorStop(0.42, "#D6DBDD"); g.addColorStop(0.5, "#E4E6E4"); g.addColorStop(0.502, "#8FA8B4"); g.addColorStop(0.72, "#A9BFC6"); g.addColorStop(0.8, "#D8CBAA"); g.addColorStop(1, "#CDBD98"); c.fillStyle = g; c.fillRect(0, 0, 768, 512);
  for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(255,255,255,${0.05 + 0.08 * alea(i)})`; c.beginPath(); c.ellipse(768 * alea(i * 3), 40 + 170 * alea(i * 5), 80 + 120 * alea(i * 7), 8 + 14 * alea(i * 9), 0, 0, 7); c.fill(); }
  for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(240,248,250,${0.1 + 0.16 * alea(i * 2)})`; c.fillRect(768 * alea(i * 11), 262 + 100 * alea(i * 13) ** 1.6, 40 + 90 * alea(i * 17), 1.5); }
});
/** Le profil doré d'un visage éclairé par la lampe : lueur ronde et chaude. */
export const texLueurJoue = (): CanvasTexture => texture("lm-roch-joue", 128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,200,80,0.95)"); g.addColorStop(0.5, "rgba(255,180,60,0.4)"); g.addColorStop(1, "rgba(255,170,40,0)"); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
