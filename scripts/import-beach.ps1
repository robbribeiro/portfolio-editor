# Beach scenery, from the room atlas and the origins defined in Beach.js.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$root = Split-Path $PSScriptRoot -Parent
# High-resolution furniture art for the snowy slope above the beach.
$icons = "$root/assets-master-media/media/furniture/icon/@5x"
foreach ($prop in @{226='igloo'; 486='snowy-tree'}.GetEnumerator()) {
  Copy-Item -LiteralPath "$icons/$($prop.Key).png" -Destination "$root/public/media/hero/$($prop.Value).png"
}
Copy-Item -LiteralPath "$root/assets-master-media/media/pet/icons/black.png" -Destination "$root/public/media/hero/black-puffle.png"
$dir = "$root/assets-master-media/media/rooms/beach"
$atlas = (Get-Content "$dir/beach.json" -Raw | ConvertFrom-Json).textures[0]
$sheet = [Drawing.Bitmap]::new("$dir/$($atlas.image)")
$scene = [Drawing.Bitmap]::new(1520,960)
$g = [Drawing.Graphics]::FromImage($scene)
function Draw-BeachFrame($name,[int]$x,[int]$y) {
  $frame = $atlas.frames | Where-Object filename -eq $name
  if (!$frame) { throw $name }
  $f = $frame.frame
  $offset = $frame.spriteSourceSize
  $dest = [Drawing.Rectangle]::new(($x+$offset.x),($y+$offset.y),$f.w,$f.h)
  $g.DrawImage($sheet,$dest,$f.x,$f.y,$f.w,$f.h,[Drawing.GraphicsUnit]::Pixel)
}
try {
  Draw-BeachFrame bg -20 -20
  # Open a snowy passage from the ski village around the lighthouse.
  $g.SmoothingMode = [Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $coast = [Drawing.Drawing2D.GraphicsPath]::new()
  $ridge = [Drawing.Drawing2D.GraphicsPath]::new()
  $cut = [Drawing.Drawing2D.GraphicsPath]::new()
  $ink = [Drawing.Pen]::new([Drawing.Color]::Black,4)
  try {
    $coast.AddBezier(-5,323,67,306,166,292,238,253)
    $coast.AddBezier(238,253,232,188,245,180,239,101)
    $coast.AddLine(239,101,239,-2)
    $ridge.AddBezier(495,-2,500,46,497,84,509,136)
    $ridge.AddBezier(509,136,514,168,527,178,526,199)
    $ridge.AddLine(526,199,534,257)
    $ridge.AddBezier(534,257,553,258,563,265,567,278)
    $ridge.AddBezier(567,278,587,277,606,287,608,301)
    # Omit the distant ski hill and hut, keeping the snowbank above the sign.
    $ridge.AddBezier(608,301,755,368,867,293,1008,290)
    $ridge.AddBezier(1008,290,1036,290,1063,288,1092,285)
    $ridge.AddBezier(1092,285,1136,207,1208,237,1251,213)
    $ridge.AddBezier(1251,213,1320,219,1380,207,1432,210)
    $ridge.AddBezier(1432,210,1439,189,1446,193,1448,211)
    $ridge.AddLine(1448,211,1482,212)
    $ridge.AddBezier(1482,212,1487,193,1493,201,1493,216)
    $ridge.AddLine(1493,216,1525,220)
    $cut.AddPath($coast,$false)
    $cut.AddPath($ridge,$true)
    $cut.AddLine(1525,208,1525,-5)
    $cut.AddLine(1525,-5,-5,-5)
    $cut.CloseFigure()
    $g.CompositingMode = [Drawing.Drawing2D.CompositingMode]::SourceCopy
    $g.FillPath([Drawing.Brushes]::Transparent,$cut)
    $g.CompositingMode = [Drawing.Drawing2D.CompositingMode]::SourceOver
    $g.DrawPath($ink,$coast)
    # Leave both snowfields open, retaining ink only along the objects.
    $g.SetClip([Drawing.Rectangle]::new(480,0,129,310))
    $g.DrawPath($ink,$ridge)
    $g.ResetClip()
    $ink.Width = 2
    $g.DrawBezier($ink,1432,210,1439,189,1446,193,1448,211)
    $g.DrawBezier($ink,1482,212,1487,193,1493,201,1493,216)
  } finally {
    $cut.Dispose()
    $coast.Dispose()
    $ridge.Dispose()
    $ink.Dispose()
  }
  Draw-BeachFrame lighthouse_door 388 216
  Draw-BeachFrame cage 194 299
  Draw-BeachFrame buoy 152 357
  Draw-BeachFrame fish 231 335
  Draw-BeachFrame net 183 407
  Draw-BeachFrame fg 1217 293
  Draw-BeachFrame sign 1146 323
  # Keep the deck chairs clear of the central testimonial.
  $state = $g.Save()
  $g.TranslateTransform(1123,444)
  $g.ScaleTransform(0.63,0.63)
  $g.TranslateTransform(-895,-441)
  Draw-BeachFrame chair_ground 906 524
  Draw-BeachFrame chair_2 990 441
  Draw-BeachFrame chair_2_front 988 453
  Draw-BeachFrame chair_1 898 449
  Draw-BeachFrame chair_1_front 895 456
  Draw-BeachFrame bucket/bucket0001 -68 15
  $g.Restore($state)
  $scene.Save("$root/public/media/hero/beach.png",[Drawing.Imaging.ImageFormat]::Png)
} finally {
  $g.Dispose()
  $sheet.Dispose()
  $scene.Dispose()
}
