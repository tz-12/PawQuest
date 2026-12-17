import first from "./portraits-trial.png";
import small from "./portraits-1.png";
import family from "./portraits-2.png";
import large from "./portraits-3.png";
import more from "./portraits-4.png";

type Tile = {
  sheet: string;
  x: number;
  y: number;
  width: number;
  height: number;
  size: number;
};
const tiles = new Map<string, Tile>();
function register(
  sheet: string,
  ids: string[],
  cols = 4,
  rows = 3,
  size = 362,
) {
  if (ids.length !== cols * rows) throw Error("Wrong portrait count");
  ids.forEach((id, index) => {
    if (tiles.has(id)) throw Error("Duplicate portrait: " + id);
    tiles.set(id, {
      sheet,
      x: (index % cols) * size,
      y: Math.floor(index / cols) * size,
      width: size * cols,
      height: size * rows,
      size,
    });
  });
}
register(first, ["Shiba", "Maltese_dog", "toy_poodle", "Dachshund"], 2, 2, 627);
register(small, [
  "Bichon",
  "miniature_schnauzer",
  "Shih-Tzu",
  "Yorkshire_terrier",
  "miniature_poodle",
  "standard_poodle",
  "standard_schnauzer",
  "Shetland_sheepdog",
  "papillon",
  "West_Highland_white_terrier",
  "chow",
  "malamute",
]);
register(family, [
  "Japanese_spitz",
  "Jack_Russell",
  "Akita",
  "Pembroke",
  "Siberian_husky",
  "French_bulldog",
  "beagle",
  "golden_retriever",
  "Labrador_retriever",
  "Border_collie",
  "Samoyed",
  "German_shepherd",
]);
register(large, [
  "Pomeranian",
  "Chihuahua",
  "pug",
  "Taiwan_dog",
  "Doberman",
  "Rottweiler",
  "Bernese_mountain_dog",
  "Saint_Bernard",
  "Newfoundland",
  "Great_Pyrenees",
  "Great_Dane",
  "boxer",
]);
register(more, [
  "Boston_bull",
  "miniature_pinscher",
  "Japanese_spaniel",
  "Pekinese",
  "cairn",
  "Scotch_terrier",
  "silky_terrier",
  "Lhasa",
  "collie",
  "Cardigan",
  "giant_schnauzer",
  "Old_English_sheepdog",
]);
export function breedFigure(id: string) {
  const tile = tiles.get(id);
  if (!tile) return null;
  const { sheet, x, y, width, height, size } = tile;
  return (
    <svg
      className="dog-face"
      viewBox={[x, y, size, size].join(" ")}
      aria-hidden="true"
      overflow="hidden"
    >
      <image href={sheet} width={width} height={height} />
    </svg>
  );
}
