# Rebuild only the interface sprites used by the portfolio.
$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing
Set-Location (Split-Path $PSScriptRoot -Parent)
$source = Resolve-Path "assets-master-media/media/interface/game/main"
$output = New-Item -ItemType Directory -Force public/media/ui
$atlas = Get-Content "$source/main.json" -Raw | ConvertFrom-Json
$names = "paperdoll/body paperdoll/paperdoll card-bg-player card-photo grey-button grey-x dock chat-box blue-button blue-button-hover blue-button-active action-icon snowball-icon emote-icon chat-icon badge-member igloo-icon map-button map-button-hover mail-button mail-button-hover news-button news-button-hover actions sit dance wave emotes balloon balloon-text balloon-emote crosshair small-box-hover large-box-hover".Split(" ")
$names += "emotes/19"
foreach ($id in 1,2,13,3,4,18,5,6,29,7,8,24,9,10,26,11,28,17,30,12,16) {
  $names += "emotes/$id","emotes/$id-small"
}
foreach ($page in $atlas.textures) {
  $image = [Drawing.Bitmap]::new("$source/$($page.image)")
  try {
    foreach ($entry in $page.frames) {
      $key = $entry.filename
      if ($key -notin $names) { continue }
      if ($entry.rotated) { throw $key }
      $rect = $entry.frame
      $size = $entry.sourceSize
      $trim = $entry.spriteSourceSize
      $sprite = [Drawing.Bitmap]::new([int]$size.w,[int]$size.h)
      $graphics = [Drawing.Graphics]::FromImage($sprite)
      try {
        $graphics.DrawImage($image,[Drawing.Rectangle]::new($trim.x,$trim.y,$rect.w,$rect.h),$rect.x,$rect.y,$rect.w,$rect.h,[Drawing.GraphicsUnit]::Pixel)
        $sprite.Save((Join-Path $output.FullName ($key.Replace("/","-")+".png")),[Drawing.Imaging.ImageFormat]::Png)
      } finally { $graphics.Dispose(); $sprite.Dispose() }
      $names = $names | Where-Object { $_ -ne $key }
    }
  } finally { $image.Dispose() }
}
if ($names) { throw "Missing sprites $names" }



# Compose the map in the order and coordinate system of the supplied scene.
$folder = Resolve-Path "assets-master-media/media/interface/game/map"
$atlas = (Get-Content "$folder/map.json" -Raw | ConvertFrom-Json).textures[0]
$image = [Drawing.Bitmap]::new("$folder/$($atlas.image)")
$canvas = [Drawing.Bitmap]::new(1040,710)
$graphics = [Drawing.Graphics]::FromImage($canvas)
try {
  $scene = Get-ChildItem yukon-main/src/scenes/interface -Filter Map.js -Recurse | Select-Object -First 1
  foreach ($line in (Get-Content $scene.FullName)) {
    if ($line -notmatch 'scene.add.image\((-?\d+), (-?\d+), "map", "(\w+)"\)') { continue }
    $key = $Matches[3]
    if ($key -eq "note") { continue }
    $entry = $atlas.frames | Where-Object filename -eq $key
    $rect = $entry.frame
    $x = 520 + [int]$Matches[1] - [math]::Round($entry.sourceSize.w * $entry.anchor.x) + $entry.spriteSourceSize.x
    $y = 373 + [int]$Matches[2] - [math]::Round($entry.sourceSize.h * $entry.anchor.y) + $entry.spriteSourceSize.y
    $graphics.DrawImage($image,[Drawing.Rectangle]::new($x,$y,$rect.w,$rect.h),$rect.x,$rect.y,$rect.w,$rect.h,[Drawing.GraphicsUnit]::Pixel)
  }
  $canvas.Save((Join-Path $output.FullName "island.png"),[Drawing.Imaging.ImageFormat]::Png)
} finally { $graphics.Dispose(); $canvas.Dispose(); $image.Dispose() }

