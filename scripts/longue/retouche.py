"""Retouche d'une vidéo longue déjà rendue : ne refait que les plans dont la caméra a changé (cadrages/<id>.json), puis recolle le tout.
  python3 scripts/longue/retouche.py plages <id> <dossier>            -> <dossier>/plages.txt (« début,fin,fichier », tranches de 300 images au plus)
  python3 scripts/longue/retouche.py temoin <id> <dossier> <ancienne video muette>   -> arrêt si le premier morceau refait est identique à l'ancienne vidéo
  python3 scripts/longue/retouche.py recoller <id> <dossier> <ancienne video muette> -> histoires/sorties/<id>/video-muette.mp4 (image par image, x264 crf 12)
Un cadrage serré d'origine gardé en fin de plan (« gros ») n'a pas changé : ses images viennent de l'ancienne vidéo. Coupes aux changements de plan : aucun raccord visible."""
import json, os, subprocess, sys

W, H = 1920, 1080


def plages(ident):
    c = json.load(open(f"video/histoire/blocs/cadrages/{ident}.json"))
    m = json.load(open(f"histoires/sorties/{ident}/cadrage.json"))
    out = []
    for l in m["lignes"]:
        g = c.get(l["plan"])
        if l["plan"].endswith("+") or not g or (g["k"] == 1 and not any(g[x] for x in "rchlt")):
            continue  # pas de réglage, ou cadre d'origine gardé à la main : l'ancienne image est la bonne
        a, b = max(0, round(l["debut"] * 30) - 1), round(l["fin"] * 30) + 1
        if out and a - out[-1][1] < 45:
            out[-1][1] = b
        else:
            out.append([a, b])
    morceaux = []
    for a, b in out:
        n = max(1, -(-(b - a + 1) // 300))
        pas = -(-(b - a + 1) // n)
        morceaux += [(x, min(b, x + pas - 1)) for x in range(a, b + 1, pas)]
    return morceaux


def compte(f):
    r = subprocess.run(["ffprobe", "-v", "error", "-count_packets", "-select_streams", "v", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", f], capture_output=True, text=True)
    return int(r.stdout.strip().strip(",") or 0)


def lire(f):
    return subprocess.Popen(["ffmpeg", "-v", "error", "-i", f, "-f", "rawvideo", "-pix_fmt", "yuv420p", "-"], stdout=subprocess.PIPE, bufsize=W * H * 3)


ident, dos = sys.argv[2], sys.argv[3]
os.makedirs(dos, exist_ok=True)
if sys.argv[1] == "plages":
    total = compte(sys.argv[4]) if len(sys.argv) > 4 else 10**9
    L = [(a, min(b, total - 1)) for a, b in plages(ident)]
    json.dump(L, open(f"{dos}/plages.json", "w"))
    open(f"{dos}/plages.txt", "w").write("".join(f"{a},{b},{dos}/p-{a:06d}.mp4\n" for a, b in L if not (os.path.exists(f"{dos}/p-{a:06d}.mp4") and compte(f"{dos}/p-{a:06d}.mp4") == b - a + 1)))
    print(len(L), "morceaux,", sum(b - a + 1 for a, b in L), "images,", len(open(f"{dos}/plages.txt").readlines()), "à rendre")
elif sys.argv[1] == "temoin":
    # un seul morceau rendu : il DOIT différer de l'ancienne vidéo, sinon le recadrage n'arrive pas jusqu'au rendu (deux heures perdues le 23 décembre)
    import numpy as np
    ancien, L = sys.argv[4], json.load(open(f"{dos}/plages.json"))
    a, b = min((p for p in L if os.path.exists(f"{dos}/p-{p[0]:06d}.mp4")), key=lambda p: p[1] - p[0])
    m = (b - a) // 2
    im = lambda f, n: np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{n / 30:.4f}", "-i", f, "-frames:v", "1", "-vf", "scale=320:180", "-f", "rawvideo", "-pix_fmt", "gray", "-"], capture_output=True).stdout, dtype=np.uint8).astype(int)
    e = abs(im(f"{dos}/p-{a:06d}.mp4", m) - im(ancien, a + m)).mean()
    print(f"témoin : morceau {a}, écart moyen {e:.1f} avec l'ancienne vidéo")
    sys.exit(0 if e >= 4 else "ÉCHEC : l'image refaite est la même que l'ancienne, le recadrage n'est pas appliqué")
else:
    ancien, L = sys.argv[4], json.load(open(f"{dos}/plages.json"))
    total = compte(ancien)
    for a, b in L:
        n = compte(f"{dos}/p-{a:06d}.mp4")
        assert n == b - a + 1, f"morceau {a} : {n} images au lieu de {b - a + 1}"
    sortie = f"histoires/sorties/{ident}/video-muette.mp4"
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "yuv420p", "-s", f"{W}x{H}", "-r", "30", "-color_range", "tv", "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "12", "-pix_fmt", "yuv420p", sortie + ".part.mp4"], stdin=subprocess.PIPE)
    T = W * H * 3 // 2
    src, neuf, k, n = lire(ancien), None, 0, 0
    for i in range(total):
        x = src.stdout.read(T)
        assert len(x) == T, f"image {i} illisible"
        if k < len(L) and i == L[k][0]:
            neuf = lire(f"{dos}/p-{L[k][0]:06d}.mp4")
        if neuf:
            x = neuf.stdout.read(T)
            assert len(x) == T, f"morceau {L[k]} trop court à l'image {i}"
            n += 1
            if i == L[k][1]:
                neuf.wait(); neuf = None; k += 1
        enc.stdin.write(x)
    enc.stdin.close(); assert enc.wait() == 0
    os.replace(sortie + ".part.mp4", sortie)
    print(f"{total} images, dont {n} refaites -> {sortie} ({compte(sortie)} images)")
