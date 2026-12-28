#!/bin/bash
# Essaie l'application dans Chrome, avec un faux Supabase : aucun compte ni réseau.
#   bash web/e2e/lancer.sh            toutes les suites, environ une minute
#   bash web/e2e/lancer.sh entree     une seule suite, par son nom dans parcours.mjs
# Les captures restent dans le dossier affiché à la fin. Chrome ailleurs : CHROME=/chemin/vers/chrome
cd "$(git rev-parse --show-toplevel)" || exit 1
[ -d /opt/homebrew/opt/rustup/bin ] && PATH="/opt/homebrew/opt/rustup/bin:$PATH"
if [ -z "$CHROME" ]; then
  CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
  [ -x "$CHROME" ] || CHROME=$(command -v google-chrome chromium | head -1)
fi
[ -x "$CHROME" ] || { echo "Chrome introuvable"; exit 1; }
export CHROME
for port in 3001 5999 9333; do
  nc -z 127.0.0.1 $port 2>/dev/null && { echo "Le port $port est pris : arrête ce qui l'utilise, puis relance."; exit 1; }
done
out=${OUT:-$(mktemp -d)}

cargo build --locked --bin dev > "$out/api.log" 2>&1 & api=$!
(cd web && VITE_SUPABASE_URL=http://localhost:5999 VITE_SUPABASE_PUBLISHABLE_KEY=x npx vite build --outDir "$out/site" --emptyOutDir) > "$out/site.log" 2>&1 & site=$!
wait $api || { tail -30 "$out/api.log"; exit 1; }
wait $site || { tail -30 "$out/site.log"; exit 1; }

# « toutes » : les suites de parcours.mjs, sauf clavier et pca, qui ont besoin d'un serveur neuf.
fail=0
for suite in ${1:-clavier toutes pca}; do
  SUPABASE_URL=http://localhost:5999 SUPABASE_PUBLISHABLE_KEY=x target/debug/dev > "$out/$suite-api.log" 2>&1 & api=$!
  python3 web/e2e/faux_serveur.py "$out/site" > "$out/$suite-faux.log" 2>&1 & fake=$!
  trap 'kill $api $fake 2>/dev/null' EXIT
  for _ in $(seq 50); do
    curl -s -m 1 -o /dev/null http://localhost:5999/posts && curl -s -m 1 -o /dev/null http://localhost:3001/api/health && break
    sleep 0.2
  done
  echo "— $suite"
  node web/e2e/parcours.mjs "$out" "${suite/toutes/}" || { fail=1; tail -5 "$out/$suite-faux.log"; }
  kill $api $fake 2>/dev/null; wait $api $fake 2>/dev/null
done
echo "Captures : $out"
exit $fail
