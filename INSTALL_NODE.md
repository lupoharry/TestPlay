# 🚀 Installing Node.js - Required Setup

Your system doesn't have Node.js installed yet. This is required to run the test suite.

## ⚠️ Current Status
```
npm: Not installed ❌
Node.js: Not installed ❌
```

## 📥 Installation Guide

### Option 1: Download from Official Website (Recommended)

1. **Go to:** https://nodejs.org/
2. **Download:** LTS version (Latest Stable - recommended 18.x or 20.x)
3. **Run Installer:** Double-click the downloaded `.msi` file
4. **Follow Setup Wizard:**
   - Accept License Agreement
   - Choose Installation Directory (default is fine)
   - Check "Add to PATH" (important!)
   - Complete Installation

### Option 2: Using Chocolatey (if installed)

```powershell
choco install nodejs
```

### Option 3: Using Windows Package Manager (winget)

```powershell
winget install OpenJS.NodeJS
```

## ✅ Verify Installation

After installation, **close and reopen PowerShell**, then run:

```powershell
node --version
npm --version
```

You should see output like:
```
v20.10.0
9.2.0
```

## 🔧 Troubleshooting

### "Command not found" after installation?
- **Solution:** Close ALL PowerShell windows and reopen PowerShell
- The PATH environment variable needs to be reloaded

### Still not working?
- **Solution:** Restart your computer completely

### Want to verify PATH?
```powershell
$env:Path -split ';' | Select-String 'nodejs'
```

## 📋 System Requirements

- Windows 7 or later (Windows 10/11 recommended)
- 100 MB free disk space
- Administrator access (may be needed for installation)

## 🎯 Next Steps

Once Node.js is installed:

1. **Verify Installation:**
   ```powershell
   node --version
   npm --version
   ```

2. **Install Project Dependencies:**
   ```powershell
   cd C:\Users\lupoh\Downloads\TestPlay
   npm install
   ```

3. **Install Playwright Browsers:**
   ```powershell
   npx playwright install
   ```

4. **Run Tests:**
   ```powershell
   npm test
   ```

## 📚 More Information

- **Node.js Official:** https://nodejs.org/
- **npm Documentation:** https://docs.npmjs.com/
- **LTS vs Current:** LTS is recommended for stability

## 💾 Disk Space Requirements

- Node.js: ~200 MB
- npm modules: ~500-800 MB
- Playwright browsers: ~1-2 GB

**Total:** ~3 GB free space recommended

---

**Once installed, return to run your tests!** 🚀
