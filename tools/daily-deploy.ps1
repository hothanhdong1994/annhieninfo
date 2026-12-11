# Build lại và deploy production mỗi ngày để ngày trong HTML luôn đúng.
# Dùng đăng nhập Netlify CLI sẵn có trên máy; không chứa bí mật nào.
$ErrorActionPreference = 'Continue'
$project = Split-Path -Parent $PSScriptRoot
$env:Path = 'C:\Program Files\nodejs;' + $env:Path
$env:PUBLIC_SITE_URL = 'https://annhien.info.vn'
$log = Join-Path $project 'daily-deploy.log'
Set-Location $project
"=== $(Get-Date -Format s) ===" | Out-File $log -Append -Encoding utf8
try {
  npm run build 2>&1 | Out-File $log -Append -Encoding utf8
  if ($LASTEXITCODE -ne 0) { throw "build failed" }
  npx --yes netlify-cli@latest deploy --prod --no-build --dir=dist --site=bb43c329-846c-4667-a0ec-78d69630b59f --message "Daily rebuild" 2>&1 | Out-File $log -Append -Encoding utf8
  if ($LASTEXITCODE -ne 0) { throw "deploy failed" }
  "OK" | Out-File $log -Append -Encoding utf8
} catch {
  "FAILED: $_" | Out-File $log -Append -Encoding utf8
  exit 1
}
