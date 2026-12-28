#!/bin/bash
# Compare la production au dernier commit.
cd "$(git rev-parse --show-toplevel)" || exit 1
url=https://manabi-certs.vercel.app
id=$(vercel inspect "$url" 2>&1 | grep -oE 'dpl_[A-Za-z0-9]+' | head -1)
vercel api "/v13/deployments/$id" 2>/dev/null | SITE=$url HEAD=$(git rev-parse HEAD) node -e '
const d = JSON.parse(require("fs").readFileSync(0, "utf8")), { SITE, HEAD } = process.env
const bank = ["d1", "d2", "d3", "d4", "d5", "exam", "pca/questions"].flatMap((f) => JSON.parse(require("fs").readFileSync(`questions/${f}.json`, "utf8")))
fetch(`${SITE}/api/health`).then((r) => r.json()).then((h) => {
  const tests = { "déploiement prêt": d.readyState === "READY", "dernier commit": d.meta?.githubCommitSha === HEAD, [`${bank.length} questions`]: h.ok && h.questions === bank.length }
  for (const [name, ok] of Object.entries(tests)) console.log(ok ? "ok    " : "ÉCHEC ", name)
  process.exit(Object.values(tests).every(Boolean) ? 0 : 1)
}).catch((e) => { console.log("ÉCHEC ", e.message); process.exit(1) })' || exit 1

old=$(curl -s -o /dev/null -w '%{redirect_url}' https://eclaircie-kappa.vercel.app/)
[ "$old" = "$url/" ] && echo "ok     l'ancienne adresse redirige" || { echo "ÉCHEC  l'ancienne adresse ne redirige pas"; exit 1; }
