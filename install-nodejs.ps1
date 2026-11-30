# Node.js Installation Helper Script
# Run this script to install Node.js automatically

Write-Host @"

╔════════════════════════════════════════════════════════════╗
║                                                            ║
║          Node.js Installation Helper Script               ║
║                                                            ║
║  This script will help you install Node.js on Windows     ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝

"@

# Check if Node.js is already installed
Write-Host "🔍 Checking if Node.js is installed..."
$nodeInstalled = $null -ne (Get-Command node -ErrorAction SilentlyContinue)

if ($nodeInstalled) {
    Write-Host "✅ Node.js is already installed!" -ForegroundColor Green
    node --version
    npm --version
    exit 0
}

Write-Host "❌ Node.js not found. Installing..." -ForegroundColor Red
Write-Host ""

# Check for winget (modern Windows 10/11)
$wingetInstalled = $null -ne (Get-Command winget -ErrorAction SilentlyContinue)

if ($wingetInstalled) {
    Write-Host "📦 Using Windows Package Manager (winget) to install Node.js..."
    Write-Host ""
    
    # Install Node.js
    winget install OpenJS.NodeJS --accept-source-agreements
    
    # Refresh PATH
    Write-Host ""
    Write-Host "🔄 Refreshing environment variables..."
    $env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
    
    # Verify installation
    Write-Host ""
    Write-Host "✅ Verifying installation..."
    
    if ($null -ne (Get-Command node -ErrorAction SilentlyContinue)) {
        Write-Host "✅ Node.js installed successfully!" -ForegroundColor Green
        node --version
        npm --version
    } else {
        Write-Host "⚠️  Please restart PowerShell and try again" -ForegroundColor Yellow
    }
} else {
    Write-Host @"
⚠️  Windows Package Manager (winget) not found.

Please install Node.js manually:

1. Visit: https://nodejs.org/ (Download LTS version)
2. Run the installer
3. Make sure to check "Add to PATH"
4. Restart PowerShell
5. Run this script again

Or install Chocolatey first:
  https://chocolatey.org/install

"@ -ForegroundColor Yellow
}

Write-Host ""
Write-Host "════════════════════════════════════════════════════════════"
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "  1. Close and reopen PowerShell if prompted"
Write-Host "  2. Navigate to: cd C:\Users\lupoh\Downloads\TestPlay"
Write-Host "  3. Run: npm install"
Write-Host "  4. Run: npx playwright install"
Write-Host "  5. Run: npm test"
Write-Host ""
