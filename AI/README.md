# Maintainer guide

Biome HTML is a public arcade of browser games, each exported as one HTML file.
[`scripts/gallery.py`](../scripts/gallery.py) checks every file against [`catalog.json`](../catalog.json), writes the gallery pages and assembles the GitHub Pages site.
The games are converted elsewhere: this repository holds no converter and cannot rebuild a game. Editor tools live in the MCP repositories named by `mcp` in the catalog.

How it works inside: [architecture.md](architecture.md).

## Where things live

| Path | Contents | How it changes |
|---|---|---|
| [`catalog.json`](../catalog.json) | Engines, games, sizes, SHA-256, library links | By hand |
| `<engine>/<game>.html`, e.g. `unity/unity-match3.html` | Playable games | **Replace only with a tested build** |
| `index.html`, `<engine>/index.html` | Gallery pages | **Generated. Never edit** |
| [`scripts/gallery.py`](../scripts/gallery.py) | Checker, page renderer, site builder | Code |
| [`scripts/previews/`](../scripts/previews/) | WebP screenshot of each game | By hand |
| `gallery.css`, `scripts/fireflies.js` | Gallery style and animated background | Code |
| `docs/index.html`, `docs/publishing.html`, `docs/guide.css` | Player guide and publishing guide | By hand |
| `docs/assets/film.svg`, `docs/assets/how-it-works.svg` | README images; not part of the site | By hand |
| [`notices/`](../notices/), [`THIRD-PARTY-NOTICES.md`](../THIRD-PARTY-NOTICES.md) | Game and library licenses | By hand |
| [`.github/`](../.github/) | Pages workflow, issue form, pull request template, code owners | By hand |

## Which file owns which fact

| Fact | Owner |
|---|---|
| Titles, file names, sizes, hashes, sources, libraries | `catalog.json` |
| Release steps | [`CONTRIBUTING.md`](../CONTRIBUTING.md) |
| Controls and what you do in each game | The [game table](../README.md#pick-a-game); the catalog has none. Kampung Life also in `docs/index.html` |
| How download sizes are measured | `docs/index.html`, "Download sizes" |
| Licenses | `THIRD-PARTY-NOTICES.md` |
| Security reports | [`SECURITY.md`](../SECURITY.md) |
| Release history | [`CHANGELOG.md`](../CHANGELOG.md) |

The check does not compare these copies with the catalog. Update them by hand:

- `README.md`: engine names and their count (promise, fit line, "More from Biome"); both image alt texts; the game table and game names in the text; counts and sizes, including "What We Tested" and "Limits and Safety"; the Match3 SHA-256; the expected `--check` output.
- `docs/index.html`: the engine names in the introduction and in the engine list.
- `docs/publishing.html`: repeats the release steps, Python version, preview commands and site contents. Change it together with `CONTRIBUTING.md` or `scripts/gallery.py`.
- `THIRD-PARTY-NOTICES.md`: every game is named in a row; license texts go in `notices/`. Both ship in `licenses.html`.
- `docs/assets/`: SVG files with no generator in this repository. `film.svg` names every engine and gives the sizes of Match3, Knight Platformer and Mini 2048, in visible text and in `<desc>`. `how-it-works.svg` names Unity, Godot and Roblox. After a new build of one of those three games, recheck the film's drawing; after a new Match3 build, the diagram's too.

## Commands

Python 3.11 or later, standard library only. Run from the repository root.

```sh
python3 scripts/gallery.py           # write the gallery pages
python3 scripts/gallery.py --check   # validate; writes nothing
preview="$(mktemp -d)/site"          # the target directory must not exist
python3 scripts/gallery.py --check --publish-dir "$preview"
python3 -m http.server 8000 --bind 127.0.0.1 --directory "$preview"
```

`--check` ends with `Verified 14 game files and 9 gallery pages.`
`--publish-dir` without `--check` rewrites the gallery pages in your checkout first.

## Gates

1. `--check` and the publish build. CI runs both for pull requests and `main` ([`pages.yml`](../.github/workflows/pages.yml)).
2. A manual playtest of each changed game: controls, desktop and mobile layout, offline loading (`CONTRIBUTING.md`).

There are no automated tests.

## Known limits

- The check proves that a file is the catalogued one. It does not run the game.
- It does not check library lists, where source links lead, controls, download comparisons, preview content or hand-written pages.
- All games opened from disk with the network off on 2026-12-25, up to the start screen or first scene. Nothing repeats this: check each new build by hand.
- Some games contain code for online services. The leaderboard in Score Jam 36 cannot connect: the bundled `UnityWebRequest` ends every request with `ConnectionError`.
- Gym Tycoon logs script errors while it loads.
- `--publish-dir` writes pages in the locale's encoding. On Windows or a non-UTF-8 locale, set `PYTHONUTF8=1`.
