# SmartTask AI Planner - Development Startup Script
# This script starts both backend (Django) and frontend (Vite) servers

Write-Host "🚀 Starting SmartTask AI Planner..." -ForegroundColor Cyan
Write-Host ""

# Backend startup
Write-Host "📦 Starting Backend (Django) on http://127.0.0.1:8000..." -ForegroundColor Green
$backendPath = "backend/smarttask"
$backendJob = Start-Job -ScriptBlock {
    param($path)
    Set-Location $path
    $env:DATABASE_URL = "sqlite:///db.sqlite3"
    C:/Users/sumob/AppData/Local/Python/pythoncore-3.14-64/python.exe manage.py runserver 0.0.0.0:8000
} -ArgumentList $backendPath -Name "Backend"

Write-Host "✓ Backend started (Job ID: $($backendJob.Id))" -ForegroundColor Green
Write-Host ""

# Frontend startup
Write-Host "⚛️  Starting Frontend (React/Vite) on http://localhost:5173+" -ForegroundColor Blue
$frontendPath = "frontend"
$frontendJob = Start-Job -ScriptBlock {
    param($path)
    Set-Location $path
    npm run dev
} -ArgumentList $frontendPath -Name "Frontend"

Write-Host "✓ Frontend started (Job ID: $($frontendJob.Id))" -ForegroundColor Blue
Write-Host ""

Write-Host "═══════════════════════════════════════════════════════════" -ForegroundColor Yellow
Write-Host "✅ Both servers are running!" -ForegroundColor Green
Write-Host "═══════════════════════════════════════════════════════════" -ForegroundColor Yellow
Write-Host ""
Write-Host "📍 Backend API:" -ForegroundColor Cyan
Write-Host "   http://127.0.0.1:8000" -ForegroundColor White
Write-Host ""
Write-Host "🎨 Frontend App:" -ForegroundColor Cyan
Write-Host "   http://localhost:5173 (or auto-shifted port like 5174/5175)" -ForegroundColor White
Write-Host ""
Write-Host "📺 Output Streams:" -ForegroundColor Cyan
Write-Host "   Backend:  Get-Job | Where-Object Name -eq 'Backend' | Receive-Job -Keep" -ForegroundColor Gray
Write-Host "   Frontend: Get-Job | Where-Object Name -eq 'Frontend' | Receive-Job -Keep" -ForegroundColor Gray
Write-Host ""
Write-Host "🛑 To Stop Servers:" -ForegroundColor Cyan
Write-Host "   Get-Job -Name Backend,Frontend | Stop-Job" -ForegroundColor Gray
Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════" -ForegroundColor Yellow

# Keep script running and show live output
Write-Host ""
Write-Host "📡 Monitoring servers (Press Ctrl+C to exit)..." -ForegroundColor Yellow
Write-Host ""

while ($true) {
    $backendJob = Get-Job -Name Backend -ErrorAction SilentlyContinue
    $frontendJob = Get-Job -Name Frontend -ErrorAction SilentlyContinue
    
    if ($null -eq $backendJob -or $backendJob.State -eq "Failed") {
        Write-Host "❌ Backend job failed or stopped" -ForegroundColor Red
        break
    }
    if ($null -eq $frontendJob -or $frontendJob.State -eq "Failed") {
        Write-Host "❌ Frontend job failed or stopped" -ForegroundColor Red
        break
    }
    
    Start-Sleep -Seconds 5
}

Write-Host ""
Write-Host "Cleaning up..." -ForegroundColor Yellow
Get-Job -Name Backend,Frontend | Stop-Job -ErrorAction SilentlyContinue
Get-Job -Name Backend,Frontend | Remove-Job -ErrorAction SilentlyContinue
Write-Host "✓ Done" -ForegroundColor Green
