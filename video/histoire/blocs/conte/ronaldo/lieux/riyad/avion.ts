/**
 * Lieu « riyad » (vidéo Ronaldo, agent D) — avion de ligne GÉNÉRIQUE en blocs (copie adaptée de l'avion du lieu Messi « barcelone ») :
 * fuselage blanc, dérive SABLE/OR unie, aucune inscription, aucun logo, aucune compagnie reconnaissable. Repère local : nez vers +x, ailes selon z.
 */
import * as THREE from "three";
import { Batisseur } from "../../../../geo";

export function construireAvion(): THREE.BufferGeometry {
  const b = new Batisseur(false);
  const L = 30;
  b.boite([0, 0, 0], [L, 3.4, 3.4], "#F2F4F7");
  b.boite([L / 2 + 1.2, -0.2, 0], [2.6, 2.8, 2.9], "#F2F4F7");
  b.boite([L / 2 + 2.8, -0.5, 0], [1.2, 1.8, 2.0], "#E8ECF0");
  b.boite([L / 2 + 1.6, 0.75, 0], [1.4, 0.6, 2.4], "#1B2436");
  b.boite([-L / 2 - 1.8, 0.4, 0], [4, 2.4, 2.6], "#E8ECF0");
  b.boite([1, 0.6, 1.72], [L - 6, 0.45, 0.06], "#1B2436");
  b.boite([1, 0.6, -1.72], [L - 6, 0.45, 0.06], "#1B2436");
  b.boite([0, -1.0, 0], [L - 2, 0.6, 3.5], "#D2CCC2");
  for (const sz of [-1, 1]) {
    b.dans([0, -0.8, sz * 9], sz * 0.32, () => b.boite([0, 0, 0], [5.5, 0.5, 15], "#E4E8EE"));
    b.boite([-3.2, -0.8, sz * 16.2], [3, 0.45, 1.6], "#E4E8EE");
    b.cylindre([1.6, -2.6, sz * 6.5], 1.0, 1.6, "#B8C0CA", 10);
    b.boite([1.6, -1.8, sz * 6.5], [4.2, 1.9, 1.9], "#CFD6DE");
    b.boite([3.8, -1.8, sz * 6.5], [0.1, 1.5, 1.5], "#2A2F38");
    b.dans([-L / 2 - 2, 1.0, sz * 3.4], sz * 0.35, () => b.boite([0, 0, 0], [3.2, 0.35, 6], "#E4E8EE"));
  }
  // dérive unie sable et or
  b.dans([-L / 2 - 1.5, 4.2, 0], 0, () => {
    b.boite([0, 0, 0], [4.5, 6, 0.4], "#C9A15A", [0, 0, -0.45]);
    b.boite([0.9, -1.6, 0], [3.2, 1.0, 0.44], "#E8C46A", [0, 0, -0.45]);
  });
  return b.construire();
}
