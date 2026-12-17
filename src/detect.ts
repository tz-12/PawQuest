import exifr from "exifr";
import names from "./names.json";
import {
  valid,
  empty,
  type RecordItem,
  type Box,
  type Point,
  dogs,
} from "./core";
import wasm from "onnxruntime-web/ort-wasm-simd-threaded.wasm?url";
import * as ort from "onnxruntime-web/wasm";
ort.env.wasm.numThreads = 1;
ort.env.wasm.wasmPaths = { wasm: new URL(wasm, location.href).href };
let model: Promise<ort.InferenceSession> | undefined;
const size = 640;

const area = ([l, t, r, b]: number[]) =>
  Math.max(0, r - l) * Math.max(0, b - t);
function overlap(a: number[], b: number[]) {
  const intersection = area(
    a.map((v, i) => (i < 2 ? Math.max(v, b[i]) : Math.min(v, b[i]))),
  );
  return intersection / (area(a) + area(b) - intersection);
}
export async function predict(image: HTMLCanvasElement) {
  model ??= ort.InferenceSession.create("./dog.onnx", {
    executionProviders: ["wasm"],
  }).catch((e) => {
    model = undefined;
    throw e;
  });
  const session = await model;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  const scale = size / Math.max(image.width, image.height),
    w = Math.round(image.width * scale),
    h = Math.round(image.height * scale);
  const x = Math.floor((size - w) / 2),
    y = Math.floor((size - h) / 2);
  ctx.fillStyle = "#727272";
  ctx.fillRect(0, 0, size, size);
  ctx.drawImage(image, x, y, w, h);
  const pixels = ctx.getImageData(0, 0, size, size).data;
  const n = size * size,
    input = new Float32Array(n * 3);
  for (let i = 0; i < n; i++)
    for (let j = 0; j < 3; j++) input[j * n + i] = pixels[i * 4 + j] / 255;
  const output = (
    await session.run({
      [session.inputNames[0]]: new ort.Tensor("float32", input, [
        1,
        3,
        size,
        size,
      ]),
    })
  )[session.outputNames[0]];
  const count = output.dims[2],
    data = output.data as Float32Array;
  if (output.dims[1] !== names.length + 4) throw Error("模型版本不符");
  const candidates: Box[] = [],
    result: Box[] = [];
  for (let i = 0; i < count; i++) {
    let score = 0,
      raw = "";
    for (let j = 0; j < names.length; j++) {
      const s = data[(4 + j) * count + i];
      if (s > score) {
        score = s;
        raw = names[j];
      }
    }
    if (score < 0.25) continue;
    const cx = data[i] - x,
      cy = data[count + i] - y,
      rx = data[2 * count + i] / 2,
      ry = data[3 * count + i] / 2;
    const rect = [
      (cx - rx) / w,
      (cy - ry) / h,
      (cx + rx) / w,
      (cy + ry) / h,
    ].map((v) => Math.min(1, Math.max(0, v)));
    if (area(rect) > 0)
      candidates.push({
        raw,
        score,
        rect,
        breed: dogs.includes(raw) ? raw : "",
      });
  }
  for (const box of candidates.sort((a, b) => b.score - a.score)) {
    if (!result.some((b) => overlap(b.rect, box.rect) > 0.45)) result.push(box);
    if (result.length === 50) break;
  }
  return result.length ? result : [empty()];
}
export async function prepare(
  file: File,
): Promise<[RecordItem, HTMLCanvasElement]> {
  if (!file.size || file.size > 12 * 1024 * 1024)
    throw Error("請選擇非空白、12 MB 以內的照片");
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const header = String.fromCharCode(...bytes);
  if (!(
    /^[\xff][\xd8][\xff]/.test(header) ||
    header.startsWith("\x89PNG\r\n\x1a\n") ||
    /^RIFF[\s\S]{4}WEBP/.test(header)
  ))
    throw Error("僅支援 JPG、PNG、WebP 照片");
  let point: Point | undefined,
    captured = "";
  try {
    const meta = await exifr.parse(file, { gps: true, reviveValues: false });
    if (
      meta &&
      ["N", "S"].includes(meta.GPSLatitudeRef) &&
      ["E", "W"].includes(meta.GPSLongitudeRef) &&
      valid(meta.latitude, meta.longitude) &&
      [meta.GPSLatitude, meta.GPSLongitude].every(
        (a) =>
          a?.length === 3 &&
          Array.from(a as number[]).every((v, i) => v >= 0 && (!i || v < 60)),
      )
    )
      point = {
        lat: meta.latitude,
        lng: meta.longitude,
        source: "exif",
        label: "",
      };
    const date = String(meta?.DateTimeOriginal)
      .slice(0, 10)
      .replaceAll(":", "-");
    if (
      /^\d{4}-\d\d-\d\d$/.test(date) &&
      new Date(date).toISOString().startsWith(date)
    )
      captured = date;
  } catch {}
  const url = URL.createObjectURL(file),
    img = new Image();
  img.src = url;
  try {
    await img.decode().catch(() => {
      throw Error("照片無法解碼，請更換圖片");
    });
    const w = img.naturalWidth,
      h = img.naturalHeight;
    if (
      w * h > 50000000 ||
      Math.max(w, h) > 16000 ||
      Math.max(w, h) / Math.min(w, h) > 40
    )
      throw Error("照片尺寸過大或比例不適合，請縮小或裁切");
    const canvas = document.createElement("canvas"),
      ratio = Math.min(1, 1800 / Math.max(w, h));
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    const context = canvas.getContext("2d")!;
    context.fillStyle = "#fff";
    context.fillRect(0, 0, w, h);
    context.drawImage(img, 0, 0, canvas.width, canvas.height);
    const created = new Date(
      Date.now() - new Date().getTimezoneOffset() * 60000,
    )
      .toISOString()
      .slice(0, 19);
    return [
      {
        id: crypto.randomUUID(),
        image: canvas.toDataURL("image/jpeg", 0.88),
        created,
        captured,
        point,
        note: "",
        boxes: [empty()],
      },
      canvas,
    ];
  } finally {
    URL.revokeObjectURL(url);
  }
}