$wardrobe = Get-Content "src/data/wardrobe.json" -Raw -Encoding UTF8 | ConvertFrom-Json
foreach ($entry in ($wardrobe.items + $wardrobe.hair)) {
  $id = $entry[0]
  Copy-Item "assets-master-media/media/clothing/paper/$id.png" (Join-Path $output.FullName "paper-$id.png")
}
foreach ($entry in $wardrobe.backgrounds) {
  $id = $entry[0]
  Copy-Item "assets-master-media/media/clothing/photos/$id.png" (Join-Path $output.FullName "photo-$id.png")
}
foreach ($entry in ($wardrobe.items + $wardrobe.hair + $wardrobe.colors + $wardrobe.backgrounds)) {
  $id = $entry[0]
  Copy-Item "assets-master-media/media/clothing/icon/120/$id.png" (Join-Path $output.FullName "wardrobe-$id.png")
}

# Artwork for portfolio windows.
function Export-WindowSprites($path, $names, $prefix="folio-") {
  $folder = Resolve-Path ("assets-master-media/media/interface/" + (Split-Path $path -Parent))
  $data = Get-Content "assets-master-media/media/interface/$path.json" -Raw | ConvertFrom-Json
  foreach ($page in $data.textures) {
    $entries = $page.frames | Where-Object { $_.filename -in $names }
    if (!$entries) { continue }
    $image = [Drawing.Bitmap]::new("$folder/$($page.image)")
    try {
      foreach ($entry in $entries) {
        $r = $entry.frame
        if ($entry.rotated) { throw $entry.filename }
        $crop = $image.Clone([Drawing.Rectangle]::new($r.x,$r.y,$r.w,$r.h),[Drawing.Imaging.PixelFormat]::Format32bppArgb)
        $filename = $entry.filename.Replace('/','-')
        try { $crop.Save((Join-Path $output.FullName ($prefix+$filename+".png")),[Drawing.Imaging.ImageFormat]::Png) }
        finally { $crop.Dispose() }
      }
    } finally { $image.Dispose() }
  }
}
Export-WindowSprites "menus/load/load" @("bg") "login-"
Export-WindowSprites "menus/login/login" @("player_large","player_large-hover") "login-"
Copy-Item "assets-master-media/media/clothing/paper/5420.png" (Join-Path $output.FullName "paper-5420.png")
Export-WindowSprites "game/mailbook/mailbook" @("penguin")
Export-WindowSprites "game/main/main" @("help-icon") "profile-"

# Reuse the original cover and its own unprinted paper behind the localized title.
function Export-ProjectCover($catalogName, $format, $patches) {
  $dir = Resolve-Path "assets-master-media/media/interface/catalogs/$catalogName"
  $data = Get-Content "$dir/${catalogName}catalog.json" -Raw | ConvertFrom-Json
  foreach ($page in $data.textures) {
    $entry = $page.frames | Where-Object filename -eq "page/page0001"
    if (!$entry) { continue }
    if ($entry.rotated -or $entry.frame.w -ne 600) { throw "Unexpected cover for $catalogName" }
    $sheet = [Drawing.Bitmap]::new("$dir/$($page.image)")
    try {
      $r = $entry.frame
      $cover = $sheet.Clone([Drawing.Rectangle]::new($r.x,$r.y,$r.w,$r.h),[Drawing.Imaging.PixelFormat]::Format32bppArgb)
      try {
        $graphics = [Drawing.Graphics]::FromImage($cover)
        try {
          foreach ($patch in $patches) {
            $x,$y,$w,$h,$paperY = $patch
            $paper = [Drawing.Rectangle]::new(($r.x+$x),($r.y+$paperY),$w,1)
            for ($row=$y; $row -lt $y+$h; $row++) {
              $graphics.DrawImage($sheet,[Drawing.Rectangle]::new($x,$row,$w,1),$paper,[Drawing.GraphicsUnit]::Pixel)
            }
          }
        } finally { $graphics.Dispose() }
        $cover.Save("$output/catalog-$format.png",[Drawing.Imaging.ImageFormat]::Png)
      } finally { $cover.Dispose() }
    } finally { $sheet.Dispose() }
    return
  }
  throw "Missing cover for $catalogName"
}
Export-ProjectCover "furniture" "videos" (,(60,26,460,131,164))
Export-ProjectCover "clothing" "shorts" @((32,19,411,73,93),(29,93,180,70,165))

