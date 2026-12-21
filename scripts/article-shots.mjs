import { chromium } from "playwright-core";
const browser = await chromium.launch({ executablePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe", headless: true });
for (const width of [375, 1280]) {
  const context = await browser.newContext({ viewport: { width, height: 800 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto("http://localhost:3000/", { waitUntil: "networkidle" });
  await page.evaluate(() => localStorage.setItem("arun-theme", "dark"));
  await page.reload({ waitUntil: "networkidle" });
  const articles = page.locator("#systems article");
  const names = ["contextos", "codeguardian"];
  for (let i = 0; i < 2; i++) await articles.nth(i).screenshot({ path: `visual-review/${names[i]}-${width}.png` });
  const athena = page.locator("#systems > div > div").nth(2);
  await athena.screenshot({ path: `visual-review/athena-${width}.png` });
  if (width === 1280) {
    await page.locator("#architecture").screenshot({ path: "visual-review/architecture-1280.png" });
    await page.locator("#builds").screenshot({ path: "visual-review/builds-1280.png" });
    await page.locator("#stack").screenshot({ path: "visual-review/stack-1280.png" });
    await page.locator("#journal").screenshot({ path: "visual-review/journal-1280.png" });
  } else {
    await page.locator("#architecture").screenshot({ path: "visual-review/architecture-375.png" });
    await page.locator("#builds").screenshot({ path: "visual-review/builds-375.png" });
    await page.locator("#stack").screenshot({ path: "visual-review/stack-375.png" });
    await page.locator("#journal").screenshot({ path: "visual-review/journal-375.png" });
  }
  await context.close();
}
await browser.close();
console.log("done");
