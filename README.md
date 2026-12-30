# Frostline · Cocos Creator 3.8.8 技术验证原型

> **这是技术验证原型（technical spike），不是最终参考成品。**  
> 它用于验证 Cocos Creator 3.8.8 的 2D 构建、键盘输入、运行时绘制、HUD 与最小生存/建造闭环。最终题包中的 `starter`、`reference`、`tests`、`playtest` 会按完整规则重新制作；本仓库不声称已实现狼 AI、石矛、完整胜负条件、起始工程拆分或双层测试。

- 在线试玩（GitHub Pages）：https://laisy25.github.io/frostline-cocos-proof/ （已用同一 E2E 脚本实测，退出码 0，见 `e2e/pages-last-run.json`）
- 仓库：https://github.com/laisy25/frostline-cocos-proof
- 验证日期：2026-12-30（Asia/Shanghai）
- 引擎：Cocos Creator 3.8.8 / web-desktop
- 构建来源：本仓库源码，Cocos CLI 构建成功（退出码 36）

## 已跑通的闭环

- 11×7 棋盘，固定资源点；运行时不加载外部图片、字体或音频素材。
- 键盘移动（WASD / 方向键）；按 `E` 采集最近资源；`Q` 吃浆果。
- 按 `1` 用 3 木 + 2 石建营火；按 `2` 用 6 木 + 3 纤维建庇护所。
- 3 天 3 夜的昼夜计时；饥饿、温暖、生命数值；营火半径内回温；生命归零失败；撑过 3 夜胜利。
- 用 `Graphics` 绘制棋盘、树、岩石、纤维、浆果、营火、庇护所和角色；`Label` 绘制 HUD。
- 暴露只读状态 `window.__FROSTBOUND__.getState()` 供 E2E 读取；最终题包会把调试状态限制在测试模式。

截屏：`screenshots/initial.png`、`screenshots/campfire.png`、`screenshots/e2e-final.png`。

## 免编辑器验收（推荐）

不需要安装 Cocos Creator，只需要：

1. Windows 10/11 x64（其他平台只要有 Python/Node 静态服务器和 Edge/Chrome 也可）。
2. Node 20+；Python 3（仅用于静态服务器）。
3. 本仓库的 `docs/`（即 `build/web-desktop` 的副本）。

```powershell
# 终端 A：托管预构建产物
python -m http.server 8791 --directory docs

# 终端 B：安装并运行浏览器 E2E
cd e2e
npm install
node probe.js
```

期望：脚本打印 `afterTree.wood=3`、`afterRock.stone=2`、`afterBuild.fires=1`，`consoleErrors=[]`，退出码 0。  
若 Edge 不在默认路径，设置 `EDGE_PATH`；若服务器地址不同，设置 `BASE_URL`。

手工验收：打开 http://127.0.0.1:8791/ ，点击画布后按上述按键。`probe.js` 中说明了按键顺序和断言。

## 从源码重建（需要编辑器）

1. 从 Cocos 官网获取 **Cocos Creator 3.8.8 Windows x64**（https://www.cocos.com/creator-download ）。本机验证使用官方 zip 直接下载，未透过 Dashboard 登录；不同版本/安装方式的账号或登录要求以官网为准。
2. 用 Creator 打开本仓库根目录（`package.json` 所在目录）。
3. 场景为 `assets/scene/main.scene`，场景入口脚本为 `assets/scripts/GameRoot.ts`。
4. 命令行构建（Windows，PowerShell）：

```powershell
# 注意：如果当前环境继承 ELECTRON_RUN_AS_NODE=1，需要临时清除，
# 否则 CocosCreator.exe 会把 --project 当成 Node 参数。
$env:ELECTRON_RUN_AS_NODE = $null
& "<Creator安装目录>\CocosCreator.exe" --project "<本仓库路径>" `
  --build "platform=web-desktop;debug=true;outputName=web-desktop"
```

本机实测退出码 36，增量构建约 8 秒。官方文档：https://docs.cocos.com/creator/3.8/manual/zh/editor/publish/publish-in-command-line.html

引擎模块已裁剪为当前 2D 原型所需集合（`base`、`2d`、`ui`、`graphics`、`gfx-webgl`、`gfx-webgl2`、`animation`、`affine-transform`、`tween`、`rich-text`、`profiler`、`custom-pipeline`）；构建产物不包含 Spine、DragonBones、Box2D、PhysX、音频/视频/WebView/TiledMap 运行时。

## 验收与证据

- `EVIDENCE.md`：本机环境、构建命令、浏览器测试步骤、观察到的状态与限制。
- `e2e/probe.js`：可重复的 Playwright 浏览器检查与断言。
- `screenshots/`：2026-12-30 的初始画面和建营火后画面。
- 构建产物：`build/web-desktop/` 与用于 Pages 的 `docs/`。

## 来源与许可

- 代码：MIT（`LICENSE`）。
- 画面/截图：CC0 1.0（`LICENSE-ASSETS`）；全部画面由本仓库脚本运行时绘制，没有外部图片或音频。
- 文档：CC BY 4.0（`LICENSE-DOCS`）。
- 第三方组件：`THIRD_PARTY_NOTICES.md`。Cocos Creator 编辑器不随仓库分发。
- 本仓库不包含客户身份、订单信息、报价、密钥、个人数据、真实生产数据或未授权第三方素材。
