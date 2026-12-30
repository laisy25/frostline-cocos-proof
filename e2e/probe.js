const path = require('path');
const { chromium } = require('playwright-core');

const baseUrl = process.env.BASE_URL || 'http://127.0.0.1:8791/index.html';
const edgePath =
  process.env.EDGE_PATH || 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

function assert(condition, message) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: edgePath,
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  const page = await browser.newPage({ viewport: { width: 1280, height: 960 } });
  const consoleErrors = [];
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  page.on('pageerror', (error) => consoleErrors.push(String(error)));

  await page.goto(baseUrl, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => window.__FROSTBOUND__ && window.__FROSTBOUND__.getState, null, {
    timeout: 60000,
  });
  await page.waitForTimeout(1200);
  await page.mouse.click(640, 480);
  await page.waitForTimeout(150);

  const initial = await page.evaluate(() => window.__FROSTBOUND__.getState());
  assert(initial.wood === 0, 'initial wood is zero');
  assert(initial.fires === 0, 'initial fires is zero');
  await page.screenshot({ path: path.resolve(__dirname, '..', 'screenshots', 'initial.png') });

  await page.keyboard.down('w');
  await page.waitForTimeout(450);
  await page.keyboard.up('w');
  await page.keyboard.down('d');
  await page.waitForTimeout(230);
  await page.keyboard.up('d');
  await page.waitForTimeout(100);
  const nearTree = await page.evaluate(() => window.__FROSTBOUND__.getState());
  assert(nearTree.x > 40 && nearTree.y > 90, 'player reached the tree');

  for (let i = 0; i < 3; i++) {
    await page.keyboard.press('e');
    await page.waitForTimeout(120);
  }
  const afterTree = await page.evaluate(() => window.__FROSTBOUND__.getState());
  assert(afterTree.wood === 3, 'three wood gathered');

  await page.keyboard.down('a');
  await page.waitForTimeout(460);
  await page.keyboard.up('a');
  await page.keyboard.down('s');
  await page.waitForTimeout(220);
  await page.keyboard.up('s');
  await page.waitForTimeout(100);

  for (let i = 0; i < 2; i++) {
    await page.keyboard.press('e');
    await page.waitForTimeout(120);
  }
  const afterRock = await page.evaluate(() => window.__FROSTBOUND__.getState());
  assert(afterRock.stone === 2, 'two stone gathered');

  await page.keyboard.press('1');
  await page.waitForTimeout(200);
  const afterBuild = await page.evaluate(() => window.__FROSTBOUND__.getState());
  assert(afterBuild.fires === 1, 'campfire built');
  assert(afterBuild.wood === 0 && afterBuild.stone === 0, 'campfire cost applied');

  await page.screenshot({ path: path.resolve(__dirname, '..', 'screenshots', 'campfire.png') });
  await page.screenshot({ path: path.resolve(__dirname, '..', 'screenshots', 'e2e-final.png') });
  assert(consoleErrors.length === 0, `console errors: ${consoleErrors.join(' | ')}`);

  console.log(JSON.stringify({ initial, nearTree, afterTree, afterRock, afterBuild, consoleErrors }, null, 2));
  await browser.close();
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
