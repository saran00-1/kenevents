$ua = 'EdappadiWebsiteBuilder/1.0 (contact: kavinku1122@gmail.com)'
$dir = "c:\Users\Asus\OneDrive\Documents\Edappadi gifts and gadget\idappadi_gifts\src\assets"
$q = [uri]::EscapeDataString('gift box')
$r = Invoke-RestMethod -Uri "https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=$q&gsrnamespace=6&gsrlimit=8&prop=imageinfo&iiprop=url|mime&iiurlwidth=900&format=json" -UserAgent $ua -UseBasicParsing
$r.query.pages.PSObject.Properties.Value | Sort-Object index | ForEach-Object {
  $info = $_.imageinfo[0]
  if ($info.mime -eq 'image/jpeg') { Write-Output ($_.title + ' | ' + $info.thumburl) }
}
