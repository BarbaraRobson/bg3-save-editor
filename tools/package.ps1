# Builds BG3-Save-Editor.zip: the app together with the Node.js that runs this
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot
$out = Join-Path $root 'dist'
$app = Join-Path $out 'BG3 Save Editor'
if (Test-Path $out) { Remove-Item $out -Recurse -Force }
New-Item -ItemType Directory $app | Out-Null
Copy-Item "$root\src", "$root\start.cmd", "$root\LICENSE" $app -Recurse
Copy-Item (node -p process.execPath) "$app\node.exe"
# Node.js may be passed on as long as its license comes with it
Invoke-WebRequest -UseBasicParsing "https://raw.githubusercontent.com/nodejs/node/$(node -v)/LICENSE" -OutFile "$app\LICENSE-node.txt"
& "$env:SystemRoot\System32\tar.exe" -a -c -f "$out\BG3-Save-Editor.zip" -C $out 'BG3 Save Editor'
if ($LASTEXITCODE) { throw 'The ZIP could not be made' }
Remove-Item $app -Recurse -Force
Get-Item "$out\BG3-Save-Editor.zip"
