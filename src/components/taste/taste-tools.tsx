import type { TasteView, TasteWorkType } from "@/lib/taste/types";
import { tasteQuery } from "@/lib/taste/context";

export function TasteTools({
  path,
  workType,
  view,
  isOwner,
  extra,
}: {
  path: string;
  workType: TasteWorkType;
  view: TasteView;
  isOwner: boolean;
  extra?: Record<string, string | undefined>;
}) {
  const games = `${path}${tasteQuery({ workType: "GAME", view, isOwner, extra })}`;
  const movies = `${path}${tasteQuery({ workType: "MOVIE", view, isOwner, extra })}`;
  const onlyYou = `${path}${tasteQuery({ workType, view: "private", isOwner, extra })}`;
  const publicView = `${path}${tasteQuery({ workType, view: "public", isOwner, extra })}`;

  return (
    <div className="reviewer-taste-tools">
      <div className="taste-switch taste-switch-media" role="group" aria-label="Works">
        <a href={games} aria-current={workType === "GAME" ? "page" : undefined}>
          Games
        </a>
        <a href={movies} aria-current={workType === "MOVIE" ? "page" : undefined}>
          Movies
        </a>
      </div>
      {isOwner ? (
        <div className="taste-switch taste-switch-visibility" role="group" aria-label="Who can see this reading">
          <a href={onlyYou} aria-current={view === "private" ? "page" : undefined}>
            Only you
          </a>
          <a href={publicView} aria-current={view === "public" ? "page" : undefined}>
            Public view
          </a>
        </div>
      ) : null}
    </div>
  );
}
