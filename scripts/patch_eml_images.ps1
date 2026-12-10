$files = @(
  'd:\MyWrongfulConviction.com\wrongfulssriconvictions\src\press_releases\disbar_cherie_somerville.eml',
  'd:\MyWrongfulConviction.com\wrongfulssriconvictions\src\press_releases\disbar_joel_madero.eml'
)
foreach ($path in $files) {
  Write-Output "Processing: $path"
  $s = Get-Content -Raw -Encoding Default $path
  # remove literal backslash-n artifacts
  $s = $s -replace '\\n',''
  # normalize Betty Pham image style
  $s = $s -replace 'max-width: 60%;','width:160px; height:auto; float:left; margin:0 20px 10px 0;'
  # normalize Lindsay Clancy image style (handles common prior pattern)
  $s = $s -replace 'margin-bottom: 10px; width:160px; float:right; margin:0 0 10px 20px;','width:160px; height:auto; float:right; margin:0 0 10px 20px;'
  Set-Content -Path $path -Value $s -Encoding Default
  Write-Output "Patched: $path"
}
Write-Output "Done"
