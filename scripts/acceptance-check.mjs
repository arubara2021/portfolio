import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
import net from "node:net";
import path from "node:path";

const EDGE_PATH =
  process.env.EDGE_PATH ??
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";

const ROUTES = [
  "/",
  "/portfolio",
  "/projects",
  "/projects/contextos",
  "/projects/codeguardian",
  "/projects/verity",
  "/projects/rag-engineering-playbook",
  "/blog",
  "/about",
];

const DESKTOP_VIEWPORTS = [
  { name: "desktop-1280", width: 1280, height: 900, fullAudit: true },
  { name: "desktop-1440", width: 1440, height: 900, fullAudit: false },
];

const MOBILE_VIEWPORTS = [
  { name: "mobile-320", width: 320, height: 720, fullAudit: false },
  { name: "mobile-375", width: 375, height: 812, fullAudit: true },
];

const args = process.argv.slice(2);
const baseUrlArg = args.find((a) => a.startsWith("--base-url="))?.split("=")[1];
const jsonOutput = args.includes("--json");

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on("error", reject);
    srv.listen(0, "127.0.0.1", () => {
      const address = srv.address();
      const port = typeof address === "object" && address ? address.port : 3099;
      srv.close(() => resolve(port));
    });
  });
}

async function waitForServer(url, timeoutMs = 30000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // Server still booting
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Timed out waiting for production server at ${url}`);
}

async function startNextServer() {
  const port = await getFreePort();
  const nextBin = path.resolve("node_modules/next/dist/bin/next");
  const child = spawn(
    process.execPath,
    [nextBin, "start", "-p", String(port), "-H", "127.0.0.1"],
    {
      stdio: ["ignore", "pipe", "pipe"],
      env: { ...process.env, NODE_ENV: "production" },
    },
  );

  let stderrBuf = "";
  child.stderr.on("data", (chunk) => {
    stderrBuf += chunk.toString();
  });

  const url = `http://127.0.0.1:${port}`;
  try {
    await waitForServer(url, 30000);
  } catch (err) {
    killProcessTree(child);
    throw new Error(`${err.message}\n${stderrBuf.slice(-1500)}`);
  }

  return {
    url,
    stop: () => killProcessTree(child),
  };
}

function killProcessTree(child) {
  if (!child || child.killed) return;
  if (process.platform === "win32" && child.pid) {
    spawn("taskkill", ["/pid", String(child.pid), "/t", "/f"], {
      stdio: "ignore",
    });
  } else {
    child.kill("SIGTERM");
  }
}

function attachIssueTracker(page) {
  const issues = [];
  page.on("console", (msg) => {
    const type = msg.type();
    const text = msg.text();
    if (type === "error") {
      issues.push({ type: "console.error", text: text.slice(0, 400) });
    } else if (
      type === "warning" &&
      /hydration|did not match|mismatch/i.test(text)
    ) {
      issues.push({ type: "hydration.warning", text: text.slice(0, 400) });
    }
  });
  page.on("pageerror", (err) => {
    issues.push({ type: "pageerror", text: String(err).slice(0, 400) });
  });
  return issues;
}

async function gotoAndSettle(page, url, waitMs = 350) {
  await page.goto(url, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts?.ready);
  await page.waitForTimeout(waitMs);
}

async function checkHorizontalOverflow(page) {
  return page.evaluate(() => {
    const docClient = document.documentElement.clientWidth;
    const docScroll = document.documentElement.scrollWidth;
    const bodyScroll = document.body.scrollWidth;
    const offenders = [];

    if (docScroll > docClient || bodyScroll > docClient) {
      for (const el of document.querySelectorAll("body *")) {
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) continue;
        if (rect.right > docClient + 1 || rect.left < -1) {
          offenders.push({
            tag: el.tagName.toLowerCase(),
            cls: String(el.className).slice(0, 100),
            left: Math.round(rect.left),
            right: Math.round(rect.right),
            text: (el.textContent ?? "").trim().slice(0, 40),
          });
          if (offenders.length >= 10) break;
        }
      }
    }

    return {
      ok: docScroll <= docClient && bodyScroll <= docClient,
      docClient,
      docScroll,
      bodyScroll,
      offenders,
    };
  });
}