Export-WindowSprites "catalogs/clothing/clothingcatalog" @(
  "page_left","page_right","close_right","close_right-hover","close_right-active","page_left-hover","page_right-hover",
  "page/page0004","page/page0005"
)

Export-WindowSprites "windows/prompt/prompt" @("window","window-button","window-button-hover","window-button-active")
Export-WindowSprites "game/main/main" @("tab-2","waddle","buddy/icon-player","buddy/item","buddy/item-hover")
Export-WindowSprites "game/main/main" @(
  "inventory/bg","inventory/scroll","inventory/sort-button","inventory/sort-button-hover",
  "large-box","large-box-empty","blue-x","grey-arrow","tab","tab-arrow","card-coin",
  "badge/member","badge/ribbon","badge/star","stamps-icon","epf-button","mail-icon"
) "profile-"
Export-WindowSprites "game/mailbook/mailbook" @(
  "bg","send","close","close-hover","close-active","page_right","page_left","page_right-hover","page_left-hover"
) "mailbook-"
Export-WindowSprites "game/mail/mail" @("bg","note","new/new0001") "mail-"

# Preserve each trimmed frame's position relative to the common pen pivot.
function Export-MailPen {
  $dir = Resolve-Path "assets-master-media/media/interface/game/mail"
  $pages = (Get-Content "$dir/mail.json" -Raw | ConvertFrom-Json).textures
  # The union of new0001..8 is (181,324) to (667,997), plus a 2px gutter.
  $strip = [Drawing.Bitmap]::new((490 * 8),677)
  $graphics = [Drawing.Graphics]::FromImage($strip)
  try {
    $graphics.CompositingMode = [Drawing.Drawing2D.CompositingMode]::SourceCopy
    $count = 0
    foreach ($page in $pages) {
      $frames = $page.frames | Where-Object { $_.filename -match '^new/new000[1-8]$' }
      if (!$frames) { continue }
      $atlas = [Drawing.Bitmap]::new("$dir/$($page.image)")
      try {
        foreach ($frame in $frames) {
          if ($frame.rotated) { throw $frame.filename }
          $index = [int]$frame.filename.Substring(7) - 1
          $pos = $frame.spriteSourceSize
          $r = $frame.frame
          $target = [Drawing.Rectangle]::new(($index * 490 + $pos.x - 179),($pos.y - 322),$r.w,$r.h)
          $graphics.DrawImage($atlas,$target,$r.x,$r.y,$r.w,$r.h,[Drawing.GraphicsUnit]::Pixel)
          $count++
        }
      } finally { $atlas.Dispose() }
    }
    if ($count -ne 8) { throw "Incomplete mail pen animation" }
    $strip.Save("$output/mail-pen.png",[Drawing.Imaging.ImageFormat]::Png)
  } finally { $graphics.Dispose(); $strip.Dispose() }
}
Export-MailPen

Copy-Item "assets-master-media/media/clothing/icon/240/3158.png" (Join-Path $output.FullName "camera-3158.png")

