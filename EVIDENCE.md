# Verification Evidence

- Date: 2026-12-30 (Asia/Shanghai)
- Engine: Cocos Creator 3.8.8, web-desktop
- Host: Windows, Node 24.14.0, Python 3.14, Microsoft Edge (headless)
- Source commit: see the repository commit containing this file; the screenshots
  and `e2e/last-run.json` were generated from the same source revision.

## Build

The official Cocos Creator 3.8.8 Windows build was downloaded from
`https://www.cocos.com/creator-download` and run from the command line. The
project's engine configuration was reduced to the 2D modules used by the
prototype.

```powershell
$env:ELECTRON_RUN_AS_NODE = $null
& "<CocosCreator-3.8.8>\CocosCreator.exe" --project "<repo>" `
  --build "platform=web-desktop;debug=true;outputName=web-desktop"
```

Observed: process exit code **36** (Cocos Creator's success code for
`--build`), output under `build/web-desktop`. `build/web-desktop` and `docs`
are the same 20 files (4.29 MB). The web build contains no Spine, DragonBones,
Box2D/PhysX, audio, video, WebView or TiledMap runtime files.

## Browser test

Server:

```powershell
python -m http.server 8791 --directory docs
```

Test (from a second terminal):

```powershell
cd e2e
npm install
node probe.js
```

`probe.js` opens the build in Edge headless at 1280x960, clicks the canvas to
focus it, holds `W` for 450 ms and `D` for 230 ms, presses `E` three times near
a tree, moves to a rock, presses `E` twice, then presses `1` to build a
campfire. The observed run (also stored as `e2e/last-run.json`) was:

- initial: `wood=0`, `stone=0`, `fires=0`, `warmth=100`, `health=100`
- near tree: player at approximately `(52.5, 105.4)`
- after tree: `wood=3`
- after rock: `stone=2`
- after build: `fires=1`, `wood=0`, `stone=0`
- `consoleErrors=[]`
- process exit code 0

Relevant immutable build/source hashes (screenshots and per-run state files are
not hashed here because their bytes vary with timing and browser rasterization):

```
484e29771f711ba170e722563bfb75379c23503f9ce9f92f70e5a8d34f9d8b92  assets/scripts/GameRoot.ts
b38d5fafc74b0b1bc5371e5174863d1f2ff9f2e175fd552a62a15c30617cda0f  docs/index.html
14cad8a0e1eb3c9e4f5204c28c7f7e8320f3c20919406114d63ec0d5ae519462  docs/assets/main/index.js
dba8ecf54af06baea68fd710b0fd90d4053d2dfa7d8d4656051599e570a8aa35  docs/src/settings.json
```

The same `probe.js` was also run against the published GitHub Pages URL
(`https://laisy25.github.io/frostline-cocos-proof/`) with exit code 0 and the
same `fires=1` result; that run is stored as `e2e/pages-last-run.json`.

The screenshots in `screenshots/` are captures of the current build at
1280x960 (the initial state and the state immediately after building the
campfire).

## Scope boundary

This proves the Cocos 3.8.8 2D toolchain, input, runtime drawing, HUD and a
minimal gather/build loop. It does **not** prove completion of the final
survival-building task: wolf AI, spears, full win conditions, the starter
project split, unit tests and the Agent playtest rubric are planned deliverables
of the awarded work, not claims about this proof.
