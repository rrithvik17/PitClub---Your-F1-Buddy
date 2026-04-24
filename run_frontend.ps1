# PitClub Frontend Startup Script

Write-Host "--- Deploying PitClub Intelligence Dashboard (Frontend) ---" -ForegroundColor Red
Write-Host "Synchronizing React interface...`n" -ForegroundColor White

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
Push-Location "$ScriptDir\frontend"

# Check if node_modules exists, if not install
if (-not (Test-Path "node_modules")) {
    Write-Host "node_modules not found. Running npm install..." -ForegroundColor Yellow
    npm install
}

# Run Vite
npm run dev

Pop-Location
