# tools/ps-bootstrap-irm.smoke.ps1 - fail-closed PS 5.1 irm+scriptblock checks.
# ASCII-only. No network. Does not download releases or run setup/install.
$ErrorActionPreference = 'Stop'

$root = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..')).Path
$boot = Join-Path $root 'bootstrap.ps1'
if (-not (Test-Path -LiteralPath $boot)) {
    Write-Host "FAIL: missing bootstrap.ps1 at $boot"
    exit 1
}

function Fail([string]$Msg) {
    Write-Host "FAIL: $Msg"
    exit 1
}

$bytes = [System.IO.File]::ReadAllBytes($boot)
if ($bytes.Length -ge 3 -and $bytes[0] -eq 0xEF -and $bytes[1] -eq 0xBB -and $bytes[2] -eq 0xBF) {
    Fail 'bootstrap.ps1 first bytes are EF BB BF (UTF-8 BOM)'
}

$utf8 = New-Object System.Text.UTF8Encoding $false
$text = [System.IO.File]::ReadAllText($boot, $utf8)
if ($text.Length -lt 1) { Fail 'bootstrap.ps1 is empty' }

# Documented strip (INSTALL.md / README / help): TrimStart leading U+FEFF, then Create.
$bomPrefixed = ([string][char]0xFEFF) + $text
$b = $bomPrefixed.TrimStart([char]0xFEFF)
if ($b.Length -gt 0 -and $b[0] -eq [char]0xFEFF) {
    Fail 'documented TrimStart did not strip leading BOM'
}
try {
    $null = [scriptblock]::Create($b)
} catch {
    Fail ("BOM-prefixed copy did not Create after documented strip: " + $_.Exception.Message)
}

function Invoke-ScriptblockProbe([string]$SwitchName) {
    $probeFile = Join-Path $env:TEMP ('aiwf-ps-irm-probe-' + [guid]::NewGuid().ToString('N') + '.ps1')
    $probe = @"
`$ErrorActionPreference = 'Stop'
`$boot = '$($boot.Replace("'", "''"))'
`$utf8 = New-Object System.Text.UTF8Encoding `$false
`$text = [System.IO.File]::ReadAllText(`$boot, `$utf8)
`$b = (([string][char]0xFEFF) + `$text).TrimStart([char]0xFEFF)
`$sb = [scriptblock]::Create(`$b)
& `$sb -$SwitchName
Write-Output 'ALIVE'
exit 0
"@
    [System.IO.File]::WriteAllText($probeFile, $probe, $utf8)
    try {
        $out = & powershell -NoProfile -ExecutionPolicy Bypass -File $probeFile 2>&1
        $code = $LASTEXITCODE
    } finally {
        Remove-Item -LiteralPath $probeFile -Force -ErrorAction SilentlyContinue
    }
    $joined = (@($out) | ForEach-Object { "$_" }) -join "`n"
    if ($joined -notmatch 'ALIVE') {
        Fail ("scriptblock -$SwitchName did not return to caller (session died or probe failed). output:`n$joined")
    }
    if ($code -ne 0) {
        Fail ("scriptblock -$SwitchName probe exit $code (expected 0 after ALIVE)")
    }
}

Invoke-ScriptblockProbe 'Help'
Invoke-ScriptblockProbe 'WhatIf'

$helpOut = & powershell -NoProfile -ExecutionPolicy Bypass -File $boot -Help 2>&1
$helpCode = $LASTEXITCODE
if ($helpCode -ne 0) {
    Fail ("-File bootstrap.ps1 -Help exit $helpCode (expected 0). output: $helpOut")
}

Write-Host 'PASS: ps-bootstrap-irm smoke'
exit 0
