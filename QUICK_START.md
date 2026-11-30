# Quick Start Guide - Swiss Quality Board Test Suite

## 🚀 Get Started in 5 Minutes

### Step 1: Clone/Setup Project
```bash
cd C:\Users\lupoh\Downloads\TestPlay
npm install
npx playwright install
```

### Step 2: Run Basic Tests
```bash
# Run all unit tests
npm test

# Run end-to-end tests
npm run test:e2e
```

### Step 3: View Results
- Jest results appear in terminal
- Playwright results open in browser automatically

## 📋 Test Categories Quick Reference

### Quick Link Check (2 minutes)
```bash
# Fast link validation
npm test -- sqb-tests.spec.ts -t "Link Validation"
```

### Full Scan (5-10 minutes)
```bash
# Comprehensive website scan
npm run scan
```

### Mobile Testing (5 minutes)
```bash
# Test mobile responsiveness
npm run test:e2e -- --project=mobile-chrome
```

### Accessibility Check (3 minutes)
```bash
# Check WCAG compliance
npm test -- sqb-tests.spec.ts -t "Accessibility"
```

## 🎯 Common Commands

```bash
# Run specific test suite
npm test -- sqb-tests.spec.ts

# Run specific E2E tests
npx playwright test sqb-e2e.spec.ts

# Debug mode (opens Playwright Inspector)
npm run test:e2e:debug

# Run with coverage report
npm run test:coverage

# Lint code
npm run lint

# Run all tests
npm run test:all
```

## 📊 Expected Test Duration

| Test Type | Duration | Tests |
|-----------|----------|-------|
| Jest (Unit) | 1-2 min | 15+ |
| Playwright (E2E) | 5-10 min | 30+ |
| Full Scanner | 10-15 min | Comprehensive |
| All Tests | 15-20 min | 50+ |

## ✅ What Gets Tested

### Language Coverage
- ✅ German (de)
- ✅ English (en)
- ✅ French (fr)
- ✅ Italian (it)

### Link Types
- ✅ Navigation links
- ✅ Internal links
- ✅ External links
- ✅ Anchor links

### Defects Detected
- ✅ Broken links (404, 500, timeouts)
- ✅ Horizontal scroll issues
- ✅ Layout shifts
- ✅ Missing image dimensions
- ✅ Accessibility issues
- ✅ Typos

### Browser Support
- ✅ Chrome
- ✅ Firefox
- ✅ Safari
- ✅ Mobile Chrome
- ✅ Mobile Safari

## 🔍 Sample Test Output

### Jest Test Results
```
PASS  sqb-tests.spec.ts
  SwissQualityBoard Website Tests
    Website Accessibility
      ✓ Main page should be accessible (234ms)
      ✓ All language versions should be accessible (567ms)
    Link Validation Tests
      ✓ German version: No deadlinks on main navigation (1200ms)
      ✓ English version: No deadlinks on main navigation (1100ms)
      ...
    
Test Suites: 1 passed, 1 total
Tests:       15 passed, 15 total
Time:        45.234 s
```

### Playwright Test Results
```
Running 30 tests using 5 workers

[chromium] › page-load.spec.ts:1
  ✓ Main page should load without errors

[firefox] › scroll-behavior.spec.ts:2
  ✓ Should scroll smoothly without jumps

[webkit] › links.spec.ts:1
  ✓ All navigation links should be clickable

30 passed (45s)
```

## 🐛 Troubleshooting

### Tests Timeout
```bash
# Increase timeout in jest.config.js
testTimeout: 60000 // 60 seconds
```

### Playwright Not Found
```bash
npx playwright install
```

### Module Not Found
```bash
npm install --save-dev [missing-module]
```

### Network Issues
```bash
# Tests require internet access to swissqualityboard.ch
# Check your connection and try again
```

## 📈 Test Reports Location

- **Jest Coverage:** `./coverage/`
- **Playwright HTML:** `./playwright-report/`
- **Screenshots:** `./test-results/`

## 🎓 Learning Resources

- [Jest Documentation](https://jestjs.io/)
- [Playwright Documentation](https://playwright.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Web Accessibility (WCAG)](https://www.w3.org/WAI/)

## 💡 Tips

1. **Fast Testing:** Run only the tests you need
   ```bash
   npm test -- -t "Link Validation"
   ```

2. **Debug Specific Test:** 
   ```bash
   npm run test:e2e:debug
   ```

3. **Watch Mode:** Auto-run tests when files change
   ```bash
   npm run test:watch
   ```

4. **Parallel Execution:** Tests run in parallel by default
   - Faster results
   - Better resource usage

5. **CI Integration:** Add to GitHub Actions for automated testing on every push

---

**Need Help?** Check the full README.md for detailed documentation.
