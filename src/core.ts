import names from "./names.json";
import { openDB } from "idb";
import { encrypt, decrypt, type Account } from "./Account";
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
  placeName?: string;
  boxes: Box[];
};
export const empty = (): Box => ({ raw: "", breed: "", score: 0, rect: [] });
export const database = (account?: Account) =>
  openDB(account ? "pawquest-user-" + account.id : "pawquest-observations", 2, {
    upgrade(db, oldVersion) {
      if (oldVersion < 1) db.createObjectStore("photos", { keyPath: "id" });
      if (oldVersion < 2) db.createObjectStore("icons", { keyPath: "breed" });
    },
  });
export type IconChoice = { breed: string; photoId: string };
export const containsBreed = (r: RecordItem, breed: string) =>
  r.boxes.some((box) => box.breed === breed);

export async function setIcon(
  account: Account | undefined,
  breed: string,
  photoId?: string,
) {
  const db = await database(account);
  try {
    // Web Crypto must finish before opening the write transaction.
    const snapshot =
      account && photoId ? await db.get("photos", photoId) : undefined;
    const decoded =
      snapshot && account
        ? await decrypt(account, snapshot.id, snapshot)
        : undefined;
    const tx = db.transaction(["photos", "icons"], "readwrite");
    const icons = tx.objectStore("icons");
    if (photoId) {
      const photo = await tx.objectStore("photos").get(photoId);
      if (
        !photo ||
        (account && (!decoded || photo.revision !== snapshot.revision)) ||
        !containsBreed(decoded ?? photo, breed)
      )
        throw Error("Photo unavailable");
      await icons.put({ breed, photoId });
    } else await icons.delete(breed);
    await tx.done;
  } finally {
    db.close();
  }
}

