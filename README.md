# Biome HTML

[Play Mini 2048](https://german-krasnikov.github.io/biome-html/cocos/cocos-mini-2048.html) in your browser, or [browse all games](https://german-krasnikov.github.io/biome-html/). Each playable is a single HTML file. You can try it on GitHub Pages or save the game link as an HTML file to play locally.

The gallery groups games by their original engine and identifies the libraries used by each browser export. A gallery card links to the public game source when available. For tools that control an editor or a running game from an MCP client, use the separate integration repositories below.

| Gallery | Try a game | Editor or runtime integration |
|---|---|---|
| [Unity](https://german-krasnikov.github.io/biome-html/unity/) | [Match3](https://german-krasnikov.github.io/biome-html/unity/unity-match3.html) | [Unity Biome MCP](https://github.com/german-krasnikov/unity-biome-mcp) |
| [Unreal Engine](https://german-krasnikov.github.io/biome-html/unreal/) | [Blueprint Sandbox](https://german-krasnikov.github.io/biome-html/unreal/unreal.html) | [Biome Unreal MCP](https://github.com/german-krasnikov/biome-unreal-mcp) |
| [Godot](https://german-krasnikov.github.io/biome-html/godot/) | [Knight Platformer](https://german-krasnikov.github.io/biome-html/godot/godot.html) | [Biome Godot MCP](https://github.com/german-krasnikov/biome-godot-mcp) |
| [Cocos Creator](https://german-krasnikov.github.io/biome-html/cocos/) | [Mini 2048](https://german-krasnikov.github.io/biome-html/cocos/cocos-mini-2048.html) | [Biome Cocos MCP](https://github.com/german-krasnikov/biome-cocos-mcp) |
| [libGDX](https://german-krasnikov.github.io/biome-html/libgdx/) | [Invaders](https://german-krasnikov.github.io/biome-html/libgdx/libgdx-invaders.html) | [Biome libGDX MCP](https://github.com/german-krasnikov/biome-libgdx-mcp) |

[Player guide](https://german-krasnikov.github.io/biome-html/docs/) · [Publishing guide](https://german-krasnikov.github.io/biome-html/docs/publishing.html)

<details>
<summary>Watch five terminal tasks</summary>

![Animated terminal session with five verified tasks](examples/terminal/terminal.svg)

</details>

<details>
<summary>See the same tasks in a Claude Desktop conversation</summary>

Illustrated conversations about pasted terminal output. The app itself runs in the browser.

![Illustrated conversation using the captured results](examples/terminal/chat.svg)

</details>

<details>
<summary>Copy the commands and read the complete output</summary>

[Open the five text walkthroughs and their prerequisites](examples/terminal/README.md).

</details>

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
