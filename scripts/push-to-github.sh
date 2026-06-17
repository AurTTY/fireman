#!/usr/bin/env bash
# Push do projeto ao repositório GitHub AurTTY/fireman
# Execute no seu terminal: bash scripts/push-to-github.sh

set -euo pipefail

REPO="https://github.com/AurTTY/fireman.git"
BRANCH="master"

cd "$(dirname "$0")/.."

echo "=== Push para AurTTY/fireman ==="
echo "Repositório local: $(pwd)"
echo "Branch: $BRANCH"
echo ""

if ! git remote get-url origin | grep -q "AurTTY/fireman"; then
  git remote set-url origin "$REPO"
  echo "Remote origin atualizado."
fi

echo "Opção 1: Push com GitHub CLI (recomendado)"
echo "  gh auth login"
echo "  git push -u origin $BRANCH"
echo ""
echo "Opção 2: Push com Personal Access Token"
echo "  Crie um token em: https://github.com/settings/tokens"
echo "  Permissão necessária: repo"
echo ""

read -r -p "GitHub username (ex: AurTTY): " GH_USER
read -r -s -p "Personal Access Token (não aparece na tela): " GH_TOKEN
echo ""

if [ -z "$GH_USER" ] || [ -z "$GH_TOKEN" ]; then
  echo "Username e token são obrigatórios."
  exit 1
fi

git push "https://${GH_USER}:${GH_TOKEN}@github.com/AurTTY/fireman.git" "$BRANCH"

echo ""
echo "Sucesso! Verifique: https://github.com/AurTTY/fireman"
