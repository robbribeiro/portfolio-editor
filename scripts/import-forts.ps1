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
  # Recover the original ink and white floodlight beams from the blue sky.
  # In the sky gradient R=0, so R is the coverage of each white beam.
  $g.Flush()
  for ($y=0; $y -lt 202; $y++) {

    # Extend the sky gradient below the first snowbank.
    $blue = if ($y -lt 120) { $scene.GetPixel(0,$y).B } else { [math]::Round(140 + 0.385*$y) }
    for ($x=0; $x -lt 1520; $x++) {
      $p = $scene.GetPixel($x,$y)
      if ($p.B -le $p.R -or $p.G -ge $p.B) { continue }
      if ($p.R -ne 0 -and ($p.B-$p.R -lt 34 -or $x -lt 265 -or $x -gt 595)) { continue }
      $alpha = [math]::Max(0.0,255.0 - 255.0*($p.B-$p.R)/$blue)
      if ($alpha -lt 4) {
        $scene.SetPixel($x,$y,[Drawing.Color]::Transparent)
      } else {
        $gray = [int][math]::Min(255.0,255.0*$p.R/$alpha)
        $scene.SetPixel($x,$y,[Drawing.Color]::FromArgb([int]$alpha,$gray,$gray,$gray))
      }
    }
  }
  Draw-FortFrame tower_shadow 1065 304
  Draw-FortFrame tower0001 1046 0
  Draw-FortFrame clock 1082 104
  Draw-FortFrame sign 1390 291
  Draw-FortFrame blue_pole 986 220
  Draw-FortFrame blue_fort 896 360
  Draw-FortFrame blue_flag0001 926 234
  # Clear the original baked shadow before relocating the red fort.
  $g.FillEllipse([Drawing.Brushes]::White,390,538,552,362)
  $scene.Save("$out/forts.png",[Drawing.Imaging.ImageFormat]::Png)
  # Keep the flag, walls and snowballs together on a responsive foreground layer.
  $g.Clear([Drawing.Color]::Transparent)
  $g.TranslateTransform(-440,-380)
  $g.FillEllipse([Drawing.Brushes]::LightGray,474,650,315,105)
  Draw-FortFrame red_fort 445 515
  Draw-FortFrame red_pole 654 386
  Draw-FortFrame red_fort_front 596 579
  Draw-FortFrame red_flag0001 575 404
  Draw-FortFrame snowballs 644 760
  $fort = $scene.Clone([Drawing.Rectangle]::new(0,0,370,435),$scene.PixelFormat)
  try { $fort.Save("$out/red-fort.png",[Drawing.Imaging.ImageFormat]::Png) }
  finally { $fort.Dispose() }
} finally {
  $g.Dispose()
  $scene.Dispose()
  foreach ($page in $pages.Values) { $page.Dispose() }
}

# Dress the path behind the stadium on the same grid as the room.
$path = [Drawing.Bitmap]::new(1520,540)
$land = [Drawing.Graphics]::FromImage($path)
function Draw-PathProp($room,$name,$x,$y,$width,[switch]$mirror,$export) {
  if ($room -eq 'furniture') {
    $image = [Drawing.Bitmap]::new("$root/assets-master-media/media/furniture/icon/@5x/$name.png")
    $r = @{ x=0; y=0; w=$image.Width; h=$image.Height }
  } else {
    $folder = "$dir/../$room"
    $textures = (Get-Content "$folder/$room.json" -Raw | ConvertFrom-Json).textures
    $texture = $textures | Where-Object { $_.frames.filename -contains $name } | Select-Object -First 1
    if (!$texture) { throw "Missing sprite $room/$name" }
    $r = ($texture.frames | Where-Object filename -eq $name).frame
    $image = [Drawing.Bitmap]::new("$folder/$($texture.image)")
  }
  $state = $land.Save()
  try {
    if ($export) {
      $crop = $image.Clone([Drawing.Rectangle]::new($r.x,$r.y,$r.w,$r.h),$image.PixelFormat)
      try { $crop.Save("$out/$export",[Drawing.Imaging.ImageFormat]::Png) }
      finally { $crop.Dispose() }
    }
    $land.TranslateTransform($x,$y)
    if ($mirror) { $land.TranslateTransform($width,0); $land.ScaleTransform(-1,1) }
    $dest = [Drawing.Rectangle]::new(0,0,$width,[math]::Round($width*$r.h/$r.w))
    $land.DrawImage($image,$dest,$r.x,$r.y,$r.w,$r.h,[Drawing.GraphicsUnit]::Pixel)
  } finally { $image.Dispose(); $land.Restore($state) }
}

try {
  $land.TranslateTransform(0,320)
  $land.InterpolationMode = [Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  Draw-PathProp forest middle -230 -242 648 -mirror -export "middle.png"
  Draw-PathProp furniture 486 998 -184 142
  Draw-PathProp furniture 486 1084 -258 214
  Draw-PathProp furniture 486 1246 -178 166
  Draw-PathProp cove rock_1 1018 -67 95
  Draw-PathProp cove rock_2 1110 -49 57
  Draw-PathProp shack fence 370 -78 185
  Draw-PathProp forts snowballs 528 5 49
  Draw-PathProp furniture 483 643 -132 186
  Draw-PathProp forest sign 872 -43 68 -mirror
  Draw-PathProp furniture 486 -63 -131 229
  Draw-PathProp cove rock_2 97 48 75
  Draw-PathProp furniture 486 958 9 211
  Draw-PathProp furniture 486 889 67 141
  $path.Save("$out/forts-gate.png",[Drawing.Imaging.ImageFormat]::Png)
} finally { $land.Dispose(); $path.Dispose() }

