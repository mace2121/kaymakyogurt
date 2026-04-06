$ErrorActionPreference = "Stop"

$backendRoot = Split-Path -Parent $PSScriptRoot
$escapedBackendRoot = [regex]::Escape($backendRoot)

$targets = Get-CimInstance Win32_Process | Where-Object {
  $_.CommandLine -and
  ($_.Name -in @("node.exe", "cmd.exe")) -and
  $_.CommandLine -match $escapedBackendRoot -and
  (
    $_.CommandLine -like "*@medusajs\cli\cli.js*develop*" -or
    $_.CommandLine -like "*@medusajs\cli\cli.js*start --types*" -or
    $_.CommandLine -like "*medusa develop*"
  )
}

if (-not $targets) {
  Write-Host "No Medusa dev processes found."
  exit 0
}

$targets |
  Sort-Object ProcessId -Descending |
  ForEach-Object {
    try {
      Stop-Process -Id $_.ProcessId -Force -ErrorAction Stop
      Write-Host ("Stopped PID {0} ({1})" -f $_.ProcessId, $_.Name)
    } catch {
      Write-Warning ("Could not stop PID {0}: {1}" -f $_.ProcessId, $_.Exception.Message)
    }
  }
