import { chromium } from "playwright-core";
import { mkdir } from "node:fs/promises";

const edge = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const outDir = "visual-review/clean";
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
  await page.addStyleTag({
    content: "body > header, .skip-link { display: none !important; }",
  });
  await page.evaluate(() => document.activeElement instanceof HTMLElement && document.activeElement.blur());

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

  const articles = page.locator("#systems article");
  for (let i = 0; i < (await articles.count()); i += 1) {
    await articles.nth(i).screenshot({ path: `${outDir}/article-${width}-${i}.png` });
  }

  const athena = page.locator("#systems > div > div").nth(2);
  await athena.screenshot({ path: `${outDir}/athena-${width}.png` });

  await context.close();
}

await browser.close();
console.log("done");
