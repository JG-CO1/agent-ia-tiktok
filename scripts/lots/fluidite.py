"""Fluidité mesurée sur le MP4 livré (ordres du 23 décembre 2026) : python3 scripts/lots/fluidite.py <mp4> <id> [--longue]
1) cadence : écart entre deux images toujours égal à 1/30 s ; 2) plus long passage presque immobile (bande des sous-titres exclue) ;
3) mouvement dans les 10 images avant et après chaque coupe ; 4) sauts au milieu d'un plan (une image très différente de sa voisine, puis retour au calme).
Les courbes d'accélération ne se mesurent pas sur le MP4 : elles sont imposées dans le code des mondes."""
import json, subprocess, sys
import numpy as np
from flashs import coupes

L, H = 108, 192


def ecarts(f, longue=False):
    """Écart moyen (0 à 255) entre images voisines, hors bande des sous-titres."""
    w, h, garde = (192, 108, 84) if longue else (L, H, 120)
    b = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-vf", f"scale={w}:{h}:flags=area,crop={w}:{garde}:0:0,format=gray", "-f", "rawvideo", "-"], capture_output=True).stdout
    x = np.frombuffer(b, np.uint8).reshape(-1, garde, w).astype(np.int16)
    return np.array([0.0] + [float(np.abs(x[i] - x[i - 1]).mean()) for i in range(1, len(x))])


def mesurer(f, id_, longue=False):
    pts = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "packet=pts_time", "-of", "csv=p=0", f], capture_output=True, text=True).stdout
    t = np.sort(np.array([float(q.strip(",")) for q in pts.split() if q.strip(",") not in ("", "N/A")]))
    pas = np.diff(t)
    d, cs = ecarts(f, longue), [round(c * 30) for c in coupes(id_)]
    pres = {k + j for k in cs for j in range(-7, 8)}  # une coupe voisine fausserait la comparaison
    # passages presque immobiles : l'image bouge de moins de 0,06 niveau en moyenne
    calme, meilleur, ou = 0, 0, 0
    for i in range(1, len(d)):
        calme = calme + 1 if d[i] < 0.06 else 0
        if calme > meilleur: meilleur, ou = calme, i
    morts = [round(k / 30, 2) for k in cs if 12 < k < len(d) - 12 and max(d[k - 11:k - 1].max(), d[k + 2:k + 12].max()) < 0.12]
    sauts = []
    for i in range(6, len(d) - 6):
        v = np.r_[d[i - 5:i - 1], d[i + 2:i + 6]]
        # une seule image très différente, calme avant ET après : saut. Un effet rapide (éclat, secousse, passage devant l'objectif) garde des voisines agitées.
        if i not in pres and d[i] > 6 and d[i] > 3 * (v.max() + 0.4): sauts.append(round(i / 30, 2))
    return {"images": len(d), "pas_ms": [round(float(pas.min()) * 1000, 2), round(float(pas.max()) * 1000, 2)], "immobile_s": round(meilleur / 30, 2), "immobile_fin": round(ou / 30, 2),
            "coupes": len(cs), "coupes_sans_mouvement": morts, "sauts": sauts}


def phrase(m):
    v = lambda n: str(n).replace(".", ",")
    c = "cadence constante de 30 i/s" if m["pas_ms"][1] - m["pas_ms"][0] < 1.5 else f"CADENCE IRRÉGULIÈRE ({v(m['pas_ms'][0])} à {v(m['pas_ms'][1])} ms)"
    i = f"plus long passage presque immobile : {v(m['immobile_s'])} s" + (f" (jusqu'à {v(m['immobile_fin'])} s)" if m["immobile_s"] >= 0.5 else "")
    k = "du mouvement autour de toutes les coupes" if not m["coupes_sans_mouvement"] else "coupes sans mouvement : " + ", ".join(f"{v(q)} s" for q in m["coupes_sans_mouvement"])
    s = "aucun saut au milieu d'un plan" if not m["sauts"] else "changements brusques à revoir : " + ", ".join(f"{v(q)} s" for q in m["sauts"][:12])
    return f"{c} ; {i} ; {k} ; {s}"


if __name__ == "__main__":
    m = mesurer(sys.argv[1], sys.argv[2], "--longue" in sys.argv)
    print(json.dumps(m, ensure_ascii=False)); print(phrase(m))
