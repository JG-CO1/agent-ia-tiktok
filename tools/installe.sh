#!/bin/bash
# À lancer une fois par session neuve : paquets, voix gratuite, reconnaissance vocale (environ 700 Mo, 2 à 4 minutes).
cd "$(dirname "$0")/.."; set -e
npm ci --no-audit --no-fund 2>&1 | tail -1
pip install --break-system-packages --root-user-action=ignore -q sherpa-onnx==2.0.4 soundfile scipy numpy pillow
B=https://github.com/k2-fsa/sherpa-onnx/releases/download
prend(){ [ -d modeles/$1 ] || { mkdir -p modeles/$1; curl -fsSL "$B/$2" | tar xj -C modeles/$1 --strip-components=1; }; }
prend tts tts-models/sherpa-onnx-supertonic-3-tts-int8-2026-05-11.tar.bz2
prend asr asr-models/sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8.tar.bz2
ls modeles; echo "INSTALLÉ"
