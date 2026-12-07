---
description: Review the diff, commit project changes with a message, and rebase on origin main
---

Review the working tree status and diff before committing:

!`git status --short && git diff && git diff --cached`

Stage the project changes, then commit them using $ARGUMENTS as the commit message.
After the commit succeeds, run:

```bash
git pull --rebase origin main
```
