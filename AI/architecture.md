# Gallery maintenance map

- [catalog.json](../catalog.json) is the source of truth for game and engine metadata. The published engine directory and playable filename form stable public URLs.
- [scripts/gallery.py](../scripts/gallery.py) checks the source catalog against HTML bytes, SHA-256 and previews. It generates the root and engine indexes. Edit the renderer or catalog, not the generated indexes.
- [docs/](../docs/) is hand-authored and deliberately uses links relative to the project prefix. The release builder includes only the guide’s HTML/CSS and the assets needed by the gallery.
- [The Pages workflow](../.github/workflows/pages.yml) verifies pull requests and publishes an assembled artifact from main. [CONTRIBUTING.md](../CONTRIBUTING.md) documents how to serve the exact staging output.
- Standalone playables are distribution artifacts. Preserve their existing hashes and license notices unless intentionally replacing a tested build.
