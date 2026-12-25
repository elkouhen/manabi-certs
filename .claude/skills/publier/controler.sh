#!/bin/bash
# Les contrôles de la CI et ceux des agents, en parallèle.
cd "$(git rev-parse --show-toplevel)" || exit 1
[ -d /opt/homebrew/opt/rustup/bin ] && PATH="/opt/homebrew/opt/rustup/bin:$PATH"
logs=$(mktemp -d)
(cargo test --locked && cargo clippy --locked --all-targets -- -D warnings) > "$logs/api" 2>&1 & api=$!
npm run build --prefix web > "$logs/web" 2>&1 & web=$!
node --test agent/ > "$logs/agents" 2>&1 & agents=$!
fail=0
for part in api web agents; do
  if wait "${!part}"; then echo "ok     $part"; else echo "ÉCHEC  $part"; tail -40 "$logs/$part"; fail=1; fi
done
exit $fail
