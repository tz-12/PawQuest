import { Dog } from "lucide-react";
import { name } from "./core";
import { breedFigure } from "./BreedFigures";

export function Portrait({ d }: { d: string }) {
  const figure = breedFigure(d);
  if (!figure)
    return (
      <div className="portrait fallback">
        <Dog />
      </div>
    );
  return (
    <div className="portrait" role="img" aria-label={name(d) + "插畫"}>
      {figure}
      <span className="illustration">插畫示意</span>
    </div>
  );
}
