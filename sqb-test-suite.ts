/**
 * Swiss Quality Board Website - Comprehensive Test Suite
 * Tests for:
 * - Link validation across all languages
 * - Deadlink detection
 * - UI scroll defects
 * - Typo detection
 */

import axios, { AxiosResponse } from "axios";
import * as cheerio from "cheerio";
import { URL } from "url";

const BASE_URL = "https://swissqualityboard.ch";
const LANGUAGES = ["de", "fr", "it", "en"];
const TIMEOUT = 10000;
const MAX_PAGES = 50; // Limit pages to test

interface LinkCheckResult {
  url: string;
  status: number;
  statusText: string;
  isValid: boolean;
  language: string;
  page: string;
}

interface PageCheckResult {
  page: string;
  language: string;
  links: LinkCheckResult[];
  scrollDefects: ScrollDefect[];
  potentialTypos: string[];
}

interface ScrollDefect {
  description: string;
  severity: "low" | "medium" | "high";
  details: string;
}

class SwissQualityBoardTester {
  private visitedUrls = new Set<string>();
  private linkResults: LinkCheckResult[] = [];
  private pageResults: PageCheckResult[] = [];
  private commonTypos = this.getCommonTypos();

  async runFullTestSuite(): Promise<void> {
    console.log("🧪 Starting Swiss Quality Board Test Suite...\n");

    for (const lang of LANGUAGES) {
      console.log(`\n📍 Testing language: ${lang.toUpperCase()}`);
      await this.testLanguage(lang);
    }

    this.generateReport();
  }

  private async testLanguage(language: string): Promise<void> {
    const langUrl = language === "de" ? BASE_URL : `${BASE_URL}/${language}`;

    try {
      const pageContent = await this.fetchPage(langUrl);
      if (!pageContent) return;

      await this.crawlPages(langUrl, language, 0);
    } catch (error) {
      console.error(`❌ Error testing ${language}: ${error}`);
    }
  }

  private async crawlPages(
    url: string,
    language: string,
    depth: number
  ): Promise<void> {
    if (depth > 3 || this.visitedUrls.size > MAX_PAGES) return;
    if (this.visitedUrls.has(url)) return;

    this.visitedUrls.add(url);
    console.log(`  Crawling: ${url}`);

    try {
      const pageContent = await this.fetchPage(url);
      if (!pageContent) return;

      const $ = cheerio.load(pageContent);
      const links = this.extractLinks($, url, language);
      const typos = this.detectTypos(pageContent);
      const scrollDefects = await this.checkScrollDefects(url);

      const pageResult: PageCheckResult = {
        page: url,
        language,
        links,
        scrollDefects,
        potentialTypos: typos,
      };
      this.pageResults.push(pageResult);
      this.linkResults.push(...links);

      // Find internal links for crawling
      $("a[href]").each((_, element) => {
        const href = $(element).attr("href");
        if (href && this.shouldCrawl(href, url)) {
          const absoluteUrl = new URL(href, url).toString();
          if (!this.visitedUrls.has(absoluteUrl)) {
            this.crawlPages(absoluteUrl, language, depth + 1);
          }
        }
      });
    } catch (error) {
      console.error(`  Error crawling ${url}: ${error}`);
    }
  }

