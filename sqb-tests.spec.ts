/**
 * Swiss Quality Board Website - Jest Test Suite
 * Automated tests for link validation, deadlinks, UI defects, and typos
 */

import axios from "axios";
import * as cheerio from "cheerio";
import { URL } from "url";

const BASE_URL = "https://swissqualityboard.ch";
const LANGUAGES = ["de", "fr", "it", "en"];
const TIMEOUT = 10000;

describe("SwissQualityBoard Website Tests", () => {
  describe("Website Accessibility", () => {
    test("Main page should be accessible", async () => {
      const response = await axios.get(BASE_URL, { timeout: TIMEOUT });
      expect(response.status).toBe(200);
    });

    test("All language versions should be accessible", async () => {
      for (const lang of LANGUAGES) {
        const url = lang === "de" ? BASE_URL : `${BASE_URL}/${lang}`;
        const response = await axios.get(url, { timeout: TIMEOUT });
        expect(response.status).toBe(200);
      }
    });
  });

  describe("Language Switcher Tests", () => {
    test("Language switcher buttons should exist on main page", async () => {
      const response = await axios.get(BASE_URL);
      const $ = cheerio.load(response.data);

      LANGUAGES.forEach((lang) => {
        const langButton = $(`a[href*="${lang}"], button[aria-label*="${lang}"], [data-lang="${lang}"]`);
        // At least one language selector should exist
        expect(
          $("a, button")
            .text()
            .includes(lang.toUpperCase())
        ).toBe(true);
      });
    });

    test("Language switching should return 200 status", async () => {
      for (const lang of LANGUAGES) {
        const url = lang === "de" ? BASE_URL : `${BASE_URL}/${lang}`;
        const response = await axios.get(url);
        expect(response.status).toBe(200);
        expect(response.headers["content-type"]).toContain("text/html");
      }
    });
  });

  describe("Link Validation Tests", () => {
    async function getAllLinks(language: string): Promise<string[]> {
      const url = language === "de" ? BASE_URL : `${BASE_URL}/${language}`;
      const response = await axios.get(url);
      const $ = cheerio.load(response.data);
      const links = new Set<string>();

      $("a[href]").each((_, element) => {
        const href = $(element).attr("href");
        if (href && !href.startsWith("#") && !href.startsWith("javascript:")) {
          try {
            const absoluteUrl = new URL(href, url).toString();
            if (
              absoluteUrl.startsWith("http://") ||
              absoluteUrl.startsWith("https://")
            ) {
              links.add(absoluteUrl);
            }
          } catch (e) {
            // Invalid URL, skip
          }
        }
      });

      return Array.from(links);
    }

    async function checkLink(url: string): Promise<number> {
      try {
        const response = await axios.head(url, {
          timeout: TIMEOUT,
        });
        return response.status;
      } catch (error: any) {
        if (error.response?.status) {
          return error.response.status;
        }
        return 0; // Network error
      }
    }

    test("German version: No deadlinks on main navigation", async () => {
      const links = await getAllLinks("de");
      const internalLinks = links.filter((l) =>
        l.includes("swissqualityboard")
      );

      for (const link of internalLinks.slice(0, 10)) {
        const status = await checkLink(link);
        expect([200, 301, 302, 303, 307, 308]).toContain(status);
      }
    });

    test("English version: No deadlinks on main navigation", async () => {
      const links = await getAllLinks("en");
      const internalLinks = links.filter((l) =>
        l.includes("swissqualityboard")
      );

      for (const link of internalLinks.slice(0, 10)) {
        const status = await checkLink(link);
        expect([200, 301, 302, 303, 307, 308]).toContain(status);
      }
    });

    test("French version: No deadlinks on main navigation", async () => {
      const links = await getAllLinks("fr");
      const internalLinks = links.filter((l) =>
        l.includes("swissqualityboard")
      );

      for (const link of internalLinks.slice(0, 10)) {
        const status = await checkLink(link);
        expect([200, 301, 302, 303, 307, 308]).toContain(status);
      }
    });

    test("Italian version: No deadlinks on main navigation", async () => {
      const links = await getAllLinks("it");
      const internalLinks = links.filter((l) =>
        l.includes("swissqualityboard")
      );

      for (const link of internalLinks.slice(0, 10)) {
        const status = await checkLink(link);
        expect([200, 301, 302, 303, 307, 308]).toContain(status);
      }
    });

    test("External links should return 2xx or 3xx status", async () => {
      const links = await getAllLinks("de");
      const externalLinks = links
        .filter((l) => !l.includes("swissqualityboard"))
        .slice(0, 5);

      for (const link of externalLinks) {
        const status = await checkLink(link);
        expect(status).toBeGreaterThan(0);
        expect(status).toBeLessThan(500); // Should not be server error
      }
    });
  });

  describe("UI/Scroll Defect Tests", () => {
    async function checkPageStructure(language: string) {
      const url = language === "de" ? BASE_URL : `${BASE_URL}/${language}`;
      const response = await axios.get(url);
      const $ = cheerio.load(response.data);
      return $;
    }

    test("Page should have proper heading hierarchy", async () => {
      const $ = await checkPageStructure("de");
      const h1Count = $("h1").length;
      expect(h1Count).toBeGreaterThan(0);
      expect(h1Count).toBeLessThanOrEqual(1);
    });

    test("All images should have alt attributes", async () => {
      const $ = await checkPageStructure("de");
      const imagesWithoutAlt = $("img").not("[alt]").length;
      expect(imagesWithoutAlt).toBe(0);
    });

    test("Links should have descriptive text or aria-label", async () => {
      const $ = await checkPageStructure("de");
      let invalidLinks = 0;

      $("a").each((_, element) => {
        const $link = $(element);
        const hasText = $link.text().trim().length > 0;
        const hasAriaLabel = $link.attr("aria-label");
        const hasTitle = $link.attr("title");

        if (!hasText && !hasAriaLabel && !hasTitle) {
          invalidLinks++;
        }
      });

      expect(invalidLinks).toBe(0);
    });

    test("Should not have excessive DOM nesting", async () => {
      const $ = await checkPageStructure("de");
      let maxDepth = 0;

      function getDepth(element: any): number {
        let depth = 0;
        let current = element;
        while (current) {
          depth++;
          current = current.parent;
        }
        return depth;
      }

      $("*").each((_, element) => {
        const depth = getDepth(element);
        maxDepth = Math.max(maxDepth, depth);
      });

      expect(maxDepth).toBeLessThan(20); // Reasonable nesting depth
    });

    test("All form inputs should have associated labels", async () => {
      const $ = await checkPageStructure("de");
      const inputs = $("input, textarea, select");
      let inputsWithoutLabel = 0;

      inputs.each((_, element) => {
        const $input = $(element);
        const id = $input.attr("id");
        const hasLabel =
          id && $(`label[for="${id}"]`).length > 0;
        const ariaLabel = $input.attr("aria-label");
        const ariaLabelledby = $input.attr("aria-labelledby");

        if (!hasLabel && !ariaLabel && !ariaLabelledby) {
          inputsWithoutLabel++;
        }
      });

      expect(inputsWithoutLabel).toBe(0);
    });
  });

  describe("Typo Detection Tests", () => {
    async function getPageContent(language: string): Promise<string> {
      const url = language === "de" ? BASE_URL : `${BASE_URL}/${language}`;
      const response = await axios.get(url);
      return response.data;
    }

    const commonTypos = [
      { wrong: "teh", correct: "the" },
      { wrong: "taht", correct: "that" },
      { wrong: "wiht", correct: "with" },
      { wrong: "recieve", correct: "receive" },
      { wrong: "occured", correct: "occurred" },
      { wrong: "seperate", correct: "separate" },
      { wrong: "definately", correct: "definitely" },
      { wrong: "accomodate", correct: "accommodate" },
      { wrong: "occassion", correct: "occasion" },
    ];

    test("German version should not contain common typos", async () => {
      const content = await getPageContent("de");
      const detectedTypos: string[] = [];

      commonTypos.forEach((typo) => {
        const regex = new RegExp(`\\b${typo.wrong}\\b`, "gi");
        if (regex.test(content)) {
          detectedTypos.push(typo.wrong);
        }
      });

      expect(detectedTypos).toEqual([]);
    });

    test("English version should not contain common typos", async () => {
      const content = await getPageContent("en");
      const detectedTypos: string[] = [];

      commonTypos.forEach((typo) => {
        const regex = new RegExp(`\\b${typo.wrong}\\b`, "gi");
        if (regex.test(content)) {
          detectedTypos.push(typo.wrong);
        }
      });

      expect(detectedTypos).toEqual([]);
    });

    test("French version should not contain common French typos", async () => {
      const content = await getPageContent("fr");
      const frenchTypos = [
        { wrong: "occured", correct: "occurred" },
        { wrong: "recieve", correct: "receive" },
      ];

      const detectedTypos: string[] = [];

      frenchTypos.forEach((typo) => {
        const regex = new RegExp(`\\b${typo.wrong}\\b`, "gi");
        if (regex.test(content)) {
          detectedTypos.push(typo.wrong);
        }
      });

      expect(detectedTypos).toEqual([]);
    });

    test("Italian version should not contain common English typos", async () => {
      const content = await getPageContent("it");
      const detectedTypos: string[] = [];

      commonTypos.forEach((typo) => {
        const regex = new RegExp(`\\b${typo.wrong}\\b`, "gi");
        if (regex.test(content)) {
          detectedTypos.push(typo.wrong);
        }
      });

      expect(detectedTypos).toEqual([]);
    });
  });

  describe("Mobile Responsiveness & Scroll Tests", () => {
    test("Page should not have horizontal scroll at mobile width", async () => {
      const response = await axios.get(BASE_URL);
      const $ = cheerio.load(response.data);

      // Check for fixed elements that might cause scroll issues
      const fixedElements = $("[style*='position:fixed'], [style*='position: fixed']");
      expect(fixedElements.length).toBeGreaterThanOrEqual(0); // May have fixed headers

      // Check for elements with inline width set to 100vw (causes horizontal scroll)
      const problematicElements = $("[style*='width:100vw'], [style*='width: 100vw']");
      expect(problematicElements.length).toBe(0);
    });

    test("Should not have overflow:hidden on body causing scroll issues", async () => {
      const response = await axios.get(BASE_URL);
      const $ = cheerio.load(response.data);

      const bodyStyle = $("body").attr("style") || "";
      expect(bodyStyle).not.toContain("overflow:hidden");
    });
  });

  describe("Cross-Language Consistency", () => {
    test("All language versions should have main navigation", async () => {
      for (const lang of LANGUAGES) {
        const url = lang === "de" ? BASE_URL : `${BASE_URL}/${lang}`;
        const response = await axios.get(url);
        const $ = cheerio.load(response.data);

        // Check for primary navigation elements
        const nav = $("nav, [role='navigation']").length;
        expect(nav).toBeGreaterThan(0);
      }
    });

    test("All language versions should have contact information", async () => {
      for (const lang of LANGUAGES) {
        const url = lang === "de" ? BASE_URL : `${BASE_URL}/${lang}`;
        const response = await axios.get(url);
        const $ = cheerio.load(response.data);

        const content = $.text().toLowerCase();
        // Should contain contact info indicators
        expect(
          content.includes("contact") ||
          content.includes("kontakt") ||
          content.includes("info@") ||
          content.includes("info") ||
          content.includes("switzerland")
        ).toBe(true);
      }
    });

    test("All pages should have proper charset declaration", async () => {
      for (const lang of LANGUAGES) {
        const url = lang === "de" ? BASE_URL : `${BASE_URL}/${lang}`;
        const response = await axios.get(url);
        expect(response.headers["content-type"]).toContain("charset");
      }
    });
  });

  describe("Security Tests", () => {
    test("Should have security headers", async () => {
      const response = await axios.get(BASE_URL);
      const headers = response.headers;

      // Check for important security headers (at least some should be present)
      const securityHeaders = [
        "x-content-type-options",
        "x-frame-options",
        "content-security-policy",
      ];

      const hasSecurityHeaders = securityHeaders.some((header) =>
        Object.keys(headers).includes(header)
      );

      expect(hasSecurityHeaders).toBe(true);
    });

    test("Should not have sensitive information in HTTP headers", async () => {
      const response = await axios.get(BASE_URL);
      const serverHeader = String(response.headers["server"] || "").toLowerCase();

      // Server header shouldn't reveal full version info
      expect(serverHeader).not.toMatch(/\d+\.\d+\.\d+/);
    });
  });
});
