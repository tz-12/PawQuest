import { Dog } from "lucide-react";
import { name } from "./core";

// Each shape describes one side of the head in a 160-unit square.
const ears = {
  fox: "M36 74 Q19 41 28 19 Q33 12 65 46",
  pointed: "M36 77 Q22 49 40 11 Q45 6 65 45",
  bat: "M41 73 C-6 5 52 -7 62 52",
  short: "M40 65 Q40 20 50 21 Q57 21 68 45",
  wing: "M48 86 Q15 89 9 65 L17 66 Q4 43 12 17 Q18 10 40 27 Q55 38 62 56",
  fold: "M53 80 L22 59 Q25 39 52 40 L65 52",
  tip: "M39 71 L33 32 Q51 11 66 48 L42 52 L33 32",
  drop: "M51 47 Q31 41 21 77 Q13 114 32 116 Q48 116 51 76",
  long: "M53 46 Q28 39 18 89 C7 139 45 144 49 111 L53 68",
  soft: "M51 43 Q27 40 23 66 Q9 77 17 90 Q9 114 26 115 Q39 130 52 104 L52 64",
  button: "M58 48 Q22 34 24 60 L33 83 Q39 84 58 48",
};
const faces = {
  round:
    "M80 39 C47 39 34 61 34 91 C34 139 126 139 126 91 C126 61 113 39 80 39Z",
  wedge:
    "M80 37 Q43 36 36 75 Q27 98 55 116 Q80 139 105 116 Q133 98 124 75 Q117 36 80 37Z",
  square:
    "M80 36 C32 36 36 54 34 96 Q33 127 80 127 Q127 127 126 96 C124 54 128 36 80 36Z",
  ruff: "M80 34 Q43 31 31 66 L35 68 L21 91 L32 92 L26 104 L42 107 Q51 128 80 135 Q109 128 118 107 L134 104 L128 92 L139 91 L125 68 L129 66 Q117 31 80 34Z",
  curl: "M80 32 Q62 19 52 36 Q30 34 29 56 Q8 66 22 85 Q12 107 36 114 Q40 134 65 128 Q80 142 95 128 Q120 134 124 114 Q148 107 138 85 Q152 66 131 56 Q130 34 108 36 Q98 19 80 32Z",
  narrow:
    "M80 31 C32 31 40 71 44 89 L56 120 Q80 146 104 120 L116 89 C120 71 128 31 80 31Z",
};
const cream = "#fff7df",
  white = "#fffdf6",
  orange = "#dc8944",
  red = "#ba673a",
  black = "#454347",
  slate = "#707a80",
  sand = "#eec288",
  brown = "#784b36",
  ink = "#302d2a";