export async function savePhoto(
  account: Account | undefined,
  photo: RecordItem,
  remove: boolean,
) {
  const stored =
    account && !remove
      ? {
          id: photo.id,
          revision: crypto.randomUUID(),
          ...(await encrypt(account, photo.id, photo)),
        }
      : photo;
  const db = await database(account);
  try {
    const tx = db.transaction(["photos", "icons"], "readwrite");
    const photos = tx.objectStore("photos"),
      icons = tx.objectStore("icons");
    const choices: IconChoice[] = await icons.getAll();
    for (const { breed, photoId } of choices) {
      if (photoId === photo.id && (remove || !containsBreed(photo, breed)))
        await icons.delete(breed);
    }
    if (remove) await photos.delete(photo.id);
    else await photos.put(stored);
    await tx.done;
  } finally {
    db.close();
  }
}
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
    "從側面看腿長和身長，再從正面看耳尖。和卡迪根柯基比較時，彭布羅克的耳朵通常較小。",
  ],
  Siberian_husky: [
    "Siberian Husky",
    "美國",
    "中",
    "耳朵直立，眼形如杏仁，雙層毛搭配刷狀尾巴。",
    "270g05",
    "和阿拉斯加雪橇犬一起比較時，留意較輕巧的體態和較靠近頭頂的耳朵。眼睛顏色並非唯一線索。",
  ],
  French_bulldog: [
    "French Bulldog",
    "法國",
    "小",
    "頭寬、口鼻短，蝙蝠般的大耳朵末端圓潤。",
    "101g09",
    "和巴哥犬一樣有短口鼻，可先看耳朵。法鬥的耳朵直立，巴哥犬的耳朵則向前或向後折。",
  ],
  beagle: [
    "Beagle",
    "英國",
    "中",
    "長而低垂的圓耳貼近臉頰，尾端有醒目的白毛。",
    "161g06",
    "和巴吉度獵犬相比，米格魯的腿相對較長。從側面看胸口離地的高度，比只看毛色容易區分。",
  ],
  golden_retriever: [
    "Golden Retriever",
    "英國",
    "大",
    "金色至奶油色，胸口、腿後和尾部有飾毛，耳朵下垂。",
    "111g08",
    "奶油色個體容易和黃色拉布拉多混淆。先看前腿後緣和尾巴下側是否有一排較長的飾毛。",
  ],
  Labrador_retriever: [
    "Labrador Retriever",
    "英國",
    "大",
    "短而密的被毛，頭骨寬闊，水獺般的粗尾往末端漸細。",
    "122g08",
    "遇到黑色個體時，可和平毛尋回犬比較。拉布拉多尾根粗，尾巴下方沒有長長的飾毛。",
  ],
  Border_collie: [
    "Border Collie",
    "英國",
    "中",
    "身形修長，耳直立或半立，有短毛和中長毛兩型。",
    "297g01",
    "除了常見的黑白色，也有其他毛色。若照片只拍到臉，可再看全身比例和兩耳自然放鬆時的角度。",
  ],
  Samoyed: [
    "Samoyed",
    "俄羅斯北部與西伯利亞",
    "中",
    "白色系厚毛、小三角立耳，嘴角微微上揚。",
    "212g05",
    "和白色的日本狐狸犬比較時，可找有比例尺的全身照。成年薩摩耶犬通常更高大，單看白色蓬毛很難判別。",
  ],
  German_shepherd: [
    "German Shepherd Dog",
    "德國",
    "大",
    "口鼻呈楔形，兩耳直立朝前，尾巴濃密、微彎下垂。",
    "166g01",
    "和瑪利諾犬比較時，從側面看肩部到臀部的距離。德國牧羊犬的身長通常明顯大於肩高。",
  ],
  Pomeranian: [
    "Pomeranian",
    "德國",
    "小",
    "頸部鬃毛蓬鬆，耳小而尖，尾巴捲向背部。",
    "097g05",
    "修剪成圓臉後，耳尖可能藏在毛裡。可再看尾巴是否高高捲在背上，以及頸部毛量。",
  ],
  Chihuahua: [
    "Chihuahua",
    "墨西哥",
    "小",
    "頭頂圓如蘋果，大耳直立，有長毛和短毛兩型。",
    "218g09",
    "長毛型和博美犬都可能有蓬鬆尾毛。從正面看，吉娃娃的耳朵相對頭部更大，額頭也更圓。",
  ],
  pug: [
    "Pug",
    "中國",
    "小",
    "身形方正緊湊，口鼻短，額頭有皺褶，尾巴緊捲。",
    "253g09",
    "和法國鬥牛犬比較時，找向下折的小耳朵，再看臀部上方緊捲的尾巴。",
  ],
  Taiwan_dog: [
    "Taiwan Dog",
    "台灣",
    "中",
    "三角頭、薄立耳、短毛，活動時尾巴高舉如鐮刀。",
    "348g05",
    "拍到側身時，可同時觀察耳形、短毛和活動時的尾巴弧度。混種犬也可能有相似外觀，僅憑照片無法確認血統。",
  ],
  Doberman: [
    "Dobermann",
    "德國",
    "大",
    "頭部從上方看呈長楔形，頸部修長，四肢結實。黑色或褐色短毛上有清楚的鏽紅色斑。",
    "143g02",
    "自然耳向下折，耳緣貼近臉頰。和羅威納犬相比，口鼻較長、腰線更明顯。",
  ],
  Rottweiler: [
    "Rottweiler",
    "德國",
    "大",
    "頭骨寬，三角形垂耳向前貼近臉頰。黑色被毛在眉上、口鼻兩側、胸前及腿部有棕褐斑。",
    "147g02",
    "從正面看頭寬與胸寬，從側面看厚實的軀幹。別只靠黑色與棕色的配色判斷。",
  ],
  Bernese_mountain_dog: [
    "Bernese Mountain Dog",
    "瑞士",
    "大",
    "黑色長毛配棕褐色眉斑，白色鼻線沿口鼻延伸。胸前通常有寬闊的白色斑紋。",
    "045g02",
    "和聖伯納犬相比，先看背部是否以黑色為主，再看臉頰與四肢的棕色區塊。",
  ],
  Saint_Bernard: [
    "Saint Bernard",
    "瑞士",
    "大",
    "頭大而寬，額溝明顯，上唇厚且下垂。底毛色為白色，身上有大小不一的紅棕色斑塊。",
    "061g02",
    "有短毛與長毛兩型。觀察厚實口鼻和寬額頭，毛長只能當作輔助。",
  ],
  Newfoundland: [
    "Newfoundland",
    "加拿大",
    "大",
    "體格厚實，頭寬，耳朵相對小而下垂。雙層毛濃密，趾間有蹼，尾巴粗壯。",
    "050g02",
    "除了純黑色，也有褐色及黑白色。可從側面觀察寬深的口鼻和厚實前胸。",
  ],
  Great_Pyrenees: [
    "Pyrenean Mountain Dog",
    "法國",
    "大",
    "白色長毛在頸肩形成毛領，小三角耳下垂。耳側、頭部或尾根可見灰色或淺黃斑。",
    "137g02",
    "常見別名是大白熊。與薩摩耶比較時，先看下垂的耳朵，再留意後腿的雙狼爪。",
  ],
  Great_Dane: [
    "Great Dane",
    "德國",
    "大",
    "四肢高長，頸部修長，側看頭部呈長方形。耳朵自然下垂，毛短而貼身。",
    "235g02",
    "可見黃褐、虎斑、藍灰、黑或黑白花色。從側面觀察長口鼻與明顯的額段。",
  ],
  boxer: [
    "Boxer",
    "德國",
    "大",
    "口鼻短而寬，下顎向前突出，額頭與口鼻交界明顯。短毛多為黃褐或虎斑，臉部有黑色面罩。",
    "144g02",
    "和法國鬥牛犬比較時，可留意較高的腿、近方形的身軀和自然下折的耳朵。",
  ],
  Boston_bull: [
    "Boston Terrier",
    "美國",
    "小",
    "頭部近方形，立耳尖小，短吻。黑色、海豹色或虎斑毛搭配白色鼻線與白胸。",
    "140g09",
    "和法國鬥牛犬對照時，看耳尖是否較尖、四肢是否較修長，別只看白色斑紋。",
  ],
  miniature_pinscher: [
    "Miniature Pinscher",
    "德國",
    "小",
    "身形小巧，短毛光滑，頭部修長。耳朵可直立或向前折，毛色有紅色系及黑褐色。",
    "185g02",
    "又稱迷你杜賓。與吉娃娃相比，頭頂較平，口鼻輪廓較長，並可留意高抬腿的步態。",
  ],
  Japanese_spaniel: [
    "Japanese Chin",
    "日本",
    "小",
    "頭寬而圓，口鼻短，耳朵下垂且有長飾毛。白底毛配黑色或紅色斑，尾羽彎向背部。",
    "206g09",
    "從正面看眼距、鼻頭高度和額頭白線。與北京犬比較時，可觀察更輕巧的身形。",
  ],
  Pekinese: [
    "Pekingese",
    "中國",
    "小",
    "臉寬、口鼻短，頸部有明顯鬃毛。心形耳貼近臉側，前胸寬，四肢較短。",
    "207g09",
    "也稱京巴犬。從側面看低矮身形，走動時前軀會有輕微搖擺。",
  ],
  cairn: [
    "Cairn Terrier",
    "英國",
    "小",
    "小尖耳直立，被毛粗硬而蓬鬆。眉毛明顯，耳朵和口鼻周圍常比身體毛色深。",
    "004g03",
    "毛色可為麥色、灰、紅或虎斑等。比起蘇格蘭梗，頭部較短，口鼻也更緊湊。",
  ],
  Scotch_terrier: [
    "Scottish Terrier",
    "英國",
    "小",
    "耳尖直立，眉毛與鬍鬚濃密，頭部相對身體較長。短腿、胸深，尾巴向上。",
    "073g03",
    "除了黑色也有麥色和虎斑。與雪納瑞相比，可留意低矮的身軀和自然豎立的尖耳。",
  ],
  silky_terrier: [
    "Australian Silky Terrier",
    "澳洲",
    "小",
    "藍色和棕褐色的細長直毛沿背部中線分開，耳朵小而直立，頭頂毛色較淺。",
    "236g03",
    "與約克夏梗相似。觀察自然毛長時，澳洲絲毛梗身側的毛通常仍能露出腳掌。",
  ],
  Lhasa: [
    "Lhasa Apso",
    "西藏（中國）",
    "小",
    "長而直的外毛從背部中線向兩側垂下，耳朵與尾巴有豐厚飾毛，尾巴高舉過背。",
    "227g09",
    "和西施犬比較時，從側面看口鼻。拉薩犬的鼻頭到眼睛之間通常較長。",
  ],
  collie: [
    "Rough Collie",
    "英國",
    "大",
    "頭部呈修長的鈍楔形，耳尖向前折，頸胸毛領豐厚。常見黃褐白、三色及藍隕石毛色。",
    "156g01",
    "此卡介紹長毛柯利犬。和喜樂蒂牧羊犬外形相近，最好搭配成犬肩高與身形比例比較。",
  ],
  Cardigan: [
    "Cardigan Welsh Corgi",
    "英國",
    "小",
    "腿短身長，耳朵大而直立，耳尖圓。尾巴像狐狸尾般長，休息時低垂。",
    "038g01",
    "和彭布羅克柯基相比，耳朵通常更大、耳尖更圓。兩者都可能有長尾，避免只看尾長。",
  ],
  giant_schnauzer: [
    "Giant Schnauzer",
    "德國",
    "大",
    "頭部長而結實，V 形耳向前折。外毛粗硬，濃眉和硬鬍鬚形成清楚的臉部輪廓。",
    "181g02",
    "成犬肩高約 60 至 70 公分。與標準型及迷你型比例接近，照片中有參照物時更好區分。",
  ],
  Old_English_sheepdog: [
    "Old English Sheepdog",
    "英國",
    "大",
    "頭部方闊，毛量豐厚且蓬鬆。頭頸和前肢多為白色，後半身呈灰色或藍灰色。",
    "016g01",
    "也叫古代牧羊犬。側面可見腰部略高於肩部，毛質粗而蓬鬆，與緊密的小捲毛不同。",
  ],
  Afghan_hound: [
    "Afghan Hound",
    "阿富汗",
    "大",
    "臉部毛短，口鼻細長，頭頂與低垂的耳朵披著絲質長毛。背部成熟後形成一片較短的鞍狀毛。",
    "228g10",
    "和薩路基獵犬比較時，注意四肢是否也覆蓋長毛，以及尾尖是否捲成小環。",
  ],
  Airedale: [
    "Airedale Terrier",
    "英國",
    "大",
    "長方形頭部配上濃密鬍鬚，耳朵呈 V 形向側面折。背部多黑色或灰黑色，頭和腿為棕色。",
    "007g03",
    "也稱艾爾谷㹴。與湖畔㹴同樣有粗硬毛和折耳，成年萬能㹴的肩高明顯較高。",
  ],
  American_Staffordshire_terrier: [
    "American Staffordshire Terrier",
    "美國",
    "中",
    "兩頰肌肉突出，頭寬、前胸深，毛短而有光澤。自然耳常呈玫瑰耳或半立耳。",
    "286g03",
    "與史塔福郡鬥牛㹴外形相似。可對照身高與胸寬，單看頭部很難分辨。",
  ],
  Australian_terrier: [
    "Australian Terrier",
    "澳洲",
    "小",
    "耳朵尖小直立，頭頂有一撮較柔軟的毛，頸胸有明顯毛領。可見藍棕色、沙色或紅色。",
    "008g03",
    "與澳洲絲毛㹴相比，留意外層毛是否粗硬蓬鬆，以及口鼻周圍較短的毛。",
  ],
  Bedlington_terrier: [
    "Bedlington Terrier",
    "英國",
    "中",
    "頭頂蓬鬆，側看額頭到鼻端連成弧線。薄垂耳末端有一小撮絲毛，腰部上拱。",
    "009g03",
    "像小羊的輪廓會受美容影響。可搭配梨形頭部與耳尖的毛穗觀察。",
  ],
  Blenheim_spaniel: [
    "Cavalier King Charles Spaniel (Blenheim)",
    "英國",
    "小",
    "珍珠白底毛上有栗紅色斑塊，耳長而有飾毛，眼睛大而深色，臉中央留有白色分界。",
    "136g09",
    "布倫海姆是查理王小獵犬的一種花色。本卡以騎士查理王小獵犬為例，頭頂的栗色小斑並非每隻都有。",
  ],
  Border_terrier: [
    "Border Terrier",
    "英國",
    "小",
    "頭形像水獺，兩耳之間較寬，口鼻短而有力。耳朵小且向前折，外毛粗硬。",
    "010g03",
    "比較梗犬時，先看頭部的寬窄，再看鼻端。牠的吻部不像剛毛獵狐㹴那麼修長。",
  ],
  Brabancon_griffon: [
    "Petit Brabançon",
    "比利時",
    "小",
    "頭部相對身體大，口鼻很短，鼻頭位置高，眼睛圓且分得開。短而平順的臉毛讓表情很清楚。",
    "082g09",
    "和布魯塞爾格里芬犬同屬比利時小型伴侶犬，布拉班松犬沒有同樣的長鬍鬚。",
  ],
  Brittany_spaniel: [
    "Brittany",
    "法國",
    "中",
    "身形接近方形，耳朵高位、短而呈三角形。白底可搭配橘色、黑色或褐色斑塊，四肢有輕薄飾毛。",
    "095g07",
    "與史賓格犬對照，可先看耳朵的長度與位置。部分個體天生短尾。",
  ],
  Chesapeake_Bay_retriever: [
    "Chesapeake Bay Retriever",
    "美國",
    "大",
    "毛色從深褐、草黃到枯草色。胸部寬深，眼睛偏黃或琥珀色，肩、頸和背部的短毛略呈波浪。",
    "263g08",
    "與巧克力色拉布拉多比較，留意背毛的波紋，頭部與腿上的毛則較平順。",
  ],
  English_foxhound: [
    "English Foxhound",
    "英國",
    "大",
    "短毛貼身，耳朵貼著頭部下垂。背部平直，胸深、腿長，尾巴高舉但不捲到背上。",
    "159g06",
    "三色個體容易讓人想到米格魯。觀察全身時，可對照成年犬的肩高與腿部比例。",
  ],
  English_setter: [
    "English Setter",
    "英國",
    "大",
    "頭部修長，耳朵低垂，白底毛上常散布細小色點。腿後與尾巴下方有柔順的長飾毛。",
    "002g07",
    "常見斑點有黑、橘及肝褐色。留意分散的小斑點與整片色塊的差別。",
  ],
  English_springer: [
    "English Springer Spaniel",
    "英國",
    "中",
    "寬長的垂耳貼著臉頰，胸前和四肢有飾毛。常見肝褐白或黑白花色，也可帶棕色斑。",
    "125g08",
    "與威爾斯史賓格犬相比，先看毛色，再看耳朵是否較長而寬。",
  ],
  "German_short-haired_pointer": [
    "German Shorthaired Pointer",
    "德國",
    "大",
    "身形結實，口鼻長，耳朵寬而平貼。毛短且密，常見褐色、黑色，或與白毛混合的細斑。",
    "119g07",
    "有斑點的個體可和英國雪達犬比耳緣、腿後與尾巴，短毛指示犬沒有長飾毛。",
  ],
  Gordon_setter: [
    "Gordon Setter",
    "英國",
    "大",
    "黑色長毛帶明顯棕褐斑，眉上、口鼻兩側和四肢尤其醒目。耳朵低垂，尾巴有長飾毛。",
    "006g07",
    "和伯恩山犬比，注意頭部較修長，胸前通常不會出現大片白色。",
  ],
  Ibizan_hound: [
    "Ibizan Hound",
    "西班牙巴利亞利群島",
    "大",
    "耳朵很大，能靈活轉向，口鼻窄長，眼睛呈淺琥珀色。可見白色、紅色或紅白相間。",
    "089g05",
    "除了短毛也有粗毛與長毛型。看側面時，肉色鼻頭與修長頭形是實用線索。",
  ],
  Irish_setter: [
    "Irish Red Setter",
    "愛爾蘭",
    "大",
    "全身多為濃郁栗紅色，頭和腿前方毛短。低垂耳朵、胸腹與尾巴有絲質長飾毛。",
    "120g07",
    "與金色長毛尋回犬相比，可看毛色是否偏深紅，以及頭部是否較窄長。",
  ],
  Irish_terrier: [
    "Irish Terrier",
    "愛爾蘭",
    "中",
    "披著紅色、紅麥色或黃紅色粗毛，小巧的 V 形耳向前折，下巴有明顯鬍鬚。",
    "139g03",
    "和萬能㹴比較時，留意身軀是否為連續的暖色，沒有深色鞍狀背毛。",
  ],
  Irish_water_spaniel: [
    "Irish Water Spaniel",
    "愛爾蘭",
    "大",
    "深肝褐色密捲毛覆蓋身軀，頭頂有垂向額前的捲毛，口鼻平滑，長耳也覆滿捲毛。",
    "124g08",
    "尾根有捲毛，後段卻短而平滑，這條細長的尾巴是與貴賓犬區分的好線索。",
  ],
  Irish_wolfhound: [
    "Irish Wolfhound",
    "愛爾蘭",
    "大",
    "身高突出，頭長、口鼻有力，眉上與下巴的粗毛特別明顯。耳朵小，靜止時向後折。",
    "160g10",
    "與蘇格蘭獵鹿犬比較時，可留意身形是否更厚實，並以有比例參照的全身照輔助。",
  ],
  Italian_greyhound: [
    "Italian Greyhound",
    "義大利",
    "小",
    "身形細緻，頭窄長，耳小而向後折，短毛細滑。胸深、腹線上收，四肢修長。",
    "200g10",
    "和惠比特犬輪廓相似，成年肩高通常只有 32 至 38 公分。沒有大小參照時容易混淆。",
  ],
  Kerry_blue_terrier: [
    "Kerry Blue Terrier",
    "愛爾蘭",
    "中",
    "柔軟的波浪毛可呈不同深淺的藍灰色。頭部修長，臉上有鬍鬚，耳朵向前或貼近兩側。",
    "003g03",
    "幼犬可能仍是黑色。判讀照片時，應同時看年齡、毛質與耳形。",
  ],
  Lakeland_terrier: [
    "Lakeland Terrier",
    "英國",
    "小",
    "身軀緊湊，頭頂平坦，耳朵小而向前折。外毛粗硬，口鼻周圍的長毛形成方整輪廓。",
    "070g03",
    "部分個體也有深色背毛。和萬能㹴相比，成犬肩高通常不超過 37 公分。",
  ],
  Leonberg: [
    "Leonberger",
    "德國",
    "大",
    "金黃至紅褐色長毛配黑色面罩，耳朵下垂。頸胸有豐厚毛領，成年公犬尤其明顯。",
    "145g02",
    "看黑色面罩和耳朵，再比對身上的暖色長毛。尾巴毛量豐厚，休息時低垂。",
  ],
  Mexican_hairless: [
    "Xoloitzcuintli",
    "墨西哥",
    "中",
    "無毛型皮膚平滑，耳朵寬大直立，頭頂、腳和尾端偶見少量短毛。此犬種也有被毛型。",
    "234g05",
    "分迷你、中型和標準三種尺寸，本卡體型為概略分類。模型標籤主要指無毛外觀。",
  ],
  Norfolk_terrier: [
    "Norfolk Terrier",
    "英國",
    "小",
    "腿短、身形結實，粗硬直毛貼著身體。耳朵呈 V 形，末端略圓，向前下垂。",
    "272g03",
    "和諾里奇㹴最容易辨認的差異在耳朵，諾福克㹴垂耳，諾里奇㹴立耳。",
  ],
  Norwegian_elkhound: [
    "Norwegian Elkhound Grey",
    "挪威",
    "中",
    "灰色濃密被毛配深色口鼻，耳朵小而高聳。身體接近方形，尾巴緊捲在背上。",
    "242g05",
    "本卡介紹灰色型。從側面看，可留意肩後較淺的帶狀毛色和深色耳尖。",
  ],
  Norwich_terrier: [
    "Norwich Terrier",
    "英國",
    "小",
    "耳朵直立，耳尖略尖，兩耳間距寬。身體短而結實，頸部的粗硬毛形成一圈毛領。",
    "072g03",
    "和諾福克㹴相比，最明顯的是立耳。若耳朵因動作向後貼，可等牠專注時再看。",
  ],
  Rhodesian_ridgeback: [
    "Rhodesian Ridgeback",
    "非洲南部",
    "大",
    "短毛呈淺麥色至紅麥色，胸深、四肢有力，耳朵垂在臉頰旁。背部有一道逆向生長的毛脊。",
    "146g06",
    "從肩後沿背部看向臀部，毛脊往後逐漸變窄。正面照通常看不到這個特徵。",
  ],
  Saluki: [
    "Saluki",
    "中東",
    "大",
    "頭部狹長，頸部纖細，胸深而腰腹上提。垂耳貼近頭部，飾毛型的耳朵和尾部有絲狀長毛。",
    "269g10",
    "也有全身短毛的平毛型。和阿富汗獵犬比較時，可看軀幹兩側是否也披著長毛。",
  ],
  Scottish_deerhound: [
    "Deerhound",
    "英國",
    "大",
    "四肢修長，胸深、腰部略拱，身披粗硬蓬鬆的毛。頭部狹長，耳朵小而向後折。",
    "164g10",
    "和愛爾蘭獵狼犬相比，可留意較輕巧的骨架和細長的口鼻，單看灰毛鬍鬚很難區分。",
  ],
  Staffordshire_bullterrier: [
    "Staffordshire Bull Terrier",
    "英國",
    "中",
    "短毛緊貼身體，頭部寬、臉頰肌肉明顯，口鼻較短。耳朵向後折或半立，前胸開闊。",
    "076g03",
    "和美國史塔福郡㹴相比，成犬通常較矮，肩高約 36 至 41 公分。近拍臉部不易判斷比例。",
  ],
  Tibetan_mastiff: [
    "Tibetan Mastiff",
    "西藏（中國）",
    "大",
    "頭部寬厚，三角形垂耳貼近頭側。頸肩長毛形成鬃毛，活動時蓬鬆的尾巴捲向背上。",
    "230g02",
    "換毛季的毛領可能比較薄。可同時看寬厚的口鼻、沉穩的體態和尾巴姿勢。",
  ],
  Tibetan_terrier: [
    "Tibetan Terrier",
    "西藏（中國）",
    "中",
    "雙層長毛自然垂落，臉上有鬍鬚和覆向前額的長毛。身形近方，尾巴捲在背上。",
    "209g09",
    "和拉薩犬相比，腿較長，腳掌寬大而圓。雖然英文名帶 Terrier，FCI 將牠列在伴侶犬組。",
  ],
  Weimaraner: [
    "Weimaraner",
    "德國",
    "大",
    "毛色從銀灰到鼠灰，耳朵寬長、末端圓，垂在臉側。幼犬眼睛常呈藍色，長大後多為琥珀色。",
    "099g07",
    "除常見的短毛型，也有長毛型。比較維茲拉犬時，先看灰色與金鏽色的差異。",
  ],
  Welsh_springer_spaniel: [
    "Welsh Springer Spaniel",
    "英國",
    "中",
    "紅白相間的被毛平直柔滑，耳朵垂下，末端像葉片。胸腹和四肢後側有飾毛。",
    "126g08",
    "英國史賓格犬常見黑白或肝色配白。威爾斯史賓格犬的紅白配色和較小的耳朵可一起觀察。",
  ],
  affenpinscher: [
    "Affenpinscher",
    "德國",
    "小",
    "黑色粗毛在臉部向外豎起，眉毛濃密，鬍鬚環繞短口鼻。眼睛深而圓，身形小巧。",
    "186g02",
    "和迷你雪納瑞相比，口鼻更短，臉部輪廓較圓，頭頂與雙頰的毛也較蓬。",
  ],
  basenji: [
    "Basenji",
    "非洲中部",
    "中",
    "身形輕巧，尖耳直立，警覺時額頭出現細皺紋。尾根位置高，尾巴緊捲並靠向一側。",
    "043g05",
    "注意額頭、白色腳掌和白尾尖。除紅白色外，也有黑白、三色及虎斑等毛色。",
  ],
  basset: [
    "Basset Hound",
    "英國",
    "中",
    "身長腿短，骨架厚實，頭側皮膚鬆軟。長耳位置低，耳端向內微捲，口鼻深長。",
    "163g06",
    "和米格魯相比，胸口更接近地面，耳朵也更長。從側面看腿長和身長最清楚。",
  ],
  borzoi: [
    "Borzoi",
    "俄羅斯",
    "大",
    "頭部狹長，額頭到鼻樑的轉折很淺。身形高挑，腰背呈弧形，柔軟的波浪毛沿身體垂下。",
    "193g10",
    "和薩路基獵犬比較時，看身體兩側的波浪長毛，以及靠近頸部、向後摺的小耳朵。",
  ],
  bull_mastiff: [
    "Bullmastiff",
    "英國",
    "大",
    "頭部寬而方，口鼻短厚，深色面罩延伸到眼周。耳朵呈 V 形下垂，短毛可見黃褐、紅或虎斑色。",
    "157g02",
    "和拳師犬比較時，留意更厚重的軀幹和寬闊胸部。兩者都可能有黑色面罩。",
  ],
  clumber: [
    "Clumber Spaniel",
    "英國",
    "大",
    "身體長而厚實，腿較短，頭寬、口鼻方。毛色以白色為主，頭部和耳側常有檸檬色或橘色斑。",
    "109g08",
    "和其他獚犬相比，從側面看身體較低，骨架厚重，背部平直，身上的色塊通常較少。",
  ],
  "flat-coated_retriever": [
    "Flat-Coated Retriever",
    "英國",
    "大",
    "頭部修長，額鼻轉折平緩。全身為黑色或肝色，毛髮平順有光澤，腿後和尾部有飾毛。",
    "121g08",
    "同樣是黑色尋回犬，可看尾巴和腿後。拉布拉多的尾毛短密，平毛尋回犬則有長飾毛。",
  ],
  groenendael: [
    "Belgian Shepherd Dog (Groenendael)",
    "比利時",
    "大",
    "全身以黑色長毛為主，臉部和耳外側毛較短。三角耳直立，頸部毛領和尾毛豐厚。",
    "015g01",
    "這是比利時牧羊犬的黑色長毛型。同一標準下的瑪利諾犬為短毛，臉上有深色面罩。",
  ],
  keeshond: [
    "Keeshond (Wolfspitz)",
    "德國",
    "中",
    "銀灰色長毛帶黑色毛尖，頸胸有厚毛領。眼角延伸到耳根的深色細線，像眼鏡的鏡腳。",
    "097g05",
    "和挪威獵麋犬比較時，可看眼周紋路、蓬鬆的頸毛和背上的長尾毛。",
  ],
  kelpie: [
    "Australian Kelpie",
    "澳洲",
    "中",
    "雙耳直立，末端尖，身形靈活，身長略大於肩高。外毛短而貼身，尾毛較豐厚。",
    "293g01",
    "除了黑褐色，也有純黑、紅色等毛色。和邊境牧羊犬比較時可一併看耳形與被毛長度。",
  ],
  malinois: [
    "Belgian Shepherd Dog (Malinois)",
    "比利時",
    "大",
    "短毛呈黃褐色，毛尖帶黑，口鼻和眼周有黑色面罩。耳朵直立呈三角形，身形接近方形。",
    "015g01",
    "屬比利時牧羊犬的短毛型。和德國牧羊犬相比，軀幹通常較短，側面比例接近正方形。",
  ],
  schipperke: [
    "Schipperke",
    "比利時",
    "小",
    "小型黑色牧羊犬，頭呈楔形，耳朵小而尖。頸胸的長毛形成厚毛領，後腿有蓬鬆的褲毛。",
    "083g01",
    "從側面看，肩頸毛量明顯多於腰部。尾巴長短有差異，不能只靠短尾判斷。",
  ],
  "soft-coated_wheaten_terrier": [
    "Irish Soft Coated Wheaten Terrier",
    "愛爾蘭",
    "中",
    "成犬被毛呈暖麥色，質地柔軟，有自然波浪或鬆捲。小耳向前折，鬍鬚和眉毛濃密。",
    "040g03",
    "幼犬毛色可能偏深，長大後才逐漸變淺。和其他㹴犬比較時可觀察柔順下垂的毛束。",
  ],
  toy_terrier: [
    "English Toy Terrier (Black & Tan)",
    "英國",
    "小",
    "細緻短毛呈亮黑色，眉上、口鼻兩側和腿部有棕色斑。高聳的耳朵像燭火，耳尖微尖。",
    "013g03",
    "模型標籤「玩具㹴」較籠統，本卡以英國玩具㹴為例。與迷你杜賓比較時，可看修長的楔形頭。",
  ],
  vizsla: [
    "Hungarian Short-Haired Pointer (Vizsla)",
    "匈牙利",
    "中",
    "短毛呈金鏽色，鼻頭色調和毛色相近。耳朵薄而長，末端圓，貼著臉頰下垂。",
    "057g07",
    "本卡介紹短毛型。和威瑪犬相比，毛色較暖，鼻頭也偏紅褐色，光線偏黃時可多看幾張照片。",
  ],
  whippet: [
    "Whippet",
    "英國",
    "中",
    "頭部細長，小耳向後折成玫瑰形。胸腔深，腰部微拱，腹線向上收，尾巴長而逐漸變細。",
    "162g10",
    "外觀近似義大利靈緹，但體型較大，成犬肩高約 44 至 51 公分。側身全身照較容易比較。",
  ],
  "wire-haired_fox_terrier": [
    "Wire Fox Terrier",
    "英國",
    "中",
    "白色為主的粗硬捲毛常帶黑色或棕色斑。頭長、鬍鬚突出，小巧的 V 形耳向前折。",
    "169g03",
    "和萬能㹴相比，體型小得多，白色毛占比也較高。與平毛獵狐㹴的差異則在粗硬的毛質。",
  ],
  cocker_spaniel: [
    "English Cocker Spaniel",
    "英國",
    "中",
    "耳根約與眼睛同高，長耳覆有絲滑飾毛。身形緊湊，胸部深，口鼻輪廓接近方形。",
    "005g08",
    "模型標籤未區分英美兩型，本卡以英國可卡犬為例。和美國可卡犬相比，口鼻通常較長。",
  ],
};
export const ids = Object.keys(cards);
export const trackable = ids.filter((id) => dogs.includes(id));
const aliases: Record<string, string> = {
  Boston_bull: "波士頓梗 波士頓犬",
  miniature_pinscher: "迷你杜賓 迷你賓犬",
  Pekinese: "京巴 京巴犬",
  Scotch_terrier: "蘇格蘭梗",
  silky_terrier: "澳洲絲毛梗",
  cairn: "凱恩梗",
  collie: "長毛柯利 蘇格蘭牧羊犬",
  Old_English_sheepdog: "古代牧羊犬 古牧",
  Cardigan: "卡迪根柯基 科基",
  Doberman: "杜伯曼",
  Rottweiler: "洛威拿 羅威那",
  Great_Pyrenees: "庇里牛斯山犬",
  Taiwan_dog: "臺灣犬 台灣土狗 臺灣土狗",
  Shiba: "日本柴犬 柴柴",
  Blenheim_spaniel: "騎士查理王小獵犬 查理王獵犬",
  malinois: "比利時牧羊犬 馬利諾犬 馬犬",
  groenendael: "比利時牧羊犬",
  toy_terrier: "英國玩具㹴",
  cocker_spaniel: "英國可卡犬 英國可卡獚",
  Weimaraner: "威瑪犬",
  whippet: "惠比特 靈惠犬",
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
if (trackable.length !== dogs.length) throw Error("Missing breed card");
export const all = ids;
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
    .replaceAll("㹴", "梗")
    .includes(q.trim().toLowerCase().replaceAll("㹴", "梗"));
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
