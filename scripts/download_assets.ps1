$ErrorActionPreference = 'Stop'
$root = (Resolve-Path '.').Path
$assets = @(
  @{category='laboratory-video';name='lab-scientists';url='https://videos.pexels.com/video-files/8534743/8534743-uhd_3840_2160_30fps.mp4';page='https://www.pexels.com/video/scientists-working-in-the-laboratory-8534743/';license='Pexels License';author='Artem Podrez'},
  @{category='laboratory-video';name='lab-researchers';url='https://videos.pexels.com/video-files/9573569/9573569-uhd_4096_2160_25fps.mp4';page='https://www.pexels.com/video/chemists-working-inside-a-laboratory-9573569/';license='Pexels License';author='Tima Miroshnichenko'},
  @{category='laboratory-video';name='lab-robotic-arm';url='https://videos.pexels.com/video-files/8328048/8328048-uhd_3840_2160_25fps.mp4';page='https://www.pexels.com/video/a-man-and-a-woman-looking-at-a-robotic-arm-8328048/';license='Pexels License';author='Pavel Danilyuk'},
  @{category='engineering-video';name='industrial-robot';url='https://videos.pexels.com/video-files/32386532/13814831_3840_2160_100fps.mp4';page='https://www.pexels.com/video/industrial-robot-arm-in-high-tech-factory-32386532/';license='Pexels License';author='Usman AbdulrasheedGambo'},
  @{category='engineering-video';name='engineers-on-robot';url='https://videos.pexels.com/video-files/9244545/9244545-hd_1920_1080_25fps.mp4';page='https://www.pexels.com/video/engineers-working-on-a-robot-9244545/';license='Pexels License';author='Mikhail Nilov'},
  @{category='programming-video';name='programmer-dark';url='https://videos.pexels.com/video-files/13522186/13522186-uhd_3840_2160_25fps.mp4';page='https://www.pexels.com/video/a-programmer-working-on-a-laptop-computer-13522186/';license='Pexels License';author='Raddy'},
  @{category='programming-video';name='programming-closeup';url='https://videos.pexels.com/video-files/6330779/6330779-hd_1920_1080_30fps.mp4';page='https://www.pexels.com/video/close-up-view-of-a-man-doing-computer-programming-6330779/';license='Pexels License';author='Matias Mango'},
  @{category='cinematic-background';name='abstract-technology';url='https://cdn.pixabay.com/video/2022/12/28/144588-785095793_large.mp4';page='https://pixabay.com/videos/abstract-technology-background-144588/';license='Pixabay Content License';author='skarletmotion'},
  @{category='cinematic-background';name='industrial-gears';url='https://cdn.pixabay.com/video/2021/10/26/93423-639359144_large.mp4';page='https://pixabay.com/videos/industrial-design-background-93423/';license='Pixabay Content License';author='Robotic_Man'},
  @{category='cinematic-background';name='technology-computer';url='https://cdn.pixabay.com/video/2025/04/03/269617_large.mp4';page='https://pixabay.com/videos/background-technology-computer-269617/';license='Pixabay Content License';author='u_s9rtoscwdr'},
  @{category='industrial-photo';name='robot-laboratory';url='https://images.pexels.com/photos/29320998/pexels-photo-29320998.jpeg?cs=srgb&dl=pexels-diego-martinez-1522505274-29320998.jpg&fm=jpg';page='https://www.pexels.com/photo/advanced-robotic-arm-in-mexico-city-laboratory-29320998/';license='Pexels License';author='Diego Martinez'},
  @{category='industrial-photo';name='cnc-engineer';url='https://images.pexels.com/photos/32845661/pexels-photo-32845661.jpeg?cs=srgb&dl=pexels-sergey-sergeev-2153675005-32845661.jpg&fm=jpg';page='https://www.pexels.com/photo/industrial-engineer-operating-cnc-machine-in-factory-32845661/';license='Pexels License';author='Sergey Sergeev'},
  @{category='industrial-photo';name='factory-machine';url='https://images.pexels.com/photos/5953729/pexels-photo-5953729.jpeg?cs=srgb&dl=pexels-shvetsa-5953729.jpg&fm=jpg';page='https://www.pexels.com/photo/an-industrial-machine-in-a-factory-5953729/';license='Pexels License';author='Shvetsa'},
  @{category='industrial-photo';name='assembly-line';url='https://images.pexels.com/photos/34221993/pexels-photo-34221993.jpeg?cs=srgb&dl=pexels-freek-wolsink-508219-34221993.jpg&fm=jpg';page='https://www.pexels.com/photo/industrial-manufacturing-assembly-line-equipment-34221993/';license='Pexels License';author='Freek Wolsink'}
)
$manifest = [System.Collections.Generic.List[object]]::new()
foreach($asset in $assets){
  $subfolder = switch ($asset.category) {'laboratory-video' {'videos/laboratory'} 'engineering-video' {'videos/engineering'} 'programming-video' {'videos/programming'} 'cinematic-background' {'videos/backgrounds'} 'industrial-photo' {'images/industrial'}}
  $folder = Join-Path (Join-Path $root 'public') $subfolder
  New-Item -ItemType Directory -Force -Path $folder | Out-Null
  $extension = if($asset.category -eq 'industrial-photo'){'.jpg'}else{'.mp4'}
  $path = Join-Path $folder ($asset.name+$extension)
  Invoke-WebRequest -Uri $asset.url -OutFile $path -Headers @{'User-Agent'='Mozilla/5.0'}
  $asset | Add-Member -NotePropertyName localPath -NotePropertyValue ($path.Substring($root.Length+1).Replace('\','/'))
  $asset | Add-Member -NotePropertyName bytes -NotePropertyValue (Get-Item -LiteralPath $path).Length
  $manifest.Add($asset)
  Write-Output ("DOWNLOADED {0} {1} bytes" -f $asset.name,$asset.bytes)
}

foreach($model in @(@{id='portable_generator';folder='portable-generator'},@{id='drill_press_01';folder='drill-press'})){
  $base=Join-Path (Join-Path $root 'public/models') $model.folder
  New-Item -ItemType Directory -Force -Path $base | Out-Null
  $metadata=Invoke-RestMethod -Uri ('https://api.polyhaven.com/files/'+$model.id)
  $gltf=$metadata.gltf.'2k'.gltf
  $files=@(@{relative=($model.id+'_2k.gltf');url=$gltf.url})
  foreach($included in $gltf.include.PSObject.Properties){$files+=@{relative=$included.Name;url=$included.Value.url}}
  foreach($file in $files){
    $target=Join-Path $base $file.relative
    New-Item -ItemType Directory -Force -Path (Split-Path $target) | Out-Null
    Invoke-WebRequest -Uri $file.url -OutFile $target -Headers @{'User-Agent'='Mozilla/5.0'}
    $manifest.Add([pscustomobject]@{category='mechanical-model';name=$model.id;url=$file.url;page=('https://polyhaven.com/a/'+$model.id);license='CC0';author='Poly Haven contributor';localPath=$target.Substring($root.Length+1).Replace('\','/');bytes=(Get-Item -LiteralPath $target).Length})
  }
  Write-Output ('DOWNLOADED CC0 MODEL '+$model.id)
}
$manifest | ConvertTo-Json -Depth 8 | Set-Content -LiteralPath (Join-Path $root 'public/asset-manifest.json') -Encoding utf8
