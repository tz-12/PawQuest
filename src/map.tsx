import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { valid, name, day, type RecordItem, type Point } from "./core";
type Props = {
  rows?: RecordItem[];
  point?: Point;
  change?: (lat: number, lng: number) => void;
  edit?: (r: RecordItem) => void;
};
export function Atlas({ rows, point, change, edit }: Props) {
  const ref = useRef<HTMLDivElement>(null),
    map = useRef<L.Map | null>(null),
    cb = useRef(change);
  cb.current = change;
  const [error, setError] = useState(false);
  useEffect(() => {
    const m = (map.current = L.map(ref.current!, {
      scrollWheelZoom: false,
      maxZoom: 19,
      minZoom: 2,
    }).setView([23.7, 121], 7));
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    })
      .on("tileerror", () => setError(true))
      .addTo(m);
    m.on("click", (e) => {
      const p = e.latlng.wrap();
      cb.current?.(p.lat, p.lng);
    });
    const obs = new ResizeObserver(() => m.invalidateSize());
    obs.observe(ref.current!);
    return () => {
      obs.disconnect();
      m.remove();
    };
  }, []);
  useEffect(() => {
    const m = map.current!,
      layer = L.layerGroup().addTo(m);
    const groups = new Map<string, RecordItem[]>();
    for (const r of rows || []) {
      if (!r.point) continue;
      const key = [r.point.lat, r.point.lng].join(",");
      groups.set(key, [...(groups.get(key) || []), r]);
    }
    const bounds = L.latLngBounds([]);
    function pin(p: Point, items: RecordItem[]) {
      const xy = L.latLng(p.lat, p.lng);
      bounds.extend(xy);
      const marker = L.marker(xy, {
        draggable: !!change,
        icon: L.divIcon({
          className: "pin",
          html: String(items.length || "＋"),
          iconSize: [34, 34],
        }),
      }).addTo(layer);
      if (change) {
        marker.on("dragend", () => {
          const a = marker.getLatLng().wrap();
          cb.current?.(a.lat, a.lng);
        });
      } else {
        const div = document.createElement("div");
        for (const r of items) {
          const b = document.createElement("button"),
            img = new Image();
          img.src = r.image;
          b.textContent = [
            r.boxes.map((i) => name(i.breed)).join("、"),
            (r.captured ? "拍攝 " : "紀錄 ") + day(r),
            r.point!.label,
            r.point!.source === "manual" ? "手動" : "EXIF",
          ]
            .filter(Boolean)
            .join(" · ");
          b.prepend(img);
          b.onclick = () => edit?.(r);
          div.append(b);
        }
        marker.bindPopup(div, { maxHeight: 210, maxWidth: 200 });
      }
    }
    if (point) pin(point, []);
    for (const items of groups.values()) pin(items[0].point!, items);
    if (bounds.isValid())
      m.fitBounds(bounds, { padding: [30, 30], maxZoom: 14 });
    return () => {
      layer.remove();
    };
  }, [rows, point?.lat, point?.lng]);
  return (
    <>
      <div className="map" ref={ref} />
      <small>
        {error
          ? "底圖暫時無法載入，可用經緯度與清單。"
          : "OpenStreetMap 圖磚請求可能透露查看區域。"}
      </small>
    </>
  );
}
export function Coordinates({
  initial,
  update,
}: {
  initial?: Point;
  update: (p?: Point) => void;
}) {
  const [lat, A] = useState(String(initial?.lat ?? "")),
    [lng, B] = useState(String(initial?.lng ?? "")),
    [label, C] = useState(initial?.label || ""),
    [source, S] = useState<Point["source"]>(initial?.source || "manual");
  const ok = !!lat.trim() && !!lng.trim() && valid(+lat, +lng);
  function change(
    a: string,
    b: string,
    v = label,
    s: Point["source"] = "manual",
  ) {
    A(a);
    B(b);
    C(v);
    S(s);
    update(
      a.trim() && b.trim() && valid(+a, +b)
        ? { lat: +a, lng: +b, label: v, source: s }
        : undefined,
    );
  }
  return (
    <section>
      <div className="line">
        <h3>拍攝位置 · 選填</h3>
        <button type="button" onClick={() => change("", "", "")}>
          移除位置
        </button>
      </div>
      <p>
        {ok
          ? source === "exif"
            ? "已讀取 EXIF，請確認位置或移除"
            : "手動設定位置"
          : "尚未設定拍攝位置"}{" "}
        · 點選地圖或拖曳標記
      </p>
      <Atlas
        point={ok ? { lat: +lat, lng: +lng, label, source } : undefined}
        change={(a, b) => change(a.toFixed(6), b.toFixed(6))}
      />
      <div className="pair">
        {["緯度", "經度"].map((k, i) => (
          <label key={k}>
            {k}
            <input
              type="number"
              step="any"
              required={!!(lat || lng || label)}
              min={i ? -180 : -90}
              max={i ? 180 : 90}
              value={i ? lng : lat}
              onChange={(e) =>
                i ? change(lat, e.target.value) : change(e.target.value, lng)
              }
            />
          </label>
        ))}
      </div>
      <input
        placeholder="自訂地點名稱"
        maxLength={60}
        value={label}
        onChange={(e) => change(lat, lng, e.target.value, source)}
      />
    </section>
  );
}
