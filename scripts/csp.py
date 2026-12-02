"""Verify or refresh the two inline content hashes in the deployed CSP."""
import argparse
import base64
import hashlib
import re
from pathlib import Path

public = Path(__file__).resolve().parents[1] / "public"
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--write", action="store_true", help="Update public/_headers")
args = parser.parse_args()

html = (public / "index.html").read_text(encoding="utf-8")
headers_path = public / "_headers"
headers = headers_path.read_text(encoding="utf-8")
updated = headers
for tag in ("script", "style"):
    blocks = re.findall(rf"<{tag}>(.*?)</{tag}>", html, re.DOTALL)
    if len(blocks) != 1:
        raise SystemExit(f"Expected one inline {tag} element")
    digest = base64.b64encode(hashlib.sha256(blocks[0].encode()).digest()).decode()
    updated, count = re.subn(rf"{tag}-src 'sha256-[^']+'", f"{tag}-src 'sha256-{digest}'", updated)
    if count != 1:
        raise SystemExit(f"Expected one {tag}-src hash in _headers")

if updated != headers:
    if not args.write:
        raise SystemExit("CSP hashes differ. Run python3 scripts/csp.py --write")
    headers_path.write_text(updated, encoding="utf-8")
print("CSP hashes OK")
