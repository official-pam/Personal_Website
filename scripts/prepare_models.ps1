$ErrorActionPreference='Stop'
$root=(Resolve-Path '.').Path
foreach($model in @(@{id='portable_generator';folder='portable-generator'},@{id='drill_press_01';folder='drill-press'})){
  $base=Join-Path (Join-Path $root 'public/models') $model.folder
  New-Item -ItemType Directory -Force -Path $base | Out-Null
  $metadata=Invoke-RestMethod -Uri ('https://api.polyhaven.com/files/'+$model.id)
  $gltf=$metadata.gltf.'1k'.gltf
  $files=@(@{relative=($model.id+'_1k.gltf');url=$gltf.url})
  foreach($included in $gltf.include.PSObject.Properties){$files+=@{relative=$included.Name;url=$included.Value.url}}
  foreach($file in $files){
    $target=Join-Path $base $file.relative
    New-Item -ItemType Directory -Force -Path (Split-Path $target) | Out-Null
    Invoke-WebRequest -Uri $file.url -OutFile $target -Headers @{'User-Agent'='Mozilla/5.0'}
    Write-Output ('OPTIMIZED MODEL ASSET '+$model.id+' '+(Get-Item -LiteralPath $target).Length+' bytes')
  }
}
