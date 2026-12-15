# Assemble the Snow Forts backdrop from the local TexturePacker pages.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$root = Split-Path $PSScriptRoot -Parent
$dir = "$root/assets-master-media/media/rooms/forts"
$out = New-Item -ItemType Directory -Force "$root/public/media/hero"
$atlas = Get-Content "$dir/forts.json" -Raw | ConvertFrom-Json
$scene = [Drawing.Bitmap]::new(1520,960)
$g = [Drawing.Graphics]::FromImage($scene)
$pages = @{}
function Draw-FortFrame($name,[int]$x,[int]$y) {
  foreach ($page in $atlas.textures) {
    $item = $page.frames | Where-Object filename -eq $name
    if (!$item) { continue }
    $f = $item.frame
    $offset = $item.spriteSourceSize
    $dest = [Drawing.Rectangle]::new(($x+$offset.x),($y+$offset.y),$f.w,$f.h)
    $g.DrawImage($pages[$page.image],$dest,$f.x,$f.y,$f.w,$f.h,[Drawing.GraphicsUnit]::Pixel)
    return
  }
  throw $name
}
try {
  foreach ($page in $atlas.textures) { $pages[$page.image] = [Drawing.Bitmap]::new("$dir/$($page.image)") }
  Draw-FortFrame bg -35 -18
  Draw-FortFrame tower_shadow 1065 304
  Draw-FortFrame tower0001 1046 -13
  Draw-FortFrame clock 1082 104
  Draw-FortFrame sign 1390 291
  Draw-FortFrame blue_pole 986 220
  Draw-FortFrame blue_fort 896 360
  Draw-FortFrame blue_flag0001 926 234
  # Clear the original baked shadow before relocating the red fort.
  $g.FillEllipse([Drawing.Brushes]::White,390,538,552,362)
  $g.TranslateTransform(-285,74)
  $g.FillEllipse([Drawing.Brushes]::LightGray,474,650,315,105)
  Draw-FortFrame red_fort 445 515
  Draw-FortFrame red_pole 654 386
  Draw-FortFrame red_fort_front 596 579
  Draw-FortFrame red_flag0001 575 404
  Draw-FortFrame snowballs 644 760
  $scene.Save("$out/forts.png",[Drawing.Imaging.ImageFormat]::Png)
} finally {
  $g.Dispose()
  $scene.Dispose()
  foreach ($page in $pages.Values) { $page.Dispose() }
}



