# Contributing

1. Playtest the exported HTML in a browser. Check the original controls, layout on desktop and mobile, and offline loading.
2. Place the single-file export in the corresponding engine directory and its WebP gameplay screenshot in `scripts/previews/`. Keep an existing published filename when updating a release.
3. Update the game's record in `catalog.json`. Record the file size in bytes and SHA-256 from the exact playable file. Include only libraries present in the browser build. Use official library links and link public game sources. Preserve applicable game and asset notices in `notices/`.
4. Run `python3 scripts/gallery.py` and `python3 scripts/gallery.py --check`. Commit the catalog, export, preview and generated pages together.
5. Check the local catalog with `python3 -m http.server 8000 --bind 127.0.0.1`. Open the game from its card and inspect the preview at narrow and wide viewport sizes.

### Check the exact site that will ship

The Pages workflow assembles a static directory after verification. To inspect the same output, choose a **new** destination outside the checkout:

```sh
preview="$(mktemp -d)/site"
python3 scripts/gallery.py --check --publish-dir "$preview"
python3 -m http.server 8000 --bind 127.0.0.1 --directory "$preview"
```

Open the root gallery, follow the engine card, launch the changed game, and save its link as an HTML file. Open the Guide from the gallery navigation and follow the Publishing link. Check the link to the engine integration and any source or license links shown on the card. Stop the local server with Ctrl+C. [Pages workflow](.github/workflows/pages.yml)

The game filename is its public URL. For a rename or removal, provide a migration path for existing links. Keep captures, editor caches, private source projects and build environments in the exporter workspace.
