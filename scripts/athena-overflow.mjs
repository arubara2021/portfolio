import { chromium } from "playwright-core";
const browser = await chromium.launch({ executablePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe", headless: true });
const context = await browser.newContext({ viewport: { width: 375, height: 800 }, reducedMotion: "reduce" });
const page = await context.newPage();
await page.goto("http://localhost:3000/", { waitUntil: "networkidle" });
console.log(JSON.stringify(await page.evaluate(() => { const root = document.querySelector("#systems > div > div:last-child"); const out=[]; for (const el of root.querySelectorAll("*")) { const r=el.getBoundingClientRect(); if (r.width>340 || r.right>356) out.push({tag:el.tagName, cls:String(el.className).slice(0,80), w:Math.round(r.width), left:Math.round(r.left), right:Math.round(r.right), text:(el.textContent||"").trim().slice(0,40)}); } return out.slice(0,30); }), null, 2));
await browser.close();
