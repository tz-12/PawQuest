import { readFileSync, existsSync } from "node:fs";
import { chromium } from "playwright";
import { preview } from "vite";
import assert from "node:assert/strict";
import piexif from "piexifjs";
const server = process.argv[2]
  ? null
  : await preview({
      preview: { host: "127.0.0.1", port: 4173, strictPort: true },
    });
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const p = await browser.newPage({ viewport: { width: 1366, height: 900 } });
  p.on("pageerror", (e) => console.error(e));
  p.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 300));
  });
  p.setDefaultTimeout(server ? 15000 : 60000);
  if (server)
    await p.route("https://tile.openstreetmap.org/**", (r) =>
      r.fulfill({ status: 204 }),
    );
  const click = (text) => p.getByText(text, { exact: true }).first().click();
  const visible = (text) =>
    p.getByText(text, { exact: false }).first().waitFor();
  const width = async () =>
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "overflow " + (await p.locator("h1").first().innerText()),
    );
  async function wheelZoom() {
    const map = p.locator(".map");
    await map.scrollIntoViewIfNeeded();
    const zoom = () =>
      map
        .locator("img.leaflet-tile")
        .evaluateAll((imgs) =>
          Math.max(
            ...imgs.map((img) =>
              Number(new URL(img.src).pathname.split("/")[1]),
            ),
          ),
        );
    await map
      .locator("img.leaflet-tile")
      .first()
      .waitFor({ state: "attached" });
    const before = await zoom();
    await map.hover();
    await p.mouse.wheel(0, -120);
    await p.waitForFunction(
      (z) =>
        Array.from(document.querySelectorAll(".map img.leaflet-tile")).some(
          (img) => Number(new URL(img.src).pathname.split("/")[1]) > z,
        ),
      before,
    );
  }
  let requests = 0;
  await p.route("https://photon.komoot.io/**", async (route) => {
    requests++;
    const query = new URL(route.request().url()).searchParams.get("q");
    if (query === "臺北市 信義區 市府路 1" && process.env.LIVE_PLACES)
      return route.continue();
    if (
      query === "臺北市 信義區 市府路 1" ||
      query === "臺北市 大安區 羅斯福路四段 1" ||
      query === "新北市 板橋區 文化路一段15巷3弄 6-2"
    ) {
      const [city, district, street, housenumber] = query.split(" ");
      const house = (number, area = district) => ({
        geometry: { coordinates: [121.56, 25.03] },
        properties: {
          city,
          district: area,
          street,
          housenumber: number,
          name: "公開地標",
        },
      });
      return route.fulfill({
        json: {
          features: [
            house("19"),
            house(housenumber, "其他區"),
            house(housenumber),
          ],
        },
      });
    }
    if (query !== "大安森林公園") return route.fulfill({ status: 503 });
    if (process.env.LIVE_PLACES) return route.continue();
    const place = (type, lat) => ({
      geometry: { coordinates: [121.535, lat] },
      properties: {
        name: query,
        osm_value: type,
        city: "臺北市",
        district: "大安區",
      },
    });
    return route.fulfill({
      json: {
        features: [
          place("station", 25.034),
          place("park", 25.029),
          place("park", 25.029),
          place("park", 91),
        ],
      },
    });
  });
  await p.goto(process.argv[2] || "http://127.0.0.1:4173/");
  await visible("開始辨識");
  assert.equal(await p.locator(".hero").getByText("黃金獵犬").count(), 0);
  assert.equal(await p.locator(".illustration").count(), 4);
  await p.waitForLoadState("networkidle");
  await width();
  await p.setViewportSize({ width: 320, height: 720 });
  await width();
  await p.setViewportSize({ width: 1366, height: 900 });
  await p.screenshot({ path: ".test-wide.jpg" });
  await p.setViewportSize({ width: 375, height: 812 });
  await p.screenshot({ path: ".test-phone.jpg" });
  for (const title of [
    "犬種百科",
    "我的圖鑑",
    "探索地圖",
    "成就任務",
    "AI 辨識",
  ]) {
    await click(title);
    await width();
  }
  const upload = (f) => p.locator("input[type=file]").first().setInputFiles(f);
  await upload({
    name: "bad.jpg",
    mimeType: "image/jpeg",
    buffer: Buffer.from("bad"),
  });
  await visible("僅支援");
  await upload({
    name: "corrupt.jpg",
    mimeType: "image/jpeg",
    buffer: Buffer.from([255, 216, 255]),
  });
  await visible("照片無法解碼");
  const blank = await p.evaluate(() =>
    document.createElement("canvas").toDataURL(),
  );
  await upload({
    name: "blank.png",
    mimeType: "image/png",
    buffer: Buffer.from(blank.split(",")[1], "base64"),
  });
  await visible("沒有可用的犬種預測");
  await width();
  const place = p.getByLabel("拍攝地名");
  await place.fill("大安森林公園");
  assert.equal(requests, 0);
  await place.press("Enter");
  const park = p
    .locator(".place-results>button")
    .filter({ hasText: "公園 ｜" });
  await park.first().waitFor();
  if (!process.env.LIVE_PLACES)
    assert.equal(await p.locator(".place-results>button").count(), 2);
  await park.first().click();
  assert.equal(await place.inputValue(), "大安森林公園");
  assert.ok(
    Math.abs(Number(await p.getByLabel("緯度").inputValue()) - 25.029) < 0.005,
  );
  await wheelZoom();
  await p.locator("form .map").click({ position: { x: 150, y: 115 } });
  await visible("手動設定位置");
  await click("移除位置");
  await visible("尚未設定拍攝位置");
  for (const [input, expected] of [
    ["台北市大安區羅斯福路4段１號", "臺北市大安區羅斯福路四段1號"],
    [
      "新北市板橋區文化路一段15巷3弄6之2號",
      "新北市板橋區文化路一段15巷3弄6-2號",
    ],
  ]) {
    await place.fill(input);
    await place.press("Enter");
    await p
      .locator(".place-results>button")
      .filter({ hasText: expected })
      .click();
    assert.equal(await place.inputValue(), expected);
    await click("移除位置");
  }
  const sample = process.env.PAWQUEST_SAMPLE || ".test-assets/sample.png";
  const hasSample = existsSync(sample);
  const jpg = await p.evaluate(
    async (source) => {
      const img = new Image();
      img.src = source;
      await img.decode();
      const c = document.createElement("canvas");
      c.width = img.width;
      c.height = img.height;
      c.getContext("2d").drawImage(img, 0, 0);
      return c.toDataURL("image/jpeg");
    },
    hasSample
      ? "data:image/png;base64," + readFileSync(sample).toString("base64")
      : blank,
  );
  const data = piexif.insert(
    piexif.dump({
      GPS: {
        1: "S",
        2: [
          [23, 1],
          [30, 1],
          [0, 1],
        ],
        3: "W",
        4: [
          [121, 1],
          [15, 1],
          [0, 1],
        ],
      },
      Exif: { 36867: "2026:10:11 12:00:00" },
    }),
    jpg,
  );
  const t = Date.now();
  await upload({
    name: "gps.jpg",
    mimeType: "image/jpeg",
    buffer: Buffer.from(data.split(",")[1], "base64"),
  });
  await visible("確認辨識結果");
  console.log(
    "ms",
    Date.now() - t,
    await p.locator("form section b").allInnerTexts(),
  );
  await width();
  if (hasSample) assert((await p.locator(".box").count()) > 0);
  await visible("已讀取 EXIF");
  const lat = p.getByLabel("緯度"),
    lng = p.getByLabel("經度");
  assert.equal(await lat.inputValue(), "-23.5");
  assert.equal(await lng.inputValue(), "-121.25");
  await visible("拍攝日期 2026-10-11");
  await p.getByLabel("確認犬種").first().selectOption("Taiwan_dog");
  await click("＋ 補登一隻");
  await p.getByLabel("確認犬種").last().selectOption("Taiwan_dog");
  await click("＋ 補登一隻");
  await p
    .getByLabel("確認犬種")
    .last()
    .selectOption({ label: "柴犬（僅手動）" });
  await click("確認位置並儲存");
  await visible("已儲存至我的圖鑑");
  await visible("台灣犬、柴犬");
  assert.equal(await p.locator(".dog-face").count(), 100);
  assert.equal(await p.locator(".breed[data-state=found] .stamp").count(), 1);
  assert.equal(
    await p.locator(".breed[data-state=missing] .stamp").count(),
    99,
  );
  await p.getByLabel("探索狀態").selectOption("已發現");
  assert.equal(await p.locator(".breed").count(), 1);
  await p.getByLabel("探索狀態").selectOption("尚未發現");
  assert.equal(await p.locator(".breed").count(), 99);
  await p.getByLabel("探索狀態").selectOption("");
  await visible("圖鑑進度 · 1%");
  await click("犬種百科");
  const taiwan = p.locator(".breed").filter({ hasText: "台灣犬" });
  const pick = async () => {
    await taiwan.click();
    assert.equal(await p.locator(".icon-picker [role=status]").count(), 0);
    await click("更換百科圖示");
    await width();
    assert.equal(await p.locator(".icon-options button").count(), 1);
    await p.locator(".icon-options button").click();
    await visible("已更新百科圖示");
    await p.getByLabel("關閉").click();
    await taiwan.locator(".custom-icon img").waitFor();
  };
  await pick();
  await p.reload();
  await click("犬種百科");
  await taiwan.locator(".custom-icon img").waitFor();
  await taiwan.click();
  assert.equal(await p.locator(".icon-picker [role=status]").count(), 0);
  await click("更換百科圖示");
  assert.ok(await p.locator(".icon-options button").isDisabled());
  await click("恢復預設插畫");
  await visible("已恢復預設插畫");
  await p.locator(".icon-picker [role=status]").waitFor({ state: "detached" });
  await p.getByLabel("關閉").click();
  await taiwan.locator(".dog-face").waitFor();
  await pick();
  await p.locator(".breed").filter({ hasText: "柴犬" }).first().click();
  await click("更換百科圖示");
  await p.locator(".icon-options button").click();
  await visible("已更新百科圖示");
  await p.getByLabel("關閉").click();
  assert.equal(await p.locator(".breed .custom-icon").count(), 2);
  const openLogin = () => p.getByRole("button", { name: "帳號登入" }).click();
  const credentials = async (password) => {
    await p.getByLabel("帳號名稱").fill("test-paw");
    await p.getByLabel("密碼", { exact: true }).fill(password);
  };
  const password = await p.evaluate(() => crypto.randomUUID());
  await openLogin();
  await click("建立新帳號");
  await credentials(password);
  await p.getByLabel("確認密碼").fill(password);
  await p.setViewportSize({ width: 320, height: 720 });
  await width();
  await click("註冊並登入");
  await visible("test-paw");
  await width();
  await click("我的圖鑑");
  await visible("沒有符合的收藏");
  await click("AI 辨識");
  await upload({
    name: "blank.png",
    mimeType: "image/png",
    buffer: Buffer.from(blank.split(",")[1], "base64"),
  });
  await visible("沒有可用的犬種預測");
  await click("＋ 補登一隻");
  await p.getByLabel("確認犬種").last().selectOption("Taiwan_dog");
  await click("不含位置儲存");
  await visible("已儲存至我的圖鑑");
  await click("犬種百科");
  await pick();
  await p.getByLabel("我的帳號").click();
  await click("登出");
  await click("犬種百科");
  await p.locator(".breed .custom-icon").nth(1).waitFor();
  await openLogin();
  await click("建立新帳號");
  await credentials(password);
  await p.getByLabel("確認密碼").fill(password);
  await click("註冊並登入");
  await visible("此帳號已在本機註冊");
  await p.getByLabel("帳號名稱").fill("test-paw-2");
  await click("註冊並登入");
  await visible("test-paw-2");
  await click("我的圖鑑");
  await visible("沒有符合的收藏");
  await p.getByLabel("我的帳號").click();
  await click("登出");
  await openLogin();
  await credentials(password + "wrong");
  await p.locator("dialog form .cta").click();
  await visible("本機帳號或密碼錯誤");
  await credentials(password);
  await p.locator("dialog form .cta").click();
  await visible("test-paw");
  await click("犬種百科");
  await taiwan.locator(".custom-icon img").waitFor();
  assert.equal(await p.locator(".breed .custom-icon").count(), 1);
  await p.setViewportSize({ width: 375, height: 812 });
  await p.reload();
  await p.getByLabel("帳號登入").waitFor();
  await visible("圖鑑進度 · 1%");
  await click("探索地圖");
  await visible("已定位 1 筆");
  await wheelZoom();
  await p.locator(".pin").click();
  await p.locator(".leaflet-popup button").click();
  await click("進階設定 · 經緯度");
  await lat.fill("24");
  await lng.fill("120");
  await click("確認位置並儲存");
  await visible("已儲存至我的圖鑑");
  await click("探索地圖");
  await visible("24.0, 120.0");
  await p.locator(".filters select").selectOption("beagle");
  await visible("已定位 0 筆");
  await p.locator(".filters select").selectOption("Taiwan_dog");
  await visible("已定位 1 筆");
  await p.locator("input[type=date]").first().fill("2026-10-12");
  await visible("已定位 0 筆");
  await click("清除篩選");
  await visible("已定位 1 筆");
  await click("查看與編輯 →");
  await click("移除位置");
  await place.fill("散步小徑");
  await click("搜尋");
  await visible("搜尋暫時無法使用");
  await click("僅儲存地名");
  await visible("散步小徑（僅地名）");
  await p.reload();
  await click("探索地圖");
  await visible("僅地名 1 筆");
  assert.equal(await p.locator(".pin").count(), 0);
  await click("查看與編輯 →");
  assert.equal(await place.inputValue(), "散步小徑");
  await place.fill("台北市信義區市府路１號");
  await click("搜尋");
  const address = "臺北市信義區市府路1號";
  await p
    .locator(".place-results>button")
    .filter({ hasText: address })
    .first()
    .click();
  assert.equal(await place.inputValue(), address);
  await width();
  await click("確認位置並儲存");
  await visible("已儲存至我的圖鑑");
  await click("探索地圖");
  await visible("已定位 1 筆");
  await p.locator(".pin").click();
  await p.locator(".leaflet-popup button").filter({ hasText: address }).click();
  assert.equal(await place.inputValue(), address);
  await click("移除位置");
  await click("不含位置儲存");
  await visible("已儲存至我的圖鑑");
  await click("探索地圖");
  await visible("未設定 1 筆");
  await click("查看與編輯 →");
  assert.equal(await lat.inputValue(), "");
  assert(
    !piexif.load(await p.locator(".photo img").getAttribute("src")).GPS[2],
  );
  p.on("dialog", (d) => d.accept());
  await click("刪除");
  await visible("已刪除收藏");
  assert.equal(await p.locator(".breed[data-state=missing]").count(), 100);
  await click("犬種百科");
  assert.equal(await p.locator(".dog-face").count(), 106);
  await width();
  const search = p.getByRole("searchbox");
  await search.fill("剛毛獵狐梗");
  await visible("Wire Fox Terrier");
  await search.fill("諾福克");
  await p.locator(".breed").first().click();
  await p.getByLabel("選擇比較犬種").selectOption("Norwich_terrier");
  await visible("外觀比較");
  await p.getByLabel("關閉").click();
  await search.fill("台灣犬");
  await p.locator(".breed").first().click();
  assert.equal(await p.locator(".icon-picker").count(), 0);
  await visible("僅憑照片無法確認血統");
  await p.getByLabel("關閉").click();
  await search.fill("伯恩山犬");
  await p.locator(".breed").first().click();
  await visible("瑞士");
  await p.getByLabel("關閉").click();
  await search.fill("紅貴賓");
  assert.equal(await p.locator(".dog-face").count(), 3);
  await search.fill("柴犬");
  await p.locator(".card").first().click();
  await visible("不支援 AI 辨識，不計入圖鑑進度");
  await p.getByLabel("選擇比較犬種").selectOption("Taiwan_dog");
  await visible("外觀比較");
  console.log("PASS");
} finally {
  await browser.close();
  await server?.close();
}
