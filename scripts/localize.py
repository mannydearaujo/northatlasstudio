"""English HTML is the shared template. Run python3 scripts/localize.py after edits.

Add translations to pt-BR.json for new phrases. The pt-BR alternate on each
English page defines its Portuguese slug. Both locales ship as static HTML.
"""
import argparse
import html
import json
import re
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parent.parent
BASE = "https://www.northatlasstudio.com/"
COPY = json.loads((ROOT / "scripts/pt-BR.json").read_text())
MISSING = set()
ROUTES = {}
for node in ElementTree.parse(ROOT / "sitemap.xml").findall(".//{*}loc"):
    route = node.text.removeprefix(BASE)
    if route.startswith("pt/"):
        continue
    source = (ROOT / route / "index.html").read_text()
    alternate = re.search(r'<link rel="alternate" hreflang="pt-BR" href="([^"]+)"', source)
    if not alternate or not alternate[1].startswith(BASE + "pt/"):
        raise ValueError(f"Missing Portuguese alternate in /{route}")
    ROUTES[route] = alternate[1][len(BASE):]


def translate(text):
    phrase = html.unescape(text.strip())
    if not re.search("[a-zA-Z]", phrase):
        return text
    if phrase not in COPY:
        MISSING.add(phrase)
        return text
    return text.replace(text.strip(), html.escape(COPY[phrase], quote=False))


def url_pt(url):
    path, sep, fragment = url.partition("#")
    route = path.removeprefix(BASE)
    if not path.startswith(BASE) or route not in ROUTES:
        return url
    if fragment in ("business", "website"):
        return url
    return BASE + ROUTES[route] + sep + fragment


def schema(value, key=""):
    if isinstance(value, list):
        return [schema(item, key) for item in value]
    if isinstance(value, dict):
        return {k: schema(v, k) for k, v in value.items()}
    if not isinstance(value, str):
        return value
    if value.startswith(BASE):
        return url_pt(value)
    if key == "inLanguage":
        return "pt-BR"
    if key in ("name", "description", "text", "serviceType", "headline", "alternateName"):
        return html.unescape(translate(value))
    return value


def render(en, pt):
    source = (ROOT / en / "index.html").read_text()
    source = re.sub(r'<meta name="google-site-verification".*?>\n', '', source)
    source = source.replace('<html lang="en-US"', '<html lang="pt-BR"')
    prefix = "../" * pt.count("/")
    english = prefix + en

    def link(match):
        attr, raw = match.groups()
        if raw.startswith("#") or urlsplit(raw).scheme:
            return match[0]
        path, sep, fragment = urljoin(BASE + en, raw).removeprefix(BASE).partition("#")
        target = ROUTES.get(path, path)
        return f'{attr}="{prefix}{target}{sep}{fragment}"'

    def tag(t):
        if t.startswith('<link rel="alternate"'):
            return t
        t = re.sub(r'\b(href|src|srcset)="([^"]+)"', link, t)
        if t.startswith(('<link rel="canonical"', '<meta property="og:url"')):
            t = t.replace(BASE + en + '"', BASE + pt + '"')
        if t.startswith(('<meta property="og:description"', '<meta property="og:title"', '<meta name="description"')):
            t = re.sub(r'content="([^"]*)"', lambda m: 'content="' + translate(m[1]).replace('"', '&quot;') + '"', t)
        if 'name="_subject"' in t:
            t = re.sub(r'value="([^"]+)"', lambda m: f'value="{translate(m[1])}"', t)
        return re.sub(r'\b(aria-label|alt|title|placeholder|data-email-label|data-retry|toolparamdescription|tooldescription)="([^"]*)"',
                      lambda m: m[1] + '="' + translate(m[2]).replace('"', '&quot;') + '"', t)

    def token(match):
        part = match[0]
        if part.startswith('<script type="application/ld+json">'):
            graph = json.loads(part.split(">", 1)[1].split("</script>")[0])
            return '<script type="application/ld+json">\n' + json.dumps(schema(graph), ensure_ascii=False, indent=1) + '\n</script>'
        if part.startswith('<nav class="languages"'):
            return (f'<nav class="languages" aria-label="Idioma"><a href="{english}" hreflang="en-US" '
                    'lang="en" aria-label="EN — English">EN</a><span lang="pt-BR" aria-current="true">PT</span></nav>')
        if part.startswith('<a class="inline"') and 'hreflang="pt-BR"' in part:
            return f'<a class="inline" href="{english}" lang="en" hreflang="en-US">English</a>'
        if part.startswith('<'):
            return tag(part)
        return translate(part)

    pattern = (r'<script\b.*?</script>|<nav class="languages".*?</nav>|'
               r'<a class="inline" [^>]*hreflang="pt-BR"[^>]*>.*?</a>|<!--.*?-->|<[^>]+>|[^<]+')
    return re.sub(pattern, token, source, flags=re.S)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    pages = {ROOT / pt / "index.html": render(en, pt) for en, pt in ROUTES.items()}
    mapped = {BASE + r for r in [*ROUTES, *ROUTES.values()]}
    if len(pages) != len(ROUTES) or mapped != {n.text for n in ElementTree.parse(ROOT / "sitemap.xml").findall(".//{*}loc")}:
        raise SystemExit("Check alternate URLs and sitemap entries.")
    if MISSING:
        raise SystemExit("Missing Portuguese translations:\n" + "\n".join(sorted(MISSING)))
    changed = [p for p in pages if not p.exists() or p.read_text() != pages[p]]
    if args.check and changed:
        raise SystemExit("Regenerate Portuguese files: " + ", ".join(str(p.relative_to(ROOT)) for p in changed))
    for path in changed:
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(pages[path])
    print(f"{len(pages)} language pairs in sync. Updated {len(changed)} pages.")


if __name__ == "__main__":
    main()
