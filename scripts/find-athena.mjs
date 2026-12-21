import { chromium } from "playwright-core";
const browser = await chromium.launch({ executablePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe", headless: true });
const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
const page = await context.newPage();
await page.goto("http://localhost:3000/", { waitUntil: "networkidle" });
console.log(JSON.stringify(await page.evaluate(() => [...document.querySelectorAll("#systems *")].filter(el => el.querySelector(":scope > h2")?.textContent?.includes("Athena") || el.querySelector("h2")?.textContent?.trim() === "Athena").map(el => ({tag:el.tagName, cls:el.className.slice(0,100), html:el.outerHTML.slice(0,200)}))), null, 2));
console.log(JSON.stringify(await page.evaluate(() => { const h = [...document.querySelectorAll("h2")].find(x => x.textContent.trim() === "Athena"); let el = h; const arr=[]; while (el && arr.length < 8) { arr.push({tag:el.tagName, cls:el.className.slice(0,80), h:el.offsetHeight}); el = el.parentElement; } return arr; }), null, 2));
await browser.close();
