#!/usr/bin/env python3
"""Recover the exact previously verified production corpus if upstream changes.

The source is the immutable production deployment of commit bff852e, not a
mutable domain or the replacement upstream database. Fail closed on mismatch.
"""
import concurrent.futures
import hashlib
import json
import pathlib
import re
import shutil
import tempfile
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[2]
BASE = "https://sword-drill-jyr7g4tp8-ygamifys-projects.vercel.app/sharp-corpus/lxx/"
SNAPSHOT = "sqlite-sha256:69f19716b25e73bc1a7ae1afef5301a41f41a7bb316fbfc82459e2938788d667"
MANIFEST_SHA = "329c7c02e8f719ae38ba57105fb17f983ff662b525b4bfc448b50ca83fff9ae3"

def download(name, maximum):
    if not re.fullmatch(r"[a-z0-9-]+\.json", name):
        raise ValueError("Invalid corpus filename")
    request = urllib.request.Request(BASE + name, headers={"User-Agent": "SwordDrill-VerifiedCorpus/1.0"})
    with urllib.request.urlopen(request, timeout=90) as response:
        if response.geturl() != BASE + name:
            raise ValueError("Unexpected redirect from prior verified deployment")
        data = response.read(maximum + 1)
    if len(data) > maximum:
        raise ValueError("Corpus asset exceeds limit")
    return data

def validate_manifest(raw):
    if hashlib.sha256(raw).hexdigest() != MANIFEST_SHA:
        raise ValueError("Previous verified manifest checksum mismatch")
    manifest = json.loads(raw)
    books = manifest["books"]
    if (manifest["snapshot"] != SNAPSHOT or manifest["license"] != "CC0-1.0"
        or len(books) != 55 or len({b["id"] for b in books}) != 55
        or sum(b["verses"] for b in books) != 29389
        or sum(b["tagged"] for b in books) != 590164):
        raise ValueError("Previous verified manifest coverage mismatch")
    return manifest

def validate_book(raw, info):
    pack = json.loads(raw)
    if pack["revision"] != SNAPSHOT or pack["id"] != info["id"] or pack["name"] != info["name"]:
        raise ValueError("Mismatched book identity: " + info["id"])
    verses = pack["verses"]
    if len(verses) != info["verses"] or set(verses) != set(pack["texts"]):
        raise ValueError("Verse coverage mismatch: " + info["id"])
    if len({ref.split(".")[0] for ref in verses}) != info["chapters"]:
        raise ValueError("Chapter coverage mismatch: " + info["id"])
    words = tagged = 0
    for rows in verses.values():
        if not rows or any(len(row) != 8 or row[0] != i + 1 or not row[2] for i, row in enumerate(rows)):
            raise ValueError("Invalid word sequence: " + info["id"])
        words += len(rows)
        tagged += sum(bool(row[6]) for row in rows)
    if words != info["words"] or tagged != info["tagged"]:
        raise ValueError("Word coverage mismatch: " + info["id"])

def main():
    raw = download("manifest.json", 1024 * 1024)
    manifest = validate_manifest(raw)
    with tempfile.TemporaryDirectory() as tmp:
        staging = pathlib.Path(tmp)
        def restore(info):
            name = info["id"] + ".json"
            data = download(name, 32 * 1024 * 1024)
            validate_book(data, info)
            (staging / name).write_bytes(data)
        with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
            list(pool.map(restore, manifest["books"]))
        destination = ROOT / "public/sharp-corpus/lxx"
        destination.mkdir(parents=True, exist_ok=True)
        for path in staging.glob("*.json"):
            shutil.copyfile(path, destination / path.name)
        (destination / "manifest.json").write_bytes(raw)
        (ROOT / "src/features/sharp/data/lxxCoverage.json").write_bytes(raw)
    print("Restored previously verified OpenLXX snapshot: 55 books, 29389 verses, 590164 tagged words")

if __name__ == "__main__":
    main()
