#!/bin/bash
# Cherche des secrets dans ce qui est ajouté. N'affiche que le fichier, jamais la valeur.
cd "$(git rev-parse --show-toplevel)" || exit 1
found=0
while IFS= read -r -d '' file; do
  case "$file" in .env.example) ;; .env*|*/.env*) echo "Fichier interdit : $file"; found=1 ;; esac
  if git diff --cached -- "$file" | grep '^+' | grep -qE 'GOCSPX-[A-Za-z0-9_-]{10}|gsk_[A-Za-z0-9]{20}|sb_secret_[A-Za-z0-9_-]{10}|sk-ant-[A-Za-z0-9_-]{10}|AKIA[A-Z0-9]{16}|gh[pousr]_[A-Za-z0-9]{30}|-----BEGIN [A-Z ]*PRIVATE KEY'; then
    echo "Secret possible : $file"; found=1
  fi
done < <(git diff --cached --name-only --diff-filter=d -z)
[ $found = 0 ] && echo "Aucun secret trouvé"
exit $found
