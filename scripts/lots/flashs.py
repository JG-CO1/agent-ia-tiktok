"""Images-flash aux coupes (une image du mauvais décor collée à une coupe) : python3 scripts/lots/flashs.py <mp4> <id> [--planche f.jpg] [--reparer]
Pour chaque coupe du découpage, compare la dernière image du plan à la précédente et la première à la suivante. --reparer remplace chaque
image fautive par sa voisine du même plan (33 ms, invisible) et réécrit le MP4 ; le son est copié tel quel."""
import math, os, re, subprocess, sys
import numpy as np

W, H = 108, 192

def lire(f):
    b = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-vf", f"scale={W}:{H}:flags=area,crop={W}:128:0:0", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
    return np.frombuffer(b, np.uint8).reshape(-1, 128, W, 3).astype(np.int16)

def coupes(id_):
    s = subprocess.run(["npx", "tsx", "scripts/histoire.ts", "plans", id_], capture_output=True, text=True).stdout
    return [float(x) for x in re.findall(r"^\S+\s+([\d.]+) s\s+[\d.]+ s", s, re.M)][1:]

def flashs(x, cs):
    d = lambda i, j: float((np.abs(x[i] - x[j]).max(axis=2) > 24).mean())
    r = []
    for t in cs:
        # la vraie coupe : le plus gros saut à ±2 images de l'instant prévu (arrondi du découpage) dont le plan suivant est stable
        c = math.ceil(round(t * 30, 2)); 
        c = max((c - 1, c, c + 1), key=lambda i: d(i, i - 1) - 2 * d(min(i + 1, len(x) - 1), i) + (0.05 if i == c else 0)) if c + 2 < len(x) else c
        avant = d(c - 1, c - 2), max(d(c - 2, c - 3), d(c - 3, c - 4))
        apres = d(c, c + 1), max(d(c + 1, c + 2), d(c + 2, c + 3))
        if avant[0] > 0.05 and avant[0] > 2.2 * avant[1] + 0.03 and d(c - 1, c) > 0.12: r.append((c - 1, c - 2, round(avant[0], 2), round(avant[1], 2)))
        if apres[0] > 0.05 and apres[0] > 2.2 * apres[1] + 0.03 and d(c, c - 1) > 0.12: r.append((c, c + 1, round(apres[0], 2), round(apres[1], 2)))
    return r

if __name__ == "__main__":
    f, id_ = sys.argv[1:3]
    r = flashs(lire(f), coupes(id_))
    for q in r: print(f"image {q[0]} ({q[0] / 30:.2f} s) : écart {q[2]} contre {q[3]} dans le plan")
    if "--planche" in sys.argv and r:
        im = sorted({k for q in r for k in range(q[0] - 2, q[0] + 3)})
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f, "-vf", "select='" + "+".join(f"eq(n,{k})" for k in im) + f"',scale=190:-2,tile=10x{math.ceil(len(im) / 10)}:padding=2", "-frames:v", "1", "-fps_mode", "passthrough", sys.argv[sys.argv.index("--planche") + 1]], check=True)
    if "--reparer" in sys.argv and r:
        # recopie image par image (yuv brut) : l'image fautive prend le contenu de sa voisine
        rem = {q[0]: q[1] for q in r}
        l, h = (int(v) for v in subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=width,height", "-of", "csv=p=0", f], capture_output=True, text=True).stdout.strip().strip(",").split(",")[:2])
        nb, t = l * h * 3 // 2, f + ".rep.mp4"
        src = subprocess.Popen(["ffmpeg", "-v", "error", "-i", f, "-map", "0:v", "-fps_mode", "passthrough", "-f", "rawvideo", "-pix_fmt", "yuvj420p", "-"], stdout=subprocess.PIPE)
        dst = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "yuvj420p", "-s", f"{l}x{h}", "-r", "30", "-i", "-", "-i", f, "-map", "0:v", "-map", "1:a", "-c:a", "copy",
                                "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-pix_fmt", "yuvj420p", "-color_range", "pc", "-colorspace", "bt470bg", "-video_track_timescale", "90000", "-movflags", "+faststart", t], stdin=subprocess.PIPE)
        prec, k, attente = None, 0, 0
        while len(im := src.stdout.read(nb)) == nb:
            if rem.get(k) == k + 1: attente += 1  # première image fautive : écrite avec le contenu de la suivante
            else:
                if rem.get(k) == k - 1: im = prec
                for _ in range(attente + 1): dst.stdin.write(im)
                attente, prec = 0, im
            k += 1
        dst.stdin.close()
        if src.wait() or dst.wait(): sys.exit("réparation impossible : fichier d'origine conservé")
        reste = flashs(lire(t), coupes(id_))
        print("réparées :", sorted(rem), "| restantes :", [q[0] for q in reste], "|", round(os.path.getsize(t) / 1e6, 1), "Mo")
        os.replace(t, f)
