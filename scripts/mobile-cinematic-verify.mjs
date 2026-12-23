import { chromium } from "playwright-core";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { existsSync } from "node:fs";
import zlib from "node:zlib";

const args = process.argv.slice(2);
const modeIdx = args.indexOf("--mode");
const mode = modeIdx >= 0 && args[modeIdx + 1] ? args[modeIdx + 1] : "baseline";
const baseIdx = args.indexOf("--base");
const base = baseIdx >= 0 && args[baseIdx + 1] ? args[baseIdx + 1] : "http://127.0.0.1:3000";

const edgeCandidates = [
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
];
const edge = edgeCandidates.find((p) => existsSync(p));
if (!edge) {
  throw new Error("Microsoft Edge executable not found.");
}

const outDir = join("visual-review", mode);
const compareDir = join("visual-review", "compare");
await mkdir(outDir, { recursive: true });
if (mode === "after") {
  await mkdir(compareDir, { recursive: true });
}

// Minimal PNG decoder/encoder for zero-dependency RGB/RGBA diff checks
function readPngMetaAndCompare(bufA, bufB) {
  const exactEqual = bufA.equals(bufB);
  if (exactEqual) {
    return { exactEqual: true, byteDiffPct: 0, sizeA: bufA.length, sizeB: bufB.length };
  }
  const len = Math.max(bufA.length, bufB.length);
  const minLen = Math.min(bufA.length, bufB.length);
  let diffs = len - minLen;
  for (let i = 0; i < minLen; i++) {
    if (bufA[i] !== bufB[i]) diffs++;
  }
  return {
    exactEqual: false,
    byteDiffPct: Number(((diffs / len) * 100).toFixed(3)),
    sizeA: bufA.length,
    sizeB: bufB.length,
  };
}

