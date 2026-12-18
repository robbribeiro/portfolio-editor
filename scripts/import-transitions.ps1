# Export original game artwork for the scrolling portfolio and free-roam snow.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$root = Split-Path $PSScriptRoot -Parent
$media = "$root/assets-master-media/media"
$out = "$root/public/media"
function Get-GameFrame($atlas,$key) {
  $pages = (Get-Content "$media/$atlas.json" -Raw | ConvertFrom-Json).textures
  $page = $pages | Where-Object { $_.frames.filename -contains $key } | Select-Object -First 1
  $item = $page.frames | Where-Object filename -eq $key
  if (!$item -or $item.rotated) { throw "Unsupported frame $atlas/$key" }
  $r = $item.frame
  $sheet = [Drawing.Bitmap]::new("$(Split-Path "$media/$atlas")/$($page.image)")
  try { return $sheet.Clone([Drawing.Rectangle]::new($r.x,$r.y,$r.w,$r.h),$sheet.PixelFormat) }
  finally { $sheet.Dispose() }
}
function Export-Region($image,$target,$x,$y,$w,$h) {
  $part = $image.Clone([Drawing.Rectangle]::new($x,$y,$w,$h),$image.PixelFormat)
  try { $part.Save("$out/$target.png",[Drawing.Imaging.ImageFormat]::Png) }
  finally { $part.Dispose() }
}

$flake = [Drawing.Bitmap]::new("$media/furniture/icon/@5x/657.png")
try {
  $small = [Drawing.Bitmap]::new($flake,36,40)
  try { $small.Save("$out/ui/snowflake.png",[Drawing.Imaging.ImageFormat]::Png) }
  finally { $small.Dispose() }
} finally { $flake.Dispose() }

# Keep the snowbanks and trees of the igloo location. Remove only blue sky.
$source = [Drawing.Bitmap]::new("$media/igloos/locations/1.png")
try { $land = [Drawing.Bitmap]::new($source) }
finally { $source.Dispose() }
try {
  for ($y=0; $y -lt 175; $y++) {
    for ($x=0; $x -lt $land.Width; $x++) {
      $p = $land.GetPixel($x,$y)
      if (($p.B-$p.G) -gt 34 -and ($p.B-$p.R) -gt 58) {
        $land.SetPixel($x,$y,[Drawing.Color]::Transparent)
      }
    }
  }
  Export-Region $land hero/igloo-bank 0 0 1559 500
} finally { $land.Dispose() }
$dock = Get-GameFrame rooms/dock/dock bg
try { Export-Region $dock hero/dock-coast 898 640 545 316 }
finally { $dock.Dispose() }
# Sample the composed room (including the lit water layer from import-cove.ps1).
$water = [Drawing.Bitmap]::new("$out/hero/cove.png")
try { Export-Region $water hero/open-water 840 914 160 10 }
finally { $water.Dispose() }

foreach ($key in 'ball','ground','shadow') {
  $sprite = Get-GameFrame interface/game/main/main "snowball/$key"
  try { $sprite.Save("$out/ui/snowball-$key.png",[Drawing.Imaging.ImageFormat]::Png) }
  finally { $sprite.Dispose() }
}
