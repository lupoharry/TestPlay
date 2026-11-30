import { expect, test } from "@playwright/test";

test.describe("Passive security checks", () => {
  test("HTTPS response includes HSTS", async ({ request }) => {
    const response = await request.get("https://swissqualityboard.ch/");
    expect(response.ok()).toBe(true);
    expect(new URL(response.url()).protocol).toBe("https:");
    const hsts = response.headers()["strict-transport-security"] ?? "";
    const maxAge = /(?:^|;)\s*max-age\s*=\s*(\d+)/i.exec(hsts);
    expect(maxAge, "HSTS must include a positive max-age").not.toBeNull();
    expect(Number(maxAge?.[1])).toBeGreaterThan(0);
  });

  test("HTML response sends nosniff", async ({ request }) => {
    const response = await request.get("https://swissqualityboard.ch/");
    expect(response.ok()).toBe(true);
    expect(response.headers()["x-content-type-options"]?.toLowerCase()).toBe("nosniff");
  });

  test("HTML response has a content security policy", async ({ request }) => {
    const response = await request.get("https://swissqualityboard.ch/");
    expect(response.ok()).toBe(true);
    const policy = response.headers()["content-security-policy"] ?? "";
    expect(policy, "An enforced CSP should restrict resource loading").toMatch(/(?:^|;)\s*(?:default-src|script-src)\s+\S+/i);
  });

  test("HTML response restricts framing", async ({ request }) => {
    const response = await request.get("https://swissqualityboard.ch/");
    expect(response.ok()).toBe(true);
    const headers = response.headers();
    const frameOptions = (headers["x-frame-options"] ?? "").trim().toLowerCase();
    const frameAncestors = /(?:^|;)\s*frame-ancestors\s+([^;]+)/i.exec(headers["content-security-policy"] ?? "");
    const sources = frameAncestors?.[1].trim().toLowerCase().split(/\s+/) ?? [];
    const cspRestrictsFraming = sources.length > 0 && sources.every((source) => source === "'none'" || source === "'self'");
    expect(
      ["deny", "sameorigin"].includes(frameOptions) || cspRestrictsFraming,
      "Use X-Frame-Options DENY/SAMEORIGIN or an appropriate CSP frame-ancestors policy",
    ).toBe(true);
  });

  test("Cookies set by the homepage have Secure and SameSite", async ({ request }, testInfo) => {
    const response = await request.get("https://swissqualityboard.ch/");
    expect(response.ok()).toBe(true);
    const cookies = response.headersArray().filter((header) => header.name.toLowerCase() === "set-cookie");
    if (cookies.length === 0) {
      testInfo.annotations.push({ type: "coverage", description: "Homepage set no cookies; authenticated cookies were not checked." });
    }
    const issues = cookies.flatMap(({ value }) => {
      const parts = value.split(";").map((part) => part.trim());
      const name = parts[0].split("=")[0];
      const problems: string[] = [];
      if (!parts.some((part) => /^secure$/i.test(part))) problems.push(`${name}: missing Secure`);
      if (!parts.some((part) => /^samesite=(strict|lax|none)$/i.test(part))) problems.push(`${name}: missing or invalid SameSite`);
      return problems;
    });
    expect(issues).toEqual([]);
  });
});
