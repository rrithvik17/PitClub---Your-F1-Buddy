# PitClub Backend Startup Script

Write-Host "--- Initiating PitClub Neural Hub (Backend) ---" -ForegroundColor Red
Write-Host "Loading session data and simulation engines...`n" -ForegroundColor White

$PythonCmd = "python"
if (-not (Get-Command "python" -ErrorAction SilentlyContinue)) {
    if (Get-Command "python3" -ErrorAction SilentlyContinue) {
        $PythonCmd = "python3"
    } else {
        Write-Error "Python not found. Please install Python."
        exit
    }
}

# Run Uvicorn
Invoke-Expression "$PythonCmd -m uvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload"
