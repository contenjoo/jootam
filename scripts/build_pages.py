"""Prepare the public site with the sharing URL, host notice and CSP for GitHub Pages."""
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
shutil.copytree(public, args.output, ignore=shutil.ignore_patterns("_headers"))
index = args.output / "index.html"
html = index.read_text(encoding="utf-8")

# Configure the shared card for the deployed repository, including renamed forks.
base_url = escape(args.base_url.rstrip("/") + "/", quote=True)
html, count = re.subn(r'(<meta property="og:(?:url|image)" content=")https://[^"]*/', lambda m: m[1] + base_url, html)
if count != 2:
    raise SystemExit("Expected og:url and og:image in public/index.html")

html = html.replace("사이트를 제공하는 Cloudflare는 접속 과정에서 IP 주소 등 연결 정보를 처리할 수 있습니다.",
                    "GitHub Pages는 사이트 보안을 위해 방문자의 IP 주소를 기록하고 보관합니다.")
html = html.replace("https://www.cloudflare.com/privacypolicy/",
                    "https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement")
html = html.replace("Cloudflare 개인정보 정책", "GitHub 개인정보 정책")

# Pages cannot apply a Cloudflare _headers file. Carry supported CSP directives into the HTML.
headers = (public / "_headers").read_text(encoding="utf-8").splitlines()
policy = next(line.split(": ", 1)[1] for line in headers if line.strip().startswith("Content-Security-Policy:"))
directives = [d for d in policy.split("; ") if not d.startswith("frame-ancestors ")]
tag = '<meta http-equiv="Content-Security-Policy" content="' + escape("; ".join(directives), quote=True) + '">'
index.write_text(html.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n' + tag, 1), encoding="utf-8")
