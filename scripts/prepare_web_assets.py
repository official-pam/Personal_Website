import json
from pathlib import Path
from PIL import Image

root=Path(__file__).resolve().parents[1]
manifest_path=root/'public/asset-manifest.json'
assets=json.loads(manifest_path.read_text(encoding='utf-8-sig'))
for item in assets:
    path=item['localPath']
    if path.startswith('public/videos/'):
        item['localPath']=path.replace('public/videos/','assets/library/videos/',1)
    elif path.startswith('public/models/'):
        item['localPath']=path.replace('public/models/','assets/library/models/',1)
    elif item['category']=='industrial-photo':
        source=root/path
        target=root/'public/images/industrial'/source.with_suffix('.webp').name
        target.parent.mkdir(parents=True,exist_ok=True)
        with Image.open(source) as img:
            img.thumbnail((1800,1800),Image.Resampling.LANCZOS)
            img.convert('RGB').save(target,'WEBP',quality=82,method=6)
        item['originalPath']=path
        item['webPath']=target.relative_to(root).as_posix()
        item['webBytes']=target.stat().st_size
    elif item['category']=='mechanical-model':
        web_name=Path(item['localPath']).name.replace('_2k.gltf','_1k.gltf').replace('_2k.jpg','_1k.jpg')
        item['webPath']=str(Path('public/models')/Path(item['localPath']).parent.name/web_name).replace('\\','/')
        item['webResolution']='1K GLTF for responsive interactive preview'

manifest_path.write_text(json.dumps(assets,ensure_ascii=False,indent=2),encoding='utf-8')
print('Optimized four photos to WebP; downloaded originals remain in the local library.')