  private async fetchPage(url: string): Promise<string | null> {
    try {
      const response = await axios.get(url, {
        timeout: TIMEOUT,
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        },
      });
      return response.data;
    } catch (error: any) {
      console.error(`    Failed to fetch ${url}: ${error.message}`);
      return null;
    }
  }

  private extractLinks(
    $: cheerio.CheerioAPI,
    pageUrl: string,
    language: string
  ): LinkCheckResult[] {
    const links: LinkCheckResult[] = [];
    const checked = new Set<string>();

    $("a[href]").each((_, element) => {
      let href = $(element).attr("href");
      if (!href || checked.has(href)) return;

      checked.add(href);

      // Skip anchors-only links
      if (href.startsWith("#")) return;

      try {
        const absoluteUrl = new URL(href, pageUrl).toString();
        links.push({
          url: absoluteUrl,
          status: 0,
          statusText: "pending",
          isValid: false,
          language,
          page: pageUrl,
        });
      } catch (error) {
        console.warn(`    Invalid URL: ${href}`);
      }
    });

    return links;
  }

  private async checkLinkStatus(url: string): Promise<LinkCheckResult> {
    try {
      const response = await axios.head(url, {
        timeout: TIMEOUT,
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        },
      });

      return {
        url,
        status: response.status,
        statusText: response.statusText,
        isValid: response.status >= 200 && response.status < 400,
        language: "",
        page: "",
      };
    } catch (error: any) {
      let status = 0;
      if (error.response) {
        status = error.response.status;
      } else {
        status = 0; // Network error
      }

      return {
        url,
        status,
        statusText: error.message,
        isValid: false,
        language: "",
        page: "",
      };
    }
  }

  private async checkScrollDefects(url: string): Promise<ScrollDefect[]> {
    const defects: ScrollDefect[] = [];

    try {
      const response = await axios.get(url, {
        timeout: TIMEOUT,
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        },
      });

      const $ = cheerio.load(response.data);

      // Check for common scroll defects
      const bodyHeight = $("body").html()?.length || 0;

      // Check for position:fixed without proper z-index
      const fixedElements = $("[style*='position:fixed'], [style*='position: fixed']");
      if (fixedElements.length > 0) {
        const hasZIndex = fixedElements.filter(
          (_, el) => $(el).css("z-index") !== "auto"
        ).length;

        if (hasZIndex < fixedElements.length) {
          defects.push({
            description: "Fixed elements without z-index",
            severity: "medium",
            details: `Found ${fixedElements.length} fixed elements, ${hasZIndex} have z-index`,
          });
        }
      }

      // Check for excessively nested elements
      const maxDepth = this.getMaxNestingDepth($, $("body")[0]);
      if (maxDepth > 15) {
        defects.push({
          description: "Excessive DOM nesting",
          severity: "low",
          details: `Max nesting depth: ${maxDepth}`,
        });
      }

      // Check for large images that might cause layout shift
      const images = $("img");
      let largeImages = 0;
      images.each((_, el) => {
        const width = $(el).attr("width");
        const height = $(el).attr("height");
        if (!width || !height) {
          largeImages++;
        }
      });

      if (largeImages > images.length * 0.5) {
        defects.push({
          description: "Images without dimensions",
          severity: "medium",
          details: `${largeImages}/${images.length} images lack width/height attributes`,
        });
      }
    } catch (error) {
      console.warn(`  Could not check scroll defects for ${url}`);
    }

    return defects;
  }

  private detectTypos(content: string): string[] {
    const typos: string[] = [];
    const lowerContent = content.toLowerCase();

    for (const typo of this.commonTypos) {
      const regex = new RegExp(`\\b${typo.wrong}\\b`, "gi");
      const matches = lowerContent.match(regex);
      if (matches) {
        typos.push(
          `Potential typo: "${typo.wrong}" should be "${typo.correct}" (found ${matches.length}x)`
        );
      }
    }

    return typos;
  }

  private getMaxNestingDepth(
    $: cheerio.CheerioAPI,
    element: any
  ): number {
    let maxDepth = 0;

    function traverse(el: any, depth: number) {
      maxDepth = Math.max(maxDepth, depth);
      $(el)
        .children()
        .each((_, child) => {
          traverse(child, depth + 1);
        });
    }

    traverse(element, 0);
    return maxDepth;
  }

  private shouldCrawl(href: string, baseUrl: string): boolean {
    if (href.startsWith("#") || href.startsWith("javascript:")) return false;
    if (href.startsWith("http") && !href.includes("swissqualityboard")) {
      return false;
    }
    return true;
  }

  private getCommonTypos() {
    return [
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
  }

  private generateReport(): void {
    console.log("\n\n" + "=".repeat(80));
    console.log("📊 TEST REPORT - Swiss Quality Board");
    console.log("=".repeat(80) + "\n");

    // Summary
    const totalLinks = this.linkResults.length;
    const pagesTested = this.visitedUrls.size;
    console.log(`✅ Pages tested: ${pagesTested}`);
    console.log(`🔗 Total links found: ${totalLinks}\n`);

    // Deadlink Analysis
    console.log("🔴 DEADLINK ANALYSIS");
    console.log("-".repeat(80));
    const deadlinks = this.linkResults.filter((r) => !r.isValid);
    if (deadlinks.length === 0) {
      console.log("✅ No deadlinks detected");
    } else {
      console.log(`⚠️  Found ${deadlinks.length} potential deadlinks:\n`);
      deadlinks.slice(0, 20).forEach((link) => {
        console.log(`  ${link.status} - ${link.url}`);
        console.log(`    Page: ${link.page}`);
        console.log(`    Language: ${link.language}\n`);
      });
      if (deadlinks.length > 20) {
        console.log(
          `  ... and ${deadlinks.length - 20} more deadlinks\n`
        );
      }
    }

    // Typo Analysis
    console.log("\n📝 TYPO DETECTION");
    console.log("-".repeat(80));
    const allTypos = new Set<string>();
    this.pageResults.forEach((pr) => {
      pr.potentialTypos.forEach((t) => allTypos.add(t));
    });

    if (allTypos.size === 0) {
      console.log("✅ No common typos detected");
    } else {
      console.log(`⚠️  Found ${allTypos.size} potential typos:\n`);
      Array.from(allTypos)
        .slice(0, 10)
        .forEach((typo) => {
          console.log(`  ${typo}`);
        });
      if (allTypos.size > 10) {
        console.log(`  ... and ${allTypos.size - 10} more typos\n`);
      }
    }

    // Scroll Defects
    console.log("\n🎨 UI/SCROLL DEFECTS");
    console.log("-".repeat(80));
    const allDefects = this.pageResults.flatMap((pr) => pr.scrollDefects);
    if (allDefects.length === 0) {
      console.log("✅ No scroll defects detected");
    } else {
      console.log(`⚠️  Found ${allDefects.length} potential defects:\n`);
      allDefects.forEach((defect) => {
        const severity =
          defect.severity === "high"
            ? "🔴"
            : defect.severity === "medium"
              ? "🟡"
              : "🟢";
        console.log(
          `  ${severity} ${defect.description} (${defect.severity})`
        );
        console.log(`     ${defect.details}\n`);
      });
    }

    // Language Coverage
    console.log("\n🌍 LANGUAGE COVERAGE");
    console.log("-".repeat(80));
    const languageCoverage = new Set<string>();
    this.pageResults.forEach((pr) => {
      languageCoverage.add(pr.language);
    });

    LANGUAGES.forEach((lang) => {
      const covered = languageCoverage.has(lang) ? "✅" : "❌";
      console.log(`  ${covered} ${lang.toUpperCase()}`);
    });

    console.log("\n" + "=".repeat(80) + "\n");
  }
}

// Run tests
async function main() {
  const tester = new SwissQualityBoardTester();
  try {
    await tester.runFullTestSuite();
  } catch (error) {
    console.error("Test suite failed:", error);
    process.exit(1);
  }
}

main();
