# Installs or updates BG3 Save Editor for the current user. No administrator rights are needed.
#   irm https://raw.githubusercontent.com/noahtmm/bg3-save-editor/main/install.ps1 | iex
& {
  $ErrorActionPreference = 'Stop'
  $ProgressPreference = 'SilentlyContinue'  # the progress bar makes Windows PowerShell download many times slower
  $zip = 'https://github.com/noahtmm/bg3-save-editor/releases/latest/download/BG3-Save-Editor.zip'
  $programs = Join-Path $env:LOCALAPPDATA 'Programs'
  $app = Join-Path $programs 'BG3 Save Editor'
  $links = [Environment]::GetFolderPath('Desktop'), [Environment]::GetFolderPath('Programs')

  $new = Join-Path $programs ('BG3 Save Editor ' + [guid]::NewGuid())
  New-Item -ItemType Directory $new | Out-Null
  try {
    Write-Host 'Downloading BG3 Save Editor...'
    Invoke-WebRequest -UseBasicParsing $zip -OutFile "$new\app.zip"
    Expand-Archive "$new\app.zip" $new
    if (-not (Test-Path "$new\BG3 Save Editor\src\server.js")) { throw 'The download is not complete. Try again.' }

    if (Get-Process node -ErrorAction SilentlyContinue | Where-Object Path -eq "$app\node.exe") {
      throw 'BG3 Save Editor is open. Close its window, wait five minutes and try again.'
    }
    # The old version is only removed once the new one is in place
    if (Test-Path $app) { Move-Item $app "$new\old" }
    try { Move-Item "$new\BG3 Save Editor" $app }
    catch { if (Test-Path "$new\old") { Move-Item "$new\old" $app }; throw }
  }
  finally { Remove-Item $new -Recurse -Force -ErrorAction SilentlyContinue }

  $shell = New-Object -ComObject WScript.Shell
  foreach ($folder in $links) {
    $link = $shell.CreateShortcut("$folder\BG3 Save Editor.lnk")
    $link.TargetPath = "$env:SystemRoot\System32\conhost.exe"
    $link.Arguments = "--headless `"$app\node.exe`" `"$app\src\server.js`""
    $link.IconLocation = "$app\src\ui\icon.ico,0"
    $link.Save()
  }
  Write-Host 'Done. Start BG3 Save Editor from the desktop or the Start menu.'
}
