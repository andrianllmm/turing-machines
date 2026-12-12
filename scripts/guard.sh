#!/usr/bin/env bash
# Fails if any tracked file names a specific course. The pattern is split so this file does not match itself.
set -euo pipefail
pattern="cm""sc|\b1""41\b"
if git grep -nIiE "$pattern" -- ':!pnpm-lock.yaml'; then
  echo "Course reference found." >&2
  exit 1
fi
echo "No course references."
