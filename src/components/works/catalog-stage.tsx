import { GameListSixPanel } from "@/components/works/game-list-six-panel";
import type { CardWork } from "@/lib/works/queries";

export function CatalogStage({
  kicker,
  title,
  works,
  empty = "Nothing published in this catalog yet.",
}: {
  kicker?: string;
  title: string;
  works: CardWork[];
  empty?: string;
}) {
  return (
    <div className="list-four-stage">
      <div className="list-four-main">
        {kicker ? <p className="kicker">{kicker}</p> : null}
        <h1>{title}</h1>
        {works.length === 0 ? (
          <p className="empty">{empty}</p>
        ) : (
          <div className="grid-cards emblem-grid list-four-grid">
            {works.map((work) => (
              <GameListSixPanel key={work.id} work={work} />
            ))}
          </div>
        )}
      </div>
      <div className="list-four-ad-slot" aria-hidden="true" />
    </div>
  );
}
