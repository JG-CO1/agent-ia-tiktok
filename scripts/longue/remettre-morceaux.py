#!/usr/bin/env python3
"""Comme remettre.py, mais dans les morceaux d'un chapitre (seg/tr/seg-CC-NNNNNN.mp4) : seuls les morceaux touchés sont réencodés, le chapitre est recollé.
À préférer quand le disque est presque plein ou quand video-muette.mp4 n'existe pas encore (elle sera assemblée par livrer.sh).
usage : remettre-morceaux.py <id> <dossier des plages AAAAAA-BBBBBB.mp4>. Les morceaux d'origine sont gardés à côté (.avant) ; tous les comptes d'images sont vérifiés."""
import glob, os, re, subprocess, sys
ID, DOS = sys.argv[1:3]; S = f"histoires/sorties/{ID}/seg"; W, H = 1920, 1080; T = W * H * 3 // 2
def lire(f): return subprocess.Popen(["ffmpeg", "-v", "error", "-i", f, "-f", "rawvideo", "-pix_fmt", "yuvj420p", "-"], stdout=subprocess.PIPE, bufsize=T * 2)
def compte(f): return int(subprocess.run(["ffprobe", "-v", "error", "-count_packets", "-select_streams", "v", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", f], capture_output=True, text=True).stdout.strip().strip(","))
P = sorted((*map(int, re.findall(r"\d{6}", os.path.basename(f))), f) for f in glob.glob(f"{DOS}/??????-??????.mp4")); assert P, "aucune plage"
for a, b, f in P: assert compte(f) == b - a + 1, (f, compte(f))
chapitres, total = set(), 0
for m in sorted(glob.glob(f"{S}/tr/seg-??-??????.mp4")):
    a0, av = int(m[-10:-4]), m + ".avant"; n = compte(av if os.path.exists(av) else m); la = [(a, b, f) for a, b, f in P if a < a0 + n and b >= a0]
    if not la: continue
    if not os.path.exists(av): os.rename(m, av)
    ec = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "yuvj420p", "-s", f"{W}x{H}", "-r", "30", "-color_range", "pc", "-colorspace", "bt470bg", "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "12",
        "-profile:v", "high", "-pix_fmt", "yuvj420p", "-color_range", "pc", "-colorspace", "bt470bg", "-video_track_timescale", "90000", m + ".tmp.mp4"], stdin=subprocess.PIPE, bufsize=T * 2)
    src = lire(av); k = 0; ouverte = None
    for i in range(n):
        x = src.stdout.read(T); assert len(x) == T, (m, i); g = a0 + i
        q = next(((a, b, f) for a, b, f in la if a <= g <= b), None)
        if q:
            if not ouverte or ouverte[0] != q:
                ouverte = (q, lire(q[2]))
                for _ in range(g - q[0]): ouverte[1].stdout.read(T)  # la plage a commencé dans le morceau d'avant
            x = ouverte[1].stdout.read(T); assert len(x) == T, (q, g); k += 1
        ec.stdin.write(x)
    ec.stdin.close(); assert ec.wait() == 0; assert compte(m + ".tmp.mp4") == n; os.rename(m + ".tmp.mp4", m)
    print(f"{os.path.basename(m)} : {k} images remplacées sur {n}", flush=True); chapitres.add(os.path.basename(m)[4:6]); total += k
assert total == sum(b - a + 1 for a, b, _ in P), (total, "des images de plage n'ont pas trouvé leur morceau")
for c in sorted(chapitres):
    l = sorted(glob.glob(f"{S}/tr/seg-{c}-??????.mp4")); n = sum(map(compte, l)); assert n == compte(f"{S}/seg-{c}.mp4"), (c, n)
    open(f"{S}/tr/liste-{c}.txt", "w").write("".join(f"file '{os.path.abspath(f)}'\n" for f in l))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{S}/tr/liste-{c}.txt", "-c", "copy", f"{S}/seg-{c}-neuf.mp4"], check=True)
    assert compte(f"{S}/seg-{c}-neuf.mp4") == n; os.replace(f"{S}/seg-{c}-neuf.mp4", f"{S}/seg-{c}.mp4"); print(f"chapitre {c} recollé : {n} images")
