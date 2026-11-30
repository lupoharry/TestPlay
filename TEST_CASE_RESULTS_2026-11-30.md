# Test case results - 30 November 2026

Target: https://swissqualityboard.ch/  
Rerun on 30 November 2026, Europe/Zurich: Jest ran 25 cases (11 passed, 14 failed); Playwright ran 305 cases across five projects (153 passed, 152 failed). This is a snapshot, not a live result.

**Pass** and **Fail** are test-run outcomes, not proof of website compliance or a confirmed defect. **Not run** means that case was not executed in that browser. See [the findings report](TEST_REPORT_2026-11-30.md) for limitations and confirmed findings.

The older tests contain known false positives and coverage gaps: they assume separate language URLs, examine hidden pages, and include weak assertions. Their passes do not constitute a complete link, typo, mobile or accessibility audit.

## Jest: 25 cases

| Test case | Result |
| --- | --- |
| <mark style="background-color:#d6ecff;color:inherit">Main page should be accessible</mark> | Pass |
| <mark style="background-color:#d6ecff;color:inherit">All language versions should be accessible</mark> | Fail |
| Language switcher buttons should exist on main page | Pass |
| Language switching should return 200 status | Fail |
| German version: No deadlinks on main navigation | Pass |
| English version: No deadlinks on main navigation | Fail |
| French version: No deadlinks on main navigation | Fail |
| Italian version: No deadlinks on main navigation | Fail |
| External links should return 2xx or 3xx status | Pass |
| <mark style="background-color:#d6ecff;color:inherit">Page should have proper heading hierarchy</mark> | Fail |
| <mark style="background-color:#d6ecff;color:inherit">All images should have alt attributes</mark> | Pass |
| <mark style="background-color:#d6ecff;color:inherit">Links should have descriptive text or aria-label</mark> | Pass |
| Should not have excessive DOM nesting | Pass |
| <mark style="background-color:#d6ecff;color:inherit">All form inputs should have associated labels</mark> | Fail |
| German version should not contain common typos | Pass |
| English version should not contain common typos | Fail |
| French version should not contain common French typos | Fail |
| Italian version should not contain common English typos | Fail |
| Page should not have horizontal scroll at mobile width | Pass |
| Should not have overflow:hidden on body causing scroll issues | Pass |
| All language versions should have main navigation | Fail |
| All language versions should have contact information | Fail |
| All pages should have proper charset declaration | Fail |
| Should have security headers | Fail |
| Should not have sensitive information in HTTP headers | Pass |

## Existing browser tests: 24 cases across 5 projects

Mobile projects were generally overridden to a desktop viewport by the existing `beforeEach`; only individual mobile tests explicitly use 375px. Screenshot failures were caused by absent baselines. The rerun executed every project configured in Playwright.

