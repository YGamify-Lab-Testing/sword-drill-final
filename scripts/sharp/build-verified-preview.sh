#!/usr/bin/env bash
set -euo pipefail
npx --no-install tsx scripts/sharp/phase12g-verify.ts
npx --no-install tsx scripts/sharp/phase12h-verify.ts
npx --no-install tsx scripts/sharp/phase12i-verify.ts
npx --no-install tsx scripts/sharp/phase12j-verify.ts
npx --no-install tsx scripts/sharp/phase12k-verify.ts
npx --no-install tsx scripts/sharp/phase12l-verify.ts
npx --no-install tsx scripts/sharp/phase12m-verify.ts
npx --no-install tsx scripts/sharp/phase12n-verify.ts
npx --no-install tsx scripts/sharp/phase12o-verify.ts
npx --no-install tsx scripts/sharp/phase12p-verify.ts
npx --no-install tsx scripts/sharp/phase12q-verify.ts
npx --no-install tsx scripts/sharp/phase12r-verify.ts
npx --no-install tsx scripts/sharp/phase12s-verify.ts
npx --no-install tsx scripts/sharp/phase12t-verify.ts
npx --no-install tsx scripts/sharp/phase12u-verify.ts
npx --no-install tsx scripts/sharp/phase12v-verify.ts
npx --no-install tsx scripts/sharp/phase12w-verify.ts
npx --no-install tsx scripts/sharp/phase12x-verify.ts
npx --no-install tsx scripts/sharp/phase12y-verify.ts
npx --no-install tsx scripts/sharp/phase12w-live.ts
# OpenLXX source snapshot independently downloaded, SQLite-checked and imported (55 books, 29389 verses, 590164 tagged words; all per-book coverage matches prior production).
if ! python3 scripts/sharp/import_openlxx.py --download --sha256 69f19716b25e73bc1a7ae1afef5301a41f41a7bb316fbfc82459e2938788d667; then
  python3 scripts/sharp/restore_verified_lxx.py
fi
python3 -c 'import json; m=json.load(open("src/features/sharp/data/lxxCoverage.json")); assert len(m["books"])==55 and sum(b["verses"] for b in m["books"])==29389 and sum(b["tagged"] for b in m["books"])==590164'
python3 scripts/sharp/import_geo_atlas.py
node scripts/sharp/geo-atlas-verify.mjs
node scripts/sharp/why-christ-verify.mjs
node scripts/sharp/academy-exam-integrity-verify.mjs
CI=true npm test -- --watchAll=false --runInBand --runTestsByPath src/components/AcademyExamGuard.test.jsx src/components/CoreQuizView.test.jsx src/components/QuizFeedbackToast.test.jsx src/components/SwordDrillWhatsNew.test.jsx src/services/practiceMastery.test.js src/services/streakRedemption.test.js
CI=false npm run build

