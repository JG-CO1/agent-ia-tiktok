"""Contrôle de l'ouverture (correction de Gabriel du 23 décembre 2026) : python3 scripts/lots/ouverture.py <mp4> <id> [planche.jpg]
Images à 0,0 / 0,5 / 1,0 / 2,0 s, écart entre elles hors bandeau du haut et hors sous-titres, coupes dans les 4 premières secondes, son dès 0,0 s.
Seuils calibrés sur les six Shorts des lots 35 et 36 (voir SEUIL) : trop semblables à 0,0 et 0,5 s = ouverture à refaire."""
import json, subprocess, sys
import numpy as np

W, H, T = 216, 384, (0.0, 0.5, 1.0, 2.0)
# part de l'image qui a nettement changé entre 0,0 et 0,5 s : les quatre ouvertures jugées trop posées mesuraient 21 à 52 %, les deux autres 58 et 68 %
SEUIL = {"part": 0.55, "coupes": 2}


def images(mp4, n=122):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", mp4, "-frames:v", str(n), "-vf", f"scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "gray", "-"], capture_output=True).stdout
    return np.frombuffer(r, np.uint8).reshape(-1, H, W).astype(np.int16)


def mesurer(mp4, ident, planche=None):
    F = images(mp4)
    m = np.ones((H, W), bool); m[: int(H * 0.24)] = False; m[int(H * 0.62): int(H * 0.77)] = False  # bandeau, sous-titres
    ecart = lambda a, b: (round(float(np.abs(F[b] - F[a])[m].mean()), 1), round(float((np.abs(F[b] - F[a])[m] > 14).mean()), 3))
    pas = [float(np.abs(F[i + 1] - F[i])[m].mean()) for i in range(len(F) - 1)]
    from flashs import coupes
    C = [round(c, 2) for c in coupes(ident) if 0 < c <= 4]
    s = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", mp4, "-t", "1", "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], capture_output=True).stdout, np.int16).astype(float) / 32768
    db = lambda x: round(20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-6), 1)
    e, part = ecart(0, 15)
    fige = 0
    for p in pas[:14]:
        if p > 0.25: break
        fige += 1
    r = {"ecart_0_05": e, "part_0_05": part, "ecart_05_1": ecart(15, 30)[0], "ecart_1_2": ecart(30, 60)[0], "coupes_4s": C, "fige_debut_s": round(fige / 30, 2), "son_100ms_dB": db(s[:1600]), "son_500ms_dB": db(s[:8000])}
    r["alertes"] = ([f"ouverture trop posée : {round(100 * part)} % de l'image seulement a changé entre 0,0 et 0,5 s (55 % voulus)"] if part < SEUIL["part"] else []) + (["pose figée au début"] if r["fige_debut_s"] > 0.4 else []) \
        + ([f"{len(C)} coupe(s) dans les 4 premières secondes (2 à 3 voulues)"] if len(C) < SEUIL["coupes"] else []) + (["pas de son dans les 100 premières millisecondes"] if r["son_100ms_dB"] < -50 else [])
    if planche:
        sel = "+".join(f"eq(n,{round(t * 30)})" for t in T)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", mp4, "-vf", f"select='{sel}',scale=360:-2,tile=4x1:padding=4", "-frames:v", "1", "-fps_mode", "passthrough", planche])
    return r


def phrase(r):
    v = lambda x: str(x).replace(".", ",")
    return f"entre 0,0 et 0,5 s, {round(100 * r['part_0_05'])} % de l'image a changé (hors bandeau et sous-titres) ; coupes avant 4 s : {', '.join(v(c) + ' s' for c in r['coupes_4s']) or 'aucune'} ; son à 0,0 s : {v(r['son_100ms_dB'])} dB ; " + ("; ".join(r["alertes"]) or "aucune alerte")


if __name__ == "__main__":
    print(json.dumps(mesurer(sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else None), ensure_ascii=False))
