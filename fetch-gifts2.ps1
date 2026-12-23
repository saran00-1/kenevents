$ua = 'EdappadiWebsiteBuilder/1.0 (contact: kavinku1122@gmail.com)'
$dir = "c:\Users\Asus\OneDrive\Documents\Edappadi gifts and gadget\idappadi_gifts\src\assets"
$products = [ordered]@{
  'gift-photoframe'   = 'picture frames wall'
  'gift-mug'          = 'ceramic mug handmade'
  'gift-led'          = 'fairy lights decoration'
  'gift-returngifts'  = 'birthday gift wrapped box ribbon'
}
foreach ($k in $products.Keys) {
  Start-Sleep -Milliseconds 800
  $q = [uri]::EscapeDataString($products[$k])
  try {
    $r = Invoke-RestMethod -Uri "https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=$q&gsrnamespace=6&gsrlimit=6&prop=imageinfo&iiprop=url|mime&iiurlwidth=900&format=json" -UserAgent $ua -UseBasicParsing
    $pages = $r.query.pages.PSObject.Properties.Value | Sort-Object index
    foreach ($p in $pages) {
      $info = $p.imageinfo[0]
      if ($info.mime -ne 'image/jpeg') { continue }
      $out = Join-Path $dir ($k + '.jpg')
      Start-Sleep -Milliseconds 500
      try {
        Invoke-WebRequest -Uri $info.thumburl -OutFile $out -UserAgent $ua -UseBasicParsing -TimeoutSec 45
        if ((Get-Item $out).Length -gt 15000) {
          Write-Output ("OK " + $k + " <- " + $p.title + " (" + (Get-Item $out).Length + "b)")
          break
        }
      } catch { }
    }
  } catch { Write-Output ("SEARCH-fail " + $k) }
}
