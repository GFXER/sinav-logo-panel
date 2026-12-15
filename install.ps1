# Windows: install the Sınav logo panel into every After Effects user ScriptUI Panels folder.
# Run in PowerShell from this folder:  powershell -ExecutionPolicy Bypass -File install.ps1
# Then restart AE and use Window > Sinav_Logo_Panel.jsx
$D = Split-Path -Parent $MyInvocation.MyCommand.Path
$found = $false
Get-ChildItem "$env:APPDATA\Adobe\After Effects" -Directory -ErrorAction SilentlyContinue | ForEach-Object {
  $P = Join-Path $_.FullName "Scripts\ScriptUI Panels"
  New-Item -ItemType Directory -Force -Path (Join-Path $P "sinav_logo_panel") | Out-Null
  Copy-Item "$D\Sinav_Logo_Panel.jsx" $P -Force
  Copy-Item "$D\sinav_logo_panel\sinav_logo_lib.aep","$D\sinav_logo_panel\kurumlar.json","$D\sinav_logo_panel\make_kurumlar.py" (Join-Path $P "sinav_logo_panel") -Force
  Write-Host "installed -> $P"; $found = $true
}
if (-not $found) { Write-Host "No After Effects folder in $env:APPDATA\Adobe\After Effects. Open AE once, then run this again." }
