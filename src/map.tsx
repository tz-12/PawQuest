import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import { MapPin, Search } from "lucide-react";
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
      scrollWheelZoom: true,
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
      m.fitBounds(bounds, {
        padding: [30, 30],
        maxZoom: point ? Math.max(15, m.getZoom()) : 14,
      });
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
type Place = {
  lat: number;
  lng: number;
  label: string;
  area: string;
  city?: Point["city"];
};
type Feature = {
  properties?: Record<string, string>;
  geometry?: { coordinates?: number[] };
};
const types: Record<string, string> = {
  station: "車站",
  stop: "停靠站",
  bus_stop: "公車站",
  park: "公園",
  school: "學校",
  university: "大學",
  subway_entrance: "捷運出入口",
  village: "村里",
  city: "城市",
  town: "鄉鎮",
  museum: "博物館",
};
const cache = new Map<string, Place[]>();
const canonical = (s: string) =>
  s.normalize("NFKC").replace(/\s/g, "").replaceAll("台", "臺");
function streetName(s: string) {
  const digits = "零一二三四五六七八九十";
  return canonical(s).replace(
    /([1-9]|10)段/g,
    (_, n) => digits[Number(n)] + "段",
  );
}
function addressParts(input: string) {
  const text = canonical(input).replace(/^(?:\d{3,6})?(?:臺灣)?/, "");
  // Keep lanes and alleys with the road, and drop floor/unit details from the request.
  const parts = text.match(
    /^(?:(.{2}?[縣市]))?(?:([^路街巷弄段]{1,4}?[鄉鎮市區]))?(.+?(?:路|街|大道)(?:[一二三四五六七八九十\d]+段)?(?:[\d一二三四五六七八九十之-]+巷)?(?:\d+弄)?)(?:(\d+(?:[-之]\d+)?)(?:號(?:之(\d+))?)?(?:地下)?(?:\d+樓.*)?)?$/,
  );
  if (!parts) return;
  const [, city = "", district = "", road, no = "", suffix] = parts;
  const number = no.replace("之", "-") + (suffix ? "-" + suffix : "");
  const street = streetName(road);
  return {
    city,
    district,
    street,
    number,
    q: [city, district, street, number].filter(Boolean).join(" "),
  };
}
async function findPlaces(query: string, signal: AbortSignal) {
  const address = addressParts(query);
  const q = address?.q ?? query;
  const saved = cache.get(q);
  if (saved) return saved;
  const url = new URL("https://photon.komoot.io/api/");
  // Fixed Taiwan bias. Never transmit the photograph's actual coordinates.
  url.search = new URLSearchParams({
    q,
    limit: "10",
    lat: "23.7",
    lon: "121",
    zoom: "7",
  }).toString();
  const response = await fetch(url, {
    signal,
    credentials: "omit",
    cache: "no-store",
    headers: { "Accept-Language": "zh-TW" },
  });
  if (!response.ok) throw Error("search failed");
  const { features } = (await response.json()) as { features: Feature[] };
  const unique = new Map<string, Place>();
  for (const f of features) {
    const p = f.properties;
    const [lng, lat] = f.geometry?.coordinates ?? [];
    if (!p || !valid(lat, lng)) continue;
    const street = p.street || (p.osm_key === "highway" ? p.name : "");
    const number = String(p.housenumber ?? "")
      .normalize("NFKC")
      .replace(/號?之/g, "-")
      .replace(/號$/, "");
    const region = [
      ...new Set([p.state, p.city, p.district].filter(Boolean)),
    ].join("");
    const fullAddress = region + (street || "") + (number ? number + "號" : "");
    if (address) {
      if (!street || streetName(street) !== address.street) continue;
      if (address.number && address.number !== number) continue;
      if (
        !canonical(region).includes(address.city) ||
        !canonical(region).includes(address.district)
      )
        continue;
    }
    const label = address
      ? fullAddress
      : p.name || (street && fullAddress) || p.city;
    if (typeof label !== "string" || !label.trim()) continue;
    const area = [
      ...new Set(
        [
          p.country,
          p.state,
          p.city,
          p.district,
          p.locality,
          street ? street + (number ? number + "號" : "") : "",
        ].filter((v) => v && v !== label),
      ),
    ].join(" · ");
    const info = address
      ? [p.name !== street ? p.name : "", p.locality]
          .filter(Boolean)
          .join(" · ")
      : [types[p.osm_value], area].filter(Boolean).join(" ｜ ");
    const key = [label, lat.toFixed(4), lng.toFixed(4)].join("/");
    const countryCode = p.countrycode?.toUpperCase();
    const cityName =
      p.city || (["city", "town"].includes(p.osm_value) ? p.name : "");
    const city =
      countryCode &&
      /^[A-Z]{2}$/.test(countryCode) &&
      countryCode !== "TW" &&
      cityName
        ? { countryCode, name: cityName }
        : undefined;
    if (!unique.has(key))
      unique.set(key, {
        label: label.slice(0, 100),
        lat,
        lng,
        area: info,
        city,
      });
  }
  const list = [...unique.values()].slice(0, 6);
  if (cache.size >= 30) cache.delete(cache.keys().next().value!);
  cache.set(q, list);
  return list;
}
export function Coordinates({
  initial,
  placeName,
  update,
}: {
  initial?: Point;
  placeName?: string;
  update: (p?: Point, placeName?: string) => void;
}) {
  const [lat, A] = useState(String(initial?.lat ?? "")),
    [lng, B] = useState(String(initial?.lng ?? "")),
    [label, C] = useState(initial?.label || placeName || ""),
    [source, S] = useState<Point["source"]>(initial?.source || "manual");
  const ok = !!lat.trim() && !!lng.trim() && valid(+lat, +lng);
  const [results, setResults] = useState<Place[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);
  function clearSearch() {
    request.current?.abort();
    request.current = null;
    setResults([]);
    setMessage("");
    setLoading(false);
  }
  async function search() {
    const query = label.trim();
    if (!query || loading) return;
    clearSearch();
    const controller = new AbortController();
    request.current = controller;
    const timer = setTimeout(() => controller.abort(), 10000);
    setLoading(true);
    try {
      const list = await findPlaces(query, controller.signal);
      if (request.current !== controller) return;
      setResults(list);
      setMessage(
        list.length
          ? "請選擇拍攝地點"
          : addressParts(query)
            ? "找不到相符地址，請確認路段及門牌，或在地圖上點選。"
            : "找不到相符地點，請加上縣市或在地圖上點選。",
      );
    } catch {
      if (request.current === controller)
        setMessage("搜尋暫時無法使用，請稍後重試或在地圖上點選。");
    } finally {
      clearTimeout(timer);
      if (request.current === controller) setLoading(false);
    }
  }
  function change(
    a: string,
    b: string,
    v = label,
    s: Point["source"] = "manual",
    city?: Point["city"],
  ) {
    clearSearch();
    A(a);
    B(b);
    C(v);
    S(s);
    if (a.trim() && b.trim() && valid(+a, +b))
      update({ lat: +a, lng: +b, label: v.trim(), source: s, city });
    else update(undefined, v.trim() || undefined);
  }
  return (
    <section>
      <div className="line">
        <h3>拍攝位置 · 選填</h3>
        <button type="button" onClick={() => change("", "", "")}>
          移除位置
        </button>
      </div>
      <label htmlFor="place">拍攝地名或地址</label>
      <div className="place-entry">
        <input
          id="place"
          type="search"
          maxLength={100}
          autoComplete="off"
          placeholder="地名或完整地址"
          value={label}
          onChange={(e) =>
            change(lat, lng, e.target.value, source, initial?.city)
          }
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.nativeEvent.isComposing) {
              e.preventDefault();
              void search();
            }
          }}
        />
        <button
          type="button"
          className="cta"
          disabled={!label.trim() || loading}
          onClick={search}
        >
          <Search aria-hidden="true" />
          {loading ? "搜尋中" : "搜尋"}
        </button>
      </div>
      <small>
        例如「大安森林公園」或「台北市信義區市府路1號」。按搜尋或 Enter
        才會將查詢送至 Photon，請勿輸入私人住址。
      </small>
      <div aria-live="polite" className="place-results">
        {message && (
          <div className="line">
            <b>{message}</b>
            <button type="button" onClick={clearSearch}>
              收起
            </button>
          </div>
        )}
        {results.map((r) => (
          <button
            type="button"
            key={[r.lat, r.lng, r.label].join(":")}
            onClick={() =>
              change(String(r.lat), String(r.lng), r.label, "manual", r.city)
            }
          >
            <MapPin aria-hidden="true" />
            <span>
              {r.label}
              <small>{r.area}</small>
            </span>
          </button>
        ))}
      </div>
      <p className="place-note">
        {ok
          ? source === "exif"
            ? "已讀取 EXIF，請確認位置或移除"
            : "手動設定位置"
          : label.trim()
            ? "只記地名，尚未在地圖定位"
            : "尚未設定拍攝位置"}{" "}
        {ok
          ? "· 修改名稱不會移動標記，請選取搜尋結果或拖曳標記。"
          : "· 可選取搜尋結果或點選地圖。"}
      </p>
      <Atlas
        point={ok ? { lat: +lat, lng: +lng, label, source } : undefined}
        change={(a, b) => change(a.toFixed(6), b.toFixed(6))}
      />
      {ok && label.trim() && (
        <button type="button" onClick={() => change("", "", label)}>
          移除座標，保留地名
        </button>
      )}
      <details>
        <summary>進階設定 · 經緯度</summary>
        <div className="pair">
          {["緯度", "經度"].map((k, i) => (
            <label key={k}>
              {k}
              <input
                type="number"
                step="any"
                required={!!(lat || lng)}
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
      </details>
    </section>
  );
}
