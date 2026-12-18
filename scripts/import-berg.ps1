# Iceberg scenery for Contacts, composed from the local Berg room atlas (Berg.js origins).
# Removes the sky/horizon above the ocean while preserving the iceberg peak and Aqua Grabber
# so the Cove ocean flows seamlessly down to the Iceberg.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$root = Split-Path $PSScriptRoot -Parent
$dir = "$root/assets-master-media/media/rooms/berg"
$json = Get-Content "$dir/berg.json" -Raw | ConvertFrom-Json

$bgTex = $json.textures[0]
$bgFrame = ($bgTex.frames | Where-Object filename -eq 'bg').frame
$aqTex = $json.textures[1]
$aqEntry = $aqTex.frames | Where-Object filename -eq 'aqua0001'

$sheet0 = [Drawing.Bitmap]::new("$dir/$($bgTex.image)")
$sheet1 = [Drawing.Bitmap]::new("$dir/$($aqTex.image)")
$scene = [Drawing.Bitmap]::new(1520, 960, [Drawing.Imaging.PixelFormat]::Format32bppArgb)
$g = [Drawing.Graphics]::FromImage($scene)

try {
  $g.SmoothingMode = [Drawing.Drawing2D.SmoothingMode]::AntiAlias

  # 1. Draw Berg background at Berg.js origin (-18, -18)
  $g.DrawImage(
    $sheet0,
    [Drawing.Rectangle]::new(-18, -18, $bgFrame.w, $bgFrame.h),
    $bgFrame.x, $bgFrame.y, $bgFrame.w, $bgFrame.h,
    [Drawing.GraphicsUnit]::Pixel
  )

  # Trace the outer ink in atlas coordinates. The left overhang doubles back
  # on itself, and the black horizon crosses it in several places.
  $cut = [Drawing.Drawing2D.GraphicsPath]::new()
  $rim = [Drawing.Drawing2D.GraphicsPath]::new()
  try {
    $rim.AddBezier(353,267,350,257,350,238,354,232)
    $rim.AddBezier(354,232,368,227,396,246,414,249)
    $rim.AddBezier(414,249,426,250,448,235,451,216)
    $rim.AddBezier(451,216,452,210,450,203,447,197)
    $rim.AddBezier(447,197,464,185,503,209,518,200)
    $rim.AddBezier(518,200,525,196,526,190,533,197)
    $rim.AddBezier(533,197,544,206,545,219,568,219)
    $rim.AddBezier(568,219,582,219,593,239,611,246)
    $rim.AddBezier(611,246,625,252,630,252,644,253)
    $rim.AddBezier(644,253,654,254,662,254,670,260)
    $cut.AddLine(0,0,0,332)
    $cut.AddBezier(0,332,120,296,255,277,353,267)
    $cut.AddPath($rim,$true)
    $cut.AddBezier(670,260,970,240,1230,247,1560,344)
    $cut.AddLine(1560,344,1560,0)
    $cut.CloseFigure()
    $g.TranslateTransform(-18,-20)
    $g.CompositingMode = [Drawing.Drawing2D.CompositingMode]::SourceCopy
    $g.FillPath([Drawing.Brushes]::Transparent,$cut)
    $g.CompositingMode = [Drawing.Drawing2D.CompositingMode]::SourceOver
    # Join the two small return curves where the horizon crossed the ink.
    $g.ResetTransform()
    $g.TranslateTransform(-18,-18)
    $outline = [Drawing.Pen]::new([Drawing.Color]::Black,3.3)
    $outline.StartCap = $outline.EndCap = [Drawing.Drawing2D.LineCap]::Round
    try {
      $g.DrawBezier($outline,355,273,351,261,349,239,354,233)
      $g.DrawBezier($outline,354,233,357,229,367,232,377,235)
      $g.DrawBezier($outline,440,235,453,223,453,207,447,197)
      $g.DrawBezier($outline,447,197,451,194,459,193,465,194)
    } finally { $outline.Dispose() }
    $g.ResetTransform()
  } finally { $cut.Dispose(); $rim.Dispose() }

  # Blend only open water into the Cove. Leave the ice and ink opaque.
  for ($x = 0; $x -lt 1520; $x++) {
    $start = 250 + 85 * [Math]::Pow(($x - 710) / 760.0, 2)
    for ($y = 227; $y -lt $start + 90; $y++) {
      $px = $scene.GetPixel($x,$y)
      if ($px.A -eq 0 -or ($px.B - $px.R) -lt 40) { continue }
      $f = [Math]::Max(0.0, ($y - $start) / 90.0)
      $alpha = [int]($px.A * $f * $f * (3 - 2 * $f))
      $scene.SetPixel($x,$y,[Drawing.Color]::FromArgb($alpha,$px))
    }
  }
  # 3. Draw Aqua Grabber (aqua0001) cleanly on top at Berg.js coordinates (1255, 325)
  $ax = [int](1255 - $aqEntry.sourceSize.w * 0.5 + $aqEntry.spriteSourceSize.x)
  $ay = [int](325 - $aqEntry.sourceSize.h * 0.4014336917562724 + $aqEntry.spriteSourceSize.y)
  $g.DrawImage(
    $sheet1,
    [Drawing.Rectangle]::new($ax, $ay, $aqEntry.frame.w, $aqEntry.frame.h),
    $aqEntry.frame.x, $aqEntry.frame.y, $aqEntry.frame.w, $aqEntry.frame.h,
    [Drawing.GraphicsUnit]::Pixel
  )

  $scene.Save("$root/public/media/hero/berg.png", [Drawing.Imaging.ImageFormat]::Png)
} finally {
  $g.Dispose()
  $sheet0.Dispose()
  $sheet1.Dispose()
  $scene.Dispose()
}
