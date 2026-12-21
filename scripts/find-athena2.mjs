import { chromium } from "playwright-core";
const browser = await chromium.launch({ executablePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe", headless: true });
const context = await browser.newContext({ viewport: { width: 375, height: 720 }, reducedMotion: "reduce" });
const page = await context.newPage();
await page.goto("http://localhost:3000/", { waitUntil: "networkidle" });
console.log(JSON.stringify(await page.evaluate(() => { const h = [...document.querySelectorAll("h3")].find(x => x.textContent.trim() === "Athena"); let el = h; const arr=[]; while (el && arr.length < 8) { arr.push({tag:el.tagName, cls:el.className.slice(0,100), h:el.offsetHeight}); el = el.parentElement; } return arr; }), null, 2));
await browser.close();
