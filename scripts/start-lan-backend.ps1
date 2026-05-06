$ErrorActionPreference = "Stop"

$Backend = "C:\Users\26597\PycharmProjects\DjangoProject"
$Python = Join-Path $Backend ".venv\Scripts\python.exe"
$Manage = Join-Path $Backend "manage.py"
$Port = 18000

$LanIp = [System.Net.NetworkInformation.NetworkInterface]::GetAllNetworkInterfaces() |
  Where-Object { $_.OperationalStatus -eq "Up" } |
  ForEach-Object { $_.GetIPProperties().UnicastAddresses } |
  Where-Object {
    $_.Address.AddressFamily -eq [System.Net.Sockets.AddressFamily]::InterNetwork -and
    $_.Address.IPAddressToString -notlike "127.*" -and
    $_.Address.IPAddressToString -notlike "169.254.*"
  } |
  Select-Object -First 1 -ExpandProperty Address |
  ForEach-Object { $_.IPAddressToString }

if (-not $LanIp) {
  throw "没有找到可用的局域网 IPv4 地址，请确认电脑和手机连接到同一个 Wi-Fi。"
}

Get-Process python -ErrorAction SilentlyContinue |
  Where-Object { $_.Path -eq $Python } |
  Stop-Process -Force

$env:DJANGO_ALLOWED_HOSTS = "localhost,127.0.0.1,$LanIp"
$env:CORS_ALLOWED_ORIGINS = "http://${LanIp}:5173,http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173,http://127.0.0.1:4173"
$env:CSRF_TRUSTED_ORIGINS = "http://${LanIp}:5173,http://localhost:5173,http://127.0.0.1:5173"

Start-Process `
  -FilePath $Python `
  -ArgumentList @("-u", $Manage, "runserver", "0.0.0.0:$Port", "--noreload") `
  -WorkingDirectory $Backend `
  -RedirectStandardOutput (Join-Path $Backend "runserver.log") `
  -RedirectStandardError (Join-Path $Backend "runserver.err.log") `
  -WindowStyle Hidden

Start-Sleep -Seconds 3

Write-Output "后端已启动: http://${LanIp}:$Port/api/health"

