$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$root = Split-Path $PSScriptRoot -Parent
$rooms = Join-Path $root 'assets-master-media/media/rooms'
$out = New-Item -ItemType Directory -Force "$root/public/media/hero"
function Export-HeroRegion($image, $name, $x, $y, $w, $h) {
  $part = $image.Clone([Drawing.Rectangle]::new($x,$y,$w,$h),$image.PixelFormat)
  try { $part.Save("$out/$name.png",[Drawing.Imaging.ImageFormat]::Png) }
  finally { $part.Dispose() }
}
$dock = [Drawing.Bitmap]::new("$rooms/dock/dock.png")
try {
  Export-HeroRegion $dock dock 80 1 1480 800
  $atlas = Get-Content "$rooms/dock/dock.json" -Raw | ConvertFrom-Json
  foreach ($name in 'left_sign','right_sign') {
    $rect = ($atlas.textures[0].frames | Where-Object filename -eq $name).frame
    Export-HeroRegion $dock $name $rect.x $rect.y $rect.w $rect.h
  }
} finally { $dock.Dispose() }
$forts = [Drawing.Bitmap]::new("$rooms/forts/forts-0.png")
try { Export-HeroRegion $forts snow 1040 585 525 330 }
finally { $forts.Dispose() }
