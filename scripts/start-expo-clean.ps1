param(
    [ValidateSet('lan', 'tunnel', 'localhost')]
    [string]$Mode = 'lan',

    [switch]$NoClearCache
)

$ErrorActionPreference = 'SilentlyContinue'

# Prevent non-watch CI mode from sticking across sessions.
Remove-Item Env:CI -ErrorAction SilentlyContinue

# Stop stale listeners that can create invalid Expo QR sessions.
$ports = @(8081, 8082, 19000, 19001, 19002)
foreach ($port in $ports) {
    $processIds = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue |
        Select-Object -ExpandProperty OwningProcess -Unique

    foreach ($processId in $processIds) {
        if ($processId) {
            Stop-Process -Id $processId -Force -ErrorAction SilentlyContinue
        }
    }
}

$expoArgs = @('expo', 'start', "--$Mode", '--go')
if (-not $NoClearCache) {
    $expoArgs += '--clear'
}

Write-Host "Starting Expo with mode=$Mode ..." -ForegroundColor Cyan
& npx @expoArgs
