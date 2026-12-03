@echo off
setlocal DisableDelayedExpansion
pushd "%~dp0" || exit /b 1

rem Use the same Hugo Extended version as the GitHub Pages build.
set "ALIREA_HUGO_VERSION=0.147.9"
set "ALIREA_HUGO_DIR=%LOCALAPPDATA%\AlireaLibrary\Hugo\%ALIREA_HUGO_VERSION%-windows-amd64"
set "ALIREA_HUGO_EXE=%ALIREA_HUGO_DIR%\hugo.exe"
if exist "%ALIREA_HUGO_EXE%" goto serve

set "ALIREA_HUGO_ARCHIVE=hugo_extended_%ALIREA_HUGO_VERSION%_windows-amd64.zip"
set "ALIREA_HUGO_SHA256=48021619f3e857bdee30fdc5ea3ce139fd6da1ddb0c70e5efb371a556b171f2a"
echo Downloading Hugo Extended %ALIREA_HUGO_VERSION% from the official release...
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoLogo -NoProfile -NonInteractive -Command ^
  "$ErrorActionPreference = 'Stop'; $ProgressPreference = 'SilentlyContinue';" ^
  "$directory = $env:ALIREA_HUGO_DIR; [IO.Directory]::CreateDirectory($directory) | Out-Null;" ^
  "$download = Join-Path $directory ([guid]::NewGuid().ToString('N'));" ^
  "$zipPath = $download + '.zip'; $stagedExe = $download + '.exe';" ^
  "$url = 'https://github.com/gohugoio/hugo/releases/download/v' + $env:ALIREA_HUGO_VERSION + '/' + $env:ALIREA_HUGO_ARCHIVE;" ^
  "try {" ^
  "  Invoke-WebRequest -UseBasicParsing -Uri $url -OutFile $zipPath -TimeoutSec 120;" ^
  "  $sha = [Security.Cryptography.SHA256]::Create(); $zipStream = [IO.File]::OpenRead($zipPath);" ^
  "  try { $digest = [BitConverter]::ToString($sha.ComputeHash($zipStream)).Replace('-', '') } finally { $zipStream.Dispose(); $sha.Dispose() };" ^
  "  if ($digest -ne $env:ALIREA_HUGO_SHA256) { throw 'Hugo download checksum mismatch.' };" ^
  "  Add-Type -AssemblyName System.IO.Compression.FileSystem;" ^
  "  $archive = [IO.Compression.ZipFile]::OpenRead($zipPath);" ^
  "  try { [IO.Compression.ZipFileExtensions]::ExtractToFile($archive.GetEntry('hugo.exe'), $stagedExe) } finally { $archive.Dispose() };" ^
  "  try { [IO.File]::Move($stagedExe, $env:ALIREA_HUGO_EXE) } catch [IO.IOException] { if (-not [IO.File]::Exists($env:ALIREA_HUGO_EXE)) { throw } }" ^
  "} finally { Remove-Item -LiteralPath $zipPath,$stagedExe -ErrorAction SilentlyContinue }; exit 0"
if errorlevel 1 goto failed

:serve
set "ALIREA_HUGO_OPEN_BROWSER=true"
if "%~1"=="--no-browser" set "ALIREA_HUGO_OPEN_BROWSER=false"
echo AlireaLibrary preview: http://127.0.0.1:1313/
echo Press Ctrl+C to stop.
"%ALIREA_HUGO_EXE%" server --bind 127.0.0.1 --port 1313 --baseURL http://127.0.0.1:1313/ --disableFastRender --noBuildLock --renderToMemory --openBrowser=%ALIREA_HUGO_OPEN_BROWSER%
if errorlevel 1 goto failed
popd
exit /b 0

:failed
echo.
echo Preview could not start. See the error above.
pause
popd
exit /b 1
