import type { ReactNode } from "react";
import { ReviewerProfileNav } from "./profile-nav";
import { TasteTools } from "./taste-tools";
import type { TasteView, TasteWorkType } from "@/lib/taste/types";

export function TasteShell({
  slug,
  displayName,
  current,
  path,
  workType,
  view,
  isOwner,
  extra,
  children,
}: {
  slug: string;
  displayName: string;
  current: "reviews" | "overview" | "dimensions" | "highlights";
  path: string;
  workType: TasteWorkType;
  view: TasteView;
  isOwner: boolean;
  extra?: Record<string, string | undefined>;
  children: ReactNode;
}) {
  return (
    <main className="page shell reviewer-taste">
      <p className="taste-muted">{displayName}</p>
      <ReviewerProfileNav slug={slug} current={current} />
      {current === "reviews" ? null : (
        <TasteTools path={path} workType={workType} view={view} isOwner={isOwner} extra={extra} />
      )}
      {children}
    </main>
  );
}
