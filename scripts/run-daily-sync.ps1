$ErrorActionPreference = 'Continue'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root
$env:Path = "$env:LOCALAPPDATA\Programs\nodejs;$env:Path"
$logDir = Join-Path $root 'logs'
New-Item -ItemType Directory -Force -Path $logDir | Out-Null
$log = Join-Path $logDir 'daily-sync-scheduler.log'
"===== $(Get-Date -Format o) start =====" | Out-File $log -Append -Encoding utf8
& npm.cmd run sync:daily *>&1 | Out-File $log -Append -Encoding utf8
$code = $LASTEXITCODE
"===== $(Get-Date -Format o) exit $code =====" | Out-File $log -Append -Encoding utf8
exit $code
