export const MOVIE_GENRE_NAMES: Record<string, string> = {
  action: "Action",
  adventure: "Adventure",
  animation: "Animation",
  comedy: "Comedy",
  crime: "Crime",
  documentary: "Documentary",
  drama: "Drama",
  family: "Family",
  fantasy: "Fantasy",
  history: "History",
  horror: "Horror",
  mystery: "Mystery",
  romance: "Romance",
  "science-fiction": "Science fiction",
  "sports-and-racing": "Sports and racing",
  thriller: "Thriller",
  war: "War",
  western: "Western",
};

const RULES: { slug: string; pattern: RegExp }[] = [
  { slug: "science-fiction", pattern: /\b(science[\s-]?fiction|sci[\s-]?fi)\b/i },
  { slug: "sports-and-racing", pattern: /\b(sport|sports|racing)\b/i },
  { slug: "documentary", pattern: /\bdocumentary\b/i },
  { slug: "animation", pattern: /\banimation\b/i },
  { slug: "adventure", pattern: /\badventure\b/i },
  { slug: "thriller", pattern: /\bthriller\b/i },
  { slug: "mystery", pattern: /\bmystery\b/i },
  { slug: "romance", pattern: /\bromance\b/i },
  { slug: "western", pattern: /\bwestern\b/i },
  { slug: "fantasy", pattern: /\bfantasy\b/i },
  { slug: "history", pattern: /\bhistor(y|ical)\b/i },
  { slug: "horror", pattern: /\bhorror\b/i },
  { slug: "comedy", pattern: /\bcomedy\b/i },
  { slug: "family", pattern: /\bfamily\b/i },
  { slug: "action", pattern: /\baction\b/i },
  { slug: "crime", pattern: /\bcrime\b/i },
  { slug: "drama", pattern: /\bdrama\b/i },
  { slug: "war", pattern: /\bwar\b/i },
];

export function mapMovieGenres(labels: string[]): { primary: string | null; secondary: string[] } {
  const found: string[] = [];
  for (const label of labels) {
    const rule = RULES.find((item) => item.pattern.test(label));
    if (rule && !found.includes(rule.slug)) found.push(rule.slug);
  }
  return { primary: found[0] ?? null, secondary: found.slice(1) };
}
