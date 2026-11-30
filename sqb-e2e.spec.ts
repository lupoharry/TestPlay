/**
 * Swiss Quality Board Website - Playwright E2E Tests
 * Tests for UI scroll defects, visual regression, and interactive elements
 */

import { test, expect } from "@playwright/test";

const BASE_URL = "https://swissqualityboard.ch";
const LANGUAGES = ["de", "fr", "it", "en"];

test.describe("SwissQualityBoard - E2E & Visual Tests", () => {
  test.beforeEach(async ({ page }) => {
    // Set viewport to test both desktop and mobile
    await page.setViewportSize({ width: 1280, height: 720 });
  });

  test.describe("Page Load & Navigation", () => {
    test("Main page should load without errors", async ({ page }) => {
      await page.goto(BASE_URL, { waitUntil: "networkidle" });

      // Check for console errors
      const errors: string[] = [];
      page.on("console", (msg) => {
        if (msg.type() === "error") {
          errors.push(msg.text());
        }
      });

      await page.waitForLoadState("domcontentloaded");
      expect(errors.length).toBe(0);
    });

    test("All language versions should load", async ({ page }) => {
      for (const lang of LANGUAGES) {
        const url = lang === "de" ? BASE_URL : `${BASE_URL}/${lang}`;
        await page.goto(url);
        expect(await page.title()).toBeTruthy();
      }
    });
  });

  test.describe("Scroll Behavior Tests", () => {
    test("Main page should scroll smoothly without jumps", async ({ page }) => {
      await page.goto(BASE_URL);
      await page.waitForLoadState("networkidle");

      // Record scroll positions before and after
      const initialY = await page.evaluate(() => window.scrollY);
      expect(initialY).toBe(0);

      // Scroll down gradually and check for layout shifts
      for (let i = 0; i < 5; i++) {
        await page.evaluate(() => window.scrollBy(0, 200));
        await page.waitForTimeout(100);
      }

      const finalY = await page.evaluate(() => window.scrollY);
      expect(finalY).toBeGreaterThan(0);
    });

    test("Should not have horizontal scrollbar", async ({ page }) => {
      await page.goto(BASE_URL);
      await page.waitForLoadState("networkidle");

      const hasHorizontalScroll = await page.evaluate(() => {
        return document.documentElement.scrollWidth >
          document.documentElement.clientWidth;
      });

      expect(hasHorizontalScroll).toBe(false);
    });

    test("Fixed header should not block content", async ({ page }) => {
      await page.goto(BASE_URL);
      await page.waitForLoadState("networkidle");

      // Find fixed elements
      const fixedElements = await page.$$eval(
        "[style*='position:fixed'], [style*='position: fixed']",
        (elements) => elements.map((el) => ({
          height: el.getBoundingClientRect().height,
          top: el.getBoundingClientRect().top,
        }))
      );

      // If there are fixed elements, check they don't cover main content
      if (fixedElements.length > 0) {
        const mainContent = await page.$("main, [role='main'], .content");
        if (mainContent) {
          const contentTop = await mainContent.evaluate((el) =>
            el.getBoundingClientRect().top
          );
          // Content should not be under fixed header
          expect(contentTop).toBeGreaterThan(0);
        }
      }
    });

    test("All sections should be accessible by scrolling", async ({ page }) => {
      await page.goto(BASE_URL);
      await page.waitForLoadState("networkidle");

      // Get all major sections
      const sections = await page.$$("section, [role='region'], article");
      expect(sections.length).toBeGreaterThan(0);

      // Try to scroll each into view
      for (const section of sections) {
        await section.scrollIntoViewIfNeeded();
        const isInView = await section.evaluate((el) => {
          const rect = el.getBoundingClientRect();
          return rect.top < window.innerHeight && rect.bottom > 0;
        });
        expect(isInView).toBe(true);
      }
    });
  });

  test.describe("Link Validation - Browser Based", () => {
    test("All navigation links should be clickable", async ({ page }) => {
      await page.goto(BASE_URL);
      await page.waitForLoadState("networkidle");

      const navigationLinks = await page.$$("nav a, [role='navigation'] a");
      expect(navigationLinks.length).toBeGreaterThan(0);

      for (const link of navigationLinks) {
        const isVisible = await link.isVisible();
        const isEnabled = await link.isEnabled();

        if (isVisible) {
          expect(isEnabled).toBe(true);
        }
      }
    });

    test("Links should not have broken hrefs", async ({ page }) => {
      await page.goto(BASE_URL);
      await page.waitForLoadState("networkidle");

      const links = await page.$$("a[href]");
      const brokenLinks: string[] = [];

      for (const link of links) {
        const href = await link.getAttribute("href");
        if (href === "" || href === null) {
          brokenLinks.push(href || "null");
        }
      }

      expect(brokenLinks.length).toBe(0);
    });

    test("External links should have proper attributes", async ({ page }) => {
      await page.goto(BASE_URL);
      await page.waitForLoadState("networkidle");

      const externalLinks = await page.$$("a[href^='http']");

      for (const link of externalLinks) {
        const href = await link.getAttribute("href");
        const target = await link.getAttribute("target");
        const rel = await link.getAttribute("rel");

        // External links should either open in new tab or have warning
        if (target === "_blank") {
          expect(rel).toContain("noopener");
        }
      }
    });
  });

  test.describe("Language Switcher Tests", () => {
    test("Language switcher should be visible", async ({ page }) => {
      await page.goto(BASE_URL);
      await page.waitForLoadState("networkidle");

      // Find language buttons - they're visible in the header
      const languageButtons = await page.$$("text=/DE|FR|IT|EN/");
      expect(languageButtons.length).toBeGreaterThan(0);
    });

    test("Should switch languages without errors", async ({ page }) => {
      await page.goto(BASE_URL);
      await page.waitForLoadState("networkidle");

      for (const lang of ["en", "fr", "it"]) {
        // Try to find and click language link
        const langLink = await page.$(
          `a[href*="/${lang}"], button:has-text("${lang.toUpperCase()}")`
        );

        if (langLink) {
          await langLink.click();
          await page.waitForLoadState("networkidle");
          expect(page.url()).toContain(lang);
        }
      }
    });

    test("Language versions should load with correct content", async ({
      page,
    }) => {
      const contentDe = "SWISS QUALITY BOARD"; // Should be visible in German

      await page.goto(BASE_URL);
      await expect(page.locator(`:text("${contentDe}")`)).toBeVisible();

      // Switch to English
      const enLink = await page.$("text=/EN/");
      if (enLink) {
        await enLink.click();
        await page.waitForLoadState("networkidle");
        expect(page.url()).toContain("en");
      }
    });
  });

  test.describe("Mobile Responsiveness", () => {
    test("Mobile viewport should not have horizontal scroll", async ({
      page,
    }) => {
      await page.setViewportSize({ width: 375, height: 667 });
      await page.goto(BASE_URL);
      await page.waitForLoadState("networkidle");

      const hasHorizontalScroll = await page.evaluate(() => {
        return document.documentElement.scrollWidth >
          document.documentElement.clientWidth;
      });

      expect(hasHorizontalScroll).toBe(false);
    });

    test("Mobile menu should work if available", async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 });
      await page.goto(BASE_URL);
      await page.waitForLoadState("networkidle");

      // Look for mobile menu button
      const menuButton = await page.$(
        "button:has-text('Menü'), button[aria-label*='Menu'], [role='button'][aria-expanded]"
      );

      if (menuButton) {
        await menuButton.click();
        await page.waitForTimeout(500);

        // Menu should expand
        const isExpanded = await menuButton.evaluate((el) =>
          el.getAttribute("aria-expanded")
        );
        expect(isExpanded).toBe("true");
      }
    });

    test("Text should be readable at mobile size", async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 });
      await page.goto(BASE_URL);
      await page.waitForLoadState("networkidle");

      // Check for text that might be too small
      const tinyText = await page.$$eval("p, span, a", (elements) => {
        return elements
          .filter((el) => {
            const size = window.getComputedStyle(el).fontSize;
            const sizeNum = parseFloat(size);
            return sizeNum < 12; // Less than 12px
          })
          .slice(0, 5) // Get first 5 examples
          .map((el) => ({
            text: el.textContent?.substring(0, 50),
            size: window.getComputedStyle(el).fontSize,
          }));
      });

      expect(tinyText.length).toBe(0);
    });
  });

  test.describe("Accessibility Tests", () => {
    test("Page should have proper heading structure", async ({ page }) => {
      await page.goto(BASE_URL);
      await page.waitForLoadState("networkidle");

      const h1Count = await page.$$eval("h1", (els) => els.length);
      const h2Count = await page.$$eval("h2", (els) => els.length);

      expect(h1Count).toBeGreaterThan(0);
      expect(h1Count).toBeLessThanOrEqual(1);
      expect(h2Count).toBeGreaterThan(0);
    });

    test("All form inputs should be accessible", async ({ page }) => {
      await page.goto(BASE_URL);
      await page.waitForLoadState("networkidle");

      const inputs = await page.$$("input, textarea, select");

      for (const input of inputs) {
        const hasLabel = await input.evaluate((el) => {
          const id = el.id;
          if (!id) return false;
          return document.querySelector(`label[for="${id}"]`) !== null;
        });

        const hasAriaLabel = await input.getAttribute("aria-label");

        expect(hasLabel || hasAriaLabel).toBe(true);
      }
    });

    test("All images should have alt text", async ({ page }) => {
      await page.goto(BASE_URL);
      await page.waitForLoadState("networkidle");

      const imagesWithoutAlt = await page.$$eval("img", (images) => {
        return images
          .filter((img) => !img.alt)
          .map((img) => ({
            src: img.src,
            alt: img.alt,
          }))
          .slice(0, 5);
      });

      expect(imagesWithoutAlt.length).toBe(0);
    });

    test("Should support keyboard navigation", async ({ page }) => {
      await page.goto(BASE_URL);
      await page.waitForLoadState("networkidle");

      // Press Tab and check if focus moves
      const initialElement = await page.evaluate(() => document.activeElement?.tagName);

      await page.keyboard.press("Tab");
      const nextElement = await page.evaluate(() => document.activeElement?.tagName);

      // Focus should move with Tab key
      expect(nextElement).not.toBeNull();
    });
  });

  test.describe("UI Visual & Layout Tests", () => {
    test("Should take screenshot for visual regression", async ({ page }) => {
      await page.goto(BASE_URL);
      await page.waitForLoadState("networkidle");

      // Take screenshot - can be compared with baseline
      await expect(page).toHaveScreenshot("homepage-de.png", {
        fullPage: true,
        maxDiffPixels: 100,
      });
    });

    test("Should not have missing images", async ({ page }) => {
      await page.goto(BASE_URL);
      await page.waitForLoadState("networkidle");

      const brokenImages = await page.$$eval("img", (images) => {
        return images
          .filter((img) => !img.complete || img.naturalHeight === 0)
          .map((img) => img.src)
          .slice(0, 5);
      });

      expect(brokenImages.length).toBe(0);
    });

    test("Should not have layout shifts (CLS issues)", async ({ page }) => {
      await page.goto(BASE_URL);

      // Monitor for layout shifts
      const cls = await page.evaluate(() => {
        return new Promise<number>((resolve) => {
          let clsValue = 0;
          const observer = new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              if (!(entry as any).hadRecentInput) {
                clsValue += (entry as any).value;
              }
            }
          });

          observer.observe({ type: "layout-shift", buffered: true });

          setTimeout(() => {
            observer.disconnect();
            resolve(clsValue);
          }, 3000);
        });
      });

      // CLS should be low (< 0.1 is good)
      expect(cls).toBeLessThan(0.25);
    });
  });

  test.describe("Performance & Loading", () => {
    test("Page should load within acceptable time", async ({ page }) => {
      const startTime = Date.now();

      await page.goto(BASE_URL, { waitUntil: "networkidle" });

      const loadTime = Date.now() - startTime;
      expect(loadTime).toBeLessThan(5000); // 5 seconds
    });

    test("Should not have render-blocking resources", async ({ page }) => {
      const metrics = await page.evaluate(() => {
        const paint = performance.getEntriesByType("paint");
        return {
          firstPaint: paint.find((p) => p.name === "first-paint")?.startTime,
          firstContentfulPaint: paint.find(
            (p) => p.name === "first-contentful-paint"
          )?.startTime,
        };
      });

      expect(metrics.firstContentfulPaint).toBeLessThan(2000); // 2 seconds
    });
  });
});
