# Swiss Quality Board test report

**Site:** https://swissqualityboard.ch/  
**Date:** 30 November 2026, Europe/Zurich  
**Overall:** Failures found; coverage is incomplete.

## Confirmed finding: past events advertised as upcoming

The [news and events page](https://swissqualityboard.ch/#/aktuelles) describes
its events as upcoming and still displays registration links for these entries:

| Date | Event |
| --- | --- |
| 17 September 2026 | SQB founding event & networking |
| 22 October 2026 | Webinar: CT-FT at a glance |
| 12 November 2026 | Working group: CTFL localisation German (Switzerland) |

All three are in the past as of 30 November 2026. The same three entries were
observed in German, French, Italian and English. Review whether to remove them,
move them to an archive or mark them as past and remove their registration links.

The new `sqb-events.spec.ts` test checks the rendered event cards in each
language against the current Swiss date. All four Chromium cases failed on
these past dates, as expected.

## Execution results

| Check | Outcome |
| --- | --- |
| TypeScript `npx.cmd tsc --noEmit --pretty false` | Passed after correcting compilation errors. |
| Jest, after fixing test discovery and compilation | 11 passed, 14 failed, 25 total. |
| Existing Playwright E2E suite | 80 passed, 40 failed, 120 total across Chromium, Firefox, WebKit and two mobile projects. |
| New event test, Chromium | 0 passed, 4 failed; all four languages reported the same three past events. |
| Existing scanner | Failed to compile on its initial run; the compilation issue was corrected, but its results would still be unreliable, so it was not rerun as an audit. |

The E2E suite was run before the event test was added to the Playwright
configuration. The event test was run separately on Chromium, not on all five
browser projects.

## Other observations and limitations

- **Links:** No complete dead-link audit was performed. The existing scanner
  creates pending link results but never calls its status-checking function;
  its crawl is also not awaited. Jest checks only a small sample. It incorrectly
  assumes language versions exist at `/en`, `/fr` and `/it`; the site instead
  switches language with buttons. The resulting 404s do not establish broken
  links on the website. External link tests also allow 4xx responses.
- **Typos:** No reliable multilingual spelling audit was performed. Existing
  checks use a small English typo list against raw HTML and do not establish
  spelling quality in German, French or Italian.
- **Scrolling:** Homepage horizontal-overflow checks passed at the suite's
  desktop and 375px mobile widths for all five projects. This is not a
  full-site or all-language scroll audit. The check intended to scroll through
  all sections failed in all five projects, but targets hidden sections from
  inactive pages, so it does not establish a site defect.
- **Other E2E failures:** The old suite uses ambiguous selectors, assumes
  language changes alter the URL, counts headings and inputs in hidden pages,
  and measures paint without navigating. Five screenshot tests had no baseline;
  their automatically generated images are not reviewed visual baselines.
  These failures should not be classified as confirmed website defects.
- The suite sets a desktop viewport in `beforeEach`, including in its mobile
  projects, except where individual tests explicitly override it. Browser pass
  counts therefore do not demonstrate complete mobile-device coverage.
- The Jest heading and label failures include hidden pages and require manual
  validation. Header and charset checks also failed, but are outside the
  requested link, typo, scroll and event review.

## Reproduce the event check

From this directory in PowerShell:

```powershell
npx.cmd playwright test sqb-events.spec.ts --project=chromium
```

The complete browser suite can be run with `npm.cmd run test:e2e`; its known
test defects above must be addressed before using its results as a site-wide
quality verdict.

## Security and accessibility extension

The new tests were run in Chromium on 30 November 2026:

| Check | Result |
| --- | --- |
| Automated WCAG checks: seven routes, four languages | 24 passed, 4 failed; the four failures are the privacy page in each language. |
| Passive homepage security checks | 2 passed, 3 failed. The cookie check passed because no cookies were issued; cookie flags were therefore not evaluated. |
| TypeScript compilation | Passed. |

### Accessibility findings

- On the [privacy page](https://swissqualityboard.ch/#/datenschutz), axe
  reported two links in each language that are not sufficiently distinguished
  from surrounding text without relying on colour (`link-in-text-block`,
  WCAG 1.4.1). The reported contrast between link and surrounding text is
  2.72:1 against a 3:1 threshold, and the links lack an underline.
- On the homepage in all four languages, axe reported colour-contrast items
  requiring manual review. These are **incomplete**, not confirmed failures or
  passes.

The suite uses axe-core's automated WCAG 2.0, 2.1 and 2.2 level A/AA rule tags,
not every success criterion. It checks rendered pages after language selection
and reveal transitions. Manual keyboard, screen-reader, zoom/reflow, focus,
touch, PDF and user testing remain necessary. Passing automated checks does
not demonstrate WCAG or eCH-0059 conformance.

[eCH-0059 version 3.0](https://www.ech.ch/de/ech/ech-0059/3.0) is based on
WCAG 2.1 and includes additional measures; WCAG 2.2 is an additional test
target. The applicable eCH provisions, accessibility statement and feedback
mechanism require separate review. This report does not determine legal
applicability.

### Passive security findings

The homepage HTTPS response included HSTS (`max-age=16000000`). The following
response headers were absent during this run:

- `X-Content-Type-Options: nosniff`.
- An enforced `Content-Security-Policy` header restricting resource loading.
- `X-Frame-Options` or a CSP `frame-ancestors` restriction.

These are hardening findings, not proof of an exploitable vulnerability.
The checks cover the homepage response only, not authenticated flows or all
assets, and do not assess whether any supplied policy is comprehensive.

Reproduce the new checks and review their attached axe JSON:

```powershell
npx.cmd playwright test sqb-accessibility.spec.ts sqb-security.spec.ts --project=chromium
npx.cmd playwright show-report
```