// Decode simple non-interlaced 8-bit PNG into RGBA buffer for pixel diff
function paeth(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

function decodePng(buf) {
  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  const idat = [];
  while (offset < buf.length) {
    const length = buf.readUInt32BE(offset);
    const type = buf.subarray(offset + 4, offset + 8).toString("ascii");
    const data = buf.subarray(offset + 8, offset + 8 + length);
    offset += 12 + length;
    if (type === "IHDR") {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
    } else if (type === "IDAT") {
      idat.push(data);
    } else if (type === "IEND") {
      break;
    }
  }
  if (bitDepth !== 8 || (colorType !== 6 && colorType !== 2)) {
    return null;
  }
  const bpp = colorType === 6 ? 4 : 3;
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const stride = width * bpp;
  const pixels = Buffer.alloc(width * height * 4);
  const prevRow = Buffer.alloc(stride);
  const curRow = Buffer.alloc(stride);
  let pos = 0;
  for (let y = 0; y < height; y++) {
    const filter = raw[pos++];
    raw.copy(curRow, 0, pos, pos + stride);
    pos += stride;
    for (let x = 0; x < stride; x++) {
      const left = x >= bpp ? curRow[x - bpp] : 0;
      const up = prevRow[x];
      const upLeft = x >= bpp ? prevRow[x - bpp] : 0;
      if (filter === 1) curRow[x] = (curRow[x] + left) & 0xff;
      else if (filter === 2) curRow[x] = (curRow[x] + up) & 0xff;
      else if (filter === 3) curRow[x] = (curRow[x] + ((left + up) >> 1)) & 0xff;
      else if (filter === 4) curRow[x] = (curRow[x] + paeth(left, up, upLeft)) & 0xff;
    }
    for (let x = 0; x < width; x++) {
      const si = x * bpp;
      const di = (y * width + x) * 4;
      pixels[di] = curRow[si];
      pixels[di + 1] = curRow[si + 1];
      pixels[di + 2] = curRow[si + 2];
      pixels[di + 3] = bpp === 4 ? curRow[si + 3] : 255;
    }
    curRow.copy(prevRow);
  }
  return { width, height, pixels };
}

function pixelDiff(bufA, bufB) {
  const a = decodePng(bufA);
  const b = decodePng(bufB);
  if (!a || !b) return readPngMetaAndCompare(bufA, bufB);
  if (a.width !== b.width || a.height !== b.height) {
    return {
      exactEqual: false,
      dimensionMismatch: true,
      sizeA: `${a.width}x${a.height}`,
      sizeB: `${b.width}x${b.height}`,
    };
  }
  let diffPixels = 0;
  let maxChannelDelta = 0;
  const total = a.width * a.height;
  for (let i = 0; i < total * 4; i += 4) {
    const dr = Math.abs(a.pixels[i] - b.pixels[i]);
    const dg = Math.abs(a.pixels[i + 1] - b.pixels[i + 1]);
    const db = Math.abs(a.pixels[i + 2] - b.pixels[i + 2]);
    const maxD = Math.max(dr, dg, db);
    if (maxD > 2) diffPixels++;
    if (maxD > maxChannelDelta) maxChannelDelta = maxD;
  }
  return {
    exactEqual: diffPixels === 0,
    dimensions: `${a.width}x${a.height}`,
    diffPixels,
    totalPixels: total,
    diffPct: Number(((diffPixels / total) * 100).toFixed(4)),
    maxChannelDelta,
  };
}

const browser = await chromium.launch({ executablePath: edge, headless: true });

async function collectHealth(page) {
  const errors = [];
  const failedRequests = [];
  const warnings = [];
  page.on("console", (msg) => {
    const txt = msg.text();
    if (msg.type() === "error") errors.push(txt.slice(0, 300));
    if (msg.type() === "warning" && /hydration|mismatch|did not match/i.test(txt)) {
      warnings.push(txt.slice(0, 300));
    }
  });
  page.on("pageerror", (err) => errors.push(String(err).slice(0, 300)));
  page.on("response", (res) => {
    if (res.status() >= 400 && !res.url().includes("favicon")) {
      failedRequests.push(`${res.status()} ${res.url()}`);
    }
  });
  return { errors, failedRequests, warnings };
}

async function auditLayout(page) {
  return page.evaluate(() => {
    const width = document.documentElement.clientWidth;
    const scrollWidth = document.documentElement.scrollWidth;
    const overflowEls = [];
    for (const el of document.querySelectorAll("body *")) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      if (r.right > width + 1 || r.left < -1) {
        const cs = getComputedStyle(el);
        if (cs.visibility === "hidden" || cs.opacity === "0") continue;
        overflowEls.push({
          tag: el.tagName.toLowerCase(),
          cls: String(el.className || "").slice(0, 80),
          left: Math.round(r.left),
          right: Math.round(r.right),
        });
      }
    }
    const zeroOpacitySections = [];
    for (const el of document.querySelectorAll("section, footer, article, h1, h2")) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      if (parseFloat(getComputedStyle(el).opacity) === 0) {
        zeroOpacitySections.push({
          tag: el.tagName.toLowerCase(),
          id: el.id || "",
          cls: String(el.className || "").slice(0, 60),
        });
      }
    }
    return {
      clientWidth: width,
      scrollWidth,
      hasHorizontalOverflow: scrollWidth > width + 1,
      overflowSample: overflowEls.slice(0, 10),
      zeroOpacitySections,
      hasLenisClass: document.documentElement.classList.contains("lenis"),
      isLight: document.documentElement.classList.contains("light"),
      motionPaused: document.documentElement.dataset.motionPaused ?? null,
    };
  });
}

