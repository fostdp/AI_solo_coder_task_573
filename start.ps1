# 复合材料调配模拟器 - 启动脚本
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  复合材料调配模拟器 - 启动脚本" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# 创建日志目录
$null = New-Item -ItemType Directory -Force -Path "logs"

# 启动Python微服务
Write-Host "[1/3] 启动Python计算微服务..." -ForegroundColor Yellow
$pythonJob = Start-Job -ScriptBlock {
    Set-Location $using:PWD\python-service
    pip install -r requirements.txt 2>&1 | Out-Null
    python app.py
} -Name "PythonService"
Start-Sleep -Seconds 3
Write-Host "      Python服务已启动 (端口: 5000)" -ForegroundColor Green

# 启动Node.js后端
Write-Host "[2/3] 启动Node.js API网关..." -ForegroundColor Yellow
$nodeJob = Start-Job -ScriptBlock {
    Set-Location $using:PWD\backend
    npm install 2>&1 | Out-Null
    npm start
} -Name "NodeService"
Start-Sleep -Seconds 3
Write-Host "      Node.js服务已启动 (端口: 3001)" -ForegroundColor Green

# 启动React前端
Write-Host "[3/3] 启动React前端应用..." -ForegroundColor Yellow
$frontendJob = Start-Job -ScriptBlock {
    Set-Location $using:PWD\frontend
    npm install 2>&1 | Out-Null
    npm run dev
} -Name "Frontend"
Start-Sleep -Seconds 5
Write-Host "      前端应用已启动 (端口: 3000)" -ForegroundColor Green

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  所有服务启动完成！" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "  🌐 前端地址: http://localhost:3000" -ForegroundColor White
Write-Host "  🔌 后端地址: http://localhost:3001" -ForegroundColor White
Write-Host "  🐍 计算服务: http://localhost:5000" -ForegroundColor White
Write-Host ""
Write-Host "  按 Ctrl+C 停止所有服务" -ForegroundColor Yellow
Write-Host ""

try {
    while ($true) {
        Start-Sleep -Seconds 1
    }
} finally {
    Write-Host ""
    Write-Host "正在停止所有服务..." -ForegroundColor Yellow
    Stop-Job -Name "PythonService", "NodeService", "Frontend" -Force
    Remove-Job -Name "PythonService", "NodeService", "Frontend" -Force
    Write-Host "所有服务已停止" -ForegroundColor Green
}
