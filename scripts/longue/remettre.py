#!/usr/bin/env python3
"""Remet les images retouchées (<dossier>/AAAAAA-BBBBBB.mp4) à leur place dans histoires/sorties/<id>/video-muette.mp4, image par image, sans toucher aux autres.
usage : remettre.py <id> <dossier>. L'ancienne version est gardée à côté : video-muette-avant.mp4. Le nombre d'images est vérifié."""
import glob, os, re, subprocess, sys
ID, DOS = sys.argv[1:3]; D = f"histoires/sorties/{ID}"; SRC, AV, NEUF = f"{D}/video-muette.mp4", f"{D}/video-muette-avant.mp4", f"{D}/video-muette-neuve.mp4"
if not os.path.exists(AV): os.rename(SRC, AV)
W, H, T = 1920, 1080, 1920 * 1080 * 3 // 2
def lire(f): return subprocess.Popen(["ffmpeg", "-v", "error", "-i", f, "-f", "rawvideo", "-pix_fmt", "yuvj420p", "-"], stdout=subprocess.PIPE, bufsize=T * 2)
R = {}
for f in glob.glob(f"{DOS}/??????-??????.mp4"):
    a, b = map(int, re.findall(r"\d{6}", os.path.basename(f))); d = lire(f).stdout.read(); assert len(d) == (b - a + 1) * T, (f, len(d) / T); R[a] = (b, f)
ec = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "yuvj420p", "-s", f"{W}x{H}", "-r", "30", "-color_range", "pc", "-colorspace", "bt470bg", "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "12",
    "-profile:v", "high", "-pix_fmt", "yuvj420p", "-color_range", "pc", "-colorspace", "bt470bg", "-g", "60", NEUF], stdin=subprocess.PIPE, bufsize=T * 2)
src = lire(AV); n = k = 0; patch = None; fin = -1
while True:
    x = src.stdout.read(T)
    if len(x) < T: break
    if n in R: fin, f = R[n]; patch = lire(f)
    if patch:
        x = patch.stdout.read(T); assert len(x) == T; k += 1
        if n == fin: patch.stdout.close(); patch.wait(); patch = None
    ec.stdin.write(x); n += 1
ec.stdin.close(); assert ec.wait() == 0
m = int(subprocess.run(["ffprobe", "-v", "error", "-count_packets", "-select_streams", "v", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", NEUF], capture_output=True, text=True).stdout.strip().strip(","))
assert m == n and k == sum(b - a + 1 for a, (b, _) in R.items()), (m, n, k); os.rename(NEUF, SRC); print(f"{n} images, dont {k} retouchées en {len(R)} plages")
