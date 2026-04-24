# PitClub Intelligence Hub Startup Script

Write-Host "--- Starting PitClub Intelligence Platform ---" -ForegroundColor Red
Write-Host "Every lap matters. Strategy starts now.`n" -ForegroundColor White

# 1. Backend Setup
Write-Host "[1/3] Initiating PitClub Engine (FastAPI)..." -ForegroundColor Yellow

$PythonCmd = "python"
if (-not (Get-Command "python" -ErrorAction SilentlyContinue)) {
    if (Get-Command "python3" -ErrorAction SilentlyContinue) {
        $PythonCmd = "python3"
    } else {
        Write-Error "Python not found. Please install Python."
        exit
    }
}

Start-Process -NoNewWindow -FilePath $PythonCmd -ArgumentList "-m uvicorn backend.main:app --host 0.0.0.0 --port 8000"

# 2. Frontend Setup
Write-Host "`n[2/3] Synchronizing Neural Interface (npm install)..." -ForegroundColor Yellow
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
Push-Location "$ScriptDir\frontend"
npm install --quiet

Write-Host "`n[3/3] Deploying Neural Interface (Vite)..." -ForegroundColor Yellow
npm run dev
Pop-Location

Write-Host "`n--- PitClub is Operational! ---" -ForegroundColor Green
Write-Host "Intelligence Dashboard: http://localhost:5173"
Write-Host "Neural Hub API: http://localhost:8000"
