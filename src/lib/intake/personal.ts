export function personalRecordNote(inclusionRequested: boolean): string {
  const held =
    "This review stays on your account. It is separate from the community tally. When the title is in the library, open your account and move the review onto it.";
  if (!inclusionRequested) return held;
  return `${held} You asked us to add this title to the library.`;
}
