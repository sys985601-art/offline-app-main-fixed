[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$ErrorActionPreference = "Stop"
$ProgressPreference = "SilentlyContinue"

function Ensure-Admin {
    $currentUser = New-Object Security.Principal.WindowsPrincipal([Security.Principal.WindowsIdentity]::GetCurrent())
    $isAdmin = $currentUser.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

    if (-not $isAdmin) {
        Write-Host "Restarting script as Administrator..." -ForegroundColor Yellow
        Start-Process -FilePath "powershell.exe" -Verb RunAs -ArgumentList @(
            "-NoProfile",
            "-ExecutionPolicy", "Bypass",
            "-File", "`"$PSCommandPath`""
        )
        exit
    }
}

function Install-Package {
    param(
        [string]$Id,
        [string]$Label,
        [string]$ExtraArgs = ""
    )

    Write-Host ""
    Write-Host "Installing $Label ..." -ForegroundColor Cyan

    $command = "winget install --id `"$Id`" -e --silent --accept-source-agreements --accept-package-agreements $ExtraArgs"
    cmd /c $command

    if ($LASTEXITCODE -ne 0) {
        throw "Failed to install: $Label"
    }
}

Ensure-Admin

if (-not (Get-Command winget -ErrorAction SilentlyContinue)) {
    Write-Host "winget was not found on your system." -ForegroundColor Red
    Write-Host "Please install App Installer from Microsoft Store and try again." -ForegroundColor Yellow
    Read-Host "Press Enter to close"
    exit 1
}

Write-Host "Starting installation of essential tools for Tauri 2.0 ..." -ForegroundColor Green
Write-Host "Rust + Node.js + WebView2 + C++ Tools + JDK + Android Studio" -ForegroundColor Green

winget source update | Out-Null

Install-Package -Id "Rustlang.Rustup" -Label "Rust"
Install-Package -Id "OpenJS.NodeJS.LTS" -Label "Node.js LTS"
Install-Package -Id "Microsoft.EdgeWebView2Runtime" -Label "Microsoft Edge WebView2 Runtime"
Install-Package -Id "Microsoft.VisualStudio.2022.BuildTools" -Label "C++ Build Tools" -ExtraArgs "--override `"--quiet --wait --norestart --nocache --add Microsoft.VisualStudio.Workload.VCTools --includeRecommended`""
Install-Package -Id "EclipseAdoptium.Temurin.17.JDK" -Label "JDK 17"
Install-Package -Id "Google.AndroidStudio" -Label "Android Studio"

$cargoBin = Join-Path $env:USERPROFILE ".cargo\bin"
if (Test-Path $cargoBin) {
    $env:Path = "$cargoBin;$env:Path"
}

if (Get-Command rustup -ErrorAction SilentlyContinue) {
    Write-Host ""
    Write-Host "Setting up Rust targets..." -ForegroundColor Cyan
    rustup default stable
    rustup target add x86_64-pc-windows-msvc
    rustup target add aarch64-linux-android
    rustup target add armv7-linux-androideabi
    rustup target add i686-linux-android
}

if (Get-Command cargo -ErrorAction SilentlyContinue) {
    Write-Host ""
    Write-Host "Installing Tauri CLI..." -ForegroundColor Cyan
    cargo install tauri-cli --locked
}

Write-Host ""
Write-Host "All essential tools installed successfully!" -ForegroundColor Green
Write-Host "IMPORTANT: Open Android Studio once to complete Android SDK download if prompted." -ForegroundColor Yellow
Read-Host "Press Enter to close"
