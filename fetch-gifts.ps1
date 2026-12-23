$ua = 'EdappadiWebsiteBuilder/1.0 (contact: kavinku1122@gmail.com)'
$dir = "c:\Users\Asus\OneDrive\Documents\Edappadi gifts and gadget\idappadi_gifts\src\assets"
$products = [ordered]@{
  'gift-photoframe'   = 'wooden photo frame desk'
  'gift-cushion'      = 'decorative cushion pillow'
  'gift-mug'          = 'coffee mug white'
  'gift-teddy'        = 'teddy bear'
  'gift-hamper'       = 'gift basket'
  'gift-led'          = 'LED string lights'
  'gift-chocolate'    = 'chocolate box assortment'
  'gift-returngifts'  = 'gift boxes wrapped'
}
foreach ($k in $products.Keys) {
  Start-Sleep -Milliseconds 800
  $q = [uri]::EscapeDataString($products[$k])
  try {
    $r = Invoke-RestMethod -Uri "https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=$q&gsrnamespace=6&gsrlimit=5&prop=imageinfo&iiprop=url|mime&iiurlwidth=900&format=json" -UserAgent $ua -UseBasicParsing
    $pages = $r.query.pages.PSObject.Properties.Value | Sort-Object index
    $done = $false
    foreach ($p in $pages) {
      $info = $p.imageinfo[0]
      if ($info.mime -ne 'image/jpeg' -and $info.mime -ne 'image/png') { continue }
      $ext = if ($info.mime -eq 'image/png') { 'png' } else { 'jpg' }
      $out = Join-Path $dir ($k + '.' + $ext)
      Start-Sleep -Milliseconds 500
      try {
        Invoke-WebRequest -Uri $info.thumburl -OutFile $out -UserAgent $ua -UseBasicParsing -TimeoutSec 45
        if ((Get-Item $out).Length -gt 15000) {
          Write-Output ("OK " + $k + " <- " + $p.title + " (" + (Get-Item $out).Length + "b)")
          $done = $true
          break
        }
      } catch { Write-Output ("DL-fail " + $k + " " + $p.title) }
    }
    if (-not $done) { Write-Output ("NOIMG " + $k) }
  } catch { Write-Output ("SEARCH-fail " + $k + ": " + $_.Exception.Message) }
}
