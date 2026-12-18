#!/usr/bin/env bash
set -euo pipefail
python3 scripts/sharp/import_openlxx.py --download
python3 -c 'import json; m=json.load(open("src/features/sharp/data/lxxCoverage.json")); assert len(m["books"])==55 and sum(b["verses"] for b in m["books"])==29389 and sum(b["tagged"] for b in m["books"])==590164; print("LXX source coverage matches last verified snapshot")'
echo 'Source-only audit; intentionally no application deployment'
exit 1
