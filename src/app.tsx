import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import {
  PawPrint,
  Camera,
  BookOpen,
  MapPinned,
  Medal,
  Compass,
  ScanLine,
  ArrowRight,
  ChevronRight,
  Bookmark,
  MapPin,
  Trophy,
  X,
  Info,
  Trash2,
  ImagePlus,
  Mountain,
  LockKeyhole,
  BadgeCheck,
} from "lucide-react";
import {
  all,
  ids,
  dogs,
  trackable,
  cards,
  english,
  name,
  matches,
  progress,
  day,
  database,
  setIcon,
  savePhoto,
  type IconChoice,
  empty,
  type RecordItem,
} from "./core";
import { Atlas, Coordinates } from "./map";
import "./style.css";
import { version } from "../package.json";
const titles = [
  "首頁",
  "AI 辨識",
  "犬種百科",
  "我的圖鑑",
  "探索地圖",
  "成就任務",
  "關於 PawQuest",
];
const icons = [Compass, ScanLine, BookOpen, Bookmark, MapPinned, Medal, Info];
const options = all.map((d) => (
  <option key={d} value={d}>
    {name(d)}
    {!dogs.includes(d) ? "（僅手動）" : ""}
  </option>
));
import { Portrait } from "./Portrait";
import { AccountMenu, decrypt, type Account } from "./Account";
function Detail({
  id,
  photo,
  children,
}: {
  id: string;
  photo?: string;
  children?: ReactNode;
}) {
  const c = cards[id];
  return (
    <article>
      <Portrait d={id} photo={photo} />
      {children}
      <h3>{name(id)}</h3>
      <small>{english(id)}</small>
      {c ? (
        <>
          <p>
            {c[1]} · {c[2]}型犬
          </p>
          {!dogs.includes(id) && (
            <small className="manual">
              僅手動收藏，不支援 AI 辨識，不計入圖鑑進度。
            </small>
          )}
          <p>{c[3]}</p>
          {c[5] && (
            <p className="hint">
              <b>觀察提示</b>
              {c[5]}
            </p>
          )}
          <a
            target="_blank"
            rel="noreferrer"
            href={
              (id === "Great_Dane" ? "https://fci.be" : "https://www.fci.be") +
              "/Nomenclature/Standards/" +
              c[4] +
              "-en.pdf"
            }
          >
            FCI 犬種標準 ↗
          </a>
        </>
      ) : (
        <p>尚無完整知識卡，可收藏，暫不列入進度。</p>
      )}
    </article>
  );
}
type IconPickerProps = {
  photos: RecordItem[];
  selected?: RecordItem;
  choose: (photo?: RecordItem) => Promise<void>;
};
function IconPicker({ photos, selected, choose }: IconPickerProps) {
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const panel = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => setMessage(""), 3000);
    return () => window.clearTimeout(timer);
  }, [message]);
  async function apply(photo?: RecordItem) {
    setSaving(true);
    setMessage("");
    try {
      await choose(photo);
      if (panel.current) panel.current.open = false;
      setMessage(photo ? "已更新百科圖示" : "已恢復預設插畫");
    } catch {
      setMessage("更新失敗，請重新整理並確認照片仍在圖鑑中。");
    } finally {
      setSaving(false);
    }
  }
  return (
    <div className="icon-picker">
      <details
        ref={panel}
        onToggle={(e) => {
          if (e.currentTarget.open) setMessage("");
        }}
      >
        <summary>
          <ImagePlus />
          更換百科圖示
        </summary>
        <p>點選一張圖鑑照片作為圖示，僅在此瀏覽器顯示。</p>
        <div className="icon-options">
          {photos.map((r, i) => (
            <button
              key={r.id}
              disabled={saving || selected?.id === r.id}
              aria-pressed={selected?.id === r.id}
              onClick={() => apply(r)}
            >
              <img src={r.image} alt={"圖鑑照片 " + (i + 1)} loading="lazy" />
              {selected?.id === r.id ? "使用中" : day(r)}
            </button>
          ))}
        </div>
        {selected && (
          <button disabled={saving} onClick={() => apply()}>
            恢復預設插畫
          </button>
        )}
      </details>
      {message && <small role="status">{message}</small>}
    </div>
  );
}
function Modal({
  id,
  close,
  picker,
}: {
  id: string;
  close: () => void;
  picker?: IconPickerProps;
}) {
  const [second, set] = useState(""),
    dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  return (
    <dialog
      ref={dialog}
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
    >
      <div className="pad">
        <div className="line">
          <h2>{second ? "外觀比較" : "犬種知識卡"}</h2>
          <button aria-label="關閉" onClick={close}>
            <X />
          </button>
        </div>
        {cards[id] && (
          <select
            aria-label="選擇比較犬種"
            value={second}
            onChange={(e) => set(e.target.value)}
          >
            <option value="">選擇另一犬種比較</option>
            {ids
              .filter((i) => i !== id)
              .sort(
                (a, b) =>
                  Number(cards[b][2] === cards[id][2]) -
                  Number(cards[a][2] === cards[id][2]),
              )
              .map((d) => (
                <option key={d} value={d}>
                  {name(d)}
                </option>
              ))}
          </select>
        )}
        <div className={second ? "pair" : ""}>
          <Detail id={id} photo={second ? undefined : picker?.selected?.image}>
            {!second && picker && <IconPicker {...picker} />}
          </Detail>
          {second && <Detail id={second} />}
        </div>
      </div>
    </dialog>
  );
}
function Photo({ r }: { r: RecordItem }) {
  return (
    <div className="photo">
      <img src={r.image} alt="觀察照片" />
      {r.boxes.map(
        ({ rect: [l, t, x, y], raw, score }, i) =>
          raw && (
            <div
              className="box"
              key={i}
              style={{
                left: l * 100 + "%",
                top: t * 100 + "%",
                width: (x - l) * 100 + "%",
                height: (y - t) * 100 + "%",
              }}
            >
              <b>
                {i + 1} {name(raw)} {Math.round(score * 100)}%
              </b>
            </div>
          ),
      )}
    </div>
  );
}
function Quiz() {
  const [idx, next] = useState(0),
    [answer, set] = useState("");
  const id = ids[idx];
  return (
    <section className="panel pad">
      <h2>犬種小測驗</h2>
      <p>{cards[id][3]} 這是哪種狗？</p>
      <div className="row">
        {[0, 1, 2]
          .map((i) => ids[(idx + ((i + idx) % 3) * 4) % ids.length])
          .map((d) => (
            <button className="outline" key={d} onClick={() => set(d)}>
              {name(d)}
            </button>
          ))}
      </div>
      {answer && (
        <p>
          {answer === id ? "答對了！" : "再看看特徵，答案是" + name(id)}{" "}
          <button
            onClick={() => {
              next((idx + 1) % ids.length);
              set("");
            }}
          >
            下一題 <ArrowRight />
          </button>
        </p>
      )}
    </section>
  );
}
function App({
  account,
  change,
}: {
  account?: Account;
  change: (account?: Account) => void;
}) {
  const [page, P] = useState(0),
    [rows, R] = useState<RecordItem[]>([]),
    [choices, setChoices] = useState<IconChoice[]>([]),
    [draft, D] = useState<RecordItem>(),
    [detail, show] = useState(""),
    [busy, B] = useState(""),
    [error, E] = useState(""),
    [q, Q] = useState(""),
    [size, S] = useState(""),
    [filter, F] = useState(""),
    [start, A] = useState(""),
    [end, Z] = useState(""),
    [status, T] = useState(""),
    [msg, M] = useState("");
  const { found, tasks, located } = progress(rows),
    pct = Math.round((found.size / trackable.length) * 100);
  const existing = rows.some((r) => r.id === draft?.id);
  const collection = useMemo(() => {
    const byBreed = new Map<string, RecordItem[]>();
    for (const row of rows) {
      for (const breed of new Set(row.boxes.map((b) => b.breed))) {
        if (!breed) continue;
        if (!byBreed.has(breed)) byBreed.set(breed, []);
        byBreed.get(breed)!.push(row);
      }
    }
    return byBreed;
  }, [rows]);
  const covers = useMemo(
    () =>
      new Map(
        choices.map(({ breed, photoId }) => [
          breed,
          collection.get(breed)?.find((r) => r.id === photoId),
        ]),
      ),
    [choices, collection],
  );
  const photos = collection.get(detail);
  async function refresh() {
    const db = await database(account);
    try {
      const tx = db.transaction(["photos", "icons"]);
      const [records, icons] = await Promise.all([
        tx.objectStore("photos").getAll(),
        tx.objectStore("icons").getAll(),
      ]);
      const unlocked: RecordItem[] = account
        ? await Promise.all(records.map((r) => decrypt(account, r.id, r)))
        : records;
      R(unlocked.sort((a, b) => b.created.localeCompare(a.created)));
      setChoices(icons);
    } finally {
      db.close();
    }
  }
  useEffect(() => {
    refresh().catch(() => E("無法讀取本機資料庫，請允許網站儲存資料"));
  }, []);
  function go(n: number, r?: RecordItem) {
    if (busy) return;
    P(n);
    D(r);
    Q("");
    S("");
    F("");
    A("");
    Z("");
    T("");
    E("");
    M("");
    window.scrollTo(0, 0);
  }
  async function load(file?: File) {
    if (!file || busy) return;
    B("檢查照片中…");
    E("");
    D(undefined);
    try {
      const { prepare, predict } = await import("./detect");
      const [r, img] = await prepare(file);
      D(r);
      B("AI 辨識中，首次載入模型需要一些時間…");
      try {
        const boxes = await predict(img);
        D({ ...r, boxes });
      } catch (e) {
        console.error(e);
        E("模型未就緒，請檢查網路後重新選圖，或手動選擇犬種。");
      }
    } catch (e) {
      E(e instanceof Error ? e.message : "照片讀取失敗");
    } finally {
      B("");
    }
  }
  async function save(remove = false) {
    if (!draft || busy || (remove && !confirm("確定永久刪除這張收藏與位置？")))
      return;
    B("更新中…");
    try {
      await savePhoto(account, draft, remove);
      await refresh();
      D(undefined);
      P(3);
      M(remove ? "已刪除收藏" : "已儲存至我的圖鑑");
      E("");
      window.scrollTo(0, 0);
    } catch {
      E("更新失敗，請確認瀏覽器的儲存權限與可用空間");
    } finally {
      B("");
    }
  }
  const filtered = rows.filter(
    (r) =>
      (!filter || r.boxes.some((b) => b.breed === filter)) &&
      (!start || day(r) >= start) &&
      (!end || day(r) <= end),
  );
  const local = progress(filtered);
  const filters = (
    <>
      <div className="filters">
        <label>
          犬種
          <select value={filter} onChange={(e) => F(e.target.value)}>
            <option value="">全部犬種</option>
            {options}
          </select>
        </label>
        <label>
          開始日期
          <input
            type="date"
            value={start}
            onChange={(e) => A(e.target.value)}
          />
        </label>
        <label>
          結束日期
          <input type="date" value={end} onChange={(e) => Z(e.target.value)} />
        </label>
        <button
          onClick={() => {
            F("");
            A("");
            Z("");
          }}
        >
          清除篩選
        </button>
      </div>
      <small>
        {start && end && start > end
          ? "開始日期不可晚於結束日期"
          : "依拍攝日期篩選，缺少時採用紀錄日期。"}
      </small>
    </>
  );
  const history = (
    <div className="grid">
      {filtered.map((r) => (
        <button className="card" key={r.id} onClick={() => go(1, r)}>
          <img src={r.image} alt="" />
          <div>
            <strong>
              {[...new Set(r.boxes.map((b) => name(b.breed)))].join("、")}
            </strong>
            <small>
              {r.captured ? "拍攝" : "紀錄"} · {day(r)}
            </small>
            <small>
              {r.point?.label ||
                (r.point
                  ? "已定位"
                  : r.placeName
                    ? r.placeName + "（僅地名）"
                    : "未設定位置")}
            </small>
            {r.note && <p>{r.note}</p>}
            <span>查看與編輯 →</span>
          </div>
        </button>
      ))}
    </div>
  );
  const gallery = (list: string[]) => (
    <div className="grid">
      {list.map((d) => (
        <button
          className="card breed"
          key={d}
          onClick={() => show(d)}
          data-state={
            found.has(d) ? "found" : page === 3 ? "missing" : undefined
          }
        >
          <Portrait
            d={d}
            photo={page === 2 ? covers.get(d)?.image : undefined}
          />
          {page === 3 && (
            <i className="stamp" aria-hidden="true">
              {found.has(d) ? <BadgeCheck /> : <LockKeyhole />}
            </i>
          )}
          <div>
            <strong>{name(d)}</strong>
            <small>{english(d)}</small>
            <span>
              {page === 2 && collection.has(d) ? (
                <>
                  <ImagePlus aria-hidden="true" />
                  {found.has(d) ? "已發現" : "已收藏"}
                </>
              ) : found.has(d) ? (
                <>
                  <BadgeCheck aria-hidden="true" />
                  已發現
                </>
              ) : page === 3 ? (
                <>
                  <LockKeyhole aria-hidden="true" />
                  尚未發現
                </>
              ) : (
                cards[d][2] + "型犬" + (!dogs.includes(d) ? " · 僅手動" : "")
              )}
            </span>
            <ChevronRight />
          </div>
        </button>
      ))}
    </div>
  );
  const stats = (
    <section className="stats panel">
      {[
        ["圖鑑進度", found.size, " / " + trackable.length, 3, BookOpen],
        ["收藏照片", rows.length, " 張", 3, Bookmark],
        ["定位紀錄", located.length, " 筆", 4, MapPin],
        [
          "解鎖成就",
          tasks.filter((t) => t[2] >= t[3]).length,
          " / " + tasks.length,
          5,
          Trophy,
        ],
      ].map(([label, value, unit, n, Icon]: any, i) => (
        <button key={label} onClick={() => go(n)}>
          <i>
            <Icon />
          </i>
          <div>
            <small>
              {label}
              {i === 0 ? " · " + pct + "%" : ""}
            </small>
            <b>{value}</b>
            {unit}
            {i === 0 && <progress value={pct} max={100} />}
          </div>
        </button>
      ))}
    </section>
  );
  const selection = all.filter(
    (d) => matches(d, q) && (!size || cards[d]?.[2] === size),
  );
  return (
    <>
      <header>
        <div className="wrap">
          <button className="brand" onClick={() => go(0)}>
            <PawPrint fill="currentColor" />
            PawQuest
          </button>
          <nav>
            {titles.slice(0, 6).map((t, i) => {
              const Icon = icons[i];
              return (
                <button
                  className={page === i ? "active" : ""}
                  key={t}
                  onClick={() => go(i)}
                >
                  <Icon />
                  {t}
                </button>
              );
            })}
          </nav>
          <AccountMenu account={account} disabled={!!busy} change={change} />
          <button aria-label="說明" onClick={() => go(6)}>
            <Info />
          </button>
        </div>
      </header>
      <main className="wrap">
        {page !== 0 && (
          <h1>{page === 1 && existing ? "編輯觀察紀錄" : titles[page]}</h1>
        )}
        {error && <p role="alert">{error}</p>}
        {msg && <p role="status">{msg}</p>}
        {page === 0 && (
          <>
            <section className="hero">
              <div className="tag">
                <Mountain /> PAWQUEST · 犬種探索家
              </div>
              <h1>
                遇見狗狗，
                <br />
                開啟探索之旅<span>。</span>
              </h1>
              <p>用 AI 辨識犬種，收藏每一次相遇。</p>
              <div className="row">
                <button className="cta" onClick={() => go(1)}>
                  <ScanLine />
                  開始辨識
                </button>
                <button className="outline" onClick={() => go(2)}>
                  <BookOpen />
                  瀏覽百科
                </button>
              </div>
            </section>
            {stats}
            <div className="line">
              <h2>
                <Compass /> 精選犬種
              </h2>
              <button onClick={() => go(2)}>
                查看全部 <ArrowRight />
              </button>
            </div>
            {gallery(["Shiba", "Maltese_dog", "toy_poodle", "Taiwan_dog"])}
          </>
        )}
        {page === 1 && (
          <>
            {!existing && (
              <section
                className={"panel upload " + (draft ? "compact" : "")}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  load(e.dataTransfer.files[0]);
                }}
              >
                {!draft && (
                  <>
                    <ImagePlus size={48} />
                    <h2>選一張狗狗的照片</h2>
                    <p>拖曳照片到這裡，或從裝置選取</p>
                  </>
                )}
                <div className="row">
                  {[false, true].map((cam) => (
                    <label
                      key={String(cam)}
                      className={cam ? "outline" : "cta"}
                    >
                      {cam ? <Camera /> : <ImagePlus />}
                      {cam ? "拍照" : draft ? "重新選圖" : "上傳照片"}
                      <input
                        disabled={!!busy}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        capture={cam ? "environment" : undefined}
                        onChange={(e) => {
                          load(e.target.files?.[0]);
                          e.target.value = "";
                        }}
                      />
                    </label>
                  ))}
                </div>
                <small>JPG、PNG、WebP · 最大 12 MB · 照片僅在裝置上處理</small>
              </section>
            )}
            {busy && <p role="status">{busy}</p>}
            {draft && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  save();
                }}
                className="editor"
              >
                <div>
                  <Photo r={draft} />
                  <p>
                    {draft.captured
                      ? "拍攝日期 " + draft.captured
                      : "紀錄日期 " + day(draft)}
                  </p>
                  <small>
                    AI
                    分數僅供外觀參考，無法證明血統。混種、遮擋或低畫質可能造成誤判。
                  </small>
                </div>
                {!busy && (
                  <div className="panel pad">
                    <h2>確認辨識結果</h2>
                    {!draft.boxes.some(
                      (b) => b.raw && dogs.includes(b.raw),
                    ) && <p>沒有可用的犬種預測，可手動選擇或保留未知。</p>}
                    {draft.boxes.map((b, i) => (
                      <section key={i}>
                        <b>
                          {i + 1} ·{" "}
                          {b.raw
                            ? "AI 預測 " +
                              name(b.raw) +
                              " " +
                              (b.score * 100).toFixed(1) +
                              "%"
                            : "手動紀錄"}
                        </b>
                        {b.raw && b.score < 0.6 && (
                          <p className="warn">信心偏低，請確認或修正犬種。</p>
                        )}
                        <div className="row">
                          <select
                            aria-label="確認犬種"
                            value={b.breed}
                            onChange={(e) =>
                              D({
                                ...draft,
                                boxes: draft.boxes.map((a, j) =>
                                  i === j ? { ...a, breed: e.target.value } : a,
                                ),
                              })
                            }
                          >
                            <option value="">未知犬種／略過</option>
                            {options}
                          </select>
                          {b.breed && (
                            <button type="button" onClick={() => show(b.breed)}>
                              <BookOpen />
                              知識卡
                            </button>
                          )}
                        </div>
                      </section>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        D({ ...draft, boxes: [...draft.boxes, empty()] })
                      }
                    >
                      ＋ 補登一隻
                    </button>
                    <textarea
                      maxLength={800}
                      placeholder="寫下相遇筆記…"
                      value={draft.note}
                      onChange={(e) => D({ ...draft, note: e.target.value })}
                    />
                    <Coordinates
                      key={draft.id}
                      initial={draft.point}
                      placeName={draft.placeName}
                      update={(point, placeName) =>
                        D({ ...draft, point, placeName })
                      }
                    />
                    <div className="row">
                      <button className="cta">
                        {draft.point
                          ? "確認位置並儲存"
                          : draft.placeName
                            ? "僅儲存地名"
                            : "不含位置儲存"}
                      </button>
                      <button
                        type="button"
                        onClick={() => go(existing ? 3 : 0)}
                      >
                        取消
                      </button>
                      {existing && (
                        <button
                          className="warn"
                          type="button"
                          onClick={() => save(true)}
                        >
                          <Trash2 />
                          刪除
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </form>
            )}
          </>
        )}
        {page === 2 && (
          <>
            <div className="filters">
              <input
                type="search"
                placeholder="搜尋犬種或別名，例如法鬥"
                value={q}
                onChange={(e) => Q(e.target.value)}
              />
              <select
                aria-label="體型"
                value={size}
                onChange={(e) => S(e.target.value)}
              >
                <option value="">全部體型</option>
                {["小", "中", "大"].map((s) => (
                  <option key={s} value={s}>
                    {s}型犬
                  </option>
                ))}
              </select>
            </div>
            <p>
              符合條件的知識卡共 {selection.length}{" "}
              張。標示「僅手動」的犬種可收藏，不支援 AI 辨識。
            </p>
            {gallery(selection)}
          </>
        )}
        {page === 3 && (
          <>
            {stats}
            <h2>觀察紀錄</h2>
            {filters}
            {!filtered.length && (
              <p>
                沒有符合的收藏。
                <button onClick={() => go(1)}>開始辨識 →</button>
              </p>
            )}
            {history}
            <div className="line">
              <h2>探索清單</h2>
              <select
                aria-label="探索狀態"
                value={status}
                onChange={(e) => T(e.target.value)}
              >
                <option value="">全部</option>
                <option>已發現</option>
                <option>尚未發現</option>
              </select>
            </div>
            {gallery(
              trackable.filter(
                (d) => !status || found.has(d) === (status === "已發現"),
              ),
            )}
          </>
        )}
        {page === 4 && (
          <>
            {filters}
            <section className="editor">
              <div>
                <Atlas rows={local.located} edit={(r) => go(1, r)} />
              </div>
              <div className="panel pad">
                <h2>地域趨勢</h2>
                <p>
                  已定位 {local.located.length} 筆 · 僅地名{" "}
                  {filtered.filter((r) => !r.point && r.placeName).length} 筆 ·
                  未設定{" "}
                  {filtered.filter((r) => !r.point && !r.placeName).length} 筆
                </p>
                {!local.located.length && (
                  <p>從下方收藏點選「查看與編輯」即可新增位置。</p>
                )}
                {local.grid.map(([key, n]) => (
                  <div key={key}>
                    {key} · {n} 筆
                    <progress value={n} max={local.located.length} />
                  </div>
                ))}
                <small>
                  格網為經緯度各
                  0.1°，以西南角標示。每張照片計一次，僅反映個人拍攝活動。
                </small>
              </div>
            </section>
            {history}
          </>
        )}
        {page === 5 && (
          <>
            {stats}
            <div className="pair">
              {tasks.map(([title, text, v, max]) => (
                <article className="panel pad" key={title}>
                  <h3>
                    <Medal /> {title}
                  </h3>
                  <p>
                    {text} · {v >= max ? "✓ 已解鎖" : v + " / " + max}
                  </p>
                  <progress value={Math.min(v, max)} max={max} />
                </article>
              ))}
            </div>
            <p>成就與進度會依目前收藏重新計算。</p>
            <Quiz />
          </>
        )}
        {page === 6 && (
          <article className="panel pad">
            <h2>犬種探索家 v{version}</h2>
            {location.hostname === "tz-12.github.io" && (
              <a
                href="https://github.com/tz-12/PawQuest"
                target="_blank"
                rel="noreferrer"
              >
                原始碼與授權 ↗
              </a>
            )}
            <p>
              使用 YOLO 對照 100 個犬種相關標籤。Cat 和 Persona 不計入進度。低於
              25% 的框會略過，低於 60% 會提醒。高分也可能誤判，無法驗證血統。
            </p>
            <p>
              請取得拍攝許可。照片在瀏覽器內辨識，確認儲存後才寫入這個網站的
              IndexedDB。會移除原始
              EXIF，僅另存拍攝日期和你確認的位置。清除網站資料會失去收藏，不會跨裝置同步。
            </p>
            <p>
              地圖使用 OpenStreetMap，載入圖磚會透露 IP
              與查看區域，不會要求現在位置。主動搜尋地點會將地名或地址送到
              Photon（OpenStreetMap 資料），不會附上照片或
              EXIF。僅輸入文字並儲存時，地名留在本機。網站載入需連網。犬種卡參照
              FCI 標準，體型為本站概略分類。犬種卡使用 AI
              生成的手繪風插畫，僅供示意，請勿作為判斷犬種的依據。
            </p>
          </article>
        )}
      </main>
      <footer>
        <button onClick={() => go(6)}>
          <PawPrint /> PawQuest · 關於與隱私
        </button>
      </footer>
      {detail && (
        <Modal
          id={detail}
          close={() => show("")}
          picker={
            page === 2 && photos
              ? {
                  photos,
                  selected: covers.get(detail),
                  choose: async (photo) => {
                    await setIcon(account, detail, photo?.id);
                    setChoices((prev) => [
                      ...prev.filter((c) => c.breed !== detail),
                      ...(photo ? [{ breed: detail, photoId: photo.id }] : []),
                    ]);
                  },
                }
              : undefined
          }
        />
      )}
    </>
  );
}
function Session() {
  const [account, change] = useState<Account>();
  return <App key={account?.id ?? "guest"} account={account} change={change} />;
}
createRoot(document.getElementById("root")!).render(<Session />);
