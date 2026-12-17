#!/usr/bin/env bash
set -euo pipefail
npx --no-install tsx scripts/sharp/phase12g-verify.ts
python3 scripts/sharp/import_openlxx.py --download --sha256 5fcbaa2d640e853f773386f1b165bd2d597bfaf31b3f4360d9ba286b2be0211e
CI=false npm run build
qa_dir="$(mktemp -d)"
trap 'rm -rf "$qa_dir"' EXIT
npm install --prefix "$qa_dir" --ignore-scripts --no-audit --no-fund --no-package-lock --no-save @sparticuz/chromium@158.0.1
SHARP_CHROMIUM_PACKAGE_ROOT="$qa_dir" npm run sharp:browser
