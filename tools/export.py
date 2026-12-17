import json
from pathlib import Path
from ultralytics import YOLO
model=YOLO("best.pt")
names=[model.names[i] for i in range(len(model.names))]
assert len(names)==102
file=model.export(format="onnx",imgsz=640,opset=17,simplify=False,device="cpu",dynamic=False)
import onnx
graph=onnx.load(file)
for item in list(graph.metadata_props):
    graph.metadata_props.remove(item)
onnx.save(graph,"public/dog.onnx")
Path("src/names.json").write_text(json.dumps(names,indent=2))
