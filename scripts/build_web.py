#!/usr/bin/env python3
"""Prepare an offline Android bundle with resized copies of selected artwork."""
from pathlib import Path
import shutil
from PIL import Image
root=Path(__file__).resolve().parent.parent
out=root/'www'
if out.exists(): shutil.rmtree(out)
out.mkdir()
for f in ('index.html','style.css','app.js','routes.js','trucks.js','firebase-config.js','drive.js','admin.html','admin.js'):
    text=(root/f).read_text(encoding='utf-8')
    # All bundled artwork uses WebP; the source files remain untouched.
    (out/f).write_text(text.replace('.png','.webp'),encoding='utf-8')
shutil.copytree(root/'vendor',out/'vendor')
images=[root/'home-ui-concept.png',root/'indian-route-map-concept.png',root/'driving-controls-icons-concept.png',root/'truck-designs/01-long-haul.png']
images.extend(sorted((root/'interior-options').glob('*.png')))
images.extend(root/p for p in ('assets/trucks/04-dump-tractor.png','assets/trucks/05-refrigerated-tractor.png'))
images.extend(sorted((root/'assets/trucks').glob('final-*.png')))
for image in images:
    target=(out/image.relative_to(root)).with_suffix('.webp')
    target.parent.mkdir(parents=True,exist_ok=True)
    with Image.open(image) as src:
        src.thumbnail((1600,1200))
        src.save(target,'WEBP',quality=88,method=5)
print(f'Prepared {len(images)} images in {out}')
