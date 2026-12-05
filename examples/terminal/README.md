# Biome HTML in the terminal

Run these commands from a checkout. The examples use Python 3, jq and the standard shell. The release preview is built in a fresh temporary directory.

## Check the game bundles before publishing

```sh
python3 scripts/gallery.py --check
```

```text
Verified 9 game files and 6 gallery pages.
```

## Find the Godot game to play offline

```sh
jq -r '.engines.godot.games[] | .title, .file' catalog.json
```

```text
Knight Platformer
godot.html
```

## Identify the libraries used by Mini 2048

```sh
jq -r '.engines.cocos.games[] | select(.title=="Mini 2048") | .libraries[]' catalog.json
```

```text
PixiJS
glMatrix
```

## Check which engine has the most playables

```sh
jq -r '.engines[] | "\(.games | length) \(.title)"' catalog.json | sort -nr
```

```text
3 Unity
2 libGDX
2 Cocos Creator
1 Unreal Engine
1 Godot
```

## Build a portable gallery and inspect its contents

```sh
release=$(mktemp -d)
python3 scripts/gallery.py --publish-dir "$release/site"
ls "$release/site/cocos" | head -5
```

```text
Verified 9 game files and 6 gallery pages.
cocos-meow.html
cocos-mini-2048.html
index.html
```
