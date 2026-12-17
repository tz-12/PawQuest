import names from "./names.json";
import { openDB } from "idb";
export type Point = {
  lat: number;
  lng: number;
  label: string;
  source: "manual" | "exif";
};
export type Box = { raw: string; score: number; rect: number[]; breed: string };
export type RecordItem = {
  id: string;
  image: string;
  created: string;
  captured: string;
  note: string;
  point?: Point;
  boxes: Box[];
};
export const empty = (): Box => ({ raw: "", breed: "", score: 0, rect: [] });
export const database = () =>
  openDB("pawquest-observations", 1, {
    upgrade(db) {
      db.createObjectStore("photos", { keyPath: "id" });
    },
  });
export const day = (r: RecordItem) => r.captured || r.created.slice(0, 10);
export function valid(lat: number, lng: number) {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    Math.abs(lat) <= 90 &&
    Math.abs(lng) <= 180
  );
}
export const dogs = names.filter((n) => !["Cat", "Persona"].includes(n));
export const zh: Record<string, string> = {
  Afghan_hound: "阿富汗獵犬",
  Airedale: "萬能㹴",
  American_Staffordshire_terrier: "美國史塔福郡㹴",
  Australian_terrier: "澳洲㹴",
  Bedlington_terrier: "貝靈頓㹴",
  Bernese_mountain_dog: "伯恩山犬",
  Blenheim_spaniel: "布倫海姆獚犬",
  Border_collie: "邊境牧羊犬",
  Border_terrier: "邊境㹴",
  Boston_bull: "波士頓㹴",
  Brabancon_griffon: "布拉班松犬",
  Brittany_spaniel: "布列塔尼獵犬",
  Cardigan: "卡迪根威爾斯柯基犬",
  Chesapeake_Bay_retriever: "乞沙比克灣尋回犬",
  Chihuahua: "吉娃娃",
  Doberman: "杜賓犬",
  English_foxhound: "英國獵狐犬",
  English_setter: "英國雪達犬",
  English_springer: "英國史賓格犬",
  French_bulldog: "法國鬥牛犬",
  German_shepherd: "德國牧羊犬",
  "German_short-haired_pointer": "德國短毛指示犬",
  Gordon_setter: "戈登雪達犬",
  Great_Dane: "大丹犬",
  Great_Pyrenees: "大白熊犬",
  Ibizan_hound: "伊比薩獵犬",
  Irish_setter: "愛爾蘭雪達犬",
  Irish_terrier: "愛爾蘭㹴",
  Irish_water_spaniel: "愛爾蘭水獚",
  Irish_wolfhound: "愛爾蘭獵狼犬",
  Italian_greyhound: "義大利靈緹",
  Japanese_spaniel: "日本狆",
  Kerry_blue_terrier: "凱利藍㹴",
  Labrador_retriever: "拉布拉多尋回犬",
  Lakeland_terrier: "湖畔㹴",
  Leonberg: "蘭伯格犬",
  Lhasa: "拉薩犬",
  Maltese_dog: "瑪爾濟斯",
  Mexican_hairless: "墨西哥無毛犬",
  Newfoundland: "紐芬蘭犬",
  Norfolk_terrier: "諾福克㹴",
  Norwegian_elkhound: "挪威獵麋犬",
  Norwich_terrier: "諾里奇㹴",
  Old_English_sheepdog: "古代英國牧羊犬",
  Pekinese: "北京犬",
  Pembroke: "彭布羅克威爾斯柯基犬",
  Pomeranian: "博美犬",
  Rhodesian_ridgeback: "羅德西亞背脊犬",
  Rottweiler: "羅威納犬",
  Saint_Bernard: "聖伯納犬",
  Saluki: "薩路基獵犬",
  Samoyed: "薩摩耶犬",
  Scotch_terrier: "蘇格蘭㹴",
  Scottish_deerhound: "蘇格蘭獵鹿犬",
  Shetland_sheepdog: "喜樂蒂牧羊犬",
  "Shih-Tzu": "西施犬",
  Siberian_husky: "西伯利亞哈士奇",
  Staffordshire_bullterrier: "史塔福郡鬥牛㹴",
  Taiwan_dog: "台灣犬",
  Tibetan_mastiff: "藏獒",
  Tibetan_terrier: "西藏㹴",
  Weimaraner: "威瑪獵犬",
  Welsh_springer_spaniel: "威爾斯史賓格犬",
  West_Highland_white_terrier: "西高地白㹴",
  Yorkshire_terrier: "約克夏㹴",
  affenpinscher: "猴面㹴",
  basenji: "巴仙吉犬",
  basset: "巴吉度獵犬",
  beagle: "米格魯",
  borzoi: "俄羅斯獵狼犬",
  boxer: "拳師犬",
  bull_mastiff: "鬥牛獒犬",
  cairn: "凱恩㹴",
  chow: "鬆獅犬",
  clumber: "克倫伯獚",
  cocker_spaniel: "可卡犬",
  collie: "柯利牧羊犬",
  "flat-coated_retriever": "平毛尋回犬",
  giant_schnauzer: "巨型雪納瑞",
  golden_retriever: "黃金獵犬",
  groenendael: "格羅安達犬",
  keeshond: "荷蘭毛獅犬",
  kelpie: "澳洲凱爾皮犬",
  malamute: "阿拉斯加雪橇犬",
  malinois: "瑪利諾犬",
  miniature_pinscher: "迷你品",
  miniature_poodle: "迷你貴賓犬",
  miniature_schnauzer: "迷你雪納瑞",
  papillon: "蝴蝶犬",
  pug: "巴哥犬",
  schipperke: "舒柏奇犬",
  silky_terrier: "澳洲絲毛㹴",
  "soft-coated_wheaten_terrier": "軟毛麥色㹴",
  standard_poodle: "標準貴賓犬",
  standard_schnauzer: "標準雪納瑞",
  toy_poodle: "玩具貴賓犬",
  toy_terrier: "玩具㹴",
  vizsla: "維茲拉犬",
  whippet: "惠比特犬",
  "wire-haired_fox_terrier": "剛毛獵狐㹴",
};
if (dogs.some((d) => !zh[d])) throw Error("Missing label translation");
export const name = (d: string) => zh[d] || d || "未知犬種";
export const cards: Record<string, string[]> = {
  Pembroke: [
    "Pembroke Welsh Corgi",
    "英國",
    "小",
    "短腿、長身，耳尖略圓，頭部輪廓像狐狸。",
    "039g01",
  ],
  Siberian_husky: [
    "Siberian Husky",
    "美國",
    "中",
    "耳朵直立，眼形如杏仁，雙層毛搭配刷狀尾巴。",
    "270g05",
  ],
  French_bulldog: [
    "French Bulldog",
    "法國",
    "小",
    "頭寬、口鼻短，蝙蝠般的大耳朵末端圓潤。",
    "101g09",
  ],
  beagle: [
    "Beagle",
    "英國",
    "中",
    "長而低垂的圓耳貼近臉頰，尾端有醒目的白毛。",
    "161g06",
  ],
  golden_retriever: [
    "Golden Retriever",
    "英國",
    "大",
    "金色至奶油色，胸口、腿後和尾部有飾毛，耳朵下垂。",
    "111g08",
  ],
  Labrador_retriever: [
    "Labrador Retriever",
    "英國",
    "大",
    "短而密的被毛，頭骨寬闊，水獺般的粗尾往末端漸細。",
    "122g08",
  ],
  Border_collie: [
    "Border Collie",
    "英國",
    "中",
    "身形修長，耳直立或半立，有短毛和中長毛兩型。",
    "297g01",
  ],
  Samoyed: [
    "Samoyed",
    "俄羅斯北部與西伯利亞",
    "中",
    "白色系厚毛、小三角立耳，嘴角微微上揚。",
    "212g05",
  ],
  German_shepherd: [
    "German Shepherd Dog",
    "德國",
    "大",
    "口鼻呈楔形，兩耳直立朝前，尾巴濃密、微彎下垂。",
    "166g01",
  ],
  Pomeranian: [
    "Pomeranian",
    "德國",
    "小",
    "頸部鬃毛蓬鬆，耳小而尖，尾巴捲向背部。",
    "097g05",
  ],
  Chihuahua: [
    "Chihuahua",
    "墨西哥",
    "小",
    "頭頂圓如蘋果，大耳直立，有長毛和短毛兩型。",
    "218g09",
  ],
  pug: [
    "Pug",
    "中國",
    "小",
    "身形方正緊湊，口鼻短，額頭有皺褶，尾巴緊捲。",
    "253g09",
  ],
  Taiwan_dog: [
    "Taiwan Dog",
    "台灣",
    "中",
    "三角頭、薄立耳、短毛，活動時尾巴高舉如鐮刀。",
    "348g05",
  ],
};
export const ids = Object.keys(cards);
export const all = [...ids, ...dogs.filter((d) => !cards[d])];
export const english = (d: string) => cards[d]?.[0] || d.replaceAll("_", " ");
export const matches = (d: string, q: string) =>
  [name(d), english(d), d]
    .join(" ")
    .toLowerCase()
    .includes(q.trim().toLowerCase());
export function progress(rows: RecordItem[]) {
  const found = new Set(
    rows.flatMap((r) => r.boxes.map((b) => b.breed)).filter((d) => cards[d]),
  );
  const located = rows.filter((r) => r.point);
  const grid = new Map<string, number>();
  for (const { point: p } of located) {
    const key = [p!.lat, p!.lng]
      .map((n) => (Math.floor(n * 10) / 10).toFixed(1))
      .join(", ");
    grid.set(key, (grid.get(key) || 0) + 1);
  }
  const tasks: [string, string, number, number][] = [
    ["初次相遇", "收藏第一張照片", rows.length, 1],
    ["犬種達人", "發現 5 種圖鑑犬種", found.size, 5],
    ["寶島足跡", "收藏台灣犬", Number(found.has("Taiwan_dog")), 1],
    ["旅行筆記", "記錄 3 張有位置的照片", located.length, 3],
  ];
  return { found, located, grid: [...grid].sort((a, b) => b[1] - a[1]), tasks };
}
