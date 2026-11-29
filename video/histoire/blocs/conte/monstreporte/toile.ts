/**
 * « Le monstre à la porte » — textures dessinées au canevas (police Inter, aucune image externe) : numéro peint des maisons,
 * papier peint fané / neuf à fleurs, cadran de l'horloge arrêtée à minuit, photos de famille de la visiteuse, silhouettes de
 * voisins aux fenêtres, fond d'extérieur vu par la porte ouverte, masque du trou de serrure.
 */
import * as THREE from "three";

const POLICE = `"Inter", "Inter Display", Arial, sans-serif`;
const memo = new Map<string, THREE.CanvasTexture>();

function fabrique(cv: HTMLCanvasElement): THREE.CanvasTexture {
  const tx = new THREE.CanvasTexture(cv);
  tx.colorSpace = THREE.SRGBColorSpace;
  tx.anisotropy = 8;
  tx.needsUpdate = true;
  return tx;
}
function texture(cle: string, w: number, h: number, dessin: (c: CanvasRenderingContext2D) => void, repeter?: [number, number]): THREE.CanvasTexture {
  const k = repeter ? `${cle}|${repeter[0]}|${repeter[1]}` : cle;
  let t = memo.get(k);
  if (!t) {
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    dessin(cv.getContext("2d")!);
    t = fabrique(cv);
    if (repeter) {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(repeter[0], repeter[1]);
    }
    memo.set(k, t);
  }
  return t;
}
function rr(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, couleur: string) {
  const q = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + q, y);
  c.arcTo(x + w, y, x + w, y + h, q);
  c.arcTo(x + w, y + h, x, y + h, q);
  c.arcTo(x, y + h, x, y, q);
  c.arcTo(x, y, x + w, y, q);
  c.closePath();
  c.fillStyle = couleur;
  c.fill();
}

/** Plaque de numéro : le « 7 » peint de la couleur de la maison (même chiffre partout, couleur différente). */
export function texNumero(couleur: string): THREE.CanvasTexture {
  return texture(`numero-${couleur}`, 256, 256, (c) => {
    c.fillStyle = "#171D21";
    c.fillRect(0, 0, 256, 256);
    c.strokeStyle = "rgba(255,255,255,0.1)";
    c.lineWidth = 6;
    c.strokeRect(8, 8, 240, 240);
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `900 232px ${POLICE}`;
    c.fillStyle = "rgba(0,0,0,0.6)";
    c.fillText("7", 132, 140);
    c.fillStyle = couleur;
    c.fillText("7", 128, 136);
  });
}

/** Papier peint à fleurs. `neuf` : jaune chaud, fleurs rouges vives ; sinon vert-gris fané, taches d'humidité. Motif sur un carré de 256. */
export function texPapier(neuf: boolean, rx: number, ry: number): THREE.CanvasTexture {
  return texture(neuf ? "papier-neuf" : "papier-fane", 256, 256, (c) => {
    const fond = neuf ? "#E3C482" : "#8A8C74";
    const raie = neuf ? "#D9B56E" : "#7C7E68";
    const fleur = neuf ? "#C8453F" : "#A58A82";
    const coeur = neuf ? "#F6D55C" : "#B9A58A";
    const feuille = neuf ? "#4F8A4A" : "#6A7B62";
    c.fillStyle = fond;
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = raie;
    for (let x = 0; x < 256; x += 64) c.fillRect(x, 0, 14, 256);
    const motif = (cx: number, cy: number) => {
      c.fillStyle = feuille;
      for (const [dx, dy] of [[-30, 18], [30, 18], [0, 38], [-18, -30], [18, -30]] as Array<[number, number]>) {
        c.save();
        c.translate(cx + dx, cy + dy);
        c.rotate(dx * 0.02);
        c.beginPath();
        c.ellipse(0, 0, 11, 20, 0, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }
      c.fillStyle = fleur;
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3;
        c.beginPath();
        c.arc(cx + Math.cos(a) * 17, cy + Math.sin(a) * 17, 13, 0, Math.PI * 2);
        c.fill();
      }
      c.fillStyle = coeur;
      c.beginPath();
      c.arc(cx, cy, 10, 0, Math.PI * 2);
      c.fill();
    };
    motif(64, 64);
    motif(192, 192);
    motif(192, 0);
    motif(192, 256);
    motif(64, 256 + 0);
    motif(64, 0);
    motif(0, 192);
    motif(256, 192);
    if (!neuf) {
      // taches d'humidité et plis : le papier est fané
      for (let k = 0; k < 8; k++) {
        const g = c.createRadialGradient(30 + k * 31, 40 + ((k * 73) % 200), 2, 30 + k * 31, 40 + ((k * 73) % 200), 46);
        g.addColorStop(0, "rgba(40,34,20,0.20)");
        g.addColorStop(1, "rgba(40,34,20,0)");
        c.fillStyle = g;
        c.fillRect(0, 0, 256, 256);
      }
    }
  }, [rx, ry]);
}

