export function TasteChevron({ direction }: { direction: "up" | "down" }) {
  return (
    <svg
      className={direction === "up" ? "taste-chevron taste-chevron-up" : "taste-chevron"}
      viewBox="0 0 12 12"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M2.2 4.4 6 8.1 9.8 4.4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