| Test case | Chromium | Firefox | WebKit | Mobile Chrome | Mobile Safari |
| --- | --- | --- | --- | --- | --- |
| [Page Load & Navigation › Main page should load without errors](sqb-e2e.spec.ts#L18) | Pass | Pass | Pass | Fail | Pass |
| [Page Load & Navigation › All language versions should load](sqb-e2e.spec.ts#L33) | Pass | Pass | Pass | Fail | Pass |
| [Scroll Behavior Tests › Main page should scroll smoothly without jumps](sqb-e2e.spec.ts#L43) | Pass | Pass | Pass | Fail | Pass |
| [Scroll Behavior Tests › Should not have horizontal scrollbar](sqb-e2e.spec.ts#L61) | Pass | Pass | Pass | Fail | Pass |
| [Scroll Behavior Tests › Fixed header should not block content](sqb-e2e.spec.ts#L73) | Fail | Pass | Pass | Fail | Pass |
| [Scroll Behavior Tests › All sections should be accessible by scrolling](sqb-e2e.spec.ts#L99) | Fail | Fail | Fail | Fail | Fail |
| [Link Validation - Browser Based › All navigation links should be clickable](sqb-e2e.spec.ts#L120) | Pass | Pass | Pass | Fail | Pass |
| [Link Validation - Browser Based › Links should not have broken hrefs](sqb-e2e.spec.ts#L137) | Fail | Pass | Pass | Fail | Pass |
| [Link Validation - Browser Based › External links should have proper attributes](sqb-e2e.spec.ts#L154) | Pass | Pass | Pass | Pass | Pass |
| [Language Switcher Tests › Language switcher should be visible](sqb-e2e.spec.ts#L174) | Pass | Pass | Pass | Pass | Pass |
| [Language Switcher Tests › Should switch languages without errors](sqb-e2e.spec.ts#L183) | Fail | Fail | Fail | Fail | Fail |
| [Language Switcher Tests › Language versions should load with correct content](sqb-e2e.spec.ts#L201) | Fail | Fail | Fail | Fail | Fail |
| [Mobile Responsiveness › Mobile viewport should not have horizontal scroll](sqb-e2e.spec.ts#L220) | Pass | Pass | Pass | Pass | Pass |
| [Mobile Responsiveness › Mobile menu should work if available](sqb-e2e.spec.ts#L235) | Pass | Pass | Pass | Pass | Pass |
| [Mobile Responsiveness › Text should be readable at mobile size](sqb-e2e.spec.ts#L257) | Fail | Fail | Fail | Fail | Fail |
| <mark style="background-color:#d6ecff;color:inherit">[Accessibility Tests › Page should have proper heading structure](sqb-e2e.spec.ts#L282)</mark> | Fail | Fail | Fail | Fail | Fail |
| <mark style="background-color:#d6ecff;color:inherit">[Accessibility Tests › All form inputs should be accessible](sqb-e2e.spec.ts#L294)</mark> | Fail | Fail | Fail | Fail | Fail |
| <mark style="background-color:#d6ecff;color:inherit">[Accessibility Tests › All images should have alt text](sqb-e2e.spec.ts#L313)</mark> | Pass | Pass | Pass | Pass | Pass |
| <mark style="background-color:#d6ecff;color:inherit">[Accessibility Tests › Should support keyboard navigation](sqb-e2e.spec.ts#L330)</mark> | Pass | Pass | Pass | Pass | Pass |
| [UI Visual & Layout Tests › Should take screenshot for visual regression](sqb-e2e.spec.ts#L346) | Fail | Fail | Fail | Fail | Fail |
| [UI Visual & Layout Tests › Should not have missing images](sqb-e2e.spec.ts#L357) | Pass | Pass | Pass | Pass | Pass |
| [UI Visual & Layout Tests › Should not have layout shifts (CLS issues)](sqb-e2e.spec.ts#L371) | Pass | Pass | Pass | Pass | Pass |
| [Performance & Loading › Page should load within acceptable time](sqb-e2e.spec.ts#L401) | Pass | Pass | Pass | Pass | Pass |
| [Performance & Loading › Should not have render-blocking resources](sqb-e2e.spec.ts#L410) | Fail | Fail | Fail | Fail | Fail |

## Event freshness: 4 cases

All cases found three past events in every configured project.

| Language | Chromium | Firefox | WebKit | Mobile Chrome | Mobile Safari |
| --- | --- | --- | --- | --- | --- |
| DE | Fail | Fail | Fail | Fail | Fail |
| FR | Fail | Fail | Fail | Fail | Fail |
| IT | Fail | Fail | Fail | Fail | Fail |
| EN | Fail | Fail | Fail | Fail | Fail |

## Automated accessibility: 28 cases

WCAG 2.0/2.1/2.2 A/AA axe rule tags across all configured projects. Homepage colour-contrast items require manual review, even where the automated test passed. Automated results do not establish WCAG or eCH-0059 conformance.

| Test case | Chromium | Firefox | WebKit | Mobile Chrome | Mobile Safari |
| --- | --- | --- | --- | --- | --- |
| <mark style="background-color:#d6ecff;color:inherit">WCAG automated checks: home (de)</mark> | Pass; manual review | Pass; manual review | Pass; manual review | Fail | Fail |
| <mark style="background-color:#d6ecff;color:inherit">WCAG automated checks: home (fr)</mark> | Pass; manual review | Pass; manual review | Pass; manual review | Fail | Fail |
| <mark style="background-color:#d6ecff;color:inherit">WCAG automated checks: home (it)</mark> | Pass; manual review | Pass; manual review | Pass; manual review | Fail | Fail |
| <mark style="background-color:#d6ecff;color:inherit">WCAG automated checks: home (en)</mark> | Pass; manual review | Pass; manual review | Pass; manual review | Fail | Fail |
| <mark style="background-color:#d6ecff;color:inherit">WCAG automated checks: aktuelles (de)</mark> | Pass | Pass | Pass | Fail | Fail |
| <mark style="background-color:#d6ecff;color:inherit">WCAG automated checks: aktuelles (fr)</mark> | Pass | Pass | Pass | Fail | Fail |
| <mark style="background-color:#d6ecff;color:inherit">WCAG automated checks: aktuelles (it)</mark> | Pass | Pass | Pass | Fail | Fail |
| <mark style="background-color:#d6ecff;color:inherit">WCAG automated checks: aktuelles (en)</mark> | Pass | Pass | Pass | Fail | Fail |
| <mark style="background-color:#d6ecff;color:inherit">WCAG automated checks: downloads (de)</mark> | Pass | Pass | Pass | Fail | Fail |
| <mark style="background-color:#d6ecff;color:inherit">WCAG automated checks: downloads (fr)</mark> | Pass | Pass | Pass | Fail | Fail |
| <mark style="background-color:#d6ecff;color:inherit">WCAG automated checks: downloads (it)</mark> | Pass | Pass | Pass | Fail | Fail |
| <mark style="background-color:#d6ecff;color:inherit">WCAG automated checks: downloads (en)</mark> | Pass | Pass | Pass | Fail | Fail |
| <mark style="background-color:#d6ecff;color:inherit">WCAG automated checks: provider (de)</mark> | Pass | Pass | Pass | Fail | Fail |
| <mark style="background-color:#d6ecff;color:inherit">WCAG automated checks: provider (fr)</mark> | Pass | Pass | Pass | Fail | Fail |
| <mark style="background-color:#d6ecff;color:inherit">WCAG automated checks: provider (it)</mark> | Pass | Pass | Pass | Fail | Fail |
| <mark style="background-color:#d6ecff;color:inherit">WCAG automated checks: provider (en)</mark> | Pass | Pass | Pass | Fail | Fail |
| <mark style="background-color:#d6ecff;color:inherit">WCAG automated checks: mitglieder (de)</mark> | Pass | Pass | Pass | Fail | Fail |
| <mark style="background-color:#d6ecff;color:inherit">WCAG automated checks: mitglieder (fr)</mark> | Pass | Pass | Pass | Fail | Fail |
| <mark style="background-color:#d6ecff;color:inherit">WCAG automated checks: mitglieder (it)</mark> | Pass | Pass | Pass | Fail | Fail |
| <mark style="background-color:#d6ecff;color:inherit">WCAG automated checks: mitglieder (en)</mark> | Pass | Pass | Pass | Fail | Fail |
| <mark style="background-color:#d6ecff;color:inherit">WCAG automated checks: impressum (de)</mark> | Pass | Pass | Pass | Fail | Fail |
| <mark style="background-color:#d6ecff;color:inherit">WCAG automated checks: impressum (fr)</mark> | Pass | Pass | Pass | Fail | Fail |
| <mark style="background-color:#d6ecff;color:inherit">WCAG automated checks: impressum (it)</mark> | Pass | Pass | Pass | Fail | Fail |
| <mark style="background-color:#d6ecff;color:inherit">WCAG automated checks: impressum (en)</mark> | Pass | Pass | Pass | Fail | Fail |
| <mark style="background-color:#d6ecff;color:inherit">WCAG automated checks: datenschutz (de)</mark> | Fail | Fail | Fail | Fail | Fail |
| <mark style="background-color:#d6ecff;color:inherit">WCAG automated checks: datenschutz (fr)</mark> | Fail | Fail | Fail | Fail | Fail |
| <mark style="background-color:#d6ecff;color:inherit">WCAG automated checks: datenschutz (it)</mark> | Fail | Fail | Fail | Fail | Fail |
| <mark style="background-color:#d6ecff;color:inherit">WCAG automated checks: datenschutz (en)</mark> | Fail | Fail | Fail | Fail | Fail |

## Passive security: 5 cases

Homepage HTTPS response only. Missing hardening headers are findings, not proof of exploitation.

| Test case | Chromium | Firefox | WebKit | Mobile Chrome | Mobile Safari |
| --- | --- | --- | --- | --- | --- |
| HTTPS response includes HSTS | Pass | Pass | Pass | Pass | Pass |
| HTML response sends nosniff | Fail | Fail | Fail | Fail | Fail |
| HTML response has a content security policy | Fail | Fail | Fail | Fail | Fail |
| HTML response restricts framing | Fail | Fail | Fail | Fail | Fail |
| Cookies set by the homepage have Secure and SameSite | Pass; no cookies issued | Pass; no cookies issued | Pass; no cookies issued | Pass; no cookies issued | Pass; no cookies issued |

## Other checks

| Check | Result |
| --- | --- |
| TypeScript compilation after changes | Pass |
| Existing scanner | Initial run failed to compile; compilation fixed, but no reliable scan was run. |
| Manual WCAG/eCH-0059 review | Not run |

For causes, affected event dates, security-header details, axe findings and reproducibility commands, see [the findings report](TEST_REPORT_2026-11-30.md).
