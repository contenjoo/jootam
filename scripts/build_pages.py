"""Prepare the public site with the sharing URL for GitHub Pages."""
import argparse
import re
import shutil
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
index = args.output / "index.html"
html = index.read_text(encoding="utf-8")

# Configure the shared card for the deployed repository, including renamed forks.
base_url = escape(args.base_url.rstrip("/") + "/", quote=True)
html, count = re.subn(r'(<meta property="og:(?:url|image)" content=")https://[^"]*/', lambda m: m[1] + base_url, html)
if count != 2:
    raise SystemExit("Expected og:url and og:image in public/index.html")

index.write_text(html, encoding="utf-8")
