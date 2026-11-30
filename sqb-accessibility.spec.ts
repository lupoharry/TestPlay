import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const routes = [
  { hash: "#/", id: "home" },
  { hash: "#/aktuelles", id: "aktuelles" },
  { hash: "#/downloads", id: "downloads" },
  { hash: "#/provider", id: "provider" },
  { hash: "#/mitglieder", id: "mitglieder" },
  { hash: "#/impressum", id: "impressum" },
  { hash: "#/datenschutz", id: "datenschutz" },
];
const languages = ["de", "fr", "it", "en"];
const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

for (const route of routes) {
  for (const language of languages) {
    test(`WCAG automated checks: ${route.id} (${language})`, async ({ page }, testInfo) => {
      const response = await page.goto(`https://swissqualityboard.ch/${route.hash}`, {
        waitUntil: "domcontentloaded",
      });
      expect(response?.ok(), "The site must load").toBe(true);
      await expect(page.locator(`#page-${route.id}`)).toHaveClass(/current/);
      await page.locator(`button[data-lang="${language}"]`).click();
      await expect(page.locator(`button[data-lang="${language}"]`)).toHaveAttribute("aria-pressed", "true");
      await page.waitForFunction(() => !document.querySelector(".page.current .reveal:not(.in)"));
      await page.waitForFunction(() =>
        Array.from(document.querySelectorAll(".page.current .reveal")).every((element) =>
          element.getAnimations().every((animation) => animation.playState !== "running"),
        ),
      );
      await page.evaluate(() => document.fonts.ready);

      const results = await new AxeBuilder({ page }).withTags(tags).analyze();
      const details = {
        route: route.hash,
        language,
        axeVersion: results.testEngine.version,
        tags,
        violations: results.violations,
        incomplete: results.incomplete,
      };
      await testInfo.attach("axe-results.json", {
        body: JSON.stringify(details, null, 2),
        contentType: "application/json",
      });
      const violations = results.violations.map((rule) => ({
        id: rule.id,
        impact: rule.impact,
        description: rule.help,
        helpUrl: rule.helpUrl,
        nodes: rule.nodes.map((node) => ({ target: node.target, summary: node.failureSummary })),
      }));
      expect(violations, `Automated accessibility violations on ${route.hash} (${language})`).toEqual([]);
    });
  }
}
