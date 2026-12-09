Add-Type -AssemblyName System.Drawing
$srcPath = 'C:\Users\infoo\Projects\outletlite-sicherheitsakademie\assets\icon.png'
$src = [System.Drawing.Image]::FromFile($srcPath)
$sizes = 512,192,180,167,152,120
foreach($size in $sizes){
  $bmp = New-Object System.Drawing.Bitmap($size,$size)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  $g.Clear([System.Drawing.Color]::FromArgb(255,14,13,18))
  $g.DrawImage($src,0,0,$size,$size)
  $out = "C:\Users\infoo\Projects\outletlite-sicherheitsakademie\public\icons\icon-$size.png"
  $bmp.Save($out, [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose()
  Write-Output "ok-$size"
}
$src.Dispose()
