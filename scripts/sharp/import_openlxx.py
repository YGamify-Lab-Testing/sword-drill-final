#!/usr/bin/env python3
"""Import a local OpenLXX SQLite release into static per-book packs. No runtime API."""
import argparse, gzip, hashlib, json, pathlib, shutil, sqlite3, tempfile, urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[2]
URL = "https://openlxx.org/data/gsb.sqlite.gz"
MAX_COMPRESSED = 150 * 1024 * 1024
MAX_RAW = 600 * 1024 * 1024

def copy_bounded(src, dst, maximum):
    count = 0
    while chunk := src.read(1024 * 1024):
        count += len(chunk)
        if count > maximum:
            raise ValueError("Source exceeds size limit")
        dst.write(chunk)

def write_json(path, obj):
    path.write_text(json.dumps(obj, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

def main():
    p = argparse.ArgumentParser()
    p.add_argument("--database", type=pathlib.Path)
    p.add_argument("--download", action="store_true")
    p.add_argument("--sha256", help="Optional expected SHA256 of uncompressed SQLite")
    args = p.parse_args()
    if bool(args.database) == args.download:
        p.error("Choose exactly one of --database or --download")
    with tempfile.TemporaryDirectory() as tmp:
        temp = pathlib.Path(tmp)
        if args.download:
            compressed = temp / "gsb.sqlite.gz"
            with urllib.request.urlopen(URL, timeout=90) as src, compressed.open("wb") as dst:
                copy_bounded(src, dst, MAX_COMPRESSED)
            db = temp / "gsb.sqlite"
            with gzip.open(compressed, "rb") as src, db.open("wb") as dst:
                copy_bounded(src, dst, MAX_RAW)
        else:
            db = args.database.resolve()
        with db.open("rb") as f:
            digest = hashlib.file_digest(f, "sha256").hexdigest()
        if args.sha256 and digest.lower() != args.sha256.lower():
            raise ValueError(f"Database SHA256 mismatch: expected {args.sha256.lower()}, observed {digest}")
        con = sqlite3.connect(db.as_uri()+"?mode=ro", uri=True)
        con.row_factory = sqlite3.Row
        meta = dict(con.execute("SELECT key,value FROM meta").fetchall())
        if "cc0" not in (meta.get("license","")+" "+meta.get("license_statement","")).lower():
            raise ValueError("Missing CC0 license declaration")
        if con.execute("PRAGMA quick_check").fetchone()[0] != "ok":
            raise ValueError("Invalid database")
        snapshot = "sqlite-sha256:"+digest
        manifest = {"license":"CC0-1.0","source":"OpenLXX / Swete","snapshot":snapshot,"updated":meta.get("updated"),"books":[]}
        staging = temp / "lxx"
        staging.mkdir()
        for b in con.execute("SELECT id,english,chapters,role FROM books WHERE testament='OT' ORDER BY ord"):
            id = b["id"]
            if not id or any(c not in "abcdefghijklmnopqrstuvwxyz0123456789-" for c in id):
                raise ValueError("Invalid book identifier")
            verses, texts = {}, {}
            for v in con.execute("SELECT ref,chapter,verse,greek,swete_ref,english_ref FROM verses WHERE book=? ORDER BY id",(id,)):
                key = str(v["chapter"])+"."+v["verse"]
                if key in verses:
                    raise ValueError("Duplicate source reference "+v["ref"])
                rows = [[w["n"],w["pre"] or "",w["word"],w["post"] or "",w["lemma"] or "",w["strong"] or "",w["morph"] or "",w["flags"] or ""] for w in con.execute("SELECT n,pre,word,post,lemma,strong,morph,flags FROM words WHERE ref=? ORDER BY n",(v["ref"],))]
                if not rows or any(r[0]!=i+1 or not r[2] for i,r in enumerate(rows)):
                    raise ValueError("Invalid source word sequence "+v["ref"])
                verses[key] = rows
                literal = con.execute("SELECT text FROM translation WHERE ref=? AND layer='literal'",(v["ref"],)).fetchone()
                texts[key] = {"greek":v["greek"],"swete":v["swete_ref"],"english":v["english_ref"],"literal":literal[0] if literal else None}
            if not verses:
                continue
            words = sum(len(r) for r in verses.values())
            tagged = sum(bool(w[6]) for r in verses.values() for w in r)
            actual = len({k.split(".")[0] for k in verses})
            source = "https://openlxx.org/data/"
            manifest["books"].append({"id":id,"name":b["english"],"verses":len(verses),"words":words,"tagged":tagged,"chapters":actual,"expectedChapters":b["chapters"],"role":b["role"],"source":source})
            write_json(staging/(id+".json"),{"id":id,"name":b["english"],"revision":snapshot,"verses":verses,"texts":texts})
        con.close()
        if not manifest["books"]:
            raise ValueError("No Greek Old Testament source books")
        write_json(staging/"manifest.json",manifest)
        destination = ROOT/"public/sharp-corpus/lxx"
        # Publish only after every book has been validated. Manifest is copied last.
        destination.mkdir(parents=True,exist_ok=True)
        for f in staging.glob("*.json"):
            if f.name!="manifest.json":
                shutil.copyfile(f,destination/f.name)
        shutil.copyfile(staging/"manifest.json",destination/"manifest.json")
        write_json(ROOT/"src/features/sharp/data/lxxCoverage.json",manifest)
        print(json.dumps({"books":len(manifest["books"]),"verses":sum(b["verses"] for b in manifest["books"]),"words":sum(b["words"] for b in manifest["books"]),"tagged":sum(b["tagged"] for b in manifest["books"]),"sha256":digest},indent=2))

if __name__=="__main__":
    main()
