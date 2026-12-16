# bootstrap.ps1 - thin installer: fetch native aiwf.exe, verify, exec `aiwf bootstrap`.
#
#   $b = irm .../bootstrap.ps1; $b = $b.TrimStart([char]0xFEFF); & ([scriptblock]::Create($b)) -Yes -Flow all
#
# ASCII-only (PS 5.1). UTF-8 without BOM (irm keeps BOM as U+FEFF).
param(
    [switch]$Yes,
    [switch]$SkipSmoke,
    [ValidateSet('opencode','cursor','all')]
    [string]$Flow = 'all',
    [string]$Target = '',
    [switch]$KeepAgents,
    [ValidateSet('full','key','soft','yolo')]
    [string]$Mode = '',
    [switch]$Check,
    [switch]$WhatIf,
    [Alias('h')]
    [switch]$Help
)

$ErrorActionPreference = 'Stop'
$OwnerRepo = 'ZhevlakovII/aiworkflow'
$BinName = 'aiwf-x86_64-pc-windows-msvc.exe'

function Complete-Bootstrap {
    param([int]$Code)
    $global:LASTEXITCODE = $Code
    if ($PSCommandPath) {
        exit $Code
    }
}

function Show-Help {
    @"
bootstrap.ps1 - download + verify native aiwf + setup (Windows)

Flow: opencode | cursor | all (default: all)
Modes: full | key | soft | yolo (-Yes => yolo)

Scriptblock (forward flags; plain | iex cannot):
  `$b = irm .../bootstrap.ps1; `$b = `$b.TrimStart([char]0xFEFF); & ([scriptblock]::Create(`$b)) -Yes -Flow cursor

PATH shim runs native aiwf.exe (not node tools\aiwf.ts).
Node remains required for render/vendor/head during setup.
"@
}

if ($Help) { Show-Help; Complete-Bootstrap 0; return }

function Get-StableHome {
    if ($env:AIWF_HOME -and $env:AIWF_HOME.Trim()) { return $env:AIWF_HOME.Trim() }
    if ($env:LOCALAPPDATA -and $env:LOCALAPPDATA.Trim()) {
        return (Join-Path $env:LOCALAPPDATA 'aiwf')
    }
    return (Join-Path $env:USERPROFILE '.local\share\aiwf')
}

function Get-ReleaseBase {
    $pin = if ($env:AIWF_RELEASE) { $env:AIWF_RELEASE.Trim() } else { '' }
    if ($pin -eq '' -or $pin -eq 'latest') {
        return "https://github.com/$OwnerRepo/releases/latest/download"
    }
  if ($pin -match '^https://') {
        throw 'AIWF_RELEASE URL pin not supported for binary bootstrap; use tag or latest'
    }
    return "https://github.com/$OwnerRepo/releases/download/$pin"
}

function Download-File([string]$Url, [string]$OutPath) {
    $uri = [Uri]$Url
    if ($uri.Scheme -ne 'https') { throw "refusing non-HTTPS: $Url" }
    Invoke-WebRequest -Uri $Url -OutFile $OutPath -UseBasicParsing
}

function Get-PublishedSum([string]$ShaPath) {
    $line = (Get-Content -LiteralPath $ShaPath -TotalCount 1).Trim()
    if ($line -match '^([a-fA-F0-9]{64})') { return $Matches[1].ToLowerInvariant() }
    throw "bad sha256 sidecar: $ShaPath"
}

function Install-Shim([string]$BinPath) {
    $bindir = Join-Path $env:USERPROFILE '.local\bin'
    if (-not (Test-Path -LiteralPath $bindir)) {
        New-Item -ItemType Directory -Path $bindir -Force | Out-Null
    }
    $shim = Join-Path $bindir 'aiwf.cmd'
    @(
        '@echo off',
        "REM exec shim -> native binary",
        "`"$BinPath`" %*"
    ) | Set-Content -LiteralPath $shim -Encoding ASCII
    return $shim
}

$stable = Get-StableHome
$base = Get-ReleaseBase
$binUrl = "$base/$BinName"
$shaUrl = "$base/$BinName.sha256"
$binDest = Join-Path $stable 'bin\aiwf.exe'

Write-Host "== AI Workflow bootstrap (thin) ==" -ForegroundColor Cyan
Write-Host "binary: $BinName"
Write-Host "stable: $stable"

if ($WhatIf) {
    Write-Host "WhatIf: download, verify, shim, aiwf bootstrap" -ForegroundColor Yellow
    Complete-Bootstrap 0
    return
}

$cache = Join-Path $env:TEMP ("aiwf-bootstrap-" + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $cache -Force | Out-Null

try {
    if ($env:AIWF_BINARY -and (Test-Path -LiteralPath $env:AIWF_BINARY)) {
        New-Item -ItemType Directory -Path (Split-Path $binDest) -Force | Out-Null
        Copy-Item -LiteralPath $env:AIWF_BINARY -Destination $binDest -Force
    } else {
        $binCache = Join-Path $cache $BinName
        $shaCache = Join-Path $cache ($BinName + '.sha256')
        Download-File $binUrl $binCache
        Download-File $shaUrl $shaCache
        $expected = Get-PublishedSum $shaCache
        $actual = (Get-FileHash -LiteralPath $binCache -Algorithm SHA256).Hash.ToLowerInvariant()
        if ($actual -ne $expected) { throw "SHA-256 mismatch for binary" }
        New-Item -ItemType Directory -Path (Split-Path $binDest) -Force | Out-Null
        Copy-Item -LiteralPath $binCache -Destination $binDest -Force
    }

    $shim = Install-Shim $binDest
    Write-Host "shim: $shim"

    $bootArgs = @('bootstrap','--')
    if ($Yes) { $bootArgs += @('--mode','yolo') }
    elseif ($Mode) { $bootArgs += @('--mode', $Mode) }
    if ($Check) { $bootArgs += '--check' }
    if ($SkipSmoke) { $bootArgs += '--skip-smoke' }
    if ($KeepAgents) { $bootArgs += '--keep-agents' }
    if ($Flow) { $bootArgs += @('--flow', $Flow) }
    if ($Target) { $bootArgs += @('--target', $Target) }

    & $binDest @bootArgs
    if ($LASTEXITCODE -ne 0) {
        Complete-Bootstrap $LASTEXITCODE
        return
    }
}
catch {
    Write-Host $_.Exception.Message -ForegroundColor Red
    Complete-Bootstrap 1
    return
}
finally {
    Remove-Item -LiteralPath $cache -Recurse -Force -ErrorAction SilentlyContinue
}

Write-Host "bootstrap done." -ForegroundColor Green
Complete-Bootstrap 0
return
