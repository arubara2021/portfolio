import { chromium } from "playwright-core";
const browser = await chromium.launch({ executablePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe", headless: true });
const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2, reducedMotion: "reduce" });
const page = await context.newPage();
await page.goto("http://localhost:3000/", { waitUntil: "networkidle" });
const row = page.locator('#builds details').nth(2).locator('summary');
await row.screenshot({ path: "visual-review/clarity-row.png" });
console.log(JSON.stringify(await page.evaluate(() => { const s = [...document.querySelectorAll("#builds summary")][2]; const span = s.querySelector("span span span"); const a = getComputedStyle(span, "::after"); const b = getComputedStyle(span, "::before"); return {after: {content:a.content, borderBottom:a.borderBottom, bg:a.backgroundColor, height:a.height, display:a.display}, before: {content:b.content}, shadow:getComputedStyle(span).textShadow, font:getComputedStyle(span).fontFamily}; }), null, 2));
await browser.close();
