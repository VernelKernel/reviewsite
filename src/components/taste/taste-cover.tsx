"use client";

import { useState } from "react";

export function TasteCover({
  src,
  className,
  onUnavailable,
}: {
  src: string;
  className?: string;
  onUnavailable?: () => void;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <img
      className={className}
      src={src}
      alt=""
      onError={() => {
        setFailed(true);
        onUnavailable?.();
      }}
    />
  );
}
