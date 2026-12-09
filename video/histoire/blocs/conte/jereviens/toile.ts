/**
 * « Je reviens » (humour) — textures dessinées au canevas (aucune image externe) : ciel de plein jour, panneau municipal, enseignes de la ville (BOULANGERIE, STATION, ATELIER, MAIRIE…),
 * chiffres du décompte, chronomètre, clé de 12, cadenas « 5 s », texte d'alarme, mur de graduations, tableau des recherchés, portrait du maire, drapeau de la ville, cadran de la salle,
 * onomatopées (BONK, PIIIN, FIIIT…), étoiles, vitre, image mentale du suspect et VISAGES très expressifs (yeux, sourcils, bouche qui parle, sueur, moustache, lunettes…).
 * Couleurs de la ville (inventées) : turquoise #1ABC9C, or #F4C20D, violet #8E44AD.
 */
import * as THREE from "three";

export const POLICE = `"Inter Display", "Inter", Arial, sans-serif`;
const memo = new Map<string, THREE.CanvasTexture>();
export function texture(cle: string, w: number, h: number, dessin: (c: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  let t = memo.get(cle);
  if (!t) {
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    dessin(cv.getContext("2d")!);
    t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    t.needsUpdate = true;
    memo.set(cle, t);
  }
  return t;
}
function rr(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const q = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + q, y);
  c.arcTo(x + w, y, x + w, y + h, q);
  c.arcTo(x + w, y + h, x, y + h, q);
  c.arcTo(x, y + h, x, y, q);
  c.arcTo(x, y, x + w, y, q);
  c.closePath();
}
const remplir = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  rr(c, x, y, w, h, r);
  c.fill();
};
const al = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const TURQ = "#1ABC9C";
export const OR = "#F4C20D";
export const VIOLET = "#8E44AD";

// ------------------------------------------------------------------ Ciel de plein jour (dégradé vertical, horizon à 20 % depuis le bas du cylindre)
export function texCiel(): THREE.CanvasTexture {
  return texture("ciel-jour", 4, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, "#2E86DE");
    g.addColorStop(0.28, "#4FA3F0");
    g.addColorStop(0.55, "#8CC8F8");
    g.addColorStop(0.72, "#C4E6FF");
    g.addColorStop(0.8, "#E6F5FF");
    g.addColorStop(1, "#E6F5FF");
    c.fillStyle = g;
    c.fillRect(0, 0, 4, 512);
  });
}

