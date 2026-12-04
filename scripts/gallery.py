"""Generate or check the public gallery. Uses Python 3.11+ standard library only."""
import argparse
import hashlib
import json
from html import escape
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
REPO = "https://github.com/german-krasnikov/biome-html"


def anchor(url, label):
    return f'<a href="{escape(url, quote=True)}">{escape(label)}</a>'


def external(url):
    if urlsplit(url).scheme != "https" or not urlsplit(url).hostname:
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
    preview = (folder / game["preview"]).read_bytes()
    if preview[:4] != b"RIFF" or preview[8:12] != b"WEBP":
        raise ValueError(f"Expected a WebP preview: {game['preview']}")


def card(game, folder, libraries, details):
    path = escape(folder + game["file"], quote=True)
    image = escape(folder + game["preview"], quote=True)
    name = escape(game["title"])
    size = game["bytes"]
    libraries_line = ""
    if details:
        refs = ", ".join(anchor(external(libraries[lib]), lib) for lib in game["libraries"])
        libraries_line = f'<p class="libs">Browser stack · {refs}</p>'
        if game.get("compiler"):
            compiler = game["compiler"]
            compiler_link = anchor(external(libraries[compiler]), compiler)
            libraries_line += f'<p class="libs">Java compiler · {compiler_link}</p>'
    source = " · " + anchor(external(game["source"]), "Game source") if game.get("source") else ""
    return f"""<article>
  <a class="preview" href="{path}" aria-label="Play {name}"><img src="{image}" alt="" loading="lazy"></a>
  <div class="info"><h3>{name}</h3><p class="size">Standalone HTML · {size:,} bytes</p>
  {libraries_line}<p class="actions"><a href="{path}">Play game</a>{source}</p></div>
</article>"""


def render(catalog, selected=None):
    engines = catalog["engines"]
    prefix = "../" if selected else ""
    title = engines[selected]["title"] + " demos" if selected else "Playable exports"
    nav = " ".join(anchor(prefix + slug + "/", data["title"]) for slug, data in engines.items())
    home = anchor(prefix or "./", "Biome HTML")
    sections = []
    for slug, engine in engines.items():
        if selected and slug != selected:
            continue
        if selected:
            context = anchor(external(engine["url"]), engine["title"])
            if engine.get("language"):
                context += " · " + escape(engine["language"])
            context += " · " + anchor(external(engine["mcp"]), "MCP repository")
            heading = f'<p class="engine">Native engine · {context}</p>'
        else:
            heading = f'<h2>{anchor(slug + "/", engine["title"])}</h2>'
        cards = "\n".join(card(game, "" if selected else slug + "/", catalog["libraries"], bool(selected)) for game in engine["games"])
        sections.append(f'<section>{heading}<div class="grid">{cards}</div></section>')
    content = "\n".join(sections)
    return f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{escape(title)} · Biome HTML</title><link rel="stylesheet" href="{prefix}gallery.css"></head>
<body><header><nav aria-label="Catalog">{home}<span>{nav}</span></nav></header>
<main><h1>{escape(title)}</h1>{content}</main><footer>{anchor(REPO, "Gallery repository")}</footer></body></html>
"""


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Validate bundles and report stale pages without writing")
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
    print(f"Verified {sum(len(e['games']) for e in catalog['engines'].values())} game files and {len(pages)} gallery pages.")


if __name__ == "__main__":
    main()
