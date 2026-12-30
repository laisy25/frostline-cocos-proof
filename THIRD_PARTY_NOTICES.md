# Third-Party Notices

This repository's own code, runtime-drawn art, screenshots and documentation are
licensed as described in `LICENSE`, `LICENSE-ASSETS` and `LICENSE-DOCS`.

## Cocos Engine 3.8.8

The `build/web-desktop` and `docs` outputs embed the Cocos Engine runtime from
Cocos Creator 3.8.8. Cocos Creator itself (the editor) is **not** included in
this repository.

Cocos Engine is distributed under the MIT License:

```
MIT License

Copyright (c) 2013-2016 Chukong Technologies Inc.
Copyright (c) 2017-2023 Xiamen Yaji Software Co., Ltd.

http://www.cocos.com

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

Upstream engine repository and license index:
- https://github.com/cocos/cocos-engine
- https://github.com/cocos/cocos-engine/blob/v3.8.8/LICENSE.md
- https://github.com/cocos/cocos-engine/tree/v3.8.8/licenses

The build for this proof intentionally restricts engine modules to the 2D
subset required by the prototype. It does **not** ship Spine, DragonBones,
Box2D, PhysX, audio codecs, video, WebView or TiledMap runtimes. The default
web template files (HTML shell, favicon, polyfills) are part of Cocos Creator's
web-desktop build template; they are used here under the Cocos Engine/template
license and are not separately relicensed.

## Playwright Core (development only)

`e2e/package.json` lists `playwright-core` 1.66.1 for browser automation.
It is a development/test dependency and is not included in the game build or
the browser deliverable. Playwright is Apache-2.0:
https://github.com/microsoft/playwright/blob/main/LICENSE

## Assets

No third-party images, fonts, music, sound effects, models, textures or data
sets are included. Artwork is drawn at runtime by `assets/scripts/GameRoot.ts`
using Cocos `Graphics`; the browser displays system fonts via Cocos `Label`
without bundling a font file. The screenshots in `screenshots/` are captures of
that runtime output and are released under CC0 1.0 by the author.

## Compliance note

Before publishing a final deliverable, the build should be re-audited for
third-party files (including any engine modules enabled later), and any added
asset pack must carry its own source and license entry in PROVENANCE.md.
