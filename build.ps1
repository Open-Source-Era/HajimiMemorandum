param([string]$Target = 'All')

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $root

function Write-Utf8([string]$path, [string]$content) {
    [System.IO.File]::WriteAllText($path, $content, [System.Text.UTF8Encoding]::new($false))
}

foreach ($cmd in @('node', 'npm', 'python', 'java')) {
    if (-not (Get-Command $cmd -ErrorAction SilentlyContinue)) {
        throw "缺少命令：$cmd"
    }
}

if (-not (Test-Path 'node_modules')) {
    npm install --no-audit --no-fund
}

$version = (Get-Content 'package.json' -Raw -Encoding UTF8 | ConvertFrom-Json).version

function Patch-Mirrors {
    $files = @(
        'android/build.gradle',
        'node_modules/@capacitor/android/capacitor/build.gradle',
        'android/capacitor-cordova-android-plugins/build.gradle'
    )
    foreach ($file in $files) {
        if (-not (Test-Path $file)) { continue }
        $text = Get-Content $file -Raw -Encoding UTF8
        $text = $text.Replace('google()', "maven { url 'https://maven.aliyun.com/repository/google' }`n        maven { url 'https://maven.aliyun.com/repository/public' }")
        Write-Utf8 $file $text
    }

    $wrapper = 'android/gradle/wrapper/gradle-wrapper.properties'
    if (Test-Path $wrapper) {
        $text = Get-Content $wrapper -Raw -Encoding UTF8
        $text = $text -replace 'distributionUrl=.*', 'distributionUrl=https\://mirrors.cloud.tencent.com/gradle/gradle-8.14.3-bin.zip'
        $text = $text -replace 'networkTimeout=\d+', 'networkTimeout=600000'
        Write-Utf8 $wrapper $text
    }

    $sdk = $env:ANDROID_HOME
    if (-not $sdk) { $sdk = 'E:\AndroidSDK' }
    Write-Utf8 'android/local.properties' ("sdk.dir=" + $sdk.Replace('\', '\\') + "`n")
}

function Build-Android {
    Patch-Mirrors
    npx cap sync android
    & '.\android\gradlew.bat' -p android assembleRelease --no-daemon
    $stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
    $apkOut = "dist/android/哈吉米备忘录-Android-$version-$stamp.apk"
    New-Item -ItemType Directory -Path 'dist/android' -Force | Out-Null
    Copy-Item 'android/app/build/outputs/apk/release/app-release.apk' $apkOut -Force
    Write-Host "Android 完成：$apkOut"
}

function Build-Windows {
    $cacheDir = Join-Path $env:LOCALAPPDATA 'electron\Cache'
    $zip = $null
    if (Test-Path $cacheDir) {
        $zip = Get-ChildItem -Path $cacheDir -Filter 'electron-v*-win32-x64.zip' -Recurse -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending | Select-Object -First 1
    }
    if ($null -eq $zip) {
        Write-Warning '未找到本地 Electron 缓存，请先运行 npm install。'
        return
    }

    $stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
    $winDir = "dist/win/HajimiMemo-$stamp"
    $zipOut = "dist/win/哈吉米备忘录-Windows-$version-$stamp.zip"
    New-Item -ItemType Directory -Path "$winDir/resources/app" -Force | Out-Null
    Expand-Archive -Path $zip.FullName -DestinationPath $winDir -Force

    Copy-Item 'app/index.html', 'app/manifest.webmanifest', 'app/sw.js', 'app/mascot.js', 'app/pets.js', 'app/calendar.js' -Destination "$winDir/resources/app" -Force
    Copy-Item 'app/icons' -Destination "$winDir/resources/app" -Recurse -Force
    Copy-Item 'electron/package-packaged.json' "$winDir/resources/app/package.json" -Force
    Copy-Item 'electron/main.js', 'electron/preload.js', 'electron/audio-player.html', 'electron/pet.html', 'electron/pet-preload.js' -Destination "$winDir/resources/app" -Force

    Rename-Item "$winDir/electron.exe" '哈吉米备忘录.exe' -Force
    Compress-Archive -Path $winDir -DestinationPath $zipOut -Force
    Write-Host "Windows 完成：$zipOut"
}

if ($Target -eq 'All' -or $Target -eq 'Windows') { Build-Windows }
if ($Target -eq 'All' -or $Target -eq 'Android') { Build-Android }
Write-Host '全部完成。'
