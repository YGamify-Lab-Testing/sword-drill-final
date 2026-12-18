#!/usr/bin/env bash
set -euo pipefail
npx --no-install tsx scripts/sharp/phase12g-verify.ts
npx --no-install tsx scripts/sharp/phase12h-verify.ts
npx --no-install tsx scripts/sharp/phase12i-verify.ts
npx --no-install tsx scripts/sharp/phase12j-verify.ts
npx --no-install tsx scripts/sharp/phase12k-verify.ts
npx --no-install tsx scripts/sharp/phase12l-verify.ts
npx --no-install tsx scripts/sharp/phase12m-verify.ts
# OpenLXX source snapshot independently imported and checked (55 books, 29389 verses).
python3 scripts/sharp/import_openlxx.py --download --sha256 0f0f99a1dd711ce5066bfe3792e4870d7663661dbd9719d3f3985c33fda5ba2b
CI=false npm run build
