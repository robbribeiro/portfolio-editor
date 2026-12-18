# ROB uses the front pose. The visitor uses the entire atlas and paper doll.
param([switch]$Visitor)
$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing
Set-Location (Split-Path $PSScriptRoot -Parent)
$folder = Resolve-Path "assets-master-media/media/clothing/sprites"
$atlas = (Get-Content "$folder/4145.json" -Raw | ConvertFrom-Json).textures[0]
$frame = $atlas.frames | Where-Object filename -eq "1_1"
$r = $frame.frame
$sheet = [Drawing.Bitmap]::new("$folder/$($atlas.image)")
function Set-ReindeerPalette([Drawing.Bitmap]$sprite, [string]$destination) {
  # Match the silver bells, red straps and grey fur in the supplied DJ reference.
  for ($y = 0; $y -lt $sprite.Height; $y++) {
    for ($x = 0; $x -lt $sprite.Width; $x++) {
      $p = $sprite.GetPixel($x,$y)
      if (!$p.A -or $p.GetSaturation() -lt .2) { continue }
      if ($p.G -gt $p.R) {
        $rgb = @(1.65*$p.G; .1*$p.G; .24*$p.G)
      } elseif ($Visitor -and $p.R -gt 155 -and $p.B -lt $p.R*.34) {
        # Preserve the shading on the gold bells when changing them to silver.
        $silver = .14*$p.R + .74*$p.G + .2*$p.B
        $rgb = @($silver; $silver; $silver)
      } elseif ($p.G -gt $p.R*.73 -and $p.B -lt $p.R*.37) {
        $rgb = @(.94*$p.R; .94*$p.R; .94*$p.R)
      } elseif ($p.B -gt .39*$p.R) {
        $rgb = @(.58*$p.R; .52*$p.R; .55*$p.R)
      } else {
        $rgb = @(1.85*$p.R; 1.8*$p.R; 1.72*$p.R)
      }
      $sprite.SetPixel($x,$y,[Drawing.Color]::FromArgb($p.A,[Math]::Min(255.,$rgb[0]),[Math]::Min(255.,$rgb[1]),[Math]::Min(255.,$rgb[2])))
    }
  }
  $sprite.Save((Join-Path $PWD $destination),[Drawing.Imaging.ImageFormat]::Png)
}
try {
  if ($Visitor) {
    Set-ReindeerPalette $sheet 'public/media/penguin/clothes/4145.png'
    foreach ($asset in @(@('icon/120','wardrobe'),@('paper','paper'))) {
      $sprite = [Drawing.Bitmap]::new((Join-Path $PWD "assets-master-media/media/clothing/$($asset[0])/4145.png"))
      try { Set-ReindeerPalette $sprite "public/media/ui/$($asset[1])-4145.png" }
      finally { $sprite.Dispose() }
    }
  } else {
    $sprite = $sheet.Clone([Drawing.Rectangle]::new($r.x,$r.y,$r.w,$r.h),[Drawing.Imaging.PixelFormat]::Format32bppArgb)
    try { Set-ReindeerPalette $sprite 'public/media/penguin/reindeer.png' }
    finally { $sprite.Dispose() }
  }
} finally { $sheet.Dispose() }
