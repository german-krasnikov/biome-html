"""Generate or check the public gallery. Uses Python 3.11+ standard library only."""
import argparse
import base64
import shutil
import hashlib
import json
from html import escape
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
REPO = "https://github.com/german-krasnikov/biome-html"
GUIDE_FILES = ("index.html", "publishing.html", "guide.css")


def anchor(url, label):
    return f'<a href="{escape(url, quote=True)}">{escape(label)}</a>'


def external(url):
    if not isinstance(url, str) or urlsplit(url).scheme != "https" or not urlsplit(url).hostname:
        raise ValueError(f"Expected an HTTPS project link: {url}")
    return url


def validate(folder, game):
    for field in ("file", "preview"):
        filename = game[field]
        if Path(filename).name != filename or filename == "index.html":
            raise ValueError(f"Invalid {field}: {filename}")
    bundle = (folder / game["file"]).read_bytes()
    if len(bundle) != game["bytes"] or hashlib.sha256(bundle).hexdigest() != game["sha256"]:
        raise ValueError(f"Release size or SHA-256 mismatch: {folder.name}/{game['file']}")
    preview = (ROOT / "scripts/previews" / game["preview"]).read_bytes()
    if preview[:4] != b"RIFF" or preview[8:12] != b"WEBP":
        raise ValueError(f"Expected a WebP preview: {game['preview']}")


def byte_data(size, *, mb_only=False):
    if type(size) is not int or size <= 0:
        raise ValueError(f"Expected positive integer bytes: {size!r}")
    readable = f"{size / 1e6:.2f} MB" if mb_only or size >= 1_000_000 else f"{size / 1000:.1f} kB"
    return f'<data value="{size}" title="{size:,} bytes">{readable}</data>'


def size_comparison(game, prefix):
    sizes = game["size_comparison"]
    original = game["original"]
    rows = (
        ("HTML", sizes["html_download_bytes"], game["bytes"]),
        (original["platform"], sizes["original_download_bytes"], sizes["original_decoded_bytes"]),
    )
    guide = anchor(prefix + "docs/#download-sizes", "Download sizes")
    body = "\n".join(
        f'<tr><th scope="row">{escape(label)}</th><td>{byte_data(download, mb_only=True)}</td><td>{byte_data(decoded, mb_only=True)}</td></tr>'
        for label, download, decoded in rows
    )
    return f"""<table class="size-comparison">
  <caption>{guide}</caption>
  <thead><tr><th scope="col">Build</th><th scope="col">Download</th><th scope="col">Decoded</th></tr></thead>
  <tbody>{body}</tbody>
  </table>"""


def card(game, folder, libraries, prefix, standalone):
    path = escape(folder + game["file"], quote=True)
    preview = "scripts/previews/" + game["preview"]
    image = prefix + preview
    if standalone:
        image = "data:image/webp;base64," + base64.b64encode((ROOT / preview).read_bytes()).decode()
    name = escape(game["title"])
    size = f'<p class="size">HTML · {byte_data(game["bytes"])}</p>'
    if "size_comparison" in game:
        size = size_comparison(game, prefix)
    stack = list(game["libraries"])
    if game.get("compiler"):
        stack.append(game["compiler"])
    refs = " ".join(anchor(external(libraries[lib]), lib) for lib in stack)
    libraries_line = f'<p class="libs" aria-label="Technology stack">{refs}</p>'
    source = " · " + anchor(external(game["source"]), "Game source") if game.get("source") else ""
    original = ""
    if "original" in game:
        original_game = game["original"]
        original = " · " + anchor(external(original_game["url"]), f"Play original ({original_game['title']})")
    return f"""<article>
  <a class="preview" href="{path}" aria-label="Play {name}"><img src="{image}" alt="" loading="lazy"></a>
  <div class="info"><h3>{name}</h3>{size}
  {libraries_line}<p class="actions"><a href="{path}">Play game</a>{original}{source}</p></div>
</article>"""