type Design = [
  keyof typeof ears,
  keyof typeof faces,
  string,
  string,
  string,
  string,
  number?,
];
const designs: Record<string, Design> = {
  Shiba: ["short", "wedge", orange, orange, "cheek", cream],
  Maltese_dog: ["drop", "round", white, "#efe6d7", "part", white],
  toy_poodle: ["soft", "round", "#d28954", "#aa5b35", "pouf", sand, 0.91],
  Dachshund: ["long", "narrow", red, brown, "plain", "#cc8053"],
  Bichon: ["short", "curl", white, white, "plain", "#f5f1e6"],
  miniature_schnauzer: ["button", "square", slate, black, "beard", white, 0.94],
  "Shih-Tzu": ["drop", "round", "#bc8d65", brown, "bangs", white],
  Yorkshire_terrier: ["fox", "ruff", "#b87844", "#5a5654", "part", sand, 0.92],
  miniature_poodle: ["soft", "wedge", "#f3debd", "#ddb587", "pouf", cream],
  standard_poodle: ["soft", "narrow", slate, black, "pouf", "#b3b7b7", 1.03],
  standard_schnauzer: [
    "button",
    "square",
    "#494f51",
    "#353837",
    "beard",
    "#bbc2be",
    1.05,
  ],
  Shetland_sheepdog: ["tip", "ruff", red, brown, "blaze", cream],
  papillon: ["wing", "wedge", brown, brown, "blaze", white],
  West_Highland_white_terrier: [
    "short",
    "ruff",
    white,
    white,
    "plain",
    "#eee9d9",
  ],
  chow: ["short", "ruff", "#b86338", red, "chow", "#86422e", 1.07],
  malamute: ["fox", "ruff", slate, slate, "mask", white],
  Japanese_spitz: ["pointed", "ruff", white, white, "cheek", "#f5efe1", 0.92],
  Jack_Russell: ["button", "wedge", white, red, "patch", white],
  Akita: ["short", "square", "#c8783e", "#c8783e", "cheek", cream, 1.06],
  Pembroke: ["fox", "round", orange, orange, "blaze", white],
  Siberian_husky: ["pointed", "wedge", black, black, "mask", white],
  French_bulldog: ["bat", "square", "#eed3a4", "#eed3a4", "snub", black],
  beagle: ["long", "round", "#ca8446", brown, "blaze", white],
  golden_retriever: ["soft", "wedge", "#efb65f", "#d78d37", "plain", "#ffdb99"],
  Labrador_retriever: [
    "drop",
    "square",
    "#f2d29a",
    "#dcb076",
    "plain",
    "#ffe4b6",
  ],
  Border_collie: ["tip", "ruff", black, black, "blaze", white],
  Samoyed: ["short", "ruff", white, white, "smile", white, 1.06],
  German_shepherd: ["pointed", "wedge", "#bd7c46", black, "saddle", black],
  Pomeranian: ["short", "ruff", "#e69a4c", orange, "cheek", "#ffe1ad", 0.92],
  Chihuahua: ["bat", "round", "#e7af72", "#e7af72", "blaze", cream, 0.91],
  pug: ["button", "round", "#ddbb91", black, "snub", black],
  Taiwan_dog: ["pointed", "wedge", black, black, "plain", "#686568", 0.98],
};
const paper = [
  "#f8e8d2",
  "#e0ece5",
  "#e5edf4",
  "#fae3db",
  "#eae7f2",
  "#f0eed8",
];
export function Portrait({ d }: { d: string }) {
  const design = designs[d];
  if (!design)
    return (
      <div className="portrait fallback">
        <Dog />
      </div>
    );
  const [ear, face, fur, earColor, mark, accent, scale = 1] = design;
  const sides = ["", "translate(160 0) scale(-1 1)"];
  const front = ["button", "soft", "drop", "long"].includes(ear);
  const short = mark === "snub" || d === "Shih-Tzu" || mark === "chow";
  const nose = short ? 90 : face === "narrow" ? 108 : 100;
  const dark = fur === black || mark === "saddle" || d === "standard_schnauzer";
  const pair = sides.map((t) => (
    <g key={t} transform={t}>
      <path d={ears[ear]} fill={earColor} />
      {["fox", "bat", "pointed", "short"].includes(ear) && (
        <path
          stroke="none"
          fill={earColor === black ? "#a57665" : "#edb19c"}
          d={
            ear === "bat"
              ? "M41 60 Q20 17 37 25 Q47 32 51 51Z"
              : ear === "fox"
                ? "M39 62 L34 29 L58 52Z"
                : ear === "short"
                  ? "M46 52 L50 31 L63 48Z"
                  : "M40 56 L44 24 L59 47Z"
          }
        />
      )}
    </g>
  ));
  return (
    <div
      className="portrait"
      style={{
        background: paper[Object.keys(designs).indexOf(d) % paper.length],
      }}
      role="img"
      aria-label={name(d) + "插畫"}
    >
      <svg className="dog-face" viewBox="0 0 160 160" aria-hidden="true">
        <g
          stroke={ink}
          strokeWidth="3.2"
          strokeLinejoin="round"
          strokeLinecap="round"
          fill={fur}
          transform={"translate(80 80) scale(" + scale + ") translate(-80 -80)"}
        >
          {!front && face !== "curl" && pair}
          <path d={faces[face]} />
          <g stroke="none" fill={accent}>
            {mark === "blaze" && (
              <path d="M80 41 Q87 47 89 73 Q91 90 117 97 Q110 117 80 125 Q50 117 43 97 Q69 90 71 73 Q73 47 80 41" />
            )}
            {mark === "patch" && (
              <ellipse cx="56" cy="75" rx="17" ry="23" fill={red} />
            )}
            {mark === "mask" && (
              <path d="M80 121 Q40 111 39 76 Q41 49 69 73 L80 47 L91 73 Q119 49 121 76 Q120 111 80 121" />
            )}
            {mark === "saddle" && (
              <path d="M80 39 Q55 39 48 54 L66 59 L80 80 L94 59 L112 54 Q105 39 80 39" />
            )}
            {mark === "cheek" && (
              <path d="M36 85 Q42 107 68 93 Q80 84 92 93 Q118 107 124 85 Q120 116 80 123 Q40 116 36 85" />
            )}
            {mark === "bangs" && (
              <path d="M80 41 L95 74 L91 90 L116 98 Q80 149 44 98 L69 90 L65 74Z" />
            )}
          </g>
          {front && pair}
          {mark === "pouf" && (
            <path d="M46 63 Q30 51 45 37 Q43 23 62 23 Q78 5 94 23 Q113 18 116 37 Q132 52 115 63 Q103 69 94 61 Q80 72 66 61 Q54 70 46 63Z" />
          )}
          {mark === "part" && (
            <path d="M80 42 Q78 57 55 62 M80 42 Q82 57 105 62" fill="none" />
          )}
          {mark === "snub" && (
            <path
              d="M62 61 Q70 54 80 59 Q90 54 98 61 M68 50 Q80 45 92 50"
              fill="none"
            />
          )}
          {sides.map((t) => (
            <g key={t} transform={t}>
              {mark === "beard" && (
                <path d="M47 71L54 59L72 65L69 71Z" fill={accent} />
              )}
              {mark === "cheek" && (
                <path d="M53 66l8-3" stroke={cream} strokeWidth="5" />
              )}
              <ellipse
                cx={face === "narrow" ? 62 : 58}
                cy="81"
                rx={short ? 5 : 3.8}
                ry={short ? 5.7 : 4.6}
                fill={ink}
                stroke={dark || d === "Siberian_husky" ? cream : "none"}
                strokeWidth="2"
              />
            </g>
          ))}
          <g transform={"translate(80 " + nose + ")"}>
            {mark === "beard" ? (
              <path
                d="M-27-4Q-23-14 0-10Q23-14 27-4L30 14L20 12L14 33L0 29L-14 33L-20 12L-30 14Z"
                fill={accent}
              />
            ) : (
              <ellipse
                cy="5"
                rx={short ? 23 : 19}
                ry={short ? 19 : 14}
                fill={accent}
                stroke="none"
              />
            )}
            <path
              d="M-8-3 Q-8-7 0-7 Q8-7 8-3 Q6 3 0 4 Q-6 3-8-3Z"
              fill={ink}
              stroke={accent === black ? cream : ink}
              strokeWidth="1.5"
            />
            <path
              d={
                mark === "snub"
                  ? "M0 4V10Q-7 6-12 12M0 10Q7 6 12 12"
                  : mark === "smile"
                    ? "M0 4V10Q-10 16-18 6M0 10Q10 16 18 6"
                    : "M0 4V9 Q-6 15-11 9 M0 9Q6 15 11 9"
              }
              fill="none"
              stroke={accent === black ? cream : ink}
              strokeWidth="2.4"
            />
          </g>
        </g>
      </svg>
      <span className="illustration">插畫示意</span>
    </div>
  );
}
