# Rebuild only the interface sprites used by the portfolio.
$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing
Set-Location (Split-Path $PSScriptRoot -Parent)
$source = Resolve-Path "assets-master-media/media/interface/game/main"
$output = New-Item -ItemType Directory -Force public/media/ui
$atlas = Get-Content "$source/main.json" -Raw | ConvertFrom-Json
$names = "paperdoll/body paperdoll/paperdoll card-bg-player card-photo grey-button grey-x dock chat-box blue-button blue-button-hover blue-button-active action-icon snowball-icon emote-icon chat-icon badge-member igloo-icon map-button map-button-hover mail-button mail-button-hover news-button news-button-hover actions sit dance wave emotes balloon balloon-emote crosshair small-box-hover large-box-hover".Split(" ")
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

foreach ($id in 101,438,481,5209) {
  Copy-Item "assets-master-media/media/clothing/paper/$id.png" (Join-Path $output.FullName "paper-$id.png")
}

# Artwork for portfolio windows.
function Export-WindowSprites($path, $names) {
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
        try { $crop.Save((Join-Path $output.FullName ("folio-"+$entry.filename+".png")),[Drawing.Imaging.ImageFormat]::Png) }
        finally { $crop.Dispose() }
      }
    } finally { $image.Dispose() }
  }
}
Export-WindowSprites "game/mailbook/mailbook" @("penguin")
Export-WindowSprites "catalogs/clothing/clothingcatalog" @("page_left","page_right")

