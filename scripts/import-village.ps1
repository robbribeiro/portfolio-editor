# Reassemble Ski Village from the local atlases at the coordinates in Village.js.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$root = Split-Path $PSScriptRoot -Parent
$dir = "$root/assets-master-media/media/rooms/village"
$atlas = Get-Content "$dir/village.json" -Raw | ConvertFrom-Json
$scene = [Drawing.Bitmap]::new(1520,960)
$g = [Drawing.Graphics]::FromImage($scene)
$pages = @{}
function Draw-VillageFrame($name,[int]$x,[int]$y) {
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
  Draw-VillageFrame bg -26 -12
  # Open the ground between the sled banner and the lodge. Only the base
  # layer contains the skyline. Keep the lift, signs and shop intact above it.
  $g.Flush()
  $horizon = [Drawing.Drawing2D.GraphicsPath]::new()
  $roof = [Drawing.Drawing2D.GraphicsPath]::new()
  $slope = [Drawing.Drawing2D.GraphicsPath]::new()
  $outline = [Drawing.Pen]::new([Drawing.Color]::Black, 3.5)
  try {
    # Trace only the edges that were shared with the mountains.
    $roof.AddBezier(1320,155,1270,154,1280,122,1241,140)
    $roof.AddBezier(1241,140,1216,113,1184,131,1163,133)
    $roof.AddBezier(1163,133,1150,130,1140,127,1134,128)
    $roof.AddLine(1134,128,1135,107)
    $roof.AddLine(1135,107,1076,111)
    $roof.AddLine(1076,111,1077,133)
    $roof.AddLine(1077,133,1088,139)
    $roof.AddLine(1088,139,1074,151)
    $roof.AddBezier(1074,151,1066,165,1054,151,1043,180)
    $roof.AddBezier(1043,180,1022,187,1004,200,995,229)
    $roof.AddBezier(995,229,977,229,958,265,960,273)
    $roof.AddBezier(960,273,962,279,971,274,975,274)
    $slope.AddBezier(293,213,246,131,216,202,173,134)
    $slope.AddBezier(173,134,162,122,147,115,134,114)
    $horizon.AddLines([Drawing.Point[]]@(
      [Drawing.Point]::new(73,0),[Drawing.Point]::new(1520,0),
      [Drawing.Point]::new(1520,372),[Drawing.Point]::new(1340,358),
      [Drawing.Point]::new(1338,166)))
    $horizon.AddPath($roof,$true)
    $horizon.AddLine(991,274,991,371)
    $horizon.AddLine(1160,390,1170,425)
    $horizon.AddBezier(1170,425,1035,440,920,485,868,490)
    $horizon.AddLine(860,483,684,463)
    $horizon.AddLine(695,340,674,340)
    $horizon.AddLine(674,364,318,194)
    $horizon.AddLine(316,174,299,174)
    $horizon.AddLine(299,209,293,213)
    $horizon.AddPath($slope,$true)
    $horizon.AddBezier(134,114,149,36,70,48,73,0)
    $g.CompositingMode = [Drawing.Drawing2D.CompositingMode]::SourceCopy
    $g.SmoothingMode = [Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.FillPath([Drawing.Brushes]::Transparent,$horizon)
    $g.CompositingMode = [Drawing.Drawing2D.CompositingMode]::SourceOver
    $g.DrawPath($outline,$roof)
    $g.DrawPath($outline,$slope)
    $g.Flush()
    # Remove the last sky pixels along the upper lift and chimney outlines.
    foreach ($area in @(@(0,0,320,214),@(1074,106,1137,140))) {
      for ($x=$area[0]; $x -lt $area[2]; $x++) {
        for ($y=$area[1]; $y -lt $area[3]; $y++) {
          $pixel = $scene.GetPixel($x,$y)
          if ($pixel.B - $pixel.R -gt 50) { $scene.SetPixel($x,$y,[Drawing.Color]::Transparent) }
        }
      }
    }
  } finally {
    $horizon.Dispose()
    $roof.Dispose()
    $slope.Dispose()
    $outline.Dispose()
  }
  Draw-VillageFrame lodge_door 1024 186
  Draw-VillageFrame lodge_front 961 346
  Draw-VillageFrame lodge_snow 827 349
  Draw-VillageFrame lodge_stairs 931 411
  Draw-VillageFrame smoke0001 1093 -30
  Draw-VillageFrame sport 1185 33
  Draw-VillageFrame sport_door 1311 220
  Draw-VillageFrame ring 1410 467
  Draw-VillageFrame sled 1353 360
  Draw-VillageFrame rings/rings0001 0 0
  # The atlas cuts the cables at the top of the room. Hand both strands
  # off to lift-cables.svg just before the pulleys, above the trees.
  $liftState = $g.Save()
  $g.ExcludeClip([Drawing.Rectangle]::new(85,0,175,62))
  $g.ExcludeClip([Drawing.Rectangle]::new(85,62,93,16))
  Draw-VillageFrame lift 85 -5
  $g.Restore($liftState)
  Draw-VillageFrame chair/chair0121 -116 -136
  Draw-VillageFrame left_sign 103 627
  Draw-VillageFrame right_sign 1430 602
  Draw-VillageFrame tours 710 291
  Draw-VillageFrame tours_text 728 308
  $scene.Save("$root/public/media/hero/village.png",[Drawing.Imaging.ImageFormat]::Png)
} finally {
  $g.Dispose()
  $scene.Dispose()
  foreach ($page in $pages.Values) { $page.Dispose() }
}
