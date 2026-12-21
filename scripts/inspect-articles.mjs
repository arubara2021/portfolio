import { chromium } from "playwright-core";
const browser = await chromium.launch({ executablePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe", headless: true });
for (const width of [375, 1280]) {
  const context = await browser.newContext({ viewport: { width, height: 800 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto("http://localhost:3000/", { waitUntil: "networkidle" });
  console.log(width, JSON.stringify(await page.evaluate(() => [...document.querySelectorAll("#systems article, #systems > div > div")].map((a,i) => ({i, tag:a.tagName, cls:a.className.slice(0,50), h:a.offsetHeight, heading:a.querySelector("h2,h3")?.textContent?.trim().slice(0,40)})))));
  await context.close();
}
await browser.close();
