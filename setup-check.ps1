﻿# ============================================================
#  Bakery POS Mini - Environment Setup & Check Script
#  Stack: React + Vite + TypeScript + Node.js + Express + MongoDB + Socket.IO
#  Run in PowerShell as Administrator:
#     Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
#     .\setup-check.ps1
# ============================================================

$ErrorActionPreference = "Continue"
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

Write-Host ""
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "   Bakery POS Mini - Environment Check & Auto Install" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""

# ---- Helpers ----
function Test-Command($cmd) {
    $null = Get-Command $cmd -ErrorAction SilentlyContinue
    return $?
}

function Test-Winget {
    return (Test-Command "winget")
}

function Install-WithWinget($wingetId, $displayName, $downloadUrl) {
    if (Test-Winget) {
        Write-Host "   -> Installing $displayName via winget..." -ForegroundColor Yellow
        winget install --id $wingetId -e --accept-source-agreements --accept-package-agreements --silent
        if ($LASTEXITCODE -eq 0) {
            Write-Host "   ✅ $displayName installed successfully" -ForegroundColor Green
        } else {
            Write-Host "   ⚠ winget failed. Opening download page..." -ForegroundColor Yellow
            Start-Process $downloadUrl
        }
    } else {
        Write-Host "   ⚠ winget not available. Opening download page..." -ForegroundColor Yellow
        Start-Process $downloadUrl
    }
}

function Check-Tool {
    param(
        [string]$name,
        [string]$cmd,
        [string]$versionArg,
        [string]$wingetId,
        [string]$downloadUrl
    )
    Write-Host "[ Checking ] $name" -ForegroundColor Cyan
    if (Test-Command $cmd) {
        try {
            $ver = & $cmd $versionArg.Split(' ') 2>&1 | Select-Object -First 1
            Write-Host "   ✅ $name found  ->  $ver" -ForegroundColor Green
        } catch {
            Write-Host "   ✅ $name found (version unknown)" -ForegroundColor Green
        }
        return $true
    } else {
        Write-Host "   ❌ $name NOT found" -ForegroundColor Red
        Write-Host "   Download URL: $downloadUrl" -ForegroundColor DarkGray
        Install-WithWinget -wingetId $wingetId -displayName $name -downloadUrl $downloadUrl
        return $false
    }
}

# ---- 1. Node.js (LTS) ----
Check-Tool -name "Node.js" -cmd "node" -versionArg "--version" `
    -wingetId "OpenJS.NodeJS.LTS" `
    -downloadUrl "https://nodejs.org/en/download/"
Write-Host ""

# ---- 2. npm (comes with Node) ----
Write-Host "[ Checking ] npm (Node Package Manager)" -ForegroundColor Cyan
if (Test-Command "npm") {
    $npmVer = npm --version 2>&1
    Write-Host "   ✅ npm found  ->  v$npmVer" -ForegroundColor Green
} else {
    Write-Host "   ❌ npm not found (will be available after Node.js install + restart shell)" -ForegroundColor Red
}
Write-Host ""

# ---- 3. Git ----
Check-Tool -name "Git" -cmd "git" -versionArg "--version" `
    -wingetId "Git.Git" `
    -downloadUrl "https://git-scm.com/download/win"
Write-Host ""

# ---- 4. MongoDB Community Server ----
Write-Host "[ Checking ] MongoDB Community Server" -ForegroundColor Cyan
$mongoPaths = @(
    "C:\Program Files\MongoDB\Server\7.0\bin\mongod.exe",
    "C:\Program Files\MongoDB\Server\6.0\bin\mongod.exe",
    "C:\Program Files\MongoDB\Server\8.0\bin\mongod.exe"
)
$mongoFound = $false
foreach ($p in $mongoPaths) {
    if (Test-Path $p) {
        Write-Host "   ✅ MongoDB found at: $p" -ForegroundColor Green
        $mongoFound = $true
        break
    }
}
if (-not $mongoFound) {
    Write-Host "   ❌ MongoDB NOT found" -ForegroundColor Red
    Write-Host "   Download URL: https://www.mongodb.com/try/download/community" -ForegroundColor DarkGray
    Install-WithWinget -wingetId "MongoDB.Server" -displayName "MongoDB Community Server" `
        -downloadUrl "https://www.mongodb.com/try/download/community"
}
Write-Host ""

# ---- 5. MongoDB Shell (mongosh) ----
Check-Tool -name "MongoDB Shell (mongosh)" -cmd "mongosh" -versionArg "--version" `
    -wingetId "MongoDB.Shell" `
    -downloadUrl "https://www.mongodb.com/try/download/shell"
Write-Host ""

# ---- 6. VS Code ----
Check-Tool -name "Visual Studio Code" -cmd "code" -versionArg "--version" `
    -wingetId "Microsoft.VisualStudioCode" `
    -downloadUrl "https://code.visualstudio.com/Download"
Write-Host ""

# ---- Summary ----
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "   Setup check complete." -ForegroundColor Cyan
Write-Host "   If anything was just installed, CLOSE and REOPEN PowerShell" -ForegroundColor Yellow
Write-Host "   so the PATH variable refreshes, then run this script again" -ForegroundColor Yellow
Write-Host "   to confirm all tools show ✅." -ForegroundColor Yellow
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""
