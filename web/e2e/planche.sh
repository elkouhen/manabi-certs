#!/bin/bash
# Réunit des captures sur une image : bash web/e2e/planche.sh DOSSIER LARGEUR HAUTEUR nom:largeur...
# Exemple : bash web/e2e/planche.sh /tmp/x 1500 850 entree-out-390:390 entree-out-1280:1100
dir=$1; width=$2; height=$3; shift 3
{ echo "<body style='margin:0;display:flex;flex-wrap:wrap;gap:8px;background:#888;align-items:flex-start'>"
  for shot in "$@"; do echo "<img width=${shot#*:} src='file://$dir/u-${shot%:*}.png'>"; done; } > "$dir/planche.html"
"${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}" --headless=new --user-data-dir="$dir/chrome-planche" --allow-file-access-from-files \
  --hide-scrollbars --window-size="$width,$height" --screenshot="$dir/planche.png" "file://$dir/planche.html" > /dev/null 2>&1
echo "$dir/planche.png"