async function desktopSnapshot(page, route, width, height) {
  await page.goto(`${base}${route}`, { waitUntil: "networkidle" });
  await page.evaluate(async () => {
    await document.fonts?.ready;
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(350);
  const layout = await auditLayout(page);
  const domDigest = await page.evaluate(() => {
    const els = Array.from(document.querySelectorAll("header, main, main section, footer, nav"));
    return els.map((el) => {
      const r = el.getBoundingClientRect();
      return {
        tag: el.tagName.toLowerCase(),
        id: el.id || "",
        cls: String(el.className || "").slice(0, 50),
        x: Math.round(r.x),
        y: Math.round(r.y),
        w: Math.round(r.width),
        h: Math.round(r.height),
        inlineTransform: el.style?.transform || "",
      };
    });
  });
  const slug = route === "/" ? "home" : route.replaceAll("/", "_").replace(/^_/, "");
  const fileName = `desktop-${width}x${height}-${slug}.png`;
  const path = join(outDir, fileName);
  await page.screenshot({ path, fullPage: true });
  return { fileName, path, layout, domDigest };
}

const report = { mode, base, timestamp: new Date().toISOString(), desktop: {}, tablet: {}, mobile: {}, reducedMotion: {}, diffs: {}, frameAudit: null };

try {
  // 1. Desktop Parity Checks (1280x900 & 1440x900, deterministic reducedMotion: "reduce")
  for (const vp of [{ width: 1280, height: 900 }, { width: 1440, height: 900 }]) {
    const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, reducedMotion: "reduce" });
    const page = await ctx.newPage();
    const health = await collectHealth(page);
    for (const route of ["/", "/projects", "/about"]) {
      const snap = await desktopSnapshot(page, route, vp.width, vp.height);
      const key = `${vp.width}x${vp.height}:${route}`;
      report.desktop[key] = { ...snap.layout, domCount: snap.domDigest.length, consoleErrors: health.errors.length, failedRequests: health.failedRequests.length };
      await writeFile(join(outDir, snap.fileName.replace(".png", ".json")), JSON.stringify(snap.domDigest, null, 2));
      if (mode === "after") {
        const basePng = join("visual-review", "baseline", snap.fileName);
        if (existsSync(basePng)) {
          const [bufA, bufB] = await Promise.all([readFile(basePng), readFile(snap.path)]);
          report.diffs[key] = pixelDiff(bufA, bufB);
        }
      }
    }
    report.desktop[`${vp.width}x${vp.height}:health`] = health;
    await ctx.close();
  }

  // 2. Tablet Band Check (769–879px stays untouched — no Lenis class!)
  {
    const ctx = await browser.newContext({ viewport: { width: 820, height: 1024 }, deviceScaleFactor: 1, reducedMotion: "no-preference" });
    const page = await ctx.newPage();
    await page.goto(`${base}/`, { waitUntil: "networkidle" });
    await page.waitForTimeout(300);
    report.tablet["820x1024:/"] = await auditLayout(page);
    await ctx.close();
  }

  // 3. Mobile Cinematic Checks (390x844 normal motion — default first-visit theme)
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, reducedMotion: "no-preference" });
    const page = await ctx.newPage();
    const health = await collectHealth(page);

    await page.goto(`${base}/`, { waitUntil: "networkidle" });
    await page.evaluate(async () => {
      await document.fonts?.ready;
    });
    await page.waitForTimeout(950);
    await page.screenshot({ path: join(outDir, "mobile-390-home-hero.png") });

    // Scroll step-by-step to trigger all ScrollTriggers & audit frames
    const frameAudit = await page.evaluate(async () => {
      const scrollHeight = Math.max(document.documentElement.scrollHeight - window.innerHeight, 0);
      const frameTimes = [];
      let last = performance.now();
      let rafId = 0;
      let longTasks = 0;
      let obs = null;
      try {
        obs = new PerformanceObserver((list) => {
          for (const e of list.getEntries()) {
            if (e.duration > 50) longTasks++;
          }
        });
        obs.observe({ entryTypes: ["longtask"] });
      } catch {}

      const tick = (now) => {
        frameTimes.push(now - last);
        last = now;
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);

      const start = performance.now();
      const duration = 1800;
      await new Promise((resolve) => {
        const step = () => {
          const p = Math.min(1, (performance.now() - start) / duration);
          window.scrollTo(0, Math.round(scrollHeight * p));
          if (p < 1) requestAnimationFrame(step);
          else resolve();
        };
        requestAnimationFrame(step);
      });

      await new Promise((r) => setTimeout(r, 450));
      cancelAnimationFrame(rafId);
      obs?.disconnect();

      const sorted = [...frameTimes].sort((a, b) => a - b);
      const p95 = sorted[Math.max(0, Math.ceil(sorted.length * 0.95) - 1)] || 0;
      const slowPct = (frameTimes.filter((t) => t > 20).length / Math.max(1, frameTimes.length)) * 100;
      const avg = frameTimes.reduce((s, v) => s + v, 0) / Math.max(1, frameTimes.length);
      return {
        fps: Math.round(1000 / Math.max(1, avg)),
        p95FrameTimeMs: Number(p95.toFixed(2)),
        slowFramesPercent: Number(slowPct.toFixed(2)),
        longTasksCount: obs ? longTasks : null,
        samples: frameTimes.length,
      };
    });
    report.frameAudit = frameAudit;

    // Wait for reveals to settle, capture full-page & mid-sections
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);
    // Scroll quickly through to ensure `once: true` triggers everywhere before full-page screenshot
    const maxY = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
    for (let y = 0; y <= maxY; y += 520) {
      await page.evaluate((pos) => window.scrollTo(0, pos), y);
      await page.waitForTimeout(180);
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(450);

    const homeAudit = await auditLayout(page);
    const headingInfo = await page.evaluate(() => {
      const h1 = document.querySelector("#m-landing-name");
      return h1 ? { text: h1.textContent?.trim(), ariaLabel: h1.getAttribute("aria-label"), opacity: getComputedStyle(h1).opacity } : null;
    });
    await page.screenshot({ path: join(outDir, "mobile-390-home-full.png"), fullPage: true });
    report.mobile["390:/"] = { ...homeAudit, headingInfo };

    // Capture section shots at 390x844
    for (const [label, sel] of [["about", "#m-about-title"], ["work", "#m-work-title"], ["contact", "#m-contact-title"]]) {
      const exists = await page.locator(sel).count();
      if (exists) {
        await page.locator(sel).scrollIntoViewIfNeeded();
        await page.waitForTimeout(380);
        await page.screenshot({ path: join(outDir, `mobile-390-home-${label}.png`) });
      }
    }

    // Subpages at 390x844
    for (const route of ["/portfolio", "/projects", "/projects/contextos", "/blog", "/about"]) {
      await page.goto(`${base}${route}`, { waitUntil: "networkidle" });
      await page.evaluate(async () => {
        await document.fonts?.ready;
      });
      await page.waitForTimeout(650);
      const maxSubY = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
      for (let y = 0; y <= maxSubY; y += 520) {
        await page.evaluate((pos) => window.scrollTo(0, pos), y);
        await page.waitForTimeout(120);
      }
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(300);
      const slug = route.replaceAll("/", "_").replace(/^_/, "");
      report.mobile[`390:${route}`] = await auditLayout(page);
      await page.screenshot({ path: join(outDir, `mobile-390-${slug}.png`), fullPage: true });
    }

    // Test sheet open + decorative pause toggle in `after` mode
    if (mode === "after") {
      await page.goto(`${base}/`, { waitUntil: "networkidle" });
      await page.waitForTimeout(450);
      const menuBtn = page.getByRole("button", { name: /Open full navigation sheet/i });
      if (await menuBtn.count()) {
        await menuBtn.click();
        await page.waitForTimeout(350);
        await page.screenshot({ path: join(outDir, "mobile-390-sheet-open.png") });
        const pauseBtn = page.getByRole("button", { name: /decorative motion/i });
        let toggled = false;
        if (await pauseBtn.count()) {
          await pauseBtn.click();
          await page.waitForTimeout(120);
          toggled = await page.evaluate(() => document.documentElement.dataset.motionPaused === "true");
        }
        await page.keyboard.press("Escape");
        await page.waitForTimeout(300);
        report.mobile["sheetAndPause"] = { pauseBtnPresent: (await pauseBtn.count()) > 0, pauseToggledTrue: toggled };
      }
    }

    report.mobile.health = health;
    await ctx.close();
  }

  // 4. Mobile width sweep (320, 360, 430, 768)
  for (const w of [320, 360, 430, 768]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: w <= 430 ? 780 : 1024 }, deviceScaleFactor: 1, reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await page.goto(`${base}/`, { waitUntil: "networkidle" });
    await page.waitForTimeout(350);
    report.mobile[`${w}:/`] = await auditLayout(page);
    if (w === 320 || w === 768) {
      await page.screenshot({ path: join(outDir, `mobile-${w}-home-full.png`), fullPage: true });
    }
    await ctx.close();
  }

  // 5. Reduced-motion & runtime media toggle check at 390x844
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, reducedMotion: "reduce" });
    const page = await ctx.newPage();
    const health = await collectHealth(page);
    await page.goto(`${base}/`, { waitUntil: "networkidle" });
    await page.waitForTimeout(450);
    report.reducedMotion["initialReduce"] = await auditLayout(page);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.waitForTimeout(450);
    report.reducedMotion["toggledNoPreference"] = await auditLayout(page);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.waitForTimeout(450);
    report.reducedMotion["toggledBackReduce"] = await auditLayout(page);
    report.reducedMotion.health = health;
    await ctx.close();
  }
} finally {
  await browser.close();
}

await writeFile(join(outDir, "report.json"), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
