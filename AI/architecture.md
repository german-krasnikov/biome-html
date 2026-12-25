# Architecture

A Python script turns a catalog into static HTML. GitHub Pages serves it. There is no application server.
Line numbers below refer to [`scripts/gallery.py`](../scripts/gallery.py).

## From catalog to Pages

A converter outside this repository produces each game. You add the file, a preview and a [`catalog.json`](../catalog.json) entry. Then `main()` (`:129`):

1. Loads the catalog and renders the root page.
2. For each engine (`:136`): compares the folder's games with the catalog, runs `validate()` on each and renders the engine page.
3. With `--check`, compares every page byte for byte (`:146-148`); otherwise writes it.
4. Requires the three guide files in `GUIDE_FILES` (`:13`, `:151-153`).
5. With `--publish-dir`, assembles the site in a new directory (`:154-172`).

[`pages.yml`](../.github/workflows/pages.yml) runs on pushes to `main`, pull requests and manual dispatch. It runs `--check`, then the publish build into `site/`. Only `main`, never a pull request, uploads and deploys.

The published site holds:

- gallery pages with CSS, script and previews inlined;
- the playable files, unchanged;
- the three guide files under `docs/`;
- `licenses.html`, built from `LICENSE`, `THIRD-PARTY-NOTICES.md` and `notices/`.

It has no `gallery.css`, `scripts/` or `docs/assets/` URL. Pages in a checkout link those gallery files and open the notices on GitHub.

## A player's click

A gallery card (`card()`, `:65`) links to one file. Pages returns it at `https://german-krasnikov.github.io/biome-html/<engine>/<file>`, and the file unpacks and runs in the browser. These URLs are public: never rename a published file without a migration path.

## Module map

| Function | Line | Job |
|---|---:|---|
| `anchor`, `external` | 16, 20 | Build links; accept only HTTPS project links |
| `validate` | 26 | Bare file names, size, SHA-256, WebP header |
| `byte_data` | 39 | MB from 1,000,000 bytes, else kB |
| `size_comparison` | 46 | Download and decoded sizes against `original`, in MB |
| `card` | 65 | One game card |
| `render` | 92 | Root or engine page; `standalone` inlines assets |
| `main` | 129 | Arguments, checks, writing, publishing |

## Invariants

- Catalog order is display order. An engine key is its folder name and URL segment.
- `file` and `preview` are bare file names, never `index.html`.
- Each engine folder holds exactly its catalogued games plus `index.html`.
- A changed game and its new `bytes` and `sha256` go in the same commit. Keep its license notices.
- Links between site pages are relative, so they work under `/biome-html/`.
- [`.gitattributes`](../.gitattributes) marks `*.html -text`. Keep it: line-ending conversion changes hashes.

## Failure behaviour

The script stops at the first error with exit code 1.

| Cause | Message |
|---|---|
| Size or hash differs | `Release size or SHA-256 mismatch` |
| A game file is missing or not catalogued | `Catalog and game files disagree` |
| Preview missing, or not WebP | `FileNotFoundError`, or `Expected a WebP preview` |
| Unknown library name, or a required catalog field is missing | bare `KeyError` |
| `preview` is a path or `index.html` | `Invalid preview` |
| A byte count is not a positive integer | `Expected positive integer bytes` |
| `catalog.json` is not valid JSON | `JSONDecodeError` |
| Link is not HTTPS | `Expected an HTTPS project link` |
| A generated page is out of date or hand-edited | `Stale page` |
| A guide file is missing | `Missing documentation asset` |
| `--publish-dir` already exists | `FileExistsError` |
| A file in `notices/` is not UTF-8 | `UnicodeDecodeError`, in the publish build only |

Passes unnoticed: an unused preview, an edit to `docs/*.html` or `gallery.css`, a wrong library entry or comparison number once pages are regenerated, and the folder of an engine removed from the catalog.
Catalog and game checks run before the first write. The guide-file check runs after the writes, and writes are not atomic.

## Inside a game file

Code and data are embedded, in one of these layouts:

| Folders | Code | Data |
|---|---|---|
| `unity/`, `unreal/`, `godot/` | Packed `data-unity-classic` scripts | `#playable-source`: gzip of a string table and scene JSON |
| `cocos/`, `libgdx/`, `construct3/` | Packed `data-unity-classic` scripts | Inside the packed scripts |
| `roblox/` | Inline JavaScript | `#playable-data`: JSON |
| `unity-spark/` | Inline JavaScript | `#spark-scene-glb`: JSON header line, then base64 parts, gzip-compressed |

`unreal/` has one more block, `#unreal-glb-data`: gzip-b91 glTF assets, indexed by `assets` in the scene JSON.
`gzip-b91` means gzip, then basE91 with printable ASCII except `<`, `\` and `"`. `gzip-dictionary-b91` uses the same encoding; its "dictionary" is the string table, not a zlib dictionary.
The bootstrap of a packed file checks each gzip CRC32 and length and shows the error on the page. A text search of a packed file misses its code: unpack it first.

## Extension points

**Add or update a game.** Follow [`CONTRIBUTING.md`](../CONTRIBUTING.md), then update the [hand-kept copies](README.md#which-file-owns-which-fact).

Catalog fields of a game:

- required: `title`, `file`, `preview`, `libraries`, `bytes`, `sha256`;
- optional: `source`; `compiler` (a name in `libraries`); `original` with `title`, `platform`, `url`;
- optional, needs `original`: `size_comparison` with `html_download_bytes`, `original_download_bytes`, `original_decoded_bytes`.

After replacing Kampung Life, measure `html_download_bytes` again from the deployed file. Put it in `catalog.json`, run `python3 scripts/gallery.py` and commit both. A local `gzip` gives a different number.

```sh
curl -sI -H 'Accept-Encoding: gzip' https://german-krasnikov.github.io/biome-html/unity-spark/unity-spark-kampung-life.html | grep -i '^content-length'
```

**Add an engine.** Create its folder with at least one game. Add the engine to `catalog.json` with `title`, `url`, `games` and optional `mcp` and `language`, add new library names to `libraries`, run the script and update the hand-kept copies. An engine with empty `games` and no folder makes generation fail after it has rewritten pages.

**Change the gallery pages.** Edit `render()` or `card()`, run the script and commit the pages with the code. Style lives in `gallery.css`. The background in `scripts/fireflies.js` stops for reduced motion and hidden tabs.
