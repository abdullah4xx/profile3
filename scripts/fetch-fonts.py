import re, os, urllib.request, hashlib

UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
URL = ("https://fonts.googleapis.com/css2?"
       "family=Instrument+Serif:ital@0;1&"
       "family=Inter+Tight:wght@300..600&"
       "family=JetBrains+Mono:wght@400;500&"
       "family=Aref+Ruqaa:wght@400;700&"
       "family=Noto+Naskh+Arabic:wght@400..700&display=swap")

req = urllib.request.Request(URL, headers={"User-Agent": UA})
css = urllib.request.urlopen(req, timeout=60).read().decode()

blocks = re.findall(r"/\*\s*([a-z0-9\-\[\]]+)\s*\*/\s*@font-face\s*\{([^}]*)\}", css)
if not blocks:
    blocks = [("", b) for b in re.findall(r"@font-face\s*\{([^}]*)\}", css)]

os.makedirs("public/fonts", exist_ok=True)
out = ["/* Self-hosted webfonts. Fetched from Google Fonts, kept local so the page ships no third-party request. */"]
kept = 0
for subset, body in blocks:
    def get(prop):
        m = re.search(prop + r"\s*:\s*([^;]+);", body)
        return m.group(1).strip() if m else ""
    fam = get("font-family").strip('"\'')
    style = get("font-style") or "normal"
    weight = get("font-weight") or "400"
    ur = get("unicode-range")
    src = re.search(r"url\((https://[^)]+\.woff2)\)", body)
    if not src:
        continue
    is_latin = "U+0000-00FF" in ur
    is_arabic = "U+0600-06FF" in ur
    if not (is_latin or is_arabic):
        continue
    url = src.group(1)
    slug = re.sub(r"[^a-z0-9]+", "-", fam.lower()).strip("-")
    name = f"{slug}-{style}-{weight}-{subset or 'x'}.woff2"
    path = os.path.join("public/fonts", name)
    if not os.path.exists(path):
        data = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=60).read()
        open(path, "wb").write(data)
    out.append("@font-face{font-family:'%s';font-style:%s;font-weight:%s;font-display:swap;src:url('/fonts/%s') format('woff2');%s}"
               % (fam, style, weight, name, ("unicode-range:%s;" % ur) if ur else ""))
    kept += 1

open("public/fonts/fonts.css", "w").write("\n".join(out) + "\n")
print("faces:", kept, "files:", len(os.listdir("public/fonts")))
