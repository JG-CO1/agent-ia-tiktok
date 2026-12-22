#!/usr/bin/env bash
# Transcrit la voix ElevenLabs de chaque récit et la compare au texte écrit (écarts affichés). Usage : scripts/lots/verifier-voix.sh <id> [id …]
set -uo pipefail
cd "$(dirname "$0")/../.."
T=$(mktemp -d)
for id in "$@"; do
  curl -s --max-time 100 -X POST https://api.elevenlabs.io/v1/speech-to-text -H "xi-api-key: ${ELEVENLABS_API_KEY:-dummy}" \
    -F file=@"histoires/sorties/$id/voix.mp3" --form-string model_id=scribe_v1 --form-string language_code=fra >"$T/$id.json" &
done
wait
python3 -I - "$T" "$@" <<'P'
import difflib, json, re, sys, unicodedata
def n(t):
    t = unicodedata.normalize("NFD", t.lower().replace("’", "'"))
    return re.findall(r"[a-z0-9]+", "".join(c for c in t if not unicodedata.combining(c)))
for i in sys.argv[2:]:
    brut = open(f"{sys.argv[1]}/{i}.json").read()
    try: a = n(json.loads(brut)["text"])
    except Exception: print(i, "TRANSCRIPTION IMPOSSIBLE", brut[:160]); continue
    b = n(" ".join(s["texte"] for s in json.load(open(f"histoires/recits/{i}.json"))["scenes"]))
    m = difflib.SequenceMatcher(None, a, b)
    print(f"{i} : {m.ratio():.3f}", [(" ".join(a[p:q]), " ".join(b[r:s])) for t, p, q, r, s in m.get_opcodes() if t != "equal" and max(q - p, s - r) > 1 or t == "replace"])
P
rm -rf "$T"
