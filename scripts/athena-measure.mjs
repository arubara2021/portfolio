import { chromium } from "playwright-core";
const browser = await chromium.launch({ executablePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe", headless: true });
const context = await browser.newContext({ viewport: { width: 375, height: 800 }, reducedMotion: "reduce" });
const page = await context.newPage();
await page.goto("http://localhost:3000/", { waitUntil: "networkidle" });
console.log(await page.evaluate(() => { const el = document.querySelector("#systems > div > div:last-child"); const r = el.getBoundingClientRect(); const parent = el.parentElement.getBoundingClientRect(); return { el: {w:r.width,h:r.height,left:r.left}, parent: {w:parent.width,left:parent.left}, scroll: document.documentElement.scrollWidth, body: getComputedStyle(document.body).paddingLeft }; }));
await browser.close();
