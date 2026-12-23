#!/usr/bin/env bash
# Full verification of the exported site. Run from anywhere.
set -euo pipefail
cd "$(dirname "$0")/.."
node scripts/export.test.mjs
node scripts/qa.mjs | tail -2
node scripts/design.test.mjs | tail -1
node scripts/home.test.mjs | tail -1
node scripts/story.test.mjs | tail -1
node scripts/collection.test.mjs | tail -1
node scripts/forms.test.mjs | tail -1
node scripts/file-test.mjs | tail -1
node scripts/perf.test.mjs | tail -1
node scripts/e2e.mjs > /tmp/drveno-e2e.log 2>&1 || { grep -v "  ✓" /tmp/drveno-e2e.log | tail -20; exit 1; }
tail -1 /tmp/drveno-e2e.log
