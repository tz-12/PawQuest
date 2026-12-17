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
  Shiba: "柴犬",
  Dachshund: "臘腸犬",
  Bichon: "比熊犬",
  Japanese_spitz: "日本狐狸犬",
  Jack_Russell: "傑克羅素梗",
  Akita: "秋田犬",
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
  Shiba: [
    "Shiba Inu",
    "日本",
    "中",
    "小三角耳微向前傾，尾巴高舉捲曲或彎成鐮刀狀。常見赤色，也有黑褐色與胡麻色。",
    "257g05",
    "看臉頰和下巴的淺色毛，再比較肩高。成犬公犬約 39.5 公分，母犬約 36.5 公分，比秋田犬小。",
  ],
  Maltese_dog: [
    "Maltese",
    "地中海中部",
    "小",
    "毛細長、平直而有絲綢光澤，通常純白，耳朵下垂。黑鼻和深色眼睛在白毛間很醒目。",
    "065g09",
    "遇到剪短毛的狗狗，可看耳側新長的毛。瑪爾濟斯較直，比熊則有鬆軟的捲度。",
  ],
  toy_poodle: [
    "Toy Poodle",
    "法國",
    "小",
    "耳朵沿臉頰下垂，毛呈密捲或繩狀。玩具型的標準肩高超過 24 至 28 公分。",
    "172g09",
    "紅貴賓指毛色，泰迪熊是常見修剪造型。判斷體型要量成犬肩高，單看頭部很難區分。",
  ],
  Dachshund: [
    "Dachshund",
    "德國",
    "小",
    "胸部深、身體長，四肢短而結實。耳朵長而下垂，有短毛、長毛和剛毛三種毛型。",
    "148g04",
    "從側面看延伸的口鼻和貼近地面的胸線。FCI 用胸圍區分標準、迷你與兔型。",
  ],
  Bichon: [
    "Bichon Frisé",
    "法國、比利時",
    "小",
    "白色細毛捲成鬆鬆的小螺旋，黑色鼻子圓潤。尾巴向背上方彎成弧線。",
    "215g09",
    "圓球頭常來自修剪。觀察沒特別修剪的身體毛和耳毛，比看臉的輪廓更有幫助。",
  ],
  miniature_schnauzer: [
    "Miniature Schnauzer",
    "德國",
    "小",
    "眉毛濃密，下巴留有明顯的鬍鬚，V 形耳向前折。成犬肩高約 30 至 35 公分。",
    "183g02",
    "毛色有椒鹽、黑、黑銀及白色。和標準雪納瑞比較時，肩高比鬍鬚長度更可靠。",
  ],
  "Shih-Tzu": [
    "Shih Tzu",
    "西藏（中國）",
    "小",
    "頭圓而寬，口鼻短，鼻樑周圍的毛向外生長。耳毛長，尾巴有豐厚飾毛並向背上彎。",
    "208g09",
    "從側面觀察眼睛到鼻頭的距離。綁髮或剪短都會改變臉部外觀。",
  ],
  Yorkshire_terrier: [
    "Yorkshire Terrier",
    "英國",
    "小",
    "小巧的 V 形立耳，毛質細、直而光滑。成犬背部常呈深鋼藍色，頭部和腿為棕褐色。",
    "086g03",
    "觀察頭部與背毛的顏色分界，修剪後仍可從耳形和毛質找線索。",
  ],
  miniature_poodle: [
    "Miniature Poodle",
    "法國",
    "小",
    "捲毛濃密有彈性，口鼻較長，耳朵垂在臉側。迷你型的標準肩高超過 28 至 35 公分。",
    "172g09",
    "外形比例與玩具型相近。測量肩高時，讓狗自然站立，從地面量到肩胛最高處。",
  ],
  standard_poodle: [
    "Standard Poodle",
    "法國",
    "大",
    "身形修長，口鼻輪廓筆直，垂耳覆蓋波浪狀長毛。標準型肩高超過 45 至 60 公分。",
    "172g09",
    "FCI 另列肩高超過 35 至 45 公分的中型貴賓，本模型沒有該分類。",
  ],
  standard_schnauzer: [
    "Standard Schnauzer",
    "德國",
    "中",
    "身長與肩高相近，外層毛粗硬，眉毛和鬍鬚突出。肩高約 45 至 50 公分。",
    "182g02",
    "常見純黑或椒鹽色。與迷你型相比，成犬體格較高大，兩者都有矩形頭部。",
  ],
  Shetland_sheepdog: [
    "Shetland Sheepdog",
    "英國",
    "中",
    "頭部細長如鈍楔，耳根立起，耳尖向前折。頸部有豐厚鬃毛，尾巴長而低垂。",
    "088g01",
    "可觀察耳尖與頸部的毛領。常見黃褐、三色和藍隕石等毛色。",
  ],
  papillon: [
    "Papillon",
    "法國、比利時",
    "小",
    "雙耳向兩側斜上方伸展，邊緣長飾毛像蝶翼。身體以白色為底，尾巴有長飾毛。",
    "077g09",
    "蝴蝶犬的耳廓有明顯飾毛。若只有大立耳，也可以比較長毛吉娃娃的圓頭與短口鼻。",
  ],
  West_Highland_white_terrier: [
    "West Highland White Terrier",
    "英國",
    "小",
    "小而尖的耳朵直立，黑色鼻子配白色粗硬外毛。身形緊湊，尾巴直而有力。",
    "085g03",
    "和同樣白色的瑪爾濟斯比一比，留意立耳以及較粗硬的外層毛。",
  ],
  chow: [
    "Chow Chow",
    "中國",
    "中",
    "耳朵小而厚，口鼻寬，舌頭呈藍黑色。長毛型頸部有獅鬃般的毛，也有短毛型。",
    "205g05",
    "從側面看高位尾巴貼向背部，別只看蓬鬆的毛量。",
  ],
  malamute: [
    "Alaskan Malamute",
    "美國",
    "大",
    "骨架厚實，頭寬，耳朵相對小且分得較開。眼睛呈棕色，尾巴像羽毛般向背部上方彎起。",
    "243g05",
    "和哈士奇比較時，可一起看耳距、頭寬與骨架，別單憑臉上的面罩花紋判斷。",
  ],
  Japanese_spitz: [
    "Japanese Spitz",
    "日本",
    "小",
    "直立的純白外毛在頸部形成毛領，口鼻漸尖，耳小而直立，尾巴有蓬鬆長毛。",
    "262g05",
    "公犬肩高約 30 至 38 公分，母犬略小。與薩摩耶比較時，可留意體格與口鼻寬度。",
  ],
  Jack_Russell: [
    "Jack Russell Terrier",
    "英格蘭，於澳洲發展",
    "小",
    "以白色為主，帶黑色或棕色斑塊。耳朵向前折或下垂，身體略長於肩高。",
    "345g03",
    "有平毛、粗毛和介於兩者間的毛型。理想肩高約 25 至 30 公分。",
  ],
  Akita: [
    "Akita",
    "日本",
    "大",
    "頭寬、骨架厚，三角耳厚而微向前傾，粗尾捲在背上。毛色包含赤、虎斑及白色等。",
    "255g05",
    "與柴犬對照時要注意比例。成犬公犬肩高約 67 公分，母犬約 61 公分。",
  ],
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
export const trackable = ids.filter((id) => dogs.includes(id));
const aliases: Record<string, string> = {
  Taiwan_dog: "臺灣犬 台灣土狗 臺灣土狗",
  Shiba: "日本柴犬 柴柴",
  Dachshund: "長毛臘腸 臘腸狗",
  Bichon: "捲毛比熊 Bichon Frise",
  Maltese_dog: "馬爾濟斯 瑪爾吉斯",
  Shetland_sheepdog: "喜樂蒂 謝德蘭牧羊犬",
  German_shepherd: "德國狼犬 德牧",
  French_bulldog: "法鬥 法牛",
  beagle: "比格犬",
  Pembroke: "柯基 科基",
  Labrador_retriever: "拉拉 拉布拉多",
  West_Highland_white_terrier: "西高地白梗",
  Yorkshire_terrier: "約克夏梗",
  pug: "八哥犬",
  Japanese_spitz: "日本尖嘴犬 銀狐犬",
  Siberian_husky: "西伯利亞雪橇犬 二哈",
};
export const all = [...ids, ...dogs.filter((d) => !cards[d])];
export const english = (d: string) => cards[d]?.[0] || d.replaceAll("_", " ");
export const matches = (d: string, q: string) =>
  [
    name(d),
    english(d),
    d,
    aliases[d],
    d.endsWith("_poodle") ? "紅貴賓 泰迪 貴賓狗" : "",
  ]
    .join(" ")
    .toLowerCase()
    .includes(q.trim().toLowerCase());
export function progress(rows: RecordItem[]) {
  const found = new Set(
    rows
      .flatMap((r) => r.boxes.map((b) => b.breed))
      .filter((d) => trackable.includes(d)),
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
