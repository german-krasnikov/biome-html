# Biome HTML

[Browse the playable exports](https://german-krasnikov.github.io/biome-html/)

Standalone browser games exported from Unity, Unreal Engine, Godot, Cocos Creator and libGDX. Each game is a single HTML file. The engine galleries list its original engine, browser libraries, exact download size and public game source where available.

| Engine | Gallery | Files |
| --- | --- | --- |
| Unity | [Play Unity games](https://german-krasnikov.github.io/biome-html/unity/) | [unity/](unity/) |
| Unreal Engine | [Play Blueprint Sandbox](https://german-krasnikov.github.io/biome-html/unreal/) | [unreal/](unreal/) |
| Godot | [Play Knight Platformer](https://german-krasnikov.github.io/biome-html/godot/) | [godot/](godot/) |
| Cocos Creator | [Play Cocos games](https://german-krasnikov.github.io/biome-html/cocos/) | [cocos/](cocos/) |
| libGDX | [Play libGDX games](https://german-krasnikov.github.io/biome-html/libgdx/) | [libgdx/](libgdx/) |

## Run locally

Open a game HTML directly or serve the gallery from the repository root.

```sh
python3 scripts/gallery.py --check
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the local gallery](http://127.0.0.1:8000/). The check uses the Python standard library and validates game bytes, SHA-256, previews and generated pages against [catalog.json](catalog.json).

## Publish an export

Add the tested build to the engine directory and its WebP preview to `scripts/previews/`, update the catalog, and regenerate the pages. GitHub Actions checks pull requests and deploys validated changes from `main` to GitHub Pages. Engine MCP repositories host the editor and runtime integrations. This repository hosts the exported games. See the [contribution guide](CONTRIBUTING.md) and [release history](CHANGELOG.md).

The [MIT license](LICENSE) covers the gallery tooling and presentation. Game builds, game assets and bundled libraries retain their respective terms. See [third-party notices](THIRD-PARTY-NOTICES.md).