// ------------------------------------------------------------------ Enseignes
export function texEnseigne(texte: string, fond: string, encre: string, o: { w?: number; h?: number; taille?: number; bord?: string; sous?: string } = {}): THREE.CanvasTexture {
  const w = o.w ?? 1024;
  const h = o.h ?? 256;
  const bord = o.bord ?? "#FFFFFF";
  return texture(`ens|${texte}|${fond}|${encre}|${w}|${h}|${o.taille ?? 0}|${bord}|${o.sous ?? ""}`, w, h, (c) => {
    c.fillStyle = bord;
    c.fillRect(0, 0, w, h);
    c.fillStyle = fond;
    remplir(c, 14, 14, w - 28, h - 28, 30);
    c.fillStyle = encre;
    let taille = o.taille ?? Math.floor(h * 0.56);
    c.font = `900 ${taille}px ${POLICE}`;
    while (c.measureText(texte).width > w - 90 && taille > 20) {
      taille -= 6;
      c.font = `900 ${taille}px ${POLICE}`;
    }
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(texte, w / 2, h / 2 + taille * 0.04 - (o.sous ? h * 0.06 : 0));
    if (o.sous) {
      c.font = `800 ${Math.floor(h * 0.14)}px ${POLICE}`;
      c.fillText(o.sous, w / 2, h * 0.82);
    }
  });
}
/** Panneau municipal de la place. */
export function texReglement(): THREE.CanvasTexture {
  return texture("reglement", 960, 540, (c) => {
    c.fillStyle = "#FFFFFF";
    c.fillRect(0, 0, 960, 540);
    c.fillStyle = "#1F5FBF";
    remplir(c, 16, 16, 928, 508, 30);
    c.fillStyle = "#FFFDF2";
    remplir(c, 36, 36, 888, 468, 22);
    c.fillStyle = "#1F5FBF";
    remplir(c, 36, 36, 888, 112, 22);
    c.fillRect(36, 110, 888, 38);
    c.fillStyle = "#FFFFFF";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `900 66px ${POLICE}`;
    c.fillText("RÈGLEMENT MUNICIPAL", 480, 94);
    c.fillStyle = "#D12B2B";
    c.font = `900 150px ${POLICE}`;
    c.fillText("JE REVIENS", 480, 236);
    c.fillStyle = "#16213E";
    c.font = `900 70px ${POLICE}`;
    c.fillText("= 5 SECONDES MAX", 480, 352);
    c.fillStyle = "#D12B2B";
    c.fillRect(150, 410, 660, 8);
    c.fillStyle = "#16213E";
    c.font = `800 44px ${POLICE}`;
    c.fillText("AU-DELÀ : AMENDE", 480, 458);
  });
}
/** Drapeau de la ville (couleurs inventées) : trois bandes et un cube blanc. */
export function texDrapeau(): THREE.CanvasTexture {
  return texture("drapeau", 384, 256, (c) => {
    c.fillStyle = TURQ;
    c.fillRect(0, 0, 128, 256);
    c.fillStyle = OR;
    c.fillRect(128, 0, 128, 256);
    c.fillStyle = VIOLET;
    c.fillRect(256, 0, 128, 256);
    c.fillStyle = "#FFFFFF";
    c.fillRect(150, 78, 84, 84);
    c.fillStyle = "#E4E4EE";
    c.fillRect(150 + 84, 78, 14, 84);
    c.fillRect(150, 78 + 84, 98, 12);
    c.fillStyle = "#16213E";
    c.fillRect(176, 104, 32, 32);
  });
}
/** Cadran de la salle de réunion : grand, lisible, fond blanc, chiffres noirs ; les aiguilles sont des pièces 3D. */
export function texCadran(): THREE.CanvasTexture {
  return texture("cadran-salle", 512, 512, (c) => {
    c.fillStyle = "#F6B40E";
    c.beginPath();
    c.arc(256, 256, 256, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#FFFFFF";
    c.beginPath();
    c.arc(256, 256, 226, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#16213E";
    c.translate(256, 256);
    for (let i = 0; i < 60; i++) {
      c.save();
      c.rotate((i * Math.PI) / 30);
      if (i % 5 === 0) c.fillRect(-9, -216, 18, 46);
      else c.fillRect(-3, -216, 6, 18);
      c.restore();
    }
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.font = `900 78px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    for (const [n, x, y] of [[12, 256, 112], [3, 400, 256], [6, 256, 400], [9, 112, 256]] as Array<[number, number, number]>) c.fillText(String(n), x, y + 4);
  });
}
/** Portrait du maire : cadre doré, fond turquoise, tête carrée, haut-de-forme, nœud papillon, écharpe tricolore. */
export function texPortrait(): THREE.CanvasTexture {
  return texture("portrait-maire", 384, 480, (c) => {
    c.fillStyle = "#C9A227";
    c.fillRect(0, 0, 384, 480);
    c.fillStyle = "#E8C65A";
    c.fillRect(10, 10, 364, 460);
    c.fillStyle = TURQ;
    c.fillRect(26, 26, 332, 428);
    c.fillStyle = "#12172C";
    c.fillRect(70, 360, 244, 94);
    c.fillStyle = "#F4F0E4";
    c.fillRect(168, 360, 48, 60);
    for (let i = 0; i < 3; i++) {
      c.fillStyle = [TURQ, OR, VIOLET][i];
      c.save();
      c.translate(130 + i * 18, 360);
      c.rotate(0.6);
      c.fillRect(0, 0, 18, 140);
      c.restore();
    }
    c.fillStyle = "#D6302B";
    c.fillRect(150, 356, 34, 22);
    c.fillRect(200, 356, 34, 22);
    c.fillStyle = "#B01E1E";
    c.fillRect(184, 352, 16, 30);
    c.fillStyle = "#EDBE95";
    c.fillRect(112, 190, 160, 170);
    c.fillStyle = "#12172C";
    c.fillRect(130, 80, 124, 108);
    c.fillRect(96, 176, 192, 20);
    c.fillStyle = OR;
    c.fillRect(130, 160, 124, 16);
    c.fillStyle = "#17171C";
    c.fillRect(146, 252, 26, 36);
    c.fillRect(214, 252, 26, 36);
    c.fillStyle = "#FFFFFF";
    c.fillRect(150, 256, 8, 10);
    c.fillRect(218, 256, 8, 10);
    c.fillStyle = "#17171C";
    c.fillRect(160, 322, 66, 10);
    c.fillStyle = "#CFCFCF";
    c.fillRect(120, 288, 36, 10);
    c.fillRect(230, 288, 36, 10);
  });
}
/** Mur de graduations (toise de commissariat) : repères 150 à 200, lignes régulières. */
export function texGraduations(): THREE.CanvasTexture {
  return texture("graduations", 384, 512, (c) => {
    c.fillStyle = "#F4F4F0";
    c.fillRect(0, 0, 384, 512);
    c.fillStyle = "#16213E";
    c.fillRect(0, 0, 384, 14);
    c.fillRect(0, 498, 384, 14);
    c.font = `900 34px ${POLICE}`;
    c.textBaseline = "middle";
    for (let i = 0; i <= 25; i++) {
      const y = 40 + i * 18.4;
      const ent = i % 5 === 0;
      c.fillStyle = "#16213E";
      c.fillRect(40, y - (ent ? 3 : 1.5), ent ? 140 : 80, ent ? 6 : 3);
      c.fillRect(384 - 40 - (ent ? 140 : 80), y - (ent ? 3 : 1.5), ent ? 140 : 80, ent ? 6 : 3);
      if (ent) {
        c.textAlign = "center";
        c.fillStyle = "#D12B2B";
        c.fillText(String(200 - i * 2), 192, y);
      }
    }
  });
}
/** Tableau des recherchés : liège, quatre affiches avec des visages en blocs. */
export function texRecherches(): THREE.CanvasTexture {
  return texture("recherches", 640, 512, (c) => {
    c.fillStyle = "#6B4A2B";
    c.fillRect(0, 0, 640, 512);
    c.fillStyle = "#C79A5E";
    c.fillRect(16, 16, 608, 480);
    const peaux = ["#EDBE95", "#D9A57B", "#F2CFA8", "#C58B63"];
    const cheveux = ["#3A2A1C", "#B5462C", "#1B1B1B", "#D8C46A"];
    const haut = ["#D6302B", "#2D5DB8", "#3FA34D", "#8E44AD"];
    for (let i = 0; i < 4; i++) {
      const x = 36 + (i % 2) * 300;
      const y = 34 + Math.floor(i / 2) * 232;
      c.save();
      c.translate(x + 140, y + 100);
      c.rotate((al(i * 3) - 0.5) * 0.12);
      c.translate(-140, -100);
      c.fillStyle = "#FFF9E6";
      c.fillRect(0, 0, 280, 210);
      c.fillStyle = "#D12B2B";
      c.fillRect(0, 0, 280, 40);
      c.fillStyle = "#FFFFFF";
      c.font = `900 30px ${POLICE}`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText("RECHERCHÉ", 140, 22);
      c.fillStyle = haut[i];
      c.fillRect(100, 164, 80, 46);
      c.fillStyle = peaux[i];
      c.fillRect(100, 74, 80, 80);
      c.fillStyle = cheveux[i];
      c.fillRect(96, 62, 88, 22);
      c.fillStyle = "#17171C";
      c.fillRect(114, 104, 12, 18);
      c.fillRect(154, 104, 12, 18);
      c.fillRect(124, 136, 32, 6);
      if (i === 1) c.fillRect(110, 124, 60, 8);
      c.fillStyle = "#6B4A2B";
      c.fillRect(4, 0, 0, 0);
      c.fillStyle = "#D12B2B";
      c.beginPath();
      c.arc(140, -3, 7, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }
  });
}
/** Fenêtre à stores (commissariat) : ciel bleu, rayons de soleil, lames de store. */
export function texFenetre(): THREE.CanvasTexture {
  return texture("fenetre-store", 256, 320, (c) => {
    c.fillStyle = "#FFFFFF";
    c.fillRect(0, 0, 256, 320);
    const g = c.createLinearGradient(0, 0, 0, 320);
    g.addColorStop(0, "#5CB4F2");
    g.addColorStop(1, "#CFEBFF");
    c.fillStyle = g;
    c.fillRect(14, 14, 228, 292);
    c.fillStyle = "#FFFFFF";
    c.fillRect(124, 14, 8, 292);
    c.fillStyle = "#F4E2B0";
    for (let i = 0; i < 9; i++) c.fillRect(14, 14 + i * 14, 228, 9);
    c.fillStyle = "#E0C98A";
    for (let i = 0; i < 9; i++) c.fillRect(14, 14 + i * 14 + 9, 228, 3);
  });
}
/** Vitre : léger voile bleuté et deux reflets obliques (alpha). */
export function texVitre(): THREE.CanvasTexture {
  return texture("vitre", 128, 256, (c) => {
    c.fillStyle = "rgba(190,230,255,0.22)";
    c.fillRect(0, 0, 128, 256);
    c.fillStyle = "rgba(255,255,255,0.5)";
    for (const [x, w] of [[18, 16], [48, 34]] as Array<[number, number]>) {
      c.beginPath();
      c.moveTo(x + 70, 0);
      c.lineTo(x + 70 + w, 0);
      c.lineTo(x + w - 10, 256);
      c.lineTo(x - 10, 256);
      c.closePath();
      c.fill();
    }
  });
}

// ------------------------------------------------------------------ Décompte et accessoires
/** Gros chiffre à contour (décompte flottant). */
export function texChiffre(n: string, couleur = "#FFD23F"): THREE.CanvasTexture {
  return texture(`chiffre|${n}|${couleur}`, 256, 256, (c) => {
    c.font = `900 220px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.lineJoin = "round";
    c.lineWidth = 44;
    c.strokeStyle = "#16213E";
    c.strokeText(n, 128, 138);
    c.lineWidth = 16;
    c.strokeStyle = "#FFFFFF";
    c.strokeText(n, 128, 138);
    c.fillStyle = couleur;
    c.fillText(n, 128, 138);
  });
}
/** Face du chronomètre géant : cadran blanc, un chiffre rouge. */
export function texChrono(n: string): THREE.CanvasTexture {
  return texture(`chrono|${n}`, 256, 256, (c) => {
    c.fillStyle = "#16213E";
    c.beginPath();
    c.arc(128, 128, 126, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#F4F4F0";
    c.beginPath();
    c.arc(128, 128, 108, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#16213E";
    for (let i = 0; i < 12; i++) {
      c.save();
      c.translate(128, 128);
      c.rotate((i * Math.PI) / 6);
      c.fillRect(-4, -104, 8, 16);
      c.restore();
    }
    c.fillStyle = "#D12B2B";
    c.font = `900 150px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(n, 128, 138);
  });
}
/** Manche de la clé géante : métal, gravure « 12 ». */
export function texCle12(): THREE.CanvasTexture {
  return texture("cle12", 1024, 128, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0, "#EDEFF4");
    g.addColorStop(0.5, "#B6BDC9");
    g.addColorStop(1, "#8A93A3");
    c.fillStyle = g;
    c.fillRect(0, 0, 1024, 128);
    c.fillStyle = "#6D7686";
    c.fillRect(0, 0, 1024, 8);
    c.fillRect(0, 120, 1024, 8);
    c.fillStyle = "#5A6272";
    c.font = `900 96px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("12", 512, 68);
    c.fillStyle = "#F4F6FA";
    c.fillText("12", 509, 65);
  });
}
/** Cadenas géant : « 5 s » gravé sur le corps. */
export function texCadenas(): THREE.CanvasTexture {
  return texture("cadenas", 256, 256, (c) => {
    c.fillStyle = "#E3A917";
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = "#F7D45A";
    c.fillRect(10, 10, 236, 236);
    c.fillStyle = "#7A5200";
    c.font = `900 138px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("5 s", 128, 134);
  });
}
/** Alarme : lettres rouges à fort contour blanc. */
export function texAlarme(inverse = false): THREE.CanvasTexture {
  return texture(`alarme|${inverse ? 1 : 0}`, 768, 192, (c) => {
    c.font = `900 150px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.lineJoin = "round";
    c.lineWidth = 34;
    c.strokeStyle = inverse ? "#FFFFFF" : "#16213E";
    c.strokeText("ALARME", 384, 100);
    c.fillStyle = inverse ? "#2D6BFF" : "#FF2A2A";
    c.fillText("ALARME", 384, 100);
  });
}
/** Onomatopée dans une explosion de bande dessinée (BONK !, PIIIN !, FIIIT !…). */
export function texOnoma(texte: string, fond = "#FFD23F", encre = "#D12B2B"): { tex: THREE.CanvasTexture; ratio: number } {
  const H = 256;
  const mesure = document.createElement("canvas").getContext("2d")!;
  mesure.font = `900 120px ${POLICE}`;
  const W = Math.max(256, Math.ceil(mesure.measureText(texte).width + 150));
  const tex = texture(`onoma|${texte}|${fond}|${encre}`, W, H, (c) => {
    const cx = W / 2;
    const cy = H / 2;
    c.beginPath();
    const n = 18;
    for (let i = 0; i < n * 2; i++) {
      const a = (i / (n * 2)) * Math.PI * 2;
      const r = i % 2 ? 0.74 : 1;
      c.lineTo(cx + Math.cos(a) * (W / 2 - 8) * r * (0.9 + 0.1 * al(i)), cy + Math.sin(a) * (H / 2 - 8) * r * (0.9 + 0.1 * al(i + 9)));
    }
    c.closePath();
    c.fillStyle = "#16213E";
    c.lineJoin = "round";
    c.lineWidth = 16;
    c.strokeStyle = "#16213E";
    c.stroke();
    c.fillStyle = fond;
    c.fill();
    c.font = `900 120px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.lineWidth = 24;
    c.strokeStyle = "#16213E";
    c.strokeText(texte, cx, cy + 6);
    c.fillStyle = "#FFFFFF";
    c.fillText(texte, cx, cy + 6);
    void encre;
  });
  return { tex, ratio: W / H };
}
/** Étoile à cinq branches (étourdissement). */
export function texEtoile(): THREE.CanvasTexture {
  return texture("etoile", 128, 128, (c) => {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 ? 26 : 60;
      c.lineTo(64 + Math.cos(a) * r, 66 + Math.sin(a) * r);
    }
    c.closePath();
    c.lineJoin = "round";
    c.lineWidth = 10;
    c.strokeStyle = "#B8860B";
    c.stroke();
    c.fillStyle = "#FFE14A";
    c.fill();
  });
}
/** Goutte de sueur. */
export function texGoutte(): THREE.CanvasTexture {
  return texture("goutte", 64, 96, (c) => {
    c.beginPath();
    c.moveTo(32, 6);
    c.bezierCurveTo(56, 40, 56, 80, 32, 90);
    c.bezierCurveTo(8, 80, 8, 40, 32, 6);
    c.closePath();
    c.fillStyle = "#7FD0FF";
    c.fill();
    c.lineWidth = 5;
    c.strokeStyle = "#2E86C8";
    c.stroke();
    c.fillStyle = "rgba(255,255,255,0.8)";
    c.fillRect(22, 40, 8, 22);
  });
}
/** Nuage de poussière (disque flou beige). */
export function texPouf(): THREE.CanvasTexture {
  return texture("pouf", 128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 4, 64, 64, 62);
    g.addColorStop(0, "rgba(255,250,235,0.95)");
    g.addColorStop(0.6, "rgba(245,235,215,0.7)");
    g.addColorStop(1, "rgba(245,235,215,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
}
/** Trait de vitesse (fine traînée blanche). */
export function texTrait(): THREE.CanvasTexture {
  return texture("trait-vitesse", 256, 32, (c) => {
    const g = c.createLinearGradient(0, 0, 256, 0);
    g.addColorStop(0, "rgba(255,255,255,0)");
    g.addColorStop(0.7, "rgba(255,255,255,0.9)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 10, 256, 12);
  });
}
/** Image mentale du suspect : sa femme devant le supermarché, sac de surgelés, flocons. */
export function texPensee(): THREE.CanvasTexture {
  return texture("pensee-supermarche", 512, 384, (c) => {
    c.fillStyle = "#16213E";
    remplir(c, 0, 0, 512, 384, 40);
    c.fillStyle = "#CFEFFF";
    remplir(c, 12, 12, 488, 360, 32);
    c.fillStyle = "#E4F6FF";
    c.fillRect(12, 250, 488, 122);
    // supermarché cubique
    c.fillStyle = "#FF8A3D";
    c.fillRect(250, 100, 230, 170);
    c.fillStyle = "#FFFFFF";
    c.fillRect(250, 100, 230, 46);
    c.fillStyle = "#16213E";
    c.font = `900 40px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("SUPERMARCHÉ", 365, 124);
    c.fillStyle = "#BFE6FF";
    c.fillRect(268, 170, 100, 100);
    c.fillStyle = "#7FB8E0";
    c.fillRect(380, 170, 84, 100);
    c.fillStyle = "#FFFFFF";
    c.fillRect(420, 180, 4, 80);
    // la femme (blocs) et son sac
    c.fillStyle = "#B5462C";
    c.fillRect(100, 150, 74, 20);
    c.fillStyle = "#EDBE95";
    c.fillRect(104, 164, 66, 64);
    c.fillStyle = "#17171C";
    c.fillRect(118, 188, 10, 14);
    c.fillRect(146, 188, 10, 14);
    c.fillRect(122, 212, 30, 6);
    c.fillStyle = "#E24C7B";
    c.fillRect(92, 230, 90, 84);
    c.fillStyle = "#3A3A52";
    c.fillRect(104, 314, 26, 40);
    c.fillRect(144, 314, 26, 40);
    c.fillStyle = "#EDBE95";
    c.fillRect(70, 244, 24, 22);
    // sac de surgelés
    c.fillStyle = "#8FD8FF";
    c.fillRect(180, 252, 62, 70);
    c.fillStyle = "#FFFFFF";
    c.fillRect(186, 258, 50, 14);
    c.fillStyle = "#2E86C8";
    c.font = `900 22px ${POLICE}`;
    c.fillText("FROID", 211, 292);
    c.fillStyle = "#FFFFFF";
    for (let i = 0; i < 26; i++) {
      c.fillRect(30 + al(i) * 450, 28 + al(i + 40) * 300, 7, 7);
    }
    // les points de suspension du temps
    c.fillStyle = "#16213E";
    c.font = `900 56px ${POLICE}`;
    c.fillText("…", 90, 112);
  });
}

// ------------------------------------------------------------------ Visages
export type Yeux = "normal" | "grand" | "rond" | "plisse" | "mifermes" | "ferme" | "furie" | "etourdi" | "lunettes" | "etoiles";
export type Sourcils = "aucun" | "plat" | "colere" | "inquiet" | "haut" | "triste" | "un_haut" | "froncesPlat";
export type Bouche = "ferme" | "droite" | "sourire" | "grand_sourire" | "triste" | "grimace" | "o" | "dents" | "bete" | "pince";
export type Extra = "rougeur" | "rouge" | "pale" | "veine" | "larme" | "joues";
export type Perso = "pol" | "hab" | "mec" | "sus" | "mai" | "bk" | "pas";
export type VisageSpec = {
  perso: Perso;
  peau: string;
  yeux: Yeux;
  /** regard : -1, 0 ou 1 (horizontal) puis vertical */
  regard?: [number, number];
  sourcils: Sourcils;
  bouche: Bouche;
  /** bouche qui parle : 0 fermée, 1 ouverte, 2 grande ouverte */
  ouv: number;
  extras?: Extra[];
  /** yeux clos (clignement) */
  clin?: boolean;
  /** un des sourcils tremble : décalage vertical (px) */
  tic?: number;
};

const sombre = (hex: string, k: number) => {
  const c = new THREE.Color(hex);
  c.multiplyScalar(k);
  return `#${c.getHexString()}`;
};
const meler = (a: string, b: string, k: number) => {
  const c = new THREE.Color(a);
  c.lerp(new THREE.Color(b), k);
  return `#${c.getHexString()}`;
};
const ENCRE = "#17171C";
function sourcil(c: CanvasRenderingContext2D, cx: number, cy: number, angle: number, w = 56, h = 14) {
  c.save();
  c.translate(cx, cy);
  c.rotate(angle);
  remplir(c, -w / 2, -h / 2, w, h, 6);
  c.restore();
}
function oeil(c: CanvasRenderingContext2D, x: number, y: number, o: { w: number; h: number; pup: number; dx: number; dy: number; blanc?: string; lid?: number }) {
  c.fillStyle = o.blanc ?? "#FFFFFF";
  remplir(c, x - o.w / 2, y - o.h / 2, o.w, o.h, Math.min(o.w, o.h) / 2.2);
  c.strokeStyle = ENCRE;
  c.lineWidth = 5;
  rr(c, x - o.w / 2, y - o.h / 2, o.w, o.h, Math.min(o.w, o.h) / 2.2);
  c.stroke();
  const pw = o.pup;
  const ph = o.pup * 1.25;
  const px = x + o.dx * (o.w / 2 - pw / 2 - 3);
  const py = y + o.dy * (o.h / 2 - ph / 2 - 3);
  c.fillStyle = ENCRE;
  remplir(c, px - pw / 2, py - ph / 2, pw, ph, pw / 2.4);
  c.fillStyle = "rgba(255,255,255,0.95)";
  c.fillRect(px - pw / 2 + 3, py - ph / 2 + 3, Math.max(4, pw * 0.28), Math.max(4, ph * 0.26));
}

/** Dessine un visage complet (256 × 256, fond de peau opaque). */
function dessinerVisage(c: CanvasRenderingContext2D, s: VisageSpec) {
  const peauBase = sombre(s.peau, 0.95);
  const extras = s.extras ?? [];
  let peau = peauBase;
  if (extras.includes("rouge")) peau = meler(peauBase, "#E8352B", 0.5);
  else if (extras.includes("rougeur")) peau = meler(peauBase, "#F06A5A", 0.22);
  else if (extras.includes("pale")) peau = meler(peauBase, "#F2F4D8", 0.42);
  c.fillStyle = peau;
  c.fillRect(0, 0, 256, 256);
  const X = [82, 174];
  const yO = 118;
  const [rx, ry] = s.regard ?? [0, 0];
  const dx = rx;
  const dy = ry;
  // ---- yeux
  const ye = s.clin ? "ferme" : s.yeux;
  if (ye === "lunettes") {
    c.fillStyle = "#0B0B10";
    remplir(c, 24, yO - 30, 92, 62, 14);
    remplir(c, 140, yO - 30, 92, 62, 14);
    c.fillRect(110, yO - 20, 36, 12);
    c.fillStyle = "rgba(255,255,255,0.35)";
    c.beginPath();
    c.moveTo(40, yO - 24);
    c.lineTo(62, yO - 24);
    c.lineTo(46, yO + 20);
    c.lineTo(34, yO + 20);
    c.closePath();
    c.fill();
    c.beginPath();
    c.moveTo(156, yO - 24);
    c.lineTo(178, yO - 24);
    c.lineTo(162, yO + 20);
    c.lineTo(150, yO + 20);
    c.closePath();
    c.fill();
  } else if (ye === "ferme") {
    c.strokeStyle = ENCRE;
    c.lineWidth = 11;
    c.lineCap = "round";
    for (const x of X) {
      c.beginPath();
      c.arc(x, yO - 4, 24, Math.PI * 0.12, Math.PI * 0.88);
      c.stroke();
    }
  } else if (ye === "etourdi") {
    c.strokeStyle = ENCRE;
    c.lineWidth = 12;
    c.lineCap = "round";
    for (const x of X) {
      c.beginPath();
      c.moveTo(x - 22, yO - 22);
      c.lineTo(x + 22, yO + 22);
      c.moveTo(x + 22, yO - 22);
      c.lineTo(x - 22, yO + 22);
      c.stroke();
    }
  } else if (ye === "etoiles") {
    for (const x of X) {
      c.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const r = i % 2 ? 14 : 34;
        c.lineTo(x + Math.cos(a) * r, yO + Math.sin(a) * r);
      }
      c.closePath();
      c.fillStyle = "#FFE14A";
      c.fill();
      c.lineWidth = 6;
      c.strokeStyle = ENCRE;
      c.stroke();
    }
  } else {
    const t: Record<string, { w: number; h: number; pup: number }> = {
      normal: { w: 46, h: 58, pup: 20 },
      grand: { w: 60, h: 78, pup: 14 },
      rond: { w: 56, h: 64, pup: 28 },
      plisse: { w: 52, h: 26, pup: 16 },
      mifermes: { w: 52, h: 34, pup: 22 },
      furie: { w: 52, h: 34, pup: 12 },
    };
    const p = t[ye] ?? t.normal;
    for (const x of X) {
      oeil(c, x, yO + (ye === "plisse" || ye === "mifermes" || ye === "furie" ? 8 : 0), { ...p, dx, dy, blanc: ye === "furie" ? "#FFE3DC" : "#FFFFFF" });
    }
    if (ye === "mifermes") {
      // paupières lourdes (ennui, dépit)
      c.fillStyle = peau;
      for (const x of X) c.fillRect(x - 32, yO - 16, 64, 17);
      c.strokeStyle = ENCRE;
      c.lineWidth = 8;
      c.lineCap = "round";
      for (const x of X) {
        c.beginPath();
        c.moveTo(x - 29, yO + 1);
        c.lineTo(x + 29, yO + 1);
        c.stroke();
      }
    }
  }
  // ---- sourcils
  const tic = s.tic ?? 0;
  c.fillStyle = s.perso === "mai" || s.perso === "bk" ? "#BDBDBD" : s.perso === "pol" ? "#2A1D12" : ENCRE;
  const ys = ye === "lunettes" ? 66 : ye === "grand" ? 62 : 76;
  switch (s.sourcils) {
    case "colere":
      sourcil(c, X[0] + 2, ys + 12, 0.5, 64, 17);
      sourcil(c, X[1] - 2, ys + 12, -0.5, 64, 17);
      break;
    case "inquiet":
      sourcil(c, X[0], ys, -0.4, 56, 14);
      sourcil(c, X[1], ys + tic, 0.4, 56, 14);
      break;
    case "triste":
      sourcil(c, X[0], ys + 6, -0.5, 56, 14);
      sourcil(c, X[1], ys + 6, 0.5, 56, 14);
      break;
    case "haut":
      sourcil(c, X[0], ys - 16, -0.12, 58, 14);
      sourcil(c, X[1], ys - 16, 0.12, 58, 14);
      break;
    case "un_haut":
      sourcil(c, X[0], ys - 20, -0.28, 58, 14);
      sourcil(c, X[1], ys + 8, 0.1, 58, 14);
      break;
    case "froncesPlat":
      sourcil(c, X[0], ys + 8, 0.14, 62, 16);
      sourcil(c, X[1], ys + 8, -0.14, 62, 16);
      break;
    case "plat":
      sourcil(c, X[0], ys, 0, 54, 13);
      sourcil(c, X[1], ys + tic, 0, 54, 13);
      break;
    default:
      break;
  }
  // ---- moustaches et signes de personnage (sous la bouche)
  const yb = 196;
  if (s.perso === "pol") {
    c.fillStyle = "#2A1D12";
    remplir(c, 56, 150, 144, 26, 12);
    remplir(c, 44, 160, 34, 22, 10);
    remplir(c, 178, 160, 34, 22, 10);
  } else if (s.perso === "bk") {
    c.fillStyle = "#EDEDED";
    remplir(c, 62, 152, 132, 26, 13);
    remplir(c, 50, 162, 30, 18, 9);
    remplir(c, 176, 162, 30, 18, 9);
  } else if (s.perso === "mai") {
    c.fillStyle = "#BDBDBD";
    remplir(c, 78, 156, 100, 14, 7);
  } else if (s.perso === "mec") {
    c.fillStyle = "rgba(40,40,48,0.55)";
    remplir(c, 22, 154, 52, 30, 12);
    remplir(c, 152, 36, 62, 20, 9);
    remplir(c, 112, 140, 20, 12, 6);
  }
  // ---- bouche
  c.fillStyle = ENCRE;
  c.strokeStyle = ENCRE;
  c.lineCap = "round";
  c.lineJoin = "round";
  const ouvre = s.ouv;
  if (ouvre > 0) {
    const grand = ouvre >= 2;
    const lar = s.bouche === "dents" ? (grand ? 108 : 84) : s.bouche === "o" ? (grand ? 52 : 40) : grand ? 76 : 56;
    const hau = s.bouche === "o" ? (grand ? 62 : 42) : s.bouche === "dents" ? (grand ? 64 : 44) : grand ? 56 : 28;
    c.fillStyle = "#3A0C12";
    remplir(c, 128 - lar / 2, yb - hau * 0.35, lar, hau, Math.min(lar, hau) / 2.2);
    c.strokeStyle = ENCRE;
    c.lineWidth = 8;
    rr(c, 128 - lar / 2, yb - hau * 0.35, lar, hau, Math.min(lar, hau) / 2.2);
    c.stroke();
    if (s.bouche === "dents" || (grand && s.bouche !== "o")) {
      c.fillStyle = "#FFFFFF";
      c.fillRect(128 - lar / 2 + 7, yb - hau * 0.35 + 4, lar - 14, Math.max(10, hau * 0.28));
    }
    if (grand) {
      c.fillStyle = "#E8566A";
      remplir(c, 128 - lar * 0.28, yb + hau * 0.28, lar * 0.56, hau * 0.3, 10);
    }
  } else {
    c.lineWidth = 11;
    switch (s.bouche) {
      case "sourire":
        c.beginPath();
        c.arc(128, yb - 30, 44, Math.PI * 0.2, Math.PI * 0.8);
        c.stroke();
        break;
      case "grand_sourire":
        c.fillStyle = "#3A0C12";
        c.beginPath();
        c.arc(128, yb - 36, 56, 0, Math.PI);
        c.closePath();
        c.fill();
        c.fillStyle = "#FFFFFF";
        c.fillRect(82, yb - 38, 92, 14);
        c.stroke();
        break;
      case "triste":
        c.beginPath();
        c.arc(128, yb + 34, 40, Math.PI * 1.22, Math.PI * 1.78);
        c.stroke();
        break;
      case "grimace":
        c.beginPath();
        c.moveTo(78, yb + 4);
        for (let i = 0; i < 7; i++) c.lineTo(78 + (i + 1) * 17, yb + (i % 2 ? 4 : -8));
        c.stroke();
        break;
      case "pince":
        c.lineWidth = 9;
        c.beginPath();
        c.moveTo(106, yb);
        c.lineTo(150, yb);
        c.stroke();
        break;
      case "bete":
        c.beginPath();
        c.arc(128, yb - 22, 38, Math.PI * 0.18, Math.PI * 0.82);
        c.stroke();
        c.fillStyle = "#FFFFFF";
        c.fillRect(112, yb + 8, 14, 12);
        c.strokeStyle = ENCRE;
        c.lineWidth = 3;
        c.strokeRect(112, yb + 8, 14, 12);
        break;
      case "o":
        c.fillStyle = "#3A0C12";
        remplir(c, 128 - 18, yb - 14, 36, 46, 16);
        break;
      case "dents":
        c.fillStyle = "#FFFFFF";
        remplir(c, 128 - 46, yb - 10, 92, 30, 8);
        c.strokeStyle = ENCRE;
        c.lineWidth = 6;
        rr(c, 128 - 46, yb - 10, 92, 30, 8);
        c.stroke();
        c.lineWidth = 4;
        for (let i = 1; i < 6; i++) {
          c.beginPath();
          c.moveTo(128 - 46 + i * 15.3, yb - 10);
          c.lineTo(128 - 46 + i * 15.3, yb + 20);
          c.stroke();
        }
        break;
      case "droite":
        c.lineWidth = 10;
        c.beginPath();
        c.moveTo(102, yb);
        c.lineTo(154, yb);
        c.stroke();
        break;
      default:
        c.lineWidth = 10;
        c.beginPath();
        c.moveTo(106, yb);
        c.lineTo(150, yb);
        c.stroke();
    }
  }
  // ---- extras
  if (extras.includes("veine")) {
    c.strokeStyle = "#C51A1A";
    c.lineWidth = 9;
    c.lineCap = "round";
    for (const [x, y] of [[212, 40], [212, 40]] as Array<[number, number]>) {
      c.beginPath();
      c.moveTo(x - 20, y - 4);
      c.quadraticCurveTo(x - 4, y + 4, x - 8, y + 22);
      c.moveTo(x + 4, y - 16);
      c.quadraticCurveTo(x - 2, y + 2, x + 18, y + 8);
      c.stroke();
    }
  }
  if (extras.includes("larme")) {
    c.fillStyle = "#7FD0FF";
    for (const x of X) remplir(c, x - 7, yO + 34, 14, 54, 7);
  }
  if (extras.includes("joues")) {
    c.fillStyle = "rgba(255,110,110,0.45)";
    c.beginPath();
    c.ellipse(46, 168, 24, 14, 0, 0, Math.PI * 2);
    c.ellipse(210, 168, 24, 14, 0, 0, Math.PI * 2);
    c.fill();
  }
}
export function texVisage(s: VisageSpec): THREE.CanvasTexture {
  const cle = `vis|${s.perso}|${s.peau}|${s.yeux}|${(s.regard ?? [0, 0]).join(",")}|${s.sourcils}|${s.bouche}|${s.ouv}|${(s.extras ?? []).join(",")}|${s.clin ? 1 : 0}|${s.tic ?? 0}`;
  return texture(cle, 256, 256, (c) => dessinerVisage(c, s));
}
