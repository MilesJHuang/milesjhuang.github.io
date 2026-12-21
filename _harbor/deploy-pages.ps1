param([string]$Wrangler = 'wrangler')
$ErrorActionPreference = 'Stop'
# Only the API entry point belongs in the public Pages directory.
$work = Join-Path ([IO.Path]::GetTempPath()) ("harbor-" + [guid]::NewGuid())
$public = Join-Path $work "public"
New-Item -ItemType Directory -Path $public -Force | Out-Null
Copy-Item -LiteralPath "$PSScriptRoot/worker.js" -Destination "$public/_worker.js"
(Get-Content "$PSScriptRoot/wrangler.toml") -replace '^main = .*$', 'pages_build_output_dir = "./public"' |
  Set-Content "$work/wrangler.toml" -Encoding ascii
Push-Location $work
try {
  & $Wrangler pages deploy --project-name miles-harbor --branch main
  if ($LASTEXITCODE -ne 0) { throw 'Pages deployment failed' }
} finally {
  Pop-Location
}
