#!/usr/bin/env bash
set -euo pipefail
npx --no-install tsx scripts/sharp/phase12g-verify.ts
npx --no-install tsx scripts/sharp/phase12h-verify.ts
npx --no-install tsx scripts/sharp/phase12i-verify.ts
python3 scripts/sharp/import_openlxx.py --download --sha256 5fcbaa2d640e853f773386f1b165bd2d597bfaf31b3f4360d9ba286b2be0211e
CI=false npm run build