# Keep the page's own curve on both edges of the title band.
$catalog = "assets-master-media/media/interface/catalogs/clothing"
$pages = (Get-Content "$catalog/clothingcatalog.json" -Raw | ConvertFrom-Json).textures
function Get-CatalogStrip($frame,$y,$height) {
  $page = $pages | Where-Object { $_.frames.filename -contains $frame }
  $rect = ($page.frames | Where-Object filename -eq $frame).frame
  if (!$rect -or $height+$y -gt $rect.h) { throw "Invalid catalog crop $frame" }
  $image = [Drawing.Bitmap]::new((Resolve-Path "$catalog/$($page.image)").Path)
  try { return $image.Clone([Drawing.Rectangle]::new($rect.x,($rect.y+$y),$rect.w,$height),$image.PixelFormat) }
  finally { $image.Dispose() }
}
$paper = Get-CatalogStrip "page/page0005" 742 71
try { $paper.Save("$output/catalog-paper.png",[Drawing.Imaging.ImageFormat]::Png) }
finally { $paper.Dispose() }

$top = Get-CatalogStrip "page/page0009" 0 54
$band = [Drawing.Bitmap]::new($top.Width,130)
$band.SetResolution($top.HorizontalResolution,$top.VerticalResolution)
$brush = [Drawing.Graphics]::FromImage($band)
try {
  # Only the central binding needs more than 30 rows of source artwork.
  foreach ($segment in @(@(0,560,30),@(560,47,39),@(607,572,30))) {
    $x,$w,$h = $segment
    $strip = $top.Clone([Drawing.Rectangle]::new($x,0,$w,$h),$top.PixelFormat)
    $row = $strip.Clone([Drawing.Rectangle]::new(0,($h-1),$w,1),$top.PixelFormat)
    try {
      $brush.DrawImage($strip,[Drawing.Rectangle]::new($x,0,$w,$h),0,0,$w,$h,[Drawing.GraphicsUnit]::Pixel)
      for ($y=$h; $y -lt $band.Height; $y++) { $brush.DrawImage($row,[Drawing.Rectangle]::new($x,$y,$w,1),0,0,$w,1,[Drawing.GraphicsUnit]::Pixel) }
    } finally { $strip.Dispose(); $row.Dispose() }
  }
  $brush.Flush()
  # Copy the original ink 94 pixels lower. Clip below the line instead
  # of stretching the background into a rectangle across the spine.
  for ($x=0; $x -lt $band.Width; $x++) {
    $edge=0
    if ($x -ge 16 -and $x -le 1152) {
      while ($edge -lt 30 -and $top.GetPixel($x,$edge).A -eq 0) { $edge++ }
      # Blend the partially covered edge over the blue, then use its
      # complementary coverage against the paper at the other side.
      $ink = $top.GetPixel($x,$edge)
      $base = $band.GetPixel($x,(94+$edge))
      $weight = 1 - $ink.A/255
      $band.SetPixel($x,(94+$edge),[Drawing.Color]::FromArgb(
        [int]($base.R*$weight),[int]($base.G*$weight),[int]($base.B*$weight)))
      $band.SetPixel($x,(95+$edge),$top.GetPixel($x,($edge+1)))
      $band.SetPixel($x,(96+$edge),$top.GetPixel($x,($edge+1)))
      $band.SetPixel($x,(97+$edge),[Drawing.Color]::FromArgb((255-$ink.A),$ink))
    }
    for ($y=98+$edge; $y -lt $band.Height; $y++) {
      $band.SetPixel($x,$y,[Drawing.Color]::Transparent)
    }
  }
  $band.Save("$output/catalog-header.png",[Drawing.Imaging.ImageFormat]::Png)
} finally { $brush.Dispose(); $top.Dispose(); $band.Dispose() }

# Keep the illustrated portrait from postcard 14 in the mail carrier's aspect ratio.
$postcard = [Drawing.Bitmap]::new((Resolve-Path "assets-master-media/media/postcards/sprites/14.png").Path)
try {
  $portrait = $postcard.Clone([Drawing.Rectangle]::new(53,43,549,616),[Drawing.Imaging.PixelFormat]::Format32bppArgb)
  try { $portrait.Save((Join-Path $output.FullName "postcard-14.png"),[Drawing.Imaging.ImageFormat]::Png) }
  finally { $portrait.Dispose() }
} finally { $postcard.Dispose() }
