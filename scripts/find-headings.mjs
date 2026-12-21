import { chromium } from "playwright-core";
const browser = await chromium.launch({ executablePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe", headless: true });
const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
const page = await context.newPage();
await page.goto("http://localhost:3000/", { waitUntil: "networkidle" });
console.log(JSON.stringify(await page.evaluate(() => [...document.querySelectorAll("#systems h2, #systems h3")].map(h => ({tag:h.tagName, text:h.textContent.trim().slice(0,60), parent:h.parentElement?.className.slice(0,50)}))), null, 2));
await browser.close();
