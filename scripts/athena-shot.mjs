import { chromium } from "playwright-core";
const browser = await chromium.launch({ executablePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe", headless: true });
for (const width of [375, 1280]) {
  const context = await browser.newContext({ viewport: { width, height: 800 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto("http://localhost:3000/", { waitUntil: "networkidle" });
  await page.evaluate(() => localStorage.setItem("arun-theme", "dark"));
  await page.reload({ waitUntil: "networkidle" });
  await page.addStyleTag({ content: "body > header, .skip-link { display: none !important; }" });
  await page.locator("#systems > div > div:last-child").screenshot({ path: `visual-review/clean/athena-${width}.png` });
  await context.close();
}
await browser.close();
