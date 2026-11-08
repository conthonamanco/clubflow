$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$projectPath = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\..'))
if (Test-Path -LiteralPath (Join-Path $projectPath 'checks/browser-qa/captures.json')) {
    throw 'Final native PNG captures exist. This historical JPEG conversion must not overwrite them. Run python scripts/audit-evidence.py instead.'
}

function Get-PixelHash([System.Drawing.Bitmap] $Bitmap) {
    $rectangle = [Drawing.Rectangle]::new(0, 0, $Bitmap.Width, $Bitmap.Height)
    $normalized = $Bitmap.Clone($rectangle, [Drawing.Imaging.PixelFormat]::Format32bppArgb)
    try {
        $bits = $normalized.LockBits($rectangle, [Drawing.Imaging.ImageLockMode]::ReadOnly,
            [Drawing.Imaging.PixelFormat]::Format32bppArgb)
        try {
            $pixels = [byte[]]::new([Math]::Abs($bits.Stride) * $normalized.Height)
            [Runtime.InteropServices.Marshal]::Copy($bits.Scan0, $pixels, 0, $pixels.Length)
            $digest = [Security.Cryptography.SHA256]::HashData($pixels)
            return [Convert]::ToHexString($digest).ToLowerInvariant()
        } finally { $normalized.UnlockBits($bits) }
    } finally { $normalized.Dispose() }
}

$captureRows = Get-Content -Raw -LiteralPath (Join-Path $PSScriptRoot 'capture-metrics.json') | ConvertFrom-Json
if ($captureRows.Count -ne 9) { throw 'Expected exactly nine browser captures.' }
$images = foreach ($capture in $captureRows) {
    $originalPath = Join-Path $projectPath $capture.rawScreenshot
    $pngPath = Join-Path $projectPath $capture.screenshot
    $original = [Drawing.Bitmap]::new($originalPath)
    try {
        $original.Save($pngPath, [Drawing.Imaging.ImageFormat]::Png)
        $originalPixelHash = Get-PixelHash $original
        $png = [Drawing.Bitmap]::new($pngPath)
        try {
            $pngPixelHash = Get-PixelHash $png
            if ($originalPixelHash -ne $pngPixelHash) { throw "Pixel mismatch: $pngPath" }
            [ordered]@{
                path = $capture.screenshot
                original = $capture.rawScreenshot
                widthCssDefinition = $capture.widthDefinition
                requestedClientWidth = $capture.width
                actualClientWidth = $capture.liveLayout.clientWidth
                innerWidth = $capture.liveLayout.innerWidth
                pageScrollWidth = $capture.liveLayout.scrollWidth
                rasterWidth = $png.Width
                rasterHeight = $png.Height
                originalBytes = (Get-Item -LiteralPath $originalPath).Length
                pngBytes = (Get-Item -LiteralPath $pngPath).Length
                originalSha256 = (Get-FileHash -LiteralPath $originalPath -Algorithm SHA256).Hash.ToLowerInvariant()
                pngSha256 = (Get-FileHash -LiteralPath $pngPath -Algorithm SHA256).Hash.ToLowerInvariant()
                decodedPixelSha256 = $pngPixelHash
                identicalDecodedPixels = $true
            }
        } finally { $png.Dispose() }
    } finally { $original.Dispose() }
}

$assets = foreach ($relativePath in @('index.html', 'assets/index-D3c664gU.js',
    'assets/index-Dx-Cd6rc.css', 'assets/cv/sample-cv.pdf', 'assets/favicon.svg')) {
    $assetPath = Join-Path (Join-Path $projectPath 'dist') $relativePath
    $response = Invoke-WebRequest -Uri ("http://127.0.0.1:4173/" + $relativePath)
    $servedBytes = $response.RawContentStream.ToArray()
    $servedHash = [Convert]::ToHexString([Security.Cryptography.SHA256]::HashData($servedBytes)).ToLowerInvariant()
    $localHash = (Get-FileHash -LiteralPath $assetPath -Algorithm SHA256).Hash.ToLowerInvariant()
    if ($localHash -ne $servedHash) { throw "Served build mismatch: $relativePath" }
    [ordered]@{ path = "dist/$relativePath"; bytes = $servedBytes.Length; sha256 = $localHash; httpMatchesLocal = $true }
}

$sourceCommit = (& git -C $projectPath rev-parse HEAD).Trim()
$sourceDiff = & git -C $projectPath diff --name-only -- src public tests scripts package.json package-lock.json vite.config.js index.html
if ($sourceDiff) { throw "Unexpected application changes: $sourceDiff" }
$report = [ordered]@{
    verifiedAtUtc = [DateTime]::UtcNow.ToString('o')
    sourceCommit = $sourceCommit
    applicationSourceUnchanged = $true
    browserCapture = 'Connected in-app Browser; screenshot({fullPage:true}); JavaScript enabled'
    conversion = 'System.Drawing JPEG decode -> PNG encode; no crop, scaling, reconstruction, retouching or added content'
    browserOriginalFormat = 'JPEG; original files retained'
    imageCount = $images.Count
    images = @($images)
    servedBuildAssets = @($assets)
    limitation = 'Image/asset integrity and capture geometry only; no new domain, behavior, HTML validation, complete accessibility, offline execution, scoring, packaging or submission claim.'
}
$report | ConvertTo-Json -Depth 12 | Set-Content -LiteralPath (Join-Path $PSScriptRoot 'capture-integrity.json') -Encoding utf8
$images | ForEach-Object { [pscustomobject]@{File=$_.path; Raster="$($_.rasterWidth)x$($_.rasterHeight)"; PixelsIdentical=$_.identicalDecodedPixels} } | Format-Table -AutoSize
Write-Output "Verified $($images.Count) screenshots and $($assets.Count) served build assets."
