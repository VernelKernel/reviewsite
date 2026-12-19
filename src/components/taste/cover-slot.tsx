"use client";

import { useState } from "react";

export function CoverSlot({
  src,
  title,
  tone = "page",
}: {
  src: string | null;
  title: string;
  tone?: "page" | "poster";
}) {
  const [failed, setFailed] = useState(false);
  const showArt = Boolean(src) && !failed;
  return (
    <div className={`cover-slot cover-slot-${tone}`} aria-hidden="true">
      {showArt ? <img src={src ?? ""} alt="" onError={() => setFailed(true)} /> : <span>{title}</span>}
    </div>
  );
}
