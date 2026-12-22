NAV="--gl=angle"; for b in /opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell; do [ -x "$b" ] && NAV="--gl=angle --browser-executable=$b"; done
