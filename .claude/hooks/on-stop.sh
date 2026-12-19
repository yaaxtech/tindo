#!/bin/bash
# Stop hook: se o turno mudou .ts/.tsx, roda typecheck + testes relacionados.
# Falhou → exit 2 UMA vez (o agente lê o stderr e corrige). Na tentativa
# seguinte (stop_hook_active=true) sai 0, para nunca prender a sessão.
# Exit 1 seria tratado como hook quebrado e deixaria o agente encerrar.
set -uo pipefail

PAYLOAD=$(cat)
if printf '%s' "$PAYLOAD" | grep -q '"stop_hook_active"[[:space:]]*:[[:space:]]*true'; then
  exit 0
fi
cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0

FILES=()
while IFS= read -r f; do
  [ -n "$f" ] && [ -f "$f" ] && FILES+=("$f")
done < <(git status --porcelain 2>/dev/null | sed 's/^...//; s/.* -> //' \
  | tr -d '"' | grep -E '\.(ts|tsx)$' || true)
[ ${#FILES[@]} -eq 0 ] && exit 0

if ! OUT=$(bun run typecheck 2>&1); then
  { echo "Typecheck falhou:"; printf '%s\n' "$OUT" | tail -30; } >&2
  echo "Checks falharam" >&2
  exit 2
fi
if ! OUT=$(bunx vitest related --run "${FILES[@]}" 2>&1); then
  { echo "Testes relacionados falharam:"; printf '%s\n' "$OUT" | tail -40; } >&2
  echo "Se a falha não for sua (pré-existente/flaky), diga isso e encerre." >&2
  echo "Checks falharam" >&2
  exit 2
fi
exit 0
