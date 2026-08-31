$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$chunks = Join-Path $root "chunks"
$out = Join-Path $root "Lumina-3.0.0-vc2-PLAY-UPLOAD-READY.aab"
$expected = "7cb24d9ef92d229f5ac3b7cebdc489ca83e339838974e4f940736d085f114909"

$parts = Get-ChildItem $chunks -Filter "Lumina-3.0.0-vc2.part*.b64" | Sort-Object Name
if ($parts.Count -ne 20) { throw "Expected 20 chunks; found $($parts.Count)." }

$stream = [System.IO.File]::Open($out,[System.IO.FileMode]::Create,[System.IO.FileAccess]::Write)
try {
  foreach ($p in $parts) {
    $b64 = ([System.IO.File]::ReadAllText($p.FullName)).Trim()
    $bytes = [Convert]::FromBase64String($b64)
    $stream.Write($bytes,0,$bytes.Length)
  }
} finally { $stream.Dispose() }

$actual = (Get-FileHash $out -Algorithm SHA256).Hash.ToLowerInvariant()
if ($actual -ne $expected) {
  Remove-Item $out -Force -ErrorAction SilentlyContinue
  throw "SHA-256 mismatch: $actual"
}
Write-Host "LUMINA 3.0.0 PLAY AAB RECOVERY: PASS" -ForegroundColor Green
Write-Host $out
Write-Host "SHA-256: $actual"
