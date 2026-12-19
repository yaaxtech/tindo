#!/bin/bash
# Todos os checks que decidem "pronto", de uma clonagem limpa (Ubuntu/macOS).
# Mesmo conjunto do CI, sem publicar nada. Sai ≠0 se qualquer um falhar.
set -uo pipefail
cd "$(dirname "$0")/.." || exit 1

FALHAS=()
rodar() { echo "▶ $1"; shift; "$@" || FALHAS+=("$*"); }

[ -d node_modules ] || bun install --frozen-lockfile
rodar typecheck bun run typecheck
rodar lint bunx biome check .
rodar testes bun run test
rodar harness bun run test:harness

if [ ${#FALHAS[@]} -gt 0 ]; then
  printf '✗ falhou: %s\n' "${FALHAS[@]}"
  exit 1
fi
echo "✓ todos os checks passaram"
