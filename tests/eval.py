import sys, json
from pathlib import Path
from ultralytics import YOLO
from PIL import Image
from collections import defaultdict
root=Path(sys.argv[1])
names=json.loads(Path("src/names.json").read_text())
groups=defaultdict(list)
for f in sorted((root/'labels').glob('*.txt')):
    labels=[int(l.split()[0]) for l in f.read_text().splitlines() if l.strip()]
    dogs=[names[i] for i in labels if names[i] not in ('Cat','Persona')]
    key='multi' if len(dogs)>1 else dogs[0] if dogs else 'other'
    if key in ['multi','other','Taiwan_dog','golden_retriever','Pembroke','Siberian_husky','French_bulldog'] and len(groups[key])<5:
        img=next((root/'images').glob(f.stem+'.*'),None)
        if img: groups[key].append((img,dogs))
model=YOLO('best.pt')
for key,records in list(groups.items()):
    for quality in (['original','64px'] if key=='golden_retriever' else ['original']):
        for file,dogs in records:
            im=Image.open(file).convert('RGB')
            if quality=='64px': im.thumbnail((64,64))
            result=model.predict(im,device='cpu',conf=.25,iou=.45,agnostic_nms=True,rect=False,verbose=False)[0]
            print(key,quality,dogs,[(names[int(c)],round(float(s),2)) for c,s in zip(result.boxes.cls,result.boxes.conf) if names[int(c)] not in ('Cat','Persona')])
