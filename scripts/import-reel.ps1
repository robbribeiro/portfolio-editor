$ErrorActionPreference = 'Stop'
Set-Location (Split-Path $PSScriptRoot -Parent)
Add-Type -AssemblyName System.Drawing
function Export-Scenery($room,$names,$outDir) {
  $dir = "assets-master-media/media/rooms/$room"
  $atlas = Get-Content "$dir/$room.json" -Raw | ConvertFrom-Json
  foreach ($page in $atlas.textures) {
    $entries = $page.frames | Where-Object { $_.filename -in $names }
    if (!$entries) { continue }
    $sheet = [Drawing.Bitmap]::new((Resolve-Path "$dir/$($page.image)").Path)
    try {
      foreach ($entry in $entries) {
        $r = $entry.frame
        $part = $sheet.Clone([Drawing.Rectangle]::new($r.x,$r.y,$r.w,$r.h),$sheet.PixelFormat)
        try { $part.Save("$outDir/$room-$($entry.filename).png",[Drawing.Imaging.ImageFormat]::Png) }
        finally { $part.Dispose() }
      }
    } finally { $sheet.Dispose() }
  }
}

$outDir = (New-Item -ItemType Directory -Force public/media/hero).FullName
Export-Scenery dojoext @('trees') $outDir
Export-Scenery shack @('trees_2') $outDir
Export-Scenery cove @('rock_1','rock_2') $outDir