/** Cadran de l'horloge comtoise (ivoire, chiffres romains simplifiés). Les aiguilles sont des blocs dans Decor. */
export function texCadran(): THREE.CanvasTexture {
  return texture("cadran", 256, 256, (c) => {
    c.fillStyle = "#2A1E14";
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = "#EDE0BE";
    c.beginPath();
    c.arc(128, 128, 116, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#3A2A1C";
    c.lineWidth = 8;
    c.stroke();
    c.fillStyle = "#2A1E14";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `800 46px ${POLICE}`;
    for (const [n, a] of [["12", 0], ["3", 90], ["6", 180], ["9", 270]] as Array<[string, number]>) {
      const r = (a * Math.PI) / 180;
      c.fillText(n, 128 + Math.sin(r) * 80, 128 - Math.cos(r) * 80);
    }
    for (let k = 0; k < 12; k++) {
      if (k % 3 === 0) continue;
      const r = (k * Math.PI) / 6;
      c.fillRect(128 + Math.sin(r) * 92 - 4, 128 - Math.cos(r) * 92 - 4, 8, 8);
    }
  });
}

/** Photo de famille encadrée (sépia) : variantes 0 = mariage, 1 = couple et fillette, 2 = la maison et sa famille. Personnages en blocs. */
export function texPhotoFamille(v: number): THREE.CanvasTexture {
  return texture(`photo-famille-${v}`, 384, 480, (c) => {
    rr(c, 0, 0, 384, 480, 6, "#5B3E26");
    rr(c, 22, 22, 340, 436, 4, "#F0E4C6");
    const g = c.createLinearGradient(0, 22, 0, 458);
    g.addColorStop(0, "#E9D6AE");
    g.addColorStop(1, "#C9AC7A");
    c.fillStyle = g;
    c.fillRect(34, 34, 316, 412);
    const bonhomme = (x: number, y: number, s: number, haut: string, cheveux: string, jupe = false) => {
      rr(c, x - 24 * s, y + 52 * s, 48 * s, 70 * s, 6, haut);
      if (jupe) rr(c, x - 30 * s, y + 118 * s, 60 * s, 52 * s, 6, haut);
      else rr(c, x - 22 * s, y + 118 * s, 44 * s, 62 * s, 5, "#3A2E26");
      rr(c, x - 20 * s, y, 40 * s, 44 * s, 6, "#E6BE96");
      rr(c, x - 22 * s, y - 6 * s, 44 * s, 16 * s, 4, cheveux);
      c.fillStyle = "#1B1612";
      c.fillRect(x - 11 * s, y + 20 * s, 6 * s, 9 * s);
      c.fillRect(x + 5 * s, y + 20 * s, 6 * s, 9 * s);
      c.fillRect(x - 6 * s, y + 34 * s, 12 * s, 3 * s);
    };
    if (v === 0) {
      bonhomme(142, 150, 1.3, "#2B2B30", "#2E2018");
      bonhomme(236, 150, 1.3, "#F6F0E0", "#4A2E1E", true);
    } else if (v === 1) {
      bonhomme(120, 130, 1.15, "#34495E", "#2E2018");
      bonhomme(214, 130, 1.15, "#8C5A3C", "#4A2E1E", true);
      bonhomme(160, 250, 0.75, "#C8453F", "#6B4A2F", true);
    } else {
      rr(c, 52, 250, 280, 150, 4, "#B7A27C");
      rr(c, 52, 210, 280, 52, 4, "#7C4A3C");
      rr(c, 170, 300, 40, 100, 3, "#4F3A2A");
      bonhomme(96, 150, 0.9, "#34495E", "#2E2018");
      bonhomme(160, 150, 0.9, "#8C5A3C", "#4A2E1E", true);
      bonhomme(222, 175, 0.66, "#C8453F", "#6B4A2F", true);
      bonhomme(270, 190, 0.55, "#4F7A5A", "#2E2018");
    }
    c.fillStyle = "rgba(60,40,20,0.14)";
    c.fillRect(34, 34, 316, 412);
  });
}

/** Silhouette de voisin dans une fenêtre éclairée : tête et épaules en aplat noir. */
export function texVoisin(): THREE.CanvasTexture {
  return texture("voisin", 128, 128, (c) => {
    c.fillStyle = "#0A0C10";
    rr(c, 40, 22, 48, 54, 8, "#0A0C10");
    rr(c, 14, 80, 100, 60, 16, "#0A0C10");
  });
}

/** Le décor vu par la porte ouverte : rue bleu-vert dans la brume, lune, façades identiques, lumières de porche orange qui s'éteignent. */
export function texDehors(): THREE.CanvasTexture {
  return texture("dehors", 512, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, "#0A1A24");
    g.addColorStop(0.55, "#2F5560");
    g.addColorStop(0.82, "#79A5A0");
    g.addColorStop(1, "#1C2E32");
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 512);
    c.fillStyle = "#EAF6F2";
    c.beginPath();
    c.arc(380, 80, 36, 0, Math.PI * 2);
    c.fill();
    const mh = c.createRadialGradient(380, 80, 30, 380, 80, 150);
    mh.addColorStop(0, "rgba(220,245,240,0.4)");
    mh.addColorStop(1, "rgba(220,245,240,0)");
    c.fillStyle = mh;
    c.fillRect(200, 0, 300, 240);
    // façades identiques en enfilade
    c.fillStyle = "#13222A";
    for (let k = 0; k < 7; k++) {
      const x = 14 + k * 70;
      const h = 150 - k * 4;
      c.fillRect(x, 330 - h * 0.5, 54, h * 0.5 + 60);
      c.beginPath();
      c.moveTo(x - 6, 330 - h * 0.5);
      c.lineTo(x + 27, 262 - h * 0.5);
      c.lineTo(x + 60, 330 - h * 0.5);
      c.fill();
      c.fillStyle = "#FFA640";
      c.fillRect(x + 22, 350, 9, 12);
      c.fillStyle = "#13222A";
    }
    const br = c.createLinearGradient(0, 330, 0, 512);
    br.addColorStop(0, "rgba(160,200,196,0)");
    br.addColorStop(0.5, "rgba(160,200,196,0.55)");
    br.addColorStop(1, "rgba(20,36,40,0.9)");
    c.fillStyle = br;
    c.fillRect(0, 330, 512, 182);
  });
}

