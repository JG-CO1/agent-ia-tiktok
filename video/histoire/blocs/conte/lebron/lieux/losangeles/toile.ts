/**
 * Lieu « losangeles » — textes dessinés au canevas (police Inter Display / Inter, gros, contrastés). Seuls textes : dates, lieux et libellés
 * factuels autorisés par la régie (« 2018 — LOS ANGELES », « 2020 — CHAMPION », « 3 ÉQUIPES », « 7 FÉVRIER 2023 », « 2023 — HISTOIRE »,
 * « 2 MARS 2024 ») et les deux marques chiffrées « 38 387 » et « 40 000 ». Aucun nom, aucun logo.
 */
import type * as THREE from "three";
import { POLICE, texture } from "./outils";

type Morceau = { t: string; c: string };
/** Carton incrusté (2048 × 512) : bandeau sombre aux bords fondus, filet doré, texte multicolore centré. */
export function texCarton(cle: string, morceaux: Morceau[], taille = 190): THREE.CanvasTexture {
  return texture(`la-carton-${cle}`, 2048, 512, (c) => {
    c.clearRect(0, 0, 2048, 512);
    const g = c.createLinearGradient(0, 0, 2048, 0);
    g.addColorStop(0, "rgba(10,6,24,0)");
    g.addColorStop(0.18, "rgba(10,6,24,0.62)");
    g.addColorStop(0.82, "rgba(10,6,24,0.62)");
    g.addColorStop(1, "rgba(10,6,24,0)");
    c.fillStyle = g;
    c.fillRect(0, 96, 2048, 320);
    const gl = c.createLinearGradient(0, 0, 2048, 0);
    gl.addColorStop(0, "rgba(242,193,78,0)");
    gl.addColorStop(0.3, "rgba(242,193,78,0.95)");
    gl.addColorStop(0.7, "rgba(242,193,78,0.95)");
    gl.addColorStop(1, "rgba(242,193,78,0)");
    c.fillStyle = gl;
    c.fillRect(0, 404, 2048, 8);
    c.fillRect(0, 100, 2048, 4);
    c.font = `900 ${taille}px ${POLICE}`;
    c.textBaseline = "middle";
    c.lineJoin = "round";
    // la ligne doit tenir dans le bandeau (marge de 200 px de chaque côté) : sinon la police est réduite
    let larg = morceaux.reduce((s, m) => s + c.measureText(m.t).width, 0);
    if (larg > 1640) {
      c.font = `900 ${Math.floor((taille * 1640) / larg)}px ${POLICE}`;
      larg = morceaux.reduce((s, m) => s + c.measureText(m.t).width, 0);
    }
    let x = 1024 - larg / 2;
    for (const m of morceaux) {
      c.lineWidth = 14;
      c.strokeStyle = "rgba(0,0,0,0.75)";
      c.strokeText(m.t, x, 262);
      c.fillStyle = m.c;
      c.fillText(m.t, x, 262);
      x += c.measureText(m.t).width;
    }
  });
}
const OR = "#F7CD5A";
const BLANC = "#FFFFFF";
export const CARTONS = {
  la2018: () => texCarton("2018", [{ t: "2018", c: OR }, { t: " — LOS ANGELES", c: BLANC }]),
  la2020: () => texCarton("2020", [{ t: "2020", c: OR }, { t: " — CHAMPION", c: BLANC }]),
  equipes: () => texCarton("equipes", [{ t: "3", c: OR }, { t: " ÉQUIPES", c: BLANC }], 210),
  fev2023: () => texCarton("fev2023", [{ t: "7 FÉVRIER ", c: BLANC }, { t: "2023", c: OR }]),
  histoire: () => texCarton("histoire", [{ t: "2023", c: OR }, { t: " — HISTOIRE", c: BLANC }]),
  mars2024: () => texCarton("mars2024", [{ t: "2 MARS ", c: BLANC }, { t: "2024", c: OR }]),
};
/** Marque chiffrée posée dans le vide du record (1024 × 256, fond transparent, halo). */
export function texMarque(t: string, couleur: string): THREE.CanvasTexture {
  return texture(`la-marque-${t}-${couleur}`, 1024, 256, (c) => {
    c.clearRect(0, 0, 1024, 256);
    c.font = `900 190px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.shadowColor = couleur;
    c.shadowBlur = 36;
    c.fillStyle = couleur;
    c.fillText(t, 512, 134);
    c.shadowBlur = 0;
    c.lineWidth = 8;
    c.strokeStyle = "rgba(0,0,0,0.55)";
    c.strokeText(t, 512, 134);
    c.fillText(t, 512, 134);
  });
}
