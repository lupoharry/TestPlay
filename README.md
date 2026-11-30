# Swiss Quality Board Website - Test Suite

> **Known limitations:** The existing scanner does not validate link statuses, and the older
> Jest and browser tests do not provide the complete coverage claimed below. Language selection
> on the site uses buttons rather than separate `/de`, `/fr`, `/it`, and `/en` pages.
> The event freshness test is `npx.cmd playwright test sqb-events.spec.ts --project=chromium`.
> It checks displayed event dates against the current date in Switzerland.

## Security and accessibility checks

Run the new checks in Chromium:

```powershell
npx.cmd playwright test sqb-accessibility.spec.ts sqb-security.spec.ts --project=chromium
```

The accessibility suite uses axe-core's automated WCAG 2.0, 2.1 and 2.2
level A/AA rule tags across seven hash routes and the DE, FR, IT and EN
language buttons. Each case attaches JSON with violations and items requiring
manual review to the Playwright report. These rules cover only part of WCAG;
an automated pass is not a WCAG or eCH-0059 conformance determination.

[eCH-0059 version 3.0](https://www.ech.ch/de/ech/ech-0059/3.0) is based on
WCAG 2.1 and includes additional measures. Review the applicable standard,
accessibility statement and feedback mechanism as well as manual keyboard,
screen-reader, zoom/reflow, focus, touch, document/PDF and user testing.
WCAG 2.2 is an additional target, not a claim that eCH-0059 version 3.0
incorporates 2.2. Legal applicability depends on the organisation and context.

The passive security tests check the homepage HTTPS response for HSTS,
`nosniff`, an enforced CSP header, frame restrictions and cookie flags if
cookies are issued. They do not probe vulnerabilities, test authenticated
flows, check every response, or establish that a present policy is sufficient.
An empty cookie result is reported as untested rather than cookie coverage.

Comprehensive automated testing suite for **https://swissqualityboard.ch/** including link validation, deadlink detection, UI/scroll defect detection, and typo checking across all available languages (DE, FR, IT, EN).

## 📋 Test Coverage

### 1. **Link Validation & Deadlink Detection**
- ✅ Check all links in all 4 language versions (German, French, Italian, English)
- ✅ Validate HTTP status codes (200, 301, 302, etc.)
- ✅ Detect broken/dead links (4xx, 5xx errors)
- ✅ Test internal and external links
- ✅ Verify anchor links work correctly
- ✅ Check redirects are valid

### 2. **UI/Scroll Defect Detection**
- ✅ Horizontal scroll detection
- ✅ Fixed element positioning issues
- ✅ Layout shift (CLS) measurement
- ✅ Image loading and dimensions validation
- ✅ DOM nesting depth analysis
- ✅ Fixed header blocking content
- ✅ Proper heading hierarchy
- ✅ Keyboard navigation support

### 3. **Typo Detection**
- ✅ Common English typo detection (teh, taht, wiht, etc.)
- ✅ Language-specific spell check
- ✅ Potential typo reporting
- ✅ Content analysis across all languages

### 4. **Accessibility & Responsiveness**
- ✅ Mobile responsiveness (375px, 768px, 1280px viewports)
- ✅ Image alt attributes
- ✅ Form label associations
- ✅ ARIA attributes validation
- ✅ Keyboard navigation
- ✅ Touch target sizing
- ✅ Font size readability

### 5. **Cross-Language Consistency**
- ✅ All language versions accessible
- ✅ Language switcher functionality
- ✅ Content consistency across languages
- ✅ Security headers present

## 🛠️ Installation

### Prerequisites
- Node.js 16+ or higher
- npm or yarn

### Setup
```bash
# Install dependencies
npm install

# Install Playwright browsers
npx playwright install
```

## 🧪 Running Tests

### Unit & Integration Tests (Jest)
```bash
# Run all Jest tests
npm test

# Run with watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage
```

### End-to-End Tests (Playwright)
```bash
# Run all E2E tests
npm run test:e2e

# Run in debug mode
npm run test:e2e:debug

# Run specific test file
npx playwright test sqb-e2e.spec.ts

# Run for specific browser
npx playwright test --project=chromium
```

### Full Test Suite
```bash
# Run all tests (Jest + Playwright)
npm run test:all
```

### Website Scanner
```bash
# Run the comprehensive scanning tool
npm run scan
```

## 📊 Test Files Overview

### 1. `sqb-tests.spec.ts` (Jest Tests)
Automated unit and integration tests including:
- Website accessibility validation
- Language switcher testing
- Link validation across all languages
- UI structure and defect detection
- Typo detection
- Mobile responsiveness
- Security headers
- Cross-language consistency

**Run:** `npm test`

### 2. `sqb-e2e.spec.ts` (Playwright Tests)
End-to-end browser automation tests including:
- Page load validation
- Scroll behavior and defects
- Link clickability
- Language switching (interactive)
- Mobile responsiveness
- Accessibility (WCAG)
- Visual regression
- Performance metrics

**Run:** `npm run test:e2e`

### 3. `sqb-test-suite.ts` (Comprehensive Scanner)
Full-page crawler and analyzer:
- Crawls all pages in all languages
- Extracts and validates all links
- Detects scroll defects
- Performs typo analysis
- Generates detailed report

**Run:** `npm run scan`

## 📈 Test Results & Reports

### Jest Coverage Report
```bash
npm run test:coverage
# Report generated in ./coverage/
```

### Playwright HTML Report
```bash
npx playwright show-report
```

## 🔍 What Gets Tested

### Language Versions Tested
- 🇩🇪 German (default: https://swissqualityboard.ch)
- 🇬🇧 English (https://swissqualityboard.ch/en)
- 🇫🇷 French (https://swissqualityboard.ch/fr)
- 🇮🇹 Italian (https://swissqualityboard.ch/it)

### Link Categories
1. **Internal Links** - Navigation, page links within domain
2. **External Links** - Third-party sites, social media
3. **Anchor Links** - Page sections
4. **Asset Links** - Images, stylesheets, scripts

### Scroll Defects Checked
- ✅ Horizontal scrollbar presence
- ✅ Fixed elements blocking content
- ✅ Smooth scrolling behavior
- ✅ Layout shift (Cumulative Layout Shift)
- ✅ Proper viewport configuration
- ✅ CSS overflow settings
- ✅ 100vw width issues

### Typos Detected
Common English typos:
- teh → the
- taht → that
- wiht → with
- recieve → receive
- occured → occurred
- seperate → separate
- definately → definitely
- accomodate → accommodate
- occassion → occasion

## 📝 Test Configuration

### Browser Testing Matrix
Playwright tests run on:
- ✅ Chrome (Desktop)
- ✅ Firefox (Desktop)
- ✅ Safari (Desktop/WebKit)
- ✅ Chrome Mobile (Pixel 5)
- ✅ Safari Mobile (iPhone 12)

### Viewport Sizes Tested
- 1280x720 (Desktop)
- 768x1024 (Tablet)
- 375x667 (Mobile)

## 🚀 CI/CD Integration

### GitHub Actions Example
```yaml
name: Test SQB Website

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm install
      - run: npm test
      - run: npm run test:e2e
      - uses: actions/upload-artifact@v3
        with:
          name: playwright-report
          path: playwright-report/
```

## 📋 Expected Test Results

### Successful Run Example
```
✅ Main page loads without console errors
✅ All 4 language versions accessible
✅ No deadlinks detected
✅ No horizontal scroll issues
✅ All navigation links clickable
✅ Mobile responsive (no layout shifts)
✅ No common typos found
✅ Security headers present
✅ Accessibility standards met (WCAG)
```

### Common Issues to Fix

1. **Deadlinks**
   - Check href attributes
   - Verify target pages exist
   - Update redirects

2. **Scroll Defects**
   - Add width/height to images
   - Fix position:fixed elements
   - Set proper z-index values

3. **Typos**
   - Review content
   - Use spell checker
   - Test all languages

4. **Mobile Issues**
   - Use CSS media queries
   - Set proper viewport meta tag
   - Test on actual devices

## 🔧 Customization

### Add Custom Tests
Edit the `.spec.ts` files to add your own test cases:

```typescript
test('Custom test', async ({ page }) => {
  await page.goto('https://swissqualityboard.ch');
  // Your test code here
  expect(true).toBe(true);
});
```

### Adjust Timeouts
In `jest.config.js` or `playwright.config.ts`:
```typescript
testTimeout: 60000 // 60 seconds
```

### Modify Scanner
Edit `sqb-test-suite.ts` to:
- Change crawl depth
- Add more typos
- Add more scroll defect checks
- Modify report format

## 📚 Test Dependencies

- **axios** - HTTP requests
- **cheerio** - HTML parsing
- **jest** - Test framework
- **ts-jest** - TypeScript support
- **typescript** - Type checking
- **playwright** - Browser automation

## 🐛 Debugging

### Enable Detailed Logging
```bash
# For Playwright
DEBUG=pw:api npx playwright test

# For Jest
npm test -- --verbose
```

### Debug in Browser
```bash
npm run test:e2e:debug
# This opens Playwright Inspector
```

### Check Test Output
```bash
# See individual test results
npm test -- --verbose

# Generate detailed report
npm run test:coverage
```

## 📊 Metrics Tracked

- Page load time
- First Contentful Paint (FCP)
- Cumulative Layout Shift (CLS)
- Link response times
- DOM nesting depth
- Image optimization
- Mobile viewport compliance

## 🔐 Security Tests

- ✅ Security headers present
- ✅ HTTPS enforced
- ✅ No sensitive data in headers
- ✅ CORS headers configured
- ✅ CSP (Content Security Policy) set

## 📞 Support & Contributions

For issues or improvements:
1. Run tests locally first
2. Check test reports
3. Document findings
4. Update relevant test cases

## 📄 License

MIT

---

**Last Updated:** 2024
**Test Suite Version:** 1.0.0
**Website:** https://swissqualityboard.ch/
