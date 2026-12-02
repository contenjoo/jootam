"""Prepare the public site with the sharing URL for GitHub Pages."""
import argparse
import re
import shutil
import subprocess
from html import escape
from pathlib import Path
from urllib.parse import urlsplit

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("base_url")
parser.add_argument("output", type=Path)
args = parser.parse_args()
if urlsplit(args.base_url).scheme != "https" or not urlsplit(args.base_url).netloc:
    parser.error("Expected an absolute HTTPS Pages URL")

public = Path(__file__).resolve().parents[1] / "public"
shutil.copytree(public, args.output)
# Use the deployed repository's URL in share previews, including renamed forks.
base_url = escape(args.base_url.rstrip("/") + "/", quote=True)
for route in ("", "resources/"):
    index = args.output / route / "index.html"
    html = index.read_text(encoding="utf-8")
    for prop, target in (("url", route), ("image", "jootam-share-v1.png?v=2")):
        html, count = re.subn(
            rf'(<meta property="og:{prop}" content=")[^"]+(")',
            lambda match: match[1] + base_url + target + match[2],
            html,
        )
        if count != 1:
            raise SystemExit(f"Expected one og:{prop} in {index}")
    index.write_text(html, encoding="utf-8")

# Only the reviewed catalogue is passed to Pagefind. No student or external content is indexed.
subprocess.run(
    ["node", str(public.parent / "scripts" / "index_resources.mjs"), str(args.output / "resources")],
    check=True,
)