async function auditLiquidGlass(page, { allowlistSelectors }) {
  return page.evaluate((allowlist) => {
    const isVisible = (el) => {
      const s = getComputedStyle(el);
      if (s.display === "none" || s.visibility === "hidden" || s.opacity === "0") {
        return false;
      }
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    };

    const getBackdrop = (el) => {
      const s = getComputedStyle(el);
      return {
        bf: s.backdropFilter || "none",
        wbf: s.webkitBackdropFilter || "none",
      };
    };

    const allowlistResults = [];
    for (const sel of allowlist) {
      const els = Array.from(document.querySelectorAll(sel)).filter(isVisible);
      if (els.length === 0) {
        allowlistResults.push({ sel, present: false, ok: false, reason: "missing or hidden" });
        continue;
      }
      for (const el of els) {
        const { bf, wbf } = getBackdrop(el);
        const hasGlass = bf !== "none" || wbf !== "none";
        allowlistResults.push({
          sel,
          present: true,
          ok: hasGlass,
          bf,
          wbf,
        });
      }
    }

    const legacyClasses = Array.from(
      document.querySelectorAll(".m-glass-pill, .m-social-glass"),
    ).map((el) => ({
      tag: el.tagName.toLowerCase(),
      cls: String(el.className),
    }));

    const buttonDenylistFailures = [];
    const buttonLike = Array.from(
      document.querySelectorAll(
        [
          "button",
          ".action-primary",
          ".action-text",
          ".copy-email-btn",
          ".header-contact",
          ".landing-social-link",
          ".portrait-seed-btn",
          ".archive-filter-btn",
          ".blog-tag-link",
          ".blog-rss-link",
          ".code-block-copy",
          ".verification-slot",
          ".verification-step-btn",
          ".diagram-pill",
          ".rag-plane-trigger",
          ".m-btn-fill",
          ".m-roll-link",
          ".m-cinema-mode-btn",
          ".m-cinema-reseed",
          ".m-sim-tab",
          ".m-sim-run",
          ".m-chip-btn",
          ".m-copy-link",
          ".m-scrubber-btn",
          ".m-loop-toggle",
          ".m-deck-arrow",
          ".m-pill-menu-btn",
          ".m-sheet-close",
          ".m-chip-link",
          ".m-social-pill",
          ".m-social-chip",
          ".m-sheet-social-chip",
          ".theme-toggle",
        ].join(", "),
      ),
    );

    const seen = new Set();
    for (const el of buttonLike) {
      if (seen.has(el)) continue;
      seen.add(el);
      if (!isVisible(el)) continue;
      if (el.classList.contains("m-glass-hud-icon")) continue;

      const { bf, wbf } = getBackdrop(el);
      if (bf !== "none" || wbf !== "none") {
        buttonDenylistFailures.push({
          tag: el.tagName.toLowerCase(),
          cls: String(el.className).slice(0, 120),
          text: (el.textContent ?? "").trim().slice(0, 40),
          bf,
          wbf,
        });
      }
    }

    const cardDenylistFailures = [];
    const cardSelectors = [
      ".landing-work-card",
      ".m-deck-card",
      ".m-archive-card",
      ".m-sim-card",
      ".m-edu-card",
      ".m-proof-card",
      ".project-card",
      ".post-row",
      ".article-sibling-card",
      ".landing-dock-active",
      ".m-pill-active-bg",
    ];
    for (const el of document.querySelectorAll(cardSelectors.join(", "))) {
      if (!isVisible(el)) continue;
      const { bf, wbf } = getBackdrop(el);
      if (bf !== "none" || wbf !== "none") {
        cardDenylistFailures.push({
          tag: el.tagName.toLowerCase(),
          cls: String(el.className).slice(0, 120),
          bf,
          wbf,
        });
      }
    }

    return {
      allowlistResults,
      legacyClasses,
      buttonDenylistFailures,
      cardDenylistFailures,
    };
  }, allowlistSelectors);
}

async function auditSmallTextTypography(page) {
  return page.evaluate(() => {
    const violations = [];
    const all = document.querySelectorAll("body *");
    for (const el of all) {
      if (el instanceof SVGElement || el.closest("svg")) continue;
      if (el.classList.contains("sr-only") || el.closest(".sr-only")) continue;
      if (el.closest("[inert]")) continue;

      const hasDirectText = Array.from(el.childNodes).some(
        (n) => n.nodeType === Node.TEXT_NODE && (n.textContent ?? "").trim().length > 0,
      );
      if (!hasDirectText) continue;

      const s = getComputedStyle(el);
      if (s.display === "none" || s.visibility === "hidden" || s.opacity === "0") {
        continue;
      }
      const r = el.getBoundingClientRect();
      if (r.width <= 1 || r.height <= 1) continue;

      const fs = parseFloat(s.fontSize);
      if (Number.isFinite(fs) && fs < 11.99) {
        violations.push({
          tag: el.tagName.toLowerCase(),
          cls: String(el.className).slice(0, 120),
          fontSize: `${fs}px`,
          text: (el.textContent ?? "").trim().slice(0, 50),
        });
      }
    }
    return violations;
  });
}

async function auditMobileTouchTargets(page) {
  return page.evaluate(() => {
    const failures = [];
    const selector = [
      "button",
      ".m-btn-fill",
      ".m-pill-tab",
      ".m-chip-link",
      ".m-social-pill",
      ".m-social-chip",
    ].join(", ");

    const seen = new Set();
    for (const el of document.querySelectorAll(selector)) {
      if (seen.has(el)) continue;
      seen.add(el);
      if (el.classList.contains("sr-only") || el.closest(".sr-only")) continue;
      if (el.closest("[inert]") || el.getAttribute("aria-hidden") === "true") continue;

      const s = getComputedStyle(el);
      if (s.display === "none" || s.visibility === "hidden" || s.opacity === "0") {
        continue;
      }
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;

      let effW = rect.width;
      let effH = rect.height;

      const after = getComputedStyle(el, "::after");
      if (
        after.content &&
        after.content !== "none" &&
        (after.position === "absolute" || after.position === "fixed")
      ) {
        const aw = parseFloat(after.width);
        const ah = parseFloat(after.height);
        if (Number.isFinite(aw) && aw > 0) effW = Math.max(effW, aw);
        if (Number.isFinite(ah) && ah > 0) effH = Math.max(effH, ah);
      }

      if (effW < 43.5 || effH < 43.5) {
        failures.push({
          tag: el.tagName.toLowerCase(),
          cls: String(el.className).slice(0, 100),
          label: (el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 40),
          rectW: Math.round(rect.width),
          rectH: Math.round(rect.height),
          effW: Math.round(effW),
          effH: Math.round(effH),
        });
      }
    }
    return failures;
  });
}