/**
 * Masque du trou de serrure (écran vertical 9:16, rapport 0,5625) : noir partout sauf un trou de serrure (disque + fente) au centre,
 * bord adouci. On le pose devant la caméra.
 */
export function texSerrure(): THREE.CanvasTexture {
  return texture("serrure", 512, 910, (c) => {
    c.fillStyle = "#000";
    c.fillRect(0, 0, 512, 910);
    c.save();
    c.globalCompositeOperation = "destination-out";
    c.filter = "blur(6px)";
    c.fillStyle = "#000";
    c.beginPath();
    c.arc(256, 410, 196, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.moveTo(190, 580);
    c.lineTo(322, 580);
    c.lineTo(352, 800);
    c.lineTo(160, 800);
    c.closePath();
    c.fill();
    c.restore();
    // liseré de laiton usé autour du trou
    c.strokeStyle = "rgba(176,138,58,0.55)";
    c.lineWidth = 6;
    c.filter = "blur(2px)";
    c.beginPath();
    c.arc(256, 410, 204, 0, Math.PI * 2);
    c.stroke();
  });
}

/** Ombre démesurée de la visiteuse projetée sur une façade : long manteau, grand chapeau à large bord, bras ballants (aplat sombre, bords adoucis). */
export function texOmbre(): THREE.CanvasTexture {
  return texture("ombre-geante", 256, 512, (c) => {
    c.clearRect(0, 0, 256, 512);
    c.filter = "blur(3px)";
    c.fillStyle = "rgba(2,6,8,0.9)";
    // grand chapeau (bord large + calotte), tête, manteau évasé, bras
    c.fillRect(48, 52, 160, 16);
    c.fillRect(86, 18, 84, 40);
    c.fillRect(104, 68, 48, 38);
    c.beginPath();
    c.moveTo(78, 108);
    c.lineTo(178, 108);
    c.lineTo(214, 500);
    c.lineTo(42, 500);
    c.closePath();
    c.fill();
    c.fillRect(54, 118, 22, 190);
    c.fillRect(180, 118, 22, 190);
  });
}

/** Ombre du chapeau sur le visage : noire sur le front et les yeux, qui s'éclaircit vers la bouche et le menton (la bouche reste devinée). */
export function texVoile(): THREE.CanvasTexture {
  return texture("voile-chapeau", 16, 64, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 64);
    g.addColorStop(0, "rgba(6,8,14,0.96)");
    g.addColorStop(0.58, "rgba(6,8,14,0.92)");
    g.addColorStop(0.74, "rgba(2,3,8,0.55)");
    g.addColorStop(1, "rgba(2,3,8,0.18)");
    c.fillStyle = g;
    c.fillRect(0, 0, 16, 64);
  });
}
