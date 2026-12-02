---
name: aiwf-push
description: L2 push/PR rail — protected-check + clean-tree + ahead → push [-u] [+PR]
---

L2 rail only. Not a profile stage. Raw `git push` is blocked (security floor, not an SDLC stage).

```
node "<clone>/core/src/rails/cli.ts" push [--pr --base <branch> --title "<t>"]
```

Merge is human-approved at L2. Report result or refusal.
