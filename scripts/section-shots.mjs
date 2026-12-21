import { chromium } from "playwright-core";
import { mkdir } from "node:fs/promises";

const edge = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const outDir = "visual-review";
await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({ executablePath: edge, headless: true });

for (const width of [375, 1280]) {
  const context = await browser.newContext({
    viewport: { width, height: width < 500 ? 720 : 900 },
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  await page.goto("http://localhost:3000/", { waitUntil: "networkidle" });
  await page.evaluate(() => localStorage.setItem("arun-theme", "dark"));
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForTimeout(300);

  const sections = page.locator("main > section, main > div > section");
  const count = await sections.count();
  for (let i = 0; i < count; i += 1) {
    const heading = await sections.nth(i).locator("h1, h2").first().textContent().catch(() => "");
    const slug = (heading ?? `section-${i}`)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40);
    await sections.nth(i).screenshot({ path: `${outDir}/sec-${width}-${i}-${slug}.png` });
  }

  if (width === 375) {
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.waitForTimeout(300);
    await page.screenshot({ path: `${outDir}/menu-open-375.png` });
  }

  await context.close();
}

await browser.close();
console.log("done");
