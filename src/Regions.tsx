import { useEffect, useState } from "react";
import type { Point, RecordItem } from "./core";

type Polygon = [number, number, number, number, number[][]];
type Town = [string, string, Polygon[]];
type Country = [string, Polygon];
type City = [number, number, string, number];
type Region = { parent: string; area: string; estimated?: boolean };

function table<T>(file: string) {
  let pending: Promise<T> | undefined;
  return () =>
    (pending ??= fetch("./" + file + ".json")
      .then((r) => {
        if (!r.ok) throw Error(file);
        return r.json() as Promise<T>;
      })
      .catch((e) => {
        pending = undefined;
        throw e;
      }));
}
const towns = table<Town[]>("towns");
const countries = table<Country[]>("countries");
const cities = table<Record<string, City[]>>("cities");
const names = new Intl.DisplayNames("zh-Hant-TW", { type: "region" });

// Even-odd rule includes interior holes. Each ring stores alternating lng, lat.
function inside(
  { lng: x, lat: y }: Point,
  [west, south, east, north, rings]: Polygon,
) {
  if (x < west || x > east || y < south || y > north) return false;
  let hit = false;
  for (const ring of rings) {
    for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
      const a = ring[i + 1],
        b = ring[j + 1];
      if (
        a > y !== b > y &&
        x < ring[i] + ((y - a) * (ring[j] - ring[i])) / (b - a)
      )
        hit = !hit;
    }
  }
  return hit;
}

const localized: Record<string, string> = {
  "JP:Tokyo": "東京",
  "JP:東京都": "東京",
  "JP:Osaka": "大阪",
  "JP:大阪市": "大阪",
  "JP:Kyoto": "京都",
  "JP:京都市": "京都",
  "JP:Yokohama": "橫濱",
  "JP:Sapporo": "札幌",
  "KR:Seoul": "首爾",
  "KR:서울특별시": "首爾",
  "KR:Busan": "釜山",
  "US:New York City": "紐約",
  "US:New York": "紐約",
  "US:Los Angeles": "洛杉磯",
  "US:San Francisco": "舊金山",
  "FR:Paris": "巴黎",
  "GB:London": "倫敦",
  "TH:Bangkok": "曼谷",
  "SG:Singapore": "新加坡",
  "AU:Sydney": "雪梨",
  "DE:Berlin": "柏林",
  "IT:Rome": "羅馬",
};
function overseas(code: string, city: string, estimated = false): Region {
  return {
    parent: names.of(code) || code,
    area: localized[code + ":" + city] || city,
    estimated,
  };
}
async function locate(p: Point): Promise<Region> {
  if (p.lat >= 10 && p.lat <= 27 && p.lng >= 114 && p.lng <= 123) {
    const town = (await towns()).find((t) =>
      t[2].some((shape) => inside(p, shape)),
    );
    if (town) return { parent: town[0], area: town[1] };
  }
  if (p.city) return overseas(p.city.countryCode, p.city.name);
  const code = (await countries()).find((c) => inside(p, c[1]))?.[0];
  if (!code) return { parent: "未判定地區", area: "無可用陸地界線" };
  let nearest = "",
    best = Infinity;
  const scale = Math.cos((p.lat * Math.PI) / 180);
  for (const [lng, lat, name, pop] of (await cities())[code] ?? []) {
    if (Math.abs(lat - p.lat) > 0.32) continue;
    const distance = Math.hypot((lng - p.lng) * scale, lat - p.lat) * 111.2;
    // Prefer the central city over a nearby suburb within the same urban core.
    const score =
      pop >= 3000000 && distance <= 9
        ? distance - 10
        : distance / (pop >= 1000000 && distance < 10 ? 3 : 1);
    if (distance <= 35 && score < best) {
      nearest = name;
      best = score;
    }
  }
  return overseas(code, nearest || "城市未判定", !!nearest);
}
const cache = new WeakMap<Point, Promise<Region>>();
function lookup(p: Point) {
  if (!cache.has(p))
    cache.set(
      p,
      locate(p).catch((e) => {
        cache.delete(p);
        throw e;
      }),
    );
  return cache.get(p)!;
}
async function summarize(rows: RecordItem[]) {
  const groups = new Map<string, { count: number; estimated: boolean }>();
  let failed = false;
  const results = await Promise.allSettled(rows.map((r) => lookup(r.point!)));
  for (const result of results) {
    const region = result.status === "fulfilled" ? result.value : null;
    if (!region) failed = true;
    const key = region ? region.parent + " · " + region.area : "圖資載入失敗";
    const item = groups.get(key) ?? { count: 0, estimated: false };
    item.count++;
    item.estimated ||= !!region?.estimated;
    groups.set(key, item);
  }
  return {
    failed,
    items: [...groups].sort(
      ([a, x], [b, y]) => y.count - x.count || a.localeCompare(b, "zh-TW"),
    ),
  };
}

export function Regions({ rows }: { rows: RecordItem[] }) {
  const [summary, setSummary] =
    useState<Awaited<ReturnType<typeof summarize>>>();
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true;
    setSummary(undefined);
    summarize(rows).then((value) => {
      if (active) setSummary(value);
    });
    return () => {
      active = false;
    };
  }, [rows, retry]);
  if (!summary) return <p>正在比對行政區…</p>;
  return (
    <div className="regions">
      {summary.items.map(([key, { count, estimated }]) => (
        <div key={key}>
          <div className="region-line">
            <strong>
              {key}
              {estimated && <small>含推估</small>}
            </strong>
            <span>{count} 筆</span>
          </div>
          <progress aria-label={key} value={count} max={rows.length} />
        </div>
      ))}
      {summary.failed && (
        <button className="outline" onClick={() => setRetry((n) => n + 1)}>
          重新載入圖資
        </button>
      )}
      <small>
        台灣按縣市與鄉鎮市區統計，海外按國家與城市統計。每張已定位照片計一次。
      </small>
      {summary.items.some(([, v]) => v.estimated) && (
        <small>
          「含推估」表示部分照片依同一國家內 35
          公里以內的鄰近城市歸類，可能與實際行政區不同。
        </small>
      )}
    </div>
  );
}
