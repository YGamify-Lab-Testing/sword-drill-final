#!/usr/bin/env bash
set -euo pipefail
npx --no-install tsx scripts/sharp/phase12g-verify.ts
python3 scripts/sharp/import_openlxx.py --download --sha256 5fcbaa2d640e853f773386f1b165bd2d597bfaf31b3f4360d9ba286b2be0211e
CI=false npm run build
npx --no-install playwright install chromium --only-shell
npm run sharp:browser