async function auditButtonMotion(page, selectors) {
  return page.evaluate((sels) => {
    const missingMotion = [];
    const checked = [];
    for (const sel of sels) {
      const els = Array.from(document.querySelectorAll(sel)).filter((el) => {
        const s = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        return s.display !== "none" && s.visibility !== "hidden" && r.width > 0 && r.height > 0;
      });
      if (els.length === 0) continue;
      const el = els[0];
      const s = getComputedStyle(el);
      const durations = s.transitionDuration
        .split(",")
        .map((d) => parseFloat(d.trim()) || 0);
      const maxDur = Math.max(0, ...durations);
      checked.push({ sel, transitionDuration: s.transitionDuration, maxDur });
      if (maxDur <= 0) {
        missingMotion.push({ sel, transitionDuration: s.transitionDuration });
      }
    }
    return { checked, missingMotion };
  }, selectors);
}

function assert(cond, message) {
  if (!cond) {
    throw new Error(message);
  }
}

async function main() {
  const results = [];
  let server = null;
  let browser = null;

  async function runCheck(name, fn) {
    const start = Date.now();
    try {
      const detail = await fn();
      const ms = Date.now() - start;
      results.push({ name, status: "PASS", ms, detail });
      if (!jsonOutput) console.log(`PASS [${ms}ms] ${name}`);
    } catch (err) {
      const ms = Date.now() - start;
      results.push({ name, status: "FAIL", ms, error: err.message });
      if (!jsonOutput) console.error(`FAIL [${ms}ms] ${name}: ${err.message}`);
    }
  }

  try {
    const baseUrl = baseUrlArg ?? (server = await startNextServer()).url;
    if (!jsonOutput) console.log(`Target server: ${baseUrl}`);

    browser = await chromium.launch({
      executablePath: EDGE_PATH,
      headless: true,
    });

    // -----------------------------------------------------------------------
    // A. Light Mode Default, Theme Toggle & Hydration Safety
    // -----------------------------------------------------------------------
    await runCheck("A1. Desktop light-mode default + theme toggle + zero hydration errors", async () => {
      const ctx = await browser.newContext({
        viewport: { width: 1280, height: 900 },
        colorScheme: "light",
        reducedMotion: "no-preference",
      });
      const page = await ctx.newPage();
      const issues = attachIssueTracker(page);
      try {
        await gotoAndSettle(page, `${baseUrl}/`);
        const initial = await page.evaluate(() => ({
          hasLight: document.documentElement.classList.contains("light"),
          stored: localStorage.getItem("arun-theme"),
          bodyBg: getComputedStyle(document.body).backgroundColor,
        }));
        assert(initial.hasLight === true, `Expected .light on <html>, got ${JSON.stringify(initial)}`);
        assert(
          initial.bodyBg === "rgb(250, 249, 247)",
          `Expected light canvas rgb(250, 249, 247), got ${initial.bodyBg}`,
        );

        await page.locator(".landing-dock .theme-toggle").click();
        await page.waitForTimeout(300);
        const dark = await page.evaluate(() => ({
          hasLight: document.documentElement.classList.contains("light"),
          stored: localStorage.getItem("arun-theme"),
          bodyBg: getComputedStyle(document.body).backgroundColor,
        }));
        assert(dark.hasLight === false, "Expected .light removed after toggling to dark");
        assert(dark.stored === "dark", `Expected stored theme 'dark', got ${dark.stored}`);
        assert(dark.bodyBg === "rgb(8, 8, 10)", `Expected dark canvas rgb(8, 8, 10), got ${dark.bodyBg}`);

        await page.locator(".landing-dock .theme-toggle").click();
        await page.waitForTimeout(300);
        const backLight = await page.evaluate(() => ({
          hasLight: document.documentElement.classList.contains("light"),
          stored: localStorage.getItem("arun-theme"),
          bodyBg: getComputedStyle(document.body).backgroundColor,
        }));
        assert(backLight.hasLight === true, "Expected .light restored on second toggle");
        assert(backLight.stored === "light", `Expected stored theme 'light', got ${backLight.stored}`);
        assert(
          backLight.bodyBg === "rgb(250, 249, 247)",
          `Expected light canvas restored, got ${backLight.bodyBg}`,
        );
        assert(issues.length === 0, `Runtime/hydration issues: ${JSON.stringify(issues)}`);
      } finally {
        await ctx.close();
      }
    });

    await runCheck("A2. Mobile light-mode default + theme toggle + zero hydration errors", async () => {
      const ctx = await browser.newContext({
        viewport: { width: 375, height: 812 },
        colorScheme: "light",
        reducedMotion: "no-preference",
      });
      const page = await ctx.newPage();
      const issues = attachIssueTracker(page);
      try {
        await gotoAndSettle(page, `${baseUrl}/`);
        const initial = await page.evaluate(() => ({
          hasLight: document.documentElement.classList.contains("light"),
          bodyBg: getComputedStyle(document.body).backgroundColor,
        }));
        assert(initial.hasLight === true, `Expected .light on <html>, got ${JSON.stringify(initial)}`);
        assert(
          initial.bodyBg === "rgb(250, 249, 247)",
          `Expected light canvas rgb(250, 249, 247), got ${initial.bodyBg}`,
        );

        await page.locator(".m-command-pill .theme-toggle").click();
        await page.waitForTimeout(300);
        const dark = await page.evaluate(() => ({
          hasLight: document.documentElement.classList.contains("light"),
          bodyBg: getComputedStyle(document.body).backgroundColor,
        }));
        assert(dark.hasLight === false, "Expected mobile toggle to switch to dark mode");
        assert(dark.bodyBg === "rgb(8, 8, 10)", `Expected dark canvas, got ${dark.bodyBg}`);

        await page.locator(".m-command-pill .theme-toggle").click();
        await page.waitForTimeout(300);
        const backLight = await page.evaluate(() => ({
          hasLight: document.documentElement.classList.contains("light"),
          bodyBg: getComputedStyle(document.body).backgroundColor,
        }));
        assert(backLight.hasLight === true, "Expected mobile toggle back to light mode");
        assert(issues.length === 0, `Runtime/hydration issues: ${JSON.stringify(issues)}`);
      } finally {
        await ctx.close();
      }
    });

    // -----------------------------------------------------------------------
    // B. Routes x Viewports Matrix (Overflow, Glass, Small Text, Touch Targets)
    // -----------------------------------------------------------------------
    for (const vp of DESKTOP_VIEWPORTS) {
      await runCheck(`B. Desktop (${vp.name}) routes audit`, async () => {
        const ctx = await browser.newContext({
          viewport: { width: vp.width, height: vp.height },
          colorScheme: "light",
        });
        const page = await ctx.newPage();
        const issues = attachIssueTracker(page);
        try {
          for (const route of ROUTES) {
            await gotoAndSettle(page, `${baseUrl}${route}`, 300);
            const ov = await checkHorizontalOverflow(page);
            assert(
              ov.ok,
              `${route} @ ${vp.width}px overflow: scrollWidth=${ov.docScroll} clientWidth=${ov.docClient} offenders=${JSON.stringify(ov.offenders)}`,
            );

            if (vp.fullAudit) {
              const allowlist =
                route === "/"
                  ? [".landing-dock", ".m-glass-hud-chip", ".m-glass-hud-icon"]
                  : [];
              const glass = await auditLiquidGlass(page, { allowlistSelectors: allowlist });
              for (const item of glass.allowlistResults) {
                assert(item.ok, `${route} allowlist glass failure: ${JSON.stringify(item)}`);
              }
              assert(
                glass.legacyClasses.length === 0,
                `${route} legacy glass classes found: ${JSON.stringify(glass.legacyClasses)}`,
              );
              assert(
                glass.buttonDenylistFailures.length === 0,
                `${route} regular buttons with backdropFilter: ${JSON.stringify(glass.buttonDenylistFailures)}`,
              );
              assert(
                glass.cardDenylistFailures.length === 0,
                `${route} cards/droplets with backdropFilter: ${JSON.stringify(glass.cardDenylistFailures)}`,
              );

              const smallText = await auditSmallTextTypography(page);
              assert(
                smallText.length === 0,
                `${route} desktop sub-12px text: ${JSON.stringify(smallText.slice(0, 10))}`,
              );
            }
          }

          if (vp.fullAudit) {
            // Check CodeGuardian 11-slot rail at 960px intermediate width as well
            await page.setViewportSize({ width: 960, height: 900 });
            await gotoAndSettle(page, `${baseUrl}/projects/codeguardian`, 250);
            const ov960 = await checkHorizontalOverflow(page);
            assert(
              ov960.ok,
              `/projects/codeguardian @ 960px overflow: ${JSON.stringify(ov960)}`,
            );
          }

          assert(issues.length === 0, `Runtime/hydration issues: ${JSON.stringify(issues)}`);
        } finally {
          await ctx.close();
        }
      });
    }

    for (const vp of MOBILE_VIEWPORTS) {
      await runCheck(`B. Mobile (${vp.name}) routes audit`, async () => {
        const ctx = await browser.newContext({
          viewport: { width: vp.width, height: vp.height },
          colorScheme: "light",
        });
        const page = await ctx.newPage();
        const issues = attachIssueTracker(page);
        try {
          for (const route of ROUTES) {
            await gotoAndSettle(page, `${baseUrl}${route}`, 300);
            const ov = await checkHorizontalOverflow(page);
            assert(
              ov.ok,
              `${route} @ ${vp.width}px overflow: scrollWidth=${ov.docScroll} clientWidth=${ov.docClient} offenders=${JSON.stringify(ov.offenders)}`,
            );

            if (vp.fullAudit) {
              const allowlist =
                route === "/"
                  ? [".m-command-pill", ".m-glass-hud-chip", ".m-glass-hud-icon"]
                  : [".m-command-pill"];
              const glass = await auditLiquidGlass(page, { allowlistSelectors: allowlist });
              for (const item of glass.allowlistResults) {
                assert(item.ok, `${route} mobile allowlist glass failure: ${JSON.stringify(item)}`);
              }
              assert(
                glass.legacyClasses.length === 0,
                `${route} mobile legacy glass classes found: ${JSON.stringify(glass.legacyClasses)}`,
              );
              assert(
                glass.buttonDenylistFailures.length === 0,
                `${route} mobile regular buttons with backdropFilter: ${JSON.stringify(glass.buttonDenylistFailures)}`,
              );
              assert(
                glass.cardDenylistFailures.length === 0,
                `${route} mobile cards/droplets with backdropFilter: ${JSON.stringify(glass.cardDenylistFailures)}`,
              );

              const smallText = await auditSmallTextTypography(page);
              assert(
                smallText.length === 0,
                `${route} mobile sub-12px text: ${JSON.stringify(smallText.slice(0, 10))}`,
              );

              const touchFailures = await auditMobileTouchTargets(page);
              assert(
                touchFailures.length === 0,
                `${route} mobile touch targets <44px: ${JSON.stringify(touchFailures.slice(0, 10))}`,
              );
            } else if (vp.width === 320) {
              const touchFailures = await auditMobileTouchTargets(page);
              assert(
                touchFailures.length === 0,
                `${route} @ 320px mobile touch targets <44px: ${JSON.stringify(touchFailures.slice(0, 10))}`,
              );
            }
          }

          if (vp.fullAudit) {
            // Verify .m-sheet-panel glass when open on /
            await gotoAndSettle(page, `${baseUrl}/`, 250);
            await page.locator(".m-pill-menu-btn").click();
            await page.locator(".m-sheet-panel").waitFor({ state: "visible", timeout: 4000 });
            await page.waitForTimeout(250);
            const sheetGlass = await auditLiquidGlass(page, {
              allowlistSelectors: [".m-sheet-panel"],
            });
            assert(
              sheetGlass.allowlistResults.every((r) => r.ok),
              `Mobile sheet panel glass failure: ${JSON.stringify(sheetGlass.allowlistResults)}`,
            );
            assert(
              sheetGlass.buttonDenylistFailures.length === 0,
              `Mobile sheet buttons with backdropFilter: ${JSON.stringify(sheetGlass.buttonDenylistFailures)}`,
            );
            await page.locator(".m-sheet-close").click();
            await page.locator(".m-sheet-panel").waitFor({ state: "hidden", timeout: 4000 });

            // Verify .m-reader-progress-pill on a published blog post if one exists
            await gotoAndSettle(page, `${baseUrl}/blog`, 250);
            const firstPostHref = await page
              .locator('a[href^="/blog/"]:not([href="/blog/rss.xml"])')
              .first()
              .getAttribute("href")
              .catch(() => null);
            if (firstPostHref) {
              await gotoAndSettle(page, `${baseUrl}${firstPostHref}`, 300);
              await page.evaluate(() => {
                const max = document.documentElement.scrollHeight - window.innerHeight;
                if (max > 100) window.scrollTo(0, Math.round(max * 0.4));
              });
              await page.waitForTimeout(250);
              const hasPill = (await page.locator(".m-reader-progress-pill").count()) > 0;
              if (hasPill) {
                const pillGlass = await auditLiquidGlass(page, {
                  allowlistSelectors: [".m-reader-progress-pill"],
                });
                assert(
                  pillGlass.allowlistResults.every((r) => r.ok),
                  `Reader progress pill glass failure: ${JSON.stringify(pillGlass.allowlistResults)}`,
                );
              }
            }
          }

          assert(issues.length === 0, `Runtime/hydration issues: ${JSON.stringify(issues)}`);
        } finally {
          await ctx.close();
        }
      });
    }

    // -----------------------------------------------------------------------
    // C. Interactive Controls & Button Motion (Desktop & Mobile)
    // -----------------------------------------------------------------------
    await runCheck("C1. Desktop interactive controls & button transitions", async () => {
      const ctx = await browser.newContext({
        viewport: { width: 1280, height: 900 },
        colorScheme: "light",
        permissions: ["clipboard-read", "clipboard-write"],
      });
      const page = await ctx.newPage();
      const issues = attachIssueTracker(page);
      try {
        // 1. Landing: Cinema Stage + CopyEmailButton + Button motion
        await gotoAndSettle(page, `${baseUrl}/`);
        const landingMotion = await auditButtonMotion(page, [
          ".landing-social-link",
          ".copy-email-btn",
          ".m-cinema-reseed",
        ]);
        assert(
          landingMotion.missingMotion.length === 0,
          `Missing desktop landing button motion: ${JSON.stringify(landingMotion.missingMotion)}`,
        );

        const memTab = page.getByRole("tab", { name: "Memory" });
        await memTab.click();
        assert((await memTab.getAttribute("aria-selected")) === "true", "Cinema Memory tab not selected");

        const verTab = page.getByRole("tab", { name: "Verify" });
        await verTab.click();
        assert((await verTab.getAttribute("aria-selected")) === "true", "Cinema Verify tab not selected");

        await page.getByRole("button", { name: "Recalibrate procedural seed" }).click();
        await page.waitForTimeout(200);

        const copyBtn = page.locator(".copy-email-btn").first();
        await copyBtn.click();
        await page.waitForTimeout(150);
        const copiedLabel = await copyBtn.getAttribute("aria-label");
        assert(
          copiedLabel === "Email address copied" || (await copyBtn.innerText()).includes("Copied"),
          `CopyEmailButton did not enter copied state: ${copiedLabel}`,
        );

        // 2. Portfolio button motion check
        await gotoAndSettle(page, `${baseUrl}/portfolio`);
        const portfolioMotion = await auditButtonMotion(page, [
          ".action-primary",
          ".header-contact",
        ]);
        assert(
          portfolioMotion.missingMotion.length === 0,
          `Missing desktop portfolio button motion: ${JSON.stringify(portfolioMotion.missingMotion)}`,
        );

        // 3. Projects archive filters
        await gotoAndSettle(page, `${baseUrl}/projects`);
        const archiveMotion = await auditButtonMotion(page, [".archive-filter-btn"]);
        assert(
          archiveMotion.missingMotion.length === 0,
          `Missing archive filter button motion: ${JSON.stringify(archiveMotion.missingMotion)}`,
        );
        const totalRows = await page.locator(".project-row").count();
        assert(totalRows >= 4, `Expected >=4 project rows initially, got ${totalRows}`);
        await page.getByRole("tab", { name: /Flagship/i }).click();
        await page.waitForTimeout(200);
        const flagshipRows = await page.locator(".project-row").count();
        assert(flagshipRows > 0 && flagshipRows < totalRows, `Flagship filter did not narrow rows (${flagshipRows} vs ${totalRows})`);
        await page.getByRole("tab", { name: /All/i }).click();
        await page.waitForTimeout(200);
        assert((await page.locator(".project-row").count()) === totalRows, "All filter did not restore project rows");

        // 4. ContextOS diagram pills
        await gotoAndSettle(page, `${baseUrl}/projects/contextos`);
        const vecPill = page.locator(".diagram-pill", { hasText: "Vector" });
        const beforeCap = await page.locator(".diagram-caption").innerText();
        await vecPill.click();
        await page.waitForTimeout(250);
        assert((await vecPill.getAttribute("aria-pressed")) === "true", "ContextOS Vector pill not pressed");
        const afterCap = await page.locator(".diagram-caption").innerText();
        assert(afterCap !== beforeCap, "ContextOS diagram caption did not update");

        // 5. CodeGuardian 11-slot verification flow
        await gotoAndSettle(page, `${baseUrl}/projects/codeguardian`);
        assert(
          (await page.locator(".verification-panel-kicker .eyebrow").innerText()).includes("01 / 11"),
          "CodeGuardian did not start at Slot 01 / 11",
        );
        await page.getByRole("button", { name: "Next verification slot" }).click();
        await page.waitForTimeout(250);
        assert(
          (await page.locator(".verification-panel-kicker .eyebrow").innerText()).includes("02 / 11"),
          "CodeGuardian Next button did not advance to Slot 02 / 11",
        );
        await page.locator("#verification-tab-10").click();
        await page.waitForTimeout(250);
        assert(
          (await page.locator(".verification-panel-kicker .eyebrow").innerText()).includes("11 / 11"),
          "CodeGuardian slot 11 tab did not activate Slot 11 / 11",
        );

        // 6. Blog search & tag pills
        await gotoAndSettle(page, `${baseUrl}/blog`);
        const searchInput = page.getByRole("searchbox", { name: "Search blog posts" });
        if ((await searchInput.count()) > 0) {
          await searchInput.fill("__nonexistent_query_xyz__");
          await page.waitForTimeout(150);
          assert((await page.locator(".blog-empty").count()) === 1, "Blog empty state did not appear for unmatched search");
          await searchInput.fill("");
          await page.waitForTimeout(150);
        }

        assert(issues.length === 0, `Runtime/hydration issues: ${JSON.stringify(issues)}`);
      } finally {
        await ctx.close();
      }
    });

    await runCheck("C2. Mobile interactive controls & button transitions", async () => {
      const ctx = await browser.newContext({
        viewport: { width: 375, height: 812 },
        colorScheme: "light",
      });
      const page = await ctx.newPage();
      const issues = attachIssueTracker(page);
      try {
        await gotoAndSettle(page, `${baseUrl}/`);
        const mobileMotion = await auditButtonMotion(page, [
          ".m-cinema-reseed",
          ".m-sim-run",
          ".m-btn-fill",
          ".m-deck-arrow",
        ]);
        assert(
          mobileMotion.missingMotion.length === 0,
          `Missing mobile button motion: ${JSON.stringify(mobileMotion.missingMotion)}`,
        );

        // Cinema stage tabs + Reseed
        const memTab = page.getByRole("tab", { name: "Memory" });
        await memTab.click();
        assert((await memTab.getAttribute("aria-selected")) === "true", "Mobile Cinema Memory tab not selected");
        await page.getByRole("button", { name: "Recalibrate procedural seed" }).click();

        // Work deck Next / Prev / Dots
        const deckCounter = page.locator(".m-deck-meta .m-mono-num");
        assert((await deckCounter.innerText()).startsWith("01"), "Work deck did not start at 01");
        await page.getByRole("button", { name: "Next featured project" }).click();
        await page.waitForTimeout(250);
        assert((await deckCounter.innerText()).startsWith("02"), "Work deck Next did not move to 02");
        await page.getByRole("button", { name: "Previous featured project" }).click();
        await page.waitForTimeout(250);
        assert((await deckCounter.innerText()).startsWith("01"), "Work deck Prev did not move back to 01");
        await page.locator(".m-deck-dot").nth(1).click();
        await page.waitForTimeout(250);
        assert((await deckCounter.innerText()).startsWith("02"), "Work deck dot 2 did not select 02");
        await page.locator(".m-deck-dot").nth(0).click();
        await page.waitForTimeout(250);
        assert((await deckCounter.innerText()).startsWith("01"), "Work deck dot 1 did not select 01");

        // Focus drawer accordion
        const secondTrigger = page.locator(".m-focus-trigger").nth(1);
        await secondTrigger.click();
        await page.waitForTimeout(250);
        assert((await secondTrigger.getAttribute("aria-expanded")) === "true", "Mobile focus drawer 2 did not expand");

        // Pipeline simulator tabs + Run
        const refactorTab = page.locator(".m-sim-tab", { hasText: "Refactor auth" });
        await refactorTab.click();
        assert((await refactorTab.getAttribute("aria-pressed")) === "true", "Pipeline simulator tab not pressed");
        await page.locator(".m-sim-seal").waitFor({ state: "visible", timeout: 4000 });

        // Mobile command pill sheet open + Escape + reopen + Close button
        await page.locator(".m-pill-menu-btn").click();
        await page.locator(".m-sheet-panel").waitFor({ state: "visible", timeout: 4000 });
        await page.keyboard.press("Escape");
        await page.locator(".m-sheet-panel").waitFor({ state: "hidden", timeout: 4000 });

        await page.locator(".m-pill-menu-btn").click();
        await page.locator(".m-sheet-panel").waitFor({ state: "visible", timeout: 4000 });
        await page.locator(".m-sheet-close").click();
        await page.locator(".m-sheet-panel").waitFor({ state: "hidden", timeout: 4000 });

        // Mobile projects archive filter
        await gotoAndSettle(page, `${baseUrl}/projects`);
        const allCount = await page.locator(".m-archive-card").count();
        await page.locator(".m-chip-btn", { hasText: "Flagship" }).click();
        await page.waitForTimeout(250);
        const filteredCount = await page.locator(".m-archive-card").count();
        assert(filteredCount > 0 && filteredCount < allCount, `Mobile projects filter failed (${filteredCount} vs ${allCount})`);

        // Mobile CodeGuardian 11-slot scrubber
        await gotoAndSettle(page, `${baseUrl}/projects/codeguardian`);
        const scrubberCounter = page.locator(".m-scrubber .m-mono-num").first();
        assert((await scrubberCounter.innerText()).includes("01 / 11"), "Scrubber did not start at 01 / 11");
        await page.locator(".m-scrubber-btn", { hasText: "Next" }).click();
        await page.waitForTimeout(250);
        assert((await scrubberCounter.innerText()).includes("02 / 11"), "Scrubber Next failed");
        await page.locator(".m-scrubber-pip").nth(10).click();
        await page.waitForTimeout(250);
        assert((await scrubberCounter.innerText()).includes("11 / 11"), "Scrubber slot 11 pip failed");

        assert(issues.length === 0, `Runtime/hydration issues: ${JSON.stringify(issues)}`);
      } finally {
        await ctx.close();
      }
    });

    // -----------------------------------------------------------------------
    // D. Reduced Motion Verification
    // -----------------------------------------------------------------------
    await runCheck("D. Reduced motion keeps sections & [data-reveal] visible", async () => {
      for (const vp of [
        { width: 1280, height: 900, label: "desktop" },
        { width: 375, height: 812, label: "mobile" },
      ]) {
        const ctx = await browser.newContext({
          viewport: { width: vp.width, height: vp.height },
          colorScheme: "light",
          reducedMotion: "reduce",
        });
        const page = await ctx.newPage();
        const issues = attachIssueTracker(page);
        try {
          await gotoAndSettle(page, `${baseUrl}/`, 300);
          await page.evaluate(async () => {
            const max = document.documentElement.scrollHeight;
            for (let y = 0; y <= max; y += 500) {
              window.scrollTo(0, y);
              await new Promise((r) => setTimeout(r, 40));
            }
          });
          await page.waitForTimeout(300);

          const hiddenSections = await page.evaluate(() => {
            const bad = [];
            for (const el of document.querySelectorAll("[data-reveal], section, footer")) {
              const s = getComputedStyle(el);
              if (s.display === "none") continue;
              const op = parseFloat(s.opacity);
              if (op < 0.99) {
                bad.push({
                  tag: el.tagName.toLowerCase(),
                  cls: String(el.className).slice(0, 80),
                  opacity: op,
                });
              }
            }
            return bad;
          });
          assert(
            hiddenSections.length === 0,
            `${vp.label} reduced-motion hidden elements: ${JSON.stringify(hiddenSections)}`,
          );

          const ov = await checkHorizontalOverflow(page);
          assert(ov.ok, `${vp.label} reduced-motion overflow: ${JSON.stringify(ov)}`);
          assert(issues.length === 0, `${vp.label} reduced-motion errors: ${JSON.stringify(issues)}`);
        } finally {
          await ctx.close();
        }
      }
    });

    // -----------------------------------------------------------------------
    // E. Reduced Transparency Verification
    // -----------------------------------------------------------------------
    await runCheck("E. Reduced transparency strips refraction & degrades glass cleanly", async () => {
      const readReducedGlass = async (page, selectors) =>
        page.evaluate((sels) => {
          const mq = window.matchMedia("(prefers-reduced-transparency: reduce)").matches;
          const isLight = document.documentElement.classList.contains("light");
          const items = sels.map((sel) => {
            const el = document.querySelector(sel);
            if (!el) return { sel, found: false };
            const s = getComputedStyle(el);
            return {
              sel,
              found: true,
              refractAttr: el.getAttribute("data-lg-refract"),
              bf: s.backdropFilter || "none",
              wbf: s.webkitBackdropFilter || "none",
              borderTopWidth: s.borderTopWidth,
              borderTopStyle: s.borderTopStyle,
              bg: s.backgroundColor,
            };
          });
          return { mq, isLight, items };
        }, selectors);

      const assertDegradedItems = (items, modeLabel) => {
        for (const item of items) {
          assert(item.found, `[${modeLabel}] Missing glass element ${item.sel}`);
          assert(
            item.refractAttr === null,
            `[${modeLabel}] ${item.sel} kept data-lg-refract=${item.refractAttr} under reduced transparency`,
          );
          assert(
            item.bf === "none" && item.wbf === "none",
            `[${modeLabel}] ${item.sel} did not drop backdropFilter under reduced transparency: bf=${item.bf} wbf=${item.wbf}`,
          );
          assert(
            item.bg && item.bg !== "rgba(0, 0, 0, 0)" && item.bg !== "transparent",
            `[${modeLabel}] ${item.sel} did not fall back to opaque background: bg=${item.bg}`,
          );
          if (item.sel !== ".m-sheet-backdrop") {
            assert(
              item.borderTopStyle !== "none" && parseFloat(item.borderTopWidth || "0") > 0,
              `[${modeLabel}] ${item.sel} missing fallback border under reduced transparency: ${item.borderTopWidth} ${item.borderTopStyle}`,
            );
          }
        }
      };

      // Desktop (light + dark)
      {
        const ctx = await browser.newContext({
          viewport: { width: 1280, height: 900 },
          colorScheme: "light",
        });
        const page = await ctx.newPage();
        const issues = attachIssueTracker(page);
        try {
          const cdp = await ctx.newCDPSession(page);
          await cdp.send("Emulation.setEmulatedMedia", {
            features: [{ name: "prefers-reduced-transparency", value: "reduce" }],
          });
          await gotoAndSettle(page, `${baseUrl}/`, 350);

          const lightCheck = await readReducedGlass(page, [
            ".landing-dock",
            ".m-glass-hud-chip",
            ".m-glass-hud-icon",
          ]);
          assert(lightCheck.mq === true, "prefers-reduced-transparency media feature emulation failed");
          assert(lightCheck.isLight === true, "Expected light mode initially under reduced transparency");
          assertDegradedItems(lightCheck.items, "desktop-light");

          await page.locator(".landing-dock .theme-toggle").click();
          await page.waitForTimeout(300);
          const darkCheck = await readReducedGlass(page, [
            ".landing-dock",
            ".m-glass-hud-chip",
            ".m-glass-hud-icon",
          ]);
          assert(darkCheck.isLight === false, "Expected dark mode after toggle under reduced transparency");
          assertDegradedItems(darkCheck.items, "desktop-dark");

          assert(issues.length === 0, `Desktop reduced-transparency errors: ${JSON.stringify(issues)}`);
        } finally {
          await ctx.close();
        }
      }

      // Mobile (light + dark)
      {
        const ctx = await browser.newContext({
          viewport: { width: 375, height: 812 },
          colorScheme: "light",
        });
        const page = await ctx.newPage();
        const issues = attachIssueTracker(page);
        try {
          const cdp = await ctx.newCDPSession(page);
          await cdp.send("Emulation.setEmulatedMedia", {
            features: [{ name: "prefers-reduced-transparency", value: "reduce" }],
          });
          await gotoAndSettle(page, `${baseUrl}/`, 350);

          const mobileGlassSelectors = [
            ".m-command-pill",
            ".m-glass-hud-chip",
            ".m-glass-hud-icon",
            ".m-sheet-panel",
            ".m-sheet-backdrop",
          ];

          await page.locator(".m-pill-menu-btn").click();
          await page.locator(".m-sheet-panel").waitFor({ state: "visible", timeout: 4000 });
          await page.waitForTimeout(200);
          const lightCheck = await readReducedGlass(page, mobileGlassSelectors);
          assert(lightCheck.mq === true, "Mobile prefers-reduced-transparency emulation failed");
          assert(lightCheck.isLight === true, "Expected mobile light mode initially under reduced transparency");
          assertDegradedItems(lightCheck.items, "mobile-light");

          await page.locator(".m-sheet-close").click();
          await page.locator(".m-sheet-panel").waitFor({ state: "hidden", timeout: 4000 });
          await page.locator(".m-command-pill .theme-toggle").click();
          await page.waitForTimeout(300);

          await page.locator(".m-pill-menu-btn").click();
          await page.locator(".m-sheet-panel").waitFor({ state: "visible", timeout: 4000 });
          await page.waitForTimeout(200);
          const darkCheck = await readReducedGlass(page, mobileGlassSelectors);
          assert(darkCheck.isLight === false, "Expected mobile dark mode after toggle under reduced transparency");
          assertDegradedItems(darkCheck.items, "mobile-dark");

          assert(issues.length === 0, `Mobile reduced-transparency errors: ${JSON.stringify(issues)}`);
        } finally {
          await ctx.close();
        }
      }
    });
  } finally {
    if (browser) await browser.close();
    if (server) server.stop();
  }

  const passed = results.filter((r) => r.status === "PASS").length;
  const failed = results.filter((r) => r.status === "FAIL").length;
  const summary = { passed, failed, total: results.length, results };

  if (jsonOutput) {
    console.log(JSON.stringify(summary, null, 2));
  } else {
    console.log(`\nAcceptance Suite: ${passed}/${results.length} passed (${failed} failed)`);
  }

  if (failed > 0) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error("Fatal acceptance suite error:", err);
  process.exitCode = 1;
});
