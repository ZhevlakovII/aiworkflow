# install-dsh.ps1 - RETIRED: dsh flavor removed from live installer (2026-12-02).
# TODO: recreate ports/dsh. Live: node tools/aiwf.ts install opencode|cursor
$ErrorActionPreference = 'Stop'
Write-Host 'dsh port retired (2026-12-02). Use: node tools/aiwf.ts install opencode|cursor' -ForegroundColor Yellow
exit 2