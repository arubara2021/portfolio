import { chromium } from "playwright-core";
const browser = await chromium.launch({ executablePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe", headless: true });
const context = await browser.newContext({ viewport: { width: 375, height: 720 }, reducedMotion: "reduce" });
const page = await context.newPage();
await page.goto("http://localhost:3000/", { waitUntil: "networkidle" });
console.log(JSON.stringify(await page.evaluate(() => [...document.querySelectorAll("main > section, main > div > section, section")].map((s,i) => ({i, id:s.id, cls:s.className.slice(0,60), heading:s.querySelector("h1,h2")?.textContent?.trim().slice(0,60), top:Math.round(s.getBoundingClientRect().top+scrollY), h:s.offsetHeight})).slice(0,30)), null, 2));
console.log(JSON.stringify(await page.evaluate(() => [...document.querySelectorAll("header button")].map((b,i) => ({i, label:b.getAttribute("aria-label"), text:b.textContent.trim()}))), null, 2));
await browser.close();
