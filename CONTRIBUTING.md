# Contributing

1. Playtest the exported HTML in a browser. Check the original controls, layout on desktop and mobile, and offline loading.
2. Place the single-file export in the corresponding engine directory and its WebP gameplay screenshot in `scripts/previews/`. Keep an existing published filename when updating a release.
3. Update the game's record in `catalog.json`. Record the file size in bytes and SHA-256 from the exact playable file. Include only libraries present in the browser build. Use official library links and link public game sources. Preserve applicable game and asset notices in `notices/`.
4. Run `python3 scripts/gallery.py` and `python3 scripts/gallery.py --check`. Commit the catalog, export, preview and generated pages together.
5. Check the local catalog with `python3 -m http.server 8000 --bind 127.0.0.1`. Open the game from its card and inspect the preview at narrow and wide viewport sizes.

The game filename is its public URL. For a rename or removal, provide a migration path for existing links. Keep captures, editor caches, private source projects and build environments in the exporter workspace.
