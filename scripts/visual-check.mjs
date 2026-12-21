import { chromium } from "playwright-core";
import { mkdir } from "node:fs/promises";

const edge = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const base = "http://localhost:3000";
const outDir = "visual-review";
await mkdir(outDir, { recursive: true });

const browser = await chromium.launch({ executablePath: edge, headless: true });

async function overflow(page) {
  return page.evaluate(() => {
    const width = document.documentElement.clientWidth;
    const bad = [];
    for (const el of document.querySelectorAll("body *")) {
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;
      if (rect.right > width + 1 || rect.left < -1) {
        bad.push({
          tag: el.tagName.toLowerCase(),
          cls: String(el.className).slice(0, 120),
          left: Math.round(rect.left),
          right: Math.round(rect.right),
          text: (el.textContent ?? "").trim().slice(0, 50),
        });
      }
    }
    return {
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: width,
      bodyScrollWidth: document.body.scrollWidth,
      bad: bad.slice(0, 15),
    };
  });
}

const results = [];
for (const width of [320, 375, 768, 1280]) {
  const context = await browser.newContext({
    viewport: { width, height: width < 500 ? 720 : 900 },
    deviceScaleFactor: 1,
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  const consoleErrors = [];
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text().slice(0, 300));
  });
  page.on("pageerror", (error) => consoleErrors.push(String(error).slice(0, 300)));

  await page.goto(`${base}/`, { waitUntil: "networkidle" });
  await page.evaluate(() => localStorage.setItem("arun-theme", "dark"));
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForTimeout(400);

  const home = await overflow(page);
  results.push({ width, page: "home", ...home, consoleErrors });
  await page.screenshot({ path: `${outDir}/home-${width}.png`, fullPage: true });

  await page.goto(`${base}/blog`, { waitUntil: "networkidle" });
  await page.waitForTimeout(300);
  const blog = await overflow(page);
  results.push({ width, page: "blog", ...blog, consoleErrors: [] });
  await page.screenshot({ path: `${outDir}/blog-${width}.png`, fullPage: true });

  await page.goto(`${base}/admin/login`, { waitUntil: "networkidle" });
  await page.waitForTimeout(300);
  const login = await overflow(page);
  results.push({ width, page: "admin-login", ...login, consoleErrors: [] });
  await page.screenshot({ path: `${outDir}/admin-login-${width}.png`, fullPage: true });

  await context.close();
}

console.log(JSON.stringify(results, null, 2));
await browser.close();
