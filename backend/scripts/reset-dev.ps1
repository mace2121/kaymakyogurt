$ErrorActionPreference = "Stop"

$backendRoot = Split-Path -Parent $PSScriptRoot
$postgresCtl = Join-Path $backendRoot ".postgres\dist\pgsql\bin\pg_ctl.exe"
$postgresReady = Join-Path $backendRoot ".postgres\dist\pgsql\bin\pg_isready.exe"
$postgresData = Join-Path $backendRoot ".postgres\data"
$postgresLog = Join-Path $backendRoot ".postgres\postgres.log"
$devLog = Join-Path $env:TEMP "kaymakyogurt-medusa-dev.log"
$postgresIsReady = $false

& (Join-Path $PSScriptRoot "stop-medusa-dev.ps1")

if (Test-Path $postgresReady) {
  & $postgresReady -h localhost -p 5432 -U postgres *> $null
  $postgresIsReady = $LASTEXITCODE -eq 0
}

if ((Test-Path $postgresCtl) -and -not $postgresIsReady) {
  & $postgresCtl -D $postgresData -l $postgresLog -o "-p 5432" start | Out-Host
}

Start-Sleep -Seconds 2

$command = @"
Set-Location '$backendRoot'
npx medusa develop *>> '$devLog'
"@

$process = Start-Process -FilePath "powershell.exe" `
  -ArgumentList "-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", $command `
  -PassThru

Write-Host ("Started Medusa dev on PID {0}" -f $process.Id)
Write-Host ("Log file: {0}" -f $devLog)
