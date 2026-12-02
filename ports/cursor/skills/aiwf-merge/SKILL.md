---
name: aiwf-merge
description: L3 merge rail — capability-probe→merge→fresh gate→rollback on red
---

L3 rail only. Not a profile stage. Raw `git merge` is blocked (security floor, not an SDLC stage).

```
node "<clone>/core/src/rails/cli.ts" merge --branch <b> [--base <b> --class feature|refactor|security|migration]
```

security/migration blocked without `--allow-risky`. Report probe + outcome.