def render(catalog, selected=None, standalone=False):
    engines = catalog["engines"]
    prefix = "../" if selected else ""
    title = engines[selected]["title"] + " demos" if selected else "Biome WebGL export"
    nav = " ".join(anchor(prefix + slug + "/", data["title"]) for slug, data in engines.items())
    home = anchor(prefix or "./", "Biome HTML")
    guide = anchor(prefix + "docs/", "Guide")
    sections = []
    for slug, engine in engines.items():
        if selected and slug != selected:
            continue
        if selected:
            context = anchor(external(engine["url"]), engine["title"])
            if engine.get("language"):
                context += " · " + escape(engine["language"])
            if engine.get("mcp"):
                context += " · " + anchor(external(engine["mcp"]), "MCP repository")
            heading = f'<p class="engine">Native engine · {context}</p>'
        else:
            heading = f'<h2>{anchor(slug + "/", engine["title"])}</h2>'
        cards = "\n".join(card(game, "" if selected else slug + "/", catalog["libraries"], prefix, standalone) for game in engine["games"])
        sections.append(f'<section>{heading}<div class="grid">{cards}</div></section>')
    content = "\n".join(sections)
    style = f'<link rel="stylesheet" href="{prefix}gallery.css">'
    script = f'<script src="{prefix}scripts/fireflies.js"></script>'
    notices = anchor(REPO + "/blob/main/THIRD-PARTY-NOTICES.md", "Licenses")
    if standalone:
        style = "<style>" + (ROOT / "gallery.css").read_text() + "</style>"
        script = "<script>" + (ROOT / "scripts/fireflies.js").read_text() + "</script>"
        notices = anchor(prefix + "licenses.html", "Licenses")
    return f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{escape(title)} · Biome HTML</title>{style}</head>
<body><canvas id="fireflies" aria-hidden="true"></canvas><header><nav aria-label="Catalog">{home}<span>{nav} {guide}</span></nav></header>
<main><h1>{escape(title)}</h1>{content}</main><footer>{anchor(REPO, "Gallery repository")}{notices}</footer>{script}</body></html>
"""


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Validate bundles and report stale pages without writing")
    parser.add_argument("--publish-dir", type=Path, help="Assemble an HTML-only Pages release in a new directory")
    args = parser.parse_args()
    catalog = json.loads((ROOT / "catalog.json").read_text())
    pages = {ROOT / "index.html": render(catalog)}
    for slug, engine in catalog["engines"].items():
        folder = ROOT / slug
        expected = [game["file"] for game in engine["games"]]
        actual = {f.name for f in folder.glob("*.html") if f.name != "index.html"}
        if len(set(expected)) != len(expected) or set(expected) != actual:
            raise ValueError(f"Catalog and game files disagree in {slug}")
        for game in engine["games"]:
            validate(folder, game)
        pages[folder / "index.html"] = render(catalog, slug)
    for path, html in pages.items():
        if args.check:
            if not path.is_file() or path.read_bytes() != html.encode():
                raise SystemExit(f"Stale page: {path.relative_to(ROOT)}. Run python3 scripts/gallery.py.")
        else:
            path.write_bytes(html.encode())
    for filename in GUIDE_FILES:
        if not (ROOT / "docs" / filename).is_file():
            raise SystemExit(f"Missing documentation asset: docs/{filename}")
    if args.publish_dir:
        dest = args.publish_dir
        dest.mkdir(parents=True, exist_ok=False)
        (dest / "docs").mkdir()
        for filename in GUIDE_FILES:
            shutil.copyfile(ROOT / "docs" / filename, dest / "docs" / filename)
        (dest / "index.html").write_text(render(catalog, standalone=True))
        for slug, engine in catalog["engines"].items():
            (dest / slug).mkdir()
            (dest / slug / "index.html").write_text(render(catalog, slug, standalone=True))
            for game in engine["games"]:
                shutil.copyfile(ROOT / slug / game["file"], dest / slug / game["file"])
        notices = [ROOT / "LICENSE", ROOT / "THIRD-PARTY-NOTICES.md"]
        notices.extend(sorted(
            path for path in (ROOT / "notices").rglob("*")
            if path.name != ".DS_Store" and path.is_file()
        ))
        sections = "".join(f"<h2>{escape(str(path.relative_to(ROOT)))}</h2><pre>{escape(path.read_text())}</pre>" for path in notices)
        (dest / "licenses.html").write_text('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Licenses · Biome HTML</title><style>body{max-width:76ch;margin:auto;padding:1rem;font:1rem/1.5 system-ui}pre{white-space:pre-wrap;overflow-wrap:anywhere}</style><a href="./">Biome HTML</a><h1>Licenses and notices</h1>' + sections + "</html>")
    print(f"Verified {sum(len(e['games']) for e in catalog['engines'].values())} game files and {len(pages)} gallery pages.")


if __name__ == "__main__":
    main()
