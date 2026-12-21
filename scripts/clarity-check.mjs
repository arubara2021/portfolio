import { chromium } from "playwright-core";
const browser = await chromium.launch({ executablePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe", headless: true });
const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
const page = await context.newPage();
await page.goto("http://localhost:3000/", { waitUntil: "networkidle" });
console.log(JSON.stringify(await page.evaluate(() => { const span = [...document.querySelectorAll("#builds span")].find(s => s.textContent.trim() === "Clarity"); const cs = getComputedStyle(span); return {dec: cs.textDecorationLine, style: cs.textDecorationStyle, color: cs.textDecorationColor, html: span.outerHTML, parent: span.parentElement.outerHTML.slice(0,500), focus: document.activeElement?.tagName}; }), null, 2));
await browser.close();
