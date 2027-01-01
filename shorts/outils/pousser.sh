#!/bin/bash
# Enregistre et pousse les Shorts : textes, plans, sons et vidéos livrées.   bash outils/pousser.sh "message"
cd "$(dirname "$0")/../.." || exit 1; B=claude/gifted-mendel-tvisys
git add --sparse shorts videos/shorts-janvier-2027
git diff --cached --name-only | grep -E "sorties/|stem|funk|mandal" && { echo "fichier interdit"; exit 1; }
git diff --cached --quiet || git commit -q -m "$1" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01LBuT21oNt5y8yxMqWMnRRi"
for i in 1 2 3 4; do git fetch -q origin $B && git merge -q --no-edit FETCH_HEAD && git push -q -u origin $B && break; sleep $((2 ** i)); done; git status -sb | head -1
