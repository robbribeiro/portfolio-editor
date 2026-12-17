# Compose the Town plaza from the local game atlas and the origins in Town.js.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$root = Split-Path $PSScriptRoot -Parent
$dir = "$root/assets-master-media/media/rooms/town"
$page = (Get-Content "$dir/town.json" -Raw | ConvertFrom-Json).textures[0]
$sheet = [Drawing.Bitmap]::new("$dir/$($page.image)")
$scene = [Drawing.Bitmap]::new(1520,960)
$g = [Drawing.Graphics]::FromImage($scene)

function Draw-TownFrame($name,[int]$x,[int]$y) {
  $item = $page.frames | Where-Object filename -eq $name
  if (!$item) { throw "Missing Town frame: $name" }
  $f = $item.frame
  $x += $item.spriteSourceSize.x - [Math]::Round($item.sourceSize.w * $item.anchor.x)
  $y += $item.spriteSourceSize.y - [Math]::Round($item.sourceSize.h * $item.anchor.y)
  $dest = [Drawing.Rectangle]::new($x,$y,$f.w,$f.h)
  $g.DrawImage($sheet,$dest,$f.x,$f.y,$f.w,$f.h,[Drawing.GraphicsUnit]::Pixel)
}

# Props keep the same 1520-unit coordinate system as the buildings.
function Draw-TownProp($room,$name,[int]$x,[int]$y,[int]$width) {
  $folder = "$root/assets-master-media/media/rooms/$room"
  $atlas = Get-Content "$folder/$room.json" -Raw | ConvertFrom-Json
  foreach ($texture in $atlas.textures) {
    $entry = $texture.frames | Where-Object filename -eq $name
    if (!$entry) { continue }
    $r = $entry.frame
    $source = [Drawing.Bitmap]::new("$folder/$($texture.image)")
    try {
      $target = [Drawing.Rectangle]::new($x,$y,$width,[Math]::Round($width*$r.h/$r.w))
      $land.DrawImage($source,$target,$r.x,$r.y,$r.w,$r.h,[Drawing.GraphicsUnit]::Pixel)
    } finally { $source.Dispose() }
    return
  }
  throw "Missing prop: $room/$name"
}

try {
  Draw-TownFrame bg -10 0
  $g.Flush()
  # Sample the sky between the shop and the stadium. It is flat below row 320.
  $bg = ($page.frames | Where-Object filename -eq 'bg').frame
  for ($y=0; $y -lt 355; $y++) {
    $sky = $sheet.GetPixel(($bg.x+1420),($bg.y+[Math]::Min($y,319)))
    for ($x=0; $x -lt $scene.Width; $x++) {
      $p = $scene.GetPixel($x,$y)
      if ($p.ToArgb() -eq $sky.ToArgb()) {
        $scene.SetPixel($x,$y,[Drawing.Color]::Transparent)
      } elseif ($y -ge 116 -and $y -le 222 -and
                (($x -ge 592 -and $x -le 660) -or ($x -ge 878 -and $x -le 980)) -and
                $p.R -lt 0.5*$p.B -and $p.G -gt 0.45*$p.B -and $p.B -gt $p.G) {
        # The outer N and B are matted against a second, brighter cyan glow.
        # Recover the antialiased black ink, leaving the snow visible behind it.
        $alpha = if ($p.R -lt 24 -and $p.G -gt 0.67*$p.B) { [Math]::Max(0,255-$p.B) } else { 0 }
        $scene.SetPixel($x,$y,[Drawing.Color]::FromArgb($alpha,0,0,0))
      } elseif ($p.R -le $sky.R+1 -and $p.B -le $sky.B -and
                [Math]::Abs($p.G-$p.B*$sky.G/$sky.B) -lt 2) {
        # Restore partial coverage along the black edges blended into the sky.
        $alpha = [int](255*(1-$p.B/$sky.B))
        $scene.SetPixel($x,$y,[Drawing.Color]::FromArgb($alpha,0,0,0))
      }
    }
  }
  Draw-TownFrame left_sign 179 450
  Draw-TownFrame right_sign 1286 465
  Draw-TownFrame coffee_door 449 305
  Draw-TownFrame gift_door 995 294
  Draw-TownFrame disco 648 229
  Draw-TownFrame canopy 692 464
  Draw-TownFrame canopy_stars 647 548
  # Keep the original spotlight beams below the snow cap of the nightclub.
  $sign = [Drawing.Drawing2D.GraphicsPath]::new()
  try {
    $sign.AddBezier(637,117,700,94,856,98,937,113)
    $sign.AddLine(937,113,901,221)
    $sign.AddLine(901,221,660,221)
    $sign.CloseFigure()
    $g.SetClip($sign)
    Draw-TownFrame lights0001 518 -75
    $g.ResetClip()
  } finally { $sign.Dispose() }
  Draw-TownFrame box_1 973 432
  Draw-TownFrame box_2 954 483
  Draw-TownFrame box_3 1148 581
  Draw-TownFrame chair_2 436 462
  Draw-TownFrame table_2 485 523
  Draw-TownFrame chair_1 402 511
  Draw-TownFrame table_1 455 575
  Draw-TownFrame fg -63 976
  $g.Flush()
  # Keep the full room at its native scale and extend the backdrop above it.
  $landscape = [Drawing.Bitmap]::new(1520,1180)
  $land = [Drawing.Graphics]::FromImage($landscape)
  $tree = [Drawing.Bitmap]::new("$root/assets-master-media/media/furniture/icon/@5x/486.png")
  try {
    $land.TranslateTransform(0,220)
    $land.InterpolationMode = [Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    foreach ($pine in @(@(88,40,140),@(-68,-32,205),@(1450,-167,180),@(1348,-112,176))) {
      $land.DrawImage($tree,$pine[0],$pine[1],$pine[2],[int]($pine[2]*$tree.Height/$tree.Width))
    }
    Draw-TownProp cove rock_1 39 145 92
    Draw-TownProp cove rock_2 122 152 58
    Draw-TownProp plaza lamp 1232 -158 153
    Draw-TownProp shack fence 1248 -9 206
    Draw-TownProp cove rock_2 1433 55 65
    Draw-TownProp village sled 915 -58 97
    Draw-TownProp forts snowballs 870 7 49
    $land.DrawImageUnscaled($scene,0,0)
    $landscape.Save("$root/public/media/hero/town.png",[Drawing.Imaging.ImageFormat]::Png)
  } finally {
    $tree.Dispose()
    $land.Dispose()
    $landscape.Dispose()
  }
} finally {
  $g.Dispose()
  $scene.Dispose()
  $sheet.Dispose()
}
