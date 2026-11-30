import { expect, test } from "@playwright/test";

for (const language of ["de", "fr", "it", "en"]) {
  test(`Upcoming events are not in the past (${language})`, async ({ page }) => {
    const response = await page.goto("https://swissqualityboard.ch/#/aktuelles", {
      waitUntil: "domcontentloaded",
    });
    expect(response?.ok(), "The events page must load").toBe(true);
    await page.locator(`button[data-lang="${language}"]`).click();

    await expect(page.locator("#eventList")).toBeVisible();
    const cards = page.locator("#eventList .event");
    const events = await cards.evaluateAll((elements) =>
      elements.map((element) => ({
        title: element.querySelector("h3")?.textContent?.trim() ?? "",
        dayMonth: element.querySelector(".event-date strong")?.textContent?.trim() ?? "",
        year: element.querySelector(".event-date span")?.textContent?.trim() ?? "",
      })),
    );
    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Europe/Zurich",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
    const problems: string[] = [];

    for (const event of events) {
      const match = /^(\d{1,2})\.(\d{1,2})\.?$/.exec(event.dayMonth);
      if (!match || !/^\d{4}$/.test(event.year) || !event.title) {
        problems.push(`Unrecognised event: ${JSON.stringify(event)}`);
        continue;
      }
      const day = Number(match[1]);
      const month = Number(match[2]);
      const year = Number(event.year);
      const date = new Date(Date.UTC(year, month - 1, day));
      if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
        problems.push(`Invalid date: ${event.title}: ${event.dayMonth}.${event.year}`);
        continue;
      }
      const iso = `${event.year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      if (iso < today) problems.push(`${event.title}: ${iso}`);
    }

    expect(problems, `Past or invalid events on ${today} (Europe/Zurich)`).toEqual([]);
  });
}
