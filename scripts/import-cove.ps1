# Render the original Cove layers in the order and coordinates from Cove.js.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$root = Split-Path $PSScriptRoot -Parent
$dir = "$root/assets-master-media/media/rooms/cove"
$atlas = (Get-Content "$dir/cove.json" -Raw | ConvertFrom-Json).textures[0]
$sheet = [Drawing.Bitmap]::new("$dir/$($atlas.image)")
$scene = [Drawing.Bitmap]::new(1520,960)
$g = [Drawing.Graphics]::FromImage($scene)

# Replace the distant sky behind the landing, before drawing the near cliff.
function Open-CoveLanding {
  $cut = [Drawing.Drawing2D.GraphicsPath]::new()
  try {
    $cut.AddLines([Drawing.Point[]]@(
      [Drawing.Point]::new(-2,159), [Drawing.Point]::new(203,159),
      [Drawing.Point]::new(202,140), [Drawing.Point]::new(212,140),
      [Drawing.Point]::new(214,157), [Drawing.Point]::new(256,157),
      [Drawing.Point]::new(251,142), [Drawing.Point]::new(259,140),
      [Drawing.Point]::new(268,157), [Drawing.Point]::new(299,159)
    ))
    $cut.AddBezier(299,159,317,151,352,145,366,144)
    # Stay inside the outer ink at the left lip. Follow the snow's shading
    # across the portion cropped flat at the top of the original room.
    $cut.AddBezier(366,144,377,118,389,86,389,59)
    $cut.AddBezier(389,59,375,56,373,37,383,28)
    $cut.AddBezier(383,28,401,10,495,4,544,2)
    $cut.AddBezier(544,2,667,-1,745,43,814,55)
    $cut.AddBezier(814,55,840,61,866,64,898,62)
    $cut.AddBezier(898,62,980,62,1094,39,1164,60)
    $cut.AddBezier(1164,60,1280,2,1357,67,1525,23)
    $cut.AddLine(1525,-2,-2,-2)
    $cut.CloseFigure()
    $g.SmoothingMode = [Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.CompositingMode = [Drawing.Drawing2D.CompositingMode]::SourceCopy
    $g.FillPath([Drawing.Brushes]::Transparent,$cut)
    $g.CompositingMode = [Drawing.Drawing2D.CompositingMode]::SourceOver
    # Restore the ink at the join with the trail after masking the sky.
    $lip = [Drawing.Pen]::new([Drawing.Color]::Black,3.3)
    $lip.StartCap = $lip.EndCap = [Drawing.Drawing2D.LineCap]::Round
    try { $g.DrawBezier($lip,390,60,376,58,371,38,384,27) }
    finally { $lip.Dispose() }
  } finally { $cut.Dispose() }
}

try {
  foreach ($line in (Get-Content "$root/yukon-main/src/scenes/rooms/cove/Cove.js")) {
    if ($line -notmatch 'this.add.(?:image|sprite)\((-?\d+), (-?\d+), "cove", "([^"]+)"\)') { continue }
    $name = $Matches[3]
    $item = $atlas.frames | Where-Object filename -eq $name
    if (!$item -or $item.rotated) { throw "Unsupported Cove frame $name" }
    $f = $item.frame
    $x = [int]$Matches[1] + $item.spriteSourceSize.x - [math]::Round($item.sourceSize.w * $item.anchor.x)
    $y = [int]$Matches[2] + $item.spriteSourceSize.y - [math]::Round($item.sourceSize.h * $item.anchor.y)
    # The water is tiled in strips with a partially transparent top row.
    # Use the next row for this seam, before compositing over the shore.
    if ($name -like 'water/water_*') {
      # Frame 8 has ten extra rows above its 22-pixel band.
      $row = $f.y + [Math]::Max(0,[int]$f.h-22)
      for ($col=$f.x; $col -lt $f.x+$f.w; $col++) {
        $sheet.SetPixel($col,$row,$sheet.GetPixel($col,($row+1)))
      }
    }
    $dest = [Drawing.Rectangle]::new($x,$y,$f.w,$f.h)
    $g.DrawImage($sheet,$dest,$f.x,$f.y,$f.w,$f.h,[Drawing.GraphicsUnit]::Pixel)
    if ($name -eq 'bg') {
      Open-CoveLanding
      # The atlas already contains antialiased artwork. Copy subsequent
      # frames pixel for pixel without sampling the transparent gutter.
      $g.SmoothingMode = [Drawing.Drawing2D.SmoothingMode]::None
      $g.InterpolationMode = [Drawing.Drawing2D.InterpolationMode]::NearestNeighbor
      $g.PixelOffsetMode = [Drawing.Drawing2D.PixelOffsetMode]::Half
    }
  }
  $scene.Save("$root/public/media/hero/cove.png",[Drawing.Imaging.ImageFormat]::Png)
} finally {
  $g.Dispose()
  $scene.Dispose()
  $sheet.Dispose()
}

# Reuse the Forest trail markers and snow-covered trees on the approach.
$forest = "$root/assets-master-media/media/rooms/forest"
$page = (Get-Content "$forest/forest.json" -Raw | ConvertFrom-Json).textures[0]
$image = [Drawing.Bitmap]::new("$forest/$($page.image)")
try {
  foreach ($name in 'sign','tree','middle') {
    $filename = if ($name -eq 'middle') { 'middle' } else { "forest-$name" }
    $f = ($page.frames | Where-Object filename -eq $name).frame
    $prop = $image.Clone([Drawing.Rectangle]::new($f.x,$f.y,$f.w,$f.h),[Drawing.Imaging.PixelFormat]::Format32bppArgb)
    try { $prop.Save("$root/public/media/hero/$filename.png",[Drawing.Imaging.ImageFormat]::Png) }
    finally { $prop.Dispose() }
  }
} finally { $image.Dispose() }
