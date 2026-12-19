---
name: verify
description: Use antes de commitar ou declarar pronto qualquer mudança no TinDo — roda os checks e exercita a parte alterada, mostrando a saída.
---

# Verify — provar a mudança antes do commit

1. `bash scripts/check.sh` (typecheck, Biome, Vitest, harness). Cole o final
   da saída.
2. Mudou tela ou gesto: `bun run e2e` no spec da rota (ou crie um em
   `tests/e2e/`), cobrindo o caminho feliz e um caso que deve falhar
   (ex.: lembrete não pode ser pulado — RN-01).
3. Mudou nota/adiamento: teste com número esperado tirado de
   `docs/02_SCORING.md` ou `docs/11_ADIAMENTO_ESPACADO.md`.
4. Sem saída colada, não diga "pronto".
