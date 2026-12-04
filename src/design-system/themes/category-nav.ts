import type { ColorMode } from "../theme-types";

/**
 * Entertainment navigation identity for Games and Movies.
 * The same values in every mood. These are not stance, success, warning, or error colors.
 */
export const categoryNavColors: Record<
  ColorMode,
  {
    navForeground: string;
    navGames: string;
    navGamesSoft: string;
    navMovies: string;
    navMoviesSoft: string;
  }
> = {
  light: {
    navForeground: "#1B3A5C",
    navGames: "#247B53",
    navGamesSoft: "#DCEEE3",
    navMovies: "#A16A19",
    navMoviesSoft: "#F5E8D2",
  },
  dark: {
    navForeground: "#E6EDF5",
    navGames: "#74CFA0",
    navGamesSoft: "#1C3D30",
    navMovies: "#E4B56A",
    navMoviesSoft: "#3A2E1A",
  },
};
