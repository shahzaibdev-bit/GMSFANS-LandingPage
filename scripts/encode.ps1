param([string]$Encoder="ffmpeg", [int]$Frames=192)
$ErrorActionPreference='Stop'
$path=".impeccable/review/supreme"
if($Frames -gt 192 -or $Frames -lt 1){throw "Expected a frame count in 1–192"}
foreach($i in 0..($Frames-1)){
  $frame=Join-Path $path ($i.ToString('D4')+'.png')
  if(!(Test-Path -LiteralPath $frame)){throw "Missing frame $frame"}
}
$output=if($Frames -eq 192){'public/supreme-1020.mp4'}else{'.impeccable/review/preview.mp4'}
# Specify BT.709 through the whole pipeline so the studio red matches CSS.
& $Encoder -v error -y -f lavfi -i "color=c=0xCB162B:s=1200x1100:r=24,format=rgb24" -framerate 24 -i ".impeccable/review/supreme/%04d.png" -filter_complex "overlay=shortest=1:format=rgb,scale=out_color_matrix=bt709,format=yuv420p" -colorspace bt709 -color_trc iec61966-2-1 -color_primaries bt709 -c:v libx264 -preset medium -crf 16 -movflags +faststart -an -frames:v $Frames $output
if($LASTEXITCODE -ne 0){throw "FFmpeg encoding failed"}
Get-Item -LiteralPath $output
